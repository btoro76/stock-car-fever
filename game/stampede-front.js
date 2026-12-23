import {createHelpers} from './moonshine-assets/helper.mjs';
import {authoredSurface,warmLightSurfaces,lightPool,detailedMaterial,concreteSurface,brickSurface} from './stampede-structure-surfaces.js';

const TAU=Math.PI*2;
const BULL={id:'stampede-longhorn',x:53,z:-242,yaw:-.34};

function frontMaterials(h){
  const T=h.T;
  const polish=h.tex('stampede-polished-gold',512,256,(c,w,k)=>{
    const q=c.createLinearGradient(0,0,w,0);
    [[0,'#cba15a'],[.18,'#dbb86b'],[.35,'#ae793a'],[.62,'#d3a45c'],[.85,'#e2bc70'],[1,'#cba15a']].forEach(([p,v])=>q.addColorStop(p,v));
    c.fillStyle=q;c.fillRect(0,0,w,k);const r=h.rng(3502);
    for(let i=0;i<3700;i++){c.fillStyle=i%4?'#eacc9621':'#7549201c';c.fillRect(r()*w,r()*k,.5+r()*1.1,1+r()*3.4);}
  });polish.wrapT=T.repeat;
  const enamel=h.tex('stampede-red-copper-enamel',512,256,(c,w,k)=>{
    const q=c.createLinearGradient(0,0,w,0);[[0,'#9e2418'],[.18,'#b63121'],[.35,'#c84228'],[.55,'#a22b1b'],[.8,'#c13a20'],[1,'#9e2418']].forEach(([p,v])=>q.addColorStop(p,v));
    c.fillStyle=q;c.fillRect(0,0,w,k);const r=h.rng(4221);for(let i=0;i<1000;i++){c.fillStyle=i%3?'#ffc89716':'#5b1a151f';c.fillRect(r()*w,r()*k,.8+r()*2.4,.7+r()*2.0);}
  });enamel.wrapT=T.repeat;
  const fascia=h.tex('stampede-stand-fascia',2048,256,(c,w,k)=>{
    c.fillStyle='#a62b18';c.fillRect(0,0,w,k);c.fillStyle='#f5c865';c.fillRect(0,0,w,13);c.fillRect(0,k-13,w,13);
    c.textAlign='center';c.textBaseline='middle';c.font='900 italic 134px Georgia,serif';
    c.fillStyle='#391911';c.fillText('STAMPEDE SPEEDWAY',w/2+5,k/2+8,w-278);
    c.fillStyle='#fff3c7';c.fillText('STAMPEDE SPEEDWAY',w/2,k/2,w-278);
    for(const x of [87,w-87]){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?27:59;const px=x+Math.cos(a)*r,py=k/2+Math.sin(a)*r;i?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();c.fillStyle='#ffd977';c.fill();}
  });
  const roof=h.tex('stampede-corrugated-roof',512,512,(c,w,k)=>{c.fillStyle='#36574f';c.fillRect(0,0,w,k);for(let i=0;i<w;i+=20){c.fillStyle='#203b37';c.fillRect(i,0,4,k);c.fillStyle='#7b978a';c.fillRect(i+4,0,3,k)}});
  authoredSurface(h,roof,'galvanized.webp',true);roof.repeat.set(7,6);
  const bunting=h.tex('Stampede red cream and navy grandstand bunting',384,192,(c,w,d)=>{
    c.clearRect(0,0,w,d);
    for(const [color,r] of [['#af3125',182],['#f9ead1',142],['#1c3957',100],['#f1dfbb',48]]){c.fillStyle=color;c.beginPath();c.moveTo(w/2-r,0);c.arc(w/2,0,r,Math.PI,0,true);c.closePath();c.fill();}
    c.strokeStyle='#381e2344';c.lineWidth=2;for(let a=.10;a<Math.PI;a+=.15){c.beginPath();c.moveTo(w/2+Math.cos(a)*30,Math.sin(a)*30);c.lineTo(w/2+Math.cos(a)*178,Math.sin(a)*178);c.stroke();}
    c.fillStyle='#f4d58a';for(let a=.35;a<Math.PI-.2;a+=.40){const x=w/2+Math.cos(a)*69,y=Math.sin(a)*69;c.beginPath();for(let j=0;j<10;j++){const ang=j*Math.PI/5-Math.PI/2,s=j%2?3.1:7;j?c.lineTo(x+Math.cos(ang)*s,y+Math.sin(ang)*s):c.moveTo(x+Math.cos(ang)*s,y+Math.sin(ang)*s);}c.closePath();c.fill();}
  });
  const meshFence=h.tex('Race grandstand chain link face',192,128,(c,w,d)=>{c.clearRect(0,0,w,d);c.strokeStyle='#b3bbb2';c.lineWidth=1.85;for(let u=-d;u<w+d;u+=24){c.beginPath();c.moveTo(u,0);c.lineTo(u+d,d);c.moveTo(u+d,0);c.lineTo(u,d);c.stroke();}});meshFence.wrapS=meshFence.wrapT=T.repeat;meshFence.repeat.set(25,1);
  const pavement=h.tex('stampede-visitor-court-gravel',512,512,(c,w,k)=>{const r=h.rng(442);c.fillStyle='#9b7951';c.fillRect(0,0,w,k);for(let i=0;i<7500;i++){c.fillStyle=['#5b433550','#ede2be48','#bc97593e','#b7aa8c90'][i%4];c.fillRect(r()*w,r()*k,1+r()*3.4,.8+r()*2.1)}});pavement.wrapS=pavement.wrapT=T.repeat;
  const asphalt=h.tex('stampede-asphalt-parking',512,512,(c,w,k)=>{const r=h.rng(170);c.fillStyle='#676362';c.fillRect(0,0,w,k);for(let i=0;i<2600;i++){c.fillStyle=i%2?'#1e24252a':'#fff4c23e';c.fillRect(r()*w,r()*k,.8+r()*2,.7+r()*2)}});asphalt.wrapS=asphalt.wrapT=T.repeat;
  authoredSurface(h,pavement,'packed-gravel.webp',true);authoredSurface(h,asphalt,'court-asphalt.webp',true);
  const golden=new T.Phong({color:0xffe7b3,map:polish,shininess:110,specular:0xffedb1,reflectivity:.39,combine:1,emissive:0xb87936,emissiveIntensity:.045});
  golden.name='Stampede Rev4 polished gold alloy';golden.userData.stampedeMetalReflection=true;
  const red=new T.Phong({color:0xfff3dc,map:enamel,shininess:79,specular:0xe2b591,reflectivity:.17,combine:1,emissive:0x9c3c1b,emissiveIntensity:.055});
  red.name='Stampede Rev4 red-copper enamel';red.userData.stampedeMetalReflection=true;
  return {gold:golden,red,silver:h.mat(0xe2c085,'chrome',{emissive:0x6d4a23,emissiveIntensity:.24}),burgundy:h.mat(0x792417,'metal'),
    cream:h.mat(0xf6d7a0,'paint'),tan:h.mat(0xc58e54,'wood'),stone:detailedMaterial(h,'venue poured aggregate',concreteSurface(h),0xd3c5af,{bump:.025,specular:0x1c1a17}),dark:h.mat(0x302b27,'metal'),
    black:h.mat(0x251913,'paint'),steel:h.mat(0x3c625a,'metal'),glass:h.mat(0xffcf83,'glass',{emissive:0xbd6d21,emissiveIntensity:.38}),
    wood:h.mat(0x875333,'wood'),metal:h.mat(0x80341f,'metal'),brick:detailedMaterial(h,'venue masonry',brickSurface(h),0xd3ba9a,{bump:.026,specular:0x211b16}),seat:h.mat(0xb53024,'paint'),goldSeat:h.mat(0xeeb242,'paint'),
    roof:detailedMaterial(h,'grandstand standing seam roof',roof,0x96a39c,{side:T.double,bump:.022,specular:0x6a7773,shininess:39}),fascia:new T.Lit({map:fascia,side:T.double}),court:new T.Lit({map:pavement,side:T.double,color:0xd0bca0}),
    bunting:new T.Lit({map:bunting,side:T.double,alphaTest:.38,emissive:0x332619,emissiveIntensity:.20}),meshFence:new T.Lit({map:meshFence,side:T.double,alphaTest:.40}),...warmLightSurfaces(h),
    asphalt:new T.Lit({map:asphalt,side:T.double,color:0xd5d0c2}),lamp:new T.Basic({color:0xffdd9a}),white:h.mat(0xffe9bf,'paint'),rubber:h.mat(0x252323,'rubber'),
    carWindow:h.mat(0x526d75,'glass'),leaf:h.mat(0x536c2b,'leaf')};
}

