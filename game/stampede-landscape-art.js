// Stampede art, measured in metres. The original golden-coast foliage artwork
// is reused with a distinct Texas live oak mesh and warm pasture material.
const tau=Math.PI*2;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,k)=>a.map(n=>n*k);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const lerp=(a,b,k)=>add(mul(a,1-k),mul(b,k));
const LEGACY_ART='./assets/golden-coast/';
const TERRAIN_ART='./assets/stampede-rev4-landscape/';
export function authoredLandscapeMap(h,file,fallback,repeat=true,directory=LEGACY_ART){
  const tex=h.tex('Stampede terrain art '+file,128,128,fallback);
  if(repeat)tex.wrapS=tex.wrapT=h.T.repeat;
  tex.anisotropy=8;
  tex.userData={artSource:file,loaded:false};
  tex.stampedeReady=typeof Image!=='undefined'?new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>{
      tex.dispose?.();tex.source=new tex.source.constructor(img);tex.needsUpdate=true;tex.userData.loaded=true;resolve(tex);
    };
    img.onerror=()=>{console.error('Stampede landscape artwork failed to load',file);reject(new Error('Stampede landscape artwork failed: '+file));};
    img.src=new URL(directory+file,import.meta.url).href;
  }):Promise.resolve(tex);
  return tex;
}

const simpleFill=color=>(g,w,h)=>{g.fillStyle=color;g.fillRect(0,0,w,h);};

