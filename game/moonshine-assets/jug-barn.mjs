/* Rev2 Moonshine asset proof. Original procedural surface artwork and metre geometry;
   zero changes to race circuits or rejected object sources. */
const TAU=Math.PI*2;
function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const V=(T,a)=>new T.Vec(...a);
function phong(h,color,opts={}){return h.T.Phong?new h.T.Phong({color,shininess:32,specular:0x65584d,...opts}):new h.T.Lit({color,map:opts.map})}
function polylineProfile(points,sub=4){const p=[]; for(let i=0;i<points.length-1;i++){let a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];for(let j=0;j<sub;j++){const t=j/sub,t2=t*t,t3=t2*t;let r=.5*((2*b[0])+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3);p.push([Math.max(.2,r),b[1]+(c[1]-b[1])*t])}}p.push(points.at(-1));return p}
function lathe(h,g,profile,mat,uvMax=38,rad=64,sub=4){
 const T=h.T,p=polylineProfile(profile,sub),pos=[],norm=[],uv=[],idx=[];
 for(let i=0;i<p.length;i++){const [r,y]=p[i],a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dy=b[1]-a[1],dr=b[0]-a[0],L=Math.hypot(dy,dr)||1;for(let j=0;j<=rad;j++){const u=j/rad,th=(u-.5)*TAU,s=Math.sin(th),c=Math.cos(th);pos.push(s*r,y,c*r);norm.push(s*dy/L,-dr/L,c*dy/L);uv.push(u,y/uvMax)}}
 for(let i=0;i<p.length-1;i++)for(let j=0;j<rad;j++){const a=i*(rad+1)+j,b=a+rad+1;idx.push(a,a+1,b,a+1,b+1,b)}
 const geom=new T.Geometry();geom.setAttribute('position',new T.Attribute(new Float32Array(pos),3));geom.setAttribute('normal',new T.Attribute(new Float32Array(norm),3));geom.setAttribute('uv',new T.Attribute(new Float32Array(uv),2));geom.setIndex(idx);return h.mesh(g,geom,mat)
}
function tube(h,g,path,r,material,seg=14){const T=h.T,positions=[],uv=[],norm=[],idx=[];for(let i=0;i<path.length;i++){const p=V(T,path[i]),a=V(T,path[Math.max(0,i-1)]),b=V(T,path[Math.min(path.length-1,i+1)]),t=b.sub(a).normalize(),ref=new T.Vec(0,0,1),u=t.clone().cross(ref).normalize(),v=u.clone().cross(t).normalize();for(let k=0;k<=seg;k++){const a=k/seg*TAU,n=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));const pp=p.clone().addScaledVector(n,r);positions.push(pp.x,pp.y,pp.z);norm.push(n.x,n.y,n.z);uv.push(k/seg,i/(path.length-1))}}
 for(let i=0;i<path.length-1;i++)for(let k=0;k<seg;k++){let a=i*(seg+1)+k,b=a+seg+1;idx.push(a,b,a+1,a+1,b,b+1)}const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(new Float32Array(positions),3));geo.setAttribute('normal',new T.Attribute(new Float32Array(norm),3));geo.setAttribute('uv',new T.Attribute(new Float32Array(uv),2));geo.setIndex(idx);return h.mesh(g,geo,material)}
