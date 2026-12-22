window.pixelBatch("3861-mono",[
function(){
const strelitzia_flower_mono = (() => {
  // 極楽鳥花 1bit 12fps 48コマ
  const S = 156, K = 2.22, OX = 3, OY = 4, N = 48;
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
  const fMark = new Uint8Array(NN), touched = new Int32Array(14000);
  function drawBlade(bx, by, len, wid, ang, curve, tDark, tMid, tHi, hasGlint) {
    let tLen = 0;
    const steps = 40;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps, a = ang + curve * f * f;
      const cx = OX + (bx + Math.cos(a) * len * f) * K;
      const cy = OY + (by + Math.sin(a) * len * f) * K;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const hw = wid * Math.sin(Math.pow(f, 0.52) * Math.PI * 0.94) * K;
      const hwO = hw + 2.0, iw = Math.ceil(hwO);
      for (let s = -iw; s <= iw; s++) {
        const as = Math.abs(s);
        const X = Math.round(cx + nx * s), Y = Math.round(cy + ny * s);
        for (let oy = 0; oy <= 1; oy++) for (let ox = 0; ox <= 1; ox++) {
          const px = X + ox, py = Y + oy;
          if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
          const idx = py * S + px;
          if (as <= hw) {
            let c;
            if (hasGlint && f > 0.35 && f < 0.72 && s < -hw * 0.45) c = WHITE;
            else {
              let tone = tMid;
              if (s > hw * 0.35 || f < 0.14) tone = tDark;
              else if (s < -hw * 0.15) tone = tHi;
              c = tone > THR[((py & 7) << 3) | (px & 7)] ? WHITE : BLACK;
            }
            px32[idx] = c;
            if (!fMark[idx]) touched[tLen++] = idx;
            fMark[idx] = 2;
          } else if (!fMark[idx]) {
            px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
          }
        }
      }
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  function drawSpathe(bx, by) {
    let tLen = 0;
    const steps = 54;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const x = OX + (bx + f * 37) * K;
      const y = OY + (by - f * 10 + Math.sin(f * Math.PI) * 1.6) * K;
      const hwTop = ((1 - f) * 5.2 + 0.3) * K;
      const hwBot = ((1 - Math.pow(f, 1.3)) * 5.8 + 0.3) * K;
      const ya = Math.floor(-hwTop - 2.2), yb = Math.ceil(hwBot + 2.2);
      const ix = Math.round(x);
      for (let dy = ya; dy <= yb; dy++) {
        const Y = Math.round(y + dy);
        for (let ox = 0; ox <= 1; ox++) {
          const px = ix + ox;
          if (px < 2 || px >= S - 2 || Y < 2 || Y >= S - 2) continue;
          const idx = Y * S + px;
          if (dy >= -hwTop && dy <= hwBot) {
            let tone = 0.56;
            if (dy < -hwTop + 4.8) tone = f > 0.45 ? 0.34 : 0.2;
            else if (dy > hwBot * 0.38) tone = 0.24;
            else if (dy < 0 && f < 0.55) tone = 0.78;
            if (f > 0.72 && dy < 1.0) tone = 0.4;
            px32[idx] = tone > THR[((Y & 7) << 3) | (px & 7)] ? WHITE : BLACK;
            if (!fMark[idx]) touched[tLen++] = idx;
            fMark[idx] = 2;
          } else if (!fMark[idx]) {
            px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
          }
        }
      }
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  function drawStem(flex) {
    let tLen = 0;
    const y0 = Math.round(OY + 38 * K), y1 = Math.round(OY + 60 * K);
    for (let Y = y0; Y <= y1; Y++) {
      const ly = (Y - OY) / K, f = (60 - ly) / 22;
      const sx = OX + (24 - Math.sin(f * Math.PI * 0.55) * 3.5 + flex * f) * K;
      const r = (2.6 - f * 0.3) * K, rO = r + 2.0;
      for (let dx = -Math.ceil(rO); dx <= Math.ceil(rO); dx++) {
        const px = Math.round(sx + dx);
        if (px < 2 || px >= S - 2) continue;
        const idx = Y * S + px, ad = Math.abs(dx);
        if (ad <= r) {
          const tone = dx < -1 ? 0.76 : dx > 2 ? 0.24 : 0.5;
          px32[idx] = tone > THR[((Y & 7) << 3) | (px & 7)] ? WHITE : BLACK;
          if (!fMark[idx]) touched[tLen++] = idx;
          fMark[idx] = 2;
        } else if (!fMark[idx]) {
          px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
        }
      }
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flex = Math.sin(ph) * 1.6, flap = Math.sin(ph - 0.5) * 0.14;
    px32.fill(0);
    drawStem(flex);
    const hx = 21 + flex, hy = 39 + Math.abs(flex) * 0.25;
    // 3 bright orange upward sepals
    drawBlade(hx + 7, hy - 3, 28, 4.6, -2.05 + flap * 0.7, 0.28, 0.54, 0.78, 0.96, true);
    drawBlade(hx + 12, hy - 4, 30, 5.0, -1.48 - flap * 0.85, 0.20, 0.54, 0.78, 0.96, true);
    drawBlade(hx + 17, hy - 5, 25, 4.5, -1.02 + flap * 0.9, 0.15, 0.54, 0.78, 0.96, true);
    // Deep royal-blue arrowhead petals
    drawBlade(hx + 14, hy - 2, 29, 4.2, -0.58 - flap * 0.95, 0.18, 0.12, 0.28, 0.56, false);
    drawBlade(hx + 16, hy - 1, 22, 3.0, -0.32 - flap * 0.6, 0.10, 0.12, 0.28, 0.56, false);
    drawSpathe(hx, hy);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return strelitzia_flower_mono;
},
function(){
const sundew_plant_mono = (() => {
  // モウセンゴケ 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 2, OY = 2, N = 48;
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
  function dot(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y), ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const X = ix + dx, Y = iy + dy;
      if (X >= 2 && X < S - 2 && Y >= 2 && Y < S - 2) px32[Y * S + X] = c;
    }
  }
  const fMark = new Uint8Array(NN), touched = new Int32Array(12000);
  function drawSpoon(cx, cy, ang, len, curl, dewPh) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pxTip = cx + ca * (len * 0.78), pyTip = cy + sa * (len * 0.78) * 0.80;
    // Tentacles radiating out with sparkling white dew drops on tips
    let tLen = 0;
    const tCount = 5;
    for (let i = 0; i < tCount; i++) {
      const ta = ang + (i - (tCount - 1) / 2) * 0.65;
      const tx0 = pxTip + Math.cos(ta) * 3.8, ty0 = pyTip + Math.sin(ta) * 3.2;
      const tl = 5.8 + (i % 2) * 1.4;
      const ex = tx0 + Math.cos(ta) * tl - ca * curl * 1.8;
      const ey = ty0 + Math.sin(ta) * tl * 0.82 - curl * 1.3;
      const steps = 16;
      for (let k = 0; k <= steps; k++) {
        const g = k / steps;
        const X = OX + (tx0 + (ex - tx0) * g) * K;
        const Y = OY + (ty0 + (ey - ty0) * g) * K;
        dot(X, Y, 2.2, BLACK);
      }
      // Sparkling clear dew pearl!
      const bright = Math.sin(dewPh + i * 1.2) > 0.25;
      const Dx = OX + ex * K, Dy = OY + ey * K;
      dot(Dx, Dy, bright ? 4.3 : 3.6, BLACK);
      dot(Dx, Dy, bright ? 2.8 : 2.1, WHITE);
      if (bright) dot(Dx - 0.8, Dy - 0.8, 1.5, WHITE);
    }
    // Spoon green leaf pad underneath
    const steps = 20;
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const bx = OX + (cx + ca * f * len) * K;
      const by = OY + (cy + sa * f * len * 0.80) * K;
      const r = (f < 0.42 ? 2.0 : (f < 0.96 ? 2.0 + Math.sin(((f - 0.42) / 0.54) * Math.PI * 0.85) * 4.4 : 1.8)) * K;
      const rO = r + 2.0, ir = Math.ceil(rO), r2 = r * r, rO2 = rO * rO;
      const icx = Math.round(bx), icy = Math.round(by);
      for (let dy = -ir; dy <= ir; dy++) {
        const Y = icy + dy;
        if (Y < 2 || Y >= S - 2) continue;
        const ro = Y * S, ddy = Y - by;
        for (let dx = -ir; dx <= ir; dx++) {
          const X = icx + dx;
          if (X < 2 || X >= S - 2) continue;
          const ddx = X - bx, d2 = ddx * ddx + ddy * ddy;
          if (d2 > rO2) continue;
          const idx = ro + X;
          if (d2 <= r2) {
            const tone = (ddy > r * 0.35 || f < 0.25) ? 0.28 : (ddy < -r * 0.2 && ddx < r * 0.2 && f > 0.5) ? 0.78 : 0.54;
            px32[idx] = tone > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK;
            if (!fMark[idx]) touched[tLen++] = idx;
            fMark[idx] = 2;
          } else if (!fMark[idx]) {
            px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
          }
        }
      }
    }
    // Inner dark bristle studs on spoon face
    for (let i = 0; i < 4; i++) {
      const a2 = ang + (i - 1.5) * 0.7;
      const bx = OX + (pxTip + Math.cos(a2) * 2.2) * K;
      const by = OY + (pyTip + Math.sin(a2) * 1.8) * K;
      dot(bx, by, 1.8, BLACK);
      dot(bx - 0.5, by - 0.5, 0.9, WHITE);
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  const leaves = [
    [-1.57, 16.5], [-2.42, 16.5], [-0.72, 16.5],
    [3.12, 17.5], [0.02, 17.5], [2.30, 16.5], [0.84, 16.5], [1.57, 15.0],
  ];
  const cx = 33, cy = 34;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const curl = 0.5 - 0.5 * Math.cos(ph);
    px32.fill(0);
    for (let i = 0; i < leaves.length; i++) drawSpoon(cx, cy, leaves[i][0], leaves[i][1], curl * 0.9, ph + i * 0.9);
    // Compact central rosette heart
    const hx = OX + cx * K, hy = OY + cy * K;
    const rx = 5.2 * K, ry = 4.2 * K;
    for (let dy = -Math.ceil(ry + 2); dy <= Math.ceil(ry + 2); dy++) {
      const Y = Math.round(hy + dy);
      for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx++) {
        const X = Math.round(hx + dx);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.18) continue;
        const tone = dy < 0 ? 0.78 : dy > 2 ? 0.25 : 0.5;
        px32[Y * S + X] = d > 1.0 ? BLACK : (tone > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK);
      }
    }
    dot(hx - 2, hy - 2, 2.0, BLACK);
    dot(hx + 2, hy, 2.0, BLACK);
    dot(hx, hy - 4, 2.2, WHITE);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sundew_plant_mono;
},
function(){
const protea_flower_mono = (() => {
  // キングプロテア 1bit 12fps 48コマ
  const S = 156, K = 2.08, OX = 7, OY = 6, N = 48;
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
  function makeBract(bx, by, len, wid, ang, tipHi) {
    const L = mkLayer(), ca = Math.cos(ang), sa = Math.sin(ang);
    const rad = len + wid + 1;
    const xa = Math.max(3, Math.floor(OX + (bx - rad) * K)), xb = Math.min(S - 4, Math.ceil(OX + (bx + rad) * K));
    const ya = Math.max(3, Math.floor(OY + (by - rad) * K)), yb = Math.min(S - 4, Math.ceil(OY + (by + rad) * K));
    for (let y = ya; y <= yb; y++) {
      const dly = (y - OY) / K - by;
      for (let x = xa; x <= xb; x++) {
        const dlx = (x - OX) / K - bx;
        const u = dlx * ca + dly * sa, v = -dlx * sa + dly * ca;
        if (u < 0 || u > len) continue;
        const f = u / len;
        const hw = wid * (f < 0.55 ? 0.65 + (f / 0.55) * 0.35 : Math.pow(1 - (f - 0.55) / 0.45, 0.78));
        if (Math.abs(v) > hw) continue;
        let tone = 0.56, ink = 0;
        if (Math.abs(v) > hw * 0.62) { tone = tipHi ? 0.94 : 0.78; ink = tipHi && Math.abs(v) > hw * 0.78 ? 2 : 0; }
        else if (f > 0.76) { tone = 0.96; ink = 2; }
        else if ((v > 0.25 && f < 0.6) || f < 0.3) tone = 0.3;
        else if (v < -0.25) tone = 0.72;
        const i = y * S + x;
        L.t[i] = tone; L.a[i] = ink;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
        if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
    outRim(L);
    return { L, ox: OX + bx * K, oy: OY + by * K };
  }
  const stemL = mkLayer();
  for (let y = Math.round(OY + 41 * K); y <= Math.round(OY + 60 * K); y++) {
    for (let x = Math.round(OX + 30.8 * K); x <= Math.round(OX + 37.2 * K); x++) {
      const dx = (x - OX) / K - 34;
      const i = y * S + x;
      stemL.t[i] = dx < -1 ? 0.72 : dx > 1 ? 0.22 : 0.48; stemL.a[i] = 0;
      if (x < stemL.x0) stemL.x0 = x; if (x > stemL.x1) stemL.x1 = x;
      if (y < stemL.y0) stemL.y0 = y; if (y > stemL.y1) stemL.y1 = y;
    }
  }
  outRim(stemL);
  for (const [bx, by, ang, len] of [[31, 52, -2.65, 13], [37, 52, -0.49, 13]]) {
    const lf = mkLayer(), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = Math.round(OY + (by - 12) * K); y <= Math.round(OY + (by + 6) * K); y++) {
      const dly = (y - OY) / K - by;
      for (let x = Math.round(OX + (bx - 15) * K); x <= Math.round(OX + (bx + 15) * K); x++) {
        const dlx = (x - OX) / K - bx;
        const u = dlx * ca + dly * sa, v = -dlx * sa + dly * ca;
        if (u < 0 || u > len) continue;
        const hw = 3.2 * Math.sin(Math.pow(u / len, 0.65) * Math.PI);
        if (Math.abs(v) > hw) continue;
        const i = y * S + x;
        lf.t[i] = v < -0.5 ? 0.74 : v > 1 ? 0.2 : 0.46; lf.a[i] = 0;
        if (x < lf.x0) lf.x0 = x; if (x > lf.x1) lf.x1 = x;
        if (y < lf.y0) lf.y0 = y; if (y > lf.y1) lf.y1 = y;
      }
    }
    outRim(lf);
    for (let y = lf.y0; y <= lf.y1; y++) for (let x = lf.x0; x <= lf.x1; x++) {
      const i = y * S + x;
      if (lf.t[i] >= 0) {
        stemL.t[i] = lf.t[i]; stemL.a[i] = lf.a[i];
        if (x < stemL.x0) stemL.x0 = x; if (x > stemL.x1) stemL.x1 = x;
        if (y < stemL.y0) stemL.y0 = y; if (y > stemL.y1) stemL.y1 = y;
      }
    }
  }
  const backB = [
    [makeBract(28, 36, 26, 4.6, -1.88, true), -0.6],
    [makeBract(34, 34, 27, 4.8, -1.57, true), 0],
    [makeBract(40, 36, 26, 4.6, -1.26, true), 0.6],
    [makeBract(25, 39, 25, 4.8, -2.35, true), -1.1],
    [makeBract(43, 39, 25, 4.8, -0.79, true), 1.1],
  ];
  const frontB = [
    [makeBract(24, 42, 19, 4.5, -2.18, false), -0.85],
    [makeBract(44, 42, 19, 4.5, -0.96, false), 0.85],
    [makeBract(29, 43, 16, 4.6, -1.78, true), -0.35],
    [makeBract(39, 43, 16, 4.6, -1.36, true), 0.35],
    [makeBract(34, 44, 15, 5.2, -1.57, true), 0],
  ];
  // Calyx base
  const calyxL = mkLayer();
  for (let y = Math.round(OY + 39 * K); y <= Math.round(OY + 44.5 * K); y++) {
    const dy = (y - OY) / K - 39, hw = 10 - dy * 1.4;
    for (let x = Math.round(OX + (34 - hw) * K); x <= Math.round(OX + (34 + hw) * K); x++) {
      const dx = (x - OX) / K - 34, i = y * S + x;
      calyxL.t[i] = dx < -1 ? 0.72 : dx > 3 ? 0.32 : 0.54; calyxL.a[i] = 0;
      if (x < calyxL.x0) calyxL.x0 = x; if (x > calyxL.x1) calyxL.x1 = x;
      if (y < calyxL.y0) calyxL.y0 = y; if (y > calyxL.y1) calyxL.y1 = y;
    }
  }
  outRim(calyxL);
  // Pre-baked snowy white dome (normal & glowing pulse)
  function makeDome(glow) {
    const L = mkLayer();
    for (let y = Math.round(OY + 17 * K); y <= Math.round(OY + 40 * K); y++) {
      const dy = (y - OY) / K - 29;
      for (let x = Math.round(OX + 21 * K); x <= Math.round(OX + 47 * K); x++) {
        const dx = (x - OX) / K - 34;
        const fl = 1 + 0.08 * Math.sin(Math.atan2(dy, dx) * 11);
        const d = Math.hypot(dx / (11.5 * fl), dy / (10.5 * fl));
        if (d > 1.0) continue;
        let tone = 0.88, ink = 0;
        if (d > 0.78 && dy > 2) tone = 0.62;
        else if (glow && d < 0.55) { tone = 1; ink = 2; }
        else if (dy < -2 && d < 0.78) { tone = 1; ink = 2; }
        if (((Math.round(dx * 7) + Math.round(dy * 11)) & 7) === 0 && dy < 3) { tone = 1; ink = 2; }
        const i = y * S + x;
        L.t[i] = tone; L.a[i] = ink;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
        if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
    outRim(L);
    return L;
  }
  const domes = [makeDome(false), makeDome(true)];

  function stampStatic(L) {
    const lt = L.t, la = L.a;
    for (let y = L.y0; y <= L.y1; y++) {
      const ro = y * S, ty = (y & 7) << 3;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = lt[i];
        if (v < 0) continue;
        px32[i] = la[i] === 1 ? BLACK : la[i] === 2 ? WHITE : (v > THR[ty | (x & 7)] ? WHITE : BLACK);
      }
    }
  }
  function stampRot(L, ang, px0, py0) {
    if (Math.abs(ang) < 0.002) { stampStatic(L); return; }
    const lt = L.t, la = L.a, ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - px0, cy = (k & 2 ? L.y1 : L.y0) - py0;
      const X = px0 + cx * ca - cy * sa, Y = py0 + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    for (let Y = ya; Y <= yb; Y++) {
      const ry = Y - py0, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = xa; X <= xb; X++) {
        const rx = X - px0;
        const sx = Math.round(px0 + rx * ca + ry * sa);
        const sy = Math.round(py0 - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        px32[dro + X] = la[i] === 1 ? BLACK : la[i] === 2 ? WHITE : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const open = (0.5 - 0.5 * Math.cos(ph)) * 0.16;
    px32.fill(0);
    stampStatic(stemL);
    for (const [b, mul] of backB) stampRot(b.L, open * mul, b.ox, b.oy);
    stampStatic(domes[Math.sin(ph) > 0.25 ? 1 : 0]);
    for (const [b, mul] of frontB) stampRot(b.L, open * mul, b.ox, b.oy);
    stampStatic(calyxL);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return protea_flower_mono;
},
function(){
const blue_poppy_mono = (() => {
  // ヒマラヤの青いケシ 1bit 12fps 48コマ
  const S = 156, K = 2.26, OX = 4, OY = 4, N = 48;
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
  function makePetal(ang, rx, ry) {
    const L = mkLayer(), ca = Math.cos(ang), sa = Math.sin(ang);
    const ox = OX + 33 * K, oy = OY + 26 * K, rad = Math.ceil(Math.max(rx, ry) * 1.68 * K);
    const xa = Math.max(3, Math.floor(ox - rad)), xb = Math.min(S - 4, Math.ceil(ox + rad));
    const ya = Math.max(3, Math.floor(oy - rad)), yb = Math.min(S - 4, Math.ceil(oy + rad));
    for (let y = ya; y <= yb; y++) {
      const dy = (y - oy) / K;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - ox) / K;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        const cr = 1 + 0.08 * Math.sin(Math.atan2(v, u) * 7);
        const d = Math.hypot((u - rx * 0.62) / (rx * cr), v / (ry * cr));
        if (d > 1.0) continue;
        let tone = 0.68, ink = 0;
        if (u < rx * 0.35) tone = 0.42;
        else if (d > 0.74 && dy < 4) { tone = 1; ink = 2; }
        else if (u > rx * 0.65 || v < -ry * 0.1) tone = 0.86;
        // Delicate papery crinkle veins
        if (u > 3 && Math.abs(v) / (u + 1) > 0.18 && Math.abs(Math.sin(Math.atan2(v, u) * 6)) < 0.10) {
          tone = u > rx * 0.7 ? 0.88 : 0.38;
        }
        const i = y * S + x;
        L.t[i] = tone; L.a[i] = ink;
        if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
        if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
      }
    }
    outRim(L);
    return L;
  }
  const petals = [
    [makePetal(-Math.PI * 0.5, 14.5, 13.0), 0.04],
    [makePetal(Math.PI + 0.15, 14.5, 12.2), 0.05],
    [makePetal(-0.15, 14.5, 12.2), 0.05],
    [makePetal(Math.PI * 0.5, 13.5, 12.8), 0.03],
  ];
  const fMark = new Uint8Array(NN), touched = new Int32Array(8000);
  function drawStem(sway) {
    let tLen = 0;
    for (let y = Math.round(OY + 29 * K); y <= Math.round(OY + 58 * K); y++) {
      const f = (58 - (y - OY) / K) / 29;
      const sx = OX + (33 + sway * f * f) * K;
      for (let dx = -4; dx <= 4; dx++) {
        const px = Math.round(sx + dx);
        if (px < 2 || px >= S - 2) continue;
        const idx = y * S + px, ad = Math.abs(dx);
        if (ad <= 2.4) {
          const tone = dx < 0 ? 0.78 : dx > 1 ? 0.22 : 0.5;
          px32[idx] = tone > THR[((y & 7) << 3) | (px & 7)] ? WHITE : BLACK;
          if (!fMark[idx]) touched[tLen++] = idx; fMark[idx] = 2;
        } else if (!fMark[idx]) {
          px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
        }
      }
    }
    for (const [x0, y0, sgn] of [[32 + sway * 0.1, 49, -1], [34 + sway * 0.15, 46, 1]]) {
      for (let k = 0; k <= 20; k++) {
        const g = k / 20, hw = Math.sin(g * Math.PI) * 2.2 * K;
        const bx = OX + (x0 + sgn * g * 8.2) * K, by = OY + (y0 - g * 4.5) * K;
        for (let s = -Math.ceil(hw + 2); s <= Math.ceil(hw + 2); s++) {
          const X = Math.round(bx), Y = Math.round(by + s);
          if (X < 2 || X >= S - 2 || Y < 2 || Y >= S - 2) continue;
          const idx = Y * S + X;
          if (Math.abs(s) <= hw) {
            px32[idx] = (s < 0 ? 0.76 : 0.24) > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK;
            if (!fMark[idx]) touched[tLen++] = idx; fMark[idx] = 2;
          } else if (!fMark[idx]) {
            px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
          }
        }
      }
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  const ox0 = OX + 33 * K, oy0 = OY + 26 * K;
  function stampRot(L, ang, dxPx, dyPx) {
    const lt = L.t, la = L.a, ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? L.x1 : L.x0) - ox0, cy = (k & 2 ? L.y1 : L.y0) - oy0;
      const X = ox0 + dxPx + cx * ca - cy * sa, Y = oy0 + dyPx + cx * sa + cy * ca;
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const xa = Math.max(2, Math.floor(a)), xb = Math.min(S - 3, Math.ceil(e));
    const ya = Math.max(2, Math.floor(b)), yb = Math.min(S - 3, Math.ceil(f));
    for (let Y = ya; Y <= yb; Y++) {
      const ry = Y - oy0 - dyPx, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = xa; X <= xb; X++) {
        const rx = X - ox0 - dxPx;
        const sx = Math.round(ox0 + rx * ca + ry * sa), sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        px32[dro + X] = la[i] === 1 ? BLACK : la[i] === 2 ? WHITE : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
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
    const sway = Math.sin(ph) * 2.1;
    const spark = Math.sin(ph + 0.5) > 0.45;
    px32.fill(0);
    drawStem(sway);
    const dxPx = Math.round(sway * K), dyPx = Math.round(Math.abs(sway) * 0.25 * K);
    for (const [L, mul] of petals) stampRot(L, sway * mul, dxPx, dyPx);
    // Golden stamen crown
    const hx = ox0 + dxPx, hy = oy0 + dyPx;
    const rO = 5.0 * K + 2.0, ir = Math.ceil(rO);
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      const d = Math.hypot(dx, dy) / K;
      if (d > 5.0 + 0.9) continue;
      const X = Math.round(hx + dx), Y = Math.round(hy + dy);
      if (d > 5.0) px32[Y * S + X] = BLACK;
      else if (d < 2.1) px32[Y * S + X] = 0.22 > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK;
      else if (d > 3.6) px32[Y * S + X] = spark ? WHITE : (0.88 > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK);
      else px32[Y * S + X] = ((dx + dy) & 1) ? WHITE : BLACK;
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const sx = hx + Math.cos(a) * 6.0 * K, sy = hy + Math.sin(a) * 5.6 * K;
      dot(sx, sy, 2.8, BLACK);
      dot(sx, sy, spark && i % 2 === 0 ? 1.8 : 1.3, WHITE);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blue_poppy_mono;
},
function(){
const edelweiss_flower_mono = (() => {
  // エーデルワイス 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 3, OY = 3, N = 48;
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
  // Pre-bake 9-pointed woolly white edelweiss head with per-pixel distance `f` for silver edge wave
  const headL = mkLayer();
  const fMap = new Float32Array(NN).fill(-1);
  const ox0 = OX + 33 * K, oy0 = OY + 28 * K;
  const bracts = [
    [-1.57, 20, 4.5], [-2.25, 18, 4.1], [-0.90, 21, 4.4],
    [-2.90, 22, 4.6], [-0.25, 20, 4.2], [2.55, 17, 4.0],
    [0.52, 18, 4.2], [1.92, 19, 4.4], [1.18, 17, 4.0],
  ];
  for (let bi = 0; bi < bracts.length; bi++) {
    const [ang, len, wid] = bracts[bi];
    const ca = Math.cos(ang), sa = Math.sin(ang), rad = (len + wid + 2) * K;
    const bL = mkLayer();
    const xa = Math.max(3, Math.floor(ox0 - rad)), xb = Math.min(S - 4, Math.ceil(ox0 + rad));
    const ya = Math.max(3, Math.floor(oy0 - rad)), yb = Math.min(S - 4, Math.ceil(oy0 + rad));
    for (let y = ya; y <= yb; y++) {
      const dy = (y - oy0) / K;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - ox0) / K;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if (u < 0 || u > len) continue;
        const f = u / len, fuzz = 1 + 0.08 * Math.sin(f * 18);
        const hw = wid * Math.sin(Math.pow(f, 0.6) * Math.PI) * fuzz;
        if (Math.abs(v) > hw) continue;
        let tone = 0.94;
        if (v > hw * 0.42 || f < 0.22) tone = 0.62;
        else if (v > 0.2) tone = 0.8;
        const i = y * S + x;
        bL.t[i] = tone; bL.a[i] = f > 0.85 ? 2 : 0;
        if (x < bL.x0) bL.x0 = x; if (x > bL.x1) bL.x1 = x;
        if (y < bL.y0) bL.y0 = y; if (y > bL.y1) bL.y1 = y;
        fMap[i] = f - (bi % 3) * 0.12 + (Math.abs(v) > hw * 0.35 ? 10 : 0);
      }
    }
    outRim(bL);
    for (let y = bL.y0; y <= bL.y1; y++) for (let x = bL.x0; x <= bL.x1; x++) {
      const i = y * S + x;
      if (bL.t[i] >= 0) {
        headL.t[i] = bL.t[i]; headL.a[i] = bL.a[i];
        if (x < headL.x0) headL.x0 = x; if (x > headL.x1) headL.x1 = x;
        if (y < headL.y0) headL.y0 = y; if (y > headL.y1) headL.y1 = y;
      }
    }
  }
  // Golden floret center cluster
  for (const [ox, oy, r] of [[0, 0, 3.8], [-4.2, 1.0, 2.8], [4.2, 0.8, 2.8], [-2.0, -3.5, 2.5], [2.4, -3.2, 2.5], [0, 3.5, 2.6]]) {
    const fl = mkLayer(), cx = ox0 + ox * K, cy = oy0 + oy * K, rr = r * K;
    for (let dy = -Math.ceil(rr + 1); dy <= Math.ceil(rr + 1); dy++) for (let dx = -Math.ceil(rr + 1); dx <= Math.ceil(rr + 1); dx++) {
      if (Math.hypot(dx, dy) > rr) continue;
      const x = Math.round(cx + dx), y = Math.round(cy + dy), i = y * S + x;
      fl.t[i] = (dx > rr * 0.3 || dy > rr * 0.35) ? 0.34 : (dx < 0 && dy < 0 ? 0.92 : 0.62);
      fl.a[i] = 0; fMap[i] = -1;
      if (x < fl.x0) fl.x0 = x; if (x > fl.x1) fl.x1 = x;
      if (y < fl.y0) fl.y0 = y; if (y > fl.y1) fl.y1 = y;
    }
    outRim(fl);
    for (let y = fl.y0; y <= fl.y1; y++) for (let x = fl.x0; x <= fl.x1; x++) {
      const i = y * S + x;
      if (fl.t[i] >= 0) { headL.t[i] = fl.t[i]; headL.a[i] = fl.a[i]; }
    }
  }
  const fMark = new Uint8Array(NN), touched = new Int32Array(6000);
  function drawStem(sway) {
    let tLen = 0;
    for (let y = Math.round(OY + 37 * K); y <= Math.round(OY + 58 * K); y++) {
      const f = (58 - (y - OY) / K) / 21;
      const sx = OX + (33 + sway * 0.6 * f) * K;
      for (let dx = -4; dx <= 4; dx++) {
        const px = Math.round(sx + dx), idx = y * S + px, ad = Math.abs(dx);
        if (ad <= 2.4) {
          px32[idx] = (dx < 0 ? 0.78 : dx > 1 ? 0.28 : 0.54) > THR[((y & 7) << 3) | (px & 7)] ? WHITE : BLACK;
          if (!fMark[idx]) touched[tLen++] = idx; fMark[idx] = 2;
        } else if (!fMark[idx]) {
          px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
        }
      }
    }
    for (const [x0, y0, sgn] of [[32, 52, -1], [34, 49, 1]]) {
      for (let k = 0; k <= 24; k++) {
        const g = k / 24, hw = Math.sin(g * Math.PI) * 1.9 * K;
        const bx = OX + (x0 + sgn * g * 10.8) * K, by = OY + (y0 - g * 5.2) * K;
        for (let s = -Math.ceil(hw + 2); s <= Math.ceil(hw + 2); s++) {
          const X = Math.round(bx), Y = Math.round(by + s), idx = Y * S + X;
          if (Math.abs(s) <= hw) {
            px32[idx] = (s < 0 ? 0.78 : 0.28) > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK;
            if (!fMark[idx]) touched[tLen++] = idx; fMark[idx] = 2;
          } else if (!fMark[idx]) {
            px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
          }
        }
      }
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.4, silverPos = (t / N) * 1.4 - 0.15;
    px32.fill(0);
    drawStem(sway);
    const dxPx = Math.round(sway * K), dyPx = Math.round(Math.abs(sway) * 0.2 * K);
    const ang = sway * 0.035, ca = Math.cos(ang), sa = Math.sin(ang);
    const lt = headL.t, la = headL.a;
    const xa = Math.max(2, headL.x0 + dxPx - 4), xb = Math.min(S - 3, headL.x1 + dxPx + 4);
    const ya = Math.max(2, headL.y0 + dyPx - 4), yb = Math.min(S - 3, headL.y1 + dyPx + 4);
    for (let Y = ya; Y <= yb; Y++) {
      const ry = Y - oy0 - dyPx, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = xa; X <= xb; X++) {
        const rx = X - ox0 - dxPx;
        const sx = Math.round(ox0 + rx * ca + ry * sa), sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < headL.x0 || sx > headL.x1 || sy < headL.y0 || sy > headL.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        if (la[i] === 1) { px32[dro + X] = BLACK; continue; }
        if (la[i] === 2) { px32[dro + X] = WHITE; continue; }
        let tv = v;
        const fm = fMap[i];
        if (fm >= 10) { if (Math.abs((fm - 10) - silverPos) < 0.16) { px32[dro + X] = WHITE; continue; } }
        else if (fm >= 0 && Math.abs(fm - silverPos) < 0.24 && tv < 0.94) tv = 0.94;
        px32[dro + X] = tv > THR[ty | (X & 7)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return edelweiss_flower_mono;
},
function(){
const plumeria_flower_mono = (() => {
  // プルメリア 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = 3, OY = 3, N = 48;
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
  const ox0 = OX + 32 * K, oy0 = OY + 32 * K;
  function buildBloom(wp) {
    const L = mkLayer();
    for (let p = 0; p < 5; p++) {
      const ang = -Math.PI * 0.5 + p * (Math.PI * 2 / 5);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const pcx = ca * 13.8 - sa * 1.8, pcy = sa * 13.8 + ca * 1.8;
      const rx = 12.2, ry = 9.2;
      const pL = mkLayer();
      for (let y = 10; y < S - 10; y++) {
        const dy = (y - oy0) / K;
        for (let x = 10; x < S - 10; x++) {
          const dx = (x - ox0) / K;
          const ox = dx - pcx, oy = dy - pcy;
          const u = ox * ca + oy * sa, v = -ox * sa + oy * ca;
          const d = Math.hypot(u / (u > 0 ? rx : rx * 1.25), v / ry);
          if (d > 1.0) continue;
          const dc = Math.hypot(dx, dy);
          let tone = 0.98, ink = 2;
          if (dc < 3.6) { tone = 0.28; ink = 0; }
          else if (dc < 6.8 + wp * 1.0) { tone = 0.56; ink = 0; }
          else if (dc < 10.6 + wp * 1.1) { tone = 0.76; ink = 0; }
          else if (dc < 14.0 + wp * 1.0) { tone = 0.90; ink = 0; }
          else if (v > ry * 0.45) { tone = 0.68; ink = 0; }
          else if (v > ry * 0.15) { tone = 0.88; ink = 0; }
          if (dy > 13 && ink === 2) { tone = 0.90; ink = 0; }
          const i = y * S + x;
          pL.t[i] = tone; pL.a[i] = ink;
          if (x < pL.x0) pL.x0 = x; if (x > pL.x1) pL.x1 = x;
          if (y < pL.y0) pL.y0 = y; if (y > pL.y1) pL.y1 = y;
        }
      }
      outRim(pL);
      for (let y = pL.y0; y <= pL.y1; y++) for (let x = pL.x0; x <= pL.x1; x++) {
        const i = y * S + x;
        if (pL.t[i] >= 0) {
          L.t[i] = pL.t[i]; L.a[i] = pL.a[i];
          if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
          if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
        }
      }
    }
    return L;
  }
  const states = [buildBloom(0.0), buildBloom(0.5), buildBloom(1.0)];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    const wp = 0.5 + 0.5 * Math.sin(ph * 2);
    const L = states[wp > 0.67 ? 2 : wp > 0.33 ? 1 : 0];
    px32.fill(0);
    const ca = Math.cos(tilt), sa = Math.sin(tilt), lt = L.t, la = L.a;
    const xa = Math.max(2, L.x0 - 6), xb = Math.min(S - 3, L.x1 + 6);
    const ya = Math.max(2, L.y0 - 6), yb = Math.min(S - 3, L.y1 + 6);
    for (let Y = ya; Y <= yb; Y++) {
      const ry = Y - oy0, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = xa; X <= xb; X++) {
        const rx = X - ox0;
        const sx = Math.round(ox0 + rx * ca + ry * sa), sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        px32[dro + X] = la[i] === 1 ? BLACK : la[i] === 2 ? WHITE : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plumeria_flower_mono;
},
function(){
const cosmos_flower_mono = (() => {
  // コスモス 1bit 12fps 48コマ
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
  const ox0 = OX + 34 * K, oy0 = OY + 26 * K;
  const headL = mkLayer();
  for (let i = 0; i < 8; i++) {
    const ang = -Math.PI * 0.5 + i * (Math.PI * 2 / 8);
    const len = 17.5 + (i % 2) * 0.8, wid = 5.4;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pL = mkLayer(), rad = Math.ceil((len + wid + 2) * K);
    const xa = Math.max(3, Math.floor(ox0 - rad)), xb = Math.min(S - 4, Math.ceil(ox0 + rad));
    const ya = Math.max(3, Math.floor(oy0 - rad)), yb = Math.min(S - 4, Math.ceil(oy0 + rad));
    for (let y = ya; y <= yb; y++) {
      const dy = (y - oy0) / K;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - ox0) / K;
        const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if (u < 1 || u > len) continue;
        const f = u / len;
        const hw = wid * (0.35 + 0.65 * Math.pow(f, 0.55)) * (f > 0.85 ? 1 - (f - 0.85) * 1.4 : 1);
        if (Math.abs(v) > hw) continue;
        if (f > 0.87 && Math.abs(v) < 1.1) continue; // crisp tip notch
        let tone = 0.72, ink = 0;
        if (f < 0.25 || v > hw * 0.45) tone = 0.48;
        else if (f > 0.72) { tone = 0.96; ink = 2; }
        else if (v < -hw * 0.1) tone = 0.86;
        if (Math.abs(v) < 0.42 && f > 0.28 && f < 0.78) tone = 0.34;
        const idx = y * S + x;
        pL.t[idx] = tone; pL.a[idx] = ink;
        if (x < pL.x0) pL.x0 = x; if (x > pL.x1) pL.x1 = x;
        if (y < pL.y0) pL.y0 = y; if (y > pL.y1) pL.y1 = y;
      }
    }
    outRim(pL);
    for (let y = pL.y0; y <= pL.y1; y++) for (let x = pL.x0; x <= pL.x1; x++) {
      const idx = y * S + x;
      if (pL.t[idx] >= 0) {
        headL.t[idx] = pL.t[idx]; headL.a[idx] = pL.a[idx];
        if (x < headL.x0) headL.x0 = x; if (x > headL.x1) headL.x1 = x;
        if (y < headL.y0) headL.y0 = y; if (y > headL.y1) headL.y1 = y;
      }
    }
  }
  // Center disc
  const cr = 5.0 * K;
  const cL = mkLayer();
  for (let dy = -Math.ceil(cr); dy <= Math.ceil(cr); dy++) for (let dx = -Math.ceil(cr); dx <= Math.ceil(cr); dx++) {
    const d = Math.hypot(dx, dy);
    if (d > cr) continue;
    const x = Math.round(ox0 + dx), y = Math.round(oy0 + dy), idx = y * S + x;
    let tone = 0.62;
    if (dx > 4 || dy > 4) tone = 0.3;
    else if (dx < -1 && dy < -1) tone = 0.94;
    else if (((dx + dy) & 1) === 0 && d < cr * 0.7) tone = 0.88;
    cL.t[idx] = tone; cL.a[idx] = 0;
    if (x < cL.x0) cL.x0 = x; if (x > cL.x1) cL.x1 = x;
    if (y < cL.y0) cL.y0 = y; if (y > cL.y1) cL.y1 = y;
  }
  outRim(cL);
  for (let y = cL.y0; y <= cL.y1; y++) for (let x = cL.x0; x <= cL.x1; x++) {
    const idx = y * S + x;
    if (cL.t[idx] >= 0) { headL.t[idx] = cL.t[idx]; headL.a[idx] = cL.a[idx]; }
  }
  const fMark = new Uint8Array(NN), touched = new Int32Array(6000);
  function dot(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y), ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const X = ix + dx, Y = iy + dy;
      if (X >= 2 && X < S - 2 && Y >= 2 && Y < S - 2) px32[Y * S + X] = c;
    }
  }
  function drawStem(sway) {
    let tLen = 0;
    for (let y = Math.round(OY + 29 * K); y <= Math.round(OY + 60 * K); y++) {
      const f = (60 - (y - OY) / K) / 31;
      const sx = OX + (34 + sway * f * f) * K;
      for (let dx = -4; dx <= 4; dx++) {
        const px = Math.round(sx + dx), idx = y * S + px, ad = Math.abs(dx);
        if (ad <= 2.1) {
          px32[idx] = (dx < 0 ? 0.78 : dx > 1 ? 0.24 : 0.5) > THR[((y & 7) << 3) | (px & 7)] ? WHITE : BLACK;
          if (!fMark[idx]) touched[tLen++] = idx; fMark[idx] = 2;
        } else if (!fMark[idx]) {
          px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
        }
      }
    }
    const twigs = [[33 + sway * 0.12, 52, -2.5, 9], [34 + sway * 0.18, 49, -0.6, 9], [33 + sway * 0.25, 45, -2.4, 7]];
    for (const [tx, ty, a, l] of twigs) {
      for (let k = 0; k <= l * 2; k++) {
        const d = k * 0.5;
        dot(OX + (tx + Math.cos(a) * d) * K, OY + (ty + Math.sin(a) * d) * K, 2.0, BLACK);
        if (d > 3 && k % 6 === 0) dot(OX + (tx + Math.cos(a) * d) * K, OY + (ty + Math.sin(a) * d - 2) * K, 1.8, BLACK);
      }
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 4.2;
    px32.fill(0);
    drawStem(sway);
    const dxPx = Math.round(sway * K), dyPx = Math.round(Math.abs(sway) * 0.35 * K);
    const ang = sway * 0.045, ca = Math.cos(ang), sa = Math.sin(ang);
    const lt = headL.t, la = headL.a;
    const xa = Math.max(2, headL.x0 + dxPx - 10), xb = Math.min(S - 3, headL.x1 + dxPx + 10);
    const ya = Math.max(2, headL.y0 + dyPx - 10), yb = Math.min(S - 3, headL.y1 + dyPx + 10);
    for (let Y = ya; Y <= yb; Y++) {
      const ry = Y - oy0 - dyPx, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = xa; X <= xb; X++) {
        const rx = X - ox0 - dxPx;
        const sx = Math.round(ox0 + rx * ca + ry * sa), sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < headL.x0 || sx > headL.x1 || sy < headL.y0 || sy > headL.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        px32[dro + X] = la[i] === 1 ? BLACK : la[i] === 2 ? WHITE : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cosmos_flower_mono;
},
function(){
const anthurium_flower_mono = (() => {
  // アンスリウム 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = -2, OY = 1, N = 48;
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
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 4.5) o.push(dy * S + dx);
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
  const ox0 = OX + 34 * K, oy0 = OY + 29 * K;
  const heartL = mkLayer();
  const sheenCoord = new Float32Array(NN).fill(-9);
  for (let y = Math.round(OY + 3 * K); y <= Math.round(OY + 57 * K); y++) {
    const dy = (y - oy0) / K;
    for (let x = Math.round(OX + 10 * K); x <= Math.round(OX + 58 * K); x++) {
      const dx = (x - ox0) / K;
      const v = (dx * Math.cos(-0.06) + dy * Math.sin(-0.06)) / 20.0;
      const u = (-dx * Math.sin(-0.06) + dy * Math.cos(-0.06)) / 20.0;
      const tt = u + 0.55;
      if (tt < 0 || tt > 1.72) continue;
      if (tt < 0.56) {
        const av = Math.abs(v), q = (av - 0.36) / 0.44;
        if (q * q + ((tt - 0.42) / 0.42) ** 2 > 1.0) continue;
        if (av < 0.08 && tt < 0.22) continue;
      } else {
        const s = (tt - 0.56) / 1.16;
        if (Math.abs(v) > 0.80 * Math.pow(1 - s, 0.78)) continue;
      }
      const ed = Math.abs(v);
      let tone = 0.44, ink = 0;
      if (tt > 1.18 || v > 0.42) tone = 0.18;
      else if (v > 0.16 || tt > 0.92) tone = 0.32;
      else if (v < -0.22 && tt < 0.78) tone = 0.64;
      if (ed < 0.05 && tt > 0.28 && tt < 1.38) { tone = 0; ink = 1; }
      else if (Math.sin(tt * 7.5 - ed * 4.5) > 0.75 && ed > 0.12 && ed < 0.62 && tt > 0.35 && tt < 1.0) tone = v < 0 ? 0.68 : 0.24;
      if (v < -0.24 && v > -0.48 && tt > 0.28 && tt < 0.55) { tone = 1; ink = 2; }
      const i = y * S + x;
      heartL.t[i] = tone; heartL.a[i] = ink;
      if (v < 0.35 && tt > 0.22 && tt < 1.25) sheenCoord[i] = tt * 0.68 + v * 0.52;
      if (x < heartL.x0) heartL.x0 = x; if (x > heartL.x1) heartL.x1 = x;
      if (y < heartL.y0) heartL.y0 = y; if (y > heartL.y1) heartL.y1 = y;
    }
  }
  outRim(heartL);
  // Pre-bake slender golden bumpy spadix
  const spL = mkLayer();
  for (let k = 0; k <= 48; k++) {
    const f = k / 48;
    const cx = OX + (33 + f * 15) * K;
    const cy = OY + (26 - f * 14 - Math.sin(f * Math.PI) * 2.2) * K;
    const r = (f < 0.85 ? 2.4 - f * 0.5 : 1.5) * K;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy++) for (let dx = -ir; dx <= ir; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const x = Math.round(cx + dx), y = Math.round(cy + dy), i = y * S + x;
      let tone = 0.78;
      if (dx > r * 0.3 || dy > r * 0.3) tone = 0.44;
      else if (dx < -r * 0.2 && dy < -r * 0.2) tone = 0.96;
      if (((k + dx + dy) & 3) === 0 && tone < 0.9) tone = 0.42;
      spL.t[i] = tone; spL.a[i] = 0;
      if (x < spL.x0) spL.x0 = x; if (x > spL.x1) spL.x1 = x;
      if (y < spL.y0) spL.y0 = y; if (y > spL.y1) spL.y1 = y;
    }
  }
  outRim(spL);
  const fMark = new Uint8Array(NN), touched = new Int32Array(3000);
  function drawStem(tilt) {
    let tLen = 0;
    for (let y = Math.round(OY + 39 * K); y <= Math.round(OY + 60 * K); y++) {
      const f = ((y - OY) / K - 39) / 21;
      const sx = OX + (35 - f * 2.5 + tilt * 8) * K;
      for (let dx = -7; dx <= 7; dx++) {
        const px = Math.round(sx + dx), idx = y * S + px, ad = Math.abs(dx);
        if (ad <= 4.7) {
          px32[idx] = (dx < 0 ? 0.76 : dx > 2 ? 0.22 : 0.48) > THR[((y & 7) << 3) | (px & 7)] ? WHITE : BLACK;
          if (!fMark[idx]) touched[tLen++] = idx; fMark[idx] = 2;
        } else if (!fMark[idx]) {
          px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
        }
      }
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.08, sheenPos = (t / N) * 1.9 - 0.35;
    px32.fill(0);
    drawStem(tilt);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const lt = heartL.t, la = heartL.a;
    for (let Y = Math.max(2, heartL.y0 - 6); Y <= Math.min(S - 3, heartL.y1 + 6); Y++) {
      const ry = Y - oy0, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = Math.max(2, heartL.x0 - 6); X <= Math.min(S - 3, heartL.x1 + 6); X++) {
        const rx = X - ox0;
        const sx = Math.round(ox0 + rx * ca + ry * sa), sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < heartL.x0 || sx > heartL.x1 || sy < heartL.y0 || sy > heartL.y1) continue;
        const i = sy * S + sx, v = lt[i];
        if (v < 0) continue;
        if (la[i] === 1) { px32[dro + X] = BLACK; continue; }
        if (la[i] === 2) { px32[dro + X] = WHITE; continue; }
        const sc = sheenCoord[i];
        if (sc > -5 && Math.abs(sc - sheenPos) < 0.12) { px32[dro + X] = WHITE; continue; }
        const tv = (sc > -5 && Math.abs(sc - sheenPos) < 0.22) ? 0.88 : v;
        px32[dro + X] = tv > THR[ty | (X & 7)] ? WHITE : BLACK;
      }
    }
    const dxS = Math.round(tilt * 6 * K);
    const st = spL.t, sa2 = spL.a;
    for (let y = spL.y0; y <= spL.y1; y++) {
      const ro = y * S, ty = (y & 7) << 3;
      for (let x = spL.x0; x <= spL.x1; x++) {
        const i = ro + x, v = st[i];
        if (v < 0) continue;
        const X = x + dxS;
        if (X >= 2 && X < S - 2) px32[ro + X] = sa2[i] === 1 ? BLACK : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return anthurium_flower_mono;
},
function(){
const lupine_flower_mono = (() => {
  // ルピナス 1bit 12fps 48コマ
  const S = 156, K = 2.26, OX = 1, OY = 3, N = 48;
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
  // Pre-build floret list matching 16bit spire
  const florets = [];
  const rows = 13;
  for (let r = 0; r < rows; r++) {
    const f = r / (rows - 1);
    const fy = 48 - f * 37;
    const halfSpan = (1 - f * 0.85) * 9.5;
    const count = r > 10 ? 1 : r > 7 ? 2 : r > 4 ? 3 : 4;
    for (let i = 0; i < count; i++) {
      const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      florets.push([u * halfSpan, fy + (i % 2 === 0 ? -0.6 : 0.9), (3.2 - f * 0.9) * K, Math.pow(f, 1.45), fy]);
    }
  }
  const fMark = new Uint8Array(NN), touched = new Int32Array(12000);
  function drawStem(sway) {
    let tLen = 0;
    for (let y = Math.round(OY + 36 * K); y <= Math.round(OY + 60 * K); y++) {
      const f = (60 - (y - OY) / K) / 24;
      const sx = OX + (34 + sway * f * 0.25) * K;
      for (let dx = -7; dx <= 7; dx++) {
        const px = Math.round(sx + dx), idx = y * S + px, ad = Math.abs(dx);
        if (ad <= 4.6) {
          px32[idx] = (dx < 0 ? 0.78 : dx > 2 ? 0.22 : 0.5) > THR[((y & 7) << 3) | (px & 7)] ? WHITE : BLACK;
          if (!fMark[idx]) touched[tLen++] = idx; fMark[idx] = 2;
        } else if (!fMark[idx]) {
          px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
        }
      }
    }
    for (const a of [-2.55, -2.18, -0.96, -0.58]) {
      for (let k = 0; k <= 28; k++) {
        const g = k / 28, hw = Math.sin(g * Math.PI) * 1.9 * K;
        const bx = OX + (34 + Math.cos(a) * g * 14) * K, by = OY + (54 + Math.sin(a) * g * 14) * K;
        for (let s = -Math.ceil(hw + 2); s <= Math.ceil(hw + 2); s++) {
          const X = Math.round(bx), Y = Math.round(by + s), idx = Y * S + X;
          if (X < 2 || X >= S - 2 || Y < 2 || Y >= S - 2) continue;
          if (Math.abs(s) <= hw) {
            px32[idx] = (s < 0 ? 0.78 : s > 1 ? 0.2 : 0.48) > THR[((Y & 7) << 3) | (X & 7)] ? WHITE : BLACK;
            if (!fMark[idx]) touched[tLen++] = idx; fMark[idx] = 2;
          } else if (!fMark[idx]) {
            px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
          }
        }
      }
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.8;
    const waveY = 50 - (t / N) * 48;
    px32.fill(0);
    drawStem(sway);
    let tLen = 0;
    for (let fi = 0; fi < florets.length; fi++) {
      const [ox, fy, r, swPow, fRaw] = florets[fi];
      const cx = OX + (34 + ox + sway * swPow) * K;
      const cy = OY + fy * K;
      const ry = r * 0.85;
      const wb = Math.abs(fRaw - waveY) < 6.5;
      const rO = r + 1.8, rx = Math.ceil(rO), ryI = Math.ceil(ry + 1.8);
      const icx = Math.round(cx), icy = Math.round(cy);
      for (let dy = -ryI; dy <= ryI; dy++) {
        const Y = icy + dy;
        if (Y < 2 || Y >= S - 2) continue;
        const ro = Y * S, ty = (Y & 7) << 3;
        for (let dx = -rx; dx <= rx; dx++) {
          const X = icx + dx;
          if (X < 2 || X >= S - 2) continue;
          const d = Math.hypot(dx / r, dy / ry);
          if (d > 1.24) continue;
          const idx = ro + X;
          if (d <= 1.0) {
            let tone = 0.44;
            if (dy > ry * 0.25) tone = 0.22;
            else if (dy < -ry * 0.15) tone = 0.9;
            else if (dx < 0) tone = 0.66;
            if (wb) tone = Math.min(1, tone + 0.34);
            px32[idx] = tone > THR[ty | (X & 7)] ? WHITE : BLACK;
            if (!fMark[idx]) touched[tLen++] = idx; fMark[idx] = 2;
          } else if (!fMark[idx]) {
            px32[idx] = BLACK; fMark[idx] = 1; touched[tLen++] = idx;
          }
        }
      }
    }
    // Unopened bud apex
    const bx = Math.round(OX + (34 + sway) * K), by = Math.round(OY + 8.2 * K);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 9) px32[(by + dy) * S + (bx + dx)] = dx * dx + dy * dy <= 3 ? WHITE : BLACK;
    }
    for (let i = 0; i < tLen; i++) fMark[touched[i]] = 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lupine_flower_mono;
},
function(){
const glowing_mushroom_mono = (() => {
  // ヤコウタケ 1bit 12fps 48コマ
  const S = 156, K = 2.3, OX = 2, OY = 4, N = 48;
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
  function buildState(lvl) {
    const out = new Uint32Array(NN);
    const boost = lvl === 2 ? 0.22 : lvl === 0 ? -0.18 : 0.0;
    function drawOne(cx, cy, capR, stemH, lean) {
      const stL = mkLayer();
      for (let y = Math.round(OY + cy * K); y <= Math.round(OY + (cy + stemH) * K); y++) {
        const k = stemH - ((y - OY) / K - cy);
        const f = k / stemH;
        const sx = OX + (cx + Math.sin(f * Math.PI * 0.7) * lean) * K;
        const r = (f < 0.15 ? 2.2 : 1.5) * K;
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const x = Math.round(sx + dx), i = y * S + x;
          stL.t[i] = Math.max(0, Math.min(1, (dx < 0 ? 0.8 : dx > r * 0.35 ? 0.3 : 0.58) + boost));
          stL.a[i] = 0;
          if (x < stL.x0) stL.x0 = x; if (x > stL.x1) stL.x1 = x;
          if (y < stL.y0) stL.y0 = y; if (y > stL.y1) stL.y1 = y;
        }
      }
      outRim(stL);
      for (let y = stL.y0; y <= stL.y1; y++) for (let x = stL.x0; x <= stL.x1; x++) {
        const i = y * S + x;
        if (stL.t[i] >= 0) out[i] = stL.a[i] === 1 ? BLACK : (stL.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
      }
      const cL = mkLayer();
      const tx = OX + (cx + Math.sin(Math.PI * 0.7) * lean) * K, ty = OY + cy * K;
      const rPx = capR * K, ryG = rPx * 0.38, ryC = rPx * 0.85;
      // Glowing striped gills underside
      for (let dy = 0; dy <= Math.ceil(ryG); dy++) for (let dx = -Math.ceil(rPx); dx <= Math.ceil(rPx); dx++) {
        const d = Math.hypot(dx / (rPx * 0.96), dy / ryG);
        if (d > 1.0) continue;
        const x = Math.round(tx + dx), y = Math.round(ty + dy + 2), i = y * S + x;
        const stripe = ((dx >> 1) & 1) === 0;
        const tone = Math.max(0, Math.min(1, (stripe ? 0.78 : 0.32) + boost));
        cL.t[i] = tone; cL.a[i] = (d < 0.45 && lvl >= 1 && stripe) ? 2 : 0;
        if (x < cL.x0) cL.x0 = x; if (x > cL.x1) cL.x1 = x;
        if (y < cL.y0) cL.y0 = y; if (y > cL.y1) cL.y1 = y;
      }
      // Luminous bell cap top
      for (let dy = -Math.ceil(ryC); dy <= 2; dy++) {
        const ny = dy / ryC, hw = rPx * Math.sqrt(Math.max(0, 1 - ny * ny));
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const nx = dx / Math.max(1, hw);
          const x = Math.round(tx + dx), y = Math.round(ty + dy), i = y * S + x;
          let tone = 0.66, ink = 0;
          if (nx > 0.48) tone = 0.42;
          else if (dy < -rPx * 0.35 && nx < 0.25) tone = 0.88;
          tone = Math.max(0, Math.min(1, tone + boost));
          if (dx < -rPx * 0.12 && dx > -rPx * 0.55 && dy < -rPx * 0.35 && dy > -rPx * 0.65) { tone = 1; ink = 2; }
          cL.t[i] = tone; cL.a[i] = ink;
          if (x < cL.x0) cL.x0 = x; if (x > cL.x1) cL.x1 = x;
          if (y < cL.y0) cL.y0 = y; if (y > cL.y1) cL.y1 = y;
        }
      }
      outRim(cL);
      for (let y = cL.y0; y <= cL.y1; y++) for (let x = cL.x0; x <= cL.x1; x++) {
        const i = y * S + x;
        if (cL.t[i] >= 0) out[i] = cL.a[i] === 1 ? BLACK : cL.a[i] === 2 ? WHITE : (cL.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
      }
    }
    drawOne(20, 32, 9, 21, -2.5);
    drawOne(46, 36, 8, 17, 2.5);
    drawOne(32, 22, 12, 31, 1.2);
    return out;
  }
  const states = [buildState(0), buildState(1), buildState(2)];
  const motes = [[18, 0.0], [35, 0.25], [47, 0.55], [26, 0.78]];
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
    const pulse = Math.sin(ph);
    const lvl = pulse > 0.35 ? 2 : pulse < -0.35 ? 0 : 1;
    px32.set(states[lvl]);
    for (const [mx0, off] of motes) {
      const f = ((t / N) + off) % 1;
      const mx = OX + (mx0 + Math.sin(f * Math.PI * 4) * 2.0) * K;
      const my = OY + (30 - f * 22) * K;
      if (my >= 12 && my <= OY + 35 * K) {
        const r = f < 0.4 && lvl >= 1 ? 2.5 : 1.7;
        dot(mx, my, r + 1.5, BLACK);
        dot(mx, my, r, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glowing_mushroom_mono;
}
]);
