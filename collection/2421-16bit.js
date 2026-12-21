window.pixelBatch("2421-16bit",[
function(){
const manticore_16bit = (() => {
  // マンティコア　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [28, 18, 30], // 1: #1c121e
    [89, 34, 28], // 2: #59221c
    [148, 58, 43], // 3: #943a2b
    [204, 92, 61], // 4: #cc5c3d
    [240, 144, 98], // 5: #f09062
    [56, 23, 28], // 6: #38171c
    [105, 42, 40], // 7: #692a28
    [158, 71, 58], // 8: #9e473a
    [35, 30, 51], // 9: #231e33
    [60, 52, 87], // 10: #3c3457
    [99, 86, 138], // 11: #63568a
    [122, 24, 71], // 12: #7a1847
    [199, 44, 107], // 13: #c72c6b
    [255, 110, 163], // 14: #ff6ea3
    [255, 223, 51], // 15: #ffdf33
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

    const q = Math.sin(a * 3) * 1.4;
    const sw = Math.sin(a) * 4.5;
    const fur = furTex(0.16);

    // Back bat wing (quivering!)
    part(() => {
      poly([
        [36, 36], [28, 22 + q], [18, 17 + q], [23, 24 + q],
        [20, 29 + q], [29, 30 + q], [39, 36]
      ], [9, 10, 11]);
    });
    // Arching segmented scorpion stinger tail swinging overhead!
    part(() => {
      const tipX = 33 + sw, tipY = 12 + Math.round(Math.abs(sw) * 0.3);
      const pts = curve([18, 43], [4, 24], [tipX, tipY], 10);
      for (let i = 0; i < pts.length - 1; i++) {
        const [x, y] = pts[i];
        disc(x, y, 4.0 - i * 0.16, [2, 3, 4, 5]);
      }
      // Sharp curved purple-crimson venomous stinger!
      poly([
        [tipX - 2, tipY - 3], [tipX + 9, tipY + 1], [tipX - 1, tipY + 4]
      ], [12, 13, 14]);
      px(tipX + 8, tipY + 1, 16);
    });
    // Back crouching legs
    part(() => {
      tube([[29, 50], [27, 57], [30, 62]], [4.2, 3.0, 2.5], [2, 3, 4]);
      oval(32, 62, 4, 2.3, [2, 3, 4]);
      tube([[46, 49], [52, 55], [55, 61]], [4.0, 2.8, 2.4], [2, 3, 4]);
      oval(57, 62, 4, 2.3, [2, 3, 4]);
    });
    // Low crouched red-brown lion torso
    part(() => {
      oval(33, 47, 15.5, 8.8, [2, 3, 4, 5], fur);
      oval(44, 45, 7.6, 7.4, [2, 3, 4, 5]);
    });
    // Near crouching hind & front legs
    part(() => {
      oval(23, 50, 6.2, 6.2, [2, 3, 4, 5], fur);
      oval(22, 62, 5.2, 2.6, [2, 3, 4, 5]);
      tube([[43, 49], [46, 56], [49, 62]], [4.4, 3.1, 2.7], [2, 3, 4, 5]);
      oval(52, 62, 4.6, 2.6, [2, 3, 4, 5]);
    });
    // Dark shaggy mane & horned beast-lion head
    part(() => {
      oval(46, 40, 8.8, 8.6, [6, 7, 8], fur);
      oval(52, 38, 7.2, 6.2, [2, 3, 4, 5]);
      poly([[55, 36], [62, 38], [61, 43], [54, 43]], [3, 4, 5]);
      px(61, 39, 1);
      line(55, 42, 60, 42, 1);
      px(58, 42, 16); px(60, 41, 16);
      // Small ears
      poly([[47, 33], [45, 28], [50, 32]], [2, 3, 4]);
    });
    clr();
    eye(55, 36, 3, 2, 15, 16, 0, 1, false, 1);
    merge();
    // Near black bat wing (scalloped membrane, quivering!)
    part(() => {
      poly([
        [34, 40], [23, 22 - q], [10, 27 - q * 0.8], [16, 31 - q * 0.6],
        [13, 36 - q * 0.4], [22, 36 - q * 0.3], [24, 41], [32, 43]
      ], [9, 10, 11]);
      line(31, 38, 17, 26 - q * 0.6, 11);
    });

    flush();
    return canvas;
  };
})();
return manticore_16bit;
},
function(){
const sphinx_16bit = (() => {
  // スフィンクス　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [35, 24, 36], // 1: #231824
    [122, 75, 31], // 2: #7a4b1f
    [181, 120, 48], // 3: #b57830
    [232, 172, 72], // 4: #e8ac48
    [255, 217, 128], // 5: #ffd980
    [27, 61, 133], // 6: #1b3d85
    [44, 104, 196], // 7: #2c68c4
    [88, 158, 240], // 8: #589ef0
    [158, 104, 22], // 9: #9e6816
    [223, 162, 38], // 10: #dfa226
    [255, 224, 94], // 11: #ffe05e
    [94, 56, 36], // 12: #5e3824
    [143, 93, 62], // 13: #8f5d3e
    [199, 147, 110], // 14: #c7936e
    [35, 33, 54], // 15: #232136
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

    const sw = Math.sin(a);
    const wy = Math.round(sw * 1.4);
    const blink = t >= 26 && t <= 31;
    const fur = furTex(0.14);

    // Gently swaying lion tail curled behind
    part(() => {
      const tw = sw * 3.0;
      tube(curve([20, 50], [9, 46], [11 + tw, 32], 8), radLerp(2.4, 1.5, 8), [2, 3, 4, 5]);
      oval(11 + tw, 31, 3.2, 3.8, [9, 10, 11]);
    });
    // Far extended front paw
    part(() => {
      tube([[43, 52], [53, 57], [60, 58]], [4.0, 3.2, 2.8], [2, 3, 4]);
      oval(61, 59, 4.0, 2.4, [2, 3, 4]);
    });
    // Crouched ochre lion body
    part(() => {
      oval(31, 49, 15.5, 9.2, [2, 3, 4, 5], fur);
      oval(23, 50, 7.8, 7.8, [2, 3, 4, 5], fur);
      // Chest rising upright
      oval(41, 43, 8.2, 9.8, [2, 3, 4, 5], fur);
      // Ornate gold & lapis collar!
      poly([[34, 34], [49, 34], [47, 41], [35, 41]], [9, 10, 11]);
      line(36, 37, 46, 37, 7);
      line(37, 39, 45, 39, 8);
    });
    // Near extended front paw resting forward!
    part(() => {
      tube([[38, 52], [49, 59], [56, 61]], [4.6, 3.6, 3.1], [2, 3, 4, 5]);
      oval(57, 61, 4.6, 2.8, [2, 3, 4, 5]);
    });
    // Folded golden hawk wing along flank (tips gently sway!)
    part(() => {
      poly([
        [37, 42], [27, 37 + wy], [15, 42 + wy], [19, 47 + wy * 0.5],
        [24, 51 + wy * 0.4], [35, 50]
      ], [2, 3, 4, 5]);
      line(33, 42, 18, 43 + wy, 6);
      line(31, 46, 21, 47 + wy * 0.5, 10);
      line(32, 40, 22, 39 + wy, 11);
    });
    // Iconic BLUE & GOLD striped Egyptian nemes headdress!
    part(() => {
      poly([
        [35, 37], [32, 22], [38, 13], [48, 14], [52, 23],
        [48, 36], [42, 32], [39, 38]
      ], [6, 7, 8]);
      // Crisp horizontal gold stripes across nemes
      for (let y = 17; y <= 34; y += 4) line(34, y, 49, y, 10);
      // Uraeus golden cobra crest at brow
      poly([[46, 16], [49, 10], [51, 16]], [10, 11]);
    });
    // Calm regal face facing right
    part(() => {
      oval(45, 25, 6.8, 6.4, [12, 13, 14]);
      px(52, 26, 14);
      line(48, 29, 50, 29, 12);
      // Narrow pharaoh chin beard
      poly([[47, 31], [49, 38], [51, 31]], [6, 7, 8]);
      line(48, 33, 50, 33, 10);
    });
    clr();
    eye(48, 24, 3, 2, 15, 16, 16, 1, blink, 0);
    merge();

    flush();
    return canvas;
  };
})();
return sphinx_16bit;
},
function(){
const cockatrice_16bit = (() => {
  // コカトリス　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [28, 31, 36], // 1: #1c1f24
    [65, 84, 77], // 2: #41544d
    [98, 125, 112], // 3: #627d70
    [140, 168, 148], // 4: #8ca894
    [190, 214, 194], // 5: #bed6c2
    [140, 24, 42], // 6: #8c182a
    [217, 43, 61], // 7: #d92b3d
    [255, 112, 112], // 8: #ff7070
    [158, 108, 28], // 9: #9e6c1c
    [223, 171, 43], // 10: #dfab2b
    [255, 224, 102], // 11: #ffe066
    [126, 79, 40], // 12: #7e4f28
    [181, 123, 66], // 13: #b57b42
    [224, 176, 114], // 14: #e0b072
    [255, 223, 51], // 15: #ffdf33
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

    const peck = Math.round(Math.max(0, Math.sin(a * 2)) * 3.8);
    const flap = Math.sin(a * 3) * 4.5;
    const tw = Math.sin(a) * 3.5;
    const blink = t >= 34 && t <= 36;
    const sc = scaleTex(0.2);

    // Long scaled serpent tail curving left-up!
    part(() => {
      tube(curve([29, 44], [11, 46 + tw * 0.4], [11, 24 + tw], 10), radLerp(4.4, 1.3, 10), [2, 3, 4, 5], sc);
      poly([[11, 24 + tw], [7, 19 + tw], [15, 21 + tw]], [6, 7, 8]);
    });
    // Back chicken leg
    part(() => {
      tube([[38, 49], [41, 56], [42, 62]], [2.5, 1.8, 1.5], [9, 10, 11]);
      poly([[39, 62], [48, 63], [44, 65], [39, 64]], [9, 10, 11]);
    });
    // Near chicken leg
    part(() => {
      oval(32, 48, 4.4, 4.8, [2, 3, 4, 5]);
      tube([[32, 52], [32, 59], [34, 63]], [2.6, 1.8, 1.6], [9, 10, 11]);
      poly([[31, 63], [41, 64], [36, 65], [30, 65]], [9, 10, 11]);
    });
    // Plump monster rooster torso
    part(() => {
      oval(35, 42, 10.5, 9.2, [2, 3, 4, 5], furTex(0.14));
      oval(40, 41, 5.5, 6.8, [12, 13, 14]);
    });
    // Far small gray-green dragon wing
    part(() => {
      poly([[39, 36], [48, 24 + flap], [54, 29 + flap], [46, 37]], [2, 3, 4]);
    });
    // Neck & rooster head (pecks forward-back!)
    part(() => {
      tube([[41, 36], [44 + peck, 25]], [4.8, 3.8], [2, 3, 4, 5]);
      // Red rooster wattle under chin!
      oval(49 + peck, 28, 2.2, 3.4, [6, 7, 8]);
      // Red comb spikes!
      poly([[40 + peck, 19], [37 + peck, 11], [43 + peck, 15], [45 + peck, 9], [49 + peck, 14], [52 + peck, 11], [50 + peck, 19]], [6, 7, 8]);
      oval(45 + peck, 22, 6.6, 5.8, [2, 3, 4, 5]);
    });
    // Sharp golden beak
    part(() => {
      poly([[50 + peck, 20], [59 + peck, 22], [58 + peck, 25], [50 + peck, 25]], [9, 10, 11]);
      line(51 + peck, 23, 57 + peck, 23, 1);
    });
    clr();
    eye(47 + peck, 21, 2, 2, 15, 16, 0, 1, blink, 1);
    merge();
    // Near scalloped dragon wing fluttering!
    part(() => {
      poly([
        [34, 38], [23, 25 - flap], [14, 30 - flap * 0.8], [19, 34 - flap * 0.6],
        [17, 39 - flap * 0.4], [25, 40 - flap * 0.2], [32, 43]
      ], [2, 3, 4, 5]);
      line(31, 37, 19, 30 - flap * 0.6, 2);
    });

    flush();
    return canvas;
  };
})();
return cockatrice_16bit;
},
function(){
const behemoth_16bit = (() => {
  // ベヒーモス　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [26, 20, 36], // 1: #1a1424
    [56, 46, 71], // 2: #382e47
    [88, 75, 110], // 3: #584b6e
    [128, 112, 156], // 4: #80709c
    [176, 160, 204], // 5: #b0a0cc
    [41, 32, 54], // 6: #292036
    [70, 57, 89], // 7: #463959
    [110, 92, 135], // 8: #6e5c87
    [140, 134, 150], // 9: #8c8696
    [201, 196, 209], // 10: #c9c4d1
    [255, 253, 245], // 11: #fffdf5
    [255, 68, 68], // 12: #ff4444
    [255, 216, 77], // 13: #ffd84d
    [255, 254, 245], // 14: #fffef5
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
    const hy = Math.round(br * 2.6);
    const sy = Math.round(Math.sin(a - 0.3) * 1.4);
    const tw = Math.round(Math.sin(a * 2) * 2.8);

    // Stubby thick wagging tail
    part(() => {
      tube([[15, 41], [8, 45 + tw * 0.4], [7, 50 + tw]], [3.6, 2.5, 1.8], [2, 3, 4]);
    });
    // Back pillar legs
    part(() => {
      box(22, 48, 8, 14, [2, 3, 4]);
      box(43, 48, 8, 14, [2, 3, 4]);
      oval(26, 62, 5.2, 2.4, [6, 7, 8]);
      oval(47, 62, 5.2, 2.4, [6, 7, 8]);
    });
    // Dorsal row of jagged bone spikes along colossus spine!
    part(() => {
      poly([[19, 32 + sy], [17, 22 + sy], [24, 29 + sy]], [9, 10, 11]);
      poly([[26, 28 + sy], [27, 17 + sy], [33, 26 + sy]], [9, 10, 11]);
      poly([[34, 27 + sy], [37, 16 + sy], [42, 26 + sy]], [9, 10, 11]);
    });
    // Massive armored purple-gray torso
    part(() => {
      oval(33, 40 + sy, 19.5, 13.5, [2, 3, 4, 5]);
      // Layered carapace hide bands
      oval(25, 36 + sy, 9, 7.5, [6, 7, 8]);
      oval(36, 35 + sy, 11, 8.5, [6, 7, 8]);
      oval(46, 38 + sy, 8.5, 9, [2, 3, 4, 5]);
    });
    // Near pillar legs (rounded organic joints)
    part(() => {
      tube([[20, 48], [20, 61]], [5.2, 4.6], [2, 3, 4, 5]);
      oval(21, 63, 5.8, 2.8, [9, 10, 11]);
      tube([[42, 48], [42, 61]], [5.4, 4.8], [2, 3, 4, 5]);
      oval(42, 63, 6.2, 2.8, [9, 10, 11]);
    });
    // Heavy lowered head with giant curved tusks!
    part(() => {
      oval(52, 40 + hy, 10.2, 9.2, [2, 3, 4, 5]);
      // Brow armor plate
      poly([[45, 34 + hy], [56, 30 + hy], [61, 37 + hy], [47, 39 + hy]], [6, 7, 8]);
      // Heavy snout
      oval(58, 43 + hy, 6.2, 4.8, [2, 3, 4, 5]);
      px(62, 41 + hy, 1);
      line(54, 46 + hy, 62, 46 + hy, 1);
    });
    // Giant ivory tusks curving forward-up!
    part(() => {
      tube(curve([54, 45 + hy], [64, 48 + hy], [67, 35 + hy], 8), radLerp(3.3, 0.9, 8), [9, 10, 11]);
    });
    clr();
    eye(54, 37 + hy, 3, 2, 12, 14, 0, 1, false, 1);
    merge();

    flush();
    return canvas;
  };
})();
return behemoth_16bit;
},
function(){
const leviathan_16bit = (() => {
  // リヴァイアサン　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [18, 25, 46], // 1: #12192e
    [19, 52, 110], // 2: #13346e
    [30, 92, 176], // 3: #1e5cb0
    [56, 150, 224], // 4: #3896e0
    [122, 208, 255], // 5: #7ad0ff
    [39, 107, 120], // 6: #276b78
    [66, 184, 199], // 7: #42b8c7
    [168, 248, 255], // 8: #a8f8ff
    [94, 117, 158], // 9: #5e759e
    [176, 200, 237], // 10: #b0c8ed
    [232, 244, 255], // 11: #e8f4ff
    [255, 221, 56], // 12: #ffdd38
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

    const sc = scaleTex(0.2);

    // S-curve undulating spine traveling head -> tail!
    const pts = [];
    const rads = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = 51 - u * 37;
      const base = 24 + u * 24 + Math.sin(u * Math.PI * 2.2) * 12;
      const wave = Math.sin(a * 2 - u * 5.2) * (1.6 + u * 2.4);
      pts.push([x, base + wave]);
      rads.push(4.8 - u * 3.2);
    }

    // Rippling aqua dorsal fins along back
    part(() => {
      for (let i = 1; i <= 12; i += 2) {
        const [fx, fy] = pts[i];
        const fh = 8.5 - i * 0.35 + Math.sin(a * 2 - i * 0.7) * 1.6;
        poly([[fx + 3, fy - 1], [fx - 2, fy - fh], [fx - 5, fy]], [6, 7, 8]);
      }
      // Tail fan fin
      const [tx, ty] = pts[14];
      poly([[tx, ty], [tx - 5, ty - 7], [tx - 8, ty + 1], [tx - 3, ty + 6]], [6, 7, 8]);
    });
    // Undulating scaled sea dragon body!
    part(() => {
      tube(pts, rads, [2, 3, 4, 5], sc);
      // Belly stripe accents
      for (let i = 1; i <= 11; i++) {
        const [bx, by] = pts[i];
        oval(bx, by + rads[i] * 0.48, rads[i] * 0.55, 1.5, [9, 10, 11]);
      }
    });
    // Sharp dragon horns + head + long flowing whiskers!
    const [hx, hy] = pts[0];
    part(() => {
      // Swept sharp azure/white horns
      tube(curve([hx - 3, hy - 3], [hx - 12, hy - 11], [hx - 17, hy - 9], 6), radLerp(2.3, 0.7, 6), [9, 10, 11]);
      // Side cheek fin
      poly([[hx - 4, hy + 1], [hx - 13, hy - 2], [hx - 11, hy + 6]], [6, 7, 8]);
      oval(hx, hy, 7.2, 5.8, [2, 3, 4, 5], sc);
      poly([[hx + 3, hy - 3], [hx + 13, hy - 1], [hx + 12, hy + 3], [hx + 3, hy + 3]], [2, 3, 4, 5], sc);
      poly([[hx + 2, hy + 3], [hx + 10, hy + 3], [hx + 9, hy + 6], [hx + 2, hy + 5]], [9, 10, 11]);
      px(hx + 11, hy - 1, 1);
    });
    // Long waving sea dragon whiskers!
    part(() => {
      const ww = Math.sin(a * 2 + 1) * 3.0;
      tube(curve([hx + 8, hy + 2], [hx + 12, hy + 9 + ww], [hx + 5, hy + 14 + ww], 7), radLerp(1.1, 0.6, 7), [8, 11]);
    });
    clr();
    eye(hx + 4, hy - 1, 3, 2, 12, 13, 0, 1, false, 1);
    merge();

    flush();
    return canvas;
  };
})();
return leviathan_16bit;
},
function(){
const fenrir_16bit = (() => {
  // フェンリル　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [26, 26, 41], // 1: #1a1a29
    [78, 88, 112], // 2: #4e5870
    [121, 135, 166], // 3: #7987a6
    [174, 187, 214], // 4: #aebbd6
    [224, 233, 247], // 5: #e0e9f7
    [56, 64, 87], // 6: #384057
    [102, 112, 140], // 7: #66708c
    [152, 163, 189], // 8: #98a3bd
    [64, 70, 89], // 9: #404659
    [115, 124, 148], // 10: #737c94
    [173, 181, 204], // 11: #adb5cc
    [30, 168, 255], // 12: #1ea8ff
    [138, 232, 255], // 13: #8ae8ff
    [255, 255, 255], // 14: #ffffff
    [212, 230, 255], // 15: #d4e6ff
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
    const cy = Math.round(br * 1.4);
    const tw = Math.sin(a) * 3.8;
    const chSw = Math.round(Math.sin(a - 0.6) * 2.5);
    const blink = t >= 34 && t <= 36;
    const fur = furTex(0.18);

    // Lush bristling bushy silver wolf tail!
    part(() => {
      tube(curve([22, 41], [10, 38 + tw * 0.4], [11, 22 + tw], 9), [4.5, 5.4, 5.6, 5.2, 4.6, 4.0, 3.3, 2.4, 1.6, 0.9], [2, 3, 4, 5], fur);
      poly([[11, 22 + tw], [7, 17 + tw], [15, 20 + tw]], [3, 4, 5]);
    });
    // Back legs
    part(() => {
      tube([[29, 49], [26, 57], [29, 63]], [4.2, 3.0, 2.6], [2, 3, 4]);
      oval(31, 64, 4.0, 2.4, [2, 3, 4]);
      tube([[46, 48], [49, 56], [51, 62]], [4.0, 2.9, 2.5], [2, 3, 4]);
      oval(53, 63, 4.0, 2.4, [2, 3, 4]);
    });
    // Near hind leg
    part(() => {
      oval(24, 46, 6.6, 7.2, [2, 3, 4, 5], fur);
      tube([[21, 52], [18, 59], [21, 64]], [4.6, 3.2, 2.8], [2, 3, 4, 5]);
      oval(24, 64, 4.6, 2.6, [2, 3, 4, 5]);
    });
    // Silver wolf torso + bristling chest fur!
    part(() => {
      oval(34, 43 + cy * 0.5, 14.5, 9.2, [2, 3, 4, 5], fur);
      // Huge bristling ruff around chest & shoulders
      oval(43, 37 + cy, 9.8, 10.6, [6, 7, 8, 5], fur);
      poly([[46, 44 + cy], [53, 46 + cy], [48, 49 + cy], [50, 52 + cy], [43, 48 + cy]], [3, 4, 5]);
      // Spiky fur tufts along back spine
      poly([[22, 36], [26, 30], [30, 35], [34, 28], [39, 34]], [3, 4, 5]);
    });
    // Near front leg
    part(() => {
      tube([[43, 47], [44, 56], [45, 64]], [4.6, 3.2, 2.8], [2, 3, 4, 5]);
      oval(48, 64, 4.6, 2.6, [2, 3, 4, 5]);
    });
    // Iconic broken iron collar & dangling chain links!
    part(() => {
      tube(curve([38, 34 + cy], [46, 40 + cy], [53, 35 + cy], 6), radLerp(2.3, 2.1, 6), [9, 10, 11]);
      // Dangling broken chain links swinging under throat!
      for (let i = 0; i < 3; i++) {
        oval(48 + chSw * i * 0.45, 43 + cy + i * 4, 2.2, 2.4, [9, 10, 11]);
        px(48 + chSw * i * 0.45, 43 + cy + i * 4, 1);
      }
    });
    // Fierce giant wolf head!
    part(() => {
      poly([[41, 22 + cy], [39, 12 + cy], [46, 18 + cy]], [2, 3, 4, 5]);
      poly([[46, 20 + cy], [48, 11 + cy], [52, 19 + cy]], [2, 3, 4]);
      oval(47, 25 + cy, 8.2, 6.8, [2, 3, 4, 5], fur);
      poly([[50, 23 + cy], [63, 25 + cy], [61, 30 + cy], [49, 30 + cy]], [3, 4, 5]);
      poly([[50, 30 + cy], [59, 30 + cy], [58, 33 + cy], [49, 32 + cy]], [2, 3, 4]);
      oval(62, 26 + cy, 1.8, 1.5, [1]);
      px(56, 30 + cy, 15); px(59, 30 + cy, 15);
    });
    clr();
    eye(52, 24 + cy, 3, 2, 12, 14, 13, 1, blink, 1);
    merge();

    flush();
    return canvas;
  };
})();
return fenrir_16bit;
},
function(){
const fireslime_16bit = (() => {
  // 炎スライム　12fps・36コマ
  const S = 68;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [56, 17, 28], // 1: #38111c
    [122, 24, 32], // 2: #7a1820
    [196, 45, 38], // 3: #c42d26
    [242, 92, 42], // 4: #f25c2a
    [255, 158, 56], // 5: #ff9e38
    [255, 221, 77], // 6: #ffdd4d
    [255, 248, 173], // 7: #fff8ad
    [255, 255, 255], // 8: #ffffff
    [255, 90, 31], // 9: #ff5a1f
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

    const cyc = (t / N) * Math.PI * 2;
    const bounce = Math.sin(cyc);
    const hop = Math.max(0, bounce);
    const squish = Math.min(0, bounce);
    const sx = 1 - hop * 0.14 - squish * 0.18;
    const sy = 1 + hop * 0.18 + squish * 0.16;
    const by = 52 - Math.round(hop * 9);
    const cx = 34;

    part(() => {
      // Flickering flame tip crown rising organically out of top!
      flame(cx - 2, by - 14 * sy, 10 * sx, 22 + Math.sin(cyc * 2) * 3.5, [2, 3, 4, 5], cyc * 2);
      flame(cx + 8, by - 12 * sy, 5 * sx, 13 + Math.cos(cyc * 2) * 3, [3, 4, 5, 6], cyc * 2 + 1.5);
      // Plump rounded slime body peaking upward
      oval(cx, by - 9 * sy, 19 * sx, 15 * sy, [2, 3, 4, 5]);
      oval(cx, by - 5 * sy, 21 * sx, 11 * sy, [2, 3, 4, 5]);
      // Inner translucent-illusion blazing core (100% opaque!)
      oval(cx + 2, by - 9 * sy, 11 * sx, 8 * sy, [4, 5, 6]);
      oval(cx + 1, by - 8 * sy, 5 * sx, 4 * sy, [6, 7]);
      // Curved wet specular highlight arc top-left
      oval(cx - 9 * sx, by - 15 * sy, 4, 2.2, [7, 8]);
      px(cx - 12 * sx, by - 11 * sy, 8);
      // Flat resting bottom curve on bounce landing
      if (hop < 0.1) line(cx - 14 * sx, by + 4, cx + 14 * sx, by + 4, 2);
    });
    // Cute round glowing yellow eyes facing right (crisp dark edge ring!)
    clr();
    const ey = Math.round(by - 9 * sy);
    eye(cx + 5, ey, 3, 3, 6, 8, 0, 1, false, 0);
    eye(cx + 12, ey, 2, 3, 6, 8, 0, 1, false, 0);
    // Tiny cute ember flecks flickering inside
    px(cx - 6, ey + 4 - (t % 5), 6);
    px(cx + 1, ey - 9 - (t % 4), 7);
    merge();

    flush();
    return canvas;
  };
})();
return fireslime_16bit;
},
function(){
const iceslime_16bit = (() => {
  // 氷スライム　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [22, 36, 64], // 1: #162440
    [27, 88, 158], // 2: #1b589e
    [45, 143, 212], // 3: #2d8fd4
    [107, 200, 245], // 4: #6bc8f5
    [184, 235, 255], // 5: #b8ebff
    [224, 248, 255], // 6: #e0f8ff
    [255, 255, 255], // 7: #ffffff
    [14, 35, 92], // 8: #0e235c
    [33, 69, 150], // 9: #214596
    [144, 216, 255], // 10: #90d8ff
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
    const sx = 1 - squish * 0.09;
    const sy = 1 + squish * 0.11;
    const by = 52;
    const cx = 34;
    const glint = (t % 24) < 8 ? 7 : 6;

    part(() => {
      // Classic rounded droplet slime dome
      oval(cx, by - 11 * sy, 20 * sx, 16 * sy, [2, 3, 4, 5]);
      oval(cx, by - 6 * sy, 22 * sx, 11 * sy, [2, 3, 4, 5]);
      // Subtle icy crown bump on top
      poly([[cx - 4, by - 25 * sy], [cx, by - 31 * sy], [cx + 4, by - 24 * sy]], [3, 4, 5]);
      // Bright cool-white translucent interior core (100% opaque!)
      oval(cx - 2, by - 11 * sy, 13 * sx, 9 * sy, [4, 5, 6]);
      // Floating crisp white ice crystal shards INSIDE body!
      const cy1 = Math.round(Math.sin(a) * 1.5);
      const cy2 = Math.round(Math.cos(a) * 1.5);
      poly([[cx - 10, by - 12 + cy1], [cx - 7, by - 18 + cy1], [cx - 4, by - 12 + cy1], [cx - 7, by - 7 + cy1]], [10, 6, 7]);
      poly([[cx - 1, by - 17 + cy2], [cx + 2, by - 22 + cy2], [cx + 4, by - 17 + cy2], [cx + 1, by - 13 + cy2]], [10, 6, glint]);
      poly([[cx - 2, by - 4 - cy1], [cx + 2, by - 8 - cy1], [cx + 5, by - 4 - cy1], [cx + 1, by - 1 - cy1]], [10, 6]);
      // Curved glossy highlight upper-left
      oval(cx - 11 * sx, by - 18 * sy, 3.8, 2.2, [7]);
      px(cx - 14 * sx, by - 14 * sy, 7);
    });
    // Sparkle glint cross passing over inner crystal
    clr();
    if (t % 16 < 5) {
      const gx = cx - 7, gy = by - 16;
      px(gx, gy, 7); px(gx - 1, gy, 7); px(gx + 1, gy, 7); px(gx, gy - 1, 7); px(gx, gy + 1, 7);
    }
    // Cute dark-blue round eyes facing right!
    const ey = Math.round(by - 10 * sy);
    oval(cx + 5, ey, 3.0, 3.4, [8, 9]);
    oval(cx + 13, ey, 2.6, 3.2, [8, 9]);
    px(cx + 4, ey - 1, 7); px(cx + 12, ey - 1, 7);
    merge();

    flush();
    return canvas;
  };
})();
return iceslime_16bit;
},
function(){
const poisonslime_16bit = (() => {
  // 毒スライム　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [31, 18, 41], // 1: #1f1229
    [62, 28, 92], // 2: #3e1c5c
    [108, 46, 156], // 3: #6c2e9c
    [157, 78, 224], // 4: #9d4ee0
    [207, 140, 255], // 5: #cf8cff
    [35, 107, 44], // 6: #236b2c
    [69, 173, 54], // 7: #45ad36
    [137, 232, 72], // 8: #89e848
    [216, 255, 120], // 9: #d8ff78
    [255, 223, 51], // 10: #ffdf33
    [255, 254, 245], // 11: #fffef5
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

    const wob = Math.sin(a * 2) * 3.2;
    const by = 52;
    const cx = 34 + wob * 0.5;
    const b1 = ((t % 24) / 24);
    const b2 = (((t + 12) % 24) / 24);

    part(() => {
      // Soft wobbling purple slime dome
      oval(cx, by - 11, 19.5, 14.5, [2, 3, 4, 5]);
      oval(cx + wob * 0.3, by - 6, 21.5, 10.5, [2, 3, 4, 5]);
      // Swirled toxic-green viscous stripes/mottling!
      oval(cx - 8, by - 14, 7.5, 4.5, [6, 7, 8]);
      oval(cx + 4, by - 18, 6.5, 3.5, [7, 8, 9]);
      oval(cx + 1, by - 4, 11.5, 3.5, [6, 7, 8]);
      // Gloss highlight
      oval(cx - 10, by - 17, 3.4, 2.0, [9]);
    });
    // Bubbling swelling & popping toxic green bubbles on back!
    const drawBubble = (bx, by0, prog, maxR) => {
      if (prog < 0.82) {
        const r = Math.max(1.2, (prog / 0.82) * maxR);
        part(() => {
          disc(bx, by0 - r * 0.5, r, [6, 7, 8, 9]);
          px(Math.round(bx - r * 0.35), Math.round(by0 - r * 0.85), 11);
        });
      } else {
        // Crisp pop ring burst!
        clr();
        const pr = maxR + (prog - 0.82) * 14;
        for (let k = 0; k < 6; k++) {
          const ang = k * Math.PI / 3;
          px(Math.round(bx + Math.cos(ang) * pr), Math.round(by0 - maxR * 0.6 + Math.sin(ang) * pr * 0.8), 9);
        }
        merge();
      }
    };
    drawBubble(cx - 8, by - 23, b1, 4.8);
    drawBubble(cx + 6, by - 24, b2, 4.0);
    // Cute menacing yellow eyes (crisp dark outline so they pop against acid stripes!)
    clr();
    const ey = by - 11;
    eye(cx + 5, ey, 3, 3, 10, 11, 0, 1, false, 0);
    eye(cx + 12, ey, 2, 3, 10, 11, 0, 1, false, 0);
    merge();

    flush();
    return canvas;
  };
})();
return poisonslime_16bit;
},
function(){
const silverslime_16bit = (() => {
  // 銀スライム　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [29, 31, 46], // 1: #1d1f2e
    [79, 85, 110], // 2: #4f556e
    [130, 138, 166], // 3: #828aa6
    [184, 194, 219], // 4: #b8c2db
    [226, 233, 247], // 5: #e2e9f7
    [255, 255, 255], // 6: #ffffff
    [212, 240, 255], // 7: #d4f0ff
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

    const phase = (t % 24) / 24;
    const hop = phase < 0.45 ? Math.sin(phase / 0.45 * Math.PI) : 0;
    const squash = (phase >= 0.45 && phase < 0.62) ? Math.sin((phase - 0.45) / 0.17 * Math.PI) : 0;
    const sx = 1 - hop * 0.12 + squash * 0.18;
    const sy = 1 + hop * 0.16 - squash * 0.18;
    const by = 52 - Math.round(hop * 10);
    const cx = 34;

    part(() => {
      // Smooth droplet peak + rounded metallic mercury body!
      poly([[cx - 4, by - 25 * sy], [cx, by - 31 * sy], [cx + 4, by - 24 * sy]], [3, 4, 5, 6]);
      oval(cx, by - 11 * sy, 19.5 * sx, 15.2 * sy, [2, 3, 4, 5]);
      oval(cx, by - 6 * sy, 21.5 * sx, 10.5 * sy, [2, 3, 4, 5]);
      // Crisp horizon liquid-chrome reflection band
      for (let y = Math.round(by - 20 * sy); y <= Math.round(by + 2); y++) {
        for (let x = Math.round(cx - 18 * sx); x <= Math.round(cx + 18 * sx); x++) {
          if (lay[y * S + x] && Math.abs(y - (by - 12 * sy)) < 2) lay[y * S + x] = 4;
        }
      }
      // Sharp sweeping bright white metallic reflection ribbon across dome!
      const swx = cx - 18 + (t / N) * 40;
      for (let j = -13; j <= 4; j++) {
        const rx = Math.round(swx + j * 0.55);
        const ry = Math.round(by - 13 * sy + j);
        if (rx >= 0 && rx < S && ry >= 0 && ry < S && lay[ry * S + rx]) {
          lay[ry * S + rx] = 6;
          if (rx + 1 < S && lay[ry * S + rx + 1]) lay[ry * S + rx + 1] = 7;
        }
      }
      // Fixed glossy spot top-left
      oval(cx - 10 * sx, by - 17 * sy, 3.8, 2.2, [6]);
    });
    // Small sharp glossy black eyes facing right!
    clr();
    const ey = Math.round(by - 10 * sy);
    oval(cx + 5, ey, 2.3, 3.0, [1]);
    oval(cx + 12, ey, 2.0, 2.8, [1]);
    px(cx + 4, ey - 1, 6); px(cx + 11, ey - 1, 6);
    // Crisp metallic glint star peak
    if (t % 24 < 6) {
      const gx = cx - 10, gy = Math.round(by - 18 * sy);
      px(gx, gy - 2, 6); px(gx, gy + 2, 6); px(gx - 2, gy, 6); px(gx + 2, gy, 6);
    }
    merge();

    flush();
    return canvas;
  };
})();
return silverslime_16bit;
}
]);
