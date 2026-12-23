import {createHelpers} from './moonshine-assets/helper.mjs';
import jugBarn from './moonshine-assets/jug-barn.mjs';
import maple from './moonshine-assets/maple.mjs';

const TAU = Math.PI * 2;
const ZONES = [
  {id:'jug',fraction:.053,side:1,offset:47,radius:22,lookback:100},
  {id:'barn',fraction:.216,side:1,offset:43,radius:21,lookback:140},
  {id:'hollow',fraction:.649,side:-1,offset:70,radius:36,lookback:58},
  {id:'maple',fraction:.680,side:1,offset:39,radius:19,lookback:140},
  {id:'bridge',fraction:.770,side:0,offset:0,radius:0,lookback:125},
  {id:'cabins',fraction:.828,side:1,offset:62,radius:20,lookback:20}
];
const OVERPASS={
  fraction:.770,skew:.15,span:48,width:10,undersideY:68.8,deckY:69.45,
  west:[[0,-24],[0,-38],[3,-53],[8,-68],[16,-84],[27,-99]],
  east:[[0,24],[0,38],[-4,55],[-10,70],[-18,85],[-28,100]]
};

function materialFamily(h) {
  const T = h.T;
  const random = h.rng;
  const timber = h.tex('moonshine-support-weathered-board',512,512,(c,w,ht)=>{
    const r=random(1822);
    c.fillStyle='#ac8456'; c.fillRect(0,0,w,ht);
    for(let x=0;x<w;x+=48) {
      const v=100+Math.floor(r()*45);
      c.fillStyle=`rgb(${v+35},${v+10},${v-16})`;c.fillRect(x,0,47,ht);
      c.fillStyle='#513829';c.fillRect(x,0,3,ht);c.fillStyle='#e2b77a';c.fillRect(x+3,0,2,ht);
      for(let k=0;k<24;k++){
        const q=x+r()*44,y=r()*ht;
        c.strokeStyle=k%3?'#593d2b64':'#e9bc824b';c.lineWidth=.8+r()*2.2;
        c.beginPath();c.moveTo(q,y);c.bezierCurveTo(q+4,y+32,q-4,y+54,q,y+82+r()*46);c.stroke();
      }
    }
    for(let k=0;k<13;k++){
      const x=r()*w,y=r()*ht;c.strokeStyle='#533d2a';c.lineWidth=2;
      c.beginPath();c.ellipse(x,y,4+r()*7,13+r()*22,0,0,TAU);c.stroke();
    }
  });
  const painted = h.tex('moonshine-support-painted-siding',512,512,(c,w,ht)=>{
    const r=random(3811);
    for(let x=0;x<w;x+=42){
      const value=112+Math.floor(r()*38);
      c.fillStyle=`rgb(${value+42},${Math.floor(value*.40)},${Math.floor(value*.35)})`;c.fillRect(x,0,42,ht);
      c.fillStyle='#542521';c.fillRect(x,0,3,ht); c.fillStyle='#ca8b64';c.fillRect(x+3,0,1.8,ht);
      for(let k=0;k<23;k++) {
        c.fillStyle=k%2?'#e9b7a12f':'#30191a35';c.fillRect(x+5+r()*35,r()*ht,1+r()*2,7+r()*70);
      }
    }
  });
  const roof = h.tex('moonshine-support-weathered-standing-seam-tin',512,512,(c,w,ht)=>{
    const r=random(127);
    c.fillStyle='#68766f';c.fillRect(0,0,w,ht);
    for(let x=0;x<w;x+=31) {
      const g=c.createLinearGradient(x,0,x+31,0);
      g.addColorStop(0,'#424c48');g.addColorStop(.16,'#a0ada2');g.addColorStop(.30,'#697b77');
      g.addColorStop(.88,'#65706c');g.addColorStop(1,'#374546');
      c.fillStyle=g;c.fillRect(x,0,31,ht);
      for(let j=0;j<9;j++) {
        c.fillStyle='#b18b5d40';c.fillRect(x+r()*31,r()*ht,8+r()*20,2+r()*32);
      }
    }
    for(let y=0;y<ht;y+=164){c.fillStyle='#39444180';c.fillRect(0,y,w,3);}
  });
  const brick = h.tex('moonshine-support-riverstone',512,512,(c,w,ht)=>{
    const r=random(2163);
    c.fillStyle='#535145';c.fillRect(0,0,w,ht);
    for(let y=-3,row=0;y<ht;y+=48,row++){
      for(let x=-(row%2)*37;x<w;) {
        const width=58+r()*40,value=105+Math.floor(r()*65);
        c.fillStyle=`rgb(${value+12},${value+2},${value-10})`;
        c.beginPath();c.moveTo(x+2,y+4);c.lineTo(x+width*.70,y+2);c.lineTo(x+width-2,y+8);
        c.lineTo(x+width-4,y+43);c.lineTo(x+width*.20,y+46);c.lineTo(x+1,y+33);c.closePath();c.fill();
        c.strokeStyle='#d2c8a37e';c.lineWidth=2;c.beginPath();c.moveTo(x+5,y+7);
        c.lineTo(x+width*.7,y+5);c.stroke();
        for(let i=0;i<10;i++){c.fillStyle='#544f4040';c.fillRect(x+4+r()*(width-8),y+8+r()*30,2+r()*5,1+r()*2)}
        x+=width;
      }
    }
  });
  const copper = h.tex('moonshine-support-hammered-copper',512,256,(c,w,ht)=>{
    const rnd=random(7701),grad=c.createLinearGradient(0,0,w,0);
    grad.addColorStop(0,'#7c3623');grad.addColorStop(.22,'#b46b35');
    grad.addColorStop(.42,'#f7bc70');grad.addColorStop(.65,'#cf8241');
    grad.addColorStop(.84,'#a15134');grad.addColorStop(1,'#7b3727');
    c.fillStyle=grad;c.fillRect(0,0,w,ht);
    for(let i=0;i<2200;i++) {
      c.fillStyle=i%4?'#482f2716':'#fbe0a52b';c.beginPath();
      c.ellipse(rnd()*w,rnd()*ht,1+rnd()*2.5,1+rnd()*2,0,0,TAU);c.fill();
    }
    for(let y of [15,ht-17]){c.fillStyle='#68402e';c.fillRect(0,y,w,4);c.fillStyle='#ffd98a';c.fillRect(0,y+4,w,2);}
  });
  const gravel = h.tex('moonshine-support-gravel-track',512,512,(c,w,ht)=>{
    const rnd=random(1362);c.fillStyle='#a58d69';c.fillRect(0,0,w,ht);
    for(let i=0;i<6500;i++){
      const x=rnd()*w,y=rnd()*ht,s=.8+rnd()*3.8;
      c.fillStyle=['#72655583','#bea78582','#ded0ab8f','#5f584d45'][i%4];
      c.fillRect(x,y,s,s*.65);
    }
  });
  gravel.wrapT=T.repeat;
  const clapboard=h.tex('moonshine-painted-clapboard',512,512,(c,w,ht)=>{
    const r=random(7191);
    for(let y=0;y<ht;y+=31){
      const value=210+Math.floor(r()*29),gr=c.createLinearGradient(0,y,0,y+31);
      gr.addColorStop(0,'#8c8a82');gr.addColorStop(.13,`rgb(${value},${value},${value-5})`);
      gr.addColorStop(.83,`rgb(${value-9},${value-9},${value-13})`);gr.addColorStop(1,'#aaa79b');
      c.fillStyle=gr;c.fillRect(0,y,w,31);
      for(let i=0;i<31;i++){const x=r()*w,k=y+6+r()*19;c.strokeStyle=i%3?'#665f5425':'#f3efda70';c.lineWidth=.6+r()*1.2;c.beginPath();c.moveTo(x,k);c.lineTo(x+8+r()*67,k+(r()-.5)*1.5);c.stroke();}
    }
  });
  const shingle=h.tex('moonshine-weathered-asphalt-shingle',512,512,(c,w,ht)=>{
    const r=random(6811);
    c.fillStyle='#565550';c.fillRect(0,0,w,ht);
    for(let y=0,row=0;y<ht;y+=19,row++)for(let x=-(row%2)*18;x<w;x+=36){
      const k=79+Math.floor(r()*34);c.fillStyle=`rgb(${k},${k},${k-5})`;c.fillRect(x+1,y+1,34,17);
      c.fillStyle='#90918b67';c.fillRect(x+1,y+1,34,1);c.fillStyle='#29292366';c.fillRect(x+1,y+17,34,1);
      for(let n=0;n<7;n++){c.fillStyle='#99989045';c.fillRect(x+3+r()*29,y+3+r()*12,1+r()*2,1);}
    }
  });
  const ruralRoad=h.tex('moonshine-country-road-worn-asphalt',512,512,(c,w,ht)=>{
    const r=random(10618),gr=c.createLinearGradient(0,0,w,0);
    gr.addColorStop(0,'#8f8777');gr.addColorStop(.07,'#69655e');gr.addColorStop(.24,'#77746d');
    gr.addColorStop(.39,'#625f5b');gr.addColorStop(.51,'#716c63');gr.addColorStop(.68,'#65625f');
    gr.addColorStop(.86,'#77736b');gr.addColorStop(.96,'#67635b');gr.addColorStop(1,'#8d8473');
    c.fillStyle=gr;c.fillRect(0,0,w,ht);
    for(let i=0;i<7600;i++){c.fillStyle=i%3?'#d6d1b92a':'#302e2a35';c.fillRect(r()*w,r()*ht,.6+r()*2.3,.5+r()*2.1)}
    for(let i=0;i<12;i++){const x=r()*w,y=r()*ht;c.strokeStyle='#3d39352f';c.lineWidth=1.2+r()*2;c.beginPath();c.moveTo(x,y);c.lineTo(x+12,y+18);c.lineTo(x+1,y+36+r()*43);c.stroke();}
  });
  ruralRoad.wrapT=T.repeat;
  return {
    red:new T.Lit({color:0xffffff,map:painted}),
    wood:new T.Lit({color:0xffffff,map:timber}),
    darkWood:new T.Lit({color:0x786044,map:timber}),
    trim:new T.Lit({color:0xf0d9aa}),
    stone:new T.Phong({color:0xf2e2c7,map:brick,bumpMap:brick,bumpScale:.18,shininess:6}),
    roof:new T.Phong({color:0xd4e3d8,map:roof,bumpMap:roof,bumpScale:.09,shininess:24,specular:0x46524a}),
    copper:new T.Phong({color:0xffd7ac,map:copper,bumpMap:copper,bumpScale:.055,shininess:44,specular:0xffd09a}),
    darkMetal:new T.Phong({color:0x4c4a41,shininess:26,specular:0x686f6a}),
    glass:new T.Phong({color:0x324d57,shininess:62,specular:0x96b7bb}),
    gravel:new T.Lit({color:0xfff0d6,map:gravel,side:T.double}),
    soil:new T.Lit({color:0x967849,map:gravel,side:T.double}),
    countryRoad:new T.Lit({color:0xd3d1ca,map:ruralRoad,side:T.double}),
    shoulder:new T.Lit({color:0xd3bf91,map:gravel,side:T.double}),
    creamSiding:new T.Lit({color:0xf8efcf,map:clapboard}),
    sageSiding:new T.Lit({color:0x8cbaaa,map:clapboard}),
    blueSiding:new T.Lit({color:0x91b1c6,map:clapboard}),
    goldSiding:new T.Lit({color:0xd4bc7e,map:clapboard}),
    whiteSiding:new T.Lit({color:0xffffff,map:clapboard}),
    shingle:new T.Phong({color:0xe2ded7,map:shingle,bumpMap:shingle,bumpScale:.07,shininess:8}),
    brickWall:new T.Lit({color:0xc77a59,map:brick}),
    pinePaint:new T.Lit({color:0x596d4b,map:clapboard})
  };
}

