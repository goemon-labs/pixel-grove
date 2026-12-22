window.pixelBatch("3891-mono",[
function(){
const sulfur_crystal_mono = (() => {
  // 硫黄の結晶 1bit 12fps 48コマ
  const S = 156, K = 2.22, OX = 4, OY = 4, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
      for (let k = 0; k < dOut.length; k++) {
        const j = i + dOut[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  const defs = [
    [24, 42, 27, 6.2, -2.18, 0],
    [43, 41, 25, 5.8, -0.95, 4],
    [33, 44, 34, 7.8, -1.62, 2],
    [20, 46, 17, 5.2, -2.55, 1],
    [46, 46, 18, 5.0, -0.60, 3],
  ];
  const tips = [
    [24 + Math.cos(-2.18) * 27, 42 + Math.sin(-2.18) * 27],
    [20 + Math.cos(-2.55) * 17, 46 + Math.sin(-2.55) * 17],
    [33 + Math.cos(-1.62) * 34, 44 + Math.sin(-1.62) * 34],
    [46 + Math.cos(-0.60) * 18, 46 + Math.sin(-0.60) * 18],
    [43 + Math.cos(-0.95) * 25, 41 + Math.sin(-0.95) * 25],
  ];
  function buildState(gIdx, boost) {
    const out = new Uint32Array(NN);
    const bAdj = boost ? 0.14 : 0;
    for (const [bx, by, len, wid, ang, gi] of defs) {
      const L = mkLayer(), ca = Math.cos(ang), sa = Math.sin(ang);
      const rad = (len + wid + 2) * K;
      const xa = Math.max(3, Math.floor(OX + bx * K - rad)), xb = Math.min(S - 4, Math.ceil(OX + bx * K + rad));
      const ya = Math.max(3, Math.floor(OY + by * K - rad)), yb = Math.min(S - 4, Math.ceil(OY + by * K + rad));
      for (let y = ya; y <= yb; y++) {
        const dy = (y - OY) / K - by;
        for (let x = xa; x <= xb; x++) {
          const dx = (x - OX) / K - bx;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          if (u < 0 || u > len) continue;
          const f = u / len, hw = f < 0.72 ? wid : wid * (1 - (f - 0.72) / 0.28);
          if (Math.abs(v) > hw) continue;
          let tone = v < -hw * 0.22 ? 0.88 : v > hw * 0.35 ? 0.44 : 0.68;
          let ink = 0;
          if (f < 0.16 && v > 0) tone = 0.28;
          else tone = Math.min(1, tone + bAdj);
          if (Math.abs(v) < 0.55 && f < 0.85) { tone = v < 0 ? 1 : 0.86; ink = v < 0 ? 2 : 0; }
          if (f > 0.72 && v < 0) { tone = 1; ink = 2; }
          if (gi === gIdx && f > 0.82) { tone = 1; ink = 2; }
          const i = y * S + x;
          L.t[i] = tone; L.a[i] = ink;
          if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
          if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
        }
      }
      outRim(L);
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
        const i = y * S + x;
        if (L.t[i] >= 0) out[i] = L.a[i] === 1 ? BLACK : L.a[i] === 2 ? WHITE : (L.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
      }
    }
    const baseL = mkLayer();
    for (let y = Math.round(OY + 38 * K); y <= Math.round(OY + 57 * K); y++) {
      const dy = (y - OY) / K - 46;
      for (let x = Math.round(OX + 12 * K); x <= Math.round(OX + 54 * K); x++) {
        const dx = (x - OX) / K - 33, ang = Math.atan2(dy, dx);
        if (Math.hypot(dx / (18.5 + 1.8 * Math.sin(ang * 5)), dy / (8.5 + 1.2 * Math.cos(ang * 4))) > 1.0) continue;
        let tone = dy > 2 ? 0.3 : dx < -4 ? 0.72 : 0.52;
        if (((Math.round(dx) * 7 + Math.round(dy) * 11) & 7) === 0) tone = dy > 0 ? 0.24 : 0.88;
        const i = y * S + x;
        baseL.t[i] = tone; baseL.a[i] = 0;
        if (x < baseL.x0) baseL.x0 = x; if (x > baseL.x1) baseL.x1 = x;
        if (y < baseL.y0) baseL.y0 = y; if (y > baseL.y1) baseL.y1 = y;
      }
    }
    outRim(baseL);
    for (let y = baseL.y0; y <= baseL.y1; y++) for (let x = baseL.x0; x <= baseL.x1; x++) {
      const i = y * S + x;
      if (baseL.t[i] >= 0) out[i] = baseL.a[i] === 1 ? BLACK : (baseL.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
    }
    // Tip cross sparkle with black halo
    const gx = Math.round(OX + tips[gIdx][0] * K), gy = Math.round(OY + tips[gIdx][1] * K);
    for (let i = -5; i <= 5; i++) {
      for (const [dx, dy] of [[i, -1], [i, 1], [-1, i], [1, i]]) {
        const X = gx + dx, Y = gy + dy;
        if (X >= 2 && X < S - 2 && Y >= 2 && Y < S - 2) out[Y * S + X] = BLACK;
      }
    }
    for (let i = -5; i <= 5; i++) {
      if (gx + i >= 2 && gx + i < S - 2) out[gy * S + gx + i] = WHITE;
      if (gy + i >= 2 && gy + i < S - 2) out[(gy + i) * S + gx] = WHITE;
    }
    return out;
  }
  const states = [];
  for (let b = 0; b < 2; b++) for (let g = 0; g < 5; g++) states.push(buildState(g, b === 1));
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const gIdx = Math.floor((t / N) * 5);
    const boost = Math.sin((t / N) * Math.PI * 2) > 0.3 ? 1 : 0;
    px32.set(states[boost * 5 + gIdx]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sulfur_crystal_mono;
},
function(){
const mandrake_root_mono = (() => {
  // マンドレイクの根 1bit 12fps 48コマ
  const S = 156, K = 2.15, OX = 6, OY = 6, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
      for (let k = 0; k < dOut.length; k++) {
        const j = i + dOut[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  // Pre-bake root torso + blank head bulb (no face!)
  const bodyL = mkLayer();
  for (let y = Math.round(OY + 25 * K); y <= Math.round(OY + 49 * K); y++) {
    const dy = (y - OY) / K - 37;
    for (let x = Math.round(OX + 22 * K); x <= Math.round(OX + 44 * K); x++) {
      const dx = (x - OX) / K - 33;
      const taper = dy < 0 ? 0.85 : 1.0 - (dy / 11) * 0.08;
      if (Math.hypot(dx / (9.8 * taper), dy / 10.5) > 1.0) continue;
      let tone = 0.44, ink = 0;
      if (dx > 3.5 || dy > 5) tone = 0.2;
      else if (dx < -2.5 && dy < 3) tone = 0.68;
      if (dx < -4.5 && dy < -2 && dy > -6) tone = 0.84;
      if ((Math.abs(dy + 3) < 0.45 || Math.abs(dy - 4) < 0.45) && Math.abs(dx) < 6) { tone = 0; ink = 1; }
      const i = y * S + x; bodyL.t[i] = tone; bodyL.a[i] = ink;
      if (x < bodyL.x0) bodyL.x0 = x; if (x > bodyL.x1) bodyL.x1 = x;
      if (y < bodyL.y0) bodyL.y0 = y; if (y > bodyL.y1) bodyL.y1 = y;
    }
  }
  for (let y = Math.round(OY + 17 * K); y <= Math.round(OY + 33 * K); y++) {
    const dy = (y - OY) / K - 25;
    for (let x = Math.round(OX + 24 * K); x <= Math.round(OX + 42 * K); x++) {
      const dx = (x - OX) / K - 33;
      if (Math.hypot(dx / 7.8, dy / 7.0) > 1.0) continue;
      let tone = 0.46;
      if (dx > 3.0 || dy > 4) tone = 0.22;
      else if (dx < -2 && dy < 2) tone = 0.7;
      if (dx < -3 && dy < -2) tone = 0.86;
      const i = y * S + x; bodyL.t[i] = tone; bodyL.a[i] = 0;
      if (x < bodyL.x0) bodyL.x0 = x; if (x > bodyL.x1) bodyL.x1 = x;
      if (y < bodyL.y0) bodyL.y0 = y; if (y > bodyL.y1) bodyL.y1 = y;
    }
  }
  outRim(bodyL);
  // Pre-bake lush crown leaf tuft for snappy trembling rotation
  const crownL = mkLayer();
  const cox = OX + 33 * K, coy = OY + 20 * K;
  for (const [bx, by, len, wid, ang, curve] of [
    [31, 20, 17, 4.2, -2.35, -0.35], [35, 20, 17, 4.2, -0.80, 0.35],
    [33, 19, 18, 4.4, -1.57, 0.12], [30, 21, 13, 3.4, -2.85, -0.2], [36, 21, 13, 3.4, -0.30, 0.2],
  ]) {
    const lf = mkLayer();
    for (let k = 0; k <= 36; k++) {
      const f = k / 36, a = ang + curve * f * f;
      const cx = OX + (bx + Math.cos(a) * len * f) * K, cy = OY + (by + Math.sin(a) * len * f) * K;
      const hw = wid * Math.sin(Math.pow(f, 0.65) * Math.PI) * K;
      const nx = -Math.sin(a), ny = Math.cos(a);
      for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s++) {
        for (let oy = 0; oy <= 1; oy++) for (let ox = 0; ox <= 1; ox++) {
          const x = Math.round(cx + nx * s) + ox, y = Math.round(cy + ny * s) + oy;
          if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) continue;
          let tone = 0.56;
          if (s > hw * 0.35 || f < 0.16) tone = 0.24;
          else if (s < -hw * 0.2) tone = 0.8;
          if (f > 0.72 && s < 0) tone = 0.94;
          const i = y * S + x; lf.t[i] = tone; lf.a[i] = 0;
          if (x < lf.x0) lf.x0 = x; if (x > lf.x1) lf.x1 = x;
          if (y < lf.y0) lf.y0 = y; if (y > lf.y1) lf.y1 = y;
        }
      }
    }
    outRim(lf);
    for (let y = lf.y0; y <= lf.y1; y++) for (let x = lf.x0; x <= lf.x1; x++) {
      const i = y * S + x;
      if (lf.t[i] >= 0) {
        crownL.t[i] = lf.t[i]; crownL.a[i] = lf.a[i];
        if (x < crownL.x0) crownL.x0 = x; if (x > crownL.x1) crownL.x1 = x;
        if (y < crownL.y0) crownL.y0 = y; if (y > crownL.y1) crownL.y1 = y;
      }
    }
  }
  const fMark = new Uint8Array(NN);
  function drawLimb(pts, w0, w1) {
    fMark.fill(0);
    const segs = pts.length - 1;
    for (let i = 0; i < segs; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      for (let k = 0; k <= 14; k++) {
        const f = k / 14, g = (i + f) / segs;
        const cx = OX + (x0 + (x1 - x0) * f) * K, cy = OY + (y0 + (y1 - y0) * f) * K;
        const r = (w0 + (w1 - w0) * g) * K, rO = r + 2.0, ir = Math.ceil(rO);
        const r2 = r * r, rO2 = rO * rO, icx = Math.round(cx), icy = Math.round(cy);
        for (let dy = -ir; dy <= ir; dy++) {
          const Y = icy + dy; if (Y < 2 || Y >= S - 2) continue;
          const ro = Y * S, ty = (Y & 7) << 3, ddy = Y - cy;
          for (let dx = -ir; dx <= ir; dx++) {
            const X = icx + dx; if (X < 2 || X >= S - 2) continue;
            const ddx = X - cx, d2 = ddx * ddx + ddy * ddy;
            if (d2 > rO2) continue;
            const idx = ro + X;
            if (d2 <= r2) {
              const tone = (ddx > r * 0.35 || ddy > r * 0.45) ? 0.2 : (ddx < -r * 0.2 && ddy < 0) ? 0.68 : 0.44;
              px32[idx] = tone > THR[ty | (X & 7)] ? WHITE : BLACK; fMark[idx] = 2;
            } else if (!fMark[idx]) { px32[idx] = BLACK; fMark[idx] = 1; }
          }
        }
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wrA = Math.sin(ph) * 2.1, wrL = Math.sin(ph + 1.4) * 1.8;
    const tr = Math.sin(ph * 4) * 0.08;
    px32.fill(0);
    drawLimb([[29, 44], [25, 51], [23 + wrL * 0.6, 57]], 4.0, 1.3);
    drawLimb([[37, 44], [41, 51], [43 - wrL * 0.6, 57]], 4.0, 1.3);
    drawLimb([[24, 34], [17, 36 + wrA * 0.5], [14, 41 + wrA]], 3.3, 1.2);
    drawLimb([[42, 34], [49, 36 - wrA * 0.5], [52, 41 - wrA]], 3.3, 1.2);
    for (let y = bodyL.y0; y <= bodyL.y1; y++) {
      const ro = y * S, ty = (y & 7) << 3;
      for (let x = bodyL.x0; x <= bodyL.x1; x++) {
        const i = ro + x, v = bodyL.t[i];
        if (v >= 0) px32[i] = bodyL.a[i] === 1 ? BLACK : (v > THR[ty | (x & 7)] ? WHITE : BLACK);
      }
    }
    const ca = Math.cos(tr), sa = Math.sin(tr);
    for (let Y = Math.max(2, crownL.y0 - 6); Y <= Math.min(S - 3, crownL.y1 + 6); Y++) {
      const ry = Y - coy, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = Math.max(2, crownL.x0 - 6); X <= Math.min(S - 3, crownL.x1 + 6); X++) {
        const rx = X - cox;
        const sx = Math.round(cox + rx * ca + ry * sa), sy = Math.round(coy - rx * sa + ry * ca);
        if (sx < crownL.x0 || sx > crownL.x1 || sy < crownL.y0 || sy > crownL.y1) continue;
        const i = sy * S + sx, v = crownL.t[i];
        if (v >= 0) px32[dro + X] = crownL.a[i] === 1 ? BLACK : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandrake_root_mono;
},
function(){
const stardust_vial_mono = (() => {
  // 星屑の小瓶 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = 1, OY = 3, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
      for (let k = 0; k < dOut.length; k++) {
        const j = i + dOut[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  const cx = 33, bcy = 40, br = 18.0;
  const basePx = new Uint32Array(NN);
  const corkL = mkLayer();
  for (let y = Math.round(OY + 8 * K); y <= Math.round(OY + 18 * K); y++) {
    const ly = (y - OY) / K, hw = ly < 14 ? 5.5 - (14 - ly) * 0.1 : 5.0;
    for (let x = Math.round(OX + (cx - hw) * K); x <= Math.round(OX + (cx + hw) * K); x++) {
      const dx = (x - OX) / K - cx;
      let tone = 0.56;
      if (dx > 2 || ly > 16) tone = 0.28;
      else if (dx < -1.5) tone = 0.8;
      if (((Math.round(dx * 5) + Math.round(ly * 7)) & 7) === 0) tone = 0.2;
      const i = y * S + x; corkL.t[i] = tone; corkL.a[i] = 0;
      if (x < corkL.x0) corkL.x0 = x; if (x > corkL.x1) corkL.x1 = x;
      if (y < corkL.y0) corkL.y0 = y; if (y > corkL.y1) corkL.y1 = y;
    }
  }
  outRim(corkL);
  const neckL = mkLayer();
  for (let y = Math.round(OY + 16 * K); y <= Math.round(OY + 24 * K); y++) {
    const ly = (y - OY) / K, hw = ly <= 18.2 ? 8.2 : 6.4;
    for (let x = Math.round(OX + (cx - hw) * K); x <= Math.round(OX + (cx + hw) * K); x++) {
      const dx = (x - OX) / K - cx;
      let tone = 0.88, ink = 0;
      if (dx > hw - 2.5 || Math.abs(ly - 19) < 0.5) tone = 0.44;
      else if (dx < -hw + 2.5 && dx > -hw + 0.5) { tone = 1; ink = 2; }
      const i = y * S + x; neckL.t[i] = tone; neckL.a[i] = ink;
      if (x < neckL.x0) neckL.x0 = x; if (x > neckL.x1) neckL.x1 = x;
      if (y < neckL.y0) neckL.y0 = y; if (y > neckL.y1) neckL.y1 = y;
    }
  }
  outRim(neckL);
  const bodyL = mkLayer(), mistPix = [];
  for (let y = Math.round(OY + (bcy - br - 1) * K); y <= Math.round(OY + (bcy + br + 1) * K); y++) {
    const dy = (y - OY) / K - bcy;
    for (let x = Math.round(OX + (cx - br - 1) * K); x <= Math.round(OX + (cx + br + 1) * K); x++) {
      const dx = (x - OX) / K - cx, d = Math.hypot(dx, dy);
      if (d > br) continue;
      const i = y * S + x;
      if (d > br - 2.6) {
        bodyL.t[i] = (dx < -4 && dy < -2) ? 1 : 0.62;
        bodyL.a[i] = (dx < -4 && dy < -2) ? 2 : 0;
      } else if (dy < -11) {
        bodyL.t[i] = dx < -3 ? 1 : 0.88;
        bodyL.a[i] = dx < -3 ? 2 : 0;
      } else {
        bodyL.t[i] = 0.1; bodyL.a[i] = 0;
        mistPix.push([i, dx, dy, x, y, Math.abs(dy + 11) < 1.1]);
      }
      if (x < bodyL.x0) bodyL.x0 = x; if (x > bodyL.x1) bodyL.x1 = x;
      if (y < bodyL.y0) bodyL.y0 = y; if (y > bodyL.y1) bodyL.y1 = y;
    }
  }
  outRim(bodyL);
  for (const L of [corkL, neckL, bodyL]) {
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * S + x;
      if (L.t[i] >= 0) basePx[i] = L.a[i] === 1 ? BLACK : L.a[i] === 2 ? WHITE : (L.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
    }
  }
  const stars = [
    [8, 0.0, 41, 1], [10, 1.5, 35, 1], [6, 2.8, 45, -1], [11, 4.1, 39, 1],
    [5, 5.2, 33, 1], [9, 0.8, 47, -1], [4, 3.4, 37, 1], [12, 2.1, 43, 1],
  ];
  const hlArc = [];
  for (let a = 2.4; a <= 3.7; a += 0.06) {
    hlArc.push([Math.round(OX + (cx + Math.cos(a) * 12.6) * K), Math.round(OY + (bcy + Math.sin(a) * 12.6) * K)]);
  }
  function dot(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y), ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const X = ix + dx, Y = iy + dy;
      if (X >= 2 && X < S - 2 && Y >= 2 && Y < S - 2) px32[Y * S + X] = c;
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    px32.set(basePx);
    // Swirling dark indigo nebula mist
    for (let i = 0; i < mistPix.length; i++) {
      const [idx, dx, dy, x, y, men] = mistPix[i];
      if (men) { px32[idx] = WHITE; continue; }
      const sw = Math.sin(dx * 0.25 + dy * 0.2 + ph) * Math.cos(dy * 0.28 - dx * 0.15);
      const tone = sw > 0.62 ? 0.36 : sw > 0.25 ? 0.18 : 0.05;
      px32[idx] = tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
    }
    // Orbiting stardust specks
    for (let i = 0; i < stars.length; i++) {
      const [r, a0, y0, spd] = stars[i];
      const a = a0 + ph * spd;
      const sx = cx + Math.cos(a) * r;
      const sy = y0 + Math.sin(a * 2 + i) * 3.2 - ((t / N) * 14 + i * 3) % 14 + 7;
      if (Math.hypot(sx - cx, sy - bcy) < br - 3.6 && sy >= 30) {
        const tw = Math.sin(ph * 2 + i * 1.4) > 0.2;
        const X = Math.round(OX + sx * K), Y = Math.round(OY + sy * K);
        if (tw) {
          for (let k = -3; k <= 3; k++) { px32[Y * S + X + k] = WHITE; px32[(Y + k) * S + X] = WHITE; }
        } else dot(X, Y, 2.0, WHITE);
      }
    }
    // Glossy curved left-side glass highlight arc
    for (let i = 0; i < hlArc.length; i++) dot(hlArc[i][0], hlArc[i][1], 1.8, WHITE);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stardust_vial_mono;
},
function(){
const dragon_resin_mono = (() => {
  // 竜血の樹脂 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = 3, OY = 3, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const cx0 = OX + 32 * K, cy0 = OY + 32 * K;
  const pix = [];
  for (let y = Math.round(cy0 - 28 * K); y <= Math.round(cy0 + 28 * K); y++) {
    const dy = (y - cy0) / K, ly = (y - OY) / K;
    for (let x = Math.round(cx0 - 27 * K); x <= Math.round(cx0 + 27 * K); x++) {
      const dx = (x - cx0) / K, lx = (x - OX) / K;
      const ang = Math.atan2(dy, dx);
      const rx = 23.0 + 1.9 * Math.sin(ang * 3 + 0.6), ry = 23.5 + 2.0 * Math.cos(ang * 2 - 0.5);
      const d = Math.hypot(dx / rx, dy / ry);
      if (d > 1.1) continue;
      const i = y * S + x;
      if (d > 1.0) { pix.push([i, -1, 0, BLACK]); continue; }
      const permHL = Math.hypot((dx + 9) / 4.5, (dy + 10) / 5.8) < 1.0 && dx + dy < -12;
      if (permHL) { pix.push([i, -1, 0, WHITE]); continue; }
      let tone = 0.28;
      if (d > 0.80 && (dx > 2 || dy > 2)) tone = 0.1;
      else if (d < 0.38 && dy > 2) tone = 0.68;
      else if (d < 0.62) tone = 0.48;
      if (d > 0.68 && d < 0.86 && dy > 8 && dx > -4) tone = 0.72;
      const bc = tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
      pix.push([i, (d < 0.9 && dy < 12) ? lx + ly * 0.7 : -1, dy < 10 ? 2 : 1, bc]);
    }
  }
  function drawBubble(cx, cy, r, pulse) {
    const ox = OX + cx * K, oy = OY + cy * K, rp = r * K, ir = Math.ceil(rp + 2);
    for (let dy = -ir; dy <= ir; dy++) {
      const Y = Math.round(oy + dy), ro = Y * S, ty = (Y & 7) << 3;
      for (let dx = -ir; dx <= ir; dx++) {
        const X = Math.round(ox + dx), d = Math.hypot(dx, dy);
        if (d > rp + 1.5) continue;
        if (d > rp) { px32[ro + X] = BLACK; continue; }
        if ((pulse > 0.65 && d < rp * 0.45) || (dx < 0 && dy < 0 && pulse > 0.25)) { px32[ro + X] = WHITE; continue; }
        const tone = d > rp * 0.72 ? 0.56 : 0.88;
        px32[ro + X] = tone > THR[ty | (X & 7)] ? WHITE : BLACK;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sh = (t / N) * 82 - 18;
    px32.fill(0);
    for (let i = 0; i < pix.length; i++) {
      const [idx, diag, kind, bc] = pix[i];
      if (diag < 0) { px32[idx] = bc; continue; }
      const dS = Math.abs(diag - sh);
      if ((dS < 1.8 && kind === 2) || dS < 3.6) px32[idx] = WHITE;
      else px32[idx] = bc;
    }
    drawBubble(25, 37, 4.4, Math.sin(ph));
    drawBubble(38, 28, 3.6, Math.sin(ph + 2.1));
    drawBubble(36, 44, 2.8, Math.sin(ph + 4.2));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragon_resin_mono;
},
function(){
const ebony_timber_mono = (() => {
  // 黒檀の角材 1bit 12fps 48コマ
  const S = 156, K = 2.48, OX = -6, OY = -6, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function inTri(px, py, a, b, c) {
    const d1 = (px - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (py - b[1]);
    const d2 = (px - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (py - c[1]);
    const d3 = (px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1]);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }
  const fBL = [12, 46], fBR = [25, 53], fTR = [25, 37], fTL = [12, 30];
  const bTL = [44, 13], bTR = [57, 20], bBR = [57, 36];
  const tBuf = new Float32Array(NN).fill(-1), aBuf = new Uint8Array(NN), diagBuf = new Float32Array(NN).fill(-9);
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 10; y < S - 10; y++) {
    const ly = (y - OY) / K;
    for (let x = 10; x < S - 10; x++) {
      const lx = (x - OX) / K, i = y * S + x;
      if (inTri(lx, ly, fTL, bTL, bTR) || inTri(lx, ly, fTL, bTR, fTR)) {
        const u = (lx - fTL[0]) * 0.72 + (ly - fTL[1]) * -0.45;
        const v = (lx - fTL[0]) * 0.45 + (ly - fTL[1]) * 0.72;
        const gr = Math.sin(v * 0.95 + Math.sin(u * 0.14) * 1.4);
        tBuf[i] = gr > 0.45 ? 0.36 : gr < -0.55 ? 0.08 : 0.22;
        aBuf[i] = 0; diagBuf[i] = lx + ly * 0.5;
      } else if (inTri(lx, ly, fTR, bTR, bBR) || inTri(lx, ly, fTR, bBR, fBR)) {
        const v = Math.round(ly + lx * 0.5);
        tBuf[i] = v % 4 === 0 ? 0.06 : v % 7 === 0 ? 0.22 : 0.12;
        aBuf[i] = 0;
      } else if (inTri(lx, ly, fTL, fTR, fBR) || inTri(lx, ly, fTL, fBR, fBL)) {
        const d = Math.hypot(lx - (fBL[0] + fTR[0]) * 0.5, (ly - (fBL[1] + fTR[1]) * 0.5) * 0.9);
        const ring = (d / 2.2) % 1;
        tBuf[i] = d < 2.0 ? 0.52 : ring < 0.48 ? 0.72 : 0.16;
        aBuf[i] = 0;
      } else continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  function line(a, b, ink) {
    for (let k = 0; k <= 80; k++) {
      const f = k / 80;
      const X = Math.round(OX + (a[0] + (b[0] - a[0]) * f) * K);
      const Y = Math.round(OY + (a[1] + (b[1] - a[1]) * f) * K);
      for (let dy = 0; dy <= 1; dy++) for (let dx = 0; dx <= 1; dx++) {
        const j = (Y + dy) * S + (X + dx);
        tBuf[j] = ink === 2 ? 1 : 0; aBuf[j] = ink;
      }
    }
  }
  line(fTL, fTR, 2); line(fTR, bTR, 2); line(fTR, fBR, 1);
  const edge = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * S + x;
    if (tBuf[i] >= 0 && (tBuf[i - 1] < 0 || tBuf[i + 1] < 0 || tBuf[i - S] < 0 || tBuf[i + S] < 0)) edge.push(i);
  }
  for (let h = 0; h < edge.length; h++) {
    const ex = edge[h] % S, ey = (edge[h] / S) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy > 4.4) continue;
      const nx = ex + dx, ny = ey + dy, j = ny * S + nx;
      if (tBuf[j] < 0) {
        tBuf[j] = 0; aBuf[j] = 1;
        if (nx < x0) x0 = nx; if (nx > x1) x1 = nx;
        if (ny < y0) y0 = ny; if (ny > y1) y1 = ny;
      }
    }
  }
  const ox0 = OX + 34 * K, oy0 = OY + 34 * K;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tilt = Math.sin((t / N) * Math.PI * 2) * 0.045;
    const sh = (t / N) * 86 - 12;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    px32.fill(0);
    for (let Y = Math.max(2, y0 - 8); Y <= Math.min(S - 3, y1 + 8); Y++) {
      const ry = Y - oy0, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = Math.max(2, x0 - 8); X <= Math.min(S - 3, x1 + 8); X++) {
        const rx = X - ox0;
        const sx = Math.round(ox0 + rx * ca + ry * sa), sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const i = sy * S + sx, v = tBuf[i];
        if (v < 0) continue;
        if (aBuf[i] === 1) { px32[dro + X] = BLACK; continue; }
        if (aBuf[i] === 2) { px32[dro + X] = WHITE; continue; }
        const dg = diagBuf[i];
        if (dg > -5) {
          const dS = Math.abs(dg - sh);
          if (dS < 2.2) { px32[dro + X] = WHITE; continue; }
          if (dS < 5.2) { px32[dro + X] = 0.68 > THR[ty | (X & 7)] ? WHITE : BLACK; continue; }
        }
        px32[dro + X] = v > THR[ty | (X & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ebony_timber_mono;
},
function(){
const bamboo_bundle_mono = (() => {
  // 青竹の束 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = -2, OY = -2, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
      for (let k = 0; k < dOut.length; k++) {
        const j = i + dOut[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  const basePx = new Uint32Array(NN), culmId = new Int8Array(NN).fill(-1), culmOk = new Uint8Array(NN);
  const culms = [[21, 13, 56, 5.2, 0], [47, 13, 56, 5.2, 2], [34, 10, 58, 5.8, 1]];
  for (const [cx, topY, botY, r, id] of culms) {
    const L = mkLayer();
    for (let y = Math.round(OY + topY * K); y <= Math.round(OY + botY * K); y++) {
      const ly = (y - OY) / K;
      const isNode = Math.abs(ly - (topY + 13)) < 0.7 || Math.abs(ly - (topY + 29)) < 0.7;
      const isNS = Math.abs(ly - (topY + 14.2)) < 0.65 || Math.abs(ly - (topY + 30.2)) < 0.65;
      const hw = (isNode ? r + 0.8 : r) * K;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const nx = dx / hw, x = Math.round(OX + cx * K + dx), i = y * S + x;
        let tone = 0.56, ink = 0;
        if (nx > 0.42) tone = 0.24;
        else if (nx < -0.52 && nx > -0.78) tone = 0.9;
        else if (nx < -0.25) tone = 0.74;
        if (isNode) tone = nx > 0.4 ? 0.54 : 0.94;
        if (isNS) { tone = 0; ink = 1; }
        L.t[i] = tone; L.a[i] = ink;
        culmId[i] = id; culmOk[i] = nx < 0.25 ? 1 : 0;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
        if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
    for (let dy = -Math.round(2.5 * K); dy <= Math.round(2.5 * K); dy++) {
      const y = Math.round(OY + topY * K + dy), ly = dy / K;
      for (let dx = -Math.ceil(r * K); dx <= Math.ceil(r * K); dx++) {
        const lx = dx / K, d = Math.hypot(lx / r, ly / 2.4);
        if (d > 1.0) continue;
        const x = Math.round(OX + cx * K + dx), i = y * S + x;
        L.t[i] = d < 0.52 ? 0.14 : 0.88; L.a[i] = 0; culmId[i] = -1;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
        if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
    outRim(L);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * S + x;
      if (L.t[i] >= 0) {
        basePx[i] = L.a[i] === 1 ? BLACK : (L.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
        if (L.a[i] === 1) culmId[i] = -1;
      }
    }
  }
  function makeRope(tight) {
    const L = mkLayer(), rw = (21 - tight) * K;
    for (let y = Math.round(OY + 31 * K); y <= Math.round(OY + 38 * K); y++) {
      const ly = (y - OY) / K, topB = ly <= 34.5;
      for (let dx = -Math.ceil(rw); dx <= Math.ceil(rw); dx++) {
        const nx = dx / rw;
        if (Math.abs(nx) > 0.96 && (ly < 31.8 || ly > 37.2)) continue;
        const coil = (Math.round(dx / K) + Math.round(ly) * (topB ? 1 : -1)) & 3;
        let tone = coil === 0 ? 0.24 : coil === 2 ? 0.78 : 0.5;
        if (Math.abs(ly - 34.5) < 0.7 && Math.abs(dx / K) > 5) tone = 0.16;
        if (nx > 0.55) tone = 0.2;
        const x = Math.round(OX + 34 * K + dx), i = y * S + x;
        L.t[i] = tone; L.a[i] = 0;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
        if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
    for (let dy = -Math.round(3.2 * K); dy <= Math.round(3.2 * K); dy++) {
      const y = Math.round(OY + 35 * K + dy), ldy = dy / K;
      for (let dx = -Math.round(4 * K); dx <= Math.round(4 * K); dx++) {
        const ldx = dx / K;
        if (Math.hypot(ldx / 3.8, ldy / 3.2) > 1) continue;
        const x = Math.round(OX + 34 * K + dx), i = y * S + x;
        L.t[i] = (ldx + ldy > 1) ? 0.2 : (ldx < -1 ? 0.84 : 0.52); L.a[i] = 0;
      }
    }
    for (let k = 0; k <= 12; k++) {
      const f = k * 0.5;
      for (const sgn of [-1, 1]) {
        const x = Math.round(OX + (34 + sgn * (4 + f)) * K), y = Math.round(OY + (38 + f * 0.75) * K);
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
          const j = (y + oy) * S + (x + ox); L.t[j] = (k & 2) ? 0.76 : 0.36; L.a[j] = 0;
          if (x + ox < L.x0) L.x0 = x + ox; if (x + ox > L.x1) L.x1 = x + ox;
          if (y + oy < L.y0) L.y0 = y + oy; if (y + oy > L.y1) L.y1 = y + oy;
        }
      }
    }
    outRim(L);
    return L;
  }
  const ropes = [makeRope(0), makeRope(1)];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tight = Math.sin((t / N) * Math.PI * 2) > 0.25 ? 1 : 0;
    const phase = (t / N) * 3, ac = Math.floor(phase), lf = phase - ac;
    const shY = OY + (ac === 1 ? 10 + lf * 48 : 12 + lf * 44) * K;
    px32.set(basePx);
    const ya = Math.max(2, Math.floor(shY - 3.2 * K)), yb = Math.min(S - 3, Math.ceil(shY + 3.2 * K));
    for (let y = ya; y <= yb; y++) {
      const ro = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = ro + x;
        if (culmId[i] === ac && culmOk[i]) px32[i] = WHITE;
      }
    }
    const R = ropes[tight];
    for (let y = R.y0; y <= R.y1; y++) {
      const ro = y * S, ty = (y & 7) << 3;
      for (let x = R.x0; x <= R.x1; x++) {
        const i = ro + x, v = R.t[i];
        if (v >= 0) px32[i] = R.a[i] === 1 ? BLACK : (v > THR[ty | (x & 7)] ? WHITE : BLACK);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_bundle_mono;
},
function(){
const gold_brocade_mono = (() => {
  // 金襴の織物 1bit 12fps 48コマ
  const S = 156, K = 2.24, OX = 2, OY = 4, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function isGold(u, v) {
    const mu = ((Math.round(u) % 10) + 10) % 10;
    const mv = ((Math.round(v) % 10) + 10) % 10;
    const md = Math.abs(mu - 5) + Math.abs(mv - 5);
    return md === 5 || md === 0 || md === 1;
  }
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
      for (let k = 0; k < dOut.length; k++) {
        const j = i + dOut[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  // Pre-bake rolled brocade bolt
  const boltL = mkLayer(), boltGold = new Uint8Array(NN);
  for (let s = 0; s <= 80; s++) {
    const sd = s * 0.5, cx = 18 + sd * 0.72, cy = 33 - sd * 0.44;
    for (let a = -9; a <= 9; a += 0.4) {
      const rx = cx + a * 0.52, ry = cy + a * 0.86, nx = a / 9;
      const x = Math.round(OX + rx * K), y = Math.round(OY + ry * K);
      for (let ox = 0; ox <= 1; ox++) {
        const j = y * S + x + ox;
        const g = isGold(sd, a + 10);
        boltL.t[j] = g ? (nx > 0.45 ? 0.68 : 0.94) : (nx > 0.35 ? 0.1 : nx < -0.25 ? 0.36 : 0.22);
        boltL.a[j] = 0;
        if (g) boltGold[j] = 1;
        if (x + ox < boltL.x0) boltL.x0 = x + ox; if (x + ox > boltL.x1) boltL.x1 = x + ox;
        if (y < boltL.y0) boltL.y0 = y; if (y > boltL.y1) boltL.y1 = y;
      }
    }
  }
  for (let y = Math.round(OY + 24 * K); y <= Math.round(OY + 42 * K); y++) {
    const dy = (y - OY) / K - 33;
    for (let x = Math.round(OX + 10 * K); x <= Math.round(OX + 24 * K); x++) {
      const dx = (x - OX) / K - 17, d = Math.hypot(dx / 6.5, dy / 8.8);
      if (d > 1.0) continue;
      const i = y * S + x;
      boltL.t[i] = d < 0.35 ? 0.24 : d < 0.52 ? 0.72 : (Math.round(d * 6) % 2 === 0 ? 0.1 : 0.3);
      boltL.a[i] = 0; boltGold[i] = 0;
      if (x < boltL.x0) boltL.x0 = x; if (x > boltL.x1) boltL.x1 = x;
      if (y < boltL.y0) boltL.y0 = y; if (y > boltL.y1) boltL.y1 = y;
    }
  }
  outRim(boltL);
  const fMark = new Uint8Array(NN);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flutter = Math.sin(ph) * 2.1;
    const flashX = OX + (10 + (t / N) * 52) * K;
    px32.fill(0);
    fMark.fill(0);
    // Unrolled fluttering silk cloth spilling forward-right
    for (let vi = 0; vi <= 52; vi++) {
      const v = vi * 0.5, f = v / 26;
      const waveY = Math.sin(f * Math.PI * 1.5 + ph) * (f * 2.2) + flutter * f * 0.4;
      const yR = Math.round(OY + (33 + v * 0.85 + waveY) * K);
      const xL = Math.round(OX + (16 + v * 0.45) * K), xR = Math.round(OX + (46 + v * 0.48) * K);
      for (let X = xL - 2; X <= xR + 2; X++) {
        if (X < 2 || X >= S - 2) continue;
        const isEdge = X < xL || X > xR || vi === 52;
        for (let oy = 0; oy <= 2; oy++) {
          const Y = yR + oy;
          if (Y < 2 || Y >= S - 2) continue;
          const idx = Y * S + X;
          if (isEdge) { if (!fMark[idx]) { px32[idx] = BLACK; fMark[idx] = 1; } }
          else {
            const u = (X - xL) / K;
            const g = isGold(u, v);
            let c;
            if (g) {
              const dF = Math.abs(X - flashX);
              c = dF < 7.5 * K ? WHITE : ((v > 19 ? 0.68 : 0.94) > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK);
            } else {
              const tone = (v > 22 || u > 25) ? 0.1 : (u < 6 && v < 12 ? 0.36 : 0.22);
              c = tone > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK;
            }
            px32[idx] = c; fMark[idx] = 2;
          }
        }
      }
    }
    // Diagonal rolled brocade bolt with sweeping gold flash
    for (let y = boltL.y0; y <= boltL.y1; y++) {
      const ro = y * S, ty = (y & 7) << 3;
      for (let x = boltL.x0; x <= boltL.x1; x++) {
        const i = ro + x, v = boltL.t[i];
        if (v < 0) continue;
        if (boltL.a[i] === 1) px32[i] = BLACK;
        else if (boltGold[i] && Math.abs(x - flashX) < 7.5 * K) px32[i] = WHITE;
        else px32[i] = v > THR[ty | (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gold_brocade_mono;
},
function(){
const denim_bolt_mono = (() => {
  // デニム生地 1bit 12fps 48コマ
  const S = 156, K = 2.46, OX = -1, OY = -6, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
      for (let k = 0; k < dOut.length; k++) {
        const j = i + dOut[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  // Pre-bake thick rolled indigo denim bolt with spiral white/blue end cap
  const boltL = mkLayer(), boltDiag = new Float32Array(NN).fill(-9), boltOk = new Uint8Array(NN);
  for (let x = Math.round(OX + 14 * K); x <= Math.round(OX + 53 * K); x++) {
    const lx = (x - OX) / K, f = (lx - 14) / 39, cy = 22 - f * 2.5;
    for (let dy = -Math.round(10 * K); dy <= Math.round(10 * K); dy++) {
      const ldy = dy / K, ny = ldy / 10, y = Math.round(OY + cy * K + dy), i = y * S + x;
      const twill = ((x + y) % 5) === 0;
      let tone = twill ? 0.56 : 0.34;
      if (ny > 0.38) tone = twill ? 0.32 : 0.14;
      else if (ny < -0.32) tone = twill ? 0.78 : 0.56;
      boltL.t[i] = tone; boltL.a[i] = 0;
      if (ny < 0.25) { boltDiag[i] = lx + ldy * 0.6; boltOk[i] = twill ? 2 : 1; }
      if (x < boltL.x0) boltL.x0 = x; if (x > boltL.x1) boltL.x1 = x;
      if (y < boltL.y0) boltL.y0 = y; if (y > boltL.y1) boltL.y1 = y;
    }
  }
  for (let dy = -Math.round(10 * K); dy <= Math.round(10 * K); dy++) {
    const ldy = dy / K, y = Math.round(OY + 22 * K + dy);
    for (let dx = -Math.round(7 * K); dx <= Math.round(7 * K); dx++) {
      const ldx = dx / K, d = Math.hypot(ldx / 6.8, ldy / 9.8);
      if (d > 1.0) continue;
      const x = Math.round(OX + 15 * K + dx), i = y * S + x;
      const sp = ((d * 3.8 + Math.atan2(ldy, ldx) / (Math.PI * 2)) % 1 + 1) % 1;
      boltL.t[i] = d < 0.22 ? 0.12 : sp < 0.42 ? (ldy > 2 ? 0.74 : 0.96) : (ldy > 2 ? 0.12 : 0.28);
      boltL.a[i] = sp < 0.42 && ldy <= 2 ? 2 : 0; boltOk[i] = 0;
    }
  }
  outRim(boltL);
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2, sheenPos = (t / N) * 86 - 18;
    px32.fill(0);
    // Draped swaying denim tail with white underside fold
    const y0 = Math.round(OY + 26 * K), y1 = Math.round(OY + 56 * K);
    for (let y = y0; y <= y1; y++) {
      const v = (y - OY) / K - 26, f = v / 30, sx = sway * f * f;
      const xL = Math.round(OX + (17 + sx + v * 0.28) * K), xR = Math.round(OX + (45 + sx + v * 0.34) * K);
      const ro = y * S, ty = (y & 7) << 3;
      const isBot = y >= y1 - 2;
      for (let x = xL - 2; x <= xR + 2; x++) {
        if (x < 2 || x >= S - 2) continue;
        if (isBot || x < xL || x > xR) { px32[ro + x] = BLACK; continue; }
        const du = (x - xL) / K;
        if (du > 22 && v > 12 && v < 29) {
          px32[ro + x] = v > 23 ? (0.72 > THR[ty | (x & 7)] ? WHITE : BLACK) : WHITE;
        } else {
          const twill = ((x + y) % 5) === 0;
          let tone = twill ? 0.56 : 0.34;
          if (v > 25 || du > 19) tone = twill ? 0.32 : 0.14;
          else if (du < 5) tone = twill ? 0.62 : 0.4;
          if (Math.abs(((x - OX) / K) + ((y - OY) / K) * 0.5 - sheenPos) < 4.5) tone += 0.24;
          if (v > 28.5 && (x % 6 < 2)) tone = 0.92;
          px32[ro + x] = Math.min(1, tone) > THR[ty | (x & 7)] ? WHITE : BLACK;
        }
      }
    }
    for (let y = boltL.y0; y <= boltL.y1; y++) {
      const ro = y * S, ty = (y & 7) << 3;
      for (let x = boltL.x0; x <= boltL.x1; x++) {
        const i = ro + x, v = boltL.t[i];
        if (v < 0) continue;
        if (boltL.a[i] === 1) { px32[i] = BLACK; continue; }
        if (boltL.a[i] === 2) { px32[i] = WHITE; continue; }
        let tv = v;
        if (boltOk[i] && Math.abs(boltDiag[i] - sheenPos) < 4.2) tv = Math.min(1, tv + 0.28);
        px32[i] = tv > THR[ty | (x & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return denim_bolt_mono;
},
function(){
const linen_skein_mono = (() => {
  // 麻糸の綛 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = -2, OY = 0, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
      for (let k = 0; k < dOut.length; k++) {
        const j = i + dOut[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  const fMark = new Uint8Array(NN);
  function drawTube(sign, bounce, sheenY) {
    fMark.fill(0);
    const y0 = Math.round(OY + 12 * K), y1 = Math.round(OY + 55 * K);
    for (let y = y0; y <= y1; y++) {
      const ly = (y - OY) / K, f = (ly - 12) / 43;
      const yB = Math.round(y + bounce * Math.sin(f * Math.PI) * K);
      if (yB < 2 || yB >= S - 2) continue;
      const cx = OX + (34 + 9.0 * Math.sin(f * Math.PI * 2) * sign) * K;
      const r = ((f < 0.14 || f > 0.86) ? 6.5 : 5.2 - Math.abs(f - 0.5) * 0.5) * K;
      const ir = Math.ceil(r + 2.0), ro = yB * S, ty = (yB & 7) << 3;
      const inSh = Math.abs((yB - OY) / K - sheenY) < 4.0;
      for (let dx = -ir; dx <= ir; dx++) {
        const X = Math.round(cx + dx);
        if (X < 2 || X >= S - 2) continue;
        const ad = Math.abs(dx), idx = ro + X;
        if (ad <= r) {
          const nx = dx / r;
          const th = ((Math.round(dx / K + f * 18 * sign)) % 3 + 3) % 3;
          let tone = th === 0 ? 0.36 : th === 2 ? 0.88 : 0.66;
          if (nx > 0.45) tone = 0.28;
          else if (nx < -0.35 && th !== 0) tone = 0.96;
          if (inSh && nx < 0.35) px32[idx] = WHITE;
          else px32[idx] = tone > THR[ty | (X & 7)] ? WHITE : BLACK;
          fMark[idx] = 2;
        } else if (!fMark[idx]) {
          px32[idx] = BLACK; fMark[idx] = 1;
        }
      }
    }
  }
  const tieL = mkLayer();
  for (let y = Math.round(OY + 32 * K); y <= Math.round(OY + 36 * K); y++) {
    const ly = (y - OY) / K;
    for (let x = Math.round(OX + 24 * K); x <= Math.round(OX + 44 * K); x++) {
      const dx = (x - OX) / K - 34;
      if (Math.abs(dx) > 9.4 && (ly < 32.8 || ly > 35.2)) continue;
      const i = y * S + x;
      tieL.t[i] = (dx > 4 || ly > 35.2) ? 0.18 : dx < -2 ? 0.8 : 0.46; tieL.a[i] = 0;
      if (x < tieL.x0) tieL.x0 = x; if (x > tieL.x1) tieL.x1 = x;
      if (y < tieL.y0) tieL.y0 = y; if (y > tieL.y1) tieL.y1 = y;
    }
  }
  outRim(tieL);
  function makeCap(cy, isTop) {
    const L = mkLayer();
    for (let dy = -Math.round(6 * K); dy <= Math.round(6 * K); dy++) {
      const ldy = dy / K, y = Math.round(OY + cy * K + dy);
      for (let dx = -Math.round(12 * K); dx <= Math.round(12 * K); dx++) {
        const ldx = dx / K;
        if (Math.hypot(ldx / 11.2, ldy / 5.8) > 1.0) continue;
        const th = ((Math.round(ldx) + Math.round(ldy)) & 3) === 0;
        let tone = th ? 0.36 : isTop ? 0.88 : 0.68;
        if (ldy > 2 || ldx > 5) tone = 0.28;
        else if (ldy < -1 && ldx < 3 && !th) tone = 0.96;
        const x = Math.round(OX + 34 * K + dx), i = y * S + x;
        L.t[i] = tone; L.a[i] = 0;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
        if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
    outRim(L);
    return L;
  }
  const topCap = makeCap(15, true), botCap = makeCap(52, false);
  function stamp(L, dyPx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + dyPx; if (Y < 2 || Y >= S - 2) continue;
      const ro = y * S, dro = Y * S, ty = (Y & 7) << 3;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = L.t[i];
        if (v >= 0) px32[dro + x] = L.a[i] === 1 ? BLACK : (v > THR[ty | (x & 7)] ? WHITE : BLACK);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const bounce = Math.sin((t / N) * Math.PI * 2) * 1.4;
    const sheenY = 10 + (t / N) * 48;
    px32.fill(0);
    stamp(topCap, Math.round(-bounce * 0.4 * K));
    stamp(botCap, Math.round(bounce * 0.4 * K));
    drawTube(-1, bounce, sheenY);
    drawTube(1, -bounce * 0.6, sheenY + 6);
    stamp(tieL, 0);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return linen_skein_mono;
},
function(){
const patchwork_felt_mono = (() => {
  // フェルト布の重ね 1bit 12fps 48コマ
  const S = 156, K = 2.38, OX = 0, OY = 0, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const NN = S * S;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function mkLayer() { return { t: new Float32Array(NN).fill(-1), a: new Uint8Array(NN), x0: S, y0: S, x1: -1, y1: -1 }; }
  const dOut = (() => {
    const o = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.3) o.push(dy * S + dx);
    return o;
  })();
  function outRim(L) {
    const t = L.t, at = L.a, e = [];
    for (let y = Math.max(2, L.y0); y <= Math.min(S - 3, L.y1); y++) for (let x = Math.max(2, L.x0); x <= Math.min(S - 3, L.x1); x++) {
      const i = y * S + x;
      if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const i = e[h];
      for (let k = 0; k < dOut.length; k++) {
        const j = i + dOut[k];
        if (j >= S * 2 && j < NN - S * 2 && t[j] < 0) {
          const jx = j % S, jy = (j / S) | 0;
          if (jx >= 2 && jx <= S - 3) {
            t[j] = 0; at[j] = 1;
            if (jx < L.x0) L.x0 = jx; if (jx > L.x1) L.x1 = jx;
            if (jy < L.y0) L.y0 = jy; if (jy > L.y1) L.y1 = jy;
          }
        }
      }
    }
  }
  function addSheet(out, cx, cy, hw, hh, ang, tEdge, tMid, tHi, curl) {
    const L = mkLayer(), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let pass = 1; pass >= 0; pass--) {
      const oy = pass * 3.0;
      const rad = 29;
      for (let dyi = -rad * 2; dyi <= rad * 2; dyi++) {
        const dy = dyi * 0.5;
        for (let dxi = -rad * 2; dxi <= rad * 2; dxi++) {
          const dx = dxi * 0.5;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          const qx = Math.max(0, Math.abs(u) - (hw - 2)), qy = Math.max(0, Math.abs(v) - (hh - 2));
          if (Math.hypot(qx, qy) > 2.2) continue;
          let lift = 0;
          if (curl > 0 && u > hw - 13 && v > hh - 13) lift = Math.max(0, (u + v) - (hw + hh - 13)) * curl * 0.45;
          const X = Math.round(OX + (cx + dx) * K), Y = Math.round(OY + (cy + dy + oy - lift) * K);
          if (X < 3 || X >= S - 3 || Y < 3 || Y >= S - 3) continue;
          let tone = tEdge;
          if (pass === 0) {
            tone = tMid;
            const n = (X * 7 + Y * 13) & 31;
            if (n === 0) tone = tEdge;
            else if (n === 1) tone = tHi;
            if (u < -hw + 2.5 || v < -hh + 2.5) tone = tHi;
            if (lift >= 2 && (u + v) > (hw + hh - 7)) tone = 0.08;
          }
          const i = Y * S + X;
          L.t[i] = tone; L.a[i] = 0;
          if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X;
          if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
        }
      }
    }
    outRim(L);
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * S + x;
      if (L.t[i] >= 0) out[i] = L.a[i] === 1 ? BLACK : (L.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
    }
  }
  // Pre-bake bottom two static felt sheets + 7 curled states for smooth top sheet corner lift
  const bg = new Uint32Array(NN);
  addSheet(bg, 38, 39, 17, 14, 0.22, 0.14, 0.34, 0.56, 0);   // teal dark felt
  addSheet(bg, 32, 33, 17, 14, -0.06, 0.42, 0.72, 0.94, 0);  // mustard bright felt
  const states = [0, 1, 2, 3, 4, 5, 6].map(s => {
    const arr = new Uint32Array(bg);
    addSheet(arr, 27, 27, 17, 14, -0.26, 0.2, 0.48, 0.78, s / 6); // red mid felt lifting corner
    return arr;
  });
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const curl = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2);
    px32.set(states[Math.min(6, Math.round(curl * 6))]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return patchwork_felt_mono;
}
]);
