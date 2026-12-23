// Motor City Mile, isolated local track art. Original procedural materials,
// architectural geometry and moving interurban railway for the surveyed oval.
import {createHelpers} from './moonshine-assets/helper.mjs';
const TAU=Math.PI*2;
const seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const FACTORIES=[
  {id:'american-forge',name:'American Forge',title:'AMERICAN FORGE',sub:'STEEL CASTINGS  /  DETROIT',x:-373,z:-198,w:108,d:80,h:29,kind:0},
  {id:'detroit-assembly',name:'Detroit Assembly Works',title:'DETROIT ASSEMBLY WORKS',sub:'BUILT TO RUN  /  MOTOR CITY',x:-377,z:-76,w:112,d:88,h:27,kind:1},
  {id:'jefferson-tool',name:'Jefferson Tool & Die',title:'JEFFERSON TOOL & DIE',sub:'PRECISION MACHINISTS',x:-374,z:48,w:112,d:78,h:29,kind:2},
  {id:'river-rouge',name:'River Rouge Stamping',title:'RIVER ROUGE STAMPING',sub:'PRESS SHOP  /  No. 4',x:-385,z:178,w:124,d:98,h:28,kind:3}
];
const RAIL={x:-274,start:-2200,end:2200,deck:10.5,width:9.2};

function texture(h,key,w,height,paint,repeat=true){const tex=h.tex('motor-industrial:'+key,w,height,paint);if(repeat)tex.wrapS=tex.wrapT=h.T.repeat;return tex}
function makeMaterials(h){
  const T=h.T;
  const brick=(key,palette,seed)=>texture(h,key,1024,768,(c,W,H)=>{
    const r=seeded(seed),bw=64,bh=24;c.fillStyle='#77705f';c.fillRect(0,0,W,H);
    for(let y=0;y<H;y+=bh)for(let x=-(y/bh%2)*bw*.5;x<W;x+=bw){
      const base=palette[Math.floor(r()*palette.length)],q=c.createLinearGradient(x,y,x,y+bh);q.addColorStop(0,base);q.addColorStop(.12,base);q.addColorStop(.92,base);q.addColorStop(1,'#4d3a30');c.fillStyle=q;c.fillRect(x+1.5,y+1.2,bw-3,bh-2.7);
      c.fillStyle='#f2c69d55';c.fillRect(x+2,y+1.8,bw-5,1.2);c.fillStyle='#281f1a58';c.fillRect(x+2,y+bh-3.4,bw-5,1.1);
      for(let i=0;i<13;i++){const px=x+3+r()*(bw-6),py=y+3+r()*(bh-6);c.fillStyle=i%3?'#dbad8940':'#36282050';c.fillRect(px,py,.6+r()*1.7,.5+r()*1.3)}
    }
    for(let i=0;i<42;i++){const x=r()*W,y=r()*H,s=15+r()*45,q=c.createRadialGradient(x,y,1,x,y,s);q.addColorStop(0,i%3?'#34291e36':'#f1c9a42e');q.addColorStop(1,'#33261c00');c.fillStyle=q;c.fillRect(x-s,y-s,s*2,s*2)}
  });
  const brickA=brick('old red masonry',['#95533b','#a75c40','#b56b49','#8b4b36','#ad6047','#ae684c','#96543f'],992),brickB=brick('deep umber masonry',['#7f4a36','#92523b','#a15b3e','#ae674a','#794939','#a45e42','#885338'],517);
  const concrete=texture(h,'concrete',512,512,(c,W,H)=>{
    const r=seeded(3829);c.fillStyle='#c7b9a0';c.fillRect(0,0,W,H);
    for(let i=0;i<3900;i++){const x=r()*W,y=r()*H,s=.5+r()*2;c.fillStyle=['#877c6760','#f8e8c35b','#716f625b','#c3b7a18b'][i%4];c.fillRect(x,y,s,s*.75)}
    for(let p=0;p<2;p++){const a=p*256;c.fillStyle='#6c665754';c.fillRect(a,0,2,H);c.fillRect(0,a,W,2);c.fillStyle='#f1e0bc55';c.fillRect(a+2,0,1.5,H);c.fillRect(0,a+2,W,1.5)}
    for(let i=0;i<10;i++){let x=r()*W,y=r()*H;c.beginPath();c.moveTo(x,y);for(let j=0;j<7;j++){x+=(r()-.5)*15;y+=5+r()*12;c.lineTo(x,y)}c.strokeStyle='#5e584947';c.lineWidth=.9;c.stroke()}
  });
  const corrugation=texture(h,'standing seam steel',512,512,(c,W,H)=>{
    const r=seeded(221);c.fillStyle='#79909a';c.fillRect(0,0,W,H);
    for(let x=0;x<W;x+=32){const q=c.createLinearGradient(x,0,x+32,0);q.addColorStop(0,'#43565c');q.addColorStop(.10,'#b7c3c6');q.addColorStop(.19,'#809399');q.addColorStop(.80,'#7b8c8f');q.addColorStop(.96,'#42565d');q.addColorStop(1,'#617478');c.fillStyle=q;c.fillRect(x,0,32,H);for(let y=16;y<H;y+=64){c.fillStyle='#303c40';c.beginPath();c.arc(x+6,y,1.6,0,TAU);c.fill();c.fillStyle='#d0d7d2';c.beginPath();c.arc(x+5.5,y-.8,.7,0,TAU);c.fill()}}
    for(let i=0;i<220;i++){const x=r()*W,y=r()*H;c.fillStyle=i%2?'#502d2330':'#b3a08b35';c.fillRect(x,y,.5+r()*2,2+r()*18)}
  });
  const roof=texture(h,'tarred roofing',512,512,(c,W,H)=>{
    const r=seeded(621);c.fillStyle='#53646a';c.fillRect(0,0,W,H);
    for(let i=0;i<3700;i++){const x=r()*W,y=r()*H,k=.7+r()*1.9;c.fillStyle=['#1d303b3d','#a4b9bc3c','#6e7f8550'][i%3];c.fillRect(x,y,k,k*.85)}
    for(let x=0;x<W;x+=128){c.fillStyle='#283b426d';c.fillRect(x,0,2,H);c.fillStyle='#b1b8ae55';c.fillRect(x+2,0,1,H)}
  });
  const metal=texture(h,'riveted metal',512,256,(c,W,H)=>{
    const r=seeded(662);const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#778a90');grad.addColorStop(.5,'#4e6167');grad.addColorStop(1,'#839397');c.fillStyle=grad;c.fillRect(0,0,W,H);
    for(let x=0;x<W;x+=128){c.fillStyle='#303b3e';c.fillRect(x,0,2,H);c.fillStyle='#c1cdca';c.fillRect(x+2,0,1,H);for(let y=14;y<H;y+=28){c.fillStyle='#29393b';c.beginPath();c.arc(x+8,y,2.2,0,TAU);c.fill();c.fillStyle='#a6b6b6';c.beginPath();c.arc(x+7.4,y-.9,1.2,0,TAU);c.fill()}}
    for(let i=0;i<130;i++){c.fillStyle=i%3?'#c7b4a522':'#793b2633';c.fillRect(r()*W,r()*H,2+r()*9,1+r()*3)}
  });
  const industrialGlass=texture(h,'industrial steel-sash glazing',512,768,(c,W,H)=>{
    const r=seeded(82731);c.fillStyle='#3b4542';c.fillRect(0,0,W,H);
    const cols=6,rows=9,m=8,bw=(W-2*m)/cols,bh=(H-2*m)/rows;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=m+i*bw,y=m+j*bh,q=c.createLinearGradient(x,y,x+bw,y+bh),warm=r()>.30;
      q.addColorStop(0,warm?'#f1c77a':'#93a6ad');q.addColorStop(.30,warm?'#cc834c':'#788d95');q.addColorStop(1,warm?'#6f4836':'#374b53');c.fillStyle=q;c.fillRect(x+3,y+3,bw-6,bh-6);
      c.fillStyle='#f7dfae50';c.fillRect(x+5,y+6,bw-11,2.3);if(r()<.16){c.fillStyle='#4e504766';c.fillRect(x+6,y+8,bw*.44,bh-13)}
    }
    for(let i=0;i<cols;i++){const x=m+i*bw;c.fillStyle='#81918d';c.fillRect(x,0,2,H)}for(let j=0;j<rows;j++){const y=m+j*bh;c.fillStyle='#b2a17f';c.fillRect(0,y,W,2)}
  },false);
  const trainGlass=texture(h,'railcoach reflective glass',512,256,(c,W,H)=>{
    const q=c.createLinearGradient(0,0,W,H);q.addColorStop(0,'#a4d0cf');q.addColorStop(.23,'#5a8194');q.addColorStop(.55,'#d4a560');q.addColorStop(1,'#543c31');c.fillStyle=q;c.fillRect(0,0,W,H);
    for(let x=22;x<W;x+=134){c.strokeStyle='#f4e6c380';c.lineWidth=3;c.beginPath();c.moveTo(x,0);c.lineTo(x+82,H);c.stroke()}
    c.fillStyle='#392e2b5c';c.fillRect(0,H*.68,W,H*.32);
  },false);
  const l=(color,map)=>new T.Lit({color,...(map?{map}:{})}),phong=(color,map,shiny=22,extra={})=>new T.Phong({color,...(map?{map}:{}),shininess:shiny,specular:0x536267,...extra});
  const upperGlass=texture(h,'warehouse loft windows',1536,512,(c,w,H)=>{
    c.drawImage(industrialGlass.image,0,0,w,H);
  },false);
  const loftImage=new Image();
  loftImage.onload=()=>{
    upperGlass.image.getContext('2d').drawImage(loftImage,0,0,1536,512);
    upperGlass.needsUpdate=true;
  };
  loftImage.src=new URL('./assets/motor-sunset/factory.png',import.meta.url).href;
  const loft=new T.Lit({map:upperGlass,emissiveMap:upperGlass,emissive:0xffdaaa,emissiveIntensity:.93,side:T.double});
  const amber=new T.Phong({map:industrialGlass,color:0xffebc7,shininess:21,emissive:0x7c4d20,emissiveIntensity:.27});
  const darkWindow=new T.Phong({map:industrialGlass,color:0xaeb6ac,shininess:28,emissive:0x261d12,emissiveIntensity:.10});
  const light=new T.Basic({color:0xffe1a1});
  return {loft,brick:l(0xffffff,brickA),brickDark:l(0xffffff,brickB),stone:l(0xffffff,concrete),darkStone:l(0xa5a195,concrete),trim:l(0xe3c9a3),mortar:l(0x85735d),roof:l(0x8c9aa0,roof),roofDark:l(0x4b646d,roof),steel:phong(0x9da8a4,metal,16),railSteel:phong(0x627d85,metal,15),darkSteel:phong(0x485c61,metal,12),brightSteel:phong(0xc5d1ce,corrugation,32),corrugation:l(0xa6b7b2,corrugation),rust:l(0x9a572d,metal),amber,darkWindow,glass:phong(0xe6e1c6,trainGlass,46,{emissive:0x4b2f18,emissiveIntensity:.15}),black:l(0x202b2b),rubber:l(0x212626),cream:l(0xf0d49b),gold:phong(0xe0b453,null,35),trainRed:phong(0xb62824,null,46),trainGold:phong(0xf0d17a,null,35),trainRoof:phong(0x9caeb0,corrugation,33),light,loading:l(0x8c8270,concrete),yellow:l(0xebbd3a)};
}

function vividFactoryMaterials(h,m){
  const T=h.T,brickClay=(name,palette,seed)=>texture(h,name,1024,768,(c,W,H)=>{
    const r=seeded(seed),bw=64,bh=24;c.fillStyle='#b29372';c.fillRect(0,0,W,H);
    for(let y=0;y<H;y+=bh)for(let x=-(y/bh%2)*bw*.5;x<W;x+=bw){
      const base=palette[Math.floor(r()*palette.length)],q=c.createLinearGradient(0,y,0,y+bh);q.addColorStop(0,'#efab72');q.addColorStop(.18,base);q.addColorStop(.89,base);q.addColorStop(1,'#783722');c.fillStyle=q;c.fillRect(x+1,y+1,bw-2,bh-2.5);
      for(let i=0;i<20;i++){c.fillStyle=i%3?'#edb07939':'#56271045';c.fillRect(x+3+r()*(bw-6),y+3+r()*(bh-6),.55+r()*2.30,.5+r()*1.55)}
    }
  });
  const bright=brickClay('factory fired terracotta',['#b94d32','#d3673c','#be5930','#c34f2b','#df824d','#b85b39','#ca6b40'],1911),dark=brickClay('factory copper-red firebrick',['#9f3d2c','#bd4d2e','#ca6037','#b14c33','#c86836','#9d4030','#c0552d'],1825);
  const navy=texture(h,'factory navy folded standing seam roof',512,512,(c,W,H)=>{
    const r=seeded(238);for(let x=0;x<W;x+=32){const q=c.createLinearGradient(x,0,x+32,0);q.addColorStop(0,'#192937');q.addColorStop(.09,'#7d93ac');q.addColorStop(.20,'#445b77');q.addColorStop(.79,'#354b66');q.addColorStop(1,'#172b3b');c.fillStyle=q;c.fillRect(x,0,32,H)}
    for(let i=0;i<700;i++){c.fillStyle=i%2?'#b6bed149':'#151c3030';c.fillRect(r()*W,r()*H,.55+r()*1.6,1+r()*9)}
  });
  const glazing=texture(h,'factory amber steel sash glass',512,768,(c,W,H)=>{
    const r=seeded(9051);c.fillStyle='#47362d';c.fillRect(0,0,W,H);const cols=6,rows=9,m=8,cw=(W-16)/cols,ch=(H-16)/rows;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=m+i*cw,y=m+j*ch,on=r()>.14,q=c.createLinearGradient(x,y,x+cw,y+ch);q.addColorStop(0,on?'#ffdf89':'#acd0d9');q.addColorStop(.45,on?'#ecac54':'#6d8995');q.addColorStop(1,on?'#a95d28':'#3a5366');c.fillStyle=q;c.fillRect(x+2.1,y+2.1,cw-4.2,ch-4.2);c.fillStyle='#ffe5a060';c.fillRect(x+4,y+4,cw-8,2);}
  },false);
  return {...m,brick:new T.Lit({map:bright,color:0xffffff,emissive:0x71351c,emissiveIntensity:.13}),brickDark:new T.Lit({map:dark,color:0xffffff,emissive:0x6b2716,emissiveIntensity:.13}),roofDark:new T.Lit({map:navy,color:0xe5e8ff}),roof:new T.Lit({map:navy,color:0xf7f5ff}),trim:h.mat(0xf2d099,'concrete'),stone:new T.Lit({map:m.stone.map,color:0xffefc9}),amber:new T.Phong({map:glazing,color:0xfff8d6,emissiveMap:glazing,emissive:0xffaf55,emissiveIntensity:1.68,shininess:24}),darkWindow:new T.Phong({map:glazing,color:0xe8e4ca,emissiveMap:glazing,emissive:0xff8646,emissiveIntensity:.85,shininess:20})};
}

