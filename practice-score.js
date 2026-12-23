// Five independent Normal qualifying fields, 65% realism and AT.
// Each target is the median fifth-fastest AI lap rounded to hundredths.
// All circuits are recalibrated for the v64 acceleration and corner model
// using the first scheduled event with five independent race-day seeds.
export const practicePlans=Object.freeze(Object.fromEntries([
  ["black",37.57,3],
  ["silver",20.58,6],
  ["hot-redrock",23.91,5],
  ["golden",32.42,4],
  ["hot-stampede",31.39,4],
  ["iron",13.92,6],
  ["hot-moonshine",48.58,3],
  ["hot-crown",25.30,5],
  ["hot-beach",45.98,3],
  ["parkway",18.19,6],
  ["hot-motor",21.62,6],
  ["hot-glacier",66.38,3],
  ["hot-pines",46.19,3],
  ["hot-liberty",40.32,3]
].map(([track,target,laps])=>[track,Object.freeze({target,laps})])));

// Grade the displayed lap time. Ten points at target; each commenced two
// percent of additional time costs one point. Every completed lap earns at
// least one point, and no lap can exceed ten points.
export function practiceLapScore(seconds,target){
  if(!Number.isFinite(seconds)||seconds<=0)return 1;
  const lap=Math.floor(seconds*100+1e-8),limit=Math.round(target*100);
  return Math.max(1,10-Math.ceil(Math.max(0,lap-limit)*50/limit));
}

export function practiceRecordKey(track,realism,transmission){
  return `rollingstart.practice-score.v4.${track}.${Math.round(realism*100)}.${transmission}`;
}

function storedBest(storage,key,laps){
  try{
    const value=JSON.parse(storage.getItem(key));
    if(Number.isInteger(value)&&value>=laps&&value<=laps*10)return value;
  }catch{}
  return null;
}

export function newPracticeScore(storage,track,realism,transmission){
  const {target,laps}=practicePlans[track];
  const recordKey=practiceRecordKey(track,realism,transmission);
  return {target,laps,scores:[],total:0,max:laps*10,best:storedBest(storage,recordKey,laps),
    completed:false,newBest:false,recordKey};
}

export function addPracticeLap(score,seconds){
  if(score.completed||score.scores.length>=score.laps)return;
  const points=practiceLapScore(seconds,score.target);
  score.scores.push(points);
  score.total+=points;
  return points;
}

export function finishPracticeScore(storage,score){
  if(score.completed||score.scores.length!==score.laps)return;
  score.completed=true;
  const best=storedBest(storage,score.recordKey,score.laps);
  const previous=Math.max(best??0,score.best??0);
  score.newBest=score.total>previous;
  score.best=Math.max(score.total,previous);
  if(score.newBest){
    try{storage.setItem(score.recordKey,JSON.stringify(score.best))}catch{}
  }
}
