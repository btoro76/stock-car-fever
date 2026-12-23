import {createHelpers} from './moonshine-assets/helper.mjs';
import {STAMPEDE_BOARDS} from './stampede-plan.js';

const themes=[
  ['#87271d','#ffdc8c','#f1a535','SADDLE & SPUR','RANCH SUPPLY CO.','GOOD GEAR. NO BULL.','spur'],
  ['#e3a52e','#78241d','#fff1be','DUST DEVIL','TIRES','BITE THE DIRT!','tire'],
  ['#a82d21','#fff4c7','#efb633','LONE HORN','LAGER','THE BIG TEXAS CHEER','horn'],
  ['#214d7d','#fff1b8','#ffb745','MESA','MOTOR OIL','DRILL DEEP. DRIVE HARD.','derrick'],
  ['#ffe3a2','#a62a21','#254c75','COWPOKE','SPARK PLUGS','GIDDY UP AND GO!','plug'],
  ['#245b90','#fff0b6','#e06132','BLUEBONNET','ROOT BEER','SWEET AS A VICTORY LAP','bottle'],
  ['#e5a02b','#472b25','#b32c22','RIG RAT','TOOLS','TIGHTEN UP, PARTNER!','wrench'],
  ['#1a4b7d','#ffdb79','#c83c2b','LONGHORN','LUBE','MORE MILES. LESS MOO.','drop'],
  ['#9d2c1a','#fff0b3','#e3aa46','HIGH NOON','BOOTS','BUILT TO KICK DUST','boot'],
  ['#d92520','#fff1a7','#1a477a','RED JACK','MOTOR OIL','RACE HARD. RUN COOL.','can']
];
function polygon(c,points,fill,stroke=null,w=1){c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function star(c,x,y,r,fill){const points=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.43:r;points.push([x+Math.cos(a)*d,y+Math.sin(a)*d]);}polygon(c,points,fill);}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function icon(c,type,ink,accent,cream){c.save();c.translate(270,275);c.lineJoin='round';c.lineCap='round';
  switch(type){
    case 'tire':for(let j=0;j<2;j++){c.save();c.translate(j*20-16,j*-7);c.rotate(-.30);ellipse(c,0,0,134,164,ink);ellipse(c,-3,0,91,120,'#474b55');ellipse(c,-4,0,65,83,cream);ellipse(c,-6,0,39,52,ink);for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.fillStyle=accent;c.fillRect(-8,-142,15,26);}c.restore();}break;
    case 'horn':case 'drop':{
      c.strokeStyle=cream;c.lineWidth=31;c.beginPath();c.moveTo(-58,-50);c.bezierCurveTo(-108,-65,-153,-112,-194,-105);c.moveTo(58,-50);c.bezierCurveTo(108,-65,153,-112,194,-105);c.stroke();c.strokeStyle=accent;c.lineWidth=11;c.stroke();
      polygon(c,[[-91,-63],[91,-63],[68,27],[40,106],[-40,106],[-68,27]],accent,ink,7);ellipse(c,0,75,52,30,ink);ellipse(c,-48,-5,11,11,ink);ellipse(c,48,-5,11,11,ink);star(c,0,-22,35,cream);
      if(type==='drop'){c.translate(100,95);polygon(c,[[0,-50],[39,6],[27,42],[0,57],[-27,42],[-39,6]],cream);}
      break;}
    case 'derrick':c.strokeStyle=cream;c.lineWidth=17;c.beginPath();c.moveTo(-110,142);c.lineTo(0,-157);c.lineTo(110,142);c.moveTo(-110,142);c.lineTo(110,142);for(let y=-90;y<130;y+=53){const a=(y+157)/299*110;c.moveTo(-a,y);c.lineTo(a,y);c.moveTo(-a,y);c.lineTo(a+18,y+53);}c.stroke();ellipse(c,0,-160,38,16,accent);break;
    case 'plug':c.rotate(.48);polygon(c,[[-34,-151],[34,-151],[29,-57],[58,-28],[58,55],[38,65],[38,136],[-38,136],[-38,65],[-58,55],[-58,-28],[-29,-57]],cream,ink,8);c.fillStyle=accent;c.fillRect(-50,-35,100,85);for(let y=-118;y<-55;y+=15){c.fillStyle=ink;c.fillRect(-36,y,72,5);}for(let y=69;y<135;y+=12){c.fillStyle=ink;c.fillRect(-39,y,79,5);}c.strokeStyle=accent;c.lineWidth=15;c.beginPath();c.moveTo(0,135);c.lineTo(0,168);c.lineTo(32,168);c.stroke();break;
    case 'bottle':polygon(c,[[-28,-171],[28,-171],[28,-116],[59,-65],[66,141],[-66,141],[-59,-65],[-28,-116]],accent,cream,9);c.fillStyle=cream;c.fillRect(-33,-180,66,26);c.fillStyle=ink;c.fillRect(-65,-30,130,87);star(c,0,13,35,cream);for(const [x,y,r] of [[-105,-80,17],[86,-122,24],[111,-34,13],[-98,52,11]])ellipse(c,x,y,r,r,cream);break;
    case 'wrench':c.rotate(-.60);c.fillStyle=ink;c.fillRect(-23,-76,46,205);ellipse(c,0,133,49,36,ink);ellipse(c,0,133,19,15,accent);polygon(c,[[-59,-80],[-58,-133],[-18,-163],[-18,-105],[18,-105],[18,-163],[58,-133],[59,-80],[29,-57],[-29,-57]],ink);star(c,92,73,36,accent);break;
    case 'boot':case 'spur':polygon(c,[[-76,-153],[24,-153],[48,39],[112,75],[137,106],[104,133],[-95,133],[-94,80],[-61,51]],accent,ink,8);polygon(c,[[-92,104],[136,104],[127,136],[-94,136]],ink);c.strokeStyle=cream;c.lineWidth=7;c.beginPath();c.moveTo(-57,-125);c.quadraticCurveTo(-19,-83,18,-126);c.moveTo(-61,-82);c.quadraticCurveTo(-22,-48,24,-78);c.stroke();if(type==='spur'){star(c,-123,82,48,cream);ellipse(c,-123,82,10,10,ink);}break;
    default:polygon(c,[[-96,-113],[78,-113],[93,120],[-96,120]],cream,ink,9);polygon(c,[[45,-113],[83,-171],[130,-171],[98,-115]],accent,ink,8);c.fillStyle=accent;c.fillRect(-88,-34,174,100);star(c,0,16,42,ink);
  }c.restore();}
