import {createHelpers} from './helper.mjs';
import {stampedeOakModels,stampedePlantModels} from '../stampede-landscape-art.js';
export async function proof(T,i){
 const h=createHelpers(T),g=h.group(),oak=stampedeOakModels(T,h)[i],flower=stampedePlantModels(T,h)[8];
 for(let [geo,mat] of [[oak.wood,oak.woodMat],[oak.leaf,oak.leafMat]]){await mat.map.stampedeReady;h.mesh(g,geo,mat)}
 for(let j=-5;j<=5;j++){const b=h.mesh(g,flower.geometry,flower.material,j*1.2,0,4);b.scale.setScalar(1.6)}
 return g
}