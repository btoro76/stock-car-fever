import * as drafting from './drafting.js?v=5';
import {neutralDriverTraits} from './ai-driver-profiles.js';
import {performanceVenues,trackPerformance} from './ai-track-performance.js?v=1';
import {careerPerformance} from './ai-career-performance.js?v=2';

// Independent behavioral strengths. The planner, traffic safety constraints
// and normal car physics are active for every combination of these settings.
export const racecraftSettings=Object.freeze({
  attack:.70,commitment:.62,defense:.30,draft:.62,groove:.62,
  cornerConfidence:.38,tireCare:.35,personality:.92,rivalry:.35,
  lateRace:.65,variability:.60,passOpportunity:.35,trafficCommitment:.85,draftRelease:.15,
  postPassCommitment:0
});
export const seasonRacecraftSettings=Object.freeze({
  Easy:racecraftSettings,
  Normal:Object.freeze({...racecraftSettings,attack:.75,commitment:.59,draft:.67,groove:.65,
    lateRace:.72,passOpportunity:.45,trafficCommitment:.78,draftRelease:.25}),
  Hard:Object.freeze({...racecraftSettings,attack:.80,commitment:.56,draft:.73,groove:.70,
    lateRace:.78,passOpportunity:.60,trafficCommitment:.65,draftRelease:.40,postPassCommitment:.25})
});
// Keep the existing Parkway competition harness API.
export const parkwayRacecraftSettings=seasonRacecraftSettings;
export const seasonPace=Object.freeze({Easy:.93,Normal:1,Hard:1.02});
export const parkwayPace=Object.freeze({Easy:.93,Normal:.985,Hard:1.005});
// Venue calibration retains the difficulty order while accounting for each
// circuit's clean-air speed range, braking zones and drafting opportunities.
const venuePace=Object.freeze({
  black:{Easy:.985,Normal:1,Hard:1.005},
  silver:{Easy:.95,Normal:.985,Hard:.995},
  'hot-redrock':{Easy:.945,Normal:.985,Hard:1},
  golden:{Easy:.945,Normal:1,Hard:1.03},
  'hot-stampede':{Easy:.945,Normal:.99,Hard:1.005},
  iron:{Easy:.92,Normal:1.01,Hard:1.03},
  'hot-moonshine':{Easy:.975,Normal:.995,Hard:1.005},
  'hot-crown':{Easy:.97,Normal:.99,Hard:1.017},
  'hot-beach':{Easy:.965,Normal:.99,Hard:1.009},
  parkway:parkwayPace,
  'hot-motor':{Easy:.945,Normal:1.025,Hard:1.04},
  'hot-glacier':{Easy:.95,Normal:1.01,Hard:1.025},
  'hot-pines':{Easy:.965,Normal:.995,Hard:1.005},
  'hot-liberty':{Easy:.945,Normal:1.015,Hard:1.03}
});

export const CAREER_YEARS=20;
export const validCareerYear=year=>Number.isInteger(year)&&year>=1&&year<=CAREER_YEARS;

// Permanent track ability and annual form are independent ratings. Resolve
// the exact product once for each driver when an event is selected.
export function driverPerformance(number,venue,careerYear=1){
  if(careerYear!==null&&!validCareerYear(careerYear))throw Error('Invalid career year');
  if(Number(number)===41||careerYear===null)return {trackMultiplier:1,seasonMultiplier:1,racePerformance:1};
  const trackMultiplier=trackPerformance[number]?.[performanceVenues.indexOf(venue)]??1;
  const seasonMultiplier=careerPerformance[number]?.[careerYear-1]??1;
  return {trackMultiplier,seasonMultiplier,racePerformance:trackMultiplier*seasonMultiplier};
}

export function setCareerYear(track,careerYear=1){
  if(careerYear!==null&&!validCareerYear(careerYear))throw Error('Invalid career year');
  track.aiCareerYear=careerYear;
  const venue=track.aiVenue??track.id??(track.ironworks?'iron':'parkway');
  track.aiPerformance=Object.freeze((track.aiProfiles??[]).map(profile=>
    driverPerformance(profile.number,venue,careerYear).racePerformance));
}

export function enableSeasonRacecraft(track,profiles,venueId){
  track.aiRacecraft=true;
  track.aiVenue=venueId;
  track.aiProfiles=profiles;
  track.aiDayProfiles=profiles;
  track.aiFormSeed=null;
  track.aiRaceLaps=8;
  setCareerYear(track);
}

export function racecraftPaceFor(track,difficulty){
  const venue=track.aiVenue??track.id??(track.ironworks?'iron':'parkway');
  return (track.aiRacecraft?venuePace[venue]??seasonPace:seasonPace)[difficulty];
}

// These venues have corners where the old AI speed formula does not give
// the car enough time to slow to the grip available to a player. Preserve
// straight-line speed and introduce the geometry-based limit gradually.
const cornerInfluence=Object.freeze({
  iron:1,'hot-motor':1,'hot-glacier':1,'hot-liberty':1,'hot-moonshine':1,
  golden:.80,parkway:.70,'hot-stampede':.65,'hot-redrock':.45,silver:.35
});
const cornerCapacity=Object.freeze({
  Easy:{grip:10.0,braking:9.5,reaction:.75},
  Normal:{grip:11.6,braking:11.2,reaction:.60},
  Hard:{grip:13.2,braking:13.0,reaction:.48}
});
// Hard rivals should approach the grip a skilled player actually uses on
// these technical courses. Keep the shared braking planner and all driver
// preferences, wear, course ratings and power limits in their existing roles.
const hardVenueCornerGrip=Object.freeze({
  'hot-motor':14.6,'hot-glacier':14.6,'hot-liberty':14.6,
  'hot-moonshine':16.5
});

function cornerGeometry(track,distance){
  const samples=track.samples;
  if(!samples?.length)return track.sampleAt(distance);
  // Match the track's sample interpolation without allocating four 3D
  // vectors for each of the field's forward speed-limit samples.
  const s=track.wrapS(distance);
  let low=0,high=samples.length-1;
  while(low<high){
    const middle=(low+high+1)>>1;
    if(samples[middle].s<=s)low=middle;
    else high=middle-1;
  }
  const before=samples[low],next=(low+1)%samples.length,after=samples[next];
  const span=Math.max(1e-4,(next===0?track.totalLength:after.s)-before.s);
  const fraction=Math.min(1,Math.max(0,(s-before.s)/span));
  return {curvature:before.curvature+(after.curvature-before.curvature)*fraction,
    bank:before.bank+(after.bank-before.bank)*fraction};
}