function faceArt(h,index){const [bg,ink,accent,title,subtitle,joke,type]=themes[index];return h.tex('Stampede hand-painted enamel '+type+' board '+index,2048,768,(c,W,height)=>{
  const w=1536,H=576;c.scale(W/w,height/H);const r=h.rng(500+index);
  const coat=c.createLinearGradient(0,0,0,H);coat.addColorStop(0,bg);coat.addColorStop(.80,bg);coat.addColorStop(1,'#33241f');c.fillStyle=coat;c.fillRect(0,0,w,H);
  c.strokeStyle=ink;c.lineWidth=12;c.strokeRect(22,22,w-44,H-44);c.strokeStyle=accent;c.lineWidth=5;c.strokeRect(40,40,w-80,H-80);
  c.save();c.translate(230,285);c.rotate(-.10);ellipse(c,0,0,205,207,accent);ellipse(c,0,0,192,193,bg);c.restore();icon(c,type,ink,accent,ink);
  const tx=965;function text(value,y,size,font,color){c.textAlign='center';c.textBaseline='middle';c.font=`900 ${size}px ${font}`;while(c.measureText(value).width>925&&size>42)c.font=`900 ${size-=3}px ${font}`;c.fillStyle='#24180f59';c.fillText(value,tx+3,y+4);c.fillStyle=color;c.fillText(value,tx,y);}
  text(title,174,125,index%3===0?'Georgia, serif':'Arial Black, sans-serif',ink);text(subtitle,310,111,index%3===0?'Georgia, serif':'Arial Black, sans-serif',ink);
  c.fillStyle=accent;c.fillRect(490,401,936,3);text(joke,462,53,'Arial, sans-serif',ink);star(c,114,490,23,ink);star(c,400,490,23,ink);
  // Subtle enamel wear on the painted sign, kept well below the headline contrast.
  for(let i=0;i<8900;i++){const x=r()*w,y=r()*H;c.fillStyle=i%3?'#ffe8b013':'#241b1b20';c.fillRect(x,y,.5+r()*3,.5+r()*2.1);}
  for(let i=0;i<195;i++){const x=r()*w,y=r()*H;if(x>68&&x<w-68&&y>60&&y<H-60&&r()>.12)continue;c.strokeStyle=i%3?'#f4c89438':'#35221975';c.lineWidth=.7+r()*1.3;c.beginPath();c.moveTo(x,y);c.lineTo(x+3+r()*15,y+(r()-.5)*4);c.stroke();}
  for(let x=128;x<w;x+=256){c.fillStyle='#22160e35';c.fillRect(x,6,1.7,H-12);c.fillStyle='#fff0c42a';c.fillRect(x+2,6,1,H-12);}
  for(const y of [13,H-13])for(let x=35;x<w-25;x+=82){c.fillStyle='#3b261d';c.beginPath();c.arc(x,y,2.9,0,Math.PI*2);c.fill();c.fillStyle='#ecd4a1';c.beginPath();c.arc(x-.7,y-.8,1.3,0,Math.PI*2);c.fill();}
  // Aged enamel edge chips reveal a darker undercoat, with fine rust runoff
  // at fastener lines. Keep the illustrated logos and headlines clean.
  for(let i=0;i<220;i++){
    const x=8+r()*(w-16),edge=r()<.5,y=edge?6+r()*29:H-6-r()*29;
    const len=2+r()*10,depth=.8+r()*2.3;
    c.fillStyle=i%3?'#35282066':'#f8d9a051';c.fillRect(x,y,len,depth);
  }
  for(let x=35;x<w-25;x+=82){
    const height=9+r()*17,g=c.createLinearGradient(x,14,x,14+height);
    g.addColorStop(0,'#80471748');g.addColorStop(1,'#80471700');c.fillStyle=g;c.fillRect(x-1.5,14,3,height);
  }
  const frameShade=c.createLinearGradient(0,0,0,H);frameShade.addColorStop(0,'#2b1b162d');frameShade.addColorStop(.075,'#2b1b1600');frameShade.addColorStop(.92,'#2b1b1600');frameShade.addColorStop(1,'#21161240');c.fillStyle=frameShade;c.fillRect(0,0,w,H);
  // Static practical-light falloff baked to the board face, so ten warm-lit
  // sponsors read clearly without ten shadow-casting realtime spot lights.
  for(const x of [w*.18,w*.50,w*.82]){const glow=c.createRadialGradient(x,4,6,x,18,350);glow.addColorStop(0,'#ffe7a349');glow.addColorStop(.37,'#ffd39120');glow.addColorStop(1,'#ffd39100');c.fillStyle=glow;c.fillRect(0,0,w,H);}
  });}

