// Moonshine Run, Revision 4. Isolated original procedural asset; metres and Three.js r170.
// Mature sugar maple: an asymmetric crown of small volumetric leaf boughs on curved, tapered limbs.
const TAU = 2 * Math.PI;
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const mul = (a, t) => a.map(x => x * t);
const lerp = (a, b, t) => add(a, mul(sub(b, a), t));
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const length = a => Math.sqrt(dot(a, a));
const unit = a => mul(a, 1 / Math.max(1e-6, length(a)));

function buffer() { return {positions: [], normals: [], uv: [], color: [], indices: []}; }
function mesh(h, group, data, material, useColors = false) {
  const {T} = h, geometry = new T.Geometry();
  geometry.setAttribute('position', new T.Attribute(new Float32Array(data.positions), 3));
  geometry.setAttribute('uv', new T.Attribute(new Float32Array(data.uv), 2));
  geometry.setAttribute('normal', new T.Attribute(new Float32Array(data.normals), 3));
  if (useColors) geometry.setAttribute('color', new T.Attribute(new Float32Array(data.color), 3));
  geometry.setIndex(data.indices);
  return h.mesh(group, geometry, material);
}

function barkMap(h) {
  const map = h.tex('moonshine-maple-v4-weathered-bark', 512, 1024, (c, W, H) => {
    const r = h.rng(72983);
    c.fillStyle = '#6b6154'; c.fillRect(0, 0, W, H);
    // Overlapping, irregular grey-brown plates over fine exposed russet bark.
    for (let n = 0; n < 10000; n++) {
      const x = r()*W, y = r()*H, w = 1+r()*6, h = 3+r()*17;
      c.fillStyle = ['#baa58a28','#332e2e2b','#a3846829','#b7bab027'][n%4];
      c.fillRect(x, y, w, h);
    }
    for (let n = 0; n < 28; n++) {
      const start = n*W/28 + r()*12, points = [];
      let x = start;
      for (let y = -30; y <= H+28; y += 22 + r()*32) {
        x += (r()-.5)*19 + (start-x)*.25;
        points.push([x, y]);
      }
      const stroke = (color, width, dx) => {
        c.strokeStyle = color; c.lineWidth = width; c.lineJoin = 'round';
        c.beginPath(); for (let k = 0; k < points.length; k++) {
          const [x,y] = points[k]; k ? c.lineTo(x+dx,y) : c.moveTo(x+dx,y);
        } c.stroke();
      };
      stroke('#80735e95', 11+r()*8, 3); stroke('#3b322c', 2+r()*3, 0);
      stroke('#a899796d', 1.3+r()*2, 4);
      for (let k=2; k<points.length-2; k+=2+Math.floor(r()*4)) {
        const [x,y] = points[k];
        c.strokeStyle = '#43382e85'; c.lineWidth = 1.2+r()*2;
        c.beginPath(); c.moveTo(x,y); c.lineTo(x+3+r()*11,y+10+r()*20); c.lineTo(x+4+r()*8,y+36+r()*22); c.stroke();
      }
    }
    // Broken lichens only in scattered plate recesses, keeping bark quiet at race scale.
    for (let n=0; n<120; n++) {
      const x=r()*W,y=r()*H,k=2+r()*10;
      c.fillStyle = n%2 ? '#acaf8950' : '#82927565';
      c.beginPath(); c.ellipse(x,y,k*.6,k*1.4,r()-.5,0,TAU); c.fill();
    }
  });
  map.wrapS = map.wrapT = h.T.repeat;
  return map;
}

function cubic(p0, p1, p2, p3, t) {
  return p1.map((v,i) => .5*((2*v)+(-p0[i]+p2[i])*t+(2*p0[i]-5*v+4*p2[i]-p3[i])*t*t+(-p0[i]+3*v-3*p2[i]+p3[i])*t*t*t));
}

