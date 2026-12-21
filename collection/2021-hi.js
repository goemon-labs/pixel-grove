window.pixelBatch("2021-hi",[
function(){
const workbench_hi = (() => {
  // 作業台　12fps・60コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_WOOD = makeRamp(["#441f2a", "#6e3226", "#9a5027", "#c47430", "#e69c46", "#fad17a", "#fff1bd"], 12);
  const R_STEEL = makeRamp(["#2f2940", "#515374", "#8191b4", "#b5c9e6", "#ebf5ff"], 8);
  const OUT_D = hex("#261520"), OUT_M = hex("#4c2624"), OUT_L = hex("#7f4528");
  const HOLE = hex("#2a1621");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }
  function fillRect(x0, y0, x1, y1, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, fn(x, y));
  }
  function grain(x, y, sx = 0.08, sy = 0.55) {
    return (snoise(x * sx, y * sy + snoise(x * 0.04, y * 0.08) * 1.4) - 0.5) * 0.16;
  }

  // Oblique sturdy carpenter workbench (matches workbench_16bit orientation!)
  // Rear timber legs
  for (const lx of [34, 108]) {
    fillRect(lx, 62, lx + 12, 122, (x, y) => shade(R_WOOD, clamp(0.18 + (x < lx + 4 ? 0.10 : 0) + grain(x, y, 0.5, 0.1), 0, 1), BAYER[y & 3][x & 3] / 16));
  }
  // Lower storage shelf spanning between rear & front legs
  fillRect(30, 102, 120, 114, (x, y) => {
    const top = y < 107;
    const pLine = top ? (y === 104) : false;
    return shade(R_WOOD, clamp((top ? 0.54 : 0.30) + grain(x, y) - (pLine ? 0.18 : 0), 0, 1), BAYER[y & 3][x & 3] / 16);
  });
  // Thick front timber legs
  for (const [lx, lit] of [[24, true], [114, false]]) {
    fillRect(lx, 68, lx + 15, 134, (x, y) => {
      const side = x > lx + 10;
      const g = grain(x, y, 0.55, 0.10);
      let v = (side ? 0.24 : lit ? 0.54 : 0.44) + g;
      if (y < 76) v -= 0.18; // under-slab shadow
      if (y > 128) v -= 0.10;
      return shade(R_WOOD, clamp(v, 0, 1), BAYER[y & 3][x & 3] / 16);
    });
  }
  // Under-table apron rail
  fillRect(39, 68, 114, 80, (x, y) => shade(R_WOOD, clamp(0.32 + grain(x, y) - (y < 72 ? 0.14 : 0), 0, 1), BAYER[y & 3][x & 3] / 16));

  // Heavy slab tabletop — top parallelogram (back edge y=32, front edge y=56)
  for (let y = 32; y <= 56; y++) {
    const f = (y - 32) / 24;
    const lx = Math.round(40 - f * 24);
    const rx = Math.round(142 - f * 18);
    for (let x = lx; x <= rx; x++) {
      const dit = BAYER[y & 3][x & 3] / 16;
      // Row of 5 dark round bench-dog holes recessed across slab
      let inHole = false;
      for (const hx of [48, 66, 84, 102, 120]) {
        const d = Math.hypot((x - hx) / 4.2, (y - 45) / 2.6);
        if (d < 1.0) { put(x, y, HOLE); inHole = true; break; }
        if (d < 1.35) { put(x, y, shade(R_WOOD, 0.34, dit)); inHole = true; break; }
      }
      if (inHole) continue;
      const plank = Math.floor((y - 32) / 8);
      const seam = ((y - 32) % 8 === 0 && y > 33) ? -0.18 : 0;
      const bevel = y > 53 ? 0.16 : y < 35 ? 0.10 : 0;
      const v = clamp(0.68 + grain(x, y) + (hash2(plank, 3) - 0.5) * 0.08 + seam + bevel, 0.1, 0.98);
      put(x, y, shade(R_WOOD, v, dit));
    }
  }
  // Thick slab front fascia face (y=57..70)
  for (let y = 57; y <= 70; y++) {
    for (let x = 16; x <= 124; x++) {
      const dit = BAYER[y & 3][x & 3] / 16;
      let v = 0.50 + grain(x, y) + (y === 57 ? 0.18 : y > 68 ? -0.18 : 0);
      put(x, y, shade(R_WOOD, clamp(v, 0.08, 0.94), dit));
    }
  }
  // Right recessed side bevel of tabletop slab (clean oblique wedge)
  for (let y = 33; y <= 69; y++) {
    const startX = y < 56 ? Math.round(142 - ((y - 32) / 24) * 18) : 124;
    const endX = y < 46 ? 142 : Math.round(142 - ((y - 46) / 24) * 18);
    for (let x = startX + 1; x <= endX; x++) {
      put(x, y, shade(R_WOOD, 0.28 + grain(x, y), BAYER[y & 3][x & 3] / 16));
    }
  }

  const benchSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { benchSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      benchSp[i] = occ[i - S] && !occ[i + S] || y > 125 ? OUT_D : y < 50 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(benchSp);
    const t = frame % 60;
    const loose = pulse(t, 4, 25, 34, 54);
    const shift = Math.round(loose * 7);
    const jx = 34 - shift, jy = 61 + Math.round(shift * 0.45);
    // Steel vise guide screw connecting slab to jaw
    for (let k = 0; k < shift + 10; k++) {
      for (let w = -3; w <= 3; w++) {
        const px = 48 - k, py = 68 + Math.round(k * 0.45) + w;
        const thread = ((k & 1) ? 0.14 : -0.10);
        plot(px, py, shade(R_STEEL, clamp(0.48 - w * 0.08 + thread, 0.1, 0.95), 0.5));
      }
    }
    // Moving wooden front vise jaw block
    for (let j = 0; j < 20; j++) for (let i = 0; i < 30; i++) {
      const x = jx + i, y = jy + j;
      const border = i === 0 || i === 29 || j === 0 || j === 19;
      if (border) { plot(x, y, OUT_M); continue; }
      const g = grain(i, j, 0.15, 0.6);
      const metalPlate = Math.hypot(i - 15, j - 10) < 5.5;
      plot(x, y, metalPlate ? shade(R_STEEL, 0.42 + (10 - j) * 0.05, 0.5) : shade(R_WOOD, 0.54 + g + (j < 3 ? 0.18 : 0), BAYER[y & 3][x & 3] / 16));
    }
    // Rotating wooden cross-bar handle passing through vise hub
    const hx = jx + 15, hy = jy + 10;
    const ang = loose * 2.8;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let k = -18; k <= 18; k++) {
      const px = Math.round(hx + ca * k), py = Math.round(hy + sa * k);
      const isKnob = Math.abs(k) >= 15;
      const r = isKnob ? 3 : 2;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.hypot(di, dj) > r + 0.4) continue;
        plot(px + di, py + dj, Math.hypot(di, dj) > r - 0.5 ? OUT_D : shade(R_WOOD, di + dj < 0 ? 0.78 : 0.42, 0.5));
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return workbench_hi;
},
function(){
const smelter_hi = (() => {
  // 溶鉱炉　12fps・48コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_STONE = makeRamp(["#2f2437", "#4c3f56", "#706277", "#978a96", "#c4b5ac", "#e5dcd6"], 12);
  const R_BRICK = makeRamp(["#492329", "#74352b", "#a64c2c", "#d06d38", "#ee9754"], 10);
  const R_IRON = makeRamp(["#221a2d", "#3c354f", "#645f7c", "#9595b4", "#cddcf0"], 10);
  const R_LAVA = makeRamp(["#961922", "#d82d1f", "#ff5f1c", "#ff9b18", "#ffdc3c", "#fffbd0"], 12);
  const OUT_D = hex("#21141f"), OUT_M = hex("#3e2c3f"), OUT_L = hex("#6b5c70");
  const FIRE_BG = hex("#220c14");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  // Slim top exhaust chimney flue (y=18..48)
  for (let y = 18; y <= 50; y++) {
    const hw = y < 26 ? 21 : 17;
    for (let x = 76 - hw; x <= 76 + hw; x++) {
      const idx = y * S + x; occ[idx] = 1;
      const u = (x - 76) / hw;
      const cyl = clamp(0.68 - Math.abs(u + 0.30) * 0.55, 0.1, 1);
      const tex = (snoise(x * 0.25, y * 0.2) - 0.5) * 0.14;
      base[idx] = shade(R_IRON, cyl + tex + (y < 23 ? 0.16 : 0), BAYER[y & 3][x & 3] / 16);
    }
  }
  // Curved domed refractory-brick smelting chamber (y=46..132)
  for (let y = 46; y <= 132; y++) {
    const f = (y - 46) / 86;
    const hw = Math.round(28 + Math.sin(f * Math.PI * 0.55) * 32);
    for (let x = 76 - hw; x <= 76 + hw; x++) {
      const idx = y * S + x; occ[idx] = 1;
      const u = (x - 76) / hw;
      const dit = BAYER[y & 3][x & 3] / 16;
      // Riveted dark wrought-iron binding bands wrapping around dome
      if ((y >= 62 && y <= 69) || (y >= 88 && y <= 95) || (y >= 114 && y <= 121)) {
        const cyl = clamp(0.75 - Math.abs(u + 0.32) * 0.65, 0.1, 1);
        const rivet = (Math.abs((x - 76) % 14) < 2 && (y === 65 || y === 91 || y === 117)) ? 0.26 : 0;
        const rim = (y === 62 || y === 88 || y === 114) ? 0.18 : (y === 69 || y === 95 || y === 121) ? -0.2 : 0;
        base[idx] = shade(R_IRON, clamp(cyl + rivet + rim, 0.08, 0.98), dit);
        continue;
      }
      // Refractory brick courses curving subtly across dome
      const row = Math.floor((y - 46) / 8);
      const ry = (y - 46) % 8;
      const stagger = (row & 1) ? 8 : 0;
      const col = Math.floor((x - 76 + stagger) / 16);
      const rx = ((x - 76 + stagger) % 16 + 16) % 16;
      const isWarm = Math.abs(u) < 0.72;
      const lit = clamp(0.72 - Math.abs(u + 0.28) * 0.58, 0.1, 1);
      const tex = (snoise(x * 0.22, y * 0.22) - 0.5) * 0.16 + (hash2(col, row) - 0.5) * 0.14;
      let v = lit + tex;
      if (ry === 0 || rx === 0) v = 0.14;
      base[idx] = shade((isWarm && hash2(col, row) > 0.3) ? R_BRICK : R_STONE, clamp(v, 0.05, 0.94), dit);
    }
  }
  // Short stone pouring trough projecting front-right
  for (let y = 114; y <= 143; y++) {
    for (let x = 74; x <= 140; x++) {
      const f = (x - 74) / 66;
      const cy = 118 + f * 18;
      if (Math.abs(y - cy) <= 10.5) {
        const idx = y * S + x; occ[idx] = 1;
        const inner = Math.abs(y - cy) < 5.5;
        base[idx] = inner ? FIRE_BG : shade(R_STONE, (y < cy ? 0.62 : 0.28) + (hash2(x >> 1, y >> 1) - 0.5) * 0.12, BAYER[y & 3][x & 3] / 16);
      }
    }
  }
  // Arched glowing firebox opening centered on front lower face
  for (let y = 84; y <= 122; y++) for (let x = 56; x <= 96; x++) {
    const dx = x - 76;
    if (Math.abs(dx) <= 17 && (y >= 100 || Math.hypot(dx, y - 100) <= 17)) {
      base[y * S + x] = FIRE_BG;
    } else if (Math.abs(dx) <= 21 && (y >= 98 || Math.hypot(dx, y - 100) <= 21) && occ[y * S + x]) {
      // Warm fire-lit stone arch rim
      base[y * S + x] = shade(R_LAVA, 0.18 + clamp((1 - Math.abs(dx) / 25) * 0.25, 0, 0.28), BAYER[y & 3][x & 3] / 16);
    }
  }

  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { sprite[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      sprite[i] = occ[i - S] && !occ[i + S] || y > 128 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    // Animated roaring furnace fire glow inside arch
    for (let y = 86; y <= 121; y++) for (let x = 60; x <= 92; x++) {
      const dx = x - 76;
      if (Math.abs(dx) > 16 || (y < 100 && Math.hypot(dx, y - 100) > 16)) continue;
      const ny = (121 - y) / 35; // 0 bottom hot, 1 top tips
      const flicker = Math.sin(x * 0.35 + a * 4) * 0.12 + Math.cos(a * 6 - y * 0.18) * 0.10;
      const heat = clamp(1.15 - ny * 1.15 - Math.abs(dx) * 0.025 + flicker, 0, 1);
      if (heat > 0.22) plot(x, y, shade(R_LAVA, heat, BAYER[y & 3][x & 3] / 16));
    }
    // Glowing molten metal stream pouring down right trough with bright ripples
    for (let x = 74; x <= 137; x++) {
      const f = (x - 74) / 63;
      const cy = 118 + f * 18;
      for (let dy = -4; dy <= 4; dy++) {
        const yy = Math.round(cy + dy);
        const ripple = Math.sin(x * 0.38 - t * 0.8) * 0.16;
        const heat = clamp(0.88 - Math.abs(dy) * 0.16 - f * 0.18 + ripple, 0.25, 1.0);
        plot(x, yy, shade(R_LAVA, heat, BAYER[yy & 3][x & 3] / 16));
      }
    }
    // Two tiny rising ember sparks inside arch
    const e1 = (t % 12), e2 = ((t + 6) % 12);
    plot(73 + Math.round(Math.sin(a * 3) * 5), 112 - e1 * 2, R_LAVA[11]);
    plot(79 + Math.round(Math.cos(a * 2) * 4), 110 - e2 * 2, R_LAVA[9]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smelter_hi;
},
function(){
const cauldron_hi = (() => {
  // 大釜　12fps・48コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_IRON = makeRamp(["#191224", "#2a213b", "#403857", "#5e5c7e", "#878cb3", "#bfd0e8", "#f0f7ff"], 12);
  const R_BREW = makeRamp(["#114930", "#1f852c", "#52c424", "#9ef02c", "#e4ff6c", "#fffad0"], 12);
  const OUT_D = hex("#181022"), OUT_M = hex("#2e2440"), OUT_L = hex("#524e6e");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function ell(px, py, cx, cy, rx, ry) { return (Math.hypot((px - cx) / rx, (py - cy) / ry) - 1) * Math.min(rx, ry); }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Sculpted cast-iron cauldron silhouette (belly + lip collar + 3 legs + 2 curved ring handles)
  function ironSDF(x, y) {
    const belly = ell(x, y, 80, 92, 50, 42);
    const neck = cap(x, y, 42, 62, 118, 62, 12, 12);
    const lip = ell(x, y, 80, 52, 46, 15);
    const l1 = cap(x, y, 52, 122, 48, 138, 8.5, 6.2);
    const l2 = cap(x, y, 80, 128, 80, 141, 7.5, 6.0);
    const l3 = cap(x, y, 108, 122, 112, 138, 8.5, 6.2);
    const hL = Math.abs(Math.hypot(x - 31, y - 80) - 11.5) - 3.6;
    const hR = Math.abs(Math.hypot(x - 129, y - 80) - 11.5) - 3.6;
    let d = smin(belly, neck, 6.0);
    d = smin(d, lip, 3.0);
    d = Math.min(d, smin(l1, l2, 2.0), l3);
    d = Math.min(d, Math.max(hL, x - 36), Math.max(hR, 124 - x));
    return d;
  }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  for (let y = 26; y <= 148; y++) for (let x = 14; x <= 146; x++) {
    const d = ironSDF(x, y); if (d > 0) continue;
    const idx = y * S + x; occ[idx] = 1;
    const gx = ironSDF(x + 1, y) - ironSDF(x - 1, y), gy = ironSDF(x, y + 1) - ironSDF(x, y - 1);
    const gl = Math.hypot(gx, gy) || 1;
    const nz = clamp(Math.pow(clamp(1 + d / 26, 0, 1), 0.65), 0.14, 1);
    const nx = (gx / gl) * (1 - clamp(-d / 32, 0, 0.55)), ny = (gy / gl) * (1 - clamp(-d / 32, 0, 0.55));
    const nl = Math.hypot(nx, ny, nz) || 1;
    const diff = clamp((-0.46 * nx - 0.52 * ny + 0.70 * nz) / nl, 0, 1);
    // Cast-iron pebble pitting + crisp specular band on left belly shoulder!
    const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.08;
    const spec = Math.pow(clamp((-0.38 * nx - 0.45 * ny + 0.80 * nz) / nl, 0, 1), 16) * 0.42;
    const rimGreen = Math.max(0, 1 - Math.abs(y - 62) / 10) * 0.10; // subtle green bounce under rim
    const dit = BAYER[y & 3][x & 3] / 16;
    // Outer thick iron lip rim
    const isLip = ell(x, y, 80, 52, 45, 14) < 0 && ell(x, y, 80, 52, 38, 10) > 0;
    const val = clamp((isLip ? 0.34 : 0.18) + diff * 0.48 + spec + grain + rimGreen, 0.02, 0.96);
    base[idx] = shade(R_IRON, val, dit);
  }
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { sprite[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      sprite[i] = occ[i - S] && !occ[i + S] || y > 118 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function drawBubble(cx, cy, r) {
    if (r < 1.2) return;
    const ri = Math.ceil(r) + 1;
    for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
      const d = Math.hypot(i, j) / r;
      if (d > 1.15) continue;
      if (d > 1.0) { plot(Math.round(cx + i), Math.round(cy + j), R_BREW[0]); continue; }
      const spec = Math.hypot(i / r + 0.34, j / r + 0.34) < 0.32;
      plot(Math.round(cx + i), Math.round(cy + j), spec ? R_BREW[11] : shade(R_BREW, 0.48 + (-j / r) * 0.32, BAYER[(cy + j) & 3][(cx + i) & 3] / 16));
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 48;
    const ph = t * Math.PI / 24;
    // Simmering wavy lime-green potion inside open mouth
    for (let y = 41; y <= 63; y++) for (let x = 42; x <= 118; x++) {
      const d = Math.hypot((x - 80) / 38, (y - 52) / 10.5);
      if (d > 1.0) continue;
      const wv = Math.sin(x * 0.24 + ph * 3) * 0.14 + Math.cos(y * 0.45 - ph * 2) * 0.10;
      const glow = 1 - d * 0.55;
      plot(x, y, shade(R_BREW, clamp(glow * 0.85 + wv, 0.12, 0.98), BAYER[y & 3][x & 3] / 16));
    }
    // 3 bubbling green spheres rising & popping cleanly
    for (const [bx, by, start, maxR] of [[61, 51, 0, 8.2], [99, 49, 14, 6.8], [79, 50, 29, 9.4]]) {
      const k = (t + 48 - start) % 48;
      if (k < 14) {
        const s = pulse(k, -1, 10, 12, 14);
        drawBubble(bx, by - s * 11, maxR * s);
      } else if (k < 23) {
        const u = k - 14;
        const py = by - Math.round(maxR * 1.1 + 4 + Math.sin(u * 0.55) * 6);
        const dr = u < 5 ? 2 : 1;
        for (let a = -dr; a <= dr; a++) for (let b = -dr; b <= dr; b++) {
          if (Math.hypot(a, b) <= dr + 0.3) {
            plot(bx - 5 - u + a, py + b, R_BREW[7]);
            plot(bx + 4 + u + a, py - 3 + b, R_BREW[9]);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cauldron_hi;
},
function(){
const crystalball_hi = (() => {
  // 水晶玉　12fps・72コマ (STRICTLY OPAQUE alpha 0 or 255!)
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_ORB = makeRamp(["#211442", "#35267a", "#4b3ec4", "#6e62e6", "#9a8eff", "#78c8ff", "#d4f6ff", "#ffffff"], 16);
  const R_GOLD = makeRamp(["#52241c", "#8c4324", "#c47829", "#edac35", "#ffd966", "#fff6bd"], 12);
  const OUT_D = hex("#26122e"), OUT_M = hex("#452158"), OUT_L = hex("#684aa6");
  const WHITE = hex("#ffffff"), MIST_L = hex("#f0ecff"), MIST_C = hex("#b4efff");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const ox = 80, oy = 68, orbR = 52;
  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  // 1. Low ornate golden pedestal stand (y=102..140)
  for (let y = 102; y <= 140; y++) {
    const f = (y - 102) / 38;
    const hw = Math.round(30 + Math.pow(f, 0.72) * 24 - (f > 0.85 ? (f - 0.85) * 35 : 0));
    for (let x = ox - hw; x <= ox + hw; x++) {
      const idx = y * S + x; occ[idx] = 1;
      const u = (x - ox) / hw;
      const cyl = clamp(0.76 - Math.abs(u + 0.32) * 0.65, 0.1, 1);
      const ridge = (y === 108 || y === 128 || y === 131) ? 0.22 : (y === 112 || y === 134) ? -0.18 : 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      base[idx] = shade(R_GOLD, clamp(cyl + ridge, 0.06, 0.98), dit);
    }
  }
  // Curved front base bottom rim lip
  const standBottom = new Uint32Array(S * S);
  for (let y = 102; y <= 140; y++) for (let x = ox - 55; x <= ox + 55; x++) {
    const idx = y * S + x;
    if (occ[idx]) standBottom[idx] = base[idx];
  }

  // 2. Sculpted outer outline for pedestal + sphere
  const orbBase = new Uint32Array(S * S);
  for (let y = 12; y <= 126; y++) for (let x = 24; x <= 136; x++) {
    const dx = x - ox, dy = y - oy, r = Math.hypot(dx, dy) / orbR;
    if (r > 1.0) continue;
    const idx = y * S + x; occ[idx] = 1;
    const nz = Math.sqrt(Math.max(0, 1 - r * r));
    const u = dx / orbR, v = dy / orbR;
    const dit = BAYER[y & 3][x & 3] / 16;
    // Translucent glass sphere look: darker sapphire upper-center, glowing cyan-lavender caustic bottom-right!
    const caustic = Math.max(0, 1 - Math.hypot((u - 0.15) * 1.1, (v - 0.65) * 1.8));
    const fresnel = Math.pow(r, 2.4) * 0.45;
    let val = clamp(0.16 + caustic * 0.52 + fresnel + (-v) * 0.12 + (-u) * 0.08, 0.04, 0.90);
    // Curved wet specular highlight arc upper-left
    const spec = Math.hypot((u + 0.44) * 1.25, (v + 0.42) * 1.25);
    if (spec < 0.22) val = 0.99;
    else if (spec < 0.34 && u < -0.15 && v < -0.10) val = Math.max(val, 0.78);
    orbBase[idx] = shade(R_ORB, val, dit);
  }
  // Build front golden prong collar cradling bottom of sphere
  const rimOcc = new Uint8Array(S * S);
  const rimCol = new Uint32Array(S * S);
  for (let y = 96; y <= 120; y++) for (let x = 40; x <= 120; x++) {
    const u = (x - ox) / 38;
    const curveY = 104 + (1 - u * u) * 12;
    const thick = 4.5 + (Math.abs(u) < 0.14 ? 5.5 : Math.abs(Math.abs(u) - 0.62) < 0.10 ? 3.5 : 0);
    if (Math.abs(u) <= 1.0 && Math.abs(y - curveY) <= thick) {
      const idx = y * S + x; rimOcc[idx] = 1;
      const lit = clamp(0.75 - Math.abs(u + 0.3) * 0.55 - (y - curveY) * 0.05, 0.12, 0.98);
      rimCol[idx] = shade(R_GOLD, lit, BAYER[y & 3][x & 3] / 16);
    }
  }

  const staticBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { staticBuf[i] = orbBase[i] || standBottom[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      staticBuf[i] = occ[i - S] && !occ[i + S] || y > 124 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function shine(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    if (r >= 4) { plot(cx - 1, cy - 1, MIST_C); plot(cx + 1, cy - 1, MIST_C); plot(cx - 1, cy + 1, MIST_C); plot(cx + 1, cy + 1, MIST_C); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(staticBuf);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    // Swirling strictly-opaque lavender/cyan mist ribbons inside sphere!
    for (let y = oy - orbR + 3; y <= oy + orbR - 3; y++) {
      const dy = y - oy;
      for (let x = ox - orbR + 3; x <= ox + orbR - 3; x++) {
        const dx = x - ox;
        const r = Math.hypot(dx, dy) / (orbR - 3);
        if (r >= 1.0) continue;
        const ang = Math.atan2(dy, dx);
        const swirl = Math.sin(r * 5.2 - ang * 2.0 - a * 2.0 + snoise(dx * 0.06, dy * 0.06) * 2.2);
        if (swirl < 0.36) continue;
        const dit = BAYER[y & 3][x & 3] / 16;
        const str = clamp((swirl - 0.36) / 0.64, 0, 1) * (1 - r * r * 0.85);
        if (str > dit * 0.95) {
          plot(x, y, mix(data[y * S + x], str > 0.62 ? MIST_L : MIST_C, str > 0.55 ? 0.65 : 0.42));
        }
      }
    }
    // Crisp specular glare arc reinforced on top of mist
    for (let y = 30; y <= 60; y++) for (let x = 42; x <= 74; x++) {
      const u = (x - ox) / orbR, v = (y - oy) / orbR;
      const sp = Math.hypot((u + 0.44) * 1.25, (v + 0.42) * 1.25);
      if (sp < 0.19) plot(x, y, WHITE);
    }
    // Twinkling cross-star sparkles
    for (const [sx, sy, time] of [[56, 48, 19], [86, 62, 34], [104, 46, 53], [52, 78, 62]]) {
      const r = Math.round(5.5 * pulse(t, time - 7, time, time + 1, time + 8));
      if (r >= 1) shine(sx, sy, r);
    }
    // Draw golden cradling rim in front
    for (let y = 96; y <= 120; y++) for (let x = 40; x <= 120; x++) {
      const i = y * S + x;
      if (rimOcc[i]) data[i] = rimCol[i];
      else if (rimOcc[i - 1] || rimOcc[i + 1] || rimOcc[i - S] || rimOcc[i + S]) data[i] = OUT_D;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystalball_hi;
},
function(){
const cranehook_hi = (() => {
  // 吊りフック　12fps・60コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_STEEL = makeRamp(["#282135", "#4c4a6b", "#7c89a6", "#b2c4dc", "#e2f0ff", "#fffdf5"], 12);
  const R_YELLOW = makeRamp(["#754215", "#ba6e14", "#f0a318", "#ffd43b", "#fff59e"], 10);
  const R_DARK = makeRamp(["#1a1524", "#2c2638", "#443d54", "#635c75"], 8);
  const OUT_D = hex("#1d1420"), OUT_M = hex("#3a3246"), OUT_L = hex("#5e5f7c");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  function renderField(sdf, shadeFn) {
    const buf = new Uint32Array(S * S), occ = new Uint8Array(S * S);
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const d = sdf(x, y); if (d > 0) continue;
      const idx = y * S + x; occ[idx] = 1;
      const gx = sdf(x + 1, y) - sdf(x - 1, y), gy = sdf(x, y + 1) - sdf(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      const nz = clamp(Math.pow(clamp(1 + d / 12, 0, 1), 0.7), 0.18, 1);
      const nx = (gx / gl) * 0.75, ny = (gy / gl) * 0.75;
      const nl = Math.hypot(nx, ny, nz) || 1;
      buf[idx] = shadeFn(x, y, d, clamp((-0.44 * nx - 0.52 * ny + 0.72 * nz) / nl, 0, 1), BAYER[y & 3][x & 3] / 16);
    }
    const out = new Uint32Array(S * S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (occ[i]) { out[i] = buf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
        out[i] = occ[i - S] && !occ[i + S] || y > 125 ? OUT_D : y < 50 ? OUT_L : OUT_M;
    }
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) px.set(out.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);
    return { x0, y0, w, h, px };
  }

  // Thick brushed steel crane hook curving smoothly right-open
  const hookSp = renderField(
    (x, y) => {
      const shank = cap(x, y, 80, 68, 80, 88, 9.0, 9.0);
      // Smooth rounded J-bowl arc centered at (80, 111), radius 22.5, open top-right
      const ang = Math.atan2(y - 111, x - 80); // -PI..PI
      const isOpen = (ang > -1.35 && ang < -0.22);
      const rad = Math.hypot(x - 80, y - 111);
      const arc = isOpen ? 99 : Math.abs(rad - 22.5) - (8.8 - Math.max(0, (ang + 0.25) < 0 ? 0 : 0) - (ang > -0.22 && ang < 0.2 ? 3.2 : 0));
      const tipEnd = cap(x, y, 102, 106, 105, 99, 5.2, 3.0);
      const topBend = cap(x, y, 80, 86, 76, 92, 8.6, 8.6);
      return smin(smin(shank, topBend, 2.5), Math.min(arc, tipEnd), 2.5);
    },
    (x, y, d, diff, dit) => {
      const spec = Math.pow(diff, 4) * 0.40;
      const edge = d > -2.0 ? -0.15 : 0;
      return shade(R_STEEL, clamp(0.18 + diff * 0.62 + spec + edge, 0.04, 0.99), dit);
    }
  );
  // Yellow spring safety latch gate (pivots near (84, 88))
  const gateSp = renderField(
    (x, y) => cap(x, y, 84, 88, 104, 102, 3.0, 2.5),
    (x, y, d, diff, dit) => shade(R_YELLOW, 0.30 + diff * 0.66, dit)
  );
  // Heavy black & yellow diagonal hazard-striped sheave pulley block
  const blockSp = renderField(
    (x, y) => {
      const dx = Math.abs(x - 80) - 34, dy = Math.abs(y - 48) - 24;
      const plate = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - 6.0;
      const lEye = Math.hypot(x - 54, y - 20) - 6.5;
      const rEye = Math.hypot(x - 106, y - 20) - 6.5;
      return Math.min(plate, Math.min(lEye, rEye));
    },
    (x, y, d, diff, dit) => {
      if (y < 24) return shade(R_STEEL, 0.34 + diff * 0.56, dit);
      // Central recessed steel pulley axle hub
      const hub = Math.hypot(x - 80, y - 48);
      if (hub < 14.5) {
        if (hub < 5.5) return shade(R_STEEL, 0.30 + diff * 0.65, dit);
        return shade(R_STEEL, 0.16 + diff * 0.44 + (hub > 12 ? -0.18 : 0), dit);
      }
      // Crisp industrial diagonal hazard stripes
      const stripe = Math.floor((x + y) / 11) & 1;
      const border = d > -3.0;
      if (border) return shade(R_DARK, 0.24 + diff * 0.45, dit);
      return shade(stripe ? R_YELLOW : R_DARK, (stripe ? 0.32 : 0.22) + diff * 0.60, dit);
    }
  );

  function blitRot(sp, pivX, pivY, ang, dx = 0, dy = 0) {
    const { x0, y0, w, h, px } = sp;
    const co = Math.cos(ang), si = Math.sin(ang);
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const r = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const mx = Math.round(pivX + co * cx - si * cy + dx), my = Math.round(pivY + si * cx + co * cy + dy);
    for (let ty = my - r; ty <= my + r; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + dy);
      for (let tx = mx - r; tx <= mx + r; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - (pivX + dx);
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const sway = 0.12 * Math.sin(a);
    const open = pulse(t, 6, 17, 24, 36);
    blitRot(hookSp, 80, 72, sway);
    blitRot(gateSp, 84, 88, sway + open * 0.72, -Math.round(14 * Math.sin(sway)), 0);
    blitRot(blockSp, 80, 22, sway * 0.25);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cranehook_hi;
},
function(){
const winch_hi = (() => {
  // ウインチ　12fps・48コマ
  const S = 160;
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_RED = makeRamp(["#4e1325", "#861d2e", "#be2d33", "#e84a39", "#ff886f", "#ffd0c2"], 12);
  const R_STEEL = makeRamp(["#221c30", "#424161", "#6c7696", "#9cb0ce", "#d4e6f8", "#fffdf5"], 12);
  const OUT_D = hex("#221420"), OUT_M = hex("#45212a"), OUT_L = hex("#6c3b46");
  const WHITE = hex("#fffdf5");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    const tx = x - 8;
    if (tx >= 1 && tx < S - 1 && y >= 1 && y < S - 1) { base[y * S + tx] = c; occ[y * S + tx] = 1; }
  }
  function fillRoundRect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r));
      const dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) put(x, y, fn(x, y));
    }
  }

  // Heavy red base plate frame (lower slab)
  fillRoundRect(18, 96, 130, 122, 4, (x, y) => {
    const top = y < 103;
    const bolt = (y > 107 && y < 115 && (Math.abs(x - 32) < 3 || Math.abs(x - 116) < 3));
    if (bolt) return R_STEEL[4];
    return shade(R_RED, clamp((top ? 0.72 : 0.42) + (y > 116 ? -0.18 : 0) - (x > 96 ? 0.14 : 0), 0.05, 0.96), BAYER[y & 3][x & 3] / 16);
  });
  // Left steel drum flange cheek
  fillRoundRect(31, 38, 42, 102, 5, (x, y) => shade(R_STEEL, clamp(0.68 - Math.abs(y - 60) / 56 - (x > 38 ? 0.15 : 0), 0.12, 0.95), BAYER[y & 3][x & 3] / 16));
  // Horizontal wound braided steel cable drum
  for (let y = 48; y <= 92; y++) for (let x = 42; x <= 96; x++) {
    const u = (y - 70) / 22;
    const cyl = Math.sqrt(Math.max(0, 1 - u * u));
    const coil = Math.sin((x - 42) * 1.45) * 0.16;
    const braid = Math.sin((x + y) * 1.8) * 0.05;
    const lit = clamp(0.16 + cyl * 0.62 + (u < -0.15 ? 0.18 : 0) + coil + braid, 0.04, 0.98);
    put(x, y, shade(R_STEEL, lit, BAYER[y & 3][x & 3] / 16));
  }
  // Right steel drum flange cheek
  fillRoundRect(96, 38, 107, 102, 5, (x, y) => shade(R_STEEL, clamp(0.64 - Math.abs(y - 60) / 56 - (x > 103 ? 0.16 : 0), 0.12, 0.95), BAYER[y & 3][x & 3] / 16));
  // Red gearbox housing mounted on right side
  fillRoundRect(104, 48, 128, 106, 8, (x, y) => {
    const d = Math.hypot(x - 114, y - 72);
    if (d < 8) return shade(R_STEEL, 0.25 + (72 - y) * 0.05, 0.5);
    const bevel = x < 109 || y < 53 ? 0.18 : x > 123 ? -0.18 : 0;
    return shade(R_RED, clamp(0.46 + bevel + (y < 76 ? 0.10 : -0.12), 0.08, 0.96), BAYER[y & 3][x & 3] / 16);
  });

  const drumSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { drumSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      drumSp[i] = occ[i - S] && !occ[i + S] || y > 114 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(drumSp);
    const t = frame % 48;
    const wind = pulse(t, 2, 19, 25, 44);
    const angle = Math.PI * 2 * wind;
    // Travelling shine highlight across coiled steel drum
    for (let x = 44; x <= 94; x += 6) {
      const sy = Math.round(58 + Math.sin(angle - x * 0.14) * 4);
      plot(x, sy, WHITE); plot(x + 1, sy, WHITE); plot(x + 2, sy, R_STEEL[10]);
    }
    // Descending/ascending vertical steel cable + loop eyelet on front-left!
    const ey = Math.round(134 - wind * 32);
    for (let y = 78; y <= ey - 8; y++) {
      const twist = ((y & 3) < 2) ? R_STEEL[9] : R_STEEL[5];
      plot(48, y, OUT_D); plot(49, y, R_STEEL[3]); plot(50, y, twist); plot(51, y, R_STEEL[6]); plot(52, y, OUT_D);
    }
    // Steel eyelet ring at cable end
    for (let j = -10; j <= 10; j++) for (let i = -9; i <= 9; i++) {
      const d = Math.hypot(i, j);
      if (d <= 9.5 && d >= 4.2) {
        const col = d > 8.2 || d < 5.2 ? OUT_D : shade(R_STEEL, clamp(0.68 - (i + j) * 0.04, 0.1, 0.96), 0.5);
        plot(50 + i, ey + j, col);
      }
    }
    // Rotating silver crank arm + dark cylindrical grip handle on right!
    const px = 106, py = 72;
    const armLen = 25;
    const gx = Math.round(px + Math.cos(angle) * armLen);
    const gy = Math.round(py + Math.sin(angle) * armLen);
    const steps = 32;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const cx = Math.round(px + (gx - px) * f);
      const cy = Math.round(py + (gy - py) * f);
      for (let dj = -4; dj <= 4; dj++) for (let di = -4; di <= 4; di++) {
        const d = Math.hypot(di, dj);
        if (d > 4.2) continue;
        plot(cx + di, cy + dj, d > 3.1 ? OUT_D : shade(R_STEEL, clamp(0.75 - (di + dj) * 0.08, 0.2, 0.98), 0.5));
      }
    }
    // Rotating dark rubber grip knob
    for (let dj = -7; dj <= 7; dj++) for (let di = -10; di <= 10; di++) {
      const d = Math.hypot(di / 10, dj / 7);
      if (d > 1.15) continue;
      plot(gx + 5 + di, gy + dj, d > 0.96 ? OUT_D : shade(R_STEEL, clamp(0.32 - dj * 0.05, 0.08, 0.65), 0.5));
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return winch_hi;
},
function(){
const shippingcontainer_hi = (() => {
  // 貨物コンテナ　12fps・72コマ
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_RED = makeRamp(["#491323", "#7d1c2b", "#b22a30", "#dd4432", "#f67452", "#ffa882"], 12);
  const R_STEEL = makeRamp(["#262033", "#4c4a6b", "#8392b4", "#b9cce6", "#ecf4ff"], 10);
  const OUT_D = hex("#241420"), OUT_M = hex("#4c1e2a"), OUT_L = hex("#8a3538");
  const INSIDE = hex("#1b121e");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }

  // Oblique isometric-ish container: long corrugated red left-front side + double doors on right end!
  // Corners: TBL(52,32), TFR(146,56), TFL(18,56), BFL(18,112), BFM(106,134), BFR(146,112) -> adjust nicely!
  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  function put(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { base[y * S + x] = c; occ[y * S + x] = 1; }
  }

  for (let y = 32; y <= 132; y++) for (let x = 16; x <= 148; x++) {
    const dit = BAYER[y & 3][x & 3] / 16;
    // Left-front long corrugated side: x=18..102, top slope 54->74, bot slope 110->130
    if (x >= 18 && x <= 102) {
      const f = (x - 18) / 84;
      const topY = 54 + f * 20, botY = 110 + f * 20;
      if (y >= topY && y <= botY) {
        const edge = (x < 23 || x > 97 || y < topY + 5 || y > botY - 5);
        const corner = (x < 24 || x > 96) && (y < topY + 6 || y > botY - 6);
        if (corner) { put(x, y, shade(R_STEEL, 0.48 + (y < topY + 6 ? 0.2 : -0.15), dit)); continue; }
        if (edge) { put(x, y, shade(R_RED, y < topY + 5 ? 0.68 : 0.34, dit)); continue; }
        const rib = Math.sin((x - 23) * 0.78);
        put(x, y, shade(R_RED, clamp(0.50 + rib * 0.24 - f * 0.08, 0.08, 0.96), dit));
        continue;
      }
    }
    // Right end face (receding up-right: x=103..145, top slope 74->54, bot slope 130->110)
    if (x > 102 && x <= 145) {
      const f = (x - 102) / 43;
      const topY = 74 - f * 20, botY = 130 - f * 20;
      if (y >= topY && y <= botY) {
        const corner = (x < 107 || x > 140) && (y < topY + 6 || y > botY - 6);
        const frame = x < 107 || x > 140 || y < topY + 5 || y > botY - 5;
        if (corner) { put(x, y, shade(R_STEEL, 0.36 + (y < topY + 6 ? 0.16 : -0.12), dit)); continue; }
        if (frame) { put(x, y, shade(R_RED, 0.28 + (y < topY + 5 ? 0.14 : -0.06), dit)); continue; }
        // Dark open interior behind moving door (right door static closed)
        if (x < 123) { put(x, y, INSIDE); continue; }
        // Right static door with vertical silver lock bar
        const lock = Math.abs(x - 131) < 2 && y > topY + 7 && y < botY - 7;
        put(x, y, lock ? shade(R_STEEL, 0.66 - (x - 130) * 0.18, dit) : shade(R_RED, 0.28 + Math.sin(x * 0.8) * 0.08, dit));
        continue;
      }
    }
    // Top roof slab (skewed parallelogram)
    if (y >= 32 && y < 74) {
      // Parametrize along u=0..1 (length 18->102), v=0..1 (width 0->43)
      // Solve x = 18 + 84u + 43v, y = 54 + 20u - 20v
      const u = ((x - 18) * 20 + (y - 54) * 43) / (84 * 20 + 43 * 20);
      const v = ((x - 18) * 20 - (y - 54) * 84) / (43 * 20 + 84 * 20);
      if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
        const corner = (u < 0.06 || u > 0.94) && (v < 0.14 || v > 0.86);
        if (corner) { put(x, y, shade(R_STEEL, 0.68, dit)); continue; }
        const rib = Math.sin(u * 38) * 0.14;
        put(x, y, shade(R_RED, clamp(0.76 + rib - v * 0.08, 0.25, 0.98), dit));
      }
    }
  }

  const boxSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { boxSp[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      boxSp[i] = occ[i - S] && !occ[i + S] || y > 118 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  function plot(x, y, c) { if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c; }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  return function(frame = 0) {
    data.set(boxSp);
    const t = frame % 72;
    const release = pulse(t, 4, 14, 54, 65);
    const open = pulse(t, 15, 34, 38, 54);
    // Swinging left cargo door (hinged on left edge x=106, swinging outward-left as it narrows!)
    const dw = Math.max(4, Math.round(17 * (1 - open * 0.68)));
    for (let dx = 0; dx < dw; dx++) {
      const f = dx / 17;
      const x = 106 + dx;
      const topY = Math.round(77 - f * 8 + open * 3 * (dx / dw));
      const botY = Math.round(123 - f * 8 + open * 5 * (dx / dw));
      for (let y = topY; y <= botY; y++) {
        const border = dx === 0 || dx === dw - 1 || y === topY || y === botY;
        const bar = Math.abs(dx - Math.round(dw * 0.52)) <= 1 && y > topY + 2 && y < botY - 2;
        if (border) plot(x, y, OUT_D);
        else if (bar) plot(x, y, shade(R_STEEL, 0.72 - (dx % 2) * 0.14, 0.5));
        else plot(x, y, shade(R_RED, clamp(0.36 + open * 0.18 + Math.sin(dx * 0.8) * 0.08, 0.1, 0.9), BAYER[y & 3][x & 3] / 16));
      }
    }
    // Animated silver locking latch lever on door!
    const lx = 106 + Math.round(dw * 0.55), ly = 98;
    const ang = -1.25 * release;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let k = 0; k <= 10; k++) {
      const px = Math.round(lx + ca * k), py = Math.round(ly + sa * k);
      plot(px, py + 1, OUT_D); plot(px, py, R_STEEL[9]); plot(px + 1, py, R_STEEL[8]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shippingcontainer_hi;
},
function(){
const handcart_hi = (() => {
  // 荷車　12fps・48コマ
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_WOOD = makeRamp(["#492123", "#753620", "#a65526", "#d27d31", "#f2ad4b", "#ffe096"], 12);
  const R_IRON = makeRamp(["#221b2c", "#3e3b56", "#6a7492", "#9fb3d4", "#d8ebfc"], 10);
  const OUT_D = hex("#24141e"), OUT_M = hex("#4c241f"), OUT_L = hex("#7f4526");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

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
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }

  // Build slatted wooden cart body + two long pulling shafts
  const boxBuf = new Uint32Array(S * S);
  const boxOcc = new Uint8Array(S * S);
  function putBox(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { boxBuf[y * S + x] = c; boxOcc[y * S + x] = 1; }
  }
  for (let y = 34; y <= 112; y++) for (let x = 18; x <= 148; x++) {
    const dit = BAYER[y & 3][x & 3] / 16;
    const g = (snoise(x * 0.14, y * 0.65) - 0.5) * 0.14;
    // Far pulling shaft (higher slope right)
    if (cap(x, y, 88, 92, 142, 74, 3.6, 3.0) <= 0) {
      putBox(x, y, shade(R_WOOD, 0.34 + g, dit));
    }
    // Deep cargo box interior glimpsed at top
    const inTop = y >= 40 && y <= 54 && x >= 22 + (54 - y) * 1.1 && x <= 90 + (54 - y) * 0.7;
    if (inTop) {
      const lip = y < 44 || x < 26 + (54 - y) * 1.1 || x > 86 + (54 - y) * 0.7;
      putBox(x, y, shade(R_WOOD, clamp((lip ? 0.76 : 0.24) + g, 0.08, 0.96), dit));
      continue;
    }
    // Front-left angled wooden slatted side wall
    if (x >= 22 && x <= 90 && y >= 54 && y <= 98) {
      const top = y < 58, bot = y > 93;
      const strap = Math.abs(x - 36) < 2 || Math.abs(x - 76) < 2;
      if (strap) { putBox(x, y, shade(R_IRON, 0.44 + (top ? 0.2 : 0), dit)); continue; }
      const slat = (y - 54) % 11;
      const v = clamp(0.56 + g + (top ? 0.18 : bot ? -0.16 : 0) - (slat === 0 ? 0.28 : 0), 0.10, 0.94);
      putBox(x, y, shade(R_WOOD, v, dit));
    }
    // Near pulling shaft (bright wooden beam projecting right-up)
    if (cap(x, y, 88, 100, 146, 86, 4.0, 3.4) <= 0) {
      const d = cap(x, y, 88, 100, 146, 86, 4.0, 3.4);
      putBox(x, y, shade(R_WOOD, clamp(0.62 + g + (d > -2 ? -0.16 : 0.12), 0.12, 0.96), dit));
    }
  }
  const boxOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (boxOcc[i]) { boxOut[i] = boxBuf[i]; continue; }
    if (boxOcc[i - 1] || boxOcc[i + 1] || boxOcc[i - S] || boxOcc[i + S])
      boxOut[i] = boxOcc[i - S] && !boxOcc[i + S] ? OUT_D : y < 58 ? OUT_L : OUT_M;
  }

  // Helper to draw a crisp spoked wooden wheel with iron tire rim
  function drawWheel(cx, cy, rOuter, ang, dark) {
    const ri = Math.ceil(rOuter) + 2;
    const wRamp = dark ? R_WOOD.slice(0, 8) : R_WOOD;
    const iRamp = dark ? R_IRON.slice(0, 7) : R_IRON;
    // 8 spokes first
    for (let k = 0; k < 8; k++) {
      const sa = ang + (k * Math.PI) / 4;
      const dx = Math.cos(sa), dy = Math.sin(sa);
      for (let d = 5; d < rOuter - 5; d++) {
        const px = Math.round(cx + dx * d), py = Math.round(cy + dy * d);
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= 1.8) {
            const xx = px + ox, yy = py + oy;
            if (xx >= 0 && xx < S && yy >= 0 && yy < S)
              data[yy * S + xx] = Math.hypot(ox, oy) > 1.2 ? OUT_D : shade(wRamp, 0.56 - (ox + oy) * 0.1, 0.5);
          }
        }
      }
    }
    // Outer wooden felloe + iron tire band
    for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
      const d = Math.hypot(i, j);
      if (d > rOuter + 1.2 || d < rOuter - 6.8) continue;
      const xx = cx + i, yy = cy + j;
      if (xx < 0 || xx >= S || yy < 0 || yy >= S) continue;
      if (d > rOuter || d < rOuter - 5.6) data[yy * S + xx] = OUT_D;
      else if (d > rOuter - 2.3) data[yy * S + xx] = shade(iRamp, clamp(0.62 - (i + j) / rOuter * 0.25, 0.1, 0.98), 0.5);
      else data[yy * S + xx] = shade(wRamp, clamp(0.64 - (i + j) / rOuter * 0.22, 0.1, 0.96), 0.5);
    }
    // Center iron hub
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) {
      const d = Math.hypot(i, j);
      if (d > 8.0) continue;
      const xx = cx + i, yy = cy + j;
      data[yy * S + xx] = d > 6.8 ? OUT_D : d < 3.0 ? iRamp[iRamp.length - 1] : shade(iRamp, clamp(0.58 - (i + j) * 0.06, 0.1, 0.96), 0.5);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    // Far wheel behind cart
    drawWheel(78, 102, 24, a, true);
    // Gently rocking cart body & pulling shafts
    const rock = 0.052 * Math.sin(a * 2);
    const co = Math.cos(rock), si = Math.sin(rock);
    const pivX = 58, pivY = 98;
    for (let ty = 28; ty <= 118; ty++) for (let tx = 14; tx <= 152; tx++) {
      const dxp = tx - pivX, dyp = ty - pivY;
      const sx = Math.round(co * dxp + si * dyp + pivX);
      const sy = Math.round(-si * dxp + co * dyp + pivY);
      if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
        const c = boxOut[sy * S + sx];
        if (c) data[ty * S + tx] = c;
      }
    }
    // Near foreground big spoked wooden wheel
    drawWheel(56, 106, 29, a, false);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handcart_hi;
},
function(){
const golfcart_hi = (() => {
  // ゴルフカート　12fps・48コマ
  const S = 160;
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
  const R_WHITE = makeRamp(["#6e7b99", "#a3b5d4", "#d1e1f5", "#eff6ff", "#fffef8"], 10);
  const R_GREEN = makeRamp(["#0b3530", "#0e6d4d", "#1ab26b", "#5be079", "#b7f68e"], 10);
  const R_SEAT = makeRamp(["#252136", "#403c59", "#656585", "#9499b8"], 8);
  const R_TIRE = makeRamp(["#1a1624", "#2f2c40", "#4d4c68", "#787c99"], 8);
  const OUT_D = hex("#1e1624"), OUT_M = hex("#3a3750"), OUT_L = hex("#6b7899");
  const TAIL = hex("#f03b49"), HEAD = hex("#fff598");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }

  // Build car chassis, green body panels, white stripe, bench seat, steering wheel, struts
  const carBuf = new Uint32Array(S * S);
  const carOcc = new Uint8Array(S * S);
  function putC(x, y, c) {
    if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) { carBuf[y * S + x] = c; carOcc[y * S + x] = 1; }
  }
  function fillBox(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = Math.max(0, x0 + r - x, x - (x1 - r)), dy = Math.max(0, y0 + r - y, y - (y1 - r));
      if (Math.hypot(dx, dy) <= r) putC(x, y, fn(x, y));
    }
  }

  // Vertical roof support struts + steering column
  for (let y = 40; y <= 84; y++) {
    for (let i = 0; i < 4; i++) {
      putC(32 + i, y, shade(R_SEAT, 0.5 + (i < 2 ? 0.2 : -0.15), 0.5));
      const fx = Math.round(108 - (y - 40) * 0.20) + i;
      putC(fx, y, shade(R_WHITE, 0.72 - (i * 0.12), 0.5));
    }
  }
  // Windshield glass glint edge on front strut
  for (let y = 42; y <= 76; y++) {
    const fx = Math.round(112 - (y - 40) * 0.20);
    putC(fx, y, R_WHITE[9]); putC(fx + 1, y, R_WHITE[7]);
  }
  // Steering column & wheel
  for (let y = 64; y <= 92; y++) for (let x = 90; x <= 116; x++) {
    if (cap(x, y, 108, 86, 98, 69, 2.5, 2.0) <= 0) putC(x, y, R_SEAT[2]);
    if (cap(x, y, 91, 71, 104, 67, 2.2, 2.2) <= 0) putC(x, y, R_SEAT[4]);
  }
  // Bench seat cushion & upright backrest
  fillBox(34, 68, 48, 92, 5, (x, y) => shade(R_WHITE, 0.72 - (y - 68) / 42 - (x > 44 ? 0.18 : 0), 0.5));
  fillBox(38, 86, 76, 97, 4, (x, y) => shade(R_WHITE, 0.80 - (y - 86) / 20, 0.5));
  // Rear green body engine deck
  fillBox(18, 76, 72, 114, 10, (x, y) => {
    const dit = BAYER[y & 3][x & 3] / 16;
    if (x < 26 && y >= 86 && y <= 98) return TAIL;
    if (y >= 92 && y <= 99) return shade(R_WHITE, 0.78, dit);
    if (y > 106) return shade(R_SEAT, 0.24, dit);
    return shade(R_GREEN, clamp(0.68 - (y - 76) / 56 + (y < 83 ? 0.18 : 0), 0.1, 0.96), dit);
  });
  // Lower chassis step platform
  fillBox(58, 104, 118, 118, 4, (x, y) => shade(R_SEAT, y < 109 ? 0.45 : 0.20, 0.5));
  // Front sloped green cowl hood with warm headlight!
  for (let y = 78; y <= 116; y++) {
    const f = (y - 78) / 38;
    const rx = Math.round(118 + Math.sin(f * Math.PI * 0.72) * 24);
    for (let x = 96; x <= rx; x++) {
      if (x > 134 && y >= 90 && y <= 99) { putC(x, y, HEAD); continue; }
      if (y > 108) { putC(x, y, shade(R_SEAT, 0.26, 0.5)); continue; }
      putC(x, y, shade(R_GREEN, clamp(0.76 - f * 0.45 + (x < 106 ? -0.10 : 0), 0.12, 0.96), BAYER[y & 3][x & 3] / 16));
    }
  }
  const carSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (carOcc[i]) { carSp[i] = carBuf[i]; continue; }
    if (carOcc[i - 1] || carOcc[i + 1] || carOcc[i - S] || carOcc[i + S])
      carSp[i] = carOcc[i - S] && !carOcc[i + S] || y > 108 ? OUT_D : y < 62 ? OUT_L : OUT_M;
  }

  // Flat white overhanging canopy roof bouncing slightly out-of-phase
  const roofBuf = new Uint32Array(S * S);
  const roofOcc = new Uint8Array(S * S);
  for (let y = 30; y <= 46; y++) for (let x = 22; x <= 118; x++) {
    const dx = Math.max(0, 27 - x, x - 113), dy = Math.max(0, 35 - y, y - 41);
    if (Math.hypot(dx, dy) <= 5.5) {
      roofOcc[y * S + x] = 1;
      roofBuf[y * S + x] = shade(R_WHITE, clamp(0.92 - (y - 30) / 20, 0.35, 1.0), BAYER[y & 3][x & 3] / 16);
    }
  }
  const roofSp = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (roofOcc[i]) { roofSp[i] = roofBuf[i]; continue; }
    if (roofOcc[i - 1] || roofOcc[i + 1] || roofOcc[i - S] || roofOcc[i + S]) roofSp[i] = y < 38 ? OUT_L : OUT_D;
  }

  function blit(src, dy) {
    for (let y = 20; y < 128; y++) {
      const ty = y + dy; if (ty < 0 || ty >= S) continue;
      const sr = y * S, dr = ty * S;
      for (let x = 12; x < 148; x++) { const c = src[sr + x]; if (c) data[dr + x] = c; }
    }
  }
  function drawWheel(cx, cy, ang) {
    for (let j = -19; j <= 19; j++) for (let i = -19; i <= 19; i++) {
      const d = Math.hypot(i, j);
      if (d > 19.2) continue;
      if (d > 17.6) { data[(cy + j) * S + (cx + i)] = OUT_D; continue; }
      if (d > 10.5) {
        data[(cy + j) * S + (cx + i)] = shade(R_TIRE, clamp(0.45 - (i + j) * 0.02, 0.08, 0.85), BAYER[(cy + j) & 3][(cx + i) & 3] / 16);
      } else {
        const ra = Math.atan2(j, i) - ang;
        const spoke = Math.cos(ra * 4) > 0.35;
        data[(cy + j) * S + (cx + i)] = d > 9.2 ? OUT_D : shade(spoke ? R_WHITE : R_SEAT, clamp(0.75 - d * 0.04, 0.2, 0.98), 0.5);
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const dy = Math.round(1.8 * Math.sin(a * 2));
    const ry = Math.round(2.6 * Math.sin(a * 2 - 0.48));
    blit(carSp, dy);
    blit(roofSp, ry);
    drawWheel(46, 114, a * 2);
    drawWheel(116, 114, a * 2);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golfcart_hi;
},
function(){
const spaceshuttle_hi = (() => {
  // スペースシャトル　12fps・48コマ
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
  function makeRamp(stops, n = 12) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  const R_WHITE = makeRamp(["#5f6a8c", "#8e9ebc", "#bacbe2", "#e2eefa", "#fffdf6"], 12);
  const R_TILE = makeRamp(["#181526", "#2c2840", "#494766", "#6c6f8f"], 8);
  const R_JET = makeRamp(["#103d66", "#1676dc", "#3cbcff", "#a8eeff", "#ffffff"], 12);
  const OUT_D = hex("#181528"), OUT_M = hex("#363554"), OUT_L = hex("#657299");
  const BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); }
  function shade(ramp, v, d) { return ramp[clamp((v * (ramp.length - 1) + (d - 0.5) * 0.42) | 0, 0, ramp.length - 1)]; }
  function triSDF(px, py, ax, ay, bx, by, cx, cy) {
    const e0x = bx - ax, e0y = by - ay, e1x = cx - bx, e1y = cy - by, e2x = ax - cx, e2y = ay - cy;
    const v0x = px - ax, v0y = py - ay, v1x = px - bx, v1y = py - by, v2x = px - cx, v2y = py - cy;
    const t0 = clamp((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y), 0, 1);
    const t1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    const t2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    const pq = Math.min(Math.hypot(v0x - e0x * t0, v0y - e0y * t0), Math.hypot(v1x - e1x * t1, v1y - e1y * t1), Math.hypot(v2x - e2x * t2, v2y - e2y * t2));
    const s = Math.sign(e0x * e2y - e0y * e2x);
    return pq * (s * (v0x * e0y - v0y * e0x) > 0 && s * (v1x * e1y - v1y * e1x) > 0 && s * (v2x * e2y - v2y * e2x) > 0 ? -1 : 1);
  }
  function cap(px, py, ax, ay, bx, by, r0, r1) {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)) - (r0 + (r1 - r0) * t);
  }

  // Draw sleek orbiter in canonical horizontal-facing-right local frame, then rotate -36° up-right!
  const angBase = -0.64; // facing upper-right!
  const coB = Math.cos(-angBase), siB = Math.sin(-angBase);
  const cxB = 88, cyB = 76;

  function toLocal(x, y) {
    const dx = x - cxB, dy = y - cyB;
    return [dx * coB - dy * siB, dx * siB + dy * coB];
  }
  function orbSDF(x, y) {
    const [u, v] = toLocal(x, y);
    // Fuselage cylindrical nose -> tail (u: -44..+56)
    const body = cap(u, v, -42, 0, 48, 2, 13.5, 9.5);
    const nose = cap(u, v, 44, 2, 59, 4, 8.8, 3.2);
    // Near delta wing swept back-down
    const wingN = triSDF(u, v, 24, 6, -34, 4, -42, 34);
    // Far delta wing peeking back-up
    const wingF = triSDF(u, v, 14, -7, -34, -8, -36, -24);
    // Tall swept vertical tail fin!
    const tail = triSDF(u, v, -12, -10, -40, -10, -44, -38);
    // Aft rocket engine nozzle bell
    const noz = cap(u, v, -46, 3, -55, 4, 7.2, 8.4);
    return Math.min(smin(smin(body, nose, 3.0), wingN, 2.0), Math.min(wingF, Math.min(tail, noz)));
  }

  const base = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  for (let y = 14; y <= 148; y++) for (let x = 14; x <= 152; x++) {
    const d = orbSDF(x, y); if (d > 0) continue;
    const idx = y * S + x; occ[idx] = 1;
    const [u, v] = toLocal(x, y);
    const dit = BAYER[y & 3][x & 3] / 16;
    const gx = orbSDF(x + 1, y) - orbSDF(x - 1, y), gy = orbSDF(x, y + 1) - orbSDF(x, y - 1);
    const gl = Math.hypot(gx, gy) || 1;
    const nz = clamp(Math.pow(clamp(1 + d / 12, 0, 1), 0.7), 0.2, 1);
    const diff = clamp((-0.4 * (gx / gl) - 0.55 * (gy / gl) + 0.72 * nz), 0, 1);

    // Black thermal protection nose cap
    if (u > 44) { base[idx] = shade(R_TILE, 0.26 + diff * 0.56, dit); continue; }
    // Thruster nozzle bell
    if (u < -46) { base[idx] = shade(R_TILE, 0.20 + diff * 0.52, dit); continue; }
    // Black thermal leading edges on wings & underside belly tile trim
    const wingLead = (u > -40 && u < 24 && Math.abs(v - (6 + (24 - u) * 0.04)) < 2.5);
    const belly = v > 8 && u < 44 && u > -40 && (Math.abs(v - 13.5) < 4.5);
    if (belly) { base[idx] = shade(R_TILE, 0.18 + diff * 0.36, dit); continue; }
    // Dark cockpit windshield windows arc
    if (u > 28 && u < 40 && v > -8.5 && v < -1.5) {
      base[idx] = shade(R_JET, 0.18 + (u - 28) * 0.03, dit); continue;
    }
    // Payload bay panel seam lines along fuselage back
    const baySeam = (u > -18 && u < 24 && Math.abs(v + 3.5) < 0.7) || (Math.abs(u + 18) < 0.8 && v > -12 && v < 4) || (Math.abs(u - 22) < 0.8 && v > -12 && v < 4);
    const tailTip = u < -36 && v < -28;
    const val = clamp((tailTip ? 0.42 : 0.34) + diff * 0.60 - (baySeam ? 0.28 : 0), 0.10, 0.99);
    base[idx] = shade(R_WHITE, val, dit);
  }
  const orbBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (occ[i]) { orbBuf[i] = base[i]; continue; }
    if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S])
      orbBuf[i] = occ[i - S] && !occ[i + S] || y > 108 ? OUT_D : y < 56 ? OUT_L : OUT_M;
  }

  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (orbBuf[y * S + x]) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) px.set(orbBuf.subarray((y0 + j) * S + x0, (y0 + j) * S + x1 + 1), j * w);

  function drawPlume(ox, oy, pulse) {
    const len = 34 + pulse * 10;
    for (let y = 84; y <= 148; y++) for (let x = 10; x <= 74; x++) {
      const [u, v] = toLocal(x - ox, y - oy);
      if (u > -52 || u < -52 - len) continue;
      const f = (-52 - u) / len;
      const maxW = 10.5 * (1 - f * f * 0.85) + Math.sin(u * 0.55 + pulse * 3) * 1.4;
      const d = Math.abs(v - 4) / Math.max(1, maxW);
      if (d > 1.0) continue;
      const dit = BAYER[y & 3][x & 3] / 16;
      const heat = clamp(1.0 - f * 0.65 - d * 0.55, 0.04, 1.0);
      if (heat < 0.22 && dit > heat / 0.22) continue;
      data[y * S + x] = shade(R_JET, heat, dit);
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const pitch = -0.068 * Math.sin(a);
    const bob = Math.round(3.5 * Math.cos(a));
    const push = Math.sin(a * 6);
    drawPlume(Math.round(push * 2), bob - Math.round(push), push);
    const co = Math.cos(pitch), si = Math.sin(pitch);
    const pivX = 88, pivY = 76;
    const rad = Math.ceil(Math.hypot(w, h) * 0.52) + 2;
    const cx = x0 + w * 0.5 - pivX, cy = y0 + h * 0.5 - pivY;
    const mx = Math.round(pivX + co * cx - si * cy), my = Math.round(pivY + si * cx + co * cy + bob);
    for (let ty = my - rad; ty <= my + rad; ty++) {
      if (ty < 0 || ty >= S) continue;
      const dyP = ty - (pivY + bob);
      for (let tx = mx - rad; tx <= mx + rad; tx++) {
        if (tx < 0 || tx >= S) continue;
        const dxP = tx - pivX;
        const sx = Math.round(co * dxP + si * dyP + pivX - x0);
        const sy = Math.round(-si * dxP + co * dyP + pivY - y0);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) { const c = px[sy * w + sx]; if (c) data[ty * S + tx] = c; }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spaceshuttle_hi;
}
]);
