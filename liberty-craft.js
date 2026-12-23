import {Manhattan} from './manhattan.js';
import {navy,windows,crown,floodlight} from './liberty-night.js';
import {createHelpers} from './moonshine-assets/helper.mjs';
// Port Liberty Circuit, an exaggerated retro New Jersey city waterfront.
// Original shaped sculpture, ships, cranes, bridge and city architecture.
import {batch,sweep,bezier4,chamferBox,roundBox,glazing,facade,factoryWindow,lamp,urbanVerge} from './liberty-forms.mjs';

function materials(T,h){
  const copper=h.tex('liberty-weathered-bronze',512,512,(c,w,hh)=>{
    const grad=c.createLinearGradient(0,0,w,hh);
    grad.addColorStop(0,'#4b7770');grad.addColorStop(.29,'#8eb0a3');grad.addColorStop(.63,'#5d9690');grad.addColorStop(1,'#b9c1ab');
    c.fillStyle=grad;c.fillRect(0,0,w,hh);const random=h.rng(9719);
    for(let i=0;i<950;i++){
      const x=random()*w,y=random()*hh,r=5+random()*32;
      const col=c.createRadialGradient(x,y,0,x,y,r);col.addColorStop(0,i%3?'#366c6735':'#ced9b954');col.addColorStop(1,'#6d9b8b00');c.fillStyle=col;c.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<700;i++){c.fillStyle=i%2?'#dce3c246':'#213d3b1e';c.fillRect(random()*w,random()*hh,.7+random()*2.2,.8+random()*3.2);}
  });
  const corrugated=h.tex('liberty-corrugated-steel',512,256,(c,w,hh)=>{
    c.fillStyle='#d6d8d7';c.fillRect(0,0,w,hh);
    for(let x=0;x<w;x+=24){
      const grad=c.createLinearGradient(x,0,x+24,0);grad.addColorStop(0,'#a3acaf');grad.addColorStop(.25,'#e6e0d4');grad.addColorStop(.56,'#d0d1cd');grad.addColorStop(.76,'#979e9b');grad.addColorStop(1,'#c5c7bb');
      c.fillStyle=grad;c.fillRect(x,0,24,hh);
    }
    c.fillStyle='#53585d';c.fillRect(0,6,w,4);c.fillRect(0,hh-10,w,4);const r=h.rng(1890);
    for(let i=0;i<90;i++){c.fillStyle=i%3?'#5f3c3033':'#eff2d52b';c.fillRect(r()*w,r()*hh,.8+r()*4,1+r()*16);}
  });
  const map=h.tex('liberty-harbor-water',768,768,(c,w,hh)=>{
    const rand=h.rng(3390);c.fillStyle='#3b839b';c.fillRect(0,0,w,hh);
    for(let i=0;i<2300;i++){
      const x=rand()*w,y=rand()*hh,a=6+rand()*82,b=.65+rand()*2.1;
      c.fillStyle=['#c0e9e88a','#729cbb55','#e3f5e16e','#2d647c8f','#91d9df50'][i%5];
      c.beginPath();c.ellipse(x,y,a,b,(rand()-.5)*.2,0,Math.PI*2);c.fill();
    }
  });
  map.wrapS=map.wrapT=T.repeat;map.repeat.set(5,3);map.anisotropy=8;
  const bronze=h.mat(0xd1e3cc,'paint',{map:copper,emissiveMap:copper,emissive:0x72ffce,emissiveIntensity:.96});
  const water=new T.Phong({color:0xabcbdc,map,shininess:68,specular:0xb8e4ee,side:T.double,depthWrite:true});
  const limestone=h.tex('liberty-quarried-stone',512,512,(c,w,hh)=>{
    const r=h.rng(5139);c.fillStyle='#8d8173';c.fillRect(0,0,w,hh);
    for(let y=0,row=0;y<hh;y+=64,row++)for(let x=-(row%2)*64;x<w;x+=128){
      const v=161+Math.floor(r()*36);c.fillStyle=`rgb(${v+16},${v+7},${v-7})`;c.fillRect(x+2,y+2,124,60);
      c.fillStyle='#f7ecce68';c.fillRect(x+3,y+3,122,2);c.fillRect(x+3,y+3,2,57);c.fillStyle='#5d544b65';c.fillRect(x+3,y+59,121,2);
      for(let k=0;k<42;k++){const a=x+4+r()*116,b=y+5+r()*52;c.fillStyle=k%2?'#786b5d2e':'#f4eee83a';c.fillRect(a,b,.9+r()*3,.5+r()*1.8);}
    }
  });
  limestone.wrapS=limestone.wrapT=T.repeat;limestone.repeat.set(2,3);
  return {bronze,bronzeDark:h.mat(0x416e64,'metal'),bronzeLight:h.mat(0xa8c2ae,'paint',{map:copper}),
    copperGold:h.mat(0xe3b542,'chrome'),stone:h.mat(0xefdfce,'paint',{map:limestone}),ivory:h.mat(0xf0dfb9,'stone'),
    slate:h.mat(0x667b86,'metal'),dark:h.mat(0x243d4c,'metal'),gray:h.mat(0x8b9ba1,'metal'),
    steel:h.mat(0x697782,'metal'),concrete:h.mat(0xb7aea1,'concrete'),deck:h.mat(0xa99c7c,'wood'),
    red:h.mat(0xb64132,'metal'),orange:h.mat(0xda802b,'metal'),blue:h.mat(0x3476a3,'metal'),yellow:h.mat(0xe4b43a,'metal'),
    glass:h.mat(0xa3bfc9,'glass',{emissive:0xffb457,emissiveIntensity:.84}),brick:h.mat(0xab7055,'brick'),paintSteel:corrugated,containerMaterials:new Map(),
    water,waterMap:map,foam:h.mat(0xfaf5e7,'paint'),light:h.mat(0xffeed7,'paint',{emissive:0xff9626,emissiveIntensity:1.1})};
}

