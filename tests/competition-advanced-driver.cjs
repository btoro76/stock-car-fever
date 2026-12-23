// Advanced player input controller. A single predictive planner is used in
// qualifying and traffic. It chooses a safe lane and a feasible target speed
// together, rather than overriding the ordinary path when seeking a draft.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const horizon=2.4,step=.2;
const predictionSteps=Math.round(horizon/step);

const profile=Object.freeze({
  grip:13.5,blendedGrip:1.12,reaction:.49,brakingBudget:13.2,lookahead:195,
  planningInterval:.15,edgeMargin:4.8,followingGap:7.5,
  steeringCorrection:.27,steeringDamping:.21,steeringNoise:.0025,
  timingNoise:.04,throttleResponse:5.6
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

function cornerSpeed(player,track,reactionBias){
  // Ironworks and Silver State reward controlled entry rotation and power
  // on their banking. The real drift/scrub model governs the resulting
  // speed; the traffic planner and contact guard still enforce safe gaps.
  if(track.ironworks||track.id==='silver')return 100*(1-.04*(player.raceWear?.wear||0));
  const parkway=track.id==='parkway'||(!track.id&&!track.ironworks);
  const blendedGrip=parkway?1:profile.blendedGrip;
  const venueGrip=track.id==='hot-stampede'?1.10:track.id==='hot-moonshine'?1.16:1;
  const grip=profile.grip*blendedGrip*venueGrip*(1-.14*(player.raceWear?.wear||0));
  let target=100;
  for(const distance of [0,16,36,60,90,125,profile.lookahead]){
    const sample=track.sampleAt(player.s+distance);
    const bend=track.cornerDemandScale>.30?(2*sample.curvature+track.sampleAt(player.s+distance-12).curvature+track.sampleAt(player.s+distance+12).curvature)*.25:sample.curvature;
    const curvature=bend*(track.cornerDemandScale??.30);
    if(Math.abs(curvature)<.00004)continue;
    const banking=Math.sin(sample.bank)*9.81;
    const budget=grip*Math.cos(sample.bank)-Math.sign(curvature)*banking;
    const turnSpeed=Math.sqrt(Math.max(4,budget)/Math.abs(curvature));
    const allowance=Math.max(0,distance-player.speed*(profile.reaction+reactionBias));
    target=Math.min(target,Math.sqrt(turnSpeed**2+2*profile.brakingBudget*allowance));
  }
  return target;
}

function preferredLine(player,track,margin){
  // Keep a moderate interior route on consistent bends, smooth it into
  // straights, and return to it as soon as traffic permits. Its location is
  // derived from geometry, never the starting lane or identity of a rival.
  const curvature=[30,80,140,210].reduce((sum,distance)=>
    sum+track.sampleAt(player.s+distance).curvature,0)/4;
  return Math.min(3.6,margin*.55)*clamp(curvature/.003,-1,1);
}

function observe(player,track,cars,prior,interval){
  const traffic=[];
  for(const car of cars){
    const preceding=prior.get(car.id);
    const lateralVelocity=preceding===undefined?0:clamp((car.lateral-preceding.lateral)/interval,-5,5);
    prior.set(car.id,{lateral:car.lateral,lateralVelocity});
    const gap=signedDelta(player.s,car.s,track.totalLength);
    if(gap<-40||gap>90||car.crash?.height>1.6||car.crash?.flying)continue;
    const samples=[];
    for(let i=1;i<=predictionSteps;i++){
      const time=i*step;
      samples.push({
        distance:gap+car.speed*time,
        lateral:car.lateral+clamp(lateralVelocity*time,-2.2,2.2)
      });
    }
    traffic.push({id:car.id,gap,speed:car.speed,lateral:car.lateral,lateralVelocity,samples});
  }
  return traffic;
}

function predictLateral(player,lane){
  let position=player.lateral,velocity=clamp(player.lateralVel,-7,7);
  const samples=[];
  for(let i=0;i<predictionSteps;i++){
    const desired=clamp((lane-position)*1.7,-5.4,5.4);
    velocity+=clamp(desired-velocity,-3.6*step,3.6*step);
    position+=velocity*step;
    samples.push(position);
  }
  return samples;
}

function predictProgress(player,speed,lateral,curvatures){
  let distance=0,velocity=player.speed;
  const samples=[];
  for(let i=0;i<predictionSteps;i++){
    const next=velocity+clamp(speed-velocity,-8.5*step,4.5*step);
    const ratio=1+clamp(curvatures[i]*lateral[i]*.48,-.04,.04);
    distance+=(velocity+next)*.5*step*ratio;
    velocity=next;
    samples.push({distance,velocity:velocity*ratio});
  }
  return {samples,distance,velocity:samples.at(-1).velocity,speed};
}

function predictRisk(lateral,longitudinal,traffic,player){
  let risk=0;
  for(const car of traffic){
    let closest=0;
    for(let i=0;i<predictionSteps;i++){
      const other=car.samples[i],ego=longitudinal.samples[i];
      const lateralGap=Math.abs(other.lateral-lateral[i]);
      if(lateralGap>=3.5)continue;
      const gap=other.distance-ego.distance;
      const lateralOverlap=clamp((3.5-lateralGap)/1.3,0,1);
      if(Math.abs(gap)<6.2){
        // Penalize new overlap severely. If the simulation has already put
        // the cars alongside, allow the plan which separates them fastest.
        const nearTerm=i<3?1.3:1;
        const contactRisk=(20+44*(6.2-Math.abs(gap))/6.2)*nearTerm;
        closest=Math.max(closest,contactRisk*lateralOverlap);
      }
      const changing=Math.abs(lateral[i]-player.lateral)>1;
      const closing=gap>=0?ego.velocity-car.speed:car.speed-ego.velocity;
      const clearance=gap>=0?profile.followingGap:changing?7:5.8;
      const safety=clearance+clamp(closing,0,9)*.35;
      if(Math.abs(gap)<safety){
        const proximity=(safety-Math.abs(gap))*1.4*lateralOverlap;
        risk+=proximity/predictionSteps;
      }
    }
    risk+=closest;
  }
  return risk;
}

function draftValue(player,lane,lateral,longitudinal,traffic,curveTarget){
  const gauge=player.draftRun;
  if(!gauge?.boostScale||gauge.remaining>0||player.speed<55)return 0;
  if(gauge.charge===1){
    // The gauge locks onto the actual wake. Release relative to that car,
    // using the very same path and collision forecasts as an ordinary pass.
    const lead=traffic.find(car=>car.id===gauge.target);
    if(!lead||longitudinal.speed<player.speed-2||Math.abs(lane-lead.lateral)<3.3)return 0;
    const escapeSide=Math.sign(lane-lead.lateral);
    for(let i=0;i<predictionSteps;i++){
      const time=(i+1)*step;
      const graceBudget=gauge.strength>=.45?1.0:(gauge.grace??0);
      if(time>graceBudget)break;
      const ego=longitudinal.samples[i],other=lead.samples[i],gap=other.distance-ego.distance;
      if(gap>-1&&gap<34&&Math.abs(lateral[i]-other.lateral)>=2.35&&
          Math.sign(lateral[i]-other.lateral)===escapeSide&&
          (lateral[i]-gauge.origin)*escapeSide>=1.1)return 3.5;
    }
  }
  // An opportunistic wake is worthwhile only at a useful pace. Its small
  // expected benefit cannot justify prolonged slow following or risky merges.
  let best=0;
  for(const lead of traffic){
    if(lead.gap<8||lead.gap>38||lead.speed<curveTarget-5||Math.abs(lane-lead.lateral)>1.8)continue;
    const final=longitudinal.samples.at(-1);
    const gap=lead.samples.at(-1).distance-final.distance;
    if(gap<6||gap>31||longitudinal.speed<lead.speed-2.5)continue;
    const strength=clamp((38-gap)/22,0,1)*clamp(1-Math.abs(lane-lead.lateral)/2.2,0,1);
    const chargeBonus=lead.id===gauge.lead?gauge.charge*.8:0;
    best=Math.max(best,strength*(1.25+chargeBonus));
  }
  return best;
}

function plan(player,traffic,track,canonical,margin,curveTarget,previousLane){
  const lanes=[];
  const addLane=value=>{
    const lane=clamp(value,-margin,margin);
    if(!lanes.some(other=>Math.abs(other-lane)<.35))lanes.push(lane);
  };
  for(const lane of [canonical,canonical-3.7,canonical+3.7,-margin,0,margin,previousLane,player.lateral])addLane(lane);
  const nearby=traffic.filter(car=>car.gap>=8&&car.gap<=34&&car.speed>=curveTarget-5)
    .sort((a,b)=>Math.abs(a.gap-14)+Math.abs(a.lateral-canonical)-Math.abs(b.gap-14)-Math.abs(b.lateral-canonical))
    .slice(0,3);
  for(const car of nearby)addLane(car.lateral);
  if(player.draftRun?.charge===1){
    const lead=traffic.find(car=>car.id===player.draftRun.target);
    if(lead){addLane(lead.lateral-3.8);addLane(lead.lateral+3.8);}
  }

  const speeds=[];
  const addSpeed=value=>{
    const speed=clamp(value,0,curveTarget);
    if(!speeds.some(other=>Math.abs(other-speed)<.6))speeds.push(speed);
  };
  for(const speed of [curveTarget,player.speed+3,player.speed,player.speed-3,player.speed-7,player.speed-12])addSpeed(speed);
  for(const car of traffic.filter(car=>car.gap>0&&car.gap<28).sort((a,b)=>a.gap-b.gap).slice(0,3)){
    addSpeed(car.speed+clamp((car.gap-profile.followingGap)*.6,-8,9));
  }
  const curvatures=Array.from({length:predictionSteps},(_,i)=>
    track.sampleAt(player.s+player.speed*(i+1)*step).curvature);

  let best=null,hold=null;
  for(const lane of lanes){
    const lateral=predictLateral(player,lane);
    for(const speed of speeds){
      const longitudinal=predictProgress(player,speed,lateral,curvatures);
      const risk=predictRisk(lateral,longitudinal,traffic,player);
      const wake=draftValue(player,lane,lateral,longitudinal,traffic,curveTarget);
      const distance=(longitudinal.distance/horizon)*.72+longitudinal.velocity*.28;
      const lineCost=.6*Math.abs(lane-canonical)+.13*Math.abs(lane-player.lateral);
      const commitment=.14*Math.abs(lane-previousLane);
      const score=distance+wake-lineCost-commitment-risk;
      const choice={lane,speed:longitudinal.speed,score,risk};
      if(!best||score>best.score)best=choice;
      if(Math.abs(lane-previousLane)<.35&&(!hold||score>hold.score))hold=choice;
    }
  }
  // A small predicted advantage does not warrant crossing traffic again.
  if(hold&&hold.risk<3&&best.score-hold.score<.8)return hold;
  return best;
}

function guardAgainstContact(player,track,cars,prior,lane,target,margin){
  const sample=track.sampleAt(player.s);
  const ratio=1+clamp(sample.curvature*player.lateral*.48,-.04,.04);
  const rate=player.speed*ratio;
  let minLane=-margin,maxLane=margin;
  // The planner's forecast is necessarily approximate. At the input cadence,
  // reserve a short protected corridor around cars which are within reach.
  // This prevents a planned merge from continuing when a rival unexpectedly
  // fills the gap or when our lateral inertia is greater than predicted.
  for(const car of cars){
    const gap=signedDelta(player.s,car.s,track.totalLength);
    if(Math.abs(gap)>22||car.crash?.height>1.6||car.crash?.flying)continue;
    const relativeRate=car.speed-rate;
    const futureGap=gap+relativeRate*.65;
    const closest=gap*futureGap<=0?0:Math.min(Math.abs(gap),Math.abs(futureGap));
    if(closest>8)continue;
    const offset=car.lateral-player.lateral;
    // A car directly in front belongs to the longitudinal safety check below.
    if(Math.abs(offset)<.8)continue;
    const observed=prior.get(car.id)?.lateralVelocity??0;
    const futureLateral=car.lateral+clamp(observed*.35,-1.2,1.2);
    if(offset<0)minLane=Math.max(minLane,Math.max(car.lateral,futureLateral)+3.2);
    else maxLane=Math.min(maxLane,Math.min(car.lateral,futureLateral)-3.2);
  }
  const guardedLane=minLane<=maxLane?clamp(lane,minLane,maxLane):player.lateral;
  const lateralNext=player.lateral+clamp(guardedLane-player.lateral,-1.6,1.6);
  let speed=target;
  for(const car of cars){
    const gap=signedDelta(player.s,car.s,track.totalLength);
    if(gap<=0||gap>24||car.crash?.height>1.6||car.crash?.flying)continue;
    const future=car.lateral+clamp((prior.get(car.id)?.lateralVelocity??0)*.25,-.8,.8);
    if(Math.min(Math.abs(lateralNext-future),Math.abs(player.lateral-car.lateral))<2.9){
      const closing=Math.max(0,rate-car.speed);
      const effectiveTarget=car.speed+clamp((gap-7.2-closing*.3)*.85,-12,22);
      speed=Math.min(speed,effectiveTarget/ratio);
    }
  }
  return {lane:clamp(guardedLane,-margin,margin),speed};
}

function createAdvancedDriver(seed=1){
  const noise=randomSource(seed),prior=new Map();
  let lane=0,target=100,planTimer=0,elapsed=0,biasTimer=0;
  let steeringBias=0,reactionBias=0,throttle=0,initialized=false;
  let previousTurn=0,entryBrakeRemaining=0,driftCooldown=0;
  return function drive(player,track,cars,dt=1/60){
    if(!initialized){
      lane=player.lateral;
      initialized=true;
    }
    biasTimer-=dt;
    if(biasTimer<=0){
      steeringBias=(noise()*2-1)*profile.steeringNoise;
      reactionBias=(noise()*2-1)*profile.timingNoise;
      biasTimer=2+noise()*2;
    }
    elapsed+=dt;
    planTimer-=dt;
    const margin=Math.max(3.8,track.roadHalfWidth-profile.edgeMargin);
    if(planTimer<=0){
      const traffic=observe(player,track,cars,prior,Math.max(dt,elapsed));
      const curveTarget=cornerSpeed(player,track,reactionBias);
      const canonical=preferredLine(player,track,margin);
      const best=plan(player,traffic,track,canonical,margin,curveTarget,lane);
      lane=best.lane;
      target=best.speed;
      planTimer=profile.planningInterval;
      elapsed=0;
    }

    // The faster emergency check covers another driver's immediate move
    // between planning ticks. Avoid braking for a distant or passed car.
    const guarded=guardAgainstContact(player,track,cars,prior,lane,target,margin);
    let speed=guarded.speed,safeLane=guarded.lane;
    const edgeRoom=track.roadHalfWidth-Math.abs(player.lateral);
    const outward=Math.sign(player.lateral)*player.lateralVel;
    if(edgeRoom<5&&outward>1.5){
      speed=Math.min(speed,player.speed-clamp((5-edgeRoom)*1.3+outward*.75,2,12));
      safeLane=clamp(safeLane,-margin,margin);
    }
    const sample=track.sampleAt(player.s+Math.max(7,player.speed*.16));
    const curvature=track.ironworks?sample.curvature/(1-.64*sample.curvature*player.lateral*Math.cos(sample.bank)):sample.curvature;
    const demand=curvature*(track.cornerDemandScale??.30)*player.speed**2+Math.sin(sample.bank)*9.81;
    const correction=(safeLane-player.lateral)*profile.steeringCorrection-player.lateralVel*profile.steeringDamping;
    const steerAxis=clamp(demand/16.72+correction+steeringBias,-1,1);
    const error=speed-player.speed;
    const brakeAmount=clamp((-error-1.7)*.075,0,.85);
    const desiredGas=brakeAmount>0?0:clamp(.40+error*.24,0,1);
    throttle=Math.min(desiredGas,throttle+profile.throttleResponse*dt);
    if(track.cornerDemandScale>.30){
      driftCooldown=Math.max(0,driftCooldown-dt);
      const entry=track.sampleAt(player.s);
      const clearEntry=edgeRoom>4&&player.speed>62&&player.wallRecovery<=0&&!player.crash.flying&&
        guarded.speed>=target-1&&error>-7&&Math.abs(player.lateralVel)<3.5;
      const turn=Math.abs(entry.curvature)>.00325&&Math.abs(sample.curvature)>.00325&&
        entry.curvature*player.steerInput>0&&Math.abs(player.steerInput)>.40&&entry.curvature*steerAxis>0&&Math.abs(steerAxis)>.45;
      if(clearEntry&&turn&&driftCooldown===0&&entryBrakeRemaining===0&&!player.isDrifting&&brakeAmount<.20){
        entryBrakeRemaining=.10;
        driftCooldown=2.75;
      }
      if(clearEntry&&entryBrakeRemaining>0){
        entryBrakeRemaining=Math.max(0,entryBrakeRemaining-dt);
        return {steerAxis,gasAmount:0,brakeAmount:Math.max(brakeAmount,.56)};
      }
      if(!clearEntry)entryBrakeRemaining=0;
      if(clearEntry&&player.isDrifting&&error>-4)return {steerAxis,gasAmount:Math.max(.65,throttle),brakeAmount:0};
    }
    if(track.ironworks||track.id==='silver'){
      const entry=track.sampleAt(player.s);
      const turn=Math.abs(entry.curvature);
      const trigger=track.ironworks ? .00225 : .004;
      const banking=track.ironworks ? .2 : .15;
      const clearEntry=player.speed>70&&edgeRoom>3&&player.wallRecovery<=0&&!player.crash.flying
        &&error>=-1&&brakeAmount===0;
      // Tap the brake once as a banked turn builds underneath the car. It
      // induces the game's normal entry rotation without pressing a brake
      // in traffic or replacing its ordinary acceleration and steering.
      if(clearEntry&&entry.bank>banking&&previousTurn<trigger&&turn>=trigger)entryBrakeRemaining=.08;
      previousTurn=turn;
      const tapping=clearEntry&&entryBrakeRemaining>0;
      entryBrakeRemaining=clearEntry?Math.max(0,entryBrakeRemaining-dt):0;
      if(tapping)return {steerAxis,gasAmount:throttle,brakeAmount:track.ironworks ? .6 : .55};
    }
    return {steerAxis,gasAmount:brakeAmount>0?0:throttle,brakeAmount};
  };
}

module.exports={createAdvancedDriver,advancedProfile:profile};