function locationTools(T,t,h) {
  const wrap=s=>((s%t.totalLength)+t.totalLength)%t.totalLength;
  const query=(x,z)=>t.groundAt(x,z);
  const distanceToRoad=(x,z)=>{
    let closest=Infinity;
    for(let i=0;i<t.samples.length;i+=2) {
      const p=t.samples[i].pos;
      closest=Math.min(closest,(x-p.x)**2+(z-p.z)**2);
    }
    return Math.sqrt(closest);
  };
  const roadside=(s,side,d)=>{
    const r=t.sampleAt(wrap(s));
    const right=new T.Vec(r.right.x,0,r.right.z).normalize();
    const p=r.pos.clone().addScaledVector(right,side*d);
    p.y=query(p.x,p.z);
    return p;
  };
  function anchor(zone){
    const as=zone.fraction*t.totalLength;
    // Keep the authored zone and side wherever possible. Also check every
    // other road segment, since a tight bend may lie behind the landmark.
    for(const side of [zone.side,-zone.side]) for(const advance of [0,-18,18,-36,36]) {
      for(const extra of [0,8,16,24,36]) {
        const s=wrap(as+advance),p=roadside(s,side,zone.offset+extra);
        const clearance=distanceToRoad(p.x,p.z);
        if(clearance<t.wallOffset+zone.radius+2.5)continue;
        const look=t.sampleAt(wrap(s-zone.lookback)).pos;
        const yaw=Math.atan2(look.x-p.x,look.z-p.z);
        return {s,fraction:s/t.totalLength,side,offset:zone.offset+extra,p,yaw,clearance};
      }
    }
    throw Error('No clear Moonshine placement for '+zone.id);
  }
  const localToWorld=(site,x,z)=>[site.p.x+Math.cos(site.yaw)*x+Math.sin(site.yaw)*z,
    site.p.z-Math.sin(site.yaw)*x+Math.cos(site.yaw)*z];
  const groundLocal=(site,x,z)=>query(...localToWorld(site,x,z))-site.p.y;
  function subsite(site,x,z,angle=0){
    const [wx,wz]=localToWorld(site,x,z);
    return {...site,p:new T.Vec(wx,query(wx,wz),wz),yaw:site.yaw+angle};
  }
  function group(site){
    const o=h.group();o.position.copy(site.p);o.rotation.y=site.yaw;t.group.add(o);return o;
  }
  function gradePad(g,site,w,d,material,margin=1.4){
    // A substantial but grounded stone foundation follows terrain below;
    // the building remains plumb even on a banked approach.
    const hx=w*.5+margin,hz=d*.5+margin;
    const v=[],uv=[],idx=[];
    const corners=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]];
    const base=Math.max(...corners.map(([x,z])=>groundLocal(site,x,z)),groundLocal(site,0,0))+.11;
    for(let i=0;i<4;i++){
      const [x,z]=corners[i];v.push(x,base-.04,z,x,groundLocal(site,x,z)-.44,z);uv.push(i*.36,1,i*.36,0);
    }
    for(let i=0;i<4;i++){const a=2*i,b=2*((i+1)%4);idx.push(a,b,a+1,b,b+1,a+1);}
    const geo=new T.Geometry();
    geo.setAttribute('position',new T.Attribute(v,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    h.mesh(g,geo,material);
    h.box(g,hx*2,.19,hz*2,0,base-.10,0,material);
    return base;
  }
  function fence(g,site,points,material) {
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i],y=groundLocal(site,x,z);
      h.box(g,.33,2.05,.33,x,y+.87,z,material);
      if(i===0)continue;
      const [a,b]=points[i-1],base=groundLocal(site,a,b);
      for(const lift of [.67,1.45]){
        h.beam(g,[a,base+lift,b],[x,y+lift,z],.105,material,5);
      }
    }
  }
  function path(g,site,points,width,material,lift=.07,heightAt=null) {
    const v=[],uv=[],idx=[];
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i],prev=points[Math.max(0,i-1)],next=points[Math.min(i+1,points.length-1)];
      const dx=next[0]-prev[0],dz=next[1]-prev[1],length=Math.hypot(dx,dz)||1;
      for(const sign of [-1,1]){
        const px=x+sign*dz/length*width/2,pz=z-sign*dx/length*width/2;
        v.push(px,heightAt?heightAt(px,pz):groundLocal(site,px,pz)+lift,pz);uv.push(sign*.5+.5,i*.48);
      }
      if(i>0){const n=i*2;idx.push(n-2,n,n-1,n-1,n,n+1);}
    }
    const geo=new T.Geometry();
    geo.setAttribute('position',new T.Attribute(v,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    return h.mesh(g,geo,material);
  }
  const safeLocal=(site,x,z,radius=0)=>distanceToRoad(...localToWorld(site,x,z))>t.wallOffset+radius+2;
  return {anchor,groundLocal,group,gradePad,fence,path,safeLocal,localToWorld,distanceToRoad,roadside,wrap,subsite};
}

function roofGable(h,g,w,d,wallY,rise,mat,trim) {
  const width=w*.5;
  for(const s of [-1,1]){
    const span=Math.hypot(width+.5,rise);
    const roof=h.box(g,span,.28,d+1.3,s*(width+.5)/2,wallY+rise*.5,0,mat);
    roof.rotation.z=-s*Math.atan2(rise,width+.5);
    h.beam(g,[s*(width+.5),wallY,-d*.5-.65],[s*(width+.5),wallY,d*.5+.65],.19,trim,5);
    h.beam(g,[0,wallY+rise,-d*.5-.72],[s*(width+.5),wallY,-d*.5-.72],.20,trim,5);
    h.beam(g,[0,wallY+rise,d*.5+.72],[s*(width+.5),wallY,d*.5+.72],.20,trim,5);
  }
  h.beam(g,[0,wallY+rise,-d*.5-.72],[0,wallY+rise,d*.5+.72],.18,trim,6);
}

function window(h,g,x,y,z,w,ht,materials,rotation=0) {
  const o=h.group();o.position.set(x,y,z);o.rotation.y=rotation;g.add(o);
  const m=materials;
  h.box(o,w+.34,ht+.35,.18,0,0,0,m.trim);
  h.box(o,w,ht,.2,0,0,.10,m.glass);
  h.box(o,.09,ht,.25,0,0,.17,m.trim);
  h.box(o,w,.09,.25,0,0,.17,m.trim);
  h.box(o,w+.5,.14,.38,0,-ht/2-.20,.13,m.darkWood);
}

function cabin(h,g,m,w=11,d=8,variant=0) {
  const wallY=4.7,roofRise=2.7,z=d/2;
  h.box(g,w,.52,d,0,.26,0,m.stone);
  h.box(g,w,wallY,d,0,wallY/2+.42,0,variant===1?m.red:m.wood);
  h.gable(g,w,roofRise,d,0,wallY+.42,0,variant===1?m.red:m.wood);
  roofGable(h,g,w,d,wallY+.42,roofRise,m.roof,m.darkWood);
  for(const x of [-w*.47,w*.47]) for(const k of [-1,1]){
    h.box(g,.23,wallY,.24,x,wallY*.5+.4,k*z,m.trim);
  }
  h.box(g,w+.1,.18,.21,0,wallY+.35,z+.13,m.trim);
  h.box(g,1.78,3.25,.19,0,2.02,z+.12,m.trim);
  h.box(g,1.45,2.97,.23,0,2.04,z+.20,m.darkWood);
  const knob=h.ell(g,.075,.075,.09,.54,1.95,z+.35,m.copper,7);knob.castShadow=false;
  for(const x of [-w*.28,w*.28]) window(h,g,x,2.8,z+.12,1.75,1.72,m);
  for(const s of [-1,1]) window(h,g,s*w/2+.14*s,2.8,-d*.21,1.75,1.72,m,s*Math.PI/2);
  h.box(g,w*.78,.28,2.25,0,.57,z+.95,m.wood);
  h.box(g,w*.78,.22,2.5,0,3.9,z+1.12,m.roof);
  for(const x of [-w*.34,w*.34]) h.box(g,.20,3.15,.20,x,2.15,z+1.91,m.darkWood);
  for(let i=0;i<3;i++) h.box(g,2.45+i*.32,.21,1.0,0,.48-i*.15,z+2.1+i*.46,m.stone);
  h.box(g,1.1,7.1,1.22,w*.34,3.8,-d*.30,m.stone);
  h.box(g,1.40,.26,1.48,w*.34,7.35,-d*.30,m.stone);
}

