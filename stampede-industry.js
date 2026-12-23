import {createHelpers} from './moonshine-assets/helper.mjs';
import {authoredSurface,warmLightSurfaces,lightPool,detailedMaterial,concreteSurface,brickSurface} from './stampede-structure-surfaces.js';

const TAU=Math.PI*2;
const OIL={xmin:-418,xmax:-337,zmin:100,zmax:318};
const SHOPS=[
  {id:'ranch-supply',name:'Prairie Ranch Supply Co.',x:-493,z:-112,w:42,d:22,kind:'supply',h:9.2},
  {id:'longhorn-diner',name:'Longhorn Lunch Diner',x:-493,z:-26,w:36,d:21,kind:'diner',h:7.3},
  {id:'vendor-market',name:'County Market • Race Day',x:-493,z:76,w:42,d:20,kind:'market',h:7.5},
  {id:'feed-shed',name:'Prairie Feed & Implement Shed',x:-510,z:124,w:32,d:20,kind:'shed',h:8.0}
];
const TRADE=[{id:'oilfield-services-garage',name:'Lone Prairie Oilfield Services',title:'LONE PRAIRIE OIL SERVICE',sub:'RIGS • PUMPS • REPAIR',x:-390,z:-303,w:44,d:22,kind:'garage'},{id:'texas-pipe-valve',name:'Texas Pipe & Valve Supply',title:'TEXAS PIPE & VALVE',sub:'FIELD SUPPLY • DELIVERY',x:-393,z:-254,w:35,d:20,kind:'supply'}];
const ANNEX={id:'ranch-parts-annex',name:'Ranch Parts & Supply Annex',title:'RANCH PARTS',sub:'TOOLS • FIELD SERVICE',x:-479,z:-191,w:24,d:12,height:7.0,yaw:Math.PI/2,serviceLane:'Widened ranch annex access from the existing west site service road'};
function record(t,id,name,kind,x,y,z,w,d,height,yaw=0,extra={}){
  const c=Math.cos(yaw),s=Math.sin(yaw),footprint=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+c*a+s*b,z-s*a+c*b]);
  t.stampedeObjects.push({id,name,kind,position:[x,y,z],footprint,height,dimensions:[w,height,d],yaw,zone:'oilfield and ranch commerce',...extra});
}
function zone(h,t,name,x,z,yaw=0){const g=h.group();g.name=name;g.position.set(x,t.groundAt?.(x,z)??-.1,z);g.rotation.y=yaw;t.group.add(g);return g;}
function tex(h,key,w,d,paint,repeat=false){const x=h.tex('stampede-industry:'+key,w,d,paint);if(repeat)x.wrapS=x.wrapT=h.T.repeat;return x;}
function materials(h){
  const T=h.T,plank=tex(h,'weathered cedar planks',512,512,(c,w,d)=>{const r=h.rng(2487);c.fillStyle='#a16e42';c.fillRect(0,0,w,d);for(let x=0;x<w;x+=64){const k=r(),q=c.createLinearGradient(x,0,x+64,0);q.addColorStop(0,'#69432d');q.addColorStop(.06,'#deb07a');q.addColorStop(.18,k>.5?'#b78450':'#956b45');q.addColorStop(.9,k>.5?'#b78450':'#956b45');q.addColorStop(1,'#6e482c');c.fillStyle=q;c.fillRect(x,0,64,d);for(let i=0;i<65;i++){c.fillStyle=i%3?'#40261e26':'#f2c58b43';c.fillRect(x+3+r()*58,r()*d,1+r()*2,7+r()*40);}for(let y=32;y<d;y+=104){c.fillStyle='#443322';c.beginPath();c.arc(x+7,y,2.1,0,TAU);c.fill();c.fillStyle='#d3bb95';c.fillRect(x+6,y-1,1,1);}}},true);
  const steel=tex(h,'galvanized steel standing seam',512,512,(c,w,d)=>{const r=h.rng(1425);for(let x=0;x<w;x+=32){const q=c.createLinearGradient(x,0,x+32,0);q.addColorStop(0,'#4a5760');q.addColorStop(.10,'#d9d5c4');q.addColorStop(.22,'#8b9293');q.addColorStop(.80,'#a6a49b');q.addColorStop(1,'#4b575e');c.fillStyle=q;c.fillRect(x,0,32,d);}for(let i=0;i<380;i++){c.fillStyle=i%3?'#77513932':'#f2dfb632';c.fillRect(r()*w,r()*d,1+r()*2,3+r()*17)}},true);
  const dirt=tex(h,'graded ochre hardpack',512,512,(c,w,d)=>{const r=h.rng(801);c.fillStyle='#a9895c';c.fillRect(0,0,w,d);for(let i=0;i<7000;i++){c.fillStyle=['#694d344b','#efce8f4b','#cab07c62','#8b744650'][i%4];const x=r()*w,y=r()*d,s=.5+r()*2.9;c.fillRect(x,y,s,s*.62)}for(let i=0;i<160;i++){const x=r()*w,y=r()*d;c.fillStyle='#79613c6b';c.fillRect(x,y,1+r()*4,.7+r()*2);}},true);
  const asphalt=tex(h,'dusty parking asphalt',512,512,(c,w,d)=>{const r=h.rng(897);c.fillStyle='#696454';c.fillRect(0,0,w,d);for(let i=0;i<7500;i++){c.fillStyle=['#3e403946','#b69f7150','#e2cf9c32','#7a72635a'][i%4];c.fillRect(r()*w,r()*d,.5+r()*2.5,.5+r()*1.8)}},true);
  const glassMap=tex(h,'warm country shop glazing',768,512,(c,w,d)=>{const q=c.createLinearGradient(0,0,w,d);q.addColorStop(0,'#a6c6ca');q.addColorStop(.31,'#6b7777');q.addColorStop(.6,'#ac7a42');q.addColorStop(1,'#583727');c.fillStyle=q;c.fillRect(0,0,w,d);c.fillStyle='#ebb36a9a';for(let i=0;i<5;i++){let x=32+i*149;c.fillRect(x,d*.50,117,25);for(let j=0;j<5;j++){c.fillStyle=['#c79964','#6b5140','#bd543d','#d9bd7c'][j%4];c.fillRect(x+8+j*21,d*.36,16,63)}}c.strokeStyle='#fcedca70';c.lineWidth=7;c.beginPath();c.moveTo(0,270);c.lineTo(272,0);c.moveTo(490,512);c.lineTo(768,182);c.stroke();});
  const oilMap=tex(h,'riveted painted oilfield steel',512,256,(c,w,d)=>{const q=c.createLinearGradient(0,0,0,d);q.addColorStop(0,'#5d7681');q.addColorStop(.42,'#354b52');q.addColorStop(1,'#70808a');c.fillStyle=q;c.fillRect(0,0,w,d);for(let x=0;x<w;x+=128){c.fillStyle='#24393c';c.fillRect(x,0,2,d);c.fillStyle='#9da3a0';c.fillRect(x+2,0,1,d);for(let y=16;y<d;y+=31){c.fillStyle='#25373b';c.beginPath();c.arc(x+8,y,2.5,0,TAU);c.fill();c.fillStyle='#bdc1ba';c.fillRect(x+7,y-1,1.4,1.4)}}},true);
  const oilTank=tex(h,'riveted oil storage tank',1024,512,(c,w,d)=>{const r=h.rng(471);const q=c.createLinearGradient(0,0,0,d);q.addColorStop(0,'#eee0bc');q.addColorStop(.56,'#c9c2a3');q.addColorStop(1,'#8a8371');c.fillStyle=q;c.fillRect(0,0,w,d);c.fillStyle='#b55430';c.fillRect(0,d*.10,w,d*.13);c.fillStyle='#2f4d63';c.fillRect(0,d*.77,w,d*.085);for(let x=0;x<w;x+=128){c.strokeStyle='#78735f';c.beginPath();c.moveTo(x,0);c.lineTo(x,d);c.stroke();for(let y=24;y<d;y+=32){c.fillStyle='#726d58';c.beginPath();c.arc(x+7,y,1.8,0,TAU);c.fill()}}for(let i=0;i<120;i++){c.fillStyle='#b18b6445';c.fillRect(r()*w,r()*d,1+r()*2,5+r()*21)}c.textAlign='center';c.textBaseline='middle';c.font='900 48px Arial Black,Arial';c.fillStyle='#3b4e58';for(let x=128;x<w;x+=256)c.fillText('PRAIRIE',x,d*.47);c.font='700 23px Arial';for(let x=128;x<w;x+=256)c.fillText('CRUDE OIL',x,d*.57);});
  const texas=tex(h,'painted state flag steel drum',1024,512,(c,w,d)=>{const r=h.rng(244);for(let i=0;i<2;i++){const x=i*w/2,ww=w/2;c.fillStyle='#f5ddb4';c.fillRect(x,0,ww,d/2);c.fillStyle='#c13a30';c.fillRect(x,d/2,ww,d/2);c.fillStyle='#22527f';c.fillRect(x,0,ww*.36,d);c.fillStyle='#ffe7c2';star(c,x+ww*.18,d*.5,48,22);}for(let x=0;x<w;x+=128){c.fillStyle='#f3c99b55';c.fillRect(x,0,2,d);for(let y=20;y<d;y+=44){c.fillStyle='#685d4c75';c.beginPath();c.arc(x+6,y,2.1,0,TAU);c.fill()}}for(let i=0;i<900;i++){c.fillStyle=i%3?'#e9bd7e24':'#5a3b2c22';c.fillRect(r()*w,r()*d,1+r()*3,.8+r()*5)}},false);
  function phong(color,map,shininess=25,extra={}){return new T.Phong({color,map,shininess,specular:0x7b8789,...extra});}
  authoredSurface(h,plank,'cedar.webp',true);
  plank.repeat.set(2.55,1.0);
  authoredSurface(h,steel,'galvanized.webp',true);
  authoredSurface(h,glassMap,'shop-window.webp');
  authoredSurface(h,dirt,'packed-gravel.webp',true);authoredSurface(h,asphalt,'court-asphalt.webp',true);
  const concrete=concreteSurface(h),brick=brickSurface(h);
  const mapCrowd=h.tex('stampede-worker-patrons',2048,2048,c=>c.clearRect(0,0,2048,2048));const asset='assets/golden-finish/crowd-atlas.webp';mapCrowd.userData={asset,file:asset,authored:false};if(typeof Image!=='undefined'){const im=new Image();im.onload=()=>{const canvas=mapCrowd.image,c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(im,0,0,canvas.width,canvas.height);mapCrowd.needsUpdate=true;mapCrowd.userData.authored=true;};im.src=new URL('./'+asset,import.meta.url).href;}
  const patrons=new T.Lit({map:mapCrowd,color:0xffffff,side:T.double,alphaTest:.42});patrons.color.multiplyScalar(1.13);
  const timber=(color)=>detailedMaterial(h,'weathered timber',plank,color,{bump:.028,specular:0x22201e,shininess:12});
  const roofMetal=(color)=>detailedMaterial(h,'galvanized sheet',steel,color,{bump:.022,specular:0x757779,shininess:40});
  const stone=detailedMaterial(h,'aggregate foundation',concrete,0xcac2ae,{bump:.031,specular:0x171715,shininess:12});
  return {wood:timber(0xe5d9c7),darkWood:timber(0x81725e),lightWood:timber(0xc8b295),redWood:timber(0xbe6245),cream:h.mat(0xf4ddb0,'concrete'),stone,brick:detailedMaterial(h,'aged masonry',brick,0xd8c4ab,{bump:.029,specular:0x211d1a}),trim:h.mat(0xd1ab73,'wood'),steel:roofMetal(0xaead9f),roof:roofMetal(0xb7bab7),redRoof:roofMetal(0xc4684b),oil:detailedMaterial(h,'riveted industrial steel',oilMap,0x9db8c2,{bump:.019,specular:0x666e70,shininess:27}),darkOil:detailedMaterial(h,'dark work steel',oilMap,0x697e8c,{bump:.018,specular:0x333b40,shininess:23}),rust:detailedMaterial(h,'weathered rust steel',oilMap,0xb86635,{bump:.018,specular:0x473728,shininess:18}),gold:h.mat(0xeeb342,'solid'),red:h.mat(0xbd342d,'solid'),navy:h.mat(0x20476b,'solid'),white:h.mat(0xffe7be,'solid'),black:h.mat(0x302a23,'solid'),rubber:h.mat(0x272825,'rubber'),chrome:h.mat(0xd4d8c6,'chrome'),glass:phong(0xc9c7bd,glassMap,58,{specular:0xbccdd6,emissive:0xffcc91,emissiveMap:glassMap,emissiveIntensity:.48}),vehicleGlass:new T.Phong({color:0x263c47,specular:0x91afbe,shininess:82,side:T.double}),tank:detailedMaterial(h,'riveted crude tank',oilTank,0xe4ddc6,{bump:.023,specular:0x696c65,shininess:26}),flagTank:detailedMaterial(h,'painted steel water tower',texas,0xfff7e9,{bump:.013,specular:0x777976,shininess:37}),dirt:new T.Lit({map:dirt,color:0xbfb095}),asphalt:new T.Lit({map:asphalt,color:0xd3cdc0}),lamp:new T.Basic({color:0xffe5b0}),patrons,crowdAtlas:mapCrowd,...warmLightSurfaces(h),paint:[0xbd3a2d,0x24678b,0xc7a260,0x57765a,0xd3caba,0x743b2d,0xb0903c,0x334960].map(color=>new T.Phong({color,shininess:56,specular:0x777a7e}))};
}
function star(c,x,y,r,inner){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI*.5+i*TAU/10,d=i%2?inner:r;const aX=x+Math.cos(a)*d,aY=y+Math.sin(a)*d;i?c.lineTo(aX,aY):c.moveTo(aX,aY)}c.closePath();c.fill();}
function box(h,g,w,H,d,x,y,z,m,uv=null){const geo=new h.T.Box(w,H,d);if(uv){const p=geo.attributes.position,n=geo.attributes.normal,a=geo.attributes.uv;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);if(Math.abs(n.getX(i))>.55)a.setXY(i,Z/uv+.5,Y/uv+.5);else if(Math.abs(n.getY(i))>.55)a.setXY(i,X/uv+.5,Z/uv+.5);else a.setXY(i,X/uv+.5,Y/uv+.5)}}return h.mesh(g,geo,m,x,y,z);}
function beam(h,g,a,b,w,m,d=w){const v=new h.T.Vec(...a),q=new h.T.Vec(...b),delta=q.clone().sub(v),L=delta.length();const o=box(h,g,w,L,d,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,m);o.quaternion.setFromUnitVectors(new h.T.Vec(0,1,0),delta.normalize());return o;}
function mesh(h,g,points,uv,indices,m){const a=new h.T.Geometry();a.setAttribute('position',new h.T.Attribute(new Float32Array(points),3));a.setAttribute('uv',new h.T.Attribute(new Float32Array(uv),2));a.setIndex(indices);a.computeVertexNormals();return h.mesh(g,a,m);}
function quad(h,g,p,m){return mesh(h,g,p.flat(),[0,0,1,0,1,1,0,1],[0,1,2,0,2,3],m);}
function surface(h,g,w,d,x,z,m,y=.021){const o=box(h,g,w,.035,d,x,y,z,m,6.0);o.castShadow=false;return o;}
function lane(h,g,points,w,m,groundAt,y=.09){for(let i=0;i<points.length-1;i++){const [a,b]=[points[i],points[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,steps=Math.max(1,Math.ceil(L/3)),p=[],uv=[],ix=[];for(let j=0;j<=steps;j++){const u=j/steps;for(const side of [-1,1]){const x=a[0]+u*dx+nx*w*.5*side,z=a[1]+u*dz+nz*w*.5*side;p.push(x,(groundAt?.(x,z)??g.position.y)-g.position.y+y,z);uv.push((side+1)*.5,L*u/6);}if(j){const k=j*2;ix.push(k-2,k-1,k,k-1,k+1,k);}}const o=mesh(h,g,p,uv,ix,m);o.castShadow=false;}for(const [x,z] of points.slice(1,-1))surface(h,g,w,w,x,z,m,(groundAt?.(x,z)??g.position.y)-g.position.y+y-.015);}
function batch(T,g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),sets=new Map();g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.transparent||Array.isArray(o.material))return;for(let p=o;p&&p!==g;p=p.parent)if(p.userData.motion)return;const attrs=Object.keys(o.geometry.attributes).sort();if(!attrs.every(k=>['position','normal','uv','color'].includes(k)))return;const key=[o.material.uuid,attrs.join(','),o.castShadow,o.receiveShadow].join('|');if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o)});let source=0,merged=0;for(const items of sets.values()){if(items.length<2)continue;const first=items[0],attrs=Object.keys(first.geometry.attributes),count=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0),arr={};for(const a of attrs)arr[a]=new Float32Array(count*first.geometry.attributes[a].itemSize);let offset=0;const indices=[];for(const o of items){const geo=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),N=geo.attributes.position.count;for(const a of attrs)arr[a].set(geo.attributes[a].array,offset*geo.attributes[a].itemSize);if(geo.index)for(let i=0;i<geo.index.count;i++)indices.push(geo.index.array[i]+offset);else for(let i=0;i<N;i++)indices.push(offset+i);offset+=N;geo.dispose();o.parent.remove(o)}const geo=new T.Geometry();for(const a of attrs)geo.setAttribute(a,new T.Attribute(arr[a],first.geometry.attributes[a].itemSize));geo.setIndex(indices);geo.computeBoundingSphere();const o=new T.Mesh(geo,first.material);o.castShadow=first.castShadow;o.receiveShadow=first.receiveShadow;g.add(o);source+=items.length;merged++;}return {source,merged,drawsSaved:source-merged};}
function sign(h,g,key,title,sub,w,H,x,y,z,style=0){
  const textureWidth=w>8?1536:1024,textureHeight=Math.round(textureWidth*H/w);
  const map=tex(h,'sign-'+key,textureWidth,textureHeight,(c,W,D)=>{
    const palettes=[['#f1d19b','#9b2b21','#443224'],['#234969','#f4d0a0','#efb653'],['#b93426','#ffe3af','#273e55'],['#e4ae6e','#294960','#943720']],a=palettes[style%4];
    const inset=D*.073,radius=D*.135;
    c.fillStyle=a[0];c.fillRect(0,0,W,D);
    c.strokeStyle=a[1];c.lineWidth=D*.039;c.strokeRect(inset,inset,W-inset*2,D-inset*2);
    c.lineWidth=D*.012;c.strokeRect(inset*1.75,inset*1.75,W-inset*3.5,D-inset*3.5);
    c.fillStyle=a[2];star(c,D*.31,D*.43,radius,radius*.45);star(c,W-D*.31,D*.43,radius,radius*.45);
    c.textAlign='center';c.textBaseline='middle';
    let size=Math.round(D*.43);c.font=`900 italic ${size}px Georgia,serif`;
    while(c.measureText(title).width>W-D*1.12&&size>D*.18)c.font=`900 italic ${size-=2}px Georgia,serif`;
    c.fillStyle=a[2];c.fillText(title,W/2+D*.009,D*.39+D*.018);
    c.fillStyle=a[1];c.fillText(title,W/2,D*.39);
    c.font=`700 ${Math.round(D*.16)}px Arial`;c.fillStyle=a[2];c.fillText(sub,W/2,D*.75,W-D*.5);
    const r=h.rng(397+style);for(let i=0;i<2400;i++){c.fillStyle=i%3?'#e2a0671c':'#3b2b241d';c.fillRect(inset*.6+r()*(W-inset*1.2),inset*.6+r()*(D-inset*1.2),.5+r()*2.6,.5+r()*1.8);}
    for(const y0 of [0,D]){const shadow=c.createLinearGradient(0,y0,0,y0+(y0?-.15:.15)*D);shadow.addColorStop(0,'#5a36284d');shadow.addColorStop(1,'#5a362800');c.fillStyle=shadow;c.fillRect(0,y0?D*.85:0,W,D*.15);}
    for(const side of [0,1])for(let i=0;i<32;i++){c.fillStyle='#5338294c';c.fillRect(r()*W,(side?D-inset:inset*.25)+r()*D*.035,1+r()*5,.5+r()*2.2);}
  },false);
  box(h,g,w+.22,H+.24,.22,x,y,z-.11,h.mat(0x8e5d36,'wood'));const o=h.face(g,w,H,x,y,z+.025,new h.T.Lit({map,side:h.T.double,emissive:0x764420,emissiveIntensity:.07}));o.castShadow=false;
}
function truckVolume(h,g,material,rings){const p=[],u=[],idx=[],n=8;
  for(const [z,y0,y1,width] of rings){const dy=y1-y0;
    for(const [X,Y] of [[-.81,0],[-1,.18],[-1,.78],[-.87,1],[.87,1],[1,.78],[1,.18],[.81,0]]){p.push(X*width*.5,y0+Y*dy,z);u.push((X+1)*.5,z/6+.5);}
  }
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const k=(j-1)*n+i,k2=(j-1)*n+(i+1)%n;idx.push(k,k+n,k2,k2,k+n,k2+n);}
  for(const side of [0,1]){const off=side?(rings.length-1)*n:0;for(let j=1;j<n-1;j++){if(side)idx.push(off,off+j+1,off+j);else idx.push(off,off+j,off+j+1);}}
  return mesh(h,g,p,u,idx,material);
}
function pickup(h,g,m,x,z,yaw,seed){const a=h.group();g.add(a);a.position.set(x,.075,z);a.rotation.y=yaw;const paint=m.paint[Math.floor((Math.imul(seed,0x9e3779b1)>>>0)/4294967296*m.paint.length)],w=2.22,L=5.8;
  // Rounded panel stampings and actual cut-out wheel arches. The dark
  // narrower chassis stays behind the wheel openings, with no toy-like box
  // intersecting the outside of the tyres.
  const rings=[];for(let i=0;i<=28;i++){const zz=-L*.5+L*i/28,dist=Math.min(Math.abs(zz+1.78),Math.abs(zz-1.78)),arch=dist<.54?.44+Math.sqrt(.54**2-dist**2):.40;
    const width=w*(i===0||i===28?.87:i===1||i===27?.98:1);
    rings.push([zz,Math.max(.40,arch),1.17,width]);}
  box(h,a,w*.76,.34,L-.40,0,.60,0,m.darkOil);truckVolume(h,a,paint,rings);
  truckVolume(h,a,paint,[[1.12,1.16,1.31,w*.91],[1.36,1.18,1.46,w*.90],[2.58,1.17,1.44,w*.89],[2.86,1.16,1.34,w*.82]]);
  truckVolume(h,a,paint,[[-.68,1.86,1.91,w*.73],[-.49,1.89,2.025,w*.84],[.91,1.89,2.025,w*.84],[1.24,1.86,1.91,w*.73]]);
  quad(h,a,[[-w*.43,1.17,1.30],[w*.43,1.17,1.30],[w*.37,1.91,1.14],[-w*.37,1.91,1.14]],m.vehicleGlass);quad(h,a,[[-w*.37,1.91,-.67],[w*.37,1.91,-.67],[w*.43,1.19,-1.03],[-w*.43,1.19,-1.03]],m.vehicleGlass);
  for(const side of [-1,1]){quad(h,a,[[side*w*.43,1.18,-.98],[side*w*.43,1.18,1.29],[side*w*.37,1.91,1.14],[side*w*.37,1.91,-.67]],m.vehicleGlass);for(const q of [-1,1]){const X=side*(w*.46),Z=q*1.78,o=h.cyl(a,.43,.43,.28,X,.44,Z,m.rubber,12);o.rotation.z=Math.PI/2;const hub=h.cyl(a,.24,.24,.30,X,.44,Z,m.chrome,12);hub.rotation.z=Math.PI/2}box(h,a,.10,.53,2.0,side*w*.46,1.25,-1.82,paint);box(h,a,.04,.07,.31,side*w*.50,1.17,.11,m.chrome);beam(h,a,[side*w*.43,1.18,.20],[side*w*.37,1.91,.20],.075,paint);box(h,a,.34,.19,.12,side*.66,1.13,L*.51,m.lamp);box(h,a,.30,.15,.12,side*.70,1.13,-L*.51,m.red);}
  box(h,a,w*.80,.09,1.95,0,1.06,-1.83,m.darkOil);box(h,a,w,.48,.14,0,1.22,-2.87,paint);box(h,a,w*.90,.17,.21,0,.66,2.94,m.chrome);box(h,a,w*.89,.17,.20,0,.66,-2.94,m.chrome);box(h,a,w*.61,.36,.11,0,1.09,2.94,m.darkOil);
  for(let i=0;i<6;i++)box(h,a,.06,.31,.13,-.56+i*.22,1.10,2.99,m.chrome);
  for(const side of [-1,1]){
    box(h,a,.040,.083,4.85,side*(w*.5+.014),1.08,0,m.chrome);
    box(h,a,.047,.055,1.65,side*w*.44,1.18,.22,paint);
    box(h,a,.024,.48,.023,side*(w*.5+.015),.94,-.73,m.darkOil);
    box(h,a,.042,.055,.24,side*(w*.5+.03),1.02,-.54,m.chrome);
    box(h,a,.13,.16,.27,side*w*.56,1.50,1.01,m.chrome);
    for(const xx of [.39,.67]){
      const lens=h.cyl(a,.139,.139,.072,side*xx,1.16,3.02,m.chrome,12);lens.rotation.x=Math.PI/2;
      const light=h.cyl(a,.114,.114,.076,side*xx,1.16,3.064,m.white,12);light.rotation.x=Math.PI/2;
    }
    beam(h,a,[side*w*.43,1.19,.20],[side*w*.37,1.90,.20],.038,m.chrome,7);
  }
  box(h,a,.31,.15,.06,0,.79,3.065,m.white);box(h,a,.27,.045,.065,0,.79,3.098,m.navy);
  return a;}
