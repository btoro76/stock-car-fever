// Moonshine Run local race-country venue. One connected facility, using
// the shared surveyed infield roads and graded terrain. No race logic.
import {createHelpers} from './moonshine-assets/helper.mjs';
import {MOONSHINE_INFIELD} from './moonshine-terrain.js';
const TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function textured(h){
  const T=h.T;
  function map(key,w,hg,draw){const m=h.tex('infield:'+key,w,hg,draw);m.wrapS=m.wrapT=T.repeat;return m}
  const gravel=map('gravel',512,512,(c,w,hg)=>{
    const r=seeded(420),q=c.createLinearGradient(0,0,w,hg);q.addColorStop(0,'#c4bba6');q.addColorStop(.48,'#a7987e');q.addColorStop(1,'#c4bba6');c.fillStyle=q;c.fillRect(0,0,w,hg);
    for(let j=0;j<6800;j++){const x=r()*w,y=r()*hg,s=.7+r()*4;c.fillStyle=['#776d5b88','#d7cbb38b','#9b93818c','#5f665d66','#ede3c160'][j%5];c.beginPath();c.ellipse(x,y,s,s*(.45+r()*.37),r()*TAU,0,TAU);c.fill()}
    for(let j=0;j<24;j++){const x=r()*w,y=r()*hg,s=15+r()*45,q=c.createRadialGradient(x,y,1,x,y,s);q.addColorStop(0,'#74624b35');q.addColorStop(1,'#74624b00');c.fillStyle=q;c.fillRect(x-s,y-s,s*2,s*2)}
  });
  const panel=map('aluminum',512,256,(c,w,hg)=>{
    const r=seeded(3493),base=c.createLinearGradient(0,0,0,hg);base.addColorStop(0,'#f5f4ed');base.addColorStop(.45,'#c7c7bd');base.addColorStop(.94,'#e3e3d9');c.fillStyle=base;c.fillRect(0,0,w,hg);
    for(let y=0;y<hg;y+=16){c.fillStyle='#4d554b56';c.fillRect(0,y,w,1);c.fillStyle='#ffffffad';c.fillRect(0,y+1,w,1.4)}
    for(let x=18;x<w;x+=85){c.fillStyle='#999d9461';c.fillRect(x,0,1,hg);for(let y=12;y<hg;y+=22){c.fillStyle='#686d62';c.beginPath();c.arc(x,y,1.1,0,TAU);c.fill();c.fillStyle='#f7f6e8';c.beginPath();c.arc(x-.6,y-.7,.55,0,TAU);c.fill()}}
    for(let j=0;j<200;j++){c.fillStyle='#5a514118';c.fillRect(r()*w,r()*hg,.5+r()*2,.5+r()*2)}
  });
  const plank=map('planks',512,512,(c,w,hg)=>{
    const r=seeded(88);for(let y=0;y<hg;y+=34){const g=96+Math.floor(r()*38);c.fillStyle=`rgb(${g+46},${g+15},${g-6})`;c.fillRect(0,y,w,34);c.fillStyle='#443325';c.fillRect(0,y,w,2);c.fillStyle='#e9b97c55';c.fillRect(0,y+2,w,1.4);
      for(let j=0;j<23;j++){const X=r()*w,Y=y+3+r()*26;c.strokeStyle=j%2?'#4d392655':'#eed39a44';c.lineWidth=.7+r()*.9;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+35,Y+(r()-.5)*4,X+30+r()*80,Y);c.stroke()}
    }
  });
  const roof=map('seamed roof',384,384,(c,w,hg)=>{
    c.fillStyle='#b9c0b3';c.fillRect(0,0,w,hg);for(let x=0;x<w;x+=48){const q=c.createLinearGradient(x,0,x+48,0);q.addColorStop(0,'#69766b');q.addColorStop(.12,'#d8dfd1');q.addColorStop(.20,'#b7c1b4');q.addColorStop(.82,'#a6b1a7');q.addColorStop(1,'#6f7c72');c.fillStyle=q;c.fillRect(x,0,48,hg);for(let y=16;y<hg;y+=56){c.fillStyle='#5b665d';c.beginPath();c.arc(x+8,y,1.4,0,TAU);c.fill()}}
  });
  const fabric=map('woven canvas',256,256,(c,w,hg)=>{c.fillStyle='#e7e0c9';c.fillRect(0,0,w,hg);for(let x=0;x<w;x+=4){c.fillStyle='#716c5330';c.fillRect(x,0,1,hg)}for(let y=0;y<hg;y+=4){c.fillStyle='#ffffff40';c.fillRect(0,y,w,1)}for(let x=0;x<w;x+=128){c.fillStyle='#9f9a8650';c.fillRect(x,0,3,hg);c.fillStyle='#f9f4d0dd';c.fillRect(x+4,0,1,hg)}});
  const glass=map('coach windows',256,128,(c,w,hg)=>{const q=c.createLinearGradient(0,0,w,hg);q.addColorStop(0,'#b0d3d0');q.addColorStop(.22,'#6a949e');q.addColorStop(.48,'#263f54');q.addColorStop(1,'#142634');c.fillStyle=q;c.fillRect(0,0,w,hg);c.strokeStyle='#e3f4e58a';c.lineWidth=3;for(let x=23;x<w;x+=89){c.beginPath();c.moveTo(x,0);c.lineTo(x+45,hg);c.stroke()}});
  return {gravel,panel,plank,roof,fabric,glass};
}
function materialFamily(h,tex){
  const T=h.T,l=(color,map)=>new T.Lit({color,...(map?{map}:{})}),p=(color,map,shininess=18)=>new T.Phong({color,...(map?{map}:{}),shininess,specular:0x4b5658});
  return {gravel:l(0xffffff,tex.gravel),edge:l(0xb2a07a,tex.gravel),wood:l(0xf0d0a2,tex.plank),darkWood:l(0x845f3e,tex.plank),cream:l(0xffe5b5),trim:l(0xf5efcb),steel:p(0x6f7773,tex.roof,15),roof:l(0xb4c4ba,tex.roof),darkRoof:l(0x52685d,tex.roof),rustRoof:l(0xa25b37,tex.roof),brick:l(0x98634b,h.grain?.('brick')),black:l(0x2a2f2b),rubber:l(0x30312e),chrome:p(0xe1e7d9,null,60),window:p(0xcad7cc,tex.glass,45),recess:l(0x24342f),rv:p(0xffffff,tex.panel,28),rvRed:l(0xb83329),rvBlue:l(0x236e80),rvGold:l(0xb18b37),rvGreen:l(0x526c40),canvas:[0xd3262d,0xe2c885,0x2e7395,0x6f8150,0xe5813c].map(color=>l(color,tex.fabric)),whiteCanvas:l(0xf8e6b6,tex.fabric),signDark:l(0x553821),groundPaint:l(0xe3d1a0),leaf:l(0x6e8c42),light:new T.Basic({color:0xfff4c0})};
}
function geo(h,g,vertices,uv,indices,mat){const G=new h.T.Geometry();G.setAttribute('position',new h.T.Attribute(new Float32Array(vertices),3));G.setAttribute('uv',new h.T.Attribute(new Float32Array(uv),2));if(indices)G.setIndex(indices);G.computeVertexNormals();return h.mesh(g,G,mat)}
function beam(h,g,a,b,r,mat){return h.beam(g,a,b,r,mat,8)}
function roof(h,g,w,depth,y,rise,mat){
  const half=w*.5,angle=Math.atan2(rise,half),length=Math.hypot(half,rise)+.2;
  for(const side of [-1,1]){const mesh=h.box(g,length,.17,depth,side*half*.50,y+rise*.50,0,mat);mesh.rotation.z=-side*angle;}
  h.box(g,.21,.20,depth+.1,0,y+rise+.06,0,mat);
}
function gable(h,g,w,height,z,mat,y){const v=[-w/2,y,z,w/2,y,z,0,y+height,z];return geo(h,g,v,[0,0,1,0,.5,1],[0,1,2],mat)}
function sign(h,g,text,sub,w,hh,x,y,z,style={}){
  return h.sign(g,text,w,hh,x,y,z,{bg:style.bg??'#5e3124',fg:style.fg??'#ffebbb',trim:style.trim??'#e6bf6d',sub,font:'Arial Black'});
}
function asGroup(h,parent,t,x,z,yaw=0){const g=h.group();g.position.set(x,t.groundAt(x,z)+.06,z);g.rotation.y=yaw;parent.add(g);return g}

