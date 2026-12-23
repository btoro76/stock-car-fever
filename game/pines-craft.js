import {createHelpers} from './moonshine-assets/helper.mjs';
// Three Pines Raceway. Original local authored artwork and scenery, in world metres.
// Asset positions are normalized stations on the existing playable circuit.
const TAU=Math.PI*2;

function plate(h,g,outline,thick,m){
  const p=[],u=[],ix=[];const n=outline.length;
  const area=outline.reduce((sum,a,i)=>sum+a[0]*outline[(i+1)%n][1]-a[1]*outline[(i+1)%n][0],0);
  if(area<0)outline=[...outline].reverse();
  for(const z of [-thick/2,thick/2])for(const [x,y] of outline){p.push(x,y,z);u.push((x+8)/16,(y+8)/16)}
  const cx=outline.reduce((sum,a)=>sum+a[0],0)/n,cy=outline.reduce((sum,a)=>sum+a[1],0)/n;
  p.push(cx,cy,-thick/2,cx,cy,thick/2);u.push(.5,.5,.5,.5);
  for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(n*2,j,i,n*2+1,n+i,n+j,i,j,n+i,j,n+j,n+i)}
  const geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(p,3));geo.setAttribute('uv',new h.T.Attribute(u,2));geo.setIndex(ix);geo.computeVertexNormals();return h.mesh(g,geo,m);
}

// A rounded, tapered sculpted limb. Its centreline and varying section radii
// describe the silhouette, so knees, elbows and the shoulders shade as volumes.
function tube(h,g,rows,m,sides=14,steps=4){
  if(steps>1){
    const smooth=[];
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<steps;j++){
      const q=j/steps,a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)];
      smooth.push(b.map((v,k)=>k<3?.5*((2*b[k])+(-a[k]+c[k])*q+(2*a[k]-5*b[k]+4*c[k]-d[k])*q*q+(-a[k]+3*b[k]-3*c[k]+d[k])*q*q*q):v+(c[k]-v)*q));
    }
    smooth.push(rows.at(-1));rows=smooth;
  }
  const p=[],uv=[],ix=[];
  for(let i=0;i<rows.length;i++){
    const [x,y,z,rx,rz]=rows[i];
    const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)];
    const tangent=new h.T.Vec(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const u=new h.T.Vec(Math.abs(tangent.x)>.8?0:1,0,Math.abs(tangent.x)>.8?1:0);
    u.addScaledVector(tangent,-u.dot(tangent)).normalize();
    const v=new h.T.Vec().crossVectors(tangent,u).normalize();
    for(let j=0;j<=sides;j++){
      const q=j/sides*TAU,s=Math.sin(q),c=Math.cos(q);
      p.push(x+u.x*c*rx+v.x*s*rz,y+u.y*c*rx+v.y*s*rz,z+u.z*c*rx+v.z*s*rz);uv.push(j/sides,i/(rows.length-1));
      if(i&&j){const k=i*(sides+1)+j;ix.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1)}
    }
  }
  const geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(p,3));geo.setAttribute('uv',new h.T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return h.mesh(g,geo,m);
}

