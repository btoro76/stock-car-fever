import {createHelpers} from './moonshine-assets/helper.mjs';
import {MOTOR_CITY_INFILL_SITES} from './motor-city-infill-plan.js';

const floor=-.06;
const rectangle=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const M=Math.PI;

function materials(h){
  const T=h.T;
  const repeat=(name,w,H,draw)=>{const map=h.tex('motor-infill '+name,w,H,draw);map.wrapS=map.wrapT=T.repeat;return map;};
  const brick=repeat('automotive brick',512,512,(c,w,H)=>{
    const r=h.rng(746);c.fillStyle='#85543d';c.fillRect(0,0,w,H);
    for(let y=0;y<H;y+=24)for(let x=-(y/24%2)*30;x<w;x+=60){const v=130+Math.round(39*r());c.fillStyle=`rgb(${v+52},${v-42},${v-76})`;c.fillRect(x+1,y+1,58,22);c.fillStyle='#ffd09a80';c.fillRect(x+1,y+1,57,1.7);c.fillStyle='#702d2180';c.fillRect(x+1,y+20,57,1);for(let k=0;k<12;k++){c.fillStyle=k%3?'#7137333a':'#ffdb8b32';c.fillRect(x+r()*57,y+2+r()*18,1+r()*3,1+r()*2);}}
  }); brick.repeat.set(5,2.2);
  const limestone=repeat('limestone panel',256,256,(c,w,H)=>{
    const r=h.rng(384);c.fillStyle='#edc68d';c.fillRect(0,0,w,H);
    for(let i=0;i<1100;i++){const x=r()*w,y=r()*H;c.fillStyle=i%2?'#867d7436':'#fff2d13a';c.fillRect(x,y,.6+r()*3,.6+r()*2);}
    for(let y=0;y<H;y+=64){c.fillStyle='#7a7061';c.fillRect(0,y,w,1.1);c.fillStyle='#e9d8bb';c.fillRect(0,y+1.1,w,1.1);}
    for(let x=0;x<w;x+=128){c.fillStyle='#8c8275';c.fillRect(x,0,1.5,H);}
  }); limestone.repeat.set(3,2);
  const glass=h.tex('motor-infill warm street glass',256,256,(c,w,H)=>{
    const q=c.createLinearGradient(0,0,w,H);q.addColorStop(0,'#aad8ff');q.addColorStop(.22,'#568bb6');q.addColorStop(.45,'#244d86');q.addColorStop(.62,'#ffc25e');q.addColorStop(.78,'#e58a36');q.addColorStop(1,'#78462b');c.fillStyle=q;c.fillRect(0,0,w,H);
    c.fillStyle='#fff4c52e';for(let x=-60;x<w;x+=66){c.beginPath();c.moveTo(x,H);c.lineTo(x+72,0);c.lineTo(x+100,0);c.lineTo(x+25,H);c.closePath();c.fill();}
    c.fillStyle='#313b49';c.fillRect(0,H*.58,w,2);c.fillRect(w*.48,0,2,H);
  });
  const shutter=repeat('rolled steel door',256,256,(c,w,H)=>{
    const q=c.createLinearGradient(0,0,w,0);q.addColorStop(0,'#777f82');q.addColorStop(.4,'#cdd1ca');q.addColorStop(1,'#798687');c.fillStyle=q;c.fillRect(0,0,w,H);
    for(let y=0;y<H;y+=16){c.fillStyle='#4b5556';c.fillRect(0,y,w,2);c.fillStyle='#f3f0dd60';c.fillRect(0,y+2,w,2);}
  });
  const pavement=repeat('paved city parcel',512,512,(c,w,H)=>{
    const r=h.rng(313);c.fillStyle='#8a867b';c.fillRect(0,0,w,H);
    for(let i=0;i<6500;i++){const x=r()*w,y=r()*H;c.fillStyle=['#4e484922','#c3b6a744','#66626555','#a9a49c44'][i%4];c.fillRect(x,y,1+r()*3,1+r()*2);}
    for(let y=0;y<H;y+=128){c.fillStyle='#77716d80';c.fillRect(0,y,w,2);}
    for(let x=0;x<w;x+=128){c.fillStyle='#77716d50';c.fillRect(x,0,2,H);}
  });
  const sidewalk=repeat('paver sidewalk',256,256,(c,w,H)=>{
    const r=h.rng(471);c.fillStyle='#dfba89';c.fillRect(0,0,w,H);
    for(let i=0;i<2300;i++){c.fillStyle=i%2?'#e9d7bd34':'#756e6334';c.fillRect(r()*w,r()*H,1+r()*3,1+r()*2);}
    for(let x=0;x<w;x+=64){c.fillStyle='#837d70';c.fillRect(x,0,1.2,H);}for(let z=0;z<H;z+=64){c.fillStyle='#82766c';c.fillRect(0,z,w,1.2);}
  });
  const l=(color,map)=>new T.Lit({color,...(map?{map}:{}),side:T.double});
  const p=(color,map)=>new T.Phong({color,...(map?{map}:{}),specular:0x989b99,shininess:34,side:T.double});
  const glazing=p(0xfff1cc,glass);glazing.emissive.setHex(0xe6a350);glazing.emissiveMap=glass;glazing.emissiveIntensity=1.09;
  return {brick:l(0xffffff,brick),brickDark:l(0xd19972,brick),stone:l(0xffffff,limestone),glass:glazing,roller:l(0xffffff,shutter),parcel:l(0xffffff,pavement),sidewalk:l(0xffffff,sidewalk),navy:l(0x174d92),red:l(0xe23420),gold:l(0xffbd3a),cream:l(0xffdf9f),dark:l(0x2c4259),roof:l(0x355a83),chrome:p(0xdbefff),grass:l(0x579536),bark:h.mat(0x78513a,'bark'),leaf:[0x9fbd48,0x6ca43b,0x469438,0xc2b848].map(v=>h.mat(v,'leaf')),lamp:new T.Basic({color:0xffd76b})};
}

