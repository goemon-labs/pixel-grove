window.pixelBatch("2191-hi",[
function(){
const frameskip_hi = (() => {
  // コマ送り　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#0e1121"), outM: hex("#1a2038"), outL: hex("#2d3659"),
    r0: hex("#1a2038"), r1: hex("#2e3a5e"), r2: hex("#4d5d8c"), r3: hex("#8296c7"), r4: hex("#b8c9eb"),
    s0: hex("#b3c5de"), s1: hex("#d4e1f2"), s2: hex("#ebf2fa"),
    b0: hex("#0f2e7d"), b1: hex("#1850bd"), b2: hex("#2786f0"),
    b3: hex("#72c8ff"), b4: hex("#d4f4ff")
  };
  const bRamp = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothStep(x) { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); }
  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const pMask = new Uint8Array(size * size);
  const pExtr = new Uint8Array(size * size);

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    pMask.fill(0);
    pExtr.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    const pitch = 26;
    let holeShift = 0, triNudge = 0, flash = 0;
    if (t >= 10 && t < 24) {
      const u = smoothStep((t - 10) / 14);
      holeShift = u * pitch;
      triNudge = Math.sin(u * Math.PI) * 5.6;
      flash = Math.sin(u * Math.PI);
    } else if (t >= 24 && t < 31) {
      flash = Math.max(0, 1 - (t - 24) / 7) * 0.65;
    }

    // 1. Sleek metallic slate-navy film frame
    const fx0 = 16, fy0 = 31, fx1 = 143, fy1 = 128;
    for (let y = fy0; y <= fy1; y++) {
      const row = y * size;
      for (let x = fx0; x <= fx1; x++) {
        if (!inRoundRect(x, y, fx0, fy0, fx1, fy1, 10)) continue;
        occ[row + x] = 1;
        const inRail = y <= 52 || y >= 106 || x <= 22 || x >= 137;
        if (inRail) {
          let col = P.r1;
          if (y <= fy0 + 2 && x >= 26 && x <= 133) col = P.r4;
          else if (y <= fy0 + 4 || y === 106 || y === 107) col = P.r2;
          else if (y >= fy1 - 5 || y === 52 || y === 51) col = P.r0;
          else if (x <= fx0 + 2 && y < 120) col = P.r2;
          grid[row + x] = col;
        } else {
          grid[row + x] = (y <= 57 || x <= 26) ? P.s0 : (y > 100 ? P.s1 : P.s2);
        }
      }
    }

    // 2. Punched-through transparent sprocket perforations advancing 1 pitch right
    for (const [hy0, hy1] of [[37, 48], [111, 122]]) {
      for (let y = hy0; y <= hy1; y++) {
        const row = y * size;
        for (let x = 24; x <= 135; x++) {
          const modX = (((x - 24 - holeShift) % pitch) + pitch) % pitch;
          if (modX >= 4.2 && modX <= 17.2) {
            if (y === hy0 || y === hy1 || modX < 6.2 || modX > 15.2) {
              occ[row + x] = 1; grid[row + x] = P.outD;
            } else {
              occ[row + x] = 0; grid[row + x] = 0;
            }
          }
        }
      }
    }

    // 3. Bold 3D electric-blue play triangle centered across filmstrip
    const ts = Math.round(triNudge);
    const ax = 54 + ts, ay = 44, bx = 54 + ts, by = 114, cx = 114 + ts, cy = 79;
    for (let y = 40; y <= 122; y++) {
      const row = y * size;
      for (let x = 48; x <= 124; x++) {
        if (inTri(x, y, ax, ay, bx, by, cx, cy)) {
          pMask[row + x] = 1;
          for (let k = 1; k <= 6; k++) pExtr[(y + k) * size + x] = 1;
        }
      }
    }
    for (let y = 38; y <= 124; y++) {
      const row = y * size;
      for (let x = 46; x <= 126; x++) {
        const i = row + x;
        if (!pMask[i] && !pExtr[i] && (pMask[i - 1] || pMask[i + 1] || pMask[i - size] || pMask[i + size] || pExtr[i - 1] || pExtr[i + 1] || pExtr[i - size] || pExtr[i + size])) {
          occ[i] = 1; grid[i] = P.outD;
        }
      }
    }
    for (let y = 40; y <= 124; y++) {
      const row = y * size;
      for (let x = 48; x <= 124; x++) {
        if (pExtr[row + x]) { occ[row + x] = 1; grid[row + x] = P.b0; }
      }
    }
    for (let y = 40; y <= 118; y++) {
      const row = y * size;
      for (let x = 48; x <= 124; x++) {
        const i = row + x;
        if (!pMask[i]) continue;
        occ[i] = 1;
        const isTop = !pMask[i - size] || !pMask[i - 2 * size] || !pMask[i - 3 * size];
        const isLeft = x <= ax + 3;
        const isBot = !pMask[i + size] || !pMask[i + 2 * size];
        let v = 0.56 + (79 - y) / 90 * 0.24 - (x - 54) / 140 * 0.14;
        if (isBot && y > 80) v = 0.24;
        else if (isTop || isLeft) v = 0.78;
        if (flash > 0.25 && (isTop || isLeft || (x > 78 && y < 82))) v = Math.min(1, v + flash * 0.36);
        grid[i] = bRamp[clamp(Math.floor(v * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.16), 0, 4)];
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return frameskip_hi;
},
function(){
const slowmotion_hi = (() => {
  // スロー再生　12fps・48コマ
  const size = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#0d1122"), outM: hex("#1a2542"), outL: hex("#2d406b"),
    r0: hex("#142045"), r1: hex("#213873"), r2: hex("#3a60ad"), r3: hex("#6398e0"),
    g0: hex("#2ca8f0"), g1: hex("#85e0ff"), g2: hex("#e6f9ff"),
    c0: hex("#1559ab"), c1: hex("#2694e0"), c2: hex("#4ec9fc"), c3: hex("#9ce8ff"), c4: hex("#ebfaff")
  };
  const cRamp = [P.c0, P.c1, P.c2, P.c3, P.c4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  const cx = 79.5, cy = 79.5, rOut = 61.5, rIn = 46.0;
  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const pMask = new Uint8Array(size * size);
  const pExtr = new Uint8Array(size * size);

  // Precompute center triangle mask
  const ax = 61, ay = 49, bx = 61, by = 109, pxT = 111, pyT = 79;
  for (let y = 45; y <= 116; y++) {
    for (let x = 56; x <= 116; x++) {
      if (inTri(x, y, ax, ay, bx, by, pxT, pyT)) {
        pMask[y * size + x] = 1;
        for (let k = 1; k <= 6; k++) pExtr[(y + k) * size + x] = 1;
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const numDashes = 5;
    const dashStep = (t / N) * (numDashes + 1.5);

    // 1. Navy ring (right solid arc + 5 left dashes lighting up slowly bottom -> top)
    for (let y = 14; y <= 145; y++) {
      const dy = y - cy, row = y * size;
      for (let x = 14; x <= 145; x++) {
        const dx = x - cx, r = Math.hypot(dx, dy);
        if (r < rIn || r > rOut) continue;
        let ang = Math.atan2(dy, dx);
        if (ang < -Math.PI / 2) ang += TAU;
        let lit = -1;
        if (ang <= Math.PI / 2) {
          lit = 0;
        } else {
          const slotF = ((ang - Math.PI / 2) / Math.PI) * numDashes;
          const idx = Math.floor(slotF), frac = slotF - idx;
          if (frac >= 0.16 && frac <= 0.84) {
            const dist = Math.abs(idx - (dashStep - 0.3));
            lit = dist < 0.72 ? 2 : (dist < 1.35 || idx < Math.floor(dashStep)) ? 1 : 0;
          }
        }
        if (lit < 0) continue;
        const i = row + x;
        occ[i] = 1;
        const isTop = dy < -20 && r > rOut - 5;
        const isBot = dy > 22 || r < rIn + 3.2;
        if (lit === 2) grid[i] = isBot ? P.g1 : P.g2;
        else if (lit === 1) grid[i] = dy < 0 ? P.g1 : P.g0;
        else grid[i] = isTop ? P.r3 : dy < 0 ? P.r2 : isBot ? P.r0 : P.r1;
      }
    }

    // 2. Centered 3D cyan-sky play triangle with moving glossy sheen
    for (let y = 44; y <= 118; y++) {
      const row = y * size;
      for (let x = 55; x <= 118; x++) {
        const i = row + x;
        if (!pMask[i] && !pExtr[i] && (pMask[i - 1] || pMask[i + 1] || pMask[i - size] || pMask[i + size] || pExtr[i - 1] || pExtr[i + 1] || pExtr[i - size] || pExtr[i + size])) {
          occ[i] = 1; grid[i] = P.outD;
        }
      }
    }
    for (let y = 45; y <= 118; y++) {
      const row = y * size;
      for (let x = 56; x <= 116; x++) {
        if (pExtr[row + x]) { occ[row + x] = 1; grid[row + x] = P.c0; }
      }
    }
    const sheen = 47 + (t / N) * 85;
    for (let y = 45; y <= 114; y++) {
      const row = y * size;
      for (let x = 56; x <= 116; x++) {
        const i = row + x;
        if (!pMask[i]) continue;
        occ[i] = 1;
        const isTop = !pMask[i - size] || !pMask[i - 2 * size] || !pMask[i - 3 * size];
        const isBot = !pMask[i + size] || !pMask[i + 2 * size];
        const isLeft = x <= ax + 3;
        let v = isBot && y > 79 ? 0.28 : isTop || isLeft ? 0.78 : 0.56;
        if (Math.abs((x + (y - 79) * 0.4) - sheen) < 5.5 && !isBot) v = 0.96;
        grid[i] = cRamp[clamp(Math.floor(v * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.16), 0, 4)];
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return slowmotion_hi;
},
function(){
const audiowave_hi = (() => {
  // 音声波形　12fps・48コマ
  const size = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#0d172e"), outM: hex("#1d325c"), outL: hex("#2d4e85"),
    ax0: hex("#1f3d70"), ax1: hex("#4d85c7"),
    c0: hex("#1456a6"), c1: hex("#2691e0"), c2: hex("#4ac8fa"), c3: hex("#99e9ff"), c4: hex("#e8fbff")
  };
  const cRamp = [P.c0, P.c1, P.c2, P.c3, P.c4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const cy = 79.5;

    // 1. Thin beveled horizontal baseline axis
    for (let x = 16; x <= 143; x++) {
      occ[78 * size + x] = 1; grid[78 * size + x] = P.ax1;
      occ[79 * size + x] = 1; grid[79 * size + x] = P.ax1;
      occ[80 * size + x] = 1; grid[80 * size + x] = P.ax0;
      occ[81 * size + x] = 1; grid[81 * size + x] = P.ax0;
    }

    // 2. Seven glossy rounded vertical capsule bars pulsing left -> right
    const bars = 7, hw = 6.2;
    for (let i = 0; i < bars; i++) {
      const bx = 26.5 + i * 17.8;
      const w = 0.5 + 0.5 * Math.sin(i * 0.85 - phase);
      const w2 = 0.5 + 0.5 * Math.sin(i * 1.45 - phase * 2 + 0.8);
      const crest = w * 0.72 + w2 * 0.28;
      const halfH = Math.round(12 + crest * 44);
      const x0 = Math.round(bx - hw), x1 = Math.round(bx + hw);
      const y0 = Math.round(cy - halfH), y1 = Math.round(cy + halfH);

      for (let y = y0; y <= y1; y++) {
        const row = y * size;
        for (let x = x0; x <= x1; x++) {
          let inside = true;
          if (y < y0 + hw) inside = Math.hypot(x - bx, y0 + hw - y) <= hw + 0.4;
          else if (y > y1 - hw) inside = Math.hypot(x - bx, y - (y1 - hw)) <= hw + 0.4;
          if (!inside) continue;
          occ[row + x] = 1;
          const relX = (x - bx) / hw;
          let v = 0.54 - relX * 0.36;
          if (y >= y1 - 4) v -= 0.32;
          if (y <= y0 + 5 && relX <= 0.15 && crest > 0.55) v = 0.96;
          else if (y <= y0 + 3 && relX <= -0.1) v = 0.94;
          if ((y === 78 || y === 79) && relX <= -0.25) v = Math.max(v, 0.82);
          grid[row + x] = cRamp[clamp(Math.floor(v * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.16), 0, 4)];
        }
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return audiowave_hi;
},
function(){
const switchcamera_hi = (() => {
  // カメラ切り替え　12fps・48コマ
  const size = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const P = {
    outD: hex("#0d101e"), outM: hex("#1a223b"), outL: hex("#2d3c66"),
    b0: hex("#151c38"), b1: hex("#212e59"), b2: hex("#384c85"), b3: hex("#637ec0"),
    s0: hex("#0c1226"), s1: hex("#141e3b"),
    w0: hex("#879ec2"), w1: hex("#d6e2f5"), w2: hex("#ffffff"),
    l0: hex("#364259"), l1: hex("#577587"),
    g0: hex("#21b05e"), g1: hex("#73f591"), g2: hex("#ebffe8")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothStep(x) { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); }
  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  // Precompute static beveled navy camera housing & recessed dark circular lens
  const bodyMask = new Uint8Array(size * size);
  const bodyBuf = new Uint32Array(size * size);
  const cx = 79.5, cy = 88.5, lensR = 34.8;

  for (let y = 28; y <= 130; y++) {
    const row = y * size;
    for (let x = 18; x <= 141; x++) {
      const inMain = inRoundRect(x, y, 19, 47, 139, 127, 14);
      const humpW = 24 + Math.max(0, (y - 31) * 0.48);
      const inHump = y >= 31 && y <= 52 && Math.abs(x - cx) <= humpW;
      const inShut = y >= 40 && y <= 49 && x >= 33 && x <= 48;
      if (inMain || inHump || inShut) bodyMask[row + x] = 1;
    }
  }
  for (let y = 28; y <= 130; y++) {
    const row = y * size;
    for (let x = 18; x <= 141; x++) {
      const i = row + x;
      if (!bodyMask[i]) continue;
      const isTop = !bodyMask[i - size] || !bodyMask[i - 2 * size];
      const isLeft = !bodyMask[i - 1] || !bodyMask[i - 2];
      const isBot = !bodyMask[i + size] || !bodyMask[i + 2 * size] || !bodyMask[i + 3 * size] || y >= 121;
      let col = P.b1;
      if (isBot) col = P.b0;
      else if (y <= 33 && x >= 58 && x <= 98) col = P.b3;
      else if (y >= 47 && y <= 49 && x >= 103 && x <= 130) col = P.b3;
      else if (isTop || isLeft) col = P.b2;
      if (y >= 117 && y <= 119 && x >= 31 && x <= 128) col = P.b2;
      const d = Math.hypot(x - cx, y - cy);
      if (d <= lensR) col = d < lensR - 3.5 && y > cy - 16 ? P.s1 : P.s0;
      else if (d <= lensR + 2.4) col = P.outD;
      bodyBuf[i] = col;
    }
  }

  const grid = new Uint32Array(size * size);
  const aMask = new Uint8Array(size * size);

  return function(frame = 0) {
    grid.set(bodyBuf);
    aMask.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let rot = 0, lamp = 0;
    if (t >= 8 && t < 26) rot = smoothStep((t - 8) / 18) * Math.PI;
    else if (t >= 26 && t < 42) {
      rot = Math.PI;
      lamp = Math.sin(((t - 26) / 16) * Math.PI);
    }

    // Two bold curved white swap arrows rotating 180° inside circular lens
    const arcR = 22.5, thick = 5.0;
    for (let k = 0; k < 2; k++) {
      const baseA = rot + k * Math.PI;
      const a0 = baseA - 2.38, a1 = baseA - 0.56;
      for (let i = 0; i <= 54; i++) {
        const a = a0 + ((a1 - a0) * i) / 54;
        const px = cx + Math.cos(a) * arcR, py = cy + Math.sin(a) * arcR;
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            if (dx * dx + dy * dy <= thick * thick) aMask[Math.round(py + dy) * size + Math.round(px + dx)] = 1;
          }
        }
      }
      const tipX = cx + Math.cos(a1 + 0.34) * arcR, tipY = cy + Math.sin(a1 + 0.34) * arcR;
      const bX = cx + Math.cos(a1 - 0.14) * (arcR + 10), bY = cy + Math.sin(a1 - 0.14) * (arcR + 10);
      const cX = cx + Math.cos(a1 - 0.14) * (arcR - 10), cY = cy + Math.sin(a1 - 0.14) * (arcR - 10);
      for (let y = 52; y <= 125; y++) {
        const row = y * size;
        for (let x = 44; x <= 116; x++) {
          if (inTri(x, y, tipX, tipY, bX, bY, cX, cY)) aMask[row + x] = 1;
        }
      }
    }
    for (let y = 52; y <= 125; y++) {
      const row = y * size;
      for (let x = 44; x <= 116; x++) {
        const i = row + x;
        if (!aMask[i]) continue;
        const isBot = !aMask[i + size] || !aMask[i + 2 * size];
        const isTop = !aMask[i - size];
        grid[i] = isBot && !isTop ? P.w0 : y > cy + 4 && !isTop ? P.w1 : P.w2;
      }
    }

    // Upper-right emerald LED indicator lamp
    const lx = 122, ly = 61;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        const i = (ly + dy) * size + (lx + dx);
        if (lamp > 0.2) {
          if (d <= 2.8) grid[i] = P.g2;
          else if (d <= 5.4) grid[i] = P.g1;
          else if (d <= 7.5 && lamp > 0.55) grid[i] = P.g0;
        } else {
          if (d <= 5.2) grid[i] = dx < -1 && dy < -1 ? P.l1 : P.l0;
          else if (d <= 7.0) grid[i] = P.outD;
        }
      }
    }
    if (lamp > 0.65) {
      for (const [ox, oy] of [[-9, 0], [9, 0], [0, -9], [0, 9]]) grid[(ly + oy) * size + (lx + ox)] = P.g0;
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (bodyMask[i]) data[i] = grid[i];
        else if (bodyMask[i - 1] || bodyMask[i + 1] || bodyMask[i - size] || bodyMask[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return switchcamera_hi;
},
function(){
const mirrorhorizontal_hi = (() => {
  // 左右反転　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#0f1529"), outM: hex("#1d2a4d"), outL: hex("#324778"),
    ax0: hex("#26355c"), ax1: hex("#5e78ad"),
    b0: hex("#113485"), b1: hex("#1d64d1"), b2: hex("#369df5"), b3: hex("#7ed4ff"),
    p0: hex("#a3bede"), p1: hex("#cfe0f2"), p2: hex("#eef5ff")
  };
  const bRamp = [P.b0, P.b1, P.b2, P.b3];
  const pRamp = [P.p0, P.p1, P.p2];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothStep(x) { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const lMask = new Uint8Array(size * size);
  const rMask = new Uint8Array(size * size);
  for (let y = 26; y <= 132; y++) {
    for (let x = 18; x <= 142; x++) {
      if (inTri(x, y, 66, 35, 66, 123, 21, 123)) lMask[y * size + x] = 1;
      if (inTri(x, y, 92, 35, 92, 123, 137, 123)) rMask[y * size + x] = 1;
    }
  }

  function shadeTri(mask, isLeft, fillProg, active) {
    const xMin = isLeft ? 21 : 92, xMax = isLeft ? 66 : 137;
    const span = xMax - xMin;
    for (let y = 34; y <= 124; y++) {
      const row = y * size;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!mask[i]) continue;
        occ[i] = 1;
        const uAxis = isLeft ? (xMax - x) / span : (x - xMin) / span;
        const level = fillProg - uAxis;
        const th = bayer[y & 3][x & 3] / 16;
        const isBlue = level > 0.22 ? true : level < -0.18 ? false : ((level + 0.18) / 0.40) > th;
        const isBot = !mask[i + size] || !mask[i + 3 * size] || y >= 119;
        const isTop = !mask[i - size] || !mask[i - 2 * size];
        const isAxisSide = isLeft ? !mask[i + 1] : !mask[i - 1];
        if (isBlue) {
          let col = isBot ? P.b0 : isTop || (isAxisSide && !isLeft) ? P.b3 : isAxisSide && isLeft ? P.b1 : P.b2;
          if (Math.abs(level) < 0.14 && active) col = P.b3;
          grid[i] = col;
        } else {
          grid[i] = isBot ? P.p0 : isTop ? P.p2 : isAxisSide ? P.p0 : P.p1;
        }
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let leftFill = 1, rightFill = 0, axisPulse = 0;
    if (t >= 6 && t < 20) {
      const u = smoothStep((t - 6) / 14);
      leftFill = 1 - u; rightFill = u; axisPulse = Math.sin(u * Math.PI);
    } else if (t >= 20 && t < 28) {
      leftFill = 0; rightFill = 1;
    } else if (t >= 28 && t < 42) {
      const u = smoothStep((t - 28) / 14);
      leftFill = u; rightFill = 1 - u; axisPulse = Math.sin(u * Math.PI);
    }

    shadeTri(lMask, true, leftFill, axisPulse > 0.1);
    shadeTri(rMask, false, rightFill, axisPulse > 0.1);

    // Crisp vertical dashed symmetry axis
    for (let d = 0; d < 5; d++) {
      const y0 = 24 + d * 23, y1 = y0 + 12;
      const lit = axisPulse > 0.45 && (d === Math.floor((t / 3) % 5) || axisPulse > 0.8);
      for (let y = y0; y <= y1; y++) {
        const row = y * size;
        for (let x = 75; x <= 83; x++) {
          occ[row + x] = 1;
          grid[row + x] = lit ? (x < 80 ? P.b3 : P.b2) : (x < 80 ? P.ax1 : P.ax0);
        }
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mirrorhorizontal_hi;
},
function(){
const distribute_hi = (() => {
  // 均等に配置　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#0d1122"), outM: hex("#1a2442"), outL: hex("#2d3c66"),
    g0: hex("#151c38"), g1: hex("#23305c"), g2: hex("#425690"), g3: hex("#6e8cc7"),
    b0: hex("#113482"), b1: hex("#1b5ec9"), b2: hex("#3294f2"), b3: hex("#7ed2ff"), b4: hex("#d9f6ff")
  };
  const bRamp = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothStep(x) { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); }
  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function drawBar(x0, y0, x1, y1, glow) {
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 5)) continue;
        occ[row + x] = 1;
        const isTop = y <= y0 + 3, isLeft = x <= x0 + 2, isBot = y >= y1 - 5, isRight = x >= x1 - 2;
        let v = isBot ? 0.16 : isRight ? 0.34 : isTop || isLeft ? 0.78 : 0.56;
        if (glow > 0.1) v = Math.min(1, v + glow * 0.36);
        grid[row + x] = bRamp[clamp(Math.floor(v * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.16), 0, 4)];
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let align = 0, centerGlow = 0;
    if (t >= 6 && t < 20) align = smoothStep((t - 6) / 14);
    else if (t >= 20 && t < 34) {
      align = 1;
      centerGlow = Math.sin(((t - 20) / 14) * Math.PI);
    } else if (t >= 34 && t < 46) align = 1 - smoothStep((t - 34) / 12);

    // Left & right navy reference vertical guide lines
    for (const [gx0, gx1] of [[19, 27], [132, 140]]) {
      for (let y = 24; y <= 134; y++) {
        const row = y * size;
        for (let x = gx0; x <= gx1; x++) {
          occ[row + x] = 1;
          grid[row + x] = y <= 26 ? P.g3 : y <= 29 || x <= gx0 + 1 ? P.g2 : y >= 130 || x >= gx1 - 1 ? P.g0 : P.g1;
        }
      }
    }

    // Three rounded blue vertical bars of distinct heights aligning smoothly
    const lx = Math.round(33 + (40 - 33) * align);
    const mx = Math.round(59 + (70 - 59) * align);
    const rx = Math.round(106 + (101 - 106) * align);

    drawBar(lx, 40, lx + 18, 118, 0);
    drawBar(mx, 28, mx + 18, 130, centerGlow);
    drawBar(rx, 49, rx + 18, 108, 0);

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return distribute_hi;
},
function(){
const bringfront_hi = (() => {
  // 最前面に移動　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#0e1326"), outM: hex("#1d2847"), outL: hex("#32426b"),
    w0: hex("#879cc0"), w1: hex("#c2d0e6"), w2: hex("#e6edf7"), w3: hex("#ffffff"),
    b0: hex("#113482"), b1: hex("#1c62d0"), b2: hex("#3298f6"), b3: hex("#7cd0ff"), b4: hex("#e0f8ff")
  };
  const bRamp = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothStep(x) { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); }
  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const mask = new Uint8Array(size * size);

  function drawSquare(x0, y0, sz, r, isBlue, sheenPos, isFrontOverWhite, wb) {
    const x1 = x0 + sz - 1, y1 = y0 + sz - 1;
    mask.fill(0);
    for (let y = Math.max(4, y0); y <= Math.min(size - 5, y1); y++) {
      const row = y * size;
      for (let x = Math.max(4, x0); x <= Math.min(size - 5, x1); x++) {
        if (inRoundRect(x, y, x0, y0, x1, y1, r)) mask[row + x] = 1;
      }
    }
    if (isBlue && isFrontOverWhite && wb) {
      for (let y = Math.max(4, y0 + 5); y <= Math.min(size - 5, y1 + 8); y++) {
        for (let x = Math.max(4, x0 - 6); x <= Math.min(size - 5, x1); x++) {
          const sx = x + 5, sy = y - 5;
          if (sx >= 0 && sx < size && sy >= 0 && sy < size && mask[sy * size + sx] && !mask[y * size + x]) {
            if (x >= wb[0] && x <= wb[1] && y >= wb[2] && y <= wb[3] && occ[y * size + x] && grid[y * size + x] !== P.outD) {
              grid[y * size + x] = P.w1;
            }
          }
        }
      }
    }
    for (let y = Math.max(2, y0 - 2); y <= Math.min(size - 3, y1 + 2); y++) {
      const row = y * size;
      for (let x = Math.max(2, x0 - 2); x <= Math.min(size - 3, x1 + 2); x++) {
        const i = row + x;
        if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) {
          occ[i] = 1; grid[i] = P.outD;
        }
      }
    }
    for (let y = Math.max(4, y0); y <= Math.min(size - 5, y1); y++) {
      const row = y * size;
      for (let x = Math.max(4, x0); x <= Math.min(size - 5, x1); x++) {
        const i = row + x;
        if (!mask[i]) continue;
        occ[i] = 1;
        const isTop = !mask[i - size] || !mask[i - 2 * size];
        const isLeft = !mask[i - 1] || !mask[i - 2];
        const isBot = !mask[i + size] || !mask[i + 2 * size] || y >= y1 - 5;
        const isRight = !mask[i + 1] || !mask[i + 2];
        if (isBlue) {
          let v = isBot ? 0.16 : isRight ? 0.34 : isTop || isLeft ? 0.78 : 0.56;
          if (sheenPos >= 0) {
            const d = Math.abs(((x - x0) + (y - y0) * 0.7) - sheenPos);
            if (d < 7 && !isBot) v = 0.96;
            else if (d < 14 && v < 0.75) v = 0.76;
          }
          grid[i] = bRamp[clamp(Math.floor(v * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.16), 0, 4)];
        } else {
          grid[i] = isBot ? P.w0 : isRight ? P.w1 : y >= y1 - 10 ? P.w2 : P.w3;
        }
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    const wx = 26, wy = 59, sz = 75, r = 14;
    let bx = 52, by = 31, blueFront = false, sheenPos = -40;
    if (t >= 7 && t < 18) {
      const u = smoothStep((t - 7) / 11);
      bx = Math.round(52 + 16 * u); by = Math.round(31 - 14 * u); blueFront = false;
    } else if (t >= 18 && t < 30) {
      const u = smoothStep((t - 18) / 12);
      bx = Math.round(68 - 16 * u); by = Math.round(17 + 14 * u); blueFront = true;
      sheenPos = -10 + u * 140;
    } else if (t >= 30 && t < 39) {
      bx = 52; by = 31; blueFront = true;
    } else if (t >= 39) {
      const u = smoothStep((t - 39) / 9);
      bx = Math.round(52 + Math.sin(u * Math.PI) * 14);
      by = Math.round(31 - Math.sin(u * Math.PI) * 12);
      blueFront = u < 0.45;
    }

    const wb = [wx, wx + sz - 1, wy, wy + sz - 1];
    if (blueFront) {
      drawSquare(wx, wy, sz, r, false, -40, false, null);
      drawSquare(bx, by, sz, r, true, sheenPos, true, wb);
    } else {
      drawSquare(bx, by, sz, r, true, -40, false, null);
      drawSquare(wx, wy, sz, r, false, -40, false, null);
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bringfront_hi;
},
function(){
const handpan_hi = (() => {
  // 手のひらツール　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#14192e"), outM: hex("#263052"), outL: hex("#42527a"),
    w0: hex("#8599bf"), w1: hex("#b8c9e6"), w2: hex("#e1eafa"), w3: hex("#ffffff"),
    c0: hex("#4968a6"), c1: hex("#76a2e0")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothStep(x) { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); }
  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const mask = new Uint8Array(size * size);

  function capsule(x0, y0, x1, y1, r0, r1) {
    mask.fill(0);
    const minX = Math.max(4, Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 2));
    const maxX = Math.min(size - 5, Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 2));
    const minY = Math.max(4, Math.floor(Math.min(y0, y1) - Math.max(r0, r1) - 2));
    const maxY = Math.min(size - 5, Math.ceil(Math.max(y0, y1) + Math.max(r0, r1) + 2));
    const vx = x1 - x0, vy = y1 - y0, vl2 = Math.max(0.01, vx * vx + vy * vy);

    for (let y = minY; y <= maxY; y++) {
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x0) * vx + (y - y0) * vy) / vl2, 0, 1);
        const r = r0 + (r1 - r0) * u;
        if (Math.hypot(x - (x0 + u * vx), y - (y0 + u * vy)) <= r) mask[row + x] = 1;
      }
    }
    for (let y = minY; y <= maxY; y++) {
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (!mask[i] && occ[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) {
          grid[i] = P.outD;
        }
      }
    }
    for (let y = minY; y <= maxY; y++) {
      const row = y * size;
      for (let x = minX; x <= maxX; x++) {
        const i = row + x;
        if (!mask[i]) continue;
        occ[i] = 1;
        const isTop = !mask[i - size] || !mask[i - 2 * size];
        const isBot = !mask[i + size] || !mask[i + 2 * size];
        const isRight = !mask[i + 1] || !mask[i + 2];
        grid[i] = isBot ? P.w1 : isRight ? P.w2 : isTop ? P.w3 : P.w3;
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let curl = 0, ox = -5, oy = 0;
    if (t >= 9 && t < 17) {
      curl = smoothStep((t - 9) / 8); ox = -5; oy = curl * 5.8;
    } else if (t >= 17 && t < 30) {
      const u = smoothStep((t - 17) / 13);
      curl = 1; ox = -5 + u * 18.5; oy = 5.8 - Math.sin(u * Math.PI) * 2.2;
    } else if (t >= 30 && t < 38) {
      curl = 1 - smoothStep((t - 30) / 8); ox = 13.5; oy = curl * 5.8;
    } else if (t >= 38) {
      curl = 0; ox = 13.5 - smoothStep((t - 38) / 10) * 18.5;
    }

    const cx = Math.round(80 + ox), cy = Math.round(85 + oy);

    // 1. Plump gloved palm
    const px0 = cx - 23, py0 = Math.round(cy - 16 + curl * 4.5), px1 = cx + 26, py1 = cy + 28;
    for (let y = py0; y <= py1; y++) {
      const row = y * size;
      for (let x = px0; x <= px1; x++) {
        if (!inRoundRect(x, y, px0, py0, px1, py1, 16)) continue;
        occ[row + x] = 1;
        const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.1;
        grid[row + x] = y >= py1 - 5 ? P.w1 : x >= px1 - 4 + d * 2 ? P.w2 : P.w3;
      }
    }

    // 2. Classic glove cuff with slate-blue trim stripe
    const cY0 = py1 - 4, cY1 = cY0 + 21, cX0 = cx - 19, cX1 = cx + 21;
    for (let y = cY0; y <= cY1; y++) {
      const row = y * size;
      for (let x = cX0; x <= cX1; x++) {
        if (!inRoundRect(x, y, cX0, cY0, cX1, cY1, 7)) continue;
        occ[row + x] = 1;
        if (y <= cY0 + 1) grid[row + x] = P.outD;
        else if (y >= cY1 - 4) grid[row + x] = P.w0;
        else if (y >= cY0 + 5 && y <= cY0 + 8) grid[row + x] = x < cx + 4 ? P.c1 : P.c0;
        else if (x >= cX1 - 5) grid[row + x] = P.w1;
        else if (x >= cX1 - 10) grid[row + x] = P.w2;
        else grid[row + x] = P.w3;
      }
    }

    // 3. Four curling fingers (splayed open -> grabbing fist)
    const fingers = [
      { bx: -17.5, by: -12, txO: -27, tyO: -51, txC: -15, tyC: -27, r: 7.2 },
      { bx: -4.6, by: -14, txO: -5.8, tyO: -60, txC: -3.5, tyC: -29, r: 7.7 },
      { bx: 8.8, by: -14, txO: 13.5, tyO: -56, txC: 8.2, tyC: -28, r: 7.4 },
      { bx: 21, by: -9.5, txO: 31.5, tyO: -44, txC: 19, tyC: -23, r: 6.5 }
    ];
    for (const f of fingers) {
      const bx = cx + f.bx, by = cy + f.by + curl * 7.0;
      const tx = cx + lerp(f.txO, f.txC, curl), ty = cy + lerp(f.tyO, f.tyC, curl);
      capsule(bx, by, tx, ty, f.r, f.r * (0.86 + 0.14 * curl));
      if (curl > 0.35) capsule(tx, ty, tx, ty + 10.5 * curl, f.r * 0.92, f.r * 0.85);
    }

    // Thumb folding inward over palm
    capsule(cx - 21, cy + 14, cx + lerp(-43, -24.5, curl), cy + lerp(-10.5, -5.8, curl), 8.4, 7.0);

    // Three classic vertical glove back seams
    for (const dx of [-7, 2.5, 11.5]) {
      const sy0 = py0 + 14 + Math.round(curl * 7), sy1 = py1 - 11;
      for (let y = sy0; y <= sy1; y++) {
        grid[y * size + Math.round(cx + dx)] = y >= sy1 - 2 ? P.w1 : P.w0;
        grid[y * size + Math.round(cx + dx) + 1] = P.w1;
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return handpan_hi;
},
function(){
const cornerradius_hi = (() => {
  // 角の丸み　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#0e162a"), outM: hex("#1d2b4e"), outL: hex("#324778"),
    b0: hex("#113485"), b1: hex("#1b62d0"), b2: hex("#349af7"), b3: hex("#7ed4ff"), b4: hex("#d9f6ff"),
    d0: hex("#5798e0"), d1: hex("#a3d6ff"),
    w0: hex("#8ea1c2"), w1: hex("#e0ebf7"), w2: hex("#ffffff")
  };
  const bRamp = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothStep(x) { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); }

  function inCornerBand(px, py, x0, y0, x1, y1, rOut, thick) {
    if (px < x0 || px > x1 || py < y0 || py > y1) return false;
    const cOutX = x0 + rOut, cOutY = y0 + rOut;
    if (px < cOutX && py < cOutY && Math.hypot(px - cOutX, py - cOutY) > rOut) return false;
    const rIn = Math.max(3.5, rOut - thick), ix0 = x0 + thick, iy0 = y0 + thick;
    if (px >= ix0 && py >= iy0) {
      const cInX = ix0 + rIn, cInY = iy0 + rIn;
      if (px >= cInX || py >= cInY) return false;
      if (Math.hypot(px - cInX, py - cInY) < rIn) return false;
    }
    return true;
  }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const bMask = new Uint8Array(size * size);

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    bMask.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let roundAmt = 0, sheen = -46;
    if (t >= 7 && t < 21) { roundAmt = smoothStep((t - 7) / 14); sheen = roundAmt * 94; }
    else if (t >= 21 && t < 30) { roundAmt = 1; sheen = 47 + (t - 21) * 7; }
    else if (t >= 30 && t < 44) roundAmt = 1 - smoothStep((t - 30) / 14);

    const x0 = 23, y0 = 23, x1 = 135, y1 = 135, thick = 22.5;
    const rOut = 4.6 + roundAmt * 77.5;

    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        if (inCornerBand(x, y, x0, y0, x1, y1, rOut, thick)) bMask[row + x] = 1;
      }
    }
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (!bMask[i]) continue;
        occ[i] = 1;
        const isTop = !bMask[i - size] || !bMask[i - 2 * size];
        const isLeft = !bMask[i - 1] || !bMask[i - 2];
        const isBot = !bMask[i + size] || !bMask[i + 2 * size] || (!bMask[i + 4 * size] && y > 42);
        const isRight = !bMask[i + 1] || !bMask[i + 2];
        let v = isBot && y > 38 ? 0.14 : isRight && x > 113 ? 0.32 : isTop || isLeft ? 0.80 : 0.56;
        if (roundAmt > 0.2 && Math.abs((x - y) - (sheen - 46)) < 8 && (isTop || isLeft || (x - x0) + (y - y0) < 90)) {
          v = isTop || isLeft ? 0.96 : 0.78;
        }
        grid[i] = bRamp[clamp(Math.floor(v * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.16), 0, 4)];
      }
    }

    // Subtle dashed cyan tether from corner curve to knob handle
    const kX = Math.round(73 + roundAmt * 35), kY = Math.round(73 + roundAmt * 35);
    const cDX = x0 + rOut * 0.29 + 11, cDY = y0 + rOut * 0.29 + 11;
    for (let i = 1; i < 6; i++) {
      if ((i & 1) === 0) continue;
      const u = i / 6;
      const dx = Math.round(cDX + (kX - cDX) * u), dy = Math.round(cDY + (kY - cDY) * u);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const idx = (dy + oy) * size + (dx + ox);
          if (!occ[idx]) { occ[idx] = 1; grid[idx] = oy < 0 ? P.d1 : P.d0; }
        }
      }
    }

    // White circular drag knob handle with tiny blue dot core
    const knobR = 12.8 + Math.sin(roundAmt * Math.PI) * 1.4;
    const ri = Math.ceil(knobR + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > knobR + 2.2) continue;
        const idx = (kY + dy) * size + (kX + dx);
        occ[idx] = 1;
        if (d > knobR) grid[idx] = P.outD;
        else if (d <= 4.2) grid[idx] = P.b2;
        else {
          const sun = -(dx * 0.45 + dy * 0.65) / knobR;
          const dth = (bayer[dy & 3][dx & 3] / 16 - 0.5) * 0.16;
          grid[idx] = sun + dth > 0.12 ? P.w2 : sun + dth < -0.32 ? P.w0 : P.w1;
        }
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cornerradius_hi;
},
function(){
const passwordkeypad_hi = (() => {
  // 暗証番号入力　12fps・48コマ
  const size = 160;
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

  const P = {
    outD: hex("#0c0e1c"), outM: hex("#1a223b"), outL: hex("#2d3c66"),
    b0: hex("#151c36"), b1: hex("#212b54"), b2: hex("#384a7d"), b3: hex("#637db8"),
    d0: hex("#0a1021"), d1: hex("#101a33"),
    k0: hex("#4c6191"), k1: hex("#a1b8db"), k2: hex("#d6e4f7"), k3: hex("#f7fbff"),
    kp: hex("#5cc6fc"),
    lOff: hex("#26385e"), l0: hex("#24b575"), l1: hex("#76f5a3"), l2: hex("#e8fff2")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r;
  }

  // Precompute static rounded navy keypad casing & dark display slot
  const baseBuf = new Uint32Array(size * size);
  const baseOcc = new Uint8Array(size * size);
  const x0 = 31, y0 = 17, x1 = 128, y1 = 142;

  for (let y = y0; y <= y1; y++) {
    const row = y * size;
    for (let x = x0; x <= x1; x++) {
      if (!inRoundRect(x, y, x0, y0, x1, y1, 14)) continue;
      baseOcc[row + x] = 1;
      let col = P.b1;
      if (y <= y0 + 2 && x >= 44 && x <= 114) col = P.b3;
      else if (y <= y0 + 5 || x <= x0 + 2) col = P.b2;
      else if (y >= y1 - 7 || (x >= x1 - 2 && y > 31)) col = P.b0;
      else if (y >= y1 - 10 && x >= 42 && x <= 116) col = P.b2;
      baseBuf[row + x] = col;
    }
  }
  for (let y = 28; y <= 47; y++) {
    const row = y * size;
    for (let x = 42; x <= 117; x++) {
      if (!inRoundRect(x, y, 42, 28, 117, 47, 5)) continue;
      baseBuf[row + x] = (y <= 32 || x <= 45) ? P.d0 : P.d1;
    }
  }
  for (let x = 44; x <= 115; x++) {
    baseBuf[26 * size + x] = P.outD;
    baseBuf[27 * size + x] = P.outD;
    baseBuf[49 * size + x] = P.b2;
  }

  const grid = new Uint32Array(size * size);
  const seqKeys = [4, 0, 8, 5];
  const pressWin = [[0, 5, 0], [8, 13, 1], [16, 21, 2], [24, 29, 3]];
  const dotXs = [54, 71, 88, 105], dotY = 38;
  const colXs = [42, 70, 98], rowYs = [58, 77, 96, 115];

  return function(frame = 0) {
    grid.set(baseBuf);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let pressedIdx = -1, dotsLit = 0, flashAll = false;
    for (const [s, e, idx] of pressWin) {
      if (t >= s && t <= e) pressedIdx = seqKeys[idx];
      if (t >= s && t < 39) dotsLit = Math.max(dotsLit, idx + 1);
    }
    if (t >= 32 && t <= 38) flashAll = true;
    if (t >= 39) dotsLit = 0;

    // 4 circular emerald LED dots inside recessed horizontal slot
    for (let i = 0; i < 4; i++) {
      const lit = i < dotsLit, dxC = dotXs[i];
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.4) continue;
          let col = P.lOff;
          if (lit) {
            if (flashAll) col = d <= 3.5 ? P.l2 : P.l1;
            else col = d <= 2.2 ? P.l2 : d <= 4.0 ? P.l1 : P.l0;
          }
          grid[(dotY + dy) * size + (dxC + dx)] = col;
        }
      }
    }

    // 3x4 blank raised silver-white square keycaps sinking sequentially
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const kIdx = r * 3 + c, pressed = kIdx === pressedIdx;
        const bx0 = colXs[c], bx1 = bx0 + 18, by0 = rowYs[r], by1 = by0 + 14;
        for (let y = by0; y <= by1; y++) {
          for (let x = bx0; x <= bx1; x++) grid[y * size + x] = P.outD;
        }
        const sink = pressed ? 4 : 0;
        for (let y = by0 + sink; y <= by1; y++) {
          for (let x = bx0; x <= bx1; x++) {
            const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.1;
            let col = pressed ? P.kp : P.k2;
            if (y >= by1 - 2) col = P.k0;
            else if (!pressed && y >= by1 - 4) col = P.k1;
            else if (y <= by0 + sink + 1 || (!pressed && x <= bx0 + 1)) col = P.k3;
            else if (pressed && d > 0.2) col = P.k3;
            grid[y * size + x] = col;
          }
        }
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (baseOcc[i]) data[i] = grid[i];
        else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - size] || baseOcc[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return passwordkeypad_hi;
}
]);