function materials(h){
  const plaid=h.tex('three-pines:flannel',512,512,(c,w,H)=>{
    c.fillStyle='#b52a31';c.fillRect(0,0,w,H);
    for(let i=0;i<w;i+=128){c.fillStyle='#3a2026b0';c.fillRect(i+13,0,31,H);c.fillRect(0,i+22,w,35);c.fillStyle='#d24f40';c.fillRect(i+64,0,18,H);c.fillRect(0,i+76,w,18);c.fillStyle='#efa760a0';c.fillRect(i+5,0,3,H);c.fillRect(0,i+10,w,3)}
    for(let i=0;i<w;i+=4){c.fillStyle='rgba(255,236,186,.05)';c.fillRect(i,0,1,H);c.fillRect(0,i,w,1)}
    for(let i=0;i<H;i+=5){c.fillStyle='rgba(35,17,20,.11)';c.fillRect(0,i,w,1)}
  });plaid.wrapS=plaid.wrapT=h.T.repeat;plaid.repeat.set(3,3);
  const jean=h.tex('three-pines:denim',256,256,(c,w,H)=>{
    c.fillStyle='#2c5b7d';c.fillRect(0,0,w,H);for(let y=0;y<H;y+=3){c.strokeStyle=y%6?'#86a9ad40':'#102c5a55';c.beginPath();c.moveTo(0,y);c.lineTo(w,y+25);c.stroke()}
    for(let i=0;i<5;i++){const x=i*w/5;c.fillStyle='#1f456b50';c.fillRect(x,0,5,H)}
  });jean.wrapS=jean.wrapT=h.T.repeat;jean.repeat.set(2,2);
  const bark=h.tex('three-pines:cedar-bark',256,512,(c,w,H)=>{
    c.fillStyle='#51412e';c.fillRect(0,0,w,H);const r=h.rng(551);
    for(let i=0;i<110;i++){let x=r()*w;c.strokeStyle=['#33271e','#594836','#7d6645','#a18051','#463122'][i%5];c.lineWidth=1+r()*6;c.beginPath();c.moveTo(x,0);for(let y=0;y<=H;y+=23){x+=r()*8-4;c.lineTo(x,y)}c.stroke()}
    for(let i=0;i<130;i++){let x=r()*w,y=r()*H;c.fillStyle='#26241b60';c.fillRect(x,y,1+r()*2,6+r()*20)}
  });
  const logEnd=h.tex('three-pines:log-end',256,256,(c,w,H)=>{
    const r=h.rng(79);const v=c.createRadialGradient(119,133,6,128,128,140);v.addColorStop(0,'#a97840');v.addColorStop(.2,'#c89047');v.addColorStop(.82,'#e4b96e');v.addColorStop(.96,'#b17c48');v.addColorStop(1,'#64412a');c.fillStyle=v;c.fillRect(0,0,w,H);
    for(let i=8;i<127;i+=4+r()*8){c.strokeStyle=i%2?'#7c4e327d':'#fff0a350';c.lineWidth=.8+r()*2;c.beginPath();c.ellipse(120,133,i,i*.91,.08,0,TAU);c.stroke()}
    for(let i=0;i<10;i++){const a=r()*TAU; c.strokeStyle='#65402499';c.beginPath();c.moveTo(128+Math.cos(a)*78,128+Math.sin(a)*78);c.lineTo(128+Math.cos(a)*132,128+Math.sin(a)*132);c.stroke()}
  });
  const beard=h.tex('three-pines:beard',256,256,(c,w,H)=>{
    const r=h.rng(214);c.fillStyle='#78402b';c.fillRect(0,0,w,H);for(let i=0;i<250;i++){const x=r()*w,y=r()*H,l=5+r()*32;c.strokeStyle=['#3f221d','#a85f39','#b87548','#5b3126','#d08b53'][i%5];c.lineWidth=.6+r()*2.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+3+r()*8,y+l*.55,x-2+r()*4,y+l);c.stroke()}
  });
  return {plaid:new h.T.Phong({color:0xffffff,map:plaid,bumpMap:plaid,bumpScale:.12,shininess:6}),denim:new h.T.Phong({color:0x9bc6d5,map:jean,bumpMap:jean,bumpScale:.08,shininess:5}),skin:h.mat(0xe6aa78,'paint'),skinShadow:h.mat(0xb97853,'paint'),beard:new h.T.Phong({color:0xcc8b56,map:beard,bumpMap:beard,bumpScale:.14,shininess:8}),black:h.mat(0x292d2b,'rubber'),leather:h.mat(0x61402b,'fabric'),hat:h.mat(0xcb3237,'fabric'),red:h.mat(0xa52d2c,'paint'),cream:h.mat(0xecd9a7,'wood'),wood:h.mat(0xb78248,'wood'),darkWood:h.mat(0x795639,'wood'),bark:new h.T.Phong({color:0xa8926e,map:bark,bumpMap:bark,bumpScale:.22,shininess:7}),end:h.mat(0xffffff,'paint',{map:logEnd}),steel:h.mat(0xaeb6ab,'chrome'),iron:h.mat(0x39434b,'metal'),roof:h.mat(0x366459,'roof'),stone:h.mat(0x817973,'stone'),concrete:h.mat(0x98887b,'concrete'),glass:h.mat(0x83b1bb,'glass'),green:h.mat(0x345d48,'paint'),yellow:h.mat(0xfecc61,'paint')};
}

