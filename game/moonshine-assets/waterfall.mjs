// Original procedural artwork and geometry, authored for the isolated Moonshine
// Run revision-four proof. Dimensions are in metres.
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

function hash(x, y, seed) {
  let i = Math.imul(x + 1389, 1597334677) ^ Math.imul(y + 479, 3812015801) ^ Math.imul(seed, 1664525);
  i = Math.imul(i ^ (i >>> 16), 2246822519);
  return ((i ^ (i >>> 13)) >>> 0) / 4294967295;
}

function noise(x, y, seed) {
  const i = Math.floor(x), j = Math.floor(y);
  const u = smooth(x - i), v = smooth(y - j);
  return lerp(lerp(hash(i, j, seed), hash(i + 1, j, seed), u),
    lerp(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), u), v);
}

function fractal(x, y, seed) {
  return .55 * noise(x, y, seed) + .27 * noise(x * 2.1, y * 2.1, seed + 19)
    + .13 * noise(x * 4.3, y * 4.3, seed + 43) + .05 * noise(x * 9.8, y * 9.8, seed + 57);
}

function makeMesh(h, g, vertices, uvs, faces, material, colors = null) {
  const geo = new h.T.Geometry();
  geo.setAttribute('position', new h.T.Attribute(new Float32Array(vertices), 3));
  geo.setAttribute('uv', new h.T.Attribute(new Float32Array(uvs), 2));
  if (colors) geo.setAttribute('color', new h.T.Attribute(new Float32Array(colors), 3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return h.mesh(g, geo, material);
}

function cliffTexture(h) {
  // Pale quartz veins, weathered slate/ochre stone and irregular darker
  // seams. Broad mineral colours and joints precede the smaller grain.
  return h.tex('rev4-appalachian-schist', 1024, 1024, (c, w, ht) => {
    const pixels = c.createImageData(w, ht);
    for (let y = 0; y < ht; y++) {
      for (let x = 0; x < w; x++) {
        const u = x / w, v = y / ht;
        const warp = fractal(u * 4.4, v * 3.8, 113);
        const sediment = v * 10.4 + u * 2.9 + 1.55 * noise(u * 4.1, v * 4.9, 62);
        const grain = fractal(u * 23.6 + warp * 2, v * 22.3, 756);
        const broad = fractal(u * 6.3, v * 6.5, 302);
        const shale = noise(u * 3.4, Math.floor(sediment), 162);
        const seam = Math.exp(-Math.pow(Math.sin(Math.PI * sediment) * 11, 2))
          * clamp((noise(u * 17, v * 15, 182) - .23) * 2.3);
        const vein = Math.exp(-Math.pow(Math.sin((sediment + .36) * Math.PI) * 12, 2))
          * clamp((grain - .34) * 2.4);
        const verticalJoint = Math.exp(-Math.pow(Math.sin((u * 12 + warp * 2.7 + v * .7) * Math.PI) * 13, 2))
          * clamp((noise(u * 11, v * 11, 63) - .3) * 2.2);
        const coarse = (grain - .5) * 101 + (broad - .5) * 85 + (shale - .5) * 25;
        const fine = (noise(u * 220, v * 190, 75) - .5) * 34 + (hash(x, y, 19) - .5) * 22;
        const stonePitted = clamp((noise(u * 65, v * 72, 332) - .56) * 3.9);
        const shade = coarse + fine - seam * 35 - verticalJoint * 43 - stonePitted * 32 + vein * 31;
        const warm = clamp((noise(u * 6.1, v * 7.2, 49) - .4) * 1.1);
        const lichen = clamp((fractal(u * 11, v * 12, 97) - .61) * 4.5);
        const k = 4 * (y * w + x);
        pixels.data[k] = 124 + shade + warm * 24 + lichen * 14;
        pixels.data[k + 1] = 120 + shade + warm * 9 + lichen * 24;
        pixels.data[k + 2] = 112 + shade - warm * 5 - lichen * 9;
        pixels.data[k + 3] = 255;
      }
    }
    c.putImageData(pixels, 0, 0);
  });
}

// Deliberately asymmetrical ridge. Central high shoulder, lower broken
// flanks. The profile connects all the way back to a solid landform.
function crest(x) {
  const points = [[-27, 7], [-24, 13], [-20, 20], [-16, 23], [-12, 31],
    [-8, 28], [-5, 35], [-2, 38.5], [2, 38.7], [6, 39.5],
    [10, 33], [14, 34], [18, 28], [21, 19], [24, 14], [27, 7]];
  for (let i = 1; i < points.length; i++) {
    if (x <= points[i][0]) {
      const a = points[i - 1], b = points[i];
      return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0])))
        + .53 * Math.sin(x * 1.46);
    }
  }
  return 7;
}