const RURAL_HOUSES=[
  {name:'Cream Tennessee farmhouse',w:12.6,d:10.3,wall:6.5,rise:3.25,siding:'creamSiding',roof:'shingle',porch:.88,wing:1,shutters:true},
  {name:'Sage-green one-storey cottage',w:11.6,d:9,wall:4.35,rise:2.45,siding:'sageSiding',roof:'roof',porch:.66,wing:0,shutters:true},
  {name:'Red clapboard homestead',w:13,d:9.4,wall:4.65,rise:2.85,siding:'red',roof:'roof',porch:.87,wing:-1,shutters:false},
  {name:'White two-storey farmhouse',w:10.5,d:9.6,wall:6.35,rise:3.55,siding:'whiteSiding',roof:'shingle',porch:.63,wing:0,shutters:true},
  {name:'Blue hillside bungalow',w:13.9,d:9.1,wall:4.35,rise:2.25,siding:'blueSiding',roof:'shingle',porch:.80,wing:1,shutters:false},
  {name:'Historic timber cottage',w:11.1,d:8.6,wall:4.8,rise:2.95,siding:'wood',roof:'roof',porch:.76,wing:0,shutters:false}
];

function ruralHouse(h,g,m,style) {
  const {w,d,wall,rise,porch,wing,shutters}=style,z=d/2,siding=m[style.siding],roof=m[style.roof];
  const base=.38,eave=wall+base,ridge=eave+rise,upper=wall>5.6;
  h.box(g,w,.44,d,0,.22,0,m.stone);
  h.box(g,w,wall,d,0,base+wall/2,0,siding);
  h.gable(g,w,rise,d,0,eave,0,siding);
  roofGable(h,g,w,d,eave,rise,roof,m.darkWood);
  for(const x of [-w*.49,w*.49])for(const side of [-1,1])
    h.box(g,.19,wall+.14,.22,x,base+wall*.5,side*z,m.trim);
  h.box(g,w+.1,.16,.18,0,eave-.10,z+.09,m.trim);
  const windowY=upper?2.55:2.75;
  const doorX=style.name.startsWith('Blue')?-w*.16:0;
  h.box(g,1.70,3.0,.19,doorX,base+1.48,z+.12,m.trim);
  h.box(g,1.42,2.78,.24,doorX,base+1.38,z+.23,m.darkWood);
  h.box(g,1.07,.75,.11,doorX,base+1.70,z+.39,m.glass);
  h.box(g,.34,.09,.16,doorX+.43,base+1.1,z+.41,m.copper);
  const xs=style.name.startsWith('Blue')?[-w*.39,w*.12,w*.36]:[-w*.29,w*.29];
  for(const x of xs){
    window(h,g,x,windowY,z+.10,1.84,1.57,m);
    if(shutters)for(const sign of [-1,1]){
      h.box(g,.41,1.62,.10,x+sign*1.22,windowY,z+.22,m.pinePaint);
      for(let i=0;i<4;i++)h.box(g,.36,.05,.11,x+sign*1.22,windowY-.55+i*.36,z+.27,m.trim);
    }
  }
  if(upper){
    for(const x of [-w*.29,0,w*.29])window(h,g,x,wall-.95,z+.10,1.48,1.47,m);
  }else if(rise>2.6){
    window(h,g,0,eave+rise*.43,z+.09,1.18,1.05,m);
  }
  for(const sign of [-1,1]){
    window(h,g,sign*(w/2+.10),2.72,-d*.17,1.65,1.52,m,sign*Math.PI/2);
    if(upper)window(h,g,sign*(w/2+.10),wall-1.02,d*.20,1.45,1.4,m,sign*Math.PI/2);
  }
  // Front porch with individual rails, post bases, shaded soffit and
  // stone steps; the six home silhouettes remain architecturally distinct.
  const porchW=w*porch,porchD=2.65,porchY=3.85;
  h.box(g,porchW,.28,porchD,0,.42,z+porchD*.49,m.wood);
  const lean=h.box(g,porchW+.52,.18,porchD+.55,0,porchY,z+porchD*.48,roof);
  lean.rotation.x=.12;
  const posts=porchW>10?[-porchW*.46,-porchW*.17,porchW*.17,porchW*.46]:[-porchW*.43,porchW*.43];
  for(const x of posts){
    h.box(g,.21,porchY-.54,.21,x,porchY*.5+.17,z+porchD-.15,m.trim);
    h.box(g,.35,.21,.35,x,.58,z+porchD-.15,m.wood);
  }
  for(const sign of [-1,1]){
    const a=sign*(porchW*.5-.10),b=sign*(Math.max(1.25,Math.abs(doorX)+1.0));
    if(Math.abs(a-b)>.58){
      h.beam(g,[a,1.45,z+porchD-.17],[b,1.45,z+porchD-.17],.075,m.trim,6);
      h.beam(g,[a,.74,z+porchD-.17],[b,.74,z+porchD-.17],.055,m.trim,5);
      const n=Math.ceil(Math.abs(a-b)/.53);
      for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;h.box(g,.067,.71,.067,x,1.09,z+porchD-.17,m.trim);}
    }
  }
  for(let i=0;i<3;i++)h.box(g,2.4+i*.30,.14,1.1,doorX,.43-i*.12,z+porchD+.32+i*.38,m.stone);
  const chimneyX=w*.32,chimneyY=ridge+.48;
  h.box(g,1.05,chimneyY+.48,1.08,chimneyX,chimneyY*.5,-d*.22,m.stone);
  h.box(g,1.40,.23,1.44,chimneyX,chimneyY+.27,-d*.22,m.stone);
  if(wing){
    const sub=h.group();g.add(sub);sub.position.set(wing*(w*.5+2.0),0,-d*.12);
    h.box(sub,4.5,.38,6,0,.19,0,m.stone);
    h.box(sub,4.5,3.45,6,0,1.98,0,siding);
    h.gable(sub,4.5,1.55,6,0,3.70,0,siding);
    roofGable(h,sub,4.5,6,3.70,1.55,roof,m.darkWood);
    window(h,sub,0,2.17,3.10,1.63,1.46,m);
  }
}

function smoothPolyline(points,spacing=2.3) {
  const result=[];
  for(let i=0;i<points.length-1;i++){
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
    const n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/spacing));
    for(let j=0;j<n;j++){
      const f=j/n,f2=f*f,f3=f2*f;
      result.push([0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f2+(-a[k]+3*b[k]-3*c[k]+d[k])*f3)));
    }
  }
  result.push(points.at(-1));return result;
}

function nearestRoad(points,x,z) {
  let best=null,distance=Infinity;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=dx*dx+dz*dz;
    if(len<1e-8)continue;
    const f=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/len)),p=[a[0]+dx*f,a[1]+dz*f];
    const dist=Math.hypot(x-p[0],z-p[1]);
    if(dist<distance){distance=dist;best=p;}
  }
  return {point:best,distance};
}

function mainObject(t,tools,site,zone,id,name,x,z,yaw,dimensions,lift=0) {
  const [wx,wz]=tools.localToWorld(site,x,z),a=site.yaw+yaw;
  const [w,ht,d]=dimensions,footprint=[];
  for(const [u,v] of [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]])
    footprint.push([wx+Math.cos(a)*u+Math.sin(a)*v,wz-Math.sin(a)*u+Math.cos(a)*v]);
  t.moonshineMainObjects.push({id,name,zone,kind:'structure',station:site.s,
    position:[wx,site.p.y+tools.groundLocal(site,x,z)+lift,wz],yaw:a,dimensions,footprint,
    roadClearance:tools.distanceToRoad(wx,wz)-Math.hypot(w,d)*.5});
}

function roadObject(t,tools,site,zone,id,name,points,width,kind='country-road') {
  const polyline=points.map(([x,z])=>{
    const [wx,wz]=tools.localToWorld(site,x,z);
    return [wx,site.p.y+tools.groundLocal(site,x,z),wz];
  });
  const mid=polyline[Math.floor(polyline.length/2)];
  t.moonshineMainObjects.push({id,name,zone,kind,station:site.s,position:mid,width,polyline,
    roadClearance:Math.min(...polyline.map(p=>tools.distanceToRoad(p[0],p[2])))-width/2});
}

function countryRoad(h,g,t,site,tools,m,zone,id,raw,width=5.7) {
  const points=smoothPolyline(raw);
  if(!points.every(([x,z])=>tools.safeLocal(site,x,z,width/2+1.3)))throw Error('Country road clearance: '+id);
  tools.path(g,site,points,width+2.3,m.shoulder,.075);
  tools.path(g,site,points,width,m.countryRoad,.13);
  roadObject(t,tools,site,zone,id,id.replaceAll('-',' '),points,width);
  return points;
}

function driveway(h,g,t,site,tools,m,zone,id,from,to) {
  const points=smoothPolyline([from,[(2*from[0]+to[0])/3,(2*from[1]+to[1])/3],to],1.75);
  if(!points.every(([x,z])=>tools.safeLocal(site,x,z,2.2)))return;
  tools.path(g,site,points,3.65,m.gravel,.16);
  roadObject(t,tools,site,zone,id,id.replaceAll('-',' '),points,3.65,'driveway');
}