function patron(h,g,m,x,z,r,facing=0){const v=Math.floor(r()*4),bounds=[[168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]][v],[l,u,rr,d]=bounds,height=1.55+r()*.31,k=height/(d-u),w=(rr-l+12)*k;const a=h.group();g.add(a);a.position.set(x,.065-6*k,z);a.rotation.y=facing+(r()-.5)*.9;const u0=(v*512+l-6)/2048,u1=(v*512+rr+6)/2048,v0=1-(3*512+d+6)/2048,v1=1-(3*512+u-6)/2048,Y=(d-u+12)*k;const o=mesh(h,a,[-w*.5,0,0,w*.5,0,0,w*.5,Y,0,-w*.5,Y,0],[u0,v0,u1,v0,u1,v1,u0,v1],[0,1,2,0,2,3],m.patrons);o.castShadow=true;}
function oilWorker(h,g,m,x,z,seed){const a=h.group();g.add(a);a.position.set(x,.075,z);a.rotation.y=seed*1.7;const cloth=seed%2?m.navy:m.lightWood,skin=h.mat(0xc38d60,'solid');for(const side of [-1,1]){beam(h,a,[side*.12,.20,0],[side*.12,.89,.04],.18,m.darkOil);box(h,a,.20,.13,.31,side*.12,.10,.08,m.black);beam(h,a,[side*.21,1.46,0],[side*.31,1.03,.09],.13,cloth);h.ell(a,.068,.08,.07,side*.31,1.03,.09,skin,7);}h.ell(a,.26,.38,.15,0,1.23,0,cloth,9);h.ell(a,.13,.18,.12,0,1.70,0,skin,9);h.cyl(a,.19,.19,.055,0,1.82,0,m.gold,12);h.ell(a,.17,.12,.145,0,1.84,0,m.gold,12);}
function fence(h,g,m,points,gate=null){for(let i=0;i<points.length-1;i++){const [a,b]=[points[i],points[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.ceil(L/5.1);for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n,p=[a[0]+dx*u,a[1]+dz*u],q=[a[0]+dx*v,a[1]+dz*v];if(gate&&gate((p[0]+q[0])/2,(p[1]+q[1])/2))continue;h.cyl(g,.09,.12,1.40,p[0],.72,p[1],m.darkWood,7);for(const y of [.43,.87,1.25])beam(h,g,[p[0],y,p[1]],[q[0],y,q[1]],.035,m.darkOil);}}}
function pipe(h,g,m,points,r=.18){for(let i=1;i<points.length;i++){const a=new h.T.Vec(...points[i-1]),b=new h.T.Vec(...points[i]),d=b.clone().sub(a),o=h.cyl(g,r,r,d.length(),(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,m.steel,12);o.quaternion.setFromUnitVectors(new h.T.Vec(0,1,0),d.normalize());for(const v of [.08,.92]){const p=a.clone().lerp(b,v),q=h.cyl(g,r*1.14,r*1.14,.12,p.x,p.y,p.z,m.rust,12);q.quaternion.copy(o.quaternion);}if(i<points.length-1)h.ell(g,r,r,r,b.x,b.y,b.z,m.steel,10)}}

function pipeRack(h,g,m,x,z,yaw,index=0){const a=h.group();g.add(a);a.position.set(x,0,z);a.rotation.y=yaw;const L=8.8;
  for(const side of [-1,1])for(const zz of [-3.75,3.75]){box(h,a,.22,2.4,.25,side*1.35,1.20,zz,m.darkOil);box(h,a,.58,.20,.62,side*1.35,.14,zz,m.stone);}
  for(const zz of [-3.75,3.75])for(const y of [.59,1.52])box(h,a,3.0,.19,.25,0,y,zz,m.darkOil);
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const xx=-1.08+i*.54,yy=.85+j*.94,radius=.205+(index%3)*.025,bar=h.cyl(a,radius,radius,L,xx,yy,0,index%2?m.steel:m.rust,10);bar.rotation.x=Math.PI/2;
    for(const s of [-1,1]){const rim=h.cyl(a,radius*1.13,radius*1.13,.12,xx,yy,s*L*.5,m.darkOil,12);rim.rotation.x=Math.PI/2;const cap=h.cyl(a,radius*.73,radius*.73,.125,xx,yy,s*(L*.5+.01),m.black,12);cap.rotation.x=Math.PI/2;}
  }
}
function compressor(h,g,m,x,z,yaw,index=0){const a=h.group();g.add(a);a.position.set(x,.05,z);a.rotation.y=yaw;
  box(h,a,4.8,.35,6.9,0,.23,0,m.darkOil);box(h,a,3.2,1.72,3.55,0,1.30,-1.30,index%2?m.red:m.navy);box(h,a,3.30,.22,3.7,0,2.19,-1.30,m.steel,3);
  for(const side of [-1,1])for(let i=0;i<9;i++)box(h,a,.07,1.15,.10,side*1.62,1.35,-2.75+i*.31,m.chrome);
  for(const X of [-1.36,1.36]){h.cyl(a,.53,.53,1.46,X,1.46,1.42,m.rust,14);h.cyl(a,.43,.43,.23,X,2.30,1.42,m.gold,14);pipe(h,a,m,[[X,2.35,1.42],[X,2.8,1.42],[0,2.8,1.42],[0,2.35,.45]],.15);}
  pipe(h,a,m,[[0,.66,2.75],[2.4,.66,2.75],[2.4,.68,3.4]],.21);h.cyl(a,.47,.47,.2,0,1.74,2.21,m.steel,16);box(h,a,.72,.14,.82,0,1.8,2.24,m.black);
}
function horizontalTank(h,g,m,x,z,yaw,index){const a=h.group();g.add(a);a.position.set(x,0,z);a.rotation.y=yaw;const R=1.35,L=7.1,drum=h.cyl(a,R,R,L,0,2.04,0,m.steel,24);drum.rotation.x=Math.PI/2;
  for(const side of [-1,1]){h.ell(a,R,R,R*.34,0,2.04,side*L*.50,m.steel,18);box(h,a,3.05,.54,.64,0,.28,side*2.32,m.stone);box(h,a,2.43,.29,.62,0,.68,side*2.32,m.darkOil);}
  for(const zz of [-2.64,2.64]){const band=h.cyl(a,R+.045,R+.045,.12,0,2.04,zz,m.darkOil,24);band.rotation.x=Math.PI/2;}h.cyl(a,.30,.30,.41,0,3.51,-1.52,m.rust,12);pipe(h,a,m,[[.25,2.5,L*.5],[1.9,2.5,L*.5],[1.9,.55,L*.5+1.1]],.14);}
function servicePickup(h,g,m,x,z,yaw,seed,loaded=true){const a=pickup(h,g,m,x,z,yaw,seed);if(loaded){for(const xx of [-.49,.0,.49]){const item=h.cyl(a,.20,.20,1.7,xx,1.19,-1.80,m.steel,9);item.rotation.x=Math.PI/2;}box(h,a,1.68,.42,.53,0,1.40,-1.02,m.gold);}return a;}

function derrick(h,t,m,x,z,H,index){
  const g=zone(h,t,'Lattice drilling derrick '+index,x,z,index%2?.09:0),base=6.2,top=1.3,n=9;
  surface(h,g,18,16,0,0,m.dirt);box(h,g,13.8,.55,13.8,0,.33,0,m.stone,5);box(h,g,12.8,.50,12.8,0,1.62,0,m.darkWood,4);
  const rings=[];for(let j=0;j<=n;j++){const u=j/n,y=2.1+(H-4.1)*u,r=base+(top-base)*u;rings.push({y,r});}
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let j=0;j<n;j++){const a=rings[j],b=rings[j+1];for(let k=0;k<4;k++){const [sx,sz]=corners[k],next=corners[(k+1)%4],A=[sx*a.r,a.y,sz*a.r],B=[sx*b.r,b.y,sz*b.r],C=[next[0]*a.r,a.y,next[1]*a.r],D=[next[0]*b.r,b.y,next[1]*b.r];beam(h,g,A,B,.36,m.darkOil,.35);beam(h,g,A,C,.23,m.oil);beam(h,g,A,D,.13,m.rust);beam(h,g,C,B,.13,m.oil);if(j%3===0){box(h,g,.49,.34,.47,A[0],a.y,A[2],m.gold)}}}
  box(h,g,3.7,.50,3.7,0,H-1.52,0,m.darkOil);box(h,g,3.95,.20,3.95,0,H-1.18,0,m.gold);for(const side of [-1,1]){beam(h,g,[side*1.63,H-1.1,-1.63],[side*1.63,H+1.1,1.63],.20,m.darkOil);box(h,g,.18,2.3,.20,side*1.63,H,1.63,m.oil)}
  const pulley=h.cyl(g,.68,.68,.46,0,H+.45,0,m.steel,20);pulley.rotation.z=Math.PI/2;const hub=h.cyl(g,.34,.34,.51,0,H+.45,0,m.gold,16);hub.rotation.z=Math.PI/2;
  h.cyl(g,.12,.12,H-5.3,0,(H-5.3)*.5+2.4,0,m.chrome,10);for(const xx of [-.42,.42])beam(h,g,[xx,3.1,0],[xx,H+.38,0],.047,m.darkOil);
  h.cyl(g,.40,.40,.84,0,2.42,0,m.rust,16);h.cyl(g,.28,.28,1.3,0,3.4,0,m.steel,16);box(h,g,2.1,1.75,2.7,-2.3,2.52,1.3,m.red);box(h,g,2.2,.22,2.8,-2.3,3.47,1.3,m.steel);
  for(const xx of [-.37,.37])beam(h,g,[xx,2.15,base+.13],[xx,H-1.50,top+.16],.065,m.steel);for(let y=2.5;y<H-1.55;y+=.46){const p=(y-2.15)/(H-3.65),zz=base+.13+(top-base+.03)*p;beam(h,g,[-.37,y,zz],[.37,y,zz],.055,m.steel)}
  for(const j of [3,6]){const {y,r}=rings[j];box(h,g,2.3,.19,r*1.55,0,y+.10,-r*.08,m.steel);for(const side of [-1,1]){box(h,g,.10,.11,r*1.48,side*1.10,y+1.03,-r*.08,m.gold);for(const zz of [-r*.70,r*.60])box(h,g,.10,.92,.10,side*1.10,y+.56,zz,m.oil)}}
  for(let j=0;j<10;j++){box(h,g,2.5,.18,.48,-5.0,.20+j*.15,6.36-j*.43,m.darkWood)}
  for(const side of [-1,1]){beam(h,g,[-6.25,.9,6.5],[-6.25,2.8,2.2],.08,m.gold);for(let j=0;j<3;j++)box(h,g,.11,1.25,.11,-6.25,1.5+j*.70,6.50-j*2.15,m.oil)}
  for(const [xx,zz] of [[-5.4,-4.1],[5.4,4.1]]){box(h,g,.29,2.5,.29,xx,3.0,zz,m.oil);box(h,g,.65,.40,.48,xx,4.45,zz,m.darkOil);box(h,g,.55,.08,.38,xx,4.21,zz,m.lamp)}
  record(t,'stampede-derrick-'+index,'Prairie Petroleum lattice drilling derrick '+index,'oil-derrick',x,g.position.y,z,18,16,H+1.4,g.rotation.y,{assetTier:'A',workingDrill:true});return batch(h.T,g);
}
function horsehead(h,g,m,z0,y0,scale){
  const profile=[[-.90,.42],[-.36,1.28],[.00,1.56],[.30,1.58],[.65,1.20],[.86,.61],[.97,0],[.91,-.65],[.74,-1.21],[.42,-1.60],[.14,-1.53],[.07,-.90],[-.18,-.25],[-.45,.05],[-.90,.05]],width=1.03*scale,p=[],uv=[],idx=[];
  for(const side of [-1,1])for(const [z,y] of profile){p.push(side*width*.5,y0+y*scale,z0+z*scale);uv.push((z+1.35)/2.7,(y+1.55)/3.2)}const N=profile.length;for(let i=1;i<N-1;i++)idx.push(0,i+1,i,N,N+i,N+i+1);for(let i=0;i<N;i++){const k=(i+1)%N;idx.push(i,k,i+N,k,k+N,i+N)}mesh(h,g,p,uv,idx,m.red).material.side=h.T.double;
  for(const side of [-1,1]){const o=h.cyl(g,.31*scale,.31*scale,.18,side*(width*.5+.05),y0+.37,z0-.14*scale,m.gold,16);o.rotation.z=Math.PI/2;for(let i=3;i<10;i++){const [A,B]=[profile[i],profile[i+1]],x=side*(width*.5+.035);beam(h,g,[x,y0+A[1]*scale,z0+A[0]*scale],[x,y0+B[1]*scale,z0+B[0]*scale],.065,m.gold);}}
}
function pumpjack(h,t,m,x,z,yaw,index,scale=1){
  const g=zone(h,t,'Working horsehead pumpjack '+index,x,z,yaw),S=scale,P=9.4*S,arm=5.7*S,crankZ=-4.7*S,crankY=2.15*S;
  surface(h,g,11*S,18*S,0,0,m.dirt);box(h,g,7.7*S,.37,15.2*S,0,.24,0,m.stone,5);
  for(const side of [-1,1]){const X=side*2.45*S;for(const zz of [-2.5*S,2.5*S]){beam(h,g,[X,.4,zz],[side*.64*S,P-.44*S,0],.42*S,m.darkOil,.36*S);box(h,g,.91*S,.36,.90*S,X,.30,zz,m.gold)}const leg=(Y,d)=>{const q=(Y-.40)/(P-.44*S-.40);return [side*(2.45-1.81*q)*S,Y,d*2.5*(1-q)*S]};beam(h,g,leg(2.1*S,-1),leg(4.45*S,1),.25*S,m.oil);beam(h,g,leg(2.1*S,1),leg(4.45*S,-1),.25*S,m.oil);}
  box(h,g,1.91*S,.58*S,.91*S,0,P-.08,0,m.oil);const pin=h.cyl(g,.49*S,.49*S,2.25*S,0,P,0,m.chrome,18);pin.rotation.z=Math.PI/2;
  const walk=h.group();g.add(walk);walk.position.y=P;walk.userData.motion=true;box(h,walk,1.45*S,.53*S,arm*1.86,0,0,.24*S,m.darkOil);box(h,walk,1.45*S,.14*S,arm*1.90,0,.34*S,.24*S,m.gold);box(h,walk,1.30*S,.16*S,arm*1.84,0,-.34*S,.24*S,m.gold);horsehead(h,walk,m,arm*.93,.23*S,1.3*S);box(h,walk,2.42*S,.46*S,1.12*S,0,-.21*S,-arm*.75,m.rust);
  box(h,g,3.10*S,1.79*S,2.45*S,0,1.36*S,crankZ,m.navy);box(h,g,2.85*S,.28*S,2.3*S,0,2.30*S,crankZ-.12*S,m.steel);
  const crank=h.group();g.add(crank);crank.position.set(0,crankY,crankZ);crank.userData.motion=true;
  for(const side of [-1,1]){const X=side*1.72*S,o=h.cyl(crank,1.28*S,1.28*S,.36*S,X,0,0,m.darkOil,20);o.rotation.z=Math.PI/2;box(h,crank,.47*S,1.59*S,.85*S,X,-.54*S,.30*S,m.gold);const p=h.cyl(crank,.26*S,.26*S,.54*S,X,0,.94*S,m.chrome,14);p.rotation.z=Math.PI/2}
  const rods=[];for(const side of [-1,1]){const o=h.cyl(g,.16*S,.16*S,1,0,3,0,m.steel,12);o.userData.motion=true;rods.push({x:side*1.52*S,mesh:o});}
  const wellZ=(arm*.93+1.19*S);h.cyl(g,.51*S,.69*S,.65*S,0,.62,wellZ,m.rust,16);h.cyl(g,.32*S,.32*S,1.11*S,0,1.23*S,wellZ,m.chrome,16);h.cyl(g,.55*S,.55*S,.19*S,0,1.79*S,wellZ,m.gold,16);
  const polished=h.cyl(g,.075*S,.075*S,1,0,4,wellZ,m.chrome,10);polished.userData.motion=true;
  pipe(h,g,m,[[0,1.0*S,wellZ],[-2.8*S,1.0*S,wellZ],[-2.8*S,.6,wellZ+1.7*S],[-4.7*S,.6,wellZ+1.7*S]],.14*S);
  const update=(elapsed)=>{const a=elapsed*.68+index*1.67,ang=.23*Math.cos(a);walk.rotation.x=ang;crank.rotation.x=a;
    const rearZ=-arm*.75,rearY=-.22*S,frontZ=arm*.93+.54*S,frontY=.23*S-1.80*S,rot=(y,z)=>[y*Math.cos(ang)-z*Math.sin(ang),y*Math.sin(ang)+z*Math.cos(ang)];const [ry,rz]=rot(rearY,rearZ),[fy,fz]=rot(frontY,frontZ);
    for(const r of rods){const A=new h.T.Vec(r.x,crankY-.94*S*Math.sin(a),crankZ+.94*S*Math.cos(a)),B=new h.T.Vec(r.x,P+ry,rz),q=B.clone().sub(A);r.mesh.position.copy(A).addScaledVector(q,.5);r.mesh.scale.y=q.length();r.mesh.quaternion.setFromUnitVectors(new h.T.Vec(0,1,0),q.normalize());}
    const A=new h.T.Vec(0,1.79*S,wellZ),B=new h.T.Vec(0,P+fy,fz),d=B.clone().sub(A);polished.position.copy(A).addScaledVector(d,.5);polished.scale.y=d.length();polished.quaternion.setFromUnitVectors(new h.T.Vec(0,1,0),d.normalize());};
  t.stampedeUpdates.push(update);update(0);record(t,'stampede-pumpjack-'+index,'Prairie Petroleum counterweighted horsehead pumpjack '+index,'animated-pumpjack',x,g.position.y,z,11*S,18*S,13.5*S,yaw,{assetTier:'A',animated:true,periodSeconds:TAU/.68});return batch(h.T,g);
}
function storageTank(h,t,m,x,z,r,H,index){const g=zone(h,t,'Crude oil storage tank '+index,x,z),geo=new h.T.Cylinder(r,r,H,36,1,false);h.mesh(g,geo,m.tank,0,H*.5,0);h.cyl(g,r*.70,r,H*.15,0,H+H*.07,0,m.steel,36);h.cyl(g,.55,.55,.35,0,H+H*.15,0,m.rust,16);for(let i=0;i<4;i++)h.cyl(g,r+.075,r+.075,.11,0,.28+i*(H-.6)/3,0,m.steel,36);h.cyl(g,r+.21,r+.30,.28,0,.14,0,m.stone,36);for(const z0 of [-.38,.38])beam(h,g,[r+.21,.34,z0],[r+.21,H+.44,z0],.086,m.steel);for(let y=.57;y<H+.40;y+=.45)beam(h,g,[r+.28,y,-.37],[r+.28,y,.37],.063,m.steel);pipe(h,g,m,[[r,1.15,0],[r+1.2,1.15,0],[r+1.2,.54,2.4],[r+3.2,.54,2.4]],.18);record(t,'stampede-oil-tank-'+index,'Prairie Petroleum riveted crude tank '+index,'oil-storage',x,g.position.y,z,2*r+1.1,2*r+1.0,H*1.15,0,{assetTier:'B'});return batch(h.T,g);}

