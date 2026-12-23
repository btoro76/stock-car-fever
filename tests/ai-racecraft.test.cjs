const assert=require('node:assert/strict');
const {test}=require('node:test');
const {api,makePack}=require('./race-fixture.cjs');
const {getDrivers,makeTrack,configureRacecraft}=require('./competition-runner.cjs');
const {driverTraits,raceDayTraits,neutralDriverTraits}=require('../game/ai-driver-profiles.js');
const {create}=require('../game/drafting.js');
const {planRival,resetRivalPlanning,racecraftSettings,driverPaceMultiplier,racecraftPaceFor,rivalCornerPace}=require('../game/ai-racecraft.js');
const {schedule}=require('../game/season.js');

test('each venue keeps ordered difficulty pace and supports geometry-limited corner speed',()=>{
  const drivers=getDrivers();
  for(const venue of new Set(schedule.map(event=>event.track))){
    const {track,laps}=makeTrack(venue);
    configureRacecraft(track,drivers,laps,'integrated',undefined,'Normal',123);
    const easy=racecraftPaceFor(track,'Easy'),normal=racecraftPaceFor(track,'Normal'),hard=racecraftPaceFor(track,'Hard');
    assert(easy<normal&&normal<hard,venue);
    const fallback=Object.assign(Object.create(track),{samples:null,sampleAt:s=>track.sampleAt(s)});
    const car={baseMaxSpeed:85,lateral:2,speed:80};
    const profile=track.aiDayProfiles[0];
    for(let s=0;s<track.totalLength;s+=track.totalLength/40){
      car.s=s;
      const limit=rivalCornerPace(track,car,profile,85,.65);
      assert.equal(limit,rivalCornerPace(fallback,car,profile,85,.65),venue);
      assert(limit>0&&limit<=85,venue);
    }
  }
});

test('Parkway AI respects the physical final bend without slowing the straight',()=>{
  const {track}=makeTrack('parkway');
  configureRacecraft(track,getDrivers(),4,'integrated',undefined,'Normal',20261222,1);
  const car={baseMaxSpeed:85,lateral:0,speed:85,s:100};
  const profile=track.aiDayProfiles[0],ceiling=315/3.6;
  assert.equal(rivalCornerPace(track,car,profile,ceiling,.65),ceiling);
  car.s=1415;
  const turnSpeed=rivalCornerPace(track,car,profile,ceiling,.65)*2.23694;
  assert(turnSpeed>=165&&turnSpeed<183,`final bend AI speed ${turnSpeed.toFixed(2)}mph`);
});

test('Parkway race-day profiles preserve driver identity and field pace',()=>{
  const permanent=driverTraits(getDrivers());
  assert.equal(raceDayTraits(permanent,null),permanent);
  const seeds=[20261218,123456,470317,836491,190733];
  const events=seeds.map(seed=>raceDayTraits(permanent,seed));
  for(const [index,event] of events.entries()){
    assert.deepEqual(event,raceDayTraits(permanent,seeds[index]));
    assert.deepEqual(event[39],permanent[39]);
    const opponents=event.slice(0,39);
    assert(Math.abs(opponents.reduce((sum,driver)=>sum+driver.paceForm,0)/39-1)<1e-12);
    for(const [id,driver] of opponents.entries()){
      assert.equal(driver.number,permanent[id].number);
      assert.equal(driver.rivalId,permanent[id].rivalId);
      assert.equal(driver.qualifyingBias,permanent[id].qualifyingBias);
      assert.equal(driver.racePhaseBias,permanent[id].racePhaseBias);
      assert(driver.paceForm>=.97&&driver.paceForm<=1.03);
    }
  }
  assert(permanent.slice(0,39).every((_,id)=>new Set(events.map(event=>event[id].paceForm)).size===seeds.length));
});

