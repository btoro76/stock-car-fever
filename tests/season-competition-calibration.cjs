// Track-by-track competition calibration from the real Season qualifier and
// independently chosen player skill profiles. Optional race checks use the
// earned grid and the same driver and AI event seed. No in-race pace feedback.
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {schedule,benchmarkRivals}=require('../game/season.js');
const {racecraftPaceFor}=require('../game/ai-racecraft.js');
const {api,makePack}=require('./race-fixture.cjs');
const {getDrivers,makeTrack,configureRacecraft,runRace,fileDigest}=require('./competition-runner.cjs');
const {runQualifier}=require('./competition-qualifying.cjs');
const {createSkillDriver}=require('./competition-skill-driver.cjs');

const options=Object.fromEntries(process.argv.slice(2).map(arg=>{
  const [key,...value]=arg.replace(/^--/,'').split('=');
  return [key,value.length?value.join('='):true];
}));
const pairings={Easy:'Beginner',Normal:'Intermediate',Hard:'Advanced'};
const targetRank={Easy:11,Normal:13,Hard:11};
const trackFirstRounds=Object.fromEntries([...schedule].reverse().map(({track})=>[track,schedule.findIndex(event=>event.track===track)+1]));
const rounds=options.rounds?options.rounds.split(',').map(Number):Object.values(trackFirstRounds).sort((a,b)=>a-b);
const difficulties=options.difficulties?options.difficulties.split(','):Object.keys(pairings);
const seed=Number(options.seed??20261218);
const raceMode=!!options.races;
const overrides=options.paceFile?JSON.parse(fs.readFileSync(path.resolve(options.paceFile),'utf8')):{};
const soloRows=options.soloFile?JSON.parse(fs.readFileSync(path.resolve(options.soloFile),'utf8')):null;
assert(!raceMode||!soloRows,'Race validation requires real Season qualification');
const destination=path.resolve(options.out??'output/competition-tests/season-balance/calibration.json');
const drivers=getDrivers(),reports=[];
const sourceHashes=Object.fromEntries(['game/ai-racecraft.js','game/ai-driver-profiles.js','game/realism.js','game/season.js','game/settings.js',
  'tests/competition-skill-driver.cjs','tests/competition-advanced-driver.cjs','tests/competition-runner.cjs',
  'tests/competition-qualifying.cjs','tests/competition-telemetry.cjs'].map(file=>[file,fileDigest(file)]));
const percentile=(values,rank)=>[...values].sort((a,b)=>a-b)[rank-1];
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const roundFactor=value=>Math.round(value*1000)/1000;

for(const round of rounds){
  const event=schedule[round-1];
  assert(event,`Invalid round ${round}`);
  const {track:venue,laps}=event,eventSeed=(seed+round-1)>>>0;
  for(const difficulty of difficulties){
    const skill=pairings[difficulty];
    assert(skill,`Unknown difficulty ${difficulty}`);
    api.level(.65);
    const {track}=makeTrack(venue);
    configureRacecraft(track,drivers,2,'integrated',undefined,difficulty,eventSeed);
    const stockPace=racecraftPaceFor(track,difficulty);
    const paceFactor=overrides[venue]?.[difficulty]??stockPace;
    track.rivalPace=paceFactor;
    track.tuning={draft:100,slingshot:100};
    let qualification;
    if(soloRows){
      const solo=soloRows.find(row=>row.venue===venue&&row.skill===skill);
      assert(solo,`No solo sample for ${venue} ${skill}`);
      const rivalTimes=benchmarkRivals(makePack(track),track,'AT',round),best=Math.min(...solo.laps);
      const position=1+rivalTimes.filter(time=>time<=best).length;
      qualification={best,position,rivalTimes,laps:solo.laps,wallContacts:solo.wallHits,
        source:'solo analog driver screening and production opponent benchmark'};
    }else qualification=runQualifier({track,pack:makePack(track),drive:createSkillDriver(skill,seed),round});
    const {best,position,rivalTimes,wallContacts}=qualification;
    // AI speed targets are scaled by rivalPace. For screening only, inverse
    // lap time estimates the factor placing a sustainable player lap within
    // the pack. A separately rerun qualifier/race verifies the actual pace.
    const targetRivalTime=percentile(rivalTimes,targetRank[difficulty]);
    const estimatedFactor=roundFactor(paceFactor*targetRivalTime/best);
    const report={round,venue,laps,difficulty,skill,seed:eventSeed,stockPace,paceFactor,
      qualifyingPosition:position,qualifyingLaps:qualification.laps,wallContacts,
      playerBest:best,rivalBest:Math.min(...rivalTimes),rivalMedian:median(rivalTimes),
      rivalTargetTime:targetRivalTime,targetRank:targetRank[difficulty],estimatedFactor,
      rivalSlowest:Math.max(...rivalTimes),qualification};
    if(raceMode){
      const raceLaps=options.laps?Math.min(laps,Number(options.laps)):laps;
      const race=runRace(venue,difficulty,eventSeed,drivers,skill,{
        ...qualification,aiMode:'integrated',eventLaps:raceLaps,
        paceFactor,drive:createSkillDriver(skill,seed)
      });
      assert.equal(race.aiFormSeed,eventSeed);
      assert.equal(race.rows.length,40);
      assert.equal(race.summary.lateAggressionIneligibleSeconds,0);
      const player=race.player;
      const medianFlying=median(player.lapTimes.slice(1));
      const uniquePassed=new Set(race.passes.filter(pass=>pass.passer===39).map(pass=>pass.passed)).size;
      report.race={laps:raceLaps,finishers:race.summary.finishers,finish:player.finishPosition,start:player.startPosition,
        time:player.finishTime,dnf:race.dnf,medianFlyingLap:medianFlying,
        racePaceDeltaPct:100*(medianFlying/best-1),passes:player.passes,passedBy:player.passedBy,uniquePassed,
        player,summary:race.summary,rows:race.rows};
    }
    reports.push(report);
    fs.mkdirSync(path.dirname(destination),{recursive:true});
    fs.writeFileSync(destination,JSON.stringify({seed,sourceHashes,reports},null,2)+'\n');
    console.log(`${venue} ${difficulty} Q${position} ${best.toFixed(2)}s (AI mid ${report.rivalMedian.toFixed(2)}s) pace ${paceFactor} -> ${estimatedFactor}`+
      (report.race?` | F${report.race.finish}, ${report.race.finishers}/40, +${report.race.passes}/-${report.race.passedBy}, ${report.race.summary.wreckIncidents} wrecks`:''));
  }
}
