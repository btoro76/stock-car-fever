// Run the production two-lap Season qualifier on the real patched physics.
// Graphics, sound and storage are isolated in memory for repeatable tests.
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {api,source}=require('./race-fixture.cjs');
const {PLAYER,STORAGE,schedule,newSeason,readSeason,installSeason,benchmarkRivals,qualify}=require('../game/season.js');
const {crossingTime}=require('../game/race-results.js');
const draft=require('../game/drafting.js');
const {raceDayTraits}=require('../game/ai-driver-profiles.js');
const {localCourses}=require('../game/hot-laps.js');
const hotLaps=localCourses(require('../game/ui/planned-courses.js'));

const DT=1/60;
const noop=()=>{};
const step=source.slice(source.lastIndexOf('step(A){if(this.phase'),source.indexOf('const realismGame=new Jl;'));
const QualifyingRace=vm.runInNewContext('class Race{'+step+';Race',{
  slipstream:draft,kA:{clamp:(x,a,b)=>Math.max(a,Math.min(x,b))}
});

function element(){
  return {textContent:'',dataset:{},lastChild:{},setAttribute:noop,
    classList:{add:noop,remove:noop,toggle:noop},querySelector(){return this.span??=element();},
    addEventListener(type,fn){this[type]=fn;},click(){this.onclick?.();}};
}