function addTube(data, points, widths, seed, random, sides = 12) {
  const samples = [], rs = [];
  for (let i=0;i<points.length-1;i++) {
    const p0=points[Math.max(0,i-1)], p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
    const count=Math.max(2,Math.ceil(length(sub(p2,p1))/.8));
    for (let j=0;j<count;j++) {
      const t=j/count; samples.push(cubic(p0,p1,p2,p3,t)); rs.push(widths[i]+(widths[i+1]-widths[i])*t);
    }
  }
  samples.push(points.at(-1)); rs.push(widths.at(-1));
  let u = null, distance = 0;
  const first = data.positions.length/3;
  const noise = Array.from({length:sides}, () => (random()-.5)*.17);
  for(let j=0;j<samples.length;j++) {
    const p=samples[j], tangent=unit(sub(samples[Math.min(samples.length-1,j+1)],samples[Math.max(0,j-1)]));
    if(j) distance += length(sub(p,samples[j-1]));
    if(!u) u=unit(cross(Math.abs(tangent[2])>.85?[1,0,0]:[0,0,1],tangent));
    else u=unit(sub(u,mul(tangent,dot(u,tangent))));
    const v=unit(cross(tangent,u));
    for(let k=0;k<=sides;k++) {
      const a=TAU*k/sides;
      const normal=add(mul(u,Math.cos(a)),mul(v,Math.sin(a)));
      const flute = noise[k%sides] + .047*Math.sin(a*3+seed+j*.18);
      data.positions.push(...add(p,mul(normal,rs[j]*(1+flute))));
      data.normals.push(...normal); data.uv.push(k/sides,distance/15);
    }
  }
  for(let j=0;j<samples.length-1;j++) for(let k=0;k<sides;k++) {
    const a=first+j*(sides+1)+k, b=a+1, c=a+sides+1, d=c+1;
    data.indices.push(a,b,c,b,d,c);
  }
}

// Authored palmate silhouette; broad lobes and a soft gradient make the groups read from a distance.
const LEAF = [[0,-1.12],[.13,-.84],[.27,-.94],[.3,-.49],[.48,-.58],[.71,-.78],[.66,-.49],[.95,-.56],[.88,-.33],[1,-.18],[.72,.01],[.48,-.01],[.56,.21],[.76,.43],[.51,.49],[.23,.41],[.05,.68],[-.08,.57],[-.31,.43],[-.59,.52],[-.73,.4],[-.51,.19],[-.48,-.02],[-.79,.04],[-1,-.19],[-.84,-.38],[-.96,-.57],[-.66,-.47],[-.73,-.78],[-.45,-.57],[-.32,-.5],[-.27,-.94],[-.12,-.84]];
const PALETTES = [
  ['#ae4426','#d95425','#ed6426','#fa7831','#ff983d','#ffd470'],
  ['#a9561c','#dc7621','#f68d25','#ffad35','#ffc84e','#ffe18b'],
  ['#a93328','#d43d28','#ef4e2f','#fc6633','#ff8844','#ffac57'],
  ['#b96822','#df9628','#f3af31','#ffc845','#ffdd60','#ffe7a1'],
];

function leaf(c, x, y, s, angle, color, shade) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(s,s);
  const grad=c.createLinearGradient(-.52,-1,.4,.65); grad.addColorStop(0,color); grad.addColorStop(.76,color); grad.addColorStop(1,shade);
  c.fillStyle=grad; c.beginPath(); LEAF.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath(); c.fill();
  c.strokeStyle='#76471b65'; c.lineWidth=.045;c.beginPath(); c.moveTo(0,.76);c.lineTo(0,-.99);c.moveTo(0,.25);c.lineTo(-.76,-.41);c.moveTo(0,.24);c.lineTo(.78,-.4);c.moveTo(0,.54);c.lineTo(.5,.29);c.moveTo(0,.54);c.lineTo(-.45,.29);c.stroke();
  c.restore();
}

