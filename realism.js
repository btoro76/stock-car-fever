import {installSettings} from "./settings.js?v=26";
import {trackSelector} from "./ironworks.js?v=7";
import * as Drafting from "./drafting.js?v=5";
import {installSeason,schedule} from "./season.js?v=43";
import * as Racecraft from "./ai-racecraft.js?v=19";
import {driverTraits,raceDayTraits} from "./ai-driver-profiles.js?v=3";
import {installFrameMonitor} from "./frame-performance.js?v=3";
import {LapTelemetry,tireWearPercent,vehicleDamagePercent} from "./lap-telemetry.js?v=2";
import {createRaceMusicLoader} from "./track-music.js?v=1";
// The upstream standalone game contains embedded assets and a compiled module.
// Keep that bundle intact; apply the exact, checked changes below before it runs.
const edits = [
  ['this.audio.startBGM(),A){', 'this.audio.startBGM(this.track),A){'],
  ['startBGM(){if(this.stopBGM(),this.fading=!1,this.lastHit=-1,this.mix)', 'startBGM(track){if(this.stopBGM(),this.fading=!1,this.lastHit=-1,this.mix)'],
  ['this.finalLap=!1,this.song??(this.song=fetch(gl).then(M=>M.arrayBuffer()).then(M=>A.decodeAudioData(M))),this.song.then(M=>{if(this.raceId!==a)return;const e=A.createBufferSource();e.buffer=M,e.loop=!0,e.loopEnd=M.duration,e.playbackRate.value=this.finalLap?2**(1/12):1,this.songLevel=It(A,t,this.musicOn?BM*this.musicVolume:0),e.connect(this.songLevel),this.score=e,e.start()}).catch(M=>{this.song=void 0,console.warn("Unable to decode race music",M)})', `this.finalLap=!1;
  this.raceMusicLoader??=globalThis.RollingTrackMusicLoader();
  this.raceMusicLoader.load(A,track,gl).then(({buffer,loopStart,loopEnd})=>{
    if(this.raceId!==a)return;
    const e=A.createBufferSource();
    e.buffer=buffer;
    e.loop=true;
    e.loopStart=loopStart;
    e.loopEnd=loopEnd;
    e.playbackRate.value=this.finalLap?2**(1/12):1;
    this.songLevel=It(A,t,this.musicOn?BM*this.musicVolume:0);
    e.connect(this.songLevel);
    this.score=e;
    e.start();
  }).catch(error=>{if(this.raceId===a)console.warn("Unable to decode race music",error)})`],
  ['v(this,"landed",!1);v(this,"touch",0)}get active(){', 'v(this,"landed",!1);v(this,"touch",0);v(this,"vehicleDamage",0)}get active(){'],
  // Count a distinct successful wreck once. Minor contact and crash recovery
  // do not modify the persistent damage reading.
  ['return this.duration=1.04+.34*M,this.time=0,this.side=Math.sign(s)||1,this.pitch=i?.45:.18,!0', 'return this.duration=1.04+.34*M,this.time=0,this.side=Math.sign(s)||1,this.pitch=i?.45:.18,this.vehicleDamage=Math.min(100,(this.vehicleDamage??0)+10),!0'],
  ['class Zc{', `
// 0 = original arcade physics; 1 = grip-limited, speed-sensitive handling.
const slipstream=globalThis.RollingDraft;
let realism=.5;
try{
  const level=localStorage.getItem("rollingstart.realism");
  if(level?.trim()&&Number.isFinite(Number(level)))realism=Nt(Number(level),0,1);
}catch{}
const realMix=(arcade,sim)=>Ds(arcade,sim,realism);
// On Ironworks the shorter low line scrubs speed sooner in a drift.
// Ease into the change with banking, and cap the outside benefit before the wall.
function ironDriftSpeed(sample,lateral,gas){
  const lane=Nt(lateral,-9,8);
  const inside=JA(-lane,1,9);
  const offset=lane*.37+inside*(1.05-1.55*JA(gas,.82,1));
  return 81.25+JA(sample.bank,.10,.51)*offset;
}
// Silver State has two linked corners on the return leg. The first pair
// is faster. Blend the extra load in by arc length and local curvature.
function silverLoad(track,e,level){
  const lap=e.s/track.totalLength,k=Math.abs(e.curvature);
  const back=JA(lap,.625,.68)*(1-JA(lap,.87,.915));
  return Ds(.29+.32*level,1,back)*(.70*JA(k,.0029,.0057)+.30*JA(k,.0057,.0085));
}
// A brake tap alone earns nothing. The rear must actually step out into
// the corner. Too little yaw or too much sideways travel still scrubs speed.
function silverSlide(car,e,angle){
  if(!car.isDrifting||car.slideDirection*e.curvature<=0)return 0;
  const yaw=-angle*car.slideDirection;
  return JA(car.rearSlip,.23,.56)*JA(yaw,.07,.19)*(1-JA(yaw,.46,.66));
}
// The same stock car is on the track for the player and the AI. Blackwater's
// 33-degree banking supports near-straightaway speed on a stable full-power
// line, with a small additional drag allowance at the two tightest apexes.
const blackTop=205/Wr;
function blackScrub(sample){
  const k=Math.abs(sample.curvature);
  return (5*JA(k,.00085,.00215)+3*JA(k,.0025,.0045))/Wr;
}
function blackSpeedLimit(car,sample){
  const wear=car.raceWear;
  return blackTop*raceSpeed(wear)*vehicleSpeed(car)-blackScrub(sample)-blackTop*(1-raceCornerSpeed(wear,sample));
}
function blackEfficiency(car,track){
  if(track.aiRacecraft&&track.aiCareerYear!=null&&track.aiPerformance?.length){
    // Driver and career ratings describe useful pace below the car's
    // physical ceiling. A 10% rating advantage never means 20 extra MPH.
    return 1-Nt(.015-.12*((track.aiPerformance[car.id]??1)-1),0,.075);
  }
  return 1-Nt((92.5-ratedRivalBase(car,track))*.0035,0,.075);
}
function blackTarget(car,sample,track){
  return blackSpeedLimit(car,sample)*blackEfficiency(car,track);
}
function realGrip(sample){return 15.2*Math.cos(sample.bank)}
// Track coordinates are compressed compared with full-size racing circuits.
// Calibrate the lateral demand to the existing game's world scale, not raw SI metres.
const realCurveDemand=(sample,track)=>sample.curvature*(track?.cornerDemandScale??.30);
// Banking offsets lateral tyre load. Measure it in the same way for both
// drivers, including extra scrub from steering, braking or lateral motion.
function blackTireLoad(sample,speed,gas,brake,slip,steer,lateralVel){
  const corner=Math.min(1,Math.abs(realCurveDemand(sample)*speed*speed+Math.sin(sample.bank)*9.81)/15.2);
  return .26+.18*gas+.42*brake+.55*slip+.14*Math.max(corner,Math.abs(steer))+.28*corner+.24*Math.min(1,Math.abs(lateralVel)/12);
}
function standardTireLoad(sample,speed,gas,brake,slip,steer,lateralVel,track){
  const demand=realCurveDemand(sample,track)*speed*speed;
  const corner=Math.min(1,Math.abs(demand)/15.2);
  const overload=track?.cornerDemandScale>.30?Math.max(0,Math.abs(demand+Math.sin(sample.bank)*9.81)/realGrip(sample)-1):0;
  return .26+.18*gas+.42*brake+.55*slip+.14*Math.abs(steer)+.28*corner+.24*Math.min(1,Math.abs(lateralVel)/12)+.75*overload;
}
function rivalSteeringLoad(sample,speed,track){
  return Math.min(1,Math.abs(realCurveDemand(sample,track)*speed*speed+Math.sin(sample.bank)*9.81)/15.2);
}
// Preserve the arcade field below 25%. At 25% close 30% of the gap to
// the front runners; at 100% close 65%, primarily by lifting the backmarkers.
const realFieldCompression=()=>realism<.25?0:.30+.35*(realism-.25)/.75;
const realRivalBase=pace=>pace+Math.max(0,92.5-pace)*realFieldCompression();
// The original bundle hardcodes a permanent speed ranking. Career and track
// ratings supersede that ranking, using its field-average base speed. Old
// qualifying grids continue with the original speed model for that event.
const ratedRivalBase=(car,track)=>realRivalBase(track.aiRacecraft&&track.aiCareerYear!=null&&track.aiPerformance?.length?85.65:car.baseMaxSpeed);
// Ironworks: spread rivals across three grooves, with more speed on the
// longer outside arc. The same controller runs qualifying and race traffic.
function ironTarget(car,turn,autoPenalty,track){
  const level=JA(realism,.65,1);
  const deficit=Math.max(0,92.5-ratedRivalBase(car,track));
  const straight=92.8-autoPenalty-.62*deficit;
  const apex=84.45-autoPenalty-.62*deficit-7.4*level+
    Nt(car.lateral,-9,9)*.37+(car.id%5-2)*.22;
  return Ds(straight,apex,turn);
}
function ironLine(car,variation){
  const groove=[-7.2,.1,7.2][(car.id*7+Math.floor(car.id/4))%3];
  return groove+1.15*Math.sin(car.totalDistance*.007+variation+car.id*3.1);
}
// Golden State: preserve straight-line pace, then lift progressively for
// the coastal esses and inland right. Both qualifying and race AI look ahead.
function goldenTarget(car,sample,turn,autoPenalty,track){
  const bend=JA(Math.abs(sample.curvature),.0045,.010);
  return ratedRivalBase(car,track)-autoPenalty-turn*(7+car.id%4*1.6)-bend*5.6;
}
function realCurveSpeed(sample,track){
  const k=Math.abs(realCurveDemand(sample,track));
  return k<.00005?98:Math.min(98,Math.sqrt(Math.max(5,realGrip(sample)-Math.sign(sample.curvature)*Math.sin(sample.bank)*9.81)/k));
}
const technicalHandling=track=>track?.id==="hot-moonshine";
// Race-only tire condition and sustainable pace. Every AI has an independent
// race-day profile; driver-induced wear for the player is deterministic.
function raceWearProfile(seed,id,level,length,laps=8,player=false,profile=null){
  let state=(seed^Math.imul(id+1,0x9e3779b9))>>>0;
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  const strength=level<.25?0:.38+.62*(level-.25)/.75;
  const form=(random()-.5)*.034*strength;
  const durability=.82+random()*.36;
  const phase=random()*Math.PI*2,period=1.1+random()*1.6;
  const fadeStart=.28+random()*.36;
  const fadeChance=random();
  const fade=(fadeChance<.34?.008+random()*.010:.001+random()*.004)*strength;
  if(profile&&!player){
    // Tire sustainability is a permanent driver characteristic, with only
    // the modest event form changes already present in the roster profile.
    const care=.7*profile.tireCare+.3*profile.consistency;
    return {strength,length:length*laps,distance:0,wear:0,player,form:0,
      durability:1.24-.48*care,phase:0,period:0,fadeStart:.42+.26*care,
      fade:(.002+.012*(1-care))*strength,structured:true};
  }
  return {strength,length:length*laps,distance:0,wear:0,player,
    form:player?0:form,durability:player?1:durability,phase,period,fadeStart,fade:player?0:fade};
}
function advanceRaceWear(p,dt,speed,load,extraWear=0){
  if(!p||!p.strength||dt<=0)return;
  const distance=Math.max(0,speed)*dt;
  p.distance+=distance;
  p.wear=Nt(p.wear+distance/p.length*(.24+.66*Nt(load,0,1.5))*p.durability*p.strength*(1+extraWear),0,1);
}
function tireFailure(car){
  const tires=car.raceWear;
  if(!tires||tires.tireFailed||tires.wear<=.5||(car.crash?.vehicleDamage??0)<25)return false;
  tires.tireFailed=true;
  return true;
}
const vehicleSpeed=car=>1-.001*Nt(car.crash?.vehicleDamage??0,0,100);
const raceGrip=p=>p?(1-.16*p.wear)*(p.tireFailed ? .73 : 1):1;
const gripPercent=p=>Math.round(100*raceGrip(p));
const raceSpeed=p=>p?.tireFailed ? .88 : 1;
// Worn tires cost pace chiefly in turns, with sustained load on banked ovals
// and the tightest corners consuming the greatest amount of grip.
const raceCornerSpeed=(p,sample)=>p?1-.17*p.wear*JA(Math.abs(sample.curvature),.00035,.0035):1;
const racePower=p=>p?1-.08*p.wear:1;
function straightGearTop(track,transmission="AT"){
  return track.id==="black"?blackTop:(yB[transmission]??yB.AT)/3.6;
}
const longitudinalStrength=()=>JA(realism,0,.5);
function longitudinalAcceleration(car,track,gear,limit,speed,wake,driftAid=0,transmission="AT"){
  const top=straightGearTop(track,transmission),d=car.draftRun;
  const aeroBonus=d?slipstream.bonus(d,wake):realMix(7,2.2)*wake;
  const equilibrium=top*raceSpeed(car.raceWear)*vehicleSpeed(car)+(car.hotLapBoostMph??0)/Wr+
    aeroBonus-(d?slipstream.speedPenalty(d):0);
  const ratio=Nt(speed/Math.max(1,equilibrium),0,1);
  // Aerodynamic resistance grows with speed. Retain the lower-gear punch,
  // but taper net power smoothly as fourth gear approaches its equilibrium.
  const recovery=Nt((car.engineRecovery??0)/.8,0,1);
  // A major impact already cost substantial speed. Allow a short, strong
  // recovery without changing the car's mechanical maximum or rewarding rubs.
  const taperStart=.82+.12*recovery;
  const strength=longitudinalStrength();
  const topTaper=Nt((1-ratio**3)/(1-taperStart**3),0,1);
  const taper=gear===4?(strength===1?topTaper:Ds(1,topTaper,strength)):1;
  const technical=technicalHandling(track);
  const exitAid=technical?Ds(.42,.22,JA(realism,.25,.65)):.42;
  const engine=Rc[gear]*(1.15-.55*speed/limit)*realMix(1,.55)*racePower(car.raceWear)*(1+exitAid*driftAid);
  let draft=realMix(6,2.6)*wake;
  if(d){
    const tow=realMix(6,2.6)*slipstream.aeroStrength(d,wake)*d.draftScale;
    const releaseTow=realMix(6,2.6)*(d.tow>0?Nt((d.boostStart??0)/d.tow,0,1):0)*d.draftScale;
    if(d.remaining>0){
      const boostForce=Ds(releaseTow,7*d.boostScale,slipstream.boostRamp(d));
      const fade=slipstream.boostFade(d);
      draft=fade===1?boostForce:Ds(tow,boostForce,fade);
    }else draft=tow;
  }
  const aeroScale=Nt((speed/top)**2,0,1);
  const acceleration=Math.max(0,(engine+draft*(strength===1?aeroScale:Ds(1,aeroScale,strength)))*taper);
  if(technical&&gear>=3&&!recovery){
    // Third gear may be selected mid-corner. It must not restore the
    // lower-gear launch punch just because a driver has scrubbed a few MPH.
    const exitLimit=7.15-1.6*JA(ratio,.60,.84);
    return Ds(acceleration,Math.min(acceleration,exitLimit),strength);
  }
  return acceleration;
}
function rivalEngineAcceleration(car,track,transmission="AT",speed=car.speed,wake=car.draftRun?.strength??0,launch=car.aiLaunchActive===true){
  const gear=speed>=Jc[3]?4:speed>=Jc[2]?3:speed>=Jc[1]?2:1;
  const limit=gear===4?straightGearTop(track,transmission):bc[gear];
  const acceleration=longitudinalAcceleration(car,track,gear,limit,speed,wake,0,transmission);
  const strength=longitudinalStrength();
  return launch||strength===1?acceleration:Ds(11,acceleration,strength);
}
function driftQuality(car,track,sample,angle,gas,brake){
  if(!car.isDrifting||car.slideDirection*sample.curvature<=0||car.wallRecovery>0||
      track.id==="black"||track.id==="hot-beach")return 0;
  const yaw=-angle*car.slideDirection;
  const demand=Math.abs(realCurveDemand(sample,track)*car.speed**2+Math.sin(sample.bank)*9.81)/realGrip(sample);
  const technical=technicalHandling(track)?JA(realism,.25,.65):0;
  return JA(Math.abs(sample.curvature),Ds(.0028,.0021,technical),Ds(.005,.0037,technical))*JA(demand,Ds(.45,.37,technical),Ds(.80,.70,technical))*
    JA(car.speed,50,60)*JA(yaw,Ds(.07,.05,technical),Ds(.13,.11,technical))*(1-JA(yaw,.30,.44))*
    JA(car.rearSlip,Ds(.18,.11,technical),Ds(.32,.25,technical))*(1-JA(car.rearSlip,.65,.85))*
    JA(track.roadHalfWidth-Math.abs(car.lateral),1.6,3)*
    (1-JA(Math.abs(car.lateralVel),3.5,9))*JA(gas,.22,.6)*(1-JA(brake,.08,.25));
}
function rivalRacePace(p){
  if(!p||!p.strength)return 1;
  const progress=Nt(p.distance/p.length,0,1);
  const fade=JA(progress,p.fadeStart,1)*p.fade;
  const wave=p.structured?0:Math.sin(progress*Math.PI*2*p.period+p.phase)*.006*p.strength;
  return raceSpeed(p)+p.form+wave-fade;
}
class Zc{`],
  // A light, correctly aligned drift can stay rotated through a fast bend.
  // End the slide normally as soon as the driver unwinds onto the straight.
  ['(this.rearSlip<.26&&this.rotationImpulse<.12&&-this.driftAngle*IA<.26||this.speed<32||i)', `((()=>{
    const hold=technicalHandling(s)&&e.curvature*IA>0&&Math.abs(e.curvature)>.0018&&(g>.35||w>.08)?JA(realism,.25,.65):0;
    return this.rearSlip<Ds(.26,.16,hold)&&this.rotationImpulse<.12&&-this.driftAngle*IA<Ds(.26,.12,hold);
  })()||this.speed<32||i)`],
  ['this.gasAmount=i?0:g;const E=', 'this.gasAmount=i?0:g;this.brakeAmount=i?0:w;if(!i&&this.draftRun)slipstream.advance(this.draftRun,this,A,g,w,this.crash.landed||this.wallRecovery>0);const E='],
  ['if(A<=0)return M;if(this.crash.step(A)', 'if(A<=0)return M;if(!i)M.tireFailure=tireFailure(this);if(this.crash.step(A)'],
  ['this.steerInput=Pt(this.steerInput,B,D,A)', 'this.steerInput=Pt(this.steerInput,B,realMix(D,E?6.5:B===0?5:6),A)'],
  ['this.rotationImpulse=1.25+1.65*this.frontLoad+2.45*this.shiftKick', 'this.rotationImpulse=(1.25+1.65*this.frontLoad+2.45*this.shiftKick)*realMix(1,.55)'],
  ['(1-.65*Rt)*this.rearSlip*(5*VA*bA+4.7*this.shiftKick+4*w)', '(1-.65*Rt)*this.rearSlip*(5*VA*bA+4.7*this.shiftKick+4*w)*realMix(1,.45)'],
  ['(this.isDrifting?12:8.5)*Math.min(1,this.speed/6)', 'realMix(this.isDrifting?12:8.5,this.isDrifting?3.4:1.8)*Math.min(1,this.speed/6)'],
  ['const oA=38-25*Math.max(0,W-this.frontLoad)', 'const oA=realMix(38-25*Math.max(0,W-this.frontLoad),13.5-3*Math.abs(this.steerInput))*raceGrip(this.raceWear)'],
  ['Ds(oA,18,h)*A', 'Ds(oA,realMix(18,8),h)*A'],
  // The game compresses extra distance around the outside. Scale the lane
  // radius difference too, so a grip-limited high line cannot dominate.
  // Only the Ironworks player sample changes, never the track or its timing.
  ['const e=s.sampleAt(this.s),Q=(t.right?', 'const e=s.sampleAt(this.s);if(s.ironworks)e.curvature/=1-.64*e.curvature*this.lateral*Math.cos(e.bank);const Q=(t.right?'],
  // Retain the outside lane's extra distance all the way to the wall.
  ['*(1-JA(X,s.roadHalfWidth-2,s.roadHalfWidth));return this.advance', '*(s.ironworks&&this.lateral>0?1:1-JA(X,s.roadHalfWidth-2,s.roadHalfWidth));return this.advance'],
  ['this.gear===4?yB[this.transmission]/3.6:bc[this.gear]', 'this.gear===4?(this.blackwater?blackTop:yB[this.transmission]/3.6):bc[this.gear]'],
  ['get frontScrub(){', `startHotLap(){this.hotLap={bestTime:Infinity,boostLap:0,nextEligibleLap:2}}
  get hotLapBoostMph(){return this.hotLap?.boostLap===this.lap?1:0}
  completeHotLap(time){
    const hot=this.hotLap;
    if(!hot||!Number.isFinite(time)||time<=0)return;
    const completed=this.lap-1;
    const faster=time<hot.bestTime;
    if(faster)hot.bestTime=time;
    hot.boostLap=0;
    // Lap one establishes the benchmark. After a hot lap, two full laps
    // must pass before a new personal best can earn another boost.
    if(faster&&completed>=hot.nextEligibleLap&&this.lap<=this.totalLaps){
      hot.boostLap=this.lap;
      hot.nextEligibleLap=this.lap+3;
      return true;
    }
    return false;
  }
  get frontScrub(){`],
  ['resetForRollingStart(A,t){this.crash.reset()', 'resetForRollingStart(A,t){this.blackwater=A.id==="black";this.rollingStartLane=3.5;this.controlledDriftQuality=0;this.controlledDriftBonusMph=0;this.cornerStress=0;this.driftExitAid=0;this.engineRecovery=0;this.crash.reset()'],
  // Keep the player's earned grid lane through the rolling countdown.
  ['(3.5-this.lateral)*3', '((this.rollingStartLane??3.5)-this.lateral)*3'],
  // Scale down drift assistance above 55%. At high throttle, rear slip
  // consumes lateral grip and reduces the arcade steering correction.
  ['q=V*Math.max(0,this.speed-81.25)*2.15', `silverLevel=s.id==="silver"?JA(realism,.55,.90):0,
    silver=s.id==="silver"?silverLoad(s,e,silverLevel):0,
    power=silver?JA(g,.8,1):0,
    wheelspin=power?JA(silver,.04,.49)*silverLevel*power*this.rearSlip*JA(this.speed,64,78):0,
    slide=silver?silverSlide(this,e,F)*(1-silverLevel*(.20+.30*power)):0,
    push=silver*g*g*(1-slide)*JA(this.speed,68,81),
    driftControl=this.controlledDriftQuality=i?0:driftQuality(this,s,e,F,g,w),
    driftAmount=!i&&this.isDrifting?JA(this.rearSlip,.15,.35)*JA(Math.abs(F),.04,.13):0,
    driftBonus=3/Wr*driftControl*(1-.45*slide),
    q=V*Math.max(0,this.speed-(s.ironworks?ironDriftSpeed(e,this.lateral,g):81.25+slide*(7-3*silverLevel)))*2.15`],
  // The manual gearbox retains its extra top speed on the straights.
  ['if(i)this.speed=Pt(this.speed,64,3,A);else{', `this.controlledDriftBonusMph=0;
    // A controlled slide points the car toward the exit. Briefly reward
    // the clean power transition, with no change to the straight speed cap.
    this.driftExitAid=i||this.wallRecovery>0||w>.25?0:Pt(this.driftExitAid??0,driftControl,driftControl>(this.driftExitAid??0)?8:2.5,A);
    if(!i&&this.raceWear){
    const load=s.id==="black"?blackTireLoad(e,this.speed,g,w,this.rearSlip,this.steerInput,this.lateralVel):
      standardTireLoad(e,this.speed,g,w,this.rearSlip,this.steerInput,this.lateralVel,s);
    advanceRaceWear(this.raceWear,A,this.speed,load,driftAmount*(.85-.55*driftControl));
    M.tireFailure=tireFailure(this)||M.tireFailure;
  }if(i)this.speed=Pt(this.speed,64,3,A);else{`],
  ['cA=_*8.8*(1-T)', `cA=(s.id==="black"?blackScrub(e):Math.max(
    _*(8.8*(1-T)*(1-realism)+(s.ironworks?Nt((7-this.lateral)*.32,0,5.5):0)),
    silver*((9+5*g*g)*(1-.93*slide)+silverLevel*Math.max(0,LA-yB.AT/3.6))))+LA*(1-raceCornerSpeed(this.raceWear,e))`],
  // Less steering authority under power when the front tires are overloaded.
  ['const vA=this.steerInput*W*20.5','const vA=this.steerInput*W*20.5*(1-.16*push)'],
  ['this.speed=Pt(this.speed,bA,this.gear===4?1.25:1.7*z,A)', 'this.speed=s.cornerDemandScale>.30&&this.gear===4&&cA>.5/Wr?Math.max(Pt(this.speed,bA,1.25,A),this.speed-(technicalHandling(s)?Ds(3.5,2.55,JA(realism,.25,.65)):3.5)*A):Pt(this.speed,bA,this.gear===4?(this.blackwater?2:1.25):1.7*z,A)'],
  ['LA-cA+7*this.wake', '(s.id==="black"?blackSpeedLimit(this,e):LA*raceSpeed(this.raceWear)*vehicleSpeed(this)-cA)+this.hotLapBoostMph/Wr+(this.controlledDriftBonusMph=Math.min(cA,driftBonus)*Wr)/Wr+(this.draftRun?slipstream.bonus(this.draftRun,this.wake)-slipstream.speedPenalty(this.draftRun):realMix(7,2.2)*this.wake)'],
  ['const VA=Rc[this.gear]*(1.15-.55*this.speed/LA);this.speed=Math.min(bA,this.speed+(VA+6*this.wake)*(1-.53*V)*A)', 'this.speed=Math.min(bA,this.speed+longitudinalAcceleration(this,s,this.gear,LA,this.speed,this.wake,this.driftExitAid,this.transmission)*(1-.53*V)*A)'],
  // Raise the original 98 m/s ceiling just enough for manual fourth at +20 mph.
  ['this.speed=Nt(this.speed,0,98);const gA=', 'this.speed=Nt(this.speed,0,Math.max(0,((this.draftRun?100+10*Math.max(0,this.draftRun.boostScale-1):98)+this.hotLapBoostMph/Wr)*vehicleSpeed(this)*raceSpeed(this.raceWear)-(this.draftRun?slipstream.speedPenalty(this.draftRun):0)));const gA='],
  ['this.crash.flying)return this.isDrifting=this.isDrafting=', 'this.crash.flying)return this.draftRun&&slipstream.reset(this.draftRun),this.controlledDriftQuality=this.controlledDriftBonusMph=0,this.isDrifting=this.isDrafting='],
  ['-rA*A}', '-(rA*realMix(1,1.4)*(1-.45*driftControl)+.35*driftAmount*(1-driftControl))*A}'],
  ['this.lateralVel=Pt(this.lateralVel,u,$,A),this.lateral+=this.lateralVel*A', `if(i||realism===0)this.lateralVel=Pt(this.lateralVel,u,$,A);else{
    const arcadeVelocity=Pt(this.lateralVel,u,$,A);
    // A properly rotated car regains useful lateral authority and exits
    // cleanly. Uncontrolled yaw continues to cost grip and scrub speed.
    const grip=realGrip(e)*raceGrip(this.raceWear)*Math.sqrt(Math.max(.18,1-(.78*w)**2-(.22*g)**2))*(1-.38*this.rearSlip*(1-slide)*(1-.90*driftControl))
      *(1-.39*push)*(1-.19*wheelspin)*(1+.07*driftControl);
    const roadDemand=realCurveDemand(e,s)*this.speed*this.speed+Math.sin(e.bank)*9.81;
    const steer=this.steerInput/(1+Math.max(0,this.speed-25)*.003);
    const tyre=Nt(steer*grip*1.36-this.lateralVel*1.35,-grip,grip);
    const simVelocity=Nt(this.lateralVel+(tyre-roadDemand)*A,-32,32);
    const overload=Math.max(0,Math.abs(roadDemand)-grip);
    const gripLimit=s.cornerDemandScale>.30?JA(realism,.25,.65):0;
    const saturation=gripLimit*JA(overload,.75,4.5)*JA(g,.65,.95)*(1-.75*driftControl);
    this.lateralVel=Ds(arcadeVelocity,simVelocity,realism+(1-realism)*Math.max(wheelspin,saturation));
    // An overdriven entry scrubs tires and carries that loss through the
    // exit; anticipating the bend avoids both the slide and the recovery.
    const stressTarget=gripLimit*JA(overload,.75,6)*(1-.30*driftControl);
    this.cornerStress=gripLimit?Pt(this.cornerStress??0,stressTarget,stressTarget>(this.cornerStress??0)?3.5:2.5,A):0;
    const scrub=realism*overload*(.24+.55*gripLimit)+this.cornerStress*2.2;
    this.speed=Math.max(0,this.speed-(gripLimit?Math.min(technicalHandling(s)?Ds(4.5,4.2,gripLimit):4.5,scrub):scrub)*A);
  }this.lateral+=this.lateralVel*A`],
  ['this.speed*=1-Nt(.07+iA*.011,.07,.36)', 'M.wallHitIntensity>=.55&&this.speed>=60&&(this.engineRecovery=4.2),this.speed*=1-Nt(realMix(.07,.12)+iA*realMix(.011,.016),realMix(.07,.12),realMix(.36,.58))'],
  ['X>s.roadHalfWidth&&(this.speed-=8*A)', '(technicalHandling(s)?this.speed-=realMix(8,13)*Ds(X>s.roadHalfWidth?1:0,JA(X,s.roadHalfWidth-.15,s.wallOffset-1.14),JA(realism,.25,.65))*A:X>s.roadHalfWidth&&(this.speed-=realMix(8,13)*A))'],
  ['this.crash.step(A),this.crash.landed&&(this.speed=Math.max(0,this.speed-this.crash.scrub))', 'this.engineRecovery=Math.max(0,(this.engineRecovery??0)-A),this.crash.step(A),this.crash.landed&&(this.speed=Math.max(0,this.speed-this.crash.scrub),this.engineRecovery=6)'],
  // Observe before advancing the field so the player and rivals use the same snapshot.
  ['update(A,t,s,i){this.wallStrike=null,i&&', 'update(A,t,s,i){if(i&&s.draftRun)slipstream.scan(s.draftRun,s,this.cars,null,t.totalLength,globalThis.RollingRacecraft.packRacingVenue(t));if(i&&t.aiRacecraft)globalThis.RollingRacecraft.beginLaunchFrame(this,s,t,A,car=>rivalEngineAcceleration(car,t,s.transmission,car.speed,car===s?s.wake:this.tow[car.id]??car.draftRun?.strength??0,true));this.wallStrike=null,i&&'],
  ['playerCollisionIntensity:a,draftFactor:M', 'playerCollisionIntensity:a,draftFactor:s.draftRun?s.draftRun.strength:M'],
  ['const E=this.resolveContact(s,Q,g,t,e,A);a=Math.max(a,E)', 'const E=this.resolveContact(s,Q,g,t,e,A);if(E>0&&Q.draftRun)slipstream.reset(Q.draftRun);a=Math.max(a,E)'],
  ['this.slowing[B]=!1;const E=this.lateralSpeed[B]', 'this.slowing[B]=!1;Q.draftRun&&slipstream.reset(Q.draftRun);const E=this.lateralSpeed[B]'],
  ['Q.crash.step(A),Q.crash.landed&&(Q.speed=Math.max(0,Q.speed-Q.crash.scrub))', 'Q.engineRecovery=Math.max(0,(Q.engineRecovery??0)-A),Q.crash.step(A),Q.crash.landed&&(Q.speed=Math.max(0,Q.speed-Q.crash.scrub),Q.engineRecovery=6)'],
  ['this.wallStrike=Q,Q.speed*=.68', 'this.wallStrike=Q,Q.speed>=60&&(Q.engineRecovery=4.2),Q.speed*=.68'],
  ['S=0,c=1/0;for(const l of this.cars)', 'S=0,c=1/0;if(t.draftRun)D=slipstream.rival(t.draftRun,t,this.cars,s,a,A,D,M);for(const l of this.cars)'],
  ['this.tow[e]=qi(this.tow[e],S,S>this.tow[e]?3:.9,A),C=Math.min(c,C+this.tow[e]*2.8)', 'if(t.draftRun){S=t.draftRun.strength;this.tow[e]=qi(this.tow[e],S,S>this.tow[e]?7:2.4,A);C=Math.min(c,C+slipstream.bonus(t.draftRun,this.tow[e])-slipstream.speedPenalty(t.draftRun))}else{this.tow[e]=qi(this.tow[e],S,S>this.tow[e]?3:.9,A),C=Math.min(c,C+this.tow[e]*2.8)}'],
  ['n=qi(t.speed,Math.max(0,C),m?2.9:1.55,A)', 'n=qi(t.speed,Math.max(0,C),m?2.9:t.draftRun?.remaining>0?4:1.55,A)'],
  ['+t.baseMaxSpeed-w-B*(7+e%4*1.6)', '+(a.id==="golden"?goldenTarget(t,Q,B,w,a):a.id==="black"?blackTarget(t,Q,a):a.ironworks?ironTarget(t,B,w,a):ratedRivalBase(t,a)-w-B*(7+e%4*1.6))'],
  ['let D=t.targetLateral+Math.sign(Q.curvature)*B*(2+e%3),S=0', 'let D=a.ironworks?ironLine(t,this.variation):t.targetLateral+Math.sign(Q.curvature)*B*(2+e%3),S=0'],
  // Inside and outside racing grooves have different path lengths for the
  // player and the AI alike. Preserve the earned stagger during the countdown.
  ['this.advance(Q,t,A),this.syncCarVisual(Q,t,!1);continue', 'this.advance(Q,t,A,false),this.syncCarVisual(Q,t,!1);continue'],
  ['advance(A,t,s){A.totalDistance+=A.speed*s,A.s=t.wrapS(A.totalDistance)', 'advance(A,t,s,racing=true){let ratio=1;if(racing&&(t.aiRacecraft||t.ironworks||t.id==="black")){const sample=t.sampleAt(A.s);if(t.ironworks){const k=sample.curvature/(1-.64*sample.curvature*A.lateral*Math.cos(sample.bank));ratio+=Nt(k*A.lateral*.48,-.04,.04)}else{ratio+=Nt(sample.curvature*A.lateral*.48,-.04,.04)*(1-JA(Math.abs(A.lateral),t.roadHalfWidth-2,t.roadHalfWidth))}}A.totalDistance+=A.speed*s*ratio,A.s=t.wrapS(A.totalDistance)'],
  ['C+=1.1*Ps(-g,100,290)-1.5*Ps(g,250,480)', 'C+=a.id==="black"?0:(1-realism)*(1.1*Ps(-g,100,290)-1.5*Ps(g,250,480))+realism*.8,t.raceWear&&advanceRaceWear(t.raceWear,A,t.speed,.23+.48*B+.22*Ps(t.speed-C,0,8)),C*=rivalRacePace(t.raceWear)*(a.rivalPace??1)'],
  // Season venues use the integrated planner. Retain the established pace,
  // wear, collision, incident and motion rules around its racing decisions.
  ['if(C+=a.id==="black"?0:(1-realism)*(1.1*Ps(-g,100,290)-1.5*Ps(g,250,480))+realism*.8,t.raceWear&&advanceRaceWear(t.raceWear,A,t.speed,.23+.48*B+.22*Ps(t.speed-C,0,8)),C*=rivalRacePace(t.raceWear)*(a.rivalPace??1),t.laneTimer-=A,t.laneTimer<=0)', `C+=a.id==="black"?0:(1-realism)*(1.1*Ps(-g,100,290)-1.5*Ps(g,250,480))+realism*.8;
  const integrated=a.aiRacecraft===true;
  const profile=integrated?(a.aiDayProfiles?.[e]??a.aiProfiles?.[e]):null;
  const tireCare=profile?.tireCare??.5;
  const black=a.id==="black",currentSample=black||integrated?a.sampleAt(t.s):Q;
  const braking=Ps(t.speed-(t.aiSpeed??C),1.5,8);
  const load=black?blackTireLoad(currentSample,t.speed,1-braking,braking,0,0,this.lateralSpeed[e]):integrated?
    standardTireLoad(currentSample,t.speed,1-braking,braking,0,rivalSteeringLoad(currentSample,t.speed,a),this.lateralSpeed[e],a):(.23+.48*B+.22*Ps(t.speed-C,0,8));
  t.raceWear&&advanceRaceWear(t.raceWear,A,t.speed,load*(1+.12*(.5-tireCare)));
  tireFailure(t);
  const blackLimit=black?blackSpeedLimit(t,currentSample):Infinity;
  if(black){
    const variation=.42*Math.sin(this.variation)*Math.sin(e*3.41+this.variation);
    C=Math.min(blackLimit,(blackLimit*blackEfficiency(t,a)+variation)*(1+rivalRacePace(t.raceWear)-raceSpeed(t.raceWear))*(a.rivalPace??1));
  }else C*=rivalRacePace(t.raceWear)*raceCornerSpeed(t.raceWear,Q)*vehicleSpeed(t)*(a.rivalPace??1);
  if(integrated){
    // The AI uses the same fourth-gear and absolute speed ceilings as the
    // player. Permanent ratings and driver form affect attainable pace below
    // that ceiling. A real draft can add speed afterward, within the same
    // engine limit, rather than an uncapped rating or a hidden boost.
    const gearTop=(yB[s.transmission]??yB.MT)/3.6;
    const cleanAirLimit=black?blackLimit:gearTop*vehicleSpeed(t)*raceSpeed(t.raceWear)-gearTop*(1-raceCornerSpeed(t.raceWear,currentSample));
    const ratedPace=black?C:Math.min(cleanAirLimit,C*(a.aiPerformance?.[e]??1));
    C=globalThis.RollingRacecraft.rivalCornerPace(a,t,profile,ratedPace,realism);
    const maximumSpeed=(t.draftRun?100+10*Math.max(0,t.draftRun.boostScale-1):98)*vehicleSpeed(t)*raceSpeed(t.raceWear);
    const accelerationAtSpeed=speed=>rivalEngineAcceleration(t,a,s.transmission,speed,this.tow[e]);
    const decision=globalThis.RollingRacecraft.planRival(this,t,s,a,A,M,C,cleanAirLimit,maximumSpeed,accelerationAtSpeed);
    // A driver racing on the outside can run out of control margin under
    // sustained three-wide / door-to-door pressure. The existing real
    // collision response decides whether contact becomes a skid or wreck.
    t.aiContactCooldown=Math.max(0,(t.aiContactCooldown??0)-A);
    t.aiRubCooldown=Math.max(0,(t.aiRubCooldown??0)-A);
    let pressure=0,opponent=null;
    const raceLaps=a.aiRaceLaps??8,raceEnd=a.totalLength*raceLaps;
    // Drivers can afford to wait for a better opening in a long event.
    // After a major impact the field also takes a period to regain confidence.
    const distanceScale=Math.max(1,raceLaps/8);
    if(this.cars.length>1&&t.totalDistance>a.totalLength*.05&&t.totalDistance<raceEnd&&t.speed>67&&
        t.aiContactCooldown===0&&(this.aiCrashRecovery??0)===0){
      const attack=profile?.attack??.5;
      const patience=profile?.consistency??.5;
      const late=t.aiLateAggression??0;
      for(const other of this.cars){
        if(other===t||other.crash.flying||other.id===this.skid||other.totalDistance>=raceEnd)continue;
        const gap=Math.abs(this.signedTrackDelta(t.s,other.s,a.totalLength));
        const offset=t.lateral-other.lateral,separation=Math.abs(offset);
        if(gap>5.5||separation>4.4||separation<1.9||offset*t.lateral<=0||Math.abs(t.lateral)<1.4)continue;
        const closing=Math.max(0,Math.sign(offset)*(this.lateralSpeed[other.id]-this.lateralSpeed[e]));
        const overlap=1-Ps(gap,1.5,5.5);
        const proximity=1-Ps(separation,2.35,4.4);
        const contest=.30+.54*attack+.24*(1-patience)+.34*B+.67*late;
        const value=overlap*proximity*(contest+.13*closing+.09*Math.abs(t.speed-other.speed));
        if(value>pressure){pressure=value;opponent=other}
      }
    }
    if(t.aiCautiousAfterWreck)pressure*=.66;
    t.aiContactPressure=Math.max(0,Math.min(2,(t.aiContactPressure??0)+A*(pressure>0?pressure:-.18)));
    if(opponent&&pressure>.20&&t.aiContactPressure>.28*Math.pow(distanceScale,.55)&&
        Math.abs(this.signedTrackDelta(t.s,opponent.s,a.totalLength))<3.6&&Math.abs(t.lateral-opponent.lateral)<3.65&&
        this.mistake<0&&this.skid<0){
      this.mistake=e;this.mistakeSide=-Math.sign(t.lateral-opponent.lateral);this.mistakeTime=.65;
      const attack=profile?.attack??.5,patience=profile?.consistency??.5,late=t.aiLateAggression??0;
      const severity=Qs(.15+.52*attack+.30*(1-patience)+.18*B+.38*late+.12*pressure,0,1);
      t.aiContactSteering=2+2.6*severity;
      t.aiContactPressure=0;t.aiContactCooldown=9*distanceScale;
    }
    C=decision.speed;
    let D=decision.lane;
    if(this.mistake===e)D=t.lateral+this.mistakeSide*(t.aiContactSteering??4.6)*.5;
    D=Qs(D,-M,M);
    const Y=Qs((D-t.lateral)*2,-4.6,4.6);
    this.lateralSpeed[e]=qi(this.lateralSpeed[e],Y,6,A);
    const W=Math.max(M,Math.abs(t.lateral));
    t.lateral=Qs(t.lateral+this.lateralSpeed[e]*A,-W,W);
    const m=t.speed-C>2,n=qi(t.speed,Math.max(0,C),m?2.9:t.draftRun?.remaining>0?4:1.55,A);
    t.speed=Math.min(t.speed+accelerationAtSpeed(t.speed)*A,n);
    return m;
  }
  if(t.laneTimer-=A,t.laneTimer<=0)`],
  ['resetForRollingStart(A,t=0){var s;this.variation=t*Math.PI*2', 'resetForRollingStart(A,t=0){var s;this.aiCrashRecovery=0;this.aiPlayerFlying=false;this.variation=t*Math.PI*2'],
  ['this.wallStrike=null,i&&(', `
    if(i&&t.aiRacecraft){
      this.aiCrashRecovery=Math.max(0,(this.aiCrashRecovery??0)-A);
      if(s.crash.flying&&!this.aiPlayerFlying){
        this.aiCrashRecovery=Math.max(this.aiCrashRecovery,t.totalLength*(t.aiRaceLaps??8)/(75*6));
      }
      this.aiPlayerFlying=s.crash.flying;
    }
    this.wallStrike=null,i&&(`],
  ['const E=this.cars[this.mistake],C=E===a?w:-w', 'const E=this.mistake===a.id?a:e,C=E===a?w:-w'],
  ['const w=a.lateral>=e.lateral?1:-1;if(this.mistake===a.id||this.mistake===e.id)', `const w=a.lateral>=e.lateral?1:-1;
    if(A.aiRacecraft&&this.mistake!==a.id&&this.mistake!==e.id&&this.skid!==a.id&&this.skid!==e.id&&
        !a.crash.flying&&!e.crash.flying&&Math.min(a.speed,e.speed)>48&&
        Math.max(a.totalDistance,e.totalDistance)<A.totalLength*(A.aiRaceLaps??8)){
      const aApproach=-w*this.lateralSpeed[a.id],eApproach=w*this.lateralSpeed[e.id];
      const initiator=aApproach>eApproach?a:e;
      const closing=aApproach+eApproach;
      const late=initiator.aiLateAggression??0;
      if(closing>1.15-.35*late&&(initiator.aiRubCooldown??0)===0){
        initiator.aiContactCount=(initiator.aiContactCount??0)+1;
        if(late>0)initiator.aiLateContactCount=(initiator.aiLateContactCount??0)+1;
        initiator.aiRubCooldown=1.1;
        const intensity=Qs(closing*.07,.08,.26);
        a.visual.damage.contact(-w,0,intensity,-Q*.5);
        e.visual.damage.contact(w,0,intensity,Q*.5);
        initiator.speed*=1-.0015*closing;
      }
    }
    if(this.mistake===a.id||this.mistake===e.id)`],
  ['D>2&&C*E.lateral>0&&(a.visual.damage.contact(-w,0,.42,-Q*.5),e.visual.damage.contact(w,0,.42,Q*.5),this.skid=E.id,this.lateralSpeed[E.id]=C*Math.min(26,14+D*1.65),this.mistake=-1)', `if(A.aiRacecraft){
    if(D>.35){
      E.aiContactCount=(E.aiContactCount??0)+1;
      E.aiContactCooldown=16*Math.max(1,(A.aiRaceLaps??8)/8);
      if(E.aiLateAggression>0)E.aiLateContactCount=(E.aiLateContactCount??0)+1;
      a.visual.damage.contact(-w,0,.42,-Q*.5);e.visual.damage.contact(w,0,.42,Q*.5);
      const driver=A.aiDayProfiles?.[E.id]??A.aiProfiles?.[E.id];
      const attack=driver?.attack??.5,consistency=driver?.consistency??.5;
      const late=E.aiLateAggression??0;
      const corner=Ps(Math.abs(A.sampleAt(E.s).curvature),.0025,.009);
      const gripLoss=E.raceWear?.wear??0;
      const spinThreshold=2.9+.45*consistency-.35*attack-.9*late-.22*corner-.35*gripLoss;
      E.speed*=1-.004*Math.min(D,4.6);
      if(D>spinThreshold&&C*E.lateral>0){
        this.skid=E.id;E.aiSkidAggression=E.aiLateAggression??0;
        this.lateralSpeed[E.id]=C*Math.min(26,16+D*1.65);
      }
      this.mistake=-1;
    }
  }else D>2&&C*E.lateral>0&&(a.visual.damage.contact(-w,0,.42,-Q*.5),e.visual.damage.contact(w,0,.42,Q*.5),this.skid=E.id,this.lateralSpeed[E.id]=C*Math.min(26,14+D*1.65),this.mistake=-1)`],
  ['Q.crash.launch(Q.speed,Math.abs(E),C),Q.visual.damage.contact', 'Q.crash.launch(Q.speed,Math.abs(E),C)&&(t.aiRacecraft&&(Q.aiWreckCause="contact-skid",Q.aiWreckAggression=Q.aiSkidAggression??0,Q.aiCautiousAfterWreck=true,Q.aiContactCooldown=Math.max(Q.aiContactCooldown??0,24*Math.max(1,(t.aiRaceLaps??8)/8)),this.aiCrashRecovery=Math.max(this.aiCrashRecovery??0,t.totalLength*(t.aiRaceLaps??8)/(75*6)))),Q.visual.damage.contact'],
  ['i.crash.reset();const a=Math.floor(i.id/2)', 'i.crash.reset();if(A.aiRacecraft){globalThis.RollingRacecraft.resetRivalPlanning(i);i.aiContactPressure=0;i.aiContactCooldown=0;i.aiRubCooldown=0;i.aiContactSteering=4.6;i.aiContactCount=0;i.aiLateContactCount=0;i.aiWreckCause=null;i.aiWreckAggression=0;i.aiSkidAggression=0;i.aiCautiousAfterWreck=false}const a=Math.floor(i.id/2)'],
  ['v(this,"bestLap",1/0);this.saveRecords=A', 'v(this,"bestLap",1/0);v(this,"lapTelemetry",new globalThis.RollingLapTelemetry);this.saveRecords=A'],
  ['start(A,t){this.completed=0,this.fastest=-1', 'start(A,t){this.lapTelemetry.reset();this.completed=0,this.fastest=-1'],
  ['a.innerHTML=`<b>${i+1}</b><span>–:––.––</span>`', 'a.innerHTML=`<b class="lap-number">${i+1}</b><span class="lap-time">–:––.––</span><span class="lap-average">—</span>${this.tourMode==="practice"?"<span class=lap-drift>—</span>":""}<span class="lap-wear">—</span><span class="lap-damage">—</span>${this.practiceScore?"<span class=lap-score>—</span>":""}`'],
  ['this.board.replaceChildren(...this.rows),this.rows[0].className="current"', 'this.board.replaceChildren(...this.rows.slice(0,8)),this.rows[0].className="current",this.refreshLapUnits()'],
  ['live(A){var i;const t=(i=this.rows[this.completed])==null?void 0:i.lastElementChild;', `sampleLap(dt,beforeSpeed,player){this.lapTelemetry.sample(dt,beforeSpeed,player)}
  renderLapMetrics(row,metrics,index=this.completed){
    if(!row||!metrics)return;
    row.querySelector(".lap-average").textContent=metrics.averageSpeedMps===null?"—":String(lr(metrics.averageSpeedMps));
    const drift=row.querySelector(".lap-drift");
    if(drift)drift.textContent=String(metrics.driftMs);
    row.querySelector(".lap-wear").textContent=metrics.tireWear+"%";
    row.querySelector(".lap-damage").textContent=metrics.damage+"%";
    const score=row.querySelector(".lap-score");
    if(score)score.textContent=String(this.practiceScore?.scores[index]??"—");
  }
  refreshLapUnits(){
    for(const unit of document.querySelectorAll(".lap-avg-unit"))unit.textContent=yi();
    this.lapTelemetry.laps.forEach((lap,index)=>{
      this.renderLapMetrics(this.rows[index],lap,index);
      this.renderLapMetrics(this.results.children[index],lap,index);
    });
  }
  refreshLapWindow(){
    const first=Math.min(Math.max(0,this.rows.length-8),Math.max(0,this.completed-5));
    if(this.board.firstChild!==this.rows[first])this.board.replaceChildren(...this.rows.slice(first,first+8));
  }
  live(A){const t=this.rows[this.completed]?.querySelector(".lap-time");`],
  ['this.live(t);const a=this.rows[this.completed];return a.className="done"', 'this.live(t);const a=this.rows[this.completed];this.renderLapMetrics(a,this.lapTelemetry.complete(t));return a.className="done"'],
  ['(e=this.rows[++this.completed])==null||e.classList.add("current"),i}', '(e=this.rows[++this.completed])==null||e.classList.add("current"),this.refreshLapWindow(),i}'],
  ['this.key="rollingstart.777.8laps.v1."+A', 'this.key=(this.seasonRecord?"rollingstart."+this.seasonRecord+".v2.":this.tourVenue?"rollingstart."+this.tourVenue+"."+(this.tourMode||"practice")+".v1.":t===12?(this.ironRace?"rollingstart.ironworks.race.12.v1.":"rollingstart.ironworks.practice.12.v1."):"rollingstart.777.8laps.v1.")+A+(realism?(".realism."+Math.round(realism*100)):"")+(this.setupKey||"")+((this.tourVenue==="hot-moonshine"||this.tourVenue==="hot-stampede")?".handling.v63":"")'],
  ['Array.isArray(s)&&s.length===16&&s.every((i,a)=>Number.isFinite(i)', 'Array.isArray(s)&&s.length===2*t&&s.every((i,a)=>Number.isFinite(i)'],
  ['const s=!A&&this.splits.length===16&&(!this.best.length||this.splits[15]<this.best[15])','const last=this.rows.length*2-1,s=!A&&last>=1&&this.tourMode!=="qualify"&&this.splits.length===last+1&&(!this.best.length||this.splits[last]<this.best[last])'],
  ['this.results.replaceChildren(...this.rows.slice(0,this.completed).map(M=>M.cloneNode(!0)))', 'this.results.replaceChildren(...this.rows.slice(0,this.completed).map(M=>{const copy=M.cloneNode(!0);if(!this.practiceScore)copy.querySelector(".lap-drift")?.remove();return copy}))'],
  ['this.best.length?Gr(this.best[15]):','this.best.length?Gr(this.best[last]):'],
  // One elapsed clock for races, qualifying and practice. Keep halfway
  // splits for personal records without stopping play or triggering a banner.
  ["v(this,\"raceTimer\",45);", ""],
  ["this.raceTimer=45,this.totalRaceTime=0", "this.totalRaceTime=0"],
  ["this.raceTimer,this.currentLapTime", "this.totalRaceTime,this.currentLapTime"],
  ["yQ(this.timerEl,e.toFixed(2)),this.timerEl.classList.toggle(\"low-time\",e<=10)", "yQ(this.timerEl,Gr(e))"],
  ["timeLeft:this.raceTimer,", ""],
  ["timeLeft:g,", ""],
  ["&&g>4)return this.closing", ")return this.closing"],
  ["||g<=3.5&&!w", ""],
  ["g.checkpointReached){const c=this.timing.split(this.totalRaceTime);this.raceTimer+=12;const o=c!==null?`+12s  ·  ${zQ(c)} VS BEST`:\"TIME EXTENSION  +12s\";this.hud.showCallout(\"CHECKPOINT!\",o,1350,c!==null&&c<=0?\"flash-fast\":\"flash\"),this.audio.playCheckpointJingle()}", "g.checkpointReached)this.timing.split(this.totalRaceTime);"],
  ["this.raceTimer+=15;const o=", "const o="],
  ["Y=c!==null?`+15s  ·  ${zQ(c)} VS BEST`:\"TIME EXTENSION  +15s\"", "Y=c!==null?`${zQ(c)} VS BEST`:\"\""],
  [",this.audio.playCheckpointJingle()}}this.raceTimer<=0&&this.phase===\"racing\"&&(this.raceTimer=0,this.finishRace(!0))", "}}"],
  ['A.speed=88,A.syncTransform', 'A.speed=realMix(88,67),A.syncTransform'],
  ['this.currentLapTime>12)', 'this.currentLapTime>realMix(12,22))'],
  // The pause help opens on the active device. Preserve the original credits.
  ['["Title units","U"]]),', '["Title units","U"]]),RQ([["Steer","◀|▶"],["Throttle","Gas"],["Slow down","Brake"],["Camera","Cam"],["Shift down","−"],["Shift up","+"],["Pause","Ⅱ"],["Retry","Ⅱ|Retry"]]),'],
  ['<button>Keyboard</button><button>Credits</button>', '<button>Keyboard</button><button>Touch</button><button>Credits</button>'],
  ['this.showPage(document.body.classList.contains("gamepad")?0:1)', 'this.showPage(document.body.classList.contains("touch-layout")?2:document.body.classList.contains("gamepad")?0:1)'],
  ['a=this.pad.connected?"R1":"S",M=A.s', 'a=this.setup?.mode()==="Touch"?"+":this.pad.connected?"R1":"S",M=A.s'],
  ['this.lastRun.textContent=t+"  RETRY', 'this.lastRun.textContent=this.setup?.mode()==="Touch"?"Ⅱ  MENU  /  RETRY CORNER":t+"  RETRY'],
  ['this.lastFrameTime=A,this.pause.open)return','this.lastFrameTime=A,this.pause.open||this.setup?.isOpen)return'],
  ['requestAnimationFrame(this.loop),this.pollController();','requestAnimationFrame(this.loop),this.frameMonitor?.sample(A),this.pollController();'],
  // Route inputs at the same fixed timestep as the original keyboard and gamepad.
  ['this.transmission=e,s.setAttribute','this.transmission=e,this.setup?.gear(e),s.setAttribute'],
  ['this.practice=A,this.completedRace=!1','this.practice=A,this.setup?.apply(),this.completedRace=!1'],
  ['this.phase="title",this.cameraMode=0,this.resetWorld()', 'this.phase="title",this.setup?.apply(),this.cameraMode=0,this.resetWorld()'],
  ['resetCorner(){this.resetWorld();','resetCorner(){this.setup?.apply();this.resetWorld();this.timing.lapTelemetry.reset();'],
  ['this.aiPack.resetForRollingStart(this.track,this.practice?0:Math.random()),document.body.classList.toggle("practising",this.practice)', 'this.aiPack.resetForRollingStart(this.track,this.practice?0:Math.random()),this.player.crash.vehicleDamage=0,this.aiPack.cars.forEach(car=>{car.crash.vehicleDamage=0}),document.body.classList.toggle("practising",this.practice)'],
  ['this.track.updateScenery(t),this.track.shutter','this.setup?.frame(),this.track.updateScenery(t),this.track.shutter'],
  ['const a=A.pressed(0)||A.pressed(9);if(this.pause.open)', 'if(this.setup?.padMenu(A))return;const a=A.pressed(0)||A.pressed(9);if(this.pause.open)'],
  ['if(A.pressed(9))return this.pauseRace();if(this.practice','if(A.pressed(9))return this.pauseRace();if(this.setup&&this.setup.mode()!=="Controller"){A.steer=A.gas=A.brake=0;return}if(this.practice'],
  ['get gas(){return this.keys.has','get gas(){return this.setup?.drive.has("gas")||this.keys.has'],
  ['get brake(){return this.brakeTap','get brake(){return this.setup?.drive.has("brake")||this.brakeTap'],
  ['readInput(){const A=this.keys.has("ArrowLeft"),t=this.keys.has("ArrowRight")','readInput(){const A=this.keys.has("ArrowLeft")||!!this.setup?.drive.has("left"),t=this.keys.has("ArrowRight")||!!this.setup?.drive.has("right")'],
  ['this.pad.connected?"HOLD R2 FOR GAS"','this.setup?.mode()==="Touch"?"HOLD GAS":this.setup?.mode()==="Controller"&&this.pad.connected?"HOLD R2 FOR GAS"'],
  ['if(this.phase==="racing"){const s=this.player.crash.flying', 'if(this.phase==="racing"){this.raceResults?.beforeStep();const s=this.player.crash.flying'],
  ['this.practice?{draftFactor:0,playerCollisionIntensity:0}:this.aiPack.update', '(this.practice||this.season?.qualifying)?{draftFactor:0,playerCollisionIntensity:0}:this.aiPack.update'],
  ['this.draft=M.draftFactor,this.currentLapTime+=A', 'if(this.player.draftRun&&(g.wallHitIntensity>0||M.playerCollisionIntensity>0))slipstream.reset(this.player.draftRun);if(g.tireFailure)this.hud.showCallout?.("TIRE FAILURE","",2200);this.draft=M.draftFactor,this.currentLapTime+=A'],
  ['this.practice||(this.raceTimer-=A,this.totalRaceTime+=A)', 'this.practice||(this.totalRaceTime+=A),this.raceResults?.afterStep(A,this.totalRaceTime)'],
  ['if(this.particles.update(A,this.player,this.track,Math.max(g.wallHitIntensity,M.playerCollisionIntensity),g.wallHitIntensity>0),this.practice){', 'if(this.particles.update(A,this.player,this.track,Math.max(g.wallHitIntensity,M.playerCollisionIntensity),g.wallHitIntensity>0),this.timing.sampleLap?.(A,a,this.player),this.practice){'],
  ['this.audio.announce("Green flag! And we’re off!")', 'this.audio.announce("Green flag! And we’re off!"),this.season?.green()'],
  // Season cautions temporarily own the fixed step. Complete the timing
  // split first and suppress the normal lap banner when the yellow comes out.
  ['const t=this.readInput();if(this.phase==="title")','if(this.season?.pit?.update(A))return;const t=this.readInput();if(this.phase==="title")'],
  ['if(this.currentLapTime=0,this.player.lap>this.player.totalLaps)', 'if(this.player.completeHotLap(this.currentLapTime))this.hud.showHotLap?.();this.currentLapTime=0;this.season?.pit?.atLine();if(this.phase!=="racing")return;if(this.player.lap>this.player.totalLaps)'],
  ['const D=this.aiPack.getPlayerRank(this.player),S=this.commentary.update', 'if(this.season?.qualifying){this.season.tick(g);return}const D=this.aiPack.getPlayerRank(this.player),S=this.commentary.update'],
  ['this.practice?[]:this.aiPack.cars', '(this.practice||this.season?.qualifying)?[]:this.aiPack.cars'],
  ['this.audio.announce("Eight laps! Fire it up!")', '[2,8].includes(this.player.totalLaps)&&this.audio.announce(this.player.totalLaps===2?"Two laps! Fire it up!":"Eight laps! Fire it up!")'],
  ['const Q=e.code;if(', 'const Q=e.code;if(this.setup?.isOpen)return;if(this.phase==="title"&&Q==="KeyS"&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();this.setup?.open();return}if(this.phase!=="title"&&this.setup&&!this.setup.keyboard&&/^(Arrow|Key[ZXAS]|Digit[1-4])/.test(Q))return;if('],
  ['if(Q==="Escape"&&!e.repeat)', 'if(Q==="KeyQ"&&!e.repeat&&this.phase==="title"){e.preventDefault();this.season?.begin();return}if(Q==="Escape"&&!e.repeat)'],
  ['if(this.phase==="title"||this.phase==="finished"){if(this.phase==="title")A.pressed', 'if(this.phase==="title"||this.phase==="finished"){if(this.season?.menuPad(A))return;if(this.phase==="title")A.pressed'],
  ['if(this.phase==="title")A.pressed(3)&&this.switchUnits()', 'if(this.phase==="title"&&A.pressed(4)){this.season?.begin();return}if(this.phase==="title")A.pressed(3)&&this.switchUnits()'],
  // Settings owns the units selector. Shortcuts still work without button keycaps.
  [",document.getElementById(\"unit-toggle\").setAttribute(\"aria-pressed\",String(A===\"KM/H\"))", ""],
  ['document.querySelector(".speed-unit").textContent=A', 'document.querySelector(".speed-unit").textContent=A,this.timing?.refreshLapUnits?.()'],
  ["const a=document.getElementById(\"unit-toggle\");a.onclick=e=>{e.detail>0&&a.blur(),!(e.target instanceof HTMLSpanElement&&e.target.textContent===yi())&&this.switchUnits()};", ""],
  ["document.querySelectorAll(\".start-btn kbd\").forEach(e=>e.textContent=A.connected?\"✕\":\"Enter ↵\"),", ""],
  ['v(this,"timerEl",document.getElementById("hud-timer"));', `v(this,"timerEl",document.getElementById("hud-timer"));v(this,"gripEl",document.getElementById("race-grip"));v(this,"draftEl",document.getElementById("draft-meter"));v(this,"hotLapBanner",document.getElementById("hot-lap-banner"));v(this,"hotLapTimeout",null);
  v(this,"wearEl",document.getElementById("hud-wear"));v(this,"damageEl",document.getElementById("hud-damage"));v(this,"practiceAvg",document.getElementById("practice-avg"));v(this,"practiceTop",document.getElementById("practice-top"));v(this,"practiceThrottle",document.getElementById("practice-throttle"));v(this,"practiceBrake",document.getElementById("practice-brake"));v(this,"practiceWear",document.getElementById("practice-wear"));v(this,"practiceDamage",document.getElementById("practice-damage"));`],
  ['showCallout(A,t="",s=1700,i){', `clearHotLap(){
    if(this.hotLapTimeout!==null)clearTimeout(this.hotLapTimeout);
    this.hotLapTimeout=null;
    this.hotLapBanner?.classList.add("hidden");
  }
  showHotLap(){
    this.clearHotLap();
    if(!this.hotLapBanner)return;
    this.hotLapBanner.classList.remove("hidden");
    this.hotLapTimeout=window.setTimeout(()=>this.clearHotLap(),3000);
  }
  updatePracticeStats(player,average){
    Ni(this.practiceAvg,average===null?"—":lr(average)+" "+yi());
    Ni(this.practiceTop,lr(player.topSpeedMph/Wr)+" "+yi());
    Ni(this.practiceThrottle,Math.round((player.gasAmount??0)*100)+"%");
    Ni(this.practiceBrake,Math.round((player.crash.flying?0:player.brakeAmount??0)*100)+"%");
    Ni(this.practiceWear,globalThis.RollingTireWearPercent(player)+"%");
    Ni(this.practiceDamage,globalThis.RollingVehicleDamagePercent(player)+"%");
    Ni(this.gripEl,"GRIP "+gripPercent(player.raceWear)+"%");
  }
  showCallout(A,t="",s=1700,i){`],
  ['setVisible(A){this.hudEl.classList.toggle("hidden",!A)', 'setVisible(A){if(!A)this.clearHotLap();this.hudEl.classList.toggle("hidden",!A)'],
  ['Ni(this.transModeEl,A.transmission),this.needle.style.transform', 'Ni(this.transModeEl,A.transmission),slipstream.render(this.draftEl,A.draftRun),Ni(this.wearEl,globalThis.RollingTireWearPercent(A)+"%"),Ni(this.damageEl,globalThis.RollingVehicleDamagePercent(A)+"%"),this.gripEl.classList.toggle("hidden",!document.body.classList.contains("advanced-practice")),this.needle.style.transform'],
  ['this.practice&&this.updatePracticeCue(),this.audio.updateEngine', 'document.body.classList.contains("advanced-practice")&&this.hud.updatePracticeStats(this.player,this.timing.lapTelemetry.averageSpeedMps),this.practice&&this.updatePracticeCue(),this.audio.updateEngine'],
  ['const singleGame=new Jl;globalThis.FeverMenus.single(singleGame,yi);', `const realismGame=new Jl;
globalThis.FeverMenus.install(realismGame);
function setLevel(value){
  realism=value;
  try{localStorage.setItem("rollingstart.realism",String(value))}catch{}
}
globalThis.RollingSeasonInstall(realismGame,{
  getRealism:()=>realism,gripPercent,
  setRealism:setLevel,
  format:Gr,ordinal:bQ,formatSpeed:mph=>lr(mph/Wr)+" "+yi(),
  selectTrack:globalThis.RollingIronworks(realismGame,{
    Vec:N,Group:zt,Mesh:jA,Geometry:rt,Attribute:pA,Texture:jt,Lit:js,Phong:qB,Basic:Kt,
    Plane:Hs,Sphere:ne,Box:sr,Cylinder:pr,Instances:ce,Node:pt,Color:GA,Fog:De,
    srgb:Ct,repeat:Cs,double:ct,back:qt
  })
});
globalThis.RollingSettingsInstall(realismGame,{Geometry:rt,Attribute:pA,Basic:Kt,Mesh:jA,Color:GA,double:ct},yi,setLevel,()=>realism);
realismGame.frameMonitor=globalThis.RollingFrameMonitorInstall(realismGame);
// Install outside the season controller so both race modes receive fresh
// profiles, but solo qualifying and drift practice never receive them.
const oldRaceTitle=realismGame.returnToTitle.bind(realismGame);
const clearRaceProfiles=()=>{
  delete realismGame.player.hotLap;
  realismGame.hud.clearHotLap();
  document.body.classList.remove("advanced-practice","track-practice-hud","race-hud-active");
  for(const car of [realismGame.player,...realismGame.aiPack.cars]){
    delete car.raceWear;
    delete car.draftRun;
  }
};
realismGame.season.onRaceStarted=function(practice=false){
  clearRaceProfiles();
  const trackPractice=realismGame.season.session().mode==="Practice";
  document.body.classList.toggle("advanced-practice",practice||trackPractice);
  document.body.classList.toggle("track-practice-hud",trackPractice);
  document.body.classList.toggle("race-hud-active",!practice&&!realismGame.season.qualifying);
  if(realismGame.track.aiRacecraft){
    realismGame.track.aiRaceLaps=realismGame.player.totalLaps;
    realismGame.track.aiDayProfiles=globalThis.RollingRaceDayTraits(realismGame.track.aiProfiles,realismGame.track.aiFormSeed??null);
    for(const car of realismGame.aiPack.cars)globalThis.RollingRacecraft.resetRivalPlanning(car);
  }
  if(trackPractice&&realism>=.25){
    // A timed practice stint uses the same tire-wear model as racing. The
    // official two-lap qualifier remains on fresh tires.
    realismGame.player.raceWear=raceWearProfile(0,39,realism,realismGame.track.totalLength,realismGame.player.totalLaps,true);
  }
  if(!practice&&!realismGame.season.qualifying&&realismGame.phase==="countdown"){
    realismGame.player.startHotLap();
    realismGame.player.draftRun=slipstream.create(realism,39,realismGame.track.tuning,realismGame.track);
    for(const car of realismGame.aiPack.cars)car.draftRun=slipstream.create(realism,car.id,realismGame.track.tuning,realismGame.track);
    if(realism<.25)return;
    const seed=Math.floor(Math.random()*4294967296)>>>0;
    const length=realismGame.track.totalLength,laps=realismGame.season.wearLaps??realismGame.player.totalLaps;
    realismGame.player.raceWear=raceWearProfile(seed,39,realism,length,laps,true);
    for(const car of realismGame.aiPack.cars)car.raceWear=raceWearProfile(seed,car.id,realism,length,laps,false,
      realismGame.track.aiRacecraft?realismGame.track.aiDayProfiles?.[car.id]:null);
  }
};
realismGame.returnToTitle=function(){clearRaceProfiles();return oldRaceTitle()};`]
];

