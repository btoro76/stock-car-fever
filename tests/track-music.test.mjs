import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {schedule} from '../game/season.js';
import {trackMusic} from '../game/assets/music/catalog.js';
import {circuitMusic, createRaceMusicLoader} from '../game/track-music.js';

const deferred = () => {
  let resolve, reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return {promise, resolve, reject};
};

test('every career circuit selects its own 120-second song asset', () => {
  const ids = new Set(schedule.map(event => event.track));
  assert.equal(ids.size, 14);
  assert.deepEqual(new Set(Object.keys(trackMusic)), ids);
  for (const id of ids) {
    const track = circuitMusic({aiVenue:id});
    assert.equal(track.file, `${id}.mp3`);
    assert.equal(track.loopStart, 0);
    assert.equal(track.loopEnd, 120);
    assert(track.title);
    assert(readFileSync(new URL(`../game/assets/music/${track.file}`, import.meta.url)).length > 0);
    assert.equal(circuitMusic({id}), track);
  }
  assert.equal(circuitMusic({ironworks:true}), trackMusic.iron);
  assert.equal(circuitMusic({}), trackMusic.parkway);
  assert.equal(circuitMusic('unknown-course'), undefined);
});

test('race starts reuse only the same venue and audio context', async () => {
  const requests = [];
  const duration = 120.001;
  const loader = createRaceMusicLoader({request: async url => {
    requests.push(url);
    return {ok:true,arrayBuffer:async () => url};
  }});
  const context = {decodeAudioData: async id => ({id,duration})};
  const first = await loader.load(context, 'black', 'fallback');
  assert.equal(first.loopStart, 0);
  assert.equal(first.loopEnd, 120);
  assert.equal(await loader.load(context, {id:'black'}, 'fallback'), first);
  const second = await loader.load(context, 'silver', 'fallback');
  assert.notEqual(second.buffer.id, first.buffer.id);
  assert.equal(requests.length, 2);
  await loader.load({...context}, 'silver', 'fallback');
  await loader.load(context, 'black', 'fallback');
  assert.equal(requests.length, 4);
});

test('a failed circuit loads the default track, without permanently caching a failure', async () => {
  let fail = true;
  const requests = [], warnings = [];
  const loader = createRaceMusicLoader({request: async url => {
    requests.push(url);
    return url.includes('black.mp3') && fail ? {ok:false,status:404} :
      {ok:true,arrayBuffer:async () => url};
  }, warn: (...args) => warnings.push(args)});
  const context = {decodeAudioData: async id => ({id,duration:id==='fallback'? 10 : 120})};
  const fallback = await loader.load(context, 'black', 'fallback');
  assert.equal(fallback.buffer.id, 'fallback');
  assert.equal(fallback.loopEnd, 10);
  assert.equal(warnings.length, 1);
  fail = false;
  const recovered = await loader.load(context, 'black', 'fallback');
  assert.equal(recovered.loopEnd, 120);
  assert.equal(requests.length, 3);
  const unmapped = await loader.load(context, 'unknown-course', 'fallback');
  assert.equal(unmapped.buffer.id, 'fallback');
  assert.equal(warnings.length, 1);
});

test('changing venues aborts an obsolete download without loading its fallback', async () => {
  const first = deferred(), requests = [];
  const loader = createRaceMusicLoader({request: (url,{signal}) => {
    requests.push(url);
    if (url.includes('black.mp3')) {
      signal.addEventListener('abort', () => first.reject(signal.reason));
      return first.promise;
    }
    return Promise.resolve({ok:true,arrayBuffer:async () => url});
  }, warn: () => assert.fail('aborted selection should not log a fallback warning')});
  const context = {decodeAudioData: async id => ({id,duration:120})};
  const obsolete = loader.load(context, 'black', 'fallback');
  const current = loader.load(context, 'silver', 'fallback');
  await assert.rejects(obsolete, {name:'AbortError'});
  assert.match((await current).buffer.id, /silver\.mp3$/);
  assert.equal(requests.length, 2);
});

test('real race audio starts only the current selection and retains looping, music level and final lap pitch', async () => {
  let source = readFileSync(new URL('../game/arcade.html', import.meta.url), 'utf8');
  const patch = readFileSync(new URL('../game/realism.js', import.meta.url), 'utf8');
  const edits = eval(patch.slice(patch.indexOf('const edits = ')+14,patch.indexOf('\n\nasync function load')).trim().replace(/;$/,''));
  for (const [before,after] of edits.filter(([before]) => before.includes('startBGM') || before.startsWith('this.finalLap=!1,'))) {
    assert.equal(source.split(before).length, 2);
    source=source.replace(before,()=>after);
  }
  assert(source.includes('this.audio.startBGM(this.track)'));
  const start=source.indexOf('startBGM(track)');
  const methods=source.slice(start,source.indexOf('toggleAnnouncer()',start));
  const pending = {black:deferred(),silver:deferred()};
  const gain = value => ({value,cancelScheduledValues(){},setTargetAtTime(level){this.value=level;},setValueAtTime(level){this.value=level;}});
  const node = value => ({gain:gain(value)});
  const AudioRace=vm.runInNewContext(`class AudioRace{${methods}};AudioRace`,{
    gl:'fallback',BM:.63,console,
    It:(_ctx,_target,value)=>node(value),
    RollingTrackMusicLoader:()=>({load:(_context,track)=>pending[track.id].promise})
  });
  const audio=new AudioRace(), sources=[];
  const ctx={currentTime:0,createBufferSource(){
    const s={playbackRate:{value:1},connect(target){this.target=target;},start(){this.started=true;},stop(){this.stopped=true;}};
    sources.push(s);
    return s;
  }};
  audio.mix={ctx,music:node(1),motor:{update(){}},bed:node(1),terraces:node(1),cheer:node(1),effects:node(1),master:node(1)};
  audio.stopVoice=()=>{};
  audio.raceId=0;
  audio.musicVolume=.5;
  audio.musicOn=true;
  audio.startBGM({id:'black'});
  audio.startBGM({id:'silver'});
  audio.startFinalLap();
  pending.black.resolve({buffer:{duration:120},loopStart:0,loopEnd:120});
  await new Promise(setImmediate);
  assert.equal(sources.length,0,'a completed old request cannot start music');
  const buffer={duration:120};
  pending.silver.resolve({buffer,loopStart:0,loopEnd:120});
  await new Promise(setImmediate);
  assert.equal(sources.length,1);
  assert.equal(audio.score.buffer,buffer);
  assert.equal(audio.score.loop,true);
  assert.equal(audio.score.loopStart,0);
  assert.equal(audio.score.loopEnd,120);
  assert.equal(audio.score.playbackRate.value,2**(1/12));
  assert.equal(audio.songLevel.gain.value,.315);
  audio.fadeFinish();
  assert.equal(audio.mix.music.gain.value,0);
  audio.stopBGM();
  assert.equal(sources[0].stopped,true);
  assert.equal(audio.score,undefined);
});