function log(h,g,m,a,b,r){
  const body=h.beam(g,a,b,r,m.bark,12);const d=new h.T.Vec(...b).sub(new h.T.Vec(...a)).normalize();
  for(const [point,dir] of [[a,d.clone().negate()],[b,d]]){
    const cap=h.cyl(g,r*.95,r*.95,.08,point[0],point[1],point[2],m.end,16);cap.quaternion.setFromUnitVectors(new h.T.Vec(0,1,0),dir);cap.position.addScaledVector(dir,.045);
  }
  return body;
}

export function stack(h,g,m,x,z,rows=4,l=10){
  for(let y=0;y<rows;y++)for(let i=0;i<rows-y;i++){
    const q=x+(i-(rows-y-1)/2)*1.52;log(h,g,m,[q,.78+y*1.37,z-l/2],[q,.78+y*1.37,z+l/2],.78);
  }
  for(const sx of [-1,1])h.box(g,.26,rows*1.43+1,.27,x+sx*rows*.81,(rows*1.43+1)/2,z,m.iron);
}

function lumberjack(h,m){
  const g=h.group();g.name='Paul Pinecone – giant lumberjack welcome';
  h.cyl(g,9.7,10.5,1.05,0,.52,0,m.stone,32);h.cyl(g,8.8,9.8,.85,0,1.45,0,m.concrete,32);
  h.sign(g,'PAUL PINECONE',15,2.4,0,1.55,8.55,{bg:'#213a29',fg:'#ffdd84',sub:'KING OF THE TIMBER TURN'});
  for(const s of [-1,1]){
    const x=s*3.05;
    h.box(g,5.15,.74,7.25,x,2.25,1.0,m.black);h.ell(g,2.65,1.3,3.65,x,3.18,1.18,m.leather,20);h.ell(g,2.35,2.3,2.5,x,4.3,-.2,m.leather,16);
    h.box(g,4.4,.55,4.6,x,5.63,-.2,m.black);
    tube(h,g,[[x,5.4,-.1,2.06,2.1],[x*1.04,8.4,-.1,2.28,2.24],[x*.85,13.6,.2,2.35,2.45],[x*.8,17.0,.0,2.65,2.65]],m.denim,20);
    h.box(g,.24,4.8,.25,x+s*2.02,9.1,1.42,m.leather);
  }
  h.ell(g,5.6,3.1,3.65,0,17.0,0,m.denim,22);h.ell(g,5.9,1,3.8,0,18.7,0,m.leather,22);
  h.box(g,3.5,1.65,.45,0,18.7,3.78,m.steel);h.box(g,2.6,.9,.2,0,18.7,4.04,m.black);
  tube(h,g,[[0,19,0,5.2,3.3],[0,23,0,5.6,3.7],[0,28.3,-.2,6.3,4],[0,30.0,-.15,5.2,3.7],[0,31.2,0,3.1,2.5]],m.plaid,26);
  for(const s of [-1,1]){
    let shoulder=s*4.55;
    h.ell(g,3.1,2.65,2.8,shoulder,28.4,0,m.plaid,22);
    tube(h,g,[[shoulder,29,.1,2.65,2.65],[s*7.1,26.7,0,2.3,2.05],[s*8.5,s===1?27.6:24.2,1.0,1.88,1.9],[s*9.65,s===1?31:21.6,1.75,1.73,1.63]],m.plaid,20);
    h.ell(g,1.85,1.74,1.65,s*9.66,s===1?31:21.6,1.75,m.skin,20);
    h.ell(g,.8,.94,1.24,s*8.64,s===1?30.97:21.7,2.28,m.skinShadow,14);
    const collar=plate(h,g,[[0,0],[2.1,-.7],[3.6,-3.1],[.1,-2]],.22,m.cream);collar.position.set(s*1.3,31.0,3.3);collar.scale.x=s;
    for(let j=0;j<2;j++){const strap=h.box(g,.82,5.8,.35,s*(3.8-j*.2),24.5+j*4.3,3.62-j*.13,m.leather);strap.rotation.z=s*(j?.16:-.1)}
  }
  for(let i=0;i<5;i++){const button=h.cyl(g,.27,.27,.18,0,21.0+i*1.95,3.78,m.steel,14);button.rotation.x=Math.PI/2;}
  h.ell(g,3,2.5,2.8,0,31.45,0,m.skin,22);
  h.ell(g,4.3,5,3.77,0,35.2,.1,m.skin,28);
  for(const s of [-1,1]){h.ell(g,.9,1.45,.78,s*4.22,35.4,.4,m.skin,18);h.ell(g,.49,.88,.29,s*4.48,35.4,1.02,m.skinShadow,12)}
  h.ell(g,3.92,3.1,3.36,0,32.95,1.02,m.beard,24);
  h.ell(g,2.1,2.3,2.45,0,32.2,2.05,m.beard,22);
  for(const s of [-1,1]){
    h.ell(g,1.25,.7,.54,s*1.52,36.16,3.28,m.cream,16);h.ell(g,.62,.68,.26,s*1.49,36.11,3.73,m.green,16);h.ell(g,.29,.4,.12,s*1.49,36.12,3.96,m.black,14);h.ell(g,.13,.13,.085,s*1.68,36.32,4.05,m.cream,12);
    const brow=h.ell(g,1.49,.43,.55,s*1.55,37.0,3.22,m.beard,16);brow.rotation.z=s*.22;
    const mustache=h.ell(g,2,.48,.64,s*1.08,34.72,3.62,m.beard,18);mustache.rotation.z=s*.3;
  }
  h.ell(g,.84,1.05,1.35,0,35.39,3.74,m.skinShadow,18);h.ell(g,.72,.7,1.16,0,35.63,4.24,m.skin,18);
  h.ell(g,1.4,.34,.5,0,34.24,3.75,m.black,20);h.ell(g,1.06,.12,.45,0,34.36,4.03,m.cream,18);
  h.ell(g,4.5,2.1,4.13,0,38.9,-.16,m.hat,26);h.ell(g,4.48,.76,4.2,0,37.8,.0,m.red,28);
  h.ell(g,1.5,.55,2.6,0,37.35,3.5,m.hat,18);h.ell(g,1.02,.91,1.03,0,40.85,-.65,m.hat,18);
  // Double-bit axe in the raised hand. The steel outline is modelled and thick.
  const axe=h.group();g.add(axe);axe.position.set(9.6,32.2,1.75);axe.rotation.z=-.35;
  h.cyl(axe,.65,.69,19,0,4.1,0,m.wood,14);h.cyl(axe,.75,.75,1.0,0,-5.3,0,m.leather,16);
  const blade=[[-.8,3],[-2.3,2.7],[-5.4,3.9],[-7.2,5.6],[-6.6,9.5],[-4.4,10.6],[-2.3,9.15],[0,8.6],[2.3,9.15],[4.4,10.6],[6.6,9.5],[7.2,5.6],[5.4,3.9],[2.3,2.7],[.8,3]];
  const bladeObj=plate(h,axe,blade,.72,m.steel);bladeObj.position.y=4.4;
  for(const side of [-1,1]){const edge=plate(h,axe,[[side*5.6,4.3],[side*7.2,5.6],[side*6.6,9.5],[side*4.4,10.6],[side*5.15,8.9]],.75,m.cream);edge.position.y=4.4;}
  // Chopped rounds and a rail around the scenic plinth tie the welcoming figure into the timber setting.
  for(let i=0;i<4;i++)log(h,g,m,[-11+i*2.2,.65,-7],[-11+i*2.2,.65,-3.0],.58);
  return g;
}