function pitchedRoof(h,g,m,w,d,y,rise,roof){
  for(const side of [-1,1]){const run=d*.5+.45,o=box(h,g,w+.78,.22,Math.hypot(run,rise)+.16,0,y+rise*.5,side*run*.5,roof,5);o.rotation.x=side*Math.atan2(rise,run);
    box(h,g,w+.76,.25,.17,0,y-.10,side*(d*.5+.29),m.darkWood,4);
    box(h,g,w+.86,.14,.24,0,y-.02,side*(d*.5+.42),m.steel,4);
    for(const x of [-w*.45,w*.45]){const down=h.cyl(g,.075,.075,Math.max(1,y-.6),x,(y+.60)*.5,side*(d*.5+.32),m.steel,8);down.castShadow=false;}
  }
  for(const side of [-1,1]){const X=side*w*.5;mesh(h,g,[X,y,-d*.5,X,y,d*.5,X,y+rise,0],[-d*.5/4,0,d*.5/4,0,0,rise/4],[0,1,2],m.darkWood).material.side=h.T.double;
    for(const z of [-d*.5,d*.5])beam(h,g,[side*(w*.50+.12),y,z],[side*(w*.50+.12),y+rise,0],.19,m.trim,.26);
  }
  box(h,g,w+.82,.23,.20,0,y+rise+.09,0,m.steel,4);
}
function shopWindow(h,g,m,x,y,z,w,H){
  // A deep perimeter and reveal distinguish the amber interior from the
  // wood wall. Three vertical panes and dark weathered mullions cast useful
  // silhouettes across the detailed interior at the racing viewing distance.
  box(h,g,w+.40,H+.35,.25,x,y,z,m.darkWood,4);
  box(h,g,w+.17,H+.15,.08,x,y,z+.13,m.black);
  h.face(g,w-.09,H-.10,x,y,z+.195,m.glass);
  for(const s of [-1,1]){box(h,g,.15,H+.14,.18,x+s*w*.50,y,z+.285,m.trim,4);box(h,g,w+.18,.16,.23,x,y+s*H*.50,z+.295,m.trim,4);}
  for(const i of [-1,1])box(h,g,.09,H-.06,.14,x+i*w*.165,y,z+.258,m.darkWood,4);
  box(h,g,w-.01,.09,.16,x,y+H*.09,z+.264,m.darkWood,4);
  box(h,g,w+.42,.18,.40,x,y-H*.5-.115,z+.22,m.trim,3);
  box(h,g,w+.42,.11,.34,x,y+H*.5+.13,z+.23,m.darkOil,3);
}
function masonryBase(h,g,m,w,d,height=.8,frontOpening=0){
  const y=.43+height*.5,capY=.43+height;
  for(const s of [-1,1]){
    box(h,g,.10,height,d+.05,s*(w*.5+.018),y,0,m.brick,2.4);
    box(h,g,.19,.115,d+.20,s*(w*.5+.03),capY,0,m.stone,3.2);
  }
  box(h,g,w+.045,height,.10,0,y,-d*.5-.018,m.brick,2.4);
  box(h,g,w+.20,.115,.19,0,capY,-d*.5-.03,m.stone,3.2);
  if(frontOpening>0&&frontOpening<w){const width=(w-frontOpening)*.5;
    for(const s of [-1,1]){const x=s*(frontOpening*.5+width*.5);box(h,g,width,height,.10,x,y,d*.5+.018,m.brick,2.4);box(h,g,width,.115,.19,x,capY,d*.5+.03,m.stone,3.2);}
  }
}
function shed(h,t,m,x,z,w,d,kind){const g=zone(h,t,kind,x,z,Math.PI/2),H=5.4,front=d*.5;box(h,g,w,H,d,0,H*.5,0,m.wood,4);pitchedRoof(h,g,m,w,d,H+.12,2.5,m.roof);box(h,g,w+.35,.31,d+.34,0,.16,0,m.stone,4);for(const X of [-w*.29,w*.29])shopWindow(h,g,m,X,2.7,front+.04,w*.31,2.7);box(h,g,2.6,3.9,.26,0,2.06,front+.16,m.redWood);for(const side of [-1,1])beam(h,g,[side*1.2,.4,front+.35],[-side*1.2,3.7,front+.35],.10,m.cream);sign(h,g,'shed-'+kind,'PRAIRIE OIL','FIELD SERVICE',w*.75,2.0,0,H+.60,front+.35,0);record(t,'oil-office',kind,'oilfield-service-shed',x,g.position.y,z,w,d,H+2.65,Math.PI/2);return batch(h.T,g);}
function oilfield(h,t,m){
  const g=zone(h,t,'Prairie Petroleum working field',0,0),batches=[],r=h.rng(1983);g.position.y=t.groundAt?.(-377,209)??-.10;
  surface(h,g,77,211,-377,209,m.dirt,.026);const path=[[-337,150],[-367,150],[-379,195],[-379,285],[-355,302]];lane(h,g,path,7.0,m.dirt,t.groundAt,.10);lane(h,g,[[-412,153],[-396,155],[-379,195]],6.1,m.dirt,t.groundAt,.10);lane(h,g,[[-379,195],[-359,194],[-359,265],[-355,302]],6.5,m.dirt,t.groundAt,.10);
  // Separate graded work aprons and vehicle corridors organize the compact field.
  for(const [x,z,w,d] of [[-377,119,17,27],[-366,175,16,31],[-353,217,22,53],[-396,287,34,48],[-352,290,27,46]])surface(h,g,w,d,x,z,m.asphalt,.058);
  fence(h,g,m,[[-416,101],[-338,101],[-338,317],[-416,317],[-416,101]],(x,z)=>x>-339&&Math.abs(z-150)<8);
  const entry=h.group();g.add(entry);entry.position.set(-338,0,150);entry.rotation.y=Math.PI/2;for(const xx of [-6.5,6.5])box(h,entry,.29,4.1,.29,xx,2.08,0,m.darkOil);box(h,entry,13.5,.31,.28,0,4.0,0,m.steel);sign(h,entry,'prairie-oil-entry','PRAIRIE PETROLEUM','FIELD 7 • AUTHORIZED ACCESS',11.7,2.60,0,4.85,.13,1);
  const roadside=h.group();g.add(roadside);roadside.position.set(-415.5,0,170);roadside.rotation.y=-Math.PI/2;for(const xx of [-5.8,5.8])box(h,roadside,.27,5.25,.27,xx,2.63,0,m.darkOil);sign(h,roadside,'prairie-petroleum-roadside','PRAIRIE PETROLEUM','WORKING TEXAS OILFIELD',13.0,3.8,0,5.8,.14,0);
  for(const [i,[x,z,yaw]] of [[-378,111,0],[-378,125,0],[-366,165,0],[-366,181,0],[-397,287,Math.PI/2],[-397,302,Math.PI/2],[-351,310,Math.PI/2]].entries())pipeRack(h,g,m,x,z,yaw,i);
  for(const [i,[x,z,yaw]] of [[-402,185,0],[-386,208,Math.PI/2],[-352,181,0],[-347,247,Math.PI/2],[-400,266,Math.PI/2]].entries())compressor(h,g,m,x,z,yaw,i);
  for(const [i,[x,z,yaw]] of [[-346,239,0],[-346,256,0],[-389,310,Math.PI/2]].entries())horizontalTank(h,g,m,x,z,yaw,i);
  for(const [i,[x,z,yaw]] of [[-389,116,.20],[-389,127,.26],[-364,204,Math.PI/2],[-366,216,Math.PI/2],[-346,270,Math.PI],[-412,258,Math.PI],[-413,309,0],[-392,272,Math.PI/2],[-360,290,-Math.PI/2]].entries())servicePickup(h,g,m,x,z,yaw,230+i,i%3!==0);
  for(const [i,[x,z]] of [[-403,158],[-390,160],[-406,214],[-369,190],[-356,192],[-358,225],[-363,268],[-342,272],[-404,273],[-390,296],[-349,297],[-385,146]].entries())oilWorker(h,g,m,x,z,i+1);
  pipe(h,g,m,[[-353,.75,202],[-360,.75,205],[-363,.75,227],[-400,.75,227],[-400,.75,237]],.23);pipe(h,g,m,[[-346,.72,218],[-340,.72,225],[-341,.72,239],[-340,.72,256],[-345,.72,258]],.17);pipe(h,g,m,[[-398,.60,166],[-396,.60,153],[-403,.60,143]],.16);
  for(const [x,z] of [[-412,106],[-371,195],[-342,233],[-412,252],[-371,313],[-343,113]]){h.cyl(g,.17,.25,5.8,x,2.9,z,m.darkOil,10);box(h,g,.35,.34,1.6,x,5.76,z+.6,m.oil);box(h,g,.28,.07,1.22,x,5.53,z+.76,m.lamp);}
  for(let i=0;i<42;i++){const x=-413+r()*73,z=106+r()*207;if((x>-362&&z<185)||(x<-402&&z>126&&z<256))continue;h.ell(g,.20+r()*.28,.14+r()*.16,.16+r()*.24,x,.14,z,m.stone,7);}
  record(t,'prairie-oil-yard','Prairie Petroleum compact active roadside oilfield','oilfield-compound',-377,g.position.y,209,81,218,.2,0,{access:path,pipeRacks:7,compressors:5,horizontalTanks:3,serviceVehicles:9,workers:12});
  batches.push(batch(h.T,g),derrick(h,t,m,-394,176,43,1),derrick(h,t,m,-371,247,39,2),pumpjack(h,t,m,-403,134,Math.PI*.34,1,1.17),pumpjack(h,t,m,-405,232,Math.PI*.66,2,1.0),pumpjack(h,t,m,-350,132,Math.PI*.48,3,.93),pumpjack(h,t,m,-408.5,288,Math.PI,4,1.1),storageTank(h,t,m,-354,202,5.65,7.4,1),storageTank(h,t,m,-346,218,5.25,6.9,2),shed(h,t,m,-348,284,18,14,'Prairie petroleum field maintenance'));
  return batches;
}

