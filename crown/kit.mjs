import {createHelpers} from './helper.mjs';

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
const TAU=Math.PI*2;

// Distinct environmental material and elevation profiles. The road samples
// are read only; broad relief begins well behind the roadside installations.
const themes={
  motor:{palette:['#575957','#aaa69b','#73746e','#444b4b','#beb7a9'],relief:2,texture:'pavement',sky:0xb5d4e0,fog:0xb6cbd1,fogNear:230,fogFar:950},
  stampede:{palette:['#b59b55','#d3b772','#806e3d','#e5cb88','#9a8147'],relief:9,texture:'grass',sky:0xaadbeb,fog:0xcce0d5,fogNear:290,fogFar:1500},
  pines:{palette:['#506d32','#779549','#354f31','#9fa758','#765f38'],relief:44,texture:'grass',sky:0xa6cfed,fog:0xaecac9,fogNear:300,fogFar:1350},
  beach:{palette:['#e3d5a4','#fff2c7','#b8b57a','#dbc58f','#d0bc85'],relief:3,texture:'sand',sky:0xa5e0f1,fog:0xc0e9ed,fogNear:300,fogFar:1500},
  redrock:{palette:['#bb6d40','#da9a5b','#814433','#e4a878','#9b5739'],relief:67,texture:'sand',sky:0xb4d9ec,fog:0xd7c5b2,fogNear:290,fogFar:1500},
  liberty:{palette:['#716d65','#b0a79b','#555961','#a29a8b','#d6cfb9'],relief:1,texture:'pavement',sky:0xbacfe7,fog:0xb5cad7,fogNear:220,fogFar:1000},
  crown:{palette:['#789548','#a1b759','#496f35','#c2c47c','#7d7347'],relief:127,texture:'grass',sky:0xadd9ef,fog:0xc0d9d4,fogNear:260,fogFar:1300},
  glacier:{palette:['#7a866d','#a0a89b','#515b5f','#d0d6ca','#6d796b'],relief:95,texture:'alpine',sky:0xa8cee9,fog:0xbdcdd9,fogNear:300,fogFar:1800}
};

const atmosphere={
  motor:['#3d73a6','#77a7c4','#dbc9a8','#c8d1c9','#e8dbbd',.14],
  stampede:['#547db5','#9caebe','#f0be81','#dbcaa7','#ffe5ac',.25],
  pines:['#367fb9','#72b6da','#c8dbcf','#a7c3c3','#fff7d7',.32],
  beach:['#218dc5','#63c8df','#d2f0e9','#b1dae0','#fff0bb',.7],
  redrock:['#5b70ad','#bfabc2','#ffd09b','#d6b7a1','#fff0bc',.18],
  liberty:['#467ba9','#8fb1d1','#d9e0db','#bacfda','#f8e6bc',.82],
  crown:['#192447','#6d305f','#ffb154','#ef8a49','#fff5ae',.277],
  glacier:['#387bb4','#82bada','#e0f0ed','#c1d8df','#fbf5dd',.67]
};

function nearestRoute(t){
  // Spatial bins keep nearest-edge decisions inexpensive even on Glacier.
  const size=56,grid=new Map(),samples=t.samples;
  const put=(r,i)=>{const key=Math.floor(r.pos.x/size)+','+Math.floor(r.pos.z/size);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(i);};
  for(let i=0;i<samples.length;i+=3)put(samples[i],i);
  return (x,z)=>{
    const ix=Math.floor(x/size),iz=Math.floor(z/size);let best=null,bestD=Infinity;
    for(let ring=0;ring<=4;ring++){
      for(let a=-ring;a<=ring;a++)for(let b=-ring;b<=ring;b++){
        if(ring&&Math.max(Math.abs(a),Math.abs(b))!==ring)continue;
        const list=grid.get((ix+a)+','+(iz+b));if(!list)continue;
        for(const i of list){const p=samples[i].pos,d=(x-p.x)**2+(z-p.z)**2;if(d<bestD){bestD=d;best=i;}}
      }
      if(best!==null&&Math.sqrt(bestD)<Math.max(0,ring-1)*size)break;
    }
    if(best===null)for(let i=0;i<samples.length;i+=6){const p=samples[i].pos,d=(x-p.x)**2+(z-p.z)**2;if(d<bestD){bestD=d;best=i;}}
    // Refine on the original, not decimated route for exact near-road grading.
    const seed=best;
    for(let k=-6;k<=6;k++){const i=(seed+k+samples.length)%samples.length,p=samples[i].pos,d=(x-p.x)**2+(z-p.z)**2;if(d<bestD){bestD=d;best=i;}}
    return {row:samples[best],distance:Math.sqrt(bestD)};
  };
}