test('permanent qualifying and race-phase preferences have distinct pace effects',()=>{
  const qualifyingSpecialist={paceForm:1.01,qualifyingBias:1,racePhaseBias:-1};
  const raceSpecialist={paceForm:1.01,qualifyingBias:-1,racePhaseBias:1};
  assert(driverPaceMultiplier(qualifyingSpecialist,true,.5)>driverPaceMultiplier(raceSpecialist,true,.5));
  assert(driverPaceMultiplier(qualifyingSpecialist,false,.1)>driverPaceMultiplier(qualifyingSpecialist,false,.9));
  assert(driverPaceMultiplier(raceSpecialist,false,.9)>driverPaceMultiplier(raceSpecialist,false,.1));
});

test('driver tire conservation governs wear consistently across race seeds',()=>{
  const rested={tireCare:.8,consistency:.75};
  const hardOnTires={tireCare:.2,consistency:.25};
  const wear=(profile,seed)=>api.raceWearProfile(seed,1,.65,1000,8,false,profile);
  const conserved=wear(rested,123);
  const aggressive=wear(hardOnTires,123);
  assert.deepEqual(conserved,wear(rested,456));
  assert(conserved.durability<aggressive.durability);
  assert(conserved.fadeStart>aggressive.fadeStart);
  assert(conserved.fade<aggressive.fade);
});

test('late aggression starts at 80 percent and only applies through 20th place',()=>{
  const car={id:0,s:100,totalDistance:7999,speed:80,lateral:0,crash:{height:0}};
  const rivals=Array.from({length:18},(_,index)=>({
    id:index+1,s:500,totalDistance:8100,speed:80,lateral:0,crash:{height:0}
  }));
  const pack={cars:[car,...rivals],lateralSpeed:new Float64Array(39),tow:new Float64Array(39)};
  const track={totalLength:1000,aiRaceLaps:10,sampleAt(){return {curvature:0}}};
  const player={totalDistance:8100,s:500,speed:80,lateral:10,lateralVel:0};
  resetRivalPlanning(car);
  // Hold an already established plan to isolate the late-race pace modifier.
  car.aiPlanCount=1;
  car.aiClock=100;
  car.aiSpeed=120;
  const step=()=>planRival(pack,car,player,track,1/60,10,80);
  step();
  assert.equal(car.aiLateAggression,0);
  car.totalDistance=8000;
  const eligible=step();
  assert.equal(car.aiLatePosition,20);
  assert(car.aiLateAggression>0);
  const moderate=car.aiLateAggression;
  track.aiProfiles=[{...neutralDriverTraits,lateRace:.9}];
  const assertive=step();
  assert(car.aiLateAggression>moderate);
  assert(assertive.speed>eligible.speed);
  track.aiProfiles=[{...neutralDriverTraits,lateRace:.2}];
  step();
  assert.equal(car.aiLateAggression,0);
  delete track.aiProfiles;
  pack.cars.push({id:19,s:500,totalDistance:8100,speed:80,lateral:0,crash:{height:0}});
  step();
  assert.equal(car.aiLatePosition,21);
  assert.equal(car.aiLateAggression,0);
  pack.cars.length=1;
  car.raceWear={};
  pack.aiFinishedCount=20;
  player.finished=true;
  step();
  assert.equal(car.aiLatePosition,21);
  assert.equal(car.aiLateAggression,0);
  car.totalDistance=10000;
  step();
  assert.equal(car.aiLateAggression,0);
});