function waterTower(h,t,m,x,z){const g=zone(h,t,'Texas Prairie water tower',x,z,1.48),H=34.5,r=6.15,R=6.5;
  box(h,g,14.5,.33,14.5,0,.20,0,m.stone,5);const cs=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let j=0;j<7;j++){const y0=j*H/7,y1=(j+1)*H/7,s0=R-(R-3.65)*j/7,s1=R-(R-3.65)*(j+1)/7;for(let i=0;i<4;i++){const a=cs[i],b=cs[(i+1)%4],A=[a[0]*s0,y0+.32,a[1]*s0],B=[a[0]*s1,y1+.32,a[1]*s1],C=[b[0]*s0,y0+.32,b[1]*s0],D=[b[0]*s1,y1+.32,b[1]*s1];beam(h,g,A,B,.39,m.oil);beam(h,g,A,C,.22,m.darkOil);beam(h,g,A,D,.14,m.darkOil);beam(h,g,C,B,.14,m.rust)}}
  h.cyl(g,r+.95,r+.95,.37,0,H,0,m.darkOil,40);h.cyl(g,r,r,9.0,0,H+4.72,0,m.flagTank,44);h.cyl(g,1.0,r+.18,2.35,0,H+10.36,0,m.roof,40);h.cyl(g,.51,.55,.48,0,H+11.89,0,m.gold,20);for(const y of [H+.51,H+3.3,H+6.2,H+9.0])h.cyl(g,r+.06,r+.06,.13,0,y,0,m.steel,42);
  for(let i=0;i<22;i++){const a=i*TAU/22,xx=Math.cos(a)*(r+.87),zz=Math.sin(a)*(r+.87);box(h,g,.08,1.17,.09,xx,H+.71,zz,m.darkOil);const b=(i+1)*TAU/22;beam(h,g,[xx,H+1.29,zz],[Math.cos(b)*(r+.87),H+1.29,Math.sin(b)*(r+.87)],.069,m.steel)}
  for(const dx of [-.40,.40])beam(h,g,[dx,.5,R+.18],[dx,H+1.35,3.95],.082,m.steel);for(let j=0;j<65;j++){const p=j/65,y=.52+p*(H+.60),zz=R+.18+(3.95-R-.18)*p;beam(h,g,[-.37,y,zz],[.37,y,zz],.065,m.steel)}
  pipe(h,g,m,[[0,.7,0],[0,H-.3,0],[1.0,H+1.1,0]],.31);record(t,'prairie-texas-water-tower','Texas-painted Prairie municipal water tower','water-tower',x,g.position.y,z,15,15,H+12.2,1.48,{assetTier:'A',flag:'Texas state flag original painted artwork, oriented toward actual racing approach'});return batch(h.T,g);}

