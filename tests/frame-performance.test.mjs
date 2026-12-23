import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FrameMeter,installFrameMonitor,PERFORMANCE_STORAGE} from '../game/frame-performance.js';

function cadence(fps){
  const meter=new FrameMeter();
  let reading=null;
  for(let i=0;i<=fps*2;i++){
    const next=meter.sample(i*1000/fps,'black/racing');
    if(next)reading=next;
  }
  return reading;
}

test('30–60 FPS is healthy and sustained performance below 30 FPS is flagged',()=>{
  for(const fps of [60,45,30]){
    const reading=cadence(fps);
    assert(Math.abs(reading.fps-fps)<.001);
    assert.equal(reading.lowFps,false);
    assert.equal(reading.stutter,false);
  }
  const low=cadence(25);
  assert.equal(low.fps,25);
  assert.equal(low.lowFps,true);
  assert(low.slowFrames>0);
});

test('long frames are reported promptly and hidden tabs do not produce false stutters',()=>{
  const meter=new FrameMeter();
  meter.sample(0,'black/racing');
  for(let i=1;i<=12;i++)meter.sample(i*16,'black/racing');
  const hitch=meter.sample(352,'black/racing');
  assert.equal(hitch.worstFrameMs,160);
  assert.equal(hitch.stutter,true);
  assert.equal(hitch.fps,null);
  meter.sample(360,'black/racing',false);
  assert.equal(meter.sample(9360,'black/racing',true),null);
  assert.equal(meter.sample(9376,'black/racing',true),null);
  const briefHitch=meter.sample(9436,'black/racing',true);
  assert.equal(briefHitch.worstFrameMs,60);
  assert.equal(briefHitch.stutter,true);
});

test('the monitor logs actual low-FPS readings and clears the visible warning when performance recovers',()=>{
  let hidden=true,stored;
  const warning={textContent:'',classList:{add(){hidden=true;},remove(){hidden=false;}}};
  const doc={hidden:false,getElementById:()=>warning,addEventListener(){}};
  const win={setTimeout:callback=>callback(),requestIdleCallback:callback=>callback(),addEventListener(){}};
  const storage={getItem:()=>null,setItem(key,value){assert.equal(key,PERFORMANCE_STORAGE);stored=JSON.parse(value);}};
  const game={phase:'racing',track:{id:'black'},budget:{scale:.55},renderer:{getPixelRatio:()=>1,info:{render:{calls:123,triangles:456},memory:{geometries:7,textures:8}}}};
  const monitor=installFrameMonitor(game,{doc,win,storage});
  for(let time=0;time<=1000;time+=40)monitor.sample(time);
  assert.equal(hidden,false);
  assert.equal(warning.textContent,'LOW FPS · 25.0');
  assert.equal(stored[0].venue,'black');
  assert.equal(stored[0].drawCalls,123);
  assert.equal(stored[0].resolutionScale,.55);
  for(let time=1016;time<=3200;time+=16)monitor.sample(time);
  assert.equal(hidden,true);
});
