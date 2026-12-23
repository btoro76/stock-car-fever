// Opt-in qualitative review. Render real Season race gameplay; do not modify
// production code, the user's browser profile, or the race/AI physics.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {schedule,STORAGE,newSeason}=require('../game/season.js');
const {pace}=require('../game/settings.js');
const {racecraftPaceFor}=require('../game/ai-racecraft.js');
const {chromium}=require(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));

const root=path.resolve(__dirname,'..'),origin='http://localhost:8879';
const options=Object.fromEntries(process.argv.slice(2).map(arg=>{
  const [name,...value]=arg.replace(/^--/,'').split('=');
  return [name,value.join('=')];
}));
const difficulty=options.difficulty??'Normal',ai=options.ai??'current';
const skill=options.skill??(difficulty==='Hard'?'Advanced':difficulty==='Easy'?'Beginner':'Intermediate');
const seed=Number(options.seed??20261218),fps=Number(options.fps??15);
const round=Number(options.round??schedule.findIndex(event=>event.track==='parkway')+1);
assert(Number.isInteger(round)&&round>=1&&round<=schedule.length,'Unknown season round');
const venue=schedule[round-1].track;
assert(Object.hasOwn(pace,difficulty),'Unknown difficulty');
assert(['current','baseline'].includes(ai),'Unknown AI mode');
assert(Number.isInteger(fps)&&60%fps===0,'Capture FPS must divide the 60Hz simulation timestep');
const windows=(options.windows??'0:10,30:10').split(',').map(window=>window.split(':').map(Number));
assert(windows.every(([start,duration],index)=>start>=0&&duration>0&&(!index||start>=windows[index-1][0]+windows[index-1][1])),'Capture windows must be positive and non-overlapping');
const defaultFFmpeg=path.join(process.env.USERPROFILE,'AppData','Local','Temp','stock-car-fever-ironworks-review','rebuild-v2','video-deps','imageio_ffmpeg','binaries','ffmpeg-win-x86_64-v9.0.2.exe');
const ffmpeg=options.ffmpeg??(fs.existsSync(defaultFFmpeg)?defaultFFmpeg:'ffmpeg');
const destination=path.resolve(root,options.out??`output/competition-tests/${venue}-gameplay-review/${difficulty.toLowerCase()}${ai==='baseline'?'-baseline':''}`);
const initialSeason={...newSeason(.65,'AT'),aiFormSeed:seed,results:schedule.slice(0,round-1).map(event=>({track:event.track,
  order:Array.from({length:40},(_,i)=>i),dnf:false}))};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp',
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2'};

