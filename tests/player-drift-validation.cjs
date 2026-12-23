// Timed, solo, ordinary analog-control laps. Observe whether real drifts earn
// the new corner bonus; do not inject a drift or alter the controller's input.
const {api}=require('./race-fixture.cjs');
const {makeTrack}=require('./competition-runner.cjs');
const {createSkillDriver}=require('./competition-skill-driver.cjs');
const {schedule}=require('../game/season.js');
const fs=require('node:fs');
const path=require('node:path');

const dt=1/60, rows=[];
for(const venue of new Set(schedule.map(event=>event.track))){
  api.level(.65);
  const {track}=makeTrack(venue);
  const car=new api.Zc();car.resetForRollingStart(track,'AT');
  car.s=car.totalDistance=car.lateral=0;car.lap=1;car.totalLaps=3;car.checkpointPassed=false;
  car.raceWear=api.raceWearProfile(20261222,39,.65,track.totalLength,3,true);
  const drive=createSkillDriver('Advanced',20261222);
  let driftMs=0,controlledDriftMs=0,maximumBonusMph=0,wallContacts=0,lapTime=0;
  const laps=[];
  for(let i=0;i<Math.ceil(3*track.totalLength/25/dt)&&car.lap<=3;i++){
    const result=car.update(dt,drive(car,track,[],dt),track,false,0);
    lapTime+=dt;
    if(car.isDrifting)driftMs+=dt*1000;
    if(car.controlledDriftBonusMph>0)controlledDriftMs+=dt*1000;
    maximumBonusMph=Math.max(maximumBonusMph,car.controlledDriftBonusMph??0);
    if(result.wallHitIntensity)wallContacts++;
    if(result.lapCompleted){laps.push({seconds:lapTime,wear:car.raceWear.wear});lapTime=0;}
  }
  const row={venue,laps,driftMs:Math.round(driftMs),controlledDriftMs:Math.round(controlledDriftMs),maximumBonusMph,wallContacts};
  rows.push(row);console.log(JSON.stringify(row));
}
const destination=process.argv[2];
if(destination)fs.writeFileSync(path.resolve(destination),JSON.stringify(rows,null,2));
