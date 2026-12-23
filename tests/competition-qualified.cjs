// Parkway qualification-to-race baseline. One intended player skill per level.
// All vehicle motion, qualifying ranks, grid placement and race results use the
// production simulation. The test controller provides ordinary analog inputs.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {api,makePack}=require('./race-fixture.cjs');
const {pace}=require('../game/settings.js');
const {createSkillDriver,skillProfiles}=require('./competition-skill-driver.cjs');
const {runQualifier}=require('./competition-qualifying.cjs');
const {runRace,getDrivers,makeTrack,configureRacecraft,csv,fileDigest}=require('./competition-runner.cjs');
const {racecraftSettings,parkwayRacecraftSettings,parkwayPace}=require('../game/ai-racecraft.js');

const REALISM=.65,PLAYER=39,ROUND=10;
const pairs=Object.freeze({Easy:'Beginner',Normal:'Intermediate',Hard:'Advanced'});
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
function median(values){
  const sorted=[...values].sort((a,b)=>a-b),i=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[i]:(sorted[i-1]+sorted[i])/2;
}
const pct=(value,reference)=>100*(value/reference-1);

function qualifyPair(difficulty,driverSeed,drivers,createDriver=createSkillDriver,aiMode='integrated',
  aiSettings=parkwayRacecraftSettings[difficulty],paceFactor=(aiMode==='integrated'?parkwayPace:pace)[difficulty],aiFormSeed=driverSeed){
  api.level(REALISM);
  const {track}=makeTrack('parkway');
  configureRacecraft(track,drivers,2,aiMode,aiSettings,difficulty,aiFormSeed);
  track.rivalPace=paceFactor;
  track.tuning={draft:100,slingshot:100};
  const skill=pairs[difficulty];
  const qualification=runQualifier({track,pack:makePack(track),drive:createDriver(skill,driverSeed),round:ROUND,drivers});
  assert.equal(qualification.laps.length,2);
  assert(qualification.laps.every(time=>Number.isFinite(time)&&time>0));
  assert.equal(qualification.rivalTimes.length,39);
  const times=[...qualification.rivalTimes,Math.min(...qualification.laps)];
  const expected=Array.from({length:40},(_,id)=>id).sort((a,b)=>times[a]-times[b]||a-b);
  assert.deepEqual(qualification.grid,expected);
  assert.equal(qualification.position,expected.indexOf(PLAYER)+1);
  assert.equal(qualification.best,times[PLAYER]);
  return {difficulty,skill,driverSeed,aiMode,aiSettings,paceFactor,aiFormSeed:qualification.aiFormSeed,qualification};
}

function racePair({difficulty,skill,driverSeed,qualification,aiMode='integrated',
  aiSettings=parkwayRacecraftSettings[difficulty],paceFactor=(aiMode==='integrated'?parkwayPace:pace)[difficulty],
  aiFormSeed=qualification.aiFormSeed??null},raceSeed,drivers,options={}){
  const createDriver=options.createDriver??createSkillDriver;
  const run=runRace('parkway',difficulty,raceSeed,drivers,skill,{
    ...qualification,drive:createDriver(skill,driverSeed),alternateStartingLane:options.alternateStartingLane,aiMode,aiSettings,paceFactor,aiFormSeed
  });
  if(qualification.formFactors)assert.deepEqual(run.rows.map(row=>row.raceDayForm),
    run.rows.map(row=>qualification.formFactors[row.id]),'Qualifying and race driver form differ');
  const qualifyTimes=[...qualification.rivalTimes,qualification.best];
  const rows=run.rows.map(row=>{
    const flying=row.lapTimes.slice(1),qualifyingTime=qualifyTimes[row.id];
    const medianFlyingLap=flying.length?median(flying):null;
    return {...row,qualifyingTime,medianFlyingLap,
      qualifyingRaceDeltaPercent:medianFlyingLap===null?null:pct(medianFlyingLap,qualifyingTime)};
  });
  const player=rows.find(row=>row.id===PLAYER);
  const qualifyingMean=mean(qualification.laps);
  return {...run,skill,driverSeed,paceFactor,qualification,rows,player,
    comparison:{
      qualifyingMean,qualifyingSpreadPercent:100*Math.abs(qualification.laps[0]-qualification.laps[1])/qualifyingMean,
      medianRaceDeltaPercent:player.medianFlyingLap===null?null:pct(player.medianFlyingLap,qualifyingMean),
      bestRaceDeltaPercent:player.bestFlyingLap===null?null:pct(player.bestFlyingLap,qualification.best),
      netPositionsGained:player.startPosition-player.finishPosition
    }};
}

