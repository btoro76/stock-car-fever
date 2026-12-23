// Racing preferences belong to the roster's permanent car numbers, independent
// of grid position, points standings, or the order used by the renderer.
export const neutralDriverTraits=Object.freeze({
  number:null,name:null,preferredGroove:0,
  attack:.5,commitment:.5,defense:.5,draft:.5,cornerConfidence:.5,
  tireCare:.5,consistency:.5,lateRace:.5,restart:.5,rivalId:-1,
  qualifyingBias:0,racePhaseBias:0,
  paceForm:1
});

// The roster's preferred grooves range from -1 (inside) to 1 (outside).
// Qualifying bias ranges from -1 (race specialist) to 1 (qualifying specialist).
// Race phase bias ranges from -1 (stronger early) to 1 (stronger late).
// Other values are normalized preferences around .5. The racing controller
// controls their overall strength and preserves its own clearance limits.
const byNumber={
  1:{attack:.55,commitment:.72,defense:.65,consistency:.78,tireCare:.64,qualifyingBias:-.05,racePhaseBias:.15,lateRace:.58}, // Wade, controls the pace
  2:{draft:.82,commitment:.78,attack:.35,tireCare:.66,qualifyingBias:-.8,racePhaseBias:.45,lateRace:.35}, // Billy Ray, patient draft partner
  3:{attack:.72,commitment:.75,defense:.7,cornerConfidence:.64,qualifyingBias:-.55,racePhaseBias:-.3,lateRace:.82}, // Dale, muscles through traffic
  4:{restart:.8,attack:.67,cornerConfidence:.63,consistency:.45,qualifyingBias:.55,racePhaseBias:-.8,lateRace:.55}, // Tommy, jumps on cold tires
  5:{tireCare:.82,consistency:.79,commitment:.67,attack:.32,lateRace:.42,qualifyingBias:-.75,racePhaseBias:.85}, // Scott, saves the right front
  6:{attack:.78,defense:.71,commitment:.63,tireCare:.4,qualifyingBias:-.5,racePhaseBias:-.65,lateRace:.9}, // Eddie, bumps and runs
  7:{cornerConfidence:.7,commitment:.65,preferredGroove:.22,consistency:.65,qualifyingBias:.45,racePhaseBias:.15,lateRace:.48}, // Jack, sets up the exit
  8:{draft:.8,lateRace:.86,attack:.65,commitment:.72,qualifyingBias:-.7,racePhaseBias:.75}, // Bobby Joe, slingshots late
  9:{preferredGroove:.8,tireCare:.72,commitment:.68,attack:.37,qualifyingBias:.4,racePhaseBias:.3,lateRace:.38}, // Rusty, finds grip up high
  11:{attack:.74,restart:.72,cornerConfidence:.67,tireCare:.38,qualifyingBias:.6,racePhaseBias:-.75,lateRace:.74}, // Vince, attacks on lap one
  12:{preferredGroove:-.72,cornerConfidence:.77,attack:.64,commitment:.6,qualifyingBias:.7,racePhaseBias:-.2,lateRace:.7}, // Travis, dives for the apex
  15:{commitment:.8,consistency:.8,tireCare:.76,attack:.36,qualifyingBias:-.15,racePhaseBias:.55,lateRace:.28}, // Donnie, runs a steady rhythm
  16:{attack:.65,commitment:.4,restart:.77,defense:.55,qualifyingBias:-.25,racePhaseBias:-.7,lateRace:.76}, // Ricky, feints before a pass
  17:{preferredGroove:.69,cornerConfidence:.69,attack:.65,consistency:.37,qualifyingBias:.65,racePhaseBias:-.55,lateRace:.69}, // Shelby, steers on the throttle
  19:{attack:.67,commitment:.38,cornerConfidence:.72,qualifyingBias:.2,racePhaseBias:-.35,lateRace:.78}, // Kevin, changes lines mid-turn
  21:{tireCare:.78,cornerConfidence:.4,attack:.34,consistency:.73,qualifyingBias:-.5,racePhaseBias:.65,lateRace:.25}, // Jimmy Dale, coasts into corners
  23:{preferredGroove:-.86,attack:.81,commitment:.7,cornerConfidence:.66,qualifyingBias:-.4,racePhaseBias:-.55,lateRace:.88}, // Duke, forces the inside
  24:{preferredGroove:-.66,defense:.82,attack:.3,commitment:.83,consistency:.76,qualifyingBias:-.5,racePhaseBias:.55,lateRace:.32}, // Hank, patient defender
  26:{preferredGroove:.7,cornerConfidence:.79,commitment:.7,tireCare:.44,qualifyingBias:.55,racePhaseBias:-.35,lateRace:.52}, // Frank, loads the outside tires
  28:{cornerConfidence:.42,consistency:.7,commitment:.6,tireCare:.67,qualifyingBias:.35,racePhaseBias:.45,lateRace:.28}, // Chris, brakes in a straight line
  30:{attack:.62,commitment:.74,defense:.63,tireCare:.7,qualifyingBias:-.6,racePhaseBias:-.15,lateRace:.68}, // Earl, leans on slower cars
  32:{preferredGroove:.8,cornerConfidence:.7,commitment:.77,draft:.58,qualifyingBias:.65,racePhaseBias:.15,lateRace:.56}, // Danny, holds a wide arc
  37:{restart:.77,attack:.73,cornerConfidence:.68,lateRace:.75,qualifyingBias:.35,racePhaseBias:-.45}, // Cole, launches off the corner
  41:{preferredGroove:-.38,attack:.64,cornerConfidence:.67,lateRace:.8}, // Clay, cuts back on exit
  44:{attack:.85,commitment:.75,defense:.76,cornerConfidence:.75,tireCare:.33,qualifyingBias:-.45,racePhaseBias:-.65,lateRace:.91}, // Ray, aggressive
  49:{preferredGroove:-.47,cornerConfidence:.69,attack:.64,consistency:.46,qualifyingBias:.35,racePhaseBias:-.25,lateRace:.62}, // Jesse, rotates under braking
  50:{attack:.34,defense:.57,tireCare:.73,consistency:.81,commitment:.68,qualifyingBias:-.6,racePhaseBias:.65,lateRace:.29}, // Steve, plays the percentages
  53:{attack:.58,draft:.67,commitment:.58,defense:.71,consistency:.74,qualifyingBias:-.6,racePhaseBias:.25,lateRace:.59}, // Mark, baits a mistake
  57:{commitment:.8,consistency:.86,cornerConfidence:.64,attack:.38,qualifyingBias:.65,racePhaseBias:.4,lateRace:.3}, // Todd, repeats exact lines
  63:{preferredGroove:-.76,cornerConfidence:.64,commitment:.68,qualifyingBias:.65,racePhaseBias:-.15,lateRace:.6}, // Mitch, clips the apron
  64:{preferredGroove:-.34,defense:.82,commitment:.79,attack:.41,qualifyingBias:-.45,racePhaseBias:.45,lateRace:.46}, // Terry, guards the racing line
  66:{preferredGroove:.39,cornerConfidence:.74,attack:.7,consistency:.34,tireCare:.35,qualifyingBias:.6,racePhaseBias:-.75,lateRace:.85}, // Austin, drifts through the turn
  71:{draft:.87,commitment:.78,attack:.42,tireCare:.7,consistency:.76,qualifyingBias:-.8,racePhaseBias:.65,lateRace:.52}, // Buddy, hunts for a draft
  77:{preferredGroove:.85,commitment:.75,cornerConfidence:.62,tireCare:.66,qualifyingBias:.4,racePhaseBias:.25,lateRace:.42}, // Cody, rides the high groove
  82:{cornerConfidence:.79,attack:.63,tireCare:.4,consistency:.69,qualifyingBias:.7,racePhaseBias:-.35,lateRace:.64}, // Bobby, trail brakes deep
  86:{attack:.8,commitment:.45,restart:.68,consistency:.4,qualifyingBias:.1,racePhaseBias:-.65,lateRace:.88}, // Johnny, takes the first gap
  88:{attack:.65,draft:.32,commitment:.69,cornerConfidence:.73,consistency:.7,qualifyingBias:.75,racePhaseBias:-.15,lateRace:.52}, // Darren, uses clean air
  90:{attack:.75,defense:.76,commitment:.74,tireCare:.43,qualifyingBias:-.5,racePhaseBias:-.4,lateRace:.86}, // Curtis, leans on the door
  95:{draft:.73,lateRace:.91,attack:.72,commitment:.65,qualifyingBias:-.45,racePhaseBias:.75}, // Jeff, breaks the draft
  99:{attack:.45,commitment:.77,defense:.62,consistency:.79,tireCare:.69,lateRace:.66,qualifyingBias:-.25,racePhaseBias:.6} // Troy, measures each pass
};

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const amplifyTrait=value=>clamp(.5+(value-.5)*1.12,0,1);
const strongerTraits=Object.fromEntries(Object.entries(byNumber).map(([number,traits])=>{
  const consistency=traits.consistency??.5,tireCare=traits.tireCare??.5;
  const performance={
    ...traits,
    consistency:.7*consistency+.3*tireCare,
    tireCare:.7*tireCare+.3*consistency
  };
  return [number,Object.fromEntries(Object.entries(performance).map(([name,value])=>[
    name,name==='preferredGroove'?clamp(value*1.10,-1,1)
      :name==='qualifyingBias'||name==='racePhaseBias'?value:amplifyTrait(value)
  ]))];
}));