function front(x, y) {
  const shoulder = 11.4 - y * .28 - Math.pow(Math.abs(x) / 27, 2.5) * 6;
  // Weathered structural beds run diagonally and pinch out at faults.
  const alteredY = y + Math.sin(x * .2) * 1.7 + x * .065;
  const ledges = 2.8 * Math.exp(-(((alteredY - 15.8) / 2.1) ** 2))
    + 1.5 * Math.exp(-(((alteredY - 27) / 1.8) ** 2))
    + 1.2 * Math.exp(-(((alteredY - 5.2) / 2.0) ** 2));
  const ridges = (noise(x * .25, y * .108, 146) - .5) * 4.7
    + (noise(x * .58, y * .25, 387) - .5) * 2.6;
  const fault = (noise(x * .87, y * .085, 719) - .5) * 2.1;
  return shoulder + ledges + ridges + fault;
}

function wetness(x, y) {
  const upper = 1 - Math.abs(x - (1.8 + Math.sin(y * .11) * 1.9)) / 7;
  const lower = 1 - Math.abs(x - (2.0 + Math.sin(y * .25) * 3.1)) / 9.5;
  const seep = 1 - Math.abs(x + 12 - Math.sin(y * .3)) / 2;
  return clamp(Math.max(y > 17 ? upper : lower, seep * .45));
}

function bluff(h, g, stone) {
  const v = [], uv = [], idx = [], colors = [];
  const columns = 59, rows = 33, stride = columns + 1;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const x = lerp(-27, 27, i / columns);
      const y = lerp(-6.5, crest(x), j / rows);
      const z = front(x, y);
      const wet = wetness(x, y), shadow = .89 + .11 * noise(x * .54, y * .39, 171);
      const patch = clamp((fractal(x * .19, y * .21, 491) - .53) * 4.9);
      const moss = patch * (1 - wet * .7);
      v.push(x, y, z);
      uv.push((x + 27) / 54, (y + 6.5) / 46);
      colors.push(shadow * (1 - wet * .38 - moss * .39),
        shadow * (1 - wet * .27 - moss * .19), shadow * (1 - wet * .22 - moss * .55));
    }
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const a = j * stride + i, b = a + 1, c = a + stride, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  makeMesh(h, g, v, uv, idx, stone, colors);

  // Ridge cap: solid receding hillside rather than a paper-thin cliff.
  const capV = [], capUV = [], capI = [];
  for (let j = 0; j <= 8; j++) {
    for (let i = 0; i <= columns; i++) {
      const x = lerp(-27, 27, i / columns);
      const t = j / 8, high = crest(x);
      const y = lerp(high, -6.5, t * t) + Math.sin(t * Math.PI) * noise(x * .33, t * 5, 259) * 2.4;
      const z = lerp(front(x, high), -23 - 3 * Math.sin(x * .21), t);
      capV.push(x, y, z);
      capUV.push((x + 27) / 54, t);
    }
  }
  for (let j = 0; j < 8; j++) for (let i = 0; i < columns; i++) {
    const a = j * stride + i, b = a + 1, c = a + stride, d = c + 1;
    capI.push(a, b, c, b, d, c);
  }
  const capMaterial = new h.T.Phong({ color: 0xb7b398, map: stone.map, bumpMap: stone.map,
    bumpScale: .36, shininess: 5, side: h.T.double });
  makeMesh(h, g, capV, capUV, capI, capMaterial);

  // Tapered closed ends connect the shoulder to the ground.
  for (const x of [-27, 27]) {
    const verts = [x, -6.5, front(x, -6.5), x, crest(x), front(x, crest(x)), x, -6.5, -23];
    makeMesh(h, g, verts, [0, 0, .5, 1, 1, 0], [0, 1, 2], capMaterial);
  }
}

