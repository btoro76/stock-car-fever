// Stampede's authored sky, road and safety-wall materials. Only the isolated
// Stampede course calls these builders. The scene remains a native WebGL scene.
import {prepareAggregate,installRoadMicrodetail} from './stampede-surface-detail.js';
const ASSET=new URL('./assets/stampede-sunset/',import.meta.url);
const SKY_AZIMUTH=.729;
const SOURCE_SUN_U=.691;
const SKY_HEIGHT=Math.PI*.55;
const SKY_SCALE=.879;
const SUN_ELEVATION=.143;
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}

function map(T,c,name,color=true){
  const texture=new T.Texture(c);texture.name=name;
  if(color)texture.colorSpace=T.srgb;
  texture.wrapS=texture.wrapT=T.repeat;texture.anisotropy=8;
  texture.generateMipmaps=true;texture.needsUpdate=true;
  return texture;
}
function loadArtwork(track,texture,url,apply){
  texture.userData.asset=url.href;texture.userData.authored=false;
  const ready=new Promise((resolve,reject)=>{
    const source=new Image();
    source.onload=()=>{
      try{
        apply(source);texture.userData.authored=true;texture.needsUpdate=true;
        texture.dispatchEvent({type:'iron-art-ready'});resolve(texture);
      }catch(e){reject(e);}
    };
    source.onerror=()=>reject(new Error('Unable to decode Stampede artwork: '+url.href));
    source.src=url.href;
  });
  // Avoid an unhandled rejection if this track is left before its assets decode.
  ready.catch(e=>console.warn(e.message));
  (track.stampedeLightingAssets??=[]).push(ready);
}

export function buildStampedeSunset(T,track,player){
  const w=4096,h=1152,c=canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
  const fallback=g.createLinearGradient(0,0,0,h);
  fallback.addColorStop(0,'#243966');fallback.addColorStop(.64,'#b46f74');fallback.addColorStop(1,'#ed995a');
  g.fillStyle=fallback;g.fillRect(0,0,w,h);
  const skyMap=map(T,c,'Stampede golden Texas cumulus sunset panorama');
  track.stampedeSkyTexture=skyMap;
  skyMap.wrapT=1001; // ClampToEdgeWrapping, the lower horizon should not repeat at zenith.
  loadArtwork(track,skyMap,new URL('texas-violet-low-sunset-panorama.png',ASSET),image=>{
    const skyH=Math.round(h*SKY_SCALE);
    const unwrapped=canvas(w,skyH),p=unwrapped.getContext('2d',{willReadFrequently:true});
    p.imageSmoothingQuality='high';p.drawImage(image,0,0,w,skyH);
    // Preserve the cloud forms with a single linear elevation projection.
    // Blend the repeat seam, then rotate the artwork to the actual sunlight
    // azimuth used by the directional light below.
    const margin=96,edges=p.getImageData(0,0,w,skyH);
    for(let y=0;y<skyH;y++)for(let x=0;x<margin;x++){
      const a=(y*w+x)*4,b=(y*w+w-1-x)*4,fade=.5*(1-x/margin)**2;
      for(let k=0;k<3;k++){
        const left=edges.data[a+k],right=edges.data[b+k];
        edges.data[a+k]=left*(1-fade)+right*fade;edges.data[b+k]=right*(1-fade)+left*fade;
      }
    }
    p.putImageData(edges,0,0);
    const turn=Math.round(w*(SKY_AZIMUTH-SOURCE_SUN_U));
    g.drawImage(unwrapped,0,0,w-turn,skyH,turn,0,w-turn,skyH);
    g.drawImage(unwrapped,w-turn,0,turn,skyH,0,0,turn,skyH);
    const horizon=g.getImageData(0,skyH-1,w,1);
    const line=g.createImageData(w,1);
    // Continue the photographic horizon under the course's terrain. The
    // continuation avoids a stretched line and is consistent with distance fog.
    for(let y=skyH;y<h;y++){
      const fade=Math.min(1,(y-skyH)/(h-skyH)*1.65);
      for(let x=0;x<w;x++){
        const a=x*4;
        line.data[a]=horizon.data[a]*(1-fade)+239*fade;
        line.data[a+1]=horizon.data[a+1]*(1-fade)+159*fade;
        line.data[a+2]=horizon.data[a+2]*(1-fade)+109*fade;line.data[a+3]=255;
      }
      g.putImageData(line,0,y);
    }
  });
  const material=new T.Basic({map:skyMap,side:T.back,fog:false,depthWrite:false});
  const dome=new T.Mesh(new T.Sphere(1600,112,44,0,Math.PI*2,0,SKY_HEIGHT),material);
  dome.name='Stampede photographic Texas sunset panorama';dome.renderOrder=-1;
  track.group.add(dome);
  const follow=()=>dome.position.copy(player?.worldPos||track.samples[0].pos);follow();track.stampedeUpdates.push(follow);
}

