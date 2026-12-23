const {test}=require('node:test');
const assert=require('node:assert/strict');
const {api,makePack}=require('./race-fixture.cjs');
const {makeTrack,getDrivers,configureRacecraft}=require('./competition-runner.cjs');
const {schedule}=require('../game/season.js');
const {packRacingVenue,planRival,resetRivalPlanning}=require('../game/ai-racecraft.js');
const draft=require('../game/drafting.js');

const MPH=2.23694, level=.65, dt=1/120;
const venues=[...new Set(schedule.map(event=>event.track))];
const near=(value,expected,tolerance=.04)=>assert(Math.abs(value-expected)<=tolerance,`${value} vs ${expected}`);

function straightSpeed(venue,{damage=0,wear=0,gap=null,offset=0,overheated=false}={}){
  api.level(level);
  const {track}=makeTrack(venue);
  const sample=track.sampleAt(100);
  track.sampleAt=()=>({...sample,bank:0,curvature:0});
  const car=new api.Zc();
  car.resetForRollingStart(track,'AT');car.gear=4;car.speed=car.gearLimit;
  car.crash.vehicleDamage=damage;car.raceWear={wear,strength:0};
  car.lateral=0;car.draftRun=draft.create(level,39,{},track);
  if(overheated)Object.assign(car.draftRun,{temperatureF:260,overheated:true});
  const other={id:0,lateral:offset,speed:car.speed,crash:{flying:false}};
  // Tapered acceleration approaches the aerodynamic equilibrium gradually.
  // Ten seconds is long enough to measure top speed without hitting the
  // 18-second sustained-draft heat threshold or cooling a hot test car.
  for(let i=0;i<1200;i++){
    other.s=track.wrapS(car.s+(gap??200));
    draft.scan(car.draftRun,car,gap===null?[]:[other],null,track.totalLength,packRacingVenue(track));
    car.update(dt,{gasAmount:1,brakeAmount:0,steerAxis:0},track,false,car.draftRun.strength);
  }
  return {speed:car.speed*MPH,wear:car.raceWear,charge:car.draftRun.charge,
    quality:car.controlledDriftQuality,bonus:car.controlledDriftBonusMph,temperatureF:car.draftRun.temperatureF,overheated:car.draftRun.overheated};
}

test('all 14 circuits: the existing draft, reciprocal tow and damage affect actual engine speed',()=>{
  for(const venue of venues){
    const clean=straightSpeed(venue).speed;
    const tow=draft.create(level,39,{},venue).tow*MPH;
    near(straightSpeed(venue,{gap:11}).speed-clean,tow);
    const leader=straightSpeed(venue,{gap:-11});
    const rearFactor=packRacingVenue({id:venue}) ? .12 : .35;
    near(leader.speed-clean,tow*rearFactor);assert.equal(leader.charge,0);
    near(straightSpeed(venue,{gap:-11,offset:3.65}).speed,clean);
    near(straightSpeed(venue,{damage:10}).speed,clean*.99);
    near(straightSpeed(venue,{damage:20}).speed,clean*.98);
    near(straightSpeed(venue,{wear:.49}).speed,clean);
    const hot=straightSpeed(venue,{overheated:true});
    assert(hot.overheated);
    near(hot.speed,clean-5);
    near(straightSpeed(venue,{gap:11,overheated:true}).speed,clean+tow-5);
    const failure=straightSpeed(venue,{wear:.51,damage:30});
    assert.equal(failure.wear.tireFailed,true);
    near(failure.speed,clean*.97*.88,.09);
    assert.equal(failure.quality,0);assert.equal(failure.bonus,0);
    console.log(`${venue}: ${clean.toFixed(2)} clean, ${leader.speed.toFixed(2)} leader, ${failure.speed.toFixed(2)} failed tire`);
  }
});

