// Exercise the patched production physics for every Season qualifying round
// and a full-distance race at each venue on its first scheduled appearance.
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {schedule}=require('../game/season.js');
const {racecraftPaceFor}=require('../game/ai-racecraft.js');
const {api,makePack}=require('./race-fixture.cjs');
const {getDrivers,makeTrack,configureRacecraft,runRace}=require('./competition-runner.cjs');
const {runQualifier}=require('./competition-qualifying.cjs');
const {createSkillDriver}=require('./competition-skill-driver.cjs');

const options=Object.fromEntries(process.argv.slice(2).map(arg=>arg.replace(/^--/,'').split('=')));
const allRaces=Object.hasOwn(options,'allRaces');
const qualifyingOnly=Object.hasOwn(options,'qualifyingOnly');
const rounds=options.rounds
  ?options.rounds.split(',').map(Number)
  :schedule.map((_,index)=>index+1);
const seed=Number(options.seed??20261218);
const careerYear=Number(options['career-year']??1);
const difficulty=options.difficulty??'Normal';
const skill={Easy:'Beginner',Normal:'Intermediate',Hard:'Advanced'}[difficulty];
assert(skill,'Unknown difficulty');
const destination=path.resolve(options.out??'output/competition-tests/season-racecraft-validation.json');
const drivers=getDrivers(),reports=[];

for(const round of rounds){
  const {track:venue,laps}=schedule[round-1]??{};
  assert(venue,`Unknown round ${round}`);
  const eventSeed=(seed+round-1)>>>0;
  api.level(.65);
  const {track}=makeTrack(venue);
  configureRacecraft(track,drivers,2,'integrated',undefined,difficulty,eventSeed,careerYear);
  assert(track.aiRacecraft,`${venue} does not have the Season AI`);
  track.rivalPace=racecraftPaceFor(track,difficulty);
  track.tuning={draft:100,slingshot:100};
  const qualification=runQualifier({track,pack:makePack(track),drive:createSkillDriver(skill,eventSeed),round});
  assert.equal(qualification.rivalTimes.length,39);
  assert(qualification.rivalTimes.every(time=>Number.isFinite(time)&&time>0));
  assert.equal(qualification.aiFormSeed,eventSeed);
  assert.equal(qualification.formFactors.length,40);

  const report={round,venue,laps,difficulty,seed:eventSeed,qualification};
  const firstAtVenue=schedule.findIndex(event=>event.track===venue)===round-1;
  if(allRaces||firstAtVenue&&!qualifyingOnly){
    const race=runRace(venue,difficulty,eventSeed,drivers,skill,{
      ...qualification,aiMode:'integrated',eventLaps:laps,drive:createSkillDriver(skill,eventSeed)
    });
    assert.equal(race.aiFormSeed,eventSeed);
    assert.equal(race.aiCareerYear,qualification.aiCareerYear);
    assert.equal(race.laps,laps);
    assert.equal(race.rows.length,40);
    assert.equal(race.summary.finishers,40,`${venue}: incomplete field`);
    assert(!race.dnf,`${venue}: player did not finish`);
    assert.equal(race.summary.lateAggressionIneligibleSeconds,0,`${venue}: late aggression outside eligibility`);
    for(const row of race.rows){
      assert.equal(row.raceDayForm,qualification.formFactors[row.id]);
      assert.equal(row.racePerformance,qualification.performanceFactors[row.id]);
    }
    const {player,summary}=race;
    report.race={start:player.startPosition,finish:player.finishPosition,
      time:player.finishTime,passes:player.passes,summary,rows:race.rows,
      wreckEvents:race.wreckEvents};
    console.log(`R${round} ${venue}: ${laps} laps, ${summary.finishers}/40 finishers, ${summary.wreckIncidents} wrecks, ${summary.fieldPasses} passes; qualifying P${qualification.position}, finish P${player.finishPosition}`);
  }else{
    console.log(`R${round} ${venue}: qualifying P${qualification.position}, all 39 opponent clocks valid`);
  }
  reports.push(report);
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  fs.writeFileSync(destination,JSON.stringify({reports},null,2)+'\n');
}