function geometry(h,g,v,u,i,m){const q=new h.T.Geometry();q.setAttribute('position',new h.T.Attribute(new Float32Array(v),3));q.setAttribute('uv',new h.T.Attribute(new Float32Array(u),2));q.setIndex(i);q.computeVertexNormals();return h.mesh(g,q,m);}
function loft(h,g,rings,m,n=36){
  const v=[],u=[],i=[];
  for(let j=0;j<rings.length;j++){
    const [z,y,rx,ry]=rings[j];
    for(let a=0;a<=n;a++){const q=a/n*TAU;v.push(Math.cos(q)*rx,y+Math.sin(q)*ry,z);u.push(a/n,j/(rings.length-1));}
    if(j)for(let a=0;a<n;a++){const k=j*(n+1)+a;i.push(k-n-1,k-n,k,k-n,k+1,k);}
  }
  const ends=[0,rings.length-1];for(const p of ends){const [z,y]=rings[p],center=v.length/3;v.push(0,y,z);u.push(.5,.5);for(let a=0;a<n;a++){const k=p*(n+1)+a;i.push(center,p===0?k+1:k,p===0?k:k+1);}}
  return geometry(h,g,v,u,i,m);
}

function spline(points,steps){const o=[];for(let j=0;j<points.length-1;j++){const a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(points.length-1,j+2)];for(let k=0;k<steps;k++){const t=k/steps,t2=t*t,t3=t2*t;o.push(b.map((p,n)=>.5*(2*p+(-a[n]+c[n])*t+(2*a[n]-5*p+4*c[n]-d[n])*t2+(-a[n]+3*p-3*c[n]+d[n])*t3)));}}o.push(points.at(-1));return o;}
function tube(h,g,points,radius,mat,n=18,steps=5){
  const T=h.T,p=spline(points,steps),v=[],uv=[],idx=[];let previous=null;
  for(let j=0;j<p.length;j++){
    const c=new T.Vec(...p[j]),d=new T.Vec(...p[Math.min(j+1,p.length-1)]).sub(new T.Vec(...p[Math.max(j-1,0)])).normalize();
    let a=previous?previous.clone().addScaledVector(d,-previous.dot(d)):new T.Vec(0,0,1).cross(d);
    if(a.length()<.08)a=new T.Vec(0,1,0).cross(d);a.normalize();previous=a.clone();const b=d.clone().cross(a).normalize();const r=typeof radius==='function'?radius(j/(p.length-1)):radius;
    for(let k=0;k<=n;k++){const q=k/n*TAU,w=a.clone().multiplyScalar(Math.cos(q)).addScaledVector(b,Math.sin(q));v.push(...c.clone().addScaledVector(w,r).toArray());uv.push(k/n,j/steps);if(j&&k){const i=j*(n+1)+k,e=i-n-2;idx.push(e,e+1,i-1,e+1,i,i-1);}}
  }
  return geometry(h,g,v,uv,idx,mat);
}

function limb(h,g,a,b,r1,r2,m){const o=h.cyl(g,r2,r1,Math.hypot(...a.map((x,i)=>x-b[i])),...a.map((x,i)=>(x+b[i])*.5),m,24);const v=new h.T.Vec(...b).sub(new h.T.Vec(...a)).normalize();o.quaternion.setFromUnitVectors(new h.T.Vec(0,1,0),v);return o;}
function diskX(h,g,x,y,z,r,l,m){const o=h.cyl(g,r,r,l,x,y,z,m,32);o.rotation.z=Math.PI/2;return o;}
function star(h,g,x,y,z,size,side,m){
  const v=[x,y,z],uv=[.5,.5],idx=[];for(let i=0;i<10;i++){const a=Math.PI*.5+i*TAU/10,r=(i%2?.43:1)*size;v.push(x,y+Math.sin(a)*r,z+Math.cos(a)*r*side);uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));idx.push(0,(i+1)%10+1,i+1);}
  return geometry(h,g,v,uv,idx,m);
}
function panelRing(h,g,z,y,rx,ry,m){const p=[];for(let k=0;k<=40;k++){const a=k*TAU/40;p.push([Math.cos(a)*rx,y+Math.sin(a)*ry,z]);}tube(h,g,p,.085,m,8,1);}

