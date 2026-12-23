import {buildMotorCityVenue} from './motor-city-venue.js';
import {buildMotorCityLandmarks} from './motor-city-landmarks.js';
import {buildMotorCityIndustrial} from './motor-city-industrial.js';
import {buildMotorCityCommercial} from './motor-city-commercial.js';
import {buildMotorCitySkyline} from './motor-city-skyline.js';
import {buildMotorCityInfill} from './motor-city-infill.js';
import {preloadIronTrackGpu} from './iron-core.js';

// Motor City Mile: only scenery, sky and local animation. The existing
// road frames, physics, wall collision and driving cameras are untouched.
const mix=(a,b,t)=>a+(b-a)*t;
function citySky(T,t,player){
  const skyCanvas=document.createElement('canvas');
  skyCanvas.width=4096;
  skyCanvas.height=1536;
  const ctx=skyCanvas.getContext('2d');
  ctx.fillStyle='#fc8457';
  ctx.fillRect(0,0,4096,1536);
  const map=new T.Texture(skyCanvas);
  map.colorSpace=T.srgb;
  map.wrapS=T.repeat;
  map.needsUpdate=true;
  const gradient=ctx.createLinearGradient(0,636,0,1355);
  for(const [f,color] of [[0,'#272254'],[.3,'#7c396f'],[.54,'#d85260'],[.68,'#ff8651'],[.79,'#ffa358'],[1,'#ff9960']])gradient.addColorStop(f,color);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,4096,1536);
  // Sunlit wisps and deep cloud banks, calculated once for this sky.
  let seed=3828;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<154;i++){
   const x=rng()*4096,y=837+rng()*381,w=75+rng()*286;
   for(let j=0;j<17;j++){
    let px=x+(rng()-.5)*w,py=y+(rng()-.5)*27,r=11+28*rng();
    ctx.save();ctx.translate(px,py);ctx.scale(3.3,.48);
    const v=ctx.createRadialGradient(0,0,0,0,0,r);
    v.addColorStop(0,j<11?'#53265559':'#ffd58a68');v.addColorStop(1,'#b4494000');
    ctx.fillStyle=v;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
   }
  }
  map.needsUpdate=true;t.motorSkyReady=Promise.resolve();
  const mat=new T.Basic({map,side:T.back,fog:false,depthWrite:false});
  const dome=new T.Mesh(new T.Sphere(1450,72,32,0,Math.PI*2,0,Math.PI*.61),mat);dome.name='Motor City late afternoon painted sky';dome.renderOrder=-1;t.group.add(dome);
  const update=()=>dome.position.copy(player?.worldPos||t.samples[0].pos);update();t.motorUpdates.push(update);
}

function trackFascia(T,t){
  const c=document.createElement('canvas');c.width=2048;c.height=128;const ctx=c.getContext('2d');
  ctx.fillStyle='#234f93';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#e5b74e';ctx.fillRect(0,6,c.width,6);ctx.fillRect(0,116,c.width,6);
  for(const x of [80,1850]){for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x+i*32,84);ctx.lineTo(x+20+i*32,43);ctx.lineTo(x+48+i*32,43);ctx.lineTo(x+28+i*32,84);ctx.fill();}}
  ctx.fillStyle='#fff2c9';ctx.font='italic 900 69px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('MOTOR CITY MILE',1024,65);
  const map=new T.Texture(c);map.colorSpace=T.srgb;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  const mat=new T.Lit({map,side:T.double,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  // Small signage on straight barriers, with existing safety edges and
  // corner markers still intact. No new wall or collision surface.
  const specs=[[-162,-92,1],[-74,-7,1],[10,72,1],[730,797,1],[811,879,1]];
  for(const [start,end,side] of specs){
    const vertices=[],uv=[],indices=[];
    for(let i=0;i<=20;i++){
      const s=mix(start,end,i/20),r=t.sampleAt(s),x=side*(t.wallOffset-.018);
      for(const [v,y] of [[0,.15],[1,.92]]){vertices.push(...r.pos.clone().addScaledVector(r.right,x).addScaledVector(r.up,y).toArray());uv.push(1-i/20,v);}
      if(i){const k=i*2;indices.push(k-2,k,k-1,k,k+1,k-1);}
    }
    const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(vertices,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
    const band=new T.Mesh(geo,mat);band.name='Motor City straight barrier lettering';band.receiveShadow=true;t.group.add(band);
  }
}

// A small grazing reflection follows the sun and breaks up on exposed grit.
export function cityAsphalt(material){
  const compile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      #if NUM_DIR_LIGHTS > 0
        float sunset=pow(max(0.,sunFacing),11.)*exposed;
        float sparkle=smoothstep(.32,.79,stampedeGrit);
        float glow=pow(.5+.5*sin(vMapUv.x*32.+stampedeGrit*1.3+sin(vMapUv.y*.36)),6.);
        outgoingLight+=vec3(.43,.18,.053)*sunset*sparkle*angle+vec3(.24,.098,.041)*(.17+glow)*(.18+.82*sparkle)*angle;
      #endif
      #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=> 'motor-city-sunset-grit-v1';
}

export function motorSunset(game,T,track,hemi){
  const day=game.daylight;
  const previous={axis:day.axis.clone(),color:day.sun.color.clone(),intensity:day.sun.intensity};
  if(hemi)previous.sky={color:hemi.color.clone(),ground:hemi.groundColor.clone(),intensity:hemi.intensity};
  function aim(axis){
    day.axis.copy(axis).normalize();
    day.right.crossVectors(new T.Vec(0,1,0),day.axis).normalize();
    day.up.crossVectors(day.axis,day.right);
  }
  aim(new T.Vec(.46,.29,-.89));
  day.sun.color.setHex(0xffbc72);
  day.sun.intensity=3.56;
  if(hemi){
    hemi.color.setHex(0xd5daff);
    hemi.groundColor.setHex(0xffb589);
    hemi.intensity=1.59;
  }
  track.motorRestoreLight=()=>{
    aim(previous.axis);
    day.sun.color.copy(previous.color);
    day.sun.intensity=previous.intensity;
    if(hemi){
      hemi.color.copy(previous.sky.color);
      hemi.groundColor.copy(previous.sky.ground);
      hemi.intensity=previous.sky.intensity;
    }
  };
}

export function buildMotorCityScenery(T,t,player){
  t.motorMainObjects=[];t.motorUpdates=[];
  citySky(T,t,player);
  buildMotorCityVenue(T,t);
  buildMotorCityInfill(T,t);
  buildMotorCityLandmarks(T,t);
  buildMotorCityIndustrial(T,t);
  buildMotorCitySkyline(T,t);
  buildMotorCityCommercial(T,t);
  trackFascia(T,t);
  let elapsed=0;
  t.updateScenery=dt=>{const step=Math.max(0,Number.isFinite(dt)?dt:0);elapsed+=step;for(const update of t.motorUpdates)update(elapsed,step);};
}

export function prewarmMotorCityGpu(game,t){
  const renderer=game.renderer;if(!renderer?.initTexture||!renderer?.compile)return;
  const relief=new Set();t.group.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if(!m)return;for(const map of [m.map,m.emissiveMap])if(map?.userData?.file&&!map.userData.asset)map.userData.asset=map.userData.file;
    for(const key of ['bumpMap','normalMap','alphaMap'])if(m[key])relief.add(m[key]);
  }});
  preloadIronTrackGpu(game,t);for(const map of relief)try{renderer.initTexture(map);}catch(error){console.warn('Motor City texture prewarm',error.name);}
}