function roof(g,h,m,x,y,z,w,d,ridge=3.9){
  h.gable(g,w,ridge,d,x,y,z,m.wood);
  for(const side of [-1,1]){
    const r=h.box(g,Math.hypot(w*.5,ridge)+1.05,.36,d+1.1,x+side*w*.25,y+ridge*.5,z,m.roof);r.rotation.z=-side*Math.atan2(ridge,w*.5);
  }
  h.box(g,.52,.45,d+1.2,x,y+ridge+.19,z,m.darkWood);
}

function window(h,g,m,x,y,z,w=2.6,H=3){
  h.box(g,w+.34,H+.38,.23,x,y,z,m.cream);h.box(g,w,H,.14,x,y,z+.15,m.iron);h.box(g,w-.18,H-.18,.14,x,y,z+.24,m.glass);
  for(const s of [-1,1])h.box(g,.11,H,.16,x+s*w*.32,y,z+.36,m.cream);
  h.box(g,w,.13,.15,x,y,z+.39,m.cream);h.box(g,w+.44,.3,.6,x,y-H*.5,z+.34,m.wood);
}

function cabin(h,m,w=18,d=12,H=6,name='TIMBERLINE LODGE'){
  const g=h.group();h.box(g,w+.8,.45,d+.8,0,.24,0,m.stone);h.box(g,w,H,d,0,H*.5,0,m.wood);
  for(let y=.7;y<H+.1;y+=.72){for(const z of [-d*.5,d*.5])h.beam(g,[-w*.5-.25,y,z],[w*.5+.25,y,z],.34,m.bark,10);for(const x of [-w*.5,w*.5])h.beam(g,[x,y,-d*.5-.25],[x,y,d*.5+.25],.34,m.bark,10)}
  roof(g,h,m,0,H,0,w,d,w*.21);h.box(g,3.3,5.5,3.3,w*.31,H+1.75,-d*.3,m.stone);h.box(g,3.8,.4,3.8,w*.31,H+4.6,-d*.3,m.concrete);
  for(const side of [-1,1]){window(h,g,m,side*w*.30,H*.52,d*.5+.42,3.1,3.2);window(h,g,m,side*w*.15,H*.53,d*.5+.43,2.25,3.2)}
  h.box(g,3.6,4.4,.5,0,2.2,d*.5+.24,m.darkWood);h.box(g,2.8,3.7,.55,0,2.25,d*.5+.56,m.cream);h.box(g,2.58,3.45,.17,0,2.24,d*.5+.89,m.wood);
  h.cyl(g,.14,.14,.22,.95,2.1,d*.5+1.05,m.steel,10).rotation.x=Math.PI/2;
  h.box(g,w+2,.45,4.8,0,.4,d*.5+2.3,m.wood);
  for(const x of [-w*.5,w*.5]){h.box(g,.52,H*.65,.52,x,H*.325,d*.5+4.2,m.darkWood);for(let j=0;j<4;j++)h.box(g,.24,.9,.26,x,1,d*.5+1.2+j*.88,m.darkWood)}
  const canopy=h.box(g,w+1,.32,4.9,0,H*.63,d*.5+2.3,m.roof);canopy.rotation.x=.1;
  h.box(g,w+.5,.28,.35,0,H*.6,d*.5+4.7,m.cream);h.sign(g,name,Math.min(w*.8,13),1.75,0,H*.92,d*.5+.62,{bg:'#3e5032',fg:'#fce0a0',sub:'FIRESIDE • CABINS • COFFEE'});
  for(const x of [-w*.36,w*.36]){h.box(g,.6,.27,.96,x,1.1,d*.5+3.1,m.cream);h.box(g,2.5,.25,.8,x,1.65,d*.5+3.1,m.wood)}
  return g;
}

