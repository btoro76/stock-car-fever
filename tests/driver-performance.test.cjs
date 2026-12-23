const {test}=require('node:test');
const assert=require('node:assert/strict');
const {performanceVenues,trackPerformance}=require('../game/ai-track-performance.js');
const {careerPerformance}=require('../game/ai-career-performance.js');
const {CAREER_YEARS,driverPerformance,setCareerYear,racecraftPaceFor}=require('../game/ai-racecraft.js');
const {schedule,benchmarkRivals,newSeason,qualify,readSeason}=require('../game/season.js');
const {api,makePack}=require('./race-fixture.cjs');
const {getDrivers,makeTrack,configureRacecraft}=require('./competition-runner.cjs');

const drivers=getDrivers();
const aiNumbers=drivers.slice(0,39).map(driver=>String(driver.number)).sort();
const sumHundredths=values=>values.reduce((sum,value)=>sum+Math.round(value*100),0);

test('all 39 AI drivers have individually authored, balanced venue and career ratings',()=>{
  assert.deepEqual(performanceVenues,[...new Set(schedule.map(event=>event.track))]);
  assert.deepEqual(Object.keys(trackPerformance).sort(),aiNumbers);
  assert.deepEqual(Object.keys(careerPerformance).sort(),aiNumbers);
  const trackRows=Object.values(trackPerformance),careerRows=Object.values(careerPerformance);
  assert(trackRows.every(row=>row.length===14&&row.every(value=>value>=.90&&value<=1.10)));
  assert(careerRows.every(row=>row.length===CAREER_YEARS&&row.every(value=>value>=.90&&value<=1.10)));
  assert.equal(new Set(trackRows.map(String)).size,39);
  assert.equal(new Set(careerRows.map(String)).size,39);
  assert(careerRows.filter(row=>row.every(value=>value>=1)).length>=3);
  assert(careerRows.some(row=>row.filter(value=>value>1).length===1));
  for(const [column,venue] of performanceVenues.entries()){
    assert.equal(sumHundredths(trackRows.map(row=>row[column]))+100,4000,venue);
    for(let year=1;year<=CAREER_YEARS;year++){
      assert.deepEqual(driverPerformance(41,venue,year),{trackMultiplier:1,seasonMultiplier:1,racePerformance:1});
      for(const number of aiNumbers){
        const result=driverPerformance(number,venue,year);
        assert.equal(result.trackMultiplier,trackPerformance[number][column]);
        assert.equal(result.seasonMultiplier,careerPerformance[number][year-1]);
        assert.equal(result.racePerformance,result.trackMultiplier*result.seasonMultiplier);
      }
    }
  }
  for(let year=0;year<CAREER_YEARS;year++)assert.equal(sumHundredths(careerRows.map(row=>row[year]))+100,4000);
});

test('ratings follow permanent car numbers and are resolved once for the selected year and venue',()=>{
  for(const venue of performanceVenues){
    const {track,laps}=makeTrack(venue);
    configureRacecraft(track,drivers,laps,'integrated',undefined,'Normal',123,1);
    const yearOne=track.aiPerformance;
    assert.deepEqual(yearOne,drivers.map(driver=>driverPerformance(driver.number,venue,1).racePerformance));
    setCareerYear(track,20);
    assert.deepEqual(track.aiPerformance,drivers.map(driver=>driverPerformance(driver.number,venue,20).racePerformance));
    assert.notDeepEqual(track.aiPerformance,yearOne);
    setCareerYear(track,null);
    assert(track.aiPerformance.every(value=>value===1));
    setCareerYear(track,1);
    assert.deepEqual(track.aiPerformance,yearOne);
  }
});

test('the production solo qualifier uses career and venue performance, while legacy grids can keep neutral pace',()=>{
  api.level(.65);
  const {track,laps}=makeTrack('black');
  configureRacecraft(track,drivers,laps,'integrated',undefined,'Normal',123,1);
  track.rivalPace=racecraftPaceFor(track,'Normal');
  const pack=makePack(track);
  const yearOne=benchmarkRivals(pack,track,'AT',1);
  // Compare the same car with a neutral rating under the shared superspeedway
  // ceiling. A legacy car that already reaches its physical top speed cannot
  // be made faster merely by applying a career multiplier.
  track.aiPerformance=track.aiPerformance.map(()=>1);
  const neutral=benchmarkRivals(pack,track,'AT',1);
  const wade=drivers.find(driver=>driver.number===1).id;
  assert(yearOne[wade]<neutral[wade]);
  const slower=drivers.filter(driver=>driverPerformance(driver.number,'black',1).racePerformance<.94);
  assert(slower.every(driver=>yearOne[driver.id]>=neutral[driver.id]-1e-7));
  assert(slower.some(driver=>yearOne[driver.id]>neutral[driver.id]));
  setCareerYear(track,null);
  const legacy=benchmarkRivals(pack,track,'AT',1);
  track.aiPerformance=track.aiPerformance.map(()=>1.1);
  assert.deepEqual(benchmarkRivals(pack,track,'AT',1),legacy);
  setCareerYear(track,20);
  assert.notDeepEqual(benchmarkRivals(pack,track,'AT',1),yearOne);
});

test('years persist with a new qualifying grid and old saves without a year remain readable',()=>{
  const state=newSeason(.65,'AT',11),times=Array.from({length:39},(_,i)=>39+i/10);
  const race=qualify(state,[39,40],times);
  assert.equal(race.careerYear,11);
  assert.equal(race.qualifying.performanceYear,11);
  const read=value=>readSeason({getItem:()=>JSON.stringify(value)});
  assert.deepEqual(read(race),race);
  assert.equal(read({...race,careerYear:12}),null);
  assert.throws(()=>newSeason(.65,'AT',21));
  const legacy={...race};delete legacy.careerYear;
  legacy.qualifying={...legacy.qualifying};delete legacy.qualifying.performanceYear;
  assert.deepEqual(read(legacy),legacy);
});