function awning(h,g,m,x,y,z,w,d,style=0){const slope=.22,H=d*slope;for(let i=0;i<Math.ceil(w/1.85);i++){const n=Math.ceil(w/1.85),ww=w/n,xx=x-w*.5+ww*(i+.5),o=box(h,g,ww+.035,.13,d,xx,y-H*.5,z,style?(i%2?m.cream:m.navy):(i%2?m.cream:m.red));o.rotation.x=Math.atan(slope);box(h,g,ww+.032,.49,.12,xx,y-H-.05,z+d*.5,i%2?m.cream:style?m.navy:m.red);}for(const X of [x-w*.47,x+w*.47])box(h,g,.18,y-H,.18,X,(y-H)*.5,z+d*.5,m.darkWood);}
function balconyLamp(h,g,m,x,y,z){
  box(h,g,.21,.50,.15,x,y,z-.40,m.darkOil);
  beam(h,g,[x,y+.13,z-.36],[x,y+.19,z+.36],.10,m.darkOil);
  h.cyl(g,.16,.47,.21,x,y-.02,z+.36,m.darkOil,16);
  h.ell(g,.30,.11,.30,x,y-.17,z+.36,m.lamp,12).castShadow=false;
}
function porch(h,g,m,w,front,height){box(h,g,w+.35,.32,5.6,0,.31,front+2.64,m.lightWood,4);for(const x of [-w*.46,-w*.23,0,w*.23,w*.46]){box(h,g,.26,height-.60,.28,x,height*.5+.13,front+4.7,m.darkWood,4);box(h,g,.41,.33,.42,x,.49,front+4.7,m.trim);beam(h,g,[x,height-.80,front+4.70],[x,height-.21,front+3.30],.13,m.wood);beam(h,g,[x-.66,height-.22,front+4.70],[x,height-.90,front+4.70],.095,m.wood);beam(h,g,[x+.66,height-.22,front+4.70],[x,height-.90,front+4.70],.095,m.wood);}box(h,g,w+.75,.31,5.7,0,height,front+2.60,m.redRoof,5);box(h,g,w+.70,.20,.22,0,height-.21,front+5.33,m.trim);for(let x=-w*.40;x<w*.43;x+=w*.20){balconyLamp(h,g,m,x,height-.55,front+3.84);lightPool(h,g,m.glow,6.3,4.9,x,.482,front+2.47);}}
function crate(h,g,m,x,z,y=.16){box(h,g,1.16,.85,.82,x,y+.42,z,m.wood,2);for(const side of [-1,1]){box(h,g,.10,.86,.84,x+side*.49,y+.42,z,m.darkWood);box(h,g,1.13,.11,.86,x,y+.11+(.62*(side+1)*.5),z,m.darkWood)}}
function parking(h,g,m,x,z,w,d,seed,rows=2){surface(h,g,w,d,x,z,m.asphalt,.043);const r=h.rng(seed);let cars=0;for(const side of (rows===1?[1]:[-1,1])){const X=x+side*(w*.5-3.35);for(let zz=z-d*.5+2.2;zz<z+d*.5-1.7;zz+=3.45){surface(h,g,5.7,.09,X,zz-1.70,m.cream,.071);if(r()<.12)continue;pickup(h,g,m,X+(r()-.5)*.32,zz,side*Math.PI/2+(r()-.5)*.08,seed+cars*17);cars++;}}return cars;}

