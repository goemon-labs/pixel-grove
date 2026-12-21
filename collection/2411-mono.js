window.pixelBatch("2411-mono",[
function(){
const dullahan_mono = (() => {
  // デュラハン　12fps・48コマ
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
    const sy = sw * 1.3;
    const cw = Math.sin(a - 0.9) * 4.0;
    const ARMOR = [13.8, 5.2];
    const ARMOR_FAR = [14.6, 8.0];
    const CAPE = [9.8, 2.4];
    const HELM = [8.2, 0.2];

    // Billowing cape behind headless knight
    part(() => {
      poly([
        [33, 28 + sy], [18, 35], [11 - cw * 0.6, 56], [20 - cw * 0.4, 60],
        [29, 55], [38, 60], [44, 40]
      ], CAPE, txHatch(2.4, 5));
      line(27, 32, 18 - cw * 0.4, 55, 2, 2);
      line(31, 34, 24 - cw * 0.2, 54, 1, 1);
    }, 2);
    // Far leg + sabaton
    part(() => {
      box(40, 48, 7, 12, ARMOR_FAR, false, txMetal(2.2));
      poly([[39, 59], [49, 59], [51, 64], [39, 64]], ARMOR_FAR);
    }, 2, true);
    // Near leg + sabaton
    part(() => {
      box(27, 48, 8, 12, ARMOR, false, txMetal(2.2));
      poly([[26, 59], [37, 59], [39, 64], [25, 64]], ARMOR);
      line(28.5, 50, 28.5, 58, 1, 1);
    }, 2, true);
    // Far armored arm
    part(() => {
      oval(48, 30 + sy, 4.8, 4.2, ARMOR_FAR);
      tube([[48, 34 + sy], [53, 42 + sy], [52, 48 + sy]], [3.8, 3.2, 2.9], ARMOR_FAR, txMetal(1.8));
      disc(52, 49 + sy, 3.2, ARMOR_FAR);
    }, 2, true);
    // Headless breastplate + dark neck collar cavity
    part(() => {
      poly([[25, 28 + sy], [48, 28 + sy], [43, 46 + sy], [30, 46 + sy]], ARMOR, txMetal(2.4));
      oval(37, 28 + sy, 7.6, 3.2, ARMOR);
      solidOval(37, 28 + sy, 4.8, 1.9, 2);
      line(37, 31 + sy, 37, 43 + sy, 1, 2);
      line(28, 30 + sy, 33, 43 + sy, 1, 1);
      box(27, 45, 19, 3.8, [7.2, 0.2], false, txMetal(2.0));
    }, 2, true);
    // Roaring spectral soul-flame rising from severed neck stump!
    part(() => {
      flame(37, 28 + sy, 6.6, 17.5 + Math.sin(a * 2) * 2.5, a * 3, false);
      flame(32, 28 + sy, 3.0, 10.5 + Math.cos(a * 2) * 2, a * 3 + 1.5, false);
      flame(42, 28 + sy, 2.8, 11.5 + Math.sin(a * 2 + 1) * 2, a * 3 + 3, false);
    }, 1);
    // Glowing knight-helmet head held under arm!
    partGap(() => {
      const hx = 43, hy = 40 + sy;
      poly([[hx - 5, hy - 6], [hx + 1, hy - 12], [hx + 5, hy - 6]], [6.5, 0.2]);
      poly([
        [hx - 6, hy + 4], [hx - 6, hy - 4], [hx, hy - 8],
        [hx + 7, hy - 5], [hx + 7, hy + 4], [hx + 2, hy + 7], [hx - 4, hy + 6]
      ], HELM, txMetal(2.2));
      solidBox(hx, hy - 2.2, 7.2, 3.2, 2);
      line(hx + 1.2, hy - 0.6, hx + 3.2, hy - 0.6, 1, 2);
      line(hx + 4.4, hy - 0.6, hx + 6.4, hy - 0.6, 1, 2);
      line(hx + 2, hy + 3.2, hx + 6, hy + 3.2, 2, 1);
      px(hx + 3, hy + 5, 2, 2);
      px(hx + 5.2, hy + 5, 2, 2);
    }, 2, true);
    // Near arm cradling the helmet
    partGap(() => {
      oval(24, 30 + sy, 6.2, 5.2, ARMOR, txMetal(2.2));
      tube([[24, 35 + sy], [27, 45 + sy], [40, 47 + sy]], [4.1, 3.6, 3.2], ARMOR, txMetal(2.0));
      disc(42, 47 + sy, 3.4, ARMOR);
    }, 2, true);
    flush();
    return canvas;
  };
})();
return dullahan_mono;
},
function(){
const harpy_mono = (() => {
  // ハーピー　12fps・48コマ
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

  ox = 9; oy = 6; sc = 2.04;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const flap = Math.sin(a * 2);
    const bob = -Math.cos(a * 2) * 2.4 + 4;
    const wy = flap * 6.5;
    const sway = Math.sin(a * 2 - 0.8) * 2.4;
    const blink = t >= 34 && t <= 36;
    const FEATH = txFeather(3.4);
    const WING = [11.8, 3.4];
    const WING_FAR = [13.5, 5.8];
    const SKIN = [5.8, 0.2];
    const GOLD = [7.5, 0.4];
    const RED = [11.5, 3.2];

    // Far sweeping feathered wing
    part(() => {
      poly([
        [38, 30 + bob], [48, 18 + bob + wy * 0.72], [59, 14 + bob + wy],
        [61, 20 + bob + wy * 0.88], [55, 24 + bob + wy * 0.68],
        [57, 28 + bob + wy * 0.52], [49, 31 + bob + wy * 0.4], [42, 35 + bob]
      ], WING_FAR, FEATH);
      const fc = curve([44, 30 + bob + wy * 0.3], [51, 24 + bob + wy * 0.6], [58, 18 + bob + wy * 0.86], 6);
      for (let i = 0; i < fc.length - 1; i++) line(fc[i][0], fc[i][1], fc[i + 1][0], fc[i + 1][1], 1, 1);
    }, 2, true);
    // Fan tail feathers
    part(() => {
      poly([
        [27, 43 + bob], [14 + sway, 49 + bob], [17 + sway, 53 + bob],
        [22 + sway, 54 + bob], [29 + sway * 0.5, 50 + bob], [33, 45 + bob]
      ], WING, FEATH);
      line(27, 44 + bob, 17 + sway, 51 + bob, 1, 1);
      line(29, 45 + bob, 22 + sway, 52 + bob, 1, 1);
    }, 2);
    // Avian golden talon legs
    part(() => {
      tube([[36, 44 + bob], [39 + sway * 0.4, 51 + bob], [42 + sway * 0.6, 56 + bob]], [2.5, 1.8, 1.5], GOLD);
      poly([[39 + sway * 0.6, 56 + bob], [47 + sway * 0.6, 58 + bob], [42 + sway * 0.6, 60 + bob]], GOLD);
      oval(32, 43 + bob, 4.4, 4.5, WING, FEATH);
      tube([[31, 47 + bob], [32 + sway * 0.5, 54 + bob], [34 + sway * 0.7, 58 + bob]], [2.6, 1.8, 1.5], GOLD);
      poly([[30 + sway * 0.7, 58 + bob], [39 + sway * 0.7, 59 + bob], [33 + sway * 0.7, 62 + bob]], GOLD);
    }, 2);
    // Slender bird-woman torso & feathered hip skirt
    part(() => {
      poly([[31, 29 + bob], [41, 29 + bob], [42, 38 + bob], [30, 38 + bob]], SKIN);
      poly([[29, 36 + bob], [43, 36 + bob], [44, 44 + bob], [37, 42 + bob], [33, 45 + bob], [28, 43 + bob]], WING, FEATH);
      line(31, 41 + bob, 41, 41 + bob, 1, 1);
    }, 2);
    // Three curved red feather head ornaments
    part(() => {
      poly([[36, 16 + bob], [27, 9 + bob], [32, 16 + bob]], RED, FEATH);
      poly([[37, 15 + bob], [31, 6 + bob], [35, 14 + bob]], RED, FEATH);
      poly([[40, 15 + bob], [39, 7 + bob], [42, 16 + bob]], RED, FEATH);
    }, 2);
    // Swept blonde back hair
    part(() => {
      poly([[33, 18 + bob], [24.5 - sway * 0.5, 22 + bob], [28 - sway * 0.4, 27 + bob], [35, 25 + bob]], GOLD, txFur(2.4));
    }, 2);
    // Expressive avian-woman face + sculpted bangs
    part(() => {
      oval(38, 22 + bob, 6.2, 6.2, SKIN);
      poly([[31, 21 + bob], [32, 15 + bob], [40, 14 + bob], [44.5, 17 + bob], [42.5, 19 + bob], [39, 18 + bob], [35, 20 + bob], [33, 24 + bob]], GOLD, txFur(2.0));
      line(33, 16.2 + bob, 43.5, 16.2 + bob, 2, 2);
      line(40.2, 25 + bob, 42.6, 24.8 + bob, 2, 2);
    }, 2);
    eye(40.8, 21.8 + bob, 1.9, 1.5, blink, 1, 'human');
    // Dramatic near wing-arm with curved feather scallops
    partGap(() => {
      poly([
        [33, 31 + bob], [22, 19 + bob + wy * 0.72], [10.5, 14 + bob + wy],
        [8.5, 20 + bob + wy * 0.88], [14, 23 + bob + wy * 0.68],
        [10.5, 27 + bob + wy * 0.52], [18, 30 + bob + wy * 0.4], [28, 35 + bob]
      ], WING, FEATH);
      const wc1 = curve([28, 29 + bob + wy * 0.3], [20, 23 + bob + wy * 0.6], [11.5, 18.5 + bob + wy * 0.88], 6);
      const wc2 = curve([28, 32 + bob + wy * 0.25], [21, 28 + bob + wy * 0.5], [13.5, 25.5 + bob + wy * 0.66], 6);
      for (let i = 0; i < wc1.length - 1; i++) line(wc1[i][0], wc1[i][1], wc1[i + 1][0], wc1[i + 1][1], 1, 1);
      for (let i = 0; i < wc2.length - 1; i++) line(wc2[i][0], wc2[i][1], wc2[i + 1][0], wc2[i + 1][1], 1, 1);
      line(30, 28 + bob + wy * 0.4, 15, 16 + bob + wy * 0.9, 1, 1);
    }, 2);
    flush();
    return canvas;
  };
})();
return harpy_mono;
},
function(){
const cyclops_mono = (() => {
  // サイクロプス　12fps・48コマ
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

  ox = 9; oy = 6; sc = 2.08;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const br = Math.sin(a);
    const sy = br * 1.9;
    const armSw = Math.sin(a - 0.5) * 2.5;
    const look = Math.sin(a * 0.5 + 0.5) * 1.5;
    const blink = t >= 26 && t <= 31;
    const halfBlink = t === 25 || t === 32;
    const SKIN = [10.8, 3.0];
    const SKIN_FAR = [12.8, 5.5];
    const LOIN = [12.8, 5.4];
    const FUR = txFur(2.4);

    // Far heavy arm
    part(() => {
      tube([[46, 30 + sy], [54 - armSw * 0.5, 40 + sy], [55 - armSw, 50 + sy]], [5.8, 5.2, 4.8], SKIN_FAR, FUR);
      disc(55 - armSw, 52 + sy, 5.3, SKIN_FAR);
    }, 2);
    // Heavy giant legs
    part(() => {
      tube([[40, 48], [42, 57], [43, 62]], [6.2, 5.2, 4.6], SKIN_FAR, FUR);
      oval(46, 63, 6.0, 3.2, SKIN_FAR);
      tube([[28, 48], [26, 57], [25, 62]], [6.6, 5.5, 4.8], SKIN, FUR);
      oval(28, 63, 6.2, 3.4, SKIN);
    }, 2);
    // Bulky giant torso + chest scar & muscles
    part(() => {
      oval(35, 35 + sy, 15.2, 13.2, SKIN, FUR);
      oval(33, 33 + sy, 6.4, 4.0, [8.8, 1.8], FUR);
      oval(43, 33 + sy, 5.0, 3.8, SKIN_FAR, FUR);
      line(38, 37 + sy, 38, 44 + sy, 2, 2);
      line(32, 37.2 + sy, 37, 37.2 + sy, 2, 2);
      line(24.5, 27 + sy, 44, 45.5, 2, 2);
      line(25.2, 27 + sy, 44.7, 45.5, 1, 1);
    }, 2);
    // Leather loincloth + bright buckle
    part(() => {
      poly([[22, 45], [47, 45], [48, 52], [21, 52]], LOIN, txCross(2.2, 5));
      poly([[29, 49], [42, 49], [40, 58], [30, 58]], LOIN, txHatch(2.4, 4));
      box(22, 45, 25, 3, LOIN);
      box(35, 44.5, 5.2, 4.6, [6.5, 0.2], false, txMetal(2.0));
      solidBox(36.8, 45.8, 1.6, 2.0, 2);
    }, 2);
    // Massive head + ear + stubby nose + gritted teeth
    part(() => {
      oval(37, 20 + sy, 11.2, 10.0, SKIN, FUR);
      disc(27, 21 + sy, 2.8, SKIN_FAR);
      line(36, 26 + sy, 46.5, 26 + sy, 2, 2);
      solidBox(38, 24.4 + sy, 1.6, 1.6, 1);
      solidBox(42, 24.4 + sy, 1.6, 1.6, 1);
      solidBox(44.8, 24.4 + sy, 1.3, 1.6, 1);
      oval(44.5, 22 + sy, 2.4, 1.8, SKIN_FAR);
    }, 2);
    // ONE huge iconic centered forehead eye!
    const ey = 17 + sy;
    if (blink) {
      part(() => {
        solidBox(35, ey - 0.5, 11, 2.0, 2);
        line(36, ey + 2.0, 44.5, ey + 2.0, 1, 1);
        box(35, ey - 5.2, 11, 2.2, LOIN);
      }, 1);
    } else {
      const rh = halfBlink ? 2.2 : 4.2;
      part(() => {
        solidOval(40.5, ey, 5.8, rh + 1.0, 2);
        oval(40.5, ey, 4.9, rh, [3.2, 0.0], txStipple(1.0));
        solidOval(41.2 + look, ey, 1.8, Math.max(1.5, rh * 0.72), 2);
        px(38.6, ey - 1.3, 1, 3);
        box(34.8, ey - 5.8, 11.4, 2.4, LOIN);
      }, 1);
    }
    // Near massive arm & fist
    partGap(() => {
      oval(21, 31 + sy, 7.2, 6.4, SKIN, FUR);
      tube([[20, 35 + sy], [17 + armSw * 0.5, 45 + sy], [19 + armSw, 53 + sy]], [5.9, 5.2, 4.9], SKIN, FUR);
      disc(20 + armSw, 55 + sy, 5.4, SKIN);
      line(17.8 + armSw, 55 + sy, 17.8 + armSw, 58 + sy, 2, 1);
      line(21.2 + armSw, 55 + sy, 21.2 + armSw, 58 + sy, 2, 1);
    }, 2);
    flush();
    return canvas;
  };
})();
return cyclops_mono;
},
function(){
const troll_mono = (() => {
  // トロール　12fps・48コマ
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

  ox = 3; oy = -1; sc = 2.28;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const br = Math.sin(a);
    const sy = br * 1.9;
    const armSw = Math.sin(a - 0.5) * 3.6;
    const blink = t >= 34 && t <= 36;
    const MOSS = [11.2, 3.2];
    const MOSS_FAR = [13.2, 5.8];
    const LOIN = [12.8, 5.4];
    const TUSK = [5.5, 0.0];
    const TEX = txFur(2.8);

    // Far long swinging arm
    part(() => {
      tube([[44, 30 + sy], [52 - armSw * 0.5, 42 + sy], [55 - armSw, 54 + sy]], [4.8, 4.2, 4.5], MOSS_FAR, TEX);
      disc(55 - armSw, 56 + sy, 4.6, MOSS_FAR);
    }, 2);
    // Heavy legs
    part(() => {
      tube([[37, 48], [39, 57], [40, 62]], [5.4, 4.4, 4.0], MOSS_FAR);
      oval(43, 63, 5.2, 2.8, MOSS_FAR);
      tube([[25, 48], [23, 57], [22, 62]], [5.8, 4.8, 4.2], MOSS, TEX);
      oval(25, 63, 5.5, 3.0, MOSS);
    }, 2);
    // Hunched mossy body + dorsal moss tufts + tattered loincloth
    part(() => {
      oval(31, 35 + sy, 15, 13.5, MOSS, TEX);
      oval(27, 25 + sy, 10, 7.5, MOSS, TEX);
      poly([[19, 25 + sy], [22, 17.5 + sy], [26, 22 + sy], [29, 16.5 + sy], [33, 22 + sy]], [8.8, 1.8], txFurDark(2.4));
      oval(38, 41 + sy * 0.6, 9.8, 7.8, [9.2, 2.2], TEX);
      poly([[20, 47], [44, 47], [42, 54], [35, 52], [30, 56], [23, 52], [19, 53]], LOIN, txCross(2.2, 5));
    }, 2);
    // Head + bulbous nose + heavy protruding jaw + 2 white tusks
    part(() => {
      oval(44, 28 + sy, 9.0, 7.6, MOSS, TEX);
      oval(52, 27 + sy, 3.8, 2.8, MOSS_FAR);
      poly([[37, 25 + sy], [30, 27 + sy], [36, 30 + sy]], MOSS_FAR);
      poly([[39, 32 + sy], [54, 32 + sy], [53, 36.2 + sy], [40, 36.2 + sy]], MOSS);
      line(41, 32 + sy, 52.5, 32 + sy, 2, 2);
      poly([[46, 32 + sy], [47, 25.5 + sy], [49, 32 + sy]], TUSK);
      poly([[51, 32 + sy], [53, 24.8 + sy], [54.2, 32 + sy]], TUSK);
    }, 2);
    eye(47, 24 + sy, 2.5, 1.5, blink, 1, 'glow');
    // Near long dangling arm
    partGap(() => {
      oval(23, 31 + sy, 6.2, 5.5, MOSS, TEX);
      tube([[21, 35 + sy], [17 + armSw * 0.6, 46 + sy], [22 + armSw, 57 + sy]], [5.2, 4.6, 4.8], MOSS, TEX);
      disc(23 + armSw, 58 + sy, 5.2, MOSS);
      line(21 + armSw, 58 + sy, 21 + armSw, 61 + sy, 2, 1);
      line(24 + armSw, 58 + sy, 24 + armSw, 61 + sy, 2, 1);
    }, 2);
    flush();
    return canvas;
  };
})();
return troll_mono;
},
function(){
const imp_mono = (() => {
  // インプ　12fps・36コマ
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

  ox = 9; oy = 7; sc = 2.26;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const flap = Math.sin(a * 3);
    const bob = -Math.cos(a * 3) * 2.8;
    const wy = flap * 6.8;
    const tailWag = Math.sin(a * 2) * 5.0;
    const blink = t >= 22 && t <= 24;
    const SKIN = [11.2, 3.0];
    const WING = [14.2, 6.8];
    const HORN = [5.5, 0.0];

    // Far bat wing
    part(() => {
      poly([
        [36, 31 + bob], [48, 17 + bob + wy], [57, 19 + bob + wy * 0.9],
        [51, 26 + bob + wy * 0.6], [47, 29 + bob + wy * 0.4], [41, 34 + bob]
      ], WING, txHatch(2.0, 5));
    }, 2, true);
    // Long wagging spade-tipped tail
    part(() => {
      const tx = 14, ty = 43 + bob + tailWag;
      tube(curve([28, 43 + bob], [19, 52 + bob], [tx, ty], 10), radLerp(2.1, 1.3, 10), SKIN);
      poly([[tx - 6, ty - 2 + tailWag * 0.2], [tx - 1, ty - 5], [tx + 2, ty + 1], [tx - 2, ty + 5]], SKIN);
    }, 2);
    // Dangling bent legs
    part(() => {
      tube([[36, 44 + bob], [39, 50 + bob], [42, 54 + bob]], [2.5, 1.9, 1.6], [12.5, 5.0]);
      oval(43, 55 + bob, 2.5, 1.8, [12.5, 5.0]);
      tube([[31, 44 + bob], [28, 51 + bob], [31, 56 + bob]], [2.7, 2.0, 1.7], SKIN);
      oval(33, 56 + bob, 2.6, 1.8, SKIN);
    }, 2);
    // Far waving little hand (NO weapon!)
    part(() => {
      tube([[39, 34 + bob], [45, 36 + bob], [47, 32 + bob]], [2.2, 1.7, 1.5], [12.5, 5.0]);
      disc(47, 31 + bob, 2.0, [12.5, 5.0]);
    }, 2);
    // Compact devil torso + bright belly
    part(() => {
      oval(34, 38 + bob, 7.2, 7.6, SKIN, txStipple(1.5));
      oval(36, 40 + bob, 4.4, 4.2, [6.5, 0.2]);
    }, 2);
    // Mischievous horned head + pointed ears + toothy smirk
    part(() => {
      poly([[38, 17 + bob], [43, 9 + bob], [42, 18 + bob]], HORN);
      poly([[27, 24 + bob], [19, 20 + bob], [26, 28 + bob]], SKIN);
      oval(34, 24 + bob, 9.0, 8.0, SKIN, txStipple(1.4));
      poly([[31, 17 + bob], [26, 8 + bob], [34, 15 + bob]], HORN);
      line(34, 28 + bob, 41.2, 26.8 + bob, 2, 2);
      solidPoly([[35.4, 28 + bob], [36.2, 30.0 + bob], [37.0, 27.8 + bob]], 1);
      solidPoly([[39.2, 27.2 + bob], [40.0, 29.2 + bob], [40.8, 27.0 + bob]], 1);
    }, 2);
    eye(39, 23 + bob, 2.2, 1.4, blink, 1, 'glow');
    eye(32, 23 + bob, 1.8, 1.4, blink, -1, 'glow');
    // Near scalloped black bat wing with crisp white leading rib
    partGap(() => {
      poly([
        [31, 32 + bob], [17, 16 + bob + wy], [7.5, 21 + bob + wy * 0.95],
        [12, 26 + bob + wy * 0.7], [10, 31 + bob + wy * 0.5],
        [18, 31 + bob + wy * 0.45], [19, 36 + bob + wy * 0.3], [27, 36 + bob]
      ], WING, txHatch(2.0, 5));
      line(28, 31 + bob, 14, 20 + bob + wy * 0.8, 1, 2);
      line(24, 32 + bob, 13, 25 + bob + wy * 0.65, 1, 1);
    }, 2, true);
    // Near playful arm
    partGap(() => {
      tube([[29, 35 + bob], [24, 41 + bob], [29, 43 + bob]], [2.2, 1.8, 1.6], SKIN);
      disc(30, 43 + bob, 2.0, SKIN);
    }, 2);
    flush();
    return canvas;
  };
})();
return imp_mono;
},
function(){
const kobold_mono = (() => {
  // コボルト　12fps・36コマ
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

  ox = 9; oy = 4; sc = 2.28;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bounce = Math.max(0, Math.sin(a * 2)) * 2.2;
    const tw = Math.sin(a * 3) * 4.8;
    const earTw = (t >= 8 && t <= 14) ? Math.sin((t - 8) * Math.PI / 6) * 2.2 : 0;
    const blink = t >= 26 && t <= 28;
    const FUR = txFur(2.8);
    const COAT = [11.2, 3.2];
    const COAT_FAR = [13.2, 5.8];
    const PALE = [6.2, 0.2];
    const BELT = [13.0, 5.6];

    // Bushy wagging tail
    part(() => {
      tube(curve([24, 43 + bounce], [14, 42 + bounce + tw * 0.4], [10.5, 31 + bounce + tw], 7), radLerp(3.6, 1.8, 7), COAT, FUR);
    }, 2);
    // Far crouching leg
    part(() => {
      tube([[37, 45 + bounce], [42, 51 + bounce], [39, 57]], [3.8, 2.8, 2.4], COAT_FAR);
      oval(41, 58, 4.2, 2.4, COAT_FAR);
    }, 2);
    // Near crouching leg
    part(() => {
      oval(28, 46 + bounce, 5.2, 5.0, COAT, FUR);
      tube([[27, 49 + bounce], [22, 54 + bounce], [26, 58]], [3.8, 2.8, 2.4], COAT);
      oval(29, 59, 4.5, 2.5, COAT);
    }, 2);
    // Far poised clawed hand (NO weapon!)
    part(() => {
      tube([[41, 35 + bounce], [47, 39 + bounce], [50, 37 + bounce]], [2.7, 2.2, 2.0], COAT_FAR);
      disc(51, 37 + bounce, 2.3, COAT_FAR);
    }, 2);
    // Compact body + pale chest + leather belt & hip pouch
    part(() => {
      oval(33, 40 + bounce, 8.8, 8.2, COAT, FUR);
      oval(37, 41 + bounce, 4.6, 5.4, PALE);
      box(25, 42 + bounce, 17, 3.0, BELT, false, txCross(2.0, 4));
      poly([[22, 43 + bounce], [30, 43 + bounce], [31, 50 + bounce], [21, 50 + bounce]], BELT, txHatch(2.0, 4));
      solidOval(26, 46 + bounce, 1.1, 1.1, 1);
    }, 2);
    // Canine head + twitching pointy ears + pale snout + dark button nose
    part(() => {
      poly([[39, 18 + bounce], [43, 8 + bounce + earTw], [45, 19 + bounce]], COAT_FAR);
      oval(36, 24 + bounce, 9.0, 8.0, COAT, FUR);
      poly([[40, 22 + bounce], [53, 24 + bounce], [51, 29 + bounce], [39, 29 + bounce]], PALE);
      solidOval(52, 25 + bounce, 1.8, 1.5, 2);
      px(51.4, 24.4 + bounce, 1, 1);
      line(43, 28 + bounce, 49.5, 28 + bounce, 2, 2);
      solidPoly([[47.4, 28 + bounce], [48.2, 29.8 + bounce], [49.0, 28 + bounce]], 1);
      poly([[29, 20 + bounce], [24 - earTw, 8 + bounce], [35, 16 + bounce]], COAT, FUR);
      poly([[29.5, 18 + bounce], [26.5 - earTw * 0.6, 11.5 + bounce], [32, 16 + bounce]], PALE);
    }, 2);
    eye(42, 22 + bounce, 2.1, 1.5, blink, 1, 'slit');
    // Near poised arm
    partGap(() => {
      tube([[29, 36 + bounce], [25, 41 + bounce], [32, 43 + bounce]], [2.9, 2.3, 2.1], COAT, FUR);
      disc(34, 43 + bounce, 2.4, COAT);
    }, 2);
    flush();
    return canvas;
  };
})();
return kobold_mono;
},
function(){
const lizardman_mono = (() => {
  // リザードマン　12fps・48コマ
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

  ox = 7; oy = 2; sc = 2.18;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const br = Math.sin(a);
    const sy = br * 1.2;
    const puff = Math.max(0, Math.sin(a * 2)) * 2.2;
    const tw = Math.sin(a) * 4.2;
    const blink = t >= 32 && t <= 34;
    const SC = txScale(3.6);
    const GREEN = [11.2, 3.0];
    const GREEN_FAR = [13.2, 5.6];
    const BELLY = [6.2, 0.2];
    const BELT = [13.0, 5.4];

    // Thick lizard tail sweeping left-up
    part(() => {
      tube(curve([26, 46], [13, 48 + tw * 0.4], [8.5, 35 + tw], 9), radLerp(5.8, 1.5, 9), GREEN, SC);
    }, 2);
    // Far leg
    part(() => {
      tube([[39, 47], [43, 55], [42, 62]], [4.5, 3.3, 2.8], GREEN_FAR, SC);
      poly([[40, 62], [50, 63], [46, 65], [40, 64]], GREEN_FAR);
    }, 2);
    // Near sturdy leg
    part(() => {
      oval(28, 48, 5.8, 6.2, GREEN, SC);
      tube([[27, 52], [25, 59], [28, 63]], [4.4, 3.2, 2.8], GREEN, SC);
      poly([[25, 62], [35, 63], [31, 65], [25, 65]], GREEN);
    }, 2);
    // Far muscular arm (NO weapon!)
    part(() => {
      tube([[43, 30 + sy], [50, 36 + sy], [53, 42 + sy]], [3.6, 3.0, 2.6], GREEN_FAR, SC);
      disc(53, 43 + sy, 3.2, GREEN_FAR);
    }, 2);
    // 5 dorsal crest spikes
    part(() => {
      for (let i = 0; i < 5; i++) {
        const dy = 14 + i * 7 + sy;
        const dx = 31 - (i > 2 ? 2 : 0);
        poly([[dx, dy], [dx - 7, dy - 2], [dx - 2, dy + 5]], [7.5, 0.4]);
      }
    }, 2);
    // Scaled torso + curved plated belly + leather belt
    part(() => {
      oval(35, 36 + sy, 10.5, 11.8, GREEN, SC);
      oval(39, 37 + sy, 5.8, 9.2, BELLY);
      for (let y = 30; y <= 44; y += 3.8) line(34.5, y + sy, 43.2, y + 0.6 + sy, 2, 1);
      box(25, 44, 20, 4, BELT, false, txCross(2.0, 4));
      box(37, 43, 5, 5.6, [6.5, 0.2], false, txMetal(2.0));
      solidBox(38.6, 44.6, 1.8, 2.2, 2);
    }, 2);
    // Reptile head + puffing throat sac + toothed snout
    part(() => {
      oval(39, 19 + sy, 8.2, 6.8, GREEN, SC);
      oval(41, 25 + sy + puff * 0.4, 5.2 + puff * 0.6, 3.2 + puff * 0.8, BELLY);
      poly([[42, 15 + sy], [56, 17 + sy], [55, 22 + sy], [42, 23 + sy]], GREEN, SC);
      poly([[42, 22 + sy], [53, 22 + sy], [51, 25 + sy], [42, 25 + sy]], BELLY);
      solidOval(53, 18.2 + sy, 0.8, 0.8, 2);
      line(45, 22 + sy, 54, 22 + sy, 2, 2);
      solidPoly([[47.2, 21.8 + sy], [48, 23.6 + sy], [48.8, 21.8 + sy]], 1);
      solidPoly([[51.2, 21.8 + sy], [52, 23.6 + sy], [52.8, 21.8 + sy]], 1);
    }, 2);
    eye(44, 17 + sy, 2.4, 1.4, blink, 1, 'glow');
    // Near arm clenched fist (NO weapon!)
    partGap(() => {
      oval(28, 31 + sy, 4.8, 4.6, GREEN, SC);
      tube([[27, 34 + sy], [24, 41 + sy], [29, 45 + sy]], [3.8, 3.2, 2.9], GREEN, SC);
      disc(30, 46 + sy, 3.4, GREEN);
    }, 2);
    flush();
    return canvas;
  };
})();
return lizardman_mono;
},
function(){
const ogre_mono = (() => {
  // オーガ　12fps・48コマ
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

  ox = 7; oy = 6; sc = 2.1;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const br = Math.sin(a);
    const sy = br * 1.8;
    const swell = Math.max(0, br) * 2.2;
    const armSw = Math.sin(a - 0.5) * 2.2;
    const blink = t >= 34 && t <= 36;
    const SKIN = [11.2, 3.2];
    const SKIN_FAR = [13.2, 5.8];
    const FUR = txFur(2.6);
    const HORN = [5.5, 0.0];

    // Far arm
    part(() => {
      tube([[46, 32 + sy], [54 - armSw * 0.4, 40 + sy], [55 - armSw, 49 + sy]], [5.4, 4.8, 4.4], SKIN_FAR, FUR);
      disc(55 - armSw, 51 + sy, 4.9, SKIN_FAR);
    }, 2);
    // Heavy legs
    part(() => {
      tube([[40, 49], [42, 57], [43, 61]], [5.8, 4.8, 4.4], SKIN_FAR);
      oval(46, 62, 5.6, 3.0, SKIN_FAR);
      tube([[28, 49], [26, 57], [25, 61]], [6.2, 5.2, 4.6], SKIN, FUR);
      oval(28, 62, 5.8, 3.2, SKIN);
    }, 2);
    // Barrel chest swelling on inhale
    part(() => {
      oval(35, 37 + sy, 14.5 + swell * 0.55, 11.8, SKIN, FUR);
      oval(37, 43 + sy * 0.5, 11.5 + swell * 0.9, 8.0, [9.6, 2.2], FUR);
      oval(32, 34 + sy, 6.0, 4.2, [8.8, 1.8]);
      oval(43, 34 + sy, 5.0, 3.8, SKIN_FAR);
      line(38, 37 + sy, 38, 44 + sy, 2, 2);
      line(30, 37.5 + sy, 36.5, 37.5 + sy, 2, 1);
    }, 2);
    // Shaggy fur loincloth + dark iron belt
    part(() => {
      poly([[21, 47], [48, 47], [49, 55], [43, 53], [38, 57], [32, 54], [27, 57], [20, 54]], [12.5, 4.8], txFurDark(3.0));
      box(22, 47, 25, 3, [14.0, 6.8], false, txMetal(2.0));
    }, 2);
    // Far brow horn
    part(() => {
      poly([[42, 17 + sy], [49, 9 + sy], [46, 18 + sy]], HORN);
    }, 2);
    // Head + wild spiky hair + near horn + lower tusks
    part(() => {
      oval(36, 23 + sy, 10.6, 9.0, SKIN, FUR);
      poly([[25, 21 + sy], [24, 13 + sy], [33, 11 + sy], [43, 12 + sy], [45, 16 + sy], [34, 15 + sy], [29, 19 + sy]], [14.5, 7.6], txFurDark(2.8));
      poly([[31, 16 + sy], [28, 8 + sy], [36, 14 + sy]], HORN);
      line(35, 28 + sy, 46.5, 28 + sy, 2, 2);
      poly([[41, 28 + sy], [42, 23.6 + sy], [44, 28 + sy]], HORN);
      poly([[45, 28 + sy], [46, 24.4 + sy], [47.4, 28 + sy]], HORN);
    }, 2);
    eye(42, 21 + sy, 2.0, 1.25, blink, 1, 'slit');
    eye(35, 21 + sy, 1.7, 1.2, blink, -1, 'slit');
    // Near massive arm (NO club!)
    partGap(() => {
      oval(22, 33 + sy, 6.8, 5.8, SKIN, FUR);
      tube([[21, 37 + sy], [18 + armSw * 0.4, 45 + sy], [22 + armSw, 51 + sy]], [5.5, 4.8, 4.5], SKIN, FUR);
      disc(23 + armSw, 53 + sy, 5.1, SKIN);
    }, 2);
    flush();
    return canvas;
  };
})();
return ogre_mono;
},
function(){
const darkelf_mono = (() => {
  // ダークエルフ　12fps・48コマ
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

  ox = 9; oy = 4; sc = 2.12;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const hy = Math.sin(a - 0.3) * 0.9;
    const hw = sw * 4.0;
    const blink = t >= 30 && t <= 32;
    const SKIN = [11.2, 3.8];
    const HAIR = [5.2, 0.0];
    const ARMOR = [13.5, 5.4];

    // Long flowing wavy silver hair back
    part(() => {
      tube(curve([36, 13 + hy], [23 - hw * 0.4, 25 + hy], [19.5 - hw, 48 + hy], 10),
        [5.2, 5.8, 6.2, 6.0, 5.6, 5.0, 4.2, 3.2, 2.2, 1.3, 0.8], HAIR, txFur(2.0));
      line(28, 22 + hy, 22 - hw * 0.6, 40 + hy, 2, 1);
    }, 2);
    // Fluttering dark waist sash
    part(() => {
      poly([
        [31, 41], [23 - hw * 0.5, 49], [16.5 - hw * 0.75, 60],
        [24 - hw * 0.5, 61], [31, 51], [36, 43]
      ], ARMOR, txHatch(2.2, 5));
    }, 2, true);
    // Boots & nimble stance legs
    part(() => {
      tube([[39, 45], [43, 54], [44, 62]], [3.4, 2.7, 2.3], ARMOR);
      poly([[42, 61], [50, 62], [51, 65], [42, 65]], [14.5, 7.6]);
      tube([[32, 45], [29, 54], [28, 62]], [3.6, 2.8, 2.4], ARMOR);
      poly([[26, 61], [34, 62], [35, 65], [26, 65]], [14.5, 7.6]);
    }, 2, true);
    // Far slender arm poised (NO weapon!)
    part(() => {
      tube([[42, 26 + hy], [49, 31 + hy], [52, 28 + hy]], [2.4, 2.0, 1.8], SKIN);
      disc(53, 27 + hy, 2.0, SKIN);
    }, 2);
    // Dark purple-black light armor tunic + trim
    part(() => {
      poly([[31, 24 + hy], [43, 24 + hy], [41, 42], [31, 42]], ARMOR, txMetal(2.2));
      poly([[32, 26 + hy], [43, 26 + hy], [41, 33 + hy], [33, 33 + hy]], [11.0, 3.2]);
      box(31, 40, 11, 3, [6.5, 0.2], false, txMetal(1.8));
      poly([[33, 43], [42, 43], [44, 52], [32, 52]], ARMOR, txHatch(2.0, 4));
      line(38, 44, 38, 51, 1, 2);
    }, 2, true);
    // Dark elf head + long sharp left-up ear + silver bangs
    part(() => {
      poly([[32, 17 + hy], [20, 13 + hy], [26, 19 + hy], [32, 20 + hy]], SKIN);
      line(23, 15 + hy, 30, 18 + hy, 2, 1);
      oval(38, 17 + hy, 6.2, 6.5, SKIN);
      poly([
        [31, 14 + hy], [34, 8 + hy], [43, 9 + hy], [46, 14 + hy],
        [42, 14 + hy], [39, 17 + hy], [35, 13 + hy], [32, 18 + hy]
      ], HAIR, txFur(1.8));
      line(40.5, 20.8 + hy, 43.2, 20.8 + hy, 2, 2);
    }, 2);
    eye(41.2, 17 + hy, 2.0, 1.25, blink, 1, 'slit');
    // Near arm with dark bracer
    partGap(() => {
      oval(31, 26 + hy, 3.8, 3.2, ARMOR, txMetal(2.0));
      tube([[30, 29 + hy], [26, 36 + hy], [33, 40 + hy]], [2.5, 2.1, 1.9], SKIN);
      line(30, 38 + hy, 33, 40 + hy, 1, 2);
      disc(34, 40 + hy, 2.1, SKIN);
    }, 2, true);
    flush();
    return canvas;
  };
})();
return darkelf_mono;
},
function(){
const chimera_mono = (() => {
  // キメラ　12fps・48コマ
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

  ox = 8; oy = 4; sc = 2.08;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw1 = Math.sin(a), sw2 = Math.sin(a + Math.PI);
    const lhy = sw1 * 1.6;
    const ghy = sw2 * 1.8;
    const FUR = txFur(2.8);
    const SC = txScale(3.4);
    const LION = [10.8, 2.8];
    const LION_FAR = [12.8, 5.2];
    const MANE = [13.6, 5.6];
    const GOAT = [5.2, 0.0];
    const SNAKE = [11.5, 3.2];

    // Writhing green serpent tail rising on left
    part(() => {
      const tx = 13 + Math.sin(a * 2) * 2.4;
      const ty = 27 + Math.cos(a * 2) * 2.0;
      tube(curve([22, 42], [9, 44], [tx, ty], 10), radLerp(3.2, 2.1, 10), SNAKE, SC);
      oval(tx, ty, 4.2, 3.3, SNAKE, SC);
      line(tx - 4, ty, tx - 8.2, ty + 0.8, 2, 2);
      line(tx - 4, ty, tx - 8, ty + 0.8, 1, 1);
      eye(tx - 1.6, ty - 0.9, 1.3, 1.0, false, -1, 'glow');
    }, 2);
    // White goat head rising from back (opposite bob phase!)
    part(() => {
      const gx = 32, gy = 20 + ghy;
      tube([[33, 36], [32, 25 + ghy]], [4.4, 3.6], GOAT, FUR);
      tube(curve([gx - 1, gy - 4], [gx - 7, gy - 11], [gx - 11, gy - 7], 6), radLerp(2.0, 0.8, 6), [11.5, 4.2]);
      oval(gx, gy, 5.8, 4.6, GOAT);
      poly([[gx + 2, gy - 1], [gx + 9, gy + 1], [gx + 8, gy + 4], [gx + 2, gy + 3]], GOAT);
      poly([[gx + 5, gy + 4], [gx + 7, gy + 9], [gx + 9, gy + 4]], GOAT);
      eye(gx + 2.6, gy - 0.8, 1.4, 1.1, false, 0, 'dark');
    }, 2);
    // Far lion legs
    part(() => {
      tube([[28, 49], [25, 57], [28, 63]], [4.0, 2.9, 2.5], LION_FAR);
      oval(30, 64, 3.6, 2.2, LION_FAR);
      tube([[44, 48], [47, 56], [48, 62]], [3.8, 2.8, 2.4], LION_FAR);
      oval(50, 63, 3.6, 2.2, LION_FAR);
    }, 2);
    // Near hind lion leg
    part(() => {
      oval(24, 47, 6.2, 6.6, LION, FUR);
      tube([[21, 52], [18, 59], [21, 64]], [4.2, 3.0, 2.6], LION, FUR);
      oval(24, 64, 4.4, 2.5, LION);
    }, 2);
    // Ochre lion torso + pale belly
    part(() => {
      oval(34, 43, 14, 8.8, LION, FUR);
      oval(35, 47, 9, 4, [6.2, 0.4]);
    }, 2);
    // Near front lion leg
    partGap(() => {
      tube([[42, 47], [43, 56], [44, 64]], [4.4, 3.0, 2.7], LION, FUR);
      oval(47, 64, 4.4, 2.5, LION);
    }, 2);
    // Shaggy dark mane + fierce lion head
    partGap(() => {
      oval(45, 36 + lhy, 9.2, 9.8, MANE, txFurDark(3.0));
      poly([[37, 30 + lhy], [39, 25 + lhy], [44, 28 + lhy], [48, 25 + lhy], [51, 30 + lhy]], MANE);
      oval(51, 35 + lhy, 7.2, 6.4, LION, FUR);
      poly([[53, 33 + lhy], [61, 35 + lhy], [60, 40 + lhy], [53, 40 + lhy]], [9.6, 2.0]);
      solidOval(60, 36 + lhy, 1.1, 1.0, 2);
      line(54, 39 + lhy, 59.5, 39 + lhy, 2, 2);
      solidPoly([[56.4, 38.8 + lhy], [57.2, 40.6 + lhy], [58.0, 38.8 + lhy]], 1);
    }, 2, true);
    eye(54, 33 + lhy, 2.0, 1.2, false, 1, 'slit');
    flush();
    return canvas;
  };
})();
return chimera_mono;
}
]);
