window.pixelBatch("2441-16bit",[
function(){
const orcwarrior_16bit = (() => {
  // オーク戦士　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [24, 28, 26], // 1: #181c1a
    [56, 77, 58], // 2: #384d3a
    [85, 115, 80], // 3: #557350
    [121, 158, 104], // 4: #799e68
    [168, 204, 141], // 5: #a8cc8d
    [69, 75, 97], // 6: #454b61
    [116, 125, 153], // 7: #747d99
    [173, 183, 209], // 8: #adb7d1
    [224, 230, 245], // 9: #e0e6f5
    [69, 39, 29], // 10: #45271d
    [115, 66, 41], // 11: #734229
    [163, 100, 62], // 12: #a3643e
    [158, 154, 146], // 13: #9e9a92
    [224, 220, 210], // 14: #e0dcd2
    [255, 253, 245], // 15: #fffdf5
    [255, 85, 51], // 16: #ff5533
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

    const br = Math.sin(a);
    const sy = Math.round(br * 2.0);
    const axeSw = Math.round(Math.sin(a - 0.3) * 3.5);
    const blink = t >= 34 && t <= 36;

    // Legs & heavy leather boots
    part(() => {
      tube([[40, 47], [43, 55], [44, 61]], [5.6, 4.6, 4.2], [2, 3, 4]);
      box(40, 58, 9, 6, [10, 11, 12]);
      tube([[27, 47], [25, 55], [24, 61]], [6.0, 5.0, 4.4], [2, 3, 4, 5]);
      box(20, 58, 10, 6, [10, 11, 12]);
    });
    // Massive bulky orc torso + leather belt
    part(() => {
      oval(33, 35 + sy, 13.5, 12.2, [2, 3, 4, 5]);
      oval(35, 33 + sy, 7.2, 5.0, [3, 4, 5]);
      poly([[21, 45], [46, 45], [47, 53], [20, 53]], [10, 11, 12]);
      box(22, 44, 23, 3, [6, 7, 8]);
      box(35, 43, 5, 5, [7, 8, 9]);
    });
    // Orc head with heavy jaw, pointy ears & twin lower tusks!
    part(() => {
      poly([[29, 20 + sy], [22, 16 + sy], [27, 23 + sy]], [2, 3, 4, 5]);
      oval(35, 21 + sy, 9.2, 8.2, [2, 3, 4, 5]);
      // Wide lower jaw
      poly([[33, 24 + sy], [46, 24 + sy], [45, 29 + sy], [34, 29 + sy]], [2, 3, 4]);
      line(35, 25 + sy, 45, 25 + sy, 1);
      // Big tusks!
      poly([[39, 25 + sy], [40, 20 + sy], [42, 25 + sy]], [13, 14, 15]);
      poly([[44, 25 + sy], [45, 21 + sy], [46, 25 + sy]], [13, 14, 15]);
      // Wild iron brow band
      line(28, 16 + sy, 43, 16 + sy, 7);
    });
    clr();
    eye(40, 19 + sy, 3, 2, 16, 17, 0, 1, blink, 1);
    merge();
    // Large iron BATTLEAXE held diagonally in BOTH hands!
    part(() => {
      // Wooden shaft
      tube([[29, 46 + sy], [54, 19 + axeSw]], [1.8, 1.8], [10, 11, 12]);
      // Huge double-curved iron battleaxe blade!
      poly([
        [49, 23 + axeSw], [58, 12 + axeSw], [65, 19 + axeSw],
        [63, 29 + axeSw], [55, 34 + axeSw], [51, 27 + axeSw]
      ], [6, 7, 8, 9]);
      line(63, 18 + axeSw, 62, 28 + axeSw, 9);
      line(56, 32 + axeSw, 62, 28 + axeSw, 9);
    });
    // Far hand gripping upper shaft
    part(() => {
      tube([[43, 30 + sy], [46, 33 + sy + axeSw * 0.3]], [4.2, 3.6], [2, 3, 4]);
      disc(46, 33 + sy + axeSw * 0.3, 4.0, [2, 3, 4]);
    });
    // Single heavy IRON SHOULDER PAULDRON on near shoulder + near arm gripping lower shaft!
    part(() => {
      oval(23, 29 + sy, 7.6, 5.8, [6, 7, 8, 9]);
      poly([[22, 24 + sy], [22, 18 + sy], [27, 24 + sy]], [7, 8, 9]);
      px(19, 29 + sy, 9); px(26, 29 + sy, 9);
      tube([[23, 34 + sy], [25, 42 + sy], [34, 41 + sy]], [4.6, 4.0, 3.8], [2, 3, 4, 5]);
      disc(35, 41 + sy, 4.2, [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return orcwarrior_16bit;
},
function(){
const darkmage_16bit = (() => {
  // 闇魔導士　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [17, 10, 26], // 1: #110a1a
    [35, 18, 56], // 2: #231238
    [66, 32, 102], // 3: #422066
    [108, 56, 163], // 4: #6c38a3
    [166, 106, 224], // 5: #a66ae0
    [140, 90, 24], // 6: #8c5a18
    [207, 147, 35], // 7: #cf9323
    [255, 212, 74], // 8: #ffd44a
    [14, 8, 20], // 9: #0e0814
    [255, 221, 51], // 10: #ffdd33
    [255, 254, 240], // 11: #fffef0
    [27, 8, 48], // 12: #1b0830
    [112, 32, 196], // 13: #7020c4
    [204, 107, 255], // 14: #cc6bff
    [255, 242, 255], // 15: #fff2ff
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
    const hem = sw * 3.5;
    const bob = Math.round(Math.sin(a) * 1.1);
    const orbY = 35 + Math.round(Math.cos(a * 2) * 3.2);
    const pulseR = 6.2 + Math.sin(a * 3) * 1.2;

    // Deep purple sweeping hooded robe
    part(() => {
      poly([
        [27, 25 + bob], [42, 25 + bob], [45, 46],
        [47 + hem * 0.3, 62], [35 + hem * 0.5, 64],
        [20 + hem, 62], [17 + hem * 0.7, 54], [23, 39]
      ], [2, 3, 4, 5]);
      // Gold mystic robe border & front stole
      line(21 + hem, 60, 45 + hem * 0.3, 60, 7);
      poly([[35, 25 + bob], [41, 25 + bob], [40, 58], [34, 58]], [6, 7, 8]);
      // Hood cowl & deep face shadow!
      poly([
        [17, 17 + bob], [25, 9 + bob], [40, 10 + bob],
        [46, 20 + bob], [44, 30 + bob], [26, 30 + bob], [21, 22 + bob]
      ], [2, 3, 4, 5]);
      line(41, 13 + bob, 44, 27 + bob, 8);
      oval(39, 21 + bob, 5.6, 6.2, [9]);
    });
    // Twin piercing yellow eyes deep inside hood!
    clr();
    px(38, 20 + bob, 10); px(39, 20 + bob, 11);
    px(42, 20 + bob, 10); px(43, 20 + bob, 11);
    merge();
    // Robe sleeves reaching out framing the floating magic orb!
    part(() => {
      poly([[35, 31 + bob], [49, 36 + bob], [46, 44 + bob], [32, 39 + bob]], [2, 3, 4, 5]);
      line(46, 36 + bob, 44, 42 + bob, 8);
    });
    // Floating pulsing BLACK-PURPLE MAGIC ORB rotating sparks!
    part(() => {
      disc(56, orbY, pulseR, [12, 13, 14]);
      oval(56, orbY, 3.8, 3.8, [12]);
      // Rotating violet-white energy arcs orbiting sphere!
      for (let k = 0; k < 4; k++) {
        const ang = a * 2 + k * Math.PI / 2;
        const ex = Math.round(56 + Math.cos(ang) * (pulseR + 2.2));
        const ey = Math.round(orbY + Math.sin(ang) * (pulseR + 1.5));
        px(ex, ey, 15); px(ex - 1, ey, 14);
      }
      px(54, orbY - 2, 15);
    });

    flush();
    return canvas;
  };
})();
return darkmage_16bit;
},
function(){
const hellhound_16bit = (() => {
  // ヘルハウンド　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [20, 12, 26], // 1: #140c1a
    [36, 29, 51], // 2: #241d33
    [61, 49, 82], // 3: #3d3152
    [92, 74, 120], // 4: #5c4a78
    [130, 107, 166], // 5: #826ba6
    [140, 21, 36], // 6: #8c1524
    [224, 48, 36], // 7: #e03024
    [255, 116, 38], // 8: #ff7426
    [255, 200, 51], // 9: #ffc833
    [255, 247, 168], // 10: #fff7a8
    [230, 41, 61], // 11: #e6293d
    [255, 240, 230], // 12: #fff0e6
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
    const fur = furTex(0.14);

    // Roaring orange FLAMES erupting along spine & tail! (behind & over back)
    part(() => {
      flame(21, 37, 4.5, 14 + Math.sin(a * 3) * 3, [6, 7, 8, 9, 10], a * 3);
      flame(28, 36, 5.2, 17 + Math.cos(a * 3) * 3.5, [6, 7, 8, 9, 10], a * 3 + 1.1);
      flame(36, 36, 5.0, 16 + Math.sin(a * 3 + 2) * 3, [6, 7, 8, 9, 10], a * 3 + 2.2);
      // Blazing tail flame whip curling left-up!
      flame(11, 39, 5.5, 19 + Math.sin(a * 4) * 3.5, [6, 7, 8, 9, 10], a * 4);
      flame(14, 38, 3.2, 11 + Math.cos(a * 4) * 2.5, [7, 8, 9], a * 4 + 1.8);
    });
    // Low jet-black tail
    part(() => {
      tube(curve([20, 44], [12, 43], [11, 35], 6), radLerp(3.0, 1.5, 6), [2, 3, 4]);
    });
    // Back crouching legs
    part(() => {
      tube([[28, 50], [25, 57], [28, 62]], [4.2, 2.9, 2.5], [2, 3, 4]);
      oval(30, 63, 4.0, 2.3, [2, 3, 4]);
      tube([[46, 48], [50, 55], [53, 61]], [3.8, 2.7, 2.4], [2, 3, 4]);
      oval(55, 62, 4.0, 2.3, [2, 3, 4]);
    });
    // Low muscular black hound torso
    part(() => {
      oval(33, 45 + sy * 0.5, 15, 8.8, [2, 3, 4, 5], fur);
      oval(43, 43 + sy, 7.8, 7.6, [2, 3, 4, 5]);
    });
    // Near crouching hind & front legs
    part(() => {
      oval(23, 48, 6.4, 6.6, [2, 3, 4, 5], fur);
      tube([[20, 53], [17, 59], [20, 63]], [4.4, 3.0, 2.6], [2, 3, 4, 5]);
      oval(23, 63, 4.4, 2.5, [2, 3, 4, 5]);
      tube([[42, 48], [45, 56], [47, 63]], [4.4, 3.0, 2.6], [2, 3, 4, 5]);
      oval(50, 63, 4.4, 2.5, [2, 3, 4, 5]);
    });
    // Fierce black hound head + ears + snarling fangs!
    part(() => {
      poly([[44, 32 + sy], [42, 23 + sy], [49, 29 + sy]], [2, 3, 4, 5]);
      poly([[49, 31 + sy], [52, 23 + sy], [55, 31 + sy]], [2, 3, 4]);
      oval(50, 35 + sy, 7.4, 6.0, [2, 3, 4, 5], fur);
      poly([[53, 33 + sy], [65, 35 + sy], [63, 39 + sy], [52, 39 + sy]], [2, 3, 4, 5]);
      poly([[53, 40 + sy], [62, 40 + sy], [61, 42 + sy], [52, 42 + sy]], [2, 3, 4]);
      px(64, 35 + sy, 1);
      px(59, 39 + sy, 12); px(62, 39 + sy, 12);
    });
    clr();
    eye(54, 33 + sy, 3, 2, 11, 10, 0, 1, false, 1);
    merge();

    flush();
    return canvas;
  };
})();
return hellhound_16bit;
},
function(){
const bonedragon_16bit = (() => {
  // ボーンドラゴン　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [25, 23, 36], // 1: #191724
    [126, 128, 153], // 2: #7e8099
    [181, 184, 204], // 3: #b5b8cc
    [224, 227, 240], // 4: #e0e3f0
    [255, 254, 248], // 5: #fffef8
    [78, 80, 104], // 6: #4e5068
    [141, 144, 171], // 7: #8d90ab
    [27, 108, 224], // 8: #1b6ce0
    [88, 196, 255], // 9: #58c4ff
    [212, 248, 255], // 10: #d4f8ff
    [255, 255, 255], // 11: #ffffff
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
    const wy = Math.round(flap * 5.0);
    const hy = Math.round(Math.sin(a - 0.4) * 1.4);
    const tw = Math.sin(a * 1.5) * 3.0;

    // Far bony wing frame (spokes, NO skin!)
    part(() => {
      tube([[35, 34], [30, 15 + wy], [22, 10 + wy]], [2.2, 1.8, 1.3], [6, 7]);
      line(30, 15 + wy, 35, 19 + wy, 7);
      line(30, 15 + wy, 38, 25 + wy * 0.5, 7);
    });
    // Long segmented curling bony tail!
    part(() => {
      const pts = curve([26, 48], [9, 51], [10 + tw, 31], 11);
      for (let i = 0; i < pts.length; i++) {
        const [tx, ty] = pts[i];
        disc(tx, ty, 3.0 - i * 0.14, [2, 3, 4, 5]);
        if (i % 2 === 0 && i < 8) line(tx, ty - 2, tx - 1, ty - 5, 5);
      }
    });
    // Back skeleton hind leg
    part(() => {
      tube([[34, 49], [31, 57], [34, 62]], [2.2, 1.8, 1.6], [6, 7]);
      poly([[32, 62], [40, 63], [36, 65], [31, 64]], [6, 7]);
    });
    // Exposed spine & RIBCAGE! (iconic undead dragon!)
    part(() => {
      tube(curve([26, 48], [36, 44], [46, 30 + hy], 10), radLerp(2.8, 2.2, 10), [2, 3, 4, 5]);
      // Curved bone ribs showing air gaps cleanly!
      for (let i = 0; i < 4; i++) {
        const rx = 29 + i * 4.2, ry = 44 - i * 1.4;
        tube(curve([rx, ry - 4], [rx + 4, ry + 1], [rx + 1, ry + 8], 5), radLerp(1.6, 1.1, 5), [2, 3, 4, 5]);
      }
      // Near hind skeleton leg & pelvis
      oval(27, 49, 4.2, 3.5, [2, 3, 4, 5]);
      tube([[26, 52], [22, 59], [26, 63]], [2.5, 1.9, 1.7], [2, 3, 4, 5]);
      poly([[23, 63], [32, 64], [27, 65], [22, 65]], [2, 3, 4, 5]);
      // Near front claw leg
      tube([[42, 46], [46, 55], [48, 63]], [2.4, 1.9, 1.7], [2, 3, 4, 5]);
      poly([[46, 63], [55, 64], [50, 65], [45, 65]], [2, 3, 4, 5]);
    });
    // Fierce horned dragon skull with blue-white eye fire!
    part(() => {
      // Swept curved bone horns
      tube(curve([46, 20 + hy], [38, 12 + hy], [32, 15 + hy], 6), radLerp(2.0, 0.8, 6), [2, 3, 4, 5]);
      oval(49, 23 + hy, 6.8, 5.2, [2, 3, 4, 5]);
      // Elongated skull snout
      poly([[52, 20 + hy], [65, 22 + hy], [63, 26 + hy], [52, 26 + hy]], [2, 3, 4, 5]);
      // Open toothy jaw
      poly([[51, 27 + hy], [61, 29 + hy], [60, 31 + hy], [50, 30 + hy]], [2, 3, 4]);
      px(55, 26 + hy, 5); px(58, 26 + hy, 5); px(61, 26 + hy, 5);
      // Dark eye socket
      oval(52, 22 + hy, 2.3, 2.2, [1]);
    });
    clr();
    flame(52, 23 + hy, 1.6, 5.0 + Math.sin(a * 3) * 1.5, [8, 9, 10, 11], a * 3);
    merge();
    // Large foreground bony DRAGON WING skeleton (dramatic fingers, no membrane!)
    part(() => {
      tube([[33, 37], [21, 18 + wy], [11, 14 + wy]], [2.5, 2.0, 1.5], [2, 3, 4, 5]);
      // Three radiating bony wing finger struts!
      tube([[21, 18 + wy], [9, 23 + wy * 0.85]], [1.5, 1.0], [3, 4, 5]);
      tube([[21, 18 + wy], [12, 30 + wy * 0.6]], [1.5, 1.0], [3, 4, 5]);
      tube([[21, 18 + wy], [20, 35 + wy * 0.35]], [1.5, 1.0], [3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return bonedragon_16bit;
},
function(){
const irongolem_16bit = (() => {
  // 鉄のゴーレム　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [24, 24, 34], // 1: #181822
    [56, 61, 77], // 2: #383d4d
    [93, 101, 122], // 3: #5d657a
    [140, 150, 173], // 4: #8c96ad
    [200, 209, 227], // 5: #c8d1e3
    [38, 41, 54], // 6: #262936
    [74, 80, 99], // 7: #4a5063
    [125, 16, 32], // 8: #7d1020
    [222, 33, 52], // 9: #de2134
    [255, 110, 94], // 10: #ff6e5e
    [255, 242, 153], // 11: #fff299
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
    const sy = Math.round(sw * 1.0);
    const armSw = Math.round(Math.sin(a - 0.4) * 2.4);
    const pulse = Math.sin(a * 2) * 0.5 + 0.5;

    // Far colossal riveted iron arm
    part(() => {
      box(48, 25 + sy - armSw * 0.3, 10, 16, [2, 3, 4]);
      box(50, 41 + sy - armSw, 11, 14, [2, 3, 4]);
      px(52, 43 + sy - armSw, 5); px(58, 43 + sy - armSw, 5);
    });
    // Massive pillar iron legs
    part(() => {
      box(39, 47, 10, 16, [2, 3, 4]);
      box(38, 60, 13, 5, [6, 7]);
      box(23, 47, 11, 16, [2, 3, 4, 5]);
      box(22, 60, 14, 5, [6, 7]);
      px(25, 50, 5); px(31, 50, 5);
    });
    // Angular riveted iron chest hulk + glowing red power core!
    part(() => {
      poly([[20, 23 + sy], [52, 23 + sy], [49, 46 + sy], [23, 46 + sy]], [2, 3, 4, 5]);
      // Angled shoulder trim & rivets
      line(23, 25 + sy, 49, 25 + sy, 5);
      px(23, 27 + sy, 5); px(49, 27 + sy, 5);
      px(25, 43 + sy, 5); px(46, 43 + sy, 5);
      // Heavy waist band
      box(23, 44, 26, 4, [6, 7]);
    });
    // Glowing RED POWER CORE pulsing inside chest cavity!
    clr();
    const cx = 38, cy = 34 + sy;
    oval(cx, cy, 5.2, 5.2, [1]);
    oval(cx, cy, 3.8 + pulse * 0.8, 3.8 + pulse * 0.8, [8, 9, 10]);
    oval(cx, cy, 1.8 + pulse * 0.5, 1.8 + pulse * 0.5, pulse > 0.5 ? [11] : [10]);
    merge();
    // Boxy riveted iron head with glowing red slit!
    part(() => {
      box(30, 12 + sy, 14, 11, [2, 3, 4, 5]);
      box(34, 16 + sy, 9, 3, [1]);
      px(36, 17 + sy, 9); px(37, 17 + sy, 10); px(40, 17 + sy, 10); px(41, 17 + sy, pulse > 0.5 ? 11 : 10);
      px(32, 14 + sy, 5); px(42, 14 + sy, 5);
    });
    // Near massive iron pauldron + forearm!
    part(() => {
      box(14, 23 + sy + armSw * 0.3, 12, 14, [2, 3, 4, 5]);
      box(12, 37 + sy + armSw, 13, 16, [2, 3, 4, 5]);
      px(16, 26 + sy + armSw * 0.3, 5); px(23, 26 + sy + armSw * 0.3, 5);
      px(14, 39 + sy + armSw, 5); px(22, 39 + sy + armSw, 5);
      line(14, 50 + sy + armSw, 22, 50 + sy + armSw, 1);
    });

    flush();
    return canvas;
  };
})();
return irongolem_16bit;
},
function(){
const crystalgolem_16bit = (() => {
  // 水晶ゴーレム　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [24, 20, 43], // 1: #18142b
    [56, 40, 122], // 2: #38287a
    [94, 70, 184], // 3: #5e46b8
    [138, 115, 232], // 4: #8a73e8
    [194, 184, 255], // 5: #c2b8ff
    [56, 152, 224], // 6: #3898e0
    [128, 224, 255], // 7: #80e0ff
    [232, 255, 255], // 8: #e8ffff
    [255, 255, 255], // 9: #ffffff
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

    const bob = Math.round(Math.sin(a) * 2.0);
    const glintIdx = Math.floor((t / N) * 5);

    // Far crystal cluster shoulder & arm
    part(() => {
      poly([[47, 25 + bob], [55, 19 + bob], [60, 29 + bob], [56, 37 + bob], [48, 33 + bob]], [2, 3, 4, 6]);
      poly([[50, 35 + bob], [61, 38 + bob], [59, 53 + bob], [50, 50 + bob]], [2, 3, 4, 5]);
    });
    // Crystalline angular pillar legs
    part(() => {
      poly([[39, 47], [48, 47], [51, 63], [40, 64]], [2, 3, 4, 6]);
      poly([[25, 47], [35, 47], [33, 64], [21, 63]], [2, 3, 4, 5, 6]);
    });
    // Multi-faceted crystal cluster torso!
    part(() => {
      poly([[24, 23 + bob], [48, 22 + bob], [52, 36 + bob], [45, 48 + bob], [26, 48 + bob], [21, 35 + bob]], [2, 3, 4, 5]);
      // Crisp bright geometric facet planes (gives dazzling crystal look without alpha<255!)
      poly([[24, 23 + bob], [37, 23 + bob], [35, 34 + bob], [22, 35 + bob]], [4, 5, 7]);
      poly([[38, 23 + bob], [48, 22 + bob], [51, 35 + bob], [40, 36 + bob]], [3, 4, 6]);
      poly([[26, 48 + bob], [35, 38 + bob], [45, 48 + bob]], [2, 3]);
    });
    // Glowing pure-WHITE CORE heart inside chest!
    clr();
    const cx = 37, cy = 35 + bob;
    poly([[cx, cy - 6], [cx + 5, cy], [cx, cy + 6], [cx - 5, cy]], [6, 7, 8]);
    poly([[cx, cy - 3], [cx + 2, cy], [cx, cy + 3], [cx - 2, cy]], [9]);
    merge();
    // Pointed crystal crown head!
    part(() => {
      poly([[32, 23 + bob], [31, 14 + bob], [37, 7 + bob], [44, 13 + bob], [43, 23 + bob]], [3, 4, 5, 7]);
      // Facet ridge
      line(37, 7 + bob, 37, 22 + bob, 8);
      // Glowing cyan eye slit
      px(39, 17 + bob, 8); px(40, 17 + bob, 9); px(42, 17 + bob, 8);
    });
    // Huge spiky crystal cluster foreground shoulder & arm!
    part(() => {
      poly([[12, 28 + bob], [16, 15 + bob], [24, 20 + bob], [29, 11 + bob], [31, 26 + bob], [25, 35 + bob], [14, 34 + bob]], [3, 4, 5, 7]);
      poly([[13, 35 + bob], [25, 34 + bob], [27, 52 + bob], [18, 56 + bob], [13, 49 + bob]], [2, 3, 4, 5, 7]);
      line(18, 17 + bob, 20, 32 + bob, 8);
      line(21, 36 + bob, 22, 52 + bob, 8);
    });
    // Sequential bright white glint sweeping across crystal corners!
    clr();
    const glints = [[17, 17 + bob], [37, 9 + bob], [55, 22 + bob], [21, 52 + bob], [47, 46 + bob]];
    const [gx, gy] = glints[glintIdx % glints.length];
    px(gx, gy, 9); px(gx - 1, gy, 8); px(gx + 1, gy, 8); px(gx, gy - 1, 8); px(gx, gy + 1, 8);
    merge();

    flush();
    return canvas;
  };
})();
return crystalgolem_16bit;
},
function(){
const livingarmor_16bit = (() => {
  // 動く鎧　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [24, 26, 40], // 1: #181a28
    [82, 88, 112], // 2: #525870
    [134, 144, 171], // 3: #8690ab
    [190, 200, 224], // 4: #bec8e0
    [238, 243, 255], // 5: #eef3ff
    [20, 30, 54], // 6: #141e36
    [30, 112, 232], // 7: #1e70e8
    [98, 200, 255], // 8: #62c8ff
    [212, 248, 255], // 9: #d4f8ff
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

    const twitch = (t % 12 < 3) ? 1 : 0;
    const armSw = Math.round(Math.sin(a) * 1.8);
    const sy = Math.round(Math.sin(a) * 1.4);
    const pulse = Math.sin(a * 2) > 0 ? 9 : 8;

    // Far silver arm (unarmed!)
    part(() => {
      oval(47, 29 + sy, 4.8, 4.2, [2, 3, 4, 5]);
      // Glowing blue joint seam
      line(46, 33 + sy, 50, 33 + sy, pulse);
      tube([[48, 34 + sy], [52 - armSw * 0.4, 42 + sy + twitch], [51 - armSw, 49 + sy]], [3.8, 3.2, 2.8], [2, 3, 4]);
      disc(51 - armSw, 50 + sy, 3.3, [2, 3, 4]);
    });
    // Silver greaves & armored sabatons
    part(() => {
      box(39, 47, 7, 13, [2, 3, 4]);
      poly([[38, 59], [49, 59], [50, 64], [38, 64]], [2, 3, 4]);
      // Glowing knee joint leak!
      line(39, 51, 46, 51, pulse);
      box(27, 47, 8, 13, [2, 3, 4, 5]);
      poly([[26, 59], [37, 59], [38, 64], [25, 64]], [2, 3, 4, 5]);
      line(27, 51, 35, 51, pulse);
    });
    // Hollow silver cuirass & waist tassets
    part(() => {
      poly([[26, 26 + sy], [47, 26 + sy], [43, 45 + sy], [30, 45 + sy]], [2, 3, 4, 5]);
      // Neck opening showing hollow glowing blue gap!
      oval(37, 26 + sy, 5.5, 2.0, [6]);
      line(34, 26 + sy, 40, 26 + sy, pulse);
      // Center breastplate bevel
      line(37, 28 + sy, 37, 44 + sy, 5);
      // Glowing waist seam
      box(27, 43, 19, 2, [6]);
      line(28, 44, 45, 44, 7);
      // Tassets
      poly([[26, 45], [35, 45], [34, 51], [26, 50]], [2, 3, 4, 5]);
      poly([[37, 45], [46, 45], [45, 51], [37, 50]], [2, 3, 4]);
    });
    // Iconic silver knight helmet with glowing blue slit!
    part(() => {
      // Plume/crest ridge
      poly([[32, 11 + sy], [37, 7 + sy], [42, 11 + sy]], [3, 4, 5]);
      poly([[29, 24 + sy], [29, 13 + sy], [36, 10 + sy], [44, 12 + sy], [47, 18 + sy], [44, 26 + sy], [34, 26 + sy]], [2, 3, 4, 5]);
      // Hollow visor slit glowing bright cyan-blue!
      box(35, 17 + sy, 11, 3, [6]);
      line(37, 18 + sy, 44, 18 + sy, 8);
      px(39, 18 + sy, pulse); px(42, 18 + sy, pulse);
      // Breath vents
      px(38, 22 + sy, 6); px(41, 22 + sy, 6); px(43, 22 + sy, 6);
    });
    // Near silver pauldron + arm (blue joint glow!)
    part(() => {
      oval(25, 29 + sy, 6.2, 4.8, [2, 3, 4, 5]);
      line(22, 33 + sy, 29, 33 + sy, pulse);
      tube([[24, 34 + sy], [21 + armSw * 0.4, 42 + sy - twitch], [24 + armSw, 49 + sy]], [4.0, 3.4, 3.2], [2, 3, 4, 5]);
      disc(24 + armSw, 51 + sy, 3.6, [2, 3, 4, 5]);
    });

    flush();
    return canvas;
  };
})();
return livingarmor_16bit;
},
function(){
const shadowstalker_16bit = (() => {
  // 影の魔物　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [10, 8, 18], // 1: #0a0812
    [20, 16, 33], // 2: #141021
    [35, 29, 54], // 3: #231d36
    [56, 47, 84], // 4: #382f54
    [86, 73, 125], // 5: #56497d
    [220, 230, 255], // 6: #dce6ff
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

    const bob = Math.round(Math.sin(a) * 2.5);
    const s1 = Math.sin(a * 2) * 3.2;
    const s2 = Math.cos(a * 2 + 1) * 3.5;
    const narrow = (t >= 18 && t <= 26) ? Math.sin((t - 18) * Math.PI / 8) : 0;

    // Swirling opaque smoky humanoid form with frayed smoke tendrils!
    part(() => {
      // Main billowing shadowy torso & legs dissolving into smoky wisps
      poly([
        [31, 24 + bob], [43, 24 + bob], [47, 42 + bob],
        [45 + s1 * 0.4, 58 + bob], [40 + s2 * 0.5, 52 + bob],
        [36 + s1 * 0.6, 62 + bob], [31 + s2 * 0.6, 54 + bob],
        [24 + s1, 61 + bob], [20 + s2 * 0.8, 49 + bob], [24, 36 + bob]
      ], [2, 3, 4, 5], ditherTex(0.18));
      // Raised clawing shadow arms flickering!
      tube(curve([41, 28 + bob], [50, 27 + bob + s1 * 0.5], [57, 36 + bob + s2 * 0.6], 7), radLerp(3.5, 1.0, 7), [2, 3, 4]);
      tube(curve([29, 28 + bob], [20, 29 + bob + s2 * 0.5], [14, 39 + bob + s1 * 0.5], 7), radLerp(3.6, 1.0, 7), [2, 3, 4, 5]);
      // Swirling shadowy head with smoky hair/wisps rising upward!
      oval(37, 19 + bob, 8.2, 8.0, [2, 3, 4, 5]);
      poly([[31, 14 + bob], [26 + s1 * 0.5, 6 + bob], [34, 11 + bob], [38 + s2 * 0.4, 5 + bob], [43, 13 + bob]], [2, 3, 4]);
      // Detached floating smoky wisps around silhouette (100% opaque!)
      for (let i = 0; i < 6; i++) {
        const ang = a + i * Math.PI / 3;
        const wx = Math.round(35 + Math.cos(ang) * 19 + Math.sin(a * 2 + i) * 2);
        const wy = Math.round(36 + bob + Math.sin(ang) * 22);
        px(wx, wy, 2); px(wx + 1, wy, 3);
      }
    }, 1);
    // Razor-sharp glowing WHITE EYES narrowing smoothly & opening!
    clr();
    const h = narrow > 0.45 ? 1 : (narrow > 0.15 ? 2 : 3);
    const ey = 19 + bob;
    poly([[35, ey - h + 1], [39, ey], [39, ey + Math.max(0, h - 1)], [35, ey + Math.max(0, h - 1)]], [6, 7]);
    poly([[41, ey], [45, ey - h + 1], [45, ey + Math.max(0, h - 1)], [41, ey + Math.max(0, h - 1)]], [6, 7]);
    merge();

    flush();
    return canvas;
  };
})();
return shadowstalker_16bit;
},
function(){
const giantspider_16bit = (() => {
  // 大クモ　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0], // 0: transparent
    [22, 13, 28], // 1: #160d1c
    [41, 22, 56], // 2: #291638
    [74, 38, 97], // 3: #4a2661
    [117, 64, 145], // 4: #754091
    [171, 112, 196], // 5: #ab70c4
    [158, 17, 41], // 6: #9e1129
    [237, 41, 60], // 7: #ed293c
    [255, 112, 112], // 8: #ff7070
    [216, 208, 224], // 9: #d8d0e0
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

    const dip = Math.round(Math.sin(a * 2) * 2.0);
    const l1 = Math.round(Math.max(0, Math.sin(a * 2)) * 5.0);
    const l2 = Math.round(Math.max(0, -Math.sin(a * 2)) * 5.0);

    // 4 FAR segmented hairy legs
    const backLegs = [
      [[38, 41 + dip], [43, 25 + dip], [52, 20]],
      [[42, 42 + dip], [50, 29 + dip], [60, 27]],
      [[45, 44 + dip], [55, 36 + dip], [64, 42]],
      [[47, 46 + dip], [56, 46 + dip - l2], [65, 55 - l2]]
    ];
    for (const [p0, p1, p2] of backLegs) {
      part(() => { tube([p0, p1, p2], [2.4, 2.0, 1.2], [2, 3, 4]); });
    }
    // Giant round dark-purple ABDOMEN with vivid RED HOURGLASS marking!
    part(() => {
      oval(27, 36 + dip, 14.5, 13.0, [2, 3, 4, 5]);
      // Crisp vivid red hourglass!
      poly([[22, 29 + dip], [30, 29 + dip], [26, 36 + dip]], [6, 7, 8]);
      poly([[26, 36 + dip], [30, 43 + dip], [22, 43 + dip]], [6, 7, 8]);
      // Glossy specular highlight on shell
      oval(20, 29 + dip, 3.5, 2.2, [5]);
    });
    // Cephalothorax head facing right + red compound eyes + fangs!
    part(() => {
      oval(44, 43 + dip, 8.8, 7.2, [2, 3, 4, 5]);
      // Chelicerae fangs!
      poly([[50, 46 + dip], [55, 50 + dip], [51, 52 + dip]], [2, 3, 4]);
      px(54, 51 + dip, 9);
      poly([[47, 48 + dip], [51, 52 + dip], [48, 53 + dip]], [2, 3, 4]);
    });
    // Cluster of vivid RED multiple eyes!
    clr();
    px(48, 40 + dip, 8); px(49, 40 + dip, 7);
    px(51, 41 + dip, 8); px(52, 41 + dip, 7);
    px(47, 42 + dip, 7); px(50, 43 + dip, 8); px(52, 43 + dip, 7);
    merge();
    // 4 NEAR segmented hairy legs (front legs lift alternately!)
    const frontLegs = [
      [[35, 43 + dip], [26, 36 + dip], [15, 49]],
      [[39, 44 + dip], [31, 44 + dip], [21, 58]],
      [[42, 46 + dip], [38, 52 + dip], [33, 64]],
      [[46, 47 + dip], [50, 50 + dip - l1], [59, 61 - l1]]
    ];
    for (const [p0, p1, p2] of frontLegs) {
      part(() => {
        tube([p0, p1, p2], [2.7, 2.2, 1.3], [2, 3, 4, 5]);
      });
    }

    flush();
    return canvas;
  };
})();
return giantspider_16bit;
},
function(){
const carnivorousplant_16bit = (() => {
  // 人食い花　12fps・48コマ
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
    [25, 77, 44], // 2: #194d2c
    [43, 130, 63], // 3: #2b823f
    [82, 186, 80], // 4: #52ba50
    [150, 232, 107], // 5: #96e86b
    [89, 20, 50], // 6: #591432
    [158, 35, 72], // 7: #9e2348
    [217, 69, 99], // 8: #d94563
    [255, 128, 149], // 9: #ff8095
    [56, 12, 36], // 10: #380c24
    [201, 42, 74], // 11: #c92a4a
    [216, 214, 224], // 12: #d8d6e0
    [255, 254, 247], // 13: #fffef7
    [255, 232, 112], // 14: #ffe870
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

    const snap = Math.sin(a * 2) * 0.5 + 0.5;
    const jawAng = 0.28 + snap * 0.52;
    const lw = Math.sin(a) * 3.0;
    const headSway = Math.round(Math.sin(a - 0.5) * 1.8);

    // Jagged serrated leaves fanning from stem base (NO pot, NO ground!)
    part(() => {
      // Back right leaf
      poly([
        [33, 56], [45, 51 + lw * 0.5], [56, 47 + lw], [52, 53 + lw * 0.6],
        [58, 56 + lw * 0.6], [47, 59 + lw * 0.3], [35, 62]
      ], [2, 3, 4]);
      // Left front serrated leaf
      poly([
        [31, 56], [19, 50 - lw * 0.5], [10, 46 - lw], [16, 53 - lw * 0.6],
        [10, 57 - lw * 0.6], [22, 60 - lw * 0.3], [31, 62]
      ], [2, 3, 4, 5]);
      line(30, 58, 13, 49 - lw * 0.8, 5);
    });
    // Thick curved green stem supporting bulbous head
    part(() => {
      tube(curve([32, 60], [22, 46], [30 + headSway, 30], 10), radLerp(4.4, 3.6, 10), [2, 3, 4, 5]);
      // Base root-bulb bottom (NO pot!)
      oval(32, 60, 7.2, 4.0, [2, 3, 4, 5]);
      // Stem green collar leaves (calyx!)
      poly([[22 + headSway, 31], [15 + headSway, 27], [24 + headSway, 24]], [2, 3, 4, 5]);
      poly([[24 + headSway, 33], [17 + headSway, 37], [28 + headSway, 36]], [2, 3, 4, 5]);
    });
    // Open snapping carnivorous flower head!
    const hx = 34 + headSway, hy = 29;
    const ux = hx + Math.cos(-jawAng) * 20, uy = hy + Math.sin(-jawAng) * 20;
    const lx = hx + Math.cos(jawAng * 0.85) * 19, ly = hy + Math.sin(jawAng * 0.85) * 19;
    // Deep maw interior + coiled tongue
    part(() => {
      poly([[hx, hy - 3], [ux, uy + 2], [hx + 12, hy], [lx, ly - 2], [hx, hy + 4]], [10, 11]);
      // Upper jaw dome (red-purple with pale spots!)
      poly([
        [hx - 6, hy], [hx + 1, hy - 14], [hx + 16, hy - 16],
        [ux + 4, uy - 2], [ux, uy + 3], [hx + 2, hy]
      ], [6, 7, 8, 9]);
      // Lower jaw bowl
      poly([
        [hx - 6, hy], [hx + 2, hy + 2], [lx, ly - 2],
        [lx + 3, ly + 4], [hx + 12, hy + 13], [hx + 1, hy + 11]
      ], [6, 7, 8, 9]);
      // Pale monster spots on bulb!
      disc(hx + 3, hy - 8, 1.8, [13, 14]);
      disc(hx + 12, hy - 11, 2.2, [13, 14]);
      disc(hx + 9, hy + 8, 1.9, [13, 14]);
      // Sharp white FANGS lining upper & lower jaws!
      for (let i = 0; i < 4; i++) {
        const fx = hx + 7 + i * 4.2;
        const fuy = hy - 2 - Math.round((i + 1) * jawAng * 3.8);
        const fly = hy + 3 + Math.round((i + 1) * jawAng * 3.0);
        poly([[fx - 1, fuy], [fx + 1, fuy + 5], [fx + 3, fuy]], [12, 13]);
        poly([[fx - 1, fly], [fx + 1, fly - 5], [fx + 3, fly]], [12, 13]);
      }
      // Small curving pink-red tongue flicking inside!
      tube(curve([hx + 4, hy + 1], [hx + 12, hy - 1], [hx + 17, hy + 4], 5), radLerp(2.1, 1.1, 5), [9, 11]);
    });

    flush();
    return canvas;
  };
})();
return carnivorousplant_16bit;
}
]);
