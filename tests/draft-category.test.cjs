const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {api,makePack,source}=require('./race-fixture.cjs');
const {makeTrack,getDrivers,configureRacecraft}=require('./competition-runner.cjs');
const {schedule}=require('../game/season.js');
const {raceDayTraits}=require('../game/ai-driver-profiles.js');
const racecraft=require('../game/ai-racecraft.js');
const draft=require('../game/drafting.js');

const level=.75,dt=1/120,MPH=2.23694,noop=()=>{};
const categoryMap={black:1,'hot-beach':1,'hot-pines':1,'hot-glacier':1,
  'hot-stampede':.6,'hot-crown':.6,'hot-redrock':.6,
  golden:.25,silver:.25,'hot-moonshine':.25,'hot-liberty':.25,'hot-motor':.25,iron:0,parkway:0};
const near=(actual,expected,tolerance=1e-9)=>assert(Math.abs(actual-expected)<tolerance,`${actual} vs ${expected}`);

test('all 14 circuit categories multiply user draft and slingshot settings exactly once',()=>{
  assert.deepEqual(Object.keys(categoryMap).sort(),[...new Set(schedule.map(event=>event.track))].sort());
  const settings={draft:80,slingshot:140};
  for(const id of [0,39]){
    const full=draft.create(level,id,settings);
    for(const [venue,factor] of Object.entries(categoryMap)){
      const {track}=makeTrack(venue);
      assert.equal(draft.draftCategoryFactor(venue),factor);
      assert.equal(draft.draftCategoryFactor(track),factor);
      const gauge=draft.create(level,id,settings,track);
      near(gauge.draftScale,full.draftScale*factor);
      near(gauge.boostScale,full.boostScale*factor);
      near(gauge.tow,full.tow*factor);
      near(gauge.boost,full.boost*factor);
      if(factor===1)assert.deepEqual(gauge,full,'Full category is identical to the unrestricted engine');
    }
  }
});

const wearHook=source.slice(source.indexOf('const oldRaceTitle=realismGame.returnToTitle'),source.indexOf('return oldRaceTitle()};')+'return oldRaceTitle()};'.length);
function productionStart(venue,settings){
  const {track}=makeTrack(venue);configureRacecraft(track,getDrivers(),4,'integrated',undefined,'Normal',20261222,1);
  track.tuning=settings;
  const player=new api.Zc(),pack=makePack(track);
  player.resetForRollingStart(track,'AT');player.totalLaps=4;
  const game={player,track,aiPack:pack,phase:'countdown',hud:{clearHotLap:noop},returnToTitle:noop,
    season:{qualifying:false,session:()=>({mode:'Race'})}};
  vm.runInNewContext(wearHook,{realismGame:game,realism:level,slipstream:draft,raceWearProfile:api.raceWearProfile,
    RollingRacecraft:racecraft,RollingRaceDayTraits:raceDayTraits,document:{body:{classList:{remove:noop,toggle:noop}}}});
  game.season.onRaceStarted(false);
  return game;
}

test('production race start creates the same categorized benefits for the player and every AI car',()=>{
  const settings={draft:80,slingshot:140};
  for(const venue of ['hot-glacier','hot-stampede','hot-motor','parkway']){
    const game=productionStart(venue,settings),all=[game.player,...game.aiPack.cars];
    assert.equal(all.length,40);
    for(const [index,car] of all.entries()){
      const id=index===0?39:car.id;
      assert.deepEqual(car.draftRun,draft.create(level,id,settings,game.track));
    }
    game.season.qualifying=true;game.season.onRaceStarted(false);
    assert(all.every(car=>car.draftRun===undefined),'Solo qualifying has no draft gauge');
    game.season.qualifying=false;game.season.onRaceStarted(true);
    assert(all.every(car=>car.draftRun===undefined),'Drift practice has no draft gauge');
  }
});

test('categorized draft strength changes the actual player acceleration from a clean straight',()=>{
  api.level(level);
  function drive(venue,towing){
    const {player,track}=productionStart(venue,{draft:100,slingshot:100});
    const sample=track.sampleAt(100);
    track.sampleAt=()=>({...sample,bank:0,curvature:0});
    player.gear=4;player.speed=player.gearLimit*.90;player.lateral=0;
    player.raceWear=undefined;
    const leader={id:0,s:0,lateral:0,speed:player.speed,crash:{flying:false}};
    for(let i=0;i<120;i++){
      leader.s=track.wrapS(player.s+11);leader.speed=player.speed;
      draft.scan(player.draftRun,player,towing?[leader]:[],null,track.totalLength);
      player.update(dt,{gasAmount:1,brakeAmount:0,steerAxis:0},track,false,player.draftRun.strength);
    }
    return player.speed*MPH;
  }
  const venues=['parkway','hot-motor','hot-stampede','hot-glacier'];
  const gain=venues.map(venue=>drive(venue,true)-drive(venue,false));
  near(gain[0],0,.01);
  for(let i=1;i<gain.length;i++)assert(gain[i]>gain[i-1]+.1,`${venues[i]} actual wake acceleration gain ${gain[i]} must exceed ${gain[i-1]}`);
});

test('0% circuits cannot charge or accelerate from drafting, but the radiator still heats in a real wake',()=>{
  const car={id:39,s:0,lateral:0,speed:85},lead={id:0,s:11,lateral:0,speed:85};
  const gauge=draft.create(level,39,{draft:200,slingshot:200},'iron');
  for(let i=0;i<24/dt;i++){
    draft.scan(gauge,car,[lead],null,1000);
    draft.advance(gauge,car,dt,.3,0);
  }
  assert.equal(gauge.charge,0);assert.equal(gauge.remaining,0);
  assert.equal(draft.bonus(gauge,gauge.strength),0);
  assert.equal(gauge.coolingBlock,1);assert(gauge.overheated);
});
