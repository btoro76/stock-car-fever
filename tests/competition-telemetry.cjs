// Measurements for deterministic competition runs. All distances are race
// progress in metres and times use the simulation clock at the green flag.
const {crossingTime}=require('../game/race-results.js');

const PLAYER=39;
const ids=Array.from({length:40},(_,id)=>id);
const minimumLead=2,confirmationTime=.5;
const lateProgress=.8;
function capture(cars,player=null){
  const result=Array(40).fill(null);
  for(const car of cars){
    result[car.id]={distance:car.totalDistance,lateral:car.lateral,speed:car.speed,
      boost:car.draftRun?.remaining??0,crash:!!car.crash?.flying,
      intent:car.aiIntent??null,plannedLane:car.aiLane??null,passAttempts:car.aiPassAttempts??0,
      completedPasses:car.aiCompletedPasses??0,clearHolds:car.aiClearHolds??0,
      lateAggression:car.aiLateAggression??0,latePosition:car.aiLatePosition??null,lateProgress:car.aiLateProgress??null,
      contacts:car.aiContactCount??0,lateContacts:car.aiLateContactCount??0,
      wreckCause:car.aiWreckCause??null,wreckAggression:car.aiWreckAggression??0};
  }
  if(player)result[PLAYER]={distance:player.totalDistance,lateral:player.lateral,speed:player.speed,
    boost:player.draftRun?.remaining??0,crash:!!player.crash?.flying,
    draftStrength:player.draftRun?.strength??0,draftCharge:player.draftRun?.charge??0};
  return result;
}
const orderByProgress=snapshot=>ids.filter(id=>snapshot[id]).sort((a,b)=>snapshot[b].distance-snapshot[a].distance||a-b);
const mean=values=>values.length?values.reduce((t,v)=>t+v,0)/values.length:null;
function median(values){
  if(!values.length)return null;
  const sorted=[...values].sort((a,b)=>a-b),i=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[i]:(sorted[i-1]+sorted[i])/2;
}

class CompetitionTelemetry{
  constructor(track,laps,cars,player,playerRivalId){
    this.length=track.totalLength;this.laps=laps;this.elapsed=0;
    this.playerRivalId=playerRivalId;
    this.previous=capture(cars,player);this.startOrder=orderByProgress(this.previous);
    this.startDistances=this.previous.map(s=>s.distance);this.crossings=ids.map(()=>[]);
    this.halfwayTimes=ids.map(()=>null);this.finalFifthTimes=ids.map(()=>null);
    this.pairs=[];this.passes=[];this.leadChanges=[];
    for(let a=0;a<39;a++)for(let b=a+1;b<40;b++)this.pairs.push({a,b,
      ahead:this.previous[a].distance>=this.previous[b].distance?a:b,pending:null,since:0});
    this.leader=this.startOrder[0];this.pendingLeader=null;this.pendingLeaderSince=0;
    this.sampleTime=0;this.samples=[];this.playerLapRanks=[];
    this.playerCloseSeconds=0;this.playerSideBySideSeconds=0;this.playerSideBySideEpisodes=0;
    this.playerRaceSeconds=0;this.sideBySideTime=0;this.sideBySideCounted=false;
    this.playerContacts=0;this.playerWallHits=0;
    this.playerDraftSeconds=0;this.playerMaxDraftCharge=0;this.playerFullCharges=0;this.playerRivalCloseSeconds=0;
    this.lastContact=-Infinity;this.lastWall=-Infinity;
    this.boosts=ids.map(()=>0);this.wrecks=ids.map(()=>0);
    this.wreckEvents=[];this.wreckIncidents=[];
    this.aiContacts=ids.map(()=>0);this.aiLateContacts=ids.map(()=>0);
    this.lateAggressionSeconds=ids.map(()=>0);this.lateAggressionIneligibleSeconds=ids.map(()=>0);
    this.aiIntentChanges=0;this.aiIntents={};this.aiLaneChanges=0;this.aiPassAttempts=0;
    this.aiCompletedPasses=0;this.aiClearHolds=0;
    this.lastPlannedLane=ids.map(id=>this.previous[id]?.plannedLane??null);
    this.updatePlayerSample(this.previous,0);
  }