function tiledAsphalt(ctx,image,w,h,columns,rows){
  ctx.fillStyle='#484442';ctx.fillRect(0,0,w,h);
  if(!image)return;
  const tw=w/columns,th=h/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    ctx.save();ctx.translate(i*tw,j*th);
    if((i+j)%2) {ctx.translate(tw,0);ctx.scale(-1,1);}
    if(j%2){ctx.translate(0,th);ctx.scale(1,-1);}
    ctx.drawImage(image,0,0,tw+1,th+1);ctx.restore();
  }
}
function paintRoad(ctx,w,h,image){
  tiledAsphalt(ctx,image,w,h,4,5);
  ctx.fillStyle='rgba(151,127,103,.105)';ctx.fillRect(0,0,w,h);
  const r=random(21370);
  // Thin and broad continuous tire paths, with irregular edges and wear. The
  // long axis of this atlas is the centreline distance, so the scuff follows
  // the banked curve instead of forming straight marks across it.
  for(const lane of [.225,.5,.775])for(const edge of [-.033,.033]){
    const centre=(lane+edge)*w;
    const grad=ctx.createLinearGradient(centre-95,0,centre+95,0);
    grad.addColorStop(0,'#1a171500');grad.addColorStop(.5,'#14121246');grad.addColorStop(1,'#1a171500');
    ctx.fillStyle=grad;ctx.fillRect(centre-95,0,190,h);
    for(let i=0;i<140;i++){
      const x=centre+(r()+r()-1)*110,y=r()*h,length=(.06+r()*.38)*h,width=1+r()*5;
      ctx.fillStyle=r()<.85?'rgba(16,14,15,.12)':'rgba(144,119,90,.065)';
      for(const shift of [0,-h])ctx.fillRect(x,y+shift,width,length);
    }
  }
  // Real painted lane marks with texture showing through worn/chipped edges.
  for(const x of [.362,.638])for(let i=0;i<4;i++){
    const xx=x*w,yy=i*h/4+.045*h/4,l=.36*h/4,markWidth=.0052*w;
    ctx.fillStyle='#e5d8b9';ctx.fillRect(xx,yy,markWidth,l);
    for(let j=0;j<270;j++){
      ctx.fillStyle='rgba(58,48,40,.19)';ctx.fillRect(xx+r()*markWidth,yy+r()*l,1+r()*3,1+r()*4);
    }
  }
  // Existing width preserved, now worn red/cream painted concrete curbs.
  const width=.059*w;
  for(const x of [0,w-width]){
    for(let i=0;i<8;i++){
      const y=i*h/8,col=i%2?'#e9d8b5':'#a72b18';
      ctx.fillStyle=col;ctx.fillRect(x,y,width,h/8);
      const bevel=ctx.createLinearGradient(x,0,x+width,0);
      bevel.addColorStop(0,'#3a1c0d4a');bevel.addColorStop(.2,'#fff2ce20');bevel.addColorStop(.88,'#ffe9bf1a');bevel.addColorStop(1,'#1c0d0650');
      ctx.fillStyle=bevel;ctx.fillRect(x,y,width,h/8);
      ctx.fillStyle='#3c2d2750';ctx.fillRect(x,y,width,2.6);
      for(let j=0;j<340;j++){
        ctx.fillStyle=j%4?'#382a1c40':'#e7d5a278';ctx.fillRect(x+r()*width,y+r()*h/8,1+r()*6,1+r()*9);
      }
    }
  }
  ctx.fillStyle='#e4b724';ctx.fillRect(width+5,0,8,h);
  ctx.fillStyle='#e6dbc5';ctx.fillRect(w-width-13,0,8,h);
  // Contact at the two wall bases and short irregular asphalt repair seams.
  const contact=w*.022;
  for(const side of [-1,1]){
    const a=side<0?0:w,b=side<0?contact:w-contact;
    const shade=ctx.createLinearGradient(a,0,b,0);shade.addColorStop(0,'#191512a8');shade.addColorStop(.22,'#211a1555');shade.addColorStop(1,'#211a1500');
    ctx.fillStyle=shade;ctx.fillRect(Math.min(a,b),0,contact,h);
  }
  for(let i=0;i<520;i++){
    const x=(.085+r()*.83)*w,y=r()*h,len=3+r()*21;
    ctx.strokeStyle=i%4?'#241e1a21':'#c0a48826';ctx.lineWidth=.65+r()*1.6;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(r()-.5)*5,y+len*.46);ctx.lineTo(x+(r()-.5)*8,y+len);ctx.stroke();
  }
}
export function buildStampedePavement(T,track){
  const size=3072,c=canvas(size,size),g=c.getContext('2d');
  paintRoad(g,size,size,null);
  const roadMap=map(T,c,'Stampede racing asphalt and rubber atlas');
  loadArtwork(track,roadMap,new URL('racing-asphalt-source.png',ASSET),image=>{
    paintRoad(g,size,size,image);
  });
  const microCanvas=canvas(1024,1024),microContext=microCanvas.getContext('2d');
  microContext.fillStyle='#808080';microContext.fillRect(0,0,1024,1024);
  const micro=map(T,microCanvas,'Stampede close mineral aggregate response',false);
  loadArtwork(track,micro,new URL('fine-racing-aggregate.png',ASSET),image=>prepareAggregate(microCanvas,image));
  const material=new T.Lit({map:roadMap,color:0xffffff,side:T.double});
  material.name='Stampede directional rubber and layered mineral aggregate';
  material.userData.stampedeAggregate=micro;
  material.addEventListener('dispose',()=>micro.dispose());
  return material;
}