function talus(h, g, x, y, z, sx, sy, sz, seed, material) {
  const v = [], uv = [], idx = [], N = 11, M = 5;
  const r = h.rng(seed), offset = r() * TAU;
  const lopsided = Array.from({length: N}, () => .68 + r() * .50);
  for (let j = 0; j <= M; j++) {
    const q = j / M, radius = [.49,.94,1,.88,.65,.28][j];
    for (let i = 0; i <= N; i++) {
      const a = i % N * TAU / N + offset;
      const bulge = lopsided[i % N] * radius * (.88 + .19 * Math.sin(j * 1.7 + i * 1.3 + seed));
      v.push(x + sx * Math.cos(a) * bulge + sy * .11 * (q - .6),
        y + sy * q + sy * .12 * Math.sin(a * 2 + seed) * radius,
        z + sz * Math.sin(a) * bulge);
      uv.push(i / N, q);
    }
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const top = v.length / 3;
  v.push(x, y + sy * 1.04, z);
  uv.push(.5, 1);
  for (let i = 0; i < N; i++) idx.push(M * (N + 1) + i, top, M * (N + 1) + i + 1);
  return makeMesh(h, g, v, uv, idx, material);
}

function waterTexture(h, seed) {
  const map = h.tex('rev4-water-stream-' + seed, 384, 768, (c, w, ht) => {
    // Longitudinal turbulent channels, finer broken white aeration,
    // and feathered edges. Vertical repeat uses a periodic coordinate.
    const pixels = c.createImageData(w, ht);
    const rng = h.rng(seed), channels = Array.from({length: 19}, () =>
      [rng(), .009 + rng() * .042, .12 + rng() * .59, rng() * TAU]);
    for (let y = 0; y < ht; y++) {
      const t = y / (ht - 1), s = Math.sin(t * TAU), q = Math.cos(t * TAU);
      for (let x = 0; x < w; x++) {
        const u = x / (w - 1);
        let ridges = 0;
        for (const [origin, width, amp, phase] of channels) {
          const center = origin + .013 * Math.sin(t * TAU * 2 + phase) + .008 * Math.sin(t * TAU * 5 + phase);
          const broken = .24 + .76 * noise(u * 6 + phase, 1.5 * s + 1.5 * q, seed+7);
          ridges += amp * broken * Math.exp(-(((u - center) / width) ** 2));
        }
        const ripple = fractal(u * 22 + .22 * s, q * 2.5 + s * 3.5, seed);
        const coarseFoam = clamp((fractal(u * 9, 3.9 * s + 2.6 * q, seed + 21) - .37) * 2.9);
        const shreddedFoam = clamp((noise(u * 75, q * 5.5 + s * 7.1, seed + 107) - .48) * 3.1);
        const white = clamp(.19 + ridges * .53 + ripple * .39 + coarseFoam * .38 + shreddedFoam * .22 + (hash(x, y, seed) - .5) * .09);
        const body = .42 + .25 * fractal(u * 7, q, seed + 42);
        const edge = smooth(clamp(Math.min(u, 1 - u) * (4.5 + ripple * 7)));
        const k = 4 * (y * w + x);
        pixels.data[k] = lerp(64 + body * 70, 240, white);
        pixels.data[k + 1] = lerp(121 + body * 61, 250, white);
        pixels.data[k + 2] = lerp(132 + body * 62, 252, white);
        pixels.data[k + 3] = Math.floor(255 * edge * (.69 + white * .31));
      }
    }
    c.putImageData(pixels, 0, 0);
  });
  map.wrapT = h.T.repeat;
  return map;
}

function waterTongue(h, g, rows, material, seed) {
  const v = [], uv = [], idx = [], N = 22, stride = N + 1;
  let length = 0;
  for (let j = 0; j < rows.length; j++) {
    if (j) length += Math.hypot(rows[j][0] - rows[j - 1][0], rows[j][1] - rows[j - 1][1], rows[j][2] - rows[j - 1][2]);
    const [cx, cy, centerZ, width] = rows[j];
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = u * 2 - 1;
      const variation = Math.sin(u * TAU * 2.2 + seed + cy * .23);
      const x = cx + p * width * .5 + .25 * variation * (Math.abs(p) ** 2);
      const y = cy + .11 * Math.sin(u * 11 + cy * .63);
      // Prevent dry rock from piercing the falling sheet. Its thicker center
      // bows out in the free drop, while edges feather to the rock wall.
      const z = Math.max(centerZ + .19 * variation + (1 - p * p) * .44, front(x, y) + .26);
      v.push(x, y, z);
      uv.push(u, 1 - length / 15);
    }
  }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) {
    const a = j * stride + i, b = a + 1, c = a + stride, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const sheet = makeMesh(h, g, v, uv, idx, material);
  sheet.castShadow = false;
  sheet.receiveShadow = true;
  return sheet;
}