export function stampedeGroundMaterial(T,h){
  const grass=authoredLandscapeMap(h,'dry-grass.png',simpleFill('#c0a26b'));
  const macro=authoredLandscapeMap(h,'rev7-meadow.webp',simpleFill('#998146'));
  const soil=authoredLandscapeMap(h,'ranch-prairie-detail.png',simpleFill('#746744'),true,TERRAIN_ART);
  const ground=new T.Lit({map:grass,vertexColors:true,color:0xffffff,side:T.double});
  ground.name='Texas ridged pasture, straw, chalk gravel and olive soil';
  ground.onBeforeCompile=shader=>{
    shader.uniforms.stampedeMeadow={value:macro};
    shader.uniforms.stampedePrairie={value:soil};
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      uniform sampler2D stampedeMeadow;
      uniform sampler2D stampedePrairie;
      float stampedeHash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float stampedeNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(stampedeHash(i),stampedeHash(i+vec2(1,0)),f.x),mix(stampedeHash(i+vec2(0,1)),stampedeHash(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>',`#ifdef USE_MAP
      vec2 st=vMapUv;
      float growth=stampedeNoise(st*.95+vec2(4.2,12.7));
      vec2 w=st+.16*vec2(stampedeNoise(st*1.45),stampedeNoise(st*1.45+vec2(6.7,3.4)));
      vec3 coarse=texture2D(stampedeMeadow,w*.42).rgb;
      vec3 straw=texture2D(map,w*5.4).rgb;
      vec3 micro=texture2D(stampedePrairie,mat2(.916,-.4,.4,.916)*w*7.8).rgb;
      float green=stampedeNoise(st*.33+vec2(7.3,31.6));
      float dry=smoothstep(.22,.76,growth);
      vec3 detail=mix(micro*vec3(1.39,1.27,1.18),straw*vec3(1.03,.99,.91),dry);
      vec3 pasture=mix(coarse,detail,.30+.34*dry);
      pasture*=mix(vec3(1.14,1.04,.90),vec3(.81,1.06,.84),smoothstep(.18,.76,green));
      diffuseColor.rgb*=pasture*1.19;
      float stampedeGrassRelief=dot(mix(micro,straw,dry),vec3(.299,.587,.114));
      #endif`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      #ifdef USE_MAP
      // Metric micro-relief from the actual grass/soil material. Fade away at
      // distance and use screen derivatives to avoid flickering thin blades.
      float stampedeRelief=.037*(1.0-smoothstep(24.0,105.0,length(vViewPosition)));
      vec3 stampedeDX=dFdx(-vViewPosition),stampedeDY=dFdy(-vViewPosition);
      vec3 stampedeR1=cross(stampedeDY,normal),stampedeR2=cross(normal,stampedeDX);
      float stampedeDet=dot(stampedeDX,stampedeR1)*faceDirection;
      vec3 stampedeGradient=sign(stampedeDet)*(stampedeR1*dFdx(stampedeGrassRelief)+stampedeR2*dFdy(stampedeGrassRelief));
      normal=normalize(normal*max(abs(stampedeDet),.00001)-stampedeGradient*stampedeRelief);
      #endif`);
  };
  ground.customProgramCacheKey=()=> 'stampede-photographic-pasture-relief-v4';
  return {ground,grass,macro,soil};
}

function surfaceRelief(h,source,name,width,height){
  // Separate non-colour height signal from the painted colour. Keep immutable
  // upload dimensions throughout loading and retain coherent texture UVs.
  const tex=h.tex(name,width,height,simpleFill('#818181'));
  tex.colorSpace='';tex.wrapS=tex.wrapT=h.T.repeat;tex.anisotropy=8;
  tex.stampedeReady=Promise.resolve(source.stampedeReady).then(()=>{
    const ctx=tex.image.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(source.image,0,0,width,height);
    const image=ctx.getImageData(0,0,width,height),d=image.data;
    const heights=new Float32Array(width*height);
    for(let i=0;i<heights.length;i++)heights[i]=d[4*i]*.299+d[4*i+1]*.587+d[4*i+2]*.114;
    const at=(x,y)=>heights[((y+height)%height)*width+(x+width)%width];
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=y*width+x,v=heights[i],average=(at(x-4,y)+at(x+4,y)+at(x,y-4)+at(x,y+4))*.25;
      const h0=Math.max(0,Math.min(255,128+(v-128)*.76+(v-average)*.66));
      d[4*i]=d[4*i+1]=d[4*i+2]=h0;d[4*i+3]=255;
    }
    ctx.putImageData(image,0,0);tex.needsUpdate=true;return tex;
  });
  return tex;
}

function data(){return {p:[],u:[],n:[],c:[],i:[]};}
function geometry(T,b,colors=false){
  const g=new T.Geometry();g.setAttribute('position',new T.Attribute(new Float32Array(b.p),3));
  g.setAttribute('uv',new T.Attribute(new Float32Array(b.u),2));
  g.setAttribute('normal',new T.Attribute(new Float32Array(b.n),3));
  if(colors)g.setAttribute('color',new T.Attribute(new Float32Array(b.c),3));
  g.setIndex(b.i);g.computeBoundingSphere();g.computeBoundingBox();return g;
}
function tube(b,points,radii,segments,seed){
  // Intermediate rings follow a smooth, crooked branch centreline. Close
  // trees retain natural rounded forks instead of visible elbow joints.
  if(segments>=8&&points.length>=3){
    const curve=[],widths=[];
    for(let k=0;k<points.length-1;k++){
      const p0=points[Math.max(0,k-1)],p1=points[k],p2=points[k+1],p3=points[Math.min(points.length-1,k+2)];
      for(const t of [0,.5]){
        curve.push(p1.map((v,i)=>.5*((2*v)+(-p0[i]+p2[i])*t+(2*p0[i]-5*v+4*p2[i]-p3[i])*t*t+(-p0[i]+3*v-3*p2[i]+p3[i])*t*t*t)));
        widths.push(radii[k]*(1-t)+radii[k+1]*t);
      }
    }
    curve.push(points[points.length-1]);widths.push(radii[radii.length-1]);points=curve;radii=widths;
  }
  const start=b.p.length/3,wraps=Math.max(1,Math.round(radii[0]*2.2));let walked=0;
  for(let k=0;k<points.length;k++){
    const p=points[k],axis=norm(sub(points[Math.min(k+1,points.length-1)],points[Math.max(k-1,0)]));
    if(k)walked+=Math.hypot(...sub(p,points[k-1]));
    const u=norm(cross(Math.abs(axis[1])>.86?[0,0,1]:[0,1,0],axis)),v=norm(cross(axis,u));
    for(let j=0;j<=segments;j++){
      const a=j*tau/segments,n=add(mul(u,Math.cos(a)),mul(v,Math.sin(a))),r=radii[k]*(1+.09*Math.cos(a*3+seed+k*.37)+.055*Math.sin(a*5+seed-k*.25));
      b.p.push(...add(p,mul(n,r)));b.n.push(...n);b.u.push(j/segments*wraps,walked*.56);
      const rootAO=.69+.31*Math.max(0,Math.min(1,(p[1]+.05)/2.0)),underside=.84+.16*Math.max(0,n[1]);
      const shade=rootAO*underside;
      b.c.push(shade,shade,shade*.97);
      if(k&&j){const q=start+k*(segments+1)+j,prev=q-segments-1;b.i.push(prev-1,prev,q-1,prev,q,q-1);}
    }
  }
}
function card(b,p,a,w,h,tilt,shade=1,uv=[0,0,1,1],crown=null){
  const n=[-Math.sin(a),0,Math.cos(a)],right=[Math.cos(a),0,Math.sin(a)],up=norm([n[0]*tilt,1,n[2]*tilt]);
  return planarCard(b,p,right,up,w,h,shade,uv,crown);
}
function planarCard(b,p,right,up,w,h,shade=1,uv=[0,0,1,1],crown=null){
  const surface=norm(cross(right,up)),n=norm(add(mul(surface,.68),[0,.80,0])),j=b.p.length/3;
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    const offset=add(mul(right,(u-.5)*w),mul(up,(v-.5)*h)),position=add(p,offset);
    b.p.push(...position);
    // The canopy's volume normal follows the crown, rather than the arbitrary
    // flat billboard orientation. This stabilizes sun/shadow across cards.
    const radial=crown?norm(add(crown,mul(offset,.12))):n;
    b.n.push(...radial);
    b.u.push(uv[0]+u*(uv[2]-uv[0]),uv[1]+v*(uv[3]-uv[1]));
    const tint=crown?shade*(.84+.16*v):shade*(.58+.42*v);
    b.c.push(tint,tint,tint*.98);
  }
  b.i.push(j,j+1,j+2,j,j+2,j+3);
}

