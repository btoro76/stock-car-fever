// North basin and the eastern and western divides. Metres in circuit space.
const {floor,sin,cos,abs,max,min,hypot}=Math;
function hash(x,z){let n=Math.imul(x,374761393)+Math.imul(z,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
function noise(x,z){
 const i=floor(x),j=floor(z),u=x-i,w=z-j;
 return (1-w)*((1-u)*hash(i,j)+u*hash(i+1,j))+w*((1-u)*hash(i,j+1)+u*hash(i+1,j+1))
}
const peaks=[[-630,-1640,725,1.1],[-265,-1450,534,1.19],[325,-1690,821,1.25],[921,893,618,1.52],[690,1230,670,1.4],[-1315,616,529,1.57],[-939,-1380,633,1.62],[731,-1310,506,1.37],[46,-2250,881,1.23],[-1190,-1210,610,1.24],[-1780,-420,668,1.04],[-1540,230,427,1.32],[-1460,1040,534,1.18],[-830,1490,554,1.26],[-570,1750,682,1.36],[-180,1810,566,1.14],[510,1480,438,1.42],[1030,470,637,1.26],[1190,-530,531,1.15]];
const center=d=>26+93*sin((d-680)*.0055);
const width=d=>76+(d-715)*.114+18*cos(d*.016);
const profile=d=>82+(d-715)*.32+36*Math.tanh((d-996)/104)+10*sin(d*.019);
const north=z=>-631+53*sin(z*.0076);
const firn=z=>126+(z-1010)*.247+15*Math.tanh((z-1366)/56)+22*Math.tanh((z-1538)/93)+.08*(z-1020);
const shelf=z=>84+.123*(z-1010)+15*cos(z*.024);
export function relief(x,z){
 const d=-z,dx=abs(x-center(d)),w=width(d);
 let a=x+115*(noise(x/204,z/203)-.5),b=z+128*(noise(x/214+28,z/228)-.5);
 let y=25;
 for(let [X,Z,H,K] of peaks){
 let u=a-X,v=b-Z;
 y=max(y,H-K*(.52*hypot(u,v)+.48*max(abs(u),abs(v),abs(.87*u-.73*v))))
 }
 let ridges=0;
 for(let f of [250,113,52,23,11])ridges+=f*(.56-abs(noise(a/f,b/f)*2-1))*.83;
 y+=ridges*1.19+19*(noise(x/31,z/29)-.5)+8*(noise(x/15,z/11)-.5);
 if(d>700&&d<1930&&dx<w+115){
 const trough=profile(d)-16+max(0,dx-w+22)*1.57;
 const mix=min(1,(d-700)/100,(1930-d)/160,max(0,1-(dx-w)/115));
 y+=(trough-y)*mix
 }
 const clear=max(x-58,-x-820,z-830,-z-720);
 const toe=min(1,max(0,(clear-45)/455));
 const bench=51+29*sin(x*.009+z*.011)+14*cos(x*.023-z*.014)+ridges*.28;
 const divide=bench+(max(8,y*.755)-bench)*toe;
 if(d>700&&d<1930&&dx<w+320){
 let f=min(1,(d-700)/120,(1930-d)/150,max(0,1-max(0,dx-w-10)/310));
 return max(6,divide+(y-divide)*f*(dx>w?max(.79,1-(dx-w)*.002):1))
 }
 if(z>980&&z<2030){
 const dx=abs(x-north(z)),w=shelf(z),bed=firn(z)-11+max(0,dx-w+15)*1.18;
 const t=min(1,(z-980)/134,(2030-z)/190,max(0,1-(dx-w)/170));
 return max(6,divide+(bed-divide)*t)
}
return max(6,divide)
}
export function glacier(T,root){
 let v=[],idx=[],colors=[];
 {
 const XYZ=[],C=[],I=[],N=138,M=250;
 for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
  const u=2*j/N-1,z=1051+3.28*i+Math.exp(-i/27)*(57*u*u+14*sin(u*12)+3*hash(j,4));
  const x=north(z)+u*(shelf(z)+8*sin(z*.06));
  const k=XYZ.length/3;
  const ice=Math.pow(abs(sin(.136*z+.32*u+noise(x/17,z/16)*8+sin(x*.15)*.85)),.43);
  const slip=9*noise(x/6,z/7)+5*noise(x/21,z/14);
  let y=firn(z)+14*(1-u*u)+ice*12+slip-38*u**6-47*max(0,1-i/25)**2;
  if(!j||j===N||!i||i===M)y-=49;
  XYZ.push(x,y,z);C.push(.004+.5*ice**3,.135+.67*ice,.58+.41*ice);
  if(i*j)I.push(k-N-2,k,k-N-1,k-N-2,k-1,k)
 }
 const a=new T.Geometry();a.setAttribute('position',new T.Attribute(XYZ,3));a.setAttribute('color',new T.Attribute(C,3));a.setIndex(I);a.computeVertexNormals();
 root.add(new T.Mesh(a,new T.Lit({vertexColors:true,side:T.double,emissive:0x032a4a})))
 }
 const n=145;
 for(let j=0;j<=338;j++)for(let i=0;i<=n;i++){
 let d=735+j*3.3,u=i/n*2-1;d+=Math.exp(-j/47)*(83*u*u+28*sin(6*u)+11*sin(19*u)+4*hash(i,1));let x=center(d)+u*(width(d)+18*sin(d*.033)+7*cos(d*.067)),k=v.length/3;
 let flow=d+14*u*u+8*sin(u*9+d*.025)+4*noise(x/12,d/15);
 let crack=Math.pow(abs(sin(flow*.082+noise(x/13,d/19)*2.9+sin(x*.26)*.72)),.32);
 let h=profile(d)+11*(1-u*u)+(5+9*noise(x/15,d/32))*crack+8*noise(x/5,d/25)+4*noise(x/3,d/5);
 h-=max(0,1-j/16)**2*(55+24*noise(x/16,d/26));h-=58*u**4;let ice=min(1,max(0,crack*.83+.25*noise(x/19,d/31)-.18));
 if(i===0||i===n||!j||j===338){h-=41;ice=.08}
 v.push(x,h,-d);colors.push(.035+.92*ice**2,.36+.61*ice,.7+.3*ice);
 if(i*j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 const g=new T.Geometry();g.setAttribute('position',new T.Attribute(v,3));g.setAttribute('color',new T.Attribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 root.add(new T.Mesh(g,new T.Lit({vertexColors:true,side:T.double,emissive:0x032a43})))
}