function saveResults(directory,runs,config){
  fs.mkdirSync(directory,{recursive:true});
  const summaries=[],fieldRows=[],lapRows=[],passes=[],samples=[],wrecks=[];
  for(const run of runs){
    const key={difficulty:run.difficulty,skill:run.skill,raceSeed:run.seed,driverSeed:run.driverSeed,aiFormSeed:run.aiFormSeed,
      startingLane:run.greenLane,gridControl:run.gridControl};
    const {player:p,qualification:q,comparison:c,summary:s}=run;
    summaries.push({...key,qualifyingLap1:q.laps[0],qualifyingLap2:q.laps[1],qualifyingBest:q.best,
      qualifyingMean:c.qualifyingMean,qualifyingSpreadPercent:c.qualifyingSpreadPercent,
      start:p.startPosition,finish:p.finishPosition,raceTime:p.finishTime,netPositionsGained:c.netPositionsGained,
      bestFlyingLap:p.bestFlyingLap,averageFlyingLap:p.averageFlyingLap,medianFlyingLap:p.medianFlyingLap,
      medianRaceDeltaPercent:c.medianRaceDeltaPercent,bestRaceDeltaPercent:c.bestRaceDeltaPercent,
      passesMade:p.passes,passesLost:p.passedBy,boosts:p.boosts,dnf:run.dnf,...s});
    for(const row of run.rows){
      fieldRows.push({...key,id:row.id,car:row.number,driver:row.name,raceDayForm:row.raceDayForm,qualifyingTime:row.qualifyingTime,
        qualifyingBias:row.qualifyingBias,racePhaseBias:row.racePhaseBias,tireCare:row.tireCare,consistency:row.consistency,lateRace:row.lateRace,
        start:row.startPosition,finish:row.finishPosition,raceTime:row.finishTime,bestFlyingLap:row.bestFlyingLap,
        halfwayPosition:row.halfwayPosition,halfwayTime:row.halfwayTime,
        latePosition:row.latePosition,finalFifthTime:row.finalFifthTime,
        firstHalfGain:row.firstHalfGain,secondHalfGain:row.secondHalfGain,
        firstHalfFlyingLap:row.firstHalfFlyingLap,secondHalfFlyingLap:row.secondHalfFlyingLap,
        averageFlyingLap:row.averageFlyingLap,medianFlyingLap:row.medianFlyingLap,
        qualifyingRaceDeltaPercent:row.qualifyingRaceDeltaPercent,passesMade:row.passes,passesLost:row.passedBy,
        latePasses:row.latePasses,latePassedBy:row.latePassedBy,aggressiveLatePasses:row.aggressiveLatePasses,
        lateWrecks:row.lateWrecks,aggressiveLateWrecks:row.aggressiveLateWrecks,
        aiContacts:row.aiContacts,aiLateContacts:row.aiLateContacts,
        lateAggressionSeconds:row.lateAggressionSeconds,lateAggressionIneligibleSeconds:row.lateAggressionIneligibleSeconds,
        boosts:row.boosts,wrecks:row.wrecks,...Object.fromEntries(row.lapTimes.map((time,i)=>['lap'+(i+1),time]))});
      row.lapTimes.forEach((time,i)=>lapRows.push({...key,car:row.number,driver:row.name,lap:i+1,time}));
    }
    for(const pass of run.passes){
      const passer=run.rows.find(row=>row.id===pass.passer),passed=run.rows.find(row=>row.id===pass.passed);
      passes.push({...key,...pass,passerCar:passer.number,passedCar:passed.number});
    }
    for(const sample of run.samples)samples.push({...key,...sample});
    for(const event of run.wreckEvents??[]){
      const driver=run.rows.find(row=>row.id===event.id);
      wrecks.push({...key,...event,car:driver.number,driver:driver.name});
    }
  }
  const table=(name,rows,columns)=>fs.writeFileSync(path.join(directory,name),csv(rows,columns));
  table('race-summary.csv',summaries,Object.keys(summaries[0]));
  table('field-laps-by-driver.csv',fieldRows,['difficulty','skill','raceSeed','driverSeed','aiFormSeed','startingLane','gridControl','id','car','driver','raceDayForm',
    'qualifyingBias','racePhaseBias','tireCare','consistency','lateRace',
    'qualifyingTime','start','finish','raceTime',...Array.from({length:8},(_,i)=>'lap'+(i+1)),
    'bestFlyingLap','averageFlyingLap','medianFlyingLap','qualifyingRaceDeltaPercent','passesMade','passesLost','boosts','wrecks',
    'halfwayPosition','halfwayTime','latePosition','finalFifthTime','firstHalfGain','secondHalfGain','firstHalfFlyingLap','secondHalfFlyingLap','latePasses','latePassedBy',
    'aggressiveLatePasses','lateWrecks','aggressiveLateWrecks','aiContacts','aiLateContacts','lateAggressionSeconds','lateAggressionIneligibleSeconds']);
  table('lap-times.csv',lapRows,['difficulty','skill','raceSeed','driverSeed','startingLane','gridControl','car','driver','lap','time']);
  table('passes.csv',passes,['difficulty','skill','raceSeed','driverSeed','startingLane','gridControl','time','lap','passer','passed','passerCar','passedCar','leadsBy','phase',
    'passerProgress','passedProgress','passerPosition','passedPosition','lateAggression']);
  table('wrecks.csv',wrecks,['difficulty','skill','raceSeed','driverSeed','incident','id','car','driver','time','lap','distance','lateral','speed','progress',
    'position','lateAggression','contactAggression','cause','phase']);
  table('player-trace.csv',samples,['difficulty','skill','raceSeed','driverSeed','startingLane','gridControl','time','lap','position','distance','speed','lateral',
    'nearestRivalSeconds','aheadGapSeconds','behindGapSeconds','leaderGapMeters','draftStrength','draftCharge','boostRemaining']);
  fs.writeFileSync(path.join(directory,'results.json'),JSON.stringify({config,runs},null,2));
}

