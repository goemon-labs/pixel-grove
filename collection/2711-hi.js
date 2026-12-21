window.pixelBatch("2711-hi",[
function(){
const kyusu_green_tea_hi = (() => {
  // 急須の緑茶　12fps・48コマ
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
    outD: hex("#221212"), outM: hex("#4d2219"), outL: hex("#854430"),
    hole: hex("#261210"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff")
  };
  const clayR = makeRamp(["#531e15", "#823220", "#b24e30", "#d66e48", "#f4a176"], 16);
  const teaR = makeRamp(["#3e802e", "#7abf4a", "#c0ea82", "#efffd0"], 8);

  const cx = 74, cy = 104;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function putB(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= S - 4 || yi < 4 || yi >= S - 4) return;
    const i = yi * S + xi;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // 1. Short angled pouring spout on the left
  for (let s = 0; s <= 40; s++) {
    const u = s / 40;
    const sx = cx - 26 - u * 27;
    const sy = cy + 9 - u * 27;
    const thick = 10.0 - u * 4.2;
    const ti = Math.ceil(thick + 0.5);
    for (let d = -ti; d <= ti; d++) {
      const px = Math.round(sx + d * 0.52);
      const py = Math.round(sy + d * 0.85);
      const dn = d / thick;
      let cv = 0.56 - dn * 0.44 - u * 0.08;
      if (s === 40 && Math.abs(dn) < 0.72) cv = 0.08;
      putB(px, py, sampleRamp(clayR, cv, px, py, 0.07));
      putB(px + 1, py, sampleRamp(clayR, cv, px + 1, py, 0.07));
    }
  }

  // 2. Classic yokode straight hollow clay handle extending right
  for (let s = 0; s <= 44; s++) {
    const u = s / 44;
    const hx = cx + 30 + u * 36;
    const hy = cy - 2 - u * 11;
    const r = 6.8 + u * 2.2;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      const dn = dy / r;
      let cv = 0.58 - dn * 0.46;
      if (dn < -0.5) cv = 0.90;
      putB(hx, hy + dy, sampleRamp(clayR, cv, Math.round(hx), Math.round(hy + dy), 0.07));
      putB(hx + 1, hy + dy, sampleRamp(clayR, cv, Math.round(hx + 1), Math.round(hy + dy), 0.07));
    }
  }
  // Rounded end cap of yokode handle
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -3; dx <= 6; dx++) {
      if (dx * dx / 36 + dy * dy / 81 <= 1.0) {
        const px = Math.round(cx + 66 + dx), py = Math.round(cy - 13 + dy);
        putB(px, py, sampleRamp(clayR, 0.34 - dy * 0.04 - dx * 0.04, px, py, 0.07));
      }
    }
  }

  // 3. Flat seated foot ring
  for (let y = cy + 32; y <= cy + 39; y++) {
    const v = (y - (cy + 32)) / 7;
    const hw = 27.5 - v * 2.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(clayR, 0.24 - u * 0.16 - (y > cy + 37 ? 0.14 : 0), x, y, 0.07));
    }
  }

  // 4. Round bulbous Tokoname shudei teapot belly
  const rx = 43.0, ry = 35.0;
  for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const flat = ny > 0.68 ? 1.0 - (ny - 0.68) * 0.85 : 1.0;
      const d = nx * nx + ny * ny;
      if (d > flat || ny > 0.90) continue;
      const nz = Math.sqrt(Math.max(0, 1 - d));
      let cv = 0.56 - nx * 0.36 - ny * 0.28 + nz * 0.16;
      if (nx > -0.60 && nx < -0.22 && ny > -0.46 && ny < 0.14) {
        const hl = 1 - Math.hypot((nx + 0.41) / 0.19, (ny + 0.16) / 0.30);
        if (hl > 0) cv = Math.max(cv, 0.80 + hl * 0.20);
      }
      if (Math.abs(ny + 0.50) < 0.055) cv -= 0.22; // carved rim groove
      if (hash2(x, y) > 0.975) cv -= 0.16; // fine unglazed red-clay grit
      putB(x, y, sampleRamp(clayR, cv, x, y, 0.08));
    }
  }

  // 5. Recessed domed lid + knob + steam air-hole
  const lidY = cy - 26.5;
  for (let y = Math.round(lidY - 14); y <= Math.round(lidY + 11); y++) {
    for (let x = Math.round(cx - 29); x <= Math.round(cx + 29); x++) {
      const nx = (x - cx) / 28.5, ny = (y - lidY) / 12.5;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      let cv = 0.64 - nx * 0.30 - ny * 0.34;
      if (d > 0.86 && ny > 0.15) cv -= 0.28;
      putB(x, y, sampleRamp(clayR, cv, x, y, 0.07));
    }
  }
  const ky = lidY - 14.5;
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d = (dx / 8.8) ** 2 + (dy / 6.5) ** 2;
      if (d <= 1.0) {
        let cv = 0.68 - dx * 0.045 - dy * 0.055;
        if (d < 0.4 && dx <= 0 && dy < 0) cv = 0.96;
        putB(cx + dx, ky + dy, sampleRamp(clayR, cv, cx + dx, ky + dy, 0.06));
      }
    }
  }
  // Tiny lid steam air-hole
  for (let dy = -1; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx / 4 + dy * dy / 3 <= 1.0) putB(cx + 15 + dx, lidY - 4 + dy, P.hole);
    }
  }

  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 118 ? P.outD : y < 74 ? P.outL : P.outM;
      }
    }
  }

  const steamBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    data.set(staticOut);

    // Glistening green tea teardrop swelling gently at spout tip
    const sw = 0.55 + 0.45 * Math.sin(p);
    const dx0 = cx - 55, dy0 = cy - 12 + sw * 4.5;
    const rX = 3.2 + sw * 1.4, rY = 4.4 + sw * 2.0;
    for (let dy = -Math.ceil(rY + 2); dy <= Math.ceil(rY + 2); dy++) {
      for (let dx = -Math.ceil(rX + 1); dx <= Math.ceil(rX + 1); dx++) {
        const taper = dy < 0 ? 1.0 + (dy / rY) * 0.58 : 1.0;
        const r = Math.hypot(dx / (rX * Math.max(0.25, taper)), dy / rY);
        if (r > 1.0) continue;
        const xi = Math.round(dx0 + dx), yi = Math.round(dy0 + dy);
        let tv = 0.55 - (dx / rX) * 0.25 - (dy / rY) * 0.28;
        if (dx < 0 && dy < 1 && r < 0.6) tv = 0.96;
        if (r > 0.78 && dy > 0) tv = 0.14;
        data[yi * S + xi] = sampleRamp(teaR, tv, xi, yi, 0.05);
      }
    }

    // Cute puffy steam wisps popping sequentially from lid air hole
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const prog = ((t / N) + k * 0.5) % 1;
      const py = (cy - 39) - prog * 44;
      if (py < 18) continue;
      const px = cx + 16 + Math.sin(prog * Math.PI * 2 + k) * 6.0;
      const r = prog < 0.28 ? 3.2 : (prog < 0.70 ? 5.6 : (1 - prog) * 16);
      const ri = Math.ceil(r + 0.5);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const xi = Math.round(px + dx), yi = Math.round(py + dy);
          if (xi < 6 || xi >= S - 6 || yi < 14 || yi >= cy - 30) continue;
          if (prog > 0.72 && bayer[yi & 3][xi & 3] > (1 - prog) * 56) continue;
          const sh = (dx < 0 && dy <= 0) || d < r * 0.52 ? 2 : 1;
          if (steamBuf[yi * S + xi] < sh) steamBuf[yi * S + xi] = sh;
        }
      }
    }
    for (let y = 12; y < cy - 26; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        if (steamBuf[i] === 2) data[i] = P.stCore;
        else if (steamBuf[i] === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 36) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kyusu_green_tea_hi;
},
function(){
const roasted_hojicha_hi = (() => {
  // ほうじ茶　12fps・48コマ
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
    outD: hex("#1c1414"), outM: hex("#403129"), outL: hex("#6e5747"),
    speckD: hex("#261c18"), speckL: hex("#a88b6e"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff")
  };
  const stoneR = makeRamp(["#2f241e", "#4e3c32", "#715847", "#95785f", "#bfa184"], 16);
  const teaR = makeRamp(["#57260f", "#8f4616", "#c47126", "#e8a544", "#fae08e"], 16);

  const cx = 80, rimY = 71, botY = 144;
  const rx = 43.0, ry = 17.8;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Foot ring
  for (let y = botY - 10; y <= botY; y++) {
    const v = (y - (botY - 10)) / 10;
    const hw = 28.5 - v * 1.8;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const arc = botY - 2 + 2.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > arc) continue;
      putB(x, y, sampleRamp(stoneR, 0.30 - u * 0.22 - (y > arc - 2 ? 0.16 : 0), x, y, 0.08));
    }
  }

  // Rustic dark earthy stoneware yunomi body
  for (let y = rimY; y <= botY - 7; y++) {
    const v = (y - rimY) / (botY - 7 - rimY);
    const hw = rx - v * 7.2 + Math.sin(v * Math.PI) * 3.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      let sv = 0.56 - u * 0.36 - v * 0.12;
      if (v > 0.34 && v < 0.44) sv += 0.16; // brushed glaze band
      if (u > -0.68 && u < -0.46 && v > 0.16 && v < 0.72) {
        sv = Math.max(sv, 0.84 + (1 - Math.abs(u + 0.57) / 0.11) * 0.14);
      }
      if (v > 0.85) sv -= 0.24;
      let col = sampleRamp(stoneR, sv, x, y, 0.08);
      const h = hash2(x, y);
      if (h > 0.982 && Math.abs(u) < 0.85) col = P.speckL;
      else if (h < 0.025 && Math.abs(u) < 0.85) col = P.speckD;
      putB(x, y, col);
    }
  }

  // Rim ellipse
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.72) {
        let sv = 0.88 - (nx > 0.25 ? (nx - 0.25) * 0.44 : 0) - (ny > 0.3 ? 0.18 : 0);
        if (d > 0.92 && ny > 0.1) sv -= 0.24;
        if (d < 0.77 && ny < 0) sv -= 0.20;
        putB(x, y, sampleRamp(stoneR, sv, x, y, 0.07));
      } else if (d < 0.72 && d >= 0.60) {
        putB(x, y, sampleRamp(stoneR, ny < 0 ? 0.22 : 0.48 - nx * 0.15, x, y, 0.06));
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

  const sRx = 34.8, sRy = 14.2;
  const steamBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const ringR = 0.22 + 0.30 * (0.5 + 0.5 * Math.sin(p));
    data.set(staticOut);

    // Clear amber roasted hojicha tea with gently breathing light ring
    for (let y = Math.round(rimY - sRy); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let tv = 0.52 - nx * 0.22 - ny * 0.12;
        if (r > 0.85 || ny < -0.58) tv -= 0.30;
        const dR = Math.abs(r - ringR);
        if (dR < 0.08 && r < 0.72) tv += 0.42 * (1 - dR / 0.08);
        const gx = (nx + 0.34) / 0.24, gy = (ny - 0.14) / 0.22;
        if (gx * gx + gy * gy < 1.0) tv = Math.max(tv, 0.90);
        data[y * S + x] = sampleRamp(teaR, tv, x, y, 0.07);
      }
    }

    // Two fragrant rising steam ribbons
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.45) % 1;
      const bx = cx + (k === 0 ? -15 : 13);
      for (let i = 0; i <= 34; i++) {
        const s = i / 34;
        const py = rimY - 12 - s * 46;
        if (py < 14) continue;
        const px = bx + Math.sin(s * 4.8 - phase * Math.PI * 2 + k * 1.6) * 5.5;
        const thick = (s < 0.14 || s > 0.82) ? 1.6 : 2.6;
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
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 32) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_hojicha_hi;
},
function(){
const barley_tea_hi = (() => {
  // 麦茶　12fps・48コマ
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
    outD: hex("#201820"), outM: hex("#453f52"), outL: hex("#6e91ad"),
    white: hex("#fcfeff"), iceEdge: hex("#729ab8")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const teaR = makeRamp(["#522810", "#824518", "#b46c2a", "#d99a4e", "#f0cb82"], 14);
  const iceR = makeRamp(["#9cc4de", "#c8e6f7", "#ebf8ff", "#ffffff"], 10);

  const cx = 80, topY = 28, botY = 143, liqY = 48, ry = 16.0;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 41.5 + Math.sin(v * Math.PI) * 7.8 - v * 6.5;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const hwTop = halfW(topY);

  // Back rim opening
  for (let y = Math.round(topY - ry); y <= Math.round(topY + 3); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && ny <= 0.14) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, d > 0.80 ? 0.88 : 0.50 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  // Slightly rounded tumbler glass + cool luminous mugicha
  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4 + 8.0 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (y > botArc - 10.0) {
        let gv = 0.38 + (1 - Math.abs(u)) * 0.32;
        if (y > botArc - 4.0) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
        continue;
      }
      if (Math.abs(u) > 0.89) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
        continue;
      }
      if (y < liqY) {
        baseCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
        continue;
      }
      const depth = (y - liqY) / (botArc - 10.0 - liqY);
      let tv = 0.58 - u * 0.38 - depth * 0.26;
      if (u > -0.64 && u < -0.24 && depth > 0.12 && depth < 0.78) tv += 0.22;
      baseCol[i] = sampleRamp(teaR, tv, x, y, 0.07);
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
        workCol[i] = lerpColor(workCol[i], col, py > liqY + 2 ? 0.60 : 0.88);
        workOcc[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Two tilting translucent ice cubes
    drawIce(cx - 14.0, 56 + Math.sin(p) * 3.2, 16.5, 0.24 + Math.sin(p) * 0.12);
    drawIce(cx + 14.0, 61 + Math.cos(p) * 3.5, 16.5, -0.26 + Math.cos(p) * 0.12);

    // Liquid top ellipse
    const hwL = halfW(liqY) - 4.2;
    for (let y = Math.round(liqY - 12.2); y <= Math.round(liqY + 12.2); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 11.6;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.72) {
          workCol[y * S + x] = sampleRamp(teaR, ny < 0 ? 0.18 : 0.88, x, y, 0.05);
        }
      }
    }

    // Front rim lip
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

    // Vertical left specular streak
    for (let y = topY + 14; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.69);
      for (let w = 0; w < 4; w++) {
        if (y < 104 || y > 111) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.80 : 0.40);
        }
      }
    }

    // Single crisp water droplet sliding down outer right side
    const dp = ((t + 12) % N) / N;
    if (dp < 0.88) {
      const dY = 53 + (dp / 0.88) * 74;
      const dX = cx + halfW(dY) * 0.56;
      for (let dy = -4; dy <= 5; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const r = Math.hypot(dx / 3.0, (dy - 0.5) / 4.0);
          if (r > 1.0) continue;
          const xi = Math.round(dX + dx), yi = Math.round(dY + dy);
          const i = yi * S + xi;
          if (dx < 0 && dy < 1) workCol[i] = P.white;
          else if (r > 0.72 && dy > 0) workCol[i] = glassR[2];
          else workCol[i] = lerpColor(workCol[i], glassR[9], 0.68);
        }
      }
      if (dp > 0.08) workCol[Math.round(dY - 8) * S + Math.round(dX)] = glassR[9];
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
return barley_tea_hi;
},
function(){
const matcha_bowl_hi = (() => {
  // 立てた抹茶　12fps・48コマ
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
    outD: hex("#16121a"), outM: hex("#302a36"), outL: hex("#574f5e"),
    bubbleHi: hex("#dbf4b8"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff")
  };
  const rakuR = makeRamp(["#221d26", "#3b3340", "#59505e", "#7e7482", "#b0a5b3"], 14);
  const foamR = makeRamp(["#1f5425", "#347b33", "#5ba643", "#94d468", "#d2f0a8"], 16);

  const cx = 80, rimY = 80, botY = 143;
  const rx = 57.5, ry = 23.8;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Low broad unglazed foot ring
  for (let y = botY - 8; y <= botY; y++) {
    const v = (y - (botY - 8)) / 8;
    const hw = 31.5 - v * 1.4;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(rakuR, 0.30 - u * 0.22 - (y > botY - 2 ? 0.16 : 0), x, y, 0.08));
    }
  }

  // Hand-shaped matte black Raku chawan body
  for (let y = rimY - 2; y <= botY - 5; y++) {
    const v = clamp((y - rimY) / (botY - 5 - rimY), 0, 1);
    const wobble = Math.sin(v * 6.5) * 1.8;
    const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 2.5)), 0.42);
    const hw = 31.5 + (rx - 31.5) * curve + wobble;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const facet = (smoothNoise(x * 0.14, y * 0.14) - 0.5) * 0.22;
      let rv = 0.48 - u * 0.32 - v * 0.16 + facet;
      if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) {
        rv = Math.max(rv, 0.80 + (1 - Math.abs(u + 0.56) / 0.12) * 0.18);
      }
      if (v > 0.85) rv -= 0.24;
      putB(x, y, sampleRamp(rakuR, rv, x, y, 0.08));
    }
  }

  // Undulating hand-built rim lip
  for (let y = Math.round(rimY - ry - 5); y <= Math.round(rimY + ry + 5); y++) {
    for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
      const nx = (x - cx) / rx;
      const rimWave = Math.sin(nx * 5.2) * 0.07;
      const ny = (y - rimY) / ry - rimWave;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.74) {
        let rv = 0.78 - (nx > 0.2 ? (nx - 0.2) * 0.45 : 0) - (ny > 0.3 ? 0.18 : 0);
        if (ny < -0.35 && nx < 0.15) rv = 0.94;
        if (d > 0.91 && ny > 0.12) rv -= 0.26;
        putB(x, y, sampleRamp(rakuR, rv, x, y, 0.07));
      } else if (d < 0.74 && d >= 0.64) {
        putB(x, y, sampleRamp(rakuR, ny < 0 ? 0.22 : 0.44 - nx * 0.14, x, y, 0.06));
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
        staticOut[i] = y > 120 ? P.outD : y < 70 ? P.outL : P.outM;
      }
    }
  }

  const sRx = 47.0, sRy = 18.8;
  const microBubbles = [];
  for (let i = 0; i < 64; i++) {
    const ang = hash2(i, 3) * Math.PI * 2;
    const rad = Math.sqrt(hash2(i, 7)) * 0.88;
    microBubbles.push([Math.cos(ang) * sRx * rad, Math.sin(ang) * sRy * rad, hash2(i, 19) > 0.78 ? 2 : 1]);
  }
  const steamBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const puff = 0.5 + 0.5 * Math.sin(p);
    data.set(staticOut);

    // Vibrant whisked jade matcha microfoam gently breathing at center
    for (let y = Math.round(rimY - sRy - 2); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const micro = (smoothNoise(x * 0.28, y * 0.28) - 0.5) * 0.14;
        let fv = 0.60 + (1 - r) * 0.20 - nx * 0.10 - ny * 0.08 + micro;
        if (r > 0.86) fv = 0.14 + (1 - r) * 2.0;
        else if (r > 0.72) fv -= 0.16;
        const mound = Math.max(0, 1 - r / (0.48 + puff * 0.08));
        fv += mound * 0.16;
        data[y * S + x] = sampleRamp(foamR, fv, x, y, 0.08);
      }
    }
    for (const [bx, by, sz] of microBubbles) {
      const r = Math.hypot(bx / sRx, by / sRy);
      const lift = r < 0.44 ? Math.round((1 - r / 0.44) * puff * 2.0) : 0;
      const xi = Math.round(cx + bx), yi = Math.round(rimY + by - lift);
      data[yi * S + xi] = lerpColor(data[yi * S + xi], P.bubbleHi, 0.65);
      if (sz === 2) {
        data[yi * S + xi + 1] = lerpColor(data[yi * S + xi + 1], foamR[13], 0.55);
      }
    }

    // Subtle delicate curling steam wisp
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 32; i++) {
      const s = i / 32;
      const py = rimY - 20 - s * 42;
      if (py < 18) continue;
      const px = cx - 8 + Math.sin(s * 4.5 - prog * Math.PI * 2) * 6.5;
      const thick = s < 0.2 || s > 0.72 ? 1.5 : 2.3;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= thick * thick) {
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (xi >= 6 && xi < S - 6 && yi >= 14 && yi < rimY - 10) {
              if (s > 0.65 && bayer[yi & 3][xi & 3] > (1 - s) * 48) continue;
              const sh = dx < 0 && dy <= 0 ? 2 : 1;
              if (steamBuf[yi * S + xi] < sh) steamBuf[yi * S + xi] = sh;
            }
          }
        }
      }
    }
    for (let y = 12; y < rimY - 6; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        if (steamBuf[i] === 2) data[i] = P.stCore;
        else if (steamBuf[i] === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 36) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return matcha_bowl_hi;
},
function(){
const herbal_tea_cup_hi = (() => {
  // ハーブティー　12fps・48コマ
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
    outD: hex("#28141e"), outM: hex("#572f42"), outL: hex("#7294ad"),
    white: hex("#fcfeff"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const rubyR = makeRamp(["#5c0b1d", "#96122c", "#ca2042", "#eb4664", "#fc8c9e"], 16);
  const petalR = makeRamp(["#7a0c28", "#c21b3e", "#ed3e5c", "#ffa6b6"], 10);

  const cx = 71, rimY = 78, botY = 140;
  const rx = 49.0, ry = 21.2;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Graceful delicate glass handle on right
  const hx = cx + 47, hy = rimY + 27;
  for (let dy = -21; dy <= 21; dy++) {
    for (let dx = -10; dx <= 26; dx++) {
      const dO = (dx / 20.0) ** 2 + (dy / 19.2) ** 2;
      const dI = ((dx - 0.8) / 11.2) ** 2 + (dy / 11.0) ** 2;
      if (dO <= 1.0 && dI >= 1.0 && dx > -8) {
        let gv = 0.62 - (dy / 21) * 0.34 - (dx / 26) * 0.22;
        if (dy < -9 && dO < 0.85 && dx > 0) gv = 0.94;
        if (dI < 1.24 && dy < 4) gv -= 0.20;
        if (dO > 0.90 && dy > 2) gv -= 0.22;
        putB(hx + dx, hy + dy, sampleRamp(glassR, gv, hx + dx, hy + dy, 0.06));
      }
    }
  }

  // Short clear glass foot ring
  for (let y = botY - 8; y <= botY; y++) {
    const v = (y - (botY - 8)) / 8;
    const hw = 24.0 - v * 1.4;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(glassR, 0.56 - u * 0.32 - (y > botY - 2 ? 0.24 : 0), x, y, 0.06));
    }
  }

  // Clear glass teacup bowl filled with glowing ruby hibiscus tea
  for (let y = rimY; y <= botY - 5; y++) {
    const v = (y - rimY) / (botY - 5 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = 24.0 + (rx - 24.0) * curve;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 0.90) {
        putB(x, y, sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05));
        continue;
      }
      if (y > botY - 12.0) {
        let gv = 0.40 + (1 - Math.abs(u)) * 0.32;
        if (y > botY - 8.0) gv -= 0.22;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        putB(x, y, sampleRamp(glassR, gv, x, y, 0.06));
        continue;
      }
      let rv = 0.54 - u * 0.36 - v * 0.26;
      if (u > -0.64 && u < -0.26 && v > 0.22 && v < 0.68) rv += 0.24;
      putB(x, y, sampleRamp(rubyR, rv, x, y, 0.07));
    }
  }

  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 116 ? P.outD : y < 68 ? P.outL : P.outM;
      }
    }
  }

  const sRx = 42.0, sRy = 17.0;
  const petals = [
    { rad: 0.42, a0: 0.4, tilt: 0.3 },
    { rad: 0.56, a0: 2.3, tilt: -0.5 },
    { rad: 0.34, a0: 4.1, tilt: 1.1 }
  ];
  const steamBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    data.set(staticOut);

    // Liquid surface ellipse
    for (let y = Math.round(rimY - sRy); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let rv = 0.62 - nx * 0.24 - ny * 0.14;
        if (r2 > 0.78 || ny < -0.58) rv -= 0.32;
        const gx = (nx + 0.34) / 0.26, gy = (ny - 0.10) / 0.24;
        if (gx * gx + gy * gy < 1.0) rv = Math.max(rv, 0.90);
        data[y * S + x] = sampleRamp(rubyR, rv, x, y, 0.07);
      }
    }

    // Three delicate red hibiscus flower petals slowly orbiting
    for (const pt of petals) {
      const ang = pt.a0 + p * 0.5;
      const px = cx + Math.cos(ang) * sRx * pt.rad;
      const py = rimY + Math.sin(ang) * sRy * pt.rad;
      const ca = Math.cos(pt.tilt + p * 0.25), sa = Math.sin(pt.tilt + p * 0.25);
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const u = (dx * ca + dy * sa) / 6.8;
          const v = (-dx * sa + dy * ca) / 3.4;
          const heart = Math.sin(u * 2.2) * 0.25;
          if (u * u + (v - heart) ** 2 > 1.0) continue;
          const xi = Math.round(px + dx), yi = Math.round(py + dy);
          let pv = 0.60 - v * 0.38 - u * 0.16;
          if (u * u + (v - heart) ** 2 > 0.74) pv = 0.16;
          data[yi * S + xi] = sampleRamp(petalR, pv, xi, yi, 0.05);
        }
      }
    }

    // Front clear glass rim lip
    for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.79) {
          data[y * S + x] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72 - (nx - 0.25) * 0.22, x, y, 0.04);
        }
      }
    }

    // Curved specular glass streak on bowl
    for (let y = rimY + 15; y <= botY - 18; y++) {
      const v = (y - rimY) / (botY - 5 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = 24.0 + (rx - 24.0) * curve;
      const lx = Math.round(cx - hw * 0.68);
      for (let w = 0; w < 4; w++) {
        if (y < 110 || y > 116) {
          const i = y * S + lx + w;
          data[i] = lerpColor(data[i], P.white, w === 1 || w === 2 ? 0.78 : 0.36);
        }
      }
    }

    // Thin curling steam ribbon
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 36; i++) {
      const s = i / 36;
      const py = rimY - 16 - s * 44;
      if (py < 16) continue;
      const px = cx - 4 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 6.8;
      const thick = s < 0.16 || s > 0.80 ? 1.6 : 2.8;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= thick * thick) {
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (xi >= 6 && xi < S - 6 && yi >= 14 && yi < rimY - 6) {
              if (s > 0.78 && bayer[yi & 3][xi & 3] > (1 - s) * 72) continue;
              const sh = dx < 0 && dy <= 0 ? 2 : 1;
              if (steamBuf[yi * S + xi] < sh) steamBuf[yi * S + xi] = sh;
            }
          }
        }
      }
    }
    for (let y = 12; y < rimY - 4; y++) {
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
return herbal_tea_cup_hi;
},
function(){
const oolong_tea_glass_hi = (() => {
  // 烏龍茶　12fps・48コマ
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
    outD: hex("#201216"), outM: hex("#4d2d34"), outL: hex("#6c90ad"),
    white: hex("#fcfeff"), iceEdge: hex("#729ab8")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const oolongR = makeRamp(["#38100a", "#681f10", "#9e371a", "#cf6328", "#f0a04a"], 16);
  const iceR = makeRamp(["#98bed6", "#c6e4f6", "#ebf8ff", "#ffffff"], 10);

  const cx = 80, topY = 20, botY = 143, liqY = 38, ry = 10.2;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 32.5 - v * 5.0;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const hwTop = halfW(topY);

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

  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.5 + 5.6 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (y > botArc - 10.0) {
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
      const depth = (y - liqY) / (botArc - 10.0 - liqY);
      let tv = 0.52 - u * 0.36 - depth * 0.26;
      if (u > -0.68 && u < -0.30 && depth > 0.12 && depth < 0.78) tv += 0.26;
      baseCol[i] = sampleRamp(oolongR, tv, x, y, 0.07);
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
        let iv = 0.60 - u * 0.26 - v * 0.26;
        if (db > 0.26 && u + v > 0) iv -= 0.26;
        if (u < -0.15 && v < -0.15 && db < 0.28) iv = 0.96;
        const col = db > 0.32 ? (sub ? oolongR[11] : P.iceEdge) : sampleRamp(iceR, iv, px, py, 0.06);
        workCol[i] = lerpColor(workCol[i], col, sub ? 0.48 : 0.72);
        workOcc[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Shifting amber reflection glint along right glass edge
    const glintY = 68 + Math.sin(p) * 24;
    for (let y = Math.round(glintY - 11); y <= Math.round(glintY + 11); y++) {
      if (y <= liqY + 8 || y >= botY - 14) continue;
      const hw = halfW(y);
      const a = 1 - Math.abs(y - glintY) / 11;
      for (let dx = -3; dx <= 0; dx++) {
        const i = y * S + Math.round(cx + hw * 0.80 + dx);
        workCol[i] = lerpColor(workCol[i], oolongR[15], a * 0.72);
      }
    }

    // Three ice cubes gently bobbing and tapping
    drawIce(cx - 10.0, 52 + Math.sin(p) * 3.0, 14.5, 0.25 + Math.sin(p) * 0.08, false);
    drawIce(cx + 9.2, 58 + Math.cos(p) * 2.8, 14.2, -0.28 + Math.cos(p) * 0.08, false);
    drawIce(cx - 1.0, 86 + Math.sin(p + 1.8) * 2.8, 14.0, 0.14 - Math.sin(p) * 0.06, true);

    // Liquid top ellipse with traveling amber rim shimmer
    const hwL = halfW(liqY) - 4.0;
    const shX = Math.sin(p) * 0.55;
    for (let y = Math.round(liqY - 7.8); y <= Math.round(liqY + 7.8); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 7.4;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.70) {
          const isAmber = Math.abs(nx - shX) < 0.35 && ny > 0;
          workCol[y * S + x] = isAmber ? oolongR[15] : oolongR[3];
        }
      }
    }

    // Front rim lip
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

    // Left glass specular band
    for (let y = topY + 12; y <= botY - 16; y++) {
      const hw = halfW(y);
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
          data[i] = y > 114 ? P.outD : y < 34 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oolong_tea_glass_hi;
},
function(){
const plain_melon_soda_hi = (() => {
  // メロンソーダ　12fps・48コマ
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
    outD: hex("#12221c"), outM: hex("#265242"), outL: hex("#6c97ad"),
    white: hex("#fcfeff"), iceEdge: hex("#72aca2"), fizHi: hex("#b6ffd2")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const sodaR = makeRamp(["#095932", "#0f9452", "#24cc76", "#64eba0", "#b8ffcf"], 16);
  const iceR = makeRamp(["#9ad8d0", "#c9f0ea", "#eefffc", "#ffffff"], 10);

  const cx = 80, topY = 20, botY = 143, liqY = 39, ry = 10.6;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 34.0 - v * 5.2;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const hwTop = halfW(topY);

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

  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.5 + 5.6 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (y > botArc - 10.0) {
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
      const depth = (y - liqY) / (botArc - 10.0 - liqY);
      let sv = 0.56 - u * 0.34 - depth * 0.24;
      if (u > -0.60 && u < -0.16 && depth > 0.12 && depth < 0.78) sv += 0.24;
      baseCol[i] = sampleRamp(sodaR, sv, x, y, 0.07);
    }
  }

  const bubbles = [
    [-16, 0, 1, 2], [7, 6, 1, 1], [-5, 12, 2, 2], [14, 18, 1, 1],
    [-12, 24, 2, 1], [3, 30, 1, 2], [18, 36, 1, 1], [-18, 41, 1, 1],
    [10, 9, 2, 1], [-2, 21, 1, 2], [12, 29, 2, 1], [-9, 38, 1, 2],
    [1, 15, 2, 1], [-14, 33, 1, 1], [16, 44, 1, 1], [6, 3, 2, 1]
  ];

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
        const col = db > 0.32 ? P.iceEdge : sampleRamp(iceR, iv, px, py, 0.05);
        workCol[i] = lerpColor(workCol[i], col, u < -0.1 && v < -0.1 ? 0.94 : (py > liqY + 2 ? 0.76 : 0.92));
        workOcc[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Two bobbing crystalline ice cubes
    drawIce(cx - 10.0, 54 + Math.sin(p) * 2.8, 15.0, 0.22 + Math.sin(p) * 0.08);
    drawIce(cx + 9.8, 67 + Math.cos(p) * 3.0, 14.5, -0.24 + Math.cos(p) * 0.08);

    // Fizzy emerald top meniscus ellipse
    const hwL = halfW(liqY) - 4.0;
    for (let y = Math.round(liqY - 8.2); y <= Math.round(liqY + 8.2); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 7.8;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) workCol[y * S + x] = sampleRamp(sodaR, d > 0.72 ? 0.92 : 0.72 - nx * 0.16, x, y, 0.05);
      }
    }

    // Continuous effervescent rising white bubbles & popping fizz at surface
    for (const [bx0, off, sp, sz] of bubbles) {
      const u = ((t * sp + off) % N) / N;
      const by = Math.round((botY - 17) - u * (botY - 17 - liqY));
      const bx = Math.round(cx + bx0 + Math.sin(u * Math.PI * 4 + off) * 2.4);
      if (u < 0.92) {
        workCol[by * S + bx] = P.white;
        if (sz === 2) {
          workCol[by * S + bx + 1] = P.fizHi;
          workCol[(by + 1) * S + bx] = P.fizHi;
          workCol[(by + 1) * S + bx + 1] = sodaR[10];
        }
      } else {
        const py = liqY - 2;
        workCol[py * S + bx - 2] = P.white;
        workCol[py * S + bx + 2] = P.white;
        workCol[(py - 2) * S + bx] = P.fizHi;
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
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Left glass specular gleam streak
    for (let y = topY + 12; y <= botY - 16; y++) {
      const hw = halfW(y);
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
          data[i] = y > 114 ? P.outD : y < 34 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plain_melon_soda_hi;
},
function(){
const blue_cream_soda_hi = (() => {
  // ブルークリームソーダ　12fps・48コマ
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
    outD: hex("#161a2a"), outM: hex("#2d4c6e"), outL: hex("#6388a8"),
    white: hex("#fcfeff"), fizHi: hex("#c2f2ff"),
    stem0: hex("#326925"), stem1: hex("#579f3e")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const sodaR = makeRamp(["#0f5da1", "#2094dc", "#4ec1f5", "#9ae2ff", "#dcf7ff"], 14);
  const vanR = makeRamp(["#a69274", "#ccb998", "#ebdcc0", "#faf3e2", "#fffef6"], 14);
  const chR = makeRamp(["#6e0d1a", "#b81a2c", "#e83448", "#ff7684", "#ffd6db"], 12);

  const cx = 80, topY = 64, bowlBot = 122;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Footed glass stem & wide base
  for (let y = bowlBot; y <= 134; y++) {
    const hw = 10.0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(glassR, 0.56 - u * 0.34, x, y, 0.05));
    }
  }
  for (let y = 134; y <= 143; y++) {
    const v = (y - 134) / 9;
    const hw = 14.0 + v * 19.0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(glassR, 0.62 - u * 0.34 - (y > 140 ? 0.24 : 0), x, y, 0.06));
    }
  }

  // Flared clear glass bowl filled with sky-blue soda
  for (let y = topY; y <= bowlBot; y++) {
    const v = (y - topY) / (bowlBot - topY);
    const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.36);
    const hw = 35.5 * (0.48 + 0.52 * curve);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 0.88) {
        putB(x, y, sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05));
        continue;
      }
      if (y > bowlBot - 8.5) {
        let gv = 0.38 + (1 - Math.abs(u)) * 0.32;
        if (y > bowlBot - 3.6) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.92;
        putB(x, y, sampleRamp(glassR, gv, x, y, 0.06));
        continue;
      }
      let sv = 0.56 - u * 0.34 - v * 0.24;
      if (u > -0.60 && u < -0.22 && v > 0.14 && v < 0.74) sv += 0.24;
      putB(x, y, sampleRamp(sodaR, sv, x, y, 0.07));
    }
  }

  const bubbles = [
    [-16, 0], [7, 9], [-5, 17], [14, 25], [-12, 33], [3, 41], [18, 13], [-18, 28], [10, 5], [-8, 21]
  ];
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bob = Math.sin(p) * 2.8;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Rising fizzy soda bubbles
    for (let k = 0; k < bubbles.length; k++) {
      const [bx0, off] = bubbles[k];
      const u = ((t + off) % N) / N;
      const by = Math.round((bowlBot - 12) - u * (bowlBot - 12 - topY - 4));
      const bx = Math.round(cx + bx0 + Math.sin(u * Math.PI * 3 + off) * 2.0);
      if (Math.abs(bx - cx) < 25) {
        workCol[by * S + bx] = P.white;
        if (k % 2 === 0) workCol[by * S + bx + 1] = P.fizHi;
      }
    }

    // Crisp front glass rim lip
    const hwTop = 35.5;
    for (let y = topY - 9; y <= topY + 10; y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / 9.2;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && ny > -0.1) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.2 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Plump sculpted vanilla ice cream scoop gently bobbing
    const sy = 51.0 + bob;
    const srx = 26.5, sry = 24.0;
    for (let y = Math.round(sy - sry - 1); y <= Math.round(sy + sry + 3); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - sy) / sry;
        const skirt = ny > 0.3 ? Math.sin(nx * 10.5) * 0.08 : 0;
        const d = nx * nx + ny * ny;
        if (d > 1.0 + skirt) continue;
        const ridge = Math.sin(nx * 5.0 + ny * 4.2) * 0.14;
        let vv = 0.66 - nx * 0.26 - ny * 0.24 + ridge;
        if (nx > -0.56 && nx < -0.16 && ny > -0.72 && ny < -0.26) vv = Math.max(vv, 0.95);
        if (ny > 0.55) vv -= 0.20;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(vanR, vv, x, y, 0.07);
      }
    }

    // Glossy bright red maraschino cherry + graceful curved green stem
    const chx = cx + 10.5, chy = sy - 23.0;
    const chR = 9.2;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const r = Math.hypot(dx, dy) / chR;
        if (r > 1.0) continue;
        let cv = 0.56 - (dx / chR) * 0.34 - (dy / chR) * 0.30;
        if (Math.hypot(dx + 3.2, dy + 3.2) < 2.6) cv = 0.98;
        if (r > 0.85 && dx + dy > 0) cv -= 0.26;
        const i = Math.round(chy + dy) * S + Math.round(chx + dx);
        workOcc[i] = 1;
        workCol[i] = sampleRamp(chR, cv, Math.round(chx + dx), Math.round(chy + dy), 0.05);
      }
    }
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const sx = Math.round(chx + u * 13.0);
      const sy2 = Math.round(chy - 8.0 - Math.sin(u * 2.2) * 10.5 - u * 1.5);
      for (let w = 0; w <= 1; w++) {
        const i = (sy2 + w) * S + sx;
        workOcc[i] = 1;
        workCol[i] = w === 0 ? P.stem1 : P.stem0;
      }
    }

    // Vertical glass highlight streak
    for (let y = topY + 11; y <= bowlBot - 15; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.36);
      const hw = 35.5 * (0.48 + 0.52 * curve);
      const lx = Math.round(cx - hw * 0.68);
      for (let w = 0; w < 3; w++) {
        const i = y * S + lx + w;
        workCol[i] = lerpColor(workCol[i], P.white, w === 1 ? 0.82 : 0.42);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 112 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_cream_soda_hi;
},
function(){
const berry_smoothie_hi = (() => {
  // ベリースムージー　12fps・48コマ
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
    outD: hex("#22101e"), outM: hex("#4c2644"), outL: hex("#7290ad"),
    white: hex("#fcfeff"), seed: hex("#47102c"), crown: hex("#1a1630")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const berryR = makeRamp(["#4a1233", "#821f52", "#b83a73", "#e072a4", "#f8bdd5"], 16);
  const blueR = makeRamp(["#1b1d45", "#323c7d", "#5568b5", "#8da4e2", "#ccd9fa"], 12);
  const strawR = makeRamp(["#9eabc2", "#cfd7e8", "#eceff5", "#fffdf9"], 10);

  const cx = 80, topY = 50, botY = 143, ry = 13.5;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 40.5 - v * 9.0 + Math.sin(v * Math.PI) * 3.2;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const hwTop = halfW(topY);

  // Back glass rim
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

  // Clear cup filled with rich velvety berry smoothie
  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.5 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (y > botArc - 9.0) {
        let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
        if (y > botArc - 3.8) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
        continue;
      }
      if (Math.abs(u) > 0.88) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
        continue;
      }
      const swirl = Math.sin(y * 0.16 + u * 2.8) * 0.14;
      let bv = 0.46 - u * 0.32 - ((y - topY) / (botY - topY)) * 0.22 + swirl;
      let col = sampleRamp(berryR, bv, x, y, 0.08);
      if (hash2(x, y) > 0.978 && Math.abs(u) < 0.78) col = P.seed;
      baseCol[i] = col;
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawBlueberry(bx, by) {
    const r = 9.5;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy) / r;
        if (d > 1.0) continue;
        let bv = 0.56 - (dx / r) * 0.32 - (dy / r) * 0.30;
        if (Math.hypot(dx + 3.0, dy + 3.0) < 2.6) bv = 0.96;
        if (d > 0.85 && dx + dy > 0) bv -= 0.24;
        const xi = Math.round(bx + dx), yi = Math.round(by + dy);
        workOcc[yi * S + xi] = 1;
        workCol[yi * S + xi] = sampleRamp(blueR, bv, xi, yi, 0.06);
      }
    }
    // Star crown dimple
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 2) {
          workCol[Math.round(by - 4 + dy) * S + Math.round(bx + 2 + dx)] = P.crown;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Creamy mounded smoothie top surface with drifting glossy sheen
    const sheenX = -0.25 + Math.sin(p) * 0.28;
    const srx = hwTop - 4.5, sry = 12.0;
    for (let y = Math.round(topY - sry); y <= Math.round(topY + sry + 2); y++) {
      for (let x = Math.round(cx - srx); x <= Math.round(cx + srx); x++) {
        const nx = (x - cx) / srx, ny = (y - (topY + 2)) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let bv = 0.62 - nx * 0.24 - ny * 0.16;
        if (d > 0.80) bv -= 0.30;
        const gd = ((nx - sheenX) / 0.28) ** 2 + ((ny + 0.08) / 0.26) ** 2;
        if (gd < 1.0 && d < 0.78) bv = Math.max(bv, 0.84 + (1 - gd) * 0.16);
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(berryR, bv, x, y, 0.07);
      }
    }

    // Two plump blueberries gently wobbling on top
    drawBlueberry(cx - 11.5, topY - 4.5 + Math.sin(p) * 2.0);
    drawBlueberry(cx + 3.5, topY - 2.0 + Math.cos(p + 0.6) * 2.0);

    // Thick white angled straw emerging cleanly from top right
    for (let y = 16; y <= topY + 4; y++) {
      const sx = cx + 21 - (y - 16) * 0.25;
      for (let w = -5; w <= 5; w++) {
        const xi = Math.round(sx + w);
        const i = y * S + xi;
        workOcc[i] = 1;
        let sv = 0.72 - (w / 5) * 0.42;
        if (y === 16 && Math.abs(w) <= 3) sv = 0.18;
        workCol[i] = sampleRamp(strawR, sv, xi, y, 0.05);
      }
    }

    // Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && ny > 0.05) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Left glass vertical specular gleam streak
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
          data[i] = y > 114 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return berry_smoothie_hi;
},
function(){
const green_smoothie_hi = (() => {
  // グリーンスムージー　12fps・48コマ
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
    outD: hex("#162218"), outM: hex("#325034"), outL: hex("#6e90ad"),
    white: hex("#fcfeff"), seed: hex("#202220"), herb: hex("#2c661c")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const greenR = makeRamp(["#2f691e", "#569c2e", "#87c946", "#bce676", "#e4f7b0"], 16);
  const peelR = makeRamp(["#4f3218", "#7c522c", "#9c6d40"], 6);
  const kiwiCore = hex("#edf7cc");
  const strawR = makeRamp(["#8c6233", "#ba8d52", "#e0bc7e", "#f5dbac"], 8);

  const cx = 80, topY = 39, botY = 143, liqY = 58;
  function jarHW(y) {
    if (y < 51) return 31.5;
    if (y < 66) {
      const t = (y - 51) / 15;
      return 31.5 + Math.sin(t * Math.PI * 0.5) * 8.5;
    }
    if (y <= 136) return 40.0;
    return Math.max(0, 40.0 - (y - 136) * 4.0);
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawKiwi(kx, ky) {
    const r = 22.5;
    for (let dy = -23; dy <= 10; dy++) {
      for (let dx = -23; dx <= 23; dx++) {
        const rx = dx * 0.90 + dy * 0.43;
        const ry = -dx * 0.43 + dy * 0.90;
        if (ry > 3.2) continue;
        const d = Math.hypot(rx, ry);
        if (d > r) continue;
        const xi = Math.round(kx + dx), yi = Math.round(ky + dy);
        workOcc[yi * S + xi] = 1;
        if (d > r - 3.4) {
          workCol[yi * S + xi] = sampleRamp(peelR, 0.55 - rx / r * 0.28 + (hash2(xi, yi) - 0.5) * 0.35, xi, yi, 0.08);
        } else if (d < 7.2) {
          workCol[yi * S + xi] = kiwiCore;
        } else {
          const ang = Math.atan2(ry, rx);
          const spoke = Math.abs(Math.sin(ang * 12));
          let gv = 0.58 + (1 - d / r) * 0.24 - spoke * 0.14;
          if (d < 12.2 && d > 8.8 && spoke < 0.28) {
            workCol[yi * S + xi] = P.seed;
          } else {
            workCol[yi * S + xi] = sampleRamp(greenR, gv, xi, yi, 0.06);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Mason jar glass & rippling bright meadow-green smoothie
    for (let y = topY; y <= botY; y++) {
      const hw = jarHW(y);
      if (hw < 1) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.5 + 5.8 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 9.0) {
          let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 3.8) gv -= 0.24;
          else if (u < -0.10 && u > -0.58) gv = 0.90;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
          continue;
        }
        if (Math.abs(u) > 0.89) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        const wave = Math.sin(u * 4.2 + p) * 2.4;
        if (y < liqY + wave) {
          let gv = 0.60 - u * 0.24;
          if (Math.abs(y - 44) < 1.5 || Math.abs(y - 51) < 1.5) gv = u < 0.2 ? 0.92 : 0.32;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.05);
          continue;
        }
        const depth = (y - liqY) / (botArc - 9.0 - liqY);
        let sv = 0.56 - u * 0.32 - depth * 0.22;
        if (y < liqY + wave + 5.5) sv = Math.max(sv, 0.84 - u * 0.14);
        let col = sampleRamp(greenR, sv, x, y, 0.07);
        if (hash2(x, y) > 0.988 && Math.abs(u) < 0.80) col = lerpColor(col, P.herb, 0.65);
        workCol[i] = col;
      }
    }

    // 2. Screw-thread jar rim collar rings
    for (const ty of [39, 46, 53]) {
      for (let x = Math.round(cx - 33.2); x <= Math.round(cx + 33.2); x++) {
        const u = (x - cx) / 33.2;
        for (let dy = 0; dy <= 3; dy++) {
          const i = (ty + dy) * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, dy >= 2 ? 0.28 : 0.86 - u * 0.24, x, ty + dy, 0.04);
        }
      }
    }

    // 3. Bamboo-tan straw leaning out top right
    for (let y = 16; y <= 55; y++) {
      const sx = cx + 18 - (y - 16) * 0.24;
      for (let w = -3; w <= 3; w++) {
        const xi = Math.round(sx + w);
        const i = y * S + xi;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(strawR, 0.68 - (w / 3) * 0.42, xi, y, 0.05);
      }
    }

    // 4. Crisp kiwi half-moon perched on left rim
    drawKiwi(cx - 31.5, 42.5);

    // 5. Sweeping glossy white light gleam running down jar front
    const sweepY = 66 + (0.5 + 0.5 * Math.sin(p)) * 48;
    for (let y = 66; y <= 130; y++) {
      const lx = Math.round(cx - 26);
      const hot = Math.max(0, 1 - Math.abs(y - sweepY) / 16);
      for (let w = 0; w < 4; w++) {
        const i = y * S + lx + w;
        const a = (w === 1 || w === 2 ? 0.55 : 0.25) + hot * 0.38;
        workCol[i] = lerpColor(workCol[i], P.white, a);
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
return green_smoothie_hi;
}
]);