function houseLot(h,g,t,site,tools,m,zone,id,style,x,z,road,angleOffset=0,withFence=false) {
  const entry=nearestRoad(road,x,z),target=entry.point;
  const yaw=Math.atan2(target[0]-x,target[1]-z)+angleOffset;
  const extra=style.wing?4.4:0,w=style.w+extra,d=style.d+3.0;
  if(!tools.safeLocal(site,x,z,Math.hypot(w,d)*.5+.9))throw Error('Unsafe country home '+id);
  const sub=h.group();g.add(sub);sub.position.set(x,tools.groundLocal(site,x,z),z);sub.rotation.y=yaw;
  const subSite=tools.subsite(site,x,z,yaw),foundation=tools.gradePad(sub,subSite,w,d,m.stone,.35);
  const house=h.group();sub.add(house);house.position.y=foundation;ruralHouse(h,house,m,style);
  mainObject(t,tools,site,zone,id,style.name,x,z,yaw,[w,style.wall+style.rise+1,d],foundation);
  // Driveway meets the country road at its shoulder; a short front walk
  // starts beyond the porch steps so every doorway faces its actual lane.
  const porchEnd=style.d*.5+3.25;
  const from=[x+Math.sin(yaw)*porchEnd,z+Math.cos(yaw)*porchEnd];
  driveway(h,g,t,site,tools,m,zone,id+'-drive',from,target);
  if(withFence){
    const edge=style.w*.5+1.7,front=style.d*.5+3.15,rear=-style.d*.5-1.5;
    const points=[];
    for(const [lx,lz] of [[-edge,front],[-edge,front*.35],[-edge,rear],[-edge*.30,rear],[edge*.35,rear],[edge,rear],[edge,front*.30],[edge,front]]){
      points.push([x+Math.cos(yaw)*lx+Math.sin(yaw)*lz,z-Math.sin(yaw)*lx+Math.cos(yaw)*lz]);
    }
    if(points.every(([X,Z])=>tools.safeLocal(site,X,Z,1)))tools.fence(g,site,points,m.darkWood);
  }
  // Wood mailbox and tiny signpost at the gravel turn-in.
  const bx=target[0]+(from[0]-target[0])*.28,bz=target[1]+(from[1]-target[1])*.28;
  if(tools.safeLocal(site,bx,bz,1)){
    const by=tools.groundLocal(site,bx,bz);
    h.box(g,.14,1.46,.14,bx,by+.72,bz,m.darkWood);
    h.box(g,.48,.33,.67,bx,by+1.48,bz,m.pinePaint);
  }
}

function barrel(h,g,m,x,y,z,r=.85,ht=2.1) {
  h.cyl(g,r*.86,r*.86,ht,x,y+ht/2,z,m.wood,18);
  h.cyl(g,r,r*.86,ht*.52,x,y+ht*.26,z,m.wood,18);
  h.cyl(g,r*.86,r,ht*.52,x,y+ht*.74,z,m.wood,18);
  for(const lift of [.12,.52,.90])h.cyl(g,r*(lift===.52?1.03:.92),r*(lift===.52?1.03:.92),.12,x,y+ht*lift,z,m.darkMetal,18);
  h.cyl(g,r*.81,r*.81,.10,x,y+ht+.03,z,m.darkWood,18);
}

function copperStill(h,g,m) {
  // Separate boiler, swan-neck vapour pipe, cooling drum, connected copper
  // fittings, masonry furnace and a shaded working shelter.
  const body=4.0;
  h.cyl(g,4.1,4.6,2.1,0,1.05,0,m.stone,24);
  h.box(g,2.8,1.9,.16,0,1.0,4.23,m.darkMetal);
  h.box(g,2.10,1.48,.21,0,1.0,4.39,m.copper);
  h.cyl(g,3.64,3.82,1.3,0,2.53,0,m.copper,36);
  h.ell(g,body,3.6,body,0,5.30,0,m.copper,36);
  for(const y of [3.3,7.3])h.cyl(g,3.3,3.28,.21,0,y,0,m.darkMetal,36);
  h.cyl(g,.75,2.1,2.3,0,8.5,0,m.copper,24);
  h.cyl(g,.75,.75,1.55,0,10.4,0,m.copper,20);
  const pipe=[[0,11.15,0],[1.0,11.7,.1],[2.6,11.7,.15],[4.5,10.8,.3],[6.0,9.0,.52],
    [7.5,6.4,.6],[9.9,4.8,.65]];
  for(let i=1;i<pipe.length;i++)h.beam(g,pipe[i-1],pipe[i],.43,m.copper,15);
  h.cyl(g,2.3,2.7,4.8,10,2.4,.7,m.wood,24);
  for(const y of [.27,1.22,3.75,4.56])h.cyl(g,2.54,2.54,.20,10,y,.7,m.darkMetal,24);
  h.cyl(g,2.05,2.05,.12,10,4.84,.7,m.glass,24);
  h.beam(g,[10,3.0,2.85],[10,2.8,4.20],.22,m.copper,12);
  barrel(h,g,m,10,0,5.1,1.23,2.8);
  for(const x of [-5.6,14.2])for(const z of [-5.4,6.3]){
    h.box(g,.34,12.8,.34,x,6.35,z,m.darkWood);
    h.beam(g,[x,10.7,z],[x+(x<0?2.2:-2.2),12.2,z],.22,m.wood,6);
  }
  h.box(g,21,12.8*.018,12.7,4.3,12.9,.45,m.roof).rotation.x=-.045;
  for(const z of [-3,-.3,2.4,5.1]) h.beam(g,[-5.7,12.59,z],[14.3,12.59,z],.22,m.darkWood,6);
}

function overpassSite(T,t){
  const s=OVERPASS.fraction*t.totalLength,r=t.sampleAt(s),p=r.pos.clone();
  const yaw=Math.atan2(r.right.x,r.right.z)+OVERPASS.skew;
  return {s,fraction:OVERPASS.fraction,side:0,offset:0,p,yaw,clearance:0};
}

function buildRacingOverpass(h,g,t,site,tools,m){
  const {span,width,undersideY,deckY}=OVERPASS,half=span*.5;
  const bottom=undersideY-site.p.y,deck=deckY-site.p.y,wallY=5.85;
  g.name='Moonshine racing-track covered overpass';
  // Historic single-span side trusses are structural; no member or support
  // extends beneath the underside of the timber girders in the driving lane.
  const deckSlab=h.box(g,width+.34,.38,span,0,bottom+.38,0,m.darkWood);
  deckSlab.name='Overpass supported timber deck';
  for(const x of [-width*.43,0,width*.43]){
    const beam=h.box(g,.49,.46,span, x,bottom+.23,0,m.darkWood);
    beam.name='Overpass continuous longitudinal girder';
  }
  for(let z=-half+.75;z<half;z+=1.5){
    h.box(g,width+.50,.24,.26,0,bottom+.12,z,m.wood);
    h.box(g,width-.25,.09,1.42,0,deck-.045,z,m.wood);
  }
  const solidSupports=[];
  for(const sign of [-1,1]){
    // Inner abutment face is local 19m; its projecting cap is still
    // entirely outside the track's 13.75m wall envelope in plan.
    const z=sign*21.5;
    const corners=[[-5.7,z-2.5],[5.7,z-2.5],[5.7,z+2.5],[-5.7,z+2.5]];
    const foot=Math.min(...corners.map(([x,Z])=>tools.groundLocal(site,x,Z)),bottom-.35)-.85;
    const base=h.box(g,11.4,bottom-foot,5.0,0,(foot+bottom)/2,z,m.stone);
    base.name='Overpass masonry abutment '+(sign<0?'west':'east');
    h.box(g,11.7,.39,5.38,0,bottom-.195,z,m.stone);
    h.box(g,12.05,.46,5.65,0,foot+.23,z,m.stone);
    for(const x of [-5.15,5.15]){
      const support=h.box(g,.85,Math.max(.8,bottom-foot-.21),.94,x,(foot+bottom)*.5-.10,z-sign*2.02,m.stone);
      support.name='Overpass abutment masonry pilaster';
    }
    const footprint=[[-6.025,z-2.825],[6.025,z-2.825],[6.025,z+2.825],[-6.025,z+2.825]]
      .map(([x,Z])=>tools.localToWorld(site,x,Z));
    const nearest=Math.min(...footprint.map(([x,Z])=>tools.distanceToRoad(x,Z)));
    solidSupports.push({side:sign,footprint,nearestCenterDistance:nearest});
    mainObject(t,tools,site,'bridge',sign<0?'overpass-west-abutment':'overpass-east-abutment',
      'Grounded stone bridge abutment',0,z,0,[11.4,bottom-foot,5],0);
  }
  for(const side of [-1,1]){
    const x=side*width*.5;
    h.box(g,.30,2.05,span,x,deck+1.05,0,m.red);
    h.box(g,.32,.63,span,x,deck+wallY-.28,0,m.red);
    h.box(g,.42,.32,span,x,deck+.22,0,m.darkWood);
    h.box(g,.38,.35,span,x,deck+wallY-.12,0,m.darkWood);
    for(let z=-half;z<=half+.01;z+=6){
      h.box(g,.40,wallY,.46,x,deck+wallY*.5,z,m.darkWood);
      if(z<half){
        h.beam(g,[x,deck+.30,z],[x,deck+wallY-.30,z+6],.245,m.wood,6);
        h.beam(g,[x,deck+wallY-.30,z],[x,deck+.30,z+6],.245,m.wood,6);
        h.box(g,.31,.25,6,x,deck+2.11,z+3,m.darkWood);
      }
    }
  }
  // Open timber portals at both ends: load-bearing frames and a true
  // country-road-width opening, with a named historic-route plaque.
  for(const sign of [-1,1]){
    const z=sign*half;
    for(const x of [-width*.415,width*.415]){
      h.box(g,1.42,wallY,.27,x,deck+wallY*.5,z,m.red);
      h.box(g,.26,wallY,.38,x*.80,deck+wallY*.5,z,m.trim);
      h.beam(g,[x*.76,deck+wallY-1.4,z],[x*.57,deck+wallY-.19,z],.18,m.darkWood,6);
    }
    h.box(g,width,.55,.33,0,deck+wallY-.30,z,m.darkWood);
    const endGable=h.group();g.add(endGable);endGable.position.set(0,deck+wallY,z);
    h.gable(endGable,width,2.85,.28,0,0,0,m.red);
    endGable.rotation.y=sign<0?Math.PI:0;
    const plaque=h.group();g.add(plaque);plaque.position.set(0,deck+wallY-.39,z+sign*.22);
    plaque.rotation.y=sign<0?Math.PI:0;
    h.sign(plaque,'HICKORY FORK',7.9,1.25,0,0,0,{bg:'#633a2d',fg:'#fff2cb',trim:'#e0c38b',font:'Georgia'});
  }
  roofGable(h,g,width,span,deck+wallY,2.85,m.roof,m.darkWood);
  // Large side marquees are visible from the driving approach and exit,
  // above the truss opening; they are venue artwork, not road directions.
  for(const sign of [-1,1]){
    const sideSign=h.group();g.add(sideSign);sideSign.position.set(sign*(width*.5+.24),deck+wallY-.72,0);
    sideSign.rotation.y=sign*Math.PI/2;
    h.sign(sideSign,'HICKORY FORK',13.6,1.48,0,0,0,{bg:'#69392b',fg:'#fff4ca',trim:'#e0c18b',font:'Georgia'});
  }
  let highestRoad=-Infinity;
  const ca=Math.cos(site.yaw),sa=Math.sin(site.yaw);
  for(const row of t.samples){
    if(Math.abs(row.s-site.s)>25)continue;
    for(let lat=-t.wallOffset;lat<=t.wallOffset;lat+=.25){
      const point=row.pos.clone().addScaledVector(row.right,lat),dx=point.x-site.p.x,dz=point.z-site.p.z;
      const x=dx*ca-dz*sa,z=dx*sa+dz*ca;
      if(Math.abs(x)<=width*.5+.40&&Math.abs(z)<=half)highestRoad=Math.max(highestRoad,point.y);
    }
  }
  const minimumClearance=undersideY-highestRoad;
  if(minimumClearance<7.2)throw Error('Moonshine overpass driving clearance '+minimumClearance);
  const abutmentCenterDistance=Math.min(...solidSupports.map(q=>q.nearestCenterDistance));
  if(abutmentCenterDistance<t.wallOffset+3)throw Error('Moonshine overpass abutment clearance '+abutmentCenterDistance);
  const footprint=[[-width*.5,-half],[width*.5,-half],[width*.5,half],[-width*.5,half]]
    .map(([x,z])=>tools.localToWorld(site,x,z));
  t.moonshineOverpass={station:site.s,fraction:site.fraction,position:site.p.toArray(),yaw:site.yaw,
    span,width,undersideY,deckY,highestRoadY:highestRoad,minimumClearance,
    abutmentCenterDistance,abutmentGapToWall:abutmentCenterDistance-t.wallOffset,solidSupports,footprint};
  t.moonshineMainObjects.push({id:'hickory-covered-overpass',name:'Hickory Fork covered bridge over race',
    zone:'bridge',kind:'overpass',station:site.s,position:[site.p.x,undersideY,site.p.z],
    yaw:site.yaw,dimensions:[width,deckY-undersideY+wallY+2.85,span],footprint,
    minVerticalClearance:minimumClearance,roadClearance:abutmentCenterDistance});
}