function posFace(h,g,material,w,hg,x,y,z,angle=0){const o=h.face(g,w,hg,x,y,z,material,angle);o.castShadow=false;return o;}
function sign(h,g,text,w,hg,x,y,z,style='navy'){
  h.sign(g,text,w,hg,x,y,z,{bg:style==='red'?'#bd3020':'#17427a',fg:'#fff0ac',trim:'#efbc46',font:'Arial Black'});
}
function frameWindow(h,g,m,x,y,z,w,H){
  h.box(g,w+.30,H+.24,.22,x,y,z,m.dark);
  posFace(h,g,m.glass,w,H,x,y,z+.123);
  h.box(g,.12,H,.14,x,y,z+.17,m.stone);h.box(g,w,.14,.15,x,y-H*.09,z+.17,m.stone);
  h.box(g,w+.42,.17,.40,x,y-H/2-.11,z+.17,m.stone);
}
function entrance(h,g,m,x,z,w,H){
  h.box(g,w+.24,H+.32,.35,x,H/2,z,m.stone);
  posFace(h,g,m.glass,w,H,x,H/2,z+.19);
  h.box(g,.10,H,.15,x,H/2,z+.26,m.chrome);
  h.box(g,w+.30,.19,.36,x,H+.10,z+.19,m.stone);
  h.box(g,.12,.45,.12,x-.20,H*.42,z+.29,m.chrome);h.box(g,.12,.45,.12,x+.20,H*.42,z+.29,m.chrome);
}
function buildingFoot(h,g,m,w,d){h.box(g,w-.25,.27,d-.25,0,.135,0,m.stone);h.box(g,w-.15,.20,d-.15,0,.15,0,m.stone);}
function signTower(h,g,m,w,d,H,x,z){
  h.box(g,w,H,d,x,H/2,z,m.stone);
  for(const k of [-.34,.34])h.box(g,.22,H+.09,d+.16,x+w*k,H/2,z,m.chrome);
  h.box(g,w+.25,.35,d+.20,x,H+.17,z,m.cream);
  h.box(g,w*.73,1.05,d*.8,x,H+.70,z,m.stone);
}
function retail(h,g,m,w,d,name,variant){
  const b=w-.80,dep=d-1.15,front=dep/2,ht=variant===1?9.6:11.8;
  buildingFoot(h,g,m,w,d);
  h.box(g,b,ht,dep,0,ht/2,0,variant===1?m.brickDark:m.brick);
  h.box(g,b+.22,.48,dep+.18,0,ht-.21,0,m.stone);
  // Individual masonry bays and deeply framed street glazing, set between
  // articulated pilasters and a stepped cornice.
  const count=Math.max(3,Math.floor((b-2)/5.9)),step=b/count;
  for(let i=0;i<count;i++){
    const x=-b/2+step*(i+.5),left=x-step*.5+.14;
    h.box(g,.48,ht-.3,.37,left,ht*.50,front+.20,m.stone);
    if(i===Math.floor(count/2))entrance(h,g,m,x,front+.20,step*.64,3.55);
    else frameWindow(h,g,m,x,2.23,front+.21,step*.73,3.4);
    frameWindow(h,g,m,x,ht*.70,front+.19,step*.61,ht*.24);
    h.box(g,step*.84,.25,.58,x,4.30,front+.32,variant===1?m.red:m.navy);
    h.box(g,.19,.29,.37,x,4.77,front+.42,m.lamp);
  }
  const x=b*.18,tw=4.2;
  signTower(h,g,m,tw,2.1,ht+1.5,x,front-1.18);
  sign(h,g,name,Math.min(b*.82,27),1.8,0,ht-.45,front+.52,variant===1?'red':'navy');
  for(const side of [-1,1])for(let z=-dep/2+3.0;z<=dep/2-3;z+=6.3){
    const a=h.group();g.add(a);a.position.set(side*(b/2+.024),0,z);a.rotation.y=side*M/2;
    frameWindow(h,a,m,0,ht*.65,0,3.8,ht*.31);
  }
  h.box(g,b*.35,1.25,dep*.29,-b*.20,ht+.65,-dep*.21,m.roof);
  h.box(g,b*.39,.2,dep*.32,-b*.20,ht+1.35,-dep*.21,m.stone);
}