function colorBand(c,w,h,y0,y1,stops){const gr=c.createLinearGradient(0,y0,0,y1);for(const [a,b] of stops)gr.addColorStop(a,b);c.fillStyle=gr;c.fillRect(0,y0,w,y1-y0);}
function jugArtwork(h){return h.tex('moonshine-rev2-glazed-ceramic',1536,768,(c,w,hh)=>{
 const r=seeded(90227);colorBand(c,w,hh,0,hh,[[0,'#1b3881'],[.14,'#2160b8'],[.32,'#12396d'],[.43,'#eac16b'],[.57,'#fdf1b5'],[.83,'#f0d18a'],[1,'#8a4b24']]);
 colorBand(c,w,hh,0,hh*.33,[[0,'#122e65'],[.19,'#1b7cce'],[.4,'#1a60a4'],[.77,'#124885'],[1,'#10294e']]);
 colorBand(c,w,hh,hh*.33,hh*.855,[[0,'#ba7a33'],[.035,'#ebba67'],[.14,'#fff3c8'],[.54,'#f4d99a'],[.84,'#d8af69'],[1,'#bd762c']]);
 colorBand(c,w,hh,hh*.855,hh,[[0,'#172f67'],[.13,'#154b9a'],[.4,'#2f84bc'],[.67,'#165196'],[1,'#0e2756']]);
 // Raised slip decoration painted directly into the kiln-glazed outer wrap.
 for(const y of [hh*.319,hh*.337,hh*.838,hh*.857]){c.fillStyle='#7e391c';c.fillRect(0,y-4,w,8);c.fillStyle='#ffb559';c.fillRect(0,y-1,w,3);c.fillStyle='#ffecad';c.fillRect(0,y-2,w,1)}
 // Sparse tiny clay pores and glaze crazing, plus broad fired-surface variations.
 for(let k=0;k<1800;k++){const x=r()*w,y=r()*hh,s=r()>.93?2.2:1;c.fillStyle=r()>.5?'rgba(255,255,220,.13)':'rgba(64,34,22,.17)';c.fillRect(x,y,s,s)}
 for(let k=0;k<35;k++){const x=r()*w,y=hh*(.38+r()*.42);c.strokeStyle='rgba(154,91,29,.10)';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+12,y+23);c.lineTo(x+3,y+39);c.lineTo(x+20,y+58);c.stroke()}
 // Front and back original hand-lettered decal. Contrasting sky blue outline, rich copper field.
 const badge=(cx)=>{const Y=hh*.585,rx=w*.196,ry=hh*.185;c.save();c.translate(cx,Y);c.scale(.82,1.04);
 c.strokeStyle='#8b361b';c.lineWidth=18;c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.stroke();
 c.fillStyle='#fff0b0';c.beginPath();c.ellipse(0,0,rx-9,ry-9,0,0,TAU);c.fill();
 c.strokeStyle='#194d85';c.lineWidth=8;c.beginPath();c.ellipse(0,0,rx-21,ry-18,0,0,TAU);c.stroke();
 // Copper sun / stylized Appalachian mountains and winding blue track.
 c.fillStyle='#e38924';c.beginPath();c.arc(0,-75,38,Math.PI,0);c.fill();c.fillStyle='#1d7d91';c.beginPath();c.moveTo(-110,-36);c.lineTo(-55,-94);c.lineTo(-12,-51);c.lineTo(43,-100);c.lineTo(105,-36);c.closePath();c.fill();c.strokeStyle='#ffdd8e';c.lineWidth=6;c.beginPath();c.moveTo(-72,-38);c.bezierCurveTo(25,-57,14,-25,80,-38);c.stroke();
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font='900 89px Arial Black,Arial';c.strokeStyle='#fff1c0';c.lineWidth=13;c.strokeText('COPPER',0,-2);c.fillStyle='#b63a20';c.fillText('COPPER',0,-2);c.font='900 53px Arial Black,Arial';c.fillStyle='#174b83';c.fillText('STILL SHINE',0,54);c.font='bold 22px Arial';c.fillStyle='#7b311b';c.fillText('HIGH OCTANE • BACKWOODS',0,91);
 // Two tiny checker flags emphasize oversized racing attraction branding.
 for(const s of [-1,1]){c.save();c.translate(s*207,-8);c.rotate(s*.19);for(let x=0;x<4;x++)for(let y=0;y<3;y++){c.fillStyle=(x+y)%2?'#f5df9b':'#1c3150';c.fillRect(x*12-24,y*12-18,12,12)}c.restore()}c.restore()};
 badge(w*.5);badge(0);badge(w);
 // Wide vertical baked-glaze streaks, not a flat tint. Highlight faces lit toward +Z.
 const gleam=c.createLinearGradient(0,0,w,0);gleam.addColorStop(0,'rgba(15,30,49,.12)');gleam.addColorStop(.26,'rgba(20,29,52,.08)');gleam.addColorStop(.39,'rgba(255,242,195,.18)');gleam.addColorStop(.48,'rgba(255,255,225,.035)');gleam.addColorStop(.65,'rgba(19,17,46,.18)');gleam.addColorStop(.79,'rgba(25,24,50,.06)');gleam.addColorStop(1,'rgba(15,30,49,.12)');c.fillStyle=gleam;c.fillRect(0,0,w,hh);
})}
function jug(h){const g=h.group(),T=h.T;
 const clay=phong(h,0xffffff,{map:jugArtwork(h),specular:0x5d554d,shininess:42}),blue=phong(h,0x1a69b0,{shininess:58,specular:0x728497}),dark=phong(h,0x0e2851,{shininess:30}),gold=phong(h,0xce762c,{shininess:53,specular:0xffd68f}),cream=phong(h,0xffe8ae,{shininess:45,specular:0xffd8a2});
 // Grounded monument on textured, three-tiered sandstone plinth.
 const rockmap=h.tex('jug-rev2-sandstone',256,128,(c,w,H)=>{const r=seeded(716);colorBand(c,w,H,0,H,[[0,'#c18d52'],[.26,'#996136'],[.52,'#bb8b5a'],[.79,'#744722'],[1,'#563521']]);for(let y=6;y<H;y+=16){c.fillStyle='#e0b57b';c.fillRect(0,y,w,2);c.fillStyle='#67452a';c.fillRect(0,y+3,w,1)}for(let i=0;i<410;i++){c.fillStyle=i%3?'#6f452b50':'#e9c48b70';c.fillRect(r()*w,r()*H,2+r()*7,1+r()*3)}});
 const stone=phong(h,0xffffff,{map:rockmap,shininess:7});h.cyl(g,14.7,16.3,1.45,0,.725,0,stone,48);h.cyl(g,13.2,14.8,1.2,0,2.03,0,stone,48);h.cyl(g,12.7,13.4,.58,0,2.92,0,cream,56);
 // Smooth continuous sculpted belly/shoulders/necks; profile deliberately exaggerated.
 const y=3.18,profile=[[10.7,0],[11.45,.5],[12,1.8],[13.0,4.2],[14.0,8.2],[14.22,13.0],[13.7,17.7],[12.5,21.9],[10.4,25.1],[7.7,28.1],[5,30.45],[4.05,32.15],[4.1,35.15],[4.5,36.0],[4.6,36.7],[4.4,37.1]];
 const body=lathe(h,g,profile,clay,37.1);body.position.y=y;
 // Recessed rounded lip and inside dark throat; open mouth not a cylinder cap.
 const lip=lathe(h,g,[[4.6,0],[4.85,.24],[4.9,.55],[4.7,.82],[4.2,1],[3.7,.9],[3.5,.68],[3.5,.2],[3.47,-1.5]],gold,1,64,3);lip.position.y=y+36.55;
 h.cyl(g,3.45,3.45,.3,0,y+34.9,0,dark,48);h.cyl(g,3.3,3.45,2.05,0,y+36,0,dark,48).material.side=T.double;
 // Broad ear-shaped ceramic handle; real 3D tube with attachments and glossy edges.
 const path=[];for(let i=0;i<=52;i++){let t=Math.PI*i/52;path.push([5.2+7.0*i/52+Math.sin(t)*10.6,y+24.55+Math.cos(t)*6.3,0.35])}tube(h,g,path,1.64,blue,18);
 h.ell(g,2.25,1.95,2.2,5.2,y+30.85,.35,blue,20);h.ell(g,2.6,2.0,2.1,12.2,y+18.25,.35,blue,20);
 // Thin copper collars catch highlights over actual dark glaze.
 for(const [r0,cy] of [[11.74,y+.95],[4.16,y+34.6]]){const ring=lathe(h,g,[[r0-.1,0],[r0+.18,.22],[r0+.1,.38]],gold,.38,56,3);ring.position.y=cy}
 // Tapered stopper with dark seams and a copper retaining strap
 const cork=h.tex('pressed-cork',512,128,(c,w,H)=>{
 let r=seeded(191);c.fillStyle='#ce8341';c.fillRect(0,0,w,H);
 for(let i=0;i<1200;i++){c.fillStyle=i%3?'#622c1555':'#ffe5a166';c.fillRect(r()*w,r()*H,2+r()*10,1+r()*4)}
 });
 h.cyl(g,3.94,3.52,3.3,0,41.7,0,phong(h,0xffffff,{map:cork,bumpMap:cork,bumpScale:.08,shininess:4}),48);
 h.cyl(g,4,4,.42,0,42.52,0,gold,48);
 for(let i=0;i<36;i++){let a=i*TAU/36;
 h.cyl(g,.29,.29,1.64,14.28*Math.sin(a),1.42,14.28*Math.cos(a),gold,10)}
 return g}