  recordStep(cars,player,dt,signals={}){
    const next=capture(cars,player),start=this.elapsed,time=start+dt;
    const continuing=!player;
    for(const id of ids){
      const before=this.previous[id],after=next[id],laps=this.crossings[id];
      if(!before||!after||laps.length===this.laps)continue;
      const line=(laps.length+1)*this.length;
      const hit=crossingTime(before.distance,after.distance,line,start,dt);
      if(hit!==null)laps.push(hit);
      const raceDistance=this.length*this.laps;
      if(this.halfwayTimes[id]===null)
        this.halfwayTimes[id]=crossingTime(before.distance,after.distance,raceDistance*.5,start,dt);
      if(this.finalFifthTimes[id]===null)
        this.finalFifthTimes[id]=crossingTime(before.distance,after.distance,raceDistance*lateProgress,start,dt);
      if(after.boost>0&&before.boost<=0)this.boosts[id]++;
      if(after.crash&&!before.crash)this.recordWreck(id,next,time,continuing);
      if(id!==PLAYER){
        this.aiContacts[id]+=Math.max(0,after.contacts-before.contacts);
        this.aiLateContacts[id]+=Math.max(0,after.lateContacts-before.lateContacts);
        if(after.lateAggression>0){
          this.lateAggressionSeconds[id]+=dt;
          if(after.latePosition!==null&&after.lateProgress!==null&&
              (after.latePosition>20||after.lateProgress<lateProgress))this.lateAggressionIneligibleSeconds[id]+=dt;
        }
      }
      if(id!==PLAYER&&after.intent){
        if(after.intent!==before.intent){
          this.aiIntentChanges++;
          this.aiIntents[after.intent]=(this.aiIntents[after.intent]??0)+1;
        }
        if(after.plannedLane!==null){
          if(this.lastPlannedLane[id]===null)this.lastPlannedLane[id]=after.plannedLane;
          else if(Math.abs(after.plannedLane-this.lastPlannedLane[id])>=2.3){
            this.aiLaneChanges++;
            this.lastPlannedLane[id]=after.plannedLane;
          }
        }
        this.aiPassAttempts+=Math.max(0,after.passAttempts-before.passAttempts);
        this.aiCompletedPasses+=Math.max(0,after.completedPasses-before.completedPasses);
        this.aiClearHolds+=Math.max(0,after.clearHolds-before.clearHolds);
      }
      if(id===PLAYER&&hit!==null){
        const progress=next.map((value,other)=>{
          if(!value||!this.previous[other])return -Infinity;
          const earlier=this.previous[other].distance;
          return earlier+(value.distance-earlier)*((hit-start)/dt);
        });
        this.playerLapRanks.push({lap:laps.length,time:hit,position:1+progress.filter((d,id)=>id!==PLAYER&&d>line).length});
      }
    }

    // A scored pass must reverse unwrapped progress order, establish a lead,
    // and keep it for half a second. This excludes lapping and brief overlap
    // jitter. A car already across the finish cannot trade further positions.
    for(const pair of this.pairs){
      const {a,b,ahead}=pair;
      if(!next[a]||!next[b]||this.crossings[a].length===this.laps||this.crossings[b].length===this.laps)continue;
      const gap=next[a].distance-next[b].distance;
      const candidate=gap>minimumLead?a:gap<-minimumLead?b:null;
      if(candidate===null||candidate===ahead){pair.pending=null;continue;}
      if(pair.pending!==candidate){pair.pending=candidate;pair.since=time;continue;}
      if(time-pair.since+1e-9<confirmationTime)continue;
      this.passes.push({time,passer:candidate,passed:ahead,lap:Math.min(this.laps,Math.floor(next[candidate].distance/this.length)+1),
        leadsBy:Math.abs(gap),phase:continuing?'field-continuation':'live',
        passerProgress:this.raceProgress(next[candidate]),passedProgress:this.raceProgress(next[ahead]),
        passerPosition:this.racePosition(candidate,next),passedPosition:this.racePosition(ahead,next),
        lateAggression:next[candidate].lateAggression??0});
      pair.ahead=candidate;pair.pending=null;
    }

    // Lead changes stop at the winner's crossing, so finished cars dropping
    // out of the continuation cannot create bogus lead changes.
    if(!this.crossings.some(c=>c.length===this.laps)){
      const leader=orderByProgress(next)[0];
      if(leader===this.leader)this.pendingLeader=null;
      else if(leader!==this.pendingLeader){this.pendingLeader=leader;this.pendingLeaderSince=time;}
      else if(time-this.pendingLeaderSince>=confirmationTime){
        this.leadChanges.push({time,from:this.leader,to:leader,phase:continuing?'field-continuation':'live'});
        this.leader=leader;this.pendingLeader=null;
      }
    }
    if(!continuing)this.recordPlayerCompetition(next,dt,time,signals);
    this.previous=next;this.elapsed=time;
  }

