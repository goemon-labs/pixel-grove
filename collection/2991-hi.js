window.pixelBatch("2991-hi",[
function(){
const boardgame_hi = (() => {
  // ボードゲーム盤　12fps・48コマ
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const woodR  = makeRamp(["#422212", "#784422", "#ab6c3c", "#d9a068", "#f0cb98"], 10);
  const creamR = makeRamp(["#bab098", "#ded3b8", "#f2ead4", "#fcf9ef"], 8);
  const redR   = makeRamp(["#751120", "#b81e30", "#e63946", "#ff8a82", "#ffffff"], 10);
  const yelR   = makeRamp(["#b88212", "#e6b622", "#ffd954", "#fff2a8"], 8);
  const blueR  = makeRamp(["#103780", "#1b6ec4", "#3fa3f5", "#9ad9ff", "#ffffff"], 10);
  const grnR   = makeRamp(["#166936", "#26a652", "#5ce082", "#b8ffd0"], 8);
  const tiles = [redR, yelR, blueR, grnR];
  const mortar = hex("#261a24"), outD = hex("#181221"), outM = hex("#4c332c"), outL = hex("#8a624a");

  const cx = 82, cy = 80, hw = 57, hh = 34.5;
  const sxU = (hw / 5.0) * 1.05, syV = (hh / 5.0) * 1.08;
  function toScreen(u, v) { return [cx + (u - v) * sxU, cy + (u + v) * syV]; }

  // Precompute static wooden oblique board + 16 colorful tiles!
  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  function setB(x, y, c) { baseOcc[y * size + x] = 1; baseCol[y * size + x] = c; }

  for (let dy = 14; dy >= 1; dy--) {
    for (let y = 26; y <= 144; y++) {
      for (let x = 10; x <= 154; x++) {
        const nu = (x - cx) / (hw + 5.2), nv = (y - dy - cy) / (hh + 4.8);
        if (Math.abs(nu) + Math.abs(nv) <= 1.0) {
          setB(x, y, sampleR(woodR, dy >= 11 ? 0.16 : (x < cx ? 0.48 : 0.28), x, y, 0.05));
        }
      }
    }
  }
  for (let y = 20; y <= 136; y++) {
    for (let x = 10; x <= 154; x++) {
      const ax = (x - cx) / sxU, ay = (y - cy) / syV;
      const u = (ay + ax) * 0.5, v = (ay - ax) * 0.5;
      if (Math.abs(u) > 2.76 || Math.abs(v) > 2.76) continue;
      if (Math.abs(u) > 2.5 || Math.abs(v) > 2.5) {
        setB(x, y, sampleR(woodR, (u + v) > 1.5 ? 0.28 : 0.80, x, y, 0.05));
        continue;
      }
      const gu = Math.min(4, Math.floor(u + 2.5)), gv = Math.min(4, Math.floor(v + 2.5));
      const fu = (u + 2.5) - gu, fv = (v + 2.5) - gv;
      if (gu === 0 || gu === 4 || gv === 0 || gv === 4) {
        if (fu < 0.07 || fu > 0.93 || fv < 0.07 || fv > 0.93) {
          setB(x, y, mortar);
        } else {
          let idx = 0;
          if (gv === 0) idx = gu;
          else if (gu === 4) idx = 4 + gv;
          else if (gv === 4) idx = 8 + (4 - gu);
          else idx = 12 + (4 - gv);
          const ramp = tiles[idx & 3];
          const tv = (fu < 0.22 || fv < 0.22) ? 0.82 : (fu > 0.80 || fv > 0.80) ? 0.36 : 0.58;
          setB(x, y, sampleR(ramp, tv, x, y, 0.05));
        }
      } else {
        let cv = 0.82 - (u + v) * 0.05;
        if (Math.abs(u) > 1.38 || Math.abs(v) > 1.38) cv = 0.36;
        else if ((Math.abs(u + v) < 0.22 && Math.abs(u - v) < 0.9) ||
                 (Math.abs(u - v) < 0.22 && Math.abs(u + v) < 0.9)) cv = 0.42;
        setB(x, y, sampleR(creamR, cv, x, y, 0.04));
      }
    }
  }

  const dynOcc = new Uint8Array(size * size);
  const dynCol = new Uint32Array(size * size);
  function setD(x, y, c) {
    if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
    dynOcc[y * size + x] = 1; dynCol[y * size + x] = c;
  }

  function drawPawn(sx, sy, ramp, lift) {
    const px = Math.round(sx), py = Math.round(sy - lift);
    // Soft contact shadow on tile beneath pawn
    const sr = clamp(8.2 - lift * 0.20, 4.0, 8.2);
    for (let dy = -3; dy <= 4; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (Math.hypot(dx / sr, dy / (sr * 0.55)) <= 1.0) {
          const idx = (Math.round(sy) + dy + 2) * size + (px + dx);
          if (dynOcc[idx]) dynCol[idx] = lerpC(dynCol[idx], mortar, lift > 2 ? 0.32 : 0.48);
        }
      }
    }
    // Base disc + tapered collar + spherical pawn head
    for (let dy = -1; dy <= 3; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.hypot(dx / 7.2, (dy - 0.8) / 2.9) <= 1.0) {
          setD(px + dx, py + dy, sampleR(ramp, 0.58 - (dx / 7.2) * 0.36 - (dy > 1.5 ? 0.25 : 0), px + dx, py + dy, 0.05));
        }
      }
    }
    for (let y = -11; y <= -1; y++) {
      const r = 3.2 + (y + 11) / 10 * 3.0;
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (Math.abs(dx) > r) continue;
        setD(px + dx, py + y, sampleR(ramp, 0.58 - (dx / r) * 0.38, px + dx, py + y, 0.05));
      }
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.8) continue;
        let v = 0.62 - (dx / 5.8) * 0.32 - (dy / 5.8) * 0.28;
        if (Math.hypot(dx + 2.0, dy + 2.2) < 1.9) v = 1.0;
        setD(px + dx, py - 15 + dy, sampleR(ramp, v, px + dx, py - 15 + dy, 0.05));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    dynOcc.set(baseOcc);
    dynCol.set(baseCol);

    // Blue stationary pawn at front-left (1, 4)
    const [bx, by] = toScreen(1 - 2.0, 4 - 2.0);
    drawPawn(bx, by, blueR, 0);

    // Red pawn hopping happily between (3,4) and (4,4)
    const u = t / N;
    let hopT = 0;
    if (u < 0.35) hopT = u / 0.35;
    else if (u < 0.50) hopT = 1.0;
    else if (u < 0.85) hopT = 1.0 - (u - 0.50) / 0.35;
    if (t === 0) hopT = 0.45;
    const hopArc = Math.sin(hopT * Math.PI) * 22.0;
    const [rx, ry] = toScreen(1.0 + hopT, 2.0);
    drawPawn(rx, ry, redR, hopArc);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (dynOcc[i]) { data[i] = dynCol[i]; continue; }
        if (dynOcc[i - 1] || dynOcc[i + 1] || dynOcc[i - size] || dynOcc[i + size]) {
          data[i] = y > 118 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return boardgame_hi;
},
function(){
const shogiboard_hi = (() => {
  // 将棋盤　12fps・48コマ
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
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
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const kayaR = makeRamp(["#4a280f", "#7a461b", "#ab6c2b", "#d19344", "#ebb868", "#fae0a0", "#fff7d9"], 14);
  const inkCol = hex("#2a1e18"), sheenCol = hex("#fff9db");
  const outD = hex("#1f140f"), outM = hex("#59371e"), outL = hex("#8a5d32");

  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  const topMask = new Uint8Array(size * size);
  function setB(x, y, c, top = 0) {
    baseOcc[y * size + x] = 1; baseCol[y * size + x] = c;
    if (top) topMask[y * size + x] = top;
  }

  // Carved octagonal kuchinashi shogi board feet
  function drawFoot(fx, fy) {
    for (let dy = 0; dy <= 16; dy++) {
      const hw = (dy < 3 || dy > 13) ? 7.2 : 9.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        let v = 0.44 - (dx / hw) * 0.24 - (dy / 16) * 0.14;
        if (dy < 2 || dy > 14) v = 0.18;
        setB(fx + dx, fy + dy, sampleR(kayaR, v, fx + dx, fy + dy, 0.05));
      }
    }
  }
  drawFoot(43, 121);
  drawFoot(110, 121);
  drawFoot(130, 102);

  // Thick right side slab face
  for (let dx = 0; dx <= 23; dx++) {
    const x = 118 + dx;
    const yTop = Math.round(71 - dx * 1.9);
    const yBot = Math.round(121 - dx * 1.0);
    for (let y = yTop; y <= yBot; y++) {
      const grain = Math.sin(x * 0.55 + sNoise(x * 0.12, y * 0.08) * 2.5) * 0.09;
      let v = 0.34 - (dx / 23) * 0.14 + grain;
      if (y === yTop || y >= yBot - 2 || dx >= 22) v = 0.16;
      setB(x, y, sampleR(kayaR, v, x, y, 0.05));
    }
  }
  // Thick front wood end-grain slab face (x: 23..118, y: 71..121)
  for (let y = 71; y <= 121; y++) {
    for (let x = 23; x <= 118; x++) {
      const grain = Math.sin(x * 0.26 + sNoise(x * 0.07, y * 0.09) * 2.8) * 0.10;
      let v = 0.48 - ((y - 71) / 50) * 0.18 + grain;
      if (y <= 73) v = 0.80;
      else if (y >= 119 || x >= 116) v = 0.18;
      setB(x, y, sampleR(kayaR, v, x, y, 0.05));
    }
  }
  // Oblique playing top surface with rich kaya wood grain & 7x7 ink grid + 4 star dots
  for (let y = 27; y <= 71; y++) {
    const v = (y - 27) / 44;
    const xL = Math.round(46 - v * 23), xR = Math.round(141 - v * 23);
    for (let x = xL; x <= xR; x++) {
      const u = (x - xL) / Math.max(1, xR - xL);
      const grain = Math.sin(u * 38.0 + sNoise(u * 6, v * 12) * 2.4) * 0.09;
      let lv = 0.68 - u * 0.10 - v * 0.08 + grain;
      let isInk = false;
      const bu = (u - 0.08) / 0.84, bv = (v - 0.10) / 0.80;
      if (bu >= -0.02 && bu <= 1.02 && bv >= -0.02 && bv <= 1.02) {
        const nC = Math.abs((bu * 6) - Math.round(bu * 6)) < 0.075;
        const nR = Math.abs((bv * 6) - Math.round(bv * 6)) < 0.092;
        if ((nC && bv >= 0 && bv <= 1) || (nR && bu >= 0 && bu <= 1)) isInk = true;
        for (const [su, sv] of [[2 / 6, 2 / 6], [4 / 6, 2 / 6], [2 / 6, 4 / 6], [4 / 6, 4 / 6]]) {
          if (Math.hypot((bu - su) * 6, (bv - sv) * 6) < 0.24) isInk = true;
        }
      }
      setB(x, y, isInk ? inkCol : sampleR(kayaR, lv, x, y, 0.05), isInk ? 2 : 1);
    }
  }

  const preBuf = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) { preBuf[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        preBuf[i] = y > 110 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(preBuf);
    const shinePos = 18 + ((t * 4.8) % 210);
    for (let y = 27; y <= 71; y++) {
      const row = y * size;
      for (let x = 22; x <= 142; x++) {
        const tm = topMask[row + x];
        if (!tm) continue;
        const d = (x + y * 1.1) - shinePos;
        if (Math.abs(d) > 13) continue;
        if (Math.abs(d) < 4.5) data[row + x] = lerpC(data[row + x], sheenCol, tm === 2 ? 0.30 : 0.72);
        else data[row + x] = lerpC(data[row + x], sheenCol, tm === 2 ? 0.14 : 0.38);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shogiboard_hi;
},
function(){
const goboard_hi = (() => {
  // 碁盤と碁石　12fps・48コマ
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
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
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const woodR = makeRamp(["#593216", "#8c5424", "#bd7e38", "#deab5c", "#f2cf88", "#ffeaaf"], 12);
  const blkR  = makeRamp(["#111321", "#262b42", "#474f70", "#828dad", "#e8eef7"], 10);
  const whtR  = makeRamp(["#8a99b8", "#bcc9e0", "#e2e8f5", "#f8faff", "#ffffff"], 10);
  const inkCol = hex("#2e2118"), shadCol = hex("#8a5c28");
  const outD = hex("#1f1510"), outM = hex("#593a20"), outL = hex("#8f6438");

  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  function setB(x, y, c) { baseOcc[y * size + x] = 1; baseCol[y * size + x] = c; }

  function gridPos(gx, gy) {
    const u = 0.12 + (gx / 6) * 0.76, v = 0.14 + (gy / 6) * 0.72;
    const y = 45 + v * 64;
    const xL = 39 - v * 20.5, xR = 143 - v * 20.5;
    return [xL + u * (xR - xL), y];
  }

  // Thick right oblique wooden face
  for (let dx = 0; dx <= 21; dx++) {
    const x = 123 + dx;
    const yTop = Math.round(109 - dx * 3.05);
    const yBot = Math.round(132 - dx * 2.80);
    for (let y = yTop; y <= yBot; y++) {
      setB(x, y, sampleR(woodR, (dx >= 19 || y >= yBot - 1) ? 0.18 : 0.36 + (sNoise(x * 0.1, y * 0.1) - 0.5) * 0.12, x, y, 0.05));
    }
  }
  // Thick front wooden slab face
  for (let y = 109; y <= 132; y++) {
    for (let x = 18; x <= 123; x++) {
      const grain = Math.sin(x * 0.25 + sNoise(x * 0.08, y * 0.12) * 2.0) * 0.09;
      let v = 0.46 - ((y - 109) / 23) * 0.16 + grain;
      if (y <= 111) v = 0.82;
      else if (y >= 130 || x >= 121) v = 0.18;
      setB(x, y, sampleR(woodR, v, x, y, 0.05));
    }
  }
  // Top bright wooden playing grid
  for (let y = 45; y <= 109; y++) {
    const v = (y - 45) / 64;
    const xL = Math.round(39 - v * 20.5), xR = Math.round(143 - v * 20.5);
    for (let x = xL; x <= xR; x++) {
      const u = (x - xL) / Math.max(1, xR - xL);
      const grain = Math.sin(u * 30.0 + sNoise(u * 5, v * 9) * 2.0) * 0.08;
      let lv = 0.72 - u * 0.08 - v * 0.06 + grain;
      let isInk = false;
      const bu = (u - 0.12) / 0.76, bv = (v - 0.14) / 0.72;
      if (bu >= -0.02 && bu <= 1.02 && bv >= -0.02 && bv <= 1.02) {
        const nC = Math.abs((bu * 6) - Math.round(bu * 6)) < 0.082;
        const nR = Math.abs((bv * 6) - Math.round(bv * 6)) < 0.096;
        if ((nC && bv >= 0 && bv <= 1) || (nR && bu >= 0 && bu <= 1)) isInk = true;
        for (const [hx, hy] of [[1 / 6, 1 / 6], [5 / 6, 1 / 6], [3 / 6, 3 / 6], [1 / 6, 5 / 6], [5 / 6, 5 / 6]]) {
          if (Math.hypot((bu - hx) * 6, (bv - hy) * 6) < 0.23) isInk = true;
        }
      }
      setB(x, y, isInk ? inkCol : sampleR(woodR, lv, x, y, 0.05));
    }
  }

  function paintStone(occ, col, cx, cy, isWhite, liftY, ditherOut = 0) {
    const sx = Math.round(cx), sy = Math.round(cy - liftY);
    const rx = 9.6, ry = 7.2;
    // Soft cast shadow on wood
    const sr = clamp(rx - liftY * 0.12, 4.0, rx);
    for (let dy = -Math.ceil(sr * 0.6); dy <= Math.ceil(sr * 0.8); dy++) {
      for (let dx = -Math.ceil(sr); dx <= Math.ceil(sr); dx++) {
        if (Math.hypot(dx / sr, dy / (sr * 0.62)) > 1.0) continue;
        const idx = (Math.round(cy) + dy + 4) * size + (sx + dx + (liftY > 1 ? 2 : 3));
        if (idx >= 0 && idx < size * size && occ[idx]) col[idx] = lerpC(col[idx], shadCol, liftY > 2 ? 0.34 : 0.56);
      }
    }
    // Glossy biconvex clam-white / slate-black Go stone
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const px = sx + dx, py = sy + dy;
        if (ditherOut > 0 && ditherOut >= (bayer[py & 3][px & 3] + 0.5) / 16) continue;
        const nx = dx / rx, ny = dy / ry;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        let v = clamp(0.18 + nz * 0.56 - nx * 0.24 - ny * 0.24, 0, 1);
        if (!isWhite && Math.hypot(nx + 0.35, ny + 0.35) < 0.28) v = 1.0;
        if (isWhite && d > 0.85 && dy > 0) v *= 0.68;
        occ[py * size + px] = 1;
        col[py * size + px] = sampleR(isWhite ? whtR : blkR, v, px, py, 0.05);
      }
    }
  }

  const staticStones = [
    [2, 2, false], [3, 2, true], [4, 2, false],
    [2, 3, true],  [3, 3, false],
    [4, 4, true],  [2, 4, false],
    [3, 4, false], [4, 3, true]
  ];
  for (const [gx, gy, isW] of staticStones) {
    const [sx, sy] = gridPos(gx, gy);
    paintStone(baseOcc, baseCol, sx, sy, isW, 0);
  }

  const dynOcc = new Uint8Array(size * size);
  const dynCol = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    dynOcc.set(baseOcc);
    dynCol.set(baseCol);

    const [nx, ny] = gridPos(5, 2);
    if (t < 38) {
      if (t < 14) {
        const u = t / 14;
        paintStone(dynOcc, dynCol, nx, ny, true, (1 - u * u) * 34);
      } else if (t < 30) {
        paintStone(dynOcc, dynCol, nx, ny, true, 0);
        if (t < 19) {
          for (const s of [-1, 1]) {
            dynOcc[(Math.round(ny) - 4) * size + Math.round(nx) + s * 13] = 2;
            dynCol[(Math.round(ny) - 4) * size + Math.round(nx) + s * 13] = whtR[9];
          }
        }
      } else {
        paintStone(dynOcc, dynCol, nx, ny, true, 0, (t - 30) / 8);
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (dynOcc[i]) { data[i] = dynCol[i]; continue; }
        const n = dynOcc[i - 1] || dynOcc[i + 1] || dynOcc[i - size] || dynOcc[i + size];
        if (n && n !== 2) {
          data[i] = y > 106 ? outD : y < 56 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return goboard_hi;
},
function(){
const playingcards_hi = (() => {
  // トランプの束　12fps・48コマ
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const redR   = makeRamp(["#690e22", "#a81930", "#d92c40", "#fc7076"], 8);
  const paperR = makeRamp(["#9caac7", "#cfd9eb", "#edf2fa", "#ffffff"], 8);
  const inkR   = makeRamp(["#151524", "#2b2f45", "#565e7d"], 6);
  const sepCol = hex("#181321");

  function inSpade(lx, ly) {
    const x = Math.abs(lx);
    if (ly >= -17.0 && ly <= 6.8) {
      const u = (ly + 17.0) / 23.8;
      if (u < 0.68) return x <= Math.sin((u / 0.68) * Math.PI * 0.5) * 15.6 + 0.6;
      return Math.hypot(x - 6.8, ly - 1.2) <= 8.0;
    }
    if (ly > 5.8 && ly <= 18.2) {
      return x <= 2.3 + Math.pow((ly - 5.8) / 12.4, 1.4) * 6.4;
    }
    return false;
  }

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  function drawCard(pivX, pivY, ang, isFront) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const hw = 27.6, hh = 42.5;
    for (let sy = 8; sy < size - 8; sy++) {
      const dy = sy - pivY;
      for (let sx = 8; sx < size - 8; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA + 50.0;
        const rx = Math.max(0, Math.abs(lx) - (hw - 5.6));
        const ry = Math.max(0, Math.abs(ly) - (hh - 5.6));
        const rd = Math.hypot(rx, ry);
        if (rd > 7.2) continue;
        if (rd > 5.2) { occ[sy * size + sx] = 1; col[sy * size + sx] = sepCol; continue; }

        let c;
        if (!isFront) {
          if (Math.abs(lx) > hw - 5.8 || Math.abs(ly) > hh - 5.8) {
            c = sampleR(paperR, (lx > hw - 8 || ly > hh - 8) ? 0.42 : 0.94, sx, sy, 0.04);
          } else {
            const p1 = Math.abs(((lx + ly + 180) % 11) - 5.5);
            const p2 = Math.abs(((lx - ly + 180) % 11) - 5.5);
            if (p1 < 1.5 || p2 < 1.5) c = paperR[7];
            else if (p1 < 2.8 && p2 < 2.8) c = redR[7];
            else c = sampleR(redR, 0.56 - (lx / hw) * 0.20 - (ly / hh) * 0.16, sx, sy, 0.05);
          }
        } else {
          let pv = 0.94 - (lx > hw - 5 ? 0.28 : 0) - (ly > hh - 5 ? 0.28 : 0);
          if (Math.abs(lx) > hw - 2.6 || Math.abs(ly) > hh - 2.6) pv = 0.48;
          c = sampleR(paperR, pv, sx, sy, 0.04);
          if (inSpade(lx, ly)) {
            c = sampleR(inkR, (lx < -2 && ly < -2) ? 0.72 : 0.18, sx, sy, 0.04);
          } else if (inSpade((lx + 20.6) * 2.45, (ly + 32.8) * 2.45) ||
                     inSpade((lx - 20.6) * 2.45, (32.8 - ly) * 2.45)) {
            c = inkR[0];
          }
        }
        occ[sy * size + sx] = 1;
        col[sy * size + sx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const spread = 0.5 + 0.5 * Math.cos(ph);
    const step = 0.20 + spread * 0.11;
    const pivX = 80, pivY = 128;

    occ.fill(0);
    for (let i = 0; i < 4; i++) {
      drawCard(pivX + (i - 1.5) * 2.8, pivY, (i - 1.7) * step, i === 3);
    }

    data.fill(0);
    for (let i = 0; i < size * size; i++) if (occ[i]) data[i] = col[i];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return playingcards_hi;
},
function(){
const roulettewheel_hi = (() => {
  // カジノルーレット　12fps・48コマ
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const woodR = makeRamp(["#2e160d", "#5c2e19", "#8f4e28", "#c27a44", "#e3a66f"], 10);
  const goldR = makeRamp(["#59320e", "#9e6218", "#d99824", "#ffd254", "#fff4b3", "#ffffff"], 12);
  const ballR = makeRamp(["#a6b4cf", "#d4deef", "#f2f6fc", "#ffffff"], 8);
  const blkP = hex("#1f2230"), redP1 = hex("#b01e2e"), redP2 = hex("#e83d46"), grnP = hex("#198548");
  const outD = hex("#170f14"), outM = hex("#45271d"), outL = hex("#7a4d34");

  const cx = 82, cy = 82, maxR = 68.5;

  // Precompute static polar LUT (radius, angle) & outer wooden bowl background!
  const lutIdx = [], lutR = [], lutAng = [];
  const baseBuf = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);

  for (let y = 10; y <= 154; y++) {
    for (let x = 10; x <= 154; x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > maxR) continue;
      let ang = Math.atan2(dy, dx);
      if (ang < 0) ang += Math.PI * 2;
      const i = y * size + x;
      baseOcc[i] = 1;
      if (r >= 56.2) {
        // Static mahogany outer rim bowl & brass bevel lip
        if (r < 58.6) baseBuf[i] = sampleR(goldR, 0.62 - (dx + dy) * 0.008, x, y, 0.05);
        else baseBuf[i] = sampleR(woodR, 0.54 - (dx + dy) * 0.007 + Math.sin(r * 0.8 + ang * 2) * 0.05 - (r > 66 ? 0.24 : 0), x, y, 0.05);
      } else if (r >= 46.5) {
        // Concave mahogany ball track channel
        let v = 0.28 + (dx + dy) * 0.004;
        if (Math.abs(r - 51.8) < 1.5 && dx + dy > 0) v += 0.24;
        baseBuf[i] = sampleR(woodR, v, x, y, 0.05);
      } else {
        lutIdx.push(i); lutR.push(r); lutAng.push(ang);
      }
    }
  }
  // Precompute selective outline around circular outer mahogany bowl
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (baseOcc[i] || !(baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size])) continue;
      baseBuf[i] = y > 108 || x > 118 ? outD : y < 44 ? outL : outM;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const wheelAng = (t / N) * Math.PI * 2;
    const ballAng = -(t / N) * Math.PI * 2 * 2.0;
    const glintAng = wheelAng;

    data.set(baseBuf);

    // Update rotating inner wheel (pockets, cone, brass fretwork & golden cross turret!)
    const TAU = Math.PI * 2;
    for (let k = 0; k < lutIdx.length; k++) {
      const i = lutIdx[k], r = lutR[k], ang = lutAng[k];
      const x = i % size, y = (i / size) | 0;
      const dx = x - cx, dy = y - cy;
      let rotA = ang - wheelAng;
      if (rotA < 0) rotA += TAU;
      if (rotA >= TAU) rotA -= TAU;
      const sect = (rotA / (Math.PI / 8)) | 0;
      const frac = (rotA % (Math.PI / 8)) / (Math.PI / 8);

      let c;
      if (r >= 29.6) {
        if (r > 44.6 || r < 31.8) c = sampleR(goldR, 0.64 - (dx + dy) * 0.01, x, y, 0.05);
        else if (frac < 0.10 || frac > 0.90) c = goldR[6];
        else if (sect === 0) c = grnP;
        else c = (sect & 1) ? (r > 39.5 ? redP2 : redP1) : blkP;
      } else if (r >= 16.0) {
        let v = 0.50 - (dx + dy) * 0.012;
        if (frac < 0.11) v -= 0.18;
        c = sampleR(woodR, v, x, y, 0.05);
      } else {
        let v = 0.66 - (dx + dy) * 0.025;
        if (r < 7.2) v = 0.80 - (dx + dy) * 0.04;
        c = sampleR(goldR, v, x, y, 0.05);
      }

      // Cross arms & 4 finial spheres of golden central spinner
      if (r >= 4.5 && r <= 28.8) {
        const armA = ((rotA + Math.PI / 8) % (Math.PI / 2));
        if (Math.abs(armA - Math.PI / 4) < 0.12) {
          c = Math.cos(ang - glintAng) > 0.45 ? goldR[10] : goldR[r > 24 ? 8 : 6];
        }
        for (let m = 0; m < 4; m++) {
          const ka = wheelAng + m * (Math.PI / 2) + Math.PI / 8;
          const kx = cx + Math.cos(ka) * 25.5, ky = cy + Math.sin(ka) * 25.5;
          const fd = Math.hypot(x - kx, y - ky);
          if (fd <= 5.0) {
            c = sampleR(goldR, clamp(0.84 - (x - kx + y - ky) * 0.09, 0.2, 1.0), x, y, 0.05);
          }
        }
      }
      data[i] = c;
    }

    // Racing ivory-white roulette ball moving counter-clockwise along mahogany track
    const br = 51.4;
    const bx = Math.round(cx + Math.cos(ballAng) * br);
    const by = Math.round(cy + Math.sin(ballAng) * br);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        const px = bx + dx, py = by + dy;
        data[py * size + px] = sampleR(ballR, clamp(0.92 - (dx + dy) * 0.09 - d * 0.05, 0.15, 1.0), px, py, 0.05);
      }
    }
    const tx = Math.round(cx + Math.cos(ballAng + 0.15) * br);
    const ty = Math.round(cy + Math.sin(ballAng + 0.15) * br);
    data[ty * size + tx] = ballR[5];

    // Rotating specular glint on central gold turret axle
    const gx = Math.round(cx + Math.cos(glintAng) * 3.0 - 0.5);
    const gy = Math.round(cy + Math.sin(glintAng) * 3.0 - 0.5);
    data[gy * size + gx] = goldR[11];

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roulettewheel_hi;
},
function(){
const pinballtable_hi = (() => {
  // ピンボール台　12fps・48コマ
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const fieldR = makeRamp(["#112257", "#1a3c8f", "#275ec2", "#478ee3"], 10);
  const railR  = makeRamp(["#495678", "#8091b5", "#c2d0e6", "#f0f5fc", "#ffffff"], 10);
  const redR   = makeRamp(["#6e1022", "#c42038", "#f04656", "#ff9e9c", "#ffffff"], 10);
  const yelR   = makeRamp(["#a87010", "#e6ab20", "#ffe054", "#fff9c2", "#ffffff"], 10);
  const cyanR  = makeRamp(["#126699", "#24b0eb", "#7ae4ff", "#e8fbff", "#ffffff"], 10);
  const outD = hex("#131226"), outM = hex("#2e3c66"), outL = hex("#617ea8");

  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  function setB(x, y, c) { baseOcc[y * size + x] = 1; baseCol[y * size + x] = c; }

  // Static slanted 3/4 arcade pinball cabinet & chrome rails
  for (let y = 16; y <= 144; y++) {
    const u = (y - 16) / 128;
    const hw = Math.round(36.5 + u * 25.0);
    const xL = 82 - hw, xR = 82 + hw;
    for (let x = xL; x <= xR; x++) {
      if (y >= 134) {
        setB(x, y, sampleR(railR, y <= 136 ? 0.88 : 0.42 - (y - 136) * 0.03, x, y, 0.04));
      } else if (x <= xL + 5 || x >= xR - 5 || y <= 21) {
        setB(x, y, sampleR(railR, (x <= xL + 5 || y <= 19) ? 0.78 : 0.44, x, y, 0.05));
      } else {
        let v = 0.56 - (1 - u) * 0.24;
        if (Math.abs(x - 82) < 7 && y > 41 && y < 109) v += 0.24;
        if ((Math.abs(y - 96) < 2 || Math.abs(y - 103) < 2) && Math.abs(Math.abs(x - 82) - (y - 91)) < 3) v = 0.88;
        setB(x, y, sampleR(fieldR, v, x, y, 0.06));
      }
    }
  }

  function capsule(occ, col, x0, y0, x1, y1, r, ramp, hi = 0) {
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + r + 2));
    const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const p = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
        const px = x0 + vx * p, py = y0 + vy * p;
        const d = Math.hypot(x - px, y - py);
        if (d > r) continue;
        occ[y * size + x] = 1;
        col[y * size + x] = sampleR(ramp, 0.62 - ((y - py) / r) * 0.34 + hi, x, y, 0.05);
      }
    }
  }
  // Chrome triangular slingshot rails guiding ball to flippers
  capsule(baseOcc, baseCol, 41, 96, 52, 114, 3.4, railR, 0.14);
  capsule(baseOcc, baseCol, 123, 96, 112, 114, 3.4, railR, 0.14);

  const preBuf = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) { preBuf[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        preBuf[i] = y > 130 ? outD : y < 32 ? outL : outM;
      }
    }
  }

  const bumpers = [
    { x: 61, y: 52, r: redR },
    { x: 103, y: 52, r: yelR },
    { x: 82, y: 77, r: cyanR },
  ];

  const dynOcc = new Uint8Array(size * size);
  const dynCol = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let bx, by, hitIdx = -1, flipL = 0, flipR = 0;
    if (t < 12) {
      const k = t / 12;
      bx = 66 + (61 - 66) * k - Math.sin(k * Math.PI) * 11.4;
      by = 114 + (66 - 114) * k;
      if (t < 4) flipL = 1;
      if (t >= 10) hitIdx = 0;
    } else if (t < 24) {
      const k = (t - 12) / 12;
      bx = 61 + (98 - 61) * k;
      by = 66 - Math.sin(k * Math.PI) * 16.0;
      if (t < 16) hitIdx = 0;
      if (t >= 22) hitIdx = 1;
    } else if (t < 36) {
      const k = (t - 24) / 12;
      bx = 98 + (84 - 98) * k + Math.sin(k * Math.PI) * 11.4;
      by = 66 + (91 - 66) * k;
      if (t < 28) hitIdx = 1;
      if (t >= 33) hitIdx = 2;
    } else {
      const k = (t - 36) / 12;
      bx = 84 + (98 - 84) * k - Math.sin(k * Math.PI) * 9.0;
      by = 91 + (114 - 91) * k;
      if (t >= 43) flipR = 1;
      if (t < 40) hitIdx = 2;
    }

    dynOcc.set(baseOcc);
    dynCol.set(preBuf);

    // 3 glowing pop bumpers flashing with sparks on impact
    for (let i = 0; i < bumpers.length; i++) {
      const b = bumpers[i], hit = (hitIdx === i), rad = hit ? 11.8 : 10.2;
      for (let dy = -13; dy <= 13; dy++) {
        for (let dx = -13; dx <= 13; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const v = hit ? (1.0 - (d / rad) * 0.25) : clamp(0.92 - (d / rad) * 0.65 - (dx + dy) * 0.02, 0.15, 1.0);
          dynCol[(b.y + dy) * size + (b.x + dx)] = sampleR(b.r, v, b.x + dx, b.y + dy, 0.05);
        }
      }
      if (hit) {
        for (const [sx, sy] of [[-14, -7], [14, -7], [0, -14]]) {
          for (let k = -1; k <= 1; k++) dynCol[(b.y + sy + k) * size + (b.x + sx)] = yelR[9];
          dynCol[(b.y + sy) * size + (b.x + sx - 1)] = yelR[9];
          dynCol[(b.y + sy) * size + (b.x + sx + 1)] = yelR[9];
        }
      }
    }

    // Twin vivid red mechanical flippers pivoting at bottom
    capsule(dynOcc, dynCol, 50, 118, 73, flipL ? 107 : 127, 5.2, redR, flipL ? 0.16 : 0);
    capsule(dynOcc, dynCol, 114, 118, 91, flipR ? 107 : 127, 5.2, redR, flipR ? 0.16 : 0);
    for (const [px, py] of [[50, 118], [114, 118]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) dynCol[(py + dy) * size + (px + dx)] = railR[9];
      }
    }

    // Gleaming chrome steel pinball
    const rbx = Math.round(bx), rby = Math.round(by);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.2) continue;
        dynCol[(rby + dy) * size + (rbx + dx)] = sampleR(railR, clamp(0.95 - (dx + dy) * 0.11 - d * 0.05, 0.1, 1.0), rbx + dx, rby + dy, 0.05);
      }
    }

    data.set(dynCol);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pinballtable_hi;
},
function(){
const reversiboard_hi = (() => {
  // リバーシ盤　12fps・48コマ
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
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
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const caseR = makeRamp(["#1a1d2e", "#2d324c", "#4b5475", "#7684aa"], 8);
  const feltR = makeRamp(["#0f4d2b", "#187a44", "#28a85e", "#52d17d"], 10);
  const blkR  = makeRamp(["#141726", "#282e45", "#4c5475", "#8a94b5", "#e8eef7"], 10);
  const whtR  = makeRamp(["#8e9db8", "#bcc9e0", "#e2e8f5", "#f8faff", "#ffffff"], 10);
  const groove = hex("#0b3b21"), outD = hex("#111321"), outM = hex("#263d34"), outL = hex("#4c7060");

  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  function setB(x, y, c) { baseOcc[y * size + x] = 1; baseCol[y * size + x] = c; }

  function cellCenter(c, r) {
    const v = (r + 0.5) / 4.0, u = (c + 0.5) / 4.0;
    const y = 45 + v * 64;
    const xL = 39 - v * 18, xR = 125 + v * 18;
    return [xL + u * (xR - xL), y];
  }

  // Thick dark outer case skirt beneath board
  for (let y = 112; y <= 130; y++) {
    for (let x = 14; x <= 150; x++) {
      setB(x, y, sampleR(caseR, y >= 125 ? 0.16 : 0.44 - ((y - 112) / 18) * 0.24, x, y, 0.04));
    }
  }
  // Oblique trapezoidal green felt board with dark rim & 4x4 grid
  for (let y = 39; y <= 114; y++) {
    const v = (y - 45) / 64;
    const xL = Math.round(39 - v * 18), xR = Math.round(125 + v * 18);
    for (let x = xL - 7; x <= xR + 7; x++) {
      if (x < xL || x > xR || y < 45 || y > 109) {
        setB(x, y, sampleR(caseR, (y < 45 || x < xL) ? 0.68 : 0.26, x, y, 0.04));
        continue;
      }
      const u = (x - xL) / Math.max(1, xR - xL);
      const colI = Math.min(3, Math.floor(u * 4)), rowI = Math.min(3, Math.floor(v * 4));
      const fu = u * 4 - colI, fv = v * 4 - rowI;
      if (fu < 0.06 || fu > 0.94 || fv < 0.07 || fv > 0.93) {
        setB(x, y, groove);
      } else {
        const feltTex = (hash2(x, y) - 0.5) * 0.08;
        const lv = ((colI + rowI) & 1 ? 0.54 : 0.70) - v * 0.12 + feltTex;
        setB(x, y, sampleR(feltR, lv, x, y, 0.05));
      }
    }
  }

  function paintDisc(occ, col, sx, sy, isWhiteBase, liftY, flipAng) {
    const cx = Math.round(sx), cy = Math.round(sy - liftY);
    const cosF = Math.cos(flipAng);
    const showWhite = isWhiteBase ? (cosF >= 0) : (cosF < 0);
    const rx = 12.2, ry = Math.max(2.6, 8.6 * Math.abs(cosF));

    // Soft cast shadow onto felt
    const sr = clamp(11.5 - liftY * 0.08, 7.0, 12.0);
    for (let dy = -5; dy <= 7; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        if (Math.hypot(dx / sr, dy / (sr * 0.5)) > 1.0) continue;
        const idx = (Math.round(sy) + dy + 3) * size + (cx + dx);
        if (idx >= 0 && idx < size * size && occ[idx]) col[idx] = lerpC(col[idx], groove, liftY > 2 ? 0.36 : 0.55);
      }
    }
    // Dual-sided thick rim edge visible while flipping!
    const edgeH = Math.round(3.6 + Math.abs(Math.sin(flipAng)) * 3.4);
    for (let dy = 0; dy <= edgeH; dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        if (Math.abs(dx / rx) <= 1.0 && Math.hypot(dx / rx, 0.5) <= 1.05) {
          occ[(cy + dy) * size + (cx + dx)] = 1;
          col[(cy + dy) * size + (cx + dx)] = sampleR(showWhite ? blkR : whtR, showWhite ? 0.30 : 0.54, cx + dx, cy + dy, 0.04);
        }
      }
    }
    // Flat glossy disc top face
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        const px = cx + dx, py = cy + dy;
        let v = showWhite
          ? 0.88 - (dx / rx) * 0.20 - (dy / ry) * 0.16 - (d > 0.85 ? 0.16 : 0)
          : 0.28 - (dx / rx) * 0.18 - (dy / ry) * 0.18 + (Math.hypot(dx / rx + 0.35, dy / ry + 0.35) < 0.28 ? 0.65 : 0);
        occ[py * size + px] = 1;
        col[py * size + px] = sampleR(showWhite ? whtR : blkR, v, px, py, 0.05);
      }
    }
  }

  const [w1x, w1y] = cellCenter(1, 1);
  const [b1x, b1y] = cellCenter(2, 1);
  const [b2x, b2y] = cellCenter(1, 2);
  const [w2x, w2y] = cellCenter(2, 2);
  paintDisc(baseOcc, baseCol, w1x, w1y, true, 0, 0);
  paintDisc(baseOcc, baseCol, b2x, b2y, false, 0, 0);
  paintDisc(baseOcc, baseCol, w2x, w2y, true, 0, 0);

  const dynOcc = new Uint8Array(size * size);
  const dynCol = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let flipAng = 0, lift = 0;
    if (t >= 4 && t < 18) {
      const k = (t - 4) / 14;
      flipAng = k * Math.PI; lift = Math.sin(k * Math.PI) * 32.0;
    } else if (t >= 18 && t < 28) {
      flipAng = Math.PI;
    } else if (t >= 28 && t < 42) {
      const k = (t - 28) / 14;
      flipAng = Math.PI + k * Math.PI; lift = Math.sin(k * Math.PI) * 32.0;
    } else if (t === 0) {
      flipAng = 1.05; lift = 24.0;
    }

    dynOcc.set(baseOcc);
    dynCol.set(baseCol);
    paintDisc(dynOcc, dynCol, b1x, b1y, false, lift, flipAng);

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (dynOcc[i]) { data[i] = dynCol[i]; continue; }
        if (dynOcc[i - 1] || dynOcc[i + 1] || dynOcc[i - size] || dynOcc[i + size]) {
          data[i] = y > 118 ? outD : y < 44 ? outL : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return reversiboard_hi;
},
function(){
const hanafuda_hi = (() => {
  // 花札　12fps・48コマ
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const blkR  = makeRamp(["#11101c", "#211f2e", "#3c3a4f", "#5e5c75"], 8);
  const skyR  = makeRamp(["#750d1a", "#b81a28", "#e32f38", "#fc6858", "#ffaba0"], 10);
  const moonR = makeRamp(["#c9c4ba", "#f0eae0", "#fff9ee", "#ffffff"], 8);
  const outD = hex("#100f1c"), outM = hex("#262436");

  // Precompute front Susuki card artwork (w=72, h=102) so per-frame is blazing fast!
  const cw = 72, ch = 102;
  const frontArtLit = new Uint32Array((cw + 1) * (ch + 1));
  const frontArtDim = new Uint32Array((cw + 1) * (ch + 1));
  const arcs = [
    { x0: 35, y0: 96, cX: 21, cY: 74, x1: 16, y1: 53 },
    { x0: 37, y0: 96, cX: 30, cY: 72, x1: 28, y1: 49 },
    { x0: 37, y0: 96, cX: 42, cY: 72, x1: 47, y1: 51 },
    { x0: 40, y0: 96, cX: 52, cY: 77, x1: 58, y1: 58 },
  ];
  const grassPts = [];
  for (const a of arcs) {
    for (let s = 0; s <= 40; s++) {
      const k = s / 40, ik = 1 - k;
      grassPts.push([
        ik * ik * a.x0 + 2 * ik * k * a.cX + k * k * a.x1,
        ik * ik * a.y0 + 2 * ik * k * a.cY + k * k * a.y1,
        k
      ]);
    }
  }
  for (let by = 0; by <= ch; by++) {
    for (let bx = 0; bx <= cw; bx++) {
      const idx = by * (cw + 1) + bx;
      if (bx < 7 || bx > cw - 7 || by < 7 || by > ch - 7) {
        const c = sampleR(blkR, (bx < 2 || by < 2) ? 0.85 : (bx > cw - 2 || by > ch - 2) ? 0.14 : 0.34, bx, by, 0.04);
        frontArtLit[idx] = frontArtDim[idx] = c;
        continue;
      }
      // Blazing vermilion sky gradient
      let sv = 0.72 - ((by - 7) / 60) * 0.44;
      let cL = sampleR(skyR, sv + 0.12, bx, by, 0.06);
      let cD = sampleR(skyR, sv, bx, by, 0.06);
      // Giant luminous ivory full moon upper center-left
      const md = Math.hypot(bx - 34, by - 34);
      if (md <= 19.2) {
        cL = sampleR(moonR, 1.0 - (md / 19.2) * 0.18, bx, by, 0.05);
        cD = sampleR(moonR, 0.80 - (md / 19.2) * 0.32, bx, by, 0.05);
      } else if (md <= 25.0) {
        const halo = (1 - (md - 19.2) / 5.8) * 0.25;
        cL = lerpC(cL, skyR[9], halo);
      }
      // Iconic black curved Bouzu hill dome
      const dxH = (bx - 37) / 34.0;
      const hillY = 58.0 + dxH * dxH * 22.0;
      if (by >= hillY) {
        cL = cD = sampleR(blkR, by < hillY + 2.8 ? 0.68 : 0.18, bx, by, 0.04);
      }
      // Delicate arching white pampas grass plumes fanning over hill
      for (let g = 0; g < grassPts.length; g++) {
        const [px, py, k] = grassPts[g];
        const dist = Math.hypot(bx - px, by - py);
        if (dist < (k > 0.72 ? 2.6 : 1.5)) {
          cL = moonR[k > 0.72 ? 7 : 5];
          cD = moonR[k > 0.72 ? 6 : 4];
          break;
        }
      }
      frontArtLit[idx] = cL;
      frontArtDim[idx] = cD;
    }
  }

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const slide = 0.5 + 0.5 * Math.cos(ph);
    const fx = Math.round(42 + slide * 23);
    const fy = Math.round(35 + slide * 4.5);

    occ.fill(0);

    // Rear overlapping Hanafuda card resting slightly upper-left
    for (let by = 0; by <= ch; by++) {
      const y = 23 + by;
      for (let bx = 0; bx <= cw; bx++) {
        const x = 25 + bx;
        let c;
        if (bx < 7 || bx > cw - 7 || by < 7 || by > ch - 7) {
          c = sampleR(blkR, (bx < 2 || by < 2) ? 0.76 : 0.22, x, y, 0.04);
        } else if (by < 51) {
          c = sampleR(skyR, 0.42 - (by / 51) * 0.16, x, y, 0.05);
        } else {
          c = blkR[1];
        }
        if (by >= 37 && by <= 56 && Math.hypot(bx - 37, by - 49) < 14) c = skyR[2];
        occ[y * size + x] = 1; col[y * size + x] = c;
      }
    }

    // Front card separator outline & precomputed Susuki artwork
    const src = slide > 0.45 ? frontArtLit : frontArtDim;
    for (let y = fy - 2; y <= fy + ch + 2; y++) {
      for (let x = fx - 2; x <= fx + cw + 2; x++) {
        occ[y * size + x] = 1; col[y * size + x] = outD;
      }
    }
    for (let by = 0; by <= ch; by++) {
      const sRow = by * (cw + 1), dRow = (fy + by) * size + fx;
      for (let bx = 0; bx <= cw; bx++) col[dRow + bx] = src[sRow + bx];
    }

    // Subtle crisp moonlight sparkle twinkle near peak glow
    if (slide > 0.72) {
      const sx = fx + 51, sy = fy + 19;
      for (let d = -5; d <= 5; d++) {
        col[sy * size + sx + d] = moonR[Math.abs(d) < 2 ? 7 : 5];
        col[(sy + d) * size + sx] = moonR[Math.abs(d) < 2 ? 7 : 5];
      }
    }

    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 118 ? outD : outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hanafuda_hi;
},
function(){
const karutacards_hi = (() => {
  // かるた札　12fps・48コマ
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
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
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const grnR   = makeRamp(["#104529", "#1d7344", "#32a360", "#68cf8c"], 8);
  const washiR = makeRamp(["#9eabc2", "#cfd5e3", "#f0ece2", "#fcf8ee", "#ffffff"], 10);
  const sepCol = hex("#181c26"), shadCol = hex("#96a4bd");

  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);

  function drawCard(cx, cy, ang, sxScale, isBack) {
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const hw = 23.0 * sxScale, hh = 32.8;
    const minY = Math.max(6, Math.floor(cy - 44)), maxY = Math.min(size - 6, Math.ceil(cy + 44));
    const minX = Math.max(6, Math.floor(cx - 44)), maxX = Math.min(size - 6, Math.ceil(cx + 44));
    for (let sy = minY; sy <= maxY; sy++) {
      const dy = sy - cy;
      for (let sx = minX; sx <= maxX; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (Math.abs(lx) > hw + 2.0 || Math.abs(ly) > hh + 2.0) continue;
        if (Math.abs(lx) > hw || Math.abs(ly) > hh) {
          occ[sy * size + sx] = 1; col[sy * size + sx] = sepCol; continue;
        }
        let c;
        if (isBack) {
          const weave = (((Math.round(lx + ly) % 6) === 0) || ((Math.round(lx - ly) % 6) === 0)) ? 0.14 : -0.04;
          let v = 0.42 + weave;
          if (Math.abs(lx) > hw - 3.6 || Math.abs(ly) > hh - 3.6) v = 0.16;
          c = sampleR(grnR, v, sx, sy, 0.05);
        } else {
          if (Math.abs(lx) > hw - 5.4 || Math.abs(ly) > hh - 5.4) {
            c = sampleR(grnR, (lx < -hw + 5.8 || ly < -hh + 5.8) ? 0.80 : (lx > hw - 5.8 || ly > hh - 5.8) ? 0.22 : 0.50, sx, sy, 0.04);
          } else {
            const fiber = (hash2(sx, sy) - 0.5) * 0.06;
            let v = 0.88 - (lx > hw - 8.5 || ly > hh - 8.5 ? 0.20 : 0) + fiber;
            c = sampleR(washiR, v, sx, sy, 0.04);
          }
        }
        occ[sy * size + sx] = 1; col[sy * size + sx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let leap = 0, flipCos = 1, extraAng = 0;
    if (u < 0.36) {
      const k = u / 0.36;
      leap = Math.sin(k * Math.PI * 0.5);
      flipCos = Math.cos(k * Math.PI);
      extraAng = k * 0.42;
    } else if (u < 0.56) {
      leap = 1.0; flipCos = -1.0; extraAng = 0.42;
    } else {
      const k = (u - 0.56) / 0.44;
      leap = 1.0 - k;
      flipCos = Math.cos((1 - k) * Math.PI);
      extraAng = (1 - k) * 0.42;
    }
    if (t === 0) { leap = 0.85; flipCos = -0.82; extraAng = 0.36; }

    occ.fill(0);
    // Two resting blank green-bordered washi karuta cards arranged diagonally
    drawCard(47, 75, -0.26, 1.0, false);
    drawCard(82, 91, -0.18, 1.0, false);

    // Leaping third card with surface shadow & speed lines
    const baseFx = 96, baseFy = 110;
    if (leap > 0.15) {
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          if (Math.hypot(dx / 12, dy / 7) < 0.9 && ((dx + dy) & 1) === 0) {
            occ[(baseFy + dy) * size + (baseFx + dx)] = 1;
            col[(baseFy + dy) * size + (baseFx + dx)] = shadCol;
          }
        }
      }
    }
    const fx = baseFx + leap * 18.5, fy = baseFy - leap * 46.5;
    drawCard(fx, fy, -0.10 + extraAng, Math.max(0.18, Math.abs(flipCos)), flipCos < 0);

    if (leap > 0.25 && leap < 0.95) {
      for (const [ox, oy] of [[-25, 28], [-30, 34], [-16, 38]]) {
        const sx = Math.round(fx + ox), sy = Math.round(fy + oy);
        for (let k = -2; k <= 2; k++) {
          occ[(sy + k) * size + (sx + k)] = 2;
          col[(sy + k) * size + (sx + k)] = washiR[k === 0 ? 9 : 6];
        }
      }
    }

    data.fill(0);
    for (let i = 0; i < size * size; i++) if (occ[i]) data[i] = col[i];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return karutacards_hi;
},
function(){
const airhockey_hi = (() => {
  // エアホッケー台　12fps・48コマ　★記念の #3000★
  const size = 164;
  const N = 48;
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
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hs, steps) {
    const src = hs.map(hex), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, f | 0);
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleR(r, v, x, y, dith = 0.08) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const cabR   = makeRamp(["#6e7e9e", "#a2b2ce", "#cdd9ea", "#eaf0f9", "#ffffff"], 10);
  const railR  = makeRamp(["#103780", "#1b6ec4", "#3fa3f5", "#9ad9ff", "#e8f8ff"], 10);
  const malletR = makeRamp(["#6e0f20", "#b81d32", "#e83446", "#ff8a8a", "#ffffff"], 10);
  const puckR  = makeRamp(["#0f2d6b", "#1e6ec4", "#54bfff", "#ccf2ff", "#ffffff"], 10);
  const legR   = makeRamp(["#16192b", "#2d334f", "#566185"], 6);
  const pinhole = hex("#b8d0eb"), sparkGold = hex("#fff07a"), sparkWht = hex("#ffffff");
  const outD = hex("#141529"), outM = hex("#32426b"), outL = hex("#6184b8");

  // Precompute static sleek 3/4 oblique air-hockey table cabinet, legs, rails & perforated white rink!
  const baseOcc = new Uint8Array(size * size);
  const baseCol = new Uint32Array(size * size);
  function setB(x, y, c) { baseOcc[y * size + x] = 1; baseCol[y * size + x] = c; }

  const legs = [[33, 102, 44, 125], [120, 102, 131, 125], [53, 86, 60, 98], [104, 86, 111, 98]];
  for (const [x0, y0, x1, y1] of legs) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        setB(x, y, sampleR(legR, (x <= x0 + 2 ? 0.78 : x >= x1 - 2 ? 0.16 : 0.42), x, y, 0.04));
      }
    }
  }
  // White rounded cabinet skirt apron
  for (let y = 90; y <= 109; y++) {
    for (let x = 22; x <= 142; x++) {
      if (y >= 104 && (x <= 27 || x >= 137)) continue;
      if (y <= 94) setB(x, y, sampleR(railR, y <= 91 ? 0.24 : 0.62, x, y, 0.04));
      else {
        let v = 0.72 - ((y - 94) / 15) * 0.34;
        if (x < 31 || x > 133) v -= 0.18;
        setB(x, y, sampleR(cabR, v, x, y, 0.05));
      }
    }
  }
  // Cobalt-blue bumper rail frame, recessed goal slots & glossy white air-cushion rink
  for (let y = 37; y <= 93; y++) {
    const vc = clamp((y - 44) / 47, 0, 1);
    const xL = Math.round(35.5 - vc * 13.5), xR = Math.round(128.5 + vc * 13.5);
    const pad = 7;
    for (let x = xL - pad; x <= xR + pad; x++) {
      if (y < 44 || y > 89 || x < xL || x > xR) {
        // Dark goal slot cutouts at left & right ends
        if (y >= 57 && y <= 76 && (x < xL || x > xR)) {
          setB(x, y, legR[0]);
        } else {
          let v = (y < 42 || x < xL - 2) ? 0.80 : (y > 88 || x > xR + 2) ? 0.28 : 0.56;
          setB(x, y, sampleR(railR, v, x, y, 0.05));
        }
        continue;
      }
      const u = (x - xL) / Math.max(1, xR - xL);
      let c = cabR[9];
      if (y === 44 || y === 89 || x === xL || x === xR) c = cabR[2];
      else if (y === 46 || y === 87) c = cabR[6];
      else {
        // Center blue dividing line + faceoff circle
        if (Math.abs(u - 0.5) < 0.018) c = railR[5];
        const dc = Math.hypot((u - 0.5) * 2.2, (vc - 0.5) * 1.15);
        if (Math.abs(dc - 0.28) < 0.032) c = railR[5];
        // Red goal crease arcs at both ends
        const dl = Math.hypot(u * 2.2, (vc - 0.5) * 1.15);
        const dr = Math.hypot((1 - u) * 2.2, (vc - 0.5) * 1.15);
        if (Math.abs(dl - 0.28) < 0.035 || Math.abs(dr - 0.28) < 0.035) c = malletR[5];
        // Delicate diagonal rink reflection sheen
        const sd = (x - y * 0.9) - 24;
        if (c === cabR[9] && sd > 0 && sd < 24) c = cabR[9];
        // Crisp tiny perforated air-cushion pinholes grid
        if (c === cabR[9] && ((x & 7) === 0) && ((y & 7) === 0)) c = pinhole;
      }
      setB(x, y, c);
    }
  }

  const preBuf = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) { preBuf[i] = baseCol[i]; continue; }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
        preBuf[i] = y > 96 ? outD : y < 44 ? outL : outM;
      }
    }
  }

  function rinkPos(nu, nv) {
    const v = (nv + 1) * 0.5;
    const y = 46 + v * 42;
    const xL = 38 - v * 11, xR = 126 + v * 11;
    return [xL + (nu + 1) * 0.5 * (xR - xL), y];
  }

  function drawMallet(mx, my) {
    const cx = Math.round(mx), cy = Math.round(my);
    // Ground contact shadow
    for (let dy = -6; dy <= 10; dy++) for (let dx = -12; dx <= 12; dx++) {
      if (Math.hypot(dx / 12, (dy - 3) / 8.5) <= 1.0) data[(cy + dy) * size + (cx + dx)] = lerpC(data[(cy + dy) * size + (cx + dx)], cabR[2], 0.45);
    }
    // Thick beveled base skirt
    for (let dy = -4; dy <= 11; dy++) for (let dx = -11; dx <= 11; dx++) {
      if (Math.hypot(dx / 11.2, (dy - 2.2) / 8.2) <= 1.0) {
        data[(cy + dy) * size + (cx + dx)] = sampleR(malletR, 0.34 - (dx / 11.2) * 0.22 - (dy > 5 ? 0.16 : 0), cx + dx, cy + dy, 0.05);
      }
    }
    // Top glossy crimson disc
    for (let dy = -8; dy <= 8; dy++) for (let dx = -11; dx <= 11; dx++) {
      const d = Math.hypot(dx / 11.2, dy / 7.8);
      if (d <= 1.0) data[(cy + dy) * size + (cx + dx)] = sampleR(malletR, 0.62 - (dx / 11.2) * 0.24 - (dy / 7.8) * 0.18 + (d > 0.78 && dy > 0 ? -0.18 : 0), cx + dx, cy + dy, 0.05);
    }
    // Raised ergonomic crimson striker knob handle
    for (let dy = -13; dy <= 0; dy++) {
      const r = dy < -10 ? 3.8 : 4.8;
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) <= r) data[(cy + dy) * size + (cx + dx)] = sampleR(malletR, 0.68 - (dx / r) * 0.36 - (dy < -8 ? -0.18 : 0), cx + dx, cy + dy, 0.04);
      }
    }
    data[(cy - 11) * size + (cx - 2)] = sparkWht;
  }

  function drawPuck(px, py) {
    const cx = Math.round(px), cy = Math.round(py);
    for (let dy = -6; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
      if (Math.hypot(dx / 8.8, (dy - 2.2) / 5.8) <= 1.0) data[(cy + dy) * size + (cx + dx)] = puckR[1];
    }
    for (let dy = -6; dy <= 5; dy++) for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx / 8.8, dy / 5.6);
      if (d <= 1.0) data[(cy + dy) * size + (cx + dx)] = sampleR(puckR, 0.72 - d * 0.28 - (dx + dy) * 0.03, cx + dx, cy + dy, 0.04);
    }
    data[(cy - 2) * size + (cx - 2)] = sparkWht;
  }

  function puckState(u) {
    if (u < 0.25) { const k = u / 0.25; return [-0.68 + k * 0.72, 0.05 - k * 0.85]; }
    if (u < 0.50) { const k = (u - 0.25) / 0.25; return [0.04 + k * 0.64, -0.80 + k * 0.78]; }
    if (u < 0.75) { const k = (u - 0.50) / 0.25; return [0.68 - k * 0.72, -0.02 + k * 0.82]; }
    const k = (u - 0.75) / 0.25; return [-0.04 - k * 0.64, 0.80 - k * 0.75];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.set(preBuf);

    const [pNu, pNv] = puckState(u);
    const [trNu, trNv] = puckState(((t - 1) + N) % N / N);
    const sparkL = t < 3 || t > 45;
    const sparkR = t > 21 && t < 27;
    const sparkW = (t > 9 && t < 15) || (t > 33 && t < 39);

    // Subtle crisp cyan speed streak behind fast moving puck
    const [tx, ty] = rinkPos(trNu, trNv);
    for (let dx = -2; dx <= 3; dx++) data[Math.round(ty) * size + Math.round(tx) + dx] = puckR[6];

    const lMNu = -0.78 + (sparkL ? 0.08 : 0), lMNv = clamp(pNv * 0.6, -0.45, 0.45);
    const rMNu = 0.78 - (sparkR ? 0.08 : 0), rMNv = clamp(-pNv * 0.45, -0.45, 0.45);
    const [mlx, mly] = rinkPos(lMNu, lMNv);
    const [mrx, mry] = rinkPos(rMNu, rMNv);
    const [px, py] = rinkPos(pNu, pNv);

    const objs = [
      { y: mly, f: () => drawMallet(mlx, mly) },
      { y: mry, f: () => drawMallet(mrx, mry) },
      { y: py,  f: () => drawPuck(px, py) },
    ].sort((a, b) => a.y - b.y);
    for (const o of objs) o.f();

    if (sparkL || sparkR || sparkW) {
      const sx = Math.round(px), sy = Math.round(py);
      for (const [ox, oy, c] of [[-9, -6, sparkGold], [9, -6, sparkGold], [0, -11, sparkWht], [-6, -10, sparkWht], [6, -10, sparkWht]]) {
        data[(sy + oy) * size + (sx + ox)] = c;
        data[(sy + oy) * size + (sx + ox + 1)] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return airhockey_hi;
}
]);