function bullFinishes(h,m){
  const T=h.T,paint=h.tex('stampede-rev4-burnished-copper-armor',768,512,(c,w,k)=>{
    const q=c.createLinearGradient(0,0,w,0);[[0,'#751c17'],[.18,'#a52c23'],[.34,'#be3c27'],[.56,'#8d1e17'],[.74,'#a62d1b'],[1,'#751c17']].forEach(([r,s])=>q.addColorStop(r,s));c.fillStyle=q;c.fillRect(0,0,w,k);
    const r=h.rng(2111);for(let i=0;i<12500;i++){const x=r()*w,y=r()*k;c.fillStyle=i%3?'#fbd19611':'#52201b18';c.fillRect(x,y,.45+r()*1.9,.4+r()*1.5);}
    for(let i=0;i<72;i++){const x=r()*w,y=r()*k;c.fillStyle='#fec28e18';c.fillRect(x,y,4+r()*18,.55);}
  });paint.wrapT=T.repeat;
  const red=detailedMaterial(h,'sculpted copper castings',paint,0xfff7eb,{bump:.015,shininess:91,specular:0xf2c9a0,reflectivity:.23,combine:1,emissive:0x8d2b18,emissiveIntensity:.035});
  red.userData.stampedeMetalReflection=true;
  const bronze=new T.Phong({color:0xb07a42,shininess:64,specular:0xf5d4a5,reflectivity:.29,combine:1,emissive:0x5e351a,emissiveIntensity:.035});bronze.userData.stampedeMetalReflection=true;
  const muzzle=new T.Phong({color:0x704221,shininess:35,specular:0xb18158,emissive:0x432718,emissiveIntensity:.04});
  const ivory=new T.Phong({color:0xe1bb78,shininess:27,specular:0xc6b287,emissive:0x755025,emissiveIntensity:.05});
  return {...m,red,bronze,muzzle,ivory};
}

function angularSkull(h,g,rings,m){
  const outline=[[1,0],[.95,.47],[.71,.84],[.32,1],[-.32,1],[-.71,.84],[-.95,.47],[-1,0],[-.83,-.57],[-.48,-.93],[0,-1],[.48,-.93],[.83,-.57]];
  const n=outline.length,v=[],uv=[],idx=[];
  for(let j=0;j<rings.length;j++){
    const [z,y,rw,rh]=rings[j];for(let i=0;i<n;i++){v.push(outline[i][0]*rw,y+outline[i][1]*rh,z);uv.push(i/n,j/(rings.length-1));}
    if(j)for(let i=0;i<n;i++){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n,c=j*n+i,d=j*n+(i+1)%n;idx.push(a,b,c,b,d,c);}
  }
  for(const j of [0,rings.length-1]){const k=v.length/3;v.push(0,rings[j][1],rings[j][0]);uv.push(.5,.5);for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;idx.push(k,j? a:b,j?b:a);}}
  return geometry(h,g,v,uv,idx,m);
}

function taperedArmor(h,g,a,b,r1,r2,m){
  const q=limb(h,g,a,b,r1,r2,m),mid=a.map((v,i)=>(v+b[i])*.5),length=Math.hypot(...a.map((v,i)=>v-b[i]));
  h.ell(g,r1*.95,length*.54,r1*.83,...mid,m,26).quaternion.copy(q.quaternion);return q;
}

function joint(h,g,side,x,y,z,r,m){
  diskX(h,g,side*x,y,z,r,.58,m.burgundy);diskX(h,g,side*(x+.36),y,z,r*.87,.34,m.bronze);
  diskX(h,g,side*(x+.60),y,z,r*.72,.12,m.dark);diskX(h,g,side*(x+.70),y,z,r*.52,.23,m.gold);
  diskX(h,g,side*(x+.84),y,z,r*.30,.25,m.dark);diskX(h,g,side*(x+1.01),y,z,r*.14,.22,m.silver);
  for(let i=0;i<12;i++){const q=i*TAU/12;h.ell(g,.125,.145,.145,side*(x+.58),y+Math.sin(q)*r*.80,z+Math.cos(q)*r*.80,m.gold,9);}
}

function bovineHoof(h,g,p,mat,trim){
  const hoof=h.group();g.add(hoof);hoof.position.set(p[0],0,p[2]);
  // A solid pair of cloven keratin-like beveled toes, flattened under the
  // weight of the animal and separated down the center instead of toy feet.
  for(const side of [-1,1]){
    const toe=h.group();hoof.add(toe);toe.position.x=side*.66;
    loft(h,toe,[[-1.2,.58,.47,.52],[-.82,.63,.57,.61],[.18,.73,.60,.69],[1.18,.58,.58,.49],[1.47,.48,.44,.39]],mat,18);
    h.box(toe,1.0,.18,2.18,0,.15,.07,trim);
  }
}

function mechanicalEar(h,g,side,m){
  const p=[[side*3.42,20.35,8.90],[side*4.75,21.04,8.65],[side*7.10,20.88,7.72],[side*6.25,19.78,8.03],[side*4.68,19.49,9.00]];
  const v=[side*5.08,20.35,8.69,...p.flat(),side*5.04,20.30,8.33],uv=Array.from({length:7},(_,i)=>[i%2,Math.floor(i/2)%2]).flat(),idx=[];
  for(let i=0;i<5;i++){const a=i+1,b=(i+1)%5+1;idx.push(0,a,b,6,b,a);}const ear=geometry(h,g,v,uv,idx,m.red);ear.material.side=h.T.double;
  const inset=p.map((r,i)=>[side*5.11+(r[0]-side*5.11)*.72,20.38+(r[1]-20.38)*.68,r[2]+.10]);const iv=[side*5.11,20.36,8.90,...inset.flat()],iu=Array.from({length:6},(_,i)=>[i%2,Math.floor(i/2)%2]).flat(),ix=[];for(let i=0;i<5;i++)ix.push(0,i+1,(i+1)%5+1);const inside=geometry(h,g,iv,iu,ix,m.burgundy);inside.material.side=h.T.double;
}

function surfaceStar(h,g,y,z,size,side,surface,mat){
  const outline=Array.from({length:10},(_,i)=>{const a=Math.PI*.5+i*TAU/10,r=(i%2?.43:1)*size;return [y+Math.sin(a)*r,z+Math.cos(a)*r*side];});
  const v=[],uv=[],idx=[],n=7;
  const project=point=>[side*(surface(point[0],point[1])+.14),point[0],point[1]];
  const triangle=(a,b,c)=>{const index=v.length/3;for(const p of [a,b,c]){v.push(...project(p));uv.push(.5+(p[1]-z)/(2*size),.5+(p[0]-y)/(2*size));}idx.push(index,index+1,index+2);};
  for(let k=0;k<10;k++){
    const a=[y,z],b=outline[(k+1)%10],c=outline[k],p=(i,j)=>[a[0]+(b[0]-a[0])*i/n+(c[0]-a[0])*j/n,a[1]+(b[1]-a[1])*i/n+(c[1]-a[1])*j/n];
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){triangle(p(i,j),p(i+1,j),p(i,j+1));if(i+j<n-1)triangle(p(i+1,j),p(i+1,j+1),p(i,j+1));}
  }
  return geometry(h,g,v,uv,idx,mat);
}