function publicFrontageLaybys(h,t,g,m){
  if(!t.stampedeProjection)return 0;
  const x=-469,w=6.0,roads=t.stampedeProjection,ground=t.groundAt;
  const safe=(X,Z)=>roads(X,Z).distance>=t.wallOffset+3.8;
  const boards=t.stampedeCommercialInventory||[];
  const boardFree=(X,Z)=>boards.every(board=>Math.hypot(X-board.center[0],Z-board.center[2])>7);
  const grade=(X,Z)=>ground(X,Z)-g.position.y;
  const sections=[[-197,-163],[-154,-139],[-85,-79],[-65,-49],[8,47],[109,123],[130,145]];
  let cars=0;
  for(const [i,[start,end]] of sections.entries()){
    let clear=true;
    for(let z=start;z<=end;z+=2)for(const xx of [x-w/2,x+w/2])if(!safe(xx,z))clear=false;
    if(!clear)continue;
    const poly=[[x,start],[x,end]];
    lane(h,g,poly,w,m.asphalt,ground,.13);
    const entry=i===0?[[-490,-209],[x,-209],[x,start]]:[[-462.5,start-3],[x,start]];
    const exit=i===0?[[x,end],[-466,-158],[-462.5,-155]]:[[x,end],[-462.5,end+3]];
    // The annex entry and exit are built by the planned terrain access road.
    if(i!==0){
      lane(h,g,entry,3.8,m.asphalt,ground,.13);
      lane(h,g,exit,3.8,m.asphalt,ground,.13);
      for(const [kind,points] of [['entry',entry],['exit',exit]])record(t,`commerce-roadside-layby-${i}-${kind}`,'Connected retail parking entrance','access-road',(points[0][0]+points.at(-1)[0])/2,ground(points[0][0],points[0][1]),(points[0][1]+points.at(-1)[1])/2,10,5,.15,0,{polyline:points,width:3.8});
    }
    let occupied=0;
    for(let z=start+2.3;z<end-1.75;z+=3.5){
      if(!boardFree(x,z))continue;
      const car=pickup(h,g,m,x,z,Math.PI/2,670+i*37+occupied*11);
      car.position.y=grade(x,z)+.21;
      occupied++;cars++;
      const slotEnd=z-1.67;
      surface(h,g,w-.35,.105,x,slotEnd,m.cream,grade(x,slotEnd)+.18);
    }
    const edge=x+w*.5+.18;
    for(let z=start+1;z<end;z+=3.3){const y=grade(edge,z);h.cyl(g,.09,.1,.80,edge,y+.53,z,m.wood,10);h.box(g,.21,.12,.23,edge,y+.94,z,m.trim);}
    record(t,i===0?'ranch-annex-parking':'commerce-roadside-layby-'+i,i===0?'Ranch parts annex visitor parking':'Road-facing visitor parking','parking',x,ground(x,(start+end)*.5),(start+end)*.5,w,end-start,2.2,0,{vehicles:occupied,access:'existing paved ranch commerce service lane',mountedAtGround:true});
  }
  return cars;
}
function outerShop(h,t,m,F,index){const g=zone(h,t,F.name,F.x,F.z,Math.PI/2),w=F.w,d=F.d,H=F.h,z=d*.5,r=h.rng(907+index),wall=F.kind==='diner'?m.cream:m.wood;
  if(F.kind==='market'){
    box(h,g,w,.30,d,0,.15,0,m.stone,4);for(const X of [-w*.46,-w*.24,0,w*.24,w*.46])for(const Z of [-d*.45,d*.45]){box(h,g,.34,H-.35,.34,X,H*.5,Z,m.darkWood,4);box(h,g,.51,.30,.51,X,.33,Z,m.stone);beam(h,g,[X,H-1.65,Z],[X,H-.22,Z+(Z>0?-1.2:1.2)],.20,m.wood)}pitchedRoof(h,g,m,w,d,H,3.2,m.redRoof);box(h,g,w*.95,.35,.40,0,H-.33,z-.10,m.trim);sign(h,g,F.id,'COUNTY MARKET','BBQ • PIE • RACE DAY GOODS',w*.86,3.35,0,H+1.25,z+.18,2);
    for(const [i,X] of [-w*.29,0,w*.29].entries()){const W=w*.26;box(h,g,W,.24,8,X,.47,z-5.4,m.lightWood,4);box(h,g,W,.98,1.5,X,.98,z-2.0,m.redWood,4);box(h,g,W+.22,.18,1.75,X,1.54,z-2.0,m.cream);awning(h,g,m,X,5.4,z-1.4,W+.15,6.4,i%2);const a=h.group();g.add(a);a.position.set(X,0,z-1.12);sign(h,a,F.id+'-'+i,['PECAN PIES','COLD DRINKS','BBQ PLATES'][i],['FRESH TODAY','ICE COLD','TEXAS STYLE'][i],W*.81,1.65,0,4.0,.12,i);for(let j=0;j<4;j++)crate(h,g,m,X-W*.35+j*W*.23,z-5.5);for(let j=0;j<6;j++)patron(h,g,m,X-W*.40+j*W*.16,z+.55+r()*1.4,r,0);}
  }else{
    box(h,g,w,H,d,0,H*.5,0,wall,4.3);box(h,g,w+.35,.34,d+.33,0,.18,0,m.stone,4);masonryBase(h,g,m,w,d,.86,F.kind==='diner'?3.1:3.7);
    if(F.kind==='diner'){box(h,g,w+.92,.29,d+.83,0,H+.12,0,m.navy);box(h,g,w+.62,.22,d+.60,0,H+.42,0,m.red);box(h,g,w-.30,.99,d-.40,0,H+.91,0,m.roof,5);box(h,g,w+.13,.24,.19,0,4.17,z+.10,m.red);box(h,g,w+.14,.23,.19,0,.88,z+.10,m.navy);for(let i=0;i<5;i++)shopWindow(h,g,m,-w*.40+i*w*.20,2.75,z+.04,w*.16,2.22);box(h,g,2.6,3.5,.24,0,1.94,z+.30,m.navy);h.face(g,2.1,2.9,0,2.10,z+.47,m.glass);awning(h,g,m,0,4.79,z+2.18,w*.91,4.4,0);sign(h,g,F.id,'LONGHORN LUNCH','BAR-B-Q • BURGERS • PIE',w*.88,3.8,0,H+2.1,z+.22,1);}
    else{pitchedRoof(h,g,m,w,d,H+.12,F.kind==='supply'?3.65:3.0,F.kind==='supply'?m.roof:m.redRoof);for(const side of [-1,1]){box(h,g,.48,H,.40,side*w*.489,H*.5,z+.11,m.darkWood,4);for(let i=0;i<3;i++){const X=side*(w*.10+i*w*.133);shopWindow(h,g,m,X,3.50,z+.03,w*.104,4.24)}}box(h,g,3.4,4.62,.24,0,2.47,z+.18,m.redWood);h.face(g,2.68,3.72,0,2.55,z+.34,m.glass);box(h,g,.13,4.2,.13,0,2.48,z+.38,m.cream);porch(h,g,m,w,z,4.85);sign(h,g,F.id,F.kind==='supply'?'RANCH SUPPLY CO.':'PRAIRIE FEED',F.kind==='supply'?'SADDLES • FEED • WORKWEAR':'GRAIN • FENCING • IMPLEMENTS',w*.79,4.05,0,H+1.84,z+.29,F.kind==='supply'?0:3);for(let i=0;i<8;i++){const X=-w*.44+i*w*.125;crate(h,g,m,X,z+1.28,.50);if(i%2===0)h.cyl(g,.48,.49,.96,X,.96,z+2.28,m.wood,12);}}
    for(let i=0;i<12;i++)patron(h,g,m,-w*.43+i*w*.079,z+3.75+(r()-.5)*.7,r,0);
    for(const side of [-1,1]){
      const end=h.group();g.add(end);end.position.set(side*w*.5,0,0);end.rotation.y=side*Math.PI/2;
      for(const X of [-d*.28,d*.28]){
        shopWindow(h,end,m,X,3.00,.04,4.1,3.7);
        balconyLamp(h,end,m,X,5.45,.23);
        lightPool(h,end,m.glow,5.2,4.8,X,3.36,.43,true);
      }
      // The end elevation is the first side visible on the racing approach.
      for(const xx of [-d*.48,0,d*.48])box(h,end,.27,H-.25,.21,xx,H*.48,.18,m.darkWood,3);
      box(h,end,d+.34,.26,.26,0,H-.4,.16,m.darkWood,3);
      if(F.kind==='supply'||F.kind==='shed'){
        const title=F.kind==='supply'?'RANCH SUPPLY CO.':'PRAIRIE FEED';
        sign(h,end,F.id+'-end-'+side,title,F.kind==='supply'?'FEED • TACK • WORKWEAR':'GRAIN • IMPLEMENTS',d*.73,2.75,0,H*.77,.30,0);
      }else if(F.kind==='diner')sign(h,end,F.id+'-end-'+side,'LONGHORN LUNCH','PIE • BBQ • SODA',d*.78,2.3,0,H*.76,.28,1);
    }
  }
  record(t,F.id,F.name,'country-commercial-building',F.x,g.position.y,F.z,w,d,H+4.1,Math.PI/2,{assetTier:'A',streetFacadeX:F.x+F.d*.5,road:'near public service lane X=-462.5m'});return batch(h.T,g);
}
function commercialDistrict(h,t,m){const g=zone(h,t,'Rear country commerce roads and courts',0,0),batches=[],r=h.rng(1893);g.position.y=t.groundAt?.(-495,0)??-.10;const links=[[-462.5,-148],[-523,-148],[-523,148],[-462.5,148]],branches=[-72,0,103];lane(h,g,links,6.5,m.dirt,t.groundAt,.09);for(const z of branches){const path=[[-462.5,z],[-523,z]];lane(h,g,path,6.0,m.dirt,t.groundAt,.09);record(t,'country-store-drive-'+z,'Country retail drive','access-road',-492.75,g.position.y,z,60.5,6.0,.06,0,{polyline:path,width:6.0});}
  record(t,'country-rear-service','Country retail rear service lane','access-road',-523,g.position.y,0,6.5,296,.06,0,{polyline:links,width:6.5});
  // Road-facing angled parking is close to the public lane, while employee
  // and delivery courts remain behind each shop. Entry mouths remain open.
  let cars=0;for(const [i,[x,z,w,d,rows]] of [[-471.3,-111,8.4,39,1],[-471.3,-26,8.4,32,1],[-471.5,77,8.5,41,1],[-489,124,17,29,2],[-514,-112,8.0,34,1],[-514,-26,8.0,30,1],[-514,74,8.0,36,1]].entries()){const n=parking(h,g,m,x,z,w,d,371+i,rows);cars+=n;record(t,'country-parking-'+i,'Ranch commerce parking court '+(i+1),'parking',x,g.position.y,z,w,d,.08,0,{vehicles:n,access:'near public lane or rear service road'});}
  for(const [x,z] of [[-509,-137],[-509,-90],[-506,-4],[-509,54],[-519,145]]){for(let i=0;i<5;i++)crate(h,g,m,x+(i%3)*1.38,z+Math.floor(i/3)*1.0);}
  for(const [x,z] of [[-474,-137],[-474,-88],[-474,-46],[-474,-7],[-474,53],[-474,101],[-495,109],[-495,141]]){h.cyl(g,.12,.21,5.8,x,2.9,z,m.darkOil,10);box(h,g,.33,.32,1.35,x,5.73,z+.4,m.darkOil);box(h,g,.27,.10,1.12,x,5.46,z+.48,m.lamp)}
  for(const [x,z] of [[-525,-152],[-525,-71],[-525,4],[-525,108],[-525,146]]){h.cyl(g,.13,.21,8.2,x,4.1,z,m.darkWood,9);box(h,g,1.4,.13,.15,x,8.04,z,m.darkWood);h.ell(g,.14,.15,.12,x-.55,8.13,z,m.steel,8);h.ell(g,.14,.15,.12,x+.55,8.13,z,m.steel,8);}
  for(const [i,[x,z]] of [[-508,-80],[-507,8],[-506,105],[-497,141]].entries())servicePickup(h,g,m,x,z,Math.PI*.5,981+i,i%2===0);
  // Ground-level visitor paths provide access from parking to each real porch.
  for(const [x,z,d] of [[-476.8,-112,40],[-477.7,-26,34],[-478.2,76,40]])surface(h,g,1.55,d,x,z,m.stone,.077);
  cars+=publicFrontageLaybys(h,t,g,m);
  batches.push(batch(h.T,g));for(const [i,F] of SHOPS.entries())batches.push(outerShop(h,t,m,F,i));batches.push(tradeShop(h,t,m,ANNEX,1));batches.push(waterTower(h,t,m,-507,-59));return {batches,cars};
}

