export function flowers(T,G,h,spot,ground,rand){
 const field=h.tex('meadow',1024,512,(c,W,H)=>{
 for(let k=0;k<4;k++){
 c.save();c.beginPath();c.rect(k*256,0,256,512);c.clip();c.translate(k*256,0);
 for(let i=0;i<174;i++){
 const x=rand()*210+23,y=495-rand()*126,dx=rand()*90-45;
 c.fillStyle=['#71981b','#365711','#8db337','#c4d953'][i%4];c.beginPath();c.moveTo(x-6,H);c.lineTo(x+dx,y);c.lineTo(x+7,H);c.fill()
 }
 for(let j=0;j<17;j++){
 let x=24+rand()*204,y=39+rand()*244,dx=rand()*42-21;
 c.strokeStyle='#649321';c.lineWidth=4;c.beginPath();c.moveTo(x+dx,H);c.lineTo(x,y);c.stroke();
 for(let i=0;i<24;i++){
 c.fillStyle=(k===1||k===3&&j%3?['#ff9619','#ffcf18','#fff789']:k===2?['#dfceee','#ffffff','#ffe046']:['#522cbe','#9572ff','#decaff'])[i%3];
 c.beginPath();c.ellipse(x+(rand()-.5)*(i+5),y+i*5,3+i*.26,6,rand(),0,7);c.fill()
 }}
 c.restore()
 }});
 let v=[],u=[],idx=[];
 for(let j=0;j<1060;j++){
 let f=rand(),side=rand()<.5?-1:1,l=rand()*6.7+16.2,col=Math.floor(rand()*4)/4;
 for(let i=0;i<14;i++){
 let [x,z]=spot(f+i*.00021,side*(l+rand()*1.6)),y=ground(x,z);if(x>0&&Math.abs(z)<280||y<0)continue;
 let a=rand()*3.14,H=(.75+rand()*1.56)*(.81+.32*Math.sin(f*374));
 for(let b of [a,a+1.57]){
 let dx=Math.cos(b)*H*.36,dz=Math.sin(b)*H*.36,k=v.length/3;
 v.push(x-dx,y-.39,z-dz,x+dx,y-.39,z+dz,x+dx,y+H,z+dz,x-dx,y+H,z-dz);u.push(col+.004,0,col+.246,0,col+.246,1,col+.004,1);idx.push(k,k+1,k+2,k,k+2,k+3)
 }}}
 const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(v,3));geo.setAttribute('uv',new T.Attribute(u,2));geo.setIndex(idx);G.add(new T.Mesh(geo,new T.Basic({map:field,side:T.double,alphaTest:.36})))
}
