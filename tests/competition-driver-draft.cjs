// Optional draft-aware reference driver. The frozen baseline still handles
// ordinary racing when a deliberate, safe slingshot is not available.
const {createCompetitionDriver}=require('./competition-driver.cjs');
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));

function signedDelta(from,to,length){
  let gap=to-from;
  if(gap>length*.5)gap-=length;
  if(gap<-length*.5)gap+=length;
  return gap;
}

function curveSpeed(player,track){
  const usableGrip=12.9*(1-.14*(player.raceWear?.wear||0));
  let target=100;
  for(const distance of [0,16,36,60,90,125,165]){
    const sample=track.sampleAt(player.s+distance);
    const bend=track.cornerDemandScale>.30?(2*sample.curvature+track.sampleAt(player.s+distance-12).curvature+track.sampleAt(player.s+distance+12).curvature)*.25:sample.curvature;
    const curvature=bend*(track.cornerDemandScale??.30);
    if(Math.abs(curvature)<.00004)continue;
    const budget=usableGrip*Math.cos(sample.bank)-Math.sign(curvature)*Math.sin(sample.bank)*9.81;
    const speed=Math.sqrt(Math.max(4,budget)/Math.abs(curvature));
    const allowance=Math.max(0,distance-player.speed*.60);
    target=Math.min(target,Math.sqrt(speed**2+25*allowance));
  }
  return target;
}

function observe(player,track,cars){
  return cars.filter(car=>!(car.crash?.height>1.6||car.crash?.flying)).map(car=>({
    id:car.id,gap:signedDelta(player.s,car.s,track.totalLength),speed:car.speed,lateral:car.lateral
  })).filter(car=>car.gap>=-40&&car.gap<=70);
}

function clearPassingLane(player,track,lead,traffic){
  const edge=track.roadHalfWidth-4.8;
  let best=null;
  for(const direction of [-1,1]){
    const lane=clamp(lead.lateral+direction*5.3,-edge,edge);
    if(Math.abs(lane-lead.lateral)<3.4)continue;
    let score=-Math.abs(lane-player.lateral)*.20;
    const curve=track.sampleAt(player.s+80).curvature;
    score-=Math.max(0,-Math.sign(curve)*lane)*Math.min(1,Math.abs(curve)*100);
    let blocked=false;
    for(const car of traffic){
      if(car.id===lead.id)continue;
      for(const seconds of [.35,.7,1.15,1.8]){
        const predictedGap=car.gap+(car.speed-player.speed)*seconds;
        const predictedLane=player.lateral+clamp(lane-player.lateral,-7*seconds,7*seconds);
        if(Math.abs(predictedGap)<9&&Math.abs(predictedLane-car.lateral)<3.0)blocked=true;
        if(predictedGap>6&&predictedGap<30&&Math.abs(lane-car.lateral)<3.0){
          score-=Math.max(0,player.speed-car.speed+4)*(30-predictedGap)/24;
        }
      }
    }
    if(!blocked&&(!best||score>best.score))best={lane,score};
  }
  return best?.lane??null;
}

function selectLead(player,track,traffic,curveLimit){
  let best=null;
  for(const car of traffic){
    const laneDistance=Math.abs(car.lateral-player.lateral),closing=player.speed-car.speed;
    if(car.gap<10.5||car.gap>35||car.speed<54||laneDistance>3.4||closing>7||closing<-4)continue;
    if(car.gap<9+Math.max(0,closing)*1.6||curveLimit<car.speed+1.5)continue;
    if(clearPassingLane(player,track,car,traffic)===null)continue;
    const score=20-Math.abs(car.gap-15)*.38-laneDistance*2.4-Math.abs(closing)*.6;
    if(!best||score>best.score)best={car,score};
  }
  return best?.car??null;
}

function applyControl(player,track,lane,target,traffic,minimumGas){
  // In-flight lane changes must account for the path across the occupied lane.
  for(const car of traffic){
    const predictedLane=player.lateral+clamp(lane-player.lateral,-1.4,1.4);
    if(car.gap>0&&car.gap<34&&Math.abs(predictedLane-car.lateral)<2.8){
      target=Math.min(target,car.speed+clamp((car.gap-8)*.82,-12,22));
    }
  }
  const edgeRoom=track.roadHalfWidth-Math.abs(player.lateral);
  const outwardSpeed=Math.sign(player.lateral)*player.lateralVel;
  if(edgeRoom<5.5&&outwardSpeed>1.5){
    target=Math.min(target,player.speed-clamp((5.5-edgeRoom)*1.3+outwardSpeed*.75,2,12));
    minimumGas=0;
  }
  const sample=track.sampleAt(player.s+Math.max(7,player.speed*.16));
  const curvature=track.ironworks?sample.curvature/(1-.64*sample.curvature*player.lateral*Math.cos(sample.bank)):sample.curvature;
  const demand=curvature*(track.cornerDemandScale??.30)*player.speed**2+Math.sin(sample.bank)*9.81;
  const correction=(lane-player.lateral)*.28-player.lateralVel*.20;
  const steerAxis=clamp(demand/16.72+correction,-1,1);
  const error=target-player.speed;
  const brakeAmount=clamp((-error-1.7)*.075,0,.85);
  const gasAmount=brakeAmount>0?0:clamp(.52+error*.24,minimumGas,1);
  return {gasAmount,brakeAmount,steerAxis};
}

function createCompetitionDraftDriver(){
  const baseline=createCompetitionDriver();
  let pursuit=null,passLane=null,timer=0,cooldown=0,recheck=0;
  return function drive(player,track,cars,dt=1/60){
    const fallback=baseline(player,track,cars,dt),gauge=player.draftRun;
    if(!gauge||!gauge.boostScale)return fallback;
    cooldown=Math.max(0,cooldown-dt);recheck-=dt;
    const exit=()=>{pursuit=null;passLane=null;timer=0;cooldown=1.25;return fallback;};
    if(player.crash?.flying||player.wallRecovery>0)return exit();
    if(pursuit===null&&(cooldown>0||recheck>0||player.speed<55))return fallback;
    const traffic=observe(player,track,cars),curveLimit=curveSpeed(player,track);
    if(pursuit===null){
      recheck=.25;
      const lead=selectLead(player,track,traffic,curveLimit);
      if(!lead)return fallback;
      pursuit=lead.id;timer=0;
    }
    timer+=dt;
    const lead=traffic.find(car=>car.id===pursuit);
    if(gauge.remaining>0&&passLane!==null){
      return applyControl(player,track,passLane,curveLimit,traffic,0);
    }
    if(!lead||lead.gap<6.7||lead.gap>42||timer>8||curveLimit<Math.min(player.speed,lead.speed)-2)return exit();
    if(passLane!==null&&gauge.charge<1)return exit();
    if(gauge.charge===1){
      if(passLane===null)passLane=clearPassingLane(player,track,lead,traffic);
      if(passLane!==null)return applyControl(player,track,passLane,curveLimit,traffic,.40);
    }
    // Deliberately remain aligned long enough to build the visible draft
    // gauge. Hold about twelve metres and feather throttle as the gap closes.
    const target=Math.min(curveLimit,lead.speed+clamp((lead.gap-12)*.44,-6,7));
    return applyControl(player,track,clamp(lead.lateral,-track.roadHalfWidth+4.8,track.roadHalfWidth-4.8),target,traffic,.11);
  };
}

module.exports={createCompetitionDraftDriver};