function hickoryCreek(h,g,t,site,tools,m) {
  const T=h.T;
  const creek=h.group();g.add(creek);creek.name='Cedar Fork separate moving hillside creek';
  const centerline=x=>68+2.2*Math.sin((x-20)*.075);
  const surface=(x,z)=>tools.groundLocal(site,x,z);
  const waterLevel=(x,z)=>{
    const [wx,wz]=tools.localToWorld(site,x,z);
    return t.moonshineCreekWaterY(wx,wz)-site.p.y;
  };
  const map=h.tex('moonshine-hickory-fork-riffles',512,256,(c,w,ht)=>{
    const r=h.rng(621),gr=c.createLinearGradient(0,0,0,ht);
    gr.addColorStop(0,'#877a50');gr.addColorStop(.12,'#73b9aa');gr.addColorStop(.42,'#2f939e');
    gr.addColorStop(.63,'#328c90');gr.addColorStop(.88,'#79b7a3');gr.addColorStop(1,'#8e8260');
    c.fillStyle=gr;c.fillRect(0,0,w,ht);
    for(let n=0;n<190;n++){
      const x=r()*w,y=r()*ht,l=4+r()*36;
      c.strokeStyle=n%5?'#bfddd49f':'#304f4c78';c.lineWidth=.6+r()*1.8;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.32,y-3,x+l*.7,y+3,x+l,y-.1);c.stroke();
    }
  });
  map.wrapS=T.repeat;
  const creekMat=new T.Phong({color:0xd2f2e0,map,shininess:54,specular:0xa1c7bf,
    emissive:0x122a27,emissiveIntensity:.18,side:T.double});
  const pos=[],uv=[],idx=[],safe=[];
  const samples=31;
  for(let i=0;i<samples;i++){
    const x=7+i*2.0,z=centerline(x),width=21.0+1.1*Math.sin(x*.12+1.3);
    for(let j=0;j<13;j++){
      const zz=z+(j/12-.5)*width;
      pos.push(x,waterLevel(x,zz)+.035,zz);
      uv.push(i*.11,j/12);safe.push(tools.safeLocal(site,x,zz,0));
      if(i&&j){
        const n=i*13+j,a=n-14,b=n-13,c=n-1,d=n;
        if(safe[a]&&safe[b]&&safe[c])idx.push(a,b,c);
        if(safe[b]&&safe[c]&&safe[d])idx.push(b,d,c);
      }
    }
  }
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(pos,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const water=h.mesh(creek,geo,creekMat);water.castShadow=false;
  for(const sign of [-1,1]) for(let i=0;i<13;i++){
    const x=10+i*4.1,z=centerline(x)+sign*(8.7+.7*Math.sin(x*.35));
    if(tools.safeLocal(site,x,z,1.7)) {
      const o=h.ell(creek,1.3+.45*Math.sin(i*2.9),.69,1.3,x,surface(x,z)+.12,z,m.stone,10);
      o.rotation.y=i*.71;
    }
  }
  roadObject(t,tools,site,'bridge','cedar-fork-creek','Cedar Fork separate hillside creek',
    Array.from({length:14},(_,i)=>{const x=10+i*4;return [x,centerline(x)];}),15,'water');
  // The fluid is an actual constant free surface, with the carved and
  // differently graded terrain cutting its open, naturally irregular shore.
  return time=>{map.offset.x=(time*.071)%1;};
}

