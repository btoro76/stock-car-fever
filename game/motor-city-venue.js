import {createHelpers} from './moonshine-assets/helper.mjs';
import {MOTOR_CITY_LAYOUT} from './motor-city-layout.js';

// The measured flat one-mile oval is read-only. Pavement, streets and
// architectural site construction sit around it at ground level.
const TAU=Math.PI*2;
const floor=-.06;
const footprint=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];

function materials(h){
  const T=h.T;
  const tiled=(key,w,d,paint)=>{const map=h.tex(`motor-venue:${key}`,w,d,paint);map.wrapS=map.wrapT=T.repeat;return map;};
  const grass=tiled('lawn',512,512,(c,w,d)=>{
    const r=h.rng(412);c.fillStyle='#569339';c.fillRect(0,0,w,d);
    for(let y=0;y<d;y+=32){c.fillStyle=y%64?'#9cbd4e40':'#2c6d302e';c.fillRect(0,y,w,32);}
    for(let i=0;i<11500;i++){const x=r()*w,y=r()*d;c.strokeStyle=['#23553440','#d4df6750','#8bc44972','#a3be6c60'][i%4];c.lineWidth=.6+r()*1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*4,y-1-r()*4);c.stroke();}
  });
  const pavement=tiled('parking asphalt',512,512,(c,w,d)=>{
    const r=h.rng(777);c.fillStyle='#3e4a60';c.fillRect(0,0,w,d);
    for(let i=0;i<9500;i++){const x=r()*w,y=r()*d,s=.6+r()*2;c.fillStyle=['#8c89806b','#221e214c','#b3a99029','#74736d9d'][i%4];c.fillRect(x,y,s,s*.60);}
    for(let i=0;i<18;i++){const x=r()*w,y=r()*d;c.strokeStyle='#352f3095';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);c.lineTo(x+18,y+5);c.lineTo(x+33,y+18);c.stroke();}
  });
  const slabs=tiled('sidewalk slabs',512,512,(c,w,d)=>{
    const r=h.rng(912);c.fillStyle='#e0bb89';c.fillRect(0,0,w,d);
    for(let i=0;i<5300;i++){c.fillStyle=i%3?'#a29b903d':'#eee6d73d';c.fillRect(r()*w,r()*d,1+r()*2,1+r()*2);}
    for(let x=0;x<w;x+=128){c.fillStyle='#777165';c.fillRect(x,0,2,d);c.fillStyle='#dbd1bf';c.fillRect(x+2,0,2,d);}
    for(let y=0;y<d;y+=128){c.fillStyle='#817a6d';c.fillRect(0,y,w,2);c.fillStyle='#ded7c7';c.fillRect(0,y+2,w,2);}
  });
  const bricks=tiled('motor buff brick',512,512,(c,w,d)=>{
    const r=h.rng(517);c.fillStyle='#8b5b40';c.fillRect(0,0,w,d);
    for(let y=0;y<d;y+=24)for(let x=-(y/24%2)*32;x<w;x+=64){const v=r()*35;c.fillStyle=`rgb(${181+v},${82+v*.75},${44+v*.40})`;c.fillRect(x+1,y+1,62,22);c.fillStyle='#ffd39570';c.fillRect(x+2,y+2,60,2);c.fillStyle='#52302750';c.fillRect(x+2,y+20,60,2);for(let j=0;j<12;j++){c.fillStyle=j%2?'#e4a87626':'#80372c40';c.fillRect(x+3+r()*58,y+3+r()*18,1+r()*4,1+r()*2);}}
  });
  const steel=tiled('seamed steel',256,256,(c,w,d)=>{
    const r=h.rng(22);c.fillStyle='#8e969b';c.fillRect(0,0,w,d);
    for(let x=0;x<w;x+=32){const s=c.createLinearGradient(x,0,x+32,0);s.addColorStop(0,'#666f74');s.addColorStop(.15,'#aeb8bb');s.addColorStop(.40,'#929b9e');s.addColorStop(1,'#7d8589');c.fillStyle=s;c.fillRect(x,0,32,d);for(let y=8;y<d;y+=47){c.fillStyle='#65696a';c.fillRect(x+4,y,2,2);}}
    for(let j=0;j<450;j++){c.fillStyle='#514b4830';c.fillRect(r()*w,r()*d,1+r()*7,.7);}
  });
  const shutter=tiled('shop doors',256,256,(c,w,d)=>{
    const grad=c.createLinearGradient(0,0,w,d);grad.addColorStop(0,'#646f7a');grad.addColorStop(.38,'#afb9bd');grad.addColorStop(1,'#626970');c.fillStyle=grad;c.fillRect(0,0,w,d);
    for(let y=0;y<d;y+=16){c.fillStyle='#35434e';c.fillRect(0,y,w,1.7);c.fillStyle='#d5dcdf90';c.fillRect(0,y+2,w,1.8);}
  });
  const windows=h.tex('motor-venue:glazing',256,256,(c,w,d)=>{
    const gradient=c.createLinearGradient(0,0,w,d);gradient.addColorStop(0,'#ffbc48');gradient.addColorStop(.22,'#ffe0a0');gradient.addColorStop(.55,'#d87e34');gradient.addColorStop(.70,'#355a7b');gradient.addColorStop(1,'#253a60');c.fillStyle=gradient;c.fillRect(0,0,w,d);
    c.fillStyle='#fff0b254';for(let x=0;x<w;x+=80){c.beginPath();c.moveTo(x-20,d);c.lineTo(x+35,0);c.lineTo(x+57,0);c.lineTo(x+4,d);c.closePath();c.fill();}
    c.fillStyle='#31404c';c.fillRect(w*.49,0,4,d);c.fillRect(0,d*.45,w,3);
  });
  const leaf=h.tex('motor-venue:leaf-clusters',128,128,(c,w,d)=>{
    const r=h.rng(840);c.fillStyle='#6d9e3a';c.fillRect(0,0,w,d);
    for(let i=0;i<550;i++){const x=r()*w,y=r()*d,s=1+r()*4.4;c.fillStyle=['#336b2b','#89b540','#e7c84a','#549331','#285b2c'][i%5];c.beginPath();c.ellipse(x,y,s,s*.5,r()*TAU,0,TAU);c.fill();}
  });
  const glow=h.tex('motor-venue:amber lamp pool',128,128,(c,w,d)=>{const q=c.createRadialGradient(w*.5,d*.5,0,w*.5,d*.5,w*.5);q.addColorStop(0,'rgba(255,198,76,.42)');q.addColorStop(.38,'rgba(255,175,48,.22)');q.addColorStop(1,'rgba(255,166,42,0)');c.fillStyle=q;c.fillRect(0,0,w,d);});
  bricks.repeat.set(6,3);steel.repeat.set(4,2);
  const lit=(color,texture)=>new T.Lit({color,...(texture?{map:texture}:{}),side:T.double});
  const paint=color=>new T.Lit({color});
  const glossy=color=>new T.Phong({color,shininess:35,specular:0x798089});
  return { grass:lit(0xffffff,grass), pavement:lit(0xffffff,pavement), slabs:lit(0xffffff,slabs),
    brick:lit(0xffffff,bricks), brickDark:lit(0xcd9878,bricks), steel:lit(0x92b9d7,steel), roof:lit(0x295b91,steel), shutter:lit(0xffffff,shutter),
    glass:new T.Phong({map:windows,emissiveMap:windows,emissive:0xffad48,emissiveIntensity:.82,color:0xfff2d1,shininess:45,specular:0xffebc0}), cream:paint(0xffd9a0), concrete:paint(0xd2a777),
    navy:paint(0x13549b), red:paint(0xe52e1f), gold:paint(0xf9bd38), dark:paint(0x223547), rubber:paint(0x1b1c20), chrome:glossy(0xe1ecf4),
    white:paint(0xf0e9d7), yellow:paint(0xe8bd55), black:paint(0x18202b), bark:h.mat(0x735b40,'bark'),
    leaves:[0xffffff,0xffff9f,0xaaded4,0xffdd79].map(color=>lit(color,leaf)),
    carPaint:[0xe92e21,0x1768c9,0xffbb26,0xffead4,0x12a5a1,0x433253,0xe17c27].map(glossy),
    lamp:new T.Basic({color:0xffebae}), lampGlow:new T.Basic({map:glow,transparent:true,depthWrite:false,side:T.double}), warm:new T.Basic({color:0xffa840}), glassDark:new T.Phong({color:0x24507b,shininess:42,specular:0xabc9e6,side:T.double}),
    flowers:[0xffb929,0xef372c,0xffdf6b,0xea6a2c].map(paint),
  };
}

