import {createHelpers} from './moonshine-assets/helper.mjs';
import {authoredSurface,warmLightSurfaces,lightPool,detailedMaterial,concreteSurface} from './stampede-structure-surfaces.js';

// Original Stampede ranch scenery. Dimensions and placements are metres.
function materials(h){
  const T=h.T;
  const siding=(key,base,vertical)=>{const map=h.tex('stampede siding '+key,512,512,(c,w,d)=>{
    const rng=h.rng(486+key.length*29);
    c.fillStyle=base;c.fillRect(0,0,w,d);
    const count=vertical?16:12,step=w/count;
    if(vertical){for(let x=0;x<w;x+=step){c.fillStyle='#39211745';c.fillRect(x,0,2,d);c.fillStyle='#ffd99c44';c.fillRect(x+2,0,1,d);}}
    else{for(let y=0;y<d;y+=step){c.fillStyle='#6a4a2838';c.fillRect(0,y,w,2);c.fillStyle='#fff3c972';c.fillRect(0,y+2,w,1);}}
    for(let i=0;i<1300;i++){c.fillStyle=i%2?'#f5d3a01f':'#3c251124';let x=rng()*w,y=rng()*d;c.fillRect(x,y,vertical?1:3+rng()*10,vertical?3+rng()*10:1);}
  });map.wrapS=map.wrapT=T.repeat;
    if(key==='barn red'){authoredSurface(h,map,'barn-red.webp',true);map.repeat.set(3.0,2.0);return detailedMaterial(h,'weathered red barn siding',map,0xf5ded0,{bump:.030,specular:0x302724,shininess:12});}
    return detailedMaterial(h,'weathered cream farmhouse siding',map,0xf4e9d3,{bump:.018,specular:0x2b281f,shininess:16});};
  const metalRoof=h.tex('stampede original corrugated roof',256,256,(c,w,d)=>{
    for(let x=0;x<w;x+=16){const gr=c.createLinearGradient(x,0,x+16,0);
      gr.addColorStop(0,'#3c4b52');gr.addColorStop(.15,'#b2bfbb');gr.addColorStop(.31,'#96a8a8');gr.addColorStop(.66,'#70817f');gr.addColorStop(1,'#536164');c.fillStyle=gr;c.fillRect(x,0,16,d);}
    const rng=h.rng(197);for(let n=0;n<460;n++){c.fillStyle=n%3?'#ab9b7e30':'#3644483d';c.fillRect(rng()*w,rng()*d,1,3+rng()*13);}
  });metalRoof.wrapS=metalRoof.wrapT=T.repeat;
  authoredSurface(h,metalRoof,'galvanized.webp',true);
  const roof=detailedMaterial(h,'barn galvanized roofing',metalRoof,0xc1c5c2,{bump:.020,specular:0x717777,shininess:42});
  const redRoof=detailedMaterial(h,'oxidized red roof',metalRoof,0xab4e3c,{bump:.020,specular:0x654941,shininess:35});
  const homeWindow=h.tex('Stampede ranch occupied window texture',768,512,(c,w,d)=>{c.fillStyle='#523b27';c.fillRect(0,0,w,d);});
  authoredSurface(h,homeWindow,'shop-window.webp');
  const glass=new T.Phong({color:0xc1b8a4,map:homeWindow,shininess:55,specular:0xbdd4d9,emissive:0xffc888,emissiveMap:homeWindow,emissiveIntensity:.32});
  const warm=new T.Phong({color:0xfdd59c,shininess:12,specular:0x9d815e,emissive:0xd58b3d,emissiveIntensity:.29});
  const cowCoat=(name,base,spots)=>{const map=h.tex('stampede cattle hide '+name,256,192,(c,w,d)=>{
    c.fillStyle=base;c.fillRect(0,0,w,d);const r=h.rng(317+name.length*99);
    spots.forEach((color,k)=>{c.fillStyle=color;for(let i=0;i<7;i++){
      const x=r()*w,y=r()*d,rx=12+r()*45,ry=13+r()*30;c.beginPath();for(let j=0;j<30;j++){const a=j*Math.PI/15,f=1+.2*Math.sin(a*5+k+i)+.13*Math.cos(a*8+i);const p=[x+rx*Math.cos(a)*f,y+ry*Math.sin(a)*f];j?c.lineTo(...p):c.moveTo(...p);}c.closePath();c.fill();}});
    for(let i=0;i<3500;i++){c.fillStyle=i%2?'#faf1d00b':'#31292120';c.fillRect(r()*w,r()*d,.7,1.5);}
  });return new T.Lit({map,color:0xffffff});};
  const gravelMap=h.tex('stampede original ranch road dirt',256,256,(c,w,d)=>{
    const r=h.rng(628),gr=c.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#ae8859');gr.addColorStop(.16,'#cfad78');gr.addColorStop(.31,'#c8a470');gr.addColorStop(.46,'#ddc292');gr.addColorStop(.65,'#c4a26e');gr.addColorStop(.80,'#d5b47d');gr.addColorStop(1,'#ad8b5e');c.fillStyle=gr;c.fillRect(0,0,w,d);
    for(let i=0;i<2700;i++){c.fillStyle=i%2?'#efddaa36':'#6f533125';c.fillRect(r()*w,r()*d,.6+r()*2,.6+r()*1.5);}
  });gravelMap.wrapS=gravelMap.wrapT=T.repeat;authoredSurface(h,gravelMap,'packed-gravel.webp',true);
  const waterMap=h.tex('stampede ranch pond ripples',512,512,(c,w,d)=>{
    const r=h.rng(989);
    const gradient=c.createLinearGradient(0,0,w,d);gradient.addColorStop(0,'#386c71');gradient.addColorStop(.46,'#4d8386');gradient.addColorStop(1,'#386c71');c.fillStyle=gradient;c.fillRect(0,0,w,d);
    for(let i=0;i<2100;i++){
      const x=r()*w,y=r()*d,len=3+r()*26;c.strokeStyle=i%4===0?'#e1dec78a':i%3===1?'#244c5a55':'#9dbfbe37';
      c.lineWidth=.65+r()*.85;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.45,y-1-r()*2,x+len,y+.3);c.stroke();}
  });waterMap.wrapS=waterMap.wrapT=T.repeat;waterMap.anisotropy=8;
  const yardMap=(key,base,light,dark)=>{const map=h.tex('Stampede hoof-worn field '+key,512,512,(c,w,d)=>{
    c.fillStyle=base;c.fillRect(0,0,w,d);const r=h.rng(711+key.length*137);
    for(let i=0;i<1650;i++){
      const x=r()*w,y=r()*d,rx=4+r()*27,ry=2+r()*12;
      const gradient=c.createRadialGradient(x,y,0,x,y,rx);gradient.addColorStop(0,i%3?light:dark);gradient.addColorStop(1,'#8b714200');
      c.fillStyle=gradient;c.fillRect(x-rx,y-rx,2*rx,2*rx);
    }
    for(let i=0;i<3800;i++){c.fillStyle=i%3?'#5b60301d':'#e4cf9633';c.fillRect(r()*w,r()*d,.5+r()*3,.4+r()*2.5);}
  });map.wrapS=map.wrapT=T.repeat;return new T.Lit({map,color:0xffffff});};  return {red:siding('barn red','#ab3027',true),yellow:siding('house cream gold','#e9c67e',false),roof,redRoof,
    cream:h.mat(0xf7e6bd,'wood'),wood:h.mat(0xa0794c,'wood'),darkWood:h.mat(0x60442e,'wood'),barnDoor:h.mat(0x923222,'wood'),redTrim:h.mat(0xb44231,'paint'),
    dark:h.mat(0x3b3731),glass,warm,stone:detailedMaterial(h,'ranch foundation aggregate',concreteSurface(h),0xbab4a6,{bump:.025,specular:0x161616}),steel:h.mat(0x8b9897,'metal'),steelDark:h.mat(0x56686b,'metal'),
    copper:h.mat(0xaa4e36,'metal'),hay:h.mat(0xd5a759,'bark'),hayDark:h.mat(0xb68843,'bark'),
    coat:[cowCoat('roan red cream','#bb754d',['#f0dbba']),cowCoat('white red patch','#e7ddc4',['#a05c3b','#ac6a42']),cowCoat('deep black white patch','#ede3cf',['#403a35','#584135']),cowCoat('solid reddish brindle','#945331',['#bd7749'])],
    heads:[h.mat(0xa75b37),h.mat(0xe5d7b9),h.mat(0x49403a),h.mat(0x8b4d31)],creamCow:h.mat(0xe8d7b5),hoof:h.mat(0x52443b),
    leaves:[h.mat(0x326f32,'leaf'),h.mat(0x508c3a,'leaf'),h.mat(0x789947,'leaf'),h.mat(0x2a6337,'leaf')],
    bark:h.mat(0x6b5436,'bark'),grass:h.mat(0x718843,'leaf'),reeds:h.mat(0xa59456,'leaf'),
    road:new T.Lit({map:gravelMap}),pastureGround:yardMap('pasture','#a3a157','#c8af6c4c','#786b3d66'),corralGround:yardMap('corral','#b99a68','#d8c08b6b','#7a685266'),shore:h.mat(0xbca770,'concrete'),
    water:new T.Phong({color:0xdbede5,map:waterMap,bumpMap:waterMap,bumpScale:.042,shininess:120,specular:0xf6e2b7,emissive:0x1b4552,emissiveIntensity:.16}),waterMap,...warmLightSurfaces(h),lamp:new T.Basic({color:0xffdc8d})};
}
function meshUV(h,g,points,indices,uv,mat){
  const geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(new Float32Array(points),3));
  geo.setAttribute('uv',new h.T.Attribute(new Float32Array(uv),2));geo.setIndex(indices);geo.computeVertexNormals();
  return h.mesh(g,geo,mat);
}
function worldBox(h,g,w,height,d,x,y,z,mat,isRoof=false){
  const o=h.box(g,w,height,d,x,y,z,mat),p=o.geometry.attributes.position,n=o.geometry.attributes.normal,uv=o.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const horizontal=Math.abs(n.getY(i))>.5,useZ=Math.abs(n.getX(i))>.5;
    const u=horizontal&&isRoof?p.getZ(i)/5.6:(useZ?p.getZ(i):p.getX(i))/7;
    const v=horizontal&&isRoof?p.getX(i)/8:(horizontal?p.getZ(i):p.getY(i))/7;
    uv.setXY(i,u,v);
  }
  return o;
}
function roofPlane(h,g,m,a,b,d){
  const slope=Math.atan2(b[1]-a[1],b[0]-a[0]),length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const panel=worldBox(h,g,length,.30,d,(a[0]+b[0])/2,(a[1]+b[1])/2,0,m.roof,true);
  panel.rotation.z=slope;
  return panel;
}
function plankedWall(h,g,m,shape,depth,w){
  const positions=[],uv=[],indices=[];
  shape.forEach(([x,y],i)=>{positions.push(x,y,0);uv.push(x/7,y/7);if(i>=2)indices.push(0,i-1,i);});
  const wall=meshUV(h,g,positions,indices,uv,m);wall.position.z=depth;
  if(depth<0)wall.rotation.y=Math.PI;
}
function window(h,g,m,x,y,z,w=2.3,height=2.85,shutters=true){
  h.box(g,w+.3,height+.3,.19,x,y,z,m.cream);h.box(g,w,height,.22,x,y,z+.11,m.darkWood);
  h.box(g,w-.22,height-.22,.18,x,y,z+.23,m.glass);
  for(const [ww,hh] of [[.12,height-.2],[w-.2,.12]])h.box(g,ww,hh,.23,x,y,z+.28,m.cream);
  h.box(g,w+.39,.16,.45,x,y-height/2-.12,z+.22,m.cream);
  if(shutters)for(let s of [-1,1]){h.box(g,.55,height,.17,x+s*(w/2+.37),y,z+.13,m.redTrim);for(let j=0;j<9;j++)h.box(g,.49,.045,.06,x+s*(w/2+.37),y-height*.4+j*height*.1,z+.25,m.wood);}
}
function barn(h,g,m){
  h.box(g,29,.55,27,0,.24,0,m.stone);worldBox(h,g,28,7.05,26,0,3.9,0,m.red);
  const a=[-14.6,7.1],b=[-10.0,12.8],c=[0,16.6],d=[10,12.8],e=[14.6,7.1];
  const wallShape=[[-14,6.98],[14,6.98],[9.8,12.65],[0,16.35],[-9.8,12.65]];
  plankedWall(h,g,m.red,wallShape,13.02);plankedWall(h,g,m.red,wallShape,-13.02);
  for(let i=0;i<4;i++)roofPlane(h,g,m,[a,b,c,d,e][i],[a,b,c,d,e][i+1],28.4);
  for(let s of [-1,1]){for(let x of [-14,-9.8,0,9.8,14]){const y=x===0?16.35:Math.abs(x)<10?12.65:7.1;
    h.box(g,.25,Math.abs(x)===14?7.15:.24,.28,x,Math.abs(x)===14?3.7:y,s*13.17,m.cream);}
    for(let i=0;i<4;i++){const p=[a,b,c,d,e][i],q=[a,b,c,d,e][i+1];h.beam(g,[p[0],p[1],s*14.12],[q[0],q[1],s*14.12],.16,m.cream,4);}
  }
  for(let x of [-11,11])window(h,g,m,x,4.0,13.17,2.4,2.8,false);
  h.box(g,11.1,6.3,.19,0,3.42,13.23,m.cream);h.box(g,10.45,5.9,.26,0,3.24,13.4,m.dark);
  for(let x of [-3.1,3.1]){
    h.box(g,4.98,5.75,.18,x,3.24,13.62,m.barnDoor);
    for(let j of [-1,1])h.beam(g,[x-2.26,3.24+j*2.56,13.75],[x+2.26,3.24-j*2.56,13.75],.105,m.cream,4);
    h.box(g,.18,5.75,.15,x+(x>0?-2.39:2.39),3.24,13.77,m.cream);
  }
  h.box(g,5.35,4.25,.25,0,10.42,13.19,m.cream);h.box(g,4.90,3.87,.29,0,10.42,13.36,m.darkWood);
  for(let s of [-1,1])h.beam(g,[-2.17,10.42+s*1.74,13.58],[2.17,10.42-s*1.74,13.58],.10,m.cream,4);
  h.box(g,3.7,.20,2.1,0,8.20,14.0,m.wood);
  for(let i=0;i<3;i++)h.box(g,2.5,.67,.8,-.7+i*.55,8.46+i*.26,14.07,m.hay);
  for(let s of [-1,1])for(let z=-9;z<=9;z+=6){const q=h.group();g.add(q);q.position.set(s*14.07,0,z);q.rotation.y=s*Math.PI/2;window(h,q,m,0,4.25,0,2.1,2.6,false);}
  h.box(g,3.3,2.65,3.3,0,17.22,-4,m.red);h.box(g,3.63,.31,3.63,0,18.6,-4,m.cream);
  for(let x of [-1.1,-.55,0,.55,1.1])h.box(g,.21,1.58,.13,x,17.22,-2.31,m.dark);
  const cup=h.group();cup.position.set(0,18.77,-4);g.add(cup);roofPlane(h,cup,m,[-2,0],[0,1.6],3.9);roofPlane(h,cup,m,[0,1.6],[2,0],3.9);
  h.beam(g,[0,20.35,-4],[0,21.42,-4],.055,m.steelDark);
  h.sign(g,'LONE STAR RANCH',7.6,1.1,0,7.50,13.36,{bg:'#873022',fg:'#fff0c9',trim:'#ddba7f'});
  return 21.5;
}
function house(h,g,m){
  h.box(g,23.5,.69,17.7,0,.36,0,m.stone);worldBox(h,g,23,6.1,17.3,0,3.7,0,m.yellow);
  h.gable(g,23,4.6,17.3,0,6.7,0,m.yellow);
  roofPlane(h,g,m,[-12.1,6.7],[0,11.7],18.75);roofPlane(h,g,m,[0,11.7],[12.1,6.7],18.75);
  for(let x of [-9.7,-5.4,5.4,9.7])window(h,g,m,x,3.65,8.76,2.35,2.75);
  h.box(g,2.48,3.85,.28,0,2.72,8.9,m.cream);
  h.box(g,1.95,1.70,.22,0,8.25,8.82,m.cream);h.box(g,1.59,1.36,.22,0,8.25,8.95,m.darkWood);
  for(let j=0;j<6;j++)h.box(g,1.62,.10,.09,0,7.69+j*.225,9.08,m.cream);h.box(g,2.10,3.48,.30,0,2.73,9.1,m.darkWood);
  h.box(g,1.71,1.32,.18,0,3.56,9.29,m.warm);h.box(g,.10,1.32,.21,0,3.56,9.40,m.cream);
  h.box(g,24.2,.49,5.90,0,.54,11.21,m.wood);
  const porch=worldBox(h,g,24.65,.34,6.25,0,5.62,11.16,m.roof,true);porch.rotation.x=.13;
  h.box(g,24.8,.27,.31,0,5.25,14.19,m.cream);
  for(let x=-11.8;x<=11.9;x+=4.72){h.box(g,.23,4.69,.24,x,2.89,13.72,m.cream);h.box(g,.54,.16,.54,x,.94,13.72,m.wood);h.box(g,.52,.20,.52,x,5.0,13.72,m.cream);}
  for(let side of [-1,1]){
    h.box(g,9.35,.20,.18,side*7.2,1.75,14.04,m.cream);
    for(let i=0;i<18;i++)h.box(g,.11,.89,.13,side*(2.7+i*.52),1.34,14.05,m.cream);
    for(let z of [-5.4,0,5.4]){const q=h.group();q.position.set(side*11.55,0,z);q.rotation.y=side*Math.PI/2;g.add(q);window(h,q,m,0,3.75,0,2.05,2.7);}
  }
  for(let i=0;i<3;i++)h.box(g,4.8,.17+i*.16,.48,0,.085+i*.08,15.50-i*.49,m.stone);
  for(let x of [-5.8,5.8]){
    const q=h.group();q.position.set(x,6.45,5.2);g.add(q);
    h.box(q,3.4,3.5,4.4,0,1.75,0,m.yellow);h.gable(q,3.4,1.65,4.4,0,3.5,0,m.yellow);
    const f=2.0,hh=3.53;roofPlane(h,q,m,[-f,hh],[0,hh+1.78],4.9);roofPlane(h,q,m,[0,hh+1.78],[f,hh],4.9);
    window(h,q,m,0,1.82,2.28,1.5,2.1,false);
  }
  h.box(g,2.0,7.1,1.75,-8.5,7.8,-3.8,m.stone);h.box(g,2.3,.3,2.05,-8.5,11.4,-3.8,m.cream);
  // Porch furniture and planted boxes frame the entrance.
  for(let x of [-3.5,3.5,-9.4,9.4]){
    h.box(g,1.25,.45,.55,x,1.04,12.95,m.wood);
    for(let i=0;i<5;i++){h.ell(g,.19,.32,.19,x-.47+i*.23,1.43,12.95,m.leaves[2],7);h.ell(g,.115,.10,.10,x-.47+i*.23,1.70,12.96,m.redTrim,7);}
  }
  for(let x of [-5.1,5.1]){
    h.box(g,.85,.13,.82,x,1.46,11.73,m.wood);h.box(g,.85,.86,.11,x,1.87,11.35,m.wood);
    for(let a of [-.30,.30])for(let z of [-.30,.30])h.beam(g,[x+a,.83,11.73+z],[x+a,1.43,11.73+z],.045,m.darkWood);
  }
  return 11.8;
}
function windmill(h,g,m){
  const base=2.75,top=.44,height=17.1, s=[[-1,-1],[-1,1],[1,1],[1,-1]];
  for(const [x,z] of s)h.beam(g,[x*base,.16,z*base],[x*top,height,z*top],.095,m.steelDark,5);
  for(let y=1;y<height;y+=3.15){
    const f=base+(top-base)*y/height,ff=base+(top-base)*Math.min(height,y+3.15)/height;
    for(let i=0;i<4;i++){let a=s[i],b=s[(i+1)%4];h.beam(g,[a[0]*f,y,a[1]*f],[b[0]*f,y,b[1]*f],.065,m.steelDark,5);
      h.beam(g,[a[0]*f,y,a[1]*f],[b[0]*ff,Math.min(height,y+3.15),b[1]*ff],.049,m.steel,5);
      h.beam(g,[b[0]*f,y,b[1]*f],[a[0]*ff,Math.min(height,y+3.15),a[1]*ff],.049,m.steel,5);}
  }
  h.box(g,2.0,.25,1.8,0,16.84,0,m.steelDark);h.box(g,.78,.80,1.65,0,17.75,.23,m.steel);
  h.beam(g,[0,17.75,-.25],[0,17.75,-5.2],.11,m.steelDark);
  const tail=h.box(g,.15,2.08,2.45,0,18.0,-4.46,m.copper);tail.rotation.x=.13;
  const rotor=h.group();g.add(rotor);rotor.position.set(0,17.75,1.08);
  const R=4.15;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,ca=Math.cos(a),sa=Math.sin(a),q=h.group();q.rotation.z=a;rotor.add(q);
    const blade=h.box(q,1.08,2.52,.09,0,2.62,0,i%3===0?m.copper:m.steel);blade.rotation.z=-.105;
    h.beam(q,[0,.25,.10],[0,R,.10],.046,m.steelDark,5);
    const b=(i+1)*Math.PI/6;h.beam(rotor,[ca*R,sa*R,.02],[Math.cos(b)*R,Math.sin(b)*R,.02],.045,m.steelDark,6);
  }
  const hub=h.cyl(rotor,.49,.49,.38,0,0,.20,m.copper,14);hub.rotation.x=Math.PI/2;
  return rotor;
}
function taper(h,g,m,a,b,start,end){const d=new h.T.Vec(...b).sub(new h.T.Vec(...a)),v=d.length();
  const o=h.cyl(g,end,start,v,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,m,8);
  o.quaternion.setFromUnitVectors(new h.T.Vec(0,1,0),d.normalize());
}
function cow(h,g,m,index,scale){
  const f=index%4,coat=m.coat[f],head=m.heads[f];
  h.ell(g,1.50,.61,.58,-.16,1.19,0,coat,24);h.ell(g,.62,.58,.54,-.77,1.15,0,coat,17);h.ell(g,.56,.58,.48,.79,1.16,0,coat,17);
  const neck=h.ell(g,.70,.42,.36,.99,1.33,0,coat,13);neck.rotation.z=.39;
  const animalHead=h.ell(g,.57,.28,.275,1.48,1.47,0,head,17);animalHead.rotation.z=-.2;
  h.ell(g,.25,.185,.27,1.86,1.42,0,m.creamCow,15);
  for(let s of [-1,1]){
    h.ell(g,.11,.10,.26,1.26,1.67,s*.32,head,9);
    h.ell(g,.039,.034,.028,1.62,1.59,s*.263,m.dark,8);
    h.ell(g,.037,.024,.035,2.035,1.43,s*.12,m.dark,8);
    const horn0=[1.25,1.67,s*.20],horn1=[1.20,1.80,s*.47],horn2=[1.03,1.94,s*.77],horn3=[.88,2.10,s*1.04];
    taper(h,g,m.creamCow,horn0,horn1,.076,.056);taper(h,g,m.creamCow,horn1,horn2,.056,.033);taper(h,g,m.creamCow,horn2,horn3,.033,.003);
    for(let x of [-.93,.73]){
      const knee=[x+(x<0?.09:-.10),.53,s*.34],hoof=[x+(x<0?.02:-.14),.10,s*.36];
      h.beam(g,[x,.97,s*.34],knee,.115,head,9);h.beam(g,knee,hoof,.070,head,8);
      h.ell(g,.105,.075,.083,hoof[0],.065,hoof[2],m.hoof,9);
    }
  }
  h.beam(g,[-1.39,1.45,0],[-1.66,.93,.13],.046,head,7);
  h.beam(g,[-1.66,.93,.13],[-1.76,.49,.18],.040,head,7);h.ell(g,.10,.14,.09,-1.77,.45,.18,m.hoof,8);
  g.scale.setScalar(scale);
  return 2.15*scale;
}
function oak(h,g,m,seed,size){
  const r=h.rng(seed),height=5.9*size;
  h.beam(g,[0,0,0],[.18,height*.61,-.12],.32*size,m.bark,9);
  for(let k=0;k<6;k++){const a=k*Math.PI/3+r()*.5,rad=(1.7+r()*.9)*size,
    p=[rad*Math.cos(a),height*.76+r()*.65*size,rad*Math.sin(a)];
    h.beam(g,[.11,height*.39,-.10],p,.13*size,m.bark,7);
    for(let j=0;j<3;j++){const dx=(r()-.5)*1.9*size,dz=(r()-.5)*1.9*size;
      h.ell(g,(1.6+r()*.65)*size,(.92+r()*.35)*size,(1.5+r()*.60)*size,p[0]+dx,p[1]+.32*size+j*.25*size,p[2]+dz,m.leaves[(k+j)%m.leaves.length],11);}
  }
  h.ell(g,2.5*size,1.30*size,2.3*size,0,height*.91,0,m.leaves[2],12);
}
function flatPath(h,g,m,points,width,y){
  const samples=[points[0]],pos=[],uv=[],indices=[];let length=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.5);
    for(let j=1;j<=n;j++)samples.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);
  }
  samples.forEach((p,i)=>{
    if(i)length+=Math.hypot(p[0]-samples[i-1][0],p[1]-samples[i-1][1]);
    const prev=samples[Math.max(0,i-1)],next=samples[Math.min(i+1,samples.length-1)],dx=next[0]-prev[0],dz=next[1]-prev[1],l=Math.hypot(dx,dz);
    for(const side of [-1,0,1]){
      const x=p[0]+side*dz/l*width/2,z=p[1]-side*dx/l*width/2;
      pos.push(x,y(x,z)+.15,z);uv.push((side+1)/2,length/14);
    }
    if(i)for(let j=0;j<2;j++){const a=(i-1)*3+j;indices.push(a,a+3,a+1,a+1,a+3,a+4);}
  });
  const mesh=meshUV(h,g,pos,indices,uv,m.road);mesh.castShadow=false;
}
function fence(h,g,m,vertices,gateOn=0,ground=()=>0){
  const H=1.54;
  for(let k=0;k<vertices.length;k++){
    let a=vertices[k],b=vertices[(k+1)%vertices.length],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/4.2);
    for(let i=0;i<n;i++){
      let p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],q=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n];
      const py=ground(p[0],p[1]),qy=ground(q[0],q[1]);h.box(g,.21,H+.15,.21,p[0],py+(H+.15)/2,p[1],m.darkWood);
      if(k===gateOn&&i===Math.floor(n/2))continue;
      for(let y of [.42,.93,1.40])h.beam(g,[p[0],y+py,p[1]],[q[0],y+qy,q[1]],.083,m.wood,5);
    }
  }
}
function trough(h,g,m){
  h.cyl(g,4.45,4.25,1.39,0,.74,0,m.steel,48);
  for(let y of [.22,.65,1.16,1.43]){const rim=h.cyl(g,4.48,4.48,.08,0,y,0,m.steelDark,44);rim.castShadow=false;}
  h.cyl(g,4.29,4.29,.035,0,1.46,0,m.water,48);
}
function groundPatch(h,g,m,vertices,ground,mat,inset=.8){
  const xs=vertices.map(p=>p[0]),zs=vertices.map(p=>p[1]),x0=Math.min(...xs)+inset,x1=Math.max(...xs)-inset,z0=Math.min(...zs)+inset,z1=Math.max(...zs)-inset;
  const nx=Math.ceil((x1-x0)/3.5),nz=Math.ceil((z1-z0)/3.5),p=[],u=[],ix=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;p.push(x,ground(x,z)+.075,z);u.push(x/13,z/13);
    if(i&&j){const a=j*(nx+1)+i;ix.push(a-nx-2,a-1,a-nx-1,a-1,a,a-nx-1);}
  }
  const surface=meshUV(h,g,p,ix,u,mat);surface.castShadow=false;
}
function hayBale(h,g,m,x,z,r=.80){
  const bale=h.cyl(g,r,r,1.70,x,r+.08,z,m.hay,20);bale.rotation.z=Math.PI/2;
  for(const side of [-1,1])h.beam(g,[x+side*.55,r+.08,z-r*.92],[x+side*.55,r+.08,z+r*.92],.034,m.hayDark,6);
  return bale;
}
function feedRack(h,g,m,x,z,width=3.8){
  for(const side of [-1,1]){
    h.box(g,width,.37,.13,x,.86,z+side*.63,m.darkWood);
    for(let i=0;i<3;i++)h.beam(g,[x-width*.43+i*width*.43,0,z+side*.56],[x-width*.43+i*width*.43,1.25,z+side*.56],.065,m.wood,6);
  }
  h.box(g,width-.14,.36,1.17,x,.69,z,m.hay);
  for(let j=0;j<8;j++){const a=-width/2+.25+j*(width-.50)/7;h.beam(g,[x+a,.60,z-.54],[x+a,1.20,z+.54],.035,m.wood,6);}
}
function tractor(h,g,m,x,z,yaw=0){
  const q=h.group();q.position.set(x,.05,z);q.rotation.y=yaw;g.add(q);
  const rubber=h.mat(0x3b3732,'rubber'),hub=h.mat(0xbda56e,'metal'),paint=h.mat(0xb04628,'metal'),dark=h.mat(0x433831,'metal');
  h.box(q,1.42,.42,3.08,0,.82,0,dark);h.box(q,1.18,.80,1.70,0,1.39,.91,paint);
  h.box(q,1.35,.98,.91,0,1.52,-.67,dark);h.box(q,1.35,.15,.91,0,2.04,-.67,paint);
  h.box(q,.59,.16,.58,0,1.54,-.89,m.dark);h.box(q,1.3,.12,.67,0,2.27,-.65,paint);
  for(let x of [-.49,.49])h.beam(q,[x,1.44,-.95],[x,2.25,-.95],.061,m.steelDark,5);
  h.beam(q,[.34,1.63,.70],[.34,2.38,.70],.05,m.steelDark,6);
  for(const side of [-1,1])for(const [z,r,w] of [[-.86,.72,.45],[1.13,.45,.32]]){
    const wheel=h.cyl(q,r,r,w,side*(.74+w*.45),r+.04,z,rubber,18);wheel.rotation.z=Math.PI/2;
    const cap=h.cyl(q,r*.57,r*.57,.06,side*(.74+w*.95),r+.04,z,hub,14);cap.rotation.z=Math.PI/2;
  }
  h.box(q,1.02,.49,.19,0,1.31,1.79,m.steelDark);
  for(let i=0;i<5;i++)h.box(q,.89,.035,.06,0,1.12+i*.09,1.91,m.steel);
  return q;
}
function workingShelter(h,g,m,spec){
  const {w=19,d=15,height=4.4,solid=false,name='RANCH FEED',roof=m.redRoof,variant=0}=spec,halfW=w/2,halfD=d/2;
  h.box(g,w-.9,.24,d-.8,0,.12,0,m.stone);
  for(const x of [-halfW+.64,-halfW/3,halfW/3,halfW-.64])for(const z of [-halfD+.55,halfD-.55]){
    h.box(g,.32,height,.32,x,height/2+.20,z,m.darkWood);h.box(g,.64,.28,.64,x,.25,z,m.stone);
  }
  worldBox(h,g,w-.9,solid?height+.10:2.00,.30,0,(solid?height+.10:2)/2+.20,-halfD+.38,m.red);
  for(const x of [-halfW+.42,halfW-.42])worldBox(h,g,.28,solid?height+.10:1.95,d-.95,x,(solid?height+.10:1.95)/2+.20,0,m.red);
  if(solid){
    const frontZ=halfD-.40,doorX=-w*.23,doorW=Math.min(5.4,w*.35),doorH=height-1.0,left=-halfW+.35,right=halfW-.35;
    const doorLeft=doorX-doorW/2,doorRight=doorX+doorW/2;
    for(const [lo,hi] of [[left,doorLeft],[doorRight,right]])worldBox(h,g,hi-lo,height+.10,.23,(lo+hi)/2,height/2+.25,frontZ,m.red);
    worldBox(h,g,doorW,height-doorH+.10,.23,doorX,doorH+(height-doorH+.10)/2+.20,frontZ,m.red);
    for(const dx of [-doorW/2,doorW/2])h.box(g,.17,doorH,.19,doorX+dx,doorH/2+.20,frontZ+.19,m.cream);
    h.box(g,doorW+.15,.17,.22,doorX,doorH+.22,frontZ+.19,m.cream);
    for(let j=0;j<3;j++){const bale=h.cyl(g,.77,.77,1.58,doorX-1+j*1.5,.85,-halfD*.45,m.hay,16);bale.rotation.z=Math.PI/2;}
    h.box(g,4.6,height-1.14,.24,w*.22,(height-1.14)/2+.20,frontZ+.18,m.barnDoor);
    for(const side of [-1,1])h.beam(g,[w*.22-2.13,height*.48+side*(height*.37),frontZ+.32],[w*.22+2.13,height*.48-side*(height*.37),frontZ+.32],.08,m.cream,5);
    h.box(g,4.8,.12,2.2,-w*.23,.18,frontZ+1.16,m.wood);
  }else{
    for(let i=0;i<3;i++){const x=-w*.31+i*w*.18;hayBale(h,g,m,x,-d*.26,.78);if(i<2){const bale=h.cyl(g,.76,.76,1.70,x,2.15,-d*.26,m.hay,18);bale.rotation.z=Math.PI/2;}}
    feedRack(h,g,m,w*.22,d*.04,Math.min(4.7,w*.30));
  }
  const roofY=height+.35,span=halfW+.65,rise=solid?3.15:2.10;
  roofPlane(h,g,{...m,roof},[-span,roofY],[0,roofY+rise],d+1.65);
  roofPlane(h,g,{...m,roof},[0,roofY+rise],[span,roofY],d+1.65);
  if(solid){
    h.gable(g,w-.7,rise-.08,d-.7,0,roofY-.15,0,m.red);
    h.box(g,1.3,1.12,.16,0,roofY+1.02,halfD-.31,m.cream);
    h.box(g,.98,.85,.20,0,roofY+1.02,halfD-.23,m.darkWood);
    for(let i=0;i<4;i++)h.box(g,.91,.055,.10,0,roofY+.72+i*.20,halfD-.10,m.cream);
  }
  for(const z of [-halfD+.55,halfD-.55]){
    h.beam(g,[-halfW+.64,roofY-.10,z],[0,roofY+rise-.15,z],.105,m.darkWood,5);
    h.beam(g,[0,roofY+rise-.15,z],[halfW-.64,roofY-.10,z],.105,m.darkWood,5);
    h.beam(g,[-halfW+.64,roofY-.10,z],[halfW-.64,roofY-.10,z],.145,m.darkWood,5);
    h.beam(g,[0,roofY-.10,z],[0,roofY+rise-.15,z],.075,m.darkWood,5);
  }
  // Deep porch frame and actual warm hanging fixtures for the cattle shelters.
  for(const x of [-halfW+.64,-halfW/3,halfW/3,halfW-.64]){
    for(const side of [-1,1]){const end=halfD-.55;h.beam(g,[x,height-.68,side*end],[x,height-.04,side*(end-1.15)],.105,m.darkWood,6);}
  }
  for(const x of [-w*.29,w*.29]){
    const z=halfD-1.9;
    h.cyl(g,.055,.055,.72,x,height-.20,z,m.steelDark,8);
    h.cyl(g,.12,.39,.19,x,height-.59,z,m.steelDark,14);
    h.ell(g,.29,.075,.29,x,height-.72,z,m.lamp,12).castShadow=false;
    lightPool(h,g,m.glow,4.5,4.2,x,.248,z);
  }
  h.box(g,w,.43,.23,0,roofY-.09,halfD+.20,m.cream);
  h.sign(g,name,Math.min(7,w*.53),.85,0,roofY-.85,halfD+.34,{bg:'#88321f',fg:'#ffe9ad',trim:'#d7a66b'});
  if(variant===1)tractor(h,g,m,-w*.24,solid?d*.04:d*.38,Math.PI*.16);
  return roofY+rise;
}function pond(h,g,m,x,z,ground){
  const r=h.rng(33165),N=72,rad=[];
  for(let i=0;i<=N;i++){let a=i*Math.PI*2/N,f=1+.12*Math.sin(a*3+.6)+.073*Math.cos(a*7-.3);rad.push([Math.cos(a)*26*f,Math.sin(a)*44*f]);}
  const points=rad.map(p=>[x+p[0],z+p[1]]);
  function surface(scale,margin,y,mat){
    const pos=[x,y,z],uv=[.5,.5],ind=[];
    rad.forEach((p,i)=>{pos.push(x+p[0]*scale,y,z+p[1]*scale);uv.push(p[0]/margin+.5,p[1]/margin+.5);if(i)ind.push(0,i+1,i);});
    const o=meshUV(h,g,pos,ind,uv,mat);o.castShadow=false;return o;
  }
  const floor=ground(x,z);surface(1.08,12,floor+.036,m.shore);surface(1,18,floor+.069,m.water);
  for(let i=0;i<N;i+=3){const p=rad[i];if(i%4!==0)for(let j=0;j<3;j++){
    const rx=x+p[0]*1.035+(r()-.5)*1.7,rz=z+p[1]*1.03+(r()-.5)*2.2;
    h.ell(g,.28+r()*.58,.18+r()*.35,.24+r()*.61,rx,floor+.14,rz,m.stone,9);}
    if(i%2===0)for(let j=0;j<5;j++){const rx=x+p[0]*1.035+(r()-.5)*1.7,rz=z+p[1]*1.03+(r()-.5)*2;
      h.beam(g,[rx,floor,rz],[rx+(r()-.5)*.45,floor+.58+r()*.62,rz+(r()-.5)*.45],.034,m.reeds,5);}
  }
  return points;
}
function batch(h,g){
  const T=h.T;g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),groups=new Map();
  g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.material.transparent)return;
    const k=o.material.uuid+'|'+Object.keys(o.geometry.attributes).sort().join(',')+'|'+o.castShadow;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);});
  for(const items of groups.values()){
    if(items.length<2)continue;
    const first=items[0],attrs=Object.keys(first.geometry.attributes),N=items.reduce((n,o)=>n+o.geometry.attributes.position.count,0),arrays={};
    for(const a of attrs)arrays[a]=new Float32Array(N*first.geometry.attributes[a].itemSize);
    let offset=0;const idx=[];
    for(const o of items){const geo=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)),n=geo.attributes.position.count;
      for(const a of attrs)arrays[a].set(geo.attributes[a].array,offset*geo.attributes[a].itemSize);
      if(geo.index)for(const p of geo.index.array)idx.push(p+offset);else for(let p=0;p<n;p++)idx.push(p+offset);
      offset+=n;geo.dispose();o.parent.remove(o);o.geometry.dispose();}
    const geo=new T.Geometry();for(const a of attrs)geo.setAttribute(a,new T.Attribute(arrays[a],first.geometry.attributes[a].itemSize));geo.setIndex(idx);geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,first.material);mesh.castShadow=first.castShadow;mesh.receiveShadow=true;g.add(mesh);
  }
}
export function buildStampedeRanchProof(T,t){
  const h=createHelpers(T),m=materials(h);
  const b=h.group();b.position.set(-18,0,0);t.group.add(b);barn(h,b,m);batch(h,b);
  const q=h.group();q.position.set(19,0,-2);t.group.add(q);house(h,q,m);batch(h,q);
  const w=h.group();w.position.set(0,0,-17);t.group.add(w);windmill(h,w,m);
  for(let i=0;i<4;i++){const c=h.group();c.position.set(-7+i*4.6,0,16);c.rotation.y=-.6+i*.25;t.group.add(c);cow(h,c,m,i,1.0);}
  h.box(t.group,96,.1,90,0,-.10,0,m.grass);
}
export function buildStampedeRanchFrontageProof(T,t){
  const h=createHelpers(T),m=materials(h);
  const barn=h.group();barn.position.set(-15,0,0);t.group.add(barn);workingShelter(h,barn,m,{w:21,d:16,height:5.7,solid:true,name:'LONE STAR HAY',roof:m.roof,variant:1});batch(h,barn);
  const shelter=h.group();shelter.position.set(16,0,0);t.group.add(shelter);workingShelter(h,shelter,m,{w:19,d:15,height:4.8,name:'HAY & FEED',variant:1});batch(h,shelter);
  const enclosure=h.group();t.group.add(enclosure);
  const p=[[-26,10],[26,10],[26,29],[-26,29]];groundPatch(h,enclosure,m,p,()=>0,m.pastureGround);fence(h,enclosure,m,p,2);
  for(let i=0;i<7;i++){const q=h.group();q.position.set(-18+i*6.1,.1,17+(i%2)*5);q.rotation.y=(i%3)*.72;t.group.add(q);cow(h,q,m,i,1);}
  h.box(t.group,85,.08,78,0,-.09,0,m.grass);
}export function buildStampedeRanch(T,t){
  const h=createHelpers(T),m=materials(h),g=h.group(),rng=h.rng(88271);
  g.name='Stampede Lone Star ranch';t.group.add(g);const ground=t.groundAt?.bind(t)??(()=>-.10);
  const inventory=t.stampedeObjects;
  function record(id,name,kind,x,z,height,polygon,extra={}){
    inventory.push({id,name,kind,position:[x,ground(x,z),z],footprint:polygon,height,...extra});
  }
  function rect(x,z,w,d,ry=0){return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>[x+u*Math.cos(ry)+v*Math.sin(ry),z-u*Math.sin(ry)+v*Math.cos(ry)]);}
  function place(id,name,kind,x,z,yaw,w,d,make){
    const q=h.group();q.name=name;q.position.set(x,ground(x,z)+.02,z);q.rotation.y=yaw;g.add(q);
    const height=make(q);batch(h,q);record(id,name,kind,x,z,height,rect(x,z,w,d,yaw));return q;
  }
  // Fronts face outward toward the southern infield approach and racing straight.
  place('ranch-barn','Lone Star red gambrel barn','ranch',-168,-315,.42,29.4,30,q=>barn(h,q,m));
  place('ranch-house','Lone Star yellow farmhouse and porch','ranch',-121,-291,.42,25,34,q=>house(h,q,m));
  const wm=h.group();wm.position.set(-143,ground(-143,-308),-308);wm.rotation.y=.42;g.add(wm);const rotor=windmill(h,wm,m);
  record('ranch-windmill','Texas steel wind pump','ranch',-143,-308,22,rect(-143,-308,10,11,.42));
  t.stampedeUpdates.push(elapsed=>{rotor.rotation.z=elapsed*1.18;});
  place('ranch-tank','Galvanized windmill stock tank','ranch',-138,-327,0,9.1,9.1,q=>{trough(h,q,m);return 1.52;});
  const corrals=[
    {id:'ranch-corral',name:'Working cattle corral',poly:[[-190,-291],[-143,-291],[-143,-229],[-190,-229]],count:18,gate:1,worked:true},
    {id:'ranch-pasture',name:'Longhorn west green pasture',poly:[[-239,-194],[-176,-194],[-176,-153],[-239,-153]],count:11,gate:1},
    {id:'ranch-pond-pasture',name:'Pond-side cattle pasture',poly:[[-181,-106],[-135,-106],[-135,-72],[-181,-72]],count:9,gate:1},
    {id:'ranch-opening-pasture',name:'Roadside longhorn grazing paddock',poly:[[-75,-175],[-38,-175],[-38,-134],[-75,-134]],count:11,gate:3,roadSide:'x'},
    {id:'ranch-opening-frontage',name:'Start-line roadside cattle enclosure',poly:[[-69,-88],[-28,-88],[-28,-14],[-69,-14]],count:17,gate:3,roadSide:'x',exclusions:[[-70,-47,-81,-56]]},
    {id:'ranch-sorting-yard',name:'Early bend livestock sorting yard',poly:[[-105,-262],[-65,-262],[-65,-205],[-105,-205]],count:15,gate:3,roadSide:'x',worked:true,exclusions:[[-100,-75,-261,-242]]},
    {id:'ranch-north-field',name:'North bank longhorn holding pasture',poly:[[-203,-399],[-161,-399],[-161,-356],[-203,-356]],count:14,gate:1,roadSide:'x',exclusions:[[-193,-163,-392,-366]]},
    {id:'ranch-south-bank',name:'South bank cattle and hay pasture',poly:[[-294,413],[-244,413],[-244,456],[-294,456]],count:17,gate:1,roadSide:'z',exclusions:[[-284,-253,435,458]]},
    {id:'ranch-south-feed',name:'Connected southern feed paddock',poly:[[-239,405],[-194,405],[-194,435],[-239,435]],count:12,gate:3,roadSide:'z',worked:true,exclusions:[[-229,-201,409,433]]},
    {id:'ranch-return-pasture',name:'Return-turn longhorn feed paddock',poly:[[-174,275],[-129,275],[-129,331],[-174,331]],count:15,gate:3,roadSide:'x'},
    {id:'ranch-final-pasture',name:'Final straight roadside longhorn paddock',poly:[[-77,111],[-31,111],[-31,181],[-77,181]],count:16,gate:3,roadSide:'x',exclusions:[[-90,-75,156,179]]}
  ];
  for(const [j,site] of corrals.entries()){
    const q=h.group();g.add(q);fence(h,q,m,site.poly,site.gate,ground);
    groundPatch(h,g,m,site.poly,ground,site.worked?m.corralGround:m.pastureGround);
    const xs=site.poly.map(p=>p[0]),zs=site.poly.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
    const positions=[],blocked=(x,z)=>(site.exclusions||[]).some(([x0,x1,z0,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1);
    for(let attempt=0;positions.length<site.count&&attempt<site.count*100;attempt++){
      const a=rng(),b=rng(),roadX=site.roadSide==='x'?Math.sqrt(a):a,roadZ=site.roadSide==='z'?Math.sqrt(b):b;
      const x=xmin+4+roadX*(xmax-xmin-8),z=zmin+4+roadZ*(zmax-zmin-8);
      if(blocked(x,z)||positions.some(p=>Math.hypot(x-p[0],z-p[1])<3.1))continue;
      const n=h.group();n.position.set(x,ground(x,z)+.10,z);n.rotation.y=rng()*Math.PI*2;q.add(n);
      cow(h,n,m,positions.length+j,.80+rng()*.25);positions.push([x,z]);
    }
    for(let i=0;i<4;i++){
      const x=xmin+5+i*2.4,z=zmax-4;if(blocked(x,z))continue;
      const baleGroup=h.group();baleGroup.position.y=ground(x,z)+.08;q.add(baleGroup);hayBale(h,baleGroup,m,x,z,.78);
    }
    for(const [x,z] of [[xmin+5,(zmin+zmax)/2],[xmax-6,zmin+6]]){
      if(blocked(x,z))continue;
      const rack=h.group();rack.position.set(x,ground(x,z)+.08,z);rack.rotation.y=Math.PI/2;q.add(rack);feedRack(h,rack,m,0,0,3.8);
    }
    batch(h,q);
    record(site.id,site.name,'pasture',(xmin+xmax)/2,(zmin+zmax)/2,2.15,site.poly,{cattle:positions.length});
  }  const roads=[{id:'ranch-drive',name:'Connected ranch dirt driveway',pts:[[-143,-145],[-139,-179],[-132,-218],[-130,-256],[-137,-283],[-139,-296],[-161,-303]],w:5.7},
    {id:'farmhouse-walk',name:'Farmhouse porch walk',pts:[[-132,-260],[-123,-269],[-115,-276]],w:3},
    {id:'pond-drive',name:'Pond access trail',pts:[[-143,-145],[-124,-105],[-110,-62]],w:4.5},
    {id:'opening-pasture-drive',name:'Roadside cattle paddock access trail',pts:[[-143,-145],[-99,-151],[-75,-154]],w:3.8},
    {id:'frontage-feed-drive',name:'Start-line cattle enclosure service lane',pts:[[-75,-154],[-85,-126],[-77,-98],[-77,-70],[-69,-51]],w:4.7},
    {id:'sorting-yard-drive',name:'Early bend sorting-yard lane',pts:[[-75,-154],[-90,-179],[-110,-205],[-105,-233]],w:4.5},
    {id:'sorting-yard-connection',name:'Sorting yard connection to farm drive',pts:[[-110,-205],[-132,-218]],w:4.5},
    {id:'north-hay-drive',name:'North bank equipment and hay lane',pts:[[-130,-256],[-128,-309],[-123,-344],[-149,-355],[-157,-377],[-161,-377]],w:4.6},
    {id:'south-bank-service',name:'South bank connected livestock and feed lane',pts:[[-207,337],[-232,369],[-240,400],[-240,435],[-244,435]],w:4.1},
    {id:'south-feed-gate',name:'Adjacent southern feed gate',pts:[[-240,420],[-239,420]],w:3.6},
    {id:'return-paddock-drive',name:'Closer return paddock service lane',pts:[[-214.5,309],[-193,303],[-174,303]],w:4.7},
    {id:'return-shed-drive',name:'Hay shelter service spur',pts:[[-193,303],[-184,341],[-162,346],[-155,346]],w:4.5},
    {id:'final-feed-drive',name:'Final straight working paddock connector',pts:[[-247,-20],[-210,50],[-153,87],[-105,135],[-88,145],[-77,146]],w:4.6}];  for(const road of roads){flatPath(h,g,m,road.pts,road.w,ground);const xs=road.pts.map(p=>p[0]),zs=road.pts.map(p=>p[1]);
    record(road.id,road.name,'access-road',road.pts[0][0],road.pts[0][1],.15,rect((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2,Math.max(...xs)-Math.min(...xs)+road.w,Math.max(...zs)-Math.min(...zs)+road.w),{polyline:road.pts,width:road.w});}
  const pondGroup=h.group();g.add(pondGroup);const shape=pond(h,pondGroup,m,-100,-10,ground);batch(h,pondGroup);
  record('ranch-pond','Irregular ranch water pond and vegetated banks','water',-100,-10,.12,shape);
  t.stampedeUpdates.push((elapsed)=>{m.waterMap.offset.set(elapsed*.003,elapsed*.0015);});
  // Tree breaks frame the porch, pasture, pond and the barn without sheltering the façade.
  const treeSites=[[-192,-322,1.15],[-150,-339,1.13],[-196,-254,.97],[-229,-179,1.17],[-199,-176,.91],[-157,-183,.87],[-181,-89,1.12],[-136,-82,1.08],[-123,-57,.78],[-132,-32,.92],[-74,31,.87],[-82,-43,.92],[-121,37,1.1],[-104,39,.85],[-136,10,1.08],[-72,-168,.9],[-203,318,.84],[-206,354,.95],[-68,-23,.78],[-103,-211,.83],[-198,-354,.91],[-292,416,.88],[-233,407,.83],[-169,279,.72],[-75,117,.80]];
  const trees=h.group();g.add(trees);
  for(const [i,[x,z,scale]] of treeSites.entries()){const q=h.group();q.position.set(x,ground(x,z),z);trees.add(q);oak(h,q,m,719+i*65,scale);record('ranch-oak-'+i,'Ranch live-oak shade tree','vegetation',x,z,6.8*scale,rect(x,z,9.6*scale,9.6*scale));}
  batch(h,trees);
  // Roadside livestock shelters use separate red/copper rooflines and service uses.
  place('ranch-opening-shelter','Start-line longhorn loafing shelter','ranch',-58.5,-68,.10,22,20,q=>workingShelter(h,q,m,{w:18,d:15,height:5.35,name:'STOCK & SHADE',roof:m.roof}));
  place('ranch-sorting-shed','Early turn livestock loading and sorting shed','ranch',-87,-252,.26,18,15,q=>workingShelter(h,q,m,{w:16,d:10,height:5.0,solid:true,roof:m.roof,name:'CATTLE LOADING'}));
  place('ranch-north-hay','North turn red equipment barn and stock loading','ranch',-178.5,-379,.17,23,21,q=>workingShelter(h,q,m,{w:21,d:16,height:5.7,solid:true,name:'LONE STAR HAY',roof:m.roof,variant:1}));
  place('ranch-south-hay','South bank red hay and tack barn','ranch',-268.5,447,-.12,23,20,q=>workingShelter(h,q,m,{w:21,d:15,height:5.9,solid:true,name:'HAY & TACK',roof:m.roof}));
  place('ranch-south-feed-shed','South pasture open cattle feed shelter','ranch',-215,421,.13,22,18,q=>workingShelter(h,q,m,{w:20,d:15,height:4.8,name:'FEED STATION',variant:1}));
  place('ranch-return-shelter','Return bank red-roof cattle and hay shelter','ranch',-145.5,346,.12,21,18,q=>workingShelter(h,q,m,{w:19,d:15,height:4.8,name:'HAY & FEED',variant:1}));
  place('ranch-final-shelter','Final straight stock feed and shade shelter','ranch',-88,167,.14,20,21,q=>workingShelter(h,q,m,{w:18,d:15,height:4.1,name:'LONE STAR STOCK'}));
  const rise=t.sampleAt(.218*t.totalLength),station=rise.pos.clone().addScaledVector(rise.right,74);
  const ranchPump=h.group();ranchPump.position.set(station.x,ground(station.x,station.z),station.z);ranchPump.rotation.y=.96;ranchPump.scale.setScalar(1.57);g.add(ranchPump);
  const spindle=windmill(h,ranchPump,m);t.stampedeUpdates.push(time=>spindle.rotation.z=time*.88);
  const catchment=h.group();catchment.position.set(station.x+11,ground(station.x+11,station.z),station.z);g.add(catchment);trough(h,catchment,m);
  const returnPump=h.group(),pumpX=-247,pumpZ=411;
  returnPump.position.set(pumpX,ground(pumpX,pumpZ),pumpZ);returnPump.rotation.y=-.25;g.add(returnPump);
  const returnRotor=windmill(h,returnPump,m);record('ranch-return-windmill','South-bank working livestock wind pump','ranch',pumpX,pumpZ,22,rect(pumpX,pumpZ,10,11,-.25));
  t.stampedeUpdates.push(elapsed=>{returnRotor.rotation.z=elapsed*1.08+.6;});
  place('ranch-return-tank','South-bank galvanized stock water tank','ranch',-251,399,0,9.1,9.1,q=>{trough(h,q,m);return 1.52;});  const detail=h.group();g.add(detail);
  for(let i=0;i<8;i++){let x=-188+(i%4)*2.1,z=-332+Math.floor(i/4)*1.8;const bale=h.cyl(detail,.9,.9,1.55,x,ground(x,z)+.9,z,m.hay,15);bale.rotation.z=Math.PI/2;}
  // Feed racks and a hand-built red stock gate adjoining the main corral.
  for(const [x,z] of [[-184,-280],[-180,-280],[-176,-280]]){
    h.box(detail,2.6,.32,1.1,x,ground(x,z)+.55,z,m.wood);
    h.box(detail,2.6,.50,.13,x,ground(x,z)+.81,z+.52,m.darkWood);
    h.box(detail,2.6,.50,.13,x,ground(x,z)+.81,z-.52,m.darkWood);
    h.box(detail,2.42,.24,.86,x,ground(x,z)+.80,z,m.hay);
    for(let k of [-1,1])h.beam(detail,[x+k*1.10,ground(x,z),z-.50],[x+k*1.10,ground(x,z)+.75,z-.50],.065,m.darkWood);
  }
  batch(h,detail);
  return g;
}











