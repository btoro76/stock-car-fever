import assert from 'node:assert/strict';
import {test} from 'node:test';
import {LapTelemetry,tireWearPercent,vehicleDamagePercent} from '../game/lap-telemetry.js';

function car(speed,wear=0,damage=0){
  return {speed,raceWear:{wear},crash:{vehicleDamage:damage}};
}

test('average speed integrates both ends of each sample and weights unequal step durations',()=>{
  const telemetry=new LapTelemetry();
  telemetry.sample(1,10,car(20,.08,10));
  telemetry.sample(3,20,car(40,.26,20));
  assert.equal(telemetry.averageSpeedMps,(15+90)/4);
  assert.deepEqual(telemetry.complete(4),{
    time:4,averageSpeedMps:26.25,tireWear:26,damage:20,driftMs:0
  });
  assert.equal(telemetry.averageSpeedMps,null);
});

test('completed laps retain their end readings when vehicle condition changes or resets in the pit',()=>{
  const telemetry=new LapTelemetry(),player=car(30,.347,20);
  telemetry.sample(1,30,player);
  const first=telemetry.complete(1);
  assert(Object.isFrozen(first));
  player.raceWear.wear=0;
  player.crash.vehicleDamage=30;
  player.speed=40;
  telemetry.sample(1,40,player);
  const second=telemetry.complete(1);
  assert.deepEqual(first,{time:1,averageSpeedMps:30,tireWear:35,damage:20,driftMs:0});
  assert.deepEqual(second,{time:1,averageSpeedMps:40,tireWear:0,damage:30,driftMs:0});
  assert.deepEqual(telemetry.laps,[first,second]);
  telemetry.reset();
  assert.deepEqual(telemetry.laps,[]);
  assert.equal(first.damage,20);
});

test('a new or unsampled lap has no average speed; invalid samples leave the valid readings intact',()=>{
  const telemetry=new LapTelemetry();
  assert.equal(telemetry.averageSpeedMps,null);
  assert.deepEqual(telemetry.complete(0),{time:0,averageSpeedMps:null,tireWear:0,damage:0,driftMs:0});
  telemetry.sample(1,25,car(35,.5,40));
  const changed=car(100,1,100);
  for(const dt of [0,-1,NaN,Infinity])telemetry.sample(dt,100,changed);
  telemetry.sample(1,NaN,changed);
  telemetry.sample(1,-10,changed);
  telemetry.sample(1,100,car(Infinity,1,100));
  telemetry.sample(1,100,car(-10,1,100));
  assert.deepEqual(telemetry.complete(1),{time:1,averageSpeedMps:30,tireWear:50,damage:40,driftMs:0});
  assert.equal(telemetry.averageSpeedMps,null);
  telemetry.sample(2,0,car(0));
  assert.equal(telemetry.averageSpeedMps,0);
});

test('tire wear and damage percentages round, clamp and treat missing condition as zero',()=>{
  assert.equal(tireWearPercent(car(0,.126)),13);
  assert.equal(vehicleDamagePercent(car(0,0,42.6)),43);
  assert.equal(tireWearPercent(car(0,-.3)),0);
  assert.equal(vehicleDamagePercent(car(0,0,-1)),0);
  assert.equal(tireWearPercent(car(0,1.3)),100);
  assert.equal(vehicleDamagePercent(car(0,0,110)),100);
  assert.equal(tireWearPercent(car(0,NaN)),0);
  assert.equal(vehicleDamagePercent(car(0,0,NaN)),0);
  assert.equal(tireWearPercent({}),0);
  assert.equal(vehicleDamagePercent(null),0);
});

test('drift time uses fixed-step elapsed milliseconds and resets for the next lap',()=>{
  const telemetry=new LapTelemetry(),player=car(30,.1,0);
  player.isDrifting=true;
  for(let step=0;step<15;step++)telemetry.sample(1/60,30,player);
  player.crash.flying=true;
  telemetry.sample(.5,30,player);
  player.crash.flying=false;
  player.isDrifting=false;
  telemetry.sample(.75,30,player);
  assert.equal(telemetry.complete(1.5).driftMs,250);
  telemetry.sample(1,30,player);
  assert.equal(telemetry.complete(1).driftMs,0);
});