function runQualifier({track,pack,drive,round=10,realism=.65}){
  assert.equal(schedule[round-1]?.track,track.id||'parkway','Qualifier must use the venue’s actual Season round');
  assert.equal(typeof drive,'function');
  api.level(realism);
  const player=new api.Zc();
  const ids=Array.from({length:40},(_,id)=>id);
  // Standalone circuit tests enter the real qualifier at the venue's first
  // Season round. Earlier results are placeholders present only in memory.
  const startingSeason=newSeason(realism,'AT',track.aiCareerYear??1);
  startingSeason.results=schedule.slice(0,round-1).map(event=>({track:event.track,order:ids,dnf:false}));
  if(track.aiRacecraft){
    track.aiFormSeed??=0;
    track.aiDayProfiles=raceDayTraits(track.aiProfiles??[],track.aiFormSeed);
    startingSeason.aiFormSeed=track.aiFormSeed;
  }
  const memory=new Map([[STORAGE,JSON.stringify(startingSeason)]]);
  const storage={getItem:key=>memory.get(key)||null,setItem:(key,value)=>memory.set(key,value)};
  const elements=new Map();
  const doc={body:element(),getElementById(id){
    if(!elements.has(id))elements.set(id,element());
    return elements.get(id);
  }};
  pack.group??={visible:true};
  const game=Object.assign(new QualifyingRace(),{
    player,track,aiPack:pack,transmission:'AT',phase:'title',completedRace:false,practice:false,
    totalRaceTime:0,currentLapTime:0,
    field:ids.map(id=>({number:id,name:String(id)})),
    menus:{courses:noop,banner:noop,focus:noop,stats:noop,pad:noop},
    setup:{apply:noop},timing:{split:noop,finish:noop,record:element()},
    hud:{showCallout:noop,setVisible:noop},haptics:{update:noop,stop:noop},
    reducedMotion:{matches:true}, particles:{barrier:noop,update:noop},playerVisual:{damage:{contact:noop}},
    audio:{playCollision:noop,announce:noop,playBeep:noop},
    syncPlayerVisual:noop,stopRaceAudio:noop,
    finishHeader:element(),finishPosition:element(),statTotalTime:element(),statBestLap:element(),
    statTopSpeed:element(),finishScreen:element(),
    startRace(){
      player.resetForRollingStart(track,'AT');pack.resetForRollingStart(track,.5);
      this.phase='countdown';this.countdownTimer=3.2;this.lastCountdownStep=4;
      this.totalRaceTime=0;this.currentLapTime=0;
    },
    finishRace(){throw Error('Solo qualification must finish through Season.tick');},
    returnToTitle(){this.phase='title';},
    readInput(){return this.phase==='countdown'?{gasAmount:1,throttle:true,steerAxis:0,brakeAmount:0}:drive(player,track,[],DT);}
  });
  const season=installSeason(game,{getRealism:()=>realism,setRealism:api.level,gripPercent:()=>100,
    format:String,ordinal:String,selectTrack:noop,storage,doc,hotLaps});
  season.begin();doc.getElementById('season-continue').click();
  assert.equal(season.qualifying,true);
  assert.equal(player.totalLaps,2);
  assert.equal(pack.group.visible,false);
  assert.equal(game.raceResults.enabled,false);
  for(const car of [...pack.cars,player]){
    // The game's onRaceStarted hook clears these in every solo session.
    delete car.draftRun;
    delete car.raceWear;
  }
  let countdownSteps=0;
  while(game.phase==='countdown'&&countdownSteps<300){game.step(DT);countdownSteps++;}
  assert.equal(game.phase,'racing');
  assert.equal(player.totalDistance,0);
  assert.equal(player.speed,64);
  assert.equal(player.lateral,0);
  assert.equal(game.totalRaceTime,0);

  const crossingClocks=[];
  let wallContacts=0,lastWall=-Infinity,steps=0;
  const maxLateralByLap=[0,0];
  const update=player.update.bind(player);
  player.update=(...args)=>{
    const event=update(...args);
    if(event.wallHitIntensity>0){
      if(game.totalRaceTime-lastWall>.35)wallContacts++;
      lastWall=game.totalRaceTime;
    }
    return event;
  };
  while(game.phase==='racing'&&game.totalRaceTime<180){
    const before=player.totalDistance,start=game.totalRaceTime,lapIndex=Math.min(1,player.lap-1);
    game.step(DT);steps++;
    const line=(crossingClocks.length+1)*track.totalLength;
    const hit=crossingTime(before,player.totalDistance,line,start,DT);
    if(crossingClocks.length<2&&hit!==null)crossingClocks.push(hit);
    maxLateralByLap[lapIndex]=Math.max(maxLateralByLap[lapIndex],Math.abs(player.lateral));
  }
  assert.equal(game.phase,'finished','Qualifier did not complete both timed laps');
  const scored=readSeason(storage);
  if(track.aiRacecraft)assert.equal(scored.aiFormSeed,track.aiFormSeed);
  assert.equal(scored.stage,'race','Production Season did not save the qualifying grid');
  assert.equal(scored.qualifying.track,track.id||'parkway');
  assert.equal(crossingClocks.length,2);
  const laps=scored.qualifying.laps;
  const interpolatedLaps=crossingClocks.map((time,i)=>time-(i?crossingClocks[i-1]:0));
  for(let i=0;i<2;i++)assert(Math.abs(laps[i]-interpolatedLaps[i])<=2*DT+1e-8,
    'Official qualifier clock disagrees with independently interpolated line crossings');

  // Independently repeat the deterministic production benchmark, retaining
  // all 39 times to audit the grid stored by the actual Season controller.
  const rivalTimes=benchmarkRivals(pack,track,'AT',round);
  const independentlyScored=qualify(startingSeason,laps,rivalTimes);
  assert.deepEqual(scored.grid,independentlyScored.grid);
  assert.equal(scored.qualifying.position,scored.grid.indexOf(PLAYER)+1);
  const times=[...rivalTimes,scored.qualifying.best];
  return {round,laps,interpolatedLaps,best:scored.qualifying.best,position:scored.qualifying.position,
    aiFormSeed:track.aiRacecraft?track.aiFormSeed:null,aiCareerYear:track.aiRacecraft?track.aiCareerYear:null,
    performanceFactors:ids.map(id=>track.aiPerformance?.[id]??1),formFactors:ids.map(id=>track.aiDayProfiles?.[id]?.paceForm??1),
    grid:scored.grid,rivalTimes,times,countdownSteps,steps,wallContacts,maxLateralByLap,
    field:scored.grid.map((id,index)=>({id,position:index+1,time:times[id]}))};
}

module.exports={runQualifier};
