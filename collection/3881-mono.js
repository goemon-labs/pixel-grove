window.pixelBatch("3881-mono",[
function(){
const bismuth_crystal_mono = (() => {
  // ビスマス結晶 1bit 12fps 48コマ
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
  // Metallic iridescent value palette (distinct light/mid/dark bands for hopper steps)
  const PAL_T = [0.22, 0.56, 0.84, 0.94, 0.64, 0.36, 0.14];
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
  function buildState(shift) {
    const out = new Uint32Array(NN);
    const col = (o) => PAL_T[(shift + o) % 6];
    function addFrame(cx, cy, r, h, tTop, tLeft, tRight, hollow) {
      const L = mkLayer();
      const ox = OX + cx * K, oy = OY + cy * K, rp = r * K, ry = rp * 0.56, hp = h * K;
      // Vertical walls
      for (let dx = -Math.round(rp); dx <= Math.round(rp); dx++) {
        const edgeY = (1 - Math.abs(dx) / rp) * ry;
        const x = Math.round(ox + dx);
        for (let k = 1; k <= Math.ceil(hp); k++) {
          const y = Math.round(oy + edgeY + k), i = y * S + x;
          L.t[i] = dx < 0 ? tLeft : tRight; L.a[i] = 0;
          if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
          if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
        }
      }
      // Top isometric diamond terrace
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rp); dx <= Math.ceil(rp); dx++) {
          const iso = Math.abs(dx) / rp + Math.abs(dy) / ry;
          if (iso > 1.0 || (hollow && iso < 0.62)) continue;
          const x = Math.round(ox + dx), y = Math.round(oy + dy), i = y * S + x;
          L.t[i] = tTop; L.a[i] = (iso > 0.87 && dy < 0) ? 2 : 0;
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
    addFrame(33, 39, 22, 11, col(0), 0.34, 0.12, false);
    addFrame(45, 29, 13, 8, col(2), 0.42, 0.12, true);
    addFrame(21, 31, 12, 8, col(4), 0.56, 0.24, true);
    addFrame(33, 27, 17, 7, col(1), col(3), 0.14, true);
    addFrame(33, 24, 11, 5, col(3), col(5), 0.22, true);
    addFrame(33, 22, 6, 3, col(5), 0.38, 0.14, false);
    // Deep recessed center pit
    const px = Math.round(OX + 33 * K), py = Math.round(OY + 22 * K);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) out[(py + dy) * S + (px + dx)] = BLACK;
    return out;
  }
  const states = [0, 1, 2, 3, 4, 5].map(buildState);
  const corners = [[33, 12], [50, 27], [15, 29], [33, 51]];
  function sparkle(cx, cy, r) {
    const ix = Math.round(OX + cx * K), iy = Math.round(OY + cy * K);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (const [dx, dy] of [[i, -1], [i, 1], [-1, i], [1, i]]) {
        const X = ix + dx, Y = iy + dy;
        if (X >= 2 && X < S - 2 && Y >= 2 && Y < S - 2) px32[Y * S + X] = BLACK;
      }
    }
    for (let i = -r; i <= r; i++) {
      if (ix + i >= 2 && ix + i < S - 2) px32[iy * S + ix + i] = WHITE;
      if (iy + i >= 2 && iy + i < S - 2) px32[(iy + i) * S + ix] = WHITE;
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shift = Math.floor((t / N) * 6);
    const gi = Math.floor((t / N) * 4);
    px32.set(states[shift]);
    sparkle(corners[gi][0], corners[gi][1], 6);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bismuth_crystal_mono;
},
function(){
const opal_gem_mono = (() => {
  // オパール 1bit 12fps 48コマ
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
  const flecks = [
    [-8, -5, 4.5, 3.0, 0], [6, -7, 4.0, 3.2, 1], [-3, 4, 5.5, 3.5, 2], [9, 3, 4.2, 3.5, 3],
    [-11, 6, 3.5, 2.8, 4], [1, 11, 4.8, 2.6, 1], [1, -2, 3.8, 3.0, 2], [-1, -12, 3.6, 2.5, 3],
  ];
  const fleckTones = [0.64, 0.44, 0.28, 0.84, 0.36];
  const cx0 = OX + 32 * K, cy0 = OY + 32 * K, rx = 20.5, ry = 24.5;
  const basePx = [], fleckPx = [];
  for (let y = Math.round(cy0 - 27 * K); y <= Math.round(cy0 + 27 * K); y++) {
    const dy = (y - cy0) / K;
    for (let x = Math.round(cx0 - 23 * K); x <= Math.round(cx0 + 23 * K); x++) {
      const dx = (x - cx0) / K, d = Math.hypot(dx / rx, dy / ry);
      if (d > 1.1) continue;
      const i = y * S + x;
      if (d > 1.0) { basePx.push([i, BLACK]); continue; }
      let tone = 0.96, ink = 0;
      if (d > 0.78 && (dx > 2 || dy > 4)) tone = 0.56;
      else if (d > 0.62 && (dx > 4 || dy > 6)) tone = 0.78;
      else if (dx > 8 && dy > 2) tone = 0.8;
      if (d > 0.84 && d < 0.94 && dy > 10 && dx > 0) tone = 0.44;
      const hl = Math.hypot((dx + 8) / 4.2, (dy + 10) / 7.5);
      const isHL = (hl < 1.0 && dx + dy < -10) || Math.hypot(dx + 10, dy + 2) < 1.2;
      if (isHL) { basePx.push([i, WHITE]); continue; }
      const baseC = tone >= 0.95 ? WHITE : (tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
      basePx.push([i, baseC]);
      if (d < 0.85) {
        for (let fi = 0; fi < flecks.length; fi++) {
          const [fx, fy, frx, fry, fOff] = flecks[fi];
          const fd = Math.hypot((dx - fx) / frx, (dy - fy) / fry);
          if (fd < 1.0) { fleckPx.push([i, x, y, fd, fOff, baseC]); break; }
        }
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hs = Math.floor((t / N) * 5);
    px32.fill(0);
    for (let i = 0; i < basePx.length; i++) px32[basePx[i][0]] = basePx[i][1];
    for (let i = 0; i < fleckPx.length; i++) {
      const [idx, x, y, fd, fOff, bc] = fleckPx[i];
      const tw = Math.sin(ph + fOff * 1.3);
      if (tw > -0.25) {
        if (tw > 0.7 && fd < 0.5) px32[idx] = WHITE;
        else {
          const tone = fleckTones[(fOff + hs) % 5];
          px32[idx] = tone > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK;
        }
      } else px32[idx] = bc;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opal_gem_mono;
},
function(){
const lapis_lazuli_mono = (() => {
  // ラピスラズリ 1bit 12fps 48コマ
  const S = 156, K = 2.44, OX = 0, OY = 0, N = 48;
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
  const ox0 = OX + 32 * K, oy0 = OY + 32 * K;
  const tBuf = new Float32Array(NN).fill(-1), aBuf = new Uint8Array(NN);
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 10; y < S - 10; y++) {
    const ry = (y - oy0) / K;
    for (let x = 10; x < S - 10; x++) {
      const rx = (x - ox0) / K;
      const r = 21.5 + 2.8 * Math.cos(Math.atan2(ry, rx) * 5 + 0.5) + 1.6 * Math.sin(Math.atan2(ry, rx) * 3 - 0.8);
      if (Math.hypot(rx, ry) > r) continue;
      let tone = 0.24, ink = 0;
      if (ry > 7 || (rx > 9 && ry > -2)) tone = 0.1;
      else if (rx < -4 && ry < -1) tone = 0.42;
      if (ry < -10 && rx < 4 && rx > -12) tone = 0.62;
      if (Math.abs(rx * 0.6 + ry * 0.8 - 4.5) < 0.75) { tone = 0; ink = 1; }
      if (Math.abs(rx - ry * 0.9 + 5.5) < 0.75 && ry < 5) tone = 0.76;
      if (Math.abs(rx * 0.45 - ry - 6.5) < 0.9 && rx > -10 && rx < 11) tone = 0.86;
      const i = y * S + x;
      tBuf[i] = tone; aBuf[i] = ink;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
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
  const stars = [
    [-11, -7, 0], [-4, -12, 1], [6, -9, 2], [12, -2, 3], [-13, 3, 4], [-3, -2, 5], [4, 1, 6],
    [10, 8, 7], [-7, 10, 2], [1, 12, 4], [-1, 5, 0], [8, -5, 5], [-9, 1, 3], [6, 7, 1],
  ];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tilt = Math.sin((t / N) * Math.PI * 2) * 0.055;
    const twGrp = Math.floor((t / N) * 8);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    px32.fill(0);
    for (let Y = Math.max(2, y0 - 6); Y <= Math.min(S - 3, y1 + 6); Y++) {
      const ry = Y - oy0, dro = Y * S, ty = (Y & 7) << 3;
      for (let X = Math.max(2, x0 - 6); X <= Math.min(S - 3, x1 + 6); X++) {
        const rx = X - ox0;
        const sx = Math.round(ox0 + rx * ca + ry * sa), sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const i = sy * S + sx, v = tBuf[i];
        if (v < 0) continue;
        px32[dro + X] = aBuf[i] === 1 ? BLACK : (v > THR[ty | (X & 7)] ? WHITE : BLACK);
      }
    }
    // Glittering pyrite gold star specks
    for (const [sx, sy, grp] of stars) {
      const X = Math.round(ox0 + (sx * ca - sy * sa) * K);
      const Y = Math.round(oy0 + (sx * sa + sy * ca) * K);
      const lit = grp === twGrp || (grp + 4) % 8 === twGrp;
      if (lit) {
        for (let i = -3; i <= 3; i++) {
          if (X + i >= 2 && X + i < S - 2) px32[Y * S + X + i] = WHITE;
          if (Y + i >= 2 && Y + i < S - 2) px32[(Y + i) * S + X] = WHITE;
        }
        px32[(Y - 1) * S + X - 1] = WHITE; px32[(Y + 1) * S + X + 1] = WHITE;
      } else {
        px32[Y * S + X] = WHITE;
        px32[Y * S + X + 1] = WHITE;
        px32[(Y + 1) * S + X] = WHITE;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lapis_lazuli_mono;
},
function(){
const turquoise_stone_mono = (() => {
  // ターコイズ 1bit 12fps 48コマ
  const S = 156, K = 2.48, OX = -2, OY = -2, N = 48;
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
  // Crisp black matrix webbing cracks
  const vein = new Uint8Array(NN);
  function crack(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = 40;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const x = Math.round(OX + (x0 + (x1 - x0) * f) * K);
        const y = Math.round(OY + (y0 + (y1 - y0) * f) * K);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= (k % 5 === 0 ? 1 : 1)) {
            if (dx === 0 || dy === 0) vein[(y + dy) * S + (x + dx)] = 1;
          }
        }
      }
    }
  }
  crack([[16, 23], [26, 29], [36, 25], [47, 31]]);
  crack([[26, 29], [23, 41], [31, 49]]);
  crack([[36, 25], [32, 16], [39, 11]]);
  crack([[36, 25], [41, 38], [33, 44]]);
  crack([[18, 36], [23, 41]]);
  crack([[41, 38], [49, 41]]);
  const cx0 = OX + 32 * K, cy0 = OY + 32 * K;
  const pix = [];
  for (let y = Math.round(cy0 - 25 * K); y <= Math.round(cy0 + 25 * K); y++) {
    const dy = (y - cy0) / K, ly = (y - OY) / K;
    for (let x = Math.round(cx0 - 27 * K); x <= Math.round(cx0 + 27 * K); x++) {
      const dx = (x - cx0) / K, lx = (x - OX) / K;
      const ang = Math.atan2(dy, dx);
      const rx = 22.0 + 1.8 * Math.cos(ang * 3 + 0.5), ry = 19.5 + 1.5 * Math.sin(ang * 4 - 0.3);
      const d = Math.hypot(dx / rx, dy / ry);
      if (d > 1.1) continue;
      const i = y * S + x;
      if (d > 1.0) { pix.push([i, -1, 0, BLACK, BLACK]); continue; }
      const vm = vein[i];
      const permHL = dx > -13 && dx < -8 && dy > -12 && dy < -7 && !vm;
      let tone = 0.62;
      if (d > 0.78 && (dx > 2 || dy > 3)) tone = 0.34;
      else if (dx < -4 && dy < -3) tone = 0.84;
      const th = THR[((y & 7) << 3) | (x & 7)];
      const baseC = vm ? BLACK : permHL ? WHITE : (tone > th ? WHITE : BLACK);
      const boostC = vm ? BLACK : permHL ? WHITE : (Math.min(1, tone + 0.16) > th ? WHITE : BLACK);
      pix.push([i, lx + ly * 0.85, vm ? 2 : (tone > 0.4 ? 1 : 0), baseC, boostC]);
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = (t / N) * 84 - 20;
    const boost = Math.sin((t / N) * Math.PI * 2) > 0.35;
    px32.fill(0);
    for (let i = 0; i < pix.length; i++) {
      const [idx, diag, flag, bc, bsc] = pix[i];
      if (flag === 2 || diag < 0) { px32[idx] = bc; continue; }
      const dS = Math.abs(diag - sheenPos);
      if (dS < 2.2) px32[idx] = WHITE;
      else if (dS < 4.5 && flag === 1) px32[idx] = WHITE;
      else px32[idx] = boost ? bsc : bc;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return turquoise_stone_mono;
},
function(){
const fluorite_octahedron_mono = (() => {
  // 蛍石の八面体 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = 1, OY = 1, N = 48;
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
  const ox0 = OX + 33 * K, oy0 = OY + 33 * K;
  const rx = 21.5, ry = 25.0, ridgeX = -2.5, ridgeY = 1.5;
  const tBuf = new Float32Array(NN).fill(-1), aBuf = new Uint8Array(NN), topF = new Uint8Array(NN);
  let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 10; y < S - 10; y++) {
    const v = (y - oy0) / K;
    for (let x = 12; x < S - 12; x++) {
      const u = (x - ox0) / K;
      const d = Math.abs(u) / rx + Math.abs(v) / ry;
      if (d > 1.0) continue;
      const left = u < ridgeX + (v / ry) * 0.8;
      const top = v < ridgeY + Math.abs(u) * 0.06;
      const bandV = (v + ry) / (ry * 2);
      const isGreen = (bandV > 0.28 && bandV < 0.62) || bandV > 0.82;
      let tone = isGreen ? ((top && left) ? 0.9 : (!top && !left) ? 0.42 : 0.68) : ((top && left) ? 0.54 : (!top && !left) ? 0.14 : 0.34);
      let ink = 0;
      if (Math.abs(u - (ridgeX + (v / ry) * 0.8)) < 0.7 || Math.abs(v - (ridgeY + Math.abs(u) * 0.06)) < 0.7) { tone = 1; ink = 2; }
      else if (d < 0.14 && top && left) { tone = 1; ink = 2; }
      const i = y * S + x;
      tBuf[i] = tone; aBuf[i] = ink; topF[i] = top ? 1 : 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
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
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.09;
    const glow = Math.sin(ph * 2) > 0.25;
    const sheenY = OY + (12 + (t / N) * 44) * K;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    px32.fill(0);
    for (let Y = Math.max(2, y0 - 8); Y <= Math.min(S - 3, y1 + 8); Y++) {
      const ry = Y - oy0, dro = Y * S, ty = (Y & 7) << 3;
      const inSheen = Math.abs(Y - sheenY) < 2.3 * K;
      for (let X = Math.max(2, x0 - 8); X <= Math.min(S - 3, x1 + 8); X++) {
        const rx = X - ox0;
        const sx = Math.round(ox0 + rx * ca + ry * sa), sy = Math.round(oy0 - rx * sa + ry * ca);
        if (sx < x0 || sx > x1 || sy < y0 || sy > y1) continue;
        const i = sy * S + sx, v = tBuf[i];
        if (v < 0) continue;
        if (aBuf[i] === 1) px32[dro + X] = BLACK;
        else if (aBuf[i] === 2 || (inSheen && topF[i])) px32[dro + X] = WHITE;
        else {
          const tv = glow && topF[i] ? Math.min(1, v + 0.16) : v;
          px32[dro + X] = tv > THR[ty | (X & 7)] ? WHITE : BLACK;
        }
      }
    }
    if (glow) {
      const gx = Math.round(ox0), gy = Math.round(OY + 7 * K);
      for (let i = -4; i <= 4; i++) {
        px32[gy * S + gx + i] = WHITE; px32[(gy + i) * S + gx] = WHITE;
      }
      px32[(gy - 1) * S + gx - 1] = BLACK; px32[(gy + 1) * S + gx + 1] = BLACK;
      px32[(gy - 1) * S + gx + 1] = BLACK; px32[(gy + 1) * S + gx - 1] = BLACK;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fluorite_octahedron_mono;
},
function(){
const pyrite_cube_mono = (() => {
  // 黄鉄鉱の立方体 1bit 12fps 48コマ
  const S = 156, K = 2.48, OX = -4, OY = -4, N = 48;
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
  const tBuf = new Float32Array(NN).fill(-1), aBuf = new Uint8Array(NN), diagBuf = new Float32Array(NN), offBuf = new Float32Array(NN);
  const fMark = new Uint8Array(NN);
  function addCube(cx, cy, r, rot, off) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const v = [[0, -1], [0.87, -0.5], [0.87, 0.5], [0, 1], [-0.87, 0.5], [-0.87, -0.5], [0, 0]].map(([vx, vy]) => [cx + (vx * ca - vy * sa) * r, cy + (vx * sa + vy * ca) * r]);
    const quads = [
      [v[0], v[1], v[6], v[5], 0.78, 0],
      [v[5], v[6], v[3], v[4], 0.44, 1],
      [v[6], v[1], v[2], v[3], 0.16, 2],
    ];
    const tmp = new Float32Array(NN).fill(-1), tmpA = new Uint8Array(NN);
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (const [p0, p1, p2, p3, bt, dir] of quads) {
      const xa = Math.max(3, Math.floor(OX + Math.min(p0[0], p1[0], p2[0], p3[0]) * K));
      const xb = Math.min(S - 4, Math.ceil(OX + Math.max(p0[0], p1[0], p2[0], p3[0]) * K));
      const ya = Math.max(3, Math.floor(OY + Math.min(p0[1], p1[1], p2[1], p3[1]) * K));
      const yb = Math.min(S - 4, Math.ceil(OY + Math.max(p0[1], p1[1], p2[1], p3[1]) * K));
      for (let y = ya; y <= yb; y++) {
        const ly = (y - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const lx = (x - OX) / K;
          if (!inTri(lx, ly, p0, p1, p2) && !inTri(lx, ly, p0, p2, p3)) continue;
          const stri = Math.round(dir === 0 ? lx + ly * 0.5 : dir === 1 ? ly : lx);
          const i = y * S + x;
          tmp[i] = stri % 5 === 0 ? Math.max(0.06, bt - 0.14) : bt;
          tmpA[i] = 0;
          diagBuf[i] = lx * 0.9 + ly * 0.6;
          offBuf[i] = off;
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    // Crisp internal bevel seam lines radiating from center
    for (const vi of [1, 3, 5]) {
      const a = v[6], b = v[vi];
      for (let k = 0; k <= 50; k++) {
        const f = k / 50;
        const X = Math.round(OX + (a[0] + (b[0] - a[0]) * f) * K);
        const Y = Math.round(OY + (a[1] + (b[1] - a[1]) * f) * K);
        for (let dy = 0; dy <= 1; dy++) for (let dx = 0; dx <= 1; dx++) {
          const j = (Y + dy) * S + (X + dx);
          tmp[j] = vi === 3 ? 0 : 1; tmpA[j] = vi === 3 ? 1 : 2;
        }
      }
    }
    // Outer ink outline
    const e = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (tmp[i] >= 0 && (tmp[i - 1] < 0 || tmp[i + 1] < 0 || tmp[i - S] < 0 || tmp[i + S] < 0)) e.push(i);
    }
    for (let h = 0; h < e.length; h++) {
      const ex = e[h] % S, ey = (e[h] / S) | 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4.4) continue;
        const j = (ey + dy) * S + (ex + dx);
        if (tmp[j] < 0) { tBuf[j] = 0; aBuf[j] = 1; }
      }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (tmp[i] >= 0) { tBuf[i] = tmp[i]; aBuf[i] = tmpA[i]; }
    }
  }
  addCube(42, 26, 13.5, 0.42, -8);
  addCube(27, 36, 17.5, -0.06, 0);
  const pix = [];
  for (let i = 0; i < NN; i++) if (tBuf[i] >= 0) {
    const x = i % S, y = (i / S) | 0;
    pix.push([i, aBuf[i], diagBuf[i] - offBuf[i], tBuf[i] > 0.3, aBuf[i] === 1 ? BLACK : aBuf[i] === 2 ? WHITE : (tBuf[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK)]);
  }
  void fMark;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sh = (t / N) * 86 - 6;
    px32.fill(0);
    for (let i = 0; i < pix.length; i++) {
      const [idx, ink, dg, canMid, bc] = pix[i];
      if (ink) { px32[idx] = bc; continue; }
      const dS = Math.abs(dg - sh);
      if (dS < 2.0 || (dS < 4.4 && canMid)) px32[idx] = WHITE;
      else px32[idx] = bc;
    }
    if ((t % 24) < 6) {
      const gx = Math.round(OX + 26 * K), gy = Math.round(OY + 19 * K);
      for (let i = -5; i <= 5; i++) {
        px32[(gy - 1) * S + gx + i] = BLACK; px32[(gy + 1) * S + gx + i] = BLACK;
        px32[(gy + i) * S + gx - 1] = BLACK; px32[(gy + i) * S + gx + 1] = BLACK;
      }
      for (let i = -5; i <= 5; i++) { px32[gy * S + gx + i] = WHITE; px32[(gy + i) * S + gx] = WHITE; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pyrite_cube_mono;
},
function(){
const malachite_ore_mono = (() => {
  // 孔雀石 1bit 12fps 48コマ
  const S = 156, K = 2.48, OX = -4, OY = -4, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const cx0 = OX + 33 * K, cy0 = OY + 33 * K;
  const pix = [];
  for (let y = Math.round(cy0 - 25 * K); y <= Math.round(cy0 + 25 * K); y++) {
    const dy = (y - cy0) / K, ly = (y - OY) / K;
    for (let x = Math.round(cx0 - 27 * K); x <= Math.round(cx0 + 27 * K); x++) {
      const dx = (x - cx0) / K, lx = (x - OX) / K;
      const ang = Math.atan2(dy, dx);
      const rx = 23.0 + 1.8 * Math.sin(ang * 3 + 0.2), ry = 20.5 + 1.6 * Math.cos(ang * 4 - 0.5);
      const d = Math.hypot(dx / rx, dy / ry);
      if (d > 1.1) continue;
      const i = y * S + x;
      if (d > 1.0) { pix.push([i, -1, 0, BLACK, BLACK]); continue; }
      const wave = Math.min(Math.hypot(dx + 7, dy + 4) * 0.9, Math.hypot(dx - 9, dy - 6) * 1.05);
      const band = ((wave / 4.2) % 1 + 1) % 1;
      let tone = band < 0.22 ? 0.1 : band < 0.48 ? 0.3 : band < 0.78 ? 0.56 : 0.86;
      if (d > 0.85 && (dx > 0 || dy > 2)) tone = Math.max(0.08, tone - 0.22);
      if (d > 0.72 && d < 0.86 && dx < -6 && dy < -4) tone = 0.94;
      const th = THR[((y & 7) << 3) | (x & 7)];
      const bc = tone > th ? WHITE : BLACK;
      const bsc = (d < 0.85 && dx < -3 && dy < -2 && tone >= 0.5) ? (Math.min(1, tone + 0.18) > th ? WHITE : BLACK) : bc;
      pix.push([i, lx + ly * 0.65, tone >= 0.3 ? 1 : 0, bc, bsc]);
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sh = (t / N) * 86 - 18;
    const boost = Math.sin((t / N) * Math.PI * 2) > 0.4;
    px32.fill(0);
    for (let i = 0; i < pix.length; i++) {
      const [idx, dg, ok, bc, bsc] = pix[i];
      if (dg < 0) { px32[idx] = bc; continue; }
      const dS = Math.abs(dg - sh);
      if (dS < 2.3 || (dS < 4.6 && ok)) px32[idx] = WHITE;
      else px32[idx] = boost ? bsc : bc;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return malachite_ore_mono;
},
function(){
const tourmaline_prism_mono = (() => {
  // ウォーターメロントルマリン 1bit 12fps 48コマ
  const S = 156, K = 2.48, OX = -4, OY = -4, N = 48;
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
  function hexDist(x, y, rx, ry) {
    const ax = Math.abs(x) / rx, ay = Math.abs(y) / ry;
    return Math.max(ax, ax * 0.5 + ay * 0.866);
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
  function buildState(pulse, shIdx) {
    const out = new Uint32Array(NN);
    const barL = mkLayer();
    for (let y = Math.round(OY + 27 * K); y <= Math.round(OY + 55 * K); y++) {
      const ly = (y - OY) / K, f = (ly - 27) / 28;
      for (let x = Math.round(OX + 14 * K); x <= Math.round(OX + 52 * K); x++) {
        const dx = (x - OX) / K - 33;
        if (ly > 53 && Math.abs(dx) > 12) continue;
        let tone = 0.36, ink = 0;
        if (dx < -9) { tone = shIdx === 0 ? 1 : 0.64; ink = shIdx === 0 ? 2 : 0; }
        else if (dx > 8) tone = 0.14;
        else if (dx < 0) tone = 0.34;
        else tone = 0.2;
        if (Math.abs(dx) < 8 && f > 0.35 && f < 0.78 && pulse > 0.3) tone = 0.56;
        if (Math.abs(dx + 9) < 0.6 || Math.abs(dx - 8) < 0.6) { tone = shIdx === 1 ? 1 : 0.72; ink = shIdx === 1 ? 2 : 0; }
        const i = y * S + x;
        barL.t[i] = tone; barL.a[i] = ink;
        if (x < barL.x0) barL.x0 = x; if (x > barL.x1) barL.x1 = x;
        if (y < barL.y0) barL.y0 = y; if (y > barL.y1) barL.y1 = y;
      }
    }
    outRim(barL);
    for (let y = barL.y0; y <= barL.y1; y++) for (let x = barL.x0; x <= barL.x1; x++) {
      const i = y * S + x;
      if (barL.t[i] >= 0) out[i] = barL.a[i] === 1 ? BLACK : barL.a[i] === 2 ? WHITE : (barL.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
    }
    const topL = mkLayer();
    for (let y = Math.round(OY + 8 * K); y <= Math.round(OY + 40 * K); y++) {
      const dy = (y - OY) / K - 24;
      for (let x = Math.round(OX + 12 * K); x <= Math.round(OX + 54 * K); x++) {
        const dx = (x - OX) / K - 33;
        const d = hexDist(dx, dy, 19.5, 13.5);
        if (d > 1.0) continue;
        let tone, ink = 0;
        if (d > 0.78) {
          tone = (dx < -3 && dy < 0) ? 0.62 : (dx > 5 || dy > 4) ? 0.14 : 0.34;
          if (shIdx === 2 && dx < -4 && dy < -3) { tone = 1; ink = 2; }
        } else if (d > 0.67) { tone = 1; ink = 2; }
        else {
          if (d < 0.25 && pulse > 0.15) { tone = 1; ink = 2; }
          else if (d < 0.45) tone = pulse > -0.1 ? 0.88 : 0.66;
          else if (dx > 5 || dy > 4) tone = 0.42;
          else tone = 0.66;
          if (shIdx === 3 && Math.abs(dx + dy) < 2.8) { tone = 1; ink = 2; }
        }
        const i = y * S + x;
        topL.t[i] = tone; topL.a[i] = ink;
        if (x < topL.x0) topL.x0 = x; if (x > topL.x1) topL.x1 = x;
        if (y < topL.y0) topL.y0 = y; if (y > topL.y1) topL.y1 = y;
      }
    }
    outRim(topL);
    for (let y = topL.y0; y <= topL.y1; y++) for (let x = topL.x0; x <= topL.x1; x++) {
      const i = y * S + x;
      if (topL.t[i] >= 0) out[i] = topL.a[i] === 1 ? BLACK : topL.a[i] === 2 ? WHITE : (topL.t[i] > THR[((y & 7) << 3) | (x & 7)] ? WHITE : BLACK);
    }
    return out;
  }
  const states = [];
  for (let p = 0; p < 3; p++) {
    const pv = p === 0 ? -0.5 : p === 1 ? 0.1 : 0.8;
    for (let s = 0; s < 4; s++) states.push(buildState(pv, s));
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pulse = Math.sin((t / N) * Math.PI * 2);
    const pIdx = pulse > 0.3 ? 2 : pulse > -0.1 ? 1 : 0;
    const shIdx = Math.floor((t / N) * 4);
    px32.set(states[pIdx * 4 + shIdx]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tourmaline_prism_mono;
},
function(){
const philosophers_stone_mono = (() => {
  // 賢者の石 1bit 12fps 48コマ
  const S = 156, K = 2.46, OX = -3, OY = -3, N = 48;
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
  function buildGem(pulse) {
    const L = mkLayer();
    const ox = OX + 33 * K, oy = OY + 33 * K;
    for (let y = Math.round(oy - 24 * K); y <= Math.round(oy + 24 * K); y++) {
      const dy = (y - oy) / K;
      for (let x = Math.round(ox - 22 * K); x <= Math.round(ox + 22 * K); x++) {
        const dx = (x - ox) / K;
        const rx = Math.abs(dx) / 20.5, ry = Math.abs(dy) / 22.5;
        if (rx + ry * 0.65 > 1.06 || ry + rx * 0.68 > 1.08) continue;
        const dTable = Math.max(Math.abs(dx) / 9.5, Math.abs(dy) / 11.5);
        const te = Math.abs(dx) / 9.5 + Math.abs(dy) / 11.5;
        const sec = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 8);
        let tone, ink = 0;
        if (te < 1.32 && dTable < 1.0) {
          const dist = Math.hypot(dx / 8.0, dy / 9.5);
          if (dist < 0.36 + pulse * 0.22) { tone = pulse > 0.5 ? 1 : 0.88; ink = pulse > 0.5 ? 2 : 0; }
          else if (dist < 0.68 + pulse * 0.16) tone = pulse > 0.35 ? 0.82 : 0.58;
          else tone = 0.44;
          if (dx < -3 && dy < -3) tone = Math.min(1, tone + 0.28);
        } else {
          if (sec === 1 || sec === 2) tone = 0.68;
          else if (sec === 0 || sec === 3) tone = 0.44;
          else if (sec === 4 || sec === 7) tone = 0.24;
          else tone = 0.1;
          if (sec % 2 === 1 && dy > 2) tone = Math.max(0.06, tone - 0.12);
          if (Math.abs(te - 1.34) < 0.08 && dy < 0 && dx < 0) { tone = 1; ink = 2; }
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
  const gems = [0.1, 0.5, 0.9].map(buildGem);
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
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const bob = Math.round(Math.sin(ph * 0.5) * 1.0 * K);
    const L = gems[pulse > 0.67 ? 2 : pulse > 0.33 ? 1 : 0];
    px32.fill(0);
    for (let y = L.y0; y <= L.y1; y++) {
      const Y = y + bob, ro = y * S, dro = Y * S, ty = (Y & 7) << 3;
      for (let x = L.x0; x <= L.x1; x++) {
        const i = ro + x, v = L.t[i];
        if (v < 0) continue;
        px32[dro + x] = L.a[i] === 1 ? BLACK : L.a[i] === 2 ? WHITE : (v > THR[ty | (x & 7)] ? WHITE : BLACK);
      }
    }
    if ((t % 24) < 6) {
      const gx = Math.round(OX + 24 * K), gy = Math.round(OY + 19 * K) + bob;
      for (let i = -5; i <= 5; i++) {
        px32[(gy - 1) * S + gx + i] = BLACK; px32[(gy + 1) * S + gx + i] = BLACK;
        px32[(gy + i) * S + gx - 1] = BLACK; px32[(gy + i) * S + gx + 1] = BLACK;
      }
      for (let i = -5; i <= 5; i++) { px32[gy * S + gx + i] = WHITE; px32[(gy + i) * S + gx] = WHITE; }
    }
    for (const [x0, off] of [[14, 0.0], [52, 0.5]]) {
      const f = ((t / N) + off) % 1;
      if (f < 0.85) {
        const mx = OX + (x0 + Math.sin(f * Math.PI * 3) * 2.5) * K;
        const my = OY + (45 - f * 28) * K;
        const r = f < 0.45 ? 2.5 : f < 0.7 ? 1.9 : 1.3;
        dot(mx, my, r + 1.4, BLACK); dot(mx, my, r, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return philosophers_stone_mono;
},
function(){
const mercury_droplet_mono = (() => {
  // 銀の水銀滴 1bit 12fps 48コマ
  const S = 156, K = 2.34, OX = 1, OY = 3, N = 48;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  function drawDrop(cx, cy, rx, ry, wobX, shS) {
    const ox = OX + cx * K, oy = OY + cy * K, rxp = rx * K, ryp = ry * K;
    const xa = Math.max(3, Math.floor(ox - rxp * 1.32 - 3)), xb = Math.min(S - 4, Math.ceil(ox + rxp * 1.32 + 3));
    const ya = Math.max(3, Math.floor(oy - ryp - 4)), yb = Math.min(S - 4, Math.ceil(oy + ryp + 4));
    for (let y = ya; y <= yb; y++) {
      const dy = (y - oy) / K, v = dy / ry;
      const nxW = wobX * (-v);
      const xSt = v > 0.25 ? 1.0 + (v - 0.25) * 0.16 : 1.0;
      const ro = y * S, ty = (y & 7) << 3;
      for (let x = xa; x <= xb; x++) {
        const dx = (x - ox) / K;
        const u = (dx - nxW) / (rx * xSt);
        const d = Math.hypot(u, v);
        if (d > 1.0 + 2.2 / Math.max(4, rxp)) continue;
        if (d > 1.0) { px32[ro + x] = BLACK; continue; }
        // Crisp liquid chrome horizon reflection!
        const hx = u + 0.34 - shS * 0.18, hy = v + 0.38;
        if (Math.hypot(hx / 0.24, hy / 0.18) < 1.0 || Math.hypot(u - 0.45, v + 0.2) < 0.11) {
          px32[ro + x] = WHITE; continue;
        }
        let tone = 0.64;
        if (v > 0.48) tone = 0.08;
        else if (v > 0.18 + Math.sin(u * 2.5) * 0.08) tone = 0.22;
        else if (v > -0.05) tone = 0.48;
        else if (v < -0.15) tone = 0.88;
        if (d > 0.72 && d < 0.88 && v > 0.25) tone = 0.86;
        if (Math.hypot((u + 0.28) / 0.42, (v + 0.34) / 0.28) < 1.0) tone = 0.94;
        px32[ro + x] = tone > THR[ty | (x & 7)] ? WHITE : BLACK;
      }
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.sin(ph) * 2.4, sq = Math.cos(ph) * 0.9;
    px32.fill(0);
    drawDrop(27 + wob * 0.3, 35, 19.5 + sq * 0.6, 15.0 - sq * 0.4, wob, Math.sin(ph));
    drawDrop(52, 43, 6.2, 5.2, wob * 0.25, -Math.sin(ph));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mercury_droplet_mono;
}
]);
