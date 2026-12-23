// Port Liberty: emissive fixtures, naval fittings and Manhattan's illuminated crowns.
export function navy(T,h,g,m,y){
 const frost=new T.Basic({color:0xceeeff}),amber=new T.Basic({color:0xffbc53}),red=new T.Basic({color:0xff2832});
 const trim=new T.Phong({color:0x596a85,emissive:0x172641,shininess:47});
 const wire=(a,b,r=.046,M=m.steel)=>h.beam(g,a,b,r,M,6);
 for(const side of [-1,1]){
   for(let i=-34;i<=33;i++){
     const x=i*.93, z=side*(8.15-Math.max(0,Math.abs(x)-12)*.047);
     h.cyl(g,.135,.135,.11,x,y-1.44,z,i%6?amber:trim,9).rotation.x=1.571;
   }
   for(const x of [-12,-7,8,14]){
    h.cyl(g,1.32,1.7,1.38,x,y+.72,side*6.8,trim,12);
    for(const dx of [-.28,.28])wire([x+dx,y+1.5,side*6.8],[x+dx-1.48,y+2.56,side*9.14],.135,m.gray)
   }
   for(const x of [-11,12])for(const k of [0,1]){
    const above=y+2.6+k*2.57;
    h.box(g,3.2,.19,2.2,x,above,side*4.36,trim);
    h.box(g,3,.095,.14,x,above-.14,side*5.49,amber)
   }
   for(const [dx,level,width] of [[-.5,6.1,20],[1.5,12.1,13],[5,16.9,8]]){
    const Z=level<8?6.2:level<14?4.7:3.65;
    h.box(g,width+.95,.27,2.1,dx,y+level,side*(Z-.4),trim);
    h.box(g,width+.85,.095,.08,dx,y+level-.17,side*(Z+.68),frost);
    for(let j=0;j<width;j++){
     const x=dx-width/2+j+.5;
     h.box(g,.71,.78,.13,x,y+level-.88,side*Z,j%6?amber:trim);
     wire([x,y+level,side*(Z+.55)],[x,y+level+.72,side*(Z+.55)],.036)
    }
    wire([dx-width*.5,y+level+.7,side*(Z+.55)],[dx+width*.5,y+level+.7,side*(Z+.55)],.052)
   }
   for(const x of [-17,21])wire([x,y,side*6],[5,y+26,0],.047,trim);
   for(const x of [-1,9])wire([x,y+16,side*3],[5,y+25,0],.22,m.gray);
   for(const x of [-6.5,0])for(let j=0;j<4;j++)h.cyl(g,2.15,2.16,.15,x,y+11+j*.86,0,j===3?amber:trim,16);
 }
 for(const x of [-41,42]){
   let last=[x,y+1,0];
   for(let j=1;j<=39;j++){
    const u=j/39,pt=[x+(5-x)*u,y+1+27*u-4*Math.sin(Math.PI*u),0];
    wire(last,pt,.04);h.ell(g,.17,.17,.17,...pt,j%4?frost:amber,6);last=pt
   }
 }
 for(let j=0;j<6;j++)h.box(g,6,.1,.12,5,y+26+j*.27,0,m.steel);
 for(const x of [2,3,4,5,6,7,8])h.box(g,.09,1.49,.13,x,y+26.67,0,trim);
 h.ell(g,.39,.39,.39,5,y+29.1,0,red,10);
 for(let j=0;j<8;j++){
   const x=-12+j*.86;
   h.box(g,.75,.94,.6,x,y+7.42,2.74,j%3?frost:trim)
 }
 for(const x of [-30,-19,27]){
   h.cyl(g,3.73,3.71,.14,x,y+.84,0,amber,28);
   for(const z of [-1.6,0,1.6])wire([x,y+2.86,z],[x+(x<0?-4.4:4.4),y+3.1,z],.53,trim)
 }
 const num=h.tex('hull numeral',256,128,(c,w,H)=>{c.font='italic 900 122px Arial';c.fillStyle='#05132c';c.fillText('62',51,114);c.fillStyle='#ffffff';c.fillText('62',46,109)});
 h.face(g,7,3.8,-23,y-3,7.95,new T.Basic({map:num,alphaTest:.3}),-.045);
}
export function windows(T,h,n){
 const r=h.rng(1359+n*427);
 const glass=h.tex('office'+n,512,512,(c,w,H)=>{
 const gradient=c.createLinearGradient(0,0,w,0);gradient.addColorStop(0,'#223359');gradient.addColorStop(.3,'#0d1e3a');gradient.addColorStop(1,'#142645');
 c.fillStyle=gradient;c.fillRect(0,0,w,H);
 const cols=[14,10,16,12,18,13][n],rows=11;
 for(let j=0;j<rows;j++){
 const D=H/rows,Y=j*D;
 c.fillStyle='#04132b';c.fillRect(0,Y,w,7);
 c.fillStyle='#344360';c.fillRect(0,Y+7,w,2);
 const vacant=r()>.83;
 for(let i=0;i<cols;i++){
 const W=w/cols,x=i*W,on=r()>(vacant?.89:.35);
 c.fillStyle='#020921';c.fillRect(x+2,Y+10,W-4,D-12);
 const light=r(),tone=(n%2?light:.52*light);
 c.fillStyle=on?(tone>.66?'#abedff':tone>.46?'#fff6cb':tone>.21?'#ffc363':'#f38938'):'#21375a';
 c.globalAlpha=on?.54+.46*r():.5;c.fillRect(x+4,Y+11,W-8,D-17);
 c.globalAlpha=1;
 if(on){c.fillStyle='#fffce3';c.fillRect(x+4,Y+11,W-8,3);c.fillStyle='#12142a90';c.fillRect(x+5,Y+18+r()*18,W*.41,6)}
 c.fillStyle='#041431be';c.fillRect(x+W*.5,Y+10,1,D-15)
 }
 }
 });
 return new T.Basic({map:glass})
}
export function crown(T,h,g,m,n,w,d,top,tower){
 const neon=new T.Basic({color:[0xffb332,0x46d5ff,0xff8864,0xffe7a2,0x6abaff,0xff4373][n]});
 const white=new T.Basic({color:0xfff5d6}),red=new T.Basic({color:0xff223d});
 const stone=new T.Phong({color:0x495674,emissive:0x0b1425});
 const high=n===3;
 let y=top;
 if(n===0){
 for(let i=0;i<3;i++){
 h.cyl(g,11-i*1.2,12-i*1.2,5,0,y+2.5,0,stone,28);
 h.cyl(g,11.2-i*1.2,11.2-i*1.2,.65,0,y+4.7,0,neon,28);y+=5}
 h.cyl(g,6,8.2,4,0,y+2,0,white,28);return}
 if(n===2){
 for(let i=0;i<4;i++){
 const x=(i-1.5)*6;
 h.box(g,6,7+4*i,19,x,y+3.5+i*2,0,stone);
 h.box(g,6.2,.7,19.6,x,y+7+4*i,0,neon)}
 return}
 
 for(let i=0;i<(high?5:n%3+1);i++){
 const a=w-10-4*i,b=d-10-i*3,H=high?7.5:5;
 h.box(g,a,H,b,0,y+H*.5,0,i%2?tower:stone);
 for(const k of [0,1])h.box(g,a+.3,.48,b+.3,0,y+H-k*1.44,0,k?neon:white);
 if(high)for(const s of [-1,1])for(let j=-2;j<=2;j++)h.box(g,.53,H,.42,j*a*.179,y+H*.5,s*b*.5,neon);
 y+=H
 }
 if(high){
 h.cyl(g,2.1,6,14,0,y+7,0,neon,8);y+=14;
 for(let i=0;i<5;i++)h.cyl(g,2.25,2.3,.38,0,y+i*1.21,0,white,12);
 h.cyl(g,.21,1,21,0,y+10,0,neon,8);y+=21
 }else{h.cyl(g,.14,.32,8,5,y+4,0,stone,6);y+=8}
 h.ell(g,.57,.57,.57,high?0:5,y,0,red,8);
 for(const side of [-1,1])for(const edge of [-1,1]){
 const highY=top-33;
 h.box(g,.42,highY,.42,side*w*.5,highY*.5,edge*d*.5,neon);
 if(n%2===0)h.box(g,1.4,highY,1,side*(w*.5-3),highY*.5,edge*d*.5,stone)
 }
}