// Production supplies FeverRoster.field(), whose explicit engine IDs agree
// with race saves. Qualifying and tests can use the same mapping.
export function driverTraits(field=[]){
  const profileById=[];
  const idByNumber=new Map(field.map((driver,index)=>[
    Number(driver.number),Number.isInteger(driver.id)&&driver.id>=0?driver.id:index
  ]));
  for(const [index,driver] of field.entries()){
    const id=Number.isInteger(driver.id)&&driver.id>=0?driver.id:index;
    const number=Number(driver.number);
    profileById[id]=Object.freeze({
      ...neutralDriverTraits,
      ...strongerTraits[number],
      number:Number.isInteger(number)&&number>0?number:null,
      name:driver.name??null,
      rivalId:idByNumber.get(Number(driver.rival))??-1
    });
  }
  return Object.freeze(profileById);
}

// Derive one event's form from its persisted seed and permanent car number.
// The tactical offsets are smaller than the roster differences; consistency
// controls how much a driver's form can fluctuate across events.
function mixSeed(value){
  let hash=value>>>0;
  hash=Math.imul(hash^(hash>>>16),0x7feb352d);
  hash=Math.imul(hash^(hash>>>15),0x846ca68b);
  return (hash^(hash>>>16))>>>0;
}

function raceDayRandom(seed,number){
  let state=mixSeed((seed>>>0)^Math.imul(number+1,0x9e3779b9));
  return ()=>{
    state=(state+0x9e3779b9)>>>0;
    return mixSeed(state)/0x100000000*2-1;
  };
}

