import {createHelpers} from './moonshine-assets/helper.mjs';

const ground=-.06;
const palette=[
  {body:0xd6a859,trim:0xffdfa0,wall:'#e6bd77',mortar:'#a67842',glass:'#204c78',warm:'#ffce65',style:'gold limestone'},
  {body:0xbc5638,trim:0xf0b66f,wall:'#c76b3e',mortar:'#743728',glass:'#254f75',warm:'#ffc054',style:'red brick'},
  {body:0xd58b56,trim:0xffd9a0,wall:'#de9e6e',mortar:'#a3653e',glass:'#2e5d86',warm:'#ffdf8c',style:'terra cotta'},
  {body:0x3a7194,trim:0xe7c784,wall:'#467fa1',mortar:'#28547a',glass:'#173c65',warm:'#ffca67',style:'blue steel'},
  {body:0xd69f4d,trim:0xffdb9a,wall:'#d8ac64',mortar:'#986b39',glass:'#25547e',warm:'#ffe494',style:'honey sandstone'},
];
function facadeMaterial(h,style,i){
  const T=h.T,lit=(x,y)=>((x/128*11+y/128*7+i*5)%5)<3;
  const map=h.tex(`motor skyline ${style.style}`,256,256,(c,w,d)=>{
    const rand=h.rng(794+i*17);c.fillStyle=style.wall;c.fillRect(0,0,w,d);
    for(let y=0;y<d;y+=22){c.fillStyle=style.mortar+'49';c.fillRect(0,y,w,1);}
    for(let n=0;n<850;n++){c.fillStyle=n%2?'#f3dfb12a':'#312a2b23';c.fillRect(rand()*w,rand()*d,1+rand()*4,1+rand()*2);}
    for(let y=0;y<d;y+=128)for(let x=0;x<w;x+=128){
      c.fillStyle='#3d4145';c.fillRect(x+22,y+13,84,95);c.fillStyle='#1b232f';c.fillRect(x+25,y+15,79,90);
      const glass=c.createLinearGradient(x+29,y+16,x+105,y+110);glass.addColorStop(0,style.glass);glass.addColorStop(.40,i===3?'#8cb9cb':'#76a5c1');glass.addColorStop(1,style.glass);
      const glow=c.createLinearGradient(0,y+18,0,y+101);glow.addColorStop(0,'#fff2b7');glow.addColorStop(.58,style.warm);glow.addColorStop(1,'#d98735');
      c.fillStyle=lit(x,y)?glow:glass;c.fillRect(x+29,y+18,73,83);
      c.fillStyle='#e5f0ee35';c.beginPath();c.moveTo(x+29,y+73);c.lineTo(x+70,y+18);c.lineTo(x+90,y+18);c.lineTo(x+29,y+100);c.closePath();c.fill();
      c.fillStyle=lit(x,y)?'#986439':'#345b76';c.fillRect(x+61,y+18,4,83);c.fillRect(x+29,y+55,73,4);
      c.fillStyle=style.mortar;c.fillRect(x+18,y+105,91,4);c.fillStyle='#ebd8b05c';c.fillRect(x+19,y+109,89,2);
      c.fillStyle='#312d2f40';c.fillRect(x+18,y+9,90,3);c.fillRect(x+19,y+14,2,92);
    }
  });map.wrapS=map.wrapT=T.repeat;
  const emission=h.tex('motor skyline lamp '+style.style,256,256,(c,w,d)=>{
    c.fillStyle='#000000';c.fillRect(0,0,w,d);
    for(let y=0;y<d;y+=128)for(let x=0;x<w;x+=128)if(lit(x,y)){
      const gr=c.createLinearGradient(0,y+18,0,y+101);gr.addColorStop(0,'#fff1aa');gr.addColorStop(1,'#bc6c27');c.fillStyle=gr;c.fillRect(x+29,y+18,73,83);
      c.fillStyle='#21180e';c.fillRect(x+61,y+18,4,83);c.fillRect(x+29,y+55,73,4);
    }
  });emission.wrapS=emission.wrapT=T.repeat;
  return {wall:new T.Lit({map,color:0xffffff,emissive:0xffb864,emissiveMap:emission,emissiveIntensity:.55,side:T.double}),body:h.mat(style.body,'paint'),trim:h.mat(style.trim,'paint'),roof:h.mat(0x355b7b,'metal'),glass:h.mat(0x447fa0,'glass')};
}