// A closed organic garment with sculpted diagonal pleats and creases.
// Ring profiles are [height, width radius, depth radius, x shift, z shift].
function drape(T,h,g,rings,mat,phase=0,amount=.16){
  const p=[],uv=[],idx=[],N=40;
  // Interpolate the cross sections into a smooth surface. The sculpt can
  // retain asymmetry without the sharp silhouette joins of sparse lofts.
  const smooth=[];
  for(let i=0;i<rings.length-1;i++){
    const a=rings[Math.max(0,i-1)],b=rings[i],c=rings[i+1],d=rings[Math.min(rings.length-1,i+2)];
    const count=Math.max(2,Math.ceil((c[0]-b[0])/.64));
    for(let k=0;k<count;k++){
      const t=k/count,t2=t*t,t3=t*t*t;
      const profile=b.map((v,j)=>{
        if(j===0)return b[0]+(c[0]-b[0])*t;
        const value=.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(-a[j]+3*b[j]-3*c[j]+d[j])*t3);
        return j<3?Math.max(.018,value):value;
      });
      smooth.push(profile);
    }
  }
  smooth.push(rings.at(-1));
  rings=smooth;
  for(let j=0;j<rings.length;j++){
    const [y,rx,rz,x,z]=rings[j];
    for(let i=0;i<=N;i++){
      const a=i*Math.PI*2/N,fold=1+amount*(Math.cos(a*9+y*.115+phase)*.62+Math.sin(a*6-y*.145)*.38);
      const rim= j===0?Math.sin(a*3.0)*.22:0;
      p.push(x+Math.cos(a)*rx*fold,y+rim,z+Math.sin(a)*rz*fold);uv.push(i/N,(y-rings[0][0])/Math.max(1,rings.at(-1)[0]-rings[0][0]));
      if(i&&j){const k=j*(N+1)+i;idx.push(k-N-2,k-1,k,k-N-2,k,k-N-1);}
    }
  }
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(p,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  return h.mesh(g,geo,mat);
}

