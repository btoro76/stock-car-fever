// Moonshine Run art only. Continuous Appalachian landscape, forested ridges,
// tobacco fields and graded verges. Existing road geometry is read-only.
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{const q=clamp(v);return q*q*(3-2*q)};
const mix=(a,b,t)=>a+(b-a)*t;
const rand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const scale=(a,b)=>a.map(v=>v*b);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>scale(a,1/Math.max(1e-6,Math.sqrt(dot(a,a))));
function hash(x,z){let q=Math.imul(x,374761393)+Math.imul(z,668265263)|0;q=Math.imul(q^(q>>>13),1274126177);return ((q^(q>>>16))>>>0)/4294967295}
function noise(x,z){const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)}
function relief(x,z){return .57*noise(x*.007+43,z*.007-17)+.27*noise(x*.018-4,z*.018+63)+.11*noise(x*.039+81,z*.039)+.05*noise(x*.086,z*.086-2)}
const cycleDistance=(a,b,L)=>Math.min(Math.abs(a-b),L-Math.abs(a-b));
const zone=(f,a,b,width=.035)=>smooth((f-a)/width)*smooth((b-f)/width);
function canvasTexture(T,w,h,draw,repeat=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const tex=new T.Texture(c);tex.colorSpace=T.srgb;tex.anisotropy=4;tex.generateMipmaps=true;
  if(repeat)tex.wrapS=tex.wrapT=T.repeat;tex.needsUpdate=true;return tex;
}
function mesh(T,g,name,positions,uv,indices,mat,colors=null,normals=null){
  const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(new Float32Array(positions),3));
  geo.setAttribute('uv',new T.Attribute(new Float32Array(uv),2));
  if(colors)geo.setAttribute('color',new T.Attribute(new Float32Array(colors),3));
  if(normals)geo.setAttribute('normal',new T.Attribute(new Float32Array(normals),3));
  if(indices)geo.setIndex(indices);if(!normals)geo.computeVertexNormals();
  const m=new T.Mesh(geo,mat);m.name=name;m.receiveShadow=true;g.add(m);return m;
}
function makeSurfaceArt(T){
  const ground=canvasTexture(T,768,768,(g,W,H)=>{
    const r=rand(93341);g.fillStyle='#c3bda8';g.fillRect(0,0,W,H);
    for(let i=0;i<410;i++){
      const x=r()*W,y=r()*H,rx=6+r()*41,ry=3+r()*24;
      g.fillStyle=['#e2d8b42c','#8b816638','#9d997b35','#b8b39748','#eee4c235'][i%5];
      g.beginPath();g.ellipse(x,y,rx,ry,r()*TAU,0,TAU);g.fill();
    }
    for(let i=0;i<12500;i++){
      const x=r()*W,y=r()*H,d=1+r()*7;g.strokeStyle=['#79785e47','#fff1cf70','#a59b794e','#776d535f'][i%4];
      g.lineWidth=.55+r()*.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*3,y-d);g.stroke();
    }
    for(let i=0;i<1700;i++){
      const x=r()*W,y=r()*H,k=1+r()*4;g.fillStyle=['#8c837060','#dfd0a55a','#a8a18c80','#76746745'][i%4];g.beginPath();g.ellipse(x,y,k,k*.45,r()*TAU,0,TAU);g.fill();
    }
  },true);
  const stone=canvasTexture(T,512,512,(g,W,H)=>{
    const r=rand(3992);g.fillStyle='#938f85';g.fillRect(0,0,W,H);
    const tones=['#948f84','#979184','#85837b','#a39c8c','#898981','#a69e90'];
    let y=-20;while(y<H+20){const size=26+r()*43,k=r()*TAU;
      g.fillStyle=tones[Math.floor(r()*tones.length)];g.beginPath();g.moveTo(-10,y);
      for(let x=0;x<=W;x+=16)g.lineTo(x,y+Math.sin(x*.017+k)*7+Math.cos(x*.042+k)*3);
      for(let x=W;x>=0;x-=16)g.lineTo(x,y+size+Math.sin(x*.014+k)*8);g.closePath();g.fill();
      g.strokeStyle='#5d5a5273';g.lineWidth=1+r()*2;g.beginPath();g.moveTo(0,y);
      for(let x=0;x<=W;x+=16)g.lineTo(x,y+Math.sin(x*.017+k)*7+Math.cos(x*.042+k)*3);g.stroke();y+=size;
    }
    for(let i=0;i<1200;i++){g.fillStyle=i%2?'#dbd1b742':'#45494040';g.fillRect(r()*W,r()*H,1+r()*3,1+r()*3)}
    for(let i=0;i<39;i++){const x=r()*W,y=r()*H,d=15+r()*78;g.strokeStyle='#44474180';g.lineWidth=1+r()*2;g.beginPath();g.moveTo(x,y);g.lineTo(x+5+r()*13,y+d*.4);g.lineTo(x+3+r()*20,y+d);g.stroke()}
  },true);
  const crop=canvasTexture(T,256,256,(g,W,H)=>{
    const r=rand(1328),a=g.createLinearGradient(0,0,W,0);a.addColorStop(0,'#6f4c2a');a.addColorStop(.27,'#b18a50');a.addColorStop(.5,'#80613b');a.addColorStop(.82,'#ac8145');a.addColorStop(1,'#6f4a29');g.fillStyle=a;g.fillRect(0,0,W,H);
    for(let i=0;i<2200;i++){g.fillStyle=i%2?'#d1af7750':'#57412b60';g.fillRect(r()*W,r()*H,1+r()*4,1+r()*5)}
  },true);
  return {ground,stone,crop};
}

// One continuous road projection shared by the entire landscape. Spatial
// indexing speeds up distance queries without losing nearby bend checks.
function roadIndex(t){
  const {samples,totalLength:L}=t,step=4,segments=[],cells=new Map(),size=90;
  for(let i=0;i<samples.length;i+=step){
    const a=samples[i],b=samples[(i+step)%samples.length],sx=a.pos.x,sz=a.pos.z,dx=b.pos.x-sx,dz=b.pos.z-sz;
    const len=Math.max(1e-8,dx*dx+dz*dz),seg={a,b,sx,sz,dx,dz,len};segments.push(seg);
    for(let x=Math.floor(Math.min(sx,sx+dx)/size);x<=Math.floor(Math.max(sx,sx+dx)/size);x++)for(let z=Math.floor(Math.min(sz,sz+dz)/size);z<=Math.floor(Math.max(sz,sz+dz)/size);z++){
      const key=x+','+z;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(seg);
    }
  }
  return (x,z)=>{
    let best=null,bestD=Infinity,bestP=0;
    function test(seg){const u=clamp(((x-seg.sx)*seg.dx+(z-seg.sz)*seg.dz)/seg.len),dx=x-seg.sx-seg.dx*u,dz=z-seg.sz-seg.dz*u,d=dx*dx+dz*dz;if(d<bestD){bestD=d;best=seg;bestP=u}}
    const cx=Math.floor(x/size),cz=Math.floor(z/size);
    for(let r=0;r<=6;r++){
      for(let ix=cx-r;ix<=cx+r;ix++)for(let iz=cz-r;iz<=cz+r;iz++){
        if(r&&Math.abs(ix-cx)<r&&Math.abs(iz-cz)<r)continue;const items=cells.get(ix+','+iz);if(items)for(const seg of items)test(seg);
      }
      const cut=Math.min(x-(cx-r)*size,(cx+r+1)*size-x,z-(cz-r)*size,(cz+r+1)*size-z);
      if(best&&bestD<=cut*cut)break;if(r===6)for(const seg of segments)test(seg);
    }
    if(!best)for(const seg of segments)test(seg);
    const {a,b,sx,sz,dx,dz}=best,p=bestP,px=sx+dx*p,pz=sz+dz*p;
    const rx=mix(a.right.x,b.right.x,p),rz=mix(a.right.z,b.right.z,p),ry=mix(a.right.y,b.right.y,p),q=Math.hypot(rx,rz);
    const s=(a.s+((b.s-a.s+L)%L)*p)%L,signed=((x-px)*rx+(z-pz)*rz)/Math.max(.1,q);
    return {x:px,z:pz,y:mix(a.pos.y,b.pos.y,p),s,f:s/L,dist:Math.sqrt(bestD),side:signed<0?-1:1,signed,bank:ry/Math.max(.1,q)};
  };
}
function woodland(f){return .30+.62*zone(f,.11,.90,.10)}
// The east-facing mountain fronts at the first and final approaches are
// broad, exposed landscapes. World masks keep their coverage continuous
// even where the nearest-road projection changes across an inner bend.
function slopeCover(x,z,q){
  const east=smooth((x+240)/210),north=smooth((z+850)/135)*smooth((-190-z)/125),south=smooth((z+30)/115)*smooth((610-z)/140);
  const route=q.side>0?Math.max(zone(q.f,.065,.180,.022),zone(q.f,.830,.966,.027)):0;
  const farmRidge=q.side>0?zone(q.f,.164,.252,.025)*smooth((q.dist-63)/42):0;
  return Math.max(east*Math.max(north,south)*.93,route,farmRidge)*smooth((q.dist-30)/27);
}
function farmMask(f,side,d){
  const field=side<0?Math.max(zone(f,.075,.145,.012),zone(f,.210,.267,.012),zone(f,.835,.916,.02)):zone(f,.149,.208,.022)*.50;
  return field*smooth((d-23)/18)*smooth((120-d)/22);
}
const signSites=[[.043,-1],[.121,1],[.213,-1],[.296,-1],[.388,1],[.494,-1],[.596,1],[.715,1],[.828,-1],[.934,-1]];
function reservedSign(q,L){return q.dist<92&&signSites.some(([f,side])=>side===q.side&&cycleDistance(q.s,f*L,L)<(q.dist>52?67:86))}
function landmarkSightline(q){
  return q.dist<110&&(q.side<0&&q.f>=.595&&q.f<=.669||q.side===1&&q.f>.792&&q.f<.839)||q.dist<76&&q.side>0&&q.f>=.15&&q.f<=.216||
    q.dist<33&&q.f>=.751&&q.f<=.782||q.dist<=45&&q.side<0&&q.f>=.18&&q.f<=.213||
    q.side<0&&q.dist<=44&&(q.f>=.041&&q.f<=.114||q.f>=.866&&q.f<=.920);
}
// The venue plan uses actual course coordinates and continuous access roads;
// terrain, foliage exclusion, props and map all share these exact boundaries.
export const MOONSHINE_INFIELD={
  pads:[{id:'service',x:-82.5,z:-354,hx:39.5,hz:32,y:4.8},{id:'camp',x:-105.5,z:-252.5,hx:62.5,hz:74.5,y:4.4},{id:'paddock',x:-123.5,z:-41,hx:45.5,hz:116,y:6.3},{id:'festival',x:-233,z:188,hx:70,hz:80,y:18.3}],
  spine:[[-118,-379,4.8],[-118,-318,4.4],[-118,-235,4.4],[-118,-175,4.9],[-135,-130,6.3],[-135,-50,6.3],[-135,55,6.3],[-148,112,10.0],[-189,157,16.5],[-225,196,18.3],[-254,246,18.3]],
  pondRoad:[[-135,-45,6.3],[-185,-32,10.5],[-232,-5,16],[-249,10,20.9]],
  pond:{x:-305,z:20,rx:56,rz:37,y:20.8}
};
function padGap(x,z,p){return Math.max(Math.abs(x-p.x)-p.hx,Math.abs(z-p.z)-p.hz)}
function roadProjection(x,z,line){
  let best=Infinity,y=0;
  for(let i=0;i<line.length-1;i++){
    const [a,b]=[line[i],line[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],u=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)),d=Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u);
    if(d<best){best=d;y=mix(a[2],b[2],u)}
  }return {dist:best,y};
}
function infieldReserve(x,z,pad=0){
  const {pads,spine,pondRoad,pond}=MOONSHINE_INFIELD;
  return pads.some(p=>padGap(x,z,p)<pad+2)||roadProjection(x,z,spine).dist<6+pad||roadProjection(x,z,pondRoad).dist<6+pad||Math.hypot((x-pond.x)/(pond.rx+pad+5),(z-pond.z)/(pond.rz+pad+5))<1.04;
}
function buildSites(t){
  return [
    ['jug',.053,1,47,39,1.6],['still',.070,1,50,23,0.6],['barn',.216,1,43,65,0.1],['hollow',.649,-1,70,75,10.8],['maple',.680,1,39,24,-.2],['farm',.828,1,62,64,4.6]
  ].map(([name,f,side,off,r,raise])=>{
    const q=t.sampleAt(f*t.totalLength),len=Math.hypot(q.right.x,q.right.z),u=q.right.x/len,v=q.right.z/len;
    return {name,f,side,off,x:q.pos.x+side*off*u,z:q.pos.z+side*off*v,y:q.pos.y+side*t.wallOffset*q.right.y+raise,r};
  });
}