function garage(h,g,m,w,d,name){
  const b=w-1.0,dep=d-1.2,front=dep/2,H=8.9;
  buildingFoot(h,g,m,w,d);h.box(g,b,H,dep,0,H/2,0,m.brickDark);
  const bayCount=Math.max(3,Math.floor(b/7.2)),step=b/bayCount;
  for(let i=0;i<bayCount;i++){
    const x=-b/2+step*(i+.5),bw=step*.76;
    h.box(g,bw+.63,4.8,.37,x,2.4,front+.19,m.stone);
    h.box(g,bw,4.28,.30,x,2.35,front+.41,m.roller);
    h.box(g,.45,H-.45,.40,x-step/2+.15,H/2,front+.20,m.stone);
    frameWindow(h,g,m,x,6.58,front+.20,bw*.85,2.10);
    h.box(g,1.8,.18,1.5,x,4.64,front+.66,m.roof);
    h.box(g,.3,.29,.38,x,4.83,front+.42,m.lamp);
  }
  h.box(g,b+.28,.4,dep+.2,0,H+.03,0,m.stone);
  for(let i=0;i<3;i++){
    const x=-b/2+b*(i+.5)/3,w0=b/3;
    h.box(g,w0-.11,.24,dep,x,H+.17,0,m.roof);
    h.box(g,w0-.24,1.35,dep*.40,x,H+.85,-dep*.12,m.roof);
    h.box(g,w0-.02,.22,dep*.43,x,H+1.62,-dep*.12,m.stone);
    posFace(h,g,m.glass,w0-.58,.92,x,H+.85,dep*.08+.02);
  }
  sign(h,g,name,Math.min(b*.88,28),1.75,0,H-.45,front+.53);
  for(const side of [-1,1])for(let z=-dep/2+3.2;z<dep/2-3;z+=6.3){
    const a=h.group();a.position.set(side*(b/2+.026),0,z);a.rotation.y=side*M/2;g.add(a);frameWindow(h,a,m,0,5.75,0,3.6,2.65);
  }
}