function surface(h,g,material,quad,scale=8,y=floor+.015){
  const T=h.T,p=[],uv=[];
  for(const [x,z] of quad){p.push(x,y,z);uv.push(x/scale,z/scale);}
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(p,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex([0,2,1,0,3,2]);geo.computeVertexNormals();
  const mesh=h.mesh(g,geo,material);mesh.castShadow=false;return mesh;
}
function pad(h,g,m,x,z,w,d,y=floor+.02){return surface(h,g,m,footprint(x,z,w,d),8,y);}
function record(t,id,name,kind,x,z,w,d,extra={}){
  const station=t.samples.reduce((best,r)=>Math.hypot(r.pos.x-x,r.pos.z-z)<Math.hypot(best.pos.x-x,best.pos.z-z)?r:best,t.samples[0]);
  const o={id,name,zone:'venue',kind,position:[x,floor,z],station:station.s,dimensions:[w,0,d],footprint:footprint(x,z,w,d),...extra};
  t.motorMainObjects.push(o);return o;
}
function street(h,g,m,road){
  const {points,width}=road;
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const u=-dz/length,v=dx/length;
    const corners=w=>[[a[0]-u*w/2,a[1]-v*w/2],[b[0]-u*w/2,b[1]-v*w/2],[b[0]+u*w/2,b[1]+v*w/2],[a[0]+u*w/2,a[1]+v*w/2]];
    surface(h,g,m.slabs,corners(width+3.1),7,floor+.045);
    surface(h,g,m.pavement,corners(width),7,floor+.066);
    if(width<8)continue;
    for(let n=4;n<length-4;n+=10){const x=a[0]+dx*n/length,z=a[1]+dz*n/length,shape=footprint(x,z,.12,4);const c=Math.cos(Math.atan2(dx,dz)),s=Math.sin(Math.atan2(dx,dz));surface(h,g,m.yellow,shape.map(([X,Z])=>[x+c*(X-x)+s*(Z-z),z-s*(X-x)+c*(Z-z)]),20,floor+.075);}
  }
  for(const [x,z] of points.slice(1,-1))pad(h,g,m.pavement,x,z,width,width,floor+.068);
}

function panel(h,g,m,x,y,z,w,ht,facing,mat){const p=h.face(g,w,ht,x,y,z,mat,facing);p.castShadow=false;return p;}
function plaque(h,g,words,x,y,z,w,d,yaw=0){const holder=h.group();holder.position.set(x,y,z);holder.rotation.y=yaw;g.add(holder);h.sign(holder,words,w,d,0,0,0,{bg:'#243c59',fg:'#fff1c2',trim:'#dfa750',font:'Arial Black'});}
function lamps(h,g,m,x,z,angle=0){
  const a=h.group();g.add(a);a.position.set(x,floor,z);a.rotation.y=angle;
  h.cyl(a,.15,.20,7.8,0,3.9,0,m.dark,8);h.cyl(a,.39,.50,.42,0,.21,0,m.dark,8);
  h.beam(a,[0,7.45,0],[1.2,8.05,0],.11,m.dark,8);h.box(a,1.1,.31,.58,1.15,7.98,0,m.dark);
  h.box(a,.78,.08,.36,1.15,7.79,0,m.lamp);
  // Soft amber pools on the receiving sidewalk under the lit lantern.
  const pool=h.face(a,5.4,5.4,1.15,.16,0,m.lampGlow,-Math.PI/2);pool.rotation.x=-Math.PI/2;pool.rotation.y=0;pool.castShadow=false;
}

function cityTree(h,g,m,x,z,seed,size=1){
  const r=h.rng(seed),a=h.group();g.add(a);a.position.set(x,floor,z);
  const ht=(6.7+r()*2)*size,spread=(2.8+r()*1.3)*size;
  h.cyl(a,.20*size,.36*size,ht*.75,0,ht*.375,0,m.bark,9);
  for(let i=0;i<5;i++){
    const angle=TAU*i/5+r()*.5,far=spread*(.69+r()*.22);
    const pt=[Math.cos(angle)*far,ht*(.76+r()*.20),Math.sin(angle)*far];
    h.beam(a,[0,ht*.38,0],pt,.12*size,m.bark,7);
    const leaf=h.ell(a,spread*(.59+r()*.15),spread*(.44+r()*.2),spread*(.62+r()*.16),pt[0],pt[1]+.45*size,pt[2],m.leaves[(seed+i)%m.leaves.length],12);leaf.rotation.y=r()*TAU;
    for(let j=0;j<3;j++){
      const theta=angle+j*1.83;h.ell(a,spread*.43,spread*.39,spread*.45,pt[0]+Math.cos(theta)*spread*.42,pt[1]+r()*spread*.6,pt[2]+Math.sin(theta)*spread*.42,m.leaves[(seed+i+j)%m.leaves.length],10);
    }
  }
  h.ell(a,spread*.75,spread*.64,spread*.75,0,ht*.94,0,m.leaves[seed%4],12);
}

