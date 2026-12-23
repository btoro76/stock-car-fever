const assert=require('node:assert/strict');
const {test}=require('node:test');
const {api,makePack}=require('./race-fixture.cjs');
const {makeTrack,getDrivers,configureRacecraft}=require('./competition-runner.cjs');
const {create,scan,bonus,reset}=require('../game/drafting.js');
const {resetRivalPlanning,planRival}=require('../game/ai-racecraft.js');

const DT=1/60;

test('a continuous superspeedway train has a genuine advantage over an isolated tandem',()=>{
  const length=1000,lead={id:0,s:5,lateral:0,speed:85};
  const trailing=[{id:1,s:994,lateral:0,speed:85},
    {id:2,s:983,lateral:0,speed:85},{id:3,s:972,lateral:0,speed:85}];
  const gauge=create(.65,0);
  scan(gauge,lead,trailing.slice(0,1),null,length,true);
  const tandem=bonus(gauge,0);
  assert(tandem*2.23694>.45&&tandem*2.23694<.55,'the tandem still benefits both cars');
  scan(gauge,lead,trailing.slice(0,2),null,length,true);
  const three=bonus(gauge,0);
  scan(gauge,lead,trailing,null,length,true);
  const four=bonus(gauge,0);
  assert(tandem<three&&three<four);
  assert(four<=gauge.tow);
  assert.equal(gauge.charge,0);
  trailing[1].lateral=trailing[2].lateral=6;
  scan(gauge,lead,trailing,null,length,true);
  assert.equal(bonus(gauge,0),tandem,'a disconnected car or parallel line adds no train credit');
  trailing[1].lateral=trailing[2].lateral=0;
  scan(gauge,lead,trailing,null,length,false);
  assert(Math.abs(bonus(gauge,0)*2.23694-1.47)<1e-8,'normal track reciprocal tow scales with the reduced drafting bonus');
  scan(gauge,lead,trailing,null,length,true);
  reset(gauge);
  assert.equal(bonus(gauge,0),0,'contact clears the additional draft supply');
});

function controlledLine({venue='black',slower=false,settings={draft:100,slingshot:100},rear=false,train=false,seconds=8}={}){
  api.level(.65);
  const {track}=makeTrack(venue);
  configureRacecraft(track,getDrivers(),8,'integrated',undefined,'Normal',123456,1);
  track.rivalPace=1;track.tuning=settings;
  const pack=makePack(track),car=pack.cars[0],other=pack.cars[1],front=pack.cars[2];
  const place=(target,s,lateral)=>{
    Object.assign(target,{s,totalDistance:s,speed:85,lateral,targetLateral:lateral,draftRun:create(.65,target.id,settings)});
    pack.lateralSpeed[target.id]=0;
    resetRivalPlanning(target);
  };
  place(car,200,3.65);place(other,rear?track.totalLength*.7:211,rear?-9:3.65);
  if(train)place(front,222,3.65);
  pack.cars=train?[car,other,front]:[car,other];
  const player={finished:!rear,s:0,totalDistance:0,lateral:rear?3.65:100,speed:85,lateralVel:0,transmission:'AT',crash:{height:0}};
  let maxBeforeCharge=0,everCharged=false,everBoosted=false,movement=0,last=car.lateral;
  for(let step=0;step<seconds/DT;step++){
    if(rear){
      Object.assign(player,{s:track.wrapS(car.s-11),totalDistance:car.totalDistance-11,speed:car.speed});
    }else{
      // Keep an equal or slower leader in front to isolate the following
      // decision from its own intent. All motion of the tested AI is actual
      // production driveRival and advance physics.
      Object.assign(other,{s:track.wrapS(car.s+11),totalDistance:car.totalDistance+11,lateral:3.65,speed:slower?car.speed-3:car.speed});
      pack.lateralSpeed[other.id]=0;
      if(train)Object.assign(front,{s:track.wrapS(car.s+22),totalDistance:car.totalDistance+22,lateral:3.65,speed:car.speed});
    }
    pack.driveRival(DT,car,player,car.id,track,track.roadHalfWidth-2);
    pack.advance(car,track,DT,true);
    movement+=Math.abs(car.lateral-last);last=car.lateral;
    everCharged||=car.draftRun.charge===1;
    everBoosted||=car.draftRun.remaining>0;
    if(!everCharged)maxBeforeCharge=Math.max(maxBeforeCharge,Math.abs(car.lateral-3.65));
    assert(Number.isFinite(car.lateral)&&Number.isFinite(car.speed));
  }
  return {car,movement,maxBeforeCharge,everCharged,everBoosted};
}

