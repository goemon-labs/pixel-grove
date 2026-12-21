window.pixelBatch("2871-hi",[
function(){
const kotatsu_hi = (() => {
  // こたつ　12fps・48コマ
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

  const oakR = makeRamp(["#4d2712", "#874b21", "#bd7839", "#e0a45c", "#f5cf91"], 14);
  const redR = makeRamp(["#4a0d19", "#7d1624", "#ba2534", "#eb4f4d", "#ff8c7d"], 14);
  const glowR = makeRamp(["#b83a14", "#f07b22", "#ffbc47", "#fff09e"], 10);
  const plaidGold = hex("#f0cf80"), plaidDark = hex("#38111c");
  const outD = hex("#1f1115"), outM = hex("#452622");

  // Pre-bake oak tabletop (stationary top layer!)
  const topCol = new Uint32Array(S * S);
  const topOcc = new Uint8Array(S * S);
  const txL = 40, txR = 120, tyT = 34, tyB = 69;

  for (let y = tyB; y <= tyB + 9; y++) {
    for (let x = 24; x <= 136; x++) {
      if ((x === 24 || x === 136) && y === tyB + 9) continue;
      const v = y === tyB ? 0.42 : (x > 106 || y === tyB + 9 ? 0.14 : 0.28);
      topCol[y * S + x] = sample(oakR, v, x, y, 0.05);
      topOcc[y * S + x] = 1;
    }
  }
  for (let y = tyT; y <= tyB; y++) {
    const u = (y - tyT) / (tyB - tyT);
    const xL = txL - u * 16, xR = txR + u * 16;
    for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
      const vx = (x - xL) / (xR - xL);
      const grain = Math.sin(u * 16 + Math.sin(vx * 5.2) * 1.1) * 0.09;
      let v = 0.68 - u * 0.14 - vx * 0.08 + grain;
      if (y <= tyT + 1 || x <= xL + 2) v = 0.92;
      else if (y >= tyB - 1 || x >= xR - 2) v = 0.22;
      if (Math.abs(y - 46) < 0.8 || Math.abs(y - 57) < 0.8) v -= 0.18;
      topCol[y * S + x] = sample(oakR, clamp(v, 0.08, 0.98), x, y, 0.06);
      topOcc[y * S + x] = 1;
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.55 + 0.45 * Math.sin(ph);
    const wave = Math.sin(ph);
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Warm glowing amber heater light beneath hem gap
    const gCx = 80;
    for (let y = 104; y <= 130; y++) {
      const u = (y - 104) / 26;
      const hw = 48 - u * 10 + glow * 6.0;
      for (let x = Math.round(gCx - hw); x <= Math.round(gCx + hw); x++) {
        const nx = (x - gCx) / hw;
        const dist = Math.hypot(nx * 0.9, u * 0.95);
        const edge = 0.72 + glow * 0.25;
        if (dist <= edge) {
          workCol[y * S + x] = sample(glowR, clamp(1.0 - dist / edge, 0.05, 0.99), x, y, 0.09);
          workOcc[y * S + x] = 1;
        }
      }
    }

    // 2. Plump draped crimson tartan quilted futon skirt
    for (let y = 58; y <= 124; y++) {
      const v = (y - 58) / 66;
      const hw = 44 + Math.pow(v, 0.78) * 23;
      for (let x = Math.round(80 - hw); x <= Math.round(80 + hw); x++) {
        const nx = (x - 80) / hw;
        const fold = Math.sin(nx * 8.5 + wave * 0.6) * 3.2;
        const hemY = 114 + Math.pow(Math.abs(nx), 1.4) * 6.0 + fold * (0.4 + 0.6 * Math.abs(Math.sin(nx * 4.2))) + wave * 1.4 * Math.sin(nx * 5.0);
        if (y > hemY) continue;
        const sY = 67 - 4 + Math.pow(Math.max(0, Math.abs(nx) - 0.65) * 3.0, 2) * 6.8;
        if (y < sY) continue;

        const px = (x - 80) * (1 - v * 0.22);
        const py = y - 62;
        const mx = ((Math.round(px + 96) % 20) + 20) % 20;
        const my = ((Math.round(py) % 18) + 18) % 18;
        const stX = mx < 4, stY = my < 4;
        const thX = mx === 10 || mx === 11, thY = my === 9 || my === 10;

        const foldShade = Math.cos(nx * 8.5 + wave * 0.6);
        let lit = 0.56 + foldShade * 0.24 - nx * 0.14;
        if (v > 0.78) lit -= 0.22;
        let col = sample(redR, clamp(lit, 0.08, 0.96), x, y, 0.06);

        if (stX && stY) col = plaidDark;
        else if (stX || stY) col = lerpC(col, plaidDark, 0.48);
        if (thX || thY) col = lerpC(col, plaidGold, nx > 0.62 || v > 0.82 ? 0.35 : 0.78);

        if (v > 0.82 && Math.abs(nx) < 0.74 && glow > 0.35) {
          col = lerpC(col, glowR[6], (v - 0.82) / 0.18 * glow * 0.65);
        }
        if (y >= hemY - 2.6 && Math.abs(nx) < 0.74 && glow > 0.42) {
          col = lerpC(col, glowR[8], 0.55);
        }
        workCol[y * S + x] = col;
        workOcc[y * S + x] = 1;
      }
    }

    // 3. Composite pre-baked beveled honey-oak tabletop
    for (let y = tyT; y <= tyB + 9; y++) {
      const row = y * S;
      for (let x = 22; x <= 138; x++) {
        const i = row + x;
        if (topOcc[i]) { workCol[i] = topCol[i]; workOcc[i] = 1; }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 78 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kotatsu_hi;
},
function(){
const standmirror_hi = (() => {
  // 姿見ミラー　12fps・48コマ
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

  const woodR = makeRamp(["#4d2914", "#8a4e24", "#c7803e", "#edbc77"], 12);
  const mirR = makeRamp(["#5782ad", "#87b8e0", "#bce0f7", "#e3f4ff", "#ffffff"], 12);
  const outD = hex("#1a1724"), outM = hex("#382b2e"), white = hex("#ffffff"), ice = hex("#e5f6ff");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const glassMask = new Uint8Array(S * S);
  const glassJ = new Int16Array(S * S);
  const glassI = new Int16Array(S * S);

  function putB(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    baseCol[iy * S + ix] = col;
    baseOcc[iy * S + ix] = 1;
  }

  // Rear angled wooden kickstand leg + tie hinge bar
  for (let j = 0; j <= 84; j++) {
    const u = j / 84;
    const sx = 92 + u * 31, sy = 56 + u * 84;
    for (let w = -2.5; w <= 2.5; w += 0.8) {
      putB(sx + w, sy, sample(woodR, 0.42 - w * 0.14, Math.round(sx + w), Math.round(sy), 0.04));
    }
  }
  for (let i = 0; i <= 22; i++) {
    const u = i / 22;
    putB(90 + u * 20, 113 - u * 4, woodR[2]);
    putB(90 + u * 20, 114 - u * 4, woodR[1]);
  }

  // Slim full-length wooden mirror tilting gently backward (height ~126px = 79%!)
  const h = 124, hw = 27.5;
  for (let j = 0; j <= h; j++) {
    const u = j / h;
    const shiftX = 6.5 - u * 13.0;
    const cx = 73 + shiftX;
    const y = 17 + j;
    // Right 3D wood slab depth
    for (let d = 1; d <= 7; d++) {
      putB(cx + hw + d, y + 0.5, sample(woodR, d >= 6 ? 0.16 : 0.36 - d * 0.025, Math.round(cx + hw + d), y, 0.05));
    }
    for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
      const x = Math.round(cx + i);
      if ((j <= 1 || j >= h - 1) && Math.abs(i) > hw - 3.5) continue;
      const isFrame = Math.abs(i) >= hw - 5.5 || j <= 5 || j >= h - 5;
      const idx = y * S + x;
      if (isFrame) {
        let v = 0.52;
        const g = Math.sin(j * 0.25 + i * 0.12) * 0.06;
        if (i < -hw + 4.5 || j <= 3) v = j <= 1 ? 0.92 : 0.78;
        else if (i > hw - 4.5 || j >= h - 3) v = 0.22;
        if (Math.abs(i) >= hw - 5.5 && (j === 5 || j === h - 5)) v = 0.16;
        baseCol[idx] = sample(woodR, clamp(v + g, 0.06, 0.96), x, y, 0.05);
        baseOcc[idx] = 1;
      } else {
        const gi = i / (hw - 5.5);
        let v = 0.48 - gi * 0.20 - u * 0.18;
        if (i <= -hw + 8.0 || j <= 10) v = 0.18; // recessed inner frame shadow
        if (Math.abs((j - 28) + i * 0.85) < 2.8 && j < 48) v = 0.85;
        baseCol[idx] = sample(mirR, clamp(v, 0.08, 0.90), x, y, 0.06);
        baseOcc[idx] = 1;
        glassMask[idx] = 1;
        glassJ[idx] = j;
        glassI[idx] = i;
      }
    }
  }

  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) sprite[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        sprite[i] = y > 96 || x > 95 ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const bandPos = -40 + ((t + 6) % N) / N * 184;
    data.set(sprite);

    for (let y = 20; y <= 140; y++) {
      const row = y * S;
      for (let x = 40; x <= 108; x++) {
        const i = row + x;
        if (!glassMask[i]) continue;
        const diag = glassJ[i] + glassI[i] * 0.95 - bandPos;
        if (Math.abs(diag) < 8.4) {
          data[i] = Math.abs(diag) < 4.5 ? white : lerpC(data[i], white, 0.55);
        } else if (Math.abs(diag - 14.5) < 2.6) {
          data[i] = ice;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return standmirror_hi;
},
function(){
const nightstand_hi = (() => {
  // ナイトテーブル　12fps・48コマ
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

  const woodR = makeRamp(["#472410", "#7d441f", "#b87135", "#e0a25a", "#f5ce8f"], 14);
  const brassR = makeRamp(["#693c0e", "#b8781d", "#f0ba3c", "#fff09c"], 10);
  const recess = hex("#2c1912"), outD = hex("#1f1412"), outM = hex("#422a1f");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }
  function rect(cb, ob, x0, y0, x1, y1, col) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) put(cb, ob, x, y, col);
    }
  }

  const xL = 33, xR = 104, yT = 40, yB = 114, dxS = 26, dyS = -14;

  // Back & front wooden legs
  for (const [lx, y0, y1] of [[49, 108, 128], [112, 103, 125]]) {
    for (let y = y0; y <= y1; y++) for (let x = lx; x <= lx + 7; x++) put(baseCol, baseOcc, x, y, sample(woodR, 0.22, x, y, 0.04));
  }
  for (const lx of [38, 92]) {
    for (let y = 114; y <= 140; y++) {
      for (let x = lx; x <= lx + 8; x++) {
        put(baseCol, baseOcc, x, y, sample(woodR, 0.56 - (x - lx) / 8 * 0.34, x, y, 0.05));
      }
    }
  }
  // Right perspective wood side panel
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      put(baseCol, baseOcc, xR + d, sy, sample(woodR, clamp(0.38 - d / dxS * 0.18 + Math.sin(y * 0.22) * 0.05, 0.06, 0.72), xR + d, sy, 0.06));
    }
  }
  // Front body wood box
  for (let y = yT; y <= yB; y++) {
    for (let x = xL; x <= xR; x++) {
      const g = Math.sin(y * 0.36 + Math.sin(x * 0.08) * 1.2) * 0.06;
      let v = 0.52 + g;
      if (x <= xL + 2) v = 0.76;
      else if (x >= xR - 2 || y >= yB - 3) v = 0.20;
      put(baseCol, baseOcc, x, y, sample(woodR, clamp(v, 0.06, 0.94), x, y, 0.06));
    }
  }
  for (let y = yT; y <= yB; y++) put(baseCol, baseOcc, xR + 1, y, outM);

  // Lower open shelf cubby with interior ledge
  rect(baseCol, baseOcc, xL + 7, 79, xR - 7, 106, recess);
  for (let d = 0; d < 10; d++) {
    for (let x = xL + 8 + d; x <= xR - 7; x++) put(baseCol, baseOcc, x, 104 - d, sample(woodR, d < 4 ? 0.36 : 0.22, x, 104 - d, 0.04));
  }
  for (let x = xL + 7; x <= xR - 7; x++) {
    put(baseCol, baseOcc, x, 105, woodR[8]);
    put(baseCol, baseOcc, x, 106, woodR[4]);
    put(baseCol, baseOcc, x, 77, woodR[12]);
  }
  // Beveled overhanging tabletop slab
  for (let d = 0; d <= dxS + 3; d++) {
    const sy = yT - 3 + Math.round((d / dxS) * dyS);
    for (let x = xL - 4 + d; x <= xR + 3 + d; x++) {
      const g = Math.sin((x + d * 2) * 0.14) * 0.06;
      put(baseCol, baseOcc, x, sy, sample(woodR, clamp(d === 0 || d >= dxS + 2 ? 0.92 : 0.76 + g, 0.12, 0.98), x, sy, 0.05));
    }
  }
  for (let y = yT - 3; y <= yT + 2; y++) {
    for (let x = xL - 4; x <= xR + 3; x++) put(baseCol, baseOcc, x, y, sample(woodR, y === yT - 3 ? 0.94 : y === yT + 2 ? 0.24 : 0.64, x, y, 0.04));
  }
  for (let d = 1; d <= dxS + 3; d++) {
    const sy = yT + Math.round((d / dxS) * dyS);
    for (let j = 0; j <= 3; j++) put(baseCol, baseOcc, xR + 3 + d, sy + j, woodR[3]);
  }
  // Upper drawer cavity recess baked
  rect(baseCol, baseOcc, xL + 7, 47, xR - 7, 70, recess);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  const dw = xR - xL - 14, dh = 23;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const open = (0.5 - 0.5 * Math.cos(ph - 0.85)) * 18.0;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    const dx0 = Math.round(xL + 7 - open * 1.15);
    const dy0 = Math.round(47 + open * 0.65);

    if (open > 0.6) {
      const depth = Math.ceil(open * 1.15) + 3;
      for (let j = 0; j <= dh; j++) {
        for (let i = 1; i <= depth; i++) {
          put(workCol, workOcc, dx0 + dw + i, dy0 + j - Math.round(i * 0.55), sample(woodR, j < 4 ? 0.82 : 0.54 - i / depth * 0.16, dx0 + dw + i, dy0 + j, 0.05));
        }
      }
      for (let i = 0; i <= dw; i++) {
        for (let d = 1; d < depth; d++) {
          const px = dx0 + i + d, py = dy0 - Math.round(d * 0.55);
          put(workCol, workOcc, px, py, (i <= 2 || i >= dw - 2) ? woodR[10] : recess);
        }
      }
      for (let j = 0; j <= dh; j++) put(workCol, workOcc, dx0 + dw, dy0 + j, outD);
    }

    // Drawer front wood face
    for (let j = 0; j <= dh; j++) {
      for (let i = 0; i <= dw; i++) {
        const g = Math.sin((dy0 + j) * 0.44 + Math.sin(i * 0.12)) * 0.06;
        let v = 0.64 + g;
        if (j <= 1 || i <= 1) v = 0.90;
        else if (j >= dh - 2 || i >= dw - 1) v = 0.22;
        put(workCol, workOcc, dx0 + i, dy0 + j, sample(woodR, clamp(v, 0.08, 0.98), dx0 + i, dy0 + j, 0.05));
      }
    }
    if (open > 0.8) {
      for (let i = 0; i <= dw; i++) { put(workCol, workOcc, dx0 + i, dy0 - 1, outD); put(workCol, workOcc, dx0 + i, dy0 + dh + 1, outD); }
      for (let j = 0; j <= dh; j++) put(workCol, workOcc, dx0 - 1, dy0 + j, outD);
    }

    // Round gleaming brass drawer knob
    const kx = dx0 + dw * 0.5, ky = dy0 + dh * 0.5;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.0) {
          const nz = Math.sqrt(Math.max(0, 1 - d * d / 25));
          const v = clamp(0.18 + (-dx * 0.09 - dy * 0.10 + nz * 0.72), 0.06, 0.99);
          put(workCol, workOcc, kx + dx, ky + dy, sample(brassR, v, Math.round(kx + dx), Math.round(ky + dy), 0.04));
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
          data[i] = x > xR || y > 110 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nightstand_hi;
},
function(){
const tvstand_hi = (() => {
  // テレビ台　12fps・48コマ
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

  const oakR = makeRamp(["#45220f", "#7a421e", "#b56e33", "#e0a15a", "#f5cd8e"], 14);
  const glassR = makeRamp(["#4a739e", "#7bb0d9", "#b5dcf5", "#e0f4ff", "#ffffff"], 12);
  const silverR = makeRamp(["#566782", "#9bb0cc", "#dce6f2", "#ffffff"], 8);
  const recess = hex("#241918"), outD = hex("#1b1517"), outM = hex("#3d2a22"), white = hex("#ffffff"), ice = hex("#e5f6ff");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }
  function rect(cb, ob, x0, y0, x1, y1, col) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) put(cb, ob, x, y, col);
    }
  }

  const xL = 16, xR = 134, yT = 58, yB = 100, dxS = 11, dyS = -9;

  // Four short splayed wooden legs
  for (const [lx, sp] of [[25, -3.6], [53, -1.4], [102, 1.4], [125, 3.6]]) {
    for (let j = 0; j <= 19; j++) {
      const u = j / 19;
      const x = lx + sp * u;
      for (let w = -2.6; w <= 2.6; w += 0.8) put(baseCol, baseOcc, x + w, yB + j, sample(oakR, 0.44 - w * 0.14 - u * 0.14, Math.round(x + w), yB + j, 0.04));
    }
  }
  // Top flat wood board
  for (let d = 0; d <= dxS; d++) {
    const sy = yT - 2 + Math.round((d / dxS) * dyS);
    for (let x = xL + d; x <= xR + d; x++) put(baseCol, baseOcc, x, sy, sample(oakR, d === 0 || d === dxS ? 0.90 : 0.72 + Math.sin(x * 0.14) * 0.05, x, sy, 0.05));
  }
  // Right wood side panel
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      put(baseCol, baseOcc, xR + d, sy, sample(oakR, d >= dxS - 2 ? 0.18 : 0.36, xR + d, sy, 0.05));
    }
  }
  // Front console wood frame
  for (let y = yT; y <= yB; y++) {
    for (let x = xL; x <= xR; x++) {
      const g = Math.sin(y * 0.4 + Math.sin(x * 0.07)) * 0.06;
      let v = 0.50 + g;
      if (y <= yT + 1 || x <= xL + 1) v = 0.88;
      else if (y >= yB - 2 || x >= xR - 1) v = 0.18;
      put(baseCol, baseOcc, x, y, sample(oakR, clamp(v, 0.06, 0.96), x, y, 0.05));
    }
  }
  // Left stationary wooden drawer + silver horizontal pull
  for (let y = 65; y <= 93; y++) {
    for (let x = 23; x <= 52; x++) {
      let v = 0.64 + Math.sin(y * 0.42) * 0.05;
      if (x === 23 || y === 65) v = 0.92;
      else if (x === 52 || y === 93) v = 0.22;
      put(baseCol, baseOcc, x, y, sample(oakR, v, x, y, 0.04));
    }
  }
  for (let y = 77; y <= 79; y++) for (let x = 33; x <= 42; x++) put(baseCol, baseOcc, x, y, y === 79 ? silverR[0] : silverR[6]);
  // Right drawer dark cavity baked
  rect(baseCol, baseOcc, 98, 65, 127, 93, recess);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheen = -34 + ((t + 10) % N) / N * 96;
    const open = (0.5 - 0.5 * Math.cos(ph - 0.9)) * 9.8;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Center clear glass cabinet door with inner shelf & sweeping white reflection
    const gx0 = 58, gx1 = 92, gy0 = 65, gy1 = 93;
    for (let y = gy0; y <= gy1; y++) {
      for (let x = gx0; x <= gx1; x++) {
        if (x === gx0 || x === gx1 || y === gy0 || y === gy1) { put(workCol, workOcc, x, y, outD); continue; }
        let v = y < 79 ? 0.56 : 0.36;
        if (y <= gy0 + 2 || x <= gx0 + 2) v = 0.22;
        else if (y === 79 || y === 80) v = 0.20; // inner glass shelf
        else if (y === 81) v = 0.85;
        let col = sample(glassR, v, x, y, 0.05);
        const diag = (x - gx0) * 0.8 + (y - gy0) * 0.7 - sheen;
        if (Math.abs(diag) < 4.5) col = white;
        else if (Math.abs(diag - 9.2) < 1.8) col = ice;
        put(workCol, workOcc, x, y, col);
      }
    }
    put(workCol, workOcc, gx1 - 4, 79, white); put(workCol, workOcc, gx1 - 5, 79, silverR[6]);

    // Slightly sliding right wooden drawer + silver bar pull
    const rx0 = Math.round(98 - open * 0.9), ry0 = Math.round(65 + open * 0.7);
    const rw = 29, rh = 28;
    if (open > 0.5) {
      const depth = Math.ceil(open * 0.9) + 2;
      for (let j = 0; j <= rh; j++) {
        for (let i = 1; i <= depth; i++) put(workCol, workOcc, rx0 + rw + i, ry0 + j - Math.round(i * 0.65), sample(oakR, j < 4 ? 0.82 : 0.50, rx0 + rw + i, ry0 + j, 0.04));
      }
      for (let i = 0; i <= rw; i++) {
        for (let d = 1; d < depth; d++) put(workCol, workOcc, rx0 + i + d, ry0 - Math.round(d * 0.65), (i <= 1 || i >= rw - 1) ? oakR[11] : recess);
      }
      for (let j = 0; j <= rh; j++) put(workCol, workOcc, rx0 + rw, ry0 + j, outD);
    }
    for (let j = 0; j <= rh; j++) {
      for (let i = 0; i <= rw; i++) {
        let v = 0.64 + Math.sin((ry0 + j) * 0.42) * 0.05;
        if (i === 0 || j === 0) v = 0.92;
        else if (i === rw || j === rh) v = 0.22;
        put(workCol, workOcc, rx0 + i, ry0 + j, sample(oakR, v, rx0 + i, ry0 + j, 0.04));
      }
    }
    if (open > 0.6) {
      for (let i = 0; i <= rw; i++) { put(workCol, workOcc, rx0 + i, ry0 - 1, outD); put(workCol, workOcc, rx0 + i, ry0 + rh + 1, outD); }
      for (let j = 0; j <= rh; j++) put(workCol, workOcc, rx0 - 1, ry0 + j, outD);
    }
    for (let y = ry0 + 12; y <= ry0 + 14; y++) for (let x = rx0 + 10; x <= rx0 + 19; x++) put(workCol, workOcc, x, y, y === ry0 + 14 ? silverR[0] : silverR[6]);

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 95 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tvstand_hi;
},
function(){
const barstool_hi = (() => {
  // カウンターチェア　12fps・48コマ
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

  const chrR = makeRamp(["#2f3b54", "#5e7499", "#9ab2d4", "#d9e6f7", "#ffffff"], 14);
  const redR = makeRamp(["#4d0919", "#911226", "#d42436", "#fa5f5f", "#ffb5ad"], 14);
  const outD = hex("#181522"), outM = hex("#362b3d"), white = hex("#ffffff"), rim = hex("#1d202e");

  const cx = 80;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }

  // Bake wide domed chrome pedestal base + rubber bottom rim + back arc of footrest ring
  for (let y = 123; y <= 143; y++) {
    for (let x = 40; x <= 120; x++) {
      const nx = (x - cx) / 39, ny = (y - 133) / 10;
      const d2 = nx * nx + ny * ny;
      if (d2 <= 1.0) {
        let v = 0.52 - nx * 0.28 - ny * 0.26;
        if (Math.abs(nx + 0.35) < 0.12 && ny < 0.25) v = 0.98;
        put(baseCol, baseOcc, x, y, sample(chrR, clamp(v, 0.08, 0.99), x, y, 0.06));
      }
    }
  }
  for (let x = 42; x <= 118; x++) {
    const nx = (x - cx) / 39;
    if (Math.abs(nx) <= 1.0) {
      const dy = Math.round(Math.sqrt(1 - nx * nx) * 10);
      put(baseCol, baseOcc, x, 134 + dy, rim);
      put(baseCol, baseOcc, x, 135 + dy, rim);
    }
  }
  // Footrest ring BACK arc
  const ringY = 98, ringRx = 34.5, ringRy = 10.8;
  for (let a = Math.PI; a <= TAU; a += 0.025) {
    const rx = cx + Math.cos(a) * ringRx, ry = ringY + Math.sin(a) * ringRy;
    put(baseCol, baseOcc, rx, ry - 2, chrR[7]);
    put(baseCol, baseOcc, rx, ry - 1, chrR[4]);
    put(baseCol, baseOcc, rx, ry, chrR[1]);
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const rot = (0.5 - 0.5 * Math.cos(ph)) * Math.PI;
    const glintY = 136 - ((t % N) / N) * 98;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Gleaming vertical chrome shaft with traveling white highlight
    for (let y = 41; y <= 130; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const nx = (x - cx) / 6;
        let v = 0.25 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 0.62 - nx * 0.22;
        if (Math.abs(y - glintY) < 6.5 && nx < 0.25) v = 1.0;
        put(workCol, workOcc, x, y, sample(chrR, clamp(v, 0.06, 0.99), x, y, 0.05));
      }
    }
    // Collar joint below seat
    for (let x = cx - 12; x <= cx + 12; x++) {
      put(workCol, workOcc, x, 43, chrR[2]); put(workCol, workOcc, x, 44, chrR[6]); put(workCol, workOcc, x, 45, chrR[4]); put(workCol, workOcc, x, 46, chrR[1]);
    }
    // Footrest support struts + FRONT arc
    for (let i = -31; i <= 31; i++) {
      const u = Math.abs(i) / 31;
      put(workCol, workOcc, cx + i, ringY + u * 2, chrR[6]);
      put(workCol, workOcc, cx + i, ringY + 1 + u * 2, chrR[3]);
    }
    for (let a = 0; a <= Math.PI; a += 0.02) {
      const rx = cx + Math.cos(a) * ringRx, ry = ringY + Math.sin(a) * ringRy;
      const v = 0.56 - Math.cos(a) * 0.30;
      const hi = Math.abs(Math.cos(a) + 0.48) < 0.14;
      put(workCol, workOcc, rx, ry - 2, hi ? white : sample(chrR, clamp(v + 0.22, 0.12, 0.99), Math.round(rx), Math.round(ry), 0.04));
      put(workCol, workOcc, rx, ry - 1, sample(chrR, clamp(v, 0.08, 0.92), Math.round(rx), Math.round(ry), 0.04));
      put(workCol, workOcc, rx, ry + 1, chrR[1]);
    }

    // Round plump glossy cherry-red vinyl seat rotating half a turn
    const seatY = 33, sRx = 42, sRy = 14.5;
    for (let j = 0; j <= 12; j++) {
      for (let x = Math.floor(cx - sRx); x <= Math.ceil(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const py = seatY + j + Math.sqrt(Math.max(0, 1 - nx * nx)) * sRy * 0.85;
        const ang = Math.acos(clamp(nx, -1, 1));
        const rib = Math.sin((ang + rot) * 4.0);
        let v = 0.54 - nx * 0.28 - (j > 9 ? 0.28 : 0);
        if (Math.abs(rib) < 0.14) v = 0.14;
        let col = sample(redR, clamp(v, 0.05, 0.95), x, Math.round(py), 0.05);
        if (j === 2 && Math.abs(Math.cos(ang + rot)) > 0.95) col = white;
        put(workCol, workOcc, x, py, col);
      }
    }
    for (let y = 16; y <= 49; y++) {
      for (let x = Math.floor(cx - sRx); x <= Math.ceil(cx + sRx); x++) {
        const nx = (x - cx) / sRx, ny = (y - seatY) / sRy;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        let v = 0.62 - nx * 0.24 - ny * 0.24;
        if (d2 > 0.84 && ny > 0.08) v -= 0.28;
        const ca = Math.cos(rot), sa = Math.sin(rot);
        const rx = nx * ca + ny * sa, ry = -nx * sa + ny * ca;
        if (Math.abs(rx) < 0.04 || Math.abs(ry) < 0.04) v = 0.12;
        if (Math.hypot((nx + 0.36) * 1.1, (ny + 0.36) * 1.7) < 0.20) v = 0.96;
        if (d2 > 0.87 && d2 <= 1.0 && ny < -0.15) v = 0.92;
        put(workCol, workOcc, x, y, sample(redR, clamp(v, 0.05, 0.98), x, y, 0.05));
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 68 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return barstool_hi;
},
function(){
const displaycase_hi = (() => {
  // コレクションケース　12fps・48コマ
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

  const metalR = makeRamp(["#1f2436", "#3d4661", "#6c7a9e", "#9fafcf"], 10);
  const glassR = makeRamp(["#527ca6", "#8abce3", "#c4e4f7", "#e6f6ff", "#ffffff"], 12);
  const outD = hex("#161b2e"), outM = hex("#323c59"), white = hex("#ffffff"), ice = hex("#e5f6ff");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const frontGlassMask = new Uint8Array(S * S);
  function putB(x, y, col, fg = 0) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    baseCol[i] = col;
    baseOcc[i] = 1;
    frontGlassMask[i] = fg;
  }

  const xL = 38, xR = 106, yT = 25, yB = 132, dxS = 19, dyS = -10;
  // Tiny feet under plinth
  for (const fx of [43, 97]) for (let y = yB + 9; y <= yB + 12; y++) for (let x = fx; x <= fx + 8; x++) putB(x, y, metalR[1]);
  for (let y = yB; y <= yB + 3; y++) for (let x = 113; x <= 121; x++) putB(x, y, metalR[1]);

  // Clear interior backing pane & rear vertical pillar
  for (let y = yT + 7; y <= yB - 2; y++) {
    for (let x = xL + 2; x <= xR - 2; x++) {
      putB(x, y, sample(glassR, clamp(0.62 - (x - xL) * 0.002 - (y - yT) * 0.001, 0.3, 0.8), x, y, 0.05), 1);
    }
  }
  for (let y = yT + dyS; y <= yB + dyS; y++) {
    for (let w = 0; w <= 3; w++) putB(xL + dxS + w, y, w < 2 ? glassR[2] : glassR[4], 1);
  }
  // Right clear side glass panel
  for (let y = yT; y <= yB; y++) {
    for (let d = 1; d <= dxS; d++) {
      const sy = y + Math.round((d / dxS) * dyS);
      putB(xR + d, sy, sample(glassR, d === dxS || d === 1 ? 0.16 : 0.38, xR + d, sy, 0.05), 0);
    }
  }
  // Three horizontal clear glass shelf boards
  for (const sy of [52, 78, 104]) {
    for (let d = 0; d <= dxS; d++) {
      const oy = sy + Math.round((d / dxS) * dyS);
      for (let x = xL + d + 2; x <= xR + d - 2; x++) {
        putB(x, oy, (d === 0 || d === dxS) ? glassR[9] : glassR[6], d === 0 ? 1 : 0);
      }
    }
    for (let x = xL + 2; x <= xR - 2; x++) {
      putB(x, sy, glassR[10], 1);
      putB(x, sy + 1, glassR[2], 1);
      putB(x, sy + 2, glassR[1], 1);
    }
    for (let dy = 2; dy <= 4; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        putB(xL + 5 + dx, sy + dy, metalR[6]);
        putB(xR - 5 + dx, sy + dy, metalR[2]);
        putB(xR + dxS - 3 + dx, sy + dyS + dy, metalR[2]);
      }
    }
  }
  // Slim front mullions + vertical chrome door handle
  for (let y = yT; y <= yB; y++) {
    putB(xL, y, metalR[7]); putB(xL + 1, y, glassR[3]); putB(xL + 2, y, glassR[5]);
    putB(xR - 2, y, glassR[3]); putB(xR - 1, y, metalR[2]); putB(xR, y, metalR[1]);
    putB(xR + dxS, y + dyS, metalR[1]);
  }
  for (let y = 76; y <= 88; y++) { putB(xR - 7, y, metalR[5]); putB(xR - 6, y, metalR[8]); }

  // Sleek dark charcoal top cap & bottom plinth base
  for (let d = 0; d <= dxS; d++) {
    const sy = yT - 2 + Math.round((d / dxS) * dyS);
    for (let x = xL + d; x <= xR + d; x++) putB(x, sy, sample(metalR, d === 0 || d === dxS ? 0.85 : 0.62, x, sy, 0.04));
  }
  for (let y = yT - 2; y <= yT + 5; y++) for (let x = xL; x <= xR; x++) putB(x, y, sample(metalR, y === yT - 2 ? 0.88 : y === yT + 5 ? 0.16 : 0.52, x, y, 0.04));
  for (let d = 0; d <= dxS; d++) {
    const sy = yB + Math.round((d / dxS) * dyS);
    for (let j = 0; j <= 8; j++) putB(xR + d, sy + j, sample(metalR, d >= dxS - 2 ? 0.16 : 0.42, xR + d, sy + j, 0.04));
  }
  for (let y = yB; y <= yB + 8; y++) for (let x = xL; x <= xR; x++) putB(x, y, sample(metalR, y === yB ? 0.82 : y === yB + 8 ? 0.16 : 0.48, x, y, 0.04));

  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) sprite[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        sprite[i] = y > 95 || x > xR ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheen = -82 + ((t + 12) % N) / N * 188;
    data.set(sprite);

    for (let y = yT + 6; y <= yB - 1; y++) {
      const row = y * S;
      for (let x = xL + 2; x <= xR - 2; x++) {
        const i = row + x;
        if (!frontGlassMask[i]) continue;
        const diag = (x - xL) * 0.78 + (y - yT) * 0.56 - sheen;
        if (Math.abs(diag) < 6.4) data[i] = Math.abs(diag) < 3.6 ? white : lerpC(data[i], white, 0.55);
        else if (Math.abs(diag - 12.6) < 2.2) data[i] = ice;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return displaycase_hi;
},
function(){
const pegboard_hi = (() => {
  // 有孔ボード　12fps・48コマ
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

  const birchR = makeRamp(["#5c3518", "#9c6230", "#d4985a", "#f0c88c", "#fce5b8"], 14);
  const silverR = makeRamp(["#3e4e6e", "#768eb0", "#b8cde6", "#e6f0fa", "#ffffff"], 12);
  const holeCol = hex("#3b2619"), outD = hex("#221715"), outM = hex("#473024"), white = hex("#ffffff");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const xL = 21, xR = 135, yT = 22, yB = 134;

  // Thick right & bottom 3D wood panel bevel
  for (let y = yT + 4; y <= yB + 5; y++) for (let x = xR + 1; x <= xR + 5; x++) { baseCol[y * S + x] = sample(birchR, 0.22, x, y, 0.04); baseOcc[y * S + x] = 1; }
  for (let y = yB + 1; y <= yB + 5; y++) for (let x = xL + 4; x <= xR + 5; x++) { baseCol[y * S + x] = sample(birchR, 0.16, x, y, 0.04); baseOcc[y * S + x] = 1; }

  // Main rounded light-birch pegboard panel face
  for (let y = yT; y <= yB; y++) {
    for (let x = xL; x <= xR; x++) {
      const dxC = Math.max(0, xL + 4 - x, x - (xR - 4));
      const dyC = Math.max(0, yT + 4 - y, y - (yB - 4));
      if (dxC * dxC + dyC * dyC > 16) continue;
      const g = Math.sin(x * 0.20 + Math.sin(y * 0.06) * 1.4) * 0.06;
      let v = 0.68 + g;
      if (x <= xL + 2 || y <= yT + 2) v = 0.94;
      else if (x >= xR - 2 || y >= yB - 2) v = 0.36;
      baseCol[y * S + x] = sample(birchR, clamp(v, 0.12, 0.98), x, y, 0.06);
      baseOcc[y * S + x] = 1;
    }
  }
  // Regular evenly-spaced circular peg holes with sunlit bottom bevel lip
  for (let py = yT + 14; py <= yB - 14; py += 17) {
    for (let px = xL + 14; px <= xR - 14; px += 17) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.8) baseCol[(py + dy) * S + (px + dx)] = holeCol;
          else if (d <= 3.6 && dy > 1.2) baseCol[(py + dy) * S + (px + dx)] = birchR[13];
        }
      }
    }
  }

  // Mini birch wooden shelf + two silver L-brackets at bottom center
  const sx0 = 43, sx1 = 113, sy = 100;
  for (const bx of [52, 102]) {
    for (let j = 0; j <= 14; j++) {
      for (let dx = -1; dx <= 3; dx++) baseCol[(sy + 5 + j) * S + bx + dx] = sample(silverR, 0.66 - dx * 0.14, bx + dx, sy + 5 + j, 0.04);
    }
  }
  for (let x = sx0 + 2; x <= sx1; x++) for (let y = sy + 6; y <= sy + 10; y++) baseCol[y * S + x] = lerpC(baseCol[y * S + x], holeCol, 0.36);
  for (let x = sx0; x <= sx1; x++) {
    for (let dy = -5; dy <= 5; dy++) {
      const v = dy < -1 ? 0.92 : dy < 2 ? 0.66 : 0.24;
      baseCol[(sy + dy) * S + x] = sample(birchR, v, x, sy + dy, 0.04);
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function putW(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }

  function drawHook(hx, hy, sway, glint) {
    // Mounting silver collar base
    for (let dy = -3.5; dy <= 3.5; dy++) for (let dx = -3.5; dx <= 3.5; dx++) {
      if (dx * dx + dy * dy <= 12) putW(hx + dx, hy + dy, sample(silverR, clamp(0.68 - dx * 0.12 - dy * 0.12, 0.1, 0.98), Math.round(hx + dx), Math.round(hy + dy), 0.04));
    }
    const len = 24;
    const tipX = hx + Math.sin(sway) * len;
    const tipY = hy + 2 + Math.cos(sway) * len;
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const px = hx + (tipX - hx) * u, py = hy + 2 + (tipY - (hy + 2)) * u;
      putW(px - 1, py, glint && u > 0.3 && u < 0.7 ? white : silverR[8]);
      putW(px, py, silverR[6]);
      putW(px + 1.5, py, silverR[2]);
    }
    for (let a = 0; a <= Math.PI * 0.92; a += 0.12) {
      const cx = tipX + 6.0 + Math.cos(Math.PI - a) * 6.0;
      const cy = tipY - 1.2 + Math.sin(a) * 6.5;
      putW(cx, cy - 1, glint && a > 1.0 && a < 2.1 ? white : silverR[8]);
      putW(cx, cy, silverR[5]);
      putW(cx, cy + 1.4, silverR[2]);
    }
    if (glint) {
      const gx = Math.round(tipX + 9), gy = Math.round(tipY + 1);
      for (let k = -4; k <= 4; k++) { putW(gx + k, gy, white); putW(gx, gy + k, white); }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    drawHook(52, 53, Math.sin(ph) * 0.16, Math.sin(ph + 0.5) > 0.55);
    drawHook(103, 53, Math.sin(ph - 1.1) * 0.16, Math.sin(ph - 1.6) > 0.55);

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 || x > xR ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pegboard_hi;
},
function(){
const shoerack_hi = (() => {
  // 靴箱　12fps・48コマ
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

  const oakR = makeRamp(["#4d2812", "#8a4d22", "#c7803c", "#e8b46e", "#f7d59e"], 14);
  const silverR = makeRamp(["#4d5d78", "#94a9c7", "#d9e5f5", "#ffffff"], 8);
  const recess = hex("#2c1b14"), outD = hex("#1f1512"), outM = hex("#452b1f");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }

  const xL = 20, xR = 123, yT = 42, yB = 120, dxS = 19, dyS = -12;

  // Recessed wooden plinth base
  for (let y = yB; y <= yB + 9; y++) for (let x = xL + 4; x <= xR - 2; x++) put(baseCol, baseOcc, x, y, oakR[2]);
  for (let d = 1; d <= dxS; d++) {
    const sy = yB + Math.round((d / dxS) * dyS);
    for (let j = 0; j <= 7; j++) put(baseCol, baseOcc, xR - 2 + d, sy + j, oakR[1]);
  }
  // Right wood side panel
  for (let y = yT; y <= yB; y++) for (let d = 1; d <= dxS; d++) {
    const sy = y + Math.round((d / dxS) * dyS);
    put(baseCol, baseOcc, xR + d, sy, sample(oakR, d >= dxS - 2 || y > yB - 6 ? 0.20 : 0.36, xR + d, sy, 0.05));
  }
  // Top overhanging wood slab
  for (let d = 0; d <= dxS + 2; d++) {
    const sy = yT - 3 + Math.round((d / dxS) * dyS);
    for (let x = xL - 2 + d; x <= xR + 2 + d; x++) put(baseCol, baseOcc, x, sy, sample(oakR, d === 0 || d >= dxS + 1 ? 0.90 : 0.72, x, sy, 0.05));
  }
  // Front cabinet carcass
  for (let y = yT; y <= yB; y++) for (let x = xL; x <= xR; x++) {
    const g = Math.sin(y * 0.32 + Math.sin(x * 0.06)) * 0.05;
    let v = 0.50 + g;
    if (x <= xL + 2) v = 0.78;
    else if (x >= xR - 2 || y >= yB - 2) v = 0.20;
    put(baseCol, baseOcc, x, y, sample(oakR, clamp(v, 0.06, 0.94), x, y, 0.05));
  }
  for (let x = xL - 2; x <= xR + 2; x++) { put(baseCol, baseOcc, x, yT - 2, oakR[12]); put(baseCol, baseOcc, x, yT, oakR[9]); put(baseCol, baseOcc, x, yT + 2, oakR[2]); }
  for (let y = yT; y <= yB; y++) put(baseCol, baseOcc, xR + 1, y, outM);

  // Left closed shaker wood door + silver pull
  for (let y = 49; y <= 113; y++) for (let x = 27; x <= 68; x++) {
    let v = 0.66 + Math.sin(x * 0.22 + Math.sin(y * 0.08)) * 0.05;
    if (x <= 28 || y <= 50) v = 0.90;
    else if (x >= 67 || y >= 112) v = 0.24;
    else if (x === 34 || x === 61 || y === 57 || y === 105) v = 0.42;
    put(baseCol, baseOcc, x, y, sample(oakR, v, x, y, 0.05));
  }
  for (let y = 49; y <= 113; y++) put(baseCol, baseOcc, 70, y, outD);
  for (let y = 76; y <= 87; y++) for (let x = 60; x <= 63; x++) put(baseCol, baseOcc, x, y, x === 63 || y === 87 ? silverR[0] : silverR[6]);

  // Right interior cavity revealing 2 wooden shelves
  const ix0 = 73, ix1 = 116, iy0 = 49, iy1 = 113;
  for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) put(baseCol, baseOcc, x, y, recess);
  for (const sy of [70, 91]) {
    for (let y = sy; y <= sy + 3; y++) for (let x = ix0; x <= ix1; x++) put(baseCol, baseOcc, x, y, sample(oakR, y === sy ? 0.72 : 0.26, x, y, 0.04));
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const open = (0.5 - 0.5 * Math.cos(ph - 1.35)) * 0.90;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Right hinged wooden door swinging smoothly open toward viewer
    const hingeX = 116, doorW = 43;
    const swingW = Math.round(doorW * Math.cos(open * 0.92));
    const projY = Math.round(Math.sin(open * 0.92) * 18.0);
    const edgeX = hingeX - swingW;

    for (let i = 0; i <= swingW; i++) {
      const u = swingW > 0 ? i / swingW : 0;
      const x = edgeX + i;
      const yShift = Math.round((1 - u) * projY);
      const y0 = iy0 + yShift, y1 = iy1 + yShift;
      for (let y = y0; y <= y1; y++) {
        let v = open > 0.22 ? 0.74 - u * 0.18 : 0.64;
        if (y === y0 || i === 0) v = 0.94;
        else if (y === y1 || i === swingW) v = 0.22;
        else if (Math.abs(u - 0.18) < 0.03 || Math.abs(u - 0.82) < 0.03) v -= 0.16;
        put(workCol, workOcc, x, y, sample(oakR, clamp(v, 0.08, 0.98), x, y, 0.05));
      }
      if (open > 0.08) { put(workCol, workOcc, x, y0 - 1, outD); put(workCol, workOcc, x, y1 + 1, outD); }
    }
    if (open > 0.12) {
      for (let y = iy0 + projY; y <= iy1 + projY; y++) {
        put(workCol, workOcc, edgeX - 1, y, oakR[3]);
        put(workCol, workOcc, edgeX - 2, y, oakR[1]);
        put(workCol, workOcc, edgeX - 3, y, outD);
      }
    }
    if (swingW >= 14) {
      const hx = edgeX + 5, hy = 76 + Math.round(projY * 0.85);
      for (let y = hy; y <= hy + 11; y++) for (let x = hx; x <= hx + 3; x++) put(workCol, workOcc, x, y, x === hx + 3 || y === hy + 11 ? silverR[0] : silverR[6]);
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 || x > xR ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shoerack_hi;
},
function(){
const clothesrack_hi = (() => {
  // ハンガーラック　12fps・48コマ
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

  const ironR = makeRamp(["#181b29", "#2f354a", "#525e7d", "#8998bd"], 10);
  const woodR = makeRamp(["#592e14", "#9c5e2c", "#d69452", "#f2c88a"], 10);
  const silverR = makeRamp(["#586a87", "#9fb4d1", "#e6f0fa", "#ffffff"], 8);
  const outD = hex("#131521"), outM = hex("#262b3d");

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
  function pipe(cb, ob, x0, y0, x1, y1, r, shade, thick) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
      put(cb, ob, px, py, sample(r, shade, Math.round(px), Math.round(py), 0.04));
      if (thick) {
        put(cb, ob, px - 1.2, py, sample(r, Math.min(0.95, shade + 0.25), Math.round(px - 1), Math.round(py), 0.04));
        put(cb, ob, px + 1.4, py, sample(r, Math.max(0.05, shade - 0.26), Math.round(px + 1), Math.round(py), 0.04));
      }
    }
  }
  function caster(cb, ob, cx, cy) {
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.0) put(cb, ob, cx + dx, cy + dy, d < 2.0 ? silverR[5] : sample(ironR, clamp(0.42 - dy * 0.08 - dx * 0.06, 0.05, 0.85), cx + dx, cy + dy, 0.04));
    }
    put(cb, ob, cx, cy - 6, ironR[7]);
  }

  // Bake back uprights, caster wheels & lower wire mesh shelf
  caster(backCol, backOcc, 33, 134);
  caster(backCol, backOcc, 51, 123);
  caster(backCol, backOcc, 112, 123);
  caster(backCol, backOcc, 129, 134);
  pipe(backCol, backOcc, 51, 31, 51, 122, ironR, 0.30, true);
  pipe(backCol, backOcc, 112, 31, 112, 122, ironR, 0.30, true);
  for (let i = 0; i <= 5; i++) {
    const u = i / 5;
    pipe(backCol, backOcc, 49 + u * 65, 114, 31 + u * 98, 126, ironR, i % 2 === 0 ? 0.50 : 0.26, false);
  }
  for (let j = 0; j <= 3; j++) {
    const v = j / 3;
    pipe(backCol, backOcc, 49 - v * 18, 114 + v * 12, 114 + v * 15, 114 + v * 12, ironR, j === 3 ? 0.52 : 0.28, false);
  }

  // Bake front iron frame uprights + top garment rail
  pipe(fgCol, fgOcc, 31, 34, 31, 128, ironR, 0.54, true);
  pipe(fgCol, fgOcc, 129, 34, 129, 128, ironR, 0.54, true);
  pipe(fgCol, fgOcc, 31, 128, 51, 116, ironR, 0.48, true);
  pipe(fgCol, fgOcc, 129, 128, 112, 116, ironR, 0.48, true);
  pipe(fgCol, fgOcc, 31, 34, 51, 27, ironR, 0.72, true);
  pipe(fgCol, fgOcc, 129, 34, 112, 27, ironR, 0.72, true);
  for (let x = 26; x <= 134; x++) {
    put(fgCol, fgOcc, x, 26, ironR[8]);
    put(fgCol, fgOcc, x, 27, ironR[6]);
    put(fgCol, fgOcc, x, 28, ironR[4]);
    put(fgCol, fgOcc, x, 29, ironR[1]);
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawHanger(hx, hy, sway) {
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const rx = (lx, ly) => hx + lx * ca - ly * sa;
    const ry = (lx, ly) => hy + lx * sa + ly * ca;

    // Silver hook over rod
    put(workCol, workOcc, hx, hy - 4, silverR[7]);
    put(workCol, workOcc, hx + 2, hy - 2.5, silverR[5]);
    pipe(workCol, workOcc, hx, hy - 2, rx(0, 10), ry(0, 10), silverR, 0.65, false);

    // Sculpted wooden triangular hanger shoulders + crossbar
    const yA = 11.5, yE = 27.5, hw = 19.5;
    pipe(workCol, workOcc, rx(0, yA), ry(0, yA), rx(-hw, yE), ry(-hw, yE), woodR, 0.78, true);
    pipe(workCol, workOcc, rx(0, yA), ry(0, yA), rx(hw, yE), ry(hw, yE), woodR, 0.56, true);
    pipe(workCol, workOcc, rx(-hw, yE), ry(-hw, yE), rx(hw, yE), ry(hw, yE), woodR, 0.36, false);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) put(workCol, workOcc, rx(dx, yA + dy), ry(dx, yA + dy), woodR[6]);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.set(backCol);
    workOcc.set(backOcc);

    drawHanger(61, 30, Math.sin(ph) * 0.19);
    drawHanger(101, 30, Math.sin(ph - 0.85) * 0.19);

    for (let y = 24; y <= 132; y++) {
      const row = y * S;
      for (let x = 24; x <= 136; x++) {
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
          data[i] = y > 95 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clothesrack_hi;
},
function(){
const stoolottoman_hi = (() => {
  // オットマン　12fps・48コマ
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

  const velR = makeRamp(["#0c291b", "#174d33", "#26784d", "#48ad6e", "#87db9c", "#bef2c8"], 16);
  const woodR = makeRamp(["#472410", "#874a22", "#cc823b", "#f0ba70"], 10);
  const outD = hex("#131a18"), outM = hex("#223027");

  const legCol = new Uint32Array(S * S);
  const legOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }
  function drawLeg(x0, y0, dx, len, back) {
    for (let j = 0; j <= len; j++) {
      const u = j / len;
      const hw = 6.2 - u * 2.2;
      const lx = x0 + dx * u;
      for (let i = -hw; i <= hw; i += 0.6) {
        const un = i / hw;
        const v = back ? 0.24 : 0.58 - un * 0.34;
        put(legCol, legOcc, lx + i, y0 + j, sample(woodR, clamp(v, 0.06, 0.96), Math.round(lx + i), y0 + j, 0.04));
      }
    }
  }
  drawLeg(45, 98, -5.0, 29, true);
  drawLeg(115, 98, 5.0, 29, true);
  drawLeg(35, 106, -6.5, 31, false);
  drawLeg(125, 106, 6.5, 31, false);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sink = 0.5 - 0.5 * Math.cos(ph);

    workCol.set(legCol);
    workOcc.set(legOcc);

    // Upholstered deep-emerald velvet square skirt
    for (let y = 78; y <= 112; y++) {
      const v = (y - 78) / 34;
      const bulge = Math.sin(v * Math.PI) * (3.0 + sink * 2.5);
      const hw = 54 + bulge;
      for (let x = Math.round(80 - hw); x <= Math.round(80 + hw); x++) {
        const nx = (x - 80) / hw;
        if (Math.abs(nx) > 1.0) continue;
        const yBot = 109 - Math.pow(Math.max(0, Math.abs(nx) - 0.78) * 4.5, 2) * 3.4;
        if (y > yBot) continue;
        const weave = (((x + y) % 3 === 0) ? 0.04 : -0.025);
        let lit = 0.42 - nx * 0.24 - v * 0.22 + weave;
        if (y >= yBot - 3.5 && Math.abs(nx) < 0.92) {
          put(workCol, workOcc, x, y, sample(woodR, clamp(0.45 - nx * 0.16, 0.1, 0.8), x, y, 0.04));
        } else {
          put(workCol, workOcc, x, y, sample(velR, clamp(lit, 0.05, 0.86), x, y, 0.06));
        }
      }
    }

    // Superellipse tufted velvet seat top with sunken center button
    const topCy = 68 + sink * 2.0, rx = 57 + sink * 2.0, ry = 22;
    for (let y = 34; y <= 94; y++) {
      for (let x = 16; x <= 144; x++) {
        const nx = (x - 80) / rx, ny = (y - topCy) / ry;
        const sd = Math.pow(Math.abs(nx), 2.8) + Math.pow(Math.abs(ny), 2.8);
        if (sd > 1.0) continue;
        const distC = Math.hypot(nx, ny * 1.15);
        const dimple = Math.exp(-distC * distC * 12.0) * (0.30 + sink * 0.42);
        const py = y + dimple * 5.2;
        const weave = (((x * 3 + y * 5) % 9 === 0) ? 0.035 : -0.02) + (sink * 0.04);
        let lit = 0.62 - nx * 0.18 - ny * 0.22 - dimple * 0.58 + weave;
        const diag = Math.abs(Math.abs(nx) - Math.abs(ny) * 1.1);
        if (diag < 0.085 && distC > 0.16 && distC < 0.68) {
          lit -= 0.14 * (1 - Math.abs(distC - 0.36) / 0.34);
        }
        put(workCol, workOcc, x, py, sample(velR, clamp(lit, 0.06, 0.98), x, Math.round(py), 0.06));
      }
    }

    // Tufted center button sinking gently with cushion breath
    const btnY = topCy + 2 + sink * 7.8;
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5.5; dx <= 5.5; dx += 0.6) {
      if ((dx * dx) / 30 + (dy * dy) / 21 <= 1.0) {
        put(workCol, workOcc, 80 + dx, btnY + dy, sample(velR, clamp(0.45 - dx * 0.08 - dy * 0.08, 0.04, 0.75), Math.round(80 + dx), Math.round(btnY + dy), 0.04));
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
return stoolottoman_hi;
}
]);
