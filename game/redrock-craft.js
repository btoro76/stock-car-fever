import {createHelpers} from './moonshine-assets/helper.mjs';
// Red Rock Canyon: original roadside sandstone geology, native vegetation,
// commercial architecture and an oversized animated diamondback scoring tower.
const TAU=Math.PI*2;
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const mix=(a,b,t)=>a+(b-a)*t;
const curve=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);

function smoothSections(points,sections){
  if(points.length<=2||points.length>=28)return [points,sections];
  const q=points.map((p,i)=>[...p,...(Array.isArray(sections[i])?sections[i]:[sections[i],sections[i]])]),out=[];
  for(let i=0;i<q.length-1;i++){
    const a=q[Math.max(0,i-1)],b=q[i],c=q[i+1],d=q[Math.min(q.length-1,i+2)];for(let j=0;j<4;j++)out.push(b.map((v,k)=>k>=3?Math.max(.008,curve(a[k],v,c[k],d[k],j/4)):curve(a[k],v,c[k],d[k],j/4)));
  }
  out.push(q.at(-1));return [out.map(v=>v.slice(0,3)),out.map(v=>v.slice(3))];
}

function mesh(h,g,vs,uv,ix,mat,colors=null){
  const q=new h.T.Geometry();q.setAttribute('position',new h.T.Attribute(new Float32Array(vs),3));q.setAttribute('uv',new h.T.Attribute(new Float32Array(uv),2));
  if(colors)q.setAttribute('color',new h.T.Attribute(new Float32Array(colors),3));q.setIndex(ix);q.computeVertexNormals();return h.mesh(g,q,mat);
}

// Parallel-transport frames keep tapering curves smooth without twists,
// including the spiral snake, natural arch, cactus limbs and yucca stalks.
function swept(h,g,points,sections,mat,opts={}){
  [points,sections]=smoothSections(points,sections);
  const T=h.T,n=opts.segments||24,vs=[],uv=[],ix=[],colors=opts.colors?[]:null;let u,distance=0;
  const totalLength=points.reduce((s,p,i)=>i?s+Math.hypot(...p.map((v,j)=>v-points[i-1][j])):s,0);
  for(let i=0;i<points.length;i++){
    const p=new T.Vec(...points[i]),a=new T.Vec(...points[Math.max(0,i-1)]),b=new T.Vec(...points[Math.min(points.length-1,i+1)]),t=b.sub(a).normalize();
    if(!u)u=new T.Vec(Math.abs(t.z)<.76?0:1,0,Math.abs(t.z)<.76?1:0).cross(t).normalize();else u.addScaledVector(t,-u.dot(t)).normalize();
    const v=t.clone().cross(u).normalize();if(i)distance+=Math.hypot(...points[i].map((a,j)=>a-points[i-1][j]));
    const section=Array.isArray(sections[i])?sections[i]:[sections[i],sections[i]],f=i/(points.length-1);
    for(let j=0;j<=n;j++){
      const angle=j*TAU/n,distort=opts.profile?opts.profile(angle,f):1;
      const q=p.clone().addScaledVector(u,Math.cos(angle)*section[0]*distort).addScaledVector(v,Math.sin(angle)*section[1]*distort);
      vs.push(q.x,q.y,q.z);uv.push(j/n,opts.worldUV?q.y/opts.worldUV:distance/Math.max(.1,totalLength)*(opts.repeat||1));
      if(colors){const lum=.92+.08*Math.cos(angle*2.3+f*8)+.075*Math.sin(f*64+angle*3);colors.push(lum,lum,lum);}
      if(i&&j){const k=i*(n+1)+j;ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1);}
    }
  }
  return mesh(h,g,vs,uv,ix,mat,colors);
}

function diamondbackArt(h){
  const map=h.tex('redrock-diamondback-scale-skin',1024,1024,(c,w,ht)=>{
    const r=h.rng(82041);const grad=c.createLinearGradient(0,0,w,0);for(const [s,col] of [[0,'#ad7b42'],[.16,'#d7a55b'],[.38,'#d9bf72'],[.50,'#f2dc9e'],[.62,'#d9bf72'],[.84,'#c79757'],[1,'#ad7b42']])grad.addColorStop(s,col);c.fillStyle=grad;c.fillRect(0,0,w,ht);
    for(let y=-110;y<ht+150;y+=170){const center=1024*.50,xRadius=194,yRadius=77;c.beginPath();c.moveTo(center,y-yRadius);c.lineTo(center+xRadius,y);c.lineTo(center,y+yRadius);c.lineTo(center-xRadius,y);c.closePath();c.fillStyle='#483b27';c.fill();c.strokeStyle='#f0d999';c.lineWidth=13;c.stroke();c.beginPath();c.moveTo(center,y-yRadius*.78);c.lineTo(center+xRadius*.8,y);c.lineTo(center,y+yRadius*.78);c.lineTo(center-xRadius*.8,y);c.closePath();c.strokeStyle='#ba8c4f';c.lineWidth=5;c.stroke();
      for(const x of [165,859]){const Y=y+86;c.beginPath();c.moveTo(x,Y-43);c.lineTo(x+85,Y);c.lineTo(x,Y+43);c.lineTo(x-85,Y);c.closePath();c.fillStyle='#563b27';c.fill();c.lineWidth=9;c.strokeStyle='#f1ce86';c.stroke();c.beginPath();c.moveTo(x,Y-29);c.lineTo(x+58,Y);c.lineTo(x,Y+29);c.lineTo(x-58,Y);c.closePath();c.strokeStyle='#9c5f39';c.lineWidth=4;c.stroke();}}
    // Scales follow body direction. Curved top lip and tiny shadow edge
    // catch real light at the oversized mascot's 200–400 px footprint.
    for(let j=0;j<50;j++)for(let i=0;i<54;i++){
      const x=i*20+(j%2)*10,y=j*21.5;
      c.strokeStyle='#46372158';c.lineWidth=1.1; c.beginPath();c.moveTo(x-8,y-6);c.quadraticCurveTo(x,y+9,x+8,y-6);c.stroke();
      c.strokeStyle='#fff0aa48';c.beginPath();c.moveTo(x-8,y-7.5);c.quadraticCurveTo(x,y+7,x+8,y-7.5);c.stroke();
      if(r()<.19){c.fillStyle='#56492b3b';c.fillRect(x-2,y-7,2,2);}
    }
  });map.wrapT=h.T.repeat;map.wrapS=h.T.repeat;return map;
}