export function buildMoonshineTerrain(T,t){
  const g=t.group,L=t.totalLength,{minX,maxX,minZ,maxZ}=t.bounds,edge=t.wallOffset,R=rand(71329),nearest=roadIndex(t),sites=buildSites(t),arts=makeSurfaceArt(T);
  const stadiumS=q=>q.s>L/2?q.s-L:q.s;
  const startReserve=q=>q.dist<70&&(q.side<0?stadiumS(q)>=-157&&stadiumS(q)<=122:stadiumS(q)>=-137&&stadiumS(q)<=152);
  const tunnelReserve=q=>q.f>.308&&q.f<.354&&q.dist<36;
  const barnSite=sites.find(site=>site.name==='barn'),barnYaw=.522,AC=Math.cos(barnYaw),AS=Math.sin(barnYaw);
  function barnBench(x,z){
    const dx=x-barnSite.x,dz=z-barnSite.z,lx=dx*AC-dz*AS,lz=dx*AS+dz*AC,u=clamp((lz-25)/65),left=mix(18,24,u),right=mix(67,75,u);
    return {lx,lz,left,right,gap:Math.max(lx-78,-lx-40,Math.abs(lz)-39),fieldGap:Math.max(left-lx,lx-right,25-lz,lz-90)};
  }
  // The grade-separated covered crossing now spans the real race road.
  // Both country-road approaches use the same surveyed world datum and
  // geometry as the bridge's portal edges. The previous creek terrace is gone.
  const bridgeRow=t.sampleAt(.770*L),bridgeYaw=.62016,BC=Math.cos(bridgeYaw),BS=Math.sin(bridgeYaw),bridgeDeck=69.45;
  const bridgeLocalPaths=[[[0,-24,69.32],[0,-38,68.0],[3,-53,65.0],[8,-68,62.0],[16,-84,58.8],[27,-99,56.0]],[[0,24,69.32],[0,38,68.8],[-4,55,69.5],[-10,70,71.7],[-18,85,74.0],[-28,100,76.5]]];
  const bridgePaths=bridgeLocalPaths.map(path=>path.map(([x,z,y])=>[bridgeRow.pos.x+BC*x+BS*z,bridgeRow.pos.z-BS*x+BC*z,y]));
  function bridgeProjection(x,z){
    const dx=x-bridgeRow.pos.x,dz=z-bridgeRow.pos.z,lx=dx*BC-dz*BS,lz=dx*BS+dz*BC;
    // A bounding check keeps the rest of the track's terrain and vegetation
    // generation independent of this crossing corridor.
    if(Math.abs(lx)>78||Math.abs(lz)>144)return {dist:Infinity,lx,lz,y:0};
    const path=roadProjection(x,z,bridgePaths[lz<0?0:1]);return {...path,lx,lz};
  }
  function creekCenter(lx){return 68+2.2*Math.sin((lx-20)*.075)}
  function creekFluid(x,z){const dx=x-bridgeRow.pos.x,dz=z-bridgeRow.pos.z,lx=dx*BC-dz*BS;return 65.8-.016*(lx-25)}
  function bridgeReserve(x,z,padding){const p=bridgeProjection(x,z);return p.dist<13+padding||Math.abs(p.lz)<30+padding&&Math.abs(p.lx)<12+padding||p.lx>6-padding&&p.lx<66+padding&&Math.abs(p.lz-creekCenter(p.lx))<16+padding}
  const reserve=(x,z,q,padding=0)=>{const bench=barnBench(x,z);return startReserve(q)||tunnelReserve(q)||infieldReserve(x,z,padding)||bridgeReserve(x,z,padding)||sites.some(site=>site.name!=='barn'&&Math.hypot(x-site.x,z-site.z)<site.r+padding)||bench.gap<2+padding||bench.fieldGap<4+padding};
  function worldHeight(x,z){
    const cx=(minX+maxX)/2,cz=(minZ+maxZ)/2,rx=(maxX-minX)*.67+10,rz=(maxZ-minZ)*.60+25;
    const radius=Math.hypot((x-cx)/rx,(z-cz)/rz),outside=smooth((radius-.65)/.94);
    const broad=relief(x,z),ridge=1-Math.abs(2*noise(x*.004-15,z*.0035+54)-1);
    return 12+28*broad+outside*(38+broad*95+ridge*73)+Math.sin(x*.007+z*.005)*7;
  }
  function visibleGrade(x,z,q){
    const d=q.dist-edge,edgeY=q.y+q.side*edge*q.bank,rough=relief(x,z);
    const wild=zone(q.f,.25,.77,.035),farm=farmMask(q.f,q.side,d),low=rough*4-1.9+Math.sin(x*.065+z*.033)*.27;
    const verge=edgeY-.24+smooth(d/28)*low,blend=smooth((d-22)/156),global=worldHeight(x,z);
    let y=mix(verge,global+(wild*10*(rough-.48)),blend*(1-farm*.37));
    // Outside the mountain portal the rock face rises naturally. Its 34m
    // interior and all of the adjacent road remain clear of tall ground.
    const cut=zone(q.f,.300,.365,.012);
    y+=cut*18*smooth((d-22)/20)*(1-smooth((d-70)/57));
    for(const site of sites){
      const r=Math.hypot(x-site.x,z-site.z);if(r>site.r+24)continue;
      const weight=(1-smooth((r-site.r*.75)/(site.r*.25+24)))*smooth((d-12)/16);
      y=mix(y,site.y+(site.name==="hollow"?Math.min(0,(d-55)*.25):0)+.006*(x-site.x)+.009*(z-site.z),weight);
    }
    const farmBench=barnBench(x,z);
    if(farmBench.gap<39&&d>7){
      const w=(1-smooth((farmBench.gap+1)/40))*smooth((d-7)/15);
      y=mix(y,barnSite.y+.012*farmBench.lx+.008*farmBench.lz,w);
    }
    // The crop is a hillside face, not a high platform behind an earth
    // lip. The roadside edge follows the actual changing road elevation;
    // the field rises gradually outwards and rearward, displaying real rows.
    if(farmBench.lz>12&&farmBench.lz<116&&farmBench.lx>-24&&farmBench.lx<farmBench.left+9&&d>0){
      const low=smooth((farmBench.lz-12)/13)*(1-smooth((farmBench.lz-96)/20))*smooth((farmBench.lx+24)/16)*(1-smooth((farmBench.lx-farmBench.left+1)/10))*smooth(d/8);
      const target=edgeY-.23+.018*Math.max(0,d);y=mix(y,Math.min(y,target),low);
    }
    if(farmBench.fieldGap<15&&d>6){
      const w=(1-smooth((farmBench.fieldGap+1)/16))*smooth((d-6)/11);
      const grade=edgeY-.20+Math.max(0,farmBench.lx-farmBench.left)*.225+.012*(90-farmBench.lz);
      y=mix(y,grade,w);
    }
    if(startReserve(q)){
      const s=stadiumS(q),left=q.side<0,first=left?-145:-125,last=left?110:140;
      const w=smooth((s-(first-16))/16)*smooth(((last+16)-s)/16)*smooth((d-2)/12)*(1-smooth((d-49)/8));y=mix(y,q.y+.25,w);
    }
    // A country road rises to each bridge portal on a graded hillside
    // embankment. Outside the carriageway its shoulders feather into the
    // pre-existing mountain. Inside twenty metres of race centreline the
    // terrain stays at the original verge, beneath the unsupported span.
    const crossing=bridgeProjection(x,z);
    if(crossing.dist<34&&q.dist>20){
      const w=(1-smooth((crossing.dist-6)/28))*smooth((q.dist-20)/3.2),shoulder=Math.min(7,Math.max(0,crossing.dist-6)*.31);
      const grade=crossing.y-shoulder;y=mix(y,grade,w);
    }
    // Separate county creek remains on the far woodland shoulder. It is
    // deliberately outside the overpass approaches, with a carved stream
    // bed and gently feathered banks rather than a floating water plane.
    const creekDistance=Math.abs(crossing.lz-creekCenter(crossing.lx));
    if(crossing.lx>0&&crossing.lx<78&&creekDistance<21&&crossing.dist>13&&q.dist>36){
      const w=smooth(crossing.lx/10)*(1-smooth((crossing.lx-62)/16))*(1-smooth((creekDistance-9)/12))*smooth((crossing.dist-13)/9);
      y=mix(y,Math.min(y,creekFluid(x,z)-1.85),w);
    }
    // Race campground and fair occupy deliberate level terraces, with soft
    // graded edges into the approved surrounding woodland. The service
    // spine and pond branch share a gently changing longitudinal grade.
    if(q.dist>edge+18){
      for(const pad of MOONSHINE_INFIELD.pads){const gap=padGap(x,z,pad);if(gap<24)y=mix(y,pad.y+.006*(x-pad.x)+.003*(z-pad.z),1-smooth((gap+1)/25))}
      for(const path of [MOONSHINE_INFIELD.spine,MOONSHINE_INFIELD.pondRoad]){const road=roadProjection(x,z,path);if(road.dist<19)y=mix(y,road.y,1-smooth((road.dist-3)/16))}
      const pond=MOONSHINE_INFIELD.pond,rr=Math.hypot((x-pond.x)/pond.rx,(z-pond.z)/pond.rz);
      if(rr<1.31){const basin=pond.y-2.7+5.7*smooth((rr-.70)/.42);y=mix(y,basin,1-smooth((rr-1.08)/.23))}
    }
    // Low inner campground apron exposes trailers and their actual pads
    // from Chase Cam, instead of the earlier high grassy sightline screen.
    if(q.side<0&&q.f>.034&&q.f<.115&&d<57&&d>0){
      const w=zone(q.f,.034,.115,.014)*smooth(d/8)*(1-smooth((d-43)/14));
      const approach=q.y-.17+smooth(d/43)*(4.4-q.y);y=mix(y,Math.min(y,approach),w);
    }
    if(q.side<0&&q.f>.59&&q.f<.675&&d>0&&d<115){
      const w=zone(q.f,.605,.664,.01)*smooth(d/8)*(1-smooth((d-88)/27));
      const bench=82.6+smooth((z-443)/95)*17.6;
      y=mix(y,bench,w);
    }
    return Math.max(-8.8,y);
  }
  function fieldHeight(x,z,q){
    const visible=visibleGrade(x,z,q),d=q.dist-edge,under=q.y-Math.abs(q.bank*edge)-5.2;
    // Keep the raised coarse world mesh beyond one full grid diagonal of
    // the racing edge. The smaller conforming strip fills the abutment side.
    if(q.dist>=28&&bridgeProjection(x,z).dist<34)return visible;
    return Math.max(-8.8,mix(under,visible,smooth((d-7)/15)));
  }
  const palette={forest:new T.Color(0x647a4a),evergreen:new T.Color(0x466344),grass:new T.Color(0x9ab65c),sunny:new T.Color(0xc6b873),litter:new T.Color(0xa7884d),field:new T.Color(0xb28b52),rock:new T.Color(0x9f9582)};
  function forestDensity(x,z,q){
    const d=q.dist-edge,area=woodland(q.f),patch=noise(x*.023+6,z*.023-8),band=noise(x*.009+29,z*.009-4),f=farmMask(q.f,q.side,d);
    return clamp((patch*.64+band*.36-.24)*1.50)*area*(1-f*.90);
  }
  const step=10,pad=830,x0=Math.floor((minX-pad)/step)*step,z0=Math.floor((minZ-pad)/step)*step,nx=Math.ceil((maxX+pad-x0)/step)+1,nz=Math.ceil((maxZ+pad-z0)/step)+1,total=nx*nz;
  const heights=new Float32Array(total),forest=new Float32Array(total),land=new Float32Array(total),details=new Float32Array(total),cover=new Float32Array(total);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const x=x0+i*step,z=z0+j*step,q=nearest(x,z),k=j*nx+i;
    heights[k]=fieldHeight(x,z,q);forest[k]=forestDensity(x,z,q);land[k]=Math.max(farmMask(q.f,q.side,q.dist-edge),1-smooth((barnBench(x,z).fieldGap+1)/8));details[k]=clamp((q.dist-edge)/29);cover[k]=slopeCover(x,z,q)*(1-land[k]);
  }
  const get=(i,j)=>heights[clamp(j,0,nz-1)*nx+clamp(i,0,nx-1)];
  function gridGround(x,z){
    const u=(x-x0)/step,v=(z-z0)/step,i=clamp(Math.floor(u),0,nx-2),j=clamp(Math.floor(v),0,nz-2),a=clamp(u-i),b=clamp(v-j);
    const A=get(i,j),B=get(i+1,j),C=get(i,j+1),D=get(i+1,j+1);
    return a+b<=1?A+a*(B-A)+b*(C-A):D+(1-a)*(C-D)+(1-b)*(B-D);
  }
  const vergeAt=(x,z,q)=>{const d=q.dist-edge;if(d<0)return gridGround(x,z);return mix(visibleGrade(x,z,q),gridGround(x,z)-.04,smooth((d-16)/18))};
  t.groundAt=(x,z)=>{const q=nearest(x,z);return q.dist>edge&&q.dist-edge<34?Math.max(gridGround(x,z),vergeAt(x,z,q)):gridGround(x,z)};
  t.moonshineBridgeTerrain={station:.770*L,center:bridgeRow.pos.toArray(),yaw:bridgeYaw,deckY:bridgeDeck,soffitY:68.80,paths:bridgePaths.map(path=>path.map(([x,z,y])=>[x,y,z])),localPaths:bridgeLocalPaths,roadWidth:6.2,creek:{x:[10,62],z:68,width:15,fluidY:65.8}};
  t.moonshineCreekWaterY=creekFluid;t.moonshineBridgeWaterY=creekFluid;
  t.moonshineInfieldPlan=MOONSHINE_INFIELD;
  t.moonshineTerrainSites=sites;
  const terrainMat=new T.Lit({map:arts.ground,vertexColors:true,color:0xffffff,side:T.double}),tile=24;
  for(let j0=0;j0<nz-1;j0+=tile)for(let i0=0;i0<nx-1;i0+=tile){
    const ni=Math.min(tile,nx-1-i0),nj=Math.min(tile,nz-1-j0),p=[],uv=[],idx=[],col=[],normal=[];
    for(let j=0;j<=nj;j++)for(let i=0;i<=ni;i++){
      const ii=i0+i,jj=j0+j,x=x0+ii*step,z=z0+jj*step,k=jj*nx+ii,y=heights[k];p.push(x,y,z);uv.push(x/17,z/17);
      const sx=(get(ii+1,jj)-get(ii-1,jj))/(step*2),sz=(get(ii,jj+1)-get(ii,jj-1))/(step*2),n=norm([-sx,1,-sz]);normal.push(...n);
      const rough=relief(x,z),field=land[k],wood=forest[k],slope=Math.hypot(sx,sz),rock=smooth((slope-.42)/.70)*details[k]*(1-field*.77);
      const color=palette.grass.clone().lerp(palette.sunny,smooth((rough-.37)/.30)*.62).lerp(palette.forest,wood*.76).lerp(palette.evergreen,wood*smooth((y-56)/120)*.49).lerp(palette.litter,wood*noise(x*.041+7,z*.043)*.26).lerp(palette.field,field*.76).lerp(palette.rock,rock*.95);
      // Large coherent bands of moss, autumn scrub and exposed Appalachian
      // stone reshape the material on the defining slopes, instead of
      // leaving one smooth olive-coloured plane visible behind the trees.
      if(cover[k]>.02){
        const canopy=noise(x*.021+23,z*.018-9),patch=noise(x*.047-8,z*.040+37),ridge=noise(x*.010+72,z*.009-25);
        const green=new T.Color(0x50693b).lerp(new T.Color(0x829d49),smooth((canopy-.31)/.48));
        const brush=new T.Color(0x9b6a34).lerp(new T.Color(0xdbb858),smooth((patch-.25)/.52));
        const strata=new T.Color(0x827d6b).lerp(new T.Color(0xb7af96),ridge);
        green.lerp(brush,smooth((canopy-.48)/.26)*smooth((patch-.32)/.32)*.90);
        green.lerp(strata,smooth((slope-.29)/.63)*smooth((ridge-.37)/.38)*.75);
        color.lerp(green,cover[k]*.92);
      }
      const variation=.90+.16*noise(x*.052-8,z*.052+28);col.push(color.r*variation,color.g*variation,color.b*variation);
    }
    const w=ni+1;for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;idx.push(a,c,b,b,c,d)}
    mesh(T,g,'Moonshine connected terrain '+i0+','+j0,p,uv,idx,terrainMat,col,normal);
  }
  // Banked wall-adjacent grade. A coarse continuous landscape stays below
  // the road; this fine strip fills exposed earth right up to both walls.
  for(const side of [-1,1]){
    const rows=t.samples.filter((_,i)=>i%3===0),closed=[...rows,rows[0]],widths=[.06,2.5,6,10,15,21,27,34],p=[],u=[],idx=[],c=[];
    for(const row of closed){const h=Math.hypot(row.right.x,row.right.z),rx=row.right.x/h,rz=row.right.z/h;
      for(let k=0;k<widths.length;k++){
        const d=widths[k],x=row.pos.x+side*(edge*h+d)*rx,z=row.pos.z+side*(edge*h+d)*rz,q=nearest(x,z),other=cycleDistance(row.s,q.s,L)>45;
        const y=other&&q.dist<edge+5?gridGround(x,z):(k===0?row.pos.y+side*edge*row.right.y-.20:vergeAt(x,z,q));p.push(x,y,z);u.push(x/12,z/15);
        const soil=palette.litter.clone().lerp(palette.grass,smooth(d/6)).lerp(palette.forest,forestDensity(x,z,q)*smooth(d/27)*.6);c.push(soil.r,soil.g,soil.b);
      }
    }
    const w=widths.length;for(let j=0;j<closed.length-1;j++)for(let k=0;k<w-1;k++){const a=j*w+k,b=a+1,C=a+w,d=C+1;side>0?idx.push(a,C,b,b,C,d):idx.push(a,b,C,b,d,C)}
    mesh(T,g,'Bank conforming mountain shoulder '+side,p,u,idx,terrainMat,c);
  }
  const context={T,t,g,L,edge,R,nearest,reserve,arts,forestDensity};
  const stats=populateScenery(context);
  t.moonshineTerrainStats={grid:[nx,nz],terrainTiles:Math.ceil((nx-1)/tile)*Math.ceil((nz-1)/tile),...stats};
  return t.groundAt;
}