const tacticalVariation=Object.freeze({
  attack:.105,commitment:.07,defense:.075,draft:.095,
  cornerConfidence:.08,tireCare:.06,consistency:.045,
  lateRace:.08,restart:.07
});

export function raceDayTraits(profiles,seed){
  // Existing qualifying saves can keep their neutral, permanent form.
  if(seed===null||seed===undefined)return profiles;
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid race-day seed');
  const forms=profiles.map((profile,id)=>{
    if(id===39)return {profile,paceOffset:0};
    const random=raceDayRandom(seed,profile.number??id);
    const consistency=clamp(profile.consistency,0,1);
    const spread=.6+.8*(1-consistency);
    const paceOffset=random()*(.021+.009*(1-consistency));
    const dayProfile={...profile};
    for(const [trait,amplitude] of Object.entries(tacticalVariation)){
      dayProfile[trait]=clamp(profile[trait]+random()*amplitude*spread,0,1);
    }
    // Drivers who manage their pace smoothly tend to conserve tires as well.
    // The permanent relationship also carries through their modest event form.
    const careChange=dayProfile.tireCare-profile.tireCare;
    const consistencyChange=dayProfile.consistency-profile.consistency;
    dayProfile.tireCare=clamp(profile.tireCare+.7*careChange+.3*consistencyChange,0,1);
    dayProfile.consistency=clamp(profile.consistency+.7*consistencyChange+.3*careChange,0,1);
    dayProfile.preferredGroove=clamp(profile.preferredGroove+random()*.12*spread,-1,1);
    return {profile:dayProfile,paceOffset};
  });
  const opponents=forms.filter((form,id)=>id!==39&&form);
  const meanOffset=opponents.length
    ?opponents.reduce((sum,form)=>sum+form.paceOffset,0)/opponents.length:0;
  const maxDeviation=Math.max(0,...opponents.map(form=>Math.abs(form.paceOffset-meanOffset)));
  // Center the AI field so an unusually fast race day does not change the
  // selected difficulty. All rivals remain within three percent of base pace.
  const scale=maxDeviation>.03?.03/maxDeviation:1;
  return Object.freeze(forms.map((form,id)=>Object.freeze({
    ...form.profile,
    paceForm:id===39?1:1+(form.paceOffset-meanOffset)*scale
  })));
}
