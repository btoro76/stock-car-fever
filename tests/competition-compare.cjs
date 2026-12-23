// Compare a five-seed Parkway AI candidate with the frozen qualified baseline.
// Usage: node tests/competition-compare.cjs <candidate path>... [--out=folder]
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const PLAYER=39;
const difficulties=['Easy','Normal','Hard'];
const skills={Easy:'Beginner',Normal:'Intermediate',Hard:'Advanced'};
const seeds=[20261218,123456,470317,836491,190733];
const baselineDefault=path.join(__dirname,'..','output','competition-tests','parkway-five-race-baseline','results.json');
const mean=values=>{
  const finite=values.filter(Number.isFinite);
  return finite.length?finite.reduce((sum,value)=>sum+value,0)/finite.length:null;
};
function median(values){
  const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
  if(!sorted.length)return null;
  const middle=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;
}
const pairingKey=run=>[run.difficulty,run.skill,run.seed,run.driverSeed].join('/');
const close=(a,b,tolerance=1e-6)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=tolerance;
const ids=Array.from({length:40},(_,id)=>id);

function resultPath(input){
  const resolved=path.resolve(input);
  return fs.statSync(resolved).isDirectory()?path.join(resolved,'results.json'):resolved;
}

function readResults(input){
  const file=resultPath(input);
  return {file,...JSON.parse(fs.readFileSync(file,'utf8'))};
}

function validateRun(run){
  const key=pairingKey(run);
  assert.equal(run.track,'parkway',key+' track');
  assert.equal(run.realism,.65,key+' realism');
  assert.equal(run.laps,8,key+' race length');
  assert.equal(run.skill,skills[run.difficulty],key+' skill');
  assert(seeds.includes(run.seed),key+' seed');
  assert.equal(run.gridControl,'original',key+' nonstandard grid');
  const q=run.qualification;
  assert(q&&q.laps.length===2&&q.rivalTimes.length===39,key+' missing official qualifying times');
  assert([...q.laps,...q.rivalTimes].every(time=>Number.isFinite(time)&&time>0),key+' invalid qualifier');
  const times=[...q.rivalTimes,Math.min(...q.laps)];
  const grid=ids.slice().sort((a,b)=>times[a]-times[b]||a-b);
  assert.deepEqual(q.grid,grid,key+' qualifying rank order');
  assert.equal(q.position,grid.indexOf(PLAYER)+1,key+' qualifying player position');
  assert.equal(run.gridPosition,q.position,key+' official player starting position');
  assert.equal(run.openingStepContact,0,key+' opening grid contact');
  for(const actual of [run.assignedGrid,run.greenGrid]){
    assert(actual&&actual.length===40,key+' missing grid snapshot');
    assert.deepEqual(actual.map(row=>row.id).sort((a,b)=>a-b),ids,key+' grid IDs');
    assert.deepEqual(actual.slice().sort((a,b)=>b.distance-a.distance||a.id-b.id).map(row=>row.id),grid,key+' changed grid');
    for(let i=0;i<actual.length;i++)for(let j=i+1;j<actual.length;j++){
      assert(Math.abs(actual[i].distance-actual[j].distance)>=5.2||
        Math.abs(actual[i].lateral-actual[j].lateral)>=2.6,key+' invalid overlapping grid');
    }
  }
  assert(run.rows.length===40,key+' official result length');
  assert.deepEqual(run.rows.map(row=>row.id).sort((a,b)=>a-b),ids,key+' result IDs');
  assert.deepEqual(run.rows.map(row=>row.finishPosition).sort((a,b)=>a-b),ids.map(id=>id+1),key+' result positions');
  for(const row of run.rows){
    assert.equal(row.startPosition,grid.indexOf(row.id)+1,key+' result start');
    assert(close(row.qualifyingTime,times[row.id]),key+' result qualifier mismatch');
    assert(row.lapTimes.every(time=>Number.isFinite(time)&&time>0),key+' invalid lap time');
    if(row.finishTime!==null){
      assert.equal(row.lapTimes.length,run.laps,key+' incomplete race for finisher');
      assert(close(row.lapTimes.reduce((sum,value)=>sum+value,0),row.finishTime),key+' final clock mismatch');
    }
  }
  assert.equal(run.player.startPosition,q.position,key+' player start');
  const player=run.rows.find(row=>row.id===PLAYER);
  assert.equal(run.player.finishPosition,player.finishPosition,key+' player finish');
  assert.equal(run.summary.finishers,run.rows.filter(row=>row.finishTime!==null).length,key+' finisher count');
  assert.equal(run.summary.fieldPasses,run.passes.length,key+' field pass count');
  assert.equal(run.summary.leadChanges,run.leadChanges.length,key+' lead change count');
  assert.equal(run.player.passes,run.passes.filter(pass=>pass.passer===PLAYER).length,key+' player pass count');
  assert.equal(run.player.passedBy,run.passes.filter(pass=>pass.passed===PLAYER).length,key+' player pass loss count');
}

