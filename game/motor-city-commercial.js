// Motor City Mile race-day commerce and two connected Art Deco grandstands.
// All dimensions are in metres and only the existing Motor City route is read.
import {createHelpers} from './moonshine-assets/helper.mjs';

const sites = [
  [.055,-1,33.0,24, 90,'motor-town-v8-museum',0x143655],
  [.185, 1,36.0,28, 92,'powerhouse-batteries',0x174b71],
  [.280, 1,36.0,27, 91,'summit-ridge-tires',0x393a3f],
  [.397,-1,34.0,27,104,'jefferson-tool-and-die',0x40536a],
  [.449, 1,29.5,24, 96,'skyline-loop-rail',0x194263],
  [.545, 1,29.5,24, 94,'american-forge',0x654032],
  [.632,-1,34.0,27, 89,'boltway-tools',0x9a7836],
  [.728, 1,36.0,28, 95,'yellow-dog-salvage',0x645739],
  [.817, 1,36.0,27, 99,'wax-n-dash',0x346080],
  [.915,-1,34.0,28, 92,'rocket-burger',0x934331]
];

function originalMap(h, name, file, width, height, transparent=false){
  const map=h.tex(name,width,height,(c,w,hh)=>{
    c.clearRect(0,0,w,hh);
    if(!transparent){c.fillStyle='#382a22';c.fillRect(0,0,w,hh);c.fillStyle='#fff4e0';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText('Artwork loading',w/2,hh/2);}
  });
  map.wrapS=map.wrapT=1001;
  map.anisotropy=8;
  map.userData={authored:false,file,asset:file};
  if(typeof Image!=='undefined'){
    const image=new Image();
    image.onload=()=>{
      if(image.naturalWidth!==width||image.naturalHeight!==height){console.error('Motor City artwork resolution mismatch: '+file);return;}
      map.dispose?.();map.source=new map.source.constructor(image);map.needsUpdate=true;
      map.userData.authored=true;map.dispatchEvent({type:'iron-art-ready'});
    };
    image.onerror=()=>console.error('Motor City artwork failed to load: '+file);
    image.src=new URL('./'+file,import.meta.url).href;
  }
  return map;
}

function horizontal(T, vector){return new T.Vec(vector.x,0,vector.z).normalize();}

function verge(T,t,s,lateral){
  const r=t.sampleAt(s),side=horizontal(T,r.right);
  const p=r.pos.clone().addScaledVector(side,lateral);
  p.y=t.groundAt?.(p.x,p.z)??r.pos.y-.4;
  return p;
}

function footprint(t,center,u,n,width,depth){
  let nearest=Infinity,maxStep=0;
  for(let i=0;i<t.samples.length;i++){
    const p=t.samples[i].pos,q=t.samples[(i+1)%t.samples.length].pos;
    const dx=p.x-center.x,dz=p.z-center.z;
    nearest=Math.min(nearest,Math.hypot(Math.max(0,Math.abs(dx*u.x+dz*u.z)-width/2),Math.max(0,Math.abs(dx*n.x+dz*n.z)-depth/2)));
    maxStep=Math.max(maxStep,Math.hypot(q.x-p.x,q.z-p.z));
  }
  return nearest-maxStep*.5-t.wallOffset;
}

// Merge only the stationary local meshes sharing material and shadow state.
// Each board/stand keeps its own world-space culling volume and original art.
function mergeStationary(T,group){
  const materials=new Map();
  for(const obj of group.children){
    if(!obj.isMesh||Array.isArray(obj.material)||obj.material.transparent||!obj.geometry.attributes.normal||!obj.geometry.attributes.uv)continue;
    if(!materials.has(obj.material))materials.set(obj.material,new Map());
    const key=`${obj.castShadow}/${obj.receiveShadow}`;
    const sets=materials.get(obj.material);
    if(!sets.has(key))sets.set(key,[]);
    sets.get(key).push(obj);
  }
  for(const [material,sets] of materials)for(const objects of sets.values()){
    if(objects.length<2)continue;
    const position=[],normal=[],uv=[],index=[];
    for(const obj of objects){
      obj.updateMatrix();const geometry=obj.geometry.clone().applyMatrix4(obj.matrix);
      const offset=position.length/3;
      for(const value of geometry.attributes.position.array)position.push(value);
      for(const value of geometry.attributes.normal.array)normal.push(value);
      for(const value of geometry.attributes.uv.array)uv.push(value);
      if(geometry.index)for(const value of geometry.index.array)index.push(offset+value);
      else for(let i=0;i<geometry.attributes.position.count;i++)index.push(offset+i);
      geometry.dispose();group.remove(obj);
    }
    const geometry=new T.Geometry();
    geometry.setAttribute('position',new T.Attribute(position,3));geometry.setAttribute('normal',new T.Attribute(normal,3));geometry.setAttribute('uv',new T.Attribute(uv,2));geometry.setIndex(index);
    const merged=new T.Mesh(geometry,material);merged.name='Batched commercial structure';merged.castShadow=objects[0].castShadow;merged.receiveShadow=objects[0].receiveShadow;
    group.add(merged);
  }
}

function batch(T){
  const pos=[],uv=[],index=[];
  return {
    quad(a,b,c,d,coords=[[0,0],[0,1],[1,1],[1,0]]){
      const k=pos.length/3;for(const p of [a,b,c,d])pos.push(p.x,p.y,p.z);uv.push(...coords.flat());index.push(k,k+1,k+2,k,k+2,k+3);
    },
    add(t,name,material,cast=false){
      if(!pos.length)return;
      const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(pos,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,material);mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true;t.group.add(mesh);return mesh;
    }
  };
}