function drawRoad(h,t,parent,points,width,mat,edgeMat){
  function ribbon(w,material,raise){
    const p=[],u=[],idx=[];let distance=0,prev=null;
    for(let i=0;i<points.length-1;i++){
      const a=points[i],b=points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.max(2,Math.ceil(L/2.5)),rx=-dz/L,rz=dx/L;
      for(let j=0;j<=n;j++){
        if(i&&j===0)continue;const u1=j/n,x=mix(a[0],b[0],u1),z=mix(a[1],b[1],u1);
        if(prev)distance+=Math.hypot(x-prev[0],z-prev[1]);prev=[x,z];const k=p.length/3;
        for(const v of [-1,-.5,0,.5,1]){const X=x+rx*w*.5*v,Z=z+rz*w*.5*v;p.push(X,t.groundAt(X,Z)+raise+(1-Math.abs(v))*.045,Z);u.push(v*.5+.5,distance/8)}
        if(k)for(let c=0;c<4;c++)idx.push(k-5+c,k-5+c+1,k+c,k-5+c+1,k+c+1,k+c);
      }
    }
    const o=geo(h,parent,p,u,idx,material);o.castShadow=false;material.side=h.T.double;return o;
  }
  ribbon(width+1.6,edgeMat,.085);ribbon(width,mat,.13);
}
function gravelPad(h,t,g,x,z,w,d,mat){
  const p=[],uv=[],idx=[],nx=Math.ceil(w/3),nz=Math.ceil(d/3);
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const X=x-w/2+w*i/nx,Z=z-d/2+d*j/nz;p.push(X,t.groundAt(X,Z)+.10,Z);uv.push(X/8,Z/8);}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;idx.push(a,c,b,b,c,d)}
  const m=geo(h,g,p,uv,idx,mat);m.castShadow=false;return m;
}
function coachShell(h,g,w,l,bodyHeight,mat){
  // Rounded aluminium coach body with a continuous extruded roof shoulder.
  const y0=.92,y1=y0+bodyHeight,r=.38,p=[],uv=[],idx=[],ring=[];
  for(const [X,Y,A] of [[w/2-r,y0+r,-Math.PI/2],[w/2-r,y1-r,0],[-w/2+r,y1-r,Math.PI/2],[-w/2+r,y0+r,Math.PI]])for(let j=0;j<4;j++){const a=A+j*Math.PI/6;ring.push([X+Math.cos(a)*r,Y+Math.sin(a)*r])}
  for(const Z of [-l/2,l/2])for(const [x,y] of ring){p.push(x,y,Z);uv.push(x/w+.5,(y-y0)/bodyHeight)}
  const n=ring.length;for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(i,j,n+i,j,n+j,n+i)}
  for(let i=1;i<n-1;i++){idx.push(0,i+1,i,n,n+i,n+i+1)}
  const mesh=geo(h,g,p,uv,idx,mat);mesh.material.side=h.T.double;return y1;
}
function windowSide(h,g,x,y,z,w,hh,m){
  h.box(g,.15,hh+.14,w+.14,x,y,z,m.chrome);h.box(g,.18,hh,w,x*1.002,y,z,m.window);
  h.box(g,.20,hh,.06,x*1.004,y,z,m.chrome);
}
function camper(h,g,m,index=0){
  const length=9.3+(index%4)*.95,w=3.4,top=coachShell(h,g,w,length,3.18,m.rv),stripe=[m.rvRed,m.rvBlue,m.rvGold,m.rvGreen][index%4];
  for(const side of [-1,1]){
    const x=side*w/2;
    h.box(g,.08,.38,length*.93,x,1.43,0,stripe);h.box(g,.08,.12,length*.93,x,1.75,0,m.chrome);
    for(const z of [-length*.29,.25,length*.23])windowSide(h,g,x,2.81,z,1.70,.93,m);
    const doorZ=-length*.07;h.box(g,.15,2.35,.95,x*1.009,2.10,doorZ,m.chrome);h.box(g,.18,2.25,.83,x*1.02,2.10,doorZ,m.rv);windowSide(h,g,x*1.021,2.80,doorZ,.49,.50,m);h.box(g,.20,.06,.21,x*1.035,1.93,doorZ+.29,m.chrome);
    h.box(g,.65,.16,1.02,side*(w*.5+.27),.64,doorZ,m.steel);h.box(g,.70,.15,.95,side*(w*.5+.38),.40,doorZ,m.steel);
    for(const z of [-.88,.90]){const wheel=h.cyl(g,.47,.47,.32,side*(w*.5-.02),.52,z,m.rubber,16);wheel.rotation.z=Math.PI/2;const hub=h.cyl(g,.25,.25,.34,side*(w*.5+.035),.52,z,m.chrome,16);hub.rotation.z=Math.PI/2;}
  }
  h.box(g,w*.76,.12,.1,0,1.30,length*.501,m.rvRed);h.box(g,w*.66,1.12,.12,0,2.67,length*.50,m.chrome);h.box(g,w*.58,1.0,.14,0,2.67,length*.507,m.window);
  h.box(g,w*.72,.21,.22,0,1.01,-length*.51,m.chrome);h.box(g,.32,.17,1.32,0,.68,length*.56,m.steel);
  for(const side of [-1,1])beam(h,g,[side*.88,.69,length*.49],[0,.69,length*.72],.065,m.steel);
  h.cyl(g,.18,.21,.44,0,.45,length*.72,m.black,10);h.box(g,1.06,.52,1.25,0,top+.21,-length*.10,m.rv);h.box(g,.98,.12,1.13,0,top+.52,-length*.10,m.steel);
  if(index%3===0){
    const x=w*.5+1.45,z=length*.10;const cover=h.box(g,2.9,.10,4.1,x,3.67,z,m.canvas[index%5]);cover.rotation.z=-.06;for(const zz of [z-1.9,z+1.9])beam(h,g,[x+1.40,.08,zz],[x+1.40,3.61,zz],.045,m.steel);
  }
}
function tent(h,g,m,index=0){
  const w=4.6+(index%2)*.6,d=5.6+index%3*.55,H=2.95,w2=w/2,d2=d/2,mat=m.canvas[index%5];mat.side=h.T.double;
  const p=[-w2,.10,-d2,w2,.10,-d2,0,H,-d2,-w2,.10,d2,w2,.10,d2,0,H,d2],uv=[0,0,1,0,.5,1,0,0,1,0,.5,1];
  geo(h,g,p,uv,[0,3,5,0,5,2,1,2,5,1,5,4,0,2,1],mat);
  geo(h,g,[-w2,.11,d2,0,H,d2,0,.11,d2,-w2,.11,d2],[0,0,.5,1,.5,0,0,0],[0,1,2],m.whiteCanvas);
  geo(h,g,[0,.10,d2,w2,.10,d2,0,H,d2],[.5,0,1,0,.5,1],[0,1,2],m.recess);
  for(const end of [-d2,d2])for(const side of [-1,1]){beam(h,g,[0,H+.02,end],[side*w2,.1,end],.035,m.cream);beam(h,g,[side*w2,.20,end],[side*(w2+1.0),.03,end+.65],.012,m.steel);}
  beam(h,g,[0,H,-d2],[0,H,d2],.035,m.cream);h.box(g,w+.10,.08,d+.10,0,.07,0,m.darkWood);
}
function picnic(h,g,m){
  h.box(g,2.4,.10,1.14,0,.92,0,m.wood);for(const side of [-1,1]){
    h.box(g,2.45,.10,.35,0,.48,side*.82,m.wood);
    for(const x of [-.84,.84])beam(h,g,[x,.09,side*.80],[x,.89,side*.29],.070,m.darkWood);
  }h.box(g,2.15,.11,.08,0,.47,0,m.darkWood);
}