export function rivalCornerPace(track,car,profile,pace,realism){
  const venue=track.aiVenue??track.id??(track.ironworks?'iron':'parkway');
  // Ironworks rewards the fast brake-tap drift technique on the banking.
  // At Hard, the computer must race against that attainable corner speed.
  const venueInfluence=venue==='iron'&&track.aiDifficulty==='Hard' ? .45 : cornerInfluence[venue]??0;
  const influence=venueInfluence*Math.max(0,Math.min(1,(realism-.25)/.40));
  if(!influence)return pace;
  const capacity=cornerCapacity[track.aiDifficulty]??cornerCapacity.Normal;
  const confidence=profile?.cornerConfidence??.5;
  const ability=track.aiCareerYear!=null&&track.aiPerformance?.length
    ? .5 :Math.max(0,Math.min(1,((car.baseMaxSpeed??85)-79)/13.35));
  const bankingMargin=venue==='iron'&&track.aiDifficulty==='Easy' ? .97 : 1;
  const venueGrip=venue==='hot-moonshine'?(track.aiDifficulty==='Hard'?.94:1.02):1;
  const baseGrip=track.aiDifficulty==='Hard'?(hardVenueCornerGrip[venue]??capacity.grip*venueGrip):capacity.grip*venueGrip;
  const grip=baseGrip*bankingMargin*(.95+.10*confidence)*(.98+.04*ability)*(1-.10*(car.raceWear?.wear??0));
  let limit=pace;
  for(const distance of [0,20,50,85,130,180]){
    const sample=cornerGeometry(track,car.s+distance);
    // Match the player's progressive corner-speed target. A short join
    // in the authored path must not force a rival to brake as for a hairpin.
    if(track.cornerDemandScale>.30){
      const before=cornerGeometry(track,car.s+distance-12);
      const after=cornerGeometry(track,car.s+distance+12);
      sample.curvature=(2*sample.curvature+before.curvature+after.curvature)*.25;
    }
    const curvature=track.ironworks
      ?sample.curvature/(1-.64*sample.curvature*car.lateral*Math.cos(sample.bank))
      :sample.curvature;
    const demand=Math.abs(curvature*(track.cornerDemandScale??.30));
    if(demand<.00005)continue;
    const availableGrip=grip*Math.cos(sample.bank)-Math.sign(curvature)*Math.sin(sample.bank)*9.81;
    const cornerSpeedSquared=Math.max(4,availableGrip)/demand;
    const brakingDistance=Math.max(0,distance-car.speed*capacity.reaction);
    limit=Math.min(limit,Math.sqrt(cornerSpeedSquared+2*capacity.braking*brakingDistance));
  }
  return pace+(limit-pace)*influence;
}

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(rate,dt)=>1-Math.exp(-rate*dt);
const STEP=.25,POINTS=8,CLEARANCE=5.8,LANE_ROOM=3.05;

function signedGap(from,to,length){
  let gap=to-from;
  if(gap>length/2)gap-=length;
  if(gap<-length/2)gap+=length;
  return gap;
}

export function resetRivalPlanning(car){
  car.aiIntent='race';
  car.aiLane=car.lateral;
  car.aiSpeed=car.speed;
  car.aiTarget=-1;
  car.aiClock=0;
  car.aiHold=0;
  car.aiDefendCooldown=0;
  car.aiPlanCount=0;
  car.aiIntentChanges=0;
  car.aiPassAttempts=0;
  car.aiRecovered=0;
  car.aiPassTarget=-1;
  car.aiPassAge=0;
  car.aiClearTarget=-1;
  car.aiClearLane=car.lateral;
  car.aiClearHold=0;
  car.aiClearAge=0;
  car.aiCompletedPasses=0;
  car.aiClearHolds=0;
  car.aiIncomingTarget=-1;
  car.aiIncomingAge=0;
  car.aiRepassTarget=-1;
  car.aiRepassHold=0;
  car.aiLateAggression=0;
  car.aiLatePosition=null;
  car.aiLateProgress=0;
  car.aiDraftReadyTime=0;
  car.aiLaunchAge=0;
  car.aiLaunchActive=false;
  car.aiLaunchEnvelope=0;
  car.aiLaunchCommand=null;
  car.aiLaunchPace=null;
  car.engineRecovery=0;
}

// Drivers see the same rolling green. Observe the preceding cars' launch
// acceleration instead of making each row wait for their new speed.
const LAUNCH_SECONDS=5.5;
export function beginLaunchFrame(pack,player,track,dt,engineAcceleration){
  if(!pack.cars.length)return;
  const age=pack.cars[0].aiLaunchAge??LAUNCH_SECONDS;
  if(pack.cars.length<3||age>=LAUNCH_SECONDS){
    if(pack.aiLaunchFrame){
      for(const car of pack.cars)car.aiLaunchActive=false;
      pack.aiLaunchFrame=null;
    }
    return;
  }
  const previous=age===0?null:pack.aiLaunchFrame;
  const weight=clamp((LAUNCH_SECONDS-age)/1.3,0,1);
  const frame=new Map();
  const observe=(car,id,driver)=>{
    const engine=clamp(engineAcceleration(car),0,25);
    const last=previous?.get(id);
    const measured=last?clamp((car.speed-last.speed)/dt,-18,engine):0;
    const command=driver?car.aiLaunchCommand:null;
    const expected=Number.isFinite(command)?clamp((command-car.speed)*1.55,0,engine):engine;
    // Assume that a rival takes the green. Human throttle must actually be
    // observed. Braking immediately invalidates positive anticipation.
    const acceleration=driver?(last?(measured<0?measured:.70*measured+.30*expected):engine):measured;
    const target=driver&&Number.isFinite(car.aiLaunchPace)?car.aiLaunchPace:98;
    frame.set(id,{speed:car.speed,s:car.s,totalDistance:car.totalDistance,lateral:car.lateral,
      lateralVelocity:driver?(pack.lateralSpeed?.[id]??0):car.lateralVel,acceleration:acceleration*weight,target});
    if(driver){
      car.aiLaunchActive=true;
      car.aiLaunchEnvelope=engine;
      car.aiLaunchAge=age+dt;
    }
  };
  for(const car of pack.cars)observe(car,car.id,true);
  if(player&&!player.finished)observe(player,39,false);
  pack.aiLaunchFrame=frame;
}

