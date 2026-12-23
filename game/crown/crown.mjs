// Carolina Crown: original arcade southern stock-car attractions. Local +Z is
// the face presented to a driver approaching each placement.
import {batch} from './urban-forms.mjs';
const TAU=Math.PI*2;

function lathe(h,g,profile,material,segments=56){
  const p=[],uv=[],ix=[];
  for(let j=0;j<profile.length;j++)for(let i=0;i<=segments;i++){
    const a=TAU*i/segments,[r,y]=profile[j];p.push(Math.cos(a)*r,y,Math.sin(a)*r);uv.push(i/segments,j/(profile.length-1));
    if(j&&i){const n=j*(segments+1)+i;ix.push(n-segments-2,n-1,n-segments-1,n-segments-1,n-1,n);}
  }
  const geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(p,3));geo.setAttribute('uv',new h.T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return h.mesh(g,geo,material);
}

function tube(h,g,points,radii,material,segments=14){
  const p=[],uv=[],ix=[],T=h.T;
  for(let j=0;j<points.length;j++){
    const v=new T.Vec(...points[j]),a=new T.Vec(...points[Math.max(0,j-1)]),b=new T.Vec(...points[Math.min(points.length-1,j+1)]),dir=b.sub(a).normalize();
    const right=new T.Vec(0,0,1).cross(dir).normalize(),up=dir.clone().cross(right).normalize();
    for(let i=0;i<=segments;i++){
      const ang=TAU*i/segments,r=radii[j],q=v.clone().addScaledVector(right,r*Math.cos(ang)).addScaledVector(up,r*Math.sin(ang));p.push(...q.toArray());uv.push(i/segments,j/(points.length-1));
      if(j&&i){const n=j*(segments+1)+i;ix.push(n-segments-2,n-1,n-segments-1,n-segments-1,n-1,n);}
    }
  }
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(p,3));geo.setAttribute('uv',new h.T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return h.mesh(g,geo,material);
}

