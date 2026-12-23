// Glacier Run's original sponsor roster and rural timber stadium. This module
// is used only by Glacier's existing hot-lap track. All coordinates are metres.
import {createHelpers} from './helper.mjs';

import {boards} from './plan.js';const sites=boards.map(a=>[...a,0x108fc2]);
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
      if(image.naturalWidth!==width||image.naturalHeight!==height){console.error('Glacier artwork resolution mismatch: '+file);return;}
      map.dispose?.();map.source=new map.source.constructor(image);map.needsUpdate=true;
      map.userData.authored=true;map.dispatchEvent({type:'iron-art-ready'});
    };
    image.onerror=()=>console.error('Glacier artwork failed to load: '+file);
    image.src=new URL('../'+file,import.meta.url).href;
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
    const width=[19,14,18,14,21,17,24,24,18,25][i],height=width*3/8,lookback=92+i%3*12;
    const target=t.sampleAt(s-lookback).pos;
    let offset=t.wallOffset+19+i%3*2,center,normal,axis,clearance;
    do{
      center=verge(T,t,s,offset*side);
      normal=horizontal(T,target.clone().sub(center));axis=new T.Vec(normal.z,0,-normal.x);
      clearance=footprint(t,center,axis,normal,width+1,4);
      if(clearance>=2.5)break;
      offset+=2;
    }while(offset<=t.wallOffset+48);
    if(clearance<2.5){console.error('Glacier billboard clearance not achieved: '+stem);continue;}
    const yaw=Math.atan2(normal.x,normal.z),g=h.group();
    g.name='Glacier billboard: '+stem;g.position.set(center.x,0,center.z);g.rotation.y=yaw;t.group.add(g);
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
    const file='assets/sponsors/'+stem+'.webp',map=originalMap(h,'glacier-commercial-'+stem,file,1024,384);
    const face=h.face(g,width,height,0,mid,.25,new T.Basic({map}));face.name='Glacier sponsor face '+stem;face.castShadow=false;face.receiveShadow=false;
    face.userData={glacierCommercial:true,station:s,asset:file,side,offset};
    for(const x of [-width*.33,0,width*.33]){
      h.beam(g,[x,baseY+height+.2,0],[x,baseY+height+.64,1.13],.09,iron).castShadow=false;
      h.box(g,.67,.21,.54,x,baseY+height+.65,1.12,iron).castShadow=false;
    }
    mergeStationary(T,g);
    inventory.push({stem,station:s,side,offset,faceWidth:width,faceHeight:height,clearance,asset:file,center:[center.x,mid,center.z],map});
  }
  t.glacierCommercialInventory=inventory;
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


export function sponsors(T,t){billboards(T,t,createHelpers(T))}