function rattlesnakeTower(kit){
  const {h,update}=kit,T=h.T,g=h.group(),stone=h.mat('#b67e55','stone'),frame=h.mat('#636769','metal'),dark=h.mat('#372c27','metal');
  const skin=diamondbackArt(h),snake=new (T.Phong||T.Lit)({map:skin,color:0xffe5bc,...(T.Phong?{shininess:6,specular:0x74634e,bumpMap:skin,bumpScale:.055}:{})});
  h.cyl(g,14.5,15.5,1.1,0,.55,0,stone,44);h.cyl(g,13.2,13.9,.65,0,1.42,0,h.mat('#a45a40','stone'),40);
  // Proper structural scoring octagon through the coils, with an operator cab and rail.
  h.cyl(g,4.25,5.05,21.5,0,12.6,0,h.mat('#ad9981','concrete'),8);
  h.cyl(g,4.86,4.86,.85,0,23.6,0,dark,8);h.cyl(g,5.6,5.6,3.8,0,25.5,0,h.mat('#3d5960','glass'),8);
  h.cyl(g,5.9,5.98,.46,0,27.56,0,frame,8);h.cyl(g,.8,5.85,1.9,0,28.7,0,h.mat('#914d33','metal'),8);
  const scoreMap=h.tex('redrock-scoring-tower-original-display',512,1024,(c,w,ht)=>{
    c.fillStyle='#24292b';c.fillRect(0,0,w,ht);c.fillStyle='#c18d63';c.fillRect(0,0,w,13);c.fillRect(0,ht-13,w,13);
    c.textAlign='center';c.fillStyle='#ffe4a0';c.font='900 80px Impact,Arial Black';c.fillText('LAP',w/2,108);c.fillStyle='#faba48';c.font='900 164px monospace';c.fillText('01',w/2,270);
    const nums=['08','24','77','19','04'];for(let i=0;i<5;i++){const y=320+i*124;c.fillStyle=i%2?'#49352a':'#3b3530';c.fillRect(18,y,476,102);c.font='900 52px Arial Black';c.fillStyle='#efc581';c.fillText(String(i+1),82,y+66);c.font='900 84px monospace';c.fillStyle='#ffc958';c.fillText(nums[i],318,y+77);}
  });
  for(const y of [5.1,21.9])h.box(g,6.45,.47,5.5,0,y,6.6,frame);const mScore=new T.Basic({map:scoreMap});
  h.box(g,6.55,17.5,1,0,13.6,8.95,dark);h.face(g,6.0,16.6,0,13.65,9.5,mScore);
  // Hand-painted shoulder badge, real steel cab rails and copper finish band.
  h.sign(g,'RATTLE & RACE',10.9,2.3,0,3.25,12.38,{bg:'#49281c',fg:'#ffe0a0',sub:'RED ROCK CANYON SPEEDWAY',trim:'#dfac62'});
  for(let k=0;k<16;k++){const a=k*TAU/16,b=(k+1)*TAU/16;h.beam(g,[5.75*Math.cos(a),24.1,5.75*Math.sin(a)],[5.75*Math.cos(b),24.1,5.75*Math.sin(b)],.11,frame,6);h.beam(g,[5.75*Math.cos(a),23.68,5.75*Math.sin(a)],[5.75*Math.cos(a),24.7,5.75*Math.sin(a)],.08,frame,6);}
  // The snake coils around but does not obscure the score face completely.
  // It begins in a broad rattle at the front and wraps four rising turns.
  const p=[],r=[];for(let i=0;i<=160;i++){
    const f=i/160,a=.42+f*TAU*3.15,radius=mix(9.7,5.4,Math.min(1,f*1.5))+.4*Math.sin(f*TAU*2);
    p.push([Math.cos(a)*radius,2.4+f*23.7,Math.sin(a)*radius]);const thickness=(.73+1.42*Math.sin(Math.PI*Math.min(.95,f+.05))+.68*f);r.push([thickness,thickness*.83]);
  }
  const last=p.at(-1),neck=[[last[0],last[1],last[2]],[last[0]*.88,29.2,last[2]+.8],[last[0]*.50,33.2,2.8],[0,34.4,5.2],[0,34.9,8.1],[0,35.1,10.5]];
  p.push(...neck.slice(1));r.push([2.12,1.85],[2.2,1.95],[2.55,2.0],[2.9,2.22],[3.3,2.18]);
  swept(h,g,p,r,snake,{segments:36,repeat:6.6,profile:(a,f)=>1+.014*Math.cos(a*9+f*47)});
  // Rattle's alternating interlocking chambers taper into the coil.
  const tail=[];for(let i=0;i<6;i++){const radius=1.13-.11*i,x=10.1+i*.85,z=3.7+i*.46;const piece=h.ell(g,radius,1.08-.10*i,1.06-.10*i,x,2.35+i*.13,z,h.mat(i%2?'#c88640':'#d6ad69','stone'),17);piece.rotation.y=.35;tail.push(piece);}
  const headArt=h.tex('redrock-sculpted-diamondback-head',512,768,(c,w,ht)=>{
    const r=h.rng(9841),grad=c.createLinearGradient(0,0,w,0);grad.addColorStop(0,'#c1a66b');grad.addColorStop(.23,'#b08c50');grad.addColorStop(.50,'#7d5938');grad.addColorStop(.77,'#b08c50');grad.addColorStop(1,'#c1a66b');c.fillStyle=grad;c.fillRect(0,0,w,ht);
    for(let y=-14;y<ht+20;y+=25)for(let x=-14;x<w+20;x+=28){ const px=x+(Math.floor(y/25)%2)*14,py=y;c.beginPath();c.moveTo(px-13,py-8);c.quadraticCurveTo(px,py+18,px+13,py-8);c.strokeStyle='#4e37285e';c.lineWidth=1.6;c.stroke();c.beginPath();c.moveTo(px-12,py-9);c.quadraticCurveTo(px,py+14,px+12,py-9);c.strokeStyle='#f6d2a047';c.lineWidth=1.1;c.stroke();if(r()<.24){c.fillStyle='#66432e3e';c.fillRect(px-2,py-6,3,3);}}
  });
  const headMat=new (T.Phong||T.Lit)({map:headArt,color:0xffe9bb,...(T.Phong?{shininess:6,specular:0x645a46,bumpMap:headArt,bumpScale:.04}:{})}),jawMat=h.mat('#dec48c','paint'),darkSkin=h.mat('#6a5131','paint'),mouth=h.mat('#813f32','paint');
  // Wedge-shaped head sculpted from varying continuous sections. Brow rises
  // high over the gold vertical pupils and the muzzle projects forward.
  const head=h.group();head.position.set(0,35.1,8.6);g.add(head);
  const skullPoints=[[0,-.10,-.2],[0,.12,1],[0,.26,2.8],[0,.17,4.3],[0,-.06,5.75],[0,-.08,6.7]];
  swept(h,head,skullPoints,[[1.66,2.74],[1.98,3.16],[1.78,3.66],[1.35,3.06],[.87,2.24],[.06,.05]],headMat,{segments:36});
  // Distinct cream jaw under a dark curved lip preserves a charismatic wide smile.
  swept(h,head,[[0,-1.20,.5],[0,-1.36,2.3],[0,-1.37,4.0],[0,-.96,5.7],[0,-.70,6.65]],[[.73,2.5],[.84,3.11],[.71,2.77],[.46,1.97],[.03,.03]],jawMat,{segments:30});
  const eyeGold=h.mat('#ffcf59','paint'),black=h.mat('#262020','paint'),ivory=h.mat('#f5ead2','paint');
  for(const side of [-1,1]){
    const q=h.ell(head,1.10,.79,.47,side*2.93,.80,3.3,darkSkin,20);q.rotation.y=side*.5;
    const e=h.ell(head,.83,.67,.46,side*3.06,.75,3.68,eyeGold,20);e.rotation.y=side*.51;
    const pup=h.ell(head,.17,.58,.29,side*3.32,.73,4.0,black,14);pup.rotation.y=side*.51;h.ell(head,.11,.12,.1,side*3.25,.97,4.25,ivory,10);
    swept(h,head,[[side*2.0,1.5,2.9],[side*2.98,1.65,3.33],[side*3.64,1.4,3.45]],[.33,.39,.15],darkSkin,{segments:14});
    h.ell(head,.29,.15,.12,side*1.44,.05,6.4,black,14);
    swept(h,head,[[side*2.82,-.66,2.24],[side*2.72,-.73,4.25],[side*1.9,-.61,5.98],[side*.35,-.65,6.68]],[.10,.105,.085,.045],mouth,{segments:10});
  }
  // Flicking forked red tongue, often visible as the mascot is approached.
  const tongue=h.group();tongue.position.set(0,-.62,6.35);head.add(tongue);
  swept(h,tongue,[[0,0,0],[0,-.05,1.35],[0,-.10,2.95]],[[.36,.13],[.28,.11],[.20,.08]],mouth,{segments:12});
  for(const d of [-1,1])swept(h,tongue,[[0,-.1,2.9],[d*.25,-.12,3.5],[d*.5,-.11,4.15]],[.13,.087,.005],h.mat('#c85740','paint'),{segments:9});
  update(t=>{tongue.scale.z=.22+.78*Math.max(0,Math.sin(t*2.1))**2;});
  return g;
}