function mill(h,m,update){
  const g=h.group(),W=36,D=18,H=9.8;h.box(g,W+3,.55,D+3,0,.28,0,m.concrete);
  h.box(g,W,H,D,0,H*.5,0,m.cream);h.box(g,W,H*.34,D+.2,0,H*.17,0,m.darkWood);
  for(let x=-17;x<=18;x+=3.4)h.box(g,.29,H,.27,x,H*.5,D*.5+.18,m.wood);
  roof(g,h,m,0,H,0,W,D,5.8);
  for(const x of [-10.7,10.7]){window(h,g,m,x,H*.59,D*.5+.24,5.9,3.5);window(h,g,m,x,H*.92,D*.5+.27,5.4,1.9)}
  h.box(g,10.4,7.75,.52,0,4.75,D*.5+.05,m.darkWood);h.box(g,9.6,7.2,.46,0,4.45,D*.5+.34,m.iron);h.box(g,9.2,6.8,.44,0,4.5,D*.5+.67,m.black);
  for(const x of [-4.65,4.65])h.box(g,.48,7.2,.65,x,4.65,D*.5+.9,m.wood);
  h.sign(g,'THREE PINES SAWMILL',22,2.5,0,H-1.1,D*.5+.77,{bg:'#cbb580',fg:'#482d21',trim:'#7f4f31',sub:'CUTTING CORNERS SINCE 1948'});
  // True saw wheel and chain feed, exposed in a lean-to on the front of the building.
  const shedZ=16.0;for(const x of [-15,15])h.box(g,.65,6.3,.65,x,3.15,shedZ+3,m.darkWood);
  const shed=h.box(g,31,.42,12.6,0,6.8,shedZ,m.roof);shed.rotation.x=.068;
  h.box(g,29,.5,1.0,0,.5,shedZ,m.iron);h.box(g,29,.77,3.6,0,1.25,shedZ,m.darkWood);
  for(let k=0;k<24;k++)h.beam(g,[-13.8+k*1.2,1.85,shedZ-1.72],[-13.8+k*1.2,1.85,shedZ+1.72],.2,m.iron,8).castShadow=false;
  const saw=h.group();g.add(saw);saw.position.set(0,3.1,shedZ+1.65);
  const outline=[];for(let i=0;i<72;i++){const a=i/72*TAU,r=i%2?2.45:2.85;outline.push([Math.cos(a)*r,Math.sin(a)*r])}
  plate(h,saw,outline,.19,m.steel);h.cyl(saw,.62,.62,.38,0,0,.16,m.iron,18).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){const a=i/8*TAU;h.cyl(saw,.11,.11,.07,Math.cos(a)*1.7,Math.sin(a)*1.7,.15,m.iron,9).rotation.x=Math.PI/2}
  update(time=>{saw.rotation.z=time*1.55});
  log(h,g,m,[-10,2.58,shedZ],[ -2.7,2.58,shedZ],.78);
  stack(h,g,m,-22,5,4,10);stack(h,g,m,25,1,4,12);
  const chimney=h.cyl(g,1.35,1.6,14,14.5,13.0,-5,m.iron,18);h.cyl(g,2.2,2.2,.54,14.5,20.1,-5,m.steel,20);chimney.castShadow=true;
  const light=h.mat(0xffb747,'paint',{emissive:0x9a531a,emissiveIntensity:.75});for(const x of [-12,12]){h.box(g,1.45,.55,.68,x,6.15,shedZ+3.1,m.iron);h.box(g,1.2,.13,.52,x,5.82,shedZ+3.1,light)}
  return g;
}