export function floodlight(mat){
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 yard;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nyard=position;');
 s.fragmentShader='varying vec3 yard;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 float d=yard.y;
 float cone=abs(fract(yard.x*.091+.4)-.5)*11.;
 float spots=exp(-pow(cone/(.32+max(d-1.,.0)*.29),2.));
 float rust=fract(sin(dot(floor(yard.xy*vec2(42.,27.)),vec2(23.16,6.73)))*610.34);
 float seam=step(.965,fract(d*1.21))+step(.985,fract(yard.x*.23+.5*floor(d*1.21)));
 vec3 base=outgoingLight*(.39+.13*rust-.12*seam)*(.64+.36*abs(normal.x));
 float altitude=clamp((d-1.5)/6.,0.,1.);
 float pool=spots*exp(-.21*abs(d-3.55));
 vec3 flood=mix(vec3(.15,.34,.64),vec3(.62,.49,.24),smoothstep(.28,.79,fract(floor(yard.x*.091+.4)*.47)));
 outgoingLight=base+flood*pool*altitude*(.84+.23*rust)+vec3(.083,.143,.221)*altitude*altitude;
 if(d>7.45)outgoingLight=base*1.8+vec3(.19,.22,.27)*(.54+.46*normal.y);
 #include <opaque_fragment>`)
 };mat.customProgramCacheKey=()=>'bb62-rake'
}
