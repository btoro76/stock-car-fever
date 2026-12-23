import {portArt} from '../liberty-craft.js';
export function plaza(T,G,h,rand){
 const kit=portArt(T),asphalt=h.mat(0x42404b,'stone'),paint=h.mat(0xf3de9e,'paint'),iron=h.mat(0xb8cfdd,'metal');
 const stalls=[[],[],[],[],[],[]];
 h.box(G,86,.24,436,66,2.45,30,asphalt);
 for(let i=0;i<4;i++)for(let j=0;j<94;j++){
 const x=78+i*7.9,z=-164+3.78*j;
 if(z>174&&i<3||Math.abs(z)%84<8||rand()<.054)continue;
 const m=new T.Node();m.position.set(x,2.6,z);m.rotation.y=(i%2?1:-1)*1.57+rand()*.06;m.updateMatrix();stalls[[1,2,3,5][Math.floor(rand()*4)]].push(m.matrix)
 }
 for(let i=0;i<6;i++){
 let row=stalls[i];if(!row.length)continue;
 let proto=kit.get('taxi',i);proto.updateMatrixWorld(true);proto.traverse(q=>{if(q.isMesh){
 const cars=new T.Instances(q.geometry,q.material,row.length);row.forEach((m,k)=>cars.setMatrixAt(k,m.clone().multiply(q.matrixWorld)));G.add(cars)
 }})
 }
 const pennant=h.tex('blue pennant',256,512,c=>{
 c.fillStyle='#03419c';c.fillRect(0,0,256,512);c.fillStyle='#41cbff';c.fillRect(0,0,256,40);
 c.fillStyle='white';c.beginPath();c.moveTo(5,247);c.lineTo(80,130);c.lineTo(108,166);c.lineTo(155,94);c.lineTo(250,247);c.fill();
 c.textAlign='center';c.font='italic 900 53px Arial';c.fillText('GLACIER',128,314,240);
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)if((i+j)%2===0)c.fillRect(i*43,384+j*43,43,43)
 });
 const cloth=new T.Basic({map:pennant,side:T.double});
 for(let i=0;i<14;i++){
 let z=-181+i*31;
 h.cyl(G,.11,.2,13,21,8.8,z,iron,9);h.box(G,3.6,.13,.13,22.7,15,z,iron);
 h.face(G,3.2,6.4,22.85,11.72,z,cloth,-.24)
 }
 for(let i=0;i<6;i++){
 let z=-106+i*45;
 h.cyl(G,.19,.36,30,29,17,z,iron,10);h.box(G,6,2,.6,29,32,z,asphalt);
 for(let j=0;j<7;j++)h.box(G,.64,1.6,.19,26.6+j*.8,32,z+.34,paint)
 }
}