function buildTobaccoField(h,g,t,site,tools,m) {
  const T=h.T,r=h.rng(892),z0=25,z1=90,rowCount=16;
  // Tobacco belongs on the actual farm's cultivated frontage, following
  // the slope seen from the rising right-hand bend. These are broad
  // lamina-shaped solid leaves, each attached to its individual stalk.
  const left=z=>18+(z-z0)*6/(z1-z0),right=z=>67+(z-z0)*8/(z1-z0);
  const rowX=(row,z)=>left(z)+(right(z)-left(z))*(row+.5)/rowCount;
  const soilMap=h.tex('hollar-field-red-clay-and-crumbles',512,512,(c,w,ht)=>{
    const R=h.rng(771),gr=c.createLinearGradient(0,0,w,0);
    gr.addColorStop(0,'#79522f');gr.addColorStop(.23,'#a07444');gr.addColorStop(.5,'#ba8952');
    gr.addColorStop(.77,'#9b6c3e');gr.addColorStop(1,'#79522f');
    c.fillStyle=gr;c.fillRect(0,0,w,ht);
    for(let j=0;j<9000;j++){
      const x=R()*w,y=R()*ht,s=.6+R()*5.1;
      c.fillStyle=['#452e2452','#d5aa745d','#7b422b4b','#6d493154'][j%4];
      c.beginPath();c.ellipse(x,y,s,s*.57,R()*TAU,0,TAU);c.fill();
    }
    for(let j=0;j<44;j++){const x=R()*w,y=R()*ht;c.strokeStyle='#5b382840';c.lineWidth=1+R()*1.3;c.beginPath();c.moveTo(x,y);c.lineTo(x-4,y+9);c.lineTo(x+5,y+25);c.stroke();}
  });
  soilMap.wrapS=soilMap.wrapT=T.repeat;
  const earth=new T.Lit({map:soilMap,color:0xffe0b9,vertexColors:true,side:T.double});
  const soilPos=[],soilUV=[],soilIdx=[],soilCol=[],columns=rowCount*6,stations=65;
  for(let j=0;j<=stations;j++){
    const z=z0+(z1-z0)*j/stations,head=Math.min(1,Math.max(0,(z-z0-3)/3),Math.max(0,(z1-z-2)/3));
    for(let i=0;i<=columns;i++){
      const u=i/columns,x=left(z)+(right(z)-left(z))*u;
      const crest=.5-.5*Math.cos(TAU*u*rowCount);
      const height=.10+head*.22*crest;
      soilPos.push(x,tools.groundLocal(site,x,z)+height,z);soilUV.push(u*rowCount,(z-z0)*.23);
      const shade=.82+head*.18*crest;
      soilCol.push(shade,shade*.96,shade*.91);
      if(j&&i){const k=j*(columns+1)+i;soilIdx.push(k-columns-2,k-columns-1,k-1,k-columns-1,k,k-1);}
    }
  }
  const soilGeo=new T.Geometry();soilGeo.setAttribute('position',new T.Attribute(soilPos,3));soilGeo.setAttribute('uv',new T.Attribute(soilUV,2));soilGeo.setAttribute('color',new T.Attribute(soilCol,3));soilGeo.setIndex(soilIdx);soilGeo.computeVertexNormals();
  const soil=h.mesh(g,soilGeo,earth);soil.name='Hollar tobacco cultivated clay rows';soil.castShadow=false;
  const leafMap=h.tex('hollar-tobacco-broadleaf-veins',256,256,(c,w,ht)=>{
    const R=h.rng(9401),gr=c.createLinearGradient(0,0,w,0);
    gr.addColorStop(0,'#9da77d');gr.addColorStop(.18,'#dbe0bd');gr.addColorStop(.48,'#e5eacb');
    gr.addColorStop(.52,'#f3efcb');gr.addColorStop(.78,'#d5dbac');gr.addColorStop(1,'#929f74');
    c.fillStyle=gr;c.fillRect(0,0,w,ht);
    for(let i=0;i<700;i++){
      const x=R()*w,y=R()*ht,s=1+R()*3.2;c.fillStyle=i%3?'#747d5740':'#fff8d14e';
      c.fillRect(x,y,s,s*.6);
    }
    c.strokeStyle='#d6ddae';c.lineWidth=4.6;c.beginPath();c.moveTo(w*.5,0);c.lineTo(w*.5,ht);c.stroke();
    for(let i=1;i<=7;i++)for(const sign of [-1,1]){
      const y=ht*(i/8);c.strokeStyle='#a5bd8587';c.lineWidth=1.4;
      c.beginPath();c.moveTo(w*.5,y);c.quadraticCurveTo(w*.5+sign*w*.25,y-ht*.07,w*.5+sign*w*.48,y-ht*.13);c.stroke();
      for(let side=1;side<3;side++){
        const x=w*.5+sign*w*(side*.16);c.strokeStyle='#88a1765a';c.lineWidth=.65;
        c.beginPath();c.moveTo(x,y-ht*.04*side);c.lineTo(x+sign*w*.16,y-ht*.12*side);c.stroke();
      }
    }
  });
  const leafMat=new T.Phong({map:leafMap,bumpMap:leafMap,bumpScale:.025,color:0xffffff,
    vertexColors:true,shininess:12,specular:0x52683c,side:T.double});
  const v=[],uv=[],colors=[],idx=[],stemV=[],stemUV=[],stemIdx=[];
  const stages=[0,.15,.35,.56,.76,.91,1],widths=[.055,.37,.74,.94,.73,.38,.018];
  const palette=[new T.Color(0x6a9039),new T.Color(0x8cb943),new T.Color(0xa7c851),new T.Color(0x567d35)];
  function leaf(x,y,z,angle,length,width,rise,shade,phase){
    const dx=Math.cos(angle),dz=Math.sin(angle),nx=-dz,nz=dx,base=v.length/3;
    for(let j=0;j<stages.length;j++){
      const a=stages[j],bend=Math.sin(a*Math.PI),wide=width*widths[j],sideWave=1+.07*Math.sin(j*1.6+phase);
      for(let k=0;k<3;k++){
        const side=k-1,along=length*a,across=side*wide*sideWave;
        const yHeight=y+rise*a+.38*length*bend-.40*length*a*a-(Math.abs(side)*.12*length*bend);
        v.push(x+dx*along+nx*across,yHeight,z+dz*along+nz*across);uv.push(k/2,a);
        const q=(k===1?1.06:.88+.09*Math.cos(j*.55+phase))*(.93+.13*a);
        colors.push(shade.r*q,shade.g*q,shade.b*q);
        if(j&&k){const n=base+j*3+k;idx.push(n-4,n-3,n-1,n-3,n,n-1);}
      }
    }
  }
  function stalk(x,y,z,scale){
    const b=stemV.length/3,n=6;
    for(let ring=0;ring<=2;ring++)for(let i=0;i<n;i++){
      const a=i*TAU/n,rr=(.060-ring*.018)*scale;
      stemV.push(x+rr*Math.cos(a),y+ring*.83*scale,z+rr*Math.sin(a));stemUV.push(i/n,ring/2);
      if(ring){const k=b+ring*n+i,next=b+ring*n+(i+1)%n;stemIdx.push(k-n,next-n,k,next-n,next,k);}
    }
  }
  let plants=0;
  const rows=[];
  for(let row=0;row<rowCount;row++){
    const points=[];
    for(let z=30.5;z<=85.5;z+=2.38){
      const x=rowX(row,z)+(.25*(r()-.5)),zz=z+(.28*(r()-.5));
      if(!tools.safeLocal(site,x,zz,1.8))continue;
      points.push([x,zz]);
      const scale=.88+r()*.26,ground=tools.groundLocal(site,x,zz)+.26,phase=r()*TAU;
      stalk(x,ground,zz,scale);
      for(let level=0;level<3;level++){
        const n=level===2?3:4,baseY=(.36+level*.53)*scale,baseLen=(1.39-level*.17)*scale;
        for(let k=0;k<n;k++){
          const angle=phase+level*.87+k*TAU/n+(r()-.5)*.25;
          const length=baseLen*(.89+r()*.23),width=(.54-level*.045)*scale*(.90+r()*.18);
          const shade=palette[(level===2?1:0)+(r()>.80?1:0)].clone().multiplyScalar(.88+r()*.17);
          leaf(x,ground+baseY,zz,angle,length,width,.18+level*.15,shade,r()*TAU);
        }
      }
      plants++;
    }
    if(points.length>1)rows.push(points);
  }
  const leafGeo=new T.Geometry();leafGeo.setAttribute('position',new T.Attribute(v,3));leafGeo.setAttribute('uv',new T.Attribute(uv,2));leafGeo.setAttribute('color',new T.Attribute(colors,3));leafGeo.setIndex(idx);leafGeo.computeVertexNormals();
  const planted=h.mesh(g,leafGeo,leafMat);planted.name='Hollar mature broad-leaved tobacco, planted rows';
  const stemGeo=new T.Geometry();stemGeo.setAttribute('position',new T.Attribute(stemV,3));stemGeo.setAttribute('uv',new T.Attribute(stemUV,2));stemGeo.setIndex(stemIdx);stemGeo.computeVertexNormals();
  h.mesh(g,stemGeo,new T.Lit({color:0x8d9b50,side:T.double}));
  const fenceLine=side=>Array.from({length:13},(_,i)=>{const z=z0+i*(z1-z0)/12;return [side<0?left(z)-.8:right(z)+.8,z]});
  const outerFence=fenceLine(1);
  if(outerFence.every(([x,z])=>tools.safeLocal(site,x,z,1.1)))tools.fence(g,site,outerFence,m.darkWood);
  // The race-facing edge uses traditional low split rails rather than a
  // tall screen across the tobacco crop. Tall boundary fencing remains
  // on the outer/headland edges.
  const nearFence=fenceLine(-1);
  if(nearFence.every(([x,z])=>tools.safeLocal(site,x,z,1.1))){
    for(let i=0;i<nearFence.length;i++){
      const [x,z]=nearFence[i],y=tools.groundLocal(site,x,z);
      h.box(g,.21,.88,.21,x,y+.40,z,m.darkWood);
      if(i){const [a,b]=nearFence[i-1],ay=tools.groundLocal(site,a,b);h.beam(g,[a,ay+.48,b],[x,y+.48,z],.072,m.darkWood,5);}
    }
  }
  const farFence=Array.from({length:12},(_,i)=>[left(z1)+(right(z1)-left(z1))*i/11,z1+.65]);
  if(farFence.every(([x,z])=>tools.safeLocal(site,x,z,1.1)))tools.fence(g,site,farFence,m.darkWood);
  const access=smoothPolyline([[38,15.2],[38,20],[39,25.6],[40,28.7]],1.4);
  tools.path(g,site,access,4.4,m.gravel,.165);
  roadObject(t,tools,site,'barn','hollar-tobacco-field-access','Tobacco field headland access',access,4.4,'driveway');
  const polygon=[[left(z0),z0],[right(z0),z0],[right(z1),z1],[left(z1),z1]];
  mainObject(t,tools,site,'barn','hollar-tobacco-field','Hollar mature tobacco terraces',46,57.5,0,[57,2.65,65]);
  const field=t.moonshineMainObjects.at(-1);field.kind='field';
  field.footprint=polygon.map(([x,z])=>tools.localToWorld(site,x,z));
  field.rowCount=rows.length;field.plantCount=plants;field.rowSpacingM=(right(57.5)-left(57.5))/rowCount;
  field.rowCenterlines=rows.map(points=>[points[0],points.at(-1)].map(([x,z])=>tools.localToWorld(site,x,z)));
  field.roadClearance=Math.min(...polygon.map(([x,z])=>tools.distanceToRoad(...tools.localToWorld(site,x,z))));
}

function farmSilo(h,g,m,height=15,radius=3.4) {
  h.cyl(g,radius+.22,radius+.38,.7,0,.35,0,m.stone,28);
  h.cyl(g,radius,radius,height-.65,0,height*.5+.14,0,m.roof,32);
  h.cyl(g,.1,radius+.25,2.8,0,height+1.23,0,m.roof,32);
  h.cyl(g,.47,.47,.8,0,height+2.82,0,m.darkMetal,12);
  for(const y of [1.15,height*.38,height*.72,height-.32])
    h.cyl(g,radius+.10,radius+.10,.17,0,y,0,m.darkMetal,32);
  for(const x of [-.29,.29])h.beam(g,[x,.45,radius+.21],[x,height+.78,radius+.21],.055,m.darkMetal,6);
  for(let y=.66;y<height+.3;y+=.55)
    h.beam(g,[-.31,y,radius+.22],[.31,y,radius+.22],.043,m.darkMetal,6);
  h.beam(g,[1.3,height*.82,radius*.86],[2.2,height*.71,radius+3.5],.14,m.darkMetal,10);
}

