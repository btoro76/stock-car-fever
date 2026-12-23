import {createHelpers} from './helper.mjs';import {pavilion} from './stall.js';
export function proof(T,i){
 const h=createHelpers(T),g=h.group(),trim=h.mat(0xffe5ae,'wood'),colors=[0xa3162c,0x701582,0xff611a,0x1c6749],paint=h.mat(colors[i],'fabric'),roof=h.mat(0xfdf0bf,'fabric');
 for(let a of [-1,1])for(let b of [-1,1])h.cyl(g,.08,.1,3.2,a*3.76,1.55,b*3.76,trim,8);
 for(let k=0;k<4;k++)for(let j=0;j<8;j++){
 const f=h.group();g.add(f);f.rotation.y=k*Math.PI*.5;
 const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute([j-4,3.2,4,j-3,3.2,4,0,6.28,0],3));geo.computeVertexNormals();
 const mat=j%2?paint:roof;mat.side=T.double;h.mesh(f,geo,mat);
 h.box(f,1,.44,.096,j-3.5,3,4,mat);
 }
 h.box(g,6.4,.28,1.6,0,1,2,trim);h.box(g,6.1,.94,1.5,0,.47,2,paint);
 h.cyl(g,.06,.06,2,0,6.3,0,trim,8);h.box(g,1.4,.72,.06,.7,7,0,paint);return g
}