function truck(h,m){
  const g=h.group();g.name='Timber haulage truck';
  h.box(g,3.7,.7,9.8,0,1.2,0,m.iron);h.box(g,3.6,3.45,4.1,0,3.35,3.0,m.red);
  h.box(g,3.7,1.8,3.15,0,2.65,6.0,m.red);h.box(g,3.3,.8,3.2,0,4.16,2.91,m.red);h.box(g,3.15,1.22,.13,0,4.0,5.07,m.glass);
  h.box(g,3.25,1.3,.28,0,2.64,7.59,m.steel);for(let i=0;i<7;i++)h.box(g,.12,.92,.1,-1.18+i*.39,2.65,7.76,m.iron);
  for(const s of [-1,1]){h.box(g,.1,1.15,2.26,s*1.82,4.02,2.93,m.glass);h.ell(g,.42,.42,.2,s*1.38,2.86,7.82,m.cream,14);h.box(g,.13,.18,.45,s*1.85,3.0,3.45,m.steel);h.cyl(g,.22,.22,2.6,s*1.57,4.21,.7,m.steel,10)}
  h.box(g,4.3,.55,16.8,0,1.8,-10.9,m.iron);for(let i=0;i<6;i++){const z=[4.9,-.4,-3.2,-7.4,-12.4,-16.1][i];for(const s of [-1,1]){const tyre=h.cyl(g,1.05,1.05,.68,s*1.81,1.05,z,m.black,18);tyre.rotation.z=Math.PI/2;const cap=h.cyl(g,.54,.54,.70,s*1.82,1.05,z,m.steel,14);cap.rotation.z=Math.PI/2}}
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
    const x=(j-(2-i)/2)*1.23;log(h,g,m,[x,2.9+i*1.05,-18.9],[x,2.9+i*1.05,-3.8],.62);
  }
  for(const x of [-1.98,1.98])for(const z of [-5,-11,-17])h.box(g,.24,4.2,.25,x,3.9,z,m.iron);
  h.sign(g,'PINE HAUL',3.3,.7,0,5.11,5.16,{bg:'#8e262b',fg:'#ffdd95'});
  return g;
}

