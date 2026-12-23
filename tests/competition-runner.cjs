// Historical rear-grid diagnostic using the patched game physics without a canvas.
// Quick Race puts the player at the back. No qualifying session is performed.
// See docs/competition-testing.md for the replacement qualified race protocol.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const vm=require('node:vm');
const {api,makePack,source}=require('./race-fixture.cjs');
const {RaceResults}=require('../game/race-results.js');
const {pace}=require('../game/settings.js');
const {tour,circuit}=require('../game/tour.js');
const {oval}=require('../game/ironworks.js');
const {geometry,localCourses}=require('../game/hot-laps.js');
const planned=require('../game/ui/planned-courses.js');
const {field}=require('../game/ui/roster.js');
const {placeGrid}=require('../game/season.js');
const {driverTraits,raceDayTraits}=require('../game/ai-driver-profiles.js');
const {enableSeasonRacecraft,racecraftPaceFor,seasonRacecraftSettings,setCareerYear,driverPerformance}=require('../game/ai-racecraft.js');
const draft=require('../game/drafting.js');
const {createCompetitionDriver}=require('./competition-driver.cjs');
const {CompetitionTelemetry}=require('./competition-telemetry.cjs');

const REALISM=.65,PLAYER=39,DT=1/60;
const root=path.resolve(__dirname,'..');
const noop=()=>{};
const hotLaps=localCourses(planned);
const actualStep=source.slice(source.lastIndexOf('step(A){if(this.phase'),source.indexOf('const realismGame=new Jl;'));
const Race=vm.runInNewContext('class Race{'+actualStep+';Race',{
  slipstream:draft,kA:{clamp:(x,a,b)=>Math.max(a,Math.min(x,b))}
});

function getDrivers(){
  // Map the original paint-library order to the permanent driver roster.
  const arcade=fs.readFileSync(path.join(root,'game','arcade.html'),'utf8');
  const paint=arcade.slice(arcade.indexOf('const PB='),arcade.indexOf(';class wa',arcade.indexOf('const PB=')));
  const [player,...cars]=Array.from(paint.matchAll(/number:"(\d+)",primary:"(#[\da-f]+)",secondary:"(#[\da-f]+)"/gi),
    ([,number,primary,secondary])=>({number,primary,secondary}));
  cars.push(player);
  const drivers=field(cars);
  assert.equal(drivers.length,40);assert.equal(drivers[PLAYER].name,'Clay Mercer');
  return drivers;
}

function makeTrack(id){
  if(id==='parkway'){
    const track=new api.Rl();track.id=id;return {track,laps:8,name:'360 Parkway'};
  }
  if(id==='iron'){
    const track=oval(api,api.Rl.prototype);track.id=id;
    return {track,laps:12,name:'Ironworks Speedway'};
  }
  if(tour[id])return {track:circuit(api,api.Rl.prototype,id),laps:tour[id].laps,name:tour[id].name};
  if(hotLaps[id])return {track:geometry(api,api.Rl.prototype,hotLaps[id]),laps:hotLaps[id].laps,name:hotLaps[id].name};
  throw Error(`No headless competition track adapter for ${id}`);
}

function configureRacecraft(track,drivers,laps,aiMode='integrated',aiSettings,difficulty='Normal',aiFormSeed=null,careerYear=1){
  assert(['integrated','baseline'].includes(aiMode),'Unknown AI mode');
  if(aiMode==='baseline'){track.aiRacecraft=false;return;}
  enableSeasonRacecraft(track,driverTraits(drivers),track.id??'parkway');
  setCareerYear(track,careerYear);
  track.aiFormSeed=aiFormSeed;
  track.aiDayProfiles=raceDayTraits(track.aiProfiles,track.aiFormSeed);
  track.aiRaceLaps=laps;
  track.aiDifficulty=difficulty;
  track.aiSettings=aiSettings??seasonRacecraftSettings[difficulty];
}

function seedValues(seed){
  let state=seed>>>0;
  const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state;};
  return {variation:next()/4294967296,wearSeed:next()};
}