function curvedEnd(h,g,m,width,depth,y,H,radius,material=m.cream){
  const T=h.T,pts=[],n=8,r=radius,x=width/2-r,z=depth/2-r;
  for(const [cx,cz,a0] of [[x,z,0],[x,-z,M/2],[-x,-z,M],[-x,z,3*M/2]])for(let j=0;j<=n;j++){
    const a=a0+j/n*M/2;pts.push([cx+r*Math.sin(a),cz+r*Math.cos(a)]);
  }
  // perimeter wall and top cap use the actual rounded plan; thin seam at
  // each facade bay reflects light as the racing camera moves across it.
  const verts=[],uv=[],ids=[];for(let i=0;i<pts.length;i++){
    const [X,Z]=pts[i];verts.push(X,y,Z,X,y+H,Z);uv.push(i/pts.length,0,i/pts.length,1);
    const k=i*2,ne=((i+1)%pts.length)*2;ids.push(k,ne,k+1,ne,ne+1,k+1);
  }
  const center=verts.length/3;verts.push(0,y+H,0);uv.push(.5,.5);
  for(let i=0;i<pts.length;i++)ids.push(center,((i+1)%pts.length)*2+1,i*2+1);
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(verts,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ids);geo.computeVertexNormals();return h.mesh(g,geo,material);
}
function diner(h,g,m,w,d,name,club=false){
  const b=w-1.35,dep=d-1.2,front=dep/2,H=club?9.4:6.75,R=2.8;
  buildingFoot(h,g,m,w,d);
  curvedEnd(h,g,m,b,dep,0,H,R,m.cream);
  // A rounded, glazed public-facing storefront with horizontal chrome banding.
  const count=Math.max(3,Math.floor((b-6)/4.3)),step=(b-5)/count;
  for(let i=0;i<count;i++){
    const x=-(b-5)/2+step*(i+.5);
    if(i===Math.floor(count/2))entrance(h,g,m,x,front-.01,step*.86,3.3);
    else frameWindow(h,g,m,x,2.50,front-.01,step*.86,3.25);
    if(club)frameWindow(h,g,m,x,6.90,front-.01,step*.82,2.35);
  }
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const a=h.group();g.add(a);const theta=side*(.24+i*.43),xx=side*(b/2-R)+R*Math.sin(theta),zz=front-R+R*Math.cos(theta);
    a.position.set(xx,0,zz);a.rotation.y=theta;
    frameWindow(h,a,m,0,2.6,0,1.65,3.02);
    if(club)frameWindow(h,a,m,0,6.9,0,1.65,2.10);
  }
  for(const side of [-1,1])for(let z=-dep/2+R+2.1;z<dep/2-R-1;z+=5.6){
    const a=h.group();g.add(a);a.position.set(side*(b/2+.02),0,z);a.rotation.y=side*M/2;
    frameWindow(h,a,m,0,2.45,0,4.3,3.16);if(club)frameWindow(h,a,m,0,6.9,0,4.3,2.10);
  }
  curvedEnd(h,g,m,b+.11,dep+.12,4.48,.30,R,m.red);
  curvedEnd(h,g,m,b+.26,dep+.25,H-.15,.40,R,m.chrome);
  curvedEnd(h,g,m,b*.83,dep*.70,H+.15,.46,R,m.roof);
  if(club){h.box(g,b*.62,.66,dep*.66,0,H+.67,-dep*.07,m.stone);h.box(g,b*.48,.25,dep*.52,0,H+1.10,-dep*.07,m.navy);}
  sign(h,g,name,Math.min(b*.85,27),1.65,0,H-.48,front+.21,'red');
  h.box(g,b*.65,.18,.48,0,3.96,front+.35,m.chrome);
  for(const side of [-1,1])h.box(g,.23,.31,.28,side*(b*.28),4.17,front+.39,m.lamp);
}

function showAsset(h,g,m,site){
  const [worldW,,worldD]=site.dimensions,w=worldD,d=worldW;
  if(site.kind==='garage')garage(h,g,m,w,d,site.name.toUpperCase());
  else if(site.kind==='diner'||site.kind==='club')diner(h,g,m,w,d,site.name.toUpperCase(),site.kind==='club');
  else retail(h,g,m,w,d,site.name.toUpperCase(),site.kind==='shop'?1:0);
}