function streetMaterials(h){
  const T=h.T;
  function masonry(key,colors,brick){
    const map=h.tex('Detroit street masonry '+key,768,512,(c,w,v)=>{
      const r=h.rng(801+key.length*97),bw=brick?64:128,bh=brick?23:32;
      c.fillStyle=brick?'#ad744b':'#ba935e';c.fillRect(0,0,w,v);
      for(let y=0;y<v;y+=bh)for(let x=-(y/bh%2)*bw*.5;x<w;x+=bw){
        c.fillStyle=colors[Math.floor(r()*colors.length)];c.fillRect(x+1,y+1,bw-2,bh-2);
        c.fillStyle='#fff1c62d';c.fillRect(x+2,y+2,bw-4,1);c.fillStyle='#4c3a363d';c.fillRect(x+1,y+bh-3,bw-2,1);
        for(let k=0;k<12;k++){c.fillStyle=k%2?'#edddc61f':'#46382f21';c.fillRect(x+2+r()*(bw-4),y+2+r()*(bh-4),1+r()*4,.55+r()*1.5);}
      }
      for(let i=0;i<33;i++){const x=r()*w,y=r()*v,d=12+r()*55,stain=c.createRadialGradient(x,y,1,x,y,d);stain.addColorStop(0,'#29251d25');stain.addColorStop(1,'#29251d00');c.fillStyle=stain;c.fillRect(x-d,y-d,d*2,d*2);}
    });map.wrapS=map.wrapT=T.repeat;
    return new T.Lit({map,side:T.double});
  }
  const brick=masonry('red brick',['#b64f2e','#ce6c38','#bd5a32','#a4492e','#da8850','#c56a39'],true);
  const tan=masonry('buff stone',['#d9b16c','#e7c78a','#d5ae74','#f0d29a','#cfaa70'],false);
  const gray=masonry('terra cotta',['#c98159','#d6a278','#be7954','#e0b38b','#d69a71'],false);
  const glassMap=(key,late)=>h.tex('Detroit street glazing '+key,384,256,(c,w,v)=>{
    const r=h.rng(619+late),gr=c.createLinearGradient(0,0,w,v);
    [[0,late?'#fff0ae':'#a1d5e8'],[.24,late?'#ffd36d':'#639bc1'],[.47,late?'#ffb34c':'#315e83'],[.68,late?'#f7a64b':'#4d86ac'],[1,late?'#99542a':'#254364']].forEach(([p,q])=>gr.addColorStop(p,q));
    c.fillStyle=gr;c.fillRect(0,0,w,v);
    for(let x=-55;x<w;x+=108){c.fillStyle='#f7eed328';c.beginPath();c.moveTo(x,0);c.lineTo(x+25,0);c.lineTo(x+130,v);c.lineTo(x+95,v);c.closePath();c.fill();}
    for(let i=0;i<22;i++){const x=r()*w,y=r()*v;c.fillStyle=i%3?'#342d3528':'#fff7d522';c.fillRect(x,y,1+r()*3,12+r()*38);}
    c.fillStyle='#111f293d';c.fillRect(0,v*.82,w,v*.18);
  });
  const windows=new T.Phong({map:glassMap('upper floors',false),color:0xebf7ff,shininess:42,specular:0xb7d5ef});
  const warmMap=glassMap('showroom',true);
  const warm=new T.Phong({map:warmMap,color:0xffe5a7,emissive:0xffb758,emissiveMap:warmMap,emissiveIntensity:1.42,shininess:34,specular:0xffdfaa});
  const warmSoft=new T.Phong({map:warmMap,color:0xe8c68b,emissive:0xffb458,emissiveMap:warmMap,emissiveIntensity:.49,shininess:34,specular:0xffdfaa});
  const trim=[h.mat(0xf0d598,'concrete'),h.mat(0xe7b878,'concrete'),h.mat(0xffd8a2,'concrete')];
  const roofMap=h.tex('Detroit vivid blue standing seam',512,256,(c,w,v)=>{
    c.fillStyle='#2e5b84';c.fillRect(0,0,w,v);
    for(let x=0;x<w;x+=32){const gr=c.createLinearGradient(x,0,x+32,0);gr.addColorStop(0,'#153953');gr.addColorStop(.12,'#79b2cd');gr.addColorStop(.34,'#427ba4');gr.addColorStop(1,'#224e70');c.fillStyle=gr;c.fillRect(x,0,32,v);}
  });roofMap.wrapS=roofMap.wrapT=T.repeat;
  const roof=new T.Lit({map:roofMap,color:0xffffff}),dark=h.mat(0x224e76,'metal'),copper=h.mat(0x378a88,'metal'),gold=h.mat(0xe3b653,'metal');
  const slate=h.mat(0x496f8c,'metal'),road=h.mat(0x565356,'concrete'),parcel=h.mat(0xd4bea0,'concrete'),curb=h.mat(0xf2d9ab,'concrete');
  const canvas=[h.mat(0x235f8a,'fabric'),h.mat(0xb63b2d,'fabric'),h.mat(0x278b7e,'fabric'),h.mat(0xffdb88,'fabric')];
  const visitorMap=h.tex('Detroit original standing visitors',2048,2048,(c,w,v)=>c.clearRect(0,0,w,v));
  visitorMap.wrapS=visitorMap.wrapT=1001;visitorMap.anisotropy=8;
  visitorMap.userData={asset:'assets/golden-finish/crowd-atlas.webp',file:'assets/golden-finish/crowd-atlas.webp',authored:false};
  if(typeof Image!=='undefined'){
    const image=new Image();image.onload=()=>{visitorMap.dispose?.();visitorMap.source=new visitorMap.source.constructor(image);visitorMap.needsUpdate=true;visitorMap.userData.authored=true;visitorMap.dispatchEvent({type:'iron-art-ready'});};
    image.src=new URL('./assets/golden-finish/crowd-atlas.webp',import.meta.url).href;
  }
  const visitors=new T.Lit({map:visitorMap,color:0xffffff,alphaTest:.42,side:T.double});visitors.color.multiplyScalar(1.12);
  const leaf=h.mat(0x4a8f43,'leaf'),flower=h.mat(0xd94d3c,'paint');
  return {walls:[tan,brick,gray],trim,windows,warm,warmSoft,roof,dark,copper,gold,slate,road,parcel,curb,canvas,visitors,leaf,flower};
}

