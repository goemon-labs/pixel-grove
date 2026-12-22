window.pixelBatch("3481-16bit",[
function(){
const plasma_arc_burst_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [28,18,52],
    [18,46,92],
    [148,44,184],
    [234,82,196],
    [255,172,232],
    [36,124,194],
    [58,204,252],
    [158,246,255],
    [255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  function hash(n) {
    let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function bolt(x0, y0, ang, len, seed, colMain, colBright) {
    let cx = x0, cy = y0;
    const steps = 6;
    const segLen = len / steps;
    for (let s = 1; s <= steps; s++) {
      const jit = (hash(seed + s * 13.7) - 0.5) * 0.95;
      const nx = cx + Math.cos(ang + jit) * segLen;
      const ny = cy + Math.sin(ang + jit) * segLen;
      line(cx, cy, nx, ny, colMain, s < 4 ? 1 : 0);
      line(cx, cy, nx, ny, s < 3 ? 9 : colBright, 0);
      // Secondary jagged branch
      if (s === 2 || s === 4) {
        const bAng = ang + (hash(seed + s * 29.3) > 0.5 ? 0.65 : -0.65);
        const bx = nx + Math.cos(bAng) * (segLen * 1.4);
        const by = ny + Math.sin(bAng) * (segLen * 1.4);
        line(nx, ny, bx, by, colBright, 0);
        px(bx, by, 9);
      }
      cx = nx; cy = ny;
    }
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const step = Math.floor(t / 2); // crisp crackle changes every 2 frames
    const cx = 37, cy = 37;
    grid.fill(0); kind.fill(0);

    // 6 snapping pink & cyan lightning arcs radiating outward
    curKind = 2;
    for (let i = 0; i < 6; i++) {
      const baseA = i * Math.PI / 3 + (hash(step * 7 + i * 3) - 0.5) * 0.45;
      const len = 21 + hash(step * 11 + i * 5) * 9;
      const isPink = (i & 1) === 0;
      bolt(cx, cy, baseA, len, step * 53 + i * 19, isPink ? 4 : 7, isPink ? 5 : 8);
    }

    // Center violet-white plasma core sphere
    curKind = 1;
    ellipse(cx, cy, 9.5, 9.5, (x,y,nx,ny,d)=> d < 0.38 ? 9 : d < 0.62 ? 5 : d < 0.85 ? 3 : 3);
    ellipse(cx, cy, 6.2, 6.2, (x,y,nx,ny,d)=> d < 0.55 ? 9 : 8);
    spark4(cx, cy, (step & 1) ? 7 : 5, 8, 9);

    // Crackling outer sparks
    curKind = 2;
    for (let k = 0; k < 6; k++) {
      const a = hash(step * 31 + k) * Math.PI * 2;
      const r = 16 + hash(step * 17 + k) * 12;
      px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, (k & 1) ? 9 : (k % 3 === 0 ? 5 : 8));
    }

    flush(1, 2);
    return canvas;
  };

})();
return plasma_arc_burst_16bit;
},
function(){
const holo_glitch_wave_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,22,52],
    [68,24,78],
    [28,118,178],
    [54,204,252],
    [162,246,255],
    [158,34,114],
    [238,76,174],
    [255,168,224],
    [255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  const bands = [
    [13, 6, 32, 1], [21, 5, 36, -1], [28, 7, 40, 1],
    [37, 5, 38, -1], [44, 7, 35, 1], [53, 6, 28, -1]
  ];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Brief crisp snap-to-alignment pulse every 24 frames!
    const snap = (t % 24) >= 20;
    const amt = snap ? 0 : Math.sin(t * 0.9) * 3.5 + Math.cos(t * 2.1) * 1.8;
    grid.fill(0); kind.fill(0);

    bands.forEach(([y, h, w, dir], i) => {
      const jit = snap ? 0 : Math.round(amt * dir * (0.55 + (i % 3) * 0.25));
      const x0 = Math.max(11, Math.min(62 - w, Math.round(37 - w / 2) + jit));
      const shiftPink = snap ? 0 : (dir > 0 ? 3 : -3);

      // Rear magenta chromatic split band
      curKind = 2;
      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x0 + shiftPink; xx < x0 + w + shiftPink; xx++) {
          if (xx < 8 || xx > 65) continue;
          if (!snap && ((xx + yy * 3 + t) % 11 === 0)) continue; // torn pixel notch
          if (((yy - y) & 1) === 0) px(xx, yy, (xx % 6 === 0) ? 8 : 7);
          else dith(xx, yy, 6, t & 1);
        }
      }
      // Front cyan main scanline band
      curKind = 1;
      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x0; xx < x0 + w; xx++) {
          if (!snap && ((xx * 2 + yy + t * 3) % 13 === 0)) continue;
          if (yy === y || yy === y + 1) px(xx, yy, snap ? 9 : 5);
          else if ((yy & 1) === 0) px(xx, yy, (i & 1) ? 4 : 5);
          else dith(xx, yy, 3, 0);
        }
      }
    });

    // Crisp horizontal white glitch slice streaks
    if (!snap) {
      curKind = 2;
      const sy1 = 15 + ((t * 7) % 42);
      const sy2 = 16 + ((t * 11 + 19) % 40);
      rect(14 + ((t * 3) % 12), sy1, 20, 1, 9);
      rect(34 - ((t * 5) % 12), sy2, 16, 1, 8);
      // Floating glitch pixel fragments inside safe occ bounds
      px(10 + (t % 4), 24 + (t % 8), 4);
      px(62 - (t % 4), 42 - (t % 8), 7);
      px(59 - (t % 4), 19, 5);
    } else {
      // Momentary aligned crisp cyan-white flash bar!
      rect(17, 35, 40, 2, 9);
    }

    flush(1, 2);
    return canvas;
  };

})();
return holo_glitch_wave_16bit;
},
function(){
const ion_thruster_plume_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [24,22,58],
    [44,32,96],
    [78,54,186],
    [54,132,238],
    [78,214,255],
    [184,244,255],
    [255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flick = Math.sin(t * 1.45) * 3.5;
    const len = Math.round(52 + flick);
    const cy = 37;
    grid.fill(0); kind.fill(0);

    // Translucent supersonic blue-violet plume fanning rightward from ignition point x=11
    curKind = 1;
    for (let dx = 0; dx <= len; dx++) {
      const u = dx / len;
      const x = 11 + dx;
      // Sleek tapered exhaust cone expanding quickly then narrowing smoothly
      const half = Math.max(1, Math.sin(Math.pow(u, 0.55) * Math.PI) * 14 + (1 - u) * 3);
      for (let dy = -Math.ceil(half); dy <= Math.ceil(half); dy++) {
        const ad = Math.abs(dy) / half;
        // Fade/dither near far right tail
        if (u > 0.72 && ((x + dy + t) & 1) === 0 && ad > 0.4) continue;
        let c;
        if (ad < 0.25 && u < 0.65) c = 6;
        else if (ad < 0.52) c = u < 0.5 ? 5 : 4;
        else if (ad < 0.8) c = 4;
        else c = 3;
        px(x, cy + dy, c);
      }
    }

    // Three vivid cyan/white shock-diamonds rippling left->right inside plume!
    curKind = 2;
    const shift = ((t * 2) % 14);
    for (let k = 0; k < 3; k++) {
      const dcx = 21 + k * 14 + (shift - 7) * 0.4;
      const rx = 5.5 - k * 0.8;
      const ry = 5.0 - k * 0.9;
      poly([[dcx - rx, cy], [dcx, cy - ry], [dcx + rx, cy], [dcx, cy + ry]], (x,y)=> {
        const d = Math.abs(x - dcx) + Math.abs(y - cy);
        return d < 2.2 ? 7 : 6;
      });
    }

    // Moving pulsing cyan Mach ring bands sliding right
    for (let r = 0; r < 2; r++) {
      const rx = 18 + ((t * 3 + r * 22) % 42);
      const ry = Math.max(2, Math.round(10 * (1 - (rx - 18) / 52)));
      ring(rx, cy, 2.2, ry, 1.3, 6);
    }

    // Blazing white-hot ignition point core at left nozzle mouth
    ellipse(12, cy, 5.5, 5.5, (x,y,nx,ny,d)=> d < 0.5 ? 7 : 6);
    spark4(12, cy, (t & 1) ? 6 : 5, 6, 7);
    // Faint exhaust spark flecks trailing right
    px(56 + (t % 10), cy + ((t & 1) ? -5 : 5), 5);
    px(60 + ((t * 2) % 7), cy - 3 + (t % 6), 6);

    flush(1, 2);
    return canvas;
  };

})();
return ion_thruster_plume_16bit;
},
function(){
const hyperdrive_rings_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,30,68],
    [28,58,112],
    [44,114,204],
    [58,194,250],
    [158,242,255],
    [228,252,255],
    [255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const cx = 37, cy = 37;
    grid.fill(0); kind.fill(0);

    // Radial hyperdrive speed streaks bursting outward
    curKind = 2;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + 0.1;
      const u = ((t / N) * 3 + (i % 4) * 0.25) % 1;
      const r0 = 5 + u * 16;
      const r1 = Math.min(29, r0 + 5 + u * 6);
      line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0,
           cx + Math.cos(a) * r1, cy + Math.sin(a) * r1,
           u > 0.65 ? 7 : u > 0.35 ? 5 : 4, 0);
    }

    // Concentric expanding warp-drive rings (back->front depth!)
    const ringCount = 5;
    for (let k = 0; k < ringCount; k++) {
      const u = ((t / N) * 2 + k / ringCount) % 1; // 0 tiny center -> 1 huge outer
      const r = 4 + Math.pow(u, 1.35) * 25;
      const thick = 1.2 + u * 2.2;
      const col = u < 0.25 ? 7 : u < 0.5 ? 6 : u < 0.78 ? 5 : 4;
      curKind = u > 0.45 ? 1 : 2;
      ring(cx, cy, r, r, thick, (x, y, ang) => {
        if (u > 0.7 && ((x + y) & 1) === 0 && Math.sin(ang * 8 + t * 0.4) > 0.4) return 3;
        return Math.sin(ang * 4 - u * 4) > 0.45 ? 7 : col;
      });
    }

    // Blazing central vanishing point star
    curKind = 2;
    ellipse(cx, cy, 4, 4, (x,y,nx,ny,d)=> d < 0.55 ? 7 : 6);
    spark4(cx, cy, (t & 1) ? 5 : 4, 5, 7);

    flush(1, 2);
    return canvas;
  };

})();
return hyperdrive_rings_16bit;
},
function(){
const emp_pulse_dome_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [18,38,82],
    [24,62,118],
    [36,118,194],
    [58,204,252],
    [148,244,255],
    [224,252,255],
    [255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t + 12) % 24) / 24; // starts mid-large for dramatic f=0 thumbnail!
    const cx = 37, cy = 48;
    const R = 11 + Math.pow(u, 0.72) * 20;
    grid.fill(0); kind.fill(0);

    // Expanding translucent hemispherical electric dome!
    curKind = 1;
    for (let y = Math.floor(cy - R - 2); y <= cy + 6; y++) {
      for (let x = Math.floor(cx - R - 2); x <= Math.ceil(cx + R + 2); x++) {
        const dx = x - cx, dy = (y - cy) * 1.05;
        const r = Math.hypot(dx, dy);
        if (y > cy + 2) continue;
        // Outer dome shell rim
        if (Math.abs(r - R) < (u < 0.65 ? 2.4 : 1.5)) {
          if (u > 0.78 && ((x + y + t) % 3 === 0)) continue; // breaking fade
          const c = Math.abs(r - R) < 0.9 ? 7 : u < 0.5 ? 5 : 4;
          px(x, y, c);
        } else if (r < R - 1 && u < 0.75) {
          // Subtle dithered inner energy shell curvature
          if (((x + y) & 1) === 0 && r > R * 0.62) px(x, y, u < 0.35 ? 4 : 3);
        }
      }
    }

    // Grounded elliptical shockwave base ring of the dome (visualizing 3D hemisphere)
    ring(cx, cy + 1, R, R * 0.34, u < 0.7 ? 2.0 : 1.3, (x, y) => {
      if (u > 0.75 && ((x + t) & 1) === 0) return 0;
      return u < 0.4 ? 7 : 5;
    });

    // Crawling jagged white electric sparks across dome surface!
    curKind = 2;
    for (let s = 0; s < 4; s++) {
      const a0 = Math.PI + 0.3 + s * 0.65 + Math.sin(t * 0.7 + s) * 0.25;
      const a1 = a0 + 0.45;
      const x0 = cx + Math.cos(a0) * R, y0 = cy + Math.sin(a0) * R;
      const xm = cx + Math.cos((a0 + a1) * 0.5) * (R + ((t + s) & 1 ? 2 : -2));
      const ym = cy + Math.sin((a0 + a1) * 0.5) * (R + ((t + s) & 1 ? -2 : 2));
      const x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R;
      line(x0, y0, xm, ym, 7, 0);
      line(xm, ym, x1, y1, 6, 0);
    }

    // Central EMP discharge ignition core (strong at burst start)
    const coreR = Math.max(2, 6 * (1 - u * 0.7));
    ellipse(cx, cy - 1, coreR, coreR * 0.75, (x,y,nx,ny,d)=> d < 0.5 ? 7 : 5);
    spark4(cx, cy - 1, u < 0.35 ? 6 : 3, 6, 7);

    // Popping residual outer spark dots
    for (let k = 0; k < 5; k++) {
      const a = Math.PI + 0.25 + k * 0.62;
      const sx = cx + Math.cos(a) * (R + 3 + (k & 1));
      const sy = cy + Math.sin(a) * (R + 3 + (k & 1));
      px(sx, sy, (k & 1) ? 7 : 5);
    }

    flush(1, 2);
    return canvas;
  };

})();
return emp_pulse_dome_16bit;
},
function(){
const cyber_data_stream_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [18,46,74],
    [24,78,64],
    [36,124,188],
    [58,214,252],
    [162,248,255],
    [44,158,76],
    [104,238,112],
    [208,255,176],
    [255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    grid.fill(0); kind.fill(0);

    // Rising bold translucent spiral energy ribbons (double-helix data updraft!)
    curKind = 2;
    for (let y = 11; y <= 63; y++) {
      const u = (63 - y) / 52;
      const amp = 16 * (0.45 + 0.55 * Math.sin(u * Math.PI * 0.85));
      const x1 = 37 + Math.sin(u * Math.PI * 3.0 - ph * 2) * amp;
      const x2 = 37 + Math.sin(u * Math.PI * 3.0 - ph * 2 + Math.PI) * amp;
      px(x1, y, y < 22 ? 5 : 4); px(x1 + 1, y, 3);
      px(x2, y, y < 22 ? 8 : 7); px(x2 - 1, y, 6);
    }

    // Continuous rising crisp square voxel data cubes along spiral updraft!
    curKind = 1;
    const count = 26;
    for (let i = 0; i < count; i++) {
      const u = ((t / N) * 2 + i / count) % 1; // 0 bottom -> 1 top
      const y = Math.round(61 - u * 49);
      const lane = i & 1;
      const amp = 16 * (0.45 + 0.55 * Math.sin(u * Math.PI * 0.9));
      const ang = u * Math.PI * 3.0 - ph * 2 + lane * Math.PI + (i % 3) * 0.25;
      const x = Math.round(37 + Math.sin(ang) * amp);
      const front = Math.cos(ang) >= 0;
      const sz = front ? (u > 0.82 ? 3 : 4) : 3;
      const cMain = lane === 0 ? (front ? 4 : 3) : (front ? 7 : 6);
      const cHi = lane === 0 ? (front ? 5 : 4) : (front ? 8 : 7);
      // Small glowing data streak tail below front square cubes
      if (front && y + sz + 2 < 63) {
        line(x + 1, y + sz, x + 1, y + sz + 4, cMain, 0);
      }
      rect(x, y, sz, sz, cMain);
      px(x, y, u > 0.72 || i % 4 === 0 ? 9 : cHi);
      px(x + 1, y, cHi);
    }

    // Bottom luminous swirl origin ring & top dissipating sparkles
    curKind = 2;
    ring(37, 61, 12, 3.5, 1.3, (x)=> ((x + t) & 1) ? 5 : 7);
    spark4(37, 13, (t & 1) ? 2 : 1, 5, 9);
    px(26, 12 + (t % 4), 8);
    px(48, 14 + ((t + 2) % 4), 5);

    flush(1, 2);
    return canvas;
  };

})();
return cyber_data_stream_16bit;
},
function(){
const quantum_orbit_link_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,20,54],
    [54,22,68],
    [36,108,188],
    [58,202,252],
    [162,246,255],
    [162,38,118],
    [242,84,182],
    [255,176,228],
    [255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    grid.fill(0); kind.fill(0);

    // Subtle orbiting cyan & pink quantum orbs inside crisp occ bounds (~82%)
    const lx = 21 + Math.round(Math.cos(ph) * 2.0);
    const ly = 37 + Math.round(Math.sin(ph) * 4.5);
    const rx = 53 + Math.round(Math.cos(ph + Math.PI) * 2.0);
    const ry = 37 + Math.round(Math.sin(ph + Math.PI) * 4.5);

    // Intertwining twin sine-wave quantum entanglement ribbons!
    curKind = 2;
    const segs = 36;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = lx + (rx - lx) * u;
      const baseY = ly + (ry - ly) * u;
      const w1 = Math.sin(u * Math.PI * 2 - ph * 3) * (8 * Math.sin(u * Math.PI));
      const w2 = -w1;
      const y1 = baseY + w1;
      const y2 = baseY + w2;
      px(x, y1, u < 0.5 ? 5 : 4);
      px(x, y1 + 1, 4);
      px(x, y2, u > 0.5 ? 8 : 7);
      px(x, y2 - 1, 7);
      // White sparkling intersection flash!
      if (Math.abs(y1 - y2) < 2.2 && u > 0.15 && u < 0.85) {
        spark4(x, baseY, (t & 1) ? 3 : 2, 5, 9);
      }
    }

    // Orbit halos around each quantum orb
    ring(lx, ly, 8.5, 3.6, 1.0, (x,y,a)=> Math.sin(a * 2 + ph * 2) > 0 ? 5 : 3);
    ring(rx, ry, 8.5, 3.6, 1.0, (x,y,a)=> Math.sin(a * 2 - ph * 2) > 0 ? 8 : 6);

    // Left Cyan Quantum Orb
    curKind = 1;
    ellipse(lx, ly, 6.8, 6.8, (x,y,nx,ny,d)=> d > 0.8 ? 3 : d > 0.55 ? 4 : d > 0.28 ? 5 : 9);
    px(lx - 2, ly - 2, 9);
    // Right Pink Quantum Orb
    ellipse(rx, ry, 6.8, 6.8, (x,y,nx,ny,d)=> d > 0.8 ? 6 : d > 0.55 ? 7 : d > 0.28 ? 8 : 9);
    px(rx - 2, ry - 2, 9);

    flush(1, 2);
    return canvas;
  };

})();
return quantum_orbit_link_16bit;
},
function(){
const hex_forcefield_hit_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [18,44,86],
    [26,78,136],
    [36,112,184],
    [54,196,248],
    [148,242,255],
    [224,252,255],
    [255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t % 24) / 24;
    const waveR = u * 34;
    const cx = 37, cy = 37;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Hexagonal energy honeycomb shield dome silhouette!
    for (let y = 10; y <= 63; y++) {
      for (let x = 10; x <= 64; x++) {
        // Shield oval curved contour
        const dShield = Math.hypot((x - cx) / 24, (y - cy) / 25);
        if (dShield > 1.0) continue;
        // Hex cell distance approximation
        const s = 7;
        const row = Math.floor(y / 6);
        const hx = ((x + ((row & 1) ? 3.5 : 0)) % s + s) % s;
        const hy = ((y % 6) + 6) % 6;
        const edge = (hx < 1.1 || hy < 1.1 || (Math.abs(hx - 3.5) < 0.7 && hy < 2));
        const dHit = Math.hypot(x - cx, y - cy);
        const nearWave = Math.abs(dHit - waveR);

        if (dShield > 0.91) {
          // Outer bright shield rim border
          px(x, y, nearWave < 5 ? 7 : 5);
        } else if (edge) {
          if (nearWave < 4.5) px(x, y, 7);
          else if (nearWave < 9.5) px(x, y, 5);
          else px(x, y, 4);
        } else if (nearWave < 3.5 && u < 0.85) {
          // Ripple lights up hex interiors briefly as it passes!
          dith(x, y, u < 0.35 ? 6 : 5, 0);
        } else if (dHit < 10 && u < 0.28) {
          px(x, y, 6);
        } else if (((x + y) & 3) === 0 && dShield < 0.85) {
          px(x, y, 3);
        }
      }
    }

    // Center white impact flare right at hit start
    if (u < 0.42) {
      curKind = 2;
      const r = Math.round((1 - u / 0.42) * 7) + 2;
      spark4(cx, cy, r, 6, 7);
      ellipse(cx, cy, Math.max(2, r * 0.45), Math.max(2, r * 0.45), 7);
    }
    // Outer ripple glint sparks
    if (u > 0.15 && u < 0.85) {
      curKind = 2;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5 + 0.4;
        px(cx + Math.cos(a) * Math.min(23, waveR), cy + Math.sin(a) * Math.min(23, waveR), 7);
      }
    }

    flush(1, 2);
    return canvas;
  };

})();
return hex_forcefield_hit_16bit;
},
function(){
const plasma_fuel_cell_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,18,38],
    [64,20,76],
    [44,48,66],
    [98,108,136],
    [162,174,202],
    [222,232,248],
    [136,24,114],
    [218,58,186],
    [255,134,228],
    [255,222,248],
    [24,108,58],
    [68,238,118],
    [184,236,252],
    [255,255,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    const ledOn = (t % 16) < 8;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Clear cylindrical inner tube filled with bubbling magenta-purple plasma!
    rect(23, 15, 26, 42, (x, y) => {
      const wave = Math.sin(x * 0.35 + ph * 2) * 1.4;
      const dMid = Math.abs(x - 36);
      const glow = 0.5 + 0.5 * Math.sin(y * 0.25 - ph * 2 + wave);
      if (dMid < 4 && glow > 0.35) return 10;
      if (dMid < 8) return glow > 0.45 ? 9 : 8;
      return glow > 0.55 ? 8 : 7;
    });
    // Rising plasma bubbles inside cylinder
    for (let b = 0; b < 5; b++) {
      const u = ((t / N) * 2 + b * 0.2) % 1;
      const bx = 27 + (b * 5) % 18 + Math.round(Math.sin(u * Math.PI * 2 + b) * 1.5);
      const by = Math.round(54 - u * 37);
      ellipse(bx, by, b % 2 === 0 ? 2.4 : 1.7, b % 2 === 0 ? 2.4 : 1.7, 10);
      px(bx - 1, by - 1, 14);
    }
    // Glass cylinder vertical specular sheen streak
    for (let y = 17; y <= 54; y++) {
      if ((y % 4) !== 0) px(26, y, 13);
      dith(45, y, 9, 0);
    }

    // Silver protective outer frame cage & side ribs
    rect(20, 16, 4, 40, (x)=> x===20 ? 6 : x===21 ? 5 : 4);
    rect(48, 16, 4, 40, (x)=> x===48 ? 5 : x===49 ? 4 : 3);
    // Horizontal cage rings
    [26, 36, 46].forEach((ry) => {
      rect(21, ry, 30, 3, (x, y) => {
        if (x > 25 && x < 46 && y === ry + 1) return 4;
        return y === ry ? 6 : 3;
      });
    });

    // Heavy top & bottom silver metallic caps
    rrect(17, 7, 38, 10, 3, (x,y)=> y<9 ? 6 : y<13 ? 5 : 3);
    rrect(17, 55, 38, 10, 3, (x,y)=> y<58 ? 5 : y<62 ? 4 : 3);
    // Terminal cap nubs
    rrect(28, 4, 16, 4, 1, 5);
    rect(30, 4, 10, 1, 6);

    // Blinking green status LEDs on both top & bottom caps!
    curKind = 2;
    rect(32, 10, 8, 3, ledOn ? 12 : 11);
    rect(32, 58, 8, 3, ledOn ? 12 : 11);
    if (ledOn) {
      px(33, 11, 14); px(33, 59, 14);
      spark4(36, 11, 1, 12, 14);
    }

    flush(1, 2);
    return canvas;
  };

})();
return plasma_fuel_cell_16bit;
},
function(){
const carbon_fiber_sheet_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,18,30],
    [68,74,92],
    [28,30,40],
    [44,48,62],
    [68,74,94],
    [114,122,148],
    [184,196,220],
    [244,248,255]
  ];
  const grid = new Uint8Array(S * S);
  const kind = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const MIN = 2;
  const MAX = S - 1 - 2;
  let curKind = 1;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxRaw(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    const i = iy * S + ix;
    grid[i] = c;
    kind[i] = curKind;
  }
  function pxOver(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function pxIf(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (!c || ix < MIN || ix > MAX || iy < MIN || iy > MAX) return;
    const i = iy * S + ix;
    if (!grid[i]) { grid[i] = c; kind[i] = curKind; }
  }
  function getPx(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= S || iy < 0 || iy >= S) return 0;
    return grid[iy * S + ix];
  }
  function dith(x, y, c, p = 0) {
    if (((Math.round(x) + Math.round(y) + p) & 1) === 0) px(x, y, c);
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function rrect(x, y, w, h, r, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i < x0 + r ? x0 + r - i : (i > x1 - r ? i - (x1 - r) : 0);
        const dy = j < y0 + r ? y0 + r - j : (j > y1 - r ? j - (y1 - r) : 0);
        if (dx * dx + dy * dy <= r * r + 0.3) px(i, j, typeof c === "function" ? c(i, j) : c);
      }
    }
  }
  function box(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    for (let i = x0; i <= x1; i++) { px(i, y0, c); px(i, y1, c); }
    for (let j = y0; j <= y1; j++) { px(x0, j, c); px(x1, j, c); }
  }
  function line(x0, y0, x1, y1, c, rad = 0) {
    let ax = Math.round(x0), ay = Math.round(y0), bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      if (rad <= 0) px(ax, ay, typeof c === "function" ? c(ax, ay) : c);
      else {
        for (let oy = -rad; oy <= rad; oy++) {
          for (let ox = -rad; ox <= rad; ox++) {
            if (ox * ox + oy * oy <= rad * rad + 0.4) px(ax + ox, ay + oy, typeof c === "function" ? c(ax + ox, ay + oy) : c);
          }
        }
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  function ellipse(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) px(i, j, typeof c === "function" ? c(i, j, nx, ny, Math.sqrt(d)) : c);
      }
    }
  }
  function ring(cx, cy, rx, ry, thick, c) {
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, ny = (j - cy) / ry;
        const d = Math.sqrt(nx * nx + ny * ny);
        if (Math.abs(d - 1.0) * Math.min(rx, ry) <= thick * 0.55) {
          px(i, j, typeof c === "function" ? c(i, j, Math.atan2(ny, nx), d) : c);
        }
      }
    }
  }
  function poly(pts, c) {
    let minY = S, maxY = -1;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(MIN, Math.floor(minY)), y1 = Math.min(MAX, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) {
          xs.push(pts[i][0] + (y - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k]), xb = Math.floor(xs[k + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function flush(olSolid = 1, olGlow = 0) {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        const k1 = kind[i - 1], k2 = kind[i + 1], k3 = kind[i - S], k4 = kind[i + S];
        const hasSolid = (k1 === 1 || k2 === 1 || k3 === 1 || k4 === 1);
        const hasGlow = (k1 === 2 || k2 === 2 || k3 === 2 || k4 === 2);
        if (hasSolid) out[i] = olSolid;
        else if (hasGlow && olGlow) out[i] = olGlow;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function spark4(x, y, r, c, core) {
    px(x, y, core || c);
    for (let k = 1; k <= r; k++) {
      px(x + k, y, c); px(x - k, y, c); px(x, y + k, c); px(x, y - k, c);
    }
  }
  function drawStamp(ox, oy, rows, map) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && map[ch]) px(ox + i, oy + j, map[ch]);
      }
    }
  }
  function shadePoly(pts, fn) { poly(pts, fn); }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Diagonal white glossy sheen band gliding corner-to-corner
    const sweep = -18 + (t / N) * 145;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Thick beveled 3/4 slab thickness shadow underneath
    rrect(9, 19, 56, 39, 5, 3);
    // Main matte-black rounded-rectangle carbon composite plate
    rrect(9, 15, 56, 39, 5, (x, y) => {
      // Diagonal 2x2 twill carbon-fiber woven lattice pattern!
      const u = (x + y) & 7;
      const v = (x - y + 200) & 7;
      const weaveA = (u < 4 && v < 4) || (u >= 4 && v >= 4);
      const stripe = (x + y) & 1;

      // Distance to traveling diagonal gloss reflection band
      const d = Math.abs((x * 1.1 + y * 0.9) - sweep);
      if (d < 2.2) return weaveA ? 8 : 7;
      if (d < 5.5) return weaveA ? 7 : 6;
      if (d < 9.5) return weaveA ? 6 : 5;

      // Base beveled edges
      if (y === 15 || x === 9) return 6;
      if (y === 16 || x === 10) return 5;
      if (y >= 52 || x >= 63) return 3;
      return weaveA ? (stripe ? 4 : 3) : (stripe ? 3 : 4);
    });

    // Precision machined corner mounting rivet holes
    [[14,20],[60,20],[14,49],[60,49]].forEach(([rx, ry]) => {
      ellipse(rx, ry, 2.2, 2.2, 5);
      px(rx, ry, 3);
      px(rx - 1, ry - 1, 7);
    });

    // Subtle crisp sparkle glint riding along top bevel when sheen passes
    if (sweep > 22 && sweep < 80) {
      const gx = Math.max(13, Math.min(60, Math.round((sweep - 15) / 1.1)));
      curKind = 2;
      spark4(gx, 16, 2, 7, 8);
    }

    flush(1, 2);
    return canvas;
  };

})();
return carbon_fiber_sheet_16bit;
}
]);