function factoryHeroSign(h,g,F,w,H,x,y,z){
  const map=texture(h,'factory mural-'+F.id,2048,1152,(c,W,D)=>{
    const fields=['#6c3025','#19384e','#723a24','#294046'],bg=fields[F.kind],cream='#ffe2a0',gold='#f1b64c';c.fillStyle=bg;c.fillRect(0,0,W,D);c.strokeStyle='#eabb6e';c.lineWidth=20;c.strokeRect(20,20,W-40,D-40);c.lineWidth=5;c.strokeRect(47,47,W-94,D-94);
    c.save();c.translate(342,D*.49);c.fillStyle=cream;c.strokeStyle=cream;c.lineWidth=18;
    if(F.kind===0){
      // Original graphic of a forge worker holding a hammer over an anvil.
      c.beginPath();c.ellipse(-32,-233,67,72,-.25,0,TAU);c.fill();c.beginPath();c.moveTo(-90,-180);c.lineTo(35,-174);c.lineTo(118,-40);c.lineTo(55,125);c.lineTo(-123,118);c.lineTo(-161,-20);c.closePath();c.fill();
      c.lineCap='round';c.lineWidth=62;c.beginPath();c.moveTo(43,-117);c.lineTo(169,-207);c.lineTo(211,-318);c.stroke();c.beginPath();c.moveTo(-119,-86);c.lineTo(-205,23);c.lineTo(-75,110);c.stroke();c.lineWidth=28;c.strokeStyle=gold;c.beginPath();c.moveTo(206,-313);c.lineTo(104,-448);c.stroke();c.save();c.translate(102,-446);c.rotate(-.62);c.fillStyle=cream;c.fillRect(-89,-53,178,106);c.restore();
      c.fillStyle=cream;c.beginPath();c.moveTo(-265,145);c.lineTo(180,145);c.lineTo(90,212);c.lineTo(4,246);c.lineTo(4,318);c.lineTo(105,358);c.lineTo(-125,358);c.lineTo(-34,316);c.lineTo(-34,246);c.lineTo(-118,212);c.closePath();c.fill();
      c.strokeStyle=gold;c.lineWidth=15;for(let i=0;i<9;i++){const a=-2.85+i*.32;c.beginPath();c.moveTo(Math.cos(a)*42+100,Math.sin(a)*42+120);c.lineTo(Math.cos(a)*(125+i%2*35)+100,Math.sin(a)*(125+i%2*35)+120);c.stroke()}
    }else if(F.kind===1){
      c.beginPath();c.moveTo(-272,54);c.lineTo(-247,-19);c.lineTo(-164,-43);c.lineTo(-104,-119);c.lineTo(78,-125);c.lineTo(155,-46);c.lineTo(242,-20);c.lineTo(272,56);c.lineTo(244,84);c.lineTo(-255,84);c.closePath();c.fill();
      c.fillStyle=bg;c.beginPath();c.moveTo(-116,-42);c.lineTo(-83,-95);c.lineTo(8,-100);c.lineTo(4,-42);c.closePath();c.fill();c.beginPath();c.moveTo(27,-42);c.lineTo(31,-99);c.lineTo(74,-98);c.lineTo(129,-42);c.closePath();c.fill();
      for(const xx of [-164,163]){c.beginPath();c.arc(xx,75,64,0,TAU);c.fill();c.fillStyle=gold;c.beginPath();c.arc(xx,75,38,0,TAU);c.fill();c.fillStyle=bg;c.beginPath();c.arc(xx,75,16,0,TAU);c.fill();}
      c.fillStyle=gold;for(let i=0;i<3;i++)c.fillRect(-238-i*14,-131-i*53,111-i*8,14);
    }else{
      const gear=(cx,cy,r)=>{c.beginPath();for(let j=0;j<48;j++){const a=j*TAU/48,d=(j%4<2?1:.78)*r,jx=cx+Math.cos(a)*d,jy=cy+Math.sin(a)*d;j?c.lineTo(jx,jy):c.moveTo(jx,jy)}c.closePath();c.fill();c.fillStyle=bg;c.beginPath();c.arc(cx,cy,r*.46,0,TAU);c.fill();c.fillStyle=cream;c.beginPath();c.arc(cx,cy,r*.17,0,TAU);c.fill();};
      gear(-73,-37,185);c.fillStyle=gold;gear(131,155,128);
      if(F.kind===3){c.fillStyle=cream;c.fillRect(-226,198,438,37);c.fillRect(-206,237,397,23);}
    }
    c.restore();
    const names=[['AMERICAN','FORGE'],['DETROIT','ASSEMBLY WORKS'],['JEFFERSON','TOOL & DIE'],['RIVER ROUGE','STAMPING']],lines=names[F.kind],tx=665,maxW=W-tx-85;
    c.textAlign='left';c.textBaseline='middle';for(let i=0;i<2;i++){
      let size=i?245:262;c.font=`900 ${size}px Arial Black,Arial`;while(c.measureText(lines[i]).width>maxW&&size>80)c.font=`900 ${size-=5}px Arial Black,Arial`;
      c.fillStyle='#251f1b';c.fillText(lines[i],tx+8,D*(.33+i*.27)+9);c.fillStyle=i?gold:cream;c.fillText(lines[i],tx,D*(.33+i*.27));
    }
    c.fillStyle=cream;c.font='700 61px Arial';c.fillText(F.sub,tx,D*.84,maxW);c.strokeStyle=gold;c.lineWidth=6;c.beginPath();c.moveTo(tx,D*.73);c.lineTo(W-85,D*.73);c.stroke();
    const r=seeded(571+F.kind);for(let i=0;i<380;i++){c.fillStyle=i%3?'#efb57422':'#251b112c';c.fillRect(54+r()*(W-110),54+r()*(D-110),.7+r()*5,.5+r()*2)}
  },false);
  box(h,g,w+.32,H+.31,.30,x,y,z-.13,h.mat(0xb27338,'metal'));h.face(g,w,H,x,y,z+.06,new h.T.Lit({map,side:h.T.double,emissive:0x9c6525,emissiveIntensity:.25}));
}

function factoryGableBay(h,g,m,x,y,z,w,d,rise){
  box(h,g,w,6.4,d,x,y+3.2,z,m.brick,[6,4]);box(h,g,w+.25,.28,d+.24,x,y+6.45,z,m.trim);
  const Y=y+6.57;
  for(const side of [-1,1]){const zf=z+side*d*.5,p=[x-w*.5,Y,zf,x+w*.5,Y,zf,x,Y+rise,zf];mesh(h,g,p,[0,0,1,0,.5,1],[0,1,2],m.brickDark).material.side=h.T.double;}
  for(const side of [-1,1]){const run=w*.5+.4,xx=x+side*run*.5,o=box(h,g,Math.hypot(run,rise)+.24,.25,d+.68,xx,Y+rise*.5,z,m.roofDark,[5,5]);o.rotation.z=-side*Math.atan2(rise,run);}
  box(h,g,.27,.31,d+.8,x,Y+rise+.09,z,m.steel,[5,4]);
  const face=z+d*.5+.03;for(const dx of [-w*.25,w*.25])window(h,g,m,x+dx,y+3.16,face,w*.31,4.17,true);
  if(w>10){const rim=h.cyl(g,1.17,1.17,.24,x,Y+rise*.49,face+.04,m.trim,20);rim.rotation.x=Math.PI/2;const vent=h.cyl(g,.91,.91,.28,x,Y+rise*.49,face+.14,m.darkSteel,20);vent.rotation.x=Math.PI/2;for(let j=-2;j<=2;j++)box(h,g,1.62,.09,.095,x,Y+rise*.49+j*.27,face+.31,m.gold);}
}

// Scale texture coordinates in world metres, including all vertical faces.
function box(h,g,w,H,d,x,y,z,mat,uvScale=null){
  const geo=new h.T.Box(w,H,d);
  if(uvScale&&geo.attributes.uv&&geo.attributes.position&&geo.attributes.normal){
    const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){
      const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i));
      if(a>.55)uv.setXY(i,Z/uvScale[0]+.5,Y/uvScale[1]+.5);else if(b>.55)uv.setXY(i,X/uvScale[0]+.5,Z/uvScale[1]+.5);else uv.setXY(i,X/uvScale[0]+.5,Y/uvScale[1]+.5);
    }uv.needsUpdate=true;
  }
  return h.mesh(g,geo,mat,x,y,z);
}
function mesh(h,g,p,u,idx,mat){const geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(new Float32Array(p),3));geo.setAttribute('uv',new h.T.Attribute(new Float32Array(u),2));if(idx)geo.setIndex(idx);geo.computeVertexNormals();return h.mesh(g,geo,mat)}
function beam(h,g,A,B,width,depth,mat){
  const t=h.T,V=new t.Vec(...A),W=new t.Vec(...B),d=W.clone().sub(V),L=d.length();if(L<.001)return null;
  const p=box(h,g,width,L,depth,(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,mat);
  p.quaternion.setFromUnitVectors(new t.Vec(0,1,0),d.normalize());return p;
}
function zone(h,t,name,x=0,z=0,y=0,yaw=0){const g=h.group();g.name=name;g.position.set(x,y,z);g.rotation.y=yaw;t.group.add(g);return g}
function inventory(t,id,name,kind,x,y,z,width,height,depth,yaw=0,extra={}){
  const C=Math.cos(yaw),S=Math.sin(yaw),footprint=[[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]].map(([a,b])=>[x+C*a+S*b,z-S*a+C*b]);
  t.motorMainObjects.push({id,name,kind,zone:'industrial',position:[x,y,z],dimensions:[width,height,depth],yaw,footprint,...extra});
}
function sign(h,g,key,title,sub,w,H,x,y,z,design=0){
  const tex=texture(h,'facade-sign-'+key,1536,512,(c,W,H)=>{
    const colors=['#552d27','#253e4b','#40332b','#3b4849'],bg=colors[design%4];c.fillStyle=bg;c.fillRect(0,0,W,H);
    c.fillStyle='#d2a86a';c.fillRect(18,18,W-36,H-36);c.fillStyle=bg;c.fillRect(25,25,W-50,H-50);c.strokeStyle='#dfbe8299';c.lineWidth=3;c.strokeRect(38,38,W-76,H-76);
    // Period commercial lettering with individual icon artwork.
    const iconX=125,iconY=H*.49;c.save();c.translate(iconX,iconY);c.fillStyle='#e4c28b';c.strokeStyle='#e4c28b';c.lineWidth=11;
    if(design===0){c.rotate(-.65);c.fillRect(-15,-65,30,159);c.fillRect(-57,-82,114,50);c.fillRect(-67,-91,26,68);c.fillRect(43,-91,23,68);}
    else if(design===1){c.beginPath();c.moveTo(-80,15);c.lineTo(-55,-27);c.lineTo(30,-34);c.lineTo(68,-8);c.lineTo(88,11);c.lineTo(87,35);c.lineTo(-80,35);c.closePath();c.fill();c.fillStyle=bg;c.fillRect(-39,-17,64,31);for(const X of [-52,60]){c.beginPath();c.arc(X,35,16,0,TAU);c.fill();}}
    else{c.beginPath();for(let j=0;j<32;j++){const a=j*TAU/32,r=j%4===0||j%4===3?77:61;const X=Math.cos(a)*r,Y=Math.sin(a)*r;j?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath();c.fill();c.fillStyle=bg;c.beginPath();c.arc(0,0,38,0,TAU);c.fill();c.fillStyle='#e4c28b';c.beginPath();c.arc(0,0,15,0,TAU);c.fill()}
    c.restore();
    c.textAlign='center';c.textBaseline='middle';let size=145;c.font=`900 ${size}px Arial Black,Arial`;while(c.measureText(title).width>W-285&&size>67)c.font=`900 ${size-=4}px Arial Black,Arial`;
    c.fillStyle='#171b1bbb';c.fillText(title,W*.565+3,H*.385+4);c.fillStyle='#f3d49b';c.fillText(title,W*.565,H*.385);
    c.font='600 49px Arial';c.fillStyle='#d9bb87';c.fillText(sub,W*.565,H*.74);
    const r=seeded(229+design);for(let i=0;i<150;i++){c.fillStyle=i%3?'#eac99d22':'#251d1838';c.fillRect(23+r()*(W-46),24+r()*(H-48),.5+r()*5,.5+r()*2)}
  },false);
  box(h,g,w+.36,H+.27,.27,x,y,z-.14,h.mat(0x523e32,'metal'));
  h.face(g,w,H,x,y,z+.01,new h.T.Lit({map:tex,side:h.T.double}));
}

function batchGroup(T,g){
  g.updateMatrixWorld(true);const inverse=g.matrixWorld.clone().invert(),buckets=new Map();
  g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.transparent||Array.isArray(o.material)||o.geometry.morphAttributes?.position?.length||o.userData.dynamic)return;const a=Object.keys(o.geometry.attributes);if(!a.every(k=>['position','normal','uv','color'].includes(k)))return;const key=[o.material.uuid,a.sort().join(','),o.castShadow,o.receiveShadow].join('|');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o)});
  let source=0,merged=0;
  for(const items of buckets.values()){
    if(items.length<2)continue;const first=items[0],attrs=Object.keys(first.geometry.attributes),count=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0),arrays={};for(const a of attrs)arrays[a]=new Float32Array(count*first.geometry.attributes[a].itemSize);
    let offset=0;const idx=[];
    for(const o of items){const geo=o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld)),N=geo.attributes.position.count;for(const a of attrs)arrays[a].set(geo.attributes[a].array,offset*geo.attributes[a].itemSize);if(geo.index)for(let i=0;i<geo.index.count;i++)idx.push(geo.index.array[i]+offset);else for(let i=0;i<N;i++)idx.push(i+offset);offset+=N;geo.dispose();o.parent.remove(o)}
    const geo=new T.Geometry();for(const a of attrs)geo.setAttribute(a,new T.Attribute(arrays[a],first.geometry.attributes[a].itemSize));geo.setIndex(idx);geo.computeBoundingSphere();const o=new T.Mesh(geo,first.material);o.name='Industrial static material batch';o.castShadow=first.castShadow;o.receiveShadow=first.receiveShadow;g.add(o);source+=items.length;merged++;
  }return {source,merged,drawsSaved:source-merged};
}

