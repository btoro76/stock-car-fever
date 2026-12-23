// Additional connected public viewing and concessions in the existing Texas venue.
import {createHelpers} from './moonshine-assets/helper.mjs';

const TAU=Math.PI*2;
const PORTRAITS=[[121,48,391,464],[144,48,367,464],[123,48,388,464],[114,48,397,464],[135,48,377,464],[109,48,403,464],[126,48,386,464],[118,48,393,464],[113,48,399,464],[136,48,376,464],[122,48,390,464],[127,48,385,464],[168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]];
function mats(h,t){const T=h.T,lit=(color,kind='paint')=>h.mat(color,kind,{side:T.double});
  const wood=lit(0xc18846,'wood'),timber=lit(0x8c552e,'wood'),red=lit(0xd73a25,'metal'),gold=lit(0xf6b72b,'paint'),cream=lit(0xffdfa4,'wood'),steel=lit(0x35544a,'metal'),stone=lit(0xd5b47d,'stone'),dark=lit(0x273239,'metal'),asphalt=lit(0x52616b,'concrete');
  const canopy=h.tex('Stampede spectator red metal roof',256,256,(c,w,H)=>{c.fillStyle='#bd3324';c.fillRect(0,0,w,H);for(let i=0;i<w;i+=16){c.fillStyle='#6c201c';c.fillRect(i,0,2,H);c.fillStyle='#f05b37';c.fillRect(i+2,0,2,H);}});canopy.wrapS=canopy.wrapT=T.repeat;canopy.repeat.set(7,3);
  return {wood,timber,red,gold,cream,steel,stone,dark,asphalt,roof:new T.Lit({map:canopy,side:T.double}),blue:lit(0x276aaa,'paint'),orange:lit(0xf18c25),white:lit(0xfff1c9),glass:new T.Phong({color:0x254c69,shininess:36,specular:0xe8e8d4}),lamp:new T.Basic({color:0xffe5a4}),rubber:lit(0x242121,'rubber'),chrome:new T.Phong({color:0xdbe1da,shininess:55}),crowd:new T.Lit({map:t.stampedeCrowdAtlas,color:0xffffff,side:T.double,alphaTest:.42}),paint:[0xc03424,0x24669a,0xe4ab33,0xe6d0a7,0x41785c,0x7e3d31,0x506d83,0xe18131].map(c=>new T.Phong({color:c,shininess:37,specular:0xd0d1c9}))};
}
function transformPoint(g,x,z){const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);return [g.position.x+c*x+s*z,g.position.z-s*x+c*z];}
function record(t,g,id,name,kind,x,z,w,d,height,extra={}){const p=transformPoint(g,x,z),footprint=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>transformPoint(g,x+a,z+b));t.stampedeObjects.push({id,name,kind,position:[p[0],g.position.y,p[1]],footprint,height,...extra});}
function panel(h,g,w,H,x,y,z,map){return h.face(g,w,H,x,y,z,map);}
function quadMesh(h,g,p,u,idx,material,name){const geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(new Float32Array(p),3));geo.setAttribute('uv',new h.T.Attribute(new Float32Array(u),2));geo.setIndex(idx);geo.computeVertexNormals();const o=h.mesh(g,geo,material);o.name=name;o.castShadow=false;return o;}
function paved(h,t,g,m,w,d,x,z,lift=.18){const nx=Math.ceil(w/3),nz=Math.ceil(d/3),p=[],u=[],ix=[];for(let i=0;i<=nz;i++)for(let j=0;j<=nx;j++){const X=x-w/2+w*j/nx,Z=z-d/2+d*i/nz,[a,b]=transformPoint(g,X,Z);p.push(X,t.groundAt(a,b)-g.position.y+lift,Z);u.push(X/8,Z/8);if(i&&j){const k=i*(nx+1)+j;ix.push(k-nx-2,k-1,k-nx-1,k-1,k,k-nx-1);}}quadMesh(h,g,p,u,ix,m,'Terrain-following public court');}
function visitors(h,g,m,positions){const v=[],u=[],ix=[],r=h.rng(925+positions.length);for(const p of positions){const [x,y,z,standing=1,angle=0]=p,variant=standing?12+Math.floor(r()*4):Math.floor(r()*12),[left,top,right,bottom]=PORTRAITS[variant],height=standing?1.63+r()*.19:1.40+r()*.08,half=(right-left+12)/(bottom-top)*height*.5,dx=Math.cos(angle)*half,dz=Math.sin(angle)*half,n=v.length/3;v.push(x-dx,y,z-dz,x+dx,y,z+dz,x+dx,y+height,z+dz,x-dx,y+height,z-dz);const col=variant%4,row=Math.floor(variant/4),u0=(col*512+left-6)/2048,u1=(col*512+right+6)/2048,v0=1-(row*512+bottom+6)/2048,v1=1-(row*512+top-6)/2048;u.push(u0,v0,u1,v0,u1,v1,u0,v1);ix.push(n,n+1,n+2,n,n+2,n+3);}quadMesh(h,g,v,u,ix,m.crowd,'Original race-day people atlas');}
function post(h,g,m,x,z,height=5){h.cyl(g,.11,.17,height,x,height/2,z,m.steel,8);h.box(g,.82,.21,.44,x,height,z,m.dark);h.box(g,.66,.075,.38,x,height-.15,z,m.lamp);}
function fence(h,g,m,x1,z1,x2,z2){const len=Math.hypot(x2-x1,z2-z1),count=Math.ceil(len/3.3);for(let i=0;i<=count;i++){const f=i/count,x=x1+(x2-x1)*f,z=z1+(z2-z1)*f;h.box(g,.17,1.24,.17,x,.62,z,m.timber);}for(const y of [.43,.91])h.beam(g,[x1,y,z1],[x2,y,z2],.095,m.wood,7);}
function roofedStand(h,t,g,m,title){const W=38,rows=6,step=1.75,rise=.69,base=.51,front=7.6,roofY=7.1;const crowd=[];
  paved(h,t,g,m.stone,40,16,0,1.0);
  for(let j=0;j<rows;j++){const y=base+j*rise,z=front-j*step;h.box(g,W,.24,step,0,y-.1,z,m.stone);h.box(g,W,.68,.14,0,y-.33,z-step/2,m.wood);for(const x of [-12,0,12]){h.box(g,10.4,.15,.65,x,y+.4,z-.27,j%3?m.red:m.gold);h.box(g,10.4,.52,.13,x,y+.62,z-.52,m.wood);}for(let x=-W*.46;x<W*.46;x+=.91){if(Math.min(Math.abs(x+12),Math.abs(x),Math.abs(x-12))>5.1)continue;crowd.push([x,y+.38,z+.02,0,0]);}}
  for(const x of [-17,-8.5,0,8.5,17]){h.box(g,.32,roofY,.32,x,roofY*.5,-4.7,m.steel);h.box(g,.27,roofY-.5,.27,x,(roofY-.5)*.5,8.2,m.steel);h.beam(g,[x,roofY-.30,8.2],[x,roofY+.45,-5.0],.20,m.steel,8);}
  const roof=h.box(g,W+.6,.28,14.1,0,roofY,1.55,m.roof);roof.rotation.x=.055;
  h.box(g,W+.3,1.40,.40,0,roofY-.50,8.55,m.red);const fascia=h.tex('Stampede terrace '+title,2304,144,(c,w,H)=>{c.fillStyle='#a92d20';c.fillRect(0,0,w,H);c.fillStyle='#ffd16a';c.fillRect(0,0,w,8);c.fillRect(0,H-8,w,8);c.textAlign='center';c.textBaseline='middle';c.font='900 italic 103px Georgia, serif';c.fillStyle='#fff0bb';c.fillText(title,w/2,H*.52,w-120);});h.face(g,W-.3,1.4,0,roofY-.50,8.77,new h.T.Basic({map:fascia}));
  for(const x of [-16,-8,0,8,16])h.box(g,.62,.23,.28,x,roofY-.88,8.45,m.lamp);for(const x of [-19,19])for(let j=0;j<6;j++)h.box(g,1.65,.21,step,x,base+j*rise-.09,front-j*step,m.stone);
  visitors(h,g,m,crowd);return crowd.length;
}
function stall(h,g,m,x,z,title,variant=0,yaw=0){const a=h.group();g.add(a);a.position.set(x,0,z);a.rotation.y=yaw;const color=[m.red,m.blue,m.orange,m.red][variant%4],w=7,d=5;
  h.box(a,w,.22,d,0,.11,0,m.stone);h.box(a,w,2.25,.20,0,1.25,-d/2,m.wood);h.box(a,.20,2.25,d,-w/2,1.25,0,m.wood);h.box(a,.20,2.25,d,w/2,1.25,0,m.wood);h.box(a,w-1,.85,.80,0,.63,d/2-.25,m.wood);h.box(a,w-.85,.15,.98,0,1.11,d/2-.2,m.cream);
  for(const X of [-w/2+.1,w/2-.1])for(const Z of [-d/2,d/2+.6])h.box(a,.16,3.3,.17,X,1.65,Z,m.timber);
  for(let i=0;i<7;i++){const X=-w/2+(i+.5)*w/7,s=i%2?m.cream:color;for(const side of [-1,1]){const roof=h.box(a,w/7+.03,.115,(d/2+.85)*1.085,X,3.27,side*(d/4+.28),s);roof.rotation.x=side*.28;}h.box(a,w/7+.025,.44,.15,X,2.78,d/2+.66,s);}
  h.box(a,w*.88,.90,.19,0,2.50,d/2+.03,color);h.sign(a,title,w*.84,.85,0,2.51,d/2+.15,{bg:variant===1?'#244e86':'#a52f21',fg:'#fff0be',trim:'#edb958',font:'Georgia'});
  for(const X of [-2,0,2]){h.box(a,.92,.48,.6,X,1.45,-.65,color);h.box(a,.71,.22,.48,X,1.73,-.65,m.cream);}
}
function pickup(h,g,m,x,z,yaw,n){const a=h.group();g.add(a);a.position.set(x,.09,z);a.rotation.y=yaw;const color=m.paint[n%m.paint.length],W=2.1,L=4.7;
  h.box(a,W,1.0,L,0,.79,0,color);h.box(a,W*.82,.54,L*.37,0,1.56,-.30,color);h.box(a,W*.77,.48,.12,0,1.49,.55,m.glass);h.box(a,W*.77,.48,.12,0,1.49,-1.13,m.glass);for(const side of [-1,1]){h.box(a,.09,.51,1.18,side*.87,1.49,-.3,m.glass);for(const Z of [-1.44,1.44]){const wheel=h.cyl(a,.44,.44,.35,side*1.04,.42,Z,m.rubber,10);wheel.rotation.z=Math.PI/2;const hub=h.cyl(a,.25,.25,.38,side*1.06,.42,Z,m.chrome,8);hub.rotation.z=Math.PI/2;}h.box(a,.30,.18,.14,side*.68,.91,2.38,m.lamp);h.box(a,.25,.16,.13,side*.68,.89,-2.38,m.red);}h.box(a,W,.21,.17,0,.55,2.37,m.chrome);h.box(a,W,.20,.16,0,.52,-2.37,m.chrome);}
