// Two-lap solo analog driver checks. This exercises the same compiled player
// physics used by the Season qualifier, without the opponent benchmark.
const assert=require('node:assert/strict');
const {api}=require('./race-fixture.cjs');
const {makeTrack}=require('./competition-runner.cjs');
const {createSkillDriver}=require('./competition-skill-driver.cjs');
const {schedule}=require('../game/season.js');

function soloCalibration(track,drive,realism=.65){
  api.level(realism);
  const car=new api.Zc();
  car.resetForRollingStart(track,'AT');
  car.s=car.totalDistance=car.lateral=0;
  car.speed=64;
  car.totalLaps=2;
  car.syncTransform(track);
  const dt=1/60,totals=[0,0],distances=[0,0];
  let time=0,wallHits=0,lastContact=-1,peakLateral=0,minSpeed=Infinity,steerLimit=0,brakeTime=0,fullThrottleTime=0;
  while(car.totalDistance<track.totalLength*2&&time<190){
    const input=drive(car,track,[],dt);
    const previous=car.totalDistance;
    const event=car.update(dt,input,track,false,0);
    const nextTime=time+dt;
    for(let i=0;i<2;i++){
      const line=(i+1)*track.totalLength;
      if(!totals[i]&&previous<line&&car.totalDistance>=line){
        totals[i]=time+dt*(line-previous)/(car.totalDistance-previous);
        distances[i]=car.totalDistance;
      }
    }
    if(event.wallHitIntensity>0&&time-lastContact>.35){wallHits++;lastContact=time;}
    peakLateral=Math.max(peakLateral,Math.abs(car.lateral));
    minSpeed=Math.min(minSpeed,car.speed);
    steerLimit+=dt*(Math.abs(input.steerAxis)>.95);
    brakeTime+=dt*(input.brakeAmount>.05);
    fullThrottleTime+=dt*(input.gasAmount>.95);
    time=nextTime;
  }
  assert(totals[1]>totals[0]&&distances[1]>distances[0],'Solo driver did not finish two laps');
  return {laps:[totals[0],totals[1]-totals[0]],wallHits,peakLateral,minSpeed,steerLimit,brakeTime,fullThrottleTime};
}

if(require.main===module){
  const venues=process.argv.length>2?process.argv.slice(2):[...new Set(schedule.map(event=>event.track))];
  const result=[];
  for(const venue of venues){
    const {track}=makeTrack(venue);
    for(const skill of ['Beginner','Intermediate','Advanced']){
      const sample=soloCalibration(track,createSkillDriver(skill,20261218));
      result.push({venue,skill,...sample});
    }
  }
  console.log(JSON.stringify(result,null,2));
}

module.exports={soloCalibration};