function indexRuns(files){
  const indexed=new Map();
  for(const result of files){
    assert(Array.isArray(result.runs),result.file+' missing race data');
    const config=result.config;
    for(const [field,expected] of Object.entries({track:'parkway',realism:.65,transmission:'AT',draft:100,slingshot:100,
      laps:8,simulationHz:60,continuationHz:30,qualifyingRound:10})){
      assert.equal(config[field],expected,result.file+' '+field);
    }
    for(const run of result.runs){
      validateRun(run);
      const key=pairingKey(run);
      assert(!indexed.has(key),'duplicate race '+key);
      indexed.set(key,{run,config});
    }
  }
  assert.equal(indexed.size,15,'five races for each of three difficulties required');
  for(const difficulty of difficulties)for(const seed of seeds){
    assert.equal([...indexed.values()].filter(({run})=>run.difficulty===difficulty&&run.seed===seed).length,1,
      'missing '+difficulty+' seed '+seed);
  }
  return indexed;
}

// Passes already require a committed progress lead. A quick reversal adds
// a separate measure of the repeated same-pair oscillation in the old AI.
function passMetrics(run){
  const pairKey=pass=>[pass.passer,pass.passed].sort((a,b)=>a-b).join('/');
  const latest=new Map(),pairs=new Set(),playerTargets=new Set();
  let fieldQuick=0,playerQuick=0,fieldFive=0,fieldEight=0,fieldLate=0;
  for(const pass of run.passes){
    const key=pairKey(pass),previous=latest.get(key);
    pairs.add(key);
    if(pass.passer===PLAYER)playerTargets.add(pass.passed);
    if(pass.lap>=run.laps-1)fieldLate++;
    if(previous&&previous.passer!==pass.passer){
      const delay=pass.time-previous.time;
      if(delay<=8)fieldEight++;
      if(delay<=5)fieldFive++;
      if(delay<=3){
        fieldQuick++;
        if(pass.passer===PLAYER||pass.passed===PLAYER)playerQuick++;
      }
    }
    latest.set(key,pass);
  }
  return {uniquePassed:playerTargets.size,repeatPasses:run.player.passes-playerTargets.size,
    fieldDistinctPairs:pairs.size,fieldRepeatPasses:run.passes.length-pairs.size,
    fieldQuickReversals:fieldQuick,playerQuickReversals:playerQuick,
    fieldReversalsWithin5s:fieldFive,fieldReversalsWithin8s:fieldEight,fieldLate};
}

const numericOptional=value=>Number.isFinite(value)?value:null;
function raceMetrics(run){
  const p=run.player,q=run.qualification,s=run.summary;
  const playerMedian=p.medianFlyingLap,opponentMedian=s.opponentMedianFlyingLap;
  const aiQualifierMedian=median(q.rivalTimes);
  return {difficulty:run.difficulty,skill:run.skill,seed:run.seed,driverSeed:run.driverSeed,
    start:p.startPosition,finish:p.finishPosition,gained:p.startPosition-p.finishPosition,
    playerDNF:run.dnf?1:0,finishers:s.finishers,
    qualifyingBest:q.best,opponentQualifyingMedian:aiQualifierMedian,raceTime:p.finishTime,
    playerLap:playerMedian,opponentLap:opponentMedian,fieldLap:s.fieldMedianFlyingLap,
    playerPaceDelta:run.comparison.medianRaceDeltaPercent,
    opponentPaceDelta:Number.isFinite(opponentMedian)?100*(opponentMedian/aiQualifierMedian-1):null,
    passes:p.passes,lost:p.passedBy,...passMetrics(run),
    fieldPasses:s.fieldPasses,leadChanges:s.leadChanges,
    playerLate:s.playerFinalTwoLapPasses+s.playerFinalTwoLapPassedBy,
    sideBySideSeconds:s.playerSideBySideSeconds,closePercent:s.playerClosePercent,
    contacts:s.playerContacts,wallHits:s.playerWallHits,wrecks:s.playerWrecks,
    fieldWrecks:run.rows.reduce((sum,row)=>sum+(row.wrecks??0),0),
    winnerMargin:s.winnerMargin,playerGap:s.playerGapToWinner,firstToTenth:s.firstToTenth,
    playerDraftSeconds:s.playerDraftSeconds,playerBoosts:p.boosts,
    aiBoosts:run.rows.filter(row=>row.id!==39).reduce((sum,row)=>sum+(row.boosts??0),0),
    aiLaneChanges:numericOptional(s.aiLaneChanges),aiIntentChanges:numericOptional(s.aiIntentChanges),
    aiCompletedPasses:numericOptional(s.aiCompletedPasses),aiClearHolds:numericOptional(s.aiClearHolds),
    aiIntents:s.aiIntents??null};
}

