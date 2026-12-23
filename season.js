import {tour} from "./tour.js?v=4";
import {RaceResults} from "./race-results.js?v=3";
import {createPitStop} from "./season-pit.js?v=20";
import {setCareerYear,validCareerYear} from "./ai-racecraft.js?v=19";
import {raceDayTraits} from "./ai-driver-profiles.js?v=3";
import {practicePlans,newPracticeScore,addPracticeLap,finishPracticeScore} from "./practice-score.js?v=4";
// Season state and controller, kept separate from the upstream game bundle.
// Keep event distances independent of the shorter Quick Race and practice defaults.
export const schedule=[
  ["black",11],["silver",20],["hot-redrock",18],["golden",13],
  ["hot-stampede",15],["iron",34],["hot-moonshine",10],["hot-crown",16],
  ["hot-beach",9],["parkway",23],["hot-motor",22],["hot-glacier",7],
  ["hot-pines",9],["hot-liberty",11],["black",11],["hot-crown",16],
  ["hot-stampede",21],["golden",19],["hot-beach",13],["iron",48],
  ["parkway",39]
].map(([track,laps],i)=>({track,laps,segment:Math.floor(laps/2),
  label:i<16?"Race "+(i+1)+" / 16":i<20?"Playoff "+(i-15)+" / 4":"Championship"}));