const BULL_BODY_RINGS=[[-16.0,13.35,.6,1.0],[-14.7,13.6,4.6,4.8],[-12,14.0,6.7,6.4],[-8.4,14.3,7.25,6.52],[-4,14.4,7.53,6.50],[.1,14.9,7.65,6.94],[3.9,15.35,7.45,7.40],[6.8,15.05,6.25,6.80],[8.6,15.45,4.3,5.12]];
function torsoSurface(y,z){
  const i=Math.max(0,BULL_BODY_RINGS.findIndex(q=>q[0]>=z)-1),a=BULL_BODY_RINGS[i],b=BULL_BODY_RINGS[i+1],f=(z-a[0])/(b[0]-a[0]),center=a[1]+(b[1]-a[1])*f,rx=a[2]+(b[2]-a[2])*f,ry=a[3]+(b[3]-a[3])*f;
  return rx*Math.sqrt(Math.max(0,1-((y-center)/ry)**2));
}

function longhorn(h,g,standard){
  const m=bullFinishes(h,standard),bull=h.group();g.add(bull);bull.position.y=3.25;bull.rotation.y=.78;
  // Horizontal spine, broad muscular withers, deep barrel and an entirely
  // different rump profile. The head sits almost level with the shoulders.
  loft(h,bull,BULL_BODY_RINGS,m.red,56);
  loft(h,bull,[[4.0,15.45,6.65,6.53],[6.5,15.8,6.05,6.32],[8.55,16.9,5.10,5.28],[10.65,18.3,4.15,4.24],[12.1,18.9,3.4,3.61]],m.red,44);
  // Sculpted shoulder and hip armor conform to the underlying muscles.
  // Dark narrow panel gaps, brass fasteners and star motifs echo the concept.
  for(const side of [-1,1]){
    const shoulder=h.ell(bull,2.12,4.65,4.10,side*6.23,13.43,3.43,m.red,36);shoulder.rotation.x=.17;
    const haunch=h.ell(bull,2.11,4.46,4.37,side*6.10,13.02,-10.10,m.red,36);haunch.rotation.x=-.24;
    joint(h,bull,side,8.02,12.65,3.25,2.33,m);joint(h,bull,side,7.91,12.05,-10.15,2.29,m);
    surfaceStar(h,bull,15.48,-3.27,2.85,side,torsoSurface,m.ivory);
    const shoulderSurface=(y,z)=>{
      const dy=y-13.43,dz=z-3.43,cy=dy*Math.cos(.17)+dz*Math.sin(.17),cz=-dy*Math.sin(.17)+dz*Math.cos(.17);
      return Math.max(torsoSurface(y,z),6.23+2.12*Math.sqrt(Math.max(0,1-(cy/4.65)**2-(cz/4.10)**2)));
    };
    surfaceStar(h,bull,16.40,3.36,1.45,side,shoulderSurface,m.ivory);
    // Swept cheek/neck panel edge and diagonal side seam, with individual
    // attachment rivets lining the major copper castings.
    const seams=[[[side*5.5,20.7,4.2],[side*6.75,19.1,3.1],[side*7.54,16.9,1.1],[side*7.50,13.6,-.25],[side*6.45,10.9,-1.7]],
      [[side*5.4,19.8,-10.5],[side*6.77,17.1,-8.7],[side*7.22,14.5,-7.7],[side*6.75,11.5,-7.0],[side*5.4,9.6,-6.8]],
      [[side*4.5,20.6,8.3],[side*5.16,18.6,9.1],[side*4.86,15.9,9.6],[side*3.60,12.95,9.8]]];
    for(const line of seams){tube(h,bull,line,.075,m.burgundy,9,7);for(const p of spline(line,2))h.ell(bull,.115,.14,.14,p[0]+side*.07,p[1],p[2],m.bronze,10);}
    // Forelegs are weight-bearing with a slight stagger. Their shoulder
    // armor and shin castings conceal the articulation, leaving an exposed
    // hydraulic shaft beside each lower half.
    const fore=[side*4.95,12.35,3.95],knee=[side*5.13,6.80,5.03+side*.75],foreFoot=[side*5.44,1.08,5.69+side*.82];
    taperedArmor(h,bull,fore,knee,2.25,1.42,m.red);
    h.ell(bull,1.55,1.45,1.44,...knee,m.burgundy,28);joint(h,bull,side,Math.abs(knee[0])+1.08,knee[1],knee[2],.89,m);
    limb(h,bull,knee,foreFoot,1.29,.93,m.bronze);limb(h,bull,[knee[0],knee[1]-.45,knee[2]],[foreFoot[0],foreFoot[1]+.75,foreFoot[2]],.94,.67,m.gold);
    limb(h,bull,[knee[0]+side*.92,knee[1]-.28,knee[2]-.56],[foreFoot[0]+side*.70,foreFoot[1]+.65,foreFoot[2]-.47],.30,.21,m.silver);
    bovineHoof(h,bull,foreFoot,m.dark,m.bronze);
    // True hind-limb geometry: broad thigh, forward stifle, backward hock,
    // then a pastern returning toward the planted hoof.
    const hipBone=[side*5.05,12.95,-10.3],stifle=[side*5.25,8.25,-7.25+side*.45],hock=[side*5.48,4.55,-11.15+side*.7],hindFoot=[side*5.56,1.05,-10.2+side*.74];
    taperedArmor(h,bull,hipBone,stifle,2.38,1.54,m.red);h.ell(bull,1.61,1.55,1.68,...stifle,m.red,30);
    limb(h,bull,stifle,hock,1.37,.95,m.bronze);h.ell(bull,1.13,1.15,1.21,...hock,m.red,26);
    joint(h,bull,side,Math.abs(stifle[0])+1.03,stifle[1],stifle[2],.95,m);joint(h,bull,side,Math.abs(hock[0])+.74,hock[1],hock[2],.60,m);
    limb(h,bull,hock,hindFoot,.88,.79,m.gold);
    limb(h,bull,[stifle[0]+side*.97,stifle[1]-.30,stifle[2]-.35],[hock[0]+side*.66,hock[1]+.2,hock[2]+.34],.26,.18,m.silver);
    bovineHoof(h,bull,hindFoot,m.dark,m.bronze);
  }
  // A long, flat-faced bovine skull with broad bony poll and cheekbones.
  // This tapered low head avoids anthropomorphic or oversized eye/muzzle shapes.
  angularSkull(h,bull,[[8.5,18.55,3.28,3.58],[10.5,19.00,4.08,3.85],[12.15,18.62,3.91,3.52],[13.75,17.95,3.36,2.85],[15.3,17.03,2.81,2.18],[17.0,16.40,2.46,1.70],[17.55,16.25,2.35,1.50]],m.red);
  angularSkull(h,bull,[[16.25,16.28,2.38,1.47],[17.2,16.19,2.58,1.43],[18.0,16.02,2.55,1.25],[18.48,15.99,2.20,1.01]],m.muzzle);
  angularSkull(h,bull,[[13.2,15.37,2.40,.76],[15.5,14.92,2.20,.68],[17.8,14.94,2.23,.60],[18.24,15.0,1.88,.44]],m.bronze);
  // Top forehead blaze built directly along the skull's angled dorsal
  // contours. Each edge narrows toward the nose and has a fine brass seam.
  const blaze=[[10.5,23.00,1.82],[12.1,22.30,1.47],[13.7,20.92,1.06],[15.2,19.31,.79],[16.7,18.15,.52]];
  const bv=[],bu=[],bi=[];for(let i=0;i<blaze.length;i++){const [z,y,w]=blaze[i];bv.push(-w,y-.23,z,0,y+.02,z,w,y-.23,z);bu.push(0,i/4,.5,i/4,1,i/4);if(i){const a=(i-1)*3,b=i*3;bi.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2);}}
  const plate=geometry(h,bull,bv,bu,bi,m.ivory);plate.material.side=h.T.double;
  for(const side of [-1,1]){
    // Narrow lateral eyes behind a heavy protective brow plate, with an
    // understated dark amber iris and no bright cartoon pupils.
    const eye=h.ell(bull,.27,.42,.94,side*3.85,19.78,12.0,m.dark,24);eye.rotation.y=-side*.32;
    const iris=h.ell(bull,.11,.23,.33,side*4.05,19.76,12.10,m.bronze,20);iris.rotation.y=-side*.32;
    h.ell(bull,.115,.20,.14,side*4.12,19.77,12.16,m.black,18);
    const brow=tube(h,bull,[[side*3.18,20.70,10.82],[side*3.76,20.88,11.35],[side*4.00,20.63,12.05],[side*3.86,20.24,12.87]],q=>.30-.10*q,m.burgundy,13,7);
    tube(h,bull,[[side*3.0,21.42,10.37],[side*3.63,21.02,11.2],[side*3.87,19.63,12.7],[side*3.12,18.05,14.5],[side*2.63,17.0,16.0]],.067,m.burgundy,9,7);
    for(const p of [[3.14,21.23,10.8],[3.81,20.14,12.8],[3.10,18.14,14.32],[2.59,17.08,16.0]])h.ell(bull,.10,.13,.13,side*(p[0]+.06),p[1],p[2],m.bronze,10);
    const nostril=h.ell(bull,.55,.37,.67,side*1.66,16.27,18.04,m.black,23);nostril.rotation.y=side*.57;nostril.rotation.z=side*.12;
    tube(h,bull,[[side*2.15,15.55,17.02],[side*2.38,15.39,17.77],[side*1.64,15.22,18.36]],.075,m.dark,10,6);
    mechanicalEar(h,bull,side,m);
    // The horn core arises from the lateral poll, extending almost level
    // before bending outward and upward to a long pointed polished tip.
    const pts=[[side*3.25,21.84,10.12],[side*5.34,22.0,9.57],[side*8.61,21.47,8.57],[side*12.15,21.35,7.98],[side*15.40,21.85,7.80],[side*18.22,23.34,7.66],[side*20.35,26.0,7.65],[side*21.25,29.05,7.83]];
    tube(h,bull,pts,q=>Math.max(.024,1.63*Math.pow(1-q,.68)),m.gold,32,10);
    const collar=h.ell(bull,1.05,1.56,1.56,side*3.59,21.85,10.08,m.burgundy,28);collar.rotation.z=side*.12;
    h.ell(bull,.54,1.53,1.52,side*4.24,21.88,9.94,m.bronze,30);
  }
  // Low breast armor follows the heavy brisket and dewlap. The tall
  // standalone oval used in Rev 1 is replaced by a tapered cast shield.
  const breast=h.ell(bull,2.44,4.15,1.63,0,12.73,8.82,m.burgundy,34);breast.rotation.x=.50;
  const inner=h.ell(bull,2.18,3.92,1.62,0,12.74,8.98,m.ivory,34);inner.rotation.x=.50;
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const y=9.84+i*1.42,a=(y-12.74)/4.0;h.ell(bull,.13,.13,.13,side*(.16+2.0*Math.sqrt(Math.max(0,1-a*a))),y,9.56+(y-12.74)*.34,m.bronze,10);
  }
  tube(h,bull,[[0,16.8,-14.6],[.16,15.75,-16.4],[.8,13.1,-18.2],[1.05,10.6,-18.5],[1.50,8.7,-18.20]],q=>.47-.23*q,m.bronze,17,7);
  h.ell(bull,.52,1.11,.65,1.50,8.50,-18.20,m.burgundy,20);
  return bull;
}