function runRace(trackId,difficulty,seed,drivers,driverPolicy='reference',qualified=null){
  assert(Object.hasOwn(pace,difficulty),'Unknown difficulty');
  const realism=qualified?.realism??REALISM;
  api.level(realism);
  const {track,laps:defaultLaps,name}=makeTrack(trackId);
  const laps=qualified?.eventLaps??defaultLaps;
  const aiMode=qualified?.aiMode??'integrated';
  const aiFormSeed=qualified?qualified.aiFormSeed??null:seed;
  const careerYear=qualified&&Object.hasOwn(qualified,'aiCareerYear')?qualified.aiCareerYear:1;
  configureRacecraft(track,drivers,laps,aiMode,qualified?.aiSettings,difficulty,aiFormSeed,careerYear);
  track.rivalPace=qualified?.paceFactor??racecraftPaceFor(track,difficulty);track.tuning={draft:100,slingshot:100};
  const {variation,wearSeed}=seedValues(seed);
  const pack=makePack(track),player=new api.Zc();
  const drive=qualified?.drive??(driverPolicy==='draft'?require('./competition-driver-draft.cjs').createCompetitionDraftDriver():createCompetitionDriver());
  player.resetForRollingStart(track,'AT');pack.resetForRollingStart(track,variation);
  player.totalLaps=laps;
  if(qualified)placeGrid({player,track,aiPack:pack,syncPlayerVisual:noop},qualified.grid);
  // Test-only control: swap the closest staggered pair, which are opposite
  // lanes 1.8m apart. Swapping the 8m pair creates an overlap with the next
  // car. At the grid ends the complete field can be mirrored safely.
  let gridControl='original';
  if(qualified?.alternateStartingLane){
    const partner=pack.cars.filter(car=>car.lateral*player.lateral<0)
      .sort((a,b)=>Math.abs(a.totalDistance-player.totalDistance)-Math.abs(b.totalDistance-player.totalDistance))[0];
    if(qualified.alternateStartingLane==='mirror'||!partner||Math.abs(partner.totalDistance-player.totalDistance)>=5.2){
      gridControl='full-grid-mirror';
      for(const car of pack.cars){
        car.lateral=-car.lateral;car.targetLateral=car.lateral;
        pack.syncCarVisual(car,track,false);
      }
    }else{
      gridControl='closest-staggered-pair';
      partner.lateral=partner.targetLateral=player.lateral;
      pack.syncCarVisual(partner,track,false);
    }
    player.lateral=-player.lateral;
    player.rollingStartLane=player.lateral;
    player.syncTransform(track);
  }
  const gridSnapshot=()=>[...pack.cars.map(c=>({id:c.id,distance:c.totalDistance,lateral:c.lateral})),
    {id:PLAYER,distance:player.totalDistance,lateral:player.lateral}].sort((a,b)=>a.id-b.id);
  const assertGridSpacing=grid=>{
    for(let i=0;i<grid.length;i++)for(let j=i+1;j<grid.length;j++){
      assert(Math.abs(grid[i].distance-grid[j].distance)>=5.2||Math.abs(grid[i].lateral-grid[j].lateral)>=2.6,
        'Starting grid has overlapping cars '+grid[i].id+' and '+grid[j].id);
    }
  };
  const assignedGrid=gridSnapshot();
  if(qualified)assertGridSpacing(assignedGrid);
  const assignedLane=player.lateral;
  const gridPosition=pack.getPlayerRank(player);
  const gridOrder=()=>[...pack.cars.map(c=>({id:c.id,distance:c.totalDistance})),{id:PLAYER,distance:player.totalDistance}]
    .sort((a,b)=>b.distance-a.distance||a.id-b.id).map(c=>c.id);
  if(qualified){
    assert.equal(gridPosition,qualified.position,'Player slot must match qualifying');
    assert.deepEqual(gridOrder(),qualified.grid,'All assigned slots must match qualifying');
  }

  // Match Quick Race's onRaceStarted hook before the actual countdown step.
  player.startHotLap();
  for(const car of [...pack.cars,player]){
    const id=car===player?PLAYER:car.id;
    car.draftRun=draft.create(realism,id,track.tuning,track);
    const drivingProfile=id!==PLAYER&&track.aiRacecraft?track.aiDayProfiles?.[id]:null;
    car.raceWear=api.raceWearProfile(wearSeed,id,realism,track.totalLength,qualified?.wearLaps??laps,id===PLAYER,drivingProfile);
  }
  const game=Object.assign(new Race(),{
    player,track,aiPack:pack,phase:'countdown',countdownTimer:3.2,lastCountdownStep:4,
    currentLapTime:0,totalRaceTime:0,practice:false,completedRace:false,
    readInput(){return this.phase==='countdown'?{gasAmount:1,throttle:true,steerAxis:0,brakeAmount:0}:drive(player,track,pack.cars,DT);},
    reducedMotion:{matches:true},particles:{barrier:noop,update:noop},playerVisual:{damage:{contact:noop}},
    haptics:{update:noop},commentary:{update:noop},audio:{playCollision:noop,startFinalLap:noop,playBeep:noop,announce:noop},
    timing:{split(){return null;}},hud:{showCallout:noop},
    finishRace(dnf){assert.equal(dnf,false);this.phase='finished';}
  });
  const results=game.raceResults=new RaceResults(game);results.start();
  let countdownSteps=0;
  while(game.phase==='countdown'&&countdownSteps<300){game.step(DT);countdownSteps++;}
  assert.equal(game.phase,'racing');
  const rivalId=drivers.find(d=>d.number===drivers[PLAYER].rival).id;
  const telemetry=new CompetitionTelemetry(track,laps,pack.cars,player,rivalId);
  assert.equal(telemetry.startOrder.indexOf(PLAYER)+1,gridPosition,'Green-flag order must preserve the grid');
  if(qualified){
    assert.deepEqual(telemetry.startOrder,qualified.grid,'All green-flag positions must match qualifying');
    assert(Math.abs(player.lateral-assignedLane)<.05,'Countdown must preserve the assigned grid lane');
  }
  const greenLane=player.lateral;
  const greenGrid=gridSnapshot();
  if(qualified)assertGridSpacing(greenGrid);

  // Observe live events without replacing any simulation decision. The
  // official RaceResults copies the AI pack at player finish, including this
  // wrapper, so the rest of the field's lap crossings are measured too.
  const originalPackUpdate=pack.update,originalPlayerUpdate=player.update;
  let collision=0,wall=0;
  pack.update=function(dt,activeTrack,activePlayer,racing){
    const result=originalPackUpdate.call(this,dt,activeTrack,activePlayer,racing);
    if(this===pack)collision=result.playerCollisionIntensity??0;
    else if(activePlayer.finished)telemetry.recordStep(this.cars,null,dt);
    return result;
  };
  player.update=function(...args){
    const event=originalPlayerUpdate.apply(this,args);
    wall=event.wallHitIntensity??0;
    return event;
  };
  const deadline=Math.max(360,laps*track.totalLength/35+90);
  let steps=0,openingStepContact=0;
  while(game.phase==='racing'&&game.totalRaceTime<deadline){
    collision=wall=0;
    game.step(DT);steps++;
    if(steps===1){
      openingStepContact=collision;
      if(qualified)assert.equal(openingStepContact,0,'Player contact on first green-flag step invalidates the grid');
    }
    telemetry.recordStep(pack.cars,player,DT,{contact:collision,wall});
  }
  const dnf=game.phase!=='finished';
  const official=results.finish(dnf);
  const data=telemetry.summarize(official,drivers);
  assert.equal(official.length,40);
  assert.equal(data.summary.fieldWrecks,data.rows.reduce((sum,row)=>sum+row.wrecks,0));
  assert.equal(data.summary.fieldWrecks,telemetry.wreckIncidents.reduce((sum,incident)=>sum+incident.carIds.length,0));
  for(const row of data.rows){
    row.raceDayForm=track.aiDayProfiles?.[row.id]?.paceForm??1;
    Object.assign(row,driverPerformance(row.number,trackId,track.aiRacecraft?track.aiCareerYear:null));
    const permanent=track.aiRacecraft?track.aiProfiles?.[row.id]:null;
    row.qualifyingBias=permanent?.qualifyingBias??null;
    row.racePhaseBias=permanent?.racePhaseBias??null;
    row.tireCare=permanent?.tireCare??null;
    row.consistency=permanent?.consistency??null;
    row.lateRace=permanent?.lateRace??null;
    if(row.finishTime===null)continue;
    assert.equal(row.lapTimes.length,laps,`Missing lap clocks for car ${row.number}`);
    const last=telemetry.crossings[row.id].at(-1);
    assert(Math.abs(last-row.finishTime)<1e-6,`Telemetry disagrees with official finish: ${row.number} ${last} / ${row.finishTime}`);
  }
  return {...data,track:trackId,trackName:name,difficulty,driverPolicy,aiMode,aiSettings:qualified?.aiSettings,
    aiFormSeed:track.aiFormSeed??null,aiCareerYear:track.aiCareerYear??null,pace:track.rivalPace,seed,wearSeed,variation,realism,
    laps,length:track.totalLength,gridPosition,assignedLane,greenLane,assignedGrid,greenGrid,gridControl,
    countdownSteps,steps,openingStepContact,playerFinishClock:game.totalRaceTime,
    finalFieldClock:telemetry.elapsed,dnf,playerLapRanks:telemetry.playerLapRanks,
    passes:telemetry.passes,leadChanges:telemetry.leadChanges,samples:telemetry.samples,
    wreckEvents:telemetry.wreckEvents,wreckIncidents:telemetry.wreckIncidents};
}