export function buildMotorCityIndustrial(T,t){
  const h=createHelpers(T),m=makeMaterials(h);t.motorMainObjects??=[];t.motorUpdates??=[];
  buildFactories(h,t,vividFactoryMaterials(h,m));buildRail(h,t,m);
  buildIndustrialYards(h,t,m);
}
function window(h,g,m,x,y,z,w,H,lit=true){
  box(h,g,w+.40,H+.36,.28,x,y,z,m.darkStone,[5,4]);box(h,g,w+.17,H+.17,.33,x,y,z+.035,m.darkSteel,[5,4]);
  h.face(g,w,H,x,y,z+.24,lit?m.amber:m.darkWindow);
  box(h,g,w+.68,.22,.60,x,y-H*.5-.16,z+.17,m.stone,[5,4]);
  // Physical jambs and the industrial mullion shadow across the sash.
  for(const side of [-1,1])box(h,g,.105,H+.04,.10,x+side*(w*.5+.048),y,z+.26,m.railSteel);
  box(h,g,.10,H,.10,x,y,z+.25,m.railSteel);box(h,g,w,.12,.12,x,y-H*.16,z+.25,m.railSteel);
}
function loadingDoor(h,g,m,x,z,w,H,lampMap){
  box(h,g,w+1.6,.29,3.1,x,H+.82,z+1.36,m.darkSteel);
  box(h,g,w+1.66,.23,.16,x,H+.73,z+2.91,m.yellow);
  for(let j=-1;j<=1;j++)box(h,g,1.2,.09,.52,x+j*w*.31,H+.6,z+2.34,m.light);
  box(h,g,w+.70,H+.60,.32,x,H*.50+.22,z,m.darkStone,[5,4]);box(h,g,w,H,.37,x,H*.50+.14,z+.08,m.corrugation,[4,4]);
  box(h,g,w+.16,.22,.55,x,H+.20,z+.11,m.darkSteel);box(h,g,w+.80,.23,1.23,x,H+.72,z+.53,m.steel);
  for(const side of [-1,1]){
    box(h,g,.23,H+.10,.31,x+side*(w*.5+.15),H*.50+.2,z+.22,m.darkSteel);
    h.cyl(g,.12,.15,1.36,x+side*(w*.5+.47),.73,z+.93,m.yellow,10);
    h.cyl(g,.12,.12,.16,x+side*(w*.5+.47),1.14,z+.93,m.black,10);
  }
  box(h,g,1.05,.29,.48,x,H+.62,z+.96,m.darkSteel);box(h,g,.88,.09,.36,x,H+.51,z+.97,m.light);
  if(lampMap){const pool=h.face(g,8.6,9.8,x,.085,z+4.6,lampMap);pool.rotation.x=-Math.PI/2;pool.castShadow=false;pool.receiveShadow=false;}
}
function sawtooth(h,g,m,w,d,H,count,rise){
  const step=d/count;
  for(let j=0;j<count;j++){
    const z0=-d*.5+j*step,z1=z0+step*.71,z2=z0+step;
    const p=[-w*.5-.25,H+.12,z0,w*.5+.25,H+.12,z0,-w*.5-.25,H+rise,z1,w*.5+.25,H+rise,z1];
    const roof=mesh(h,g,p,[0,0,w/6,0,0,step/5,w/6,step/5],[0,2,1,1,2,3],m.roofDark);roof.material.side=h.T.double;
    const stripP=[-w*.5,H+rise,z1,w*.5,H+rise,z1,-w*.5,H+.14,z2,w*.5,H+.14,z2];
    const strip=mesh(h,g,stripP,[0,1,w/7,1,0,0,w/7,0],[0,1,2,1,3,2],m.corrugation);strip.material.side=h.T.double;
    box(h,g,w+.74,.24,.31,0,H+rise+.05,z1,m.steel,[6,4]);box(h,g,w+.72,.21,.31,0,H+.17,z0,m.steel,[6,4]);
    // A full-height glass clerestory behind each saw tooth, broken by real
    // projecting mullions and weathered brick end cheeks.
    for(let x=-w*.5+3.8;x<w*.5-3.0;x+=7.7){
      const win=h.face(g,6.6,Math.max(1.0,rise*.68),x,H+rise*.58,z1+.17,m.darkWindow);
      win.rotation.x=Math.atan2(z2-z1,rise);box(h,g,.19,rise*.77,.24,x-3.5,H+rise*.54,z1+.25,m.steel);
    }
    for(const s of [-1,1]){
      const X=s*w*.5,p=[X,H,z0,X,H+rise,z1,X,H,z2];mesh(h,g,p,[0,0,.5,1,1,0],[0,1,2],m.brickDark).material.side=h.T.double;
    }
  }
}
function stack(h,g,m,x,z,H,radius,seed=0){
  H=H*1.31;radius*=1.54;
  const T=h.T,cloudHeight=H;
  box(h,g,radius*2.65,1.1,radius*2.65,x,.55,z,m.darkStone,[5,4]);
  const geo=new T.Cylinder(radius*.72,radius,H-1.0,26,1,false);
  const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*radius*TAU/6,uv.getY(i)*H/4);
  h.mesh(g,geo,m.brickDark,x,H*.5+.5,z);
  for(const y of [H*.32,H*.63,H-.8])h.cyl(g,radius*.79,radius*.81,.28,x,y,z,m.rust,24);
  h.cyl(g,radius*.88,radius*.84,.53,x,H-.25,z,m.stone,26);h.cyl(g,radius*.90,radius*.89,.22,x,H+.11,z,m.darkSteel,26);
  h.cyl(g,radius*.68,radius*.68,.18,x,H+.17,z,m.black,24);
  const ladderX=x+radius*.81;
  for(const Z of [-.26,.26])beam(h,g,[ladderX,2,z+Z],[ladderX,H-1.2,z+Z],.075,.075,m.steel);
  for(let y=2.15;y<H-1;y+=.65)beam(h,g,[ladderX-.06,y,z-.29],[ladderX-.06,y,z+.29],.065,.06,m.steel);
  return cloudHeight+.23;
}
function duct(h,g,m,points,r=1.1){
  for(let i=0;i<points.length-1;i++){
    const A=new h.T.Vec(...points[i]),B=new h.T.Vec(...points[i+1]),d=B.clone().sub(A),L=d.length(),p=h.cyl(g,r,r,L,A.x+d.x*.5,A.y+d.y*.5,A.z+d.z*.5,m.brightSteel,18);p.quaternion.setFromUnitVectors(new h.T.Vec(0,1,0),d.normalize());
    for(const f of [.09,.91]){const q=A.clone().lerp(B,f),band=h.cyl(g,r*1.08,r*1.08,.19,q.x,q.y,q.z,m.darkSteel,18);band.quaternion.copy(p.quaternion)}
    if(i>0)h.ell(g,r,r,r,A.x,A.y,A.z,m.brightSteel,16);
  }
}
function truck(h,g,m,index=0){
  const red=index%3===0?m.trainRed:index%3===1?m.railSteel:m.gold,w=3.2,L=9.0;
  box(h,g,w*.88,.48,L,0,.78,0,m.darkSteel);
  box(h,g,w,3.18,5.9,0,2.22,-.88,m.stone,[5,4]);box(h,g,w+.05,.19,6.08,0,3.86,-.88,m.brightSteel);
  for(const side of [-1,1]){box(h,g,.08,.44,5.82,side*w*.5,1.28,-.88,red);box(h,g,.10,2.92,.18,side*w*.5,2.2,-3.68,m.steel);}
  box(h,g,w*.92,2.48,2.34,0,1.87,2.95,red);box(h,g,w*.85,.48,2.30,0,3.28,2.91,red);
  box(h,g,w*.92,1.27,1.17,0,1.10,4.22,red);box(h,g,w*.78,.72,.18,0,1.18,4.79,m.darkSteel);for(let x=-.9;x<=.91;x+=.25)box(h,g,.07,.64,.21,x,1.20,4.83,m.brightSteel);
  box(h,g,w*.94,.23,.24,0,.82,4.83,m.brightSteel);box(h,g,w*.75,.81,.13,0,2.55,4.12,m.glass);
  box(h,g,.09,.83,.14,0,2.55,4.21,m.brightSteel);
  for(const side of [-1,1]){
    box(h,g,.14,.94,1.25,side*w*.465,2.54,3.19,m.glass);box(h,g,.19,.10,.30,side*w*.48,2.12,3.20,m.brightSteel);
    for(const z of [-2.55,2.72]){const wheel=h.cyl(g,.52,.52,.28,side*w*.49,.57,z,m.rubber,14);wheel.rotation.z=Math.PI/2;const hub=h.cyl(g,.28,.28,.32,side*w*.52,.57,z,m.brightSteel,14);hub.rotation.z=Math.PI/2;}
    const lamp=h.cyl(g,.23,.23,.14,side*1.05,1.40,4.84,m.light,14);lamp.rotation.x=Math.PI/2;
  }
}
function makeSmoke(h,t,m,source){
  const T=h.T,tex=texture(h,'factory-smoke-wisp',256,256,(c,W,H)=>{
    c.clearRect(0,0,W,H);const r=seeded(54122);
    for(let i=0;i<26;i++){const a=r()*TAU,rad=r()*65,x=W/2+Math.cos(a)*rad,y=H/2+Math.sin(a)*rad*.72,size=38+r()*45,q=c.createRadialGradient(x,y,1,x,y,size);q.addColorStop(0,i%3?'#fff1d4d2':'#d8d1c4c8');q.addColorStop(.45,'#f4ddc3a3');q.addColorStop(1,'#d1c7ba00');c.fillStyle=q;c.fillRect(x-size,y-size,size*2,size*2)}
  },false);
  const root=zone(h,t,'Industrial smoke '+source.id,source.x,source.z,source.y),clouds=[];
  for(let i=0;i<6;i++){
    const mat=new T.Basic({map:tex,color:0xf1d4b9,transparent:true,depthWrite:false,side:T.double,opacity:.40});
    const o=h.face(root,1,1,0,0,0,mat,Math.PI*.5);o.castShadow=false;o.receiveShadow=false;clouds.push(o);
  }
  t.motorUpdates.push((elapsed)=>{
    for(let i=0;i<clouds.length;i++){const o=clouds[i],p=((elapsed*.125+i/clouds.length+source.phase)%1),w=11.0+p*24.0;o.position.set(-p*13.4,1.0+p*31.4,p*25.5+Math.sin(p*3.9)*2);o.scale.set(w,w*.93,1);o.rotation.y=Math.PI*.32+Math.sin(p*4.1+i)*.37;o.material.opacity=(.35+.36*Math.sin(Math.PI*p))*(1-p*.78);}
  });
}

