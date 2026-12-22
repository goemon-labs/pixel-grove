window.pixelBatch("3491-16bit",[
function(){
const optical_fiber_coil_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [18,34,68],
    [24,62,118],
    [28,88,148],
    [48,168,228],
    [118,224,252],
    [208,246,255],
    [255,255,255],
    [48,54,76],
    [104,114,140]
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
    const cx = 37, cy = 36;
    grid.fill(0); kind.fill(0);

    // Loose exiting optical fiber tail curling rightward & downward emitting light!
    curKind = 1;
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const fx = 50 + u * 13;
      const fy = 45 + Math.sin(u * Math.PI * 0.7) * 9;
      ellipse(fx, fy, 2.0, 2.0, (x,y)=> y < fy ? 5 : 3);
    }
    // Second short lead tail curling left-top
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const fx = 22 - u * 11;
      const fy = 26 - Math.sin(u * Math.PI * 0.6) * 8;
      ellipse(fx, fy, 2.0, 2.0, (x,y)=> y < fy ? 5 : 3);
    }

    // Neatly wound circular multi-strand cyan optical fiber coil!
    const rings = [21.5, 17.5, 13.8];
    rings.forEach((r, ri) => {
      const ry = r * 0.88;
      ring(cx, cy, r, ry, 3.6, (x, y, ang) => {
        // Orbiting bright white pulse packets around loops!
        const pAng = ph * 2 + ri * 1.9;
        let da = Math.abs(Math.atan2(Math.sin(ang - pAng), Math.cos(ang - pAng)));
        if (da < 0.24) return 7;
        if (da < 0.55) return 6;
        // Translucent cylindrical cable highlight gradient
        if (Math.sin(ang) < -0.25) return 5;
        if (Math.sin(ang) > 0.55) return 3;
        return ((x + y) & 1) ? 4 : 5;
      });
    });

    // Two dark metallic cable tie-wraps holding the coil tight
    rect(12, 34, 15, 4, (x,y)=> y===34 ? 9 : 8);
    rect(47, 34, 15, 4, (x,y)=> y===34 ? 9 : 8);

    // Bright leaking blue-white light flare bursts at both exposed cable tips!
    curKind = 2;
    const tipFlash = (t % 12) < 6;
    ellipse(64, 52, 2.6, 2.6, 7);
    spark4(64, 52, tipFlash ? 4 : 2, 5, 7);
    ellipse(11, 19, 2.2, 2.2, 7);
    spark4(11, 19, tipFlash ? 2 : 3, 5, 7);

    flush(1, 2);
    return canvas;
  };

})();
return optical_fiber_coil_16bit;
},
function(){
const antimatter_capsule_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,18,34],
    [54,28,88],
    [36,38,52],
    [78,82,104],
    [164,122,28],
    [234,184,56],
    [255,232,126],
    [168,230,252],
    [54,196,248],
    [158,244,255],
    [38,16,58],
    [124,42,194],
    [218,128,255],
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
    const jibX = ((t % 6) === 0) ? (t & 1 ? 1 : -1) : 0;
    const jibY = Math.round(Math.sin(ph * 3) * 1.2);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Clear glass containment cylinder interior (no pedestal!)
    rect(21, 18, 30, 36, (x, y) => {
      if (x === 21 || x === 50) return 4;
      if (x <= 24) return ((x + y) & 1) ? 8 : 3;
      if (x >= 47) return ((x + y) & 1) ? 8 : 3;
      return ((x + y) & 3) === 0 ? 12 : 3;
    });

    // Upper & lower glowing cyan magnetic field containment cones!
    curKind = 2;
    for (let y = 19; y <= 27; y++) {
      const half = 11 - (y - 19) * 0.6;
      for (let x = 36 - half; x <= 36 + half; x++) {
        if ((y & 1) === 0) dith(x, y, pulse > 0.4 ? 10 : 9, t & 1);
      }
    }
    for (let y = 45; y <= 53; y++) {
      const half = 11 - (53 - y) * 0.6;
      for (let x = 36 - half; x <= 36 + half; x++) {
        if ((y & 1) === 0) dith(x, y, pulse > 0.4 ? 10 : 9, t & 1);
      }
    }

    // Floating dark violet-black antimatter orb trembling in center!
    const ox = 36 + jibX, oy = 36 + jibY;
    const hr = 8 + (pulse > 0.5 ? 1 : 0);
    ellipse(ox, oy, hr, hr, (x,y,nx,ny,d)=> {
      if (d > 0.8) return 13;
      if (d > 0.58) return 12;
      return 11;
    });
    // Tiny swirling bright violet rim arcs around dark orb
    ring(ox, oy, hr + 1.5, hr * 0.45, 1.0, (x,y,a)=> Math.sin(a * 2 + ph * 3) > 0.1 ? 14 : 13);
    px(ox - 2, oy - 2, 13);

    // Glass vertical glare streaks overlaid
    for (let y = 19; y <= 52; y++) {
      if ((y % 3) !== 0) px(24, y, 8);
      dith(46, y, 8, 1);
    }

    // Twin heavy black & gold vertical strut bars framing cylinder
    curKind = 1;
    rect(19, 17, 3, 38, 3);
    rect(50, 17, 3, 38, 3);

    // Top & bottom black & gold magnetic field clamp rings!
    const drawCap = (cy) => {
      rrect(15, cy, 42, 10, 3, (x,y)=> y<cy+3 ? 4 : 3);
      rect(17, cy + 3, 38, 4, (x,y)=> y===cy+3 ? 7 : y===cy+6 ? 5 : 6);
      // Glowing cyan magnetic ring band facing inward
      const gy = cy < 30 ? cy + 9 : cy;
      rect(19, gy, 34, 2, pulse > 0.4 ? 10 : 9);
      rect(27, gy, 18, 1, 14);
    };
    drawCap(8);
    drawCap(54);

    flush(1, 2);
    return canvas;
  };

})();
return antimatter_capsule_16bit;
},
function(){
const lunar_ore_sample_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,20,38],
    [24,62,102],
    [48,54,72],
    [104,114,140],
    [172,184,212],
    [224,234,248],
    [78,82,92],
    [124,128,138],
    [172,176,186],
    [36,124,194],
    [64,212,255],
    [224,252,255],
    [172,226,248],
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
    const tilt = Math.sin(t / N * Math.PI * 2) * 0.08 - 0.16;
    const glow = 0.5 + 0.5 * Math.sin(t / N * Math.PI * 2 * 2);
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const cx = 37, cy = 37;
    function toScreen(lx, ly) {
      return [cx + lx * cos - ly * sin, cy + lx * sin + ly * cos];
    }
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Draw rotated sealed specimen glass cylinder in local coordinates!
    for (let y = 7; y <= 66; y++) {
      for (let x = 10; x <= 63; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * cos + dy * sin;
        const ly = -dx * sin + dy * cos;
        if (Math.abs(lx) > 17 || Math.abs(ly) > 25) continue;

        // Top & bottom silver reinforced end caps
        if (ly < -18 || ly > 18) {
          let c = 4;
          if (lx < -9) c = 6;
          else if (lx < 0) c = 5;
          else if (lx > 10) c = 3;
          if (Math.abs(ly) > 22) c = lx < 0 ? 5 : 3;
          if (Math.abs(ly) > 17.8 && Math.abs(ly) < 19.2) c = 3;
          px(x, y, c);
          continue;
        }
        // Rugged jagged gray lunar rock chunk encased inside!
        const rAng = Math.atan2(ly, lx);
        const rockR = 11.4 + Math.sin(rAng * 3 + 0.4) * 2.0 + Math.cos(rAng * 5) * 1.2;
        const dRock = Math.hypot(lx / 1.05, ly / 1.15);
        if (dRock <= rockR) {
          // Clean chunky glowing cyan mineral ore seams (2-3 crisp veins)
          const v1 = Math.abs(lx + ly * 0.4 - 1.5) < 1.3 && ly > -9 && ly < 8;
          const v2 = Math.abs(ly - lx * 0.5 - 3.0) < 1.1 && lx > -7 && lx < 5;
          const v3 = Math.hypot(lx + 4, ly + 4) < 2.2;
          let c;
          if (v1 || v2 || v3) c = glow > 0.55 ? 12 : 11;
          else if (Math.abs(lx + ly * 0.4 - 1.5) < 2.4 && ly > -9 && ly < 8) c = 10;
          else {
            const light = -lx * 0.06 - ly * 0.06;
            c = light > 0.25 ? 9 : light > -0.22 ? 8 : 7;
            if (Math.hypot(lx - 4, ly + 5) < 2.3 || Math.hypot(lx + 3, ly - 6) < 2.0) c = 7;
          }
          px(x, y, c);
          continue;
        }
        // Clear glass wall specular streaks & rim
        if (Math.abs(lx) > 15.0) px(x, y, 5);
        else if (lx > -12.5 && lx < -9.5) px(x, y, 13);
        else if (lx > 9 && lx < 12 && ((Math.round(ly) & 3) === 0)) px(x, y, 13);
      }
    }

    // Crisp sparkle dot pulsing off glowing blue mineral vein
    if (glow > 0.6) {
      curKind = 2;
      const [sx, sy] = toScreen(1, -2);
      spark4(sx, sy, 2, 11, 14);
    }

    flush(1, 2);
    return canvas;
  };

})();
return lunar_ore_sample_16bit;
},
function(){
const nano_alloy_ingot_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,20,38],
    [24,62,102],
    [68,74,98],
    [114,124,152],
    [162,174,202],
    [208,218,238],
    [242,246,255],
    [48,186,242],
    [148,242,255],
    [255,168,224],
    [255,232,126],
    [136,248,176]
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
    const sheen = -10 + (t / N) * 86;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // 3/4 beveled futuristic trapezoidal nano-alloy ingot (no floor!)
    // Shaded right side facet
    poly([[49,23],[63,34],[58,52],[46,45]], (x,y)=> y > 43 ? 3 : 4);
    // Angled trapezoidal front face
    poly([[10,36],[46,45],[58,52],[15,53]], (x,y)=> y > 48 ? 3 : 4);
    poly([[10,36],[46,45],[46,56],[15,53]], (x,y)=> x > 36 ? 3 : 4);
    // Main beveled bright top face with staggered diagonal isometric hexagons!
    poly([[23,20],[50,23],[46,45],[10,36]], (x, y) => {
      // Skew into crisp metallic isometric hexagon lattice
      const u = x + y * 0.35;
      const v = y * 0.9;
      const row = Math.floor(v / 5);
      const cellX = ((u + ((row & 1) ? 4 : 0)) % 8 + 8) % 8;
      const cellY = ((v % 5) + 5) % 5;
      const onHex = (cellY < 0.9 && cellX > 1.5 && cellX < 6.5) ||
                    Math.abs(cellX - cellY * 0.5) < 0.65 ||
                    Math.abs((8 - cellX) - cellY * 0.5) < 0.65;
      if (onHex && x > 15 && x < 46 && y > 22 && y < 41) {
        const dS = Math.abs(x - sheen);
        return dS < 7 ? 9 : 8;
      }
      const d = Math.abs(x + y * 0.45 - sheen);
      if (d < 2.2) return 7;
      if (d < 5.0) return 10;
      if (d < 7.8) return 12;
      if (y < 25) return 6;
      return x < 31 ? 5 : 4;
    });
    // Left angled bevel cheek
    poly([[10,36],[15,53],[18,42]], 5);

    // Crisp rainbow iridescent sheen glint racing along top & front ridge edges!
    const ridges = [
      [23,20,50,23], [10,36,46,45], [10,36,23,20], [46,45,50,23]
    ];
    ridges.forEach(([x0,y0,x1,y1]) => {
      line(x0, y0, x1, y1, (x, y) => {
        const d = x - sheen;
        if (Math.abs(d) < 3) return 7;
        if (Math.abs(d - 4) < 3) return 10;
        if (Math.abs(d + 4) < 3) return 11;
        if (Math.abs(d - 8) < 3) return 12;
        return 6;
      }, 0);
    });
    // Subtle corner gleam star
    curKind = 2;
    const gx = Math.round(Math.max(14, Math.min(48, sheen)));
    if (sheen > 14 && sheen < 50) {
      spark4(gx, 21 + Math.round((gx - 23) * 0.1), 2, 9, 7);
    }

    flush(1, 2);
    return canvas;
  };

})();
return nano_alloy_ingot_16bit;
},
function(){
const cyber_courier_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,16,32],
    [18,52,96],
    [36,40,58],
    [64,70,96],
    [104,114,146],
    [228,176,142],
    [236,56,162],
    [255,156,222],
    [26,104,168],
    [48,196,248],
    [148,244,255],
    [44,48,66],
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
    const step = Math.sin(ph * 4);
    const bob = Math.abs(Math.round(Math.cos(ph * 4) * 2));
    const caseOn = (t % 16) < 8;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Jogging legs (leaning forward right)
    const fLeg = Math.round(step * 4);
    const bLeg = -fLeg;
    // Back leg
    line(36, 48 - bob, 32 + bLeg, 58, 12, 3);
    rrect(28 + bLeg, 58, 9, 6, 2, 3);
    px(35 + bLeg, 61, 10);
    // Front leg
    line(39, 48 - bob, 44 + fLeg, 58, 4, 3);
    rrect(41 + fLeg, 58, 9, 6, 2, 3);
    px(48 + fLeg, 61, 10);

    // Large glowing cyan courier delivery backpack box on back (left side)
    const bx = 14, by = 28 - bob;
    rrect(bx, by, 18, 22, 3, (x,y)=> x < bx + 4 ? 5 : y > by + 16 ? 3 : 4);
    rect(bx + 3, by + 4, 12, 13, caseOn ? 10 : 9);
    rect(bx + 5, by + 6, 8, 9, caseOn ? 11 : 10);
    if (caseOn) {
      curKind = 2;
      px(bx + 6, by + 7, 13);
      rect(bx + 3, by + 18, 12, 2, 11);
      curKind = 1;
    }
    // Backpack strap over shoulder
    line(30, 31 - bob, 41, 41 - bob, 5, 1);

    // Lean forward hooded dark jacket torso
    poly([[30,30-bob],[45,29-bob],[47,49-bob],[29,49-bob]], (x,y)=> {
      if (x < 33) return 5;
      if (x > 42) return 3;
      return 4;
    });
    // Cyan accent trim stripe on jacket hem
    rect(30, 46 - bob, 16, 2, 10);
    // Front pumping arm
    line(40, 34 - bob, 48 + Math.round(bLeg * 0.6), 41 - bob, 4, 2);
    line(48 + Math.round(bLeg * 0.6), 41 - bob, 53 + Math.round(bLeg * 0.5), 37 - bob, 5, 2);
    ellipse(54 + Math.round(bLeg * 0.5), 37 - bob, 2.5, 2.5, 3);

    // Expressive hooded head (large 16-bit RPG proportion!)
    ellipse(43, 21 - bob, 12, 11, (x,y)=> x < 37 ? 5 : y > 26 - bob ? 3 : 4);
    // Pointed hoodie hood back fold
    poly([[29,21-bob],[35,12-bob],[41,17-bob],[32,27-bob]], 4);
    // Face tucked inside hood opening
    ellipse(46, 22 - bob, 6.5, 6.5, 6);
    // Vivid curved pink glowing cyber visor!
    rrect(41, 18 - bob, 13, 6, 2, 7);
    rect(43, 19 - bob, 9, 2, 8);
    px(44, 19 - bob, 13);
    // Visor glow trail dot when moving
    if (caseOn) {
      curKind = 2;
      px(55, 20 - bob, 8);
    }

    flush(1, 2);
    return canvas;
  };

})();
return cyber_courier_16bit;
},
function(){
const mecha_engineer_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [26,18,28],
    [18,56,98],
    [158,64,20],
    [234,114,32],
    [255,172,78],
    [244,198,162],
    [92,52,32],
    [136,84,48],
    [54,60,82],
    [124,134,162],
    [196,208,232],
    [48,196,248],
    [162,244,255],
    [168,122,74],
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
    const swing = Math.sin(ph * 2) * 0.45;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)));
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Sturdy dark mechanic boots & legs
    rect(26, 51, 8, 12, 3); rect(24, 59, 10, 6, 9);
    rect(38, 51, 8, 12, 4); rect(38, 59, 10, 6, 9);
    // Orange jumpsuit torso
    rrect(24, 33 - bob, 24, 21, 5, (x,y)=> x<29 ? 5 : x>42 ? 3 : 4);
    // Dark chest collar straps & tool belt
    rect(28, 33 - bob, 4, 15, 9);
    rect(40, 33 - bob, 4, 15, 9);
    rect(23, 47 - bob, 26, 4, 9);
    rect(33, 47 - bob, 6, 4, 11);
    // Swaying leather tool pouch on left hip!
    const sway = Math.round(Math.sin(ph * 2) * 2);
    rrect(18 + sway, 46 - bob, 8, 9, 2, 14);
    rect(19 + sway, 46 - bob, 6, 2, 7);

    // Left resting hand on belt
    line(24, 36 - bob, 19, 44 - bob, 4, 2.5);
    ellipse(19, 45 - bob, 3, 2.8, 6);

    // Big cheerful head + fluffy brown hair + friendly eyes
    ellipse(36, 22 - bob, 12, 11, (x,y)=> x<31 ? 6 : 6);
    // Hair tuft
    ellipse(36, 15 - bob, 12.5, 6.5, (x,y)=> y<13-bob ? 8 : 7);
    ellipse(26, 20 - bob, 4, 5, 7);
    ellipse(46, 20 - bob, 4, 5, 7);
    // Friendly eyes & cheerful grin
    rect(31, 23 - bob, 3, 4, 1); px(31, 23 - bob, 15);
    rect(39, 23 - bob, 3, 4, 1); px(39, 23 - bob, 15);
    rect(34, 28 - bob, 5, 1, 3);
    // Blue glowing welding goggles perched on forehead!
    rect(25, 15 - bob, 22, 2, 9);
    rrect(26, 12 - bob, 9, 7, 2, 10);
    rrect(37, 12 - bob, 9, 7, 2, 10);
    rect(28, 14 - bob, 5, 3, 12); px(28, 14 - bob, 15);
    rect(39, 14 - bob, 5, 3, 12); px(39, 14 - bob, 15);

    // Right arm raising & swinging glowing plasma wrench!
    const ax = 49, ay = 36 - bob;
    const ang = -0.8 + swing;
    const hx = ax + Math.cos(ang + 0.5) * 8;
    const hy = ay + Math.sin(ang + 0.5) * 8;
    line(ax - 2, ay, hx, hy, 4, 2.5);
    ellipse(hx, hy, 3, 3, 6);
    // Plasma wrench shaft & glowing jaw head
    const wx = hx + Math.cos(ang - 0.9) * 16;
    const wy = hy + Math.sin(ang - 0.9) * 16;
    line(hx, hy, wx, wy, 10, 2);
    line(hx, hy, wx - 1, wy - 1, 11, 0);
    ellipse(wx, wy, 4.5, 4.5, (x,y,nx,ny,d)=> d < 0.45 ? 13 : 10);
    // Small bright blue sparks popping when wrench swings high!
    if (swing < -0.15) {
      curKind = 2;
      spark4(wx + 2, wy - 3, 3, 12, 15);
      px(wx - 4, wy - 5, 13);
      px(wx + 5, wy + 2, 12);
    }

    flush(1, 2);
    return canvas;
  };

})();
return mecha_engineer_16bit;
},
function(){
const orbital_navigator_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,18,38],
    [18,56,98],
    [30,44,88],
    [52,74,138],
    [228,234,248],
    [244,200,164],
    [64,68,96],
    [124,132,168],
    [240,194,64],
    [48,196,248],
    [158,244,255],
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
    const capeSway = Math.round(Math.sin(ph * 2) * 2.5);
    const bob = Math.round(Math.sin(ph * 2));
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Flowing navy navigator mini cape behind torso swaying gently!
    poly([[26,33-bob],[42,33-bob],[42,56],[14+capeSway,58],[17+capeSway,45]], (x,y)=> x < 24 ? 4 : 3);
    line(15 + capeSway, 57, 41, 55, 9, 0);

    // Legs & white/navy starfleet boots
    rect(29, 50, 6, 13, 3); rect(27, 59, 8, 6, 5);
    rect(37, 50, 6, 13, 4); rect(37, 59, 9, 6, 5);

    // Crisp white & navy starfleet uniform jacket
    rrect(25, 33 - bob, 20, 20, 4, (x,y)=> y < 41 - bob ? 5 : 3);
    rect(25, 32 - bob, 20, 3, 4);
    // Gold shoulder epaulets & chest emblem
    rect(23, 32 - bob, 5, 3, 9);
    rect(42, 32 - bob, 5, 3, 9);
    rect(33, 36 - bob, 4, 3, 9);
    rect(25, 45 - bob, 20, 2, 9);

    // Big poised head & swept slate hair
    ellipse(35, 22 - bob, 11, 10.5, 6);
    ellipse(34, 15 - bob, 12, 6, (x,y)=> y < 13 - bob ? 8 : 7);
    poly([[23,16-bob],[29,12-bob],[28,25-bob],[22,23-bob]], 7);
    // Calm expressive eyes
    rect(31, 22 - bob, 3, 4, 1); px(31, 22 - bob, 12);
    rect(39, 22 - bob, 3, 4, 1); px(39, 22 - bob, 12);
    px(36, 27 - bob, 1);

    // Right arm gently extending toward rotating hologram star map!
    const fy = Math.round(Math.sin(ph * 4) * 1.2);
    line(43, 36 - bob, 51, 38 - bob + fy, 5, 2);
    ellipse(52, 38 - bob + fy, 2.5, 2.5, 6);

    // Rotating translucent cyan holographic star map floating in front!
    curKind = 2;
    const hcx = 56, hcy = 25 + Math.round(Math.sin(ph * 2) * 1.5);
    ellipse(hcx, hcy, 8.5, 8.5, (x,y,nx,ny,d)=> {
      if (d > 0.85) return 11;
      if (((x + y) & 1) === 0) return 10;
      return 0;
    });
    // Rotating latitude/longitude star-map meridian arcs
    ring(hcx, hcy, 8.5, 3.0, 1.0, 11);
    ring(hcx, hcy, Math.max(1.2, Math.abs(Math.cos(ph)) * 8), 8.5, 1.0, 11);
    // Tiny orbiting star dots inside holo sphere!
    for (let s = 0; s < 4; s++) {
      const a = ph * 2 + s * Math.PI * 0.5;
      const sx = hcx + Math.cos(a) * 5;
      const sy = hcy + Math.sin(a) * 3.5;
      px(sx, sy, 12);
    }
    spark4(hcx, hcy, 1, 11, 12);

    flush(1, 2);
    return canvas;
  };

})();
return orbital_navigator_16bit;
},
function(){
const astro_botanist_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,26,38],
    [24,78,56],
    [124,162,138],
    [184,218,194],
    [234,244,248],
    [244,198,166],
    [134,88,58],
    [36,134,64],
    [74,214,98],
    [184,252,182],
    [114,192,226],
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
    const bob = Math.round(Math.sin(ph * 2));
    const sway = Math.round(Math.sin(ph * 2) * 1.5);
    const lampOn = (t % 16) < 8;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Legs & white lightweight env-suit boots
    rect(26, 51, 7, 11, 3); rect(24, 59, 9, 5, 4);
    rect(37, 51, 7, 11, 4); rect(37, 59, 9, 5, 5);

    // Lightweight white & pastel-green env-suit torso
    rrect(23, 35 - bob, 24, 19, 5, (x,y)=> x < 28 ? 5 : x > 42 ? 3 : 4);
    // Cute green shoulder collar & waist sash
    rrect(24, 33 - bob, 22, 4, 2, 8);
    rect(23, 47 - bob, 24, 3, 8);

    // Round clear glass astronaut helmet (showing friendly face inside!)
    ellipse(35, 22 - bob, 14, 13, (x,y,nx,ny,d)=> {
      if (d > 0.86) return 11;
      if (d < 0.72) return 0;
      return ((x + y) & 1) ? 11 : 0;
    });
    // Head/hair inside helmet
    ellipse(35, 23 - bob, 9.5, 9, 6);
    ellipse(35, 17 - bob, 10, 5, 7);
    rect(31, 23 - bob, 2, 3, 1); px(31, 23 - bob, 12);
    rect(38, 23 - bob, 2, 3, 1); px(38, 23 - bob, 12);
    rect(34, 27 - bob, 4, 1, 3);
    // Helmet curved specular glass glare streak
    line(25, 16 - bob, 29, 13 - bob, 12, 0);
    px(24, 19 - bob, 12);
    // Blinking green side lamp pod on helmet!
    rect(47, 19 - bob, 4, 6, 4);
    curKind = 2;
    px(50, 21 - bob, lampOn ? 10 : 8);
    px(50, 22 - bob, lampOn ? 9 : 8);
    if (lampOn) spark4(51, 21 - bob, 1, 9, 12);
    curKind = 1;

    // Both arms gently cradling round glowing plant dome in front!
    line(24, 37 - bob, 24, 44 - bob, 5, 2);
    line(46, 37 - bob, 46, 44 - bob, 4, 2);

    // Terrarium dome base plate
    ellipse(35, 48 - bob, 11, 3.5, (x,y)=> y<47-bob ? 5 : 3);
    // Clear dome sphere enclosing softly swaying glowing twin-leaf sprout!
    ellipse(35, 41 - bob, 10.5, 9.5, (x,y,nx,ny,d)=> {
      if (d > 0.85) return 11;
      return ((x + y) & 3) === 0 ? 11 : 0;
    });
    // Glowing twin-leaf alien sprout inside dome!
    curKind = 2;
    line(35, 46 - bob, 35 + sway, 39 - bob, 8, 0);
    ellipse(32 + sway, 38 - bob, 3.5, 2.2, 9);
    ellipse(38 + sway, 38 - bob, 3.5, 2.2, 9);
    px(31 + sway, 37 - bob, 10);
    px(39 + sway, 37 - bob, 10);
    spark4(35 + sway, 36 - bob, lampOn ? 2 : 1, 10, 12);
    // Dome glass glare streak
    line(28, 36 - bob, 30, 34 - bob, 12, 0);

    curKind = 1;
    // Tiny hands cradling dome sides
    ellipse(25, 44 - bob, 3, 2.5, 5);
    ellipse(45, 44 - bob, 3, 2.5, 5);

    flush(1, 2);
    return canvas;
  };

})();
return astro_botanist_16bit;
},
function(){
const cyborg_scout_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,18,28],
    [92,18,28],
    [36,38,50],
    [68,72,88],
    [108,114,136],
    [234,194,166],
    [44,44,58],
    [124,134,158],
    [184,194,218],
    [236,42,58],
    [255,148,154],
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
    const eyeLock = ((t + 16) % 24) >= 14 && ((t + 16) % 24) <= 21;
    const handOpen = Math.sin(t / N * Math.PI * 2 * 2) > 0;
    const bob = (t % 24) >= 12 ? 1 : 0;
    const sway = Math.round(Math.sin(t / N * Math.PI * 2 * 2) * 1.5);
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Legs & heavy boots
    rect(26, 51, 8, 12, 3); rect(24, 59, 10, 6, 1);
    rect(38, 51, 8, 12, 3); rect(38, 59, 10, 6, 1);

    // Sweeping dark-gray high-collar scout trench coat!
    poly([[23,32-bob],[47,32-bob],[52+sway,55],[20+sway,55]], (x,y)=> {
      if (x < 28) return 5;
      if (x > 42) return 3;
      return 4;
    });
    // High dramatic coat collar wrapping lower chin
    poly([[23,28-bob],[47,28-bob],[49,35-bob],[21,35-bob]], 3);
    rect(34, 34 - bob, 4, 21, 3); // coat center opening seam
    // Shoulder lapel accents
    line(26, 33 - bob, 32, 42 - bob, 5, 0);
    line(44, 33 - bob, 38, 42 - bob, 3, 0);

    // Head + cool messy dark hair
    ellipse(35, 22 - bob, 11, 10, 6);
    ellipse(35, 15 - bob, 12, 6, 7);
    poly([[23,16-bob],[28,12-bob],[25,24-bob]], 7);
    poly([[46,15-bob],[48,22-bob],[42,19-bob]], 7);
    // Right eye: normal calm eye
    rect(30, 22 - bob, 3, 3, 1); px(30, 22 - bob, 12);
    // Left eye: dark cyber plate + glowing RED optical bionic eye!
    rect(37, 20 - bob, 7, 6, 8);
    px(38, 22 - bob, 3);
    curKind = 2;
    ellipse(40, 23 - bob, 2.3, 2.3, eyeLock ? 11 : 10);
    px(40, 23 - bob, 12);
    // Targeting reticle flash glint when red eye locks on!
    if (eyeLock) {
      spark4(40, 23 - bob, 4, 10, 12);
      px(45, 19 - bob, 10); px(35, 19 - bob, 10);
      px(45, 27 - bob, 10); px(35, 27 - bob, 10);
    }

    // Left arm tucked inside coat
    curKind = 1;
    line(24, 36 - bob, 19, 46 - bob, 4, 2.5);

    // Right gleaming SILVER cybernetic arm lightly opening & closing!
    line(47, 36 - bob, 53, 44 - bob, 8, 2.5);
    line(47, 35 - bob, 53, 43 - bob, 9, 0);
    // Cyber hand & articulated fingers
    ellipse(54, 46 - bob, 3.2, 3.2, 9);
    if (handOpen) {
      px(58, 44 - bob, 9); px(58, 46 - bob, 9); px(57, 49 - bob, 8);
      px(53, 50 - bob, 8);
    } else {
      rect(55, 45 - bob, 3, 4, 8);
      px(56, 45 - bob, 9);
    }

    flush(1, 2);
    return canvas;
  };

})();
return cyborg_scout_16bit;
},
function(){
const exo_geologist_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,20,30],
    [18,56,98],
    [162,114,22],
    [234,182,36],
    [255,224,96],
    [36,40,56],
    [244,198,166],
    [114,124,150],
    [168,228,252],
    [48,198,248],
    [158,244,255],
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
    const scanPhase = ((t + 8) % 24) / 24;
    const scanning = scanPhase < 0.72;
    const tilt = scanning ? 0.35 : -0.15;
    const bob = Math.round(Math.sin(ph * 2));
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Thick yellow hazard suit legs & black sturdy boots (no ground!)
    rect(21, 50, 8, 12, 3); rect(19, 59, 10, 6, 6);
    rect(32, 50, 8, 12, 4); rect(32, 59, 10, 6, 6);

    // Chunky bright yellow hazard env-suit torso & black harness straps
    rrect(18, 33 - bob, 24, 20, 5, (x,y)=> x < 23 ? 5 : x > 36 ? 3 : 4);
    rect(22, 33 - bob, 3, 18, 6);
    rect(34, 33 - bob, 3, 18, 6);
    rect(18, 45 - bob, 24, 3, 6);
    rect(28, 44 - bob, 4, 5, 8);

    // Round clear helmet showing determined eyes inside!
    ellipse(30, 21 - bob, 13.5, 12.5, (x,y,nx,ny,d)=> {
      if (d > 0.85) return 9;
      return d > 0.72 && ((x + y) & 1) ? 9 : 0;
    });
    // Neck collar ring
    rect(20, 31 - bob, 20, 4, 8);
    // Face inside helmet
    ellipse(30, 22 - bob, 9, 8.5, 7);
    rect(26, 21 - bob, 3, 3, 1); px(26, 21 - bob, 12);
    rect(33, 21 - bob, 3, 3, 1); px(33, 21 - bob, 12);
    rect(29, 26 - bob, 5, 1, 3);
    // Helmet curved specular glass glint
    line(20, 15 - bob, 24, 12 - bob, 12, 0);
    px(19, 18 - bob, 12);

    // Right arm holding blue sci-fi scanner rod tilted forward!
    const ax = 41, ay = 38 - bob;
    const rx = ax + 7, ry = ay + Math.round(tilt * 6);
    line(ax, ay, rx, ry, 4, 2.5);
    ellipse(rx, ry, 3, 3, 6);
    // Scanner rod pointing right-forward
    const tx = rx + Math.cos(tilt) * 10;
    const ty = ry + Math.sin(tilt) * 10;
    line(rx, ry, tx, ty, 8, 1.5);
    ellipse(tx, ty, 2.8, 2.8, scanning ? 11 : 10);
    px(tx, ty, 12);

    // Expanding translucent cyan fan-shaped scanning beam sweeping forward!
    if (scanning) {
      curKind = 2;
      const reach = Math.round(4 + Math.sin(Math.min(1, scanPhase / 0.6) * Math.PI) * 14);
      for (let d = 2; d <= reach; d++) {
        const half = Math.round(d * 0.58);
        const bx = Math.round(tx + d);
        for (let dy = -half; dy <= half; dy++) {
          const by = Math.round(ty + d * 0.25 + dy);
          if (d === reach || Math.abs(dy) === half) {
            px(bx, by, 11);
          } else if (((bx + by) & 1) === 0 && (d < reach - 2 || (by & 1) === 0)) {
            px(bx, by, d < reach * 0.5 ? 11 : 10);
          }
        }
      }
      spark4(tx, ty, 2, 11, 12);
    }

    flush(1, 2);
    return canvas;
  };

})();
return exo_geologist_16bit;
}
]);