function plinth(h,g,m){
  for(const [top,bottom,height,y,mat] of [[21.9,21.9,.35,.2,m.stone],[21.0,21.8,.55,.65,m.stone],[20.2,20.85,1.88,1.85,m.stone],[20.0,20.4,.38,2.98,m.burgundy],[20.05,20.05,.14,3.22,m.gold],[19.75,20.0,.15,3.35,m.stone]])h.cyl(g,top,bottom,height,0,y,0,mat,80);
  for(let i=0;i<20;i++){
    const a=i*TAU/20;const x=Math.sin(a)*20.4,z=Math.cos(a)*20.4;
    const part=h.group();g.add(part);part.position.set(x,0,z);part.rotation.y=a;
    h.box(part,2.0,1.37,.13,0,1.82,0,m.burgundy);h.face(part,1.70,1.14,0,1.82,.10,m.glass);
    h.box(part,.12,1.15,.16,0,1.82,.14,m.gold);h.box(part,1.75,.10,.17,0,1.82,.14,m.gold);
    const px=Math.sin(a)*19.85,pz=Math.cos(a)*19.85;h.cyl(g,.30,.39,.44,px,3.4,pz,m.gold,12);h.cyl(g,.24,.24,.10,px,3.67,pz,m.lamp,12).castShadow=false;
  }
  for(const side of [-1,1]){const stair=h.group();g.add(stair);stair.rotation.y=side*.83;for(let j=0;j<5;j++)h.box(stair,5.1+j*.36,.20,.98,0,.93-j*.16,21.10+j*.40,m.stone);}
  h.sign(g,'STAMPEDE',16.9,2.55,0,3.05,21.05,{bg:'#a12616',fg:'#fff1b0',trim:'#f5c76b',sub:'SPEEDWAY · TEXAS LONGHORN',font:'Georgia'});
}

