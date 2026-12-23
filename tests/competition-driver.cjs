// Deterministic analog reference driver for competition diagnostics. It uses
// the road geometry and the traffic visible around the car, with no access to
// difficulty, race results, opponent pace settings or future race state.
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function signedDelta(from,to,length){
  let delta=to-from;
  if(delta>length*.5)delta-=length;
  if(delta<-length*.5)delta+=length;
  return delta;
}

// Plan for curves using the game world's compressed road curvature, bank and
// the player's current tire condition. Distances are fixed in world metres.
function cornerSpeed(player,track){
  const wear=player.raceWear?.wear||0;
  // Keep steering headroom. The player still has to correct understeer and
  // lateral motion; treating peak grip as continuously usable causes wall hits.
  const usefulGrip=12.9*(1-.14*wear);
  let target=100;
  for(const distance of [0,16,36,60,90,125,165]){
    const sample=track.sampleAt(player.s+distance);
    const bend=track.cornerDemandScale>.30?(2*sample.curvature+track.sampleAt(player.s+distance-12).curvature+track.sampleAt(player.s+distance+12).curvature)*.25:sample.curvature;
    const curvature=bend*(track.cornerDemandScale??.30);
    if(Math.abs(curvature)<.00004)continue;
    const bankForce=Math.sin(sample.bank)*9.81;
    const budget=usefulGrip*Math.cos(sample.bank)-Math.sign(curvature)*bankForce;
    const turnSpeed=Math.sqrt(Math.max(4,budget)/Math.abs(curvature));
    // Leave braking distance and a small allowance for reaction/steer lag.
    const allowance=Math.max(0,distance-player.speed*.60);
    target=Math.min(target,Math.sqrt(turnSpeed**2+2*12.5*allowance));
  }
  return target;
}

function nearbyCars(player,track,cars,previous,interval){
  return cars.map(car=>{
    const prior=previous.get(car.id);
    const lateralVelocity=prior!==undefined?clamp((car.lateral-prior)/interval,-5,5):0;
    previous.set(car.id,car.lateral);
    return {gap:signedDelta(player.s,car.s,track.totalLength),speed:car.speed,lateral:car.lateral,
      lateralVelocity,airborne:car.crash?.height>1.6};
  }).filter(car=>!car.airborne&&car.gap>=-35&&car.gap<=95);
}

function predictedLane(player,lane,seconds){
  // Approximate the ordinary steering actuator's response. This is used only
  // to reject unsafe lane changes; it never moves the simulated car.
  return player.lateral+clamp(lane-player.lateral,-6*seconds,6*seconds);
}

function assessLane(player,lane,traffic,curveTarget,currentLane,turn){
  let safeSpeed=curveTarget,risk=0;
  for(const car of traffic){
    const lateral=car.lateral+clamp(car.lateralVelocity*.45,-1.8,1.8);
    if(car.gap>0&&Math.abs(lane-lateral)<3.0){
      const margin=car.gap-9;
      const following=car.speed+clamp(margin*.65,-8,24);
      safeSpeed=Math.min(safeSpeed,following);
    }
    // During a proposed lane change, account for vehicles in the path as well
    // as the destination. Near overlap is much more expensive than waiting.
    for(const seconds of [.3,.65,1,1.45]){
      const futureGap=car.gap+(car.speed-player.speed)*seconds;
      const otherLane=car.lateral+clamp(car.lateralVelocity*seconds,-2.25,2.25);
      const separation=Math.abs(predictedLane(player,lane,seconds)-otherLane);
      if(Math.abs(futureGap)<10&&separation<3.0){
        risk+=Math.max(0,10-Math.abs(futureGap))*Math.max(0,3-separation)*.7;
      }
    }
  }
  // A slight inside preference preserves room if the car runs wide under
  // cornering load; it is a safety margin, not a circuit-specific line.
  const outside=Math.max(0,-Math.sign(turn)*lane);
  const curvePenalty=outside*clamp(Math.abs(turn)*180,0,1.25);
  const score=safeSpeed-risk-.32*Math.abs(lane-player.lateral)-.09*Math.abs(lane)
    -.16*Math.abs(lane-currentLane)-curvePenalty;
  return {lane,safeSpeed,score};
}

function createCompetitionDriver(){
  let lane=0,planTimer=0,speedTarget=100,initialized=false,elapsed=0;
  const previous=new Map();
  return function drive(player,track,cars,dt=1/60){
    if(!initialized){lane=player.lateral;initialized=true;}
    elapsed+=dt;planTimer-=dt;
    const margin=Math.max(3.8,track.roadHalfWidth-4.8);
    if(planTimer<=0){
      const interval=Math.max(dt,elapsed);
      const traffic=nearbyCars(player,track,cars,previous,interval);
      const curveTarget=cornerSpeed(player,track);
      const turn=track.sampleAt(player.s+Math.max(12,player.speed*.45)).curvature;
      const options=[-margin,-margin*.5,0,margin*.5,margin,lane,clamp(player.lateral,-margin,margin)];
      let best=null;
      for(const candidate of options){
        const test=assessLane(player,candidate,traffic,curveTarget,lane,turn);
        if(!best||test.score>best.score)best=test;
      }
      lane=best.lane;speedTarget=best.safeSpeed;
      elapsed=0;planTimer=.15;
    }

    // Immediate braking also covers sudden changes between planning updates.
    // Predict our own short-term lateral position while passing.
    let target=speedTarget;
    for(const car of cars){
      const gap=signedDelta(player.s,car.s,track.totalLength);
      if(gap<=0||gap>34||car.crash?.height>1.6)continue;
      const sameLane=Math.abs(predictedLane(player,lane,.20)-car.lateral)<2.8;
      if(sameLane)target=Math.min(target,car.speed+clamp((gap-8)*.8,-10,22));
    }
    // If the steering response is running out of lateral road, lift and brake
    // while correcting. This same recovery applies to either side on any track.
    const edgeRoom=track.roadHalfWidth-Math.abs(player.lateral);
    const outwardSpeed=Math.sign(player.lateral)*player.lateralVel;
    if(edgeRoom<5.5&&outwardSpeed>1.5){
      const recovery=clamp((5.5-edgeRoom)*1.3+outwardSpeed*.75,2,12);
      target=Math.min(target,player.speed-recovery);
    }

    // Apply ordinary analog controls using curvature feedforward and lateral
    // feedback, like the existing race regression tests.
    const sample=track.sampleAt(player.s+Math.max(7,player.speed*.16));
    const curvature=track.ironworks?sample.curvature/(1-.64*sample.curvature*player.lateral*Math.cos(sample.bank)):sample.curvature;
    const demand=curvature*(track.cornerDemandScale??.30)*player.speed**2+Math.sin(sample.bank)*9.81;
    const correction=(lane-player.lateral)*.17-player.lateralVel*.19;
    const steerAxis=clamp(demand/16.72+correction,-1,1);
    const error=target-player.speed;
    const gasAmount=clamp(.37+error*.24,0,1);
    const brakeAmount=clamp((-error-1.7)*.075,0,.85);
    return {steerAxis,gasAmount:brakeAmount>0?0:gasAmount,brakeAmount};
  };
}

module.exports={createCompetitionDriver};
