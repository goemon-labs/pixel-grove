window.pixelBatch("1991-mono",[
function(){
const cryingface_mono = (() => {
  // 泣き顔　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const CX = 78;
  const CY = 78;
  const R = 60.5;

  const faceBase = new Uint8Array(size * size);
  for (let y = 16; y <= 140; y++) {
    const dy = y - CY;
    const ny = dy / R;
    const bRow = bayer[y & 3];
    for (let x = 16; x <= 140; x++) {
      const dx = x - CX;
      const d2 = dx * dx + dy * dy;
      if (d2 > R * R) continue;
      const d = Math.sqrt(d2);
      const idx = y * size + x;
      const rim = dy > 24 ? 3.5 : 2.9;
      if (d > R - rim) {
        faceBase[idx] = 2;
        continue;
      }
      const nx = dx / R;
      const distNorm = d / R;
      let density = Math.max(0, (ny * 0.6 + nx * 0.22 + 0.12)) * 2.0;
      if (distNorm > 0.72) density += (distNorm - 0.72) * 14.0 * Math.max(0.15, ny + 0.55);
      if (ny > 0.46 && distNorm > 0.66) density += (ny - 0.46) * 8.0;

      // Crisp clean oval specular shine at upper-left
      const gx = (dx + 25) / 11.0;
      const gy = (dy + 26) / 15.0;
      if (gx * gx + gy * gy < 1.0) density = 0.0;

      // Soft dotted rosy blush ovals beneath outer eyes
      const blL = ((dx + 37) / 11.5) * ((dx + 37) / 11.5) + ((dy - 14) / 7.0) * ((dy - 14) / 7.0);
      const blR = ((dx - 37) / 11.5) * ((dx - 37) / 11.5) + ((dy - 14) / 7.0) * ((dy - 14) / 7.0);
      if (blL < 1.0 || blR < 1.0) {
        const bm = blL < blR ? blL : blR;
        if (((x + y) & 3) === 0 && (y & 1) === 0 && bm < 0.88) density = 16.0;
        else density = Math.min(density, 0.8);
      }
      faceBase[idx] = bRow[x & 3] < density ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }

  function drawCurve(ax, ay, cx, cy, bx, by, t0, t1, col) {
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const u = 1 - s;
      const px = u * u * ax + 2 * u * s * cx + s * s * bx;
      const py = u * u * ay + 2 * u * s * cy + s * s * by;
      const r = t0 + (t1 - t0) * Math.sin(s * Math.PI);
      const ir = Math.ceil(r);
      const ix = Math.round(px), iy = Math.round(py);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r) plot(ix + dx, iy + dy, col);
        }
      }
    }
  }

  function drawEye(cx, cy, tearLeftSide) {
    const rx = 14.5, ry = 17.0;
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 2);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const idx = y * size + x;
        if (d2 > 0.72) { data[idx] = BLACK; continue; }
        if (ny > 0.25) {
          if (ny < 0.39) data[idx] = WHITE;
          else if (ny > 0.68) data[idx] = bRow[x & 3] < 5.2 ? BLACK : WHITE;
          else data[idx] = bRow[x & 3] < 1.6 ? BLACK : WHITE;
          continue;
        }
        const g1 = (x - (cx - 4.8)) * (x - (cx - 4.8)) + (y - (cy - 6.2)) * (y - (cy - 6.2));
        if (g1 <= 20.0) { data[idx] = WHITE; continue; }
        const g2 = (x - (cx + 4.8)) * (x - (cx + 4.8)) + (y - (cy - 2.0)) * (y - (cy - 2.0));
        if (g2 <= 7.2) { data[idx] = WHITE; continue; }
        if (ny > -0.04 && bRow[x & 3] < (ny + 0.1) * 14) data[idx] = WHITE;
        else data[idx] = BLACK;
      }
    }
    // Plump welling tear cushion overflowing under each outer corner
    const bx = tearLeftSide ? cx - 6 : cx + 6;
    const by = cy + 14.5;
    for (let dy = -4; dy <= 6; dy++) {
      const ey = (dy - 0.5) / 4.8;
      for (let dx = -13; dx <= 13; dx++) {
        const ex = dx / 12.2;
        const d2 = ex * ex + ey * ey;
        if (d2 > 1.0) continue;
        const px = Math.round(bx + dx), py = Math.round(by + dy);
        if (d2 > 0.58) plot(px, py, BLACK);
        else if (dy <= 0) plot(px, py, WHITE);
        else plot(px, py, bayer[py & 3][px & 3] < 3.6 ? BLACK : WHITE);
      }
    }
  }

  function drawTeardrop(cx, cy, sc) {
    if (sc < 0.25) return;
    const rx = 10.5 * sc, ry = 14.0 * sc;
    const x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2);
    const y0 = Math.floor(cy - ry * 1.4 - 2), y1 = Math.ceil(cy + ry + 2);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (dy < -1.18 || dy > 1.0) continue;
      const taper = dy < 0 ? clamp(1.0 + dy * 0.72, 0.08, 1.0) : Math.sqrt(Math.max(0, 1.0 - dy * dy));
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / (rx * taper);
        if (Math.abs(nx) > 1.0) continue;
        const edgeX = (1.0 - Math.abs(nx)) * rx * taper;
        const edgeBot = dy > 0 ? (1.0 - Math.sqrt(Math.min(1, nx * nx + dy * dy))) * ry : 99;
        const edge = Math.min(edgeX, edgeBot, (dy + 1.18) * ry);
        if (edge < 2.3) { plot(x, y, BLACK); continue; }
        const hx = (x - (cx - rx * 0.28)) / (rx * 0.34);
        const hy = (y - (cy + ry * 0.08)) / (ry * 0.36);
        if (hx * hx + hy * hy < 1.0) plot(x, y, WHITE);
        else plot(x, y, bRow[x & 3] < ((dy > 0.25 || nx > 0.25) ? 4.5 : 1.0) ? BLACK : WHITE);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const sob = pulse(t, 1, 12, 21, 38);
    const eyShift = Math.round(sob * 3.0);

    for (let i = 0; i < faceBase.length; i++) {
      const v = faceBase[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    drawCurve(41, 58 + eyShift, 52, 53 + eyShift, 64, 43 + eyShift, 1.9, 3.6, BLACK);
    drawCurve(115, 58 + eyShift, 104, 53 + eyShift, 92, 43 + eyShift, 1.9, 3.6, BLACK);

    drawEye(54, 78 + eyShift, true);
    drawEye(102, 78 + eyShift, false);

    const fx = Math.round(sob * Math.sin(t * Math.PI / 2) * 2.5);
    drawCurve(65 + fx, 110 + eyShift, 78 + fx, 95 + eyShift, 91 + fx, 110 + eyShift, 1.9, 3.2, BLACK);

    const fall = pulse(t, 0, 24, 30, 39);
    if (t > 1 && t < 30) {
      const sz = 0.36 + 0.64 * pulse(t, 2, 11, 24, 30);
      drawTeardrop(109 + Math.round(Math.sin(fall * Math.PI) * 3.0), 92 + Math.round(35.0 * fall * fall), sz);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cryingface_mono;
},
function(){
const angryface_mono = (() => {
  // 怒り顔　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const CX = 78;
  const CY = 80;
  const BASE_RX = 56.5;
  const BASE_RY = 56.0;

  // Pre-bake base face into Uint32Array + row bounds for blazing copy/stretch!
  const faceU32 = new Uint32Array(size * size);
  const rowSpan = new Int16Array(size * 2);
  rowSpan.fill(-1);
  for (let y = 22; y <= 138; y++) {
    const ny = (y - CY) / BASE_RY;
    if (ny * ny > 1.0) continue;
    const hw = Math.floor(BASE_RX * Math.sqrt(1.0 - ny * ny));
    const bRow = bayer[y & 3];
    rowSpan[y * 2] = CX - hw;
    rowSpan[y * 2 + 1] = CX + hw;
    for (let x = CX - hw; x <= CX + hw; x++) {
      const nx = (x - CX) / BASE_RX;
      const d = Math.sqrt(nx * nx + ny * ny);
      const rim = ny > 0.35 ? 0.062 : 0.052;
      const idx = y * size + x;
      if (d > 1.0 - rim) { faceU32[idx] = BLACK; continue; }
      let density = 6.2 - ny * 4.4 + d * 1.9;
      if (d > 0.80) density += (d - 0.80) * 14.0;
      const chL = (x - (CX - 25)) * (x - (CX - 25)) / 324 + (y - (CY + 22)) * (y - (CY + 22)) / 196;
      const chR = (x - (CX + 25)) * (x - (CX + 25)) / 324 + (y - (CY + 22)) * (y - (CY + 22)) / 196;
      if (chL < 1.0 || chR < 1.0) density -= 2.0;
      const hx = (x - (CX - 23)) / 10.5;
      const hy = (y - (CY - 25)) / 13.0;
      if (hx * hx + hy * hy < 1.0) density = 0.0;
      if (ny > 0.72 && d < 0.90 && Math.abs(nx) < 0.45) density = 2.0;
      faceU32[idx] = bRow[x & 3] < density ? BLACK : WHITE;
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }

  function drawStroke(ax, ay, bx, by, w0, w1, col) {
    const minX = Math.floor(Math.min(ax, bx) - Math.max(w0, w1) - 1);
    const maxX = Math.ceil(Math.max(ax, bx) + Math.max(w0, w1) + 1);
    const minY = Math.floor(Math.min(ay, by) - Math.max(w0, w1) - 1);
    const maxY = Math.ceil(Math.max(ay, by) + Math.max(w0, w1) + 1);
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let t = ((x - ax) * dx + (y - ay) * dy) / lenSq;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - (ax + dx * t), ey = y - (ay + dy * t);
        const r = w0 + (w1 - w0) * t;
        if (ex * ex + ey * ey <= r * r) plot(x, y, col);
      }
    }
  }

  function drawEye(cx, cy, isLeft) {
    const rx = 13.0, ry = 12.2;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const ny = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const cut = isLeft ? (ny - nx * 0.48 + 0.62) : (ny + nx * 0.48 + 0.62);
        if (cut < 0) continue;
        if (d2 > 0.62 || cut < 0.24) { plot(x, y, BLACK); continue; }
        const pOffX = isLeft ? 2.8 : -2.8;
        const pd2 = (x - (cx + pOffX)) * (x - (cx + pOffX)) + (y - (cy - 1.2)) * (y - (cy - 1.2));
        if (pd2 < 41.0) {
          const g2 = (x - (cx + pOffX - 2.0)) * (x - (cx + pOffX - 2.0)) + (y - (cy - 3.2)) * (y - (cy - 3.2));
          plot(x, y, g2 <= 4.5 ? WHITE : BLACK);
        } else {
          plot(x, y, WHITE);
        }
      }
    }
  }

  function drawTeeth(cx, cy, rx, ry) {
    const hw = rx - ry;
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      const ly = y - cy;
      const qy = Math.abs(ly);
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const lx = Math.abs(x - cx);
        const qx = lx > hw ? lx - hw : 0;
        const d2 = qx * qx + qy * qy;
        if (d2 > ry * ry) continue;
        if (d2 > (ry - 2.8) * (ry - 2.8)) { plot(x, y, BLACK); continue; }
        if (Math.abs(ly) <= 1.1 || lx <= 0.9 || Math.abs(lx - 11.5) <= 0.9) {
          plot(x, y, BLACK);
          continue;
        }
        plot(x, y, (ly > 0 && bRow[x & 3] < 2.8) ? BLACK : WHITE);
      }
    }
  }

  function drawAngerMark(cx, cy, sc) {
    const off = 11.5 * sc;
    const rad = 10.2 * sc;
    const rOuter = 4.4 * sc;
    const rInner = 2.0 * sc;
    const corners = [
      [cx - off, cy - off, 0, Math.PI * 0.5],
      [cx + off, cy - off, Math.PI * 0.5, Math.PI],
      [cx + off, cy + off, Math.PI, Math.PI * 1.5],
      [cx - off, cy + off, Math.PI * 1.5, Math.PI * 2.0]
    ];
    for (let pass = 0; pass < 2; pass++) {
      const rS = pass === 0 ? rOuter : rInner;
      const rS2 = rS * rS;
      const ir = Math.ceil(rS);
      const col = pass === 0 ? BLACK : WHITE;
      for (let cIdx = 0; cIdx < 4; cIdx++) {
        const [ox, oy, a0, a1] = corners[cIdx];
        for (let i = 0; i <= 7; i++) {
          const a = a0 + (a1 - a0) * (i / 7);
          const ix = (ox + Math.cos(a) * rad + 0.5) | 0;
          const iy = (oy + Math.sin(a) * rad + 0.5) | 0;
          for (let dy = -ir; dy <= ir; dy++) {
            const row = (iy + dy) * size;
            for (let dx = -ir; dx <= ir; dx++) {
              if (dx * dx + dy * dy <= rS2) data[row + ix + dx] = col;
            }
          }
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 42) + 42) % 42;
    const flare = pulse(t, 2, 14, 18, 32);
    const sx = 1.0 + 0.10 * flare;

    // Ultra-fast copy or horizontal stretch blit from pre-baked Uint32Array!
    if (sx < 1.002) {
      data.set(faceU32);
    } else {
      data.fill(0);
      const invSx = 1.0 / sx;
      for (let y = 22; y <= 138; y++) {
        const bx0 = rowSpan[y * 2];
        if (bx0 < 0) continue;
        const hw = Math.ceil((rowSpan[y * 2 + 1] - CX) * sx);
        const yOff = y * size;
        for (let x = CX - hw; x <= CX + hw; x++) {
          const srcX = (CX + (x - CX) * invSx + 0.5) | 0;
          const v = faceU32[yOff + srcX];
          if (v) data[yOff + x] = v;
        }
      }
    }

    const mv = flare * 4.5;
    drawEye(54, 77, true);
    drawEye(102, 77, false);

    // Crisp slim bright rim around bold angry furrowed brows
    drawStroke(38 + mv, 55 + mv * 0.6, 70 + mv * 0.4, 72 + mv, 6.4, 5.2, WHITE);
    drawStroke(118 - mv, 55 + mv * 0.6, 86 - mv * 0.4, 72 + mv, 6.4, 5.2, WHITE);
    drawStroke(38 + mv, 55 + mv * 0.6, 70 + mv * 0.4, 72 + mv, 5.2, 4.2, BLACK);
    drawStroke(118 - mv, 55 + mv * 0.6, 86 - mv * 0.4, 72 + mv, 5.2, 4.2, BLACK);

    drawTeeth(CX, 108, 22.0 + 4.5 * flare, 9.8 - 1.6 * flare);
    drawAngerMark(111, 39, 0.88 + 0.24 * flare);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return angryface_mono;
},
function(){
const surprisedface_mono = (() => {
  // 驚き顔　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const CX = 78;
  const CY = 78;
  const RX = 50.0;
  const RY = 62.5;

  const faceBase = new Uint8Array(size * size);
  for (let y = 14; y <= 142; y++) {
    const dy = y - CY;
    const ny = dy / RY;
    const bRow = bayer[y & 3];
    for (let x = 26; x <= 130; x++) {
      const dx = x - CX;
      const nx = dx / RX;
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0) continue;
      const idx = y * size + x;
      const d = Math.sqrt(d2);
      const rim = ny > 0.35 ? 0.056 : 0.048;
      if (d > 1.0 - rim) { faceBase[idx] = 2; continue; }

      // Smooth cool-blue forehead shading fading down to bright yellow-white chin
      let density = 0.2;
      if (ny < 0.14) {
        const coolT = Math.min(1, (0.14 - ny) / 0.96);
        density = 0.6 + coolT * 6.4;
      } else if (ny > 0.56) {
        density = (ny - 0.56) * 8.5;
      }
      if (d > 0.8) density += (d - 0.8) * 14.0;

      // Glossy oval forehead shine at upper-left
      const hx = (dx + 20) / 8.5;
      const hy = (dy + 31) / 13.0;
      if (hx * hx + hy * hy < 1.0) density = 0.0;

      // Soft stippled cheek blushes
      const blL = ((dx + 31) / 10.5) * ((dx + 31) / 10.5) + ((dy - 14) / 7.2) * ((dy - 14) / 7.2);
      const blR = ((dx - 31) / 10.5) * ((dx - 31) / 10.5) + ((dy - 14) / 7.2) * ((dy - 14) / 7.2);
      if (blL < 0.88 || blR < 0.88) {
        if (((x + y) & 3) === 0 && (y & 1) === 0) density = 16.0;
        else density = Math.min(density, 0.8);
      }

      faceBase[idx] = bRow[x & 3] < density ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }

  function drawCurve(ax, ay, cx, cy, bx, by, t0, t1, col) {
    for (let i = 0; i <= 28; i++) {
      const s = i / 28;
      const u = 1 - s;
      const px = u * u * ax + 2 * u * s * cx + s * s * bx;
      const py = u * u * ay + 2 * u * s * cy + s * s * by;
      const r = t0 + (t1 - t0) * Math.sin(s * Math.PI);
      const ir = Math.ceil(r);
      const ix = Math.round(px), iy = Math.round(py);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= r * r) plot(ix + dx, iy + dy, col);
        }
      }
    }
  }

  function drawEye(cx, cy, r) {
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    const r2 = r * r;
    const rIn2 = (r - 2.9) * (r - 2.9);
    const pR2 = (r * 0.34) * (r * 0.34);
    const gR2 = (r * 0.12) * (r * 0.12);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        if (d2 > rIn2) { plot(x, y, BLACK); continue; }
        if (dy > r * 0.48 && d2 > r2 * 0.46 && bRow[x & 3] < 4.0) { plot(x, y, BLACK); continue; }
        const pd2 = dx * dx + (dy + 0.5) * (dy + 0.5);
        if (pd2 < pR2) {
          const gd2 = (dx + r * 0.11) * (dx + r * 0.11) + (dy + r * 0.12) * (dy + r * 0.12);
          plot(x, y, gd2 < gR2 ? WHITE : BLACK);
        } else {
          plot(x, y, WHITE);
        }
      }
    }
  }

  function drawMouth(cx, cy, rx, ry) {
    const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        if (d2 > 0.68) { plot(x, y, BLACK); continue; }
        const tx = (x - cx) / (rx * 0.72);
        const ty = (y - (cy + ry * 0.54)) / (ry * 0.50);
        const td2 = tx * tx + ty * ty;
        if (td2 < 1.0 && ny > 0.12) {
          if (td2 > 0.68) plot(x, y, BLACK);
          else plot(x, y, bRow[x & 3] < (ny > 0.55 ? 3.2 : 1.0) ? BLACK : WHITE);
        } else {
          plot(x, y, BLACK);
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const surp = pulse(t, 3, 11, 16, 31);

    for (let i = 0; i < faceBase.length; i++) {
      const v = faceBase[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Short subtle vertical pale-blue gloom accent strokes on upper-right forehead (clear of brow!)
    for (const gx of [95, 102, 109]) {
      for (let gy = 30; gy <= 41; gy++) {
        if ((gy & 1) === 0) plot(gx, gy, BLACK);
        else plot(gx - 1, gy, WHITE);
      }
    }

    const bLift = Math.round(surp * 7.5);
    drawCurve(46, 51 - bLift, 58, 43 - bLift, 69, 47 - bLift, 1.5, 2.7, BLACK);
    drawCurve(110, 51 - bLift, 98, 43 - bLift, 87, 47 - bLift, 1.5, 2.7, BLACK);

    const eyeR = 17.0 + 3.5 * surp;
    drawEye(58, 72, eyeR);
    drawEye(98, 72, eyeR);

    drawMouth(CX, 110, 11.2 + 4.4 * surp, 12.2 + 8.0 * surp);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surprisedface_mono;
},
function(){
const peacehand_mono = (() => {
  // ピースサイン　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plotBuf(buf, x, y, v) {
    if (x >= 2 && x < size - 2 && y >= 2 && y < size - 2) buf[y * size + x] = v;
  }

  // Smooth tapered rounded finger written to target buffer (0 skip, 1 white, 2 black)
  function bakeFinger(buf, ax, ay, bx, by, r0, r1, shadeDir, withCreases) {
    const pad = Math.max(r0, r1) + 2;
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - pad));
    const x1 = Math.min(size - 3, Math.ceil(Math.max(ax, bx) + pad));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by) - pad));
    const y1 = Math.min(size - 3, Math.ceil(Math.max(ay, by) + pad));
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const len = Math.sqrt(lenSq);
    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / lenSq, 0, 1);
        const ex = x - (ax + dx * t), ey = y - (ay + dy * t);
        const r = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const dist = Math.sqrt(d2);
        const edge = r - dist;
        if (edge < 2.9) { buf[y * size + x] = 2; continue; }
        const sideN = (dx * (y - ay) - dy * (x - ax)) / (len * r);
        let density = (sideN * shadeDir > 0.25) ? (sideN * shadeDir - 0.25) * 6.0 : 0.1;
        if (t < 0.12) density += 1.6;
        if (withCreases && Math.abs(t - 0.56) < 0.024 && Math.abs(sideN) < 0.36) density = 16.0;
        if (t > 0.72 && sideN * shadeDir < -0.15) density = 0.0;
        buf[y * size + x] = bRow[x & 3] < density ? 2 : 1;
      }
    }
  }

  // Smooth oval blob to buffer
  function bakeBlob(buf, cx, cy, rx, ry, outlineW, shadeBase) {
    const x0 = Math.max(2, Math.floor(cx - rx - 1));
    const x1 = Math.min(size - 3, Math.ceil(cx + rx + 1));
    const y0 = Math.max(2, Math.floor(cy - ry - 1));
    const y1 = Math.min(size - 3, Math.ceil(cy + ry + 1));
    const invRx = 1 / rx, invRy = 1 / ry;
    const minR = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) * invRy;
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) * invRx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const edge = (1.0 - Math.sqrt(d2)) * minR;
        if (edge < outlineW) { buf[y * size + x] = 2; continue; }
        let density = shadeBase + (ny > 0.3 ? (ny - 0.3) * 5.2 : 0) + (nx > 0.38 ? (nx - 0.38) * 4.5 : 0);
        if (nx < -0.1 && ny < 0.1 && edge > 5.0) density = 0.0;
        buf[y * size + x] = bRow[x & 3] < density ? 2 : 1;
      }
    }
  }

  function bakeCrease(buf, ax, ay, cx, cy, bx, by) {
    for (let i = 0; i <= 18; i++) {
      const s = i / 18;
      const u = 1 - s;
      const px = Math.round(u * u * ax + 2 * u * s * cx + s * s * bx);
      const py = Math.round(u * u * ay + 2 * u * s * cy + s * s * by);
      plotBuf(buf, px, py, 2); plotBuf(buf, px + 1, py, 2);
      plotBuf(buf, px, py + 1, 2); plotBuf(buf, px + 1, py + 1, 2);
    }
  }

  // Pre-bake cohesive palm + tucked ring/pinky + seamless sweeping thumb into compact Uint8Array!
  const palmBuf = new Uint8Array(size * size);
  // Base palm body & soft lower wrist heel
  bakeBlob(palmBuf, 78, 107, 33.5, 31.0, 3.0, 0.7);
  // Side mound extending into thumb root
  bakeBlob(palmBuf, 98, 102, 16.0, 14.5, 3.0, 0.4);
  // Soften inner seam between palm and thumb mound
  bakeBlob(palmBuf, 90, 104, 15.0, 14.0, 0, 0.2);
  // Tucked pinky & ring fingers neatly stacked on upper-left palm
  bakeBlob(palmBuf, 54, 96, 10.2, 14.0, 2.8, 1.8);
  bakeBlob(palmBuf, 70, 90, 12.0, 16.0, 2.8, 1.2);
  // Thumb sweeping smoothly diagonally over ring & pinky from right edge (no hard base ring!)
  bakeFinger(palmBuf, 102, 102, 72, 92, 12.0, 10.8, 1, false);
  // Erase black ink cap at thumb base inside palm mound for seamless anatomical flow!
  for (let y = 92; y <= 114; y++) {
    for (let x = 90; x <= 108; x++) {
      const dx = x - 99, dy = y - 103;
      if (dx * dx + dy * dy < 88) palmBuf[y * size + x] = 1;
    }
  }
  // Crisp delicate palm crease curve below thumb
  bakeCrease(palmBuf, 91, 107, 83, 118, 72, 127);

  // Extract sparse pixel list of pre-baked palm for blazing-fast rotation (~0.15ms!)
  const pX = 78, pY = 98;
  const palmList = [];
  for (let y = 0; y < size; y++) {
    const row = y * size;
    for (let x = 0; x < size; x++) {
      const v = palmBuf[row + x];
      if (v) palmList.push(x, y, v);
    }
  }
  const palmPts = new Int16Array(palmList);

  // Fast direct finger draw to `data` (tight bbox, zero heap alloc)
  function drawFingerLive(ax, ay, bx, by, r0, r1, shadeDir) {
    const pad = Math.max(r0, r1) + 2;
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - pad));
    const x1 = Math.min(size - 3, Math.ceil(Math.max(ax, bx) + pad));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by) - pad));
    const y1 = Math.min(size - 3, Math.ceil(Math.max(ay, by) + pad));
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const invLen = 1 / Math.sqrt(lenSq);
    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        let t = ((x - ax) * dx + (y - ay) * dy) / lenSq;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - (ax + dx * t), ey = y - (ay + dy * t);
        const r = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (d2 > (r - 2.9) * (r - 2.9)) { data[y * size + x] = BLACK; continue; }
        const sideN = (dx * (y - ay) - dy * (x - ax)) * invLen / r;
        let density = (sideN * shadeDir > 0.25) ? (sideN * shadeDir - 0.25) * 6.0 : 0.1;
        if (Math.abs(t - 0.56) < 0.025 && Math.abs(sideN) < 0.36) density = 16.0;
        if (t > 0.72 && sideN * shadeDir < -0.15) density = 0.0;
        data[y * size + x] = bRow[x & 3] < density ? BLACK : WHITE;
      }
    }
  }

  function rot(px, py, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const dx = px - pX, dy = py - pY;
    return [pX + dx * c - dy * s, pY + dx * s + dy * c];
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const gather = pulse(t, 3, 13, 16, 23);
    const spring = pulse(t, 23, 26, 27, 35);
    const spread = 0.36 - 0.32 * gather + 0.08 * spring;
    const tilt = -0.11 * gather + 0.05 * spring;

    data.fill(0);

    // 1. Two tall extended V fingers
    const [mAx, mAy] = rot(68, 86, tilt);
    const [mBx, mBy] = rot(68 - Math.sin(spread) * 62, 86 - Math.cos(spread) * 62, tilt);
    drawFingerLive(mAx, mAy, mBx, mBy, 12.2, 10.0, -1);

    const [iAx, iAy] = rot(86, 86, tilt);
    const [iBx, iBy] = rot(86 + Math.sin(spread) * 60, 86 - Math.cos(spread) * 60, tilt);
    drawFingerLive(iAx, iAy, iBx, iBy, 12.2, 10.0, 1);

    // 2. Forward-rotate blit of sparse pre-baked palm (~0.12ms!)
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const ox = pX + 0.5, oy = pY + 0.5;
    for (let i = 0; i < palmPts.length; i += 3) {
      const lx = palmPts[i] - pX;
      const ly = palmPts[i + 1] - pY;
      const col = palmPts[i + 2] === 2 ? BLACK : WHITE;
      const tx = (ox + lx * c - ly * s) | 0;
      const ty = (oy + lx * s + ly * c) | 0;
      data[ty * size + tx] = col;
      if (tx + 1 < size) data[ty * size + tx + 1] = col;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peacehand_mono;
},
function(){
const handshake_mono = (() => {
  // 握手　12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function polyDist(px, py, pts) {
    let minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1];
      const dx = pts[i][0] - ax, dy = pts[i][1] - ay;
      const lenSq = dx * dx + dy * dy || 1;
      const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
      const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
      const d2 = ex * ex + ey * ey;
      if (d2 < minD2) minD2 = d2;
    }
    const d = Math.sqrt(minD2);
    return pointInPoly(px, py, pts) ? d : -d;
  }

  function bakeCap(buf, ax, ay, bx, by, r, outlineW, baseDensity, hiSide) {
    const pad = r + 2;
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - pad));
    const x1 = Math.min(size - 3, Math.ceil(Math.max(ax, bx) + pad));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by) - pad));
    const y1 = Math.min(size - 3, Math.ceil(Math.max(ay, by) + pad));
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const len = Math.sqrt(lenSq);
    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / lenSq, 0, 1);
        const ex = x - (ax + dx * t), ey = y - (ay + dy * t);
        const d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        const dist = Math.sqrt(d2);
        if (dist > r - outlineW) { buf[y * size + x] = 2; continue; }
        const side = (dx * (y - ay) - dy * (x - ax)) / (len * r);
        let density = baseDensity + (side * hiSide > 0.2 ? side * hiSide * 3.8 : -1.5);
        if (side * hiSide < -0.22 && dist < r - outlineW - 1.2) density -= 2.2;
        buf[y * size + x] = bRow[x & 3] < density ? 2 : 1;
      }
    }
  }

  function bakeBlob(buf, cx, cy, rx, ry, ang, outlineW, baseDensity, hiTop) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const pad = Math.max(rx, ry) + 2;
    const x0 = Math.max(2, Math.floor(cx - pad));
    const x1 = Math.min(size - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad));
    const y1 = Math.min(size - 3, Math.ceil(cy + pad));
    const minR = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = (dx * c + dy * s) / rx;
        const ly = (-dx * s + dy * c) / ry;
        const d2 = lx * lx + ly * ly;
        if (d2 > 1.0) continue;
        const edge = (1.0 - Math.sqrt(d2)) * minR;
        if (edge < outlineW) { buf[y * size + x] = 2; continue; }
        let density = baseDensity + (ly > 0.25 ? (ly - 0.25) * 4.5 : 0);
        if (hiTop && ly < -0.15 && edge > 4.5) density -= 2.6;
        buf[y * size + x] = bRow[x & 3] < density ? 2 : 1;
      }
    }
  }

  // Softly rounded sleeve cuff polygon (rounder corners, clean crisp white shirt rim!)
  function bakeSleeve(pts, cuffTop, cuffBot, shadeBase) {
    const buf = new Uint8Array(size * size);
    let minX = 999, maxX = -1, minY = 999, maxY = -1;
    for (const [x, y] of pts) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    const x0 = Math.max(2, Math.floor(minX - 4));
    const x1 = Math.min(size - 3, Math.ceil(maxX + 4));
    const y0 = Math.max(2, Math.floor(minY - 4));
    const y1 = Math.min(size - 3, Math.ceil(maxY + 4));
    const tdx = cuffBot[0] - cuffTop[0], tdy = cuffBot[1] - cuffTop[1];
    const tLenSq = tdx * tdx + tdy * tdy || 1;
    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        // Round off sharp corners by swelling signed distance slightly
        const d = polyDist(x, y, pts) + 3.0;
        if (d < 0) continue;
        if (d < 3.0) { buf[y * size + x] = 2; continue; }
        const u = clamp(((x - cuffTop[0]) * tdx + (y - cuffTop[1]) * tdy) / tLenSq, 0, 1);
        const cx = cuffTop[0] + tdx * u, cy = cuffTop[1] + tdy * u;
        const cDist = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
        if (cDist < 7.6) {
          if (cDist > 5.4) buf[y * size + x] = 2;
          else buf[y * size + x] = bRow[x & 3] < (u > 0.65 ? 3.0 : 0.0) ? 2 : 1;
          continue;
        }
        let density = shadeBase + u * 3.2;
        if (u > 0.14 && u < 0.34 && cDist > 9 && cDist < 20) density -= 3.8;
        buf[y * size + x] = bRow[x & 3] < density ? 2 : 1;
      }
    }
    // Extract sparse array for blazing-fast rotation!
    const list = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const v = buf[y * size + x];
        if (v) list.push(x, y, v);
      }
    }
    return new Int16Array(list);
  }

  function toSparse(buf) {
    const list = [];
    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const v = buf[row + x];
        if (v) list.push(x, y, v);
      }
    }
    return new Int16Array(list);
  }

  // 1. Cohesive clasped hands
  const handsBuf = new Uint8Array(size * size);
  bakeBlob(handsBuf, 88, 76, 26.0, 19.5, -0.25, 2.9, 4.4, true);
  bakeBlob(handsBuf, 68, 84, 29.0, 21.0, 0.36, 2.9, 0.4, true);
  bakeBlob(handsBuf, 98, 78, 17.5, 16.0, 0.2, 0, 4.2, true);
  bakeCap(handsBuf, 87, 61, 66, 70, 9.0, 2.7, 4.5, -1);
  bakeBlob(handsBuf, 54, 78, 15.0, 15.0, 0.2, 0, 0.3, true);
  bakeCap(handsBuf, 84, 90, 96, 84, 6.2, 2.5, 0.5, 1);
  bakeCap(handsBuf, 78, 98, 91, 92, 6.2, 2.5, 0.5, 1);
  bakeCap(handsBuf, 72, 105, 84, 99, 5.8, 2.5, 0.5, 1);
  bakeBlob(handsBuf, 68, 88, 17.0, 12.0, 0.45, 0, 0.2, false);
  const handsPts = toSparse(handsBuf);

  // 2. Stacked plump brown fingertips
  const gripBuf = new Uint8Array(size * size);
  for (const [ax, ay, bx, by, r] of [
    [52, 89, 57, 94, 6.8],
    [60, 96, 65, 101, 6.8],
    [68, 102, 73, 107, 6.5],
    [76, 107, 81, 111, 5.8]
  ]) {
    bakeCap(gripBuf, ax, ay, bx, by, r, 2.6, 4.6, 1);
  }
  const gripPts = toSparse(gripBuf);

  // 3. Soft rounded cuffs (sparse arrays -> 0.15ms total frame time!!)
  const sLPts = [[19, 64], [35, 48], [55, 72], [38, 94]];
  const sRPts = [[137, 64], [121, 48], [101, 72], [118, 94]];
  const slLPts = bakeSleeve(sLPts, sLPts[1], sLPts[2], 6.8);
  const slRPts = bakeSleeve(sRPts, sRPts[1], sRPts[2], 3.8);

  function blitSparseShift(pts, dx, dy) {
    for (let i = 0; i < pts.length; i += 3) {
      const tx = pts[i] + dx;
      const ty = pts[i + 1] + dy;
      data[ty * size + tx] = pts[i + 2] === 2 ? BLACK : WHITE;
    }
  }

  function blitSparseRot(pts, px, py, angle, dx, dy) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const ox = px + dx + 0.5, oy = py + dy + 0.5;
    for (let i = 0; i < pts.length; i += 3) {
      const lx = pts[i] - px;
      const ly = pts[i + 1] - py;
      const col = pts[i + 2] === 2 ? BLACK : WHITE;
      const tx = (ox + lx * c - ly * s) | 0;
      const ty = (oy + lx * s + ly * c) | 0;
      data[ty * size + tx] = col;
      // Fill single subpixel gap at tiny tilt angles
      if (tx + 1 < size) data[ty * size + tx + 1] = col;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 32) + 32) % 32;
    const wave = Math.sin(t * Math.PI / 8) * Math.sin(t * Math.PI / 32);
    const dy = Math.round(-7.5 * wave);
    const grip = Math.round(2.0 * Math.abs(wave));
    const ang = dy * 0.024;

    data.fill(0);

    blitSparseShift(handsPts, 0, dy);
    blitSparseShift(gripPts, grip, dy - grip);
    blitSparseRot(slLPts, 26, 62, ang, grip, Math.round(dy * 0.45));
    blitSparseRot(slRPts, 130, 62, -ang, -grip, Math.round(dy * 0.45));

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return handshake_mono;
},
function(){
const autoplay_mono = (() => {
  // 自動再生　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  const CX = 78;
  const CY = 78;
  const R_IN = 35.0;
  const R_OUT = 55.5;
  const R_MID = (R_IN + R_OUT) * 0.5;
  const HALF_W = (R_OUT - R_IN) * 0.5;
  const HEAD_TIP_ANG = -0.32;
  const HEAD_BASE_ANG = -0.84;
  const TAIL_ANG = 0.08;
  const TWO_PI = Math.PI * 2;

  function normAng(a) {
    a = a % TWO_PI;
    return a < 0 ? a + TWO_PI : a;
  }

  const SPAN = normAng(HEAD_BASE_ANG - TAIL_ANG);

  function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  }

  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }

  function sdRoundTri(px, py, ax, ay, bx, by, cx, cy, roundR) {
    const d1 = distSegSq(px, py, ax, ay, bx, by);
    const d2 = distSegSq(px, py, bx, by, cx, cy);
    const d3 = distSegSq(px, py, cx, cy, ax, ay);
    const dMin = Math.sqrt(Math.min(d1, d2, d3));
    return (pointInTri(px, py, ax, ay, bx, by, cx, cy) ? dMin : -dMin) + roundR;
  }

  // Precompute ONLY ring shaft pixels (ZERO Math.sqrt per frame during rotation!)
  const nPix = [];
  for (let y = 20; y <= 136; y++) {
    const dy = y - CY;
    const bRow = bayer[y & 3];
    for (let x = 20; x <= 136; x++) {
      const dx = x - CX;
      const r2 = dx * dx + dy * dy;
      if (r2 < R_IN * R_IN || r2 > R_OUT * R_OUT) continue;
      const r = Math.sqrt(r2);
      const edge = Math.min(r - R_IN, R_OUT - r);
      let col = 1;
      if (edge < 3.1) {
        col = 2;
      } else {
        const ny = dy / R_OUT;
        const nx = dx / R_OUT;
        const radN = (r - R_IN) / (R_OUT - R_IN);
        let density = 4.2 + ny * 2.8 + nx * 1.4;
        if (ny < -0.12 && nx < 0.36 && radN > 0.22 && radN < 0.72) density = 0.0;
        else if (edge < 5.8 && ny > 0.08) density += 3.0;
        if (r < R_IN + 5.4 && ny > 0) density += 2.2;
        col = bRow[x & 3] < density ? 2 : 1;
      }
      nPix.push(y * size + x, Math.atan2(dy, dx), col);
    }
  }
  const nLen = nPix.length;
  const rIdxArr = new Int32Array(nLen / 3);
  const rAngArr = new Float32Array(nLen / 3);
  const rColArr = new Uint8Array(nLen / 3);
  for (let i = 0, j = 0; i < nLen; i += 3, j++) {
    rIdxArr[j] = nPix[i];
    rAngArr[j] = nPix[i + 1];
    rColArr[j] = nPix[i + 2];
  }

  // Base unrotated arrowhead vertices (large chunky triangle, clears inner play icon!)
  const tipR = R_MID + 0.5;
  const hTipX0 = Math.cos(HEAD_TIP_ANG) * tipR;
  const hTipY0 = Math.sin(HEAD_TIP_ANG) * tipR;
  const hOutX0 = Math.cos(HEAD_BASE_ANG) * (R_OUT + 8.5);
  const hOutY0 = Math.sin(HEAD_BASE_ANG) * (R_OUT + 8.5);
  const hInX0 = Math.cos(HEAD_BASE_ANG) * (R_IN - 6.0);
  const hInY0 = Math.sin(HEAD_BASE_ANG) * (R_IN - 6.0);
  const tCapX0 = Math.cos(TAIL_ANG) * R_MID;
  const tCapY0 = Math.sin(TAIL_ANG) * R_MID;

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 40) + 40) % 40;
    const turn = pulse(t, 2, 29, 31, 39);
    const rotAng = t <= 29 ? turn * TWO_PI : 0;
    const beat = 1.0 + 0.14 * pulse(t, 27, 31, 33, 38);
    const cosA = Math.cos(rotAng);
    const sinA = Math.sin(rotAng);

    data.fill(0);

    // 1. Ultra-fast arc shaft blit (zero modulo, zero sqrt!)
    const baseStart = rotAng + TAIL_ANG;
    const len = rIdxArr.length;
    for (let j = 0; j < len; j++) {
      let a = rAngArr[j] - baseStart;
      if (a < -TWO_PI) a += TWO_PI;
      if (a < 0) a += TWO_PI;
      if (a <= SPAN) {
        data[rIdxArr[j]] = rColArr[j] === 2 ? BLACK : WHITE;
      }
    }

    // 2. Rounded tail cap (tiny 24x24 bbox!)
    const tcX = CX + tCapX0 * cosA - tCapY0 * sinA;
    const tcY = CY + tCapX0 * sinA + tCapY0 * cosA;
    const cr = HALF_W;
    for (let y = Math.floor(tcY - cr - 1); y <= Math.ceil(tcY + cr + 1); y++) {
      const dy = y - tcY;
      const bRow = bayer[y & 3];
      for (let x = Math.floor(tcX - cr - 1); x <= Math.ceil(tcX + cr + 1); x++) {
        const dx = x - tcX;
        const d2 = dx * dx + dy * dy;
        if (d2 > cr * cr) continue;
        const edge = cr - Math.sqrt(d2);
        const ny = (y - CY) / R_OUT;
        // Draw ink cap border on outer tail end only (not cutting across shaft!)
        const tx = (x - CX) * cosA + (y - CY) * sinA;
        const ty = -(x - CX) * sinA + (y - CY) * cosA;
        let a = (Math.atan2(ty, tx) - TAIL_ANG) % TWO_PI;
        if (a < 0) a += TWO_PI;
        if (a > SPAN && edge < 3.1) data[y * size + x] = BLACK;
        else if (a > SPAN) data[y * size + x] = bRow[x & 3] < (4.2 + ny * 2.8) ? BLACK : WHITE;
      }
    }

    // 3. Flared chunky arrowhead (ONLY ~44x44 bbox around rotated head -> 0.1ms!)
    const ax = CX + hTipX0 * cosA - hTipY0 * sinA;
    const ay = CY + hTipX0 * sinA + hTipY0 * cosA;
    const bx = CX + hOutX0 * cosA - hOutY0 * sinA;
    const by = CY + hOutX0 * sinA + hOutY0 * cosA;
    const cx = CX + hInX0 * cosA - hInY0 * sinA;
    const cy = CY + hInX0 * sinA + hInY0 * cosA;
    const hx0 = Math.max(2, Math.floor(Math.min(ax, bx, cx) - 4));
    const hx1 = Math.min(size - 3, Math.ceil(Math.max(ax, bx, cx) + 4));
    const hy0 = Math.max(2, Math.floor(Math.min(ay, by, cy) - 4));
    const hy1 = Math.min(size - 3, Math.ceil(Math.max(ay, by, cy) + 4));
    for (let y = hy0; y <= hy1; y++) {
      const ny = (y - CY) / R_OUT;
      const bRow = bayer[y & 3];
      for (let x = hx0; x <= hx1; x++) {
        const d = sdRoundTri(x, y, ax, ay, bx, by, cx, cy, 2.2);
        if (d < 0) continue;
        if (d < 3.1) { data[y * size + x] = BLACK; continue; }
        let density = 3.8 + ny * 3.0;
        if (ny < -0.15 && d > 5.0 && d < 12.0) density = 0.8;
        data[y * size + x] = bRow[x & 3] < density ? BLACK : WHITE;
      }
    }

    // 4. Center crisp white play triangle (never collides with rotating arrowhead!)
    const s = beat;
    const pax = CX - 11.5 * s, pay = CY - 18.5 * s;
    const pbx = CX - 11.5 * s, pby = CY + 18.5 * s;
    const pcx = CX + 19.5 * s, pcy = CY;
    const px0 = Math.floor(pax - 5), px1 = Math.ceil(pcx + 5);
    const py0 = Math.floor(pay - 5), py1 = Math.ceil(pby + 5);
    for (let y = py0; y <= py1; y++) {
      const bRow = bayer[y & 3];
      for (let x = px0; x <= px1; x++) {
        const d = sdRoundTri(x, y, pax, pay, pbx, pby, pcx, pcy, 2.8 * s);
        if (d < 0) continue;
        if (d < 3.0) data[y * size + x] = BLACK;
        else {
          const lower = (y - CY) > 7.5 * s && d < 6.0;
          data[y * size + x] = (lower && bRow[x & 3] < 4.5) ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return autoplay_mono;
},
function(){
const swipe_mono = (() => {
  // 横スワイプ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-bake white pointing hand once at init (~0.3ms!) inside local 88x94 buffer
  const HW = 90, HH = 92;
  const handBuf = new Uint8Array(HW * HH);

  function bakeCap(ax, ay, bx, by, r, outlineW, shadeBase) {
    const pad = r + 2;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - pad));
    const x1 = Math.min(HW - 1, Math.ceil(Math.max(ax, bx) + pad));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - pad));
    const y1 = Math.min(HH - 1, Math.ceil(Math.max(ay, by) + pad));
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - ax) * dx + (y - ay) * dy) / lenSq, 0, 1);
        const ex = x - (ax + dx * t), ey = y - (ay + dy * t);
        const d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (d2 > (r - outlineW) * (r - outlineW)) { handBuf[y * HW + x] = 2; continue; }
        const side = ex / r;
        let density = shadeBase + (side > 0.35 ? (side - 0.35) * 5.8 : 0);
        if (side < -0.22) density = 0.0;
        handBuf[y * HW + x] = bRow[x & 3] < density ? 2 : 1;
      }
    }
  }

  // Index finger pointing straight up
  bakeCap(31, 11, 31, 44, 9.2, 2.8, 0.2);
  // Thumb angling upward-left
  bakeCap(13, 47, 25, 58, 9.8, 2.8, 0.2);
  // Soft rounded palm core
  for (let y = 26; y <= 76; y++) {
    const ny = (y - 53) / 21.5;
    const bRow = bayer[y & 3];
    for (let x = 18; x <= 78; x++) {
      const nx = (x - 46) / 24.5;
      // Slightly squarish rounded palm matching 16bit UI hand!
      const d = Math.pow(Math.abs(nx), 2.5) + Math.pow(Math.abs(ny), 2.5);
      if (d > 1.0) continue;
      if (d > 0.72) { handBuf[y * HW + x] = 2; continue; }
      let dens = 0.1;
      if (ny > 0.50) dens += (ny - 0.50) * 6.0;
      if (nx > 0.50) dens += (nx - 0.50) * 4.5;
      handBuf[y * HW + x] = bRow[x & 3] < dens ? 2 : 1;
    }
  }
  // Seamless white bridges into index & thumb roots
  for (let y = 30; y <= 49; y++) {
    for (let x = 25; x <= 37; x++) handBuf[y * HW + x] = 1;
  }
  for (let y = 44; y <= 60; y++) {
    for (let x = 16; x <= 32; x++) {
      const dx = x - 24, dy = y - 52;
      if (dx * dx + dy * dy < 72) handBuf[y * HW + x] = 1;
    }
  }
  // 3 cleanly stacked tucked fingers on right of index finger
  bakeCap(46, 26, 46, 41, 8.6, 2.7, 0.5);
  bakeCap(59, 30, 59, 43, 8.2, 2.7, 0.8);
  bakeCap(70, 36, 70, 48, 7.6, 2.6, 1.2);
  // Flat rounded wrist cuff base anchored beneath palm
  for (let y = 71; y <= 88; y++) {
    const v = (y - 71) / 17.0;
    const bRow = bayer[y & 3];
    for (let x = 28; x <= 66; x++) {
      if (y > 84 && (x < 32 || x > 62)) continue;
      const edge = Math.min(x - 28, 66 - x, y - 71, 88 - y);
      if (edge < 2.8) handBuf[y * HW + x] = 2;
      else handBuf[y * HW + x] = bRow[x & 3] < (v > 0.62 ? 3.8 : 0.2) ? 2 : 1;
    }
  }

  // Crisp bold blue double-headed horizontal arrow
  function drawDoubleArrow(lx, rx, cy) {
    const headLen = 24.0;
    const headHalfH = 18.0;
    const shaftHalfH = 8.4;
    const x0 = Math.max(2, Math.floor(lx));
    const x1 = Math.min(size - 3, Math.ceil(rx));
    const y0 = Math.max(2, Math.floor(cy - headHalfH));
    const y1 = Math.min(size - 3, Math.ceil(cy + headHalfH));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const ay = Math.abs(dy);
      const bRow = bayer[y & 3];
      const yOff = y * size;
      for (let x = x0; x <= x1; x++) {
        let edgeD = 999;
        if (x < lx + headLen) {
          const halfH = ((x - lx) / headLen) * headHalfH;
          if (ay > halfH) continue;
          edgeD = (halfH - ay) * 0.80;
          if (x >= lx + headLen - 3 && ay > shaftHalfH) {
            const bk = lx + headLen - x;
            if (bk < edgeD) edgeD = bk;
          }
        } else if (x > rx - headLen) {
          const halfH = ((rx - x) / headLen) * headHalfH;
          if (ay > halfH) continue;
          edgeD = (halfH - ay) * 0.80;
          if (x <= rx - headLen + 3 && ay > shaftHalfH) {
            const bk = x - (rx - headLen);
            if (bk < edgeD) edgeD = bk;
          }
        } else {
          if (ay > shaftHalfH) continue;
          edgeD = shaftHalfH - ay;
        }
        if (edgeD < 2.9) { data[yOff + x] = BLACK; continue; }
        let density = 4.6;
        if (dy < -2.4 && dy > -6.4 && x > lx + 12 && x < rx - 12) density = 0.0;
        else if (dy < 0) density = 2.4;
        else if (dy > 3.6) density = 7.4;
        data[yOff + x] = bRow[x & 3] < density ? BLACK : WHITE;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const dir = pulse(t, 2, 16, 21, 39);

    data.fill(0);

    // Double arrow stretches rightward from anchored left tip
    drawDoubleArrow(20, 122 + Math.round(16 * dir), 37);

    // Blit pre-baked pointing hand shifted rightward (~0.05ms!)
    const hx = 24 + Math.round(24 * dir);
    const hy = 50;
    for (let y = 0; y < HH; y++) {
      const dstOff = (hy + y) * size + hx;
      const srcOff = y * HW;
      for (let x = 0; x < HW; x++) {
        const v = handBuf[srcOff + x];
        if (v) data[dstOff + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return swipe_mono;
},
function(){
const pinch_mono = (() => {
  // ピンチ操作　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function rot(px, py, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const dx = px - cx, dy = py - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function polyDist(px, py, pts) {
    let minD2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const ax = pts[j][0], ay = pts[j][1];
      const dx = pts[i][0] - ax, dy = pts[i][1] - ay;
      const lenSq = dx * dx + dy * dy || 1;
      const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
      const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
      const d2 = ex * ex + ey * ey;
      if (d2 < minD2) minD2 = d2;
    }
    const d = Math.sqrt(minD2);
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Pre-bake bold chunky diagonal blue arrow sprite (46x46!)
  function bakeArrow(angle) {
    const W = 46, H = 46, cx = 23, cy = 23;
    const rawPts = [
      [20, 0], [-1, -16], [-1, -7], [-18, -7], [-18, 7], [-1, 7], [-1, 16]
    ];
    const c = Math.cos(angle), s = Math.sin(angle);
    const pts = rawPts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
    const buf = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
      const bRow = bayer[y & 3];
      for (let x = 0; x < W; x++) {
        const d = polyDist(x, y, pts);
        if (d < 0) continue;
        if (d < 2.8) { buf[y * W + x] = 2; continue; }
        const ry = y - cy;
        let density = ry < -3 ? 0.6 : (ry > 3 ? 6.8 : 4.0);
        buf[y * W + x] = bRow[x & 3] < density ? 2 : 1;
      }
    }
    return { buf, W, H };
  }

  const arrowNE = bakeArrow(-Math.PI * 0.25);
  const arrowSW = bakeArrow(Math.PI * 0.75);

  function blitSprite(spr, ox, oy) {
    const { buf, W, H } = spr;
    const ix = Math.round(ox - W / 2), iy = Math.round(oy - H / 2);
    for (let y = 0; y < H; y++) {
      const ty = iy + y;
      if (ty < 2 || ty >= size - 2) continue;
      const dstOff = ty * size;
      const srcOff = y * W;
      for (let x = 0; x < W; x++) {
        const v = buf[srcOff + x];
        if (v) {
          const tx = ix + x;
          if (tx >= 2 && tx < size - 2) data[dstOff + tx] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  // Fast direct anatomical capsule finger draw
  function drawCapLive(ax, ay, bx, by, r, outlineW, baseDensity, hiSide, joinFade) {
    const pad = r + 2;
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - pad));
    const x1 = Math.min(size - 3, Math.ceil(Math.max(ax, bx) + pad));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by) - pad));
    const y1 = Math.min(size - 3, Math.ceil(Math.max(ay, by) + pad));
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const invLen = 1 / Math.sqrt(lenSq);
    const inR2 = (r - outlineW) * (r - outlineW);
    for (let y = y0; y <= y1; y++) {
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        let t = ((x - ax) * dx + (y - ay) * dy) / lenSq;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - (ax + dx * t), ey = y - (ay + dy * t);
        const d2 = ex * ex + ey * ey;
        if (d2 > r * r) continue;
        if (!(joinFade && t < 0.08) && d2 > inR2) { data[y * size + x] = BLACK; continue; }
        const side = (dx * (y - ay) - dy * (x - ax)) * invLen / r;
        let density = baseDensity + (side * hiSide > 0.35 ? (side * hiSide - 0.35) * 5.8 : 0);
        if (side * hiSide < -0.22) density = 0.0;
        data[y * size + x] = bRow[x & 3] < density ? BLACK : WHITE;
      }
    }
  }

  // Pre-bake anatomical tilted oval palm & snugly folded right fingers into Uint8Array!
  const palmBuf = new Uint8Array(size * size);
  function bakeBlob(cx, cy, rx, ry, ang, outlineW, baseDensity) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const pad = Math.max(rx, ry) + 2;
    const x0 = Math.max(2, Math.floor(cx - pad));
    const x1 = Math.min(size - 3, Math.ceil(cx + pad));
    const y0 = Math.max(2, Math.floor(cy - pad));
    const y1 = Math.min(size - 3, Math.ceil(cy + pad));
    const minR = Math.min(rx, ry);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const bRow = bayer[y & 3];
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const lx = (dx * c + dy * s) / rx;
        const ly = (-dx * s + dy * c) / ry;
        const d2 = lx * lx + ly * ly;
        if (d2 > 1.0) continue;
        const edge = (1.0 - Math.sqrt(d2)) * minR;
        if (edge < outlineW) { palmBuf[y * size + x] = 2; continue; }
        let density = baseDensity + (ly > 0.36 ? (ly - 0.36) * 6.0 : 0) + (lx > 0.42 ? (lx - 0.42) * 4.5 : 0);
        if (lx < -0.15 && ly < 0.1) density = 0.0;
        palmBuf[y * size + x] = bRow[x & 3] < density ? 2 : 1;
      }
    }
  }

  // Stacked plump curled fingers nestled closely behind right edge of palm (matching ref!)
  bakeBlob(106, 86, 11.5, 16.5, -0.35, 2.8, 0.9);
  bakeBlob(112, 98, 11.0, 15.0, -0.45, 2.8, 1.3);
  bakeBlob(114, 110, 9.5, 12.5, -0.55, 2.8, 1.8);
  // Tilted oval palm core flowing gracefully from lower-right wrist up toward thumb & index!
  bakeBlob(88, 102, 29.5, 25.0, -0.38, 2.9, 0.2);

  let pX0 = 999, pX1 = -1, pY0 = 999, pY1 = -1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (palmBuf[y * size + x]) {
        if (x < pX0) pX0 = x; if (x > pX1) pX1 = x;
        if (y < pY0) pY0 = y; if (y > pY1) pY1 = y;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const pinch = pulse(t, 3, 14, 19, 34);
    const pull = 12.0 * pinch;

    data.fill(0);

    // 1. Chunky outward diagonal blue arrows (wide occ ~78%!)
    blitSprite(arrowNE, 124 - pull * 0.72, 32 + pull * 0.35);
    blitSprite(arrowSW, 30 + pull * 0.72, 124 - pull * 0.35);

    // 2. Blit pre-baked anatomical palm + nested curled fingers (~0.08ms!)
    for (let y = pY0; y <= pY1; y++) {
      const row = y * size;
      for (let x = pX0; x <= pX1; x++) {
        const v = palmBuf[row + x];
        if (v) data[row + x] = v === 2 ? BLACK : WHITE;
      }
    }

    // 3. Extended index finger angled slightly up-right (~12:20), pivots toward thumb!
    const [iTipX, iTipY] = rot(86, 40, 82, 88, -0.40 * pinch);
    drawCapLive(82, 88, iTipX, iTipY, 10.6, 2.8, 0.2, 1, true);

    // 4. Plump thumb angled slightly up-left (~10:00), pivots toward index!
    const [tTipX, tTipY] = rot(46, 82, 76, 98, 0.44 * pinch);
    drawCapLive(76, 98, tTipX, tTipY, 10.8, 2.8, 0.2, -1, true);

    // Seamless bright white interior palm join erasing black caps at finger roots
    const bridges = [
      [81, 86, 11],
      [74, 96, 13],
      [85, 98, 15]
    ];
    for (let k = 0; k < bridges.length; k++) {
      const [bx, by, br] = bridges[k];
      const br2 = br * br;
      for (let dy = -br; dy <= br; dy++) {
        const row = (by + dy) * size;
        for (let dx = -br; dx <= br; dx++) {
          if (dx * dx + dy * dy <= br2) data[row + bx + dx] = WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pinch_mono;
},
function(){
const guidesnap_mono = (() => {
  // ガイドに吸着　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundRect(px, py, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5;
    const cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r;
    const hh = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(px - cx) - hw;
    const qy = Math.abs(py - cy) - hh;
    const ox = qx > 0 ? qx : 0;
    const oy = qy > 0 ? qy : 0;
    return r - (Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0));
  }

  // Pre-bake glossy rounded square (56x56) and orange horizontal bar (86x46) ONCE at init!
  const SQ_W = 56, SQ_H = 56;
  const sqBuf = new Uint8Array(SQ_W * SQ_H);
  for (let y = 0; y < SQ_H; y++) {
    const v = y / (SQ_H - 1);
    const bRow = bayer[y & 3];
    for (let x = 0; x < SQ_W; x++) {
      const d = sdRoundRect(x, y, 0, 0, SQ_W - 1, SQ_H - 1, 10.5);
      if (d < 0) continue;
      if (d < 3.0) { sqBuf[y * SQ_W + x] = 2; continue; }
      const u = x / (SQ_W - 1);
      let density = 1.0 + v * 3.0;
      if (v < 0.16 && d < 6.0) density = 0.0;
      if (u > 0.18 && u < 0.52 && v > 0.18 && v < 0.44) density = 0.0;
      if (u > 0.22 && u < 0.34 && v > 0.49 && v < 0.60) density = 0.0;
      if (v > 0.80) density += (v - 0.80) * 18.0;
      sqBuf[y * SQ_W + x] = bRow[x & 3] < density ? 2 : 1;
    }
  }

  const BAR_W = 86, BAR_H = 46;
  const barBuf = new Uint8Array(BAR_W * BAR_H);
  for (let y = 0; y < BAR_H; y++) {
    const v = y / (BAR_H - 1);
    const bRow = bayer[y & 3];
    for (let x = 0; x < BAR_W; x++) {
      const d = sdRoundRect(x, y, 0, 0, BAR_W - 1, BAR_H - 1, 10.0);
      if (d < 0) continue;
      if (d < 3.0) { barBuf[y * BAR_W + x] = 2; continue; }
      const u = x / (BAR_W - 1);
      let density = 4.0 + v * 3.6;
      if (v < 0.17) density = 0.4;
      if (u > 0.12 && u < 0.40 && v > 0.22 && v < 0.45) density = 0.0;
      if (u > 0.14 && u < 0.26 && v > 0.50 && v < 0.64) density = 0.6;
      if (v > 0.78) density += (v - 0.78) * 16.0;
      barBuf[y * BAR_W + x] = bRow[x & 3] < density ? 2 : 1;
    }
  }

  function blit(buf, W, H, ox, oy) {
    for (let y = 0; y < H; y++) {
      const dstOff = (oy + y) * size + ox;
      const srcOff = y * W;
      for (let x = 0; x < W; x++) {
        const v = buf[srcOff + x];
        if (v) data[dstOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 2 && x < size - 2 && y >= 2 && y < size - 2) data[y * size + x] = col;
  }

  function drawDashLine(gx) {
    for (let y = 16; y <= 140; y += 16) {
      const yEnd = Math.min(140, y + 10);
      for (let yy = y; yy <= yEnd; yy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) === 3 || yy === y || yy === yEnd) plot(gx + dx, yy, BLACK);
          else plot(gx + dx, yy, ((gx + dx + yy) & 2) === 0 ? BLACK : WHITE);
        }
      }
    }
  }

  function drawFlash(cx, cy, r) {
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const ax = Math.abs(i), ay = Math.abs(j);
        if ((ax <= 1 && ay <= r + 1) || (ay <= 1 && ax <= r + 1) || ax + ay <= 3) plot(cx + i, cy + j, BLACK);
      }
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE);
      plot(cx, cy + i, WHITE);
    }
    plot(cx - 1, cy - 1, WHITE); plot(cx + 1, cy - 1, WHITE);
    plot(cx - 1, cy + 1, WHITE); plot(cx + 1, cy + 1, WHITE);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 42) + 42) % 42;
    const snap = pulse(t, 1, 14, 24, 39);
    const shift = Math.round(32 * snap);

    data.fill(0);

    // Stationary orange wide bar (left edge x=52)
    blit(barBuf, BAR_W, BAR_H, 52, 86);

    // Sliding glossy light-blue square (x: 20 -> 52)
    blit(sqBuf, SQ_W, SQ_H, 20 + shift, 23);

    if (shift === 32) {
      drawDashLine(52);
      if (t >= 14 && t < 21) drawFlash(52, 82, 8);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guidesnap_mono;
},
function(){
const sidebar_mono = (() => {
  // サイドバー　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundRect(px, py, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5;
    const cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5 - r;
    const hh = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(px - cx) - hw;
    const qy = Math.abs(py - cy) - hh;
    const ox = qx > 0 ? qx : 0;
    const oy = qy > 0 ? qy : 0;
    return r - (Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0));
  }

  const X0 = 18, Y0 = 26, X1 = 138, Y1 = 130;
  const BAR_Y = 48;
  const VP_X0 = 27, VP_Y0 = 55, VP_X1 = 129, VP_Y1 = 120;
  const PANEL_FULL_W = 36;

  // Pre-bake rounded navy app frame, title bar, dots & bright white right viewport
  const baseFrame = new Uint8Array(size * size);
  for (let y = Y0; y <= Y1; y++) {
    const bRow = bayer[y & 3];
    const isTop = y < BAR_Y;
    const isSep = y >= BAR_Y && y <= BAR_Y + 2;
    const inVpY = y >= VP_Y0 && y <= VP_Y1;
    const ny = (y - BAR_Y) / (Y1 - BAR_Y);
    const ty = (y - Y0) / (BAR_Y - Y0);
    for (let x = X0; x <= X1; x++) {
      // Fast interior check skips sdRoundRect except near rounded corners
      let d = 99;
      if (x < X0 + 13 || x > X1 - 13 || y < Y0 + 13 || y > Y1 - 13) {
        d = sdRoundRect(x, y, X0, Y0, X1, Y1, 11.0);
        if (d < 0) continue;
      } else {
        d = Math.min(x - X0, X1 - x, y - Y0, Y1 - y);
      }
      const idx = y * size + x;
      if (d < 3.1) { baseFrame[idx] = 2; continue; }

      if (isTop) {
        let density = 3.0 + ty * 3.0;
        if (ty < 0.22) density = 0.0;
        for (const dxC of [33, 45, 57]) {
          const dd2 = (x - dxC) * (x - dxC) + (y - 38) * (y - 38);
          if (dd2 <= 21 && dd2 >= 10) density = 16.0;
          else if (dd2 < 10) density = 0.0;
        }
        baseFrame[idx] = bRow[x & 3] < density ? 2 : 1;
        continue;
      }
      if (isSep) { baseFrame[idx] = 2; continue; }

      if (inVpY && x >= VP_X0 && x <= VP_X1) {
        const edge = Math.min(x - VP_X0, VP_X1 - x, y - VP_Y0, VP_Y1 - y);
        if (edge < 2.2) baseFrame[idx] = 2;
        else if (y > VP_Y1 - 6) baseFrame[idx] = bRow[x & 3] < 2.0 ? 2 : 1;
        else baseFrame[idx] = 1;
        continue;
      }

      baseFrame[idx] = bRow[x & 3] < (ny > 0.85 ? 11.0 : 9.0) ? 2 : 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const fold = pulse(t, 1, 15, 22, 39);
    const scale = 1.0 - 0.78 * fold;
    const panelW = Math.round(PANEL_FULL_W * scale);
    const pxEnd = VP_X0 + 2 + panelW;

    for (let i = 0; i < baseFrame.length; i++) {
      const v = baseFrame[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    for (let y = VP_Y0 + 2; y <= VP_Y1 - 2; y++) {
      const v = (y - VP_Y0) / (VP_Y1 - VP_Y0);
      const bRow = bayer[y & 3];
      const yOff = y * size;
      for (let x = VP_X0 + 2; x <= pxEnd; x++) {
        if (pxEnd - x < 2.4) { data[yOff + x] = BLACK; continue; }
        let density = 4.6 + v * 2.4;
        if (x - (VP_X0 + 2) < 3) density = 0.2;
        else if (v < 0.08) density = 1.4;
        data[yOff + x] = bRow[x & 3] < density ? BLACK : WHITE;
      }
    }

    // Three rounded crisp horizontal white menu bars (hide cleanly when folded!)
    if (scale > 0.46) {
      const lineW = Math.max(4, Math.round(panelW - 14));
      const lx0 = VP_X0 + 8;
      const lx1 = Math.min(pxEnd - 5, lx0 + lineW);
      for (const ly of [73, 87, 101]) {
        for (let y = ly - 3; y <= ly + 4; y++) {
          const yOff = y * size;
          for (let x = lx0; x <= lx1; x++) {
            const isCorner = (y === ly - 3 || y === ly + 3) && (x === lx0 || x === lx1);
            if (isCorner) continue;
            if (y === ly + 4) {
              if (x > lx0 && x < lx1) data[yOff + x] = BLACK;
              continue;
            }
            data[yOff + x] = WHITE;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sidebar_mono;
}
]);