function rockMat(h){
  const map=h.canyonTexture("sandstone");return new (h.T.Phong||h.T.Lit)({map,color:0xffead4,vertexColors:true,...(h.T.Phong?{shininess:3,specular:0x463425,bumpMap:map,bumpScale:.20}:{})});
}

// Mesa/butte surface with irregular silhouettes and shared horizontal strata.
// Width ratios determine overhangs, ledges, pedestal erosion and mesa crowns.
function formation(h,g,config,mat){
  const {x=0,z=0,y=-4,rx,rz,height,profile,seed}=config,r=h.rng(seed),n=config.detail||36,vs=[],uv=[],ix=[],colors=[];
  const lobes=Array.from({length:7},()=>.025+r()*.17);
  const ring=[];
  for(let k=0;k<profile.length-1;k++){
    const a=profile[k],b=profile[k+1];for(let j=0;j<3;j++){
      const f=j/3,h=mix(a[0],b[0],f),w=mix(a[1],b[1],f),d=mix(a[2]??a[1],b[2]??b[1],f);
      ring.push({f:h,scaleX:w*(1+(j?(.012*Math.sin(seed+k*8+j)):0)),scaleZ:d});
    }
  }
  const lastProfile=profile.at(-1);ring.push({f:lastProfile[0],scaleX:lastProfile[1],scaleZ:lastProfile[2]??lastProfile[1]});
  for(let k=0;k<ring.length;k++){
    const v=ring[k],f=v.f;for(let j=0;j<=n;j++){
      const a=j*TAU/n,rough=1+lobes[0]*Math.sin(a*3+seed*.003)+lobes[1]*Math.cos(a*7+f*1.7)+lobes[2]*Math.sin(a*9+f*3.1)+.025*Math.cos(a*13+f*8.4)+.012*Math.sin(a*13+f*38);
      const warp=height*(.026*Math.sin(a*4+f*1.6)+.023*Math.cos(a*6+seed)+.006*Math.cos(a*10+f*45))*(k===0?0:k===ring.length-1?.25:1);
      const shiftX=rx*(f*.17*Math.sin(seed*.06)+.06*Math.sin(f*9)),shiftZ=rz*(f*.18*Math.cos(seed*.03)+.047*Math.sin(f*7));
      const px=x+rx*v.scaleX*Math.cos(a)*rough+shiftX,pz=z+rz*v.scaleZ*Math.sin(a)*rough+shiftZ,py=y+f*height+warp;
      vs.push(px,py,pz);uv.push(j/n*(Math.PI*(rx+rz))/42,py/38);const q=.84+.13*Math.cos(a*2+f*7)+.075*Math.sin(a*7+f*10);const seam=.5+.5*Math.cos(py*1.22+.27*Math.sin(px*.23)),light=(.68+.32*Math.sin(a-1.7))*(.74+f*.33);
 const stratum=1+.26*Math.sin(py*.43)+seam*.23;
 colors.push(q*light*stratum*1.13,q*light*stratum*(1.04+seam*.29),q*light*(1.06+seam*.48));
      if(k&&j){const b=k*(n+1)+j;ix.push(b-n-2,b,b-n-1,b-n-2,b-1,b);}
    }
  }
  const start=vs.length/3,last=ring.length-1;vs.push(x+rx*.12,y+height,z+rz*.08);uv.push(.5,(y+height)/38);colors.push(.96,.96,.96);for(let j=0;j<n;j++){const a=last*(n+1)+j;ix.push(a,start,a+1);}
  return mesh(h,g,vs,uv,ix,mat,colors);
}
const mesaProfile=[[0,1],[.12,.94],[.19,.81],[.23,.82],[.28,.70],[.39,.68],[.43,.75],[.45,.79],[.50,.72],[.62,.66],[.68,.73],[.75,.64],[.84,.64],[.91,.67],[.98,.63],[1,.52]];
const spireProfile=[[0,1],[.12,.94],[.20,.76],[.25,.69],[.30,.76],[.35,.61],[.42,.56],[.5,.63],[.56,.55],[.66,.49],[.71,.55],[.82,.44],[.90,.33],[.97,.22],[1,.09]];

