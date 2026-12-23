// Determine whether a valid change of lane, with the same earned rank and
// race seed, materially changes the driver's outcome. Replay the baseline
// first to establish that its complete results are deterministic.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {qualifyPair,racePair}=require('./competition-qualified.cjs');
const {getDrivers,fileDigest}=require('./competition-runner.cjs');

const root=path.resolve(__dirname,'..');
const resultsRoot=path.join(root,'output/competition-tests');
const opts=Object.fromEntries(process.argv.slice(2).map(arg=>arg.replace(/^--/,'').split('=')));
const difficulty=opts.difficulty||'Easy';
const candidate=Object.hasOwn(opts,'advanced-candidate');
if(candidate&&difficulty!=='Hard')throw Error('Advanced candidate is available only for Hard');
const createDriver=candidate?(_skill,seed)=>require('./competition-advanced-driver.cjs').createAdvancedDriver(seed):undefined;
const driverOptions=createDriver?{createDriver}:{};
const baselinePath=path.join(resultsRoot,opts.baseline||'qualified-baseline-65-parkway-corrected','results.json');
const fresh=Object.hasOwn(opts,'fresh');
const drivers=getDrivers();
const driverSeed=Number(opts['driver-seed']||20261218),raceSeed=Number(opts['race-seed']||20261218);
const baseline=fresh?racePair(qualifyPair(difficulty,driverSeed,drivers,createDriver,undefined,undefined,undefined,raceSeed),raceSeed,drivers,driverOptions):
  JSON.parse(fs.readFileSync(baselinePath,'utf8')).runs.find(run=>run.difficulty===difficulty);
const verifyReplay=!Object.hasOwn(opts,'single-reference');
const replay=verifyReplay?racePair(baseline,baseline.seed,drivers,driverOptions):baseline;
if(verifyReplay){
  assert.deepEqual(replay.rows,baseline.rows,'Unchanged replay must reproduce every qualifying and finish timing');
  assert.deepEqual(replay.passes,baseline.passes,'Unchanged replay must reproduce all pass events');
  assert.deepEqual(replay.playerLapRanks,baseline.playerLapRanks,'Unchanged replay must reproduce every lap rank');
}
const alternate=racePair(baseline,baseline.seed,drivers,{...driverOptions,alternateStartingLane:opts.grid||'staggered-pair'});
assert.equal(alternate.player.startPosition,replay.player.startPosition);
assert.equal(alternate.assignedLane,-replay.assignedLane);
assert.equal(alternate.greenLane,-replay.greenLane);
assert.deepEqual(alternate.qualification,replay.qualification);
// Validate all forty slots before and after countdown. A local swap must
// affect just the two members of the closest staggered pair.
for(const [normal,changed] of [[replay.assignedGrid,alternate.assignedGrid],[replay.greenGrid,alternate.greenGrid]]){
  assert.equal(normal.length,40);
  assert.equal(changed.length,40);
  let reflected=0;
  for(let i=0;i<40;i++){
    assert.equal(normal[i].id,changed[i].id);
    assert(Math.abs(normal[i].distance-changed[i].distance)<.001,'Alternate grid changed longitudinal slot');
    if(Math.abs(normal[i].lateral-changed[i].lateral)>=.05){
      reflected++;
      assert(Math.abs(normal[i].lateral+changed[i].lateral)<.05,'Alternate grid changed lane width');
    }
    for(let j=i+1;j<40;j++){
      assert(Math.abs(normal[i].distance-normal[j].distance)>=5.2||Math.abs(normal[i].lateral-normal[j].lateral)>=2.6,
        'Original starting grid has overlapping cars');
      assert(Math.abs(changed[i].distance-changed[j].distance)>=5.2||Math.abs(changed[i].lateral-changed[j].lateral)>=2.6,
        'Alternate starting grid has overlapping cars');
    }
  }
  assert.equal(reflected,alternate.gridControl==='full-grid-mirror'?40:2,'Unexpected number of changed starting lanes');
}
const destination=path.join(resultsRoot,opts.out||'parkway-front-row-lane-check');
fs.mkdirSync(destination,{recursive:true});
fs.writeFileSync(path.join(destination,'results.json'),JSON.stringify({
  seed:baseline.seed,driverSeed:baseline.driverSeed,difficulty:baseline.difficulty,skill:baseline.skill,
  baselineSource:fresh?'fresh qualification and reference race':baselinePath,replayExact:verifyReplay?true:null,
  profileSourceHash:fileDigest(difficulty==='Hard'?'tests/competition-advanced-driver.cjs':'tests/competition-skill-driver.cjs'),
  controller:candidate?'advanced-candidate':'skill-profile',gridControl:alternate.gridControl,replay,alternate
},null,2));
for(const [label,run] of [['Original lane',replay],['Opposite lane',alternate]]){
  console.log(label,run.greenLane,'P'+run.player.startPosition+' → P'+run.player.finishPosition,
    'time',run.player.finishTime.toFixed(6),'race median',run.player.medianFlyingLap.toFixed(6),
    'winner gap',run.summary.playerGapToWinner.toFixed(6),'passes',run.player.passes+'/'+run.player.passedBy,
    'contacts',run.summary.playerContacts);
}