function lookout(h,m){
  const g=h.group(),H=32,w=7;h.box(g,12,.32,12,0,.16,0,m.stone);
  for(const sx of [-1,1])for(const sz of [-1,1])h.beam(g,[sx*5.2,0,sz*5.2],[sx*w*.46,H,sz*w*.46],.36,m.darkWood,10);
  for(let y=.2;y<H-2;y+=5.2){const a=5.2-(5.2-w*.46)*y/H,b=5.2-(5.2-w*.46)*(y+5.2)/H;
    for(const s of [-1,1]){h.beam(g,[-a,y,s*a],[b,y+5.2,s*b],.15,m.wood,8);h.beam(g,[a,y,s*a],[-b,y+5.2,s*b],.15,m.wood,8);h.beam(g,[s*a,y,-a],[s*b,y+5.2,b],.15,m.wood,8);h.beam(g,[s*a,y,a],[s*b,y+5.2,-b],.15,m.wood,8);h.beam(g,[-a,y,s*a],[a,y,s*a],.2,m.darkWood,8);h.beam(g,[s*a,y,-a],[s*a,y,a],.2,m.darkWood,8)}
  }
  h.box(g,w+2.2,.38,w+2.2,0,H,0,m.wood);h.box(g,w,4.5,w,0,H+2.45,0,m.cream);roof(g,h,m,0,H+4.7,0,w+.85,w+.85,2.7);
  for(let i=0;i<4;i++){const win=h.group();g.add(win);win.position.y=H+2.8;win.rotation.y=i*Math.PI/2;window(h,win,m,-1.6,0,w*.5+.16,2.5,2.4);window(h,win,m,1.6,0,w*.5+.16,2.5,2.4)}
  for(const s of [-1,1]){h.beam(g,[s*4.3,H+1.15,-4.3],[s*4.3,H+1.15,4.3],.09,m.darkWood,8);h.beam(g,[-4.3,H+1.15,s*4.3],[4.3,H+1.15,s*4.3],.09,m.darkWood,8)}
  h.sign(g,'LOOKOUT 3',5.9,1.2,0,H+4.7,w*.5+.55,{bg:'#35543a',fg:'#f3daa5'});return g;
}

