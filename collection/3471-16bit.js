window.pixelBatch("3471-16bit",[
function(){
const mag_grapple_gauntlet_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,18,34],
    [18,56,98],
    [36,40,56],
    [78,84,106],
    [128,138,162],
    [188,198,220],
    [158,64,18],
    [234,116,32],
    [255,186,84],
    [26,104,162],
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
    // Shoot forward, pause slightly, reel back in (shifted so f=0 shows active launch)
    const gt = (t + 6) % N;
    let ext = 0;
    if (gt < 8) ext = gt / 8;
    else if (gt < 18) ext = 1;
    else if (gt < 30) ext = 1 - (gt - 18) / 12;
    const hookX = Math.round(45 + ext * 18);
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Right-facing armored gauntlet forearm & clenched fist
    // Wrist collar
    rect(8, 28, 7, 20, (x,y)=> y<33 ? 5 : y>42 ? 3 : 4);
    // Main forearm vambrace (dark silver & vivid orange trim)
    poly([[14,26],[36,27],[36,48],[14,49]], (x,y)=> {
      if (y < 30) return 6;
      if (y < 35) return 5;
      if (y > 44) return 3;
      return 4;
    });
    // Orange armor accent stripe & side guard plate
    poly([[16,35],[34,35],[34,42],[16,42]], (x,y)=> y<37 ? 9 : y>40 ? 7 : 8);
    // Heavy clenched fist / armored knuckles
    rrect(34, 28, 12, 19, 3, (x,y)=> y<32 ? 6 : y>42 ? 4 : 5);
    for (let y = 31; y <= 43; y += 4) rect(42, y, 4, 2, 3);
    // Thumb tuck
    rrect(35, 43, 8, 5, 2, 4);

    // Mounted magnetic winch spool/reel on back of gauntlet
    rect(21, 19, 14, 9, (x,y)=> y<22 ? 5 : 4);
    ellipse(28, 23, 5, 4, (x,y)=> (x + (ext > 0.1 ? t : 0)) % 2 === 0 ? 3 : 6);
    rect(22, 18, 3, 10, 8);
    rect(31, 18, 3, 10, 8);

    // Trailing bright blue magnetic cable when launched
    if (ext > 0.05) {
      curKind = 2;
      line(34, 24, hookX - 2, 26, 11, 0);
      line(34, 25, hookX - 2, 27, 12, 0);
      for (let x = 36; x < hookX - 2; x += 4) {
        if (((x + t) % 8) < 3) px(x, 23, 13);
      }
    }

    // Blue magnetic grapple claw hook at tip!
    curKind = 2;
    const hy = 26;
    // Hook base collar
    rect(hookX - 3, hy - 3, 5, 7, 10);
    rect(hookX - 2, hy - 2, 3, 5, 11);
    // Twin curved magnetic claw prongs
    line(hookX + 1, hy - 2, hookX + 6, hy - 5, 12, 0);
    line(hookX + 6, hy - 5, hookX + 4, hy - 2, 13, 0);
    line(hookX + 1, hy + 2, hookX + 6, hy + 5, 12, 0);
    line(hookX + 6, hy + 5, hookX + 4, hy + 2, 13, 0);
    // Center magnetic tip dot
    px(hookX + 3, hy, 13);
    if (ext > 0.2 && ext < 1.0) spark4(hookX + 5, hy, 2, 11, 13);

    flush(1, 2);
    return canvas;
  };

})();
return mag_grapple_gauntlet_16bit;
},
function(){
const stealth_optic_cloak_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,18,36],
    [18,54,96],
    [26,28,42],
    [54,58,76],
    [92,98,120],
    [136,144,168],
    [188,196,216],
    [22,82,138],
    [44,176,238],
    [124,234,255],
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
    const scanY = 61 - ((t * 1.4) % 34); // sweeps bottom->top
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Sweeping dark silver-gray hooded cloak (no person inside!)
    for (let y = 11; y <= 60; y++) {
      let half;
      if (y < 23) half = 8 + (y - 11) * 0.45;
      else if (y < 31) half = 13 + (y - 23) * 1.1;
      else half = 21 + (y - 31) * 0.25;
      const sway = y > 30 ? Math.round(Math.sin(t / N * Math.PI * 2 + y * 0.14) * ((y - 30) * 0.085)) : 0;
      const xL = Math.round(37 - half + sway);
      const xR = Math.round(37 + half + sway);
      for (let x = xL; x <= xR; x++) {
        // Scalloped waving hem bottom edge
        if (y > 57 && Math.abs(Math.sin((x + sway) * 0.42)) > 0.78) continue;
        // Hood hollow dark opening at top
        if (y >= 15 && y <= 26 && Math.abs(x - 37) < (y < 20 ? 5.5 : 4.5 - (y - 20) * 0.3)) {
          px(x, y, 3);
          continue;
        }
        // Subtle vertical drape folds
        const fold = Math.sin((x - 37 - sway) * 0.34);
        let c = fold > 0.35 ? 6 : fold < -0.45 ? 4 : 5;
        if (x < xL + 3 && y < 48) c = 7;
        if (x > xR - 3) c = 4;
        // Hexagonal optical camo grid pattern emerging on lower cloak hem!
        if (y >= 34) {
          const hx = (x - sway) % 6;
          const hy = (y + ((Math.floor((x - sway) / 6) & 1) ? 3 : 0)) % 6;
          const onHexEdge = (hx === 0 || hy === 0 || (hx === 1 && hy === 1) || (hx === 5 && hy === 1));
          const distScan = Math.abs(y - scanY);
          if (y > 52 && ((x + y + Math.floor(t / 2)) % 3 === 0)) continue; // flickering cloak transparency!
          if (onHexEdge) {
            if (distScan < 4) c = 11;
            else if (distScan < 8 || y > 48) c = 10;
            else c = 9;
          } else if (distScan < 3 && ((x + y) & 1) === 0) {
            c = 8;
          }
        }
        px(x, y, c);
      }
    }

    // Crisp silver shoulder collar clasp bar
    rect(32, 27, 10, 3, 7);
    px(36, 28, 10); px(37, 28, 10);
    // Tiny optic sparkle dots rising off camo hem
    curKind = 2;
    for (let k = 0; k < 4; k++) {
      const sx = 20 + k * 11;
      const sy = Math.round(58 - ((t * 2 + k * 7) % 16));
      px(sx, sy, (k & 1) ? 11 : 10);
    }

    flush(1, 2);
    return canvas;
  };

})();
return stealth_optic_cloak_16bit;
},
function(){
const glowing_nebula_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [28,16,52],
    [42,22,82],
    [68,28,118],
    [124,48,184],
    [168,52,158],
    [234,98,196],
    [255,176,232],
    [36,112,174],
    [62,198,244],
    [158,244,255],
    [255,252,255]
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

  const lobes = [
    [37, 36, 17, 14, 0.0],
    [21, 31, 13, 10, 1.3],
    [53, 35, 13, 10, 2.5],
    [32, 20, 11, 9, 3.7],
    [47, 50, 12, 9, 4.9],
    [25, 49, 11, 9, 5.8],
    [51, 21, 9, 8,  0.8],
    [16, 40, 8, 7, 2.1]
  ];
  const stars = [
    [37, 35, 3, 0],
    [23, 30, 2, 12],
    [50, 37, 2, 24],
    [31, 22, 1, 36],
    [44, 48, 2, 18],
    [52, 21, 1, 6],
    [26, 49, 1, 30]
  ];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Fast precomputed lobe centers for crisp organic cosmic nebula (<0.3ms/frame!)
    const lox = [], loy = [], lirx = [], liry = [], lmx = [], lmy = [];
    for (let i = 0; i < lobes.length; i++) {
      const l = lobes[i];
      lox[i] = l[0] + Math.sin(ph + l[4]) * 2.0;
      loy[i] = l[1] + Math.cos(ph + l[4]) * 1.6;
      lirx[i] = 1 / (l[2] * l[2]);
      liry[i] = 1 / (l[3] * l[3]);
      lmx[i] = l[2] * 1.25;
      lmy[i] = l[3] * 1.25;
    }

    // Undulating cosmic gas cloud (no box background frame!)
    for (let y = 8; y <= 65; y++) {
      const syWave = Math.sin(ph + y * 0.09) * 1.0;
      for (let x = 8; x <= 65; x++) {
        let field = 0;
        for (let i = 0; i < lobes.length; i++) {
          const dx = x - lox[i];
          if (dx > lmx[i] || dx < -lmx[i]) continue;
          const dy = y - loy[i];
          if (dy > lmy[i] || dy < -lmy[i]) continue;
          const d2 = dx * dx * lirx[i] + dy * dy * liry[i];
          if (d2 < 1.35) field += 1.25 - Math.sqrt(d2);
        }
        if (field < 0.36) continue;
        // Swirling purple / pink / cyan marbled bands
        const swirl = Math.sin((x - 37) * 0.14 + (y - 36) * 0.11 + syWave);
        const dithV = ((x + y) & 1);
        let c;
        if (field > 1.85) c = swirl > 0 ? 10 : 7;
        else if (field > 1.22) c = swirl > 0.2 ? 9 : swirl < -0.22 ? 6 : 4;
        else if (field > 0.72) c = swirl > 0.12 ? 8 : swirl < -0.18 ? 5 : 4;
        else c = dithV ? 3 : 4;
        px(x, y, c);
      }
    }

    // Young white stars sparkling in sequence inside nebula
    curKind = 2;
    stars.forEach(([sx, sy, baseR, offset]) => {
      const tw = ((t + offset) % 24);
      const r = tw < 4 ? baseR + 2 : tw < 8 ? baseR + 1 : baseR;
      spark4(sx, sy, r, (tw < 6) ? 11 : 10, 11);
      if (tw < 4) {
        px(sx - 1, sy - 1, 7); px(sx + 1, sy + 1, 10);
        px(sx + 1, sy - 1, 10); px(sx - 1, sy + 1, 7);
      }
    });

    flush(1, 2);
    return canvas;
  };

})();
return glowing_nebula_16bit;
},
function(){
const pulsar_neutron_star_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [20,24,62],
    [28,52,108],
    [44,88,164],
    [58,162,238],
    [124,228,255],
    [214,248,255],
    [136,102,226],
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
    // Fast-spinning pulsar wobble of polar beams
    const ang = -0.62 + Math.sin(ph * 2) * 0.36;
    const bright = 0.5 + 0.5 * Math.cos(ph * 4);
    grid.fill(0); kind.fill(0);
    const cx = 36, cy = 36;

    // Subtle tilted magnetic accretion ring behind star
    curKind = 1;
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * Math.PI * 2;
      const rx = Math.cos(a) * 18;
      const ry = Math.sin(a) * 5.5;
      const x = cx + rx * Math.cos(ang + 1.57) - ry * Math.sin(ang + 1.57);
      const y = cy + rx * Math.sin(ang + 1.57) + ry * Math.cos(ang + 1.57);
      if (Math.sin(a) < 0) px(x, y, (i + t) % 4 === 0 ? 5 : 7);
    }

    // Twin sharp diagonal relativistic polar light beams
    curKind = 2;
    [-1, 1].forEach((dir) => {
      const dx = Math.cos(ang + Math.PI * 0.5) * dir;
      const dy = Math.sin(ang + Math.PI * 0.5) * dir;
      const nx = -dy, ny = dx;
      const len = 29;
      for (let d = 4; d <= len; d++) {
        const w = 1.2 + (d / len) * (bright > 0.4 ? 3.8 : 2.8);
        for (let k = -Math.ceil(w); k <= Math.ceil(w); k++) {
          const pxX = cx + dx * d + nx * k;
          const pxY = cy + dy * d + ny * k;
          const ad = Math.abs(k) / w;
          let c;
          if (ad < 0.32) c = d < 18 ? 8 : 6;
          else if (ad < 0.68) c = d < 22 ? 5 : 4;
          else c = ((d + Math.round(k) + t) & 1) ? 4 : 3;
          px(pxX, pxY, c);
        }
      }
    });

    // Dazzling compact blue-white high-density neutron star core
    curKind = 1;
    ellipse(cx, cy, 8, 8, (x,y,nx,ny,d)=> d < 0.42 ? 8 : d < 0.72 ? 6 : d < 0.9 ? 5 : 3);
    ellipse(cx, cy, 5, 5, 8);
    // Front arc of magnetic accretion ring
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * Math.PI * 2;
      const rx = Math.cos(a) * 18;
      const ry = Math.sin(a) * 5.5;
      const x = cx + rx * Math.cos(ang + 1.57) - ry * Math.sin(ang + 1.57);
      const y = cy + rx * Math.sin(ang + 1.57) + ry * Math.cos(ang + 1.57);
      if (Math.sin(a) >= 0) px(x, y, (i + t) % 3 === 0 ? 6 : 4);
    }

    // Orbiting glittering cosmic dust specks
    curKind = 2;
    for (let i = 0; i < 8; i++) {
      const a = ph + i * Math.PI * 0.25;
      const rad = 16 + (i % 3) * 5;
      const sx = cx + Math.cos(a) * rad;
      const sy = cy + Math.sin(a) * rad * 0.8;
      if ((i + t) % 3 !== 0) px(sx, sy, (i & 1) ? 8 : 5);
    }

    flush(1, 2);
    return canvas;
  };

})();
return pulsar_neutron_star_16bit;
},
function(){
const binary_star_pair_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [24,20,48],
    [54,28,36],
    [48,112,208],
    [92,196,252],
    [184,238,255],
    [186,62,22],
    [244,126,34],
    [255,204,76],
    [255,244,196],
    [218,128,252],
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
    const cx = 37, cy = 37;

    // Two stars orbiting each other in tilted ellipse!
    const bx = cx + Math.cos(ph) * 16;
    const by = cy + Math.sin(ph) * 9;
    const ox = cx - Math.cos(ph) * 16;
    const oy = cy - Math.sin(ph) * 9;
    const bFront = Math.sin(ph) >= 0;

    // Subtle faint orbital path dots
    curKind = 2;
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * Math.PI * 2;
      if (i % 2 === 0) px(cx + Math.cos(a) * 17, cy + Math.sin(a) * 10, 10);
    }

    // Swaying plasma bridge stream connecting blue & orange stars
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const sx = bx + (ox - bx) * u;
      const sy = by + (oy - by) * u + Math.sin(u * Math.PI * 2 - ph * 3) * 3.2;
      const col = u < 0.35 ? 4 : u < 0.65 ? 10 : 7;
      ellipse(sx, sy, 2.0, 2.0, col);
      px(sx, sy, (i + t) % 4 === 0 ? 11 : (u < 0.5 ? 5 : 8));
    }

    const drawBlue = () => {
      curKind = 1;
      const r = bFront ? 12 : 9.5;
      ellipse(bx, by, r, r, (x,y,nx,ny,d)=> {
        if (d > 0.86) return 3;
        if (d > 0.62) return 4;
        if (d > 0.32) return 5;
        return 11;
      });
      spark4(bx - 2, by - 2, 2, 5, 11);
    };
    const drawOrange = () => {
      curKind = 1;
      const r = bFront ? 10 : 12.5;
      ellipse(ox, oy, r, r, (x,y,nx,ny,d)=> {
        if (d > 0.86) return 6;
        if (d > 0.62) return 7;
        if (d > 0.32) return 8;
        return 9;
      });
      spark4(ox - 2, oy - 2, 2, 9, 11);
    };

    if (bFront) { drawOrange(); drawBlue(); }
    else { drawBlue(); drawOrange(); }

    // Tiny plasma spark flecks near bridge
    curKind = 2;
    px(cx + Math.round(Math.cos(ph * 3) * 6), cy - 6, 11);
    px(cx - Math.round(Math.sin(ph * 2) * 8), cy + 6, 8);

    flush(1, 2);
    return canvas;
  };

})();
return binary_star_pair_16bit;
},
function(){
const supernova_shell_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [28,22,48],
    [64,34,26],
    [36,104,174],
    [58,198,248],
    [158,244,255],
    [184,66,24],
    [244,134,38],
    [255,212,86],
    [148,74,218],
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
    const pulse = Math.sin(ph * 2) * 2.0;
    const cx = 37, cy = 37;
    grid.fill(0); kind.fill(0);

    // Lacy expanding supernova gas shell filaments (cyan + warm orange)
    curKind = 1;
    for (let y = 7; y <= 67; y++) {
      for (let x = 7; x <= 67; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        const baseR = 23 + pulse + Math.sin(a * 7 + ph * 0.5) * 2.5 + Math.cos(a * 4 - ph) * 1.8;
        const diff = Math.abs(r - baseR);
        // Outer lacy gas shell
        if (diff < 5.5) {
          const lace = Math.sin(a * 11 + r * 0.55) * Math.cos(a * 6 - r * 0.4 + ph);
          if (lace > -0.22 || diff < 1.9) {
            const warm = Math.sin(a * 3 + 0.5) > 0;
            let c;
            if (diff < 1.7) c = warm ? 8 : 5;
            else if (diff < 3.4) c = warm ? 7 : 4;
            else c = warm ? 6 : (lace > 0.35 ? 9 : 3);
            px(x, y, c);
          }
        }
        // Faint inner lacy tendrils
        const inR = 14 + pulse * 0.6;
        if (Math.abs(r - inR) < 2.2) {
          if (Math.sin(a * 9 - ph * 2) > 0.15) px(x, y, (Math.sin(a * 4) > 0) ? 7 : 4);
        }
      }
    }

    // Central tiny white remnant neutron star
    curKind = 2;
    ellipse(cx, cy, 4.2, 4.2, (x,y,nx,ny,d)=> d < 0.55 ? 10 : 5);
    spark4(cx, cy, Math.sin(ph * 4) > 0 ? 5 : 4, 5, 10);

    // Twinkling stardust motes inside & around shell
    const dust = [
      [25, 28, 0], [49, 27, 8], [26, 46, 16], [48, 46, 24],
      [37, 20, 32], [20, 38, 40], [54, 37, 12], [38, 53, 28]
    ];
    dust.forEach(([dx, dy, off]) => {
      const on = ((t + off) % 16) < 7;
      if (on) px(dx, dy, ((t + off) & 1) ? 10 : 8);
    });

    flush(1, 2);
    return canvas;
  };

})();
return supernova_shell_16bit;
},
function(){
const asteroid_cluster_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [28,20,24],
    [20,62,92],
    [58,44,40],
    [92,70,60],
    [132,102,86],
    [172,138,118],
    [204,174,152],
    [64,218,248],
    [255,216,96],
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

  const rocks = [
    { cx: 30, cy: 32, r: 14, spd: 1, ph: 0.0, ore: 8 },
    { cx: 51, cy: 23, r: 9.5, spd: -2, ph: 1.2, ore: 9 },
    { cx: 48, cy: 48, r: 10.5, spd: 1, ph: 2.4, ore: 8 },
    { cx: 19, cy: 50, r: 7.5, spd: 2, ph: 3.8, ore: 9 },
    { cx: 18, cy: 17, r: 6.5, spd: -1, ph: 5.0, ore: 8 }
  ];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t / N * Math.PI * 2;
    grid.fill(0); kind.fill(0);

    rocks.forEach((rk, ri) => {
      const bob = Math.round(Math.sin(ph + rk.ph) * 1.2);
      const rcx = rk.cx;
      const rcy = rk.cy + bob;
      const rot = ph * rk.spd + rk.ph;
      curKind = 1;
      for (let y = Math.floor(rcy - rk.r - 3); y <= Math.ceil(rcy + rk.r + 3); y++) {
        for (let x = Math.floor(rcx - rk.r - 3); x <= Math.ceil(rcx + rk.r + 3); x++) {
          const dx = x - rcx, dy = y - rcy;
          const a = Math.atan2(dy, dx);
          // Jagged irregular rocky contour rotating smoothly
          const rr = rk.r * (0.86 + 0.14 * Math.sin(a * 3 + rot) + 0.08 * Math.cos(a * 5 - rot * 0.7));
          const d = Math.hypot(dx, dy);
          if (d > rr) continue;
          const lx = dx / rr, ly = dy / rr;
          const light = -lx * 0.55 - ly * 0.65;
          let c = light > 0.45 ? 7 : light > 0.15 ? 6 : light > -0.25 ? 5 : light > -0.6 ? 4 : 3;
          // Scrolling surface craters for clear rock rotation feel
          const crA = Math.sin(a * 2 + rot) * 0.5;
          const crD = Math.hypot(lx - Math.cos(rot) * 0.35, ly - Math.sin(rot) * 0.25);
          if (crD < 0.26 && rk.r > 7) c = crD < 0.18 ? 3 : 4;
          else if (crA > 0.36 && d > rk.r * 0.4 && rk.r > 8) c = Math.max(3, c - 1);
          px(x, y, c);
        }
      }
      // Glittering metallic ore vein specks embedded inside rock
      const ox = rcx + Math.round(Math.cos(rot + 0.8) * (rk.r * 0.48));
      const oy = rcy + Math.round(Math.sin(rot + 0.8) * (rk.r * 0.38));
      const glint = ((t + ri * 9) % 16) < 4;
      px(ox, oy, glint ? 10 : rk.ore);
      px(ox + 1, oy, rk.ore);
      if (glint) {
        curKind = 2;
        spark4(ox, oy, 1, rk.ore, 10);
      }
    });

    flush(1, 2);
    return canvas;
  };

})();
return asteroid_cluster_16bit;
},
function(){
const volcanic_exoplanet_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [28,16,24],
    [64,22,18],
    [36,32,42],
    [58,52,64],
    [88,78,92],
    [124,112,126],
    [158,34,18],
    [226,74,24],
    [255,156,36],
    [255,232,96],
    [255,255,220]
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
    const breathe = Math.sin(ph * 2); // lava glow pulse
    const cx = 37, cy = 37, R = 26;
    grid.fill(0); kind.fill(0);

    curKind = 1;
    for (let y = cy - R - 1; y <= cy + R + 1; y++) {
      for (let x = cx - R - 1; x <= cx + R + 1; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        // Spherical mapping with horizontal scroll rotation!
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + ph;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));

        // Layered ridged trigonometric lava crack network
        const n1 = Math.sin(lon * 3.0 + Math.sin(lat * 4.0) * 1.1);
        const n2 = Math.cos(lat * 5.0 - Math.cos(lon * 2.0) * 1.3);
        const ridge = Math.abs(n1 + n2 * 0.65);

        const light = -nx * 0.48 - ny * 0.52 + nz * 0.55;
        let c;
        if (ridge < 0.14) {
          c = breathe > 0.25 ? 11 : 10;
        } else if (ridge < 0.28) {
          c = breathe > -0.2 ? 9 : 8;
        } else if (ridge < 0.42) {
          c = 7;
        } else {
          // Obsidian crust shading
          c = light > 0.65 ? 6 : light > 0.35 ? 5 : light > -0.1 ? 4 : 3;
          // Rim glow reflection near equator edge
          if (nz < 0.25 && nx < 0 && ridge < 0.7) c = 7;
        }
        // Subtle hot volcanic limb sparks
        if (r > R - 1.5 && light < -0.25) c = 3;
        px(x, y, c);
      }
    }

    // Crisp rim specular flare on top-left atmosphere edge
    curKind = 2;
    px(18, 22, 9); px(19, 21, 9); px(20, 20, 8);
    // Tiny ember spark drifting off planet edge
    const ey = 26 - ((t * 1.2) % 12);
    px(65, ey, breathe > 0 ? 10 : 8);

    flush(1, 2);
    return canvas;
  };

})();
return volcanic_exoplanet_16bit;
},
function(){
const ice_exoplanet_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,36,72],
    [44,104,168],
    [28,58,124],
    [54,116,192],
    [104,186,238],
    [172,228,252],
    [228,246,255],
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
    const cx = 37, cy = 39, R = 24;
    grid.fill(0); kind.fill(0);

    // Subtle pale-blue outer atmospheric rim aura
    curKind = 2;
    ring(cx, cy, R + 1.5, R + 1.5, 1.5, (x,y)=> ((x+y)&1) ? 5 : 6);

    // Main frozen spherical ice planet
    curKind = 1;
    for (let y = cy - R - 1; y <= cy + R + 1; y++) {
      for (let x = cx - R - 1; x <= cx + R + 1; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lon = Math.atan2(nx, nz) + ph;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));

        // Glacial crack fissure lines + icy crater facets & swirling frost bands
        const crack1 = Math.abs(Math.sin(lon * 3.0 + Math.cos(lat * 4.2) * 0.9));
        const crack2 = Math.abs(Math.sin(lat * 5.0 - lon * 2.2 + 0.6));
        const band = Math.sin(lat * 6.0 + lon * 1.2) > 0.55;
        const light = -nx * 0.55 - ny * 0.5 + nz * 0.45;
        let c;
        if (crack1 < 0.16 || (crack2 < 0.12 && ny > -0.5)) c = 3;
        else if (crack1 < 0.28) c = 4;
        else if (Math.abs(ny) > 0.72) c = light > 0.05 ? 8 : 7;
        else if (light > 0.62) c = 8;
        else if (light > 0.32) c = band ? 8 : 7;
        else if (light > 0.02) c = ((x + y) & 1) && band ? 7 : 6;
        else if (light > -0.32) c = band ? 6 : 5;
        else c = 4;
        // Crisp rim shadow crescent bottom-right
        if (r > R - 2.2 && nx > 0.2 && ny > 0.1) c = 3;
        px(x, y, c);
      }
    }

    // Crisp cryovolcanic ice-plume erupting from top surface (shifted so visible at f=0!)
    const u = ((t + 10) % 36) / 36;
    if (u < 0.88) {
      curKind = 2;
      const baseX = 33, baseY = 16;
      const plumeH = Math.sin(Math.min(1, u / 0.72) * Math.PI) * 11;
      for (let h = 1; h <= Math.round(plumeH); h++) {
        const spread = Math.round(h * 0.42);
        const py = baseY - h;
        px(baseX, py, h < plumeH * 0.6 ? 8 : 7);
        if (spread >= 1) {
          px(baseX - spread, py, h < plumeH * 0.5 ? 7 : 6);
          px(baseX + spread, py, h < plumeH * 0.5 ? 7 : 6);
        }
      }
      if (u > 0.25 && u < 0.82) {
        spark4(baseX - 3, baseY - Math.round(plumeH) - 1, 1, 6, 8);
        px(baseX + 3, baseY - Math.round(plumeH), 7);
      }
    }

    flush(1, 2);
    return canvas;
  };

})();
return ice_exoplanet_16bit;
},
function(){
const crystal_alien_flora_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [26,18,44],
    [22,52,96],
    [54,28,96],
    [92,48,154],
    [146,88,212],
    [36,124,188],
    [68,212,252],
    [172,248,255],
    [164,44,124],
    [238,88,184],
    [255,178,228],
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
    const open = Math.sin(ph * 2) * 2.2; // petals subtly breathe open/closed
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Curved deep-purple alien plant stem (no ground slab!)
    for (let y = 34; y <= 63; y++) {
      const u = (y - 34) / 29;
      const sx = 37 + Math.sin(u * Math.PI * 0.9) * 3.5;
      const w = 2.6 - (1 - u) * 0.6;
      ellipse(sx, y, w, 1.8, (x) => x < sx - 0.5 ? 5 : x > sx + 0.8 ? 3 : 4);
    }
    // Lower rounded base bulb node (no soil)
    ellipse(38, 62, 5.5, 3, (x,y)=> y<61 ? 5 : 3);
    // Two dark-purple curled alien leaves flanking stem
    poly([[36,52],[19,46],[22,42],[37,48]], (x,y)=> y<46 ? 5 : 3);
    poly([[39,50],[55,44],[52,40],[38,46]], (x,y)=> y<44 ? 4 : 3);
    line(22, 44, 34, 49, 7, 0);
    line(52, 42, 40, 47, 10, 0);

    // Calyx cup holding crystal petals
    ellipse(37, 36, 7.5, 4, (x,y)=> y<35 ? 5 : 3);

    // Faceted translucent cyan & pink crystal flower petals radiating!
    const drawPetal = (ang, len, wid, isPink) => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const tipX = 37 + dx * len, tipY = 33 + dy * len;
      const mX = 37 + dx * (len * 0.58), mY = 33 + dy * (len * 0.58);
      const pts = [
        [37 + nx * 2, 33 + ny * 2],
        [mX + nx * wid, mY + ny * wid],
        [tipX, tipY],
        [mX - nx * wid, mY - ny * wid],
        [37 - nx * 2, 33 - ny * 2]
      ];
      curKind = 2;
      poly(pts, (x, y) => {
        const side = (x - 37) * nx + (y - 33) * ny;
        if (((x + y) & 1) === 0) return side < 0 ? (isPink ? 11 : 8) : (isPink ? 10 : 7);
        return side < 0 ? (isPink ? 10 : 7) : (isPink ? 9 : 6);
      });
      // Crisp bright crystal facet ridge highlight
      line(37, 33, tipX, tipY, isPink ? 11 : 8, 0);
      line(pts[1][0], pts[1][1], tipX, tipY, 12, 0);
      px(tipX, tipY, 12);
    };

    // Back side petals
    drawPetal(-Math.PI * 0.5 - 0.85 - open * 0.08, 20, 5.2, true);
    drawPetal(-Math.PI * 0.5 + 0.85 + open * 0.08, 20, 5.2, true);
    // Mid diagonal petals
    drawPetal(-Math.PI * 0.5 - 0.42 - open * 0.04, 23, 5.6, false);
    drawPetal(-Math.PI * 0.5 + 0.42 + open * 0.04, 23, 5.6, false);
    // Tall central glowing pink-white crystal spire petal
    drawPetal(-Math.PI * 0.5, 25, 5.0, true);

    // Center luminous pistil core
    ellipse(37, 32, 3.8, 3.2, 12);
    px(36, 31, 8); px(38, 31, 11);

    // Floating tiny luminous spore motes drifting gently upward
    const spores = [
      [18, 0, 8], [26, 12, 11], [47, 24, 8], [55, 36, 11], [32, 18, 12], [43, 6, 8]
    ];
    spores.forEach(([sx, off, col]) => {
      const u = ((t + off) % 36) / 36;
      const py = Math.round(38 - u * 29);
      const pxX = sx + Math.round(Math.sin(u * Math.PI * 2 + off) * 2);
      px(pxX, py, col);
    });

    flush(1, 2);
    return canvas;
  };

})();
return crystal_alien_flora_16bit;
}
]);
