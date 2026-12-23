// Original vehicle, masonry and waterfront scenery construction utilities.
// These apply only to Motor City and Port Liberty, not the racing geometry.

// Join finished static parts with the same material into one indexed mesh.
// The transforms are baked into positions and normals before the joins.
export function batch(T,h,source){
  source.updateMatrixWorld(true);
  const parts=new Map();
  source.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const material=mesh.material;
    if(!parts.has(material))parts.set(material,{p:[],n:[],u:[],c:[],ix:[],cast:false,receive:false});
    const data=parts.get(material),geo=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    data.cast||=mesh.castShadow;data.receive||=mesh.receiveShadow;
    const p=geo.getAttribute('position'),n=geo.getAttribute('normal'),u=geo.getAttribute('uv');
    const k=data.p.length/3;
    for(let i=0;i<p.count;i++){
      data.p.push(p.getX(i),p.getY(i),p.getZ(i));
      data.n.push(n?.getX(i)??0,n?.getY(i)??1,n?.getZ(i)??0);
      data.u.push(u?.getX(i)??0,u?.getY(i)??0);const c=geo.attributes.color;if(c)data.c.push(c.getX(i),c.getY(i),c.getZ(i));
    }
    if(geo.index){for(let i=0;i<geo.index.count;i++)data.ix.push(k+geo.index.getX(i));}
    else for(let i=0;i<p.count;i++)data.ix.push(k+i);
    geo.dispose();
    mesh.geometry.dispose();
  });
  const g=h.group();
  for(const [material,data] of parts){
    const geo=new T.Geometry();
    geo.setAttribute('position',new T.Attribute(data.p,3));
    geo.setAttribute('normal',new T.Attribute(data.n,3));
    geo.setAttribute('uv',new T.Attribute(data.u,2));
    if(data.c.length)geo.setAttribute('color',new T.Attribute(data.c,3));geo.setIndex(data.ix);
    const mesh=h.mesh(g,geo,material);mesh.castShadow=data.cast;mesh.receiveShadow=data.receive;
  }
  return g;
}

// A smooth, actual round tube following a curved centerline in three dimensions.
// Used for exhaust manifolds, cables, boat fittings and decorative bent metal.
export function sweep(T,h,g,points,radius,mat,segments=10){
  const p=[],uv=[],ix=[];
  const centers=points.map(a=>new T.Vec(...a));
  let prev=centers[0];let distance=0;
  for(let i=0;i<centers.length;i++){
    const c=centers[i];
    const r=typeof radius==='function'?radius(i/(centers.length-1)):radius;
    const tangent=centers[Math.min(i+1,centers.length-1)].clone().sub(centers[Math.max(i-1,0)]).normalize();
    const ref=Math.abs(tangent.y)>.85?new T.Vec(0,0,1):new T.Vec(0,1,0);
    const right=tangent.clone().cross(ref).normalize();
    const up=right.clone().cross(tangent).normalize();
    if(i)distance+=c.distanceTo(prev);prev=c;
    for(let j=0;j<=segments;j++){
      const a=j*Math.PI*2/segments;
      const v=c.clone().addScaledVector(right,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r);
      p.push(v.x,v.y,v.z);uv.push(j/segments,distance/Math.max(1,r*8));
      if(i&&j){const k=i*(segments+1)+j;ix.push(k-segments-2,k-1,k,k-segments-2,k,k-segments-1);}
    }
  }
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(p,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  return h.mesh(g,geo,mat);
}

// Six joined rounded face patches. Analytical vertex normals match along
// their shared edge, giving castings continuous fillets around all corners.
export function roundBox(T,h,g,w,hh,d,x,y,z,fillet,material){
  const half=[w/2,hh/2,d/2],r=Math.min(fillet,...half.map(a=>a*.45)),core=half.map(a=>a-r);
  const p=[],normals=[],uv=[],ix=[];
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
    const a=(axis+1)%3,b=(axis+2)%3;
    function coordinates(s){return [-s,-s+r*.24,-s+r*.65,-s+r,s-r,s-r*.65,s-r*.24,s];}
    const U=coordinates(half[a]),V=coordinates(half[b]),start=p.length/3;
    for(let j=0;j<V.length;j++)for(let i=0;i<U.length;i++){
      const outer=[0,0,0];outer[axis]=half[axis]*sign;outer[a]=U[i];outer[b]=V[j];
      const inner=outer.map((q,k)=>Math.max(-core[k],Math.min(core[k],q)));
      const n=new T.Vec(...outer.map((q,k)=>q-inner[k])).normalize();
      p.push(inner[0]+n.x*r,inner[1]+n.y*r,inner[2]+n.z*r);normals.push(n.x,n.y,n.z);
      uv.push((U[i]+half[a])/(2*half[a]),(V[j]+half[b])/(2*half[b]));
      if(i&&j){const k=start+j*U.length+i,pre=k-U.length;
        if(sign>0)ix.push(pre-1,pre,k,pre-1,k,k-1);else ix.push(pre-1,k,pre,pre-1,k-1,k);}
    }
  }
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(p,3));geo.setAttribute('normal',new T.Attribute(normals,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);
  return h.mesh(g,geo,material,x,y,z);
}

