window.pixelBatch("2701-hi",[
function(){
const espresso_shot_hi = (() => {
  // エスプレッソ　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const P = {
    outD: hex("#221822"), outM: hex("#453d54"), outL: hex("#6c7491"),
    stBorder: hex("#68799c"), stMid: hex("#d2e0f4"), stCore: hex("#fcfdff"),
    espDark: hex("#2e140c"), creamDot: hex("#f7d494"), white: hex("#fffdf6")
  };
  const porcR = makeRamp(["#6d7c9d", "#99aac9", "#c5d1e8", "#e6ecf7", "#fffdf6"], 16);
  const cremaR = makeRamp(["#2f150c", "#582c14", "#8a4c1e", "#be7a32", "#e3a655", "#fbd998"], 16);

  const cx = 72, rimY = 74, botY = 142;
  const rx = 44, ry = 18.5;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Thick rounded demitasse ear handle on right
  const hx = cx + 41, hy = rimY + 31;
  for (let dy = -24; dy <= 26; dy++) {
    for (let dx = -12; dx <= 30; dx++) {
      const dO = (dx / 22.5) ** 2 + (dy / 22.0) ** 2;
      const dI = ((dx - 1.5) / 10.6) ** 2 + (dy / 12.2) ** 2;
      if (dO <= 1.0 && dI >= 1.0 && dx > -9) {
        const nz = (1.0 - Math.abs(Math.sqrt(dO) - 0.72) * 3.0);
        let pv = 0.62 - (dy / 24) * 0.42 - (dx / 30) * 0.25 + nz * 0.14;
        if (dy < -9 && dO < 0.85 && dx > 0 && dx < 16) pv = 0.94;
        if (dI < 1.25 && dy < 4) pv -= 0.22;
        if (dO > 0.90 && dy > 2) pv -= 0.24;
        putB(hx + dx, hy + dy, sampleRamp(porcR, pv, hx + dx, hy + dy, 0.08));
      }
    }
  }

  // Stout porcelain foot ring
  for (let y = botY - 10; y <= botY; y++) {
    const v = (y - (botY - 10)) / 10;
    const hw = 25.0 - v * 2.2;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arc = botY - 2 + 2.6 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > arc) continue;
      let pv = 0.48 - u * 0.34 - v * 0.24;
      if (y > arc - 2) pv -= 0.22;
      if (v < 0.22) pv -= 0.18;
      putB(x, y, sampleRamp(porcR, pv, x, y, 0.07));
    }
  }

  // Rounded thick-walled porcelain belly
  for (let y = rimY; y <= botY - 7; y++) {
    const v = (y - rimY) / (botY - 7 - rimY);
    const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 2.25)), 0.47);
    const hw = 25.0 + (rx - 25.0) * curve;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      let pv = 0.68 - u * 0.42 - v * 0.20;
      if (u > -0.72 && u < -0.44 && v > 0.16 && v < 0.72) {
        const hl = 1 - Math.abs(u + 0.58) / 0.14;
        pv = Math.max(pv, 0.88 + hl * 0.12);
      }
      if (u > 0.60 && u < 0.78 && v > 0.22 && v < 0.68) pv += 0.14;
      if (v > 0.14 && v < 0.22) pv -= 0.08 * (1 - Math.abs(v - 0.18) / 0.04);
      if (v > 0.85) pv -= 0.22 * ((v - 0.85) / 0.15);
      if (u > 0.78) pv -= 0.16;
      const micro = (smoothNoise(x * 0.15, y * 0.15) - 0.5) * 0.03;
      putB(x, y, sampleRamp(porcR, pv + micro, x, y, 0.07));
    }
  }

  // Thick porcelain outer rim ellipse & inner bevel wall
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.69) {
        let pv = 0.90 - (nx > 0.25 ? (nx - 0.25) * 0.40 : 0) - (ny > 0.35 ? 0.16 : 0);
        if (d > 0.92 && ny > 0.1) pv -= 0.26;
        if (d < 0.74 && ny < 0) pv -= 0.18;
        putB(x, y, sampleRamp(porcR, pv, x, y, 0.06));
      } else if (d < 0.69 && d >= 0.57) {
        let pv = ny < 0 ? 0.32 + (nx < -0.2 ? 0.16 : 0) : 0.62 - nx * 0.16;
        putB(x, y, sampleRamp(porcR, pv, x, y, 0.06));
      }
    }
  }

  // Static espresso outline buffer + dynamic buffers
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);
  const sRx = 34.5, sRy = 13.8;

  // Precompute subtle fine tiger-stripe crema noise table
  const cremaTex = new Float32Array(Math.ceil((sRy * 2 + 2)) * Math.ceil((sRx * 2 + 2)));
  const texW = Math.ceil(sRx * 2 + 2);
  const texY0 = Math.round(rimY - sRy);
  const texX0 = Math.round(cx - sRx);
  for (let y = texY0; y <= Math.round(rimY + sRy); y++) {
    for (let x = texX0; x <= Math.round(cx + sRx); x++) {
      const nx = (x - cx) / sRx, ny = (y - rimY) / sRy;
      const n1 = smoothNoise(nx * 5.2 + 2.3, ny * 5.2 - 1.4);
      const n2 = smoothNoise(nx * 11.5 - 3.1, ny * 11.5 + 4.0);
      cremaTex[(y - texY0) * texW + (x - texX0)] = n1 * 0.65 + n2 * 0.35;
    }
  }

  // Tiny crema micro-bubble highlights
  const microDots = [
    [-14, -2], [-9, 4], [11, -3], [16, 2], [-4, -6], [6, 6], [-21, 1], [19, -1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Rich velvety espresso crema with subtle tiger striping & shifting glossy sheen
    const gx0 = -0.28 + Math.sin(p) * 0.22;
    const gy0 = 0.08 + Math.cos(p * 2) * 0.14;
    for (let y = texY0; y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = texX0; x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const tex = cremaTex[(y - texY0) * texW + (x - texX0)];
        const ang = Math.atan2(ny, nx);
        const swirl = Math.sin(r * 10.5 + ang * 2.0 + tex * 2.4 + Math.sin(p) * 0.5);
        let cv = 0.58 + swirl * 0.18 + (tex - 0.5) * 0.24;
        if (r > 0.87) cv = 0.06 + (1 - r) * 1.4;
        else if (r > 0.72) cv = 0.26 + swirl * 0.16 + (tex - 0.5) * 0.16;
        if (ny < -0.62 && r > 0.60) cv -= 0.28;
        if (nx > 0.22 && ny < 0.05) cv -= 0.12;
        const dx = (nx - gx0) / 0.28, dy = (ny - gy0) / 0.25;
        const gd = dx * dx + dy * dy;
        if (gd < 1.0 && r < 0.78) cv = Math.max(cv, 0.78 + (1 - gd) * 0.22);
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(cremaR, cv, x, y, 0.08);
      }
    }
    for (let k = 0; k < microDots.length; k++) {
      const [dx, dy] = microDots[k];
      const mx = Math.round(cx + dx + Math.sin(p + k * 0.9) * 1.2);
      const my = Math.round(rimY + dy);
      workCol[my * S + mx] = P.creamDot;
    }

    // Apply selective chromatic outline around cup
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 118 ? P.outD : y < 66 ? P.outL : P.outM;
        }
      }
    }

    // Graceful curling steam ribbon + secondary delicate puff (opaque RGB + dither taper)
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 44; i++) {
      const s = i / 44;
      const py = rimY - 12 - s * 46;
      if (py < 14) continue;
      const wave = Math.sin(s * Math.PI * 2.5 - prog * Math.PI * 2) * (6.5 + s * 4.5);
      const px = cx - 2 + wave;
      const thick = s < 0.14 ? 2.0 : s > 0.80 ? (1 - s) * 12 : 3.6 - s * 0.8;
      const ri = Math.ceil(thick + 0.5);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > thick) continue;
          const xi = Math.round(px + dx), yi = Math.round(py + dy);
          if (xi < 6 || xi >= S - 6 || yi < 12 || yi >= S - 6) continue;
          const shade = (dx < 0 && dy <= 0) || d < thick * 0.55 ? 2 : 1;
          if (s > 0.78 && bayer[yi & 3][xi & 3] > (1 - s) * 72) continue;
          const idx = yi * S + xi;
          if (steamBuf[idx] < shade) steamBuf[idx] = shade;
        }
      }
    }
    const puffP = ((t + 22) % N) / N;
    if (puffP > 0.08 && puffP < 0.88) {
      const ppy = rimY - 18 - puffP * 32;
      const ppx = cx + 16 + Math.sin(puffP * Math.PI * 2) * 4.5;
      const pr = 3.2 * Math.sin((puffP - 0.08) / 0.80 * Math.PI);
      const pri = Math.ceil(pr);
      for (let dy = -pri; dy <= pri; dy++) {
        for (let dx = -pri; dx <= pri; dx++) {
          if (dx * dx + dy * dy <= pr * pr) {
            const xi = Math.round(ppx + dx), yi = Math.round(ppy + dy);
            if (xi >= 6 && xi < S - 6 && yi >= 12 && yi < S - 6) {
              const idx = yi * S + xi;
              const sh = dx < 0 && dy <= 0 ? 2 : 1;
              if (steamBuf[idx] < sh) steamBuf[idx] = sh;
            }
          }
        }
      }
    }
    for (let y = 10; y < rimY + 2; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        const sv = steamBuf[i];
        if (sv === 2) data[i] = P.stCore;
        else if (sv === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 30) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return espresso_shot_hi;
},
function(){
const latte_art_cup_hi = (() => {
  // ラテアート　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const P = {
    outD: hex("#1e2222"), outM: hex("#3b5248"), outL: hex("#638577"),
    stBorder: hex("#687b9c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff"),
    white: hex("#fffdf6")
  };
  const sageR = makeRamp(["#496b5e", "#6d9686", "#99bfa9", "#c2dfd0", "#e9f7ef"], 16);
  const latteR = makeRamp(["#5d351c", "#83502d", "#aa6d40", "#c78b56", "#dda772"], 14);
  const foamR = makeRamp(["#c7b89c", "#e4dac6", "#f4efe4", "#fffdf7"], 10);

  const cx = 71, rimY = 79, botY = 142;
  const rx = 50, ry = 23.5;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Cozy rounded ear handle on right
  const hx = cx + 47, hy = rimY + 26;
  for (let dy = -20; dy <= 21; dy++) {
    for (let dx = -10; dx <= 26; dx++) {
      const dO = (dx / 19.5) ** 2 + (dy / 19.0) ** 2;
      const dI = ((dx - 1.0) / 9.2) ** 2 + (dy / 10.2) ** 2;
      if (dO <= 1.0 && dI >= 1.0 && dx > -8) {
        let pv = 0.58 - (dy / 20) * 0.36 - (dx / 26) * 0.24;
        if (dy < -7 && dx > 0 && dx < 15 && dO < 0.85) pv = 0.94;
        if (dI < 1.24 && dy < 4) pv -= 0.18;
        if (dO > 0.88 && dy > 2) pv -= 0.22;
        putB(hx + dx, hy + dy, sampleRamp(sageR, pv, hx + dx, hy + dy, 0.08));
      }
    }
  }

  // Low ceramic foot ring
  for (let y = botY - 8; y <= botY; y++) {
    const v = (y - (botY - 8)) / 8;
    const hw = 25.5 - v * 1.4;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arc = botY - 1.5 + 2.2 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > arc) continue;
      let pv = 0.44 - u * 0.30 - v * 0.20;
      if (y > arc - 2) pv -= 0.20;
      putB(x, y, sampleRamp(sageR, pv, x, y, 0.07));
    }
  }

  // Wide rounded sage-green pottery bowl
  for (let y = rimY; y <= botY - 6; y++) {
    const v = (y - rimY) / (botY - 6 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.02)));
    const hw = 25.5 + (rx - 25.5) * curve;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      let pv = 0.64 - u * 0.40 - v * 0.20;
      if (u > -0.70 && u < -0.45 && v > 0.22 && v < 0.70) {
        const hl = 1 - Math.abs(u + 0.575) / 0.125;
        pv = Math.max(pv, 0.86 + hl * 0.14);
      }
      if (Math.abs(v - 0.52) < 0.04) pv += 0.05;
      if (v > 0.82) pv -= 0.24 * ((v - 0.82) / 0.18);
      // Subtle matte pottery glaze variation
      pv += (smoothNoise(x * 0.13, y * 0.13) - 0.5) * 0.06;
      putB(x, y, sampleRamp(sageR, pv, x, y, 0.08));
    }
  }

  // Wide ceramic rim ellipse
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.75) {
        let pv = 0.90 - (nx > 0.25 ? (nx - 0.25) * 0.40 : 0) - (ny > 0.3 ? 0.14 : 0);
        if (d > 0.92 && ny > 0.1) pv -= 0.24;
        if (d < 0.79 && ny < 0) pv -= 0.18;
        putB(x, y, sampleRamp(sageR, pv, x, y, 0.06));
      } else if (d < 0.75 && d >= 0.65) {
        putB(x, y, sampleRamp(sageR, ny < 0 ? 0.34 : 0.60 - nx * 0.15, x, y, 0.06));
      }
    }
  }

  const sRx = 42.5, sRy = 18.6;
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  const steamBuf = new Uint8Array(S * S);

  // Rosetta leaf petal definitions
  const leafPairs = [
    { vy: 0.42, w: 0.30, h: 0.095 },
    { vy: 0.21, w: 0.45, h: 0.105 },
    { vy: -0.02, w: 0.48, h: 0.108 },
    { vy: -0.25, w: 0.40, h: 0.100 },
    { vy: -0.45, w: 0.28, h: 0.088 }
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    const sway = Math.sin(p) * 0.045;
    for (let y = Math.round(rimY - sRy); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const ripple = Math.sin(r * 13.0 - p) * 0.04;
        let lv = 0.56 + (1 - r) * 0.22 - nx * 0.12 + ripple;
        if (r > 0.86 || ny < -0.68) lv -= 0.30;

        // Calculate rosetta foam mask with smooth feathering
        let foam = 0;
        if (r2 < 0.82) {
          const uu = nx - sway * (0.5 - ny);
          // Graceful stem
          const stemW = 0.042 + (ny > 0 ? 0.018 : 0);
          if (ny > -0.60 && ny < 0.66) {
            const sd = Math.abs(uu) / stemW;
            if (sd < 1.25) foam = Math.max(foam, 1 - Math.max(0, sd - 0.55) / 0.70);
          }
          // Heart bud at apex
          const hdx = Math.abs(uu) / 0.18;
          const hdy = (ny + 0.59 - hdx * 0.06) / 0.15;
          const hd = hdx * hdx + hdy * hdy;
          if (hd < 1.15) foam = Math.max(foam, 1 - Math.max(0, hd - 0.65) / 0.50);
          // Layered Rosetta leaves wrapping around center
          for (const lf of leafPairs) {
            const curveY = (ny - lf.vy) + Math.abs(uu) * 0.32 - uu * uu * 0.18;
            const dxL = (uu + lf.w * 0.54) / (lf.w * 0.50);
            const dxR = (uu - lf.w * 0.54) / (lf.w * 0.50);
            const dl = dxL * dxL + (curveY / lf.h) ** 2;
            const dr = dxR * dxR + (curveY / lf.h) ** 2;
            const dm = Math.min(dl, dr);
            if (dm < 1.15) foam = Math.max(foam, 1 - Math.max(0, dm - 0.58) / 0.57);
          }
        }

        const i = y * S + x;
        workOcc[i] = 1;
        if (foam > 0.30) {
          let fv = 0.78 + (foam - 0.30) * 0.30 - ny * 0.10 - Math.abs(nx) * 0.12;
          if (Math.abs(nx - sway * (0.5 - ny)) < 0.026 && ny > -0.45 && ny < 0.58) fv -= 0.36;
          const latCol = sampleRamp(latteR, lv, x, y, 0.07);
          const fmCol = sampleRamp(foamR, fv, x, y, 0.06);
          workCol[i] = foam > 0.62 ? fmCol : lerpColor(latCol, fmCol, (foam - 0.30) / 0.32);
        } else {
          workCol[i] = sampleRamp(latteR, lv, x, y, 0.08);
        }
      }
    }

    // Selective chromatic outline
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 118 ? P.outD : y < 68 ? P.outL : P.outM;
        }
      }
    }

    // Two delicate rising steam wisps gently dissolving upward
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const shift = (t / N + k * 0.5) % 1;
      const py0 = rimY - 14 - shift * 38;
      const px0 = cx + (k === 0 ? -17 : 15);
      for (let i = 0; i <= 26; i++) {
        const s = i / 26;
        const py = py0 - s * 22;
        if (py < 16) continue;
        const px = px0 + Math.sin(s * 3.9 + shift * Math.PI * 2 + k * 2.1) * 6.5;
        const thick = (s < 0.20 || s > 0.78) ? 1.8 : 3.0;
        const ri = Math.ceil(thick);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > thick) continue;
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (xi < 8 || xi >= S - 8 || yi < 14 || yi >= S - 8) continue;
            if ((shift > 0.72 || s > 0.80) && bayer[yi & 3][xi & 3] > 8) continue;
            const sh = (dx < 0 && dy <= 0) || d < thick * 0.5 ? 2 : 1;
            const idx = yi * S + xi;
            if (steamBuf[idx] < sh) steamBuf[idx] = sh;
          }
        }
      }
    }
    for (let y = 12; y < rimY; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        if (steamBuf[i] === 2) data[i] = P.stCore;
        else if (steamBuf[i] === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 34) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return latte_art_cup_hi;
},
function(){
const matcha_latte_hi = (() => {
  // 抹茶ラテ　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const P = {
    outD: hex("#1d2629"), outM: hex("#385660"), outL: hex("#6c97b3"),
    white: hex("#fcfeff"), iceEdge: hex("#6290b0")
  };
  const glassR = makeRamp(["#527494", "#84aacb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const milkR = makeRamp(["#aebad0", "#ced7e6", "#e8edf3", "#f6f8fa", "#fffef7"], 12);
  const matchaR = makeRamp(["#1d5224", "#2e7531", "#4b9c3e", "#76c450", "#a6e074"], 14);
  const iceR = makeRamp(["#8ec4e0", "#c2e4f6", "#e6f6ff", "#ffffff"], 10);

  const cx = 80, topY = 30, botY = 144, liqY = 48, ry = 17.5;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 44.5 + Math.sin(v * Math.PI) * 9.5 - v * 7.0;
  }

  // Static glass shell & base mask
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  const swirlMap = new Float32Array(S * S);
  for (let y = topY; y <= botY; y++) {
    for (let x = 20; x < S - 20; x++) {
      swirlMap[y * S + x] = smoothNoise(x * 0.09, y * 0.09);
    }
  }

  function drawIceCube(ix, iy, sz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const lim = Math.ceil(sz * 1.48);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const px = Math.round(ix + dx), py = Math.round(iy + dy);
        if (px < 4 || px >= S - 4 || py < 4 || py >= S - 4) continue;
        if (py > liqY + 8 && Math.abs(px - cx) > halfW(py) - 4) continue;
        const u = (dx * c + dy * s) / sz;
        const v = (-dx * s + dy * c) / sz;
        const db = Math.hypot(Math.max(Math.abs(u) - 0.62, 0), Math.max(Math.abs(v) - 0.62, 0));
        if (db > 0.38) continue;
        const i = py * S + px;
        let iv = 0.60 - u * 0.28 - v * 0.26;
        if (db > 0.26 && u + v > 0) iv -= 0.28;
        if (u < -0.18 && v < -0.18 && db < 0.28) iv = 0.96;
        const sub = py > liqY + 2 ? 0.60 : 0.88;
        let ic = db > 0.31 ? P.iceEdge : sampleRamp(iceR, iv, px, py, 0.06);
        if (py > liqY && db <= 0.31 && workOcc[i]) {
          workCol[i] = lerpColor(workCol[i], ic, sub);
        } else {
          workCol[i] = ic;
        }
        workOcc[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Back rim glass opening
    const hwTop = halfW(topY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 4); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.16) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, d > 0.82 ? 0.88 : 0.48 - nx * 0.16, x, y, 0.05);
        }
      }
    }

    // 2. Tumbler glass body + creamy white milk + swirling matcha boundary
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 5 + 9.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;

        if (y > botArc - 10.5) {
          let gv = 0.38 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 4) gv -= 0.24;
          else if (u < -0.10 && u > -0.62) gv = 0.90;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
          continue;
        }
        if (Math.abs(u) > 0.90) {
          let gv = u < 0 ? 0.72 : 0.32;
          if (Math.abs(Math.abs(u) - 0.93) < 0.03) gv += 0.20;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.05);
          continue;
        }

        const wave = Math.sin(u * 4.0 + p) * 2.0;
        if (y < liqY + wave * 0.35) {
          workCol[i] = sampleRamp(glassR, 0.56 - u * 0.22 - (y - topY) * 0.004, x, y, 0.05);
          continue;
        }

        const nz = swirlMap[i];
        const splitY = 92.0 + Math.sin(u * 3.8 + p) * 5.8 + Math.cos(u * 6.5 - p) * 2.6 + (nz - 0.5) * 9.0;
        const dyM = (y - splitY) / 14.0;
        const mv = 0.62 - u * 0.32 - (y - 90) * 0.003;
        const gv = 0.58 - u * 0.30 + (y < liqY + 12 ? 0.16 : 0) - (y > splitY - 12 ? 0.10 : 0);
        if (dyM > 0.65) {
          workCol[i] = sampleRamp(milkR, mv, x, y, 0.06);
        } else if (dyM < -0.65) {
          workCol[i] = sampleRamp(matchaR, gv, x, y, 0.07);
        } else {
          const blend = clamp((dyM + 0.65) / 1.30 + (nz - 0.5) * 0.38, 0, 1);
          const mCol = sampleRamp(matchaR, gv, x, y, 0.07);
          const wCol = sampleRamp(milkR, mv, x, y, 0.06);
          workCol[i] = lerpColor(mCol, wCol, blend);
        }
      }
    }

    // 3. Vibrant matcha surface ellipse
    const hwL = halfW(liqY) - 4.5;
    for (let y = Math.round(liqY - 14.5); y <= Math.round(liqY + 14.5); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 14.0;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let gv = 0.68 - nx * 0.24 - ny * 0.16;
        if (d > 0.80) gv -= 0.28;
        if (nx < -0.15 && ny < 0.22 && d < 0.72) gv += 0.16;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(matchaR, gv, x, y, 0.07);
      }
    }

    // 4. Two bobbing crystalline ice cubes nestled in top matcha
    drawIceCube(cx - 17, liqY - 1 + Math.sin(p) * 3.5, 13.8, 0.26 + Math.sin(p) * 0.09);
    drawIceCube(cx + 16, liqY + 2 + Math.cos(p + 0.8) * 3.8, 13.5, -0.24 + Math.cos(p) * 0.09);

    // 5. Crisp front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.80 && (ny >= -0.05 || d >= 0.91)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.2 ? 0.95 : 0.72 - (nx - 0.2) * 0.24, x, y, 0.04);
        }
      }
    }

    // 6. Foreground vertical specular glass gleam streaks
    for (let y = topY + 14; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.71);
      for (let w = 0; w < 4; w++) {
        if (y < 108 || y > 116) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.78 : 0.36);
        }
      }
      const rx = Math.round(cx + hw * 0.79);
      if (y > topY + 20 && y < botY - 22) {
        workCol[y * S + rx] = lerpColor(workCol[y * S + rx], P.white, 0.50);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 116 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return matcha_latte_hi;
},
function(){
const iced_coffee_hi = (() => {
  // アイスコーヒー　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#1e1620"), outM: hex("#3b3446"), outL: hex("#6c90ad"),
    strawD: hex("#23222d"), strawM: hex("#3f3f52"), strawH: hex("#6c6f8c"),
    white: hex("#fcfeff"), iceEdge: hex("#5a82a4")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b9dcf2", "#e4f5ff", "#fcfeff"], 12);
  const coffeeR = makeRamp(["#200e09", "#3d1c10", "#693418", "#9e5422", "#c87430"], 14);
  const iceR = makeRamp(["#86b4d2", "#badcf0", "#e4f5ff", "#ffffff"], 10);

  const cx = 79, topY = 39, botY = 144, liqY = 50, ry = 11.5;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 34.5 - v * 5.8;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const hwTop = halfW(topY);

  // Back rim opening
  for (let y = Math.round(topY - ry); y <= Math.round(topY + 2); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && ny <= 0.12) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, d > 0.80 ? 0.88 : 0.50 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  // Tall clear glass + rich iced coffee backdrop
  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.5 + 5.8 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (y > botArc - 9.5) {
        let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
        if (y > botArc - 4) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
        continue;
      }
      if (Math.abs(u) > 0.88) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.34, x, y, 0.05);
        continue;
      }
      if (y < liqY) {
        baseCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
        continue;
      }
      // Deep roast coffee with glowing backlit amber left edge
      const depth = (y - liqY) / (botY - liqY);
      let cv = 0.42 - u * 0.38 - depth * 0.24;
      if (u < -0.45 && depth < 0.75) cv += 0.26;
      if (u > 0.42) cv -= 0.16;
      baseCol[i] = sampleRamp(coffeeR, cv, x, y, 0.07);
    }
  }

  // Submerged straw tint inside liquid
  for (let y = liqY + 1; y <= botY - 17; y++) {
    const sx = cx + 18 - (y - 16) * 0.24;
    for (let dx = -3; dx <= 3; dx++) {
      const xi = Math.round(sx + dx);
      if (Math.abs(xi - cx) < halfW(y) - 4) {
        const i = y * S + xi;
        baseCol[i] = lerpColor(baseCol[i], dx < 0 ? P.strawM : P.strawD, 0.42);
      }
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawIce(ix, iy, sz, ang, sub) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const lim = Math.ceil(sz * 1.48);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const px = Math.round(ix + dx), py = Math.round(iy + dy);
        if (px < 4 || px >= S - 4 || py < 4 || py >= S - 4) continue;
        if (Math.abs(px - cx) > halfW(py) - 4) continue;
        const u = (dx * c + dy * s) / sz;
        const v = (-dx * s + dy * c) / sz;
        const db = Math.hypot(Math.max(Math.abs(u) - 0.60, 0), Math.max(Math.abs(v) - 0.60, 0));
        if (db > 0.40) continue;
        const i = py * S + px;
        let iv = 0.58 - u * 0.26 - v * 0.28;
        if (db > 0.26 && u + v > 0) iv -= 0.28;
        if (u < -0.15 && v < -0.15 && db < 0.28) iv = 0.96;
        const col = db > 0.32 ? (sub ? coffeeR[10] : P.iceEdge) : sampleRamp(iceR, iv, px, py, 0.06);
        const mix = sub ? (v < -0.1 ? 0.54 : 0.34) : (v < 0 ? 0.86 : 0.62);
        workCol[i] = lerpColor(workCol[i], col, mix);
        workOcc[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Three bobbing ice cubes (2 floating near meniscus, 1 submerged amber)
    drawIce(cx - 11.5, 65 + Math.sin(p) * 2.8, 15.0, 0.25 + Math.sin(p) * 0.09, false);
    drawIce(cx + 8.0, 56 + Math.cos(p + 1.0) * 3.0, 14.5, -0.30 + Math.cos(p) * 0.08, false);
    drawIce(cx - 2.0, 91 + Math.sin(p + 2.2) * 2.5, 14.5, 0.14 - Math.sin(p) * 0.07, true);

    // Liquid top ellipse rim
    const hwL = halfW(liqY) - 4.0;
    for (let y = Math.round(liqY - 8.8); y <= Math.round(liqY + 8.8); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 8.5;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.72) {
          workCol[y * S + x] = sampleRamp(coffeeR, ny < 0 ? 0.18 : 0.86, x, y, 0.05);
        }
      }
    }

    // Crisp upper exposed black straw
    for (let y = 16; y <= liqY + 2; y++) {
      const sx = cx + 18 - (y - 16) * 0.24;
      for (let dx = -3; dx <= 3; dx++) {
        const xi = Math.round(sx + dx);
        const i = y * S + xi;
        workOcc[i] = 1;
        workCol[i] = dx === -1 ? P.strawH : dx < 1 ? P.strawM : P.strawD;
      }
      if (y === 16) {
        for (let dx = -2; dx <= 2; dx++) {
          const i = (y - 1) * S + Math.round(sx + dx);
          workOcc[i] = 1;
          workCol[i] = Math.abs(dx) < 2 ? P.strawD : P.strawM;
        }
      }
    }

    // Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.94 : 0.72, x, y, 0.04);
        }
      }
    }

    // Glossy left glass specular band
    for (let y = topY + 12; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.69);
      for (let w = 0; w < 4; w++) {
        if (y < 104 || y > 110) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.80 : 0.40);
        }
      }
    }

    // Crisp sliding water droplet + subtle moisture trail on right front glass
    const dp = ((t + 16) % N) / N;
    const dY = 56 + dp * 72;
    const dX = cx + halfW(dY) * 0.50;
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const r = Math.hypot(dx / 2.9, (dy - 0.5) / 3.9);
        if (r > 1.0) continue;
        const xi = Math.round(dX + dx), yi = Math.round(dY + dy);
        const i = yi * S + xi;
        if (dx < 0 && dy < 1) workCol[i] = P.white;
        else if (r > 0.72 && dy > 0) workCol[i] = glassR[2];
        else workCol[i] = lerpColor(workCol[i], glassR[9], 0.68);
      }
    }
    if (dp > 0.08) workCol[Math.round(dY - 8) * S + Math.round(dX)] = glassR[9];
    if (dp > 0.16) workCol[Math.round(dY - 15) * S + Math.round(dX)] = glassR[6];

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 112 ? P.outD : y < 48 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_coffee_hi;
},
function(){
const cold_brew_bottle_hi = (() => {
  // コールドブリュー　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#1d1620"), outM: hex("#3e384b"), outL: hex("#6c90ad"),
    white: hex("#fcfeff"), amberGlow: hex("#f0ab52")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const capR = makeRamp(["#1f1f29", "#373949", "#55586d", "#7a7f99"], 8);
  const brewR = makeRamp(["#220e09", "#421e10", "#763816", "#b66425", "#e29a44", "#f8c978"], 16);

  const cx = 80, liqBase = 68;
  function bottleHW(y) {
    if (y < 32) return 13.5;
    if (y < 51) return 12.8 + (y - 32) * 0.16;
    if (y < 82) {
      const t = (y - 51) / 31;
      return 15.8 + (1 - Math.pow(1 - t, 2.2)) * 25.5;
    }
    if (y <= 136) {
      const t = (y - 82) / 54;
      return 41.3 + Math.sin(t * Math.PI) * 3.2 - t * 1.8;
    }
    return Math.max(0, 39.5 - (y - 136) * 4.5);
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Bottle glass body & amber-to-espresso cold brew coffee
    for (let y = 32; y <= 144; y++) {
      const hw = bottleHW(y);
      if (hw < 1) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 139.0 + 6.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.92));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;

        if (y > botArc - 9.2) {
          let gv = 0.36 + (1 - Math.abs(u)) * 0.34;
          if (y > botArc - 3.8) gv -= 0.24;
          else if (u < -0.10 && u > -0.58) gv = 0.92;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
          if (u > -0.52 && u < -0.16 && y > botArc - 7.8 && y < botArc - 4.8) {
            workCol[i] = lerpColor(workCol[i], P.amberGlow, 0.38);
          }
          continue;
        }
        if (Math.abs(u) > 0.89) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.72 : 0.32, x, y, 0.05);
          continue;
        }
        const wave = Math.sin(u * 4.4 + p) * 2.2;
        if (y < liqBase + wave) {
          let gv = 0.62 - u * 0.26;
          if (y < 51 && Math.abs(u) > 0.65) gv -= 0.24;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.05);
          continue;
        }
        const depth = clamp((y - (liqBase + wave)) / (botArc - 9.2 - liqBase), 0, 1);
        let cv = 0.88 - depth * 0.80 - Math.abs(u) * 0.16 - u * 0.10;
        if (y < liqBase + wave + 3.5) cv = Math.max(cv, 0.92 - u * 0.10);
        if (depth > 0.75 && u < -0.35) cv += 0.12;
        workCol[i] = sampleRamp(brewR, cv, x, y, 0.08);
      }
    }

    // 2. Rolled glass neck lip under stopper
    for (let y = 32; y <= 38; y++) {
      const hw = 16.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(glassR, y === 38 ? 0.28 : 0.74 - u * 0.28, x, y, 0.05);
      }
    }

    // 3. Sleek black stopper cap
    for (let y = 16; y <= 32; y++) {
      const hw = y <= 18 ? 12.6 + (y - 16) * 1.1 : 14.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const i = y * S + x;
        workOcc[i] = 1;
        let cv = 0.45 - u * 0.30;
        if (u > -0.66 && u < -0.22) cv = 0.88;
        if (y === 16) cv = Math.max(cv, 0.70);
        if (y >= 30) cv -= 0.22;
        workCol[i] = sampleRamp(capR, cv, x, y, 0.06);
      }
    }

    // 4. Sliding smooth specular highlight gliding across curved glass shoulder & body
    const sweep = Math.sin(p) * 0.13;
    for (let y = 52; y <= 128; y++) {
      const hw = bottleHW(y);
      const lx = Math.round(cx - hw * (0.62 + sweep * (y < 94 ? 1.1 : 0.35)));
      for (let w = 0; w < 4; w++) {
        if (y < 104 || y > 110) {
          const i = y * S + lx + w;
          const a = w === 1 || w === 2 ? (y < 90 ? 0.86 : 0.74) : 0.38;
          workCol[i] = lerpColor(workCol[i], P.white, a);
        }
      }
      if (y > 68 && y < 120) {
        const rx = Math.round(cx + hw * 0.78);
        workCol[y * S + rx] = lerpColor(workCol[y * S + rx], P.white, 0.46);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 116 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cold_brew_bottle_hi;
},
function(){
const cafe_mocha_hi = (() => {
  // カフェモカ　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const P = {
    outD: hex("#22161c"), outM: hex("#4c3c4c"), outL: hex("#7c8ea8"),
    cocoa0: hex("#5a301c"), cocoa1: hex("#854a2a"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff"),
    white: hex("#fcfeff")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b9dcf2", "#e4f5ff", "#fcfeff"], 12);
  const mochaR = makeRamp(["#2e160e", "#562a19", "#844a2a", "#b88962", "#e6d0b4"], 16);
  const whipR = makeRamp(["#9eabc2", "#c8d2e4", "#eaedf3", "#fcfbf7", "#ffffff"], 12);

  const cx = 71, topY = 66, botY = 143, ry = 11.8;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 39.5 - v * 6.5;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Clear heat-resistant glass handle on right
  const hx = cx + 38, hy = 100;
  for (let dy = -21; dy <= 22; dy++) {
    for (let dx = -10; dx <= 25; dx++) {
      const dO = (dx / 18.8) ** 2 + (dy / 20.0) ** 2;
      const dI = ((dx - 1.2) / 9.4) ** 2 + (dy / 11.4) ** 2;
      if (dO <= 1.0 && dI >= 1.0 && dx > -7) {
        let gv = 0.62 - (dy / 22) * 0.34 - (dx / 25) * 0.22;
        if (dy < -9 && dO < 0.85 && dx > 0) gv = 0.94;
        if (dI < 1.25 && dy < 4) gv -= 0.22;
        if (dO > 0.90 && dy > 2) gv -= 0.22;
        putB(hx + dx, hy + dy, sampleRamp(glassR, gv, hx + dx, hy + dy, 0.06));
      }
    }
  }

  // Glass mug body with layered chocolate, espresso & milk
  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.5 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      if (y > botArc - 9.0) {
        let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
        if (y > botArc - 3.8) gv -= 0.22;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        putB(x, y, sampleRamp(glassR, gv, x, y, 0.06));
        continue;
      }
      if (Math.abs(u) > 0.88) {
        putB(x, y, sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05));
        continue;
      }
      const wave = Math.sin(u * 4.5) * 3.2;
      const v = clamp(((y + wave) - topY) / (botArc - 9.0 - topY), 0, 1);
      // Rich chocolate bottom -> espresso -> creamy milk band -> mocha foam top
      let mv = 0.85;
      if (v > 0.70) mv = 0.08 + (1 - v) * 0.45;
      else if (v > 0.44) mv = 0.24 + (0.70 - v) * 1.1;
      else if (v > 0.20) mv = 0.88 - Math.abs(v - 0.30) * 0.8;
      else mv = 0.56 + (0.20 - v) * 0.9;
      mv += -u * 0.16;
      putB(x, y, sampleRamp(mochaR, mv, x, y, 0.07));
    }
  }

  // Front glass rim lip
  const hwTop = halfW(topY);
  for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.76 && (ny >= -0.05 || d >= 0.89)) {
        putB(x, y, sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.70, x, y, 0.05));
      }
    }
  }

  // Plump swirled whipped cream mound rising high above rim
  const tiers = [
    { y: 65, rx: 35.5, ry: 12.0 },
    { y: 55, rx: 28.5, ry: 10.6 },
    { y: 45.5, rx: 20.8, ry: 9.4 },
    { y: 37, rx: 12.8, ry: 7.4 }
  ];
  for (const tr of tiers) {
    for (let y = Math.round(tr.y - tr.ry); y <= Math.round(tr.y + tr.ry); y++) {
      for (let x = Math.round(cx - tr.rx); x <= Math.round(cx + tr.rx); x++) {
        const nx = (x - cx) / tr.rx, ny = (y - tr.y) / tr.ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const flute = Math.sin(nx * 10.5 + ny * 2.5);
        let wv = 0.72 - nx * 0.28 - ny * 0.24 + flute * 0.14;
        if (ny > 0.55) wv -= 0.22;
        if (nx < -0.22 && ny < 0.10 && flute > -0.2) wv = Math.max(wv, 0.94);
        putB(x, y, sampleRamp(whipR, wv, x, y, 0.07));
      }
    }
  }
  // Curved peak swirl tip
  for (let i = 0; i <= 14; i++) {
    const s = i / 14;
    const px = cx + s * 6.5;
    const py = 32 - s * 7.5;
    const r = Math.max(1.2, 5.2 * (1 - s * 0.78));
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= r * r) {
          putB(Math.round(px + dx), Math.round(py + dy), sampleRamp(whipR, 0.82 - dx * 0.07 - dy * 0.06, Math.round(px + dx), Math.round(py + dy), 0.04));
        }
      }
    }
  }

  // Cocoa powder dusting specks over whipped cream
  for (let i = 0; i < 36; i++) {
    const dx = Math.round((hash2(i, 11) - 0.5) * 48);
    const dy = Math.round(hash2(i, 23) * 34);
    const px = cx + dx, py = 32 + dy;
    const maxW = 9 + dy * 0.72;
    if (Math.abs(dx) < maxW && baseOcc[py * S + px]) {
      baseCol[py * S + px] = lerpColor(baseCol[py * S + px], hash2(i, 37) > 0.45 ? P.cocoa0 : P.cocoa1, 0.72);
    }
  }

  // Glossy left glass specular band
  for (let y = topY + 12; y <= botY - 16; y++) {
    const hw = halfW(y);
    const lx = Math.round(cx - hw * 0.68);
    for (let w = 0; w < 4; w++) {
      if (y < 106 || y > 113) {
        const i = y * S + lx + w;
        baseCol[i] = lerpColor(baseCol[i], P.white, w === 1 || w === 2 ? 0.78 : 0.36);
      }
    }
  }

  // Precompute selective outline around static mug + cream
  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 116 ? P.outD : y < 60 ? P.outL : P.outM;
      }
    }
  }

  const steamBuf = new Uint8Array(S * S);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    data.set(staticOut);

    // Moving glossy sheen spot gently gliding across whipped cream peak
    const gx = Math.round(cx - 5 + Math.sin(p) * 8.0);
    const gy = Math.round(44 + Math.cos(p * 2) * 2.2);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx / 9 + dy * dy / 4 <= 1.0 && baseOcc[(gy + dy) * S + gx + dx]) {
          data[(gy + dy) * S + gx + dx] = P.white;
        }
      }
    }

    // Thin curling steam ribbon rising from left rim beside cream
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const py = 54 - s * 38;
      if (py < 14) continue;
      const px = cx - 32 + Math.sin(s * 5.0 - prog * Math.PI * 2) * 5.0;
      const thick = s < 0.16 || s > 0.80 ? 1.5 : 2.6;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= thick * thick) {
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (xi >= 6 && xi < S - 6 && yi >= 12 && yi < 60) {
              if (s > 0.78 && bayer[yi & 3][xi & 3] > (1 - s) * 70) continue;
              const sh = dx < 0 && dy <= 0 ? 2 : 1;
              if (steamBuf[yi * S + xi] < sh) steamBuf[yi * S + xi] = sh;
            }
          }
        }
      }
    }
    for (let y = 10; y < 60; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        if (steamBuf[i] === 2) data[i] = P.stCore;
        else if (steamBuf[i] === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 28) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cafe_mocha_hi;
},
function(){
const iced_chai_latte_hi = (() => {
  // アイスチャイ　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const P = {
    outD: hex("#22181c"), outM: hex("#4d3c44"), outL: hex("#7292ac"),
    spice0: hex("#592d18"), spice1: hex("#7f4324"),
    white: hex("#fcfeff"), iceEdge: hex("#7ea4bc")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e4f5ff", "#fcfeff"], 12);
  const chaiR = makeRamp(["#7a4c28", "#a87042", "#cd9862", "#e5ba86", "#f5d8ad"], 14);
  const cinR = makeRamp(["#4f2010", "#7c371a", "#a95228", "#d0763d"], 10);
  const iceR = makeRamp(["#a6cbe0", "#d0eaf7", "#eef8ff", "#ffffff"], 10);

  const cx = 75, topY = 44, botY = 143, liqY = 58, ry = 13.5;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 40.5 - v * 6.2;
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawIce(ix, iy, sz, ang, sub) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const lim = Math.ceil(sz * 1.48);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const px = Math.round(ix + dx), py = Math.round(iy + dy);
        if (px < 4 || px >= S - 4 || py < 4 || py >= S - 4) continue;
        if (Math.abs(px - cx) > halfW(py) - 4) continue;
        const u = (dx * c + dy * s) / sz;
        const v = (-dx * s + dy * c) / sz;
        const db = Math.hypot(Math.max(Math.abs(u) - 0.60, 0), Math.max(Math.abs(v) - 0.60, 0));
        if (db > 0.40) continue;
        const i = py * S + px;
        let iv = 0.60 - u * 0.28 - v * 0.26;
        if (db > 0.26 && u + v > 0) iv -= 0.26;
        if (u < -0.15 && v < -0.15 && db < 0.28) iv = 0.96;
        const col = db > 0.32 ? (sub ? chaiR[6] : P.iceEdge) : sampleRamp(iceR, iv, px, py, 0.06);
        workCol[i] = lerpColor(workCol[i], col, sub ? 0.44 : 0.78);
        workOcc[i] = 1;
      }
    }
  }

  function drawCinnamon(tilt, maxS, subOnly) {
    const steps = 82;
    for (let s = 0; s <= maxS; s++) {
      const px = 110 - s * (0.39 + tilt);
      const py = 18 + s * 0.92;
      const inDrink = py > liqY + 2;
      if (subOnly && !inDrink) continue;
      if (!subOnly && inDrink) break;
      for (let w = -5; w <= 5; w++) {
        const xi = Math.round(px + w), yi = Math.round(py);
        if (xi < 4 || xi >= S - 4 || yi < 4 || yi >= S - 4) continue;
        if (inDrink && Math.abs(xi - cx) > halfW(yi) - 4) continue;
        const i = yi * S + xi;
        const bark = (smoothNoise(s * 0.32, w * 0.9) - 0.5) * 0.22;
        let cv = 0.62 - (w / 5) * 0.42 + bark;
        if (w === -5 || w === 5) cv -= 0.22;
        if (Math.abs(w - 1) < 1.2) cv -= 0.14; // curled bark seam
        const col = sampleRamp(cinR, cv, xi, yi, 0.06);
        if (inDrink) workCol[i] = lerpColor(workCol[i], col, 0.50);
        else { workCol[i] = col; workOcc[i] = 1; }
      }
    }
    if (!subOnly) {
      // Top spiral cross-section end of rolled cinnamon quill
      const tx = 110, ty = 18;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const r = Math.hypot(dx / 5.2, dy / 3.8);
          if (r > 1.0) continue;
          const xi = Math.round(tx + dx), yi = Math.round(ty + dy);
          const sp = Math.sin(r * 10 + Math.atan2(dy, dx));
          workOcc[yi * S + xi] = 1;
          workCol[yi * S + xi] = sampleRamp(cinR, sp > 0.1 ? 0.85 : 0.16, xi, yi, 0.04);
        }
      }
    }
  }

  const specks = [
    [-19, -2], [-8, 4], [5, -4], [13, 2], [-13, 5], [0, 0], [18, -2], [-3, -6], [9, 5], [-16, -4], [2, 6], [21, 1]
  ];

  const baseSwirl = new Float32Array(S * S);
  for (let y = liqY; y <= botY; y++) {
    for (let x = 20; x < S - 20; x++) {
      baseSwirl[y * S + x] = smoothNoise(x * 0.08, y * 0.09);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 0.025;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Back rim opening
    const hwTop = halfW(topY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 3); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.14) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, d > 0.82 ? 0.88 : 0.50 - nx * 0.16, x, y, 0.05);
        }
      }
    }

    // 2. Glass tumbler & warm spiced cinnamon chai
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.5 + 6.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 9.0) {
          let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 3.8) gv -= 0.22;
          else if (u < -0.10 && u > -0.58) gv = 0.90;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
          continue;
        }
        if (Math.abs(u) > 0.88) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        if (y < liqY) {
          workCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
          continue;
        }
        const depth = (y - liqY) / (botArc - 9.0 - liqY);
        const swirl = (baseSwirl[i] - 0.5) * 0.22;
        let cv = 0.58 - u * 0.32 - depth * 0.24 + swirl;
        if (depth < 0.14) cv += 0.18;
        workCol[i] = sampleRamp(chaiR, cv, x, y, 0.07);
      }
    }

    // 3. Submerged cinnamon stick tint
    drawCinnamon(tilt, 76, true);

    // 4. Bobbing ice cubes
    drawIce(cx - 12.5, 68 + Math.sin(p) * 3.2, 16.0, 0.20 + Math.sin(p) * 0.08, false);
    drawIce(cx + 6.5, 89 + Math.cos(p + 0.9) * 3.0, 15.5, -0.26 + Math.cos(p) * 0.07, true);

    // 5. Chai liquid surface ellipse & drifting spice powder specks
    const hwL = halfW(liqY) - 4.0;
    for (let y = Math.round(liqY - 10.6); y <= Math.round(liqY + 10.6); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 10.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let cv = 0.72 - nx * 0.24 - ny * 0.14;
        if (d > 0.82) cv -= 0.30;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(chaiR, cv, x, y, 0.07);
      }
    }
    for (let i = 0; i < specks.length; i++) {
      const [sx, sy] = specks[i];
      const xi = Math.round(cx + sx + Math.sin(p + i * 1.1) * 1.8);
      const yi = Math.round(liqY + sy + Math.cos(p + i * 0.8) * 0.9);
      if (yi >= 0 && yi < S && xi >= 0 && xi < S) {
        workCol[yi * S + xi] = i % 2 === 0 ? P.spice0 : P.spice1;
        if (i % 3 === 0) workCol[yi * S + xi + 1] = P.spice1;
      }
    }

    // 6. Upper exposed cinnamon stick rising above rim
    drawCinnamon(tilt, 46, false);

    // 7. Crisp front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // 8. Left glass specular gleam streak
    for (let y = topY + 12; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.69);
      for (let w = 0; w < 4; w++) {
        if (y < 104 || y > 110) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.80 : 0.40);
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 112 ? P.outD : y < 48 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return iced_chai_latte_hi;
},
function(){
const hot_cocoa_mug_hi = (() => {
  // ホットココア　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#221216"), outM: hex("#4d2522"), outL: hex("#85473a"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff")
  };
  const mugR = makeRamp(["#561f1b", "#833428", "#b2523c", "#d67b5b", "#f4b391"], 16);
  const cocoaR = makeRamp(["#2e160e", "#522a19", "#7d4628", "#a86a42", "#cc8f62"], 14);

  const cx = 71, rimY = 74, botY = 143;
  const rx = 46.5, ry = 19.2;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Cozy chunky mug ear handle on right
  const hx = cx + 45, hy = rimY + 34;
  for (let dy = -25; dy <= 25; dy++) {
    for (let dx = -10; dx <= 28; dx++) {
      const dO = (dx / 21.0) ** 2 + (dy / 23.2) ** 2;
      const dI = ((dx - 1.2) / 10.0) ** 2 + (dy / 12.2) ** 2;
      if (dO <= 1.0 && dI >= 1.0 && dx > -8) {
        let mv = 0.56 - (dy / 25) * 0.36 - (dx / 28) * 0.24;
        if (dy < -11 && dO < 0.85 && dx > 0) mv = 0.92;
        if (dI < 1.24 && dy < 4) mv -= 0.20;
        if (dO > 0.90 && dy > 3) mv -= 0.22;
        putB(hx + dx, hy + dy, sampleRamp(mugR, mv, hx + dx, hy + dy, 0.08));
      }
    }
  }

  // Rounded reddish-brown glazed mug belly
  for (let y = rimY; y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const belly = Math.sin(Math.pow(v, 0.85) * Math.PI) * 5.0;
    const taper = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.35);
    const hw = (rx + belly) * (0.72 + 0.28 * taper);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4 + 6.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      let mv = 0.62 - u * 0.42 - v * 0.18;
      if (u > -0.70 && u < -0.45 && v > 0.18 && v < 0.72) {
        const hl = 1 - Math.abs(u + 0.575) / 0.125;
        mv = Math.max(mv, 0.86 + hl * 0.14);
      }
      if (v > 0.13 && v < 0.19) mv -= 0.12;
      if (y > botArc - 5.5) mv -= 0.24;
      putB(x, y, sampleRamp(mugR, mv, x, y, 0.08));
    }
  }

  // Thick glazed rim ellipse
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.73) {
        let mv = 0.90 - (nx > 0.25 ? (nx - 0.25) * 0.44 : 0) - (ny > 0.3 ? 0.18 : 0);
        if (d > 0.92 && ny > 0.1) mv -= 0.24;
        if (d < 0.78 && ny < 0) mv -= 0.20;
        putB(x, y, sampleRamp(mugR, mv, x, y, 0.06));
      } else if (d < 0.73 && d >= 0.61) {
        putB(x, y, sampleRamp(mugR, ny < 0 ? 0.28 : 0.56 - nx * 0.16, x, y, 0.06));
      }
    }
  }

  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 116 ? P.outD : y < 64 ? P.outL : P.outM;
      }
    }
  }

  const sRx = 38.5, sRy = 15.0;
  const steamBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const waveR = (t / N) * 0.85;
    data.set(staticOut);

    // Glossy rich cocoa surface with gentle expanding concentric ripples
    for (let y = Math.round(rimY - sRy); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let cv = 0.44 - nx * 0.18 - ny * 0.10;
        if (r > 0.85 || ny < -0.58) cv -= 0.26;
        const d1 = Math.abs(r - waveR);
        const d2 = Math.abs(r - ((waveR + 0.425) % 0.85));
        if (d1 < 0.065 && r < 0.78) cv += 0.36 * (1 - d1 / 0.065);
        if (d2 < 0.055 && r < 0.68) cv += 0.26 * (1 - d2 / 0.055);
        const gx = (nx + 0.36) / 0.24, gy = (ny - 0.18) / 0.22;
        if (gx * gx + gy * gy < 1.0) cv = Math.max(cv, 0.86);
        data[y * S + x] = sampleRamp(cocoaR, cv, x, y, 0.07);
      }
    }

    // Two sweet curling steam ribbons rising gently
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.5) % 1;
      const base = rimY - 12 - k * 4;
      const bx = cx + (k === 0 ? -17 : 16);
      for (let i = 0; i <= 34; i++) {
        const s = i / 34;
        const py = base - s * 46;
        if (py < 14) continue;
        const px = bx + Math.sin(s * 4.6 - phase * Math.PI * 2 + k) * 6.0;
        const thick = (s < 0.16 || s > 0.82) ? 1.8 : 3.0;
        const ri = Math.ceil(thick);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= thick * thick) {
              const xi = Math.round(px + dx), yi = Math.round(py + dy);
              if (xi >= 6 && xi < S - 6 && yi >= 12 && yi < rimY - 4) {
                if (s > 0.78 && bayer[yi & 3][xi & 3] > (1 - s) * 72) continue;
                const sh = dx < 0 && dy <= 0 ? 2 : 1;
                if (steamBuf[yi * S + xi] < sh) steamBuf[yi * S + xi] = sh;
              }
            }
          }
        }
      }
    }
    for (let y = 10; y < rimY; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        if (steamBuf[i] === 2) data[i] = P.stCore;
        else if (steamBuf[i] === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 30) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_cocoa_mug_hi;
},
function(){
const marshmallow_cocoa_hi = (() => {
  // マシュマロココア　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#261a1a"), outM: hex("#57483e"), outL: hex("#8a7e6e"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff"),
    mEdge: hex("#4d3834")
  };
  const creamR = makeRamp(["#86786a", "#b4a58f", "#dacba8", "#f3e6ca", "#fff9e8"], 16);
  const cocoaR = makeRamp(["#2c150d", "#502918", "#7d4628", "#aa6b40"], 12);
  const mallowR = makeRamp(["#a6b3c9", "#d4dce9", "#eef1f6", "#fffef8"], 10);

  const cx = 71, rimY = 76, botY = 143;
  const rx = 46.5, ry = 19.2;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Handle on right
  const hx = cx + 45, hy = rimY + 32;
  for (let dy = -24; dy <= 24; dy++) {
    for (let dx = -10; dx <= 28; dx++) {
      const dO = (dx / 20.5) ** 2 + (dy / 22.0) ** 2;
      const dI = ((dx - 1.2) / 9.8) ** 2 + (dy / 11.8) ** 2;
      if (dO <= 1.0 && dI >= 1.0 && dx > -8) {
        let mv = 0.58 - (dy / 24) * 0.36 - (dx / 28) * 0.24;
        if (dy < -10 && dO < 0.85 && dx > 0) mv = 0.94;
        if (dI < 1.24 && dy < 4) mv -= 0.18;
        if (dO > 0.90 && dy > 2) mv -= 0.22;
        putB(hx + dx, hy + dy, sampleRamp(creamR, mv, hx + dx, hy + dy, 0.08));
      }
    }
  }

  // Cream mug belly with subtle warm tan band
  for (let y = rimY; y <= botY; y++) {
    const v = (y - rimY) / (botY - rimY);
    const belly = Math.sin(Math.pow(v, 0.85) * Math.PI) * 3.8;
    const taper = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.35);
    const hw = (rx + belly) * (0.74 + 0.26 * taper);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4 + 6.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      let mv = 0.64 - u * 0.42 - v * 0.16;
      if (u > -0.70 && u < -0.45 && v > 0.18 && v < 0.72) {
        const hl = 1 - Math.abs(u + 0.575) / 0.125;
        mv = Math.max(mv, 0.88 + hl * 0.12);
      }
      if (v > 0.70 && v < 0.80) mv -= 0.28;
      if (y > botArc - 5.5) mv -= 0.24;
      putB(x, y, sampleRamp(creamR, mv, x, y, 0.08));
    }
  }

  // Rim ellipse
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.74) {
        let mv = 0.90 - (nx > 0.25 ? (nx - 0.25) * 0.44 : 0) - (ny > 0.3 ? 0.18 : 0);
        if (d > 0.92 && ny > 0.1) mv -= 0.24;
        if (d < 0.79 && ny < 0) mv -= 0.18;
        putB(x, y, sampleRamp(creamR, mv, x, y, 0.06));
      } else if (d < 0.74 && d >= 0.62) {
        putB(x, y, sampleRamp(creamR, ny < 0 ? 0.30 : 0.60 - nx * 0.16, x, y, 0.06));
      }
    }
  }

  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 116 ? P.outD : y < 66 ? P.outL : P.outM;
      }
    }
  }

  function drawMarshmallow(mx, my) {
    // Plump cylindrical pillow marshmallow sitting in warm cocoa
    const rxM = 11.2, ryM = 7.2;
    // Soft meniscus ring around base
    for (let dx = -12; dx <= 12; dx++) {
      const xi = Math.round(mx + dx);
      const yi = Math.round(my + 5.6);
      if (xi > 0 && xi < S && yi > 0 && yi < S) data[yi * S + xi] = cocoaR[10];
    }
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = (dx / rxM) ** 2 + (dy / ryM) ** 2;
        if (d > 1.18) continue;
        const xi = Math.round(mx + dx), yi = Math.round(my + dy);
        if (d > 0.94) {
          data[yi * S + xi] = P.mEdge;
          continue;
        }
        let mv = 0.86 - (dx / rxM) * 0.22 - (dy / ryM) * 0.30;
        // Soft curved crease between flat cylindrical top & rounded side
        if (Math.abs(dy - (1.2 - Math.abs(dx) * 0.08)) < 1.1 && Math.abs(dx) < 8.5) mv -= 0.16;
        if (dy > 2.5) mv -= 0.24;
        data[yi * S + xi] = sampleRamp(mallowR, mv, xi, yi, 0.06);
      }
    }
  }

  const sRx = 38.8, sRy = 15.2;
  const steamBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    data.set(staticOut);

    // Rich dark cocoa surface
    for (let y = Math.round(rimY - sRy); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let cv = 0.50 - nx * 0.20 - ny * 0.10;
        if (r2 > 0.72 || ny < -0.58) cv -= 0.28;
        data[y * S + x] = sampleRamp(cocoaR, cv, x, y, 0.07);
      }
    }

    // Three plump white marshmallows bobbing sequentially
    drawMarshmallow(cx - 16.5, rimY - 4.5 + Math.sin(p) * 3.0);
    drawMarshmallow(cx + 15.0, rimY - 3.0 + Math.sin(p + 2.1) * 3.0);
    drawMarshmallow(cx + 0.0, rimY + 4.0 + Math.sin(p + 4.2) * 3.0);

    // Delicate curling steam rising between marshmallows
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 36; i++) {
      const s = i / 36;
      const py = rimY - 18 - s * 42;
      if (py < 14) continue;
      const px = cx - 4 + Math.sin(s * 5.0 - prog * Math.PI * 2) * 5.5;
      const thick = s < 0.16 || s > 0.80 ? 1.8 : 2.8;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= thick * thick) {
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (xi >= 6 && xi < S - 6 && yi >= 12 && yi < rimY - 8) {
              if (s > 0.78 && bayer[yi & 3][xi & 3] > (1 - s) * 72) continue;
              const sh = dx < 0 && dy <= 0 ? 2 : 1;
              if (steamBuf[yi * S + xi] < sh) steamBuf[yi * S + xi] = sh;
            }
          }
        }
      }
    }
    for (let y = 10; y < rimY - 4; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        if (steamBuf[i] === 2) data[i] = P.stCore;
        else if (steamBuf[i] === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 30) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marshmallow_cocoa_hi;
},
function(){
const genmaicha_cup_hi = (() => {
  // 玄米茶　12fps・48コマ
  const S = 160;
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
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const P = {
    outD: hex("#241a18"), outM: hex("#523a2c"), outL: hex("#85664b"),
    speck: hex("#5a3e29"), pop0: hex("#c48f48"), pop1: hex("#e8d39f"), pop2: hex("#fff8e0"),
    grain0: hex("#6e3a16"), grain1: hex("#b5712c"), grain2: hex("#e0a650"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff")
  };
  const clayR = makeRamp(["#62422e", "#8f6546", "#ba8d64", "#d9b289", "#f0d4b0"], 16);
  const teaR = makeRamp(["#686c22", "#979930", "#c3c34a", "#dfdf74", "#f2f0a8"], 14);

  const cx = 80, rimY = 71, botY = 144;
  const rx = 44.5, ry = 18.2;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Unglazed stoneware foot ring (koudai)
  for (let y = botY - 10; y <= botY; y++) {
    const v = (y - (botY - 10)) / 10;
    const hw = 29.5 - v * 2.0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arc = botY - 2 + 2.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > arc) continue;
      putB(x, y, sampleRamp(clayR, 0.24 - u * 0.16 - (y > arc - 2 ? 0.14 : 0), x, y, 0.08));
    }
  }

  // Handleless rustic hand-thrown ribbed pottery yunomi body
  for (let y = rimY; y <= botY - 7; y++) {
    const v = (y - rimY) / (botY - 7 - rimY);
    const rib = Math.sin(v * Math.PI * 9.0);
    const hw = 44.5 - v * 9.0 + rib * 0.7;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      let cv = 0.62 - u * 0.36 + rib * 0.032 - v * 0.10;
      if (u > -0.68 && u < -0.46 && v > 0.16 && v < 0.68) {
        cv = Math.max(cv, 0.86 + (1 - Math.abs(u + 0.57) / 0.11) * 0.10);
      }
      if (v > 0.88) cv -= 0.18;
      let col = sampleRamp(clayR, cv, x, y, 0.06);
      if (hash2(x, y) > 0.976 && Math.abs(u) < 0.82) col = P.speck;
      putB(x, y, col);
    }
  }

  // Hand-thrown ceramic rim ellipse
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.72) {
        let cv = 0.88 - (nx > 0.25 ? (nx - 0.25) * 0.42 : 0) - (ny > 0.3 ? 0.18 : 0);
        if (d > 0.92 && ny > 0.1) cv -= 0.24;
        if (d < 0.77 && ny < 0) cv -= 0.20;
        putB(x, y, sampleRamp(clayR, cv, x, y, 0.07));
      } else if (d < 0.72 && d >= 0.60) {
        putB(x, y, sampleRamp(clayR, ny < 0 ? 0.26 : 0.54 - nx * 0.15, x, y, 0.06));
      }
    }
  }

  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 118 ? P.outD : y < 62 ? P.outL : P.outM;
      }
    }
  }

  const grains = [
    { rad: 0.48, a0: 0.2, pop: false, rot: 0.4 },
    { rad: 0.35, a0: 1.5, pop: true, rot: 0 },
    { rad: 0.58, a0: 2.7, pop: false, rot: -0.5 },
    { rad: 0.44, a0: 3.9, pop: false, rot: 0.2 },
    { rad: 0.28, a0: 4.8, pop: true, rot: 0 },
    { rad: 0.62, a0: 5.5, pop: false, rot: 0.8 }
  ];
  const sRx = 35.8, sRy = 14.4;
  const steamBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    data.set(staticOut);

    // Clear luminous yellow-green genmaicha tea
    for (let y = Math.round(rimY - sRy); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let tv = 0.58 - nx * 0.24 - ny * 0.14;
        if (r2 > 0.74 || ny < -0.55) tv -= 0.28;
        const gx = (nx + 0.36) / 0.26, gy = (ny - 0.12) / 0.24;
        if (gx * gx + gy * gy < 1.0) tv = Math.max(tv, 0.88);
        data[y * S + x] = sampleRamp(teaR, tv, x, y, 0.07);
      }
    }

    // Floating roasted brown rice grains & fluffy popped white grains orbiting gently
    for (const g of grains) {
      const ang = g.a0 + p * 0.45;
      const gx = cx + Math.cos(ang) * sRx * g.rad;
      const gy = rimY + Math.sin(ang) * sRy * g.rad;
      if (g.pop) {
        const puffs = [[0, 0, 3.0], [-2.5, 0.8, 2.2], [2.4, 0.6, 2.3], [0.2, -2.0, 2.0]];
        for (const [ox, oy, r] of puffs) {
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              if (dx * dx + dy * dy <= r * r) {
                const xi = Math.round(gx + ox + dx), yi = Math.round(gy + oy + dy);
                data[yi * S + xi] = dy > 1 ? P.pop0 : (dx < 0 && dy < 0 ? P.pop2 : P.pop1);
              }
            }
          }
        }
      } else {
        const c = Math.cos(g.rot + p * 0.2), s = Math.sin(g.rot + p * 0.2);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const u = (dx * c + dy * s) / 3.8, v = (-dx * s + dy * c) / 2.0;
            if (u * u + v * v <= 1.0) {
              const xi = Math.round(gx + dx), yi = Math.round(gy + dy);
              data[yi * S + xi] = v > 0.35 ? P.grain0 : (v < -0.25 && u < 0.2 ? P.grain2 : P.grain1);
            }
          }
        }
      }
    }

    // Thin tapering steam wisp rising softly and dissolving
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 38; i++) {
      const s = i / 38;
      const py = rimY - 12 - s * 46;
      if (py < 14) continue;
      const px = cx - 2 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 6.5;
      const thick = s < 0.14 ? 1.8 : s > 0.72 ? Math.max(0.8, (1 - s) * 8) : 2.8;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= thick * thick) {
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (xi >= 6 && xi < S - 6 && yi >= 12 && yi < rimY - 4) {
              if (s > 0.68 && bayer[yi & 3][xi & 3] > (1 - s) * 52) continue;
              const sh = dx < 0 && dy <= 0 ? 2 : 1;
              if (steamBuf[yi * S + xi] < sh) steamBuf[yi * S + xi] = sh;
            }
          }
        }
      }
    }
    for (let y = 10; y < rimY; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        if (steamBuf[i] === 2) data[i] = P.stCore;
        else if (steamBuf[i] === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 32) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return genmaicha_cup_hi;
}
]);