function groundTexture(h,theme,key){
  const texture=h.tex('new-track-ground-'+key,768,768,(c,w,height)=>{
    const rand=h.rng(57811+key.length*137),colors=theme.palette;
    c.fillStyle=colors[0];c.fillRect(0,0,w,height);
    for(let i=0;i<1100;i++){
      const x=rand()*w,y=rand()*height,a=10+rand()*70,b=a*(.38+rand()*.76);
      c.globalAlpha=.11+rand()*.18;c.fillStyle=colors[1+i%(colors.length-1)];c.beginPath();c.ellipse(x,y,a,b,rand()*TAU,0,TAU);c.fill();
    }
    c.globalAlpha=1;
    for(let i=0;i<18000;i++){
      const x=rand()*w,y=rand()*height,a=.6+rand()*2.2,b=theme.texture==='grass'?2+rand()*8:.65+rand()*2.5;
      c.fillStyle=colors[1+i%(colors.length-1)]+(i%3?'42':'70');
      if(theme.texture==='grass'||theme.texture==='alpine'){
        c.lineWidth=a;c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rand()-.5)*3,y-b);c.stroke();
      }else c.fillRect(x,y,a,b);
    }
    if(theme.texture==='pavement'){
      c.strokeStyle=colors[2]+'7b';c.lineWidth=2;
      for(let i=0;i<18;i++){const x=rand()*w,y=rand()*height;c.beginPath();c.moveTo(x,y);c.lineTo(x+15+rand()*80,y+(rand()-.5)*12);c.stroke();}
    }
  });
  texture.wrapS=texture.wrapT=h.T.repeat;texture.anisotropy=8;return texture;
}