function barkMap(T){
  return canvasTexture(T,256,512,(g,w,h)=>{
    const r=rand(5872);g.fillStyle='#807260';g.fillRect(0,0,w,h);
    for(let i=0;i<31;i++){
      let x=i*w/31+(r()-.5)*6;g.strokeStyle=i%3?'#4f4439':'#a69978';g.lineWidth=1+r()*3;g.beginPath();g.moveTo(x,-10);
      for(let y=0;y<=h+12;y+=15+r()*16){x+=(r()-.5)*7;g.lineTo(x,y)}g.stroke();
    }
    for(let i=0;i<950;i++){g.fillStyle=i%3?'#bda8874b':'#39453956';g.fillRect(r()*w,r()*h,.6+r()*2,2+r()*13)}
  },true);
}
const colors=[
  ['#9a321f','#c74b20','#e66b26','#f7932d','#ffc04b'],['#751624','#ad2031','#d13125','#e74a31','#ff9040'],
  ['#ad7025','#d99929','#efb130','#faca43','#fee484'],['#405d28','#527c2e','#71933c','#a4b854','#cad66d'],
  ['#213f31','#31583c','#466d42','#5d834a','#80a45b']
];
function leafArt(T,k){
  return canvasTexture(T,384,384,(g,W,H)=>{
    const r=rand(3813+k*78),cols=colors[k];g.clearRect(0,0,W,H);
    // Small coherent branchlet clusters; lobed deciduous leaves and needle-
    // shaped evergreen sprays make the silhouettes species-specific.
    for(let i=0;i<23;i++){
      const a=i*2.399+r()*.28,d=Math.sqrt(i/23)*148,x=W*.5+Math.cos(a)*d,y=H*.5+Math.sin(a)*d*.83,sz=23+r()*29;
      g.save();g.translate(x,y);g.rotate(a+r());g.fillStyle=cols[1+Math.floor(r()*4)];
      if(k===4){
        // Dense broad bough silhouette beneath fine needles, ensuring that
        // the alpha cutout keeps its foliage at the actual mip levels.
        const shade=g.createLinearGradient(0,-sz*.64,0,sz*.70);shade.addColorStop(0,cols[4]);shade.addColorStop(.43,cols[2]);shade.addColorStop(1,cols[0]);g.fillStyle=shade;
        g.beginPath();g.moveTo(-sz*.8,0);
        for(let n=0;n<=12;n++){const u=n/12;g.lineTo(-sz*.8+u*sz*1.72,-Math.sin(Math.PI*u)*sz*(.51+r()*.15))}
        for(let n=12;n>=0;n--){const u=n/12;g.lineTo(-sz*.8+u*sz*1.72,Math.sin(Math.PI*u)*sz*(.45+r()*.17))}g.closePath();g.fill();
        g.fillStyle=cols[2+Math.floor(r()*3)];g.beginPath();g.moveTo(-sz*.9,0);g.lineTo(sz,0);g.lineWidth=2;g.strokeStyle=cols[0];g.stroke();
        for(let n=0;n<9;n++){const u=n/9,xx=-sz*.82+u*sz*1.6,ln=sz*(.66-.44*Math.abs(u-.35));for(const side of [-1,1]){g.beginPath();g.moveTo(xx,-1);g.quadraticCurveTo(xx+ln*.44,side*ln*.4,xx+ln*.70,side*ln);g.lineTo(xx+ln*.26,side*ln*.2);g.fill()}}
      }else{
        const leaf=[[-.04,-1],[.18,-.57],[.35,-.68],[.40,-.34],[.84,-.53],[.66,-.10],[.94,.02],[.57,.25],[.31,.22],[.55,.45],[.14,.61],[0,.82],[-.13,.61],[-.53,.45],[-.31,.22],[-.57,.25],[-.94,.02],[-.66,-.10],[-.84,-.53],[-.4,-.34],[-.35,-.68],[-.18,-.57]];
        g.beginPath();leaf.forEach(([a,b],j)=>j?g.lineTo(a*sz,b*sz):g.moveTo(a*sz,b*sz));g.closePath();g.fill();
        g.strokeStyle=cols[0]+'60';g.lineWidth=1.4;g.beginPath();g.moveTo(0,sz*.8);g.lineTo(0,-sz*.8);g.moveTo(0,sz*.2);g.lineTo(sz*.7,-sz*.3);g.moveTo(0,sz*.2);g.lineTo(-sz*.7,-sz*.3);g.stroke();
      }g.restore();
    }
  });
}
function data(){return {p:[],uv:[],n:[],rgb:[],idx:[]}}
function appendTube(b,points,radii,segments=7){
  const j0=b.p.length/3;let distance=0;
  for(let k=0;k<points.length;k++){
    const p=points[k],direction=norm(sub(points[Math.min(k+1,points.length-1)],points[Math.max(k-1,0)]));
    if(k)distance+=Math.hypot(...sub(p,points[k-1]));
    const u=norm(cross(Math.abs(direction[2])>.84?[1,0,0]:[0,0,1],direction)),v=norm(cross(direction,u));
    for(let j=0;j<=segments;j++){
      const a=j*TAU/segments,N=add(scale(u,Math.cos(a)),scale(v,Math.sin(a))),r=radii[k]*(1+.07*Math.sin(a*3+k*.29));
      b.p.push(...add(p,scale(N,r)));b.n.push(...N);b.uv.push(j/segments,distance*1.4);
      if(k&&j){const q=j0+k*(segments+1)+j,prev=q-segments-1;b.idx.push(prev-1,prev,q-1,prev,q,q-1)}
    }
  }
}
function addCard(b,p,N,w,h,roll,shade=1){
  const n=norm(N),x=norm(cross(Math.abs(n[1])>.95?[1,0,0]:[0,1,0],n)),y=cross(n,x);
  const u=add(scale(x,Math.cos(roll)),scale(y,Math.sin(roll))),v=add(scale(x,-Math.sin(roll)),scale(y,Math.cos(roll))),k=b.p.length/3;
  for(const [a,c] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    b.p.push(...add(p,add(scale(u,a*w*.5),scale(v,c*h*.5))));b.n.push(...n);b.uv.push(a*.5+.5,c*.5+.5);b.rgb.push(shade,shade,shade*.95);
  }b.idx.push(k,k+1,k+2,k,k+2,k+3);
}
function geoData(T,b,hasColor=false){
  const g=new T.Geometry();g.setAttribute('position',new T.Attribute(new Float32Array(b.p),3));g.setAttribute('uv',new T.Attribute(new Float32Array(b.uv),2));g.setAttribute('normal',new T.Attribute(new Float32Array(b.n),3));
  if(hasColor)g.setAttribute('color',new T.Attribute(new Float32Array(b.rgb),3));g.setIndex(b.idx);return g;
}
function globe(r){const y=r()*2-1,a=r()*TAU,s=Math.sqrt(1-y*y);return [Math.cos(a)*s,y,Math.sin(a)*s]}
function leafGroup(b,r,p,rx,ry,rz,count,span,evergreen=false){
  for(let i=0;i<count;i++){
    const q=globe(r),d=.22+.78*Math.pow(r(),.45),a=q.map((v,k)=>v*[rx,ry,rz][k]*d),pos=add(p,a),v=globe(r),normal=[v[0],Math.abs(v[1])+.40,v[2]];
    const w=span*(.68+r()*.55),h=w*(evergreen?.63:.86);addCard(b,pos,normal,w,h,r()*TAU,.76+.20*d+.06*r());
  }
}
function deciduous(T,variant,low=false){
  const r=rand(2483+variant*371),wood=data(),leaf=data(),lean=(r()-.5)*.28,az=r()*TAU,dx=Math.cos(az)*lean,dz=Math.sin(az)*lean;
  const tip=[dx,.91,dz],fork=[dx*.37,.43,dz*.37];
  appendTube(wood,[[0,-.015,0],[0,.10,0],[dx*.16,.34,dz*.12],fork,[dx*.62,.67,dz*.65],tip],[.058,.043,.034,.028,.019,.003],low?5:8);
  if(!low)for(let i=0;i<5;i++){const a=i*TAU/5+r()*.36;appendTube(wood,[[0,.06,0],[Math.cos(a)*.07,.018,Math.sin(a)*.07],[Math.cos(a)*.11,-.02,Math.sin(a)*.11]],[.023,.017,.003],6)}
  const branches=low?5:7+variant%2;
  for(let i=0;i<branches;i++){
    const a=i*2.399+variant*.64+r()*.51,baseY=.29+i/branches*.34+(r()-.5)*.075,rad=mix(.39,.2,i/branches)*(0.71+r()*.54),y=baseY+.19+r()*.21;
    const a0=[dx*baseY,baseY,dz*baseY],end=[Math.cos(a)*rad+dx*.5,y,Math.sin(a)*rad+dz*.5],mid=add(scale(add(a0,end),.5),[Math.cos(a)*.035,-.095,Math.sin(a)*.05]);
    appendTube(wood,[a0,add(scale(add(a0,mid),.5),[.014,0,-.009]),mid,end],[.023*(1-i/branches*.65),.016,.010,.002],low?5:7);
    const center=add(end,[0,.045,0]);leafGroup(leaf,r,center,.19+r()*.072,.14+r()*.065,.17+r()*.07,low?13:38,low?.22:.15);
    if(!low&&i%2===0){const a2=a+.74+r()*.55,p=add(mid,[Math.cos(a2)*.13,.12,Math.sin(a2)*.13]);appendTube(wood,[mid,p],[.009,.0018],5);leafGroup(leaf,r,add(p,[0,.035,0]),.12,.09,.12,19,.13)}
  }
  leafGroup(leaf,r,add(tip,[0,-.01,0]),.19,.10,.18,low?15:45,low?.21:.145);
  return {wood:geoData(T,wood),leaf:geoData(T,leaf,true)};
}
function evergreen(T,variant,low=false){
  const r=rand(7683+variant*473),wood=data(),leaf=data(),tilt=(r()-.5)*.055;
  appendTube(wood,[[0,-.01,0],[tilt*.2,.3,0],[tilt*.5,.66,.01],[tilt,1,.01]],[.038,.025,.016,.002],low?5:8);
  const tiers=low?6:8;
  for(let j=0;j<tiers;j++){
    const f=j/(tiers-1),y=.27+.67*f,rad=.26*(1-.82*f)*(0.8+r()*.3),n=low?3:5;
    for(let i=0;i<n;i++){
      const a=i*TAU/n+j*1.15+r()*.25,p=[Math.cos(a)*rad+tilt*y,y-.015+r()*.045,Math.sin(a)*rad];
      if(!low)appendTube(wood,[[tilt*y,y,0],scale(add(p,[tilt*y,y-.04,0]),.5),p],[.015*(1-f*.7),.006,.0015],5);
      leafGroup(leaf,r,p,rad*.55+.03,.032+.026*(1-f),rad*.42+.025,low?5:12,low?.153:.125,true);
      if(!low&&f<.6)leafGroup(leaf,r,scale(add(p,[tilt*y,y+.018,0]),.5),rad*.35,.05,rad*.3,7,.10,true);
    }
  }
  leafGroup(leaf,r,[tilt*.94,.98,0],.06,.06,.06,10,.08,true);
  return {wood:geoData(T,wood),leaf:geoData(T,leaf,true)};
}