function campground(h,m){
  const g=h.group(),b=cabin(h,m,12,9,4.5,'PINE CAMP');b.position.set(-11,0,-3);g.add(b);
  for(const x of [4,14]){
    const tent=h.group();g.add(tent);tent.position.set(x,.04,0);h.gable(tent,7,4.5,8.0,0,0,0,h.mat(x===4?0xc58147:0x5b8d76,'fabric'));
    h.beam(tent,[-3.5,0,4.0],[0,4.55,4.0],.11,m.wood,7);h.beam(tent,[3.5,0,4.0],[0,4.55,4.0],.11,m.wood,7);
    h.face(tent,2.45,3.1,0,1.6,4.06,m.darkWood);h.box(tent,7.2,.15,8.4,0,.05,0,m.wood);
  }
  for(let i=0;i<12;i++){const a=i/12*TAU;h.ell(g,.62,.46,.62,7+Math.cos(a)*2.5,.2,9+Math.sin(a)*2.5,m.stone,10)}
  h.cyl(g,1.85,1.9,.22,7,.14,9,m.black,18);for(let i=0;i<4;i++){const a=i/4*TAU;log(h,g,m,[7+Math.cos(a)*1.7,.45,9+Math.sin(a)*1.7],[7-Math.cos(a)*1.3,.5,9-Math.sin(a)*1.3],.21)}
  for(const sx of [-1,1]){h.box(g,5,.3,.6,7+sx*3.8,.6,9,m.wood);for(const x of [-1,1])h.box(g,.4,.62,.38,7+sx*3.8+x*1.65,.3,9,m.darkWood)}
  return g;
}


export function artwork(T,update=()=>{}){
 const h=createHelpers(T),m=materials(h),pending=[],cache={};
 function tex(id){
 if(cache[id])return cache[id];
 const im=new Image(),t=new T.Texture(im);t.colorSpace=T.srgb;t.wrapS=t.wrapT=T.repeat;t.anisotropy=4;
 pending.push(new Promise((ok,no)=>{im.onload=()=>{t.needsUpdate=true;ok()};im.onerror=no;im.src='assets/pines/'+id+'.png'}));return cache[id]=t;
 }
 function lodge(){
 const g=h.group(),wall=new T.Lit({map:tex('lodge')});
 h.box(g,32,18,19,0,9,0,wall);roof(g,h,m,0,18,0,34,21,7);
 h.box(g,3,24,3,10,12,-3,m.stone);
 for(const x of [-15,-10,-5,5,10,15]){h.box(g,.44,5,.44,x,2.5,13,m.darkWood);h.box(g,.84,1,.84,x,.5,13,m.stone)}
 h.box(g,33,.48,5,0,5,11.8,m.roof).rotation.x=.17;
 h.box(g,33,.5,6,0,0,12,m.wood);
 h.sign(g,'THREE PINES',17,3.8,0,20,10.65,{bg:'#57270f',fg:'#ffdc84',sub:'T I M B E R   L O D G E'});
 return g
 }
 function marina(){
 const g=h.group(),b=cabin(h,m,18,11,6,'BLUEWATER CANOES');g.add(b);b.position.z=6;b.position.x=1.45;
 for(const x of [-11,11]){
 h.box(g,3,.5,34,x,.1,-10,m.wood);
 for(let i=0;i<7;i++)for(const s of [-1,1])h.cyl(g,.19,.24,6,x+s*1.5,-2,5-i*5,m.darkWood,9);
 for(let i=0;i<3;i++){const z=-5-i*8;h.ell(g,1.4,.72,3.6,x*.68,-.38,z,i%2?m.red:m.yellow,15);h.ell(g,1,.43,2.9,x*.68,-.1,z,m.wood,13)}
 }return g
 }
 function sail(){
 const g=h.group();h.ell(g,2,1.45,6,0,0,0,m.red,16);h.ell(g,2,.58,6,0,.92,0,m.cream,16);h.cyl(g,.09,.14,17,0,9,0,m.wood,8);
 for(const s of [-1,1]){const mesh=plate(h,g,[[0,2],[s*5.4,2],[0,s>0?17:13]],.09,new h.T.Basic({color:s>0?0xfffce2:0xfdb84d}));mesh.rotation.y=1.57}return g
 }
 const factories={jack:()=>lumberjack(h,m),mill:()=>mill(h,m,update),truck:()=>truck(h,m),tower:()=>lookout(h,m),camp:()=>campground(h,m),lodge,marina,sail};
 const get=id=>cache[id]??(cache[id]=factories[id]());
 return {get,pending,h,m,tex}
}
export async function proof(T,id){const a=artwork(T),obj=a.get(id);await Promise.all(a.pending);return obj}