function flowerBed(h,g,m,x,z,yaw,seed){
  const a=h.group();g.add(a);a.position.set(x,floor,z);a.rotation.y=yaw;const r=h.rng(seed);
  h.box(a,3.25,.30,1.45,0,.15,0,m.brick);h.box(a,2.98,.11,1.20,0,.345,0,m.grass);
  for(let i=0;i<10;i++){
    const xx=-1.30+(i%5)*.64,zz=(Math.floor(i/5)-.5)*.59,ht=.33+r()*.15;
    h.ell(a,.29,ht*.66,.24,xx,.39+ht*.29,zz,m.leaves[i%4],8);
    for(let j=0;j<3;j++)h.ell(a,.113,.082,.105,xx+(j-1)*.14,.41+ht+r()*.08,zz+(r()-.5)*.24,m.flowers[(seed+i+j)%4],7);
  }
}

function car(h,g,m,x,z,yaw,variant=0,truck=false){
  const a=h.group();g.add(a);a.position.set(x,floor+.075,z);a.rotation.y=yaw;
  const color=m.carPaint[variant%m.carPaint.length],w=truck?2.65:2.1,l=truck?6.5:4.9;
  if(truck){h.box(a,w,1.12,l,0,.83,0,color);h.box(a,w*.84,1.55,l*.39,0,1.99,1.04,color);}
  else {
    // Distinct sculpted coupe/sedan/wagon profiles. The bumper, fenders,
    // low hood, sloping nose and cabin are closed 3D forms rather than boxes.
    const T=h.T,body=[],indices=[],uv=[];
    const sections=[[-l/2,.83,.79],[-l*.40,1.06,.95],[-l*.20,1.08,1], [l*.19,1.04,1],[l*.39,.96,.95],[l/2,.78,.83]];
    for(let i=0;i<sections.length;i++){
      const [Z,Y,S]=sections[i],a1=w*.5*S;
      const ring=[[-a1*.78,.39],[-a1,.54],[-a1,Y-.17],[-a1*.84,Y],[a1*.84,Y],[a1,Y-.17],[a1,.54],[a1*.78,.39]];
      for(const [X,V] of ring){body.push(X,V,Z);uv.push(X/w+.5,Z/l+.5);}
      if(i)for(let j=0;j<8;j++){const k=i*8+j,n=i*8+(j+1)%8;indices.push(k-8,k,n-8,n-8,k,n);}
    }
    for(let i=1;i<7;i++)indices.push(0,i,i+1,40,41+i,40+i);
    const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(body,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();h.mesh(a,geo,color);
    const kind=variant%3,roofZ=kind===1?-.31:kind===2?-.44:-.17,roofLength=kind===1?2.10:kind===2?1.28:1.65,roofHt=kind===1?1.93:kind===2?1.64:1.79;
    const roofW=w*(kind===2?.36:.39),roofHalf=roofLength*.5,bottomW=w*.43;
    const p=[-bottomW,1.04,roofZ-1.25,bottomW,1.04,roofZ-1.25,bottomW,1.04,roofZ+1.25,-bottomW,1.04,roofZ+1.25,-roofW,roofHt,roofZ-roofHalf,roofW,roofHt,roofZ-roofHalf,roofW,roofHt,roofZ+roofHalf,-roofW,roofHt,roofZ+roofHalf];
    const shell=new T.Geometry();shell.setAttribute('position',new T.Attribute(p,3));shell.setIndex([0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0,4,7,6,4,6,5]);shell.computeVertexNormals();h.mesh(a,shell,color);
    const slab=(verts)=>{const q=new T.Geometry();q.setAttribute('position',new T.Attribute(verts,3));q.setIndex([0,1,2,0,2,3]);q.computeVertexNormals();h.mesh(a,q,m.glassDark);};
    const fz=roofZ+1.26,rz=roofZ-1.26,fw=w*.38;
    slab([-fw,1.14,fz,fw,1.14,fz,roofW*.91,roofHt-.09,roofZ+roofHalf+.02,-roofW*.91,roofHt-.09,roofZ+roofHalf+.02]);
    slab([fw,1.14,rz,-fw,1.14,rz,-roofW*.91,roofHt-.09,roofZ-roofHalf-.02,roofW*.91,roofHt-.09,roofZ-roofHalf-.02]);
    for(const side of [-1,1]){
      const bx=side*(bottomW+.012),tx=side*(roofW+.012);
      const coords=[bx,1.16,roofZ-1.12,bx,1.16,roofZ+1.12,tx,roofHt-.11,roofZ+roofHalf-.06,tx,roofHt-.11,roofZ-roofHalf+.06];
      // Reverse each face's winding as a whole so the side glass remains lit from outside.
      if(side<0){const q=[bx,1.16,roofZ+1.12,bx,1.16,roofZ-1.12,tx,roofHt-.11,roofZ-roofHalf+.06,tx,roofHt-.11,roofZ+roofHalf-.06];slab(q);}else slab(coords);
      h.box(a,.055,roofHt-1.12,.12,side*(roofW+.05),(roofHt+1.12)*.5,roofZ,m.chrome);
    }
  }
  if(truck){const wind=h.box(a,w*.79,.63,.10,0,2.08,2.22,m.glassDark);wind.rotation.x=-.09;}
  for(const side of [-1,1]){
    for(const zz of [-l*.29,l*.29]){const wheel=h.cyl(a,.46,.46,.32,side*w*.48,.49,zz,m.rubber,10);wheel.rotation.z=Math.PI/2;const rim=h.cyl(a,.25,.25,.34,side*w*.51,.49,zz,m.chrome,8);rim.rotation.z=Math.PI/2;}
    if(truck)h.box(a,.045,.63,l*.28,side*w*.425,2.12,1.04,m.glassDark);
    h.box(a,.045,.13,.62,side*w*.51,1.07,-.05,m.chrome);
  }
  h.box(a,w*.95,.17,.19,0,.65,l*.51,m.chrome);h.box(a,w*.95,.17,.19,0,.65,-l*.51,m.chrome);
  for(const side of [-1,1]){h.box(a,.27,.22,.11,side*w*.33,.98,l*.51,m.lamp);h.box(a,.30,.16,.11,side*w*.34,.93,-l*.51,m.red);}
  h.box(a,w*.51,.32,.10,0,.94,l*.51,m.black);
  return a;
}

function transporter(h,g,m,x,z,yaw,variant){
  const a=h.group();g.add(a);a.position.set(x,floor+.07,z);a.rotation.y=yaw;
  const c=m.carPaint[variant%m.carPaint.length];
  // Long enclosed race transporter with real axle groups, cab, trim and trailer doors.
  h.box(a,3.25,3.9,13.1,0,2.75,-2.8,m.white);h.box(a,3.30,.22,13.3,0,4.78,-2.8,m.steel);
  for(const side of [-1,1]){h.box(a,.035,1.08,12.9,side*1.648,1.55,-2.8,c);h.box(a,.035,.22,12.9,side*1.65,2.28,-2.8,m.navy);h.box(a,.06,.24,12.9,side*1.65,4.53,-2.8,m.chrome);}
  for(const zz of [-7.7,-6.25,1.2,4.65,6.3])for(const side of [-1,1]){
    const tire=h.cyl(a,.56,.56,.37,side*1.52,.6,zz,m.rubber,16);tire.rotation.z=Math.PI/2;
    const rim=h.cyl(a,.30,.30,.41,side*1.53,.6,zz,m.chrome,12);rim.rotation.z=Math.PI/2;
  }
  h.box(a,2.88,2.75,4.2,0,2.0,4.8,c);h.box(a,2.65,.7,1.45,0,1.41,7.05,c);
  h.box(a,2.22,1.04,.13,0,2.79,6.90,m.glassDark);h.box(a,2.25,.55,2.1,0,3.69,4.7,m.white);
  for(const side of [-1,1]){h.box(a,.08,.87,1.16,side*1.45,2.77,5.47,m.glassDark);h.box(a,.25,.18,.38,side*1.66,2.86,6.16,m.chrome);h.box(a,.41,.32,.14,side*.93,1.13,7.85,m.lamp);}
  h.box(a,2.86,.32,.18,0,.79,7.78,m.chrome);h.box(a,1.30,.81,.15,0,1.57,7.79,m.dark);
  for(let i=0;i<5;i++)h.box(a,1.23,.035,.17,0,1.29+i*.14,7.9,m.chrome);
  for(const side of [-1,1])h.box(a,1.32,3.3,.06,side*.73,2.55,-9.41,m.shutter);
  return a;
}

function garage(h,g,m,x,z){
  const a=h.group();g.add(a);a.position.set(x,floor,z);
  const w=29,d=112,ht=10.8,front=w/2;
  h.box(a,w,ht,d,0,ht/2,0,m.brick);h.box(a,w+.6,.36,d+.85,0,ht+.14,0,m.roof);
  h.box(a,.51,1.3,d+.1,front+.14,ht-.24,0,m.cream);h.box(a,.34,.49,d,front+.39,8.0,0,m.navy);
  h.box(a,w+.4,.40,d+.7,0,.30,0,m.concrete);
  h.box(a,6.7,.40,d+.7,front+3.2,6.7,0,m.roof);
  for(let j=0;j<8;j++){
    const p=-49+j*14;
    h.box(a,.45,7.4,11.3,front+.22,3.7,p,m.dark);
    h.box(a,.55,5.6,10.25,front+.45,2.92,p,m.shutter);
    h.box(a,.61,.4,10.7,front+.51,6.07,p,m.cream);
    panel(h,a,m,front+.54,7.18,p,8.4,1.32,Math.PI/2,m.glass);
    h.box(a,.77,9.8,1.1,front+.39,5,p-6.9,m.cream);
    plaque(h,a,String(j+1),front+.69,9.35,p,3.1,1.55,Math.PI/2);
    for(const side of [-1,1])h.box(a,.28,.36,.36,front+1.12,6.2,p+side*3.6,m.lamp);
    h.box(a,2.3,.16,2.8,front+3.5,.18,p,m.concrete);
    h.cyl(a,.45,.45,.9,front+3.8,.46,p+4.1,m.rubber,12);
    h.cyl(a,.45,.45,.55,front+3.8,1.16,p+4.1,m.rubber,12);
    h.box(a,.8,1.55,1.12,front+3.2,.79,p-4.0,m.red);
  }
  plaque(h,a,'MOTOR CITY RACE GARAGES',front+.60,10.55,0,37,2.1,Math.PI/2);
  for(const side of [-1,1]){const zz=side*d/2;for(let x1=-9;x1<=9;x1+=6)panel(h,a,m,x1,5.1,zz+side*.05,4.2,5.2,side<0?Math.PI:0,m.glass);}
  for(let z1=-38;z1<=38;z1+=26){h.box(a,5,1.15,6,-3,ht+.69,z1,m.steel);h.box(a,4.7,.25,5.6,-3,ht+1.3,z1,m.roof);}
  return a;
}

function urbanShop(h,g,m,x,z,w,d,ht,name,variant,yaw=0){
  const a=h.group();a.position.set(x,floor,z);a.rotation.y=yaw;g.add(a);
  const body=variant%2?m.brickDark:m.brick,trim=variant%3===0?m.navy:variant%3===1?m.red:m.cream;
  h.box(a,w,ht,d,0,ht/2,0,body);h.box(a,w+.42,.36,d+.48,0,ht+.2,0,m.roof);
  h.box(a,w+.64,.32,d+.64,0,.24,0,m.concrete);
  const facade=d/2;
  h.box(a,w+.25,.72,.34,0,ht-.38,facade+.19,m.cream);
  const n=Math.floor(w/7.0),step=w/n;
  for(let i=0;i<n;i++){
    const q=-w/2+step*(i+.5);
    panel(h,a,m,q,ht*.55,facade+.055,step*.78,ht*.49,0,m.glass);
    h.box(a,.36,ht-.6,.31,q-step/2+.16,ht*.50,facade+.16,m.cream);
    h.box(a,step*.8,.26,.49,q,ht*.29,facade+.30,m.concrete);
    if(i%2===0)h.box(a,.22,.33,.42,q,ht*.75,facade+.32,m.lamp);
  }
  h.box(a,w*.91,.3,2.6,0,ht*.37,facade+1.2,trim);
  plaque(h,a,name,0,ht-.25,facade+.43,w*.79,2.1);
  for(const side of [-1,1])for(let i=0;i<Math.floor(d/9);i++)panel(h,a,m,side*w/2+side*.06,ht*.57,-d/2+4.4+9*i,5.7,ht*.46,side*Math.PI/2,m.glass);
  h.box(a,w*.31,1.25,d*.35,-w*.22,ht+.79,-d*.14,m.steel);
  h.box(a,w*.32,.22,d*.36,-w*.22,ht+1.47,-d*.14,m.roof);
  return a;
}

function parking(h,g,m,x,z,w,d,seed,withCars=true){
  pad(h,g,m.pavement,x,z,w,d,floor+.045);
  const r=h.rng(seed),rows=Math.max(1,Math.floor(d/13)),spaces=Math.max(1,Math.floor((w-2)/2.75));let parked=0;
  for(let j=0;j<rows;j++){
    const at=rows===1?z:z-d/2+5+ j*(d-10)/(rows-1);
    for(let i=0;i<=spaces;i++){
      const q=x-(spaces*2.75)/2+i*2.75;pad(h,g,m.white,q,at,.095,5.5,floor+.055);
      if(i<spaces&&withCars){car(h,g,m,q+1.375,at,(j%2)*Math.PI,Math.floor(r()*7));parked++;}
    }
  }
  return {spaces:rows*spaces,parked};
}
function occupiedLot(h,t,g,m,stats,id,name,x,z,w,d,seed){
  const result=parking(h,g,m,x,z,w,d,seed);
  stats.parkingSpaces+=result.spaces;stats.parkedVehicles+=result.parked;stats.vehicles+=result.parked;
  record(t,id,name,'parking',x,z,w,d,{capacity:result.spaces,occupied:result.parked});
}
function raceAwning(h,g,m,x,z,variant){
  const cloth=[m.red,m.navy,m.gold][variant%3],posts=[[-2,-2],[-2,2],[2,-2],[2,2]];
  for(const [a,b] of posts)h.cyl(g,.07,.09,3,x+a,floor+1.5,z+b,m.dark,7);
  for(const side of [-1,1]){const roof=h.box(g,2.3,.15,4.5,x+side*1.04,floor+3.31,z,cloth);roof.rotation.z=-side*.19;}
  h.box(g,4.5,.52,.11,x,floor+3.07,z+2.26,m.white);h.box(g,3.3,.15,.9,x,floor+1.15,z+.85,m.concrete);
  for(const side of [-1,1])h.box(g,.09,1.05,.09,x+side*1.3,floor+.52,z+.85,m.dark);
  h.box(g,1.1,1.00,.70,x-1.5,floor+.61,z-1.0,m.red);
  for(let i=0;i<3;i++)h.cyl(g,.33,.33,.25,x+1.3,floor+.18+i*.24,z-1.0,m.rubber,10);
}

function denseVenueFrontage(h,t,g,m,stats){
  // Dedicated fan parking and proper sidewalks fill the blank grass on
  // either side of the opening straight while keeping the engine visible.
  const lots=[
    ['front-fan-court','Opening straight spectator parking',41,-146,28,80,510],
    ['return-service-court','Return straight service visitor parking',32,198,16,35,511],
    ['stadium-overflow','Stadium return-side overflow parking',86,124,41,32,512],
    ['turn-one-trackside-lot','Infield showroom overflow parking',-29,-191,12,42,513],
    ['front-inner-fan-lot','Infield pit viewing parking',-29,103,12,34,514],
    ['return-inner-fan-lot','Infield return-side visitor parking',-29,178,12,52,515],
  ];
  for(const [id,name,x,z,w,d,seed] of lots)occupiedLot(h,t,g,m,stats,id,name,x,z,w,d,seed);
  for(const [x,z,w,d] of [[20.5,-152,4.5,112],[-20.5,0,4.0,430],[20.5,198,4.5,43],[61,-146,6.0,87],[-40,-191,4,43],[-40,177,4,58]])pad(h,g,m.slabs,x,z,w,d,floor+.029);
  for(const [x,z] of [[20,-190],[20,-174],[20,-158],[20,-142],[20,-126],[20,-110],[-19,-210],[-19,-190],[-19,-170],[-19,-37],[-19,0],[-19,36],[-19,74],[-19,108],[-19,166],[-19,188],[-19,209]]){
    h.box(g,1.4,.43,3.6,x,floor+.215,z,m.brick);
    for(let i=0;i<3;i++)h.ell(g,.63,.44,.65,x,floor+.71,z-1.10+i*1.10,m.leaves[(i+2)%4],8);
  }
  for(const [x,z] of [[56,-181],[56,-155],[56,-130],[56,-110],[58,111],[58,137],[-40,-211],[-40,-171],[-40,83],[-40,119],[-80,145],[-105,176]]){cityTree(h,g,m,x,z,5000+Math.round(x*17+z),.78);stats.trees++;}
  // A low visitor service frontage faces the new lot and does not interrupt
  // the monument's approach or any sponsor face. Foot access is via X+61.
  for(const [i,z] of [-158,-122].entries()){
    urbanShop(h,g,m,60.5,z,7.0,5.6,3.7,i?'RACE SOUVENIRS':'TICKETS',i,-Math.PI/2);
    record(t,`front-kiosk-${i}`,i?'Race souvenir kiosk':'Visitor ticket booth','visitor-service',60.5,z,5.6,7,{height:3.7});
  }
  for(const [x,z] of [[24,-204],[-24,-213],[-24,-169],[-79,153],[-108,178]])lamps(h,g,m,x,z,0);
}

function denseInfield(h,t,g,m,stats){
  // Parking serving the infield service spine and showrooms, and full
  // employee lots at the parts/tool delivery buildings.
  const lots=[
    ['dealer-visitor-north','Showroom visitor parking north',-101,-163,32,36,520],
    ['dealer-visitor-south','Showroom visitor parking south',-101,-113,32,36,521],
    ['garage-employee','Race garage crew parking',-119,0,12.5,107,522],
    ['infield-fan-court','Infield hospitality and spectator parking',-97,112,40,58,523],
    ['parts-yard-employee','Backstretch parts and tool employee parking',-182,-17,24,68,524],
    ['equipment-yard-employee','Equipment depot visitor parking',-184,141,24,32,525],
  ];
  for(const [id,name,x,z,w,d,seed] of lots)occupiedLot(h,t,g,m,stats,id,name,x,z,w,d,seed);
  for(const [x,z,w,d] of [[-199,-17,13,5],[-199,141,12,5],[-205,138,7,8],[-97,78,5,13],[-101,-140,5,10],[-101,-137,6,8],[-124,0,3.0,110]])pad(h,g,m.pavement,x,z,w,d,floor+.050);
  // Crew equipment and awnings occupy the shop frontage, in front of bays
  // and clear of the transporter aisle. Leave a walkable gap to road doors.
  for(const [i,z] of [-45,-17,11,39].entries()){
    raceAwning(h,g,m,-77,z,i);record(t,`garage-crew-awning-${i}`,'Race mechanic crew awning and tools','race-support',-77,z,4.5,4.5);
  }
  for(const [x,z] of [[-116,-175],[-116,-145],[-116,-93],[-121,-64],[-121,64],[-117,84],[-117,137],[-195,-52],[-195,16],[-198,125],[-196,158]]){cityTree(h,g,m,x,z,5400+Math.round(x*17+z),.72);stats.trees++;}
  for(const [x,z] of [[-133,-174],[-133,-107],[-127,-50],[-127,50],[-116,109],[-197,-18],[-197,141]])lamps(h,g,m,x,z,0);
}

function turnStreetscape(h,t,g,m,stats){
  const routePoint=(s,side,offset)=>{const q=t.sampleAt(s),p=q.pos.clone().addScaledVector(q.right,side*offset);return [p.x,p.z];};
  const boardStations=[.055,.185,.280,.397,.449,.545,.632,.728,.817,.915].map(f=>f*t.totalLength);
  // Landscaped promenades mirror the real turning radius, with purposeful
  // open sightlines at the individually mounted boards and racing markers.
  for(const [start,end] of [[225,550],[1044,1378]])for(const side of [-1,1]){
    const points=[];
    for(let s=start;s<end;s+=10){
      const b=Math.min(s+10,end),a=routePoint(s,side,22.5),c=routePoint(b,side,22.5);
      points.push(a);surface(h,g,m.slabs,[routePoint(s,side,20.8),routePoint(b,side,20.8),routePoint(b,side,24.2),routePoint(s,side,24.2)],6,floor+.035);
      if(b===end)points.push(c);
    }
    t.motorMainObjects.push({id:`turn-promenade-${start}-${side}`,name:'Tree-lined corner public promenade',zone:'venue',kind:'pedestrian-path',width:3.4,polyline:points});
    // Landscaped municipal flower beds follow the edge of the public walk,
    // adding bright event-day color while remaining below sponsor sightlines.
    for(let s=start+8;s<end-8;s+=12){
      if(boardStations.some(st=>Math.abs(st-s)<25))continue;
      const [x,z]=routePoint(s,side,18.6),p=t.sampleAt(s);
      flowerBed(h,g,m,x,z,Math.atan2(-p.tangent.z,p.tangent.x),4801+Math.round(s)*5+side);
    }
    for(let s=start+12;s<end-12;s+=23){
      if(boardStations.some(st=>Math.abs(st-s)<34))continue;
      const [x,z]=routePoint(s,side,28.8);
      pad(h,g,m.slabs,x,z,4.3,4.3,floor+.035);
      h.box(g,3.0,.20,3.0,x,.08,z,m.concrete);
      if(side===1&&x>15&&x<38&&z>229&&z<264){
        for(const offset of [-.85,0,.85])h.ell(g,.70,.55,.63,x+offset,floor+.76,z,m.leaves[2],8);
      }else{cityTree(h,g,m,x,z,3844+Math.round(s)*3+side,.78);stats.trees++;}
      const [lx,lz]=routePoint(s+5,side,24.4);lamps(h,g,m,lx,lz,0);
    }
  }
  for(const side of [-1,1]){
    // A city park occupies each infield curve, with grounded planters,
    // stone plaza, trees and seats linked to the existing guest services.
    const z=side*279,x=-114;
    pad(h,g,m.slabs,x,z,56,29,floor+.022);
    h.cyl(g,7.3,7.7,.75,x,floor+.375,z,m.brick,24);
    h.cyl(g,7.0,7.0,.14,x,floor+.79,z,m.grass,24);
    cityTree(h,g,m,x,z,4111+side,1.12);stats.trees++;
    for(const px of [-21,21])for(const pz of [-8,8]){
      h.box(g,4.2,.38,2.4,x+px,floor+.19,z+pz,m.brick);
      h.box(g,3.85,.08,2.1,x+px,floor+.41,z+pz,m.grass);
      cityTree(h,g,m,x+px,z+pz,4120+px+pz+side,.73);stats.trees++;
      h.box(g,3.0,.23,.70,x+px,floor+.62,z+pz+side*2.1,m.cream);
      h.box(g,.30,.63,.32,x+px-1.15,floor+.31,z+pz+side*2.1,m.dark);
      h.box(g,.30,.63,.32,x+px+1.15,floor+.31,z+pz+side*2.1,m.dark);
    }
    pad(h,g,m.slabs,-114,side*250,8,30,floor+.024);
    record(t,`fan-park-${side}`,'Motor City infield fan park','park',x,z,56,29);
    // Compact motor-commerce blocks face each corner and tie into the city
    // boulevard beyond, filling the formerly empty horizon at driver level.
    // The commercial blocks sit beyond the outer boulevard, clear of the
    // protected illustrated board sightlines around the ends of the oval.
    const shopZ=side*416,shops=side<0?['METRO AUTO ELECTRIC','MOTOR CITY PARTS','NORTH END CAFE']:['YELLOW DOG SALVAGE','ROCKET BURGER','WAX & DETAIL'];
    for(let i=0;i<3;i++){
      const px=-187+i*66,w=34+((i+1)%2)*5,d=17,hg=12+(i%3)*2;
      pad(h,g,m.slabs,px,shopZ,w+5,d+5,floor+.018);
      urbanShop(h,g,m,px,shopZ,w,d,hg,shops[i],i,side>0?Math.PI:0);
      record(t,`corner-city-${side}-${i}`,shops[i],'commercial',px,shopZ,w,d,{height:hg});
      const parkingZ=shopZ-side*14;pad(h,g,m.pavement,px,parkingZ,w-3,8,floor+.046);
      pad(h,g,m.pavement,px,side*397,5,16,floor+.048);
      for(let j=0;j<4;j++){
        const X=px-12+j*7;pad(h,g,m.white,X,parkingZ,.11,5.4,floor+.057);
        if(j%3!==0){car(h,g,m,X+1.5,parkingZ,side>0?0:Math.PI,i+j);stats.vehicles++;}
      }
      lamps(h,g,m,px+w/2+1,shopZ-side*12,0);
    }
  }
}

function mergeStatic(T,g){
  g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),buckets=new Map();
  g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.material||Array.isArray(o.material)||o.material.transparent)return;
    const names=Object.keys(o.geometry.attributes);if(!names.every(k=>['position','normal','uv','color'].includes(k)))return;
    const key=[o.material.uuid,names.sort().join(','),o.castShadow,o.receiveShadow].join('|');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o);});
  let saved=0;
  for(const items of buckets.values()){
    if(items.length<2)continue;const first=items[0],attrs=Object.keys(first.geometry.attributes),count=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0),arrays={};
    for(const k of attrs)arrays[k]=new Float32Array(count*first.geometry.attributes[k].itemSize);
    const indices=[];let offset=0;
    for(const o of items){const geom=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),n=geom.attributes.position.count;
      for(const k of attrs)arrays[k].set(geom.attributes[k].array,offset*geom.attributes[k].itemSize);
      if(geom.index)for(const q of geom.index.array)indices.push(q+offset);else for(let q=0;q<n;q++)indices.push(q+offset);
      offset+=n;geom.dispose();o.parent.remove(o);o.geometry.dispose();}
    const geo=new T.Geometry();for(const k of attrs)geo.setAttribute(k,new T.Attribute(arrays[k],first.geometry.attributes[k].itemSize));geo.setIndex(indices);geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,first.material);mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;mesh.name='Motor City venue static batch';g.add(mesh);saved+=items.length-1;
  }
  return saved;
}