// Individually illustrated complete tree silhouettes for distant forest.
// Their irregular crowns are built from painted, overlapping tiny leaf
// branches over visible trunks. Each distant tree uses three oblique faces;
// the five different species/colour drawings share one padded texture atlas.
function farTreeAtlas(T){
  const W=384,H=512;
  return canvasTexture(T,W*5,H,(g)=>{
    for(let k=0;k<5;k++){
      const r=rand(5390+k*773),cols=colors[k];g.save();g.translate(k*W,0);
      const twig=(points,w)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#554c38';g.stroke();};
      const lobe=(x,y,rx,ry,seed)=>{
        const shade=g.createLinearGradient(x-rx*.20,y-ry,x+rx*.5,y+ry);shade.addColorStop(0,cols[4]);shade.addColorStop(.36,cols[3]);shade.addColorStop(.68,cols[2]);shade.addColorStop(1,cols[0]);g.fillStyle=shade;g.beginPath();
        for(let j=0;j<=26;j++){const a=j*TAU/26,m=.86+.10*Math.cos(j*2.5+seed)+r()*.13,px=x+Math.cos(a)*rx*m,py=y+Math.sin(a)*ry*m;j?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();g.fill();
        for(let j=0;j<85;j++){const a=r()*TAU,d=Math.sqrt(r()),xx=x+Math.cos(a)*rx*.87*d,yy=y+Math.sin(a)*ry*.82*d,sz=2+r()*7;g.fillStyle=cols[clamp(Math.floor(r()*3+((yy<y)?2:.5)),0,4)];g.beginPath();if(k===4){g.ellipse(xx,yy,sz,sz*.35,(r()-.5)*.7,0,TAU)}else{g.ellipse(xx,yy,sz,sz*.63,r()*TAU,0,TAU)}g.fill()}
      };
      if(k===4){
        const cx=192+7*(r()-.5);twig([[cx+2,498],[cx,290],[cx+5,140],[cx,18]],12);
        for(let j=0;j<11;j++){
          const f=j/10,y=388-f*340,w=Math.max(9,153*(1-f*.91)*(0.90+r()*.12));
          twig([[cx,y-8],[cx-w*.49,y+3],[cx-w,y+18]],4*(1-f)+1);twig([[cx,y-5],[cx+w*.49,y+2],[cx+w*.97,y+14]],4*(1-f)+1);
          lobe(cx-w*.50,y-4,w*.60,15+16*(1-f),j);lobe(cx+w*.49,y+2,w*.57,18+13*(1-f),j+3);lobe(cx,y-13,w*.61,28+8*(1-f),j+8);
        }
        lobe(cx+1,32,17,31,1);
      }else{
        const cx=173+r()*34,bend=(r()-.5)*28;
        const trunk=g.createLinearGradient(cx-18,0,cx+18,0);trunk.addColorStop(0,'#4e4538');trunk.addColorStop(.45,'#8d785b');trunk.addColorStop(1,'#524332');g.fillStyle=trunk;
        g.beginPath();g.moveTo(cx-17,500);g.quadraticCurveTo(cx-10,375,cx-4,315);g.quadraticCurveTo(cx+bend-4,244,cx+bend,155);g.lineTo(cx+bend+7,155);g.quadraticCurveTo(cx+bend+10,278,cx+7,320);g.quadraticCurveTo(cx+12,390,cx+17,500);g.closePath();g.fill();
        const blobs=[];
        for(let j=0;j<12;j++){
          const f=j/11,a=j*2.399+k*.42,x=cx+Math.sin(a)*(110-21*f)+bend*f,y=260-155*f+Math.cos(a)*39;
          twig([[cx+4,356-f*103],[cx+(x-cx)*.48,y+45],[x,y+12]],8-f*5);
          blobs.push([x,y,48+r()*34,34+r()*33,j]);
        }
        blobs.push([cx+bend,67,61,46,3]);blobs.sort((a,b)=>b[1]-a[1]);
        for(const b of blobs)lobe(...b);
      }g.restore();
    }
  });
}
function distantTree(b,x,y,z,h,width,k,R,planes=3){
  const spin=R()*TAU;
  for(let i=0;i<planes;i++){
    const a=spin+i*Math.PI/planes,n=[Math.cos(a),0,Math.sin(a)];
    addCard(b,[x,y+h*.50,z],n,width,h,Math.PI,.86+R()*.08);
    // addCard's default up vector for a horizontal normal points upward at
    // roll 0 or pi depending winding; explicitly set the upright UV.
    const last=b.uv.length-8,pad=.008;
    for(let j=0;j<4;j++){
      const u=b.uv[last+j*2],v=b.uv[last+j*2+1];b.uv[last+j*2]=(k+pad+u*(1-2*pad))/5;b.uv[last+j*2+1]=1-v;
    }
  }
}

function populateScenery(context){
  const {T,t,g,L,edge,R,nearest,reserve,arts,forestDensity}=context,{minX,maxX,minZ,maxZ}=t.bounds;
  const bark=barkMap(T),leafMaps=colors.map((_,i)=>leafArt(T,i));
  const spray=new Image();
  spray.onload=()=>{
    for(const [index,rotation] of [0,-14,24].entries()){
      const map=leafMaps[index],canvas=map.image,ctx=canvas.getContext('2d');
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.save();
      ctx.filter='hue-rotate('+rotation+'deg) saturate(90%)';
      ctx.drawImage(spray,0,0,canvas.width,canvas.height);
      ctx.restore();
      map.needsUpdate=true;
    }
  };
  spray.src=new URL('./moonshine-assets/maple-spray.png',import.meta.url).href;
  const barkMat=new T.Lit({color:0xdcc9a9,map:bark});
  const leafMats=leafMaps.map((map,k)=>new T.Lit({map,vertexColors:true,alphaTest:.39,side:T.double,emissive:k===4?0x1b3220:0x642706,emissiveIntensity:.09}));
  const treeModels=[];
  for(let variant=0;variant<4;variant++)for(let lod=0;lod<2;lod++)treeModels.push({id:'maple-'+variant+'-'+lod,color:variant,...deciduous(T,variant,!!lod)});
  for(let variant=0;variant<3;variant++)for(let lod=0;lod<2;lod++)treeModels.push({id:'pine-'+variant+'-'+lod,color:4,...evergreen(T,variant,!!lod)});
  const variantFor=(pine,variant,low)=>treeModels[pine?8+variant%3*2+(low?1:0):variant%4*2+(low?1:0)];
  const batches=new Map(),farBatches=new Map(),node=new T.Node();let treeCount=0,nearCount=0,farCount=0;
  const oc=document.createElement('canvas');oc.width=oc.height=4096;
  const shadow=oc.getContext('2d'),sz=Math.max(maxX-minX,maxZ-minZ)+160,scale=4096/sz;
  shadow.fillStyle='#fff';shadow.fillRect(0,0,4096,4096);
  shadow.setTransform(scale,0,0,scale,(80-minX)*scale,(80-minZ)*scale);
  const shadeRng=rand(7891);
  function tree(x,z,q,h,model,hero=false){
    const d=q.dist-edge,wide=h*(model.color===4?.38:.60),y=t.groundAt(x,z);
    if(!hero&&(d<wide+2.5||reserve(x,z,q,wide*.50)||reservedSign(q,L)&&d<90||q.f>.295&&q.f<.37&&d<22||landmarkSightline(q)))return;
    if(d<68&&(hero||shadeRng()<.38)){
     const dx=h*1.52,dz=-h*1.04;
     shadow.strokeStyle='#161622ba';shadow.lineWidth=.66;
     shadow.beginPath();shadow.moveTo(x,z);shadow.lineTo(x+dx,z+dz);shadow.stroke();
     for(let b=0;b<11;b++){
       const a=b*2.399,u=.43+b*.048;
       shadow.lineWidth=.51-b*.024;
       shadow.beginPath();shadow.moveTo(x+dx*u,z+dz*u);
       const tx=x+dx*(u+.23)+Math.cos(a)*wide*.57,tz=z+dz*(u+.23)+Math.sin(a)*wide*.49;
       shadow.lineTo(tx,tz);shadow.stroke();
       shadow.lineWidth=.24;
       for(const s of [-1,1]){
        shadow.beginPath();shadow.moveTo(tx,tz);shadow.lineTo(tx+Math.cos(a+s*.73)*4,tz+Math.sin(a+s*.73)*4);shadow.stroke();
       }
     }
     shadow.fillStyle='#09071396';
     for(let k=0;k<148;k++){
       const a=shadeRng()*TAU,r=Math.sqrt(shadeRng())*wide;
       shadow.beginPath();shadow.ellipse(x+dx+r*Math.cos(a),z+dz+r*Math.sin(a)*.8,.23+shadeRng()*h*.07,.13+shadeRng()*h*.05,-.48,0,TAU);shadow.fill()
     }
    }
    if(d>165){
      const key=Math.floor(x/180)+','+Math.floor(z/180);if(!farBatches.has(key))farBatches.set(key,data());
      distantTree(farBatches.get(key),x,y-.16,z,h*(.95+R()*.14),h*(model.color===4?.63:1.01)*(0.88+R()*.22),model.color,R);treeCount++;farCount++;return;
    }
    const key=model.id+':'+Math.floor(x/230)+','+Math.floor(z/230);if(!batches.has(key))batches.set(key,{model,items:[],near:d<90});
    node.position.set(x,y-.20,z);node.rotation.set(0,R()*TAU,0);node.scale.set(h*(.84+R()*.32),h,h*(.83+R()*.31));node.updateMatrix();
    const tint=.88+R()*.18,batch=batches.get(key);batch.items.push([node.matrix.clone(),new T.Color(tint,tint,tint*.97)]);treeCount++;if(d<95)nearCount++;
  }
  for(const [a,b,side] of [[.385,.45,1],[.575,.66,1],[.78,.873,1],[.395,.45,-1],[.818,.85,-1]]){
    for(let s=a*L;s<b*L;s+=12+R()*10){
     const p=t.sampleAt(s),D=edge+17+R()*5,x=p.pos.x+side*D*p.right.x,z=p.pos.z+side*D*p.right.z;
     tree(x,z,nearest(x,z),20+R()*5,variantFor(false,Math.floor(R()*3),false));
    }
  }
  for(const [f,side,H,D] of [[.81,1,30,19],[.823,1,18,16],[.614,-1,21,18],[.638,-1,15,13],[.62,1,25,17],[.405,1,27,18],[.418,1,28,18],[.428,-1,20,16],[.802,-1,15,14]]){
    const p=t.sampleAt(f*L),x=p.pos.x+side*(D+edge)*p.right.x,z=p.pos.z+side*(D+edge)*p.right.z;
    tree(x,z,nearest(x,z),H,variantFor(false,1,false),true);
  }
  // Broad, organically distributed groves fill the mountain slopes with an
  // economical distant tree representation, rather than isolated spheres.
  for(let x=minX-620;x<=maxX+620;x+=17.0)for(let z=minZ-620;z<=maxZ+620;z+=17.0){
    const xx=x+(R()-.5)*17.1,zz=z+(R()-.5)*17.1,q=nearest(xx,zz),d=q.dist-edge;if(d<24||d>690)continue;
    const fld=farmMask(q.f,q.side,d),a=forestDensity(xx,zz,q),alt=t.groundAt(xx,zz),remote=d>165;
    if(fld>.4||reserve(xx,zz,q,4)||d<95&&reservedSign(q,L)||a<.09)continue;
    const concentration=.12+a*1.52+(remote?.16:0);if(R()>Math.min(.92,concentration)||d>450&&R()>.78)continue;
    const pine=R()<clamp(.28+alt*.0022+(q.f>.40&&q.f<.62?.18:0),.15,.67),climate=noise(xx*.016+8,zz*.016-19),variant=pine?Math.floor(R()*3):climate>.59?2:climate<.32?1:climate>.52?0:3;
    const h=(pine?17.5:15.2)+R()*(pine?12.6:11.8)+(d>280?2.6:0),model=variantFor(pine,variant,d>105);tree(xx,zz,q,h,model);
  }
  for(const side of [-1,1])for(let s=45;s<L-45;s+=6.35){
    const q=t.sampleAt(s+R()*6),f=q.s/L,d=16+R()*10,off=edge+d,N=Math.hypot(q.right.x,q.right.z),x=q.pos.x+side*off*q.right.x/N,z=q.pos.z+side*off*q.right.z/N,nn=nearest(x,z);
    if(nn.side!==side||cycleDistance(q.s,nn.s,L)>24||f<.11||f>.92||reserve(x,z,nn,11)||reservedSign(nn,L)||farmMask(f,side,d)>.28||R()>.56+forestDensity(x,z,nn)*.44)continue;
    const pine=R()<.38,variant=pine?Math.floor(R()*3):Math.floor(R()*4),h=(pine?18:12)+R()*10;tree(x,z,nn,h,variantFor(pine,variant,false));
  }
  // On the broad exposed hill faces, overlapping patches of low blueberry,
  // sumac and autumn shrub associate with the existing wooded areas. Their
  // mixed colour and density give the slope continuous vegetation while
  // keeping billboards, covered bridge and signature landmark sightlines.
  const brushBatches=new Map(),brushRand=rand(702191);let shrubCount=0;
  for(let x=minX-310;x<=maxX+310;x+=9.7)for(let z=minZ-310;z<=maxZ+310;z+=9.7){
    const X=x+(brushRand()-.5)*10,Z=z+(brushRand()-.5)*10,q=nearest(X,Z),d=q.dist-edge;
    if(d<19||d>245||reserve(X,Z,q,2)||landmarkSightline(q)||farmMask(q.f,q.side,d)>.45)continue;
    // A steep, conspicuously open face behind the biscuit board at 10% was
    // verified in native gameplay. Fill the face from lower scrub to small
    // higher trees, preserving the low open advertising frontage itself.
    const defining=slopeCover(X,Z,q)>.43&&d>22&&d<210;
    const h=t.groundAt(X,Z),slope=Math.max(Math.abs(t.groundAt(X+6,Z)-h),Math.abs(t.groundAt(X,Z+6)-h))/6;
    const grove=forestDensity(X,Z,q),patch=noise(X*.023+9,Z*.036-11),band=noise(X*.008-5,Z*.012+9);
    if(!defining&&(slope<.23&&d>80||grove<.19||brushRand()>.39)||brushRand()>clamp((defining?.54:.22)+patch*.46+band*.12))continue;
    if(defining&&d>92&&brushRand()<.26&&q.dist>98){
      const k=band>.6?2:band<.33?1:3,H=6+brushRand()*6,key=Math.floor(X/180)+','+Math.floor(Z/180);
      if(!farBatches.has(key))farBatches.set(key,data());distantTree(farBatches.get(key),X,h-.14,Z,H,H*(.75+brushRand()*.25),k,brushRand);farCount++;treeCount++;
    }
    const count=defining?5+Math.floor(brushRand()*3):2+Math.floor(brushRand()*3),a=brushRand()*TAU;
    const tint=patch>.64?2:patch<.30?0:3;
    for(let j=0;j<count;j++){
      const angle=a+j*2.4,rad=j===0?0:2.1+brushRand()*4.7,xx=X+Math.cos(angle)*rad,zz=Z+Math.sin(angle)*rad,nn=nearest(xx,zz);
      if(nn.dist-edge<15||reserve(xx,zz,nn,1.2)||landmarkSightline(nn))continue;
      let tall=(1.05+brushRand()*2.2)*(defining?1.65:1);if(reservedSign(nn,L)&&nn.dist<70)tall=Math.min(tall,2.4);
      const yy=t.groundAt(xx,zz),w=tall*(.82+brushRand()*.46),key=tint+':'+Math.floor(xx/200)+','+Math.floor(zz/200);
      if(!brushBatches.has(key))brushBatches.set(key,{tint,data:data()});const buffer=brushBatches.get(key).data;
      leafGroup(buffer,brushRand,[xx,yy+tall*.50,zz],w,tall*.48,w*.74,d>95?6:10,tall*.87);shrubCount++;
    }
  }
  // Build continuous wooded bands on the defining east-facing slopes.
  // The compact full-tree silhouettes overlap to form actual forest masses;
  // they use the same batched distant atlas, rather than expensive hero meshes.
  const ridgeRand=rand(283929);let ridgeCount=0;
  for(let x=minX-40;x<=maxX+510;x+=12)for(let z=minZ-130;z<=maxZ+10;z+=12){
    const X=x+(ridgeRand()-.5)*10,Z=z+(ridgeRand()-.5)*10,q=nearest(X,Z),d=q.dist-edge,cover=slopeCover(X,Z,q);
    if(cover<.38||d<61||d>385||reserve(X,Z,q,5)||landmarkSightline(q)||reservedSign(q,L)&&q.dist<102||farmMask(q.f,q.side,d)>.33)continue;
    const y=t.groundAt(X,Z),wood=noise(X*.014+59,Z*.014-27),patch=noise(X*.034+7,Z*.031-42);
    if(ridgeRand()>clamp((cover*.72+.23)*(wood>.31?.98:.57)))continue;
    const k=wood>.62?4:patch>.66?2:patch<.34?1:patch>.48?0:3;
    const h=10.8+ridgeRand()*6.9+cover*2.6,w=h*(k===4?.69:1.08)*(.88+ridgeRand()*.23),key=Math.floor(X/180)+','+Math.floor(Z/180);
    if(!farBatches.has(key))farBatches.set(key,data());distantTree(farBatches.get(key),X,y-.18,Z,h,w,k,ridgeRand);ridgeCount++;treeCount++;farCount++;
  }
  // Continue the planned woodland behind the farm and the hollow. Use the
  // existing low-detail atlas beyond the roadside canopy, keeping pads clear.
  const groveRand=rand(31742);
  for(let x=minX-450;x<maxX+450;x+=11){
    for(let z=minZ-450;z<maxZ+450;z+=11){
      const xx=x+groveRand()*10,zz=z+groveRand()*10;
      const q=nearest(xx,zz),d=q.dist-edge;
      if(d<74||d>510||reserve(xx,zz,q,5)||landmarkSightline(q)||reservedSign(q,L)||farmMask(q.f,q.side,d)>.2)continue;
      const cover=noise(xx*.012,zz*.012);
      if(groveRand()>.48+.46*cover)continue;
      const key=Math.floor(xx/180)+','+Math.floor(zz/180);
      if(!farBatches.has(key))farBatches.set(key,data());
      const k=groveRand()<.14?4:Math.floor(groveRand()*4);
      const height=13+groveRand()*12;
      distantTree(farBatches.get(key),xx,t.groundAt(xx,zz)-.48,zz,height,height*(k===4?.72:1.15),k,groveRand,2);
      farCount++;
      treeCount++;
    }
  }
  for(const {model,items,near} of batches.values())for(const k of ['wood','leaf']){
    const mat=k==='wood'?barkMat:leafMats[model.color],inst=new T.Instances(model[k],mat,items.length);
    inst.name='Moonshine forest '+model.id+' '+k;inst.receiveShadow=true;inst.castShadow=near;
    for(let i=0;i<items.length;i++){inst.setMatrixAt(i,items[i][0]);inst.setColorAt(i,items[i][1]);}
    inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true;inst.computeBoundingSphere?.();g.add(inst);
  }
  const farMat=new T.Lit({map:farTreeAtlas(T),vertexColors:true,alphaTest:.36,side:T.double,emissive:0x44361b,emissiveIntensity:.14});
  for(const [cell,b] of farBatches){const m=new T.Mesh(geoData(T,b,true),farMat);m.name='Distant Appalachian forest '+cell;g.add(m);}
  for(const [cell,{tint,data:b}] of brushBatches){const m=new T.Mesh(geoData(T,b,true),leafMats[tint]);m.name='Hillside sumac and blueberry drifts '+cell;m.receiveShadow=true;g.add(m);}
  return {treeCount,nearCount,farCount,ridgeCount,forestBatches:batches.size,farForestBatches:farBatches.size,shrubCount,brushBatches:brushBatches.size,...populateGroundDetail(context,oc,sz)};
}
function populateGroundDetail(context,oc,sz){
  const {T,t,g,L,edge,R,nearest,reserve,arts,forestDensity}=context,{minX,maxX,minZ,maxZ}=t.bounds;
  // Jagged sandstone shoulders and individual stratified talus shelves.
  const rockMat=new T.Phong({map:arts.stone,bumpMap:arts.stone,bumpScale:.19,shininess:5,specular:0x232728,vertexColors:true});
  const rockBatches=new Map();
  function rock(x,z,q,radius,height){
    if(q.dist<edge+radius+4||reserve(x,z,q,radius+4)||reservedSign(q,L)&&q.dist<70||landmarkSightline(q))return;
    // Weathered broken shelves, not tall isolated tapered stone piles. The
    // broad foot goes well into the actual slope, with an asymmetric crown.
    height=Math.min(height,radius*(.47+R()*.24));
    const y=t.groundAt(x,z)-height*.36,key=Math.floor(x/150)+','+Math.floor(z/150);if(!rockBatches.has(key))rockBatches.set(key,{p:[],u:[],i:[],c:[]});
    const b=rockBatches.get(key),start=b.p.length/3,n=9,spin=R()*TAU,rz=radius*(.60+R()*.48),rings=[0,.26,.68,.94,1],profile=[.88,1,.86,.69,.50];
    const face=Array.from({length:n},()=>.78+R()*.44),shift=(R()-.5)*radius*.37;
    for(let k=0;k<rings.length;k++)for(let j=0;j<=n;j++){
      const a=j*TAU/n+spin,v=rings[k],taper=profile[k]*face[j%n]*(1+.11*Math.sin((j%n)*2.4+spin+k));
      const yy=y+height*v+height*.095*Math.sin((j%n)*1.6+k),X=x+Math.cos(a)*radius*taper+shift*v,Z=z+Math.sin(a)*rz*taper+height*.10*Math.cos(k*1.3+spin);
      b.p.push(X,yy,Z);b.u.push(j/n*radius*.27+spin*.1,v*height*.35+Math.sin((j%n)*.77)*.19);
      const color=new T.Color(0xdcd8cd),shade=.80+.20*v+.095*Math.sin((j%n)*.85+spin);b.c.push(color.r*shade,color.g*shade,color.b*shade);
      if(k&&j){const p=start+k*(n+1)+j,a0=p-n-1;b.i.push(a0-1,p-1,a0,a0,p-1,p)}
    }
    const top=b.p.length/3;b.p.push(x+shift,y+height*.96,z);b.u.push(.5,height*.35);b.c.push(.62,.61,.58);const end=start+(rings.length-1)*(n+1);for(let j=0;j<n;j++)b.i.push(end+j,top,end+j+1);
  }
  for(const side of [-1,1])for(let s=L*.255;s<L*.79;s+=19){
    const q=t.sampleAt(s),off=edge+13+R()*38,N=Math.hypot(q.right.x,q.right.z),x=q.pos.x+side*off*q.right.x/N,z=q.pos.z+side*off*q.right.z/N,nn=nearest(x,z);
    if(cycleDistance(q.s,nn.s,L)>40||R()>.37)continue;const size=3+R()*9;rock(x,z,nn,size,2.9+R()*9.8);
  }
  for(let x=minX-510;x<=maxX+510;x+=39)for(let z=minZ-510;z<=maxZ+510;z+=39){
    const xx=x+(R()-.5)*35,zz=z+(R()-.5)*35,q=nearest(xx,zz);
    if(q.dist<48||q.dist>540||q.f<.23||q.f>.84||relief(xx,zz)<.51||R()>.16)continue;
    const size=6+R()*16;rock(xx,zz,q,size,5+R()*18);
  }
  for(const [cell,b] of rockBatches){const m=mesh(T,g,'Stratified rock cut '+cell,b.p,b.u,b.i,rockMat,b.c);m.castShadow=true;}
  const ocMap=new T.Texture(oc);ocMap.flipY=false;ocMap.needsUpdate=true;
  const mat=t.group.children[0].material,prior=mat.onBeforeCompile;
  mat.onBeforeCompile=function(s,r){
    prior.call(this,s,r);
    s.uniforms.canopyMap={value:ocMap};s.fragmentShader='uniform sampler2D canopyMap;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);
      float sunPatch=texture2D(canopyMap,(wp.xz-vec2(${(minX-80).toFixed(4)},${(minZ-80).toFixed(4)}))/${sz.toFixed(4)}).r;
      vec2 lightUV=wp.xz*.069;
 float specks=texture2D(stampedeAggregate,lightUV).r;
 sunPatch=mix(sunPatch,smoothstep(.39,.535,specks+sunPatch*.24-.068),.34*(1.-smoothstep(.71,.99,sunPatch)));
 float quartz=texture2D(stampedeAggregate,vMapUv*vec2(2.,14.)).r;
      outgoingLight=(outgoingLight*1.32+vec3(.36,.24,.1)*smoothstep(.47,.89,quartz)*grazing)*mix(vec3(.24,.29,.41),vec3(1.),sunPatch);
      #include <opaque_fragment>`);
  };
  // Outlined tobacco plots are open places on the farm approaches. Every
  // crop row is laid onto the actual triangulated terrain, with 3D leaf cards
  // rising from weathered earth instead of a painted flat grid.
  const plants=canvasTexture(T,256,256,(c,w,h)=>{
    const r=rand(29371);c.clearRect(0,0,w,h);
    for(let i=0;i<10;i++){
      const a=i*TAU/10+(r()-.5)*.25,dx=Math.cos(a),dy=Math.sin(a),L=45+r()*55,x=w*.5,y=h*.54;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+dx*L*.4-dy*21,y+dy*L*.4+dx*17,x+dx*L*.82-dy*24,y+dy*L*.82+dx*22,x+dx*L,y+dy*L);c.bezierCurveTo(x+dx*L*.87+dy*17,y+dy*L*.87-dx*12,x+dx*L*.26+dy*20,y+dy*L*.26-dx*17,x,y);c.closePath();c.fillStyle=['#617e2d','#748c35','#8b9a3d','#aab954','#c3c66c'][i%5];c.fill();c.strokeStyle='#d6cb7a88';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*L*.93,y+dy*L*.93);c.stroke();
    }
  });
  const cropMaterial=new T.Lit({map:arts.crop,side:T.double}),cropLeaves=new T.Lit({map:plants,alphaTest:.42,side:T.double,color:0xedf1bc});
  let farmRows=0;
  for(const [a,b,side] of [[.082,.137,-1],[.199,.246,-1],[.841,.908,-1]]){
    const p=[],uv=[],idx=[],leaf=data();
    for(let d=a===.199?7:18;d<91;d+=3.8){
      let previous=-1;
      for(let s=a*L+((d-33)%11)*.6;s<=b*L;s+=3.5){
        const q=t.sampleAt(s),N=Math.hypot(q.right.x,q.right.z),nx=q.right.x/N,nz=q.right.z/N,x=q.pos.x+side*(edge+d)*nx,z=q.pos.z+side*(edge+d)*nz,nn=nearest(x,z);
        if(nn.side!==side||cycleDistance(s,nn.s,L)>38||nn.dist<edge+6||a!==.199&&(reserve(x,z,nn,8)||reservedSign(nn,L)&&d<70)||a===.199&&Math.abs(nn.f-.213)<.002&&d>9&&d<30){previous=-1;continue;}
        const k=p.length/3;
        for(const delta of [-1.65,0,1.65]){const X=x+nx*delta,Z=z+nz*delta;p.push(X,t.groundAt(X,Z)+.065+(delta===0?.15:0),Z);uv.push(delta/3.3+.5,s/6.4);}
        if(previous>=0)idx.push(previous,previous+1,k,previous+1,k+1,k,previous+1,previous+2,k+1,previous+2,k+2,k+1);previous=k;
        const y=t.groundAt(x,z)+1.03,w=2.26+R()*.4;addCard(leaf,[x,y,z],[.1,1,.2],w,w*.85,R()*TAU,.9);addCard(leaf,[x,y-.05,z],[nx,.32,nz],w,w*.75,R()*.6,.85);
      }
      farmRows++;
    }
    if(p.length)mesh(T,g,'Cultivated tobacco soil '+a,p,uv,idx,cropMaterial);
    if(leaf.p.length){const m=new T.Mesh(geoData(T,leaf),cropLeaves);m.name='Tobacco leaf rows '+a;m.receiveShadow=true;g.add(m);}
  }
  const fallen=[],tint=[],lr=rand(77024);
  for(const f of [.201,.404,.417,.603,.616,.803,.813]){
   for(let n=0;n<920;n++){
    const s=f*L+(lr()-.32)*68,p=t.sampleAt(s),side=lr()<.5?1:-1;
    const origin=p.pos.clone().addScaledVector(p.right,side*(t.roadHalfWidth-.7-lr()**4*4.1)).addScaledVector(p.up,.071);
    const radius=.044+.107*lr(),a=lr()*TAU,col=new T.Color([0xec7913,0x983413,0xd9450d,0xe8ad30,0xab5725][Math.floor(lr()*5)]);
    for(let tip=0;tip<14;tip++)for(const v of [-1,tip,tip+1]){
      const angle=a+v*TAU/14,r=v<0?0:radius*(v%2?.45:1)*(.8+.2*Math.cos(v*TAU/14));
      const point=origin.clone().addScaledVector(p.right,r*Math.cos(angle)).addScaledVector(p.tangent,r*Math.sin(angle));
      fallen.push(point.x,point.y,point.z);tint.push(col.r,col.g,col.b)
    }
   }
  }
  const drift=new T.Geometry();drift.setAttribute('position',new T.Attribute(fallen,3));drift.setAttribute('color',new T.Attribute(tint,3));
  const autumn=new T.Mesh(drift,new T.Basic({vertexColors:true,side:T.double}));autumn.name='Windfall along maple shoulders';g.add(autumn);
  // Warm sedge, grasses and shrub islands on the roadside. Deliberate motif
  // differences by sector, avoiding signage and visible safety markers.
  const tuft=canvasTexture(T,256,256,(c,w,h)=>{
    const r=rand(6933);c.clearRect(0,0,w,h);
    for(let k=0;k<56;k++){
      const x=w*.5+(r()-.5)*70,y=h-24,dx=(r()-.5)*155,len=40+r()*147,wide=1.4+r()*4;
      c.beginPath();c.moveTo(x-wide,y);c.quadraticCurveTo(x+dx*.35-wide,y-len*.58,x+dx,y-len);c.quadraticCurveTo(x+dx*.42+wide,y-len*.51,x+wide,y);c.closePath();c.fillStyle=['#66773b','#88994c','#a1a451','#c0b766','#cfaa65','#75853b'][k%6];c.fill();
    }
  });
  const tuftMat=new T.Lit({map:tuft,alphaTest:.36,side:T.double,color:0xe4e2ab}),detailBatches=new Map();
  for(const side of [-1,1])for(let s=0;s<L;s+=1.6){
    const q=t.sampleAt(s+R()*2),N=Math.hypot(q.right.x,q.right.z),rx=q.right.x/N,rz=q.right.z/N;
    const d=2.1+R()*15,off=edge+d,x=q.pos.x+side*off*rx,z=q.pos.z+side*off*rz,nn=nearest(x,z);
    if(nn.dist<edge+1.7||cycleDistance(s,nn.s,L)>26||reserve(x,z,nn,.8)||R()>.46+forestDensity(x,z,nn)*.43)continue;
    const key=Math.floor(x/180)+','+Math.floor(z/180);if(!detailBatches.has(key))detailBatches.set(key,data());const b=detailBatches.get(key);
    for(let j=0;j<3;j++){
      const X=x+(R()-.5)*2.5,Z=z+(R()-.5)*2.5,nearestGrass=nearest(X,Z);if(nearestGrass.dist<edge+1.0)continue;
      const h=.55+R()*1.12,y=t.groundAt(X,Z)+h*.40,w=.8+R()*.87,angle=R()*TAU;
      addCard(b,[X,y,Z],[Math.cos(angle),.15,Math.sin(angle)],w,h,0,.9);addCard(b,[X,y,Z],[-Math.sin(angle),.18,Math.cos(angle)],w,h,0,.9);
    }
  }
  for(const [cell,b] of detailBatches){const m=new T.Mesh(geoData(T,b),tuftMat);m.name='Ground anchored verge grass '+cell;m.receiveShadow=true;g.add(m);}
  return {rockBatches:rockBatches.size,farmRows,vergeBatches:detailBatches.size};
}