export function buildMoonshineInfield(T,t){
  const h=createHelpers(T),tex=textured(h),m=materialFamily(h,tex),root=h.group();root.name='Moonshine race-country infield';t.group.add(root);
  const manifest=[],source=MOONSHINE_INFIELD,roadPaths=[];
  function zone(id){const g=h.group();g.name='Infield '+id;root.add(g);return g}
  const roads=zone('gravel service roads');
  function roadPath(parent,id,points,width){roadPaths.push({id,points:points.map(p=>p.slice(0,2)),width});drawRoad(h,t,parent,points,width,m.gravel,m.edge)}
  roadPath(roads,'Connected infield service spine',source.spine,7);roadPath(roads,'Pond access road',source.pondRoad,5.6);
  const camp=zone('Holler Camp'),paddock=zone('Moonshine Paddock'),festival=zone('Country Fair'),pond=zone('Fishing pond');
  const road=t.samples.filter((_,i)=>i%4===0);function clearance(x,z){let min=Infinity;for(const q of road)min=Math.min(min,Math.hypot(x-q.pos.x,z-q.pos.z));return min-t.wallOffset}
  function footprint(create,index){
    if(create===camper)return {width:index%3===0?6.5:3.7,depth:9.7+(index%4)*.95};
    if(create===tent)return {width:4.8+(index%2)*.6,depth:5.8+index%3*.55};
    if(create===picnic)return {width:2.5,depth:2.0};if(create===campOffice)return {width:13.6,depth:11.7};
    if(create===garage)return {width:34.8,depth:14.5};if(create===supportTruck)return {width:3.1,depth:7.7};
    if(create===stage)return {width:31,depth:18};if(create===vendor)return {width:9,depth:9.0};
    if(create===pavilion)return {width:13.8,depth:11.5};if(create===entrance)return {width:17.5,depth:1.3};return {};
  }
  function place(parent,id,x,z,yaw,size,create,index=0){const clear=clearance(x,z)-size;if(clear<3.0)return null;const g=asGroup(h,parent,t,x,z,yaw);g.name=id;create(h,g,m,index);manifest.push({id,x,z,yaw,size, ...footprint(create,index),clearance:Math.round(clear*100)/100});return g}
  // Camp rows align with a gravel spine and individual trailer hardstands.
  for(const X of [-81,-151])roadPath(camp,'Camp trailer lane '+X,[[X,-315],[X,-207],[-118,-194]],5.1);
  roadPath(camp,'Camp turnaround',[[-151,-313],[-118,-321],[-81,-313],[-59,-298]],4.8);
  for(let i=0;i<6;i++)for(const [j,X] of [[0,i>=3?-57:-99],[1,-138]]){
    const Z=-219-i*17.1;gravelPad(h,t,camp,X,Z,8.6,13.5,m.gravel);
    place(camp,'Vintage camping trailer',X,Z,(i%2?.17:-.12),6.1,camper,i+j*3);
  }
  for(let i=0;i<5;i++){
    const X=i>=2?-106-(i%2)*5:-57-(i%2)*8,Z=-230-i*16.9;place(camp,'Canvas camp tent',X,Z,.13+i*.27,4.0,tent,i);
    place(camp,'Camp picnic table',X+8,Z+4.4,.38+i*.1,1.7,picnic,i);
  }
  for(let i=0;i<4;i++){const X=-159,Z=-224-i*22.7;place(camp,'Camp tent grove',X,Z,-.37+i*.31,4.0,tent,i+2);}
  t.moonshineInfield={plan:source,objects:manifest,paths:roadPaths};
  buildFacilities({h,t,m,tex,root,camp,paddock,festival,pond,place,manifest,roadPath});
  return root;
}
function door(h,g,m,x,y,z,w=1.2,hh=2.8){h.box(g,w+.15,hh+.17,.17,x,y,z,m.trim);h.box(g,w,hh,.19,x,y,z+.065,m.darkWood);h.box(g,w*.72,.67,.21,x,y+.60,z+.08,m.window);h.box(g,.15,.11,.25,x+w*.31,y-.03,z+.09,m.chrome)}
function frontWindow(h,g,m,x,y,z,w,hh){h.box(g,w+.18,hh+.17,.18,x,y,z,m.trim);h.box(g,w,hh,.21,x,y,z+.055,m.window);h.box(g,.08,hh,.23,x,y,z+.06,m.trim);h.box(g,w,.075,.23,x,y,z+.06,m.trim)}
function campOffice(h,g,m){
  const w=13.3,d=8.2,Y=3.7;
  h.box(g,w,Y,d,0,Y/2,0,m.wood);h.box(g,w+.24,.38,d+.20,0,.30,0,m.darkWood);
  roof(h,g,w+.74,d+.83,Y,2.0,m.rustRoof);gable(h,g,w,Y*.52,d*.50+.025,m.wood,Y-.03);gable(h,g,w,Y*.52,-d*.50-.025,m.wood,Y-.03);
  h.box(g,w+.2,.28,3.1,0,.40,d*.51+1.45,m.darkWood);h.box(g,w+.2,.11,3.1,0,.60,d*.51+1.45,m.wood);
  for(let x=-5.9;x<=6;x+=3.9){h.box(g,.23,2.85,.24,x,2.02,d*.51+2.65,m.darkWood);h.box(g,.35,.22,.35,x,3.42,d*.51+2.65,m.trim)}
  const porch=h.box(g,w+.48,.18,3.7,0,3.88,d*.51+1.45,m.rustRoof);porch.rotation.x=-.15;
  door(h,g,m,-3.6,1.79,d*.50,1.40,2.62);frontWindow(h,g,m,1.1,2.26,d*.50,3.3,1.60);frontWindow(h,g,m,4.8,2.26,d*.50,2.0,1.60);
  sign(h,g,'HOLLER CAMP','RV SITES  •  ICE  •  BAIT',10.8,1.80,0,4.18,d*.50+2.78,{bg:'#234a43'});
  h.box(g,2.0,.25,1.24,-3.7,.25,d*.51+3.75,m.wood);h.box(g,2.0,.30,.66,-3.7,.46,d*.51+3.25,m.wood);
  h.box(g,.95,1.18,.80,4.9,1.10,d*.51+2.0,m.rvBlue);h.box(g,.95,.14,.83,4.9,1.76,d*.51+2.0,m.chrome);
  for(const x of [-5.2,5.5])h.cyl(g,.24,.29,.73,x,.92,d*.51+2.0,m.steel,10);
}
function garage(h,g,m){
  const w=34,d=13.4,wall=5.35;
  h.box(g,w,wall,d,0,wall/2,0,m.wood);h.box(g,w+.26,.40,d+.28,0,.31,0,m.darkWood);
  roof(h,g,w+.75,d+1.1,wall,3.0,m.darkRoof);gable(h,g,w,3.0,d*.5+.03,m.wood,wall-.02);gable(h,g,w,3.0,-d*.5-.03,m.wood,wall-.02);
  h.box(g,w+.33,.48,.19,0,4.9,d*.51,m.rvRed);
  for(let i=0;i<4;i++){
    const X=(i-1.5)*7.65;h.box(g,6.5,4.35,.27,X,2.23,d*.505,m.darkWood);h.box(g,6.08,4.03,.30,X,2.23,d*.512,m.steel);
    for(let y=.55;y<4.18;y+=.37)h.box(g,6.04,.032,.32,X,y,d*.516,m.black);
    // Each roll-up door has a narrow glazed sight strip and a bay number.
    for(let j=-1;j<=1;j++)h.box(g,1.43,.50,.32,X+j*1.66,3.33,d*.526,m.window);
    sign(h,g,String(i+1),'BAY',1.5,.94,X,4.77,d*.53,{bg:'#27423c',trim:'#d9b775'});
  }
  sign(h,g,'MOONSHINE RACE SERVICE','TECH INSPECTION  •  GARAGE  •  PIT SUPPORT',24.8,3.00,0,6.55,d*.513,{bg:'#234c49'});
  for(const X of [-16.6,-7.8,7.8,16.6]){h.box(g,.28,5.4,.29,X,2.67,d*.515,m.trim);h.box(g,.43,.19,.43,X,5.35,d*.515,m.rvRed)}
  for(const Z of [-4.2,0,4.2]){h.box(g,.18,1.3,3.02,w*.502,3.6,Z,m.window);h.box(g,.20,.08,3.0,w*.508,3.6,Z,m.trim)}
  for(const X of [-9.7,6.7]){h.box(g,1.0,.65,1.8,X,wall+1.75,0,m.steel);h.cyl(g,.35,.44,.80,X,wall+2.53,0,m.steel,10)}
}
function supportTruck(h,g,m,index){
  const stripe=[m.rvBlue,m.rvRed,m.rvGreen][index%3];h.box(g,2.75,.40,7.0,0,.67,0,m.black);
  h.box(g,2.67,2.88,4.55,0,2.10,-.85,m.rv);h.box(g,2.50,.24,4.34,0,.87,-.85,stripe);h.box(g,2.62,.35,4.35,0,3.64,-.85,m.steel);
  h.box(g,2.68,2.16,2.08,0,1.85,2.55,stripe);h.box(g,2.34,.85,.14,0,2.53,3.63,m.window);h.box(g,2.71,.30,.24,0,1.09,3.64,m.chrome);
  for(const side of [-1,1]){h.box(g,.12,.83,1.20,side*1.35,2.54,2.70,m.window);for(const Z of [-2.18,2.48]){const wheel=h.cyl(g,.52,.52,.32,side*1.43,.56,Z,m.rubber,14);wheel.rotation.z=Math.PI/2;const hub=h.cyl(g,.26,.26,.34,side*1.47,.56,Z,m.chrome,12);hub.rotation.z=Math.PI/2;}}
  for(const x of [-.89,.89])h.box(g,.35,.23,.16,x,1.37,3.68,m.light);
  for(const side of [-1,1])h.box(g,.06,.25,4.32,side*1.36,2.24,-.85,stripe);
}
function stage(h,g,m){
  const w=30,d=15,H=5.7;h.box(g,w,.54,d,0,.32,0,m.darkWood);h.box(g,w+.16,.14,d+.13,0,.65,0,m.wood);
  // Open concert barn with an actual supported roof and raised stage deck.
  for(const X of [-14.4,-7.2,0,7.2,14.4])for(const Z of [-6.8,6.8]){
    h.box(g,.32,H,.32,X,.66+H/2,Z,m.darkWood);h.box(g,.48,.32,.48,X,.76+H,Z,m.trim);beam(h,g,[X,.66+H-.70,Z],[X+(X<0?.85:-.85),.66+H,Z],.096,m.darkWood);
  }
  h.box(g,29.2,.42,.35,0,H+.57,-6.8,m.darkWood);h.box(g,29.2,.42,.35,0,H+.57,6.8,m.darkWood);
  roof(h,g,w+.85,d+1.3,H+.75,3.2,m.rustRoof);
  gable(h,g,w,3.20,7.50,m.wood,H+.70);sign(h,g,'MOONSHINE JAM','COUNTRY MUSIC  •  RACE WEEKEND',23.0,2.55,0,H+1.9,7.61,{bg:'#5c3125',trim:'#e4b353'});
  h.box(g,w*.88,4.0,.30,0,2.85,-5.95,m.wood);h.box(g,9.2,2.66,.24,0,3.62,-5.72,m.darkWood);
  sign(h,g,'LIVE IN THE HOLLER','BLUEGRASS / SATURDAY NIGHT',8.7,2.12,0,3.62,-5.48,{bg:'#234c49'});
  for(const side of [-1,1]){
    h.box(g,1.3,2.25,1.1,side*11.7,1.80,3.5,m.black);for(const y of [1.39,2.30]){const cone=h.cyl(g,.43,.47,.09,side*11.7,y,4.08,m.steel,18);cone.rotation.x=Math.PI/2;}
    h.box(g,5.8,.18,1.36,side*10,1.02,7.80,m.wood);h.box(g,5.8,.28,.85,side*10,.65,8.55,m.wood);h.box(g,5.8,.19,.58,side*10,.33,9.0,m.wood);
  }
  // Low illuminated stage fixtures, directional structural faces, simple
  // instruments and microphone stands tell the venue's actual purpose.
  for(let x=-9;x<=9;x+=4.5){const lamp=h.cyl(g,.26,.33,.48,x,H+.36,6.62,m.black,12);lamp.rotation.x=.78;h.box(g,.44,.10,.42,x,H+.08,6.69,m.light);}
  for(const X of [-3,0,3]){h.cyl(g,.05,.07,1.56,X,1.61,2.9,m.steel,10);h.cyl(g,.38,.38,.08,X,.76,2.9,m.black,12);h.box(g,.13,.17,.42,X,2.45,3.04,m.black)}
  for(const X of [-2.4,2.5])h.box(g,1.36,.19,.65,X,1.70,-1.7,m.black);
}
function vendor(h,g,m,index){
  const names=[['HOG HEAVEN','BBQ / HOT DOGS','#703628'],['HILLBILLY FIZZ','SWEET TEA / COLA','#235b69'],['TRACKSIDE PIES','APPLE / PEACH','#b07732'],['HOLLAR GOODS','RACE MERCH / HATS','#6b4131']];
  const [title,sub,bg]=names[index%names.length],w=8.5,d=6.5,H=3.35;
  h.box(g,w,H,d,0,H/2,0,m.wood);h.box(g,w+.11,.34,d+.12,0,.30,0,m.darkWood);roof(h,g,w+.65,d+.67,H,1.42,index%2?m.darkRoof:m.rustRoof);
  gable(h,g,w,1.44,d*.501,m.wood,H-.045);
  const front=d*.50+.06;h.box(g,5.35,1.82,.16,-.50,2.04,front,m.darkWood);h.box(g,5.10,1.57,.20,-.50,2.04,front+.04,m.recess);
  h.box(g,5.43,.19,1.0,-.50,1.24,front+.39,m.wood);h.box(g,1.18,2.52,.17,3.1,1.42,front,m.trim);h.box(g,.98,2.30,.20,3.1,1.45,front+.06,m.darkWood);
  for(let i=0;i<7;i++){const Aw=h.box(g,1.18,.075,2.23,-3.54+i*1.18,3.19,front+.93,i%2===0?m.whiteCanvas:m.canvas[index%5]);Aw.rotation.x=-.14;h.box(g,1.18,.32,.09,-3.54+i*1.18,2.96,front+2.01,i%2===0?m.whiteCanvas:m.canvas[index%5]);}
  for(const x of [-3.75,3.68]){h.box(g,.13,3.03,.14,x,1.62,front+1.92,m.darkWood);h.box(g,.27,.11,.27,x,.12,front+1.92,m.darkWood);}
  sign(h,g,title,sub,7.92,1.54,0,H+.79,front+.13,{bg});
  for(let i=0;i<4;i++){h.cyl(g,.14,.18,.45,-2.15+i*.83,1.58,front-.10,i%2?m.rvRed:m.rvGold,10);h.box(g,.52,.39,.35,-2.11+i*.83,1.58,front-.55,m.trim);}
}
function pavilion(h,g,m){
  const w=13,d=10.7,H=3.85;
  h.box(g,w+.25,.18,d+.25,0,.16,0,m.wood);
  for(const X of [-w*.46,0,w*.46])for(const Z of [-d*.45,d*.45]){
    h.box(g,.24,H,.24,X,H*.50+.24,Z,m.darkWood);beam(h,g,[X,H-.5,Z],[X+(X<0?.62:-.62),H+.05,Z],.075,m.darkWood);
  }
  roof(h,g,w+.55,d+.75,H+.20,2.10,m.darkRoof);for(const X of [-3.1,3.1]){const p=h.group();g.add(p);p.position.set(X,.28,.25);picnic(h,p,m)}
}
function entrance(h,g,m){
  const w=17.0,H=6.9;
  for(const x of [-w*.46,w*.46]){h.box(g,1.0,.48,1.0,x,.24,0,m.stone??m.wood);h.box(g,.32,H,.35,x,H*.50,0,m.darkWood);h.box(g,.47,.31,.48,x,H-.12,0,m.trim);h.box(g,.70,.21,.68,x,H+.19,0,m.rustRoof);}
  h.box(g,w,2.74,.65,0,H-1.28,0,m.darkWood);sign(h,g,'COUNTRY FAIR','RACE WEEKEND  /  MUSIC  /  CAMPING',w-.38,2.43,0,H-1.28,.42,{bg:'#712f24'});
  for(const x of [-w*.27,w*.27]){h.box(g,.24,.28,.36,x,H+.20,0,m.steel);h.box(g,.68,.35,.44,x,H+.42,.04,m.light)}
}
function fenceLine(h,g,t,m,points){
  for(let k=0;k<points.length-1;k++){
    const a=points[k],b=points[k+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/4.6));
    for(let j=0;j<=n;j++){
      if(k&&j===0)continue;const x=mix(a[0],b[0],j/n),z=mix(a[1],b[1],j/n),y=t.groundAt(x,z),post=h.box(g,.18,1.22,.18,x,y+.58,z,m.darkWood);post.rotation.y=(k%2)*.17;
      if(j<n){const xx=mix(a[0],b[0],(j+1)/n),zz=mix(a[1],b[1],(j+1)/n),Y=t.groundAt(xx,zz);for(const y2 of [.43,.96])beam(h,g,[x,y+y2,z],[xx,Y+y2,zz],.060,m.wood)}
    }
  }
}
function pondWater(h,t,g,m){
  const T=h.T,P=MOONSHINE_INFIELD.pond,x=P.x,z=P.z,Y=P.y,rx=P.rx*.91,rz=P.rz*.91,tex=h.tex('infield fishing pond',768,512,(c,w,hg)=>{
    const r=seeded(2961),q=c.createRadialGradient(w*.52,hg*.45,13,w*.51,hg*.47,w*.50);q.addColorStop(0,'#2f7985');q.addColorStop(.48,'#3b96a0');q.addColorStop(.76,'#61b1a6');q.addColorStop(.96,'#91c8a6');q.addColorStop(1,'#77917a');c.fillStyle=q;c.fillRect(0,0,w,hg);
    for(let i=0;i<420;i++){const x=r()*w,y=r()*hg,L=8+r()*60;c.strokeStyle=i%4?'#c8e7d56b':'#326d7b75';c.lineWidth=.55+r()*1.5;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+L*.24,y-2,x+L*.61,y+1.6,x+L,y+.3);c.stroke()}
  });
  const mat=new T.Phong({map:tex,color:0xd5f2dc,side:T.double,shininess:48,specular:0xafdfda,emissive:0x16474a,emissiveIntensity:.12});
  const p=[x,Y,z],u=[.5,.5],idx=[],n=80;
  for(let i=0;i<=n;i++){const a=i*TAU/n,rad=1+.014*Math.sin(a*5)+.011*Math.cos(a*9),X=x+Math.cos(a)*rx*rad,Z=z+Math.sin(a)*rz*rad;p.push(X,Y,Z);u.push(.5+(X-x)/(rx*2),.5+(Z-z)/(rz*2));if(i)idx.push(0,i+1,i)}
  const mesh=geo(h,g,p,u,idx,mat);mesh.castShadow=false;mesh.name='Contoured fishing pond water';
  // East-bank fishing dock, pilings and tread boards at actual water level.
  const dx=x+rx-5.8,dz=z+.8;
  for(let j=0;j<18;j++){const X=dx-1.20-j*.73;h.box(g,.70,.13,3.6,X,Y+.40,dz,m.wood);if(j%5===0)for(const side of [-1,1]){h.cyl(g,.17,.18,3.7,X,Y-1.1,dz+side*1.52,m.darkWood,10);h.box(g,.19,1.05,.19,X,Y+.82,dz+side*1.55,m.darkWood)}}
  for(const side of [-1,1])h.box(g,12.7,.10,.12,dx-6.8,Y+1.17,dz+side*1.55,m.wood);
  const r=seeded(4793);
  for(let j=0;j<42;j++){
    const a=j*TAU/42+(r()-.5)*.12;if(Math.abs(a)<.22||a>TAU-.20)continue;
    const X=x+Math.cos(a)*rx*(.98+r()*.08),Z=z+Math.sin(a)*rz*(.98+r()*.08),base=Math.max(Y-.10,t.groundAt(X,Z));
    for(let k=0;k<5;k++){const xx=X+(r()-.5)*1.2,zz=Z+(r()-.5)*1.1,H=.9+r()*1.2;beam(h,g,[xx,base-.15,zz],[xx+(r()-.5)*.28,base+H,zz+(r()-.5)*.26],.023,m.leaf);h.cyl(g,.045,.06,.29,xx,base+H-.11,zz,m.darkWood,7)}
  }
}

