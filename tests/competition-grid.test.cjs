const assert=require('node:assert/strict');
const {test}=require('node:test');
const {api,makePack}=require('./race-fixture.cjs');
const {placeGrid}=require('../game/season.js');
const {oval}=require('../game/ironworks.js');

test('earned Parkway and Ironworks rolling order survives the production countdown',()=>{
  api.level(.65);
  for(const makeTrack of [()=>new api.Rl(),()=>oval(api,api.Rl.prototype)]){
    for(const position of [1,2,21,22,39,40]){
      const track=makeTrack(),pack=makePack(track),player=new api.Zc();
      player.resetForRollingStart(track,'AT');
      const order=Array.from({length:39},(_,id)=>id);
      order.splice(position-1,0,39);
      placeGrid({track,aiPack:pack,player,syncPlayerVisual(){}},order);
      const lane=player.lateral;
      for(let i=0;i<192;i++){
        pack.update(1/60,track,player,false);
        player.update(1/60,{gasAmount:1,steerAxis:0,brakeAmount:0},track,true,0);
      }
      assert(Math.abs(player.lateral-lane)<.05,`P${position} moved from grid lane ${lane} to ${player.lateral}`);
      assert.equal(pack.getPlayerRank(player),position);
      const actual=[...pack.cars.map(car=>({id:car.id,distance:car.totalDistance})),{id:39,distance:player.totalDistance}]
        .sort((a,b)=>b.distance-a.distance||a.id-b.id).map(car=>car.id);
      assert.deepEqual(actual,order);
    }
  }
});
