import {createHelpers} from './helper.mjs';
import model from './crown.mjs';
export function proof(T,i){
 const h=createHelpers(T),all=[];
 model({T,h,mount:(name,f,side,d,r,g)=>{all.push([g,r]);return g},update:()=>{},rand:h.rng(931)});
 const [g,r]=all[i];g.scale.setScalar(Math.min(2.2,59/r));return g
}