function parking(h,t,g,m,x,z,w,d,n){paved(h,t,g,m.asphalt,w,d,x,z,.20);let count=0;for(const side of [-1,1])for(let i=0;i<n;i++){const X=x-w/2+2.0+(w-4)*(i+.5)/n,Z=z+side*d*.26;h.box(g,.095,.035,4.8,X+w/n*.49,.23,Z,m.cream);if((i+side+n)%13!==0){pickup(h,g,m,X,Z,side<0?0:Math.PI,i+side*3+n);count++;}}return count;}
function batch(T,g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),buckets=new Map();g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent)return;const a=Object.keys(o.geometry.attributes);if(!a.every(k=>['position','normal','uv'].includes(k)))return;const key=[o.material.uuid,a.sort().join(),o.castShadow,o.receiveShadow].join('|');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o);});for(const items of buckets.values()){if(items.length<2)continue;const f=items[0],a=Object.keys(f.geometry.attributes),N=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0),arrays={};for(const k of a)arrays[k]=new Float32Array(N*f.geometry.attributes[k].itemSize);let at=0;const ix=[];for(const o of items){const geo=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),n=geo.attributes.position.count;for(const k of a)arrays[k].set(geo.attributes[k].array,at*geo.attributes[k].itemSize);if(geo.index)for(const q of geo.index.array)ix.push(q+at);else for(let i=0;i<n;i++)ix.push(i+at);at+=n;geo.dispose();o.parent.remove(o);o.geometry.dispose();}const geo=new T.Geometry();for(const k of a)geo.setAttribute(k,new T.Attribute(arrays[k],f.geometry.attributes[k].itemSize));geo.setIndex(ix);geo.computeBoundingSphere();const mesh=new T.Mesh(geo,f.material);mesh.castShadow=f.castShadow;mesh.receiveShadow=f.receiveShadow;g.add(mesh);}}