export function buildStampedeWall(T,track){
  const width=4096,height=256,c=canvas(width,height),g=c.getContext('2d');
  function paint(concrete){
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,width,height);
  const w=3072,h=176,r=random(8392);
  g.setTransform(width/w,0,0,height/h,0,0);
  if(concrete){
    for(let i=0;i<32;i++){
      const tile=w/32;g.save();g.translate(i*tile,0);
      if(i%2){g.translate(tile,0);g.scale(-1,1);}
      g.drawImage(concrete,0,0,tile+1,h);g.restore();
    }
  }
  const shade=g.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,concrete?'#f7ecdb88':'#ebe1c8');shade.addColorStop(.23,concrete?'#eddfc173':'#eadac0');shade.addColorStop(.85,concrete?'#a6947d85':'#bfab95');shade.addColorStop(1,concrete?'#5d5148aa':'#967c66');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
  g.fillStyle=concrete?'#b52b1edc':'#b72c1f';g.fillRect(0,0,w,31);g.fillRect(0,h-22,w,22);
  const plaque=g.createLinearGradient(0,36,0,129);plaque.addColorStop(0,'#a82719');plaque.addColorStop(.5,'#8e2118');plaque.addColorStop(1,'#9c2b1d');
  g.fillStyle=plaque;g.fillRect(1080,36,912,94);
  g.strokeStyle='#e0b86a';g.lineWidth=2.5;g.strokeRect(1089,43,894,81);
  g.font='900 71px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f9dca6';
  g.fillText('★  STAMPEDE SPEEDWAY  ★',1536,87,862);
  for(let x=0;x<w;x+=256){
    g.fillStyle='#110d0b91';g.fillRect(x,0,2.5,h);
    g.fillStyle='#f4ddba70';g.fillRect(x+3,0,1.5,h);
    for(const y of [49,137]){
      const grime=g.createRadialGradient(x+22,y+1,1,x+22,y+2,10);grime.addColorStop(0,'#282018a0');grime.addColorStop(1,'#382d2500');g.fillStyle=grime;g.fillRect(x+11,y-9,22,22);
      g.fillStyle='#4e4338';g.beginPath();g.arc(x+22,y,4.8,0,Math.PI*2);g.fill();
      g.strokeStyle='#b7a48e';g.lineWidth=.8;g.beginPath();g.arc(x+22,y,4.3,Math.PI,Math.PI*1.58);g.stroke();
      g.fillStyle='#746b5e';g.beginPath();g.arc(x+22,y,2.2,0,Math.PI*2);g.fill();
    }
  }
  for(let i=0;i<22500;i++){
    const x=r()*w,y=r()*h;
    g.fillStyle=i%5?'rgba(76,49,34,'+(.035+r()*.15)+')':'rgba(246,219,172,.2)';
    const width=.65+r()*3,height=.5+r()*2.9;g.fillRect(x,y,width,height);
  }
  for(let i=0;i<350;i++){
    const x=r()*w,y=r()<.6?28+r()*10:h-28+r()*5;
    g.fillStyle='#563c2e50';g.fillRect(x,y,1+r()*8,1+r()*6);
  }
  for(let i=0;i<170;i++){
    const x=r()*w,y=24+r()*(h-49),len=4+r()*17;
    g.strokeStyle='#372c205a';g.lineWidth=.65+r()*.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+len*.43,y+(r()-.5)*5);g.lineTo(x+len,y+(r()-.5)*5);g.stroke();
  }
  for(let i=0;i<76;i++){
    const x=r()*w,y=34+r()*15,waste=2+r()*9,len=8+r()*51;
    const stain=g.createLinearGradient(x,y,x,y+len);stain.addColorStop(0,'#71544050');stain.addColorStop(1,'#71544000');g.fillStyle=stain;g.fillRect(x,y,waste,len);
  }
  g.setTransform(1,0,0,1,0,0);
  }
  paint(null);
  const texture=map(T,c,'Stampede authored pitted concrete and aged race safety walls');
  loadArtwork(track,texture,new URL('../stampede-rev4-structures/concrete.webp',ASSET),paint);
  return texture;
}

