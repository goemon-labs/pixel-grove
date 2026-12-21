window.pixelBatch("2421-mono",[
function(){
const manticore_mono = (() => {
  // マンティコア　12fps・48コマ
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

    const q = Math.sin(a * 3) * 1.4;
    const sw = Math.sin(a) * 4.2;
    const FUR = txFur(2.8);
    const LION = [11.2, 3.0];
    const LION_FAR = [13.0, 5.4];
    const MANE = [13.8, 5.8];
    const WING = [13.8, 6.2];

    // Far bat wing (quivering!)
    part(() => {
      poly([
        [36, 36], [28, 22 + q], [18, 17 + q], [23, 24 + q],
        [20, 29 + q], [29, 30 + q], [39, 36]
      ], WING, txHatch(2.2, 5));
    }, 2, true);
    // Arching segmented scorpion tail swinging overhead
    part(() => {
      const tipX = 33 + sw, tipY = 12 + Math.abs(sw) * 0.3;
      const pts = curve([18, 43], [4, 24], [tipX, tipY], 10);
      for (let i = 0; i < pts.length - 1; i++) {
        const [x, y] = pts[i];
        disc(x, y, 4.0 - i * 0.16, i % 2 === 0 ? [12.0, 3.6] : [10.0, 2.2]);
      }
      // Sharp venomous stinger with crisp white edge
      poly([[tipX - 2, tipY - 3], [tipX + 9.2, tipY + 1], [tipX - 1, tipY + 4]], [13.5, 5.0]);
      line(tipX - 0.5, tipY - 1.5, tipX + 7.5, tipY + 0.8, 1, 1);
    }, 2, true);
    // Far crouching legs
    part(() => {
      tube([[29, 50], [27, 57], [30, 62]], [4.2, 3.0, 2.5], LION_FAR);
      oval(32, 62, 4.0, 2.3, LION_FAR);
      tube([[46, 49], [52, 55], [55, 61]], [4.0, 2.8, 2.4], LION_FAR);
      oval(57, 62, 4.0, 2.3, LION_FAR);
    }, 2);
    // Low crouched lion torso
    part(() => {
      oval(33, 47, 15.5, 8.8, LION, FUR);
      oval(44, 45, 7.6, 7.4, LION, FUR);
    }, 2);
    // Near crouching hind & front legs
    part(() => {
      oval(23, 50, 6.2, 6.2, LION, FUR);
      oval(22, 62, 5.2, 2.6, LION);
      tube([[43, 49], [46, 56], [49, 62]], [4.4, 3.1, 2.7], LION, FUR);
      oval(52, 62, 4.6, 2.6, LION);
    }, 2);
    // Dark shaggy mane & fierce manticore head
    partGap(() => {
      oval(46, 40, 8.8, 8.6, MANE, txFurDark(3.0));
      poly([[47, 33], [45, 28], [50, 32]], LION);
      oval(52, 38, 7.2, 6.2, LION, FUR);
      poly([[55, 36], [62, 38], [61, 43], [54, 43]], [9.6, 2.0]);
      solidOval(61, 39, 1.1, 1.0, 2);
      line(55, 42, 60.5, 42, 2, 2);
      solidPoly([[57.2, 41.8], [58, 43.6], [58.8, 41.8]], 1);
      solidPoly([[59.4, 41.2], [60.1, 43.0], [60.8, 41.2]], 1);
    }, 2, true);
    eye(55, 36, 2.1, 1.25, false, 1, 'slit');
    // Near scalloped black bat wing with crisp leading wing rib
    partGap(() => {
      poly([
        [34, 40], [23, 22 - q], [10, 27 - q * 0.8], [16, 31 - q * 0.6],
        [13, 36 - q * 0.4], [22, 36 - q * 0.3], [24, 41], [32, 43]
      ], WING, txHatch(2.2, 5));
      line(31, 38, 17, 26 - q * 0.6, 1, 2);
      line(27, 39, 16, 32 - q * 0.4, 1, 1);
    }, 2, true);
    flush();
    return canvas;
  };
})();
return manticore_mono;
},
function(){
const sphinx_mono = (() => {
  // スフィンクス　12fps・48コマ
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

  ox = 7; oy = 6; sc = 2.06;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const wy = sw * 1.4;
    const blink = t >= 26 && t <= 31;
    const FUR = txFur(2.4);
    const FEATH = txFeather(3.2);
    const LION = [10.4, 2.6];
    const LION_FAR = [12.4, 5.0];
    const SKIN = [7.2, 0.8];
    const NEMES_DARK = [13.2, 5.2];
    const GOLD = [5.2, 0.0];

    // Gently swaying lion tail curled behind
    part(() => {
      const tw = sw * 2.8;
      tube(curve([20, 50], [9, 46], [11 + tw, 32], 8), radLerp(2.4, 1.5, 8), LION);
      oval(11 + tw, 31, 3.2, 3.8, NEMES_DARK, txFurDark(2.6));
    }, 2);
    // Far extended front paw
    part(() => {
      tube([[43, 52], [53, 57], [60, 58]], [4.0, 3.2, 2.8], LION_FAR);
      oval(61, 59, 4.0, 2.4, LION_FAR);
    }, 2);
    // Crouched lion body + ornate Egyptian usekh collar
    part(() => {
      oval(31, 49, 15.5, 9.2, LION, FUR);
      oval(23, 50, 7.8, 7.8, LION, FUR);
      oval(41, 43, 8.2, 9.8, LION, FUR);
      poly([[34, 34], [49, 34], [47, 41], [35, 41]], NEMES_DARK);
      line(36, 36.2, 47, 36.2, 1, 2);
      line(36.8, 38.8, 46, 38.8, 1, 2);
    }, 2);
    // Near extended front paw resting forward
    part(() => {
      tube([[38, 52], [49, 59], [56, 61]], [4.6, 3.6, 3.1], LION, FUR);
      oval(57, 61, 4.6, 2.8, LION);
      line(59, 60.5, 59, 62.5, 2, 1);
    }, 2);
    // Folded golden hawk wing along flank
    partGap(() => {
      poly([
        [37, 42], [27, 37 + wy], [15, 42 + wy], [19, 47 + wy * 0.5],
        [24, 51 + wy * 0.4], [35, 50]
      ], [8.8, 1.4], FEATH);
      const wc1 = curve([33, 42], [26, 41.5 + wy * 0.6], [17.5, 43 + wy], 6);
      const wc2 = curve([31, 46], [25, 46 + wy * 0.4], [20.5, 47 + wy * 0.5], 5);
      for (let i = 0; i < wc1.length - 1; i++) line(wc1[i][0], wc1[i][1], wc1[i + 1][0], wc1[i + 1][1], 2, 2);
      for (let i = 0; i < wc2.length - 1; i++) line(wc2[i][0], wc2[i][1], wc2[i + 1][0], wc2[i + 1][1], 2, 1);
    }, 2);
    // Iconic STRIPED Egyptian nemes headdress + uraeus cobra crest!
    part(() => {
      poly([
        [35, 37], [32, 22], [38, 13], [48, 14], [52, 23],
        [48, 36], [42, 32], [39, 38]
      ], NEMES_DARK);
      // Crisp bright white/gold stripes alternating across headdress
      for (let y = 16.5; y <= 34.5; y += 3.8) line(34, y, 49.5, y, 1, 2);
      // Uraeus golden cobra crest at brow
      poly([[46, 16], [49, 9.5], [51.2, 16]], GOLD);
      px(48.8, 12.2, 2, 1);
    }, 2);
    // Calm regal face + narrow pharaoh chin beard
    part(() => {
      oval(45, 25, 6.4, 6.2, SKIN);
      poly([[49.2, 23.5], [51.8, 26.2], [49.4, 27]], SKIN);
      line(47.2, 28.8, 49.8, 28.8, 2, 2);
      poly([[47, 30.8], [49, 38], [51, 30.8]], NEMES_DARK);
      line(47.8, 33, 50.2, 33, 1, 1);
      line(48.2, 35.4, 49.8, 35.4, 1, 1);
    }, 2);
    eye(47.6, 24, 2.0, 1.35, blink, 0, 'human');
    flush();
    return canvas;
  };
})();
return sphinx_mono;
},
function(){
const cockatrice_mono = (() => {
  // コカトリス　12fps・48コマ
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

  ox = 10; oy = 5; sc = 2.04;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const peck = Math.max(0, Math.sin(a * 2)) * 3.6;
    const flap = Math.sin(a * 3) * 4.2;
    const tw = Math.sin(a) * 3.4;
    const blink = t >= 34 && t <= 36;
    const SC = txScale(3.6);
    const FEATH = txFeather(2.8);
    const BODY = [10.6, 2.6];
    const WING = [12.4, 4.4];
    const RED = [13.5, 5.2];
    const GOLD = [7.0, 0.2];

    // Long scaled serpent tail curving left-up
    part(() => {
      tube(curve([29, 44], [11, 46 + tw * 0.4], [11, 24 + tw], 10), radLerp(4.4, 1.3, 10), BODY, SC);
      poly([[11, 24 + tw], [7, 19 + tw], [15, 21 + tw]], RED);
    }, 2);
    // Far chicken leg & talons
    part(() => {
      tube([[38, 49], [41, 56], [42, 62]], [2.5, 1.8, 1.5], GOLD);
      poly([[39, 62], [48, 63], [44, 65], [39, 64]], GOLD);
    }, 2);
    // Near chicken leg & talons
    part(() => {
      oval(32, 48, 4.4, 4.8, BODY, FEATH);
      tube([[32, 52], [32, 59], [34, 63]], [2.6, 1.8, 1.6], GOLD);
      poly([[31, 63], [41, 64], [36, 65], [30, 65]], GOLD);
    }, 2);
    // Plump monster rooster torso
    part(() => {
      oval(35, 42, 10.5, 9.2, BODY, FEATH);
      oval(40, 41, 5.5, 6.8, [7.8, 0.8], FEATH);
    }, 2);
    // Far small dragon wing
    part(() => {
      poly([[39, 36], [48, 24 + flap], [54, 29 + flap], [46, 37]], WING, txHatch(2.0, 5));
    }, 2, true);
    // Neck, serrated rooster comb, chin wattle & head (pecking!)
    part(() => {
      tube([[41, 36], [44 + peck, 25]], [4.8, 3.8], BODY, FEATH);
      oval(49 + peck, 28, 2.2, 3.4, RED);
      poly([
        [40 + peck, 19], [37 + peck, 11], [43 + peck, 15],
        [45 + peck, 9], [49 + peck, 14], [52 + peck, 11], [50 + peck, 19]
      ], RED, txHatch(1.8, 4));
      oval(45 + peck, 22, 6.6, 5.8, BODY, FEATH);
    }, 2);
    // Sharp golden beak
    part(() => {
      poly([[50 + peck, 20], [59 + peck, 22], [58 + peck, 25], [50 + peck, 25]], GOLD);
      line(51 + peck, 22.8, 57.5 + peck, 22.8, 2, 2);
    }, 2);
    eye(47 + peck, 21, 2.0, 1.35, blink, 1, 'slit');
    // Near scalloped dragon wing fluttering
    partGap(() => {
      poly([
        [34, 38], [23, 25 - flap], [14, 30 - flap * 0.8], [19, 34 - flap * 0.6],
        [17, 39 - flap * 0.4], [25, 40 - flap * 0.2], [32, 43]
      ], WING, txHatch(2.0, 5));
      line(31, 37, 19, 30 - flap * 0.6, 1, 2);
    }, 2, true);
    flush();
    return canvas;
  };
})();
return cockatrice_mono;
},
function(){
const behemoth_mono = (() => {
  // ベヒーモス　12fps・48コマ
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

  ox = 9; oy = 7; sc = 2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const br = Math.sin(a);
    const hy = br * 2.5;
    const sy = Math.sin(a - 0.3) * 1.4;
    const tw = Math.sin(a * 2) * 2.6;
    const HIDE = [13.2, 5.2];
    const HIDE_BAND = [14.2, 7.2];
    const BONE = [5.8, 0.0];

    // Stubby thick wagging tail
    part(() => {
      tube([[15, 41], [8.5, 45 + tw * 0.4], [7.5, 50 + tw]], [3.6, 2.5, 1.8], HIDE);
    }, 2, true);
    // Far pillar legs
    part(() => {
      box(22, 48, 8, 14, HIDE_BAND, false, txCross(2.0, 5));
      box(43, 48, 8, 14, HIDE_BAND, false, txCross(2.0, 5));
      oval(26, 62, 5.2, 2.4, BONE);
      oval(47, 62, 5.2, 2.4, BONE);
    }, 2, true);
    // 3 jagged bone dorsal spikes along colossus spine
    part(() => {
      poly([[19, 32 + sy], [17, 21.5 + sy], [24, 29 + sy]], BONE);
      poly([[26, 28 + sy], [27, 16.5 + sy], [33, 26 + sy]], BONE);
      poly([[34, 27 + sy], [37, 15.5 + sy], [42, 26 + sy]], BONE);
    }, 2);
    // Massive armored torso with layered carapace hide bands
    part(() => {
      oval(33, 40 + sy, 19.2, 13.4, HIDE, txCross(2.2, 6));
      oval(25, 36 + sy, 9.0, 7.4, HIDE_BAND, txHatch(2.0, 5));
      oval(36, 35 + sy, 11.0, 8.4, HIDE_BAND, txHatch(2.0, 5));
      oval(46, 38 + sy, 8.4, 9.0, HIDE);
      // White plate edge highlights separating armor hide bands
      const bc1 = curve([18, 41 + sy], [26, 44 + sy], [34, 39 + sy], 6);
      for (let i = 0; i < bc1.length - 1; i++) line(bc1[i][0], bc1[i][1], bc1[i + 1][0], bc1[i + 1][1], 1, 1);
      const bc2 = curve([29, 41 + sy], [38, 44 + sy], [46, 38 + sy], 6);
      for (let i = 0; i < bc2.length - 1; i++) line(bc2[i][0], bc2[i][1], bc2[i + 1][0], bc2[i + 1][1], 1, 1);
    }, 2, true);
    // Near pillar legs with ivory claws
    partGap(() => {
      tube([[20, 48], [20, 61]], [5.2, 4.6], HIDE, txCross(2.0, 5));
      oval(21, 63, 5.8, 2.8, BONE);
      tube([[42, 48], [42, 61]], [5.4, 4.8], HIDE, txCross(2.0, 5));
      oval(42, 63, 6.2, 2.8, BONE);
    }, 2, true);
    // Heavy lowered head with brow armor plate
    partGap(() => {
      oval(52, 40 + hy, 10.0, 9.0, HIDE, txCross(2.0, 6));
      poly([[45, 34 + hy], [56, 30 + hy], [61, 37 + hy], [47, 39 + hy]], HIDE_BAND, txMetal(2.0));
      oval(58, 43 + hy, 6.2, 4.8, HIDE);
      solidOval(62, 41 + hy, 1.0, 1.0, 2);
      line(54, 46 + hy, 62, 46 + hy, 2, 2);
    }, 2, true);
    // Giant curved ivory tusk
    partGap(() => {
      tube(curve([54, 45 + hy], [64, 48 + hy], [66.5, 35 + hy], 8), radLerp(3.3, 0.9, 8), BONE);
    }, 2);
    eye(54, 37 + hy, 2.2, 1.3, false, 1, 'glow');
    flush();
    return canvas;
  };
})();
return behemoth_mono;
},
function(){
const leviathan_mono = (() => {
  // リヴァイアサン　12fps・48コマ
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

  ox = 12; oy = 7; sc = 1.98;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const SC = txScale(3.8);
    const BODY = [11.6, 3.0];
    const FIN = [6.8, 0.2];
    const BELLY = [5.2, 0.0];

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

    // Rippling aqua dorsal fins + tail fan
    part(() => {
      for (let i = 1; i <= 12; i += 2) {
        const [fx, fy] = pts[i];
        const fh = 8.5 - i * 0.35 + Math.sin(a * 2 - i * 0.7) * 1.6;
        poly([[fx + 3, fy - 1], [fx - 2, fy - fh], [fx - 5, fy]], FIN, txHatch(1.6, 4));
      }
      const [tx, ty] = pts[14];
      poly([[tx, ty], [tx - 5, ty - 7], [tx - 8, ty + 1], [tx - 3, ty + 6]], FIN, txHatch(1.8, 4));
    }, 2);
    // Undulating scaled sea dragon body + segmented pale belly
    part(() => {
      tube(pts, rads, BODY, SC);
      for (let i = 1; i <= 11; i++) {
        const [bx, by] = pts[i];
        oval(bx, by + rads[i] * 0.48, rads[i] * 0.56, 1.5, BELLY);
      }
    }, 2);
    // Sharp dragon horns, cheek fin & head
    const [hx, hy] = pts[0];
    partGap(() => {
      tube(curve([hx - 3, hy - 3], [hx - 12, hy - 11], [hx - 16.5, hy - 9], 6), radLerp(2.3, 0.7, 6), BELLY);
      poly([[hx - 4, hy + 1], [hx - 13, hy - 2], [hx - 11, hy + 6]], FIN, txHatch(1.6, 4));
      oval(hx, hy, 7.2, 5.8, BODY, SC);
      poly([[hx + 3, hy - 3], [hx + 13, hy - 1], [hx + 12, hy + 3], [hx + 3, hy + 3]], BODY, SC);
      poly([[hx + 2, hy + 3], [hx + 10, hy + 3], [hx + 9, hy + 6], [hx + 2, hy + 5]], BELLY);
      solidOval(hx + 11, hy - 0.8, 0.8, 0.8, 2);
    }, 2);
    // Long flowing whiskers
    part(() => {
      const ww = Math.sin(a * 2 + 1) * 2.8;
      tube(curve([hx + 8, hy + 2], [hx + 12, hy + 9 + ww], [hx + 5, hy + 14 + ww], 7), radLerp(1.1, 0.6, 7), BELLY);
    }, 1);
    eye(hx + 4, hy - 1, 2.0, 1.25, false, 1, 'glow');
    flush();
    return canvas;
  };
})();
return leviathan_mono;
},
function(){
const fenrir_mono = (() => {
  // フェンリル　12fps・48コマ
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

  ox = 8; oy = 5; sc = 2.04;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const br = Math.sin(a);
    const cy = br * 1.4;
    const tw = Math.sin(a) * 3.5;
    const chSw = Math.sin(a - 0.6) * 2.4;
    const blink = t >= 34 && t <= 36;
    const FUR = txFur(3.2);
    const WOLF = [9.8, 1.8];
    const WOLF_FAR = [12.0, 4.4];
    const RUFF = [7.6, 0.4];
    const IRON = [13.5, 5.4];

    // Lush bristling bushy silver wolf tail
    part(() => {
      tube(curve([22, 41], [10.5, 38 + tw * 0.4], [11.5, 22 + tw], 9),
        [4.5, 5.4, 5.6, 5.2, 4.6, 4.0, 3.3, 2.4, 1.6, 0.9], WOLF, FUR);
      poly([[11.5, 22 + tw], [7.5, 17 + tw], [15.5, 20 + tw]], RUFF);
    }, 2);
    // Far legs
    part(() => {
      tube([[29, 49], [26, 57], [29, 63]], [4.2, 3.0, 2.6], WOLF_FAR, FUR);
      oval(31, 64, 4.0, 2.4, WOLF_FAR);
      tube([[46, 48], [49, 56], [51, 62]], [4.0, 2.9, 2.5], WOLF_FAR, FUR);
      oval(53, 63, 4.0, 2.4, WOLF_FAR);
    }, 2);
    // Near hind leg
    part(() => {
      oval(24, 46, 6.6, 7.2, WOLF, FUR);
      tube([[21, 52], [18, 59], [21, 64]], [4.6, 3.2, 2.8], WOLF, FUR);
      oval(24, 64, 4.6, 2.6, WOLF);
    }, 2);
    // Silver wolf torso + bristling ruff & dorsal tufts
    part(() => {
      oval(34, 43 + cy * 0.5, 14.5, 9.2, WOLF, FUR);
      oval(43, 37 + cy, 9.8, 10.6, RUFF, FUR);
      poly([[46, 44 + cy], [53, 46 + cy], [48, 49 + cy], [50, 52 + cy], [43, 48 + cy]], RUFF);
      poly([[22, 36], [26, 30], [30, 35], [34, 28], [39, 34]], WOLF, FUR);
    }, 2);
    // Near front leg
    partGap(() => {
      tube([[43, 47], [44, 56], [45, 64]], [4.6, 3.2, 2.8], WOLF, FUR);
      oval(48, 64, 4.6, 2.6, WOLF);
    }, 2);
    // Broken iron collar & 3 swinging chain links
    partGap(() => {
      tube(curve([38, 34 + cy], [46, 40 + cy], [53, 35 + cy], 6), radLerp(2.3, 2.1, 6), IRON, txMetal(2.0));
      for (let i = 0; i < 3; i++) {
        const lx = 48 + chSw * i * 0.45, ly = 43 + cy + i * 4.0;
        solidOval(lx, ly, 2.3, 2.5, 2);
        solidOval(lx, ly, 1.0, 1.2, 1);
      }
    }, 1);
    // Fierce giant wolf head
    partGap(() => {
      poly([[41, 22 + cy], [39, 12 + cy], [46, 18 + cy]], WOLF, FUR);
      poly([[46, 20 + cy], [48, 11 + cy], [52, 19 + cy]], WOLF_FAR);
      oval(47, 25 + cy, 8.2, 6.8, WOLF, FUR);
      poly([[50, 23 + cy], [63, 25 + cy], [61, 30 + cy], [49, 30 + cy]], RUFF);
      poly([[50, 30 + cy], [59, 30 + cy], [58, 33 + cy], [49, 32 + cy]], WOLF);
      solidOval(62, 26 + cy, 1.8, 1.5, 2);
      px(61.2, 25.3 + cy, 1, 1);
      solidPoly([[55.5, 29.8 + cy], [56.3, 31.8 + cy], [57.1, 29.8 + cy]], 1);
      solidPoly([[58.6, 29.8 + cy], [59.4, 31.8 + cy], [60.2, 29.8 + cy]], 1);
    }, 2);
    eye(52, 24 + cy, 2.2, 1.35, blink, 1, 'glow');
    flush();
    return canvas;
  };
})();
return fenrir_mono;
},
function(){
const fireslime_mono = (() => {
  // 炎スライム　12fps・36コマ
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

  ox = 0; oy = 6; sc = 2.36;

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
    const by = 52 - hop * 8.5;
    const cx = 34;

    part(() => {
      // Roaring twin flame crown rising out of translucent slime top!
      flame(cx - 2, by - 14 * sy, 10.5 * sx, 25.5 + Math.sin(cyc * 2) * 3.8, cyc * 2, false);
      flame(cx + 8, by - 12 * sy, 5.6 * sx, 16.0 + Math.cos(cyc * 2) * 3.0, cyc * 2 + 1.5, false);
      // Plump hopping fire-slime body
      oval(cx, by - 9 * sy, 19 * sx, 15 * sy, [11.6, 2.6], txStipple(1.2));
      oval(cx, by - 5 * sy, 21 * sx, 11 * sy, [11.6, 2.6], txStipple(1.2));
      // Glowing bright inner core
      oval(cx + 2, by - 9 * sy, 11.2 * sx, 8.0 * sy, [5.6, 0.2]);
      oval(cx + 1, by - 8 * sy, 5.2 * sx, 4.0 * sy, [0.5, 0.0]);
      // Curved wet specular crescent upper-left
      oval(cx - 9.2 * sx, by - 15 * sy, 4.0, 2.2, [0.0, 0.0]);
      solidOval(cx - 12.2 * sx, by - 11 * sy, 1.3, 1.3, 1);
      if (hop < 0.1) line(cx - 14 * sx, by + 4, cx + 14 * sx, by + 4, 2, 2);
    }, 2);
    // Cute round glowing eyes facing right (crisp black rim, no angry slant!)
    part(() => {
      const ey = by - 9 * sy;
      solidOval(cx + 5, ey, 3.0, 3.2, 2);
      solidOval(cx + 5, ey, 2.1, 2.3, 1);
      solidOval(cx + 5.6, ey + 0.2, 0.9, 1.1, 2);
      solidOval(cx + 12.2, ey, 2.7, 3.0, 2);
      solidOval(cx + 12.2, ey, 1.8, 2.1, 1);
      solidOval(cx + 12.7, ey + 0.2, 0.8, 1.0, 2);
      // Rising opaque ember flecks inside body
      px(cx - 6, by - 5 * sy - (t % 5), 1, 2);
      px(cx + 1, by - 18 * sy - (t % 4), 1, 2);
    }, 0);
    flush();
    return canvas;
  };
})();
return fireslime_mono;
},
function(){
const iceslime_mono = (() => {
  // 氷スライム　12fps・48コマ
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

  ox = -4; oy = 4; sc = 2.48;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const squish = Math.sin(a * 2);
    const sx = 1 - squish * 0.09;
    const sy = 1 + squish * 0.11;
    const by = 52;
    const cx = 34;

    part(() => {
      oval(cx, by - 11 * sy, 20 * sx, 16 * sy, [8.6, 0.8], txStipple(1.2));
      oval(cx, by - 6 * sy, 22 * sx, 11 * sy, [8.6, 0.8], txStipple(1.2));
      // Subtle icy crown peak on top
      poly([[cx - 4.5, by - 25 * sy], [cx, by - 31 * sy], [cx + 4.5, by - 24 * sy]], [6.8, 0.0]);
      // Bright cool translucent interior
      oval(cx - 2, by - 11 * sy, 13 * sx, 9 * sy, [4.0, 0.0]);
      // Glossy specular upper-left highlight
      oval(cx - 11 * sx, by - 18 * sy, 3.8, 2.2, [0.0, 0.0]);
      solidOval(cx - 14 * sx, by - 14 * sy, 1.1, 1.1, 1);
    }, 2);
    // 3 crisp diamond ice crystals floating inside (bobbing out of phase!)
    const cy1 = Math.sin(a) * 1.6;
    const cy2 = Math.cos(a) * 1.6;
    part(() => {
      poly([[cx - 10, by - 12 + cy1], [cx - 7, by - 18 + cy1], [cx - 4, by - 12 + cy1], [cx - 7, by - 7 + cy1]], [1.5, 0.0]);
    }, 1);
    part(() => {
      poly([[cx - 1, by - 17 + cy2], [cx + 2, by - 22 + cy2], [cx + 4.5, by - 17 + cy2], [cx + 1.5, by - 13 + cy2]], [1.2, 0.0]);
    }, 1);
    part(() => {
      poly([[cx - 2, by - 4 - cy1], [cx + 2, by - 8 - cy1], [cx + 5, by - 4 - cy1], [cx + 1.5, by - 1 - cy1]], [1.8, 0.0]);
    }, 1);
    // Sparkle glint passing over crystal
    if (t % 16 < 5) sparkle(cx - 7, by - 16, 2.2);
    // Glossy dark round eyes facing right
    eye(cx + 5.2, by - 10 * sy, 2.3, 2.6, false, 0, 'dark');
    eye(cx + 13.0, by - 10 * sy, 2.0, 2.5, false, 0, 'dark');
    flush();
    return canvas;
  };
})();
return iceslime_mono;
},
function(){
const poisonslime_mono = (() => {
  // 毒スライム　12fps・48コマ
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

  ox = -4; oy = 4; sc = 2.44;
  function drawBubble(bx, by0, prog, maxR) {
    if (prog < 0.82) {
      const r = Math.max(1.3, (prog / 0.82) * maxR);
      part(() => {
        disc(bx, by0 - r * 0.5, r, [3.2, 0.0]);
        px(bx - r * 0.35, by0 - r * 0.82, 1, 2);
      }, 2);
    } else {
      const pr = maxR + (prog - 0.82) * 14;
      for (let k = 0; k < 6; k++) {
        const ang = k * Math.PI / 3;
        const dx = bx + Math.cos(ang) * pr;
        const dy = by0 - maxR * 0.6 + Math.sin(ang) * pr * 0.8;
        part(() => { px(dx, dy, 1, 2); }, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const wob = Math.sin(a * 2) * 3.0;
    const by = 52;
    const cx = 34 + wob * 0.5;
    const b1 = ((t % 24) / 24);
    const b2 = (((t + 12) % 24) / 24);

    part(() => {
      oval(cx, by - 11, 19.5, 14.5, [12.8, 4.4], txStipple(2.0));
      oval(cx + wob * 0.3, by - 6, 21.5, 10.5, [12.8, 4.4], txStipple(2.0));
      // Swirled bright toxic-green mottled stripes contrasting dark slime!
      oval(cx - 8, by - 14, 7.6, 4.4, [4.6, 0.2]);
      oval(cx + 4, by - 18, 6.6, 3.6, [3.2, 0.0]);
      oval(cx + 1, by - 4, 11.5, 3.6, [4.2, 0.2]);
      oval(cx - 10, by - 17, 3.4, 2.0, [0.0, 0.0]);
    }, 2);
    drawBubble(cx - 8, by - 23, b1, 4.8);
    drawBubble(cx + 6, by - 24, b2, 4.0);
    // Cute menacing round bright eyes framed in crisp black outline
    part(() => {
      const ey = by - 11;
      solidOval(cx + 5, ey, 3.0, 3.2, 2);
      solidOval(cx + 5, ey, 2.1, 2.3, 1);
      solidOval(cx + 5.5, ey + 0.3, 0.9, 1.1, 2);
      solidOval(cx + 12.2, ey, 2.7, 3.0, 2);
      solidOval(cx + 12.2, ey, 1.8, 2.1, 1);
      solidOval(cx + 12.7, ey + 0.3, 0.8, 1.0, 2);
    }, 0);
    flush();
    return canvas;
  };
})();
return poisonslime_mono;
},
function(){
const silverslime_mono = (() => {
  // 銀スライム　12fps・48コマ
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

  ox = -1; oy = 6; sc = 2.38;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const phase = (t % 24) / 24;
    const hop = phase < 0.45 ? Math.sin(phase / 0.45 * Math.PI) : 0;
    const squash = (phase >= 0.45 && phase < 0.62) ? Math.sin((phase - 0.45) / 0.17 * Math.PI) : 0;
    const sx = 1 - hop * 0.12 + squash * 0.18;
    const sy = 1 + hop * 0.16 - squash * 0.18;
    const by = 52 - hop * 9.5;
    const cx = 34;

    part(() => {
      poly([[cx - 4.2, by - 25 * sy], [cx, by - 31 * sy], [cx + 4.2, by - 24 * sy]], [8.5, 0.0]);
      oval(cx, by - 11 * sy, 19.5 * sx, 15.2 * sy, [13.2, 1.4]);
      oval(cx, by - 6 * sy, 21.5 * sx, 10.5 * sy, [13.2, 1.4]);
      // Sleek liquid-chrome halftone reflection band across middle
      const hyMid = Y(by - 12.5 * sy);
      for (let y = Math.round(hyMid) - 4; y <= Math.round(hyMid) + 3; y++) {
        if (y < 0 || y >= S) continue;
        const r = y * S;
        for (let x = 0; x < S; x++) {
          if (lay[r + x]) {
            lay[r + x] = (Math.abs(y - hyMid) < 1.2) ? tone(10.5, x, y) : 1;
          }
        }
      }
      // Sweeping pure-white diagonal reflection ribbon across dome!
      const swx = X(cx - 18 + (t / N) * 40);
      for (let j = -32; j <= 10; j++) {
        const rx = Math.round(swx + j * 0.55);
        const ry = Math.round(Y(by - 13 * sy) + j);
        if (rx >= 0 && rx < S && ry >= 0 && ry < S) {
          for (let dx = -2; dx <= 2; dx++) {
            const tx = rx + dx;
            if (tx >= 0 && tx < S && lay[ry * S + tx]) lay[ry * S + tx] = 1;
          }
        }
      }
      // Fixed glossy highlight top-left
      oval(cx - 10 * sx, by - 17 * sy, 3.9, 2.3, [0.0, 0.0]);
    }, 2);
    // Small crisp glossy black eyes
    eye(cx + 5.2, by - 10 * sy, 1.9, 2.4, false, 0, 'dark');
    eye(cx + 12.2, by - 10 * sy, 1.7, 2.2, false, 0, 'dark');
    if (t % 24 < 6) sparkle(cx - 10, by - 18 * sy, 2.4);
    flush();
    return canvas;
  };
})();
return silverslime_mono;
}
]);
