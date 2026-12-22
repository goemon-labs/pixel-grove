window.pixelBatch("3461-16bit",[
function(){
const neon_rain_canopy_16bit = (() => {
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
    [20,44,88],
    [36,40,58],
    [76,84,112],
    [134,146,176],
    [202,214,236],
    [36,96,154],
    [78,176,228],
    [162,232,255],
    [234,252,255],
    [104,34,168],
    [168,78,244],
    [232,164,255],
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
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Arched back support columns
    rect(16, 26, 4, 34, (x)=> x===16 ? 5 : 4);
    rect(54, 26, 4, 34, (x)=> x===54 ? 5 : 3);
    // Curved strut braces supporting canopy
    line(18, 30, 12, 20, 4, 1);
    line(56, 30, 62, 20, 4, 1);
    // Small base foot tabs
    rect(14, 58, 8, 3, 3);
    rect(52, 58, 8, 3, 3);

    // Translucent glass back screen panel with diagonal rain glint
    for (let y = 26; y <= 49; y++) {
      for (let x = 20; x <= 53; x++) {
        if (((x + y) & 1) === 0) px(x, y, y < 34 ? 8 : 7);
      }
    }

    // Sleek metallic bench under canopy
    rect(21, 47, 32, 3, (x,y)=> y===47 ? 6 : 5);
    rect(21, 50, 32, 2, 3);
    // Bench armrests & support legs
    rect(20, 43, 2, 8, 5);
    rect(36, 44, 2, 6, 4);
    rect(52, 43, 2, 8, 4);
    rect(25, 52, 3, 7, 3);
    rect(46, 52, 3, 7, 3);
    // Under-bench subtle violet neon strip
    curKind = 2;
    rect(28, 51, 18, 1, 12);

    // Curved translucent glass canopy roof (y=12..28, x=9..65)
    for (let x = 9; x <= 65; x++) {
      const nx = (x - 37) / 28;
      const topY = Math.round(13 + nx * nx * 10);
      const botY = Math.round(21 + nx * nx * 9);
      for (let y = topY; y <= botY; y++) {
        const edge = (y === topY || y === botY);
        if (edge) continue;
        if (((x + y) & 1) === 0) px(x, y, y < (topY + botY) / 2 ? 9 : 8);
        else px(x, y, 7);
      }
      // Curved silver ribs dividing panes
      if (x === 18 || x === 37 || x === 56) {
        curKind = 1;
        for (let y = topY; y <= botY; y++) px(x, y, 5);
        curKind = 2;
      }
    }

    // Cyan & Purple neon rim edge with traveling light wave left->right
    const waveX = 9 + ((t / N) * 2 * 56) % 56;
    for (let x = 9; x <= 65; x++) {
      const nx = (x - 37) / 28;
      const topY = Math.round(13 + nx * nx * 10);
      const botY = Math.round(21 + nx * nx * 9);
      const dWave = Math.abs(x - waveX);
      const isPulse = dWave < 7;
      // Top violet neon tube
      px(x, topY, isPulse ? 14 : 12);
      px(x, topY + 1, isPulse ? 13 : 11);
      // Bottom cyan neon tube
      px(x, botY, isPulse ? 14 : 9);
      px(x, botY - 1, isPulse ? 10 : 8);
    }

    // Sliding glowing raindrop streaks on glass roof & back glass
    const drops = [
      [16, 0], [24, 5], [33, 9], [41, 2], [49, 7], [58, 4], [29, 11], [45, 13]
    ];
    drops.forEach(([dx, phase], di) => {
      const u = ((t + phase * 3) % 16) / 16;
      const ry = Math.round(16 + u * 30);
      const rx = dx + Math.round(u * 3);
      if (di % 2 === 0 && ry < 26) {
        px(rx, ry, 14); px(rx - 1, ry - 2, 10);
      } else if (ry >= 27 && ry <= 48) {
        px(rx, ry, 10); px(rx - 1, ry - 1, 9);
      }
    });

    flush(1, 2);
    return canvas;
  };

})();
return neon_rain_canopy_16bit;
},
function(){
const maglev_rail_pylon_16bit = (() => {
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
    [18,54,96],
    [84,92,114],
    [136,146,170],
    [186,196,216],
    [226,232,244],
    [246,248,255],
    [28,84,152],
    [48,176,246],
    [132,232,255],
    [234,252,255],
    [255,186,62],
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
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Grounded concrete plinth base (no wide floor)
    poly([[24,65],[50,65],[47,59],[27,59]], 5);
    rect(24,64,26,3,3);
    rect(27,59,20,1,7);

    // Tall white Y-shaped concrete pylon
    // Center shaft
    poly([[29,59],[45,59],[43,40],[31,40]], (x,y)=> x<34 ? 7 : x<38 ? 6 : x<42 ? 5 : 4);
    // Vertical architectural groove seam
    rect(36, 42, 2, 16, 4);
    // Left Y-arm
    poly([[31,42],[37,42],[24,25],[14,25]], (x,y)=> x<23 ? 6 : 5);
    // Right Y-arm
    poly([[37,42],[43,42],[60,25],[50,25]], (x,y)=> x>47 ? 4 : 5);
    // Under-arm recessed arch shadow cutout
    poly([[32,39],[42,39],[49,28],[25,28]], (x,y)=> y<32 ? 3 : 4);
    line(25,28,49,28,3,0);
    // Highlight left bevel on Y-arms
    line(14,25,31,42,7,0);
    line(37,42,50,25,6,0);

    // Horizontal/oblique elevated maglev guideway track resting on Y-arms
    // Perspective: wide near front edge (bottom y=26) -> narrower far back edge (top y=11)
    // Track side skirt depth
    poly([[9,22],[65,22],[65,27],[9,27]], (x,y)=> y>=25 ? 3 : x<28 ? 5 : 4);
    // Top flat concrete deck beam
    poly([[20,11],[54,11],[65,22],[9,22]], (x,y)=> {
      if (y <= 12) return 7;
      if (x < 26) return 6;
      return 5;
    });

    // Twin pale-cyan glowing magnetic coil grooves running front -> back
    curKind = 2;
    const pulseU = (t / N) * 3;
    const segs = 12;
    for (let s = 0; s < segs; s++) {
      const u = s / segs; // 0 = front (near y=21), 1 = back (far y=12)
      const y = Math.round(21 - u * 9);
      const lx1 = Math.round(16 + u * 9);
      const lx2 = Math.round(24 + u * 6);
      const rx1 = Math.round(50 - u * 6);
      const rx2 = Math.round(58 - u * 9);
      const d1 = Math.abs(u - (pulseU % 1));
      const d2 = Math.abs(u - ((pulseU + 0.5) % 1));
      const hit = d1 < 0.14 || d2 < 0.14;
      const c = hit ? 11 : d1 < 0.25 ? 10 : 9;
      rect(lx1, y, Math.max(2, lx2 - lx1), 1, c);
      rect(rx1, y, Math.max(2, rx2 - rx1), 1, c);
      if (hit && y % 2 === 0) {
        px(Math.round((lx1 + lx2) / 2), y, 13);
        px(Math.round((rx1 + rx2) / 2), y, 13);
      }
    }
    // Center magnetic guide rail groove
    poly([[34,12],[40,12],[42,22],[32,22]], (x,y)=> ((y + Math.floor(t/2)) & 1) ? 8 : 9);

    // Side blinking status lights along Y-arms & track flank
    const blink = (t % 16) < 8;
    rect(12, 24, 3, 2, blink ? 10 : 8);
    rect(59, 24, 3, 2, blink ? 10 : 8);
    rect(35, 48, 4, 2, blink ? 12 : 4);
    if (blink) px(36, 48, 13);

    flush(1, 2);
    return canvas;
  };

})();
return maglev_rail_pylon_16bit;
},
function(){
const cybernetic_arm_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,16,34],
    [16,52,96],
    [28,32,48],
    [54,60,84],
    [104,116,144],
    [164,178,206],
    [222,232,248],
    [26,104,162],
    [48,194,244],
    [136,242,255],
    [234,254,255]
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
    const grip = 0.5 - 0.5 * Math.cos(t / N * Math.PI * 2); // 0 open -> 1 closed fist -> 0 open
    const pulse = Math.sin(t / N * Math.PI * 2 * 3) > 0.25;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Wrist socket collar on left
    rrect(8, 29, 8, 17, 2, (x,y)=> y<33 ? 6 : y<40 ? 4 : 3);
    rect(10, 31, 4, 13, 3);
    // Glowing synthetic muscle core running under forearm plates
    curKind = 2;
    rect(14, 31, 23, 13, (x,y)=> ((y + (pulse ? 1 : 0)) % 2 === 0) ? (pulse ? 10 : 9) : 8);
    curKind = 1;

    // Upper segmented black & silver forearm armor plates
    poly([[14,27],[27,26],[28,35],[15,36]], (x,y)=> y<29 ? 7 : y<32 ? 6 : 5);
    poly([[14,41],[28,40],[27,48],[14,47]], (x,y)=> y<43 ? 4 : 3);
    // Forearm joint piston + second plate
    poly([[29,28],[38,28],[39,36],[29,36]], (x,y)=> y<30 ? 4 : 3);
    poly([[29,40],[39,40],[38,47],[29,47]], (x,y)=> y<43 ? 6 : 5);
    // Glowing elbow/wrist conduit seams
    curKind = 2;
    line(18, 37, 36, 37, pulse ? 11 : 10, 0);
    line(20, 38, 34, 38, 9, 0);
    curKind = 1;

    // Mechanical Palm chassis
    poly([[37,29],[49,28],[51,46],[37,46]], (x,y)=> {
      if (y < 32) return 7;
      if (y < 36) return 6;
      if (x < 42) return 5;
      return 4;
    });
    // Knuckle glow strip & palm rivet
    rect(45, 31, 4, 13, 3);
    px(42, 34, 10); px(42, 39, 10);

    // Thumb (lower right, rotates inward when gripping)
    const thAng = 0.72 - grip * 0.62;
    const tx1 = 44 + Math.cos(thAng) * 8, ty1 = 44 + Math.sin(thAng) * 7;
    const tx2 = tx1 + Math.cos(thAng - 0.5 - grip * 0.5) * 6;
    const ty2 = ty1 + Math.sin(thAng - 0.5 - grip * 0.5) * 6;
    line(44, 44, tx1, ty1, 5, 2);
    line(44, 43, tx1, ty1 - 1, 7, 0);
    line(tx1, ty1, tx2, ty2, 4, 1);
    px(tx1, ty1, pulse ? 11 : 9);

    // Four articulated metallic fingers (smoothly curl inward into fist!)
    const baseY = [29, 34, 39, 43];
    const lens = [
      [8, 6],
      [9, 7],
      [8, 6],
      [6, 5]
    ];
    for (let f = 0; f < 4; f++) {
      const sy = baseY[f];
      const by = (f - 1.5) * 0.14;
      const a1 = by + grip * 1.15;
      const a2 = by + grip * 2.25;
      const x1 = 49 + Math.cos(a1) * lens[f][0];
      const y1 = sy + Math.sin(a1) * lens[f][0];
      const x2 = x1 + Math.cos(a2) * lens[f][1];
      const y2 = y1 + Math.sin(a2) * lens[f][1];
      // Proximal & distal phalanx
      line(49, sy, x1, y1, f % 2 === 0 ? 6 : 5, 1);
      line(49, sy - 1, x1, y1 - 1, 7, 0);
      line(x1, y1, x2, y2, f % 2 === 0 ? 4 : 5, 1);
      // Tiny glowing cyan knuckle joint
      px(49, sy, pulse ? 10 : 8);
      px(x1, y1, pulse ? 11 : 9);
    }

    flush(1, 2);
    return canvas;
  };

})();
return cybernetic_arm_16bit;
},
function(){
const holo_wrist_band_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,18,36],
    [18,56,96],
    [34,38,54],
    [64,70,94],
    [108,118,144],
    [164,174,200],
    [22,88,144],
    [44,182,238],
    [124,236,255],
    [228,252,255],
    [28,118,64],
    [68,236,118],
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
    const phase = t / N * Math.PI * 2;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Thick dark-gray metallic wristband ring (3/4 oblique ellipse)
    // Back inner band arch
    ellipse(36, 46, 23, 10, (x,y,nx,ny,d)=> d < 0.72 ? 0 : (ny < 0 ? 3 : 4));
    // Solid front curved metal wrist band cuff
    poly([[12,46],[60,46],[58,59],[14,59]], (x,y)=> {
      if (y === 46 || y === 47) return 6;
      if (y > 55) return 3;
      if (x < 24) return 5;
      return 4;
    });
    // Rounded left/right side cheeks of cuff
    ellipse(14, 52, 4, 7, 4);
    ellipse(58, 52, 4, 7, 3);
    // Clasp seams & ridges on band
    rect(21, 49, 2, 8, 3);
    rect(49, 49, 2, 8, 3);
    // Top face projector emitter bezel
    poly([[23,41],[49,41],[53,48],[19,48]], (x,y)=> y<43 ? 6 : 4);
    poly([[26,42],[46,42],[49,46],[23,46]], 3);
    // Side blinking green indicator LED
    const gOn = (t % 16) < 8;
    curKind = 2;
    rect(50, 51, 5, 3, gOn ? 12 : 11);
    if (gOn) px(51, 52, 13);

    // Emitter lens glow + projection rays
    rect(28, 43, 16, 2, 9);
    rect(31, 43, 10, 1, 13);
    for (let y = 35; y <= 42; y++) {
      const half = 8 + (42 - y) * 2;
      for (let x = 36 - half; x <= 36 + half; x++) {
        if ((x + y + t) % 3 === 0) dith(x, y, y > 39 ? 9 : 7, t);
      }
    }

    // Floating translucent 3D hologram waveform display box (y=12..34, x=14..58)
    for (let y = 13; y <= 33; y++) {
      for (let x = 15; x <= 57; x++) {
        const gLine = (y % 5 === 0) || (x % 7 === 0);
        if (gLine) px(x, y, 7);
        else if (((x + y) & 1) === 0) px(x, y, 7);
      }
    }
    // Crisp holo frame brackets
    line(14, 12, 22, 12, 10, 0); line(14, 12, 14, 18, 10, 0);
    line(58, 12, 50, 12, 10, 0); line(58, 12, 58, 18, 10, 0);
    line(14, 34, 22, 34, 9, 0);  line(14, 34, 14, 28, 9, 0);
    line(58, 34, 50, 34, 9, 0);  line(58, 34, 58, 28, 9, 0);

    // Animated cyan 3D sine waveform bars + crisp glowing wave curve
    for (let b = 0; b < 9; b++) {
      const bx = 18 + b * 4;
      const h = Math.round(4 + 5 * (0.5 + 0.5 * Math.sin(phase * 2 + b * 0.75)));
      rect(bx, 31 - h, 2, h, (x, y) => y < 31 - h + 2 ? 9 : 8);
    }
    let prevY = 21;
    for (let x = 16; x <= 56; x++) {
      const wy = Math.round(21 + Math.sin((x - 16) * 0.28 - phase * 2) * 5.5 + Math.cos((x - 16) * 0.14 + phase) * 2);
      line(x - 1, prevY, x, wy, (x % 4 === 0) ? 13 : 10, 0);
      prevY = wy;
    }

    flush(1, 2);
    return canvas;
  };

})();
return holo_wrist_band_16bit;
},
function(){
const gravity_boots_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,18,38],
    [18,56,98],
    [44,58,96],
    [54,116,204],
    [104,178,244],
    [162,174,202],
    [218,226,242],
    [246,248,255],
    [28,96,158],
    [52,202,248],
    [148,244,255],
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
    const hover = Math.round(Math.sin(t / N * Math.PI * 2 * 2) * 2.5);
    const by = hover;
    const pulse = 0.5 + 0.5 * Math.sin(t / N * Math.PI * 2 * 2 + 0.8);
    grid.fill(0); kind.fill(0);

    // Floating cyan anti-gravity ring aura beneath sole
    curKind = 2;
    const rx = 18 + Math.round(pulse * 2);
    const ry = 4 + (pulse > 0.6 ? 1 : 0);
    ring(37, 58 + Math.round(hover * 0.3), rx, ry, 1.8, pulse > 0.5 ? 11 : 10);
    ring(37, 58 + Math.round(hover * 0.3), rx - 6, Math.max(2, ry - 1), 1.1, 12);
    // Tiny rising levitation sparks
    for (let k = 0; k < 5; k++) {
      const sx = 22 + k * 7;
      const sy = 56 - ((t * 2 + k * 5) % 10);
      px(sx, sy, (k & 1) ? 11 : 10);
    }

    // Boot sole anti-gravity thruster pods (right-facing boot)
    curKind = 1;
    poly([[18,46+by],[55,46+by],[53,51+by],[19,51+by]], (x,y)=> y>=49+by ? 3 : 4);
    curKind = 2;
    // Glowing cyan bottom sole thrusters
    ellipse(26, 51 + by, 6, 2.2, pulse > 0.4 ? 11 : 10);
    ellipse(26, 51 + by, 3, 1.2, 12);
    ellipse(46, 51 + by, 6.5, 2.2, pulse > 0.4 ? 11 : 10);
    ellipse(46, 51 + by, 3.5, 1.2, 12);

    // Main streamlined white & blue high-tech boot body
    curKind = 1;
    // Ankle shaft
    poly([[18,16+by],[36,16+by],[39,34+by],[17,36+by]], (x,y)=> {
      if (x < 22) return 8;
      if (x < 29) return 7;
      return 6;
    });
    // Vamp & curved aerodynamic toe box
    poly([[17,36+by],[39,34+by],[56,42+by],[57,47+by],[18,47+by]], (x,y)=> {
      if (y < 38 + by || (x > 40 && y < 44 + by)) return 8;
      if (y > 44 + by) return 6;
      return 7;
    });
    // Blue armored shin guard & heel stabilizer
    poly([[29,14+by],[37,16+by],[40,34+by],[31,34+by]], (x,y)=> x<33 ? 5 : 4);
    poly([[16,33+by],[24,33+by],[25,47+by],[16,47+by]], (x,y)=> x<19 ? 4 : 3);
    // Blue speed stripe across side
    poly([[25,38+by],[44,41+by],[49,45+by],[28,45+by]], (x,y)=> y<42+by ? 5 : 4);
    // Padded collar rim at top of ankle
    rrect(17, 11 + by, 21, 7, 3, (x,y)=> y < 14 + by ? 5 : 4);
    // Crisp side ankle glowing LED ring
    curKind = 2;
    ellipse(26, 37 + by, 3, 3, pulse > 0.5 ? 11 : 10);
    px(26, 37 + by, 12);
    // Strap latches
    curKind = 1;
    rect(21, 22 + by, 15, 2, 3);
    rect(22, 22 + by, 5, 2, 5);
    rect(21, 28 + by, 16, 2, 3);
    rect(22, 28 + by, 5, 2, 5);

    flush(1, 2);
    return canvas;
  };

})();
return gravity_boots_16bit;
},
function(){
const exo_harness_frame_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,18,34],
    [18,52,96],
    [40,44,58],
    [82,88,108],
    [136,144,166],
    [156,102,22],
    [224,162,34],
    [252,216,74],
    [255,244,168],
    [26,78,144],
    [48,176,244],
    [134,236,255],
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
    const piston = Math.round(Math.sin(t / N * Math.PI * 2 * 2) * 1.5);
    const charge = Math.floor((t / 6) % 5); // 0..4 bars lit
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Wearable waist belt frame (open center, no person!)
    rrect(21, 51, 32, 9, 2, (x,y)=> y<54 ? 7 : 6);
    rect(24, 53, 26, 5, 3);
    rect(33, 52, 8, 7, 5);
    px(36, 55, 11); px(37, 55, 11);

    // Lower hip hydraulic pistons linking belt to spine
    line(26, 52, 31, 41, 4, 1);
    line(48, 52, 43, 41, 4, 1);

    // Curved twin shoulder harness hoops / exosuit armor arms
    // Left arm & piston
    poly([[14,22-piston],[28,16-piston],[30,24-piston],[18,29-piston]], (x,y)=> y<21-piston ? 8 : 7);
    line(16, 28 - piston, 14, 44, 5, 2); // outer arm strut
    line(17, 29 - piston, 15, 43, 4, 0);
    rect(11, 42, 7, 6, 6);
    rect(12, 43, 5, 2, 8);
    // Right arm & piston
    poly([[60,22-piston],[46,16-piston],[44,24-piston],[56,29-piston]], (x,y)=> y<21-piston ? 8 : 7);
    line(58, 28 - piston, 60, 44, 5, 2);
    line(57, 29 - piston, 59, 43, 4, 0);
    rect(56, 42, 7, 6, 6);
    rect(57, 43, 5, 2, 8);

    // Shoulder hydraulic cylinders extending/retracting slightly
    line(22, 16 - piston, 27, 28, 5, 1);
    line(22, 16 - piston, 25, 22, 9, 0); // shiny rod
    line(52, 16 - piston, 47, 28, 5, 1);
    line(52, 16 - piston, 49, 22, 9, 0);

    // Central spine column & dorsal yoke
    rrect(30, 12, 14, 40, 2, (x,y)=> x<34 ? 5 : x>40 ? 3 : 4);
    rect(25, 22, 24, 7, (x,y)=> y<24 ? 8 : y<27 ? 7 : 6);
    // Joint rivets
    px(26, 25, 3); px(47, 25, 3);

    // Back-mounted blue glowing battery pack module
    rrect(27, 29, 20, 20, 3, (x,y)=> x<31 ? 5 : x>42 ? 3 : 4);
    rect(30, 32, 14, 14, 3);
    // Vertical charging bars filling bottom-to-top
    curKind = 2;
    for (let b = 0; b < 4; b++) {
      const by = 43 - b * 3;
      const lit = b < charge || (charge === 4);
      rect(32, by, 10, 2, lit ? (b === 3 ? 12 : 11) : 10);
      if (lit) px(33, by, 13);
    }
    // Side hazard yellow stripes on pack
    curKind = 1;
    rect(27, 31, 2, 16, 7);
    rect(45, 31, 2, 16, 6);
    // Top dorsal antenna/light
    rect(36, 9, 2, 4, 4);
    px(37, 8, charge >= 3 ? 12 : 11);

    flush(1, 2);
    return canvas;
  };

})();
return exo_harness_frame_16bit;
},
function(){
const plasma_cutter_tool_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,18,34],
    [16,52,96],
    [34,36,50],
    [66,72,92],
    [124,134,158],
    [158,100,20],
    [228,166,34],
    [254,220,76],
    [255,246,184],
    [28,98,158],
    [52,202,248],
    [148,244,255],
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
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Rugged industrial yellow & black handle grip
    poly([[14,42],[24,42],[20,58],[11,57]], (x,y)=> x<16 ? 4 : 3);
    rect(13, 55, 8, 3, 7);
    // Trigger guard & trigger
    line(22, 44, 29, 44, 3, 0);
    line(29, 44, 27, 50, 3, 0);
    line(27, 50, 21, 50, 3, 0);
    px(25, 45, 7); px(25, 46, 7);

    // Main boxy chunky industrial cutter body
    poly([[9,26],[39,26],[43,32],[43,43],[11,43]], (x,y)=> {
      if (y < 29) return 9;
      if (y < 33) return 8;
      if (y > 39) return 6;
      return 7;
    });
    // Back battery knob & dark recessed grip stripe
    rect(8, 30, 3, 10, 4);
    rect(14, 33, 14, 5, 3);
    // Diagonal hazard ticks on body
    for (let i = 0; i < 3; i++) {
      line(15 + i * 4, 37, 17 + i * 4, 33, 8, 0);
    }
    // Cooling vents & steel shroud collar
    rect(30, 29, 9, 11, 4);
    for (let y = 30; y <= 38; y += 2) rect(31, y, 7, 1, 3);
    rect(41, 25, 5, 19, (x,y)=> y<28 ? 5 : y>40 ? 3 : 4);

    // Three emitter claws facing right
    // Top claw
    poly([[45,24],[55,24],[58,28],[45,29]], (x,y)=> y<26 ? 5 : 4);
    // Middle lower claw
    poly([[45,39],[55,39],[58,43],[45,43]], (x,y)=> y<41 ? 4 : 3);
    // Far side back claw (slightly dimmer)
    poly([[45,32],[53,32],[55,35],[45,36]], 3);

    // Glowing nozzle lens core
    curKind = 2;
    rect(46, 30, 2, 8, 12);
    px(46, 33, 13); px(46, 34, 13);

    // Animated extending / trembling / retracting horizontal cyan plasma blade!
    // Offset phase so f=0 clearly displays the active plasma blade
    const pt = (t + 16) % N;
    let bladeLen = 0;
    if (pt < 8) bladeLen = (pt / 8) * 19;
    else if (pt < 30) bladeLen = 19 + Math.round(Math.sin(pt * 2.1) * 1.5);
    else if (pt < 38) bladeLen = (1 - (pt - 30) / 8) * 19;
    bladeLen = Math.round(bladeLen);

    if (bladeLen > 0) {
      const xStart = 48;
      const xEnd = Math.min(68, xStart + bladeLen);
      for (let x = xStart; x <= xEnd; x++) {
        const u = (x - xStart) / Math.max(1, bladeLen);
        const h = u < 0.72 ? 3 : u < 0.9 ? 2 : 1;
        const jit = ((t + x) % 5 === 0) ? (t & 1 ? 1 : -1) : 0;
        for (let dy = -h; dy <= h; dy++) {
          const ad = Math.abs(dy);
          const c = ad === 0 ? 13 : ad === 1 ? 12 : ad === 2 ? 11 : 10;
          px(x, 34 + dy + (ad >= 2 ? jit : 0), c);
        }
      }
      // Hot sparks popping off trembling blade
      if (t >= 8 && t < 30) {
        const spX = 52 + ((t * 5) % Math.max(4, bladeLen));
        const spY = 34 + ((t & 1) ? -5 : 5);
        px(spX, spY, 13);
        px(spX + 1, spY - (t & 1 ? 1 : -1), 11);
      }
    }

    flush(1, 2);
    return canvas;
  };

})();
return plasma_cutter_tool_16bit;
},
function(){
const neural_headgear_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,18,38],
    [18,54,96],
    [44,50,70],
    [104,116,144],
    [164,178,206],
    [222,232,248],
    [26,98,158],
    [48,194,244],
    [136,242,255],
    [234,254,255],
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
    const sway = Math.round(Math.sin(t / N * Math.PI * 2) * 1.5);
    const leftOn = Math.sin(t / N * Math.PI * 2 * 2) > 0;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Sweeping arched silver headband (3/4 view, no head!)
    for (let a = Math.PI * 1.04; a <= Math.PI * 1.96; a += 0.04) {
      const cx = 37 + Math.cos(a) * 21;
      const cy = 37 + Math.sin(a) * 24 + sway;
      ellipse(cx, cy, 3.2, 2.8, (x, y) => {
        if (Math.sin(a) < -0.7 && y < cy) return 6;
        if (y > cy + 1) return 3;
        return Math.cos(a) < 0 ? 5 : 4;
      });
    }
    // Inner dark cushion padding curve
    for (let a = Math.PI * 1.18; a <= Math.PI * 1.82; a += 0.05) {
      const cx = 37 + Math.cos(a) * 18.5;
      const cy = 38 + Math.sin(a) * 21.5 + sway;
      px(cx, cy, 3); px(cx, cy + 1, 3);
    }

    // Back inner rear tension arc for strong 3D volume
    for (let a = Math.PI * 0.1; a <= Math.PI * 0.9; a += 0.06) {
      const cx = 37 + Math.cos(a) * 19;
      const cy = 40 + Math.sin(a) * 7 + sway;
      ellipse(cx, cy, 1.5, 1.5, 3);
    }

    // Left & Right temple sensor housings
    const drawSensor = (sx, sy, isLeft, on) => {
      curKind = 1;
      ellipse(sx, sy, 7.5, 9, (x,y,nx,ny,d)=> {
        if (d > 0.85) return 3;
        if (isLeft && nx < -0.1 && ny < 0.2) return 6;
        return nx < 0 ? 5 : 4;
      });
      // Recessed glowing blue temple sensor ring
      curKind = 2;
      ellipse(sx + (isLeft ? -1 : 1), sy, 4.5, 5.5, on ? 9 : 7);
      ring(sx + (isLeft ? -1 : 1), sy, 4.5, 5.5, 1.2, on ? 10 : 8);
      ellipse(sx + (isLeft ? -1 : 1), sy, 2, 2.5, on ? 12 : 8);
      if (on) {
        spark4(sx + (isLeft ? -2 : 2), sy - 1, 2, 9, 12);
        const waveR = 6 + ((t % 12) * 0.45);
        for (let wa = -0.65; wa <= 0.65; wa += 0.25) {
          const ang = isLeft ? Math.PI + wa : wa;
          px(sx + Math.cos(ang) * waveR, sy + Math.sin(ang) * waveR, 10);
        }
      }
    };
    drawSensor(17, 39 + sway, true, leftOn);
    drawSensor(57, 39 + sway, false, !leftOn);

    // Sleek thin transparent-looking boom mic curving forward from right sensor
    curKind = 2;
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const mx = 55 - u * 23;
      const my = 45 + sway + Math.sin(u * Math.PI * 0.85) * 9 - u * 3;
      pts.push([mx, my]);
    }
    for (let i = 1; i < pts.length; i++) {
      line(pts[i-1][0], pts[i-1][1], pts[i][0], pts[i][1], i % 2 === 0 ? 11 : 10, 0);
    }
    // Mic capsule tip glowing dot
    const tip = pts[pts.length - 1];
    ellipse(tip[0], tip[1], 2.5, 1.8, 8);
    px(tip[0] - 1, tip[1], leftOn ? 9 : 12);

    // Top tiny crest sensor indicator dot
    px(36, 11 + sway, 9); px(37, 11 + sway, 10);

    flush(1, 2);
    return canvas;
  };

})();
return neural_headgear_16bit;
},
function(){
const thruster_wing_pack_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,18,38],
    [16,52,102],
    [28,44,86],
    [48,72,134],
    [148,162,192],
    [216,224,242],
    [246,248,255],
    [26,108,168],
    [48,198,248],
    [136,244,255],
    [234,254,255],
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
    const flap = Math.sin(t / N * Math.PI * 2 * 2); // -1..1
    const spread = Math.round(flap * 3);
    const bright = flap > 0.25;
    grid.fill(0); kind.fill(0);

    // Symmetrical segmented translucent cyan energy wings flapping left & right
    curKind = 2;
    [-1, 1].forEach((s) => {
      const cx = 37;
      // Upper main wing blade
      const uPts = [
        [cx + s * 6, 30],
        [cx + s * (28 + spread), 14 - Math.round(flap * 2)],
        [cx + s * (24 + spread), 27],
        [cx + s * 9, 36]
      ];
      poly(uPts, (x, y) => {
        const d = Math.abs(x - cx);
        if (((x + y) & 1) === 0) return d < 16 ? (bright ? 11 : 10) : (bright ? 10 : 9);
        return d < 16 ? 9 : 8;
      });
      // Crisp bright wing leading edge & energy veins
      line(uPts[0][0], uPts[0][1], uPts[1][0], uPts[1][1], 12, 0);
      line(uPts[1][0], uPts[1][1], uPts[2][0], uPts[2][1], 11, 0);
      line(cx + s * 9, 33, cx + s * (23 + spread), 22, 10, 0);

      // Lower secondary feather wing blade
      const lPts = [
        [cx + s * 8, 37],
        [cx + s * (26 + spread), 33],
        [cx + s * (22 + spread), 45 + Math.round(flap * 2)],
        [cx + s * 8, 43]
      ];
      poly(lPts, (x, y) => (((x + y) & 1) === 0) ? (bright ? 10 : 9) : 8);
      line(lPts[0][0], lPts[0][1], lPts[1][0], lPts[1][1], 11, 0);
      line(lPts[1][0], lPts[1][1], lPts[2][0], lPts[2][1], 10, 0);

      // Winglet dust spark
      px(cx + s * (26 + spread), 18 + ((t * 2) % 8), 12);
    });

    // Bottom tiny thruster plumes
    [-1, 1].forEach((s) => {
      const len = 5 + ((t + (s > 0 ? 2 : 0)) % 4);
      poly([[37 + s * 5 - 2, 50], [37 + s * 5 + 2, 50], [37 + s * 5, 50 + len]], (x,y)=> y < 53 ? 12 : 10);
    });

    // Compact white & navy backpack housing in center
    curKind = 1;
    rrect(27, 22, 20, 29, 5, (x,y)=> {
      if (x < 31) return 7;
      if (x > 42) return 5;
      return 6;
    });
    // Navy side shoulder harness trim & wing emitter sockets
    poly([[28,24],[34,24],[32,48],[28,46]], 4);
    poly([[46,24],[40,24],[42,48],[46,46]], 3);
    rect(30, 20, 14, 4, 4);
    rect(31, 48, 4, 4, 3); rect(39, 48, 4, 4, 3);

    // Central dazzling blue-white energy core disc
    curKind = 2;
    ellipse(37, 36, 5.5, 5.5, 3);
    ellipse(37, 36, 4.2, 4.2, bright ? 11 : 9);
    ellipse(37, 36, 2.3, 2.3, 12);
    if (bright) spark4(37, 36, 4, 10, 12);

    flush(1, 2);
    return canvas;
  };

})();
return thruster_wing_pack_16bit;
},
function(){
const cryo_blaster_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,20,38],
    [28,68,112],
    [44,58,84],
    [124,142,172],
    [188,202,226],
    [234,242,252],
    [36,104,168],
    [64,174,238],
    [148,232,255],
    [224,248,255],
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
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Ergonomic dark grip & trigger guard
    poly([[17,40],[26,40],[23,55],[15,54]], (x)=> x<19 ? 4 : 3);
    line(25, 42, 31, 42, 3, 0);
    line(31, 42, 29, 47, 3, 0);
    line(29, 47, 24, 47, 3, 0);

    // Rounded SF white & cyan blaster barrel body
    rrect(10, 26, 39, 15, 6, (x,y)=> {
      if (y < 30) return 6;
      if (y > 37) return 4;
      return 5;
    });
    // Flared cyan cryo emitter muzzle cone on right
    poly([[46,27],[53,24],[53,42],[46,39]], (x,y)=> y<30 ? 8 : y>37 ? 7 : 5);
    rect(51, 24, 3, 18, 8);
    rect(52, 27, 2, 12, 9);

    // Side/top cylindrical transparent blue coolant tank with bubbling frost!
    rrect(18, 17, 20, 10, 4, (x, y) => {
      if (x <= 20 || x >= 35) return 5; // end caps
      if (y <= 19) return 10; // glass highlight
      return y >= 24 ? 7 : 8;
    });
    // Bubbling coolant animation inside tank
    const b1 = 22 + ((t) % 11);
    const b2 = 32 - ((t + 5) % 10);
    px(b1, 22, 11);
    px(b2, 21 + (t & 1), 9);

    // Decorative cyan accent stripe along blaster body
    rect(15, 34, 28, 3, (x)=> x < 30 ? 8 : 9);
    px(42, 35, 11);

    // Animated pale icy cold mist puff & tiny snowflake crystals blowing right!
    curKind = 2;
    const p1 = (t % 24) / 24;
    const p2 = ((t + 12) % 24) / 24;
    [p1, p2].forEach((u, idx) => {
      const mx = Math.round(55 + u * 12);
      const my = Math.round(33 + (idx === 0 ? -1 : 1) * Math.sin(u * Math.PI) * 3);
      if (u < 0.72) {
        const rad = u < 0.35 ? 2.5 : 3.2;
        ellipse(mx, my, rad, rad * 0.85, (x, y) => ((x + y) & 1) ? 10 : 9);
      }
      // Snowflake crystal cross sparkle drifting & dissolving
      if (u < 0.9) {
        const sx = Math.round(55 + u * 13);
        const sy = Math.round(32 + (idx === 0 ? -4 : 5) * u);
        spark4(sx, sy, u < 0.55 ? 2 : 1, 9, 11);
      }
    });
    // Crisp frost wisps right off muzzle rim
    px(54, 26, 10);
    px(54, 40, 10);

    flush(1, 2);
    return canvas;
  };

})();
return cryo_blaster_16bit;
}
]);
