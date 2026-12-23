import {batch} from './urban-forms.mjs';
export function pavilion(h,j){
 const T=h.T,g=h.group(),wood=h.mat(0x784327,'wood'),cream=h.mat(0xffdd98,'paint'),roof=h.mat(0x373140,'roof'),lamp=new T.Basic({color:0xffd776});
 const bright=['#9e2622','#20616d','#723149','#344579'][j],paint=h.mat(parseInt(bright.slice(1),16),'paint');
 const names=['FARM MARKET','ORCHARD FRUIT','PEACH FARM','RIDGE CELLAR'];
 h.box(g,17,.35,10,0,.17,0,h.mat(0x947869,'concrete'));
 h.box(g,14,4.4,5,0,2.45,-1.9,wood);h.box(g,15.6,.44,6,0,4.8,-1.9,roof);
 for(const x of [-4.5,0,4.5]){
  h.box(g,4.09,2.44,.26,x,2.7,.69,roof);
  for(let i=-2;i<3;i++){
    h.box(g,.68,.78,.21,x+i*.72,3.3,.87,i%2?cream:paint);
    for(let k=0;k<2;k++)h.cyl(g,.12,.13,.4,x+i*.72,1.92+k*.68,.95,i%2?lamp:paint,9)
  }
  for(let k=0;k<2;k++)h.box(g,4.2,.12,.62,x,1.68+k*.68,.99,wood)
 }
 h.box(g,14,1.04,1.5,0,.9,1.24,paint);h.box(g,14.4,.21,1.65,0,1.49,1.24,cream);
 for(const x of [-7,-2.3,2.3,7])h.box(g,.21,4.2,.21,x,2.42,3.2,wood);
 for(let i=0;i<19;i++){
  let x=(i-9)*.82;
  h.box(g,.825,.19,4.26,x,4.25,1.69,i%2?cream:paint).rotation.x=.31;
  h.box(g,.825,.58,.14,x,3.37,3.68,i%2?cream:paint);
  h.ell(g,.13,.16,.13,x,3.02,3.76,lamp,8)
 }
 h.sign(g,names[j],12.8,2.95,0,6,1.56,{bg:bright,trim:'#f5aa4e',fg:'#fff3d2',sub:['HICKORY SMOKED','ICE COLD','BAKED DAILY','RACE DAY APPAREL'][j]});
 for(const x of [-6,6])h.box(g,.2,2,.22,x,5.4,1.23,wood);
 if(j!==1){
  const H=[4.3,0,2.6,5.8][j];
  const siding=h.mat([0xab4026,0,0xfae5b9,0x969bab][j],'wood');
  h.box(g,15,H,6.2,0,4.95+H/2,-2.05,siding);
  h.gable(g,16,2.7,7.2,0,4.96+H,-2,roof);
  for(let a=-3;a<=3;a++){
    h.box(g,.16,H,.27,a*2.35,4.95+H/2,1.12,cream);
    if(Math.abs(a)>1&&j!==2){
      h.box(g,1.45,2.15,.16,a*2.35-1.07,7.95,1.14,roof);
      for(let side of [-1,1])h.box(g,.55,1.82,.07,a*2.35-1.07+side*.35,7.95,1.25,lamp)
    }
  }
  if(j===0)h.box(g,1.5,6,1.5,-5.3,10,-2,wood);
  if(j===3)h.sign(g,'GOLDEN HILLS',10,1.83,0,9.5,1.33,{bg:'#203759',fg:'#ffcb53',trim:'#fff5d4'});
 }
 return batch(T,h,g)
}

export function farmSilo(h,g,m,height=15,radius=3.4) {
  h.cyl(g,radius+.22,radius+.38,.7,0,.35,0,m.stone,28);
  h.cyl(g,radius,radius,height-.65,0,height*.5+.14,0,m.roof,32);
  h.cyl(g,.1,radius+.25,2.8,0,height+1.23,0,m.roof,32);
  h.cyl(g,.47,.47,.8,0,height+2.82,0,m.darkMetal,12);
  for(const y of [1.15,height*.38,height*.72,height-.32])
    h.cyl(g,radius+.10,radius+.10,.17,0,y,0,m.darkMetal,32);
  for(const x of [-.29,.29])h.beam(g,[x,.45,radius+.21],[x,height+.78,radius+.21],.055,m.darkMetal,6);
  for(let y=.66;y<height+.3;y+=.55)
    h.beam(g,[-.31,y,radius+.22],[.31,y,radius+.22],.043,m.darkMetal,6);
  h.beam(g,[1.3,height*.82,radius*.86],[2.2,height*.71,radius+3.5],.14,m.darkMetal,10);
}