export function buildStampedeDensity(T,t){const h=createHelpers(T),m=mats(h,t),r=h.rng(6229);let guests=0,cars=0;
  for(const [index,f,title] of [[0,.275,'NORTH TURN • RANCH CLUB'],[1,.742,'SOUTH TURN • RODEO CLUB']]){
    const p=t.sampleAt(t.totalLength*f),dx=p.right.x/Math.hypot(p.right.x,p.right.z),dz=p.right.z/Math.hypot(p.right.x,p.right.z),X=p.pos.x+dx*38.5,Z=p.pos.z+dz*38.5,g=h.group();g.position.set(X,t.groundAt(X,Z)+.18,Z);g.rotation.y=Math.atan2(-dx,-dz);g.name=title;t.group.add(g);
    guests+=roofedStand(h,t,g,m,title);record(t,g,`bank-spectators-${index}`,title,'grandstand',0,1,40,16,8.0);
    for(const x of [-24,24]){stall(h,g,m,x,-2.0,x<0?'COLD DRINKS':'TEXAS BBQ',(index+(x<0?1:2))%4);post(h,g,m,x,5.2);record(t,g,`bank-concession-${index}-${x}`,x<0?'Turn drinks pavilion':'Turn barbecue pavilion','vendor',x,-2,7.4,6.5,3.8);}
    paved(h,t,g,m.stone,54,5,0,-10.2);const people=[];for(let j=0;j<34;j++)people.push([-24+j%12*4+(r()-.5),.20,-9.5-Math.floor(j/12)*1.0,1,(r()-.5)*1.0]);visitors(h,g,m,people);guests+=people.length;
    cars+=parking(h,t,g,m,0,-20.5,42,15,12);record(t,g,`bank-parking-${index}`,'Hillside spectator occupied car court','parking',0,-20.5,42,15,2.2);fence(h,g,m,-27,10,27,10);fence(h,g,m,-27,-28,27,-28);
    batch(T,g);
  }
  const g=h.group();g.position.set(-43.8,t.groundAt(-43.8,54)+.15,54);g.rotation.y=Math.PI/2;g.name='Infield race-day country midway';t.group.add(g);
  paved(h,t,g,m.stone,79,34,0,0,.17);record(t,g,'infield-midway-court','Infield race-day public plaza','venue',0,0,79,34,.4);
  const signs=['SOUVENIRS','PIT STOP BBQ','RODEO GEAR','TEXAS CHILI','COLD DRINKS'];for(let i=0;i<5;i++){const x=-30+i*15;stall(h,g,m,x,-1.5,signs[i],i);post(h,g,m,x,7.6,5);record(t,g,`midway-booth-${i}`,signs[i]+' midway stall','vendor',x,-1.5,7.4,7.0,3.8);}
  const people=[];for(let j=0;j<78;j++){const row=Math.floor(j/26),x=-36+(j%26)*2.75+(r()-.5)*.65,z=3.4+row*2.0+(r()-.5)*.5;people.push([x,.21,z,1,r()*Math.PI]);}visitors(h,g,m,people);guests+=people.length;
  for(const x of [-27,-12,6,24]){h.box(g,3.7,.16,.75,x,.64,9.8,m.wood);for(const X of [-1.5,1.5])h.box(g,.16,.7,.26,x+X,.37,9.8,m.steel);h.box(g,3.7,.40,.13,x,1.04,10.1,m.wood);}
  cars+=parking(h,t,g,m,0,-11.4,65,10,13);record(t,g,'midway-service-parking','Infield fan and concession vehicle court','parking',0,-11.4,65,10,2.2);fence(h,g,m,-39,13,39,13);batch(T,g);
  t.stampedeDensity={additionalPublicVisitors:guests,additionalParkedVehicles:cars,bankTerraces:2,midwayBooths:5};
}

export function buildStampedeDensityProof(T,atlas){
  const h=createHelpers(T),group=h.group(),t={groundAt:()=>0,stampedeCrowdAtlas:atlas},m=mats(h,t);roofedStand(h,t,group,m,'NORTH TURN • RANCH CLUB');
  stall(h,group,m,24,1,'TEXAS BBQ',0);stall(h,group,m,-24,1,'COLD DRINKS',1);parking(h,t,group,m,0,-20.5,42,15,12);batch(T,group);return group;
}
