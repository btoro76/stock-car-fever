import {reset as clearDraft,coolForPit,advanceTemperature} from "./drafting.js?v=5";
import {resetRivalPlanning} from "./ai-racecraft.js?v=19";

const PACE=70/2.23694, SLOWDOWN=1.6, COUNTDOWN=3;

function wearPercent(car){
  return Math.floor(Math.max(0,Math.min(100,(car.raceWear?.wear??0)*100)));
}
// Charge two positions per completed ten percentage points of tire wear.
function pitLoss(wear){return 2*Math.floor(wear/10)}
export function pitPosition(position,wear,fieldSize=40){
  return Math.min(fieldSize,position+pitLoss(wear));
}

// Match the stagger and row spacing of the normal rolling grid. Anchor
// the player's green flag at the stripe, regardless of their grid position.
export function gridOffset(index){
  return Math.floor(index/2)*9.8+(index%2)*1.8;
}

// Rivals decide independently. Resolve their relative order first, then
// reserve the exact restart slot promised by the player's pit call.
export function rivalOrder(cars){
  const order=cars.slice().sort((a,b)=>b.totalDistance-a.totalDistance||a.id-b.id);
  const calls=order.map((car,index)=>{
    const wear=wearPercent(car);
    // Drivers vary their decisions, with the same crew and wear-based cost.
    const threshold=15+7*(car.id%3);
    return {car,index,pit:!!car.raceWear?.tireFailed||wear>=threshold,loss:pitLoss(wear)};
  });
  return calls.sort((a,b)=>
    (a.index+(a.pit?a.loss:0))-(b.index+(b.pit?b.loss:0))||
    Number(a.pit)-Number(b.pit)||a.index-b.index);
}

