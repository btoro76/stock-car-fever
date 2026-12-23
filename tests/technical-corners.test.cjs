const {test}=require('node:test');
const assert=require('node:assert/strict');
const {api}=require('./race-fixture.cjs');
const {makeTrack}=require('./competition-runner.cjs');
const {createSkillDriver}=require('./competition-skill-driver.cjs');

const dt=1/60,MPH=2.23694;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

function timedLap(venue,realism,mode){
  api.level(realism);
  const {track}=makeTrack(venue),car=new api.Zc();
  car.resetForRollingStart(track,'AT');
  Object.assign(car,{s:0,totalDistance:0,lateral:0,lateralVel:0,speed:64,gear:4,totalLaps:2});
  const drive=createSkillDriver('Advanced',20261223);
  let pulse=0,cooldown=0;
  let elapsed=0,crossing=null,wallHits=0,brakeSeconds=0,qualitySeconds=0,straight=0,cornerSpeed=0,cornerSamples=0,maximumBonus=0,maxAutomaticDecel=0,maxRoadDecel=0,maxExitAccel=0,minCornerSpeed=Infinity,doglegMinimum=Infinity;
  while(car.totalDistance<2*track.totalLength&&elapsed<180){
    const control=drive(car,track,[],dt);
    let input=mode==='flat'?{...control,gasAmount:1,brakeAmount:0}:control;
    if(mode==='grip'||mode==='drift'){
      // Matched conservative entry strategy on the banked oval. The two
      // controllers differ only in a properly timed brake tap and release.
      let target=100;
      for(let ahead=0;ahead<=300;ahead+=15){
        const sample=track.sampleAt(car.s+ahead);
        const k=Math.abs(sample.curvature*(track.cornerDemandScale??.30));
        if(k<.00005)continue;
        const budget=13.4*Math.cos(sample.bank)-Math.sign(sample.curvature)*Math.sin(sample.bank)*9.81;
        target=Math.min(target,Math.sqrt(Math.max(4,budget)/k+9*Math.max(0,ahead-car.speed*.30)));
      }
      const current=track.sampleAt(car.s),look=track.sampleAt(car.s+Math.max(7,car.speed*.16));
      const edge=track.roadHalfWidth-Math.abs(car.lateral),error=target-car.speed;
      const straight=Math.abs(car.steerInput)<.23&&Math.abs(control.steerAxis)<.23&&Math.abs(current.curvature)<.0014;
      let brake=clamp((-error-1.1)*.11,0,straight?.75:.17);
      let gas=brake>0?0:clamp(.45+error*.30,0,1);
      if(mode==='drift'){
        cooldown=Math.max(0,cooldown-dt);
        const opportunity=Math.abs(current.curvature)>.00325&&Math.abs(look.curvature)>.00325&&
          current.curvature*car.steerInput>0&&Math.abs(car.steerInput)>.4&&current.curvature*control.steerAxis>0&&Math.abs(control.steerAxis)>.45;
        if(cooldown===0&&pulse===0&&!car.isDrifting&&!car.wallRecovery&&car.speed>62&&edge>4&&error>-7&&Math.abs(car.lateralVel)<3.5&&opportunity){pulse=.10;cooldown=2.75;}
        if(pulse>0){pulse=Math.max(0,pulse-dt);gas=0;brake=Math.max(brake,.56);}
        else if(car.isDrifting&&edge>3.5&&error>-4){gas=Math.max(.65,gas);brake=0;}
      }
      input={steerAxis:control.steerAxis,gasAmount:gas,brakeAmount:brake};
    }
    const beforeSpeed=car.speed,beforeLateral=car.lateral;
    const event=car.update(dt,input,track,false,0);
    elapsed+=dt;
    if(event.wallHitIntensity>0)wallHits++;
    if(car.totalDistance<track.totalLength)continue;
    crossing??=elapsed;
    if(input.brakeAmount>.05)brakeSeconds+=dt;
    if(input.gasAmount>.95&&input.brakeAmount<.05&&!event.wallHitIntensity&&!car.wallRecovery&&!car.crash.flying){
      maxAutomaticDecel=Math.max(maxAutomaticDecel,(beforeSpeed-car.speed)/dt);
      // Severe sideways skids still consume speed even on pavement. This
      // bound measures the normal grip envelope before loss of control.
      if(Math.abs(beforeLateral)<=track.roadHalfWidth&&Math.abs(car.lateral)<=track.roadHalfWidth&&
        Math.abs(car.driftAngle)<.37&&car.rearSlip<.82){
        maxRoadDecel=Math.max(maxRoadDecel,(beforeSpeed-car.speed)/dt);
      }
    }
    if(!event.wallHitIntensity&&!car.wallRecovery&&!car.crash.flying&&!car.engineRecovery&&car.gear>=3&&beforeSpeed*MPH>=120&&
      Math.abs(beforeLateral)<=track.roadHalfWidth&&Math.abs(car.lateral)<=track.roadHalfWidth){
      maxExitAccel=Math.max(maxExitAccel,(car.speed-beforeSpeed)*MPH/dt);
    }
    if(car.controlledDriftQuality>.05)qualitySeconds+=dt;
    maximumBonus=Math.max(maximumBonus,car.controlledDriftBonusMph);
    const curvature=Math.abs(track.sampleAt(car.s).curvature);
    if(curvature<.0005)straight=Math.max(straight,car.speed*MPH);
    if(curvature>.0045){cornerSpeed+=car.speed*MPH;cornerSamples++;minCornerSpeed=Math.min(minCornerSpeed,car.speed*MPH);}
    if(venue==='hot-stampede'&&((car.s>=150&&car.s<=225)||(car.s>=2180&&car.s<=2250))){
      doglegMinimum=Math.min(doglegMinimum,car.speed*MPH);
    }
  }
  assert(car.totalDistance>=2*track.totalLength,'both timed laps must finish');
  assert(cornerSamples>0);
  return {lapSeconds:elapsed-crossing,wallHits,brakeSeconds,qualitySeconds,maximumBonus,
    straight,cornerAverage:cornerSpeed/cornerSamples,maxAutomaticDecel,maxRoadDecel,maxExitAccel,minCornerSpeed,doglegMinimum};
}