// Five-round results and qualifying grids stay in the original save slot.
export const PLAYER=39, ROUNDS=schedule.length, STORAGE="rollingstart.season.v2";
export const TEST_STORAGE="rollingstart.season.test.v1", TEST_POSITION=10;
const seasonTrackCount=new Set(schedule.map(event=>event.track)).size;
const standardCourses={parkway:{name:"360 Parkway",laps:8},iron:{name:"Ironworks Speedway",laps:12},...tour};
function nextTrack(s){
  return schedule[s?.results.length||0]?.track??schedule.at(-1).track;
}
const ids=Array.from({length:40},(_,i)=>i);
const validOrder=order=>Array.isArray(order)&&order.length===40&&new Set(order).size===40&&order.every(id=>Number.isInteger(id)&&id>=0&&id<40);
const validFormSeed=value=>Number.isInteger(value)&&value>=0&&value<=0xffffffff;
const validResultLaps=(laps,index,testMode=false)=>testMode?laps===1:laps===undefined||laps===schedule[index]?.laps||laps===raceDistance(schedule[index]?.laps,true);
const validRivalTimes=times=>Array.isArray(times)&&times.length===39&&times.every(x=>Number.isFinite(x)&&x>0);
const newFormSeed=()=>Math.floor(Math.random()*0x100000000);
export function newSeason(realism,transmission,careerYear=1){
  if(!validCareerYear(careerYear))throw Error("Invalid career year");
  return {version:2,realism,transmission,careerYear,stage:"qualify",results:[],grid:null,qualifying:null};
}
export function newTestSeason(realism,transmission,careerYear=1){
  return {...newSeason(realism,transmission,careerYear),testMode:true};
}
function readSeasonSlot(storage,key,testMode){
  try{
    const s=JSON.parse(storage.getItem(key));
    if(!!s?.testMode!==testMode)return null;
    if(s?.careerYear!==undefined&&!validCareerYear(s.careerYear))return null;
    if(s?.qualifying?.performanceYear!==undefined&&s.qualifying.performanceYear!==(s.careerYear??1))return null;
    const validQualifying=()=>testMode?
      s.grid.indexOf(PLAYER)===TEST_POSITION-1&&s.qualifying.position===TEST_POSITION&&validRivalTimes(s.qualifying.rivalTimes):
      Array.isArray(s.qualifying.laps)&&s.qualifying.laps.length===2&&s.qualifying.laps.every(x=>Number.isFinite(x)&&x>0);
    if(s?.version===2&&Number.isFinite(s.realism)&&s.realism>=0&&s.realism<=1&&["AT","MT"].includes(s.transmission)&&Array.isArray(s.results)&&s.results.length<=ROUNDS&&s.results.every((r,i)=>r.track===schedule[i].track&&validOrder(r.order)&&typeof r.dnf==="boolean"&&validResultLaps(r.laps,i,testMode))&&
       ((s.stage==="qualify"&&s.results.length<ROUNDS)||(s.stage==="race"&&s.results.length<ROUNDS&&validOrder(s.grid)&&s.qualifying?.track===nextTrack(s)&&validQualifying())||(s.stage==="complete"&&s.results.length===ROUNDS)))return s;
  }catch{}
  return null;
}
export function readSeason(storage){return readSeasonSlot(storage,STORAGE,false)}
export function readTestSeason(storage){return readSeasonSlot(storage,TEST_STORAGE,true)}
export function qualify(s,laps,rivalTimes){
  if(s.testMode||s.stage!=="qualify"||laps.length!==2||laps.some(x=>!Number.isFinite(x)||x<=0)||!validRivalTimes(rivalTimes))throw Error("Invalid qualifying result");
  const best=Math.min(...laps);
  const grid=ids.slice().sort((a,b)=>(a===PLAYER?best:rivalTimes[a])-(b===PLAYER?best:rivalTimes[b])||a-b);
  const performanceYear=s.careerYear??1;
  return {...s,careerYear:performanceYear,stage:"race",grid,qualifying:{track:nextTrack(s),laps:[...laps],best,fastestRival:Math.min(...rivalTimes),position:grid.indexOf(PLAYER)+1,performanceYear}};
}
// The player has a fixed starting place in the one-lap test. Qualify the
// actual AI field with its earned lap times and insert the player in P10.
export function qualifyTestSeason(s,rivalTimes,difficulty){
  if(!s.testMode||s.stage!=="qualify"||!validRivalTimes(rivalTimes))throw Error("Invalid test qualifying result");
  const grid=ids.slice(0,PLAYER).sort((a,b)=>rivalTimes[a]-rivalTimes[b]||a-b);
  grid.splice(TEST_POSITION-1,0,PLAYER);
  return {...s,stage:"race",grid,qualifying:{track:nextTrack(s),position:TEST_POSITION,
    fastestRival:Math.min(...rivalTimes),rivalTimes:[...rivalTimes],performanceYear:s.careerYear??1,
    realism:s.realism,transmission:s.transmission,difficulty}};
}
export function raceDistance(laps,shortRace){return shortRace?Math.ceil(laps/2):laps}
function raceEvent(event,shortRace){
  const laps=raceDistance(event.laps,shortRace);
  return {...event,laps,segment:Math.floor(laps/2)};
}
export function recordRace(s,order,dnf=false,rows=null,laps,{playerLapTimes,difficulty}={}){
  if(s.stage!=="race"||!validOrder(order)||!validResultLaps(laps,s.results.length,!!s.testMode))throw Error("Invalid race result");
  if(dnf)order=order.filter(id=>id!==PLAYER).concat(PLAYER);
  const result={order:[...order],dnf,track:nextTrack(s),grid:s.grid.indexOf(PLAYER)+1};
  if(s.testMode)result.aiQualifyingTimes=[...s.qualifying.rivalTimes];
  else result.qualifyingLaps=[...s.qualifying.laps];
  if(Number.isFinite(s.qualifying.fastestRival))result.fastestRivalQualifyingLap=s.qualifying.fastestRival;
  if(rows)result.times=Object.fromEntries(rows.map(r=>[r.id,r.time]));
  if(Number.isInteger(laps)&&laps>0)result.laps=laps;
  if(Array.isArray(playerLapTimes)&&playerLapTimes.length&&playerLapTimes.length<=(laps??Infinity)&&
    playerLapTimes.every(time=>Number.isFinite(time)&&time>0))result.playerLapTimes=[...playerLapTimes];
  if(["Easy","Normal","Hard"].includes(difficulty))result.difficulty=difficulty;
  const results=[...s.results,result];
  const next={...s,results,stage:results.length===ROUNDS?"complete":"qualify",grid:null,qualifying:null};
  delete next.aiFormSeed;
  return next;
}
export function standings(s){
  const rows=ids.map(id=>({id,points:0,wins:0,best:41,last:41}));
  for(const race of s.results)race.order.forEach((id,index)=>{
    const row=rows[id]; const place=index+1;
    if(id===PLAYER&&race.dnf)return;
    row.points+=40-index;row.wins+=Number(index===0);row.best=Math.min(row.best,place);row.last=place;
  });
  return rows.sort((a,b)=>b.points-a.points||b.wins-a.wins||a.best-b.best||a.last-b.last||a.id-b.id);
}
// A rivalry is scored by finishing order, including old saves without times.
// Two non-finishers get no head-to-head decision. Points use the official table.
export function driverStats(results,id,rival){
  const {points,wins}=standings({results}).find(row=>row.id===id);
  const stats={starts:results.length,wins,points,top5:0,top10:0,ahead:0,behind:0};
  for(const race of results){
    const position=driver=>(driver===PLAYER&&race.dnf)||race.times?.[driver]===null
      ?Infinity:race.order.indexOf(driver)+1;
    const place=position(id),other=position(rival);
    if(place<=5)stats.top5++;
    if(place<=10)stats.top10++;
    if(place<other)stats.ahead++;
    if(place>other)stats.behind++;
  }
  return stats;
}
// The AI uses the same solo-racing pace controller as the main game.
// A flying start and two independent timed laps match the player's qualifier.
export function benchmarkRivals(pack,track,transmission,round){
  const dt=1/60;
  return pack.cars.map(source=>{
    const car={id:source.id,baseMaxSpeed:source.baseMaxSpeed,s:0,totalDistance:0,speed:64,lateral:0,targetLateral:0,laneTimer:1e6,crash:{height:0}};
    const solo=Object.create(Object.getPrototypeOf(pack));
    Object.assign(solo,{cars:[car],variation:round*.9,incidentAt:Infinity,mistake:-1,tow:new Float64Array(39),lateralSpeed:new Float64Array(39)});
    const dummy={s:0,totalDistance:0,speed:64,lateral:100,lateralVel:0,transmission};
    let best=Infinity,last=0,elapsed=0,completed=0;
    while(completed<2&&elapsed<180){
      dummy.s=car.s;dummy.totalDistance=car.totalDistance;dummy.speed=car.speed;
      solo.driveRival(dt,car,dummy,0,track,track.roadHalfWidth-2);
      const prev=car.totalDistance;
      if(solo.advance)solo.advance(car,track,dt);
      else{car.totalDistance+=car.speed*dt;car.s=track.wrapS(car.totalDistance);}
      elapsed+=dt;
      const line=(completed+1)*track.totalLength;
      if(car.totalDistance>=line){const crossing=elapsed-dt+dt*(line-prev)/(car.totalDistance-prev);best=Math.min(best,crossing-last);last=crossing;completed++;}
    }
    if(completed!==2||!Number.isFinite(best))throw Error("Unable to calculate AI qualifying lap");
    return best;
  });
}
// Apply the qualifying order to the original starting slots.
export function placeGrid(game,order){
  const entries=[...game.aiPack.cars.map(car=>({id:car.id,car})),{id:PLAYER,car:game.player}];
  const slots=entries.map(({car})=>({distance:car.totalDistance,lateral:car.lateral})).sort((a,b)=>b.distance-a.distance);
  const map=new Map(entries.map(e=>[e.id,e.car]));
  order.forEach((id,i)=>{
    const car=map.get(id),slot=slots[i];
    car.totalDistance=slot.distance;car.s=game.track.wrapS(slot.distance);car.lateral=slot.lateral;
    if(id===PLAYER){car.rollingStartLane=slot.lateral;car.lateralVel=0;car.syncTransform(game.track);}
    else{car.targetLateral=slot.lateral;game.aiPack.syncCarVisual(car,game.track,false);}
  });
  game.syncPlayerVisual();
}