test('linked draft cannot stack past the existing follower ceiling or charge from the rear',()=>{
  const car={id:0,s:5,lateral:0,speed:80};
  const ahead={id:1,s:16,lateral:0,speed:80},behind={id:2,s:994,lateral:0,speed:80};
  const run=draft.create(level,0);
  draft.scan(run,car,[car,behind],null,1000);
  assert.equal(run.strength,0);assert.equal(run.rearStrength,1);
  near(draft.bonus(run,0)*MPH,run.tow*.35*MPH);
  draft.scan(run,car,[car,ahead,behind],null,1000);
  near(draft.bonus(run,1)*MPH,run.tow*MPH);
  run.remaining=1;near(draft.bonus(run,1)*MPH,run.boost*MPH);
});

test('top-gear acceleration steadily tapers toward the actual mechanical speed ceiling',()=>{
  api.level(.75);
  const {track}=makeTrack('hot-motor'),sample=track.sampleAt(100);
  track.sampleAt=()=>({...sample,bank:0,curvature:0});
  const acceleration=fraction=>{
    const car=new api.Zc();car.resetForRollingStart(track,'AT');car.gear=4;
    car.speed=car.gearLimit*fraction;car.lateral=0;
    const before=car.speed;
    car.update(dt,{gasAmount:1,brakeAmount:0,steerAxis:0},track,false,0);
    return (car.speed-before)*MPH/dt;
  };
  const at50=acceleration(.50),at90=acceleration(.90),at95=acceleration(.95),at99=acceleration(.99);
  assert(at50>24,`lower-gear response ${at50}`);
  assert(at90>6&&at90<11,`90% acceleration ${at90}`);
  assert(at95>2&&at95<at90*.65,`95% acceleration ${at95}`);
  assert(at99>0&&at99<at95*.35,`99% acceleration ${at99}`);
});

test('a charge releases from its earned tow and ramps to the existing slingshot ceiling',()=>{
  const car={id:0,s:100,lateral:2.7,speed:85};
  const run=draft.create(.75,0);
  Object.assign(run,{charge:1,target:1,lead:1,gap:11,origin:0,offset:2.7,boostStart:run.tow});
  draft.advance(run,car,dt,1,0);
  near(run.remaining,run.duration);
  near(draft.bonus(run,0),run.tow);
  for(let i=0;i<15;i++)draft.advance(run,car,dt,1,0);
  near(draft.bonus(run,0),(run.tow+run.boost)/2,.02);
  for(let i=0;i<15;i++)draft.advance(run,car,dt,1,0);
  near(draft.bonus(run,0),run.boost,.01);
});

test('actual major wall contact activates bounded recovery, light rubbing does not',()=>{
  api.level(.75);
  const {track}=makeTrack('hot-motor'),sample=track.sampleAt(100);
  track.sampleAt=()=>({...sample,bank:0,curvature:0});
  const impact=lateralSpeed=>{
    const car=new api.Zc();car.resetForRollingStart(track,'AT');car.gear=4;
    car.speed=car.gearLimit;car.lateral=track.wallOffset-1.14-.02;car.lateralVel=lateralSpeed;
    const event=car.update(dt,{gasAmount:1,brakeAmount:0,steerAxis:1},track,false,0);
    assert(event.wallHitIntensity>0);
    return car;
  };
  const light=impact(5),major=impact(15);
  assert.equal(light.engineRecovery,0);
  assert(major.engineRecovery>4);
  for(let i=0;i<5/dt;i++){
    const steer=Math.max(-1,Math.min(1,-major.lateral*.28-major.lateralVel*.20));
    major.update(dt,{gasAmount:1,brakeAmount:0,steerAxis:steer},track,false,0);
    assert(major.speed<=major.gearLimit+1e-6||major.gear!==4);
  }
  assert.equal(major.engineRecovery,0);
  assert(major.speed*MPH>190,`major impact recovery ${major.speed*MPH}`);
  const wreck=impact(23);
  assert(wreck.crash.flying);assert.equal(wreck.crash.vehicleDamage,10);
  for(let i=0;i<240&&wreck.crash.flying;i++)wreck.update(dt,{gasAmount:1,brakeAmount:0,steerAxis:0},track,false,0);
  assert(!wreck.crash.flying);assert(wreck.engineRecovery>5.9);
  for(let i=0;i<7/dt;i++){
    const steer=Math.max(-1,Math.min(1,-wreck.lateral*.28-wreck.lateralVel*.20));
    wreck.update(dt,{gasAmount:1,brakeAmount:0,steerAxis:steer},track,false,0);
    if(wreck.gear===4)assert(wreck.speed<=wreck.gearLimit*.99+1e-6);
  }
  assert.equal(wreck.engineRecovery,0);
  assert.equal(wreck.crash.vehicleDamage,10);
});

