window.pixelBatch("2431-16bit",[
function(){
const goldslime_16bit = (() => {
  // 黄金スライム　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [56, 32, 18], // 1: #382012
    [125, 66, 20], // 2: #7d4214
    [199, 122, 28], // 3: #c77a1c
    [245, 184, 46], // 4: #f5b82e
    [255, 228, 102], // 5: #ffe466
    [255, 248, 184], // 6: #fff8b8
    [255, 255, 255], // 7: #ffffff
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const squish = Math.sin(a * 2);
    const hop = Math.max(0, squish);
    const sx = 1 - hop * 0.12 - Math.min(0, squish) * 0.16;
    const sy = 1 + hop * 0.16 + Math.min(0, squish) * 0.14;
    const by = 52 - Math.round(hop * 7);
    const cx = 34;

    part(() => {
      poly([[cx - 4, by - 25 * sy], [cx, by - 31 * sy], [cx + 4, by - 24 * sy]], [3, 4, 5, 6]);
      oval(cx, by - 11 * sy, 20 * sx, 15.5 * sy, [2, 3, 4, 5]);
      oval(cx, by - 6 * sy, 22 * sx, 10.5 * sy, [2, 3, 4, 5]);
      // Inner radiant sheen
      oval(cx - 4, by - 14 * sy, 10 * sx, 6.5 * sy, [5, 6]);
      // Glossy reflection spot
      oval(cx - 10 * sx, by - 17 * sy, 4.0, 2.3, [7]);
      px(cx - 13 * sx, by - 13 * sy, 7);
    });
    // Orbiting bright white sparkle crosses around surface!
    clr();
    for (let k = 0; k < 3; k++) {
      const ang = a + k * Math.PI * 2 / 3;
      const sxp = Math.round(cx + Math.cos(ang) * 23);
      const syp = Math.round(by - 14 + Math.sin(ang) * 14);
      const big = ((t + k * 8) % 16) < 6;
      px(sxp, syp, 7);
      if (big) {
        px(sxp - 1, syp, 6); px(sxp + 1, syp, 6);
        px(sxp, syp - 1, 6); px(sxp, syp + 1, 6);
      }
    }
    // Cute round eyes facing right
    const ey = Math.round(by - 10 * sy);
    oval(cx + 5, ey, 2.5, 3.0, [1]);
    oval(cx + 12, ey, 2.2, 2.8, [1]);
    px(cx + 4, ey - 1, 7); px(cx + 11, ey - 1, 7);
    // Rosy/gold tiny glint flecks
    px(cx - 4, ey + 5, 6); px(cx + 2, ey + 8, 7);
    merge();

    flush();
    return canvas;
  };
})();
return goldslime_16bit;
},
function(){
const mimicbox_16bit = (() => {
  // ミミック　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [33, 19, 29], // 1: #21131d
    [77, 36, 25], // 2: #4d2419
    [130, 64, 36], // 3: #824024
    [184, 99, 53], // 4: #b86335
    [227, 145, 84], // 5: #e39154
    [62, 68, 89], // 6: #3e4459
    [108, 117, 145], // 7: #6c7591
    [166, 176, 204], // 8: #a6b0cc
    [219, 226, 242], // 9: #dbe2f2
    [26, 13, 28], // 10: #1a0d1c
    [69, 18, 38], // 11: #451226
    [158, 25, 50], // 12: #9e1932
    [232, 56, 76], // 13: #e8384c
    [255, 128, 133], // 14: #ff8085
    [218, 214, 227], // 15: #dad6e3
    [255, 254, 247], // 16: #fffef7
    [255, 216, 51], // 17: #ffd833
    [255, 254, 240], // 18: #fffef0
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const snap = Math.abs(Math.sin(a * 2));
    const open = 7 + Math.round(snap * 8.5);
    const tw = Math.sin(a * 2) * 3.5;

    // Open upper wooden lid angled up-right with iron straps!
    part(() => {
      const ly = 32 - open;
      poly([[11, 32], [47, 32], [53, ly + 4], [15, ly - 5]], [2, 3, 4, 5]);
      line(15, ly - 4, 52, ly + 4, 5);
      poly([[18, 32], [24, 32], [28, ly - 2], [22, ly - 3]], [6, 7, 8, 9]);
      poly([[38, 32], [44, 32], [48, ly + 3], [42, ly + 2]], [6, 7, 8, 9]);
      poly([[14, 32], [49, 32], [51, ly + 6], [16, ly + 1]], [10, 11]);
      for (let i = 0; i < 6; i++) {
        const fx = 18 + i * 5.2;
        const fy = 32 - Math.round((open - 5) * 0.45);
        poly([[fx, fy], [fx + 2, fy + 6], [fx + 4, fy]], [15, 16]);
      }
    });
    // Dark cavernous maw + wicked glowing yellow eyes peeking clearly inside!
    part(() => {
      poly([[12, 31], [52, 31], [52, 41], [12, 41]], [10, 11]);
      oval(28, 34, 3.3, 2.7, [17]);
      oval(40, 34, 3.3, 2.7, [17]);
      px(29, 34, 1); px(41, 34, 1);
      px(27, 33, 18); px(39, 33, 18);
    });
    // Lower chest wooden box with iron straps & lock plate
    part(() => {
      for (let i = 0; i < 6; i++) {
        const fx = 17 + i * 5.2;
        poly([[fx, 41], [fx + 2, 34], [fx + 4, 41]], [15, 16]);
      }
      box(11, 40, 42, 20, [2, 3, 4, 5]);
      line(12, 47, 52, 47, 2);
      line(12, 54, 52, 54, 2);
      box(11, 40, 5, 20, [6, 7, 8, 9]);
      box(48, 40, 5, 20, [6, 7, 8, 9]);
      box(29, 40, 7, 20, [6, 7, 8, 9]);
      box(11, 57, 42, 3, [6, 7, 8]);
      box(30, 42, 5, 6, [7, 8, 9]);
      px(32, 44, 1); px(32, 45, 1);
    });
    // Long thick writhing RED TONGUE curving cleanly out right-down!
    part(() => {
      tube(curve([41, 39], [56, 40 + tw], [60, 55 + tw * 0.6], 9), [4.2, 4.4, 4.2, 3.9, 3.5, 3.1, 2.6, 2.0, 1.4, 0.9], [12, 13, 14]);
      line(43, 40, 56, 47 + tw * 0.5, 12);
    });

    flush();
    return canvas;
  };
})();
return mimicbox_16bit;
},
function(){
const gazer_16bit = (() => {
  // 浮遊魔眼　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [26, 16, 38], // 1: #1a1026
    [56, 26, 89], // 2: #381a59
    [97, 45, 148], // 3: #612d94
    [143, 78, 199], // 4: #8f4ec7
    [196, 140, 242], // 5: #c48cf2
    [212, 207, 230], // 6: #d4cfe6
    [255, 254, 247], // 7: #fffef7
    [140, 17, 43], // 8: #8c112b
    [230, 41, 66], // 9: #e62942
    [255, 122, 128], // 10: #ff7a80
    [35, 18, 51], // 11: #231233
    [82, 37, 117], // 12: #522575
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(a) * 2.8);
    const cx = 34, cy = 34 + bob;
    const blink = t >= 30 && t <= 34;

    // 6 slender undulating radiating tentacles around orb!
    const angles = [-2.5, -1.65, -0.75, 0.75, 1.65, 2.55];
    for (let k = 0; k < angles.length; k++) {
      const ang = angles[k];
      const ph = a * 2 + k * 1.1;
      const sx = cx + Math.cos(ang) * 14;
      const sy = cy + Math.sin(ang) * 13;
      const mx = cx + Math.cos(ang + Math.sin(ph) * 0.25) * 22;
      const my = cy + Math.sin(ang + Math.sin(ph) * 0.25) * 20;
      const ex = cx + Math.cos(ang + Math.cos(ph) * 0.35) * 27;
      const ey = cy + Math.sin(ang + Math.cos(ph) * 0.35) * 25;
      part(() => {
        tube(curve([sx, sy], [mx, my], [ex, ey], 8), radLerp(2.8, 1.1, 8), [2, 3, 4, 5]);
        // Small glowing red mini-node/eye tip!
        disc(ex, ey, 1.9, [8, 9, 10]);
      });
    }
    // Giant purple spherical body
    part(() => {
      oval(cx, cy, 16.5, 15.8, [2, 3, 4, 5]);
      // Subtle top brow folds
      line(cx - 8, cy - 11, cx + 6, cy - 12, 2);
      line(cx - 12, cy + 8, cx - 7, cy + 12, 2);
    });
    // Huge central RIGHT-FACING EYE with red iris!
    clr();
    const ex = cx + 4, ey = cy;
    if (blink) {
      oval(ex, ey, 10.5, 8.5, [2, 3, 4]);
      line(ex - 9, ey, ex + 9, ey, 1);
      line(ex - 8, ey + 1, ex + 8, ey + 1, 1);
    } else {
      oval(ex, ey, 10.2, 8.8, [6, 7]);
      // Dark crisp eyelid ring
      for (let i = 0; i < 36; i++) {
        const rr = i * Math.PI * 2 / 36;
        px(Math.round(ex + Math.cos(rr) * 10.4), Math.round(ey + Math.sin(rr) * 9.0), 1);
      }
      // Subtle veins
      px(ex - 7, ey - 2, 9); px(ex - 6, ey - 1, 9);
      px(ex - 7, ey + 3, 9);
      // Huge vivid red iris & dark vertical slit pupil!
      oval(ex + 2, ey, 5.2, 5.6, [8, 9, 10]);
      oval(ex + 3, ey, 1.8, 3.8, [1]);
      // Crisp bright specular highlight
      oval(ex - 1, ey - 3, 1.8, 1.6, [7]);
    }
    merge();

    flush();
    return canvas;
  };
})();
return gazer_16bit;
},
function(){
const wraith_16bit = (() => {
  // レイス　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [14, 14, 24], // 1: #0e0e18
    [31, 34, 48], // 2: #1f2230
    [54, 59, 82], // 3: #363b52
    [86, 93, 122], // 4: #565d7a
    [130, 138, 173], // 5: #828aad
    [16, 16, 26], // 6: #10101a
    [24, 92, 212], // 7: #185cd4
    [64, 180, 255], // 8: #40b4ff
    [168, 242, 255], // 9: #a8f2ff
    [255, 255, 255], // 10: #ffffff
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(a) * 3.0);
    const sw = Math.sin(a - 0.7) * 4.5;

    // Flowing tattered robe & smoky frayed hem! (100% opaque dithered taper!)
    part(() => {
      poly([
        [30, 23 + bob], [45, 23 + bob], [49, 41 + bob],
        [45 + sw * 0.4, 58 + bob], [41 + sw * 0.6, 51 + bob],
        [37 + sw * 0.7, 62 + bob], [31 + sw * 0.8, 52 + bob],
        [24 + sw, 61 + bob], [21 + sw * 0.7, 50 + bob],
        [15 + sw * 0.9, 55 + bob], [22, 39 + bob]
      ], [2, 3, 4, 5], ditherTex(0.14));
      // Stippled fading wispy smoke pixels beneath tattered hem (alpha=255!)
      for (let i = 0; i < 6; i++) {
        const tx = 18 + i * 5 + Math.round(sw * (0.4 + i * 0.1));
        const ty = 59 + bob + ((i + t) % 4);
        px(tx, ty, 2);
      }
      // Draped robe arms reaching forward subtly (NO weapon!)
      poly([[40, 28 + bob], [55, 34 + bob], [50, 42 + bob], [38, 36 + bob]], [2, 3, 4, 5]);
      // Spectral bony/wispy fingertip
      line(55, 34 + bob, 59, 35 + bob, 4);
      line(54, 37 + bob, 58, 39 + bob, 4);
    });
    // Pointed draped hood facing right!
    part(() => {
      poly([
        [18, 17 + bob], [26, 9 + bob], [41, 10 + bob],
        [49, 20 + bob], [47, 30 + bob], [28, 30 + bob], [23, 22 + bob]
      ], [2, 3, 4, 5]);
      // Deep pitch-black hollow hood interior
      oval(42, 22 + bob, 5.8, 6.2, [6]);
    });
    // Twin piercing glowing blue eyes inside dark void!
    clr();
    const gl = Math.sin(a * 2) > 0 ? 10 : 9;
    px(40, 21 + bob, 7); px(41, 21 + bob, 8); px(42, 21 + bob, gl);
    px(45, 21 + bob, 8); px(46, 21 + bob, gl);
    px(41, 22 + bob, 7); px(45, 22 + bob, 7);
    merge();

    flush();
    return canvas;
  };
})();
return wraith_16bit;
},
function(){
const banshee_16bit = (() => {
  // バンシー　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [24, 26, 46], // 1: #181a2e
    [90, 109, 156], // 2: #5a6d9c
    [142, 166, 217], // 3: #8ea6d9
    [194, 216, 247], // 4: #c2d8f7
    [235, 245, 255], // 5: #ebf5ff
    [124, 140, 181], // 6: #7c8cb5
    [184, 200, 232], // 7: #b8c8e8
    [227, 236, 252], // 8: #e3ecfc
    [255, 255, 255], // 9: #ffffff
    [25, 28, 51], // 10: #191c33
    [46, 56, 94], // 11: #2e385e
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.round(Math.sin(a) * 2.8);
    const sw = Math.sin(a - 0.6) * 4.5;
    const wail = Math.max(0, Math.sin(a * 2));

    // Wild flowing wavy silver-white ghostly hair locks!
    part(() => {
      tube(curve([37, 14 + bob], [22, 12 + bob + sw * 0.4], [12 - sw * 0.8, 22 + bob], 8), [4.8, 5.2, 5.2, 4.8, 4.2, 3.2, 2.2, 1.2, 0.7], [6, 7, 8, 9]);
      tube(curve([33, 18 + bob], [19, 24 + bob], [14 - sw * 0.7, 39 + bob], 8), [4.4, 4.8, 4.8, 4.2, 3.6, 2.8, 2.0, 1.1, 0.6], [6, 7, 8, 9]);
      tube(curve([31, 13 + bob], [25, 6 + bob], [18 - sw * 0.5, 11 + bob], 6), [3.4, 3.6, 3.2, 2.4, 1.6, 1.0, 0.6], [7, 8, 9]);
    });
    // Pale flowing tattered ghost dress
    part(() => {
      poly([
        [31, 28 + bob], [42, 28 + bob], [46, 45 + bob],
        [44 + sw * 0.4, 59 + bob], [38 + sw * 0.5, 55 + bob],
        [33 + sw * 0.7, 62 + bob], [26 + sw * 0.6, 56 + bob],
        [20 + sw * 0.9, 60 + bob], [25, 42 + bob]
      ], [2, 3, 4, 5], ditherTex(0.08));
      // Raised slender ghostly arm reaching out
      tube([[41, 30 + bob], [51, 32 + bob], [55, 28 + bob]], [2.4, 1.9, 1.6], [2, 3, 4, 5]);
    });
    // Pale ghostly head + floating bangs
    part(() => {
      oval(38, 21 + bob, 7.0, 6.8, [3, 4, 5, 9]);
      poly([[31, 18 + bob], [34, 11 + bob], [44, 12 + bob], [46, 17 + bob], [41, 16 + bob], [36, 18 + bob]], [6, 7, 8, 9]);
    });
    // Hollow dark eyes & wailing mouth opening/closing!
    clr();
    oval(42, 20 + bob, 1.6, 2.2, [10]);
    oval(36, 21 + bob, 1.4, 2.0, [10]);
    const mh = 1 + Math.round(wail * 2.5);
    oval(41, 25 + bob, 2.0, mh, [10, 11]);
    merge();
    // Near arm lifted mournfully
    part(() => {
      tube([[33, 30 + bob], [29, 37 + bob], [38, 39 + bob]], [2.5, 2.0, 1.7], [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return banshee_16bit;
},
function(){
const ghoul_16bit = (() => {
  // グール　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [24, 28, 26], // 1: #181c1a
    [62, 74, 65], // 2: #3e4a41
    [95, 112, 94], // 3: #5f705e
    [134, 153, 125], // 4: #86997d
    [181, 199, 167], // 5: #b5c7a7
    [61, 45, 41], // 6: #3d2d29
    [102, 74, 62], // 7: #664a3e
    [148, 110, 89], // 8: #946e59
    [158, 24, 43], // 9: #9e182b
    [240, 50, 66], // 10: #f03242
    [255, 128, 128], // 11: #ff8080
    [212, 210, 199], // 12: #d4d2c7
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const sy = Math.round(sw * 1.4);
    const hy = Math.round(Math.sin(a + 0.6) * 1.8);
    const armSw = Math.round(Math.sin(a - 0.5) * 3.5);

    // Far gaunt clawed arm reaching right!
    part(() => {
      tube([[42, 30 + sy], [52 - armSw * 0.4, 34 + sy], [57 - armSw, 42 + sy]], [3.2, 2.4, 2.0], [2, 3, 4]);
      line(57 - armSw, 42 + sy, 62 - armSw, 45 + sy, 12);
      line(56 - armSw, 44 + sy, 60 - armSw, 48 + sy, 12);
    });
    // Thin bent undead legs
    part(() => {
      tube([[37, 46], [41, 55], [40, 62]], [3.5, 2.6, 2.2], [2, 3, 4]);
      oval(43, 63, 4.2, 2.2, [2, 3, 4]);
      tube([[28, 46], [24, 55], [27, 62]], [3.8, 2.8, 2.4], [2, 3, 4, 5]);
      oval(30, 63, 4.5, 2.4, [2, 3, 4, 5]);
    });
    // Hunched gaunt torso (ribs hinted!) + torn cloth rags
    part(() => {
      oval(33, 35 + sy, 10.5, 11.2, [2, 3, 4, 5]);
      // Subtle bony rib creases
      line(34, 33 + sy, 41, 33 + sy, 2);
      line(35, 36 + sy, 41, 36 + sy, 2);
      line(36, 39 + sy, 40, 39 + sy, 2);
      // Torn cloth wrap
      poly([[24, 44], [42, 44], [41, 54], [35, 50], [31, 55], [25, 51], [23, 53]], [6, 7, 8]);
    });
    // Forward-craning gaunt ghoul head + glowing red eyes + jagged teeth!
    part(() => {
      oval(42, 23 + hy, 7.6, 6.8, [2, 3, 4, 5]);
      // Sparse wild tufts
      poly([[36, 18 + hy], [33, 14 + hy], [38, 16 + hy], [40, 12 + hy], [42, 16 + hy]], [6, 7]);
      // Jaw & grimace
      line(41, 27 + hy, 48, 27 + hy, 1);
      px(42, 26 + hy, 12); px(45, 26 + hy, 12); px(47, 26 + hy, 12);
    });
    clr();
    eye(45, 22 + hy, 2, 2, 10, 11, 0, 1, false, 1);
    merge();
    // Near long clawed arm swinging!
    part(() => {
      tube([[29, 32 + sy], [34 + armSw * 0.5, 42 + sy], [42 + armSw, 45 + sy]], [3.4, 2.5, 2.1], [2, 3, 4, 5]);
      line(42 + armSw, 45 + sy, 47 + armSw, 48 + sy, 12);
      line(41 + armSw, 47 + sy, 45 + armSw, 51 + sy, 12);
    });

    flush();
    return canvas;
  };
})();
return ghoul_16bit;
},
function(){
const skeletonarcher_16bit = (() => {
  // 骸骨弓兵　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [28, 24, 36], // 1: #1c1824
    [126, 128, 153], // 2: #7e8099
    [181, 184, 204], // 3: #b5b8cc
    [224, 227, 240], // 4: #e0e3f0
    [255, 254, 247], // 5: #fffef7
    [35, 74, 49], // 6: #234a31
    [56, 120, 70], // 7: #387846
    [98, 176, 104], // 8: #62b068
    [82, 44, 27], // 9: #522c1b
    [135, 76, 43], // 10: #874c2b
    [194, 121, 72], // 11: #c27948
    [176, 186, 201], // 12: #b0bac9
    [232, 238, 245], // 13: #e8eef5
    [255, 68, 68], // 14: #ff4444
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const draw = Math.sin(a) * 0.5 + 0.5;
    const pull = Math.round(draw * 5.0);
    const nod = Math.round(Math.sin(a - 0.4) * 1.6);

    // Curved wooden bow held out in far left hand!
    part(() => {
      tube(curve([48, 17], [59, 33], [48, 49], 10), radLerp(1.6, 1.6, 10), [9, 10, 11]);
    });
    // Bowstring pulled back dynamically!
    clr();
    line(48, 17, 45 - pull, 33, 13);
    line(45 - pull, 33, 48, 49, 13);
    merge();
    // Bone legs & feet
    part(() => {
      tube([[37, 45], [39, 54], [40, 62]], [2.2, 1.8, 1.8], [2, 3, 4, 5]);
      box(39, 62, 6, 3, [3, 4, 5]);
      tube([[30, 45], [28, 54], [27, 62]], [2.2, 1.8, 1.8], [2, 3, 4, 5]);
      box(26, 62, 6, 3, [3, 4, 5]);
      // Pelvis bone
      oval(33, 45, 5.5, 3.2, [2, 3, 4, 5]);
    });
    // Exposed bone ribcage & spine!
    part(() => {
      tube([[33, 27], [33, 43]], [2.1, 2.0], [2, 3, 4, 5]);
      oval(33, 32, 6.2, 2.0, [2, 3, 4, 5]);
      oval(33, 36, 5.6, 1.8, [2, 3, 4, 5]);
      oval(33, 40, 4.6, 1.6, [2, 3, 4]);
    });
    // Tattered green ranger cloak & hood draped over back!
    part(() => {
      poly([[29, 25], [19, 36], [15, 48], [23, 46], [28, 51], [31, 37]], [6, 7, 8]);
      // Far arm extending forward holding bow grip
      tube([[38, 29], [48, 33], [56, 33]], [1.9, 1.6, 1.6], [2, 3, 4, 5]);
      disc(56, 33, 2.1, [3, 4, 5]);
    });
    // White skull facing right + tattered green hood!
    part(() => {
      oval(35, 19 + nod, 6.8, 6.4, [2, 3, 4, 5]);
      poly([[33, 24 + nod], [41, 23 + nod], [40, 27 + nod], [33, 27 + nod]], [2, 3, 4]);
      oval(38, 19 + nod, 2.0, 2.0, [1]);
      px(38, 19 + nod, 14);
      px(35, 25 + nod, 1); px(37, 25 + nod, 1); px(39, 25 + nod, 1);
      // Hood pulled over top/back of skull
      poly([
        [20, 20 + nod], [28, 10 + nod], [41, 11 + nod], [43, 16 + nod],
        [33, 15 + nod], [29, 23 + nod], [26, 26 + nod]
      ], [6, 7, 8]);
    });
    // Wooden arrow nocked & drawn back in near hand!
    part(() => {
      line(37 - pull, 33, 59 - pull * 0.5, 33, 10);
      line(37 - pull, 32, 41 - pull, 32, 13);
      line(37 - pull, 34, 41 - pull, 34, 13);
      // Steel arrowhead
      poly([[58 - pull * 0.5, 31], [63 - pull * 0.5, 33], [58 - pull * 0.5, 35]], [12, 13]);
      // Near bone arm pulling bowstring back!
      tube([[30, 29], [28 - pull * 0.5, 35], [38 - pull, 33]], [2.0, 1.7, 1.7], [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return skeletonarcher_16bit;
},
function(){
const skeletonknight_16bit = (() => {
  // 骸骨騎士　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [28, 22, 34], // 1: #1c1622
    [130, 131, 153], // 2: #828399
    [184, 186, 209], // 3: #b8bad1
    [226, 228, 240], // 4: #e2e4f0
    [255, 254, 247], // 5: #fffef7
    [82, 86, 105], // 6: #525669
    [130, 135, 158], // 7: #82879e
    [186, 192, 214], // 8: #bac0d6
    [230, 235, 247], // 9: #e6ebf7
    [110, 58, 40], // 10: #6e3a28
    [158, 89, 59], // 11: #9e593b
    [92, 24, 36], // 12: #5c1824
    [158, 38, 54], // 13: #9e2636
    [214, 69, 82], // 14: #d64552
    [255, 46, 66], // 15: #ff2e42
    [255, 223, 92], // 16: #ffdf5c
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const raise = Math.round(sw * 2.5);
    const cw = Math.sin(a - 0.8) * 4.5;

    // Tattered swaying crimson cape
    part(() => {
      poly([
        [31, 25], [16, 34], [10 - cw * 0.6, 54], [18 - cw * 0.4, 58],
        [24, 53], [30, 58], [36, 42]
      ], [12, 13, 14]);
    });
    // Far round shield arm held forward-right
    part(() => {
      tube([[42, 30], [49, 34]], [2.2, 2.0], [2, 3, 4]);
    });
    // Bone legs + iron greaves/boots
    part(() => {
      tube([[38, 46], [40, 54], [41, 61]], [2.4, 2.2, 2.2], [2, 3, 4, 5]);
      poly([[38, 59], [46, 59], [48, 64], [38, 64]], [6, 7, 8]);
      tube([[29, 46], [27, 54], [26, 61]], [2.4, 2.2, 2.2], [2, 3, 4, 5]);
      poly([[24, 59], [33, 59], [35, 64], [24, 64]], [6, 7, 8]);
    });
    // Ribbed armored chestplate + bone pelvis
    part(() => {
      poly([[26, 26], [44, 26], [42, 46], [28, 46]], [6, 7, 8, 9]);
      line(28, 32, 42, 32, 10);
      oval(36, 36, 3.2, 1.8, [11]);
      box(26, 44, 18, 3, [10, 11]);
    });
    // Rusted silver helmet over white skull with glowing red eyes!
    part(() => {
      oval(36, 19, 7.6, 7.0, [2, 3, 4, 5]);
      poly([[33, 24], [42, 23], [41, 27], [34, 27]], [2, 3, 4]);
      oval(39, 19, 2.2, 2.2, [1]);
      px(39, 19, Math.sin(a * 2) > 0 ? 16 : 15);
      px(35, 25, 1); px(37, 25, 1); px(39, 25, 1);
      // Rusted dome helmet with cheekguard
      poly([[28, 19], [28, 12], [36, 9], [44, 12], [44, 17], [33, 17], [30, 22]], [6, 7, 8, 9]);
      px(33, 12, 10); px(34, 13, 11);
      // Noseguard
      box(41, 14, 2, 4, [6, 7, 8]);
    });
    // Round wooden/iron shield held on left (far) side!
    part(() => {
      oval(49, 39, 7.5, 9.2, [6, 7, 8, 9]);
      oval(49, 39, 4.5, 5.8, [12, 13]);
      disc(49, 39, 2.0, [8, 9]);
    });
    // Raised iron sword held in near (right) bone hand!
    part(() => {
      const sx = 28, sy = 36 + raise;
      // Sword blade angling forward-up-right!
      poly([[sx - 2, sy - 4], [sx + 1, sy - 7], [sx + 25, sy - 21 - raise], [sx + 29, sy - 20 - raise], [sx + 26, sy - 16 - raise]], [6, 7, 8, 9]);
      line(sx + 1, sy - 5, sx + 26, sy - 19 - raise, 9);
      // Crossguard & hilt
      line(sx - 4, sy - 8, sx + 4, sy - 1, 10);
      line(sx - 3, sy - 7, sx + 5, sy, 11);
      // Near pauldron + bone arm holding hilt
      oval(26, 29, 5.2, 4.2, [6, 7, 8, 9]);
      tube([[25, 33], [23, 39 + raise * 0.4], [28, 36 + raise]], [2.2, 1.9, 1.9], [2, 3, 4, 5]);
      disc(29, 36 + raise, 2.3, [3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return skeletonknight_16bit;
},
function(){
const goblinsentry_16bit = (() => {
  // ゴブリン斥候　12fps・36コマ
  const S = 68;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [28, 29, 26], // 1: #1c1d1a
    [35, 77, 40], // 2: #234d28
    [60, 133, 56], // 3: #3c8538
    [104, 189, 77], // 4: #68bd4d
    [168, 227, 109], // 5: #a8e36d
    [66, 38, 27], // 6: #42261b
    [117, 70, 43], // 7: #75462b
    [171, 109, 66], // 8: #ab6d42
    [124, 80, 44], // 9: #7c502c
    [181, 123, 70], // 10: #b57b46
    [117, 124, 148], // 11: #757c94
    [184, 192, 212], // 12: #b8c0d4
    [235, 240, 247], // 13: #ebf0f7
    [255, 221, 51], // 14: #ffdd33
    [255, 254, 240], // 15: #fffef0
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bounce = Math.round(Math.max(0, Math.sin(a * 2)) * 2.4);
    const earTw = Math.round(Math.sin(a * 2 + 0.7) * 1.4);
    const spLift = Math.round(Math.sin(a * 2) * 2.0);
    const blink = t >= 26 && t <= 28;

    // Back crouching leg
    part(() => {
      tube([[36, 46 + bounce], [41, 52 + bounce], [39, 57]], [3.4, 2.5, 2.2], [2, 3, 4]);
      oval(41, 58, 4.0, 2.2, [2, 3, 4]);
    });
    // Near crouching leg
    part(() => {
      tube([[28, 46 + bounce], [23, 52 + bounce], [26, 58]], [3.8, 2.8, 2.4], [2, 3, 4, 5]);
      oval(28, 59, 4.4, 2.4, [2, 3, 4, 5]);
    });
    // Brown leather tunic torso
    part(() => {
      oval(33, 41 + bounce, 8.2, 8.2, [6, 7, 8]);
      box(25, 42 + bounce, 16, 3, [6, 7]);
      px(36, 43 + bounce, 12);
    });
    // Far green arm holding short wooden spear at hip!
    part(() => {
      tube([[40, 36 + bounce], [45, 41 + bounce]], [2.5, 2.0], [2, 3, 4]);
      // Short wooden spear angling forward-up-right!
      line(18, 48 + bounce - spLift, 54, 34 + bounce + spLift, 9);
      line(18, 47 + bounce - spLift, 54, 33 + bounce + spLift, 10);
      poly([[52, 31 + bounce + spLift], [61, 31 + bounce + spLift], [54, 37 + bounce + spLift]], [11, 12, 13]);
    });
    // Goblin head + pointed ears + brown leather hood!
    part(() => {
      // Far pointy ear sticking right
      poly([[40, 22 + bounce], [50, 20 + bounce + earTw], [42, 26 + bounce]], [2, 3, 4]);
      oval(34, 26 + bounce, 8.8, 7.6, [2, 3, 4, 5]);
      // Long goblin hooked nose
      poly([[41, 25 + bounce], [47, 27 + bounce], [41, 29 + bounce]], [3, 4, 5]);
      line(38, 30 + bounce, 43, 30 + bounce, 1);
      px(41, 29 + bounce, 15);
      // Brown leather hood covering top & back of head
      poly([[22, 26 + bounce], [26, 16 + bounce], [39, 16 + bounce], [42, 21 + bounce], [33, 21 + bounce], [28, 28 + bounce]], [6, 7, 8]);
      // Signature long pointed goblin ear sticking out left-up!
      poly([[27, 24 + bounce], [14, 19 + bounce - earTw], [25, 29 + bounce]], [2, 3, 4, 5]);
    });
    clr();
    eye(39, 25 + bounce, 3, 2, 14, 15, 0, 1, blink, 1);
    merge();
    // Near green arm gripping shaft!
    part(() => {
      tube([[29, 37 + bounce], [27, 42 + bounce], [35, 42 + bounce]], [2.7, 2.2, 2.0], [2, 3, 4, 5]);
      disc(36, 42 + bounce, 2.2, [3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return goblinsentry_16bit;
},
function(){
const goblinshaman_16bit = (() => {
  // ゴブリン呪術師　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [29, 22, 36], // 1: #1d1624
    [35, 77, 40], // 2: #234d28
    [60, 133, 56], // 3: #3c8538
    [104, 189, 77], // 4: #68bd4d
    [168, 227, 109], // 5: #a8e36d
    [62, 28, 92], // 6: #3e1c5c
    [108, 46, 156], // 7: #6c2e9c
    [163, 82, 224], // 8: #a352e0
    [140, 136, 153], // 9: #8c8899
    [204, 201, 214], // 10: #ccc9d6
    [255, 253, 245], // 11: #fffdf5
    [82, 45, 26], // 12: #522d1a
    [143, 82, 46], // 13: #8f522e
    [30, 112, 232], // 14: #1e70e8
    [98, 200, 255], // 15: #62c8ff
    [212, 248, 255], // 16: #d4f8ff
    [255, 255, 255], // 17: #ffffff
    [158, 27, 51], // 18: #9e1b33
    [230, 60, 76], // 19: #e63c4c
    [255, 221, 51], // 20: #ffdd33
  ];

  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  const px = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) lay[iy * S + ix] = c;
  };
  const erase = (x, y) => {
    const ix = x | 0, iy = y | 0;
    if (ix >= 0 && ix < S && iy >= 0 && iy < S) lay[iy * S + ix] = 0;
  };
  const clr = () => lay.fill(0);
  const merge = () => {
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const seal = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const sealIn = (oc = 1) => {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (lay[i]) continue;
        if (grid[i] && (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S])) grid[i] = oc;
      }
    }
    for (let i = 0; i < S * S; i++) if (lay[i]) grid[i] = lay[i];
    lay.fill(0);
  };
  const part = (fn, oc = 1) => { lay.fill(0); fn(); seal(oc); };
  const tone = (ramp, d) => {
    const n = ramp.length;
    if (n === 1) return ramp[0];
    if (n === 2) return d > 0.05 ? ramp[1] : ramp[0];
    if (n === 3) return d > 0.2 ? ramp[2] : (d > -0.28 ? ramp[1] : ramp[0]);
    return d > 0.56 ? ramp[3] : (d > 0.12 ? ramp[2] : (d > -0.34 ? ramp[1] : ramp[0]));
  };
  const oval = (cx, cy, rx, ry, ramp, tex) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) {
          let d = nx * -0.52 + ny * -0.78;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const carveOval = (cx, cy, rx, ry) => {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / Math.max(0.5, ry);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / Math.max(0.5, rx);
        if (nx * nx + ny * ny <= 1.0) erase(x, y);
      }
    }
  };
  const box = (x, y, w, h, ramp, hor) => {
    const x0 = Math.round(x), y0 = Math.round(y), rw = Math.round(w), rh = Math.round(h);
    for (let j = 0; j < rh; j++) {
      for (let i = 0; i < rw; i++) {
        const u = hor ? (i / Math.max(1, rw - 1)) : (j / Math.max(1, rh - 1));
        const d = 0.55 - u * 1.1;
        px(x0 + i, y0 + j, tone(ramp, d));
      }
    }
  };
  const disc = (cx, cy, r, ramp, tex) => oval(cx, cy, r, r, ramp, tex);
  const seg = (ax, ay, bx, by, ra, rb, ramp, tex) => {
    const len = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.ceil(len * 2));
    const ux = len > 0.01 ? -(by - ay) / len : 0;
    const uy = len > 0.01 ? (bx - ax) / len : -1;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = ax + (bx - ax) * u;
      const cy = ay + (by - ay) * u;
      const r = ra + (rb - ra) * u;
      const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(S - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(S - 1, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          if (dx * dx + dy * dy <= r * r + 0.2) {
            const rr = Math.max(0.5, r);
            const pr = (dx * ux + dy * uy) / rr;
            const normL = (ux * -0.52 + uy * -0.78) * pr + 0.22 * (1 - Math.abs(pr));
            const topL = (dx * -0.52 + dy * -0.78) / rr;
            let d = topL * 0.65 + normL * 0.45;
            if (tex) d += tex(x, y, u, pr);
            px(x, y, tone(ramp, d));
          }
        }
      }
    }
  };
  const tube = (pts, rads, ramp, tex) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, ramp, tex);
    }
  };
  const carveTube = (pts, rads) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        carveOval(ax + (bx - ax) * u, ay + (by - ay) * u, ra + (rb - ra) * u, ra + (rb - ra) * u);
      }
    }
  };
  const curve = (p0, p1, p2, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  };
  const radLerp = (a, b, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  };
  const poly = (pts, ramp, tex) => {
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const rx = Math.max(1, (maxX - minX) * 0.5), ry = Math.max(1, (maxY - minY) * 0.5);
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(pts[i][0] + (y + 0.5 - yi) * (pts[j][0] - pts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          let d = nx * -0.46 + ny * -0.76;
          if (tex) d += tex(x, y, nx, ny);
          px(x, y, tone(ramp, d));
        }
      }
    }
  };
  const line = (x0, y0, x1, y1, c) => {
    let a = Math.round(x0), b = Math.round(y0);
    const e = Math.round(x1), f = Math.round(y1);
    const dx = Math.abs(e - a), sx = a < e ? 1 : -1;
    const dy = -Math.abs(f - b), sy = b < f ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(a, b, c);
      if (a === e && b === f) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  };
  const stamp = (ox, oy, rows, map) => {
    const bx = Math.round(ox), by = Math.round(oy);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) px(bx + i, by + j, c);
      }
    }
  };
  const eye = (cx, cy, w, h, iris, glint, scl, oc, blink, brow) => {
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    if (blink) {
      for (let i = -1; i <= w; i++) px(x0 + i, Math.round(cy), oc);
      return;
    }
    for (let j = -1; j <= h; j++) {
      for (let i = -1; i <= w; i++) {
        const corner = (i === -1 || i === w) && (j === -1 || j === h);
        if (corner) continue;
        const edge = i === -1 || i === w || j === -1 || j === h;
        px(x0 + i, y0 + j, edge ? oc : (scl || iris));
      }
    }
    if (scl) {
      const px0 = x0 + (w >= 3 ? 1 : 0);
      for (let j = 0; j < h; j++) {
        for (let i = px0; i < x0 + w; i++) px(i, y0 + j, iris);
      }
      if (w >= 3 && h >= 2) px(x0 + w - 1, y0 + h - 1, oc);
    }
    if (glint) px(x0, y0, glint);
    if (brow === 1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i >= w - 1 ? 1 : 0), oc);
    } else if (brow === -1) {
      for (let i = -1; i <= w; i++) px(x0 + i, y0 - 1 + (i <= 0 ? 1 : 0), oc);
    }
  };
  const flame = (cx, cy, w, h, ramp, phase) => {
    const hh = Math.max(2, h);
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (w * 0.55);
      const rw = Math.max(0.6, w * Math.pow(1 - u, 0.72) * (1 + 0.14 * Math.sin(phase * 1.7 + u * 4)));
      const x0 = Math.round(cx + sway - rw), x1 = Math.round(cx + sway + rw);
      const y = Math.round(cy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (cx + sway)) / Math.max(0.5, rw);
        const heat = (1 - u) * 0.7 + (1 - d) * 0.65 - 0.35;
        px(x, y, tone(ramp, heat));
      }
    }
  };
  const scaleTex = (amp = 0.22) => (x, y) => (((x + ((y >> 1) & 1) * 2) & 3) === 0 && (y & 1) === 0 ? -amp : ((x & 3) === 2 && (y & 1) === 1 ? amp * 0.6 : 0));
  const furTex = (amp = 0.18) => (x, y) => ((((x * 3 + y * 5) & 7) === 0) ? -amp : ((((x * 5 + y * 3) & 7) === 1) ? amp * 0.5 : 0));
  const ditherTex = (amp = 0.14) => (x, y) => (((x + y) & 1) ? amp : -amp);
  const flush = () => {
    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
      const o = i * 4;
      if (!c) { data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const lift = Math.round(Math.max(0, sw) * 4.5);
    const fw = Math.sin(a * 2) * 2.5;
    const glow = Math.sin(a * 2) > 0;

    // Legs & feet
    part(() => {
      tube([[37, 47], [39, 55], [40, 61]], [3.3, 2.6, 2.2], [2, 3, 4]);
      oval(42, 62, 4.0, 2.2, [2, 3, 4]);
      tube([[28, 47], [26, 55], [27, 61]], [3.5, 2.7, 2.3], [2, 3, 4, 5]);
      oval(29, 62, 4.2, 2.3, [2, 3, 4, 5]);
    });
    // Body + purple shaman loincloth + bone necklace
    part(() => {
      oval(33, 41, 8.5, 8.2, [2, 3, 4, 5]);
      poly([[24, 44], [42, 44], [43, 53], [36, 50], [32, 54], [25, 50]], [6, 7, 8]);
      // Bone necklace beads
      px(30, 35, 11); px(33, 36, 11); px(36, 36, 11); px(39, 35, 11);
    });
    // Swaying hood feathers behind head
    part(() => {
      poly([[26, 18], [18 - fw, 10], [23, 20]], [18, 19]);
      poly([[29, 17], [24 - fw, 6], [28, 17]], [18, 19, 20]);
    });
    // Wooden shaman staff with SKULL & glowing blue magic aura behind skull!
    part(() => {
      const sy = 20 - lift;
      tube([[51, 61 - lift * 0.5], [51, sy]], [1.8, 1.8], [12, 13]);
      // Magic blue glow halo drawn behind skull
      if (glow) {
        oval(51, sy - 4, 8.8, 8.2, [14, 15, 16]);
      } else {
        oval(51, sy - 4, 6.8, 6.4, [14, 15]);
      }
      // Far green arm holding staff
      tube([[40, 37], [46, 39 - lift * 0.5], [51, 38 - lift * 0.6]], [2.5, 2.0, 2.0], [2, 3, 4]);
    });
    // Crisp white bone skull cleanly sealed ON TOP of blue aura!
    part(() => {
      const sy = 20 - lift;
      oval(51, sy - 4, 4.6, 4.2, [9, 10, 11]);
      box(49, sy - 1, 5, 2, [9, 10, 11]);
      oval(49, sy - 4, 1.2, 1.3, [1]);
      oval(53, sy - 4, 1.2, 1.3, [1]);
      px(49, sy - 4, 15); px(53, sy - 4, 16);
      px(50, sy, 1); px(52, sy, 1);
    });
    // Goblin head + pointed ears + bone-ornamented shaman hood!
    part(() => {
      poly([[40, 22], [49, 20], [41, 26]], [2, 3, 4]);
      oval(34, 26, 8.6, 7.6, [2, 3, 4, 5]);
      poly([[41, 25], [47, 27], [41, 29]], [3, 4, 5]);
      poly([[24, 27], [26, 15], [39, 15], [42, 20], [31, 21], [27, 28]], [6, 7, 8]);
      // Small bone horn ornament on hood brow
      poly([[38, 17], [43, 12], [40, 19]], [9, 10, 11]);
      poly([[26, 24], [15, 21], [25, 29]], [2, 3, 4, 5]);
    });
    clr();
    eye(39, 25, 3, 2, 20, 11, 0, 1, false, 1);
    merge();
    // Near arm gestured
    part(() => {
      tube([[28, 37], [24, 42], [30, 44]], [2.5, 2.1, 1.9], [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return goblinshaman_16bit;
}
]);
