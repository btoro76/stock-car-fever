import {batch} from './liberty-forms.mjs';
import {windows} from './liberty-night.js';
export function Manhattan(T,h,m,i){
 const g=h.group(),basic=color=>new T.Basic({color});
 const pearl=basic(0xffefc6),cool=basic(0xa4ebff),ruby=basic(0xff2633),gold=basic(0xffa11f),blue=basic(0x498bff);
 const trim=basic(0x273952),dark=basic(0x0d172c),chrome=basic(0x8796b2);
 const glass=windows(T,h,i%6);
 const bar=(w,H,d,x,y,z,c)=>h.box(g,w,H,d,x,y,z,c);
 const ring=(r,R,H,y,c,n=32)=>h.cyl(g,r,R,H,0,y,0,c,n);
 const beam=(a,b,r,c)=>h.beam(g,a,b,r,c,6);
 function stack(w,d,y,H,c,flutes=0,x=0,z=0){
  const n=Math.max(1,Math.round(H/32));
  for(let j=0;j<n;j++)bar(w,H/n,d,x,y+H*(j+.5)/n,z,glass);
  bar(w+.5,.7,d+.5,x,y+H,z,c);
  for(const s of [-1,1])for(let j=0;j<flutes;j++){
   const k=j/(flutes-1)-.5;
   bar(.76,H,1.1,x+w*k,y+H*.5,z+s*d*.5,trim);
   bar(1.1,H,.76,x+s*w*.5,y+H*.5,z+d*k,trim)
  }
 }
 function mast(y,hgt,c){
  ring(.38,1.2,hgt,y+hgt/2,c,9);
  for(let j=1;j<=4;j++)ring(.82,.82,.94,y+hgt*j/4,ruby,8)
 }
 if(i===0){
 // Empire State, limestone wings and illuminated mooring mast
 stack(59,50,0,39,pearl,12);stack(48,43,39,44,gold,10);
 stack(38,32,83,127,pearl,9);
 for(const s of [-1,1])stack(10,22,81,86,gold,4,s*21);
 for(let k=0;k<4;k++){
  const w=32-5*k,Y=210+10*k;
  bar(w,10,w,0,Y+5,0,[blue,pearl,ruby,gold][k]);
  for(let j=-4;j<=4;j++)for(const a of [-1,1]){
   bar(.75,10,.9,j*w/8,Y+5,a*w/2,trim);bar(.9,10,.75,a*w/2,Y+5,j*w/8,trim)}
  bar(w+.9,.91,w+.9,0,Y+10,0,pearl)}
 ring(3.4,8,17,258.5,pearl,12);ring(2.4,3.4,14,274,gold);
 for(let j=0;j<4;j++)ring(4.2,4.2,.73,279+j*1.5,pearl);mast(282,37,pearl)
 }else if(i===1){
 // Chrysler: scalloped stainless sunbursts and triangular windows
 stack(54,46,0,51,pearl,10);stack(43,39,51,83,chrome,9);stack(33,33,134,48,cool,8);
 for(let j=0;j<7;j++){
  const r=20-j*2.57,Y=172+j*7;
  ring(r*.64,r,11,Y+5.5,chrome,8);
  for(let k=0;k<4;k++){
   const point=(a,b)=>[a*Math.cos(k*1.5708)+b*Math.sin(k*1.5708),Y+Math.sqrt(Math.max(0,r*r-a*a)),b*Math.cos(k*1.5708)-a*Math.sin(k*1.5708)];
   let last=point(-r,r*.81);
   for(let l=1;l<=20;l++){
    const a=(l*.1-1)*r,p=point(a,r*.81);
    beam(last,p,.44,pearl);if(l%2===0)beam([0,Y-2,0],p,.41,cool);last=p;
   }
  }
 }
 ring(.54,4.2,17,224,cool,12);mast(232,35,pearl)
 }else if(i===2){
 // One WTC: eight triangular curtain-wall facets, rotated roof square
 stack(58,58,0,32,cool,2);
 const pt=(k,y,r)=>[Math.cos(k*Math.PI/2+(y>40?.7854:0))*r,y,Math.sin(k*Math.PI/2+(y>40?.7854:0))*r];
 const v=[],u=[];
 for(let j=0;j<4;j++){
  const a=pt(j,32,40),b=pt(j+1,32,40),c=pt(j,273,24),d=pt(j-1,273,24);
  v.push(...a,...b,...c,...a,...c,...d);u.push(0,0,1,0,.5,7,.5,0,1,7,0,7);
  for(const t of [c,d])beam(a,t,.63,blue);beam(c,d,.88,cool)
 }
 const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(v,3));geo.setAttribute('uv',new T.Attribute(u,2));geo.computeVertexNormals();
 const shiny=glass.clone();shiny.side=T.double;shiny.map=glass.map.clone();shiny.map.wrapT=T.repeat;shiny.map.needsUpdate=true;shiny.color.setHex(0x69c3ff);h.mesh(g,geo,shiny);
 for(let j=0;j<3;j++)ring(14,14,1.4,275+3*j,cool);mast(280,53,pearl)
 }else{
 const n=i-3,H=58+(n*23)%79,c=[blue,cool,gold,pearl,ruby][n%5];
 if(n%4===0){
 const r=13+n%5;
 for(let j=0;j<4;j++){
 const b=ring(r-j,r-j,H/4,(j+.5)*H/4,glass,22);
 bar(4,H/4,2*r+1,0,(j+.5)*H/4,0,trim);
 ring(r-j+.28,r-j+.28,.45,(j+1)*H/4,c)}
 }else if(n%4===1){
 for(let j=-1;j<=1;j++)stack(11,21+j*3,0,H+j*16,c,3,j*11,0)
 }else if(n%4===2){
 stack(34,32,0,H*.56,c,5);
 for(let j=0;j<4;j++)stack(31-4*j,28-3*j,H*(.56+.11*j),H*.11,j%2?c:trim,4,j*1.8);
 }else{
 stack(29,21,0,H,c,2);for(let k=0;k<10;k++)bar(2.91,3+k*1.7,20,k*2.9-13,H+1.5+k*.85,0,trim);
 beam([-14,H+3,10],[14,H+20,10],.46,c)
 }
 }
 return batch(T,h,g)
}