function billboards(T,t,h){
  const inventory=[];
  const galvanized=h.mat(0x71818c,'metal'),dark=h.mat(0x263b45,'metal'),concrete=h.mat(0xb1a99a,'concrete');
  for(const [fraction,side,plannedOffset,width,lookback,stem,tint] of sites){
    const s=fraction*t.totalLength,height=width*3/8,target=t.sampleAt(s-lookback).pos;
    let offset=plannedOffset,center,normal,axis,clearance;
    do{
      center=verge(T,t,s,side*offset);
      normal=horizontal(T,target.clone().sub(center));axis=new T.Vec(normal.z,0,-normal.x);
      clearance=footprint(t,center,axis,normal,width+1.2,4);
      if(clearance>=2)break;
      offset+=.5;
    }while(offset<plannedOffset+5);
    if(clearance<2)throw Error('Motor City board clearance: '+stem+' '+clearance);
    const g=h.group(),yaw=Math.atan2(normal.x,normal.z);
    g.name='Motor City billboard: '+stem;g.position.set(center.x,0,center.z);g.rotation.y=yaw;t.group.add(g);
    const ground=(x,z)=>{const p=center.clone().addScaledVector(axis,x).addScaledVector(normal,z);return t.groundAt?.(p.x,p.z)??center.y;};
    const baseY=Math.max(ground(-width*.32,-.65),ground(width*.32,-.65),t.sampleAt(s).pos.y)+4.7;
    const frame=h.mat(tint,'metal'),mid=baseY+height/2;
    // Riveted I-section trestles, rear steel lattice, maintenance catwalk and
    // boxed enamel frame keep the illustrated boards recognizably mid-century.
    for(const x of [-width*.33,width*.33]){
      const y=ground(x,-.65),postHeight=baseY-y+.2;
      h.box(g,1.35,.43,1.35,x,y+.15,-.65,concrete).castShadow=false;
      h.box(g,.48,postHeight,.37,x,y+postHeight/2,-.65,galvanized).castShadow=false;
      for(const z of [-.89,-.41])h.box(g,.89,postHeight,.16,x,y+postHeight/2,z,galvanized).castShadow=false;
      h.beam(g,[x,y+.58,-.65],[x*.35,baseY-.26,-.65],.12,dark,6).castShadow=false;
      h.beam(g,[x,y+.6,-.65],[x,baseY-.2,-2.15],.12,galvanized,6).castShadow=false;
    }
    h.box(g,width+.45,height+.48,.47,0,mid,-.13,dark).castShadow=false;
    for(const y of [baseY-.24,baseY+height+.24])h.box(g,width+.94,.44,.65,0,y,.12,frame).castShadow=false;
    for(const x of [-width/2-.25,width/2+.25])h.box(g,.43,height+.6,.65,x,mid,.12,frame).castShadow=false;
    for(const y of [baseY+height*.25,baseY+height*.73])h.box(g,width+.22,.18,.24,0,y,-.48,galvanized).castShadow=false;
    h.box(g,width+.1,.16,.93,0,baseY-.49,-.44,galvanized).castShadow=false;
    for(const x of [-width*.33,0,width*.33]){
      h.beam(g,[x,baseY+height+.18,0],[x,baseY+height+.62,1.0],.09,galvanized,6).castShadow=false;
      h.box(g,.71,.23,.54,x,baseY+height+.65,.99,dark).castShadow=false;
    }
    const asset='assets/sponsors/'+stem+'.webp',map=originalMap(h,'motor-city-commercial-'+stem,asset,1024,384);
    const face=h.face(g,width,height,0,mid,.20,new T.Basic({map}));
    face.name='Motor City sponsor face '+stem;face.castShadow=false;face.receiveShadow=false;
    face.userData={motorCommercial:true,station:s,asset,side,offset};
    mergeStationary(T,g);
    const outline=[[-width/2-.6,-2.2],[width/2+.6,-2.2],[width/2+.6,1.3],[-width/2-.6,1.3]].map(([x,z])=>[center.x+axis.x*x+normal.x*z,center.z+axis.z*x+normal.z*z]);
    inventory.push({stem,station:s,fraction,side,offset,plannedOffset,lookback,faceWidth:width,faceHeight:height,clearance,asset,yaw,footprint:outline,center:[center.x,mid,center.z],map});
  }
  t.motorCommercialInventory=inventory;
}

function standMaterials(T,h){
  const deck=h.mat(0xd9bc93,'concrete',{side:T.double});
  const riser=h.mat(0xa7a3a0,'concrete',{side:T.double});
  const seatsBlue=h.mat(0x1964ba,'metal',{side:T.double});
  const seatsGold=h.mat(0xffc233,'paint',{side:T.double});
  const stair=h.mat(0xe8c58e,'concrete',{side:T.double});
  const steel=h.mat(0x215a95,'metal'),dark=h.mat(0x25364c,'metal');
  const cream=h.mat(0xffd9a1,'concrete'),blue=h.mat(0x154d9c,'metal'),gold=h.mat(0xffbf3a,'metal');
  const glass=h.mat(0xf2b452,'glass'),doors=h.mat(0x2d527d,'metal');
  const roofMap=h.tex('motor-city-stadium-standing-seam',512,128,(c,w,hh)=>{
    c.fillStyle='#2869aa';c.fillRect(0,0,w,hh);
    for(let x=0;x<w;x+=16){c.fillStyle='#193d79';c.fillRect(x,0,3,hh);c.fillStyle='#8db8de';c.fillRect(x+3,0,2,hh);}
    for(let x=0;x<w;x+=64){c.fillStyle='#c2bba655';c.fillRect(x+6,0,1,hh);}
  });
  const fasciaMap=h.tex('motor-city-mile-stadium-fascia',2048,128,(c,w,hh)=>{
    c.fillStyle='#154f9d';c.fillRect(0,0,w,hh);
    c.fillStyle='#ffc33d';c.fillRect(0,0,w,7);c.fillRect(0,hh-8,w,8);
    c.textAlign='center';c.textBaseline='middle';c.font='900 italic 78px Arial Black, sans-serif';
    c.fillStyle='#111f38';c.fillText('MOTOR CITY MILE',w/2+3,hh*.52+3,1300);
    c.fillStyle='#fff2d3';c.fillText('MOTOR CITY MILE',w/2,hh*.52,1300);
    for(const side of [1,-1])for(let i=0;i<3;i++){
      const x=side===1?149:1899,dy=i*14+37;
      c.fillStyle='#e8b54c';c.beginPath();c.moveTo(x-side*156,dy);c.lineTo(x+side*117,dy);c.lineTo(x+side*91,dy+10);c.lineTo(x-side*146,dy+10);c.fill();
    }
  });
  roofMap.wrapS=T.repeat;fasciaMap.wrapS=T.repeat;
  for(const m of [deck,riser,seatsBlue,stair])if(m.map)m.map.wrapS=m.map.wrapT=T.repeat;
  return {deck,riser,seatsBlue,seatsGold,stair,steel,dark,cream,blue,gold,glass,doors,
    roof:new T.Lit({map:roofMap,side:T.double}),
    fasciaFront:new T.Lit({map:fasciaMap}),fasciaBack:new T.Lit({map:fasciaMap,side:T.back}),
    blueFront:new T.Lit({color:0x1a3e68}),blueBack:new T.Lit({color:0x1a3e68,side:T.back})};
}

