function clampedPercent(value){
  if(typeof value!=='number'||Number.isNaN(value))return 0;
  return Math.round(Math.max(0,Math.min(100,value)));
}

export function tireWearPercent(player){
  return clampedPercent((player?.raceWear?.wear??0)*100);
}

export function vehicleDamagePercent(player){
  return clampedPercent(player?.crash?.vehicleDamage??0);
}

export class LapTelemetry{
  constructor(){this.reset();}

  reset(){
    this.laps=[];
    this.resetWindow();
  }

  resetWindow(){
    this.elapsed=0;
    this.distance=0;
    this.tireWear=0;
    this.damage=0;
    this.driftTime=0;
  }

  sample(dt,beforeSpeed,player){
    const afterSpeed=player?.speed;
    if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(beforeSpeed)||beforeSpeed<0||
      !Number.isFinite(afterSpeed)||afterSpeed<0)return;
    this.elapsed+=dt;
    this.distance+=(beforeSpeed+afterSpeed)*.5*dt;
    this.tireWear=tireWearPercent(player);
    this.damage=vehicleDamagePercent(player);
    if(player.isDrifting&&!player.crash?.flying)this.driftTime+=dt;
  }

  get averageSpeedMps(){
    return this.elapsed?this.distance/this.elapsed:null;
  }

  complete(time){
    const lap=Object.freeze({time,averageSpeedMps:this.averageSpeedMps,
      tireWear:this.tireWear,damage:this.damage,driftMs:Math.round(this.driftTime*1000)});
    this.laps.push(lap);
    this.resetWindow();
    return lap;
  }
}
