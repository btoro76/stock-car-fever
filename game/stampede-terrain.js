import {createHelpers} from './moonshine-assets/helper.mjs';
import {STAMPEDE_SITES,STAMPEDE_ACCESS,STAMPEDE_RANCH_LANES} from './stampede-plan.js';
import {stampedeGroundMaterial,stampedeOakModels,stampedePlantModels,stampedeLimestone} from './stampede-landscape-art.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
const floor=-.1;
function hash(x,z){let n=Math.imul(x,374761393)+Math.imul(z,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,z){const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);}
function distanceLine(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],f=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));return Math.hypot(x-a[0]-f*dx,z-a[1]-f*dz);}
function siteGap(x,z,site){const [a,b,c,d]=site.bounds;return Math.max(a-x,x-b,c-z,z-d);}
function pathGap(x,z,path){let min=Infinity;for(let i=1;i<path.points.length;i++)min=Math.min(min,distanceLine(x,z,path.points[i-1],path.points[i]));return min-path.width/2;}

function projection(t){
  const samples=t.samples.filter((_,i)=>i%3===0),segments=samples.map((a,i)=>{
    const b=samples[(i+1)%samples.length],dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z;return {a,b,dx,dz,len:dx*dx+dz*dz};
  });
  return (x,z)=>{
    let best=Infinity,row=null;
    for(const e of segments){const {a,b,dx,dz,len}=e,k=clamp(((x-a.pos.x)*dx+(z-a.pos.z)*dz)/len),ox=x-a.pos.x-k*dx,oz=z-a.pos.z-k*dz,d=ox*ox+oz*oz;if(d<best){best=d;const side=Math.sign(ox*a.right.x+oz*a.right.z)||1;row={distance:Math.sqrt(d),side,y:mix(a.pos.y,b.pos.y,k),bank:mix(a.bank,b.bank,k),s:mix(a.s,b.s,k)};}}
    return row;
  };
}
function texasRelief(x,z){return .60*noise(x*.006+13,z*.006-27)+.28*noise(x*.014-18,z*.015+3)+.12*noise(x*.041,z*.038);}
function terrainArt(h){
  const dirt=h.tex('Stampede graded dirt roads',512,384,(c,w,d)=>{const r=h.rng(918);c.fillStyle='#bd813c';c.fillRect(0,0,w,d);for(let i=0;i<8500;i++){const x=r()*w,z=r()*d;c.fillStyle=['#8b552d65','#f6bd7570','#d7a35a70','#72593a35'][i%4];c.fillRect(x,z,.5+r()*3,1+r()*4);}for(let i=0;i<24;i++){const x=r()*w;c.fillStyle='#945b3f20';c.fillRect(x,0,1+r()*5,d);}});dirt.wrapS=dirt.wrapT=h.T.repeat;
  const lane=h.tex('Stampede county asphalt',256,256,(c,w,d)=>{const r=h.rng(457);c.fillStyle='#41485e';c.fillRect(0,0,w,d);for(let i=0;i<8500;i++){c.fillStyle=i%2?'#8f9aaf30':'#25282b60';c.fillRect(r()*w,r()*d,1+r()*2,1+r());}});lane.wrapS=lane.wrapT=h.T.repeat;
  return {dirt,lane};
}
function mesh(T,g,name,p,u,ix,material,colors){const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(new Float32Array(p),3));geo.setAttribute('uv',new T.Attribute(new Float32Array(u),2));if(colors)geo.setAttribute('color',new T.Attribute(new Float32Array(colors),3));geo.setIndex(ix);geo.computeVertexNormals();const m=new T.Mesh(geo,material);m.name=name;m.receiveShadow=true;g.add(m);return m;}

