import {test} from 'node:test';
import assert from 'node:assert/strict';
import {schedule,STORAGE,readSeason,newSeason} from '../game/season.js';
import {createPitStop,gridOffset,pitPosition,rivalOrder} from '../game/season-pit.js';
import {create as createDraft} from '../game/drafting.js';

test('season distances and segment splits',()=>{
  assert.equal(schedule.length,21);
  assert.equal(new Set(schedule.map(event=>event.track)).size,14);
  assert.deepEqual(schedule.map(event=>event.laps),[11,20,18,13,15,34,10,16,9,23,22,7,9,11,11,16,21,19,13,48,39]);
  for(const {segment,laps} of schedule)assert([0,1].includes(laps-2*segment));
  assert.equal(schedule[0].track,'black');
  assert.equal(schedule[0].segment,5);
  assert.equal(schedule[16].label,'Playoff 1 / 4');
  assert.equal(schedule[19].segment,24);
  assert.equal(schedule[20].track,'parkway');
  assert.equal(schedule[20].segment,19);
});

test('old five-round saves and mismatched grids cannot replace a new season',()=>{
  assert.notEqual(STORAGE,'rollingstart.season.v1');
  const read=s=>readSeason({getItem:()=>JSON.stringify(s)});
  const s=newSeason(.5,'AT');
  assert.deepEqual(read(s),s);
  assert.equal(read({...s,version:1}),null);
  const grid=Array.from({length:40},(_,i)=>i);
  const armed={...s,stage:'race',grid,qualifying:{track:'black',position:40,laps:[38,39]}};
  assert.deepEqual(read(armed),armed);
  assert.equal(read({...armed,qualifying:{...armed.qualifying,track:'parkway'}}),null);
});

test('a pit costs two positions per ten tire wear percentage points, capped at the back',()=>{
  assert.equal(pitPosition(5,29),9);
  assert.equal(pitPosition(1,0),1);
  assert.equal(pitPosition(2,84),18);
  assert.equal(pitPosition(39,96),40);
  assert.equal(pitPosition(40,97),40);
  for(let rank=1;rank<=40;rank++){
    for(let wear=0;wear<=100;wear++)
      assert.equal(pitPosition(rank,wear)-rank,Math.min(2*Math.floor(wear/10),40-rank));
  }
});

test('restart rows preserve all drivers and the promised slot',()=>{
  const cars=Array.from({length:39},(_,id)=>({id,totalDistance:100-id,raceWear:{wear:.23}}));
  const order=rivalOrder(cars);
  assert(order.some(c=>c.pit)&&order.some(c=>!c.pit));
  assert(order.every(c=>c.loss===4));
  assert.equal(new Set(order.map(({car})=>car.id)).size,39);
  for(let i=1;i<40;i++){
    assert(gridOffset(i)>gridOffset(i-1));
    if(i>=2)assert(Math.abs(gridOffset(i)-gridOffset(i-2)-9.8)<1e-9);
  }
});

test('pit replacement clears only tires, keeps vehicle damage and restarts in the quoted slot',()=>{
  for(const takeTires of [false,true]){
    const crash=damage=>({vehicleDamage:damage,reset(){this.vehicleDamage=0}});
    const hotDraft=()=>Object.assign(createDraft(.65),{temperatureF:260,overheated:true});
    const player={lap:6,speed:74,topSpeedMph:190,raceWear:{wear:.55,tireFailed:true},crash:crash(30),
      draftRun:hotDraft(),resetForRollingStart(){this.crash.reset();this.raceWear=null},syncTransform(){}};
    const cars=Array.from({length:39},(_,id)=>({id,totalDistance:100-id,raceWear:{wear:.65,tireFailed:true},crash:crash(40),draftRun:hotDraft()}));
    const pack={cars,getPlayerRank:()=>4,syncCarVisual(){},lateralSpeed:new Float64Array(39),tow:new Float64Array(39),
      contactTimer:new Float64Array(39),slowing:new Array(39)};
    let pitCall,choose;
    const game={player,aiPack:pack,track:{totalLength:1000,wrapS:s=>s%1000},menus:{pitCall:{show(details,callback){pitCall=details;choose=callback}}},
      timing:{},hud:{showCallout(){},setVisible(){}},haptics:{stop(){}},particles:{reset(){}},
      raceResults:{start(){}},syncPlayerVisual(){}};
    const pit=createPitStop(game,{segment:5,laps:11},'Blackwater',String);
    pit.atLine();pit.update(1.7);
    assert.equal(pitCall.wear,55);
    assert.equal(pitCall.pit,14);
    const cautionTemp=player.draftRun.temperatureF;
    assert(cautionTemp<260&&cautionTemp>240);
    pit.update(60);assert.equal(player.draftRun.temperatureF,cautionTemp,'Waiting in the pit choice does not cool the engine');
    choose(takeTires);
    assert.equal(player.raceWear.wear,takeTires?0:.55);
    assert.equal(player.raceWear.tireFailed,!takeTires);
    assert.equal(player.crash.vehicleDamage,30);
    assert(cars.every(car=>car.raceWear.wear===0&&!car.raceWear.tireFailed&&car.crash.vehicleDamage===40));
    assert.equal(player.draftRun.temperatureF,takeTires?200:cautionTemp);
    assert.equal(player.draftRun.overheated,!takeTires);
    assert(cars.every(car=>car.draftRun.temperatureF===200&&!car.draftRun.overheated));
    const order=[player,...cars].sort((a,b)=>b.totalDistance-a.totalDistance);
    assert.equal(order.indexOf(player)+1,takeTires?14:4);
  }
});