function launchMotion(other,time){
  const acceleration=other.launchAcceleration??0;
  const speed=other.speed;
  if(acceleration===0)return {speed,distance:speed*time};
  const target=acceleration>0?Math.max(speed,other.launchTarget??98):0;
  const duration=Math.min(time,Math.max(0,(target-speed)/acceleration));
  return {speed:speed+acceleration*duration,distance:speed*time+acceleration*duration*(time-duration*.5)};
}

function traitsFor(track,car){return track.aiDayProfiles?.[car.id]??track.aiProfiles?.[car.id]??neutralDriverTraits;}

function trait(settings,profile,name){
  return clamp(settings[name]+(profile[name]-.5)*settings.personality,0,1);
}

function timeToFinish(car,track,player){
  const length=track.totalLength*(track.aiRaceLaps??player?.totalLaps??8);
  return clamp(car.totalDistance/length,0,1);
}

function lateRaceAggression(pack,car,player,progress,settings,profile){
  car.aiLateProgress=progress;
  car.aiLatePosition=null;
  if(progress<.80||progress>=1)return 0;
  const countedFinishers=pack.aiFinishedCount;
  let position=1+(countedFinishers??0);
  for(const rival of pack.cars){
    if(rival!==car&&(rival.totalDistance>car.totalDistance||
        rival.totalDistance===car.totalDistance&&rival.id<car.id))position++;
  }
  if(countedFinishers===undefined&&player&&player.totalDistance>car.totalDistance)position++;
  car.aiLatePosition=position;
  if(position>20)return 0;
  const urgency=.65+.35*clamp((progress-.80)/.20,0,1);
  const aggression=clamp((profile.lateRace-.25)/.75,0,1);
  return clamp(settings.lateRace*aggression*urgency,0,1);
}

// Permanent solo-lap strengths differ from race pace. Race-phase specialists
// build their advantage gradually across race distance and share the same
// event form as qualifying.
export function driverPaceMultiplier(profile,qualifying,progress){
  const qualifyingBias=profile.qualifyingBias??0;
  const racePhaseBias=profile.racePhaseBias??0;
  const specialty=qualifying ? .015*qualifyingBias :
    -.005*qualifyingBias+.013*racePhaseBias*(2*progress-1);
  return (profile.paceForm??1)*(1+specialty);
}

export function packRacingVenue(track){
  return track.id==='black'||track.id==='hot-beach'||track.id==='hot-pines';
}

function preferredLane(car,track,edge,settings,profile){
  // On a superspeedway, a groove is a continuous line around the circuit.
  // A qualifying driver picks one; traffic decisions choose a new one only
  // for a useful draft, a passing opportunity or clearance from other cars.
  if(packRacingVenue(track))return clamp(profile.preferredGroove*edge*.55,-edge*.65,edge*.65);
  // A gradual groove across the upcoming bend rather than an alternating
  // lane timer. A driver's roster trait persists around the circuit.
  const curve=[20,55,100,155].reduce((sum,look)=>sum+track.sampleAt(car.s+look).curvature,0)/4;
  const bend=clamp(curve/.0045,-1,1);
  const groove=profile.preferredGroove*settings.personality*settings.groove*edge*.8;
  return clamp(groove+bend*edge*.30,-edge*.75,edge*.75);
}

function nearbyCars(pack,car,player,track){
  const nearby=[];
  const ownLaunch=car.aiLaunchActive?pack.aiLaunchFrame?.get(car.id):null;
  const add=(other,id,lateralVelocity)=>{
    if(other===car||other.crash?.height>1.6||other.crash?.flying)return;
    const launch=ownLaunch?pack.aiLaunchFrame?.get(id):null;
    const gap=signedGap(ownLaunch?.s??car.s,launch?.s??other.s,track.totalLength);
    if(gap<-35||gap>80)return;
    nearby.push({id,gap,raceGap:(launch?.totalDistance??other.totalDistance)-(ownLaunch?.totalDistance??car.totalDistance),
      speed:launch?.speed??other.speed,lateral:launch?.lateral??other.lateral,
      launchAcceleration:launch?.acceleration??0,launchTarget:launch?.target,
      lateralVelocity:clamp(launch?.lateralVelocity??lateralVelocity??0,-5,5),car:other});
  };
  for(const other of pack.cars)add(other,other.id,pack.lateralSpeed[other.id]);
  if(pack.cars.length>1&&player&&!player.finished)add(player,39,player.lateralVel);
  return nearby;
}

function rivalBattle(car,nearby,track,profile,settings){
  const finish=track.totalLength*(track.aiRaceLaps??8);
  if(car.totalDistance>=finish)return null;
  // Wrapped track distance is useful for collision avoidance, but a car
  // being lapped is not a direct competitor for the next race position.
  const opponent=nearby.find(other=>other.id===profile.rivalId&&
    Math.abs(other.raceGap)<32&&Math.abs(other.gap)<32&&
    other.car.totalDistance<finish);
  if(!opponent)return null;
  const closeness=.45+.55*clamp((32-Math.abs(opponent.gap))/24,0,1);
  return {opponent,strength:(settings.rivalry??0)*closeness};
}

function laneTrajectory(car,target,velocity){
  let lateral=car.lateral;
  const path=[];
  for(let i=0;i<POINTS;i++){
    const desired=clamp((target-lateral)*2,-4.6,4.6);
    velocity=mix(velocity,desired,smooth(6,STEP));
    lateral+=velocity*STEP;
    path.push(lateral);
  }
  return path;
}

function speedTrajectory(car,target,boosting,engineAcceleration){
  let speed=car.speed,distance=0;
  const path=[];
  for(let i=0;i<POINTS;i++){
    const rate=speed-target>2?2.9:boosting?4:1.55;
    const acceleration=engineAcceleration?engineAcceleration(speed):car.aiLaunchActive?car.aiLaunchEnvelope:11;
    const next=Math.min(speed+acceleration*STEP,mix(speed,Math.max(0,target),smooth(rate,STEP)));
    distance+=(speed+next)*STEP/2;
    speed=next;
    path.push({distance,speed});
  }
  return {path,distance,speed};
}

function neighborLateral(other,time){
  return other.lateral+clamp(other.lateralVelocity*time,-2.7,2.7);
}