function trophy(h){
  const g=h.group(),T=h.T;
  const metal=h.tex('crown-engraved-brass',768,512,(c,W,H)=>{
    const grad=c.createLinearGradient(0,0,W,0);grad.addColorStop(0,'#b06b23');grad.addColorStop(.18,'#e3a83b');grad.addColorStop(.31,'#fff6b5');grad.addColorStop(.54,'#c58727');grad.addColorStop(.74,'#f9d778');grad.addColorStop(1,'#b06b23');c.fillStyle=grad;c.fillRect(0,0,W,H);
    const rand=h.rng(3112);for(let i=0;i<1400;i++){c.fillStyle=i%3?'#fff3bc22':'#75450b20';c.fillRect(rand()*W,rand()*H,.6+rand()*9,.4+rand()*1.2);}
    for(const y of [24,31,465,476]){c.fillStyle=y%2?'#693e1c':'#fff7c3';c.fillRect(0,y,W,2);}
  });
  const gold=new T.Phong({map:metal,color:0xffdfa0,specular:0xfff2c0,shininess:85,side:T.double}),darkGold=new T.Phong({color:0xca8f2e,specular:0xffe19d,shininess:40}),edge=new T.Phong({color:0xffd87b,specular:0xffedb7,shininess:70});
  gold.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 skyR=reflect(-normalize(vViewPosition),normal);
  float streak=pow(abs(sin(skyR.x*5.+skyR.z*1.8)),14.);
  float rim=smoothstep(-.05,.045,skyR.y);
  outgoingLight=outgoingLight*(.45+rim*.99)+vec3(1.,.64,.12)*(.75*streak+.28*rim)+vec3(1.,.86,.61)*pow(max(0.,dot(skyR,normalize(vec3(.58,.18,.68)))),22.)*2.;
  #include <opaque_fragment>`)};
  const black=h.mat(0x272b33,'stone'),stone=h.mat(0x837a6c,'stone'),red=h.mat(0x7c232b,'paint');
  h.box(g,25,1.05,20,0,.52,0,stone);h.box(g,22,4.7,16.4,0,2.4,0,black);h.box(g,23,.45,17.5,0,4.95,0,edge);
  h.sign(g,'CAROLINA CROWN',18.6,2.8,0,2.9,8.39,{bg:'#1b2028',fg:'#f9d575',sub:'THE KING OF THE SPEEDWAY',trim:'#bc853c'});
  h.sign(g,'CHAMPIONSHIP',15.4,2.0,0,1.25,8.42,{bg:'#3a1720',fg:'#fff1ce',trim:'#d09945'});
  const profiles=[[0,5.25],[6.8,5.25],[7.0,5.61],[6.8,5.95],[4.9,6.15],[3.4,7.05],[2.2,8.65],[2.15,11.4],[3.2,12.0],[4.0,12.3],[4.45,13.1],[4.6,14.4],[5.2,16.4],[6.3,18.7],[8.3,20.9],[9.7,23.4],[10.4,26],[10.8,27.6],[10.7,28.3],[10.5,28.5],[10.2,28.25],[10.1,27.6],[9.6,25.8],[8.9,23.8],[7.7,21.65],[6.0,19.8],[4.4,18.35],[3.2,18.1],[0,18.1]];
  lathe(h,g,profiles,gold);
  for(const [r,y] of [[6.85,5.8],[3.7,12.18],[4.52,14.3],[10.7,28.3]])lathe(h,g,[[r-.12,y-.15],[r+.17,y],[r-.1,y+.18]],edge);
  for(const side of [-1,1]){
    const P=[],R=[];
    // Both ends actually meet the cup wall: a continuous curved handle from
    // the broad upper belly into the narrow shoulder of the lower bowl.
    for(let j=0;j<=32;j++){
      const t=j/32,u=1-t,x=u*u*u*9.9+3*u*u*t*18.6+3*u*t*t*14.3+t*t*t*4.63,y=u*u*u*25.2+3*u*u*t*25.8+3*u*t*t*17.2+t*t*t*15.2;
      P.push([side*x,y,0]);R.push(.66-.12*t);
    }
    tube(h,g,P,R,edge,16);
    const inset=P.map(p=>[p[0]*.965,p[1],.36]);tube(h,g,inset,R.map(r=>r*.21),darkGold,10);
  }
  const plaque=h.tex('crown-cup-laurel',512,256,(c,W,H)=>{
    c.clearRect(0,0,W,H);c.strokeStyle='#fff3aa';c.lineWidth=3;c.beginPath();c.ellipse(256,134,152,92,0,0,TAU);c.stroke();
    c.fillStyle='#7f3f15';c.font='900 106px Impact';c.textAlign='center';c.textBaseline='middle';c.fillText('1',256,129);
    for(const s of [-1,1])for(let i=0;i<14;i++){const a=.25+i*.16,x=256+s*(148*Math.sin(a)),y=156-105*Math.cos(a);c.save();c.translate(x,y);c.rotate(s*(a-.9));c.fillStyle='#b97724';c.beginPath();c.ellipse(0,0,7,16,0,0,TAU);c.fill();c.strokeStyle='#fff3a5';c.lineWidth=1;c.stroke();c.restore();}
  });
  const badge=h.face(g,8.5,5.1,0,22.8,9.6,new T.Phong({map:plaque,transparent:true,alphaTest:.15,side:T.double,specular:0xffce6b,shininess:18}));badge.castShadow=false;
  // Auburn landscaped access pad and race-day bunting give the monument a site.
  for(const sign of [-1,1]){
    for(let i=0;i<4;i++){const x=sign*(12.0+i*1.5);h.ell(g,.92,.52,.83,x,.49,5.6,h.mat(i%2?0x6c9037:0x4d722f,'leaf'),14);}
    h.box(g,4.6,.35,8.0,sign*14.7,.17,-.5,stone);
  }
  // Flags and checkerboard banners on the podium emphasize racing identity.
  for(const x of [-10.7,10.7]){h.cyl(g,.11,.15,7.5,x,4.4,7.4,darkGold,12);const flag=h.face(g,4.2,2.3,x+(x<0?-1.95:1.95),7.65,7.45,red);flag.rotation.z=x<0?.1:-.1;}
  return g;
}

function facadeTexture(h,key,wall){
  return h.tex('crown-brick-'+key,512,256,(c,W,H)=>{
    c.fillStyle='#aa8e74';c.fillRect(0,0,W,H);const rand=h.rng(1993+key.length*31);
    for(let y=0;y<H;y+=16)for(let x=-32*(Math.floor(y/16)%2);x<W;x+=32){const d=rand();c.fillStyle=d<.25?'#a25a41':d<.6?wall:'#c88c63';c.fillRect(x+1,y+1,30,14);c.fillStyle='#ecd0ab37';c.fillRect(x+2,y+2,29,1);c.fillStyle='#57332148';c.fillRect(x+2,y+13,29,1);for(let j=0;j<4;j++){c.fillStyle='#6a3c2132';c.fillRect(x+rand()*29,y+rand()*13,1+rand()*5,1);}}
  });
}