function decoStreetBlock(h,g,m,spec){
  const {w,d,stories,variant=0,name,subtitle,index=0}=spec;
  const style=variant%3,wall=m.walls[style],trim=m.trim[style],cornice=m.trim[(style+1)%3];
  const groundFloor=4.5,floorHeight=3.35,upperFloors=stories-1,bodyHeight=groundFloor+upperFloors*floorHeight;
  const mass=h.group();g.add(mass);
  const y0=groundFloor;
  function masonryBox(w,hgt,d,x,y,z){
    const box=h.box(mass,w,hgt,d,x,y,z,wall),p=box.geometry.attributes.position,n=box.geometry.attributes.normal,uv=box.geometry.attributes.uv;
    const metresX=style===1?4.8:7.2,metresY=style===1?3.3:6.4;
    for(let i=0;i<uv.count;i++){
      const u=Math.abs(n.getX(i))>.5?p.getZ(i)/metresX:p.getX(i)/metresX;
      const v=Math.abs(n.getY(i))>.5?p.getZ(i)/metresY:p.getY(i)/metresY;
      uv.setXY(i,u,v);
    }
    uv.needsUpdate=true;return box;
  }
  // A textured masonry volume is layered with genuine mullions, projecting
  // window sills and structural pilasters. The street level is a continuous
  // retail arcade with separate commercial fronts and recessed brass doors.
  masonryBox(w,bodyHeight,d,0,bodyHeight*.5,0);
  h.box(mass,w+.56,.42,d+.56,0,.22,0,trim);
  h.box(mass,w+.56,.37,d+.56,0,groundFloor+.04,0,trim);
  h.box(mass,w+.69,.48,d+.69,0,bodyHeight-.15,0,cornice);
  h.box(mass,w+.21,.18,d+.21,0,bodyHeight+.16,0,m.roof);
  const face=(angle,span,edge,shopfront)=>{
    const f=h.group();mass.add(f);f.rotation.y=angle;f.position.set(Math.sin(angle)*edge,0,Math.cos(angle)*edge);
    const n=Math.max(3,Math.round(span/5.2)),bay=span/n;
    for(let i=0;i<=n;i++){
      const x=-span/2+bay*i;
      h.box(f,i===0||i===n?.67:.34,bodyHeight-.26,.25,x,bodyHeight*.5+.1,.14,trim).castShadow=false;
      if(i!==0&&i!==n&&variant%3===0)h.box(f,.13,bodyHeight-4.75,.13,x+.22,(bodyHeight+4.5)/2,.28,cornice).castShadow=false;
      h.box(f,.54,.34,.40,x,groundFloor-.05,.19,trim).castShadow=false;
    }
    for(let i=0;i<n;i++){
      const x=-span/2+bay*(i+.5),windowWidth=Math.min(3.5,bay-.87);
      if(shopfront){
        const show=(i+index)%4!==2;
        const openingWidth=bay-.85,windowY=1.93;
        h.box(f,openingWidth,3.15,.14,x,windowY,.107,m.dark).castShadow=false;
        if(show){
          h.face(f,openingWidth-.19,2.55,x,windowY+.11,.203,m.warm).castShadow=false;
          for(const col of [-.25,.25])h.box(f,.11,2.62,.13,x+col*openingWidth,windowY+.11,.27,m.gold).castShadow=false;
          h.box(f,openingWidth-.10,.09,.13,x,windowY+.66,.27,m.gold).castShadow=false;
          h.box(f,openingWidth-.05,.38,.27,x,.51,.18,m.slate).castShadow=false;
        }else{
          for(const side of [-1,1]){
            h.face(f,openingWidth*.42,2.66,x+side*openingWidth*.245,windowY+.07,.212,m.warm).castShadow=false;
            h.box(f,.077,2.75,.16,x+side*.105,windowY+.02,.25,m.gold).castShadow=false;
            h.box(f,.14,.12,.18,x+side*.20,1.48,.31,m.gold).castShadow=false;
          }
        }
        const windowCap=h.box(f,openingWidth+.14,.25,.59,x,3.76,.32,trim);windowCap.castShadow=false;
        if(show&&(i%3===1||variant%3===2)){
          for(let panel=0;panel<5;panel++){
            const awning=h.box(f,openingWidth/5+.02,.08, .98,x-openingWidth/2+(panel+.5)*openingWidth/5,3.39,.61,m.canvas[panel%2?3:variant%3]);awning.rotation.x=.28;awning.castShadow=false;
            h.box(f,openingWidth/5+.02,.19,.074,x-openingWidth/2+(panel+.5)*openingWidth/5,3.24,1.06,m.canvas[panel%2?3:variant%3]).castShadow=false;
          }
        }
      }else{
        const door=(i+index)%3===0;
        h.box(f,windowWidth,door?2.98:2.55,.16,x,door?1.66:2.03,.13,m.dark).castShadow=false;
        h.face(f,windowWidth-.20,door?2.73:2.30,x,door?1.66:2.03,.222,door?m.warm:m.windows).castShadow=false;
        h.box(f,.10,door?2.82:2.38,.12,x,door?1.66:2.03,.26,m.gold).castShadow=false;
      }
      for(let floor=0;floor<upperFloors;floor++){
        const y=y0+floor*floorHeight+floorHeight*.55,ht=2.20;
        h.box(f,windowWidth+.10,ht+.20,.11,x,y,.12,m.dark).castShadow=false;
        const glow=(i*3+floor*7+index)%5;
        h.face(f,windowWidth-.25,ht-.20,x,y,.196,glow===0?m.warm:glow<3?m.warmSoft:m.windows).castShadow=false;
        for(const mullion of [-1,1])h.box(f,.10,ht+.02,.12,x+mullion*windowWidth*.17,y,.24,trim).castShadow=false;
        h.box(f,windowWidth-.18,.10,.12,x,y+.10,.24,trim).castShadow=false;
        h.box(f,windowWidth+.29,.18,.38,x,y-ht/2-.09,.20,trim).castShadow=false;
        if((i+floor+variant)%4===0)h.box(f,windowWidth+.18,.19,.23,x,y+ht/2+.08,.16,cornice).castShadow=false;
      }
    }
    if(shopfront){
      const signWidth=Math.min(span*.87,Math.max(11,span-3));
      if(variant!==2){
        const side=h.group();f.add(side);side.position.set(-span*.34,10,2.4);side.rotation.y=Math.PI/2;
        h.box(side,4.75,4.5,.43,0,0,0,m.dark);
        for(let turn of [0,Math.PI]){
          const a=h.group();side.add(a);a.rotation.y=turn;
          h.sign(a,variant?'V8':'OIL',4.71,4.4,0,0,.23,{bg:variant?'#bf1810':'#10478f',fg:'#ffec75',trim:'#fff1b8',font:'Arial Black'});
        }
      }
      h.box(f,span-.18,.18,.18,0,groundFloor+.05,.34,m.gold).castShadow=false;
      h.sign(f,name,signWidth,3.29,0,groundFloor+1.65,.77,{bg:['#1b527e','#a23a27','#14675f'][variant%3],fg:'#fff2c8',trim:'#f2c565',sub:subtitle,font:'Arial Black'}).castShadow=false;
    }
  };
  face(0,w,d*.5,true);face(Math.PI,w,d*.5,false);face(Math.PI/2,d,w*.5,variant===2);face(-Math.PI/2,d,w*.5,true);
  // Hero silhouettes use distinct Art Deco crown and setback arrangements.
  if(variant%3===0){
    masonryBox(w*.48,1.72,d*.63,0,bodyHeight+.87,-d*.07);
    h.box(mass,w*.53,.24,d*.68,0,bodyHeight+1.78,-d*.07,trim);
    h.box(mass,w*.23,1.37,d*.42,0,bodyHeight+2.50,-d*.07,trim);
    for(const side of [-1,1])h.box(mass,.30,2.46,d*.22,side*w*.16,bodyHeight+1.35,d*.20,m.gold).castShadow=false;
  }else if(variant%3===1){
    masonryBox(w*.34,2.45,d*.31,w*.21,bodyHeight+1.23,d*.23);
    h.box(mass,w*.38,.30,d*.35,w*.21,bodyHeight+2.51,d*.23,trim);
    for(const side of [-1,1])h.box(mass,.29,2.48,.29,w*.21+side*w*.145,bodyHeight+1.27,d*.40,trim).castShadow=false;
    h.box(mass,w*.18,1.22,d*.15,w*.21,bodyHeight+3.20,d*.23,m.copper);
  }else{
    const stairWidth=w*.45;
    for(let i=0;i<3;i++){
      if(i%2)masonryBox(stairWidth-i*2.4,.78,d*.57-i*1.45,0,bodyHeight+.39+i*.78,0);
      else h.box(mass,stairWidth-i*2.4,.78,d*.57-i*1.45,0,bodyHeight+.39+i*.78,0,trim);
    }
    for(const side of [-1,1])h.box(mass,.40,2.5,d*.43,side*w*.19,bodyHeight+1.42,0,m.gold).castShadow=false;
  }
  for(const x of [-w*.24,w*.28]){
    h.box(mass,Math.min(w*.16,3.6),1.25,d*.16,x,bodyHeight+.82,-d*.19,m.roof);
    h.box(mass,Math.min(w*.17,3.85),.17,d*.18,x,bodyHeight+1.54,-d*.19,m.trim[style]);
    for(let i=0;i<3;i++)h.box(mass,.075,.61,d*.14,x-.48+i*.47,bodyHeight+.91,-d*.105,m.dark).castShadow=false;
  }
  // Human-scale street activity belongs to the front sidewalk, beside the
  // storefronts and outside the door openings. No changes to building sites.
  const frontage=h.group();g.add(frontage);
  for(const side of [-1,1]){
    const x=side*(w*.5-1.8),z=d*.5+1.46;
    h.box(frontage,.76,.48,.76,x,.24,z,m.curb).castShadow=false;
    h.ell(frontage,.39,.45,.38,x,.75,z,m.leaf,8).castShadow=false;
    for(let i=0;i<3;i++)h.ell(frontage,.11,.11,.11,x+(i-1)*.18,.99+(i%2)*.06,z+.13,m.flower,6).castShadow=false;
  }
  const seatX=(index%2?1:-1)*w*.27,seatZ=d*.5+1.70;
  h.box(frontage,1.58,.12,.45,seatX,.53,seatZ,m.dark).castShadow=false;
  h.box(frontage,1.58,.40,.075,seatX,.82,seatZ-.19,m.copper).castShadow=false;
  for(const dx of [-.60,.60])h.box(frontage,.13,.54,.35,seatX+dx,.27,seatZ,m.gold).castShadow=false;
  const bounds=[[168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]];
  for(let i=0;i<16;i++){
    const variant=(index*3+i)%4,[left,upper,right,lower]=bounds[variant],height=1.64+(i%2)*.16,scale=height/(lower-upper),width=(right-left+12)*scale;
    const x=(i-7.5)*w*.051,z=d*.5+2.32+(i%3)*.45;
    const person=h.face(frontage,width,(lower-upper+12)*scale,x,height*.5+.05,z,m.visitors,.10+(i%4-1)*.16);person.castShadow=false;person.receiveShadow=false;
    const uv=person.geometry.attributes.uv,u0=(variant*512+left-6)/2048,u1=(variant*512+right+6)/2048,v0=1-(3*512+lower+6)/2048,v1=1-(3*512+upper-6)/2048;
    for(let j=0;j<uv.count;j++)uv.setXY(j,u0+(u1-u0)*uv.getX(j),v0+(v1-v0)*uv.getY(j));uv.needsUpdate=true;
  }
  return bodyHeight+3.8;
}