function leafSpray(h, paletteIndex) {
  return h.tex('moonshine-maple-v4-sugar-leaf-spray-'+paletteIndex, 512, 512, (c,W,H)=>{
    const r=h.rng(44011+paletteIndex*734), palette=PALETTES[paletteIndex];
    c.clearRect(0,0,W,H);
    // A short branchlet carries smaller, overlapping leaves with open jagged edges.
    const places = [];
    for(let i=0;i<17;i++) {
      const a=i*2.39996+r()*.5, radius=30+Math.sqrt(i/16)*136;
      places.push([W*.5+Math.cos(a)*radius, H*.5+Math.sin(a)*radius*.85, 36+r()*35, a+r()*.8]);
    }
    for(const [x,y,s,a] of places) {
      const col=1+Math.floor(r()*5);
      leaf(c,x,y,s,a,palette[col],palette[Math.max(0,col-2)]);
    }
    for(let i=0;i<5;i++) {
      const a=r()*TAU, radius=r()*85;
      const col=2+Math.floor(r()*4);
      leaf(c,W*.5+Math.cos(a)*radius,H*.5+Math.sin(a)*radius,40+r()*24,a,palette[col],palette[Math.max(0,col-2)]);
    }
  });
}

function randomUnit(r) {
  const y=2*r()-1,a=r()*TAU,s=Math.sqrt(1-y*y);
  return [s*Math.cos(a),y,s*Math.sin(a)];
}
function makeCard(data, center, normal, span, aspect, roll, brightness) {
  const tangent=unit(cross(Math.abs(normal[1])>.93?[1,0,0]:[0,1,0],normal));
  const bitangent=unit(cross(normal,tangent));
  const u=add(mul(tangent,Math.cos(roll)),mul(bitangent,Math.sin(roll)));
  const v=add(mul(tangent,-Math.sin(roll)),mul(bitangent,Math.cos(roll)));
  const first=data.positions.length/3;
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let j=0;j<4;j++) {
    const [x,y]=corners[j];
    const point=add(center,add(mul(u,x*span*.5),mul(v,y*span*aspect*.5)));
    data.positions.push(...point); data.uv.push((x+1)*.5,(y+1)*.5);
    data.normals.push(...normal); data.color.push(brightness,brightness*.98,brightness*.93);
  }
  data.indices.push(first,first+1,first+2,first,first+2,first+3);
}

