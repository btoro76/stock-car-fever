const {test}=require('node:test');
const assert=require('node:assert/strict');
const {api}=require('./race-fixture.cjs');
const {makeTrack}=require('./competition-runner.cjs');

function driver(){
  const player=new api.Zc();
  player.totalLaps=12;
  player.startHotLap();
  return player;
}

function complete(player,time){
  player.lap++;
  player.completeHotLap(time);
  return player.hotLapBoostMph;
}

test('a personal best awards only the next lap and two full cooling laps follow',()=>{
  const player=driver();
  assert.equal(complete(player,32),0); // first lap establishes the benchmark
  assert.equal(complete(player,31),1); // lap 3 is hot
  assert.equal(complete(player,30),0); // lap 4 cools down
  assert.equal(complete(player,29),0); // lap 5 cools down
  assert.equal(complete(player,28),0); // lap 6 is eligible again
  assert.equal(complete(player,28),0); // ties must not trigger
  assert.equal(complete(player,27),1); // lap 8 is hot
  assert.equal(complete(player,26),0);
  assert.equal(complete(player,25),0);
  assert.equal(complete(player,24),0);
  assert.equal(complete(player,23),1);
  assert.equal(complete(player,22),0); // race finished
  assert.equal(player.hotLap.bestTime,22);
});

test('practice and qualifying have no boost; a pit restart preserves the scheduled hot lap',()=>{
  const track=makeTrack('black').track;
  const solo=new api.Zc();
  solo.lap=3;solo.completeHotLap(26);
  assert.equal(solo.hotLapBoostMph,0);
  const player=driver();
  complete(player,32);
  complete(player,31);
  const hot=player.hotLap;
  player.resetForRollingStart(track,'AT');
  player.lap=3; // the pit controller restores the actual lap on restart
  assert.equal(player.hotLap,hot);
  assert.equal(player.hotLapBoostMph,1);
});

test('the actual player physics add exactly one mph to fourth-gear straight-line pace',()=>{
  api.level(.65);
  const track=makeTrack('black').track;
  const sample=track.samples.reduce((best,current)=>Math.abs(current.curvature)<Math.abs(best.curvature)?current:best);
  track.sampleAt=()=>({...sample,curvature:0,bank:0});
  function speed(hot){
    const player=driver();
    player.resetForRollingStart(track,'AT');
    player.s=player.totalDistance=sample.s;
    player.lateral=0;player.gear=4;player.speed=91.5;
    if(hot)player.hotLap.boostLap=player.lap;
    const input={gasAmount:1,steerAxis:0,brakeAmount:0};
    for(let i=0;i<600;i++)player.update(1/60,input,track,false,0);
    return player.speed*2.23694;
  }
  assert(Math.abs(speed(true)-speed(false)-1)<.03);
});