function canyonMesa(kit,seed,variant){
  const {h}=kit,g=h.group(),mat=rockMat(h),r=h.rng(seed);
  const formations=variant===1?[[-32,-8,28,23,49],[16,-16,24,27,65],[31,9,17,15,38],[0,21,21,18,24]]:[[-22,-7,25,25,62],[18,-10,31,29,54],[38,3,17,19,35],[-7,28,24,16,28]];
  for(let j=0;j<formations.length;j++){const [x,z,rx,rz,height]=formations[j];formation(h,g,{x,z,rx,rz,height,y:-8,profile:j===2?spireProfile:mesaProfile,seed:seed+j*13},mat);}
  // Fallen talus at the toe establishes geological contact and a distinct
  // scale relation between the formations and their cacti.
  for(let j=0;j<15;j++){const a=j*2.399,radius=22+r()*28,x=Math.cos(a)*radius,z=Math.sin(a)*radius+10;formation(h,g,{x,z,rx:2+r()*4,rz:2+r()*4,height:3+r()*6,profile:spireProfile,seed:seed*7+j},mat);}
  return g;
}

function naturalArch(kit){
  const {h}=kit,g=h.group(),mat=rockMat(h),points=[],sections=[];
  // Asymmetric spanning cross-section, with a true walk-through aperture.
  for(let i=0;i<=30;i++){
    const f=i/30,a=Math.PI*(1-f),x=24*Math.cos(a)+2.0*Math.sin(f*TAU),y=-3+32*Math.sin(a)**.80,z=-.8+3*Math.sin(f*Math.PI*1.7);
    points.push([x,y,z]);const thick=6.4-1.9*Math.sin(a)+.95*Math.sin(f*TAU*2.4)+.44*Math.sin(f*TAU*5.0);sections.push([thick,thick*.84+1.35*Math.cos(f*TAU)]);
  }
  swept(h,g,points,sections,mat,{segments:34,worldUV:38,colors:true,profile:(a,f)=>1+.055*Math.cos(a*7+f*27)+.044*Math.sin(a*11+f*8)+.063*Math.sin(a*3+f*4)});
  for(const d of [-1,1]){
    formation(h,g,{x:d*24,z:1.0,rx:9.5,rz:9.2,height:16.0,profile:mesaProfile,seed:91+d*8},mat);
    formation(h,g,{x:d*30,z:-5,rx:9.1,rz:8.5,height:12.0,profile:spireProfile,seed:111+d*8},mat);
  }
  for(const [i,x,z] of [[0,-11,8],[1,-29,8],[2,19,10],[3,34,1],[4,-35,-3]])formation(h,g,{x,z,rx:2.9+(i%2),rz:2.5,height:3.7+i*.6,profile:spireProfile,seed:77+i},mat);
  return g;
}

function hoodoos(kit){
  const {h}=kit,g=h.group(),mat=rockMat(h);
  const balanced=[[0,.95],[.15,.81],[.25,.65],[.35,.42],[.47,.34],[.53,.43],[.57,.65],[.63,.93],[.73,1],[.82,.87],[.91,.72],[.98,.43],[1,.21]];
  for(const [i,x,z,w,d,height] of [[0,-17,-1,9,7,31],[1,6,-7,10,8,43],[2,23,8,7,6,25],[3,-4,11,6,5,18],[4,-28,11,5,4,14]]){
    formation(h,g,{x,z,rx:w,rz:d,height,profile:i%2?balanced:spireProfile,seed:8+i*121},mat);
  }
  return g;
}

function cactusMaterial(h){
  const map=h.tex('redrock-saguaro-epidermal-texture',512,1024,(c,w,ht)=>{
    const r=h.rng(9703),grad=c.createLinearGradient(0,0,0,ht);grad.addColorStop(0,'#9baf5b');grad.addColorStop(.45,'#6f914c');grad.addColorStop(1,'#536b3f');c.fillStyle=grad;c.fillRect(0,0,w,ht);
    for(let i=0;i<12;i++){const x=i*w/12,cg=c.createLinearGradient(x,0,x+w/12,0);cg.addColorStop(0,'#2e593977');cg.addColorStop(.42,'#e6df8562');cg.addColorStop(1,'#3e69445c');c.fillStyle=cg;c.fillRect(x,0,w/12,ht);for(let y=30;y<ht;y+=58){c.fillStyle='#6b6041';c.beginPath();c.ellipse(x+2,y,1.7,4.3,0,0,TAU);c.fill();}}
    for(let i=0;i<2600;i++){const x=r()*w,y=r()*ht;c.fillStyle=i%2?'#eedb8b25':'#355d3720';c.fillRect(x,y,1+r()*3.5,1+r()*2.1);}
  });return new (h.T.Phong||h.T.Lit)({map,color:0xe8f4ae,...(h.T.Phong?{shininess:8,specular:0x527346,bumpMap:map,bumpScale:.05}:{})});
}

