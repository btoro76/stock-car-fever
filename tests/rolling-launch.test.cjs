const assert=require('node:assert/strict');
const {test}=require('node:test');
const {api,makePack}=require('./race-fixture.cjs');
const {getDrivers,makeTrack,configureRacecraft}=require('./competition-runner.cjs');
const {placeGrid}=require('../game/season.js');
const {createPitStop}=require('../game/season-pit.js');
const {create}=require('../game/drafting.js');
const {beginLaunchFrame,planRival,resetRivalPlanning,racecraftPaceFor}=require('../game/ai-racecraft.js');

const DT=1/60,MPH=2.23694,noop=()=>{};
const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];

function setup(){
  api.level(.75);
  const {track}=makeTrack('black');
  configureRacecraft(track,getDrivers(),11,'integrated',undefined,'Hard',20261222,1);
  track.rivalPace=racecraftPaceFor(track,'Hard');track.tuning={draft:100,slingshot:100};
  const pack=makePack(track),player=new api.Zc();
  player.resetForRollingStart(track,'AT');pack.resetForRollingStart(track,.5);player.totalLaps=11;
  const grid=pack.cars.slice().sort((a,b)=>b.baseMaxSpeed-a.baseMaxSpeed).map(car=>car.id);
  grid.splice(19,0,39);placeGrid({player,track,aiPack:pack,syncPlayerVisual:noop},grid);
  for(const car of [player,...pack.cars]){
    const id=car===player?39:car.id;
    car.draftRun=create(.75,id,track.tuning,track);
    car.raceWear=api.raceWearProfile(20261222,id,.75,track.totalLength,11,id===39,id===39?null:track.aiDayProfiles[id]);
  }
  return {track,pack,player};
}

function accelerate(track,pack,player,seconds){
  const lane=player.lateral,position=pack.getPlayerRank(player);
  let contacts=0,walls=0;
  for(let i=0;i<seconds/DT;i++){
    const sample=track.sampleAt(player.s+Math.max(7,player.speed*.16));
    const demand=sample.curvature*.30*player.speed**2+Math.sin(sample.bank)*9.81;
    const steering=clamp(demand/16.72+(lane-player.lateral)*.28-player.lateralVel*.20,-1,1);
    const result=pack.update(DT,track,player,true);
    const event=player.update(DT,{gasAmount:1,brakeAmount:0,steerAxis:steering},track,false,result.draftFactor);
    if(result.playerCollisionIntensity>0)contacts++;
    if(event.wallHitIntensity>0)walls++;
  }
  return {position,contacts,walls,median:median(pack.cars.map(car=>car.speed))*MPH,player:player.speed*MPH};
}

test('Blackwater packed rolling green accelerates without delaying successive rows',()=>{
  const {track,pack,player}=setup();
  for(let i=0;i<192;i++){
    player.update(DT,{gasAmount:1,brakeAmount:0,steerAxis:0},track,true,0);
    pack.update(DT,track,player,false);
  }
  const result=accelerate(track,pack,player,2);
  assert.equal(result.walls,0);assert.equal(result.contacts,0);
  assert.equal(pack.getPlayerRank(player),result.position);
  // The shared power taper makes fourth-gear acceleration gradual. The
  // field should still accelerate hard and stay with the actual player.
  assert(result.median>180,`median ${result.median.toFixed(2)}mph`);
  assert(Math.abs(result.player-result.median)<2.5,`player ${result.player.toFixed(2)}mph, median ${result.median.toFixed(2)}mph`);
});

test('actual halfway pit controller resets coordinated acceleration at 70 mph',()=>{
  const {track,pack,player}=setup();
  const line=5*track.totalLength;
  for(const car of [player,...pack.cars]){
    car.totalDistance+=line;car.s=track.wrapS(car.totalDistance);
    car.speed=78;car.raceWear.wear=.25;car.aiLaunchAge=6;car.crash.vehicleDamage=0;
  }
  player.lap=6;
  let pick;
  const game={player,aiPack:pack,track,transmission:'AT',phase:'racing',timing:{},menus:{pitCall:{show(details,callback){pick=callback;}}},
    haptics:{stop:noop},particles:{reset:noop},hud:{showCallout:noop,setVisible:noop},audio:{playBeep:noop},
    raceResults:{start:noop},syncPlayerVisual:noop};
  const pit=createPitStop(game,{segment:5,laps:11},'Blackwater',String);
  pit.atLine();for(let i=0;i<100&&!pick;i++)pit.update(DT);
  assert.equal(typeof pick,'function');pick(true);
  while(game.phase==='countdown')pit.update(DT);
  assert(pack.cars.every(car=>car.aiLaunchAge===0));
  assert(Math.abs(player.speed*MPH-70)<.01);
  const result=accelerate(track,pack,player,3);
  assert.equal(result.walls,0);assert(result.contacts<=1);
  assert(result.median>130,`restart median ${result.median.toFixed(2)}mph`);
  assert(Math.abs(result.player-result.median)<8,`player ${result.player.toFixed(2)}mph, median ${result.median.toFixed(2)}mph`);
  assert(Math.abs(pack.getPlayerRank(player)-result.position)<=2);
});

test('launch prediction still brakes when the leading car is inside the immediate clearance envelope',()=>{
  const {track,pack,player}=setup();
  const [follower,lead,spare]=pack.cars;pack.cars=[follower,lead,spare];
  Object.assign(follower,{s:100,totalDistance:100,lateral:0,speed:46});
  Object.assign(lead,{s:107,totalDistance:107,lateral:0,speed:40});
  Object.assign(spare,{s:300,totalDistance:300,lateral:6,speed:45});
  for(const car of pack.cars)resetRivalPlanning(car);
  player.finished=true;
  beginLaunchFrame(pack,player,track,DT,()=>11);
  const decision=planRival(pack,follower,player,track,DT,track.roadHalfWidth-2,80,90,95);
  assert(decision.speed<=lead.speed+1,`unsafe close-follow launch speed: ${decision.speed}`);
  assert(decision.speed<follower.speed);
});