export function installSeason(game,{getRealism,setRealism,format,ordinal,formatSpeed=mph=>Math.round(mph)+" MPH",selectTrack=()=>{},storage=localStorage,doc=document,hotLaps={}}){
  const courses={...standardCourses,...hotLaps};
  let saved=readSeason(storage),testMode=false,active=false,stage=null,laps=[],scored=false,menu=null,currentCourse="parkway";
  let practiceVenue="parkway",quickVenue="parkway",practiceFromSeason=false;
  const practiceLaps=()=>practicePlans[practiceVenue].laps;
  const shortRace=()=>game.setup?.shortRace===true;
  const quickLaps=id=>raceDistance(courses[id].laps,shortRace());
  const quickLapMap=()=>Object.fromEntries(Object.keys(courses).map(id=>[id,quickLaps(id)]));
  const seasonRaceEvent=()=>testMode?{...schedule[completed()],laps:1,segment:0}:raceEvent(schedule[completed()],shortRace());
  function venue(id,kind,event=null){
    const iron=id==="iron",course=courses[id];
    const custom=!!(tour[id]||hotLaps[id]);
    selectTrack(custom?id:iron);
    if(game.track.aiRacecraft){game.track.aiFormSeed=null;setCareerYear(game.track);}
    game.timing.tourVenue=custom?id:null;
    game.timing.tourMode=kind==="track"?"practice":kind;
    game.timing.seasonRecord=event?(testMode?"season-test.":"season.")+id+"."+kind+"."+event.laps:null;
    doc.body.classList.toggle("tour-practice",custom);
    doc.body.classList.toggle("iron-practice",iron&&kind==="track");
    const distance=kind==="track"?practicePlans[id].laps:kind==="race"?(event?.laps??quickLaps(id)):course.laps;
    doc.body.classList.toggle("long-race",distance>=10&&kind!=="qualify");
    game.timing.ironRace=iron&&kind==="race";
    currentCourse=id;
    $("game-canvas").setAttribute?.("aria-label",course.name+" "+({track:"track practice",qualify:"qualifying",drift:"drift practice",race:"race"}[kind]));
  }
  const origStart=game.startRace.bind(game),origFinish=game.finishRace.bind(game),origTitle=game.returnToTitle.bind(game);
  const tracker=game.raceResults=new RaceResults(game);
  const $=id=>doc.getElementById(id),visible=(id,on)=>$(id).classList.toggle("hidden",!on);

  const ui=game.menus;
  ui.courses(courses,hotLaps,practicePlans);
  game.timing.practiceScore=null;ui.practiceScore?.(null);
  const name=id=>"#"+game.field[id].number+" "+game.field[id].name;
  const persist=()=>{try{storage.setItem(testMode?TEST_STORAGE:STORAGE,JSON.stringify(saved))}catch{}};
  const completed=()=>saved?.results.length||0;
  const gridPos=()=>saved.grid.indexOf(PLAYER)+1;
  const rankLabel=position=>ordinal(position).replace(/\s+place$/i,"");
  const grid=()=>saved?.stage==="race";
  const done=()=>saved?.stage==="complete";
  const makeSeason=()=>testMode?newTestSeason(getRealism(),game.transmission,saved?.careerYear??1):newSeason(getRealism(),game.transmission,saved?.careerYear??1);
  function selectSeasonMode(test){
    testMode=test;
    saved=test?readTestSeason(storage):readSeason(storage);
  }
  const titleLabel=()=>{
    const normal=testMode?readSeason(storage):saved;
    const test=testMode?saved:readTestSeason(storage);
    $("season-label").textContent=normal?.stage==="complete"?"Season Results":"Season";
    $("season-subtitle").textContent=normal&&normal.stage!=="complete"?
      schedule[normal.results.length].label+" · "+(normal.stage==="race"?"Starting "+rankLabel(normal.grid.indexOf(PLAYER)+1):courses[nextTrack(normal)].name):"";
    $("season-test-label").textContent=test?.stage==="complete"?"Test Results":"Season Test";
    $("season-test-subtitle").textContent=test?.stage==="complete"?"21 races complete":test?.results.length?
      test.results.length+" / "+ROUNDS+" races complete":"21 races · 1 lap each";
  };
  const nextLabel=()=>done()?"View Standings":testMode||grid()?"Start Race":"Start Qualifying";
  function score(){
    const rows=standings(saved),rank=rows.findIndex(r=>r.id===PLAYER);
    return {rank:rank+1,...rows[rank]}
  }
  function session(){
    const isSeason=stage==="qualify"||stage==="race";
    return {key:currentCourse,name:courses[currentCourse].name,mode:stage==="track"?"Practice":stage==="qualify"?"Qualifying":"Race",
      round:isSeason?completed()+1:0,roundLabel:isSeason?schedule[completed()]?.label:""};
  }
  function settings(){
    if(game.setup){
      game.setup.apply();
      if(saved&&(saved.realism!==getRealism()||saved.transmission!==game.transmission)){
        saved={...saved,realism:getRealism(),transmission:game.transmission};persist();
      }
      return;
    }
    if(saved){setRealism(saved.realism);$(saved.transmission==="AT"?"btn-at":"btn-mt").click();}
  }
  function setQualifying(on){
    game.season.qualifying=on;game.aiPack.group.visible=!on;
    doc.body.classList.toggle("qualifying",on);$("hud-time-label").textContent="ELAPSED";
  }

  function restoreNormal(){
    game.season.pit?.close();
    game.season.pit=null;
    tracker.clear();setQualifying(false);game.player.totalLaps=8;
    game.timing.practiceScore=null;ui.practiceScore?.(null);
    $("lap-pager").hidden=true;
    visible("season-summary",false);visible("race-results-panel",false);visible("race-result-tabs",false);
    visible("laps-band",true);visible("lap-results",true);visible("change-track",true);
    $("btn-restart").querySelector("span").textContent="Race Again";
    $("btn-finish-title").querySelector("span").textContent="Main Menu";
    $("finish-panel").classList.remove("solo-results","practice-results","season-results","finale");
    $("next-round").textContent="";$("result-caption").textContent="";
    $("stats-heading").textContent="Race stats";
    game.timing.record.classList.remove("hidden");
  }
  function pageTable(prefix,rows,value){
    const size=8,rank=rows.findIndex(r=>r.id===PLAYER);let page=Math.max(0,Math.floor(rank/size));
    const count=Math.max(1,Math.ceil(rows.length/size));
    function render(){
      const holder=$(prefix+"-rows");holder.replaceChildren();
      rows.slice(page*size,(page+1)*size).forEach((row,index)=>{
        const line=doc.createElement("button");line.className="result-row"+(row.id===PLAYER?" season-you":"");
        line.setAttribute("aria-haspopup","dialog");
        line.onclick=()=>ui.profile(row.id);
        const driver=game.field[row.id],details=prefix==="history"?[driver.car,driver.team.name]:[];
        for(const content of [String(page*size+index+1),name(row.id),...details,value(row)]){
          const item=doc.createElement("span");item.textContent=content;line.append(item);
        }
        holder.append(line);
      });
      $(prefix+"-page").textContent=(page+1)+" / "+count;
      $(prefix+"-prev").disabled=page===0;
      $(prefix+"-next").disabled=page===count-1;
    }
    $(prefix+"-prev").onclick=()=>{if(page>0){page--;render()}};
    $(prefix+"-next").onclick=()=>{if(page<count-1){page++;render()}};
    render();
  }
  function prepareLapPages(){
    const list=$("lap-results"),lapPager=$("lap-pager");
    const perPage=8,pages=Math.max(1,Math.ceil((list.childElementCount??0)/perPage));
    let page=0;
    function showLaps(index){
      page=Math.max(0,Math.min(index,pages-1));
      Array.from(list.children??[]).forEach((row,i)=>{row.hidden=Math.floor(i/perPage)!==page});
      $("lap-page").textContent=(page+1)+" / "+pages;
      $("lap-prev").disabled=!page;
      $("lap-next").disabled=page+1===pages;
    }
    $("lap-prev").onclick=()=>showLaps(page-1);
    $("lap-next").onclick=()=>showLaps(page+1);
    showLaps(0);
    lapPager.hidden=pages<=1;
    return {lapPager,pages};
  }
  function showRaceRows(rows){
    visible("race-result-tabs",true);visible("laps-band",false);
    const {lapPager,pages}=prepareLapPages();
    function switchResults(personal){
      visible("race-results-panel",!personal);visible("lap-results",personal);
      lapPager.hidden=!personal||!(pages>1);
      $("race-order").setAttribute("aria-pressed",String(!personal));
      $("race-lap-toggle").setAttribute("aria-pressed",String(personal));
    }
    $("race-order").onclick=()=>switchResults(false);
    $("race-lap-toggle").onclick=()=>switchResults(true);
    switchResults(false);
    pageTable("race-results",rows,r=>r.time===null?"DNF":format(r.time));
  }
  let selectedRound=-1;
  function showHistory(which=-1){
    selectedRound=which;
    const count=completed(),race=saved?.results[which];
    $("rounds").replaceChildren();
    $("history-empty").hidden=!!count;
    $("history-start").hidden=!!count;
    $("history-start").querySelector("span").textContent=nextLabel();
    $("season-history-back").querySelector("span").lastChild.textContent=testMode?"Season Test":"Season Menu";
    $("history-table").hidden=!count;
    $("history-page").parentElement.hidden=!count;
    if(!count){
      ui.banner("mode-heading",testMode?"Test Standings":"Standings");
      ui.focus("history-start");return
    }
    // Keep the closest three races accessible without a 22-button row.
    const first=Math.max(0,Math.min(count-3,which<0?count-3:which-1));
    function tab(text,j,step=false){
      const b=doc.createElement("button");b.textContent=text;
      if(step)b.disabled=j<0||j>=count;
      else{b.setAttribute("aria-pressed",String(j===which));b.id="round-"+(j+1)}
      b.onclick=()=>showHistory(j);$("rounds").append(b);
    }
    tab("Standings",-1);
    if(count>3)tab("Prev",first-1,true);
    for(let j=first;j<Math.min(first+3,count);j++)tab("Race "+(j+1),j);
    if(count>3)tab("Next",first+3,true);
    $("history-table").classList.toggle("positions-only",!!race&&!race.times);
    if(race){
      const key=race.track||"parkway";
      ui.banner("mode-heading","Past Race",{course:key,context:courses[key].name});
      $("history-heading").textContent="Finish time";
      pageTable("history",race.order.map(id=>({id,time:race.times?.[id]})),r=>r.time===undefined?"—":r.time===null?"DNF":format(r.time));
    }else{
      ui.banner("mode-heading",testMode?"Test Standings":"Standings");
      $("history-heading").textContent="Points";
      pageTable("history",standings(saved),r=>r.points);
    }
    ui.focus("round-"+(which+1))
  }
  function showMenu(view="home",focus=true){
    menu=view;active=view!=="quick";
    visible("title-screen",false);visible("season-screen",true);
    for(const [id,kind] of Object.entries({"season-home":"home","season-history":"history","course-guide":"guide","season-confirm":"confirm"}))visible(id,view===kind);
    const picking=view==="tracks"||view==="quick";
    visible("practice-tracks",picking);
    $("season-panel").dataset.view=view;
    if(picking){
      const quick=view==="quick";
      ui.banner("mode-heading",quick?"Quick Race":"Track Practice");
      ui.courseDistances?.(view,quickLapMap());
      $("btn-practice").hidden=quick;
      $("practice-back").querySelector("span").lastChild.textContent=quick||!practiceFromSeason?"Main Menu":testMode?"Season Test":"Season Menu";
      ui.focus("practice-"+(quick?quickVenue:practiceVenue));return
    }
    if(view==="guide"){
      ui.overview(practiceVenue,{...courses[practiceVenue],...practicePlans[practiceVenue]});ui.focus("guide-go");return
    }
    if(view==="history"){showHistory();return}
    const count=completed(),key=nextTrack(saved),event=count<ROUNDS?seasonRaceEvent():null;
    const race=courses[key],standing=count?score():null;
    const title=done()?(standing.rank===1?"Season Champion":rankLabel(standing.rank)+" overall"):race.name;
    const tag=done()?"":event.label+" · "+event.laps+(event.laps===1?" lap":" laps");
    if(view==="confirm"){
      ui.banner("mode-heading",testMode?(done()?"New Test":"Restart Test"):(done()?"New Season":"Restart Season"),{hero:true,course:key,name:title,tag});
      $("loss").textContent=done()?"This replaces the final standings and all results.":grid()?"This clears the saved grid"+(count?" and all completed races.":"."):"This clears all completed races.";
      $("season-keep").textContent=done()?"Keep Results":testMode?"Keep Test":"Keep Season";
      $("season-clear").textContent=testMode?(done()?"New Test":"Restart Test"):(done()?"New Season":"Restart Season");
      ui.focus("season-keep");return
    }
    const year=saved?.careerYear??1,results=saved?.results??[];
    const rounds=schedule.map((round,index)=>{
      const result=results[index];
      const finish=result?result.order.indexOf(PLAYER)+1:null;
      return {name:courses[round.track].name,laps:testMode?1:result?(result.laps??round.laps):raceDistance(round.laps,shortRace()),finish,dnf:!!result?.dnf,
        track:round.track,grid:result?.grid??(index===count?(testMode?TEST_POSITION:grid()?gridPos():null):null),
        points:result?(result.dnf?0:41-finish):null};
    });
    const finishes=rounds.filter(r=>r.finish!==null&&!r.dnf),top5=finishes.filter(r=>r.finish<=5).length,top10=finishes.filter(r=>r.finish<=10).length;
    let streak=0;
    for(let index=count-1;index>=0&&!rounds[index].dnf&&rounds[index].finish<=10;index--)streak++;
    const next=done()?null:{...event,name:race.name,
      phase:count<16?"Regular season":count<20?"Playoff":"Championship finale",
      status:testMode?"Starting "+rankLabel(TEST_POSITION):grid()?"Starting "+rankLabel(gridPos()):"Qualifying next"};
    ui.banner("mode-heading",testMode?"Season Test":"Your Season",{name:testMode?"1 lap per race":"Year "+year,context:testMode?"AI qualifying · P10 start":"Championship season"});
    ui.seasonOverview?.({rounds,completed:count,standing,average:finishes.length?finishes.reduce((sum,r)=>sum+r.finish,0)/finishes.length:null,top5,top10,next,streak,finalTitle:title,testMode});
    $("season-menu-status").textContent=done()?"Season complete":saved?tag:ROUNDS+" RACES · "+seasonTrackCount+" TRACKS"+(testMode?" · 1 LAP EACH":"");
    $("season-continue").querySelector("span").textContent=done()?"View Standings":"Continue";
    $("season-view").hidden=done();
    $("season-track").hidden=done();
    $("season-restart").hidden=!(count||grid());
    $("season-restart").textContent=testMode?(done()?"New Test":"Restart Test"):(done()?"New Season":"Restart Season");
    $("season-home").classList.toggle("complete",!!done());
    if(focus)ui.focus("season-continue");
  }
  function closeMenu(){menu=null;visible("season-screen",false)}
  function mainMenu(){closeMenu();active=false;stage=null;selectSeasonMode(false);visible("title-screen",true);titleLabel();ui.focus("btn-start")}
  function launch(kind){
    if(kind==="continue"){
      if(!saved){saved=makeSeason();persist();}
      if(saved.stage==="complete")return;
      settings();stage=testMode?"race":saved.stage;
    }else{if(kind!=="track")settings();stage=kind;}
    const id=stage==="track"?practiceVenue:nextTrack(saved);
    const event=stage==="track"?null:stage==="race"?seasonRaceEvent():schedule[completed()];
    venue(id,stage,event);
    if(testMode&&stage==="race"){
      // Automatic qualifying runs on the selected circuit using the same
      // realism, gearbox, difficulty and race-day form as the following race.
      game.setup?.apply();
      const difficulty=game.track.aiDifficulty;
      const q=saved.qualifying;
      if(saved.stage==="race"&&(q.realism!==getRealism()||q.transmission!==game.transmission||q.difficulty!==difficulty)){
        saved={...saved,stage:"qualify",grid:null,qualifying:null};persist();
      }
      if(!validFormSeed(saved.aiFormSeed)){saved={...saved,aiFormSeed:newFormSeed()};persist();}
      if(game.track.aiRacecraft){
        game.track.aiFormSeed=saved.aiFormSeed;
        setCareerYear(game.track,saved.careerYear??1);
        game.track.aiRaceLaps=event.laps;
        if(game.track.aiProfiles)game.track.aiDayProfiles=raceDayTraits(game.track.aiProfiles,saved.aiFormSeed);
      }
      if(saved.stage==="qualify"){
        saved=qualifyTestSeason(saved,benchmarkRivals(game.aiPack,game.track,game.transmission,completed()+1),difficulty);
        persist();titleLabel();
      }
    }
    if(game.track.aiRacecraft&&(stage==="qualify"||stage==="race")){
      if(stage==="qualify"&&!validFormSeed(saved.aiFormSeed)){
        saved={...saved,aiFormSeed:newFormSeed()};
        persist();
      }
      // Legacy saves with an already-set grid use neutral form to retain the
      // qualifying/race pace relationship for that event.
      game.track.aiFormSeed=validFormSeed(saved.aiFormSeed)?saved.aiFormSeed:null;
      // Keep the engine used to earn a saved qualifying grid. An older save
      // can finish its already-qualified event before the new ratings apply.
      setCareerYear(game.track,stage==="qualify"?(saved.careerYear??1):(saved.qualifying.performanceYear??null));
    }
    active=true;closeMenu();scored=false;laps=[];restoreNormal();
    setQualifying(stage==="qualify"||stage==="track");
    game.player.totalLaps=stage==="qualify"?2:stage==="track"?practiceLaps():event.laps;
    if(stage==="track"){
      game.setup?.apply();
      game.timing.seasonRecord=`practice.${id}.${game.player.totalLaps}`;
      game.timing.practiceScore=newPracticeScore(storage,id,getRealism(),game.transmission);
      ui.practiceScore?.(game.timing.practiceScore);
    }
    $("hud-time-label").textContent=stage==="track"?(courses[id].short||(practiceVenue==="iron"?"IRONWORKS":"PRACTICE")):(completed()+1)+"/"+ROUNDS+" · "+(stage==="qualify"?"QUALIFY":testMode?"TEST":"RACE");
    origStart(false);
    if(game.season.qualifying){game.player.lateral=0;game.player.syncTransform(game.track);game.aiPack.group.visible=false;}
    else{
      placeGrid(game,saved.grid);tracker.start();
      if(!testMode)game.season.pit=createPitStop(game,event,courses[id].name,formatSpeed);
    }
    game.season.onRaceStarted?.(false);
  }
  function quick(id){
    quickVenue=id;active=false;stage=null;scored=false;closeMenu();restoreNormal();venue(id,"race");
    if(game.track.aiRacecraft)game.track.aiFormSeed=newFormSeed();
    game.player.totalLaps=quickLaps(id);
    if(shortRace())game.timing.seasonRecord=`quick.${id}.${game.player.totalLaps}`;
    origStart(false);tracker.start();game.season.onRaceStarted?.(false);
  }

  function practiceMenu(fromSeason){
    practiceFromSeason=fromSeason;
    showMenu("tracks");
  }
  function exitView(){
    if(stage==="drift")return "tracks";
    return (stage==="track"?practiceFromSeason:active)?"home":"title";
  }
  function exitLabel(){
    return {tracks:"Track Practice",home:testMode?"Season Test":"Season Menu",title:"Main Menu"}[exitView()];
  }
  function back(){
    if(menu==="guide")showMenu("tracks");
    else if((menu==="tracks"&&practiceFromSeason)||menu==="history"||menu==="confirm")showMenu();
    else mainMenu();
  }
  function begin(test=false){if(game.phase==="title"){selectSeasonMode(test===true);showMenu()}}
  function finishHeading(title,round=""){
    const course=courses[currentCourse];
    ui.banner("results-heading",title,{course:currentCourse,context:round+course.name});
  }
  function showSummary(kind){
    visible("change-track",kind==="track");
    $("btn-finish-title").querySelector("span").textContent=exitLabel();
    const start=$("btn-restart").querySelector("span");
    if(kind==="qualify"||kind==="track"){
      const qual=kind==="qualify";
      $("finish-panel").classList.add("solo-results");
      finishHeading(qual?"Qualifying":"Track Practice",qual?schedule[completed()].label+"   ·   ":"");
      $("finish-panel").classList.toggle("practice-results",!qual);
      start.textContent=qual?"Start Race":"Retry";
      $("result-caption").textContent=qual?"Starting position":"Total score";
      $("stats-heading").textContent=qual?"Best of two":"Practice stats";
      prepareLapPages();
      return;
    }
    const {rank,points,wins}=score(),last=saved.results.at(-1);
    const place=last.order.indexOf(PLAYER)+1;
    $("finish-panel").classList.add("season-results");
    visible("season-summary",true);
    $("stats-heading").textContent="Championship";
    ui.stats("season-summary",[["Rank",rankLabel(rank)],["Points",points],["Wins",wins]]);
    $("result-caption").textContent=last.dnf?"0 pts":format(game.totalRaceTime)+"   /   +"+(41-place)+" pts";
    if(done()){
      $("finish-panel").classList.add("finale");
      finishHeading(testMode?(rank===1?"Test Champion":"Test Results"):(rank===1?"Season Champion":"Season Results"));
    }else{
      finishHeading("Race Results",schedule[completed()-1].label+"   ·   ");
      $("next-round").textContent="Next   /   "+courses[nextTrack(saved)].name;
    }
    start.textContent=done()?"View Standings":testMode?"Next Race":"Next Qualifying";
  }
  game.season={
    qualifying:false,pit:null,begin,exitLabel,savedGear:()=>saved?.transmission,session,back,
    driverStats:(id,rival)=>driverStats(saved?.results||[],id,rival),
    get view(){return menu},get testMode(){return testMode},
    get wearLaps(){
      const event=schedule[completed()];
      return testMode&&stage==="race"&&event?raceDistance(event.laps,shortRace()):game.player.totalLaps;
    },
    refreshRaceDistances(){
      if(menu==="quick"||menu==="tracks")ui.courseDistances?.(menu,quickLapMap());
      else if(menu==="home")showMenu("home",false);
    },
    changeRound(step){
      if(menu==="history"&&completed())showHistory(Math.max(-1,Math.min(completed()-1,selectedRound+step)))
    },
    menuPad:ui.pad,
    green(){
      if(!this.qualifying)return;
      const p=game.player;p.s=p.totalDistance=0;p.lateral=p.lateralVel=0;p.checkpointPassed=false;p.lap=1;p.speed=64;p.syncTransform(game.track);
      game.totalRaceTime=game.currentLapTime=0;game.syncPlayerVisual();
      game.hud.showCallout(stage==="track"?(hotLaps[practiceVenue]?"HOT LAPS":"TRACK PRACTICE"):"QUALIFYING",stage==="track"?practiceLaps()+" TIMED LAPS":"2 TIMED LAPS · FASTEST LAP COUNTS",1600);
    },
    tick(event){
      if(!this.qualifying||scored)return;
      if(event.checkpointReached)game.timing.split(game.totalRaceTime);
      if(!event.lapCompleted)return;
      const lap=game.currentLapTime;
      laps.push(lap);
      const practiceScore=game.timing.practiceScore;
      if(stage==="track"){
        addPracticeLap(practiceScore,lap);
        if(laps.length===practiceLaps())finishPracticeScore(storage,practiceScore);
        ui.practiceScore?.(practiceScore);
      }
      game.timing.split(game.totalRaceTime,lap);game.currentLapTime=0;
      if(laps.length<(stage==="track"?practiceLaps():2))return;
      scored=true;
      if(stage==="qualify"){saved=qualify(saved,laps,benchmarkRivals(game.aiPack,game.track,saved.transmission,saved.results.length+1));persist();titleLabel();}
      game.timing.finish(false,game.transmission);game.timing.record.classList.add("hidden");
      game.haptics.stop();game.stopRaceAudio();game.completedRace=false;game.phase="finished";game.hud.setVisible(false);
      game.finishHeader.textContent=stage==="track"?"PRACTICE":"QUALIFYING";
      const bestLap=format(Math.min(...laps));
      game.finishPosition.textContent=stage==="track"?practiceScore.total+" / "+practiceScore.max:ordinal(saved.qualifying.position);
      game.statTotalTime.textContent=format(game.totalRaceTime);game.statBestLap.textContent=bestLap;game.statTopSpeed.textContent=stage==="track"?formatSpeed(game.player.topSpeedMph):"";
      showSummary(stage);game.finishScreen.classList.remove("hidden");
    }
  };
  game.startRace=function(practice=false){
    if(practice){
      if(menu!=="tracks")return;
      closeMenu();active=false;stage="drift";scored=false;
      venue("parkway","drift");restoreNormal();
      const result=origStart(true);game.season.onRaceStarted?.(true);return result;
    }
    if(active){
      if(stage==="track")return launch(stage);
      if(done()){game.returnToTitle();showMenu("history");return;}
      return launch("continue");
    }
    if(game.phase==="title")return showMenu("quick");
    quick(quickVenue);
  };
  game.finishRace=function(dnf){
    if(scored)return;
    game.season.pit?.close();
    game.season.pit=null;
    const rows=tracker.finish(dnf);
    if(active&&stage==="race"&&rows){
      scored=true;saved=recordRace(saved,rows.map(r=>r.id),dnf,rows,game.player.totalLaps,{
        playerLapTimes:game.timing.lapTelemetry?.laps.map(lap=>lap.time),difficulty:game.track.aiDifficulty
      });persist();titleLabel();
    }
    origFinish(dnf);
    if(rows){const place=rows.findIndex(r=>r.id===PLAYER)+1;game.finishPosition.textContent=dnf?"DNF":ordinal(place);showRaceRows(rows);}
    if(active&&stage==="race")showSummary("race");
    else{
      finishHeading("Race Results");
    }
  };
  game.returnToTitle=function(){
    const destination=exitView();
    stage=null;scored=false;venue("parkway","race");restoreNormal();origTitle();titleLabel();
    if(destination==="tracks"){showMenu("tracks");ui.focus("btn-practice")}
    else if(destination==="home")showMenu();
    else mainMenu();
  };
  $("btn-season").addEventListener("click",()=>begin(false));
  $("btn-season-test").addEventListener("click",()=>begin(true));
  $("season-continue").onclick=()=>done()?showMenu("history"):launch("continue");
  $("season-restart").onclick=()=>showMenu("confirm");
  $("season-keep").onclick=()=>showMenu();
  $("season-clear").onclick=()=>{saved=makeSeason();persist();titleLabel();showMenu()};
  $("season-view").onclick=()=>showMenu("history");
  $("history-start").onclick=()=>launch("continue");
  $("btn-track-practice").onclick=()=>practiceMenu(false);
  $("season-track").onclick=()=>practiceMenu(true);
  for(const id of Object.keys(courses))$("practice-"+id).onclick=()=>{
    if(menu==="quick")quick(id);
    else if(menu==="tracks"){
      practiceVenue=id;
      if(hotLaps[id])launch("track");
      else showMenu("guide");
    }
  };
  $("guide-back").onclick=back;
  $("guide-go").onclick=()=>launch("track");
  $("practice-back").onclick=back;
  $("change-track").onclick=()=>{
    const view=stage==="track"?"tracks":"quick";
    game.returnToTitle();showMenu(view);
  };
  $("season-main").onclick=mainMenu;
  $("season-history-back").onclick=back;
  titleLabel();return game.season;
}