function foliageLight(T,map,tint,canopy){
  const m=new T.Lit({map,vertexColors:true,alphaTest:canopy ? .48 : .36,side:T.double,color:tint,emissive:0x1b2612,emissiveIntensity:.065});
  m.name=canopy?'Oak crown: coherent volume shade and warm leaf transmission':'Low botanical leaf: rooted shade and warm tip response';
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float stampedeLeafLuma=dot(diffuseColor.rgb,vec3(.299,.587,.114));
      diffuseColor.rgb=max(vec3(0.0),mix(vec3(stampedeLeafLuma),diffuseColor.rgb,${canopy?'1.10':'1.18'}));
      ${canopy?'diffuseColor.rgb *= vec3(1.06,1.16,1.04);':''}`);
    if(canopy)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
      #ifdef DOUBLE_SIDED
      // Cards retain the authored outward volume normal on either side.
      normal *= faceDirection;
      #endif`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      #if NUM_DIR_LIGHTS > 0
        float stampedeBacklight=max(0.0,dot(-normal,directionalLights[0].direction));
        float stampedeLeafRim=pow(1.0-abs(dot(normal,normalize(vViewPosition))),1.25);
        float stampedeBrightLeaf=smoothstep(.045,.20,stampedeLeafLuma);
        float stampedeLeafTransmission=stampedeBacklight*(.28+.72*stampedeLeafRim)*(.66+.34*stampedeBrightLeaf);
        // Thin-leaf transmission, modulated by the authored albedo and cavity
        // shade, produces warm translucent edges without a uniform glow.
        outgoingLight += diffuseColor.rgb*${canopy?'vec3(1.50,.95,.24)':'vec3(.34,.20,.06)'}*stampedeLeafTransmission;
      #endif
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>canopy?'stampede-oak-canopy-shading-v4':'stampede-low-botanical-shading-v4';
  return m;
}

