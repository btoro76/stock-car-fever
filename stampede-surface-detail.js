// Stampede-local microdetail and car contact material. All geometry, simulation
// and the common WebGL renderer remain the existing game objects.

export function prepareAggregate(canvas,image){
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height;
  ctx.drawImage(image,0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
  let mean=0;
  for(let i=0;i<d.length;i+=4)mean+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];
  mean/=w*h;
  // Neutral midpoint detail is a multiplicative material-response mask, not
  // a second colored asphalt layer. This keeps painted stripes saturated.
  for(let i=0;i<d.length;i+=4){
    const l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];
    const v=Math.max(13,Math.min(242,128+(l-mean)*1.72));
    d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
}

export function installRoadMicrodetail(material,detail){
  const original=material.onBeforeCompile,cacheKey=material.customProgramCacheKey;
  material.onBeforeCompile=function(shader,renderer){
    original.call(this,shader,renderer);
    shader.uniforms.stampedeAggregate={value:detail};
    shader.fragmentShader=shader.fragmentShader.replace('float reach = shutter *','float reach = shutter * .62 *')
      .replace('#include <common>',`#include <common>
      uniform sampler2D stampedeAggregate;`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        // vMapUv spans 27.5m by about 31m, so the detail tile is 1.65–1.8m.
        vec2 gritUv=vMapUv*vec2(16.7,18.5);
        float stampedeGrit=texture2D(stampedeAggregate,gritUv).r;
        diffuseColor.rgb*=1.0+(stampedeGrit-.5)*.92;`)
      .replace('#include <opaque_fragment>',`
        #if NUM_DIR_LIGHTS > 0
          // Dry mineral aggregate admits only a bounded, grain-masked grazing
          // reflection. Multiplication retains texture in even the brightest
          // sunward view, unlike an additive wide specular wash.
          vec3 eye=normalize(vViewPosition);
          vec3 surfaceNormal=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
          if(dot(surfaceNormal,eye)<0.)surfaceNormal=-surfaceNormal;
          float angle=1.0-clamp(dot(surfaceNormal,eye),0.,1.);
          float sunFacing=clamp(dot(reflect(-eye,surfaceNormal),directionalLights[0].direction),0.,1.);
          float exposed=smoothstep(.015,.12,reflectedLight.directDiffuse.g);
          float grains=smoothstep(.52,.73,stampedeGrit);
          outgoingLight*=vec3(1.)+vec3(.24,.15,.075)*angle*pow(sunFacing,20.)*exposed*grains;
        #endif
        #include <opaque_fragment>
      `);
  };
  material.customProgramCacheKey=()=>cacheKey.call(material)+'-stampede-aggregate-rev4';
  material.needsUpdate=true;
}

function contactTexture(T){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  // Neutral dark underbody and four dense tire-contact patches. The little
  // shadow decal is local to the car; directional shadows are still cast by
  // the actual body and wheels into the track shadow map.
  c.fillStyle='#100f0c';
  for(let i=0;i<19;i++){
    const pad=12+i*.94,zpad=24+i*1.12;
    c.globalAlpha=.014+i/19*.035;
    c.beginPath();c.roundRect(pad,zpad,w-2*pad,h-2*zpad,48-1.25*i);c.fill();
  }
  c.globalAlpha=1;
  for(const x of [.18,.82])for(const z of [.25,.75]){
    const X=w*x,Y=h*z;
    const glow=c.createRadialGradient(X,Y,6,X,Y,44);
    glow.addColorStop(0,'#090907e8');glow.addColorStop(.38,'#0a0908a9');glow.addColorStop(1,'#09090700');
    c.save();c.translate(X,Y);c.scale(.72,1.13);c.translate(-X,-Y);c.fillStyle=glow;c.fillRect(X-44,Y-44,88,88);c.restore();
  }
  const texture=new T.Texture(canvas);texture.colorSpace=T.srgb;texture.name='Stampede neutral car underbody and tire contact';texture.needsUpdate=true;
  return texture;
}

export function installStampedeCarContact(T,game,track){
  const texture=contactTexture(T),saved=new Map();
  for(const visual of [game.playerVisual,...game.aiPack.cars.map(car=>car.visual)]){
    visual?.root?.traverse(object=>{
      const m=object.material;
      if(!object.isMesh||object.geometry?.type!=='PlaneGeometry'||!m?.isMeshBasicMaterial||!m.transparent||m.depthWrite!==false||!m.map||saved.has(m))return;
      // The original vehicle contact plane is horizontal and close to the
      // bottom of the root. Other transparent vehicle meshes are untouched.
      if(Math.abs(object.rotation.x+Math.PI/2)>.01||Math.abs(object.position.y-.013)>.002)return;
      saved.set(m,{map:m.map,opacity:m.opacity});m.map=texture;m.opacity=.91;m.needsUpdate=true;
    });
  }
  const restore=track.stampedeRestoreLight;
  track.stampedeRestoreLight=()=>{
    for(const [material,original] of saved){material.map=original.map;material.opacity=original.opacity;material.needsUpdate=true;}
    texture.dispose();restore?.();
  };
  track.stampedeContactMaterials=saved.size;
}