function windowPanel(h,g,x,y,z,w,hh,frame){
  const glass=h.mat(0x608a9c,'glass');h.box(g,w+.34,hh+.34,.22,x,y,z-.07,frame);h.box(g,w,hh,.16,x,y,z+.075,glass);
  h.box(g,.09,hh,.13,x,y,z+.19,frame);h.box(g,w,.10,.13,x,y,z+.19,frame);
}

function diner(h){
  const g=h.group(),T=h.T,brick=new T.Lit({map:facadeTexture(h,'diner','#bd7750')}),cream=h.mat(0xffe8b8,'paint'),chrome=h.mat(0xbfc7c1,'chrome'),teal=h.mat(0x2b8d88,'metal'),red=h.mat(0xb6372b,'paint'),roof=h.mat(0x784032,'roof');
  h.box(g,36,.65,24,0,.3,0,h.mat(0xa99c7e,'concrete'));h.box(g,32,5.5,16,0,3.1,-1,brick);
  h.box(g,34,1.7,16.8,0,6.45,-1,teal);h.box(g,34,.35,17.2,0,7.4,-1,chrome);
  h.box(g,34,.38,17.2,0,5.5,-1,chrome);h.box(g,30,.6,2.4,0,4.7,8.55,red);
  for(const x of [-12,-8,-4,4,8,12])windowPanel(h,g,x,3.12,7.08,3.0,2.6,chrome);
  windowPanel(h,g,0,2.25,7.2,2.05,3.2,cream);h.box(g,.19,1.0,.16,.74,2.25,7.54,chrome);
  for(const x of [-14,-7,0,7,14])h.box(g,.17,4.6,.17,x,2.35,9.22,chrome);
  h.box(g,35,.18,17.6,0,7.63,-.8,roof);
  h.sign(g,'CROWN PIT STOP',29,2.2,0,8.2,6,{bg:'#1d6263',fg:'#ffe7a0',sub:'BURGERS • BISCUITS • GAS & GO',trim:'#f5a15c'});
  h.sign(g,'DINER',7.1,4.1,-21.3,7.4,6.4,{bg:'#b93432',fg:'#fff2c8',sub:'OPEN ALL NIGHT',trim:'#ffc56c'});
  h.cyl(g,.15,.24,8.7,-21.3,4.35,6.3,chrome,12);h.box(g,4.2,.7,4.1,-21.3,.35,6.25,cream);
  // Roadside picnic terrace and proper material/color differentiation.
  for(const x of [-10,-3,4,11]){h.box(g,2.8,.13,1.3,x,1.14,12,cream);for(const d of [-1,1]){h.box(g,2.8,.13,.45,x,.56,12+d*1.1,teal);for(const xx of [-.95,.95])h.box(g,.17,.55,.17,x+xx,.28,12+d*1.1,chrome);}}
  return g;
}

function garages(h){
  const g=h.group(),T=h.T,brick=new T.Lit({map:facadeTexture(h,'garage','#b06a49')}),steel=h.mat(0x64747d,'metal'),cream=h.mat(0xffe2af,'paint'),purple=h.mat(0x63318b,'metal'),dark=h.mat(0x232933,'paint');
  h.box(g,62,.7,24,0,.32,0,h.mat(0xb3a389,'concrete'));h.box(g,60,6.7,17,0,3.7,-2,brick);
  h.box(g,61,.55,18,0,7.2,-2,steel);h.box(g,61,1.3,.4,0,6.5,6.75,purple);h.box(g,63,.18,5.6,0,5.65,8.6,cream);
  for(let i=0;i<7;i++){
    const x=-25.8+i*8.6;h.box(g,7.1,4.7,.24,x,2.7,6.62,dark);h.box(g,6.78,3.2,.16,x,3.5,6.8,steel);
    for(let j=0;j<8;j++)h.box(g,6.8,.075,.12,x,2.1+j*.39,6.92,dark);
    h.box(g,.20,4.7,.18,x-3.7,2.7,6.92,cream);h.box(g,.20,4.7,.18,x+3.7,2.7,6.92,cream);
    h.sign(g,'BAY '+(i+1),5.0,.85,x,5.69,6.98,{bg:i%2?'#b33325':'#3f287a',fg:'#fff2cf',trim:'#f1bb55'});
    h.box(g,.22,5.6,.22,x-3.9,2.8,10.95,purple);
    if(i%2===0){for(let j=0;j<3;j++){const tire=h.cyl(g,.69,.69,.34,x-2.4,.17+j*.34,9.1,h.mat(0x26262b,'rubber'),24);tire.castShadow=false;}h.box(g,1.3,.9,.8,x+2,.45,9.4,h.mat(0xb33124,'metal'));}
  }
  h.sign(g,'CROWN RACING GARAGES',34,3.3,0,9,2.1,{bg:'#472b73',fg:'#ffe3a0',sub:'CAROLINA STOCK CAR COUNTRY',trim:'#d49b55'});
  return g;
}