function groundPad(h,g,w,d,x,z,m,y=.09){const q=h.mesh(g,new h.T.Plane(w,d),m,x,y,z);q.rotation.x=-Math.PI/2;return q;}
function gradedPad(h,t,g,w,d,x,z,m,lift=.12){
  const nx=Math.max(1,Math.ceil(w/4)),nz=Math.max(1,Math.ceil(d/4)),v=[],uv=[],idx=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const X=x-w/2+i*w/nx,Z=z-d/2+j*d/nz,Y=(t.groundAt?.(X,Z)??-.10)-g.position.y+lift;
    v.push(X,Y,Z);uv.push(i*w/nx/8,j*d/nz/8);
    if(i&&j){const k=j*(nx+1)+i;idx.push(k-nx-2,k-1,k-nx-1,k-nx-1,k-1,k);}
  }
  const q=geometry(h,g,v,uv,idx,m);q.castShadow=false;return q;
}
function gradedWalk(h,t,g,a,b,width,m){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.ceil(len/3),v=[],uv=[],idx=[];
  for(let i=0;i<=n;i++)for(const side of [-1,1]){
    const x=a[0]+i*dx/n-side*dz/len*width/2,z=a[1]+i*dz/n+side*dx/len*width/2;
    v.push(x,(t.groundAt?.(x,z)??-.10)-g.position.y+.14,z);uv.push((side+1)*.5,i*len/n/7);
    if(i&&side===1){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k);}
  }
  const q=geometry(h,g,v,uv,idx,m);q.castShadow=false;return q;
}
function origin(h,t,site){const g=h.group();g.name=site.id;g.position.set(site.x,t.groundAt?.(site.x,site.z)??-.10,site.z);g.rotation.y=site.yaw??0;t.group.add(g);return g;}
function record(t,id,name,kind,x,z,w,d,height,extra={}){t.stampedeObjects??=[];t.stampedeObjects.push({id,name,kind,position:[x,t.groundAt?.(x,z)??-.10,z],footprint:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],height,...extra});}
function merge(T,g){
  g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),buckets=new Map();
  g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.transparent||Array.isArray(o.material))return;const attrs=Object.keys(o.geometry.attributes);if(!attrs.every(k=>['position','normal','uv'].includes(k)))return;const key=[o.material.uuid,attrs.sort().join(','),o.castShadow,o.receiveShadow].join('|');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o);});
  for(const items of buckets.values()){if(items.length<2)continue;const first=items[0],attrs=Object.keys(first.geometry.attributes),count=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0),arrays={};for(const k of attrs)arrays[k]=new Float32Array(count*first.geometry.attributes[k].itemSize);const index=[];let offset=0;
    for(const o of items){const q=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),n=q.attributes.position.count;for(const k of attrs)arrays[k].set(q.attributes[k].array,offset*q.attributes[k].itemSize);if(q.index)for(const v of q.index.array)index.push(offset+v);else for(let i=0;i<n;i++)index.push(offset+i);offset+=n;q.dispose();o.parent.remove(o);}
    const q=new T.Geometry();for(const k of attrs)q.setAttribute(k,new T.Attribute(arrays[k],first.geometry.attributes[k].itemSize));q.setIndex(index);q.computeBoundingSphere();const o=new T.Mesh(q,first.material);o.castShadow=first.castShadow;o.receiveShadow=first.receiveShadow;g.add(o);
  }
}

export function buildStampedeBullProof(T){const h=createHelpers(T),m=frontMaterials(h),g=h.group();groundPad(h,g,53,53,0,0,m.court);plinth(h,g,m);longhorn(h,g,m);return g;}

function atlasMaterial(h,t){
  const atlas=h.tex('stampede-authored-crowd-atlas',2048,2048,(c,w,k)=>c.clearRect(0,0,w,k));atlas.userData={authored:false};atlas.wrapS=atlas.wrapT=1001;
  const image=new Image();image.onload=()=>{const canvas=atlas.image,c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(image,0,0,canvas.width,canvas.height);atlas.needsUpdate=true;atlas.userData.authored=true;};image.src=new URL('./assets/golden-finish/crowd-atlas.webp',import.meta.url).href;
  t.stampedeCrowdAtlas=atlas;return new h.T.Lit({map:atlas,color:0xffffff,alphaTest:.42,side:h.T.double,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.17});
}
const PORTRAITS=[[121,48,391,464],[144,48,367,464],[123,48,388,464],[114,48,397,464],[135,48,377,464],[109,48,403,464],[126,48,386,464],[118,48,393,464],[113,48,399,464],[136,48,376,464],[122,48,390,464],[127,48,385,464],[168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]];
function crowdQuad(v,uv,idx,x,y,z,variant,angle=.55,height=1.44){const [l,t,r,b]=PORTRAITS[variant],half=(r-l+12)/(b-t)*height*.5;const dx=Math.sin(angle)*half,dz=Math.cos(angle)*half;const a=v.length/3;v.push(x-dx,y,z-dz,x-dx,y+height,z-dz,x+dx,y+height,z+dz,x+dx,y,z+dz);const col=variant%4,row=Math.floor(variant/4),u0=(col*512+l-6)/2048,u1=(col*512+r+6)/2048,v0=1-(row*512+b+6)/2048,v1=1-(row*512+t-6)/2048;uv.push(u0,v0,u0,v1,u1,v1,u1,v0);idx.push(a,a+1,a+2,a,a+2,a+3);}
function lightPost(h,g,m,x,z,height=8){h.cyl(g,.19,.28,height,x,height*.5,z,m.steel,8);for(const off of [-.55,.55]){h.box(g,.75,.38,.54,x,height,z+off,m.dark);h.box(g,.05,.30,.40,x-.40,height,z+off,m.lamp).castShadow=false;}}

