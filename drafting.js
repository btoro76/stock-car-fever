// Distances and speeds in the simulation are metres and m/s.
const MPH = 2.23694;
const clamp01 = x => Math.min(1, Math.max(0, x));
const NORMAL_TEMP = 200, WARM_TEMP = 225, HOT_TEMP = 240, RECOVER_TEMP = 220, MAX_TEMP = 270;
const venueDraftFactors = Object.freeze({
  black:1, 'hot-beach':1, 'hot-pines':1, 'hot-glacier':1,
  'hot-stampede':.60, 'hot-crown':.60, 'hot-redrock':.60,
  golden:.25, silver:.25, 'hot-moonshine':.25, 'hot-liberty':.25, 'hot-motor':.25,
  iron:0, parkway:0
});

export function draftCategoryFactor(venue) {
  // Generic drafting fixtures and callers without a circuit keep full power.
  if (venue==null) return 1;
  const id=typeof venue==='string'?venue:venue.aiVenue??venue.id??(venue.ironworks?'iron':'parkway');
  return venueDraftFactors[id]??1;
}

function fade(x, near, far) {
  const t = clamp01((x - near) / (far - near));
  return 1 - t * t * (3 - 2 * t);
}

// Keep all state scalar so the post-finish pack can be copied independently.
export function create(level, id = 39, {draft=100, slingshot=100} = {}, venue) {
  const realismRamp=clamp01(level/.5);
  const category=draftCategoryFactor(venue);
  return {
    draftScale:draft/100*category, boostScale:slingshot/100*category,
    charge: 0, remaining: 0, grace: 0, target: -1, origin: 0, boostStart: 0,
    duration: 2.5 - level,
    rampSeconds: .25*realismRamp*realismRamp*(3-2*realismRamp),
    fadeSeconds: .82*realismRamp*realismRamp*(3-2*realismRamp),
    tow: .5 * (level <= .5 ? 12 - 6 * level : 11 - 4 * level) / MPH * draft/100*category,
    boost: (16 - 6 * level) / MPH * slingshot/100*category,
    pursuit: .35 + .65 * ((id * 17 + 5) % 39) / 38,
    passLane: null, strength: 0, rearStrength: 0, trainStrength: 0, frontSupport: 0, rearFactor: .35,
    temperatureF: NORMAL_TEMP, overheated: false, coolingBlock: 0
  };
}

export function reset(d) {
  d.charge = d.remaining = d.grace = d.strength = d.rearStrength = d.trainStrength = d.frontSupport = 0;
  d.boostStart = 0;
  d.target = -1;
  d.passLane = null;
}

// The radiator is still blocked while the driver feathers their throttle,
// or switches which car they are following. Cooling is physical, not gauge
// charge. Use a continuous wake even inside the minimum charge distance.
export function coolingWake(gap, offset) {
  if (gap <= 0 || gap >= 45) return 0;
  return fade(gap, 12, 45) * fade(Math.abs(offset), .65, 2.6 + gap * .027);
}

export function advanceTemperature(d, car, dt, throttle, blockage = d.coolingBlock ?? 0) {
  const airflow = clamp01((car.speed - 35) / 28);
  const restriction = clamp01((blockage - .28) / .65) * airflow;
  const heat = 2.25 * restriction * (.78 + .22 * clamp01(throttle));
  const cool = (1 - restriction) * (1.6 + 2.2 * airflow);
  d.temperatureF = Math.max(NORMAL_TEMP, Math.min(MAX_TEMP, (d.temperatureF ?? NORMAL_TEMP) + (heat - cool) * dt));
  if (d.temperatureF >= HOT_TEMP) d.overheated = true;
  else if (d.temperatureF <= RECOVER_TEMP) d.overheated = false;
}

export function coolForPit(d) {
  d.temperatureF = NORMAL_TEMP;
  d.overheated = false;
  d.coolingBlock = 0;
}

export function speedPenalty(d) {
  return d?.overheated ? 5 / MPH : 0;
}

export function heatConcern(d) {
  return d?.overheated ? 1 : clamp01(((d?.temperatureF ?? NORMAL_TEMP) - 218) / (HOT_TEMP - 218));
}