export function bezier4(a,b,c,d,n=12){
  return Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return a.map((_,j)=>u*u*u*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*d[j]);});
}

// Four beveled rectangular corners, side UVs and true thickness. The chamfer
// responds to directional light on the shiny machinery and cornices.
export function chamferBox(T,h,g,w,hh,d,x,y,z,bevel,mat){
  const X=w/2,Y=hh/2,Z=d/2,B=Math.min(bevel,X*.4,Y*.4);
  const pts=[[-X+B,-Y], [X-B,-Y],[X,-Y+B],[X,Y-B],[X-B,Y],[-X+B,Y],[-X,Y-B],[-X,-Y+B]];
  const p=[],uv=[],ix=[];
  function vert(a,b,c,u,v){const k=p.length/3;p.push(a,b,c);uv.push(u,v);return k;}
  for(const sign of [-1,1]){
    const center=vert(0,0,sign*Z,.5,.5);
    const base=p.length/3;
    for(const [a,b] of pts)vert(a,b,sign*Z,(a+X)/w,(b+Y)/hh);
    for(let j=0;j<8;j++){
      const a=base+j,b=base+(j+1)%8;
      if(sign>0)ix.push(center,a,b);else ix.push(center,b,a);
    }
  }
  for(let j=0;j<8;j++){
    const a=pts[j],b=pts[(j+1)%8];
    const k=vert(a[0],a[1],-Z,0,0);vert(b[0],b[1],-Z,1,0);vert(b[0],b[1],Z,1,1);vert(a[0],a[1],Z,0,1);
    ix.push(k,k+1,k+2,k,k+2,k+3);
  }
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(p,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  return h.mesh(g,geo,mat,x,y,z);
}

// A surface specific tiled glass panel (painted frames, mullions, reflections,
// occasional blind slats and dark floors) used in the far high-rise facades.
export function glazing(h,key,columns,rows,tint='#45616f'){
  const map=h.tex('urban-glazing:'+key,512,1024,(c,w,hh)=>{
    const r=h.rng(key.length*143+columns*14+rows);
    c.fillStyle='#b9ad95';c.fillRect(0,0,w,hh);
    const width=w/columns,height=hh/rows;
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
      const x=i*width,y=j*height;
      c.fillStyle='#524b46';c.fillRect(x+width*.10,y+height*.07,width*.80,height*.82);
      const grad=c.createLinearGradient(x,y,x+width,y+height);
      grad.addColorStop(0,'#a1c3d6');grad.addColorStop(.37,tint);grad.addColorStop(1,r()<.12?'#b1a17b':'#243d4c');
      c.fillStyle=grad;c.fillRect(x+width*.16,y+height*.15,width*.68,height*.66);
      c.fillStyle='#d9d7cb';c.fillRect(x+width*.48,y+height*.12,width*.045,height*.7);
      c.fillStyle='#c9c4b744';c.fillRect(x+width*.17,y+height*.45,width*.67,height*.034);
      c.fillStyle='#ece3df24';c.beginPath();c.moveTo(x+width*.19,y+height*.2);c.lineTo(x+width*.64,y+height*.15);c.lineTo(x+width*.36,y+height*.75);c.lineTo(x+width*.16,y+height*.78);c.fill();
      if(r()<.18){c.fillStyle='#d8c7a1';for(let j=0;j<5;j++)c.fillRect(x+width*.53,y+height*(.2+j*.09),width*.27,height*.025);}
      c.fillStyle='#d3c7a8';c.fillRect(x,y+height*.91,width,height*.09);
      c.fillStyle='#6a626052';c.fillRect(x+width*.06,y+height*.895,width*.88,height*.04);
    }
  });
  return h.mat(0xffffff,'paint',{map});
}

// All window side faces receive consistent window-scale proportions, unlike a
// geometry-wide tiling that changes at each side. The main body provides depth.
export function facade(T,h,g,w,hh,d,x,y,z,body,map){
  h.box(g,w,hh,d,x,y,z,body);
  h.face(g,w-.6,hh-.7,x,y,z+d/2+.032,map);
  h.face(g,w-.6,hh-.7,x,y,z-d/2-.032,map,Math.PI);
  h.face(g,d-.6,hh-.7,x+w/2+.032,y,z,map,Math.PI/2);
  h.face(g,d-.6,hh-.7,x-w/2-.032,y,z,map,-Math.PI/2);
}

