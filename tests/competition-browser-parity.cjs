// Compare the deterministic competition qualifier to a separate browser
// exercising the real Season menu, scoring and grid-placement code.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {schedule,STORAGE,newSeason}=require('../game/season.js');
const {api,makePack}=require('./race-fixture.cjs');
const {runQualifier}=require('./competition-qualifying.cjs');
const {createSkillDriver}=require('./competition-skill-driver.cjs');
const {configureRacecraft,getDrivers,makeTrack}=require('./competition-runner.cjs');
const {pace}=require('../game/settings.js');
const {racecraftPaceFor}=require('../game/ai-racecraft.js');
const runtime=path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {chromium}=require(runtime);
const root=path.resolve(__dirname,'..');
const origin='http://127.0.0.1:8879';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2'};

const options=Object.fromEntries(process.argv.slice(2).map(arg=>{
  const [name,...value]=arg.replace(/^--/,'').split('=');
  return [name,value.join('=')];
}));
const driverSeed=Number(options.seed??20261218);
const careerYear=Number(options['career-year']??1);
const skill=options.skill??'Intermediate';
const difficulty=options.difficulty??(skill==='Advanced'?'Hard':'Normal');
assert(Object.hasOwn(pace,difficulty),'Unknown difficulty');
const round=Number(options.round??schedule.findIndex(event=>event.track==='parkway')+1);
const venue=schedule[round-1]?.track;
assert(venue,'Unknown Season round');
const destination=path.resolve(root,options.out||'output/competition-tests/parkway-browser-parity');
const initialSeason={
  ...newSeason(.65,'AT',careerYear),
  aiFormSeed:driverSeed,
  results:schedule.slice(0,round-1).map(event=>({
    track:event.track,order:Array.from({length:40},(_,i)=>i),dnf:false,
  })),
};

