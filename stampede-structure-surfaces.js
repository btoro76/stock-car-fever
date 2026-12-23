// Site-specific texture and light helpers for the Stampede working buildings.
// Procedural fallback canvases stay live until the authored texture files load.
const surfaces = './assets/stampede-rev4-structures/';

export function authoredSurface(h, map, filename, repeat = false) {
  if (repeat) map.wrapS = map.wrapT = h.T.repeat;
  map.anisotropy = 8;
  map.userData = { ...map.userData, stampedeSurface: filename, authored: false };
  if (typeof Image === 'undefined') return map;
  const image = new Image();
  image.onload = () => {
    const canvas=map.image;
    const context=canvas.getContext('2d');
    context.clearRect(0,0,canvas.width,canvas.height);
    context.drawImage(image,0,0,canvas.width,canvas.height);
    map.needsUpdate = true;
    map.stampedeBuildRelief?.();
    map.userData.authored = true;
  };
  image.src = new URL(surfaces + filename, import.meta.url).href;
  return map;
}

// Small-scale relief derived from the material's own detailed photographic
// features, filtered to preserve broad board color and avoid a shiny embossed
// version of the complete diffuse image. The separate map is linear data.
export function reliefSurface(h, map, range=1) {
  if(map.stampedeRelief)return map.stampedeRelief;
  const canvas=document.createElement('canvas');
  canvas.width=map.image.width;canvas.height=map.image.height;
  const relief=new h.T.Texture(canvas);
  relief.wrapS=map.wrapS;relief.wrapT=map.wrapT;relief.repeat.copy(map.repeat);
  relief.anisotropy=8;relief.generateMipmaps=true;
  relief.name=`Stampede Rev4 linear relief ${map.userData.stampedeSurface??map.name}`;
  const context=canvas.getContext('2d');
  const rebuild=()=>{
    const w=canvas.width,d=canvas.height;
    const src=map.image.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,d).data;
    const dst=context.createImageData(w,d),luma=new Float32Array(w*d);
    for(let i=0;i<luma.length;i++){const k=i*4;luma[i]=.2126*src[k]+.7152*src[k+1]+.0722*src[k+2];}
    const at=(x,y)=>luma[((y+d)%d)*w+(x+w)%w];
    for(let y=0;y<d;y++)for(let x=0;x<w;x++){
      const i=y*w+x,k=i*4,L=luma[i];
      const around=(at(x-4,y)+at(x+4,y)+at(x,y-4)+at(x,y+4))*.25;
      const v=Math.max(12,Math.min(244,128+range*((L-128)*.42+(L-around)*1.22)));
      dst.data[k]=dst.data[k+1]=dst.data[k+2]=v;dst.data[k+3]=255;
    }
    context.putImageData(dst,0,0);relief.needsUpdate=true;
  };
  map.stampedeBuildRelief=rebuild;
  map.stampedeRelief=relief;
  rebuild();
  return relief;
}

export function detailedMaterial(h,name,map,color=0xffffff,{bump=.025,specular=0x34312d,shininess=18,...options}={}) {
  const m=new h.T.Phong({map,color,bumpMap:reliefSurface(h,map),bumpScale:bump,specular,shininess,...options});
  m.name=`Stampede Rev4 ${name}`;return m;
}

export function concreteSurface(h) {
  const map=h.tex('Stampede Rev4 coarse foundations',512,512,(c,w,d)=>{
    const r=h.rng(9023);c.fillStyle='#a39d8f';c.fillRect(0,0,w,d);
    for(let i=0;i<19000;i++){c.fillStyle=i%3?'#e9e1c828':'#3e3c3440';c.fillRect(r()*w,r()*d,.5+r()*2,.5+r()*2);}
  });
  return authoredSurface(h,map,'concrete.webp',true);
}

export function brickSurface(h) {
  const map=h.tex('Stampede Rev4 handmade tan-red masonry',512,512,(c,w,d)=>{
    const r=h.rng(5365),bh=32,bw=72;
    c.fillStyle='#958a7b';c.fillRect(0,0,w,d);
    for(let y=0;y<d;y+=bh)for(let x=-(y/bh%2)*bw*.5;x<w;x+=bw){
      const v=r();const r0=117+v*43,g0=69+v*35,b0=48+v*30;
      c.fillStyle=`rgb(${r0|0},${g0|0},${b0|0})`;c.fillRect(x+2,y+2,bw-4,bh-4);
      c.fillStyle='#e2c5a252';c.fillRect(x+3,y+2,bw-6,1.5);c.fillStyle='#39261d80';c.fillRect(x+3,y+bh-4,bw-6,2);
      for(let i=0;i<130;i++){c.fillStyle=i%4?'#e7c3a324':'#4e291b35';c.fillRect(x+3+r()*(bw-7),y+3+r()*(bh-7),.4+r()*1.8,.5+r()*1.4);}
    }
  });map.wrapS=map.wrapT=h.T.repeat;map.anisotropy=8;return map;
}

export function warmLightSurfaces(h) {
  const T = h.T;
  const light = h.tex('Stampede amber practical-light falloff', 128, 128, (c,w,d) => {
    const radial = c.createRadialGradient(w/2,d/2,0,w/2,d/2,w/2);
    radial.addColorStop(0,'rgba(255,221,153,.61)');
    radial.addColorStop(.18,'rgba(255,183,75,.43)');
    radial.addColorStop(.56,'rgba(244,132,49,.15)');
    radial.addColorStop(1,'rgba(235,98,24,0)');
    c.fillStyle=radial;
    c.fillRect(0,0,w,d);
  });
  const glow = new T.Basic({map:light,color:0xffdcad,transparent:true,depthWrite:false,blending:2,side:T.double});
  const wall=h.tex('Stampede Rev4 warm lamp wall falloff',128,128,(c,w,d)=>{
    const pixels=c.createImageData(w,d);
    for(let y=0;y<d;y++)for(let x=0;x<w;x++){
      const u=(x/(w-1)-.5)*2,v=y/(d-1);
      const cone=Math.max(0,1-Math.abs(u)/(.14+.78*v));
      const falloff=Math.pow(1-v,.76)*Math.pow(cone,.55)*Math.min(1,v*10);
      const q=(y*w+x)*4;pixels.data[q]=255;pixels.data[q+1]=185;pixels.data[q+2]=91;pixels.data[q+3]=Math.round(76*falloff);
    }
    c.putImageData(pixels,0,0);
  });
  glow.stampedeWallGlow=new T.Basic({map:wall,color:0xffce89,transparent:true,depthWrite:false,blending:2,side:T.double});
  return {glow};
}

export function lightPool(h,g,map,w,d,x,y,z,vertical=false) {
  const mesh=h.face(g,w,d,x,y,z,vertical?(map.stampedeWallGlow??map):map);
  if(!vertical)mesh.rotation.x=-Math.PI/2;
  mesh.receiveShadow=false;
  mesh.castShadow=false;
  mesh.renderOrder=2;
  return mesh;
}
