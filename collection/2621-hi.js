window.pixelBatch("2621-hi",[
function(){
const tea_house_hi = (() => {
  // 茶室　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_ROOF = makeRamp(["#2b161a", "#4d2424", "#753828", "#a35432", "#cc7a44", "#e3a668"], 10);
  const R_WALL = makeRamp(["#75676e", "#9c8d94", "#c9baae", "#e8d9c8", "#fbf0dc"], 8);
  const R_WOOD = makeRamp(["#2e1717", "#5c2f2a", "#824632", "#a86240", "#cf895a"], 8);
  const R_BAMBOO = makeRamp(["#6e5028", "#b88644", "#dfc079"], 5);
  const R_SHOJI = makeRamp(["#b07d44", "#ebae52", "#ffda6b", "#fff7ba"], 6);
  const R_STONE = makeRamp(["#3c343d", "#63575e", "#8f8082", "#b8a8a3"], 6);
  const R_MOSS = makeRamp(["#26402b", "#3c6138", "#618f47"], 5);
  const R_DROP = makeRamp(["#2e7cb5", "#63c0eb", "#c4f0ff", "#ffffff"], 5);
  const OUT_D = hex("#261522"), OUT_M = hex("#472c2a"), OUT_L = hex("#7a4636");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Wabi-sabi earthen clay wall (x=28..136, y=72..136)
  for (let y = 72; y <= 136; y++) {
    for (let x = 28; x <= 136; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const isPost = x <= 32 || x >= 132 || (x >= 72 && x <= 75) || y <= 76 || y >= 132;
      if (isPost) {
        setPx(x, y, shade(R_WOOD, clamp(0.52 + (snoise(x * 0.4, y * 0.14) - 0.5) * 0.14, 0.08, 0.94), d));
      } else {
        const mott = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.16;
        let v = 0.78 - (x - 28) * 0.002 + mott;
        if (y < 84) v -= 0.20; // deep eave shadow
        setPx(x, y, shade(R_WALL, clamp(v, 0.10, 0.98), d));
      }
    }
  }

  // Low wooden crawl-in nijiriguchi doorway on left (x=42..64, y=102..132)
  for (let y = 100; y <= 132; y++) {
    for (let x = 40; x <= 66; x++) {
      if (x <= 42 || x >= 64 || y <= 102) setPx(x, y, R_WOOD[1]);
      else {
        const slat = (x % 4 === 0) ? -0.18 : 0;
        setPx(x, y, shade(R_WOOD, clamp(0.56 + slat, 0.08, 0.94), BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  // Stepping stone outside nijiriguchi door
  for (let y = 136; y <= 147; y++) {
    for (let x = 42; x <= 64; x++) {
      const dist = Math.hypot((x - 53) / 11, (y - 141.5) / 5.5);
      if (dist <= 1) setPx(x, y, shade(R_STONE, clamp(0.76 - dist * 0.42, 0.1, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Low sweeping dark-brown thatched bark hipped roof (y=36..78)
  for (let y = 36; y <= 78; y++) {
    const t = (y - 36) / 42;
    const hw = Math.round(34 + Math.pow(t, 0.92) * 34);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const barkRow = (y - 36) % 5 === 0;
      const grain = (snoise(x * 0.25, y * 0.5) - 0.5) * 0.16;
      let v = 0.62 - ((x - cx) / 72) * 0.20 + grain + (barkRow ? -0.22 : 0);
      if (y <= 40) v = 0.80 - (y - 36) * 0.06;
      if (y >= 75) v = y === 75 ? 0.72 : 0.18;
      if (y > 62 && snoise(x * 0.18 + 7, y * 0.25) < 0.22) {
        setPx(x, y, shade(R_MOSS, 0.52, d));
      } else {
        setPx(x, y, shade(R_ROOF, clamp(v, 0.05, 0.96), d));
      }
    }
  }

  // Foundation curb stones & mossy pebbles
  for (let y = 133; y <= 142; y++) {
    for (let x = 25; x <= 139; x++) {
      if (y >= 136 && x >= 40 && x <= 66) continue;
      if (snoise(x * 0.2 + 1, y * 0.2) < 0.30) {
        setPx(x, y, shade(R_MOSS, 0.52, BAYER[y & 3][x & 3] / 16));
      } else {
        setPx(x, y, shade(R_STONE, clamp((y === 133 ? 0.78 : 0.44) + ((x % 15 === 0) ? -0.20 : 0), 0.06, 0.94), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Round bamboo frame for right shoji pane (cx=104, cy=104, r=16)
  for (let y = 86; y <= 122; y++) {
    for (let x = 86; x <= 122; x++) {
      const dist = Math.hypot(x - 104, y - 104);
      if (dist <= 17.5 && dist > 14.5) {
        setPx(x, y, shade(R_WOOD, 0.65 - (x - 104 + y - 104) * 0.02, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 136 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Warm softly pulsing shoji paper lamp glow inside round bamboo lattice pane!
    const warmth = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 48));
    for (let y = 89; y <= 119; y++) {
      for (let x = 89; x <= 119; x++) {
        const dx = x - 104, dy = y - 104;
        if (Math.hypot(dx, dy) > 14.6) continue;
        // Delicate bamboo vertical rods & horizontal tie cord
        if (((x - 89) % 6 === 0) || dy === 0) {
          data[y * S + x] = R_BAMBOO[1];
        } else {
          const v = clamp(0.28 + (1 - Math.hypot(dx, dy) / 15) * 0.42 + warmth * 0.34, 0.1, 0.99);
          data[y * S + x] = shade(R_SHOJI, v, BAYER[y & 3][x & 3] / 16);
        }
      }
    }

    // Single glistening raindrop forming beneath right eave edge (x=144, y=79) and falling gracefully!
    if (t >= 10 && t <= 42) {
      const prog = (t - 10) / 32;
      const dropX = 144;
      const dropY = prog < 0.28 ? 79 : Math.round(79 + Math.pow((prog - 0.28) / 0.72, 1.8) * 64);
      if (dropY < 146) {
        data[(dropY - 2) * S + dropX] = R_DROP[1];
        data[(dropY - 1) * S + dropX] = R_DROP[2];
        data[dropY * S + dropX - 1] = R_DROP[1];
        data[dropY * S + dropX] = R_DROP[3];
        data[dropY * S + dropX + 1] = R_DROP[1];
        data[(dropY + 1) * S + dropX] = R_DROP[0];
      }
      if (prog > 0.92) {
        // Tiny glistening splash dots at ground
        data[142 * S + dropX - 3] = R_DROP[2];
        data[142 * S + dropX + 3] = R_DROP[2];
        data[143 * S + dropX] = R_DROP[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tea_house_hi;
},
function(){
const castle_gatehouse_hi = (() => {
  // 城の大手門　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_STONE = makeRamp(["#1f1c2e", "#36334a", "#524f69", "#72708c", "#989ab5", "#c2c7db"], 10);
  const R_PLASTER = makeRamp(["#7d86a1", "#a3adc7", "#ccd4e6", "#edf1fa", "#ffffff"], 8);
  const R_TILE = makeRamp(["#171929", "#2a2f45", "#434d6b", "#657496", "#95a5c7"], 8);
  const R_WOOD = makeRamp(["#2e161a", "#4d2621", "#783f2c", "#a35e3a", "#cf895a"], 8);
  const R_GOLD = makeRamp(["#82511a", "#c98b2c", "#ffc844", "#fff099"], 6);
  const R_LANTERN = makeRamp(["#b0a898", "#e8dfc8", "#fff7e6", "#ffffff"], 6);
  const OUT_D = hex("#14111d"), OUT_M = hex("#32314a"), OUT_L = hex("#586180");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Lower battered Japanese castle ishigaki stone walls flanking massive central gate (y=94..145)
  for (let y = 94; y <= 145; y++) {
    const slope = Math.round(((y - 94) / 51) * 8);
    for (let x = 28 - slope; x <= 136 + slope; x++) {
      // Leave central gate passage empty for wooden double doors
      if (x >= cx - 22 && x <= cx + 22 && y >= 100) {
        setPx(x, y, hex("#14111d"));
        continue;
      }
      const row = Math.floor(y / 8), py = y % 8;
      const stag = (row & 1) ? 7 : 0;
      const bx = Math.floor((x + stag) / 14), px = (x + stag) % 14;
      let v = 0.56 - (x - 82) * 0.002 + (hash2(bx, row) - 0.5) * 0.16;
      if (py === 0 || px === 0) v -= 0.28;
      else if (py === 1) v += 0.10;
      if (y < 100) v -= 0.16;
      setPx(x, y, shade(R_STONE, clamp(v, 0.05, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Thick dark timber lintel beam above gate doorway
  for (let y = 94; y <= 101; y++) {
    for (let x = cx - 26; x <= cx + 26; x++) {
      setPx(x, y, R_WOOD[y === 94 ? 5 : 1]);
    }
  }

  // Upper white shikkui plaster yagura turret hall (x=30..134, y=56..95)
  for (let y = 56; y <= 95; y++) {
    for (let x = 30; x <= 134; x++) {
      const mott = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.08;
      let v = 0.86 - (x - 30) * 0.0018 + mott;
      if (y < 63) v -= 0.18;
      if (x <= 33 || x >= 131 || y >= 92) {
        setPx(x, y, R_TILE[1]);
      } else {
        setPx(x, y, shade(R_PLASTER, clamp(v, 0.2, 0.99), BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  // Narrow black-framed samurai lattice casements on yagura wall
  for (const wx of [48, 82, 116]) {
    for (let y = 66; y <= 84; y++) {
      for (let x = wx - 10; x <= wx + 10; x++) {
        if (x <= wx - 8 || x >= wx + 8 || y <= 68 || y >= 82) setPx(x, y, R_TILE[0]);
        else setPx(x, y, ((x - wx) % 4 === 0) ? R_TILE[2] : R_TILE[0]);
      }
    }
  }

  // Sweeping black-grey tiled hipped castle roof (y=26..60) + golden shachihoko ridge finials
  for (let y = 26; y <= 60; y++) {
    const t = (y - 26) / 34;
    const hw = Math.round(44 + Math.pow(t, 0.92) * 23);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const dx = Math.abs(x - cx);
      const lift = Math.pow(Math.max(0, dx / hw - 0.72) / 0.28, 1.8) * 5;
      const ty = Math.round(y - lift);
      const rib = Math.sin((x - cx) * 0.9) * 0.20;
      let v = 0.54 - ((x - cx) / 70) * 0.16 + rib;
      if (y <= 30) v = 0.84;
      if (y >= 57) v = rib > 0.05 ? 0.78 : 0.16;
      setPx(x, ty, shade(R_TILE, clamp(v, 0.04, 0.96), BAYER[ty & 3][x & 3] / 16));
    }
  }
  // Golden curved shachihoko ornament horns atop both ends of main roof ridge
  for (const side of [-1, 1]) {
    const sx = cx + side * 42;
    for (let y = 18; y <= 28; y++) {
      const t = (28 - y) / 10;
      const curveX = Math.round(sx + side * Math.pow(t, 1.3) * 3.5);
      const hw = y < 21 ? 1 : y < 25 ? 2 : 3;
      for (let dx = -hw; dx <= hw; dx++) {
        setPx(curveX + dx, y, shade(R_GOLD, clamp(0.78 - Math.abs(dx) * 0.14 - (y > 25 ? 0.1 : 0), 0.18, 0.98), BAYER[y & 3][(curveX + dx) & 3] / 16));
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 142 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Massive wooden studded double gates opening slightly and closing smoothly!
    const open = Math.pow(Math.sin(t * (Math.PI / 48)), 1.6);
    const gap = Math.round(open * 8);
    // Left gate panel (x=cx-22..cx-gap)
    for (let y = 101; y <= 145; y++) {
      for (let x = cx - 22; x < cx - gap; x++) {
        const plank = (x % 5 === 0) ? -0.18 : 0;
        const bar = y === 112 || y === 113 || y === 134 || y === 135;
        if (bar) data[y * S + x] = (x % 6 === 2) ? R_GOLD[2] : R_TILE[1];
        else data[y * S + x] = shade(R_WOOD, clamp(0.56 + plank, 0.08, 0.94), BAYER[y & 3][x & 3] / 16);
      }
      // Right gate panel (x=cx+gap..cx+22)
      for (let x = cx + gap + 1; x <= cx + 22; x++) {
        const plank = (x % 5 === 0) ? -0.18 : 0;
        const bar = y === 112 || y === 113 || y === 134 || y === 135;
        if (bar) data[y * S + x] = (x % 6 === 2) ? R_GOLD[2] : R_TILE[1];
        else data[y * S + x] = shade(R_WOOD, clamp(0.50 + plank, 0.08, 0.94), BAYER[y & 3][x & 3] / 16);
      }
    }

    // Two round white paper lanterns hanging beneath gate lintel swaying gently!
    for (let k = 0; k < 2; k++) {
      const lx0 = k === 0 ? cx - 27 : cx + 27;
      const sway = Math.round(Math.sin(t * (Math.PI * 2 / 24) + k * 0.5) * 2.0);
      const lx = lx0 + sway, ly = 107;
      data[100 * S + lx0] = R_TILE[0];
      data[101 * S + lx0 + (sway > 0 ? 1 : sway < 0 ? -1 : 0)] = R_TILE[0];
      for (let dy = -5; dy <= 5; dy++) {
        const hw = Math.round(Math.sqrt(Math.max(0, 25 - dy * dy)) * 0.88);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dy) === 5) data[(ly + dy) * S + lx + dx] = R_TILE[1];
          else {
            const v = clamp(0.76 - Math.hypot(dx, dy) * 0.08, 0.2, 0.99);
            data[(ly + dy) * S + lx + dx] = shade(R_LANTERN, v, BAYER[(ly + dy) & 3][(lx + dx) & 3] / 16);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return castle_gatehouse_hi;
},
function(){
const machiya_townhouse_hi = (() => {
  // 京町家　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_TILE = makeRamp(["#1a1d2e", "#2b324a", "#455070", "#68779c", "#95a5c7", "#c4cfe3"], 10);
  const R_DARK = makeRamp(["#17131e", "#2b2436", "#453e54", "#665e78", "#8d87a6"], 8);
  const R_PLASTER = makeRamp(["#8a7e8a", "#b5a6ab", "#dbccc3", "#f5eadb", "#fff5e8"], 8);
  const R_NOREN = makeRamp(["#36191a", "#5c2f2a", "#824632", "#b0653c", "#d48d59"], 8);
  const R_WARM = makeRamp(["#6e2e14", "#b85d1a", "#f28c28", "#ffca4d", "#fff4ab"], 8);
  const R_STONE = makeRamp(["#2f2b3d", "#4c4761", "#76738f", "#9ea0b6", "#c5cad9"], 8);
  const OUT_D = hex("#1f1621"), OUT_M = hex("#383147"), OUT_L = hex("#58617d");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Tall narrow Kyoto machiya building walls (x=34..130, y=50..142)
  for (let y = 50; y <= 142; y++) {
    for (let x = 34; x <= 130; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const isUpper = y < 90;
      if (isUpper) {
        // Upper plaster wall framed by dark cedar posts & slatted mushiko-mado vents!
        const isPost = x <= 38 || x >= 126 || (x >= 79 && x <= 84) || y <= 53;
        if (isPost) setPx(x, y, shade(R_DARK, 0.44 + (snoise(x * 0.4, y * 0.14) - 0.5) * 0.12, d));
        else {
          const mott = (snoise(x * 0.16, y * 0.16) - 0.5) * 0.12;
          setPx(x, y, shade(R_PLASTER, clamp(0.80 - (x - 34) * 0.002 + mott, 0.12, 0.98), d));
        }
      } else {
        // Ground floor dark charred timber frame & fine vertical lattice bars (koshi)
        const isPost = x <= 39 || x >= 125 || (x >= 87 && x <= 91);
        if (isPost) setPx(x, y, shade(R_DARK, 0.40, d));
        else setPx(x, y, shade(R_DARK, (x % 4 === 0) ? 0.65 : 0.24, d));
      }
    }
  }

  // Upper floor traditional mushiko-mado slatted clay vents (two wide openings)
  for (const [x0, x1] of [[44, 73], [90, 119]]) {
    for (let y = 60; y <= 78; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x === x0 || x === x1 || y === 60 || y === 78) setPx(x, y, R_DARK[1]);
        else setPx(x, y, ((x - x0) % 5 < 2) ? R_PLASTER[3] : R_DARK[0]);
      }
    }
  }

  // Upper black kawara tiled pitched roof (y=24..52)
  for (let y = 24; y <= 52; y++) {
    const t = (y - 24) / 28;
    const hw = Math.round(44 + t * 14);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const rib = Math.sin((x - cx) * 0.92) * 0.20;
      let v = 0.56 - ((x - cx) / 60) * 0.16 + rib;
      if (y <= 28) v = 0.84;
      if (y >= 49) v = rib > 0.05 ? 0.78 : 0.16;
      setPx(x, y, shade(R_TILE, clamp(v, 0.04, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Low projecting mid-level tiled eave awning (hisashi, y=82..94, x=26..138)
  for (let y = 82; y <= 94; y++) {
    const t = (y - 82) / 12;
    const pad = Math.round((1 - t) * 6);
    for (let x = 26 + pad; x <= 138 - pad; x++) {
      const rib = Math.sin(x * 0.92) * 0.20;
      let v = 0.52 + rib - (y === 94 ? 0.22 : 0);
      setPx(x, y, shade(R_TILE, clamp(v, 0.06, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Wooden curtain rod over entrance doorway (right bay x=91..125)
  for (let x = 90; x <= 126; x++) setPx(x, 102, R_NOREN[6]);

  // Ground stone base curb
  for (let y = 141; y <= 147; y++) {
    for (let x = 30; x <= 134; x++) {
      const seam = (x % 14 === 0) ? -0.22 : 0;
      setPx(x, y, shade(R_STONE, clamp((y === 141 ? 0.78 : y === 147 ? 0.18 : 0.46) + seam, 0.05, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 132 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const flick = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 24));

    // Soft warm orange interior light glowing behind left vertical latticework (koshi)!
    for (let y = 100; y <= 138; y++) {
      for (let x = 42; x <= 84; x++) {
        if ((x - 42) % 4 === 0) {
          data[y * S + x] = R_DARK[1];
        } else {
          const g = 1 - Math.hypot((x - 63) / 24, (y - 119) / 22);
          if (g > 0) {
            data[y * S + x] = shade(R_WARM, clamp(0.28 + g * 0.62 + flick * 0.14, 0.1, 0.98), BAYER[y & 3][x & 3] / 16);
          }
        }
      }
    }
    // Swaying warm brown entrance noren curtain (x=93..123, y=103..122)
    const sway = Math.sin(t * (Math.PI * 2 / 48));
    for (let y = 103; y <= 122; y++) {
      const f = (y - 103) / 19;
      const shift = Math.round(f * f * sway * 3.2);
      for (let x = 93; x <= 123; x++) {
        if (y > 107 && (x === 103 || x === 113)) continue;
        const tx = x + shift;
        const shadeV = 0.56 - f * 0.16 + ((x % 10 < 2) ? 0.12 : 0) + (sway > 0 ? 0.06 : -0.04);
        data[y * S + tx] = shade(R_NOREN, clamp(shadeV, 0.08, 0.96), BAYER[y & 3][tx & 3] / 16);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return machiya_townhouse_hi;
},
function(){
const ramen_shop_hi = (() => {
  // ラーメン屋　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_TILE = makeRamp(["#1a1d2e", "#2b324a", "#455070", "#68779c", "#95a5c7", "#c4cfe3"], 10);
  const R_WOOD = makeRamp(["#36191a", "#5c2f2a", "#824632", "#b0653c", "#d98f54", "#f0ba78"], 10);
  const R_RED = makeRamp(["#5e1226", "#8d1930", "#c92a38", "#f25750", "#ff9c8a"], 8);
  const R_STEEL = makeRamp(["#252c40", "#4b5975", "#7a8bab", "#aebcd4", "#dfe8f7"], 8);
  const R_WARM = makeRamp(["#9e4c14", "#e08724", "#ffca4d", "#fff49c"], 6);
  const R_STEAM = makeRamp(["#9ea8bd", "#c9d2e3", "#edf2fa", "#ffffff"], 6);
  const R_STONE = makeRamp(["#2f2b3d", "#524e66", "#7b7892", "#adb0c7"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#45272b"), OUT_L = hex("#687494");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 74;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Side galvanized metal exhaust vent box jutting out right side (x=122..140, y=88..112)
  for (let y = 88; y <= 112; y++) {
    for (let x = 122; x <= 140; x++) {
      const slat = (y % 4 === 0 && x > 125 && x < 138);
      setPx(x, y, slat ? R_STEEL[0] : shade(R_STEEL, clamp(0.62 - (y - 88) * 0.015, 0.14, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Main warm timber ramen shop front (x=22..126, y=72..140)
  for (let y = 72; y <= 140; y++) {
    for (let x = 22; x <= 126; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const plank = (x % 6 === 0) ? -0.22 : 0;
      const grain = (snoise(x * 0.4, y * 0.12) - 0.5) * 0.12;
      let v = 0.58 - (x - 22) * 0.002 + plank + grain;
      if (y < 82) v -= 0.18;
      setPx(x, y, shade(R_WOOD, clamp(v, 0.06, 0.96), d));
    }
  }

  // Sliding glass-and-wood front doors center (x=42..106, y=94..140)
  for (let y = 94; y <= 140; y++) {
    for (let x = 42; x <= 106; x++) {
      const border = x <= 45 || x >= 103 || (x >= 72 && x <= 75) || y <= 96 || y >= 136;
      const bar = ((x - 42) % 8 === 0) || y === 112 || y === 124;
      if (border || bar) setPx(x, y, R_WOOD[2]);
      else {
        const g = 1 - Math.hypot((x - 74) / 36, (y - 116) / 26);
        setPx(x, y, shade(R_WARM, clamp(0.42 + g * 0.45, 0.1, 0.98), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Slanted black-grey kawara tile roof overhang (y=40..76)
  for (let y = 40; y <= 76; y++) {
    const t = (y - 40) / 36;
    const hw = Math.round(46 + t * 14);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const rib = Math.sin((x - cx) * 0.92) * 0.20;
      let v = 0.54 - ((x - cx) / 60) * 0.16 + rib;
      if (y <= 44) v = 0.84;
      if (y >= 73) v = rib > 0.05 ? 0.78 : 0.16;
      setPx(x, y, shade(R_TILE, clamp(v, 0.04, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Wooden rod supporting red noren
  for (let x = 41; x <= 107; x++) setPx(x, 82, R_WOOD[8]);

  // Ground stone curb foundation
  for (let y = 138; y <= 145; y++) {
    for (let x = 18; x <= 130; x++) {
      const seam = (x % 15 === 0) ? -0.22 : 0;
      setPx(x, y, shade(R_STONE, clamp((y === 138 ? 0.78 : y === 145 ? 0.18 : 0.46) + seam, 0.05, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 136 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Billowing red ramen noren curtain gently lifted upward from bottom by breeze!
    const liftPhase = Math.max(0, Math.sin(t * (Math.PI * 2 / 48)));
    for (let p = 0; p < 4; p++) {
      const x0 = 43 + p * 16;
      const x1 = x0 + 13;
      const h = Math.round(22 - liftPhase * 5.5);
      for (let j = 0; j < h; j++) {
        const f = j / Math.max(1, h);
        const shift = Math.round(f * f * liftPhase * 3.0);
        const y = 83 + j;
        for (let x = x0; x <= x1; x++) {
          const isBorder = x === x0 || x === x1 || j === h - 1;
          const v = isBorder ? 0.25 : 0.62 - f * 0.14 + (liftPhase * 0.12);
          data[y * S + x + shift] = shade(R_RED, clamp(v, 0.1, 0.96), BAYER[y & 3][(x + shift) & 3] / 16);
        }
      }
    }

    // Two flanking glowing red paper chochin lanterns swaying under eaves!
    const lGlow = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 24));
    for (let k = 0; k < 2; k++) {
      const lx0 = k === 0 ? 31 : 117;
      const sway = Math.round(Math.sin(t * (Math.PI * 2 / 24) + k * 0.7) * 1.4);
      const lx = lx0 + sway, ly = 94;
      data[77 * S + lx0] = R_TILE[0];
      data[78 * S + lx0] = R_TILE[0];
      for (let dy = -9; dy <= 9; dy++) {
        const hw = Math.round(Math.sqrt(Math.max(0, 81 - dy * dy)) * 0.68);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dy) >= 8) data[(ly + dy) * S + lx + dx] = R_TILE[0];
          else if ((dy + 9) % 4 === 0) data[(ly + dy) * S + lx + dx] = R_RED[1];
          else {
            const v = clamp(0.76 - Math.hypot(dx, dy) * 0.05 + lGlow * 0.18, 0.2, 0.98);
            data[(ly + dy) * S + lx + dx] = shade(R_RED, v, BAYER[(ly + dy) & 3][(lx + dx) & 3] / 16);
          }
        }
      }
    }

    // Thick opaque billowing white steam rising from right-side metal exhaust vent!
    for (let p = 0; p < 5; p++) {
      const prog = ((t + p * 9.6) % 48) / 48;
      const sy = Math.round(92 - prog * 54);
      const sx = Math.round(138 + Math.sin(prog * 4.5 + p) * 4 + prog * 6);
      const rad = 5.5 + prog * 8.5;
      const fade = Math.sin(prog * Math.PI);
      for (let y = Math.max(12, Math.floor(sy - rad)); y <= Math.min(102, Math.ceil(sy + rad)); y++) {
        for (let x = Math.max(124, Math.floor(sx - rad)); x <= Math.min(S - 5, Math.ceil(sx + rad)); x++) {
          const dist = Math.hypot((x - sx) * 0.9, y - sy) / rad;
          if (dist >= 1) continue;
          const d = BAYER[y & 3][x & 3] / 16;
          if ((1 - dist) * fade * 1.1 > d * 0.85) {
            data[y * S + x] = shade(R_STEAM, clamp(0.42 + (sy - y) * 0.06 + fade * 0.3, 0.12, 0.99), d);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ramen_shop_hi;
},
function(){
const sushi_shop_hi = (() => {
  // 寿司屋　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_TILE = makeRamp(["#1a1d2e", "#2b324a", "#455070", "#68779c", "#95a5c7", "#c4cfe3"], 10);
  const R_HINOKI = makeRamp(["#5c3520", "#8c5734", "#bf844c", "#e6b46e", "#f7dc94", "#fff4c9"], 10);
  const R_NAVY = makeRamp(["#141933", "#22305c", "#344c87", "#5374bd", "#84a2d4"], 8);
  const R_STONE = makeRamp(["#2f2b3d", "#524e66", "#7b7892", "#adb0c7", "#d9deeb"], 8);
  const R_LANTERN = makeRamp(["#c9c2b2", "#ede6d3", "#fffaf0", "#ffffff"], 6);
  const R_WARM = makeRamp(["#9e5214", "#e69a28", "#ffd259", "#fff7ba"], 6);
  const OUT_D = hex("#261522"), OUT_M = hex("#45332b"), OUT_L = hex("#6d7999");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Pale hinoki whitewood slatted Japanese sushi facade (x=22..142, y=76..140)
  for (let y = 76; y <= 140; y++) {
    for (let x = 22; x <= 142; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const slat = (x % 5 === 0) ? -0.22 : 0;
      const grain = (snoise(x * 0.4, y * 0.14) - 0.5) * 0.10;
      let v = 0.68 - (x - 22) * 0.0014 + slat + grain;
      if (y < 85) v -= 0.18;
      setPx(x, y, shade(R_HINOKI, clamp(v, 0.08, 0.98), d));
    }
  }

  // Left entrance door frame & recessed doorway shadow
  for (let y = 92; y <= 140; y++) {
    for (let x = 36; x <= 84; x++) {
      if (x <= 39 || x >= 81 || y <= 94) setPx(x, y, R_HINOKI[2]);
      else setPx(x, y, (x % 6 === 0) ? R_HINOKI[1] : R_HINOKI[3]);
    }
  }
  // Wooden rod supporting indigo noren curtain
  for (let x = 34; x <= 86; x++) setPx(x, 87, R_HINOKI[8]);

  // Right pale-wood lattice display pane frame (x=94..132, y=94..134)
  for (let y = 94; y <= 134; y++) {
    for (let x = 94; x <= 132; x++) {
      if (x <= 97 || x >= 129 || y <= 97 || y >= 131) setPx(x, y, R_HINOKI[2]);
      else setPx(x, y, R_WARM[1]);
    }
  }

  // Low horizontal slate-grey kawara tiled roof (y=40..78)
  for (let y = 40; y <= 78; y++) {
    const t = (y - 40) / 38;
    const hw = Math.round(52 + t * 14);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const rib = Math.sin((x - cx) * 0.92) * 0.20;
      let v = 0.56 - ((x - cx) / 68) * 0.14 + rib;
      if (y <= 44) v = 0.84;
      if (y >= 75) v = rib > 0.05 ? 0.78 : 0.16;
      setPx(x, y, shade(R_TILE, clamp(v, 0.04, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Clean pale stone sidewalk curb
  for (let y = 138; y <= 146; y++) {
    for (let x = 18; x <= 146; x++) {
      const seam = (x % 16 === 0) ? -0.22 : 0;
      setPx(x, y, shade(R_STONE, clamp((y === 138 ? 0.82 : y === 146 ? 0.22 : 0.54) + seam, 0.08, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 142 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Warm softly breathing lamp glow behind right pale hinoki lattice panes!
    const warmth = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 48));
    for (let y = 98; y <= 130; y++) {
      for (let x = 98; x <= 128; x++) {
        if ((x - 98) % 6 === 0 || (y - 98) % 10 === 0) data[y * S + x] = R_HINOKI[3];
        else {
          const g = 1 - Math.hypot((x - 113) / 18, (y - 114) / 18);
          data[y * S + x] = shade(R_WARM, clamp(0.32 + g * 0.48 + warmth * 0.22, 0.1, 0.99), BAYER[y & 3][x & 3] / 16);
        }
      }
    }

    // Deep indigo-navy noren curtain swaying gently across lower hem!
    const sway = Math.sin(t * (Math.PI * 2 / 48));
    for (let p = 0; p < 3; p++) {
      const x0 = 40 + p * 14, x1 = x0 + 11;
      for (let j = 0; j < 20; j++) {
        const f = j / 20;
        const shift = Math.round(f * f * sway * 2.5);
        const y = 88 + j;
        for (let x = x0; x <= x1; x++) {
          const tx = x + shift;
          const border = x === x0 || x === x1 || j === 19;
          const crest = (p === 1 && Math.hypot(x - (x0 + 5.5), j - 9) <= 3.0 && Math.hypot(x - (x0 + 5.5), j - 9) >= 1.8);
          if (crest) data[y * S + tx] = R_LANTERN[4];
          else data[y * S + tx] = shade(R_NAVY, border ? 0.18 : clamp(0.56 - f * 0.12 + sway * 0.08, 0.1, 0.92), BAYER[y & 3][tx & 3] / 16);
        }
      }
    }

    // Round white glowing paper chochin lantern hanging under eave right of entrance (x=89, y=97)
    const lSway = Math.round(sway * 1.4);
    const lx = 89 + lSway, ly = 97;
    data[79 * S + 89] = R_TILE[0];
    data[80 * S + 89] = R_TILE[0];
    for (let dy = -8; dy <= 8; dy++) {
      const hw = Math.round(Math.sqrt(Math.max(0, 64 - dy * dy)) * 0.9);
      for (let dx = -hw; dx <= hw; dx++) {
        if (Math.abs(dy) >= 7) data[(ly + dy) * S + lx + dx] = R_TILE[0];
        else {
          const v = clamp(0.84 - Math.hypot(dx, dy) * 0.06 + warmth * 0.1, 0.2, 0.99);
          data[(ly + dy) * S + lx + dx] = shade(R_LANTERN, v, BAYER[(ly + dy) & 3][(lx + dx) & 3] / 16);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sushi_shop_hi;
},
function(){
const izakaya_pub_hi = (() => {
  // 居酒屋　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_TILE = makeRamp(["#1a1d2e", "#2b324a", "#455070", "#68779c", "#95a5c7", "#c4cfe3"], 10);
  const R_CEDAR = makeRamp(["#14111a", "#262230", "#3d384d", "#5c5670", "#827c99"], 8);
  const R_WOOD = makeRamp(["#2e1616", "#5c2f2a", "#8a4b32", "#bd6e40", "#eba869"], 8);
  const R_RED = makeRamp(["#591224", "#8d1930", "#c92a38", "#f25750", "#ff9c8a", "#fff099"], 10);
  const R_ROPE = makeRamp(["#6e4a1f", "#a87a38", "#deb45e", "#fff2a8"], 6);
  const R_WARM = makeRamp(["#8c3814", "#d9751c", "#ffca4d", "#fff7ba"], 6);
  const R_STONE = makeRamp(["#2f2b3d", "#524e66", "#7b7892", "#adb0c7"], 6);
  const OUT_D = hex("#18121f"), OUT_M = hex("#362b42"), OUT_L = hex("#58617d");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Dark yakisugi charred-cedar plank facade (x=22..142, y=76..140)
  for (let y = 76; y <= 140; y++) {
    for (let x = 22; x <= 142; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const plank = (x % 6 === 0) ? -0.22 : 0;
      const grain = (snoise(x * 0.4, y * 0.14) - 0.5) * 0.14;
      let v = 0.44 - (x - 22) * 0.001 + plank + grain;
      if (y < 85) v -= 0.18;
      setPx(x, y, shade(R_CEDAR, clamp(v, 0.06, 0.94), d));
    }
  }

  // Flanking warm amber-lit wooden lattice panes (left x=32..56, right x=108..132)
  for (const [x0, x1] of [[32, 56], [108, 132]]) {
    for (let y = 98; y <= 128; y++) {
      for (let x = x0; x <= x1; x++) {
        const frame = x <= x0 + 2 || x >= x1 - 2 || y <= 100 || y >= 126;
        const bar = (x - x0) % 6 === 0 || y === 113;
        if (frame || bar) setPx(x, y, R_WOOD[1]);
        else {
          const g = 1 - Math.hypot((x - (x0 + x1) / 2) / 14, (y - 113) / 15);
          setPx(x, y, shade(R_WARM, clamp(0.38 + g * 0.52, 0.1, 0.98), BAYER[y & 3][x & 3] / 16));
        }
      }
    }
  }

  // Central doorway frame with glowing interior shadow
  for (let y = 94; y <= 140; y++) {
    for (let x = 64; x <= 100; x++) {
      if (x <= 66 || x >= 98 || y <= 96) setPx(x, y, R_WOOD[2]);
      else {
        const v = clamp(0.45 - Math.abs(x - cx) * 0.015 - Math.max(0, 108 - y) * 0.02, 0.05, 0.85);
        setPx(x, y, shade(R_WARM, v, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Low horizontal slate-grey kawara tile roof (y=40..78)
  for (let y = 40; y <= 78; y++) {
    const t = (y - 40) / 38;
    const hw = Math.round(52 + t * 14);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const rib = Math.sin((x - cx) * 0.92) * 0.20;
      let v = 0.54 - ((x - cx) / 68) * 0.16 + rib;
      if (y <= 44) v = 0.84;
      if (y >= 75) v = rib > 0.05 ? 0.78 : 0.16;
      setPx(x, y, shade(R_TILE, clamp(v, 0.04, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Ground stone curb foundation
  for (let y = 138; y <= 146; y++) {
    for (let x = 18; x <= 146; x++) {
      setPx(x, y, shade(R_STONE, clamp((y === 138 ? 0.78 : y === 146 ? 0.18 : 0.46) + ((x % 16 === 0) ? -0.22 : 0), 0.05, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 142 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Three glowing red paper chochin lanterns softly pulsing in alternating order!
    const lxs = [44, 82, 120];
    for (let k = 0; k < 3; k++) {
      const lx = lxs[k], ly = 89;
      const pulse = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 48) + k * 2.09);
      data[79 * S + lx] = R_TILE[0];
      // Subtle warm glow halo on dark cedar planks behind lantern
      for (let y = ly - 13; y <= ly + 13; y++) {
        for (let x = lx - 13; x <= lx + 13; x++) {
          if (!data[y * S + x]) continue;
          const dist = Math.hypot(x - lx, y - ly) / 13;
          if (dist < 1 && (1 - dist) * (0.28 + pulse * 0.25) > (BAYER[y & 3][x & 3] / 16) + 0.14) {
            data[y * S + x] = mix(data[y * S + x], R_RED[4], 0.35);
          }
        }
      }
      for (let dy = -8; dy <= 8; dy++) {
        const hw = Math.round(Math.sqrt(Math.max(0, 64 - dy * dy)) * 0.72);
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.abs(dy) >= 7) data[(ly + dy) * S + lx + dx] = R_TILE[0];
          else if ((dy + 8) % 4 === 0) data[(ly + dy) * S + lx + dx] = R_RED[1];
          else {
            const v = clamp(0.55 - Math.hypot(dx, dy) * 0.04 + pulse * 0.36, 0.16, 0.99);
            data[(ly + dy) * S + lx + dx] = shade(R_RED, v, BAYER[(ly + dy) & 3][(lx + dx) & 3] / 16);
          }
        }
      }
    }

    // Golden braided straw rope noren hanging over central entrance gently swaying!
    for (let x = 67; x <= 97; x++) data[99 * S + x] = R_ROPE[3];
    for (let s = 0; s < 8; s++) {
      const rx = 69 + s * 4;
      for (let j = 0; j < 26; j++) {
        const f = j / 26;
        const sway = Math.round(f * f * Math.sin(t * (Math.PI * 2 / 48) + s * 0.35) * 2.2);
        data[(100 + j) * S + rx + sway] = (j & 1) ? R_ROPE[2] : R_ROPE[1];
        data[(100 + j) * S + rx + sway + 1] = (j & 1) ? R_ROPE[3] : R_ROPE[0];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return izakaya_pub_hi;
},
function(){
const kura_storehouse_hi = (() => {
  // 土蔵　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function snoise(x, y) {
    const hash = (a, b) => {
      let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      h = (h ^ (h >>> 13)) * 1274126177;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_PLASTER = makeRamp(["#8a93ab", "#b2bcd1", "#d6deeb", "#f0f4fa", "#ffffff"], 8);
  const R_TILE = makeRamp(["#1a1d2e", "#2b324a", "#455070", "#68779c", "#95a5c7", "#dbe6f7"], 10);
  const R_NAMAKO = makeRamp(["#181824", "#2e2d40", "#48475e"], 5);
  const R_STONE = makeRamp(["#2f2b3d", "#524e66", "#7b7892", "#adb0c7"], 6);
  const R_GOLD = makeRamp(["#82511a", "#c98b2c", "#ffca4d", "#fff099"], 6);
  const OUT_D = hex("#1a1a2e"), OUT_M = hex("#363a52"), OUT_L = hex("#657196");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Thick white shikkui plaster storehouse wall (x=28..136, y=62..140)
  for (let y = 62; y <= 140; y++) {
    for (let x = 28; x <= 136; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      // Lower black-and-white diagonal namako-kabe diamond tile base (y=108..140)
      if (y >= 108) {
        const u = (x + y) % 14;
        const v = ((x - y) % 14 + 14) % 14;
        const isRidge = (u < 3 || v < 3);
        if (isRidge) setPx(x, y, shade(R_PLASTER, 0.88 - (u === 0 || v === 0 ? 0.14 : 0), d));
        else setPx(x, y, shade(R_NAMAKO, clamp(0.45 - (x - 82) * 0.002, 0.1, 0.9), d));
      } else {
        const mott = (snoise(x * 0.12, y * 0.12) - 0.5) * 0.10;
        let l = 0.84 - (x - 28) * 0.0018 + mott;
        if (y < 70) l -= 0.18;
        setPx(x, y, shade(R_PLASTER, clamp(l, 0.2, 0.99), d));
      }
    }
  }

  // Heavy black fireproof double storehouse doors centered (x=64..100, y=94..140)
  for (let y = 92; y <= 140; y++) {
    for (let x = 62; x <= 102; x++) {
      const border = x <= 65 || x >= 99 || y <= 95;
      if (border) setPx(x, y, R_TILE[1]);
      else {
        const seam = x === cx;
        setPx(x, y, seam ? R_TILE[0] : shade(R_NAMAKO, clamp(0.38 - (x - 65) * 0.005, 0.1, 0.85), BAYER[y & 3][x & 3] / 16));
      }
    }
  }
  // Ornate brass handle rings on double doors
  setPx(78, 120, R_GOLD[2]); setPx(79, 120, R_GOLD[3]);
  setPx(85, 120, R_GOLD[2]); setPx(86, 120, R_GOLD[3]);

  // Heavy black-grey tiled storehouse gable roof (y=24..64) + thick white-plaster ridge ends
  for (let y = 24; y <= 64; y++) {
    const t = (y - 24) / 40;
    const hw = Math.round(48 + t * 18);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const rib = Math.sin((x - cx) * 0.9) * 0.20;
      let v = 0.56 - ((x - cx) / 68) * 0.14 + rib;
      if (y <= 32) v = y <= 26 ? 0.92 : 0.65;
      if (y >= 61) v = rib > 0.05 ? 0.80 : 0.16;
      setPx(x, y, shade(R_TILE, clamp(v, 0.04, 0.98), BAYER[y & 3][x & 3] / 16));
    }
  }
  // Ornate upturned ceramic ridge end-caps
  for (const rx of [cx - 49, cx + 49]) {
    for (let y = 18; y <= 29; y++) for (let dx = -3; dx <= 3; dx++) {
      setPx(rx + dx, y, shade(R_PLASTER, y < 22 ? 0.92 : 0.58, BAYER[y & 3][(rx + dx) & 3] / 16));
    }
  }

  // Granite foundation base curb
  for (let y = 139; y <= 146; y++) {
    for (let x = 24; x <= 140; x++) {
      setPx(x, y, shade(R_STONE, clamp((y === 139 ? 0.78 : y === 146 ? 0.18 : 0.46) + ((x % 15 === 0) ? -0.22 : 0), 0.05, 0.95), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Upper armored small vent opening frame (x=72..92, y=72..84)
  for (let y = 70; y <= 86; y++) {
    for (let x = 70; x <= 94; x++) {
      if (x <= 72 || x >= 92 || y <= 72 || y >= 84) setPx(x, y, R_TILE[1]);
      else setPx(x, y, hex("#11111b"));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 115 || x > 136 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // White diagonal specular glint sweeping across black-grey tiled roof ridge!
    const sweepX = 28 + (t / 48) * 116;
    for (let y = 24; y <= 31; y++) {
      for (let x = cx - 48; x <= cx + 48; x++) {
        const dist = Math.abs(x - sweepX);
        if (dist < 7 && data[y * S + x]) {
          data[y * S + x] = dist < 3 ? R_PLASTER[4] : R_TILE[5];
        }
      }
    }

    // Upper small armored iron shutters opening slightly and closing smoothly!
    const open = Math.pow(Math.sin(t * (Math.PI / 48)), 1.5);
    const gap = Math.round(open * 4);
    for (let y = 73; y <= 83; y++) {
      // Dark iron grid bars behind shutters
      for (let x = 73; x <= 91; x++) {
        if ((x - 73) % 4 === 0) data[y * S + x] = R_TILE[2];
      }
      // Left & right hinged iron shutters
      for (let x = 73; x < cx - gap; x++) data[y * S + x] = R_NAMAKO[x === 73 ? 4 : 2];
      for (let x = cx + gap + 1; x <= 91; x++) data[y * S + x] = R_NAMAKO[x === 91 ? 0 : 1];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kura_storehouse_hi;
},
function(){
const water_shrine_hi = (() => {
  // 水上の社　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_TILE = makeRamp(["#1a1d2e", "#2b324a", "#455070", "#68779c", "#95a5c7"], 8);
  const R_RED = makeRamp(["#4f1622", "#8a222b", "#c9332e", "#ed5b3e", "#f79465"], 8);
  const R_WOOD = makeRamp(["#381c1a", "#6e3e28", "#a86e3c", "#deb45e", "#f7dc94"], 8);
  const R_WHITE = makeRamp(["#929db8", "#bcc6dc", "#dfe6f2", "#f7faff", "#ffffff"], 6);
  const R_WATER = makeRamp(["#122e52", "#1a4e80", "#267cb5", "#4eb2e3", "#9ee4ff", "#e8fbff"], 10);
  const R_GOLD = makeRamp(["#82511a", "#d49b2c", "#ffc844", "#fff099"], 6);
  const OUT_D = hex("#181e30"), OUT_M = hex("#452429"), OUT_L = hex("#58617d");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Oval serene cobalt-blue water pool surrounding wooden shrine stilts (cx=82, cy=130)
  for (let y = 113; y <= 147; y++) {
    for (let x = 18; x <= 146; x++) {
      const dist = Math.hypot((x - cx) / 64, (y - 130) / 17);
      if (dist <= 1) {
        const v = clamp(0.46 + (1 - dist) * 0.28 - (y - 113) * 0.01, 0.08, 0.85);
        setPx(x, y, shade(R_WATER, v, BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Vermilion wooden shrine support stilts rising from water pool (y=92..131)
  const stilts = [42, 62, 102, 122];
  for (const sx of stilts) {
    for (let y = 92; y <= 130; y++) {
      for (let x = sx - 3; x <= sx + 3; x++) {
        const nx = (x - sx) / 3;
        setPx(x, y, shade(R_RED, clamp(0.64 - nx * 0.26, 0.12, 0.96), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Raised wooden veranda boardwalk deck & red shrine railings (x=28..136, y=82..94)
  for (let y = 82; y <= 94; y++) {
    for (let x = 28; x <= 136; x++) {
      if (y <= 88) {
        // Vermilion balustrade rails flanking central staircase
        if (Math.abs(x - cx) <= 10) continue;
        if (y === 82 || y === 83 || (x % 9 === 0)) setPx(x, y, R_RED[5]);
        else if (y === 88) setPx(x, y, R_RED[3]);
      } else {
        const plank = (x % 8 === 0) ? -0.18 : 0;
        setPx(x, y, shade(R_WOOD, clamp(0.62 + plank - (y > 92 ? 0.2 : 0), 0.1, 0.94), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Main small shrine pavilion walls (white plaster panels + vermilion pillars x=50..114, y=56..88)
  for (let y = 56; y <= 88; y++) {
    for (let x = 50; x <= 114; x++) {
      const isPillar = x <= 55 || x >= 109 || (x >= 70 && x <= 74) || (x >= 90 && x <= 94) || y <= 58;
      if (isPillar) {
        setPx(x, y, shade(R_RED, clamp(0.68 - (x - 50) * 0.004, 0.12, 0.96), BAYER[y & 3][x & 3] / 16));
      } else if (x > 74 && x < 90 && y > 64) {
        // Central dark wooden offering shrine doors
        setPx(x, y, (x === cx || y % 6 === 0) ? R_WOOD[1] : R_WOOD[4]);
      } else {
        setPx(x, y, shade(R_WHITE, clamp(0.84 - (x - 50) * 0.002 - (y < 63 ? 0.14 : 0), 0.2, 0.99), BAYER[y & 3][x & 3] / 16));
      }
    }
  }

  // Sweeping upturned dark-grey tiled shrine gable roof (y=24..58) + gold ridge finials
  for (let y = 24; y <= 58; y++) {
    const t = (y - 24) / 34;
    const hw = Math.round(32 + Math.pow(t, 0.92) * 32);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const dx = Math.abs(x - cx);
      const lift = Math.pow(Math.max(0, dx / hw - 0.68) / 0.32, 1.8) * 5;
      const ty = Math.round(y - lift);
      const rib = Math.sin((x - cx) * 0.9) * 0.20;
      let v = 0.56 - ((x - cx) / 64) * 0.14 + rib;
      if (y <= 28) v = 0.84;
      if (y >= 55) v = rib > 0.05 ? 0.78 : 0.16;
      setPx(x, ty, shade(R_TILE, clamp(v, 0.04, 0.96), BAYER[ty & 3][x & 3] / 16));
    }
  }
  for (const gx of [cx - 34, cx + 34]) {
    for (let y = 18; y <= 26; y++) for (let dx = -2; dx <= 2; dx++) setPx(gx + dx, y, R_GOLD[dx < 0 ? 3 : 1]);
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 112 || x > 142 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Expanding double white water ripples radiating around vermilion pillar bases!
    const rProg1 = (t % 48) / 48;
    const rProg2 = ((t + 24) % 48) / 48;
    for (const sx of stilts) {
      for (const prog of [rProg1, rProg2]) {
        const rx = 5 + prog * 14, ry = 2 + prog * 5;
        const fade = 1 - prog;
        for (let y = Math.floor(130 - ry - 1); y <= Math.ceil(130 + ry + 1); y++) {
          for (let x = Math.floor(sx - rx - 1); x <= Math.ceil(sx + rx + 1); x++) {
            const poolDist = Math.hypot((x - cx) / 63, (y - 130) / 16);
            if (poolDist > 0.98) continue;
            const ring = Math.abs(Math.hypot((x - sx) / rx, (y - 130) / ry) - 1);
            if (ring < 0.24) {
              const d = BAYER[y & 3][x & 3] / 16;
              if (fade * (1 - ring / 0.24) > d * 0.72) {
                data[y * S + x] = fade > 0.45 ? R_WHITE[4] : R_WATER[5];
              }
            }
          }
        }
      }
    }

    // Gentle white folded paper shide zigzags dangling under roof beam swaying in wind!
    for (let k = 0; k < 3; k++) {
      const sx = 62 + k * 20;
      const sway = Math.round(Math.sin(t * (Math.PI * 2 / 48) + k * 0.6) * 1.4);
      for (let j = 0; j < 9; j++) {
        const zig = ((j >> 1) & 1) ? 1 : -1;
        const px = sx + zig + (j > 4 ? sway : 0);
        data[(59 + j) * S + px] = R_WHITE[4];
        data[(59 + j) * S + px + 1] = R_WHITE[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return water_shrine_hi;
},
function(){
const art_museum_hi = (() => {
  // 美術館　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_STONE = makeRamp(["#49526b", "#6e7994", "#929db8", "#bcc6dc", "#dfe6f2", "#f7faff"], 10);
  const R_GLASS = makeRamp(["#10233b", "#1a4269", "#2a7bb0", "#54b7e8", "#b8f0ff", "#ffffff"], 10);
  const R_STEEL = makeRamp(["#2f394f", "#566380", "#8d9bb8", "#c8d4e8"], 6);
  const R_WARM = makeRamp(["#9e9fa8", "#e6e8f2", "#fffce8", "#ffffff"], 6);
  const OUT_D = hex("#1a1a2e"), OUT_M = hex("#3b4463"), OUT_L = hex("#7d89a6");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // Modern minimalist white stone museum rectangular block (x=18..146, y=38..140)
  for (let y = 38; y <= 140; y++) {
    for (let x = 18; x <= 146; x++) {
      // Crisp horizontal architectural cornice roof overhang (y=38..52)
      const isRoof = y <= 52;
      const isSideRecess = (y > 52 && (x < 22 || x > 142));
      if (isSideRecess) continue;
      const d = BAYER[y & 3][x & 3] / 16;
      if (isRoof) {
        let v = y <= 40 ? 0.94 : y >= 50 ? 0.28 : 0.72 - (x - 18) * 0.001;
        setPx(x, y, shade(R_STONE, clamp(v, 0.14, 0.99), d));
      } else {
        const panelSeam = ((x - 22) % 24 === 0 || (y - 52) % 22 === 0) ? -0.14 : 0;
        let v = 0.78 - (x - 22) * 0.0014 + panelSeam;
        if (y < 59) v -= 0.18; // crisp roof cast shadow
        setPx(x, y, shade(R_STONE, clamp(v, 0.16, 0.98), d));
      }
    }
  }

  // Subtle side white exhibition wall recessed gallery niches
  for (const [nx0, nx1] of [[28, 46], [118, 136]]) {
    for (let y = 66; y <= 112; y++) {
      for (let x = nx0; x <= nx1; x++) {
        const frame = x <= nx0 + 1 || x >= nx1 - 1 || y <= 67 || y >= 111;
        setPx(x, y, frame ? R_STONE[3] : R_STONE[7]);
      }
    }
  }

  // Wide marble museum entrance podium & crisp steps (y=130..144)
  for (let y = 130; y <= 144; y++) {
    for (let x = 14; x <= 150; x++) {
      const step = y % 5 === 0 ? -0.18 : 0;
      let v = (y === 130 ? 0.92 : y === 144 ? 0.24 : 0.64) + step;
      setPx(x, y, shade(R_STONE, clamp(v, 0.14, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Slanted projecting modern full-glass entrance atrium (trapezoid wider at top/right: x=54..110, y=53..130)
  const glassPts = [];
  for (let y = 53; y <= 130; y++) {
    const lean = Math.round(((130 - y) / 77) * 9);
    const x0 = 54 - lean, x1 = 110 + lean;
    for (let x = x0; x <= x1; x++) {
      const isFrame = x <= x0 + 2 || x >= x1 - 2 || y <= 55 || y >= 128;
      if (isFrame) {
        setPx(x, y, R_STEEL[y <= 55 ? 3 : 1]);
      } else {
        occ[y * S + x] = 1;
        base[y * S + x] = R_GLASS[1];
        const isMullion = ((x - 54) % 14 === 0) || ((y - 55) % 18 === 0);
        const isDoor = x >= 72 && x <= 92 && y >= 104;
        glassPts.push([x, y, isMullion, isDoor]);
      }
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 146 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;

    // Sweeping white diagonal glass sheen & softly illuminating interior white gallery lights!
    const sweepPos = -24 + (t / 48) * 145;
    const spotOn = 0.55 + 0.45 * Math.sin(t * (Math.PI * 2 / 48));
    for (const [x, y, isMullion, isDoor] of glassPts) {
      if (isMullion) {
        data[y * S + x] = R_STEEL[2];
        continue;
      }
      const d = BAYER[y & 3][x & 3] / 16;
      const diag = (x - 45) + (y - 53) * 0.65 - sweepPos;
      const glint = Math.abs(diag) < 8 ? (1 - Math.abs(diag) / 8) * 0.58 : 0;
      const spotL = Math.max(0, 1 - Math.hypot(x - 66, (y - 78) * 0.7) / 22) * spotOn * 0.45;
      const spotR = Math.max(0, 1 - Math.hypot(x - 98, (y - 78) * 0.7) / 22) * spotOn * 0.45;
      const baseV = isDoor ? 0.16 : 0.34 + (130 - y) * 0.004;
      const v = clamp(baseV + glint + spotL + spotR, 0.08, 0.99);
      data[y * S + x] = (spotL > 0.25 || spotR > 0.25) ? shade(R_WARM, clamp(v, 0.3, 0.99), d) : shade(R_GLASS, v, d);
    }

    // Bright museum interior gallery ceiling lights glowing at top of glass atrium
    for (const lx of [66, 82, 98]) {
      for (let dx = -4; dx <= 4; dx++) {
        data[60 * S + lx + dx] = spotOn > 0.45 ? R_WARM[3] : R_WARM[1];
        data[61 * S + lx + dx] = R_WARM[2];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return art_museum_hi;
},
function(){
const aquarium_building_hi = (() => {
  // 水族館　12fps・48コマ
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ar = a & 255, ag = (a >> 8) & 255, ab = (a >> 16) & 255;
    const br = b & 255, bg = (b >> 8) & 255, bb = (b >> 16) & 255;
    return (0xff000000 | ((ar + (br - ar) * t + 0.5) | 0) | (((ag + (bg - ag) * t + 0.5) | 0) << 8) | (((ab + (bb - ab) * t + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n = 10) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(r, v, d) {
    return r[clamp(Math.floor(v * (r.length - 1) + (d - 0.5) * 0.44), 0, r.length - 1)];
  }

  const R_WAVE = makeRamp(["#1a2a54", "#294077", "#3a62ab", "#578cd6", "#8ec2f5", "#dceeff"], 10);
  const R_WALL = makeRamp(["#5c6882", "#8896b0", "#b8c4d9", "#e0e8f5", "#f7faff"], 8);
  const R_TANK = makeRamp(["#0d192b", "#16385e", "#1e5b8f", "#2d8ac4", "#63c0eb", "#c4f0ff"], 10);
  const R_STEEL = makeRamp(["#2f394f", "#566380", "#8d9bb8", "#cdd8ed"], 6);
  const OUT_D = hex("#1a1a2e"), OUT_M = hex("#364566"), OUT_L = hex("#5b7db5");

  const occ = new Uint8Array(S * S);
  const base = new Uint32Array(S * S);
  const cx = 82;

  function setPx(x, y, c) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    occ[i] = 1;
    base[i] = c;
  }

  // White curving aquarium wall body (x=20..144, y=64..140)
  for (let y = 64; y <= 140; y++) {
    for (let x = 20; x <= 144; x++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const seam = ((x - 20) % 24 === 0 || (y - 64) % 22 === 0) ? -0.10 : 0;
      let v = 0.78 - (x - 20) * 0.0014 + seam;
      if (y < 76) v -= 0.16;
      setPx(x, y, shade(R_WALL, clamp(v, 0.2, 0.99), d));
    }
  }

  // Sculptural undulating ocean-wave curved blue roof! (x=14..150, y=30..74)
  for (let x = 14; x <= 150; x++) {
    const f = (x - 14) / 136;
    const topY = Math.round(42 - Math.sin(f * Math.PI * 1.85) * 14 + f * 6);
    const botY = topY + 28 + Math.round(Math.sin(f * Math.PI) * 5);
    for (let y = topY; y <= botY; y++) {
      const d = BAYER[y & 3][x & 3] / 16;
      const rel = (y - topY) / Math.max(1, botY - topY);
      let v = 0.88 - rel * 0.56 - (x - 82) * 0.001;
      if (y <= topY + 3) v = 0.96; // glossy crest wave lip
      if (y >= botY - 2) v = 0.22; // crisp fascia shadow edge
      setPx(x, y, shade(R_WAVE, clamp(v, 0.06, 0.99), d));
    }
  }

  // Brushed steel circular frame housing giant round aquarium tank pane (cx=82, cy=103, r=30)
  const tCy = 103, tR = 29;
  for (let y = tCy - tR - 5; y <= tCy + tR + 5; y++) {
    for (let x = cx - tR - 5; x <= cx + tR + 5; x++) {
      const dist = Math.hypot(x - cx, y - tCy);
      if (dist <= tR + 4.5 && dist > tR - 0.5) {
        const v = clamp(0.70 - (x - cx + y - tCy) * 0.015, 0.14, 0.98);
        setPx(x, y, shade(R_STEEL, v, BAYER[y & 3][x & 3] / 16));
      } else if (dist <= tR - 0.5) {
        setPx(x, y, R_TANK[1]);
      }
    }
  }

  // Modern stone podium base & flanking side doorway alcoves
  for (const [dx0, dx1] of [[24, 44], [120, 140]]) {
    for (let y = 114; y <= 139; y++) {
      for (let x = dx0; x <= dx1; x++) {
        setPx(x, y, (x === dx0 || x === dx1 || y === 114) ? R_STEEL[1] : R_TANK[2]);
      }
    }
  }
  for (let y = 136; y <= 145; y++) {
    for (let x = 16; x <= 148; x++) {
      setPx(x, y, shade(R_WALL, clamp((y === 136 ? 0.92 : y === 145 ? 0.28 : 0.62) + ((x % 18 === 0) ? -0.14 : 0), 0.15, 0.99), BAYER[y & 3][x & 3] / 16));
    }
  }

  // Selective outline
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { sprite[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 || x > 146 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    data.set(sprite);
    const t = ((frame % 48) + 48) % 48;
    const phase = t * (Math.PI * 2 / 48);

    // Animated deep shimmering aquatic tank inside giant circular glass pane!
    for (let y = tCy - tR; y <= tCy + tR; y++) {
      for (let x = cx - tR; x <= cx + tR; x++) {
        const dx = x - cx, dy = y - tCy;
        const dist = Math.hypot(dx, dy);
        if (dist > tR - 0.5) continue;
        const depth = (dy + tR) / (tR * 2);
        const caustic = Math.sin(dx * 0.22 + phase * 2 + dy * 0.08) * Math.cos(dx * 0.14 - phase);
        const sheen = (dx + dy) < -16 && (dx + dy) > -26 ? 0.28 : 0;
        const v = clamp(0.76 - depth * 0.58 + (caustic > 0.45 ? 0.22 : 0) + sheen, 0.06, 0.98);
        data[y * S + x] = shade(R_TANK, v, BAYER[y & 3][x & 3] / 16);
      }
    }
    // Delicate swaying seabed kelp silhouettes at tank bottom
    for (let k = 0; k < 3; k++) {
      const kx = cx - 16 + k * 14;
      for (let j = 0; j < 14; j++) {
        const y = tCy + 24 - j;
        const sway = Math.round(Math.sin(phase + j * 0.28 + k) * (j * 0.18));
        const x = kx + sway;
        if (Math.hypot(x - cx, y - tCy) < tR - 1) {
          data[y * S + x] = R_TANK[0];
          data[y * S + x + 1] = R_TANK[1];
        }
      }
    }

    // Two graceful fish silhouettes gliding quietly from RIGHT to LEFT across circular tank!
    const fishes = [
      { off: 0, fy: tCy - 5, sc: 1.0 },
      { off: 26, fy: tCy + 8, sc: 0.72 }
    ];
    for (const f of fishes) {
      const prog = ((t + f.off) % 48) / 48;
      const fx = Math.round(cx + 36 - prog * 72);
      const fy = Math.round(f.fy + Math.sin(phase * 2 + f.off) * 2.5);
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -10; dx <= 12; dx++) {
          const sx = dx / f.sc, sy = dy / f.sc;
          const body = sx >= -7 && sx <= 4 && (sx * sx) / 36 + (sy * sy) / 14 <= 1;
          const tail = sx > 4 && sx <= 10 && Math.abs(sy) <= (sx - 3) * 0.7;
          if (!body && !tail) continue;
          const x = fx + dx, y = fy + dy;
          if (Math.hypot(x - cx, y - tCy) < tR - 1) {
            data[y * S + x] = R_TANK[0];
          }
        }
      }
    }

    // Tiny rising air bubbles inside glass tank
    for (let b = 0; b < 4; b++) {
      const prog = ((t + b * 12) % 48) / 48;
      const bx = Math.round(cx - 12 + b * 8 + Math.sin(prog * 8 + b) * 2);
      const by = Math.round(tCy + 20 - prog * 38);
      if (Math.hypot(bx - cx, by - tCy) < tR - 2) {
        data[by * S + bx] = R_TANK[5];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aquarium_building_hi;
}
]);