// Apply the course-specific artwork only after the original common road builder
// has completed. The existing collision/road/curb geometry and other circuits'
// construction remain the original implementation.
export function applyStampedeRoadArtwork(T,track){
  const meshes=track.group.children.filter(o=>o.isMesh);
  const pavementMesh=meshes[0];
  const walls=meshes.filter(o=>o.material?.map?.image?.width===1024&&o.material?.map?.image?.height===96);
  const start=meshes.find(o=>o.material?.map?.image?.width===1024&&o.material?.map?.image?.height===128);
  if(!pavementMesh?.geometry?.attributes?.uv||walls.length!==2||!start)throw new Error('Stampede road artwork expected original track surface, walls and timing stripe');
  const pavement=buildStampedePavement(T,track);
  track.motionSurface(pavement,track.totalLength/Math.round(track.totalLength/31));
  installRoadMicrodetail(pavement,pavement.userData.stampedeAggregate);
  const beforeFinish=pavement.onBeforeCompile;
  pavement.onBeforeCompile=function(s,r){beforeFinish.call(this,s,r);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 rayTX=normalize(-vViewPosition)*mat3(viewMatrix);
    float lightTX=pow(max(0.,dot(normalize(rayTX.xz),normalize(vec2(.92,-.37)))),21.);
    float glossTX=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);
    outgoingLight+=vec3(8.4,3.75,1.24)*lightTX*glossTX*smoothstep(.39,.65,stampedeGrit)*smoothstep(.38,.72,texture2D(stampedeAggregate,vMapUv*vec2(1.5,9.4)).r);
    #include <opaque_fragment>`)};
  pavementMesh.material.dispose();pavementMesh.material=pavement;pavementMesh.receiveShadow=true;

  const wallMap=buildStampedeWall(T,track),oldWallMap=walls[0].material.map;
  const repeats=Math.round(track.totalLength/51),oldRepeats=Math.round(track.totalLength/17);
  for(const [i,wall] of walls.entries()){
    const uv=wall.geometry.attributes.uv,scale=(i===1?-1:1)*repeats/oldRepeats;
    for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*scale);
    uv.needsUpdate=true;wall.material.map=wallMap;wall.material.needsUpdate=true;
  }
  oldWallMap.dispose();

  const timingMap=start.material.map,timingCanvas=timingMap.image,ctx=timingCanvas.getContext('2d');
  const unit=random(2189),w=timingCanvas.width,h=timingCanvas.height;
  for(let i=0;i<11000;i++){
    ctx.fillStyle=i%3?'#3b302912':'#fff0d61a';
    ctx.fillRect(unit()*w,unit()*h,1+unit()*3,1+unit()*2);
  }
  timingMap.needsUpdate=true;
}

