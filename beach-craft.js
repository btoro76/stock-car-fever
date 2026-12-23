import {createHelpers} from './moonshine-assets/helper.mjs';
// Coconut Beach Speedway — original art on the actual tri-oval route.
// World metres, local +Z faces the normal approach.
const TAU=Math.PI*2;
function smoothRows(rows,steps=4){
  const out=[];
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<steps;j++){
    const q=j/steps,a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)];
    out.push(b.map((v,k)=>k<3?.5*((2*b[k])+(-a[k]+c[k])*q+(2*a[k]-5*b[k]+4*c[k]-d[k])*q*q+(-a[k]+3*b[k]-3*c[k]+d[k])*q*q*q):v+(c[k]-v)*q));
  }
  out.push(rows.at(-1));return out;
}
function tube(h,g,rows,m,n=16,steps=4){
  rows=smoothRows(rows,steps);
  const p=[],uv=[],ix=[];
  for(let i=0;i<rows.length;i++){
    const [x,y,z,r1,r2]=rows[i],a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)];
    const t=new h.T.Vec(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new h.T.Vec(Math.abs(t.x)>.8?0:1,0,Math.abs(t.x)>.8?1:0);u.addScaledVector(t,-u.dot(t)).normalize();
    const v=new h.T.Vec().crossVectors(t,u).normalize();
    for(let j=0;j<=n;j++){
      const a=j/n*TAU,c=Math.cos(a)*r1,s=Math.sin(a)*r2,k=i*(n+1)+j;
      p.push(x+c*u.x+s*v.x,y+c*u.y+s*v.y,z+c*u.z+s*v.z);uv.push(j/n,i/(rows.length-1));
      if(i&&j)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
    }
  }
  const geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(p,3));geo.setAttribute('uv',new h.T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return h.mesh(g,geo,m);
}
function materials(h){
  const feather=h.tex('coconut:feather-sculpt',512,512,(c,w,H)=>{
    const grad=c.createLinearGradient(0,0,w,H);grad.addColorStop(0,'#ffe5ce');grad.addColorStop(.32,'#ffadab');grad.addColorStop(.68,'#f05a8d');grad.addColorStop(1,'#a93364');c.fillStyle=grad;c.fillRect(0,0,w,H);
    const r=h.rng(55);for(let y=-12;y<H+30;y+=22)for(let x=0;x<w+28;x+=35){const k=x+((y/22)%2)*18,l=22+r()*11;c.strokeStyle='#9f456345';c.lineWidth=1.6;c.beginPath();c.moveTo(k-13,y);c.quadraticCurveTo(k-14,y+l*.75,k,y+l);c.quadraticCurveTo(k+14,y+l*.75,k+13,y);c.stroke();c.strokeStyle='#ffe4c551';c.beginPath();c.moveTo(k-11,y+2);c.quadraticCurveTo(k-8,y+l*.62,k,y+l*.9);c.stroke();}
  });
  const palmBark=h.tex('coconut:palm-trunk',256,512,(c,w,H)=>{
    c.fillStyle='#aa8965';c.fillRect(0,0,w,H);const r=h.rng(203);
    for(let y=0;y<H;y+=11){const dy=r()*13,cx=r()*w;const gr=c.createLinearGradient(0,y,0,y+13);gr.addColorStop(0,'#544b38');gr.addColorStop(.20,'#bfaa7c');gr.addColorStop(.55,'#a58a5e');gr.addColorStop(1,'#775f43');c.fillStyle=gr;c.fillRect(0,y,w,13);c.strokeStyle='#5e503e8e';c.beginPath();c.moveTo(cx,y);c.lineTo(cx+7,y+dy);c.stroke()}
    for(let i=0;i<1250;i++){let x=r()*w,y=r()*H;c.fillStyle=i%2?'#381f1929':'#f5d8b42f';c.fillRect(x,y,1+r()*3,r()*5+.5)}
  });
  return {flamingo:new h.T.Phong({color:0xffffff,map:feather,bumpMap:feather,bumpScale:.10,shininess:24,specular:0x6b4250}),blush:h.mat(0xff9eb7,'paint'),pink:h.mat(0xf26c92,'paint'),redPink:h.mat(0xd84b75,'paint'),cream:h.mat(0xffebc9,'paint'),light:h.mat(0xeff8e6,'paint'),white:h.mat(0xfaf8ec,'paint'),black:h.mat(0x222330,'rubber'),azure:h.mat(0x63c9cc,'paint'),mint:h.mat(0x8fd9cb,'paint'),indigo:h.mat(0x376d8c,'paint'),coral:h.mat(0xf29a79,'paint'),yellow:h.mat(0xffd46b,'paint'),sand:h.mat(0xe6cf9b,'concrete'),stone:h.mat(0xabaa9b,'stone'),silver:h.mat(0xc5d8d7,'chrome'),gray:h.mat(0x405258,'metal'),wood:h.mat(0xc5a16d,'wood'),palm:new h.T.Phong({color:0xd8c39c,map:palmBark,bumpMap:palmBark,bumpScale:.17,shininess:7}),darkGreen:h.mat(0x33683d,'paint'),glass:h.mat(0xa3d5d8,'glass'),deepGlass:h.mat(0x376d89,'glass')};
}
function flamingo(h,m){
  const g=h.group(),legs=h.mat(0xd35775,'paint'),joint=h.mat(0xc34b67,'paint');
  h.cyl(g,11.4,13.8,1.2,0,.6,0,m.stone,30);h.cyl(g,11.0,11.7,.5,0,1.35,0,m.sand,30);
  h.sign(g,'FLAMINGO LANDING',20,2.35,0,1.2,10.15,{bg:'#467b86',fg:'#ffe6bc',sub:'FAST BIRDS • SLOW SUNSETS',trim:'#f599a6'});
  tube(h,g,[[-1.25,1.63,1.1,.44,.45],[-1.1,5.6,1,.43,.43],[-1.65,11.4,.8,.53,.52],[-1.4,17.2,.45,.52,.5],[-1.55,21.1,.6,.83,.76]],legs,15);
  h.ell(g,.7,.71,.7,-1.65,11.4,.8,joint,16);
  // Second leg folds naturally rearward, with a connected hock and toes.
  tube(h,g,[[.82,21.1,-1.0,.79,.7],[1.0,16.2,-1.2,.55,.51],[3.2,12.4,-1.7,.52,.5],[6.6,14.5,-2.5,.42,.43],[7.95,16.6,-2.8,.38,.4]],legs,15);
  h.ell(g,.72,.72,.65,3.2,12.4,-1.7,joint,18);
  for(const s of [-1,0,1]){const toe=h.ell(g,.38,.2,1.56,-1.1+s*.71,1.74,2.28,legs,16);toe.rotation.y=s*.28;const t=h.ell(g,.28,.16,1.0,7.9+s*.26,16.72,-2.4,legs,14);t.rotation.z=-.35+s*.15;}
  h.ell(g,7.3,4.2,4.25,-2.2,23.15,0,m.flamingo,36);h.ell(g,5.9,3.3,3.95,-2.15,23.6,.82,m.flamingo,30);
  // Each flight feather overlaps its neighbour for a tiered wing edge.
  for(const side of [-1,1])for(let i=0;i<8;i++){const q=h.ell(g,3.55-i*.12,.54+i*.05,.45,-4.55+i*.52,21.9+i*.55,side*(2.85+i*.12),i<2?m.redPink:m.flamingo,22);q.rotation.z=-.22+i*.06;}
  for(let i=0;i<5;i++){const q=h.ell(g,3.5,.48,.7,-8.3-i*.18,22.8+i*.5,(i-2)*.64,m.pink,20);q.rotation.z=.14+i*.05;}
  // Continuous curved neck from shoulder to precisely placed head.
  tube(h,g,[[2.9,23.2,0,2.1,1.75],[4.2,24.4,0,1.58,1.43],[5.7,26.2,0,1.17,1.1],[5.8,28.7,0,1.0,.93],[4.7,31.2,.2,.90,.9],[4.65,33.3,.55,.94,.94],[6.0,35.0,.93,1.1,1.03],[7.55,35.5,1.14,1.3,1.15],[8.5,35.0,1.2,1.35,1.22]],m.blush,26);
  h.ell(g,2.0,1.62,1.48,8.65,35.04,1.2,m.blush,28);h.ell(g,1.33,1.12,1.42,9.5,34.88,1.2,m.cream,22);
  tube(h,g,[[9.45,35.12,1.2,1.14,1.05],[10.58,34.8,1.2,1.05,.97],[11.28,34.2,1.2,.96,.83],[11.54,33.66,1.2,.79,.69]],m.pink,20);
  tube(h,g,[[11.32,33.94,1.2,.82,.73],[11.67,33.32,1.2,.75,.65],[11.61,32.73,1.2,.43,.42],[11.23,32.54,1.2,.13,.12]],m.black,20);
  for(const s of [-1,1]){h.ell(g,.56,.58,.19,8.83,35.4,1.2+s*1.38,m.cream,20);h.ell(g,.30,.34,.13,8.98,35.40,1.2+s*1.52,m.black,18);h.ell(g,.09,.11,.067,9.06,35.54,1.2+s*1.62,m.white,12);}
  return g;
}
function roundedPrism(h,g,w,d,H,rad,x,z,y,m){
  const p=[],uv=[],ix=[],n=48;
  for(let k=0;k<=n;k++){
    const a=k%n/n*TAU,c=Math.cos(a),s=Math.sin(a),xx=(w*.5-rad)*Math.sign(c)+rad*c,zz=(d*.5-rad)*Math.sign(s)+rad*s;
    p.push(xx+x,y,zz+z,xx+x,y+H,zz+z);uv.push(k/n*2,0,k/n*2,1);
    if(k){const a=k*2;ix.push(a-2,a-1,a,a,a-1,a+1)}
  }
  const center=p.length/3;p.push(x,y+H,z,x,y,z);uv.push(.5,.5,.5,.5);
  for(let k=0;k<n;k++)ix.push(center,k*2+1,(k+1)*2+1,center+1,(k+1)*2,k*2);
  const geometry=new h.T.Geometry();geometry.setAttribute('position',new h.T.Attribute(p,3));geometry.setAttribute('uv',new h.T.Attribute(uv,2));geometry.setIndex(ix);geometry.computeVertexNormals();return h.mesh(g,geometry,m);
}
function decalWindows(h,key,cols,rows,scheme){
  const map=h.tex(key,1024,768,(c,w,H)=>{
    const [stucco,trim]=scheme;c.fillStyle=stucco;c.fillRect(0,0,w,H);const cx=w/cols,cy=H/rows,r=h.rng(563+cols*7+rows*11);
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const x=col*cx,y=row*cy,w0=cx*.69,h0=cy*.56,x0=x+cx*.155,y0=y+cy*.18;
      c.fillStyle='#7c918e';c.fillRect(x0-4,y0-4,w0+8,h0+8);c.fillStyle=trim;c.fillRect(x0-1,y0-1,w0+2,h0+2);
      const grad=c.createLinearGradient(x0,y0,x0+w0,y0+h0);grad.addColorStop(0,'#96d5df');grad.addColorStop(.4,'#477d95');grad.addColorStop(.73,'#315b79');grad.addColorStop(1,'#a4d9d9');c.fillStyle=grad;c.fillRect(x0+3,y0+3,w0-6,h0-6);
      c.fillStyle='#f4efda8f';c.fillRect(x0+w0*.5,y0+2,3,h0-3);c.fillRect(x0+2,y0+h0*.55,w0-4,3);c.fillStyle='#d8f2ee30';c.beginPath();c.moveTo(x0+3,y0+3);c.lineTo(x0+w0*.36,y0+3);c.lineTo(x0+w0*.7,y0+h0);c.lineTo(x0+w0*.4,y0+h0);c.fill();
      if(r()<.24){c.fillStyle='#f6d2a54e';c.fillRect(x0+5,y0+3,w0*.22,h0-7)}c.fillStyle='#ffffff80';c.fillRect(x0-4,y0+h0+5,w0+8,3);c.fillStyle='#596b6555';c.fillRect(x0-2,y0+h0+8,w0+4,2);
    }
  });return new h.T.Phong({color:0xffffff,map,shininess:7});
}
function resort(h,m){
  const g=h.group(),w=61,d=32;
  h.box(g,72,.44,43,0,.22,0,m.sand);
  const wings=decalWindows(h,'coconut:resort-wing-facade',7,4,['#f2d4bb','#f9f0d5']),tower=decalWindows(h,'coconut:resort-centre-facade',5,8,['#f6ddd1','#6ac9c3']);
  roundedPrism(h,g,w,d,15,4,0,0,.5,m.coral);roundedPrism(h,g,35,25,30,4,0,-1,.5,m.cream);roundedPrism(h,g,26,20,38.6,3,0,-3,.5,m.mint);roundedPrism(h,g,18,17,43.3,2.3,0,-3,.5,m.cream);
  h.face(g,57,14,0,8.3,16.05,wings);h.face(g,32,26,0,17.8,11.61,tower);h.face(g,24,11,0,35.0,7.08,tower);h.face(g,26,14,0,8.3,-16.05,wings,Math.PI);
  for(const s of [-1,1]){
    h.face(g,26,14,s*30.6,8.3,0,wings,s*Math.PI/2);h.face(g,22,28,s*17.6,16.6,-1,tower,s*Math.PI/2);
    for(let j=1;j<4;j++){h.box(g,13.8,.22,1.2,s*19.6,j*3.45+1.2,16.35,m.mint);h.box(g,13.8,.5,.18,s*19.6,j*3.45+1.45,16.98,m.light);h.box(g,22,.28,.55,s*17.9,j*3.45+1.2,-.3,m.mint).rotation.y=Math.PI/2;}
    for(let i=0;i<3;i++)h.box(g,.45,34-i*2.5,.72,s*(11.8+i*2.1),17-i*1.15,12.02,m.mint);
  }
  for(const y of [2.1,5.4,14.2,16.6])roundedPrism(h,g,w+.6,d+.65,.22,4,0,0,y,m.white);
  for(const y of [28.6,30.5,36.9,40.8])roundedPrism(h,g,(y>36?24:35)+.7,(y>36?21:26)+.7,.34,3,0,-2,y,m.light);
  h.box(g,14.6,7.5,.28,0,4.15,16.35,m.gray);for(let i=-2;i<=2;i++){h.box(g,2.55,6.85,.15,i*2.75,3.95,16.56,m.deepGlass);h.box(g,.15,6.95,.27,i*2.75+1.24,3.96,16.78,m.silver)}
  roundedPrism(h,g,22,8,.46,2,0,19,7.75,m.mint);roundedPrism(h,g,22.25,8.2,.20,2,0,19,7.6,m.light);
  for(const x of [-10,10])h.cyl(g,.24,.24,6.6,x,3.7,21,m.silver,12);
  h.sign(g,'THE PALM PALACE',20,2.9,0,9.45,16.6,{bg:'#e98c89',fg:'#fff5d5',trim:'#78b8b3',sub:'OCEANFRONT • AIR CONDITIONED'});
  const lit=h.mat(0xf6f0bf,'paint',{emissive:0xdcc15a,emissiveIntensity:.37});h.sign(g,'PALM PALACE',18,3.2,0,41.1,5.86,{bg:'#e7b39e',fg:'#f9ffff',trim:'#f7f0bf'});h.box(g,18.9,.25,.52,0,43.25,5.9,lit);
  for(const x of [-8.3,8.3])h.box(g,.25,3.25,.52,x,41.6,5.9,lit);for(let i=0;i<5;i++)h.box(g,.38,5.6+i*.38,.48,(i-2)*1.05,44.2+i*.16,-2.1,m.mint);
  return g;
}
function blimp(h,m,update){
  const outer=h.group(),g=h.group();outer.add(g);g.position.y=42;const rx=28,ry=9.1,rz=8.3;
  const paint=h.tex('coconut:blimp-fabric',1024,512,(c,w,H)=>{
    const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#d4e8d7');grad.addColorStop(.34,'#f7f2cb');grad.addColorStop(.7,'#ffe1a7');grad.addColorStop(1,'#79a9a9');c.fillStyle=grad;c.fillRect(0,0,w,H);
    for(let i=0;i<18;i++){const x=i*w/18;c.strokeStyle='#638f8d65';c.lineWidth=1.6;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+9,H*.5,x,H);c.stroke();c.strokeStyle='#fff8d94f';c.beginPath();c.moveTo(x+2,0);c.quadraticCurveTo(x+11,H*.5,x+2,H);c.stroke()}
    c.fillStyle='#f198a2';c.fillRect(0,H*.72,w,H*.17);c.fillStyle='#5bb9bd';c.fillRect(0,H*.66,w,H*.055);
  });
  h.ell(g,rx,ry,rz,0,0,0,new h.T.Phong({map:paint,color:0xffffff,shininess:13}),48);
  const decal=h.tex('coconut:blimp-original-label',1024,384,(c,w,H)=>{
    c.clearRect(0,0,w,H);c.fillStyle='#e9859b';c.beginPath();c.ellipse(w*.14,H*.50,w*.105,H*.34,-.15,0,TAU);c.fill();c.fillStyle='#fbe1a3';c.beginPath();c.ellipse(w*.14,H*.48,w*.086,H*.28,-.15,0,TAU);c.fill();
    c.strokeStyle='#338a8e';c.lineWidth=11;c.beginPath();c.moveTo(w*.13,H*.75);c.lineTo(w*.13,H*.27);c.stroke();for(const s of [-1,1])for(let j=0;j<3;j++){c.beginPath();c.moveTo(w*.13,H*.3);c.quadraticCurveTo(w*(.13+s*.07),H*(.18+j*.1),w*(.13+s*(.08+j*.01)),H*(.28+j*.11));c.stroke()}
    c.textAlign='left';c.textBaseline='middle';c.font='900 italic 112px Impact, Arial Black';c.strokeStyle='#f9efb9';c.lineWidth=9;c.strokeText('COCONUT BEACH',w*.26,H*.42,w*.69);c.fillStyle='#2c7588';c.fillText('COCONUT BEACH',w*.26,H*.42,w*.69);c.font='700 50px Arial Black';c.fillStyle='#d34e79';c.fillText('SUN • SPEED • SODA',w*.26,H*.69,w*.65);
  });
  // Curved illustration follows the ellipsoid skin rather than a hovering sign.
  const p=[],uv=[],idx=[],cols=40,rows=16;for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const a=i/cols,u=-.76+a*1.52,phi=-.6+j/rows*1.2,s=Math.sqrt(1-u*u),dx=rx*u;
    p.push(dx,(ry+.06)*s*Math.sin(phi),(rz+.11)*s*Math.cos(phi));uv.push(a,j/rows);const k=j*(cols+1)+i;if(i&&j)idx.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
  }
  const geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(p,3));geo.setAttribute('uv',new h.T.Attribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();h.mesh(g,geo,new h.T.Lit({map:decal,transparent:true,side:h.T.double,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})).castShadow=false;
  const fin=h.ell(g,7.5,4.3,.65,-22,4.4,0,m.mint,22);fin.rotation.z=.4;const lower=fin.clone();lower.position.y=-4.4;lower.rotation.z=-.4;g.add(lower);h.ell(g,7.3,.6,5.8,-22,0,0,m.coral,22);
  roundedPrism(h,g,12,3.6,2.7,.75,4,0,-10.3,m.silver);for(const x of [-.5,2.4,5.3,8.2])h.box(g,1.75,1.05,.13,x,-8.55,1.82,m.deepGlass);
  for(const s of [-1,1])h.cyl(g,.62,.62,2.7,3,-8.75,s*2.3,m.gray,14).rotation.z=Math.PI/2;
  const prop=h.group();g.add(prop);prop.position.set(-4,-8.8,2.4);h.beam(prop,[0,-1.4,0],[0,1.4,0],.14,m.gray,9);h.beam(prop,[0,0,-1.4],[0,0,1.4],.14,m.gray,9);
  update(time=>{g.position.set(Math.sin(time*.08)*16,42+Math.sin(time*.2)*2.0,Math.cos(time*.075)*8);g.rotation.y=Math.sin(time*.08)*.18;prop.rotation.x=time*8});
  return outer;
}
function awning(h,g,m,x,y,z,w,d,color){
  const map=h.tex('coconut:awning:'+color,512,128,(c,w,H)=>{for(let i=0;i<16;i++){c.fillStyle=i%2?color:'#fff1cd';c.fillRect(i*w/16,0,w/16,H)}c.fillStyle='#7d5f5a45';c.fillRect(0,H-8,w,8)});
  const cloth=h.mat(0xffffff,'paint',{map,side:h.T.double}),top=h.box(g,w,.24,d,x,y,z,cloth);top.rotation.x=.18;
  for(let i=0;i<10;i++)h.ell(g,w/21,.33,.19,x-w*.45+i*w*.1,y-.55,z+d/2-.08,cloth,12);
  for(const s of [-1,1])h.beam(g,[x+s*w*.47,y-.08,z-d*.45],[x+s*w*.47,y-.75,z+d*.45],.055,m.gray,8);
}
function shops(h,m,taffy){
  const g=h.group(),wall=taffy?m.coral:m.azure,W=taffy?24:22,D=12,H=8;
  h.box(g,W+.9,.38,D+1.4,0,.19,0,m.sand);roundedPrism(h,g,W,D,H,1.4,0,0,.25,wall);roundedPrism(h,g,W+.35,D+.35,.55,1.5,0,0,H,m.cream);roundedPrism(h,g,W*.69,D*.67,1.4,1,0,-.45,H+.6,m.mint);
  for(const x of [-W*.33,W*.33]){h.box(g,5.9,4.15,.24,x,3.1,D*.5+.02,m.cream);h.box(g,5.55,3.8,.18,x,3.15,D*.5+.18,m.deepGlass);h.box(g,5.5,.18,.22,x,2.95,D*.5+.3,m.cream);h.box(g,.12,4,.31,x,3.1,D*.5+.30,m.cream)}
  h.box(g,4.5,5.1,.36,0,2.6,D*.5+.18,m.gray);for(const x of [-1.18,1.18]){h.box(g,2.1,4.6,.21,x,2.6,D*.5+.43,m.glass);h.box(g,.12,.95,.36,x+(x<0?.73:-.73),2.45,D*.5+.56,m.silver)}
  awning(h,g,m,0,5.95,D*.5+2.4,W+1,4.4,taffy?'#ec8c9d':'#67adad');
  h.sign(g,taffy?'SUGAR SHACK TAFFY':'TIKI SURF SUPPLY',W*.80,2.75,0,7.75,D*.5+.34,{bg:taffy?'#ee9daa':'#6bb6b4',fg:'#fff5cd',trim:'#f5dbae',sub:taffy?'PULLING FOR OUR DRIVERS':'BOARDS • TOWELS • TROPICAL STYLE'});
  if(taffy){
    const swirl=h.tex('coconut:taffy-spiral',512,512,(c,w,H)=>{c.fillStyle='#ffe0a9';c.fillRect(0,0,w,H);c.translate(w*.5,H*.5);for(let i=0;i<8;i++){c.rotate(TAU/8);c.fillStyle=i%2?'#ed7492':'#7fcbd0';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(32,-108,38,-222,108,-280);c.lineTo(225,-240);c.bezierCurveTo(88,-150,92,-44,0,0);c.fill()}});
    h.ell(g,3.8,2.5,2.35,0,10.1,.15,h.mat(0xffffff,'paint',{map:swirl}),30);for(const s of [-1,1])h.cyl(g,1.7,.65,2.6,s*4.5,10.05,.15,m.pink,20).rotation.z=s*Math.PI/2;
  }else for(let i=0;i<4;i++){const q=h.ell(g,.48,2.85,.16,-8+i*1.05,1.65,8.5,[m.yellow,m.pink,m.mint,m.azure][i],18);q.rotation.z=(i-1.5)*.13;h.box(g,.20,.96,.16,-8+i*1.05,1.6,8.67,m.cream)}
  for(const s of [-1,1]){const x=s*8.5,z=9;h.box(g,4.8,.24,.90,x,.85,z,m.wood);h.box(g,4.8,.72,.18,x,1.3,z-.47,m.wood);for(const d of [-1.65,1.65])h.box(g,.23,.83,.62,x+d,.42,z,m.cream)}
  return g;
}
function shelter(h,m,x,z,color){
  const g=h.group();g.position.set(x,0,z);h.box(g,8.4,.35,8.4,0,.18,0,m.wood);
  for(const a of [-1,1])for(const b of [-1,1])h.box(g,.32,4.5,.32,a*3.65,2.25,b*3.65,m.cream);
  h.gable(g,9.3,2.6,9.3,0,4.5,0,color);for(const s of [-1,1]){const q=h.box(g,5.55,.24,9.8,s*2.34,5.8,0,color);q.rotation.z=-s*.51;h.box(g,1.0,1.2,6.1,s*3.15,1,0,m.wood)}
  return g;
}
function lifeguard(h,m,update){
  const g=h.group(),W=11,D=9;
  for(const s of [-1,1])for(const z of [-D*.42,D*.42])h.beam(g,[s*4.1,0,z*1.3],[s*3.8,3.7,z],.23,m.wood,9);
  for(const s of [-1,1]){h.beam(g,[-4.1,.2,s*D*.54],[3.8,3.7,s*D*.42],.13,m.wood,9);h.beam(g,[4.1,.2,s*D*.54],[-3.8,3.7,s*D*.42],.13,m.wood,9);}
  h.box(g,W+3.2,.4,D+3,0,3.7,0,m.wood);h.box(g,W,4,D,0,5.78,0,m.coral);
  for(const s of [-1,1]){h.box(g,3.7,2.5,.23,s*2.8,5.9,D*.5+.05,m.white);h.box(g,3.45,2.22,.15,s*2.8,5.9,D*.5+.24,m.deepGlass);h.box(g,.11,2.23,.22,s*2.8,5.9,D*.5+.4,m.cream);h.box(g,.2,2.1,4.8,s*W*.5,5.92,0,m.cream);h.box(g,.15,1.82,4.45,s*(W*.5+.13),5.92,0,m.glass)}
  h.box(g,2.35,3.8,.23,0,5.6,D*.5+.28,m.mint);h.box(g,1.0,1.4,.17,0,6.1,D*.5+.45,m.glass);
  h.box(g,13.05,.42,11,0,8.02,0,m.mint).rotation.x=-.085;h.sign(g,'BEACH PATROL 07',10,1.52,0,7.67,D*.5+.42,{bg:'#e39885',fg:'#fff3ce',trim:'#f2caa2'});
  for(const s of [-1,1]){h.beam(g,[s*6.55,4.72,-5.6],[s*6.55,4.72,5.6],.08,m.white,8);for(let z=-5;z<=5;z+=2)h.box(g,.14,1.1,.14,s*6.55,4.15,z,m.white);h.beam(g,[s*.8,.15,10.1],[s*.8,3.7,5.0],.12,m.white,8)}
  for(let i=0;i<11;i++)h.box(g,2.1,.23,.64,0,.16+i*.335,10.6-i*.51,m.wood);
  h.cyl(g,.08,.08,7.1,5.8,8.2,4.8,m.gray,10);const flag=h.group();g.add(flag);flag.position.set(5.8,11.4,4.8);
  const map=h.tex('coconut:patrol-flag',256,160,(c,w,H)=>{c.fillStyle='#e47f84';c.fillRect(0,0,w,H);c.fillStyle='#fff3d8';c.fillRect(w*.46,0,w*.09,H);c.fillRect(0,H*.44,w,H*.13)});
  h.face(flag,4.4,2.6,2.2,-1.3,0,h.mat(0xffffff,'paint',{map,side:h.T.double})).castShadow=false;update(time=>{flag.rotation.y=.18+Math.sin(time*1.5)*.33});
  return g;
}
function parasol(h,m,g,x,z,color,angle=0){
  const a=h.group();g.add(a);a.position.set(x,0,z);a.rotation.y=angle;h.cyl(a,.10,.10,3.4,0,1.7,0,m.wood,8);const p=[],uv=[],ix=[];
  for(let i=0;i<16;i++){const a0=i/16*TAU,b=(i+1)/16*TAU,k=p.length/3;p.push(0,4.1,0,2.45*Math.cos(a0),3.15,2.45*Math.sin(a0),2.45*Math.cos(b),3.15,2.45*Math.sin(b));uv.push(.5,1,0,0,1,0);ix.push(k,k+1,k+2)}
  const mat=h.mat(color,'fabric',{side:h.T.double}),geo=new h.T.Geometry();geo.setAttribute('position',new h.T.Attribute(p,3));geo.setAttribute('uv',new h.T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();h.mesh(a,geo,mat);
  for(let i=0;i<8;i++){const a0=i/8*TAU;h.beam(a,[0,3.8,0],[2.35*Math.cos(a0),3.10,2.35*Math.sin(a0)],.04,m.white,6).castShadow=false}for(const s of [-1,1]){const x=s*1.2;h.box(a,1.22,.12,2.65,x,.49,.35,m.white);h.box(a,1.23,.14,1.6,x,.85,-1.3,mat).rotation.x=.64;for(const z of [-.7,1])for(const s of [-1,1])h.beam(a,[x+s*.47,.1,z],[x+s*.47,.48,z+.2],.055,m.wood,6).castShadow=false}
}
function motel(h,m){
  const g=h.group(),W=38,D=16,H=10.5;roundedPrism(h,g,W,D,H,2.4,0,0,0,m.mint);roundedPrism(h,g,W+.65,D+.6,.52,2.5,0,0,H,m.cream);roundedPrism(h,g,W-9,D-4,2.1,1.7,0,-1,H+.55,m.coral);
  const fac=decalWindows(h,'coconut:coastline-motel-fac',7,2,['#a1d5c5','#fff0d5']);h.face(g,W-3,H-1.3,0,H*.50,D*.5+.05,fac);
  for(let i=0;i<2;i++){h.box(g,W-.2,.53,3.7,0,4.8+i*5,D*.5+1.55,m.cream);h.box(g,W-.1,.22,.26,0,5.75+i*5,D*.5+3.22,m.coral);for(let x=-W*.45;x<W*.46;x+=2.4)h.box(g,.14,1.0,.15,x,5.23+i*5,D*.5+3.22,m.white)}
  h.sign(g,'FLAMINGO BEACH MOTEL',W*.87,4.4,0,H+2.14,D*.5+.22,{bg:'#ffd6a1',fg:'#cc153e',trim:'#b2ded0',sub:'POOL • COLOUR TV • FREE ICE'});h.box(g,9.4,.4,5.0,0,4.6,D*.5+3.2,m.coral);for(const s of [-1,1])h.cyl(g,.16,.2,4.4,s*4.4,2.25,D*.5+5.1,m.cream,10);return g;
}
function boardwalk(h,m){
  const g=h.group(),L=52;
  h.box(g,L,.60,5.3,0,.32,0,m.wood);
  for(let i=0;i<L;i+=1.1)h.box(g,.98,.17,5.35,-L*.5+i+.55,.69,0,m.cream);
  for(let i=0;i<6;i++){
    const x=-20+i*8.0;
    h.cyl(g,.14,.18,4.2,x,2.7,-2.25,m.indigo,10);h.ell(g,.47,.62,.45,x,5.1,-2.25,m.white,18);h.box(g,3.6,.24,.83,x,1.2,1.65,m.wood);h.box(g,3.6,.73,.18,x,1.64,1.15,m.mint);for(const s of [-1,1])h.box(g,.23,.58,.62,x+s*1.4,.93,1.65,m.white);
    if(i%2===0){const post=h.box(g,.2,2.2,.2,x,1.75,-2.08,m.cream);post.castShadow=false;}
  }
  const small=shops(h,m,true);small.scale.setScalar(.72);small.position.set(-13,0,-11);g.add(small);
  const hut=shelter(h,m,16,-7,m.coral);g.add(hut);
  return g;
}

export function beachArt(T,update=()=>{}){
 const h=createHelpers(T),m=materials(h),pending=[],maps={},models={};
 function tex(id){
 if(maps[id])return maps[id];const im=new Image(),t=new T.Texture(im);t.colorSpace=T.srgb;t.wrapS=t.wrapT=T.repeat;t.anisotropy=8;
 pending.push(new Promise((ok,no)=>{im.onload=()=>{t.needsUpdate=true;ok()};im.onerror=no;im.src=id==='water'?'assets/pines/water.png':'assets/beach/'+id+'.png'}));return maps[id]=t}
 const wall=new T.Lit({map:tex('hotel')}),glass=new T.Lit({map:tex('shop')});
 function hotel(n){
 const g=h.group(),paint=[m.pink,m.azure,m.yellow][n],H=17*(n+1);
 for(let k=0;k<=n;k++){h.box(g,36,17,21,0,k*17+8.5,0,wall);
 for(let j=1;j<=3;j++)h.box(g,37,.32,22,0,k*17+j*5.66,0,m.cream)}
 for(const x of [-18,18]){roundedPrism(h,g,7,23,H+2,3,x,0,0,paint);for(let i=0;i<=n;i++)roundedPrism(h,g,7.5,23.6,.65,3,x,0,i*17+15,m.white)}
 for(let y=5.66;y<H+.1;y+=5.66)for(const x of [-9.6,9.6]){
 h.box(g,10.7,.43,2.7,x,y,11.6,m.cream);h.box(g,10.7,.83,.18,x,y+.6,12.85,paint);
 h.box(g,10.8,.15,.26,x,y+1.06,12.85,m.white)}
 h.box(g,8,H+6,4,0,H/2+3,11,paint);
 for(let x=-3;x<=3;x+=3)h.box(g,.43,H+7,1,x,H/2+3,13,m.cream);
 h.box(g,37,5.5,4.8,0,2.75,12,glass);roundedPrism(h,g,38,8,.47,2,0,12,5.6,m.cream);
 h.sign(g,['CORAL CLUB','OCEAN DRIVE','SEABREEZE'][n],24,4.8,0,H+1,13.9,{bg:['#c51b4d','#007eaa','#006275'][n],fg:'#fff4ad',sub:'C O C O N U T   B E A C H'});
 return g}
 function store(){const g=h.group();h.box(g,31,8,12,0,4,0,glass);h.box(g,32,.46,13,0,8,0,m.yellow);
 for(const x of [-15,-5,5,15])h.box(g,.45,8,.45,x,4,6,m.white);
 for(let i=0;i<24;i++)h.box(g,1.3,.2,3,i*1.3-15,6.4,7,i%2?m.cream:[m.redPink,m.azure,m.yellow][i>>3]).rotation.x=.28;
 return g}
 function car(n){const g=h.group(),paint=[m.azure,m.redPink,m.yellow,m.light,m.indigo,m.coral][n%6];
 h.box(g,2.1,.78,4.7,0,.72,0,paint);h.box(g,1.86,.72,2.62,0,1.35,-.2,m.deepGlass);h.box(g,1.92,.12,2.67,0,1.74,-.2,paint);
 for(let k of [-1,1]){h.box(g,.47,.22,.06,k*.71,.85,2.36,m.white);for(let j of [-1,1])h.cyl(g,.42,.42,.25,k,.43,j*1.56,m.black,10).rotation.z=1.57}
 return g}
 function palm(n){
 const g=h.group(),r=h.rng(984+n*199),H=n?19.4:17.8,lean=n?-2.65:2.1;
 tube(h,g,[[0,-1,0,.67,.67],[0,.32,0,.59,.59],[lean*.19,3,0,.44,.44],[lean*.75,H*.49,.3,.34,.34],[lean,H*.84,.18,.29,.29],[lean,H,0,.37,.37]],m.palm,9,2);
 // Opaque leaf blades with open space between them. No background image.
 const leafMap=h.tex('coconut:blade',128,256,(c,w,h)=>{
 for(let i=0;i<8;i++){
 const grad=c.createLinearGradient(0,0,0,h);
 const hue=69+i*6;
 grad.addColorStop(0,'hsl('+hue+',78%,'+(62-i*3.4)+'%)');
 grad.addColorStop(.55,'hsl('+hue+',69%,'+(46-i*3.0)+'%)');
 grad.addColorStop(1,'hsl('+hue+',75%,'+(25-i*2.0)+'%)');
 c.fillStyle=grad;c.fillRect(i*16,0,16,h);
 }});
 const material=new T.Lit({map:leafMap,side:T.double,emissive:0x0f1a07,emissiveIntensity:.28});
 const pos=[],uv=[],idx=[];
 function v(p,c,t){pos.push(...p);uv.push((c+.5)/8,t);return pos.length/3-1}
 for(let i=0;i<23;i++){
 const a=i*2.39996+r()*.32,dx=Math.cos(a),dz=Math.sin(a),tier=i/22;
 const length=(5.4+2.3*Math.sin(tier*3.6))*(.87+.24*r())*(1-.57*Math.pow(tier,4));
 const lift=2.9+tier*5.1,fall=9.9-7.3*tier,twist=r()*1.6-.8;
 const at=(t,w=0,drop=0)=>[lean+dx*length*t-dz*w,H+lift*t-fall*t*t+3.3*t*(1-t)-drop+twist*w*t,dz*length*t+dx*w];
 const shade=Math.floor((1-tier)*4+r()*3);
 for(let k=0;k<10;k++){
 const t=k/10,b=t+.1,s=.097*(1-.87*t),j=v(at(t,-s),shade,t);
 v(at(t,s),shade,t);v(at(b,-s+.008),shade,b);v(at(b,s-.008),shade,b);
 idx.push(j,j+1,j+2,j+2,j+1,j+3)}
 for(const side of [-1,1])for(let k=0;k<29;k++){
 const t=.055+(k+r()*.4)*.031,c=Math.min(7,shade+(r()>.5?1:0));
 const width=(.38+.94*Math.pow(Math.sin(t*Math.PI),.72))*(.77+r()*.36)*(1-.32*tier);
 const drop=width*(.32+.52*r()+.25*(1-tier)),b=t+.046,tip=t+.08+.07*r();
 const j=v(at(t),c,t);v(at(b),c,b);
 v(at(tip,side*width,drop),c,.98);v(at(tip-.026,side*width*.96,drop*.92),c,.92);
 idx.push(j,j+1,j+2,j,j+2,j+3)
 }
 }
 h.mesh(g,geometryForPalm(),material);
 function geometryForPalm(){
 const mesh=new T.Geometry();mesh.setAttribute('position',new T.Attribute(pos,3));mesh.setAttribute('uv',new T.Attribute(uv,2));mesh.setIndex(idx);mesh.computeVertexNormals();return mesh}
 for(let i=0;i<6;i++){const theta=i*TAU/6;h.ell(g,.29,.38,.28,lean+.4*Math.cos(theta),H-.21-r()*.37,.4*Math.sin(theta),i%2?m.yellow:m.wood,7)}
 return g
 }
 function sail(){const g=h.group();h.ell(g,2,1.32,7,0,0,0,m.white,18);h.cyl(g,.1,.15,18,0,9,0,m.wood,9);
 for(let i=0;i<2;i++){const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute([0,2,0,0,2,i?6:-5,0,i?18:14,0],3));geo.computeVertexNormals();h.mesh(g,geo,h.mat(i?0xff346b:0xffcf33,'fabric',{side:T.double}))}return g}
 function garage(){const g=h.group();h.box(g,44,9,22,0,4.5,0,m.azure);h.box(g,46,.55,24,0,9,0,m.white);
 for(let i=0;i<5;i++){const x=i*8.5-17;h.box(g,7.5,5.5,.4,x,2.75,11,m.gray);h.box(g,7.8,.6,3,x,5.8,12,m.yellow);h.sign(g,String(i+1),3,2.3,x,7.35,11.3,{bg:'#09265b',fg:'#fff'})}return g}
 function get(id,n=0){
 const key=id+n;if(models[key])return models[key];
 const b={hut:()=>shelter(h,m,0,0,m.coral),bird:()=>flamingo(h,m),hotel:()=>hotel(n),palace:()=>resort(h,m),motel:()=>motel(h,m),store,taffy:()=>shops(h,m,n===0),blimp:()=>blimp(h,m,update),patrol:()=>lifeguard(h,m,update),pier:()=>boardwalk(h,m),palm:()=>palm(n),car:()=>car(n),sail,garage,shade:()=>{const g=h.group();parasol(h,m,g,0,0,[0xff1853,0x08bfcd,0xffa617][n]);return g}}[id]();
 return models[key]=b}
 return {h,m,tex,get,pending}
}
export async function proof(T,id){const a=beachArt(T),g=a.get(id,id==='hotel'?1:0);if(id==='blimp')g.position.y=-26;
 if(id==='car')g.scale.setScalar(5);await Promise.all(a.pending);return g}