function scoreRisk(lane,speed,nearby,car,urgency){
  let risk=0;
  for(const other of nearby){
    let contactRisk=0,headwayRisk=0;
    for(let i=0;i<POINTS;i++){
      const time=(i+1)*STEP,relative=speed[i];
      const lateralGap=Math.abs(neighborLateral(other,time)-lane[i]);
      if(lateralGap>=LANE_ROOM)continue;
      const predicted=car.aiLaunchActive?launchMotion(other,time):null;
      const gap=other.gap+(predicted?.distance??other.speed*time)-relative.distance;
      const clearance=clamp((LANE_ROOM-lateralGap)/.75,0,1);
      // Keep the hard car envelope well above preferences in scoring. In a
      // compression event the least dangerous route still remains selectable.
      if(Math.abs(gap)<CLEARANCE)contactRisk=Math.max(contactRisk,
        (14+35*(CLEARANCE-Math.abs(gap))/CLEARANCE)*clearance);
      const changing=Math.abs(lane[i]-car.lateral)>.5;
      const predictedSpeed=predicted?.speed??other.speed;
      const closing=gap>0?relative.speed-predictedSpeed:predictedSpeed-relative.speed;
      const desired=(gap>0?7.4:changing?6.8:5.8)+clamp(closing,0,12)*.35;
      if(Math.abs(gap)<desired)headwayRisk+=
        1.4*(desired-Math.abs(gap))*clearance/POINTS;
    }
    risk+=contactRisk*(1-.30*urgency)+headwayRisk*(1-.62*urgency);
  }
  return risk;
}

function ovalReleaseReady(car,lead,weight,releaseWeight){
  if(!car.draftRun?.boost||car.draftRun.charge!==1||car.draftRun.target!==lead.id||lead.gap<5||lead.gap>=29)return false;
  const approach=car.speed-lead.speed;
  const gauge=car.draftRun;
  const supported=gauge.rearStrength>.45||gauge.frontSupport>.45;
  const productiveLine=car.aiLateProgress<.80&&gauge.strength>.55&&
    (supported||car.aiFullPack)&&lead.speed>=(car.aiCleanPace??car.speed)-.75;
  const wait=Math.max(.5,1.1+2.25*weight-.8*releaseWeight-1.1*(car.aiLateAggression??0))+
    (productiveLine?12+17*weight+(supported?8:0):0);
  // A charged pass is also a useful clean-air escape when temperature rises.
  return drafting.heatConcern(gauge)>.55||car.aiDraftReadyTime>=wait||lead.gap<9&&(!productiveLine||approach>.5)||approach>1.5;
}

function ovalReleaseRoute(car,lead,lane,lateral,speed,weight,releaseWeight){
  if(!lead||!ovalReleaseReady(car,lead,weight,releaseWeight))return false;
  const end=speed[POINTS-1];
  const endGap=lead.gap+lead.speed*POINTS*STEP-end.distance;
  const endOffset=Math.abs(lateral[POINTS-1]-neighborLateral(lead,POINTS*STEP));
  const moved=(lane-car.draftRun.origin)*Math.sign(lane-lead.lateral);
  return endGap<24&&end.speed>=lead.speed-.5&&endOffset>=LANE_ROOM&&moved>=1.1;
}

function ovalDraftValue(car,lane,lateral,speed,nearby,basePace,weight,releaseWeight){
  const gauge=car.draftRun;
  if(!gauge||(!gauge.tow&&!gauge.boost)||gauge.remaining>0||car.speed<45)return 0;
  const end=speed[POINTS-1];
  let wake=0;
  for(const other of nearby){
    if(other.gap<6||other.gap>45||other.speed<basePace-3.5)continue;
    const gap=other.gap+other.speed*POINTS*STEP-end.distance;
    const offset=Math.abs(lane-neighborLateral(other,POINTS*STEP));
    if(gap<5.5||gap>36||offset>2.1||end.speed<other.speed-2)continue;
    const strength=clamp((36-gap)/24,0,1)*clamp(1-offset/2.1,0,1);
    const continuity=other.id===gauge.lead? .9+gauge.charge:0;
    wake=Math.max(wake,strength*(2.2+2.0*weight+continuity));
  }
  // A charged draft is an opportunity to complete a pass, not a reason to
  // leave every healthy line as soon as the gauge turns yellow.
  if(gauge.charge===1){
    const lead=nearby.find(other=>other.id===gauge.target);
    if(ovalReleaseRoute(car,lead,lane,lateral,speed,weight,releaseWeight)){
      // Value the extra forward speed available during the real release,
      // since the short-horizon trajectory otherwise assumes steady tow.
      const extraPace=Math.max(0,gauge.boost-gauge.tow);
      wake=Math.max(wake,5.2+3.1*weight+releaseWeight*2+extraPace*.65);
    }
  }
  // A front car can feel the reduced drag of an aligned follower. Give that
  // real partnership value until traffic or a faster clear route intervenes.
  if(!gauge.tow)return wake;
  let rear=0;
  for(const other of nearby){
    if(other.gap>=-5||other.gap<-25||Math.abs(other.lateral-car.lateral)>1.6)continue;
    const gap=other.gap+other.speed*POINTS*STEP-end.distance;
    if(gap>=-5||gap<-32)continue;
    const offset=Math.abs(lane-neighborLateral(other,POINTS*STEP));
    rear=Math.max(rear,clamp(1-offset/1.8,0,1)*clamp((30+gap)/22,0,1)*1.6);
  }
  return wake+rear;
}

function draftValue(car,lane,lateral,speed,nearby,basePace,weight,releaseWeight,oval){
  if(oval)return ovalDraftValue(car,lane,lateral,speed,nearby,basePace,weight,releaseWeight);
  const gauge=car.draftRun;
  if(!gauge?.boostScale||gauge.remaining>0||car.speed<45)return 0;
  if(gauge.charge===1){
    const lead=nearby.find(other=>other.id===gauge.target);
    if(!lead)return 0;
    for(let i=0;i<Math.min(4,POINTS);i++){
      const gap=lead.gap+lead.speed*(i+1)*STEP-speed[i].distance;
      const offset=lateral[i]-neighborLateral(lead,(i+1)*STEP);
      if(gap>-1&&gap<35&&Math.abs(offset)>=2.35&&
          (lateral[i]-gauge.origin)*Math.sign(offset)>=1.1){
        return 2.8+2.3*weight+releaseWeight*(1.0+2.0*weight);
      }
    }
    const end=speed[POINTS-1];
    const gap=lead.gap+lead.speed*POINTS*STEP-end.distance;
    // Keep the actual locked wake available when there is no safe release.
    return gap>=6&&gap<34&&Math.abs(lane-lead.lateral)<1.7?weight*releaseWeight:0;
  }
  let value=0;
  for(const other of nearby){
    if(other.gap<7||other.gap>38||other.speed<basePace-4.5||Math.abs(lane-other.lateral)>2.1)continue;
    const final=speed[POINTS-1];
    const gap=other.gap+other.speed*POINTS*STEP-final.distance;
    if(gap<6||gap>34||final.speed<other.speed-2.0)continue;
    const strength=clamp((35-gap)/24,0,1)*clamp(1-Math.abs(lane-other.lateral)/2.1,0,1);
    const chargeValue=other.id===gauge.lead?gauge.charge*(.6+releaseWeight*weight*2):0;
    value=Math.max(value,strength*(weight*(2.25+releaseWeight*1.2)+chargeValue));
  }
  return value;
}