function buildFactories(h,t,m){
  const ground=t.groundAt?.(-373,0)??-.06,smoke=[],stats=[];
  const lampTex=texture(h,'canopy ground light',128,128,(c,W,H)=>{const q=c.createRadialGradient(W*.5,H*.44,0,W*.5,H*.44,W*.49);q.addColorStop(0,'#ffcb7850');q.addColorStop(.30,'#efb15b3b');q.addColorStop(1,'#f3c25700');c.fillStyle=q;c.fillRect(0,0,W,H)},false);
  const lampMat=new h.T.Basic({map:lampTex,transparent:true,depthWrite:false,side:h.T.double});
  for(const F of FACTORIES){
    const g=zone(h,t,F.name,F.x,F.z,ground,Math.PI/2),z=F.d*.5,w=F.w,H=F.h+15+F.kind%2*3,brick=F.kind%2===0?m.brickDark:m.brick;
    // Complete facing walls, deep workshop mass, real raised plinth and
    // articulated bays with recessed windows/roll-up loading entrances.
    box(h,g,w,H,F.d,0,H*.5,0,brick,[6,4]);box(h,g,w+.5,.62,F.d+.4,0,.31,0,m.darkStone,[5,4]);
    box(h,g,w+.80,.51,F.d+.52,0,H-.29,0,m.stone,[5,4]);box(h,g,w+.94,.50,F.d+.69,0,H+.23,0,brick,[6,4]);
    for(const y of [10.5,H-8.3])box(h,g,w+.22,.28,.55,0,y,z+.13,m.stone,[5,4]);
    const bays=Math.floor(w/10.2),pitch=w/bays;
    for(let j=0;j<bays;j++){
      const X=-w*.5+pitch*(j+.5),lit=(F.kind+j)%4!==0;
      window(h,g,m,X,14.9,z+.03,pitch*.70,7.15,lit);
      window(h,g,m,X,25.6,z+.04,pitch*.72,8.15,true);
      window(h,g,m,X,34.5,z+.04,pitch*.65,4.6,(j+F.kind)%5!==0);
      if(j===1||j===bays-2||j%3===1)loadingDoor(h,g,m,X,z+.08,pitch*.56,5.6,lampMat);
      else window(h,g,m,X,4.15,z+.06,pitch*.66,6.0,lit);
      if(j!==0){const pil=-w*.5+pitch*j;box(h,g,.73,H-.65,.56,pil,H*.5,z+.14,brick,[6,4]);box(h,g,1.04,.39,.71,pil,H-.91,z+.26,m.stone);box(h,g,.96,.42,.62,pil,.77,z+.24,m.darkStone);}
    }
    for(const side of [-1,1]){
      const X=side*w*.5;box(h,g,.85,H-.40,.72,X,H*.5,z+.22,brick,[6,4]);
      for(let j=0;j<5;j++){
        const Z=-F.d*.35+j*F.d*.17,sub=h.group();g.add(sub);sub.position.set(X,0,Z);sub.rotation.y=side*Math.PI/2;
        window(h,sub,m,0,33.35,.04,6.3,5.7,j%3!==0);window(h,sub,m,0,13.7,.04,5.85,7.6,(j+F.kind)%3!==0);window(h,sub,m,0,24.8,.04,6.35,7.6,true);window(h,sub,m,0,4.4,.04,5.1,5.6,false);
      }
    }
    sawtooth(h,g,m,w,F.d,H+.48,F.kind===1?8:F.kind===3?7:6,F.kind===1?5.7:5.1);
    // Front-facing pitched workshops and towering painted masonry murals
    // recreate the concept's bold industrial roof silhouettes. Name murals
    // are dimensional facade architecture high above the elevated train.
    const heroX=F.kind===0?-24:0,heroW=F.kind===0?56:w*.63,heroH=F.kind===0?20.0:16.8,heroY=H+(F.kind===0?14.1:6.0),frontDepth=F.kind===0?20:16;
    const extendedPier=F.kind===0?8:0;
    box(h,g,heroW+2.4,heroH+1.5+extendedPier,frontDepth,heroX,heroY-extendedPier*.5,z-frontDepth*.5,brick,[6,4]);
    box(h,g,heroW+3.1,.55,frontDepth+.58,heroX,heroY+heroH*.5+.77,z-frontDepth*.5,m.trim,[4,4]);
    box(h,g,heroW+2.8,.18,frontDepth+.31,heroX,heroY+heroH*.5+1.13,z-frontDepth*.5,m.roofDark,[5,5]);
    for(const side of [-1,1]){
      const X=heroX+side*(heroW*.5+1.06);box(h,g,1.12,heroH+1.8+extendedPier,.82,X,heroY-extendedPier*.5,z+.18,brick,[6,4]);box(h,g,1.62,.47,1.16,X,heroY+heroH*.5+.93,z+.32,m.stone,[4,4]);
    }
    factoryHeroSign(h,g,F,heroW,heroH,heroX,heroY,z+.34);
    for(const side of [-1,1])for(let i=-12;i<=12;i++){
      const x=heroX+i*heroW/24;
      box(h,g,.59,.56,.49,x,heroY+side*(heroH*.5+.36),z+.62,lampMat)
    }
    const gableW=w*.255;
    for(const side of [-1,1]){const X=side*(w*.5-gableW*.52);if(F.kind===0&&side<0)continue;factoryGableBay(h,g,m,X,H+.85,z-8.3,gableW,16.4,5.2+F.kind*.25);}
    if(F.kind!==0){for(const side of [-1,1])factoryGableBay(h,g,m,side*w*.165,H+4.15,z-23.5,w*.25,16.3,4.9);}
    // Directly visible approach-end mural and upper warm windows rather
    // than relying on a grazing view of the entire long wall.
    const endMural=h.group();g.add(endMural);endMural.position.set(w*.5+.17,0,z-15.1);endMural.rotation.y=Math.PI/2;
    box(h,endMural,26.6,12.3,.70,0,H-4.30,.06,brick,[6,4]);box(h,endMural,27.0,.37,.86,0,H+2.01,.08,m.trim);factoryHeroSign(h,endMural,F,25.2,11.0,0,H-4.15,.47);
    // Factory-specific massing and plant equipment, rather than identical
    // recoloured shells. Furnace towers, service chimneys and clerestory
    // roofs are visible well above the elevated interurban.
    if(F.kind===0){
      box(h,g,26,11,26,-w*.27,H+5.5,-F.d*.23,brick,[6,4]);box(h,g,27,.36,27,-w*.27,H+11.0,-F.d*.23,m.stone,[5,4]);
      for(const [i,X,Z,HH,r] of [[0,-45,-7,82,2.75],[1,-26,-12,75,2.3],[2,41,3,70,2.15]]){const top=stack(h,g,m,X,Z,HH,r,i);if(i!==1){const p=g.localToWorld(new h.T.Vec(X,top,Z));smoke.push({id:F.id+'-'+i,x:p.x,y:p.y,z:p.z,phase:i*.17})}}
      duct(h,g,m,[[-41,15,-6],[-41,32,-6],[-33,34,-8],[-27,34,-22]],1.45);
      duct(h,g,m,[[35,18,15],[35,26,15],[25,27,16],[25,33,-14]],1.15);
    }else if(F.kind===1){
      box(h,g,27,7.4,18,-w*.36,H+3.7,-F.d*.13,m.brick,[6,4]);box(h,g,28,.28,19,-w*.36,H+7.5,-F.d*.13,m.stone,[5,4]);
      const top=stack(h,g,m,w*.34,-F.d*.08,69.5,2.21,3),p=g.localToWorld(new h.T.Vec(w*.34,top,-F.d*.08));smoke.push({id:F.id,x:p.x,y:p.y,z:p.z,phase:.67});stack(h,g,m,-w*.32,-F.d*.19,62.8,1.82,4);
      for(const X of [-24,-8,8,24]){box(h,g,5.8,2.8,5.4,X,H+1.7,-F.d*.30,m.corrugation,[4,4]);box(h,g,6.0,.24,5.6,X,H+3.15,-F.d*.30,m.darkSteel);}
    }else if(F.kind===2){
      const towerX=-w*.35,towerZ=z-10;
      box(h,g,22,17.4,19,towerX,H+8.7,towerZ,brick,[6,4]);box(h,g,23,.55,20,towerX,H+17.4,towerZ,m.stone,[5,4]);box(h,g,15.8,6.0,13.8,towerX,H+20.4,towerZ,brick,[6,4]);box(h,g,17,.44,15.0,towerX,H+23.4,towerZ,m.stone);
      for(const X of [towerX-5,towerX,towerX+5])window(h,g,m,X,H+9.4,towerZ+9.55,3.3,12.6,true);
      h.cyl(g,1.15,1.50,2.9,towerX,H+24.7,towerZ,m.steel,14);
      const top=stack(h,g,m,43,-10,68.0,2.1,4),p=g.localToWorld(new h.T.Vec(43,top,-10));smoke.push({id:F.id,x:p.x,y:p.y,z:p.z,phase:.31});
      duct(h,g,m,[[43,20,15],[43,31,15],[34,32,16],[34,32,-16]],1.03);
    }else{
      box(h,g,22,11.9,21,w*.39,H+5.9,-F.d*.25,m.brickDark,[6,4]);box(h,g,23,.39,22,w*.39,H+11.9,-F.d*.25,m.stone,[5,4]);
      for(const [i,X,Z,HH] of [[0,-43,-9,69.5],[1,42,-14,76]]){const top=stack(h,g,m,X,Z,HH,2.45,i),p=g.localToWorld(new h.T.Vec(X,top,Z));if(i===1)smoke.push({id:F.id,x:p.x,y:p.y,z:p.z,phase:.84})}
      duct(h,g,m,[[-52,11,20],[-52,30,20],[-43,31,16],[-43,33,-20]],1.45);
      duct(h,g,m,[[44,14,15],[44,27,15],[34,29,15],[28,29,-22]],1.15);
    }
    // Grounding and loading context: truck platforms, equipment racks,
    // stacked pallets and steel drums outside the factory doors.
    box(h,g,w*.92,.19,12.8,0,.10,z+6.50,m.loading,[5,5]);
    for(const [i,X] of [[0,-w*.28],[1,w*.25]]){
      const sub=h.group();g.add(sub);sub.position.set(X,.12,z+7.0);sub.rotation.y=i%2?.10:-.11;truck(h,sub,m,F.kind+i);
    }
    for(let j=0;j<5;j++){
      const X=-w*.42+j*w*.20,Z=z+2.4;
      box(h,g,2.9,.17,1.8,X,.31,Z,m.rust,[3,3]);for(const dx of [-.9,.65]){box(h,g,1.25,1.10,1.18,X+dx,.93,Z,m.loading,[3,3]);box(h,g,1.29,.10,1.20,X+dx,1.50,Z,m.darkSteel)}
      for(let k=0;k<3;k++)h.cyl(g,.34,.34,.90,X+1.0+k*.76,.58,Z+1.7,m.darkSteel,12);
    }
    g.updateMatrixWorld(true); // smoke positions calculated in the same scene frame
    const record={id:F.id,stats:batchGroup(h.T,g)};stats.push(record);
    if(F.kind===0||F.kind===2){
      const works=g.clone(),Z=F.kind===0?67:-116;
      works.position.set(-176,ground,Z);works.rotation.y=-Math.PI/2;
      works.scale.set(.58,.48,.39);t.group.add(works);
      const vents=smoke.filter(a=>a.id.startsWith(F.id));
      for(const a of vents)smoke.push({...a,id:'assembly-'+a.id,x:-176-(a.x-F.x)*.39,z:Z-(a.z-F.z)*.58,y:ground+(a.y-ground)*.48});
    }
    inventory(t,F.id,F.name,'factory',F.x,ground,F.z,w,F.kind===0?82:F.kind===3?76:F.kind===2?68:69.5,F.d,Math.PI/2,{facadeX:F.x+F.d*.5,assetTier:'A',material:'authored saturated fired terracotta, glowing steel-sash glass, navy sawtooth and front-facing pitched roofs, huge original illustrated masonry murals'});
  }
  for(const [x,z,id] of [[-366,313,'Riverfront'],[-365,-317,'Packing'],[158,-250,'Midtown'],[165,-99,'Gear']]){
   const root=zone(h,t,id+' steam plant',x,z,ground);
   for(let i=-1;i<=1;i++){
     const Z=(x>0?11:17)*i,H=49+4*i+(x>0?32:0);
     const y=stack(h,root,m,x>0?i*6:0,Z,H,2.74,i+1);
     smoke.push({id:id+i,x:x>0?x+i*6:x,y,z:z+Z,phase:i*.27+.33})
   }
   batchGroup(h.T,root);
  }
  for(const source of smoke)makeSmoke(h,t,m,source);
  t.motorFactoryStats={blocks:FACTORIES.length,smokestackPlumes:smoke.length,batches:stats};
}
function railCoach(h,g,m,length,index,cabSign=0){
  const half=length/2,wide=1.86,base=1.0,top=3.91,ring=[];
  // Roll-formed passenger body, with rounded lower corners and continuous
  // curved shoulders. Cab cars have gently tapering streamlined noses.
  for(const [cx,cy,start] of [[wide-.31,base+.31,-Math.PI/2],[wide-.31,top-.31,0],[-wide+.31,top-.31,Math.PI/2],[-wide+.31,base+.31,Math.PI]])for(let j=0;j<4;j++){const a=start+j*Math.PI/6;ring.push([cx+.31*Math.cos(a),cy+.31*Math.sin(a)])}
  const rings=[[-half,.90],[-half+.55,1],[half-.55,1],[half,.90]].map(([z,s])=>[z,cabSign===Math.sign(z)?s:1]);
  const p=[],u=[],idx=[],N=ring.length;
  for(const [z,s] of rings)for(const [x,y] of ring){p.push(x*s,y,z);u.push(x/(wide*2)+.5,(y-base)/(top-base));}
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){const v=(i+1)%N,a=j*N+i,b=j*N+v,c=a+N,d=b+N;idx.push(a,b,c,b,d,c)}
  for(let i=1;i<N-1;i++)idx.push(0,i+1,i,(rings.length-1)*N,(rings.length-1)*N+i,(rings.length-1)*N+i+1);
  mesh(h,g,p,u,idx,m.trainRed).material.side=h.T.double;
  // Roof's actual curved profile, with rib seams and rooftop vent housings.
  const rp=[],ru=[],ri=[];
  for(const z of [-half-.04,half+.04])for(let i=0;i<=14;i++){const a=Math.PI*i/14,x=wide*Math.cos(a),y=top+.52*Math.sin(a);rp.push(x,y,z);ru.push(i/14,z/4)}
  for(let i=0;i<14;i++)ri.push(i,i+1,15+i,i+1,16+i,15+i);mesh(h,g,rp,ru,ri,m.trainRoof).material.side=h.T.double;
  box(h,g,wide*1.86,.28,length-.30,0,.86,0,m.darkSteel,[4,4]);
  for(const side of [-1,1]){
    const X=side*wide;
    box(h,g,.095,1.83,length-1.12,X,2.97,0,m.trainGold);box(h,g,.115,.105,length-.7,X*1.008,1.91,0,m.gold);box(h,g,.102,.13,length-.80,X*1.006,3.87,0,m.brightSteel);
    const count=7,spacing=(length-4.0)/count;
    for(let i=0;i<count;i++){
      const z=-(count-1)*spacing/2+i*spacing;
      box(h,g,.12,1.44,1.82,X*1.018,3.03,z,m.darkSteel);box(h,g,.158,1.23,1.61,X*1.030,3.03,z,m.glass);
      box(h,g,.174,1.22,.045,X*1.035,3.03,z,m.brightSteel);box(h,g,.18,.075,1.55,X*1.035,2.47,z,m.gold);
    }
    for(const z of [-half+1.10,half-1.10]){
      box(h,g,.128,2.54,.88,X*1.017,2.43,z,m.trainRed);box(h,g,.165,1.10,.64,X*1.036,3.05,z,m.glass);
      box(h,g,.17,.11,.94,X*1.033,1.18,z,m.brightSteel);box(h,g,.19,.06,.20,X*1.041,2.38,z+.26,m.gold);
    }
    // Actual wheel trucks, brake housings and chrome hubs.
    for(const z0 of [-length*.31,length*.31]){
      box(h,g,.34,.50,2.75,side*1.36,.89,z0,m.darkSteel);
      for(const z of [z0-.82,z0+.82]){const wheel=h.cyl(g,.52,.52,.25,side*1.35,.53,z,m.black,16);wheel.rotation.z=Math.PI/2;const hub=h.cyl(g,.28,.28,.27,side*1.46,.53,z,m.steel,14);hub.rotation.z=Math.PI/2;}
    }
  }
  box(h,g,1.10,.33,2.4,0,4.54,-length*.13,m.trainRoof);box(h,g,1.08,.32,1.55,0,4.54,length*.13,m.trainRoof);
  for(const sign of [-1,1]){
    if(cabSign===sign){
      const Z=sign*half;box(h,g,2.55,1.28,.12,0,3.00,Z+sign*.04,m.darkSteel);box(h,g,1.18,1.03,.15,-.67,3.03,Z+sign*.07,m.glass);box(h,g,1.18,1.03,.15,.67,3.03,Z+sign*.07,m.glass);
      const lamp=h.cyl(g,.35,.37,.17,0,3.76,Z+sign*.12,m.gold,18);lamp.rotation.x=Math.PI/2;const face=h.cyl(g,.26,.26,.19,0,3.76,Z+sign*.15,m.light,18);face.rotation.x=Math.PI/2;
      box(h,g,wide*1.38,.70,.13,0,1.76,Z+sign*.04,m.darkSteel);for(let x=-1.0;x<=1.02;x+=.28)box(h,g,.06,.66,.16,x,1.76,Z+sign*.08,m.brightSteel);
      box(h,g,wide*1.54,.16,.22,0,1.14,Z+sign*.16,m.gold);
    }else{
      box(h,g,1.55,2.58,.16,0,2.48,sign*(half+.06),m.black);box(h,g,1.29,2.30,.20,0,2.48,sign*(half+.12),m.darkSteel);
      for(let k=0;k<5;k++)box(h,g,1.60,.12,.18,0,1.45+k*.46,sign*(half+.16),m.black);
    }
    box(h,g,.32,.28,.70,0,.82,sign*(half+.26),m.darkSteel);
  }
}
function stationSign(h,g,key,title,line,w,H,x,y,z,small=''){
  const map=texture(h,'terminus-name-'+key,1536,768,(c,W,D)=>{
    const q=c.createLinearGradient(0,0,0,D);q.addColorStop(0,'#17374c');q.addColorStop(.65,'#21475b');q.addColorStop(1,'#102c3c');c.fillStyle=q;c.fillRect(0,0,W,D);
    c.strokeStyle='#f1bd60';c.lineWidth=13;c.strokeRect(13,13,W-26,D-26);c.lineWidth=3;c.strokeRect(33,33,W-66,D-66);
    for(const [x,s] of [[72,1],[W-72,-1]])for(let i=0;i<3;i++){c.fillStyle=i===1?'#f1d38b':'#c18d44';c.beginPath();c.moveTo(x,109+i*41);c.lineTo(x+s*130,109+i*41);c.lineTo(x+s*91,139+i*41);c.lineTo(x,139+i*41);c.fill();}
    c.textAlign='center';c.textBaseline='middle';let size=182;c.font=`900 ${size}px Arial Black,Arial`;while(c.measureText(title).width>W-220&&size>90)c.font=`900 ${size-=5}px Arial Black,Arial`;
    c.fillStyle='#0b222f';c.fillText(title,W*.5+5,D*.32+7);c.fillStyle='#f8e3ab';c.fillText(title,W*.5,D*.32);
    size=178;c.font=`900 ${size}px Arial Black,Arial`;while(c.measureText(line).width>W-145&&size>93)c.font=`900 ${size-=5}px Arial Black,Arial`;
    c.fillStyle='#0b222f';c.fillText(line,W*.5+5,D*.60+7);c.fillStyle='#ffdc84';c.fillText(line,W*.5,D*.60);
    if(small){c.font='700 50px Arial';c.fillStyle='#e1c884';c.fillText(small,W*.5,D*.85)}
  },false);
  box(h,g,w+.40,H+.38,.35,x,y,z-.13,h.mat(0x927441,'metal'));const plate=h.face(g,w,H,x,y,z+.08,new h.T.Lit({map,side:h.T.double,emissive:0x70512c,emissiveIntensity:.16}));plate.castShadow=false;
}
function stationClock(h,g,m,x,y,z,r,side=0){
  const clock=h.group();g.add(clock);clock.position.set(x,y,z);clock.rotation.y=side;const map=texture(h,'union-station clock',512,512,(c,W,H)=>{
    c.clearRect(0,0,W,H);c.fillStyle='#ead6a0';c.beginPath();c.arc(W/2,H/2,W*.465,0,TAU);c.fill();c.strokeStyle='#58442e';c.lineWidth=8;c.stroke();
    for(let i=0;i<60;i++){const a=i*TAU/60,cx=W/2,cy=H/2,R=W*(i%5?.403:.355);c.beginPath();c.moveTo(cx+Math.sin(a)*R,cy+Math.cos(a)*R);c.lineTo(cx+Math.sin(a)*W*.432,cy+Math.cos(a)*W*.432);c.strokeStyle='#493c2c';c.lineWidth=i%5?3:7;c.stroke()}
    c.font='bold 34px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#433629';for(let i=1;i<=12;i++){const a=i*TAU/12;c.fillText(String(i),W/2+Math.sin(a)*W*.288,H/2-Math.cos(a)*W*.288)}
    c.lineCap='round';c.strokeStyle='#423729';c.lineWidth=12;c.beginPath();c.moveTo(W*.5,H*.5);c.lineTo(W*.5+W*.14,H*.5-W*.11);c.stroke();c.lineWidth=8;c.beginPath();c.moveTo(W*.5,H*.5);c.lineTo(W*.5-W*.22,H*.5-W*.13);c.stroke();c.fillStyle='#423729';c.beginPath();c.arc(W*.5,H*.5,13,0,TAU);c.fill();
  },false);
  const rim=h.cyl(clock,r*1.09,r*1.09,.48,0,0,0,m.gold,48);rim.rotation.x=Math.PI/2;const frame=h.cyl(clock,r,r,.52,0,0,.05,m.darkSteel,48);frame.rotation.x=Math.PI/2;
  const face=h.face(clock,r*2,r*2,0,0,.34,new h.T.Lit({map,color:0xffffff,transparent:true,alphaTest:.55}));face.castShadow=false;
}
function decoWindow(h,g,m,x,y,z,w,H,door=false){
  box(h,g,w+.48,H+.55,.24,x,y,z,m.darkStone,[4,4]);box(h,g,w+.20,H+.24,.30,x,y,z+.05,m.railSteel);
  h.face(g,w,H,x,y,z+.23,door?m.glass:m.amber);for(const dx of [-w*.5,0,w*.5])box(h,g,.10,H+.05,.12,x+dx,y,z+.25,m.gold);
  for(const dy of [-H*.5,H*.12,H*.5])box(h,g,w+.04,.11,.13,x,y+dy,z+.24,m.gold);
  if(door){for(const side of [-1,1])box(h,g,.09,.57,.15,x+side*.18,y-.50,z+.32,m.brightSteel);box(h,g,w,.24,.30,x,y-H*.50+.20,z+.19,m.darkSteel)}
}
function decoPier(h,g,m,x,z,H,width=1.45){
  box(h,g,width,H,.65,x,H*.5,z,m.stone,[4,4]);for(let i=0;i<3;i++){const s=i-1;box(h,g,.12,H-.83,.11,x+s*.31,H*.5,z+.36,m.trim)}
  box(h,g,width+.50,.52,.95,x,.30,z+.10,m.darkStone,[4,4]);box(h,g,width+.48,.31,.94,x,H+.13,z+.10,m.trim);
}
function stationHeadHouse(h,t,m,sign,gY){
  const station='Motor City Union Station',topLine='MOTOR CITY',bottomLine='UNION STATION',id='motor-city-union',Z=-224;
  const g=zone(h,t,station,-289.2,Z,gY,-Math.PI/2),W=67.6,D=19.4,front=D*.5,H=18.2,wall=m.stone;
  // Limestone headhouse with a stepped Deco roofline, stone vertical ribs,
  // recessed bronze ticket-hall glazing and a fully developed entrance.
  box(h,g,W,H,D,0,H*.5,0,wall,[4,4]);box(h,g,W+.32,.63,D+.35,0,.32,0,m.darkStone,[4,4]);
  box(h,g,W+.42,.75,D+.35,0,H-.20,0,m.trim);box(h,g,W+.80,.25,D+.58,0,H+.31,0,m.gold);
  box(h,g,42,3.1,D-.5,0,H+1.55,-.22,wall,[4,4]);box(h,g,42.7,.35,D-.15,0,H+3.16,-.20,m.trim);
  box(h,g,21.6,9.0,D-1.50,0,H+4.5,-.3,wall,[4,4]);box(h,g,22.2,.39,D-.95,0,H+8.95,-.30,m.gold);
  box(h,g,17.2,4.4,D-5.8,0,H+11.0,-.68,wall,[4,4]);box(h,g,17.6,.42,D-5.34,0,H+13.41,-.68,m.trim);
  for(const side of [-1,1]){
    const tower=h.group();g.add(tower);tower.position.set(side*10.84,H+4.51,-.30);tower.rotation.y=side*Math.PI/2;
    for(const x of [-6.65,-3.35,0,3.35,6.65])decoWindow(h,tower,m,x,.35,.06,2.26,6.8);
    const crown=h.group();g.add(crown);crown.position.set(side*8.63,H+11.01,-.69);crown.rotation.y=side*Math.PI/2;
    for(const x of [-5.25,0,5.25])box(h,crown,.78,4.11,.32,x,.02,.17,m.trim);
  }
  const rear=h.group();g.add(rear);rear.position.set(0,H+4.53,-D*.5+.40);rear.rotation.y=Math.PI;
  for(const x of [-7,-2.3,2.3,7])decoWindow(h,rear,m,x,.34,.05,3.05,6.85);
  for(const x of [-6.75,6.75])box(h,g,.87,4.1,.29,x,H+11.05,front-2.78,m.trim);
  for(const side of [-1,1]){
    box(h,g,7.9,4.1,D-2.7,side*29.2,H+2.05,-.4,wall,[4,4]);box(h,g,8.3,.42,D-2.28,side*29.2,H+4.18,-.4,m.trim);
    for(const zz of [front-.04,-front+.04]){const panel=h.group();g.add(panel);panel.position.set(side*29.2,0,zz);panel.rotation.y=zz>0?0:Math.PI;for(const dx of [-2.35,0,2.35])decoWindow(h,panel,m,dx,H+1.84,.02,1.25,3.05)}
    decoPier(h,g,m,side*32.90,front+.08,H,1.75);
  }
  // Original architectural lettering on the main street-facing marquee and
  // on the front/rear racing approaches (normal of the south end is -Z).
  box(h,g,21.6,15.1,.74,0,14.0,front+.22,wall,[4,4]);
  for(const side of [-1,1]){decoPier(h,g,m,side*10.45,front+.56,24.3,2.00);box(h,g,2.65,.48,1.11,side*10.45,24.5,front+.65,m.trim)}
  stationSign(h,g,id+'-front',topLine,bottomLine,19.3,7.9,0,18.75,front+.82,'MOTOR CITY RAIL • REGIONAL SERVICE');
  stationClock(h,g,m,0,26.40,front+.41,2.65);
  box(h,g,10.4,.36,.99,0,23.10,front+.48,m.gold);
  for(const side of [-1,1]){
    const panel=h.group();g.add(panel);panel.position.set(side*(W*.5+.08),0,0);panel.rotation.y=side*Math.PI/2;
    for(const x of [-8.65,8.65])decoPier(h,panel,m,x,.18,22.0,1.45);
    box(h,panel,19.4,9.6,.66,0,18.4,.14,wall,[4,4]);
    stationSign(h,panel,id+'-end',topLine,bottomLine,17.0,8.15,0,18.65,.63,'THROUGH PASSENGER SERVICE');
    for(const x of [-5.5,0,5.5])decoWindow(h,panel,m,x,6.0,.04,3.7,7.35,false);
    box(h,panel,18.4,.36,1.15,0,10.12,.32,m.gold);box(h,panel,18.2,.25,1.15,0,13.78,.30,m.trim);
  }
  // Distinct occupied side ticket halls face the road. Doors are recessed
  // under a three-rib illuminated canopy with actual concrete entry steps.
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const x=side*(14.9+j*5.70);decoWindow(h,g,m,x,9.12,front+.04,4.10,12.7);decoPier(h,g,m,x+side*2.82,front+.06,15.65,.91);
  }
  for(const x of [-5.4,0,5.4]){
    box(h,g,4.72,7.4,.32,x,4.08,front+.18,m.darkSteel);decoWindow(h,g,m,x,3.77,front+.43,4.05,6.45,true);box(h,g,4.68,.27,.63,x,7.71,front+.42,m.trim);
  }
  for(const [y,z,dep,width] of [[.16,front+.76,1.40,22.6],[.39,front+.55,1.10,21.9],[.61,front+.29,.74,21.2]])box(h,g,width,.23,dep,0,y,z,m.darkStone,[4,4]);
  box(h,g,21.7,.62,2.20,0,8.47,front+.88,m.railSteel);box(h,g,22.0,.23,2.36,0,8.85,front+.91,m.gold);box(h,g,21.7,.13,.24,0,8.4,front+2.04,m.gold);
  for(let i=0;i<9;i++)box(h,g,.48,.11,.51,-8+i*2,8.07,front+1.39,m.light);
  for(const x of [-10.45,10.45]){box(h,g,.32,7.6,.32,x,4.02,front+1.49,m.railSteel);box(h,g,.59,.35,.57,x,.38,front+1.49,m.darkStone);}
  signLabel(h,g,'MAIN ENTRANCE','TICKETS • BAGGAGE',11.5,2.20,0,11.95,front+.70);
  const platformWall=h.group();g.add(platformWall);platformWall.position.z=-front-.02;platformWall.rotation.y=Math.PI;
  // This is the elevated boarding elevation; street-level rear masonry has
  // ordinary windows and no ticket entrance facing the racing circuit.
  for(let x=-27;x<=27;x+=9){decoWindow(h,platformWall,m,x,13.72,.04,4.7,4.32,true);box(h,platformWall,5.4,.29,1.15,x,11.55,.30,m.darkStone);decoWindow(h,platformWall,m,x,5.3,.04,4.55,7.30,false);}
  stationSign(h,platformWall,id+'-platform',topLine,bottomLine,19.2,6.50,0,23.8,.32,'THROUGH TRAINS • PLATFORM 1');
  stationClock(h,platformWall,m,0,29.0,-1.9,1.85);
  for(const side of [-1,1]){const x=side*W*.41;box(h,g,.60,.46,1.0,x,19.0,front+.13,m.gold)}
  // A low platform connecting wing places the boarding walkway against
  // the actual headhouse doors without blocking the train envelope.
  box(h,g,W-.16,.32,1.14,0,11.55,-front-.53,m.stone,[4,4]);box(h,g,W-1.0,.26,1.24,0,16.25,-front-.56,m.roof,[4,4]);
  const ym=industrialYardMaterials(h),r=seeded(888+sign);
  for(let i=0;i<15;i++){const x=-24+i*3.35+(r()-.5)*.9;if(Math.abs(x)<6&&i%2)continue;visitor(h,g,m,ym,r,x,front+.84+r()*.24,i+1,0)}
  inventory(t,id,station,'passenger-station-headhouse',-289.2,gY,Z,W,31.8,D,-Math.PI/2,{assetTier:'A',nameSigns:[topLine,bottomLine],streetFacadeX:-298.9,entranceFaces:'West, factory frontage road X−306',rearFacade:'Elevated boarding doors and lower windows only',service:'Through passenger rail'});
  return batchGroup(h.T,g);
}
function throughPlatform(h,t,m,sign,gY){
  const z=-224,g=zone(h,t,'Union Station through boarding platform and canopy',RAIL.x,z,gY),deck=RAIL.deck-gY,D=102;
  // One elevated public passenger platform directly behind the street-side
  // headhouse. Access from the east is limited to a fenced maintenance walk.
  for(const [x,w] of [[-3.81,3.47],[3.94,1.65]]){
    box(h,g,w,1.05,D,x,deck+.40,0,m.darkStone,[4,4]);box(h,g,w+.02,.15,D,x,deck+.99,0,m.stone,[4,4]);
    if(x<0){const lip=x+w*.5;box(h,g,.38,.065,D,lip,deck+1.09,0,m.yellow);box(h,g,.08,.09,D,lip-.30,deck+1.08,0,m.darkSteel);}
  }
  // Riveted train-shed steel arches are full, dimensional members with a
  // glass clerestory and an open train view beneath both high eaves.
  const roofH=deck+6.35,rise=3.38,halfW=5.85,roofCenter=-.76;
  for(let dz=-40;dz<=40;dz+=10){
    for(const side of [-1,1]){
      const x=side<0?-5.43:4.72;
      box(h,g,.58,deck+5.40,.62,x,(deck+5.40)*.50,dz,m.railSteel,[4,4]);box(h,g,.77,.24,.83,x,deck+1.13,dz,m.gold);
      box(h,g,1.42,.48,1.48,x,.24,dz,m.darkStone,[4,4]);box(h,g,.89,.25,.89,x,.63,dz,m.darkSteel);
      beam(h,g,[x,roofH-1.45,dz],[x-side*1.36,roofH+.48,dz],.25,.25,m.darkSteel);
      if(side<0&&Math.abs(dz)>32){beam(h,g,[x,.87,dz],[-3.42,deck-1.05,dz],.28,.30,m.railSteel);beam(h,g,[-3.42,1.5,dz],[x,deck-1.05,dz],.28,.30,m.railSteel);box(h,g,2.70,.30,.54,-4.42,deck-.62,dz,m.darkSteel);}
    }
    for(let i=0;i<10;i++){const a=i*Math.PI/10,b=(i+1)*Math.PI/10;beam(h,g,[Math.cos(a)*halfW+roofCenter,roofH+Math.sin(a)*rise,dz],[Math.cos(b)*halfW+roofCenter,roofH+Math.sin(b)*rise,dz],.21,.26,m.railSteel)}
  }
  for(let i=0;i<14;i++){
    const a=i*Math.PI/14,b=(i+1)*Math.PI/14,x0=Math.cos(a)*halfW+roofCenter,x1=Math.cos(b)*halfW+roofCenter,y0=roofH+Math.sin(a)*rise,y1=roofH+Math.sin(b)*rise;
    const p=[x0,y0,-42,x1,y1,-42,x1,y1,42,x0,y0,42],mat=i>=5&&i<=8?m.glass:m.trainRoof;mesh(h,g,p,[0,0,1,0,1,14,0,14],[0,1,2,0,2,3],mat).material.side=h.T.double;
    beam(h,g,[x0,y0,-42.4],[x0,y0,42.4],.12,.18,m.steel);
  }
  // Both canopy mouths are entirely open for trains bound in either
  // direction. Public access rises inside the headhouse to its upper doors.
  for(const dr of [-1,1]){const zz=dr*42.1;box(h,g,11.36,.32,.32,roofCenter,roofH+.19,zz,m.gold);for(let x=-5.3;x<4.4;x+=2.2)box(h,g,.09,.77,.10,x,roofH+.51,zz,m.steel);}
  box(h,g,.11,.12,D,4.77,deck+2.13,0,m.railSteel);for(let zz=-49;zz<=49;zz+=3.7)box(h,g,.12,1.18,.12,4.77,deck+1.65,zz,m.railSteel);
  const ym=industrialYardMaterials(h),r=seeded(992+sign);
  for(let i=0;i<34;i++){
    const zz=-44+i*2.52+(r()-.5)*1.1,xx=-3.18-r()*1.46,person=h.group();g.add(person);person.position.y=deck+1.08;visitor(h,person,m,ym,r,xx,zz,i+1);
  }
  // Platform benches, platform numbers and enclosed baggage carts.
  for(const zz of [-32,-12,11,30]){
    box(h,g,.62,.13,3.25,-5.05,deck+1.65,zz,m.trainGold);box(h,g,.11,.50,3.25,-5.29,deck+1.98,zz,m.trainGold);for(const delta of [-1.1,1.1])box(h,g,.10,.50,.18,-5.05,deck+1.43,zz+delta,m.railSteel);
    box(h,g,.08,1.43,.12,-5.02,deck+1.77,zz+3.4,m.darkSteel);const plate=h.group();g.add(plate);plate.position.set(-5.02,deck+2.56,zz+3.4);plate.rotation.y=Math.PI/2;signLabel(h,plate,'PLATFORM 1','THROUGH TRAINS',3.8,.80,0,0,0);
  }
  for(const zz of [-24,24]){box(h,g,.87,.20,1.9,-4.98,deck+1.48,zz,m.railSteel);box(h,g,.81,.82,1.55,-4.98,deck+2.0,zz,ym.card);}
  inventory(t,'union-boarding','Union Station through passenger platform and canopy','rail-platform',RAIL.x-.40,RAIL.deck,z,11.8,12,D,0,{assetTier:'A',throughPlatform:true,access:'Internal stairs and ticket hall on west street façade',passengers:34});
  return batchGroup(h.T,g);
}