// Isolated approval proof uses the identical mesh routines that will be
// called during venue construction, centered for a diagnostic camera.
export function buildInfillPreview(T,id){
  const h=createHelpers(T),m=materials(h),site=MOTOR_CITY_INFILL_SITES.find(q=>q.id===id)||MOTOR_CITY_INFILL_SITES[0],g=h.group();
  showAsset(h,g,m,site);return g;
}

function paved(h,g,m,x,z,w,d,y){
  const T=h.T,p=[],u=[];for(const [X,Z] of rectangle(x,z,w,d)){p.push(X,y,Z);u.push(X/12,Z/12);}
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(p,3));geo.setAttribute('uv',new T.Attribute(u,2));geo.setIndex([0,2,1,0,3,2]);geo.computeVertexNormals();const o=h.mesh(g,geo,m);o.castShadow=false;
}
function closest(t,x,z){return t.samples.reduce((a,b)=>Math.hypot(b.pos.x-x,b.pos.z-z)<Math.hypot(a.pos.x-x,a.pos.z-z)?b:a,t.samples[0]);}
function planted(h,g,m,x,z,seed){
  const r=h.rng(seed),ht=4.7+r()*1.6,a=h.group();g.add(a);a.position.set(x,floor,z);
  h.box(a,2.5,.32,2.5,0,.16,0,m.stone);h.box(a,2.18,.08,2.18,0,.36,0,m.grass);
  h.cyl(a,.11,.25,ht*.74,0,ht*.37+.35,0,m.bark,8);
  for(let i=0;i<5;i++){
    const theta=i*2*M/5+r()*.25,dx=Math.cos(theta)*1.65,dz=Math.sin(theta)*1.65;
    h.beam(a,[0,ht*.36,0],[dx,ht*.78,dz],.095,m.bark,7);
    h.ell(a,1.32+r()*.20,1.28+r()*.48,1.36,dx,ht*.83,dz,m.leaf[(i+seed)%4],10);
  }
  h.ell(a,1.59,1.48,1.60,0,ht*.98,0,m.leaf[seed%4],10);
}
function bench(h,g,m,x,z,yaw=0){const a=h.group();g.add(a);a.position.set(x,floor,z);a.rotation.y=yaw;
  for(const side of [-1,1]){h.box(a,.14,.47,.47,side*1.0,.24,0,m.dark);h.box(a,.14,.87,.14,side*1.0,.48,-.24,m.dark);}
  for(let i=0;i<3;i++)h.box(a,2.25,.075,.13,0,.49,-.17+i*.16,m.stone);
  for(let i=0;i<2;i++)h.box(a,2.25,.13,.07,0,.69+i*.17,-.24,m.stone);
}