  raceProgress(car){
    return Math.max(0,Math.min(1,car.distance/(this.length*this.laps)));
  }

  racePosition(id,snapshot){
    const car=snapshot[id];
    let ahead=0;
    for(const other of ids){
      if(other===id)continue;
      const rival=snapshot[other];
      if(rival){
        if(rival.distance>car.distance||rival.distance===car.distance&&other<id)ahead++;
      }else if(this.crossings[other].length===this.laps)ahead++;
    }
    return ahead+1;
  }

  recordWreck(id,snapshot,time,continuing){
    const car=snapshot[id];
    this.wrecks[id]++;
    const event={id,time,phase:continuing?'field-continuation':'live',
      lap:Math.min(this.laps,Math.max(1,Math.floor(car.distance/this.length)+1)),
      distance:car.distance,lateral:car.lateral,speed:car.speed,
      progress:this.raceProgress(car),position:this.racePosition(id,snapshot),
      lateAggression:car.lateAggression??0,contactAggression:car.wreckAggression??0,cause:car.wreckCause??null};
    // A pile-up may launch several cars. Group nearby onsets into a single
    // incident by their physical location and time while retaining every
    // individual car's launch separately.
    let incident=null;
    for(let i=this.wreckEvents.length-1;i>=0;i--){
      const previous=this.wreckEvents[i],seconds=time-previous.time;
      if(seconds>1.0)break;
      const gap=Math.abs((car.distance-previous.distance)%this.length);
      const separation=Math.min(gap,this.length-gap);
      if(separation<=12+seconds*Math.max(car.speed,previous.speed)&&
          Math.abs(car.lateral-previous.lateral)<10){
        incident=this.wreckIncidents[previous.incident-1];
        break;
      }
    }
    if(incident===null){
      incident={id:this.wreckIncidents.length+1,startTime:time,carIds:[]};
      this.wreckIncidents.push(incident);
    }
    event.incident=incident.id;
    incident.carIds.push(id);
    incident.endTime=time;
    this.wreckEvents.push(event);
  }

  recordPlayerCompetition(snapshot,dt,time,signals){
    const p=snapshot[PLAYER];let nearest=Infinity,alongside=false;
    for(let id=0;id<PLAYER;id++){
      const c=snapshot[id];
      if(!c||this.crossings[id].length===this.laps)continue;
      const gap=Math.abs(c.distance-p.distance),offset=Math.abs(c.lateral-p.lateral);
      nearest=Math.min(nearest,gap/Math.max(1,(c.speed+p.speed)/2));
      if(gap<=8&&offset>=2.5&&offset<=8.5)alongside=true;
    }
    this.playerRaceSeconds+=dt;
    if(nearest<=1)this.playerCloseSeconds+=dt;
    if(p.draftStrength>.08)this.playerDraftSeconds+=dt;
    this.playerMaxDraftCharge=Math.max(this.playerMaxDraftCharge,p.draftCharge);
    if(p.draftCharge>=1&&this.previous[PLAYER].draftCharge<1)this.playerFullCharges++;
    const rival=snapshot[this.playerRivalId];
    if(rival&&this.crossings[this.playerRivalId].length<this.laps&&
      Math.abs(rival.distance-p.distance)/Math.max(1,(rival.speed+p.speed)/2)<=1)this.playerRivalCloseSeconds+=dt;
    if(alongside){
      this.playerSideBySideSeconds+=dt;
      this.sideBySideTime+=dt;
      if(!this.sideBySideCounted&&this.sideBySideTime>=.5){this.playerSideBySideEpisodes++;this.sideBySideCounted=true;}
    }else{this.sideBySideTime=0;this.sideBySideCounted=false;}
    if(signals.contact>0){
      if(time-this.lastContact>.35)this.playerContacts++;
      this.lastContact=time;
    }
    if(signals.wall>0){
      if(time-this.lastWall>.35)this.playerWallHits++;
      this.lastWall=time;
    }
    if(time+1e-9>=this.sampleTime){
      this.updatePlayerSample(snapshot,time,nearest);
    }
  }