function worldFootprint(stationPoint,start,end,x0,x1){
  return [[start,x0],[end,x0],[end,x1],[start,x1]].map(([s,x])=>{const p=stationPoint(s,x,0);return [p.x,p.z];});
}

function grandstands(T,t,h){
  const locations=[{name:'West grandstand',start:-175,end:-12},{name:'East grandstand',start:12,end:92}];
  const front=21,step=2.0,rise=.85,rowCount=11,roofFront=19.6,roofBack=45.5,base=1.55,roofY=16.1;
  const m=standMaterials(T,h);
  const atlas=originalMap(h,'motor-city-crowd-atlas','assets/golden-finish/crowd-atlas.webp',2048,2048,true);
  const crowd=new T.Lit({map:atlas,color:0xffffff,alphaTest:.42,side:T.double});crowd.color.multiplyScalar(1.17);
  const inventory=[],facilities=[];
  const point=(s,x,y)=>{const p=verge(T,t,s,x);p.y=base+y;return p;};
  const ground=(s,x)=>verge(T,t,s,x);
  const record=(id,name,kind,station,center,polygon,dimensions)=>{
    t.motorMainObjects?.push({id,name,kind,station,position:center.toArray(),footprint:polygon,dimensions,zone:'start-finish'});
  };
  const portraitBounds=[[121,48,391,464],[144,48,367,464],[123,48,388,464],[114,48,397,464],[135,48,377,464],[109,48,403,464],[126,48,386,464],[118,48,393,464],[113,48,399,464],[136,48,376,464],[122,48,390,464],[127,48,385,464],[168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]];

  for(const [section,{name,start,end}] of locations.entries()){
    const deck=batch(T),risers=batch(T),blueSeats=batch(T),goldSeats=batch(T),stairs=batch(T),roof=batch(T),fascia=batch(T),rearFascia=batch(T),rear=batch(T),people=batch(T),walkway=batch(T);
    const spanLength=24,aisles=[];
    const countBays=Math.ceil((end-start)/spanLength),bayWidth=(end-start)/countBays;
    const spans=Array.from({length:countBays},(_,i)=>[start+i*bayWidth+1.5,start+(i+1)*bayWidth-1.5]);
    for(let i=1;i<countBays;i++)aisles.push(start+i*bayWidth);
    // Each strip is segmented along the immutable course rather than cutting
    // across the approved gentle approach curvature at the outermost ends.
    function ribbon(target,a,b,x0,y0,x1,y1,metres=7,reverse=false){
      const n=Math.max(1,Math.ceil((b-a)/6));
      for(let j=0;j<n;j++){
        const s=a+(b-a)*j/n,e=a+(b-a)*(j+1)/n,u0=(s-a)/metres*(reverse?-1:1),u1=(e-a)/metres*(reverse?-1:1);
        target.quad(point(s,x0,y0),point(s,x1,y1),point(e,x1,y1),point(e,x0,y0),[[u0,0],[u0,1],[u1,1],[u1,0]]);
      }
    }
    for(let row=0;row<rowCount;row++){
      const x=front+row*step,y=row*rise;
      ribbon(deck,start,end,x,y,x+step,y);
      ribbon(risers,start,end,x+step,y,x+step,y+rise);
      for(const [i,[a,b]] of spans.entries()){
        const seats=(i+Math.floor(row/3))%5===1?goldSeats:blueSeats;
        ribbon(seats,a,b,x+.78,y+.47,x+1.48,y+.47,3.5);
        ribbon(seats,a,b,x+1.48,y+.06,x+1.48,y+.47,3.5);
        ribbon(seats,a,b,x+1.48,y+.47,x+1.48,y+.98,3.5);
      }
      for(const s of aisles)for(let j=0;j<3;j++){
        const a=x+j*step/3,b=x+(j+1)*step/3,y1=y+(j+1)*rise/3;
        stairs.quad(point(s-1.1,a,y1),point(s-1.1,b,y1),point(s+1.1,b,y1),point(s+1.1,a,y1));
        risers.quad(point(s-1.1,a,y1-rise/3),point(s-1.1,a,y1),point(s+1.1,a,y1),point(s+1.1,a,y1-rise/3));
      }
    }
    ribbon(deck,start,end,front-1.1,-.015,front,-.015);
    ribbon(risers,start,end,front-1.1,-base,front-1.1,-.02);
    ribbon(roof,start-.7,end+.7,roofFront,roofY,roofBack,roofY+1.25,5);
    ribbon(fascia,start-.7,end+.7,roofFront,roofY-1.53,roofFront,roofY,59,true);
    ribbon(rearFascia,start-.7,end+.7,roofBack,roofY-.32,roofBack,roofY+1.25,59,false);
    ribbon(rear,start,end,45.05,-base,45.05,rowCount*rise+.5,6);
    // Public sidewalk connects each stadium section, tower and ticket pavilion.
    for(let s=start-1;s<end+1;s+=5){
      const e=Math.min(s+5,end+1),at=(s,x)=>{const p=ground(s,x);p.y+=.047;return p;};
      walkway.quad(at(s,45.6),at(s,59),at(e,59),at(e,45.6));
    }
    for(const s of aisles)for(let j=0;j<8;j++){
      const x=front-4.6+j*3.5/8,e=x+3.5/8,y=-base+base*(j+1)/8;
      stairs.quad(point(s-1.2,x,y),point(s-1.2,e,y),point(s+1.2,e,y),point(s+1.2,x,y));
      risers.quad(point(s-1.2,x,y-base/8),point(s-1.2,x,y),point(s+1.2,x,y),point(s+1.2,x,y-base/8));
    }
    deck.add(t,'Motor City '+name+' concrete seating platforms',m.deck,true);
    risers.add(t,'Motor City '+name+' structural concrete risers',m.riser);
    blueSeats.add(t,'Motor City '+name+' blue steel benches',m.seatsBlue);
    goldSeats.add(t,'Motor City '+name+' gold reserved seats',m.seatsGold);
    stairs.add(t,'Motor City '+name+' aisle and entry steps',m.stair);
    roof.add(t,'Motor City '+name+' metal canopy',m.roof,true);
    fascia.add(t,'Motor City '+name+' track-facing blue and gold raceway fascia',m.fasciaFront);
    fascia.add(t,'Motor City '+name+' solid inner face of front fascia',m.blueBack);
    rearFascia.add(t,'Motor City '+name+' street-facing blue and gold raceway fascia',m.fasciaBack);
    rearFascia.add(t,'Motor City '+name+' solid inner face of rear fascia',m.blueFront);
    rear.add(t,'Motor City '+name+' concrete concourse enclosure',m.cream);
    walkway.add(t,'Motor City '+name+' public concourse pavement',m.deck);
    const framing=h.group();framing.name='Motor City '+name+' steel roof and concrete supports';t.group.add(framing);
    const supports=Math.ceil((end-start)/12),flood=new T.Lit({color:0xffdc94,emissive:0x9c5021,emissiveIntensity:.7});
    for(let i=0;i<=supports;i++){
      const s=start+(end-start)*i/supports;
      const top=point(s,roofFront,roofY-.28),bottom=point(s,roofFront,0),back=point(s,roofBack,roofY+1.0),backFoot=ground(s,roofBack);
      if(i!==supports&&i!==0)h.beam(framing,bottom.toArray(),top.toArray(),.16,m.steel,6).castShadow=false;
      h.beam(framing,backFoot.toArray(),back.toArray(),.24,m.steel,8).castShadow=false;
      h.beam(framing,top.toArray(),back.toArray(),.19,m.steel,6).castShadow=false;
      h.beam(framing,point(s,roofFront+6,roofY-.15).toArray(),point(s,roofBack,roofY-1.23).toArray(),.12,m.steel,6).castShadow=false;
      h.beam(framing,point(s,roofFront+15,roofY+.50).toArray(),point(s,roofFront+6,roofY-1.0).toArray(),.11,m.steel,6).castShadow=false;
      const beam=point(s,roofFront+.38,roofY-.8);
      h.box(framing,.44,.44,2.1,beam.x,beam.y,beam.z,m.dark).castShadow=false;
      for(const z of [-.74,0,.74])h.box(framing,.06,.25,.55,beam.x-.24,beam.y,beam.z+z,flood).castShadow=false;
      // Concrete load-bearing transverse frames are grounded below the deck.
      for(const [x,y] of [[21.3,0],[31.5,4.2],[42.0,9.0]]){
        const p=point(s,x,y),b=ground(s,x),height=p.y-b.y;
        h.box(framing,.82,height+.15,.86,p.x,(p.y+b.y)/2-.075,p.z,m.cream).castShadow=false;
        if(x>22)h.beam(framing,point(s,x-7,-.05).toArray(),point(s,x,y-.2).toArray(),.16,m.steel,6).castShadow=false;
      }
      // Art Deco pilasters at the rear support the concession arcade.
      const p=point(s,45.28,4.7);
      h.box(framing,.57,10.35,1.05,p.x,p.y-1.0,p.z,m.cream).castShadow=false;
      h.box(framing,.61,.38,1.2,p.x,p.y+4.14,p.z,m.gold).castShadow=false;
    }
    for(let s=start;s<end;s+=6){
      const e=Math.min(s+6,end);
      for(const y of [.62,1.15])h.beam(framing,point(s,20,y).toArray(),point(e,20,y).toArray(),.046,m.steel,6).castShadow=false;
      h.beam(framing,point(s,20,0).toArray(),point(s,20,1.23).toArray(),.07,m.steel,6).castShadow=false;
      h.beam(framing,point(s,roofFront,roofY).toArray(),point(e,roofFront,roofY).toArray(),.16,m.steel,6).castShadow=false;
    }
    for(const s of aisles)for(const delta of [-1.08,1.08]){
      h.beam(framing,point(s+delta,front,1.05).toArray(),point(s+delta,front+rowCount*step,rowCount*rise+1.05).toArray(),.061,m.steel,6).castShadow=false;
      const p=ground(s+delta,front-4.6);p.y+=1.1;
      h.beam(framing,p.toArray(),point(s+delta,front-1.1,1.05).toArray(),.063,m.steel,6).castShadow=false;
    }
    // Recessed two-story rear windows and entrance doors, visible from the
    // outer public concourse and elevated review views.
    for(let s=start+3;s<end-2;s+=5.5){
      const window=point(s,45.13,5.85);
      h.box(framing,.14,2.5,3.9,window.x,window.y,window.z,m.glass).castShadow=false;
      for(const dz of [-1.3,0,1.3])h.box(framing,.17,2.54,.09,window.x+.07,window.y,window.z+dz,m.gold).castShadow=false;
      h.box(framing,.19,.12,4.05,window.x+.07,window.y-.03,window.z,m.gold).castShadow=false;
      const door=point(s,45.15,.5);
      h.box(framing,.16,3.1,3.45,door.x,door.y,door.z,m.doors).castShadow=false;
      h.box(framing,.20,2.0,2.9,door.x+.10,door.y+.37,door.z,m.glass).castShadow=false;
      h.box(framing,.24,2.95,.13,door.x+.12,door.y,door.z,m.gold).castShadow=false;
      h.box(framing,1.05,.35,4.0,door.x+.40,door.y+1.7,door.z,m.blue).castShadow=false;
    }
    mergeStationary(T,framing);
    // Original authored spectator atlas, seeded mixed figure heights and
    // seating bays separated by true access stairs; people face the track.
    const rand=h.rng(532787+section*353);let spectators=0;
    for(let row=0;row<rowCount;row++)for(const [a,b] of spans){
      for(let s=a+.38;s<b-.25;s+=.90){
        if(rand()<.11)continue;
        const standing=rand()<.066,variant=standing?12+Math.floor(rand()*4):Math.floor(rand()*12);
        const [left,upper,right,lower]=portraitBounds[variant],personHeight=standing?1.76:1.41,ratio=personHeight/(lower-upper);
        const half=(right-left+12)*ratio*.5,height=(lower-upper+12)*ratio;
        const p=point(s+(rand()-.5)*.09,front+row*step+1.0,row*rise+(standing?.03:.045));p.y-=6*ratio;
        const r=t.sampleAt(s),axis=horizontal(T,r.tangent).multiplyScalar(.74).addScaledVector(horizontal(T,r.right),-.67);
        const l=p.clone().addScaledVector(axis,-half),rr=p.clone().addScaledVector(axis,half),lt=l.clone(),rt=rr.clone();lt.y+=height;rt.y+=height;
        const col=variant%4,line=Math.floor(variant/4),u0=(col*512+left-6)/2048,u1=(col*512+right+6)/2048,v0=1-(line*512+lower+6)/2048,v1=1-(line*512+upper-6)/2048;
        people.quad(l,lt,rt,rr,[[u0,v0],[u0,v1],[u1,v1],[u1,v0]]);spectators++;
      }
    }
    people.add(t,'Motor City '+name+' packed race-day audience',crowd);
    const outline=worldFootprint(point,start,end,roofFront,roofBack),center=point((start+end)/2,(roofFront+roofBack)/2,0);
    const clearance=Math.min(...[start,end,(start+end)/2].map(s=>{
      const p=ground(s,front-4.6);
      return Math.min(...t.samples.map(q=>Math.hypot(p.x-q.pos.x,p.z-q.pos.z)))-t.wallOffset-.65;
    }));
    if(clearance<=0)throw Error('Motor City stand intrudes into racing corridor');
    const worldCorners=[[start,roofFront],[end,roofFront],[end,roofBack],[start,roofBack]].map(([s,x])=>ground(s,x).toArray());
    const stand={side:1,sideName:'outer',name,start,end,length:end-start,rows:rowCount,people:spectators,front,back:roofBack,access:front-4.6,standBase:base,clearance,footprint:outline,outline:worldCorners,corners:worldCorners};
    inventory.push(stand);
    record('motor-city-'+(section?'east':'west')+'-grandstand',name,'grandstand',(start+end)/2,center,outline,[roofBack-roofFront,roofY+base+1.25,end-start]);
    // Distinct race-day ticket and concessions at human scale, set behind the
    // stadium's covered concourse and connected to public exterior sidewalks.
    const booths=section?[[start+17,'race-souvenirs','RACE SOUVENIRS','FLAGS • CAPS • PROGRAMS'],[end-17,'motor-city-grill','MOTOR CITY GRILL','BURGERS • FRIES • SODA']]:[[start+22,'ticket-office','TICKETS','RACE DAY ADMISSION'],[(start+end)/2,'pit-stop-foods','PIT STOP FOODS','HOT DOGS • COFFEE'],[end-22,'race-programs','PROGRAMS','OFFICIAL RACE DAY']];
    for(const [station,id,title,sub] of booths){
      const center=ground(station,53.2),g=h.group();
      const r=t.sampleAt(station),normal=horizontal(T,r.right);g.position.copy(center);g.rotation.y=Math.atan2(normal.x,normal.z);g.name='Motor City '+id;t.group.add(g);
      const width=id.includes('food')||id.includes('grill')?10:7,depth=7;
      h.box(g,width+.32,.30,depth+.3,0,.14,0,m.cream);
      h.box(g,width,3.4,depth,0,1.85,0,m.cream);
      h.box(g,width+.58,.37,depth+.74,0,3.70,0,m.blue);
      h.box(g,width+.12,.18,depth+.18,0,3.98,0,m.gold);
      h.box(g,width*.65,1.28,.10,0,1.77,depth/2+.03,m.glass);
      h.box(g,width-.65,.19,.64,0,1.0,depth/2+.27,m.dark);
      for(const x of [-width*.34,0,width*.34])h.box(g,.13,1.39,.15,x,1.78,depth/2+.11,m.gold);
      h.box(g,width+.25,.20,1.37,0,2.52,depth/2+.63,m.blue);
      for(const x of [-width/2+.3,width/2-.3])h.beam(g,[x,2.55,depth/2],[x,2.28,depth/2+1.2],.07,m.steel,6);
      h.sign(g,title,width-.45,.76,0,3.28,depth/2+.12,{bg:'#173d65',fg:'#fff2cd',trim:'#e6bd6c',sub});
      mergeStationary(T,g);
      const footprint=worldFootprint(point,station-width/2,station+width/2,53.2-depth/2,53.2+depth/2+1.2);
      facilities.push({id,kind:id,side:1,station,center:center.toArray(),width,depth,footprint,clearance:53.2-depth/2-t.wallOffset});
      record('motor-city-'+id,title,'concession',station,center,footprint,[depth,4.1,width]);
    }
  }

  // Finish-line Art Deco clock/race-control tower is the shared entrance and
  // architectural joint tying both roofed audience sections into one venue.
  const tower=h.group(),towerCenter=ground(0,33.2);tower.position.copy(towerCenter);tower.rotation.y=-Math.PI/2;tower.name='Motor City Art Deco race control and timing tower';t.group.add(tower);
  const brick=h.mat(0xc3b59b,'stone'),cream=m.cream,blue=m.blue,gold=m.gold,glass=m.glass;
  h.box(tower,23.5,.42,22.6,0,.18,0,cream);
  h.box(tower,22.5,9.3,21.6,0,4.95,0,brick);
  h.box(tower,23.05,.55,22.1,0,9.62,0,cream);
  h.box(tower,14.2,10.2,15.6,0,14.95,0,cream);
  h.box(tower,15.1,.42,16.2,0,20.1,0,gold);
  h.box(tower,9.5,3.5,11.2,0,22.05,0,blue);
  h.box(tower,10.2,.40,11.8,0,23.96,0,gold);
  h.box(tower,5.7,1.65,7.0,0,24.9,0,cream);
  for(const side of [-1,1]){
    const z=side*7.84;
    for(const x of [-5.0,-2.5,0,2.5,5.0]){
      h.box(tower,1.30,7.6,.13,x,15.0,z,glass);
      h.box(tower,.25,8.2,.28,x-1.10,15.0,z+side*.08,gold);
      for(const y of [12.6,15.1,17.6])h.box(tower,1.3,.13,.20,x,y,z+side*.1,gold);
    }
    for(const x of [-8.0,-4.3,0,4.3,8.0]){
      h.box(tower,2.85,4.4,.21,x,3.15,side*10.91,m.doors);
      h.box(tower,2.45,2.9,.24,x,3.37,side*11.05,glass);
      h.box(tower,.17,4.1,.27,x,3.15,side*11.09,gold);
    }
    const marquee=h.group();tower.add(marquee);marquee.rotation.y=side>0?0:Math.PI;
    h.sign(marquee,'MOTOR CITY MILE',20.8,1.75,0,7.65,10.93,{bg:'#1a3e68',fg:'#fff1cc',trim:'#e2b761',sub:'RACE CONTROL  •  TIMING'});
    for(const x of [-10.2,10.2])h.box(tower,.75,8.75,.53,x,4.85,side*10.91,cream);
  }
  // Simple original clock face, dimensional rim and hands with fixed display.
  const clock=h.tex('motor-city-race-control-clock',256,256,(c,w,hh)=>{
    c.clearRect(0,0,w,hh);c.fillStyle='#f7e8be';c.beginPath();c.arc(128,128,120,0,2*Math.PI);c.fill();c.strokeStyle='#694721';c.lineWidth=7;c.stroke();
    c.strokeStyle='#223342';c.lineWidth=4;for(let n=0;n<12;n++){const a=n*Math.PI/6;c.beginPath();c.moveTo(128+97*Math.sin(a),128+97*Math.cos(a));c.lineTo(128+112*Math.sin(a),128+112*Math.cos(a));c.stroke();}
    c.lineCap='round';c.lineWidth=8;c.beginPath();c.moveTo(128,128);c.lineTo(88,78);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(128,128);c.lineTo(197,91);c.stroke();c.fillStyle='#b97d43';c.beginPath();c.arc(128,128,6,0,2*Math.PI);c.fill();
  });
  const clockMat=new T.Basic({map:clock,transparent:true,side:T.double,depthWrite:false});
  for(const side of [-1,1])h.face(tower,4.0,4.0,0,21.88,side*5.64,clockMat,side>0?0:Math.PI).castShadow=false;
  // Stepped corner fins and horizontal bridge links join the roof elevations.
  for(const x of [-6.9,6.9])for(const z of [-6.8,6.8]){
    h.box(tower,.46,11.5,.46,x,15.0,z,blue);
    h.box(tower,.29,12.3,.29,x*.93,15.5,z*.93,gold);
  }
  h.box(tower,22.9,.26,22.3,0,1.0,0,blue);
  mergeStationary(T,tower);
  const towerFootprint=worldFootprint(point,-12,12,21.9,44.5);
  record('motor-city-timing-tower','Motor City race control clock tower','timing-tower',0,towerCenter,towerFootprint,[22.6,25.7,23.5]);
  facilities.push({id:'motor-city-timing-tower',kind:'timing-tower',side:1,station:0,center:towerCenter.toArray(),width:23.5,depth:22.6,footprint:towerFootprint,clearance:21.9-t.wallOffset});
  t.motorGrandstand={start:-175,end:92,front,back:roofBack,rows:rowCount,atlas,people:inventory.reduce((sum,s)=>sum+s.people,0),standBase:base,stands:inventory,facilities};
  concourseActivity(T,t,h,m,crowd);
}