export function buildStampedeTerrain(T,t){
  const h=createHelpers(T),root=h.group();root.name='Stampede Texas rolling prairie and graded verges';t.group.add(root);const near=projection(t),art=terrainArt(h);
  t.stampedeProjection=near;
  const flatPaths=[...STAMPEDE_ACCESS.filter(p=>!p.raised),...STAMPEDE_RANCH_LANES];
  function plateauGrade(x,z,y){
    for(const path of flatPaths){const gap=pathGap(x,z,path);if(gap<13)y=mix(y,floor,1-smooth(gap/13));}
    for(const site of STAMPEDE_SITES){const gap=siteGap(x,z,site);if(gap<17)y=mix(y,site.grade??floor,1-smooth(gap/17));}
    // Elevated visitor pads take precedence over the connecting slope blend.
    for(const site of STAMPEDE_SITES)if(site.grade!==undefined&&siteGap(x,z,site)<0)y=site.grade;
    return y;
  }
  function height(x,z,q=near(x,z)){
    const edge=t.wallOffset,dist=q.distance,relief=texasRelief(x,z),outside=Math.hypot((x+220)/265,z/530),remote=smooth((outside-1.02)/1.1);
    const broad=(relief-.43)*8+remote*(12+relief*46)+Math.sin(x*.007+z*.009)*2.5;
    const bank=q.side>0?Math.max(0,Math.tan(q.bank)):0,ridgeStrength=smooth((bank-.08)/.34)*smooth((dist-edge-3)/13)*(1-smooth((dist-76)/55));
    const ridge=q.y+bank*edge+1.3+4.6*relief;
    const plateau=plateauGrade(x,z,mix(Math.max(-.35,broad),ridge,ridgeStrength));
    const bankY=q.y+q.side*Math.min(dist,edge+1.2)*Math.tan(q.bank)-.50;
    // Conservative world mesh beneath the banked surface, then low grass grading onto the apron.
    if(dist<edge+5)return q.y-Math.abs(Math.tan(q.bank)*(edge+5))-1.75;
    const ramp=mix(bankY,plateau,smooth((dist-edge-1)/20));return Math.max(-8.8,ramp);
  }
  const x0=-1220,z0=-1290,step=9,nx=214,nz=287,heights=new Float32Array(nx*nz);
  // Photographic macro and fine grass texture provide the primary albedo.
  // The vertex colours describe gentle ecological differences without making
  // the entire landscape artificially bright green.
  const grass=new T.Color(0xf4f2df),gold=new T.Color(0xffe5b5),green=new T.Color(0xdfead0),shade=new T.Color(0xe1e2c8),dirtColor=new T.Color(0xf3d7b0);
  const colors=new Float32Array(nx*nz*3);
  function groundColor(x,z,q){const relief=texasRelief(x,z),patch=noise(x*.021+39,z*.023-12),fine=noise(x*.068,z*.065),c=grass.clone().lerp(gold,smooth((relief-.36)*2.5)*.74).lerp(green,smooth((patch-.43)*2.5)*.60).lerp(shade,fine*.14);if(q.distance<25)c.lerp(dirtColor,.16*(1-smooth((q.distance-14)/14)));return c;}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const x=x0+i*step,z=z0+j*step,k=j*nx+i,q=near(x,z);heights[k]=height(x,z,q);groundColor(x,z,q).toArray(colors,k*3);
  }
  const get=(i,j)=>heights[Math.min(nz-1,Math.max(0,j))*nx+Math.min(nx-1,Math.max(0,i))];
  function at(x,z){const gx=(x-x0)/step,gz=(z-z0)/step,i=Math.min(nx-2,Math.max(0,Math.floor(gx))),j=Math.min(nz-2,Math.max(0,Math.floor(gz))),a=clamp(gx-i),b=clamp(gz-j),A=get(i,j),B=get(i+1,j),C=get(i,j+1),D=get(i+1,j+1);return a+b<=1?A+a*(B-A)+b*(C-A):D+(1-a)*(C-D)+(1-b)*(B-D);}
  const groundArt=stampedeGroundMaterial(T,h),groundMat=groundArt.ground;
  t.stampedeLandscapeTextures=[groundArt.grass,groundArt.macro,groundArt.soil];
  for(let j0=0;j0<nz-1;j0+=24)for(let i0=0;i0<nx-1;i0+=24){const ni=Math.min(24,nx-1-i0),nj=Math.min(24,nz-1-j0),p=[],u=[],col=[],ix=[];for(let j=0;j<=nj;j++)for(let i=0;i<=ni;i++){const X=x0+(i+i0)*step,Z=z0+(j+j0)*step,k=(j+j0)*nx+i+i0;p.push(X,heights[k],Z);u.push(X/17,Z/17);col.push(colors[k*3],colors[k*3+1],colors[k*3+2]);if(i&&j){const n=j*(ni+1)+i;ix.push(n-ni-2,n-1,n-ni-1,n-1,n,n-ni-1);}}mesh(T,root,'Textured Texas rolling grassland',p,u,ix,groundMat,col);}
  // Conforming verges close the banked-road undercuts without changing its geometry.
  const projectedEdge=q=>t.wallOffset*Math.cos(q.bank)+.45;
  const verge=(x,z,q)=>{const edgeY=q.y+q.side*t.wallOffset*Math.sin(q.bank)-.25;return mix(edgeY,at(x,z),smooth((q.distance-projectedEdge(q))/22));};
  for(const side of [-1,1])for(let start=0;start<t.totalLength;start+=96){const p=[],u=[],cols=[],ix=[];const n=Math.ceil(Math.min(96,t.totalLength-start)/3);for(let j=0;j<=n;j++){const s=start+Math.min(96,t.totalLength-start)*j/n,r=t.sampleAt(s);for(let k=0;k<5;k++){const off=projectedEdge(r)+k*5,dx=r.right.x/Math.hypot(r.right.x,r.right.z),dz=r.right.z/Math.hypot(r.right.x,r.right.z),x=r.pos.x+dx*off*side,z=r.pos.z+dz*off*side,q={distance:off,side,y:r.pos.y,bank:r.bank};p.push(x,verge(x,z,q),z);u.push(x/17,z/17);const c=groundColor(x,z,q);cols.push(c.r,c.g,c.b);if(j&&k){const v=j*5+k;ix.push(v-6,v-1,v-5,v-1,v,v-5);}}}mesh(T,root,'Bank-conforming planted verges',p,u,ix,groundMat,cols);}
  t.groundAt=(x,z)=>{const q=near(x,z),edge=projectedEdge(q);return q.distance>edge&&q.distance<edge+21?Math.max(at(x,z),verge(x,z,q)):at(x,z);};
  const paths=h.group();paths.name='Connected county access and ranch lanes';root.add(paths);
  const asphalt=new T.Lit({map:art.lane,side:T.double}),trackDirt=new T.Lit({map:art.dirt,side:T.double}),shoulder=new T.Lit({color:0xddab68,side:T.double}),line=new T.Basic({color:0xffcb3e,side:T.double});
  function stripPath(path,material,width,lift,mark=false){
    // Both pavement and its shoulder share a sampled elevation profile, so
    // the wider shoulder cannot pierce the road at a terrain-grid diagonal.
    for(let i=1;i<path.points.length;i++){
      const a=path.points[i-1],b=path.points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len,steps=Math.ceil(len/2.5),p=[],u=[],ix=[];
      const grade=(x,z)=>{let y=t.groundAt(x,z);for(const v of [-path.width/2-1.3,-path.width/4,path.width/4,path.width/2+1.3])y=Math.max(y,t.groundAt(x+nx*v,z+nz*v));return y;};
      for(let j=0;j<=steps;j++){
        const d=len*j/steps,X=a[0]+dx*j/steps,Z=a[1]+dz*j/steps,Y=grade(X,Z)+lift;
        for(const side of [-1,1]){const x=X+nx*width/2*side,z=Z+nz*width/2*side;p.push(x,Y,z);u.push((side+1)/2,d/8);}
        if(j){const k=j*2;ix.push(k-2,k-1,k,k-1,k+1,k);}
      }
      mesh(T,paths,path.name,p,u,ix,material);
      if(mark)for(let s=5;s<len-5;s+=13){const x=a[0]+dx*s/len,z=a[1]+dz*s/len,coords=[[-.09,-2],[-.09,2],[.09,2],[.09,-2]].map(([v,w])=>[x+nx*v+dx/len*w,z+nz*v+dz/len*w]),xyz=coords.flatMap(([X,Z])=>[X,grade(X,Z)+lift+.04,Z]);mesh(T,paths,'County road gold lane marking',xyz,[0,0,0,1,1,1,1,0],[0,1,2,0,2,3],line);}
    }
    for(const [X,Z] of path.points.slice(1,-1)){
      const p=[X,t.groundAt(X,Z)+lift+.03,Z],u=[.5,.5],ix=[];for(let k=0;k<=20;k++){const a=k*TAU/20,x=X+Math.cos(a)*width*.5,z=Z+Math.sin(a)*width*.5;p.push(x,t.groundAt(x,z)+lift+.03,z);u.push(.5+Math.cos(a)*.5,.5+Math.sin(a)*.5);if(k)ix.push(0,k,k+1);}mesh(T,paths,path.name+' junction',p,u,ix,material);
    }
  }
  for(const path of STAMPEDE_ACCESS){stripPath(path,shoulder,path.width+2.6,.18);stripPath(path,path.surface==='paved'?asphalt:trackDirt,path.width,.27,path.surface==='paved');t.stampedeObjects.push({...path,kind:'access-road',polyline:path.points});}
  t.stampedeTerrain={groundCells:(nx-1)*(nz-1),countyPaths:STAMPEDE_ACCESS.length};
}