function terrain(T,t,h,key,theme,nearest){
  const margin=theme.relief>40?490:330,spacing=theme.relief>45?17:15;
  const minX=t.bounds.minX-margin,maxX=t.bounds.maxX+margin,minZ=t.bounds.minZ-margin,maxZ=t.bounds.maxZ+margin;
  const nx=Math.ceil((maxX-minX)/spacing),nz=Math.ceil((maxZ-minZ)/spacing);
  const at=(x,z)=>{
    const {row,distance:d}=nearest(x,z),side=((x-row.pos.x)*row.right.x+(z-row.pos.z)*row.right.z)>=0?1:-1;
    const edgeY=row.pos.y+row.right.y*t.wallOffset*side;
    // Exactly under both banked edges. On the high side the retaining wall
    // still has a proper visible face; the surrounding plateau meets its toe.
    if(d<t.wallOffset+3)return Math.min(edgeY,row.pos.y-Math.abs(row.right.y)*t.wallOffset)-.4;
    const a=ease((d-t.wallOffset-48)/150);
    const regional=(Math.sin(x*.0067+Math.cos(z*.0039)*1.3)*.34+Math.cos(z*.008+x*.0017)*.28+Math.sin((x+z)*.012)*.15+.55);
    const distant=theme.relief*(regional+.04)*a;
    const near=edgeY-.45+(d-t.wallOffset)*.013*Math.sin(row.s*.012+side*1.3)*ease((d-t.wallOffset)/55);
    let y=near+distant*(side<0?.08:1);
    // Avoid a cliff-like green wall behind the racing safety wall on banking.
    if(d<t.wallOffset+38)y=Math.min(y,row.pos.y+Math.abs(row.right.y)*t.wallOffset+.8);
    // Three Pines' lake has a deliberately graded basin. Only exterior
    // terrain responds; the surveyed roadway and safety shoulder stay intact.
    if(key==='pines'&&d>t.wallOffset+20){
      const dx=x+605.129,dz=z-80.574,c=Math.cos(-2.814),s=Math.sin(-2.814);
      const u=(c*dx-s*dz)/82,v=(s*dx+c*dz)/65,rad=Math.hypot(u,v);
      const blend=(1-ease((rad-1.03)/.32))*ease((d-t.wallOffset-20)/10);
      y=y+(3.5-y)*blend;
    }
    if(key==='pines'&&side===-1&&d>t.wallOffset+3){
      const f=row.s/t.totalLength,lap=ease((f-.41)/.025)*ease((.58-f)/.02);
      const edge=ease((d-t.wallOffset-3)/18),outer=ease((210-d)/40);
      const blend=lap*edge*outer;
      y+=(3.5-y)*blend;
    }
    if(key==='beach'&&d>t.wallOffset+14){
      const dx=x+903.007,dz=z-60.350,c=Math.cos(2.22787),s=Math.sin(2.22787);
      const u=(c*dx-s*dz)/135,v=(s*dx+c*dz)/98,rad=Math.hypot(u,v);
      const blend=(1-ease((rad-1.03)/.25))*ease((d-t.wallOffset-14)/10);
      y*=1-blend;
    }
    if(key==='beach'&&side===1&&d>t.wallOffset+3){
      const f=row.s/t.totalLength,lap=ease((f-.43)/.025)*ease((.60-f)/.025);
      const edge=ease((d-t.wallOffset-3)/11),outer=ease((240-d)/40),blend=lap*edge*outer;
      y+=(-.20-y)*blend;
    }
    return y;
  };
  const ys=new Float32Array((nx+1)*(nz+1)),positions=[],uv=[],indices=[],shade=[];
  const tint=new T.Color();
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=minX+(maxX-minX)*i/nx,z=minZ+(maxZ-minZ)*j/nz;let y=at(x,z);
    // Coarse grid stays safely under the race surface. Accurate wall-side
    // ribbons below subsequently close the near-edge gap.
    const {row,distance}=nearest(x,z);
    if(distance<t.wallOffset+spacing*1.3)y=Math.min(y,row.pos.y-Math.abs(row.right.y)*t.wallOffset-1.15);
    ys[j*(nx+1)+i]=y;positions.push(x,y,z);uv.push(x/42,z/42);
    const value=.84+.12*Math.sin(x*.019+z*.008)*Math.cos(z*.011)+.10*Math.sin(z*.031+x*.013);
    tint.setRGB(value,value,value);shade.push(tint.r,tint.g,tint.b);
    if(i&&j){const a=j*(nx+1)+i;indices.push(a-nx-2,a-1,a-nx-1,a-1,a,a-nx-1);}
  }
  const interpolate=(x,z)=>{
    const xx=(x-minX)/(maxX-minX)*nx,zz=(z-minZ)/(maxZ-minZ)*nz;
    if(xx<0||zz<0||xx>=nx||zz>=nz)return at(x,z);
    const i=Math.floor(xx),j=Math.floor(zz),u=xx-i,v=zz-j,k=j*(nx+1)+i;
    const a=ys[k],b=ys[k+1],c=ys[k+nx+1],d=ys[k+nx+2];
    return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
  };
  const material=new T.Lit({map:groundTexture(h,theme,key),vertexColors:true,side:T.double});
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(positions,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setAttribute('color',new T.Attribute(shade,3));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);mesh.name=key+' complete landscape';mesh.receiveShadow=true;t.group.add(mesh);

  // Continuous, detailed ground along both track edges, using the measured
  // bank frame as the first vertex. Avoid any change to the actual track mesh.
  const edgeMaterial=new T.Lit({map:material.map,side:T.double});
  const bands=[.34,4,12,25,41];
  for(const side of [-1,1]){
    const vp=[],u=[],ix=[],rows=t.samples;
    for(let i=0;i<=rows.length;i++){
      const r=rows[i%rows.length],axis=new T.Vec(r.right.x,0,r.right.z).normalize();
      const edge=r.pos.clone().addScaledVector(r.right,t.wallOffset*side);
      for(let j=0;j<bands.length;j++){
        const p=edge.clone().addScaledVector(axis,bands[j]*side),far=interpolate(p.x,p.z);
        const y=j===0?edge.y-.14:j===bands.length-1?far-.04:edge.y-.18+(far-edge.y)*ease(bands[j]/41);
        vp.push(p.x,y,p.z);u.push(p.x/42,p.z/42);
        if(i&&j){const a=i*bands.length+j;ix.push(a-bands.length-1,a-1,a-bands.length,a-1,a,a-bands.length);}
      }
    }
    const strip=new T.Geometry();strip.setAttribute('position',new T.Attribute(vp,3));strip.setAttribute('uv',new T.Attribute(u,2));strip.setIndex(ix);strip.computeVertexNormals();
    const obj=new T.Mesh(strip,edgeMaterial);obj.name=key+' detailed verges';obj.receiveShadow=true;t.group.add(obj);
  }
  return (x,z)=>{
    const {row,distance}=nearest(x,z),side=((x-row.pos.x)*row.right.x+(z-row.pos.z)*row.right.z)>=0?1:-1;
    const edge=row.pos.y+row.right.y*t.wallOffset*side,d=distance-t.wallOffset,far=interpolate(x,z);
    if(d>=0&&d<41)return Math.max(far,edge-.18+(far-edge)*ease(d/41));
    return far;
  };
}

