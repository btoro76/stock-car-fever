export const PERFORMANCE_STORAGE='rollingstart.performance.v1';
const LOW_FPS=30;
const SLOW_FRAME_MS=1000/LOW_FPS;
const STUTTER_MS=50;
const SAMPLE_WINDOW_MS=1000;

// Observe raw foreground frame intervals, including stalls that the game's
// adaptive rendering budget deliberately excludes from its quality estimate.
export class FrameMeter{
  reset(){
    this.lastTime=null;
    this.context=null;
    this.clearWindow();
  }

  clearWindow(){
    this.elapsed=0;
    this.frames=0;
    this.slowFrames=0;
    this.worstFrameMs=0;
  }

  constructor(){this.reset();}

  sample(time,context,visible=true){
    if(!visible){this.reset();return null;}
    const previous=this.lastTime;
    this.lastTime=time;
    if(this.context!==context){
      this.context=context;
      this.clearWindow();
    }
    if(previous===null||time<=previous)return null;
    const delta=time-previous;
    this.elapsed+=delta;
    this.frames++;
    if(delta>SLOW_FRAME_MS+.01)this.slowFrames++;
    this.worstFrameMs=Math.max(this.worstFrameMs,delta);
    if(this.elapsed<SAMPLE_WINDOW_MS&&delta<STUTTER_MS)return null;
    // A single severe hitch is useful evidence even before a full window.
    // FPS is meaningful only after a full observation window has elapsed.
    const fps=this.elapsed>=SAMPLE_WINDOW_MS?Number((1000*this.frames/this.elapsed).toFixed(2)):null;
    const reading={context,fps,frames:this.frames,slowFrames:this.slowFrames,
      worstFrameMs:this.worstFrameMs,lowFps:fps!==null&&fps<LOW_FPS,
      stutter:this.worstFrameMs>=STUTTER_MS};
    if(fps!==null)this.clearWindow();
    return reading;
  }
}

export function installFrameMonitor(game,{doc=document,win=window,storage=localStorage}={}){
  const meter=new FrameMeter();
  const warning=doc.getElementById('performance-warning');
  const capacity=120;
  let events=[];
  try{
    const saved=JSON.parse(storage.getItem(PERFORMANCE_STORAGE));
    if(Array.isArray(saved))events=saved.slice(-capacity);
  }catch{}
  let pending=false,warningUntil=0,lastLoggedTime=-Infinity,lastLoggedContext=null;

  function flush(){
    if(!pending)return;
    pending=false;
    try{storage.setItem(PERFORMANCE_STORAGE,JSON.stringify(events));}catch{}
  }

  function queueFlush(){
    if(pending)return;
    pending=true;
    win.setTimeout(()=>{
      if(!pending)return;
      if(win.requestIdleCallback)win.requestIdleCallback(flush,{timeout:2000});
      else flush();
    },1000);
  }

  const reset=()=>{
    meter.reset();warningUntil=0;lastLoggedTime=-Infinity;lastLoggedContext=null;
    warning?.classList.add('hidden');
  };
  doc.addEventListener('visibilitychange',reset);
  win.addEventListener('pagehide',()=>{if(pending)flush();});

  return {
    sample(time){
      const venue=game.track?.aiVenue??game.track?.id??'parkway';
      const screen=game.setup?.isOpen?'settings':game.pause?.open?'pause':game.season?.view??game.phase;
      const reading=meter.sample(time,`${venue}/${screen}`,!doc.hidden);
      if(reading?.lowFps||reading?.stutter){
        // Log the first hitch immediately, then one summary per measured
        // window during a prolonged slowdown to keep diagnostics inexpensive.
        if(reading.fps!==null||reading.context!==lastLoggedContext||time-lastLoggedTime>=SAMPLE_WINDOW_MS){
          const {render,memory}=game.renderer?.info??{};
          events.push({...reading,at:new Date().toISOString(),venue,screen,
            pixelRatio:game.renderer?.getPixelRatio?.(),resolutionScale:game.budget?.scale,
            drawCalls:render?.calls,triangles:render?.triangles,geometries:memory?.geometries,textures:memory?.textures});
          if(events.length>capacity)events.shift();
          lastLoggedTime=time;lastLoggedContext=reading.context;
          queueFlush();
        }
        if(warning){
          const message=reading.lowFps?`LOW FPS · ${reading.fps.toFixed(1)}`:
            `FRAME STUTTER · ${Math.round(reading.worstFrameMs)} MS`;
          if(warning.textContent!==message)warning.textContent=message;
          warning.classList.remove('hidden');
          warningUntil=time+1800;
        }
      }else if(time>=warningUntil)warning?.classList.add('hidden');
      return reading;
    },
    get events(){return events.slice();}
  };
}
