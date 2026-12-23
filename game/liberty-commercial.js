// Liberty Run's original sponsor roster and rural timber stadium. This module
// is used only by Liberty's existing hot-lap track. All coordinates are metres.
import {createHelpers} from './moonshine-assets/helper.mjs';

import {boards} from './liberty-plan.js';const sites=boards.map(a=>[...a,0x124881]);
function originalMap(h, name, file, width, height, transparent=false){
  const map=h.tex(name,width,height,(c,w,hh)=>{
    c.clearRect(0,0,w,hh);
    if(!transparent){c.fillStyle='#382a22';c.fillRect(0,0,w,hh);c.fillStyle='#fff4e0';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText('Artwork loading',w/2,hh/2);}
  });
  map.wrapS=map.wrapT=1001;
  map.anisotropy=8;
  map.userData={authored:false,file};
  if(typeof Image!=='undefined'){
    const image=new Image();
    image.onload=()=>{
      if(image.naturalWidth!==width||image.naturalHeight!==height){console.error('Liberty artwork resolution mismatch: '+file);return;}
      map.dispose?.();map.source=new map.source.constructor(image);map.needsUpdate=true;
      map.userData.authored=true;map.dispatchEvent({type:'iron-art-ready'});
    };
    image.onerror=()=>console.error('Liberty artwork failed to load: '+file);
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

function billboards(T,t,h){
  const inventory=[];
  const iron=h.mat(0x77756c,'metal'),wood=h.mat(0xc2a687,'wood'),rear=h.mat(0x958572,'metal');
  for(let i=0;i<sites.length;i++){
    const [fraction,side,stem,tint]=sites[i],s=fraction*t.totalLength;
    const width=i===0?22:i%3===1?27:29,height=width*3/8,lookback=92+i%3*12;
    const target=t.sampleAt(s-lookback).pos;
    let offset=t.wallOffset+19+i%3*2,center,normal,axis,clearance;
    do{
      center=verge(T,t,s,offset*side);
      normal=horizontal(T,target.clone().sub(center));axis=new T.Vec(normal.z,0,-normal.x);
      clearance=footprint(t,center,axis,normal,width+1,4);
      if(clearance>=2.5)break;
      offset+=2;
    }while(offset<=t.wallOffset+48);
    if(clearance<2.5){console.error('Liberty billboard clearance not achieved: '+stem);continue;}
    const yaw=Math.atan2(normal.x,normal.z),g=h.group();
    g.name='Liberty billboard: '+stem;g.position.set(center.x,0,center.z);g.rotation.y=yaw;t.group.add(g);
    const ground=(x,z)=>{const p=center.clone().addScaledVector(axis,x).addScaledVector(normal,z);return t.groundAt?.(p.x,p.z)??center.y;};
    const baseY=Math.max(center.y+4.5,ground(-width*.34,-.8)+3.4,ground(width*.34,-.8)+3.4,t.sampleAt(s).pos.y+4.6);
    const frameMat=h.mat(tint,'wood');
    for(const x of [-width*.33,width*.33]){
      const y=ground(x,-.9),top=baseY+.5;
      const post=h.box(g,.8,top-y+.6,.92,x,(y+top)/2-.25,-.9,wood);post.castShadow=false;
      h.box(g,1.25,.44,1.35,x,y+.16,-.9,iron).castShadow=false;
      h.beam(g,[x,y+1,-.9],[x*.38,baseY-.2,-.9],.19,iron).castShadow=false;
      h.beam(g,[x,y+.9,-.9],[x,baseY-.15,-2.8],.16,wood).castShadow=false;
    }
    const mid=baseY+height/2;
    h.box(g,width+.52,height+.52,.55,0,mid,-.12,rear).castShadow=false;
    for(const y of [baseY-.25,baseY+height+.25])h.box(g,width+.95,.43,.72,0,y,.16,frameMat).castShadow=false;
    for(const x of [-width/2-.25,width/2+.25])h.box(g,.43,height+.95,.72,x,mid,.16,frameMat).castShadow=false;
    for(const y of [baseY+height*.25,baseY+height*.72])h.box(g,width+.31,.23,.3,0,y,-.49,iron).castShadow=false;
    const file='assets/sponsors/'+stem+'.webp',map=originalMap(h,'liberty-commercial-'+stem,file,1024,384);
    const face=h.face(g,width,height,0,mid,.25,new T.Basic({map}));face.name='Liberty sponsor face '+stem;face.castShadow=false;face.receiveShadow=false;
    face.userData={libertyCommercial:true,station:s,asset:file,side,offset};
    for(const x of [-width*.33,0,width*.33]){
      h.beam(g,[x,baseY+height+.2,0],[x,baseY+height+.64,1.13],.09,iron).castShadow=false;
      h.box(g,.67,.21,.54,x,baseY+height+.65,1.12,iron).castShadow=false;
    }
    mergeStationary(T,g);
    inventory.push({stem,station:s,side,offset,faceWidth:width,faceHeight:height,clearance,asset:file,center:[center.x,mid,center.z],map});
  }
  t.libertyCommercialInventory=inventory;
}

// Batched, UV-mapped surface geometry for the stepped stands and spectators.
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

function stands(T,t,h){
  // Both sides of the approved route receive a continuous stadium. The left
  // ends slightly earlier to keep the original Copper Still sign approach open.
  const locations=[{side:1,start:-106,end:155},{side:1,start:.805*t.totalLength,end:.852*t.totalLength}];
  const front=t.wallOffset+7,step=1.75,rise=.73,rowCount=10;
  const atlas=originalMap(h,'liberty-spectator-atlas','assets/golden-finish/crowd-atlas.webp',2048,2048,true);
  const crowd=new T.Lit({map:atlas,color:0xffffff,alphaTest:.42,side:T.double});crowd.color.multiplyScalar(1.25);
  const inventory=[],facilities=[];
  for(const {side,start,end} of locations){
  const sideName=side===1?'right':'left';
  const groundPoint=(s,x)=>verge(T,t,s,side*(front+x));
  const heightAt=s=>Math.max(t.sampleAt(s).pos.y+2.1,groundPoint(s,0).y+1.25);
  const baseAt=s=>(heightAt(s-4)+heightAt(s)*2+heightAt(s+4))/4;
  const point=(s,x,y)=>{const p=groundPoint(s,x);p.y=baseAt(s)+y;return p;};
  const deck=h.mat(0xd4af73,'wood',{side:T.double}),riser=h.mat(0x93704c,'wood',{side:T.double}),seat=h.mat(0xba6b31,'wood',{side:T.double});
  const nosing=h.mat(0xf0d1a4,'wood',{side:T.double}),steel=h.mat(0x455e5a,'metal',{side:T.double});
  for(const material of [deck,riser,seat,nosing,steel])if(material.map)material.map.wrapS=material.map.wrapT=T.repeat;
  const deckMesh=batch(T),riserMesh=batch(T),seatMesh=batch(T),stairMesh=batch(T),fascia=batch(T),roof=batch(T);
  const spans=[];
  for(let s=start+1;s<end-3;s+=27){const a=s+2,b=Math.min(s+23,end-2);if(b>a)spans.push([a,b]);}
  // Split long surfaces at physical metre intervals so the stand follows the
  // finish-line grade and curvature instead of spanning one long straight chord.
  function ribbon(target,a,b,x0,y0,x1,y1,metres=9,reverse=false,limit=7){
    const segments=Math.max(1,Math.ceil((b-a)/limit));
    for(let n=0;n<segments;n++){
      const s=a+(b-a)*n/segments,e=a+(b-a)*(n+1)/segments;
      const u0=(s-a)/metres*(reverse?-1:1),u1=(e-a)/metres*(reverse?-1:1);
      target.quad(point(s,x0,y0),point(s,x1,y1),point(e,x1,y1),point(e,x0,y0),[[u0,0],[u0,1],[u1,1],[u1,0]]);
    }
  }
  for(let row=0;row<rowCount;row++){
    const x=row*step,y=row*rise;
    ribbon(deckMesh,start,end,x,y,x+step,y);
    ribbon(riserMesh,start,end,x+step,y,x+step,y+rise);
    for(const [a,b] of spans){
      ribbon(seatMesh,a,b,x+.74,y+.46,x+1.32,y+.46,4);
      ribbon(riserMesh,a,b,x+1.32,y+.42,x+1.32,y-.07,4);
    }
    for(let s=start+25;s<end-3;s+=27){
      for(let j=0;j<3;j++){
        const a=x+j*step/3,b=x+(j+1)*step/3,k=y+(j+1)*rise/3;
        stairMesh.quad(point(s-.85,a,k),point(s-.85,b,k),point(s+.85,b,k),point(s+.85,a,k));
        riserMesh.quad(point(s-.85,a,k-rise/3),point(s-.85,a,k),point(s+.85,a,k),point(s+.85,a,k-rise/3));
      }
    }
  }
  // Real roof with raised rear and front fascia. Open faces allow the crowd to read.
  const roofFront=-1.6,roofBack=rowCount*step+1.5,roofY=12.4;
  ribbon(roof,start-2,end+2,roofFront,roofY,roofBack,roofY+1.4,6);
  ribbon(fascia,start-2,end+2,roofFront,roofY-1,roofFront,roofY,52,side===1);
  // An actual front concourse with timber access stairs from the grass and
  // an elevated entrance gate at each central seating aisle.
  ribbon(deckMesh,start,end,-1.6,-.04,0,-.04,6);
  ribbon(riserMesh,start,end,-1.6,-.32,-1.6,-.04,6);
  for(let s=start+25;s<end-3;s+=27){
    const entry=groundPoint(s,-4.7),height=Math.max(.8,baseAt(s)-entry.y),steps=9;
    for(let j=0;j<steps;j++){
      const a=-4.6+j*3.0/steps,b=-4.6+(j+1)*3.0/steps,y=-height+height*(j+1)/steps;
      stairMesh.quad(point(s-1.18,a,y),point(s-1.18,b,y),point(s+1.18,b,y),point(s+1.18,a,y));
      riserMesh.quad(point(s-1.18,a,y-height/steps),point(s-1.18,a,y),point(s+1.18,a,y),point(s+1.18,a,y-height/steps));
    }
  }
  const roofMap=h.tex('liberty-roof',512,128,(c,w,hh)=>{c.fillStyle='#194698';c.fillRect(0,0,w,hh);for(let x=0;x<w;x+=16){c.fillStyle='#12224f';c.fillRect(x,0,3,hh);c.fillStyle='#89c8f9';c.fillRect(x+3,0,2,hh);}});
  const fasciaMap=h.tex('liberty-grandstand-name',2048,96,(c,w,hh)=>{
    c.fillStyle='#9d4c2d';c.fillRect(0,0,w,hh);c.fillStyle='#f6d99c';c.fillRect(0,0,w,9);c.fillRect(0,hh-9,w,9);
    c.fillStyle='#fff5da';c.font='900 52px Impact, Arial Black, sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(const x of [342,1024,1706])c.fillText('PORT LIBERTY CIRCUIT',x,hh*.52,620);
  });
  roofMap.wrapS=T.repeat;fasciaMap.wrapS=T.repeat;
  deckMesh.add(t,'Liberty '+sideName+' timber seating decks',deck,true);riserMesh.add(t,'Liberty '+sideName+' timber structural risers',riser);seatMesh.add(t,'Liberty '+sideName+' seat benches',seat);stairMesh.add(t,'Liberty '+sideName+' aisle stairs',nosing);
  roof.add(t,'Liberty '+sideName+' corrugated stadium roof',new T.Lit({map:roofMap,side:T.double}),true);fascia.add(t,'Liberty '+sideName+' raceway fascia',new T.Lit({map:fasciaMap,side:T.double}));
  const supports=h.group();supports.name='Liberty '+sideName+' timber grandstand framing';t.group.add(supports);
  const supportStations=Array.from({length:Math.ceil((end-start)/13)+1},(_,i)=>start+(end-start)*i/Math.ceil((end-start)/13));
  for(const s of supportStations){
    for(const x of [0,8.4,16.6]){
      const p=point(s,x,Math.min(7.15,x*.415)+.15),b=groundPoint(s,x);b.y-=.45;
      h.beam(supports,b.toArray(),p.toArray(),.23,deck,8).castShadow=false;
      if(x>0){const q=point(s,x-6,0);h.beam(supports,q.toArray(),p.toArray(),.17,riser,8).castShadow=false;}
    }
    const base=point(s,roofFront,0),top=point(s,roofFront,roofY),back=point(s,roofBack,roofY+1.4);
    // The end bay is a short supported cantilever. Omitting its terminal
    // front post keeps the approaching giant jug and Copper Still board clear.
    if(s<end-.1)h.beam(supports,base.toArray(),top.toArray(),.16,steel,8).castShadow=false;
    h.beam(supports,top.toArray(),back.toArray(),.22,steel,8).castShadow=false;
    const realRear=groundPoint(s,roofBack);realRear.y-=.22;
    h.beam(supports,realRear.toArray(),back.toArray(),.23,steel,8).castShadow=false;
  }
  const lastSupported=supportStations.at(-2);
  h.beam(supports,point(lastSupported,roofFront,roofY).toArray(),point(end+2,roofFront,roofY).toArray(),.25,steel,8).castShadow=false;
  for(let s=start;s<end;s+=8){
    const e=Math.min(s+8,end);
    for(const y of [.83,1.25])h.beam(supports,point(s,-.15,y).toArray(),point(e,-.15,y).toArray(),.048,steel,6).castShadow=false;
    h.beam(supports,point(s,-.15,0).toArray(),point(s,-.15,1.3).toArray(),.07,steel,6).castShadow=false;
  }
  for(let s=start+25;s<end-3;s+=27)for(const ds of [-.85,.85]){
    h.beam(supports,point(s+ds,.1,1.0).toArray(),point(s+ds,rowCount*step,1.0+rowCount*rise).toArray(),.065,steel,6).castShadow=false;
    const entry=groundPoint(s+ds,-4.7);entry.y+=1;
    h.beam(supports,entry.toArray(),point(s+ds,-1.7,1).toArray(),.065,steel,6).castShadow=false;
    const stringer=groundPoint(s+ds,-4.6);stringer.y+=.04;
    h.beam(supports,stringer.toArray(),point(s+ds,-1.65,-.16).toArray(),.13,riser,8).castShadow=false;
  }
  // Scalloped fabric swags hang from the front rail between access aisles.
  const bunting=batch(T);
  const cloth=h.tex('liberty-bunting',512,160,(ctx,w,height)=>{
    for(const [radius,color] of [[156,'#bc1f2f'],[125,'#fff0cf'],[98,'#153463'],[56,'#fff0cf'],[32,'#bd2528']]){
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.ellipse(w/2,0,radius*1.63,radius,0,0,Math.PI);
      ctx.fill();
    }
    for(let i=0;i<44;i++){
      ctx.fillStyle=i%2?'#08071533':'#fff5d933';
      ctx.beginPath();
      ctx.moveTo(w/2,0);
      ctx.ellipse(w/2,0,252,154,0,i*Math.PI/44,(i+.55)*Math.PI/44);
      ctx.fill();
    }
  });
  for(let s=start+4;s<end-6;s+=27){
    bunting.quad(point(s,-.24,1.29),point(s,-.24,-.08),point(s+5,-.24,-.08),point(s+5,-.24,1.29),[[0,1],[0,0],[1,0],[1,1]]);
  }
  bunting.add(t,'Liberty grandstand bunting',new T.Lit({map:cloth,alphaTest:.48,side:T.double}));
  const lamp=new T.Basic({color:0xffebaf});
  for(const s of supportStations){
    const joint=point(s,roofFront+1,roofY-.18);
    const chord=point(s,roofFront+1,roofY-1.8);
    h.beam(supports,chord.toArray(),point(s,roofFront+5,roofY).toArray(),.15,deck,6).castShadow=false;
    h.beam(supports,joint.toArray(),point(s,roofBack,roofY+1.2).toArray(),.19,deck,6).castShadow=false;
    const bulb=point(s,roofFront+3,roofY-.52);
    h.box(supports,1.05,.22,1.05,bulb.x,bulb.y,bulb.z,steel).castShadow=false;
    h.box(supports,.92,.13,.92,bulb.x,bulb.y-.16,bulb.z,lamp).castShadow=false;
  }
  mergeStationary(T,supports);

  // Existing original authored 16-person atlas, with each seated figure anchored
  // on a physical bench instead of stretched over a facade texture.
  const bounds=[[121,48,391,464],[144,48,367,464],[123,48,388,464],[114,48,397,464],[135,48,377,464],[109,48,403,464],[126,48,386,464],[118,48,393,464],[113,48,399,464],[136,48,376,464],[122,48,390,464],[127,48,385,464],[168,48,343,464],[185,48,327,464],[164,48,348,464],[179,48,332,464]];
  if(start===-106){
    const people=batch(T),r=h.rng(953);
    for(let j=0;j<2;j++)for(const side of [-1,1])for(let s=0;s<t.totalLength;s+=1.18+r()*.44){
      const f=s/t.totalLength;if(f>.09&&f<.18||f>.256&&f<.387||f>.49&&f<.58||f>.69&&f<.78||f>.86&&f<.964||r()<.27)continue;
      const variant=12+Math.floor(r()*4),[left,upper,right,lower]=bounds[variant],ratio=(1.65+r()*.38)/(lower-upper);
      const half=(right-left+12)*ratio*.5,cardHeight=(lower-upper+12)*ratio;
      const b=t.sampleAt(s),p=b.pos.clone().addScaledVector(horizontal(T,b.right),side*(19.8+j*2.3+r()));
      p.y=t.groundAt(p.x,p.z)-6*ratio;
      const axis=horizontal(T,b.tangent).multiplyScalar(.71).addScaledVector(horizontal(T,b.right),-.71*side);
      const l=p.clone().addScaledVector(axis,-half),rr=p.clone().addScaledVector(axis,half),lt=l.clone(),rt=rr.clone();lt.y+=cardHeight;rt.y+=cardHeight;
      const u0=((variant%4)*512+left-6)/2048,u1=((variant%4)*512+right+6)/2048,v0=1-(1536+lower+6)/2048,v1=1-(1536+upper-6)/2048;
      people.quad(l,lt,rt,rr,[[u0,v0],[u0,v1],[u1,v1],[u1,v0]]);
    }
    people.add(t,'Harbor promenade spectators',crowd)
  }
  const random=h.rng(905483+(side===1?1009:0)),people=batch(T);
  let count=0;
  for(let row=0;row<rowCount;row++)for(const [a,b] of spans){
    for(let s=a+.6;s<b-.45;s+=.96){
      if(random()<.17)continue;
      const standing=random()<.045,variant=standing?12+Math.floor(random()*4):Math.floor(random()*12);
      const [left,upper,right,lower]=bounds[variant],personHeight=standing?1.74:1.3,ratio=personHeight/(lower-upper);
      const half=(right-left+12)*ratio*.5,cardHeight=(lower-upper+12)*ratio;
      const p=point(s,row*step+1.04,row*rise+(standing?.03:.02));p.y-=6*ratio;
      const r=t.sampleAt(s),axis=horizontal(T,r.tangent).multiplyScalar(.77).addScaledVector(horizontal(T,r.right),-.64*side);
      const l=p.clone().addScaledVector(axis,-half),rr=p.clone().addScaledVector(axis,half),lt=l.clone(),rt=rr.clone();lt.y+=cardHeight;rt.y+=cardHeight;
      const col=variant%4,line=Math.floor(variant/4),u0=(col*512+left-6)/2048,u1=(col*512+right+6)/2048,v0=1-(line*512+lower+6)/2048,v1=1-(line*512+upper-6)/2048;
      people.quad(l,lt,rt,rr,[[u0,v0],[u0,v1],[u1,v1],[u1,v0]]);count++;
    }
  }
  people.add(t,'Liberty '+sideName+' seated and standing spectators',crowd);

  // Weathered timber rear access walkway, with concession and ticket kiosks
  // facing the stand. They make each stadium side a connected facility.
  const walkway=batch(T),gravel=h.mat(0xa69476,'concrete',{side:T.double});
  for(let s=start-3;s<end+3;s+=6){
    const e=Math.min(s+6,end+3);
    const at=(station,x)=>{const p=groundPoint(station,x);p.y+=.045;return p;};
    walkway.quad(at(s,roofBack+2),at(s,roofBack+6.4),at(e,roofBack+6.4),at(e,roofBack+2));
  }
  walkway.add(t,'Liberty '+sideName+' rear grandstand access walkway',gravel);
  const walls=h.mat(0xd6b084,'wood'),trim=h.mat(0x71391f,'wood'),counter=h.mat(0x502d1a,'wood'),shingle=h.mat(0x597068,'roof'),window=h.mat(0x19323b,'glass');
  for(const [station,kind,title,sub] of [[start+39,'tickets','TICKETS','PORT LIBERTY'],[end-42,'concession','RACE DAY SNACKS','PIZZA • FRIES • SODA']]){
    const r=t.sampleAt(station),normal=horizontal(T,r.right).multiplyScalar(-side),axis=new T.Vec(normal.z,0,-normal.x);
    const center=groundPoint(station,roofBack+10.4),width=kind==='tickets'?6:8,depth=5;
    const clearance=footprint(t,center,axis,normal,width+.8,depth+1.8);
    if(clearance<2.5)continue;
    const g=h.group();g.name='Liberty '+sideName+' '+kind;g.position.copy(center);g.rotation.y=Math.atan2(normal.x,normal.z);t.group.add(g);
    h.box(g,width+.2,.45,depth+.2,0,.16,0,trim);
    h.box(g,width,3.05,depth,0,1.7,0,walls);
    h.gable(g,width+.62,1.04,depth+.7,0,3.24,0,shingle);
    h.box(g,width-.5,.17,.72,0,1.08,depth/2+.25,counter);
    h.box(g,width*.64,1.1,.065,0,1.72,depth/2+.04,window);
    for(const x of [-width/2+.12,width/2-.12,0])h.box(g,.15,2.4,.15,x,1.6,depth/2+.09,trim);
    h.box(g,1.02,2.16,.08,width*.31,1.24,-depth/2-.05,trim);
    h.sign(g,title,width-.65,.68,0,2.92,depth/2+.15,{bg:kind==='tickets'?'#145a55':'#9f3d1f',fg:'#fff5d4',sub,trim:'#f5ce87'});
    h.box(g,width+.4,.16,.9,0,2.4,depth/2+.43,shingle);
    for(const x of [-width/2+.28,width/2-.28])h.beam(g,[x,2.33,depth/2],[x,2.03,depth/2+.8],.07,trim,6);
    mergeStationary(T,g);
    facilities.push({kind,side,station,center:center.toArray(),width,depth,clearance});
  }
  let clearance=Infinity;
  const road=t.samples.map(r=>r.pos);
  for(let s=start-2;s<=end+2;s+=1){
    const p=groundPoint(s,-4.8);
    for(const q of road)clearance=Math.min(clearance,Math.hypot(p.x-q.x,p.z-q.z)-t.wallOffset-.7);
  }
  if(clearance<=0)console.error('Liberty '+sideName+' stadium clearance intrusion: '+clearance);
  const stations=Array.from({length:Math.ceil((end-start)/10)+1},(_,i)=>start+(end-start)*i/Math.ceil((end-start)/10));
  inventory.push({side,sideName,start,end,length:end-start,rows:rowCount,people:count,front,back:front+roofBack,access:front-4.8,standBase:baseAt(0),clearance,
    corners:[[start,0],[start,roofBack],[end,roofBack],[end,0]].map(([s,x])=>groundPoint(s,x).toArray()),
    outline:[...stations.map(s=>groundPoint(s,0).toArray()),...stations.slice().reverse().map(s=>groundPoint(s,roofBack).toArray())]});
  }
  t.libertyGrandstand={start:Math.min(...inventory.map(s=>s.start)),end:Math.max(...inventory.map(s=>s.end)),rows:rowCount,people:inventory.reduce((n,s)=>n+s.people,0),atlas,front,back:front+rowCount*step+1.5,standBase:inventory[0].standBase,stands:inventory,facilities};
}

export function buildLibertyCommercial(T,t){
  const h=createHelpers(T);
  billboards(T,t,h);
  stands(T,t,h);
}