function tradeShop(h,t,m,F,index){const yaw=F.yaw??-Math.PI/2,g=zone(h,t,F.name,F.x,F.z,yaw),w=F.w,d=F.d,front=d*.5,H=F.height??(index===0?8.45:8.1);
  // Keep the planned outer shell, but expose the depth of a real working bay.
  box(h,g,w,H,d-3.1,0,H*.5,-1.55,m.lightWood,4);
  for(const side of [-1,1])box(h,g,.35,H,3.1,side*(w*.5-.175),H*.5,front-1.55,m.lightWood,4);
  box(h,g,w,H-5.9,.36,0,(H+5.9)*.5,front-.12,m.wood,4);
  box(h,g,w+.36,.41,d+.35,0,.23,0,m.stone,4);masonryBase(h,g,m,w,d,.98);box(h,g,w+.37,.26,d+.32,0,H-.13,0,m.red);pitchedRoof(h,g,m,w,d,H+.13,3.2,index===0?m.roof:m.redRoof);
  const N=index===0?4:3,bayW=w/N;
  for(let i=0;i<N;i++){
    const x=-w*.5+bayW*(i+.5);
    for(const sign of [-1,1])box(h,g,.62,5.85,3.08,x+sign*bayW*.46,2.925,front-1.55,m.wood,3);
    if(i===0){
      box(h,g,bayW*.88,5.72,.12,x,3.00,front-2.96,m.black);
      h.face(g,bayW*.79,4.58,x,2.92,front-2.885,m.glass).castShadow=false;
      box(h,g,bayW*.83,.10,2.9,x,.46,front-1.52,m.steel);
      box(h,g,bayW*.61,.23,.58,x,5.52,front-1.1,m.steel);
      box(h,g,bayW*.57,.08,.36,x,5.36,front-1.04,m.lamp).castShadow=false;
      lightPool(h,g,m.glow,bayW*.85,4.4,x,.525,front-1.45);
      for(let k=0;k<4;k++){
        const tx=x-bayW*.31+k*.85;
        const tyre=h.cyl(g,.49,.49,.30,tx,.95,front-1.70,m.rubber,16);tyre.rotation.z=Math.PI/2;
        h.cyl(g,.32,.32,.33,tx,.95,front-1.7,m.darkOil,14).rotation.z=Math.PI/2;
      }
      box(h,g,2.1,1.45,.86,x+bayW*.25,1.19,front-1.85,m.red);
      for(let yy=.72;yy<1.77;yy+=.29){box(h,g,1.92,.065,.09,x+bayW*.25,yy,front-1.38,m.chrome);}
      crate(h,g,m,x+bayW*.18,front-.85,.50);
      box(h,g,bayW*.72,.82,.28,x,5.25,front+.10,m.steel,3);
      // Visible worn overhead rails and floor safety stripe frame the real bay.
      for(const xx of [x-bayW*.40,x+bayW*.40])box(h,g,.14,.12,2.82,xx,5.35,front-1.4,m.darkOil,3);
      box(h,g,bayW*.78,.030,.095,x,.53,front-.04,m.gold);
    }else if(i<N-1){
      box(h,g,bayW*.72,5.7,.29,x,3.0,front+.08,m.darkOil,3);box(h,g,bayW*.68,5.44,.34,x,3.0,front+.13,m.steel,3);
      for(let yy=.51;yy<5.55;yy+=.51)box(h,g,bayW*.69,.095,.08,x,yy,front+.34,m.darkOil);
    }else{
      box(h,g,bayW,5.95,.29,x,2.975,front-.10,m.lightWood,4);
      shopWindow(h,g,m,x-.91,3.52,front+.06,bayW*.38,3.82);box(h,g,2.3,3.6,.19,x+2.3,1.95,front+.20,m.redWood);h.face(g,1.8,2.72,x+2.3,2.15,front+.37,m.glass);
    }
    for(const xx of [-bayW*.36,bayW*.36]){box(h,g,.18,5.82,.18,x+xx,3.0,front+.37,m.navy);h.cyl(g,.13,.15,1.35,x+xx,0.76,front+.85,m.gold,10);box(h,g,.40,1.12,.25,x+xx,1.02,front+.29,m.brick,2);}
    balconyLamp(h,g,m,x,6.14,front+.49);
    lightPool(h,g,m.glow,bayW*.85,4.25,x,.095,front+1.75);
  }
  sign(h,g,F.id,F.title,F.sub,w*.88,4.1,0,H+1.9,front+.20,index===0?1:2);
  for(const s of [-1,1]){const end=h.group();g.add(end);end.position.x=s*w*.5;end.rotation.y=s*Math.PI/2;
    for(const x of [-d*.29,d*.29]){shopWindow(h,end,m,x,3.2,.04,4.0,3.6);balconyLamp(h,end,m,x,5.70,.24);}
    sign(h,end,F.id+'-end-'+s,F.title,F.sub,d*.86,2.5,0,H*.81,.26,index===0?1:2);
  }
  for(const X of [-w*.28,w*.29]){box(h,g,4.2,.80,6.3,X,H+.60,-d*.21,m.darkOil,3);box(h,g,4.40,.13,6.50,X,H+1.08,-d*.21,m.steel);}
  record(t,F.id,F.name,'oil-service-trade-building',F.x,g.position.y,F.z,w,d,H+4,yaw,{assetTier:'A',roadFacadeX:F.x+Math.sin(yaw)*F.d*.5,serviceLane:F.serviceLane??'X−415 frontage yard'});return batch(h.T,g);
}
function returnServiceStop(h,t,m){const F={id:'mesa-return-service',name:'Mesa Motor & Field Service',title:'MESA MOTOR SERVICE',sub:'OILFIELD HAULERS • TIRES',x:-483.5,z:291,w:34,d:16,yaw:Math.PI/2,serviceLane:'County road diagonal X−495/Z270'};
  const g=zone(h,t,'Mesa service station frontage and fleet court',0,0);g.position.y=t.groundAt?.(-472,291)??-.10;
  const path=[[-495.2,270],[-472.5,270],[-472.5,307]];lane(h,g,path,5.25,m.asphalt,t.groundAt,.10);
  surface(h,g,14,33,-469.0,291,m.asphalt,.071);let cars=0;for(let i=0;i<8;i++){const Z=278.5+i*3.55;surface(h,g,6.3,.09,-465.8,Z-1.67,m.cream,.103);servicePickup(h,g,m,-465.8,Z,Math.PI/2,540+i,i%3!==0);cars++;}
  for(let j=0;j<4;j++){
 const x=-466,z=260+3.7*j,lot=zone(h,t,'Oil service arrival apron '+j,x,z);
 lot.position.y=Math.max(1.0,t.groundAt(x,z));
 box(h,lot,10,5,3.71,0,-2.52,0,m.stone);
 surface(h,lot,10,3.7,0,0,m.asphalt,.04);servicePickup(h,lot,m,0,0,1.27,212+j,j%2===0)
 }
 const crewRand=h.rng(19513);for(let i=0;i<13;i++)patron(h,g,m,-464-crewRand()*2.2,276+crewRand()*28,crewRand,1.2);
  for(let z of [311,315,319,323]){
    const row=zone(h,t,'Mesa field dispatch '+z,-471,z);row.position.y=t.groundAt(-471,z);
    surface(h,row,12,4,0,0,m.asphalt,.04);servicePickup(h,row,m,0,0,Math.PI*.51,241+z,true)
  }
  for(const [x,z] of [[-474,276],[-474,307],[-469,309]]){h.cyl(g,.16,.22,5.7,x,2.85,z,m.darkOil,9);box(h,g,.38,.22,1.11,x,5.63,z+.37,m.oil);box(h,g,.30,.09,.91,x,5.47,z+.44,m.lamp);}
  for(const z of [280,300]){const a=h.group();g.add(a);a.position.set(-478.8,0,z);box(h,a,2.3,.29,2.8,0,.22,0,m.stone);box(h,a,1.58,1.45,.78,0,.94,0,m.red);box(h,a,1.33,.43,.81,0,1.60,0,m.cream);box(h,a,.51,.36,.15,0,1.60,.46,m.darkOil);h.cyl(a,.084,.084,1.0,.80,1.13,0,m.rubber,8);}
  record(t,'mesa-service-approach','Mesa paved road connection and vehicle forecourt','parking',-470,g.position.y,289,14,35,.1,0,{vehicles:cars,polyline:path,width:5.25});return {cars,batches:[batch(h.T,g),tradeShop(h,t,m,F,0)]};
}
function tradeDistrict(h,t,m){const g=zone(h,t,'Texas Oil Service and Pipe Supply compound',0,0),r=h.rng(9271),batches=[];g.position.y=t.groundAt?.(-379,-287)??-.10;
  surface(h,g,76,99,-378,-287,m.dirt,.026);const frontage=[[-415,-334],[-415,-240],[-346,-240],[-346,-265],[-357,-284]];for(const [i,path] of [frontage,[[-415,-330],[-364,-330],[-357,-284]]].entries()){lane(h,g,path,6.0,m.asphalt,t.groundAt,.10);record(t,'oil-trade-lane-'+i,'Paved oil service access yard','access-road',-383,g.position.y,-287,71,90,.06,0,{polyline:path,width:6});}
  for(const [x,z,w,d] of [[-408,-303,10.4,43],[-408,-253,10.4,31],[-364,-286,28,69]])surface(h,g,w,d,x,z,m.asphalt,.057);
  for(const [i,[x,z,yaw]] of [[-408,-318,Math.PI/2],[-408,-307,Math.PI/2],[-408,-295,Math.PI/2],[-408,-264,Math.PI/2],[-408,-252,Math.PI/2],[-408,-241,Math.PI/2],[-365,-320,Math.PI],[-365,-307,Math.PI],[-351,-265,0],[-351,-250,0]].entries())servicePickup(h,g,m,x,z,yaw,720+i,i%3!==0);
  for(const [i,[x,z,yaw]] of [[-369,-300,0],[-369,-286,0],[-369,-270,0],[-355,-303,0],[-355,-289,0]].entries())pipeRack(h,g,m,x,z,yaw,i);
  for(const [i,[x,z,yaw]] of [[-354,-320,Math.PI/2],[-363,-252,0],[-354,-274,0]].entries())compressor(h,g,m,x,z,yaw,i);
  horizontalTank(h,g,m,-346,-314,0,1);horizontalTank(h,g,m,-346,-295,0,2);
  for(const [i,[x,z]] of [[-404,-309],[-405,-286],[-404,-248],[-362,-310],[-367,-279],[-351,-257],[-359,-244],[-344,-328]].entries())oilWorker(h,g,m,x,z,i+11);
  // Paved courts and tool storage are connected from the county's infield
  // lane on its eastern side, with short, visible western frontage fence.
  fence(h,g,m,[[-418,-338],[-340,-338],[-340,-235],[-418,-235],[-418,-338]],(x,z)=>x>-345&&Math.abs(z+240)<8);
  for(const [x,z] of [[-416,-333],[-416,-277],[-416,-236],[-341,-331],[-341,-267]]){h.cyl(g,.15,.24,6.4,x,3.2,z,m.darkOil,10);box(h,g,.30,.31,1.45,x,6.28,z+.4,m.darkOil);box(h,g,.24,.09,1.1,x,6.03,z+.56,m.lamp);}
  record(t,'texas-oil-trade-yard','Texas oil service and valve / pipe distribution yard','oil-service-compound',-379,g.position.y,-287,78,103,.3,0,{access:frontage,serviceVehicles:10,pipeRacks:5,compressors:3});
  batches.push(batch(h.T,g));for(const [i,F] of TRADE.entries())batches.push(tradeShop(h,t,m,F,i));return batches;
}