function weatheredSupport(T,h,t){
  const wood=h.tex('Stampede weathered wooden sponsor uprights',1024,1024,(c,w,H)=>{c.fillStyle='#916441';c.fillRect(0,0,w,H);});
  wood.wrapS=wood.wrapT=T.repeat;wood.repeat.set(1,4);wood.anisotropy=8;
  const ready=new Promise((resolve,reject)=>{
    const image=new Image();image.onload=()=>{
      const c=wood.image.getContext('2d');c.drawImage(image,0,0,wood.image.width,wood.image.height);wood.needsUpdate=true;wood.userData.authored=true;resolve(wood);
    };image.onerror=()=>reject(new Error('Stampede timber sponsor texture failed to load'));
    image.src=new URL('./assets/stampede-rev4-structures/cedar.webp',import.meta.url).href;
  });
  wood.userData={authored:false,asset:'Original aged cedar plank material'};
  (t.stampedeLightingAssets??=[]).push(ready);ready.catch(()=>{});
  return new T.Phong({map:wood,bumpMap:wood,bumpScale:.046,color:0xc5b6a0,shininess:8,specular:0x1c1813});
}

export function buildStampedeCommercial(T,t){
  const h=createHelpers(T),inventory=[],iron=h.mat(0x45423a,'metal'),back=h.mat(0x775233,'wood'),posts=weatheredSupport(T,h,t),lamp=new T.Basic({color:0xffe7a0}),bolts=h.mat(0x97816a,'chrome'),shade=h.mat(0x352a21,'metal');
  for(const [i,site] of STAMPEDE_BOARDS.entries()){
    const s=site.fraction*t.totalLength,r=t.sampleAt(s),target=t.sampleAt(s-110).pos,w=i%3===1?34:38,height=w*3/8;let off=35+i%3*2,center,axis,normal,clearance,foot;
    for(let attempt=0;attempt<16;attempt++,off+=2){const dx=r.right.x/Math.hypot(r.right.x,r.right.z),dz=r.right.z/Math.hypot(r.right.x,r.right.z);center=new T.Vec(r.pos.x+dx*off*site.side,0,r.pos.z+dz*off*site.side);center.y=t.groundAt(center.x,center.z);normal=target.clone().sub(center);normal.y=0;normal.normalize();axis=new T.Vec(normal.z,0,-normal.x);
      clearance=Infinity;for(const q of t.samples){const X=q.pos.x-center.x,Z=q.pos.z-center.z;clearance=Math.min(clearance,Math.hypot(Math.max(0,Math.abs(X*axis.x+Z*axis.z)-w/2-.7),Math.max(0,Math.abs(X*normal.x+Z*normal.z)-2.1)));}clearance-=t.wallOffset+.8;if(clearance>3.5)break;}
    const yaw=Math.atan2(normal.x,normal.z),g=h.group();g.name='Stampede sponsor '+site.name;g.position.set(center.x,0,center.z);g.rotation.y=yaw;t.group.add(g);
    const outsideBank=site.side>0?Math.abs(Math.tan(r.bank)):0;
    const garageClearance=site.stem==='cowpoke'?8.0:0;
    const base=Math.max(center.y+5.1,r.pos.y+5.6+outsideBank*(t.wallOffset+22))+garageClearance,mid=base+height/2,trim=h.mat(site.tint,'metal');
    for(const x of [-w*.35,w*.35]){const X=center.x+axis.x*x,Z=center.z+axis.z*x,ground=t.groundAt(X,Z),high=base+height*.20;h.box(g,.76,high-ground,.74,x,(high+ground)/2,-.7,posts);h.box(g,1.9,.45,1.9,x,ground+.22,-.7,back);h.beam(g,[x,ground+.3,-3.3],[x,base+height*.30,-.75],.27,posts,6);for(const y of [base-.65,base+height*.12]){h.box(g,1.0,.53,.11,x,y,-.28,iron);for(const d of [-.29,.29])h.cyl(g,.12,.12,.10,x+d,y,-.15,bolts,8).rotation.x=Math.PI/2;}}
    if(base-center.y>9){const x=w*.35,top=base-1.4,bottom=center.y+2;h.beam(g,[-x,bottom,-.7],[x,top,-.7],.24,iron,8);h.beam(g,[x,bottom,-.7],[-x,top,-.7],.24,iron,8);h.beam(g,[-x,top,-.7],[x,top,-.7],.30,iron,8);}
    h.box(g,w+.65,height+.6,.65,0,mid,-.04,back);for(const y of [base-.28,base+height+.28]){h.box(g,w+1.1,.47,.83,0,y,.08,trim);h.box(g,w+1.13,.09,.89,0,y+.17,.10,back);}for(const x of [-w/2-.30,w/2+.30]){h.box(g,.46,height+.6,.82,x,mid,.07,trim);h.box(g,.08,height+.67,.86,x+.16,mid,.10,back);}
    const map=faceArt(h,i);map.userData={authored:true,asset:'Original Stampede illustrated canvas face '+site.stem};const face=h.face(g,w,height,0,mid,.36,new T.Basic({map}));face.castShadow=false;face.receiveShadow=false;
    for(const x of [-w*.32,0,w*.32]){h.beam(g,[x,base+height+.08,.1],[x,base+height+.84,.84],.105,iron,8);h.beam(g,[x,base+height+.84,.84],[x,base+height+.60,1.43],.105,iron,8);h.cyl(g,.21,.54,.27,x,base+height+.52,1.43,shade,12);h.cyl(g,.45,.48,.055,x,base+height+.36,1.43,lamp,12);}
    foot=[[-w/2-.8,-3.5],[w/2+.8,-3.5],[w/2+.8,2.1],[-w/2-.8,2.1]].map(([x,z])=>[center.x+axis.x*x+normal.x*z,center.z+axis.z*x+normal.z*z]);
    const item={id:'board-'+site.stem,stem:site.stem,name:site.name,kind:'billboard',station:s,side:site.side,offset:off,center:[center.x,mid,center.z],position:[center.x,mid,center.z],faceWidth:w,faceHeight:height,clearance,footprint:foot,map,asset:map.userData.asset,yaw};inventory.push(item);const {map:unused,...record}=item;t.stampedeObjects.push(record);
  }t.stampedeCommercialInventory=inventory;
}