test('a long close draft overheats even with feathered throttle, and clean air cools with hysteresis',()=>{
  const car={id:0,s:0,lateral:0,speed:85},lead={id:1,s:11,lateral:0,speed:85};
  const run=draft.create(level,0),field=[car,lead];
  const tick=(steps,throttle=.3,brake=0)=>{
    for(let i=0;i<steps;i++){
      draft.scan(run,car,field,null,1000);
      draft.advance(run,car,dt,throttle,brake);
    }
  };
  tick(12/dt);assert(run.temperatureF>220&&run.temperatureF<240);
  assert(!run.overheated);
  tick(12/dt);assert(run.overheated);near(draft.speedPenalty(run)*MPH,5);
  const hot=run.temperatureF;
  draft.reset(run);assert.equal(run.temperatureF,hot);assert(run.overheated);
  tick(1/dt,.1,.1);assert(run.overheated&&run.temperatureF>=hot);
  run.remaining=1;
  draft.scan(run,car,field,null,1000);assert.equal(run.coolingBlock,1);
  car.lateral=4;
  draft.scan(run,car,field,null,1000);assert.equal(run.coolingBlock,0);
  while(run.temperatureF>221)tick(1);
  assert(run.overheated,'Penalty persists below the overheating threshold until recovery');
  tick(1/dt);assert(!run.overheated);assert.equal(draft.speedPenalty(run),0);
  draft.coolForPit(run);assert.equal(run.temperatureF,200);
});

test('radiator heat is independent of boost and draft charge options',()=>{
  const car={id:0,s:0,lateral:0,speed:85},lead={id:1,s:11,lateral:0,speed:85};
  for(const settings of [{draft:100,slingshot:0},{draft:0,slingshot:0}]){
    const run=draft.create(level,0,settings);
    for(let i=0;i<24/dt;i++){
      draft.scan(run,car,[car,lead],null,1000);
      draft.advance(run,car,dt,.3,0);
    }
    assert.equal(run.charge,0);
    assert(run.overheated);
  }
});

test('integrated AI gets exactly the same five MPH clean-air penalty on flat road',()=>{
  const drivers=getDrivers();
  function rivalSpeed(venue,hot){
    api.level(level);
    const {track}=makeTrack(venue),sample=track.sampleAt(100);
    track.sampleAt=()=>({...sample,bank:0,curvature:0});track.samples=null;
    configureRacecraft(track,drivers,6,'integrated',undefined,'Normal',123456,1);
    track.rivalPace=1;
    const pack=makePack(track),car=pack.cars[0];
    Object.assign(car,{s:100,totalDistance:100,speed:85,lateral:0,raceWear:{wear:0,strength:0},draftRun:draft.create(level,car.id)});
    if(hot)Object.assign(car.draftRun,{temperatureF:260,overheated:true});
    pack.cars=[car];
    const player={finished:true,lateral:100,s:0,totalDistance:0,speed:0,lateralVel:0,transmission:'AT',crash:{height:0}};
    for(let i=0;i<1200;i++){
      pack.driveRival(dt,car,player,car.id,track,track.roadHalfWidth-2);
      pack.advance(car,track,dt,true);
    }
    assert.equal(car.draftRun.overheated,hot);
    return car.speed*MPH;
  }
  for(const venue of ['black','parkway','hot-pines'])near(rivalSpeed(venue,false)-rivalSpeed(venue,true),5,.1);
});