test('Blackwater leader holds its actual groove through a lap with a rear drafting partner',()=>{
  const result=controlledLine({rear:true,seconds:40});
  assert(result.movement<.05);
  assert(result.car.draftRun.rearStrength>.9);
});

test('Blackwater equal-speed follower builds its charge and passes with one deliberate slingshot',()=>{
  const result=controlledLine({seconds:10});
  assert(result.everCharged);
  assert(result.maxBeforeCharge<.3,'The follower must stay in the wake until fully charged');
  assert(result.everBoosted,'The clear passing route releases the boost');
  assert(result.movement>3&&result.movement<5,'One committed adjacent lane move, rather than weaving');
});

test('pack drivers can hold an already charged three-car draft while the line is moving well',()=>{
  for(const venue of ['black','hot-beach','hot-pines']){
    const result=controlledLine({venue,train:true,seconds:8});
    assert(result.everCharged,venue);
    assert(!result.everBoosted,`${venue} abandoned a productive line for an immediate slingshot`);
    assert(result.movement<.3,venue);
  }
});

test('Blackwater follower stays in a working draft with slingshot disabled',()=>{
  const result=controlledLine({settings:{draft:100,slingshot:0},seconds:12});
  assert(result.movement<.05);
  assert(result.car.draftRun.strength>.9);
  assert(!result.everBoosted);
});

test('Blackwater slower traffic is passed without needing a charged slingshot',()=>{
  const result=controlledLine({slower:true,seconds:8});
  assert(result.movement>3&&result.movement<5);
  assert(Math.abs(result.car.lateral-3.65)>=3);
});

test('Blackwater planner initializes its first green lane from the actual rolling grid and honors speed limits',()=>{
  const car={id:0,s:100,totalDistance:100,lateral:-3.65,speed:85,crash:{height:0},raceWear:{wear:0}};
  resetRivalPlanning(car);
  car.aiLane=undefined;car.aiSpeed=undefined;
  const pack={cars:[car],tow:new Float64Array(39),lateralSpeed:new Float64Array(39)};
  const track={id:'black',totalLength:1000,aiRaceLaps:8,sampleAt(){return {curvature:0}}};
  const player={finished:true,s:0,totalDistance:0,lateral:100,speed:0};
  const decision=planRival(pack,car,player,track,DT,15,120,90,95);
  assert.equal(decision.lane,-3.65);
  assert(decision.speed<=90);
});

for(const venue of ['hot-beach','hot-pines']){
  test(`${venue} leading car holds the working draft line`,()=>{
    const result=controlledLine({venue,rear:true,seconds:20});
    assert(result.movement<.05);
    assert(result.car.draftRun.rearStrength>.9);
  });

  test(`${venue} follower holds the draft and deliberately releases a charged pass`,()=>{
    const result=controlledLine({venue,seconds:10});
    assert(result.everCharged);
    assert(result.maxBeforeCharge<.3);
    assert(result.everBoosted);
    assert(result.movement>3&&result.movement<5);
  });

  test(`${venue} follower keeps a working draft when slingshots are disabled`,()=>{
    const result=controlledLine({venue,settings:{draft:100,slingshot:0},seconds:12});
    assert(result.movement<.05);
    assert(result.car.draftRun.strength>.9);
    assert(!result.everBoosted);
  });
}

test('All integrated venues seed actual green flag lane and speed before their first plan',()=>{
  const {schedule}=require('../game/season.js');
  for(const venue of new Set(schedule.map(round=>round.track))){
    const {track}=makeTrack(venue);
    configureRacecraft(track,getDrivers(),4,'integrated',undefined,'Normal',123456,1);
    const pack=makePack(track),car=pack.cars[0];
    resetRivalPlanning(car);
    car.lateral=car.targetLateral=-3.65;
    car.speed=71;
    car.aiLane=9;car.aiSpeed=30;
    // Observe the seeded state on a step before the periodic planner is due.
    car.aiClock=1;
    pack.cars=[car];car.raceWear={wear:0};
    const player={finished:true,s:0,totalDistance:0,lateral:100,speed:0};
    planRival(pack,car,player,track,DT,track.roadHalfWidth-2,90,90,95);
    assert.equal(car.aiLane,-3.65,venue);
    assert.equal(car.aiSpeed,71,venue);
  }
});
