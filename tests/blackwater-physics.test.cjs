const assert=require('node:assert/strict');
const {test}=require('node:test');
const {api,makePack}=require('./race-fixture.cjs');
const {makeTrack,configureRacecraft,getDrivers}=require('./competition-runner.cjs');
const {racecraftPaceFor}=require('../game/ai-racecraft.js');
const drafting=require('../game/drafting.js');
const MPH=2.23694,dt=1/60;

function blackwater(){
  api.level(.65);
  const {track}=makeTrack('black');
  configureRacecraft(track,getDrivers(),4,'integrated',undefined,'Normal',20261222,1);
  track.rivalPace=racecraftPaceFor(track,'Normal');
  return track;
}
function measure(track,car,step){
  let elapsed=0,first=0,straight=0,apex=0,straightSamples=0,apexSamples=0;
  while(car.totalDistance<2*track.totalLength&&elapsed<180){
    step();elapsed+=dt;
    assert(Number.isFinite(car.speed)&&Number.isFinite(car.lateral)&&Number.isFinite(car.s));
    if(car.totalDistance<track.totalLength)continue;
    if(!first)first=elapsed;
    const curvature=Math.abs(track.sampleAt(car.s).curvature);
    if(curvature<.00085){straight=Math.max(straight,car.speed*MPH);straightSamples++;}
    if(curvature>.0042){apex=Math.max(apex,car.speed*MPH);apexSamples++;}
  }
  assert(car.totalDistance>=2*track.totalLength&&straightSamples>60&&apexSamples>60);
  return {seconds:elapsed-first,straight,apex,wear:car.raceWear?.wear,overheated:car.draftRun?.overheated};
}

function player(track,wear,withDraft=false,wearProfile=false){
  const car=new api.Zc();car.resetForRollingStart(track,'AT');
  Object.assign(car,{s:0,totalDistance:0,lateral:0,speed:64,gear:4});
  if(wearProfile)car.raceWear=api.raceWearProfile(101,39,.65,track.totalLength,4,true);
  else if(wear)car.raceWear={wear,strength:0};
  if(withDraft)car.draftRun=drafting.create(.65,39,{},track);
  return measure(track,car,()=>{
    const sample=track.sampleAt(car.s+13);
    const demand=sample.curvature*.30*car.speed**2+Math.sin(sample.bank)*9.81;
    const steer=Math.max(-1,Math.min(1,demand/(15.2*1.1)-car.lateral*.17-car.lateralVel*.19));
    if(withDraft){
      const leader={id:0,s:track.wrapS(car.s+11),speed:car.speed,lateral:car.lateral,crash:{}};
      drafting.scan(car.draftRun,car,[leader],null,track.totalLength);
    }
    const event=car.update(dt,{steerAxis:steer,gasAmount:1,brakeAmount:0,selectedGear:4},track,false,car.draftRun?.strength??0);
    assert.equal(event.wallHitIntensity,0);
  });
}

function rival(track,id,wear,wearProfile=false){
  const pack=makePack(track),car=pack.cars.find(c=>c.id===id);
  Object.assign(car,{s:0,totalDistance:0,lateral:0,targetLateral:0,speed:64,laneTimer:1e6,crash:{height:0}});
  if(wearProfile)car.raceWear=api.raceWearProfile(101,id,.65,track.totalLength,4,false,track.aiDayProfiles[id]);
  else if(wear)car.raceWear={wear,strength:0};
  const solo=Object.create(Object.getPrototypeOf(pack));
  Object.assign(solo,{cars:[car],variation:.9,incidentAt:Infinity,mistake:-1,tow:new Float64Array(39),lateralSpeed:new Float64Array(39)});
  const dummy={s:0,totalDistance:0,speed:64,lateral:100,lateralVel:0,transmission:'AT',finished:true};
  return measure(track,car,()=>{
    Object.assign(dummy,{s:car.s,totalDistance:car.totalDistance,speed:car.speed});
    solo.driveRival(dt,car,dummy,0,track,track.roadHalfWidth-2);
    solo.advance(car,track,dt);
  });
}

test('Blackwater full-throttle laps use common player and AI speed limits',()=>{
  const track=blackwater();
  const clean=player(track,0),tow=player(track,0,true);
  // A finite straight nearly reaches the 205 mph equilibrium; the shared
  // taper no longer snaps the actual car instantly to the ceiling.
  assert(clean.straight>=204.75&&clean.straight<=205.03);
  assert(clean.apex>=196&&clean.apex<=203);
  assert.equal(tow.overheated,true,'a full lap in the same close wake must overheat');
  assert(Math.abs(tow.straight-(clean.straight+4.2-5))<.25,`heat-adjusted draft speed ${tow.straight}`);
  assert(tow.apex<=clean.apex+.2,'continuous overheating erodes the cornering speed gain');

  // Test every career-rated rival, including the 1.113 rating whose old
  // solo speed was over 221 MPH before accounting for draft.
  for(let id=0;id<39;id++){
    const ai=rival(track,id,0);
    assert(ai.straight<=clean.straight+.1,`rival ${id} exceeded player clean-air ceiling`);
    assert(ai.apex<=clean.apex+1,`rival ${id} exceeded player banked corner ceiling`);
  }
  const fastest=track.aiPerformance.slice(0,39).indexOf(Math.max(...track.aiPerformance.slice(0,39)));
  const wornPlayer=player(track,.35),wornRival=rival(track,fastest,.35);
  assert(wornPlayer.apex<clean.apex-6);
  assert(wornRival.apex<=wornPlayer.apex+1&&wornRival.straight<=wornPlayer.straight+.3);
  const playerWear=player(track,0,false,true).wear,rivalWear=rival(track,fastest,0,true).wear;
  assert(Math.abs(playerWear-rivalWear)<.04,'equivalent neutral driving should consume comparable tyres');
});