function streetVisitors(h,t,g,walks){
  const T=h.T,file='assets/golden-finish/crowd-atlas.webp';
  const atlas=h.tex('Motor City infield visitors, approved standing atlas',2048,2048,(c,w,H)=>c.clearRect(0,0,w,H));
  atlas.userData={asset:file,file,authored:false};
  const image=new Image();image.onload=()=>{atlas.dispose();atlas.source=new atlas.source.constructor(image);atlas.needsUpdate=true;atlas.userData.authored=true;};image.src=new URL('./'+file,import.meta.url).href;
  const material=new T.Lit({map:atlas,color:0xffffff,alphaTest:.43,side:T.double});material.color.multiplyScalar(1.22);
  const passable=new Set(['park','plaza','pedestrian-path','pedestrian-access','venue-parcel','rail-service','access-road']);
  const lots=t.motorMainObjects.filter(o=>o.footprint&&!passable.has(o.kind)).map(o=>{
    const xs=o.footprint.map(p=>p[0]),zs=o.footprint.map(p=>p[1]);return [Math.min(...xs)-.65,Math.max(...xs)+.65,Math.min(...zs)-.65,Math.max(...zs)+.65];
  });
  const variants=[[168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]],r=h.rng(3829);let count=0;
  const positions=[],uv=[],index=[];
  function person(x,z,yaw){
    if(lots.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d))return;
    if(Math.hypot(closest(t,x,z).pos.x-x,closest(t,x,z).pos.z-z)<t.wallOffset+2)return;
    const v=count%4,[left,upper,right,lower]=variants[v],ht=1.63+r()*.22,ratio=ht/(lower-upper),half=(right-left+12)*ratio*.5;
    const x0=x-Math.cos(yaw)*half,x1=x+Math.cos(yaw)*half,z0=z+Math.sin(yaw)*half,z1=z-Math.sin(yaw)*half,y=floor+.105;
    const u0=(v*512+left-6)/2048,u1=(v*512+right+6)/2048,v0=1-(1536+lower+6)/2048,v1=1-(1536+upper-6)/2048;
    const n=positions.length/3;positions.push(x0,y,z0,x1,y,z1,x1,y+ht,z1,x0,y+ht,z0);uv.push(u0,v0,u1,v0,u1,v1,u0,v1);index.push(n,n+1,n+2,n,n+2,n+3);count++;
  }
  // People arrive and queue in small groups along the actual fan and shop sidewalks.
  for(const [x,z,w,d] of walks){
    const long=Math.max(w,d),vertical=d>w;
    for(let offset=-long*.37;offset<long*.4;offset+=Math.max(12,long*.22))for(let i=0;i<5;i++){
      const along=offset+(i-2)*1.05+(r()-.5)*.4,across=(i%2?1:-1)*(.65+r()*.42);
      person(x+(vertical?across:along),z+(vertical?along:across),r()*M);
    }
  }
  if(count){const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(new Float32Array(positions),3));geo.setAttribute('uv',new T.Attribute(new Float32Array(uv),2));geo.setIndex(index);geo.computeVertexNormals();const mesh=h.mesh(g,geo,material);mesh.name='Organized race-day visitor groups on infield sidewalks';mesh.castShadow=false;mesh.receiveShadow=false;}
  return count;
}

function batch(T,g){
  g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),map=new Map();
  g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.material.transparent)return;const a=Object.keys(o.geometry.attributes);if(a.some(k=>!['position','normal','uv','color'].includes(k)))return;const key=[o.material.uuid,a.sort().join(','),o.castShadow,o.receiveShadow].join('|');if(!map.has(key))map.set(key,[]);map.get(key).push(o);});
  let saved=0;for(const items of map.values()){
    if(items.length<2)continue;const f=items[0],a=Object.keys(f.geometry.attributes),n=items.reduce((v,o)=>v+o.geometry.attributes.position.count,0),data={};for(const k of a)data[k]=new Float32Array(n*f.geometry.attributes[k].itemSize);
    const ix=[];let at=0;for(const o of items){const b=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),N=b.attributes.position.count;for(const k of a)data[k].set(b.attributes[k].array,at*b.attributes[k].itemSize);if(b.index)for(const i of b.index.array)ix.push(i+at);else for(let i=0;i<N;i++)ix.push(i+at);at+=N;b.dispose();o.parent.remove(o);o.geometry.dispose();}
    const geo=new T.Geometry();for(const k of a)geo.setAttribute(k,new T.Attribute(data[k],f.geometry.attributes[k].itemSize));geo.setIndex(ix);geo.computeBoundingSphere();const mesh=new T.Mesh(geo,f.material);mesh.castShadow=f.castShadow;mesh.receiveShadow=f.receiveShadow;mesh.name='Motor City compact infield frontage batch';g.add(mesh);saved+=items.length-1;
  }return saved;
}