const keyFields=new Set(['difficulty','skill','seed','driverSeed','aiIntents']);
function averageGroup(races){
  const columns=Object.keys(races[0]).filter(key=>!keyFields.has(key));
  const values=Object.fromEntries(columns.map(key=>[key,mean(races.map(race=>race[key]))]));
  const states=new Set(races.flatMap(race=>Object.keys(race.aiIntents??{})));
  if(states.size&&races.every(race=>race.aiIntents)){
    values.aiIntents=Object.fromEntries([...states].sort().map(state=>
      [state,mean(races.map(race=>race.aiIntents[state]??0))]));
  }
  return {...values,medianFinish:median(races.map(race=>race.finish)),
    bestFinish:Math.min(...races.map(race=>race.finish)),worstFinish:Math.max(...races.map(race=>race.finish)),
    finishBySeed:races.map(race=>race.finish)};
}

function compareCompetition(baselineFiles,candidateFiles){
  const reference=indexRuns(baselineFiles),candidate=indexRuns(candidateFiles);
  assert.deepEqual([...candidate.keys()].sort(),[...reference.keys()].sort(),'race pairing keys differ');
  const paired=[];
  for(const difficulty of difficulties)for(const seed of seeds){
    const {run:base,config:baseConfig}=[...reference.values()].find(({run})=>run.difficulty===difficulty&&run.seed===seed);
    const {run:next,config:nextConfig}=candidate.get(pairingKey(base));
    assert.equal(next.wearSeed,base.wearSeed,'wear seed changed '+pairingKey(base));
    assert.equal(next.variation,base.variation,'race variation changed '+pairingKey(base));
    assert(close(next.length,base.length),'track length changed '+pairingKey(base));
    for(const file of ['tests/competition-skill-driver.cjs','tests/competition-advanced-driver.cjs']){
      assert.equal(nextConfig.sourceHashes?.[file],baseConfig.sourceHashes?.[file],'player controller changed '+file);
    }
    paired.push({difficulty,seed,baseline:raceMetrics(base),candidate:raceMetrics(next),
      baselinePace:base.pace,candidatePace:next.pace});
  }
  const summaries=difficulties.map(difficulty=>{
    const races=paired.filter(pair=>pair.difficulty===difficulty);
    return {difficulty,skill:skills[difficulty],baseline:averageGroup(races.map(pair=>pair.baseline)),
      candidate:averageGroup(races.map(pair=>pair.candidate))};
  });
  return {track:'parkway',pairs:paired.length,seeds:[...seeds],summaries,paired,
    sources:{baseline:baselineFiles.map(file=>file.file),candidate:candidateFiles.map(file=>file.file)},
    paceChanged:paired.some(pair=>pair.baselinePace!==pair.candidatePace)};
}

