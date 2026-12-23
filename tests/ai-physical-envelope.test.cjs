const {test}=require('node:test');
const assert=require('node:assert/strict');
const {api,makePack}=require('./race-fixture.cjs');
const {makeTrack,configureRacecraft,getDrivers}=require('./competition-runner.cjs');
const {racecraftPaceFor}=require('../game/ai-racecraft.js');
const {schedule}=require('../game/season.js');

const venues=[...new Set(schedule.map(event=>event.track))];
const drivers=getDrivers(),dt=1/60,MPH=2.23694;

function flatTrack(venue,difficulty){
  const {track}=makeTrack(venue);
  configureRacecraft(track,drivers,2,'integrated',undefined,difficulty,20261222,1);
  track.rivalPace=racecraftPaceFor(track,difficulty);
  const sample=track.sampleAt(100);
  track.samples=[];
  track.sampleAt=s=>({...sample,s:track.wrapS(s),bank:0,curvature:0});
  return track;
}

test('every rated rival respects the same clean-air gear ceiling on all tracks and difficulties',()=>{
  api.level(.65);
  for(const venue of venues){
    for(const difficulty of ['Easy','Normal','Hard']){
      const track=flatTrack(venue,difficulty);
      for(const transmission of ['AT','MT']){
        const player=new api.Zc();
        player.resetForRollingStart(track,transmission);
        player.gear=4;
        const physicalTop=player.gearLimit;
        const pack=makePack(track);
        let fastest=0;
        for(const car of pack.cars){
          Object.assign(car,{s:100,totalDistance:100,lateral:0,targetLateral:0,speed:physicalTop,laneTimer:1e6});
          const solo=Object.create(Object.getPrototypeOf(pack));
          Object.assign(solo,{cars:[car],variation:.9,incidentAt:Infinity,mistake:-1,tow:new Float64Array(39),lateralSpeed:new Float64Array(39)});
          const dummy={s:100,totalDistance:100,speed:car.speed,lateral:100,lateralVel:0,transmission,finished:true,crash:{height:0}};
          for(let i=0;i<120;i++){
            solo.driveRival(dt,car,dummy,0,track,track.roadHalfWidth-2);
            assert(car.speed<=physicalTop+.05,`${venue} ${difficulty} ${transmission}: AI ${car.id} ${car.speed*MPH} MPH versus player ${physicalTop*MPH}`);
          }
          fastest=Math.max(fastest,car.speed);
        }
        assert(fastest<=physicalTop+.05);
      }
    }
  }
});

test('AI and player both travel the appropriate inside or outside lane distance at the same road speed',()=>{
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  for(const venue of venues){
    const {track}=makeTrack(venue);
    configureRacecraft(track,drivers,2,'integrated',undefined,'Normal',20261222,1);
    const pack=makePack(track);
    const sample=track.samples.reduce((best,point)=>Math.abs(point.curvature)>Math.abs(best.curvature)?point:best);
    for(const lateral of [-5,5]){
      const car=pack.cars[0];Object.assign(car,{s:sample.s,totalDistance:sample.s,lateral,speed:80});
      const precise=track.sampleAt(car.s);
      const k=track.ironworks?precise.curvature/(1-.64*precise.curvature*lateral*Math.cos(precise.bank)):precise.curvature;
      const expected=80*dt*(1+clamp(k*lateral*.48,-.04,.04));
      pack.advance(car,track,dt);
      assert(Math.abs((car.totalDistance-sample.s)-expected)<1e-7,`${venue} incorrect lane-distance ratio`);
    }
  }
});
