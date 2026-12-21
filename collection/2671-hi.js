window.pixelBatch("2671-hi",[
function(){
const bamboo_bridge_hi = (() => {
  // 竹の丸木橋 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_BG = makeRamp(["#22461c", "#3a6e28", "#5ea03a", "#8fd056", "#c6ee7e"], 10);
  const R_BY = makeRamp(["#5c481e", "#876b2c", "#b0903e", "#d6b864", "#f0dc90"], 10);
  const R_ROPE = makeRamp(["#4b3218", "#744e28", "#9e6e3a", "#c89456", "#e4ba78"], 10);
  const OUT = hex("#1a1c16");

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  const X0 = 16, X1 = 147;
  const poles = [[51, false], [64, true], [77, false], [90, true], [103, false]];
  const nodes = [46, 75, 104, 126];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sag = Math.max(0, Math.sin(ph - 0.3)) * 7.0;
    const ropeSway = Math.round(Math.sin(ph * 2) * 2.2);
    data.fill(0);

    // Transverse support logs underneath ends
    for (const lx of [29, 134]) {
      for (let y = 46; y <= 118; y++) {
        for (let dx = -5; dx <= 5; dx++) {
          const edge = Math.abs(dx) === 5 || y === 46 || y === 118;
          const lit = clamp(0.62 - dx / 7, 0, 1);
          plot(lx + dx, y, edge ? OUT : R_BY[clamp((lit * 8) | 0, 0, 8)]);
        }
      }
    }

    // 5 thick bundled cylindrical bamboo logs with nodes & center sag
    for (let p = 0; p < poles.length; p++) {
      const [baseY, isOchre] = poles[p];
      const ramp = isOchre ? R_BY : R_BG;
      for (let x = X0; x <= X1; x++) {
        const u = (x - X0) / (X1 - X0);
        const cy = Math.round(baseY + Math.sin(u * Math.PI) * sag);
        const nodeDist = Math.min(...nodes.map(nx => Math.abs(x - nx)));
        const isEnd = x === X0 || x === X1;
        const isCut = x === X0 + 1 || x === X1 - 1;
        for (let dy = -6; dy <= 6; dy++) {
          if (isEnd && Math.abs(dy) >= 5) continue;
          const dit = BAYER[(cy + dy) & 3][x & 3] / 16;
          if (Math.abs(dy) === 6 || isEnd) {
            plot(x, cy + dy, OUT);
          } else if (isCut) {
            plot(x, cy + dy, Math.abs(dy) <= 3 ? R_BY[1] : R_BY[4]);
          } else {
            const cyl = Math.cos((dy / 6.2) * Math.PI * 0.5);
            let lit = 0.25 + cyl * 0.65 - (dy > 0 ? dy * 0.08 : dy * 0.04);
            if (nodeDist === 0) lit -= 0.42;
            else if (nodeDist === 1) lit += 0.22;
            else if (nodeDist === 2) lit -= 0.16;
            if (dy === -3 && nodeDist > 2) lit += 0.18;
            plot(x, cy + dy, ramp[clamp((lit * 9 + (dit - 0.5) * 0.4) | 0, 0, 9)]);
          }
        }
      }
    }

    // Coiled hemp rope wraps & swaying loose tassels at both ends
    for (const [rx, side] of [[29, -1], [134, 1]]) {
      for (let y = 42; y <= 112; y++) {
        for (let dx = -6; dx <= 6; dx++) {
          const edge = Math.abs(dx) === 6 || y === 42 || y === 112;
          if (edge) {
            if (Math.abs(dx) === 6 && (y === 42 || y === 112)) continue;
            plot(rx + dx, y, OUT);
          } else {
            const twist = ((y + dx * 2) % 6);
            const lit = clamp(0.60 - dx / 9 + (twist === 0 ? -0.35 : twist === 3 ? 0.2 : 0), 0, 1);
            plot(rx + dx, y, R_ROPE[clamp((lit * 9) | 0, 0, 9)]);
          }
        }
      }
      // Top knot bump
      for (let dy = -5; dy <= 0; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 4.2, (dy + 2) / 3.2);
        if (d <= 1.0) plot(rx + side * 1 + dx, 41 + dy, d > 0.78 ? OUT : R_ROPE[dx < 0 ? 7 : 4]);
      }
      // Dangling rope tail
      const kx = rx + side * 4;
      for (let k = 0; k < 14; k++) {
        const sw = Math.round(ropeSway * (k / 14));
        const hw = k > 10 ? 2 : 1.5;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (Math.abs(dx) > hw) continue;
          const isE = Math.abs(dx) === Math.ceil(hw) || k === 13;
          plot(kx + sw + dx, 112 + k, isE ? OUT : dx < 0 ? R_ROPE[7] : R_ROPE[4]);
        }
      }
    }

    // Small swaying bamboo leaf accent at right knot
    const ly = 40 + (ropeSway > 0 ? 1 : 0);
    for (let k = 0; k < 7; k++) {
      plot(139 + k, ly - (k >> 1), R_BG[k < 3 ? 8 : 5]);
      plot(139 + k, ly - (k >> 1) + 1, R_BG[2]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_bridge_hi;
},
function(){
const stone_arch_bridge_hi = (() => {
  // 石の太鼓橋 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_ST = makeRamp(["#383a48", "#565868", "#747686", "#9597a6", "#b6b8c4", "#dadce6", "#f2f4fa"], 14);
  const OUT = hex("#1a1a24"), SHAD_D = hex("#2a2e3e"), SHAD_M = hex("#404658");
  const X0 = 14, X1 = 149;
  const cx = 81.5;

  const base = new Uint32Array(S * S);
  const deckIdx = [];
  const posts = [22, 51, 82, 112, 141];

  for (let x = X0; x <= X1; x++) {
    const u = (x - cx) / 67.5;
    const archCurve = u * u * 39;
    const deckTop = Math.round(64 + archCurve);
    const railTop = deckTop - 20;
    const baseBot = 132;
    const isPost = posts.some(px => Math.abs(x - px) <= 2);

    for (let y = railTop - (isPost ? 4 : 0); y <= baseBot; y++) {
      const dxC = Math.abs(x - cx);
      const archY = 94 + dxC * dxC * 0.0235;
      if (dxC < 40.5 && y > archY) continue;

      const dit = BAYER[y & 3][x & 3] / 16;
      const n = snoise(x * 0.14, y * 0.14);
      const isOuterX = x === X0 || x === X1;
      const isTop = y === railTop - (isPost ? 4 : 0);
      const isBot = y === baseBot;
      const i = y * S + x;

      if (isOuterX || isTop || isBot) { base[i] = OUT; continue; }

      if (y < deckTop) {
        if (isPost) {
          const pOff = posts.find(px => Math.abs(x - px) <= 2);
          const lx = x - pOff;
          if (y === railTop - 3 || y === railTop - 2) base[i] = R_ST[lx < 0 ? 11 : 8];
          else if (Math.abs(lx) === 2) base[i] = OUT;
          else base[i] = R_ST[lx < 0 ? 9 : lx > 0 ? 4 : 7];
        } else {
          if (y === railTop + 1 || y === railTop + 2) base[i] = R_ST[10];
          else if (y === railTop + 3 || y === railTop + 4) base[i] = R_ST[6];
          else if (y === railTop + 5 || y === deckTop - 1) base[i] = R_ST[2];
          else {
            const bm = x % 9;
            if (bm >= 5 && y > railTop + 5 && y < deckTop - 3) continue;
            base[i] = bm === 1 ? R_ST[9] : bm === 4 ? R_ST[3] : R_ST[6];
          }
        }
      } else if (y < deckTop + 14) {
        const joint = (x % 14 === 0) || (y === deckTop + 7);
        const lit = joint ? 0.16 : y <= deckTop + 2 ? 0.86 : 0.62 + (n - 0.5) * 0.22;
        base[i] = R_ST[clamp((lit * 11 + (dit - 0.5) * 0.4) | 0, 0, 11)];
        if (!joint) deckIdx.push(i);
      } else if (dxC < 44 && y <= archY && y >= archY - 10) {
        const keyS = dxC < 6.5;
        const vSeam = Math.abs(Math.sin(Math.atan2(y - 122, x - cx) * 14)) < 0.08;
        const lit = vSeam ? 0.12 : keyS ? 0.90 : 0.72 + (n - 0.5) * 0.18;
        base[i] = R_ST[clamp((lit * 11) | 0, 0, 11)];
      } else {
        const row = ((y - deckTop) / 12) | 0;
        const off = (row & 1) ? 10 : 0;
        const mort = ((y - deckTop) % 12 === 0) || ((x + off) % 21 === 0);
        const lit = mort ? 0.12 : 0.52 - (y > 116 ? 0.18 : 0) + (n - 0.5) * 0.24;
        base[i] = R_ST[clamp((lit * 10 + (dit - 0.5) * 0.42) | 0, 0, 10)];
      }
    }
    // Crisp dark arch underside rim
    const dxC = Math.abs(x - cx);
    if (dxC < 40.5) {
      const iy = Math.floor(94 + dxC * dxC * 0.0235);
      if (iy <= baseBot) { base[iy * S + x] = OUT; base[(iy - 1) * S + x] = OUT; }
    }
  }

  const dLen = deckIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 10 + ((t + 12) % N) / N * 164 - 12;
    data.set(base);

    // Gentle light reflection gliding smoothly over curved deck
    for (let k = 0; k < dLen; k++) {
      const i = deckIdx[k];
      const x = i % S;
      const d = Math.abs(x - sheenX);
      if (d < 11) {
        data[i] = d < 4.5 ? R_ST[13] : R_ST[11];
      }
    }

    // Soft swaying cast shadow strip beneath arch span
    for (let x = 40; x <= 123; x++) {
      const u = (x - cx) / 42;
      const shY = 128 + Math.round(Math.sin(x * 0.11 + ph) * 1.4);
      const sLen = 4 + (Math.abs(u) < 0.6 ? 2 : 0);
      for (let dy = 0; dy < sLen; dy++) {
        const dit = BAYER[(shY + dy) & 3][x & 3] / 16;
        if (dit < 0.72) plot(x, shY + dy, dy < 2 ? SHAD_D : SHAD_M);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_arch_bridge_hi;
},
function(){
const volcanic_crater_hi = (() => {
  // 火山の火口 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_ROCK = makeRamp(["#1f1214", "#36201e", "#503029", "#724234", "#9c4e2e", "#cf6628"], 12);
  const R_MAG = makeRamp(["#7d1610", "#b82d16", "#ea5b1b", "#ff9e2b", "#ffd95e", "#fff2a2"], 14);
  const OUT = hex("#160c10"), SM_D = hex("#585260"), SM_M = hex("#767080"), SM_L = hex("#9a94a6");

  const cx = 81.5, cy = 100;
  function inRim(x, y) {
    const nx = (x - cx) / 62, ny = (y - cy) / 35;
    const jag = Math.sin(x * 0.17 + 0.3) * 0.1 + Math.cos(x * 0.1 - y * 0.12) * 0.08 + (snoise(x * 0.09, y * 0.09) - 0.5) * 0.14;
    const extra = y < cy ? -Math.abs(Math.sin(x * 0.12)) * 0.14 : 0.05;
    return nx * nx + ny * ny + jag + extra < 1.0;
  }
  function inMagma(x, y) {
    const nx = (x - cx) / 35.5, ny = (y - (cy - 5)) / 18.5;
    return nx * nx + ny * ny + (snoise(x * 0.14, y * 0.14) - 0.5) * 0.12 < 1.0;
  }

  const rockBuf = new Uint32Array(S * S);
  const rockOcc = new Uint8Array(S * S);
  const magIdx = [], magD = [];
  const glowRimIdx = [];

  for (let y = 50; y <= 142; y++) {
    for (let x = 14; x <= 150; x++) {
      if (!inRim(x, y)) continue;
      const i = y * S + x;
      rockOcc[i] = 1;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !inRim(x - 1, y) || !inRim(x + 1, y) || !inRim(x, y - 1) || !inRim(x, y + 1);
      if (edge) { rockBuf[i] = OUT; continue; }

      if (inMagma(x, y)) {
        magIdx.push(i);
        magD.push(Math.hypot((x - cx) / 35, (y - (cy - 5)) / 18));
        rockBuf[i] = R_MAG[6];
      } else {
        const inner = inMagma(x - 2, y) || inMagma(x + 2, y) || inMagma(x, y - 2) || inMagma(x, y + 2);
        const nearGlow = inMagma(x, y + 6) || inMagma(x, y + 9) || inMagma(x - 5, y) || inMagma(x + 5, y);
        const n = snoise(x * 0.12, y * 0.12);
        const ridge = Math.sin(x * 0.19 + y * 0.12 + n * 2.0) * 0.25;
        if (inner) {
          rockBuf[i] = R_ROCK[11];
          glowRimIdx.push(i);
        } else {
          let v = clamp(0.42 + (y > 118 ? -0.24 : y < 78 ? 0.18 : 0) + ridge + (n - 0.5) * 0.26, 0, 0.85);
          if (nearGlow && y < cy + 8) { v = Math.max(v, 0.72); glowRimIdx.push(i); }
          rockBuf[i] = R_ROCK[clamp((v * 11 + (dit - 0.5) * 0.45) | 0, 0, 10)];
        }
      }
    }
  }

  const puffs = [[0, 74, 0], [12, 86, 1], [24, 80, -1], [36, 88, 0.5]];
  const sparks = [[68, 0, -1], [85, 10, 0], [98, 22, 1], [75, 30, -0.5], [91, 40, 0.8], [80, 16, -0.3]];
  const magLen = magIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const boil = 0.5 + 0.5 * Math.sin(ph * 2);
    data.fill(0);

    // 1. Billowing gray volcanic smoke puffs drifting up & right (opaque Bayer-dithered)
    for (const [delay, sx0, dir] of puffs) {
      const pt = (t + delay) % N;
      const u = pt / N;
      if (u > 0.88) continue;
      const py = Math.round(78 - u * 54);
      const px = Math.round(sx0 + u * 20 + dir * 5 + Math.sin(ph + delay) * 4.0);
      const rad = 6.5 + u * 10.0;
      const ri = Math.ceil(rad * 1.3);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx / (rad * 1.28), dy / (rad * 0.78));
          if (dist > 1.0) continue;
          const x = px + dx, y = py + dy;
          if (y < 20 || y >= S - 10 || x < 16 || x >= S - 16) continue;
          const dit = BAYER[y & 3][x & 3] / 16;
          const alpha = (1 - dist * dist) * (1 - u * 0.62);
          if (alpha * 1.15 > dit) {
            plot(x, y, dist < 0.45 && dy < 0 ? SM_L : dist < 0.75 ? SM_M : SM_D);
          }
        }
      }
    }

    // 2. Jagged rock crater rim
    for (let i = 0; i < S * S; i++) if (rockOcc[i]) data[i] = rockBuf[i];
    const rimCol = boil > 0.45 ? R_ROCK[11] : R_ROCK[9];
    for (let k = 0; k < glowRimIdx.length; k++) data[glowRimIdx[k]] = mix(data[glowRimIdx[k]], rimCol, 0.45);

    // 3. Boiling molten magma pool
    for (let k = 0; k < magLen; k++) {
      const i = magIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      const w1 = Math.sin(x * 0.14 + ph);
      const w2 = Math.cos(y * 0.22 - ph * 2);
      const heat = clamp((1 - magD[k] * 0.64) + (w1 + w2) * 0.20 + boil * 0.16, 0, 1);
      data[i] = R_MAG[clamp((heat * 13 + (dit - 0.5) * 0.42) | 0, 0, 13)];
    }

    // 4. Hot flying sparks leaping out of crater
    for (const [sx0, delay, drift] of sparks) {
      const st = (t + delay) % 24;
      if (st > 16) continue;
      const sx = Math.round(sx0 + drift * st * 1.4);
      const sy = Math.round(88 - st * 3.5 + st * st * 0.11);
      if (sy >= 24 && sy <= 118) {
        const c = st < 7 ? R_MAG[13] : st < 12 ? R_MAG[10] : R_MAG[7];
        plot(sx, sy, c); plot(sx + 1, sy, c);
        if (st < 7) { plot(sx, sy + 1, R_MAG[9]); plot(sx + 1, sy + 1, R_MAG[7]); }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_crater_hi;
},
function(){
const floating_island_hi = (() => {
  // 浮遊島 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_DIRT = makeRamp(["#38251e", "#5a3a28", "#7e5438", "#a4704a"], 8);
  const R_ROCK = makeRamp(["#3a3846", "#565362", "#74707e", "#94909e"], 8);
  const R_GRASS = makeRamp(["#1d5c28", "#348a34", "#5cbc42", "#9ce256"], 8);
  const R_TRUNK = makeRamp(["#422616", "#6c4024", "#986036"], 6);
  const R_LEAF = makeRamp(["#144c26", "#257a34", "#46ac40", "#8cd850"], 8);
  const OUT = hex("#18181e");

  const cx = 82, topY = 70, tipY = 129;
  const sprite = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);

  // Build inverted cone floating island + lush meadow + tree into cached sprite
  for (let y = topY - 12; y <= tipY; y++) {
    for (let x = 30; x <= 134; x++) {
      let inside = false, zone = 0;
      if (y <= topY + 5) {
        const d = Math.hypot((x - cx) / 48, (y - (topY + 2)) / 13.5);
        if (d < 1.0) { inside = true; zone = 1; }
      }
      if (!inside && y > topY && y <= tipY) {
        const f = (y - topY) / (tipY - topY);
        const halfW = (1 - f) * 46.5 + Math.sin(y * 0.24) * 3.5 + (snoise(x * 0.1, y * 0.1) - 0.5) * 4.0;
        if (Math.abs(x - cx) <= halfW) {
          inside = true;
          const turfH = 7 + Math.round(snoise(x * 0.22, 0.5) * 7);
          if (y < topY + turfH) zone = 1;
          else if (f < 0.42) zone = 2;
          else zone = 3;
        }
      }
      if (!inside) continue;
      const i = y * S + x;
      occ[i] = 1;
      const dit = BAYER[y & 3][x & 3] / 16;
      const n = snoise(x * 0.14, y * 0.14);
      if (zone === 1) {
        const turfEnd = topY + 7 + Math.round(snoise(x * 0.22, 0.5) * 7);
        const lit = clamp(0.68 - (x - cx) / 96 - (y - (topY - 6)) / 36 + (n - 0.5) * 0.3, 0, 1);
        sprite[i] = (y >= turfEnd - 1 && y > topY + 6) ? OUT : R_GRASS[clamp((lit * 7 + (dit - 0.5) * 0.4) | 0, 0, 7)];
      } else if (zone === 2) {
        const lit = clamp(0.54 - (x - cx) / 68 + (n - 0.5) * 0.38, 0, 1);
        sprite[i] = R_DIRT[clamp((lit * 7 + (dit - 0.5) * 0.4) | 0, 0, 7)];
      } else {
        const f = (y - topY) / (tipY - topY);
        const lit = clamp(0.52 - (x - cx) / 52 - f * 0.25 + (n - 0.5) * 0.36, 0, 1);
        sprite[i] = R_ROCK[clamp((lit * 7 + (dit - 0.5) * 0.4) | 0, 0, 7)];
      }
    }
  }

  // Cute tree sitting left-of-center on meadow
  const tx = 66, ty = topY - 2;
  for (let y = ty - 24; y <= ty; y++) {
    for (let dx = -3; dx <= 2; dx++) {
      const i = y * S + (tx + dx);
      occ[i] = 1;
      sprite[i] = R_TRUNK[dx < -1 ? 4 : dx > 0 ? 1 : 3];
    }
  }
  const canopy = [[tx - 2, ty - 34, 18.0, 15.0], [tx - 15, ty - 26, 12.8, 11.2], [tx + 10, ty - 26, 13.0, 11.0]];
  for (const [bx, by, rx, ry] of canopy) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const x = bx + dx, y = by + dy, i = y * S + x;
        occ[i] = 1;
        const n = snoise(x * 0.22, y * 0.22);
        const lit = clamp(0.56 - dx / (rx * 1.6) - dy / (ry * 1.3) + (n - 0.5) * 0.42, 0, 1);
        sprite[i] = R_LEAF[clamp((lit * 7) | 0, 0, 7)];
      }
    }
  }

  // Small stone tuft on right side of meadow
  for (let dy = -5; dy <= 0; dy++) for (let dx = -4; dx <= 4; dx++) {
    if (Math.hypot(dx / 4.2, dy / 5.2) <= 1.0) {
      const i = (topY - 3 + dy) * S + (101 + dx);
      occ[i] = 1;
      sprite[i] = R_ROCK[dx < 0 && dy < -1 ? 6 : 3];
    }
  }

  // Selective outline pass
  const out = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
    const i = y * S + x;
    if (occ[i]) out[i] = sprite[i];
    else if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) out[i] = OUT;
  }

  let sx0 = S, sy0 = S, sx1 = 0, sy1 = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (out[y * S + x]) {
    if (x < sx0) sx0 = x; if (x > sx1) sx1 = x; if (y < sy0) sy0 = y; if (y > sy1) sy1 = y;
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 6.0);
    data.fill(0);

    for (let y = sy0; y <= sy1; y++) {
      const dstRow = (y + bob) * S, srcRow = y * S;
      for (let x = sx0; x <= sx1; x++) {
        const c = out[srcRow + x];
        if (c) data[dstRow + x] = c;
      }
    }

    // Falling pebble dropping gently from pointed underside tip
    const pt = (t + 10) % 24;
    if (pt < 18) {
      const py = Math.min(148, Math.round(tipY + bob + 4 + pt * pt * 0.065));
      const px = Math.round(cx + Math.sin(ph) * 1.6);
      if (py < 149) {
        plot(px - 1, py, OUT); plot(px, py, R_ROCK[5]); plot(px + 1, py, R_ROCK[3]); plot(px + 2, py, OUT);
        plot(px - 1, py + 1, OUT); plot(px, py + 1, R_ROCK[3]); plot(px + 1, py + 1, OUT);
        plot(px, py - 1, OUT); plot(px, py + 2, OUT);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_island_hi;
},
function(){
const cyber_grid_floor_hi = (() => {
  // 電脳グリッド床 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT = hex("#0c1c32"), BASE_D = hex("#080a12"), BASE_M = hex("#0f1422");
  const SIDE_D = hex("#0c1424"), SIDE_M = hex("#14243a");
  const GRID_D = hex("#185f86"), GRID_M = hex("#2fbce0"), GRID_H = hex("#8ceeff"), WHITE = hex("#f2ffff");

  const X0 = 18, X1 = 145, TY0 = 26, TY1 = 112, SY1 = 138;
  const gridX = [41, 61, 81, 101, 121];
  const gridY = [44, 64, 84, 104];

  function insideSlab(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    const tl = (x - X0) + (y - TY0), tr = (X1 - x) + (y - TY0);
    const bl = (x - X0) + (SY1 - y), br = (X1 - x) + (SY1 - y);
    return tl >= 6 && tr >= 6 && bl >= 6 && br >= 6;
  }

  const base = new Uint32Array(S * S);
  const lineIdx = [], lineY = [], nearIdx = [], nearY = [];
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideSlab(x, y)) continue;
      const i = y * S + x;
      const edge = !insideSlab(x - 1, y) || !insideSlab(x + 1, y) || !insideSlab(x, y - 1) || !insideSlab(x, y + 1);
      if (edge) { base[i] = OUT; continue; }

      if (y <= TY1) {
        const onV = gridX.some(gx => Math.abs(x - gx) <= 1);
        const onH = gridY.some(gy => Math.abs(y - gy) <= 1);
        if (onV || onH) {
          lineIdx.push(i);
          lineY.push(y);
          base[i] = (onV && onH) ? GRID_H : GRID_M;
        } else {
          const near = gridX.some(gx => Math.abs(x - gx) <= 3) || gridY.some(gy => Math.abs(y - gy) <= 3);
          if (near) { nearIdx.push(i); nearY.push(y); }
          if (y >= TY1 - 1) base[i] = GRID_M;
          else if (y <= TY0 + 2) base[i] = GRID_D;
          else base[i] = ((x + y) & 3) === 0 ? BASE_M : BASE_D;
        }
      } else {
        const dy = y - TY1;
        const vTrace = gridX.some(gx => Math.abs(x - gx) <= 1) && dy < 17;
        if (vTrace) base[i] = dy < 7 ? GRID_H : GRID_M;
        else if (dy <= 2) base[i] = GRID_M;
        else if (dy === 12) base[i] = GRID_D;
        else base[i] = dy >= 21 ? SIDE_D : SIDE_M;
      }
    }
  }

  const lLen = lineIdx.length, nLen = nearIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pulseY = TY0 + ((t + 10) % N) / N * (TY1 - TY0 + 44) - 14;
    data.set(base);

    // Subtle bloom next to active pulse row
    for (let k = 0; k < nLen; k++) {
      const d = Math.abs(nearY[k] - pulseY);
      if (d < 12) {
        const i = nearIdx[k];
        const x = i % S, y = (i / S) | 0;
        const dit = BAYER[y & 3][x & 3] / 16;
        if ((1 - d / 12) * 0.78 > dit) data[i] = GRID_D;
      }
    }

    // Glowing lattice scanline traveling back -> front (top -> bottom)
    for (let k = 0; k < lLen; k++) {
      const d = Math.abs(lineY[k] - pulseY);
      if (d < 5.5) data[lineIdx[k]] = WHITE;
      else if (d < 14) data[lineIdx[k]] = GRID_H;
    }

    // Crisp illuminated cross-node starbursts as pulse passes intersections
    for (const gy of gridY) {
      const d = Math.abs(gy - pulseY);
      if (d < 11) {
        const r = d < 4.5 ? 6 : 4;
        for (const gx of gridX) {
          for (let j = -r; j <= r; j++) {
            const c = Math.abs(j) <= 2 ? WHITE : GRID_H;
            plot(gx + j, gy, c); plot(gx, gy + j, c);
          }
          plot(gx - 1, gy - 1, GRID_H); plot(gx + 1, gy - 1, GRID_H);
          plot(gx - 1, gy + 1, GRID_H); plot(gx + 1, gy + 1, GRID_H);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_grid_floor_hi;
},
function(){
const gas_lamp_hi = (() => {
  // レトロなガス灯 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mixRGB(c, r2, g2, b2, amt) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return (0xff000000 | ((r + (r2 - r) * amt + 0.5) | 0) | (((g + (g2 - g) * amt + 0.5) | 0) << 8) | (((b + (b2 - b) * amt + 0.5) | 0) << 16)) >>> 0;
  }
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      const a = cs[j], b = cs[j + 1];
      out[i] = mixRGB(a, b & 255, (b >> 8) & 255, (b >> 16) & 255, f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const R_IRON = makeRamp(["#1a1c28", "#2d3042", "#464c62", "#68708a", "#929cb6"], 10);
  const R_FLAME = makeRamp(["#8c3214", "#d6581c", "#fa9e30", "#ffe268", "#fffcd6"], 12);
  const OUT = hex("#14121c"), GL_HI = hex("#c8e4f4"), BRASS = hex("#9a7a3a");
  const cx = 82;

  const base = new Uint32Array(S * S);
  const warmIdx = [], warmStr = [];
  const glassIdx = [];

  function setBase(x, y, c, glowAmt = 0) {
    if (x < 0 || x >= S || y < 0 || y >= S) return;
    const i = y * S + x;
    base[i] = c;
    if (glowAmt > 0) { warmIdx.push(i); warmStr.push(glowAmt); }
  }

  // 1. Ornate cast-iron post & fluted pedestal (y=70..146)
  for (let y = 70; y <= 146; y++) {
    let hw = 5;
    if (y >= 74 && y <= 78) hw = 10;
    else if (y === 79 || y === 80) hw = 7;
    else if (y >= 118 && y <= 122) hw = 8;
    else if (y >= 131 && y <= 137) hw = 12;
    else if (y >= 138) hw = 17;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const edge = x === cx - hw || x === cx + hw || y === 146;
      const glow = y < 96 ? (1 - (y - 70) / 26) * 0.52 : 0;
      if (edge) setBase(x, y, OUT, glow * 0.45);
      else {
        const cyl = Math.cos(((x - cx) / (hw + 0.5)) * Math.PI * 0.5);
        const lit = clamp(0.28 + cyl * 0.58 - (x - cx) / (hw * 2.2), 0, 1);
        setBase(x, y, R_IRON[clamp((lit * 9) | 0, 0, 9)], glow);
      }
    }
  }
  // Decorative side crossbar & curved scrollwork brackets
  for (let dx = -15; dx <= 15; dx++) {
    setBase(cx + dx, 75, Math.abs(dx) === 15 ? OUT : R_IRON[5], 0.35);
    setBase(cx + dx, 76, OUT, 0.25);
  }
  for (const dir of [-1, 1]) {
    for (let a = 0; a <= 24; a++) {
      const u = a / 24;
      const bx = Math.round(cx + dir * (9 + u * 8));
      const by = Math.round(74 - Math.sin(u * Math.PI) * 7);
      setBase(bx, by, R_IRON[6], 0.42);
      setBase(bx, by + 1, OUT, 0.2);
    }
  }

  // 2. Hexagonal glass lantern cage (y=34..70)
  const cageMask = new Uint8Array(S * S);
  for (let y = 34; y <= 70; y++) {
    const f = (y - 34) / 36;
    const hw = Math.round(18 - f * 5.5);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const isOuter = x === cx - hw || x === cx + hw || y === 34 || y === 70;
      const isBar = Math.abs(x - (cx - Math.floor(hw * 0.48))) <= 0 || Math.abs(x - (cx + Math.floor(hw * 0.48))) <= 0;
      if (isOuter) { setBase(x, y, OUT, 0.45); cageMask[y * S + x] = 1; }
      else if (isBar) { setBase(x, y, R_IRON[5], 0.65); cageMask[y * S + x] = 1; }
      else {
        const i = y * S + x;
        glassIdx.push(i);
        base[i] = R_FLAME[2];
      }
    }
  }

  // 3. Stepped iron dome cap & finial spire (y=18..34)
  for (let y = 18; y <= 34; y++) {
    let hw = 0;
    if (y >= 31) hw = 22 - (34 - y) * 1.5;
    else if (y >= 26) hw = 17 - (30 - y) * 2.2;
    else if (y >= 22) hw = 6 - (25 - y) * 1.2;
    else hw = Math.max(0, 2 - (22 - y) * 0.6);
    const hwi = Math.round(hw);
    for (let x = cx - hwi; x <= cx + hwi; x++) {
      const edge = x === cx - hwi || x === cx + hwi || y === 18 || y === 34;
      const glow = y >= 30 ? (y - 29) / 5 * 0.48 : 0;
      if (edge) setBase(x, y, OUT, glow * 0.4);
      else {
        const lit = clamp(0.55 - (x - cx) / Math.max(3, hwi * 1.6), 0, 1);
        setBase(x, y, R_IRON[clamp((lit * 9) | 0, 0, 9)], glow);
      }
    }
  }

  const gLen = glassIdx.length, wLen = warmIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph * 3) * 2.2;
    const glow = 0.72 + Math.sin(ph * 4) * 0.16 + Math.cos(ph * 2) * 0.12;
    data.set(base);

    // Warm animated gas glow illuminating iron collar, bars & cap underside
    for (let k = 0; k < wLen; k++) {
      const i = warmIdx[k];
      data[i] = mixRGB(data[i], 255, 178, 80, warmStr[k] * glow);
    }

    // Warm glowing glass panes radiating around flame
    for (let k = 0; k < gLen; k++) {
      const i = glassIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dit = BAYER[y & 3][x & 3] / 16;
      const dist = Math.hypot((x - (cx + sway * 0.35)) / 14.5, (y - 52) / 14.5);
      const val = clamp((1.0 - dist * 0.72) * (0.78 + glow * 0.28), 0, 1);
      if (x < cx - 8 && y < 48 && Math.abs((x - cx) + (y - 36) * 0.5 + 14) < 1.8) {
        data[i] = GL_HI;
      } else {
        data[i] = R_FLAME[clamp((val * 11 + (dit - 0.5) * 0.42) | 0, 0, 10)];
      }
    }

    // Brass burner pipe
    for (let y = 60; y <= 69; y++) { plot(cx - 1, y, BRASS); plot(cx, y, R_IRON[2]); plot(cx + 1, y, OUT); }

    // Flickering gas flame inside lantern
    for (let dy = -12; dy <= 6; dy++) {
      const f = (dy + 12) / 18;
      const hw = dy < -8 ? 1.5 : dy < -2 ? 4.2 : 5.5 - Math.max(0, dy - 1) * 0.8;
      const ox = dy < -1 ? Math.round(sway * (1 - f)) : 0;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const dist = Math.hypot(dx / hw, (dy + 1) / 9.5);
        const col = dist < 0.38 ? R_FLAME[11] : dist < 0.68 ? R_FLAME[9] : R_FLAME[6];
        const px = cx + dx + ox, py = 54 + dy;
        if (!cageMask[py * S + px]) plot(px, py, col);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gas_lamp_hi;
},
function(){
const bulletin_board_hi = (() => {
  // 街の掲示板 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_ROOF = makeRamp(["#303546", "#4a5266", "#6a748c", "#929eb8"], 8);
  const R_WD = makeRamp(["#4b2d18", "#744825", "#9d6536", "#c48a4e", "#e8c084"], 10);
  const R_BACK = makeRamp(["#523620", "#6e4b2c", "#8e643a"], 6);
  const OUT = hex("#221814");
  const PAP_W = hex("#fcfaf2"), PAP_WS = hex("#d4cec2");
  const PAP_Y = hex("#fcec9e"), PAP_YS = hex("#d4ba72");
  const PIN_R = hex("#dc3830"), PIN_B = hex("#4084d6"), PIN_W = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const topBeamIdx = [];

  // 1. Two sturdy wooden support legs (y=108..143)
  for (const lx of [39, 116]) {
    for (let y = 108; y <= 143; y++) {
      for (let dx = 0; dx < 9; dx++) {
        const edge = dx === 0 || dx === 8 || y === 143;
        const lit = clamp(0.66 - dx / 11 + (snoise(dx * 0.6, y * 0.14) - 0.5) * 0.18, 0, 1);
        base[y * S + lx + dx] = edge ? OUT : R_WD[clamp((lit * 8) | 0, 0, 8)];
      }
    }
    for (let dx = -3; dx <= 11; dx++) {
      base[143 * S + lx + dx] = OUT;
      base[142 * S + lx + dx] = (dx === -3 || dx === 11) ? OUT : R_ROOF[3];
    }
  }

  // 2. Wooden board frame & cork/plank backing (x=27..136, y=44..110)
  for (let y = 44; y <= 110; y++) {
    for (let x = 27; x <= 136; x++) {
      const i = y * S + x;
      const outer = x === 27 || x === 136 || y === 44 || y === 110;
      if (outer) { base[i] = OUT; continue; }
      const inFrame = x <= 35 || x >= 128 || y <= 52 || y >= 102;
      if (inFrame) {
        if (x === 35 || x === 128 || y === 52 || y === 102) { base[i] = OUT; continue; }
        const g = (snoise(x * 0.08, y * 0.35) - 0.5) * 0.2;
        let v = y <= 50 ? 0.72 + g : y >= 103 ? 0.28 + g : x <= 34 ? 0.64 + g : 0.44 + g;
        base[i] = R_WD[clamp((v * 8) | 0, 0, 8)];
        if (y >= 46 && y <= 50) topBeamIdx.push(i);
      } else {
        const plank = ((y - 52) % 12 === 0);
        const n = snoise(x * 0.09, y * 0.28);
        base[i] = plank ? R_BACK[0] : R_BACK[clamp(((0.52 + (n - 0.5) * 0.42) * 5) | 0, 0, 5)];
      }
    }
  }

  // 3. Four static blank flyers (white & pale yellow, NO text!)
  function stampPin(px, py, col) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const d = dx * dx + dy * dy;
      if (d <= 5) base[(py + dy) * S + px + dx] = d > 3 ? OUT : dx < 0 && dy < 0 ? PIN_W : col;
    }
  }
  const notes = [[43, 58, 29, 20, false], [80, 56, 25, 22, true], [110, 60, 14, 18, false], [46, 82, 27, 17, true]];
  for (const [nx, ny, nw, nh, isYel] of notes) {
    const cM = isYel ? PAP_Y : PAP_W, cS = isYel ? PAP_YS : PAP_WS;
    for (let dy = 0; dy < nh; dy++) for (let dx = 0; dx < nw; dx++) {
      const isE = dx === 0 || dy === 0 || dx === nw - 1 || dy === nh - 1;
      base[(ny + dy) * S + nx + dx] = isE ? OUT : dy >= nh - 3 ? cS : cM;
    }
    stampPin(nx + (nw >> 1), ny + 3, isYel ? PIN_B : PIN_R);
  }

  // 4. Tiled slate gable roof capping board (y=21..44)
  for (let y = 21; y <= 44; y++) {
    const f = (y - 21) / 23;
    const x0 = Math.round(33 - f * 15);
    const x1 = Math.round(130 + f * 15);
    for (let x = x0; x <= x1; x++) {
      const edge = x === x0 || x === x1 || y === 21 || y === 44;
      if (edge) { base[y * S + x] = OUT; continue; }
      const tileSeam = ((x % 10) === 0);
      const tileCyl = Math.sin(((x % 10) / 10) * Math.PI);
      const lit = y <= 24 ? 0.85 : y >= 42 ? 0.14 : tileSeam ? 0.16 : 0.36 + tileCyl * 0.42 - f * 0.18;
      base[y * S + x] = R_ROOF[clamp((lit * 7) | 0, 0, 7)];
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 28 + ((t + 8) % N) / N * 112;
    const curl = Math.round(Math.max(0, Math.sin(ph)) * 9.0);
    data.set(base);

    // Subtle sheen gliding across top wooden beam
    for (let k = 0; k < topBeamIdx.length; k++) {
      const i = topBeamIdx[k];
      const x = i % S;
      const d = Math.abs(x - sheenX);
      if (d < 12) data[i] = d < 5 ? R_WD[9] : R_WD[7];
    }

    // Bottom-right curling blank white flyer (x=85..116, y=80..99)
    const rx = 85, ry = 80, rw = 31, rh = 19;
    for (let dy = 0; dy < rh; dy++) {
      for (let dx = 0; dx < rw; dx++) {
        const fold = (dx - (rw - 1 - curl)) + (dy - (rh - 1 - curl));
        if (fold > 2) {
          if (dx === rw - 1 && dy === rh - 1) continue;
          plot(rx + dx, ry + dy, R_BACK[0]);
        } else if (curl >= 2 && fold >= 0) {
          plot(rx + dx, ry + dy, fold === 0 ? OUT : PAP_YS);
        } else {
          const isE = dx === 0 || dy === 0 || dx === rw - 1 || dy === rh - 1;
          plot(rx + dx, ry + dy, isE ? OUT : dy >= rh - 3 ? PAP_WS : PAP_W);
        }
      }
    }
    // Red pin on curling flyer
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const d = dx * dx + dy * dy;
      if (d <= 5) plot(rx + 15 + dx, ry + 3 + dy, d > 3 ? OUT : dx < 0 && dy < 0 ? PIN_W : PIN_R);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bulletin_board_hi;
},
function(){
const bronze_statue_hi = (() => {
  // 広場の銅像 12fps・48コマ
  const S = 164;
  const N = 48;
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_BR = makeRamp(["#15302c", "#24524a", "#3c8072", "#62ad99", "#8fd2bc", "#c6f0df", "#ffffff"], 14);
  const R_ST = makeRamp(["#3e404d", "#5c5e6f", "#808292", "#a8acb8", "#ccd0dc"], 10);
  const OUT = hex("#101a1c"), WHITE = hex("#ffffff"), BR_HI = hex("#b8f0d8");

  const base = new Uint32Array(S * S);
  const statueMask = new Uint8Array(S * S);
  const statueCol = new Uint32Array(S * S);

  // 1. Tiered carved granite pedestal (y=104..143)
  for (let y = 104; y <= 143; y++) {
    let x0 = 56, x1 = 107;
    if (y <= 111) { x0 = 48; x1 = 115; }
    else if (y >= 133) { x0 = 42; x1 = 121; }
    for (let x = x0; x <= x1; x++) {
      const edge = x === x0 || x === x1 || y === 104 || y === 143 || y === 111 || y === 133;
      const n = snoise(x * 0.16, y * 0.16);
      const lit = clamp(0.55 - (x - 82) / 72 - (y - 110) / 80 + (n - 0.5) * 0.22, 0, 1);
      base[y * S + x] = edge ? OUT : R_ST[clamp((lit * 9) | 0, 0, 9)];
    }
  }
  for (let y = 118; y <= 128; y++) for (let x = 67; x <= 96; x++) {
    const e = x === 67 || x === 96 || y === 118 || y === 128;
    base[y * S + x] = e ? R_BR[0] : (y === 119 || x === 68) ? R_BR[8] : (y === 127 || x === 95) ? R_BR[2] : R_BR[5];
  }

  // Crisp polygon fill helper for sharp heroic bronze armor & cloak facets
  function fillPoly(pts, fn) {
    let minY = S, maxY = 0;
    for (const [, py] of pts) { if (py < minY) minY = py; if (py > maxY) maxY = py; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k < xs.length; k += 2) {
        const xa = Math.floor(xs[k]), xb = Math.ceil(xs[k + 1]);
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          statueMask[i] = 1;
          statueCol[i] = R_BR[clamp((fn(x, y) * 11) | 0, 0, 11)];
        }
      }
    }
  }

  // Angular billowing hero cloak (deep dramatic folds on left)
  fillPoly([[74, 59], [61, 66], [52, 85], [48, 99], [57, 94], [62, 100], [72, 92], [79, 64]], (x, y) => {
    const fold = Math.sin((x - 50) * 0.42 + (y - 60) * 0.16) * 0.24;
    return clamp(0.32 + fold - (y - 60) / 90, 0.08, 0.72);
  });

  // Left & right armored legs / boots standing solidly on pedestal y=104
  fillPoly([[73, 79], [80, 79], [77, 103], [67, 103], [70, 98]], (x, y) => clamp(0.62 - (x - 71) / 14, 0.15, 0.85));
  fillPoly([[84, 79], [91, 79], [96, 103], [86, 103], [86, 98]], (x, y) => clamp(0.46 - (x - 86) / 14, 0.12, 0.75));
  // Armored belt & crisp waist skirt plates
  fillPoly([[71, 73], [91, 73], [94, 83], [83, 81], [70, 83]], (x, y) => clamp(0.55 - (x - 76) / 28 - (y - 74) / 22, 0.18, 0.88));
  // Broad heroic chest cuirass
  fillPoly([[70, 56], [92, 56], [89, 74], [74, 74]], (x, y) => clamp(0.72 - (x - 75) / 22 - (y - 58) / 36, 0.20, 0.96));
  // Shoulder pauldron (left) & crisp left arm gripping cloak clasp
  fillPoly([[63, 57], [74, 54], [74, 65], [64, 66]], (x, y) => clamp(0.82 - (y - 54) / 18, 0.28, 0.98));
  // Raised right armored arm holding sword upward
  fillPoly([[88, 56], [96, 59], [103, 47], [97, 43]], (x, y) => clamp(0.74 - (x - 90) / 18, 0.22, 0.95));
  // Helmeted knight head + visor slit + angular crest
  fillPoly([[76, 44], [87, 44], [88, 54], [82, 57], [75, 53]], (x, y) => {
    if (y >= 49 && y <= 50 && x >= 79 && x <= 86) return 0.10;
    return clamp(0.78 - (x - 77) / 16 - (y - 44) / 22, 0.2, 0.98);
  });
  fillPoly([[78, 41], [84, 43], [74, 46], [68, 42]], (x, y) => clamp(0.60 - (y - 40) / 12, 0.2, 0.85));

  // Crisp raised sword: crossguard + pommel + razor-faceted diamond blade pointing up-right!
  fillPoly([[92, 46], [105, 54], [107, 51], [94, 43]], (x, y) => 0.72);
  fillPoly([[99, 46], [102, 49], [119, 25], [119, 23], [116, 23]], (x, y) => {
    const line = (x - 99) * (24 - 47) - (y - 47) * (118 - 99);
    return line > 0 ? 0.96 : 0.48;
  });

  // Outline pass (internal seams stay darker bronze, exterior gets dark outline)
  const statueIdx = [];
  for (let y = 18; y <= 105; y++) for (let x = 42; x <= 125; x++) {
    const i = y * S + x;
    if (statueMask[i]) { base[i] = statueCol[i]; statueIdx.push(i); }
    else if (statueMask[i - 1] || statueMask[i + 1] || statueMask[i - S] || statueMask[i + S]) base[i] = OUT;
  }

  const sLen = statueIdx.length;
  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = 48 + ((t + 14) % N) / N * 160;
    data.set(base);

    for (let k = 0; k < sLen; k++) {
      const i = statueIdx[k];
      const x = i % S, y = (i / S) | 0;
      const dp = x + y * 0.65 - sheenPos;
      if (Math.abs(dp) < 3.8) data[i] = WHITE;
      else if (Math.abs(dp - 7.0) < 2.4) data[i] = BR_HI;
    }

    const gt = (t + 4) % 24;
    if (gt < 12) {
      const r = gt < 4 ? 3 : gt < 8 ? 8 : 5;
      for (let i = -r; i <= r; i++) { plot(118 + i, 24, WHITE); plot(118, 24 + i, WHITE); }
      if (r >= 5) {
        plot(117, 23, BR_HI); plot(119, 23, BR_HI); plot(117, 25, BR_HI); plot(119, 25, BR_HI);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bronze_statue_hi;
},
function(){
const brick_flowerbed_hi = (() => {
  // レンガの花壇 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_BR = makeRamp(["#62281e", "#8f3c2d", "#ba563e", "#dc7a58"], 10);
  const R_SOIL = makeRamp(["#281812", "#422a1f", "#5e3e2d"], 6);
  const R_LEAF = makeRamp(["#185224", "#2e8234", "#56b842", "#92dc56"], 8);
  const OUT = hex("#221212"), MORT = hex("#482c26");
  const RED_D = hex("#a6242a"), RED_M = hex("#ea3a42"), RED_L = hex("#ff8e8e");
  const YEL_D = hex("#cc821a"), YEL_M = hex("#fad43e"), YEL_L = hex("#fff69e");
  const WHT_D = hex("#bcc4d4"), WHT_M = hex("#f4f6fc"), WHT_L = hex("#ffffff");
  const ORG = hex("#ee8026");

  const X0 = 18, X1 = 145, TY0 = 67, TY1 = 106, SY1 = 136;
  function insideBed(x, y) {
    if (x < X0 || x > X1 || y < TY0 || y > SY1) return false;
    return !((x === X0 || x === X1) && (y === TY0 || y === SY1));
  }

  const base = new Uint32Array(S * S);
  for (let y = TY0; y <= SY1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!insideBed(x, y)) continue;
      const i = y * S + x;
      const dit = BAYER[y & 3][x & 3] / 16;
      const edge = !insideBed(x - 1, y) || !insideBed(x + 1, y) || !insideBed(x, y - 1) || !insideBed(x, y + 1);
      if (edge) { base[i] = OUT; continue; }
      const n = snoise(x * 0.18, y * 0.18);
      if (y <= TY1) {
        const isRim = x <= X0 + 8 || x >= X1 - 8 || y <= TY0 + 6 || y >= TY1 - 6;
        if (isRim) {
          const seam = ((x % 19 === 0) && (y <= TY0 + 6 || y >= TY1 - 6)) || ((y % 14 === 0) && (x <= X0 + 8 || x >= X1 - 8));
          const lit = seam ? 0.08 : (y <= TY0 + 3 || y === TY1 - 5) ? 0.85 : 0.56 + (n - 0.5) * 0.28;
          base[i] = seam ? MORT : R_BR[clamp((lit * 9 + (dit - 0.5) * 0.4) | 0, 0, 9)];
        } else {
          const sv = clamp(0.45 + (n - 0.5) * 0.65 + (hash2(x, y) > 0.9 ? -0.35 : 0), 0, 1);
          base[i] = R_SOIL[clamp((sv * 5) | 0, 0, 5)];
        }
      } else {
        const dy = y - TY1;
        const row = (dy / 10) | 0;
        const off = row & 1 ? 10 : 0;
        const seam = (dy % 10 === 0) || ((x + off) % 20 === 0);
        const lit = seam ? 0.08 : (dy <= 2 ? 0.85 : dy > 22 ? 0.25 : 0.54 + (n - 0.5) * 0.28);
        base[i] = seam ? MORT : R_BR[clamp((lit * 9 + (dit - 0.5) * 0.4) | 0, 0, 9)];
      }
    }
  }

  const flowers = [
    [40, 74, RED_D, RED_M, RED_L, YEL_M],
    [60, 82, YEL_D, YEL_M, YEL_L, ORG],
    [80, 72, WHT_D, WHT_M, WHT_L, YEL_M],
    [102, 80, RED_D, RED_M, RED_L, YEL_M],
    [122, 74, YEL_D, YEL_M, YEL_L, ORG],
    [52, 63, WHT_D, WHT_M, WHT_L, YEL_M],
    [92, 61, RED_D, RED_M, RED_L, YEL_M],
    [112, 64, WHT_D, WHT_M, WHT_L, YEL_M]
  ];

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    // 1. Lush green leaf clusters swaying gently rightward
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy] = flowers[i];
      const sw = Math.round(Math.max(0, Math.sin(ph - i * 0.25)) * 2.5);
      for (let dy = -6; dy <= 10; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const d = Math.hypot(dx / 8, dy / 8);
          if (d <= 1.0 && fy + dy + 5 < 98) {
            const lit = clamp(0.62 - dy / 14 - dx / 22, 0, 1);
            plot(fx + sw + dx, fy + dy + 5, d > 0.85 ? R_LEAF[0] : R_LEAF[clamp((lit * 7) | 0, 1, 7)]);
          }
        }
      }
    }

    // 2. Crisp layered 5-petal blooms swaying in breeze
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy, cD, cM, cL, cMid] = flowers[i];
      const sw = Math.round(Math.max(0, Math.sin(ph - i * 0.3)) * 3.8);
      const px = fx + sw, py = fy;
      // Stem
      plot(fx, fy + 9, R_LEAF[0]); plot(px, py + 7, R_LEAF[2]); plot(px, py + 6, R_LEAF[3]);
      // 5 rounded petals
      for (let p = 0; p < 5; p++) {
        const ang = (p / 5) * Math.PI * 2 - Math.PI / 2;
        const ox = Math.round(px + Math.cos(ang) * 4.2);
        const oy = Math.round(py + Math.sin(ang) * 3.8);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) {
            plot(ox + dx, oy + dy, (dx < 0 && dy < 0) ? cL : (dy > 1 || dx > 1) ? cD : cM);
          }
        }
      }
      // Pollen center
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) plot(px + dx, py + dy, cMid);
    }

    // 3. Single red petal drifting upward toward right
    const pt = (t + 12) % N;
    if (pt < 42) {
      const ppx = Math.round(90 + (pt / N) * 44);
      const ppy = Math.round(59 - Math.sin((pt / N) * Math.PI) * 28 + Math.sin(ph * 3) * 3.5);
      plot(ppx - 1, ppy, RED_L); plot(ppx, ppy, RED_M); plot(ppx + 1, ppy, RED_L);
      plot(ppx, ppy + 1, RED_M); plot(ppx + 1, ppy + 1, RED_D);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brick_flowerbed_hi;
},
function(){
const iron_arch_gate_hi = (() => {
  // 鉄のアーチ門 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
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
  function makeRamp(stops, n) {
    const out = new Uint32Array(n), cs = stops.map(hex);
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * (cs.length - 1), j = Math.min(cs.length - 2, f | 0);
      out[i] = mix(cs[j], cs[j + 1], f - j);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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

  const R_IR = makeRamp(["#1a1c26", "#2e3242", "#4a5064", "#707892", "#9da6c0"], 10);
  const R_ST = makeRamp(["#42424e", "#626470", "#848692", "#abadb8", "#ced0da"], 10);
  const OUT = hex("#12121a"), GOLD = hex("#f2ce62"), GOLD_D = hex("#a47e28"), WHITE = hex("#ffffff");
  const cx = 81.5;

  const base = new Uint32Array(S * S);

  // 1. Flanking stone pillars + spherical finials
  for (const [px0, px1] of [[22, 42], [121, 141]]) {
    for (let y = 63; y <= 143; y++) {
      const cap = y <= 71;
      const x0 = cap ? px0 - 3 : px0, x1 = cap ? px1 + 3 : px1;
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || y === 63 || y === 143;
        if (edge) { base[y * S + x] = OUT; continue; }
        const mortar = (y === 71 || y === 92 || y === 114 || y === 134);
        const n = snoise(x * 0.16, y * 0.16);
        const lit = mortar ? 0.14 : clamp(0.56 - (x - (x0 + x1) * 0.5) / 18 + (n - 0.5) * 0.24, 0, 1);
        base[y * S + x] = R_ST[clamp((lit * 9 + (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.35) | 0, 0, 9)];
      }
    }
    const pc = (px0 + px1) >> 1;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2) base[(56 + dy) * S + pc + dx] = d > 5.0 ? OUT : R_ST[clamp(((0.56 - dx / 9 - dy / 8) * 9) | 0, 0, 9)];
    }
  }

  // 2. Ornate wrought-iron arch scrollwork + gilded apex spearhead
  for (let a = 0; a <= 360; a++) {
    const rad = (a * Math.PI) / 360;
    for (const r of [46.0, 50.8, 55.6]) {
      const px = Math.round(cx + Math.cos(rad) * r);
      const py = Math.round(85 - Math.sin(rad) * (r * 0.85));
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        base[(py + dy) * S + px + dx] = r === 50.8 ? (dy <= 0 ? R_IR[7] : R_IR[4]) : OUT;
      }
    }
    // Filigree scrollwork rings inside arch band
    if (a % 28 === 14) {
      const fx = Math.round(cx + Math.cos(rad) * 50.8);
      const fy = Math.round(85 - Math.sin(rad) * (50.8 * 0.85));
      for (let b = 0; b < 24; b++) {
        const ang = (b / 24) * Math.PI * 2;
        const rx = Math.round(fx + Math.cos(ang) * 3.8), ry = Math.round(fy + Math.sin(ang) * 3.8);
        base[ry * S + rx] = R_IR[7];
        base[ry * S + rx + 1] = OUT;
      }
    }
  }
  // Spearhead finial at apex (x=81..82, y=22..38)
  for (let y = 22; y <= 38; y++) {
    const hw = y <= 24 ? 1 : y <= 30 ? 3 : y <= 33 ? 5 : 2;
    for (let dx = -hw; dx <= hw; dx++) {
      const edge = Math.abs(dx) === hw || y === 22;
      base[y * S + 81 + dx] = edge ? OUT : dx < 0 ? R_IR[8] : GOLD;
    }
  }

  function plot(x, y, c) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const gap = Math.round(Math.max(0, Math.sin(ph)) * 5.0);
    data.set(base);

    // Double low wrought-iron gates swaying subtly open & shut
    const doors = [[46, 78 - gap], [85 + gap, 117]];
    for (const [dx0, dx1] of doors) {
      for (let y = 90; y <= 139; y++) {
        const horiz = (y >= 94 && y <= 96) || (y >= 115 && y <= 117) || (y >= 136 && y <= 138);
        for (let x = dx0; x <= dx1; x++) {
          const isBar = Math.abs(x - dx0) <= 1 || Math.abs(x - dx1) <= 1 || ((x - dx0) % 9 <= 1);
          if (horiz) {
            plot(x, y, (y === 94 || y === 115) ? R_IR[7] : y === 138 ? OUT : R_IR[3]);
          } else if (isBar) {
            if (y <= 92) {
              plot(x, y, y === 90 ? OUT : x % 2 === 0 ? GOLD : GOLD_D);
            } else {
              plot(x, y, (x === dx0 || (x - dx0) % 9 === 0) ? R_IR[7] : R_IR[2]);
            }
          }
        }
      }
      // Small scroll motif center of each door
      const mx = (dx0 + dx1) >> 1;
      for (let b = 0; b < 18; b++) {
        const ang = (b / 18) * Math.PI * 2;
        plot(Math.round(mx + Math.cos(ang) * 4.5), Math.round(106 + Math.sin(ang) * 4.5), R_IR[7]);
      }
    }

    // Starburst glint flashing on apex spearhead
    const gt = t % 24;
    if (gt < 10) {
      const r = gt < 3 ? 3 : gt < 7 ? 8 : 5;
      for (let i = -r; i <= r; i++) { plot(81 + i, 22, WHITE); plot(81, 22 + i, WHITE); }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iron_arch_gate_hi;
}
]);
