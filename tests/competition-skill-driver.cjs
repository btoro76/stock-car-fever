// Seeded player inputs for the qualified competition protocol. These profiles
// share one controller, car and physics in qualifying and the race.
const {createAdvancedDriver,advancedProfile}=require('./competition-advanced-driver.cjs');
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

const skillProfiles=Object.freeze({
  Beginner:Object.freeze({
    grip:9.6,blendedGrip:1.15,planningInterval:.35,reaction:1.05,brakingBudget:9.5,lookahead:185,
    edgeMargin:5.8,followingGap:12,passingCost:.48,steeringCorrection:.15,
    throttleResponse:.9,steeringNoise:.018,timingNoise:.15,draftPatience:.14
  }),
  Intermediate:Object.freeze({
    grip:11.1,blendedGrip:1.18,planningInterval:.21,reaction:.80,brakingBudget:11.2,lookahead:185,
    edgeMargin:5.0,followingGap:9.5,passingCost:.27,steeringCorrection:.19,
    throttleResponse:2.6,steeringNoise:.008,timingNoise:.09,draftPatience:.56
  }),
  Advanced:advancedProfile
});

function randomSource(seed){
  let state=seed>>>0;
  return ()=>(state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
}

function signedDelta(from,to,length){
  let distance=to-from;
  if(distance>length*.5)distance-=length;
  if(distance<-length*.5)distance+=length;
  return distance;
}

function cornerSpeed(player,track,profile,reactionBias){
  // At the competition's 65% realism, the car retains some arcade
  // steering authority in addition to its tyre-limited model. The
  // Parkway reference controller stays on the original calibration.
  const parkway=track.id==='parkway'||(!track.id&&!track.ironworks);
  const blendedGrip=parkway?1:profile.blendedGrip;
  const grip=profile.grip*blendedGrip*(1-.14*(player.raceWear?.wear||0));
  const latency=profile.reaction+reactionBias;
  let target=100;
  for(const distance of [0,16,36,60,90,125,profile.lookahead]){
    const sample=track.sampleAt(player.s+distance);
    const bend=track.cornerDemandScale>.30?(2*sample.curvature+track.sampleAt(player.s+distance-12).curvature+track.sampleAt(player.s+distance+12).curvature)*.25:sample.curvature;
    const laneCurvature=track.ironworks?bend/(1-.64*bend*player.lateral*Math.cos(sample.bank)):bend;
    const curvature=laneCurvature*(track.cornerDemandScale??.30);
    if(Math.abs(curvature)<.00004)continue;
    const force=Math.sin(sample.bank)*9.81;
    const budget=grip*Math.cos(sample.bank)-Math.sign(curvature)*force;
    const turnSpeed=Math.sqrt(Math.max(4,budget)/Math.abs(curvature));
    const allowance=Math.max(0,distance-player.speed*latency);
    target=Math.min(target,Math.sqrt(turnSpeed**2+2*profile.brakingBudget*allowance));
  }
  return target;
}

function trafficNear(player,track,cars,prior,interval){
  return cars.map(car=>{
    const before=prior.get(car.id);
    const lateralVelocity=before!==undefined?clamp((car.lateral-before)/interval,-5,5):0;
    prior.set(car.id,car.lateral);
    return {id:car.id,gap:signedDelta(player.s,car.s,track.totalLength),
      speed:car.speed,lateral:car.lateral,lateralVelocity,airborne:car.crash?.height>1.6||car.crash?.flying};
  }).filter(car=>!car.airborne&&car.gap>=-40&&car.gap<=95);
}

function lateralAt(player,lane,seconds){
  return player.lateral+clamp(lane-player.lateral,-6*seconds,6*seconds);
}

function assessLane(player,lane,traffic,target,previousLane,turn,profile){
  let safeSpeed=target,risk=0,clearTransition=true;
  for(const car of traffic){
    const lateral=car.lateral+clamp(car.lateralVelocity*.45,-1.8,1.8);
    if(car.gap>0&&Math.abs(lane-lateral)<3){
      safeSpeed=Math.min(safeSpeed,car.speed+clamp((car.gap-profile.followingGap)*.65,-8,24));
    }
    for(const seconds of [.3,.65,1,1.45]){
      const futureGap=car.gap+(car.speed-player.speed)*seconds;
      const otherLane=car.lateral+clamp(car.lateralVelocity*seconds,-2.25,2.25);
      const separation=Math.abs(lateralAt(player,lane,seconds)-otherLane);
      if(Math.abs(futureGap)<10&&separation<3){
        risk+=Math.max(0,10-Math.abs(futureGap))*Math.max(0,3-separation)*.7;
      }
      // Do not steer into a nearby overlapping car. Moving away from one
      // is still allowed, and following/braking remains an available option.
      if(Math.abs(futureGap)<8&&separation<3&&separation+.1<Math.abs(player.lateral-otherLane)){
        clearTransition=false;
      }
    }
  }
  const curvePenalty=Math.max(0,-Math.sign(turn)*lane)*clamp(Math.abs(turn)*180,0,1.25);
  // The track center is the common clear-road line for qualifying and racing.
  // Its preference must outweigh the lane-change costs when the route is safe,
  // otherwise an arbitrary grid lane can become a permanent driving strategy.
  const score=safeSpeed-risk-profile.passingCost*Math.abs(lane-player.lateral)
    -.9*Math.abs(lane)-.16*Math.abs(lane-previousLane)-curvePenalty;
  return {lane,safeSpeed,score,clearTransition};
}

function passingLane(player,traffic,lead,margin,profile){
  const choices=[-1,1].map(direction=>clamp(lead.lateral+direction*5.5,-margin,margin));
  const usable=choices.filter(lane=>Math.abs(lane-lead.lateral)>=3.4);
  const clear=usable.filter(lane=>traffic.every(car=>{
    if(car.id===lead.id)return true;
    return [.35,.7,1.15,1.8].every(seconds=>{
      const gap=car.gap+(car.speed-player.speed)*seconds;
      const otherLane=car.lateral+clamp(car.lateralVelocity*seconds,-2.25,2.25);
      return Math.abs(gap)>=profile.followingGap||Math.abs(lateralAt(player,lane,seconds)-otherLane)>=3;
    });
  }));
  clear.sort((a,b)=>Math.abs(a-player.lateral)-Math.abs(b-player.lateral));
  return clear[0]??null;
}

function chooseDraftLead(player,traffic,target,margin,profile){
  return traffic.filter(car=>{
    const closing=player.speed-car.speed;
    if(!(car.gap>=11&&car.gap<=34&&car.speed>=54&&Math.abs(car.lateral-player.lateral)<=3.4
      &&closing<=7&&closing>=-4&&car.gap>=9+Math.max(0,closing)*1.6
      &&target>=car.speed+1.5))return false;
    return passingLane(player,traffic,car,margin,profile)!==null;
  }).sort((a,b)=>Math.abs(a.gap-15)-Math.abs(b.gap-15))[0]??null;
}

function createSkillDriver(skill,driverSeed=1){
  if(skill==='Advanced')return createAdvancedDriver(driverSeed);
  const profile=skillProfiles[skill];
  if(!profile)throw Error('Unknown skill: '+skill);
  const noiseRandom=randomSource(driverSeed);
  const tacticRandom=randomSource(driverSeed^0x9e3779b9);
  let lane=0,speedTarget=100,planTimer=0,planElapsed=0,steeringBias=0,reactionBias=0;
  let biasTimer=0,throttle=0,initialized=false;
  let pursuit=null,passLane=null,attemptTime=0,draftCooldown=0;
  const prior=new Map();

  return function drive(player,track,cars,dt=1/60){
    if(!initialized){lane=player.lateral;initialized=true;}
    biasTimer-=dt;
    if(biasTimer<=0){
      // Bounded timing and steering variation is held over a maneuver.
      steeringBias=(noiseRandom()*2-1)*profile.steeringNoise;
      reactionBias=(noiseRandom()*2-1)*profile.timingNoise;
      biasTimer=2+noiseRandom()*2;
    }
    const margin=Math.max(3.8,track.roadHalfWidth-profile.edgeMargin);
    planTimer-=dt;
    planElapsed+=dt;
    draftCooldown=Math.max(0,draftCooldown-dt);
    const gauge=player.draftRun;
    if(planTimer<=0){
      // Draw on a fixed planning cadence, even when no draft attempt is
      // possible. Traffic may change tactics without changing the noise or
      // future tactical random sequence for this driver's seed.
      const tryDraft=tacticRandom()<profile.draftPatience;
      const traffic=trafficNear(player,track,cars,prior,Math.max(dt,planElapsed));
      const curveTarget=cornerSpeed(player,track,profile,reactionBias);
      const turn=track.sampleAt(player.s+Math.max(12,player.speed*.45)).curvature;
      const choices=[-margin,-margin*.5,0,margin*.5,margin,lane,clamp(player.lateral,-margin,margin)];
      let best=null;
      for(const candidate of choices){
        const assessment=assessLane(player,candidate,traffic,curveTarget,lane,turn,profile);
        if(assessment.clearTransition&&(!best||assessment.score>best.score))best=assessment;
      }
      if(!best)best=assessLane(player,player.lateral,traffic,curveTarget,lane,turn,profile);
      lane=best.lane;
      speedTarget=best.safeSpeed;
      if(gauge?.boostScale&&player.speed>55&&!player.crash?.flying&&player.wallRecovery<=0){
        if(pursuit===null&&draftCooldown===0&&tryDraft){
          const lead=chooseDraftLead(player,traffic,curveTarget,margin,profile);
          if(lead){pursuit=lead.id;attemptTime=0;passLane=null;}
          else draftCooldown=.7;
        }
        const lead=traffic.find(car=>car.id===pursuit);
        attemptTime+=planElapsed;
        const clearTo=targetLane=>assessLane(player,targetLane,traffic,curveTarget,lane,turn,profile).clearTransition;
        if(gauge.remaining>0&&passLane!==null&&clearTo(passLane)){
          lane=passLane;
          speedTarget=curveTarget;
        }else if(lead&&lead.gap>=7&&lead.gap<=42&&attemptTime<8
          &&curveTarget>=Math.min(player.speed,lead.speed)-2){
          if(gauge.charge===1&&passLane===null)passLane=passingLane(player,traffic,lead,margin,profile);
          if(gauge.charge===1&&passLane!==null&&clearTo(passLane)){lane=passLane;speedTarget=curveTarget;}
          else{
            const followLane=clamp(lead.lateral,-margin,margin);
            if(clearTo(followLane)){
              lane=followLane;
              speedTarget=Math.min(curveTarget,lead.speed+clamp((lead.gap-12)*.44,-6,7));
            }
          }
        }else if(pursuit!==null){
          pursuit=null;passLane=null;draftCooldown=1.2;
        }
      }else{pursuit=null;passLane=null;}
      planElapsed=0;
      planTimer=profile.planningInterval;
    }

    // Immediate safety correction is shared by all profiles.
    let target=speedTarget;
    for(const car of cars){
      const gap=signedDelta(player.s,car.s,track.totalLength);
      if(gap<=0||gap>34||car.crash?.height>1.6)continue;
      if(Math.abs(lateralAt(player,lane,.20)-car.lateral)<2.8){
        target=Math.min(target,car.speed+clamp((gap-profile.followingGap)*.8,-12,22));
      }
    }
    const edgeRoom=track.roadHalfWidth-Math.abs(player.lateral);
    const outwardSpeed=Math.sign(player.lateral)*player.lateralVel;
    if(edgeRoom<5.5&&outwardSpeed>1.5){
      target=Math.min(target,player.speed-clamp((5.5-edgeRoom)*1.3+outwardSpeed*.75,2,12));
    }

    const sample=track.sampleAt(player.s+Math.max(7,player.speed*.16));
    const curvature=track.ironworks?sample.curvature/(1-.64*sample.curvature*player.lateral*Math.cos(sample.bank)):sample.curvature;
    const demand=curvature*(track.cornerDemandScale??.30)*player.speed**2+Math.sin(sample.bank)*9.81;
    const correction=(lane-player.lateral)*profile.steeringCorrection-player.lateralVel*.19;
    const steerAxis=clamp(demand/16.72+correction+steeringBias,-1,1);
    const error=target-player.speed;
    const brakeAmount=clamp((-error-1.7)*.075,0,.85);
    // All profiles permit full throttle when unimpeded. Less-skilled drivers
    // reapply it more gradually after a corner or other reason to lift.
    const desiredGas=brakeAmount>0?0:clamp(.37+error*.24,0,1);
    throttle=Math.min(desiredGas,throttle+profile.throttleResponse*dt);
    const gasAmount=brakeAmount>0?0:throttle;
    return {steerAxis,gasAmount,brakeAmount};
  };
}

module.exports={createSkillDriver,skillProfiles};