function passingValue(car,lane,lateral,projected,nearby,attack,battle){
  let value=0;
  for(const other of nearby){
    if(other.gap<3||other.gap>30||Math.abs(other.lateral-car.lateral)>3.2||
        Math.abs(lane-other.lateral)<3.1||projected.speed<other.speed+.55)continue;
    // A recent loss of position is not itself a new overtaking opportunity.
    // A real speed advantage or a charged slingshot remains available.
    const chargedDraft=car.draftRun?.charge===1&&car.draftRun.target===other.id;
    if(car.aiRepassHold>0&&other.id===car.aiRepassTarget&&projected.speed<other.speed+2.0&&!chargedDraft)continue;
    const gain=projected.distance-other.speed*STEP*POINTS;
    const endGap=other.gap-gain;
    const endOffset=Math.abs(lateral[POINTS-1]-neighborLateral(other,STEP*POINTS));
    if(gain<1.2||endGap>14||endOffset<LANE_ROOM)continue;
    const useful=clamp(gain/5,0,1)*clamp((16-endGap)/10,.2,1);
    // Rivalry is worth pursuing only where a genuine pass route exists.
    // Other cars should receive exactly the same scoring as before.
    const rivalry=battle?.opponent===other?battle.strength:0;
    value=Math.max(value,(1+2.8*clamp(attack+.55*rivalry,0,1)+1.8*rivalry)*useful);
  }
  return value;
}

function updatePassClearance(car,nearby,strength){
  if(!strength)return null;
  // Track an actual opponent that was ahead when the pass began. The
  // intent label can change temporarily without losing the ongoing battle.
  const observed=nearby.filter(other=>other.gap>0&&other.gap<9&&
    Math.abs(other.lateral-car.lateral)>=2.3&&Math.abs(other.lateral-car.lateral)<6&&car.speed>other.speed+.25)
    .sort((a,b)=>a.gap-b.gap)[0];
  if(observed&&car.aiClearTarget<0){
    const planned=nearby.find(other=>other.id===car.aiPassTarget);
    // Adjacent cars can exchange positions even without an explicit pass
    // intent. Track the immediate encounter rather than a farther target.
    if(car.aiPassTarget<0||!planned||planned.gap>12){
      car.aiPassTarget=observed.id;
      car.aiPassAge=0;
    }
  }
  if(car.aiPassTarget>=0){
    const target=nearby.find(other=>other.id===car.aiPassTarget);
    if(!target||target.gap>38||car.aiPassAge>6){
      car.aiPassTarget=-1;
    }else if(target.gap<=-2&&Math.abs(target.lateral-car.lateral)>=2.7){
      car.aiClearTarget=target.id;
      car.aiClearLane=Math.abs(car.aiLane-car.lateral)<1.8?car.aiLane:car.lateral;
      car.aiClearHold=.65+1.20*strength;
      car.aiClearAge=0;
      car.aiCompletedPasses++;
      car.aiPassTarget=-1;
    }
  }
  if(car.aiClearTarget>=0){
    const target=nearby.find(other=>other.id===car.aiClearTarget);
    if(!target||target.gap>1.5||car.aiClearAge>1.9+1.2*strength||
        target.gap<=-7&&car.aiClearHold<=0){
      car.aiClearTarget=-1;
    }else return target;
  }
  // Protect the final overlap of a pass as well as the brief clear-out.
  const active=nearby.find(other=>other.id===car.aiPassTarget);
  return active&&active.gap<9?active:null;
}

function updateRecentOvertake(car,nearby,strength){
  if(!strength)return null;
  if(car.aiIncomingTarget>=0){
    const approaching=nearby.find(other=>other.id===car.aiIncomingTarget);
    if(!approaching||approaching.gap<-15||car.aiIncomingAge>4)car.aiIncomingTarget=-1;
    else if(approaching.gap>=2&&Math.abs(approaching.lateral-car.lateral)>=2.3){
      car.aiRepassTarget=approaching.id;
      car.aiRepassHold=.8+1.1*strength;
      car.aiIncomingTarget=-1;
    }
  }
  if(car.aiIncomingTarget<0){
    const approaching=nearby.filter(other=>other.gap<0&&other.gap>-8&&other.speed>car.speed+.25&&
      Math.abs(other.lateral-car.lateral)>=2.3&&Math.abs(other.lateral-car.lateral)<6)
      .sort((a,b)=>b.gap-a.gap)[0];
    if(approaching){
      car.aiIncomingTarget=approaching.id;
      car.aiIncomingAge=0;
    }
  }
  return car.aiRepassHold>0?nearby.find(other=>other.id===car.aiRepassTarget)??null:null;
}

function passRouteCost(car,lateral,projected,opponent,strength){
  if(!opponent||!strength)return 0;
  const initialOffset=Math.abs(opponent.lateral-car.lateral);
  if(initialOffset<2.2)return 0;
  let penalty=0;
  for(let i=0;i<POINTS;i++){
    const time=(i+1)*STEP;
    const gap=opponent.gap+opponent.speed*time-projected.path[i].distance;
    // Maintain clearance while the previous opponent is still alongside
    // or close behind. A genuinely open route on the other side is allowed.
    if(gap<-7.0||gap>8)continue;
    const offset=Math.abs(neighborLateral(opponent,time)-lateral[i]);
    if(offset<initialOffset-.45&&offset<3.6){
      penalty=Math.max(penalty,strength*4.0*clamp((3.6-offset)/1.4,0,1));
    }
  }
  return penalty;
}

