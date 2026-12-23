import {buildMoonshineTerrain} from './moonshine-terrain.js';
import {buildMoonshineLandmarks} from './moonshine-landmarks.js';
import {buildMoonshineCommercial} from './moonshine-commercial.js';
import {buildMoonshineInfield} from './moonshine-infield.js';
import {preloadIronTrackGpu} from './iron-core.js';

// Local track art for the existing (2.35 mile) Moonshine hot-lap route.
// Nothing in this module changes the approved road, racing frames or physics.
const smooth = x => {x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};

function paintedTexture(T,width,height,paint,repeat=true){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  paint(canvas.getContext('2d'),width,height);
  const map=new T.Texture(canvas);map.colorSpace=T.srgb;map.generateMipmaps=true;map.anisotropy=4;
  if(repeat)map.wrapS=map.wrapT=T.repeat;
  map.needsUpdate=true;return map;
}

// Original panoramic sky painting. Periodic, domain-warped cloud densities
// produce coherent irregular clouds, shaded rainless undersides and a clean
// warm horizon. The texture wraps without a seam and is reused on reselection.
let skyCanvas;
function buildSky(T,t,player){
  if(!skyCanvas){
    const w=4096,h=1024;
    skyCanvas=document.createElement('canvas');skyCanvas.width=w;skyCanvas.height=h;
    const c=skyCanvas.getContext('2d'),image=c.createImageData(w,h);
    const clamp=x=>Math.max(0,Math.min(1,x));
    const mix=(a,b,f)=>a+(b-a)*f;
    function hash(x,y,period,seed){
      x=(x%period+period)%period;
      let n=Math.imul(x+seed,374761393)^Math.imul(y+seed*13,668265263);
      n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;
    }
    function field(u,v,horizontal,vertical,seed){
      const x=u*horizontal,y=v*vertical,ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy);
      return mix(mix(hash(ix,iy,horizontal,seed),hash(ix+1,iy,horizontal,seed),fx),
        mix(hash(ix,iy+1,horizontal,seed),hash(ix+1,iy+1,horizontal,seed),fx),fy);
    }
    const noise=(u,v,nx,ny,seed)=>field(u,v,nx,ny,seed)*.55+field(u,v,nx*2,ny*2,seed+21)*.25+
      field(u,v,nx*4,ny*4,seed+67)*.13+field(u,v,nx*8,ny*8,seed+103)*.07;
    const gradients=[[0,[12,86,190]],[.44,[21,120,222]],[.72,[73,181,243]],[.82,[181,222,244]],[.91,[244,222,179]],[1,[207,184,154]]];
    for(let y=0;y<h;y++){
      const v=y/(h-1),next=gradients.findIndex(g=>g[0]>v),index=next<0?gradients.length-2:Math.max(0,next-1);
      const [a,from]=gradients[index],[b,to]=gradients[index+1],f=smooth((v-a)/(b-a));
      const sky=from.map((q,j)=>mix(q,to[j],f));
      for(let x=0;x<w;x++){
        const u=x/w,warp=field(u,v,9,7,19)-.5;
        const large=field(u,.67,8,4,27),band=Math.exp(-Math.pow((v-(.65+.09*Math.sin(u*Math.PI*6)+.07*warp))/.17,2));
        const n=noise(u+warp*.032,v+warp*.075,24,18,49);
        const fine=field(u+warp*.035,v+warp*.059,128,92,255);
        const edge=n*.73+large*.18+fine*.09;
        const t=clamp((edge-.49)/.105);
        const main=smooth(t)*band*smooth((.91-v)/.11)*smooth((v-.28)/.17);
        const wispyBand=Math.exp(-Math.pow((v-.46+.045*Math.sin(u*Math.PI*4))/.105,2));
        const wisp=smooth((noise(u+.013*v,v,24,8,517)-.57)/.19)*wispyBand*.32;
        const opacity=clamp(main*.98+wisp);
        const underside=field(u+warp*.032,v+.015,36,29,91);
        const bright=clamp(.41+.54*smooth((n-.48)/.14)+.20*underside+.085*(fine-.5)-.21*smooth((v-.66)/.17));
        const cloud=[mix(153,255,bright),mix(173,252,bright),mix(188,240,bright)];
        const glow=Math.exp(-Math.pow((Math.sin(Math.PI*(u-.21)))/.4,2)-Math.pow((v-.77)/.17,2))*.19;
        const k=(y*w+x)*4;
        for(let j=0;j<3;j++)image.data[k+j]=Math.round(mix(mix(sky[j],[255,237,191][j],glow),cloud[j],opacity));
        image.data[k+3]=255;
      }
    }
    c.putImageData(image,0,0);
  }
  const map=new T.Texture(skyCanvas);map.colorSpace=T.srgb;map.wrapS=T.repeat;map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true;
  const panorama=new Image();
  panorama.onload=()=>{
    const ctx=skyCanvas.getContext('2d');
    // Wrap a pair of alternating ridge panoramas across the sphere.
    const half=skyCanvas.width/2;
    ctx.drawImage(panorama,0,185,half,715);
    ctx.save();
    ctx.translate(skyCanvas.width,0);
    ctx.scale(-1,1);
    ctx.drawImage(panorama,0,185,half,715);
    ctx.restore();
    ctx.drawImage(panorama,0,0,panorama.width,1,0,0,skyCanvas.width,186);
    ctx.drawImage(skyCanvas,0,899,skyCanvas.width,1,0,900,skyCanvas.width,124);
    map.needsUpdate=true;
  };
  panorama.src=new URL('./moonshine-assets/ridge.png',import.meta.url).href;
  const material=new T.Basic({map,side:T.back,fog:false,depthWrite:false});
  const dome=new T.Mesh(new T.Sphere(1450,80,36,0,Math.PI*2,0,Math.PI*.61),material);
  dome.name='Moonshine autumn sky: authored periodic cloud panorama';dome.renderOrder=-1;
  t.group.add(dome);
  const follow=()=>dome.position.copy(player?.worldPos||t.samples[0].pos);
  follow();t.moonshineUpdates.push(follow);
}

