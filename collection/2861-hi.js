window.pixelBatch("2861-hi",[
function(){
const gamingchair_hi = (() => {
  // ゲーミングチェア　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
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
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const blkR = makeRamp(["#181b29", "#2a3045", "#434c69", "#697599", "#9ba7c9"], 12);
  const redR = makeRamp(["#4d0a1a", "#8f152a", "#d4263b", "#f76368", "#ffaba8"], 12);
  const stlR = makeRamp(["#283042", "#586685", "#99abc9", "#dee6f2", "#ffffff"], 10);
  const outD = hex("#14121f"), outM = hex("#2d283d"), seam = hex("#161421");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function setPx(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    workCol[i] = col;
    workOcc[i] = 1;
  }
  function roundRect(x0, y0, x1, y1, r, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = Math.max(x0 + r, Math.min(x1 - r, x));
        const cy = Math.max(y0 + r, Math.min(y1 - r, y));
        if (Math.hypot(x - cx, y - cy) <= r) setPx(x, y, fn(x, y));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.fill(0);
    workOcc.fill(0);

    const recline = (0.5 - 0.5 * Math.cos(ph)) * 8.2;
    const swivel = Math.sin(ph) * 4.8;
    const cx = 80;

    // 1. Five-star caster base + 5 sculpted wheels
    const hubX = cx, hubY = 126;
    const legs = [[-36, 10], [-18, 17], [3, 18], [23, 13], [38, 5]];
    for (const [lx, ly] of legs) {
      const ex = hubX + lx + swivel * 0.25, ey = hubY + ly;
      // Dual caster wheel
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 5.0) {
            const col = d < 2.0 ? stlR[7] : sample(blkR, clamp(0.42 - dx * 0.06 - dy * 0.08, 0.05, 0.85), Math.round(ex + dx), Math.round(ey + 6 + dy), 0.05);
            setPx(ex + dx, ey + 6 + dy, col);
          }
        }
      }
      // Splayed spoke leg
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = hubX + (ex - hubX) * u, py = hubY - 3 + (ey - hubY + 3) * u;
        for (let w = -2.5; w <= 2.5; w += 0.8) {
          setPx(px, py + w, sample(blkR, clamp(0.62 - w * 0.16, 0.1, 0.9), Math.round(px), Math.round(py + w), 0.05));
        }
      }
    }
    // Chrome gas-lift cylinder & base collar
    for (let y = 98; y <= 128; y++) {
      for (let x = hubX - 6; x <= hubX + 6; x++) {
        const u = (x - hubX) / 6;
        const v = 0.28 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.62 - u * 0.18;
        setPx(x, y, sample(y > 112 ? stlR : blkR, clamp(v, 0.08, 0.98), x, y, 0.05));
      }
    }
    roundRect(cx - 19, 91, cx + 19, 102, 3.5, (x, y) => sample(blkR, y < 94 ? 0.6 : 0.22, x, y, 0.05));

    // 2. Back far-right armrest
    const rArmX = cx + 28 + swivel * 0.6;
    for (let y = 72; y <= 92; y++) {
      for (let x = -3; x <= 3; x++) setPx(rArmX + x, y, sample(blkR, 0.38 - x * 0.1, Math.round(rArmX + x), y, 0.05));
    }
    roundRect(rArmX - 10, 65, rArmX + 10, 72, 2.8, (x, y) => sample(blkR, y < 68 ? 0.68 : 0.22, x, y, 0.05));

    // 3. Reclining high bucket backrest with red leather bolsters & quilted center
    const pivotY = 88;
    for (let j = 0; j <= 70; j++) {
      const u = j / 70;
      const y = pivotY - j;
      const shiftX = -u * (8 + recline) + swivel * (0.4 + u * 0.4);
      const hw = u < 0.25 ? 24 - u * 9 :
                 u < 0.65 ? 21.8 + (u - 0.25) * 22 :
                 u < 0.85 ? 30.6 - (u - 0.65) * 45 :
                            21.6 - (u - 0.85) * 32;
      const bCx = cx - 4 + shiftX;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const x = Math.round(bCx + i);
        const ni = i / Math.max(1, hw);
        let col;
        if (Math.abs(ni) > 0.64) {
          const rv = 0.56 - ni * 0.34 + (u > 0.4 ? 0.10 : -0.05) - (Math.abs(ni) > 0.89 ? 0.32 : 0);
          col = sample(redR, clamp(rv, 0.06, 0.96), x, y, 0.06);
        } else {
          let bv = 0.46 - ni * 0.24 + (u > 0.72 ? 0.08 : 0);
          if (Math.abs(Math.abs(ni) - 0.62) < 0.06) col = seam;
          else if (u > 0.66 && u < 0.77 && Math.abs(Math.abs(ni) - 0.32) < 0.13) col = outD;
          else {
            if (u > 0.20 && u < 0.62 && Math.abs((j % 11) - 5.5) < 0.9 && Math.abs(ni) < 0.57) bv -= 0.24;
            col = sample(blkR, clamp(bv, 0.06, 0.92), x, y, 0.07);
          }
        }
        setPx(x, y, col);
      }
      if (j === 70) {
        for (let i = -13; i <= 12; i++) setPx(bCx + i, y, sample(blkR, i < 0 ? 0.85 : 0.62, Math.round(bCx + i), y, 0.04));
      }
    }

    // Strapped crimson headrest & lumbar pillows
    const hCx = cx - 4 - (8 + recline) * 0.88 + swivel * 0.75;
    roundRect(hCx - 16, 23, hCx + 16, 37, 5.5, (x, y) => sample(redR, clamp(0.68 - (y - 23) * 0.036 - (x - hCx) * 0.015, 0.08, 0.98), x, y, 0.06));
    const lCx = cx - 4 - (8 + recline) * 0.20 + swivel * 0.45;
    roundRect(lCx - 17, 70, lCx + 17, 83, 5.0, (x, y) => sample(redR, clamp(0.66 - (y - 70) * 0.038 - (x - lCx) * 0.014, 0.08, 0.98), x, y, 0.06));

    // 4. Bucket seat cushion with crimson side bolsters
    const sCx = cx + 6 + swivel * 0.45;
    roundRect(sCx - 31, 82, sCx + 31, 96, 6.0, (x, y) => {
      const dx = x - sCx, dy = y - 82;
      if (Math.abs(dy - 8) < 0.8) return seam;
      if (Math.abs(dx) > 19) return sample(redR, clamp(0.70 - dy * 0.04 - dx * 0.01, 0.08, 0.96), x, y, 0.06);
      return sample(blkR, clamp(0.72 - dy * 0.042 - dx * 0.008, 0.08, 0.95), x, y, 0.06);
    });

    // 5. Front-left T-shaped armrest
    const lArmX = cx - 24 + swivel * 0.85;
    for (let y = 72; y <= 97; y++) {
      for (let x = -3.5; x <= 3.5; x += 0.8) setPx(lArmX + x, y, sample(blkR, clamp(0.55 - x * 0.12, 0.06, 0.9), Math.round(lArmX + x), y, 0.05));
    }
    roundRect(lArmX - 12.5, 65.5, lArmX + 12.5, 73.5, 3.2, (x, y) => sample(blkR, clamp(0.78 - (y - 65.5) * 0.075, 0.12, 0.96), x, y, 0.05));

    // Selective dark outline
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 || x > 92 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gamingchair_hi;
},
function(){
const lowtable_hi = (() => {
  // ローテーブル　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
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
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const woodR = makeRamp(["#4d2712", "#874b21", "#bd7839", "#e0a55e", "#f5cf93", "#fff5de"], 18);
  const outD = hex("#241712"), outM = hex("#472f22"), sheenW = hex("#fffaf0");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const topMask = new Uint8Array(S * S);

  function putB(x, y, col, isTop = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    baseCol[i] = col;
    baseOcc[i] = 1;
    topMask[i] = isTop;
  }

  function drawLeg(xT, yT, xB, yB, wT, wB, isBack) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const lx = xT + (xB - xT) * u, ly = yT + (yB - yT) * u;
      const hw = (wT + (wB - wT) * u) * 0.5;
      for (let s = -hw; s <= hw; s += 0.5) {
        const un = s / hw;
        let v = isBack ? 0.24 : 0.48 - un * 0.28 + Math.sqrt(Math.max(0, 1 - un * un)) * 0.14;
        if (u < 0.16) v -= 0.18;
        putB(lx + s, ly, sample(woodR, clamp(v, 0.06, 0.90), Math.round(lx + s), Math.round(ly), 0.06));
      }
    }
  }

  // 1. Splayed tapered Scandinavian oak legs
  drawLeg(45, 73, 35, 102, 7.6, 4.8, true);
  drawLeg(115, 73, 125, 102, 7.6, 4.8, true);
  drawLeg(44, 86, 29, 126, 9.0, 5.4, false);
  drawLeg(116, 86, 131, 126, 9.0, 5.4, false);

  // 2. Rounded stadium-shaped tabletop spanning x=16..144 (~128px = 80% width!)
  const cx = 80, cy = 66, hw = 64, hh = 24.5, rad = 18.5;

  // Lower apron thick beveled edge
  for (let y = 40; y <= 102; y++) {
    for (let x = 14; x <= 146; x++) {
      const qx = Math.max(cx - (hw - rad), Math.min(cx + (hw - rad), x));
      const qy = Math.max((cy + 9.5) - (hh - rad), Math.min((cy + 9.5) + (hh - rad), y));
      const d = Math.hypot(x - qx, (y - qy) / 0.85);
      if (d <= rad) {
        let v = 0.26 - (x - cx) * 0.0028 - (y - (cy + 9.5)) * 0.012;
        if (y > cy + 22) v -= 0.14;
        putB(x, y, sample(woodR, clamp(v, 0.06, 0.56), x, y, 0.07));
      }
    }
  }
  // Upper smooth honey-oak tabletop surface with organic grain & plank seams
  for (let y = 36; y <= 96; y++) {
    for (let x = 14; x <= 146; x++) {
      const qx = Math.max(cx - (hw - rad), Math.min(cx + (hw - rad), x));
      const qy = Math.max(cy - (hh - rad), Math.min(cy + (hh - rad), y));
      const d = Math.hypot(x - qx, (y - qy) / 0.85);
      if (d <= rad) {
        const u = (x - (cx - hw)) / (hw * 2);
        const v = (y - (cy - hh)) / (hh * 2);
        const grain = Math.sin(v * 20 + Math.sin(u * 6.5) * 1.35) * 0.09 + Math.sin(v * 46 + u * 2.5) * 0.035;
        const knot = Math.hypot((x - 99) * 0.65, (y - 61) * 1.8);
        let lit = 0.66 - v * 0.20 + grain - (u - 0.35) * 0.08;
        if (d > rad - 2.6) lit += v < 0.45 ? 0.18 : -0.18;
        if (knot < 8.5 && knot > 5.0) lit -= 0.18;
        if ((Math.abs(y - 59) < 0.8 || Math.abs(y - 73) < 0.8) && u > 0.05 && u < 0.95) lit -= 0.18;
        putB(x, y, sample(woodR, clamp(lit, 0.12, 0.94), x, y, 0.07), 1);
      }
    }
  }

  // Selective outline baked once
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) sprite[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        sprite[i] = y > 92 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheen = -88 + ((t + 8) % N) / N * 182;

    data.set(sprite);
    for (let y = 36; y <= 96; y++) {
      const row = y * S;
      for (let x = 14; x <= 146; x++) {
        const i = row + x;
        if (!topMask[i]) continue;
        const diag = (x - cx) * 0.82 + (y - cy) * 1.25 - sheen;
        if (Math.abs(diag) < 7.2) {
          data[i] = lerpC(data[i], sheenW, Math.abs(diag) < 3.6 ? 0.68 : 0.35);
        } else if (Math.abs(diag - 13.0) < 2.4) {
          data[i] = lerpC(data[i], sheenW, 0.42);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lowtable_hi;
},
function(){
const cubestorage_hi = (() => {
  // カラーボックス　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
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
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const cabR = makeRamp(["#697c9c", "#9ab0cc", "#d3e0f0", "#f2f6fc", "#ffffff"], 12);
  const bluR = makeRamp(["#0f4c8c", "#1d82cf", "#45b2f0", "#99dcff"], 12);
  const yelR = makeRamp(["#8c4f0e", "#cf8d17", "#f5c436", "#ffe880"], 12);
  const recess = hex("#3a455c"), outD = hex("#1b2136"), outM = hex("#36415e");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putPx(colBuf, occBuf, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    colBuf[i] = col;
    occBuf[i] = 1;
  }
  function rect(colBuf, occBuf, x0, y0, x1, y1, col) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) putPx(colBuf, occBuf, x, y, col);
    }
  }

  function drawBin(colBuf, occBuf, x0, y0, w, h, ramp, pull) {
    const bx = Math.round(x0 - pull * 1.15);
    const by = Math.round(y0 + pull * 0.65);

    if (pull > 0.5) {
      const depth = Math.ceil(pull * 1.15) + 3;
      // Right side depth of pulled-out canvas bin
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < depth; i++) {
          const py = by + j - Math.round(i * 0.55);
          const px = bx + w + i;
          putPx(colBuf, occBuf, px, py, sample(ramp, clamp(0.26 - i / depth * 0.14 + (j < 4 ? 0.12 : 0), 0.04, 0.72), px, py, 0.06));
        }
      }
      // Top rim & dark inside opening of pulled-out bin
      for (let i = 0; i < w; i++) {
        for (let d = 0; d < depth; d++) {
          const px = bx + i + d, py = by - Math.round(d * 0.55);
          const rim = d <= 1 || d >= depth - 2 || i <= 1 || i >= w - 2;
          putPx(colBuf, occBuf, px, py, rim ? sample(ramp, 0.85, px, py, 0.04) : sample(ramp, 0.14, px, py, 0.05));
        }
      }
      for (let j = 0; j < h; j++) putPx(colBuf, occBuf, bx + w, by + j, outD);
    }

    // Front textured canvas fabric face
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const weave = (((i + j) % 3 === 0) ? 0.045 : -0.025) + (((i ^ j) & 1) ? 0.015 : -0.015);
        let v = 0.56 - (j / h) * 0.18 - (i / w) * 0.14 + weave;
        if (j <= 2 || i <= 1) v = 0.88;
        else if (j >= h - 3 || i >= w - 2) v = 0.18;
        let col = sample(ramp, clamp(v, 0.04, 0.96), bx + i, by + j, 0.06);
        if (pull > 0.8 && (i === 0 || i === w - 1 || j === 0 || j === h - 1)) col = outD;
        putPx(colBuf, occBuf, bx + i, by + j, col);
      }
    }
    // Recessed oval hand-hole handle
    const hcx = bx + w * 0.5, hcy = by + 10.5;
    for (let dy = -4.2; dy <= 4.2; dy++) {
      for (let dx = -9.5; dx <= 9.5; dx++) {
        const d = (dx * dx) / 90 + (dy * dy) / 17.5;
        if (d <= 1.0) putPx(colBuf, occBuf, hcx + dx, hcy + dy, dy < -1.0 ? outD : recess);
      }
    }
  }

  // Cabinet coordinates spanning y=19..145 (~126px = 79% height!)
  const xL = 39, xR = 107, yT = 27, yB = 143;
  const dxS = 20, dyS = -10;

  // Top flat white laminate panel
  for (let d = 0; d <= dxS; d++) {
    const sy = yT + Math.round((d / dxS) * dyS);
    for (let x = xL + d; x <= xR + d; x++) {
      putPx(baseCol, baseOcc, x, sy, sample(cabR, d === 0 || d === dxS ? 0.72 : 0.96, x, sy, 0.04));
    }
  }
  // Right side laminate panel
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      putPx(baseCol, baseOcc, xR + d, sy, sample(cabR, clamp(0.46 - d / dxS * 0.24 - (y > yB - 6 ? 0.14 : 0), 0.08, 0.78), xR + d, sy, 0.05));
    }
  }
  // Front frame white board
  for (let y = yT; y <= yB; y++) {
    for (let x = xL; x <= xR; x++) {
      let v = 0.80 - (x - xL) * 0.002;
      if (x <= xL + 1 || y <= yT + 1) v = 0.98;
      else if (y >= yB - 2) v = 0.28;
      else if (x >= xR - 1) v = 0.56;
      putPx(baseCol, baseOcc, x, y, sample(cabR, v, x, y, 0.04));
    }
  }

  // Three recessed shelf cubbies + top & bottom sky-blue canvas bins baked
  const shelfH = 31, gap = 7;
  const sx = xL + 7, sw = xR - xL - 13;
  for (let k = 0; k < 3; k++) {
    const sy = yT + 5 + k * (shelfH + gap);
    rect(baseCol, baseOcc, sx, sy, sx + sw - 1, sy + shelfH - 1, recess);
    for (let x = sx - 1; x <= sx + sw; x++) {
      putPx(baseCol, baseOcc, x, sy - 1, cabR[3]);
      putPx(baseCol, baseOcc, x, sy + shelfH, cabR[11]);
    }
    if (k !== 1) drawBin(baseCol, baseOcc, sx + 2, sy + 2, sw - 4, shelfH - 4, bluR, 0);
  }
  for (let y = yT; y <= yB; y++) putPx(baseCol, baseOcc, xR + 1, y, outM);
  for (let x = xL; x <= xR; x++) putPx(baseCol, baseOcc, x, yT, outM);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  const midY = yT + 5 + (shelfH + gap);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pull = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 17.5;

    workCol.set(baseCol);
    workOcc.set(baseOcc);
    drawBin(workCol, workOcc, sx + 2, midY + 2, sw - 4, shelfH - 4, yelR, pull);

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = x > xR || y > yB - 12 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cubestorage_hi;
},
function(){
const recordshelf_hi = (() => {
  // レコード棚　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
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
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const walnutR = makeRamp(["#29120b", "#4a2215", "#733923", "#a15836", "#cc8252"], 14);
  const redR = makeRamp(["#5c0d1f", "#a61c30", "#e63946", "#ff8780"], 10);
  const bluR = makeRamp(["#0c265e", "#1d52ad", "#388cf0", "#8fd0ff"], 10);
  const yelR = makeRamp(["#754108", "#c27b14", "#f5c230", "#fff091"], 10);
  const cream = hex("#f0eadc"), recess = hex("#1f161b"), vinyl = hex("#17141f"), vinylHi = hex("#453d54");
  const outD = hex("#1b1116"), outM = hex("#36221c");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function putPx(colBuf, occBuf, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    colBuf[i] = col;
    occBuf[i] = 1;
  }
  function rect(colBuf, occBuf, x0, y0, x1, y1, col) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) putPx(colBuf, occBuf, x, y, col);
    }
  }

  function drawSleeve(colBuf, occBuf, x, yT, yB, w, ramp, pull) {
    const px = Math.round(x - pull * 0.72);
    const py = Math.round(yT + pull * 0.88);
    const h = yB - yT;
    if (pull > 0.6) {
      const faceW = Math.round(pull * 1.48);
      for (let j = 0; j < h; j++) {
        for (let i = 1; i <= faceW; i++) {
          let col = sample(ramp, clamp(0.60 - i / faceW * 0.25 + (j < 2 ? 0.25 : j > h - 3 ? -0.35 : 0), 0.05, 0.96), px + w + i, py + j, 0.05);
          const dy = j - h * 0.48, dx = i - faceW * 0.52;
          if (faceW >= 10 && Math.hypot(dx, dy) < 5.5) col = cream;
          putPx(colBuf, occBuf, px + w + i - 1, py + j, col);
        }
      }
      // Peeking black vinyl disc edge
      for (let j = 6; j < h - 6; j++) {
        putPx(colBuf, occBuf, px + w + faceW, py + j, (j % 5 === 0) ? vinylHi : vinyl);
        putPx(colBuf, occBuf, px + w + faceW + 1, py + j, vinyl);
      }
    }
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let v = 0.58;
        if (i === 0 || j === 0) v = 0.88;
        else if (i >= w - 1 || j >= h - 1) v = 0.16;
        else v = 0.64 - i / w * 0.22;
        let col = sample(ramp, v, px + i, py + j, 0.04);
        if (j === 6 || j === 7 || j === 8) col = cream;
        putPx(colBuf, occBuf, px + i, py + j, col);
      }
    }
    if (pull > 0.6) {
      for (let j = 0; j < h; j++) putPx(colBuf, occBuf, px - 1, py + j, outD);
    }
  }

  // Cabinet angled legs + dark walnut box (x=19..129, y=28..141 -> 122px width = 76%)
  for (const [lx, dx] of [[31, -5], [116, 5]]) {
    for (let j = 0; j <= 19; j++) {
      const u = j / 19;
      const x = lx + dx * u, y = 121 + j;
      for (let w = -3; w <= 3; w++) putPx(baseCol, baseOcc, x + w, y, sample(walnutR, clamp(0.56 - w * 0.12 - u * 0.16, 0.08, 0.88), Math.round(x + w), y, 0.05));
    }
  }
  const xL = 19, xR = 127, yT = 30, yB = 121, dxS = 13, dyS = -7;
  // Top walnut surface
  for (let d = 0; d <= dxS; d++) {
    const sy = yT + Math.round((d / dxS) * dyS);
    for (let x = xL + d; x <= xR + d; x++) putPx(baseCol, baseOcc, x, sy, sample(walnutR, 0.80 + Math.sin(x * 0.16) * 0.08, x, sy, 0.05));
  }
  // Right walnut side panel
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      putPx(baseCol, baseOcc, xR + d, sy, sample(walnutR, clamp(0.32 - d / dxS * 0.14 + Math.sin(y * 0.12) * 0.06, 0.06, 0.65), xR + d, sy, 0.06));
    }
  }
  // Front walnut frame
  for (let y = yT; y <= yB; y++) {
    for (let x = xL; x <= xR; x++) {
      const grain = Math.sin(y * 0.42 + Math.sin(x * 0.08) * 1.4) * 0.08;
      let v = 0.48 + grain;
      if (y <= yT + 2 || x <= xL + 1) v = 0.82;
      else if (y >= yB - 2 || x >= xR - 1) v = 0.18;
      putPx(baseCol, baseOcc, x, y, sample(walnutR, clamp(v, 0.06, 0.96), x, y, 0.06));
    }
  }

  // Two deep vinyl bays
  const topY0 = 39, topY1 = 74, botY0 = 83, botY1 = 114;
  rect(baseCol, baseOcc, xL + 6, topY0, xR - 6, topY1, recess);
  rect(baseCol, baseOcc, xL + 6, botY0, xR - 6, botY1, recess);
  for (let x = xL + 6; x <= xR - 6; x++) {
    putPx(baseCol, baseOcc, x, botY0 - 6, walnutR[12]);
    putPx(baseCol, baseOcc, x, botY0 - 5, walnutR[10]);
    putPx(baseCol, baseOcc, x, botY0 - 1, walnutR[2]);
  }
  // Vertical divider in lower bay
  for (let y = botY0; y <= botY1; y++) {
    for (let x = 71; x <= 75; x++) putPx(baseCol, baseOcc, x, y, sample(walnutR, x === 71 ? 0.78 : x === 75 ? 0.18 : 0.44, x, y, 0.04));
  }
  // Lower LP sleeves baked
  const lowL = [[29, redR], [39, bluR], [49, yelR], [59, redR]];
  for (const [x, r] of lowL) drawSleeve(baseCol, baseOcc, x, botY0 + 2, botY1, 9, r, 0);
  const lowR = [[81, bluR], [91, yelR], [101, redR], [111, bluR]];
  for (const [x, r] of lowR) drawSleeve(baseCol, baseOcc, x, botY0 + 2, botY1, 9, r, 0);

  // Upper static LP sleeves baked
  const upper = [[29, bluR], [39, redR], [49, yelR], [59, bluR], [79, yelR], [89, bluR], [99, redR], [109, yelR]];
  for (const [x, r] of upper) drawSleeve(baseCol, baseOcc, x, topY0 + 2, topY1, 9, r, 0);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pull = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 15.5;

    workCol.set(baseCol);
    workOcc.set(baseOcc);
    // Featured center RED LP sleeve glides forward!
    drawSleeve(workCol, workOcc, 69, topY0 + 2, topY1, 9, redR, pull);

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = x > xR || y > 112 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return recordshelf_hi;
},
function(){
const neonsign_hi = (() => {
  // ネオンサイン　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const bgCol = hex("#1b1b2b"), frameDk = hex("#282b42"), frameLt = hex("#585e82"), outD = hex("#100e1a");
  const pinkLo = hex("#5e1740"), pinkMd = hex("#cc2d87"), pinkHi = hex("#ff68bf"), pinkCore = hex("#ffd4ee");
  const cyanLo = hex("#124770"), cyanMd = hex("#2197e0"), cyanHi = hex("#5ce0ff"), cyanCore = hex("#d9f9ff");
  const white = hex("#ffffff");

  function heartSDF(px, py) {
    const x = Math.abs(px) / 20.5;
    const y = (py + 4.5) / 20.5;
    const a = x * x + Math.pow(y - Math.sqrt(Math.max(0.001, x)), 2);
    return Math.abs(Math.sqrt(a) - 0.88);
  }
  function starSDF(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI * 0.5;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg * 0.5) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg * 0.5) * rIn, p2y = Math.sin(seg * 0.5) * rIn;
    const d = Math.hypot(px, py);
    const vx = Math.cos(t) * d, vy = Math.sin(t) * d;
    const ex = p2x - p1x, ey = p2y - p1y;
    const len2 = ex * ex + ey * ey;
    const u = clamp(((vx - p1x) * ex + (vy - p1y) * ey) / len2, 0, 1);
    return Math.hypot(vx - (p1x + ex * u), vy - (p1y + ey * u));
  }

  // Precompute signed distances for heart & star inside the sign interior (huge speedup!)
  const xL = 16, xR = 144, yT = 36, yB = 126;
  const hDist = new Float32Array(S * S);
  const sDist = new Float32Array(S * S);
  const hx = 52, hy = 82, sx = 108, sy = 81;
  for (let y = yT + 4; y <= yB - 4; y++) {
    const r = y * S;
    for (let x = xL + 4; x <= xR - 4; x++) {
      hDist[r + x] = heartSDF(x - hx, -(y - hy));
      sDist[r + x] = starSDF(x - sx, y - sy, 26.5, 12.0);
    }
  }

  // Precompute static frame mask
  const frameMask = new Uint8Array(S * S); // 1=rim, 2=inner border, 3=board
  for (let y = yT; y <= yB; y++) {
    for (let x = xL; x <= xR; x++) {
      const dxC = Math.max(0, xL + 4 - x, x - (xR - 4));
      const dyC = Math.max(0, yT + 4 - y, y - (yB - 4));
      if (dxC * dxC + dyC * dyC > 18) continue;
      const i = y * S + x;
      if (x <= xL + 2 || x >= xR - 2 || y <= yT + 2 || y >= yB - 2) frameMask[i] = 1;
      else if (x <= xL + 4 || x >= xR - 4 || y <= yT + 4 || y >= yB - 4) frameMask[i] = 2;
      else frameMask[i] = 3;
    }
  }

  // Top mounting brackets
  const brkOcc = new Uint8Array(S * S);
  for (const bx of [46, 114]) {
    for (let y = 28; y <= 36; y++) {
      for (let x = bx - 4; x <= bx + 4; x++) {
        if (y >= 32 || Math.abs(x - bx) <= 2) brkOcc[y * S + x] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const hGlow = 0.5 + 0.5 * Math.sin(ph);
    const sGlow = 0.5 + 0.5 * Math.sin(ph + Math.PI);

    data.fill(0);
    // Brackets
    for (let y = 28; y <= 36; y++) {
      const row = y * S;
      for (let x = 40; x <= 120; x++) {
        if (brkOcc[row + x]) data[row + x] = y < 32 ? frameLt : frameDk;
      }
    }

    for (let y = yT; y <= yB; y++) {
      const row = y * S;
      for (let x = xL; x <= xR; x++) {
        const i = row + x;
        const m = frameMask[i];
        if (!m) continue;
        if (m === 1) {
          let col = (y <= yT + 2 || x <= xL + 2) ? frameLt : frameDk;
          if (x < 80 && hGlow > 0.35) col = lerpC(col, pinkHi, (hGlow - 0.35) * 0.72);
          else if (x >= 80 && sGlow > 0.35) col = lerpC(col, cyanHi, (sGlow - 0.35) * 0.72);
          data[i] = col;
        } else if (m === 2) {
          data[i] = outD;
        } else {
          const dh = hDist[i], ds = sDist[i];
          const dith = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
          let col = bgCol;
          // Opaque RGB glow pools with subtle Bayer dithering
          if (dh < 0.72) {
            const g = clamp((1 - dh / 0.72) * hGlow * 0.85 + dith, 0, 1);
            if (g > 0.08) col = lerpC(col, dh < 0.36 ? pinkMd : pinkLo, g);
          }
          if (ds < 14.5) {
            const g = clamp((1 - ds / 14.5) * sGlow * 0.85 + dith, 0, 1);
            if (g > 0.08) col = lerpC(col, ds < 7.0 ? cyanMd : cyanLo, g);
          }
          // Glowing bent glass tubes
          if (dh < 0.165) {
            const hot = dh < 0.075;
            col = hGlow > 0.68 ? (hot ? white : pinkCore) : hGlow > 0.35 ? (hot ? pinkCore : pinkHi) : (hot ? pinkHi : pinkMd);
          }
          if (ds < 4.2) {
            const hot = ds < 1.9;
            col = sGlow > 0.68 ? (hot ? white : cyanCore) : sGlow > 0.35 ? (hot ? cyanCore : cyanHi) : (hot ? cyanHi : cyanMd);
          }
          data[i] = col;
        }
      }
    }

    // Small matte mounting clips on tubes
    for (const [cx, cy] of [[52, 65], [52, 102], [108, 61], [108, 95]]) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) data[(cy + dy) * S + cx + dx] = frameLt;
    }

    // 1px dark outer border
    for (let y = 26; y <= 128; y++) {
      const row = y * S;
      for (let x = 14; x <= 146; x++) {
        const i = row + x;
        if (!data[i] && (data[i - 1] && data[i - 1] !== outD || data[i + 1] && data[i + 1] !== outD || data[i - S] && data[i - S] !== outD || data[i + S] && data[i + S] !== outD)) {
          data[i] = outD;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return neonsign_hi;
},
function(){
const ambientlamp_hi = (() => {
  // 間接照明　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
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
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const woodR = makeRamp(["#42200e", "#783c1c", "#b56930", "#e6a45c", "#ffd68c"], 14);
  const orbR = makeRamp(["#8c899e", "#c99a7a", "#f28e46", "#ffbe59", "#ffe596", "#fff8d6", "#ffffff"], 18);
  const outD = hex("#211618"), outM = hex("#45322e"), white = hex("#ffffff"), paleG = hex("#ffeda6");

  const cx = 80, oy = 68, R = 50, byTop = 107, byBot = 136;
  const baseOcc = new Uint8Array(S * S); // 1=wood, 2=orb
  const woodBase = new Uint32Array(S * S);
  const woodTopRim = new Uint8Array(S * S);

  // Turned wooden pedestal base
  for (let y = byTop; y <= byBot; y++) {
    const u = (y - byTop) / (byBot - byTop);
    const hw = 35 + Math.sin(u * Math.PI * 0.5) * 7.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      const i = y * S + x;
      const grain = Math.sin(x * 0.36 + u * 2.2) * 0.06;
      let v = 0.52 - nx * 0.30 + grain;
      if (y <= byTop + 4) { v = 0.72; woodTopRim[i] = 1; }
      else if (Math.abs(y - 119) < 1.3) v = 0.16;
      else if (u > 0.82) v -= 0.22;
      woodBase[i] = sample(woodR, clamp(v, 0.05, 0.96), x, y, 0.06);
      baseOcc[i] = 1;
    }
  }
  for (let x = cx - 42; x <= cx + 42; x++) {
    const nx = (x - cx) / 42.5;
    if (Math.abs(nx) <= 1.0) {
      const curve = Math.round(Math.sqrt(1 - nx * nx) * 5.8);
      for (let k = 0; k <= curve; k++) {
        const i = (byBot + k) * S + x;
        woodBase[i] = sample(woodR, clamp(0.28 - k / 6 * 0.16 - nx * 0.14, 0.04, 0.55), x, byBot + k, 0.05);
        baseOcc[i] = 1;
      }
    }
  }
  // Pre-mark frosted glass sphere mask
  const orbRDist = new Float32Array(S * S);
  const orbCoreDist = new Float32Array(S * S);
  const orbSpec = new Uint8Array(S * S);
  for (let y = oy - R; y <= byTop + 3; y++) {
    const dy = y - oy;
    const row = y * S;
    for (let x = cx - R; x <= cx + R; x++) {
      const dx = x - cx;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const i = row + x;
      baseOcc[i] = 2;
      orbRDist[i] = d / R;
      orbCoreDist[i] = Math.hypot(dx, dy - 5) / R;
      const nx = dx / R, ny = dy / R;
      if (Math.hypot((nx + 0.42) * 1.15, (ny + 0.45) * 1.65) < 0.16) orbSpec[i] = 1;
    }
  }

  const outMask = new Uint8Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (!baseOcc[i] && (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S])) outMask[i] = 1;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.60 + 0.40 * Math.sin(ph);

    data.fill(0);
    for (let y = 16; y <= byBot + 7; y++) {
      const row = y * S;
      for (let x = 28; x <= 132; x++) {
        const i = row + x;
        const m = baseOcc[i];
        if (!m) {
          if (outMask[i]) data[i] = y > 96 ? outD : outM;
          continue;
        }
        if (m === 1) {
          data[i] = woodTopRim[i] && glow > 0.45 ? lerpC(woodBase[i], paleG, (glow - 0.45) * 0.7) : woodBase[i];
        } else {
          if (y >= byTop && y <= byTop + 3) {
            data[i] = woodR[1];
            continue;
          }
          if (orbSpec[i]) {
            data[i] = white;
            continue;
          }
          const r = orbRDist[i];
          const power = orbCoreDist[i] - glow * 0.30;
          let v = clamp(1.0 - power * 0.96, 0.04, 1.0);
          if (r > 0.90) v = Math.min(v, glow > 0.55 ? 0.25 : 0.05);
          data[i] = sample(orbR, v, x, y, 0.08);
        }
      }
    }

    // Crisp warm tiny floating sparkle inside upper-right orb when bright
    if (glow > 0.74) {
      const gx = cx + 20, gy = oy - 18;
      for (let k = -5; k <= 5; k++) {
        const c = Math.abs(k) <= 1 ? white : paleG;
        data[gy * S + gx + k] = c;
        data[(gy + k) * S + gx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ambientlamp_hi;
},
function(){
const roundrug_hi = (() => {
  // 丸ラグマット　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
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
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const creamR = makeRamp(["#968168", "#c2b095", "#e0d2ba", "#f5ebd8", "#fffaf0"], 12);
  const brnR = makeRamp(["#593a24", "#7d5536", "#a8774f", "#c9976c"], 8);
  const outD = hex("#2a1e18"), outM = hex("#523c2f");

  const cx = 80, cy = 80, rx = 54, ry = 31;
  const rugCol = new Uint32Array(S * S);
  const rugOcc = new Uint8Array(S * S);

  // Rug thickness underside rim
  for (let y = 44; y <= 120; y++) {
    for (let x = 22; x <= 138; x++) {
      const nx = (x - cx) / rx, ny = (y - (cy + 4.5)) / ry;
      if (nx * nx + ny * ny <= 1.0) {
        rugCol[y * S + x] = sample(creamR, 0.22, x, y, 0.05);
        rugOcc[y * S + x] = 1;
      }
    }
  }
  // Oblique woven cream rug face with concentric warm brown stripes
  for (let y = 44; y <= 116; y++) {
    for (let x = 22; x <= 138; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0) continue;
      const r = Math.sqrt(d2);
      const weave = ((x + y) & 1) ? 0.035 : -0.035;
      const yarn = Math.sin(r * 48) * 0.04;
      let lit = 0.72 - ny * 0.16 - nx * 0.14 + weave + yarn;
      let col = sample(creamR, clamp(lit, 0.12, 0.98), x, y, 0.06);

      const ring1 = Math.abs(r - 0.26) < 0.046;
      const ring2 = Math.abs(r - 0.54) < 0.050;
      const ring3 = Math.abs(r - 0.82) < 0.052;
      if (ring1 || ring2 || ring3 || r < 0.09) {
        col = sample(brnR, clamp(0.66 - ny * 0.28 - nx * 0.18 + weave, 0.08, 0.95), x, y, 0.05);
      } else if (Math.abs(r - 0.68) < 0.025 && Math.sin(Math.atan2(ny, nx) * 16) > 0.35) {
        col = sample(brnR, 0.45, x, y, 0.04);
      } else if (r > 0.94) {
        col = sample(creamR, 0.38, x, y, 0.05);
      }
      rugCol[y * S + x] = col;
      rugOcc[y * S + x] = 1;
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function setPx(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.fill(0);
    workOcc.fill(0);

    // 36 knotted cream fringe tassels waving left -> right around perimeter
    const count = 36;
    for (let k = 0; k < count; k++) {
      const ang = (k / count) * TAU;
      const ex = cx + Math.cos(ang) * (rx - 1);
      const ey = cy + Math.sin(ang) * (ry - 1);
      const uLR = (ex - (cx - rx)) / (rx * 2);
      const wave = Math.sin(ph - uLR * 4.5);
      const tx = ex + Math.cos(ang) * 9.0 + wave * 3.0;
      const ty = ey + Math.sin(ang) * 6.5 + wave * 2.0;
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const px = ex + (tx - ex) * u, py = ey + (ty - ey) * u;
        const c = sample(creamR, clamp((Math.sin(ang) < 0 ? 0.90 : 0.65) - u * 0.32, 0.14, 0.98), Math.round(px), Math.round(py), 0.04);
        setPx(px, py, c);
        setPx(px + 0.8, py, c);
      }
      // Small knotted tassel bead
      setPx(tx, ty + 0.5, creamR[1]);
      setPx(tx + 1, ty + 0.5, creamR[2]);
      setPx(tx, ty + 1.5, creamR[0]);
    }

    // Composite pre-baked woven rug body cleanly over fringe roots
    for (let y = 44; y <= 120; y++) {
      const row = y * S;
      for (let x = 22; x <= 138; x++) {
        const i = row + x;
        if (rugOcc[i]) { workCol[i] = rugCol[i]; workOcc[i] = 1; }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 92 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roundrug_hi;
},
function(){
const plantstand_hi = (() => {
  // フラワースタンド　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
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
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const ironR = makeRamp(["#1a1d2b", "#31374d", "#556080", "#8c99bd"], 10);
  const terraR = makeRamp(["#5e2112", "#9e3f22", "#d46a3a", "#f2a46c"], 12);
  const creamR = makeRamp(["#8c98ab", "#bcc6d4", "#e3e6e8", "#fffdf7"], 12);
  const leafR = makeRamp(["#0c331c", "#196331", "#2e9c46", "#64cc5a", "#b0ed82"], 14);
  const soil = hex("#3d261a"), outD = hex("#141724"), outM = hex("#222b26");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function setPx(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }
  function line(x0, y0, x1, y1, r, shade, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
      setPx(px, py, sample(r, shade, Math.round(px), Math.round(py), 0.04));
      if (thick) {
        setPx(px + 1.2, py, sample(r, shade * 0.65, Math.round(px + 1), Math.round(py), 0.04));
        setPx(px - 1.0, py, sample(r, Math.min(0.95, shade + 0.25), Math.round(px - 1), Math.round(py), 0.04));
      }
    }
  }
  function drawPot(cx, yT, wT, wB, h, ramp) {
    for (let x = cx - wT * 0.45; x <= cx + wT * 0.45; x++) {
      setPx(x, yT, soil); setPx(x, yT - 1, soil); setPx(x, yT - 2, soil);
    }
    for (let j = 0; j <= h; j++) {
      const u = j / h;
      const hw = (wT + (wB - wT) * u) * 0.5;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const un = i / Math.max(1, hw);
        let v = 0.34 + Math.sqrt(Math.max(0, 1 - un * un)) * 0.46 - un * 0.22 - u * 0.14;
        if (j >= 5 && j <= 7) v -= 0.26; // lip shadow under rim
        setPx(cx + i, yT + j, sample(ramp, clamp(v, 0.05, 0.96), Math.round(cx + i), Math.round(yT + j), 0.06));
      }
    }
    // Chunky flared rim
    for (let j = 0; j <= 5; j++) {
      const hw = wT * 0.5 + 3.0;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const un = i / hw;
        const v = 0.40 + Math.sqrt(Math.max(0, 1 - un * un)) * 0.48 - un * 0.22 - (j === 5 ? 0.2 : 0);
        setPx(cx + i, yT + j, sample(ramp, clamp(v, 0.08, 0.98), Math.round(cx + i), Math.round(yT + j), 0.05));
      }
    }
  }
  function drawLeaf(bx, by, angle, len, wid) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.6) {
      const u = i / len;
      const hw = wid * Math.sin(Math.pow(u, 0.72) * Math.PI);
      for (let s = -hw; s <= hw; s += 0.6) {
        const px = bx + ca * i + nx * s, py = by + sa * i + ny * s;
        const sn = hw > 0.1 ? s / hw : 0;
        let v = 0.48 - sn * 0.26 + u * 0.24;
        if (Math.abs(sn) < 0.12 && u > 0.12 && u < 0.85) v -= 0.28;
        else if (u < 0.15 || sn > 0.55) v -= 0.18;
        setPx(px, py, sample(leafR, clamp(v, 0.05, 0.98), Math.round(px), Math.round(py), 0.06));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const swT = Math.sin(ph) * 0.14;
    const swB = Math.sin(ph - 0.85) * 0.12;
    workCol.fill(0);
    workOcc.fill(0);

    // Back iron legs
    line(58, 56, 48, 138, ironR, 0.30, false);
    line(102, 56, 112, 138, ironR, 0.30, false);

    // Lower shelf ring + cream pot houseplant
    for (let x = 46; x <= 114; x++) {
      const nx = (x - 80) / 34;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 5.2);
      setPx(x, 108 + dy, ironR[6]); setPx(x, 109 + dy, ironR[4]); setPx(x, 110 + dy, ironR[2]);
    }
    const bcx = 80, by = 94;
    drawLeaf(bcx - 5, by, -2.55 + swB, 24, 7.2);
    drawLeaf(bcx + 5, by, -0.58 + swB, 24, 7.2);
    drawLeaf(bcx - 7, by - 2, -2.0 + swB * 1.1, 27, 8.0);
    drawLeaf(bcx + 7, by - 2, -1.1 + swB * 1.1, 27, 8.0);
    drawLeaf(bcx, by - 4, -1.57 + swB * 0.9, 23, 7.8);
    drawPot(bcx, 91, 31, 23, 25, creamR);

    // Upper shelf ring + terracotta pot houseplant
    for (let x = 50; x <= 110; x++) {
      const nx = (x - 80) / 30;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 4.8);
      setPx(x, 60 + dy, ironR[6]); setPx(x, 61 + dy, ironR[4]); setPx(x, 62 + dy, ironR[2]);
    }
    const tcx = 80, ty = 41;
    drawLeaf(tcx - 5, ty, -2.68 + swT * 1.2, 28, 7.6);
    drawLeaf(tcx + 5, ty, -0.45 + swT * 1.2, 28, 7.6);
    drawLeaf(tcx - 7, ty - 2, -2.05 + swT, 30, 8.2);
    drawLeaf(tcx + 7, ty - 2, -1.08 + swT, 30, 8.2);
    drawLeaf(tcx, ty - 4, -1.57 + swT * 0.9, 28, 8.6);
    drawLeaf(tcx + 12, ty + 4, 0.72 + swT * 1.35, 19, 5.6);
    drawPot(tcx, 40, 32, 23, 23, terraR);

    // Front wrought-iron legs, crossbars & curved ball feet
    line(50, 58, 39, 142, ironR, 0.56, true);
    line(110, 58, 121, 142, ironR, 0.56, true);
    line(43, 114, 117, 114, ironR, 0.52, false);
    line(48, 65, 112, 65, ironR, 0.72, false);
    for (const [fx, fy] of [[39, 142], [48, 138], [112, 138], [121, 142]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5.5) setPx(fx + dx, fy + dy, sample(ironR, 0.65 - dx * 0.14 - dy * 0.14, fx + dx, fy + dy, 0.04));
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plantstand_hi;
},
function(){
const beanbag_hi = (() => {
  // ビーズクッション　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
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
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const knitR = makeRamp(["#383d52", "#59627d", "#8490ad", "#b4bfd6", "#dfe6f2", "#f5f8fc"], 16);
  const seamCol = hex("#454c66"), outD = hex("#1b1e2e"), outM = hex("#363b52");

  const workOcc = new Uint8Array(S * S);
  const workCol = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sink = 0.25 + (0.5 - 0.5 * Math.cos(ph)) * 0.75;
    const cx = 80, baseY = 122;
    const rx = 56 + sink * 7.5;
    const bodyH = 66 - sink * 8.0;

    workOcc.fill(0);
    workCol.fill(0);

    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const nx = (x - cx) / rx;
      if (Math.abs(nx) > 1.0) continue;
      const hip = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(nx), 2.3)));
      const lobe = Math.exp(-Math.pow((Math.abs(nx) - 0.58) * 2.1, 2)) * 9.5;
      const dip = Math.exp(-nx * nx * 2.5) * (sink * 13.5 + 4.5);
      const topY = baseY - bodyH * Math.pow(hip, 0.54) - lobe + dip;
      const botY = baseY + Math.pow(hip, 0.55) * 11.5;
      const spanY = Math.max(1, botY - topY);

      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        const v = (y - topY) / spanY;
        const pocket = Math.exp(-nx * nx * 3.6) * (1 - Math.min(1, v * 2.0));
        // Soft heather-knit crossweave texture
        const knit = (((x + y) % 3 === 0) ? 0.032 : -0.022) + ((((x >> 1) + y) & 1) ? 0.015 : -0.015);
        let lit = 0.58 - nx * 0.20 - v * 0.26 - pocket * 0.44 + knit;
        if (v < 0.14 && Math.abs(nx) > 0.26) lit += 0.22;
        else if (v > 0.80) lit -= 0.18;
        if (nx > 0.62 && v > 0.30) lit -= 0.16;

        let col = sample(knitR, clamp(lit, 0.05, 0.98), x, y, 0.07);
        // Curved stitched fabric panel seams down both flanks
        const sL = Math.abs(nx + 0.48 + (v - 0.45) * 0.14);
        const sR = Math.abs(nx - 0.48 - (v - 0.45) * 0.14);
        if (sL < 0.016 || sR < 0.016) col = seamCol;

        const i = y * S + x;
        workCol[i] = col;
        workOcc[i] = 1;
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beanbag_hi;
},
function(){
const bunkbed_hi = (() => {
  // 二段ベッド　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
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
  function lerpC(c0, c1, t) {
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
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const pineR = makeRamp(["#4d2b12", "#875024", "#bd7e3e", "#e3ad66", "#fad696"], 14);
  const bluR = makeRamp(["#103575", "#1c62bd", "#3898e8", "#88cbff"], 12);
  const whtR = makeRamp(["#9ab0cc", "#d3e0f0", "#f2f6fc", "#ffffff"], 10);
  const outD = hex("#211614"), outM = hex("#422b1e");

  const backCol = new Uint32Array(S * S);
  const backOcc = new Uint8Array(S * S);
  const fgCol = new Uint32Array(S * S);
  const fgOcc = new Uint8Array(S * S);

  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }
  function rect(cb, ob, x0, y0, x1, y1, r, horiz) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        const g = horiz ? Math.sin(y * 0.65 + Math.sin(x * 0.08) * 1.2) * 0.08 : Math.sin(x * 0.72 + Math.sin(y * 0.08) * 1.2) * 0.08;
        let v = horiz ? 0.58 - (y - y0) / Math.max(1, y1 - y0) * 0.34 : 0.60 - (x - x0) / Math.max(1, x1 - x0) * 0.38;
        if (y === Math.round(y0) || x === Math.round(x0)) v += 0.16;
        if (y === Math.round(y1) || x === Math.round(x1)) v -= 0.16;
        put(cb, ob, x, y, sample(r, clamp(v + g, 0.05, 0.96), x, y, 0.06));
      }
    }
  }
  function post(cb, ob, x, y0, y1) {
    rect(cb, ob, x, y0, x + 7, y1, pineR, false);
    // Rounded finial cap
    for (let dy = -3; dy <= 0; dy++) {
      const hw = dy < -1 ? 2 : 3.5;
      for (let dx = -hw; dx <= hw; dx++) put(cb, ob, x + 3.5 + dx, y0 + dy, sample(pineR, 0.85 - dx * 0.08 - dy * 0.08, x + 3, y0 + dy, 0.04));
    }
  }

  // Bake back corner posts & headboard rails
  post(backCol, backOcc, 33, 21, 130);
  post(backCol, backOcc, 118, 21, 130);
  rect(backCol, backOcc, 33, 46, 118, 51, pineR, true);
  rect(backCol, backOcc, 33, 100, 118, 105, pineR, true);
  for (const bx of [39, 48, 57]) {
    rect(backCol, backOcc, bx, 33, bx + 3, 56, pineR, false);
    rect(backCol, backOcc, bx, 87, bx + 3, 109, pineR, false);
  }
  // White mattresses
  rect(backCol, backOcc, 29, 109, 124, 117, whtR, true);
  rect(backCol, backOcc, 29, 55, 124, 63, whtR, true);

  // Bake foreground wooden rails, guardrail, front posts & climbing ladder
  rect(fgCol, fgOcc, 25, 117, 128, 127, pineR, true);
  rect(fgCol, fgOcc, 25, 63, 128, 72, pineR, true);
  // Front upper safety guardrail
  rect(fgCol, fgOcc, 30, 39, 103, 45, pineR, true);
  for (let bx = 42; bx <= 98; bx += 13) rect(fgCol, fgOcc, bx, 45, bx + 4, 63, pineR, false);
  // Front tall corner posts
  post(fgCol, fgOcc, 23, 25, 141);
  post(fgCol, fgOcc, 125, 25, 141);
  // Right climbing ladder
  post(fgCol, fgOcc, 108, 42, 139);
  post(fgCol, fgOcc, 130, 42, 139);
  for (let ry = 55; ry <= 122; ry += 16) rect(fgCol, fgOcc, 114, ry, 130, ry + 4, pineR, true);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawBedding(yTop, puff) {
    // Fluffy white pillow (left)
    const pTop = yTop - 9 - puff * 2.8;
    for (let y = Math.floor(pTop); y <= yTop + 3; y++) {
      for (let x = 32; x <= 57; x++) {
        const nx = (x - 44.5) / 12.5;
        const ny = (y - (pTop + 6.5)) / 6.5;
        if (nx * nx + ny * ny <= 1.05) {
          const v = clamp(0.84 - ny * 0.36 - nx * 0.22, 0.14, 0.99);
          put(workCol, workOcc, x, y, sample(whtR, v, x, y, 0.05));
        }
      }
    }
    // Folded white sheet cuff
    for (let x = 55; x <= 63; x++) {
      for (let y = Math.floor(yTop - 7 - puff * 2.0); y <= yTop + 5; y++) {
        put(workCol, workOcc, x, y, sample(whtR, x === 55 ? 0.25 : 0.85 - (y - yTop) * 0.04, x, y, 0.04));
      }
    }
    // Plump quilted royal-to-sky-blue duvet gently breathing upward
    for (let x = 61; x <= 123; x++) {
      const u = (x - 61) / 62;
      const arch = Math.sin(u * Math.PI) * (6.2 + puff * 4.5);
      const dTop = yTop - 3.5 - arch;
      for (let y = Math.floor(dTop); y <= yTop + 7; y++) {
        const v = (y - dTop) / Math.max(1, yTop + 7 - dTop);
        const quilt = Math.sin(u * 12) * 0.10;
        let lit = 0.72 - v * 0.44 + quilt;
        if (x === 61 || x > 118) lit -= 0.26;
        put(workCol, workOcc, x, y, sample(bluR, clamp(lit, 0.06, 0.98), x, y, 0.06));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const puffTop = 0.5 + 0.5 * Math.sin(ph);
    const puffBot = 0.5 + 0.5 * Math.sin(ph - 0.9);

    workCol.set(backCol);
    workOcc.set(backOcc);
    drawBedding(107, puffBot);
    drawBedding(53, puffTop);

    // Composite foreground rails, posts & ladder
    for (let y = 20; y <= 143; y++) {
      const row = y * S;
      for (let x = 20; x <= 140; x++) {
        const i = row + x;
        if (fgOcc[i]) { workCol[i] = fgCol[i]; workOcc[i] = 1; }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bunkbed_hi;
}
]);