function saguaro(h,g,seed,scale=1){
  const r=h.rng(seed),mat=cactusMaterial(h),q=h.group();q.scale.setScalar(scale);g.add(q);
  const ht=8.5+r()*4.5,profile=(a,f)=>1+.105*Math.cos(a*12+f*.13);
  swept(h,q,[[0,-.5,0],[0,.4,0],[.05,ht*.23,-.02],[.16,ht*.46,.13],[.22,ht*.66,.21],[.18,ht*.83,.22],[.18,ht*.965,.22],[.18,ht,.22]],[[.68,.64],[.69,.68],[.67,.66],[.63,.61],[.59,.57],[.54,.51],[.36,.34],[.012,.012]],mat,{segments:15,profile});
  for(const d of [-1,1]){
    const f=.31+r()*.27,lift=ht*(.34+r()*.22),length=1.4+r()*.55,z=.3+(r()-.5)*.6,y=ht*f;
    const points=[[d*.4,y,0],[d*.91,y-.04,z*.45],[d*length,y+.52,z],[d*(length+.30),y+1.36,z+.2],[d*(length+.25),y+lift*.74,z+.22],[d*(length+.22),y+lift,z+.25],[d*(length+.22),y+lift+.18,z+.25]];
    swept(h,q,points,[.43,.46,.47,.45,.39,.31,.008],mat,{segments:12,profile});
    if(seed%3===0){const p=points.at(-1),petal=h.mat('#edaf57','paint');for(let j=0;j<6;j++)h.ell(q,.15,.12,.19,p[0]+.22*Math.cos(j*TAU/6),p[1]+.1,p[2]+.22*Math.sin(j*TAU/6),petal,9);}
  }
  return q;
}

function pricklyPear(h,g,x,z,seed,s=1){
  const r=h.rng(seed),pad=h.mat('#83a051','leaf'),light=h.mat('#b5b55d','leaf'),mat=h.mat('#b94a38','paint');
  for(let i=0;i<6;i++){
    const a=r()*TAU,d=.3+r()*.45,y=.6+r()*.55;const p=h.ell(g,(.28+r()*.16)*s,(.83+r()*.31)*s,.18*s,x+Math.cos(a)*d*s,y*s,z+Math.sin(a)*d*s,i%3?pad:light,13);p.rotation.z=Math.cos(a)*(.35+r()*.22);p.rotation.y=a;
    if(i%3===0)h.ell(g,.10*s,.18*s,.11*s,p.position.x,p.position.y+(p.scale.y*.98),p.position.z,mat,9);
  }
}

function yucca(h,g,x,z,seed,s=1){
  const r=h.rng(seed),mat=h.mat('#9fae79','leaf',{side:h.T.double}),vs=[],uv=[],ix=[];for(let i=0;i<24;i++){
    const a=i*2.399+r()*.25,l=(.92+r()*1.1)*s,dx=Math.cos(a),dz=Math.sin(a),width=.12*s,ht=(.55+r()*.86)*s,b=vs.length/3;
    vs.push(x,0.06,z,x+dx*l*.48-dz*width,ht*.47,z+dz*l*.48+dx*width,x+dx*l,ht,z+dz*l,x+dx*l*.48+dz*width,ht*.52,z+dz*l*.48-dx*width);uv.push(.5,0,0,.5,.5,1,1,.5);ix.push(b,b+1,b+2,b,b+2,b+3);
  }mesh(h,g,vs,uv,ix,mat);if(seed%2===0){h.beam(g,[x,.1,z],[x+.22*s,2.7*s,z],.055*s,h.mat('#968444','bark'),8);for(let j=0;j<9;j++)h.ell(g,.12*s,.16*s,.11*s,x+.15*s+Math.cos(j*2.4)*.16*s,(1.7+j*.12)*s,z+Math.sin(j*2.4)*.16*s,h.mat('#fbf1be','paint'),8);}
}

function cactusGarden(kit,seed){
  const {h}=kit,g=h.group(),r=h.rng(seed),stones=rockMat(h);
  for(let i=0;i<4;i++){const q=saguaro(h,g,seed+i*17,.73+r()*.65);q.position.set(-8+i*5.2,0,-2+r()*7);q.rotation.y=r()*TAU;}
  for(let i=0;i<5;i++){const x=-9+i*4.0,z=6+r()*2;pricklyPear(h,g,x,z,seed+i,.86+r()*.45);yucca(h,g,x+1.7,z+1.0,seed+i*13,1);}
  for(let i=0;i<5;i++){const x=-10+i*4.6,z=-5-r()*3;formation(h,g,{x,z,rx:1.1+r(),rz:.9+r(),height:1.5+r()*1.7,seed:seed+i,profile:spireProfile,y:-.35},stones);}
  return g;
}

function adobeMaterial(h){
  const map=h.tex('redrock-original-adobe-plaster',512,512,(c,w,ht)=>{const r=h.rng(1113);c.fillStyle='#d4aa76';c.fillRect(0,0,w,ht);for(let k=0;k<2500;k++){c.fillStyle=k%2?'#6d47301b':'#fff1cb38';c.fillRect(r()*w,r()*ht,1+r()*5,1+r()*3);}for(let i=0;i<9;i++){const x=r()*w,y=r()*ht;c.strokeStyle='#8b664430';c.lineWidth=1.3;c.beginPath();c.moveTo(x,y);c.lineTo(x+8,y+21);c.lineTo(x+3,y+40);c.stroke();}});return new (h.T.Phong||h.T.Lit)({map,color:0xffe7bd,...(h.T.Phong?{shininess:4,bumpMap:map,bumpScale:.055}:{})});
}