// Rectangular building frontage with segment-specific artwork and shadowed
// window apertures, sill and lintel overlays at actual structural positions.
export function factoryWindow(h,g,w,hh,x,y,z,frame,glass){
  h.box(g,w+.36,hh+.36,.45,x,y,z-.04,frame);
  h.face(g,w,hh,x,y,z+.20,glass);
  h.box(g,w+.50,.22,.52,x,y-hh/2-.11,z+.12,frame);
  for(const m of [-1,1])h.box(g,.12,hh,.18,x+m*w/6,y,z+.23,frame);
  h.box(g,w,.12,.18,x,y+.02,z+.23,frame);
}

export function lamp(h,g,x,z,height,metal,light){
  h.cyl(g,.18,.32,height,x,height/2,z,metal,9);
  h.beam(g,[x,height-.25,z],[x,height+.12,z+1.7],.17,metal,8);
  h.box(g,.65,.25,1.25,x,height,z+1.55,metal);
  h.box(g,.53,.08,1.02,x,height-.15,z+1.55,light);
}

// The two industrial/urban courses get a continuous roadside sidewalk and
// human-scale streetscape. It follows the measured verge, outside the road
// clearance; surrounding districts can still be read above it at race speed.
export function urbanVerge(kit,m,key){
  const {T,h,t,groundAt,nearest}=kit;
  const concreteMap=h.tex(key+'-sidewalk-slab',512,512,(c,w,hh)=>{
    const r=h.rng(57261);c.fillStyle='#b5ad96';c.fillRect(0,0,w,hh);
    for(let y=0;y<hh;y+=128)for(let x=0;x<w;x+=128){c.fillStyle=['#c5bfae','#b7b2a1','#c8c0ac','#a8a395'][Math.floor(r()*4)];c.fillRect(x+2,y+2,124,124);c.fillStyle='#e0dacc88';c.fillRect(x+3,y+3,122,2);c.fillStyle='#625f565e';c.fillRect(x+3,y+126,122,1);}
    for(let i=0;i<2100;i++){c.fillStyle=i%2?'#5f605120':'#fff8dc35';c.fillRect(r()*w,r()*hh,.65+r()*3,.6+r()*2);}
  });
  concreteMap.wrapS=concreteMap.wrapT=T.repeat;
  const sidewalk=new T.Lit({map:concreteMap,color:0xffffff,side:T.double}),curb=new T.Lit({color:0xcfcaba,side:T.double});
  const foliage=h.tex(key+'-street-leaf',256,256,(c,w,hh)=>{
    const r=h.rng(51939);c.clearRect(0,0,w,hh);
    for(let i=0;i<260;i++){
      const angle=r()*Math.PI*2,rad=Math.sqrt(r()),lobes=1+.16*Math.sin(angle*5+.8);
      const x=w*.5+Math.cos(angle)*rad*w*.41*lobes,y=hh*.5+Math.sin(angle)*rad*hh*.39*lobes;
      const a=r()*Math.PI*2,wide=3.7+r()*6.6,long=7.5+r()*11.1;
      c.save();c.translate(x,y);c.rotate(a);
      c.fillStyle=['#a9c064','#7e9f46','#597e38','#315833','#74934b'][i%5];
      c.beginPath();c.moveTo(0,-long);c.bezierCurveTo(wide*.9,-long*.56,wide*.95,long*.46,0,long);c.bezierCurveTo(-wide,long*.48,-wide*.86,-long*.54,0,-long);c.fill();
      c.strokeStyle='#dcdfa260';c.lineWidth=.8;c.beginPath();c.moveTo(0,-long*.80);c.lineTo(0,long*.79);c.stroke();c.restore();
    }
  });
  const leaves=[new T.Lit({map:foliage,color:0xb9d296,alphaTest:.38,side:T.double}),new T.Lit({map:foliage,color:0x97ae65,alphaTest:.38,side:T.double})],bark=h.mat(0x77674d,'bark'),soil=h.mat(0x716144,'concrete'),grass=h.mat(0x73974c,'leaf');
  const liberty=key==='liberty',waterAt=(f,s)=>liberty&&([[.142,.249,1],[.36,.497,-1],[.535,.65,1]].some(([a,b,side])=>s===side&&f>=a&&f<=b));
  const samples=t.samples.filter((_,i)=>i%3===0),rows=[...samples,samples[0]];
  const p=[],u=[],ix=[],cp=[],cu=[],ci=[];
  const q=(out,uv,idx,a,b,c,d,scale=1)=>{const i=out.length/3;for(const o of[a,b,c,d]){out.push(o.x,o.y,o.z);uv.push(o.x/scale,o.z/scale);}idx.push(i,i+1,i+2,i,i+2,i+3);};
  const at=(r,side,d)=>{const v=r.pos.clone().addScaledVector(new T.Vec(r.right.x,0,r.right.z).normalize(),side*(t.wallOffset+d));v.y=groundAt(v.x,v.z)+.15;return v;};
  for(let i=1;i<rows.length;i++)for(const side of [-1,1]){
    const a=rows[i-1],b=rows[i],fraction=a.s/t.totalLength,far=waterAt(fraction,side)?3.6:7.1;
    const A=at(a,side,1.7),B=at(b,side,1.7),C=at(b,side,far),D=at(a,side,far);
    if(Math.min(...[A,B,C,D].map(v=>nearest(v.x,v.z).distance))<t.wallOffset+1.1)continue;
    q(p,u,ix,A,B,C,D,6.4);
    const lowA=A.clone(),lowB=B.clone(),highA=A.clone(),highB=B.clone();lowA.y-=.24;lowB.y-=.24;highA.y+=.08;highB.y+=.08;
    q(cp,cu,ci,lowA,highA,highB,lowB,3.2);
  }
  for(const [positions,uv,indices,mat] of [[p,u,ix,sidewalk],[cp,cu,ci,curb]]){
    const geometry=new T.Geometry();geometry.setAttribute('position',new T.Attribute(positions,3));geometry.setAttribute('uv',new T.Attribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,mat);mesh.receiveShadow=true;mesh.name=key+' continuous street pavement';t.group.add(mesh);
  }
  function tree(g,variant){
    const height=8.7+variant*.66,lean=(variant-1)*.29;
    sweep(T,h,g,bezier4([0,0,0],[lean,.35*height,0],[-lean*.56,height*.62,.25],[lean*.6,height*.9,.1],12),a=>.47*(1-a)*.9+.09,m.bark||bark,10);
    const forms=[[-1.65,.73,0],[1.50,.77,.38],[-.35,.96,-.25],[.16,.68,-1.35],[.38,.70,1.35]];
    for(let i=0;i<forms.length;i++){
      const [x,f,z]=forms[i],target=[x*(.88+.17*variant),height*f,z*(1.12-.07*variant)];
      sweep(T,h,g,bezier4([lean,height*.43+i*.045,0],[target[0]*.34,height*.59,target[2]*.32],[target[0]*.68,height*.67,target[2]*.69],target,7),a=>.19*(1-a)+.044,bark,8);
      // Multiple independently rotated cutout leaf sprays form each crown
      // lobe in volume. Their leafy edges avoid a faceted solid-ball outline.
      const r=1.6+(i%3)*.18;
      for(let k=0;k<7;k++){
        const theta=k*2.4+i*.71+variant*.52,off=k<5?.72:.29;
        const p=[target[0]+Math.cos(theta)*off,target[1]+Math.sin(k*1.5+i)*.48,target[2]+Math.sin(theta)*off];
        const card=h.face(g,r*(1.8+.19*Math.sin(k)),r*(1.67+.14*variant),...p,leaves[(i+variant+k)%2],theta);
        card.rotation.x=.42*Math.sin(theta+k*.7);card.rotation.z=.30*Math.sin(k*2.01+i);card.castShadow=false;
      }
    }
  }
  const buckets=Array.from({length:8},()=>h.group());
  let trees=0,lamps=0;
  for(let distance=25;distance<t.totalLength-15;distance+=42){
    const fraction=distance/t.totalLength,side=Math.floor(distance/42)%2?1:-1,water=waterAt(fraction,side);
    const r=t.sampleAt(distance),point=at(r,side,water?3.15:6.2);point.y-=.12;
    if(nearest(point.x,point.z).distance<t.wallOffset+2.0)continue;
    const group=buckets[Math.min(7,Math.floor(fraction*8))];
    const rel=h.group();lamp(h,rel,0,0,6.5,m.dark,m.light);rel.position.copy(point);rel.rotation.y=Math.atan2(-side*r.right.x,-side*r.right.z);group.add(rel);lamps++;
    const primary=t.newTrackArt.records.some(record=>record.side===side&&record.radius>20&&((record.fraction-fraction+1)%1)<.068);
    if(water||primary||(Math.floor(distance/42)%3===0))continue;
    const pos=at(r,side,10.6);pos.y-=.15;
    if(nearest(pos.x,pos.z).distance<t.wallOffset+7.5)continue;
    const element=h.group();tree(element,trees%3);h.box(element,3.25,.27,3.1,0,.11,0,soil);h.box(element,2.9,.12,2.78,0,.30,0,grass);element.position.copy(pos);
    group.add(element);trees++;
  }
  for(const g of buckets)if(g.children.length)t.group.add(batch(T,h,g));
  t.newTrackArt.urbanVerge={trees,lamps};
}