function barnBoard(h,kind='front'){
 return h.tex('barn-v2-red-painted-clapboard-'+kind,768,512,(c,w,H)=>{const r=seeded(kind==='front'?513:825),n=18;const palette=['#b83a27','#d84c30','#d25333','#a72b23','#cc452c','#de5b35'];
 c.fillStyle='#c33f2a';c.fillRect(0,0,w,H);for(let i=0;i<n;i++){const y=i*H/n,th=H/n;const gr=c.createLinearGradient(0,y,0,y+th);gr.addColorStop(0,'#7c211b');gr.addColorStop(.1,palette[i%palette.length]);gr.addColorStop(.66,palette[(i+1)%palette.length]);gr.addColorStop(.96,'#8d281d');gr.addColorStop(1,'#621c18');c.fillStyle=gr;c.fillRect(0,y,w,th+1);c.fillStyle='#f98e56';c.fillRect(0,y+3,w,1.5);c.fillStyle='#3f1f19';c.fillRect(0,y+th-2,w,2.2);
 for(let k=0;k<26;k++){const sx=r()*w,sy=y+6+r()*(th-12);const len=16+r()*45;c.strokeStyle=k%3?'#61271c40':'#ffd19b54';c.lineWidth=k%4===0?1.8:.8;c.beginPath();c.moveTo(sx,sy);c.bezierCurveTo(sx+len*.3,sy-.5,sx+len*.6,sy+1,sx+len,sy-.7);c.stroke()};for(let j=0;j<5;j++){let x=35+(j*173+i%3*38)%720;c.fillStyle='#301d19';c.fillRect(x,y+6,2.4,3);c.fillStyle='#f09b6e';c.fillRect(x-1,y+5,1.4,1.4)}}
 for(let i=0;i<13;i++){const x=r()*w,y=5+r()*(H-10),len=11+r()*36;c.strokeStyle='#6c3a2570';c.lineWidth=2;c.beginPath();c.ellipse(x,y,5+r()*6,2+r()*2,0,0,TAU);c.stroke();c.beginPath();c.moveTo(x-11,y);c.bezierCurveTo(x-4,y+5,x+8,y+5,x+len,y+1);c.stroke()}
 // Actual peeling paint patches; large weathered regions near sill, but rich red remains dominant.
 for(let i=0;i<38;i++){const x=r()*w,y=i<23?H*(.77+r()*.23):r()*H,s=3+r()*10;c.fillStyle=i%3?'#edba7b65':'#6b301f75';c.beginPath();c.moveTo(x,y);c.lineTo(x+s*2.5,y-1);c.lineTo(x+s*2.9,y+s*.35);c.lineTo(x+s,y+s*.7);c.lineTo(x-3,y+s*.5);c.closePath();c.fill()}
 // Gentle aged lower edge AO.
 const a=c.createLinearGradient(0,H*.78,0,H);a.addColorStop(0,'rgba(63,21,12,0)');a.addColorStop(1,'rgba(83,31,18,.40)');c.fillStyle=a;c.fillRect(0,H*.78,w,H*.22);
})}
function roofMap(h){return h.tex('barn-rev2-slate-teal-roof',512,512,(c,w,H)=>{const r=seeded(82);c.fillStyle='#426778';c.fillRect(0,0,w,H);for(let y=0,row=0;y<H;y+=32,row++)for(let x=-((row%2)*32);x<w;x+=64){const v=['#426679','#35536b','#597e8b','#4a6b7a','#30485e'][Math.floor(r()*5)];const gr=c.createLinearGradient(0,y,0,y+31);gr.addColorStop(0,'#26384e');gr.addColorStop(.12,v);gr.addColorStop(.9,v);gr.addColorStop(1,'#263043');c.fillStyle=gr;c.fillRect(x+1,y,62,32);c.fillStyle='#a5bcc0';c.fillRect(x+1,y+1,62,1);c.fillStyle='#192a3a';c.fillRect(x,y,1,32);for(let a=0;a<6;a++){c.fillStyle=a%2?'#dbd6b52b':'#1f33484b';c.fillRect(x+2+r()*55,y+4+r()*22,2+r()*7,1)}}})}
function wind(h){return h.tex('barn-rev2-windows',256,256,(c,w,H)=>{const g=c.createLinearGradient(0,0,w,H);g.addColorStop(0,'#a6e2dc');g.addColorStop(.32,'#207d96');g.addColorStop(.68,'#244451');g.addColorStop(1,'#131e25');c.fillStyle=g;c.fillRect(0,0,w,H);c.fillStyle='#d7f6de4a';c.beginPath();c.moveTo(0,0);c.lineTo(w*.76,0);c.lineTo(w*.38,H);c.lineTo(w*.12,H);c.closePath();c.fill();c.fillStyle='#142831';c.fillRect(7,7,w-14,12);c.fillRect(w-21,0,14,H)})}
function barn(h){const g=h.group(),T=h.T;const red=h.mat(0xffffff,'paint',{map:barnBoard(h)}),side=h.mat(0xffffff,'paint',{map:barnBoard(h,'side')}),darkRed=h.mat(0x7d2219,'wood'),ivory=h.mat(0xf8d48f,'wood'),trimLight=h.mat(0xffe5ad,'paint'),teal=h.mat(0x1b6f7e,'wood'),shadow=h.mat(0x34231e,'wood'),stone=h.mat(0x947049,'stone'),roof=phong(h,0xffffff,{map:roofMap(h),specular:0x484d57,shininess:18}),glass=phong(h,0xffffff,{map:wind(h),specular:0xd5f1ec,shininess:44});
 const w=25,d=17,wall=10.5,rise=7.4,z=d/2,base=.8,x=w/2;
 h.box(g,w+.85,base,d+.8,0,base/2,0,stone);h.box(g,w-.4, .25,d-.4,0,base+.12,0,shadow);
 // Build discrete wall panels around actual 7.6m-wide central opening, not paint a flat door on a solid brick.
 const frontSide=(w-7.6)/2;for(const s of [-1,1])h.box(g,frontSide,wall,.6,s*(7.6/2+frontSide/2),base+wall/2,z-.30,red);h.box(g,7.6,3.2,.6,0,base+wall-1.6,z-.3,red);
 h.box(g,w,wall,.6,0,base+wall/2,-z+.3,side);for(const s of [-1,1])h.box(g,.6,wall,d-1.05,s*(x-.3),base+wall/2,0,side);
 // Deep visible interior and front framing.
 h.box(g,7.45,wall-1,.34,0,base+wall/2,-z+1.1,shadow);for(const s of [-1,1]){h.box(g,.55,wall,.55,s*(x-.18),base+wall/2,z+.025,ivory);h.box(g,.52,wall,.52,s*(x-.18),base+wall/2,-z+.18,ivory);h.box(g,.5,7.45,.65,s*3.82,base+3.72,z+.18,ivory)}h.box(g,8.08,.56,.7,0,base+7.3,z+.25,trimLight);
 const doorY=base+3.4,doorW=4.2;for(const s of [-1,1]){let sx=s*4.2;h.box(g,doorW,6.65,.55,sx,doorY,z+.42,teal);h.box(g,.22,6.7,.4,sx-doorW*.46,doorY,z+.85,ivory);h.box(g,.22,6.7,.4,sx+doorW*.46,doorY,z+.85,ivory);for(const yy of [base+.15,base+3.34,base+6.55])h.box(g,doorW,.27,.4,sx,yy,z+.85,ivory);h.beam(g,[sx-doorW*.43,base+.25,z+.90],[sx+doorW*.43,base+6.32,z+.90],.145,ivory,5);h.beam(g,[sx+doorW*.43,base+.25,z+.90],[sx-doorW*.43,base+6.32,z+.90],.145,ivory,5)}
 h.box(g,15,.25,.38,0,base+7.55,z+.4,darkRed);for(const s of [-1,1])h.cyl(g,.18,.18,.34,s*4.4,base+7.37,z+.62,shadow,10).rotation.x=Math.PI/2;
 // Window recess has dark reveal, thick cream frame, distinct reflective glass and muntins.
 function window(g,x0,y0,z0,rot=0,ww=3.1,hh=3.35){const a=h.group();a.rotation.y=rot;a.position.set(x0,y0,z0);g.add(a);h.box(a,ww+.36,hh+.4,.26,0,0,0,shadow);h.box(a,ww-.15,hh-.12,.1,0,0,.15,glass);for(const s of [-1,1]){h.box(a,.23,hh+.4,.42,s*(ww/2),0,.26,ivory);h.box(a,ww+.38,.23,.42,0,s*hh/2,.26,ivory)}h.box(a,.18,hh,.38,0,0,.36,ivory);h.box(a,ww,.18,.38,0,0,.36,ivory);h.box(a,ww+.66,.21,.62,0,-hh/2-.22,.32,trimLight);h.box(a,ww+.46,.2,.52,0,hh/2+.22,.18,darkRed)}
 for(const s of [-1,1]){window(g,s*9.0,base+5.04,z+.12);for(const zz of [-4.8,1.7])window(g,s*x,base+5.3,zz,s*Math.PI/2,2.8,3.3)}
 // Planked gable face and authentic deep sloping roof with exposed eaves/rake.
 h.gable(g,w,rise,d,0,base+wall,0,red);const pitch=Math.atan2(rise,w/2),sl=Math.hypot(w/2+1.15,rise+.6);
 for(const s of [-1,1]){const rp=h.box(g,sl,.37,d+2.2,s*(w/4+.38),base+wall+rise/2+.13,0,roof);rp.rotation.z=-s*pitch;for(const zz of [-z-.89,z+.89]){const fascia=h.box(g,sl,.46,.32,s*(w/4+.38),base+wall+rise/2+.05,zz,ivory);fascia.rotation.z=-s*pitch} h.box(g,.55,.6,d+2.3,s*(x+.87),base+wall-.24,0,teal);for(let k=0;k<7;k++)h.beam(g,[s*(x-.3),base+wall-.4,-z+k*2.83],[s*(x+.9),base+wall-.36,-z+k*2.83],.18,shadow,5)}
 h.box(g,.65,.48,d+2.4,0,base+wall+rise+.33,0,teal);
 // Loft glazing and vent on gable: true frame/side faces, no generic box face.
 window(g,0,base+wall+2.8,z+.075,0,3.45,3.45);for(const s of [-1,1])h.box(g,.25,2.0,.30,s*5.3,base+wall+1.35,z+.16,ivory);
 h.sign(g,'HOLLAR TOBACCO',9.7,1.58,0,base+wall-.95,z+.47,{bg:'#71311c',fg:'#ffe4a4',trim:'#1c7181'});
 // Attached side loading awning on darker timber posts and shadowed open shed.
 const awX=x+4.2,awY=6.05;const rp=h.box(g,9.2,.3,11.5,awX,awY,1.2,roof);rp.rotation.z=-.157;for(const zz of [-4.0,6.2]){h.box(g,.42,awY-.4,.42,x+8.15,(awY-.4)/2,zz,ivory);h.beam(g,[x+8.1,awY-1.65,zz],[x+6.4,awY-.2,zz],.15,teal,5)}h.box(g,8.8,.3,11.5,awX,.33,1.2,stone);h.box(g,8.6,.28,11.3,awX,awY-.45,1.2,darkRed);h.box(g,1.8,1.2,1.7,x+5.5,.95,2.6,h.mat(0xd7ab4c,'wood'));h.box(g,2.2,1.3,2.1,x+5,1.02,-1,h.mat(0xbc8138,'wood'));
 // Vented cupola, four-sided copper cap and weather vane
 const copper=phong(h,0xeb7034,{specular:0xffb565,shininess:26});
 h.box(g,4.4,5.4,4.4,0,18.75,-1,red);
 for(let j=0;j<4;j++){
 let bay=h.group();g.add(bay);bay.position.set(0,0,-1);bay.rotation.y=j*Math.PI/2;
 h.box(bay,3.1,2.6,.18,0,19.8,2.24,shadow);
 for(let k=0;k<5;k++)h.box(bay,3,.22,.4,0,18.85+.46*k,2.42,teal).rotation.x=.35;
 for(let side of [-1,1])h.box(bay,.28,4.6,.35,side*1.98,19.25,2.15,trimLight);
 }
 h.box(g,5.25,.43,5.25,0,21.55,-1,ivory);
 h.cyl(g,.16,4.13,2.9,0,23.15,-1,copper,4).rotation.y=Math.PI/4;
 h.cyl(g,.1,.14,2.9,0,25.6,-1,shadow,10);
 h.beam(g,[-2,26,-1],[2,26,-1],.11,shadow,8);
 h.cyl(g,.02,.57,1.18,1.9,26,-1,copper,4).rotation.z=-Math.PI/2;
 h.box(g,.92,.92,.15,-1.76,26,-1,copper).rotation.z=.78;
 for(let s of [-1,1]){
 h.beam(g,[s*2.4,13,z+.32],[s*7.7,13.9,z+.32],.16,ivory,6);
 for(let j=0;j<4;j++)h.box(g,1.45,.29,.85,s*4.45,base+1+j*1.5,z+.8,shadow);
 }
 for(let j=0;j<4;j++)h.box(g,8.2-j*.3,.26,1,0,.13+j*.23,z+4-j,stone);
 return g}
export default [
 {id:'jug',name:'Copper Still Shine — glazed monument jug',tier:'A',zone:'Moonshine giant roadside attraction',distance:110,offset:35,yaw:-.06,dimensionsM:[40,41,32],nearDistance:85,farDistance:220,build:jug},
 {id:'barn',name:'Red-painted tobacco barn and loading shelter',tier:'B',zone:'Moonshine Appalachian roadside farms',distance:88,offset:36,yaw:.14,dimensionsM:[34,19.5,19.2],nearDistance:70,farDistance:175,build:barn}
];

