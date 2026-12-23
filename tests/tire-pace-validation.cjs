// Paired solo flying laps: use the same driver, entry state and course for
// fresh and 55% worn tires. Hold wear fixed to isolate its handling effect.
const {api}=require('./race-fixture.cjs');
const {makeTrack}=require('./competition-runner.cjs');
const {createSkillDriver}=require('./competition-skill-driver.cjs');
const {schedule}=require('../game/season.js');
const {writeFileSync}=require('node:fs');

function fly(venue,wear){
  api.level(.65);
  const {track}=makeTrack(venue),car=new api.Zc(),dt=1/60;
  car.resetForRollingStart(track,'AT');
  car.s=car.totalDistance=car.lateral=0;car.lap=1;car.totalLaps=2;car.checkpointPassed=false;
  car.gear=4;car.speed=car.gearLimit;
  car.raceWear={wear,strength:0};
  const drive=createSkillDriver('Advanced',20261222);
  let lapTime=0,hits=0;const laps=[];
  for(let ticks=0;ticks<Math.ceil(2*track.totalLength/25/dt)&&car.lap<=2;ticks++){
    const result=car.update(dt,drive(car,track,[],dt),track,false,0);
    lapTime+=dt;
    if(result.wallHitIntensity)hits++;
    if(result.lapCompleted){laps.push(lapTime);lapTime=0;}
  }
  return {time:laps[1],hits};
}
const rows=[];
for(const venue of new Set(schedule.map(event=>event.track))){
  const fresh=fly(venue,0),worn=fly(venue,.55);
  const loss=(worn.time/fresh.time-1)*100;
  const row={venue,fresh,worn,loss};rows.push(row);console.log(JSON.stringify(row));
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(rows,null,2));