test('Parkway production AI plans races with roster traits and resets between starts',()=>{
  api.level(.65);
  const drivers=getDrivers(),profiles=driverTraits(drivers);
  assert.equal(profiles.length,40);
  for(const driver of drivers){
    const profile=profiles[driver.id];
    assert.equal(profile.number,Number(driver.number));
    assert.equal(profiles[profile.rivalId].rivalId,driver.id);
  }
  const {track,laps}=makeTrack('parkway');
  configureRacecraft(track,drivers,laps,'integrated');
  track.rivalPace=1;track.tuning={draft:100,slingshot:100};
  const pack=makePack(track),player=new api.Zc();
  player.resetForRollingStart(track,'AT');
  player.totalLaps=laps;
  for(const car of pack.cars)car.draftRun=create(.65,car.id,track.tuning);
  player.draftRun=create(.65,39,track.tuning);
  for(let i=0;i<192;i++){
    pack.update(1/60,track,player,false);
    player.update(1/60,{gasAmount:1,steerAxis:0},track,true,0);
  }
  for(let i=0;i<360;i++){
    const event=pack.update(1/60,track,player,true);
    player.update(1/60,{gasAmount:1,steerAxis:0},track,false,event.draftFactor);
  }
  assert(pack.cars.every(car=>Number.isFinite(car.speed)&&Number.isFinite(car.lateral)&&car.aiPlanCount>0));
  assert(pack.cars.some(car=>car.aiIntentChanges>0));
  assert(new Set(pack.cars.map(car=>car.aiIntent)).size>1);
  pack.resetForRollingStart(track,.5);
  assert(pack.cars.every(car=>car.aiPlanCount===0&&car.aiIntent==='race'));
  const {track:other}=makeTrack('black');
  configureRacecraft(other,drivers,4,'integrated');
  assert.equal(other.aiRacecraft,true);
});

test('charged AI slingshot can release during a safe near-speed lane exit',()=>{
  const gauge=create(.65,0);
  const car={id:0,s:100,totalDistance:100,speed:80,lateral:2.6,crash:{height:0},draftRun:gauge};
  const leader={id:1,s:112,totalDistance:112,speed:80,lateral:0,crash:{height:0}};
  const pack={cars:[car,leader],lateralSpeed:new Float64Array(39),tow:new Float64Array(39)};
  const track={totalLength:1000,aiRaceLaps:8,sampleAt(){return {curvature:0}}};
  resetRivalPlanning(car);
  Object.assign(car,{aiLane:4,aiSpeed:79.8,aiIntent:'pass',aiTarget:1,aiClock:1});
  Object.assign(gauge,{charge:1,origin:0,target:1,grace:.9});
  const decision=planRival(pack,car,null,track,1/60,11,79.8);
  assert(decision.speed<car.speed,'Exercise the near-speed throttle path');
  assert(gauge.remaining>0,'A safe charged pull-out must activate its slingshot');
});

test('a completed pass holds its safe route until the previous opponent clears',()=>{
  const car={id:0,s:100,totalDistance:100,speed:83,lateral:4,crash:{height:0}};
  const opponent={id:1,s:97,totalDistance:97,speed:82,lateral:0,crash:{height:0}};
  const pack={cars:[car,opponent],lateralSpeed:new Float64Array(39),tow:new Float64Array(39)};
  const track={totalLength:1000,aiRaceLaps:8,aiSettings:{...racecraftSettings,postPassCommitment:.65},sampleAt(){return {curvature:0}}};
  resetRivalPlanning(car);
  Object.assign(car,{aiLane:4,aiSpeed:83,aiIntent:'pass',aiTarget:1,aiPassTarget:1,aiPassAge:1});
  const held=planRival(pack,car,null,track,1/60,11,83);
  assert.equal(car.aiClearTarget,1);
  assert.equal(car.aiIntent,'clear');
  assert.equal(car.aiCompletedPasses,1);
  assert(Math.abs(held.lane-4)<.65);
  opponent.s=90;
  opponent.totalDistance=90;
  car.aiClearHold=0;
  car.aiClock=0;
  planRival(pack,car,null,track,1/60,11,83);
  assert.equal(car.aiClearTarget,-1);
});

test('a recently passed car waits for a new opportunity without suppressing the safe racing line',()=>{
  const car={id:0,s:100,totalDistance:100,speed:81,lateral:4,crash:{height:0}};
  const opponent={id:1,s:103,totalDistance:103,speed:82,lateral:0,crash:{height:0}};
  const pack={cars:[car,opponent],lateralSpeed:new Float64Array(39),tow:new Float64Array(39)};
  const track={totalLength:1000,aiRaceLaps:8,aiSettings:{...racecraftSettings,postPassCommitment:.65},sampleAt(){return {curvature:0}}};
  resetRivalPlanning(car);
  Object.assign(car,{aiIncomingTarget:1,aiIncomingAge:1,aiLane:4});
  const decision=planRival(pack,car,null,track,1/60,11,83);
  assert.equal(car.aiRepassTarget,1);
  assert(car.aiRepassHold>0);
  assert(Number.isFinite(decision.speed)&&Number.isFinite(decision.lane));
});