// Exact class-mapped workshop entry. Calls the same game-ready builders
// and the same passenger coach geometry that the full circuit will use.
export function buildMotorCityStationProof(T,sign=-1){
  const h=createHelpers(T),m=makeMaterials(h),t={group:h.group(),motorMainObjects:[]};
  stationHeadHouse(h,t,m,-1,-.06);throughPlatform(h,t,m,-1,-.06);
  const rail=zone(h,t,'Workshop through tracks',RAIL.x,-224,-.06),deck=RAIL.deck+.06;
  box(h,rail,RAIL.width,.39,108,0,deck-.22,0,m.darkSteel,[6,4]);
  for(const side of [-1,1]){box(h,rail,.14,.12,108,side*.83,deck+.20,0,m.brightSteel);for(let z=-52;z<=52;z+=10)box(h,rail,.48,deck-1.10,.52,side*3.42,(deck-1.10)*.5,z,m.railSteel);}
  for(let z=-53.5;z<54;z+=1.25)box(h,rail,4.7,.16,.24,0,deck+.09,z,m.darkSteel);
  const train=zone(h,t,'Station proof train',RAIL.x,-224,RAIL.deck+.17),lengths=[20.3,19.6,19.6,20.3],gap=.72,total=lengths.reduce((a,b)=>a+b,0)+gap*3;let pos=-total/2;
  for(let i=0;i<lengths.length;i++){const g=h.group();train.add(g);g.position.z=pos+lengths[i]*.5;railCoach(h,g,m,lengths[i],i,i===0?-1:i===3?1:0);batchGroup(T,g);pos+=lengths[i]+gap;}
  t.group.position.set(280,0,224);return t.group;
}
function signLabel(h,g,title,sub,w,H,x,y,z){
  const map=texture(h,'rail-plate-'+title+'-'+sub,1024,256,(c,W,H)=>{
    c.fillStyle='#19354b';c.fillRect(0,0,W,H);c.strokeStyle='#e5b44b';c.lineWidth=13;c.strokeRect(9,9,W-18,H-18);
    for(const s of [-1,1]){const x=s<0?48:W-48;c.fillStyle='#efbd54';for(let j=0;j<3;j++){c.beginPath();c.moveTo(x,79+j*34);c.lineTo(x+s*85,79+j*34);c.lineTo(x+s*66,103+j*34);c.lineTo(x,103+j*34);c.fill()}}
    c.textAlign='center';c.textBaseline='middle';let size=95;c.font=`900 ${size}px Arial Black,Arial`;while(c.measureText(title).width>W-190)c.font=`900 ${size-=3}px Arial Black,Arial`;c.fillStyle='#ffe3a0';c.fillText(title,W/2,H*(sub?.42:.51));if(sub){c.font='700 34px Arial';c.fillText(sub,W/2,H*.77)}
  },false);
  box(h,g,w+.14,H+.14,.18,x,y,z-.10,h.mat(0x274358,'metal'));
  h.face(g,w,H,x,y,z+.03,new h.T.Lit({map,side:h.T.double}));
}
function buildRail(h,t,m){
  const ground=t.groundAt?.(RAIL.x,0)??-.06,deck=RAIL.deck-ground,segments=[];
  const begin=RAIL.start,end=RAIL.end;
  // Exterior supports flank the existing city carriageway and bridge
  // across arterial streets, never placing columns or low diagonals in it.
  const bents=[];
  for(let z=-2184;z<=2184;z+=24){const a=Math.abs(z);if((a>650&&z%48!==0)||(a>301&&a<345)||(a>458&&a<482)||(a>520&&a<544)||(z>-91&&z<-73)||(z>64&&z<81))continue;bents.push(z);}
  for(const side of [-1,1])for(const z of [300,346,460,480,522,542])if(!bents.includes(side*z)&&!bents.some(q=>Math.abs(q-side*z)<5))bents.push(side*z);bents.sort((a,b)=>a-b);
  for(let start=begin;start<end;start+=96){
    const stop=Math.min(end,start+96),mid=(start+stop)/2,len=stop-start,g=zone(h,t,'Steel interurban trestle '+start,RAIL.x,mid,ground);
    const min=start-mid,max=stop-mid,detail=Math.abs(mid)<350,remote=Math.abs(mid)>650,webStep=detail?3.2:9.6;
    box(h,g,RAIL.width,.39,len,0,deck-.22,0,m.darkSteel,[6,4]);
    for(const side of [-1,1]){
      const X=side*4.30;box(h,g,.36,.45,len,X,deck-.39,0,m.railSteel);box(h,g,.42,.32,len,X,deck-1.54,0,m.darkSteel);
      if(remote)box(h,g,.22,1.13,len,X,deck-1.00,0,m.railSteel,[6,4]);
      else for(let z=min;z<max-.2;z+=webStep){const zz=Math.min(z+webStep,max);beam(h,g,[X,deck-.53,z],[X,deck-1.43,zz],.18,.22,m.railSteel);if(detail)beam(h,g,[X,deck-1.46,z],[X,deck-.52,zz],.18,.22,m.railSteel);}
      box(h,g,.14,.12,len,side*.83,deck+.20,0,m.brightSteel);
      // The steel flange along each edge has its own dimensional handrail.
      box(h,g,.08,.78,len,side*4.62,deck+.45,0,m.railSteel);
      if(!remote)for(let z=min+.8;z<max;z+=detail?5.4:11)box(h,g,.10,.91,.10,side*4.62,deck+.45,z,m.darkSteel);
    }
    for(let z=min+.55;z<max;z+=remote?8:detail?1.25:2.5)box(h,g,4.7,.16,.24,0,deck+.09,z,m.darkSteel);
    for(const [i,global] of bents.entries()){
      if(global<start||global>=stop)continue;const z=global-mid,outer=Math.abs(global)>279;
      if(outer){
        for(const X of [-4.30,5.30]){box(h,g,.70,.39,.84,X,.20,z,m.stone,[4,4]);box(h,g,.48,deck-1.1,.63,X,(deck-1.1)*.5+.20,z,m.railSteel,[4,4]);box(h,g,.66,.33,.87,X,deck-1.23,z,m.darkSteel);}
        box(h,g,10.1,.57,.74,.50,deck-1.27,z,m.railSteel);for(const X of [-4.3,5.3])beam(h,g,[X,deck-2.30,z],[X*.76,deck-1.14,z],.21,.26,m.railSteel);
        continue;
      }
      for(const side of [-1,1]){
        const X=side*3.42;box(h,g,1.45,.52,1.55,X,.26,z,m.stone,[5,4]);box(h,g,.52,deck-1.2,.55,X,(deck-1.2)*.5+.25,z,m.railSteel,[4,4]);
        box(h,g,.80,.21,.78,X,.58,z,m.darkSteel);box(h,g,1.25,.31,1.47,X,deck-1.23,z,m.darkSteel);
        for(const dz of [-.31,.31])box(h,g,.62,deck-1.4,.12,X,(deck-1.4)*.5+.35,z+dz,m.railSteel);
        // Long diagonal braces join the true bents and the horizontal chord.
        const next=bents[i+1];if(next!==undefined&&Math.abs(next)<280){const zz=next-mid;beam(h,g,[X,1.35,z],[X,deck-1.38,zz],.29,.27,m.railSteel);beam(h,g,[X,deck-1.38,z],[X,1.35,zz],.29,.27,m.railSteel)}
        for(const y of [5.4,9.0])box(h,g,.37,.20,1.16,X,y,z,m.darkSteel);
      }
      beam(h,g,[-3.42,2.2,z],[3.42,deck-1.4,z],.34,.31,m.railSteel);beam(h,g,[3.42,2.2,z],[-3.42,deck-1.4,z],.29,.29,m.railSteel);
      box(h,g,RAIL.width+.15,.48,.66,0,deck-1.36,z,m.railSteel);box(h,g,7.50,.26,.28,0,5.2,z,m.darkSteel);
    }
    if((mid>-150&&mid<-50)||(mid>70&&mid<170)){
      const plate=h.group();g.add(plate);plate.position.set(4.58,deck-.83,0);plate.rotation.y=Math.PI/2;signLabel(h,plate,'MOTOR CITY RAIL','REGIONAL PASSENGER SERVICE',35,2.18,0,0,0);
    }
    segments.push(batchGroup(h.T,g));
  }
  const stationStats={headHouse:stationHeadHouse(h,t,m,-1,ground),platform:throughPlatform(h,t,m,-1,ground)};
  const train=zone(h,t,'Moving red and gold Motor City regional passenger train',RAIL.x,-224,RAIL.deck+.17),coachStats=[],lengths=[20.3,19.6,19.6,20.3],gap=.72,total=lengths.reduce((a,b)=>a+b,0)+gap*3;
  let pos=-total/2;
  for(let i=0;i<lengths.length;i++){
    const g=h.group();train.add(g);g.position.z=pos+lengths[i]/2;railCoach(h,g,m,lengths[i],i,i===0?-1:i===lengths.length-1?1:0);coachStats.push(batchGroup(h.T,g));pos+=lengths[i]+gap;
  }
  const dwell=7,v=32,ramp=4,station=-224,offsite=2140,accelDistance=v*ramp*.5,gapTime=6;
  const schedule=dir=>{const origin=-dir*offsite,destination=dir*offsite,cruiseIn=(Math.abs(station-origin)-accelDistance)/v,cruiseOut=(Math.abs(destination-station)-accelDistance)/v,arrival=cruiseIn+ramp,departure=arrival+dwell,time=departure+ramp+cruiseOut;return {origin,destination,cruiseIn,arrival,departure,time};};
  const north=schedule(1),south=schedule(-1),legSpan=north.time+gapTime,period=legSpan*2;
  t.motorRail={x:RAIL.x,startZ:begin,endZ:end,deckY:RAIL.deck,trackWidth:RAIL.width,trainLength:total,cars:4,centerZ:train.position.z,speedMps:0,periodSeconds:period,dwellSeconds:dwell,stationCenters:[station],stationNames:['Motor City Union Station'],throughService:true,cityDirections:['South regional corridor','North regional corridor'],status:'Boarding at Motor City Union Station',trestleBents:bents.length,batches:segments,stationBatches:stationStats,coachBatches:coachStats};
  t.motorUpdates.push((elapsed)=>{
    const clock=(((elapsed+north.arrival)%period)+period)%period,dir=clock<legSpan?1:-1,leg=clock<legSpan?clock:clock-legSpan,s=dir>0?north:south;
    train.visible=leg<s.time;
    let speed=0;
    if(leg<s.cruiseIn){train.position.z=s.origin+dir*v*leg;speed=v;}
    else if(leg<s.arrival){const q=leg-s.cruiseIn;train.position.z=station-dir*(accelDistance-v*q+v*q*q/(2*ramp));speed=v*(1-q/ramp);}
    else if(leg<s.departure){train.position.z=station;}
    else if(leg<s.departure+ramp){const q=leg-s.departure;train.position.z=station+dir*v*q*q/(2*ramp);speed=v*q/ramp;}
    else if(leg<s.time){train.position.z=station+dir*(accelDistance+v*(leg-s.departure-ramp));speed=v;}
    else train.position.z=s.destination;
    t.motorRail.speedMps=dir*speed;t.motorRail.status=!train.visible?'Off-map regional transfer':leg>=s.arrival&&leg<s.departure?'Boarding at Motor City Union Station':dir>0?'Regional northbound service':'Regional southbound service';
    t.motorRail.centerZ=train.position.z;
  });
  inventory(t,'motor-city-regional-rail','Motor City elevated regional through railway','rail',RAIL.x,ground,0,RAIL.width,RAIL.deck,end-begin,0,{deckHeight:RAIL.deck,trainCars:4,route:[[RAIL.x,RAIL.deck,begin],[RAIL.x,RAIL.deck,end]],station:'motor-city-union',offMapConnections:true,assetTier:'A'});
  inventory(t,'motor-city-regional-train','Moving red and gold regional passenger train','moving-train',RAIL.x,RAIL.deck+.17,0,3.8,4.7,total,0,{travelRange:[-offsite,offsite],cars:4,animated:true,stationDwellSeconds:dwell,throughService:true,assetTier:'A'});
}