function sky(T,t,h,key,theme){
  const [top,middle,horizon,below,sun,sunX]=atmosphere[key];
  const map=h.tex('new-track-sky-'+key,4096,2048,(c,w,height)=>{
    const grad=c.createLinearGradient(0,0,0,height);
    grad.addColorStop(0,top);grad.addColorStop(.27,middle);grad.addColorStop(.50,horizon);grad.addColorStop(.66,below);grad.addColorStop(1,below);c.fillStyle=grad;c.fillRect(0,0,w,height);
    const random=h.rng(53170+key.charCodeAt(0)*512);
    // Atmospheric, long wispy cloud banks occupy the portion of sky actually
    // visible in a Chase Cam instead of dots near the dome zenith.
    for(let cloud=0;cloud<328;cloud++){
      const cx=random()*w,cy=height*(.296+random()*.17),wide=65+random()*160,hh=4+random()*10;
      for(let i=0;i<34;i++){
        const x=cx+(random()-.5)*wide,y=cy+(random()-.5)*hh,r=5+random()*15;
        // Stretch the haze without drawing hard-edged inflated circles.
        c.save();c.translate(x,y);c.scale(2.4,.48);const puff=c.createRadialGradient(0,0,0,0,0,r);
        puff.addColorStop(0,'#ffb07f88');puff.addColorStop(.5,'#822f5745');puff.addColorStop(1,'#ffffff00');c.fillStyle=puff;c.fillRect(-r,-r,2*r,2*r);c.restore();
      }
    }
    const warm=key==='crown'||key==='redrock'||key==='stampede',sx=sunX*w,sy=height*(warm?.436:.385),r=warm?140:26;
    const glow=c.createRadialGradient(sx,sy,0,sx,sy,r*1.7);glow.addColorStop(0,sun+'bc');glow.addColorStop(.40,sun+'20');glow.addColorStop(1,sun+'00');c.fillStyle=glow;c.fillRect(sx-r*1.7,sy-r*1.7,r*3.4,r*3.4);
    c.fillStyle=sun;c.beginPath();c.ellipse(sx,sy,r*.136,r*.136,0,0,TAU);c.fill();
  });
  const material=new T.Basic({map,side:T.back,depthWrite:false,fog:false});
  // A camera-centered skydome stays inside the stock 1800m camera far plane
  // throughout all eight routes. No camera, fog physics or scene-scale change.
  const dome=new T.Mesh(new T.Sphere(1200,64,24),material);dome.name=key+' atmospheric horizon';dome.renderOrder=-10;dome.frustumCulled=false;
  dome.onBeforeRender=(_renderer,_scene,camera)=>{dome.position.copy(camera.position);dome.updateMatrixWorld(true);};
  t.group.add(dome);
}

export function createTrackKit(T,t,key){
  const h=createHelpers(T),theme=themes[key],nearest=nearestRoute(t),groundAt=terrain(T,t,h,key,theme,nearest);
  sky(T,t,h,key,theme);
  t.groundAt=groundAt;
  const records=[],updates=[],random=h.rng(192718+key.charCodeAt(0)*201);
  const point=(fraction,side,offset)=>{
    const r=t.sampleAt(fraction*t.totalLength),axis=new T.Vec(r.right.x,0,r.right.z).normalize();
    const p=r.pos.clone().addScaledVector(axis,side*offset);p.y=groundAt(p.x,p.z);return p;
  };
  const mount=(name,fraction,side,offset,radius,group,opts={})=>{
    const scale=opts.scale??1,clearRadius=radius*scale,target=t.sampleAt(fraction*t.totalLength-(opts.lookback??90)).pos;
    let center,clearance,actual=Math.max(offset,t.wallOffset+clearRadius+2.5);
    for(let i=0;i<33;i++){
      center=point(fraction,side,actual);clearance=nearest(center.x,center.z).distance-clearRadius-t.wallOffset;
      if(clearance>=2)break;
      actual+=4;
    }
    if(clearance<2){console.warn(key+' site skipped: '+name+' clearance '+clearance.toFixed(2));return null;}
    group.name=name;group.position.set(center.x,center.y+(opts.y??0),center.z);
    group.rotation.y=Math.atan2(target.x-center.x,target.z-center.z)+(opts.yaw??0);group.scale.setScalar(scale);
    t.group.add(group);
    records.push({name,fraction,station:fraction*t.totalLength,side,offset:actual,clearance,radius:clearRadius,position:group.position.toArray(),yaw:group.rotation.y});
    return group;
  };
  const update=fn=>updates.push(fn);
  let elapsed=0;
  const oldUpdate=t.updateScenery.bind(t);
  t.updateScenery=dt=>{oldUpdate(dt);elapsed+=Math.max(0,dt||0);for(const fn of updates)fn(elapsed);};
  t.newTrackArt={key,records,theme,updates};
  return {T,t,h,point,mount,groundAt,update,rand:random,nearest,theme};
}