function installCarSky(game,T,track){
  // Convert the actual authored dome into a stationary, latitude/longitude
  // reflection texture. Three generates one reflection cubemap from this
  // image and shares it across the 40 cars; no scene probe renders per frame.
  const source=track.stampedeSkyTexture.image;
  const w=2048,h=1024,c=canvas(w,h),g=c.getContext('2d'),edge=SKY_HEIGHT/Math.PI*h;
  g.translate(w,0);g.scale(-1,1);g.drawImage(source,0,0,w,Math.ceil(edge));g.setTransform(1,0,0,1,0,0);
  const ground=g.createLinearGradient(0,edge,0,h);
  ground.addColorStop(0,'#b58259');ground.addColorStop(.15,'#68513b');ground.addColorStop(1,'#392e28');
  g.fillStyle=ground;g.fillRect(0,edge,w,h-edge);
  const env=map(T,c,'Stampede static sunset reflections');
  env.mapping=303; // THREE.EquirectangularReflectionMapping.
  env.wrapT=1001;
  track.stampedeReflectionTexture=env;
  const previous=new Map();
  for(const visual of [game.playerVisual,...game.aiPack.cars.map(car=>car.visual)]){
    visual?.bodyGroup?.traverse(object=>{
      const m=object.material;
      if(!m?.envMap||!m.map||(!m.isMeshBasicMaterial&&!m.isMeshPhongMaterial)||previous.has(m))return;
      previous.set(m,{envMap:m.envMap,compile:m.onBeforeCompile});
      m.envMap=env;
      if(m.isMeshBasicMaterial){
        // Default hero shader draws Parkway-specific reflected roofing and
        // gates. Stampede instead reflects the real sunset direction, while
        // keeping the printed window and roll-cage markings in the same map.
        m.onBeforeCompile=shader=>{
          shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_fragment>',`
            specularStrength = 1.52 * specularStrength;
            #include <envmap_fragment>
          `);
        };
      }
      m.needsUpdate=true;
    });
  }
  // Share the same world-space skyline with the polished artwork on this
  // circuit. Only explicitly authored metal materials opt into reflections.
  track.group.traverse(object=>{
    const materials=object.isMesh?(Array.isArray(object.material)?object.material:[object.material]):[];
    for(const m of materials){
      if(!m?.userData?.stampedeMetalReflection||previous.has(m)||(!m.isMeshPhongMaterial&&!m.isMeshBasicMaterial))continue;
      previous.set(m,{envMap:m.envMap,compile:m.onBeforeCompile});
      m.envMap=env;m.needsUpdate=true;
    }
  });
  return ()=>{
    for(const [m,saved] of previous){m.envMap=saved.envMap;m.onBeforeCompile=saved.compile;m.needsUpdate=true;}
    env.dispose();
  };
}

export function stampedeLighting(game,T,track,hemi){
  const day=game.daylight,sun=day.sun,shadow=sun.shadow;
  const saved={axis:day.axis.clone(),right:day.right.clone(),up:day.up.clone(),
    intensity:sun.intensity,color:sun.color.clone(),span:day.span,near:shadow.camera.near,far:shadow.camera.far,
    left:shadow.camera.left,rightEdge:shadow.camera.right,top:shadow.camera.top,bottom:shadow.camera.bottom,
    normalBias:shadow.normalBias,bias:shadow.bias,shadowIntensity:shadow.intensity,
    hemi:hemi?{intensity:hemi.intensity,color:hemi.color.clone(),ground:hemi.groundColor.clone()}:null,
    fog:game.scene.fog?{object:game.scene.fog,color:game.scene.fog.color.clone(),near:game.scene.fog.near,far:game.scene.fog.far}:null};
  const az=SKY_AZIMUTH*Math.PI*2;
  day.axis.set(-Math.cos(az)*Math.cos(SUN_ELEVATION),Math.sin(SUN_ELEVATION),Math.sin(az)*Math.cos(SUN_ELEVATION)).normalize();
  day.right.crossVectors(new T.Vec(0,1,0),day.axis).normalize();
  day.up.crossVectors(day.axis,day.right);
  // Concentrate the existing 2048px shadow map on the visible racing corridor.
  // Its original texel-snapped camera following still provides stable shadows.
  day.span=140;
  Object.assign(shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:14,far:420});
  shadow.camera.updateProjectionMatrix();
  shadow.normalBias=.019;shadow.bias=-.000060;shadow.intensity=1;
  // Golden direct illumination and cooler skylight distinguish sunlit surfaces,
  // shaded structures and the pronounced long shadows of the approved scene.
  sun.color.setHex(0xffc38b);sun.intensity=4.55;
  // Keep the shadow hierarchy from the lower direct sun while recovering
  // the shaded shop timber and live-oak colors in the approved golden scene.
  if(hemi){hemi.intensity=1.66;hemi.color.setHex(0xf2ebff);hemi.groundColor.setHex(0xffddb4);}
  if(game.scene.fog){game.scene.fog.color.setHex(0xf2ad85);game.scene.fog.near=515;game.scene.fog.far=1530;}
  const inheritedSkyLight=track.skyLight.bind(track);
  // The sunlit track already casts real shadows; suppress the old arbitrary
  // Parkway cloud-dimming oscillation in Stampede's static-sunset car lighting.
  track.skyLight=(s,lane)=>.95+.05*inheritedSkyLight(s,lane);
  let active=true,restoreCars=null;
  track.stampedeLightingReady=track.stampedeLightingReady.then(()=>{
    if(active&&game.track===track)restoreCars=installCarSky(game,T,track);
  });
  track.stampedeLightingReady.catch(()=>{});
  track.stampedeRestoreLight=()=>{
    active=false;restoreCars?.();
    day.axis.copy(saved.axis);day.right.copy(saved.right);day.up.copy(saved.up);day.span=saved.span;
    sun.intensity=saved.intensity;sun.color.copy(saved.color);Object.assign(shadow.camera,{near:saved.near,far:saved.far,left:saved.left,right:saved.rightEdge,top:saved.top,bottom:saved.bottom});shadow.camera.updateProjectionMatrix();
    shadow.normalBias=saved.normalBias;shadow.bias=saved.bias;shadow.intensity=saved.shadowIntensity;
    if(hemi&&saved.hemi){hemi.intensity=saved.hemi.intensity;hemi.color.copy(saved.hemi.color);hemi.groundColor.copy(saved.hemi.ground);}
    if(saved.fog&&game.scene.fog===saved.fog.object){game.scene.fog.color.copy(saved.fog.color);game.scene.fog.near=saved.fog.near;game.scene.fog.far=saved.fog.far;}
  };
}