function buildTunnel(T,t){
  const entry=t.totalLength*.3125,exit=t.totalLength*.3495,span=exit-entry;
  const group=new T.Group();group.name='Moonshine Mountain tunnel and portals';t.group.add(group);
  let seed=17821;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {Vec,Mesh,Geometry,Attribute,Lit,Phong,Basic,Box,Color}=T;
  const mesh=(geometry,material,name,{shadow=false}={})=>{
    const obj=new Mesh(geometry,material);obj.name=name;obj.receiveShadow=true;obj.castShadow=shadow;group.add(obj);return obj;
  };
  const frame=(s,x,y)=>{const r=t.sampleAt(s);return r.pos.clone().addScaledVector(r.right,x).addScaledVector(r.up,y);};

  // Authored warm limestone and weathered concrete, with broad relief and
  // smaller surface marks rather than an untextured arcade tunnel opening.
  const rockMap=paintedTexture(T,512,512,(c,w,h)=>{
    c.fillStyle='#827769';c.fillRect(0,0,w,h);
    for(let i=0;i<2500;i++){
      const x=rand()*w,y=rand()*h,s=1+rand()**2*44,g=71+Math.round(rand()*81);
      c.fillStyle=`rgba(${g+10},${g+2},${g-7},${.08+rand()*.22})`;
      c.beginPath();c.ellipse(x,y,s*1.6,s*.55,rand()*.3-.15,0,Math.PI*2);c.fill();
    }
    for(let y=-30;y<h+30;y+=22+rand()*44){
      const skew=(rand()-.5)*24;
      c.strokeStyle='rgba(42,36,29,.55)';c.lineWidth=1+rand()*3;c.beginPath();c.moveTo(0,y);
      for(let x=0;x<=w+32;x+=32)c.lineTo(x,y+Math.sin(x*.017+y*.08)*9+x/w*skew+(rand()-.5)*4);
      c.stroke();
    }
  });
  const concreteMap=paintedTexture(T,512,512,(c,w,h)=>{
    c.fillStyle='#c5b8a4';c.fillRect(0,0,w,h);
    for(let i=0;i<2200;i++){
      const v=85+Math.round(rand()*100);c.fillStyle=`rgba(${v},${v-7},${v-12},.2)`;
      c.fillRect(rand()*w,rand()*h,.7+rand()*6,.7+rand()*6);
    }
    for(let y=0;y<h;y+=128){c.fillStyle='#6a5a4e';c.fillRect(0,y,w,3);c.fillStyle='#dfd2bc';c.fillRect(0,y+3,w,2);}
    for(let i=0;i<26;i++){
      const x=rand()*w;c.strokeStyle='rgba(83,76,60,.13)';c.lineWidth=2+rand()*8;c.beginPath();c.moveTo(x,rand()*h*.15);c.lineTo(x+rand()*10,rand()*h);c.stroke();
    }
  });
  const limestone=new Image();
  limestone.onload=()=>{
    rockMap.image.width=1024;
    rockMap.image.height=1024;
    rockMap.image.getContext('2d').drawImage(limestone,0,0,1024,1024);
    rockMap.needsUpdate=true;
  };
  limestone.src=new URL('./moonshine-assets/limestone.png',import.meta.url).href;
  const rockMat=new Phong({map:rockMap,color:0xfff7ec,bumpMap:rockMap,bumpScale:.065,shininess:2,side:T.double});
  const liningMat=new Lit({map:concreteMap,color:0xc5b79f,vertexColors:true,side:T.double});
  const stoneMat=new Phong({map:concreteMap,color:0xf1cfa0,bumpMap:rockMap,bumpScale:.1,shininess:5,side:T.double});
  const steelMat=new Lit({color:0x343840});
  const lampMat=new Basic({color:0xffedac});

  function strip(rows,section,material,name,{shadow=false,lighting=false,tileX=9,tileZ=12}={}){
    const pos=[],uv=[],color=[],idx=[];
    let n=0;
    rows.forEach((s,i)=>{
      const ring=section(s);n=ring.length;
      let along=0;
      for(let j=0;j<n;j++){
        if(j)along+=Math.hypot(ring[j][0]-ring[j-1][0],ring[j][1]-ring[j-1][1]);
        const [x,y]=ring[j];pos.push(...frame(s,x,y).toArray());uv.push(along/tileX,(s-entry)/tileZ);
        if(lighting){
          const proximity=Math.abs((s-entry+8)%16-8)/8;
          const warm=(1-smooth(proximity))*(.42+.58*smooth(y/10));
          const portal=(1-smooth(Math.min(s-entry,exit-s)/14))*.38;
          color.push(.25+warm*.54+portal,.255+warm*.39+portal,.28+warm*.20+portal);
        }
        if(i&&j){const k=i*n+j;idx.push(k-n-1,k-n,k-1,k-n,k,k-1);}
      }
    });
    const geo=new Geometry();geo.setAttribute('position',new Attribute(pos,3));geo.setAttribute('uv',new Attribute(uv,2));
    if(lighting)geo.setAttribute('color',new Attribute(color,3));geo.setIndex(idx);geo.computeVertexNormals();
    return mesh(geo,material,name,{shadow});
  }
  // Opening has a 30.6m clear width, retaining a full 1.55m clearance beyond
  // each 13.75m safety wall. A banked frame is identical to the underlying road.
  function inner(){
    const ring=[[-15.3,-.35],[-15.3,3.65]];
    for(let i=1;i<20;i++){const a=Math.PI-i*Math.PI/20;ring.push([15.3*Math.cos(a),3.65+8.55*Math.sin(a)]);}
    ring.push([15.3,3.65],[15.3,-.35]);return ring;
  }
  const rowCount=Math.ceil(span/3)+1;
  const rows=Array.from({length:rowCount},(_,i)=>entry+span*i/(rowCount-1));
  strip(rows,inner,liningMat,'Arched weathered concrete lining',{shadow:true,lighting:true,tileX:8,tileZ:8});

  function outside(s){
    const taper=smooth(Math.min(s-entry,exit-s)/25),ridge=17+7*taper+2*Math.sin((s-entry)*.047);
    const ring=[];
    for(let j=0;j<=32;j++){
      const x=-34+68*j/32,taperX=smooth(1-Math.abs(x)/34);
      const texture=1.4*Math.sin(.31*x+.057*s)+.8*Math.sin(.83*x-.041*s)+.7*Math.cos(.15*x+.09*s);
      // Several offset shoulders replace a perfectly symmetric polygonal hump.
      const shoulder=Math.exp(-Math.pow((x+9)/12,2))*3.2+Math.exp(-Math.pow((x-15)/8,2))*2.4;
      const y=-1+(ridge+5)*Math.pow(taperX,.69)+(texture+shoulder)*taperX;
      ring.push([x,y]);
    }
    return ring;
  }
  strip(rows,outside,rockMat,'Mountain crown and weathered rock shoulders',{shadow:true,tileX:15,tileZ:14});

  // Solid approach faces rock the whole mouth: the outer opening connects to
  // the mountain crown and the inner ring stays completely outside the road.
  function portalFace(s,side){
    const cross=inner(),pos=[],uv=[],indices=[];
    for(let i=0;i<cross.length;i++){
      const [x,y]=cross[i],a=Math.atan2(Math.max(0,y-3.65)/8.55,x/15.3);
      let outer;
      if(i===0||i===cross.length-1)outer=[Math.sign(x)*34,-1];
      else outer=[34*Math.cos(a),3.4+16*Math.sin(a)**.78];
      for(const [xx,yy] of [[x,y],outer]){pos.push(...frame(s,xx,yy).toArray());uv.push(xx/9,yy/9);}
      if(i){const k=i*2;indices.push(k-2,k-1,k,k-1,k+1,k);}
    }
    const geo=new Geometry();geo.setAttribute('position',new Attribute(pos,3));geo.setAttribute('uv',new Attribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
    mesh(geo,rockMat,'Rugged solid portal rock face',{shadow:true});
    // The lighter carved masonry arch has individually separated voussoirs.
    for(let i=1;i<cross.length;i++){
      const a=cross[i-1],b=cross[i],u=[a[0]+(b[0]-a[0])*.035,a[1]+(b[1]-a[1])*.035],v=[a[0]+(b[0]-a[0])*.965,a[1]+(b[1]-a[1])*.965];
      const outer=([x,y])=>[x*1.06,y<3.65?y:3.65+(y-3.65)*1.14+.2];
      const face=[u,v,outer(v),outer(u)],points=[],tex=[],faces=[];
      for(const depth of [0,.7])for(const [x,y] of face){points.push(...frame(s-side*depth,x,y).toArray());tex.push(x*.4,y*.4);}
      faces.push(0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0);
      const g=new Geometry();g.setAttribute('position',new Attribute(points,3));g.setAttribute('uv',new Attribute(tex,2));g.setIndex(faces);g.computeVertexNormals();
      mesh(g,stoneMat,'Carved limestone arch voussoir',{shadow:true});
    }
  }
  portalFace(entry,1);portalFace(exit,-1);

  function panel(s,x,y,width,height,map,name,reverse=false){
    const coordinates=[];
    for(const [dx,dy] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])coordinates.push(...frame(s,x+dx*width,y+dy*height).toArray());
    const geo=new Geometry();geo.setAttribute('position',new Attribute(coordinates,3));
    geo.setAttribute('uv',new Attribute(reverse?[1,0,0,0,0,1,1,1]:[0,0,1,0,1,1,0,1],2));
    geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
    mesh(geo,new Lit({map,side:T.double}),name);
  }
  const titleMap=paintedTexture(T,1024,256,(c,w,h)=>{
    c.fillStyle='#221d24';c.fillRect(0,0,w,h);
    c.strokeStyle='#c7914c';c.lineWidth=10;c.strokeRect(6,6,w-12,h-12);
    c.strokeStyle='#f6cf82';c.lineWidth=2;c.strokeRect(24,24,w-48,h-48);
    c.fillStyle='#ffc46c';c.font='900 78px serif';c.textAlign='center';c.fillText('MOONSHINE MOUNTAIN',w/2,116);
    c.fillStyle='#f0dec3';c.font='bold 37px sans-serif';c.fillText('DRIVE ON THE BRIGHT SIDE',w/2,184);
  },false);
  panel(entry-.86,0,14.2,19.2,3.2,titleMap,'Moonshine Mountain entrance plaque');
  // The exit plaque faces traffic coming from inside.
  panel(exit-.12,0,14.2,19.2,3.2,titleMap,'Moonshine Mountain exit plaque');

  // Roof-mounted lamps plus separately painted, tapered pools on the asphalt
  // show a receiving surface instead of relying on decorative emissive boxes.
  const spill=paintedTexture(T,256,256,(c,w,h)=>{
    const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.48);
    g.addColorStop(0,'rgba(255,201,110,.32)');g.addColorStop(.28,'rgba(255,183,84,.25)');
    g.addColorStop(.66,'rgba(244,151,44,.10)');g.addColorStop(1,'rgba(244,151,44,0)');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  },false);
  const spillMat=new Basic({map:spill,side:T.double,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  for(let s=entry+16;s<exit-6;s+=16){
    const r=t.sampleAt(s),lamp=mesh(new Box(3.4,.4,.8),steelMat,'Suspended tunnel lamp housing');
    lamp.position.copy(frame(s,0,11.15));lamp.rotation.y=Math.atan2(r.right.z,r.right.x)*-1;
    const lens=mesh(new Box(3.1,.08,.62),lampMat,'Warm lens');lens.position.copy(frame(s,0,10.9));lens.rotation.y=lamp.rotation.y;
    for(const x of [-1.4,1.4]){const rod=mesh(new Box(.12,.84,.12),steelMat,'Tunnel lamp support');rod.position.copy(frame(s,x,11.65));}
    const xyz=[],uv=[],indices=[];
    for(let j=0;j<=8;j++){
      const d=-7.2+14.4*j/8;
      for(const x of [-10.8,10.8]){xyz.push(...frame(s+d,x,.028).toArray());uv.push(x<0?0:1,j/8);}
      if(j){const k=j*2;indices.push(k-2,k-1,k,k-1,k+1,k);}
    }
    const geometry=new Geometry();geometry.setAttribute('position',new Attribute(xyz,3));geometry.setAttribute('uv',new Attribute(uv,2));geometry.setIndex(indices);
    mesh(geometry,spillMat,'Baked warm lamp spill onto asphalt');
  }
  // Preserve the default non-Parkway tunnel effects and handling. Physical
  // roof cast shadows and the warm painted receiving-surface lights are local.
  t.moonshineTunnel={entry,exit,clearance:15.3,ceiling:12.2,lamps:Math.floor((span-6)/16)};
}

export function buildMoonshineScenery(T,t,player){
  t.moonshineUpdates=[];
  buildSky(T,t,player);
  buildMoonshineTerrain(T,t);
  buildMoonshineInfield(T,t);
  buildTunnel(T,t);
  buildMoonshineLandmarks(T,t);
  buildMoonshineCommercial(T,t);
  let elapsed=0;
  t.updateScenery=dt=>{
    elapsed+=Math.max(0,Number.isFinite(dt)?dt:0);
    for(const update of t.moonshineUpdates)update(elapsed,dt);
  };
}

// Use the established circuit prewarm at Moonshine selection. Mark authored
// async textures for the shared readiness event, and also warm relief maps that
// the generic color-map helper does not enumerate. No other track's selector,
// renderer configuration, or race loop is changed.
export function prewarmMoonshineGpu(game,t){
  const renderer=game.renderer;
  if(!renderer?.initTexture||!renderer?.compile)return;
  const relief=new Set();
  t.group.traverse(obj=>{
    if(!obj.isMesh)return;
    for(const material of Array.isArray(obj.material)?obj.material:[obj.material]){
      if(!material)continue;
      for(const map of [material.map,material.emissiveMap])if(map?.userData?.file&&!map.userData.asset)map.userData.asset=map.userData.file;
      for(const key of ['bumpMap','normalMap','alphaMap'])if(material[key])relief.add(material[key]);
    }
  });
  preloadIronTrackGpu(game,t);
  for(const map of relief)try{renderer.initTexture(map);}catch(error){console.warn('Moonshine relief preload',map.name,error);}
}