export function buildStampedeIndustry(T,t){
  const h=createHelpers(T),m=materials(h);t.stampedeObjects??=[];t.stampedeUpdates??=[];
  const industrial=oilfield(h,t,m),retail=commercialDistrict(h,t,m),trade=tradeDistrict(h,t,m),returnStop=returnServiceStop(h,t,m);t.stampedeIndustry={derricks:2,pumpjacks:4,oilTanks:2,waterTowers:1,countryBuildings:4,oilServicesBuildings:4,countryParkedVehicles:retail.cars+returnStop.cars,groundAt:'site grade',batches:[...industrial,...retail.batches,...trade,...returnStop.batches]};t.stampedeIndustryAtlas=m.crowdAtlas;
}

// Exact workshop asset entry. All meshes are the production builders above;
// only their world site translation is removed for the inspection light rig.
export function buildStampedeIndustryProof(T,key){const h=createHelpers(T),m=materials(h),t={group:h.group(),stampedeObjects:[],stampedeUpdates:[]};if(key==='derrick')derrick(h,t,m,0,0,43,1);else if(key==='pumpjack')pumpjack(h,t,m,0,0,0,1,1.17);else if(key==='water-tower')waterTower(h,t,m,0,0);else if(key==='tank')storageTank(h,t,m,0,0,5.65,7.4,1);else if(key==='working-field'){oilfield(h,t,m);t.group.position.set(377,0,-209);}else if(key==='oil-service-yard'){tradeDistrict(h,t,m);t.group.position.set(379,0,287);}else if(TRADE.some(o=>o.id===key)){const F=TRADE.find(o=>o.id===key);tradeShop(h,t,m,{...F,x:0,z:0},TRADE.indexOf(F));t.group.rotation.y=Math.PI;}else {const F=SHOPS.find(o=>o.id===key);outerShop(h,t,m,{...F,x:0,z:0},SHOPS.indexOf(F));}for(const update of t.stampedeUpdates)update(2.0);t.group.userData.update=time=>{for(const update of t.stampedeUpdates)update(time);};return t.group;}