function csv(rows){
  const columns=Object.keys(rows[0]);
  const cell=value=>{
    if(value===null||value===undefined)return '';
    const str=typeof value==='number'?value.toFixed(6):String(value);
    return /[",\r\n]/.test(str)?'"'+str.replaceAll('"','""')+'"':str;
  };
  return [columns.join(','),...rows.map(row=>columns.map(key=>cell(row[key])).join(','))].join('\r\n')+'\r\n';
}
function pairedRow(entry){
  const row={difficulty:entry.difficulty,skill:entry.skill??entry.baseline.skill};
  if(entry.seed!==undefined)row.seed=entry.seed;
  for(const [label,metrics] of [['baseline',entry.baseline],['candidate',entry.candidate]]){
    for(const [key,value] of Object.entries(metrics)){
      if(keyFields.has(key)&&key!=='aiIntents')continue;
      row[label+'_'+key]=Array.isArray(value)?value.join(' / '):
        value&&typeof value==='object'?JSON.stringify(value):value;
    }
  }
  return row;
}
const number=(value,places=1)=>Number.isFinite(value)?value.toFixed(places):'—';
const arrow=(a,b,places=1)=>number(a,places)+' → '+number(b,places);

function markdown(report){
  const rows=report.summaries;
  const line=(summary,metrics)=>'| '+summary.difficulty+' | '+metrics.map(([key,places])=>
    arrow(summary.baseline[key],summary.candidate[key],places)).join(' | ')+' |';
  const primary=[['start',1],['finish',1],['playerLap',3],['opponentLap',3],['passes',1],['lost',1],['contacts',1]];
  const secondary=[['uniquePassed',1],['repeatPasses',1],['fieldPasses',1],['fieldQuickReversals',1],['leadChanges',1],['playerLate',1],['winnerMargin',3]];
  const timing=[['qualifyingBest',3],['opponentQualifyingMedian',3],['playerPaceDelta',2],['opponentPaceDelta',2],['playerGap',3],
    ['sideBySideSeconds',1],['playerDraftSeconds',1]];
  const lines=[
    '# Parkway AI comparison',
    '',
    'Five matched race seeds at each difficulty (15 races total per version), using actual qualifying grids.',
    'All numbers are per-race averages unless otherwise noted. Each cell is baseline → candidate.',
    report.paceChanged?'**The candidate changed one or more difficulty pace settings.**':'Difficulty pace settings match the baseline.',
    '',
    '| Difficulty | Start | Finish | Player flying lap (s) | AI flying lap (s) | Player passes | Passes lost | Player contacts |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...rows.map(row=>line(row,primary)),
    '',
    '| Difficulty | Different opponents passed | Repeat player passes | Field passes | Quick field reversals | Lead changes | Player late exchanges | Winner margin (s) |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...rows.map(row=>line(row,secondary)),
    '',
    '| Difficulty | AI slingshots | Distinct field opponent pairs |',
    '|---|---:|---:|',
    ...rows.map(row=>line(row,[['aiBoosts',1],['fieldDistinctPairs',1]])),
    '',
    '| Difficulty | Reverse exchanges within 5 seconds | Within 8 seconds |',
    '|---|---:|---:|',
    ...rows.map(row=>line(row,[['fieldReversalsWithin5s',1],['fieldReversalsWithin8s',1]])),
    '',
    '| Difficulty | Best qualifier (s) | Median AI qualifier (s) | Player race/qualifier Δ % | AI race/qualifier Δ % | Player gap to winner (s) | Player side by side (s) | Player drafting (s) |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...rows.map(row=>line(row,timing)),
    '',
    '**Finish by seed**',
    '',
    '| Difficulty | Baseline finishes | Candidate finishes |',
    '|---|---|---|',
    ...rows.map(row=>'| '+row.difficulty+' | '+row.baseline.finishBySeed.join(', ')+' | '+row.candidate.finishBySeed.join(', ')+' |'),
    '',
    'Candidate field finishers total '+Math.round(rows.reduce((sum,row)=>sum+row.candidate.finishers*5,0))+'/600. '+
      'Player DNFs '+Math.round(rows.reduce((sum,row)=>sum+row.candidate.playerDNF*5,0))+'/15, '+
      'wall hits '+Math.round(rows.reduce((sum,row)=>sum+row.candidate.wallHits*5,0))+'.',
    '',
    'Repeat player passes are additional overtakes of the same opponent. A quick field reversal is the next scored reverse pass for the same pair within three seconds.',
  ];
  if(rows.some(row=>row.candidate.aiLaneChanges!==null||row.candidate.aiIntentChanges!==null||row.candidate.aiIntents)){
    lines.push('', '**Candidate AI planning measurements**', '',
      '| Difficulty | AI lane changes/race | AI intent changes/race |',
      '|---|---:|---:|',
      ...rows.map(row=>'| '+row.difficulty+' | '+number(row.candidate.aiLaneChanges)+' | '+number(row.candidate.aiIntentChanges)+' |'),
      '', 'These measurements are available only when the controller supplies telemetry.');
  }
  return lines.join('\n')+'\n';
}

function writeReport(report,directory){
  fs.mkdirSync(directory,{recursive:true});
  fs.writeFileSync(path.join(directory,'comparison.json'),JSON.stringify(report,null,2)+'\n');
  fs.writeFileSync(path.join(directory,'comparison.csv'),csv(report.summaries.map(pairedRow)));
  fs.writeFileSync(path.join(directory,'comparison-by-race.csv'),csv(report.paired.map(pairedRow)));
  fs.writeFileSync(path.join(directory,'comparison.md'),markdown(report));
}

function main(){
  const options=Object.fromEntries(process.argv.slice(2).filter(arg=>arg.startsWith('--')).map(arg=>arg.slice(2).split('=')));
  const inputs=process.argv.slice(2).filter(arg=>!arg.startsWith('--'));
  assert(inputs.length,'Usage: node tests/competition-compare.cjs <candidate results path>... [--baseline=path] [--out=folder]');
  const baseline=readResults(options.baseline??baselineDefault),candidates=inputs.map(readResults);
  const report=compareCompetition([baseline],candidates);
  const directory=path.resolve(options.out??path.dirname(candidates[0].file));
  writeReport(report,directory);
  console.log(markdown(report));
  console.log('Comparison written to',directory);
}

if(require.main===module)main();
module.exports={readResults,compareCompetition,writeReport,markdown,raceMetrics};
