import assert from 'node:assert/strict';
import {PLAYER,newSeason,newTestSeason,qualify,qualifyTestSeason,recordRace,standings,readSeason,readTestSeason,installSeason,STORAGE,TEST_STORAGE,TEST_POSITION,ROUNDS,raceDistance,benchmarkRivals} from '../game/season.js';
import {practicePlans,practiceRecordKey} from '../game/practice-score.js';
import {localCourses} from '../game/hot-laps.js';
import planned from '../game/ui/planned-courses.js';
const times=Array.from({length:39},(_,i)=>16+i/10);
const expected=Array.from({length:40},(_,i)=>i);
let season=newSeason(.5,'AT');
for(let round=0;round<ROUNDS;round++){
  season=qualify(season,[17.05,16.65],times);
  assert.equal(season.qualifying.position,8);
  assert.equal(season.qualifying.best,16.65);
  assert.equal(season.stage,'race');
  const result=[PLAYER,...expected.slice(0,39)];
  season=recordRace(season,result,round===ROUNDS-1);
  assert.throws(()=>recordRace(season,result));
}
assert.equal(season.stage,'complete');
assert.equal(season.results.length,21);
assert.equal(standings(season).find(x=>x.id===PLAYER).points,800);
assert.equal(standings(season).find(x=>x.id===PLAYER).wins,20);
const storage={getItem:()=>JSON.stringify(season)};
assert.deepEqual(readSeason(storage),season);
assert.equal(readSeason({getItem:()=>'{'}),null);
assert.throws(()=>qualify(newSeason(0,'AT'),[10],times));
assert.throws(()=>qualify(newSeason(0,'AT'),[10,11],times.slice(1)));
const shortRound=qualify(newSeason(.65,'AT'),[17.05,16.65],times);
const playedShort=recordRace(shortRound,expected,false,null,6);
assert.equal(playedShort.results[0].laps,6);
const raceLaps=[39.4,37.7,38.2,38.6,38.9,39.1];
const recordedLaps=recordRace(shortRound,expected,false,null,6,{playerLapTimes:raceLaps,difficulty:'Hard'});
assert.deepEqual(recordedLaps.results[0].playerLapTimes,raceLaps);
assert.deepEqual(recordedLaps.results[0].qualifyingLaps,[17.05,16.65]);
assert.equal(recordedLaps.results[0].fastestRivalQualifyingLap,Math.min(...times));
assert.equal(recordedLaps.results[0].difficulty,'Hard');
assert.deepEqual(readSeason({getItem:()=>JSON.stringify(recordedLaps)}),recordedLaps);
assert.deepEqual(readSeason({getItem:()=>JSON.stringify(playedShort)}),playedShort);
assert.equal(readSeason({getItem:()=>JSON.stringify({...playedShort,results:[{...playedShort.results[0],laps:5}]})}),null);
assert.throws(()=>recordRace(shortRound,expected,false,null,0));
assert.equal(raceDistance(11,true),6);assert.equal(raceDistance(20,true),10);assert.equal(raceDistance(11,false),11);
console.log('Pure qualification, grid, points and 21-round season passed');

