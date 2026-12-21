window.pixelBatch("2411-16bit",[
function(){
const dullahan_16bit = (() => {
  // デュラハン　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [18, 16, 31], // 1: #12101f
    [35, 36, 54], // 2: #232436
    [60, 62, 89], // 3: #3c3e59
    [94, 98, 135], // 4: #5e6287
    [143, 150, 189], // 5: #8f96bd
    [31, 73, 120], // 6: #1f4978
    [48, 116, 168], // 7: #3074a8
    [90, 164, 207], // 8: #5aa4cf
    [24, 85, 201], // 9: #1855c9
    [62, 166, 255], // 10: #3ea6ff
    [155, 238, 255], // 11: #9beeff
    [255, 255, 255], // 12: #ffffff
    [20, 31, 56], // 13: #141f38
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
    const sy = Math.round(sw * 1.2);
    const cw = Math.sin(a - 0.9) * 4.2;

    part(() => {
      poly([
        [33, 28 + sy], [17, 36], [11 - cw * 0.6, 56], [20 - cw * 0.4, 60],
        [29, 55], [38, 60], [44, 40]
      ], [6, 7, 8]);
    });
    part(() => {
      box(40, 48, 7, 12, [2, 3, 4]);
      poly([[39, 59], [49, 59], [51, 64], [39, 64]], [2, 3, 4]);
    });
    part(() => {
      box(27, 48, 8, 12, [2, 3, 4, 5]);
      poly([[26, 59], [37, 59], [39, 64], [25, 64]], [2, 3, 4, 5]);
    });
    part(() => {
      oval(48, 30 + sy, 4.8, 4.2, [2, 3, 4]);
      tube([[48, 34 + sy], [53, 42 + sy], [52, 48 + sy]], [3.8, 3.2, 2.9], [2, 3, 4]);
      disc(52, 49 + sy, 3.2, [2, 3, 4]);
    });
    part(() => {
      poly([[25, 28 + sy], [48, 28 + sy], [43, 46 + sy], [30, 46 + sy]], [2, 3, 4, 5]);
      oval(37, 28 + sy, 7.2, 3, [2, 3, 4, 5]);
      oval(37, 28 + sy, 4.8, 1.8, [13]);
      line(37, 31 + sy, 37, 42 + sy, 10);
      box(27, 45, 19, 4, [2, 3, 4]);
    });
    // Roaring blue ghostly flame at headless neck stump!
    part(() => {
      flame(37, 28 + sy, 7.0, 18 + Math.sin(a * 2) * 2.5, [9, 10, 11, 12], a * 3);
      flame(32, 28 + sy, 3.2, 11 + Math.cos(a * 2) * 2, [9, 10, 11], a * 3 + 1.5);
      flame(42, 28 + sy, 3.0, 12 + Math.sin(a * 2 + 1) * 2, [9, 10, 11], a * 3 + 3);
    });
    // Clearly knight-helmet shaped glowing head held under arm!
    part(() => {
      const hx = 43, hy = 40 + sy;
      poly([[hx - 5, hy - 6], [hx + 1, hy - 12], [hx + 5, hy - 6]], [9, 10, 11]);
      poly([[hx - 6, hy + 4], [hx - 6, hy - 4], [hx, hy - 8], [hx + 7, hy - 5], [hx + 7, hy + 4], [hx + 2, hy + 7], [hx - 4, hy + 6]], [4, 5, 11, 12]);
      box(hx, hy - 2, 7, 3, [1]);
      px(hx + 2, hy - 1, 10); px(hx + 3, hy - 1, 12); px(hx + 5, hy - 1, 11); px(hx + 6, hy - 1, 12);
      line(hx + 2, hy + 3, hx + 6, hy + 3, 1);
      px(hx + 3, hy + 5, 1); px(hx + 5, hy + 5, 1);
    });
    part(() => {
      oval(24, 30 + sy, 6.2, 5.2, [2, 3, 4, 5]);
      tube([[24, 35 + sy], [27, 45 + sy], [40, 47 + sy]], [4.1, 3.6, 3.2], [2, 3, 4, 5]);
      disc(42, 47 + sy, 3.3, [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return dullahan_16bit;
},
function(){
const harpy_16bit = (() => {
  // ハーピー　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [37, 23, 40], // 1: #251728
    [78, 42, 30], // 2: #4e2a1e
    [125, 70, 46], // 3: #7d462e
    [181, 110, 64], // 4: #b56e40
    [227, 162, 97], // 5: #e3a261
    [140, 81, 54], // 6: #8c5136
    [198, 125, 84], // 7: #c67d54
    [239, 177, 130], // 8: #efb182
    [255, 224, 186], // 9: #ffe0ba
    [158, 104, 28], // 10: #9e681c
    [223, 165, 46], // 11: #dfa52e
    [255, 224, 102], // 12: #ffe066
    [255, 248, 173], // 13: #fff8ad
    [130, 24, 43], // 14: #82182b
    [204, 45, 67], // 15: #cc2d43
    [255, 111, 120], // 16: #ff6f78
    [35, 33, 54], // 17: #232136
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

    const flap = Math.sin(a * 2);
    const bob = Math.round(-Math.cos(a * 2) * 2.5) + 4;
    const wy = Math.round(flap * 7.0);
    const sway = Math.sin(a * 2 - 0.8) * 2.5;
    const blink = t >= 34 && t <= 36;

    // Far wing sweeping wide
    part(() => {
      poly([
        [38, 30 + bob], [48, 18 + bob + wy * 0.75], [60, 14 + bob + wy],
        [62, 20 + bob + wy * 0.9], [56, 24 + bob + wy * 0.7],
        [58, 28 + bob + wy * 0.55], [50, 31 + bob + wy * 0.4], [42, 35 + bob]
      ], [2, 3, 4]);
      line(45, 29 + bob + wy * 0.3, 57, 19 + bob + wy * 0.8, 2);
    });
    // Fan tail feathers
    part(() => {
      poly([
        [27, 43 + bob], [14 + sway, 49 + bob], [17 + sway, 53 + bob],
        [22 + sway, 54 + bob], [29 + sway * 0.5, 50 + bob], [33, 45 + bob]
      ], [2, 3, 4, 5]);
      line(27, 44 + bob, 17 + sway, 51 + bob, 2);
      line(29, 45 + bob, 22 + sway, 52 + bob, 2);
    });
    // Avian golden talon legs
    part(() => {
      tube([[36, 44 + bob], [39 + sway * 0.4, 51 + bob], [42 + sway * 0.6, 56 + bob]], [2.5, 1.8, 1.5], [10, 11, 12]);
      poly([[39 + sway * 0.6, 56 + bob], [47 + sway * 0.6, 58 + bob], [42 + sway * 0.6, 60 + bob]], [10, 11, 12]);
      oval(32, 43 + bob, 4.4, 4.5, [2, 3, 4, 5]);
      tube([[31, 47 + bob], [32 + sway * 0.5, 54 + bob], [34 + sway * 0.7, 58 + bob]], [2.6, 1.8, 1.5], [10, 11, 12]);
      poly([[30 + sway * 0.7, 58 + bob], [39 + sway * 0.7, 59 + bob], [33 + sway * 0.7, 62 + bob]], [10, 11, 12]);
    });
    // Graceful bird-woman torso & feathered skirt
    part(() => {
      poly([[31, 29 + bob], [41, 29 + bob], [42, 38 + bob], [30, 38 + bob]], [6, 7, 8, 9]);
      poly([[29, 36 + bob], [43, 36 + bob], [44, 44 + bob], [37, 42 + bob], [33, 45 + bob], [28, 43 + bob]], [2, 3, 4, 5]);
      line(31, 41 + bob, 41, 41 + bob, 5);
    });
    // Curved red feather headdress
    part(() => {
      poly([[36, 16 + bob], [27, 9 + bob], [32, 16 + bob]], [14, 15, 16]);
      poly([[37, 15 + bob], [31, 6 + bob], [35, 14 + bob]], [14, 15, 16]);
      poly([[40, 15 + bob], [39, 7 + bob], [42, 16 + bob]], [14, 15, 16]);
    });
    // Swept golden hair back
    part(() => {
      poly([[33, 18 + bob], [25 - sway * 0.5, 22 + bob], [28 - sway * 0.4, 27 + bob], [35, 25 + bob]], [10, 11, 12]);
    });
    // Cute expressive face + bangs
    part(() => {
      oval(38, 22 + bob, 6.8, 6.4, [6, 7, 8, 9]);
      poly([[31, 21 + bob], [32, 15 + bob], [40, 14 + bob], [45, 17 + bob], [43, 19 + bob], [39, 18 + bob], [35, 20 + bob], [33, 24 + bob]], [10, 11, 12, 13]);
      line(33, 16 + bob, 44, 16 + bob, 15);
      px(41, 25 + bob, 15); px(42, 25 + bob, 15);
    });
    clr();
    eye(41, 22 + bob, 3, 3, 17, 18, 9, 1, blink, 0);
    merge();
    // Dramatic near wing-arm with dark feather scallops
    part(() => {
      poly([
        [33, 31 + bob], [22, 19 + bob + wy * 0.72], [10, 14 + bob + wy],
        [8, 20 + bob + wy * 0.9], [14, 23 + bob + wy * 0.7],
        [10, 27 + bob + wy * 0.55], [18, 30 + bob + wy * 0.4], [28, 35 + bob]
      ], [2, 3, 4, 5]);
      line(28, 29 + bob + wy * 0.3, 12, 19 + bob + wy * 0.85, 2);
      line(28, 32 + bob + wy * 0.25, 14, 25 + bob + wy * 0.65, 2);
      line(30, 28 + bob + wy * 0.4, 15, 16 + bob + wy * 0.9, 5);
    });

    flush();
    return canvas;
  };
})();
return harpy_16bit;
},
function(){
const cyclops_16bit = (() => {
  // サイクロプス　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [35, 27, 38], // 1: #231b26
    [77, 63, 60], // 2: #4d3f3c
    [115, 97, 88], // 3: #736158
    [156, 134, 120], // 4: #9c8678
    [201, 180, 162], // 5: #c9b4a2
    [64, 37, 28], // 6: #40251c
    [110, 63, 40], // 7: #6e3f28
    [158, 98, 61], // 8: #9e623d
    [158, 115, 20], // 9: #9e7314
    [235, 185, 38], // 10: #ebb926
    [255, 240, 107], // 11: #fff06b
    [255, 254, 245], // 12: #fffef5
    [140, 87, 34], // 13: #8c5722
    [201, 136, 58], // 14: #c9883a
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

    const br = Math.sin(a);
    const sy = Math.round(br * 2.0);
    const armSw = Math.round(Math.sin(a - 0.5) * 2.6);
    const look = Math.round(Math.sin(a * 0.5 + 0.5) * 1.4);
    const blink = t >= 26 && t <= 31;
    const halfBlink = t === 25 || t === 32;

    part(() => {
      tube([[46, 30 + sy], [54 - armSw * 0.5, 40 + sy], [55 - armSw, 50 + sy]], [5.8, 5.2, 4.8], [2, 3, 4]);
      disc(55 - armSw, 52 + sy, 5.4, [2, 3, 4]);
    });
    part(() => {
      tube([[40, 48], [42, 57], [43, 62]], [6.2, 5.2, 4.6], [2, 3, 4]);
      oval(46, 63, 6, 3.2, [2, 3, 4]);
      tube([[28, 48], [26, 57], [25, 62]], [6.6, 5.5, 4.8], [2, 3, 4, 5]);
      oval(28, 63, 6.2, 3.4, [2, 3, 4, 5]);
    });
    part(() => {
      oval(35, 35 + sy, 15.5, 13.5, [2, 3, 4, 5]);
      oval(33, 33 + sy, 6.5, 4.2, [3, 4, 5]);
      oval(43, 33 + sy, 5.2, 3.8, [2, 3, 4]);
      line(38, 37 + sy, 38, 44 + sy, 2);
      line(24, 27 + sy, 44, 46, 6);
      line(25, 27 + sy, 45, 46, 7);
    });
    part(() => {
      poly([[22, 45], [47, 45], [48, 52], [21, 52]], [6, 7, 8]);
      poly([[29, 49], [42, 49], [40, 58], [30, 58]], [6, 7, 8]);
      box(22, 45, 25, 3, [6, 7, 8]);
      box(35, 45, 5, 4, [13, 14]);
      px(37, 46, 12);
    });
    part(() => {
      oval(37, 20 + sy, 11.2, 10, [2, 3, 4, 5]);
      disc(27, 21 + sy, 2.8, [2, 3, 4]);
      line(36, 26 + sy, 46, 26 + sy, 1);
      px(38, 25 + sy, 12); px(42, 25 + sy, 12); px(45, 25 + sy, 12);
      oval(44, 22 + sy, 2.3, 1.8, [2, 3]);
    });
    clr();
    const ey = 17 + sy;
    if (blink) {
      box(35, ey, 11, 2, [1]);
      line(36, ey + 2, 44, ey + 2, 2);
    } else {
      const h = halfBlink ? 2 : 4;
      oval(40.5, ey, 5.2, h, [1, 10, 11]);
      for (let ang = 0; ang < 24; ang++) {
        const rr = ang * Math.PI * 2 / 24;
        px(Math.round(40.5 + Math.cos(rr) * 5.6), Math.round(ey + Math.sin(rr) * (h + 0.6)), 1);
      }
      box(41 + look, ey - Math.floor(h * 0.6), 2, Math.max(2, h), [1]);
      px(38, ey - 1, 12); px(39, ey - 1, 12);
    }
    box(35, ey - 5, 11, 2, [6, 7]);
    merge();
    part(() => {
      oval(21, 31 + sy, 7.2, 6.4, [2, 3, 4, 5]);
      tube([[20, 35 + sy], [17 + armSw * 0.5, 45 + sy], [19 + armSw, 53 + sy]], [5.9, 5.2, 4.9], [2, 3, 4, 5]);
      disc(20 + armSw, 55 + sy, 5.4, [2, 3, 4, 5]);
      px(18 + armSw, 56 + sy, 1); px(21 + armSw, 56 + sy, 1);
    });

    flush();
    return canvas;
  };
})();
return cyclops_16bit;
},
function(){
const troll_16bit = (() => {
  // トロール　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [29, 33, 29], // 1: #1d211d
    [53, 74, 46], // 2: #354a2e
    [82, 112, 63], // 3: #52703f
    [120, 158, 82], // 4: #789e52
    [168, 204, 120], // 5: #a8cc78
    [69, 53, 40], // 6: #453528
    [107, 83, 59], // 7: #6b533b
    [150, 118, 83], // 8: #967653
    [158, 152, 144], // 9: #9e9890
    [219, 214, 204], // 10: #dbd6cc
    [255, 252, 245], // 11: #fffcf5
    [255, 223, 59], // 12: #ffdf3b
    [255, 254, 240], // 13: #fffef0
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

    const br = Math.sin(a);
    const sy = Math.round(br * 1.9);
    const armSw = Math.round(Math.sin(a - 0.5) * 3.8);
    const blink = t >= 34 && t <= 36;
    const tex = furTex(0.2);

    part(() => {
      tube([[44, 30 + sy], [52 - armSw * 0.5, 42 + sy], [55 - armSw, 54 + sy]], [4.8, 4.2, 4.5], [2, 3, 4], tex);
      disc(55 - armSw, 56 + sy, 4.6, [2, 3, 4]);
    });
    part(() => {
      tube([[37, 48], [39, 57], [40, 62]], [5.4, 4.4, 4], [2, 3, 4]);
      oval(43, 63, 5.2, 2.8, [2, 3, 4]);
      tube([[25, 48], [23, 57], [22, 62]], [5.8, 4.8, 4.2], [2, 3, 4, 5]);
      oval(25, 63, 5.5, 3, [2, 3, 4, 5]);
    });
    part(() => {
      oval(31, 35 + sy, 15, 13.5, [2, 3, 4, 5], tex);
      oval(27, 25 + sy, 10, 7.5, [2, 3, 4, 5], tex);
      // Mossy tufts along hunched back
      poly([[19, 25 + sy], [22, 18 + sy], [26, 22 + sy], [29, 17 + sy], [33, 22 + sy]], [3, 4, 5]);
      oval(38, 41 + sy * 0.6, 10, 8, [3, 4, 5], tex);
      poly([[20, 47], [44, 47], [42, 54], [35, 52], [30, 56], [23, 52], [19, 53]], [6, 7, 8]);
    });
    part(() => {
      oval(44, 28 + sy, 9.0, 7.6, [2, 3, 4, 5], tex);
      oval(52, 27 + sy, 3.8, 2.8, [2, 3, 4]);
      poly([[37, 25 + sy], [30, 27 + sy], [36, 30 + sy]], [2, 3, 4]);
      poly([[39, 32 + sy], [54, 32 + sy], [53, 36 + sy], [40, 36 + sy]], [2, 3, 4]);
      line(41, 32 + sy, 52, 32 + sy, 1);
      poly([[46, 32 + sy], [47, 26 + sy], [49, 32 + sy]], [9, 10, 11]);
      poly([[51, 32 + sy], [53, 25 + sy], [54, 32 + sy]], [9, 10, 11]);
    });
    clr();
    eye(47, 24 + sy, 3, 2, 12, 13, 0, 1, blink, 1);
    merge();
    part(() => {
      oval(23, 31 + sy, 6.2, 5.5, [2, 3, 4, 5], tex);
      tube([[21, 35 + sy], [17 + armSw * 0.6, 46 + sy], [22 + armSw, 57 + sy]], [5.2, 4.6, 4.8], [2, 3, 4, 5], tex);
      disc(23 + armSw, 58 + sy, 5.2, [2, 3, 4, 5]);
      px(21 + armSw, 59 + sy, 1); px(24 + armSw, 59 + sy, 1);
    });

    flush();
    return canvas;
  };
})();
return troll_16bit;
},
function(){
const imp_16bit = (() => {
  // インプ　12fps・36コマ
  const S = 68;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [29, 18, 33], // 1: #1d1221
    [110, 22, 40], // 2: #6e1628
    [176, 36, 56], // 3: #b02438
    [230, 66, 74], // 4: #e6424a
    [255, 140, 120], // 5: #ff8c78
    [35, 28, 48], // 6: #231c30
    [61, 49, 82], // 7: #3d3152
    [100, 82, 130], // 8: #645282
    [158, 139, 118], // 9: #9e8b76
    [224, 211, 188], // 10: #e0d3bc
    [255, 253, 242], // 11: #fffdf2
    [255, 217, 51], // 12: #ffd933
    [255, 254, 245], // 13: #fffef5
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

    const flap = Math.sin(a * 3);
    const bob = Math.round(-Math.cos(a * 3) * 3.0);
    const wy = Math.round(flap * 7.5);
    const tailWag = Math.sin(a * 2) * 5.5;
    const blink = t >= 22 && t <= 24;

    // Far bat wing
    part(() => {
      poly([
        [36, 31 + bob], [48, 17 + bob + wy], [57, 19 + bob + wy * 0.9],
        [51, 26 + bob + wy * 0.6], [47, 29 + bob + wy * 0.4], [41, 34 + bob]
      ], [6, 7, 8]);
    });
    // Long mischievous arrow-tipped tail
    part(() => {
      const tx = 14, ty = 43 + bob + tailWag;
      tube(curve([28, 43 + bob], [19, 52 + bob], [tx, ty], 10), radLerp(2.1, 1.3, 10), [2, 3, 4, 5]);
      // Classic spade/arrow tail tip
      poly([
        [tx - 6, ty - 2 + tailWag * 0.2], [tx - 1, ty - 5],
        [tx + 2, ty + 1], [tx - 2, ty + 5]
      ], [2, 3, 4, 5]);
    });
    // Cute dangling bent legs
    part(() => {
      tube([[36, 44 + bob], [39, 50 + bob], [42, 54 + bob]], [2.5, 1.9, 1.6], [2, 3, 4]);
      oval(43, 55 + bob, 2.5, 1.8, [2, 3, 4]);
      tube([[31, 44 + bob], [28, 51 + bob], [31, 56 + bob]], [2.7, 2, 1.7], [2, 3, 4, 5]);
      oval(33, 56 + bob, 2.6, 1.8, [2, 3, 4, 5]);
    });
    // Far little hand waving (NO pitchfork!)
    part(() => {
      tube([[39, 34 + bob], [45, 36 + bob], [47, 32 + bob]], [2.2, 1.7, 1.5], [2, 3, 4]);
      disc(47, 31 + bob, 2, [2, 3, 4]);
    });
    // Compact red torso
    part(() => {
      oval(34, 38 + bob, 7.2, 7.6, [2, 3, 4, 5]);
      oval(36, 40 + bob, 4.4, 4.2, [4, 5]);
    });
    // Big cute-mischievous head + pointed ears
    part(() => {
      // Back horn
      poly([[38, 17 + bob], [43, 9 + bob], [42, 18 + bob]], [9, 10, 11]);
      // Near pointed ear
      poly([[27, 24 + bob], [19, 20 + bob], [26, 28 + bob]], [2, 3, 4, 5]);
      oval(34, 24 + bob, 9.2, 8.2, [2, 3, 4, 5]);
      // Front horn
      poly([[31, 17 + bob], [26, 8 + bob], [34, 15 + bob]], [9, 10, 11]);
      // Grinning toothy smirk
      line(34, 28 + bob, 41, 27 + bob, 1);
      px(36, 29 + bob, 11); px(40, 28 + bob, 11);
    });
    // Bright mischievous yellow eyes
    clr();
    eye(39, 23 + bob, 3, 3, 12, 13, 0, 1, blink, 1);
    eye(32, 23 + bob, 2, 3, 12, 13, 0, 1, blink, -1);
    merge();
    // Near scalloped black bat wing (beating busily!)
    part(() => {
      poly([
        [31, 32 + bob], [17, 16 + bob + wy], [7, 21 + bob + wy * 0.95],
        [12, 26 + bob + wy * 0.7], [10, 31 + bob + wy * 0.5],
        [18, 31 + bob + wy * 0.45], [19, 36 + bob + wy * 0.3], [27, 36 + bob]
      ], [6, 7, 8]);
      line(28, 31 + bob, 14, 20 + bob + wy * 0.8, 8);
    });
    // Near arm playful pose
    part(() => {
      tube([[29, 35 + bob], [24, 41 + bob], [29, 43 + bob]], [2.2, 1.8, 1.6], [2, 3, 4, 5]);
      disc(30, 43 + bob, 2, [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return imp_16bit;
},
function(){
const kobold_16bit = (() => {
  // コボルト　12fps・36コマ
  const S = 68;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [37, 23, 40], // 1: #251728
    [82, 35, 26], // 2: #52231a
    [135, 61, 41], // 3: #873d29
    [196, 99, 59], // 4: #c4633b
    [237, 160, 107], // 5: #eda06b
    [140, 96, 66], // 6: #8c6042
    [204, 158, 118], // 7: #cc9e76
    [247, 222, 194], // 8: #f7dec2
    [56, 34, 27], // 9: #38221b
    [102, 60, 40], // 10: #663c28
    [153, 96, 63], // 11: #99603f
    [223, 176, 56], // 12: #dfb038
    [255, 240, 138], // 13: #fff08a
    [35, 33, 54], // 14: #232136
    [255, 210, 76], // 15: #ffd24c
    [255, 254, 240], // 16: #fffef0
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

    const bounce = Math.round(Math.max(0, Math.sin(a * 2)) * 2.2);
    const tw = Math.sin(a * 3) * 5.2;
    const earTw = (t >= 8 && t <= 14) ? Math.round(Math.sin((t - 8) * Math.PI / 6) * 2.2) : 0;
    const blink = t >= 26 && t <= 28;
    const fur = furTex(0.16);

    // Wagging bushy fox-like dog tail
    part(() => {
      tube(curve([24, 43 + bounce], [14, 42 + bounce + tw * 0.4], [10, 31 + bounce + tw], 7), radLerp(3.6, 1.8, 7), [2, 3, 4, 5], fur);
    });
    // Back crouching leg
    part(() => {
      tube([[37, 45 + bounce], [42, 51 + bounce], [39, 57]], [3.8, 2.8, 2.4], [2, 3, 4]);
      oval(41, 58, 4.2, 2.4, [2, 3, 4]);
    });
    // Near crouching leg
    part(() => {
      oval(28, 46 + bounce, 5.2, 5.0, [2, 3, 4, 5], fur);
      tube([[27, 49 + bounce], [22, 54 + bounce], [26, 58]], [3.8, 2.8, 2.4], [2, 3, 4, 5]);
      oval(29, 59, 4.5, 2.5, [2, 3, 4, 5]);
    });
    // Far poised clawed hand (NO weapon!)
    part(() => {
      tube([[41, 35 + bounce], [47, 39 + bounce], [50, 37 + bounce]], [2.7, 2.2, 2], [2, 3, 4]);
      disc(51, 37 + bounce, 2.3, [2, 3, 4]);
    });
    // Compact crouching body & pale chest
    part(() => {
      oval(33, 40 + bounce, 8.8, 8.2, [2, 3, 4, 5], fur);
      oval(37, 41 + bounce, 4.6, 5.4, [6, 7, 8]);
      // Leather waist belt + cute belt pouch on hip!
      box(25, 42 + bounce, 17, 3, [9, 10, 11]);
      poly([[22, 43 + bounce], [30, 43 + bounce], [31, 50 + bounce], [21, 50 + bounce]], [9, 10, 11]);
      px(26, 46 + bounce, 13);
    });
    // Pointy ears & canine head
    part(() => {
      // Far ear
      poly([[39, 18 + bounce], [43, 8 + bounce + earTw], [45, 19 + bounce]], [2, 3, 4]);
      // Head
      oval(36, 24 + bounce, 9.2, 8.2, [2, 3, 4, 5], fur);
      // Dog snout pointing right
      poly([[40, 22 + bounce], [53, 24 + bounce], [51, 29 + bounce], [39, 29 + bounce]], [6, 7, 8]);
      // Cute dark button nose
      oval(52, 25 + bounce, 1.8, 1.5, [1]);
      line(43, 28 + bounce, 49, 28 + bounce, 1);
      px(48, 29 + bounce, 16);
      // Near pointed twitching ear!
      poly([[29, 20 + bounce], [24 - earTw, 8 + bounce], [35, 16 + bounce]], [2, 3, 4, 5]);
      poly([[29, 18 + bounce], [26 - earTw * 0.6, 11 + bounce], [32, 16 + bounce]], [7, 8]);
    });
    clr();
    eye(42, 22 + bounce, 3, 3, 15, 16, 14, 1, blink, 0);
    merge();
    // Near poised arm (NO weapon!)
    part(() => {
      tube([[29, 36 + bounce], [25, 41 + bounce], [32, 43 + bounce]], [2.9, 2.3, 2.1], [2, 3, 4, 5], fur);
      disc(34, 43 + bounce, 2.4, [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return kobold_16bit;
},
function(){
const lizardman_16bit = (() => {
  // リザードマン　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [24, 33, 31], // 1: #18211f
    [22, 66, 52], // 2: #164234
    [36, 117, 72], // 3: #247548
    [66, 171, 89], // 4: #42ab59
    [130, 217, 108], // 5: #82d96c
    [143, 114, 36], // 6: #8f7224
    [212, 180, 62], // 7: #d4b43e
    [250, 226, 117], // 8: #fae275
    [30, 94, 97], // 9: #1e5e61
    [56, 161, 150], // 10: #38a196
    [124, 230, 207], // 11: #7ce6cf
    [66, 41, 28], // 12: #42291c
    [115, 71, 44], // 13: #73472c
    [163, 107, 67], // 14: #a36b43
    [255, 207, 51], // 15: #ffcf33
    [255, 254, 240], // 16: #fffef0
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

    const br = Math.sin(a);
    const sy = Math.round(br * 1.2);
    const puff = Math.max(0, Math.sin(a * 2)) * 2.2;
    const tw = Math.sin(a) * 4.5;
    const blink = t >= 32 && t <= 34;
    const sc = scaleTex(0.2);

    // Thick lizard tail sweeping left-up
    part(() => {
      tube(curve([26, 46], [13, 48 + tw * 0.4], [8, 35 + tw], 9), radLerp(5.8, 1.5, 9), [2, 3, 4, 5], sc);
    });
    // Back leg
    part(() => {
      tube([[39, 47], [43, 55], [42, 62]], [4.5, 3.3, 2.8], [2, 3, 4], sc);
      poly([[40, 62], [50, 63], [46, 65], [40, 64]], [2, 3, 4]);
    });
    // Near sturdy leg
    part(() => {
      oval(28, 48, 5.8, 6.2, [2, 3, 4, 5], sc);
      tube([[27, 52], [25, 59], [28, 63]], [4.4, 3.2, 2.8], [2, 3, 4, 5], sc);
      poly([[25, 62], [35, 63], [31, 65], [25, 65]], [2, 3, 4, 5]);
    });
    // Far muscular arm (NO weapon!)
    part(() => {
      tube([[43, 30 + sy], [50, 36 + sy], [53, 42 + sy]], [3.6, 3.0, 2.6], [2, 3, 4], sc);
      disc(53, 43 + sy, 3.2, [2, 3, 4]);
    });
    // Dorsal crest spikes behind neck & back
    part(() => {
      for (let i = 0; i < 5; i++) {
        const dy = 14 + i * 7 + sy;
        const dx = 31 - (i > 2 ? 2 : 0);
        poly([[dx, dy], [dx - 7, dy - 2], [dx - 2, dy + 5]], [9, 10, 11]);
      }
    });
    // Lizard warrior torso + yellow plated belly
    part(() => {
      oval(35, 36 + sy, 10.5, 11.8, [2, 3, 4, 5], sc);
      oval(39, 37 + sy, 5.8, 9.2, [6, 7, 8]);
      for (let y = 30; y <= 44; y += 4) line(34, y + sy, 43, y + sy, 6);
      // Leather belt + buckle
      box(25, 44, 20, 4, [12, 13, 14]);
      box(37, 43, 5, 6, [6, 7, 8]);
    });
    // Reptile head + breathing throat pouch!
    part(() => {
      oval(39, 19 + sy, 8.2, 6.8, [2, 3, 4, 5], sc);
      // Puffing yellow throat sac!
      oval(41, 25 + sy + puff * 0.4, 5.2 + puff * 0.6, 3.2 + puff * 0.8, [6, 7, 8]);
      // Snout projecting right
      poly([[42, 15 + sy], [56, 17 + sy], [55, 22 + sy], [42, 23 + sy]], [2, 3, 4, 5], sc);
      // Lower jaw
      poly([[42, 22 + sy], [53, 22 + sy], [51, 25 + sy], [42, 25 + sy]], [6, 7, 8]);
      px(53, 18 + sy, 1);
      line(45, 22 + sy, 54, 22 + sy, 1);
      px(48, 22 + sy, 16); px(52, 22 + sy, 16);
    });
    clr();
    eye(44, 17 + sy, 3, 2, 15, 16, 0, 1, blink, 1);
    merge();
    // Near arm clenched fist (NO weapon!)
    part(() => {
      oval(28, 31 + sy, 4.8, 4.6, [2, 3, 4, 5], sc);
      tube([[27, 34 + sy], [24, 41 + sy], [29, 45 + sy]], [3.8, 3.2, 2.9], [2, 3, 4, 5], sc);
      disc(30, 46 + sy, 3.4, [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return lizardman_16bit;
},
function(){
const ogre_16bit = (() => {
  // オーガ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [36, 20, 29], // 1: #24141d
    [89, 30, 30], // 2: #591e1e
    [148, 52, 45], // 3: #94342d
    [204, 86, 61], // 4: #cc563d
    [240, 138, 98], // 5: #f08a62
    [56, 40, 34], // 6: #382822
    [97, 72, 57], // 7: #614839
    [143, 110, 86], // 8: #8f6e56
    [140, 136, 158], // 9: #8c889e
    [201, 198, 214], // 10: #c9c6d6
    [255, 253, 245], // 11: #fffdf5
    [31, 28, 46], // 12: #1f1c2e
    [71, 61, 94], // 13: #473d5e
    [255, 218, 51], // 14: #ffda33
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

    const br = Math.sin(a);
    const sy = Math.round(br * 1.8);
    const swell = Math.max(0, br) * 2.2;
    const armSw = Math.round(Math.sin(a - 0.5) * 2.2);
    const blink = t >= 34 && t <= 36;
    const fur = furTex(0.18);

    part(() => {
      tube([[46, 32 + sy], [54 - armSw * 0.4, 40 + sy], [55 - armSw, 49 + sy]], [5.4, 4.8, 4.4], [2, 3, 4]);
      disc(55 - armSw, 51 + sy, 4.9, [2, 3, 4]);
    });
    part(() => {
      tube([[40, 49], [42, 57], [43, 61]], [5.8, 4.8, 4.4], [2, 3, 4]);
      oval(46, 62, 5.6, 3.0, [2, 3, 4]);
      tube([[28, 49], [26, 57], [25, 61]], [6.2, 5.2, 4.6], [2, 3, 4, 5]);
      oval(28, 62, 5.8, 3.2, [2, 3, 4, 5]);
    });
    part(() => {
      oval(35, 37 + sy, 14.5 + swell * 0.6, 11.8, [2, 3, 4, 5]);
      oval(37, 43 + sy * 0.5, 11.5 + swell, 8.0, [3, 4, 5]);
      oval(32, 34 + sy, 6, 4.2, [3, 4, 5]);
      oval(43, 34 + sy, 5, 3.8, [2, 3, 4]);
      line(38, 37 + sy, 38, 44 + sy, 2);
    });
    // Shaggy fur loincloth
    part(() => {
      poly([[21, 47], [48, 47], [49, 55], [43, 53], [38, 57], [32, 54], [27, 57], [20, 54]], [6, 7, 8], fur);
      box(22, 47, 25, 3, [12, 13]);
    });
    // Back horn
    part(() => {
      poly([[42, 17 + sy], [49, 9 + sy], [46, 18 + sy]], [9, 10, 11]);
    });
    // Head + wild dark hair + two white horns + lower tusks
    part(() => {
      oval(36, 23 + sy, 10.6, 9.0, [2, 3, 4, 5]);
      poly([[25, 21 + sy], [24, 13 + sy], [33, 11 + sy], [43, 12 + sy], [45, 16 + sy], [34, 15 + sy], [29, 19 + sy]], [12, 13]);
      // Near horn!
      poly([[31, 16 + sy], [28, 8 + sy], [36, 14 + sy]], [9, 10, 11]);
      // Grumpy wide jaw + tusks
      line(35, 28 + sy, 46, 28 + sy, 1);
      poly([[41, 28 + sy], [42, 24 + sy], [44, 28 + sy]], [9, 10, 11]);
      poly([[45, 28 + sy], [46, 25 + sy], [47, 28 + sy]], [9, 10, 11]);
    });
    clr();
    eye(42, 21 + sy, 3, 2, 14, 15, 0, 1, blink, 1);
    eye(35, 21 + sy, 2, 2, 14, 15, 0, 1, blink, -1);
    merge();
    part(() => {
      oval(22, 33 + sy, 6.8, 5.8, [2, 3, 4, 5]);
      tube([[21, 37 + sy], [18 + armSw * 0.4, 45 + sy], [22 + armSw, 51 + sy]], [5.5, 4.8, 4.5], [2, 3, 4, 5]);
      disc(23 + armSw, 53 + sy, 5.1, [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return ogre_16bit;
},
function(){
const darkelf_16bit = (() => {
  // ダークエルフ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [25, 18, 36], // 1: #191224
    [79, 50, 41], // 2: #4f3229
    [122, 82, 66], // 3: #7a5242
    [168, 120, 96], // 4: #a87860
    [209, 163, 136], // 5: #d1a388
    [126, 133, 163], // 6: #7e85a3
    [179, 186, 214], // 7: #b3bad6
    [223, 227, 242], // 8: #dfe3f2
    [255, 254, 254], // 9: #fffefe
    [45, 27, 64], // 10: #2d1b40
    [84, 44, 120], // 11: #542c78
    [135, 76, 194], // 12: #874cc2
    [190, 140, 240], // 13: #be8cf0
    [38, 34, 56], // 14: #262238
    [230, 62, 98], // 15: #e63e62
    [255, 254, 245], // 16: #fffef5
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
    const hy = Math.round(Math.sin(a - 0.3) * 0.9);
    const hw = sw * 4.5;
    const blink = t >= 30 && t <= 32;

    // Long flowing wavy silver hair back mass!
    part(() => {
      tube(curve([36, 13 + hy], [23 - hw * 0.4, 25 + hy], [19 - hw, 48 + hy], 10), [5.2, 5.8, 6.2, 6.0, 5.6, 5.0, 4.2, 3.2, 2.2, 1.3, 0.8], [6, 7, 8, 9]);
      line(28, 22 + hy, 22 - hw * 0.6, 40 + hy, 6);
    });
    // Fluttering purple waist sash
    part(() => {
      poly([
        [31, 41], [23 - hw * 0.5, 49], [16 - hw * 0.8, 60],
        [24 - hw * 0.5, 61], [31, 51], [36, 43]
      ], [10, 11, 12, 13]);
    });
    // Boots & nimble stance legs
    part(() => {
      tube([[39, 45], [43, 54], [44, 62]], [3.4, 2.7, 2.3], [10, 11, 12]);
      poly([[42, 61], [50, 62], [51, 65], [42, 65]], [10, 11]);
      tube([[32, 45], [29, 54], [28, 62]], [3.6, 2.8, 2.4], [10, 11, 12, 13]);
      poly([[26, 61], [34, 62], [35, 65], [26, 65]], [10, 11]);
    });
    // Far slender arm poised (NO weapon!)
    part(() => {
      tube([[42, 26 + hy], [49, 31 + hy], [52, 28 + hy]], [2.4, 2.0, 1.8], [2, 3, 4]);
      disc(53, 27 + hy, 2, [2, 3, 4]);
    });
    // Purple & black light armor tunic
    part(() => {
      poly([[31, 24 + hy], [43, 24 + hy], [41, 42], [31, 42]], [10, 11, 12, 13]);
      poly([[32, 26 + hy], [43, 26 + hy], [41, 33 + hy], [33, 33 + hy]], [11, 12, 13]);
      box(31, 40, 11, 3, [12, 13]);
      // Front skirt panel
      poly([[33, 43], [42, 43], [44, 52], [32, 52]], [10, 11, 12]);
      line(38, 44, 38, 51, 13);
    });
    // Dark elf head + long sharp pointed ear + silver bangs!
    part(() => {
      oval(38, 17 + hy, 7.0, 6.8, [2, 3, 4, 5]);
      // Signature long pointed dark elf ear sticking left-up!
      poly([[32, 17 + hy], [20, 13 + hy], [26, 19 + hy], [32, 20 + hy]], [2, 3, 4, 5]);
      line(23, 15 + hy, 30, 18 + hy, 2);
      // Silver hair crown & side bangs
      poly([
        [31, 14 + hy], [34, 8 + hy], [43, 9 + hy], [46, 14 + hy],
        [42, 14 + hy], [39, 17 + hy], [35, 13 + hy], [32, 18 + hy]
      ], [6, 7, 8, 9]);
      line(41, 21 + hy, 43, 21 + hy, 2);
    });
    clr();
    eye(41, 17 + hy, 3, 2, 15, 16, 14, 1, blink, 1);
    merge();
    // Near arm with purple bracer (NO weapon!)
    part(() => {
      oval(31, 26 + hy, 3.8, 3.2, [10, 11, 12, 13]);
      tube([[30, 29 + hy], [26, 36 + hy], [33, 40 + hy]], [2.5, 2.1, 1.9], [2, 3, 4, 5]);
      line(30, 38 + hy, 33, 40 + hy, 12);
      disc(34, 40 + hy, 2.1, [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return darkelf_16bit;
},
function(){
const chimera_16bit = (() => {
  // キメラ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [36, 23, 36], // 1: #241724
    [122, 73, 28], // 2: #7a491c
    [181, 116, 44], // 3: #b5742c
    [230, 166, 66], // 4: #e6a642
    [255, 217, 120], // 5: #ffd978
    [77, 38, 23], // 6: #4d2617
    [130, 67, 34], // 7: #824322
    [184, 108, 51], // 8: #b86c33
    [140, 145, 171], // 9: #8c91ab
    [196, 201, 222], // 10: #c4c9de
    [235, 237, 247], // 11: #ebedf7
    [255, 254, 248], // 12: #fffef8
    [25, 77, 54], // 13: #194d36
    [42, 133, 77], // 14: #2a854d
    [84, 196, 108], // 15: #54c46c
    [240, 60, 78], // 16: #f03c4e
    [255, 207, 51], // 17: #ffcf33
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

    const sw1 = Math.sin(a), sw2 = Math.sin(a + Math.PI);
    const lhy = Math.round(sw1 * 1.6);
    const ghy = Math.round(sw2 * 1.8);
    const fur = furTex(0.16);
    const sc = scaleTex(0.2);

    // Writhing green SERPENT TAIL rising on left!
    part(() => {
      const tx = 13 + Math.round(Math.sin(a * 2) * 2.5);
      const ty = 27 + Math.round(Math.cos(a * 2) * 2.2);
      tube(curve([22, 42], [9, 44], [tx, ty], 10), radLerp(3.2, 2.1, 10), [13, 14, 15], sc);
      oval(tx, ty, 4.2, 3.3, [13, 14, 15], sc);
      line(tx - 4, ty, tx - 8, ty + 1, 16);
      px(tx - 2, ty - 1, 17);
    });
    // White GOAT HEAD rising from middle of back!
    part(() => {
      const gx = 32, gy = 20 + ghy;
      tube([[33, 36], [32, 25 + ghy]], [4.4, 3.6], [9, 10, 11, 12]);
      // Curved goat horns
      tube(curve([gx - 1, gy - 4], [gx - 7, gy - 11], [gx - 11, gy - 7], 6), radLerp(2, 0.8, 6), [6, 7, 8]);
      oval(gx, gy, 5.8, 4.6, [9, 10, 11, 12]);
      poly([[gx + 2, gy - 1], [gx + 9, gy + 1], [gx + 8, gy + 4], [gx + 2, gy + 3]], [9, 10, 11, 12]);
      // Goat beard
      poly([[gx + 5, gy + 4], [gx + 7, gy + 9], [gx + 9, gy + 4]], [9, 10, 11]);
      px(gx + 3, gy - 1, 1); px(gx + 2, gy - 1, 17);
    });
    // Back legs
    part(() => {
      tube([[28, 49], [25, 57], [28, 63]], [4.0, 2.9, 2.5], [2, 3, 4]);
      oval(30, 64, 3.6, 2.2, [2, 3, 4]);
      tube([[44, 48], [47, 56], [48, 62]], [3.8, 2.8, 2.4], [2, 3, 4]);
      oval(50, 63, 3.6, 2.2, [2, 3, 4]);
    });
    // Near hind & front lion legs
    part(() => {
      oval(24, 47, 6.2, 6.6, [2, 3, 4, 5], fur);
      tube([[21, 52], [18, 59], [21, 64]], [4.2, 3.0, 2.6], [2, 3, 4, 5]);
      oval(24, 64, 4.4, 2.5, [2, 3, 4, 5]);
    });
    // Ochre lion torso
    part(() => {
      oval(34, 43, 14, 8.8, [2, 3, 4, 5], fur);
      oval(35, 47, 9, 4, [4, 5]);
    });
    part(() => {
      tube([[42, 47], [43, 56], [44, 64]], [4.4, 3.0, 2.7], [2, 3, 4, 5]);
      oval(47, 64, 4.4, 2.5, [2, 3, 4, 5]);
    });
    // Shaggy brown lion mane + fierce lion head!
    part(() => {
      oval(45, 36 + lhy, 9.2, 9.8, [6, 7, 8], fur);
      poly([[37, 30 + lhy], [39, 25 + lhy], [44, 28 + lhy], [48, 25 + lhy], [51, 30 + lhy]], [6, 7, 8]);
      oval(51, 35 + lhy, 7.2, 6.4, [2, 3, 4, 5]);
      poly([[53, 33 + lhy], [61, 35 + lhy], [60, 40 + lhy], [53, 40 + lhy]], [3, 4, 5]);
      px(60, 36 + lhy, 1);
      line(54, 39 + lhy, 59, 39 + lhy, 1);
      px(57, 39 + lhy, 12);
    });
    clr();
    eye(54, 33 + lhy, 3, 2, 17, 18, 0, 1, false, 1);
    merge();

    flush();
    return canvas;
  };
})();
return chimera_16bit;
}
]);