function adobeBuilding(kit){
  const {h}=kit,g=h.group(),walls=adobeMaterial(h),wood=h.mat('#785737','wood'),turq=h.mat('#408877','wood'),roof=h.mat('#a35237','roof'),dark=h.mat('#43342b','wood');
  h.box(g,27,.48,17,0,.24,0,h.mat('#b08757','stone'));
  h.box(g,19,6.1,10.3,-1,3.52,-1,walls);h.box(g,6,4.7,7.8,11.5,2.83,-2.1,walls);
  // Authentic parapet steps, thicker corners and shaded entrance under vigas.
  for(const [x,w,ht] of [[-8.25,4.5,1.15],[-3.65,4.7,.82],[1.0,4.5,1.24],[5.65,4.7,.82],[9.4,1.6,.74]])h.box(g,w,ht,.62,x,6.63+ht*.5,4.06,walls);
  for(const d of [-1,1])h.box(g,.6,.92,10.6,-1+d*9.4,7.05,-1,walls);
  h.box(g,19.4,.13,10.15,-1,6.7,-1,roof);
  for(let j=0;j<9;j++)h.cyl(g,.19,.20,1.25,-10+j*2.13,5.85,4.4,wood,10).rotation.x=Math.PI/2;
  h.box(g,18.8,.24,4.4,-1,4.13,6.1,wood);h.box(g,19.05,.27,.24,-1,4.07,8.25,turq);
  for(const x of [-10,-5,3,8]){h.box(g,.34,3.8,.35,x,2.11,8.0,wood);h.box(g,.8,.19,.4,x,3.76,8.0,wood);}
  for(const x of [-6.9,5.4,11.5]){h.box(g,3.25,2.46,.22,x,2.85,x>10?1.85:4.2,turq);h.box(g,2.86,2.08,.27,x,2.85,x>10?1.95:4.31,h.mat('#33504c','glass'));h.box(g,.13,2.16,.29,x,2.86,x>10?2:4.47,turq);h.box(g,2.9,.13,.29,x,2.86,x>10?2:4.47,turq);}
  h.box(g,3.1,3.45,.21,-1,2.11,4.24,dark);h.box(g,3.29,.34,.29,-1,3.87,4.37,turq);for(const d of [-1,1])h.box(g,.22,3.45,.26,-1+d*1.55,2.11,4.37,turq);
  h.sign(g,'CACTUS CORNER',16.2,1.65,-1,5.32,4.26,{bg:'#875036',fg:'#fff1c5',sub:'TRADING POST • RUGS • POTTERY • ROOT BEER',trim:'#c0d4a1'});
  const textile=h.tex('redrock-trading-post-woven-blankets',512,384,(c,w,ht)=>{c.fillStyle='#e8c792';c.fillRect(0,0,w,ht);const cols=['#537c72','#a74a35','#e2ad63','#785137','#dedbaf'];for(let y=0;y<ht;y+=18){c.fillStyle=cols[Math.floor(y/18)%cols.length];c.fillRect(0,y,w,13);}for(let x=-20;x<w;x+=106){c.beginPath();c.moveTo(x+53,54);c.lineTo(x+102,ht/2);c.lineTo(x+53,ht-54);c.lineTo(x+4,ht/2);c.closePath();c.fillStyle='#3e685f';c.fill();c.strokeStyle='#f2d28d';c.lineWidth=8;c.stroke();}});
  const blanket=new h.T.Lit({map:textile,color:0xfff3d5,side:h.T.double});h.face(g,3.2,2.2,-9.2,2.04,8.08,blanket);h.face(g,2.6,2.25,6.7,2.04,8.08,blanket);
  for(let i=0;i<5;i++){const x=8.7+i*.92,z=6.5-(i%2)*.8;h.ell(g,.46,.66,.46,x,.97,z,h.mat(i%2?'#ad633d':'#bd8650','stone'),14);h.cyl(g,.24,.33,.21,x,1.48,z,dark,12);}
  for(let i=0;i<3;i++)pricklyPear(h,g,-12.4+i*.9,-4.7,42+i,.77);return g;
}

function mineYard(kit){
  const {h,update}=kit,g=h.group(),timber=h.mat('#816248','wood'),iron=h.mat('#65645a','metal'),red=h.mat('#a44e36','metal'),pad=h.mat('#b18159','stone');
  h.box(g,27,.32,15,0,.16,0,pad);
  for(const d of [-1,1])for(const z of [-1,1]){
    h.beam(g,[d*4.9,.0,z*3.9],[d*2.5,14.6,z*2.8],.38,timber,8);h.beam(g,[d*4.9,.0,z*3.9],[-d*2.5,14.6,z*2.8],.23,timber,8);h.beam(g,[d*4.9,.0,z*3.9],[d*2.5,14.6,-z*2.8],.21,timber,8);
  }
  h.box(g,11.2,.54,9.2,0,7,0,timber);h.box(g,6.9,.52,7.1,0,14.7,0,timber);h.box(g,8.65,.36,8.1,0,18.2,0,red);
  for(const d of [-1,1]){h.box(g,.34,3.5,.34,d*3,16.37,-3.1,timber);h.box(g,.34,3.5,.34,d*3,16.37,3.1,timber);}
  const wheel=h.group();wheel.position.set(0,16.2,3.2);g.add(wheel);const rim=[];for(let i=0;i<=32;i++){const a=i*TAU/32;rim.push([1.8*Math.cos(a),1.8*Math.sin(a),0]);}swept(h,wheel,rim,rim.map(()=>.12),iron,{segments:8});for(let i=0;i<8;i++){const a=i*TAU/8;h.beam(wheel,[0,0,0],[1.8*Math.cos(a),1.8*Math.sin(a),0],.10,iron,6);}h.ell(wheel,.34,.34,.24,0,0,.0,iron,10);
  h.beam(g,[0,14.2,3.2],[0,.7,3.2],.095,iron,7);h.beam(g,[0,16.2,3.2],[1.0,3.5,-1.1],.085,iron,7);
  const shack=h.group();shack.position.set(9,.1,-2);g.add(shack);h.box(shack,8.0,4.3,5.8,0,2.15,0,timber);h.gable(shack,8.2,2.2,6.1,0,4.3,0,timber);for(const d of [-1,1]){const p=h.box(shack,4.95,.25,7.1,d*2.12,5.43,0,red);p.rotation.z=-d*.48;}h.box(shack,2.9,2.75,.15,0,1.37,2.95,h.mat('#4d382a','wood'));h.sign(shack,'SNAKE OIL MINE',7.2,1.3,0,3.48,3.05,{bg:'#59382e',fg:'#ffd794',sub:'GOLD • COPPER • BAD ADVICE'});
  for(let j=0;j<11;j++)h.box(g,1.62,.15,.38,-7+j*1.46,.37,5.5,timber);for(const d of [-1,1])h.box(g,15.6,.12,.11,.36,.49,5.5+d*.53,iron);
  for(const [x,z] of [[-5,5.5],[4.5,5.5]]){h.box(g,2.7,.27,1.5,x,.79,z,iron);h.box(g,2.65,.75,.18,x,1.25,z-.65,red);h.box(g,2.65,.75,.18,x,1.25,z+.65,red);for(const side of [-1,1]){h.box(g,.17,.75,1.3,x+side*1.28,1.25,z,red);for(const zz of [-.56,.56])h.cyl(g,.37,.37,.18,x+side*.86,.52,z+zz,iron,14).rotation.x=Math.PI/2;}}
  h.sign(g,'RED ROCK MINE',14.2,2.6,0,11.8,4.26,{bg:'#713119',fg:'#ffdd88',sub:'COPPER   •   GOLD'});
  update(t=>wheel.rotation.z=t*.47);return g;
}