// Observe the car whose wake is strongest. Once armed, follow that same car
// through the pull-out, even if a different wake overlaps the passing lane.
export function scan(d, car, cars, player, length, packLine = false) {
  d.strength = d.rearStrength = d.trainStrength = d.frontSupport = d.coolingBlock = 0;
  d.rearFactor = packLine ? .12 : .35;
  d.gap = Infinity;
  d.lead = -1;
  d.offset = 0;
  if (car.speed <= 45) return;
  const draftActive = (d.tow || d.boost) && d.remaining <= 0;
  const locked = d.charge === 1;
  let rearCar = null, frontCar = null;
  for (let i = 0; i < cars.length + (player ? 1 : 0); i++) {
    const other = i === cars.length ? player : cars[i];
    const id = other === player ? 39 : other.id;
    if (other === car || other.crash?.flying) continue;
    let gap = other.s - car.s;
    if (gap < -length / 2) gap += length;
    else if (gap > length / 2) gap -= length;
    const offset = car.lateral - other.lateral;
    const frontWake = coolingWake(gap, offset);
    d.coolingBlock = Math.max(d.coolingBlock, frontWake);
    if (!draftActive) continue;
    const distance = -gap;
    // The front car also receives less drag from a close, aligned follower.
    // The nearest useful drafting partner supplies the two-car benefit.
    if (distance > 4.8 && distance < 45 && other.speed > 45) {
      const strength = fade(distance, 12, 45) * fade(Math.abs(offset), .65, 2.6 + distance * .027);
      if (strength > d.rearStrength) {
        d.rearStrength = strength;
        rearCar = other;
      }
    }
    if ((locked && id !== d.target) || gap <= (locked ? -2 : 4.8) || gap >= 45) continue;
    const strength = gap > 4.8 ? frontWake : 0;
    if (!locked && strength <= d.strength) continue;
    d.lead = id;
    d.gap = gap;
    d.offset = offset;
    d.strength = strength;
    d.leadSpeed = other.speed;
    frontCar = other;
  }
  // On the banked pack-racing ovals, a continuous line of cars reduces the
  // pressure drag of the first car more than a two-car tandem. Count only
  // close, aligned links, with diminishing credit for more distant cars.
  if (packLine && rearCar && d.rearStrength > .25) {
    const second = connectedWake(rearCar, cars, player, length, -1);
    if (second) {
      const link = d.rearStrength * second.strength;
      d.trainStrength = .46 * link;
      const third = connectedWake(second.car, cars, player, length, -1);
      if (third) d.trainStrength += .42 * link * third.strength;
    }
  }
  if (packLine && frontCar && d.strength > .25) {
    const next = connectedWake(frontCar, cars, player, length, 1);
    if (next) d.frontSupport = d.strength * next.strength;
  }
}

function connectedWake(car, cars, player, length, direction) {
  let best = null, strength = 0;
  for (let i = 0; i < cars.length + (player ? 1 : 0); i++) {
    const other = i === cars.length ? player : cars[i];
    if (other === car || other.crash?.flying || other.speed <= 45) continue;
    let gap = other.s - car.s;
    if (gap < -length / 2) gap += length;
    else if (gap > length / 2) gap -= length;
    gap *= direction;
    if (gap <= 4.8 || gap >= 30) continue;
    const wake = fade(gap, 12, 30) * fade(Math.abs(car.lateral - other.lateral), .65, 2.6 + gap * .027);
    if (wake > strength) { best = other; strength = wake; }
  }
  return best ? {car: best, strength} : null;
}

export function advance(d, car, dt, throttle, brake, interrupted = false) {
  advanceTemperature(d, car, dt, throttle);
  if (interrupted || car.speed <= 45 || brake > .05) {
    reset(d);
    return;
  }
  if (!d.boost) return;
  if (d.remaining > 0) {
    d.remaining = Math.max(0, d.remaining - dt);
    if (!d.remaining) { d.passLane = null; d.boostStart = 0; }
    return;
  }
  if (d.charge === 1) {
    // Preserve the tow already earned by this car while it pulls out of the
    // wake. The boost builds from that speed advantage, without a step.
    d.boostStart = Math.min(d.boost,Math.max(d.boostStart??0,d.tow*aeroStrength(d,d.strength)));
    const moved = (car.lateral - d.origin) * Math.sign(d.offset);
    if (d.lead === d.target && d.gap < 35 && Math.abs(d.offset) >= 2.35 &&
        moved >= 1.1 && throttle > .35) {
      d.remaining = d.duration;
      d.charge = d.grace = 0;
      d.target = -1;
      d.strength = 0;
      return;
    }
    if (d.strength >= .45 && throttle > .1) d.grace = .9;
    else d.grace -= dt;
    if (d.grace > 0) return;
    reset(d);
    return;
  }
  if (d.strength > .08 && throttle > .1) {
    d.charge = Math.min(1, d.charge + dt * .5 * d.strength);
    if (d.charge >= 1 - 1e-9) {
      d.charge = 1;
      d.grace = .9;
      d.target = d.lead;
      d.origin = car.lateral;
      d.boostStart = Math.min(d.boost,d.tow*aeroStrength(d,d.strength));
    }
  } else d.charge = Math.max(0, d.charge - 1.25 * dt);
}