function passReason(car,choice,nearby,canonical){
  if(choice.risk>5)return {intent:'recover',target:-1};
  const lead=nearby.filter(other=>other.gap>0&&other.gap<30&&Math.abs(other.lateral-car.lateral)<3.2
    &&Math.abs(other.lateral-choice.lane)>2.7).sort((a,b)=>a.gap-b.gap)[0];
  if(car.draftRun?.charge===1&&Math.abs(choice.lane-car.lateral)>1.2){
    return {intent:'pass',target:car.draftRun.target};
  }
  if(lead&&Math.abs(choice.lane-car.lateral)>1.2&&choice.speed>lead.speed+.45)return {intent:'pass',target:lead.id};
  if(car.aiIntent==='pass'&&car.aiTarget>=0){
    const opponent=nearby.find(other=>other.id===car.aiTarget);
    if(opponent&&opponent.gap>-9&&opponent.gap<25&&Math.abs(choice.lane-car.aiLane)<1.7){
      return {intent:'pass',target:car.aiTarget};
    }
  }
  const following=nearby.filter(other=>other.gap>5&&other.gap<34&&Math.abs(other.lateral-choice.lane)<2.25)
    .sort((a,b)=>a.gap-b.gap)[0];
  if(following&&car.draftRun?.strength>.18)return {intent:'draft',target:following.id};
  if(following&&choice.speed<following.speed+1.7)return {intent:'follow',target:following.id};
  if(choice.defending)return {intent:'defend',target:choice.defending.id};
  if(Math.abs(choice.lane-canonical)<.8&&Math.abs(car.lateral-canonical)>2)return {intent:'rejoin',target:-1};
  return {intent:'race',target:-1};
}

// Use the same physical radiator-obstruction geometry as the engine when
// judging whether a proposed line will deliver cooler air. A hot driver
// still respects traffic clearance and can continue following if trapped.
function predictedCoolingBlock(nearby,lateral,projected){
  let blockage=0;
  const time=POINTS*STEP,position=lateral[POINTS-1];
  for(const other of nearby){
    const gap=other.gap+other.speed*time-projected.distance;
    blockage=Math.max(blockage,drafting.coolingWake(gap,position-neighborLateral(other,time)));
  }
  return blockage;
}

