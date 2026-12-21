window.pixelBatch("2081-hi",[
function(){
const kalimba_hi = (() => {
  // カリンバ　12fps・66コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#21121c"), outM: hex("#4d2024"), outL: hex("#853c28"),
    hole: hex("#1b1019"), white: hex("#fffdf9"), glint: hex("#ffe085")
  };
  const woodR = makeRamp(["#401b1e", "#6e2b21", "#994424", "#c2642c", "#e38c42", "#f7b865", "#ffd98c"], 16);
  const metalR = makeRamp(["#38334d", "#636b8c", "#97a3c4", "#cad5eb", "#f0f5ff", "#ffffff"], 12);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function rrectDist(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - (hw - r);
    const dy = Math.abs(py - cy) - (hh - r);
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  // Static rounded mahogany wooden soundbox spanning x=26..134 (109px), y=18..142 (125px ~78.1% occ)
  const cx = 80, cy = 80;
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  for (let y = 18; y <= 142; y++) {
    for (let x = 25; x <= 135; x++) {
      // Slightly wider rounded lower body like classic kalimba
      const taper = 50.0 + ((y - 18) / 124) * 5.0;
      const d = rrectDist(x, y, cx, cy, taper, 61.5, 16);
      if (d > 0) continue;
      const i = y * size + x;
      baseOcc[i] = 1;

      const grain = (Math.sin(x * 0.42 + sNoise(x * 0.08, y * 0.05) * 3.0) * 0.5 + 0.5) * 0.16 - 0.08;
      let v = 0.54 - ((x - cx) / 72) * 0.16 - ((y - cy) / 96) * 0.16 + grain;
      if (y < 26) v += 0.24; // warm rounded top shoulder bevel
      if (y > 128) v -= 0.22; // lower thickness shadow
      if (d > -3.5) v += (x + y < 158 ? 0.16 : -0.18);

      // Decorative recessed acoustic cross-lines behind tines
      if (y >= 46 && y <= 55) v -= 0.12;
      if (y >= 28 && y <= 38) v -= 0.10;

      // Central lower circular soundhole (cx=80, cy=105, r=21.5) with carved beveled wood rim!
      const dh = Math.hypot(x - cx, y - 105);
      if (dh <= 18.0) {
        baseCol[i] = dh > 15.2 ? woodR[2] : P.hole;
        continue;
      } else if (dh <= 22.8) {
        // Carved golden-lit soundhole bevel ring
        v = 0.48 + ((y - 105) / 22.8) * 0.28 + ((x - cx) / 22.8) * 0.14;
      }
      baseCol[i] = sampleRamp(woodR, v, x, y, 0.06);
    }
  }

  // Horizontal mounting saddle bars & rear metal bridge bar
  function drawBridge(bufCol, bufOcc) {
    for (let y = 37; y <= 46; y++) {
      for (let x = 35; x <= 125; x++) {
        const i = y * size + x;
        let v = 0.46 - ((y - 37) / 9) * 0.32;
        if (y === 39 || y === 40) v = 0.90;
        if (y === 45 || y === 46) v = 0.16;
        // Little steel mounting screw heads near ends
        if ((Math.abs(x - 42) < 2.2 || Math.abs(x - 118) < 2.2 || Math.abs(x - 80) < 2.2) && Math.abs(y - 41.5) < 2.2) {
          v = y < 41.5 ? 0.95 : 0.22;
        }
        bufCol[i] = v > 0.92 ? P.white : sampleRamp(metalR, v, x, y, 0.04);
      }
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 66) + 66) % 66;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // 11 gleaming fanned spring-steel metal tines vibrating sequentially!
    for (let k = 0; k < 11; k++) {
      const n = (t + 66 - k * 6) % 66;
      const buzz = n < 13 ? Math.sin(2.53 * n) * (13 - n) / 13 : 0;
      const baseLen = 58 - Math.abs(k - 5) * 4.4;
      const len = baseLen + buzz * 4.5;
      const kx = 40 + k * 8;
      const ky0 = 26;
      const ky1 = Math.round(ky0 + len);
      // Soft contact shadow under each metal tine
      for (let y = ky0 + 2; y <= ky1 + 3; y++) {
        for (let x = kx - 1; x <= kx + 4; x++) {
          workCol[y * size + x] = lerpColor(workCol[y * size + x], P.outD, 0.36);
        }
      }
      // Glossy beveled steel tine body + curved bright tip highlight
      for (let y = ky0; y <= ky1; y++) {
        const u = (y - ky0) / Math.max(1, ky1 - ky0);
        for (let x = kx - 2; x <= kx + 2; x++) {
          const lx = (x - kx) / 2.2;
          let mv = 0.56 - lx * 0.26 + Math.sin(u * Math.PI) * 0.16;
          if (Math.abs(buzz) > 0.28 && u > 0.72) mv = 0.96;
          if (y === ky1) mv = 0.20;
          else if (y === ky1 - 2) mv = 0.94;
          else if (x === kx - 2) mv = 0.88;
          else if (x === kx + 2) mv = 0.24;
          workCol[y * size + x] = mv > 0.93 ? P.white : sampleRamp(metalR, mv, x, y, 0.04);
        }
      }
    }

    drawBridge(workCol, workOcc);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 110 ? P.outD : y < 40 ? P.outL : P.outM;
        }
      }
    }

    // Traveling warm golden gleam gliding around the carved soundhole bevel rim
    const ph = t * Math.PI / 33;
    const gx = Math.round(cx + Math.cos(ph) * 20.5);
    const gy = Math.round(105 + Math.sin(ph) * 20.5);
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) {
          data[(gy + j) * size + (gx + i)] = (i === 0 && j === 0) ? P.white : P.glint;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kalimba_hi;
},
function(){
const conga_hi = (() => {
  // コンガ　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#211224"), outM: hex("#521b22"), outL: hex("#853624"),
    white: hex("#fffceb")
  };
  const woodR = makeRamp(["#47121b", "#701c20", "#9e2b21", "#c94424", "#ed7232", "#fca858"], 16);
  const chromeR = makeRamp(["#2f2b42", "#565578", "#8892b5", "#bcc7e3", "#e8f0fc", "#ffffff"], 14);
  const skinR = makeRamp(["#9e734c", "#c99f72", "#e8c89c", "#f7e4be", "#fff8de", "#ffffff"], 12);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Barrel-shaped wooden conga drum spanning y=18..142 (125px ~78.1% occ)
  const cx = 80;
  function drumHW(y) {
    const u = (y - 36) / 104;
    if (u < 0 || u > 1) return -1;
    // Bulges smoothly out at upper shoulder then tapers gracefully down toward base
    return 44.5 + Math.sin(u * Math.PI * 0.92) * 5.8 - Math.pow(u, 1.55) * 19.5;
  }

  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  // 1) Barrel wooden staves body + chrome bottom band + curved chrome upper rim hoop
  for (let y = 34; y <= 142; y++) {
    const hw = drumHW(Math.max(36, Math.min(140, y)));
    if (hw <= 0) continue;
    for (let x = Math.floor(cx - hw - 1); x <= Math.ceil(cx + hw + 1); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1.0) continue;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      // Follow bottom curve ellipse
      const botArc = 132 + 10.5 * nz;
      if (y > botArc) continue;
      const i = y * size + x;
      baseOcc[i] = 1;

      const isBotHoop = y > botArc - 9 && y <= botArc - 2;
      const isTopHoop = y < 44 + 13.5 * nz;
      if (isBotHoop || isTopHoop) {
        let mv = 0.22 + nz * 0.54 - u * 0.24;
        if (Math.abs(u + 0.36) < 0.16) mv = 0.96;
        if (isTopHoop && y < 40 + 13.5 * nz) mv += 0.12;
        baseCol[i] = mv > 0.94 ? P.white : sampleRamp(chromeR, mv, x, y, 0.05);
      } else {
        // Vertical wooden stave joins + subtle mahogany wood grain!
        const ang = Math.asin(clamp(u, -1, 1));
        const staveCount = 9;
        const stavePhase = Math.abs(Math.sin(ang * staveCount * 0.5));
        const isSeam = stavePhase < 0.08;
        const grain = (sNoise(ang * 14, y * 0.06) - 0.5) * 0.10;
        let v = 0.22 + nz * 0.56 - u * 0.22 + grain - (isSeam ? 0.18 : 0);
        // Glossy vertical wood lacquer sheen left-of-center
        if (u > -0.62 && u < -0.26) v += 0.20;
        if (y > 118) v -= 0.16 * ((y - 118) / 24);
        baseCol[i] = sampleRamp(woodR, v, x, y, 0.06);
      }
    }
  }

  // 2) Five gleaming chrome tuning lug hooks & bolts ringing the upper drum body
  const lugAngs = [-1.18, -0.58, 0, 0.58, 1.18];
  for (const ang of lugAngs) {
    const hwTop = drumHW(46);
    const lx = cx + Math.sin(ang) * (hwTop + 0.5);
    const ly = 44 + Math.cos(ang) * 14.5;
    // Vertical chrome tension plate + bolt rod
    for (let dy = 0; dy <= 24; dy++) {
      const py = Math.round(ly + dy);
      const halfW = dy < 9 ? 2.4 : 4.2;
      for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
        const px = Math.round(lx + dx);
        if (px < 2 || px >= size - 2 || py < 2 || py >= size - 2) continue;
        const i = py * size + px;
        let v = 0.30 + (1 - Math.abs(dx) / halfW) * 0.52 - (dx / halfW) * 0.22;
        if (dy === 14 || dy === 15) v = 0.96;
        if (dy > 20) v -= 0.22;
        baseCol[i] = v > 0.93 ? P.white : sampleRamp(chromeR, v, px, py, 0.04);
        baseOcc[i] = 1;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const hitC = pulse(t, 9, 11, 12, 17);
    const hitE = pulse(t, 24, 26, 27, 32);
    const ring = (t > 11 && t < 42) ? 0.85 * Math.sin(t * 2.5) * Math.exp(-(t - 11) * 0.08) : 0;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Top circular rawhide drumhead oval (cx=80, cy=36, rx=45, ry=16.5) with dynamic strike dent ripple!
    const rx = 45.0, ry = 16.5;
    for (let y = 18; y <= 55; y++) {
      for (let x = 34; x <= 126; x++) {
        const u = (x - cx) / rx, vv = (y - 36) / ry;
        const r = Math.hypot(u, vv);
        if (r > 1.0) continue;
        const i = y * size + x;
        workOcc[i] = 2;
        if (r > 0.86) {
          // Outer chrome rim lip framing taut skin
          workCol[i] = sampleRamp(chromeR, 0.56 - u * 0.22 - vv * 0.22 + (r > 0.94 ? -0.16 : 0.18), x, y, 0.04);
        } else {
          // Taut cream leather drumskin with denting ripple when struck!
          const hitX = t < 20 ? 0.0 : 0.42;
          const dHit = Math.hypot((u - hitX) * 1.1, vv);
          const dent = (hitC + hitE * 0.85) * Math.exp(-dHit * dHit * 4.5);
          const vibWave = ring * Math.cos(dHit * 10);
          let sv = 0.72 - u * 0.14 - vv * 0.12 - dent * 0.42 + vibWave * 0.12;
          if (r > 0.76) sv -= 0.18 * ((r - 0.76) / 0.10);
          workCol[i] = sv > 0.95 ? P.white : sampleRamp(skinR, sv, x, y, 0.05);
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return conga_hi;
},
function(){
const bassclef_hi = (() => {
  // ヘ音記号　12fps・54コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#121024"), outM: hex("#1f2454"), outL: hex("#3b529e"),
    white: hex("#eefaff")
  };
  const navyR = makeRamp(["#16173d", "#1e2a66", "#2c4694", "#476cc2", "#75a2e8", "#b5dcff", "#e8f8ff"], 16);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function evalClef(u) {
    const p0x = 46, p0y = 58, p1x = 40, p1y = 14, p2x = 124, p2y = 14, p3x = 104, p3y = 86;
    const p4x = 80, p4y = 122, p5x = 24, p5y = 138;
    if (u < 0.5) {
      const t = u * 2, it = 1 - t;
      return [
        it*it*it*p0x + 3*it*it*t*p1x + 3*it*t*t*p2x + t*t*t*p3x,
        it*it*it*p0y + 3*it*it*t*p1y + 3*it*t*t*p2y + t*t*t*p3y,
        7.2 + Math.sin(t * Math.PI) * 5.8
      ];
    } else {
      const t = (u - 0.5) * 2, it = 1 - t;
      return [
        it*it*p3x + 2*it*t*p4x + t*t*p5x,
        it*it*p3y + 2*it*t*p4y + t*t*p5y,
        12.0 * (1 - t * 0.76)
      ];
    }
  }

  // Pre-build reusable glossy navy sphere stamps so per-frame animation blits in ~0.12ms!
  function makeBallStamp(rad) {
    const ir = Math.ceil(rad);
    const w = ir * 2 + 1;
    const px = new Uint32Array(w * w);
    const r2 = rad * rad;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2 / r2));
        const diff = clamp((-dx / rad) * 0.45 + (-dy / rad) * 0.52 + nz * 0.72, 0, 1);
        const spec = Math.pow(clamp((-dx / rad) * 0.35 + (-dy / rad) * 0.46 + nz * 0.82, 0, 1), 16);
        px[(dy + ir) * w + (dx + ir)] = spec > 0.66 ? P.white : sampleRamp(navyR, 0.14 + diff * 0.66 + spec * 0.42, dx + ir, dy + ir, 0.05);
      }
    }
    return { ir, w, px };
  }

  function blitBall(bufCol, bufOcc, cx, cy, st, darkOnly) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const { ir, w, px } = st;
    for (let dy = -ir; dy <= ir; dy++) {
      const ty = iy + dy;
      if (ty < 2 || ty >= size - 2) continue;
      const src = (dy + ir) * w;
      const dst = ty * size;
      for (let dx = -ir; dx <= ir; dx++) {
        const c = px[src + dx + ir];
        if (!c) continue;
        const tx = ix + dx;
        if (tx < 2 || tx >= size - 2) continue;
        bufCol[dst + tx] = darkOnly ? navyR[1] : c;
        bufOcc[dst + tx] = 1;
      }
    }
  }

  const headStamp = makeBallStamp(16.5);
  const dotStamp = makeBallStamp(11.2);
  const tubeStamps = [];
  for (let r = 3; r <= 13; r++) tubeStamps[r] = makeBallStamp(r);

  // Pre-render static upper arch & bulb head once (u = 0..0.55)
  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  for (let s = 0; s <= 58; s++) {
    const u = (s / 58) * 0.56;
    const [bx, by, rad] = evalClef(u);
    blitBall(baseCol, baseOcc, bx + 2.5, by + 3.0, tubeStamps[clamp(Math.round(rad), 3, 13)], true);
  }
  for (let s = 0; s <= 58; s++) {
    const u = (s / 58) * 0.56;
    const [bx, by, rad] = evalClef(u);
    blitBall(baseCol, baseOcc, bx, by, tubeStamps[clamp(Math.round(rad), 3, 13)], false);
  }
  blitBall(baseCol, baseOcc, 48.5, 62.5, headStamp, false);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const a = t * Math.PI / 27;
    const tailSway = Math.sin(a) * 6.0;
    const d1Bounce = Math.round(9.5 * pulse(t, 5, 13, 15, 23));
    const d2Bounce = Math.round(9.5 * pulse(t, 17, 23, 25, 33));

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Animate only lower curving tail sweep (u = 0.54..1.0) + 2 bouncing dots!
    for (let s = 0; s <= 44; s++) {
      const u = 0.54 + (s / 44) * 0.46;
      const [bx, by, rad] = evalClef(u);
      const flex = Math.pow((u - 0.54) / 0.46, 1.5) * tailSway;
      blitBall(workCol, workOcc, bx + flex + 2.5, by - Math.abs(flex) * 0.25 + 3.0, tubeStamps[clamp(Math.round(rad), 3, 13)], true);
    }
    for (let s = 0; s <= 44; s++) {
      const u = 0.54 + (s / 44) * 0.46;
      const [bx, by, rad] = evalClef(u);
      const flex = Math.pow((u - 0.54) / 0.46, 1.5) * tailSway;
      blitBall(workCol, workOcc, bx + flex, by - Math.abs(flex) * 0.25, tubeStamps[clamp(Math.round(rad), 3, 13)], false);
    }

    blitBall(workCol, workOcc, 129, 46 - d1Bounce, dotStamp, false);
    blitBall(workCol, workOcc, 129, 82 - d2Bounce, dotStamp, false);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bassclef_hi;
},
function(){
const shinai_hi = (() => {
  // 竹刀　12fps・54コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#211424"), outM: hex("#4d2a20"), outL: hex("#7d522d"),
    tsuru: hex("#fff0b0"), tsuruShad: hex("#cf9b3a"), white: hex("#fffdf7")
  };
  const bambooR = makeRamp(["#5c3114", "#8f541d", "#bf7d2c", "#e3aa4b", "#f7ce77", "#ffebb0"], 14);
  const leatherR = makeRamp(["#696985", "#949db5", "#c4ccd9", "#e6ebf2", "#fffdf7"], 12);
  const tsubaR = makeRamp(["#381a14", "#632d18", "#944520", "#c2682b", "#e69245"], 12);
  const knotR = makeRamp(["#7a4114", "#b56c1f", "#e8a538", "#ffd46e"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const swing = pulse(t, 6, 15, 17, 30);
    const recoil = pulse(t, 30, 34, 35, 46);
    const bendTip = 7.5 * Math.sin((t - 15) * 0.92) * pulse(t, 14, 17, 19, 26);
    const baseAng = -0.78 + 0.14 * swing - 0.045 * recoil;

    // Hilt anchor near lower-left (30, 128), total length 154px diagonal (~122px projected = 76% occ!)
    const px = 30, py = 128;
    const c = Math.cos(baseAng), s = Math.sin(baseAng);
    const nx = -s, ny = c;

    workCol.fill(0);
    workOcc.fill(0);

    // Draw shaft from sAlong=0 (hilt butt) to sAlong=154 (white leather tip sakigawa)
    for (let sA = 0; sA <= 156; sA += 0.65) {
      const u = sA / 156;
      const flex = sA > 54 ? Math.pow((sA - 54) / 102, 1.8) * bendTip : 0;
      const cxS = px + c * sA + nx * flex;
      const cyS = py + s * sA + ny * flex;

      let hw = 8.4;
      if (sA < 38) hw = 8.0 + (sA < 4 ? -1.4 : 0); // leather-wrapped tsuka handle
      else if (sA >= 38 && sA <= 45) hw = 21.0;    // large round tsuba hand guard
      else {
        // Tapered 4-slat golden bamboo blade
        hw = 7.6 - ((sA - 45) / 111) * 3.4;
        if (sA > 149) hw *= Math.sqrt(Math.max(0, 1 - Math.pow((sA - 149) / 7.5, 2)));
      }

      const isTsuba = sA >= 38 && sA <= 45;
      if (isTsuba) {
        // Draw perspective tilted circular tsuba disc perpendicular to shaft
        for (let k = -hw; k <= hw; k += 0.5) {
          for (let d = -3.6; d <= 3.6; d += 0.6) {
            const ov = (k / hw) ** 2 + (d / 3.6) ** 2;
            if (ov > 1.0) continue;
            const ix = Math.round(cxS + nx * k + c * d);
            const iy = Math.round(cyS + ny * k + s * d);
            if (ix < 1 || ix >= size - 1 || iy < 1 || iy >= size - 1) continue;
            let tv = 0.42 - (k / hw) * 0.28 - (d / 3.6) * 0.16;
            if (ov > 0.78 && k < 0) tv += 0.22;
            workCol[iy * size + ix] = sampleRamp(tsubaR, tv, ix, iy, 0.05);
            workOcc[iy * size + ix] = 2;
          }
        }
        continue;
      }

      const kSteps = Math.ceil(hw * 2.2);
      for (let k = -kSteps; k <= kSteps; k++) {
        const w = (k / kSteps) * hw;
        const wn = w / Math.max(0.5, hw);
        const nz = Math.sqrt(Math.max(0, 1 - wn * wn));
        const ix = Math.round(cxS + nx * w);
        const iy = Math.round(cyS + ny * w);
        if (ix < 1 || ix >= size - 1 || iy < 1 || iy >= size - 1) continue;
        const i = iy * size + ix;

        if (sA < 38) {
          // White leather tsuka hilt with faint grip seam wrap
          let v = 0.36 + nz * 0.54 - wn * 0.20;
          if (Math.sin(sA * 0.9) > 0.65) v -= 0.12;
          workCol[i] = v > 0.93 ? P.white : sampleRamp(leatherR, v, ix, iy, 0.05);
          workOcc[i] = 1;
        } else if (sA > 134) {
          // White leather tip cap (sakigawa)
          let v = 0.38 + nz * 0.52 - wn * 0.20;
          if (sA < 137) v -= 0.24;
          workCol[i] = v > 0.93 ? P.white : sampleRamp(leatherR, v, ix, iy, 0.04);
          workOcc[i] = 1;
        } else if (Math.abs(sA - 109) < 3.5) {
          // Yellow leather binding band (nakayui)
          const v = 0.34 + nz * 0.54 - wn * 0.22;
          workCol[i] = sampleRamp(knotR, v, ix, iy, 0.04);
          workOcc[i] = 1;
        } else {
          // 4-split golden bamboo staves showing dark longitudinal seam line!
          let v = 0.28 + nz * 0.52 - wn * 0.22;
          if (Math.abs(wn) < 0.09) v -= 0.28; // crisp bamboo split seam!
          if (Math.abs(sA - 86) < 1.2) v -= 0.16; // faint bamboo node ring
          workCol[i] = sampleRamp(bambooR, v, ix, iy, 0.05);
          workOcc[i] = 1;
        }
      }
    }

    // Yellow taut tsuru string running along upper edge from hilt leather up to tip cap!
    for (let sA = 38; sA <= 135; sA += 0.8) {
      const flex = sA > 54 ? Math.pow((sA - 54) / 102, 1.8) * bendTip : 0;
      const wOff = -(7.6 - ((sA - 45) / 111) * 3.4) - 2.2;
      const ix = Math.round(px + c * sA + nx * (wOff + flex));
      const iy = Math.round(py + s * sA + ny * (wOff + flex));
      if (ix >= 2 && ix < size - 2 && iy >= 2 && iy < size - 2) {
        workCol[iy * size + ix] = P.tsuru;
        workCol[(iy + 1) * size + ix] = P.tsuruShad;
        workOcc[iy * size + ix] = 3;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shinai_hi;
},
function(){
const barbell_hi = (() => {
  // バーベル　12fps・60コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#171324"), outM: hex("#3a344d"), outL: hex("#6e7294"),
    white: hex("#fffdf9")
  };
  const steelR = makeRamp(["#2f2c45", "#565878", "#8892b5", "#bcc7e3", "#e6eefc", "#ffffff"], 14);
  const redR = makeRamp(["#5e0f24", "#991732", "#d6293d", "#f74d54", "#ff968a", "#ffd1cc"], 14);
  const blueR = makeRamp(["#112054", "#1b3b96", "#266ee0", "#54b8f7", "#b5eeff"], 12);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Draw thick rounded bumper disc plate at x center, half-width thick, half-height radY
  function drawPlate(bufCol, bufOcc, xMid, yMid, thick, radY, ramp, isInner) {
    for (let y = Math.floor(yMid - radY); y <= Math.ceil(yMid + radY); y++) {
      if (y < 2 || y >= size - 2) continue;
      const v = (y - yMid) / radY;
      const nz = Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(xMid - thick); x <= Math.ceil(xMid + thick); x++) {
        if (x < 2 || x >= size - 2) continue;
        const u = (x - xMid) / thick;
        // Rounded bevel shoulder along top & bottom edges of rubber bumper plate
        if (Math.abs(v) > 0.88 && Math.abs(u) > 0.65) continue;
        let val = 0.24 + nz * 0.52 - v * 0.26 - u * (xMid < 80 ? -0.10 : 0.10);
        // Glossy specular sheen band on upper shoulder of plate
        if (v < -0.35 && v > -0.68 && Math.abs(u) < 0.72) val = 0.88;
        if (isInner && Math.abs(u) > 0.75) val -= 0.14;
        const i = y * size + x;
        bufCol[i] = val > 0.94 ? P.white : sampleRamp(ramp, val, x, y, 0.05);
        bufOcc[i] = isInner ? 2 : 3;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 60) + 60) % 60;
    const lift = pulse(t, 7, 19, 34, 47);
    const lag = pulse(t, 9, 22, 32, 45);
    const dip = pulse(t, 44, 47, 48, 52);

    const yMidBase = 92;
    const centerY = yMidBase - 22 * lift + 4 * dip;
    const endY = yMidBase - 20 * lag;
    const cx = 80;

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Long horizontal Olympic steel bar spanning x=16..144 (129px ~80.6% occ!)
    for (let x = 16; x <= 144; x++) {
      const distNorm = Math.min(1, Math.abs(x - cx) / 48);
      // Realistic slight elastic whip bend between hands & heavy outer plates!
      const barY = centerY + (endY - centerY) * (distNorm * distNorm);
      const isCollar = Math.abs(Math.abs(x - cx) - 36) < 2.6;
      const isKnurl = (Math.abs(x - cx) > 10 && Math.abs(x - cx) < 28);
      const hw = isCollar ? 8.2 : 4.6;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const py = Math.round(barY + dy);
        if (py < 2 || py >= size - 2) continue;
        const v = dy / hw;
        const nz = Math.sqrt(Math.max(0, 1 - v * v));
        let mv = 0.24 + nz * 0.56 - v * 0.24;
        if (v > -0.58 && v < -0.25 && !isKnurl) mv = 0.96;
        // Diamond cross-hatch knurling texture on grip zones!
        if (isKnurl && ((x + py) & 1) === 0 && v > -0.6 && v < 0.7) mv -= 0.20;
        const i = py * size + x;
        workCol[i] = mv > 0.93 ? P.white : sampleRamp(steelR, mv, x, py, 0.05);
        workOcc[i] = 1;
      }
    }

    // 2) Thick crimson-red main plates & outer royal-blue smaller plates!
    for (const side of [-1, 1]) {
      drawPlate(workCol, workOcc, cx + side * 44, endY, 7.2, 31.5, redR, true);
      drawPlate(workCol, workOcc, cx + side * 56, endY, 4.8, 22.5, blueR, false);
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          // Thin crisp rim separating inner red & outer blue plates
          if (o === 3 && (workOcc[i - 1] === 2 || workOcc[i + 1] === 2)) data[i] = P.outD;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > endY + 12 ? P.outD : y < endY - 12 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return barbell_hi;
},
function(){
const exercisebike_hi = (() => {
  // フィットネスバイク　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#151320"), outM: hex("#32354f"), outL: hex("#6c7a99"),
    white: hex("#fffdf9"), cyanGlow: hex("#bffbff")
  };
  const silverR = makeRamp(["#383a54", "#66708f", "#9caac7", "#cfd9eb", "#f2f6ff", "#ffffff"], 12);
  const whiteR = makeRamp(["#7584a3", "#aab8d1", "#dce6f5", "#f4f7fc", "#ffffff"], 12);
  const darkR = makeRamp(["#1a1826", "#2b2a3f", "#454866", "#6b708f"], 10);
  const cyanR = makeRamp(["#123c69", "#177cb0", "#22c2e0", "#8cf0fc", "#dcfeff"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function segDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const u = clamp(((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return { d: Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy)), u };
  }

  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  function drawTube(x1, y1, x2, y2, r, ramp, layer) {
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - r - 1));
    const xM = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + r + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - r - 1));
    const yM = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + r + 1));
    for (let y = y0; y <= yM; y++) {
      for (let x = x0; x <= xM; x++) {
        const s = segDist(x, y, x1, y1, x2, y2);
        if (s.d > r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (s.d / r) ** 2));
        const i = y * size + x;
        baseCol[i] = sampleRamp(ramp, 0.24 + nz * 0.62 + (y < y1 ? 0.08 : -0.06), x, y, 0.05);
        baseOcc[i] = layer;
      }
    }
  }

  // 1) Floor stabilizer rails & rubber feet (y=130..142)
  drawTube(20, 134, 62, 134, 6.2, silverR, 1);
  drawTube(96, 134, 140, 134, 6.2, silverR, 1);
  for (const fx of [22, 58, 98, 138]) {
    drawTube(fx, 135, fx, 138, 6.8, darkR, 1);
  }

  // 2) Silver rear/front diagonal frame struts
  drawTube(42, 130, 56, 62, 5.2, silverR, 2);   // seat post
  drawTube(118, 130, 128, 42, 5.5, silverR, 2); // handlebar mast
  drawTube(42, 126, 118, 126, 6.2, darkR, 2);   // lower spine chassis

  // 3) Glossy rounded white flywheel housing (cx=98, cy=96, r=32) with glowing cyan ring!
  const fCx = 98, fCy = 96, fR = 32;
  for (let y = fCy - fR; y <= fCy + fR; y++) {
    for (let x = fCx - fR; x <= fCx + fR; x++) {
      const dx = x - fCx, dy = y - fCy;
      const r = Math.hypot(dx, dy);
      if (r > fR) continue;
      const i = y * size + x;
      baseOcc[i] = 3;
      const rn = r / fR;
      if (rn < 0.36) {
        // Dark center resistance hub
        baseCol[i] = sampleRamp(darkR, 0.22 + (1 - rn / 0.36) * 0.38, x, y, 0.04);
      } else if (rn < 0.56) {
        // Luminous cyan circular magnetic accent ring
        baseCol[i] = sampleRamp(cyanR, 0.44 + (1 - Math.abs(dx + dy) / 36) * 0.46, x, y, 0.05);
      } else {
        // Sculpted glossy white plastic shroud
        const nz = Math.sqrt(Math.max(0, 1 - rn * rn * 0.6));
        let wv = 0.42 + nz * 0.48 - (dx / fR) * 0.18 - (dy / fR) * 0.20;
        if (rn > 0.88 && dx + dy > 0) wv -= 0.22;
        if (Math.hypot(dx + 12, dy + 12) < 9) wv = 0.96;
        baseCol[i] = wv > 0.93 ? P.white : sampleRamp(whiteR, wv, x, y, 0.05);
      }
    }
  }
  // Curved white crank guard bridge sweeping left toward pedal axle (62, 102)
  drawTube(62, 102, 98, 96, 15.5, whiteR, 3);
  // Subtle cyan center dot
  for (let y = fCy - 5; y <= fCy + 5; y++) {
    for (let x = fCx - 5; x <= fCx + 5; x++) {
      if (Math.hypot(x - fCx, y - fCy) <= 4.5) baseCol[y * size + x] = cyanR[6];
    }
  }

  // 4) Ergonomic matte black saddle cushion on top of seat post (cx=50, cy=56)
  for (let y = 44; y <= 66; y++) {
    for (let x = 28; x <= 74; x++) {
      const dx = (x - 49) / 22, dy = (y - 54) / 9.2;
      // Slightly wider rear cushion tapering forward right
      const shape = dy + dx * 0.22 * (dx > 0 ? 1 : 0);
      if (Math.hypot(dx, shape) > 1.0) continue;
      const i = y * size + x;
      baseOcc[i] = 4;
      let dv = 0.48 - shape * 0.42 - dx * 0.14;
      if (shape < -0.55) dv += 0.28;
      baseCol[i] = sampleRamp(darkR, dv, x, y, 0.05);
    }
  }

  // 5) Swept curved handlebars & angled digital console pod (top right y=19..46)
  drawTube(128, 42, 138, 26, 4.8, darkR, 4);
  drawTube(122, 34, 106, 26, 5.2, darkR, 4);
  for (let y = 19; y <= 38; y++) {
    for (let x = 96; x <= 122; x++) {
      const u = (x - 109) / 13, vv = (y - 28.5) / 8.5;
      // Angled LCD display casing
      if (Math.abs(u + vv * 0.35) > 0.92 || Math.abs(vv) > 0.92) continue;
      const i = y * size + x;
      baseOcc[i] = 5;
      baseCol[i] = sampleRamp(darkR, vv < -0.6 ? 0.80 : 0.30, x, y, 0.04);
    }
  }

  function drawCrank(bufCol, bufOcc, px, py, ang, isFront) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const ex = px + c * 22, ey = py + s * 22;
    const colR = isFront ? silverR : darkR;
    // Crank arm
    const x0 = Math.floor(Math.min(px, ex) - 6), x1 = Math.ceil(Math.max(px, ex) + 6);
    const y0 = Math.floor(Math.min(py, ey) - 6), y1 = Math.ceil(Math.max(py, ey) + 6);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (segDist(x, y, px, py, ex, ey).d <= (isFront ? 4.4 : 3.8)) {
          bufCol[y * size + x] = sampleRamp(colR, isFront ? 0.68 : 0.30, x, y, 0.04);
          bufOcc[y * size + x] = isFront ? 6 : 1;
        }
      }
    }
    // Flat horizontal pedal pad staying level as crank spins!
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.abs(dx) > 10 && Math.abs(dy) > 2) continue;
        const tx = Math.round(ex + dx), ty = Math.round(ey + dy);
        if (tx < 2 || tx >= size - 2 || ty < 2 || ty >= size - 2) continue;
        bufCol[ty * size + tx] = dy < -1 ? silverR[8] : darkR[dy > 1 ? 1 : 3];
        bufOcc[ty * size + tx] = isFront ? 6 : 1;
      }
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI / 12; // 2 full revolutions over 48f
    workCol.fill(0);
    workOcc.fill(0);

    // Back crank arm + pedal behind bike shroud
    drawCrank(workCol, workOcc, 62, 102, a + Math.PI, false);

    // Copy static frame & flywheel
    for (let i = 0; i < size * size; i++) {
      if (baseOcc[i]) { workCol[i] = baseCol[i]; workOcc[i] = baseOcc[i]; }
    }

    // Console LCD lit cyan indicator pulsing with workout speed!
    const lit = (t > 4 && t < 44);
    for (let y = 23; y <= 33; y++) {
      for (let x = 102; x <= 116; x++) {
        const u = (x - 109) / 7, vv = (y - 28) / 5;
        if (Math.abs(u + vv * 0.35) > 0.90) continue;
        workCol[y * size + x] = lit ? (y === 27 || y === 28 ? P.cyanGlow : cyanR[5]) : cyanR[1];
      }
    }

    // Front crank arm, center hub axle, and pedal
    drawCrank(workCol, workOcc, 62, 102, a, true);
    for (let y = 94; y <= 110; y++) {
      for (let x = 54; x <= 70; x++) {
        const r = Math.hypot(x - 62, y - 102);
        if (r <= 7.2) {
          const nz = Math.sqrt(Math.max(0, 1 - (r / 7.2) ** 2));
          workCol[y * size + x] = sampleRamp(silverR, 0.25 + nz * 0.65 - (x - 62) * 0.04, x, y, 0.04);
          workOcc[y * size + x] = 6;
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return exercisebike_hi;
},
function(){
const treadmill_hi = (() => {
  // ランニングマシン　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#141022"), outM: hex("#322c4a"), outL: hex("#667091"),
    green: hex("#45b547"), red: hex("#f53a49"), redDk: hex("#a31d33"),
    cyanHi: hex("#bffbff"), white: hex("#fffdf9")
  };
  const silverR = makeRamp(["#383b54", "#667091", "#9caac7", "#d3def0", "#f2f6ff", "#ffffff"], 12);
  const darkR = makeRamp(["#171424", "#262338", "#3d3f59", "#5d6482"], 10);
  const beltR = makeRamp(["#151421", "#222133", "#32334a", "#4a4e6b"], 10);
  const blueR = makeRamp(["#133b73", "#1862a8", "#229de0", "#73dfff", "#dcfbff"], 12);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function segDist(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const u = clamp(((px - x1) * vx + (py - y1) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return { d: Math.hypot(px - (x1 + u * vx), py - (y1 + u * vy)), u };
  }

  const baseCol = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  function drawTube(x1, y1, x2, y2, r, ramp, layer) {
    const x0 = Math.max(2, Math.floor(Math.min(x1, x2) - r - 1));
    const xM = Math.min(size - 3, Math.ceil(Math.max(x1, x2) + r + 1));
    const y0 = Math.max(2, Math.floor(Math.min(y1, y2) - r - 1));
    const yM = Math.min(size - 3, Math.ceil(Math.max(y1, y2) + r + 1));
    for (let y = y0; y <= yM; y++) {
      for (let x = x0; x <= xM; x++) {
        const s = segDist(x, y, x1, y1, x2, y2);
        if (s.d > r) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (s.d / r) ** 2));
        baseCol[y * size + x] = sampleRamp(ramp, 0.24 + nz * 0.62 + (x < x1 ? 0.08 : -0.06), x, y, 0.05);
        baseOcc[y * size + x] = layer;
      }
    }
  }

  // 1) Long flat oblique treadmill base deck (x=18..142, y=96..136)
  for (let y = 96; y <= 135; y++) {
    // Top belt parallelogram sloping slightly down-left for oblique perspective
    if (y <= 116) {
      const sy = (y - 96) / 20;
      const xL = 38 - sy * 20, xR = 136 - sy * 18;
      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        const i = y * size + x;
        baseOcc[i] = 1;
        // Side silver deck rails vs central wide black running belt
        if (x < xL + 8 || x > xR - 9) {
          baseCol[i] = sampleRamp(silverR, y < 106 ? 0.72 : 0.48, x, y, 0.04);
        } else {
          baseCol[i] = sampleRamp(beltR, 0.30 + ((x + y) & 1) * 0.06, x, y, 0.04);
        }
      }
    }
    // Thick molded side skirt frame with red accent stripe & rubber floor feet!
    if (y >= 112 && y <= 130) {
      const sy = (y - 112) / 18;
      const xL = 18 + sy * 4, xR = 126 + (sy < 0.5 ? -sy * 4 : 6);
      for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
        const i = y * size + x;
        baseOcc[i] = 1;
        if (y >= 116 && y <= 121 && x > xL + 10 && x < xR - 14) {
          baseCol[i] = y < 119 ? P.red : P.redDk;
        } else {
          let dv = 0.42 - sy * 0.28 - ((x - xL) / 120) * 0.12;
          if (y === 112 || y === 113) dv += 0.26;
          baseCol[i] = sampleRamp(darkR, dv, x, y, 0.05);
        }
      }
    }
    // Rubberized leveling feet under corners
    if (y > 128 && y <= 134) {
      for (const fx of [28, 120]) {
        for (let x = fx - 9; x <= fx + 9; x++) {
          const i = y * size + x;
          baseCol[i] = darkR[y > 132 ? 0 : 2];
          baseOcc[i] = 1;
        }
      }
    }
  }

  // 2) Rounded front motor hood cowling on right end of deck (x=114..144, y=94..126)
  for (let y = 92; y <= 124; y++) {
    for (let x = 112; x <= 143; x++) {
      const u = (x - 126) / 17, vv = (y - 109) / 15;
      if (Math.hypot(u, vv) > 1.0) continue;
      const i = y * size + x;
      baseOcc[i] = 2;
      baseCol[i] = sampleRamp(silverR, 0.56 - u * 0.28 - vv * 0.30, x, y, 0.05);
    }
  }

  // 3) Rear inclined upright silver steel column + twin foam handrails
  drawTube(120, 102, 104, 42, 6.2, silverR, 3);
  drawTube(118, 100, 102, 42, 5.4, silverR, 3);
  drawTube(102, 54, 72, 64, 4.4, darkR, 4);   // front handrail grip
  drawTube(72, 64, 70, 65, 4.8, P.redDk, 4);  // emergency red stop button cap

  // 4) Angled LCD Display Console Header (top right x=76..126, y=22..56)
  for (let y = 24; y <= 56; y++) {
    const sy = (y - 24) / 32;
    const xL = 78 + sy * 14, xR = 124 + sy * 4;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      const i = y * size + x;
      baseOcc[i] = 5;
      const inScreen = y >= 29 && y <= 46 && x >= xL + 6 && x <= xR - 6;
      if (inScreen) {
        baseCol[i] = sampleRamp(blueR, 0.14 + (1 - sy) * 0.18, x, y, 0.04);
      } else if (y >= 49 && y <= 53 && x >= xL + 10 && x <= xL + 19) {
        baseCol[i] = P.green; // GO button
      } else if (y >= 49 && y <= 53 && x >= xL + 23 && x <= xL + 32) {
        baseCol[i] = P.red; // STOP button
      } else {
        baseCol[i] = sampleRamp(darkR, 0.42 - sy * 0.24 + (y < 27 ? 0.28 : 0), x, y, 0.05);
      }
    }
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // 1) Scrolling tread marks sweeping steadily leftward across top black belt!
    const offset = ((48 - t) * 2) % 24;
    for (let y = 98; y <= 114; y++) {
      const sy = (y - 96) / 20;
      const xStart = Math.ceil(38 - sy * 20) + 10;
      const xEnd = Math.floor(136 - sy * 18) - 11;
      for (let tx = xStart + offset - 24; tx <= xEnd; tx += 24) {
        const x = tx - Math.floor(sy * 12);
        if (x >= xStart && x + 3 <= xEnd) {
          for (let w = 0; w < 4; w++) {
            const col = (w === 1 || w === 2) ? silverR[4] : beltR[8];
            workCol[y * size + x + w] = col;
          }
        }
      }
    }

    // 2) Live glowing cyan LED bar-graph workout meter animating on slanted LCD display!
    const speedPeak = Math.round(4.5 + 3.2 * Math.sin(t * Math.PI / 24));
    for (let b = 0; b < 7; b++) {
      const bx0 = 88 + b * 4;
      const active = b < speedPeak;
      const barH = 3 + (b % 3) * 2 + (b > 3 ? 3 : 0);
      for (let dy = 0; dy < barH; dy++) {
        const by = 43 - dy;
        const col = active ? (dy > barH - 3 ? P.cyanHi : blueR[8]) : blueR[2];
        const sxShift = Math.round(((by - 24) / 32) * 8);
        workCol[by * size + bx0 + sxShift] = col;
        workCol[by * size + bx0 + sxShift + 1] = col;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 110 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return treadmill_hi;
},
function(){
const poolcue_hi = (() => {
  // ビリヤードのキュー　12fps・60コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#1e1322"), outM: hex("#423042"), outL: hex("#6e6c8a"),
    white: hex("#fffef8")
  };
  const gripR = makeRamp(["#171324", "#28243b", "#464363", "#737091", "#b0b0cc"], 12);
  const goldR = makeRamp(["#7a4412", "#bd7a20", "#ebba38", "#fff099"], 10);
  const mapleR = makeRamp(["#6e321a", "#a35526", "#cf803a", "#edb064", "#ffdaa1", "#fff2d4"], 14);
  const ferruleR = makeRamp(["#7a8aa3", "#b5c4d9", "#e3ecf7", "#ffffff"], 10);
  const chalkR = makeRamp(["#143d70", "#1f6eb0", "#38a9de", "#8ce2fa"], 10);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  // Pre-build high-res diagonal cue centered at (0,0) in local buffer, length=154px -> ~109px projected + 18px slide = ~127px (~79.4% occ!)
  const cueLen = 154;
  const cw = 136, ch = 136;
  const cCol = new Uint32Array(cw * ch);
  const cOcc = new Uint8Array(cw * ch);
  const ax = Math.cos(-0.785), ay = Math.sin(-0.785); // bottom-left -> top-right
  const nx = -ay, ny = ax;

  for (let y = 2; y < ch - 2; y++) {
    for (let x = 2; x < cw - 2; x++) {
      const dx = x - 68, dy = y - 68;
      const s = dx * ax + dy * ay; // -77 (butt) .. +77 (chalk tip)
      const w = dx * nx + dy * ny;
      if (s < -77 || s > 77) continue;
      const u = (s + 77) / cueLen; // 0 = butt cap, 1 = blue leather tip
      // Smooth continuous taper from 9.2px butt down to 3.8px tip!
      let hw = 9.2 - u * 5.2;
      if (u < 0.03) hw *= Math.sqrt(Math.max(0.1, u / 0.03));
      if (u > 0.96) hw *= Math.sqrt(Math.max(0.1, (1 - u) / 0.04));
      if (Math.abs(w) > hw) continue;

      const wn = w / Math.max(0.5, hw);
      const nz = Math.sqrt(Math.max(0, 1 - wn * wn));
      const spec = Math.exp(-Math.pow((wn + 0.36) / 0.28, 2));
      const lit = 0.24 + nz * 0.52 - wn * 0.20 + spec * 0.34;
      const i = y * cw + x;
      cOcc[i] = 1;

      if (u < 0.04 || (u > 0.35 && u < 0.38)) {
        // Gold butt collar & decorative brass joint ring
        cCol[i] = sampleRamp(goldR, lit, x, y, 0.04);
      } else if (u >= 0.04 && u <= 0.35) {
        // Black Irish linen wrapped grip with subtle woven sheen + inlaid gold diamond points!
        let gv = lit * 0.72 + ((Math.round(s * 2) & 1) === 0 ? 0.03 : -0.03);
        const pointWave = Math.sin(u * 40) * 0.4 + Math.cos(wn * 4);
        if (u > 0.24 && u < 0.35 && Math.abs(wn) < 0.42 && pointWave > 0.95) {
          cCol[i] = sampleRamp(goldR, lit, x, y, 0.04);
        } else {
          cCol[i] = sampleRamp(gripR, gv, x, y, 0.05);
        }
      } else if (u > 0.38 && u < 0.89) {
        // Warm glossy maple wood shaft with smooth longitudinal grain streaks
        const grain = (Math.sin(w * 0.72 + sNoise(s * 0.06, w * 0.3) * 1.8) * 0.5 + 0.5) * 0.12 - 0.06;
        // Subtle darker decorative wood splice crown near butt joint
        const splice = (u < 0.46 && (Math.abs(wn) > 0.45 - (u - 0.38) * 5.0));
        const mv = (splice ? lit * 0.56 : lit) + grain;
        cCol[i] = mv > 0.96 ? P.white : sampleRamp(mapleR, mv, x, y, 0.05);
      } else if (u >= 0.89 && u < 0.945) {
        // Crisp white ivory ferrule collar
        cCol[i] = lit > 0.90 ? P.white : sampleRamp(ferruleR, lit, x, y, 0.04);
      } else {
        // Chalky royal-blue leather tip!
        cCol[i] = sampleRamp(chalkR, lit * 0.95, x, y, 0.05);
      }
    }
  }

  const preCol = new Uint32Array(cw * ch);
  for (let y = 1; y < ch - 1; y++) {
    const row = y * cw;
    for (let x = 1; x < cw - 1; x++) {
      const i = row + x;
      if (cOcc[i]) { preCol[i] = cCol[i]; continue; }
      if (cOcc[i - 1] || cOcc[i + 1] || cOcc[i - cw] || cOcc[i + cw]) {
        preCol[i] = (x + y > 136) ? P.outD : (x + y < 110 ? P.outL : P.outM);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 60) + 60) % 60;
    const pull = pulse(t, 5, 22, 25, 30);
    const push = pulse(t, 25, 30, 32, 45);
    const slide = Math.round(-10 * pull + 10 * push);

    const ox = 80 - 68 + slide;
    const oy = 80 - 68 - slide;
    for (let y = 0; y < ch; y++) {
      const ty = oy + y;
      if (ty < 1 || ty >= size - 1) continue;
      const src = y * cw;
      const dst = ty * size;
      for (let x = 0; x < cw; x++) {
        const col = preCol[src + x];
        if (!col) continue;
        const tx = ox + x;
        if (tx >= 1 && tx < size - 1) data[dst + tx] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return poolcue_hi;
},
function(){
const balancebeam_hi = (() => {
  // 平均台　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#171426"), outM: hex("#322e4f"), outL: hex("#635975"),
    white: hex("#fff8de")
  };
  const suedeR = makeRamp(["#59311e", "#8a5230", "#bd7e4b", "#deb078", "#f7dcab", "#fff3d1"], 14);
  const blueR = makeRamp(["#112254", "#1b4499", "#2a7ad4", "#5fb8f5", "#b8ebff"], 12);
  const rubR = makeRamp(["#1f1e30", "#3a3952", "#626485", "#949bbd"], 8);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function beamY(s, sag) {
    const base = 72 - 28 * s;
    const s0 = 0.20, s1 = 0.80;
    let d = 0;
    if (s >= s0 && s <= s1) {
      d = sag * Math.sin(((s - s0) / (s1 - s0)) * Math.PI);
    } else if (s < s0) {
      d = -sag * 0.14 * ((s0 - s) / s0);
    } else {
      d = -sag * 0.12 * ((s - s1) / (1 - s1));
    }
    return base + d;
  }

  function drawLeg(bufCol, bufOcc, cx, baseY, topY, scale) {
    const footW = Math.round(36 * scale);
    const footH = Math.round(9 * scale);
    const postW = Math.round(11 * scale);
    const crdW = Math.round(20 * scale);
    const xL = cx - Math.floor(footW / 2);
    const xR = xL + footW - 1;

    // Cross stabilizer bar with matte dark rubber end caps
    for (let y = baseY - footH + 1; y <= baseY; y++) {
      const yn = (y - (baseY - footH + 1)) / Math.max(1, footH - 1);
      for (let x = xL; x <= xR; x++) {
        const i = y * size + x;
        bufOcc[i] = 1;
        if (x < xL + 6 || x > xR - 6) {
          bufCol[i] = sampleRamp(rubR, 0.72 - yn * 0.56, x, y, 0.04);
        } else {
          bufCol[i] = sampleRamp(blueR, 0.72 - yn * 0.48 + (x < xL + 9 ? 0.16 : 0), x, y, 0.05);
        }
      }
    }
    // Slight oblique rear stabilizer foot nub
    for (let y = baseY - footH - 3; y <= baseY - footH; y++) {
      for (let x = cx + 5; x <= cx + 14; x++) {
        bufCol[y * size + x] = sampleRamp(rubR, 0.35 + (y === baseY - footH - 3 ? 0.25 : 0), x, y, 0.04);
        bufOcc[y * size + x] = 1;
      }
    }
    // Vertical steel main post
    const pxL = cx - Math.floor(postW / 2);
    const pxR = pxL + postW - 1;
    for (let y = topY + 4; y <= baseY - footH; y++) {
      for (let x = pxL; x <= pxR; x++) {
        const u = (x - cx) / (postW * 0.5);
        const isPin = Math.abs(u) < 0.25 && ((y - topY) % 11 === 0) && y > topY + 14 && y < baseY - footH - 6;
        let v = isPin ? 0.12 : (0.36 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.44 - u * 0.22);
        bufCol[y * size + x] = sampleRamp(blueR, v, x, y, 0.05);
        bufOcc[y * size + x] = 1;
      }
    }
    // Triangular gusset braces flanking post base
    for (let k = 1; k <= 7; k++) {
      for (let h = 0; h <= 7 - k; h++) {
        const py = baseY - footH - h;
        bufCol[py * size + (pxL - k)] = sampleRamp(blueR, 0.52 - h * 0.04, pxL - k, py, 0.04);
        bufOcc[py * size + (pxL - k)] = 1;
        bufCol[py * size + (pxR + k)] = sampleRamp(blueR, 0.24 - h * 0.03, pxR + k, py, 0.04);
        bufOcc[py * size + (pxR + k)] = 1;
      }
    }
    // Top steel cradle bracket + bolts clamping underside of beam
    const cxL = cx - Math.floor(crdW / 2);
    const cxR = cxL + crdW - 1;
    for (let y = topY - 4; y <= topY + 5; y++) {
      for (let x = cxL; x <= cxR; x++) {
        if (y < topY && x > cxL + 4 && x < cxR - 4) continue;
        const v = (x < cxL + 3 ? 0.80 : x > cxR - 3 ? 0.20 : 0.52) - ((y - topY) * 0.06);
        bufCol[y * size + x] = sampleRamp(blueR, v, x, y, 0.04);
        bufOcc[y * size + x] = 1;
      }
    }
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        bufCol[(topY + 2 + dy) * size + (cx + dx)] = rubR[6];
      }
    }
  }

  function flexAt(t) {
    if (t < 4 || t > 44) return 0;
    const u = (t - 4) / 40;
    const env = Math.sin(u * Math.PI);
    return 7.8 * Math.sin(u * Math.PI * 3.0) * env * Math.pow(1 - u * 0.55, 1.2);
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const sag = flexAt(t);
    const stress = Math.max(0, sag / 6.5);

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Back-right shorter leg & front-left taller leg (depth perspective!)
    drawLeg(workCol, workOcc, 118, 108, Math.round(beamY(0.80, sag) + 12), 0.88);
    drawLeg(workCol, workOcc, 44, 130, Math.round(beamY(0.20, sag) + 13), 1.0);

    // 2) Long oblique suede-wrapped tan beam spanning x=22..142 (121px ~75.6% occ!)
    const xStart = 22, xEnd = 142, span = xEnd - xStart;
    for (let i = span; i >= 0; i--) {
      const s = i / span;
      const x = xStart + i;
      const cy = beamY(s, sag);
      const topH = 10.5 - 2.6 * s;
      const sideH = 13.8 - 3.2 * s;
      const yTop = Math.round(cy - topH);
      const yMid = Math.round(cy);
      const yBot = Math.round(cy + sideH);

      // Narrow suede top surface catching warm sheen under load flex
      for (let y = yTop; y < yMid; y++) {
        const yn = (y - yTop) / Math.max(1, yMid - yTop);
        const tex = (hash2(x, y) - 0.5) * 0.08;
        let v = 0.72 + (1 - yn) * 0.22 + tex;
        if (stress > 0.35 && s > 0.30 && s < 0.70 && yn < 0.35) v = 0.96;
        workCol[y * size + x] = v > 0.93 ? P.white : sampleRamp(suedeR, v, x, y, 0.06);
        workOcc[y * size + x] = 2;
      }
      // Front vertical side face of suede beam
      for (let y = yMid; y <= yBot; y++) {
        const yn = (y - yMid) / Math.max(1, yBot - yMid);
        const tex = (hash2(x + 9, y) - 0.5) * 0.07;
        let v = 0.54 - yn * 0.34 + tex;
        if (y === yMid) v = 0.78;
        if (y === yBot) v = 0.18;
        workCol[y * size + x] = sampleRamp(suedeR, v, x, y, 0.06);
        workOcc[y * size + x] = 2;
      }
    }

    // Left-front rectangular suede end cap face
    const yTopL = Math.round(beamY(0, sag) - 10.5);
    const yMidL = Math.round(beamY(0, sag));
    const yBotL = Math.round(beamY(0, sag) + 13.8);
    for (let x = xStart - 7; x <= xStart; x++) {
      const lift = (xStart - x) * 0.5;
      const yt = Math.round(yTopL + lift + 1.5);
      const ym = Math.round(yMidL + lift);
      const yb = Math.round(yBotL + lift);
      for (let y = yt; y <= yb; y++) {
        let v = y < ym ? 0.62 : 0.36;
        if (x === xStart - 1 || x === xStart - 7 || y === yb) v = 0.16;
        workCol[y * size + x] = sampleRamp(suedeR, v, x, y, 0.05);
        workOcc[y * size + x] = 2;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const o = workOcc[i];
        if (o) {
          if (o === 2 && workOcc[i + size] === 1) data[i] = P.outD;
          else data[i] = workCol[i];
          continue;
        }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 106 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return balancebeam_hi;
},
function(){
const lacrossestick_hi = (() => {
  // ラクロスのクロス　12fps・48コマ
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const P = {
    outD: hex("#15162d"), outM: hex("#323a63"), outL: hex("#6e7da3"),
    white: hex("#ffffff")
  };
  const silverR = makeRamp(["#3e4663", "#7382a3", "#aab9d4", "#dbe6f5", "#ffffff"], 12);
  const frameR = makeRamp(["#6e7fa3", "#a3b5d1", "#d4e2f5", "#f2f7fc", "#ffffff"], 12);
  const meshR = makeRamp(["#102059", "#174299", "#2476d9", "#52b6fa", "#b0eaff"], 12);
  const capR = makeRamp(["#1f2136", "#383d5e", "#5e658a"], 8);

  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  function halfWidthAt(a) {
    if (a < 0 || a > 72) return 0;
    if (a <= 48) {
      const u = a / 48;
      return 7.2 + 23.0 * (0.45 * u + 0.55 * u * u);
    }
    const v = (a - 48) / 24;
    return 30.2 * Math.sqrt(Math.max(0, 1 - v * v));
  }

  const workCol = new Uint32Array(size * size);
  const workOcc = new Uint8Array(size * size);

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const twist = Math.sin(ph) * 0.40;
    const lagWave = Math.sin(ph - 1.05);
    const rock = Math.sin(ph) * 0.032;

    const ox = 72, oy = 86;
    const baseAng = -Math.PI * 0.25 + rock;
    const dxA = Math.cos(baseAng), dyA = Math.sin(baseAng);
    const dxB = -dyA, dyB = dxA;
    const cb = Math.cos(twist), sb = Math.sin(twist);

    function toXY(a, b, depth) {
      const lb = b * cb + depth * (0.62 + 0.38 * sb);
      return [ox + a * dxA + lb * dxB + depth * 0.36, oy + a * dyA + lb * dyB + depth * 0.44];
    }

    workCol.fill(0);
    workOcc.fill(0);

    // 1) Deeply woven royal-blue diamond mesh pocket lagging smoothly behind shaft twist!
    for (let ai = 5; ai <= 66; ai += 0.9) {
      const u = (ai - 5) / 61;
      const maxB = Math.max(1, halfWidthAt(ai) - 5.5);
      const belly = Math.sin(Math.pow(u, 0.82) * Math.PI);
      const maxDepth = 33.0 * belly + 4.5;
      const lagSwing = lagWave * 11.0 * belly;

      for (let v = -1; v <= 1; v += 0.032) {
        const b = v * maxB;
        const arch = Math.sqrt(Math.max(0, 1 - v * v));
        const depth = maxDepth * arch * 0.88 + 2.4;
        const [px, py] = toXY(ai, b + lagSwing * arch, depth);
        const ix = Math.round(px), iy = Math.round(py);
        if (ix < 2 || ix >= size - 2 || iy < 2 || iy >= size - 2) continue;
        const i = iy * size + ix;

        // Diamond mesh woven cords + 2 bright horizontal shooting strings
        const m1 = Math.abs((((ai * 0.85 + v * maxB * 0.90) % 9.5) + 9.5) % 9.5 - 4.75);
        const m2 = Math.abs((((ai * 0.85 - v * maxB * 0.90) % 9.5) + 9.5) % 9.5 - 4.75);
        const isStrand = m1 < 1.85 || m2 < 1.85;
        const isShoot = (Math.abs(ai - 44) < 1.8 && Math.abs(v) < 0.92) || (Math.abs(ai - 54) < 1.7 && Math.abs(v) < 0.84);
        if (isShoot) {
          workCol[i] = sampleRamp(meshR, 0.86 - v * 0.16, ix, iy, 0.04);
          workOcc[i] = 1;
        } else if (isStrand || Math.abs(v) > 0.84 || ai > 63 || ai < 7) {
          let mv = 0.56 - (depth / 38) * 0.34 - v * 0.18;
          workCol[i] = sampleRamp(meshR, mv, ix, iy, 0.05);
          workOcc[i] = 1;
        } else if (depth > 8.5) {
          workCol[i] = meshR[0];
          workOcc[i] = 1;
        }
      }
    }

    // 2) Gleaming cylindrical silver aluminum shaft (a=-68..0) with rubber butt cap & grip bands!
    for (let ai = -68; ai <= 1; ai += 0.65) {
      const isCap = ai < -55;
      const isCollar = ai > -8;
      const isRing = (ai > -49 && ai < -46) || (ai > -39 && ai < -36);
      const hw = isCap ? 5.8 : isCollar ? 6.4 : 4.6;
      for (let b = -hw; b <= hw; b += 0.6) {
        const [px, py] = toXY(ai, b, 0);
        const ix = Math.round(px), iy = Math.round(py);
        if (ix < 2 || ix >= size - 2 || iy < 2 || iy >= size - 2) continue;
        const i = iy * size + ix;
        const bn = b / hw;
        const nz = Math.sqrt(Math.max(0, 1 - bn * bn));
        if (isCap) {
          workCol[i] = sampleRamp(capR, 0.25 + nz * 0.55 - bn * 0.25, ix, iy, 0.04);
        } else if (isCollar) {
          workCol[i] = sampleRamp(meshR, 0.22 + nz * 0.50 - bn * 0.24, ix, iy, 0.04);
        } else if (isRing) {
          workCol[i] = silverR[2];
        } else {
          let sv = 0.28 + nz * 0.58 - bn * 0.24;
          if (Math.abs(bn + 0.35) < 0.18) sv = 0.96;
          workCol[i] = sv > 0.93 ? P.white : sampleRamp(silverR, sv, ix, iy, 0.04);
        }
        workOcc[i] = 2;
      }
    }

    // 3) Sculpted molded white plastic flared head frame & side stringing holes!
    for (let ai = 0; ai <= 72; ai += 0.6) {
      const outer = halfWidthAt(ai);
      const inner = ai < 6.0 ? 0 : Math.max(0, outer - (ai > 56 ? 7.6 : 7.0));
      for (let b = -outer; b <= outer; b += 0.6) {
        const ab = Math.abs(b);
        if (ab < inner && ai >= 6.0 && ai <= 64.0) continue;
        // Back thickness depth edge
        const [bx, by] = toXY(ai, b, 3.8);
        const bix = Math.round(bx), biy = Math.round(by);
        if (bix >= 2 && bix < size - 2 && biy >= 2 && biy < size - 2) {
          workCol[biy * size + bix] = frameR[b > 0 ? 1 : 3];
          workOcc[biy * size + bix] = 3;
        }
        // Bright sculpted front plastic rim
        const [px, py] = toXY(ai, b, -0.5);
        const ix = Math.round(px), iy = Math.round(py);
        if (ix < 2 || ix >= size - 2 || iy < 2 || iy >= size - 2) continue;
        const i = iy * size + ix;
        let fv = 0.72 - (b / outer) * 0.24;
        if (b < -outer + 2.8 || (ai > 64 && b < 4)) fv = 0.98;
        else if (ab > outer - 2.2 && b > 0) fv = 0.28;
        if (ai > 10 && ai < 58 && Math.abs((ai % 9.5) - 4.75) < 1.2 && ab > outer - 4.5 && ab < outer - 2.2) {
          workCol[i] = meshR[4];
        } else {
          workCol[i] = fv > 0.94 ? P.white : sampleRamp(frameR, fv, ix, iy, 0.04);
        }
        workOcc[i] = 3;
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (workOcc[i]) { data[i] = workCol[i]; continue; }
        if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - size] || workOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lacrossestick_hi;
}
]);