function scoringPylon(h){
  const g=h.group(),T=h.T,stone=h.mat(0xc6b5a0,'stone'),violet=h.mat(0x552e85,'metal'),gold=h.mat(0xe5bc53,'chrome'),dark=h.mat(0x171c25,'metal');
  h.box(g,17,1,14,0,.5,0,stone);h.box(g,10.5,26,7.4,0,14,0,violet);
  for(const x of [-5.5,5.5])h.box(g,.63,27.2,8,x,14.5,0,gold);
  h.box(g,12.7,1.3,8.6,0,27.8,0,dark);
  const display=h.tex('crown-scoreboard',512,1024,(c,W,H)=>{
    c.fillStyle='#172030';c.fillRect(0,0,W,H);c.fillStyle='#4b2a7a';c.fillRect(0,0,W,142);c.fillStyle='#ffe3a3';c.textAlign='center';c.font='900 66px Impact';c.fillText('LEADERS',W/2,91);
    for(let i=0;i<8;i++){const y=153+i*105;c.fillStyle=i%2?'#293141':'#202838';c.fillRect(13,y,W-26,95);c.fillStyle='#ffcd69';c.font='900 64px monospace';c.fillText(String(i+1).padStart(2,'0'),90,y+69);c.fillStyle='#f5f5e7';c.fillText(['41','16','88','05','23','15','77','6'][i],W-103,y+69);}
  });
  h.face(g,9.45,21.9,0,15.2,3.79,new T.Basic({map:display})).castShadow=false;
  const C=[];for(let i=0;i<10;i++){const a=i*TAU/10,x=Math.cos(a)*5.1,z=Math.sin(a)*3.6;h.cyl(g,.58,.88,3.4,x,30.1+(i%2)*1.05,z,gold,10);h.ell(g,.95,.95,.95,x,32.25+(i%2)*1.05,z,gold,12);C.push([x,z]);}
  h.box(g,11.7,1.9,8.6,0,29,0,gold);h.sign(g,'CROWN',8.2,2.1,0,29,4.49,{bg:'#4e2e82',fg:'#ffe693',trim:'#f8d483'});
  return g;
}

function pineMap(h){
  return h.tex('crown-longleaf-pine-foliage',512,512,(c,W,H)=>{
    c.clearRect(0,0,W,H);const r=h.rng(6791);
    for(let n=0;n<100;n++){
      const x=70+r()*372,y=105+r()*295,dx=x-W*.5,dy=y-H*.56;if((dx/218)**2+(dy/158)**2>1)continue;
      const len=21+r()*30;for(let k=0;k<25;k++){
        const a=r()*TAU;const xx=x+Math.cos(a)*len,yy=y+Math.sin(a)*len*.53;c.strokeStyle=['#1d4c25','#397634','#5b8b38','#80a847','#9eb45e'][n%5];c.lineWidth=1.6+r()*3.0;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();
      }
    }
    for(let n=0;n<180;n++){const x=40+r()*432,y=80+r()*342;if((x-256)**2/225**2+(y-256)**2/162**2>1)continue;c.fillStyle=n%3?'#8aae46':'#b1c968';c.beginPath();c.ellipse(x,y,2+r()*7,1+r()*3,r()*TAU,0,TAU);c.fill();}
  });
}