function stands(h,t,m,crowd){
  const inventory=[];
  for(const [section,start,end] of [[0,-125,-12],[1,12,116]]){
    const r=t.sampleAt((start+end)/2),z=r.pos.z,x=r.pos.x;
    const width=end-start,g=origin(h,t,{id:`stampede-stand-${section}`,x:x+38.3,z});
    const front=-15.5,rowCount=12,step=2.25,rise=.92,base=1.25,roofY=15.2;
    groundPad(h,g,33.2,width+1.6,0,0,m.court);
    for(let row=0;row<rowCount;row++){
      const q=front+row*step,y=base+row*rise;
      h.box(g,step,.27,width,q+step*.50,y-.13,0,m.stone);
      h.box(g,.15,rise,width,q+step-.07,y+.33,0,m.stone);
      for(let a=-width/2+2.1;a<width/2-2;a+=19.3){const len=Math.min(16.0,width/2-1.75-a);if(len<1)continue;
        const c=a+len/2,seat=row%4===0?m.goldSeat:m.seat;
        h.box(g,.70,.18,len,q+1.36,y+.43,c,seat);h.box(g,.16,.57,len,q+1.76,y+.70,c,seat);
      }
    }
    for(let a=-width/2+19;a<width/2-2;a+=19.3)for(let row=0;row<rowCount;row++)for(let k=0;k<3;k++){
      const x=front+row*step+(k+.5)*step/3,y=base+row*rise+(k+.3)*rise/3;h.box(g,step/3,.21,2.0,x,y-.08,a,m.stone);
    }
    const roof=h.box(g,32.4,.34,width+.7,0,roofY,0,m.roof);roof.rotation.z=.052;
    const fascia=h.face(g,width,1.45,-16.18,roofY-.50,0,m.fascia,-Math.PI/2);fascia.rotation.y=-Math.PI/2;
    const rear=h.face(g,width,1.4,16.18,roofY+.24,0,m.fascia,Math.PI/2);rear.rotation.y=Math.PI/2;
    for(let z=-width*.5+2.0;z<width*.5-1.5;z+=5.25){const flag=h.face(g,4.7,2.16,-16.24,roofY-2.14,z,m.bunting,-Math.PI/2);flag.castShadow=false;}
    const fenceFace=h.face(g,width-1,1.34,-16.04,1.79,0,m.meshFence,-Math.PI/2);fenceFace.castShadow=false;
    for(const y of [1.17,2.48])h.box(g,.11,.10,width-1,-16.10,y,0,m.steel);
    for(let z=-width/2+.65;z<width/2;z+=3.4)h.cyl(g,.075,.095,1.44,-16.1,1.80,z,m.steel,8);
    for(let a=-width/2;a<=width/2+.2;a+=11.3){
      for(const q of [-15.4,15.4])h.box(g,.32,roofY,.34,q,roofY/2,a,m.steel);
      h.beam(g,[-15.3,roofY-.2,a],[15.4,roofY+.8,a],.20,m.steel,8);
      h.beam(g,[-15.3,roofY-.3,a],[9.0,roofY-2.35,a],.13,m.steel,8);
      for(const q of [-13,0,10.8]){const y=base+(q-front)/step*rise;h.box(g,.68,Math.max(1,y),.78,q,Math.max(1,y)/2,a,m.stone);}
      for(const off of [-.67,0,.67])h.box(g,.15,.26,.48,-15.9,roofY-.75,a+off,m.lamp).castShadow=false;
      // Working warm pendants under the structure illuminate the spectator aisle.
      for(const xx of [-12.8,-2.7,7.8]){
        h.cyl(g,.045,.045,.91,xx,roofY-.57,a,m.dark,8);
        h.cyl(g,.22,.69,.34,xx,roofY-1.12,a,m.dark,16);
        h.ell(g,.49,.085,.49,xx,roofY-1.32,a,m.lamp,14).castShadow=false;
      }
      lightPool(h,g,m.glow,3.6,5.6,-13.6,1.405,a,false);
    }
    // Rear public concession wall below the upper seats, with actual
    // glazed door bays and brick pilasters facing the visitor concourse.
    h.box(g,1.0,9.4,width,12.4,4.7,0,m.brick);
    for(let a=-width/2+3;a<width/2-2;a+=7){
      h.box(g,.10,3.4,4.6,13.02,2.25,a,m.glass);h.box(g,.12,2.45,4.5,13.04,6.55,a,m.glass);
      for(const zz of [-1.6,0,1.6])h.box(g,.20,3.48,.13,13.20,2.25,a+zz,m.gold);
      h.box(g,.54,9.5,.48,13.1,4.75,a+3.1,m.wood);h.box(g,.45,.34,5.1,13.1,4.2,a,m.metal);
    }
    for(const q of [-15.0,12.0])for(let a=-width/2;a<width/2;a+=6)h.beam(g,[q,1.8,a],[q,1.8,Math.min(width/2,a+6)],.055,m.steel,7);
    const v=[],uv=[],idx=[],random=h.rng(4103+section*421);let people=0;
    for(let row=0;row<rowCount;row++)for(let a=-width/2+1.35;a<width/2-1.25;a+=.91){if((a+width/2)%19.3>16.0||random()<.075)continue;const standing=random()<.08;const variant=standing?12+Math.floor(random()*4):Math.floor(random()*12);crowdQuad(v,uv,idx,front+row*step+.96,base+row*rise+.39,a+(random()-.5)*.12,variant,.56,standing?1.81:1.42);people++;}
    const audience=geometry(h,g,v,uv,idx,crowd);audience.castShadow=false;audience.receiveShadow=false;
    merge(h.T,g);record(t,`stampede-stand-${section}`,section?'North grandstand':'South grandstand','grandstand',x+38.3,z,33.2,width+1.6,16.1,{people,stationRange:[start,end]});inventory.push({people,start,end});
  }t.stampedeGrandstands={stands:inventory,people:inventory.reduce((n,s)=>n+s.people,0)};
}

function pavilion(h,g,m,w,d,title,sub){
  h.box(g,w,.35,d,0,.20,0,m.stone);h.box(g,w,5.1,d,0,2.86,0,m.wood);h.gable(g,w+.65,2.6,d+.6,0,5.36,0,m.roof);
  const p=h.box(g,w*.51,.27,d+.7,w*.26,6.4,0,m.roof);p.rotation.z=-.30;const q=h.box(g,w*.51,.27,d+.7,-w*.26,6.4,0,m.roof);q.rotation.z=.30;
  for(let x=-w/2+2.1;x<w/2-1;x+=4.5){h.box(g,3.40,2.65,.16,x,2.25,d*.5+.08,m.glass);h.box(g,.13,2.72,.21,x,2.25,d*.5+.17,m.gold);h.box(g,3.72,.20,.18,x,3.78,d*.5+.12,m.stone);}
  h.box(g,w+.32,.30,3.3,0,4.48,d*.5+1.5,m.roof);
  for(const x of [-w*.42,0,w*.42])h.box(g,.32,4.5,.34,x,2.25,d*.5+2.75,m.wood);
  h.sign(g,title,w*.82,1.75,0,5.48,d*.5+.47,{bg:'#ad391c',fg:'#fff0bc',trim:'#efbc62',sub,font:'Georgia'});
  for(const x of [-w*.32,0,w*.32])h.box(g,.57,.17,.41,x,4.23,d*.5+1.56,m.lamp).castShadow=false;
}