function resultConfig(difficulties,driverSeed,raceSeed,aiMode='integrated',
  aiSettings=parkwayRacecraftSettings,paceFactors=aiMode==='integrated'?parkwayPace:pace){
  const config={track:'parkway',realism:REALISM,transmission:'AT',raceSeed,driverSeed,difficulties,
    pairing:pairs,profiles:skillProfiles,aiMode,aiSettings,paceFactors,draft:100,slingshot:100,qualifyingRound:ROUND,laps:8,simulationHz:60,
    continuationHz:30,sourceHashes:{}};
  for(const file of ['game/arcade.html','game/realism.js','game/settings.js','game/race-results.js','game/drafting.js','game/season.js',
    'game/ai-racecraft.js','game/ai-driver-profiles.js',
    'tests/race-fixture.cjs','tests/competition-runner.cjs','tests/competition-qualifying.cjs',
    'tests/competition-skill-driver.cjs','tests/competition-advanced-driver.cjs','tests/competition-telemetry.cjs','tests/competition-qualified.cjs']){
    config.sourceHashes[file]=fileDigest(file);
  }
  return config;
}

function main(){
  const opts=Object.fromEntries(process.argv.slice(2).map(arg=>arg.replace(/^--/,'').split('=')));
  const difficulties=opts.difficulty?opts.difficulty.split(','):Object.keys(pairs);
  const driverSeed=Number(opts['driver-seed']??20261218),raceSeed=Number(opts['race-seed']??20261218);
  const aiMode=opts.ai??'integrated';
  const overrides={};
  const paceFactors={...(aiMode==='integrated'?parkwayPace:pace)};
  for(const difficulty of Object.keys(paceFactors)){
    const value=opts['pace-'+difficulty.toLowerCase()];
    if(value===undefined)continue;
    const numeric=Number(value);
    assert(Number.isFinite(numeric)&&numeric>=.85&&numeric<=1.1,'Invalid pace factor '+difficulty);
    paceFactors[difficulty]=numeric;
  }
  for(const key of Object.keys(racecraftSettings)){
    if(opts[key]===undefined)continue;
    const value=Number(opts[key]);
    assert(Number.isFinite(value)&&value>=0&&value<=1,'Invalid AI setting '+key);
    overrides[key]=value;
  }
  const aiSettings=Object.fromEntries(difficulties.map(d=>[d,{...parkwayRacecraftSettings[d],...overrides}]));
  assert(difficulties.every(d=>Object.hasOwn(pairs,d)),'Unknown difficulty');
  assert([driverSeed,raceSeed].every(seed=>Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff),'Invalid seed');
  const destination=path.resolve(__dirname,'..',opts.out||'output/competition-tests/qualified-baseline-65-parkway');
  const config=resultConfig(difficulties,driverSeed,raceSeed,aiMode,aiSettings,paceFactors);
  const drivers=getDrivers(),runs=[];
  const qualifiers=difficulties.map(d=>{
    const entry=qualifyPair(d,driverSeed,drivers,undefined,aiMode,aiSettings[d],paceFactors[d],raceSeed),q=entry.qualification;
    console.log(d,entry.skill,'qualifier',q.laps.map(t=>t.toFixed(3)).join(' / '),'P'+q.position);
    return entry;
  });
  if(difficulties.length===3&&Object.keys(pairs).every(d=>difficulties.includes(d))){
    const byDifficulty=Object.fromEntries(qualifiers.map(q=>[q.difficulty,q.qualification.best]));
    assert(byDifficulty.Easy>byDifficulty.Normal&&byDifficulty.Normal>byDifficulty.Hard,
      'Skill calibration failed to produce ordered player qualifying pace');
  }
  for(const qualified of qualifiers){
    const race=racePair(qualified,raceSeed,drivers);runs.push(race);
    const p=race.player,c=race.comparison;
    console.log(race.difficulty,race.skill,'P'+p.startPosition+' → P'+p.finishPosition,p.finishTime?.toFixed(3),
      'flying median',p.medianFlyingLap?.toFixed(3),'ΔQ',c.medianRaceDeltaPercent?.toFixed(2)+'%',
      '+'+p.passes+'/-'+p.passedBy,'passes,',race.summary.fieldWrecks+' car wrecks in '+race.summary.wreckIncidents+' incidents,',
      race.summary.finishers+'/40 finished');
    saveResults(destination,runs,config);
  }
  console.log('Qualified baseline saved to',destination);
}

if(require.main===module)main();
module.exports={qualifyPair,racePair,pairs,saveResults,resultConfig};