export function buildMotorCityVenue(T,t){
  const h=createHelpers(T),m=materials(h),stats={trees:0,vehicles:0,parkingSpaces:0,parkedVehicles:0,merged:0,accessRoads:0};
  t.groundAt=()=>floor;
  const root=h.group();root.name='Motor City streets, race-day paddock and urban landscape';t.group.add(root);
  // The base plane is textured grass rather than the flat software-test plane;
  // all city surfaces and race pavement layer above it at distinct elevations.
  const ground=pad(h,root,m.grass,-180,0,2400,4800,floor);ground.name='Motor City textured urban terrain';
  const roads=h.group();root.add(roads);
  for(const road of MOTOR_CITY_LAYOUT.roads){street(h,roads,m,road);t.motorMainObjects.push({id:road.name.toLowerCase().replaceAll(' ','-'),name:road.name,kind:'access-road',zone:'venue',width:road.width,polyline:road.points});stats.accessRoads++;}
  for(const side of [-1,1]){
 for(const [x,z] of [[-225,331],[-96,361],[-62,361],[-24,342],[9,339],[41,322],[80,286],[-194,348]]){
  pad(h,roads,m.pavement,x,z*side,26,8,floor+.072);
  for(let i=0;i<7;i++){
    if(i===3&&x%2)continue;
    car(h,roads,m,x+3.27*(i-3),z*side,i%3?0:Math.PI,Math.abs(x+i)%7);
    stats.vehicles++;
  }
  lamps(h,roads,m,x+12,z*side,side*Math.PI*.5);
 }
}
for(const [x,z,angle] of [[-29,-72,Math.PI/2],[13,342,Math.PI],[73,289,Math.PI*.75]]){
  pad(h,roads,m.pavement,x,z,angle===Math.PI/2?13:24,angle===Math.PI/2?24:10,floor+.09);
  for(let i=-3;i<=3;i++){
    car(h,roads,m,x+3.07*i*Math.cos(angle),z-3.07*i*Math.sin(angle),angle+.21,i+3);stats.vehicles++;
  }
}
stats.merged+=mergeStatic(T,roads);

  const paddock=h.group();root.add(paddock);
  pad(h,paddock,m.slabs,-94,0,33,116,floor+.012);
  garage(h,paddock,m,-94,0);record(t,'race-garages','Eight-bay Motor City race garages','race',-94,0,29,112,{height:12});
  pad(h,paddock,m.pavement,-49,3,50,122,floor+.045);record(t,'transporter-apron','Team transporter and mechanic apron','parking',-49,3,50,122);
  for(let j=0;j<5;j++)for(let i=0;i<2;i++){
    const x=-64+i*21,z=-47+j*24;transporter(h,paddock,m,x,z,i===0?Math.PI/2:-Math.PI/2,j+i*2);stats.vehicles++;
    pad(h,paddock,m.white,x,z-9,19,.11,floor+.055);
  }
  for(const z of [-29,0,29,58])lamps(h,paddock,m,-37,z,Math.PI);
  stats.merged+=mergeStatic(T,paddock);

  const back=h.group();root.add(back);
  for(const [id,name,x,z,w,d,ht,variant] of [
    ['parts-trades','ACME CARBURETOR SHOP',-176,-116,67,35,11,1],
    ['equipment-depot','DETROIT EQUIPMENT CO.',-176,67,70,35,13.5,2],
  ]){
    pad(h,back,m.slabs,x,z,39,w+3,floor+.015);
    // The trade works use industrial geometry in the same two service parcels.
    record(t,id,name,'service',x,z,d,w,{height:ht});
    for(let i=0;i<3;i++){car(h,back,m,-200,z-23+i*22,0,i+variant,true);stats.vehicles++;}
  }
  for(const z of [-69,17,114,139]){cityTree(h,back,m,-191,z,900+(z+180),.85);stats.trees++;lamps(h,back,m,-201,z,Math.PI/2);}
  stats.merged+=mergeStatic(T,back);

  const turns=h.group();root.add(turns);
  // The two infield bends are destinations joined to the access spine, rather than a bare endcap.
  pad(h,turns,m.slabs,-117,-222,76,52,floor+.015);
  urbanShop(h,turns,m,-123,-218,36,27,12.2,'MOTOR CITY AUTO TRADES',0,Math.PI);
  record(t,'turn1-trades','Motor City Auto Trades','service',-123,-218,36,27,{height:12.2});
  urbanShop(h,turns,m,-87,-222,24,24,8.1,'TIRE & SERVICE',1,Math.PI);
  record(t,'turn1-tires','Turn One tire and service shop','service',-87,-222,24,24,{height:8.1});
  occupiedLot(h,t,turns,m,stats,'turn-one-guest-lot','Turn One guest and auto trades parking',-118,-186,65,17,621);
  pad(h,turns,m.slabs,-114,195,88,52,floor+.012);
  urbanShop(h,turns,m,-87,207,31,24,9.1,'ROCKET LUNCH',1,0);record(t,'turn4-diner','Vintage race-day lunch counter','hospitality',-87,207,31,24,{height:9.1});
  urbanShop(h,turns,m,-142,192,27,31,11,'CITY RACE CLUB',0,0);record(t,'race-club','Motor City race club','hospitality',-142,192,27,31,{height:11});
  occupiedLot(h,t,turns,m,stats,'turn-four-guest-lot','Turn Four hospitality parking',-118,232,64,17,822);
  for(const [x,z] of [[-73,-191],[-82,-252],[-150,-186],[-159,-235],[-91,164],[-67,195],[-166,193],[-153,229],[-115,154]]){cityTree(h,turns,m,x,z,Math.abs(x*43+z),1);stats.trees++;}
  for(const [x,z] of [[-72,-202],[-151,-202],[-155,162],[-62,178],[-106,238]])lamps(h,turns,m,x,z,0);
  stats.merged+=mergeStatic(T,turns);

  const parkingZone=h.group();root.add(parkingZone);
  // A real public sidewalk links every ticket/concession building to the
  // two marked parking courts and boulevard junctions.
  pad(h,parkingZone,m.slabs,62,38,7.5,266,floor+.012);
  occupiedLot(h,t,parkingZone,m,stats,'stadium-parking-north','Visitor parking at start finish',86,-55,41,70,1991);
  occupiedLot(h,t,parkingZone,m,stats,'stadium-parking-south','Visitor parking return side',86,55,41,70,2085);
  pad(h,parkingZone,m.slabs,89,-98,42,7,floor+.016);pad(h,parkingZone,m.slabs,89,105,42,7,floor+.016);
  for(let z=-283;z<=283;z+=23){if(Math.abs(z+145)<36||Math.abs(z-180)<33)continue;cityTree(h,parkingZone,m,111,z,2120+z,1);stats.trees++;if(z%2===0)lamps(h,parkingZone,m,112,z,Math.PI);}
  for(let z=-268;z<=268;z+=24){cityTree(h,parkingZone,m,133,z,2120-z,.92);stats.trees++;}
  stats.merged+=mergeStatic(T,parkingZone);

  const frontage=h.group();root.add(frontage);denseVenueFrontage(h,t,frontage,m,stats);stats.merged+=mergeStatic(T,frontage);
  const infieldCrowdParking=h.group();root.add(infieldCrowdParking);denseInfield(h,t,infieldCrowdParking,m,stats);stats.merged+=mergeStatic(T,infieldCrowdParking);

  // Street-facing commercial architecture behind the venue parking creates
  // a purpose-built district rather than a single road surrounded by lawn.
  const streetBlocks=h.group();root.add(streetBlocks);
  for(const [i,z] of [-250,-195,-100,-42,25,91,145,247].entries()){
    const w=30+(i%3)*7,d=26+(i%2)*8,x=158+(i%2)*6;
    pad(h,streetBlocks,m.slabs,x,z,d+5,w+6,floor+.015);
    const names=['TOOL & DIE SUPPLY','METRO PARTS','MOTOR CITY GEAR','PIT LANE CAFE','TUNE & TIRE','RACE MERCHANDISE','CITY AUTO ELECTRIC','DETROIT MOTOR CLUB'];
    urbanShop(h,streetBlocks,m,x,z,w,d,9+i%3*2.2,names[i],i,-Math.PI/2);
    record(t,`front-block-${i+1}`,names[i],'commercial',x,z,d,w,{height:9+i%3*2.2});
  }
  for(const z of [-285,-226,-166,-85,-15,46,118,212,280])lamps(h,streetBlocks,m,138,z,Math.PI);
  // Full employee parking behind the street-facing shops. The rear lane
  // joins their individual service entries and is separated from visitors.
  pad(h,streetBlocks,m.pavement,236,0,8,570,floor+.045);
  for(const z of [-284,284])pad(h,streetBlocks,m.pavement,177,z,119,8,floor+.046);
  for(const [i,z] of [-245,-158,-70,20,110,200,260].entries()){
    occupiedLot(h,t,streetBlocks,m,stats,`street-employee-lot-${i}`,'Commercial district employee parking',209,z,39,49,570+i);
    pad(h,streetBlocks,m.pavement,232,z,12,5,floor+.048);
  }
  stats.merged+=mergeStatic(T,streetBlocks);

  const industryGround=h.group();root.add(industryGround);
  // The through railway follows the industrial-to-city avenue. Surface its
  // support corridor to the outer streets, preserving the race safety verge.
  pad(h,industryGround,m.slabs,-273,0,16,1100,floor+.022);
  pad(h,industryGround,m.pavement,-273,0,11.5,1100,floor+.040);
  pad(h,industryGround,m.slabs,-246,0,3.5,420,floor+.022);
  for(const [x,z,w,d] of [[-371,-198,81,106],[-377,-76,88,110],[-374,48,80,108],[-384,178,97,124]])pad(h,industryGround,m.slabs,x,z,w,d,floor+.010);
  record(t,'rail-paved-utility','Elevated rail avenue and support pavement','rail-service',-273,0,16,1100);
  stats.merged+=mergeStatic(T,industryGround);

  // Street trees at the ends follow the outside access route, where their spacing and roots have plausible urban context.
  const parks=h.group();root.add(parks);
  for(const side of [-1,1])for(let i=0;i<13;i++){
    const x=-276+i*27,z=side*(392+6*Math.sin(i*.9));
    if(x>-280&&x<-266)continue;
    cityTree(h,parks,m,x,z,3100+i+(side>0?20:0),.92);stats.trees++;
  }
  turnStreetscape(h,t,parks,m,stats);
  stats.merged+=mergeStatic(T,parks);
  t.motorInfield={zones:['race garages','transporter apron','backstretch trade shops','turn-one guest services','turn-four hospitality'],stats,roads:MOTOR_CITY_LAYOUT.roads.filter(r=>r.name.startsWith('Infield')||r.name.includes('Paddock')||r.name.includes('paddock'))};
  t.motorLandscape=stats;
}