function motel(kit){
  const {h}=kit,g=h.group(),plaster=adobeMaterial(h),trim=h.mat('#4c887d','metal'),wood=h.mat('#99714d','wood'),roof=h.mat('#aa5839','roof'),glass=h.mat('#436b69','glass');
  h.box(g,31,.22,16,0,.11,0,h.mat('#b58866','concrete'));
  h.box(g,23.5,5.5,8.4,-1,2.95,-1.5,plaster);h.box(g,24.1,.46,9,-1,5.94,-1.5,roof);
  for(let i=0;i<5;i++){const x=-10.1+i*4.7;h.box(g,2.20,3.0,.13,x,1.71,2.78,wood);h.box(g,1.05,1.85,.17,x+1.58,2.17,2.88,trim);h.box(g,.83,1.61,.18,x+1.58,2.17,2.93,glass);h.box(g,4.38,.24,3.1,x,3.5,4.3,trim);h.box(g,.19,3.4,.23,x-2.0,1.76,5.6,trim);}
  for(let i=0;i<5;i++){
    const x=-10.1+i*4.7;
    h.box(g,4.7,3.7,8.4,x,7.97,-1.5,plaster);
    h.box(g,4.88,.41,9.7,x,9.98,-1.35,roof);
    h.box(g,3.79,2.39,.19,x,7.88,2.77,glass);
    for(const d of [-1.87,0,1.87])h.box(g,.14,2.69,.24,x+d,7.88,2.86,wood);
    h.box(g,4.77,.22,2,x,6.32,3.59,trim);
    h.box(g,4.77,.11,.13,x,7.65,4.5,wood);
    for(let k=-2;k<2.3;k+=.59)h.box(g,.09,1.32,.11,x+k,6.98,4.5,wood);
  }
  const neon=h.mat('#ffc960',{emissive:0xdb8218,emissiveIntensity:.65}),teal=h.mat('#a3dfc3',{emissive:0x428f69,emissiveIntensity:.5});
  h.cyl(g,.40,.55,13,-13,6.5,5.7,h.mat('#7d6651','metal'),10);h.box(g,5.7,7.5,.42,-13,12.5,5.75,h.mat('#88402f','metal'));
  h.sign(g,'HISS & TELL',11.5,4.9,-13,14.9,6.00,{bg:'#bc2317',fg:'#fff7ae',sub:'MOTEL',trim:'#c49b69'});
  for(let i=0;i<3;i++)h.box(g,4.65,.17,.14,-13,11-i*.83,6.10,i%2?neon:teal);
  const glowMap=h.tex('redrock-motel-neon-wall-cast',512,128,(c,w,ht)=>{c.fillStyle='#d1a577';c.fillRect(0,0,w,ht);for(let x=0;x<w;x+=100){const gr=c.createRadialGradient(x,ht*.1,1,x,ht*.1,92);gr.addColorStop(0,'#ffd278ae');gr.addColorStop(1,'#ffbf5800');c.fillStyle=gr;c.fillRect(0,0,w,ht);}});
  // The warm color from the roof lamps falls onto an actual second opaque
  // stucco facade strip rather than floating neon alone.
  h.face(g,23.4,1.35,-1,4.72,2.735,new h.T.Lit({map:glowMap,color:0xffe6b4}));
  for(let x=-10;x<11;x+=3.3){h.box(g,.36,.15,.31,x,5.64,2.95,h.mat('#514638','metal'));h.box(g,.21,.055,.20,x,5.57,2.97,neon);}
  h.sign(g,'VACANCY',9.4,1.1,-1,5.88,2.96,{bg:'#49412e',fg:'#f6d99b',sub:'A/C • COLD SODA • NO SNAKES'});return g;
}