export function buildStampedeVegetation(T,t){
  const h=createHelpers(T),r=h.rng(9732),root=h.group();root.name='Texas live oak groves and native planted field edges';t.group.add(root);
  const models=stampedeOakModels(T,h),plants=stampedePlantModels(T,h),stone=stampedeLimestone(T,h),trees=[],occupied=[],heroes=[];
  const boards=t.stampedeCommercialInventory||[],near=t.stampedeProjection;
  const paths=[...STAMPEDE_ACCESS,...STAMPEDE_RANCH_LANES];
  function reserved(x,z,pad=0,tall=true,shadeTree=null){
    for(const site of STAMPEDE_SITES){
      if(!tall&&site.kind==='landscape')continue;
      const gap=siteGap(x,z,site);
      // Mature shade trees are appropriate inside a pasture, but their root
      // flare must be clear of the paddock fence. All structural sites retain
      // full clearance, and the sign and access-route sightlines still apply.
      if(shadeTree&&site.kind==='pasture'&&gap<-3.3)continue;
      if(gap<pad+.5)return true;
    }
    if(paths.some(path=>pathGap(x,z,path)<pad+1.2))return true;
    if(!tall)return false;
    if((x>8&&x<60&&z>-255&&z<-148)||(x>-155&&x<-79&&z>-355&&z<-255)||(x>-430&&x<-370&&z>-55&&z<145)||(x>-430&&x<-416&&z>145&&z<320)||(x>-482&&x<-450&&z>-245&&z<150)||(x>-432&&x<-394&&z>-315&&z<-224)||(x>-419&&x<-360&&z>-402&&z<-335)||(x>-360&&x<-240&&z>400&&z<472)||(shadeTree!=='return-ranch-turn'&&x>-210&&x<-95&&z>310&&z<420)||(x>-530&&x<-450&&z>180&&z<278))return true;
    for(const b of boards){const axis=[Math.cos(b.yaw),-Math.sin(b.yaw)];
      for(const back of [65,110,150]){const target=t.sampleAt((b.station-back+t.totalLength)%t.totalLength).pos;
        for(const edge of [-.48,.48]){const end=[b.center[0]+axis[0]*b.faceWidth*edge,b.center[2]+axis[1]*b.faceWidth*edge];if(distanceLine(x,z,[target.x,target.z],end)<pad+3.0)return true;}
      }
      if(Math.hypot(x-b.center[0],z-b.center[2])<b.faceWidth*.55+pad+3)return true;
    }
    return false;
  }
  function occupiedStructure(x,z){
    for(const o of t.stampedeObjects){
      if(!o.footprint||o.kind==='pasture'||o.kind==='access-road')continue;
      const xs=o.footprint.map(p=>p[0]),zs=o.footprint.map(p=>p[1]);
      if(x>=Math.min(...xs)-3.2&&x<=Math.max(...xs)+3.2&&z>=Math.min(...zs)-3.2&&z<=Math.max(...zs)+3.2)return true;
    }
    return false;
  }
  function tree(x,z,size,spacing,variant,heroLabel=null){
    const q=near(x,z),lod=heroLabel?0:q.distance>150?2:q.distance>68?1:0,k=lod*4+variant%4,radius=models[k].radius*size;
    if(q.distance<t.wallOffset+radius+1.35||reserved(x,z,radius*.78,true,heroLabel)||occupied.some(p=>Math.hypot(p.x-x,p.z-z)<Math.max(spacing,(p.radius+radius)*.57)))return false;
    if(heroLabel&&occupiedStructure(x,z))return false;
    const item={x,z,y:t.groundAt(x,z)-.04,s:size,yaw:r()*TAU,k,radius,d:q.distance,hero:heroLabel};
    occupied.push(item);trees.push(item);
    if(heroLabel){
      heroes.push({station:Math.round(q.s),name:heroLabel,position:[x,item.y,z],radius,clearance:q.distance-t.wallOffset-radius});
      t.stampedeObjects.push({id:'hero-oak-'+heroLabel,name:'Mature live oak – '+heroLabel,kind:'vegetation',position:[x,item.y,z],height:models[k].leaf.boundingBox.max.y*size,footprint:[[x-radius,z-radius],[x+radius,z-radius],[x+radius,z+radius],[x-radius,z+radius]]});
    }
    return true;
  }
  // The approved Chase targets frame these defining approaches with nearby
  // mature live oaks. Search within each named approach's planted margin,
  // before the featured board, and require complete canopy road clearance.
  for(const [fraction,label,side,variant] of [[0,'opening',-1,0],[.20,'north-ranch-turn',-1,1],[.40,'supply-straight',-1,2],[.60,'working-oilfield',1,3],[.80,'return-ranch-turn',-1,0]]){
    let planted=false;
    // The 40% approach has a prominent board and an existing industrial site.
    // Put its oak beyond the actual billboard posts, at the road-facing edge
    // of the open wooded verge. No sponsor face is hidden behind a new tree.
    if(label==='supply-straight')for(const [X,Z,size] of [[-408,-174,1.03],[-407,-172,1.08],[-411,-165,.92],[-404,-170,1.07]]){
      if(tree(X,Z,size,12,variant,label)){planted=true;break;}
    }
    for(const delta of (fraction===.2||fraction===.8?[18,26,30,39,48,58,70,84,98,114]:[30,39,48,58,21,70,84,98,114])){
      if(planted)break;
      const p=t.sampleAt(fraction*t.totalLength+delta),D=Math.hypot(p.right.x,p.right.z),dx=p.right.x/D,dz=p.right.z/D;
      for(const size of (fraction===.2||fraction===.8?[1.86,1.54,1.29,1.1,.9]:[1.10,1.0,.88,.78])){
        if(planted)break;
        const minimum=t.wallOffset+models[variant].radius*size+2.6;
        for(const offset of [minimum+2,minimum+5,minimum+9,minimum+14]){
          if(tree(p.pos.x+side*dx*offset,p.pos.z+side*dz*offset,size,12,variant,label)){planted=true;break;}
        }
      }
    }
  }
  // Layered roadside groves, with deliberate gaps facing active businesses,
  // advertising panels, spectators and the protected cattle passages.
  for(const side of [-1,1])for(let s=8;s<t.totalLength;s+=9+r()*6){
    const p=t.sampleAt(s),D=Math.hypot(p.right.x,p.right.z),dx=p.right.x/D,dz=p.right.z/D,patch=noise(p.pos.x*.014+side*7,p.pos.z*.015+30);
    if(patch<.15)continue;
    for(const offset of [24+r()*9,38+r()*13,57+r()*18,78+r()*26]){
      const size=.52+r()*.45;tree(p.pos.x+dx*offset*side,p.pos.z+dz*offset*side,size,8.0,Math.floor(r()*4));
    }
  }
  // Organic grove centres fill the hills, with small open grazing pockets.
  // Far trees retain forked trunks and textured cutout foliage in cheap meshes.
  for(let i=0;i<350;i++){const cx=-810+r()*1270,cz=-990+r()*1980,cover=noise(cx*.009+31,cz*.008-17);if(cover<.27)continue;
    for(let k=0,n=6+Math.floor(r()*8);k<n;k++){const a=r()*TAU,rad=8+r()*41;tree(cx+Math.cos(a)*rad,cz+Math.sin(a)*rad,.52+r()*.58,10.4,Math.floor(r()*4));}
  }
  const batches=new Map(),node=h.group();
  for(const a of trees){
    const key=[Math.floor(a.x/185),Math.floor(a.z/185),a.k,a.d<74?1:0].join('/');
    if(!batches.has(key))batches.set(key,[]);batches.get(key).push(a);
  }
  for(const group of batches.values()){
    const model=models[group[0].k];
    for(const [geo,mat,kind] of [[model.wood,model.woodMat,'trunks'],[model.leaf,model.leafMat,'canopies']]){
      const inst=new T.Instances(geo,mat,group.length);inst.name='Texas live oak '+kind+' LOD '+model.lod;inst.receiveShadow=true;inst.castShadow=group[0].d<74;
      for(let i=0;i<group.length;i++){const a=group[i];node.position.set(a.x,a.y,a.z);node.rotation.y=a.yaw;
        node.scale.set(a.s,a.s*(a.hero?1.03:.87+.23*(i%3)/2),a.s);node.updateMatrix();inst.setMatrixAt(i,node.matrix);
        const tint=.89+.11*((i+a.k*7)%13)/12;inst.setColorAt(i,new T.Color(tint,tint,tint*.965));
      }
      inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true;inst.computeBoundingSphere?.();root.add(inst);
    }
  }
  // Soft AO-style ground contact is baked under the actual trees, independently
  // of the live directional shadow. This prevents distant roots from floating.
  const shadeMap=h.tex('Root and irregular oak canopy contact',256,256,(c,w,H)=>{
    const r=h.rng(1427),center=w*.5,radius=w*.5;
    const grad=c.createRadialGradient(center,center,1,center,center,radius);
    grad.addColorStop(0,'rgba(28,26,15,.83)');grad.addColorStop(.12,'rgba(34,29,18,.68)');
    grad.addColorStop(.30,'rgba(36,31,20,.45)');grad.addColorStop(.64,'rgba(38,34,23,.22)');
    grad.addColorStop(.87,'rgba(38,34,23,.055)');grad.addColorStop(1,'rgba(38,34,23,0)');
    c.fillStyle=grad;c.fillRect(0,0,w,H);
    // Soft canopy-cavity pockets give the shade an organic edge. Actual
    // directional shadows remain the dominant source of cast shadows.
    for(let i=0;i<24;i++){
      const a=r()*TAU,d=radius*(.22+r()*.48),x=center+Math.cos(a)*d,y=center+Math.sin(a)*d,reach=radius*(.10+r()*.13);
      const p=c.createRadialGradient(x,y,0,x,y,reach);p.addColorStop(0,'rgba(26,28,16,.14)');p.addColorStop(1,'rgba(26,28,16,0)');
      c.fillStyle=p;c.fillRect(x-reach,y-reach,reach*2,reach*2);
    }
  });
  const shadeMat=new T.Basic({map:shadeMap,transparent:true,depthWrite:false,side:T.double,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const shadeCells=new Map();
  for(const a of trees)if(a.d<110){
    const k=Math.floor(a.x/160)+','+Math.floor(a.z/160),radius=a.radius*.84;
    if(!shadeCells.has(k))shadeCells.set(k,{p:[],u:[],i:[]});
    const b=shadeCells.get(k),start=b.p.length/3;
    const cs=Math.cos(a.yaw),sn=Math.sin(a.yaw),segments=6;
    for(let j=0;j<segments;j++)for(let i=0;i<segments;i++){
      const u=i/(segments-1),v=j/(segments-1),localX=(u-.5)*radius*2,localZ=(v-.5)*radius*2;
      const x=a.x+localX*cs-localZ*sn,z=a.z+localX*sn+localZ*cs;
      b.p.push(x,t.groundAt(x,z)+.072,z);b.u.push(u,v);
      if(i&&j){const q=start+j*segments+i;b.i.push(q-segments-1,q-1,q-segments,q-1,q,q-segments);}
    }
  }
  for(const b of shadeCells.values())mesh(T,root,'Soft rooted oak contact shade',b.p,b.u,b.i,shadeMat);
  // Meadow edge: two genuinely close planting rows, backed by lower clumps
  // along wooded banks instead of a scattered sequence of isolated spheres.
  const groundBatches=new Map(),rockBatches=new Map();let flowerCount=0,plantCount=0,rockCount=0;
  function plant(x,z,kind,k,scaleY){
    const q=near(x,z);
    if(q.distance<t.wallOffset+k*.67+1.1||reserved(x,z,k*.42,false))return;
    const cell=Math.floor(x/170)+','+Math.floor(z/170)+','+kind;
    if(!groundBatches.has(cell))groundBatches.set(cell,{kind,items:[]});
    groundBatches.get(cell).items.push({x,z,y:t.groundAt(x,z)-.065,k,scaleY,yaw:r()*TAU});
    plantCount++;if(kind===8||kind===6||kind===7)flowerCount++;
  }
  function rock(x,z,size,kind){
    const q=near(x,z);
    if(q.distance<t.wallOffset+size+2.0||reserved(x,z,size,false))return;
    const cell=Math.floor(x/170)+','+Math.floor(z/170)+','+kind;
    if(!rockBatches.has(cell))rockBatches.set(cell,{kind,items:[]});
    rockBatches.get(cell).items.push({x,y:t.groundAt(x,z)-size*.14,z,k:size,scaleY:size*(.65+r()*.28),yaw:r()*TAU});rockCount++;
  }
  for(const side of [-1,1])for(let s=7;s<t.totalLength;s+=3.2+r()*2.4){
    const p=t.sampleAt(s),D=Math.hypot(p.right.x,p.right.z),dx=p.right.x/D,dz=p.right.z/D,
      cluster=noise(p.pos.x*.048+side*4,p.pos.z*.040+15),flowerBand=noise(p.pos.x*.019+side*5,p.pos.z*.027+41);
    for(let j=0;j<7;j++){
      const off=(j<3?15.9+r()*3.7:j<5?20+r()*6:28+r()*9),along=(r()-.5)*8.6,
        x=p.pos.x+dx*off*side-dz*along,z=p.pos.z+dz*off*side+dx*along;
      const pick=r(),kind=flowerBand>.43&&pick<.46?8:pick<.10?6:pick<.18?7:pick<.23&&cluster>.58?9:pick<.40?4:pick<.56?5:Math.floor(r()*4);
      const k=kind===9?.92+r()*.65:kind===8?1.0+r()*1.35:kind<4?1.15+r()*1.9:.84+r()*1.15;
      const tall=kind===8?k*.57:kind===9?k*.84:k*(kind<4?.60:.58);plant(x,z,kind,k,tall);
    }
    if(cluster>.53&&r()<.33){
      const off=19.8+r()*7,X=p.pos.x+dx*off*side,Z=p.pos.z+dz*off*side;
      rock(X,Z,1.7+r()*2.1,Math.floor(r()*3));
      for(let j=0;j<4;j++)plant(X+(r()-.5)*5,Z+(r()-.5)*5,j===0?9:j===1?8:Math.floor(r()*4),1.15+r()*1.35,.84+r()*.50);
    }
  }
  // The target camera views show a distinct, continuous planted verge at the
  // inland supply straight and the banked cattle return. Supplement the field
  // drifts with closely neighbouring native species right behind the barrier.
  // The locally surveyed clearance and existing pasture/road reservations
  // remain mandatory for every anchor, including at the banked road sections.
  for(const [fraction,side] of [[.00,-1],[.20,-1],[.40,-1],[.40,1],[.80,-1]]){
    for(let delta=-9;delta<=112;delta+=2.1+r()*1.5){
      const p=t.sampleAt((fraction*t.totalLength+delta+t.totalLength)%t.totalLength),D=Math.hypot(p.right.x,p.right.z),dx=p.right.x/D,dz=p.right.z/D,patch=noise(p.pos.x*.079,p.pos.z*.073);
      for(let j=0;j<7;j++){
        const off=t.wallOffset+(j<3?2.1+r()*2.7:j<5?4.5+r()*4.3:7.8+r()*5.2),along=(r()-.5)*5.2;
        const x=p.pos.x+dx*off*side-dz*along,z=p.pos.z+dz*off*side+dx*along;
        const kind=j<3&&patch>.31?8:j===4&&patch>.66?9:j===5?7:r()<.43?4:Math.floor(r()*4);
        const size=kind===8?1.7+r()*.95:kind===9?1.1+r()*.50:1.55+r()*1.25;
        plant(x,z,kind,size,size*(kind===8?.59:kind===9?.80:.70));
      }
    }
  }
  // Organic bank-foot scrub associates with oak groves farther from the road.
  for(const a of trees)if(a.d<150){
    for(let j=0,n=a.d<75?5:3;j<n;j++){
      const angle=TAU*r(),distance=a.radius*(.55+.52*r()),X=a.x+Math.cos(angle)*distance,Z=a.z+Math.sin(angle)*distance;
      const kind=r()<.33?8:Math.floor(r()*6),k=1.7+r()*2.8;plant(X,Z,kind,k,k*(kind===8?.48:.62));
    }
  }
  function renderBatches(groups,modelLookup,isRock=false){
    for(const {kind,items} of groups.values()){
      const {geometry,material}=modelLookup(kind),inst=new T.Instances(geometry,material,items.length);
      inst.name=isRock?'Weathered Texas limestone shelves':'Native Texas field edge, cutout botanical variety '+kind;
      inst.receiveShadow=true;inst.castShadow=isRock;
      for(let i=0;i<items.length;i++){const a=items[i];node.position.set(a.x,a.y,a.z);node.rotation.y=a.yaw;node.scale.set(a.k,a.scaleY,a.k);node.updateMatrix();inst.setMatrixAt(i,node.matrix);
        const tint=.90+.10*((i+kind*3)%11)/10;inst.setColorAt(i,new T.Color(tint,tint,tint*.98));
      }
      inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true;inst.computeBoundingSphere?.();root.add(inst);
    }
  }
  renderBatches(groundBatches,k=>plants[k]);
  renderBatches(rockBatches,k=>({geometry:stone.models[k],material:stone.stone}),true);
  const tex=new Set([...t.stampedeLandscapeTextures,...models.flatMap(m=>[m.woodMat.map,m.woodMat.bumpMap,m.leafMat.map]),...plants.map(p=>p.material.map),stone.stone.map,stone.stone.bumpMap]);
  t.stampedeLandscapeReady=Promise.all([...tex].map(m=>m.stampedeReady).filter(Boolean));
  t.stampedeTerrain={...t.stampedeTerrain,trees:trees.length,nearOaks:trees.filter(a=>a.d<75).length,wildflowerClumps:flowerCount,botanicalClumps:plantCount,limestoneOutcrops:rockCount,heroOaks:heroes};
}