function implementShed(h,g,m,w=10,d=8,closed=false){
  const wall=4.9,eave=wall+.35,rise=2.4,z=d*.5;
  h.box(g,w,.37,d,0,.18,0,m.stone);
  h.box(g,w,wall,.24,0,wall*.5+.35,-z,m.wood);
  for(const side of [-1,1])h.box(g,.26,wall,d,side*w*.5,wall*.5+.35,0,m.red);
  h.gable(g,w,rise,d,0,eave,0,m.red);
  roofGable(h,g,w,d,eave,rise,m.roof,m.darkWood);
  h.box(g,w,.54,.34,0,wall+.03,z,m.darkWood);
  for(const x of [-w*.47,0,w*.47]){
    h.box(g,.34,wall,.33,x,wall*.5+.30,z,m.darkWood);
    h.beam(g,[x,wall-1.15,z],[x+(x<0?1.4:-1.4),wall+.12,z],.15,m.wood,6);
  }
  if(closed){
    for(const x of [-w*.22,w*.22]){
      h.box(g,w*.41,3.85,.16,x,2.23,z-.05,m.wood);
      h.beam(g,[x-w*.18,.43,z+.07],[x+w*.18,3.88,z+.07],.105,m.trim,6);
      h.beam(g,[x+w*.18,.43,z+.07],[x-w*.18,3.88,z+.07],.105,m.trim,6);
    }
  }else{
    // Hay bales and equipment plainly visible through the open shelter.
    for(let i=0;i<3;i++)h.cyl(g,.83,.83,1.26,-w*.31+i*2.1,.95,-z*.12,m.soil,15).rotation.z=Math.PI/2;
    h.box(g,2.15,1.4,2.6,w*.21,.83,-z*.09,m.darkMetal);
    h.box(g,1.65,.55,2.5,w*.21,1.65,-z*.09,m.red);
  }
}

function buildFarmComplex(h,g,t,site,tools,m){
  const base=tools.gradePad(g,site,30,23,m.stone,.5),obj=jugBarn[1].build(h);
  obj.position.y=base;obj.rotation.y=.45;obj.scale.multiplyScalar(1.08);g.add(obj);
  mainObject(t,tools,site,'barn','tobacco-barn','Hollar Tobacco working barn',0,0,0,[34,26,24],base);
  const road=countryRoad(h,g,t,site,tools,m,'barn','hollar-farm-road',
    [[-6,24],[5,19],[18,19],[31,16],[43,13],[48,9],[47,3]],5.8);
  // Farm lane ends at a level equipment turning apron, avoiding the
  // neighboring mountain slope rather than draping pavement up its face.
  tools.path(g,site,smoothPolyline([[43,13],[48,9],[47,3]],2),9.2,m.gravel,.105);
  const serviceRoad=countryRoad(h,g,t,site,tools,m,'barn','hollar-back-service-lane',
    [[25,17],[24,10],[24,1],[24,-10],[23,-21],[18,-30],[8,-34]],4.1);
  driveway(h,g,t,site,tools,m,'barn','tobacco-barn-yard',[0,12],[3,20]);
  // House and equipment buildings share one lane and connected yards.
  houseLot(h,g,t,site,tools,m,'barn','hollar-farmhouse',{...RURAL_HOUSES[0],wing:0},34,-9,road,-.05,true);
  const workerStyle={...RURAL_HOUSES[1],name:'Farm worker cottage',w:9.7,d:7.8,wing:0,porch:.70};
  houseLot(h,g,t,site,tools,m,'barn','hollar-worker-cottage',workerStyle,45,-8,road,.08,true);
  for(const [id,x,z,w,d,closed] of [['hollar-implement-shed',8,-24,10,8,false],['hollar-feed-store',33,-29,10.5,8,true]]){
    const entry=nearestRoad(serviceRoad,x,z).point,yaw=Math.atan2(entry[0]-x,entry[1]-z);
    if(!tools.safeLocal(site,x,z,Math.hypot(w,d)*.5+1))continue;
    const sub=h.group();g.add(sub);sub.position.set(x,tools.groundLocal(site,x,z),z);sub.rotation.y=yaw;
    const foundation=tools.gradePad(sub,tools.subsite(site,x,z,yaw),w,d,m.stone,.25),building=h.group();
    sub.add(building);building.position.y=foundation;implementShed(h,building,m,w,d,closed);
    mainObject(t,tools,site,'barn',id,closed?'Feed and tobacco store':'Farm implement shelter',x,z,yaw,[w,7.5,d],foundation);
    driveway(h,g,t,site,tools,m,'barn',id+'-drive',[x+Math.sin(yaw)*(d/2+.8),z+Math.cos(yaw)*(d/2+.8)],entry);
  }
  for(const [i,x,z,height] of [[0,-22,-13,34.4],[1,-29,-19,29.4]]){
    const sub=h.group();g.add(sub);sub.position.set(x,tools.groundLocal(site,x,z),z);
    farmSilo(h,sub,m,height,3.3);
    mainObject(t,tools,site,'barn','hollar-silo-'+(i+1),'Corrugated farm storage silo',x,z,0,[7.1,height+3.0,7.1]);
  }
  for(let i=0;i<7;i++){
    const x=-14+i*4.3,z=14.4;
    if(tools.safeLocal(site,x,z,1.5))barrel(h,g,m,x,tools.groundLocal(site,x,z),z,.60,1.55);
  }
  buildTobaccoField(h,g,t,site,tools,m);
}

function buildHollow(h,g,t,site,tools,m){
  const road=countryRoad(h,g,t,site,tools,m,'hollow','hickory-hollow-road',
    [[-57,27],[-43,21],[-24,18],[-8,14],[10,16],[27,11],[44,1],[54,-9]],6.0);
  const homes=[
    [-43,3,0,.01,true],[-25,-1,1,-.07,false],[-8,-9,2,.05,true],
    [10,-4,3,-.02,false],[29,-12,4,.06,true],[45,-15,5,-.10,false]
  ];
  for(let i=0;i<homes.length;i++){
    const [x,z,style,angle,fence]=homes[i];
    houseLot(h,g,t,site,tools,m,'hollow','hickory-home-'+(i+1),RURAL_HOUSES[style],x,z,road,angle,fence);
  }
  // A common little community entrance ties the homes to one inhabited
  // hollow, while the country lane remains separate from the speedway.
  const x=-34,z=26.6,y=tools.groundLocal(site,x,z);
  if(tools.safeLocal(site,x,z,4)){
    for(const u of [-2.9,2.9])h.box(g,.24,3,.24,x+u,y+1.35,z,m.wood);
    h.sign(g,'HICKORY HOLLOW',6.9,1.45,x,y+2.75,z+.12,{bg:'#506343',fg:'#fff3d5',trim:'#d2b77a',font:'Georgia'});
  }
}

function buildCabinVillage(h,g,t,site,tools,m){
  const road=countryRoad(h,g,t,site,tools,m,'cabins','cedar-fork-village-road',
    [[-28,15],[-16,12],[-2,9],[13,9],[26,7],[40,5],[51,-1],[58,-9]],5.7);
  const homes=[[-22,-4,5,-.08,true],[-4,-11,0,.04,false],[15,-13,2,-.06,true],
    [29,-20,1,.08,false],[43,-29,4,-.04,true]];
  for(let i=0;i<homes.length;i++){
    const [x,z,style,angle,fence]=homes[i];
    houseLot(h,g,t,site,tools,m,'cabins','cedar-home-'+(i+1),RURAL_HOUSES[style],x,z,road,angle,fence);
  }
  const store={...RURAL_HOUSES[3],name:'Cedar Fork general store',w:11.3,d:8.4,wall:4.95,rise:2.5,wing:0,porch:.91,siding:'goldSiding'};
  houseLot(h,g,t,site,tools,m,'cabins','cedar-general-store',store,53,-18,road,.12,true);
  const target=nearestRoad(road,53,-18).point,signYaw=Math.atan2(target[0]-53,target[1]+18);
  const p=h.group();g.add(p);p.position.set(53,tools.groundLocal(site,53,-18),-18);p.rotation.y=signYaw;
  h.sign(p,'CEDAR FORK STORE',8.5,1.2,0,4.35,store.d*.5+2.9,{bg:'#704732',fg:'#fff1c8',trim:'#d7b36d',font:'Georgia'});
}