export function stampedeOakModels(T,h){
  const bark=authoredLandscapeMap(h,'oak-bark.png',simpleFill('#75634b'));
  const barkRelief=surfaceRelief(h,bark,'Stampede oak furrow height',512,768);
  const foliage=['oak-foliage-01.png','oak-foliage-02.png'].map(file=>authoredLandscapeMap(h,file,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.fillStyle='#57643c';g.beginPath();g.ellipse(w*.48,h*.53,w*.44,h*.38,-.4,0,tau);g.fill();
  },false));
  const detailed=authoredLandscapeMap(h,'live-oak-branch.png',(g,w,H)=>{g.clearRect(0,0,w,H);g.fillStyle='#53603a';g.beginPath();g.ellipse(w*.49,H*.53,w*.44,H*.39,-.36,0,tau);g.fill();},false,TERRAIN_ART);
  const woodMat=new T.Phong({map:bark,bumpMap:barkRelief,bumpScale:.185,color:0xe9d5b6,shininess:8,specular:0x1b130b,vertexColors:true});
  woodMat.name='Live oak weathered, fissured and lichen bark';
  const leaves=foliage.map((map,i)=>foliageLight(T,map,i?0xecebcf:0xe8efd5,true));
  const closeLeaves=[foliageLight(T,detailed,0xfff5db,true),foliageLight(T,detailed,0xe9f2d9,true)];
  function model(variant,lod){
    const r=h.rng(91523+variant*473),b=data(),f=data();
    const scaleHeight=.86+variant*.08,leanX=(r()-.5)*2.7,leanZ=(r()-.5)*2.25,phase=r()*tau;
    const trunk=[[0,-.92,0],[0,.13,0],[-.42,1.8,.31],[.18,3.2,.58],[leanX*.44,4.55,leanZ*.40],[leanX*.70,6.75,leanZ*.76],[leanX,9.6*scaleHeight,leanZ]];
    tube(b,trunk,[1.01,1.26,.86,.76,.62,.40,.055],lod===0?12:lod===1?8:6,variant);
    if(lod<2)for(let j=0;j<(lod===0?6:4);j++){
      const a=phase+j*tau/6,c=Math.cos(a),s=Math.sin(a),wide=2.15+r()*.7;
      tube(b,[[c*.46,.92,s*.46],[c*1.05,.39,s*1.05],[c*wide,-.04,s*wide],[c*(wide+.55),-.31,s*(wide+.55)]],[.42,.35,.13,.021],lod?5:7,j);
    }
    function spray(pos,wide,tall,number,shade){
      // Three-dimensional foliage volumes, with holes and staggered sprays.
      for(let k=0;k<number;k++){
        const a=r()*tau,rr=.18+Math.sqrt(r())*.72,dy=(r()-.5)*tall*.75,p=add(pos,[Math.cos(a)*wide*rr*.59,dy,Math.sin(a)*wide*rr*.59]);
        const w=wide*(.63+r()*.55),height=tall*(.64+r()*.57),v=r()*tau,tip=(r()-.5)*1.65;
        const radial=norm([p[0]-leanX*.30,(p[1]-5.1)*1.06,p[2]-leanZ*.30]);
        const spread=Math.hypot(p[0],p[2]),outer=Math.max(0,Math.min(1,spread/8.4)),top=Math.max(0,Math.min(1,(p[1]-5.1)/4.7));
        const cavity=.57+.25*outer+.22*top;
        const baked=shade*Math.max(.40,Math.min(1.0,cavity*(.91+r()*.14)));
        card(f,p,v,w,height,tip,baked,[0,0,1,1],radial);
        if(lod===0&&k%3===1){const right=[Math.cos(v),.13,Math.sin(v)],up=norm([-Math.sin(v),.60,Math.cos(v)]);planarCard(f,p,norm(right),up,w*.94,height*.95,baked*.89,[0,0,1,1],radial);}
      }
    }
    const arms=lod===2?5:6+variant%2;
    for(let j=0;j<arms;j++){
      const a=j*tau/arms+phase+(r()-.5)*.45,c=Math.cos(a),s=Math.sin(a),span=6.3+r()*2.1,base=trunk[2+j%3];
      const mid=[c*span*.35,4.1+r()*1.05,s*span*.35],arm=[c*span*.67,5.9+r()*1.4,s*span*.67],end=[c*span,7.3+r()*2.0,s*span];
      tube(b,[base,lerp(base,mid,.46),mid,arm,end],[.59+r()*.23,.51,.4,.245,.035],lod===0?10:lod===1?7:5,j+variant);
      const forks=lod===2?1:lod===1?2:3;
      for(let k=0;k<forks;k++){
        const v=a+(k-(forks-1)*.5)*(.49+r()*.15),dist=span*(.88+r()*.23),tip=[Math.cos(v)*dist,end[1]+.45+r()*1.8,Math.sin(v)*dist],fork=lerp(arm,tip,.57);
        if(lod<2)tube(b,[arm,fork,tip],[.22,.12,.017],lod?5:7,j*3+k+40);
        const spread=(lod===2?5.8:5.1)+r()*1.7;
        spray(tip,spread,3.9+r()*.8,lod===0?7:lod===1?4:4,.88+r()*.12);
        if(lod===0){const twig=add(tip,[Math.cos(v+.52)*1.65,.52+r()*.72,Math.sin(v+.52)*1.65]);tube(b,[fork,tip,twig],[.092,.054,.009],6,j*3+k+65);spray(twig,3.2+r()*.7,2.5,3,.98);}
      }
      if(lod===0&&j%2===0){const inner=lerp(mid,end,.52);inner[1]+=2.8;spray(inner,4.2,3.2,4,.82);}
    }
    const tips=lod===0?4:lod===1?3:2;
    for(let k=0;k<tips;k++){
      const a=k*2.4+phase,p=[leanX*.7+Math.cos(a)*(1.75+r()*1.5),9.9*scaleHeight+r()*1.3,leanZ*.7+Math.sin(a)*(1.75+r()*1.5)];
      if(lod<2)tube(b,[trunk[4],trunk[5],p],[.25,.15,.013],lod?5:7,k+15);
      spray(p,5.4+r()*.9,4.2,lod===0?8:lod===1?5:4,.98);
    }
    const wood=geometry(T,b,true),leaf=geometry(T,f,true);let radius=0;
    for(let j=0;j<f.p.length;j+=3)radius=Math.max(radius,Math.hypot(f.p[j],f.p[j+2]));
    return {wood,leaf,woodMat,leafMat:lod===0?closeLeaves[variant%2]:leaves[variant%2],radius,variant,lod};
  }
  return Array.from({length:12},(_,k)=>model(k%4,Math.floor(k/4)));
}