test('Moonshine rewards a timed drift and punishes flat-out cornering',()=>{
  for(const venue of ['hot-moonshine']){
    for(const realism of [.70,.75]){
      const flat=timedLap(venue,realism,'flat'),controlled=timedLap(venue,realism,'advanced');
      assert.equal(controlled.wallHits,0,venue);
      assert(controlled.brakeSeconds>1&&controlled.qualitySeconds>.5,`${venue} must actually brake and drift`);
      assert(controlled.maximumBonus>0&&controlled.maximumBonus<=3,venue);
      assert(controlled.straight-controlled.cornerAverage>12,`${venue} corner speed must drop below its straight`);
      assert(flat.lapSeconds-controlled.lapSeconds>.25,`${venue} at ${realism} must reward technical corner entry`);
      assert(flat.maxAutomaticDecel<12&&controlled.maxAutomaticDecel<12,
        `${venue} must not impose emergency braking without braking input or contact`);
      assert(flat.maxRoadDecel<7.5&&controlled.maxRoadDecel<7.5,
        `${venue} must slow progressively on clean pavement`);
      assert(flat.maxExitAccel<17&&controlled.maxExitAccel<17,
        `${venue} must not have a lower-gear rocket launch after an ordinary turn`);
      console.log(`${venue} ${realism}: flat ${flat.lapSeconds.toFixed(2)}s, controlled ${controlled.lapSeconds.toFixed(2)}s, drift ${controlled.qualitySeconds.toFixed(1)}s, straight ${controlled.straight.toFixed(1)} MPH, corner ${controlled.cornerAverage.toFixed(1)} MPH`);
    }
  }
});