async function main(){
  fs.mkdirSync(destination,{recursive:true});
  const source=fs.readFileSync(path.join(__dirname,'competition-skill-driver.cjs'),'utf8');
  const advancedSource=fs.readFileSync(path.join(__dirname,'competition-advanced-driver.cjs'),'utf8');
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-webgl','--enable-unsafe-swiftshader']});
  try{
    const viewport={width:1280,height:720},page=await browser.newPage({viewport,deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',error=>{errors.push(error.message);console.error('PAGE ERROR',error.message);});
    await page.addInitScript(({storageKey,initialSeason,difficulty,seed})=>{
      let rng=seed>>>0;
      window.seedRace=()=>{rng=seed>>>0;};
      Math.random=()=> (rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296;
      localStorage.setItem(storageKey,JSON.stringify(initialSeason));
      localStorage.setItem('rollingstart.realism','0.65');
      localStorage.setItem('rollingstart.settings.v1',JSON.stringify({realism:65,difficulty,draft:100,slingshot:100,transmission:'AT',sound:0,music:0,announcer:'Off'}));
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>{
        if(window.manualCapture&&fn===window.competitionGame?.loop)return 0;
        return raf(time=>{if(!window.manualCapture||fn!==window.competitionGame?.loop)fn(time);});
      };
    },{storageKey:STORAGE,initialSeason,difficulty,seed});

    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.origin!==origin)return route.abort();
      const relative=decodeURIComponent(url.pathname).replace(/^\//,'')||'index.html',file=path.resolve(root,relative);
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404});
      let body=fs.readFileSync(file);
      if(relative==='game/realism.js'){
        let code=body.toString('utf8');
        const anchor='const realismGame=new Jl;';
        assert.equal(code.split(anchor).length,2,'Missing game exposure hook');
        if(ai==='baseline'){
          for(const initialize of ["Racecraft.enableSeasonRacecraft(game.track,profiles,'parkway');",
            'Racecraft.enableSeasonRacecraft(game.track,profiles,id);']){
            assert.equal(code.split(initialize).length,2,'Missing racecraft selector hook');
            code=code.replace(initialize,initialize+'game.track.aiRacecraft=false;');
          }
        }
        body=code.replace(anchor,'const realismGame=window.competitionGame=new Jl;');
      }
      return route.fulfill({status:200,contentType:mime[path.extname(file).toLowerCase()]||'application/octet-stream',body});
    });

    await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.competitionGame&&!document.querySelector('#game-loading'),{},{timeout:40000});
    await page.evaluate(({source,advancedSource,skill,seed})=>{
      window.manualCapture=true;
      const g=window.competitionGame;
      const advancedModule={exports:{}};
      Function('module','exports',advancedSource)(advancedModule,advancedModule.exports);
      const module={exports:{}};
      const resolveDriver=name=>{
        if(name==='./competition-advanced-driver.cjs')return advancedModule.exports;
        throw Error('Unexpected driver dependency '+name);
      };
      Function('module','exports','require',source)(module,module.exports,resolveDriver);
      window.makeCompetitionDriver=()=>module.exports.createSkillDriver(skill,seed);
      // Match the game's fixed-step physics, then advance its regular chase
      // camera and scenery at the same cadence. Let the normal loop draw HUD.
      g.cameraMode=0;
      g.budget.sample=()=>null;
      window.advanceRace=ticks=>{
        const dt=1/60;
        for(let i=0;i<ticks;i++){
          g.step(dt);
          g.updateCamera(dt);
          g.track.updateScenery(dt);
        }
      };
      window.drawRace=()=>{g.accumulator=0;g.loop(g.lastFrameTime);};
    },{source,advancedSource,skill,seed});

    await page.locator('#btn-season').click();
    await page.locator('#season-continue').click();
    const qualification=await page.evaluate(({storageKey,venue})=>{
      const g=window.competitionGame,p=g.player,dt=1/60,drive=window.makeCompetitionDriver();
      if(g.phase!=='countdown'||!g.season.qualifying||g.season.session().key!==venue||p.totalLaps!==2)throw Error('Season qualifier did not launch');
      g.readInput=()=>g.phase==='countdown'?{gasAmount:1,throttle:true,steerAxis:0,brakeAmount:0}:drive(p,g.track,[],dt);
      while(g.phase==='countdown')g.step(dt);
      const pace=g.track.rivalPace;
      for(let i=0;i<12000&&g.phase==='racing';i++)g.step(dt);
      if(g.phase!=='finished')throw Error('Qualifier did not finish');
      const save=JSON.parse(localStorage.getItem(storageKey));
      if(save.stage!=='race'||save.qualifying.track!==venue)throw Error('Invalid qualification save');
      return {grid:save.grid,laps:save.qualifying.laps,position:save.qualifying.position,pace,aiRacecraft:!!g.track.aiRacecraft};
    },{storageKey:STORAGE,venue});
    assert.equal(qualification.pace,racecraftPaceFor({aiVenue:venue,aiRacecraft:ai==='current'},difficulty));
    assert.equal(qualification.aiRacecraft,ai==='current');

    await page.evaluate(()=>document.getElementById('btn-restart').addEventListener('click',window.seedRace,{capture:true,once:true}));
    await page.locator('#btn-restart').click();
    const grid=await page.evaluate(()=>{
      const g=window.competitionGame,drive=window.makeCompetitionDriver(),dt=1/60;
      const entrants=[...g.aiPack.cars.map(car=>({id:car.id,car})),{id:39,car:g.player}];
      const order=()=>entrants.map(({id,car})=>({id,distance:car.totalDistance,lateral:car.lateral})).sort((a,b)=>b.distance-a.distance||a.id-b.id);
      if(g.phase!=='countdown'||g.season.qualifying)throw Error('Race did not launch');
      const placed=order();
      g.readInput=()=>g.phase==='countdown'?{gasAmount:1,throttle:true,steerAxis:0,brakeAmount:0}:drive(g.player,g.track,g.aiPack.cars,dt);
      let ticks=0;
      while(g.phase==='countdown'&&ticks++<300)window.advanceRace(1);
      if(g.phase!=='racing')throw Error('Race did not start');
      window.drawRace();
      return {placed,green:order(),rank:g.aiPack.getPlayerRank(g.player),session:g.season.session(),aiRacecraft:!!g.track.aiRacecraft};
    });
    assert.deepEqual(grid.placed.map(row=>row.id),qualification.grid);
    assert.deepEqual(grid.green.map(row=>row.id),qualification.grid);
    assert.equal(grid.rank,qualification.position);
    assert.equal(grid.aiRacecraft,ai==='current');
    console.log(difficulty,ai,'qualified P'+grid.rank,'race started');

    const clips=[];
    let tick=0;
    for(const [start,duration] of windows){
      const startTick=Math.round(start*60),frameCount=Math.round(duration*fps),ticksPerFrame=60/fps;
      const slug=`${String(start).padStart(3,'0')}-${start+duration}s`,frameFolder=path.join(destination,slug+'-frames');
      fs.mkdirSync(frameFolder,{recursive:true});
      const frames=[];
      for(let index=0;index<frameCount;index++){
        const frameTick=startTick+index*ticksPerFrame;
        const state=await page.evaluate(ticks=>{
          const g=window.competitionGame,p=g.player;
          window.advanceRace(ticks);
          if(g.phase!=='racing')throw Error('Capture reached race phase '+g.phase);
          window.drawRace();
          const nearby=g.aiPack.cars.filter(car=>Math.abs(car.totalDistance-p.totalDistance)<45).map(car=>({
            id:car.id,gap:car.totalDistance-p.totalDistance,lateral:car.lateral,speed:car.speed,intent:car.aiIntent,
            target:car.aiTarget,completedPasses:car.aiCompletedPasses,lateAggression:car.aiLateAggression,
          }));
          return {time:g.totalRaceTime,lap:p.lap,rank:g.aiPack.getPlayerRank(p),distance:p.totalDistance,speed:p.speed,lateral:p.lateral,nearby};
        },frameTick-tick);
        tick=frameTick;
        frames.push(state);
        const file=path.join(frameFolder,`frame-${String(index).padStart(4,'0')}.jpg`);
        await page.screenshot({path:file,type:'jpeg',quality:86});
        if(index===0||index%Math.round(fps*2)===0)console.log(difficulty,ai,'clip',slug,'frame',index,'P'+state.rank,'time',state.time.toFixed(2));
      }
      const filename=slug+'.mp4',movie=path.join(destination,filename);
      const encoding=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',path.join(frameFolder,'frame-%04d.jpg'),
        '-frames:v',String(frameCount),'-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',movie],{encoding:'utf8'});
      if(encoding.error||encoding.status!==0)throw Error('FFmpeg encoding failed: '+(encoding.error??encoding.stderr));
      clips.push({filename,start,duration,fps,frames});
      console.log('Video:',movie);
    }
    assert.deepEqual(errors,[]);
    const report={round,venue,difficulty,skill,ai,seed,qualification,grid,viewport,simulationHz:60,clips};
    fs.writeFileSync(path.join(destination,'capture.json'),JSON.stringify(report,null,2)+'\n');
  }finally{
    await browser.close();
  }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