function bridgeApproaches(h,g,t,site,tools,m){
  const deckTop=OVERPASS.deckY-site.p.y,roadWidth=6.2,shoulderWidth=8.1;
  for(const [sign,raw] of [[-1,OVERPASS.west],[1,OVERPASS.east]]){
    const points=smoothPolyline(raw,1.7);
    if(!points.every(([x,z])=>tools.safeLocal(site,x,z,4.5)))throw Error('Bridge road side clearance');
    // All vertices across the actual portal match the timber deck height;
    // the first 14m blend into the separately graded mountain county road.
    const heightAt=(x,z)=>{
      const q=Math.max(0,Math.min(1,(Math.abs(z)-24)/14)),w=q*q*(3-2*q);
      return deckTop*(1-w)+(tools.groundLocal(site,x,z)+.13)*w;
    };
    tools.path(g,site,points,shoulderWidth,m.shoulder,.06,(x,z)=>heightAt(x,z)-.065);
    tools.path(g,site,points,roadWidth,m.countryRoad,.12,heightAt);
    const pos=[],uv=[],idx=[];
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i],p=points[Math.max(0,i-1)],q=points[Math.min(points.length-1,i+1)],dx=q[0]-p[0],dz=q[1]-p[1],norm=Math.hypot(dx,dz)||1;
      for(const side of [-1,1]){
        const sx=x+side*dz/norm*4.0,sz=z-side*dx/norm*4.0,sy=heightAt(sx,sz)-.06;
        const width=4.0+Math.min(3.7,Math.max(.25,sy-tools.groundLocal(site,sx,sz))*1.45);
        const wx=x+side*dz/norm*width,wz=z-side*dx/norm*width;
        pos.push(sx,sy,sz,wx,tools.groundLocal(site,wx,wz)+.03,wz);uv.push(i*.15,0,i*.15,1);
      }
      if(i)for(let j=0;j<2;j++){const k=i*4+j*2;idx.push(k-4,k-3,k,k-3,k+1,k);}
    }
    const geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(pos,3));geo.setAttribute('uv',new h.T.Attribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();h.mesh(g,geo,m.shoulder);
    // Low masonry entrance parapets merge into the abutment and define
    // the raised country road, with no additional columns beside race.
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const z=sign*(25.5+i*2.7),x=side*4.35,y=heightAt(x,z);
      h.box(g,.48,.72,2.75,x,y+.27,z,m.stone);
      h.box(g,.69,.14,2.75,x,y+.69,z,m.stone);
    }
    roadObject(t,tools,site,'bridge',sign<0?'hickory-bridge-road-west':'hickory-bridge-road-east',
      'Hickory Fork country road approach',points,roadWidth);
    const route=t.moonshineMainObjects.at(-1);
    route.polyline=points.map(([x,z])=>{const [wx,wz]=tools.localToWorld(site,x,z);return [wx,site.p.y+heightAt(x,z),wz]});
    route.position=route.polyline[Math.floor(route.polyline.length/2)];
    route.portalHeight=OVERPASS.deckY;
  }
}

function batchStaticLandmark(T,group){
  // The big landmarks and cabins use many individually authored boards,
  // trim parts, supports and roof details. Merge only equivalent opaque
  // render state within this one spatial zone. Geometry stays in metres
  // and we bake its original local transforms, normals and texture UVs.
  const buckets=new Map();
  group.updateMatrixWorld(true);
  const inverse=group.matrixWorld.clone().invert();
  group.traverse(obj=>{
    if(!obj.isMesh||obj.isInstancedMesh||obj.isSkinnedMesh||!obj.material||
      Array.isArray(obj.material)||obj.material.transparent||!obj.visible||
      obj.userData.update||obj.geometry.morphAttributes.position?.length)return;
    const attributes=Object.entries(obj.geometry.attributes);
    if(!attributes.length||!attributes.every(([name,a])=>
      ['position','normal','uv','color'].includes(name)&&!a.isInterleavedBufferAttribute))return;
    const signature=attributes.map(([name,a])=>name+':'+a.itemSize).sort().join(',');
    const key=[obj.material.uuid,signature,obj.castShadow,obj.receiveShadow,obj.renderOrder].join('|');
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(obj);
  });
  let sourceMeshes=0,mergedMeshes=0;
  for(const items of buckets.values()){
    if(items.length<2)continue;
    const template=items[0],attrNames=Object.keys(template.geometry.attributes);
    const vertexCount=items.reduce((n,obj)=>n+obj.geometry.attributes.position.count,0);
    const indexCount=items.reduce((n,obj)=>n+(obj.geometry.index?.count??obj.geometry.attributes.position.count),0);
    const index=vertexCount>65535?new Uint32Array(indexCount):new Uint16Array(indexCount);
    const arrays={};
    for(const name of attrNames)arrays[name]=new Float32Array(vertexCount*template.geometry.attributes[name].itemSize);
    let vertexOffset=0,indexOffset=0;
    for(const obj of items){
      const transform=inverse.clone().multiply(obj.matrixWorld);
      const geo=obj.geometry.clone().applyMatrix4(transform);
      const count=geo.attributes.position.count;
      for(const name of attrNames){
        const a=geo.attributes[name],size=a.itemSize,target=arrays[name];
        if(!a.normalized)target.set(a.array,vertexOffset*size);
        else for(let j=0;j<count;j++)for(let k=0;k<size;k++)
          target[(vertexOffset+j)*size+k]=a.getComponent(j,k);
      }
      if(geo.index)for(let i=0;i<geo.index.count;i++)index[indexOffset++]=geo.index.array[i]+vertexOffset;
      else for(let i=0;i<count;i++)index[indexOffset++]=i+vertexOffset;
      vertexOffset+=count;
      geo.dispose();
    }
    const geometry=new T.Geometry();
    for(const name of attrNames)geometry.setAttribute(name,new T.Attribute(arrays[name],template.geometry.attributes[name].itemSize));
    // The game's T.Attribute is its Float32 attribute constructor; let
    // BufferGeometry itself select the integer element-buffer type.
    geometry.setIndex(Array.from(index));
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    const merged=new T.Mesh(geometry,template.material);
    merged.name='Static mesh batch: '+template.material.type;
    merged.castShadow=template.castShadow;merged.receiveShadow=template.receiveShadow;
    merged.renderOrder=template.renderOrder;
    for(const obj of items)obj.parent.remove(obj);
    group.add(merged);
    sourceMeshes+=items.length;mergedMeshes++;
  }
  return {sourceMeshes,mergedMeshes,drawsSaved:sourceMeshes-mergedMeshes};
}

export function buildMoonshineLandmarks(T,t){
  const h=createHelpers(T),m=materialFamily(h),tools=locationTools(T,t,h);
  t.moonshineUpdates??=[];
  t.moonshineLandmarks=[];
  t.moonshineMainObjects=[];
  for(const zone of ZONES){
    const site=zone.id==='bridge'?overpassSite(T,t):tools.anchor(zone),g=tools.group(site);
    g.name='Moonshine landmark '+zone.id;
    const record={id:zone.id,s:site.s,fraction:site.fraction,side:site.side,offset:site.offset,lookback:zone.lookback,
      position:site.p.toArray(),yaw:site.yaw,roadClearance:site.clearance-zone.radius};
    t.moonshineLandmarks.push(record);
    if(zone.id==='jug'){
      const base=tools.gradePad(g,site,34,34,m.stone,.8),obj=jugBarn[0].build(h);
      obj.position.y=base;obj.scale.multiplyScalar(1.34);g.add(obj);
      mainObject(t,tools,site,'jug','copper-still-jug','Copper Still Shine monument jug',0,0,0,[40,41,34],base);
      for(const x of [-23,23])if(tools.safeLocal(site,x,5,5)){
        const fence=Array.from({length:8},(_,i)=>[x,-19+i*6.1]);
        if(fence.every(([a,b])=>tools.safeLocal(site,a,b,1)))tools.fence(g,site,fence,m.darkWood);
      }
      const stillPosition=[[-16.9,-33.8],[-34,-17],[34,-17],[-34,-8],[34,-8],[0,-39]]
        .find(([x,z])=>tools.safeLocal(site,x,z,19));
      if(stillPosition){
        const [x,z]=stillPosition;
        const shed=h.group();g.add(shed);shed.position.set(x,tools.groundLocal(site,x,z),z);shed.rotation.y=.16;
        const stillSite=tools.subsite(site,x,z,.16);
        const base=tools.gradePad(shed,stillSite,30,16,m.stone,.2);
        const machine=h.group();shed.add(machine);machine.position.y=base;
        copperStill(h,machine,m);
        mainObject(t,tools,site,'jug','copper-still-distillery','Copper still working distillery',x,z,.16,[30,13.1,16],base);
      }
      if(tools.safeLocal(site,0,28,3)){
        const points=smoothPolyline([[0,18],[1,23],[2,26],[3,30]]);
        tools.path(g,site,points,6,m.gravel);
        roadObject(t,tools,site,'jug','distillery-visitor-drive','Monument visitor gravel approach',points,6,'driveway');
      }
    }else if(zone.id==='barn'){
      buildFarmComplex(h,g,t,site,tools,m);
    }else if(zone.id==='bridge'){
      buildRacingOverpass(h,g,t,site,tools,m);
      bridgeApproaches(h,g,t,site,tools,m);
      t.moonshineUpdates.push(hickoryCreek(h,g,t,site,tools,m));
      record.roadClearance=t.moonshineOverpass.abutmentCenterDistance;
      record.minimumVerticalClearance=t.moonshineOverpass.minimumClearance;
    }else if(zone.id==='hollow'){
      buildHollow(h,g,t,site,tools,m);
    }else if(zone.id==='maple'){
      g.add(maple.build(h));
      mainObject(t,tools,site,'maple','old-growth-maple','Old-growth sugar maple',0,0,0,[32,27,32]);
      t.moonshineMainObjects.at(-1).kind='tree';
      // Small wooden lookout rails and a grounded trail mark the old tree.
      const rails=Array.from({length:7},(_,i)=>[-15+i*5,15]);
      if(rails.every(([a,b])=>tools.safeLocal(site,a,b,1)))tools.fence(g,site,rails,m.wood);
      if(tools.safeLocal(site,0,18,2))tools.path(g,site,[[0,12],[2,17],[3.5,23]],3.6,m.gravel);
    }else if(zone.id==='cabins'){
      buildCabinVillage(h,g,t,site,tools,m);
    }
    if(['barn','hollow','cabins'].includes(zone.id)){
      const [start,end,side]=zone.id==='barn'?[.195,.231,-1]:zone.id==='hollow'?[.602,.656,-1]:[.802,.841,1];
      for(const dist of [19,29]){
       const posts=[];
       for(let s=start*t.totalLength;s<end*t.totalLength;s+=3.6){
        const p=tools.roadside(s,side,dist),x=p.x-site.p.x,z=p.z-site.p.z;
        posts.push([x*Math.cos(site.yaw)-z*Math.sin(site.yaw),x*Math.sin(site.yaw)+z*Math.cos(site.yaw)]);
       }
       tools.fence(g,site,posts,dist===19?m.wood:m.darkWood)
      }
    }
    record.staticBatch=batchStaticLandmark(T,g);
  }
  return t.moonshineLandmarks;
}