function poolArt(h) {
  return h.tex('rev4-plunge-pool', 768, 512, (c, w, ht) => {
    const pixels = c.createImageData(w, ht);
    for (let y = 0; y < ht; y++) for (let x = 0; x < w; x++) {
      const u = x / w, v = y / ht;
      const distance = Math.hypot((u - .52) * 1.2, (v - .64) * 1.72);
      const edge = clamp((distance - .31) * 2.8);
      const eddy = fractal(u * 12, v * 25, 35);
      const glint = clamp((noise(u * 13, v * 68, 712) - .65) * 7) * .32;
      const aeration = Math.exp(-distance * distance * 39) * (.22 + eddy * .65);
      const ripple = glint + aeration;
      const k = 4 * (y * w + x);
      pixels.data[k] = lerp(18 + 33 * edge, 192, ripple);
      pixels.data[k+1] = lerp(84 + 29 * edge, 225, ripple);
      pixels.data[k+2] = lerp(91 + 6 * edge, 213, ripple);
      pixels.data[k+3] = 255;
    }
    c.putImageData(pixels, 0, 0);
  });
}

function bankTurf(h) {
  return h.tex('rev4-grassy-bank-skirt', 512, 512, (c,w,ht) => {
    const pixels = c.createImageData(w,ht);
    for (let y=0;y<ht;y++) for (let x=0;x<w;x++) {
      const u=x/(w-1),v=y/(ht-1);
      const radius=Math.hypot((u-.5)*66/19,(v-.5)*48/14);
      const patches=fractal(u*17,v*16,221);
      const grass=clamp((radius-.96+(patches-.5)*.18)*3.1);
      const value=(patches-.5)*49 + (hash(x,y,316)-.5)*20;
      const blade=clamp((noise(u*95,v*117,87)-.58)*3.0)*23;
      const k=4*(y*w+x);
      pixels.data[k]=lerp(103,117,grass)+value+blade*.52;
      pixels.data[k+1]=lerp(96,161,grass)+value+blade;
      pixels.data[k+2]=lerp(62,38,grass)+value*.55+blade*.24;
      pixels.data[k+3]=255;
    }
    c.putImageData(pixels,0,0);
  });
}

function basin(h, g, material, shore, stone) {
  const n = 61, v = [], uv = [], idx = [];
  const boundary = a => 1 + .11 * Math.sin(a * 3 + .5) + .07 * Math.cos(a * 8 - .7);
  // Downsloped shore ring: rising dry bank outside the water and gently
  // submerged stone along the interior. No floating rectangular pool.
  const rings = [0, .38, .73, .94, 1.04, 1.13, 1.24, 1.40, 1.50];
  for (let j = 0; j < rings.length; j++) {
    const radius = rings[j];
    for (let i = 0; i <= n; i++) {
      const a = i / n * TAU;
      const x = Math.cos(a) * 19 * radius * boundary(a);
      const z = 14 + Math.sin(a) * 14 * radius * boundary(a);
      const lift = [.22,.22,.22,.22,.33,.18,-.35,-1.85,-4.5][j];
      v.push(x, lift, z);
      uv.push(.5 + x / 48, .5 + (z - 14) / 34);
    }
  }
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const water = makeMesh(h, g, v, uv, idx, material);
  water.castShadow = false;
  const bankI = [];
  for (let j = 3; j < 4; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
    bankI.push(a, b, c, b, d, c);
  }
  makeMesh(h, g, v, uv, bankI, shore);
  // Irregular grass/soil shoulder grades the pool through the surrounding
  // landscape. Its final ring is buried, and the narrower exposed section
  // is deliberately shallow rather than a raised circular stone wall.
  const turfI=[],turfUV=[];
  for (let k=0;k<v.length;k+=3) turfUV.push(.5+v[k]/66,.5+(v[k+2]-14)/48);
  for (let j=4;j<8;j++) for (let i=0;i<n;i++) {
    const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;
    turfI.push(a,b,c,b,d,c);
  }
  const turf = new h.T.Lit({color:0xe8f0bf,map:bankTurf(h),side:h.T.double});
  makeMesh(h,g,v,turfUV,turfI,turf);
  const rocks = [[-17,14,5,2.6,2.5],[-18,20,2.3,1.7,2.1],[-12,24,3.2,1.6,2.3],
    [13,25,2.1,1.5,2.5],[17,18,3.4,2.1,3.2],[20,7,3,2.5,4],[-22,5,4,3,3.1],
    [-19,2,4.1,4.9,5.2],[20,3,4.7,4.1,4.7],[20,11,2.4,2.6,2.8],
    [-9,23,1.2,1.3,1.6],[15,22,1.9,1.1,2.4],[14,10,2.7,1.8,3.4]];
  rocks.forEach(([x,z,sx,sy,sz], i) => talus(h,g,x,-.5,z,sx,sy,sz,176+i*47,stone));
}