// Give rivals a line to pursue before the game's normal collision avoidance.
// Fast-closing rivals still pull out early. Patient drivers follow longer.
export function rival(d, car, pack, player, track, dt, line, edge) {
  scan(d, car, pack, player.finished ? null : player, track.totalLength);
  advance(d, car, dt, 1, 0, car.crash.flying);
  if (d.remaining > 0) return d.passLane ?? line;
  if (d.lead < 0) return line;
  const centre = car.lateral - d.offset;
  if (d.charge === 1) {
    let side = Math.sign(d.offset) || (car.id % 2 ? -1 : 1);
    if (Math.abs(centre + side * 3.65) > edge) side *= -1;
    if (d.passLane === null) d.passLane = centre + side * 3.65;
    return d.passLane;
  }
  if (d.gap > 14 && d.strength > .12 && car.speed - d.leadSpeed < 7) {
    return line + (centre - line) * d.pursuit;
  }
  return line;
}

export function aeroStrength(d, wake) {
  return clamp01(wake + (d.rearFactor ?? .35) * (d.rearStrength ?? 0) + (d.trainStrength ?? 0));
}

export function boostRamp(d) {
  if (!(d?.remaining > 0)) return 0;
  const seconds=d.rampSeconds??.25;
  if(seconds<=0)return 1;
  const progress = clamp01((d.duration-d.remaining)/seconds);
  return progress*progress*(3-2*progress);
}

// Return to the current ordinary tow before the boost expires. Keep the
// nominal boost duration and cap, and leave arcade-zero timing unchanged.
export function boostFade(d) {
  if (!(d?.remaining > 0)) return 0;
  const seconds=d.fadeSeconds??0;
  if(seconds<=0)return 1;
  const progress=clamp01(d.remaining/seconds);
  return progress*progress*(3-2*progress);
}

export function bonus(d, wake) {
  const tow=d.tow*aeroStrength(d,wake);
  if (d.remaining > 0) {
    const start = Math.min(d.boost,d.boostStart??0);
    const ramp=boostRamp(d);
    const target=d.rampSeconds===0?d.boost:start+(d.boost-start)*ramp;
    const fade=boostFade(d);
    return fade===1?target:tow+(target-tow)*fade;
  }
  return tow;
}

export function render(panel, d) {
  if (!d || (!d.tow && !d.boost && (d.temperatureF??NORMAL_TEMP)<WARM_TEMP && !d.overheated)) d=null;
  panel.classList.toggle("hidden", !d);
  if (!d) return;
  const mode = d.remaining > 0 ? "active" : d.charge === 1 ? "ready" : "draft";
  const label=panel.querySelector?.(".draft-label")??panel.firstElementChild;
  if (panel.dataset.mode !== mode) {
    panel.dataset.mode = mode;
    label.textContent = mode === "active" ? "SLINGSHOT" :
      mode === "ready" ? "SLINGSHOT READY" : "DRAFT";
  }
  const temperature=String(Math.round(d.temperatureF??NORMAL_TEMP));
  const heat=d.overheated?"hot":d.temperatureF>=WARM_TEMP?"warning":"normal";
  if(panel.dataset.temperature!==temperature||panel.dataset.heat!==heat){
    panel.dataset.temperature=temperature;
    panel.dataset.heat=heat;
    const indicator=panel.querySelector?.(".engine-temp");
    if(indicator){
      indicator.textContent=(heat==="hot"?"HOT ":"TEMP ")+temperature+"°F";
      indicator.setAttribute("aria-label",`Engine ${temperature}°F${heat==="hot"?", 5 mph speed penalty":""}`);
    }
  }
  const proportion = d.remaining > 0 ? d.remaining / d.duration : d.boost?d.charge:d.strength;
  const percent = Math.round(100 * proportion);
  if (panel.dataset.value !== String(percent)) {
    panel.dataset.value = String(percent);
    panel.style.setProperty("--fill", percent + "%");
    panel.lastElementChild.setAttribute("aria-valuenow", String(percent));
  }
}