// Crown elements are supported by real forks, but irregular overlapping groups keep branch anatomy readable.
// Each lobe has its own spatial envelope and palette so the tree has coherent patches of autumn colour.
const SCAFFOLD = [
  {points:[[-.3,5.6,.15],[-2.7,7.8,1.5],[-5.8,9.5,2.2],[-8.9,12,3.5],[-11.3,14.9,3.9]], radii:[.68,.55,.36,.18,.045], lobes:[{p:[-11.1,15.9,4.6],r:[3.1,2.4,2.6],style:2},{p:[-13,18.3,1.2],r:[2.8,2.5,2.8],style:0},{p:[-8.1,17.3,6.8],r:[3.4,2.3,2.7],style:0}]},
  {points:[[0,7.3,.2],[3.1,8.8,.45],[5.8,10.3,-.2],[8.3,12.7,-1.2],[11.9,14.7,-2.7]], radii:[.76,.53,.35,.17,.04],lobes:[{p:[12.7,15.7,-2.1],r:[2.8,2.6,2.8],style:2},{p:[8.8,17.5,1.6],r:[3.4,2.8,2.8],style:1},{p:[10.6,20,-4.7],r:[3.3,2.6,3.2],style:1}]},
  {points:[[.35,9.2,.15],[.1,11.3,2.6],[1.9,13.2,4.8],[4,16.4,6.9],[6.2,19.5,7.8]],radii:[.56,.42,.28,.12,.035],lobes:[{p:[4.1,17.5,8.4],r:[3.7,2.3,2.7],style:2},{p:[7.1,20.2,8.1],r:[3.3,2.6,2.8],style:0},{p:[.8,21,6],r:[3.7,2.8,3],style:1}]},
  {points:[[.6,10.4,-.2],[-1.5,13,-2.3],[-2.8,14.6,-4.9],[-5.6,17.2,-6.8],[-8.5,20,-6.1]],radii:[.58,.43,.27,.13,.035],lobes:[{p:[-8.9,20.8,-6.3],r:[3.4,2.7,3],style:3},{p:[-6.3,17.2,-8.5],r:[3,2.2,2.5],style:0},{p:[-3.8,22.2,-5.7],r:[3.2,2.7,3],style:1}]},
  {points:[[.6,12.0,.05],[2.5,14.8,-1.5],[4.8,16.3,-3.8],[6.7,19.4,-4.25],[8.2,23.5,-3.2]],radii:[.47,.32,.23,.13,.035],lobes:[{p:[8.7,23.7,-3.1],r:[3.6,3,3.3],style:3},{p:[4.2,22.8,-6.1],r:[3.3,2.5,2.8],style:1}]},
  {points:[[.6,13.7,-.1],[-2.3,15.2,2.3],[-4.8,17.8,3.8],[-6.3,21.3,3.9],[-7.3,23.3,2.4]],radii:[.47,.34,.21,.1,.035],lobes:[{p:[-6.8,23.8,2.4],r:[3.6,2.7,3.2],style:1},{p:[-10.5,21,1.7],r:[3.1,2.6,3.4],style:0},{p:[-3.2,19,3.5],r:[3.1,2.6,2.9],style:2}]},
  {points:[[.9,14.5,-.45],[.3,17.5,-3.0],[.5,20.1,-3.6],[2,23.2,-3],[1.8,25.1,-3.2]],radii:[.39,.29,.17,.09,.025],lobes:[{p:[2.1,25.8,-2.4],r:[3.2,2.2,3.3],style:3},{p:[-1.1,23.9,-3.8],r:[3.3,2.7,3.2],style:1}]},
  {points:[[1.1,16.25,-.35],[2,18.7,.9],[4.8,20.7,2.9],[5.6,23.8,4]],radii:[.33,.24,.13,.025],lobes:[{p:[6.2,24.4,4.1],r:[3.2,2.5,2.9],style:1},{p:[2.1,24.6,3],r:[3.1,2.7,3.2],style:3}]},
];

function leafLobe(lobe, buffers, r) {
  const {p,r:rad,style}=lobe;
  const volume = rad[0]*rad[1]*rad[2];
  const count=Math.ceil(volume*9.2);
  for(let i=0;i<count;i++) {
    const tip=randomUnit(r);
    const radial=.28+.73*Math.pow(r(),.44);
    const lobiness=1 + .10*Math.sin(tip[0]*5+tip[2]*4) + .07*Math.cos(tip[1]*6-tip[2]*6);
    const delta=tip.map((v,k)=>v*rad[k]*radial*lobiness);
    const center=add(p,delta);
    // Near horizontal and oblique branchlets in a true 3D cloud, not upright billboard fans.
    const tilt=randomUnit(r);
    const normal=unit([tilt[0],Math.abs(tilt[1])+.30,tilt[2]]);
    const span=1.24+r()*.91;
    const brightness=.75+.17*radial+.12*(delta[1]/rad[1]+1)*.5+r()*.10;
    const chosen = r()<.96 ? style : (style+ (r()<.5?1:3))%4;
    makeCard(buffers[chosen],center,normal,span,.65+r()*.3,r()*TAU,brightness);
  }
}