function foamArt(h) {
  return h.tex('rev4-whitewater-impact', 256, 192, (c,w,ht) => {
    const pixels = c.createImageData(w, ht);
    for (let y = 0; y < ht; y++) for (let x = 0; x < w; x++) {
      const u = (x / w - .5) * 2, v = (y / ht - .5) * 2;
      const radius = Math.hypot(u, v);
      const turbulent = fractal(u * 8 + 27, v * 14 + 28, 79);
      const fringe = clamp((1.03 - radius + (turbulent - .5) * .40) * 3.2);
      const alpha = fringe * clamp((turbulent - .24) * 1.9) * .8;
      const k = 4 * (y * w + x);
      pixels.data[k] = 221 + 34 * turbulent;
      pixels.data[k+1] = 238 + 17 * turbulent;
      pixels.data[k+2] = 238 + 17 * turbulent;
      pixels.data[k+3] = 255 * alpha;
    }
    c.putImageData(pixels, 0, 0);
  });
}

function mistArt(h) {
  return h.tex('rev4-drifting-mist', 128, 128, (c,w,ht) => {
    const pixels = c.createImageData(w, ht);
    for (let y = 0; y < ht; y++) for (let x = 0; x < w; x++) {
      const u = (x / w - .5) * 2, v = (y / ht - .5) * 2;
      const radius = Math.hypot(u, v), eddy = fractal(u * 3 + 10, v * 4 + 10, 31);
      const alpha = clamp(1 - radius * 1.05) ** 1.6 * (.36 + eddy);
      const k = 4 * (y * w + x);
      pixels.data[k] = 222; pixels.data[k+1] = 238; pixels.data[k+2] = 238;
      pixels.data[k+3] = 255 * alpha;
    }
    c.putImageData(pixels,0,0);
  });
}

function shrubTexture(h) {
  return h.tex('rev4-laurel-spray', 256, 256, (c,w,ht) => {
    const rng = h.rng(359);
    const leaves = ['#2e492c','#394f2b','#4a6b2f','#5b7333','#6f8d42','#8caa54','#aebc61'];
    c.clearRect(0,0,w,ht);
    for (let n = 0; n < 165; n++) {
      const a = rng()*TAU, r = Math.sqrt(rng()), x = w*.5 + Math.cos(a)*r*w*.43,
        y = ht*.53 + Math.sin(a)*r*ht*.39;
      const radius = 5 + rng()*11;
      c.save(); c.translate(x,y); c.rotate(a+.65*(rng()-.5));
      c.fillStyle = leaves[Math.floor(rng()*leaves.length)];
      c.beginPath(); c.moveTo(0,-radius*1.5); c.bezierCurveTo(radius*.7,-radius*.7,radius*.7,radius*.6,0,radius*1.2);
      c.bezierCurveTo(-radius*.55,radius*.6,-radius*.55,-radius*.6,0,-radius*1.5); c.fill();
      c.strokeStyle='#d0bd7760'; c.lineWidth=.8; c.beginPath(); c.moveTo(0,radius); c.lineTo(0,-radius); c.stroke();
      c.restore();
    }
  });
}