function parkCar(h,g,m,x,z,yaw,serial){
  const palette=[0xad281b,0x28668d,0xe1b957,0xddd0b6,0x447551,0x4a4a50,0xaa5736,0x8c9baf,0x632829];m.carPaint??=palette.map(color=>new h.T.Phong({color,shininess:39,specular:0xe9dcc8}));
  const mat=m.carPaint[(serial*7+Math.floor(serial/5))%palette.length],a=h.group();g.add(a);a.position.set(x,.09,z);a.rotation.y=yaw;const pickup=serial%5===0,length=pickup?4.85:4.55;
  loft(h,a,[[-length/2,.79,.78,.34],[-length*.40,.82,.96,.37],[0,.85,.98,.41],[length*.42,.78,.90,.32],[length/2,.75,.75,.29]],mat,12);
  loft(h,a,[[pickup?-.48:-1.35,1.30,.70,.25],[-.47,1.47,.77,.40],[.48,1.47,.75,.39],[1.0,1.22,.67,.14]],m.carWindow,12);
  h.box(a,1.32,.12,pickup?.95:1.38,0,1.76,.05,serial%6===0?m.cream:mat);
  if(pickup)h.box(a,1.50,.07,1.45,0,1.10,-1.56,m.dark);
  for(const side of [-1,1])for(const z of [-1.47,1.45]){const tire=h.cyl(a,.40,.40,.25,side*.94,.42,z,m.rubber,12);tire.rotation.z=Math.PI/2;const hub=h.cyl(a,.22,.22,.07,side*1.085,.42,z,m.silver,12);hub.rotation.z=Math.PI/2;}
  h.box(a,1.64,.13,.14,0,.59,length/2,m.silver);h.box(a,1.65,.13,.14,0,.59,-length/2,m.silver);
  for(const side of [-1,1]){h.box(a,.22,.13,.08,side*.63,.89,length/2+.05,m.lamp);h.box(a,.22,.13,.08,side*.63,.90,-length/2-.05,m.red);}
}

function lot(h,t,m,crowd,x,z,w,d,id){
  const g=origin(h,t,{id,x,z});groundPad(h,g,w,d,0,0,m.asphalt);const cols=Math.floor(w/3.45)-1,rows=Math.min(4,Math.floor(d/12));let count=0;
  for(let j=0;j<rows;j++){
    const zz=(j-(rows-1)/2)*12.0;
    for(let i=0;i<cols;i++){
      const xx=(i-(cols-1)/2)*3.45;h.box(g,.10,.025,5.6,xx-1.72,.115,zz,m.white);
      if((i*3+j+2)%17===0)continue;parkCar(h,g,m,xx,zz,j%2?0:Math.PI,count+j*15);count++;
    }
  }
  for(const q of [-w/2+2.6,w/2-2.6])for(const zz of [-d/2+4,d/2-4])lightPost(h,g,m,q,zz,7.1);
  merge(h.T,g);record(t,id,'Full visitor parking court','parking',x,z,w,d,.12,{parkedVehicles:count});return count;
}

function venue(h,t,m,crowd){
  const root=origin(h,t,{id:'stampede-visitor-venue',x:0,z:0});root.position.y=t.groundAt?.(74.5,0)??-.10;
  gradedPad(h,t,root,42,248,74.5,0,m.court);gradedPad(h,t,root,8.5,283,102,0,m.asphalt,.15);
  for(const z of [-145,0,135])gradedPad(h,t,root,80,8.2,138,z,m.asphalt,.15);
  for(const q of [-1,1]){const g=origin(h,t,{id:q<0?'stampede-concession':'stampede-souvenirs',x:71,z:q*82,yaw:-Math.PI/2});pavilion(h,g,m,25,14,q<0?'LONGHORN BBQ':'RODEO GOODS',q<0?'RIBS · BEANS · SWEET TEA':'CAPS · PROGRAMS · FLAGS');merge(h.T,g);record(t,g.name,q<0?'Longhorn BBQ concession':'Rodeo goods concession','concession',71,q*82,14,25,8.0);}
  const center=origin(h,t,{id:'stampede-center-pavilion',x:63,z:0,yaw:-Math.PI/2});pavilion(h,center,m,22,22,'STAMPEDE','SPEEDWAY');merge(h.T,center);record(t,center.name,'Central trackside pavilion','pavilion',63,0,22,22,8.1);
  const ticket=origin(h,t,{id:'stampede-ticket-lobby',x:83,z:34,yaw:-Math.PI/2});pavilion(h,ticket,m,30,17,'TICKETS','RACE DAY ADMISSION');merge(h.T,ticket);record(t,ticket.name,'Public ticket lobby and guest services','ticket',83,34,17,30,8.3);
  const v=[],uv=[],idx=[],r=h.rng(411);for(let i=0;i<160;i++){const x=59+r()*30,z=-115+r()*230;if((Math.abs(z)<15&&x<76)||(Math.abs(z-34)<17&&x>72))continue;crowdQuad(v,uv,idx,x,.1,z,12+Math.floor(r()*4),r()*.85,1.75);}
  const visitors=geometry(h,root,v,uv,idx,crowd);visitors.castShadow=false;visitors.receiveShadow=false;
  for(let z=-116;z<=116;z+=18)lightPost(h,root,m,57,z,8.7);
  gradedPad(h,t,root,50,56,BULL.x,BULL.z,m.court,.12);
  gradedWalk(h,t,root,[77,-232],[104,-208],5.5,m.court);
  gradedPad(h,t,root,7,65,102,-174.5,m.asphalt,.15);gradedPad(h,t,root,13,6,106.5,-192,m.asphalt,.16);
  for(const [x,z] of [[31,-223],[73,-224],[31,-258],[75,-260]])lightPost(h,root,m,x,z,7.1);
  merge(h.T,root);
  let count=0;for(const [x,z,w,d,id] of [[144,-72,72,67,'stampede-parking-north'],[144,12,72,68,'stampede-parking-center'],[144,97,72,68,'stampede-parking-south'],[126,-186,44,48,'stampede-bull-visitor-parking']])count+=lot(h,t,m,crowd,x,z,w,d,id);
  record(t,'stampede-visitor-promenade','Connected public promenade and bull visitor walk','pedestrian-path',74.5,0,42,248,.1);
  record(t,'stampede-public-drive','Public parking drive and outer frontage','access-road',102,0,8.5,283,.1,{polyline:[[102,-145],[102,135]],width:8.5});
  record(t,'stampede-bull-pedestrian-walk','Bull plinth walk from visitor parking','pedestrian-path',90.5,-220,5.5,36.1,.1,{polyline:[[77,-232],[104,-208]],width:5.5});
  record(t,'stampede-bull-parking-access','Outer public parking approach to bull court','access-road',102,-174.5,7,65,.1,{polyline:[[102,-142],[102,-207]],width:7});
  t.stampedeFrontParking={vehicles:count};
}

export function buildStampedeFront(T,t){
  t.stampedeObjects??=[];const h=createHelpers(T),m=frontMaterials(h),crowd=atlasMaterial(h,t);
  const g=origin(h,t,BULL);plinth(h,g,m);longhorn(h,g,m);merge(T,g);
  record(t,BULL.id,'Stampede polished mechanical Texas longhorn monument','landmark',BULL.x,BULL.z,50,52,37.0,{yaw:BULL.yaw,horns:'Swept gold 40m span',plinth:'Illuminated sandstone pavilion',source:'Original articulated local mesh and materials'});
  stands(h,t,m,crowd);venue(h,t,m,crowd);
}