function csv(rows,columns){
  const cell=value=>{
    if(value===null||value===undefined)return '';
    const str=typeof value==='number'?(Number.isInteger(value)?String(value):value.toFixed(6)):
      typeof value==='object'?JSON.stringify(value):String(value);
    return /[",\r\n]/.test(str)?`"${str.replaceAll('"','""')}"`:str;
  };
  return [columns.join(','),...rows.map(row=>columns.map(key=>cell(row[key])).join(','))].join('\r\n')+'\r\n';
}

function saveResults(directory,runs,config){
  fs.mkdirSync(directory,{recursive:true});
  const summaries=[],fieldRows=[],lapRows=[],wideLapRows=[],passes=[],samples=[],wrecks=[];
  const lapColumns=Array.from({length:Math.max(...runs.map(run=>run.laps))},(_,i)=>`lap${i+1}Seconds`);
  for(const run of runs){
    const key={track:run.track,difficulty:run.difficulty,seed:run.seed,driverPolicy:run.driverPolicy};
    summaries.push({...key,realism:run.realism,pace:run.pace,laps:run.laps,
      startPosition:run.player.startPosition,finishPosition:run.player.finishPosition,playerTime:run.player.finishTime,
      firstLap:run.player.lapTimes[0],bestFlyingLap:run.player.bestFlyingLap,averageFlyingLap:run.player.averageFlyingLap,
      playerPasses:run.player.passes,playerPassedBy:run.player.passedBy,playerBoosts:run.player.boosts,dnf:run.dnf,...run.summary});
    for(const row of run.rows){
      fieldRows.push({...key,...row,lapTimes:undefined});
      row.lapTimes.forEach((time,i)=>lapRows.push({...key,id:row.id,number:row.number,name:row.name,lap:i+1,time,
        elapsed:row.lapTimes.slice(0,i+1).reduce((a,b)=>a+b,0)}));
      wideLapRows.push({difficulty:run.difficulty,seed:run.seed,car:row.number,driver:row.name,start:row.startPosition,
        finish:row.finishPosition,raceTimeSeconds:row.finishTime,bestFlyingLapSeconds:row.bestFlyingLap,
        averageFlyingLapSeconds:row.averageFlyingLap,passesMade:row.passes,passesLost:row.passedBy,
        ...Object.fromEntries(row.lapTimes.map((time,i)=>[lapColumns[i],time]))});
    }
    for(const pass of run.passes){
      const passer=run.rows.find(row=>row.id===pass.passer),passed=run.rows.find(row=>row.id===pass.passed);
      passes.push({...key,...pass,passerNumber:passer.number,passedNumber:passed.number,passerName:passer.name,passedName:passed.name});
    }
    for(const sample of run.samples)samples.push({...key,...sample});
    for(const event of run.wreckEvents??[])wrecks.push({...key,...event});
  }
  const table=(name,rows,columns)=>fs.writeFileSync(path.join(directory,name),csv(rows,columns));
  table('race-summary.csv',summaries,Object.keys(summaries[0]));
  table('field-results.csv',fieldRows,['track','difficulty','seed','driverPolicy','id','number','name','startPosition','startDistance','finishPosition','finishTime','bestFlyingLap','averageFlyingLap','passes','passedBy','boosts','wrecks',
    'trackMultiplier','seasonMultiplier','racePerformance','raceDayForm','qualifyingBias','racePhaseBias','tireCare','consistency','lateRace','halfwayPosition','halfwayTime','latePosition','finalFifthTime',
    'firstHalfGain','secondHalfGain','firstHalfFlyingLap','secondHalfFlyingLap','latePasses','latePassedBy',
    'aggressiveLatePasses','lateWrecks','aggressiveLateWrecks','aiContacts','aiLateContacts','lateAggressionSeconds','lateAggressionIneligibleSeconds']);
  table('lap-times.csv',lapRows,['track','difficulty','seed','driverPolicy','id','number','name','lap','time','elapsed']);
  table('field-laps-by-driver.csv',wideLapRows,['difficulty','seed','car','driver','start','finish','raceTimeSeconds',
    ...lapColumns,'bestFlyingLapSeconds','averageFlyingLapSeconds','passesMade','passesLost']);
  table('passes.csv',passes,['track','difficulty','seed','driverPolicy','time','lap','passer','passed','passerNumber','passerName','passedNumber','passedName','leadsBy','phase',
    'passerProgress','passedProgress','passerPosition','passedPosition','lateAggression']);
  table('wrecks.csv',wrecks,['track','difficulty','seed','driverPolicy','incident','id','time','lap','distance','lateral','speed','progress','position','lateAggression','contactAggression','cause','phase']);
  table('player-trace.csv',samples,['track','difficulty','seed','driverPolicy','time','lap','position','distance','speed','lateral','nearestRivalSeconds','aheadGapSeconds','behindGapSeconds','leaderGapMeters','draftStrength','draftCharge','boostRemaining']);
  fs.writeFileSync(path.join(directory,'results.json'),JSON.stringify({config,runs},null,2));
}

function fileDigest(relative){return crypto.createHash('sha256').update(fs.readFileSync(path.join(root,relative))).digest('hex');}

function main(){
  const options=Object.fromEntries(process.argv.slice(2).map(arg=>{
    const [name,...value]=arg.replace(/^--/,'').split('=');return [name,value.join('=')];
  }));
  const trackId=options.track||'parkway';
  const driverPolicy=options.driver||'reference';
  const difficulties=options.difficulty?options.difficulty.split(','):Object.keys(pace);
  const seeds=(options.seeds||'20261218').split(',').map(Number);
  assert(difficulties.every(name=>Object.hasOwn(pace,name)),'Unknown difficulty');
  assert(['reference','draft'].includes(driverPolicy),'Unknown driver policy');
  assert(seeds.every(seed=>Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff),'Seeds must be unsigned 32-bit integers');
  const directory=path.resolve(root,options.out||'output/competition-tests/rear-grid-diagnostic-65');
  const config={protocol:'rear-grid-diagnostic',qualifying:false,track:trackId,difficulties,seeds,driverPolicy,realism:REALISM,transmission:'AT',draft:100,slingshot:100,
    simulationHz:60,continuationHz:30,passMinimumLeadMeters:2,passConfirmationSeconds:.5,sourceHashes:{}};
  for(const file of ['game/arcade.html','game/realism.js','game/settings.js','game/race-results.js','game/drafting.js','game/season.js','tests/race-fixture.cjs','tests/competition-driver.cjs','tests/competition-runner.cjs','tests/competition-telemetry.cjs'])config.sourceHashes[file]=fileDigest(file);
  if(driverPolicy==='draft')config.sourceHashes['tests/competition-driver-draft.cjs']=fileDigest('tests/competition-driver-draft.cjs');
  console.warn('Rear-grid diagnostic only. No qualifying session or qualified grid.');
  const drivers=getDrivers(),runs=[];
  for(const seed of seeds)for(const difficulty of difficulties){
    const race=runRace(trackId,difficulty,seed,drivers,driverPolicy);runs.push(race);
    const p=race.player,s=race.summary;
    console.log(`${difficulty.padEnd(6)} seed ${seed} | P${p.startPosition} → P${p.finishPosition} | ${p.finishTime?.toFixed(3)??'DNF'} s | +${p.passes}/-${p.passedBy} passes | field median ${s.fieldMedianFlyingLap.toFixed(3)} s | ${s.finishers}/40 finishes`);
  }
  saveResults(directory,runs,config);
  console.log('CSV and full telemetry saved to',directory);
}

if(require.main===module)main();
module.exports={runRace,seedValues,getDrivers,makeTrack,configureRacecraft,csv,fileDigest};