async function load(){
  globalThis.RollingTrackMusicLoader=createRaceMusicLoader;
  globalThis.RollingSettingsInstall=installSettings;
  globalThis.RollingDraft=Drafting;
  globalThis.RollingRacecraft=Racecraft;
  globalThis.RollingRaceDayTraits=raceDayTraits;
  globalThis.RollingFrameMonitorInstall=installFrameMonitor;
  globalThis.RollingLapTelemetry=LapTelemetry;
  globalThis.RollingTireWearPercent=tireWearPercent;
  globalThis.RollingVehicleDamagePercent=vehicleDamagePercent;
  // All 14 circuits are available in Season, Quick Race and Track Practice.
  const {localCourses,wrapSelector}=await import('./hot-laps.js?v=2');
  const hotLaps=localCourses(plannedCourses);
  const seasonVenues=new Set(schedule.map(event=>event.track));
  globalThis.RollingIronworks=(game,T)=>{
    const select=wrapSelector(game,T,trackSelector(game,T),hotLaps);
    // Keep stable roster identities as circuit objects are cached, rebuilt
    // and switched between Season events and Quick Races.
    const profiles=driverTraits(game.field);
    Racecraft.enableSeasonRacecraft(game.track,profiles,'parkway');
    return choice=>{
      select(choice);
      const id=choice===true?'iron':choice||'parkway';
      if(seasonVenues.has(id))Racecraft.enableSeasonRacecraft(game.track,profiles,id);
    };
  };
  globalThis.RollingSeasonInstall=(game,options)=>installSeason(game,{...options,hotLaps});
  const response=await fetch("./arcade.html?v=scf8");
  if(!response.ok)throw Error("Game bundle: "+response.status);
  const html=await response.text();
  const start='<script type="module">';
  const from=html.indexOf(start);
  const to=html.indexOf('</script>',from);
  if(from<0||to<0)throw Error("Missing upstream game module");
  let moduleSource=html.slice(from+start.length,to);
  for(const [before,after] of edits){
    const first=moduleSource.indexOf(before);
    if(first<0||moduleSource.indexOf(before,first+before.length)>=0)
      throw Error("Game bundle mismatch: "+before.slice(0,80));
    moduleSource=moduleSource.slice(0,first)+after+moduleSource.slice(first+before.length);
  }
  const url=URL.createObjectURL(new Blob([moduleSource],{type:"text/javascript"}));
  try{
    await import(url);
    document.getElementById("game-loading").remove();
    if(location.hash==="#hot-laps")document.getElementById("btn-start").click();
    if(location.hash==="#practice"){
      history.replaceState(null,"",location.pathname+location.search);
      document.getElementById("btn-track-practice").click();
    }
  }
  finally{URL.revokeObjectURL(url)}
}
load().catch(error=>{
  console.error(error);
  globalThis.FeverMenus.failure();
});