test('Stampede retains the fast banked oval and smooth dogleg speed of the original handling',()=>{
  for(const realism of [.70,.75]){
    const venue='hot-stampede';
    const {track}=makeTrack(venue);
    assert.equal(track.cornerDemandScale,.30);
    const flat=timedLap(venue,realism,'flat'),controlled=timedLap(venue,realism,'advanced');
    assert.equal(flat.wallHits+controlled.wallHits,0);
    assert(flat.cornerAverage>187&&flat.straight-flat.cornerAverage<8,
      'high banking should support close to straightaway speed');
    assert(flat.doglegMinimum>180,`unexpected automatic dogleg slowdown to ${flat.doglegMinimum} MPH`);
    assert(controlled.cornerAverage>181,'ordinary planned braking must preserve the fast oval');
    assert(flat.maxRoadDecel<5&&controlled.maxRoadDecel<6,'ordinary cornering must not impose emergency braking');
    assert(flat.maxExitAccel<10&&controlled.maxExitAccel<17,'normal driving must not experience a rocket launch');
    assert(flat.lapSeconds>=26&&flat.lapSeconds<=29,'original high-speed oval lap range');
    console.log(`Stampede ${realism}: flat ${flat.lapSeconds.toFixed(2)}s, planned ${controlled.lapSeconds.toFixed(2)}s, dogleg minimum ${flat.doglegMinimum.toFixed(1)} MPH, corner average ${flat.cornerAverage.toFixed(1)} MPH`);
  }
});

test('third-to-fourth acceleration stays continuous on Moonshine technical turn exits',()=>{
  for(const venue of ['hot-moonshine'])for(const realism of [.70,.75]){
    api.level(realism);
    const {track}=makeTrack(venue),car=new api.Zc();car.resetForRollingStart(track,'AT');
    const position=venue==='hot-stampede'?260:1040;
    Object.assign(car,{s:position,totalDistance:position,lateral:0,lateralVel:0,speed:145/MPH,gear:3,totalLaps:2});
    const drive=createSkillDriver('Advanced',20261223),step=1/120;
    let previousAcceleration=0,shifted=false;
    for(let frame=0;frame<210;frame++){
      const before=car.speed,gear=car.gear;
      const event=car.update(step,{...drive(car,track,[],step),gasAmount:1,brakeAmount:0},track,false,0);
      const acceleration=(car.speed-before)*MPH/step;
      assert.equal(event.wallHitIntensity,0,venue);
      assert(acceleration<17,`${venue} excessive acceleration ${acceleration}`);
      if(gear===3&&car.gear===4){
        assert(Math.abs(acceleration-previousAcceleration)<2,`${venue} acceleration jumped at fourth gear`);
        shifted=true;
      }
      previousAcceleration=acceleration;
    }
    assert(shifted,`${venue} must actually shift through fourth gear during the test`);
  }
});

test('actual wreck and landing retain rapid recovery at both technical venues',()=>{
  for(const venue of ['hot-stampede','hot-moonshine'])for(const realism of [.70,.75]){
    api.level(realism);
    const {track}=makeTrack(venue),car=new api.Zc(),sample=track.sampleAt.bind(track),step=1/120;
    // Isolate the physical wall impact and subsequent engine recovery from the next bend.
    track.sampleAt=distance=>({...sample(distance),curvature:0,bank:0});
    car.resetForRollingStart(track,'AT');
    Object.assign(car,{s:0,totalDistance:0,speed:185/MPH,gear:4,totalLaps:100,lateral:track.wallOffset-1.16,lateralVel:23});
    const hit=car.update(step,{gasAmount:1,brakeAmount:0,steerAxis:1},track,false,0);
    assert.equal(hit.wallHitIntensity,1);assert.equal(car.crash.vehicleDamage,10);assert(car.crash.flying);
    let restored=false,landed=false;
    for(let frame=0;frame<120*7;frame++){
      const wasFlying=car.crash.flying;
      const steerAxis=clamp(-car.lateral*.28-car.lateralVel*.2,-1,1);
      car.update(step,{gasAmount:1,brakeAmount:0,steerAxis},track,false,0);
      if(wasFlying&&!car.crash.flying){landed=true;assert(car.engineRecovery>0);}
      if(landed&&!car.crash.flying&&!car.wallRecovery&&car.speed*MPH>=185)restored=true;
    }
    assert(landed&&restored,`${venue} must recover to 185mph within seven seconds of the actual crash`);
  }
});