export function createPitStop(game,event,course,formatSpeed){
  const {player,aiPack:pack,track,menus}=game;
  const cars=[player,...pack.cars];
  let state="first",elapsed=0,initialSpeed=0,position=0,wear=0;
  const line=event.segment*track.totalLength;

  // Only the visible rows move. Timing retains every split for the results.
  function lapWindow(){
    const {rows,board,completed}=game.timing;
    if(!rows||rows.length<=8)return;
    const start=Math.min(rows.length-8,Math.max(0,completed-5));
    if(board.firstChild!==rows[start]||board.childElementCount!==8)
      board.replaceChildren(...rows.slice(start,start+8));
  }
  lapWindow();

  function clearControls(){
    game.selectedGear=undefined;
    game.brakeTap=game.shiftDownQueued=game.shiftUpQueued=false;
    game.setup?.drive.clear();
  }

  function atLine(){
    lapWindow();
    if(state!=="first"||player.lap!==event.segment+1)return;
    state="slowing";elapsed=0;
    position=pack.getPlayerRank(player);
    wear=wearPercent(player);
    initialSpeed=player.speed;
    game.phase="countdown";
    game.haptics.stop();
    game.particles.reset();
    game.draft=0;
    player.isDrifting=player.isDrafting=false;
    player.driftAngle=player.lateralVel=player.steerInput=player.wake=0;
    for(const car of cars){
      const damage=car.crash.vehicleDamage;
      car.crash.reset();car.crash.vehicleDamage=damage;
      if(car.draftRun)clearDraft(car.draftRun);
    }
    pack.lateralSpeed.fill(0);
    game.hud.showCallout("CAUTION","",SLOWDOWN*1000);
  }

  function offer(){
    state="choice";
    game.phase="pit";
    game.hud.setVisible(false);
    clearControls();
    menus.pitCall.show({
      course,position,wear,speed:formatSpeed(70),
      remaining:event.laps-event.segment,pit:pitPosition(position,wear,cars.length)
    },choose);
  }

  function choose(pit){
    if(state!=="choice")return;
    state="restart";elapsed=0;
    const slot=(pit?pitPosition(position,wear,cars.length):position)-1;
    const order=rivalOrder(pack.cars);
    order.splice(slot,0,{car:player,pit});
    // Reset handling transients only. Keep the race clock, lap history,
    // damage meshes, setup, tire profiles and the first segment's top speed.
    const top=player.topSpeedMph,damage=player.crash.vehicleDamage,tireCondition=player.raceWear;
    player.resetForRollingStart(track,game.transmission);
    player.crash.vehicleDamage=damage;player.raceWear=tireCondition;
    player.topSpeedMph=top;player.lap=event.segment+1;
    player.totalLaps=event.laps;
    pack.tow.fill(0);pack.contactTimer.fill(0);pack.slowing.fill(false);
    pack.mistake=pack.skid=-1;pack.mistakeTime=0;pack.wallStrike=null;
    order.forEach(({car,pit},i)=>{
      if(pit&&car.raceWear){car.raceWear.wear=0;car.raceWear.tireFailed=false;}
      if(pit&&car.draftRun)coolForPit(car.draftRun);
      car.lateral=i%2?3.65:-3.65;
      car.totalDistance=line-COUNTDOWN*PACE+gridOffset(slot)-gridOffset(i);
      car.s=track.wrapS(car.totalDistance);
      car.speed=PACE;
      if(car!==player){
        if(track.aiRacecraft){
          resetRivalPlanning(car);
          car.aiContactPressure=0;
          car.aiContactCooldown=0;
          car.aiRubCooldown=0;
          car.aiContactSteering=0;
          car.aiSkidAggression=0;
        }
        car.targetLateral=car.lateral;
        car.laneTimer=.65+car.id*1.43%1.75;
        pack.syncCarVisual(car,track,false);
      }
    });
    // Everyone is back on the lead lap. Discard any early AI crossings
    // recorded if the player was several laps down at the caution.
    game.raceResults.start();
    player.gear=2;player.rpm=.41;
    player.syncTransform(track);game.syncPlayerVisual();
    clearControls();
    game.phase="countdown";game.hud.setVisible(true);
    game.lastCountdownStep=COUNTDOWN+1;
    game.countdownTimer=COUNTDOWN;
  }

  // While yellow, move the cars around the circuit without awarding
  // distance, running the timers or consuming grip. No pit-lane animation.
  function update(dt){
    if(state==="first"||state==="second")return false;
    elapsed+=dt;
    const rolling=state==="restart";
    const ratio=state==="slowing"?Math.min(1,elapsed/SLOWDOWN):1;
    const speed=PACE+(initialSpeed-PACE)*(1-ratio)**2;
    const travel=speed*(rolling?Math.min(dt,Math.max(0,COUNTDOWN-elapsed+dt)):dt);
    for(const car of cars){
      car.speed=speed;
      if(car.draftRun&&state!=="choice")advanceTemperature(car.draftRun,car,dt,0,0);
      if(rolling)car.totalDistance+=travel;
      car.s=track.wrapS(rolling?car.totalDistance:car.s+travel);
      if(car!==player)pack.syncCarVisual(car,track,state==="slowing");
    }
    player.gear=speed>70?4:speed>51?3:2;
    player.rpm=Math.min(1,.41+(speed-PACE)*.009);
    player.syncTransform(track);
    if(state==="slowing"&&ratio===1)offer();
    if(rolling){
      game.countdownTimer=Math.max(0,COUNTDOWN-elapsed);
      const count=Math.ceil(game.countdownTimer);
      if(count>0&&count!==game.lastCountdownStep){
        game.lastCountdownStep=count;
        game.hud.showCallout(String(count),"ROLLING START",900);
        game.audio.playBeep(false);
      }
      if(game.countdownTimer<1e-8){
        state="second";game.phase="racing";
        player.totalDistance=line;player.s=0;player.syncTransform(track);
        game.hud.showCallout("GO!","",650);
        game.audio.playBeep(true);
      }
    }
    return true;
  }

  function close(){
    if(state==="choice")menus.pitCall.close();
    state="second";
  }
  return {atLine,update,close};
}
