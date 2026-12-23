import test from 'node:test';
import assert from 'node:assert/strict';
import {schedule} from '../game/season.js';
import {practicePlans,practiceLapScore,practiceRecordKey,newPracticeScore,addPracticeLap,finishPracticeScore} from '../game/practice-score.js';

test('all 14 venues have a qualifying target and three to six scored laps',()=>{
  assert.deepEqual(Object.keys(practicePlans).sort(),[...new Set(schedule.map(round=>round.track))].sort());
  for(const {target,laps} of Object.values(practicePlans)){
    assert(target>0);
    assert(laps>=3&&laps<=6);
    assert.equal(practiceLapScore(target,target),10);
    assert.equal(practiceLapScore(target-.01,target),10);
    assert.equal(practiceLapScore(target+.01,target),9);
  }
  assert.equal(practiceLapScore(39.48,39.48),10);
  assert.equal(practiceLapScore(17.669999,17.66),10);
  assert.equal(practiceLapScore(17.67,17.66),9);
  assert.equal(practiceLapScore(50.01,50),9);
  assert.equal(practiceLapScore(51,50),9);
  assert.equal(practiceLapScore(51.01,50),8);
  assert.equal(practiceLapScore(58,50),2);
  assert.equal(practiceLapScore(58.01,50),1);
  assert.equal(practiceLapScore(100,50),1);
  assert.equal(practiceLapScore(NaN,50),1);
});

test('a completed session saves a record, a partial session does not, and records are isolated by venue and driving settings',()=>{
  const memory=new Map(),storage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)};
  const start=(track='parkway',realism=.65,transmission='AT')=>newPracticeScore(storage,track,realism,transmission);
  const session=start();
  assert.equal(session.max,60);
  assert.equal(session.best,null);
  addPracticeLap(session,session.target);
  finishPracticeScore(storage,session);
  assert.equal(session.completed,false);
  assert.equal(memory.size,0);
  for(let i=1;i<session.laps;i++)addPracticeLap(session,session.target*1.016);
  finishPracticeScore(storage,session);
  assert.equal(session.total,55);
  assert.equal(session.best,55);
  assert.equal(session.newBest,true);
  assert.equal(session.completed,true);
  assert.equal(storage.getItem(practiceRecordKey('parkway',.65,'AT')),'55');
  assert.equal(addPracticeLap(session,session.target),undefined);
  assert.equal(session.total,55);
  assert.equal(start().best,55);
  for(const score of [start('iron'),start('parkway',.6),start('parkway',.65,'MT')])assert.equal(score.best,null);

  const slower=start();
  for(let i=0;i<slower.laps;i++)addPracticeLap(slower,25);
  finishPracticeScore(storage,slower);
  assert.equal(slower.best,55);
  assert.equal(slower.newBest,false);
  assert.equal(storage.getItem(session.recordKey),'55');
  const faster=start();
  for(let i=0;i<faster.laps;i++)addPracticeLap(faster,faster.target-.1);
  finishPracticeScore(storage,faster);
  assert.equal(storage.getItem(session.recordKey),'60');
  assert.equal(faster.newBest,true);
  storage.setItem(session.recordKey,'101');
  assert.equal(start().best,null);
});

test('recalibrated practice targets preserve old records and isolate new session scores',()=>{
  const oldKey='rollingstart.practice-score.v2.black.65.AT';
  const oldestKey='rollingstart.practice-score.v1.black.65.AT';
  const memory=new Map([[oldKey,'20'],[oldestKey,'25']]);
  const storage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)};
  const score=newPracticeScore(storage,'black',.65,'AT');
  assert.equal(score.target,37.57);
  assert.equal(score.best,null);
  assert.equal(score.scores.length,0);
  for(let i=0;i<score.laps;i++)addPracticeLap(score,score.target);
  finishPracticeScore(storage,score);
  assert.equal(memory.get(oldKey),'20');
  assert.equal(memory.get(oldestKey),'25');
  assert.equal(memory.get(score.recordKey),'30');
  assert.equal(newPracticeScore(storage,'black',.65,'AT').best,30);
  const oldParkway='rollingstart.practice-score.v2.parkway.65.AT';
  memory.set(oldParkway,'55');
  const parkway=newPracticeScore(storage,'parkway',.65,'AT');
  assert.equal(parkway.target,18.19);
  assert.equal(parkway.best,null);
  assert.equal(memory.get(oldParkway),'55');
  const moonshineKey='rollingstart.practice-score.v3.hot-moonshine.65.AT';
  memory.set(moonshineKey,'30');
  const moonshine=newPracticeScore(storage,'hot-moonshine',.65,'AT');
  assert.equal(moonshine.target,48.58);
  assert.equal(moonshine.best,null);
  assert.equal(memory.get(moonshineKey),'30');
  const stampedeKey='rollingstart.practice-score.v3.hot-stampede.65.AT';
  memory.set(stampedeKey,'40');
  assert.equal(newPracticeScore(storage,'hot-stampede',.65,'AT').best,null);
  assert.equal(memory.get(stampedeKey),'40');
  for(const track of Object.keys(practicePlans))assert.equal(practiceRecordKey(track,.65,'AT'),`rollingstart.practice-score.v4.${track}.65.AT`);
  assert.equal(newPracticeScore(storage,'hot-stampede',.65,'AT').target,31.39);
});