export function buildMotorCityStreetBlock(T,t,spec={}){
  const h=createHelpers(T),m=streetMaterials(h);
  const item={x:0,z:0,w:30,d:22,stories:4,variant:0,name:'MOTOR CITY HARDWARE',subtitle:'TOOLS  •  HOUSEWARES',index:0,yaw:0,...spec};
  const g=h.group();g.name='Representative Motor City Art Deco street block';g.position.set(item.x,ground,item.z);g.rotation.y=item.yaw;t.group.add(g);
  const height=decoStreetBlock(h,g,m,item);
  if(spec.proofGround){
    const p=h.group();p.position.set(item.x,ground-.01,item.z);p.rotation.y=item.yaw;t.group.add(p);
    h.box(p,item.w+12,.12,item.d+12,0,.04,0,m.parcel).castShadow=false;
    h.box(p,item.w+20,.095,9,0,.034,item.d*.5+9,m.road).castShadow=false;
    h.box(p,item.w+12,.15,.24,0,.12,item.d*.5+4.4,m.curb).castShadow=false;
    for(const x of [-item.w*.43,item.w*.43]){
      h.cyl(p,.07,.13,4.0,x,2.0,item.d*.5+3.25,m.dark,8).castShadow=false;
      h.box(p,.75,.21,.32,x+.30,3.95,item.d*.5+3.25,m.dark).castShadow=false;
    }
  }
  return {group:g,height,dimensions:[item.w,height,item.d]};
}
function facade(h,g,m,w,d,ht,x,y,z){
  const T=h.T;h.box(g,w,ht,d,x,y+ht/2,z,m.body);
  for(const side of [-1,1])for(const axis of ['x','z']){
    const width=axis==='x'?d:w;
    // Remote façades require depth separation at Chase Cam distances; the
    // decorative window skins otherwise compete with the structural box.
    const mesh=h.face(g,width,ht,axis==='x'?x+side*(w/2+.44):x,y+ht/2,axis==='z'?z+side*(d/2+.44):z,m.wall,axis==='x'?side*Math.PI/2:side<0?Math.PI:0);
    const uv=mesh.geometry.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*Math.max(1,Math.round(width/7.4)),uv.getY(j)*Math.max(1,Math.round(ht/7.0)));uv.needsUpdate=true;
    for(const edge of [-1,1]){
      const px=axis==='x'?x+side*(w/2+.46):x+edge*(w/2-.36),pz=axis==='z'?z+side*(d/2+.46):z+edge*(d/2-.36);
      h.box(g,axis==='x'?.48:.72,ht,axis==='z'?.48:.72,px,y+ht/2,pz,m.trim);
    }
  }
  h.box(g,w+.5,.48,d+.5,x,y+ht-.11,z,m.trim);
  h.box(g,w+.12,.21,d+.12,x,y+ht+.19,z,m.roof);
}
function building(h,t,g,m,spec){
  const {x,z,w,d,h:height,style,index}=spec,a=h.group();a.position.set(x,ground,z);g.add(a);
  const podiumH=Math.min(14,height*.23);facade(h,a,m,w+2.8,d+2.8,podiumH,0,0,0);
  let top=podiumH;
  if(height<33){facade(h,a,m,w,d,height-podiumH,0,top,0);top=height;}
  else {
    for(const side of [-1,1])for(let q=-2;q<=2;q++){
       const u=q*w*.174;
       h.box(a,.86,height*.36,.76,u,podiumH+height*.18,side*(d*.5+.23),m.trim);
       h.box(a,.76,height*.36,.86,side*(w*.5+.23),podiumH+height*.18,q*d*.174,m.trim)
    }
    const mainH=height*(.36+.067*(index%5));facade(h,a,m,w,d,mainH,0,top,0);top+=mainH;
    const upperH=height-top-(index%3===0?height*.10:height*.065);facade(h,a,m,w*(.64+index%3*.11),d*.78,upperH,(index%3-1)*w*.083,top,0);top+=upperH;
    const crownH=Math.max(4,height-top);facade(h,a,m,w*(.38+.08*(index%4)),d*.54,crownH,0,top,0);top+=crownH;
    for(const side of [-1,1]){h.box(a,.7,crownH+3,d*.43,side*w*.23,top-crownH/2,z-z,m.trim);}
    if(index%5===1&&height>48){
       const glow=new h.T.Basic({color:0xffd395});
       for(let i=0;i<4;i++){
         const wd=w*(.34-i*.057);
         h.cyl(a,wd*.49,wd*.52,2.8,0,top+1.4,0,m.body,12);
         h.cyl(a,wd*.51,wd*.51,.48,0,top+2.8,0,glow,12);top+=3
       }
       h.cyl(a,.12,2.1,8,0,top+4,0,m.trim,10);top+=8
    }
    if(index%5===2&&height>59){
       for(let level=0;level<4;level++){
         const w1=w*(.36-level*.064);
         h.box(a,w1,3,w1,0,top+1.5,0,m.body);
         h.box(a,w1+.6,.44,w1+.6,0,top+3,0,m.trim);top+=3
       }
       h.cyl(a,.15,1.3,17,0,top+8.5,0,m.trim,10);top+=17
    }
    if(index%4===0){h.cyl(a,.18,.57,7.4,0,top+3.7,0,m.trim,8);top+=7.4;}
  }
  for(let k=0;k<2;k++){
    const px=-w*.18+k*w*.29;h.box(a,w*.17,2,d*.17,px,height+1,0,m.roof);h.box(a,w*.18,.20,d*.18,px,height+2.15,0,m.trim);
  }
  const f=[[x-(w+2.8)/2,z-(d+2.8)/2],[x+(w+2.8)/2,z-(d+2.8)/2],[x+(w+2.8)/2,z+(d+2.8)/2],[x-(w+2.8)/2,z+(d+2.8)/2]];
  t.motorMainObjects.push({id:`detroit-building-${index}`,name:`Detroit ${palette[style].style} ${height>55?'Art Deco tower':'city block'}`,zone:'skyline',kind:'urban-building',position:[x,ground,z],dimensions:[w,top,d],footprint:f});
}
function street(h,t,g,x,z,w,d,mat){
  const a=h.face(g,w,d,x,ground+.035,z,mat);a.rotation.x=-Math.PI/2;a.castShadow=false;
  const length=Math.max(w,d),width=Math.min(w,d);
  if(length>=30&&width>=8){
    const yellow=h.mat(0xe5b94f,'paint');
    for(let k=-length/2+7;k<length/2-6;k+=12){
      const mark=h.face(g,w>d?4.3:.17,w>d?.17:4.3,x+(w>d?k:0),ground+.052,z+(w>d?0:k),yellow);mark.rotation.x=-Math.PI/2;mark.castShadow=false;
    }
  }
  t.motorMainObjects.push({id:`skyline-street-${x}-${z}`,name:'Detroit street grid',zone:'skyline',kind:'access-road',polyline:w>d?[[x-w/2,z],[x+w/2,z]]:[[x,z-d/2],[x,z+d/2]],width:Math.min(w,d)});
}
function cityParcel(h,g,x,z,w,d,material){
  const surface=h.face(g,w,d,x,ground+.012,z,material);surface.rotation.x=-Math.PI/2;surface.castShadow=false;
}
function batch(T,g){
  g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),groups=new Map();
  g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.material.transparent||Object.keys(o.geometry.attributes).some(k=>!['position','normal','uv'].includes(k)))return;
    const k=[o.material.uuid,Object.keys(o.geometry.attributes).sort().join(','),o.castShadow].join('|');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);});
  let saved=0;
  for(const items of groups.values()){
    if(items.length<2)continue;const first=items[0],attrs=Object.keys(first.geometry.attributes),N=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0),arrays={};
    for(const a of attrs)arrays[a]=new Float32Array(N*first.geometry.attributes[a].itemSize);
    let offset=0;const idx=[];
    for(const o of items){const geo=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),n=geo.attributes.position.count;
      for(const a of attrs)arrays[a].set(geo.attributes[a].array,offset*geo.attributes[a].itemSize);
      if(geo.index)for(const p of geo.index.array)idx.push(p+offset);else for(let p=0;p<n;p++)idx.push(p+offset);
      offset+=n;geo.dispose();o.parent.remove(o);o.geometry.dispose();}
    const geo=new T.Geometry();for(const a of attrs)geo.setAttribute(a,new T.Attribute(arrays[a],first.geometry.attributes[a].itemSize));geo.setIndex(idx);geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,first.material);mesh.castShadow=first.castShadow;mesh.receiveShadow=true;mesh.name='Motor City skyline block batch';g.add(mesh);saved+=items.length-1;
  }
  return saved;
}
function actualFootprint(T,group){
  group.updateMatrixWorld(true);const points=[],v=new T.Vec();
  group.traverse(o=>{
    if(!o.isMesh)return;
    const box=o.geometry.boundingBox??(o.geometry.computeBoundingBox(),o.geometry.boundingBox);
    for(const x of [box.min.x,box.max.x])for(const z of [box.min.z,box.max.z])for(const y of [box.min.y,box.max.y]){
      v.set(x,y,z).applyMatrix4(o.matrixWorld);points.push([v.x,v.z]);
    }
  });
  const ordered=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  function edge(list){const result=[];for(const p of list){while(result.length>1&&cross(result.at(-2),result.at(-1),p)<=1e-8)result.pop();result.push(p);}return result;}
  return [...edge(ordered).slice(0,-1),...edge(ordered.slice().reverse()).slice(0,-1)];
}
function distanceToTrack(t,polygon){
  let best=Infinity;
  for(const r of t.samples)for(let i=0;i<polygon.length;i++){
    const a=polygon[i],b=polygon[(i+1)%polygon.length],dx=b[0]-a[0],dz=b[1]-a[1];
    const q=Math.max(0,Math.min(1,((r.pos.x-a[0])*dx+(r.pos.z-a[1])*dz)/(dx*dx+dz*dz||1)));
    best=Math.min(best,Math.hypot(r.pos.x-a[0]-q*dx,r.pos.z-a[1]-q*dz));
  }
  return best;
}
function borderTree(h,g,m,x,z,seed){
  const r=h.rng(seed),a=h.group();a.position.set(x,ground,z);g.add(a);
  const bark=h.mat(0x835d39,'bark'),leaf=[0x6c9c45,0xa5b84f,0x4f873b].map(q=>h.mat(q,'leaf'));
  h.box(a,1.75,.12,1.75,0,.06,0,m.curb).castShadow=false;
  h.box(a,1.38,.08,1.38,0,.14,0,h.mat(0x786a57,'concrete')).castShadow=false;
  const height=6.5+r()*1.8,spread=1.84+r()*.55;
  h.cyl(a,.13,.24,height*.72,0,height*.36,0,bark,8);
  for(let i=0;i<5;i++){
    const angle=2*Math.PI*i/5+r()*.7,reach=spread*(.7+r()*.35),p=[Math.cos(angle)*reach,height*(.81+r()*.15),Math.sin(angle)*reach];
    h.beam(a,[0,height*.38,0],p,.068,bark,6);
    h.ell(a,spread*.69,spread*.66,spread*.78,p[0],p[1],p[2],leaf[(i+seed)%leaf.length],10);
  }
  h.ell(a,spread*.78,spread*.76,spread*.76,0,height,0,leaf[seed%3],11);
}
function backdropBuilding(T,h,t,g,mat,spec){
  const before=t.motorMainObjects.length;
  building(h,t,g,mat,spec);
  const o=t.motorMainObjects[before],group=g.children.at(-1);
  o.footprint=actualFootprint(T,group);o.nearestRoadCenter=distanceToTrack(t,o.footprint);o.wallGap=o.nearestRoadCenter-t.wallOffset-.68;
  o.site=spec.site;o.name=spec.site+' • '+o.name;
  group.traverse(o=>{if(o.isMesh)o.castShadow=false;});
}
export function buildMotorCitySkyline(T,t){
  const h=createHelpers(T),mat=palette.map((s,i)=>facadeMaterial(h,s,i)),m=streetMaterials(h),r=h.rng(3961);
  const root=h.group();root.name='Connected Detroit urban districts';t.group.add(root);
  const surfaces=h.group();surfaces.name='Detroit district street-grid surfaces';root.add(surfaces);
  const trees=h.group();trees.name='Detroit public sidewalks and street trees';root.add(trees);
  let serial=0,saved=0,nearCount=0,treeCount=0;const nearRecords=[],districts=[];
  const road=(x,z,w,d)=>street(h,t,surfaces,x,z,w,d,m.road);
  const pad=(x,z,w,d)=>cityParcel(h,surfaces,x,z,w,d,m.parcel);
  function near(spec){
    const group=h.group();group.name=spec.name;group.position.set(spec.x,ground,spec.z);group.rotation.y=spec.yaw??0;root.add(group);
    const index=serial++,height=decoStreetBlock(h,group,m,{...spec,index});
    const polygon=actualFootprint(T,group),nearestRoadCenter=distanceToTrack(t,polygon),wallGap=nearestRoadCenter-t.wallOffset-.68;
    if(wallGap<2)throw Error('Motor City building wall clearance '+spec.name+': '+wallGap);
    const extents=[Math.max(...polygon.map(p=>p[0]))-Math.min(...polygon.map(p=>p[0])),height,Math.max(...polygon.map(p=>p[1]))-Math.min(...polygon.map(p=>p[1]))];
    const record={id:'detroit-near-'+index,name:spec.name,site:spec.site,zone:'skyline',kind:'urban-building',position:[spec.x,ground,spec.z],yaw:spec.yaw??0,dimensions:extents,footprint:polygon,nearestRoadCenter,wallGap,storyCount:spec.stories,model:'Modeled Art Deco storefront, glazing and upper masonry'};
    t.motorMainObjects.push(record);nearRecords.push(record);nearCount++;
    saved+=batch(T,group);
  }
  function background(spec,group){const style=spec.style??Math.floor(r()*mat.length);backdropBuilding(T,h,t,group,mat[style],{...spec,style,index:serial++});}

  for(const [x,z,yaw,w,d,stories,name,variant] of [
  [-51,-82,Math.PI/2,24,18,4,'MOTOR CITY AUTO',1],
  [108,269,-2.18,32,21,5,'RACEWAY GRILL',0],
  [128,236,-1.93,28,18,4,'METRO BRAKES',1],
  [68,305,-2.52,19,17,3,'DRIVE IN',2]
 ].slice(0,3)){
   pad(x,z,30,38);
   near({x,z,yaw,w,d,stories,name,variant,subtitle:'DETROIT  •  EST 1948',site:'Motor Row'});
 }
 // Join the existing factory rear access road to compact city streets.
  for(const side of [-1,1])road(-447,side*365.5,10,211);
  for(let row=0;row<3;row++){
    const x=[-497,-569,-641][row],district=h.group();root.add(district);district.name='Detroit industrial district '+(row+1);
    pad(x,0,row===0?60:62,884);
    for(let i=0;i<10;i++){
      const z=-394+i*87.5+(r()-.5)*3,w=42+r()*7,d=49+r()*15;
      let height=31+row*16+r()*30+((i+row*2)%4===0?21:0);if(row>0&&[2,5,7].includes(i))height+=20+15*r();
      background({x,z,w,d,h:height,site:'Factory quarter row '+(row+1),style:(i+row)%mat.length},district);
    }
    road(x-36,0,10,942);
    for(const z of [-438,-262,-87,88,263,438])road(x,z,row===0?60:72,9);
    saved+=batch(T,district);districts.push('Factory rear street '+(row+1));
  }
  // Connect beyond both ends of the occupied rear shift parking rather than
  // extending cross streets through the parked employee cars.
  road(-490,-262,86,9);road(-490,263,86,9);

  // Close roadside architecture preserves the sponsor corridors x=-175/-159.
  const cornerNames=[['WOODWARD MOTOR WORKS','DETROIT ELECTRIC','MOTOR CITY HARDWARE','RIVERFRONT RADIO'],['JEFFERSON PHARMACY','MOTOR MILE MARKET','AUTO CLUB HOTEL','CITY PARTS EXCHANGE']];
  const close=[{x:-225,z:350,w:31,d:22,stories:4,variant:1},{x:-96,z:379,w:30,d:17,stories:5,variant:0},{x:-24,z:362,w:32,d:23,stories:3,variant:2},{x:41,z:344,w:34,d:26,stories:4,variant:0}];
  close.push({x:-62,z:380,w:27,d:19,stories:3,variant:1},{x:9,z:356,w:25,d:18,stories:5,variant:0},{x:80,z:306,w:27,d:23,stories:4,variant:1},{x:-194,z:366,w:23,d:19,stories:6,variant:2});
  const arterialAt=x=>x<-238?381+(x+238)*111/68:x<-82?381+(x+238)*20/156:x<81?401-(x+82)*25/163:376-(x-81)*73/38;
  for(const [sideIndex,side] of [-1,1].entries()){
    for(const [i,a] of close.entries()){
      const {x,z,w,d}=a,Z=side*z,name=cornerNames[sideIndex][i]||['MILLER TIRE','CITY DELI','PISTON WORKS','DETROIT PRESS'][i-4];
      near({...a,stories:a.stories+2+(i%2),z:Z,name,subtitle:['FACTORY SERVICE','SALES & REPAIRS','HARDWARE • SUPPLY','AUTOMOTIVE • RADIO'][i%4],site:side<0?'East bend inner avenue':'West bend inner avenue',yaw:side<0?0:Math.PI});
      pad(x,Z,w+5,d+5);
      const start=z+d/2+1.7,end=arterialAt(x)-5.9;
      if(end>start+1)road(x,side*(start+end)/2,5.0,end-start);
      const treeX=x+(i===0?-1:1)*(w*.5+1.1),treeZ=side*(z+d*.24);
      borderTree(h,trees,m,treeX,treeZ,580+i+sideIndex*17);treeCount++;
    }
    districts.push(side<0?'East bend inner avenue':'West bend inner avenue');
    // The six existing themed corner shops at z=±416 keep their access.
    const names=side<0?['HIGHLAND TOOL EXCHANGE','RIVER CITY APPLIANCE','HOLLAND TOOL CO.','CITY HARDWARE','WOODWARD HOTEL','MOTOR INN','DETROIT NEWS']:['LAKE CITY MOTORS','MIDTOWN SUPPLY','GREAT LAKES ELECTRIC','CITY TIRE EXCHANGE','JEFFERSON OFFICE','RACE DAY MERCHANTS','METRO PHOTO'];
    for(let i=0;i<7;i++){
      const x=-246+i*54,w=39+(i%3)*3,d=32+(i%3)*2,z=side*447,stories=[8,6,9,5,8,7,6][i],variant=(i+sideIndex)%3;
      near({x,z,w,d,stories,variant,name:names[i],subtitle:['SERVICE CENTER','DOWNTOWN RETAIL','OFFICES & WORKSHOPS'][i%3],site:side<0?'East bend retail city':'West bend retail city',yaw:side<0?0:Math.PI});
      pad(x,z,w+7,d+4);
      if(i%2===0){borderTree(h,trees,m,x+w*.5+1.5,side*(447-d*.5-1.5),764+i+sideIndex*19);treeCount++;}
    }
    // Unbroken cross avenues tie both city grids to the factory district.
    road(-143,side*470,608,10);road(-143,side*532,608,10);
    for(const x of [-447,-327,-273,-219,-165,-111,-57,-3,51,105,159])road(x,side*(x===-447?506:482),8,x===-447?72:100);
    const district=h.group();root.add(district);district.name='Detroit secondary blocks '+side;
    pad(-111,side*502,546,43);
    for(let i=0;i<10;i++){
      const x=-354+i*54,w=35+(i%3)*3,d=34+(i%2)*5,height=[38,103,44,73,129,59,35,113,51,82][i]+7*r();
      background({x,z:side*502,w,d,h:height,site:side<0?'East secondary city':'West secondary city',style:(i+sideIndex)%mat.length},district);
    }
    for(let n=0;n<4;n++){
 const x=-331-32*n;
 near({x,z:side*413,w:29,d:36,stories:11+(n*3)%7,variant:n%3,name:['RIVER PRESS','CITY FOUNDRY','WOODWARD','PACKARD ROW'][n],subtitle:'INDUSTRIAL DISTRICT',site:'Station retail',yaw:side<0?0:Math.PI});
 pad(x,side*413,31,41)
}
saved+=batch(T,district);districts.push(side<0?'East bend connected city grid':'West bend connected city grid');
  }

  // Streetwall beyond the existing x=189.5..228.5 employee parking lots.
  const frontNames=['MERCURY ELECTRIC','METRO EXPRESS','RACEWAY INSURANCE','MOTOR CITY HOTEL','CITY CAMERA SHOP','MOTOR CLUB OFFICES','WOODWARD DINER','AMERICAN AUTO RADIO'];
  for(let i=0;i<8;i++){
    const z=-271+i*77,w=39+(i%3)*5,d=30+(i%2)*2,x=253;
    near({x,z,w,d,stories:3+i%3,variant:(i+1)%3,name:frontNames[i],subtitle:['DOWNTOWN RETAIL','MOTOR CITY SERVICES','OFFICES • GUEST ROOMS'][i%3],site:'Grandstand urban commercial district',yaw:-Math.PI/2});
    pad(x,z,d+5,w+6);
    if(i%2===0){borderTree(h,trees,m,x-d*.5-1.4,z+w*.5+1.1,1272+i);treeCount++;}
    if(i<7)road(253.5,z+38.5,47,8);
  }
  road(277,0,10,702);road(352,0,10,702);
  const frontBackground=h.group();root.add(frontBackground);frontBackground.name='Outer Motor City skyline district';
  pad(316,0,62,662);
  for(let i=0;i<10;i++){
    const z=-304+i*67.5;
    background({x:316,z,w:46+(i%3)*3,d:45+(i%2)*4,h:31+r()*30+(i%4===1?20:0),site:'Grandstand midtown towers',style:i%mat.length},frontBackground);
    if(i<9)road(314.5,z+33.75,75,8);
  }
  saved+=batch(T,frontBackground);saved+=batch(T,surfaces);saved+=batch(T,trees);
  districts.push('Grandstand connected urban commercial district');
  t.motorSkyline={buildings:serial,nearBuildings:nearCount,nearRecords,drawsSaved:saved,streetTrees:treeCount,districts,minimumNearWallGap:Math.min(...nearRecords.map(q=>q.wallGap)),style:'Compact connected Detroit roads, detailed three-to-five story Art Deco storefronts, brick and limestone, stepped midtown towers'};
}