async function main(){
  const source=fs.readFileSync(path.join(__dirname,'competition-skill-driver.cjs'),'utf8');
  const advancedSource=fs.readFileSync(path.join(__dirname,'competition-advanced-driver.cjs'),'utf8');
  fs.mkdirSync(destination,{recursive:true});
  const browser=await chromium.launch({
    channel:'chrome',headless:true,
    args:['--mute-audio','--enable-webgl','--enable-unsafe-swiftshader'],
  });
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',error=>{errors.push(error.message);console.error('PAGE ERROR',error.message);});
    page.on('console',message=>{if(message.type()==='error')console.error('CONSOLE ERROR',message.text());});
    page.on('response',response=>{if(response.status()>=400)console.error('HTTP ERROR',response.status(),response.url());});
    await page.addInitScript(({storageKey,initialSeason,difficulty})=>{
      localStorage.setItem(storageKey,JSON.stringify(initialSeason));
      localStorage.setItem('rollingstart.realism','0.65');
      localStorage.setItem('rollingstart.settings.v1',JSON.stringify({
        realism:65,difficulty,draft:100,slingshot:100,transmission:'AT',sound:0,music:0,announcer:'Off',
      }));
      // Stop only the game loop after it initializes. Drive the normal
      // game step below at the same fixed rate as the headless fixture.
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>{
        if(window.manualCapture&&fn===window.competitionGame?.loop)return 0;
        return raf(time=>{if(!window.manualCapture||fn!==window.competitionGame?.loop)fn(time);});
      };
    },{storageKey:STORAGE,initialSeason,difficulty});

    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.origin!==origin)return route.abort();
      const relative=decodeURIComponent(url.pathname).replace(/^\//,'')||'index.html';
      const file=path.resolve(root,relative);
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404});
      let body=fs.readFileSync(file);
      if(relative==='game/realism.js'){
        const code=body.toString('utf8'),anchor='const realismGame=new Jl;';
        assert.equal(code.split(anchor).length,2,'Missing live game exposure hook');
        body=code.replace(anchor,'const realismGame=window.competitionGame=new Jl;');
      }
      return route.fulfill({status:200,contentType:mime[path.extname(file).toLowerCase()]||'application/octet-stream',body});
    });

    await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.competitionGame&&!document.querySelector('#game-loading'),{},{timeout:40000});
    await page.evaluate(()=>{window.manualCapture=true;});
    // Browser-local copy of the same standalone skill controller used by
    // the test fixture. The real qualifier supplies all other race logic.
    await page.evaluate(({source,advancedSource,skill,driverSeed})=>{
      const advancedModule={exports:{}};
      Function('module','exports',advancedSource)(advancedModule,advancedModule.exports);
      const module={exports:{}};
      const resolveDriver=name=>{
        if(name==='./competition-advanced-driver.cjs')return advancedModule.exports;
        throw Error('Unexpected driver dependency '+name);
      };
      Function('module','exports','require',source)(module,module.exports,resolveDriver);
      window.makeCompetitionDriver=()=>module.exports.createSkillDriver(skill,driverSeed);
    },{source,advancedSource,skill,driverSeed});

    await page.locator('#btn-season').click();
    await page.locator('#season-continue').click();
    const qualification=await page.evaluate(async ({storageKey,round,venue})=>{
      const g=window.competitionGame,dt=1/60;
      const seasonResource=performance.getEntriesByType('resource').find(entry=>new URL(entry.name).pathname===new URL('./season.js',document.baseURI).pathname);
      if(!seasonResource)throw Error('Loaded Season module could not be located');
      const {benchmarkRivals}=await import(seasonResource.name);
      const drive=window.makeCompetitionDriver();
      const lapCrossings=[];
      const p=g.player;
      if(g.phase!=='countdown'||!g.season.qualifying||g.season.session().key!==venue||g.player.totalLaps!==2)throw Error('Season qualifier did not launch');
      g.readInput=()=>g.phase==='countdown'?{gasAmount:1,throttle:true,steerAxis:0,brakeAmount:0}:drive(p,g.track,[],dt);
      while(g.phase==='countdown')g.step(dt);
      const initial={distance:p.totalDistance,speed:p.speed,lateral:p.lateral,pace:g.track.rivalPace,tuning:g.track.tuning,lap:p.lap,
        aiFormSeed:g.track.aiFormSeed,aiCareerYear:g.track.aiCareerYear,performanceFactors:g.track.aiPerformance,
        formFactors:g.track.aiDayProfiles.map(profile=>profile.paceForm)};
      let ticks=0;
      while(g.phase==='racing'&&ticks<12000){
        const previous=p.totalDistance,time=g.totalRaceTime;
        g.step(dt);
        const line=(lapCrossings.length+1)*g.track.totalLength;
        if(previous<line&&p.totalDistance>=line)lapCrossings.push(time+dt*(line-previous)/(p.totalDistance-previous));
        ticks++;
      }
      if(g.phase!=='finished')throw Error('Visible qualifying session did not finish');
      const save=JSON.parse(localStorage.getItem(storageKey));
      if(save.stage!=='race'||save.qualifying.track!==venue||save.qualifying.laps.length!==2)throw Error('Qualifier save is invalid');
      const rivalTimes=benchmarkRivals(g.aiPack,g.track,g.transmission,round);
      return {
        initial,session:g.season.session(),ticks,save,lapCrossings,
        rivalTimes,uiPosition:g.finishPosition.textContent,uiBestLap:g.statBestLap.textContent,
      };
    },{storageKey:STORAGE,round,venue});

    await page.screenshot({path:path.join(destination,'qualification-result.png')});
    await page.evaluate(seed=>{
      document.getElementById('btn-restart').addEventListener('click',()=>{
        let state=seed>>>0;
        Math.random=()=> (state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
      },{capture:true,once:true});
    },driverSeed);
    await page.locator('#btn-restart').click();
    const grid=await page.evaluate(()=>{
      const g=window.competitionGame,dt=1/60;
      const entrants=[...g.aiPack.cars.map(car=>({id:car.id,car})),{id:39,car:g.player}];
      const order=()=>entrants.map(({id,car})=>({id,distance:car.totalDistance,lateral:car.lateral,speed:car.speed})).sort((a,b)=>b.distance-a.distance||a.id-b.id);
      if(g.phase!=='countdown'||g.season.qualifying)throw Error('Visible race did not launch from qualifier');
      const placed=order();
      g.readInput=()=>({gasAmount:1,throttle:true,steerAxis:0,brakeAmount:0});
      let ticks=0;
      while(g.phase==='countdown'&&ticks<300){g.step(dt);ticks++;}
      if(g.phase!=='racing')throw Error('Visible countdown did not complete');
      return {placed,green:order(),ticks,session:g.season.session(),rank:g.aiPack.getPlayerRank(g.player),
        aiFormSeed:g.track.aiFormSeed,aiCareerYear:g.track.aiCareerYear,performanceFactors:g.track.aiPerformance,
        formFactors:g.track.aiDayProfiles.map(profile=>profile.paceForm)};
    });
    let liveRace;
    if(options['race-seconds']){
      liveRace=await page.evaluate(seconds=>{
        const g=window.competitionGame,dt=1/60,drive=window.makeCompetitionDriver();
        if(!g.track.aiRacecraft)throw Error('Visible Season race has no integrated AI');
        g.readInput=()=>drive(g.player,g.track,g.aiPack.cars,dt);
        const flying=new Set(),wreckEvents=[],wreckIncidents=[];
        let lateGateViolations=0,lateActiveTicks=0,pitStops=0;
        const raceLaps=g.player.totalLaps;
        for(let tick=0;tick<Math.round(seconds/dt)&&['racing','countdown','pit'].includes(g.phase);tick++){
          if(g.phase==='pit'){
            document.getElementById('pit-tires').click();
            pitStops++;
          }
          g.step(dt);
          if(g.phase!=='racing'&&g.phase!=='finished'){
            flying.clear();
            continue;
          }
          for(const car of [...g.aiPack.cars,g.player]){
            const id=car===g.player?39:car.id;
            if(car.crash.flying&&!flying.has(id)){
              const event={id,time:g.totalRaceTime,distance:car.totalDistance,lateral:car.lateral,speed:car.speed,
                cause:car.aiWreckCause??null,contactAggression:car.aiWreckAggression??0};
              const nearby=wreckEvents.slice().reverse().find(previous=>{
                const seconds=event.time-previous.time;
                const gap=Math.abs((event.distance-previous.distance)%g.track.totalLength);
                const separation=Math.min(gap,g.track.totalLength-gap);
                return seconds<=1&&separation<=12+seconds*Math.max(event.speed,previous.speed)&&Math.abs(event.lateral-previous.lateral)<10;
              });
              event.incident=nearby?.incident??wreckIncidents.length+1;
              if(!nearby)wreckIncidents.push({id:event.incident,time:event.time,carIds:[]});
              wreckIncidents[event.incident-1].carIds.push(id);
              wreckEvents.push(event);
            }
            if(car.crash.flying)flying.add(id);
            else flying.delete(id);
            if(id!==39&&car.aiLateAggression>0&&!car.crash.flying){
              lateActiveTicks++;
              if(car.aiLateProgress<.8||!Number.isInteger(car.aiLatePosition)||car.aiLatePosition>20)lateGateViolations++;
            }
          }
        }
        const cars=g.aiPack.cars.map(car=>({id:car.id,intent:car.aiIntent,plans:car.aiPlanCount,
          speed:car.speed,lateral:car.lateral,trait:g.track.aiProfiles?.[car.id]?.number}));
        return {time:g.totalRaceTime,cars,playerRank:g.aiPack.getPlayerRank(g.player),raceLaps,phase:g.phase,
          wreckEvents,wreckIncidents,lateGateViolations,lateActiveTicks,pitStops};
      },Number(options['race-seconds']));
      assert(liveRace.cars.every(car=>car.plans>0&&Number.isFinite(car.speed)&&Number.isFinite(car.lateral)));
      assert(new Set(liveRace.cars.map(car=>car.intent)).size>1);
      assert.equal(liveRace.lateGateViolations,0);
    }

    if(options['verify-next-race']){
      assert(liveRace,'A live race duration is required');
      assert(['runout','finished'].includes(liveRace.phase),'Live race did not reach the results');
      liveRace.phaseBeforeResults=liveRace.phase;
      liveRace.completion=await page.evaluate(({storageKey,round,venue})=>{
        const g=window.competitionGame;
        for(let tick=0;tick<1200&&g.phase==='runout';tick++)g.step(1/60);
        if(g.phase!=='finished')throw Error('Race runout did not advance to the results');
        const save=JSON.parse(localStorage.getItem(storageKey));
        const result=save.results.at(-1);
        if(save.results.length!==round||result.track!==venue||save.stage!=='qualify'||save.grid!==null||save.qualifying!==null||result.order.length!==40)throw Error('Race result was not persisted');
        return {phase:g.phase,finishPosition:g.finishPosition.textContent,save,nextLabel:document.getElementById('next-round').textContent};
      },{storageKey:STORAGE,round,venue});
      liveRace.phase=liveRace.completion.phase;
      await page.screenshot({path:path.join(destination,'race-result.png')});
      await page.locator('#btn-restart').click();
      liveRace.nextQualifier=await page.evaluate(()=>{
        const g=window.competitionGame;
        return {phase:g.phase,qualifying:g.season.qualifying,session:g.season.session(),totalLaps:g.player.totalLaps};
      });
      assert.equal(liveRace.nextQualifier.phase,'countdown');
      assert.equal(liveRace.nextQualifier.qualifying,true);
      assert.equal(liveRace.nextQualifier.session.round,round+1);
      assert.equal(liveRace.nextQualifier.session.key,schedule[round].track);
      assert.equal(liveRace.nextQualifier.totalLaps,2);
    }

    assert.equal(qualification.initial.distance,0);
    assert.equal(qualification.initial.speed,64);
    assert.equal(qualification.initial.lap,1);
    assert.equal(qualification.initial.aiFormSeed,driverSeed);
    assert.equal(qualification.save.aiFormSeed,driverSeed);
    assert.equal(grid.aiFormSeed,driverSeed);
    assert.equal(qualification.initial.aiCareerYear,careerYear);
    assert.equal(qualification.save.careerYear,careerYear);
    assert.equal(qualification.save.qualifying.performanceYear,careerYear);
    assert.equal(grid.aiCareerYear,careerYear);
    assert.deepEqual(grid.performanceFactors,qualification.initial.performanceFactors);
    assert.deepEqual(grid.formFactors,qualification.initial.formFactors);
    assert.deepEqual(grid.placed.map(row=>row.id),qualification.save.grid);
    assert.deepEqual(grid.green.map(row=>row.id),qualification.save.grid);
    assert.equal(grid.rank,qualification.save.qualifying.position);
    assert.deepEqual(errors,[]);

    api.level(.65);
    const {track}=makeTrack(venue);
    configureRacecraft(track,getDrivers(),2,'integrated',undefined,difficulty,driverSeed,careerYear);
    track.rivalPace=racecraftPaceFor(track,difficulty);track.tuning={draft:100,slingshot:100};
    assert.equal(qualification.initial.pace,track.rivalPace);
    const headless=runQualifier({track,pack:makePack(track),drive:createSkillDriver(skill,driverSeed),round});
    assert.deepEqual(qualification.save.qualifying.laps,headless.laps);
    assert.deepEqual(qualification.save.grid,headless.grid);
    assert.deepEqual(qualification.initial.formFactors,headless.formFactors);
    assert.deepEqual(qualification.initial.performanceFactors,headless.performanceFactors);
    const rivalMaximumDelta=Math.max(...headless.rivalTimes.map((time,i)=>Math.abs(time-qualification.rivalTimes[i])));
    assert(rivalMaximumDelta<1e-9,'AI benchmark mismatch');
    const browserInterpolatedLaps=qualification.lapCrossings.map((time,i)=>time-(i?qualification.lapCrossings[i-1]:0));
    const interpolatedMaximumDelta=Math.max(...headless.interpolatedLaps.map((time,i)=>Math.abs(time-browserInterpolatedLaps[i])));
    assert(interpolatedMaximumDelta<1e-9,'Interpolated browser lap clocks disagree with headless clocks');
    const playerPlaced=grid.placed.find(row=>row.id===39),playerGreen=grid.green.find(row=>row.id===39);
    const laneDelta=Math.abs(playerPlaced.lateral-playerGreen.lateral);
    assert(laneDelta<.05,'Player drifted out of the qualifying grid lane during countdown');
    const closestCars=grid.green.filter(row=>row.id!==39).map(row=>({
      id:row.id,longitudinalMetres:Math.abs(row.distance-playerGreen.distance),lateralMetres:Math.abs(row.lateral-playerGreen.lateral),
    })).sort((a,b)=>a.longitudinalMetres-b.longitudinalMetres).slice(0,3);
    let previousComparison;
    if(options.previous){
      const previous=JSON.parse(fs.readFileSync(path.resolve(root,options.previous),'utf8'));
      assert.equal(previous.driverSeed,driverSeed);
      assert.equal(previous.skill,skill);
      assert.equal(previous.round,round);
      assert.deepEqual(qualification.save.qualifying.laps,previous.qualification.save.qualifying.laps);
      assert.deepEqual(qualification.lapCrossings,previous.qualification.lapCrossings);
      assert.deepEqual(qualification.rivalTimes,previous.qualification.rivalTimes);
      assert.deepEqual(qualification.save.grid,previous.qualification.save.grid);
      previousComparison={match:true,source:options.previous,previousGreenLateral:previous.headlessComparison.playerGreen.lateral};
    }
    const report={
      driverSeed,skill,difficulty,round,venue,careerYear,qualification,grid,liveRace,
      headlessComparison:{
        match:true,laps:headless.laps,interpolatedLaps:headless.interpolatedLaps,rank:headless.position,
        allGridMatches:true,allRivalMaxDeltaSeconds:rivalMaximumDelta,interpolatedMaximumDeltaSeconds:interpolatedMaximumDelta,
        playerPlaced,playerGreen,closestCars,laneDelta,
      },
      previousComparison,
      source:'Isolated browser, real Season menu and production qualifier, with optional live race test.',
    };
    const resultPath=path.join(destination,'browser-parity.json');
    fs.writeFileSync(resultPath,JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify({
      resultPath,laps:qualification.save.qualifying.laps,position:qualification.save.qualifying.position,
      uiPosition:qualification.uiPosition,gridAtGreen:grid.rank,driverSeed,skill,round,venue,
    },null,2));
  }finally{
    await browser.close();
  }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