  updatePlayerSample(snapshot,time,nearest=null){
    const p=snapshot[PLAYER];
    const position=orderByProgress(snapshot).indexOf(PLAYER)+1;
    const others=snapshot.filter((c,id)=>c&&id!==PLAYER);
    const ahead=others.filter(c=>c.distance>p.distance).sort((a,b)=>a.distance-b.distance)[0];
    const behind=others.filter(c=>c.distance<p.distance).sort((a,b)=>b.distance-a.distance)[0];
    const leader=others.length?Math.max(p.distance,...others.map(c=>c.distance)):p.distance;
    const gapSeconds=c=>c?Math.abs(c.distance-p.distance)/Math.max(1,(c.speed+p.speed)/2):null;
    this.samples.push({time,position,lap:Math.min(this.laps,Math.floor(p.distance/this.length)+1),
      distance:p.distance,speed:p.speed,lateral:p.lateral,nearestRivalSeconds:Number.isFinite(nearest)?nearest:null,
      aheadGapSeconds:gapSeconds(ahead),behindGapSeconds:gapSeconds(behind),leaderGapMeters:leader-p.distance,
      draftStrength:p.draftStrength,draftCharge:p.draftCharge,boostRemaining:p.boost});
    this.sampleTime=time+1;
  }

  summarize(results,drivers){
    const finishById=new Map(results.map((row,idx)=>[row.id,{...row,position:idx+1}]));
    const positionAt=(times,id)=>times[id]===null?null:
      1+times.filter((time,other)=>time!==null&&(time<times[id]||time===times[id]&&other<id)).length;
    const rows=ids.map(id=>{
      const driver=drivers[id],finish=finishById.get(id),crossings=this.crossings[id];
      const splitLaps=crossings.map((time,i)=>time-(i?crossings[i-1]:0));
      const flying=splitLaps.slice(1);
      const halfLap=Math.floor(this.laps/2);
      const halfwayPosition=positionAt(this.halfwayTimes,id);
      const latePosition=positionAt(this.finalFifthTimes,id);
      const startPosition=this.startOrder.indexOf(id)+1;
      return {id,number:driver.number,name:driver.name,startPosition,
        startDistance:this.startDistances[id],finishPosition:finish.position,finishTime:finish.time,lapTimes:splitLaps,
        bestFlyingLap:flying.length?Math.min(...flying):null,averageFlyingLap:mean(flying),
        halfwayPosition,halfwayTime:this.halfwayTimes[id],latePosition,finalFifthTime:this.finalFifthTimes[id],
        firstHalfGain:halfwayPosition===null?null:startPosition-halfwayPosition,
        secondHalfGain:halfwayPosition===null?null:halfwayPosition-finish.position,
        firstHalfFlyingLap:mean(splitLaps.slice(1,halfLap)),secondHalfFlyingLap:mean(splitLaps.slice(halfLap)),
        passes:this.passes.filter(p=>p.passer===id).length,passedBy:this.passes.filter(p=>p.passed===id).length,
        latePasses:this.passes.filter(p=>p.passer===id&&p.passerProgress>=lateProgress).length,
        latePassedBy:this.passes.filter(p=>p.passed===id&&p.passedProgress>=lateProgress).length,
        aggressiveLatePasses:this.passes.filter(p=>p.passer===id&&p.lateAggression>0).length,
        boosts:this.boosts[id],wrecks:this.wrecks[id],
        lateWrecks:this.wreckEvents.filter(wreck=>wreck.id===id&&wreck.progress>=lateProgress).length,
        aggressiveLateWrecks:this.wreckEvents.filter(wreck=>wreck.id===id&&wreck.contactAggression>0).length,
        aiContacts:id===PLAYER?null:this.aiContacts[id],aiLateContacts:id===PLAYER?null:this.aiLateContacts[id],
        lateAggressionSeconds:this.lateAggressionSeconds[id],
        lateAggressionIneligibleSeconds:this.lateAggressionIneligibleSeconds[id]};
    }).sort((a,b)=>a.finishPosition-b.finishPosition);
    const player=rows.find(row=>row.id===PLAYER),leader=rows[0],last=rows.at(-1);
    const fieldLaps=rows.flatMap(row=>row.lapTimes.slice(1));
    const opponents=rows.filter(row=>row.id!==PLAYER).flatMap(row=>row.lapTimes.slice(1));
    return {rows,player,summary:{
      finishers:rows.filter(row=>row.finishTime!==null).length,winner:leader.name,winnerNumber:leader.number,
      winnerTime:leader.finishTime,winnerMargin:leader.finishTime!==null&&rows[1].finishTime!==null?rows[1].finishTime-leader.finishTime:null,
      playerGapToWinner:player.finishTime!==null&&leader.finishTime!==null?player.finishTime-leader.finishTime:null,
      firstToTenth:rows[9].finishTime!==null?rows[9].finishTime-leader.finishTime:null,
      firstToLast:last.finishTime!==null?last.finishTime-leader.finishTime:null,
      fieldMedianFlyingLap:median(fieldLaps),opponentMedianFlyingLap:median(opponents),
      fieldFastestFlyingLap:fieldLaps.length?Math.min(...fieldLaps):null,
      fieldSlowestFlyingLap:fieldLaps.length?Math.max(...fieldLaps):null,
      fieldPasses:this.passes.length,livePasses:this.passes.filter(p=>p.phase==='live').length,
      continuationPasses:this.passes.filter(p=>p.phase==='field-continuation').length,
      fieldLatePasses:this.passes.filter(p=>p.passerProgress>=lateProgress).length,
      fieldTop20LatePasses:this.passes.filter(p=>p.passerProgress>=lateProgress&&p.passerPosition<=20).length,
      fieldAggressiveLatePasses:this.passes.filter(p=>p.lateAggression>0).length,
      fieldWrecks:this.wreckEvents.length,wreckIncidents:this.wreckIncidents.length,
      fieldLateWrecks:this.wreckEvents.filter(wreck=>wreck.progress>=lateProgress).length,
      fieldAggressiveLateWrecks:this.wreckEvents.filter(wreck=>wreck.contactAggression>0).length,
      fieldAiContacts:this.aiContacts.reduce((sum,value)=>sum+value,0),
      fieldAiLateContacts:this.aiLateContacts.reduce((sum,value)=>sum+value,0),
      lateAggressionDrivers:this.lateAggressionSeconds.filter(seconds=>seconds>0).length,
      lateAggressionIneligibleSeconds:this.lateAggressionIneligibleSeconds.reduce((sum,value)=>sum+value,0),
      aiToAiPasses:this.passes.filter(p=>p.passer!==PLAYER&&p.passed!==PLAYER).length,
      playerUniquePassed:new Set(this.passes.filter(p=>p.passer===PLAYER).map(p=>p.passed)).size,
      leadChanges:this.leadChanges.length,aiIntentChanges:this.aiIntentChanges,aiIntents:this.aiIntents,
      aiLaneChanges:this.aiLaneChanges,aiPassAttempts:this.aiPassAttempts,
      aiCompletedPasses:this.aiCompletedPasses,aiClearHolds:this.aiClearHolds,
      playerClosePercent:100*this.playerCloseSeconds/this.playerRaceSeconds,
      playerSideBySideSeconds:this.playerSideBySideSeconds,playerSideBySideEpisodes:this.playerSideBySideEpisodes,
      playerDraftSeconds:this.playerDraftSeconds,playerMaxDraftCharge:this.playerMaxDraftCharge,playerFullCharges:this.playerFullCharges,
      playerRivalCloseSeconds:this.playerRivalCloseSeconds,
      playerRivalPasses:this.passes.filter(p=>p.passer===PLAYER&&p.passed===this.playerRivalId).length,
      playerRivalPassedBy:this.passes.filter(p=>p.passed===PLAYER&&p.passer===this.playerRivalId).length,
      playerContacts:this.playerContacts,playerWallHits:this.playerWallHits,playerWrecks:this.wrecks[PLAYER],
      playerBestPosition:Math.min(...this.samples.map(s=>s.position),player.finishPosition),
      playerFinalTwoLapPasses:this.passes.filter(p=>p.passer===PLAYER&&p.lap>=this.laps-1).length,
      playerFinalTwoLapPassedBy:this.passes.filter(p=>p.passed===PLAYER&&p.lap>=this.laps-1).length
    }};
  }
}

module.exports={CompetitionTelemetry};
