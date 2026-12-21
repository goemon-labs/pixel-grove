window.pixelBatch("2431-mono",[
function(){
const goldslime_mono = (() => {
  // 黄金スライム　12fps・48コマ
  const S = 160;
  const N = 48;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = -1; oy = 6; sc = 2.36;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const squish = Math.sin(a * 2);
    const hop = Math.max(0, squish);
    const sx = 1 - hop * 0.12 - Math.min(0, squish) * 0.16;
    const sy = 1 + hop * 0.16 + Math.min(0, squish) * 0.14;
    const by = 52 - hop * 7.0;
    const cx = 34;

    part(() => {
      poly([[cx - 4.2, by - 25 * sy], [cx, by - 31 * sy], [cx + 4.2, by - 24 * sy]], [6.8, 0.0]);
      oval(cx, by - 11 * sy, 20 * sx, 15.5 * sy, [9.2, 0.2], txStipple(1.0));
      oval(cx, by - 6 * sy, 22 * sx, 10.5 * sy, [9.2, 0.2], txStipple(1.0));
      // Radiant golden inner core sheen
      oval(cx - 4, by - 14 * sy, 10.5 * sx, 6.8 * sy, [2.2, 0.0]);
      oval(cx - 10 * sx, by - 17 * sy, 4.2, 2.4, [0.0, 0.0]);
      solidOval(cx - 13 * sx, by - 13 * sy, 1.3, 1.3, 1);
    }, 2);
    // 3 orbiting bright white sparkle crosses
    for (let k = 0; k < 3; k++) {
      const ang = a + k * Math.PI * 2 / 3;
      const sxp = cx + Math.cos(ang) * 23;
      const syp = by - 14 + Math.sin(ang) * 13.5;
      const big = ((t + k * 8) % 16) < 6;
      if (big) sparkle(sxp, syp, 2.5);
      else part(() => { px(sxp, syp, 1, 2); }, 1);
    }
    // Cute round glossy dark eyes facing right + radiant glint flecks
    eye(cx + 5.2, by - 10 * sy, 2.1, 2.5, false, 0, 'dark');
    eye(cx + 12.4, by - 10 * sy, 1.9, 2.4, false, 0, 'dark');
    part(() => {
      px(cx - 4, by - 5 * sy, 1, 2);
      px(cx + 2, by - 2 * sy, 1, 2);
    }, 0);
    flush();
    return canvas;
  };
})();
return goldslime_mono;
},
function(){
const mimicbox_mono = (() => {
  // ミミック　12fps・48コマ
  const S = 160;
  const N = 48;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = 0; oy = 1; sc = 2.3;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const snap = Math.abs(Math.sin(a * 2 + 0.78));
    const open = 7 + snap * 8.5;
    const tw = Math.sin(a * 2) * 3.4;
    const WOOD = [10.6, 2.8];
    const IRON = [12.8, 4.4];
    const MAW = [15.4, 13.8];
    const TONGUE = [11.6, 2.8];

    // Open upper wooden lid angled up-right with iron straps & upper fangs
    part(() => {
      const ly = 32 - open;
      poly([[11, 32], [47, 32], [53, ly + 4], [15, ly - 5]], WOOD, txWood(3.4));
      line(15, ly - 4, 52, ly + 4, 1, 2);
      poly([[18, 32], [24, 32], [28, ly - 2], [22, ly - 3]], IRON, txMetal(2.2));
      poly([[38, 32], [44, 32], [48, ly + 3], [42, ly + 2]], IRON, txMetal(2.2));
      poly([[14, 32], [49, 32], [51, ly + 6], [16, ly + 1]], MAW);
      for (let i = 0; i < 6; i++) {
        const fx = 18 + i * 5.2;
        const fy = 32 - (open - 5) * 0.45;
        solidPoly([[fx, fy], [fx + 2.2, fy + 6.2], [fx + 4.2, fy]], 1);
      }
    }, 2);
    // Dark cavernous maw + twin glowing eyes peeking out
    part(() => {
      poly([[12, 31], [52, 31], [52, 41], [12, 41]], MAW);
      solidOval(28, 34.4, 3.2, 2.6, 1);
      solidOval(40, 34.4, 3.2, 2.6, 1);
      solidOval(29, 34.4, 1.0, 1.4, 2);
      solidOval(41, 34.4, 1.0, 1.4, 2);
      px(27.2, 33.2, 1, 2);
      px(39.2, 33.2, 1, 2);
    }, 2);
    // Lower wood-plank chest box + lower fangs + riveted iron straps & lock plate
    part(() => {
      for (let i = 0; i < 6; i++) {
        const fx = 17 + i * 5.2;
        solidPoly([[fx, 41], [fx + 2.2, 34], [fx + 4.2, 41]], 1);
      }
      box(11, 40, 42, 20, WOOD, false, txWood(3.4));
      line(12, 47, 52, 47, 2, 2);
      line(12, 54, 52, 54, 2, 2);
      box(11, 40, 5, 20, IRON, false, txMetal(2.2));
      box(48, 40, 5, 20, IRON, false, txMetal(2.2));
      box(29, 40, 7, 20, IRON, false, txMetal(2.2));
      box(11, 57, 42, 3, IRON);
      // Rivet dots on iron straps
      for (let y = 43; y <= 55; y += 5) {
        px(13.5, y, 1, 2); px(50.5, y, 1, 2);
      }
      // Lock plate & keyhole
      box(30, 42, 5, 6, [6.8, 0.2], false, txMetal(2.0));
      solidBox(31.8, 43.8, 1.4, 2.5, 2);
    }, 2);
    // Long thick writhing tongue sticking out right-down
    partGap(() => {
      tube(curve([41, 39], [56, 40 + tw], [60, 55 + tw * 0.6], 9),
        [4.2, 4.4, 4.2, 3.9, 3.5, 3.1, 2.6, 2.0, 1.4, 0.9], TONGUE, txHatch(1.8, 5));
      const tc = curve([43, 40], [52, 43 + tw * 0.5], [56, 47 + tw * 0.5], 6);
      for (let i = 0; i < tc.length - 1; i++) line(tc[i][0], tc[i][1], tc[i + 1][0], tc[i + 1][1], 2, 2);
    }, 2);
    flush();
    return canvas;
  };
})();
return mimicbox_mono;
},
function(){
const gazer_mono = (() => {
  // 浮遊魔眼　12fps・48コマ
  const S = 160;
  const N = 48;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = 5; oy = 5; sc = 2.2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.sin(a) * 2.8;
    const cx = 34, cy = 34 + bob;
    const blink = t >= 30 && t <= 34;
    const ORB = [11.8, 3.2];

    // 6 slender undulating radiating tentacles tipped with mini-eyes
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
        tube(curve([sx, sy], [mx, my], [ex, ey], 8), radLerp(2.8, 1.1, 8), ORB, txStipple(1.6));
        disc(ex, ey, 2.1, [2.0, 0.0]);
        solidOval(ex + Math.cos(ang) * 0.6, ey + Math.sin(ang) * 0.6, 0.85, 0.85, 2);
      }, 2);
    }
    // Giant textured floating orb body
    part(() => {
      oval(cx, cy, 16.5, 15.8, ORB, txCross(1.8, 6));
      line(cx - 8, cy - 11.2, cx + 6, cy - 12.2, 1, 1);
      line(cx - 12, cy + 8, cx - 7, cy + 12, 2, 2);
    }, 2);
    // Huge central RIGHT-FACING EYE with radial striations & vertical slit pupil!
    const ex = cx + 4, ey = cy;
    if (blink) {
      part(() => {
        oval(ex, ey, 10.5, 8.5, ORB, txHatch(1.8, 5));
        line(ex - 9.2, ey, ex + 9.2, ey, 2, 3);
        line(ex - 8, ey + 1.8, ex + 8, ey + 1.8, 1, 1);
      }, 2);
    } else {
      part(() => {
        solidOval(ex, ey, 10.8, 9.4, 2);
        oval(ex, ey, 9.8, 8.4, [2.0, 0.0]);
        // Engraved sclera veins
        line(ex - 8.2, ey - 2.2, ex - 4.2, ey - 0.8, 2, 1);
        line(ex - 8.0, ey + 3.0, ex - 4.0, ey + 1.4, 2, 1);
        // Dark iris ring with radial engraving ticks
        solidOval(ex + 2, ey, 5.4, 5.8, 2);
        oval(ex + 2, ey, 4.4, 4.8, [9.2, 1.8]);
        for (let k = 0; k < 12; k++) {
          const ang = k * Math.PI * 2 / 12;
          line(ex + 2 + Math.cos(ang) * 2.2, ey + Math.sin(ang) * 2.4,
            ex + 2 + Math.cos(ang) * 4.5, ey + Math.sin(ang) * 4.8, 2, 1);
        }
        // Razor vertical slit pupil + crisp upper-left catchlight
        solidOval(ex + 2.8, ey, 1.5, 4.0, 2);
        oval(ex - 0.8, ey - 2.8, 1.7, 1.5, [0.0, 0.0]);
      }, 1);
    }
    flush();
    return canvas;
  };
})();
return gazer_mono;
},
function(){
const wraith_mono = (() => {
  // レイス　12fps・48コマ
  const S = 160;
  const N = 48;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = 6; oy = 4; sc = 2.14;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.sin(a) * 2.8;
    const sw = Math.sin(a - 0.7) * 4.2;
    const ROBE = [13.8, 5.8];
    const SMOKE = txSmoke(3.4);

    // Flowing tattered robe & smoky frayed hem (100% opaque wisps!)
    part(() => {
      poly([
        [30, 23 + bob], [45, 23 + bob], [49, 41 + bob],
        [45 + sw * 0.4, 58 + bob], [41 + sw * 0.6, 51 + bob],
        [37 + sw * 0.7, 62 + bob], [31 + sw * 0.8, 52 + bob],
        [24 + sw, 61 + bob], [21 + sw * 0.7, 50 + bob],
        [15 + sw * 0.9, 55 + bob], [22, 39 + bob]
      ], ROBE, SMOKE);
      // Fold lines down dark cloak
      line(31, 29 + bob, 27 + sw * 0.6, 50 + bob, 1, 1);
      line(39, 30 + bob, 37 + sw * 0.4, 53 + bob, 1, 1);
      // Draped spectral arms reaching right
      poly([[40, 28 + bob], [55, 34 + bob], [50, 42 + bob], [38, 36 + bob]], ROBE, SMOKE);
      line(55, 34 + bob, 59.5, 35.2 + bob, 1, 2);
      line(54, 37 + bob, 58.5, 39.2 + bob, 1, 2);
    }, 2, true);
    // Opaque fading smoke flecks below tattered hem
    for (let i = 0; i < 6; i++) {
      const tx = 18 + i * 5 + sw * (0.4 + i * 0.1);
      const ty = 59.5 + bob + ((i + t) % 4);
      part(() => { px(tx, ty, 2, 2); }, 1);
    }
    // Pointed draped hood with pitch-black void interior
    partGap(() => {
      poly([
        [18, 17 + bob], [26, 9 + bob], [41, 10 + bob],
        [49, 20 + bob], [47, 30 + bob], [28, 30 + bob], [23, 22 + bob]
      ], ROBE, SMOKE);
      solidOval(42, 22 + bob, 5.8, 6.2, 2);
    }, 2, true);
    // Twin piercing white glowing eyes inside hood void
    part(() => {
      const ew = Math.sin(a * 2) > 0 ? 1.9 : 1.5;
      solidOval(40.2, 21.2 + bob, ew, 1.1, 1);
      solidOval(45.0, 21.2 + bob, ew, 1.1, 1);
      px(40.2, 21.2 + bob, 1, 3);
      px(45.0, 21.2 + bob, 1, 3);
    }, 0);
    flush();
    return canvas;
  };
})();
return wraith_mono;
},
function(){
const banshee_mono = (() => {
  // バンシー　12fps・48コマ
  const S = 160;
  const N = 48;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = 7; oy = 4; sc = 2.12;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.sin(a) * 2.6;
    const sw = Math.sin(a - 0.6) * 4.2;
    const wail = Math.max(0, Math.sin(a * 2));
    const HAIR = [4.6, 0.0];
    const DRESS = [7.4, 0.2];

    // Wild billowing silver-white ghost hair locks
    part(() => {
      tube(curve([37, 14 + bob], [22, 12 + bob + sw * 0.4], [12.5 - sw * 0.75, 22 + bob], 8),
        [4.8, 5.2, 5.2, 4.8, 4.2, 3.2, 2.2, 1.2, 0.7], HAIR, txFur(1.8));
      tube(curve([33, 18 + bob], [19, 24 + bob], [14.5 - sw * 0.65, 39 + bob], 8),
        [4.4, 4.8, 4.8, 4.2, 3.6, 2.8, 2.0, 1.1, 0.6], HAIR, txFur(1.8));
      tube(curve([31, 13 + bob], [25, 6 + bob], [18.5 - sw * 0.45, 11 + bob], 6),
        [3.4, 3.6, 3.2, 2.4, 1.6, 1.0, 0.6], HAIR);
    }, 2);
    // Pale flowing tattered ghost dress & far outstretched arm
    part(() => {
      poly([
        [31, 28 + bob], [42, 28 + bob], [46, 45 + bob],
        [44 + sw * 0.4, 59 + bob], [38 + sw * 0.5, 55 + bob],
        [33 + sw * 0.7, 62 + bob], [26 + sw * 0.6, 56 + bob],
        [20 + sw * 0.85, 60 + bob], [25, 42 + bob]
      ], DRESS, txHatch(1.8, 6));
      tube([[41, 30 + bob], [51, 32 + bob], [55, 28 + bob]], [2.4, 1.9, 1.6], [4.5, 0.0]);
    }, 2);
    // Pale ghostly head + floating bangs
    part(() => {
      oval(38, 21 + bob, 6.8, 6.6, [3.2, 0.0]);
      poly([[31, 18 + bob], [34, 11 + bob], [44, 12 + bob], [46, 17 + bob], [41, 16 + bob], [36, 18 + bob]], HAIR);
    }, 2);
    // Hollow black eyes & opening/closing wailing mouth
    part(() => {
      solidOval(41.8, 20.0 + bob, 1.5, 2.1, 2);
      solidOval(36.0, 20.8 + bob, 1.3, 1.9, 2);
      const mh = 1.0 + wail * 2.5;
      solidOval(40.8, 25.0 + bob, 2.0, mh, 2);
    }, 0);
    // Near arm raised mournfully
    partGap(() => {
      tube([[33, 30 + bob], [29, 37 + bob], [38, 39 + bob]], [2.5, 2.0, 1.7], [4.5, 0.0]);
    }, 2);
    flush();
    return canvas;
  };
})();
return banshee_mono;
},
function(){
const ghoul_mono = (() => {
  // グール　12fps・48コマ
  const S = 160;
  const N = 48;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = 7; oy = 4; sc = 2.12;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const sy = sw * 1.4;
    const hy = Math.sin(a + 0.6) * 1.8;
    const armSw = Math.sin(a - 0.5) * 3.4;
    const FLESH = [10.8, 3.0];
    const FLESH_FAR = [12.8, 5.4];
    const RAGS = [13.2, 5.6];

    // Far gaunt clawed arm reaching right
    part(() => {
      tube([[42, 30 + sy], [52 - armSw * 0.4, 34 + sy], [57 - armSw, 42 + sy]], [3.2, 2.4, 2.0], FLESH_FAR);
      line(57 - armSw, 42 + sy, 62 - armSw, 45 + sy, 1, 2);
      line(56 - armSw, 44 + sy, 60 - armSw, 48 + sy, 1, 2);
    }, 2);
    // Thin bent undead legs
    part(() => {
      tube([[37, 46], [41, 55], [40, 62]], [3.5, 2.6, 2.2], FLESH_FAR);
      oval(43, 63, 4.2, 2.2, FLESH_FAR);
      tube([[28, 46], [24, 55], [27, 62]], [3.8, 2.8, 2.4], FLESH);
      oval(30, 63, 4.5, 2.4, FLESH);
    }, 2);
    // Hunched gaunt torso + prominent ribs + torn cloth rags
    part(() => {
      oval(33, 35 + sy, 10.5, 11.2, FLESH, txFur(2.4));
      line(34, 32.8 + sy, 41, 32.8 + sy, 2, 2);
      line(35, 36.0 + sy, 41, 36.0 + sy, 2, 2);
      line(36, 39.2 + sy, 40, 39.2 + sy, 2, 2);
      poly([[24, 44], [42, 44], [41, 54], [35, 50], [31, 55], [25, 51], [23, 53]], RAGS, txCross(2.2, 5));
    }, 2);
    // Forward-craning gaunt ghoul head + wild tufts + jagged grin
    part(() => {
      oval(42, 23 + hy, 7.6, 6.8, FLESH, txStipple(1.8));
      poly([[36, 18 + hy], [33, 14 + hy], [38, 16 + hy], [40, 12 + hy], [42, 16 + hy]], RAGS);
      line(41, 27 + hy, 48.5, 27 + hy, 2, 2);
      solidPoly([[42, 27 + hy], [42.8, 25 + hy], [43.6, 27 + hy]], 1);
      solidPoly([[44.8, 27 + hy], [45.6, 25 + hy], [46.4, 27 + hy]], 1);
      solidPoly([[47, 27 + hy], [47.8, 25.2 + hy], [48.5, 27 + hy]], 1);
    }, 2);
    eye(45, 22 + hy, 2.0, 1.35, false, 1, 'glow');
    // Near swinging long clawed arm
    partGap(() => {
      tube([[29, 32 + sy], [34 + armSw * 0.5, 42 + sy], [42 + armSw, 45 + sy]], [3.4, 2.5, 2.1], FLESH);
      line(42 + armSw, 45 + sy, 47 + armSw, 48 + sy, 1, 2);
      line(41 + armSw, 47 + sy, 45 + armSw, 51 + sy, 1, 2);
    }, 2);
    flush();
    return canvas;
  };
})();
return ghoul_mono;
},
function(){
const skeletonarcher_mono = (() => {
  // 骸骨弓兵　12fps・48コマ
  const S = 160;
  const N = 48;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = 7; oy = 5; sc = 2.1;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const draw = Math.sin(a) * 0.5 + 0.5;
    const pull = draw * 5.0;
    const nod = Math.sin(a - 0.4) * 1.6;
    const BONE = [5.2, 0.0];
    const CLOAK = [12.8, 4.8];
    const WOOD = [11.6, 3.2];

    // Curved wooden bow held in far hand
    part(() => {
      tube(curve([48, 17], [59, 33], [48, 49], 10), radLerp(1.6, 1.6, 10), WOOD, txWood(2.4));
    }, 2);
    // Crisp bowstring pulled back dynamically
    part(() => {
      line(48, 17, 45 - pull, 33, 2, 1);
      line(45 - pull, 33, 48, 49, 2, 1);
    }, 0);
    // Bone legs, feet & pelvis
    part(() => {
      tube([[37, 45], [39, 54], [40, 62]], [2.2, 1.8, 1.8], BONE);
      box(39, 62, 6, 3, BONE);
      tube([[30, 45], [28, 54], [27, 62]], [2.2, 1.8, 1.8], BONE);
      box(26, 62, 6, 3, BONE);
      oval(33, 45, 5.5, 3.2, BONE);
    }, 2);
    // Exposed ribcage & spine
    part(() => {
      tube([[33, 27], [33, 43]], [2.1, 2.0], BONE);
      oval(33, 32, 6.2, 2.0, BONE);
      oval(33, 36, 5.6, 1.8, BONE);
      oval(33, 40, 4.6, 1.6, BONE);
    }, 2);
    // Tattered dark ranger cloak & far bone arm holding bow grip
    part(() => {
      poly([[29, 25], [19, 36], [15, 48], [23, 46], [28, 51], [31, 37]], CLOAK, txHatch(2.2, 5));
      tube([[38, 29], [48, 33], [56, 33]], [1.9, 1.6, 1.6], BONE);
      disc(56, 33, 2.1, BONE);
    }, 2, true);
    // White skull + dark tattered ranger hood
    part(() => {
      oval(35, 19 + nod, 6.8, 6.4, BONE);
      poly([[33, 24 + nod], [41, 23 + nod], [40, 27 + nod], [33, 27 + nod]], BONE);
      solidOval(38, 19 + nod, 2.2, 2.1, 2);
      px(38, 19 + nod, 1, 2);
      for (let i = 0; i < 3; i++) line(35 + i * 2.1, 24.5 + nod, 35 + i * 2.1, 26.8 + nod, 2, 1);
      poly([
        [20, 20 + nod], [28, 10 + nod], [41, 11 + nod], [43, 16 + nod],
        [33, 15 + nod], [29, 23 + nod], [26, 26 + nod]
      ], CLOAK, txHatch(2.2, 5));
    }, 2, true);
    // Wooden arrow with fletching & steel arrowhead + near bone arm pulling string
    partGap(() => {
      line(37 - pull, 33, 59 - pull * 0.5, 33, 2, 2);
      line(37 - pull, 31.8, 41 - pull, 31.8, 1, 2);
      line(37 - pull, 34.2, 41 - pull, 34.2, 1, 2);
      poly([[58 - pull * 0.5, 30.8], [63.5 - pull * 0.5, 33], [58 - pull * 0.5, 35.2]], [5.5, 0.0]);
      tube([[30, 29], [28 - pull * 0.5, 35], [38 - pull, 33]], [2.0, 1.7, 1.7], BONE);
    }, 2);
    flush();
    return canvas;
  };
})();
return skeletonarcher_mono;
},
function(){
const skeletonknight_mono = (() => {
  // 骸骨騎士　12fps・48コマ
  const S = 160;
  const N = 48;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = 4; oy = 2; sc = 2.2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const raise = sw * 2.5;
    const cw = Math.sin(a - 0.8) * 4.2;
    const BONE = [5.2, 0.0];
    const STEEL = [10.4, 1.6];
    const CAPE = [12.8, 5.0];

    // Tattered swaying cape
    part(() => {
      poly([
        [31, 25], [16, 34], [10.5 - cw * 0.6, 54], [18 - cw * 0.4, 58],
        [24, 53], [30, 58], [36, 42]
      ], CAPE, txHatch(2.2, 5));
    }, 2, true);
    // Far bone arm
    part(() => {
      tube([[42, 30], [49, 34]], [2.2, 2.0], BONE);
    }, 2);
    // Bone legs + iron greaves/boots
    part(() => {
      tube([[38, 46], [40, 54], [41, 61]], [2.4, 2.2, 2.2], BONE);
      poly([[38, 59], [46, 59], [48, 64], [38, 64]], STEEL, txMetal(2.2));
      tube([[29, 46], [27, 54], [26, 61]], [2.4, 2.2, 2.2], BONE);
      poly([[24, 59], [33, 59], [35, 64], [24, 64]], STEEL, txMetal(2.2));
    }, 2);
    // Ribbed armored chestplate + belt
    part(() => {
      poly([[26, 26], [44, 26], [42, 46], [28, 46]], STEEL, txMetal(2.4));
      line(28, 32, 42, 32, 2, 2);
      oval(36, 36, 3.2, 1.8, [4.5, 0.0]);
      box(26, 44, 18, 3, [13.2, 5.4], false, txMetal(1.8));
    }, 2);
    // Rusted dome helmet over white skull + glowing eye inside dark socket
    part(() => {
      oval(36, 19, 7.6, 7.0, BONE);
      poly([[33, 24], [42, 23], [41, 27], [34, 27]], BONE);
      solidOval(39, 19, 2.5, 2.3, 2);
      solidOval(39.2, 19, 1.3, 1.2, 1);
      for (let i = 0; i < 3; i++) line(35 + i * 2.1, 24.5, 35 + i * 2.1, 26.8, 2, 1);
      poly([[28, 19], [28, 12], [36, 9], [44, 12], [44, 17], [33, 17], [30, 22]], STEEL, txMetal(2.4));
      box(41, 14, 2.2, 4.2, STEEL);
    }, 2);
    // Round iron shield held far-right
    partGap(() => {
      oval(49, 39, 7.5, 9.2, STEEL, txMetal(2.2));
      oval(49, 39, 4.5, 5.8, CAPE, txCross(1.8, 5));
      disc(49, 39, 2.0, [4.5, 0.0]);
    }, 2);
    // Raised iron sword + near pauldron & bone arm
    partGap(() => {
      const sx = 28, sy = 36 + raise;
      poly([[sx - 2, sy - 4], [sx + 1, sy - 7], [sx + 25, sy - 21 - raise], [sx + 29, sy - 20 - raise], [sx + 26, sy - 16 - raise]], [6.2, 0.0], txMetal(2.0));
      line(sx + 1, sy - 5, sx + 26, sy - 19 - raise, 1, 2);
      line(sx - 4, sy - 8, sx + 4, sy - 1, 2, 3);
      line(sx - 3, sy - 7, sx + 5, sy, 1, 1);
      oval(26, 29, 5.2, 4.2, STEEL, txMetal(2.2));
      tube([[25, 33], [23, 39 + raise * 0.4], [28, 36 + raise]], [2.2, 1.9, 1.9], BONE);
      disc(29, 36 + raise, 2.3, BONE);
    }, 2);
    flush();
    return canvas;
  };
})();
return skeletonknight_mono;
},
function(){
const goblinsentry_mono = (() => {
  // ゴブリン斥候　12fps・36コマ
  const S = 160;
  const N = 36;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = 2; oy = 0; sc = 2.46;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bounce = Math.max(0, Math.sin(a * 2)) * 2.3;
    const earTw = Math.sin(a * 2 + 0.7) * 1.4;
    const spLift = Math.sin(a * 2) * 1.9;
    const blink = t >= 26 && t <= 28;
    const SKIN = [10.6, 2.8];
    const SKIN_FAR = [12.6, 5.2];
    const LEATHER = [13.0, 5.4];

    // Far crouching leg
    part(() => {
      tube([[36, 46 + bounce], [41, 52 + bounce], [39, 57]], [3.4, 2.5, 2.2], SKIN_FAR);
      oval(41, 58, 4.0, 2.2, SKIN_FAR);
    }, 2);
    // Near crouching leg
    part(() => {
      tube([[28, 46 + bounce], [23, 52 + bounce], [26, 58]], [3.8, 2.8, 2.4], SKIN);
      oval(28, 59, 4.4, 2.4, SKIN);
    }, 2);
    // Leather tunic torso + belt
    part(() => {
      oval(33, 41 + bounce, 8.2, 8.2, LEATHER, txCross(2.2, 5));
      box(25, 42 + bounce, 16, 3, [14.0, 6.8]);
      solidBox(35.2, 42.4 + bounce, 2.2, 2.2, 1);
    }, 2);
    // Far green arm holding short wooden spear diagonally!
    part(() => {
      tube([[40, 36 + bounce], [45, 41 + bounce]], [2.5, 2.0], SKIN_FAR);
      line(18, 48 + bounce - spLift, 54, 34 + bounce + spLift, 2, 3);
      line(18, 47.4 + bounce - spLift, 54, 33.4 + bounce + spLift, 1, 1);
      poly([[52, 31 + bounce + spLift], [61, 31 + bounce + spLift], [54, 37 + bounce + spLift]], [5.5, 0.0]);
    }, 2);
    // Goblin head + hooked nose + long twitching pointed ears + leather hood
    part(() => {
      poly([[40, 22 + bounce], [50, 20 + bounce + earTw], [42, 26 + bounce]], SKIN_FAR);
      oval(34, 26 + bounce, 8.8, 7.6, SKIN, txStipple(1.5));
      poly([[41, 25 + bounce], [47, 27 + bounce], [41, 29 + bounce]], SKIN);
      line(38, 30 + bounce, 43, 30 + bounce, 2, 2);
      solidPoly([[40.5, 30 + bounce], [41.2, 28.4 + bounce], [41.9, 30 + bounce]], 1);
      poly([[22, 26 + bounce], [26, 16 + bounce], [39, 16 + bounce], [42, 21 + bounce], [33, 21 + bounce], [28, 28 + bounce]], LEATHER, txHatch(2.2, 4));
      poly([[27, 24 + bounce], [14, 19 + bounce - earTw], [25, 29 + bounce]], SKIN);
    }, 2);
    eye(39, 25 + bounce, 2.2, 1.35, blink, 1, 'slit');
    // Near arm gripping spear shaft
    partGap(() => {
      tube([[29, 37 + bounce], [27, 42 + bounce], [35, 42 + bounce]], [2.7, 2.2, 2.0], SKIN);
      disc(36, 42 + bounce, 2.2, SKIN);
    }, 2);
    flush();
    return canvas;
  };
})();
return goblinsentry_mono;
},
function(){
const goblinshaman_mono = (() => {
  // ゴブリン呪術師　12fps・48コマ
  const S = 160;
  const N = 48;
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out32 = new Uint32Array(frameData.data.buffer);
  // 0 = transparent, 1 = white, 2 = black
  const grid = new Uint8Array(S * S);
  const lay = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;
  let ox = 0, oy = 0, sc = 1;
  const X = v => ox + v * sc;
  const Y = v => oy + v * sc;
  const R = v => v * sc;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function mark(ix, iy) {
    if (ix < lx0) lx0 = ix;
    if (ix > lx1) lx1 = ix;
    if (iy < ly0) ly0 = iy;
    if (iy > ly1) ly1 = iy;
  }
  function put(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      lay[iy * S + ix] = c;
      mark(ix, iy);
    }
  }
  function putG(ix, iy, c) {
    if (ix >= 0 && ix < S && iy >= 0 && iy < S && c) {
      grid[iy * S + ix] = c;
    }
  }
  // Tone density: 0 = pure white, 16 = solid black
  function tone(d, x, y) {
    if (d <= 0.1) return 1;
    if (d >= 15.9) return 2;
    return bayer[y & 3][x & 3] < d ? 2 : 1;
  }
  // High-contrast copperplate ramp: rng = [shadowDensity, litDensity]
  function shade(rng, l, x, y, texMod) {
    let u = clamp(0.5 + l * 0.68, 0, 1);
    // Subtle S-curve for cleaner white highlights and richer ink shadows
    u = u * u * (3 - 2 * u);
    let d = rng[0] + (rng[1] - rng[0]) * u;
    if (texMod) d += texMod;
    return tone(d, x, y);
  }
  function clearLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) lay.fill(0, y * S + x0, y * S + x1 + 1);
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }
  function mergeLay() {
    if (lx1 >= lx0 && ly1 >= ly0) {
      const x0 = Math.max(0, lx0), x1 = Math.min(S - 1, lx1);
      const y0 = Math.max(0, ly0), y1 = Math.min(S - 1, ly1);
      for (let y = y0; y <= y1; y++) {
        const row = y * S;
        for (let x = x0; x <= x1; x++) {
          const v = lay[row + x];
          if (v) grid[row + x] = v;
        }
      }
    }
    clearLay();
  }
  function seal(thick = 2, rim = false) {
    if (lx1 < lx0 || ly1 < ly0) return;
    const t = thick;
    const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
    const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
    if (t >= 2) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (
            lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S] ||
            lay[i - S - 1] || lay[i - S + 1] || lay[i + S - 1] || lay[i + S + 1] ||
            lay[i - 2] || lay[i + 2] || lay[i - 2 * S] || lay[i + 2 * S]
          ) {
            grid[i] = 2;
          }
        }
      }
    } else if (t === 1) {
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, ly0); y <= Math.min(S - 1, ly1); y++) {
      const r = y * S;
      for (let x = Math.max(0, lx0); x <= Math.min(S - 1, lx1); x++) {
        const i = r + x;
        const v = lay[i];
        if (!v) continue;
        if (rim && y > 0 && x > 0 && (!lay[i - 1] || !lay[i - S])) {
          grid[i] = 1;
        } else {
          grid[i] = v;
        }
      }
    }
    clearLay();
  }
  function part(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    seal(thick, rim);
  }
  function partGap(fn, thick = 2, rim = false) {
    clearLay();
    fn();
    if (lx1 >= lx0 && ly1 >= ly0) {
      const t = thick + 1;
      const x0 = Math.max(t, lx0 - t), x1 = Math.min(S - 1 - t, lx1 + t);
      const y0 = Math.max(t, ly0 - t), y1 = Math.min(S - 1 - t, ly1 + t);
      for (let y = y0; y <= y1; y++) {
        const r = y * S;
        for (let x = x0; x <= x1; x++) {
          const i = r + x;
          if (lay[i] || !grid[i]) continue;
          if (lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S]) grid[i] = 1;
        }
      }
    }
    seal(thick, rim);
  }
  // Crisp procedural engraving texture modulators
  const txFur = (amp = 2.8) => (x, y) => {
    const a = ((x + y * 2) & 7);
    const b = ((x * 3 - y) & 15);
    if (a === 0 && (y % 5) !== 0) return amp;
    if (b === 3 && (y % 4) === 1) return -amp * 0.9;
    return 0;
  };
  const txFurDark = (amp = 3.4) => (x, y) => {
    if (((x * 2 + y) & 7) === 0 && ((x + y) % 3) !== 0) return -amp;
    if (((x - y * 2) & 7) === 2) return amp * 0.5;
    return 0;
  };
  const txScale = (amp = 3.8) => (x, y) => {
    const ry = y % 8;
    const shift = ((Math.floor(y / 8) & 1) * 5);
    const rx = (x + shift) % 10;
    const dx = rx - 5, dy = ry - 2;
    const d2 = dx * dx * 0.6 + dy * dy;
    if (d2 >= 18 && d2 <= 29 && ry >= 3) return amp * 2.0;
    if (ry === 1 && rx >= 3 && rx <= 7) return -amp * 1.4;
    return 0;
  };
  const txFeather = (amp = 3.2) => (x, y) => {
    const ry = y % 9;
    const shift = ((Math.floor(y / 9) & 1) * 5);
    const rx = (x + shift) % 10;
    if (ry === 8 && rx >= 2 && rx <= 8) return amp * 1.8;
    if (ry === 7 && (rx === 1 || rx === 9)) return amp * 1.4;
    if (ry <= 2 && rx >= 3 && rx <= 7) return -amp * 1.2;
    return 0;
  };
  const txHatch = (amp = 2.6, step = 4) => (x, y) => (((x + y) % step) === 0 ? amp : -amp * 0.45);
  const txCross = (amp = 2.4, step = 5) => (x, y) => {
    const h1 = ((x + y) % step) === 0;
    const h2 = ((x - y + 500) % step) === 0;
    return (h1 && h2) ? amp * 1.6 : ((h1 || h2) ? amp * 0.5 : -amp * 0.8);
  };
  const txWood = (amp = 2.8) => (x, y) => {
    const v = Math.sin(y * 0.78 + Math.sin(x * 0.14) * 1.6);
    return v > 0.65 ? amp * 1.6 : (v < -0.68 ? -amp * 1.1 : 0);
  };
  const txMetal = (amp = 2.8) => (x, y) => {
    const b = ((x + y) % 16);
    if (b <= 2) return -amp * 2.0;
    if (b === 3) return amp * 1.2;
    return ((x & 3) === 0 && (y & 3) === 0) ? amp * 0.5 : 0;
  };
  const txSmoke = (amp = 3.2) => (x, y) => {
    const n = hash2(x >> 1, y >> 1);
    return n > 0.72 ? -amp : (n < 0.22 ? amp * 0.8 : 0);
  };
  const txStipple = (amp = 1.6) => (x, y) => (hash2(x, y) - 0.5) * amp;
  // Geometry primitives (coordinates in 16bit logical grid, scaled by ox, oy, sc)
  function oval(cx, cy, rx, ry, rng, tex, ang = 0) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.6, R(rx)), gry = Math.max(0.6, R(ry));
    const pad = Math.ceil(Math.max(grx, gry)) + 1;
    const x0 = Math.max(0, Math.floor(gx - pad)), x1 = Math.min(S - 1, Math.ceil(gx + pad));
    const y0 = Math.max(0, Math.floor(gy - pad)), y1 = Math.min(S - 1, Math.ceil(gy + pad));
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx, dy = y - gy;
        const ux = (ca * dx + sa * dy) / grx;
        const uy = (-sa * dx + ca * dy) / gry;
        if (ux * ux + uy * uy <= 1.0) {
          const l = ux * -0.52 + uy * -0.78;
          const m = tex ? tex(x, y, ux, uy) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function disc(cx, cy, r, rng, tex) { oval(cx, cy, r, r, rng, tex); }
  function box(x, y, w, h, rng, hor, tex) {
    const x0 = Math.round(X(x)), y0 = Math.round(Y(y));
    const x1 = Math.round(X(x + w)), y1 = Math.round(Y(y + h));
    const rw = Math.max(1, x1 - x0), rh = Math.max(1, y1 - y0);
    for (let py = Math.max(0, y0); py < Math.min(S, y1); py++) {
      for (let px = Math.max(0, x0); px < Math.min(S, x1); px++) {
        const u = hor ? (px - x0) / rw : (py - y0) / rh;
        const l = 0.85 - u * 1.7;
        const m = tex ? tex(px, py) : 0;
        put(px, py, shade(rng, l, px, py, m));
      }
    }
  }
  function solidOval(cx, cy, rx, ry, col) {
    const gx = X(cx), gy = Y(cy), grx = Math.max(0.5, R(rx)), gry = Math.max(0.5, R(ry));
    const x0 = Math.max(0, Math.floor(gx - grx)), x1 = Math.min(S - 1, Math.ceil(gx + grx));
    const y0 = Math.max(0, Math.floor(gy - gry)), y1 = Math.min(S - 1, Math.ceil(gy + gry));
    for (let y = y0; y <= y1; y++) {
      const uy = (y - gy) / gry;
      for (let x = x0; x <= x1; x++) {
        const ux = (x - gx) / grx;
        if (ux * ux + uy * uy <= 1.0) put(x, y, col);
      }
    }
  }
  function solidBox(x, y, w, h, col) {
    const x0 = Math.max(0, Math.round(X(x))), y0 = Math.max(0, Math.round(Y(y)));
    const x1 = Math.min(S, Math.round(X(x + w))), y1 = Math.min(S, Math.round(Y(y + h)));
    for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) put(px, py, col);
  }
  function seg(ax, ay, bx, by, ra, rb, rng, tex) {
    const gx0 = X(ax), gy0 = Y(ay), gx1 = X(bx), gy1 = Y(by);
    const gra = Math.max(0.5, R(ra)), grb = Math.max(0.5, R(rb));
    const dx = gx1 - gx0, dy = gy1 - gy0;
    const l2 = dx * dx + dy * dy;
    const len = Math.sqrt(l2);
    const ux = len > 0.01 ? -dy / len : 0;
    const uy = len > 0.01 ? dx / len : -1;
    const rmax = Math.max(gra, grb) + 1;
    const x0 = Math.max(0, Math.floor(Math.min(gx0, gx1) - rmax));
    const x1 = Math.min(S - 1, Math.ceil(Math.max(gx0, gx1) + rmax));
    const y0 = Math.max(0, Math.floor(Math.min(gy0, gy1) - rmax));
    const y1 = Math.min(S - 1, Math.ceil(Math.max(gy0, gy1) + rmax));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = l2 > 0.01 ? clamp(((x - gx0) * dx + (y - gy0) * dy) / l2, 0, 1) : 0;
        const cx = gx0 + dx * t, cy = gy0 + dy * t;
        const r = gra + (grb - gra) * t;
        const rx = x - cx, ry = y - cy;
        if (rx * rx + ry * ry <= r * r) {
          const pr = (rx * ux + ry * uy) / Math.max(0.5, r);
          const l = (ux * -0.52 + uy * -0.78) * pr * 0.72 + ((rx * -0.52 + ry * -0.78) / Math.max(0.5, r)) * 0.45 + 0.14 * (1 - Math.abs(pr));
          const m = tex ? tex(x, y, t, pr) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function tube(pts, rads, rng, tex) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ra = rads[i], rb = rads[i + 1] !== undefined ? rads[i + 1] : ra;
      seg(a[0], a[1], b[0], b[1], ra, rb, rng, tex);
    }
  }
  function curve(p0, p1, p2, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, m = 1 - u;
      out.push([m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]]);
    }
    return out;
  }
  function radLerp(a, b, n) {
    const out = [];
    for (let i = 0; i <= n; i++) out.push(a + (b - a) * (i / n));
    return out;
  }
  function poly(pts, rng, tex) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minX = S, maxX = 0, minY = S, maxY = 0;
    for (const p of gpts) {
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
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const l = nx * -0.46 + ny * -0.76;
          const m = tex ? tex(x, y, nx, ny) : 0;
          put(x, y, shade(rng, l, x, y, m));
        }
      }
    }
  }
  function solidPoly(pts, col) {
    const gpts = pts.map(p => [X(p[0]), Y(p[1])]);
    let minY = S, maxY = 0;
    for (const p of gpts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(S - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = gpts.length - 1; i < gpts.length; j = i++) {
        const yi = gpts[i][1], yj = gpts[j][1];
        if ((yi > y + 0.5) !== (yj > y + 0.5)) {
          xs.push(gpts[i][0] + (y + 0.5 - yi) * (gpts[j][0] - gpts[i][0]) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(S - 1, Math.floor(xs[k + 1] + 0.5));
        for (let x = xa; x <= xb; x++) put(x, y, col);
      }
    }
  }
  function line(ax, ay, bx, by, col = 2, w = 2) {
    const x0 = Math.round(X(ax)), y0 = Math.round(Y(ay));
    const x1 = Math.round(X(bx)), y1 = Math.round(Y(by));
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, a = x0, b = y0;
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (;;) {
      for (let oy0 = r0; oy0 <= r1; oy0++) for (let ox0 = r0; ox0 <= r1; ox0++) put(a + ox0, b + oy0, col);
      if (a === x1 && b === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; a += sx; }
      if (e2 <= dx) { err += dx; b += sy; }
    }
  }
  function px(x, y, col = 2, w = 2) {
    const cx = Math.round(X(x)), cy = Math.round(Y(y));
    const r0 = -Math.floor((w - 1) / 2), r1 = Math.ceil((w - 1) / 2);
    for (let j = r0; j <= r1; j++) for (let i = r0; i <= r1; i++) put(cx + i, cy + j, col);
  }
  // Sharp, expressive 1-bit RPG eyes!
  // mode: 'human' (crisp upper lid + dark pill iris + bright glint), 'slit' (angled fierce monster eye),
  //       'glow' (dark recessed socket + glowing white slit/diamond), 'dark' (glossy black + specular glint)
  function eye(cx, cy, rx, ry, blink = false, brow = 0, mode = 'human') {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy));
    const grx = Math.max(2.2, R(rx)), gry = Math.max(1.8, R(ry));
    if (blink) {
      for (let i = -Math.round(grx) - 1; i <= Math.round(grx) + 1; i++) {
        putG(gx + i, gy, 2);
        putG(gx + i, gy + 1, 2);
      }
      return;
    }
    const px0 = Math.ceil(grx) + 1, py0 = Math.ceil(gry) + 1;
    if (mode === 'human') {
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const d2 = u * u + v * v;
          if (d2 > 1.25) continue;
          // Crisp upper lid lash (2px thick) + open white bottom sclera
          if (v < -0.45 && d2 >= 0.45) { putG(gx + dx, gy + dy, 2); continue; }
          if (d2 > 0.92 && v < 0.55) continue;
          if (Math.hypot((dx - grx * 0.18) / (grx * 0.42), dy / (gry * 0.72)) <= 1.0) {
            putG(gx + dx, gy + dy, 2);
          } else {
            putG(gx + dx, gy + dy, 1);
          }
        }
      }
      // Upper-left catchlight spark
      putG(gx, gy - 1, 1); putG(gx - 1, gy - 1, 1);
      // Heavy upper lash line
      for (let dx = -Math.round(grx) - 1; dx <= Math.round(grx); dx++) {
        const slope = brow !== 0 ? Math.round(dx * brow * 0.35) : 0;
        const ly = gy - Math.round(gry) - 1 + slope;
        putG(gx + dx, ly, 2);
        if (Math.abs(dx) < grx) putG(gx + dx, ly + 1, 2);
      }
    } else if (mode === 'slit' || mode === 'glow') {
      // Fierce angular almond socket with gleaming white inner eye + sharp slant!
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          const slant = (brow || 1) * u * 0.38;
          const d = Math.abs(u) * 0.72 + Math.abs(v - slant) * 1.15;
          if (d <= 1.45 && Math.abs(u) <= 1.25) {
            if (mode === 'glow') {
              putG(gx + dx, gy + dy, d < 0.72 ? 1 : 2);
            } else {
              if (d >= 0.92) putG(gx + dx, gy + dy, 2);
              else if (Math.abs(u - 0.18) < 0.28 && Math.abs(v - slant) < 0.65) putG(gx + dx, gy + dy, 2);
              else putG(gx + dx, gy + dy, 1);
            }
          }
        }
      }
      putG(gx - 1, gy - 1, 1);
    } else {
      // 'dark': glossy black oval eye + crisp specular highlight
      for (let dy = -py0; dy <= py0; dy++) {
        for (let dx = -px0; dx <= px0; dx++) {
          const u = dx / grx, v = dy / gry;
          if (u * u + v * v <= 1.05) putG(gx + dx, gy + dy, 2);
        }
      }
      const sx = gx - Math.max(1, Math.round(grx * 0.32));
      const sy = gy - Math.max(1, Math.round(gry * 0.32));
      putG(sx, sy, 1); putG(sx + 1, sy, 1); putG(sx, sy + 1, 1);
    }
  }
  // Roaring 1-bit ink-outlined flame; soul=true draws crisp bright white flame directly inside dark sockets (no outer black rim!)
  function flame(cx, cy, w, h, phase, soul = false) {
    const hh = Math.max(4, Math.round(R(h)));
    const gx = X(cx), gy = Y(cy), gw = Math.max(1.4, R(w));
    for (let dy = 0; dy <= hh; dy++) {
      const u = dy / hh;
      const sway = Math.sin(phase + u * 5.2) * u * (gw * 0.56);
      const rw = Math.max(0.9, gw * Math.pow(1 - u, 0.72) * (1 + 0.15 * Math.sin(phase * 1.7 + u * 4.2)));
      const x0 = Math.round(gx + sway - rw), x1 = Math.round(gx + sway + rw);
      const y = Math.round(gy - dy);
      for (let x = x0; x <= x1; x++) {
        const d = Math.abs(x - (gx + sway)) / Math.max(0.6, rw);
        const heat = (1 - u * 0.85) * 0.78 + (1 - d) * 0.72;
        if (soul) {
          if (heat > 0.52) putG(x, y, 1);
          else if (heat > 0.32 && ((x + y) & 1) === 0) putG(x, y, 1);
        } else {
          if (heat > 0.84) put(x, y, 1);
          else if (heat > 0.54) put(x, y, tone(4.2, x, y));
          else put(x, y, tone(11.0, x, y));
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    const gx = Math.round(X(cx)), gy = Math.round(Y(cy)), gr = Math.max(2, Math.round(R(r)));
    for (let i = -gr - 1; i <= gr + 1; i++) {
      putG(gx + i, gy - 1, 2); putG(gx + i, gy + 1, 2);
      putG(gx - 1, gy + i, 2); putG(gx + 1, gy + i, 2);
    }
    for (let i = -gr; i <= gr; i++) {
      putG(gx + i, gy, 1); putG(gx, gy + i, 1);
    }
    putG(gx - 1, gy - 1, 1); putG(gx + 1, gy + 1, 1);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      out32[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  ox = 7; oy = 4; sc = 2.14;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const lift = Math.max(0, sw) * 4.2;
    const fw = Math.sin(a * 2) * 2.4;
    const glow = Math.sin(a * 2) > 0;
    const SKIN = [10.8, 3.0];
    const SKIN_FAR = [12.8, 5.4];
    const HOOD = [13.2, 5.2];
    const BONE = [4.8, 0.0];

    // Legs & feet
    part(() => {
      tube([[37, 47], [39, 55], [40, 61]], [3.3, 2.6, 2.2], SKIN_FAR);
      oval(42, 62, 4.0, 2.2, SKIN_FAR);
      tube([[28, 47], [26, 55], [27, 61]], [3.5, 2.7, 2.3], SKIN);
      oval(29, 62, 4.2, 2.3, SKIN);
    }, 2);
    // Body, shaman loincloth & bright bone bead necklace
    part(() => {
      oval(33, 41, 8.5, 8.2, SKIN, txStipple(1.5));
      poly([[24, 44], [42, 44], [43, 53], [36, 50], [32, 54], [25, 50]], HOOD, txCross(2.2, 5));
      solidOval(30, 35, 1.1, 1.1, 1);
      solidOval(33, 36, 1.1, 1.1, 1);
      solidOval(36, 36, 1.1, 1.1, 1);
      solidOval(39, 35, 1.1, 1.1, 1);
    }, 2);
    // Swaying hood feathers behind head
    part(() => {
      poly([[26, 18], [18 - fw, 10], [23, 20]], [9.6, 1.8], txFeather(2.6));
      poly([[29, 17], [24 - fw, 6], [28, 17]], [6.8, 0.2], txFeather(2.6));
    }, 2);
    // Wooden staff + glowing radiating magic halo behind skull!
    const sy = 20 - lift;
    part(() => {
      tube([[51, 61 - lift * 0.5], [51, sy]], [1.8, 1.8], [12.0, 3.4], txWood(2.6));
      const hr = glow ? 8.8 : 6.8;
      oval(51, sy - 4, hr, hr * 0.92, [2.0, 0.0]);
      // Radiating arcane rays around staff halo
      for (let k = 0; k < 8; k++) {
        const ang = k * Math.PI / 4 + a * 0.5;
        line(51 + Math.cos(ang) * (hr + 0.6), sy - 4 + Math.sin(ang) * (hr + 0.6),
          51 + Math.cos(ang) * (hr + 3.2), sy - 4 + Math.sin(ang) * (hr + 3.2), 2, 1);
      }
      tube([[40, 37], [46, 39 - lift * 0.5], [51, 38 - lift * 0.6]], [2.5, 2.0, 2.0], SKIN_FAR);
    }, 1);
    // Crisp white bone skull cleanly sealed ON TOP of halo
    part(() => {
      oval(51, sy - 4, 4.6, 4.2, BONE);
      box(49, sy - 1, 5, 2, BONE);
      solidOval(49, sy - 4, 1.3, 1.3, 2);
      solidOval(53, sy - 4, 1.3, 1.3, 2);
      px(49, sy - 4, 1, 1); px(53, sy - 4, 1, 1);
      px(50, sy, 2, 1); px(52, sy, 2, 1);
    }, 2);
    // Goblin head + pointed ears + bone-ornamented hood
    part(() => {
      poly([[40, 22], [49, 20], [41, 26]], SKIN_FAR);
      oval(34, 26, 8.6, 7.6, SKIN, txStipple(1.5));
      poly([[41, 25], [47, 27], [41, 29]], SKIN);
      poly([[24, 27], [26, 15], [39, 15], [42, 20], [31, 21], [27, 28]], HOOD, txHatch(2.2, 4));
      poly([[38, 17], [43, 12], [40, 19]], BONE);
      poly([[26, 24], [15, 21], [25, 29]], SKIN);
    }, 2);
    eye(39, 25, 2.2, 1.35, false, 1, 'glow');
    // Near arm gestured
    partGap(() => {
      tube([[28, 37], [24, 42], [30, 44]], [2.5, 2.1, 1.9], SKIN);
    }, 2);
    flush();
    return canvas;
  };
})();
return goblinshaman_mono;
}
]);
