window.pixelBatch("2881-hi",[
function(){
const aromadiffuser_hi = (() => {
  // アロマディフューザー　12fps・48コマ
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

  const glassR = makeRamp(["#8fa0bd", "#c4cde0", "#e6ebf5", "#f7f9fc", "#ffffff"], 12);
  const pinkR = makeRamp(["#bd6890", "#e685b2", "#ffb8d8", "#ffe8f3"], 10);
  const woodR = makeRamp(["#4d2914", "#8a5026", "#c98542", "#edb977"], 10);
  const mistR = makeRamp(["#b0c3db", "#d9e5f2", "#f5f9fc", "#ffffff"], 8);
  const outD = hex("#1f1b2e"), outM = hex("#453d59"), white = hex("#ffffff");

  const cx = 80, yTop = 53, yBot = 128;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }

  // Slim turned wood base ring
  for (let y = 124; y <= 140; y++) {
    for (let x = 46; x <= 114; x++) {
      const nx = (x - cx) / 33, ny = (y - 133) / 7.5;
      if (Math.abs(nx) <= 1.0 && (y < 132 || nx * nx + ny * ny <= 1.0)) {
        const g = Math.sin(x * 0.3) * 0.05;
        const v = clamp(0.56 - nx * 0.30 - (y >= 136 ? 0.24 : 0) + g, 0.08, 0.94);
        put(baseCol, baseOcc, x, y, sample(woodR, v, x, y, 0.05));
      }
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.55 + 0.45 * Math.sin(ph);

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Frosted white glass teardrop body softly glowing sakura-pink
    for (let y = yTop; y <= yBot; y++) {
      const u = (y - yTop) / (yBot - yTop);
      const hw = u < 0.08 ? 6.5 + u * 45 : Math.sin(Math.pow(u, 0.72) * Math.PI * 0.86) * 41.5 + (1 - u) * 1.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        if (Math.abs(nx) > 1.0) continue;
        const distGlow = Math.hypot(nx * 0.95, (u - 0.62) * 1.35);
        const pinkLvl = clamp((1.0 - distGlow) * glow * 1.15, 0, 1);

        let gv = clamp(0.68 - nx * 0.34 - (u > 0.92 ? 0.24 : 0), 0.10, 0.98);
        let col = sample(glassR, gv, x, y, 0.06);
        if (pinkLvl > 0.12) {
          col = lerpC(col, sample(pinkR, clamp(pinkLvl, 0.08, 0.98), x, y, 0.08), clamp(pinkLvl * 0.92, 0, 0.90));
        }
        // Curved frosted-glass specular arc left side
        if (u > 0.22 && u < 0.74 && Math.abs(nx + 0.52) < 0.14) col = white;
        if (u < 0.04) col = nx < 0 ? white : glassR[2];
        put(workCol, workOcc, x, y, col);
      }
    }
    // Mist outlet orifice + subtle glowing power dot
    put(workCol, workOcc, cx - 2, yTop, glassR[2]); put(workCol, workOcc, cx - 1, yTop, outD);
    put(workCol, workOcc, cx, yTop, outD); put(workCol, workOcc, cx + 1, yTop, outD); put(workCol, workOcc, cx + 2, yTop, glassR[2]);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) put(workCol, workOcc, cx + dx, 118 + dy, glow > 0.6 ? white : pinkR[6]);
    }

    // Fine white mist puffs rising gently from narrow top nozzle
    const puffs = 5;
    for (let p = 0; p < puffs; p++) {
      const u = ((t / N) + p / puffs) % 1.0;
      const my = yTop - 4 - u * 35;
      const mx = cx + Math.sin(u * 5.2 + ph) * (2.6 + u * 8.5);
      const rad = u < 0.25 ? 3.2 + u * 10.5 : (1.0 - u) * 8.8 + 1.8;
      if (rad < 1.5) continue;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad) {
            const v = clamp(0.92 - (dx + dy) / rad * 0.26 - u * 0.16, 0.18, 0.99);
            put(workCol, workOcc, mx + dx, my + dy, sample(mistR, v, Math.round(mx + dx), Math.round(my + dy), 0.08));
          }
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
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aromadiffuser_hi;
},
function(){
const espressomachine_hi = (() => {
  // エスプレッソマシン　12fps・48コマ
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

  const steelR = makeRamp(["#343f57", "#67799c", "#a3b6d4", "#dbe7f5", "#ffffff"], 14);
  const blkR = makeRamp(["#191c26", "#2b3042", "#47506b", "#6f7b9c"], 10);
  const grnR = makeRamp(["#0f632b", "#26bd56", "#78f59b", "#e3ffe9"], 8);
  const espD = hex("#36180f"), espL = hex("#7a3e20"), dialCream = hex("#e6be7c");
  const outD = hex("#14141f"), outM = hex("#2f3447");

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

  // Rear body tower & stainless perspective side
  rect(baseCol, baseOcc, 44, 24, 122, 122, blkR[2]);
  for (let y = 24; y <= 118; y++) for (let d = 1; d <= 14; d++) {
    put(baseCol, baseOcc, 122 + d, y - Math.round(d * 0.4), sample(steelR, d > 9 ? 0.22 : 0.46, 122 + d, y, 0.04));
  }
  // Top cup-warmer rail plate
  for (let d = 0; d <= 14; d++) for (let x = 44 + d; x <= 122 + d; x++) {
    put(baseCol, baseOcc, x, 24 - Math.round(d * 0.4), sample(steelR, d === 0 || d === 14 ? 0.92 : 0.72, x, 24, 0.04));
  }
  // Upper gleaming brushed stainless control head
  for (let y = 24; y <= 63; y++) for (let x = 36; x <= 124; x++) {
    const brush = Math.sin(x * 0.16) * 0.06;
    let v = 0.68 + brush;
    if (x > 42 && x < 50) v = 0.96;
    else if (x > 108 && x < 115) v = 0.36;
    if (y <= 27 || x <= 37) v = 0.94;
    else if (y >= 60 || x >= 123) v = 0.26;
    put(baseCol, baseOcc, x, y, sample(steelR, clamp(v, 0.08, 0.99), x, y, 0.05));
  }
  // Right steam dial knob
  for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
    const d = Math.hypot(dx, dy);
    if (d <= 7.2) put(baseCol, baseOcc, 106 + dx, 44 + dy, sample(blkR, clamp(0.60 - dx * 0.06 - dy * 0.06, 0.08, 0.95), 106 + dx, 44 + dy, 0.04));
  }
  // Recessed dark brew bay with vertical brushed steel backplate
  rect(baseCol, baseOcc, 44, 65, 118, 114, blkR[1]);
  for (let y = 65; y <= 112; y++) for (let x = 58; x <= 104; x++) {
    put(baseCol, baseOcc, x, y, sample(steelR, x < 74 ? (x > 64 && x < 69 ? 0.85 : 0.46) : 0.26, x, y, 0.05));
  }
  // Chrome grouphead + dual spouts + black portafilter handle extending left
  for (let y = 63; y <= 75; y++) for (let x = 64; x <= 95; x++) {
    put(baseCol, baseOcc, x, y, sample(steelR, y <= 66 ? 0.92 : y >= 73 ? 0.24 : 0.56 - (x - 80) * 0.015, x, y, 0.04));
  }
  rect(baseCol, baseOcc, 71, 76, 76, 82, steelR[2]);
  rect(baseCol, baseOcc, 83, 76, 88, 82, steelR[2]);
  put(baseCol, baseOcc, 72, 76, steelR[10]); put(baseCol, baseOcc, 84, 76, steelR[10]);
  for (let i = 0; i <= 42; i++) {
    const u = i / 42;
    const hx = 64 - u * 41, hy = 69 + u * 9.5;
    const r = u > 0.28 ? 5.6 : 4.0;
    for (let dy = -r; dy <= r; dy += 0.6) {
      put(baseCol, baseOcc, hx, hy + dy, sample(blkR, clamp(0.56 - dy / r * 0.42, 0.06, 0.95), Math.round(hx), Math.round(hy + dy), 0.05));
    }
  }
  for (let dy = -5; dy <= 5; dy++) put(baseCol, baseOcc, 22, 79 + dy, dy < 0 ? steelR[11] : steelR[5]);

  // Perforated slotted stainless drip tray base
  for (let d = 1; d <= 14; d++) for (let y = 114; y <= 132; y++) {
    put(baseCol, baseOcc, 124 + d, y - Math.round(d * 0.4), sample(steelR, d > 9 ? 0.22 : 0.46, 124 + d, y, 0.04));
  }
  for (let x = 35; x <= 124; x++) for (let y = 112; y <= 118; y++) {
    const slot = (y === 114 || y === 116) && ((x % 9) < 4) && x > 42 && x < 117;
    put(baseCol, baseOcc, x, y, slot ? outD : (y === 112 ? steelR[12] : steelR[9]));
  }
  for (let y = 118; y <= 134; y++) for (let x = 33; x <= 124; x++) {
    put(baseCol, baseOcc, x, y, sample(steelR, y <= 120 ? 0.90 : y >= 131 ? 0.22 : 0.56, x, y, 0.04));
  }
  rect(baseCol, baseOcc, 38, 135, 48, 138, blkR[1]);
  rect(baseCol, baseOcc, 110, 135, 120, 138, blkR[1]);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Pressure dial gauge with twitching needle
    const gcx = 80, gcy = 44;
    for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 12.2) put(workCol, workOcc, gcx + dx, gcy + dy, d > 9.4 ? steelR[2] : d > 8.4 ? blkR[1] : dialCream);
    }
    const ang = -2.1 + Math.sin(ph) * 0.25;
    for (let r = 0; r <= 7.5; r += 0.5) put(workCol, workOcc, gcx + Math.cos(ang) * r, gcy + Math.sin(ang) * r, outD);

    // Pulsing green status lamp
    const lampOn = 0.5 + 0.5 * Math.sin(ph * 2);
    for (let y = 40; y <= 49; y++) for (let x = 49; x <= 58; x++) {
      const d = Math.hypot(x - 53.5, y - 44.5);
      put(workCol, workOcc, x, y, d < 2.2 && lampOn > 0.5 ? grnR[7] : sample(grnR, clamp(0.35 + lampOn * 0.55 - d * 0.08, 0.1, 0.98), x, y, 0.04));
    }

    // Two dark espresso coffee drops falling into drip tray with splashes!
    for (const dr of [{ sx: 73, start: 0 }, { sx: 85, start: 22 }]) {
      const local = (t - dr.start + N) % N;
      if (local < 20) {
        const u = local / 20;
        if (u < 0.8) {
          const p = u / 0.8, dy = 85 + p * p * 27;
          for (let j = -3; j <= 3; j++) for (let i = -2; i <= 2; i++) {
            if ((i * i) / 4 + (j * j) / 9 <= 1.0) put(workCol, workOcc, dr.sx + i, dy + j, j > 0 ? espL : espD);
          }
        } else {
          for (const [ox, oy, c] of [[-5, 111, espD], [5, 111, espD], [0, 108, espL], [-3, 109, espL], [3, 109, espL]]) {
            put(workCol, workOcc, dr.sx + ox, oy, c); put(workCol, workOcc, dr.sx + ox + 1, oy, c);
          }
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
          data[i] = y > 95 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return espressomachine_hi;
},
function(){
const hotplate_hi = (() => {
  // ホットプレート　12fps・48コマ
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

  const redR = makeRamp(["#520b1a", "#991529", "#db2638", "#f7635e", "#ffaba3"], 14);
  const ironR = makeRamp(["#1a1d2b", "#2e3242", "#4e556e", "#7d85a1"], 10);
  const glassR = makeRamp(["#4f7aa3", "#88c0e6", "#cdeaff", "#ffffff"], 10);
  const steamR = makeRamp(["#a6bdd6", "#d9e6f5", "#ffffff"], 8);
  const silverR = makeRamp(["#6b7e9c", "#b0c4de", "#edf4fc"], 6);
  const outD = hex("#1b1116"), outM = hex("#3d2228"), white = hex("#ffffff");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }
  function roundRect(x0, y0, x1, y1, r, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = Math.max(x0 + r, Math.min(x1 - r, x));
        const cy = Math.max(y0 + r, Math.min(y1 - r, y));
        if (Math.hypot(x - cx, y - cy) <= r) put(x, y, fn(x, y));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const lift = Math.max(0, Math.sin(ph - 0.35)) * 18.0;

    workCol.fill(0);
    workOcc.fill(0);

    // Side matte-black carry handles + feet
    roundRect(14, 94, 28, 106, 3.5, (x, y) => sample(ironR, y < 100 ? 0.65 : 0.22, x, y, 0.04));
    roundRect(132, 94, 146, 106, 3.5, (x, y) => sample(ironR, y < 100 ? 0.56 : 0.20, x, y, 0.04));
    roundRect(32, 121, 44, 127, 1.5, () => ironR[1]);
    roundRect(116, 121, 128, 127, 1.5, () => ironR[1]);

    // Lower glossy cherry-red hotplate skirt
    roundRect(24, 90, 136, 122, 9.0, (x, y) => {
      const v = clamp(0.68 - (y - 90) * 0.018 - (x - 45) * 0.0028, 0.08, 0.96);
      return sample(redR, v, x, y, 0.05);
    });
    // Temp slider & glowing power dot
    roundRect(96, 106, 118, 113, 2.0, () => ironR[1]);
    roundRect(104, 107, 109, 112, 1.0, (x, y) => y < 109 ? white : silverR[2]);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) put(88 + dx, 110 + dy, redR[12]);

    // Flat black cast-iron griddle cooking plate
    roundRect(29, 80, 131, 94, 5.5, (x, y) => {
      if (x <= 32 || x >= 128 || y === 80) return ironR[7];
      return sample(ironR, clamp(0.45 - (y - 80) * 0.03, 0.08, 0.65), x, y, 0.05);
    });
    for (let y = 83; y <= 88; y++) for (let x = 36; x <= 124; x++) put(x, y, y === 83 ? ironR[1] : ironR[3]);

    // Single curling ribbon of white steam escaping gap when lid lifts
    if (lift > 2.5) {
      const amt = Math.min(1, lift / 13.0);
      for (let i = 0; i < 40; i++) {
        const u = i / 39;
        if (u > amt * 1.15) continue;
        const wy = 80 - lift * 0.45 - u * 38;
        const wx = 70 + Math.sin(u * 6.0 - ph * 3.0) * (4.2 + u * 7.5);
        const rad = u < 0.35 ? 3.5 : 4.8 - u * 1.4;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy <= rad * rad) put(wx + dx, wy + dy, sample(steamR, clamp(0.88 - (dx + dy) / rad * 0.3, 0.15, 0.99), Math.round(wx + dx), Math.round(wy + dy), 0.06));
        }
      }
    }

    // Hinged red dome lid with brushed-silver framed clear glass viewing pane & arched black handle
    const ly = -lift;
    roundRect(26, 54 + ly, 134, 86 + ly, 9.0, (x, y) => {
      const ry = y - ly;
      const v = clamp(0.76 - (ry - 54) * 0.018 - (x - 50) * 0.0032, 0.08, 0.98);
      return sample(redR, v, x, y, 0.05);
    });
    roundRect(45, 59 + ly, 115, 74 + ly, 4.5, (x, y) => {
      const ry = y - ly;
      if (x <= 47 || x >= 113 || ry <= 61 || ry >= 72) return sample(silverR, y < 66 + ly ? 0.85 : 0.35, x, y, 0.04);
      const diag = (x - 68) * 0.8 + (ry - 66) * 1.4;
      if (Math.abs(diag) < 4.8) return white;
      if (Math.abs(diag - 16) < 2.6) return glassR[7];
      return sample(glassR, clamp(0.55 - (ry - 61) * 0.03, 0.12, 0.85), x, y, 0.05);
    });
    for (let x = 64; x <= 96; x++) {
      const arch = Math.sin(((x - 64) / 32) * Math.PI) * 8.5;
      const hy = 52 + ly - arch;
      for (let w = -2.5; w <= 2.5; w += 0.8) put(x, hy + w, sample(ironR, clamp(0.65 - w * 0.18, 0.12, 0.95), x, Math.round(hy + w), 0.04));
    }
    roundRect(63, 49 + ly, 69, 57 + ly, 1.5, () => ironR[1]);
    roundRect(91, 49 + ly, 97, 57 + ly, 1.5, () => ironR[1]);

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
return hotplate_hi;
},
function(){
const electrictoothbrush_hi = (() => {
  // 電動歯ブラシ　12fps・48コマ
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

  const whtR = makeRamp(["#8a9eb8", "#c2d2e6", "#ebf2fa", "#ffffff"], 12);
  const bluR = makeRamp(["#0f5094", "#248ee0", "#5cc2fa", "#b3e8ff"], 12);
  const stlR = makeRamp(["#586a87", "#9cb2cf", "#e3edf7"], 8);
  const ledCyan = hex("#8ff2ff"), white = hex("#ffffff"), outD = hex("#182036"), outM = hex("#324263");

  const cx = 80;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }

  // Round charging dock base + upright handle body baked
  for (let y = 121; y <= 143; y++) for (let x = 48; x <= 112; x++) {
    const nx = (x - cx) / 30, ny = (y - 134) / 9;
    if (Math.abs(nx) <= 1.0 && (y < 133 || nx * nx + ny * ny <= 1.0)) {
      const col = y <= 126 ? sample(bluR, clamp(0.66 - nx * 0.32, 0.12, 0.96), x, y, 0.04)
                            : sample(whtR, clamp(0.64 - nx * 0.32 - (y >= 139 ? 0.2 : 0), 0.10, 0.96), x, y, 0.05);
      put(baseCol, baseOcc, x, y, col);
    }
  }
  // Rounded white & sky-blue toothbrush handle
  for (let y = 60; y <= 127; y++) {
    const u = (y - 60) / 67;
    const hw = u < 0.14 ? 9.5 + u * 42 : 15.2;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      let col = sample(whtR, clamp(0.66 - nx * 0.38 - (u > 0.94 ? 0.18 : 0), 0.10, 0.99), x, y, 0.05);
      if (nx > -0.72 && nx < -0.50 && u > 0.15 && u < 0.85) col = white;
      if (u > 0.24 && u < 0.82 && Math.abs(nx) < 0.48) {
        let bv = 0.62 - nx * 0.36;
        if (u > 0.56 && (y % 6 === 0)) bv -= 0.24;
        col = sample(bluR, clamp(bv, 0.08, 0.96), x, y, 0.05);
      }
      if (u > 0.06 && u <= 0.12) col = sample(bluR, clamp(0.64 - nx * 0.36, 0.12, 0.96), x, y, 0.04);
      if (Math.hypot(nx * 2.2, (y - 84) * 0.22) < 1.0) col = whtR[9];
      put(baseCol, baseOcc, x, y, col);
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const buzzing = t < 28;
    const buzzX = buzzing ? Math.sin(t * 2.4) * 4.4 : 0;
    const buzzTilt = buzzing ? Math.sin(t * 2.4) * 1.4 : 0;
    const ledOn = t < 34 ? (Math.sin(ph * 2) > -0.6 ? 1 : 0.4) : 0.2;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Glowing blue LED indicator dot near lower front
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.8) put(workCol, workOcc, cx + dx, 111 + dy, ledOn > 0.6 ? (d < 2.4 ? white : ledCyan) : bluR[1]);
    }

    // Slender neck stem
    for (let y = 36; y <= 62; y++) {
      const u = (62 - y) / 26;
      const hw = 6.2 - u * 1.6;
      const sx = cx + buzzTilt * u;
      for (let x = Math.round(sx - hw); x <= Math.round(sx + hw); x++) {
        const ramp = y < 44 ? stlR : whtR;
        put(workCol, workOcc, x, y, sample(ramp, clamp(0.68 - (x - sx) / hw * 0.36, 0.14, 0.98), x, y, 0.04));
      }
    }

    // Oscillating round brush head with crisp tuft pattern & blue inner ring
    const hcx = cx + buzzX, hcy = 29;
    for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 12.0) {
        let col;
        if (d > 8.6) col = sample(whtR, clamp(0.72 - (dx + dy) * 0.032, 0.16, 0.98), Math.round(hcx + dx), hcy + dy, 0.04);
        else if (d < 5.0) col = sample(bluR, clamp(0.72 - (dx + dy) * 0.045, 0.18, 0.96), Math.round(hcx + dx), hcy + dy, 0.04);
        else col = (Math.round(Math.atan2(dy, dx) * 3.2) & 1) ? white : whtR[2];
        put(workCol, workOcc, hcx + dx, hcy + dy, col);
      }
    }

    // Vibration motion-tick arcs while buzzing
    if (buzzing) {
      const side = buzzX >= 0 ? 1 : -1;
      for (const [ox, oy, c] of [[17, -6, bluR[8]], [19, 0, ledCyan], [17, 6, bluR[8]], [-17, -4, bluR[8]], [-17, 4, bluR[8]]]) {
        put(workCol, workOcc, hcx + side * ox, hcy + oy, c);
        put(workCol, workOcc, hcx + side * ox, hcy + oy + 1, c);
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
return electrictoothbrush_hi;
},
function(){
const electrickettle_hi = (() => {
  // 電気ケトル　12fps・48コマ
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

  const whtR = makeRamp(["#8a9eb8", "#c2d1e3", "#eaf1fa", "#ffffff"], 12);
  const blkR = makeRamp(["#1a1d29", "#2f3447", "#525a75", "#838cad"], 10);
  const redR = makeRamp(["#87141f", "#f03639", "#ffc4ba"], 8);
  const steamR = makeRamp(["#a6bdd6", "#dce8f5", "#ffffff"], 8);
  const white = hex("#ffffff"), outD = hex("#181824"), outM = hex("#363d52");

  const cx = 82;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }

  // Matte-black power dock base
  for (let y = 121; y <= 140; y++) for (let x = 38; x <= 126; x++) {
    const nx = (x - cx) / 42.5, ny = (y - 131) / 9.0;
    if (Math.abs(nx) <= 1.0 && (y < 130 || nx * nx + ny * ny <= 1.0)) {
      put(baseCol, baseOcc, x, y, sample(blkR, clamp(0.56 - nx * 0.30 - (y >= 136 ? 0.24 : 0), 0.08, 0.92), x, y, 0.05));
    }
  }
  // Curved white gooseneck spout on LEFT
  for (let i = 0; i <= 84; i++) {
    const u = i / 84;
    const sx = 54 - Math.sin(u * Math.PI * 0.58) * 34 - u * 3;
    const sy = 114 - Math.pow(u, 1.4) * 54;
    const rad = 6.5 - u * 3.0;
    for (let dy = -rad; dy <= rad; dy += 0.6) for (let dx = -rad; dx <= rad; dx += 0.6) {
      if (dx * dx + dy * dy <= rad * rad) put(baseCol, baseOcc, sx + dx, sy + dy, sample(whtR, clamp(0.68 - (dx + dy) / rad * 0.34, 0.14, 0.99), Math.round(sx + dx), Math.round(sy + dy), 0.04));
    }
  }
  // Curved matte-black ergonomic handle on RIGHT
  for (let i = 0; i <= 76; i++) {
    const u = i / 76;
    const hx = 107 + Math.sin(u * Math.PI) * 28.5;
    const hy = 64 + u * 54;
    for (let dy = -5.2; dy <= 5.2; dy += 0.6) for (let dx = -5.2; dx <= 5.2; dx += 0.6) {
      if (dx * dx + dy * dy <= 25) put(baseCol, baseOcc, hx + dx, hy + dy, sample(blkR, clamp(0.56 - dx * 0.09 - dy * 0.05, 0.08, 0.92), Math.round(hx + dx), Math.round(hy + dy), 0.04));
    }
  }
  for (let y = 66; y <= 70; y++) for (let x = 104; x <= 121; x++) put(baseCol, baseOcc, x, y, y < 68 ? blkR[5] : blkR[2]);
  for (let y = 113; y <= 117; y++) for (let x = 104; x <= 119; x++) put(baseCol, baseOcc, x, y, y < 115 ? blkR[5] : blkR[2]);

  // Plump rounded white kettle body
  for (let y = 57; y <= 124; y++) {
    const u = (y - 57) / 67;
    const hw = 24.5 + Math.pow(u, 0.72) * 13.5 - (u > 0.88 ? (u - 0.88) * 14 : 0);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1.0) continue;
      let v = clamp(0.68 - nx * 0.36 - (u > 0.90 ? 0.22 : 0), 0.10, 0.96);
      if (nx > -0.62 && nx < -0.38 && u > 0.14 && u < 0.78) v = 1.0;
      if (y === 64 || y === 65) v = 0.22;
      put(baseCol, baseOcc, x, y, sample(whtR, v, x, y, 0.05));
    }
  }
  // Domed white lid + black finial knob
  for (let x = 59; x <= 105; x++) {
    const nx = (x - cx) / 23.0;
    if (Math.abs(nx) <= 1.0) {
      const ly = 57 - Math.round(Math.sqrt(1 - nx * nx) * 7.2);
      for (let y = ly; y <= 63; y++) put(baseCol, baseOcc, x, y, sample(whtR, clamp(0.72 - nx * 0.28, 0.18, 0.99), x, y, 0.04));
    }
  }
  for (let dy = -5; dy <= 3; dy++) for (let dx = -6; dx <= 6; dx++) {
    if ((dx * dx) / 34 + (dy * dy) / 22 <= 1.0) put(baseCol, baseOcc, cx + dx, 46 + dy, sample(blkR, clamp(0.56 - dx * 0.08 - dy * 0.08, 0.08, 0.94), cx + dx, 46 + dy, 0.04));
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const lampOn = 0.55 + 0.45 * Math.sin(ph * 2);

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Glowing red power switch tab on right of base
    for (let y = 128; y <= 135; y++) for (let x = 97; x <= 109; x++) {
      put(workCol, workOcc, x, y, lampOn > 0.5 ? (Math.hypot(x - 103, y - 131) < 2.6 ? redR[7] : redR[4]) : redR[1]);
    }

    // Two sequential white steam puffs rising softly from gooseneck spout
    for (const start of [40, 16]) {
      const local = (t - start + N) % N;
      if (local < 22) {
        const u = local / 22;
        const sx = 24 + Math.sin(u * 4.5) * 5.0 - u * 2.0;
        const sy = 45 - u * 28;
        const rad = u < 0.35 ? 3.4 + u * 9.5 : (1.0 - u) * 8.4 + 2.0;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy <= rad * rad) put(workCol, workOcc, sx + dx, sy + dy, sample(steamR, clamp(0.92 - (dx + dy) / rad * 0.32, 0.16, 0.99), Math.round(sx + dx), Math.round(sy + dy), 0.06));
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
          data[i] = y > 95 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electrickettle_hi;
},
function(){
const starprojector_hi = (() => {
  // プラネタリウムライト　12fps・48コマ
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

  const domeR = makeRamp(["#1a1e2e", "#2d334c", "#4c5578", "#7d88ad"], 12);
  const silver = hex("#9aaac7"), cyanD = hex("#3eb8f6"), cyanL = hex("#a4eaff"), yelD = hex("#f5c642"), yelL = hex("#fff2a4"), white = hex("#ffffff");
  const outD = hex("#10101e"), outM = hex("#262b42");

  const domeStars = [
    [0.0, 0.25, cyanL], [0.8, 0.45, yelL], [1.6, 0.30, cyanL], [2.4, 0.55, yelL],
    [3.1, 0.22, white], [3.9, 0.48, cyanL], [4.7, 0.34, yelL], [5.5, 0.58, cyanL],
    [0.4, 0.72, yelL], [1.2, 0.78, cyanL], [2.1, 0.74, white], [2.9, 0.80, cyanL],
    [3.6, 0.70, yelL], [4.4, 0.76, cyanL], [5.2, 0.72, yelL], [5.9, 0.78, white],
    [1.0, 0.14, white], [2.7, 0.15, cyanL], [4.3, 0.16, yelL], [5.6, 0.18, cyanL],
  ];
  const motes = [
    { x0: 49, y0: 56, dx: -19, dy: -36, col: cyanL, dim: cyanD, off: 0 },
    { x0: 66, y0: 44, dx: -12, dy: -29, col: yelL,  dim: yelD,  off: 12 },
    { x0: 85, y0: 42, dx:   7, dy: -29, col: cyanL, dim: cyanD, off: 24 },
    { x0: 105, y0: 49, dx: 19, dy: -34, col: yelL,  dim: yelD,  off: 36 },
    { x0: 57, y0: 49, dx: -25, dy: -25, col: yelL,  dim: yelD,  off: 18 },
    { x0: 97, y0: 56, dx:  23, dy: -28, col: cyanL, dim: cyanD, off: 30 },
    { x0: 78, y0: 42, dx:  -2, dy: -32, col: white, dim: cyanL, off: 6 },
    { x0: 92, y0: 44, dx:  12, dy: -32, col: yelL,  dim: yelD,  off: 42 },
  ];

  const cx = 80, dyBase = 109, R = 42;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }

  // Round base collar + buttons
  for (let y = 107; y <= 138; y++) {
    const u = (y - 107) / 31;
    const hw = 44 + u * 6.0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      if (y > 128 && nx * nx + Math.pow((y - 129) / 9.5, 2) > 1.0) continue;
      let v = 0.50 - nx * 0.28 - (y >= 134 ? 0.24 : 0);
      let col = sample(domeR, clamp(v, 0.06, 0.92), x, y, 0.05);
      if (y <= 111) col = nx < -0.1 ? silver : domeR[9];
      put(baseCol, baseOcc, x, y, col);
    }
  }
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -5; dx <= 5; dx++) put(baseCol, baseOcc, cx - 12 + dx, 123 + dy, Math.abs(dx) <= 1 ? cyanL : silver);
    for (let dx = -3; dx <= 3; dx++) put(baseCol, baseOcc, cx + 12 + dx, 123 + dy, dx === 0 ? yelL : silver);
  }
  // Matte charcoal dome hemisphere
  for (let y = dyBase - R; y <= dyBase; y++) {
    for (let x = cx - R; x <= cx + R; x++) {
      const dx = x - cx, dy = y - dyBase;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const nx = dx / R, ny = dy / R;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      put(baseCol, baseOcc, x, y, sample(domeR, clamp(0.18 + (-nx * 0.45 - ny * 0.48 + nz * 0.58) * 0.72, 0.04, 0.92), x, y, 0.06));
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Rotating glowing star-pinhole grid wrapped on dome hemisphere
    for (const [lon0, lat, col] of domeStars) {
      const lon = lon0 + ph;
      const sz = Math.cos(lon);
      if (sz <= 0.12) continue;
      const radXY = Math.sin(lat * Math.PI * 0.52) * (R - 3.5);
      const px = Math.round(cx + Math.sin(lon) * radXY);
      const py = Math.round(dyBase - Math.cos(lat * Math.PI * 0.52) * (R - 3.5));
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= (sz > 0.72 ? 1 : 0)) put(workCol, workOcc, px + dx, py + dy, dx === 0 && dy === 0 ? white : col);
      }
      if (sz > 0.72) {
        put(workCol, workOcc, px - 2, py, col); put(workCol, workOcc, px + 2, py, col);
        put(workCol, workOcc, px, py - 2, white); put(workCol, workOcc, px, py + 2, col);
      }
    }

    // Floating cyan & yellow projected starlight motes
    for (const m of motes) {
      const u = ((t + m.off) % N) / N;
      const px = Math.round(m.x0 + m.dx * u);
      const py = Math.round(m.y0 + m.dy * u);
      const c = u < 0.65 ? m.col : m.dim;
      put(workCol, workOcc, px, py, white);
      if (u > 0.14 && u < 0.72) {
        for (let k = 1; k <= 3; k++) {
          const kc = k === 1 ? m.col : m.dim;
          put(workCol, workOcc, px - k, py, kc); put(workCol, workOcc, px + k, py, kc);
          put(workCol, workOcc, px, py - k, kc); put(workCol, workOcc, px, py + k, kc);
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
          data[i] = y > 96 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starprojector_hi;
},
function(){
const wafflemaker_hi = (() => {
  // ワッフルメーカー　12fps・48コマ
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

  const redR = makeRamp(["#520b1a", "#99162a", "#db2638", "#f7635f", "#ffaba3"], 14);
  const ironR = makeRamp(["#1a1b26", "#2e3242", "#515870", "#828ba8"], 10);
  const steamR = makeRamp(["#a6bdd6", "#dce8f5", "#ffffff"], 8);
  const grnLamp = hex("#74f086"), outD = hex("#1b1116"), outM = hex("#402128");

  const cx = 80, baseY = 114, rx = 49, ry = 19.5;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }

  // Feet, lower red housing, handle bar & recessed crisscross waffle grid
  for (const fx of [43, 117]) for (let y = 136; y <= 141; y++) for (let x = fx - 5; x <= fx + 5; x++) put(baseCol, baseOcc, x, y, ironR[1]);
  for (let y = 110; y <= 138; y++) for (let x = 29; x <= 131; x++) {
    const nx = (x - cx) / rx, ny = (y - (baseY + 11)) / ry;
    if (Math.abs(nx) <= 1.0 && (y < 118 || nx * nx + ny * ny <= 1.0)) {
      put(baseCol, baseOcc, x, y, sample(redR, clamp(0.62 - nx * 0.28 - (y > 129 ? 0.28 : 0), 0.08, 0.94), x, y, 0.05));
    }
  }
  for (let y = 128; y <= 134; y++) for (let x = 60; x <= 100; x++) put(baseCol, baseOcc, x, y, sample(ironR, y < 130 ? 0.72 : 0.22, x, y, 0.04));
  for (let y = 94; y <= 134; y++) for (let x = 29; x <= 131; x++) {
    const nx = (x - cx) / rx, ny = (y - baseY) / ry;
    const d2 = nx * nx + ny * ny;
    if (d2 > 1.0) continue;
    if (d2 > 0.78) {
      put(baseCol, baseOcc, x, y, sample(redR, ny < 0 ? 0.80 : 0.28, x, y, 0.04));
    } else {
      const gx = Math.abs(Math.round((x - cx) * 0.9)) % 9 < 2;
      const gy = Math.abs(Math.round((y - baseY) * 1.45)) % 9 < 2;
      put(baseCol, baseOcc, x, y, (gx || gy) ? (ny < 0.2 ? ironR[8] : ironR[5]) : ironR[1]);
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const raw = Math.sin(ph + 0.55);
    const open = clamp((raw + 0.35) * 1.1, 0, 1);

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Rising white steam puffs when lid is open
    if (open > 0.25) {
      for (const off of [6, 24]) {
        const u = ((t + off) % 36) / 36;
        const sx = cx + Math.sin(u * 5.0 + off) * 12.0 + (off === 24 ? 7 : -9);
        const sy = 90 - u * 44;
        const rad = 3.8 + Math.sin(u * Math.PI) * 4.4;
        if (sy > 12) {
          for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            if (dx * dx + dy * dy <= rad * rad) put(workCol, workOcc, sx + dx, sy + dy, sample(steamR, clamp(0.92 - (dx + dy) / rad * 0.3, 0.16, 0.99), Math.round(sx + dx), Math.round(sy + dy), 0.06));
          }
        }
      }
    }

    // Hinged upper red round lid flipping upward to expose crisscross grid!
    const hingeY = 98, lidAng = open * 1.28;
    const innerRy = Math.max(0.1, Math.sin(lidAng) * 32.0);
    if (open > 0.18) {
      const lidCy = hingeY - innerRy * 0.92;
      for (let y = Math.floor(lidCy - innerRy - 9); y <= Math.ceil(hingeY); y++) for (let x = 29; x <= 131; x++) {
        const nx = (x - cx) / rx, ny = (y - (lidCy - 4.5)) / Math.max(4, innerRy + 2.5);
        if (nx * nx + ny * ny <= 1.02) put(workCol, workOcc, x, y, sample(redR, clamp(0.62 - nx * 0.30, 0.10, 0.94), x, y, 0.05));
      }
      for (let y = Math.floor(lidCy - innerRy); y <= Math.ceil(lidCy + innerRy); y++) for (let x = 36; x <= 124; x++) {
        const nx = (x - cx) / (rx - 6.8), ny = (y - lidCy) / Math.max(3, innerRy);
        if (nx * nx + ny * ny > 1.0) continue;
        const gx = Math.abs(Math.round((x - cx) * 0.9)) % 9 < 2;
        const gy = Math.abs(Math.round((y - lidCy) * 1.2)) % 9 < 2;
        put(workCol, workOcc, x, y, (gx || gy) ? (ny < 0 ? ironR[8] : ironR[5]) : ironR[1]);
      }
      for (let y = Math.round(lidCy - innerRy - 8); y <= Math.round(lidCy - innerRy - 4); y++) {
        for (let x = 67; x <= 93; x++) put(workCol, workOcc, x, y, y < lidCy - innerRy - 6 ? ironR[7] : ironR[2]);
      }
    } else {
      const closedCy = baseY - 9.5 + (1 - open / 0.18) * 2.5;
      for (let y = Math.floor(closedCy - ry - 7); y <= Math.ceil(baseY + ry * 0.4); y++) for (let x = 29; x <= 131; x++) {
        const nx = (x - cx) / rx, ny = (y - closedCy) / (ry + 3.0);
        const d2 = nx * nx + ny * ny;
        if (d2 <= 1.0) put(workCol, workOcc, x, y, sample(redR, clamp(0.70 - nx * 0.30 - ny * 0.28, 0.08, 0.98), x, y, 0.05));
      }
      for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) put(workCol, workOcc, cx + dx, closedCy - 2 + dy, grnLamp);
      for (let y = Math.round(baseY + 7); y <= Math.round(baseY + 11); y++) for (let x = 60; x <= 100; x++) put(workCol, workOcc, x, y, y < baseY + 9 ? ironR[7] : ironR[2]);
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
return wafflemaker_hi;
},
function(){
const garmentsteamer_hi = (() => {
  // 衣類スチーマー　12fps・48コマ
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

  const whtR = makeRamp(["#8a9eb8", "#c2d2e6", "#ebf2fa", "#ffffff"], 12);
  const wtrR = makeRamp(["#15579c", "#329ce8", "#7bd3ff", "#c7eeff"], 12);
  const stlR = makeRamp(["#495873", "#8ea3c2", "#dbe6f2", "#ffffff"], 10);
  const steamR = makeRamp(["#b0c4db", "#dce8f5", "#ffffff"], 8);
  const redDot = hex("#f75656"), outD = hex("#182036"), outM = hex("#364566"), white = hex("#ffffff");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function put(cb, ob, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    cb[iy * S + ix] = col;
    ob[iy * S + ix] = 1;
  }

  // Ergonomic rear white handle + base foot
  for (let i = 0; i <= 74; i++) {
    const u = i / 74;
    const hx = 101 + Math.sin(u * Math.PI * 0.72) * 20.5 + u * 6.0;
    const hy = 58 + u * 73;
    const hw = 10.5 - u * 1.0;
    for (let dx = -hw; dx <= hw; dx += 0.6) put(baseCol, baseOcc, hx + dx, hy, sample(whtR, clamp(0.66 - dx / hw * 0.36, 0.12, 0.96), Math.round(hx + dx), Math.round(hy), 0.04));
  }
  for (let y = 123; y <= 135; y++) for (let x = 82; x <= 135; x++) put(baseCol, baseOcc, x, y, sample(whtR, y < 127 ? 0.92 : y >= 133 || x > 126 ? 0.24 : 0.62, x, y, 0.04));

  // Upper white nozzle head
  for (let y = 37; y <= 73; y++) {
    const u = (y - 37) / 36;
    const xL = 68, xR = 123 - Math.pow(Math.max(0, u - 0.6), 2) * 44;
    for (let x = xL; x <= Math.round(xR); x++) {
      const vx = (x - xL) / (xR - xL);
      let v = clamp(0.76 - u * 0.34 - vx * 0.16, 0.12, 0.98);
      if (y <= 41 && vx > 0.1 && vx < 0.6) v = 1.0;
      put(baseCol, baseOcc, x, y, sample(whtR, v, x, y, 0.05));
    }
  }
  // Silver slotted steam nozzle faceplate
  for (let y = 30; y <= 75; y++) {
    const u = (y - 30) / 45;
    const cx0 = 63 + Math.abs(u - 0.5) * 3.5;
    for (let x = cx0; x <= cx0 + 7; x++) {
      const slot = (y === 40 || y === 49 || y === 58 || y === 67) && x <= cx0 + 3.5;
      put(baseCol, baseOcc, x, y, slot ? stlR[0] : (x < cx0 + 2 ? white : stlR[6]));
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const ts = (t + 14) % N;
    const press = ts < 26 ? Math.min(1, Math.sin((ts / 26) * Math.PI) * 1.4) : 0;
    const puffAmt = ts >= 2 && ts < 42 ? (ts - 2) / 40 : -1;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Pressable trigger button on handle front
    const bx = Math.round(101 + press * 4.5);
    for (let y = 75; y <= 88; y++) {
      put(workCol, workOcc, bx - 2, y, press > 0.4 ? redDot : wtrR[5]);
      put(workCol, workOcc, bx - 1, y, press > 0.4 ? redDot : wtrR[5]);
      put(workCol, workOcc, bx, y, wtrR[1]);
    }
    // Red power LED dot on steamer back
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) put(workCol, workOcc, 111 + dx, 44 + dy, puffAmt >= 0 ? redDot : wtrR[0]);

    // Clear translucent blue cylindrical water tank with sloshing waterline
    const tcx = 102, ty0 = 94, ty1 = 125, thw = 21.5;
    const slosh = Math.sin(ph * 2) * 0.08;
    for (let y = ty0; y <= ty1; y++) {
      const v = (y - ty0) / (ty1 - ty0);
      const hw = thw * (0.86 + Math.sin(v * Math.PI) * 0.14);
      for (let x = Math.round(tcx - hw); x <= Math.round(tcx + hw); x++) {
        const nx = (x - tcx) / hw;
        const wl = 0.28 + slosh * nx;
        let wv = v < wl ? 0.90 : clamp(0.56 - nx * 0.30 - (v > 0.80 ? 0.24 : 0), 0.10, 0.82);
        if (Math.abs(v - wl) < 0.06) wv = 0.78;
        if (nx > -0.68 && nx < -0.45 && v > 0.10 && v < 0.88) wv = 1.0;
        put(workCol, workOcc, x, y, wv === 1.0 ? white : sample(wtrR, wv, x, y, 0.05));
      }
    }

    // Lush billowing white steam puffs blasting left from faceplate nozzle!
    if (puffAmt >= 0) {
      for (let k = 0; k < 4; k++) {
        const u = clamp(puffAmt * 1.35 - k * 0.16, 0, 1);
        if (u <= 0 || u >= 1) continue;
        const px = 56 - u * 42;
        const py = 52 + Math.sin(u * 5.0 + k * 1.9) * (6 + u * 13) - u * 5;
        const rad = u < 0.35 ? 4.2 + u * 20 : (1.0 - u) * 12.2 + 2.4;
        if (rad < 2) continue;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy <= rad * rad) put(workCol, workOcc, px + dx, py + dy, sample(steamR, clamp(0.92 - (dx + dy) / rad * 0.3 - u * 0.25, 0.15, 0.99), Math.round(px + dx), Math.round(py + dy), 0.07));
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
          data[i] = y > 95 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garmentsteamer_hi;
},
function(){
const curlingiron_hi = (() => {
  // ヘアアイロン　12fps・48コマ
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

  const pinkR = makeRamp(["#6e1c3f", "#b8396e", "#eb75a6", "#ffbcd9", "#ffe8f2"], 14);
  const cerR = makeRamp(["#1c1b29", "#36334a", "#605a7a"], 8);
  const stlR = makeRamp(["#566782", "#a8bbd6", "#eef4fc"], 8);
  const redR = makeRamp(["#8c141f", "#fc3a3e", "#ffcec0"], 8);
  const outD = hex("#24121e"), outM = hex("#4d253d"), white = hex("#ffffff");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);
  function put(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    workCol[iy * S + ix] = col;
    workOcc[iy * S + ix] = 1;
  }

  function drawArm(px, py, angle, len, isUpper) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.6) {
      const u = i / len;
      const wid = u > 0.9 ? 10.5 * Math.sqrt(Math.max(0.1, (1 - u) / 0.1)) : 10.0 - u * 1.0;
      for (let s = -wid; s <= wid; s += 0.6) {
        const x = px + ca * i + nx * s, y = py + sa * i + ny * s;
        const inner = isUpper ? (s > wid - 4.8) : (s < -wid + 4.8);
        if (inner && u > 0.34 && u < 0.90) {
          put(x, y, sample(cerR, Math.abs(u - 0.62) < 0.08 ? 0.90 : 0.32, Math.round(x), Math.round(y), 0.04));
        } else {
          const sn = s / wid;
          let v = isUpper ? 0.56 - sn * 0.34 : 0.48 - sn * 0.30;
          if (u > 0.14 && u < 0.80 && Math.abs(sn + 0.48) < 0.18) v += 0.28;
          put(x, y, sample(pinkR, clamp(v, 0.06, 0.98), Math.round(x), Math.round(y), 0.05));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const cmp = Math.pow(Math.max(0, Math.sin(ph)), 2.2);
    const spread = (1.0 - cmp) * 0.28 + 0.055;
    const baseAng = -2.35;
    const pivotX = 124, pivotY = 122, armLen = 126;

    workCol.fill(0);
    workOcc.fill(0);

    drawArm(pivotX, pivotY, baseAng - spread, armLen, false);
    drawArm(pivotX, pivotY, baseAng + spread, armLen, true);

    // Metallic hinge collar & pivot rivet
    for (let dy = -11; dy <= 11; dy++) for (let dx = -11; dx <= 11; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 10.6) {
        const col = d < 4.5 ? sample(stlR, clamp(0.75 - (dx + dy) * 0.08, 0.15, 0.99), pivotX + dx, pivotY + dy, 0.04)
                            : sample(pinkR, clamp(0.56 - (dx + dy) * 0.04, 0.08, 0.94), pivotX + dx, pivotY + dy, 0.04);
        put(pivotX + dx, pivotY + dy, col);
      }
    }

    // Glowing red power lamp on upper handle grip
    const uAng = baseAng + spread;
    const lx = pivotX + Math.cos(uAng) * 33 - Math.sin(uAng) * 1.2;
    const ly = pivotY + Math.sin(uAng) * 33 + Math.cos(uAng) * 1.2;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.0) put(lx + dx, ly + dy, cmp > 0.35 ? (d < 1.8 ? white : redR[4]) : redR[1]);
    }

    // Crisp snap sparkles at clamping peak
    if (cmp > 0.78) {
      const tx = Math.round(pivotX + Math.cos(baseAng) * (armLen + 5));
      const ty = Math.round(pivotY + Math.sin(baseAng) * (armLen + 5));
      for (const [ox, oy, c] of [[-5, -5, redR[7]], [2, -7, redR[4]], [-7, 2, redR[4]]]) {
        put(tx + ox, ty + oy, c); put(tx + ox + 1, ty + oy, c); put(tx + ox, ty + oy + 1, c);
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
return curlingiron_hi;
},
function(){
const smartspeaker_hi = (() => {
  // スマートスピーカー　12fps・48コマ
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

  const clothR = makeRamp(["#383d52", "#59627d", "#8490ad", "#b4bfd6", "#dde3f0"], 14);
  const capR = makeRamp(["#1a1d2b", "#2d3347", "#4c5470"], 8);
  const ledR = makeRamp(["#0f4d9c", "#269ef5", "#78d9ff", "#e8fbff"], 12);
  const outD = hex("#161824"), outM = hex("#2e3347");

  const cx = 80, rx = 50, ry = 20.5, topY = 43, botY = 117;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const ledMask = new Uint8Array(S * S);
  const rimBounce = new Uint8Array(S * S);
  const angLUT = new Float32Array(S * S);

  // Cylindrical woven heather-gray fabric body
  for (let y = topY; y <= Math.floor(botY + ry); y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx;
      if (Math.abs(nx) > 1.0) continue;
      const curve = Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
      if (y > botY + curve || y < topY + curve * 0.15) continue;
      const i = y * S + x;
      const weave = (((x + y) & 1) === 0 && (x % 2 === 0)) ? -0.06 : 0.03;
      let v = 0.52 - nx * 0.36 + weave;
      if (nx > -0.74 && nx < -0.52) v += 0.18;
      if (y >= botY + curve - 5.0) baseCol[i] = capR[1];
      else baseCol[i] = sample(clothR, clamp(v, 0.06, 0.96), x, y, 0.05);
      baseOcc[i] = 1;
      if (y <= topY + curve + 6.0) rimBounce[i] = 1;
    }
  }
  // Top matte charcoal disc & precomputed LED ring mask
  for (let y = Math.floor(topY - ry - 1); y <= Math.ceil(topY + ry + 1); y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - topY) / ry;
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0) continue;
      const r = Math.sqrt(d2);
      const i = y * S + x;
      baseOcc[i] = 1;
      if (r >= 0.72 && r <= 0.96) {
        ledMask[i] = 1;
        angLUT[i] = Math.atan2(ny, nx);
      } else if (r > 0.96) {
        baseCol[i] = ny < 0 ? clothR[12] : clothR[3];
      } else {
        let v = (nx < -0.2 && ny < -0.2) ? 0.58 : 0.24;
        if (Math.hypot(nx, ny) < 0.15) v = 0.88;
        if (Math.abs(Math.abs(nx) - 0.36) < 0.055 && Math.abs(ny) < 0.07) v = 0.82;
        if (Math.abs(nx) < 0.055 && Math.abs(Math.abs(ny) - 0.36) < 0.07) v = 0.82;
        baseCol[i] = sample(capR, v, x, y, 0.04);
      }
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
    const pulse = t < 32 ? Math.sin((t / 32) * Math.PI) : 0;

    data.fill(0);
    for (let y = 20; y <= 140; y++) {
      const row = y * S;
      for (let x = 28; x <= 132; x++) {
        const i = row + x;
        if (!baseOcc[i]) {
          if (outMask[i]) data[i] = y > 95 ? outD : outM;
          continue;
        }
        if (ledMask[i]) {
          const diff = Math.cos(angLUT[i] - ph);
          const v = clamp(0.30 + (diff * 0.5 + 0.5) * 0.62 + pulse * 0.36, 0.06, 0.99);
          data[i] = sample(ledR, v, x, y, 0.04);
        } else if (rimBounce[i] && pulse > 0.22) {
          data[i] = lerpC(baseCol[i], ledR[6], (pulse - 0.22) * 0.65);
        } else {
          data[i] = baseCol[i];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smartspeaker_hi;
}
]);