function concourseActivity(T,t,h,m,crowd){
  const random=h.rng(616417),people=batch(T),apron=batch(T);
  const structures=h.group();structures.name='Motor City race-day vendors, tables and flagpoles';t.group.add(structures);
  const standings=[[168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]];
  const activity={queuePeople:0,vendorPeople:0,tablePeople:0,frontFans:0,entrancePeople:0,vendors:[],tableGroups:[],flags:[]};
  const ground=(s,x)=>verge(T,t,s,x);
  const ticketGold=h.mat(0xffc342,'metal'),steel=m.steel,cream=m.cream,red=h.mat(0xda3020,'paint'),blue=m.blue;
  const umbrella=[new T.Lit({color:0xffc134,side:T.double}),new T.Lit({color:0x1665ae,side:T.double}),new T.Lit({color:0xe83822,side:T.double})];

  function person(s,x,heading,type){
    const p=ground(s,x),variant=Math.floor(random()*4),[left,upper,right,lower]=standings[variant];
    const height=1.57+random()*.30,ratio=height/(lower-upper),half=(right-left+12)*ratio*.5;
    p.y+=.055-6*ratio;
    const r=t.sampleAt(s),axis=horizontal(T,r.tangent).multiplyScalar(Math.cos(heading)).addScaledVector(horizontal(T,r.right),Math.sin(heading));
    const a=p.clone().addScaledVector(axis,-half),b=p.clone().addScaledVector(axis,half),aTop=a.clone(),bTop=b.clone();
    aTop.y+=(lower-upper+12)*ratio;bTop.y+=(lower-upper+12)*ratio;
    let u0=(variant*512+left-6)/2048,u1=(variant*512+right+6)/2048;
    if(random()<.45)[u0,u1]=[u1,u0];
    const v0=1-(3*512+lower+6)/2048,v1=1-(3*512+upper-6)/2048;
    people.quad(a,aTop,bTop,b,[[u0,v0],[u0,v1],[u1,v1],[u1,v0]]);activity[type]++;
  }
  function record(id,name,kind,s,x,w,d,height){
    const p=ground(s,x),footprint=worldFootprint((q,Y)=>ground(q,Y),s-w/2,s+w/2,x-d/2,x+d/2);
    const object={id,name,kind,zone:'start-finish',station:s,position:p.toArray(),footprint,dimensions:[d,height,w]};
    t.motorMainObjects?.push(object);return object;
  }
  // The outer public queue lines stay in the kiosk frontage, leaving a clear
  // continuous circulation band from x=63m to the visitor parking entrance.
  const activeFacilities=t.motorGrandstand.facilities.filter(q=>q.kind!=='timing-tower');
  for(const q of activeFacilities){
    for(let line=0;line<2;line++)for(let row=0;row<7;row++){
      if(row===6&&line===1&&random()<.4)continue;
      const s=q.station+(line?1.02:-1.02)+(row%2-.5)*.18+(random()-.5)*.19;
      // Packed queue extends along the counter's length, with a short turn
      // near its end rather than blocking the public outer sidewalk.
      const x=58.65+Math.min(row,4)*.81+(row>4?.4:0),tail=row>4?(row-4)*1.05*(line?1:-1):0;
      person(s+tail,x,-.73+(random()-.5)*.40,'queuePeople');
    }
    // Brass-colored queue rails and simple bollards delimit each waiting bay.
    for(const delta of [-2.05,2.05]){
      const a=ground(q.station+delta,58.36),b=ground(q.station+delta,62.35);
      for(const p of [a,b])h.cyl(structures,.052,.075,1.02,p.x,p.y+.51,p.z,ticketGold,7).castShadow=false;
      a.y+=.87;b.y+=.87;h.beam(structures,a.toArray(),b.toArray(),.031,steel,6).castShadow=false;
    }
  }

  const vendorPlans=[[-125,'PROGRAM STAND','RACE DAY SOUVENIRS',0],[-66,'MOTOR CITY SNACKS','PRETZELS • SODA',1],[51,'CHECKERED FLAG','HOT DOGS • COLD DRINKS',2]];
  for(const [i,[s,title,subtitle,palette]] of vendorPlans.entries()){
    const center=ground(s,53.1),g=h.group(),r=t.sampleAt(s),normal=horizontal(T,r.right);
    g.position.copy(center);g.rotation.y=Math.atan2(normal.x,normal.z);g.name='Motor City temporary vendor '+title;t.group.add(g);
    const width=5.5,depth=4.65;
    h.box(g,width-.42,.12,depth-.35,0,.085,0,m.stair).castShadow=false;
    h.box(g,width-.60,.97,.55,0,.68,depth/2-.50,m.cream).castShadow=false;
    h.box(g,width-.35,.14,.75,0,1.24,depth/2-.40,m.dark).castShadow=false;
    h.box(g,width-.60,1.65,.12,0,.91,-depth/2+.14,blue).castShadow=false;
    for(const x of [-width/2+.20,width/2-.20])for(const z of [-depth/2+.20,depth/2-.20]){
      h.box(g,.11,2.98,.11,x,1.51,z,steel).castShadow=false;
    }
    const stripe=(palette===1?red:blue),canopy=h.group();g.add(canopy);
    // Separate canvas roof panels in alternate colors, shaped over a
    // lightweight triangular roof frame, with a matching short valance.
    for(let j=0;j<7;j++){
      const x=-width/2+(j+.5)*width/7,roofMaterial=j%2?stripe:cream;
      for(const side of [-1,1]){
        const sheet=h.box(canopy,width/7+.025,.085,(depth/2)*1.09,x,3.12,side*depth/4,roofMaterial);
        sheet.rotation.x=side*.40;sheet.castShadow=false;
        h.box(g,width/7,.30,.12,x,2.83,side*depth/2,roofMaterial).castShadow=false;
      }
    }
    h.sign(g,title,width-.32,.65,0,2.48,depth/2+.07,{bg:palette===1?'#973728':'#1b426c',fg:'#fff1c9',trim:'#eac06d',sub:subtitle});
    h.box(g,1.0,.75,.60,width*.30,1.68,-.75,m.glass).castShadow=false;
    h.box(g,.83,.47,.52,-width*.22,1.48,.40,ticketGold).castShadow=false;
    mergeStationary(T,canopy);mergeStationary(T,g);
    activity.vendors.push(record('motor-city-pop-up-'+i,title,'vendor',s,53.1,width,depth,3.55));
    // The stall worker remains behind its counter while a small cluster of
    // visitors waits on the outward side.
    person(s,53.0,.8,'vendorPeople');
    for(let line=0;line<2;line++)for(let j=0;j<5;j++)person(s+(line?1.1:-1.1)+(random()-.5)*.28-j*.18,56.55+j*.79,-.68+(random()-.5)*.65,'vendorPeople');
  }

  const tablePlans=[[-140,48.3],[-107,48.5],[-78,48.3],[-43,48.35],[42,48.3],[65,48.5]];
  for(const [i,[s,x]] of tablePlans.entries()){
    const p=ground(s,x),g=h.group(),color=umbrella[i%umbrella.length];g.position.copy(p);structures.add(g);
    h.cyl(g,.08,.12,2.85,0,1.43,0,steel,8).castShadow=false;
    h.cyl(g,.12,1.48,.53,0,2.68,0,color,8).castShadow=false;
    h.cyl(g,1.08,1.08,.15,0,.83,0,cream,12).castShadow=false;
    for(const side of [-1,1]){
      h.box(g,.42,.42,1.58,side*1.22,.40,0,blue).castShadow=false;
      h.box(g,.13,.44,1.45,side*1.22,.14,0,steel).castShadow=false;
    }
    for(const [j,[ds,dx]] of [[-.95,1.38],[.84,1.38],[-1.25,-1.23],[.96,-1.28],[1.9,.15]].entries())person(s+ds+(random()-.5)*.16,x+dx,Math.PI*(.14*j-.25),'tablePeople');
    mergeStationary(T,g);
    activity.tableGroups.push(record('motor-city-umbrella-'+i,'Race-day picnic table','picnic-table',s,x,3.1,3.1,2.95));
  }
  // Flattened pedestrian-only front strip and clusters of cheering fans sit
  // beyond the actual wall, beside rather than on the grandstand stairways.
  for(const stand of t.motorGrandstand.stands){
    for(let s=stand.start;s<stand.end;s+=5){
      const e=Math.min(s+5,stand.end),p=(q,x)=>{const v=ground(q,x);v.y+=.032;return v;};
      apron.quad(p(s,17.6),p(s,19.85),p(e,19.85),p(e,17.6));
    }
    const bays=Math.ceil((stand.end-stand.start)/24),bay=(stand.end-stand.start)/bays;
    for(let i=0;i<bays;i++){
      const center=stand.start+(i+.39)*bay;
      for(let j=0;j<6;j++)person(center+(j-2.5)*.57+(random()-.5)*.17,18.30+(j%2)*.76,-.65+(random()-.5)*.45,'frontFans');
      // Provide room for passengers entering each stair; no people are
      // placed within the stair landings at the ends of the seating bays.
    }
  }
  apron.add(t,'Motor City track-facing spectator pedestrian strip',m.deck);
  for(const s of [-9.2,-6.8,-4.5,4.5,6.8,9.2])for(const x of [47.1,49.4])person(s+(random()-.5)*.25,x,.30+(random()-.5)*.95,'entrancePeople');
  people.add(t,'Motor City busy race-day queues, vendors and concourse spectators',crowd);

  // Eight small hand-waved race-day pennants add movement to the fan groups
  // without blocking the principal billboard or race-control sightlines.
  const flagMap=h.tex('motor-city-fan-flag',128,80,(c,w,hh)=>{
    c.fillStyle='#21486e';c.fillRect(0,0,w,hh);c.fillStyle='#ebbd62';
    for(let j=0;j<3;j++)c.fillRect(8,9+j*9,63-j*7,5);
    c.fillStyle='#fff1cb';c.font='900 26px Arial Black';c.fillText('MC',65,66);
    for(let a=0;a<3;a++)for(let b=0;b<3;b++)if((a+b)%2===0)c.fillRect(11+a*12,39+b*11,12,11);
  });
  const flagMat=new T.Basic({map:flagMap,side:T.double});
  const flagStations=[-156,-126,-90,-51,26,63,-112,42];
  for(const [i,s] of flagStations.entries()){
    const lateral=i<6?19.25:59.8,p=ground(s,lateral),r=t.sampleAt(s),axis=horizontal(T,r.tangent),side=horizontal(T,r.right);
    const pole=h.cyl(structures,.035,.046,2.43,p.x,p.y+1.215,p.z,ticketGold,6);pole.castShadow=false;
    const cols=5,rows=2,positions=[],uv=[],indices=[];
    for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
      const u=x/cols,v=y/rows;
      positions.push(p.x+axis.x*u*.96,p.y+2.43-v*.63,p.z+axis.z*u*.96);uv.push(u,1-v);
    }
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const a=y*(cols+1)+x,b=a+cols+1;indices.push(a,b,a+1,b,b+1,a+1);}
    const geometry=new T.Geometry(),position=new T.Attribute(positions,3);geometry.setAttribute('position',position);geometry.setAttribute('uv',new T.Attribute(uv,2));geometry.setIndex(indices);geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.23;
    const mesh=new T.Mesh(geometry,flagMat);mesh.name='Motor City moving fan pennant';t.group.add(mesh);
    t.motorUpdates??=[];t.motorUpdates.push(elapsed=>{
      for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
        const u=x/cols,v=y/rows,w=.17*u*Math.sin(elapsed*4.6-u*4.7+i*.8),drop=.055*u*Math.sin(elapsed*2.8+i*.65-v*.5);
        position.setXYZ(y*(cols+1)+x,p.x+axis.x*u*.96+side.x*w,p.y+2.43-v*.63+drop,p.z+axis.z*u*.96+side.z*w);
      }
      position.needsUpdate=true;
    });
    activity.flags.push({station:s,center:p.toArray(),height:2.43});
  }
  mergeStationary(T,structures);
  activity.people=activity.queuePeople+activity.vendorPeople+activity.tablePeople+activity.frontFans+activity.entrancePeople;
  t.motorGrandstand.concourse=activity;
}

export function buildMotorCityCommercial(T,t){
  const h=createHelpers(T);
  billboards(T,t,h);
  grandstands(T,t,h);
}

