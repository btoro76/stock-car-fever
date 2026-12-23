/* New-track object-prototype helper. This is an isolated authoring module, not
   included in the existing five circuit builds. The injected T API is the
   pinned game's embedded Three.js r170. All dimensions are real metres. */
export function createHelpers(T){
  const textures=new Map(),materials=new Map();
  const rng=(seed=841)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function tex(key,w,hh,draw){
    if(textures.has(key))return textures.get(key);
    const canvas=document.createElement('canvas'); canvas.width=w;canvas.height=hh;
    const c=canvas.getContext('2d'); draw(c,w,hh);
    const texture=new T.Texture(canvas); texture.colorSpace=T.srgb;texture.anisotropy=4;
    texture.generateMipmaps=true;texture.needsUpdate=true; textures.set(key,texture);return texture;
  }
  function grain(kind){
    if(kind==='paint'||kind==='solid')return null;
    return tex('surface:'+kind,128,128,(c,w,h)=>{
      const r=rng(1831+Array.from(kind).reduce((a,b)=>a+b.charCodeAt(0),0));
      const fill=(color,x,y,ww,hh)=>{c.fillStyle=color;c.fillRect(x,y,ww,hh)};
      const line=(color,width,points)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()};
      fill('#dddddb',0,0,w,h);
      switch(kind){
        case 'wood': case 'bark': {
          const vertical=kind==='bark';
          if(vertical){c.save();c.translate(w,0);c.rotate(Math.PI/2)}
          for(let y=0;y<h;y+=16){let gray=180+Math.round(r()*65);fill(`rgb(${gray},${gray},${gray})`,0,y,w,16);fill('#505050',0,y,w,1);fill('#f2f2f2',0,y+1,w,1);
            for(let j=0;j<14;j++){const sy=y+2+r()*12,xx=r()*w;const len=5+r()*28;line(`rgba(45,44,42,${.10+r()*.25})`,1,[[xx,sy],[xx+len*.4,sy+.5+r()*2],[xx+len,sy]]);}
          }
          for(let k=0;k<10;k++){let x=r()*w,y=r()*h;c.strokeStyle='#55555580';c.lineWidth=1;c.beginPath();c.ellipse(x,y,4+r()*4,1.5+r()*3,0,0,Math.PI*2);c.stroke()}
          if(vertical)c.restore();break;
        }
        case 'brick': {
          fill('#aaa9a6',0,0,w,h);
          for(let y=0;y<h;y+=16)for(let x=-(y/16%2)*16;x<w;x+=32){let v=164+Math.round(r()*75);fill(`rgb(${v},${v},${v})`,x+1,y+1,30,14);fill('#eeeeee88',x+2,y+1,29,1);fill('#34343477',x+2,y+14,29,1);for(let k=0;k<4;k++)fill('#66666625',x+2+r()*28,y+2+r()*11,1+r()*3,1)}
          break;
        }
        case 'stone': {
          for(let y=0;y<h;){const th=6+Math.round(r()*15),v=145+Math.round(r()*95);c.fillStyle=`rgb(${v},${v},${v})`;c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=8)c.lineTo(x,y+2*Math.sin(x*.06+y));for(let x=w;x>=0;x-=8)c.lineTo(x,y+th+2*Math.sin(x*.06+y+th));c.closePath();c.fill();line('#585858a0',1,Array.from({length:17},(_,i)=>[i*8,y+2*Math.sin(i*8*.06+y)]));y+=th}
          for(let j=0;j<130;j++)fill(r()<.55?'#ffffff30':'#33333330',r()*w,r()*h,1+r()*8,.5+r()*2);break;
        }
        case 'metal': case 'chrome': {
          let grad=c.createLinearGradient(0,0,w,h);if(kind==='chrome'){grad.addColorStop(0,'#51565b');grad.addColorStop(.26,'#e5e8e9');grad.addColorStop(.5,'#808a94');grad.addColorStop(.59,'#f6fbff');grad.addColorStop(.74,'#8d9198');grad.addColorStop(1,'#dce5e8')}else{grad.addColorStop(0,'#f5f5f5');grad.addColorStop(.55,'#c0c0c0');grad.addColorStop(1,'#8e8e8e')};c.fillStyle=grad;c.fillRect(0,0,w,h);
          for(let k=0;k<80;k++)fill('#3434341d',r()*w,r()*h,5+r()*18,.7);
          if(kind==='metal')for(let y=0;y<h;y+=42){fill('#77777780',0,y,w,1);for(let x=4;x<w;x+=26){c.fillStyle='#666666';c.beginPath();c.arc(x,y+3,1.6,0,Math.PI*2);c.fill();fill('#fafafa',x-1,y+1,1,1)}}break;
        }
        case 'glass': {
          const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#f6ffff');grad.addColorStop(.24,'#a8c4ce');grad.addColorStop(.48,'#51616e');grad.addColorStop(.53,'#d6ebee');grad.addColorStop(1,'#526570');c.fillStyle=grad;c.fillRect(0,0,w,h);for(let i=0;i<3;i++)line('#f7ffff37',5,[[i*42-60,h],[i*42+40,0]]);break;
        }
        case 'leaf': {
          fill('#b4b6ad',0,0,w,h);for(let i=0;i<370;i++){const x=r()*w,y=r()*h,l=1+r()*4;c.fillStyle=['#777971','#94988d','#dce0d4','#f3f3e4','#55594f'][Math.floor(r()*5)];c.beginPath();c.ellipse(x,y,l,l*.54,r()*Math.PI,0,Math.PI*2);c.fill()};break;
        }
        case 'roof': {
          fill('#c2beb7',0,0,w,h);for(let y=0;y<h;y+=13)for(let x=-(y/13%2)*8;x<w;x+=16){let g=130+Math.floor(r()*92);fill(`rgb(${g},${g},${g})`,x+1,y+1,15,12);fill('#ebebeb77',x+1,y+1,15,1);fill('#44444480',x,y+12,16,1)}break;
        }
        case 'water': {
          const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#c9d6d8');grad.addColorStop(1,'#879ba3');c.fillStyle=grad;c.fillRect(0,0,w,h);for(let i=0;i<110;i++)fill(i%3?'#ffffff66':'#343a462d',r()*w,r()*h,2+r()*22,.5+r()*1.2);break;
        }
        case 'fabric': {
          fill('#deddda',0,0,w,h);for(let i=0;i<128;i+=4){fill('#97979735',0,i,w,1);fill('#ffffff4c',i,0,1,h)}break;
        }
        case 'rubber': {
          fill('#b1b1b1',0,0,w,h);for(let x=0;x<w;x+=16){line('#515151',2,[[x,0],[x+6,8],[x,16],[x+6,24],[x,32],[x+6,40],[x,48],[x+6,56],[x,64],[x+6,72],[x,80],[x+6,88],[x,96],[x+6,104],[x,112],[x+6,120],[x,128]])}break;
        }
        case 'concrete': default: {
          fill('#c6c6c2',0,0,w,h);for(let i=0;i<420;i++){let q=r()*w,j=r()*h;fill(i%3===0?'#4d4d4d22':'#ffffff30',q,j,.5+r()*2,.5+r()*2)}for(let x=0;x<w;x+=64)fill('#7777775c',x,0,1,h);fill('#7777774c',0,63,w,1);break;
        }
      }
    });
  }
  function mat(color,kind='paint',opts={}){
    if(typeof kind==='object'){opts=kind;kind='paint'}
    const k=String(color)+':'+kind;
    const custom=Object.keys(opts).length>0;
    if(!custom&&materials.has(k))return materials.get(k);
    let props={color, ...(opts.map===undefined && grain(kind)?{map:grain(kind)}:{}), ...opts};
    if(kind==='chrome'&&T.Phong){props={shininess:65,specular:0xc8d4de,...props}}
    if(kind==='glass'&&T.Phong){props={shininess:38,specular:0xaec9d1,...props}}
    const C=(kind==='chrome'||kind==='glass')&&T.Phong?T.Phong:T.Lit;
    // All opaque surfaces remain lighting-responsive. Optional specular response
    // only when exposed in the bundled game's Three.js class mapping.
    const m=new C(props);if(!custom)materials.set(k,m);return m;
  }
  const group=()=>new T.Group();
  function mesh(g,geometry,m,x=0,y=0,z=0){const o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
  function box(g,w,hh,d,x,y,z,m){return mesh(g,new T.Box(w,hh,d),m,x,y,z)}
  function cyl(g,top,bottom,length,x,y,z,m,segments=12){return mesh(g,new T.Cylinder(top,bottom,length,Math.max(3,segments),1,false),m,x,y,z)}
  function ell(g,rx,ry,rz,x,y,z,m,segments=12){const o=mesh(g,new T.Sphere(1,Math.max(6,segments),Math.max(5,Math.floor(segments*.67))),m,x,y,z);o.scale.set(rx,ry,rz);return o;}
  function beam(g,a,b,r,m,segments=8){const v=new T.Vec(...a),q=new T.Vec(...b),delta=q.clone().sub(v),l=delta.length();if(l<.001)return group();const o=cyl(g,r,r,l,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,m,segments);o.quaternion.setFromUnitVectors(new T.Vec(0,1,0),delta.normalize());return o;}
  function face(g,w,hh,x,y,z,m,rotY=0){const o=mesh(g,new T.Plane(w,hh),m,x,y,z);o.rotation.y=rotY;return o;}
  function sign(g,text,w,hh,x,y,z,{bg='#17363d',fg='#ffefdb',sub='',trim='#efb662',font='Arial Black'}={}){
    const key=['sign',text,sub,bg,fg,trim,font].join('|');const height=128,width=Math.max(128,Math.min(512,Math.round(height*w/hh)));
    const map=tex(key,width,height,(c,W,H)=>{const gradient=c.createLinearGradient(0,0,0,H);gradient.addColorStop(0,bg);gradient.addColorStop(1,bg);c.fillStyle=gradient;c.fillRect(0,0,W,H);c.strokeStyle=trim;c.lineWidth=6;c.strokeRect(6,6,W-12,H-12);c.strokeStyle='#ffffe880';c.lineWidth=1;c.strokeRect(11,11,W-22,H-22);c.textAlign='center';c.textBaseline='middle';let fsize=sub?44:57;c.font=`900 ${fsize}px ${font},Arial`;while(c.measureText(text)?.width>W-32&&fsize>12){fsize-=2;c.font=`900 ${fsize}px ${font},Arial`};c.fillStyle='#121212bb';c.fillText(text,W/2+1,H*(sub?.40:.50)+2);c.fillStyle=fg;c.fillText(text,W/2,H*(sub?.40:.50));if(sub){c.font='bold 19px Arial';c.fillText(sub,W/2,H*.76,W-30)}});
    box(g,w+Math.min(.44,w*.04),hh+Math.min(.3,hh*.06),.23,x,y,z-.16,mat(trim,'metal'));
    const m=mat(0xffffff,'paint',{map,side:T.double});return face(g,w,hh,x,y,z,m);
  }
  function gable(g,w,hh,d,x,y,z,m){
    const a=[-w/2,0,d/2],b=[w/2,0,d/2],c=[0,hh,d/2],d0=[-w/2,0,-d/2],e=[w/2,0,-d/2],f=[0,hh,-d/2];
    const positions=[],uv=[];function tri(u,v,w,tu=[0,0],tv=[1,0],tw=[.5,1]){positions.push(...u,...v,...w);uv.push(...tu,...tv,...tw)}
    tri(a,b,c);tri(e,d0,f);tri(c,b,e,[0,1],[0,0],[1,0]);tri(c,e,f,[0,1],[1,0],[1,1]);tri(a,c,f,[0,0],[0,1],[1,1]);tri(a,f,d0,[0,0],[1,1],[1,0]);tri(a,d0,e);tri(a,e,b);
    const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(new Float32Array(positions),3));geo.setAttribute('uv',new T.Attribute(new Float32Array(uv),2));geo.computeVertexNormals();return mesh(g,geo,m,x,y,z);
  }
  return {T,group,tex,mat,mesh,box,cyl,ell,beam,face,sign,gable,rng};
}
