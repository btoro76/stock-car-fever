const {test}=require('node:test');
const assert=require('node:assert/strict');
const {api}=require('./race-fixture.cjs');
const {vehicleDamagePercent}=require('../game/lap-telemetry.js');

test('vehicle damage counts only successful wreck launches and survives recovery and pit resets',()=>{
  const car=new api.Zc();
  const track=new api.Rl();
  assert.equal(vehicleDamagePercent(car),0);
  assert.equal(car.crash.launch(60,100,1),false);
  assert.equal(vehicleDamagePercent(car),0);
  assert.equal(car.crash.launch(80,25,1),true);
  assert.equal(vehicleDamagePercent(car),10);
  assert.equal(car.crash.launch(80,25,1),false);
  assert.equal(vehicleDamagePercent(car),10);
  car.crash.reset();
  assert.equal(vehicleDamagePercent(car),10);
  assert.equal(car.crash.launch(80,25,1),true);
  car.resetForRollingStart(track,'AT');
  assert.equal(vehicleDamagePercent(car),20);
  for(let i=0;i<12;i++){
    car.crash.reset();
    assert.equal(car.crash.launch(80,25,1),true);
  }
  assert.equal(vehicleDamagePercent(car),100);
});