// Test the controller's real sequence with a minimal UI and game facade.
const el=()=>({textContent:'',dataset:{},style:{setProperty(){}},parentElement:{},lastChild:{},setAttribute(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelector(){return this.span??=el()},addEventListener(type,fn){this[type]=fn},click(){this.clickHandler?.();this.onclick?.()},append(){},replaceChildren(){},});
const elements=new Map();
const doc={getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},createElement:el,body:el()};
const mem=new Map(),save={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
const track={totalLength:1000,roadHalfWidth:13.5,wrapS:s=>(s%1000+1000)%1000};
const cars=Array.from({length:39},(_,id)=>({id,baseMaxSpeed:70+id/2,totalDistance:id-39,s:id-39,lateral:id%2?3.5:-3.5,speed:64,crash:{height:0}}));
const pack=Object.assign(Object.create({driveRival(dt,car){car.speed=car.baseMaxSpeed},update(dt){for(const car of this.cars)car.totalDistance+=car.speed*dt}}),{cars,group:{visible:true},tow:new Float64Array(39),lateralSpeed:new Float64Array(39),contactTimer:new Float64Array(39),slowing:new Array(39),syncCarVisual(){}});
const player={totalDistance:-40,s:960,lateral:3.5,speed:64,lap:1,totalLaps:8,syncTransform(){}};
const noop=()=>{};
const game={menus:{courses:noop,banner:noop,focus:noop,stats:noop,pad:noop,overview(id){this.lastGuide=id}},phase:'title',transmission:'AT',player,aiPack:pack,track,
 timing:{split:noop,finish:noop,record:el()},hud:{setVisible:noop,showCallout:noop},haptics:{stop:noop},
 stopRaceAudio:noop,syncPlayerVisual:noop,finishScreen:el(),finishHeader:el(),finishPosition:el(),statTotalTime:el(),statBestLap:el(),statTopSpeed:el(),
 startRace(){this.formAtStart=track.aiFormSeed;this.phase='countdown';this.player.totalDistance=-40;this.player.s=960;this.player.lateral=3.5;cars.forEach((c,i)=>{c.totalDistance=i-39;c.s=track.wrapS(c.totalDistance);c.lateral=i%2?3.5:-3.5;});},
 finishRace(){this.phase='finished'},returnToTitle(){this.phase='title'}};
const originalRaceMethods={startRace:game.startRace,finishRace:game.finishRace,returnToTitle:game.returnToTitle};
doc.getElementById('btn-at').clickHandler=()=>game.transmission='AT';
doc.getElementById('btn-mt').clickHandler=()=>game.transmission='MT';
let realism=.5;
game.field=Array.from({length:40},(_,id)=>({number:id,name:'Driver '+id,car:'Car '+id,team:{name:'Team'}}));
const seasonOptions={getRealism:()=>realism,setRealism:v=>realism=v,format:v=>String(v),ordinal:v=>String(v),selectTrack:choice=>{track.id=typeof choice==="string"?choice:null;track.ironworks=choice===true;track.aiRacecraft=true},storage:save,doc,hotLaps:localCourses(planned)};
installSeason(game,seasonOptions);
game.season.begin();assert.equal(game.phase,"title");
assert.equal(doc.getElementById('season-menu-status').textContent,'21 RACES · 14 TRACKS');
doc.getElementById("season-continue").click();
const calendar=[
  ['black',11],['silver',20],['hot-redrock',18],['golden',13],['hot-stampede',15],
  ['iron',34],['hot-moonshine',10],['hot-crown',16],['hot-beach',9],['parkway',23],
  ['hot-motor',22],['hot-glacier',7],['hot-pines',9],['hot-liberty',11],
  ['black',11],['hot-crown',16],['hot-stampede',21],['golden',19],
  ['hot-beach',13],['iron',48],['parkway',39]
];
for(const [round,[id,laps]] of calendar.entries()){
  const selected=()=>track.id??(track.ironworks?'iron':'parkway');
  assert.equal(selected(),id);
  assert.equal(game.timing.tourMode,'qualify');
  assert.equal(game.player.totalLaps,2);assert.equal(pack.group.visible,false);assert.equal(game.season.qualifying,true);
  const eventSeed=readSeason(save).aiFormSeed;
  assert(Number.isInteger(eventSeed)&&eventSeed>=0&&eventSeed<=0xffffffff);
  assert.equal(game.formAtStart,eventSeed);
  game.returnToTitle();
  assert.equal(track.aiFormSeed,null);
  doc.getElementById('season-continue').click();
  assert.equal(game.formAtStart,eventSeed);
  assert.equal(readSeason(save).aiFormSeed,eventSeed);
  game.season.green();assert.equal(player.totalDistance,0);
  game.currentLapTime=12;game.totalRaceTime=12;game.season.tick({lapCompleted:true});
  game.currentLapTime=11;game.totalRaceTime=23;game.season.tick({lapCompleted:true});
  const stored=readSeason(save);assert.equal(stored.stage,'race');assert.equal(stored.qualifying.best,11);
  assert.equal(stored.qualifying.track,id);
  assert.equal(stored.aiFormSeed,eventSeed);
  assert.equal(game.season.pit,null);
  if(round===0){game.returnToTitle();realism=.1;doc.getElementById("season-continue").click();assert.equal(realism,.5)}
  else game.startRace();
  if(round>0){game.returnToTitle();doc.getElementById('season-continue').click();}
  assert.equal(selected(),id);
  assert.equal(game.timing.tourMode,'race');
  assert.equal(game.formAtStart,eventSeed);
  assert.equal(game.raceResults.line,laps*track.totalLength);
  assert.equal(game.player.totalLaps,laps);
  assert(game.season.pit);
  assert.equal(game.timing.seasonRecord,'season.'+id+'.race.'+laps);
  assert.equal(pack.group.visible,true);assert.equal(game.season.qualifying,false);
  const order=[...cars.map(c=>({id:c.id,d:c.totalDistance})),{id:PLAYER,d:player.totalDistance}].sort((a,b)=>b.d-a.d).map(x=>x.id);
  assert.deepEqual(order,stored.grid);
  player.totalDistance=player.totalLaps*1000;game.finishRace(false);assert.equal(Object.keys(readSeason(save).results.at(-1).times).length,40);
  assert.equal(readSeason(save).results.length,round+1);assert.equal(readSeason(save).results.at(-1).track,stored.qualifying.track);
  assert.equal(readSeason(save).aiFormSeed,undefined);
  if(round<calendar.length-1)game.startRace();
}
assert.equal(readSeason(save).stage,'complete');
assert.equal(standings(readSeason(save))[0].id,PLAYER);
game.returnToTitle();doc.getElementById("season-main").click();game.startRace();doc.getElementById("practice-parkway").click();assert.equal(player.totalLaps,8);assert.equal(game.season.qualifying,false);
console.log('21 qualifier/race transitions, save/resume, grid placement and quick-race isolation passed');

game.returnToTitle();
game.season.begin();
doc.getElementById("season-view").click();
doc.getElementById("season-history-back").click();
doc.getElementById("season-track").click();
assert.equal(game.phase,"title");
doc.getElementById("practice-parkway").click();
assert.equal(game.season.view,"guide");
assert.equal(game.menus.lastGuide,"parkway");
doc.getElementById("guide-go").click();
assert.equal(game.season.qualifying,true);
assert.equal(game.formAtStart,null);
assert.equal(game.player.totalLaps,practicePlans.parkway.laps);
assert.equal(game.timing.seasonRecord,'practice.parkway.6');
game.season.green();
for(let i=0;i<practicePlans.parkway.laps;i++){
  game.currentLapTime=17;
  game.totalRaceTime=17*(i+1);
  game.season.tick({lapCompleted:true});
}
assert.equal(game.finishPosition.textContent,'60 / 60');
assert.equal(game.timing.practiceScore.total,60);
assert.equal(game.timing.practiceScore.best,60);
assert.equal(save.getItem(practiceRecordKey('parkway',realism,'AT')),'60');
assert.equal(readSeason(save).results.length,ROUNDS);
game.returnToTitle();
doc.getElementById("season-restart").click();
assert.equal(readSeason(save).results.length,ROUNDS);
doc.getElementById("season-keep").click();
assert.equal(readSeason(save).results.length,ROUNDS);
doc.getElementById("season-restart").click();
doc.getElementById("season-clear").click();
assert.equal(readSeason(save).results.length,0);
console.log("Season menu, practice isolation and confirmed restart passed");

let untouched=save.getItem(STORAGE);
doc.getElementById('season-track').click();doc.getElementById('practice-iron').click();
assert.equal(game.phase,'title');assert.equal(game.season.view,'guide');assert.equal(game.menus.lastGuide,'iron');
doc.getElementById('guide-back').click();assert.equal(game.season.view,'tracks');
doc.getElementById('practice-iron').click();doc.getElementById('guide-go').click();
assert.equal(game.phase,'countdown');assert.equal(track.ironworks,true);assert.equal(player.totalLaps,practicePlans.iron.laps);
assert.equal(game.formAtStart,null);
assert(!pack.group.visible);assert(!game.raceResults.enabled);assert.equal(game.season.pit,null);game.season.green();
for(let i=1;i<=practicePlans.iron.laps;i++){
  game.currentLapTime=13;game.totalRaceTime=13*i;game.season.tick({lapCompleted:true});
  assert.equal(game.phase==='finished',i===practicePlans.iron.laps);
}
assert.equal(game.finishPosition.textContent,'60 / 60');
assert.equal(doc.getElementById('result-caption').textContent,'Total score');
game.startRace();assert.equal(player.totalLaps,practicePlans.iron.laps);assert(track.ironworks);
assert.equal(game.timing.practiceScore.total,0);assert.equal(game.timing.practiceScore.best,60);
game.returnToTitle();assert(!track.ironworks);assert.equal(save.getItem(STORAGE),untouched);
assert.equal(game.timing.practiceScore,null);
doc.getElementById('season-continue').click();assert.equal(player.totalLaps,2);assert.equal(track.id,'black');
const {aiFormSeed,...restoredSave}=readSeason(save);
assert(Number.isInteger(aiFormSeed));assert.deepEqual(restoredSave,JSON.parse(untouched));
untouched=save.getItem(STORAGE);
game.returnToTitle();doc.getElementById('season-main').click();game.startRace();doc.getElementById('practice-parkway').click();
assert.equal(player.totalLaps,8);assert(!track.ironworks);assert(pack.group.visible);
console.log('Ironworks six-lap scored solo finish, retry, season save and Parkway restoration passed');

game.returnToTitle();game.startRace();assert.equal(game.phase,'title');
doc.getElementById('practice-iron').click();
assert.equal(player.totalLaps,12);assert(track.ironworks&&pack.group.visible&&game.raceResults.enabled);
assert(Number.isInteger(game.formAtStart));
assert.equal(game.raceResults.line,12000);assert(game.timing.ironRace);
assert.equal(game.season.pit,null);assert.equal(game.timing.seasonRecord,null);
player.totalDistance=12000;game.totalRaceTime=153;game.finishRace(false);
assert.equal(game.raceResults.final.length,40);
game.startRace();assert.equal(player.totalLaps,12);assert(track.ironworks);
game.returnToTitle();assert(!track.ironworks);assert.equal(save.getItem(STORAGE),untouched);
console.log('Quick Race selection, 12-lap race, results and rematch passed');

for(const [id,n] of [['golden',5],['silver',8],['black',4]]){
  const practiceCount=practicePlans[id].laps;
  game.season.begin();doc.getElementById('season-track').click();
  doc.getElementById('practice-'+id).click();
  assert.equal(game.phase,'title');assert.equal(game.season.view,'guide');assert.equal(game.menus.lastGuide,id);
  doc.getElementById('guide-go').click();
  assert.equal(game.timing.tourVenue,id);assert.equal(player.totalLaps,practiceCount);
  assert.equal(game.formAtStart,null);
  assert(!pack.group.visible);assert(!game.raceResults.enabled);
  game.season.green();
  for(let i=1;i<=practiceCount;i++){
    game.currentLapTime=32;game.totalRaceTime=32*i;game.season.tick({lapCompleted:true});
    assert.equal(game.phase==='finished',i===practiceCount);
  }
  game.startRace();assert.equal(player.totalLaps,practiceCount);
  game.returnToTitle();assert.equal(game.timing.tourVenue,null);
  assert.equal(save.getItem(STORAGE),untouched);
  doc.getElementById('season-main').click();game.startRace();
  doc.getElementById('practice-'+id).click();
  assert.equal(game.phase,'countdown');assert.equal(game.timing.tourMode,'race');
  assert(Number.isInteger(game.formAtStart));
  assert.equal(game.player.totalLaps,n);assert(pack.group.visible&&game.raceResults.enabled);
  assert.equal(game.raceResults.line,n*track.totalLength);
  player.totalDistance=n*track.totalLength;game.totalRaceTime=160;game.finishRace(false);
  assert.equal(game.raceResults.final.length,40);
  game.startRace();assert.equal(track.id,id);assert.equal(player.totalLaps,n);
  game.returnToTitle();assert.equal(save.getItem(STORAGE),untouched);
}
console.log('Golden State, Silver State and Blackwater practice, full grids, retries and season isolation passed');

const click=id=>doc.getElementById(id).click();
click('btn-track-practice');
assert.equal(game.season.view,'tracks');
assert.equal(doc.getElementById('btn-practice').hidden,false);
click('practice-back');
assert.equal(game.season.view,null);
game.startRace();
assert.equal(game.season.view,'quick');
assert.equal(doc.getElementById('btn-practice').hidden,true);
game.startRace(true);
assert.equal(game.season.view,'quick');
click('practice-back');
for(const fromSeason of [false,true]){
  if(fromSeason)game.season.begin();
  click(fromSeason?'season-track':'btn-track-practice');
  game.startRace(true);
  assert.equal(game.season.view,null);
  assert.equal(game.season.exitLabel(),'Track Practice');
  assert(!game.season.qualifying&&!game.raceResults.enabled);
  game.returnToTitle();
  assert.equal(game.season.view,'tracks');
  click('practice-golden');click('guide-go');
  assert.equal(game.season.exitLabel(),fromSeason?'Season Menu':'Main Menu');
  assert.equal(game.timing.tourVenue,'golden');
  game.season.green();
  for(let lap=1;lap<=practicePlans.golden.laps;lap++){
    game.currentLapTime=32;game.totalRaceTime=lap*32;game.season.tick({lapCompleted:true});
  }
  assert.equal(game.phase,'finished');
  click('change-track');
  assert.equal(game.season.view,'tracks');
  click('practice-back');
  assert.equal(game.season.view,fromSeason?'home':null);
  if(fromSeason)click('season-main');
  assert.equal(save.getItem(STORAGE),untouched);
}
console.log('Main and Season practice, drift drill and return navigation passed');

// Every additional circuit is playable in both pickers. Quick Race and
// solo practice keep independent venue selection and leave Season untouched.
const additional=Object.keys(localCourses(planned));
for(const [index,id] of additional.entries()){
  game.startRace();
  assert.equal(game.season.view,'quick');
  click('practice-'+id);
  assert.equal(game.phase,'countdown');
  assert.equal(game.season.session().key,id);
  assert.equal(game.season.session().mode,'Race');
  assert.equal(game.season.session().round,0);
  assert.equal(game.timing.tourMode,'race');
  assert.equal(game.player.totalLaps,8);
  assert.equal(game.season.pit,null);
  assert(pack.group.visible&&game.raceResults.enabled&&!game.season.qualifying);
  player.totalDistance=player.totalLaps*track.totalLength;game.totalRaceTime=160;
  game.finishRace(false);
  assert.equal(game.raceResults.final.length,40);
  game.startRace();assert.equal(game.season.session().key,id);
  game.returnToTitle();

  const fromSeason=index%2===1;
  if(fromSeason)game.season.begin();
  click(fromSeason?'season-track':'btn-track-practice');
  assert.equal(game.season.view,'tracks');
  click('practice-'+id);
  assert.equal(game.season.session().key,id);
  assert.equal(game.season.session().mode,'Practice');
  assert.equal(game.timing.tourMode,'practice');
  assert.equal(player.totalLaps,practicePlans[id].laps);
  assert(game.season.qualifying&&!pack.group.visible&&!game.raceResults.enabled);
  assert.equal(game.season.exitLabel(),fromSeason?'Season Menu':'Main Menu');
  game.season.green();
  for(let lap=1;lap<=practicePlans[id].laps;lap++){
    game.currentLapTime=20;game.totalRaceTime=20*lap;game.season.tick({lapCompleted:true});
  }
  assert.equal(game.phase,'finished');
  assert.equal(game.timing.practiceScore.scores.length,practicePlans[id].laps);
  assert.equal(game.timing.practiceScore.completed,true);
  game.startRace();assert.equal(game.season.session().key,id);
  game.season.green();
  for(let lap=1;lap<=practicePlans[id].laps;lap++){
    game.currentLapTime=20;game.totalRaceTime=20*lap;game.season.tick({lapCompleted:true});
  }
  click('change-track');
  assert.equal(game.season.view,'tracks');
  click('practice-back');
  assert.equal(game.season.view,fromSeason?'home':null);
  if(fromSeason)click('season-main');
  assert.equal(save.getItem(STORAGE),untouched);
}
console.log('All nine additional circuits pass Quick Race and isolated solo practice routing, results and rematches');

// A quick rematch gets a new event form, while saved qualifiers keep their
// original event form. Legacy race saves must keep neutral form.
game.startRace();
const originalRandom=Math.random;
try{
  for(const id of ['parkway','iron','golden','silver','black']){
    Math.random=()=>0.125;
    click('practice-'+id);
    assert.equal(game.formAtStart,0x20000000);
    Math.random=()=>0.875;
    game.startRace();
    assert.equal(game.formAtStart,0xe0000000);
    game.returnToTitle();
    game.startRace();
  }
}finally{
  Math.random=originalRandom;
}
assert.equal(save.getItem(STORAGE),untouched);
let parkwayQualifying=newSeason(.65,'AT');
for(let round=0;round<9;round++){
  parkwayQualifying=recordRace(qualify(parkwayQualifying,[17.05,16.65],times),expected);
}
const legacyRace=qualify(parkwayQualifying,[17.05,16.65],times);
delete legacyRace.careerYear;
delete legacyRace.qualifying.performanceYear;
try{
  Math.random=()=>0.125;
  for(const [state,seed] of [[legacyRace,null],[{...parkwayQualifying,aiFormSeed:0},0],[{...parkwayQualifying,aiFormSeed:-1},0x20000000]]){
    save.setItem(STORAGE,JSON.stringify(state));
    Object.assign(game,originalRaceMethods,{phase:'title'});
    installSeason(game,seasonOptions);
    game.season.begin();
    click('season-continue');
    assert.equal(game.formAtStart,seed);
    assert.equal(track.aiCareerYear,state.stage==='race'?null:1);
    if(state.stage==='qualify')assert.equal(readSeason(save).aiFormSeed,seed);
  }
}finally{
  Math.random=originalRandom;
}
const yearEleven=qualify(newSeason(.65,'AT',11),[17.05,16.65],times);
save.setItem(STORAGE,JSON.stringify(yearEleven));
Object.assign(game,originalRaceMethods,{phase:'title'});
installSeason(game,seasonOptions);
game.season.begin();click('season-continue');
assert.equal(track.aiCareerYear,11);
game.returnToTitle();click('season-continue');
assert.equal(track.aiCareerYear,11);
console.log('All Season race-day form seeds, standard Quick Race rematches, zero seed, and legacy save compatibility passed');

game.returnToTitle();click('season-main');
game.setup={shortRace:true,apply(){}};
const allQuick={parkway:8,iron:12,golden:5,silver:8,black:4,...Object.fromEntries(additional.map(id=>[id,8]))};
for(const [id,fullLaps] of Object.entries(allQuick)){
  game.startRace();click('practice-'+id);
  assert.equal(player.totalLaps,Math.ceil(fullLaps/2));
  assert.equal(game.timing.seasonRecord,`quick.${id}.${player.totalLaps}`);
  assert.equal(game.raceResults.line,player.totalLaps*track.totalLength);
  assert.equal(game.timing.practiceScore,null);
  game.returnToTitle();
}
click('btn-track-practice');click('practice-parkway');click('guide-go');
assert.equal(player.totalLaps,practicePlans.parkway.laps);
assert.equal(game.timing.practiceScore.max,60);
game.returnToTitle();click('season-main');
console.log('Short Quick Race distances isolated from scored practice on all fourteen circuits');

let pendingPracticeSettings={realism:.42,transmission:'MT'};
game.setup.apply=()=>{realism=pendingPracticeSettings.realism;game.transmission=pendingPracticeSettings.transmission;};
click('btn-track-practice');click('practice-parkway');click('guide-go');
const firstPracticeKey=game.timing.practiceScore.recordKey;
assert.equal(firstPracticeKey,practiceRecordKey('parkway',.42,'MT'));
game.season.green();game.currentLapTime=17;game.totalRaceTime=17;
game.season.tick({lapCompleted:true});
assert.equal(save.getItem(firstPracticeKey),null);
pendingPracticeSettings={realism:.55,transmission:'AT'};
game.startRace();
assert.equal(game.timing.practiceScore.recordKey,practiceRecordKey('parkway',.55,'AT'));
assert.equal(game.timing.practiceScore.total,0);
assert.equal(save.getItem(firstPracticeKey),null);
game.returnToTitle();click('season-main');
game.setup.apply=()=>{};realism=.65;game.transmission='AT';
console.log('Practice retry uses pending realism and transmission without saving partial scores');

save.setItem(STORAGE,JSON.stringify(newSeason(.65,'AT')));
Object.assign(game,originalRaceMethods,{phase:'title'});
installSeason(game,seasonOptions);
game.season.begin();click('season-continue');
for(const [round,[id,fullLaps]] of calendar.entries()){
  assert.equal(game.player.totalLaps,2);
  assert.equal(game.timing.practiceScore,null);
  game.season.green();
  game.currentLapTime=12;game.totalRaceTime=12;game.season.tick({lapCompleted:true});
  game.currentLapTime=11;game.totalRaceTime=23;game.season.tick({lapCompleted:true});
  assert.equal(readSeason(save).qualifying.track,id);
  const grid=readSeason(save).grid;
  game.setup.shortRace=round!==0;
  game.startRace();
  const distance=round===0?fullLaps:Math.ceil(fullLaps/2);
  assert.equal(player.totalLaps,distance);
  assert.equal(game.timing.seasonRecord,`season.${id}.race.${distance}`);
  const order=[...cars.map(c=>({id:c.id,d:c.totalDistance})),{id:PLAYER,d:player.totalDistance}].sort((a,b)=>b.d-a.d).map(x=>x.id);
  assert.deepEqual(order,grid);
  player.totalDistance=distance*1000;game.totalRaceTime=150;
  game.finishRace(false);
  assert.equal(readSeason(save).results.at(-1).laps,distance);
  if(round<calendar.length-1)game.startRace();
}
assert.equal(readSeason(save).stage,'complete');
console.log('Every shortened Season distance preserves qualifying grids and records actual race laps');

// Test seasons have a separate save slot and a real AI benchmark grid.
const regularSentinel=save.getItem(STORAGE);
let test=newTestSeason(.75,'AT');
test=qualifyTestSeason(test,times,'Hard');
assert.equal(test.grid.indexOf(PLAYER)+1,TEST_POSITION);
assert.deepEqual(test.grid.filter(id=>id!==PLAYER),expected.slice(0,39));
assert.throws(()=>qualify(newTestSeason(.75,'AT'),[17,18],times));
assert.throws(()=>recordRace(test,expected,false,null,2));
test=recordRace(test,expected,false,null,1,{playerLapTimes:[38],difficulty:'Hard'});
assert.deepEqual(test.results[0].aiQualifyingTimes,times);
assert.equal(test.results[0].qualifyingLaps,undefined);
assert.deepEqual(test.results[0].playerLapTimes,[38]);
save.setItem(TEST_STORAGE,JSON.stringify(test));
assert.deepEqual(readTestSeason(save),test);
assert.equal(save.getItem(STORAGE),regularSentinel);
mem.delete(TEST_STORAGE);

Object.assign(game, originalRaceMethods, {phase:'title'});
game.setup.shortRace=true;
game.setup.apply=()=>{realism=.75;game.transmission='AT';track.aiDifficulty='Hard';};
installSeason(game,seasonOptions);
game.season.begin(true);
click('season-continue');
for(const [round,[id]] of calendar.entries()){
  const stored=readTestSeason(save);
  assert.equal(game.season.testMode,true);
  assert.equal(game.season.qualifying,false);
  assert.equal(game.season.pit,null);
  assert.equal(game.player.totalLaps,1);
  assert.equal(game.season.wearLaps,raceDistance(calendar[round][1],true),'one-lap test preserves shortened event tire-life distance');
  assert.equal(game.raceResults.line,track.totalLength);
  assert.equal(game.timing.seasonRecord,`season-test.${id}.race.1`);
  assert.equal(stored.qualifying.track,id);
  assert.equal(stored.qualifying.difficulty,'Hard');
  assert.equal(stored.qualifying.position,TEST_POSITION);
  assert.deepEqual(stored.qualifying.rivalTimes,benchmarkRivals(pack,track,'AT',round+1));
  if(round===0){
    game.returnToTitle();click('season-continue');
    assert.deepEqual(readTestSeason(save),stored);
  }
  const placed=[...cars.map(c=>({id:c.id,d:c.totalDistance})),{id:PLAYER,d:player.totalDistance}].sort((a,b)=>b.d-a.d).map(x=>x.id);
  assert.deepEqual(placed,stored.grid);
  assert.equal(placed.indexOf(PLAYER)+1,TEST_POSITION);
  player.totalDistance=track.totalLength;game.totalRaceTime=20;
  game.finishRace(false);
  const result=readTestSeason(save).results.at(-1);
  assert.equal(result.laps,1);
  assert.equal(result.grid,10);
  assert.equal(result.difficulty,'Hard');
  assert.equal(Object.keys(result.times).length,40);
  assert.deepEqual(result.aiQualifyingTimes,stored.qualifying.rivalTimes);
  assert.equal(result.qualifyingLaps,undefined);
  assert.equal(save.getItem(STORAGE),regularSentinel);
  if(round<calendar.length-1)game.startRace();
}
assert.equal(readTestSeason(save).stage,'complete');
assert.equal(readTestSeason(save).results.length,ROUNDS);
assert.equal(standings(readTestSeason(save)).find(row=>row.id===PLAYER).points,ROUNDS*40);
game.returnToTitle();click('season-main');
game.season.begin();
assert.equal(game.season.testMode,false);
assert.equal(save.getItem(STORAGE),regularSentinel);
console.log('All 21 automatic one-lap Test rounds, P10 grids, no pits, save/resume, standings and normal-save isolation passed');