function flowerArt(h){
  // Lupinus texensis and mixed Indian paintbrush flowers. Every cluster has
  // rooted leaf fans and tapered spikes of separate blue bracts and white tips.
  const blue=h.tex('Texas bluebonnet cutout cluster',512,512,(c,w,H)=>{
    const r=h.rng(15022);c.clearRect(0,0,w,H);
    const stem=(a,b,col,l)=>{c.beginPath();c.moveTo(...a);c.quadraticCurveTo(a[0]+(b[0]-a[0])*.25,a[1]+(b[1]-a[1])*.7,...b);c.strokeStyle=col;c.lineWidth=l;c.stroke();};
    const petal=(x,y,rx,ry,a,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fillStyle=col;c.fill();};
    for(let i=0;i<28;i++){
      const x=38+r()*434,bottom=476+r()*31,xt=x+(r()-.5)*78,top=55+r()*220,l=(bottom-top)*.43;
      stem([x,bottom],[xt,top+20],'#5d6942',2.5+r()*2.7);
      for(let n=0;n<5;n++)for(const side of [-1,1]){const y=bottom-10-n*21,xx=x+(xt-x)*(bottom-y)/(bottom-top);petal(xx+side*(13+n*.65),y,16+r()*7,4.1+r()*4,side*(.28+r()*.62),['#263f32','#465f31','#718d49','#96a66a'][Math.floor(r()*4)]);}
      const red=i%8===0;
      const levels=11+Math.floor(r()*5);
      for(let n=0;n<levels;n++){
        const u=n/(levels-1),Y=top+l*(1-u),X=xt+(x-xt)*(Y-top)/(bottom-top),width=13.4*(1-u*.81)*(0.72+r()*.55);
        for(const side of [-1,1]){const xx=X+side*width*.43;petal(xx,Y,width*.67,4.2+r()*4.2,side*.38,red?['#ad4727','#d45d2e','#f48339'][n%3]:['#344c93','#3f5ab3','#5368c6','#6884dc','#5b66b8'][n%5]);if(n>levels*.65||r()<.28)petal(xx+side*width*.12,Y-2,2.5+r()*2,1.7+r()*1.5,.45,red?'#eab760':'#c8d9ec');}
      }
    }
  });
  const cactus=h.tex('Texas prickly pear cutout',512,512,(c,w,H)=>{
    const r=h.rng(8620);c.clearRect(0,0,w,H);
    function pad(x,y,rx,ry,a){c.save();c.translate(x,y);c.rotate(a);let sh=c.createLinearGradient(-rx,-ry,rx,ry);sh.addColorStop(0,'#a4ad64');sh.addColorStop(.47,'#698e52');sh.addColorStop(1,'#456742');c.fillStyle=sh;c.strokeStyle='#3d6541';c.lineWidth=2;c.beginPath();c.ellipse(0,0,rx,ry,0,0,tau);c.fill();c.stroke();
      for(let j=0;j<42;j++){const r0=Math.sqrt(r())*.91,v=r()*tau,X=Math.cos(v)*rx*r0,Y=Math.sin(v)*ry*r0;c.fillStyle='#d4c89e';c.fillRect(X,Y,1.8,1.8);c.strokeStyle='#d3c7a069';c.lineWidth=.65;c.beginPath();c.moveTo(X-2,Y+2);c.lineTo(X+2,Y-3);c.stroke();}c.restore();}
    for(let j=0;j<11;j++){const a=(j-5)*.49,x=256+(j-5)*35,y=415-r()*44;pad(x,y,30+r()*15,64+r()*14,a*.26);pad(x+(r()-.5)*28,y-95,31+r()*9,70+r()*20,a*.4);if(j%3===0){const X=x+(j<5?-30:35),Y=y-174;pad(X,Y,23+r()*11,59+r()*9,a*.25);c.fillStyle='#d66034';c.beginPath();c.ellipse(X+4,Y-56,6,10,.27,0,tau);c.fill();}}
  });
  return {blue,cactus};
}