function buildFalls(h) {
  const g = h.group(), T = h.T, stoneArt = cliffTexture(h);
  const stone = new T.Phong({color:0xe8e5e0,map:stoneArt,bumpMap:stoneArt,bumpScale:.71,
    shininess:8,specular:0x303329,vertexColors:true,side:T.double});
  const dryStone = new T.Phong({color:0xdedbd2,map:stoneArt,bumpMap:stoneArt,bumpScale:.65,
    shininess:6,specular:0x272a21,side:T.double});
  const dampStone = new T.Phong({color:0x8d8a81,map:stoneArt,bumpMap:stoneArt,bumpScale:.38,
    shininess:16,specular:0x525854,side:T.double});
  const shore = new T.Phong({color:0x989477,map:stoneArt,bumpMap:stoneArt,bumpScale:.28,
    shininess:7,side:T.double});
  const pool = new T.Phong({color:0xc5f1ea,map:poolArt(h),shininess:57,
    specular:0xa2c6bd,emissive:0x0c2929,emissiveIntensity:.18,side:T.double});
  bluff(h,g,stone);
  basin(h,g,pool,shore,dryStone);

  // Broad secondary outcrops have differing shapes and heights and overlap
  // the wall to form a coherent broken talus. Avoid stacking rock discs.
  const rng = h.rng(73);
  const outcrops = [[-22,-1,3.8,6.4,8.8,4.2],[-17,-1,5.7,7.7,15.6,4.5],
    [-12,7,6.6,4.8,9.9,3.2],[16,1,5.1,6.5,13.9,4.8],[22,-1,2.9,5.8,10,4.8],
    [11,14,front(11,14)-1.4,4.8,4.2,2.4],[-11,15,front(-11,15)-1.8,3.9,6.7,2.4],
    [8,1,front(8,1)-.9,3.8,2.6,3.2]];
  outcrops.forEach(([x,y,z,sx,sy,sz],i) => talus(h,g,x,y,z,sx,sy,sz,283+i*66,i%3===1?dampStone:dryStone));

  // One substantial upper cascade widens briefly, hits a projecting wet
  // shelf and splits around its central spur. A smaller runoff hugs the
  // shaded left fault. The stream is gravity-directed and non-symmetrical.
  const mats = [];
  for (let i=0;i<3;i++) {
    const map = waterTexture(h,810+i*109);
    mats.push(new T.Phong({color: i===2?0xadcac5:0xc0d9d9,map,
      shininess:22,specular:0x597f7c,emissive:0xa5c6c9,emissiveMap:map,emissiveIntensity:.28,
      transparent:true,alphaTest:.045,depthWrite:false,side:T.double}));
  }
  const upper = [
    [2,38.85,-.8,4.0],[2.2,38.6,1.9,5.8],[1.8,37.5,2.9,6.7],
    [1.4,35.8,3.2,7.3],[.9,33,4.0,7.1],[.45,30,4.9,6.4],
    [.2,27,5.8,6.4],[.6,24,6.7,7.6],[1.0,21.1,7.9,8.9],
    [1.7,18.5,9.4,10.4],[2.2,17.15,11.15,11.8],
    [2.5,15.7,12.7,12.5],[3.3,13.2,13.4,11.2],
    [3.5,10.7,13.8,9.8],[3.3,8.1,14.0,10.4],
    [3.1,5.6,14.2,10.6],[2.8,3.1,14.7,12.1],
    [2.5,.6,15.5,13.0],
  ];
  waterTongue(h,g,upper,mats[0],3.8);
  waterTongue(h,g,[
    [-1.5,16.6,11.1,3.7],[-2.2,14.6,12.3,4.3],[-2.9,11.3,12.7,4.0],
    [-3.4,8.1,13.5,4.5],[-3.6,4.6,14.3,4.0],[-3.6,.55,15.0,5.1]
  ],mats[1],7);
  waterTongue(h,g,[
    [-11.7,29.3,2.6,1.4],[-12.3,27.4,4.2,2.1],[-12.1,24.5,5.1,1.6],
    [-12.5,20.2,6.5,1.2],[-12.2,17.1,7.8,2.2],[-10.9,14,9.0,2.1],
    [-10,11.8,10.3,2.5],[-9.7,7.8,11.7,2.0],[-9.1,4.1,12.9,2.4],
    [-8.3,.47,14.6,3.1]
  ],mats[2],2.3);

  // Appalachian mountain laurel and moss clump at actual rock/shelf
  // surfaces. Their outline is a layered leaf illustration rather than a
  // green disc, and their feet are sunk into the weathered soil.
  const bushes = new T.Lit({ map:shrubTexture(h),color:0xd7dbac,side:T.double,alphaTest:.48 });
  const sites = [[-21,14],[-16,23],[-9,29],[-5,34],[7,36],[11,31],[15,31],[22,13],
    [-19,9],[-15,15],[13,12],[17,17],[-20,3],[17,3],[20,5]];
  for (const [x,y] of sites) {
    const z = front(x,y)+.14;
    for (let k=0;k<3;k++) {
      const size = 2.2 + rng()*2;
      const plant = h.face(g,size*1.45,size,x+(rng()-.5)*2.4,y+size*.16,z+(rng()-.5)*1.2,bushes,k*TAU/3+rng()*.8);
      plant.rotation.x = (rng()-.5)*.9;
    }
  }
  // Several low sprigs between bank rocks support the shoreline.
  for (const [x,z] of [[-16,19],[-13,25],[-20,11],[18,18],[19,12],[13,25]]) {
    for (let i=0;i<3;i++) {
      const size=1.6+rng()*1.5;
      const plant=h.face(g,size*1.3,size,x+(rng()-.5)*2,.45+size*.28,z+(rng()-.5)*1.5,bushes,rng()*TAU);
      plant.rotation.z=(rng()-.5)*.5;
    }
  }

  const foam = new T.Basic({map:foamArt(h),transparent:true,depthWrite:false,side:T.double,color:0xffffff,opacity:.95});
  const horizontal = [];
  for (const [x,y,z,w,depth] of [[2,.33,16.3,15,9],[-4,.35,16,8.5,6.2],[-8,.34,15.5,5.8,5.2]]) {
    const f = h.face(g,w,depth,x,y,z,foam);
    f.rotation.x=-Math.PI/2; f.castShadow=false; f.receiveShadow=false;
    horizontal.push({f,x,y,z,phase:rng()*TAU});
  }
  const mist = new T.Basic({map:mistArt(h),transparent:true,depthWrite:false,side:T.double,color:0xffffff,opacity:.77});
  const particles=[];
  for (const [x,y,z,w,count] of [[3,.9,16.2,12,18],[-4,.8,16,5,9],[2.5,16.5,12.2,11,16],[-2.9,12.5,13.0,3.8,8],[-8.2,.75,15,4,7]]) {
    for (let i=0;i<count;i++) {
      const radius=1.25+rng()*3.0, phase=rng(), drift=(rng()-.5)*1.5;
      const p=h.face(g,radius*1.6,radius,x,y,z,mist,(rng()-.5)*.5);
      p.castShadow=false; p.receiveShadow=false;
      particles.push({p,x:x+(rng()-.5)*w,y,z:z+rng()*.9,radius,phase,drift,life:.75+rng()*1.6});
    }
  }
  g.userData.update = time => {
    mats.forEach((m,i) => {m.map.offset.y=(time*(.71+i*.24))%1;});
    for (const {f,x,z,phase} of horizontal) {
      f.position.x=x+Math.sin(time*2.35+phase)*.38;
      f.position.z=z+.29*Math.sin(time*1.6+phase);
      f.scale.set(1+.09*Math.sin(time*2.7+phase),1+.12*Math.cos(time*2.0+phase),1);
    }
    for (const body of particles) {
      const {p,x,y,z,radius,phase,drift,life}=body;
      const t=(time/life+phase)%1;
      p.position.set(x+drift*t*3.2,y+Math.sin(t*Math.PI*.88)*4.3,z+t*3.6);
      p.scale.setScalar((.55+t*1.15)*Math.sin(t*Math.PI));
    }
  };
  g.userData.update(0);
  return g;
}

export default {
  id:'waterfall',name:'Appalachian Schist Gorge and Waterfall',tier:'A',
  zone:'Signature mountain gorge / oversized roadside landmark',
  distance:115,offset:-35,yaw:-.10,build:buildFalls
};