// Bake static objects of a spatial zone by material. Detail geometry remains
// independently authored; merging cuts draw calls without flattening art.
function batchZone(T,g){
  g.updateMatrixWorld(true);const inverse=g.matrixWorld.clone().invert(),buckets=new Map();
  g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.material||Array.isArray(o.material)||o.material.transparent||o.geometry.morphAttributes.position?.length)return;
    const attributes=Object.keys(o.geometry.attributes);if(!attributes.every(k=>['position','normal','uv','color'].includes(k)))return;
    const key=[o.material.uuid,attributes.sort().join(','),o.castShadow,o.receiveShadow].join('|');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o);
  });
  let source=0,merged=0;
  for(const items of buckets.values()){
    if(items.length<2)continue;const first=items[0],attrs=Object.keys(first.geometry.attributes),count=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0),arrays={};
    for(const a of attrs)arrays[a]=new Float32Array(count*first.geometry.attributes[a].itemSize);
    let offset=0;const idx=[];
    for(const o of items){const geo=o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld)),N=geo.attributes.position.count;
      for(const name of attrs)arrays[name].set(geo.attributes[name].array,offset*geo.attributes[name].itemSize);
      if(geo.index){for(let i=0;i<geo.index.count;i++)idx.push(geo.index.array[i]+offset)}else for(let i=0;i<N;i++)idx.push(i+offset);
      offset+=N;geo.dispose();o.parent.remove(o);
    }
    const geo=new T.Geometry();for(const name of attrs)geo.setAttribute(name,new T.Attribute(arrays[name],first.geometry.attributes[name].itemSize));geo.setIndex(idx);geo.computeBoundingSphere();
    const object=new T.Mesh(geo,first.material);object.name='Infield authored static batch';object.castShadow=first.castShadow;object.receiveShadow=first.receiveShadow;g.add(object);source+=items.length;merged++;
  }return {source,merged,drawsSaved:source-merged};
}
function buildFacilities({h,t,m,root,camp,paddock,festival,pond,place,manifest,roadPath}){
  const T=h.T;
  place(camp,'Holler Camp reception',-58,-203,.71,11,campOffice);
  fenceLine(h,camp,t,m,[[-43,-180],[-43,-203],[-43,-218]]);fenceLine(h,camp,t,m,[[-43,-230],[-43,-276],[-43,-317],[-164,-317]]);
  // Put the defining service garage beyond the start grandstand, facing
  // the road on the campground approach. The connected backstage paddock
  // behind the stands holds the remaining crew transporters.
  gravelPad(h,t,camp,-61,-351,25,46,m.gravel);
  roadPath(camp,'Race service garage approach',[[-118,-372],[-98,-373],[-57,-373],[-57,-332],[-91,-331],[-118,-318]],5.9);
  place(camp,'Race service garage and inspection shed',-77,-353,.71,20,garage);
  place(camp,'Crew equipment transporter',-53,-333,.10,5.3,supportTruck,0);
  place(camp,'Crew equipment transporter',-54,-370,-.10,5.3,supportTruck,1);
  // Central paddock facilities connect the camp and fair through the spine.
  gravelPad(h,t,paddock,-108,-45,37,130,m.gravel);roadPath(paddock,'Garage service entrance',[[-135,-116],[-110,-116],[-106,-66]],6.6);
  for(let i=0;i<4;i++)place(paddock,'Crew equipment transporter',-99-(i%2)*20,-54+Math.floor(i/2)*21,i%2?.12:-.09,5.3,supportTruck,i+2);
  for(let i=0;i<5;i++){
    const x=-91,z=-49+i*17.1;const y=t.groundAt(x,z)+.21;h.box(paddock,.12,.035,11.5,x,y,z,m.groundPaint);
  }
  fenceLine(h,paddock,t,m,[[-79,-146],[-79,-18],[-79,72]]);
  // Festival stalls form a short pedestrian main street opening on the
  // substantial covered bluegrass stage. All are tied to the access spine.
  roadPath(festival,'Country Fair main street',[[-189,157],[-192,193],[-185,237],[-217,252],[-254,246]],6.6);
  roadPath(festival,'Music barn plaza path',[[-189,157],[-207,152],[-224,152]],5.1);
  gravelPad(h,t,festival,-239,207,50,55,m.gravel);
  gravelPad(h,t,festival,-217,138,36,24,m.gravel);
  place(festival,'Country Fair entrance',-176,238,.72,10,entrance);
  place(festival,'Moonshine Jam music barn',-217,138,.55,18,stage);
  for(let i=0;i<4;i++)place(festival,'Illustrated festival food and merchandise kiosk',-201-i*15.1,166+(i%2)*4,.46,6.5,vendor,i);
  place(festival,'Country fair picnic pavilion',-277,151,.15,9.2,pavilion);
  for(let i=0;i<5;i++)place(festival,'Festival picnic seating',-228-i*9.4,192+(i%2)*6,.4*i,1.8,picnic,i);
  for(const [i,x,z] of [[0,-293,181],[1,-293,194],[2,-292,205],[3,-208,245]])place(festival,'Race weekend canvas tent',x,z,.4+i*.17,4.0,tent,i+1);
  fenceLine(h,festival,t,m,[[-164,146],[-164,222]]);fenceLine(h,festival,t,m,[[-166,254],[-213,265],[-256,265],[-301,246],[-301,189]]);
  // Shared pond-road ends at a boardwalk, picnic shelter and fishing dock.
  pondWater(h,t,pond,m);place(pond,'Fishing pond picnic shelter',-238,10,.3,8.4,pavilion);place(pond,'Fishing pond picnic table',-250,37,.6,1.7,picnic,0);place(pond,'Fishing pond picnic table',-250,-10,1.2,1.7,picnic,1);
  for(const child of root.children)t.moonshineInfield[child.name]=batchZone(T,child);
  t.moonshineInfield.pondLevel=MOONSHINE_INFIELD.pond.y;
}
