window.pixelBatch("2401-16bit",[
function(){
const minotaur_16bit = (() => {
  // ミノタウロス　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [37, 23, 40], // 1: #251728
    [78, 35, 28], // 2: #4e231c
    [124, 60, 40], // 3: #7c3c28
    [172, 93, 54], // 4: #ac5d36
    [216, 137, 82], // 5: #d88952
    [53, 28, 27], // 6: #351c1b
    [86, 48, 42], // 7: #56302a
    [124, 75, 57], // 8: #7c4b39
    [124, 118, 150], // 9: #7c7696
    [183, 182, 205], // 10: #b7b6cd
    [232, 232, 242], // 11: #e8e8f2
    [255, 253, 245], // 12: #fffdf5
    [158, 87, 29], // 13: #9e571d
    [223, 155, 38], // 14: #df9b26
    [255, 228, 107], // 15: #ffe46b
    [93, 42, 52], // 16: #5d2a34
    [158, 76, 86], // 17: #9e4c56
    [217, 124, 130], // 18: #d97c82
    [255, 223, 51], // 19: #ffdf33
    [255, 254, 240], // 20: #fffef0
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
    const sy = Math.round(br * 1.4);
    const hy = Math.round(Math.sin(a - 0.35) * 1.4);
    const sn = (t >= 18 && t <= 26) ? Math.round(Math.sin((t - 18) * Math.PI / 8) * 1.2) : 0;
    const blink = t >= 34 && t <= 36;
    const fur = furTex(0.16);

    part(() => {
      tube([[42, 30 + sy], [51, 36 + sy], [54, 44 + sy]], [4.8, 4.3, 3.8], [2, 3, 4], fur);
      disc(54, 46 + sy, 4.3, [2, 3, 4]);
    });
    part(() => {
      tube([[39, 46], [42, 54], [43, 61]], [5.4, 4.4, 3.8], [2, 3, 4], fur);
      poly([[39, 60], [48, 60], [50, 65], [39, 65]], [6, 7, 8]);
    });
    part(() => {
      tube([[28, 46], [26, 54], [25, 61]], [6, 4.8, 4], [2, 3, 4, 5], fur);
      poly([[20, 60], [31, 60], [32, 65], [19, 65]], [6, 7, 8]);
      px(22, 62, 8); px(23, 62, 8);
    });
    part(() => {
      const tw = Math.round(Math.sin(a * 2) * 2);
      tube(curve([20, 44], [11, 46], [11 + tw, 56], 6), radLerp(2, 1.3, 6), [2, 3, 4]);
      oval(11 + tw, 57, 2.6, 3.4, [6, 7, 8]);
    });
    part(() => {
      oval(34, 35 + sy, 14.5, 11.2, [2, 3, 4, 5], fur);
      oval(35, 43 + sy * 0.5, 11, 7, [2, 3, 4]);
      oval(31, 32 + sy, 6.2, 4.2, [3, 4, 5]);
      oval(42, 32 + sy, 5.2, 3.8, [2, 3, 4]);
      line(37, 36 + sy, 37, 42 + sy, 2);
      line(32, 38 + sy, 41, 38 + sy, 2);
    });
    part(() => {
      poly([[22, 44], [46, 44], [47, 50], [21, 50]], [6, 7, 8]);
      poly([[30, 47], [43, 47], [41, 57], [31, 57]], [6, 7, 8]);
      box(22, 44, 24, 3, [13, 14, 15], false);
      box(35, 43, 5, 5, [13, 14, 15], false);
      px(37, 45, 6);
    });
    part(() => {
      tube(curve([41, 15 + hy], [49, 8 + hy], [56, 9 + hy], 7), radLerp(3.3, 0.8, 7), [9, 10, 11, 12]);
    });
    part(() => {
      oval(35, 21 + hy, 11.5, 9.4, [2, 3, 4, 5], fur);
      oval(28, 26 + sy, 8.5, 6.2, [2, 3, 4], fur);
      oval(39, 17 + hy, 7.6, 3.6, [2, 3, 4]);
      poly([[26, 18 + hy], [18, 16 + hy], [19, 21 + hy], [26, 22 + hy]], [2, 3, 4]);
      line(20, 18 + hy, 24, 19 + hy, 17);
      oval(47 + sn, 23 + hy, 7.8, 6.0, [16, 17, 18]);
      box(49 + sn, 21 + hy, 2, 2, [1]);
      px(45 + sn, 22 + hy, 1);
      line(43 + sn, 26 + hy, 51 + sn, 26 + hy, 1);
      // Small white fang peeking
      px(45 + sn, 25 + hy, 12);
    });
    part(() => {
      for (let i = 0; i < 12; i++) {
        const ang = i * Math.PI * 2 / 12;
        if (Math.sin(ang) < -0.5) continue;
        px(48 + sn + Math.round(Math.cos(ang) * 2.8), 27 + hy + Math.round(Math.sin(ang) * 2.8), Math.sin(ang) > 0 ? 14 : 15);
      }
      px(46 + sn, 28 + hy, 13);
    });
    part(() => {
      tube(curve([29, 15 + hy], [21, 7 + hy], [14, 11 + hy], 8), radLerp(3.6, 0.9, 8), [9, 10, 11, 12]);
      line(27, 13 + hy, 31, 16 + hy, 6);
    });
    clr();
    eye(41, 19 + hy, 3, 3, 19, 20, 0, 1, blink, 1);
    merge();
    part(() => {
      oval(23, 31 + sy, 6.2, 5.5, [2, 3, 4, 5], fur);
      tube([[22, 34 + sy], [18, 42 + sy], [22, 48 + sy]], [4.8, 4.3, 4.2], [2, 3, 4, 5], fur);
      disc(23, 50 + sy, 4.8, [2, 3, 4, 5]);
      px(21, 50 + sy, 1); px(23, 51 + sy, 1); px(25, 51 + sy, 1);
    });

    flush();
    return canvas;
  };
})();
return minotaur_16bit;
},
function(){
const centaur_16bit = (() => {
  // ケンタウロス　12fps・48コマ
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
    [74, 33, 23], // 2: #4a2117
    [123, 56, 34], // 3: #7b3822
    [176, 89, 49], // 4: #b05931
    [218, 132, 73], // 5: #da8449
    [53, 28, 23], // 6: #351c17
    [90, 49, 34], // 7: #5a3122
    [130, 75, 49], // 8: #824b31
    [140, 81, 54], // 9: #8c5136
    [198, 125, 84], // 10: #c67d54
    [239, 177, 130], // 11: #efb182
    [255, 224, 186], // 12: #ffe0ba
    [90, 96, 112], // 13: #5a6070
    [143, 152, 171], // 14: #8f98ab
    [196, 205, 220], // 15: #c4cddc
    [45, 84, 62], // 16: #2d543e
    [75, 138, 96], // 17: #4b8a60
    [128, 191, 134], // 18: #80bf86
    [44, 34, 51], // 19: #2c2233
    [255, 254, 240], // 20: #fffef0
    [217, 164, 115], // 21: #d9a473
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

    const hy = Math.round(Math.sin(a - 0.3) * 0.9);
    const tap = Math.max(0, Math.sin(a * 2));
    const liftY = Math.round(tap * 4.5);
    const liftX = Math.round(tap * 3.5);
    const blink = t >= 30 && t <= 32;
    const hw = Math.sin(a - 0.5) * 3.2;

    part(() => {
      const w1 = Math.sin(a) * 3.8, w2 = Math.sin(a - 1.2) * 5.2;
      tube(curve([24, 41], [13 + w1 * 0.5, 43], [11 + w2, 60], 10), [3.2, 4.4, 4.8, 5, 4.6, 4.2, 3.6, 2.8, 2.0, 1.3, 0.8], [6, 7, 8], furTex(0.18));
      line(21, 42, 13 + w1 * 0.7, 50, 8);
    });
    part(() => {
      tube([[30, 48], [26, 56], [28, 63]], [4.0, 2.6, 2.0], [2, 3, 4]);
      oval(28, 61, 2.8, 2.2, [6, 7, 8]);
      box(26, 62, 5, 4, [6, 7, 8]);
    });
    part(() => {
      tube([[46, 48], [49, 56], [51, 63]], [3.6, 2.4, 1.9], [2, 3, 4]);
      oval(51, 61, 2.7, 2.1, [6, 7, 8]);
      box(49, 62, 5, 4, [6, 7, 8]);
    });
    part(() => {
      oval(25, 43, 7.6, 7.8, [2, 3, 4, 5], furTex(0.14));
      tube([[23, 48], [19, 56], [21, 64]], [4.6, 2.9, 2.2], [2, 3, 4, 5]);
      oval(21, 62, 3.0, 2.2, [6, 7, 8]);
      box(19, 63, 6, 4, [6, 7, 8]);
    });
    part(() => {
      const kx = 48 + liftX * 0.8, ky = 55 - liftY * 0.8;
      const fx = 50 + liftX * 1.1, fy = 64 - liftY;
      tube([[43, 46], [kx, ky], [fx, fy]], [4.0, 2.5, 2.0], [2, 3, 4, 5]);
      oval(fx, fy - 2, 2.7, 2, [6, 7, 8]);
      poly([[fx - 2, fy - 1], [fx + 4, fy - 1], [fx + 5, fy + 3], [fx - 2, fy + 3]], [6, 7, 8]);
    });
    part(() => {
      oval(35, 43, 14.5, 8.2, [2, 3, 4, 5], furTex(0.14));
      oval(44, 41, 7.2, 7.6, [2, 3, 4, 5]);
      oval(36, 47, 8.5, 3.2, [4, 5, 21]);
      poly([[37, 34], [50, 35], [49, 41], [37, 40]], [16, 17, 18]);
      box(38, 34, 11, 2, [13, 14, 15]);
      px(45, 34, 15);
    });
    part(() => {
      tube([[48, 25 + hy], [54, 30 + hy], [57, 35 + hy]], [2.8, 2.4, 2.1], [9, 10, 11]);
      disc(57, 36 + hy, 2.2, [9, 10, 11]);
    });
    part(() => {
      poly([[38, 22 + hy], [50, 22 + hy], [48, 35], [39, 35]], [9, 10, 11, 12]);
      oval(44, 26 + hy, 4.8, 3, [10, 11, 12]);
      line(39, 23 + hy, 48, 33, 16);
      line(40, 23 + hy, 49, 33, 17);
    });
    // Flowing long hair waves curving smoothly down back
    part(() => {
      tube(curve([43, 11 + hy], [33 + hw * 0.4, 20 + hy], [30 + hw, 32 + hy], 9), [4.8, 5.2, 5.2, 4.8, 4.4, 3.8, 3.2, 2.5, 1.7, 0.9], [6, 7, 8]);
    });
    part(() => {
      oval(45, 16 + hy, 6.6, 6.6, [9, 10, 11, 12]);
      px(52, 17 + hy, 11);
      line(48, 20 + hy, 50, 20 + hy, 9);
      poly([[37, 14 + hy], [41, 8 + hy], [50, 9 + hy], [52, 13 + hy], [47, 13 + hy], [43, 15 + hy], [40, 17 + hy]], [6, 7, 8]);
      line(39, 12 + hy, 51, 12 + hy, 17);
      px(45, 12 + hy, 18);
    });
    clr();
    eye(48, 16 + hy, 3, 2, 19, 20, 12, 1, blink, 0);
    merge();
    part(() => {
      tube([[39, 24 + hy], [35, 30 + hy], [41, 34 + hy]], [3.0, 2.6, 2.2], [9, 10, 11, 12]);
      line(38, 32 + hy, 41, 34 + hy, 14);
      disc(42, 34 + hy, 2.4, [9, 10, 11, 12]);
    });

    flush();
    return canvas;
  };
})();
return centaur_16bit;
},
function(){
const griffin_16bit = (() => {
  // グリフォン　12fps・48コマ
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
    [126, 134, 168], // 2: #7e86a8
    [183, 192, 219], // 3: #b7c0db
    [226, 232, 246], // 4: #e2e8f6
    [255, 254, 248], // 5: #fffef8
    [122, 67, 29], // 6: #7a431d
    [184, 108, 37], // 7: #b86c25
    [232, 162, 52], // 8: #e8a234
    [255, 216, 102], // 9: #ffd866
    [140, 81, 21], // 10: #8c5115
    [207, 132, 29], // 11: #cf841d
    [255, 200, 61], // 12: #ffc83d
    [94, 48, 24], // 13: #5e3018
    [153, 84, 36], // 14: #995424
    [35, 33, 54], // 15: #232136
    [255, 210, 63], // 16: #ffd23f
    [255, 254, 240], // 17: #fffef0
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

    const flap = Math.sin(a);
    const wy = Math.round(flap * 3.8);
    const hy = Math.round(Math.sin(a - 0.5) * 1.4);
    const blink = t >= 34 && t <= 36;
    const ftex = furTex(0.14);

    part(() => {
      poly([
        [34, 34], [24, 18 + wy], [17, 11 + wy], [24, 14 + wy],
        [31, 11 + wy], [37, 17 + wy], [42, 27 + wy * 0.5]
      ], [2, 3, 4]);
    });
    part(() => {
      const tw = Math.sin(a * 1.5) * 2.8;
      tube(curve([20, 44], [9, 44], [10 + tw, 31], 8), radLerp(2.4, 1.4, 8), [6, 7, 8, 9]);
      oval(10 + tw, 29, 3.8, 4.6, [13, 14, 8]);
    });
    part(() => {
      tube([[28, 49], [25, 57], [28, 63]], [4.2, 3, 2.5], [6, 7, 8]);
      oval(30, 64, 3.5, 2.2, [6, 7, 8]);
    });
    part(() => {
      tube([[47, 46], [51, 55], [53, 62]], [3.4, 2.2, 1.8], [10, 11, 12]);
      poly([[50, 62], [58, 63], [55, 65], [50, 64]], [10, 11, 12]);
    });
    part(() => {
      oval(23, 48, 6.2, 6.8, [6, 7, 8, 9], ftex);
      tube([[20, 52], [17, 59], [21, 64]], [4.2, 3, 2.5], [6, 7, 8, 9]);
      oval(23, 64, 4.2, 2.5, [6, 7, 8, 9]);
    });
    part(() => {
      oval(34, 44, 14.5, 9.5, [6, 7, 8, 9], ftex);
      oval(42, 41, 8.2, 8.6, [6, 7, 8, 9], ftex);
      oval(34, 48, 9, 4.5, [8, 9]);
    });
    part(() => {
      oval(41, 46, 5.2, 5.2, [2, 3, 4, 5]);
      tube([[43, 50], [45, 58], [46, 63]], [3.4, 2.3, 1.9], [10, 11, 12]);
      poly([[42, 63], [51, 63], [53, 65], [42, 65]], [10, 11, 12]);
      px(49, 65, 1); px(52, 65, 1);
    });
    part(() => {
      poly([
        [37, 25 + hy], [47, 24 + hy], [52, 35], [49, 43],
        [44, 40], [41, 43], [38, 39], [35, 36]
      ], [2, 3, 4, 5], ftex);
      line(38, 34, 40, 38, 2); line(43, 35, 45, 39, 2); line(48, 34, 49, 38, 2);
    });
    part(() => {
      oval(46, 21 + hy, 8.4, 6.9, [2, 3, 4, 5]);
      poly([[43, 15 + hy], [33, 12 + hy], [39, 17 + hy], [34, 18 + hy], [41, 21 + hy]], [2, 3, 4, 5]);
    });
    part(() => {
      poly([
        [52, 18 + hy], [62, 20 + hy], [63, 24 + hy], [59, 27 + hy],
        [57, 24 + hy], [51, 24 + hy]
      ], [10, 11, 12]);
      line(53, 22 + hy, 59, 22 + hy, 1);
    });
    clr();
    eye(49, 20 + hy, 3, 3, 16, 17, 15, 1, blink, 1);
    merge();
    part(() => {
      poly([
        [36, 36], [28, 24 + wy * 0.6], [11, 12 + wy], [7, 17 + wy],
        [13, 21 + wy * 0.8], [8, 24 + wy * 0.7], [15, 28 + wy * 0.6],
        [11, 31 + wy * 0.5], [19, 34 + wy * 0.4], [27, 40 + wy * 0.2]
      ], [2, 3, 4, 5]);
      line(28, 27 + wy * 0.5, 13, 18 + wy * 0.8, 2);
      line(28, 31 + wy * 0.4, 15, 25 + wy * 0.6, 2);
      line(29, 35 + wy * 0.3, 19, 31 + wy * 0.4, 2);
      line(31, 29 + wy * 0.5, 16, 15 + wy * 0.9, 5);
    });

    flush();
    return canvas;
  };
})();
return griffin_16bit;
},
function(){
const pegasus_16bit = (() => {
  // ペガサス　12fps・48コマ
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
    [122, 136, 173], // 2: #7a88ad
    [173, 185, 217], // 3: #adb9d9
    [216, 226, 246], // 4: #d8e2f6
    [255, 254, 248], // 5: #fffef8
    [65, 122, 181], // 6: #417ab5
    [110, 178, 232], // 7: #6eb2e8
    [166, 220, 250], // 8: #a6dcfa
    [227, 247, 255], // 9: #e3f7ff
    [100, 106, 140], // 10: #646a8c
    [152, 160, 192], // 11: #98a0c0
    [207, 214, 235], // 12: #cfd6eb
    [35, 33, 54], // 13: #232136
    [86, 152, 220], // 14: #5698dc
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

    const flap = Math.sin(a);
    const wy = Math.round(flap * 3.8);
    const hy = Math.round(Math.sin(a - 0.3) * 1.1);
    const blink = t >= 36 && t <= 38;

    part(() => {
      poly([
        [36, 36], [29, 21 + wy], [22, 12 + wy], [28, 13 + wy],
        [34, 12 + wy], [39, 17 + wy], [42, 29 + wy * 0.4]
      ], [2, 3, 4]);
    });
    part(() => {
      const tw = Math.sin(a) * 3.0, tw2 = Math.sin(a - 1.3) * 4.0;
      poly([
        [24, 39], [15 + tw * 0.4, 41], [9 + tw, 47], [10 + tw2, 57],
        [14 + tw2, 61], [17 + tw2 * 0.6, 54], [20 + tw * 0.3, 48], [25, 43]
      ], [6, 7, 8, 9]);
      line(18, 43, 13 + tw, 51, 9);
    });
    part(() => {
      tube([[30, 48], [27, 56], [29, 62]], [3.8, 2.5, 2], [2, 3, 4]);
      box(27, 61, 5, 4, [10, 11, 12]);
    });
    part(() => {
      tube([[46, 48], [48, 56], [51, 62]], [3.5, 2.3, 1.9], [2, 3, 4]);
      box(49, 61, 5, 4, [10, 11, 12]);
    });
    part(() => {
      tube([[24, 46], [21, 55], [23, 63]], [4.8, 3, 2.2], [2, 3, 4, 5]);
      box(21, 62, 5, 4, [10, 11, 12]);
    });
    part(() => {
      tube([[43, 46], [46, 54], [44, 61]], [3.9, 2.5, 2], [2, 3, 4, 5]);
      box(42, 60, 5, 4, [10, 11, 12]);
    });
    part(() => {
      oval(35, 43, 14.5, 8.2, [2, 3, 4, 5]);
      oval(44, 40, 7.2, 7.5, [2, 3, 4, 5]);
      oval(26, 42, 7.5, 7.8, [2, 3, 4, 5]);
      tube([[44, 38], [47, 29 + hy], [49, 22 + hy]], [6.2, 4.9, 4.2], [2, 3, 4, 5]);
    });
    part(() => {
      const mw = Math.sin(a * 1.5) * 1.8;
      poly([
        [49, 15 + hy], [40, 18 + hy], [35 + mw, 26 + hy], [34 + mw * 1.2, 34 + hy],
        [41, 35], [44, 27 + hy], [48, 21 + hy]
      ], [6, 7, 8, 9]);
      line(44, 19 + hy, 39 + mw, 27 + hy, 9);
    });
    part(() => {
      poly([[49, 17 + hy], [49, 11 + hy], [52, 16 + hy]], [2, 3, 4]);
      poly([[45, 17 + hy], [44, 10 + hy], [49, 15 + hy]], [2, 3, 4, 5]);
      px(46, 14 + hy, 7);
      oval(52, 20 + hy, 6.2, 5, [2, 3, 4, 5]);
      oval(58, 22 + hy, 4.2, 3.3, [3, 4, 5]);
      poly([[47, 15 + hy], [53, 13 + hy], [57, 16 + hy], [51, 18 + hy]], [6, 7, 8, 9]);
      px(60, 22 + hy, 2);
      line(57, 24 + hy, 61, 24 + hy, 2);
    });
    clr();
    eye(53, 19 + hy, 3, 3, 14, 15, 5, 1, blink, 0);
    merge();
    part(() => {
      poly([
        [36, 38], [26, 27 + wy * 0.6], [12, 14 + wy], [7, 18 + wy],
        [12, 22 + wy * 0.9], [8, 25 + wy * 0.7], [14, 28 + wy * 0.6],
        [11, 32 + wy * 0.5], [19, 34 + wy * 0.4], [27, 41 + wy * 0.2]
      ], [2, 3, 4, 5]);
      line(27, 29 + wy * 0.5, 13, 18 + wy * 0.9, 2);
      line(27, 33 + wy * 0.4, 15, 25 + wy * 0.7, 2);
      line(28, 36 + wy * 0.3, 19, 31 + wy * 0.5, 2);
      line(31, 30 + wy * 0.5, 16, 16 + wy * 0.95, 5);
    });

    flush();
    return canvas;
  };
})();
return pegasus_16bit;
},
function(){
const cerberus_16bit = (() => {
  // ケルベロス　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [26, 18, 32], // 1: #1a1220
    [44, 36, 58], // 2: #2c243a
    [68, 58, 89], // 3: #443a59
    [97, 86, 125], // 4: #61567d
    [135, 122, 168], // 5: #877aa8
    [78, 84, 107], // 6: #4e546b
    [129, 139, 168], // 7: #818ba8
    [188, 198, 222], // 8: #bcc6de
    [140, 24, 40], // 9: #8c1828
    [230, 46, 61], // 10: #e62e3d
    [255, 122, 112], // 11: #ff7a70
    [255, 240, 230], // 12: #fff0e6
    [224, 228, 242], // 13: #e0e4f2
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

    const h1 = Math.round(Math.sin(a) * 2.2);
    const h2 = Math.round(Math.sin(a + 2.1) * 2.2);
    const h3 = Math.round(Math.sin(a + 4.2) * 2.2);
    const tw = Math.sin(a * 2) * 3.8;
    const fur = furTex(0.15);

    const drawHead = (hx, hy, shadeShift, jawOpen) => {
      part(() => {
        poly([[hx - 5, hy - 3], [hx - 7, hy - 10], [hx - 1, hy - 5]], shadeShift);
        poly([[hx - 1, hy - 4], [hx + 1, hy - 10], [hx + 4, hy - 3]], shadeShift);
        oval(hx, hy, 6.8, 5.6, shadeShift, fur);
        poly([[hx + 2, hy - 2], [hx + 12, hy - 1], [hx + 11, hy + 3], [hx + 3, hy + 3]], shadeShift);
        const jo = jawOpen ? 2 : 0;
        poly([[hx + 2, hy + 3 + jo], [hx + 10, hy + 3 + jo], [hx + 9, hy + 5 + jo], [hx + 2, hy + 5]], shadeShift);
        if (jawOpen) {
          line(hx + 5, hy + 3, hx + 9, hy + 3, 10);
          px(hx + 9, hy + 2, 13); px(hx + 8, hy + 4 + jo, 13);
        }
        px(hx + 11, hy - 1, 1); px(hx + 12, hy, 1);
      });
      clr();
      eye(hx + 4, hy - 1, 2, 2, 10, 12, 0, 1, false, 1);
      merge();
    };

    part(() => {
      tube(curve([20, 41], [10, 39 + tw * 0.4], [9, 27 + tw], 7), radLerp(3.8, 2.2, 7), [2, 3, 4, 5], fur);
    });
    part(() => {
      tube([[28, 49], [25, 57], [28, 63]], [4.2, 2.9, 2.6], [2, 3, 4]);
      oval(30, 64, 3.6, 2.3, [2, 3, 4]);
      tube([[44, 48], [47, 56], [48, 62]], [4, 2.8, 2.5], [2, 3, 4]);
      oval(50, 63, 3.6, 2.3, [2, 3, 4]);
    });
    // Far right head (upper right)
    part(() => { tube([[42, 36], [51, 27 + h3]], [4.0, 3.6], [2, 3, 4]); });
    drawHead(54, 24 + h3, [2, 3, 4], t >= 30 && t <= 40);
    part(() => {
      oval(23, 46, 6.2, 7, [2, 3, 4, 5], fur);
      tube([[20, 52], [17, 59], [20, 64]], [4.5, 3.1, 2.8], [2, 3, 4, 5]);
      oval(23, 64, 4.4, 2.6, [2, 3, 4, 5]);
    });
    part(() => {
      oval(34, 43, 14.5, 9, [2, 3, 4, 5], fur);
      oval(42, 41, 8, 8.0, [2, 3, 4, 5], fur);
    });
    part(() => {
      tube([[41, 46], [42, 56], [43, 64]], [4.6, 3.2, 2.8], [2, 3, 4, 5]);
      oval(46, 64, 4.4, 2.6, [2, 3, 4, 5]);
    });
    // Top center head
    part(() => { tube([[37, 35], [40, 21 + h1]], [4.6, 4.0], [2, 3, 4, 5], fur); });
    drawHead(42, 16 + h1, [2, 3, 4, 5], t >= 4 && t <= 16);
    // Low front head
    part(() => { tube([[39, 39], [48, 39 + h2]], [4.4, 3.9], [2, 3, 4, 5], fur); });
    drawHead(52, 38 + h2, [2, 3, 4, 5], t >= 18 && t <= 28);
    // Clean spiked iron collar band on chest
    part(() => {
      box(35, 34, 9, 3, [6, 7, 8], false);
      poly([[34, 36], [32, 40], [37, 37]], [7, 8]);
      poly([[39, 37], [39, 41], [42, 37]], [7, 8]);
      poly([[42, 36], [45, 39], [45, 35]], [7, 8]);
    });

    flush();
    return canvas;
  };
})();
return cerberus_16bit;
},
function(){
const hydra_16bit = (() => {
  // ヒュドラ　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [24, 26, 36], // 1: #181a24
    [18, 59, 50], // 2: #123b32
    [29, 102, 71], // 3: #1d6647
    [53, 155, 92], // 4: #359b5c
    [116, 204, 115], // 5: #74cc73
    [45, 123, 116], // 6: #2d7b74
    [78, 192, 168], // 7: #4ec0a8
    [156, 240, 212], // 8: #9cf0d4
    [94, 115, 59], // 9: #5e733b
    [184, 201, 102], // 10: #b8c966
    [236, 250, 156], // 11: #ecfa9c
    [158, 25, 49], // 12: #9e1931
    [240, 62, 79], // 13: #f03e4f
    [255, 148, 138], // 14: #ff948a
    [255, 221, 56], // 15: #ffdd38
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

    const s1 = Math.sin(a), s2 = Math.sin(a + 2.1), s3 = Math.sin(a + 4.2);
    const sc = scaleTex(0.2);

    const drawDragonHead = (hx, hy, tongueOut, shade) => {
      part(() => {
        poly([[hx - 3, hy - 3], [hx - 9, hy - 7], [hx - 5, hy - 1]], [6, 7, 8]);
        oval(hx, hy, 5.8, 4.6, shade, sc);
        poly([[hx + 2, hy - 3], [hx + 11, hy - 1], [hx + 10, hy + 2], [hx + 2, hy + 2]], shade);
        poly([[hx + 1, hy + 2], [hx + 9, hy + 3], [hx + 8, hy + 5], [hx + 1, hy + 4]], [9, 10, 11]);
        px(hx + 9, hy - 1, 1);
      });
      if (tongueOut) {
        part(() => {
          line(hx + 9, hy + 2, hx + 14, hy + 2, 13);
          px(hx + 15, hy + 1, 14); px(hx + 15, hy + 3, 14);
        });
      }
      clr();
      eye(hx + 3, hy - 1, 2, 2, 15, 16, 0, 1, false, 1);
      merge();
    };

    part(() => {
      const x = 49 + Math.round(s3 * 2.0), y = 27 + Math.round(Math.cos(a + 4.2) * 1.5);
      tube(curve([38, 41], [43, 31], [x, y], 9), radLerp(4.0, 2.8, 9), [2, 3, 4], sc);
      drawDragonHead(x, y, t >= 30 && t <= 42, [2, 3, 4]);
    });
    part(() => {
      const tw = Math.sin(a * 1.5) * 2.2;
      tube(curve([24, 53], [9, 50], [12 + tw, 35], 10), radLerp(5.4, 1.8, 10), [2, 3, 4, 5], sc);
      poly([[12 + tw, 35], [8 + tw, 29], [16 + tw, 31]], [6, 7, 8]);
    });
    part(() => {
      for (let i = 0; i < 6; i++) {
        const fx = 19 + i * 5;
        const fy = 42 + Math.round(Math.sin(a * 2 + i * 0.8) * 1.3) - (i > 3 ? (i - 3) * 2 : 0);
        poly([[fx - 2, fy + 4], [fx, fy - 4], [fx + 3, fy + 4]], [6, 7, 8]);
      }
    });
    part(() => {
      oval(33, 51, 16, 9.8, [2, 3, 4, 5], sc);
      oval(36, 55, 12.5, 5.2, [9, 10, 11]);
      oval(31, 59, 13, 4.2, [2, 3, 4, 5], sc);
      for (let i = -2; i <= 2; i++) line(34 + i * 4, 52, 34 + i * 4, 57, 9);
    });
    part(() => {
      const x = 42 + Math.round(s1 * 2.5), y = 17 + Math.round(Math.cos(a) * 1.6);
      tube(curve([30, 43], [34, 26], [x, y], 11), radLerp(4.8, 3.0, 11), [2, 3, 4, 5], sc);
      poly([[32, 32], [27, 30], [31, 36]], [6, 7, 8]);
      poly([[35, 24], [30, 22], [34, 28]], [6, 7, 8]);
    });
    drawDragonHead(42 + Math.round(s1 * 2.5), 17 + Math.round(Math.cos(a) * 1.6), t >= 2 && t <= 14, [2, 3, 4, 5]);
    part(() => {
      const x = 51 + Math.round(s2 * 2.5), y = 41 + Math.round(Math.cos(a + 2.1) * 1.6);
      tube(curve([35, 48], [44, 46], [x, y], 10), radLerp(4.6, 3.0, 10), [2, 3, 4, 5], sc);
    });
    drawDragonHead(51 + Math.round(s2 * 2.5), 41 + Math.round(Math.cos(a + 2.1) * 1.6), t >= 17 && t <= 28, [2, 3, 4, 5]);

    flush();
    return canvas;
  };
})();
return hydra_16bit;
},
function(){
const medusa_16bit = (() => {
  // メデューサ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [29, 22, 41], // 1: #1d1629
    [19, 61, 51], // 2: #133d33
    [30, 110, 78], // 3: #1e6e4e
    [56, 166, 104], // 4: #38a668
    [120, 217, 132], // 5: #78d984
    [83, 98, 69], // 6: #536245
    [146, 170, 104], // 7: #92aa68
    [206, 223, 149], // 8: #cedf95
    [130, 140, 168], // 9: #828ca8
    [183, 194, 217], // 10: #b7c2d9
    [223, 230, 245], // 11: #dfe6f5
    [252, 253, 255], // 12: #fcfdff
    [89, 32, 89], // 13: #592059
    [153, 59, 143], // 14: #993b8f
    [219, 112, 197], // 15: #db70c5
    [255, 216, 59], // 16: #ffd83b
    [255, 59, 82], // 17: #ff3b52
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

    const sw = Math.sin(a);
    const hy = Math.round(sw * 1.0) + 4;
    const sc = scaleTex(0.18);
    const blink = t >= 34 && t <= 36;

    const backSnakes = [
      [33, 15 + hy, 19, 10, 0.3],
      [36, 12 + hy, 25, 4, 1.8],
      [42, 12 + hy, 47, 5, 3.1],
    ];
    for (const [sx, sy, ex, ey, ph] of backSnakes) {
      part(() => {
        const dx = Math.sin(a * 2 + ph) * 2.0, dy = Math.cos(a * 2 + ph) * 1.8;
        const tipX = ex + dx, tipY = Math.max(5, ey + dy + 4);
        tube(curve([sx, sy], [(sx + tipX) * 0.5, (sy + tipY) * 0.5 - 2], [tipX, tipY], 8), radLerp(2.2, 1.5, 8), [2, 3, 4]);
        oval(tipX, tipY, 2.5, 2, [2, 3, 4]);
        px(tipX + (ex > sx ? 1 : -1), tipY - 1, 16);
      });
    }
    part(() => {
      const sway = Math.sin(a) * 1.8;
      tube(curve([20 + sway, 58], [11 + sway, 56], [13 + sway, 48], 7), radLerp(4.0, 1.4, 7), [2, 3, 4, 5], sc);
      oval(34, 60, 16, 6.4, [2, 3, 4, 5], sc);
      oval(32, 54, 13.5, 6.8, [2, 3, 4, 5], sc);
      tube([[35, 50], [38, 41], [39, 34 + hy]], [7.0, 5.8, 4.8], [2, 3, 4, 5], sc);
      oval(37, 53, 7.5, 4.5, [6, 7, 8]);
      oval(39, 44, 4, 4.2, [6, 7, 8]);
      poly([[32, 34 + hy], [45, 34 + hy], [46, 39 + hy], [32, 38 + hy]], [13, 14, 15]);
    });
    part(() => {
      tube([[43, 27 + hy], [50, 29 + hy], [54, 24 + hy]], [2.5, 2.1, 1.8], [9, 10, 11]);
      disc(55, 23 + hy, 2, [9, 10, 11]);
    });
    part(() => {
      poly([[34, 24 + hy], [44, 24 + hy], [43, 35 + hy], [35, 35 + hy]], [9, 10, 11, 12]);
      poly([[34, 26 + hy], [44, 26 + hy], [43, 31 + hy], [34, 31 + hy]], [13, 14, 15]);
    });
    part(() => {
      oval(39, 17 + hy, 6.8, 6.6, [9, 10, 11, 12]);
      px(45, 18 + hy, 11);
      line(42, 21 + hy, 44, 21 + hy, 13);
      oval(38, 13 + hy, 6.6, 3.6, [2, 3, 4, 5], sc);
    });
    clr();
    eye(42, 17 + hy, 3, 2, 16, 18, 1, 1, blink, 1);
    merge();
    const frontSnakes = [
      [33, 15 + hy, 21, 18, 0.8, -1],
      [37, 11 + hy, 32, 4, 2.4, 1],
      [44, 13 + hy, 54, 11, 4.0, 1],
      [32, 19 + hy, 23, 25, 5.1, -1],
    ];
    for (const [sx, sy, ex, ey, ph, dir] of frontSnakes) {
      part(() => {
        const dx = Math.sin(a * 2 + ph) * 2.2, dy = Math.cos(a * 2 + ph) * 2.0;
        const tx = ex + dx, ty = Math.max(5, ey + dy + 4);
        tube(curve([sx, sy], [(sx + tx) * 0.5, (sy + ty) * 0.5 - 2], [tx, ty], 8), radLerp(2.3, 1.5, 8), [2, 3, 4, 5]);
        oval(tx, ty, 2.7, 2.1, [2, 3, 4, 5]);
        px(tx + dir * 2, ty - 1, 16);
        if (Math.sin(a * 2 + ph) > 0.4) px(tx + dir * 4, ty, 17);
      });
    }
    part(() => {
      tube([[34, 27 + hy], [29, 33 + hy], [33, 39 + hy]], [2.7, 2.2, 2], [9, 10, 11, 12]);
      disc(34, 40 + hy, 2.1, [9, 10, 11, 12]);
    });

    flush();
    return canvas;
  };
})();
return medusa_16bit;
},
function(){
const vampire_16bit = (() => {
  // ヴァンパイア　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [22, 17, 31], // 1: #16111f
    [35, 30, 48], // 2: #231e30
    [56, 48, 77], // 3: #38304d
    [85, 73, 112], // 4: #554970
    [121, 106, 153], // 5: #796a99
    [93, 18, 38], // 6: #5d1226
    [158, 28, 56], // 7: #9e1c38
    [224, 54, 76], // 8: #e0364c
    [255, 122, 122], // 9: #ff7a7a
    [140, 145, 173], // 10: #8c91ad
    [197, 202, 221], // 11: #c5cadd
    [232, 234, 245], // 12: #e8eaf5
    [255, 254, 254], // 13: #fffefe
    [224, 180, 56], // 14: #e0b438
    [255, 240, 138], // 15: #fff08a
    [255, 46, 71], // 16: #ff2e47
    [255, 254, 240], // 17: #fffef0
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
    const hy = Math.round(Math.sin(a - 0.3) * 0.8);
    const billow = sw * 4.2;
    const blink = t >= 30 && t <= 32;
    const grin = t >= 10 && t <= 22;

    part(() => {
      poly([
        [33, 24 + hy], [18 - billow * 0.4, 36], [10 - billow, 57],
        [18 - billow * 0.6, 62], [26, 57], [34, 62], [44, 58], [49, 37]
      ], [2, 3, 4, 5]);
      poly([
        [33, 29 + hy], [21 - billow * 0.3, 41], [15 - billow * 0.8, 57],
        [27, 58], [36, 56], [43, 43]
      ], [6, 7, 8, 9]);
    });
    part(() => {
      poly([[29, 25 + hy], [22, 11 + hy], [35, 13 + hy], [40, 25 + hy]], [2, 3, 4, 5]);
      poly([[31, 24 + hy], [26, 15 + hy], [34, 16 + hy], [39, 24 + hy]], [6, 7, 8, 9]);
    });
    part(() => {
      tube([[33, 47], [31, 56], [31, 63]], [4.0, 3.4, 2.9], [2, 3, 4]);
      poly([[29, 62], [37, 62], [38, 65], [29, 65]], [2, 3]);
      tube([[41, 47], [43, 56], [44, 63]], [4.0, 3.4, 2.9], [2, 3, 4]);
      poly([[42, 62], [50, 62], [51, 65], [42, 65]], [2, 3]);
    });
    part(() => {
      poly([[29, 26 + hy], [46, 26 + hy], [46, 48], [28, 48]], [2, 3, 4, 5]);
      poly([[35, 28 + hy], [45, 28 + hy], [44, 44], [35, 44]], [6, 7, 8, 9]);
      poly([[38, 26 + hy], [44, 26 + hy], [43, 33 + hy], [39, 33 + hy]], [11, 12, 13]);
      px(40, 29 + hy, 14); px(41, 29 + hy, 15);
      px(40, 36 + hy, 14); px(40, 40 + hy, 14);
    });
    part(() => {
      oval(39, 18 + hy, 8.2, 7.6, [10, 11, 12, 13]);
      poly([
        [30, 19 + hy], [29, 12 + hy], [35, 7 + hy], [44, 8 + hy],
        [48, 13 + hy], [43, 12 + hy], [39, 15 + hy], [35, 13 + hy], [33, 21 + hy]
      ], [2, 3, 4, 5]);
      poly([[31, 18 + hy], [26, 16 + hy], [30, 21 + hy]], [10, 11, 12]);
      if (grin) {
        line(40, 22 + hy, 46, 22 + hy, 6);
        px(42, 23 + hy, 13); px(45, 23 + hy, 13);
      } else {
        line(41, 22 + hy, 45, 22 + hy, 1);
        px(44, 23 + hy, 13);
      }
    });
    clr();
    eye(43, 18 + hy, 3, 2, 16, 17, 0, 1, blink, 1);
    eye(36, 18 + hy, 2, 2, 16, 17, 0, 1, blink, -1);
    merge();
    part(() => {
      tube([[31, 29 + hy], [27, 36 + hy], [36, 40 + hy]], [3.6, 2.9, 2.4], [2, 3, 4, 5]);
      oval(39, 40 + hy, 2.8, 2.3, [10, 11, 12, 13]);
      px(42, 39 + hy, 13); px(42, 41 + hy, 13);
    });

    flush();
    return canvas;
  };
})();
return vampire_16bit;
},
function(){
const lich_16bit = (() => {
  // リッチ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [24, 16, 36], // 1: #181024
    [45, 25, 66], // 2: #2d1942
    [82, 44, 117], // 3: #522c75
    [128, 74, 176], // 4: #804ab0
    [181, 128, 224], // 5: #b580e0
    [140, 87, 24], // 6: #8c5718
    [207, 144, 35], // 7: #cf9023
    [255, 203, 61], // 8: #ffcb3d
    [255, 244, 148], // 9: #fff494
    [124, 124, 153], // 10: #7c7c99
    [184, 186, 209], // 11: #b8bad1
    [228, 230, 242], // 12: #e4e6f2
    [255, 254, 247], // 13: #fffef7
    [17, 68, 184], // 14: #1144b8
    [44, 142, 255], // 15: #2c8eff
    [136, 226, 255], // 16: #88e2ff
    [255, 255, 255], // 17: #ffffff
    [184, 29, 72], // 18: #b81d48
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

    const bob = Math.round(Math.sin(a) * 2.5);
    const sway = Math.sin(a - 0.8) * 3.5;

    part(() => {
      poly([
        [30, 27 + bob], [44, 27 + bob], [48, 42 + bob],
        [49 + sway * 0.4, 56 + bob], [44 + sway * 0.6, 52 + bob],
        [40 + sway * 0.8, 60 + bob], [35 + sway * 0.5, 53 + bob],
        [29 + sway * 0.9, 59 + bob], [25 + sway * 0.6, 52 + bob],
        [20 + sway, 57 + bob], [24, 41 + bob]
      ], [2, 3, 4, 5], ditherTex(0.08));
      poly([[36, 27 + bob], [43, 27 + bob], [42, 46 + bob], [37, 46 + bob]], [6, 7, 8]);
      line(39, 29 + bob, 39, 44 + bob, 9);
      poly([[23, 27 + bob], [47, 27 + bob], [48, 34 + bob], [22, 34 + bob]], [2, 3, 4, 5]);
      line(24, 33 + bob, 47, 33 + bob, 8);
    });
    part(() => {
      tube([[44, 33 + bob], [51, 36 + bob]], [2.8, 2.2], [2, 3, 4]);
      oval(53, 36 + bob, 3, 2.6, [10, 11, 12, 13]);
      px(56, 34 + bob, 12); px(57, 36 + bob, 12); px(56, 38 + bob, 12);
    });
    part(() => {
      poly([
        [30, 16 + bob], [29, 9 + bob], [34, 12 + bob], [37, 7 + bob],
        [41, 12 + bob], [45, 9 + bob], [45, 16 + bob]
      ], [6, 7, 8, 9]);
      px(37, 13 + bob, 18); px(33, 13 + bob, 15); px(42, 13 + bob, 15);
    });
    part(() => {
      oval(38, 20 + bob, 8.2, 7.2, [10, 11, 12, 13]);
      poly([[34, 24 + bob], [45, 24 + bob], [44, 29 + bob], [35, 29 + bob]], [10, 11, 12]);
      // BIG crisp pitch-dark skull eye sockets
      oval(42, 20 + bob, 2.9, 2.6, [1]);
      oval(35, 20 + bob, 2.3, 2.5, [1]);
      px(39, 23 + bob, 1); px(40, 23 + bob, 1);
      px(36, 27 + bob, 1); px(38, 27 + bob, 1); px(40, 27 + bob, 1); px(42, 27 + bob, 1);
    });
    // Vivid saturated blue flames burning inside black sockets!
    clr();
    const h1 = 4.2 + Math.sin(a * 3) * 1.4;
    const h2 = 3.6 + Math.cos(a * 3) * 1.2;
    flame(42, 21 + bob, 1.8, h1, [14, 15, 16, 17], a * 3);
    flame(35, 21 + bob, 1.5, h2, [14, 15, 16, 17], a * 3 + 1.4);
    merge();
    part(() => {
      poly([[29, 29 + bob], [22, 37 + bob], [29, 42 + bob], [34, 35 + bob]], [2, 3, 4, 5]);
      oval(28, 42 + bob, 3, 2.5, [10, 11, 12, 13]);
      px(29, 45 + bob, 12); px(31, 44 + bob, 12);
    });

    flush();
    return canvas;
  };
})();
return lich_16bit;
},
function(){
const deathknight_16bit = (() => {
  // デスナイト　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [18, 14, 26], // 1: #120e1a
    [35, 32, 48], // 2: #232030
    [58, 53, 77], // 3: #3a354d
    [92, 85, 120], // 4: #5c5578
    [138, 130, 171], // 5: #8a82ab
    [90, 17, 34], // 6: #5a1122
    [153, 27, 51], // 7: #991b33
    [217, 50, 69], // 8: #d93245
    [255, 112, 112], // 9: #ff7070
    [255, 41, 59], // 10: #ff293b
    [255, 133, 71], // 11: #ff8547
    [255, 244, 168], // 12: #fff4a8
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
    const sy = Math.round(br * 1.3);
    const cw = Math.sin(a - 0.8) * 5.0;

    part(() => {
      poly([
        [33, 25 + sy], [17, 33], [9 - cw * 0.7, 50], [15 - cw * 0.5, 55],
        [12 - cw, 62], [22 - cw * 0.5, 57], [28, 61], [36, 54], [42, 38]
      ], [6, 7, 8, 9]);
      line(26, 30, 18 - cw * 0.5, 51, 6);
    });
    part(() => {
      box(40, 47, 7, 13, [2, 3, 4]);
      poly([[39, 59], [50, 59], [52, 64], [39, 64]], [2, 3, 4]);
      poly([[45, 50], [49, 49], [46, 54]], [4, 5]);
    });
    part(() => {
      box(26, 47, 8, 13, [2, 3, 4, 5]);
      poly([[25, 59], [36, 59], [38, 64], [24, 64]], [2, 3, 4, 5]);
      poly([[33, 50], [38, 49], [34, 55]], [4, 5]);
    });
    part(() => {
      oval(49, 29 + sy, 5.5, 4.5, [2, 3, 4]);
      poly([[52, 26 + sy], [58, 22 + sy], [54, 30 + sy]], [3, 4]);
      tube([[49, 34 + sy], [54, 42 + sy], [53, 49 + sy]], [4.0, 3.5, 3.2], [2, 3, 4]);
      disc(53, 51 + sy, 3.6, [2, 3, 4]);
    });
    // Angular dark breastplate & ribbed tassets
    part(() => {
      poly([[25, 25 + sy], [49, 25 + sy], [44, 45 + sy], [30, 45 + sy]], [2, 3, 4, 5]);
      poly([[32, 28 + sy], [44, 28 + sy], [39, 39 + sy]], [2, 3, 4]);
      poly([[34, 30 + sy], [42, 30 + sy], [39, 37 + sy]], [6, 7, 8]);
      // Spiked waist tassets
      poly([[25, 44], [33, 44], [31, 52], [24, 50]], [2, 3, 4, 5]);
      poly([[34, 44], [40, 44], [39, 53], [34, 51]], [2, 3, 4]);
      poly([[41, 44], [48, 44], [47, 51], [41, 51]], [2, 3, 4]);
      box(26, 43, 21, 3, [6, 7, 8]);
    });
    // Menacing angular horned greathelm with T-visor!
    part(() => {
      poly([[31, 14 + sy], [22, 5 + sy], [26, 17 + sy]], [3, 4, 5]);
      poly([[43, 14 + sy], [53, 6 + sy], [47, 17 + sy]], [3, 4, 5]);
      poly([[29, 24 + sy], [29, 13 + sy], [36, 9 + sy], [45, 11 + sy], [48, 17 + sy], [45, 26 + sy], [35, 26 + sy]], [2, 3, 4, 5]);
      // Plume crest
      poly([[32, 10 + sy], [26, 6 + sy], [37, 8 + sy]], [6, 7, 8, 9]);
      // Dark T-visor slit
      box(36, 17 + sy, 11, 3, [1]);
      box(41, 18 + sy, 2, 7, [1]);
    });
    clr();
    const glow = Math.sin(a * 2) > 0.1 ? 12 : 11;
    px(39, 18 + sy, 10); px(40, 18 + sy, glow);
    px(44, 18 + sy, 10); px(45, 18 + sy, 11);
    merge();
    part(() => {
      poly([[18, 28 + sy], [22, 22 + sy], [33, 24 + sy], [32, 34 + sy], [19, 34 + sy]], [2, 3, 4, 5]);
      poly([[19, 26 + sy], [12, 19 + sy], [22, 22 + sy]], [3, 4, 5]);
      poly([[26, 23 + sy], [26, 16 + sy], [30, 23 + sy]], [4, 5]);
      tube([[23, 34 + sy], [20, 44 + sy], [25, 50 + sy]], [4.4, 3.8, 3.6], [2, 3, 4, 5]);
      disc(25, 52 + sy, 4.1, [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return deathknight_16bit;
}
]);