test('overheated AI chooses an unobstructed adjacent lane when available on oval and regular circuits',()=>{
  for(const venue of ['black','parkway']){
    const car={id:0,s:100,totalDistance:100,lateral:0,speed:85,crash:{height:0},draftRun:draft.create(.75)};
    const lead={id:1,s:111,totalDistance:111,lateral:0,speed:85,crash:{height:0}};
    const pack={cars:[car,lead],tow:new Float64Array(39),lateralSpeed:new Float64Array(39)};
    const track={id:venue,totalLength:1000,aiRaceLaps:6,sampleAt(){return {curvature:0,bank:0}}};
    resetRivalPlanning(car);
    Object.assign(car.draftRun,{temperatureF:245,overheated:true});
    const decision=planRival(pack,car,null,track,1/60,15,90,90,100);
    assert(Math.abs(decision.lane)>=3.4);
  }
});

test('failure requires more than 50% wear AND at least 25% damage, persists until a new tire',()=>{
  const car={raceWear:{wear:.5},crash:{vehicleDamage:30}};
  assert.equal(api.tireFailure(car),false);
  car.raceWear.wear=.51;car.crash.vehicleDamage=24;
  assert.equal(api.tireFailure(car),false);
  car.crash.vehicleDamage=25;assert.equal(api.tireFailure(car),true);
  assert.equal(api.tireFailure(car),false);
  assert(api.raceGrip(car.raceWear)<.75);assert.equal(api.raceSpeed(car.raceWear),.88);
  car.raceWear={wear:0};assert.equal(api.tireFailure(car),false);assert.equal(api.raceGrip(car.raceWear),1);
});

test('tire condition reduces corner pace at all 14 actual track geometries',()=>{
  for(const venue of venues){
    const {track}=makeTrack(venue);
    const samples=[];
    for(let distance=0;distance<track.totalLength;distance+=5)samples.push(track.sampleAt(distance));
    const pace=samples.reduce((total,sample)=>total+api.raceCornerSpeed({wear:.55},sample),0)/samples.length;
    assert(pace<.99,`${venue}: inadequate worn-tire corner penalty ${pace}`);
    assert.equal(api.raceCornerSpeed({wear:.55},{curvature:0}),1);
    console.log(`${venue}: worn-tire pace average ${(100*pace).toFixed(1)}%`);
  }
});

test('only a controlled corner slide qualifies; excessive, wrong-direction and straight slides do not',()=>{
  const {track}=makeTrack('parkway');
  const sample={curvature:.007,bank:.15};
  const car={isDrifting:true,slideDirection:1,wallRecovery:0,speed:77,rearSlip:.45,lateral:0,lateralVel:0};
  assert(api.driftQuality(car,track,sample,-.20,1,0)>.95);
  assert.equal(api.driftQuality(car,track,sample,-.50,1,0),0);
  assert.equal(api.driftQuality({...car,slideDirection:-1},track,sample,-.20,1,0),0);
  assert.equal(api.driftQuality(car,track,{...sample,curvature:0},-.20,1,0),0);
  assert.equal(api.driftQuality({...car,isDrifting:false},track,sample,-.20,1,0),0);
  assert.equal(api.driftQuality(car,track,sample,-.20,1,.4),0);
  assert.equal(api.driftQuality(car,makeTrack('black').track,sample,-.20,1,0),0);
});

test('a real brake-and-steer drift entry on Parkway earns the bounded corner bonus',()=>{
  api.level(level);
  const {track}=makeTrack('parkway'),car=new api.Zc(),entry=track.sampleAt(1364);
  car.resetForRollingStart(track,'AT');car.s=car.totalDistance=entry.s;
  car.speed=77;car.gear=4;car.lateral=0;
  car.raceWear=api.raceWearProfile(1,39,level,track.totalLength,8,true);
  let maximum=0,drifted=false;
  for(let i=0;i<100;i++){
    const brake=i<14?.6:0;
    const result=car.update(1/60,{steerAxis:Math.sign(entry.curvature)*.8,gasAmount:brake?0:1,brakeAmount:brake},track,false,0);
    assert.equal(result.wallHitIntensity,0);
    maximum=Math.max(maximum,car.controlledDriftBonusMph);
    drifted||=car.isDrifting;
  }
  assert(drifted);assert(maximum>=1&&maximum<=3);
  assert(car.raceWear.wear>0);
});
