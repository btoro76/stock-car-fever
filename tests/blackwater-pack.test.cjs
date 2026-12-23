const {test}=require('node:test');
const assert=require('node:assert/strict');
const {api,makePack}=require('./race-fixture.cjs');
const {getDrivers,makeTrack,configureRacecraft,runRace}=require('./competition-runner.cjs');
const {runQualifier}=require('./competition-qualifying.cjs');
const {createSkillDriver}=require('./competition-skill-driver.cjs');
const {createCompetitionDriver}=require('./competition-driver.cjs');
const {racecraftPaceFor}=require('../game/ai-racecraft.js');

// A real earned grid and fixed-step 40-car race, using the same driver
// controller before and after qualifying. These checks catch the v58 failure
// where the winner escaped the pack despite seemingly healthy pass totals.
test('Blackwater has a contestable lead and purposeful pack racing at 65% Normal',()=>{
  const seed=20261222,skill='Intermediate',difficulty='Normal',venue='black';
  api.level(.65);
  const drivers=getDrivers(),{track}=makeTrack(venue);
  configureRacecraft(track,drivers,2,'integrated',undefined,difficulty,seed,1);
  const paceFactor=track.rivalPace=racecraftPaceFor(track,difficulty);
  track.tuning={draft:100,slingshot:100};
  const qualification=runQualifier({track,pack:makePack(track),drive:createSkillDriver(skill,seed),round:1});
  const race=runRace(venue,difficulty,seed,drivers,skill,{
    ...qualification,aiMode:'integrated',eventLaps:4,paceFactor,drive:createSkillDriver(skill,seed)
  });
  const {summary}=race;
  assert.equal(summary.finishers,40);
  assert(summary.playerGapToWinner<4,`player gap ${summary.playerGapToWinner.toFixed(2)}s`);
  assert(summary.firstToTenth<4,`front-ten separation ${summary.firstToTenth.toFixed(2)}s`);
  assert(summary.leadChanges>0,'the fastest qualifier led every lap unchallenged');
  assert(summary.aiLaneChanges<400,`excessive AI lane changes: ${summary.aiLaneChanges}`);
  console.log(`Blackwater pack regression: Q${qualification.position} to F${race.player.finishPosition}, `+
    `${summary.playerGapToWinner.toFixed(2)}s from winner, ${summary.firstToTenth.toFixed(2)}s P1–P10, `+
    `${summary.leadChanges} lead changes and ${summary.aiLaneChanges} AI lane changes.`);
});

test('five laps with a single Blackwater partner do not produce an uncatchable front pair',()=>{
  const seed=20261223,venue='black',difficulty='Normal',laps=6,dt=1/60;
  const drivers=getDrivers(),{track}=makeTrack(venue);
  configureRacecraft(track,drivers,laps,'integrated',undefined,difficulty,seed,1);
  const grid=makePack(track).cars.slice().sort((a,b)=>b.baseMaxSpeed-a.baseMaxSpeed||a.id-b.id).map(c=>c.id);
  const partnerId=grid[0];
  grid.splice(2,0,39);
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const reference=createCompetitionDriver();
  let workingDraft=0,hotSteps=0,chaseGap=null,partnerDamage=null;
  const drive=(player,track,cars)=>{
    const partner=cars.find(car=>car.id===partnerId);
    if(player.lap>=6){
      if(chaseGap===null){
        const chaser=Math.max(...cars.filter(car=>car!==partner).map(car=>car.totalDistance));
        chaseGap=Math.min(player.totalDistance,partner.totalDistance)-chaser;
        partnerDamage=partner.crash.vehicleDamage;
      }
      return reference(player,track,cars,dt);
    }
    if(player.draftRun?.lead===partnerId&&player.draftRun.strength>.45)workingDraft++;
    if(player.draftRun?.overheated)hotSteps++;
    const margin=track.roadHalfWidth-4.8;
    const lane=clamp(partner.lateral,-margin,margin);
    const gap=partner.totalDistance-player.totalDistance;
    let target=partner.speed+clamp((gap-11)*.66,-14,12);
    if(gap<=0)target=Math.max(40,partner.speed-7);
    for(const car of cars){
      if(car.crash?.flying)continue;
      const ahead=car.totalDistance-player.totalDistance;
      const ownLane=player.lateral+clamp(lane-player.lateral,-1.4,1.4);
      if(ahead>0&&ahead<34&&Math.abs(ownLane-car.lateral)<2.9){
        target=Math.min(target,car.speed+clamp((ahead-9)*.65,-10,22));
      }
    }
    const edgeRoom=track.roadHalfWidth-Math.abs(player.lateral);
    const outwardSpeed=Math.sign(player.lateral)*player.lateralVel;
    if(edgeRoom<5.5&&outwardSpeed>1.5)target=Math.min(target,player.speed-clamp((5.5-edgeRoom)*1.3+outwardSpeed*.75,2,12));
    const sample=track.sampleAt(player.s+Math.max(7,player.speed*.16));
    const demand=sample.curvature*.30*player.speed**2+Math.sin(sample.bank)*9.81;
    const steerAxis=clamp(demand/16.72+(lane-player.lateral)*.29-player.lateralVel*.23,-1,1);
    const error=target-player.speed;
    const brakeAmount=clamp((-error-1.8)*.08,0,.85);
    return {steerAxis,gasAmount:brakeAmount>0?0:clamp(.52+error*.26,0,1),brakeAmount};
  };
  const race=runRace(venue,difficulty,seed,drivers,'committed-tandem',{
    grid,position:3,eventLaps:laps,aiMode:'integrated',aiFormSeed:seed,aiCareerYear:1,
    paceFactor:racecraftPaceFor(track,difficulty),drive
  });
  assert.equal(race.summary.finishers,40);
  assert.equal(partnerDamage,0,'the target must remain healthy for this clean-draft regression');
  assert(workingDraft*dt>18,'the controller must establish a long working draft with its target');
  assert(hotSteps*dt>5,'prolonged drafting must trigger the engine penalty in real traffic');
  assert(chaseGap!==null&&chaseGap<120,`the leading tandem escaped by ${chaseGap?.toFixed(1)}m`);
  console.log(`Blackwater committed tandem, closest pursuer after five laps: ${chaseGap.toFixed(1)}m`);
});