function nextPlan(pack,car,track,player,edge,pace,basePace,settings,profile,engineAcceleration){
  const oval=packRacingVenue(track);
  // A weak draft is a smaller tactical reward, even when the same wake is
  // strong enough to charge the gauge. This affects route scoring only.
  const weakDraftTrack=track.aiDifficulty==='Hard'&&['golden','hot-motor','hot-liberty'].includes(track.id);
  const wakeScale=weakDraftTrack?drafting.draftCategoryFactor(track):1;
  const canonical=oval?clamp(car.aiLane,-edge,edge):preferredLane(car,track,edge,settings,profile);
  const nearby=nearbyCars(pack,car,player,track);
  const battle=rivalBattle(car,nearby,track,profile,settings);
  const urgency=car.aiLateAggression;
  const attack=clamp(trait(settings,profile,'attack')+urgency*.48,0,1);
  const commitment=clamp(trait(settings,profile,'commitment')-.18*urgency,0,1);
  const draft=trait(settings,profile,'draft');
  const heatConcern=drafting.heatConcern(car.draftRun);
  const defense=clamp(trait(settings,profile,'defense')+urgency*.30,0,1);
  const opportunity=clamp((settings.passOpportunity??0)+urgency*.65,0,1);
  const trafficCommitment=settings.trafficCommitment??1;
  const releaseWeight=settings.draftRelease??0;
  // All drivers clear an opponent before freely switching lanes, including
  // the lower difficulties. Keep the small base hold shorter than Hard's.
  const postPass=Math.max(oval ? .42 : .18,settings.postPassCommitment??0);
  const protectedOpponent=updatePassClearance(car,nearby,postPass);
  const recentOvertaker=updateRecentOvertake(car,nearby,postPass);
  const returning=recentOvertaker&&car.draftRun?.charge===1&&car.draftRun.target===recentOvertaker.id?null:recentOvertaker;

  const lanes=[],speeds=[];
  const addLane=value=>{
    const lane=clamp(value,-edge,edge);
    if(!lanes.some(other=>Math.abs(other-lane)<.55))lanes.push(lane);
  };
  const addSpeed=value=>{
    const speed=clamp(value,0,pace);
    if(!speeds.some(other=>Math.abs(other-speed)<.75))speeds.push(speed);
  };
  addLane(canonical);addLane(car.aiLane);addLane(car.lateral);
  if(car.aiClearTarget>=0)addLane(car.aiClearLane);
  if(!oval){addLane(canonical-3.7);addLane(canonical+3.7);}
  // Slower traffic ahead and the actual draft target provide deliberate pass
  // paths. Consider the closest useful cars, not the entire distant field.
  const ahead=nearby.filter(other=>other.gap>0&&other.gap<45)
    .sort((a,b)=>a.gap+Math.abs(a.lateral-car.lateral)*1.7-b.gap-Math.abs(b.lateral-car.lateral)*1.7).slice(0,3);
  for(const other of ahead){
    if(!oval){addLane(other.lateral-3.7);addLane(other.lateral+3.7);if(other.gap>7)addLane(other.lateral);continue;}
    const inLine=Math.abs(other.lateral-canonical)<3.25||Math.abs(other.lateral-car.lateral)<3.25;
    const closing=car.speed-other.speed;
    const needRoom=other.gap<8.5+Math.max(0,closing)*.9;
    const hasPace=closing>1.25&&basePace>other.speed+1.25&&other.gap<23&&
      ((car.draftRun?.strength??0)<.35||other.gap<10);
    const armed=ovalReleaseReady(car,other,draft,releaseWeight);
    // Stay with a line while accumulating its draft. Look for an adjacent
    // opening when the line is closing, blocked, or a useful boost is ready.
    const cooling=heatConcern>.25&&other.gap<40;
    if(inLine&&(needRoom||hasPace||armed||cooling)){
      addLane(other.lateral-3.7);addLane(other.lateral+3.7);
    }
    // Join an already moving line before the overlap, not between two cars.
    if(other.gap>10&&other.speed>=basePace-2.8&&Math.abs(other.lateral-canonical)<7.7)addLane(other.lateral);
  }
  if(car.draftRun?.charge===1){
    const target=nearby.find(other=>other.id===car.draftRun.target);
    if(target&&(!oval||ovalReleaseReady(car,target,draft,releaseWeight))){
      addLane(target.lateral-3.8);addLane(target.lateral+3.8);
    }
  }
  // A driver can choose one defensive positioning move when a faster rival
  // is approaching, but will hold the line if the challenger is alongside.
  const activeDefender=car.aiIntent==='defend'&&car.aiHold>0?
    nearby.find(other=>other.id===car.aiTarget&&other.gap<-3&&other.gap>-38):null;
  const challenger=activeDefender??nearby.filter(other=>other.gap<-9&&other.gap>-30&&other.speed>car.speed+1.3&&
    Math.abs(other.lateral-car.lateral)>1.2&&Math.abs(other.lateral-car.lateral)<4.4)
    .sort((a,b)=>b.gap-a.gap)[0];
  const defendingRival=battle&&battle.opponent===challenger?battle.strength:0;
  const defendingStrength=clamp(defense+defendingRival*.55,0,1);
  const defendNow=!oval||urgency>.12;
  const defender=activeDefender??(defendNow&&challenger&&defendingStrength>.39&&car.aiDefendCooldown<=0&&car.aiIntent!=='pass'&&car.aiClearTarget<0?challenger:null);
  const defendingLane=activeDefender?car.aiLane:defender?.lateral;
  if(defender)addLane(defendingLane);

  addSpeed(pace);addSpeed(car.speed);addSpeed(car.speed-2.5);addSpeed(car.speed-6);addSpeed(car.speed-10);
  for(const other of ahead){
    addSpeed(other.speed+clamp((other.gap-8)*.62,-9,12));
    if(car.aiLaunchActive)addSpeed(launchMotion(other,.8).speed+clamp((other.gap-8)*.62,-9,12));
  }

  let best=null,hold=null,clearPlan=null;
  const velocity=pack.lateralSpeed[car.id]??0;
  const releaseLead=oval&&car.draftRun?.charge===1?nearby.find(other=>other.id===car.draftRun.target):null;
  const speedPlans=speeds.map(speed=>({speed,projected:speedTrajectory(car,speed,car.draftRun?.remaining>0,engineAcceleration)}));
  for(const lane of lanes){
    const lateral=laneTrajectory(car,lane,velocity);
    for(const {speed,projected} of speedPlans){
      const risk=scoreRisk(lateral,projected.path,nearby,car,urgency);
      const wake=draftValue(car,lane,lateral,projected.path,nearby,basePace,draft,releaseWeight,oval)*wakeScale;
      const progress=projected.distance/(STEP*POINTS)*.76+projected.speed*.24;
      const pass=risk<2?opportunity*passingValue(car,lane,lateral,projected,nearby,attack,battle):0;
      const release=risk<1.2&&ovalReleaseRoute(car,releaseLead,lane,lateral,projected.path,draft,releaseWeight);
      // A clear slingshot is a committed pass, so it should not inherit the
      // full cost of an elective groove change while already drafting.
      const lineCost=Math.abs(lane-canonical)*(.28+.10*settings.groove)*(release ? .3 : pass>0?1-.45*opportunity:1);
      const movementCost=Math.abs(lane-car.lateral)*(.14+.12*(1-attack))*(release ? .55 : 1);
      const committed=car.aiIntent==='pass'||car.aiIntent==='defend'||car.aiIntent==='clear';
      const changeCost=Math.abs(lane-car.aiLane)*(.24+.32*commitment)*(car.aiHold>0?1.35:1)
        *(committed?1:trafficCommitment)*(release ? .45 : 1);
      const defend=defender&&Math.abs(lane-defendingLane)<1.0&&risk<.4&&(activeDefender||Math.abs(lane-car.lateral)>1.2)?
        defendingStrength*1.25+4.5*defendingRival:0;
      const protection=passRouteCost(car,lateral,projected,protectedOpponent,postPass)+
        passRouteCost(car,lateral,projected,returning,postPass*.55);
      const heatCost=heatConcern>0?heatConcern*(4+6*heatConcern)*predictedCoolingBlock(nearby,lateral,projected):0;
      const score=progress+wake+pass+defend-lineCost-movementCost-changeCost-risk-protection-heatCost;
      const choice={lane,speed,risk,score,progress,defending:defend>0?defender:null};
      if(!best||score>best.score)best=choice;
      if(Math.abs(lane-car.aiLane)<.55&&(!hold||score>hold.score))hold=choice;
      if(car.aiClearTarget>=0&&Math.abs(lane-car.aiClearLane)<.55&&(!clearPlan||score>clearPlan.score))clearPlan=choice;
    }
  }
  // Keep a viable chosen path unless switching offers an actual gain. Safety
  // always supersedes this commitment threshold.
  const holdWeight=car.aiIntent==='pass'||car.aiIntent==='defend'||car.aiIntent==='clear'?1:trafficCommitment;
  const lineHold=oval?1.05+commitment*.95:(.35+commitment*.75)*holdWeight;
  if(hold&&hold.risk<1&&best.risk>=hold.risk-(oval ? .25 : 0)&&best.score-hold.score<lineHold)best=hold;
  // Hold the completed passing route for a moment. Never sacrifice safe
  // progress around new traffic simply to maintain this short commitment.
  if(clearPlan&&clearPlan.risk<1.5&&clearPlan.risk<=best.risk+1&&
      clearPlan.progress>=best.progress-(.2+1.5*postPass)){
    best=clearPlan;
    car.aiClearHolds++;
  }
  const clearing=car.aiClearTarget>=0&&Math.abs(best.lane-car.aiClearLane)<.65;
  if(car.aiClearTarget>=0&&!clearing)car.aiClearTarget=-1;
  const {intent,target}=clearing?{intent:'clear',target:car.aiClearTarget}:passReason(car,best,nearby,canonical);
  if(postPass&&intent==='pass'&&car.aiPassTarget<0){
    const opponent=nearby.find(other=>other.id===target&&other.gap>0&&other.gap<35);
    if(opponent){
      car.aiPassTarget=target;
      car.aiPassAge=0;
      car.aiClearTarget=-1;
    }
  }
  if(intent!==car.aiIntent||target!==car.aiTarget){
    car.aiIntentChanges++;
    if(intent==='pass')car.aiPassAttempts++;
    if(intent==='recover')car.aiRecovered++;
    if(intent==='defend')car.aiDefendCooldown=3.2;
    car.aiHold=intent==='pass'?1.15+commitment*1.0:intent==='defend'?1.4+commitment*.7:.5+commitment*.5;
  }
  car.aiIntent=intent;
  car.aiTarget=target;
  car.aiLane=best.lane;
  car.aiSpeed=best.speed;
  car.aiPlanCount++;
  // Per-driver timing keeps planning work distributed without random frame
  // behavior. The consistency trait controls small, seeded reaction variation.
  const noise=Math.sin((car.id+1)*4.13+car.aiPlanCount*1.73+(pack.variation??0));
  car.aiClock=(oval ? .25 : .19)+.045*(1-profile.consistency)+noise*.035*settings.variability;
}