// Thick tapered ray. The visible front and side faces have separate normals.
function ray(T,h,g,a,b,c,thickness,mat){
  const xyz=[],uv=[],ix=[];
  function triangle(p,q,r){const k=xyz.length/3;xyz.push(...p,...q,...r);uv.push(0,0,.5,1,1,0);ix.push(k,k+1,k+2);}
  const d=a.map((v,i)=>i===2?v-thickness:v),e=b.map((v,i)=>i===2?v-thickness:v),f=c.map((v,i)=>i===2?v-thickness:v);
  triangle(a,b,c);triangle(f,e,d);for(const [r,s,t,u] of [[a,d,e,b],[b,e,f,c],[c,f,d,a]]){triangle(r,s,t);triangle(r,t,u);}
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(xyz,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return h.mesh(g,geo,mat);
}

function statue(kit,m){
  const {T,h}=kit,g=h.group();
  h.box(g,46,.75,44,0,.37,0,m.concrete);
  for(let j=0;j<4;j++)h.box(g,35-j*1.8,.47,34-j*1.8,0,1.00+j*.47,0,m.ivory);
  chamferBox(T,h,g,23,9.4,21,0,7.2,0,2.1,m.stone);
  h.box(g,25.4,1.18,23.5,0,12.5,0,m.ivory);
  for(const x of [-9.5,9.5]){h.box(g,1.24,8.7,1.15,x,7.15,10.80,m.ivory);h.box(g,1.54,.56,1.4,x,11.35,10.85,m.ivory);}
  h.sign(g,'LADY LIBERTY',15.6,3.2,0,7.2,10.97,{bg:'#324e55',fg:'#f3e7cf',sub:'THE TORCH OF SPEED',trim:'#cbc59c'});
  h.cyl(g,9.8,11.3,1.1,0,13.8,0,m.bronzeDark,20);
  // The dress has shifting, asymmetrical shoulder/hip centers and sculpted
  // pleats, narrowing at the waist and expanding at the shoulder mantle.
  drape(T,h,g,[[14.3,9.3,6.4,-.35,0],[16.5,9,6.5,-.3,0],[20,7.65,5.75,.15,.15],[25,6.75,4.9,.65,.15],[30,5.4,4.15,1.15,.2],[34,5.65,3.95,.9,.15],[36.5,6.5,4.9,.15,.30],[38.4,6.85,4.8,-.15,.3],[40.1,5.7,3.55,-.35,-.05],[41,3.2,2.6,-.6,-.2],[41.95,2.1,2.1,-.4,0]],m.bronze,.72,.21);
  h.cyl(g,2.05,2.35,4.1,-.4,42,0,m.bronze,24);
  // Head sculpt: broad brow, tapered jaw, lips, nose and cheek planes.
  drape(T,h,g,[[43.4,2.05,2.13,-.4,.45],[44.5,2.92,2.53,-.42,.47],[46.5,3.63,2.88,-.5,.40],[48.7,3.88,2.94,-.5,.32],[50.4,3.48,2.77,-.52,.04],[51.7,2.66,2.4,-.5,0],[52.0,.6,.48,-.5,0]],m.bronze,.10,.022);
  for(const x of [-1,1]){
    h.ell(g,.58,1.08,.61,-.4+x*3.66,46.75,.24,m.bronze,12);
    h.ell(g,1.08,.21,.24,-.52+x*1.53,48.0,3.01,m.bronzeDark,16);
    h.ell(g,.95,.16,.28,-.52+x*1.53,48.12,3.08,m.bronze,15);
    h.ell(g,1.15,.25,.35,-.52+x*1.58,48.53,2.89,m.bronzeLight,15);
    h.ell(g,1.24,.63,.28,-.52+x*1.6,46.45,2.86,m.bronze,16);
  }
  h.ell(g,.51,1.04,.60,-.51,47.43,3.01,m.bronze,20);
  h.ell(g,.63,.35,.53,-.51,46.73,3.26,m.bronzeLight,20);
  h.ell(g,.91,.092,.25,-.5,45.63,2.99,m.bronzeDark,16);
  h.ell(g,.88,.16,.29,-.5,45.81,2.96,m.bronze,16);
  for(let k=0;k<9;k++){
    const a=Math.PI*(k/8+.04);
    const x=-.5+Math.cos(a)*3.6;
    h.ell(g,.72,1.21,.64,x,49.7-Math.sin(a)*.15,-1.65-Math.sin(a)*.55,m.bronzeDark,14);
  }
  const crownBand=h.cyl(g,4.3,4,1.38,-.5,51.07,0,m.bronzeDark,25);
  h.cyl(g,4.45,4.45,.45,-.5,51.77,0,m.bronzeLight,25);
  for(let i=0;i<7;i++){
    const a=Math.PI*(i+.40)/6.8,y=51.7+Math.sin(a)*2.65,x=-.5+Math.cos(a)*4.0;
    const dir=[Math.cos(a),Math.sin(a)],tip=[x+dir[0]*7.4,y+dir[1]*7.8,1.1];
    ray(T,h,g,[x-dir[1]*1.04,y+dir[0]*1.04,1.7],tip,[x+dir[1]*1.04,y-dir[0]*1.04,1.7],1.15,m.bronzeLight);
  }
  // One arm holds the law tablet and the other projects a real, raised torch.
  // One continuous tapered arm merges in the robe's shoulder and narrows
  // correctly through elbow and wrist, rather than a separate ball joint.
  sweep(T,h,g,bezier4([-4.3,37.1,.05],[-9.7,41,.28],[-12.8,49,.3],[-13.8,55.5,.6],28),t=>2.86-.97*t+.22*Math.sin(t*Math.PI),m.bronze,24);
  h.ell(g,2.12,2.8,1.97,-13.8,56.2,.6,m.bronzeLight,20);
  for(let i=0;i<4;i++)h.ell(g,.43,1.04,.52,-15.1+i*.85,57.0,1.72,m.bronze,10);
  h.cyl(g,1.84,1.1,5.6,-13.7,59.1,.67,m.bronzeDark,16);
  h.cyl(g,3.1,1.8,2.6,-13.7,62.0,.67,m.bronzeLight,20);
  h.cyl(g,3.3,3.2,.65,-13.7,63.6,.67,m.copperGold,24);
  // A flame profile with a tilted, non-spherical silhouette and sculpted tongues.
  const flameOuter=h.mat(0xe9a12b,'paint',{emissive:0xb76909,emissiveIntensity:.19}),flameGlow=h.mat(0xfad260,'paint',{emissive:0xe4a139,emissiveIntensity:.31});
  drape(T,h,g,[[63.9,2.74,2.2,-13.7,.67],[65.1,2.57,2.05,-13.9,.7],[67.6,1.87,1.34,-13.3,.9],[70.5,1.1,.90,-12.6,.7],[73.2,.08,.08,-13.0,.65]],flameOuter,.67,.11);
  drape(T,h,g,[[64.0,1.22,1.1,-15.1,1.38],[65.6,1.46,1.20,-15.05,1.62],[67.6,.83,.72,-15.6,1.64],[69.2,.07,.06,-16.1,1.55]],flameGlow,2.15,.11);
  drape(T,h,g,[[64.0,1.18,.94,-12.19,1.67],[65.2,1.35,1.0,-11.8,1.66],[67.15,.76,.65,-11.35,1.60],[68.5,.06,.06,-10.75,1.5]],flameGlow,.21,.08);
  h.ell(g,1.38,2.70,1.56,5.4,36.6,1.45,m.bronze,17).rotation.z=.45;
  sweep(T,h,g,bezier4([5.3,37,1],[8.9,34.5,.8],[9.7,29.4,3.6],[5.6,27.1,5.5],15),1.7,m.bronze,14);
  const tablet=h.group();tablet.position.set(5.05,31.5,4.05);tablet.rotation.z=-.17;
  roundBox(T,h,tablet,8.1,12.5,2.2,0,0,0,.65,m.bronzeDark);
  chamferBox(T,h,tablet,7.25,11.55,.35,0,0,1.17,.45,m.bronzeLight);
  h.sign(tablet,'1776',5.04,2.2,0,2,1.45,{bg:'#729d8f',fg:'#365d55',sub:'LIBERTY',trim:'#517c75'});
  g.add(tablet);
  for(let i=0;i<4;i++)h.ell(g,1.17,.43,.5,3.5+i*.86,26.75,5.36,m.bronze,11);
  for(const x of [-17.5,17.5])for(const z of [-17.5,17.5])lamp(h,g,x,z,6,m.dark,m.light);
  kit.mount('Lady Liberty torch plaza',.087,-1,58,32.8,batch(T,h,g),{lookback:175});
}

// True tapered bow/stern and hollow-looking upper hull, constructed from
// cross sections along the ship's longitudinal (local X) axis.
function hull(T,h,g,length,width,y,lower,upper,deck,high=6){
  const sections=[[-.50,.09],[-.46,.43],[-.35,.89],[-.13,1],[.26,1],[.39,.83],[.50,.035]];
  const profile=[[-.5,.06],[-.24,.68],[.29,.93],[1,1]];
  for(let j=0;j<profile.length-1;j++){
    const p=[],uv=[],ix=[];
    for(let i=0;i<sections.length;i++)for(const s of [-1,1])for(const k of [j,j+1]){
      const [frac,wide]=sections[i],[yy,shape]=profile[k];p.push(frac*length,y+yy*high,shape*wide*width*.5*s);uv.push((frac+.5)*4,k/(profile.length-1));
    }
    for(let i=0;i<sections.length-1;i++)for(let s=0;s<2;s++){
      const a=i*4+s*2,b=a+4;const inds=s===0?[a,a+1,b,b,a+1,b+1]:[a,b,a+1,b,b+1,a+1];ix.push(...inds);
    }
    const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(p,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();h.mesh(g,geo,j===0?lower:upper);
  }
  const p=[],uv=[],ix=[];
  for(let i=0;i<sections.length;i++){
    const [ff,wide]=sections[i];p.push(ff*length,y+high,-wide*width*.5,ff*length,y+high,wide*width*.5);uv.push(ff+.5,0,ff+.5,1);
    if(i){const k=i*2;ix.push(k-2,k-1,k,k,k-1,k+1);}
  }
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(p,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();h.mesh(g,geo,deck);
  const top=y+high;
  for(const s of [-1,1]){
    const points=sections.map(([ff,wide])=>[ff*length,top+.64,s*wide*width*.48]);
    sweep(T,h,g,points,.105,upper,8);
    for(let i=0;i<sections.length-1;i++){
      const [a,wa]=sections[i],[b,wb]=sections[i+1];const n=Math.max(1,Math.ceil((b-a)*length/4));
      for(let j=0;j<n;j++){
        const u=j/n,x=(a+(b-a)*u)*length,z=s*(wa+(wb-wa)*u)*width*.48;
        h.beam(g,[x,top,z],[x,top+.64,z],.08,upper,6);
      }
    }
  }
  return top;
}

function battleship(kit,m){
  const {T,h}=kit,g=h.group();
  
  m={...m};for(const key of ['gray','slate','steel','deck','dark']){const b=m[key]=m[key].clone();b.emissive.setHex(({gray:0x536d88,slate:0x385879,steel:0x34486c,deck:0x67523e,dark:0x16283f})[key]);b.emissiveIntensity=.76;b.side=T.double}const hullPlate=m.slate.clone();floodlight(hullPlate);const ship=h.group();const y=hull(T,h,ship,88,16,2.1,m.red,hullPlate,m.deck,5.4);
  for(const x of [-30,-19,27]){
    h.cyl(ship,3.6,3.6,.9,x,y+.39,0,m.gray,24);
    chamferBox(T,h,ship,5.8,3.0,7,x,y+2.3,0,.9,m.slate);
    for(const z of [-1.6,0,1.6]){
      const direction=x<0?-1:1;
      h.beam(ship,[x+direction*2.2,y+2.8,z],[x+direction*8.6,y+3.54,z],.41,m.dark,14);
      h.beam(ship,[x+direction*8.3,y+3.54,z],[x+direction*8.68,y+3.57,z],.51,m.silver||m.gray,12);
    }
  }
  h.box(ship,20,5.9,12,-.5,y+3.2,0,m.gray);
  h.box(ship,13,6.7,9,1.5,y+9,0,m.slate);
  h.box(ship,8,4.9,7,5,y+14.8,0,m.gray);
  for(const x of [-4,2.3,8]){
    factoryWindow(h,ship,3.15,1.6,x,y+5.02,6.03,m.dark,m.glass);
    factoryWindow(h,ship,3.15,1.6,x,y+12.13,4.52,m.gray,m.glass);
  }
  for(const x of [-6.5,0]){
    h.cyl(ship,2,2.8,9.4,x,y+9.5,0,m.slate,18);
    h.cyl(ship,2.22,2.22,1.05,x,y+14.2,0,m.dark,18);
  }
  h.beam(ship,[5,y+17,0],[5,y+29,0],.43,m.slate,12);
  h.beam(ship,[.25,y+24,0],[9.4,y+24,0],.22,m.gray,10);
  h.beam(ship,[5,y+22,-5.3],[5,y+22,5.3],.18,m.gray,9);
  for(const x of [-.1,10.8])for(const s of [-1,1])h.ell(ship,4.8,1.0,1.6,x,y+1.8,s*5.12,m.ivory,18);
  navy(T,h,ship,m,y);
  ship.position.z=-4;g.add(ship);
  // Docked ship stairs and piers with actual bollards and landing slab.
  const rail=new T.Basic({color:0xffd586});
  for(let i=0;i<24;i++){
    const u=i/23,Y=7.41-5.88*u,Z=3.83+9.58*u;
    h.box(g,2.12,.24,.49,12,Y,Z,m.steel);
    if(i%3===0)for(const x of [11,13])h.cyl(g,.05,.05,1.05,x,Y+.54,Z,m.gray,8)
  }
  for(const x of [11,13]){
    h.beam(g,[x,8.45,3.83],[x,2.56,13.41],.066,rail,8);
    h.beam(g,[x,7.28,3.83],[x,1.4,13.41],.17,m.dark,8)
  }
  h.box(g,3,.36,3.4,12,1.39,13.82,m.concrete);
  kit.mount('Port Liberty battleship museum and pier',.206,1,103,62,batch(T,h,g),{lookback:161});
}

function container(h,m,w,hh,d,x,y,z,color,label){
  const g=h.group();
  if(!m.containerMaterials.has(color))m.containerMaterials.set(color,h.mat(color,'paint',{map:m.paintSteel}));
  const metal=m.containerMaterials.get(color);
  h.box(g,w,hh,d,0,0,0,metal);
  for(const X of [-w/2+.14,w/2-.14])for(const Y of [-hh/2+.10,hh/2-.10])h.box(g,.24,.18,d+.13,X,Y,0,m.dark);
  for(const Z of [-d/2+.12,d/2-.12])for(const X of [-w/2+.13,w/2-.13])h.box(g,.17,hh,.18,X,0,Z,m.gray);
  if(label)h.sign(g,label,w*.73,hh*.43,0,0,d/2+.06,{bg:color===0xc34f3b?'#9d362b':'#28546e',fg:'#efe6d3',trim:'#b9a88c'});
  g.position.set(x,y,z);return g;
}

function cargoPort(kit,m){
  const {T,h}=kit,g=h.group();
  const ship=h.group(),top=hull(T,h,ship,92,20,2.1,m.red,m.blue,m.deck,6.2);
  const paint=[0xe64228,0x1056ca,0xffb823,0x00a68e,0xef7121];
  for(let i=0;i<6;i++)for(let z=0;z<3;z++)for(let row=0;row<1+(i+z)%2;row++){
    const c=container(h,m,10.1,3.2,5.0,-25.5+i*10.2,top+1.6+row*3.2,-5.1+z*5.1,paint[(i+z+row)%5],row||z===2?['ATLANTIC','LIBERTY','SEAWAY'][(i+z)%3]:null);ship.add(c);
  }
  h.box(ship,12.6,11.2,17.2,-38,top+5.6,0,m.ivory);
  h.box(ship,14.8,2.35,18.8,-38,top+11.3,0,m.blue);
  for(let j=0;j<5;j++)factoryWindow(h,ship,2.18,1.35,-43.1+j*2.55,top+11.3,9.46,m.dark,m.glass);
  h.cyl(ship,2.0,2.25,7.2,-40.8,top+15.8,0,m.red,16);h.cyl(ship,2.15,2.15,.7,-40.8,top+19.4,0,m.dark,15);
  h.beam(ship,[-31.9,top+12.5,0],[-31.9,top+24.4,0],.3,m.steel,12);
  h.sign(ship,'LIBERTY FREIGHT',27,2.2,5,6.6,10.10,{bg:'#244f84',fg:'#f3efe1',sub:'ATLANTIC SERVICE',trim:'#d6e7e4'});
  ship.position.z=-8;g.add(ship);
  // Industrial quay with labeled container stacks, rails and a moving gantry
  // trolley. The crane structure stands in front of the water edge.
  h.box(g,111,1.5,16,0,1.04,23.3,m.concrete);
  for(let i=0;i<6;i++)for(let j=0;j<1+i%3;j++)g.add(container(h,m,10.5,3.15,5.4,-52+i*11,3.38+j*3.15,25,paint[(i+j+1)%5],j?null:'SEAWAY'));
  for(const x of [5.9,23.1])for(const z of [11,27.9]){
    h.box(g,2.2,29.6,2.25,x,16.1,z,m.yellow);h.box(g,3.8,1.25,3.8,x,2.1,z,m.dark);
  }
  const amber=new T.Basic({color:0xffb234});
  for(const x of [5.9,23.1]){
    h.box(g,.37,.51,58,x,32.17,8,amber);
    for(const z of [11,27.9])h.box(g,.29,28,.34,x,16,z+1.14,amber);
    h.box(g,2.8,2.6,58,x,30.8,8,m.yellow);
    h.beam(g,[x,18.5,12],[x,29.8,-8],.46,m.yellow,10);
    h.beam(g,[x,18.5,26],[x,29.8,16],.46,m.dark,10);
    h.beam(g,[x,32.1,-20],[x,37,9],.38,m.dark,9);
  }
  h.box(g,20.4,1.4,3.1,14.5,31.75,-19.7,m.yellow);h.box(g,20.4,1.4,3.1,14.5,31.75,36.1,m.yellow);
  h.box(g,5.5,4,5.8,24.9,32.3,12.8,m.red);h.face(g,4.7,2.55,24.9,32.8,15.82,m.glass);
  const moving=h.group();h.box(moving,14.6,1.4,5.8,14.5,32.1,0,m.dark);
  for(const x of [9,20])h.beam(moving,[x,31.3,0],[x,18.45,0],.085,m.dark,8);
  h.box(moving,13,1.02,5.4,14.5,18.45,0,m.yellow);
  moving.add(container(h,m,10.1,3.2,5.0,14.5,16.37,0,0xc34f3b,'SEAWAY'));
  h.sign(g,'PORT 12',11,2.6,14.8,31.75,37.70,{bg:'#513f29',fg:'#ffebbe',trim:'#e9c253'});
  const final=h.group();final.add(batch(T,h,g),batch(T,h,moving));
  const trolley=final.children[1];
  kit.mount('Port Liberty cargo terminal and operating crane',.426,-1,116,76,final,{lookback:164});
  kit.update(time=>{trolley.position.z=Math.sin(time*.19)*13.2;m.waterMap.offset.x=(time*.027)%1;m.waterMap.offset.y=(time*.009)%1;});
}

function bridge(kit,m){
  const {T,h}=kit,g=h.group(),L=142,half=L/2;
  
  h.box(g,L+14,2.2,15,0,19.15,0,m.slate);
  h.box(g,L+12,.39,14.9,0,20.55,0,m.dark);
  for(const z of [-7,7]){
    h.box(g,L+12,.52,.53,0,21.0,z,m.steel);h.box(g,L+12,.24,.22,0,21.3,z,m.gray);
  }
  for(const x of [-52,-32,32,52]){
    h.box(g,3.6,19.0,3.6,x,9.5,0,m.stone);h.box(g,7.2,.72,8,x,1.18,0,m.stone);
  }
  for(const x of [-39,39]){
    for(const z of [-8.6,8.6]){
      chamferBox(T,h,g,7.9,52,7.9,x,26,z,1.05,m.stone);
      h.box(g,8.9,1.0,8.9,x,49.4,z,m.ivory);h.box(g,9.3,1.4,9.3,x,52,z,m.stone);
      h.box(g,5.4,3.9,5.4,x,54.6,z,m.ivory);
      for(let y=8;y<47;y+=7.2)h.box(g,8.08,.55,8.01,x,y,z,m.ivory);
    }
    h.box(g,7.9,5.65,24.5,x,46.3,0,m.stone);
    h.box(g,8.55,.77,25.0,x,49.4,0,m.ivory);
    for(const z of [-1,1])h.beam(g,[x,34,z*1.5],[x,43.6,z*7.3],1,m.stone,12);
  }
  // Swept primary cables and individual vertical road hangers.
  const xs=Array.from({length:41},(_,i)=>-39+i*78/40);
  for(const z of [-8.6,8.6]){
    const center=xs.map(x=>[x,27+25*(x/39)**2,z]);
    sweep(T,h,g,center,.58,m.gray,12);
    sweep(T,h,g,bezier4([-half,21,z],[-59,30,z],[-46,38,z],[-39,52,z],16),.49,m.gray,12);
    sweep(T,h,g,bezier4([39,52,z],[46,38,z],[59,30,z],[half,21,z],16),.49,m.gray,12);
    for(let x=-36;x<38;x+=4.5)h.beam(g,[x,21.35,z],[x,27+25*(x/39)**2,z],.12,m.steel,8);
    for(let x=-69;x<69;x+=6.9){h.beam(g,[x,18.3,z*.8],[x+6.9,20.05,z*.8],.14,m.steel,8);}
  }
  for(const x of [-53.5,-22,22,53.5]){
    h.beam(g,[x,20.8,7.3],[x,26.5,7.3],.13,m.steel,8);h.box(g,1,.21,.62,x,26.6,7.3,m.light);
  }
  // The road leaves both ends by supported ramps instead of terminating at
  // an unexplained elevated edge above the ground.
  const run=36,span=Math.hypot(run,19.2),slope=Math.atan2(19.2,run);
  for(const s of [-1,1]){
    const deck=h.box(g,span,2.1,15,s*(half+run*.5),10.7,0,m.slate);deck.rotation.z=-s*slope;
    const surface=h.box(g,span,.4,14.9,s*(half+run*.5),11.9,0,m.dark);surface.rotation.z=-s*slope;
    for(const z of [-7.1,7.1])h.beam(g,[s*half,21.3,z],[s*(half+run),2.10,z],.22,m.steel,9);
    for(const x of [12,24]){
      const y=19.5*(1-x/run);
      for(const z of [-4.8,4.8]){h.box(g,3.5,y,3.9,s*(half+x),y*.5,z,m.stone);h.box(g,5.1,.8,5.3,s*(half+x),.7,z,m.concrete);}
    }
    h.box(g,11.7,1.3,16.1,s*(half+run+3.2),.64,0,m.concrete);
  }
  const cyan=new T.Basic({color:0x7acfff}),gold=new T.Basic({color:0xffd590}),red=new T.Basic({color:0xff1323});
  for(const side of [-1,1]){
   for(const x of [-39,39]){
    h.box(g,.34,32,.4,x,33,side*12.41,cyan);
    h.ell(g,.48,.48,.48,x,50.1,side*9,red,8)
   }
   for(let x=-69;x<=69;x+=1.5){
    const a=Math.abs(x);
    h.ell(g,.46,.46,.46,x,a<=39?27+25*(a/39)**2:52-31*(a-39)/32,side*9.42,gold,6);
    if(x%3===0)h.ell(g,.38,.38,.38,x,20.86,side*7.67,cyan,6)
   }
  }
  kit.mount('Liberty suspension bridge spanning the harbor',.584,1,138,119,batch(T,h,g),{lookback:205});
}

function terminal(kit,m){
  const {T,h}=kit,g=h.group();
  h.box(g,58,.25,45,0,.125,1,m.concrete);
  h.box(g,46,11.1,22,0,5.55,-6,m.brick);
  h.box(g,48,1.27,23,0,11.3,-6,m.ivory);
  for(let i=0;i<6;i++)factoryWindow(h,g,5.8,5.5,-18.5+i*7.4,6.5,5.0,m.ivory,m.glass);
  for(let i=-1;i<=1;i++){
    h.box(g,8.0,4.2,.23,i*13,2.12,5.43,m.dark);
    h.face(g,6.8,3.5,i*13,2.1,5.6,m.glass);
    h.box(g,7.6,.4,.8,i*13,4.39,5.69,m.ivory);
  }
  h.box(g,52,.77,6.6,0,5.15,8.3,m.blue);
  for(let x=-22;x<27;x+=11)h.box(g,.8,5.05,.8,x,2.67,10.9,m.ivory);
  h.sign(g,'LIBERTY FERRY TERMINAL',37,3.8,0,10.72,5.58,{bg:'#1c3e66',fg:'#fff0d0',sub:'TICKET & LUGGAGE OFFICE',trim:'#d6b46e'});
  for(const x of [-26,26])lamp(h,g,x,16,8,m.dark,m.light);
  // Grounded benches, baggage carts and street bollards add a distinct human scale.
  for(let x=-20;x<=20;x+=10){h.box(g,4,.42,.9,x,.98,13.2,m.deck);h.box(g,4,.7,.18,x,1.5,13.68,m.deck);for(const sign of [-1,1])h.box(g,.18,1.1,.18,x+sign*1.7,.65,13.2,m.dark);}
  for(let x=-24;x<=24;x+=5)h.cyl(g,.19,.24,1.12,x,.7,20,m.dark,9);
  kit.mount('Port Liberty ferry terminal and concourse',.69,-1,63,37,batch(T,h,g),{lookback:110});
}

function brownstones(kit,m){
  const {T,h}=kit,g=h.group();
  h.box(g,78,.25,29,0,.125,0,m.concrete);
  for(let j=0;j<5;j++){
    const x=-29+j*14.3,w=12.2,d=15.4,high=18.7+(j%3)*2.4,stone=j%2===0?m.brick:m.stone;
    h.box(g,w,high,d,x,high/2,-2.5,stone);
    h.box(g,w+.65,.64,d+.60,x,high-.2,-2.5,m.ivory);
    h.box(g,w+.46,.35,d+.46,x,6.55,-2.5,m.ivory);
    h.box(g,w*.93,1.15,.4,x,high-2.3,5.36,m.ivory);
    if(j%3===0){h.gable(g,w,2.5,d,x,high,-2.5,m.slate);}else h.box(g,w*.57,2.2,d*.35,x,high+1.1,-5.8,m.slate);
    for(let y=9.0;y<high-2.8;y+=4.2)for(const dx of [-3.65,0,3.65])factoryWindow(h,g,2.43,3.02,x+dx,y,5.22,m.ivory,m.glass);
    h.box(g,w*.83,3.85,.38,x,2.9,5.42,m.dark);
    h.box(g,w*.80,.44,1.25,x,5.3,5.87,m.blue);
    for(let z=0;z<4;z++)h.box(g,w*.35,.18+z*.30,1.0,x,(.18+z*.30)/2,8.1-z*.78,m.stone);
    h.sign(g,['HARBOR CAFE','PAWN & RADIO','LIBERTY DELI','RIVERSIDE ARCADE','FISH & CHIPS'][j],w*.84,1.25,x,5.05,6.06,{bg:['#315875','#66382e','#53704c'][j%3],fg:'#fff2d2',trim:'#d4c28a'});
  }
  for(const x of [-36,-12,12,36])lamp(h,g,x,10.8,6.5,m.dark,m.light);
  kit.mount('Port Liberty varied brownstone storefront block',.795,1,75,43,batch(T,h,g),{lookback:127});
}


export function portArt(T,update=()=>{}){
 const h=createHelpers(T),m=materials(T,h),pending=[],maps={},models={};
 function tex(id){
 if(maps[id])return maps[id];const im=new Image(),t=new T.Texture(im);t.colorSpace=T.srgb;t.wrapS=t.wrapT=T.repeat;t.anisotropy=8;
 pending.push(new Promise((ok,no)=>{im.onload=()=>{t.needsUpdate=true;ok()};im.onerror=no;im.src='assets/liberty/'+id+'.png'}));return maps[id]=t}
 function lit(id,warm){const map=tex(id);return new T.Phong({map,emissiveMap:map,emissive:0xffd4ae,emissiveIntensity:warm,shininess:14,specular:0x43312a})}
 const brick=lit('brick',.18),store=lit('store',1.14);
 const titles=['PIER NINE FISH MARKET','LIBERTY DELI','HARBOR DINER','RIVER COFFEE','PORT MARKET','BAYSHORE AUTO','HUDSON HOTEL','NAVY YARD'];
 function urban(n,tall){
 const tower=tall?windows(T,h,n):null;const g=h.group(),w=tall?[38,34,42,36,52,29][n]:29,d=tall?32:19,step=tall?33:15,courses=tall?[3,4,2,5,2,3][n]:1+n%2,y0=tall?0:6;
 const trim=[m.ivory,m.red,m.blue,m.yellow][n%4];
 if(!tall){
 h.box(g,w,6,d,0,3,0,store);
 h.box(g,w+1,.48,d+3,0,5.52,1,trim);
 for(const x of [-13.8,-4.6,4.6,13.8])h.box(g,.5,5.4,.5,x,2.7,d*.5+.1,m.ivory);
 for(let i=0;i<16;i++)h.box(g,1.8,.17,2.65,(i-7.5)*1.8,4.75,d*.5+1,i%2?trim:m.ivory).rotation.x=.23;
 h.sign(g,titles[n%8],24,3.1,0,6.72,d*.5+.76,{bg:['#ab2516','#00447a','#cd431e','#096561'][n%4],fg:'#fff0b6',trim:'#ffb841',sub:['FRESH FISH • OYSTER BAR','OPEN ALL NIGHT','BREAKFAST • BURGERS','ROASTED ON THE PIER'][n%4]})}
 for(let k=0;k<courses;k++){
 const shrink=tall&&k===courses-1?7:0,y=y0+step*k;
 h.box(g,w-shrink,step,d-shrink,0,y+step*.5,0,tall?tower:brick);
 h.box(g,w+1-shrink,.65,d+1-shrink,0,y+step,0,m.stone);
 for(const x of [-1,1])for(const z of [-1,1])h.box(g,1,step,1,(w-shrink-.5)*.5*x,y+step*.5,z*(d-shrink-.5)*.5,m.stone)}
 const top=courses*step+y0;
 if(tall){
 crown(T,h,g,m,n,w,d,top,tower);
 }else{
 const marquee=new T.Basic({color:[0xff683e,0x68efff,0xffbb52,0xff5085][n%4]});
 const bulb=new T.Basic({color:0xffedac});
 h.sign(g,['FULTON SEAFOOD','DELICATESSEN','RED STAR DINER','RIVER ROAST','MARKET HALL','MOTOR SERVICE','HUDSON HOTEL','NAVAL YARD'][n%8],23,5.2,0,13.6,10.52,{bg:['#6e1810','#003048','#931720','#123357'][n%4],fg:'#ffe3a9',trim:'#e89338',sub:['OYSTERS & CHOWDER','HOT PASTRAMI','ALL NIGHT','FRESH GROUND'][n%4]});
 for(const dy of [10.89,16.31])for(let k=-11;k<=11;k++)h.box(g,.19,.2,.19,k,dy,10.95,bulb);
 for(const dx of [-1,1]){
 const x=dx*13.6;
 const blade=h.group();g.add(blade);blade.position.set(x,13.3,14.2);blade.scale.set(1.58,1.45,1);blade.rotation.y=dx*Math.PI/2;
 h.box(blade,6,3.9,.43,0,0,0,m.steel);
 const reverse=h.group();blade.add(reverse);reverse.rotation.y=Math.PI;
 for(const face of [blade,reverse])h.sign(face,['FISH','DELI','DINER','CAFE','FOOD','AUTO','HOTEL','NAVY'][n%8],5.98,3.6,0,0,.25,{bg:['#ae162c','#065692','#af331c','#02675a'][n%4],fg:'#fff1bc',trim:'#ffcb40'});
 for(const y of [-2,2])h.box(blade,6,.21,.5,0,y,0,marquee);
 for(let j=0;j<3;j++)h.box(g,.28,.3,18.7,dx*14.57,top-.55-j*.44,0,j===1?marquee:bulb);
 h.box(g,.3,top-4,.3,x,(top+4)*.5,9.75,marquee);
 h.box(g,.5,top-5,.7,x-dx*.52,(top+5)*.5,9.86,m.stone);
 for(let k=0;k<5;k++)h.box(g,.28,2.1,.31,x,9+2.5*k,9.97,bulb)}
 for(let y=10;y<top;y+=4){
 h.box(g,28,.18,.68,0,y,9.78,m.steel);
 for(let i=-3;i<=3;i++){
 const x=i*3.8;
 h.box(g,2.32,2.85,.34,x,y+1.55,9.69,m.dark);
 h.box(g,1.77,2.3,.1,x,y+1.53,9.89,(i+n+y)%3?bulb:m.glass);
 h.box(g,.14,2.72,.12,x,y+1.53,9.98,m.steel);h.box(g,2,.13,.12,x,y+1.96,9.98,m.steel);
 }}
 for(let j=0;j<3;j++)h.box(g,29+j*.38,.21,19.8+j*.38,0,top+.43*j,0,j===1?marquee:m.ivory);
 for(let i=-16;i<=16;i++)h.box(g,.26,.27,.26,i*.87,4.35,11.8,bulb);
 h.box(g,29,.19,.28,0,4.64,11.7,marquee);
 h.box(g,6,3,4,-6,top+1.4,-1,m.steel);
 if(n%3===1){for(const x of [4,8])for(const z of [-2,2])h.box(g,.36,5,.36,x,top+2.5,z,m.dark);
 h.cyl(g,3.5,3.5,6,6,top+7,0,m.deck,14);h.cyl(g,.14,3.9,2.3,6,top+11,0,m.red,14)}
 }
 return batch(T,h,g)}
 function ferry(n){
 const cabinLight=new T.Basic({color:0xffcb76}),running=new T.Basic({color:0xfff8d1});
 const g=h.group(),y=hull(T,h,g,49,13,.2,m.red,m.blue,m.deck,3.3);
 for(let k=0;k<2;k++){
 const len=38-6*k,H=y+3.75*k;
 h.box(g,len,3.6,10,0,H+1.8,0,m.ivory);
 h.box(g,len+1.6,.42,12,0,H+3.6,0,k?m.orange:m.red);
 for(const s of [-1,1])for(let i=0;i<11;i++)h.box(g,len/13,1.64,.15,(i-5)*len/11.5,H+1.93,s*5,(i+2*k)%4?cabinLight:m.dark)}
 h.box(g,9,3.5,8,7,y+9,0,m.ivory);h.box(g,9.1,1.45,8.1,7,y+9.5,0,m.glass);
 h.cyl(g,1.5,2.1,5,-7,y+9.8,0,m.red,14);h.cyl(g,1.65,1.65,.74,-7,y+12.35,0,m.dark,14);
 for(const d of [-1,1])for(let i=0;i<25;i++)h.box(g,.23,.23,.23,(i-12)*1.51,y+8+Math.sin(i*.26)*.2,d*5.83,running);
 h.cyl(g,.13,.22,8,0,y+11,0,m.ivory,7);h.sign(g,'PORT LIBERTY',16,2,0,y+.3,6.2,{bg:'#113470',fg:'#ffda69'});
 return batch(T,h,g)}
 function tree(n){
 const g=h.group(),r=h.rng(4394+n),wood=h.mat(0x714636,'wood');
 h.cyl(g,.23,.43,5.6,0,2.5,0,wood,8);
 const lit=new T.Basic({color:0xffda78});
 for(let i=0;i<22;i++){const a=i*1.3;h.box(g,.13,.12,.13,.37*Math.sin(a),.66+i*.173,.37*Math.cos(a),lit)}
 const leaves=new T.Lit({vertexColors:true,side:T.double,flatShading:true});
 for(let i=0;i<13;i++){
 const ang=i*2.4,R=i<9?2+r()*1.7:r()*1.75,x=R*Math.sin(ang),z=R*Math.cos(ang),y=i<9?5.2+3*r():9+r()*1.5;
 for(let j=1;j<6;j++){const a=j*.135;h.box(g,.16,.15,.16,x*a,(2.4+i*.18)*(1-a)+y*a,z*a,lit)}
 h.beam(g,[0,2.4+i*.18,0],[x,y,z],.12,wood,6);
 const geo=new T.Sphere(1,17,11),v=geo.attributes.position,c=[];
 for(let j=0;j<v.count;j++){const k=.78+r()*.42,light=(.72+v.getY(j)*.29)*(.51+r()*1.06);
 v.setXYZ(j,v.getX(j)*k*2.42,v.getY(j)*k*2.25,v.getZ(j)*k*2.52);
 c.push(light*(n===2?.36:.16),light*(n===0?.37:.5),light*.045)}
 geo.setAttribute('color',new T.Attribute(c,3));geo.computeVertexNormals();h.mesh(g,geo,leaves,x,y,z)}
 return batch(T,h,g)}
 function car(n){
 const g=h.group(),paint=[m.yellow,m.red,m.ivory,m.blue,m.yellow,m.steel][n],rubber=h.mat(0x151422,'rubber');
 h.box(g,2.24,.92,5.2,0,.88,0,paint);h.box(g,1.98,.8,2.74,0,1.59,-.22,m.dark);h.box(g,2.06,.11,2.85,0,2,-.22,paint);
 if(paint===m.yellow)h.box(g,.73,.36,.5,0,2.22,0,m.light);
 for(let k of [-1,1]){h.box(g,.5,.21,.08,k*.7,.92,2.6,m.light);h.box(g,2.3,.18,.18,0,.52,k*2.6,m.steel);for(let j of [-1,1])h.cyl(g,.46,.46,.31,k*1.05,.46,j*1.66,rubber,10).rotation.z=1.57}
 return batch(T,h,g)}
 function make(id,n){
 const g=h.group(),fn={statue,ship:battleship,crane:cargoPort,bridge,terminal,block:brownstones}[id];
 if(fn){let result;fn({h,T,update,mount:(_a,_b,_c,_d,_e,obj)=>{result=obj}},m);return result}
 if(id==='tower')return Manhattan(T,h,m,n);if(id==='ferry')return ferry(n);
 if(id==='tree')return tree(n);
 if(id==='taxi')return car(n);
 if(id==='pierlamp'){
 h.cyl(g,.09,.18,2.55,0,1.26,0,m.steel,12);
 h.cyl(g,.31,.26,.62,0,2.86,0,new T.Basic({color:0xffdb8d}),10);
 h.cyl(g,.06,.42,.31,0,3.3,0,m.steel,10);return batch(T,h,g)}
 if(id==='lamp'){
 const lampLight=new T.Basic({color:0xfff7ce});
 h.cyl(g,.125,.25,10,0,5,0,m.dark,10);
 h.cyl(g,.28,.46,1.6,0,.8,0,m.steel,10);
 for(const y of [1.72,8.7,9.72])h.cyl(g,.26,.26,.11,0,y,0,lampLight,12);
 for(let i=0;i<8;i++){
 const pt=j=>[0,9.7+2*Math.sin(j*.19635),6.2*(1-Math.cos(j*.19635))];
 h.beam(g,pt(i),pt(i+1),.143,m.steel,8)}
 h.beam(g,[0,8.7,0],[0,11.6,4.87],.088,m.steel,6);
 h.box(g,1.08,.36,2.1,0,11.64,6.22,m.dark);
 h.box(g,.97,.24,2.04,0,11.38,6.22,lampLight);return batch(T,h,g)}
 return urban(n,id==='tower')
 }
 return {h,m,tex,pending,get:(id,n=0)=>models[id+n]??(models[id+n]=make(id,n))}
}
export async function proof(T,id){const a=portArt(T),b=id.startsWith('sky')?a.get('tower',Number(id.slice(3))):a.get(id,id==='hotel'?1:0);await Promise.all(a.pending);b.scale.setScalar(id.startsWith("sky")?.22:({bridge:.54,tower:.36,tree:3,taxi:6})[id]||1);return b}