export function stampedePlantModels(T,h){
  const atlas=authoredLandscapeMap(h,'rev7-botanical-atlas.png',(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#737d3b';c.fillRect(0,0,w,h);},false);
  const {blue,cactus}=flowerArt(h),atlasMat=foliageLight(T,atlas,0xfff6e6,false);
  const flowerMat=foliageLight(T,blue,0xffffff,false);flowerMat.alphaTest=.28;
  const cactusMat=foliageLight(T,cactus,0xf9f4d8,false);cactusMat.alphaTest=.40;
  const cells=Array.from({length:8},(_,i)=>{const x=i%4,y=Math.floor(i/4),pad=.007;return [(x+pad)/4,(1-y+pad)/2,(x+1-pad)/4,(2-y-pad)/2];});
  const models=[];
  for(let i=0;i<10;i++){
    const b=data(),uv=cells[i]??[0,0,1,1];
    for(let j=0;j<(i===8?3:2);j++)card(b,[0,.50,0],i*.36+j*1.51,.98,1.03,j%2?.12:-.07,1,uv);
    models.push({geometry:geometry(T,b,true),material:i<8?atlasMat:i===8?flowerMat:cactusMat});
  }
  return models;
}

export function stampedeLimestone(T,h){
  const map=authoredLandscapeMap(h,'rock-weathered.webp',simpleFill('#91806b'));
  const relief=surfaceRelief(h,map,'Texas limestone fissure height',1024,1024);
  const stone=new T.Phong({map,bumpMap:relief,bumpScale:.19,shininess:7,specular:0x1d1914,color:0xf1dbbc,vertexColors:true});
  const models=Array.from({length:3},(_,k)=>{
    const b=data(),r=h.rng(2743+k*86),n=11,radii=Array.from({length:n},()=>.79+r()*.36),shape=[.91,1,.86,.67,.45],heights=[-.14,.18,.55,.76,.85];
    for(let j=0;j<shape.length;j++)for(let i=0;i<=n;i++){
      const a=i*tau/n,R=radii[i%n]*shape[j],x=Math.cos(a)*R+j*.042,z=Math.sin(a)*R*.75,y=heights[j]+Math.sin(a*3+k)*.065+Math.cos(a*2+j)*.055;
      b.p.push(x,y,z);b.u.push(i/n,j*.27);b.n.push(...norm([Math.cos(a),j>2?1:.36,Math.sin(a)]));const c=.78+.22*r();b.c.push(c,c,c*.96);
      if(i&&j){const q=j*(n+1)+i,back=q-n-1;b.i.push(back-1,back,q-1,back,q,q-1);}
    }
    const top=b.p.length/3;b.p.push(.17,.89,0);b.u.push(.5,1);b.n.push(0,1,0);b.c.push(1,1,.98);
    for(let i=0;i<n;i++){const q=(shape.length-1)*(n+1)+i;b.i.push(q,q+1,top);}
    return geometry(T,b,true);
  });
  return {models,stone};
}