function pines(h,seed=27){
  const g=h.group(),T=h.T,r=h.rng(seed),map=pineMap(h),leaves=new T.Lit({map,color:0xfff9d3,alphaTest:.42,side:T.double}),bark=h.mat(0x7b6241,'bark');
  for(let i=0;i<9;i++){
    const group=h.group();g.add(group);group.position.set((i%3-1)*13+(r()-.5)*7,0,(Math.floor(i/3)-1)*12+(r()-.5)*7);
    const height=12+r()*11,thick=.38+r()*.29;h.cyl(group,.09,thick,height*.92,0,height*.46,0,bark,12);
    for(let j=0;j<7;j++){
      const y=height*(.38+j*.083),wide=(1-j*.09)*(2.45+r()*1.0);for(let k=0;k<3;k++){
        const angle=j*1.95+k*TAU/3+r()*.65,x=Math.cos(angle)*wide*.63,z=Math.sin(angle)*wide*.63;
        h.beam(group,[0,y-.38,0],[x,y+.15,z],.075,bark,6).castShadow=false;
        const a=h.face(group,wide*2.2,wide*1.55,x,y+.45,z,leaves,angle+.4);a.rotation.x=(r()-.5)*.6;a.rotation.z=(r()-.5)*.45;
        const b=h.face(group,wide*1.75,wide*1.3,x,y+.8,z,leaves,angle+1.7);b.rotation.x=-.65;b.castShadow=false;
      }
    }
  }
  return g;
}

function tailgate(h){
  const g=h.group(),colors=[0xf6cc60,0xb63a33,0x4377a0,0x794481],steel=h.mat(0x9daba7,'metal'),wheel=h.mat(0x24292a,'rubber'),glass=h.mat(0x7499aa,'glass');
  for(let i=0;i<4;i++){
    const x=-24+i*16,z=i%2?5:-5,c=colors[i];h.box(g,10.5,3.4,4.9,x,2.2,z,h.mat(c,'paint'));h.box(g,10.9,.23,5.12,x,4.02,z,steel);
    for(const a of [-4,0,4])h.box(g,2.2,1.13,.12,x+a,2.85,z+2.53,glass);
    for(const a of [-3.3,3.3])for(const d of [-1,1]){const w=h.cyl(g,.67,.67,.42,x+a,.68,z+d*2.58,wheel,18);w.rotation.x=Math.PI/2;}
    h.box(g,8.2,.14,3.5,x,3.1,z+4.15,h.mat(c,'fabric'));for(const a of [-3.9,3.9])h.box(g,.12,3.05,.12,x+a,1.52,z+5.7,steel);
    for(const a of [-2,1.5]){h.box(g,1.4,.12,.9,x+a,.85,z+4.6,steel);h.box(g,.85,.7,.72,x+a,.35,z+6,h.mat(c,'metal'));}
  }
  return g;
}

export default function buildCrown(kit){
  const {T,h,mount}=kit,staticGroup=g=>batch(T,h,g);
  mount('Crown championship trophy and winner podium',.074,-1,45,19,staticGroup(trophy(h)),{lookback:110});
  mount('Crown Pit Stop vintage diner and picnic patio',.237,1,54,26,staticGroup(diner(h)),{lookback:96});
  mount('Carolina longleaf pine woodland A',.322,-1,68,31,staticGroup(pines(h,611)),{lookback:95});
  mount('Pine backdrop beyond championship plaza',.112,-1,105,31,staticGroup(pines(h,1891)),{lookback:120});
  mount('Heritage racing garages and service yard',.451,1,65,34,staticGroup(garages(h)),{lookback:120});
  mount('Crown scoring tower',.631,-1,32,11,staticGroup(scoringPylon(h)),{lookback:115});
  mount('Vintage fan tailgate campground',.737,1,66,35,staticGroup(tailgate(h)),{lookback:110});
  mount('Fan campground pine belt',.692,-1,94,31,staticGroup(pines(h,711)),{lookback:112});
  mount('Carolina longleaf pine woodland B',.863,-1,75,31,staticGroup(pines(h,912)),{lookback:91});
  mount('Crown service and souvenir garage',.925,1,76,34,staticGroup(garages(h)),{lookback:105,scale:.78});
  for(const [i,f,side,d] of [[1,.035,1,121],[2,.18,-1,116],[3,.25,1,111],[4,.38,-1,110],[5,.52,1,120],[6,.63,-1,93],[7,.79,1,120],[8,.92,-1,104]]){
    mount('Southern pine woodland background '+i,f,side,d,31,staticGroup(pines(h,2700+i*89)),{lookback:105,scale:1.03+i%3*.12});
  }
}
