window.pixelBatch("3451-16bit",[
function(){
const holo_billboard_pole_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [24,18,40],
    [22,42,82],
    [44,48,68],
    [68,76,104],
    [112,124,158],
    [172,188,218],
    [26,88,128],
    [44,178,224],
    [112,232,255],
    [224,250,255],
    [124,30,96],
    [230,62,158],
    [255,146,214],
    [255,224,244],
    [36,24,58],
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

  const verts = [
    [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
    [-1,-1, 1],[1,-1, 1],[1,1, 1],[-1,1, 1]
  ];
  const faces = [
    [0,1,2,3,8,9], [4,5,6,7,12,13],
    [0,1,5,4,9,10], [2,3,7,6,11,12],
    [0,3,7,4,13,14], [1,2,6,5,7,8]
  ];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ang = t / N * Math.PI * 2;
    const bob = Math.round(Math.sin(ang * 2) * 1);
    grid.fill(0); kind.fill(0);

    // Pedestal base & dark metal pillar
    curKind = 1;
    poly([[23,66],[51,66],[48,60],[26,60]], 4);
    rect(23,65,28,3,3);
    rect(26,60,22,2,5);
    rect(28,60,8,1,6);
    rect(29,56,16,4,3);
    rect(30,56,14,1,5);
    // Bolts on pedestal
    px(26,62,6); px(47,62,6); px(26,66,5); px(47,66,5);
    // Vertical ribbed pillar
    for (let y = 41; y <= 57; y++) {
      const band = (y % 5 === 0);
      rect(32,y,10,1,(x)=> {
        if (x <= 33) return band ? 6 : 5;
        if (x <= 36) return band ? 5 : 4;
        if (x <= 39) return 3;
        return 3;
      });
    }
    // Side conduit cable + glowing pink indicator
    line(30,56,30,45,3,0);
    line(43,56,43,45,3,0);
    const ledOn = (t % 24) < 12;
    rect(36,47,2,4, ledOn ? 12 : 11);
    if (ledOn) px(36,47,14);
    // Top emitter dish
    poly([[22,38],[52,38],[46,43],[28,43]], 4);
    rect(22,37,30,2,5);
    rect(24,37,16,1,6);
    rect(26,41,22,2,3);
    // Glowing projector lens slot
    curKind = 2;
    rect(26,35,22,2,9);
    rect(30,35,14,1,10);
    // Projection fan rays
    for (let y = 30; y <= 34; y++) {
      const half = 11 + (34 - y) * 3;
      for (let x = 37 - half; x <= 37 + half; x++) {
        if ((x + y + t) % 4 === 0) dith(x, y, y < 32 ? 8 : 9, t);
      }
    }

    // Main translucent hologram frame (y=7..31, x=12..61)
    const fy0 = 7 + bob, fy1 = 31 + bob;
    const fx0 = 12, fx1 = 61;
    // Translucent tinted glass fill using dither + crisp contrast center
    for (let y = fy0 + 2; y <= fy1 - 2; y++) {
      for (let x = fx0 + 2; x <= fx1 - 2; x++) {
        const checker = ((x + y) & 1) === 0;
        const pinkSide = x > 38 + Math.round((y - 19) * 0.4);
        if (checker) px(x, y, pinkSide ? 11 : 7);
        else if (x > 16 && x < 57 && y > fy0 + 4 && y < fy1 - 4) px(x, y, 15);
      }
    }
    // Outer pink/cyan split neon frame border
    for (let x = fx0; x <= fx1; x++) {
      const topC = x < 37 ? 9 : 13;
      const botC = x < 37 ? 12 : 8;
      px(x, fy0, topC); px(x, fy0 + 1, x < 37 ? 8 : 12);
      px(x, fy1, botC); px(x, fy1 - 1, x < 37 ? 11 : 7);
    }
    for (let y = fy0; y <= fy1; y++) {
      px(fx0, y, 9); px(fx0 + 1, y, 8);
      px(fx1, y, 13); px(fx1 - 1, y, 12);
    }
    // Crisp corner brackets
    rect(fx0 - 1, fy0 - 1, 6, 2, 10); rect(fx0 - 1, fy0 - 1, 2, 6, 10);
    rect(fx1 - 4, fy0 - 1, 6, 2, 14); rect(fx1, fy0 - 1, 2, 6, 14);
    rect(fx0 - 1, fy1, 6, 2, 14); rect(fx0 - 1, fy1 - 4, 2, 6, 14);
    rect(fx1 - 4, fy1, 6, 2, 10); rect(fx1, fy1 - 4, 2, 6, 10);

    // Side mini holo bars (decorative, non-text)
    rect(fx0 + 4, fy0 + 5, 6, 2, 9);
    rect(fx0 + 4, fy0 + 9, 4, 2, 8);
    rect(fx0 + 4, fy0 + 13, 7, 2, 13);
    rect(fx1 - 10, fy0 + 5, 6, 2, 13);
    rect(fx1 - 8, fy0 + 9, 4, 2, 12);
    rect(fx1 - 11, fy0 + 13, 7, 2, 9);

    // Rotating 3D geometric cube inside frame
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const cb = Math.cos(0.45), sb = Math.sin(0.45);
    const proj = verts.map(([x, y, z]) => {
      const x1 = x * ca + z * sa;
      const z1 = -x * sa + z * ca;
      const y2 = y * cb - z1 * sb;
      const z2 = y * sb + z1 * cb;
      const sc = 7.4 / (1 + z2 * 0.14);
      return [37 + x1 * sc, 19 + bob + y2 * sc, z2];
    });
    const order = faces.map((f, idx) => ({
      f, idx, z: (proj[f[0]][2] + proj[f[1]][2] + proj[f[2]][2] + proj[f[3]][2]) / 4
    })).sort((a, b) => b.z - a.z);
    for (const o of order.slice(2)) {
      const f = o.f;
      const pts = [[proj[f[0]][0], proj[f[0]][1]], [proj[f[1]][0], proj[f[1]][1]],
                   [proj[f[2]][0], proj[f[2]][1]], [proj[f[3]][0], proj[f[3]][1]]];
      poly(pts, (x, y) => ((x + y) & 1) ? f[4] : f[5]);
      for (let e = 0; e < 4; e++) {
        const a = pts[e], b = pts[(e + 1) & 3];
        line(a[0], a[1], b[0], b[1], o.idx % 2 === 0 ? 10 : 14, 0);
      }
    }

    // Bottom-to-top horizontal scanline sweep
    const scanY = fy1 - 2 - (t % 22);
    if (scanY > fy0 + 1 && scanY < fy1 - 1) {
      for (let x = fx0 + 2; x <= fx1 - 2; x++) {
        if ((x % 3) !== 0) px(x, scanY, 10);
        else px(x, scanY, 16);
        if (scanY + 1 < fy1 - 1 && (x & 1)) px(x, scanY + 1, 9);
      }
    }

    flush(1, 2);
    return canvas;
  };

})();
return holo_billboard_pole_16bit;
},
function(){
const cyber_neon_lamp_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,16,36],
    [18,54,88],
    [28,28,44],
    [46,48,70],
    [78,84,116],
    [124,136,172],
    [22,102,148],
    [42,196,238],
    [128,242,255],
    [234,255,255],
    [124,22,82],
    [234,54,148],
    [255,148,208],
    [255,226,244],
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

    // Base collar (no road)
    curKind = 1;
    poly([[12,64],[30,64],[27,59],[15,59]], 4);
    rect(12,63,18,3,3);
    rect(15,59,12,1,6);
    rect(16,54,10,5,3);
    rect(17,54,3,5,4);

    // Main angled obsidian pillar rising up & bending diagonally right
    poly([[16,54],[24,54],[24,33],[16,33]], (x,y)=> x<=17 ? 5 : x<=20 ? 4 : 3);
    // Knee elbow joint
    poly([[15,34],[25,34],[31,20],[22,18]], (x,y)=> x<20 ? 5 : x<24 ? 4 : 3);
    rect(16,32,9,3,5);
    rect(16,34,9,1,3);
    px(17,33,6);
    // Upper diagonal segment
    poly([[22,20],[30,22],[40,12],[34,8]], (x,y)=> y<14 ? 5 : 4);
    // Sleek cantilevered head arm
    poly([[33,8],[58,8],[60,13],[34,15]], (x,y)=> y<=9 ? 6 : y<=11 ? 4 : 3);
    rect(34,10,24,1,5);
    // Decorative steel bolt ribs
    rect(17,46,7,1,3);
    rect(17,40,7,1,3);
    px(26,22,6); px(35,10,6);

    // Thin pulsing magenta side neon strip running bottom-to-top
    curKind = 2;
    const pulsePos = (t / N) * 44;
    function pinkVal(s) {
      let d = Math.abs(s - pulsePos);
      if (d > 22) d = 44 - d;
      return d < 4 ? 14 : d < 8 ? 13 : d < 14 ? 12 : 11;
    }
    for (let y = 52; y >= 34; y--) {
      px(20, y, pinkVal(52 - y));
    }
    line(20, 34, 27, 19, (x, y) => pinkVal(18 + (34 - y)));
    line(27, 19, 36, 11, (x, y) => pinkVal(33 + (19 - y)));

    // Cyan LED bar under luminaire head
    const breath = 0.5 + 0.5 * Math.sin(t / N * Math.PI * 2 * 2);
    rect(36, 14, 22, 3, (x, y) => {
      if (y === 14) return 7;
      if (y === 15) return breath > 0.4 ? 10 : 9;
      return 9;
    });
    rect(38, 15, 18, 1, 15);

    // Crisp translucent downward light beams (dithered, no road)
    for (let y = 18; y <= 38; y++) {
      const k = (y - 18) / 20;
      const lx = Math.round(37 - k * 9);
      const rx = Math.round(57 + k * 5);
      for (let x = lx; x <= rx; x++) {
        if (y < 23) {
          dith(x, y, (x > 40 && x < 54) ? 10 : 9, t & 1);
        } else if (y < 30) {
          if (((x + y) & 1) === 0 && ((x + (y >> 1)) % 3 !== 0)) px(x, y, 8);
        } else if (((x + y) % 4 === 0) && ((x - y + t) % 2 === 0)) {
          px(x, y, 7);
        }
      }
    }
    // Floating light sparkles near LED bar
    const sy1 = 20 + ((t * 2) % 14);
    const sy2 = 22 + ((t * 2 + 7) % 14);
    px(42, sy1, 10);
    px(52, sy2, 9);
    spark4(47, 15, 1, 10, 15);

    flush(1, 2);
    return canvas;
  };

})();
return cyber_neon_lamp_16bit;
},
function(){
const hover_parking_dock_16bit = (() => {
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
    [16,44,86],
    [44,48,66],
    [76,84,108],
    [118,128,154],
    [164,174,198],
    [208,218,236],
    [24,84,148],
    [42,162,240],
    [118,224,255],
    [228,252,255],
    [22,102,54],
    [48,208,96],
    [172,255,190],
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

    // Dock base underside skirt (3/4 oblique ramp plate)
    poly([[8,51],[66,51],[64,58],[10,58]], (x,y)=> y>=56 ? 3 : 4);
    // Vent slots on front bumper skirt
    for (let x = 18; x <= 54; x += 6) rect(x, 53, 4, 2, 3);
    px(16, 53, 9); px(58, 53, 9);

    // Main slanted gray landing ramp plate
    poly([[18,25],[56,25],[66,51],[8,51]], (x, y) => {
      if (y <= 26 || x <= 18 && y < 30) return 7;
      const d = Math.abs(x - 37);
      if (y === 50 || y === 51) return 4;
      if (d < 12 && y > 30 && y < 46) return ((x + y) & 3) === 0 ? 4 : 5;
      return (x < 37) ? 6 : 5;
    });
    // Recessed chevron bay markings on pad
    for (let r = 0; r < 3; r++) {
      const cy = 31 + r * 6;
      const active = Math.floor((t / 4) % 3) === (2 - r);
      const col = active ? 10 : 8;
      line(30 - r, cy + 2, 37, cy, col, 0);
      line(37, cy, 44 + r, cy + 2, col, 0);
    }
    // Panel seam lines
    line(22,25,14,51,4,0);
    line(52,25,60,51,4,0);

    // Left & Right raised blue-glowing guide pillars
    const drawGuide = (isLeft) => {
      const xB = isLeft ? 8 : 66;
      const xT = isLeft ? 18 : 56;
      const s = isLeft ? 1 : -1;
      curKind = 1;
      poly([[xB,49],[xB+s*6,49],[xT+s*5,24],[xT,24]], (x,y)=> isLeft ? (x<xB+3?6:4) : (x>xB-3?3:5));
      // Raised pillar caps front/back
      rect(isLeft?8:60, 42, 6, 9, isLeft?5:4);
      rect(isLeft?8:60, 42, 6, 2, 7);
      rect(isLeft?16:52, 20, 6, 8, isLeft?5:4);
      rect(isLeft?16:52, 20, 6, 2, 7);
      // Flowing blue guide lights heading toward back
      curKind = 2;
      for (let k = 0; k < 6; k++) {
        const u = ((k / 6) + (t / N) * 2) % 1;
        const gx = Math.round(xB + s * 3 + (xT - xB) * u);
        const gy = Math.round(47 - 22 * u);
        const c = u > 0.72 ? 11 : u > 0.35 ? 10 : 9;
        rect(gx - 1, gy - 1, 3, 2, c);
        if (u > 0.72) px(gx, gy - 1, 15);
      }
    };
    drawGuide(true);
    drawGuide(false);

    // Small articulated charging arm on back-right
    curKind = 1;
    // Arm base socket
    rect(50, 17, 7, 10, 4);
    rect(50, 17, 7, 2, 7);
    rect(51, 19, 2, 7, 6);
    // Lower arm strut angling up
    line(54, 18, 56, 12, 5, 1);
    line(53, 18, 55, 12, 7, 0);
    // Upper arm bending left over dock
    line(56, 12, 43, 14, 5, 1);
    line(56, 11, 43, 13, 7, 0);
    // Joint cap
    ellipse(56, 12, 2, 2, 6);
    px(56, 11, 7);
    // Charging head pod
    rrect(37, 12, 8, 6, 1, 4);
    rect(38, 12, 6, 2, 7);
    // Regular blinking green lamp at arm tip
    const gOn = (t % 24) < 12;
    curKind = 2;
    ellipse(38, 15, 2, 2, gOn ? 13 : 12);
    if (gOn) {
      px(37, 14, 14); px(38, 14, 15);
      spark4(38, 15, 2, 13, 14);
    }

    flush(1, 2);
    return canvas;
  };

})();
return hover_parking_dock_16bit;
},
function(){
const cyber_vend_kiosk_16bit = (() => {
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
    [18,46,84],
    [28,32,48],
    [48,54,76],
    [104,116,144],
    [162,174,200],
    [218,228,244],
    [20,56,112],
    [36,118,198],
    [92,202,250],
    [224,248,255],
    [228,58,148],
    [255,156,216],
    [78,228,142],
    [255,186,62],
    [255,96,104],
    [118,22,74]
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

    // Rounded streamlined side fins & feet
    rect(21, 63, 7, 4, 3); rect(46, 63, 7, 4, 3);
    rrect(16, 12, 42, 52, 6, (x,y)=> x < 24 ? 7 : x < 30 ? 6 : x > 49 ? 4 : 5);
    // Top aerodynamic dark crown cap
    rrect(19, 7, 36, 9, 4, (x,y)=> y < 10 ? 4 : 3);
    rect(22, 8, 22, 1, 6);
    curKind = 2;
    rect(26, 11, 22, 2, 10);
    rect(30, 11, 14, 1, 11);

    // Main black inner frame bezel
    curKind = 1;
    rrect(21, 15, 32, 45, 3, (x,y)=> x < 23 ? 4 : 3);
    // Side vertical silver armor ribs
    rect(16, 20, 4, 36, 6); rect(17, 20, 2, 36, 7);
    rect(54, 20, 4, 36, 4); rect(55, 20, 1, 36, 5);

    // Glowing blue front touch screen glass (y=17..44, x=23..50)
    rect(23, 17, 28, 27, (x, y) => {
      if (y === 17 || x === 23) return 10;
      return y < 26 ? 9 : 8;
    });
    // 3 shelves of bright glowing beverage bottles
    const shelves = [24, 32, 40];
    const bottleCols = [
      [12, 14, 10, 15],
      [15, 16, 12, 14],
      [10, 15, 16, 12]
    ];
    for (let r = 0; r < 3; r++) {
      const sy = shelves[r];
      rect(24, sy, 26, 1, 10);
      for (let b = 0; b < 4; b++) {
        const bx = 26 + b * 6;
        const bc = bottleCols[r][b];
        rect(bx, sy - 5, 4, 5, bc);
        rect(bx + 1, sy - 6, 2, 1, 7);
        px(bx + 1, sy - 4, 11); // specular bottle glint
        px(bx + 3, sy - 2, 8);
      }
    }
    // Small glowing touch selector panel strip on right inside glass
    rect(24, 42, 26, 2, 8);
    for (let i = 0; i < 4; i++) rect(26 + i * 6, 42, 3, 1, 10);

    // Crisp white scan light sweeping smoothly up & down across glass
    const ping = Math.abs(((t / N) * 2) - 1); // 1->0->1
    const scanY = Math.round(18 + ping * 24);
    for (let x = 23; x <= 50; x++) {
      px(x, scanY, 11);
      if (scanY > 18 && (x & 1)) px(x, scanY - 1, 10);
      if (scanY < 43 && (x % 3 === 0)) px(x, scanY + 1, 10);
    }

    // Bottom dispensing slot cavity
    rrect(24, 48, 26, 9, 2, 3);
    rect(25, 49, 24, 2, 4);
    rect(26, 51, 22, 4, 3);
    // Softly pulsing magenta LED inside/above dispensing flap
    const pWave = 0.5 + 0.5 * Math.sin(t / N * Math.PI * 2 * 2);
    curKind = 2;
    const ledC = pWave > 0.65 ? 13 : pWave > 0.28 ? 12 : 17;
    rect(27, 46, 20, 2, ledC);
    if (pWave > 0.65) {
      rect(31, 46, 12, 1, 11);
      for (let x = 27; x <= 46; x += 2) px(x, 51, 12);
    }
    // Small coin/card tap icon dot on right bezel
    px(51, 48, 10); px(51, 50, 14);

    flush(1, 2);
    return canvas;
  };

})();
return cyber_vend_kiosk_16bit;
},
function(){
const plasma_barrier_gate_16bit = (() => {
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
    [18,52,96],
    [36,40,56],
    [68,74,98],
    [118,128,158],
    [178,190,218],
    [24,104,162],
    [44,196,248],
    [136,244,255],
    [234,255,255],
    [136,24,38],
    [236,52,58],
    [255,154,148],
    [255,232,126],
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

    // Draw Left & Right dark-gray metal bollards (no floor)
    const drawPole = (px0, isLeft) => {
      curKind = 1;
      // Stepped base collar
      rect(px0 - 2, 53, 14, 5, (x,y)=> y>=56 ? 3 : x<px0+4 ? 5 : 4);
      rect(px0 - 1, 52, 12, 2, 6);
      // Main cylindrical armored body
      rect(px0, 20, 10, 32, (x,y)=> {
        if (y % 8 === 0) return 3;
        return x < px0 + 2 ? 6 : x < px0 + 5 ? 5 : x < px0 + 8 ? 4 : 3;
      });
      // Outer safety bevel stripe
      rect(px0 + (isLeft ? 1 : 7), 24, 2, 24, 3);
      // Three emitter nozzles facing inward
      const nx = isLeft ? px0 + 9 : px0 - 3;
      [25, 35, 45].forEach((ey) => {
        rect(nx, ey - 2, 4, 5, 4);
        rect(nx, ey - 2, 4, 1, 6);
        px(isLeft ? nx + 3 : nx, ey, 9);
      });
      // Top lamp housing collar
      rect(px0 - 1, 18, 12, 3, 5);
      rect(px0, 17, 10, 1, 6);
      // Blinking red top warning dome
      const redOn = isLeft ? ((t % 24) < 12) : ((t % 24) >= 12);
      const rc = redOn ? 12 : 11;
      ellipse(px0 + 5, 14, 3.6, 3.6, (x, y) => {
        if (redOn && x <= px0 + 4 && y <= 13) return 13;
        return rc;
      });
      if (redOn) {
        curKind = 2;
        px(px0 + 4, 12, 15);
        spark4(px0 + 5, 13, 2, 12, 13);
      }
    };
    drawPole(9, true);
    drawPole(53, false);

    // Three horizontal flickering plasma energy beams
    curKind = 2;
    [25, 35, 45].forEach((ey, bi) => {
      for (let x = 21; x <= 50; x++) {
        const wave = Math.sin(x * 0.45 + t * 0.9 + bi * 2.1);
        const jit = Math.abs(wave) > 0.78 ? (wave > 0 ? 1 : -1) : 0;
        const flick = ((t + bi * 3 + x) % 5) === 0;
        px(x, ey - 1 + jit, flick ? 9 : 7);
        px(x, ey + jit, flick ? 15 : 10);
        px(x, ey + 1 + jit, 8);
      }
      // Travelling bright energy pulses left<->right
      const dir = bi === 1 ? -1 : 1;
      const p1 = 21 + (((t * 3 * dir + bi * 11) % 30) + 30) % 30;
      const p2 = 21 + (((t * 3 * dir + bi * 11 + 15) % 30) + 30) % 30;
      spark4(p1, ey, 1, 10, 15);
      px(p2, ey, 15); px(p2, ey - 2, 9); px(p2, ey + 2, 9);
      // Tiny detached electric particle sparks around beams
      const sx = 23 + (((t * 5 + bi * 17) % 26) + 26) % 26;
      const sy = ey + (((t + bi) & 1) ? -3 : 3);
      px(sx, sy, (t & 1) ? 14 : 9);
      // Nozzle glow arcs
      px(21, ey - 2, 9); px(21, ey + 2, 9);
      px(50, ey - 2, 9); px(50, ey + 2, 9);
    });

    flush(1, 2);
    return canvas;
  };

})();
return plasma_barrier_gate_16bit;
},
function(){
const drone_landing_pad_16bit = (() => {
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],
    [22,20,38],
    [18,56,98],
    [42,46,62],
    [68,76,98],
    [104,114,138],
    [148,158,184],
    [22,74,126],
    [36,158,228],
    [114,228,255],
    [228,252,255],
    [255,176,62],
    [255,228,118],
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

    const cx = 36, cy = 35;
    // Lower metallic cylindrical skirt rim
    ellipse(cx, cy + 7, 29, 18, (x, y) => {
      if (y > cy + 16) return 3;
      return x < cx - 8 ? 5 : x > cx + 10 ? 3 : 4;
    });
    // Vertical bevel vents around front skirt
    for (let a = 0.25; a <= Math.PI - 0.25; a += 0.36) {
      const vx = cx + Math.cos(a) * 26;
      const vy = cy + Math.sin(a) * 16 + 7;
      rect(vx - 1, vy - 1, 2, 3, 3);
    }

    // Top circular landing deck
    ellipse(cx, cy, 29, 18, (x, y, nx, ny, d) => {
      if (d > 0.93) return (ny < 0 ? 6 : 4);
      if (d > 0.87) return 3;
      return ((x + y) & 7) === 0 ? 5 : 4;
    });

    // Subtle cross docking guide ticks on pad
    line(cx - 21, cy, cx + 21, cy, 5, 0);
    line(cx, cy - 13, cx, cy + 13, 5, 0);

    // Concentric glowing cyan target rings converging OUTER -> INNER
    const phase = (t / N) * 3;
    const rings = [0.76, 0.54, 0.32];
    rings.forEach((rk, ri) => {
      const wave = 1 - ((phase + ri / 3) % 1); // cycles high->low from outer to inner
      const dist = Math.abs((phase % 1) - (ri / 3));
      const hit = dist < 0.22 || dist > 0.78;
      const rc = hit ? 10 : wave > 0.5 ? 9 : 8;
      ring(cx, cy, 27 * rk, 17 * rk, hit ? 2.1 : 1.4, rc);
    });
    // Animated inward ripple ring
    const rip = 0.82 - ((t % 16) / 16) * 0.68;
    ring(cx, cy, 27 * rip, 17 * rip, 1.3, rip < 0.3 ? 13 : 9);

    // Central glowing charging core circle
    const corePulse = (t % 16) >= 12;
    ellipse(cx, cy, 4.2, 2.8, corePulse ? 13 : 9);
    ellipse(cx, cy, 2.2, 1.4, 10);

    // Four diagonal corner guide beacon pads blinking in clockwise order
    const beacons = [
      [cx - 20, cy - 11],
      [cx + 20, cy - 11],
      [cx + 22, cy + 12],
      [cx - 22, cy + 12]
    ];
    const activeB = Math.floor((t / 6) % 4);
    beacons.forEach(([bx, by], i) => {
      curKind = 1;
      ellipse(bx, by + 1, 4.2, 3, 3);
      ellipse(bx, by, 3.8, 2.5, 5);
      const on = i === activeB;
      const near = ((i + 1) % 4) === activeB;
      curKind = 2;
      ellipse(bx, by - 1, 2.1, 1.6, on ? 12 : near ? 9 : 7);
      if (on) {
        px(bx, by - 1, 13);
        spark4(bx, by - 2, 2, 9, 13);
      }
    });

    flush(1, 2);
    return canvas;
  };

})();
return drone_landing_pad_16bit;
},
function(){
const holo_wayfinder_pillar_16bit = (() => {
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
    [18,56,96],
    [30,34,52],
    [54,60,86],
    [112,122,150],
    [172,184,212],
    [224,234,248],
    [24,88,152],
    [44,174,244],
    [124,232,255],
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
    grid.fill(0); kind.fill(0);
    curKind = 1;

    // Stepped base plinth
    poly([[21,65],[53,65],[49,60],[25,60]], 5);
    rect(21,64,32,3,3);
    rect(25,60,24,1,7);

    // Tall slender silver & black rectangular pillar (3/4 view)
    // Front black glass face
    poly([[25,60],[39,60],[39,30],[25,30]], (x,y)=> x<27 ? 4 : 3);
    // Right silver side face
    poly([[39,60],[47,57],[47,27],[39,30]], (x,y)=> y<32 ? 7 : x<43 ? 6 : 5);
    // Top beveled emitter aperture
    poly([[25,30],[39,30],[47,27],[33,27]], 6);
    poly([[28,29],[38,29],[43,27],[33,27]], 3);
    // Flowing side LED strips on pillar (moving upward)
    curKind = 2;
    for (let y = 57; y >= 33; y--) {
      const s = 57 - y;
      const d = Math.abs(s - ((t * 1.5) % 24));
      const c = d < 2.5 ? 11 : d < 5.5 ? 10 : d < 9 ? 9 : 8;
      px(27, y, c);
      px(37, y, c);
      if (y % 4 === 0) px(43, y - 1, d < 6 ? 10 : 8);
    }
    // Front mini icon bar hints (non-text)
    rect(30, 36, 5, 2, 8);
    rect(30, 41, 5, 1, 9);
    rect(30, 45, 5, 1, 8);
    rect(30, 49, 4, 2, 9);

    // Projection cone rays from emitter top
    rect(30, 27, 11, 2, 10);
    for (let y = 20; y <= 26; y++) {
      const spread = (26 - y) * 2 + 5;
      for (let x = 36 - spread; x <= 36 + spread; x++) {
        if ((x + y + t) % 3 === 0) dith(x, y, y > 23 ? 10 : 8, t);
      }
    }

    // Floating holographic map ring plane & compass ticks
    const bob = Math.round(Math.sin(t / N * Math.PI * 2 * 2) * 2);
    const hy = 21 + bob;
    ring(36, hy + 2, 16, 4.5, 1.4, (x, y) => ((x + t) % 5 === 0) ? 11 : 9);
    ring(36, hy + 2, 10, 2.8, 1.0, 10);

    // Floating translucent cyan directional arrow hovering above
    const ay = 13 + bob;
    const bright = Math.sin(t / N * Math.PI * 2 * 4) > 0.35;
    const arrowPts = [
      [25, ay], [37, ay], [37, ay - 5],
      [49, ay + 2],
      [37, ay + 9], [37, ay + 4], [25, ay + 4]
    ];
    poly(arrowPts, (x, y) => {
      if (((x + y) & 1) === 0) return bright ? 10 : 9;
      return bright ? 9 : 8;
    });
    // Crisp bright edge around arrow
    for (let i = 0; i < arrowPts.length; i++) {
      const a = arrowPts[i], b = arrowPts[(i + 1) % arrowPts.length];
      line(a[0], a[1], b[0], b[1], bright ? 12 : 10, 0);
    }
    // Floating holo dust specks
    px(22, ay - 1 + ((t) % 3), 10);
    px(51, ay + 3 - ((t) % 3), 11);

    flush(1, 2);
    return canvas;
  };

})();
return holo_wayfinder_pillar_16bit;
},
function(){
const pneumatic_tube_post_16bit = (() => {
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
    [28,58,86],
    [54,60,84],
    [104,116,144],
    [162,174,202],
    [218,228,244],
    [114,178,218],
    [184,232,250],
    [234,250,255],
    [136,24,42],
    [228,44,58],
    [255,134,132],
    [44,206,244],
    [255,226,112],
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

    // Back vertical tube frame strut
    rect(23, 12, 3, 51, 3);
    rect(48, 12, 3, 51, 3);

    // Clear cylindrical vertical glass tube (y=13..60, x=28..45)
    rect(28, 13, 18, 48, (x, y) => {
      if (x === 28 || x === 45) return 5;
      if (x <= 30) return ((x + y) & 1) ? 8 : 7;
      if (x >= 43) return 7;
      if (x === 32 || x === 33) return 8;
      return ((x + y) & 3) === 0 ? 7 : 4;
    });

    // Red transport capsule racing upward inside tube!
    // Shifted start so f=0 clearly showcases the bright red capsule mid-tube
    const ct = (t + 14) % 48;
    let capY = 999;
    if (ct < 34) {
      const k = ct / 33;
      capY = Math.round(60 - k * 53);
    }
    if (capY < 66 && capY > 2) {
      // Crisp motion speed streaks underneath capsule
      for (let sy = capY + 14; sy <= Math.min(59, capY + 25); sy++) {
        if ((sy & 1) === 0) {
          px(32, sy, 12); px(41, sy, 13);
        }
        px(36, sy, sy < capY + 19 ? 12 : 8);
        px(37, sy, sy < capY + 19 ? 12 : 8);
      }
      // Glossy red cylindrical capsule body (14px tall, bold contrast inside glass)
      for (let dy = 0; dy < 14; dy++) {
        const y = capY + dy;
        if (y < 14 || y > 58) continue;
        const rCap = dy < 2 || dy > 11 ? 5 : 6;
        for (let x = 37 - rCap; x <= 37 + rCap; x++) {
          if (x < 29 || x > 44) continue;
          let c = 11;
          if (dy === 0 || dy === 13) c = 5;
          else if (dy === 1 || dy === 12) c = 6;
          else if (dy === 6) c = 13;
          else if (dy === 3 && x === 34) c = 15;
          else if (x < 35) c = 12;
          else if (x > 40) c = 10;
          px(x, y, c);
        }
      }
    }

    // Glass specular streaks overlaid subtly across tube
    for (let y = 14; y <= 59; y++) {
      if ((y % 4) === 0 || (y % 4) === 1) px(30, y, 9);
      dith(43, y, 8, 0);
    }

    // Sleek metallic horizontal clamp rings (thin 2px bands so capsule shines clearly)
    [22, 50].forEach((ry) => {
      rect(24, ry, 26, 2, (x, y) => y === ry ? 6 : 3);
      px(25, ry, 13); px(48, ry, 13);
    });

    // Twin front silver frame struts
    rect(24, 12, 4, 51, (x)=> x===24 ? 6 : x===25 ? 5 : 4);
    rect(46, 12, 4, 51, (x)=> x===46 ? 5 : x===47 ? 4 : 3);

    // Top domed silver cap + bottom base receiver housing
    rrect(21, 7, 32, 8, 3, (x,y)=> y<=8 ? 6 : y<=11 ? 5 : 3);
    rect(26, 12, 22, 2, 3);
    const topFlash = t >= 24 && t <= 31;
    px(36, 9, topFlash ? 14 : 13); px(37, 9, topFlash ? 15 : 13);
    rrect(19, 59, 36, 8, 2, (x,y)=> y<=60 ? 6 : y<=63 ? 4 : 3);
    const botFlash = t <= 6 || t >= 44;
    rect(27, 61, 20, 2, botFlash ? 13 : 3);
    if (botFlash) rect(31, 61, 12, 1, 15);
    // Side dispatch status lights
    rect(20, 62, 3, 2, (t < 30) ? 13 : 14);
    rect(51, 62, 3, 2, (t < 30) ? 14 : 13);

    flush(1, 2);
    return canvas;
  };

})();
return pneumatic_tube_post_16bit;
},
function(){
const airlock_blast_door_16bit = (() => {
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
    [18,62,102],
    [36,40,56],
    [84,92,114],
    [148,158,184],
    [214,222,238],
    [242,246,252],
    [240,188,36],
    [186,126,20],
    [34,158,236],
    [114,228,255],
    [228,252,255],
    [228,58,64],
    [72,226,128],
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

  function octPoly(cx, cy, r) {
    const k = r * 0.43;
    return [
      [cx - k, cy - r], [cx + k, cy - r],
      [cx + r, cy - k], [cx + r, cy + k],
      [cx + k, cy + r], [cx - k, cy + r],
      [cx - r, cy + k], [cx - r, cy - k]
    ];
  }
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0); kind.fill(0);
    curKind = 1;
    const cx = 37, cy = 37;

    // Heavy octagonal outer white armor frame
    poly(octPoly(cx, cy, 29), (x, y) => {
      if (y < 14 || x < 16) return 7;
      if (y > 58 || x > 56) return 5;
      return 6;
    });
    // Yellow-and-black diagonal hazard trim ring
    poly(octPoly(cx, cy, 25), (x, y) => {
      const stripe = ((x + y) >> 2) & 1;
      if (stripe) return y > 45 ? 9 : 8;
      return 3;
    });
    // Inner dark doorway cavity revealing bright cyan interior light
    poly(octPoly(cx, cy, 21), (x, y) => {
      const d = Math.hypot((x - cx) / 14, (y - cy) / 18);
      if (d < 0.35) return 15;
      if (d < 0.65) return 12;
      if (d < 0.95) return 11;
      return 10;
    });

    // Animation timeline: lock turns, doors slide slightly open, hold, close!
    let open = 0, rot = 0;
    if (t < 8) rot = (t / 8) * Math.PI * 0.5;
    else if (t < 18) { rot = Math.PI * 0.5; open = (t - 8) / 10; }
    else if (t < 28) { rot = Math.PI * 0.5; open = 1; }
    else if (t < 38) { rot = Math.PI * 0.5; open = 1 - (t - 28) / 10; }
    else { rot = (1 - (t - 38) / 10) * Math.PI * 0.5; }
    const shift = Math.round(open * 8);

    // Left & Right double steel blast doors clipped to inner octagon
    for (let y = cy - 20; y <= cy + 20; y++) {
      const dy = Math.abs(y - cy);
      const maxDx = dy <= 9 ? 20 : Math.floor(20 - (dy - 9));
      for (let x = cx - maxDx; x <= cx + maxDx; x++) {
        if (x < cx - shift) {
          let c = 5;
          if (y < cy - 12 || x < cx - 14) c = 6;
          if (y > cy + 12) c = 4;
          if (x === cx - shift - 1) c = open > 0 ? 11 : 3;
          if (y === cy - 7 || y === cy + 7) c = 4;
          px(x, y, c);
        } else if (x > cx + shift) {
          let c = 5;
          if (y < cy - 12) c = 6;
          if (y > cy + 12 || x > cx + 14) c = 4;
          if (x === cx + shift + 1) c = open > 0 ? 11 : 3;
          if (y === cy - 7 || y === cy + 7) c = 4;
          px(x, y, c);
        }
      }
    }

    // Center rotating mechanical lock disc (mounted on left door edge so it slides with door)
    const lx = cx - shift;
    ellipse(lx, cy, 8, 8, (x, y, nx, ny, d) => {
      if (d > 0.85) return 3;
      if (d > 0.65) return 6;
      return 4;
    });
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI * 0.5;
      line(lx + Math.cos(a) * 2, cy + Math.sin(a) * 2,
           lx + Math.cos(a) * 7, cy + Math.sin(a) * 7, 7, 0);
    }
    ellipse(lx, cy, 2.5, 2.5, open > 0.2 ? 14 : 13);
    px(lx - 1, cy - 1, 15);

    // Corner rivet bolts & top status lamp
    [[23,12],[51,12],[12,23],[62,23],[12,51],[62,51],[23,62],[51,62]].forEach(([bx,by]) => px(bx,by,4));
    rect(cx - 4, 9, 8, 3, 3);
    rect(cx - 3, 10, 6, 1, open > 0.1 ? 14 : 13);

    flush(1, 2);
    return canvas;
  };

})();
return airlock_blast_door_16bit;
},
function(){
const cyber_data_booth_16bit = (() => {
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
    [18,56,96],
    [30,32,48],
    [58,64,90],
    [118,128,158],
    [26,88,136],
    [52,168,224],
    [132,232,255],
    [228,252,255],
    [138,24,96],
    [236,56,162],
    [255,152,222],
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

    // Hexagonal base platform
    poly([[14,56],[26,64],[48,64],[60,56],[52,50],[22,50]], 4);
    poly([[14,56],[26,64],[48,64],[60,56],[60,60],[48,67],[26,67],[14,60]], 3);
    line(15,56,26,63,5,0); line(26,63,48,63,5,0); line(48,63,59,56,5,0);

    // Back translucent glass panes
    poly([[17,22],[28,18],[28,53],[17,56]], (x,y)=> ((x+y)&1) ? 6 : 7);
    poly([[28,18],[46,18],[46,53],[28,53]], (x,y)=> ((x+y)&1) ? 6 : 7);
    poly([[46,18],[57,22],[57,56],[46,53]], (x,y)=> ((x+y)&1) ? 6 : 7);

    // Inside black operation console pedestal
    rect(32, 41, 10, 15, 3);
    poly([[27,40],[47,40],[44,44],[30,44]], 4);
    line(28, 40, 46, 40, 5, 0);
    // Tiny glowing console dots
    px(31, 41, 8); px(35, 41, 11); px(39, 41, 8); px(42, 41, 9);

    // Floating circular hologram screen flickering inside booth
    const holoBright = Math.sin(t / N * Math.PI * 2 * 3) > -0.2;
    const hcx = 37, hcy = 31;
    ellipse(hcx, hcy, 8.5, 7.5, (x, y, nx, ny, d) => {
      if (d > 0.85) return holoBright ? 9 : 7;
      if (((y + t) % 3) === 0) return holoBright ? 8 : 7;
      return 6;
    });
    // Minimal non-text waveform/ring inside holo screen
    ring(hcx, hcy, 5, 4.5, 1.0, holoBright ? 9 : 8);
    const bar = Math.round(Math.sin(t * 0.5) * 3);
    line(hcx - 4, hcy, hcx + 4, hcy + bar * 0.4, 13, 0);

    // Front glass translucent sheen streaks & sturdy vertical frame mullions
    line(20, 26, 20, 50, 8, 0);
    line(54, 26, 54, 50, 9, 0);
    for (let y = 24; y <= 52; y += 2) {
      dith(30, y, 8, 0); dith(44, y, 8, 1);
    }
    rect(16, 21, 3, 35, 4); rect(17, 21, 1, 35, 5);
    rect(27, 20, 2, 39, 4);
    rect(45, 20, 2, 39, 4);
    rect(55, 21, 3, 35, 3); rect(55, 21, 1, 35, 4);

    // Hexagonal roof cap
    poly([[14,21],[25,11],[49,11],[60,21],[48,25],[26,25]], (x,y)=> y<15 ? 5 : y<20 ? 4 : 3);
    poly([[14,21],[26,25],[48,25],[60,21],[60,23],[48,27],[26,27],[14,23]], 3);

    // Pink neon roof rim pulsing regularly
    curKind = 2;
    const pOn = (t % 16) < 9;
    const pc = pOn ? 12 : 11;
    const pcEdge = pOn ? 13 : 10;
    line(14, 21, 25, 11, pc, 0);
    line(25, 11, 49, 11, pOn ? 13 : 11, 0);
    line(49, 11, 60, 21, pc, 0);
    line(14, 22, 26, 26, pcEdge, 0);
    line(26, 26, 48, 26, pc, 0);
    line(48, 26, 60, 22, pcEdge, 0);
    if (pOn) {
      spark4(25, 11, 1, 12, 13);
      spark4(49, 11, 1, 12, 13);
    }

    flush(1, 2);
    return canvas;
  };

})();
return cyber_data_booth_16bit;
}
]);
