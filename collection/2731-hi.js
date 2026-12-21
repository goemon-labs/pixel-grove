window.pixelBatch("2731-hi",[
function(){
const champagne_flute_hi = (() => {
  // シャンパン　12fps・48コマ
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
    outD: hex("#20202a"), outM: hex("#45546e"), outL: hex("#6e90ad"),
    white: hex("#fcfeff"), fiz: hex("#fff8c7")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const champR = makeRamp(["#a68e32", "#ccb450", "#e9d782", "#f9efb8", "#fffce0"], 14);

  const cx = 80, topY = 18, bowlBot = 100, liqY = 33, ry = 6.2;
  function fluteHW(y) {
    if (y < topY || y > bowlBot) return 0;
    const v = (y - topY) / (bowlBot - topY);
    if (v < 0.72) return 19.2 + Math.sin(v * Math.PI * 0.65) * 3.0;
    const u = (v - 0.72) / 0.28;
    return 22.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  // Tall slender stem & round circular base
  for (let y = bowlBot - 2; y <= 137; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      const i = y * S + cx + dx;
      baseOcc[i] = 1;
      baseCol[i] = sampleRamp(glassR, 0.56 - (dx / 4) * 0.38, cx + dx, y, 0.04);
    }
  }
  for (let y = 134; y <= 144; y++) {
    const v = (y - 134) / 10;
    const hw = 8.5 + Math.pow(v, 0.72) * 23.0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const i = y * S + x;
      baseOcc[i] = 1;
      baseCol[i] = sampleRamp(glassR, 0.62 - u * 0.34 - (y > 141 ? 0.24 : 0), x, y, 0.06);
    }
  }

  const hwTop = fluteHW(topY);
  for (let y = Math.round(topY - ry); y <= Math.round(topY + 2); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      if (nx * nx + ny * ny <= 1.0 && ny <= 0.12) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, 0.48 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  for (let y = topY; y <= bowlBot; y++) {
    const hw = fluteHW(y);
    if (hw < 2.5) continue;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (Math.abs(u) > 0.83) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
        continue;
      }
      if (y < liqY) {
        baseCol[i] = sampleRamp(glassR, 0.56 - u * 0.24, x, y, 0.05);
        continue;
      }
      const depth = (y - liqY) / (bowlBot - liqY);
      let cv = 0.58 - u * 0.32 - depth * 0.20;
      if (u > -0.60 && u < -0.18 && depth > 0.08 && depth < 0.82) cv += 0.24;
      baseCol[i] = sampleRamp(champR, cv, x, y, 0.07);
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Sparkling continuous central thread of fine white bubbles rising from bottom point
    for (let k = 0; k < 15; k++) {
      const u = ((t + k * (N / 15)) % N) / N;
      const by = Math.round((bowlBot - 9) - u * (bowlBot - 9 - liqY));
      const bx = Math.round(cx + Math.sin(u * Math.PI * 6 + k) * 1.6);
      workCol[by * S + bx] = P.white;
      if (k % 3 === 0) workCol[(by - 1) * S + bx + 1] = P.fiz;
    }
    for (let k = 0; k < 6; k++) {
      const u = ((t + k * 8) % N) / N;
      const by = Math.round((bowlBot - 18) - u * 44);
      const bx = Math.round(cx + (k % 2 === 0 ? -6.5 : 6.5) + Math.sin(u * Math.PI * 3) * 1.4);
      workCol[by * S + bx] = P.white;
    }

    // Champagne top meniscus ellipse with fizzy bright white rim
    const hwL = fluteHW(liqY) - 3.5;
    for (let y = Math.round(liqY - 5.8); y <= Math.round(liqY + 5.8); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 5.2;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) workCol[y * S + x] = d > 0.68 ? P.white : P.fiz;
      }
    }

    // Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74 && (ny >= -0.05 || d >= 0.86)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Slender vertical left glass highlight
    for (let y = topY + 11; y <= bowlBot - 10; y++) {
      const hw = fluteHW(y);
      if (hw < 6) continue;
      const lx = Math.round(cx - hw * 0.60);
      for (let w = 0; w < 3; w++) {
        const i = y * S + lx + w;
        workCol[i] = lerpColor(workCol[i], P.white, w === 1 ? 0.82 : 0.40);
      }
    }

    // Twinkling rim sparkle star glint
    if ((t % 24) < 12) {
      const sx = cx + 13, sy = topY + 4;
      const len = Math.abs(Math.sin(p * 2)) > 0.4 ? 4 : 2;
      for (let d = -len; d <= len; d++) {
        workCol[sy * S + sx + d] = P.white;
        workCol[(sy + d) * S + sx] = P.white;
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 120 ? P.outD : y < 38 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return champagne_flute_hi;
},
function(){
const ochoko_sake_hi = (() => {
  // おちょこの日本酒　12fps・48コマ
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
    outD: hex("#1c1e30"), outM: hex("#454f70"), outL: hex("#727e9e"),
    cobalt0: hex("#1c449e"), cobalt1: hex("#3e74d4"),
    white: hex("#ffffff"), sakeTint: hex("#dcebfa")
  };
  const porcR = makeRamp(["#6e7d9d", "#9aaac9", "#c8d3e8", "#e8eef7", "#fffdf7"], 16);

  const cx = 80, rimY = 62, botY = 136;
  const rx = 58.0, ry = 32.0;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Porcelain ring foot (koudai)
  for (let y = botY - 10; y <= botY; y++) {
    const v = (y - (botY - 10)) / 10;
    const hw = 30.5 - v * 2.0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(porcR, 0.44 - u * 0.30 - (y > botY - 2 ? 0.22 : 0), x, y, 0.07));
    }
  }

  // Flared rounded white porcelain exterior
  for (let y = rimY; y <= botY - 7; y++) {
    const v = (y - rimY) / (botY - 7 - rimY);
    const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 1.8)), 0.48);
    const hw = 30.5 + (rx - 30.5) * curve;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      let pv = 0.66 - u * 0.42 - v * 0.18;
      if (u > -0.68 && u < -0.45 && v > 0.24 && v < 0.68) {
        pv = Math.max(pv, 0.88 + (1 - Math.abs(u + 0.565) / 0.115) * 0.12);
      }
      if (v > 0.84) pv -= 0.22;
      putB(x, y, sampleRamp(porcR, pv, x, y, 0.07));
    }
  }

  // Outer white porcelain rim ellipse
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.79) {
        let pv = 0.90 - (nx > 0.3 ? (nx - 0.3) * 0.40 : 0) - (ny > 0.3 ? 0.16 : 0);
        if (d > 0.92 && ny > 0.1) pv -= 0.24;
        putB(x, y, sampleRamp(porcR, pv, x, y, 0.06));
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
        staticOut[i] = y > 114 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  const irx = 51.0, iry = 26.2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const ripR = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(p));
    data.set(staticOut);

    // Inner porcelain cavity + cobalt double-ring janome pattern distorted by clear sake ripples!
    for (let y = Math.round(rimY - iry); y <= Math.round(rimY + iry); y++) {
      const ny = (y - rimY) / iry;
      for (let x = Math.round(cx - irx); x <= Math.round(cx + irx); x++) {
        const nx = (x - cx) / irx;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let pv = 0.72 - (ny < -0.15 ? (-ny - 0.15) * 0.55 : 0) - (d > 0.80 ? 0.14 : 0);
        let col = sampleRamp(porcR, pv, x, y, 0.06);
        if (ny > -0.58 && d < 0.88) col = lerpColor(col, P.sakeTint, 0.16);

        const wx = Math.sin(ny * 7.2 + p) * 0.042;
        const wy = Math.cos(nx * 7.2 - p) * 0.042;
        const r = Math.hypot((nx + wx) * 0.92, (ny - 0.05 + wy) * 1.12);
        const onRing = (r >= 0.56 && r <= 0.69) || (r >= 0.28 && r <= 0.40);
        if (onRing) {
          col = ny > 0.15 ? P.cobalt0 : P.cobalt1;
        }
        if (ny > -0.58 && d < 0.85) {
          const rd = Math.abs(Math.hypot(nx, ny * 1.08) - ripR);
          if (rd < 0.042) col = lerpColor(col, P.white, 0.78);
        }
        const gx = (nx + 0.42) / 0.16, gy = (ny - 0.06) / 0.14;
        if (gx * gx + gy * gy < 1.0) col = lerpColor(col, P.white, 0.88);
        data[y * S + x] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ochoko_sake_hi;
},
function(){
const masu_sake_hi = (() => {
  // 升酒　12fps・48コマ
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
    outD: hex("#281a12"), outM: hex("#63442b"), outL: hex("#7294b0"),
    white: hex("#ffffff")
  };
  const woodR = makeRamp(["#734c26", "#9f6f3b", "#c8995c", "#e4c082", "#f6dfb2"], 16);
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);

  const cx = 80, baseY = 96;
  const wallHW = 50, topY = baseY - 29, frontY = baseY - 5, wallH = 49;

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawMasuBack() {
    for (let y = baseY - 56; y <= baseY + 12; y++) {
      for (let x = cx - wallHW - 2; x <= cx + wallHW + 2; x++) {
        const dx = x - cx, dy = y - (baseY - 29);
        const dL = Math.abs(dx / wallHW) + Math.abs(dy / 25);
        if (dL <= 1.0 && dy <= 0) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(woodR, dL > 0.78 ? 0.78 : 0.24, x, y, 0.07);
        }
      }
    }
    for (let y = baseY - 49; y <= baseY - 6; y++) {
      for (let x = cx - 43; x <= cx + 43; x++) {
        const dx = x - cx, dy = y - (baseY - 29);
        const dL = Math.abs(dx / 43) + Math.abs(dy / 21.5);
        if (dL <= 0.92 && dL > 0.70) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(woodR, 0.16, x, y, 0.06);
        }
      }
    }
  }

  function drawMasuFront() {
    for (let dy = 0; dy <= wallH; dy++) {
      // Left front sunlit hinoki face
      for (let x = cx - wallHW; x <= cx; x++) {
        const u = (x - (cx - wallHW)) / wallHW;
        const y = Math.round(topY + u * (frontY - topY) + dy);
        const grain = (smoothNoise(x * 0.05, y * 0.36) - 0.5) * 0.24;
        let wv = 0.62 - dy * 0.004 + grain;
        if (dy < 6) wv = 0.80 - u * 0.08;
        else if (dy >= wallH - 3) wv -= 0.24;
        if (x > cx - 9 && (Math.floor(dy / 9) % 2 === 0)) wv -= 0.18; // finger joint
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(woodR, wv, x, y, 0.07);
      }
      // Right front shaded hinoki face
      for (let x = cx + 1; x <= cx + wallHW; x++) {
        const u = (x - cx) / wallHW;
        const y = Math.round(frontY - u * (frontY - topY) + dy);
        const grain = (smoothNoise(x * 0.05, y * 0.36) - 0.5) * 0.24;
        let wv = 0.40 - dy * 0.004 + grain;
        if (dy < 6) wv = 0.62 - u * 0.08;
        else if (dy >= wallH - 3) wv -= 0.22;
        if (x < cx + 9 && (Math.floor(dy / 9) % 2 === 1)) wv += 0.18; // finger joint
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(woodR, wv, x, y, 0.07);
      }
    }
    // Crisp top wood lip edge
    for (let x = cx - wallHW; x <= cx + wallHW; x++) {
      const dist = Math.abs(x - cx) / wallHW;
      const y = Math.round(frontY - dist * (frontY - topY));
      workCol[y * S + x] = x <= cx ? woodR[15] : woodR[12];
      workCol[(y + 1) * S + x] = x <= cx ? woodR[13] : woodR[10];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.fill(0);
    workOcc.fill(0);

    drawMasuBack();

    // Clear glass seated inside masu overflowing with crystal sake (mokkiri!)
    const gTop = 38, gBot = 104, rx = 33.5, ry = 12.2;
    for (let y = gTop; y <= gBot; y++) {
      const v = (y - gTop) / (gBot - gTop);
      const hw = rx - v * 5.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const i = y * S + x;
        workOcc[i] = 1;
        if (Math.abs(u) > 0.87) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.72 : 0.24, x, y, 0.05);
          continue;
        }
        const waveR = Math.sin(y * 0.20 + u * 3.0 + p * 0.5) * 0.14;
        let gv = 0.34 - u * 0.24 + waveR;
        if (y < gTop + 6) gv -= 0.14;
        workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
      }
    }

    // Overflowing domed sake meniscus wobbling softly
    const domeLift = 3.8 + Math.sin(p) * 1.4;
    for (let y = Math.round(gTop - ry - 7); y <= Math.round(gTop + ry + 2); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (gTop - domeLift * (1 - nx * nx))) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let gv = 0.58 - nx * 0.20 - ny * 0.16;
        if (d > 0.80) gv = ny > 0 ? 0.94 : 0.26;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(glassR, gv, x, y, 0.05);
      }
    }
    // Bright glossy surface reflection crescent
    for (let x = cx - 20; x <= cx - 2; x++) {
      workCol[(gTop - 2) * S + x] = P.white;
      workCol[(gTop - 1) * S + x] = glassR[10];
    }
    // Vertical glass specular gleam
    for (let y = gTop + 8; y <= gBot - 16; y++) {
      const lx = Math.round(cx - rx * 0.64);
      for (let w = 0; w < 3; w++) {
        const i = y * S + lx + w;
        workCol[i] = lerpColor(workCol[i], P.white, w === 1 ? 0.82 : 0.40);
      }
    }

    // Crystal-clear sake droplet sliding smoothly down outer glass into masu
    const dp = ((t + 10) % N) / N;
    const dY = gTop + 10 + dp * 46;
    const dX = cx + 18;
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const r = Math.hypot(dx / 2.8, (dy - 0.5) / 3.8);
        if (r > 1.0) continue;
        const i = Math.round(dY + dy) * S + Math.round(dX + dx);
        workCol[i] = dx < 0 && dy < 1 ? P.white : (r > 0.72 && dy > 0 ? glassR[2] : glassR[9]);
      }
    }

    drawMasuFront();

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 108 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return masu_sake_hi;
},
function(){
const highball_glass_hi = (() => {
  // ハイボール　12fps・48コマ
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
    outD: hex("#201818"), outM: hex("#4d3f34"), outL: hex("#6e90ad"),
    white: hex("#fcfeff"), iceEdge: hex("#72a2be"), pith: hex("#fff8da")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const hbR = makeRamp(["#9e5a0e", "#d48d1a", "#f2bc34", "#ffde6e", "#fff4b0"], 16);
  const rindR = makeRamp(["#b0720b", "#e3a41a", "#ffd42e", "#ffea70"], 10);
  const iceR = makeRamp(["#a0cce2", "#cee9f7", "#eef9ff", "#ffffff"], 10);

  const cx = 67, hw = 36.5, topY = 26, botY = 140, liqY = 42, ry = 11.2;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Thick heavy glass mug handle on right
  const hx = cx + 36.5, hy = 87;
  for (let dy = -35; dy <= 35; dy++) {
    for (let dx = -4; dx <= 31; dx++) {
      const dO = (dx / 24.5) ** 2 + (dy / 31.8) ** 2;
      const dI = ((dx - 1.5) / 11.8) ** 2 + (dy / 19.2) ** 2;
      if (dO <= 1.0 && dI >= 1.0 && dx > -3) {
        let gv = 0.62 - (dy / 35) * 0.24 - (dx / 31) * 0.28;
        if (dy < -16 || dx < 4) gv = Math.max(gv, 0.90);
        if (dI < 1.24 && dy < 6) gv -= 0.20;
        if (dO > 0.90 && dy > 6) gv -= 0.22;
        putB(hx + dx, hy + dy, sampleRamp(glassR, gv, hx + dx, hy + dy, 0.06));
      }
    }
  }

  // Back rim
  for (let y = Math.round(topY - ry); y <= Math.round(topY + 2); y++) {
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw, ny = (y - topY) / ry;
      if (nx * nx + ny * ny <= 1.0 && ny <= 0.12) {
        putB(x, y, sampleRamp(glassR, 0.48 - nx * 0.16, x, y, 0.05));
      }
    }
  }

  // Heavy faceted beer-mug style highball glass body
  for (let y = topY; y <= botY; y++) {
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.5 + 5.6 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      if (y > botArc - 11.5) {
        const dimple = Math.sin(u * 10.5) * 0.22;
        let gv = 0.48 + dimple - (y > botArc - 4.2 ? 0.28 : 0);
        if (u < -0.15 && u > -0.60 && y < botArc - 5.0) gv = Math.max(gv, 0.90);
        putB(x, y, sampleRamp(glassR, gv, x, y, 0.06));
        continue;
      }
      if (Math.abs(u) > 0.87) {
        putB(x, y, sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05));
        continue;
      }
      if (y < liqY) {
        putB(x, y, sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05));
        continue;
      }
      const depth = (y - liqY) / (botArc - 11.5 - liqY);
      let hv = 0.56 - u * 0.34 - depth * 0.24;
      if (u > -0.62 && u < -0.22 && depth > 0.12 && depth < 0.78) hv += 0.22;
      if (y > 98 && Math.abs(Math.sin(u * 9.5)) > 0.88 && u < 0.35) hv += 0.24; // glass dimples
      putB(x, y, sampleRamp(hbR, hv, x, y, 0.07));
    }
  }

  const bubbles = [
    [-18, 0, 1], [6, 5, 2], [-5, 11, 1], [13, 17, 2], [-11, 22, 1], [2, 28, 2],
    [18, 34, 1], [-16, 40, 2], [9, 9, 1], [-2, 25, 1], [-20, 31, 1], [15, 3, 2], [-8, 16, 2]
  ];
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawLemonWedge(lx, ly, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const rx = dx * c + dy * s;
        const ry = -dx * s + dy * c;
        if (ry > 2.6) continue;
        const d = Math.hypot(rx, ry);
        if (d > 17.5) continue;
        const xi = Math.round(lx + dx), yi = Math.round(ly + dy);
        if (Math.abs(xi - cx) > hw - 4) continue;
        let col;
        if (d > 14.2) col = sampleRamp(rindR, 0.45 + (-ry / 17.5) * 0.45, xi, yi, 0.05);
        else if (d > 12.2) col = P.pith;
        else {
          const spoke = Math.abs(Math.sin(Math.atan2(ry, rx) * 4));
          col = spoke < 0.14 ? P.pith : sampleRamp(hbR, 0.72 + (1 - d / 12.2) * 0.22, xi, yi, 0.06);
        }
        workCol[yi * S + xi] = lerpColor(workCol[yi * S + xi], col, 0.90);
      }
    }
  }

  function drawIce(ix, iy, sz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const lim = Math.ceil(sz * 1.48);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const px = Math.round(ix + dx), py = Math.round(iy + dy);
        if (px < 4 || px >= S - 4 || py < 4 || py >= S - 4) continue;
        if (Math.abs(px - cx) > hw - 4) continue;
        const u = (dx * c + dy * s) / sz;
        const v = (-dx * s + dy * c) / sz;
        const db = Math.hypot(Math.max(Math.abs(u) - 0.60, 0), Math.max(Math.abs(v) - 0.60, 0));
        if (db > 0.40) continue;
        const i = py * S + px;
        let iv = 0.60 - u * 0.28 - v * 0.26;
        if (db > 0.26 && u + v > 0) iv -= 0.26;
        if (u < -0.15 && v < -0.15 && db < 0.28) iv = 0.96;
        const col = db > 0.32 ? P.iceEdge : sampleRamp(iceR, iv, px, py, 0.06);
        workCol[i] = lerpColor(workCol[i], col, py > liqY + 2 ? 0.62 : 0.88);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    drawLemonWedge(cx + 12.0, 56 + Math.cos(p) * 3.0, -0.35 + Math.sin(p) * 0.08);
    drawIce(cx - 12.0, 53 + Math.sin(p) * 3.0, 15.5, 0.25 + Math.sin(p) * 0.08);
    drawIce(cx + 2.0, 80 + Math.cos(p + 1.0) * 2.8, 15.0, -0.22 + Math.cos(p) * 0.07);

    // Energetic fizzing carbonation bubbles
    for (const [bx0, off, sp] of bubbles) {
      const u = ((t * sp + off) % N) / N;
      const by = Math.round((botY - 18) - u * (botY - 18 - liqY));
      const bx = Math.round(cx + bx0 + Math.sin(u * Math.PI * 4 + off) * 2.0);
      if (Math.abs(bx - cx) < hw - 5) {
        workCol[by * S + bx] = P.white;
        if (off % 3 === 0) workCol[by * S + bx + 1] = hbR[15];
      }
    }

    // Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Left glass vertical specular gleam band
    for (let y = topY + 12; y <= botY - 18; y++) {
      const lx = Math.round(cx - hw * 0.66);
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
          data[i] = y > 116 ? P.outD : y < 40 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return highball_glass_hi;
},
function(){
const mojito_cocktail_hi = (() => {
  // モヒート　12fps・48コマ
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
    outD: hex("#14221e"), outM: hex("#2e5444"), outL: hex("#6e94ad"),
    white: hex("#fcfeff"), pith: hex("#eefae0")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const iceR = makeRamp(["#9ad0e2", "#c8ecfa", "#edfaff", "#ffffff"], 10);
  const mintR = makeRamp(["#154e24", "#278238", "#50b850", "#96e07e", "#c9f5b2"], 12);
  const limeR = makeRamp(["#226b26", "#50a838", "#9ee060", "#d4f7a2"], 10);

  const cx = 80, topY = 38, botY = 143, liqY = 50, ry = 10.6;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 33.2 - v * 4.8;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  // Back rim
  const hwTop = halfW(topY);
  for (let y = Math.round(topY - ry); y <= Math.round(topY + 2); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      if (nx * nx + ny * ny <= 1.0 && ny <= 0.12) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, 0.48 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  // Tall clear glass filled with sparkling soda & faceted crushed ice crystals
  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.5 + 5.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (y > botArc - 9.5) {
        let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
        if (y > botArc - 4.0) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
        continue;
      }
      if (Math.abs(u) > 0.87) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
        continue;
      }
      if (y < liqY) {
        baseCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
        continue;
      }
      // Faceted crystalline crushed ice mosaic
      const cell = hash2(Math.floor(x / 8), Math.floor(y / 8));
      const iv = (y < liqY + 30 || y > botArc - 34) ? (0.35 + cell * 0.65) : (0.18 + cell * 0.50);
      baseCol[i] = sampleRamp(iceR, iv - u * 0.14, x, y, 0.06);
    }
  }

  const bubbles = [
    [-15, 0], [5, 7], [-4, 14], [11, 21], [-11, 28], [1, 35], [15, 41], [-13, 11], [8, 25]
  ];
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawMintLeaf(mx, my, ang, len, wid, sub) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -len; dy <= len; dy++) {
      for (let dx = -wid; dx <= wid; dx++) {
        const u = dx / wid, v = dy / len;
        if (Math.abs(v) > 1.0) continue;
        const prof = Math.sin((1 - Math.abs(v)) * Math.PI * 0.5) * 1.05;
        const serrate = 1.0 + 0.08 * Math.sin(v * 14.0);
        if (Math.abs(u) > prof * serrate) continue;
        const rx = Math.round(mx + dx * c - dy * s);
        const ry = Math.round(my + dx * s + dy * c);
        if (rx < 4 || rx >= S - 4 || ry < 4 || ry >= S - 4) continue;
        if (sub && Math.abs(rx - cx) > halfW(ry) - 4) continue;
        let mv = 0.58 - u * 0.30 - v * 0.24;
        if (Math.abs(u) < 0.14) mv = 0.88; // midrib vein
        const col = sampleRamp(mintR, mv, rx, ry, 0.06);
        const i = ry * S + rx;
        workCol[i] = sub ? lerpColor(workCol[i], col, 0.72) : col;
        workOcc[i] = 1;
      }
    }
  }

  function drawLimeWheel(lx, ly, r, sub) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const xi = Math.round(lx + dx), yi = Math.round(ly + dy);
        if (sub && Math.abs(xi - cx) > halfW(yi) - 4) continue;
        let col;
        if (d > r - 3.0) col = sampleRamp(limeR, 0.26 + (-dy / r) * 0.45, xi, yi, 0.05);
        else if (d > r - 4.4 || d < 2.4) col = P.pith;
        else {
          const spoke = Math.abs(Math.sin(Math.atan2(dy, dx) * 4));
          col = spoke < 0.14 ? P.pith : sampleRamp(limeR, 0.65 + (1 - d / r) * 0.28, xi, yi, 0.06);
        }
        const i = yi * S + xi;
        workCol[i] = sub ? lerpColor(workCol[i], col, 0.78) : col;
        workOcc[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) * 0.14;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Submerged lime slice & muddled mint leaves inside crushed ice
    drawLimeWheel(cx + 9.5, 97, 15.0, true);
    drawMintLeaf(cx - 11.5, 78, -0.55, 13.5, 7.0, true);
    drawMintLeaf(cx + 4.5, 67, 0.72, 13.0, 6.6, true);

    // Rising sparkling soda bubbles
    for (const [bx0, off] of bubbles) {
      const u = ((t + off) % N) / N;
      const by = Math.round((botY - 17) - u * (botY - 17 - liqY));
      const bx = Math.round(cx + bx0 + Math.sin(u * Math.PI * 4 + off) * 3.0);
      if (Math.abs(bx - cx) < halfW(by) - 5) {
        workCol[by * S + bx] = P.white;
        workCol[by * S + bx + 1] = iceR[7];
      }
    }

    // Lush swaying mint sprig & lime wheel perched on top rim
    drawLimeWheel(cx + 18.0, 42.0, 15.0, false);
    drawMintLeaf(cx - 16.0, 29.0, -0.75 + sway, 15.5, 7.8, false);
    drawMintLeaf(cx - 3.0, 26.0, 0.25 + sway, 15.0, 7.6, false);
    drawMintLeaf(cx - 8.5, 38.0, -0.10 + sway * 0.5, 11.0, 6.4, false);

    // Front glass rim lip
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

    // Left glass vertical specular gleam band
    for (let y = topY + 12; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.66);
      for (let w = 0; w < 4; w++) {
        if (y < 104 || y > 110) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.78 : 0.36);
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
          data[i] = y > 114 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mojito_cocktail_hi;
},
function(){
const tropical_cocktail_hi = (() => {
  // トロピカルカクテル　12fps・48コマ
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
    outD: hex("#24121c"), outM: hex("#5e2d3b"), outL: hex("#85667a"),
    white: hex("#fcfeff"), wood: hex("#a87a46"),
    umbPink: hex("#f04690"), umbMag: hex("#b81f62"), umbCyan: hex("#2db4c4")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const sunsetR = makeRamp(["#8c1222", "#dc2a2c", "#f0681e", "#f7a828", "#fae04c", "#fff5a6"], 20);
  const pineR = makeRamp(["#a66e0c", "#e0a622", "#f9d64e", "#fff2a2"], 10);

  const cx = 79, topY = 51, bowlBot = 119, liqY = 60, ry = 11.6;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Stem & flared glass foot
  for (let y = bowlBot; y <= 134; y++) {
    for (let dx = -7; dx <= 7; dx++) {
      putB(cx + dx, y, sampleRamp(glassR, 0.56 - (dx / 7) * 0.34, cx + dx, y, 0.05));
    }
  }
  for (let y = 133; y <= 143; y++) {
    const v = (y - 133) / 10;
    const hw = 10.5 + v * 21.0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(glassR, 0.62 - u * 0.34 - (y > 140 ? 0.24 : 0), x, y, 0.06));
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawPineapple(px, py) {
    for (let dy = -20; dy <= 9; dy++) {
      for (let dx = -4; dx <= 22; dx++) {
        if (dx < 0 || dx + dy * 0.8 > 18.5 || dx - dy * 0.9 < 1.0) continue;
        const xi = Math.round(px + dx), yi = Math.round(py + dy);
        let pv = 0.66 - (dx / 22) * 0.24 + (-dy / 20) * 0.14;
        if (dx + dy * 0.8 > 14.5) pv = 0.18 + ((Math.floor(dx / 3) + Math.floor(dy / 3)) & 1) * 0.14;
        workOcc[yi * S + xi] = 1;
        workCol[yi * S + xi] = sampleRamp(pineR, pv, xi, yi, 0.06);
      }
    }
  }

  function drawUmbrella(twirl, upperOnly) {
    const ux = 55, uy = 31;
    // Wooden toothpick shaft extending down
    const maxS = upperOnly ? 26 : 40;
    for (let s = 0; s <= maxS; s++) {
      const xi = Math.round(ux + s * 0.28), yi = Math.round(uy + 2 + s * 0.90);
      workOcc[yi * S + xi] = 1;
      workCol[yi * S + xi] = P.wood;
      workCol[yi * S + xi + 1] = P.wood;
    }
    // Rotating striped paper cocktail umbrella canopy
    for (let dy = -16; dy <= 3; dy++) {
      const w = (dy + 16) * 1.15;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        const px = Math.round(ux - 2 + dx * 0.94 + dy * 0.34);
        const py = Math.round(uy + dy * 0.94 - dx * 0.34);
        if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
        const seg = Math.floor(((dx + w) / Math.max(1, w * 2)) * 3 + (twirl * 0.7 + 3)) % 3;
        let col = seg === 0 ? P.umbPink : (seg === 1 ? P.umbCyan : P.umbMag);
        if (dy <= -14) col = P.wood;
        else if (dy >= 2) col = lerpColor(col, P.outD, 0.35);
        workOcc[py * S + px] = 1;
        workCol[py * S + px] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    drawUmbrella(Math.sin(p), false);

    // Rounded tropical glass bowl with three luminous sunset layers
    const hwTop = 29.8;
    for (let y = topY; y <= bowlBot; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const bulge = Math.sin(v * Math.PI) * 11.2;
      const hw = Math.max(9.5, hwTop + bulge - Math.pow(v, 2.5) * 20.5);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const i = y * S + x;
        workOcc[i] = 1;
        if (Math.abs(u) > 0.88) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        const wave = Math.sin(u * 4.2 + p) * 2.4;
        if (y < liqY + wave) {
          workCol[i] = sampleRamp(glassR, 0.58 - u * 0.22, x, y, 0.05);
          continue;
        }
        const frac = clamp(1 - (y + wave * 0.7 - liqY) / (bowlBot - liqY), 0, 1);
        const sv = frac * 0.90 - u * 0.14 + 0.06;
        workCol[i] = sampleRamp(sunsetR, sv, x, y, 0.09);
      }
    }

    // Top yellow liquid ellipse
    for (let y = Math.round(liqY - 8.6); y <= Math.round(liqY + 8.6); y++) {
      for (let x = Math.round(cx - hwTop + 4); x <= Math.round(cx + hwTop - 4); x++) {
        const nx = (x - cx) / (hwTop - 4), ny = (y - liqY) / 8.0;
        if (nx * nx + ny * ny <= 1.0) {
          workCol[y * S + x] = sampleRamp(sunsetR, 0.90 - nx * 0.12, x, y, 0.05);
        }
      }
    }

    drawPineapple(cx + 22.5, 49);

    // Front glass rim lip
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

    drawUmbrella(Math.sin(p), true);

    // Curved specular glass streak
    for (let y = topY + 12; y <= bowlBot - 16; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const hw = Math.max(9.5, hwTop + Math.sin(v * Math.PI) * 11.2 - Math.pow(v, 2.5) * 20.5);
      const lx = Math.round(cx - hw * 0.66);
      for (let w = 0; w < 3; w++) {
        const i = y * S + lx + w;
        workCol[i] = lerpColor(workCol[i], P.white, w === 1 ? 0.80 : 0.38);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 116 ? P.outD : y < 48 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tropical_cocktail_hi;
},
function(){
const martini_cocktail_hi = (() => {
  // マティーニ　12fps・48コマ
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
    outD: hex("#1c202a"), outM: hex("#425068"), outL: hex("#6e90ad"),
    white: hex("#fcfeff"), pick: hex("#9c7040"), pickTop: hex("#e3bf80"),
    pim0: hex("#bf242c"), pim1: hex("#fa726e")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const oliveR = makeRamp(["#284d1a", "#4e7e2c", "#84b644", "#c2de78"], 12);

  const cx = 80, topY = 38, coneBot = 90, topHW = 54.0, ry = 12.2, liqBase = 51;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  // Tall slender stem & wide circular foot
  for (let y = coneBot - 2; y <= 135; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      const i = y * S + cx + dx;
      baseOcc[i] = 1;
      baseCol[i] = sampleRamp(glassR, 0.56 - (dx / 4) * 0.38, cx + dx, y, 0.04);
    }
  }
  for (let y = 132; y <= 143; y++) {
    const v = (y - 132) / 11;
    const hw = 8.5 + Math.pow(v, 0.72) * 27.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const i = y * S + x;
      baseOcc[i] = 1;
      baseCol[i] = sampleRamp(glassR, 0.62 - u * 0.34 - (y > 140 ? 0.24 : 0), x, y, 0.06);
    }
  }

  for (let y = Math.round(topY - ry); y <= Math.round(topY + 2); y++) {
    for (let x = Math.round(cx - topHW); x <= Math.round(cx + topHW); x++) {
      const nx = (x - cx) / topHW, ny = (y - topY) / ry;
      if (nx * nx + ny * ny <= 1.0 && ny <= 0.12) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, 0.48 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 4.8;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Inverted-triangle martini bowl filled with crystal-clear spirit
    for (let y = topY; y <= coneBot; y++) {
      const v = (y - topY) / (coneBot - topY);
      const hw = topHW * (1 - v) + 4.8 * v;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const i = y * S + x;
        workOcc[i] = 1;
        if (Math.abs(u) > 0.89 - v * 0.04) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.30, x, y, 0.05);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          workCol[i] = sampleRamp(glassR, 0.56 - u * 0.24, x, y, 0.05);
          continue;
        }
        let gv = 0.72 - u * 0.30 - v * 0.16;
        workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
      }
    }

    // Tilting crystal-clear liquid surface ellipse
    const hwL = topHW * (1 - (liqBase - topY) / (coneBot - topY)) + 2.0;
    for (let y = Math.round(liqBase - 14); y <= Math.round(liqBase + 14); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqBase + nx * tilt)) / 8.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        workCol[y * S + x] = d > 0.82 ? P.white : sampleRamp(glassR, 0.84 - nx * 0.18, x, y, 0.05);
      }
    }

    // Cocktail pick piercing plump green olive with red pimento eye
    const ox = cx + 4, oy = liqBase + 3.0 + Math.sin(p) * 1.4;
    for (let s = 0; s <= 52; s++) {
      const px = Math.round(cx + 30 - s * 0.72);
      const py = Math.round(22 + s * 0.76);
      workOcc[py * S + px] = 1;
      workCol[py * S + px] = P.pick;
      workCol[py * S + px + 1] = P.pick;
    }
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = (dx / 10.6) ** 2 + (dy / 9.2) ** 2;
        if (d > 1.0) continue;
        const xi = Math.round(ox + dx), yi = Math.round(oy + dy);
        let ov = 0.58 - (dx / 10.6) * 0.34 - (dy / 9.2) * 0.28;
        if (Math.hypot(dx + 4.0, dy + 3.0) < 3.0) ov = 0.96;
        workOcc[yi * S + xi] = 1;
        const pd = ((dx + 3.2) / 3.8) ** 2 + ((dy - 1.0) / 3.8) ** 2;
        if (pd < 1.0) workCol[yi * S + xi] = pd < 0.35 ? P.pim1 : P.pim0;
        else workCol[yi * S + xi] = sampleRamp(oliveR, ov, xi, yi, 0.06);
      }
    }
    // Redraw upper cocktail pick & decorative bead
    for (let s = 0; s <= 24; s++) {
      const px = Math.round(cx + 30 - s * 0.72);
      const py = Math.round(22 + s * 0.76);
      workOcc[py * S + px] = 1;
      workCol[py * S + px] = P.pick;
      workCol[py * S + px + 1] = P.pick;
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 14) {
          const xi = cx + 30 + dx, yi = 21 + dy;
          workOcc[yi * S + xi] = 1;
          workCol[yi * S + xi] = dx < 0 && dy < 0 ? P.white : P.pickTop;
        }
      }
    }

    // Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - topHW); x <= Math.round(cx + topHW); x++) {
        const nx = (x - cx) / topHW, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.79 && (ny >= -0.05 || d >= 0.90)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Diagonal glass specular streak down left wall
    for (let y = topY + 8; y <= coneBot - 6; y++) {
      const v = (y - topY) / (coneBot - topY);
      const hw = topHW * (1 - v) + 4.8 * v;
      const lx = Math.round(cx - hw * 0.72);
      for (let w = 0; w < 3; w++) {
        const i = y * S + lx + w;
        workCol[i] = lerpColor(workCol[i], P.white, w === 1 ? 0.84 : 0.40);
      }
    }

    // Twinkling rim sparkle star glint
    if ((t % 24) < 10) {
      const sx = cx - 47, sy = topY + 2;
      for (let d = -4; d <= 4; d++) {
        workCol[sy * S + sx + d] = P.white;
        workCol[(sy + d) * S + sx] = P.white;
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 118 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return martini_cocktail_hi;
},
function(){
const whiskey_rocks_hi = (() => {
  // ウイスキーロック　12fps・48コマ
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
    outD: hex("#201212"), outM: hex("#4d2e24"), outL: hex("#6e90ad"),
    white: hex("#fcfeff"), iceEdge: hex("#729ab8")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const whiskR = makeRamp(["#4d1c07", "#87390f", "#bf631b", "#e6962d", "#fcc96a"], 16);
  const iceR = makeRamp(["#8ebad6", "#c2e3f6", "#ebf8ff", "#ffffff"], 12);

  const cx = 80, hw = 51.0, topY = 40, botY = 140, liqY = 70, ry = 16.0;
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.fill(0);
    workOcc.fill(0);

    // Back rim
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 2); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw, ny = (y - topY) / ry;
        if (nx * nx + ny * ny <= 1.0 && ny <= 0.12) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, 0.48 - nx * 0.16, x, y, 0.05);
        }
      }
    }

    // Heavy thick-bottomed rocks glass with deep amber whiskey & caustic base glow
    for (let y = topY; y <= botY; y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.5 + 6.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 19.0) {
          let gv = 0.42 + (1 - Math.abs(u)) * 0.28;
          if (y > botArc - 5.6) gv -= 0.28;
          else if (u < -0.25 && u > -0.78 && y < botArc - 9.0) gv = 0.92;
          let col = sampleRamp(glassR, gv, x, y, 0.06);
          const glow = 0.5 + 0.5 * Math.sin(u * 4.5 + p);
          if (y < botArc - 9.5 && y > botArc - 18.8 && Math.abs(u) < 0.78) {
            col = lerpColor(col, whiskR[14], glow * 0.65);
          }
          workCol[i] = col;
          continue;
        }
        if (Math.abs(u) > 0.90) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        if (y < liqY) {
          workCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
          continue;
        }
        const depth = (y - liqY) / (botArc - 19.0 - liqY);
        let wv = 0.54 - u * 0.34 - depth * 0.24;
        if (u > -0.64 && u < -0.24 && depth > 0.10 && depth < 0.78) wv += 0.26;
        workCol[i] = sampleRamp(whiskR, wv, x, y, 0.07);
      }
    }

    // Large hand-carved crystal round ice sphere rotating & gently bobbing
    const icy = 79.0 + Math.sin(p) * 3.0;
    const ir = 26.5;
    const rot = Math.sin(p) * 0.45;
    for (let dy = -27; dy <= 27; dy++) {
      for (let dx = -27; dx <= 27; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > ir) continue;
        const nx = dx / ir, ny = dy / ir;
        const xi = Math.round(cx + dx), yi = Math.round(icy + dy);
        const i = yi * S + xi;
        const facet = Math.cos((nx - rot * 0.6) * 5.2 + ny * 3.2);
        let col;
        if (dy > 2.5) {
          const wv = 0.68 - nx * 0.24 - ny * 0.22;
          col = lerpColor(sampleRamp(whiskR, wv, xi, yi, 0.06), P.white, facet > 0.84 ? 0.72 : 0.20);
        } else {
          let iv = 0.66 - nx * 0.28 - ny * 0.26;
          if (Math.hypot(nx + 0.35, ny + 0.38) < 0.26) iv = 0.98;
          if (facet > 0.84 && d < ir - 4.0) iv = 0.98;
          col = d > ir - 1.8 ? lerpColor(workCol[i], P.iceEdge, 0.75) : sampleRamp(iceR, iv, xi, yi, 0.06);
        }
        if (d > ir - 1.8 && dy > 2.5) col = lerpColor(workCol[i], whiskR[4], 0.45);
        workCol[i] = col;
      }
    }

    // Liquid top meniscus rim hugging around sphere
    const lrx = hw - 4.8;
    for (let y = Math.round(liqY - 11.2); y <= Math.round(liqY + 11.2); y++) {
      for (let x = Math.round(cx - lrx); x <= Math.round(cx + lrx); x++) {
        const nx = (x - cx) / lrx, ny = (y - liqY) / 10.4;
        const d = nx * nx + ny * ny;
        if (d > 1.0 || d < 0.78) continue;
        workCol[y * S + x] = ny > 0 ? whiskR[14] : whiskR[3];
      }
    }

    // Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.79 && (ny >= -0.05 || d >= 0.90)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Left glass vertical specular gleam band
    for (let y = topY + 14; y <= botY - 24; y++) {
      const lx = Math.round(cx - hw * 0.72);
      for (let w = 0; w < 4; w++) {
        if (y < 96 || y > 103) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.80 : 0.38);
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
return whiskey_rocks_hi;
},
function(){
const plum_wine_glass_hi = (() => {
  // 梅酒ロック　12fps・48コマ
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
    outD: hex("#201816"), outM: hex("#4d3d30"), outL: hex("#6e90ad"),
    white: hex("#fcfeff"), iceEdge: hex("#72a2be")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const umeR = makeRamp(["#9e5a0e", "#d48d1a", "#f2bc34", "#ffde6e", "#fff4b0"], 16);
  const plumR = makeRamp(["#1b3c18", "#356623", "#5c9436", "#9ac460"], 12);
  const iceR = makeRamp(["#a0cce2", "#cee9f7", "#eef9ff", "#ffffff"], 10);

  const cx = 80, topY = 39, botY = 140, liqY = 64, ry = 17.0;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    if (v < 0.55) return 44.0 + Math.sin((v / 0.55) * Math.PI * 0.5) * 10.2;
    const u = (v - 0.55) / 0.45;
    return 54.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.88));
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const hwTop = halfW(topY);

  for (let y = Math.round(topY - ry); y <= Math.round(topY + 3); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      if (nx * nx + ny * ny <= 1.0 && ny <= 0.14) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, 0.48 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    if (hw < 4) continue;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (y > botY - 9.8) {
        let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
        if (y > botY - 4.2) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
        continue;
      }
      if (Math.abs(u) > 0.90) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
        continue;
      }
      if (y < liqY) {
        baseCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
        continue;
      }
      const depth = (y - liqY) / (botY - 9.8 - liqY);
      let uv = 0.56 - u * 0.34 - depth * 0.24;
      if (u > -0.62 && u < -0.24 && depth > 0.12 && depth < 0.78) uv += 0.24;
      baseCol[i] = sampleRamp(umeR, uv, x, y, 0.07);
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawIce(ix, iy, sz, ang) {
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
        const col = db > 0.32 ? P.iceEdge : sampleRamp(iceR, iv, px, py, 0.06);
        workCol[i] = lerpColor(workCol[i], col, py > liqY + 2 ? 0.62 : 0.88);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const ringR = (t / N) * 0.88;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Whole plump dark-green ume plum resting at bottom swaying gently
    const ux = cx + 3.5 + Math.sin(p) * 2.2;
    const uy = 113.5 + Math.cos(p * 2) * 1.4;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        const d = (dx / 15.8) ** 2 + (dy / 13.5) ** 2;
        if (d > 1.0) continue;
        const xi = Math.round(ux + dx), yi = Math.round(uy + dy);
        let pv = 0.56 - (dx / 15.8) * 0.34 - (dy / 13.5) * 0.28;
        if (Math.abs(dx - 4.5) < 1.8 && dy < -2 && dy > -11) pv = 0.12; // ume cleft dimple
        if (Math.hypot(dx + 5.5, dy + 4.5) < 3.8) pv = 0.90;
        const pCol = sampleRamp(plumR, pv, xi, yi, 0.06);
        workCol[yi * S + xi] = lerpColor(workCol[yi * S + xi], pCol, 0.88);
      }
    }

    // Golden umeshu surface ellipse with expanding light ring
    const hwL = halfW(liqY) - 5.0;
    for (let y = Math.round(liqY - 14); y <= Math.round(liqY + 14); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 12.6;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const r = Math.sqrt(d);
        let uv = 0.68 - nx * 0.20 - ny * 0.12;
        if (r > 0.80) uv = ny < 0 ? 0.16 : 0.92;
        else if (Math.abs(r - ringR * 0.85) < 0.08 && r < 0.72) uv = 0.96;
        workCol[y * S + x] = sampleRamp(umeR, uv, x, y, 0.06);
      }
    }

    drawIce(cx - 12.5, 69 + Math.sin(p) * 3.0, 17.5, 0.24 + Math.sin(p) * 0.08);

    // Front glass rim lip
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

    // Curved left glass specular gleam streak
    for (let y = topY + 14; y <= botY - 18; y++) {
      const hw = halfW(y);
      if (hw < 12) continue;
      const lx = Math.round(cx - hw * 0.70);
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
          data[i] = y > 114 ? P.outD : y < 48 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plum_wine_glass_hi;
},
function(){
const energy_drink_can_hi = (() => {
  // エナジードリンク　12fps・48コマ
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
    outD: hex("#12121c"), outM: hex("#2d3247"), outL: hex("#6e7a96"),
    white: hex("#fcfeff"), mouth: hex("#161926")
  };
  const bodyR = makeRamp(["#171824", "#292c3d", "#454b63", "#707894", "#a8b2d0"], 14);
  const silverR = makeRamp(["#69748c", "#9faec7", "#d4dfee", "#f6f9ff"], 12);
  const limeR = makeRamp(["#388c12", "#6fd61e", "#b4ff4a", "#e8ff9e"], 12);
  const fizzR = makeRamp(["#1e82e0", "#58c4ff", "#c4f2ff", "#ffffff"], 8);

  const bubbles = [
    [-9, 0, 4.4], [-2, 12, 3.3], [-14, 24, 4.0], [1, 36, 3.0], [-6, 18, 2.8], [5, 6, 2.8]
  ];
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const jx = (t % 8 === 1 || t % 12 === 5) ? 2 : ((t % 8 === 3) ? -2 : 0);
    const jy = (t % 10 === 2) ? -2 : 0;
    const cx = 80 + jx, topY = 39 + jy, botY = 141 + jy, hw = 32.0;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Sleek black metallic aluminum can body with neon yellow-green lightning motif (no text!)
    for (let y = topY; y <= botY; y++) {
      let chw = hw;
      if (y < topY + 11) chw = hw - (topY + 11 - y) * 0.55;
      else if (y > botY - 7) chw = hw - (y - (botY - 7)) * 0.7;
      for (let x = Math.round(cx - chw); x <= Math.round(cx + chw); x++) {
        const u = (x - cx) / chw;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y >= botY - 5) {
          workCol[i] = sampleRamp(silverR, y === botY ? 0.16 : 0.72 - u * 0.34, x, y, 0.05);
          continue;
        }
        if (y <= topY + 9) {
          workCol[i] = sampleRamp(silverR, y === topY + 9 ? 0.16 : 0.74 - u * 0.34, x, y, 0.05);
          continue;
        }
        let bv = 0.50 - u * 0.34;
        if (u > -0.68 && u < -0.45) bv = Math.max(bv, 0.88 + (1 - Math.abs(u + 0.565) / 0.115) * 0.12);
        if (u > 0.45) bv -= 0.16;

        const inBand = (y >= topY + 26 && y <= topY + 30) || (y >= botY - 25 && y <= botY - 21);
        let isBolt = false;
        if (y >= topY + 33 && y <= botY - 28) {
          const vy = (y - (topY + 33)) / ((botY - 28) - (topY + 33));
          if (vy < 0.48) isBolt = u >= 0.08 - vy * 0.90 && u <= 0.42 - vy * 0.65;
          else if (vy <= 0.56) isBolt = u >= -0.35 && u <= 0.45;
          else {
            const sv = (vy - 0.56) / 0.44;
            isBolt = u >= -0.10 - sv * 0.24 && u <= 0.34 * (1 - sv * 0.88) - 0.20 * sv;
          }
        }
        if (inBand || isBolt) {
          workCol[i] = sampleRamp(limeR, 0.66 - u * 0.32, x, y, 0.06);
        } else {
          workCol[i] = sampleRamp(bodyR, bv, x, y, 0.07);
        }
      }
    }

    // 2. Top silver lid ellipse with dark open slit & raised pull-tab ring
    const lr = hw - 5.6;
    for (let y = topY - 7; y <= topY + 7; y++) {
      for (let x = Math.round(cx - lr); x <= Math.round(cx + lr); x++) {
        const nx = (x - cx) / lr, ny = (y - topY) / 7.0;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(silverR, d > 0.78 ? (ny > 0 ? 0.94 : 0.42) : (ny < 0 ? 0.48 : 0.72), x, y, 0.05);
      }
    }
    for (let dy = -1; dy <= 3; dy++) {
      for (let dx = -11; dx <= -2; dx++) {
        if ((dx + 6.5) ** 2 / 22 + (dy - 1) ** 2 / 5 <= 1.0) workCol[(topY + dy) * S + cx + dx] = P.mouth;
      }
    }
    // Raised metallic pull-tab ring
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = 4; dx <= 11; dx++) {
        const r = Math.hypot((dx - 7.5) / 3.5, dy / 2.6);
        if (r <= 1.0 && r >= 0.50) {
          workCol[(topY + dy) * S + cx + dx] = dy < 0 ? silverR[11] : silverR[2];
        }
      }
    }

    // 3. Electric cyan carbonation fizz bubbles bursting from open mouth
    for (const [bx0, off, br] of bubbles) {
      const u = ((t + off) % N) / N;
      const by = (topY - 5) - u * 23;
      if (by < 14) continue;
      const bx = cx + bx0 + Math.sin(u * Math.PI * 3 + off) * 4.8;
      if (u < 0.85) {
        const ri = Math.ceil(br);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy) / br;
            if (d > 1.0) continue;
            const xi = Math.round(bx + dx), yi = Math.round(by + dy);
            workOcc[yi * S + xi] = 1;
            workCol[yi * S + xi] = sampleRamp(fizzR, 0.72 - (dx / br) * 0.34 - (dy / br) * 0.34, xi, yi, 0.04);
          }
        }
      } else {
        const xi = Math.round(bx), yi = Math.round(by);
        workOcc[yi * S + xi - 3] = 1; workCol[yi * S + xi - 3] = fizzR[5];
        workOcc[yi * S + xi + 3] = 1; workCol[yi * S + xi + 3] = fizzR[5];
        workOcc[(yi - 3) * S + xi] = 1; workCol[(yi - 3) * S + xi] = fizzR[7];
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 118 ? P.outD : y < 38 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return energy_drink_can_hi;
}
]);
