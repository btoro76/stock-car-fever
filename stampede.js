import {buildStampedeTerrain,buildStampedeVegetation} from './stampede-terrain.js';
import {buildStampedeCommercial} from './stampede-commercial.js';
import {buildStampedeFront} from './stampede-front.js';
import {buildStampedeRanch} from './stampede-ranch.js';
import {buildStampedeIndustry} from './stampede-industry.js';
import {buildStampedeDensity} from './stampede-density.js';
import {preloadIronTrackGpu} from './iron-core.js';

import {buildStampedeSunset} from './stampede-lighting.js';

export function buildStampedeScenery(T,t,player){
  t.stampedeObjects=[];t.stampedeUpdates=[];
  buildStampedeSunset(T,t,player);buildStampedeTerrain(T,t);buildStampedeCommercial(T,t);
  buildStampedeFront(T,t);buildStampedeRanch(T,t);buildStampedeIndustry(T,t);buildStampedeDensity(T,t);buildStampedeVegetation(T,t);
  t.stampedeLightingReady=Promise.all(t.stampedeLightingAssets??[]);
  t.stampedeLightingReady.catch(()=>{});
  let elapsed=0;t.updateScenery=dt=>{const step=Math.max(0,Number.isFinite(dt)?dt:0);elapsed+=step;for(const update of t.stampedeUpdates)update(elapsed,step);};
}

export function prewarmStampedeGpu(game,t){
  preloadIronTrackGpu(game,t);
}