export function canyonArt(T,update=()=>{}){
 const h=createHelpers(T),kit={h,T,update},pending=[],maps={},models={};
 function tex(id){
 if(maps[id])return maps[id];const im=new Image(),t=new T.Texture(im);t.colorSpace=T.srgb;t.wrapS=t.wrapT=T.repeat;t.anisotropy=8;
 pending.push(new Promise((ok,no)=>{im.onload=()=>{t.needsUpdate=true;ok()};im.onerror=no;im.src='assets/redrock/'+id+'.png'}));return maps[id]=t}
 h.canyonTexture=tex;
 const colors=[0x1a9fa0,0xef3d19,0xffb31c,0xf7eace,0x375077,0xa62928];
 function vehicle(n){
 const g=h.group(),paint=h.mat(colors[n%6],'paint'),black=h.mat(0x191721,'rubber'),chrome=h.mat(0xdddbbf,'chrome'),glass=h.mat(0x214059,'glass');
 h.box(g,2.28,.87,5.3,0,.94,0,paint);h.box(g,2,.84,2.65,0,1.63,n%2?.45:0,glass);h.box(g,2.02,.14,2.7,0,2,n%2?.45:0,paint);
 for(const k of [-1,1]){h.box(g,.5,.23,.08,k*.76,1,2.65,chrome);h.box(g,2.35,.16,.17,0,.64,k*2.65,chrome);
 for(let j of [-1,1]){h.cyl(g,.52,.52,.32,k*1.05,.52,j*1.68,black,12).rotation.z=1.57;h.cyl(g,.26,.26,.34,k*1.06,.52,j*1.68,chrome,9).rotation.z=1.57}}
 return g}
 function brush(n){
 const g=h.group(),r=h.rng(782+n),vs=[],uv=[],ix=[],colors=[];
 for(let i=0;i<54;i++){
 const a=i*2.3999,len=.45+r()*.95,H=.25+r()*1.15,dx=Math.sin(a),dz=Math.cos(a),w=.1+r()*.13,b=vs.length/3;
 vs.push(0,-.18,0,len*.55*dx+w*dz,H*.7,len*.55*dz-w*dx,len*dx,H,len*dz,len*.55*dx-w*dz,H*.67,len*.55*dz+w*dx);
 uv.push(0,0,0,.5,.5,1,1,.5);ix.push(b,b+1,b+2,b,b+2,b+3);
 const c=new T.Color([0x94a332,0xd7ac39,0x558838][n]).multiplyScalar(.54+r()*.59);
 for(const s of [.22,.76,1.4,.98])colors.push(c.r*s,c.g*s,c.b*s)}
 mesh(h,g,vs,uv,ix,new T.Lit({side:T.double,vertexColors:true}),colors);
 return g}
 function make(id,n){
 const g=h.group(),seed=1257+69*n;
 switch(id){
 case 'car':return vehicle(n);
 case 'brush':return brush(n);
 case 'rattler':return rattlesnakeTower(kit);
 case 'mine':return mineYard(kit);
 case 'motel':return motel(kit);
 case 'arch':return naturalArch(kit);
 case 'hoodoos':return hoodoos(kit);
 case 'garden':return cactusGarden(kit,seed);
 case 'mesa':return canyonMesa(kit,seed,n%2);
 case 'cactus':saguaro(h,g,seed,1);return g;
 case 'yucca':yucca(h,g,0,0,seed,1);return g;
 case 'pear':pricklyPear(h,g,0,0,seed,1);return g;
 case 'stone':{
 const geo=new T.Sphere(1,7,5),v=geo.attributes.position,r=h.rng(seed);
 for(let i=0;i<v.count;i++){const x=v.getX(i),z=v.getZ(i),y=v.getY(i);v.setXYZ(i,x*1.3+y*.15,Math.min(.61,y)*(.8+.27*Math.sin(4*x+z*3)),z+.12*x)}
 geo.computeVertexNormals();h.mesh(g,geo,new T.Lit({map:tex('sandstone'),color:[0xffd3a7,0xf2ac87,0xedc18a][n]}));return g}
 case 'ridge':{
 const mat=rockMat(h),r=h.rng(seed);
 const bluff=[[0,1],[.17,.85],[.31,.67],[.34,.68],[.39,.57],[.51,.5],[.53,.53],[.57,.44],[.77,.425],[.85,.4],[.89,.44],[.93,.42],[.99,.4],[1,.34]];
 const crest=n%2?mesaProfile:bluff;
 // The talus shelf, ledges and buttresses share a base and vertical texture scale.
 formation(h,g,{rx:123,rz:82,height:60,y:-20,profile:mesaProfile,seed,detail:28},mat);
 for(let j=-1;j<=1;j++){
 const height=j===0?116+n*5:60+45*r();
 formation(h,g,{x:j*47,z:-12+15*r(),rx:j===0?64:34+r()*30,rz:50+17*r(),height,y:-15,profile:j===1&&n%3===0?spireProfile:crest,seed:seed+13*j,detail:24},mat)}
 for(let j=0;j<5;j++)formation(h,g,{x:j*28-61,z:27+r()*20,rx:16+r()*13,rz:20,height:26+50*r(),y:-8,profile:j%2?spireProfile:bluff,seed:seed+41+j,detail:12},mat);
 return g}
 case 'crag':formation(h,g,{rx:9,rz:7,height:9+n*2,y:-2,profile:mesaProfile,seed,detail:16},rockMat(h));return g;
 case 'trading':{
 const b=adobeBuilding(kit),wall=new T.Lit({map:tex('adobe')});
 h.face(b,18.5,4.04,-1,2.48,4.56,wall);
 for(const side of [-1,1])h.face(b,9.6,5.12,side<0?-10.58:14.61,3,-1,wall,side*Math.PI/2);
 return b}
 case 'stall':{
 const beam=h.mat(0x77321d,'wood'),trim=h.mat(n?0xeeb02d:0x119898,'paint');
 h.box(g,16,5.5,8,0,2.75,0,new T.Lit({map:tex('adobe')}));
 h.box(g,17,.45,9,0,5.5,0,trim);h.box(g,17,.25,3,0,4.65,5.3,trim).rotation.x=.19;
 for(const x of [-7.7,7.7])h.box(g,.3,4.6,.3,x,2.2,6.5,beam);
 for(let i=-2;i<=2;i++){
    const x=i*3.02;
    h.box(g,2.81,3.66,.12,x,2.02,4.095,h.mat(0x71331a,'wood'));
    h.box(g,2.52,3.1,.14,x,2.15,4.19,h.mat(i%2?0x173749:0xffaa41,'glass'));
    h.box(g,.14,3.18,.23,x,2.15,4.27,beam);
    h.box(g,2.61,.1,.23,x,2.95,4.27,beam);
    h.box(g,2.8,.82,.7,x,.57,5.5,trim);
    for(let j=0;j<8;j++)h.ell(g,.16,.19,.16,x-1.1+.32*j,1.07,5.5,h.mat(j%3?0xef711a:0x71ac36,'paint'),6)
   }
   const canvas=h.mat(0xffedbe,'paint'),stripe=h.mat(n?0xd52c18:0x088899,'paint');
   for(let j=0;j<17;j++){
    const cloth=j%2?canvas:stripe;
    h.box(g,1,.15,3.7,j-8,4.83,5.63,cloth).rotation.x=.19;
    h.box(g,1,.54,.13,j-8,4.23,7.41,cloth)
   }
   for(const x of [-7.8,7.8]){
    h.cyl(g,.082,.11,9,x,4.5,6,beam,8);
    h.box(g,2.25,1.27,.12,x+1.13,8.25,6,stripe)
   }
   h.sign(g,['CANYON GIFTS','RANCH TACOS','SUNSET GRILL','ROCK SHOP'][n],12,1.76,0,6.45,4.12,{bg:'#8f241c',fg:'#ffe981'});return g}
 }}
 return {h,tex,pending,get:(id,n=0)=>models[id+n]??(models[id+n]=make(id,n))}
}
export async function proof(T,id){
 const a=canyonArt(T),g=a.get(id);await Promise.all(a.pending);
 const factor={ridge:.29,garden:2,stone:14,brush:14,car:6,crag:2,stall:2.3,trading:1.85,mine:1.5,motel:1.7};g.scale.setScalar(factor[id]||1);return g
}