export function buildMotorCityInfill(T,t){
  const h=createHelpers(T),m=materials(h),root=h.group();root.name='Connected Motor City infield street fronts and pedestrian parcels';t.group.add(root);
  // Continuous material-scaled occupation of the existing city blocks.
  // Their curb/road/parking overlays retain independent heights and remain physical.
  const parcels=[[-164,-112,89,89],[-166,-17,85,84],[-164,72,86,79],[-164,139,81,45],[-56,-143,58,132],[-56,151,58,143],[-94,0,76,135],[70,-151,96,108],[69,124,96,104],[70,263,82,62],[-301,0,50,540],[-113,-266,123,34],[-113,266,123,34]];
  const surface=h.group();root.add(surface);
  for(const [i,[x,z,w,d]] of parcels.entries()){
    // Each parcel has a hard-surfaced courtyard, building edge or service use.
    paved(h,surface,m.parcel,x,z,w,d,floor+.008);
    t.motorMainObjects.push({id:`urban-infill-parcel-${i}`,name:'Connected urban site paving',zone:'urban parcel',kind:'venue-parcel',footprint:rectangle(x,z,w,d),position:[x,floor,z],dimensions:[w,0,d]});
  }
  const walks=[[-42,-142,4.5,142],[-42,150,4.5,142],[-70,-84,47,4.2],[-70,94,47,4.2],[-70,153,47,4.2],[-70,208,47,4.2],[-160,-173,32,4],[-153,146,31,4],[61,-150,5,110],[62,263,5,66],[-114,-284,110,4.5],[-114,284,110,4.5]];
  for(const [i,[x,z,w,d]] of walks.entries()){
    paved(h,surface,m.sidewalk,x,z,w,d,floor+.033);
    t.motorMainObjects.push({id:`city-infill-walk-${i}`,name:'Connected shopfront pedestrian walkway',zone:'urban parcel',kind:'pedestrian-path',footprint:rectangle(x,z,w,d),position:[x,floor,z],dimensions:[w,0,d]});
  }
  let saved=batch(T,surface),trees=0;
  for(const [i,site] of MOTOR_CITY_INFILL_SITES.entries()){
    const [x,,z]=site.position,[w,,d]=site.dimensions,s=closest(t,x,z),g=h.group();root.add(g);g.position.set(x,floor,z);g.rotation.y=site.facade==='west'?-M/2:M/2;showAsset(h,g,m,site);
    const points=site.footprint,minimum=Math.min(...points.map(([X,Z])=>Math.hypot(closest(t,X,Z).pos.x-X,closest(t,X,Z).pos.z-Z)));
    t.motorMainObjects.push({...site,station:s.s,distanceToCenter:Math.hypot(s.pos.x-x,s.pos.z-z),minimumRoadClearance:minimum-t.wallOffset,material:'authored masonry, curved chrome glazing, roof, storefront and original placards'});
    saved+=batch(T,g);
  }
  const green=h.group();root.add(green);
  // Infill trees define a maintained urban boulevard along the curved ends
  // and pockets between the working sites, with walkways and seats.
  for(const side of [-1,1]){
    for(const [x,z] of [[-140,265],[-125,259],[-98,260],[-86,271],[-121,302]]){planted(h,green,m,x,side*z,1701+Math.abs(x*17+z));trees++;}
    for(const [x,z] of [[-154,228],[-70,232],[-81,247],[-142,247],[-112,310]]){const xx=x,zz=side*z;const q=closest(t,xx,zz);if(Math.hypot(q.pos.x-xx,q.pos.z-zz)>t.wallOffset+5){planted(h,green,m,xx,zz,3100+Math.abs(xx*19+zz));trees++;}}
    for(const [x,z] of [[-133,259],[-109,260],[-85,286]])bench(h,green,m,x,side*z-.9,0);
    // The corner fan court has planted seating rows between the kiosks and
    // the continuous curved spectator walkway, visible on the racing line.
    for(const [x,z] of [[-152,286],[-142,298],[-128,302],[-114,303],[-100,302],[-86,298],[-76,286]]){
      const zz=side*z,q=closest(t,x,zz);if(Math.hypot(q.pos.x-x,q.pos.z-zz)<t.wallOffset+6)continue;
      planted(h,green,m,x,zz,6000+Math.abs(x*23+zz));trees++;
      bench(h,green,m,x,zz-side*2.2,0);
    }
  }
  for(const [x,z] of [[-45,-103],[-43,-66],[-43,79],[-43,113],[-74,123],[-82,173],[-105,188],[-81,222],[-154,-154],[-141,162]]){
    planted(h,green,m,x,z,4300+Math.abs(x*19+z));trees++;
  }
  saved+=batch(T,green);
  const visitors=streetVisitors(h,t,root,walks);
  t.motorInfillRev2={buildings:MOTOR_CITY_INFILL_SITES.length,trees,pavedParcels:parcels.length,walkways:walks.length,drawsSaved:saved,visitors};
}