function safeTarget(pack,car,player,track,lane,speed){
  // Protect against an unexpected change between planning ticks. The target
  // lane stays a gradual move under the original steering response.
  let safeLane=lane,safeSpeed=speed;
  const current=car.lateral,velocity=pack.lateralSpeed[car.id]??0;
  const urgency=car.aiLateAggression??0;
  const next=current+clamp((lane-current)*.65+velocity*.12,-1.5,1.5);
  const check=(other,id,otherVelocity)=>{
    if(other===car||other.crash?.height>1.6||other.crash?.flying)return;
    const gap=signedGap(car.s,other.s,track.totalLength);
    if(gap<-15||gap>37)return;
    const otherLane=other.lateral+clamp((otherVelocity??0)*.32,-1.5,1.5);
    const future=gap+(other.speed-car.speed)*.35;
    if(Math.abs(next-otherLane)<2.75-.32*urgency&&Math.abs(future)<CLEARANCE+.35-.65*urgency&&
      Math.abs(next-otherLane)<Math.abs(current-other.lateral)-.14){
      safeLane=current;
    }
    const aimed=safeLane===lane?next:current;
    if(gap>0&&Math.abs(aimed-otherLane)<2.65){
      const margin=gap-7.6+.95*urgency;
      let followingSpeed=other.speed;
      // A car closing into the current safety envelope must still brake.
      // Otherwise anticipate only the acceleration actually observed at green.
      const closing=Math.max(0,car.speed-other.speed);
      if(car.aiLaunchActive&&gap>7.6&&(closing===0||(gap-CLEARANCE)/closing>.85)){
        const launch=pack.aiLaunchFrame?.get(id);
        if(launch?.acceleration>0)followingSpeed=launchMotion({speed:other.speed,launchAcceleration:launch.acceleration,launchTarget:launch.target},.72).speed;
      }
      safeSpeed=Math.min(safeSpeed,followingSpeed+clamp(margin*.85,-15,25));
    }
  };
  for(const other of pack.cars)check(other,other.id,pack.lateralSpeed[other.id]);
  if(pack.cars.length>1&&player&&!player.finished)check(player,39,player.lateralVel);
  return {lane:safeLane,speed:Math.max(0,safeSpeed)};
}

export function planRival(pack,car,player,track,dt,edge,paceTarget,cleanAirLimit=Infinity,maximumSpeed=Infinity,engineAcceleration=null){
  const settings=track.aiSettings??racecraftSettings;
  const profile=traitsFor(track,car);
  if(car.aiClock===undefined)resetRivalPlanning(car);
  // The rolling-start routine resets planner state before assigning the
  // grid. Seed the line from the actual grid on its first green step.
  if(car.aiPlanCount===0||!Number.isFinite(car.aiLane)||!Number.isFinite(car.aiSpeed)){
    car.aiLane=car.lateral;
    car.aiSpeed=car.speed;
  }
  // The existing engine supplies speed and grip behavior. Trait effects
  // adjust corner confidence/care only modestly and remain bounded.
  const sample=track.sampleAt(car.s+car.speed*.35);
  const turn=clamp(Math.abs(sample.curvature)/.008,0,1);
  const wearProgress=timeToFinish(car,track,player);
  const qualifying=pack.cars.length===1&&!car.draftRun&&!car.raceWear;
  car.aiLateAggression=qualifying?0:lateRaceAggression(pack,car,player,wearProgress,settings,profile);
  const confidence=(trait(settings,profile,'cornerConfidence')-.38)*.95*turn;
  const care=qualifying?0:(trait(settings,profile,'tireCare')-.35)*.75*turn*(1-wearProgress)*-1;
  const latePush=1+.018*car.aiLateAggression;
  const heatPenalty=drafting.speedPenalty(car.draftRun);
  const basePace=Math.max(0,Math.min(cleanAirLimit,paceTarget*driverPaceMultiplier(profile,qualifying,wearProgress)*latePush+confidence+care)-heatPenalty);
  car.aiCleanPace=basePace;
  car.aiFullPack=pack.cars.length>2;
  let pace=basePace;
  if(qualifying){
    // Qualifying uses the same groove and corner timing without traffic or
    // any race-only draft supply.
    return {lane:preferredLane(car,track,edge,settings,profile),speed:Math.max(0,pace)};
  }
  const gauge=car.draftRun;
  const id=car.id;
  if(gauge){
    drafting.scan(gauge,car,pack.cars,player?.finished?null:player,track.totalLength,packRacingVenue(track));
    const strength=gauge.strength;
    pack.tow[id]=mix(pack.tow[id]??0,strength,smooth(strength>(pack.tow[id]??0)?7:2.4,dt));
    pace+=drafting.bonus(gauge,pack.tow[id]);
    if(packRacingVenue(track))car.aiDraftReadyTime=gauge.charge===1?
      (car.aiDraftReadyTime??0)+dt:0;
  }
  pace=Math.min(pace,Math.max(0,maximumSpeed-heatPenalty));
  if(car.aiLaunchActive)car.aiLaunchPace=pace;

  car.aiClock-=dt;
  car.aiHold=Math.max(0,car.aiHold-dt);
  car.aiDefendCooldown=Math.max(0,car.aiDefendCooldown-dt);
  if(car.aiPassTarget>=0)car.aiPassAge+=dt;
  if(car.aiClearTarget>=0){
    car.aiClearHold=Math.max(0,car.aiClearHold-dt);
    car.aiClearAge+=dt;
  }
  if(car.aiIncomingTarget>=0)car.aiIncomingAge+=dt;
  car.aiRepassHold=Math.max(0,car.aiRepassHold-dt);
  if(car.aiClock<=0)nextPlan(pack,car,track,player,edge,Math.max(0,pace),Math.max(0,basePace),settings,profile,engineAcceleration);
  // A refreshed corner limit or expiry of a boost takes effect immediately.
  const decision=safeTarget(pack,car,player,track,car.aiLane,Math.min(car.aiSpeed,pace));
  if(car.aiLaunchActive)car.aiLaunchCommand=decision.speed;
  if(gauge){
    const braking=decision.speed<car.speed-2.8;
    const releasing=gauge.charge===1&&car.aiIntent==='pass'&&Math.abs(decision.lane-car.lateral)>1;
    const throttle=braking?0:decision.speed>=car.speed?1:
      decision.speed>=car.speed-.75||releasing&&decision.speed>=car.speed-1.5?.48:.30;
    drafting.advance(gauge,car,dt,throttle,
      braking?.12:0,!!car.crash?.flying);
  }
  return decision;
}
