window.pixelBatch("2901-16bit",[
function(){
const spacebattleship_16bit = (() => {
  // 宇宙戦艦　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 20, 38],     // 1 K dark outline
    [41, 47, 74],     // 2 D deep slate shadow
    [68, 82, 117],    // 3 B navy-grey armor
    [107, 126, 163],  // 4 M mid grey-blue hull
    [154, 174, 209],  // 5 S light steel
    [206, 222, 245],  // 6 A pale highlight
    [247, 251, 255],  // 7 W pure white glint
    [194, 62, 62],    // 8 R hull stripe red
    [122, 34, 46],    // 9 r dark red stripe
    [24, 92, 168],    // 10 b deep engine blue
    [46, 164, 240],   // 11 c bright cyan glow
    [140, 232, 255],  // 12 e ice cyan core
    [255, 220, 96]    // 13 y tiny nav light
  ];
  const K=1,D=2,B=3,M=4,S1=5,A=6,W=7,R=8,r=9,b=10,c=11,e=12,y=13;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function rbox(x, y0, w, h, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function line(x1, y1, x2, y2, col) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, col);
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.6);
    const cy = 38 + bob;
    const f1 = Math.sin(ph * 6);
    const f2 = Math.cos(ph * 8 + 1.1);
    const flameMain = 8 + Math.round((f1 * 0.5 + 0.5) * 3);
    const flameSub = 5 + Math.round((f2 * 0.5 + 0.5) * 2);
    const pulse = (f1 * 0.5 + 0.5);

    // Thruster plumes (left / rear, x kept >= 3)
    const drawPlume = (nx, ny, len, h) => {
      poly([[nx, ny - h], [nx - len, ny], [nx, ny + h]], (vx, vy, px, py) => {
        const d = Math.abs(py - ny) / Math.max(1, h);
        const edge = vx < 0.35 || d > 0.7;
        if (edge) return (px + py + t) % 2 === 0 ? b : c;
        if (vx > 0.75 && d < 0.45) return W;
        if (vx > 0.48 && d < 0.65) return e;
        return c;
      });
    };
    drawPlume(18, cy - 5, flameSub, 2);
    drawPlume(17, cy + 1, flameMain, 4);
    drawPlume(18, cy + 7, flameSub, 2);
    commit(b);

    // Dorsal & ventral stabilizer fins
    poly([[18, cy - 5], [27, cy - 5], [21, cy - 15], [16, cy - 15]], (vx, vy) => vy < 0.3 ? S1 : (vx > 0.6 ? M : B));
    commit();
    poly([[20, cy + 7], [34, cy + 7], [28, cy + 16], [19, cy + 16]], (vx, vy) => vy > 0.7 ? D : (vx < 0.3 ? B : M));
    commit();

    // Lower keel hull fin
    poly([[32, cy + 9], [58, cy + 9], [52, cy + 14], [36, cy + 14]], (vx, vy) => vy > 0.6 ? D : B);
    commit();

    // Rear engine nacelle bells
    rbox(16, cy - 7, 6, 4, 1, (vx, vy) => vx < 0.35 ? e : (vy < 0.5 ? M : D));
    rbox(15, cy - 3, 7, 8, 1, (vx, vy) => vx < 0.3 ? (pulse > 0.5 ? W : e) : (vy < 0.3 ? S1 : (vy > 0.7 ? D : M)));
    rbox(16, cy + 5, 6, 4, 1, (vx, vy) => vx < 0.35 ? e : (vy < 0.5 ? M : D));
    commit();

    // Main heavy armored hull (sharp prow pointing right to x=67)
    poly([
      [20, cy - 6], [41, cy - 8], [56, cy - 5], [67, cy + 1],
      [64, cy + 4], [53, cy + 9], [28, cy + 10], [20, cy + 6]
    ], (vx, vy, px, py) => {
      if (vy < 0.16) return A;
      if (vy < 0.34) return S1;
      if (py === cy + 2 && px >= 25 && px <= 60) return px % 7 === 0 ? D : R;
      if (py === cy + 3 && px >= 25 && px <= 58) return r;
      if (vy > 0.78) return D;
      if (vy > 0.58) return B;
      // Armor panel seams
      if ((px === 32 || px === 43 || px === 53) && py > cy - 5 && py < cy + 8) return B;
      return M;
    });
    // Glowing side portholes & bow sensor
    for (const px of [28, 36, 41, 49, 56]) {
      pset(px, cy - 2, (px + (t >> 3)) % 2 === 0 ? e : c);
    }
    pset(63, cy + 1, pulse > 0.45 ? y : R);
    commit();

    // Forward armor beak / upper deck plate
    poly([[45, cy - 6], [60, cy - 4], [66, cy + 1], [56, cy - 1], [45, cy - 1]], (vx, vy) => vy < 0.45 ? W : A);
    commit();

    // Command bridge tower
    poly([[26, cy - 7], [39, cy - 7], [37, cy - 17], [30, cy - 17]], (vx, vy) => {
      if (vy < 0.25) return A;
      if (vx > 0.65) return S1;
      if (vx < 0.25) return D;
      return M;
    });
    // Bridge visor strip
    rbox(31, cy - 14, 6, 3, 0, (vx) => vx > 0.55 ? (pulse > 0.5 ? W : e) : c);
    line(33, cy - 17, 33, cy - 22, M);
    pset(33, cy - 22, t % 12 < 6 ? R : y);
    commit();

    // Row of 3 twin-barrel deck turrets pointing right
    const turrets = [[42, cy - 9], [49, cy - 8], [56, cy - 6]];
    for (const [tx, ty] of turrets) {
      line(tx + 3, ty, tx + 7, ty - 1, S1);
      line(tx + 3, ty + 1, tx + 6, ty + 1, D);
      rbox(tx, ty - 2, 5, 4, 1, (vx, vy) => vy < 0.4 ? A : B);
      commit();
    }

    // Subtle underside glow near rear engine bay
    line(22, cy + 4, 24, cy + 4, pulse > 0.5 ? e : c);
    pset(21, cy - 1, W);

    return flush();
  };
})();
return spacebattleship_16bit;
},
function(){
const starfighter_16bit = (() => {
  // スターファイター　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 22, 42],     // 1 K outline
    [52, 66, 102],    // 2 D dark blue-grey shadow
    [104, 126, 166],  // 3 M cool grey-blue
    [172, 194, 226],  // 4 S light steel
    [224, 236, 250],  // 5 A off-white armor
    [252, 253, 255],  // 6 W pure white highlight
    [20, 68, 152],    // 7 b deep cobalt blue
    [36, 122, 228],   // 8 B vivid blue stripe/wing
    [76, 188, 252],   // 9 c bright cyan
    [170, 242, 255],  // 10 e pale cyan glint
    [38, 48, 76],     // 11 d canopy dark tint
    [255, 196, 70]    // 12 y tiny wingtip light
  ];
  const K=1,D=2,M=3,S1=4,A=5,W=6,b=7,B=8,c=9,e=10,d=11,y=12;
  const src = new Uint8Array(S * S);
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function rbox(x, y0, w, h, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) src[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    src.fill(0);
    L.fill(0);

    const cx = 36, cy = 36;
    const jetLen = 10 + Math.round((0.5 + 0.5 * Math.sin(ph * 4)) * 7);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 6);

    // Rear thruster plume (part of ship so it tilts cleanly together!)
    poly([[21, cy - 3], [21 - jetLen, cy + 1], [21, cy + 5]], (vx, vy, px, py) => {
      const dy = Math.abs(py - (cy + 1));
      if (vx > 0.72 && dy < 2) return W;
      if (vx > 0.4 && dy < 2.6) return e;
      return (px + py + t) % 2 === 0 ? c : B;
    });
    commit(b);

    // Far upper delta wing
    poly([[21, cy - 2], [44, cy - 2], [19, cy - 19], [16, cy - 16]], (vx, vy) => {
      if (vy < 0.25) return B;
      if (vy < 0.45) return c;
      if (vx > 0.6) return A;
      return S1;
    });
    commit();

    // Lower ventral fin
    poly([[21, cy + 5], [38, cy + 5], [20, cy + 15], [17, cy + 12]], (vx, vy) => vy > 0.65 ? b : B);
    commit();

    // Engine nozzle housing
    rbox(19, cy - 4, 7, 9, 1, (vx, vy) => {
      if (vx < 0.25) return pulse > 0.45 ? W : e;
      if (vy < 0.3) return S1;
      if (vy > 0.7) return D;
      return M;
    });
    commit();

    // Sleek main fuselage pointing right to x=65
    poly([
      [23, cy - 5], [40, cy - 5], [57, cy - 1], [65, cy + 1],
      [62, cy + 3], [46, cy + 6], [23, cy + 6]
    ], (vx, vy, px, py) => {
      if (vy < 0.2) return W;
      if (py === cy + 2 && px >= 25 && px <= 54) return B;
      if (py === cy + 3 && px >= 26 && px <= 50) return b;
      if (vy > 0.75) return M;
      if (vy > 0.52) return S1;
      return A;
    });
    // Nose cone blue tip accent
    poly([[57, cy - 1], [65, cy + 1], [62, cy + 3], [56, cy + 2]], (vx, vy) => vy < 0.45 ? c : B);
    commit();

    // Translucent cockpit canopy with reflection
    poly([[33, cy - 4], [49, cy - 2], [44, cy - 9], [36, cy - 9]], (vx, vy) => {
      if (vy < 0.28 && vx < 0.65) return W;
      if (vy < 0.52 && vx > 0.2 && vx < 0.7) return e;
      if (vy > 0.72) return d;
      return c;
    });
    pset(38, cy - 7, W);
    pset(39, cy - 7, e);
    commit();

    // Near foreground sharp delta wing + blaster tip
    poly([[20, cy + 2], [48, cy + 2], [17, cy + 13], [15, cy + 9]], (vx, vy, px, py) => {
      if (py <= cy + 4) return W;
      if (py >= cy + 8) return B;
      if (py === cy + 7) return c;
      return A;
    });
    rbox(32, cy + 1, 13, 3, 0, (vx, vy) => vy === 0 ? A : D);
    pset(45, cy + 2, pulse > 0.5 ? y : c);
    commit();

    // Subtle rotation around center + bobbing
    const angle = 0.095 * Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 1.6);
    const cs = Math.cos(angle), sn = Math.sin(angle);
    grid.fill(0);
    for (let j = 2; j < S - 2; j++) {
      for (let i = 2; i < S - 2; i++) {
        const dx = i - cx, dy = j - (cy + bob);
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy = Math.round(-sn * dx + cs * dy + cy);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) {
          const col = src[sy * S + sx];
          if (col) grid[j * S + i] = col;
        }
      }
    }
    return flush();
  };
})();
return starfighter_16bit;
},
function(){
const mechsuit_16bit = (() => {
  // メカスーツ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 18, 36],     // 1 K dark outline
    [24, 34, 68],     // 2 n dark navy
    [42, 62, 114],    // 3 N navy armor
    [76, 102, 158],   // 4 B steel blue highlight
    [118, 134, 166],  // 5 M mechanical grey
    [168, 184, 214],  // 6 S light grey armor shadow
    [220, 232, 248],  // 7 A white-blue armor
    [250, 252, 255],  // 8 W pure white specular
    [28, 156, 236],   // 9 c cyan glow
    [136, 234, 255],  // 10 e bright ice cyan
    [255, 194, 64],   // 11 y caution accent
    [214, 72, 62]     // 12 R shoulder trim
  ];
  const K=1,n=2,N1=3,B=4,M=5,S1=6,A=7,W=8,c=9,e=10,y=11,R=12;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function rbox(x, y0, w, h, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const px = x1 + bx * pu, py = y1 + by * pu;
        const dx = i - px, dy = j - py, pd = Math.hypot(dx, dy);
        if (pd <= rad) {
          const col = typeof fn === "function" ? fn(pu, pd / Math.max(0.5, rad), dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const step = Math.sin(ph);
    const bob = Math.round(Math.abs(step) * 2);
    const visorPulse = 0.5 + 0.5 * Math.sin(ph * 4);
    const jetOn = 0.5 + 0.5 * Math.sin(ph * 8);
    const cx = 37, ty = 30 - bob;

    // Far arm (right side, swinging gently opposite)
    cap(cx + 9, ty - 2, cx + 14 + step * 2, ty + 10, 3.6, (u, d, dx) => dx < 0 ? B : n);
    rbox(cx + 12 + Math.round(step * 2), ty + 9, 8, 7, 2, (vx, vy) => vy < 0.4 ? N1 : n);
    commit();

    // Backpack thruster puff (small glow shooting left/down)
    const puff = 3 + Math.round(jetOn * 4);
    poly([[cx - 19, ty - 1], [cx - 19 - puff, ty + 4 + puff], [cx - 13, ty + 4]], (vx, vy) => {
      if (vx > 0.55 && vy < 0.55) return W;
      if (vx > 0.3) return e;
      return c;
    });
    commit(c);

    // Backpack jetpack unit (on back / left)
    rbox(cx - 21, ty - 11, 12, 16, 2, (vx, vy) => {
      if (vy < 0.25) return B;
      if (vx < 0.35) return n;
      return N1;
    });
    rbox(cx - 20, ty + 1, 7, 5, 1, (vx, vy) => vy > 0.5 ? e : M);
    commit();

    // Far leg (stepping)
    const fLift = Math.max(0, -step) * 4;
    const fX = cx + 6 + step * 5;
    cap(cx + 3, ty + 13, fX, ty + 23 - fLift, 4, (u, d, dx) => dx < 0 ? N1 : n);
    rbox(fX - 4, ty + 22 - fLift, 11, 6, 2, (vx, vy) => vy < 0.35 ? N1 : n);
    commit();

    // Pelvis / waist core
    rbox(cx - 8, ty + 10, 17, 7, 2, (vx, vy) => vy < 0.35 ? B : n);
    commit();

    // Near leg (thick white-blue armor stepping opposite)
    const nLift = Math.max(0, step) * 4;
    const nX = cx - 4 - step * 5;
    cap(cx - 4, ty + 13, nX - 1, ty + 24 - nLift, 4.6, (u, d, dx) => dx < -1 ? W : (dx > 1 ? S1 : A));
    rbox(nX - 6, ty + 16 - Math.round(nLift * 0.6), 9, 5, 1, (vx, vy) => vy < 0.4 ? B : N1);
    rbox(nX - 6, ty + 23 - nLift, 13, 7, 2, (vx, vy) => vy < 0.3 ? W : (vy > 0.7 ? N1 : A));
    commit();

    // Heavy armored white & navy chest torso
    poly([
      [cx - 12, ty - 11], [cx + 10, ty - 11], [cx + 14, ty - 1],
      [cx + 11, ty + 11], [cx - 10, ty + 11], [cx - 13, ty + 1]
    ], (vx, vy, px, py) => {
      if (vy < 0.2) return W;
      if (vy > 0.72) return N1;
      if (vx > 0.7) return S1;
      if (py >= ty - 2 && py <= ty + 5 && px >= cx - 2 && px <= cx + 10) return B;
      return A;
    });
    // Glowing chest vent core
    rbox(cx + 2, ty - 1, 7, 5, 1, (vx, vy) => vy > 0.25 && vy < 0.75 ? (visorPulse > 0.5 ? e : c) : n);
    pset(cx - 2, ty + 6, y);
    pset(cx, ty + 6, y);
    commit();

    // Head dome & glowing cyan visor facing right
    rbox(cx - 6, ty - 20, 17, 11, 4, (vx, vy) => vy < 0.28 ? W : (vy > 0.75 ? S1 : A));
    rbox(cx + 1, ty - 17, 9, 5, 1, (vx, vy) => {
      if (vy === 1 && vx > 0.3 && vx < 0.8) return visorPulse > 0.4 ? W : e;
      return visorPulse > 0.65 ? e : c;
    });
    // Head crest antenna
    poly([[cx - 2, ty - 20], [cx - 6, ty - 25], [cx, ty - 22]], () => B);
    commit();

    // Near shoulder pauldron & heavy gauntlet arm
    rbox(cx - 14, ty - 10, 12, 10, 3, (vx, vy) => vy < 0.3 ? W : (vy > 0.75 ? N1 : A));
    pset(cx - 10, ty - 6, R);
    pset(cx - 9, ty - 6, R);
    cap(cx - 9, ty, cx - 2 - step * 3, ty + 11, 3.8, (u, d, dx) => dx < -1 ? B : (dx > 1 ? n : N1));
    rbox(cx - 5 - Math.round(step * 3), ty + 9, 10, 7, 2, (vx, vy) => vy < 0.35 ? W : (vy > 0.7 ? M : A));
    commit();

    return flush();
  };
})();
return mechsuit_16bit;
},
function(){
const hoverboard_16bit = (() => {
  // ホバーボード　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 22, 42],     // 1 K dark outline
    [52, 60, 88],     // 2 D dark silver underside
    [98, 114, 148],   // 3 B steel shadow
    [154, 174, 206],  // 4 M mid silver
    [208, 222, 240],  // 5 S bright silver
    [248, 251, 255],  // 6 W pure white glint
    [18, 92, 168],    // 7 b deep hover blue
    [32, 164, 242],   // 8 c cyan ring glow
    [136, 238, 255],  // 9 e bright ice cyan
    [222, 250, 255],  // 10 f ring core white-cyan
    [234, 72, 92]     // 11 R tiny accent tail stripe
  ];
  const K=1,D=2,B=3,M=4,S1=5,W=6,b=7,c=8,e=9,f=10,R=11;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bob = Math.round(Math.sin(ph) * 3.5);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
    const cy = 34 + bob;

    // Subtle floating glow arcs below the two repulsor rings
    const ringGlow = (rx0, ry0, offset) => {
      const p = 0.5 + 0.5 * Math.sin(ph * 4 + offset);
      const drop = Math.round(p * 4);
      const rad = 9 + Math.round(p * 2);
      ell(rx0, ry0 + 6 + drop, rad, 3, (nx, ny, nd, px, py) => {
        if (nd < 0.55) return 0;
        if ((px + py) % 2 === 0) return p > 0.5 ? e : c;
        return 0;
      });
      commit(0);
    };
    ringGlow(21, cy + 7, 0);
    ringGlow(48, cy + 1, 1.2);

    // Two glowing cyan repulsor rings mounted underneath board
    const drawPod = (px, py, phase) => {
      const bright = 0.5 + 0.5 * Math.sin(ph * 4 + phase);
      ell(px, py + 2, 10, 4.5, (nx, ny, nd) => {
        if (nd > 0.65) return bright > 0.5 ? e : c;
        if (nd > 0.3) return bright > 0.5 ? f : e;
        return b;
      });
      commit(b);
      ell(px, py - 1, 11, 4.2, (nx, ny, nd) => ny > 0.3 ? D : B);
      commit();
      ell(px, py + 1.5, 9, 3.2, (nx, ny, nd) => {
        if (nd < 0.42) return bright > 0.45 ? W : f;
        if (nd < 0.72) return e;
        return c;
      });
      commit(b);
    };
    drawPod(21, cy + 6, 0);
    drawPod(48, cy + 0, 1.2);

    // Rear angled edge / thick silver side wall facing slightly forward-right
    poly([
      [6, cy + 1], [18, cy + 5], [53, cy - 2], [63, cy - 9],
      [63, cy - 4], [52, cy + 4], [17, cy + 10], [6, cy + 6]
    ], (vx, vy, px, py) => {
      if (vy < 0.35) return B;
      if (px >= 16 && px <= 54 && py % 2 === 0 && vy > 0.5) return D;
      return M;
    });
    commit();

    // Streamlined silver top deck pointing right (sleek nose kick-up)
    poly([
      [6, cy + 1], [17, cy - 7], [51, cy - 13], [63, cy - 9],
      [53, cy - 2], [18, cy + 5]
    ], (vx, vy, px, py) => {
      if (vy < 0.25) return W;
      if (vx > 0.78 && vy < 0.65) return W;
      // Diagonal grip pad & cyan racing stripe
      const stripe = (py + Math.floor(px * 0.2));
      if (px > 18 && px < 50 && stripe >= cy - 1 && stripe <= cy + 0) return pulse > 0.5 ? e : c;
      if (px > 12 && px < 19 && vy > 0.45 && vy < 0.75) return R;
      if (vy > 0.75) return M;
      return S1;
    });
    // Crisp dark grip chevrons on board surface
    for (const gx of [25, 33, 41]) {
      const gy = cy - Math.round((gx - 25) * 0.22) - 4;
      pset(gx, gy, B); pset(gx + 1, gy + 1, B); pset(gx, gy + 2, B);
      pset(gx + 2, gy + 1, c);
    }
    commit();

    return flush();
  };
})();
return hoverboard_16bit;
},
function(){
const hoverbike_16bit = (() => {
  // ホバーバイク　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [28, 16, 30],     // 1 K outline
    [122, 22, 38],    // 2 r dark crimson shadow
    [194, 38, 50],    // 3 R deep red
    [240, 68, 66],    // 4 O bright red
    [255, 138, 120],  // 5 P red highlight
    [255, 232, 222],  // 6 W white glint
    [46, 52, 74],     // 7 D dark metal/seat
    [96, 108, 138],   // 8 B mid metal
    [168, 184, 212],  // 9 S silver metal
    [20, 92, 174],    // 10 b deep blue ring
    [40, 172, 246],   // 11 c vivid cyan ring
    [152, 242, 255]   // 12 e ice cyan core
  ];
  const K=1,r=2,R=3,O=4,P=5,W=6,D=7,B=8,S1=9,b=10,c=11,e=12;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function rbox(x, y0, w, h, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const rearBob = Math.round(Math.sin(ph) * 1.4);
    const frontBob = Math.round(Math.sin(ph + 0.9) * 3.0);
    const p1 = 0.5 + 0.5 * Math.sin(ph * 4);
    const p2 = 0.5 + 0.5 * Math.cos(ph * 4);
    const cy = 38;

    // Wheelless hover engine pods (rear + front glowing blue rings)
    const drawTurbine = (tx, ty, pulse) => {
      // Glowing pulse halo underneath
      ell(tx, ty + 6 + Math.round(pulse * 2), 9, 2.5, (nx, ny, nd, px, py) => (nd > 0.45 && (px + py) % 2 === 0) ? (pulse > 0.5 ? e : c) : 0);
      commit(b);
      // Dark housing shroud
      ell(tx, ty, 10, 5.2, (nx, ny) => ny < -0.2 ? S1 : (ny > 0.4 ? D : B));
      commit();
      // Inner cyan glowing hover ring
      ell(tx, ty + 2, 8.2, 3.3, (nx, ny, nd) => {
        if (nd < 0.35) return pulse > 0.45 ? W : e;
        if (nd < 0.7) return pulse > 0.45 ? e : c;
        return b;
      });
      commit(b);
    };
    drawTurbine(18, cy + 5 + rearBob, p1);
    drawTurbine(53, cy + 5 + frontBob, p2);

    // Lower mechanical chassis connecting pods
    poly([
      [18, cy - 1 + rearBob], [53, cy - 1 + frontBob],
      [51, cy + 4 + frontBob], [20, cy + 4 + rearBob]
    ], (vx, vy) => vy < 0.4 ? B : D);
    commit();

    // Rear exhaust jet flicker (subtle cyan/white tuft)
    poly([[10, cy - 3 + rearBob], [6 - Math.round(p1 * 2), cy - 1 + rearBob], [10, cy + 1 + rearBob]], () => p1 > 0.5 ? e : c);
    commit(b);

    // Sleek red streamlined cowling & tail fin facing right
    poly([
      [9, cy - 5 + rearBob], [19, cy - 11 + rearBob], [29, cy - 6 + rearBob],
      [39, cy - 6 + frontBob], [48, cy - 12 + frontBob], [61, cy - 4 + frontBob],
      [64, cy + 0 + frontBob], [54, cy + 2 + frontBob], [14, cy + 2 + rearBob]
    ], (vx, vy, px, py) => {
      if (vy < 0.18) return P;
      if (vy < 0.35) return O;
      if (px > 42 && py < cy - 5 + frontBob) return O;
      if (vy > 0.75) return r;
      if (px > 23 && px < 48 && py === cy - 2 + Math.round((rearBob + frontBob) * 0.5)) return S1;
      return R;
    });
    // Headlight & crisp white specular highlight
    pset(60, cy - 2 + frontBob, W);
    pset(61, cy - 2 + frontBob, e);
    pset(52, cy - 7 + frontBob, W);
    pset(53, cy - 6 + frontBob, P);
    commit();

    // Dark rider seat saddle
    poly([[21, cy - 8 + rearBob], [36, cy - 7 + frontBob], [35, cy - 3 + frontBob], [22, cy - 3 + rearBob]], (vx, vy) => vy < 0.4 ? B : D);
    commit();

    // Sleek blue tinted windscreen + silver handlebar grip
    poly([[44, cy - 11 + frontBob], [51, cy - 17 + frontBob], [55, cy - 13 + frontBob], [49, cy - 8 + frontBob]], (vx, vy) => {
      if (vy < 0.35 && vx > 0.2) return W;
      if (vy < 0.65) return e;
      return c;
    });
    commit();
    rbox(40, cy - 13 + frontBob, 6, 3, 1, (vx, vy) => vy === 0 ? S1 : D);
    commit();

    return flush();
  };
})();
return hoverbike_16bit;
},
function(){
const deepseasub_16bit = (() => {
  // 深海探査艇　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 22, 40],     // 1 K dark outline
    [66, 82, 114],    // 2 D deep slate shadow
    [122, 144, 178],  // 3 M cool grey-blue shadow
    [186, 204, 228],  // 4 S pale grey-blue
    [234, 242, 252],  // 5 A off-white hull
    [255, 255, 255],  // 6 W pure white
    [214, 134, 34],   // 7 O deep yellow-orange trim
    [250, 198, 56],   // 8 Y warm yellow lamp
    [255, 242, 146],  // 9 y bright beam pale yellow
    [24, 96, 166],    // 10 b deep glass blue
    [64, 178, 242],   // 11 c cyan glass / bubble
    [176, 240, 255]   // 12 e light bubble cyan
  ];
  const K=1,D=2,M=3,S1=4,A=5,W=6,O=7,Y=8,y=9,b=10,c=11,e=12;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function rbox(x, y0, w, h, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * pu), dy = j - (y1 + by * pu);
        if (Math.hypot(dx, dy) <= rad) {
          const col = typeof fn === "function" ? fn(pu, dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.4);
    const cy = 37 + bob;
    const flicker = 0.5 + 0.5 * Math.sin(ph * 6);
    const grip = 0.5 + 0.5 * Math.sin(ph * 2);

    // Bright yellow headlight beam (opaque dithered cone pointing right)
    const reach = 19 + Math.round(flicker * 3);
    poly([[46, cy - 11], [46 + reach, cy - 19], [46 + reach, cy + 1], [46, cy - 7]], (vx, vy, px, py) => {
      if (vx < 0.35) return flicker > 0.4 ? W : y;
      if (vx < 0.65) return (px + py) % 2 === 0 ? y : Y;
      return (px + py) % 2 === 0 ? Y : 0;
    });
    commit(0);

    // Rear tail housing, rudder fin & spinning shrouded propeller
    poly([[8, cy - 6], [23, cy - 9], [23, cy + 8], [10, cy + 5]], (vx, vy) => vy < 0.25 ? A : (vy > 0.72 ? M : S1));
    poly([[10, cy - 6], [16, cy - 15], [22, cy - 15], [19, cy - 6]], (vx, vy) => vy < 0.3 ? Y : O);
    commit();
    const spinH = 3 + Math.round(Math.abs(Math.sin(ph * 8)) * 4);
    rbox(6, cy - spinH, 3, spinH * 2, 1, (vx, vy) => vy < 0.4 ? S1 : D);
    commit();

    // Far robotic arm (slightly higher/back)
    const jaw1 = Math.round(grip * 2);
    cap(40, cy + 6, 51, cy + 3, 1.8, M);
    cap(51, cy + 3, 58, cy + 5, 1.6, S1);
    cap(58, cy + 5, 62, cy + 2 - jaw1, 1.2, D);
    cap(58, cy + 5, 62, cy + 7 + jaw1, 1.2, D);
    commit();

    // Bottom landing skid bar
    rbox(18, cy + 15, 24, 3, 1, D);
    rbox(22, cy + 11, 3, 5, 0, M);
    rbox(35, cy + 11, 3, 5, 0, M);
    commit();

    // Top hatch tower & lamp mount
    rbox(27, cy - 20, 12, 8, 2, (vx, vy) => vy < 0.3 ? Y : O);
    rbox(39, cy - 13, 8, 7, 2, (vx, vy) => vx > 0.7 ? (flicker > 0.4 ? W : y) : D);
    pset(45, cy - 10, W);
    pset(45, cy - 9, y);
    commit();

    // Main white round pressure sphere
    ell(33, cy, 16, 15, (nx, ny, nd) => {
      const dist = Math.hypot(nx + 0.35, ny + 0.38);
      if (ny > 0.08 && ny < 0.25) return nx > 0.2 ? Y : O;
      if (dist < 0.38) return W;
      if (dist < 0.75) return A;
      if (ny > 0.45 || nx < -0.4) return M;
      return S1;
    });
    // Spherical observation viewport dome on right front
    ell(41, cy - 2, 7.5, 6.8, (nx, ny, nd) => {
      const d = Math.hypot(nx + 0.3, ny + 0.3);
      if (d < 0.35) return W;
      if (d < 0.72) return e;
      if (ny > 0.35) return b;
      return c;
    });
    commit();

    // Near robotic manipulator arm with opening/closing pincer
    const jaw2 = Math.round(grip * 2.5);
    cap(35, cy + 10, 48, cy + 12, 2.1, (u, dx, dy) => dy < 0 ? S1 : D);
    cap(48, cy + 12, 57, cy + 10, 1.8, (u, dx, dy) => dy < 0 ? A : M);
    ell(48, cy + 12, 2.6, 2.6, Y);
    cap(57, cy + 10, 63, cy + 6 - jaw2, 1.4, B => B ? M : D);
    cap(57, cy + 10, 63, cy + 13 + jaw2, 1.4, M);
    commit();

    // Two rising bubbles floating upward clearly ahead of arms
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      const bx = 59 + k * 5 + Math.round(Math.sin(u * Math.PI * 2) * 1.5);
      const by = 40 - Math.round(u * 30);
      if (by >= 8 && by <= 44) {
        const br = k === 0 ? 2.6 : 2;
        ell(bx, by, br, br, (nx, ny) => (nx < -0.1 && ny < -0.1) ? W : e);
        commit(c);
      }
    }

    return flush();
  };
})();
return deepseasub_16bit;
},
function(){
const balloonship_16bit = (() => {
  // 気球船　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [34, 20, 24],     // 1 K dark outline
    [98, 52, 28],     // 2 H dark wood
    [146, 84, 42],    // 3 J mid wood
    [194, 126, 68],   // 4 O light wood / leather strap
    [190, 166, 134],  // 5 C cream balloon shadow
    [226, 208, 174],  // 6 c cream balloon mid
    [248, 238, 212],  // 7 A cream light
    [255, 252, 242],  // 8 W pure white sail/glint
    [186, 204, 224],  // 9 S sail cool shadow
    [206, 72, 62],    // 10 R small pennant red
    [238, 194, 68]    // 11 Y brass trim
  ];
  const K=1,H=2,J=3,O=4,C=5,c=6,A=7,W=8,S1=9,R=10,Y=11;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function line(x1, y1, x2, y2, col) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, col);
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bob = Math.round(Math.sin(ph) * 2.5);
    const swell = Math.sin(ph * 2);
    const bx = 36, by = 24 + bob;
    const sy = 52 + bob;

    // Suspension ropes from balloon harness down to wooden ship deck
    line(22, by + 11, 27, sy - 2, H);
    line(31, by + 14, 33, sy - 2, H);
    line(43, by + 14, 41, sy - 2, H);
    line(51, by + 11, 47, sy - 2, H);
    commit(0);

    // Rear tail rudder fin behind balloon
    poly([[10, by - 4], [17, by - 2], [17, by + 5], [10, by + 8]], (vx, vy) => vy < 0.4 ? R : H);
    commit();

    // Large cream oval gasbag balloon with ribs & harness bands
    ell(bx, by, 26, 15, (nx, ny, nd, px, py) => {
      // Leather equatorial & vertical harness straps
      if (Math.abs(ny) < 0.14) return O;
      if (Math.abs(nx - 0.5) < 0.08 || Math.abs(nx + 0.46) < 0.08) return O;
      // Longitudinal fabric seams
      const seam = Math.abs(ny - Math.sin(nx * 1.1) * 0.15);
      const rib = (Math.abs(ny - 0.45) < 0.06 || Math.abs(ny + 0.45) < 0.06);
      if (rib && seam >= 0) return C;
      const lit = Math.hypot(nx + 0.25, ny + 0.35);
      if (lit < 0.45) return W;
      if (lit < 0.85) return A;
      if (ny > 0.45) return C;
      return c;
    });
    // Brass nose cap on right
    ell(bx + 24, by, 3, 4, Y);
    commit();

    // Small mast and billowing white sail between balloon & hull
    line(37, sy - 14, 37, sy - 1, H);
    const bulge = 2 + Math.round((swell * 0.5 + 0.5) * 3.5);
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      const curve = Math.sin(u * Math.PI);
      pts.push([38 + Math.round(curve * (7 + bulge)), sy - 13 + Math.round(u * 10)]);
    }
    for (let k = 8; k >= 0; k--) {
      const u = k / 8;
      pts.push([37 + Math.round(Math.sin(u * Math.PI) * 2), sy - 13 + Math.round(u * 10)]);
    }
    poly(pts, (vx, vy) => (vx > 0.45 && vy < 0.65) ? W : S1);
    commit();

    // Small rear red pennant flag flapping
    const fw = Math.round(Math.sin(ph * 4) * 1.5);
    poly([[22, sy - 9], [22, sy - 3], [14, sy - 5 + fw]], R);
    line(22, sy - 9, 22, sy - 1, H);
    commit();

    // Wooden ship hull pointing right with bowsprit
    line(50, sy - 2, 60, sy - 7, O);
    commit();
    poly([
      [21, sy - 3], [49, sy - 3], [56, sy - 5], [51, sy + 5],
      [43, sy + 8], [26, sy + 8], [20, sy + 2]
    ], (vx, vy, px, py) => {
      if (vy < 0.2) return O;
      if (vy > 0.72) return H;
      if (py === sy + 1 && (px === 28 || px === 35 || px === 42)) return Y;
      if (py === sy + 4) return H;
      return J;
    });
    commit();

    return flush();
  };
})();
return balloonship_16bit;
},
function(){
const steamship_16bit = (() => {
  // 蒸気船　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 18, 32],     // 1 K dark outline
    [40, 44, 64],     // 2 D black hull highlight
    [68, 76, 102],    // 3 B dark steel top
    [138, 42, 46],    // 4 r dark red
    [214, 60, 56],    // 5 R funnel & waterline red
    [248, 122, 104],  // 6 P red glint
    [168, 184, 210],  // 7 S cabin shadow
    [226, 236, 248],  // 8 A white cabin / puff shadow
    [255, 255, 255],  // 9 W pure white
    [255, 224, 120],  // 10 y warm porthole glow
    [68, 152, 220]    // 11 c glass tint
  ];
  const K=1,D=2,B=3,r=4,R=5,P=6,S1=7,A=8,W=9,y=10,c=11;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function line(x1, y1, x2, y2, col) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, col);
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function rbox(x, y0, w, h, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bowBob = Math.round(Math.sin(ph) * 1.5);
    const sy = 44 + Math.round(Math.sin(ph - 0.5) * 1.0);

    // Alternating round white steam puffs rising from twin funnels
    const puff = (fx, fy, offset) => {
      for (let k = 0; k < 2; k++) {
        const u = ((t + offset + k * 24) % 48) / 48;
        if (u > 0.85) continue;
        const p = u / 0.85;
        const px = fx - Math.round(p * 7) + Math.round(Math.sin(p * Math.PI * 2) * 1);
        const py = fy - Math.round(p * 17);
        const rad = 2.6 + p * 3.0;
        if (py - rad < 4) continue;
        ell(px, py, rad, rad * 0.85, (nx, ny) => ny > 0.35 ? S1 : (ny < -0.15 ? W : A));
        commit(S1);
      }
    };
    puff(26, sy - 19, 0);
    puff(38, sy - 19, 24);

    // Bow mast & rigging line
    line(54, sy - 2 + bowBob, 54, sy - 18 + bowBob, D);
    line(54, sy - 17 + bowBob, 62, sy - 1 + bowBob, S1);
    commit();

    // Twin red-and-black funnels
    for (const fx of [24, 36]) {
      poly([
        [fx, sy - 17], [fx + 7, sy - 17], [fx + 6, sy - 6], [fx - 1, sy - 6]
      ], (vx, vy) => {
        if (vy < 0.34) return vx > 0.3 ? D : B;
        if (vx < 0.25) return P;
        if (vx > 0.72) return r;
        return R;
      });
      commit();
    }

    // White upper superstructure cabins
    rbox(18, sy - 9, 29, 7, 1, (vx, vy) => vy < 0.3 ? W : (vy > 0.75 ? S1 : A));
    rbox(22, sy - 5, 22, 4, 0, A);
    for (const px of [21, 26, 31, 36, 41]) {
      rbox(px, sy - 7, 3, 2, 0, c);
    }
    commit();

    // White lower main deck cabin
    rbox(14, sy - 3, 39, 7, 1, (vx, vy) => vy < 0.25 ? W : (vy > 0.75 ? S1 : A));
    for (const px of [17, 22, 27, 32, 37, 42, 47]) {
      rbox(px, sy - 1, 2, 2, 0, px % 2 === 0 ? c : y);
    }
    commit();

    // Black ocean liner hull with sharp right bow & red waterline stripe
    poly([
      [8, sy + 2], [58, sy + 1 + bowBob], [64, sy + 0 + bowBob],
      [58, sy + 14 + bowBob * 0.5], [13, sy + 14], [9, sy + 8]
    ], (vx, vy, px, py) => {
      if (vy > 0.72) return r;
      if (vy > 0.58) return R;
      if (vy < 0.16) return B;
      return D;
    });
    for (let px = 16; px <= 52; px += 6) {
      pset(px, sy + 6, y);
      pset(px + 1, sy + 6, W);
    }
    commit();

    return flush();
  };
})();
return steamship_16bit;
},
function(){
const yacht_16bit = (() => {
  // ヨット　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 26, 48],     // 1 K dark outline
    [52, 74, 118],    // 2 D mast/hull deep shadow
    [98, 128, 174],   // 3 S cool blue-grey shadow
    [186, 210, 238],  // 4 A ice blue shade
    [232, 242, 252],  // 5 a off-white
    [255, 255, 255],  // 6 W pure white sail/hull
    [24, 96, 188],    // 7 b deep yacht blue
    [48, 152, 236],   // 8 B vivid blue sail/stripe
    [116, 206, 255],  // 9 c bright blue highlight
    [224, 72, 76]     // 10 R mast pennant
  ];
  const K=1,D=2,S1=3,A=4,a=5,W=6,b=7,B=8,c=9,R=10;
  const src = new Uint8Array(S * S);
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function line(x1, y1, x2, y2, col) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, col);
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let k0 = 0, k = pts.length - 1; k0 < pts.length; k = k0++) {
          const xa = pts[k0][0], ya = pts[k0][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) src[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    src.fill(0);
    L.fill(0);

    const billow = Math.sin(ph * 2);
    const b1 = 3 + Math.round((billow * 0.5 + 0.5) * 4);
    const b2 = 2 + Math.round((billow * 0.5 + 0.5) * 3);
    const mx = 35, topY = 9, deckY = 50;

    // Tiny mast pennant
    poly([[mx, topY], [mx, topY + 3], [mx - 7, topY + 1 + Math.round(billow)]], R);
    commit();

    // Blue-and-white mainsail (left billowing triangle)
    const mPts = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const sx = mx - Math.round(21 * u - Math.sin(u * Math.PI) * b1 * 0.65);
      mPts.push([sx, topY + 3 + Math.round(u * (deckY - topY - 8))]);
    }
    mPts.push([mx - 1, deckY - 5]);
    poly(mPts, (vx, vy, px, py) => {
      if (vy > 0.36 && vy < 0.52) return vx > 0.6 ? c : B;
      if (vy > 0.66 && vy < 0.78) return b;
      if (vx > 0.55) return W;
      if (vx < 0.25) return A;
      return a;
    });
    commit();

    // White jib sail (right billowing triangle)
    const jPts = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const jx = mx + 2 + Math.round(23 * u + Math.sin(u * Math.PI) * b2 * 0.85);
      jPts.push([jx, topY + 6 + Math.round(u * (deckY - topY - 9))]);
    }
    jPts.push([mx + 2, deckY - 4]);
    poly(jPts, (vx, vy) => {
      if (vy > 0.72) return A;
      if (vx < 0.35) return B;
      if (vx > 0.7) return W;
      return a;
    });
    commit();

    // Tall mast & boom
    line(mx, topY, mx, deckY, D);
    line(mx + 1, topY + 2, mx + 1, deckY, S1);
    line(mx - 22, deckY - 5, mx + 1, deckY - 5, D);
    commit();

    // Slender white yacht hull facing right with crisp blue racing stripe
    poly([
      [11, deckY - 1], [34, deckY - 4], [48, deckY - 1], [63, deckY - 3],
      [58, deckY + 6], [49, deckY + 10], [18, deckY + 10], [12, deckY + 6]
    ], (vx, vy, px, py) => {
      if (vy < 0.22) return W;
      if (py === deckY + 3) return B;
      if (py === deckY + 4) return b;
      if (vy > 0.72) return S1;
      return a;
    });
    // Tiny cabin dark pane on hull
    poly([[31, deckY - 2], [44, deckY - 2], [43, deckY + 1], [32, deckY + 1]], D);
    pset(35, deckY - 1, c); pset(40, deckY - 1, c);
    commit();

    // Gentle rolling tilt as it sails forward
    const angle = 0.055 * Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 1.4);
    const cx = 37, cy = 38;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    grid.fill(0);
    for (let j = 2; j < S - 2; j++) {
      for (let i = 2; i < S - 2; i++) {
        const dx = i - cx, dy = j - (cy + bob);
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy = Math.round(-sn * dx + cs * dy + cy);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) {
          const col = src[sy * S + sx];
          if (col) grid[j * S + i] = col;
        }
      }
    }
    return flush();
  };
})();
return yacht_16bit;
},
function(){
const kayak_16bit = (() => {
  // カヤック　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [32, 18, 22],     // 1 K dark outline
    [136, 46, 18],    // 2 h deep orange shadow
    [206, 86, 22],    // 3 O rich orange
    [244, 134, 34],   // 4 o bright orange
    [255, 194, 88],   // 5 G orange highlight
    [255, 240, 200],  // 6 W glint
    [42, 46, 62],     // 7 D dark cockpit & paddle shaft
    [82, 92, 118],    // 8 B grey rim/shaft highlight
    [248, 202, 54],   // 9 Y paddle blade yellow
    [204, 138, 26]    // 10 y paddle blade shade
  ];
  const K=1,h=2,O=3,o=4,G=5,W=6,D=7,B=8,Y=9,y=10;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * pu), dy = j - (y1 + by * pu);
        if (Math.hypot(dx, dy) <= rad) {
          const col = typeof fn === "function" ? fn(pu, dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bowLift = Math.round(Math.sin(ph) * 2.0);
    const cy = 41;

    // Far-side pointed bright orange kayak hull
    poly([
      [5, cy - 1 - bowLift * 0.4], [18, cy - 7], [53, cy - 7 + bowLift * 0.4],
      [66, cy - 2 + bowLift], [56, cy + 7 + bowLift * 0.4],
      [44, cy + 10], [26, cy + 10], [13, cy + 6]
    ], (vx, vy, px, py) => {
      if (vy < 0.25) return G;
      if (vy < 0.48) return o;
      if (vy > 0.78) return h;
      if (py === cy + 4 && px > 16 && px < 56) return h;
      return O;
    });
    // White glint along top bow deck ridge
    pset(47, cy - 5, W); pset(49, cy - 5, W); pset(51, cy - 4, G);
    // Deck bungee cord ticks
    pset(47, cy - 2, D); pset(50, cy - 3, D); pset(53, cy - 2, D);
    pset(18, cy - 2, D); pset(21, cy - 3, D);
    commit();

    // Open dark cockpit coaming rim
    ell(35, cy - 2, 11.5, 4.8, (nx, ny) => ny < -0.3 ? B : D);
    ell(35, cy - 1, 9.2, 3.2, (nx, ny) => ny > 0.2 ? K : h);
    commit();

    // Double-bladed paddle rocking left-right across cockpit
    const tilt = 0.56 * Math.sin(ph * 2 + 0.85);
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const px0 = 35, py0 = 34 + Math.round(Math.sin(ph) * 0.8);
    const half = 16;
    const x1 = px0 - cs * half, y1 = py0 - sn * half;
    const x2 = px0 + cs * half, y2 = py0 + sn * half;

    cap(x1, y1, x2, y2, 1.3, (u, dx, dy) => dy < 0 ? B : D);
    commit();

    const drawBlade = (bx, by, sign) => {
      const ex = bx + sign * cs * 7;
      const ey = by + sign * sn * 7;
      cap(bx, by, ex, ey, 3.8, (u, dx, dy) => {
        if (dy < -1) return W;
        if (dy > 1.2) return y;
        return Y;
      });
      commit();
    };
    drawBlade(x1, y1, -1);
    drawBlade(x2, y2, 1);

    return flush();
  };
})();
return kayak_16bit;
}
]);