function rivalryEncounter({gap,offset,otherSpeed,pace,rival=false,lapped=false}){
  const car={id:0,s:100,totalDistance:4100,speed:80,lateral:0,crash:{height:0}};
  const other={id:1,s:100+gap,totalDistance:4100+gap+(lapped?1000:0),
    speed:otherSpeed,lateral:offset,crash:{height:0}};
  const pack={cars:[car,other],lateralSpeed:new Float64Array(39),tow:new Float64Array(39)};
  const track={totalLength:1000,aiRaceLaps:8,aiSettings:racecraftSettings,
    aiProfiles:[{...neutralDriverTraits,rivalId:rival?1:-1},neutralDriverTraits],sampleAt(){return {curvature:0}}};
  resetRivalPlanning(car);
  const decision=planRival(pack,car,null,track,1/60,11,pace);
  return {car,other,pack,track,decision};
}

test('a direct rivalry can favour a safe pass without targeting lapped rivals',()=>{
  const scenario={gap:7,offset:0,otherSpeed:79.5,pace:82.5};
  const ordinary=rivalryEncounter(scenario);
  const rivalry=rivalryEncounter({...scenario,rival:true});
  const lapped=rivalryEncounter({...scenario,rival:true,lapped:true});
  assert.equal(ordinary.car.aiIntent,'follow');
  assert.equal(rivalry.car.aiIntent,'pass');
  assert.equal(rivalry.car.aiTarget,1);
  assert(Math.abs(rivalry.decision.lane)>=3.1);
  assert.deepEqual(lapped.decision,ordinary.decision);
  assert.equal(lapped.car.aiIntent,ordinary.car.aiIntent);
});

test('a same-lap approaching rival can prompt a single safe defensive line',()=>{
  const scenario={gap:-11,offset:1.5,otherSpeed:81.5,pace:81};
  const ordinary=rivalryEncounter(scenario);
  const rivalry=rivalryEncounter({...scenario,rival:true});
  const lapped=rivalryEncounter({...scenario,rival:true,lapped:true});
  assert.equal(ordinary.car.aiIntent,'race');
  assert.equal(rivalry.car.aiIntent,'defend');
  assert.equal(rivalry.car.aiTarget,1);
  assert(rivalry.car.aiDefendCooldown>0);
  assert.deepEqual(lapped.decision,ordinary.decision);
  const savedLane=rivalry.car.aiLane;
  rivalry.car.aiClock=0;
  // A challenger changing lanes must not trigger a second blocking move
  // while the driver is committed to their current defensive groove.
  rivalry.other.lateral=2.5;
  planRival(rivalry.pack,rivalry.car,null,rivalry.track,1/60,11,81);
  assert.equal(rivalry.car.aiLane,savedLane);
  const alongside=rivalryEncounter({...scenario,gap:-5,rival:true});
  assert.notEqual(alongside.car.aiIntent,'defend');
});

test('ordinary difficulty also protects the clearance of a finished pass',()=>{
  const car={id:0,s:100,totalDistance:100,speed:83,lateral:4,crash:{height:0}};
  const opponent={id:1,s:97,totalDistance:97,speed:82,lateral:0,crash:{height:0}};
  const pack={cars:[car,opponent],lateralSpeed:new Float64Array(39),tow:new Float64Array(39)};
  const track={totalLength:1000,aiRaceLaps:8,aiSettings:racecraftSettings,sampleAt(){return {curvature:0}}};
  resetRivalPlanning(car);
  Object.assign(car,{aiLane:4,aiSpeed:83,aiIntent:'pass',aiTarget:1,aiPassTarget:1,aiPassAge:1});
  planRival(pack,car,null,track,1/60,11,83);
  assert.equal(car.aiClearTarget,1);
  assert.equal(car.aiCompletedPasses,1);
});
