window.pixelBatch("3461-mono",[
function(){
const neon_rain_canopy_mono = (() => {
  // サイバー発光シェルター 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Arched back support columns & curved struts
    rect(34, 55, 8, 71, (x, y) => x < 37 ? 1 : dither(x, y, 10.5));
    rect(114, 55, 8, 71, (x, y) => x < 116 ? dither(x, y, 6.2) : dither(x, y, 13.5));
    line(38, 63, 25, 42, 2, 3);
    line(38, 63, 25, 42, 1, 1);
    line(118, 63, 131, 42, 2, 3);
    line(118, 63, 131, 42, 1, 1);
    // Base foot tabs
    rect(29, 122, 18, 7, (x, y) => y === 122 ? 1 : dither(x, y, 13.8));
    rect(109, 122, 18, 7, (x, y) => y === 122 ? 1 : dither(x, y, 13.8));

    // 2. Translucent back glass panel with diagonal engraving glint
    for (let y = 55; y <= 104; y++) {
      for (let x = 42; x <= 113; x++) {
        const diag = (x - 42) + (y - 55);
        if (diag > 26 && diag < 34) {
          px(x, y, 1);
        } else if (y < 72) {
          px(x, y, dither(x, y, 3.2));
        } else {
          px(x, y, dither(x, y, 6.2));
        }
      }
    }
    rect(77, 55, 2, 49, 2);

    // 3. Sleek metallic bench under canopy
    rect(44, 99, 68, 7, (x, y) => y <= 101 ? 1 : dither(x, y, 5.5));
    rect(44, 106, 68, 4, (x, y) => dither(x, y, 13.5));
    // Armrests & center divider
    rect(42, 91, 5, 17, (x, y) => x <= 43 ? 1 : dither(x, y, 8.8));
    rect(76, 93, 4, 13, (x, y) => dither(x, y, 10.5));
    rect(109, 91, 5, 17, (x, y) => dither(x, y, 12.2));
    // Bench legs
    rect(53, 110, 6, 15, (x, y) => dither(x, y, 13.5));
    rect(97, 110, 6, 15, (x, y) => dither(x, y, 13.5));
    // Under-bench subtle glowing neon strip
    curK = 2;
    rect(59, 107, 38, 3, (x, y) => (y === 107 || y === 109) ? 2 : 1);

    // 4. Curved translucent glass canopy roof
    curK = 1;
    for (let x = 18; x <= 138; x++) {
      const nx = (x - 78) / 60;
      const topY = Math.round(27 + nx * nx * 21);
      const botY = Math.round(44 + nx * nx * 19);
      for (let y = topY + 2; y <= botY - 2; y++) {
        const mid = (topY + botY) * 0.5;
        px(x, y, dither(x, y, y < mid ? 2.8 : 6.2));
      }
      // Curved structural glass ribs
      if (x === 37 || x === 38 || x === 77 || x === 78 || x === 117 || x === 118) {
        for (let y = topY; y <= botY; y++) px(x, y, 2);
      }
    }

    // 5. Dual neon rim edge (purple top / cyan bottom) with left->right traveling wave
    const waveX = 18 + (((t / N) * 2 * 120) % 120);
    for (let x = 18; x <= 138; x++) {
      const nx = (x - 78) / 60;
      const topY = Math.round(27 + nx * nx * 21);
      const botY = Math.round(44 + nx * nx * 19);
      const isPulse = Math.abs(x - waveX) < 14;
      // Top neon tube (crisp black border around white pulse core)
      px(x, topY, 2);
      px(x, topY + 1, isPulse ? 1 : dither(x, topY + 1, 7.5));
      px(x, topY + 2, isPulse ? 1 : 2);
      px(x, topY + 3, 2);
      // Bottom neon tube
      px(x, botY - 3, 2);
      px(x, botY - 2, isPulse ? 1 : dither(x, botY - 2, 3.2));
      px(x, botY - 1, isPulse ? 1 : 1);
      px(x, botY, 2);
    }

    // 6. Sliding glowing raindrop streaks on roof & back panel
    curK = 2;
    const drops = [
      [34, 0], [51, 5], [70, 9], [86, 2], [103, 7], [122, 4], [61, 11], [95, 13]
    ];
    drops.forEach(([dx, phase], di) => {
      const u = ((t + phase * 3) % 16) / 16;
      const ry = Math.round(33 + u * 64);
      const rx = dx + Math.round(u * 6);
      if (di % 2 === 0 && ry < 56) {
        line(rx - 2, ry - 4, rx, ry, 1, 0);
        px(rx, ry + 1, 2, 2);
      } else if (ry >= 57 && ry <= 100) {
        line(rx - 1, ry - 3, rx, ry, 1, 0);
        px(rx + 1, ry, 2, 2);
      }
    });

    flush();
    return canvas;
  };
})();
return neon_rain_canopy_mono;
},
function(){
const maglev_rail_pylon_mono = (() => {
  // 磁気浮上ガイド支柱 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function line(x0, y0, x1, y1, v) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(ax, ay, v);
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Concrete plinth base
    poly([[50,137],[106,137],[99,124],[57,124]], (x, y) => y <= 126 ? 1 : dither(x, y, 5.2));
    rect(50, 135, 56, 6, (x, y) => y === 135 || y === 140 ? 2 : dither(x, y, 12.2));

    // 2. Tall white Y-shaped concrete pylon
    poly([[61,124],[95,124],[91,84],[65,84]], (x, y) => {
      if (x < 71) return 1;
      if (x < 79) return dither(x, y, 2.2);
      if (x < 88) return dither(x, y, 5.5);
      return dither(x, y, 9.8);
    });
    // Vertical architectural seam groove
    rect(76, 89, 4, 34, (x, y) => (x === 76 || x === 79) ? 2 : dither(x, y, 8.8));
    // Left Y-arm
    poly([[65,88],[78,88],[51,53],[29,53]], (x, y) => dither(x, y, x < 48 ? 2.5 : 5.8));
    // Right Y-arm
    poly([[78,88],[91,88],[127,53],[105,53]], (x, y) => dither(x, y, x > 100 ? 10.2 : 6.2));
    // Recessed shadow arch cutout under deck
    poly([[67,82],[89,82],[103,59],[53,59]], (x, y) => {
      if (y <= 62) return 2;
      return dither(x, y, y < 68 ? 13.8 : 10.5);
    });
    line(29, 53, 65, 88, 1);
    line(78, 88, 105, 53, 1);

    // 3. Elevated perspective maglev guideway track deck
    poly([[19,46],[137,46],[137,57],[19,57]], (x, y) => {
      if (y === 46 || y === 56) return 2;
      if (y >= 52) return dither(x, y, 13.2);
      return dither(x, y, x < 60 ? 6.5 : 9.8);
    });
    poly([[42,23],[114,23],[137,46],[19,46]], (x, y) => {
      if (y <= 25) return 1;
      if (x < 56) return dither(x, y, 2.0);
      return dither(x, y, 4.5);
    });

    // 4. Twin magnetic coil tracks with pulses racing front -> back
    const pulseU = (t / N) * 3;
    const segs = 12;
    for (let s = 0; s < segs; s++) {
      const u = s / segs;
      const y = Math.round(44 - u * 19);
      const lx1 = Math.round(33 + u * 19);
      const lx2 = Math.round(51 + u * 12);
      const rx1 = Math.round(105 - u * 12);
      const rx2 = Math.round(123 - u * 19);
      const d1 = Math.abs(u - (pulseU % 1));
      const d2 = Math.abs(u - ((pulseU + 0.5) % 1));
      const hit = d1 < 0.14 || d2 < 0.14;
      rect(lx1, y - 1, Math.max(4, lx2 - lx1), 2, (x, py) => hit ? 1 : 2);
      rect(rx1, y - 1, Math.max(4, rx2 - rx1), 2, (x, py) => hit ? 1 : 2);
      if (hit) {
        px(lx1 - 1, y - 1, 2); px(lx2, y - 1, 2);
        px(rx1 - 1, y - 1, 2); px(rx2, y - 1, 2);
      }
    }
    // Center magnetic guide rail groove
    poly([[71,25],[85,25],[89,46],[67,46]], (x, y) => {
      if (x === 71 || x === 85) return 2;
      return ((y + Math.floor(t / 2)) & 2) ? 1 : 2;
    });

    // 5. Side blinking status lights
    const blink = (t % 16) < 8;
    rect(25, 50, 7, 4, (x, y) => (y === 50 || y === 53 || x === 25 || x === 31) ? 2 : (blink ? 1 : dither(x, y, 9)));
    rect(124, 50, 7, 4, (x, y) => (y === 50 || y === 53 || x === 124 || x === 130) ? 2 : (blink ? 1 : dither(x, y, 9)));
    rect(74, 100, 8, 5, (x, y) => (y === 100 || y === 104 || x === 74 || x === 81) ? 2 : (blink ? 1 : 2));

    flush();
    return canvas;
  };
})();
return maglev_rail_pylon_mono;
},
function(){
const cybernetic_arm_mono = (() => {
  // サイバー義手 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, d) : fn);
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const grip = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2);
    const pulse = Math.sin((t / N) * Math.PI * 2 * 3) > 0.25;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Wrist socket collar on left
    rrect(17, 61, 17, 36, 4, (x, y) => y < 69 ? 1 : dither(x, y, y < 84 ? 10.5 : 14.2));
    rect(21, 65, 9, 27, (x, y) => dither(x, y, 13.5));

    // 2. Glowing synthetic muscle fibers running beneath armor plates
    rect(30, 65, 48, 27, (x, y) => {
      const band = ((y + (pulse ? 2 : 0)) % 4) < 2;
      if (band) return pulse ? 1 : dither(x, y, 2.5);
      return dither(x, y, 9.5);
    });

    // 3. Upper & lower segmented forearm armor plates
    poly([[30,57],[57,55],[59,74],[32,76]], (x, y) => {
      if (y <= 60) return 1;
      if (y >= 73) return 2;
      return dither(x, y, y < 66 ? 2.5 : 6.2);
    });
    poly([[30,86],[59,84],[57,101],[30,99]], (x, y) => {
      if (y <= 88) return dither(x, y, 8.8);
      if (y >= 99) return 2;
      return dither(x, y, 13.5);
    });
    // Forearm joint piston + second segmented plate
    poly([[61,59],[80,59],[82,76],[61,76]], (x, y) => {
      if (y <= 62) return dither(x, y, 8.8);
      return dither(x, y, 13.8);
    });
    poly([[61,84],[82,84],[80,99],[61,99]], (x, y) => {
      if (y <= 87) return 1;
      return dither(x, y, 5.5);
    });
    // Glowing elbow/wrist conduit line
    rect(38, 78, 38, 4, (x, y) => (y === 78 || y === 81) ? 2 : (pulse ? 1 : dither(x, y, 3.0)));

    // 4. Mechanical palm chassis
    poly([[78,61],[103,59],[107,97],[78,97]], (x, y) => {
      if (y <= 64) return 1;
      if (y <= 73) return dither(x, y, 3.2);
      if (x < 89) return dither(x, y, 6.2);
      return dither(x, y, 10.5);
    });
    rect(95, 65, 8, 27, 2);
    ellipse(89, 72, 2.6, 2.6, pulse ? 1 : 2);
    ellipse(89, 82, 2.6, 2.6, pulse ? 1 : 2);

    // 5. Articulated thumb (lower right)
    const thAng = 0.72 - grip * 0.62;
    const tx1 = 93 + Math.cos(thAng) * 17, ty1 = 93 + Math.sin(thAng) * 15;
    const tx2 = tx1 + Math.cos(thAng - 0.5 - grip * 0.5) * 13;
    const ty2 = ty1 + Math.sin(thAng - 0.5 - grip * 0.5) * 13;
    line(93, 93, tx1, ty1, 2, 4);
    line(93, 93, tx1, ty1, 1, 2);
    line(93, 91, tx1, ty1 - 2, 1, 0);
    line(tx1, ty1, tx2, ty2, 2, 3);
    line(tx1, ty1, tx2, ty2, (x, y) => dither(x, y, 8.5), 1);
    ellipse(tx1, ty1, 2.6, 2.6, pulse ? 1 : 2);

    // 6. Four articulated metallic fingers curling smoothly into fist
    const baseY = [61, 72, 82, 91];
    const lens = [[17, 13], [19, 15], [17, 13], [13, 10]];
    for (let f = 0; f < 4; f++) {
      const sy = baseY[f];
      const by = (f - 1.5) * 0.14;
      const a1 = by + grip * 1.15;
      const a2 = by + grip * 2.25;
      const x1 = 103 + Math.cos(a1) * lens[f][0];
      const y1 = sy + Math.sin(a1) * lens[f][0];
      const x2 = x1 + Math.cos(a2) * lens[f][1];
      const y2 = y1 + Math.sin(a2) * lens[f][1];
      line(103, sy, x1, y1, 2, 3);
      line(103, sy, x1, y1, f % 2 === 0 ? 1 : dither(103, sy, 4), 1);
      line(x1, y1, x2, y2, 2, 3);
      line(x1, y1, x2, y2, f % 2 === 0 ? dither(x1, y1, 8.5) : dither(x1, y1, 4.2), 1);
      ellipse(103, sy, 2.4, 2.4, pulse ? 1 : 2);
      ellipse(x1, y1, 2.4, 2.4, pulse ? 1 : 2);
    }

    flush();
    return canvas;
  };
})();
return cybernetic_arm_mono;
},
function(){
const holo_wrist_band_mono = (() => {
  // ホログラム腕時計 12fps・48コマ
  const S = 152, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, nx, ny, Math.sqrt(d)) : fn);
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Thick dark metallic wristband ring (back arch with open wrist hole)
    ellipse(76, 97, 48, 21, (x, y, nx, ny, d) => d < 0.72 ? 0 : dither(x, y, ny < 0 ? 14.0 : 10.5));
    // Solid front curved metal wrist cuff
    poly([[25,97],[127,97],[122,124],[30,124]], (x, y) => {
      if (y <= 100) return 1;
      if (y > 116) return dither(x, y, 14.5);
      return dither(x, y, x < 51 ? 9.2 : 12.2);
    });
    ellipse(30, 110, 8, 15, (x, y, nx, ny, d) => d > 0.85 ? 2 : dither(x, y, nx < 0 ? 8.5 : 12.2));
    ellipse(122, 110, 8, 15, (x, y, nx, ny, d) => d > 0.85 ? 2 : dither(x, y, 14.0));
    rect(44, 103, 4, 17, 2);
    rect(104, 103, 4, 17, 2);

    // 2. Top projector emitter bezel
    poly([[49,87],[103,87],[112,101],[40,101]], (x, y) => y < 91 ? 1 : dither(x, y, 9.5));
    poly([[55,89],[97,89],[103,97],[49,97]], 2);
    // Side blinking green indicator LED
    const gOn = (t % 16) < 8;
    rect(106, 108, 10, 6, (x, y) => (y === 108 || y === 113 || x === 106 || x === 115) ? 2 : (gOn ? 1 : dither(x, y, 10.5)));

    // 3. Emitter lens glow + projection rays
    curK = 2;
    rect(59, 91, 34, 4, (x, y) => (y === 91 || y === 94) ? 2 : 1);
    for (let y = 74; y <= 89; y++) {
      const half = 17 + (89 - y) * 1.9;
      for (let x = 76 - half; x <= 76 + half; x++) {
        if ((x + y + t) % 5 === 0) px(x, y, 2, 2);
        else if ((x - y + t) % 7 === 0) px(x, y, 1, 2);
      }
    }

    // 4. Floating translucent hologram waveform screen box
    for (let y = 27; y <= 70; y++) {
      for (let x = 32; x <= 120; x++) {
        const gLine = (y % 10 === 0) || (x % 15 === 0);
        if (gLine) px(x, y, dither(x, y, 5.2), 2);
        else if (((x + y) & 1) === 0) px(x, y, 1, 2);
      }
    }
    // Crisp inked frame brackets
    const bLine = (x0, y0, x1, y1) => { line(x0, y0, x1, y1, 2, 1); line(x0, y0, x1, y1, 1, 0); };
    bLine(30, 25, 46, 25); bLine(30, 25, 30, 38);
    bLine(122, 25, 106, 25); bLine(122, 25, 122, 38);
    bLine(30, 72, 46, 72); bLine(30, 72, 30, 59);
    bLine(122, 72, 106, 72); bLine(122, 72, 122, 59);

    // 5. Animated sine waveform vertical bars + crisp bright wave curve
    for (let b = 0; b < 9; b++) {
      const bx = 38 + b * 8.5;
      const h = Math.round(9 + 11 * (0.5 + 0.5 * Math.sin(phase * 2 + b * 0.75)));
      rect(bx, 65 - h, 5, h, (x, y) => {
        if (x === Math.round(bx) || x === Math.round(bx) + 4 || y === 65 - h || y === 64) return 2;
        return y < 65 - h + 4 ? 1 : dither(x, y, 6.2);
      });
    }
    let prevY = 44;
    for (let x = 34; x <= 118; x++) {
      const wy = Math.round(44 + Math.sin((x - 34) * 0.13 - phase * 2) * 11.5 + Math.cos((x - 34) * 0.065 + phase) * 4);
      line(x - 1, prevY, x, wy, 2, 1);
      line(x - 1, prevY, x, wy, 1, 0);
      prevY = wy;
    }

    flush();
    return canvas;
  };
})();
return holo_wrist_band_mono;
},
function(){
const gravity_boots_mono = (() => {
  // 反重力ブーツ 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, nx, ny, Math.sqrt(d)) : fn);
    }
  }
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const hover = Math.round(Math.sin((t / N) * Math.PI * 2 * 2) * 5);
    const by = hover;
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2 * 2 + 0.8);
    buf.fill(0); kind.fill(0);

    // 1. Floating anti-gravity energy rings beneath sole
    curK = 2;
    const rx = 38 + Math.round(pulse * 4);
    const ry = 8.5 + (pulse > 0.6 ? 2 : 0);
    const ringY = 123 + Math.round(hover * 0.3);
    ring(78, ringY, rx, ry, 3.8, (x, y) => pulse > 0.5 ? 1 : dither(x, y, 2.5));
    ring(78, ringY, rx - 13, Math.max(4, ry - 2.5), 2.3, 1);
    // Rising levitation spark dots
    for (let k = 0; k < 5; k++) {
      const sx = 46 + k * 15;
      const sy = 118 - ((t * 4 + k * 11) % 21);
      px(sx, sy, 1, 2); px(sx, sy - 1, 2, 2); px(sx, sy + 1, 2, 2);
    }

    // 2. Boot sole thruster pods
    curK = 1;
    poly([[38,97+by],[116,97+by],[112,107+by],[40,107+by]], (x, y) => y >= 103 + by ? 2 : dither(x, y, 12.2));
    curK = 2;
    ellipse(55, 108 + by, 13, 4.6, (x, y, nx, ny, d) => d > 0.8 ? 2 : (d < 0.5 ? 1 : dither(x, y, 3.5)));
    ellipse(97, 108 + by, 14, 4.6, (x, y, nx, ny, d) => d > 0.8 ? 2 : (d < 0.5 ? 1 : dither(x, y, 3.5)));

    // 3. Streamlined right-facing white & blue high-tech boot body
    curK = 1;
    // Ankle shaft
    poly([[38,34+by],[76,34+by],[82,72+by],[36,76+by]], (x, y) => {
      if (x < 46) return 1;
      if (x < 61) return dither(x, y, 1.5);
      return dither(x, y, 4.8);
    });
    // Aerodynamic vamp & toe box
    poly([[36,76+by],[82,72+by],[118,88+by],[120,99+by],[38,99+by]], (x, y) => {
      if (y < 80 + by || (x > 84 && y < 92 + by)) return 1;
      if (y > 93 + by) return dither(x, y, 5.2);
      return dither(x, y, 2.0);
    });
    // Blue armored shin guard
    poly([[61,29+by],[78,34+by],[84,72+by],[65,72+by]], (x, y) => dither(x, y, x < 69 ? 8.2 : 12.0));
    // Heel stabilizer
    poly([[34,69+by],[51,69+by],[53,99+by],[34,99+by]], (x, y) => dither(x, y, x < 40 ? 11.2 : 14.0));
    // Side speed stripe
    poly([[53,80+by],[93,86+by],[103,95+by],[59,95+by]], (x, y) => dither(x, y, y < 88 + by ? 8.2 : 12.2));
    // Padded ankle collar rim
    rrect(36, 23 + by, 44, 15, 6, (x, y) => y < 29 + by ? dither(x, y, 6.2) : dither(x, y, 11.5));
    // Strap latches
    rect(44, 46 + by, 32, 5, (x, y) => (y === 46 + by || y === 50 + by) ? 2 : (x < 57 ? 1 : dither(x, y, 11.8)));
    rect(44, 59 + by, 34, 5, (x, y) => (y === 59 + by || y === 63 + by) ? 2 : (x < 57 ? 1 : dither(x, y, 11.8)));
    // Glowing side ankle LED ring
    ellipse(55, 78 + by, 6.5, 6.5, (x, y, nx, ny, d) => {
      if (d > 0.78) return 2;
      return pulse > 0.5 || d < 0.45 ? 1 : dither(x, y, 4.5);
    });

    flush();
    return canvas;
  };
})();
return gravity_boots_mono;
},
function(){
const exo_harness_frame_mono = (() => {
  // 外骨格アシストフレーム 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const piston = Math.round(Math.sin((t / N) * Math.PI * 2 * 2) * 3.2);
    const charge = Math.floor((t / 6) % 5);
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Wearable waist belt frame (open center, no person)
    rrect(44, 107, 68, 19, 4, (x, y) => y < 113 ? 1 : dither(x, y, 4.5));
    rect(51, 112, 54, 10, (x, y) => dither(x, y, 13.8));
    rect(69, 109, 18, 15, (x, y) => (x === 69 || x === 86 || y === 109 || y === 123) ? 2 : dither(x, y, 6.2));
    rect(75, 114, 6, 4, 1);

    // 2. Lower hip hydraulic pistons
    line(55, 110, 65, 87, 2, 4);
    line(55, 110, 65, 87, 1, 1);
    line(101, 110, 91, 87, 2, 4);
    line(101, 110, 91, 87, 1, 1);

    // 3. Twin curved shoulder harness arms (yellow armor mapped to crisp light tone!)
    poly([[30,46-piston],[59,34-piston],[63,51-piston],[38,61-piston]], (x, y) => {
      if (y < 43 - piston) return 1;
      return dither(x, y, 3.8);
    });
    line(34, 59 - piston, 30, 93, 2, 5);
    line(34, 59 - piston, 30, 93, (x, y) => dither(x, y, 6.2), 2);
    rect(23, 89, 15, 13, (x, y) => (y === 89 || y === 101 || x === 23 || x === 37) ? 2 : (y < 94 ? 1 : dither(x, y, 4.5)));

    poly([[126,46-piston],[97,34-piston],[93,51-piston],[118,61-piston]], (x, y) => {
      if (y < 43 - piston) return 1;
      return dither(x, y, 4.8);
    });
    line(122, 59 - piston, 126, 93, 2, 5);
    line(122, 59 - piston, 126, 93, (x, y) => dither(x, y, 7.2), 2);
    rect(118, 89, 15, 13, (x, y) => (y === 89 || y === 101 || x === 118 || x === 132) ? 2 : (y < 94 ? 1 : dither(x, y, 4.5)));

    // 4. Extending/retracting hydraulic cylinder rods
    line(46, 34 - piston, 57, 59, 2, 3);
    line(46, 34 - piston, 52, 47, 1, 1);
    line(110, 34 - piston, 99, 59, 2, 3);
    line(110, 34 - piston, 104, 47, 1, 1);

    // 5. Central spine column & dorsal yoke
    rrect(63, 25, 30, 84, 5, (x, y) => dither(x, y, x < 72 ? 8.5 : x > 84 ? 13.8 : 11.2));
    rect(53, 46, 50, 15, (x, y) => {
      if (y === 46 || y === 60 || x === 53 || x === 102) return 2;
      if (y < 51) return 1;
      return dither(x, y, 4.8);
    });
    rect(55, 51, 4, 4, 2); rect(97, 51, 4, 4, 2);

    // 6. Back-mounted glowing battery pack module
    rrect(57, 61, 42, 42, 6, (x, y) => dither(x, y, x < 65 ? 8.2 : x > 89 ? 13.8 : 11.2));
    rect(63, 68, 30, 29, 2);
    // Vertical charging bars filling bottom -> top
    for (let b = 0; b < 4; b++) {
      const by = 90 - b * 6.5;
      const lit = b < charge || charge === 4;
      rect(67, by, 22, 4.5, (x, y) => lit ? 1 : dither(x, y, 10.5));
    }
    // Side hazard yellow stripes on pack
    rect(57, 65, 5, 34, (x, y) => ((y >> 2) & 1) ? 1 : 2);
    rect(94, 65, 5, 34, (x, y) => ((y >> 2) & 1) ? 1 : 2);
    // Dorsal antenna & beacon light
    rect(76, 19, 4, 8, 2);
    rect(75, 16, 6, 4, (x, y) => (charge >= 3 && x > 75 && x < 80 && y > 16 && y < 19) ? 1 : 2);

    flush();
    return canvas;
  };
})();
return exo_harness_frame_mono;
},
function(){
const plasma_cutter_tool_mono = (() => {
  // プラズマカッター銃 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Industrial grip handle & trigger guard
    poly([[30,89],[51,89],[42,122],[23,120]], (x, y) => {
      if (y % 6 === 0) return 2;
      return dither(x, y, x < 34 ? 10.5 : 14.0);
    });
    rect(27, 116, 17, 6, (x, y) => (y === 116 || y === 121) ? 2 : 1);
    line(46, 93, 61, 93, 2, 1);
    line(61, 93, 57, 106, 2, 1);
    line(57, 106, 44, 106, 2, 1);
    rect(51, 95, 4, 6, 1);

    // 2. Chunky boxy industrial cutter body (crisp light/yellow tone)
    poly([[19,55],[82,55],[91,67],[91,91],[23,91]], (x, y) => {
      if (y < 61) return 1;
      if (y < 70) return dither(x, y, 2.2);
      if (y > 82) return dither(x, y, 6.2);
      return dither(x, y, 3.8);
    });
    rect(17, 63, 6, 21, (x, y) => dither(x, y, 12.0));
    // Dark recessed grip stripe + hazard stripes
    rect(29, 70, 30, 11, (x, y) => {
      const s = ((x + y) >> 2) & 1;
      return s ? 2 : 1;
    });
    // Cooling vents & steel shroud collar
    rect(63, 61, 19, 23, (x, y) => dither(x, y, 11.2));
    for (let y = 64; y <= 81; y += 4) rect(65, y, 15, 2, 2);
    rect(86, 53, 11, 40, (x, y) => {
      if (y <= 58) return 1;
      if (y >= 86) return dither(x, y, 13.8);
      return dither(x, y, 9.2);
    });

    // 3. Three right-facing emitter claws
    poly([[95,51],[116,51],[122,59],[95,61]], (x, y) => y < 55 ? 1 : dither(x, y, 9.5));
    poly([[95,82],[116,82],[122,91],[95,91]], (x, y) => y < 86 ? dither(x, y, 8.8) : dither(x, y, 13.8));
    poly([[95,67],[112,67],[116,74],[95,76]], (x, y) => dither(x, y, 13.2));

    // 4. Nozzle emitter core & trembling horizontal plasma blade
    curK = 2;
    rect(97, 63, 4, 17, 1);
    const pt = (t + 16) % N;
    let bladeLen = 0;
    if (pt < 8) bladeLen = (pt / 8) * 40;
    else if (pt < 30) bladeLen = 40 + Math.round(Math.sin(pt * 2.1) * 3.2);
    else if (pt < 38) bladeLen = (1 - (pt - 30) / 8) * 40;
    bladeLen = Math.round(bladeLen);

    if (bladeLen > 0) {
      const xStart = 101;
      const xEnd = Math.min(144, xStart + bladeLen);
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - xStart) / Math.max(1, bladeLen);
        const h = u < 0.72 ? 6 : u < 0.9 ? 4 : 2;
        const jit = ((t + x) % 5 === 0) ? (t & 1 ? 2 : -2) : 0;
        for (let dy = -h; dy <= h; dy++) {
          const ad = Math.abs(dy);
          const v = ad === h ? 2 : (ad <= h - 2 ? 1 : (((x + t) & 1) ? 1 : 2));
          px(x, 72 + dy + (ad >= 4 ? jit : 0), v, 2);
        }
      }
      if (t >= 8 && t < 30) {
        const spX = 110 + ((t * 9) % Math.max(8, bladeLen));
        const spY = 72 + ((t & 1) ? -11 : 11);
        px(spX, spY, 1, 2); px(spX + 1, spY, 2, 2); px(spX - 1, spY, 2, 2);
        px(spX + 2, spY - (t & 1 ? 2 : -2), 1, 2);
      }
    }

    flush();
    return canvas;
  };
})();
return plasma_cutter_tool_mono;
},
function(){
const neural_headgear_mono = (() => {
  // 神経接続ヘッドギア 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, nx, ny, Math.sqrt(d)) : fn);
    }
  }
  function ring(cx, cy, rx, ry, thick, fn) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = Math.sqrt(nx * nx + ny * ny);
      if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
    px(cx - 1, cy - 1, 2, 2); px(cx + 1, cy - 1, 2, 2);
    px(cx - 1, cy + 1, 2, 2); px(cx + 1, cy + 1, 2, 2);
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sway = Math.round(Math.sin((t / N) * Math.PI * 2) * 3.2);
    const leftOn = Math.sin((t / N) * Math.PI * 2 * 2) > 0;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Rear tension arc
    for (let a = Math.PI * 0.1; a <= Math.PI * 0.9; a += 0.04) {
      const cx = 78 + Math.cos(a) * 40;
      const cy = 84 + Math.sin(a) * 15 + sway;
      ellipse(cx, cy, 3.2, 3.2, (x, y) => dither(x, y, 13.5));
    }

    // 2. Sweeping arched silver headband (no head!)
    for (let a = Math.PI * 1.04; a <= Math.PI * 1.96; a += 0.025) {
      const cx = 78 + Math.cos(a) * 44;
      const cy = 78 + Math.sin(a) * 51 + sway;
      ellipse(cx, cy, 6.8, 5.8, (x, y) => {
        if (Math.sin(a) < -0.68 && y < cy) return 1;
        if (y > cy + 2) return dither(x, y, 12.2);
        return dither(x, y, Math.cos(a) < 0 ? 4.2 : 7.5);
      });
    }
    // Inner dark cushion curve
    for (let a = Math.PI * 1.18; a <= Math.PI * 1.82; a += 0.03) {
      const cx = 78 + Math.cos(a) * 39;
      const cy = 80 + Math.sin(a) * 45 + sway;
      ellipse(cx, cy, 2.5, 2.5, 2);
    }

    // 3. Left & right temple sensor housings with alternating glow waves
    const drawSensor = (sx, sy, isLeft, on) => {
      curK = 1;
      ellipse(sx, sy, 16, 19, (x, y, nx, ny, d) => {
        if (d > 0.85) return 2;
        if (isLeft && nx < -0.1 && ny < 0.2) return 1;
        return dither(x, y, nx < 0 ? 4.8 : 9.2);
      });
      // Recessed glowing temple sensor ring
      ellipse(sx + (isLeft ? -2 : 2), sy, 9.5, 11.5, (x, y, nx, ny, d) => {
        if (d > 0.85) return 2;
        return on ? 1 : dither(x, y, 11.2);
      });
      ring(sx + (isLeft ? -2 : 2), sy, 9.5, 11.5, 2.5, 2);
      ellipse(sx + (isLeft ? -2 : 2), sy, 4.2, 5.2, on ? 1 : 2);
      if (on) {
        spark(sx + (isLeft ? -4 : 4), sy - 2, 4);
        const waveR = 14 + ((t % 12) * 1.1);
        for (let wa = -0.65; wa <= 0.65; wa += 0.14) {
          const ang = isLeft ? Math.PI + wa : wa;
          px(sx + Math.cos(ang) * waveR, sy + Math.sin(ang) * waveR, 1, 2);
          px(sx + Math.cos(ang) * (waveR + 1.4), sy + Math.sin(ang) * (waveR + 1.4), 2, 2);
        }
      }
    };
    drawSensor(36, 82 + sway, true, leftOn);
    drawSensor(120, 82 + sway, false, !leftOn);

    // 4. Sleek transparent-look boom mic curving forward from right sensor
    curK = 2;
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const mx = 116 - u * 49;
      const my = 95 + sway + Math.sin(u * Math.PI * 0.85) * 19 - u * 6;
      pts.push([mx, my]);
    }
    for (let i = 1; i < pts.length; i++) {
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2, 1);
      line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i % 2 === 0 ? 1 : 2, 0);
    }
    const tip = pts[pts.length - 1];
    ellipse(tip[0], tip[1], 5.5, 4, (x, y, nx, ny, d) => d > 0.7 ? 2 : (leftOn ? 2 : 1));
    // Top crest indicator dot
    ellipse(78, 23 + sway, 3.2, 2.2, 1);

    flush();
    return canvas;
  };
})();
return neural_headgear_mono;
},
function(){
const thruster_wing_pack_mono = (() => {
  // 光翼スラスターパック 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, nx, ny, Math.sqrt(d)) : fn);
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
    px(cx - 1, cy - 1, 2, 2); px(cx + 1, cy - 1, 2, 2);
    px(cx - 1, cy + 1, 2, 2); px(cx + 1, cy + 1, 2, 2);
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flap = Math.sin((t / N) * Math.PI * 2 * 2);
    const spread = Math.round(flap * 6);
    const bright = flap > 0.25;
    buf.fill(0); kind.fill(0);

    // 1. Translucent energy wings flapping left & right
    curK = 2;
    [-1, 1].forEach((s) => {
      const cx = 78;
      const uPts = [
        [cx + s * 13, 63],
        [cx + s * (59 + spread), 29 - Math.round(flap * 4)],
        [cx + s * (51 + spread), 57],
        [cx + s * 19, 76]
      ];
      poly(uPts, (x, y) => {
        const d = Math.abs(x - cx);
        if (bright) return dither(x, y, d < 34 ? 1.5 : 3.8);
        return dither(x, y, d < 34 ? 4.2 : 6.8);
      });
      line(uPts[0][0], uPts[0][1], uPts[1][0], uPts[1][1], 2, 1);
      line(uPts[1][0], uPts[1][1], uPts[2][0], uPts[2][1], 2, 1);
      line(cx + s * 19, 69, cx + s * (49 + spread), 46, 1, 0);
      line(cx + s * 19, 70, cx + s * (49 + spread), 47, 2, 0);

      const lPts = [
        [cx + s * 17, 78],
        [cx + s * (55 + spread), 69],
        [cx + s * (46 + spread), 95 + Math.round(flap * 4)],
        [cx + s * 17, 91]
      ];
      poly(lPts, (x, y) => dither(x, y, bright ? 2.8 : 5.8));
      line(lPts[0][0], lPts[0][1], lPts[1][0], lPts[1][1], 2, 1);
      line(lPts[1][0], lPts[1][1], lPts[2][0], lPts[2][1], 2, 1);
      spark(cx + s * (55 + spread), 38 + ((t * 4) % 16), 2);
    });

    // 2. Bottom animated thruster plumes
    [-1, 1].forEach((s) => {
      const len = 11 + ((t + (s > 0 ? 4 : 0)) % 9);
      poly([[78 + s * 11 - 4, 105], [78 + s * 11 + 4, 105], [78 + s * 11, 105 + len]], (x, y) => y < 112 ? 1 : dither(x, y, 4));
    });

    // 3. Compact white & navy backpack housing in center
    curK = 1;
    rrect(57, 46, 42, 61, 10, (x, y) => {
      if (x < 65) return 1;
      if (x > 88) return dither(x, y, 5.2);
      return dither(x, y, 2.0);
    });
    // Dark navy shoulder harness trim
    poly([[59,51],[72,51],[67,101],[59,97]], (x, y) => dither(x, y, 12.2));
    poly([[97,51],[84,51],[89,101],[97,97]], (x, y) => dither(x, y, 14.0));
    rect(63, 42, 30, 8, (x, y) => dither(x, y, 12.5));
    rect(65, 101, 9, 9, 2); rect(82, 101, 9, 9, 2);

    // 4. Central dazzling blue-white energy core disc
    ellipse(78, 76, 12, 12, 2);
    ellipse(78, 76, 9, 9, (x, y, nx, ny, d) => bright || d < 0.55 ? 1 : dither(x, y, 4.5));
    if (bright) spark(78, 76, 9);

    flush();
    return canvas;
  };
})();
return thruster_wing_pack_mono;
},
function(){
const cryo_blaster_mono = (() => {
  // 冷凍ブラスター 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const PAD = 5;
  let curK = 1;

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  function px(x, y, v, k) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!v || ix < PAD || ix >= S - PAD || iy < PAD || iy >= S - PAD) return;
    const i = iy * S + ix;
    buf[i] = v;
    kind[i] = k === undefined ? curK : k;
  }
  function rect(x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    const isFn = typeof fn === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, isFn ? fn(i, j) : fn);
  }
  function rrect(x, y, w, h, r, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
      const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
      if (dx * dx + dy * dy <= r * r + 0.35) px(i, j, isFn ? fn(i, j) : fn);
    }
  }
  function line(x0, y0, x1, y1, v, r = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (r <= 0) px(ax, ay, v);
      else for (let oy = -r; oy <= r; oy++) for (let ox = -r; ox <= r; ox++) {
        if (ox * ox + oy * oy <= r * r + 0.35) px(ax + ox, ay + oy, v);
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isFn = typeof fn === "function";
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / rx, ny = (j - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0) px(i, j, isFn ? fn(i, j, nx, ny, Math.sqrt(d)) : fn);
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(PAD, Math.floor(minY)), y1 = Math.min(S - PAD - 1, Math.ceil(maxY));
    const isFn = typeof fn === "function";
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, isFn ? fn(x, y) : fn);
      }
    }
  }
  function spark(cx, cy, r) {
    for (let i = -r; i <= r; i++) { px(cx + i, cy, 1, 2); px(cx, cy + i, 1, 2); }
    px(cx - 1, cy - 1, 2, 2); px(cx + 1, cy - 1, 2, 2);
    px(cx - 1, cy + 1, 2, 2); px(cx + 1, cy + 1, 2, 2);
  }
  function flush() {
    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (buf[i]) continue;
        const n4 = kind[i - 1] === 1 || kind[i + 1] === 1 || kind[i - S] === 1 || kind[i + S] === 1;
        const d4 = kind[i - S - 1] === 1 || kind[i - S + 1] === 1 || kind[i + S - 1] === 1 || kind[i + S + 1] === 1;
        const w2 = kind[i - 2] === 1 || kind[i + 2] === 1 || kind[i - 2 * S] === 1 || kind[i + 2 * S] === 1;
        if (n4 || d4 || w2) { out[i] = 2; continue; }
        const g4 = kind[i - 1] === 2 || kind[i + 1] === 2 || kind[i - S] === 2 || kind[i + S] === 2;
        if (g4) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.fill(0); kind.fill(0);
    curK = 1;

    // 1. Ergonomic dark grip & trigger guard
    poly([[36,84],[55,84],[48,116],[32,114]], (x, y) => dither(x, y, x < 40 ? 10.5 : 14.2));
    line(53, 89, 65, 89, 2, 1);
    line(65, 89, 61, 99, 2, 1);
    line(61, 99, 51, 99, 2, 1);

    // 2. Rounded SF blaster barrel body
    rrect(21, 55, 82, 32, 12, (x, y) => {
      if (y < 63) return 1;
      if (y > 79) return dither(x, y, 6.2);
      return dither(x, y, 2.2);
    });
    // Flared cryo emitter muzzle cone on right
    poly([[97,57],[112,51],[112,89],[97,82]], (x, y) => {
      if (y < 61) return 1;
      return dither(x, y, y > 78 ? 11.2 : 6.2);
    });
    rect(108, 51, 6, 38, (x, y) => (y === 51 || y === 88) ? 2 : dither(x, y, 9.2));
    rect(110, 57, 4, 25, 1);

    // 3. Top transparent cylindrical coolant tank with animated frost bubbles
    rrect(38, 36, 42, 21, 8, (x, y) => {
      if (x <= 44 || x >= 73) return dither(x, y, 9.5);
      if (y <= 41) return 1;
      return dither(x, y, y >= 51 ? 7.8 : 4.2);
    });
    const b1 = 46 + ((t * 2) % 23);
    const b2 = 68 - ((t * 2 + 10) % 21);
    ellipse(b1, 46, 2.5, 2.5, 1);
    ellipse(b2, 44 + (t & 1), 2, 2, 1);

    // Side accent stripe
    rect(32, 72, 59, 6, (x, y) => (y === 72 || y === 77 || x === 32 || x === 90) ? 2 : dither(x, y, x < 63 ? 5.2 : 1.5));
    rect(87, 73, 3, 4, 1);

    // 4. Animated icy cold mist puffs & snowflake crystal sparkles blowing right
    curK = 2;
    const p1 = (t % 24) / 24;
    const p2 = ((t + 12) % 24) / 24;
    [p1, p2].forEach((u, idx) => {
      const mx = Math.round(117 + u * 25);
      const my = Math.round(70 + (idx === 0 ? -2 : 2) * Math.sin(u * Math.PI) * 3);
      if (u < 0.72) {
        const rad = u < 0.35 ? 5.5 : 6.8;
        ellipse(mx, my, rad, rad * 0.85, (x, y, nx, ny, d) => {
          if (d > 0.78) return 2;
          return ((x + y) & 1) ? 1 : 2;
        });
      }
      if (u < 0.9) {
        const sx = Math.round(117 + u * 27);
        const sy = Math.round(67 + (idx === 0 ? -9 : 11) * u);
        spark(sx, sy, u < 0.55 ? 4 : 2);
      }
    });
    px(115, 55, 1, 2); px(115, 84, 1, 2);

    flush();
    return canvas;
  };
})();
return cryo_blaster_mono;
}
]);