// The factory lots and two commuter courts are separate from the frontage
// road, with striped stalls, a six-metre aisle and open entrance throats.
function industrialYardMaterials(h){
  const T=h.T,asphalt=texture(h,'factory court asphalt',512,512,(c,w,d)=>{
    const r=seeded(701);c.fillStyle='#595954';c.fillRect(0,0,w,d);
    for(let i=0;i<7500;i++){c.fillStyle=['#23292b42','#91918a47','#b1a98c22','#66676071'][i%4];c.fillRect(r()*w,r()*d,.7+r()*2.2,.5+r()*1.7)}
    for(let i=0;i<16;i++){let x=r()*w,y=r()*d;c.beginPath();c.moveTo(x,y);for(let j=0;j<5;j++){x+=(r()-.5)*16;y+=r()*12;c.lineTo(x,y)}c.strokeStyle='#30333065';c.lineWidth=.8;c.stroke()}
  });
  const paints=[0x963d2e,0x4c788b,0xe3c9a2,0x76543a,0xb4b6aa,0x574d6a,0x3e624e,0xa7a04e,0x333b47,0xeee3ce,0x234c73,0xb16b49];
  const file='assets/golden-finish/crowd-atlas.webp',atlas=h.tex('motor-industrial-station-standing-atlas',2048,2048,(c,w,d)=>c.clearRect(0,0,w,d));
  if(!atlas.userData.industrialLoading){
    atlas.userData={asset:file,file,authored:false,industrialLoading:true};
    if(typeof Image!=='undefined'){
      const img=new Image();img.onload=()=>{if(img.naturalWidth!==2048||img.naturalHeight!==2048){console.error('Motor City station standing artwork resolution mismatch');return}atlas.dispose();atlas.source=new atlas.source.constructor(img);atlas.needsUpdate=true;atlas.userData.authored=true;};img.onerror=()=>console.error('Motor City station standing artwork missing');img.src=new URL('./'+file,import.meta.url).href;
    }
  }
  const crowd=new T.Lit({map:atlas,color:0xffffff,alphaTest:.42,side:T.double});crowd.color.multiplyScalar(1.17);
  return {asphalt:new T.Lit({map:asphalt}),mark:h.mat(0xebdfbd,'solid'),safety:h.mat(0xe4b94b,'solid'),curb:h.mat(0xb0aa97,'concrete'),paint:paints.map(color=>new T.Phong({color,shininess:36,specular:0x687985})),autoGlass:new T.Phong({color:0x354a54,shininess:56,specular:0xa9b4ae,side:T.double}),chrome:h.mat(0xa4a9a6,'chrome'),wood:h.mat(0xa07b50,'wood'),card:h.mat(0xb19a76,'concrete'),crowd};
}
function quad(h,g,points,mat){return mesh(h,g,points.flat(),[0,0,1,0,1,1,0,1],[0,1,2,0,2,3],mat)}
function parkedCar(h,g,m,ym,r,x,z,yaw,index){
  const a=h.group();g.add(a);a.position.set(x,.083,z);a.rotation.y=yaw;
  const length=4.55+r()*.65,width=1.86+r()*.26,L=length*.5,W=width*.5,style=index%5,paint=ym.paint[index%ym.paint.length],wagon=style===2,pickup=style===4;
  const profile=[[-W+.20,-L],[W-.20,-L],[W,-L+.24],[W,L-.24],[W-.18,L],[-W+.18,L],[-W,L-.24],[-W,-L+.24]];
  const p=[],uv=[],idx=[];
  for(const [y,s] of [[.42,.965],[.94,1],[1.03,.92]])for(const [X,Z] of profile){p.push(X*s,y,Z*(s>.94?1:.985));uv.push(X/width+.5,Z/length+.5)}
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){const k=j*8+i,n=j*8+(i+1)%8;idx.push(k,n,k+8,n,n+8,k+8)}
  for(let i=1;i<7;i++)idx.push(16,16+i,17+i);
  const body=mesh(h,a,p,uv,idx,paint);body.material.side=h.T.double;
  const bottomLow=wagon?-1.65:pickup?-.30:-1.35,bottomHigh=.99,roofLow=wagon?-1.48:pickup?-.17:-.88,roofHigh=pickup?.74:.50,roofY=pickup?1.78:wagon?1.70:1.55,C=width*.40,R=width*.36;
  quad(h,a,[[-C,1.03,bottomHigh],[C,1.03,bottomHigh],[R,roofY,roofHigh],[-R,roofY,roofHigh]],ym.autoGlass);
  quad(h,a,[[-R,roofY,roofLow],[R,roofY,roofLow],[C,1.03,bottomLow],[-C,1.03,bottomLow]],ym.autoGlass);
  box(h,a,2*R+.10,.10,roofHigh-roofLow+.11,0,roofY+.035,(roofLow+roofHigh)/2,paint);
  for(const side of [-1,1]){
    quad(h,a,[[side*C,1.05,bottomLow],[side*C,1.05,bottomHigh],[side*R,roofY,roofHigh],[side*R,roofY,roofLow]],ym.autoGlass);
    for(const u of [0,.47,1]){
      const lo=bottomLow+(bottomHigh-bottomLow)*u,hi=roofLow+(roofHigh-roofLow)*u;
      beam(h,a,[side*(C+.007),1.04,lo],[side*(R+.014),roofY+.02,hi],.07,.06,paint);
    }
    box(h,a,.06,.045,bottomHigh-bottomLow+.03,side*C,1.055,(bottomHigh+bottomLow)*.5,ym.chrome);
    for(const q of [-1,1]){const zz=q*length*.305,wheel=h.cyl(a,.385,.385,.25,side*W*.925,.406,zz,m.rubber,10);wheel.rotation.z=Math.PI/2;const hub=h.cyl(a,.21,.21,.27,side*W*.96,.407,zz,ym.chrome,10);hub.rotation.z=Math.PI/2}
    box(h,a,.07,.055,.25,side*W,.88,-.30,ym.chrome);box(h,a,.14,.09,.22,side*(W+.075),1.15,.66,paint);
    box(h,a,.37,.20,.10,side*W*.63,.84,L+.009,m.cream);box(h,a,.35,.17,.10,side*W*.64,.83,-L-.014,m.trainRed);
  }
  if(pickup){box(h,a,width*.72,.08,1.55,0,1.055,-1.35,m.darkSteel);for(const side of [-1,1])box(h,a,.10,.27,1.65,side*W*.84,1.18,-1.33,paint)}
  box(h,a,width*.91,.14,.19,0,.59,L+.015,ym.chrome);box(h,a,width*.91,.14,.19,0,.59,-L-.015,ym.chrome);
  box(h,a,width*.48,.23,.055,0,.86,L+.045,m.darkSteel);box(h,a,.28,.10,.07,0,.72,-L-.05,m.cream);
}
function paintedStrip(h,g,w,d,x,z,mat){const o=box(h,g,w,.014,d,x,.069,z,mat);o.castShadow=false;return o}
function parkingCourt(h,t,m,ym,id,x0,x1,z0,z1,seed,rows=2,accessSide=-1){
  const midX=(x0+x1)/2,midZ=(z0+z1)/2,W=x1-x0,D=z1-z0,r=seeded(seed),y=t.groundAt?.(midX,midZ)??-.06,g=zone(h,t,id,midX,midZ,y),gap=7.6;
  const asphalt=box(h,g,W,.071,D,0,.014,0,ym.asphalt,[8,8]);asphalt.castShadow=false;
  // End islands and access on the frontage-road side. The other end has a
  // turning bulb so queued vehicles never block the parking lane.
  const openings=[-D*.5+5.9,D*.5-5.9];
  for(const side of [-1,1]){
    const x=side*(W*.5-.14),breakForAccess=side===accessSide;
    if(breakForAccess){
      for(const [a,b] of [[-D*.5,openings[0]-gap*.5],[openings[0]+gap*.5,openings[1]-gap*.5],[openings[1]+gap*.5,D*.5]])if(b-a>.1)box(h,g,.30,.18,b-a,x,.10,(a+b)*.5,ym.curb);
      for(const z of openings)box(h,g,1.4,.059,gap,x+side*.78,.015,z,ym.asphalt,[8,8]);
    }else box(h,g,.31,.18,D,x,.10,0,ym.curb);
    box(h,g,W,.19,.29,0,.10,side*(D*.5-.14),ym.curb);
  }
  let cars=0,stalls=0;const rowsOnSides=rows===2?[-1,1]:[-accessSide];
  for(const side of rowsOnSides){
    const center=side*(W*.5-2.92),marksX=side*(W*.5-2.91),useAccess=side===accessSide;
    const start=-D*.5+2.4,stop=D*.5-2.4,step=2.65;
    for(let z=start;z+step*.5<stop;z+=step){
      const open=useAccess&&openings.some(p=>Math.abs(p-z)<gap*.5+step*.65);if(open)continue;
      paintedStrip(h,g,5.05,.09,marksX,z-step*.5,ym.mark);paintedStrip(h,g,.12,.16,center+side*2.17,z,ym.safety);stalls++;
      if(r()<.075)continue;
      const yaw=side*Math.PI/2+(r()-.5)*.075;parkedCar(h,g,m,ym,r,center+(r()-.5)*.37,z+(r()-.5)*.36,yaw,(seed+cars*7+Math.floor(r()*17))%120);cars++;
    }
  }
  const aisleX=rows===2?0:accessSide*2.45;
  for(let z=-D*.5+10;z<D*.5-8;z+=13)paintedStrip(h,g,.11,3.7,aisleX,z,ym.safety);
  for(const zz of [-D*.5+1.0,D*.5-1.0])paintedStrip(h,g,Math.min(5.4,W*.39),.16,aisleX,zz,ym.mark);
  // Modest lamp posts stay within the end islands and clear the access aisle.
  for(const zz of [-D*.5+.70,D*.5-.70]){
    const xx=-accessSide*(W*.5-.62);h.cyl(g,.085,.14,6.4,xx,3.2,zz,m.darkSteel,8);h.cyl(g,.28,.38,.26,xx,.13,zz,m.darkStone,8);
    box(h,g,1.02,.19,.32,xx+accessSide*.43,6.36,zz,m.darkSteel);box(h,g,.70,.05,.26,xx+accessSide*.47,6.23,zz,m.light);
  }
  const batch=batchGroup(h.T,g);inventory(t,id,id,'parking-lot',midX,y,midZ,W,.2,D,0,{stalls,vehicles:cars,aisleWidth:rows===2?6.1:6.0,access:'Factory frontage or rear service road'});return {cars,stalls,batch};
}
function stockRack(h,g,m,ym,x,z,index){
  const a=h.group();g.add(a);a.position.set(x,.08,z);
  for(let i=0;i<3;i++){
    const zz=(i-1)*2.25;
    box(h,a,3.28,.17,1.95,0,.16,zz,ym.wood,[2,2]);for(const xx of [-1.23,0,1.23])box(h,a,.17,.11,1.90,xx,.07,zz,m.darkSteel);
    if(index%3===0){for(let j=0;j<2;j++){box(h,a,2.98,.41,1.66,-.05,.48+j*.47,zz,m.steel,[4,4]);for(const xx of [-.97,.97])box(h,a,.12,.47,1.7,xx,.49+j*.47,zz,m.darkSteel)}}
    else if(index%3===1){for(const xx of [-.86,.86]){box(h,a,1.43,1.31,1.53,xx,.87,zz,ym.card,[2,2]);box(h,a,1.48,.085,1.58,xx,1.55,zz,ym.wood);box(h,a,.15,1.35,1.57,xx,.87,zz,m.darkSteel)}}
    else for(const xx of [-1.0,0,1.0]){h.cyl(a,.42,.42,1.11,xx,.80,zz,index%2?m.rust:m.railSteel,10);h.cyl(a,.43,.43,.07,xx,1.37,zz,m.darkSteel,10)}
  }
}
function forklift(h,g,m,ym,x,z,yaw){
  const a=h.group();g.add(a);a.position.set(x,.08,z);a.rotation.y=yaw;
  box(h,a,1.45,.70,2.4,0,.65,-.19,m.yellow);box(h,a,1.33,.31,1.22,0,1.15,-.69,m.yellow);box(h,a,.54,.19,.55,0,1.32,.21,m.black);
  for(const side of [-1,1]){
    for(const zz of [-.91,.74]){const o=h.cyl(a,.34,.34,.22,side*.77,.36,zz,m.rubber,10);o.rotation.z=Math.PI/2;}
    for(const zz of [-.77,.61])box(h,a,.075,1.36,.075,side*.59,1.86,zz,m.darkSteel);
    box(h,a,.13,2.0,.12,side*.49,1.23,1.16,m.darkSteel);box(h,a,.14,.075,1.31,side*.43,.28,1.85,m.darkSteel);
  }
  box(h,a,1.36,.13,1.46,0,2.55,-.08,m.yellow);box(h,a,1.13,.11,.16,0,1.47,1.19,m.darkSteel);
}
function loadingYard(h,t,m,ym,F,seed){
  const front=F.x+F.d*.5,centerX=(front-312)/2,W=-312-front,D=F.w*.96,y=t.groundAt?.(centerX,F.z)??-.06,g=zone(h,t,F.name+' freight receiving yard',centerX,F.z,y),r=seeded(seed);
  const asphalt=box(h,g,W,.062,D,0,.016,0,ym.asphalt,[8,8]);asphalt.castShadow=false;
  const roadX=W*.5-.22;for(let z=-D*.5+5;z<D*.5-4;z+=7)paintedStrip(h,g,.12,2.5,roadX,z,ym.safety);
  let trucks=0;
  for(const [i,z] of [-D*.40,-D*.12,D*.10,D*.40].entries()){
    const a=h.group();g.add(a);a.position.set(W*.16,.08,z);a.rotation.y=Math.PI/2+(r()-.5)*.12;truck(h,a,m,F.kind+i+1);trucks++;
    paintedStrip(h,g,10.2,.12,W*.14,z-2.4,ym.mark);paintedStrip(h,g,10.2,.12,W*.14,z+2.4,ym.mark);
  }
  for(const [i,z] of [-D*.31,-D*.025,D*.35].entries())stockRack(h,g,m,ym,-W*.07,z,F.kind+i);
  for(const z of [-D*.22,D*.23])forklift(h,g,m,ym,W*.16+1.3,z,Math.PI/2+(r()-.5)*.5);
  const gateX=W*.5-.45;for(const side of [-1,1]){
    box(h,g,.20,1.55,.20,gateX,.83,side*(D*.5-1),m.darkSteel);box(h,g,.31,.25,.32,gateX,1.62,side*(D*.5-1),m.yellow);
  }
  const batch=batchGroup(h.T,g);inventory(t,'yard-'+F.id,F.name+' receiving/service yard','freight-yard',centerX,y,F.z,W,.24,D,0,{deliveryTrucks:trucks+2,forklifts:2,stockClusters:3,access:'Factory frontage road, X=-306m'});return {trucks:trucks+2,batch};
}
function visitor(h,g,m,ym,r,x,z,index,facing=Math.PI/2){
  const variants=[[168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]],v=((index+Math.floor(r()*4))%4+4)%4,[left,upper,right,lower]=variants[v],height=1.57+r()*.30,ratio=height/(lower-upper),width=(right-left+12)*ratio,half=width*.5;
  const a=h.group();g.add(a);a.position.set(x,.065-6*ratio,z);a.rotation.y=facing+(r()-.5)*.80;
  let u0=(v*512+left-6)/2048,u1=(v*512+right+6)/2048;if(r()<.45)[u0,u1]=[u1,u0];const v0=1-(3*512+lower+6)/2048,v1=1-(3*512+upper-6)/2048,H=(lower-upper+12)*ratio;
  const person=mesh(h,a,[-half,0,0,half,0,0,half,H,0,-half,H,0],[u0,v0,u1,v0,u1,v1,u0,v1],[0,1,2,0,2,3],ym.crowd);person.castShadow=true;
}
function stationCourtyard(h,t,m,ym,sign){
  const z=-263.6,x=-294.4,y=t.groundAt?.(x,z)??-.06,g=zone(h,t,'Union Station western commuter forecourt',x,z,y),r=seeded(629);
  // The queue is on the east sidewalk of the frontage road, outside the
  // western ticket building's end, clear of road junction and stair flight.
  box(h,g,11.0,.075,10.8,0,.024,0,ym.curb,[5,5]);
  const canopyX=-3.1,canopyZ=0;
  for(const xx of [canopyX-1.15,canopyX+1.15])for(const zz of [canopyZ-4.30,canopyZ+4.30])box(h,g,.13,3.15,.13,xx,1.58,zz,m.darkSteel);
  box(h,g,3.15,.20,9.6,canopyX,3.16,canopyZ,m.trainRoof,[4,4]);box(h,g,3.18,.19,.20,canopyX,3.04,canopyZ+sign*4.70,m.gold);
  for(const zz of [canopyZ-2.6,canopyZ+2.60]){box(h,g,.52,.11,3.2,canopyX-1.01,.61,zz,ym.wood);box(h,g,.085,.40,3.2,canopyX-1.23,.83,zz,ym.wood);for(const delta of [-1.15,1.15])box(h,g,.09,.53,.15,canopyX-1.01,.29,zz+delta,m.darkSteel)}
  const plaque=h.group();g.add(plaque);plaque.position.set(2.92,2.25,canopyZ);plaque.rotation.y=Math.PI/2;signLabel(h,plaque,'RAIL TAXI','PASSENGER PICK-UP',4.8,1.0,0,0,0);
  for(let i=0;i<22;i++){const zz=-4.0+(i%7)*1.30+(r()-.5)*.22,xx=-1.5+Math.floor(i/7)*1.50+(r()-.5)*.24;visitor(h,g,m,ym,r,xx,zz,i+sign+1)}
  inventory(t,'union-rail-forecourt','Union Station passenger taxi shelter and waiting court','rail-forecourt',x,y,z,11,3.4,10.8,0,{stationVisitors:22,access:'Factory frontage street X−306'});
  // A continuous city sidewalk connects the west taxi court with the actual
  // west-facing station doors. There is no pedestrian connection to racing.
  const path=[[-295.7,-269],[-299.95,-259],[-299.95,-224],[-299.95,-190],[-299.95,-184]];
  for(let i=0;i<path.length-1;i++){
    const [a,b]=[path[i],path[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),o=box(h,g,1.85,.08,L+.12,(a[0]+b[0])*.5-x,.035,(a[1]+b[1])*.5-z,ym.curb,[3,3]);o.rotation.y=Math.atan2(dx,dz);o.castShadow=false;
  }
  for(const zz of [-258.2,-199.7]){const a=h.group();g.add(a);a.position.set(-298.0-x,.06,zz-z);a.rotation.y=Math.PI;h.sign(a,'UNION STATION',2.9,.62,0,1.65,0,{bg:'#19354b',fg:'#ffe3a0',trim:'#e1b45a',sub:'WEST ENTRANCE'});box(h,a,.09,1.65,.10,0,.83,-.13,m.railSteel);}
  inventory(t,'union-station-west-walk','Union Station western frontage sidewalk','pedestrian-access',-299.95,y,-224,1.85,.12,90,0,{path,walkwayWidth:1.85});return batchGroup(h.T,g);
}

function depotBus(h,g,m,ym,x,z,index,yaw){
  const a=h.group();g.add(a);a.position.set(x,.08,z);a.rotation.y=yaw;const color=index%2?m.railSteel:m.trainRed,L=11.6,W=2.86;
  box(h,a,W,2.60,L,0,1.77,0,color);box(h,a,W-.10,.24,L-.16,0,3.18,0,ym.paint[(index+3)%ym.paint.length]);
  box(h,a,W+.02,.32,L-.30,0,.65,0,m.darkSteel);box(h,a,W+.06,.29,L-.15,0,2.53,0,m.trainGold);
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){const zz=-4.45+i*1.37;box(h,a,.09,1.16,1.17,side*W*.5,2.54,zz,m.darkSteel);box(h,a,.115,1.04,1.08,side*W*.5,2.55,zz,ym.autoGlass);box(h,a,.125,.067,1.14,side*W*.5,3.10,zz,m.gold);}
    for(const zz of [-3.63,3.62]){const o=h.cyl(a,.55,.55,.33,side*W*.47,.57,zz,m.rubber,12);o.rotation.z=Math.PI/2;const hub=h.cyl(a,.30,.30,.36,side*W*.48,.57,zz,ym.chrome,12);hub.rotation.z=Math.PI/2;}
    box(h,a,.12,1.98,.92,side*W*.50,1.64,4.46,m.darkSteel);box(h,a,.145,1.10,.78,side*W*.5,2.03,4.46,ym.autoGlass);box(h,a,.155,.058,.77,side*W*.501,1.41,4.46,m.gold);
    box(h,a,.07,.19,1.3,side*(W*.5+.05),.82,4.52,ym.chrome);box(h,a,.16,.33,.19,side*(W*.55+.055),2.19,5.0,m.darkSteel);
    box(h,a,.38,.24,.12,side*W*.32,1.07,L*.5+.03,m.light);box(h,a,.33,.22,.12,side*W*.32,1.04,-L*.5-.03,m.trainRed);
  }
  box(h,a,W*.85,1.10,.12,0,2.48,L*.5+.04,ym.autoGlass);box(h,a,.09,1.12,.14,0,2.49,L*.5+.08,m.brightSteel);box(h,a,W*.84,.33,.12,0,3.16,L*.5+.02,m.black);
  box(h,a,W*.93,.18,.25,0,.72,L*.5+.055,ym.chrome);box(h,a,W*.91,.18,.25,0,.73,-L*.5-.055,ym.chrome);box(h,a,W*.75,.53,.12,0,1.43,-L*.5-.05,m.darkSteel);
  const routeLabel=h.group();a.add(routeLabel);routeLabel.position.set(0,3.16,L*.5+.09);h.sign(routeLabel,'CITY SHUTTLE',2.0,.35,0,0,0,{bg:'#142b3a',fg:'#ffe1a1',trim:'#d6b272'});
}
function annexBuilding(h,t,m,config){
  const {id,name,title,sub,x,z,w,d,H,kind}=config,y=t.groundAt?.(x,z)??-.06,g=zone(h,t,name,x,z,y,Math.PI/2),front=d*.5,wall=kind===0?m.brick:m.brickDark;
  box(h,g,w,H,d,0,H*.5,0,wall,[6,4]);box(h,g,w+.29,.48,d+.28,0,.24,0,m.darkStone,[4,4]);
  box(h,g,w+.56,.34,d+.43,0,H-.10,0,m.trim);box(h,g,w+.65,.22,d+.53,0,H+.20,0,m.gold);
  const bays=Math.floor(w/8.3),pitch=w/bays;
  for(let j=0;j<bays;j++){
    const X=-w*.5+pitch*(j+.5);
    if(kind===0&&j===0||kind===1&&j%3===0){decoWindow(h,g,m,X,3.6,front+.03,pitch*.67,5.55,true);}
    else loadingDoor(h,g,m,X,front+.03,pitch*.68,5.8,null);
    if(j!==0){box(h,g,.55,H-.20,.47,-w*.5+pitch*j,H*.50,front+.13,wall,[6,4]);box(h,g,.77,.29,.57,-w*.5+pitch*j,H-.24,front+.20,m.stone);}
  }
  box(h,g,w*.92,4.5,.66,0,H+1.98,front+.10,wall,[6,4]);box(h,g,w*.94,.25,.85,0,H+4.20,front+.16,m.trim);
  sign(h,g,id,title,sub,w*.88,3.73,0,H+2.02,front+.51,kind===0?1:2);
  if(kind===0){
    box(h,g,w*.94,.20,d*.95,0,H+.50,0,m.trainRoof,[5,5]);for(let j=0;j<3;j++){
      const X=-w*.32+j*w*.32;box(h,g,6.25,1.08,10.4,X,H+1.0,-d*.22,m.roofDark,[4,4]);box(h,g,6.60,.20,10.7,X,H+1.63,-d*.22,m.steel);}
  }else{
    // The shipping annex keeps its road-facing loading bays. Upper floors
    // step back behind the sign and rise above the through line.
    const height=30,depth=d-9,center=H+.27+height/2;
    box(h,g,w-.6,height,depth,0,center,-2,wall,[6,4]);
    for(const side of [-1,1]){
      const end=h.group();
      g.add(end);
      end.position.set(side*(w/2-.27),center,-2);
      end.rotation.y=side*Math.PI/2;
      h.face(end,depth-.35,height-.4,0,0,.02,m.loft);
      for(let i=1;i<8;i++)box(h,end,.38,height,.28,depth*(i/8-.5),0,.09,m.brick);
    }
    h.face(g,w-.8,height-.4,0,center,depth/2-1.95,m.loft);
    box(h,g,w,.57,depth+.5,0,H+height+.32,-2,m.trim);
    const signFace=h.group();
    g.add(signFace);
    signFace.position.set(w/2,H+height-6,-2);
    signFace.rotation.y=Math.PI/2;
    box(h,signFace,38,10,.5,0,0,.25,m.brick,[6,4]);
    sign(h,signFace,id+'-upper',title,sub,37,9,0,0,.54,2);
    const roof=h.group();
    g.add(roof);roof.position.z=-2;
    sawtooth(h,roof,m,w-.6,depth,H+height+.6,4,4.3);
  }
  // The visible ends also have built masonry sash bays. The opposite wall
  // contains actual receiving doors facing the rear street logistics yard.
  for(const side of [-1,1]){
    const end=h.group();g.add(end);end.position.set(side*w*.5,0,0);end.rotation.y=side*Math.PI/2;
    for(let i=0;i<4;i++){const X=-d*.36+i*d*.24;window(h,end,m,X,4.45,.05,4.15,5.35,(i+kind)%3!==0);}
    box(h,end,d-.53,.30,.56,0,H-.35,.12,m.trim);
  }
  const rear=h.group();g.add(rear);rear.position.z=-front;rear.rotation.y=Math.PI;
  for(let i=0;i<Math.max(3,bays-1);i++)loadingDoor(h,rear,m,-w*.36+i*w*.72/(Math.max(3,bays-1)-1),.04,5.8,5.3,null);
  if(kind===1){stack(h,g,m,-w*.31,-d*.28,H+53,1.75,4);box(h,g,3.9,2.7,4.5,-w*.31,H+1.5,-d*.28,m.darkSteel,[4,4]);}
  inventory(t,id,name,kind===0?'commuter-vehicle-garage':'industrial-supply-annex',x,y,z,w,kind===1?H+53:H+4.35,d,Math.PI/2,{assetTier:'B',source:'Previously rendered factory loading-door, steel sash, sign and roof family',eastFacadeX:x+d*.5});
  return batchGroup(h.T,g);
}
function terminalAnnexDistrict(h,t,m,ym,side){
  const tag=side<0?'union':'skyline',z0=side*291,z1=side*341,ground=t.groundAt?.(-395,z0)??-.06,g=zone(h,t,tag+' station supply and commuter garage district',0,0,ground),rng=seeded(351+side);
  const garage={id:tag+'-coach-garage',name:side<0?'Union Transit Coach Garage':'Skyline Bus Depot',title:side<0?'UNION TRANSIT GARAGE':'SKYLINE BUS DEPOT',sub:'MOTOR CITY PUBLIC TRANSIT • SERVICE',x:-390,z:z0,w:46,d:50,H:10.1,kind:0};
  const supply={id:tag+'-supply-works',name:side<0?'Detroit Bearing Supply':'Rouge Tool Crate Works',title:side<0?'DETROIT BEARING SUPPLY':'ROUGE TOOL CRATE WORKS',sub:side<0?'PARTS & INDUSTRIAL DISTRIBUTION':'PACKING & INDUSTRIAL SHIPPING',x:-374,z:z1,w:35,d:65,H:10.8,kind:1};
  // Western freight receiving bays lead straight onto the existing rear
  // factory extension. A cross-drive between both buildings connects all
  // the yards and the passenger garage entrance from the east side.
  const pads=[['garage-receiving',-428.5,z0,25.7,44],['supply-receiving',-424,z1,34.0,32],['cross-drive',-389,side*318,115.7,7.8],['coach-parking',-349.0,z0,31.6,40],['garage-entrance',-337,side*310,7.0,21],['supply-east-receiving',-337.1,side*339.5,8.7,39.0]];
  for(const [label,x,z,w,d] of pads){
    const pad=box(h,g,w,.075,d,x,.025,z,ym.asphalt,[8,8]);pad.castShadow=false;
    inventory(t,tag+'-annex-'+label,tag+' annex '+label.replaceAll('-',' '),label.includes('receiving')?'freight-yard':label==='coach-parking'?'bus-parking':'access-road',x,ground,z,w,.075,d,0,{width:Math.min(w,d),...(label==='cross-drive'?{polyline:[[-447,side*318],[-333,side*318]]}:{}),...(label==='garage-entrance'?{polyline:[[-337,side*299.5],[-337,side*320.5]]}:{})});
  }
  for(const [z,x1] of [[z0,-415],[z1,-406.5]]){
    const x0=-441.8,mid=(x0+x1)*.5,L=x1-x0;
    for(const zz of [z-14,z,z+14]){const pad=box(h,g,L,.014,.11,mid,.069,zz,ym.mark);pad.castShadow=false;}
    for(const offset of [-8,8]){const a=h.group();g.add(a);a.position.set(x1-8,.08,z+offset);a.rotation.y=-Math.PI/2;truck(h,a,m,side+Math.abs(offset)+(z===z0?1:2));}
    stockRack(h,g,m,ym,x1-6,z,Math.abs(side)+(z===z0?0:1));forklift(h,g,m,ym,x1-14,z+3,Math.PI/2);
  }
  for(let i=0;i<5;i++){
    const X=-361.8+i*5.2,Z=z0-side*3;
    paintedStrip(h,g,.11,13.0,X+2.25,Z,ym.mark);depotBus(h,g,m,ym,X,Z,i+side,side>0?0:Math.PI);
  }
  // Six marked staff stalls north of the garage fleet and a pedestrian
  // connection to the existing station commuter parking court.
  for(let i=0;i<6;i++){
    const X=-361+i*4.2,Z=z0+side*14.2;paintedStrip(h,g,.10,5.25,X+1.1,Z,ym.mark);parkedCar(h,g,m,ym,rng,X,Z,side>0?0:Math.PI,i+16);
  }
  stockRack(h,g,m,ym,-338.7,z1-side*9,1);stockRack(h,g,m,ym,-338.7,z1+side*8,2);
  const walk=[[-335,side*315],[-335,side*288],[-329,side*288]];
  for(let i=0;i<walk.length-1;i++){
    const [a,b]=[walk[i],walk[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),o=box(h,g,2.2,.10,L+.1,(a[0]+b[0])*.5,.038,(a[1]+b[1])*.5,ym.curb,[3,3]);o.rotation.y=Math.atan2(dx,dz);o.castShadow=false;
  }
  // Employee shelter and articulated yard lighting sit outside the vehicle
  // aisle, flanked by landscaped tree islands at the plot edges.
  const shelterX=-341,shelterZ=z0-side*15.5;
  for(const xx of [shelterX-1.35,shelterX+1.35])for(const zz of [shelterZ-2.1,shelterZ+2.1])box(h,g,.12,2.9,.12,xx,1.48,zz,m.darkSteel);
  box(h,g,3.13,.20,4.9,shelterX,2.98,shelterZ,m.trainRoof,[4,4]);box(h,g,.52,.12,3.6,shelterX-1.02,.63,shelterZ,ym.wood);box(h,g,.12,.46,3.6,shelterX-1.24,.83,shelterZ,ym.wood);
  for(let i=0;i<6;i++)visitor(h,g,m,ym,rng,shelterX+.4,shelterZ-1.8+i*.64,i+1);
  for(const [x,z] of [[-439,side*265],[-439,side*357],[-354,side*322.8],[-335,side*268]]){
    h.cyl(g,.14,.20,7.2,x,3.6,z,m.darkSteel,8);h.cyl(g,.31,.40,.35,x,.18,z,m.darkStone,10);box(h,g,.31,.23,1.36,x,7.11,z+.48,m.railSteel);box(h,g,.24,.08,1.08,x,6.96,z+.51,m.light);
  }
  const leaf=[h.mat(0x697747,'leaf'),h.mat(0x788548,'leaf'),h.mat(0x536b45,'leaf')],bark=h.mat(0x655443,'wood');
  for(const [x,z] of [[-436,side*270],[-436,side*352],[-336,side*268],[-334,side*353]]){
    box(h,g,3.8,.16,3.8,x,.10,z,ym.curb,[4,4]);h.cyl(g,.16,.31,5.35,x,2.89,z,bark,10);for(let i=0;i<5;i++){const a=i*TAU/5,px=x+Math.cos(a)*1.35,pz=z+Math.sin(a)*1.32;h.beam(g,[x,2.5,z],[px,4.8,pz],.11,bark,7);h.ell(g,1.65,1.30,1.61,px,5.35+rng()*.60,pz,leaf[i%3],10);}h.ell(g,1.88,1.46,1.70,x,6.05,z,leaf[1],10);
  }
  inventory(t,tag+'-annex-footpath',(side<0?'Union':'Skyline')+' commuter district pedestrian access','pedestrian-access',-332,ground,side*301.5,8,.10,29,0,{path:walk,walkwayWidth:2.2});
  return {garage:annexBuilding(h,t,m,garage),supply:annexBuilding(h,t,m,supply),yard:batchGroup(h.T,g)};
}
function buildIndustrialYards(h,t,m){
  const ym=industrialYardMaterials(h),parking=[],freight=[],shelters=[];t.motorStationCrowdAtlas=ym.crowd.map;
  const courts=[[-185,-154,-283,2],[-122,-26,-283,2],[-3,96,-283,2],[128,230,-283,2],[238,267,-283,2]];
  for(const [i,[z0,z1,x1,rows]] of courts.entries())parking.push(parkingCourt(h,t,m,ym,'Factory employee parking '+(i+1),-300,x1,z0,z1,1100+i,rows,-1));
  parking.push(parkingCourt(h,t,m,ym,'South rail commuter parking',-329,-312,-295,-252,1210,2,1));
  parking.push(parkingCourt(h,t,m,ym,'North rail commuter parking',-329,-312,244,287,1211,2,1));
  // Rear employee parking leaves the 10m rear-factory road and skyline
  // blocks clear, with access on the inward-facing side.
  for(const [i,[z0,z1]] of [[-239,-155],[-123,-25],[0,99],[125,228]].entries())parking.push(parkingCourt(h,t,m,ym,'Rear shift parking '+(i+1),-465,-453,z0,z1,1300+i,1,1));
  for(const F of FACTORIES)freight.push(loadingYard(h,t,m,ym,F,1400+F.kind));
  shelters.push(stationCourtyard(h,t,m,ym,-1));
  const annexes=[terminalAnnexDistrict(h,t,m,ym,-1),terminalAnnexDistrict(h,t,m,ym,1)];
  t.motorIndustrialYards={courts:parking.length,stalls:parking.reduce((n,v)=>n+v.stalls,0)+12,parkedVehicles:parking.reduce((n,v)=>n+v.cars,0)+12,deliveryTrucks:freight.reduce((n,v)=>n+v.trucks,0)+8,forklifts:12,stationVisitors:34,regionalDepotBuses:10,industrialAnnexes:4,batches:[...parking.map(v=>v.batch),...freight.map(v=>v.batch),...shelters,...annexes]};
}
