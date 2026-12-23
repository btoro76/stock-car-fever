// Stock Car Fever • Slipstream. Shared by the championship and single-race pages.
globalThis.FeverMenus=(()=>{
  const $=id=>document.getElementById(id);
  const singleRace=document.body.hasAttribute('data-single');
  const logo='<img class="signature" src="./stock-car-fever.png" alt="Stock Car Fever" draggable="false">';
  const icons={
    back:'<path d="M27 16H4m11-11L4 16l11 11"/>',
    podium:'<path d="M3 26h26V15h-9V5h-8v9H3zM12 14v12m8-11v11"/>',
    gear:'<circle cx="16" cy="16" r="5"/><path d="M13 2h6l1 4 3 1 4-1 3 5-3 3v4l3 3-3 5-4-1-3 1-1 4h-6l-1-4-3-1-4 1-3-5 3-3v-4l-3-3 3-5 4 1 3-1z"/>'
  };
  const icon=kind=>'<svg aria-hidden="true" viewBox="0 0 32 32">'+icons[kind]+'</svg>';
  const button=(id,word,cls='',symbol='')=>'<button type="button" id="'+id+'" class="'+cls+'"><span>'+
    (symbol?icon(symbol):'')+word+'</span></button>';
  const head=(id,hero=false)=>`<header class="banner ${hero?'hero':''}">
    <h2 class="ribbon" id="${id}"><canvas aria-hidden="true"></canvas><span class="sr"></span></h2>${logo}
    <div class="event"><strong class="tag"></strong><h3 class="flame"></h3><p class="context"></p></div>
  </header>`;
  const courseArt=key=>key?.startsWith('hot-')?'linear-gradient(130deg,#06163d,#21528d)':'url("'+new URL('./tracks/'+key+'.webp',document.baseURI).href+'")';
  function banner(id,title,{course,tag='',name='',context='',hero=false}={}){
    const node=$(id),bar=node.closest('header');
    bar.classList.toggle('hero',hero);
    bar.style.setProperty('--art',course?courseArt(course):'none');
    if(id==='results-heading')$('finish-panel').style.setProperty('--course',courseArt(course));
    bar.querySelector('.tag').textContent=tag;
    bar.querySelector('.flame').textContent=name;
    bar.querySelector('.context').textContent=context;
    FeverArt.heading(node,title);
  }
  const pager=key=>`<div class="pager">
   <button id="${key}-prev" aria-label="Previous page">Prev</button>
   <strong id="${key}-page" aria-live="polite"></strong>
   <button id="${key}-next" aria-label="Next page">Next</button>
  </div>`;
  const table=key=>`<div class="score-table" id="${key}-table">
    <div class="result-row column-titles"><span>Pos</span><span>Driver</span>${key==='history'?'<span>Car</span><span>Team</span>':''}<span id="${key}-heading">Finish time</span></div>
    <div id="${key}-rows"></div></div>`;
  const home=button('season-main','Main Menu','','back');
  const seasonTableHead='<div class="season-table-head"><span>R</span><span>Circuit</span><span>Laps</span><span>Start → Finish</span><span>Pts</span></div>';
  const seasonColumn=(label,range,id)=>`<article class="season-column"><h3 class="band">${label}<small>${range}</small></h3>${seasonTableHead}<div class="season-rounds" id="${id}"></div></article>`;
  const seasonStat=(id,label)=>`<div><span>${label}</span><strong id="your-season-${id}"></strong></div>`;
  const seasonOverview=`<section id="your-season-overview" aria-label="Season overview">
    <article class="season-card season-driver"><h2 class="band">Your driver</h2>
      <div class="season-driver-title"><strong id="your-season-driver-number"></strong><div><h3 id="your-season-driver-name"></h3><p id="your-season-driver-team"></p></div></div>
      <canvas id="your-season-car" width="880" height="440" role="img"></canvas><p id="your-season-driver-model"></p>
    </article>
    <article class="season-card season-standings"><h2 class="band">Championship standings</h2>
      <div class="season-primary-stats">${seasonStat('position','Position')}${seasonStat('points','Points')}${seasonStat('average','Avg finish')}</div>
      <div class="season-secondary-stats">${seasonStat('wins','Wins')}${seasonStat('top5','Top 5s')}${seasonStat('top10','Top 10s')}</div>
    </article>
    <article class="season-card season-next"><h2 class="band" id="your-season-next-round"></h2>
      <div class="season-next-body"><h3 id="your-season-next-title"></h3><p id="your-season-next-laps"></p><div id="your-season-next-status"></div></div>
    </article>
  </section>
  <header class="season-calendar-title"><h2>Season schedule</h2><div class="season-progress"><strong id="your-season-progress"></strong><span>Races complete</span><div id="your-season-progress-bar" aria-hidden="true"></div></div></header>
  <section id="your-season-calendar" aria-label="Complete 21-round race calendar">
    ${seasonColumn('Regular season','1–8','season-regular-a')}
    ${seasonColumn('Regular season','9–16','season-regular-b')}
    <article class="season-column season-playoffs"><h3 class="band">Playoffs<small>17–20</small></h3>${seasonTableHead}<div id="season-playoffs" class="season-rounds"></div>
      <div class="season-finale"><strong>◆ Championship finale</strong><div id="season-finale"></div></div>
      <section class="season-highlights"><h3>Your season highlights</h3><p id="your-season-highlight"></p><div id="your-season-trend"></div><p id="your-season-streak"></p></section>
    </article>
  </section>`;
  $('title-screen').innerHTML=`<main class="menu landing">
    <div class="title-art"><h1>${logo}</h1></div>
    <div class="launch controls">
      <div class="actions">${button('btn-start',singleRace?'Start Race':'Quick Race','primary')}
      ${singleRace?'':'<button id="btn-season"><span id="season-label">Season</span><small id="season-subtitle"></small></button><button id="btn-season-test"><span id="season-test-label">Season Test</span><small id="season-test-subtitle">21 races · 1 lap each</small></button>'}</div>
      <div class="actions utility">${button('btn-track-practice','Track Practice')}${button('btn-garage','Garage')}${button('btn-settings','Settings','','gear')}</div>
    </div>
    <!-- Internal hooks used by the embedded engine. Only Settings exposes the gearbox. -->
    <div hidden><button id="btn-at" data-mode="AT"><span class="limit"></span></button>
    <button id="btn-mt" data-mode="MT"><span class="limit"></span></button>
    ${singleRace?'<button id="btn-practice"></button>':''}<button id="unit-toggle"></button><button id="btn-finish-practice"></button></div>
  </main>`;
  if(!singleRace)$('season-screen').innerHTML=`<main class="menu" id="season-panel">
    ${head('mode-heading')}
    <div id="season-home" class="controls">
      ${seasonOverview}
      <div class="actions season-actions">${button('season-continue','Continue','primary')}${button('season-view','Standings')}${home}</div>
      <div class="actions secondary">${button('season-track','Track Practice')}${button('season-restart','Restart Season','danger')}</div>
    </div>
    <section id="season-confirm" class="controls hidden">
     <p id="loss"></p>
     <div class="actions">${button('season-keep','Keep Season','selected')}${button('season-clear','Restart Season','danger')}</div>
    </section>
    <section id="practice-tracks" class="controls hidden">
     <div id="course-grid">
      <div id="courses"></div>
     </div>
     <div class="actions practice-actions">${button('btn-practice','Drift Practice')}${button('practice-back','Main Menu','','back')}</div>
    </section>
    <section id="course-guide" class="controls hidden">
      <div class="guide-body"><div class="map"><canvas id="guide-map" role="img"></canvas><div id="guide-pins"></div></div>
       <div id="guide-list" role="group" aria-label="Lap segments"></div>
      </div>
      <p id="guide-detail" aria-live="polite"></p>
      <div class="actions">${button('guide-go','Start Practice','primary')}${button('guide-back','Change Track','','back')}</div>
    </section>
    <section id="season-history" class="controls hidden">
      <div id="history-empty" hidden><i class="checker"></i><h3>No races completed</h3></div>
      <nav id="rounds" aria-label="Select standings or race"></nav>
      ${table('history')}
      <footer class="actions">${button('history-start','Start Qualifying','primary')}${pager('history')}${button('season-history-back','Season Menu','','back')}</footer>
    </section>
    <span class="sr" id="season-menu-status"></span>
  </main>`;
  $('finish-screen').innerHTML=`<main class="menu" id="finish-panel">
    ${head('results-heading')}
    <div class="controls result-body">
     <div class="result-columns">
      <section class="summary">
        <div class="place"><button class="tag" id="finish-driver" aria-haspopup="dialog"></button>
          <h3 class="flame" id="finish-position"></h3><p id="result-caption"></p>
          ${singleRace?'':'<div id="practice-score-result" class="hidden"><div><span>Target</span><strong id="practice-result-target">—</strong></div><div><span id="practice-best-label">Best session</span><strong id="practice-best-score">—</strong></div></div>'}</div>
        <section class="info-box"><h3 class="band" id="stats-heading">Race stats</h3>
         <div class="finish-stats stats"><div class="stat-row"><span>Total time</span><span id="stat-total-time"></span></div>
          <div class="stat-row"><span>Best lap</span><span id="stat-best-lap"></span></div>
          <div class="stat-row"><span>Top speed</span><span id="stat-top-speed"></span></div></div>
         <div id="season-summary" class="stats hidden"></div>
        </section><p id="next-round"></p>
      </section>
      <div class="race-data">
       <div id="race-result-tabs" class="actions hidden">
        ${button('race-order','Finish Order')}${button('race-lap-toggle','My Laps')}</div>
       <div id="race-results-panel" class="hidden">${table('race-results')}${pager('race-results')}</div>
       <h3 id="laps-band" class="band">Lap times</h3>
       ${singleRace?'':'<div id="lap-results-header" class="lap-result-header" aria-hidden="true"><span>LAP</span><span>TIME</span><span>AVG <span class="lap-avg-unit">MPH</span></span><span class="lap-drift-header">DRIFT MS</span><span>WEAR</span><span>DMG</span><span class="lap-score-header">SCORE</span></div>'}
       <ol id="lap-results" aria-label="Completed lap times"></ol>
       ${singleRace?'':'<div id="lap-pager" hidden>'+pager('lap')+'</div>'}
       <p id="no-laps" hidden>No completed laps</p>
      </div>
     </div>
     <footer class="actions">${button('btn-restart','Race Again','primary')}${singleRace?'':button('change-track','Change Track')}${button('btn-finish-title','Main Menu','','back')}</footer>
    </div>
    <span hidden id="finish-header"></span>
  </main>`;
  const tracks=singleRace?[]:practiceGuide.courses;
  const idOf=key=>tracks.findIndex(t=>t.key===key);
  const accents=['#54e7ff','#ff7530','#ffdf14','#ff86de','#77f2be'];
  function raceCard(name,pitch,path,viewBox='0 0 480 256'){
    return `<svg class="course-outline" viewBox="${viewBox}" aria-hidden="true"><path d="${path}"/></svg>
      <span><strong>${name}</strong><small><span class="course-distance"></span>${pitch}</small></span>`
  }
  let practiceDistances={},raceDistances={};
  function courseDistances(view,quickLaps=raceDistances){
    for(const [key,practice] of Object.entries(practiceDistances)){
      const node=$('practice-'+key),laps=view==='quick'?quickLaps[key]??raceDistances[key]:practice;
      if(!node)continue;
      node.querySelector('.course-distance').textContent=laps+' LAPS · ';
      node.querySelector('.tag').textContent=laps+' laps';
    }
  }
  const formatTarget=seconds=>{
    const centis=Math.round(seconds*100);
    return Math.floor(centis/6000)+':'+String(Math.floor(centis/100)%60).padStart(2,'0')+'.'+String(centis%100).padStart(2,'0');
  };
  function practiceScore(state){
    $('practice-target').textContent=state?formatTarget(state.target):'—';
    $('practice-total-score').textContent=state?state.total+' / '+state.max:'—';
    const completed=!!state?.completed;
    $('finish-panel').classList.toggle('scored-practice-results',completed);
    $('practice-score-result').classList.toggle('hidden',!completed);
    if(completed){
      $('practice-result-target').textContent=formatTarget(state.target);
      $('practice-best-label').textContent=state.newBest?'New best session':'Best session';
      $('practice-best-score').textContent=state.best===null?'—':state.best+' / '+state.max;
    }
  }
  function courses(names,hotLaps={},practicePlans={}){
    raceDistances=Object.fromEntries(Object.entries(names).map(([key,course])=>[key,course.laps]));
    practiceDistances=Object.fromEntries(Object.entries(names).map(([key,course])=>[key,practicePlans[key]?.laps??course.laps]));
    function addCourse(key,pitch,path,bounds,stripe){
      const node=document.createElement('button');
      node.id='practice-'+key;node.className='course';node.type='button';
      node.style.setProperty('--stripe',stripe);
      node.style.setProperty('--art',courseArt(key));
      node.innerHTML=raceCard(names[key].name,pitch,path,bounds)+
        '<b class="tag">'+names[key].laps+' laps</b><i aria-hidden="true">❯</i>';
      $('courses').append(node);
    }
    tracks.forEach(({key,pitch,pts},i)=>{
      // Use the same measured route and orientation as Track Practice.
      const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
      const x=Math.min(...xs)-14,y=Math.min(...ys)-14;
      const bounds=[x,y,Math.max(...xs)+14-x,Math.max(...ys)+14-y].join(' ');
      const path='M'+pts.map(([a,b])=>Math.round(a)+' '+Math.round(b)).join('L')+'Z';
      addCourse(key,pitch,path,bounds,accents[i]);
    });
    Object.values(hotLaps).forEach(({key,pitch,path},i)=>{
      addCourse(key,pitch,path,'0 0 480 256',accents[i%accents.length]);
    });
    courseDistances('tracks');
  }
  let selected=0,route;
  function segment(n){
    selected=(n+8)%8;
    const item=route.sectors[selected];
    $('guide-detail').textContent=item.detail;
    for(const set of [$('guide-pins'),$('guide-list')]){
      [...set.children].forEach((node,j)=>node.setAttribute('aria-pressed',String(j===selected)))
    }
    $('guide-map').setAttribute('aria-label','Segment '+(selected+1)+', '+item.name+', '+Math.round(item.start)+' to '+Math.round(item.end)+' metres');
    FeverArt.map($('guide-map'),route,selected)
  }
  function selectSegment(n){
    const current=document.activeElement;
    segment(n);
    // Keep a focused tip in sync, without stealing focus from Start Practice.
    if(current?.closest('#guide-pins,#guide-list')){
      current.parentElement.children[selected].focus({preventScroll:true})
    }
  }
  function overview(key,course){
    route=tracks[idOf(key)];
    const context=Number.isFinite(course.target)?course.laps+' LAPS · TARGET '+formatTarget(course.target):'';
    banner('mode-heading','Track Guide',{course:key,name:course.name,context});
    const {x,y,w,h}=practiceGuide.map;
    const cv=$('guide-map');
    $('guide-pins').replaceChildren();$('guide-list').replaceChildren();
    route.sectors.forEach(({name,tip,pin},j)=>{
      const dot=document.createElement('button'),row=document.createElement('button');
      dot.style.left=100*(pin[0]-x)/w+'%';dot.style.top=100*(pin[1]-y)/h+'%';
      dot.setAttribute('aria-label','Map segment '+(j+1)+', '+name);dot.tabIndex=-1;
      row.innerHTML='<b>'+(j+1)+'</b><span><strong>'+name+'</strong><small>'+tip+'</small></span>';
      row.onclick=dot.onclick=()=>segment(j);
      row.onfocus=()=>{if(j!==selected)segment(j)};
      $('guide-pins').append(dot);$('guide-list').append(row)
    });
    cv.onclick=e=>{
      const rect=cv.getBoundingClientRect(),X=x+w*(e.clientX-rect.left)/rect.width,Y=y+h*(e.clientY-rect.top)/rect.height;
      let d=28,nearest=-1;
      route.sectors.forEach((s,i)=>{for(const [px,py] of s.line){
        const dist=Math.hypot(X-px,Y-py);
        if(dist<d){d=dist;nearest=i}
      }});
      if(nearest>=0)segment(nearest)
    };
    segment(0);document.fonts.ready.then(()=>segment(selected))
  }
  function stats(id,pairs){
    const items=pairs.map(([label,value])=>{
      const node=document.createElement('div'),a=document.createElement('span'),b=document.createElement('span');
      a.textContent=label;b.textContent=value;node.append(a,b);return node
    });
    $(id).replaceChildren(...items)
  }

  function renderSeasonOverview(game,{rounds,completed,standing,average,top5,top10,next,streak,finalTitle,testMode=false}){
    const player=game.field.at(-1);
    const write=(id,value)=>{$('your-season-'+id).textContent=value};
    write('driver-number',player.number);write('driver-name',player.name);
    write('driver-team',player.team.name+' · '+player.mark);
    write('driver-model',player.team.model+' '+player.team.make);
    const portrait=$('your-season-car');
    if(!portrait.dataset.drawn){
      portrait.setAttribute('aria-label','#'+player.number+' '+player.car);
      carPortrait(game,player,portrait,[9.26,1.55,-.01],.65);
      portrait.dataset.drawn='true';
    }
    const position=$('your-season-position');
    position.textContent=standing?standing.rank:'—';
    if(standing){const total=document.createElement('small');total.textContent='/40';position.append(total)}
    write('points',standing?.points??0);write('average',average===null?'—':average.toFixed(1));
    write('wins',standing?.wins??0);write('top5',top5);write('top10',top10);
    write('progress',completed+' / '+rounds.length);
    const progress=$('your-season-progress-bar');
    progress.replaceChildren(...rounds.map((r,index)=>{
      const mark=document.createElement('i');
      mark.className=index<completed?'complete':index===completed?'next-step':'';
      return mark;
    }));
    write('next-round',next?'Next · '+next.label:'Season complete');
    write('next-title',next?.name??finalTitle);
    write('next-laps',next?next.laps+(next.laps===1?' lap · ':' laps · ')+next.phase:'All '+rounds.length+' races complete');
    write('next-status',next?next.status:'Final standings');
    const card=$('your-season-next-title').closest('article');
    card.style.setProperty('--season-course',courseArt(next?.track??rounds.at(-1).track));
    for(const [id,start,end] of [['season-regular-a',0,8],['season-regular-b',8,16],['season-playoffs',16,20],['season-finale',20,21]]){
      $(id).replaceChildren(...rounds.slice(start,end).map((r,index)=>{
        const number=start+index+1, row=document.createElement('div');
        row.className='season-round'+(r.finish!==null?' finished':'')+(r.finish===1?' winner':'')+(r.dnf?' dnf':'')+(number===completed+1?' current':'');
        const result=r.finish!==null?(r.grid??'—')+' → '+(r.dnf?'DNF':r.finish):number===completed+1?(r.grid?'P'+r.grid:'NEXT'):'—';
        for(const [cls,value] of [['number',String(number).padStart(2,'0')],['track',r.name],['laps',r.laps],['result',result],['points',r.points??'—']]){
          const cell=document.createElement('span');cell.className=cls;cell.textContent=value;
          if(cls==='track')cell.title=r.name;
          row.append(cell);
        }
        if(number===completed+1)row.setAttribute('aria-current','step');
        return row;
      }));
    }
    const last=rounds[completed-1],recent=rounds.slice(Math.max(0,completed-5),completed);
    write('highlight',last?'Last race · '+last.name+' · '+(last.grid??'—')+' → '+(last.dnf?'DNF':last.finish):'Season begins at '+rounds[0].name);
    const trend=$('your-season-trend');
    trend.setAttribute('aria-label',recent.length?'Last '+recent.length+' finishes: '+recent.map(r=>r.dnf?'DNF':r.finish).join(', '):'No races completed');
    trend.replaceChildren(...recent.map(r=>{
      const column=document.createElement('div'),label=document.createElement('span'),bar=document.createElement('b');
      label.textContent=r.dnf?'DNF':r.finish;bar.style.setProperty('--height',Math.round(12+(40-r.finish)*1.72)+'%');
      column.append(label,bar);return column;
    }));
    if(!recent.length)trend.textContent='No races completed';
    write('streak',streak>1?streak+' straight top-10 finishes':last?'Championship progress · '+completed+' of '+rounds.length:testMode?'Start the opening test race':'Qualify for the opening round');
  }

  const focus=id=>$(id)?.focus({preventScroll:true});
  function installPitCall(){
    const dialog=document.createElement('dialog');
    dialog.className='fever';dialog.id='pit-call';
    dialog.setAttribute('aria-labelledby','pit-call-title');
    dialog.setAttribute('aria-describedby','pit-course pit-stats');
    dialog.innerHTML=`<section class="menu">
      <header class="banner">
        <h2 id="pit-call-title" data-text="Pit Call">
          <svg viewBox="0 0 96 82" aria-hidden="true">
            <defs><linearGradient id="pit-yellow"><stop stop-color="#fff28a"/><stop offset=".29" stop-color="#ffcd00"/><stop offset=".61" stop-color="#f59703"/><stop offset=".75" stop-color="#fff069"/><stop offset="1" stop-color="#ffd300"/></linearGradient></defs>
            <path d="M4 78 23 5" stroke="#061431" stroke-width="9"/><path d="M4 78 23 5" stroke="#d5edff" stroke-width="5"/>
            <path d="M23 6C46 -2 58 23 94 7L78 62C49 78 31 49 9 62Z" fill="url(#pit-yellow)" stroke="#061431" stroke-width="3"/>
          </svg><span>Pit Call</span>
        </h2>
        <div class="pit-pace"><b class="tag">Caution</b><strong id="pit-speed"></strong></div>
      </header>
      <div class="controls">
        <h3 id="pit-course"></h3>
        <div id="pit-stats">
          <div>Position<strong id="pit-position"></strong></div>
          <div>Tire wear<strong id="pit-wear"></strong></div>
          <div>Laps left<strong id="pit-left"></strong></div>
        </div>
        <div class="actions">
          <button id="pit-stay" type="button" autofocus>Stay Out<small></small></button>
          <button id="pit-tires" type="button" class="primary">Pit · 4 Tires<small></small></button>
        </div>
      </div>
    </section>`;
    document.body.append(dialog);
    const stay=$('pit-stay'),tires=$('pit-tires');
    let confirm=null;
    function close(){
      confirm=null;
      if(dialog.open)dialog.close();
    }
    function choose(stop){
      if(!dialog.open||!confirm)return;
      const apply=confirm;
      close();
      apply(stop);
    }
    function show({course,position,wear,speed,remaining,pit},callback){
      $('pit-course').textContent=course;
      $('pit-position').textContent='P'+position;
      $('pit-wear').textContent=wear+'%';
      $('pit-left').textContent=remaining;
      $('pit-speed').textContent=speed;
      stay.querySelector('small').textContent='Restart P'+position;
      tires.querySelector('small').textContent='Restart P'+pit;
      confirm=callback;
      dialog.showModal();stay.focus();
    }
    stay.onclick=()=>choose(false);
    tires.onclick=()=>choose(true);
    dialog.oncancel=e=>e.preventDefault();
    dialog.onkeydown=e=>{
      e.stopPropagation();
      if(e.key.startsWith('Arrow')){
        e.preventDefault();
        if(!e.repeat)(e.key==='ArrowLeft'||e.key==='ArrowUp'?stay:tires).focus();
      }
      if(e.repeat&&(e.key==='Enter'||e.code==='Space'))e.preventDefault();
    };
    function pad(p){
      if(!dialog.open)return false;
      if(p.pressed(14)||p.pressed(12))stay.focus();
      else if(p.pressed(15)||p.pressed(13))tires.focus();
      else if(p.pressed(0)||p.pressed(9))choose(document.activeElement===tires);
      return true;
    }
    return {show,close,pad,get open(){return dialog.open}};
  }
  function move(scope,step){
    const list=[...scope.querySelectorAll('button:not([disabled]),a[href],input')].filter(b=>b.tabIndex>=0&&b.getClientRects().length);
    const idx=list.indexOf(document.activeElement);
    const node=list[idx<0?0:(idx+step+list.length)%list.length];
    node?.focus();node?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function pauseMenu(game,openSettings){
    const pit=game.pause,panel=pit.panel;
    const renderPage=pit.showPage.bind(pit);
    const [resume,restart]=pit.actions,exit=pit.actions.at(-1),tabs=pit.tabs;
    const page=panel.querySelector('.pit-page');
    panel.classList.add('fever');
    panel.innerHTML=`<div class="menu">${head('pit-heading',true)}
      <div class="controls" id="pause-actions"><div class="actions"></div>
        <div class="actions utility">${button('open-help','Help & Credits')}${button('pause-settings','Settings','','gear')}</div>
      </div>
      <div id="help" class="controls" hidden><nav class="actions" aria-label="Reference"></nav>
        ${button('close-help','Back to Pause','','back')}</div>
    </div>`;
    resume.className='primary';resume.innerHTML='<span>Resume</span>';
    panel.querySelector('.actions').append(resume,restart,exit);
    const help=$('help'),actions=$('pause-actions');
    help.querySelector('nav').append(...tabs);help.insertBefore(page,$('close-help'));
    const showHelp=()=>!help.hidden;
    pit.showPage=index=>{
      renderPage(index);
      const credits=index===tabs.length-1;
      page.dataset.layout=credits?'credits':index===0?'pad':'keys';
      if(credits){
        const liner=page.querySelector('.liner');
        if(liner){
          liner.innerHTML=`${logo}<div class="music-credits-copy"><small>Race soundtrack</small><h3>Circuit Sessions</h3>
            <p>Fourteen circuit themes. Looped for the race and faded at the finish.</p>
            <a href="./assets/music/Credits.txt" target="_blank" rel="noopener noreferrer">Music and recording credits ↗</a>
            <small>Fallback soundtrack</small><p>Ready Aim Fire · <a href="https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1500002" target="_blank" rel="noopener noreferrer">Kevin MacLeod ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0 ↗</a></p>
            <small>Race announcer</small><p>Kokoro-82M · Michael</p></div>`;
        }
        const record=page.querySelector('.record');
        if(record)record.outerHTML=logo;
        return
      }
      for(const row of page.querySelectorAll('dl>div')){
        const label=row.querySelector('dt');
        if(!label)continue;
        if(/Title units/i.test(label.textContent)){row.remove();continue}
        if(/retry/i.test(label.textContent)){
          if(!game.practice){row.remove();continue}
          label.textContent='Retry corner';
          if(index===2)row.querySelector('dd').textContent='Pause → Retry Corner'
        }
        if(/Shift|Gears/.test(label.textContent)&&game.transmission!=='MT')row.remove();
      }
    };
    function view(helpOpen){
      actions.hidden=helpOpen;help.hidden=!helpOpen;
      if(helpOpen){
        banner('pit-heading','Help & Credits');pit.showPage(pit.current);tabs[pit.current].focus();return
      }
      const {mode='Race',key='parkway',name='360 Parkway',roundLabel}=game.season?.session()||{};
      const drill=game.practice;
      const tag=roundLabel||(!drill&&!singleRace&&mode==='Race'?'Quick Race':'');
      banner('pit-heading',drill?'Drift Practice Paused':mode+' Paused',{hero:true,course:key,name,tag});
      restart.textContent=drill?'Retry Corner':'Restart '+mode;
      exit.innerHTML=icon('back')+(game.season?.exitLabel()||'Main Menu');
    }
    pit.show=()=>{
      game.setup?.drive?.clear();
      pit.current=!singleRace&&game.setup.mode()==='Touch'?2:game.pad.connected?0:1;
      view(false);panel.showModal();resume.focus()
    };
    $('open-help').onclick=()=>view(true);
    $('close-help').onclick=()=>{view(false);focus('open-help')};
    $('pause-settings').onclick=openSettings;
    pit.back=()=>showHelp()?$('close-help').click():game.resumeRace();
    pit.tab=step=>{
      if(!showHelp()){move(panel,step);return}
      pit.showPage((pit.current+tabs.length+step)%tabs.length);tabs[pit.current].focus()
    };
    pit.navigate=(step,ok)=>{
      if(ok)(panel.contains(document.activeElement)?document.activeElement:resume).click();
      else if(step)move(panel,step)
    };
    panel.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();
      if(['ArrowLeft','ArrowRight'].includes(e.key))pit.tab(e.key==='ArrowLeft'?-1:1);
      else move(panel,e.key==='ArrowDown'?1:-1)
    }
  }

  function install(game){
    installScreenshots(game);
    const profiles=FeverProfiles(game,{head,banner,pager,button,move});
    const player=game.field.at(-1);
    $('finish-driver').textContent='#'+player.number+' '+player.name;
    $('finish-driver').insertAdjacentHTML('beforeend','<i class="profile-arrow" aria-hidden="true"></i>');
    $('finish-driver').onclick=()=>profiles.show(player.id);
    const garage=FeverGarage(game,{head,banner,button,move,profiles});
    $('btn-garage').onclick=garage.show;
    const pitCall=singleRace?null:installPitCall();
    game.menuInput=p=>pitCall?.pad(p)||profiles.pad(p)||garage.pad(p);
    const menu=()=>game.phase==='finished'?$('finish-screen'):game.phase==='title'?
      ($('season-screen')&&!$('season-screen').classList.contains('hidden')?$('season-screen'):$('title-screen')):null;
    const isGuide=()=>game.season?.view==='guide';
    function back(){
      if(game.phase==='finished')game.returnToTitle();
      else if(game.season?.view)game.season.back()
    }
    function horizontal(dir){
      if(isGuide()){selectSegment(selected+dir);return}
      const prefix=game.season?.view==='history'?'history':game.phase==='finished'?
        ($('lap-pager')?.hidden===false?'lap':'race-results'):null;
      const pager=prefix&&$(prefix+(dir<0?'-prev':'-next'));
      if(pager?.getClientRects().length){pager.click();return}
      move(menu(),dir)
    }
    // Handle menu gestures before the embedded title shortcuts can change transmission or units.
    document.addEventListener('keydown',e=>{
      if(pitCall?.open)return;
      if(profiles.open){profiles.key(e);return}
      if(garage.open){garage.key(e);return}
      const root=menu();
      if(!root||game.pause.open||game.setup?.isOpen||e.ctrlKey||e.metaKey||e.altKey)return;
      e.stopPropagation();
      if(e.code==='Tab')return;
      if(e.repeat&&!e.code.startsWith('Arrow')){e.preventDefault();return}
      if(e.code==='Escape'){e.preventDefault();back();return}
      if(root===$('title-screen')){
        const hotkey={KeyD:'btn-track-practice',KeyG:'btn-garage',KeyS:'btn-settings',KeyQ:'btn-season',KeyT:'btn-season-test'}[e.code];
        if(hotkey&&$(hotkey)){e.preventDefault();$(hotkey).click();return}
      }
      if(game.season?.view==='tracks'&&e.code==='KeyD'){e.preventDefault();$('btn-practice').click();return}
      if(e.key==='Enter'||e.code==='Space'){
        if(e.target.closest?.('button,a'))return;
        e.preventDefault();
        const actions=[...root.querySelectorAll('button:not([disabled])')].filter(b=>b.tabIndex>=0&&b.getClientRects().length);
        (actions.find(b=>b.matches('.primary,.selected'))||actions[0])?.click();return
      }
      if(isGuide()&&/^[1-8]$/.test(e.key))selectSegment(Number(e.key)-1);
      if(e.code.startsWith('Arrow')){
        e.preventDefault();
        if(e.code==='ArrowDown'||e.code==='ArrowUp')move(root,e.code==='ArrowDown'?1:-1);
        else horizontal(e.code==='ArrowLeft'?-1:1)
      }
    },true);
    function pad(p){
      if(profiles.open)return profiles.pad(p);
      if(garage.open)return garage.pad(p);
      const root=menu();
      if(!root||game.pause.open)return false;
      if(p.pressed(1))back();
      else if(root===$('title-screen')&&p.pressed(2))$('btn-track-practice').click();
      else if(game.season?.view==='tracks'&&p.pressed(2))$('btn-practice').click();
      else if(root===$('title-screen')&&p.pressed(4)&&!singleRace)$('btn-season').click();
      else if(root===$('title-screen')&&p.pressed(5))$('btn-settings').click();
      else if(p.pressed(12)||p.pressed(13))move(root,p.pressed(12)?-1:1);
      else if(p.pressed(14)||p.pressed(15))horizontal(p.pressed(14)?-1:1);
      else if(game.season?.view==='history'&&(p.pressed(4)||p.pressed(5)))game.season.changeRound(p.pressed(4)?-1:1);
      else if(p.pressed(0)||p.pressed(9)){
        const active=document.activeElement;
        if(root.contains(active)&&active.matches('button')&&active.getClientRects().length)active.click();
        else [...root.querySelectorAll('button')].find(b=>b.getClientRects().length&&!b.disabled)?.click()
      }
      return true
    }
    game.menus={courses,courseDistances,practiceScore,banner,focus,overview,stats,pad,head,pitCall,seasonOverview:data=>renderSeasonOverview(game,data),profile:profiles.show,pause:open=>pauseMenu(game,open)};
    // Both the results camera and immediate finishes reveal this same container.
    function sync(){
      const root=menu();
      $('game-canvas').setAttribute('aria-hidden',String(!!root));
      if(root===$('finish-screen')&&!root.classList.contains('hidden')){
        $('no-laps').hidden=!!$('lap-results').childElementCount;
        $('lap-results').style.setProperty('--rows',Math.min(6,Math.max(1,Math.ceil($('lap-results').childElementCount/2))));
        focus('btn-restart')
      }else if(root===$('title-screen'))focus('btn-start')
    }
    const watcher=new MutationObserver(sync);
    for(const key of ['title-screen','finish-screen','season-screen'])if($(key))watcher.observe($(key),{attributes:true,attributeFilter:['class']});
    sync()
  }

  function single(game,units){
    install(game);
    $('btn-track-practice').onclick=()=>location.assign('../index.html#practice');
    const dialog=document.createElement('dialog');
    dialog.className='fever';dialog.id='race-settings';dialog.setAttribute('aria-labelledby','setup-title');
    dialog.innerHTML=`<div class="menu">${head('setup-title')}<div class="controls">
      <nav class="actions"><button>Controls</button><button>Audio</button></nav>
      <section></section><footer>${button('setup-done','Done','primary')}</footer></div></div>`;
    document.body.append(dialog);
    const tabs=[...dialog.querySelectorAll('nav button')],body=dialog.querySelector('section'),a=game.audio;
    let page=0,gear='AT';
    try{if(localStorage.getItem('scf.single.gear')==='MT')gear='MT'}catch{}
    function apply(){if(gear!==game.transmission)$(gear==='MT'?'btn-mt':'btn-at').click()}
    apply();
    function select(index){
      page=index;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===page)));
      body.innerHTML='';
      function choice(label,options,which,change){
        const r=document.createElement('div');r.className='tune-row';
        r.innerHTML='<span class="tune-label">'+label+'</span><div class="tune-options"></div>';
        for(const [j,option] of options.entries()){
          const b=document.createElement('button');b.textContent=option;b.setAttribute('aria-pressed',String(j===which));
          b.onclick=()=>{change(j);select(page);body.children[Array.from(body.children).findIndex(el=>el.firstChild.textContent===label)].querySelectorAll('button')[j].focus()};
          r.lastChild.append(b)
        }
        body.append(r)
      }
      if(page===0){
        choice('Transmission',['Automatic','Manual'],gear==='MT'?1:0,j=>{
          gear=j?'MT':'AT';try{localStorage.setItem('scf.single.gear',gear)}catch{}
        });
        choice('Speed units',['MPH','KM/H'],units()==='MPH'?0:1,j=>{if((j===0)!==(units()==='MPH'))game.switchUnits()});
      }else{
        for(const sound of [true,false]){
          const value=()=>sound?(a.muted?0:a.masterVolume):(a.musicOn?a.musicVolume:0);
          choice(sound?'Sound':'Music',['0%','25%','50%','75%','100%'],Math.round(4*value()),j=>{
            for(let k=0;k<5&&Math.round(value()*4)!==j;k++)sound?a.cycleMasterVolume():a.cycleMusicVolume()
          })
        }
        choice('Announcer',['Off','On'],Number(a.announcerOn),j=>{if(Number(a.announcerOn)!==j)a.toggleAnnouncer()})
      }
    }
    tabs.forEach((b,j)=>b.onclick=()=>select(j));
    const open=()=>{if(!dialog.open){select(0);banner('setup-title','Settings');dialog.showModal();tabs[0].focus()}};
    $('btn-settings').onclick=open;$('setup-done').onclick=()=>dialog.close();
    dialog.onkeydown=e=>{e.stopPropagation();if(e.code.startsWith('Arrow')){e.preventDefault();move(dialog,/Up|Left/.test(e.code)?-1:1)}};
    dialog.onclose=()=>{if(!game.pause.open)apply()};
    game.setup={get isOpen(){return dialog.open}};
    pauseMenu(game,open);
    game.menuInput=p=>{
      if(!dialog.open)return game.menus.pad(p);
      if(p.pressed(1)||p.pressed(9))dialog.close();
      else if(p.pressed(12)||p.pressed(14))move(dialog,-1);
      else if(p.pressed(13)||p.pressed(15))move(dialog,1);
      else if(p.pressed(0))document.activeElement.click();
      return true
    };
    for(const name of ['startRace','returnToTitle','resetCorner']){
      const fn=game[name].bind(game);game[name]=(...args)=>{apply();return fn(...args)}
    }
    const finish=game.finishRace.bind(game);
    game.finishRace=dnf=>{
      finish(dnf);
      banner('results-heading','Race Results',{course:'parkway',context:'360 Parkway'});
      $('finish-panel').classList.add('solo-results');
      const record=game.timing.record;
      const best=record.firstElementChild;
      if(best)best.textContent=best.textContent.replace(/^(AT|MT)\s*•\s*/,'');
      const improved=best?.textContent==='New best!';
      record.hidden=improved||!best||record.lastElementChild.textContent==='—';
      $('stat-total-time').previousElementSibling.textContent=improved?'New best!':'Total time';
      if(dnf)$('finish-position').textContent='Time expired';
      $('result-caption').textContent=dnf?game.timing.completed+' of 8 laps':'';
    };
    $('game-loading').remove();focus('btn-start')
  }
  function failure(){
    const loading=$('game-loading');
    if(!loading)return;
    loading.querySelector('span').textContent='Could not load Stock Car Fever';
    if(!loading.querySelector('button'))loading.insertAdjacentHTML('beforeend',button('reload-game','Retry','primary'));
    $('reload-game').onclick=()=>location.reload();focus('reload-game')
  }
  if(singleRace)window.addEventListener('error',failure,{once:true});
  return {install,single,failure}
})();