function buildMaple(h) {
  const group=h.group(), T=h.T, r=h.rng(38887);
  const bark=barkMap(h);
  const woody=new T.Phong({map:bark,bumpMap:bark,bumpScale:.14,color:0xf2e3d1,shininess:5,specular:0x26221e});
  const wood=buffer(), leafBuffers=PALETTES.map(buffer);
  const stem=[[-.14,-.35,0],[.06,1.05,.07],[.25,3.3,.2],[-.25,5.4,.18],[-.1,7.3,.16],[.38,9.2,.18],[.53,11.35,-.05],[.58,13.6,-.02],[1.1,16.25,-.35],[.87,18.5,-.32],[.25,20.4,-.7],[.4,22.95,-1.02]];
  addTube(wood,stem,[1.64,1.28,1.06,.93,.84,.76,.65,.52,.36,.27,.14,.035],7,r,16);
  const rootEnds=[[-2.7,-.27,.4],[-1.6,-.24,-2.5],[.9,-.31,-2.9],[2.8,-.25,-.65],[1.9,-.28,2.1],[-.7,-.22,2.8]];
  for(let i=0;i<rootEnds.length;i++) {
    const tip=rootEnds[i], a=mul(tip,.5);
    addTube(wood,[[.04,.96+(i%3)*.22,.06],[a[0],.36+(i%2)*.13,a[2]],tip],[.57+(i%3)*.07,.34,.045],40+i,r,11);
  }
  for(let i=0;i<SCAFFOLD.length;i++) {
    const {points,radii,lobes}=SCAFFOLD[i];
    addTube(wood,points,radii,20+i,r,13);
    for(let j=0;j<lobes.length;j++) {
      const lobe=lobes[j], start=points[Math.min(points.length-2, 2+(j%2))];
      const p=lobe.p, offset=[(r()-.5)*1.7,.4+r()*.75,(r()-.5)*1.9];
      const end=add(p,[0,-.5,0]);
      const mid=add(lerp(start,end,.51),offset);
      addTube(wood,[start,mid,end],[.24+(j===0?.04:0),.125,.025],60+i*5+j,r,9);
      for(let k=0;k<4;k++) {
        const angle=r()*TAU;
        const tip=[p[0]+Math.cos(angle)*lobe.r[0]*.58,p[1]+.25+r()*lobe.r[1]*.48,p[2]+Math.sin(angle)*lobe.r[2]*.65];
        addTube(wood,[lerp(mid,end,.42+r()*.32),lerp(end,tip,.38),tip],[.077,.045,.009],130+i*16+j*4+k,r,7);
      }
      leafLobe(lobe,leafBuffers,r);
    }
  }
  // One shorter lateral spur creates an asymmetric, low front edge, leaving a visible fork gap under the right crown.
  const spur=[[-.18,7.5,.16],[-2.2,9.1,1.6],[-3.1,11.1,4.6],[-3.9,13.3,6.3]];
  addTube(wood,spur,[.37,.26,.14,.025],144,r,10);
  leafLobe({p:[-4.6,14.9,6.8],r:[2.7,2.1,2.6],style:2},leafBuffers,r);
  addTube(wood, [[5.8,10.3,-.2],[6.4,12.8,1.9],[8.2,14.7,3.9]], [.105,.07,.018],145,r,8);
  leafLobe({p:[8.7,15.3,4.0],r:[1.9,1.45,1.85],style:2},leafBuffers,r);
  addTube(wood, [[-5.8,9.5,2.2],[-6.9,11.2,3.9],[-9.1,13.2,5.5]], [.12,.066,.018],146,r,8);
  leafLobe({p:[-9.5,13.9,5.6],r:[1.9,1.55,1.75],style:0},leafBuffers,r);
  mesh(h,group,wood,woody);
  leafBuffers.forEach((data,i)=>{
    const mat=new T.Lit({map:leafSpray(h,i),color:0xfffaee,emissive:0x722607,emissiveIntensity:.23,vertexColors:true,alphaTest:.42,side:T.double});
    mesh(h,group,data,mat,true);
  });
  return group;
}

export default {id:'maple',name:'Old-growth autumn sugar maple, Rev 4',tier:'A',zone:'Featured Appalachian autumn woodland',distance:92,offset:29,yaw:.16,build:buildMaple};

