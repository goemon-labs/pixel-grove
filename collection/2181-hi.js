window.pixelBatch("2181-hi",[
function(){
const lotusleaf_hi = (() => {
  // ハスの葉　12fps・48コマ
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
    outD: hex("#0d211e"), outM: hex("#153629"), outL: hex("#225438"),
    g0: hex("#103e2b"), g1: hex("#165e36"), g2: hex("#1f823e"),
    g3: hex("#32a846"), g4: hex("#52c752"), g5: hex("#82de60"),
    g6: hex("#b4f082"), g7: hex("#dcffad"),
    n0: hex("#45662b"), n1: hex("#6e9141")
  };
  const ramp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6, P.g7];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 80, cy = 76, rxBase = 63, ryBase = 49;
  const navelX = cx, navelY = cy - 3.5;
  const VEINS = 11;
  const mask = new Uint8Array(size * size);
  const grid = new Uint32Array(size * size);

  return function(frame = 0) {
    mask.fill(0);
    grid.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;

    // 1. Build scalloped wavy circular silhouette with shallow ripple flex
    for (let y = 16; y <= size - 16; y++) {
      const dy = (y - cy) / ryBase;
      const row = y * size;
      for (let x = 10; x <= size - 10; x++) {
        const dx = (x - cx) / rxBase;
        const r = Math.hypot(dx, dy);
        if (r > 1.08) continue;
        const ang = Math.atan2(dy, dx);
        const scallop = 0.068 * Math.sin(ang * 9 + 0.4) + 0.032 * Math.cos(ang * 13 - 0.8) + 0.022 * Math.sin(phase - ang * 3.0);
        const maxR = 0.94 + scallop + 0.02 * Math.sin(phase - 3.6) * Math.sin(ang * 5);
        if (r <= maxR) {
          const flex = Math.round(2.5 * Math.sin(phase - r * 4.2) * r);
          const ty = y + flex;
          if (ty >= 10 && ty < size - 10) mask[ty * size + x] = 1;
        }
      }
    }

    // 2. Underside thick curled emerald lip along bottom
    for (let y = Math.round(cy + 4); y < size - 12; y++) {
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        if (!mask[row + x]) continue;
        const ang = Math.atan2((y - cy) / ryBase, (x - cx) / rxBase);
        const lipLit = Math.sin(ang * 9 + 0.4) > 0.35;
        for (let k = 1; k <= 7; k++) {
          const ty = y + k;
          if (ty < size - 6 && !mask[ty * size + x]) {
            grid[ty * size + x] = k <= 2 ? (lipLit ? P.g2 : P.g1) : P.g0;
          }
        }
      }
    }

    // 3. Shade pleated radiating lobes, primary & forked veins, outward wave
    for (let y = 10; y < size - 10; y++) {
      const ny = (y - navelY) / ryBase;
      const row = y * size;
      for (let x = 10; x < size - 10; x++) {
        const idx = row + x;
        if (!mask[idx]) continue;
        const nx = (x - navelX) / rxBase;
        const r = Math.hypot(nx, ny);
        const ang = Math.atan2(ny, nx);
        const wave = Math.sin(phase - r * 5.6);
        const waveSlope = Math.cos(phase - r * 5.6);

        const vCoord = ((ang + Math.PI) / TAU) * VEINS + 0.14 * Math.sin(r * 3.2) + 0.25;
        const vFrac = vCoord - Math.floor(vCoord);
        const vDist = Math.abs(vFrac - 0.5) * 2;
        const vSub = ((ang + Math.PI) / TAU) * (VEINS * 2) + 0.14 * Math.sin(r * 3.2) + 0.25;
        const vSubDist = Math.abs((vSub - Math.floor(vSub)) - 0.5) * 2;
        const subVein = r > 0.52 && vSubDist > 0.87 - r * 0.04;

        const sun = -(nx * 0.55 + ny * 0.65);
        const pleat = Math.sin((vFrac - 0.5) * TAU);
        let shadeVal = 0.44 + sun * 0.24 + waveSlope * 0.18 * (0.35 + 0.65 * r) + pleat * 0.11;
        if (r < 0.28) shadeVal -= (0.28 - r) * 0.72;
        const isEdge = !mask[idx - 1] || !mask[idx + 1] || !mask[idx - size] || !mask[idx + size];
        if (isEdge) shadeVal += ny < 0.15 ? 0.24 : ny > 0.55 ? -0.18 : 0;
        if (wave > 0.72 && r > 0.22 && r < 0.88 && sun > -0.25) shadeVal = Math.max(shadeVal, 0.85);

        const mainVeinW = 0.91 - (1 - r) * 0.05;
        let col;
        if (r < 0.068) {
          col = P.n0;
        } else if (r < 0.125) {
          col = (ny < 0 && nx < 0.08) ? P.n1 : (r < 0.095 && ny > 0.01 ? P.n0 : P.g2);
        } else if (r > 0.11 && r < 0.91 && vDist > mainVeinW) {
          col = wave > 0.65 && sun > -0.1 ? P.g7 : (wave > 0.2 || sun > 0 ? P.g6 : P.g5);
        } else {
          if (r > 0.14 && r < 0.84 && vDist > mainVeinW - 0.12) shadeVal -= 0.14;
          else if (subVein && r < 0.88) shadeVal = Math.max(shadeVal, 0.72);
          const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.12;
          col = ramp[clamp(Math.floor(shadeVal * 7 + d), 0, 7)];
        }
        grid[idx] = col;
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (grid[i]) data[i] = grid[i];
        else if (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size]) {
          data[i] = y > 96 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lotusleaf_hi;
},
function(){
const eucalyptus_hi = (() => {
  // ユーカリ　12fps・48コマ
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
    outD: hex("#171824"), outM: hex("#262b38"), outL: hex("#3b4452"),
    st0: hex("#4d1f20"), st1: hex("#85362e"), st2: hex("#ba5744"),
    f0: hex("#264f47"), f1: hex("#3d7567"), f2: hex("#5e9e8a"),
    f3: hex("#8cc9b2"), f4: hex("#bae5d4"), f5: hex("#e1f7ed"),
    b0: hex("#3e5e73"), b1: hex("#638aa1"), b2: hex("#8cb5cc"),
    b3: hex("#b8d7e6"), b4: hex("#dceef7")
  };
  const frontRamp = [P.f0, P.f1, P.f2, P.f3, P.f4, P.f5];
  const backRamp = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function stemPt(u, phase) {
    const sway = Math.sin(phase - u * 1.4) * (2.6 + u * u * 7.5);
    const bx = 37 + u * 80 + Math.sin(u * 2.2) * 3.8;
    const by = 127 - u * 89 - Math.sin(u * 2.0) * 2.5;
    return [bx + sway * 0.68, by + sway * 0.52];
  }

  function drawLeaf(cx, cy, ang, rx, ry, flipCos, showBack) {
    const isBack = flipCos < 0;
    const ws = Math.max(0.28, Math.abs(flipCos));
    const effRx = rx * ws;
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const rad = Math.ceil(Math.max(effRx, ry) + 3);
    const w = rad * 2 + 1;
    const lm = new Uint8Array(w * w);

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const lx = dx * cA + dy * sA, ly = -dx * sA + dy * cA;
        const u = lx / effRx, v = ly / ry;
        const indent = v > 0.55 ? 0.14 * (1 - Math.min(1, Math.abs(u) * 2.2)) : 0;
        if (u * u + v * v <= 1.0 - indent) lm[(dy + rad) * w + (dx + rad)] = 1;
      }
    }
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (lm[mi]) continue;
        if ((dx > -rad && lm[mi - 1]) || (dx < rad && lm[mi + 1]) || (dy > -rad && lm[mi - w]) || (dy < rad && lm[mi + w])) {
          put(cx + dx, cy + dy, P.outD);
        }
      }
    }
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!lm[mi]) continue;
        const lx = dx * cA + dy * sA, ly = -dx * sA + dy * cA;
        const u = lx / effRx, v = ly / ry;
        const sun = -(dx * 0.55 + dy * 0.72) / Math.max(1, ry);
        const midrib = Math.abs(u) < (isBack ? 0.14 : 0.11) && v > -0.78 && v < 0.85;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const d = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.12;
        if (!isBack) {
          let val = 0.48 + sun * 0.34 + (midrib ? 0.28 : 0) + (ws < 0.48 && sun > 0 ? 0.14 : 0);
          put(px, py, frontRamp[clamp(Math.floor(val * 5 + d), 0, 5)]);
        } else {
          let val = 0.48 + sun * 0.30 + (midrib ? 0.34 : 0) + (showBack > 0.5 && sun > 0.42 ? 0.18 : 0);
          put(px, py, backRamp[clamp(Math.floor(val * 4 + d), 0, 4)]);
        }
      }
    }
  }

  const pairs = [
    { u: 0.20, rx: 17.5, ry: 19.2, angL: -2.05, angR: 0.92 },
    { u: 0.42, rx: 17.0, ry: 18.8, angL: -2.10, angR: 0.88 },
    { u: 0.64, rx: 15.2, ry: 17.2, angL: -2.16, angR: 0.82 },
    { u: 0.85, rx: 13.0, ry: 14.8, angL: -2.22, angR: 0.78 }
  ];

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;

    for (let p = 0; p < pairs.length; p++) {
      const pr = pairs[p];
      const [sx, sy] = stemPt(pr.u, phase);
      const [tx, ty] = stemPt(Math.min(1, pr.u + 0.04), phase);
      const sAng = Math.atan2(ty - sy, tx - sx);
      const tilt = Math.sin(phase - pr.u * 1.4) * (0.04 + pr.u * pr.u * 0.28);
      const effL = clamp((0.35 - pr.u * 0.15) + Math.cos(phase - p * 1.15 - 0.35) * (0.58 + pr.u * 0.36), -1, 1);
      const effR = clamp((0.35 - pr.u * 0.15) + Math.cos(phase - p * 1.15 - 1.25) * (0.58 + pr.u * 0.36), -1, 1);
      const off = pr.ry * 0.88;
      const lcx = sx + Math.cos(sAng - 1.52) * off, lcy = sy + Math.sin(sAng - 1.52) * off;
      const rcx = sx + Math.cos(sAng + 1.52) * off, rcy = sy + Math.sin(sAng + 1.52) * off;
      for (let s = 1; s <= 10; s++) {
        const f = s / 11;
        put(sx + (lcx - sx) * f, sy + (lcy - sy) * f, P.st1);
        put(sx + (rcx - sx) * f, sy + (rcy - sy) * f, P.st1);
      }
      drawLeaf(lcx, lcy, sAng + pr.angL + tilt, pr.rx, pr.ry, effL, p / 3);
      drawLeaf(rcx, rcy, sAng + pr.angR + tilt, pr.rx, pr.ry, effR, p / 3);
    }

    const [tipX, tipY] = stemPt(0.99, phase);
    const [prevX, prevY] = stemPt(0.92, phase);
    const tipAng = Math.atan2(tipY - prevY, tipX - prevX);
    const tipFlip = Math.cos(phase - 4.2);
    drawLeaf(tipX + Math.cos(tipAng - 0.52) * 8.8, tipY + Math.sin(tipAng - 0.52) * 8.8, tipAng + 0.9, 8.4, 10.2, clamp(-0.15 + tipFlip * 0.9, -1, 1), 1);
    drawLeaf(tipX + Math.cos(tipAng + 0.52) * 8.8, tipY + Math.sin(tipAng + 0.52) * 8.8, tipAng - 0.9, 8.4, 10.2, clamp(0.25 + tipFlip * 0.85, -1, 1), 1);

    // Slender reddish-brown woody stem
    for (let i = 0; i <= 88; i++) {
      const u = i / 88;
      const [sx, sy] = stemPt(u, phase);
      const r = u < 0.38 ? 3.2 : 2.3;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy > r * r) continue;
          put(sx + dx, sy + dy, dx + dy < -0.5 ? P.st2 : dx + dy > 1.2 ? P.st0 : P.st1);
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
return eucalyptus_hi;
},
function(){
const chameleonplant_hi = (() => {
  // ドクダミ　12fps・48コマ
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
    outD: hex("#171722"), outM: hex("#262938"), outL: hex("#3d4254"),
    st0: hex("#571c2b"), st1: hex("#943440"), st2: hex("#cc545a"),
    l0: hex("#0e3326"), l1: hex("#185436"), l2: hex("#2a8246"), l3: hex("#58b35e"),
    w0: hex("#94a8c4"), w1: hex("#c7d6e8"), w2: hex("#ebf1f8"), w3: hex("#ffffff"),
    y0: hex("#9e6214"), y1: hex("#d99e1a"), y2: hex("#ffda38"), y3: hex("#fff799")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const leafRamp = [P.l0, P.l1, P.l2, P.l3];
  const bractRamp = [P.w0, P.w1, P.w2, P.w3];
  const spikeRamp = [P.y0, P.y1, P.y2, P.y3];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function drawHeartLeaf(cx, cy, scale, ang, swayY) {
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const rad = Math.ceil(37 * scale + 3);
    const w = rad * 2 + 1;
    const mask = new Uint8Array(w * w);

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const lx = (dx * cA + dy * sA) / (24.5 * scale);
        const ly = -((-dx * sA + dy * cA) / (24.5 * scale));
        const hx = lx * 1.08, hy = ly * 1.12 + 0.14;
        const a = hx * hx + hy * hy - 0.88;
        if (a * a * a - hx * hx * hy * hy * hy * 1.15 <= 0) mask[(dy + rad) * w + (dx + rad)] = 1;
      }
    }
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (mask[mi]) continue;
        if ((dx > -rad && mask[mi - 1]) || (dx < rad && mask[mi + 1]) || (dy > -rad && mask[mi - w]) || (dy < rad && mask[mi + w])) {
          put(cx + dx, cy + dy + swayY, P.outD);
        }
      }
    }
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!mask[mi]) continue;
        const lx = (dx * cA + dy * sA) / (26.5 * scale);
        const ly = (-dx * sA + dy * cA) / (27.5 * scale);
        const isEdge = dx === -rad || dx === rad || dy === -rad || dy === rad ||
          !mask[mi - 1] || !mask[mi + 1] || !mask[mi - w] || !mask[mi + w];
        const sun = -(dx * 0.45 + dy * 0.75) / (28 * scale);
        const px = Math.round(cx + dx), py = Math.round(cy + dy + swayY);
        if (isEdge) {
          put(px, py, sun < -0.15 ? P.st0 : Math.abs(lx) > 0.5 ? P.st1 : P.l0);
        } else {
          const mv = Math.abs(lx) < 0.08 && ly > -0.35 && ly < 0.98;
          const sv = Math.abs(Math.abs(lx) - (0.36 + 0.16 * Math.sin(ly * 2.2))) < 0.065 && ly > -0.25 && ly < 0.65;
          let v = 0.46 + sun * 0.36 + (mv || sv ? 0.36 : 0);
          const d = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.14;
          put(px, py, leafRamp[clamp(Math.floor(v * 3 + d), 0, 3)]);
        }
      }
    }
  }

  function drawBract(cx, cy, ang, len, wid, openAmt) {
    const cA = Math.cos(ang), sA = Math.sin(ang);
    const dist = 10 + openAmt * 6;
    const ox = cx + cA * dist, oy = cy + sA * dist;
    const rad = Math.ceil(Math.max(len, wid) + 3);
    const w = rad * 2 + 1;
    const mask = new Uint8Array(w * w);

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const u = (dx * cA + dy * sA) / len;
        const v = (-dx * sA + dy * cA) / wid;
        const wm = 1 - 0.18 * Math.max(0, -u);
        if (u * u + (v / wm) * (v / wm) <= 1.0) mask[(dy + rad) * w + (dx + rad)] = 1;
      }
    }
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (mask[mi]) continue;
        if ((dx > -rad && mask[mi - 1]) || (dx < rad && mask[mi + 1]) || (dy > -rad && mask[mi - w]) || (dy < rad && mask[mi + w])) {
          put(ox + dx, oy + dy, P.outM);
        }
      }
    }
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!mask[mi]) continue;
        const u = (dx * cA + dy * sA) / len;
        const v = (-dx * sA + dy * cA) / wid;
        const sun = -(dx * 0.4 + dy * 0.72) / len;
        let val = 0.86 + sun * 0.22 - (u < -0.35 ? 0.34 : 0) - (Math.abs(v) < 0.08 ? 0.14 : 0);
        const px = Math.round(ox + dx), py = Math.round(oy + dy);
        const d = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.12;
        put(px, py, bractRamp[clamp(Math.floor(val * 3 + d), 0, 3)]);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const open = 0.5 - 0.5 * Math.cos(phase);
    const leafFlex = Math.sin(phase - 0.6) * 3.2;
    const fBob = Math.sin(phase) * 1.8;
    const fx = 80, fy = 52 + fBob;

    // Lower stem
    for (let i = 0; i <= 74; i++) {
      const u = i / 74;
      const sx = 80 + Math.sin(u * 2.2) * 5.2 - u * 3.5;
      const sy = 58 + fBob + u * 73;
      for (let dx = -3; dx <= 3; dx++) {
        put(sx + dx, sy, dx < -1 ? P.st2 : dx > 1 ? P.st0 : P.st1);
      }
    }

    // Two deep green heart leaves with burgundy rims
    drawHeartLeaf(52, 108, 1.02, 0.42 + leafFlex * 0.025, leafFlex * 0.65);
    drawHeartLeaf(108, 112, 0.90, -0.46 - leafFlex * 0.025, -leafFlex * 0.45);

    // Foreground stem segment where leaves meet
    for (let i = 10; i <= 50; i++) {
      const u = i / 74;
      const sx = 80 + Math.sin(u * 2.2) * 5.2 - u * 3.5;
      const sy = 58 + fBob + u * 73;
      for (let dx = -3; dx <= 3; dx++) {
        put(sx + dx, sy, dx < -1 ? P.st2 : dx > 1 ? P.st0 : P.st1);
      }
    }

    // Four creamy white bracts gently breathing open & closed
    const sp = 0.94 + open * 0.13;
    drawBract(fx, fy, -Math.PI / 2, 17.8 * sp, 16.4 * sp, open);
    drawBract(fx, fy, Math.PI, 19.2 * sp, 16.4 * sp, open);
    drawBract(fx, fy, 0, 19.2 * sp, 16.4 * sp, open);
    drawBract(fx, fy, Math.PI / 2, 17.8 * sp, 16.2 * sp, open * 0.9);

    // Central golden-yellow textured spadix spike
    const sTop = Math.round(fy - 16 - open * 3.8), sBot = Math.round(fy + 7);
    for (let y = sTop; y <= sBot; y++) {
      const u = (y - sTop) / Math.max(1, sBot - sTop);
      const hw = Math.round(3.6 + Math.sin(u * Math.PI * 0.88) * 4.9);
      put(fx - hw - 1, y, P.outM); put(fx + hw + 1, y, P.outM);
      for (let dx = -hw; dx <= hw; dx++) {
        const bump = (((dx + y) & 1) === 0 ? 0.12 : -0.10);
        const val = 0.56 - (dx / Math.max(1, hw)) * 0.34 - u * 0.16 + bump;
        put(fx + dx, y, spikeRamp[clamp(Math.floor(val * 3), 0, 3)]);
      }
    }

    for (let y = 2; y < size - 2; y++) {
      const row = y * size;
      for (let x = 2; x < size - 2; x++) {
        const i = row + x;
        if (occ[i]) data[i] = grid[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          data[i] = y > 96 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chameleonplant_hi;
},
function(){
const foxtailgrass_hi = (() => {
  // エノコログサ　12fps・48コマ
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
    outD: hex("#0e2118"), outM: hex("#183c26"), outL: hex("#265936"),
    g0: hex("#144926"), g1: hex("#247832"), g2: hex("#43ab38"),
    g3: hex("#72cf44"), g4: hex("#a4e65c"), g5: hex("#d2f791"), g6: hex("#f2ffc9")
  };
  const ramp = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function quadPt(p0, p1, p2, u) {
    const v = 1 - u;
    return [v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0], v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]];
  }

  function line(x0, y0, x1, y1, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      put(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, col);
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const swayTip = Math.sin(phase) * 10.2;
    const swayMid = Math.sin(phase - 0.55) * 3.8;
    const hairLag = Math.sin(phase - 1.15);

    const p0 = [42, 138];
    const p1 = [33 + swayMid * 0.5, 80];
    const p2 = [58 + swayMid, 40];

    // 1. Two slender arching grass blades
    const [laX, laY] = quadPt(p0, p1, p2, 0.24);
    const lSw = Math.sin(phase - 0.7) * 4.6;
    for (let i = 0; i <= 76; i++) {
      const u = i / 76;
      const [bx, by] = quadPt([laX, laY], [laX + 24, laY - 28], [laX + 63 + lSw, laY + 5 + lSw * 0.6], u);
      const thick = u < 0.4 ? 3.8 : u < 0.75 ? 2.4 : 1.0;
      for (let k = -Math.ceil(thick); k <= Math.ceil(thick); k++) {
        put(bx, by + k, k > 0 ? P.g0 : k < -1 ? P.g2 : P.g1);
      }
    }

    const [lbX, lbY] = quadPt(p0, p1, p2, 0.42);
    const rSw = Math.sin(phase - 0.9) * 5.4;
    for (let i = 0; i <= 62; i++) {
      const u = i / 62;
      const [bx, by] = quadPt([lbX, lbY], [lbX - 18, lbY - 23], [lbX - 26 + rSw * 0.5, lbY - 49 + rSw * 0.3], u);
      const thick = u < 0.45 ? 3.0 : 1.4;
      for (let k = -Math.ceil(thick); k <= Math.ceil(thick); k++) {
        put(bx + k, by, k > 0 ? P.g0 : k < 0 ? P.g2 : P.g1);
      }
    }

    // 2. Slender green curving stem (smooth thickness, no striping)
    for (let i = 0; i <= 110; i++) {
      const u = i / 110;
      const [sx, sy] = quadPt(p0, p1, p2, u);
      const r = u < 0.72 ? 2.5 : 1.9;
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (dx * dx + dy * dy > r * r) continue;
          put(sx + dx, sy + dy, dx > 0 ? P.g0 : dx < 0 ? P.g2 : P.g1);
        }
      }
    }

    // 3. Lush soft feathery lagging bristles framing both sides of the foxtail brush head
    const h0 = p2, h1 = [89 + swayTip * 0.55, 26 + swayTip * 0.35], h2 = [117 + swayTip, 61 + swayTip * 0.85];
    for (let i = 0; i <= 52; i++) {
      const u = i / 52;
      const [cx, cy] = quadPt(h0, h1, h2, u);
      const [nxP, nyP] = quadPt(h0, h1, h2, Math.min(1, u + 0.04));
      const tx = nxP - cx, ty = nyP - cy;
      const tl = Math.hypot(tx, ty) || 1;
      const ux = tx / tl, uy = ty / tl;
      const nx = -uy, ny = ux;
      const taper = Math.pow(Math.sin(u * Math.PI * 0.94 + 0.12), 0.50);
      const bLen = (15.5 + ((i * 7) % 4) * 2.1) * taper;
      const localLag = Math.sin(phase - 1.0 - u * 1.2) * (2.6 + u * 4.0);
      const hsX = ux * (6.2 + localLag * 0.45);
      const hsY = uy * (6.2 + localLag * 0.45) + hairLag * u * 2.6;
      for (const side of [-1, 1]) {
        const ex = cx + nx * side * bLen + hsX;
        const ey = cy + ny * side * bLen + hsY;
        const col = side < 0 ? (i % 2 === 0 ? P.g6 : P.g5) : (i % 2 === 0 ? P.g4 : P.g3);
        line(cx + nx * side * bLen * 0.28, cy + ny * side * bLen * 0.28, ex, ey, col);
        line(cx + nx * side * bLen * 0.28 + ux, cy + ny * side * bLen * 0.28 + uy, ex - ux * 1.4, ey - uy * 1.4, side < 0 ? P.g5 : P.g2);
      }
    }

    // 4. Plump fuzzy textured cylindrical foxtail core
    for (let i = 0; i <= 62; i++) {
      const u = i / 62;
      const [cx, cy] = quadPt(h0, h1, h2, u);
      const taper = Math.pow(Math.sin(u * Math.PI * 0.94 + 0.12), 0.55);
      const rad = 3.6 + 8.8 * taper;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad) continue;
          const sun = -(dx * 0.45 + dy * 0.80) / Math.max(1, rad);
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          const fuzz = (((px * 7 + py * 13) ^ (i * 5)) & 7) / 7 - 0.5;
          const d = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.22;
          put(px, py, ramp[clamp(Math.floor((0.54 + sun * 0.40 + fuzz * 0.28) * 6 + d), 0, 6)]);
        }
      }
    }

    for (let i = 4; i < 58; i += 4) {
      const u = i / 62;
      const [cx, cy] = quadPt(h0, h1, h2, u);
      const glint = Math.sin(phase - u * 4.0);
      if (glint > 0.2) { put(cx - 2, cy - 5, P.g6); put(cx - 1, cy - 6, P.g6); }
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
return foxtailgrass_hi;
},
function(){
const mapleseed_hi = (() => {
  // カエデの種　12fps・48コマ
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
    outD: hex("#261218"), outM: hex("#452024"), outL: hex("#6b3634"),
    s0: hex("#57221b"), s1: hex("#8f422e"), s2: hex("#c46d46"), s3: hex("#f0ae78"),
    w0: hex("#8c2d3a"), w1: hex("#bd4c56"), w2: hex("#e0797c"),
    w3: hex("#f5a9a4"), w4: hex("#ffd6cf")
  };
  const seedRamp = [P.s0, P.s1, P.s2, P.s3];
  const wingRamp = [P.w0, P.w1, P.w2, P.w3, P.w4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const wMask = new Uint8Array(size * size);
  const wCol = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function drawWing(baseX, baseY, side, yawCos, brightBias, tiltAng) {
    wMask.fill(0);
    const ws = Math.max(0.34, Math.abs(yawCos));
    const cT = Math.cos(-tiltAng), sT = Math.sin(-tiltAng);
    const invDet = 1.0 / (0.72 * 0.56 + 0.42 * 0.72);
    const maxLen = 67.0;
    const xMin = Math.max(4, Math.floor(baseX - 70));
    const xMax = Math.min(size - 5, Math.ceil(baseX + 70));
    const yMin = Math.max(4, Math.floor(baseY - 70));
    const yMax = Math.min(size - 5, Math.ceil(baseY + 20));

    for (let py = yMin; py <= yMax; py++) {
      const dy = py - baseY, row = py * size;
      for (let px = xMin; px <= xMax; px++) {
        const dx = px - baseX;
        const rx = dx * cT - dy * sT, ry = dx * sT + dy * cT;
        const mx = (rx / ws) * side;
        const u = (0.56 * mx - 0.42 * ry) * invDet;
        if (u < 0 || u > maxLen) continue;
        const v = (0.72 * mx + 0.72 * ry) * invDet;
        const t = u / maxLen;
        const topE = -5.6 - Math.sin(t * Math.PI * 0.92) * 7.0;
        const botE = 4.2 + Math.pow(Math.sin(t * Math.PI), 0.7) * 20.5 * (0.4 + 0.6 * t);
        if (v < topE || v > botE) continue;
        const idx = row + px;
        wMask[idx] = 1;
        const er = (v - topE) / Math.max(1, botE - topE);
        const vein1 = Math.abs(er - 0.34 - Math.sin(t * 2.2) * 0.04) < 0.045 && t > 0.14 && t < 0.88;
        const vein2 = Math.abs(er - 0.58 - Math.sin(t * 2.5) * 0.06) < 0.042 && t > 0.24 && t < 0.84;
        const vein3 = Math.abs(er - 0.80) < 0.040 && t > 0.35 && t < 0.78;
        let wv = 0.52 + er * 0.28 + brightBias * 0.34;
        if (er < 0.18 || vein1 || vein2 || vein3) wv -= 0.34;
        const d = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.14;
        wCol[idx] = wingRamp[clamp(Math.floor(wv * 4 + d), 0, 4)];
      }
    }

    for (let y = yMin; y <= yMax; y++) {
      const row = y * size;
      for (let x = xMin; x <= xMax; x++) {
        const idx = row + x;
        if (wMask[idx]) { occ[idx] = 1; grid[idx] = wCol[idx]; }
        else if (wMask[idx - 1] || wMask[idx + 1] || wMask[idx - size] || wMask[idx + size]) {
          occ[idx] = 1; grid[idx] = P.outM;
        }
      }
    }
  }

  function drawSeed(cx, cy, r) {
    const ri = Math.ceil(r + 2);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const dd = Math.hypot(dx / r, dy / (r * 1.1));
        if (dd > 1.18) continue;
        if (dd > 1.0) { put(cx + dx, cy + dy, P.outD); continue; }
        const nz = Math.sqrt(Math.max(0, 1 - dd * dd));
        const sv = clamp(0.18 + clamp(-dx / r * 0.45 - dy / r * 0.52 + nz * 0.72, 0, 1) * 0.80, 0, 1);
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        put(px, py, seedRamp[clamp(Math.floor(sv * 3 + (bayer[py & 3][px & 3] / 16 - 0.5) * 0.25), 0, 3)]);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const bobX = Math.sin(phase) * 5.2;
    const bobY = Math.sin(phase * 2) * 3.8;
    const tilt = Math.sin(phase) * 0.14;
    const turn = Math.sin(phase);
    const yawL = Math.cos(turn * 0.85 - 0.18);
    const yawR = Math.cos(turn * 0.85 + 0.18);
    const cx = 80 + bobX, cy = 104 + bobY;
    const sep = 12.2 * Math.max(0.65, Math.abs(Math.cos(turn * 0.55)));
    const lx = cx - sep, ly = cy - Math.sin(tilt) * sep;
    const rx = cx + sep, ry = cy + Math.sin(tilt) * sep;

    if (turn >= 0) {
      drawWing(rx, ry - 2, 1, yawR * 0.82, -0.35 - 0.35 * turn, tilt);
      drawSeed(rx, ry, 12.2);
      drawWing(lx, ly - 2, -1, 0.55 + 0.45 * yawL, 0.42 + 0.35 * turn, tilt);
      drawSeed(lx, ly, 13.8);
    } else {
      drawWing(lx, ly - 2, -1, yawL * 0.82, -0.35 + 0.35 * turn, tilt);
      drawSeed(lx, ly, 12.2);
      drawWing(rx, ry - 2, 1, 0.55 + 0.45 * yawR, 0.42 - 0.35 * turn, tilt);
      drawSeed(rx, ry, 13.8);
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
return mapleseed_hi;
},
function(){
const stunstatus_hi = (() => {
  // 気絶状態　12fps・48コマ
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
    outD: hex("#121026"), outM: hex("#1e2348"), outL: hex("#2d3c6e"),
    b0: hex("#0e2b6b"), b1: hex("#1950b5"), b2: hex("#3b8df0"),
    b3: hex("#7ac6ff"), b4: hex("#ccf0ff"),
    y0: hex("#7a3a0a"), y1: hex("#bd6c10"), y2: hex("#ebad1c"),
    y3: hex("#ffda3d"), y4: hex("#fff399"), white: hex("#fffef2")
  };
  const bRamp = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const yRamp = [P.y0, P.y1, P.y2, P.y3, P.y4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  function orbitPt(ang, cx, cy, rx, ry, tilt) {
    const lx = Math.cos(ang) * rx, ly = Math.sin(ang) * ry;
    const cT = Math.cos(tilt), sT = Math.sin(tilt);
    return [cx + lx * cT - ly * sT, cy + lx * sT + ly * cT, Math.sin(ang)];
  }

  function drawOrbit(cx, cy, rx, ry, tilt, frontHalf) {
    const steps = 180;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * TAU;
      const z = Math.sin(ang);
      if (frontHalf ? z < 0 : z >= 0) continue;
      const [px, py] = orbitPt(ang, cx, cy, rx, ry, tilt);
      const thick = frontHalf ? 5.2 : 3.6;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > thick * thick) continue;
          const v = (frontHalf ? 0.54 : 0.25) - (dy / thick) * 0.42;
          const tx = Math.round(px + dx), ty = Math.round(py + dy);
          put(tx, ty, bRamp[clamp(Math.floor(v * 4 + (bayer[ty & 3][tx & 3] / 16 - 0.5) * 0.22), 0, 4)]);
        }
      }
    }
  }

  function drawStar(cx, cy, outerR, rot, depth, pulse) {
    const innerR = outerR * 0.48;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = rot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = (k & 1) === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const rad = Math.ceil(outerR + 3), w = rad * 2 + 1;
    const mask = new Uint8Array(w * w);

    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        let inside = false;
        for (let i = 0, j = 9; i < 10; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (((yi > dy) !== (yj > dy)) && (dx < ((xj - xi) * (dy - yi)) / (yj - yi) + xi)) inside = !inside;
        }
        if (inside) mask[(dy + rad) * w + (dx + rad)] = 1;
      }
    }
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (mask[mi]) continue;
        if ((dx > -rad && mask[mi - 1]) || (dx < rad && mask[mi + 1]) || (dy > -rad && mask[mi - w]) || (dy < rad && mask[mi + w])) {
          put(cx + dx, cy + dy, P.outD);
        }
      }
    }
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const mi = (dy + rad) * w + (dx + rad);
        if (!mask[mi]) continue;
        const d = Math.hypot(dx, dy);
        const relA = (((Math.atan2(dy, dx) - rot + Math.PI / 2) % TAU) + TAU) % TAU;
        const wedge = Math.floor((relA / TAU) * 10);
        const facet = (wedge & 1) === 0 ? 0.24 : -0.22;
        let v = (depth < -0.25 ? 0.44 : 0.62) - (dx * 0.45 + dy * 0.72) / Math.max(1, outerR) * 0.35 + facet;
        if (depth > 0.35 && pulse > 0.4 && d < outerR * 0.30) { put(cx + dx, cy + dy, P.white); continue; }
        const tx = Math.round(cx + dx), ty = Math.round(cy + dy);
        put(tx, ty, yRamp[clamp(Math.floor(v * 4 + (bayer[ty & 3][tx & 3] / 16 - 0.5) * 0.20), 0, 4)]);
      }
    }
    if (depth > 0.55 && pulse > 0.5) {
      const gx = Math.round(cx - outerR * 0.25), gy = Math.round(cy - outerR * 0.78);
      const r = pulse > 0.78 ? 5 : 2;
      for (let k = -r; k <= r; k++) {
        put(gx + k, gy, Math.abs(k) < 2 ? P.white : P.y4);
        put(gx, gy + k, Math.abs(k) < 2 ? P.white : P.y4);
      }
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const cx = 80, cy = 80, rx = 46, ry = 20, tilt = -0.24;

    const stars = [];
    for (let i = 0; i < 3; i++) {
      const a = phase + (i * TAU) / 3 + 0.55;
      const [sx, sy, z] = orbitPt(a, cx, cy, rx, ry, tilt);
      stars.push({ sx, sy, z, r: 12.8 + (z + 1) * 4.5, spin: Math.sin(phase * 2 + i * 2.1) * 0.16, pulse: 0.5 + 0.5 * Math.max(0, z) });
    }
    stars.sort((a, b) => a.z - b.z);

    drawOrbit(cx, cy, rx, ry, tilt, false);
    for (const s of stars) if (s.z < 0) drawStar(s.sx, s.sy, s.r, s.spin, s.z, s.pulse);
    drawOrbit(cx, cy, rx, ry, tilt, true);
    for (const s of stars) if (s.z >= 0) drawStar(s.sx, s.sy, s.r, s.spin, s.z, s.pulse);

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
return stunstatus_hi;
},
function(){
const silencestatus_hi = (() => {
  // 沈黙状態　12fps・48コマ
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
    outD: hex("#171329"), outM: hex("#28284a"), outL: hex("#454b75"),
    w0: hex("#7c8fb2"), w1: hex("#b3c2dc"), w2: hex("#dce4f2"), w3: hex("#f4f7fc"), w4: hex("#ffffff"),
    d0: hex("#262f50"), d1: hex("#485582"), d2: hex("#7c8db8"),
    r0: hex("#6e1022"), r1: hex("#b51f30"), r2: hex("#eb3842"),
    r3: hex("#ff8078"), r4: hex("#ffdcd1")
  };
  const wRamp = [P.w0, P.w1, P.w2, P.w3, P.w4];
  const rRamp = [P.r0, P.r1, P.r2, P.r3, P.r4];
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

  // Precompute static rounded white speech bubble
  const bubMask = new Uint8Array(size * size);
  const bubBuf = new Uint32Array(size * size);
  for (let y = 24; y <= 134; y++) {
    for (let x = 20; x <= 140; x++) {
      if (inRoundRect(x, y, 22, 28, 137, 108, 22) || inTri(x, y, 42, 104, 66, 104, 35, 130)) {
        bubMask[y * size + x] = 1;
      }
    }
  }
  for (let y = 24; y <= 134; y++) {
    for (let x = 20; x <= 140; x++) {
      const i = y * size + x;
      if (!bubMask[i]) continue;
      let v = 0.94 - (y > 96 ? (y - 96) / 36 * 0.42 : 0) - (x > 122 ? 0.16 : 0);
      if (!bubMask[i + size] || !bubMask[i + 2 * size]) v = 0.12;
      else if (!bubMask[i + 4 * size] || !bubMask[i + 6 * size]) v -= 0.25;
      bubBuf[i] = wRamp[clamp(Math.floor(v * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.16), 0, 4)];
    }
  }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const sMask = new Uint8Array(size * size);
  const sDist = new Float32Array(size * size);
  const sAlong = new Float32Array(size * size);

  return function(frame = 0) {
    grid.set(bubBuf);
    occ.set(bubMask);
    sMask.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    let slashFrac = 1.0, dotSc = [0.46, 0.46, 0.46], flashPos = -10;
    if (t >= 7 && t < 18) {
      const u = smoothStep((t - 7) / 11);
      slashFrac = 1.0 - 0.72 * u;
      dotSc = [0.46 + 0.54 * u, 0.46 + 0.54 * u, 0.46 + 0.54 * u];
    } else if (t >= 18 && t < 25) {
      slashFrac = 0.28;
      const b = Math.sin(((t - 18) / 7) * Math.PI);
      dotSc = [1.0 + 0.14 * b, 1.0 + 0.10 * Math.sin(((t - 19) / 7) * Math.PI), 1.0];
    } else if (t >= 25 && t < 39) {
      const u = smoothStep((t - 25) / 14);
      slashFrac = 0.28 + 0.72 * u;
      dotSc = [1 - 0.54 * smoothStep((t - 25) / 8), 1 - 0.54 * smoothStep((t - 28) / 8), 1 - 0.54 * smoothStep((t - 31) / 8)];
      flashPos = u;
    } else if (t >= 39) {
      flashPos = 0.5 + (t - 39) * 0.08;
    }

    // 3 spherical ellipsis dots inside bubble
    const dXs = [48, 79, 110], dY = 69;
    for (let k = 0; k < 3; k++) {
      const r = 9.6 * dotSc[k], ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd > r) continue;
          const col = dx <= -r * 0.22 && dy <= -r * 0.22 ? P.d2 : dy >= r * 0.35 || dx >= r * 0.4 ? P.d0 : P.d1;
          grid[(dY + dy) * size + (dXs[k] + dx)] = col;
        }
      }
    }

    // Diagonal glossy 3D scarlet slash sealing speech
    const sx0 = 31, sy0 = 24, sx1 = 129, sy1 = 122;
    const ex = sx0 + (sx1 - sx0) * slashFrac, ey = sy0 + (sy1 - sy0) * slashFrac;
    const vx = ex - sx0, vy = ey - sy0, vl2 = Math.max(0.01, vx * vx + vy * vy);
    const hw = 8.6;
    for (let y = 14; y <= 136; y++) {
      const row = y * size;
      for (let x = 18; x <= 142; x++) {
        const u = clamp(((x - sx0) * vx + (y - sy0) * vy) / vl2, 0, 1);
        const px = sx0 + u * vx, py = sy0 + u * vy;
        if (Math.hypot(x - px, y - py) <= hw) {
          const i = row + x;
          sMask[i] = 1;
          sDist[i] = (x - px) * 0.707 - (y - py) * 0.707;
          sAlong[i] = u;
        }
      }
    }

    // Crisp separator outline around slash
    for (let y = 12; y <= 138; y++) {
      const row = y * size;
      for (let x = 16; x <= 144; x++) {
        const i = row + x;
        if (sMask[i]) {
          occ[i] = 1;
          const pOff = sDist[i];
          let v = 0.56 + (pOff / hw) * 0.42;
          if (flashPos >= 0 && Math.abs(sAlong[i] - flashPos) < 0.16 && pOff > -1.2) v = 0.96;
          else if (sAlong[i] < 0.08 && pOff > 1.0) v = 0.96;
          grid[i] = rRamp[clamp(Math.floor(v * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.18), 0, 4)];
        } else if (sMask[i - 1] || sMask[i + 1] || sMask[i - size] || sMask[i + size]) {
          occ[i] = 1;
          grid[i] = P.outD;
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
return silencestatus_hi;
},
function(){
const confusionstatus_hi = (() => {
  // 混乱状態　12fps・48コマ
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
    outD: hex("#140b24"), outM: hex("#261542"), outL: hex("#3f266b"),
    v0: hex("#2e1354"), v1: hex("#522394"), v2: hex("#7c3cc9"),
    v3: hex("#ad68eb"), v4: hex("#d9adff"),
    s0: hex("#759dff"), s1: hex("#bed6ff"), s2: hex("#f2f6ff")
  };
  const vRamp = [P.v0, P.v1, P.v2, P.v3, P.v4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const face = new Uint8Array(size * size);
  const alongBuf = new Float32Array(size * size);
  const normBuf = new Float32Array(size * size);
  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  return function(frame = 0) {
    face.fill(0);
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    const rock = Math.sin(phase) * 0.48;
    const breathe = 1.0 + Math.sin(phase * 2) * 0.04;
    const sheenU = ((t / N) * 1.35) % 1.0;

    const cx = 80, cy = 80, maxR = 54.5 * breathe;
    const turns = 2.45;
    const samples = 440;

    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const r = maxR * (1 - u) + 5.6 * u;
      const ang = -0.35 + rock + u * turns * TAU;
      const sx = cx + Math.cos(ang) * r;
      const sy = cy + Math.sin(ang) * r;
      const tubeR = 8.4 * (1 - 0.34 * Math.pow(u, 2.2));
      const ri = Math.ceil(tubeR);
      for (let dy = -ri; dy <= ri; dy++) {
        const py = Math.round(sy + dy);
        if (py < 6 || py >= size - 6) continue;
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > tubeR) continue;
          const px = Math.round(sx + dx);
          if (px < 6 || px >= size - 6) continue;
          const idx = py * size + px;
          if (!face[idx] || u >= alongBuf[idx] - 0.02) {
            face[idx] = 1;
            alongBuf[idx] = u;
            normBuf[idx] = -(dx * 0.45 + dy * 0.72) / Math.max(1, tubeR);
          }
        }
      }
    }

    // 3D extruded underside thickness
    for (let y = 6; y < size - 8; y++) {
      for (let x = 6; x < size - 8; x++) {
        if (!face[y * size + x]) continue;
        for (let k = 1; k <= 5; k++) {
          const idx = (y + k) * size + (x + Math.floor(k * 0.7));
          occ[idx] = 1; grid[idx] = P.v0;
        }
      }
    }

    // Glossy coil shading + coil seam crease + sweeping blue-violet highlight
    for (let y = 6; y < size - 6; y++) {
      const row = y * size;
      for (let x = 6; x < size - 6; x++) {
        const idx = row + x;
        if (!face[idx]) continue;
        occ[idx] = 1;
        const u = alongBuf[idx], nLit = normBuf[idx];
        const seam = (face[idx - 1] && Math.abs(alongBuf[idx - 1] - u) > 0.22) ||
          (face[idx + 1] && Math.abs(alongBuf[idx + 1] - u) > 0.22) ||
          (face[idx - size] && Math.abs(alongBuf[idx - size] - u) > 0.22) ||
          (face[idx + size] && Math.abs(alongBuf[idx + size] - u) > 0.22);
        if (seam && nLit < 0.22) { grid[idx] = P.outD; continue; }

        let dSh = Math.abs(u - sheenU);
        dSh = Math.min(dSh, 1 - dSh);
        if (dSh < 0.14 && nLit > -0.25) {
          grid[idx] = dSh < 0.055 && nLit > 0.18 ? P.s2 : dSh < 0.10 && nLit > 0.0 ? P.s1 : P.s0;
        } else {
          const d = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
          grid[idx] = vRamp[clamp(Math.floor((0.52 + nLit * 0.48) * 4 + d), 0, 4)];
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
return confusionstatus_hi;
},
function(){
const flee_hi = (() => {
  // 逃走　12fps・24コマ
  const size = 160;
  const N = 24;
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
    outD: hex("#111933"), outM: hex("#1f2e54"), outL: hex("#344978"),
    w0: hex("#7c9bc4"), w1: hex("#b4cae6"), w2: hex("#deeafa"), w3: hex("#ffffff"),
    c0: hex("#1662b5"), c1: hex("#36b5f5"), c2: hex("#b2eeff")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const mask = new Uint8Array(size * size);

  function capsule(x0, y0, x1, y1, r0, r1, isBack, drawSeam) {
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
    if (!isBack && drawSeam) {
      for (let y = minY; y <= maxY; y++) {
        const row = y * size;
        for (let x = minX; x <= maxX; x++) {
          const i = row + x;
          if (!mask[i] && occ[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) {
            grid[i] = P.w0;
          }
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
        grid[i] = isBack ? (isBot ? P.w0 : P.w1) : (isBot && !isTop ? P.w1 : isTop ? P.w3 : P.w2);
      }
    }
  }

  function speedLine(xr, y, len, thick, glint) {
    for (let dx = 0; dx <= len; dx++) {
      const u = dx / Math.max(1, len);
      const hh = Math.round(thick * Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5));
      const px = Math.round(xr - len + dx);
      for (let dy = -hh; dy <= hh; dy++) {
        const py = Math.round(y + dy);
        if (px < 4 || px >= size - 4 || py < 4 || py >= size - 4) continue;
        const i = py * size + px;
        occ[i] = 1;
        grid[i] = dy === -hh && glint ? P.c2 : dy === hh && hh >= 2 ? P.c0 : P.c1;
      }
    }
  }

  function solveLimb(hx, hy, ang, isLeg, isNear) {
    const s = Math.sin(ang), c = Math.cos(ang);
    if (isLeg) {
      const kx = hx + s * 24 + 5.8, ky = hy + 21 - Math.max(0, s) * 5.8 + (s < 0 ? 3.5 : 0);
      const fl = s > 0 ? s * 4.6 : -s * 19.5;
      const fx = kx + (s > 0 ? 5.8 + s * 8.0 : -21 + c * 3.4), fy = ky + 24 - fl;
      capsule(hx, hy, kx, ky, 8.2, 6.6, !isNear, true);
      capsule(kx, ky, fx, fy, 6.4, 5.0, !isNear, false);
      capsule(fx, fy, fx + 7.5, fy + (s > 0 ? 1.2 : 3.5), 4.8, 3.4, !isNear, false);
    } else {
      const ex = hx + s * 18.5 - 3.5, ey = hy + 17.2 - Math.abs(s) * 5.0;
      const hx2 = ex + 15 + s * 5.8, hy2 = ey + (s > 0 ? -10.5 : 5.8);
      capsule(hx, hy, ex, ey, 6.2, 5.2, !isNear, true);
      capsule(ex, ey, hx2, hy2, 5.0, 4.3, !isNear, false);
    }
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU + 1.15;

    // 4 vivid cyan speed lines darting leftward
    const sl = [((t + 4) % 12) / 12, ((t + 9) % 12) / 12, ((t + 1) % 12) / 12, ((t + 6) % 12) / 12];
    speedLine(47 - sl[0] * 9, 40, 17 + Math.sin(sl[0] * Math.PI) * 8, 3.2, sl[0] < 0.45);
    speedLine(45 - sl[1] * 9, 59, 19 + Math.sin(sl[1] * Math.PI) * 8, 3.6, sl[1] < 0.45);
    speedLine(42 - sl[2] * 7, 80, 17 + Math.sin(sl[2] * Math.PI) * 8, 3.2, sl[2] < 0.45);
    speedLine(40 - sl[3] * 7, 101, 15 + Math.sin(sl[3] * Math.PI) * 6, 2.8, sl[3] < 0.45);

    const bob = -Math.abs(Math.sin(phase)) * 5.5;
    const hipX = 82, hipY = 85 + bob;
    const shX = hipX + 16, shY = hipY - 30;
    const hX = shX + 7.5, hY = shY - 17;

    solveLimb(shX, shY, phase + Math.PI, false, false);
    solveLimb(hipX, hipY, phase + Math.PI, true, false);
    capsule(hipX, hipY, shX, shY, 10.2, 12.2, false, true);

    // Spherical glossy white head
    const r = 12.8;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const px = Math.round(hX + dx), py = Math.round(hY + dy);
        const sun = -(dx * 0.45 + dy * 0.65) / r;
        const d = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.14;
        occ[py * size + px] = 1;
        grid[py * size + px] = sun + d > 0.2 ? P.w3 : sun + d < -0.35 ? P.w1 : P.w2;
      }
    }
    solveLimb(hipX, hipY, phase, true, true);
    solveLimb(shX, shY, phase, false, true);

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
return flee_hi;
},
function(){
const extralife_hi = (() => {
  // 残機追加　12fps・48コマ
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
    outD: hex("#1d1215"), outM: hex("#38231e"), outL: hex("#573a24"),
    g0: hex("#6e390e"), g1: hex("#ab6514"), g2: hex("#e3a320"),
    g3: hex("#ffd548"), g4: hex("#fff7b2"),
    b0: hex("#0e3970"), b1: hex("#1a63ad"), b2: hex("#3491d9"),
    w0: hex("#94b0d4"), w1: hex("#d9e6f5"), w2: hex("#ffffff"),
    p0: hex("#0b4728"), p1: hex("#15823c"), p2: hex("#2ec456"),
    p3: hex("#80f284"), p4: hex("#e0ffd8")
  };
  const gRamp = [P.g0, P.g1, P.g2, P.g3, P.g4];
  const pRamp = [P.p0, P.p1, P.p2, P.p3, P.p4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothStep(x) { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); }

  const grid = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const pMask = new Uint8Array(size * size);
  const pExtr = new Uint8Array(size * size);

  function put(x, y, col) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || xi >= size - 4 || yi < 4 || yi >= size - 4) return;
    const i = yi * size + xi;
    occ[i] = 1;
    grid[i] = col;
  }

  return function(frame = 0) {
    grid.fill(0);
    occ.fill(0);
    pMask.fill(0);
    pExtr.fill(0);
    data.fill(0);
    const t = ((frame % N) + N) % N;

    const cx = 73, cy = 75, R = 50.5;
    let spinAng = 0, sheenX = -90;
    if (t >= 8 && t < 28) spinAng = smoothStep((t - 8) / 20) * Math.PI * 2;
    else if (t < 8) sheenX = -42 + t * 13;

    const cosA = Math.cos(spinAng), sinA = Math.sin(spinAng);
    const rx = R * Math.max(0.08, Math.abs(cosA));
    const edgeShift = sinA * 10;

    // 1. Extruded metallic gold coin rim edge while turning
    for (let s = 6; s >= 1; s--) {
      const ox = (edgeShift * s) / 6;
      for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          if (Math.hypot(dx / rx, dy / R) <= 1.0) {
            put(cx + dx + ox, cy + dy, dy > 18 ? P.g0 : dy < -18 ? P.g3 : P.g1);
          }
        }
      }
    }

    // 2. Active coin face (front: teal enamel + white bust, back: gold star emblem)
    const isFront = cosA >= 0;
    for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const nx = dx / rx, ny = dy / R, d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const sun = -(nx * 0.55 + ny * 0.72);
        const glint = Math.abs((dx + dy * 0.6) - sheenX) < 7;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const di = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.14;
        if (d > 0.76) {
          let gv = 0.56 + sun * 0.44 + (glint ? 0.36 : 0) + (d > 0.89 && d < 0.96 && sun > 0.1 ? 0.32 : 0);
          put(px, py, gRamp[clamp(Math.floor(gv * 4 + di), 0, 4)]);
        } else if (d > 0.69) {
          put(px, py, sun > 0.25 ? P.g0 : P.g3);
        } else if (isFront) {
          let col = sun > 0.25 || glint ? P.b2 : ny < -0.32 ? P.b0 : P.b1;
          const lx = nx / 0.68, ly = ny / 0.68;
          if (Math.hypot(lx, ly + 0.28) <= 0.34 || (ly >= 0.08 && ly <= 0.88 && Math.hypot(lx / 0.68, (ly - 0.86) / 0.74) <= 1.0)) {
            col = lx > 0.18 || ly > 0.72 ? P.w0 : sun > 0.08 ? P.w2 : P.w1;
          }
          put(px, py, col);
        } else {
          let gv = 0.56 + sun * 0.32 + ((Math.abs(nx) < 0.16 && Math.abs(ny) < 0.42) || (Math.abs(ny) < 0.14 && Math.abs(nx) < 0.36) ? 0.28 : 0);
          put(px, py, gRamp[clamp(Math.floor(gv * 4 + di), 0, 4)]);
        }
      }
    }

    // 3. Chunky 3D emerald-green + badge at lower-right bouncing cheerfully
    let plusY = 110, pSx = 1, pSy = 1, pFlash = 0;
    if (t >= 28 && t < 43) {
      const u = (t - 28) / 15;
      const bounce = Math.sin(u * Math.PI), sq = Math.sin(u * Math.PI * 2);
      plusY = 110 - Math.round(bounce * 11.5);
      pSx = 1 + 0.10 * sq; pSy = 1 - 0.10 * sq; pFlash = bounce;
    }
    const pCx = 115, halfArm = 21, halfThick = 7.6;
    for (let y = 70; y < size - 6; y++) {
      for (let x = 70; x < size - 6; x++) {
        const lx = (x - pCx) / pSx, ly = (y - plusY) / pSy;
        if ((Math.abs(lx) <= halfArm && Math.abs(ly) <= halfThick) || (Math.abs(ly) <= halfArm && Math.abs(lx) <= halfThick)) {
          pMask[y * size + x] = 1;
          pExtr[(y + 4) * size + (x + 2)] = 1;
        }
      }
    }
    for (let y = 68; y < size - 4; y++) {
      for (let x = 68; x < size - 4; x++) {
        const i = y * size + x;
        if (!pMask[i] && !pExtr[i] && (pMask[i - 1] || pMask[i + 1] || pMask[i - size] || pMask[i + size] || pExtr[i - 1] || pExtr[i + 1] || pExtr[i - size] || pExtr[i + size])) {
          occ[i] = 1; grid[i] = P.outD;
        }
      }
    }
    for (let y = 70; y < size - 4; y++) {
      for (let x = 70; x < size - 4; x++) {
        const i = y * size + x;
        if (pExtr[i]) { occ[i] = 1; grid[i] = P.p0; }
      }
    }
    for (let y = 70; y < size - 6; y++) {
      for (let x = 70; x < size - 6; x++) {
        const i = y * size + x;
        if (!pMask[i]) continue;
        occ[i] = 1;
        const isTop = !pMask[i - size] || !pMask[i - 2 * size];
        const isLeft = !pMask[i - 1];
        const isBot = !pMask[i + size] || !pMask[i + 2 * size];
        let v = isBot ? 0.25 : isTop || isLeft ? 0.78 : 0.52;
        if (pFlash > 0.35) v = Math.min(1, v + pFlash * 0.36);
        grid[i] = pRamp[clamp(Math.floor(v * 4 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.16), 0, 4)];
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
return extralife_hi;
}
]);
