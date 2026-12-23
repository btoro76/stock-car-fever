const assert=require('node:assert/strict');
const {test}=require('node:test');
const {CompetitionTelemetry}=require('./competition-telemetry.cjs');

test('phase positions and wreck counts preserve race order and distinct contact episodes',()=>{
  const field=Array.from({length:40},(_,id)=>({
    id,totalDistance:-id,lateral:0,speed:40,crash:{flying:false}
  }));
  const cars=field.slice(0,39),player=field[39];
  const telemetry=new CompetitionTelemetry({totalLength:100},4,cars,player,0);
  for(let step=1;step<=22;step++){
    for(const car of field){
      car.totalDistance+=car.id===1?21:20;
      car.crash.flying=(step===2&&(car.id===0||car.id===1))||
        (step===6&&car.id===2)||(step===17&&car.id===1);
      if(car.id===1&&car.totalDistance>=320){
        car.aiLateAggression=.5;
        car.aiLatePosition=1;
        car.aiLateProgress=car.totalDistance/400;
        car.aiContactCount=car.aiLateContactCount=1;
        car.aiWreckAggression=.5;
      }
    }
    telemetry.recordStep(cars,player,.5);
  }
  const drivers=field.map(car=>({number:car.id,name:String(car.id)}));
  const results=field.map(car=>({id:car.id,time:telemetry.crossings[car.id].at(-1)}))
    .sort((a,b)=>a.time-b.time||a.id-b.id);
  const data=telemetry.summarize(results,drivers);
  for(const checkpoint of ['halfwayPosition','latePosition']){
    assert.deepEqual(data.rows.map(row=>row[checkpoint]).sort((a,b)=>a-b),
      Array.from({length:40},(_,id)=>id+1));
  }
  const winner=data.rows[0];
  assert.equal(winner.id,1);
  assert.equal(winner.halfwayPosition,1);
  assert.equal(winner.latePosition,1);
  assert.equal(winner.firstHalfGain,1);
  assert.equal(winner.secondHalfGain,0);
  assert.equal(winner.lateWrecks,1);
  assert.equal(winner.aggressiveLateWrecks,1);
  assert.equal(winner.aiLateContacts,1);
  assert.equal(data.summary.lateAggressionIneligibleSeconds,0);
  assert.equal(data.summary.fieldWrecks,4);
  assert.equal(data.summary.wreckIncidents,3);
  assert.equal(data.summary.fieldLateWrecks,1);
  assert.equal(data.summary.fieldAggressiveLateWrecks,1);
  assert(telemetry.passes.some(pass=>pass.passer===1&&pass.passed===0));
  assert.deepEqual(telemetry.wreckIncidents.map(incident=>incident.carIds),[[0,1],[2],[1]]);
});
