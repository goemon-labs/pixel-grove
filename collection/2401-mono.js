window.pixelBatch("2401-mono",[
function(){
const minotaur_mono = (() => {
  // ミノタウロス　12fps・48コマ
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

  ox = 9; oy = 5; sc = 2.08;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const br = Math.sin(a);
    const sy = br * 1.4;
    const hy = Math.sin(a - 0.35) * 1.4;
    const sn = (t >= 18 && t <= 26) ? Math.sin((t - 18) * Math.PI / 8) * 1.2 : 0;
    const blink = t >= 34 && t <= 36;
    const FUR = txFur(2.4);
    const HATCH = txHatch(2.2, 5);
    const BODY = [11.5, 3.8];
    const BODY_FAR = [13.2, 6.2];
    const HORN = [6.5, 0.2];
    const HOOF = [13.5, 6.8];
    const LOIN = [12.8, 5.8];
    const GOLD = [7.5, 0.4];
    const SNOUT = [10.8, 4.4];

    // Far arm
    part(() => {
      tube([[42, 30 + sy], [51, 36 + sy], [54, 44 + sy]], [4.9, 4.3, 3.8], BODY_FAR, FUR);
      disc(54, 46 + sy, 4.4, BODY_FAR, FUR);
      line(52, 47 + sy, 56, 48 + sy, 2, 2);
    }, 2, true);
    // Far leg + cloven hoof
    part(() => {
      tube([[39, 46], [42, 54], [43, 60]], [5.4, 4.4, 3.8], BODY_FAR, FUR);
      poly([[39, 59], [48, 59], [50, 64.5], [39, 64.5]], HOOF, HATCH);
      line(45, 60, 45, 64.5, 1, 2);
    }, 2);
    // Near leg + muscular calf + cloven hoof
    part(() => {
      tube([[28, 46], [26, 54], [25, 60]], [6.0, 4.8, 4.0], BODY, FUR);
      poly([[20, 59.5], [31, 59.5], [32, 64.5], [19, 64.5]], HOOF, HATCH);
      line(22, 61.5, 25, 61.5, 1, 2);
      line(27, 60.5, 27, 64.5, 2, 2);
    }, 2);
    // Tail with tufted hair
    part(() => {
      const tw = Math.sin(a * 2) * 2.2;
      tube(curve([20, 44], [11.5, 46], [11.5 + tw, 56], 7), radLerp(2.1, 1.3, 7), BODY);
      oval(11.5 + tw, 57, 2.8, 3.8, [13.5, 5.5], txFurDark(3.0));
    }, 2);
    // Muscular chest & abs
    part(() => {
      oval(34, 35 + sy, 14.5, 11.2, BODY, FUR);
      oval(35, 43 + sy * 0.5, 11.0, 7.0, BODY, FUR);
      // Engraved pectoral & abdominal contours
      oval(31, 32.5 + sy, 6.2, 4.0, [9.5, 2.2], FUR);
      oval(42, 32.5 + sy, 5.2, 3.6, [11.0, 3.8], FUR);
      line(31, 36.2 + sy, 36.8, 36.4 + sy, 2, 2);
      line(38.2, 36.4 + sy, 43.2, 35.8 + sy, 2, 2);
      line(37.5, 34 + sy, 37.5, 43 + sy, 2, 2);
      line(33, 39 + sy, 41, 39 + sy, 2, 2);
      line(34, 41.8 + sy, 40, 41.8 + sy, 2, 2);
    }, 2);
    // Leather loincloth + gleaming gold belt & square buckle
    part(() => {
      poly([[22, 44], [46, 44], [47, 50], [21, 50]], LOIN, txCross(2.2, 5));
      poly([[30, 47], [43, 47], [41, 57], [31, 57]], LOIN, txHatch(2.4, 4));
      line(36, 49, 36, 56, 2, 1);
      box(22, 43.5, 24, 3.2, GOLD, false, txMetal(2.0));
      line(23, 44.3, 45, 44.3, 1, 1);
      box(35, 42.8, 5.2, 5.2, GOLD, false, txMetal(2.2));
      solidBox(36.7, 44.4, 1.8, 2.0, 2);
    }, 2);
    // Far curved horn with engraved rings
    part(() => {
      tube(curve([41, 15.5 + hy], [49, 7.5 + hy], [56, 9 + hy], 8), radLerp(3.3, 0.85, 8), HORN);
      line(43, 14 + hy, 45, 11 + hy, 2, 1);
      line(46, 11.5 + hy, 48, 9.5 + hy, 2, 1);
    }, 2);
    // Bull head, neck hump, ear, broad snout, fang
    part(() => {
      oval(35, 21 + hy, 11.4, 9.2, BODY, FUR);
      oval(28, 26 + sy, 8.5, 6.2, BODY, FUR);
      oval(39, 17 + hy, 7.6, 3.6, [12.8, 5.5], FUR);
      // Pointed bull ear with inner white notch
      poly([[26, 18 + hy], [18, 16 + hy], [19, 21 + hy], [26, 22 + hy]], BODY);
      line(20.5, 18.2 + hy, 24.5, 19.2 + hy, 1, 2);
      // Snout
      oval(47 + sn, 23 + hy, 7.8, 5.8, SNOUT, txStipple(2.0));
      solidOval(50 + sn, 22 + hy, 1.5, 1.6, 2);
      solidOval(45.5 + sn, 22.5 + hy, 0.9, 1.2, 2);
      line(42.5 + sn, 26 + hy, 51.5 + sn, 26 + hy, 2, 2);
      // Peeking tusk
      solidPoly([[44.8 + sn, 25.8 + hy], [46 + sn, 23.8 + hy], [46.8 + sn, 25.8 + hy]], 1);
      // Brow ridge crease
      line(34, 16.5 + hy, 44, 16.2 + hy, 1, 1);
    }, 2);
    // Engraved hollow gold nose ring hanging from snout
    part(() => {
      const rx = 48.2 + sn, ry = 28.0 + hy;
      for (let i = 0; i < 24; i++) {
        const ang = i * Math.PI * 2 / 24;
        if (Math.sin(ang) < -0.35) continue;
        px(rx + Math.cos(ang) * 2.5, ry + Math.sin(ang) * 2.5, Math.sin(ang) < 0.25 ? 1 : 2, 2);
      }
      px(rx - 2.3, ry + 0.6, 1, 2);
    }, 1);
    // Near swept horn
    part(() => {
      tube(curve([29.5, 15.5 + hy], [21, 7 + hy], [14.5, 11.5 + hy], 9), radLerp(3.6, 0.9, 9), HORN);
      line(27, 13.2 + hy, 30.8, 16 + hy, 2, 2);
      line(24.5, 11.2 + hy, 26, 13.5 + hy, 2, 1);
      line(21.2, 9.8 + hy, 22.5, 12 + hy, 2, 1);
    }, 2);
    eye(41.2, 19 + hy, 2.2, 1.3, blink, 1, 'slit');
    // Near muscular arm & clenched fist
    partGap(() => {
      oval(23, 31 + sy, 6.2, 5.5, BODY, FUR);
      tube([[22, 34 + sy], [18, 42 + sy], [22, 48 + sy]], [4.8, 4.3, 4.2], BODY, FUR);
      disc(23, 50 + sy, 4.8, BODY);
      line(20.5, 50 + sy, 20.5, 53 + sy, 2, 2);
      line(23, 50.5 + sy, 23, 53.5 + sy, 2, 2);
      line(25.2, 50.5 + sy, 25.2, 53 + sy, 2, 2);
    }, 2);
    flush();
    return canvas;
  };
})();
return minotaur_mono;
},
function(){
const centaur_mono = (() => {
  // ケンタウロス　12fps・48コマ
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

  ox = 8; oy = 4; sc = 2.1;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const hy = Math.sin(a - 0.3) * 0.9;
    const tap = Math.max(0, Math.sin(a * 2));
    const liftY = tap * 4.5;
    const liftX = tap * 3.5;
    const blink = t >= 30 && t <= 32;
    const hw = Math.sin(a - 0.5) * 3.2;
    const FUR = txFur(2.4);
    const COAT = [11.2, 3.6];
    const COAT_FAR = [13.2, 6.2];
    const HAIR = [13.8, 5.4];
    const SKIN = [6.2, 0.4];
    const HOOF = [14.5, 8.0];
    const SASH = [12.5, 4.8];

    // Flowing horse tail
    part(() => {
      const w1 = Math.sin(a) * 3.8, w2 = Math.sin(a - 1.2) * 5.2;
      tube(curve([24, 41], [13 + w1 * 0.5, 43], [11.5 + w2, 60], 11),
        [3.2, 4.3, 4.8, 5.0, 4.7, 4.3, 3.7, 3.0, 2.2, 1.4, 0.85, 0.6], HAIR, txFurDark(2.8));
      line(21, 42, 14 + w1 * 0.6, 51, 1, 2);
      line(18, 45, 13 + w2 * 0.6, 55, 1, 1);
    }, 2);
    // Far hind & front legs
    part(() => {
      tube([[30, 48], [26, 56], [28, 62.5]], [4.0, 2.6, 2.0], COAT_FAR);
      box(26, 61.5, 5, 4, HOOF);
      tube([[46, 48], [49, 56], [51, 62.5]], [3.6, 2.4, 1.9], COAT_FAR);
      box(49, 61.5, 5, 4, HOOF);
    }, 2);
    // Near hind leg
    part(() => {
      oval(25, 43, 7.6, 7.8, COAT, FUR);
      tube([[23, 48], [19, 56], [21, 63]], [4.6, 2.9, 2.2], COAT, FUR);
      box(19, 62, 5.8, 4.0, HOOF);
      line(20, 62.5, 24, 62.5, 1, 1);
    }, 2);
    // Near front leg tapping
    part(() => {
      const kx = 48 + liftX * 0.8, ky = 55 - liftY * 0.8;
      const fx = 50 + liftX * 1.1, fy = 63 - liftY;
      tube([[43, 46], [kx, ky], [fx, fy]], [4.0, 2.5, 2.0], COAT);
      poly([[fx - 2, fy - 1], [fx + 4, fy - 1], [fx + 5, fy + 3], [fx - 2, fy + 3]], HOOF);
      line(fx - 1, fy - 0.5, fx + 3.5, fy - 0.5, 1, 1);
    }, 2);
    // Horse torso + engraved belt sash at join
    part(() => {
      oval(35, 43, 14.5, 8.2, COAT, FUR);
      oval(44, 41, 7.2, 7.6, COAT, FUR);
      oval(36, 47, 8.4, 3.0, [7.8, 1.4]);
      // Harness sash band
      poly([[37, 34], [50, 35], [49, 41], [37, 40]], SASH, txCross(2.2, 4));
      box(37.5, 33.8, 11.5, 2.2, [6.5, 0.2], false, txMetal(2.0));
      line(38.5, 39.2, 48.5, 39.8, 1, 1);
    }, 2);
    // Far human arm
    part(() => {
      tube([[48, 25 + hy], [54, 30 + hy], [57, 35 + hy]], [2.8, 2.4, 2.1], [8.5, 2.2]);
      disc(57, 36 + hy, 2.2, [8.5, 2.2]);
    }, 2);
    // Human torso + chest strap + subtle pectoral engraving
    part(() => {
      poly([[38, 22 + hy], [50, 22 + hy], [48, 35], [39, 35]], SKIN);
      oval(44, 26 + hy, 4.6, 2.8, [4.5, 0.2]);
      line(41, 28.4 + hy, 47.2, 28.4 + hy, 2, 1);
      line(39.5, 23 + hy, 48, 33, 2, 3);
      line(40.5, 23 + hy, 48.5, 32, 1, 1);
    }, 2);
    // Flowing long hair waves
    part(() => {
      tube(curve([43, 11 + hy], [33 + hw * 0.4, 20 + hy], [30.5 + hw, 32 + hy], 10),
        [4.8, 5.2, 5.2, 4.9, 4.5, 3.9, 3.3, 2.6, 1.9, 1.1, 0.7], HAIR, txFurDark(2.8));
      line(40, 14 + hy, 33 + hw * 0.6, 26 + hy, 1, 1);
    }, 2);
    // Human head + refined jawline + headband
    part(() => {
      oval(44.8, 16 + hy, 6.0, 6.4, SKIN);
      poly([[49.2, 14.5 + hy], [51.8, 17.5 + hy], [49.4, 18.2 + hy]], SKIN);
      line(47.4, 19.8 + hy, 49.6, 19.8 + hy, 2, 2);
      poly([[37, 14 + hy], [41, 8 + hy], [50, 9 + hy], [51.8, 13 + hy], [47, 13 + hy], [42.5, 15 + hy], [40, 17 + hy]], HAIR, txFurDark(2.5));
      line(39, 12 + hy, 50.8, 12 + hy, 1, 2);
      line(39, 13.1 + hy, 50.8, 13.1 + hy, 2, 1);
    }, 2);
    eye(47.4, 16 + hy, 1.8, 1.4, blink, 0, 'human');
    // Near human arm
    partGap(() => {
      tube([[39, 24 + hy], [35, 30 + hy], [41, 34 + hy]], [3.0, 2.6, 2.2], SKIN);
      line(38, 32 + hy, 41, 34 + hy, 2, 2);
      disc(42, 34 + hy, 2.4, SKIN);
    }, 2);
    flush();
    return canvas;
  };
})();
return centaur_mono;
},
function(){
const griffin_mono = (() => {
  // グリフォン　12fps・48コマ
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

  ox = 7; oy = 4; sc = 2.08;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const flap = Math.sin(a);
    const wy = flap * 3.8;
    const hy = Math.sin(a - 0.5) * 1.4;
    const blink = t >= 34 && t <= 36;
    const FEATH = txFeather(2.8);
    const FUR = txFur(2.4);
    const WHITE_P = [6.5, 0.2];
    const WHITE_FAR = [10.0, 2.8];
    const GOLD = [10.8, 2.8];
    const GOLD_FAR = [13.0, 5.2];
    const BEAK = [9.5, 1.2];

    // Far raised feathered wing with scalloped arcs
    part(() => {
      poly([
        [34, 34], [24, 18 + wy], [17, 11 + wy], [24, 14 + wy],
        [31, 11 + wy], [37, 17 + wy], [42, 27 + wy * 0.5]
      ], WHITE_FAR, FEATH);
      const fc1 = curve([31, 26 + wy * 0.5], [25, 18 + wy * 0.8], [19, 13 + wy], 6);
      for (let i = 0; i < fc1.length - 1; i++) line(fc1[i][0], fc1[i][1], fc1[i + 1][0], fc1[i + 1][1], 2, 2);
      const fc2 = curve([36, 26 + wy * 0.45], [33, 19 + wy * 0.8], [30, 13 + wy], 6);
      for (let i = 0; i < fc2.length - 1; i++) line(fc2[i][0], fc2[i][1], fc2[i + 1][0], fc2[i + 1][1], 2, 1);
    }, 2);
    // Lion tail curling up with dark tufted tip
    part(() => {
      const tw = Math.sin(a * 1.5) * 2.8;
      tube(curve([20, 44], [9, 44], [10 + tw, 31], 9), radLerp(2.4, 1.4, 9), GOLD);
      oval(10 + tw, 29, 3.8, 4.6, [13.5, 4.8], txFurDark(2.8));
      line(9.5 + tw, 27, 10.5 + tw, 31, 1, 1);
    }, 2);
    // Far hind & front talon legs
    part(() => {
      tube([[28, 49], [25, 57], [28, 63]], [4.2, 3.0, 2.5], GOLD_FAR, FUR);
      oval(30, 64, 3.6, 2.2, GOLD_FAR);
      tube([[47, 46], [51, 55], [53, 62]], [3.4, 2.2, 1.8], BEAK);
      poly([[50, 62], [58, 63], [55, 65], [50, 64]], BEAK);
    }, 2);
    // Near hind lion leg
    part(() => {
      oval(23, 48, 6.2, 6.8, GOLD, FUR);
      tube([[20, 52], [17, 59], [21, 64]], [4.2, 3.0, 2.5], GOLD, FUR);
      oval(23, 64, 4.2, 2.5, GOLD);
      line(24, 63, 24, 65, 2, 1);
    }, 2);
    // Golden lion torso
    part(() => {
      oval(34, 44, 14.5, 9.5, GOLD, FUR);
      oval(42, 41, 8.2, 8.6, GOLD, FUR);
      oval(34, 48.2, 9.0, 4.2, [6.5, 0.8]);
    }, 2);
    // Near eagle talon front leg
    part(() => {
      oval(41, 46, 5.2, 5.2, WHITE_P, FEATH);
      tube([[43, 50], [45, 58], [46, 63]], [3.4, 2.3, 1.9], BEAK);
      poly([[42, 63], [51, 63], [53, 65], [42, 65]], BEAK);
      px(49, 65, 2, 2); px(52, 65, 2, 2);
    }, 2);
    // White eagle neck & feathered breast ruff
    part(() => {
      poly([
        [37, 25 + hy], [47, 24 + hy], [52, 35], [49, 43],
        [44, 40], [41, 43], [38, 39], [35, 36]
      ], WHITE_P, FEATH);
      line(38, 33, 40, 38.5, 2, 2);
      line(43, 34, 45, 39.5, 2, 2);
      line(48, 33, 49.2, 38, 2, 2);
    }, 2);
    // Eagle head + fierce crest plumes
    part(() => {
      oval(46, 21 + hy, 8.4, 6.9, WHITE_P, FEATH);
      poly([[43, 15 + hy], [32.5, 11.5 + hy], [39, 17 + hy], [33.5, 18.5 + hy], [41, 21 + hy]], WHITE_P);
      line(36, 14 + hy, 42, 16.5 + hy, 2, 1);
    }, 2);
    // Sharp hooked golden beak
    part(() => {
      poly([
        [52, 18 + hy], [62, 20 + hy], [63, 24 + hy], [59, 27 + hy],
        [57, 24 + hy], [51, 24 + hy]
      ], BEAK);
      line(53, 22 + hy, 59.5, 22.3 + hy, 2, 2);
      px(55.5, 19.8 + hy, 2, 2);
    }, 2);
    eye(49, 20 + hy, 2.2, 1.3, blink, 1, 'slit');
    // Dramatic near feathered wing with curved scalloped arcs
    partGap(() => {
      poly([
        [36, 36], [28, 24 + wy * 0.6], [11, 12 + wy], [7.5, 17 + wy],
        [13, 21 + wy * 0.8], [8.5, 24 + wy * 0.7], [15, 28 + wy * 0.6],
        [11.5, 31 + wy * 0.5], [19, 34 + wy * 0.4], [27, 40 + wy * 0.2]
      ], WHITE_P, FEATH);
      const wc1 = curve([29.5, 28 + wy * 0.45], [22, 20 + wy * 0.75], [12.5, 15.5 + wy * 0.92], 7);
      const wc2 = curve([29, 32 + wy * 0.38], [21.5, 26.5 + wy * 0.6], [13.5, 23 + wy * 0.72], 7);
      const wc3 = curve([29, 36 + wy * 0.3], [23, 33 + wy * 0.42], [17.5, 30.5 + wy * 0.48], 6);
      for (let i = 0; i < wc1.length - 1; i++) line(wc1[i][0], wc1[i][1], wc1[i + 1][0], wc1[i + 1][1], 2, 2);
      for (let i = 0; i < wc2.length - 1; i++) line(wc2[i][0], wc2[i][1], wc2[i + 1][0], wc2[i + 1][1], 2, 2);
      for (let i = 0; i < wc3.length - 1; i++) line(wc3[i][0], wc3[i][1], wc3[i + 1][0], wc3[i + 1][1], 2, 2);
      // Curved covert plumage row highlight
      const cv = curve([31, 29 + wy * 0.45], [25, 24 + wy * 0.65], [18, 17.5 + wy * 0.85], 6);
      for (let i = 0; i < cv.length - 1; i++) line(cv[i][0], cv[i][1], cv[i + 1][0], cv[i + 1][1], 1, 2);
    }, 2);
    flush();
    return canvas;
  };
})();
return griffin_mono;
},
function(){
const pegasus_mono = (() => {
  // ペガサス　12fps・48コマ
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

  ox = 7; oy = 4; sc = 2.1;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const flap = Math.sin(a);
    const wy = flap * 3.8;
    const hy = Math.sin(a - 0.3) * 1.1;
    const blink = t >= 36 && t <= 38;
    const FEATH = txFeather(2.4);
    const PURE = [5.2, 0.0];
    const PURE_FAR = [9.2, 2.2];
    const MANE = [10.0, 2.6];
    const HOOF = [12.5, 5.2];

    // Far pure-white wing
    part(() => {
      poly([
        [36, 36], [29, 21 + wy], [22, 12 + wy], [28, 13 + wy],
        [34, 12 + wy], [39, 17 + wy], [42, 29 + wy * 0.4]
      ], PURE_FAR, FEATH);
    }, 2);
    // Flowing silky tail
    part(() => {
      const tw = Math.sin(a) * 3.0, tw2 = Math.sin(a - 1.3) * 4.0;
      poly([
        [24, 39], [15 + tw * 0.4, 41], [9.5 + tw, 47], [10.5 + tw2, 57],
        [14.5 + tw2, 61], [17.5 + tw2 * 0.6, 54], [20 + tw * 0.3, 48], [25, 43]
      ], MANE, txFur(2.4));
      line(18, 43, 13 + tw, 51, 1, 2);
      line(16, 46, 14 + tw2, 56, 2, 1);
    }, 2);
    // Far legs
    part(() => {
      tube([[30, 48], [27, 56], [29, 62]], [3.8, 2.5, 2.0], PURE_FAR);
      box(27, 61, 5, 4, HOOF);
      tube([[46, 48], [48, 56], [51, 62]], [3.5, 2.3, 1.9], PURE_FAR);
      box(49, 61, 5, 4, HOOF);
    }, 2);
    // Near hind & front legs
    part(() => {
      tube([[24, 46], [21, 55], [23, 63]], [4.8, 3.0, 2.2], PURE);
      box(21, 62, 5, 4, HOOF);
      tube([[43, 46], [46, 54], [44, 61]], [3.9, 2.5, 2.0], PURE);
      box(42, 60, 5, 4, HOOF);
    }, 2);
    // Sleek white equine body & arched neck
    part(() => {
      oval(35, 43, 14.5, 8.2, PURE, txStipple(1.2));
      oval(44, 40, 7.2, 7.5, PURE, txStipple(1.0));
      oval(26, 42, 7.5, 7.8, PURE, txStipple(1.2));
      tube([[44, 38], [47, 29 + hy], [49, 22 + hy]], [6.2, 4.9, 4.2], PURE);
    }, 2);
    // Flowing aqua-toned stippled mane
    part(() => {
      const mw = Math.sin(a * 1.5) * 1.8;
      poly([
        [49, 15 + hy], [40, 18 + hy], [35 + mw, 26 + hy], [34 + mw * 1.2, 34 + hy],
        [41, 35], [44, 27 + hy], [48, 21 + hy]
      ], MANE, txFur(2.4));
      line(44, 19 + hy, 38.5 + mw, 28 + hy, 1, 2);
    }, 2);
    // Horse ears, head, muzzle, forelock
    part(() => {
      poly([[49, 17 + hy], [49, 11 + hy], [52, 16 + hy]], PURE_FAR);
      poly([[45, 17 + hy], [44, 10 + hy], [49, 15 + hy]], PURE);
      oval(52, 20 + hy, 6.2, 5.0, PURE);
      oval(58, 22 + hy, 4.2, 3.3, PURE);
      poly([[47, 15 + hy], [53, 13 + hy], [57, 16 + hy], [51, 18 + hy]], MANE);
      solidOval(59.8, 21.8 + hy, 0.8, 1.0, 2);
      line(57, 24.2 + hy, 61, 24 + hy, 2, 1);
    }, 2);
    eye(53, 19 + hy, 1.9, 2.0, blink, 0, 'dark');
    // Majestic near white wing with curved engraved scalloped feathers
    partGap(() => {
      poly([
        [36, 38], [26, 27 + wy * 0.6], [12, 14 + wy], [7.5, 18 + wy],
        [12, 22 + wy * 0.9], [8.5, 25 + wy * 0.7], [14, 28 + wy * 0.6],
        [11.5, 32 + wy * 0.5], [19, 34 + wy * 0.4], [27, 41 + wy * 0.2]
      ], PURE, FEATH);
      const pw1 = curve([28, 30 + wy * 0.45], [21, 22 + wy * 0.75], [12.5, 16.5 + wy * 0.92], 7);
      const pw2 = curve([28, 34 + wy * 0.38], [21, 28 + wy * 0.62], [13.5, 24 + wy * 0.72], 7);
      const pw3 = curve([28, 37.5 + wy * 0.3], [22.5, 34 + wy * 0.42], [18, 31.5 + wy * 0.5], 6);
      for (let i = 0; i < pw1.length - 1; i++) line(pw1[i][0], pw1[i][1], pw1[i + 1][0], pw1[i + 1][1], 2, 2);
      for (let i = 0; i < pw2.length - 1; i++) line(pw2[i][0], pw2[i][1], pw2[i + 1][0], pw2[i + 1][1], 2, 2);
      for (let i = 0; i < pw3.length - 1; i++) line(pw3[i][0], pw3[i][1], pw3[i + 1][0], pw3[i + 1][1], 2, 2);
      const cv = curve([30, 30 + wy * 0.48], [24, 25 + wy * 0.66], [17.5, 19 + wy * 0.85], 6);
      for (let i = 0; i < cv.length - 1; i++) line(cv[i][0], cv[i][1], cv[i + 1][0], cv[i + 1][1], 1, 2);
    }, 2);
    flush();
    return canvas;
  };
})();
return pegasus_mono;
},
function(){
const cerberus_mono = (() => {
  // ケルベロス　12fps・48コマ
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

  ox = 12; oy = 7; sc = 2.04;
  function drawDogHead(hx, hy, rng, jawOpen) {
    const FD = txFurDark(3.4);
    partGap(() => {
      poly([[hx - 5, hy - 3], [hx - 7, hy - 10], [hx - 1, hy - 5]], rng, FD);
      poly([[hx - 1, hy - 4], [hx + 1, hy - 10], [hx + 4, hy - 3]], rng, FD);
      oval(hx, hy, 6.8, 5.6, rng, FD);
      poly([[hx + 2, hy - 2.2], [hx + 12, hy - 1], [hx + 11, hy + 3], [hx + 3, hy + 3]], rng, FD);
      const jo = jawOpen ? 2.1 : 0;
      poly([[hx + 2, hy + 3 + jo], [hx + 10, hy + 3 + jo], [hx + 9, hy + 5.2 + jo], [hx + 2, hy + 5]], rng, FD);
      if (jawOpen) {
        line(hx + 5, hy + 3.1, hx + 9.2, hy + 3.1, 2, 2);
        solidPoly([[hx + 8.6, hy + 2.2], [hx + 9.4, hy + 3.8], [hx + 10.0, hy + 2.2]], 1);
        solidPoly([[hx + 7.6, hy + 4.4 + jo], [hx + 8.4, hy + 2.8 + jo], [hx + 9.0, hy + 4.4 + jo]], 1);
      }
      solidOval(hx + 11.2, hy - 0.6, 1.1, 1.0, 2);
    }, 2, true);
    eye(hx + 3.8, hy - 1, 1.8, 1.1, false, 1, 'glow');
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const h1 = Math.sin(a) * 1.9;
    const h2 = Math.sin(a + 2.1) * 1.9;
    const h3 = Math.sin(a + 4.2) * 1.9;
    const tw = Math.sin(a * 2) * 3.4;
    const FD = txFurDark(3.4);
    const COAT = [13.5, 6.2];
    const FAR = [14.5, 8.8];
    const IRON = [7.5, 0.4];

    // Bushy whipping black tail (white upper rim!)
    part(() => {
      tube(curve([20, 41], [10, 39 + tw * 0.4], [9.5, 27 + tw], 8), radLerp(3.8, 2.1, 8), COAT, FD);
    }, 2, true);
    // Far legs
    part(() => {
      tube([[28, 49], [25, 57], [28, 63]], [4.2, 2.9, 2.6], FAR, FD);
      oval(30, 64, 3.6, 2.3, FAR);
      tube([[44, 48], [47, 56], [48, 62]], [4.0, 2.8, 2.5], FAR, FD);
      oval(50, 63, 3.6, 2.3, FAR);
    }, 2, true);
    // Far right head
    part(() => { tube([[42, 36], [51, 27 + h3]], [4.0, 3.6], FAR, FD); }, 2, true);
    drawDogHead(54, 24 + h3, FAR, t >= 30 && t <= 40);
    // Near hind leg
    part(() => {
      oval(23, 46, 6.2, 7.0, COAT, FD);
      tube([[20, 52], [17, 59], [20, 64]], [4.5, 3.1, 2.8], COAT, FD);
      oval(23, 64, 4.4, 2.6, COAT, FD);
    }, 2, true);
    // Muscular dark torso
    part(() => {
      oval(34, 43, 14.5, 9.0, COAT, FD);
      oval(42, 41, 8.0, 8.0, COAT, FD);
      // Subtle rib hatch highlights so torso never blobs black
      line(27, 41, 31, 46, 1, 1);
      line(31, 41, 35, 46, 1, 1);
    }, 2, true);
    // Near front leg
    partGap(() => {
      tube([[41, 46], [42, 56], [43, 64]], [4.6, 3.2, 2.8], COAT, FD);
      oval(46, 64, 4.4, 2.6, COAT, FD);
    }, 2, true);
    // Top center head
    part(() => { tube([[37, 35], [40, 21 + h1]], [4.6, 4.0], COAT, FD); }, 2, true);
    drawDogHead(42, 16 + h1, COAT, t >= 4 && t <= 16);
    // Low front head
    part(() => { tube([[39, 39], [48, 39 + h2]], [4.4, 3.9], COAT, FD); }, 2, true);
    drawDogHead(52, 38 + h2, COAT, t >= 18 && t <= 28);
    // Bright spiked iron collar popping off dark fur!
    partGap(() => {
      box(35, 34, 9.2, 3.2, IRON, false, txMetal(1.8));
      poly([[34, 36.2], [31.5, 40.5], [37, 37]], IRON);
      poly([[39, 37], [39.2, 41.5], [42, 37]], IRON);
      poly([[42, 36], [45.5, 39.5], [45, 35]], IRON);
    }, 2);
    flush();
    return canvas;
  };
})();
return cerberus_mono;
},
function(){
const hydra_mono = (() => {
  // ヒュドラ　12fps・48コマ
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

  ox = 11; oy = 6; sc = 2.04;
  function drawDragonHead(hx, hy, tongueOut, rng) {
    const SC = txScale(3.0);
    partGap(() => {
      poly([[hx - 3, hy - 3], [hx - 9, hy - 7.5], [hx - 5, hy - 0.5]], [6.8, 0.4]);
      oval(hx, hy, 5.8, 4.6, rng, SC);
      poly([[hx + 2, hy - 3], [hx + 11, hy - 1], [hx + 10, hy + 2.2], [hx + 2, hy + 2.2]], rng, SC);
      poly([[hx + 1, hy + 2], [hx + 9, hy + 3], [hx + 8, hy + 5.2], [hx + 1, hy + 4.2]], [5.5, 0.4]);
      solidOval(hx + 9.2, hy - 0.7, 0.7, 0.7, 2);
      // Fangs
      solidPoly([[hx + 5, hy + 2], [hx + 6, hy + 3.5], [hx + 6.8, hy + 2]], 1);
      solidPoly([[hx + 8.5, hy + 1.8], [hx + 9.3, hy + 3.4], [hx + 10, hy + 1.8]], 1);
    }, 2);
    if (tongueOut) {
      part(() => {
        line(hx + 9, hy + 2.3, hx + 14.2, hy + 2.2, 2, 3);
        line(hx + 9, hy + 2.3, hx + 14, hy + 2.2, 1, 1);
        line(hx + 14, hy + 2.2, hx + 15.8, hy + 1.1, 2, 2);
        line(hx + 14, hy + 2.2, hx + 15.8, hy + 3.3, 2, 2);
      }, 1);
    }
    eye(hx + 3.0, hy - 1.0, 1.8, 1.1, false, 1, 'glow');
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const s1 = Math.sin(a), s2 = Math.sin(a + 2.1), s3 = Math.sin(a + 4.2);
    const SC = txScale(3.4);
    const GREEN = [11.0, 3.0];
    const GREEN_FAR = [13.0, 5.5];
    const BELLY = [6.0, 0.3];
    const FIN = [7.5, 0.8];

    // Far right head & neck
    const hx3 = 49 + s3 * 2.0, hy3 = 27 + Math.cos(a + 4.2) * 1.5;
    part(() => {
      tube(curve([38, 41], [43, 31], [hx3, hy3], 9), radLerp(4.0, 2.8, 9), GREEN_FAR, SC);
    }, 2);
    drawDragonHead(hx3, hy3, t >= 30 && t <= 42, GREEN_FAR);
    // Coiled tail sweeping left-up
    part(() => {
      const tw = Math.sin(a * 1.5) * 2.2;
      tube(curve([24, 53], [9.5, 50], [12 + tw, 35], 10), radLerp(5.4, 1.8, 10), GREEN, SC);
      poly([[12 + tw, 35], [8 + tw, 28.5], [16.5 + tw, 31]], FIN);
    }, 2);
    // Rippling spine dorsal fins
    part(() => {
      for (let i = 0; i < 6; i++) {
        const fx = 19 + i * 5;
        const fy = 42 + Math.sin(a * 2 + i * 0.8) * 1.3 - (i > 3 ? (i - 3) * 2 : 0);
        poly([[fx - 2.2, fy + 4], [fx, fy - 4.2], [fx + 3, fy + 4]], FIN);
      }
    }, 2);
    // Scaled heavy serpent body + curved ribbed pale belly plates
    part(() => {
      oval(33, 51, 16, 9.8, GREEN, SC);
      oval(36, 55, 12.5, 5.2, BELLY);
      oval(31, 59, 13, 4.2, GREEN, SC);
      for (let i = 0; i < 4; i++) {
        const by = 52.0 + i * 2.0;
        const bc = curve([26.5 + i * 0.6, by - 0.6], [35.5, by + 1.1], [44.5 - i * 0.8, by - 0.5], 6);
        for (let k = 0; k < bc.length - 1; k++) line(bc[k][0], bc[k][1], bc[k + 1][0], bc[k + 1][1], 2, 1);
      }
    }, 2);
    // Top center head & neck
    const hx1 = 42 + s1 * 2.5, hy1 = 17 + Math.cos(a) * 1.6;
    part(() => {
      tube(curve([30, 43], [34, 26], [hx1, hy1], 11), radLerp(4.8, 3.0, 11), GREEN, SC);
      poly([[32, 32], [27, 30], [31, 36]], FIN);
      poly([[35, 24], [30, 22], [34, 28]], FIN);
    }, 2);
    drawDragonHead(hx1, hy1, t >= 2 && t <= 14, GREEN);
    // Low front head & neck
    const hx2 = 51 + s2 * 2.5, hy2 = 41 + Math.cos(a + 2.1) * 1.6;
    part(() => {
      tube(curve([35, 48], [44, 46], [hx2, hy2], 10), radLerp(4.6, 3.0, 10), GREEN, SC);
    }, 2);
    drawDragonHead(hx2, hy2, t >= 17 && t <= 28, GREEN);
    flush();
    return canvas;
  };
})();
return hydra_mono;
},
function(){
const medusa_mono = (() => {
  // メデューサ　12fps・48コマ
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

  ox = 9; oy = 2; sc = 2.06;
  function drawMiniSnake(sx, sy, ex, ey, ph, dir) {
    part(() => {
      const dx = Math.sin(ph) * 2.2, dy = Math.cos(ph) * 1.9;
      const tx = ex + dx, ty = Math.max(5.5, ey + dy + 4);
      tube(curve([sx, sy], [(sx + tx) * 0.5, (sy + ty) * 0.5 - 2], [tx, ty], 8), radLerp(2.3, 1.5, 8), [11.2, 3.2], txScale(2.8));
      oval(tx, ty, 2.7, 2.1, [11.2, 3.2]);
      solidOval(tx + dir * 1.6, ty - 0.8, 0.7, 0.7, 1);
      if (Math.sin(ph) > 0.35) line(tx + dir * 2.8, ty, tx + dir * 4.8, ty + 0.5, 2, 1);
    }, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const hy = sw * 1.0 + 4;
    const blink = t >= 34 && t <= 36;
    const SC = txScale(3.4);
    const GREEN = [11.2, 3.2];
    const BELLY = [6.2, 0.3];
    const SKIN = [5.5, 0.2];
    const SASH = [12.8, 5.2];

    const backSnakes = [
      [33, 15 + hy, 19, 10, a * 2 + 0.3, -1],
      [36, 12 + hy, 25, 4, a * 2 + 1.8, -1],
      [42, 12 + hy, 47, 5, a * 2 + 3.1, 1],
    ];
    for (const s of backSnakes) drawMiniSnake(s[0], s[1], s[2], s[3], s[4], s[5]);
    // Coiled scaled serpent tail
    part(() => {
      const sway = sw * 1.8;
      tube(curve([20 + sway, 58], [11.5 + sway, 56], [13.5 + sway, 48], 8), radLerp(4.0, 1.4, 8), GREEN, SC);
      oval(34, 60, 16, 6.4, GREEN, SC);
      oval(32, 54, 13.5, 6.8, GREEN, SC);
      tube([[35, 50], [38, 41], [39, 34 + hy]], [7.0, 5.8, 4.8], GREEN, SC);
      oval(37, 53, 7.5, 4.5, BELLY);
      oval(39, 44, 4.0, 4.2, BELLY);
      for (let i = 0; i < 3; i++) {
        const by = 50.8 + i * 1.9;
        const bc = curve([31, by - 0.4], [37, by + 1.0], [43, by - 0.4], 5);
        for (let k = 0; k < bc.length - 1; k++) line(bc[k][0], bc[k][1], bc[k + 1][0], bc[k + 1][1], 2, 1);
      }
      for (let i = 0; i < 3; i++) line(36, 42 + i * 2.0, 42, 42.6 + i * 2.0, 2, 1);
      // Draped waist sash
      poly([[32, 34 + hy], [45, 34 + hy], [46, 39 + hy], [32, 38 + hy]], SASH, txCross(2.2, 4));
    }, 2);
    // Far slender arm
    part(() => {
      tube([[43, 27 + hy], [50, 29 + hy], [54, 24 + hy]], [2.5, 2.1, 1.8], SKIN);
      disc(55, 23 + hy, 2.0, SKIN);
    }, 2);
    // Pale human torso & dark breast drape
    part(() => {
      poly([[34, 24 + hy], [44, 24 + hy], [43, 35 + hy], [35, 35 + hy]], SKIN);
      poly([[34, 26 + hy], [44, 26 + hy], [43, 31 + hy], [34, 31 + hy]], SASH, txHatch(2.4, 4));
      line(34.5, 26.8 + hy, 43.5, 26.8 + hy, 1, 1);
    }, 2);
    // Pale gorgon face + sharper chin + serpent hair base
    part(() => {
      oval(39, 17 + hy, 6.2, 6.4, SKIN);
      poly([[43.5, 16 + hy], [45.6, 18.4 + hy], [43.5, 19.2 + hy]], SKIN);
      line(41.2, 21 + hy, 43.8, 21 + hy, 2, 2);
      oval(38, 12.8 + hy, 6.6, 3.6, GREEN, SC);
    }, 2);
    eye(42, 17 + hy, 2.0, 1.2, blink, 1, 'slit');
    const frontSnakes = [
      [33, 15 + hy, 21, 18, a * 2 + 0.8, -1],
      [37, 11 + hy, 32, 4, a * 2 + 2.4, 1],
      [44, 13 + hy, 54, 11, a * 2 + 4.0, 1],
      [32, 19 + hy, 23, 25, a * 2 + 5.1, -1],
    ];
    for (const s of frontSnakes) drawMiniSnake(s[0], s[1], s[2], s[3], s[4], s[5]);
    // Near slender arm
    partGap(() => {
      tube([[34, 27 + hy], [29, 33 + hy], [33, 39 + hy]], [2.7, 2.2, 2.0], SKIN);
      disc(34, 40 + hy, 2.1, SKIN);
    }, 2);
    flush();
    return canvas;
  };
})();
return medusa_mono;
},
function(){
const vampire_mono = (() => {
  // ヴァンパイア　12fps・48コマ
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

  ox = 12; oy = 4; sc = 2.08;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const hy = Math.sin(a - 0.3) * 0.8;
    const billow = sw * 4.2;
    const blink = t >= 30 && t <= 32;
    const grin = t >= 10 && t <= 22;
    const COAT = [13.8, 6.5];
    const LINING = [9.2, 2.2];
    const SKIN = [4.5, 0.0];

    // Billowing outer dark cloak + lighter hatched crimson inner lining!
    part(() => {
      poly([
        [33, 24 + hy], [18 - billow * 0.4, 36], [11 - billow * 0.85, 57],
        [18 - billow * 0.5, 62], [26, 57], [34, 62], [44, 58], [49, 37]
      ], COAT, txHatch(2.2, 5));
      poly([
        [33, 29 + hy], [21 - billow * 0.3, 41], [15.5 - billow * 0.65, 57],
        [27, 58], [36, 56], [43, 43]
      ], LINING, txCross(1.8, 6));
      line(21 - billow * 0.3, 41, 16 - billow * 0.6, 56, 1, 1);
    }, 2, true);
    // High dramatic vampire collar with crisp white fold edge
    part(() => {
      poly([[29, 25 + hy], [21.5, 11 + hy], [35, 13 + hy], [40, 25 + hy]], COAT);
      poly([[31, 24 + hy], [25.5, 14.5 + hy], [34, 16 + hy], [39, 24 + hy]], LINING);
      line(22.5, 12 + hy, 29.5, 24 + hy, 1, 1);
      line(22.5, 11.5 + hy, 34, 13.5 + hy, 1, 1);
    }, 2, true);
    // Legs & shiny pointed boots
    part(() => {
      tube([[33, 47], [31, 56], [31, 63]], [4.0, 3.4, 2.9], COAT);
      poly([[29, 62], [37, 62], [38, 65], [29, 65]], [14.5, 8.0]);
      tube([[41, 47], [43, 56], [44, 63]], [4.0, 3.4, 2.9], COAT);
      poly([[42, 62], [50, 62], [51, 65], [42, 65]], [14.5, 8.0]);
    }, 2, true);
    // Formal tailcoat, crimson waistcoat, bright cravat & gold buttons
    part(() => {
      poly([[29, 26 + hy], [46, 26 + hy], [46, 48], [28, 48]], COAT, txMetal(1.8));
      poly([[35, 28 + hy], [45, 28 + hy], [44, 44], [35, 44]], LINING);
      poly([[38, 26 + hy], [44, 26 + hy], [43, 33 + hy], [39, 33 + hy]], [2.5, 0.0]);
      px(40.5, 29 + hy, 1, 3);
      px(40.5, 29 + hy, 2, 1);
      px(40.2, 36 + hy, 1, 2);
      px(40.2, 40 + hy, 1, 2);
    }, 2, true);
    // Aristocratic pale face, sculpted chin, swept hair, pointed ear & fangs
    part(() => {
      poly([
        [33, 13 + hy], [44.5, 12.5 + hy], [46.5, 18.5 + hy], [44.5, 23.5 + hy],
        [40, 25.6 + hy], [33.5, 23 + hy], [31.5, 18 + hy]
      ], SKIN);
      poly([
        [30, 19 + hy], [29, 12 + hy], [35, 7 + hy], [44, 8 + hy],
        [48, 13 + hy], [43, 12 + hy], [39, 15 + hy], [35, 13 + hy], [33, 21 + hy]
      ], [14.8, 7.8], txFurDark(2.4));
      poly([[31, 18 + hy], [26, 15.8 + hy], [30.5, 20.5 + hy]], SKIN);
      // Nose shadow ridge
      line(41.5, 18.2 + hy, 42.6, 20.2 + hy, 2, 1);
      if (grin) {
        line(39.5, 22.3 + hy, 44.8, 22.1 + hy, 2, 2);
        solidPoly([[40.8, 22.2 + hy], [41.5, 24.4 + hy], [42.3, 22.2 + hy]], 1);
        solidPoly([[43.5, 22.1 + hy], [44.2, 24.4 + hy], [44.9, 22.1 + hy]], 1);
      } else {
        line(40.2, 22.3 + hy, 44.5, 22.2 + hy, 2, 2);
        solidPoly([[42.9, 22.2 + hy], [43.5, 24.0 + hy], [44.1, 22.2 + hy]], 1);
      }
    }, 2);
    eye(42.5, 17.6 + hy, 2.0, 1.15, blink, 1, 'glow');
    eye(35.8, 17.8 + hy, 1.7, 1.1, blink, -1, 'glow');
    // Near arm folded gracefully across chest
    partGap(() => {
      tube([[31, 29 + hy], [27, 36 + hy], [36, 40 + hy]], [3.6, 2.9, 2.4], COAT);
      oval(39, 40 + hy, 2.8, 2.3, SKIN);
      line(41.2, 39.2 + hy, 42.6, 39.2 + hy, 1, 1);
      line(41.2, 41 + hy, 42.6, 41 + hy, 1, 1);
    }, 2, true);
    flush();
    return canvas;
  };
})();
return vampire_mono;
},
function(){
const lich_mono = (() => {
  // リッチ　12fps・48コマ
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

  ox = 5; oy = 7; sc = 2.14;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.sin(a) * 2.5;
    const sway = Math.sin(a - 0.8) * 3.5;
    const ROBE = [12.8, 4.8];
    const STOLE = [6.8, 0.2];
    const BONE = [4.5, 0.0];

    // Tattered flowing dark robe with gold center stole & rope belt
    part(() => {
      poly([
        [30, 27 + bob], [44, 27 + bob], [48, 42 + bob],
        [49 + sway * 0.4, 56 + bob], [44 + sway * 0.6, 52 + bob],
        [40 + sway * 0.8, 60 + bob], [35 + sway * 0.5, 53 + bob],
        [29 + sway * 0.9, 59 + bob], [25 + sway * 0.6, 52 + bob],
        [20 + sway, 57 + bob], [24, 41 + bob]
      ], ROBE, txCross(2.2, 5));
      poly([[36, 27 + bob], [43, 27 + bob], [42, 46 + bob], [37, 46 + bob]], STOLE);
      line(39.5, 29 + bob, 39.5, 44.5 + bob, 1, 2);
      // Shoulder mantle
      poly([[23, 27 + bob], [47, 27 + bob], [48, 34 + bob], [22, 34 + bob]], ROBE, txHatch(2.0, 4));
      line(24, 33 + bob, 47, 33 + bob, 1, 2);
    }, 2, true);
    // Far outstretched skeletal arm
    part(() => {
      tube([[44, 33 + bob], [51, 36 + bob]], [2.8, 2.2], ROBE);
      oval(53, 36 + bob, 3.0, 2.6, BONE);
      line(55, 34.5 + bob, 57.5, 33.8 + bob, 1, 2);
      line(55.5, 36 + bob, 58, 36 + bob, 1, 2);
      line(55, 37.5 + bob, 57.5, 38.2 + bob, 1, 2);
    }, 2);
    // Jagged ornate king crown with jewels
    part(() => {
      poly([
        [30, 16 + bob], [29, 9 + bob], [34, 12 + bob], [37, 7 + bob],
        [41, 12 + bob], [45, 9 + bob], [45, 16 + bob]
      ], STOLE, txMetal(2.0));
      solidOval(37, 13 + bob, 1.1, 1.1, 2);
      px(37, 12.8 + bob, 1, 1);
      solidOval(33, 13.3 + bob, 0.9, 0.9, 2);
      solidOval(42, 13.3 + bob, 0.9, 0.9, 2);
    }, 2);
    // Stark white skull + deep pitch-black eye sockets + grinning teeth
    part(() => {
      oval(38, 20 + bob, 8.4, 7.4, BONE);
      poly([[34, 24 + bob], [45, 24 + bob], [44, 29 + bob], [35, 29 + bob]], BONE);
      solidOval(42.2, 20 + bob, 3.2, 2.9, 2);
      solidOval(34.8, 20 + bob, 2.6, 2.7, 2);
      solidPoly([[38.6, 24.6 + bob], [39.6, 22.1 + bob], [40.6, 24.6 + bob]], 2);
      for (let i = 0; i < 4; i++) line(36.2 + i * 2.0, 26.2 + bob, 36.2 + i * 2.0, 28.5 + bob, 2, 1);
      line(35, 27.3 + bob, 43.5, 27.3 + bob, 2, 1);
    }, 2);
    // Roaring spectral white flames burning inside dark skull sockets!
    flame(42.2, 21.8 + bob, 1.9, 5.2 + Math.sin(a * 3) * 1.4, a * 3, true);
    flame(34.8, 21.8 + bob, 1.6, 4.4 + Math.cos(a * 3) * 1.2, a * 3 + 1.4, true);
    // Near sleeve & clawed skeletal hand
    partGap(() => {
      poly([[29, 29 + bob], [22, 37 + bob], [29, 42 + bob], [34, 35 + bob]], ROBE, txHatch(2.0, 4));
      oval(28, 42 + bob, 3.0, 2.5, BONE);
      line(29, 44 + bob, 29.2, 46.2 + bob, 1, 2);
      line(31, 43.2 + bob, 32.2, 45.2 + bob, 1, 2);
    }, 2, true);
    flush();
    return canvas;
  };
})();
return lich_mono;
},
function(){
const deathknight_mono = (() => {
  // デスナイト　12fps・48コマ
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

  ox = 7; oy = 6; sc = 2.08;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const br = Math.sin(a);
    const sy = br * 1.3;
    const cw = Math.sin(a - 0.8) * 4.5;
    const ARMOR = [13.5, 5.2];
    const ARMOR_FAR = [14.5, 7.6];
    const CAPE = [10.0, 2.4];

    // Billowing tattered cape behind dark knight (tapered shoulder join!)
    part(() => {
      poly([
        [33, 25 + sy], [22, 30], [11 - cw * 0.65, 50], [15 - cw * 0.45, 55],
        [13 - cw * 0.8, 62], [22 - cw * 0.45, 57], [28, 61], [36, 54], [42, 38]
      ], CAPE, txHatch(2.4, 5));
      line(27, 30, 18.5 - cw * 0.45, 51, 2, 2);
      line(31, 32, 24 - cw * 0.25, 55, 2, 1);
    }, 2);
    // Far leg + sabaton
    part(() => {
      box(40, 47, 7, 13, ARMOR_FAR, false, txMetal(2.2));
      poly([[39, 59], [50, 59], [52, 64], [39, 64]], ARMOR_FAR);
      poly([[45, 50], [49, 49], [46, 54]], [7.5, 0.8]);
    }, 2, true);
    // Near leg + kneecap spike + sabaton
    part(() => {
      box(26, 47, 8, 13, ARMOR, false, txMetal(2.2));
      poly([[25, 59], [36, 59], [38, 64], [24, 64]], ARMOR);
      poly([[33, 50], [38, 49], [34, 55]], [7.0, 0.4]);
    }, 2, true);
    // Far arm + spiked pauldron
    part(() => {
      oval(49, 29 + sy, 5.5, 4.5, ARMOR_FAR);
      poly([[52, 26 + sy], [58, 22 + sy], [54, 30 + sy]], [9.5, 1.8]);
      tube([[49, 34 + sy], [54, 42 + sy], [53, 49 + sy]], [4.0, 3.5, 3.2], ARMOR_FAR, txMetal(1.8));
      disc(53, 51 + sy, 3.6, ARMOR_FAR);
    }, 2, true);
    // Dark spiked breastplate, V-emblem & tassets
    part(() => {
      poly([[25, 25 + sy], [49, 25 + sy], [44, 45 + sy], [30, 45 + sy]], ARMOR, txMetal(2.5));
      poly([[32, 28 + sy], [44, 28 + sy], [39, 39 + sy]], [14.8, 8.8]);
      poly([[34, 30 + sy], [42, 30 + sy], [39, 37 + sy]], [7.5, 0.5]);
      // Crisp diagonal metal glint across dark breastplate
      line(27.5, 27 + sy, 33.5, 41 + sy, 1, 2);
      poly([[25, 44], [33, 44], [31, 52], [24, 50]], ARMOR, txMetal(1.8));
      poly([[34, 44], [40, 44], [39, 53], [34, 51]], ARMOR, txMetal(1.8));
      poly([[41, 44], [48, 44], [47, 51], [41, 51]], ARMOR, txMetal(1.8));
      box(26, 43, 21, 3, [6.5, 0.2], false, txMetal(2.0));
    }, 2, true);
    // Horned greathelm + plume crest + glowing eyes in dark T-visor!
    partGap(() => {
      poly([[31, 14 + sy], [22, 5.5 + sy], [26, 17 + sy]], [7.0, 0.4]);
      poly([[43, 14 + sy], [53, 6 + sy], [47, 17 + sy]], [7.0, 0.4]);
      poly([[29, 24 + sy], [29, 13 + sy], [36, 9 + sy], [45, 11 + sy], [48, 17 + sy], [45, 26 + sy], [35, 26 + sy]], ARMOR, txMetal(2.4));
      poly([[32, 10 + sy], [26, 6 + sy], [37, 8 + sy]], CAPE);
      line(31.5, 13.5 + sy, 38, 10.8 + sy, 1, 2);
      solidBox(35.8, 17 + sy, 11.2, 3.2, 2);
      solidBox(41.2, 18 + sy, 2.0, 7.0, 2);
      // Distinct glowing angled eye slits inside dark T-visor
      line(37.4, 18.2 + sy, 40.0, 18.9 + sy, 1, 2);
      line(43.2, 18.9 + sy, 45.8, 18.2 + sy, 1, 2);
    }, 2, true);
    // Near massive spiked shoulder pauldron + gauntlet
    partGap(() => {
      poly([[18, 28 + sy], [22, 22 + sy], [33, 24 + sy], [32, 34 + sy], [19, 34 + sy]], ARMOR, txMetal(2.4));
      poly([[19, 26 + sy], [12.5, 19 + sy], [22, 22 + sy]], [7.2, 0.4]);
      poly([[26, 23 + sy], [26, 16 + sy], [30, 23 + sy]], [7.2, 0.4]);
      tube([[23, 34 + sy], [20, 44 + sy], [25, 50 + sy]], [4.4, 3.8, 3.6], ARMOR, txMetal(1.8));
      disc(25, 52 + sy, 4.1, ARMOR);
      line(22, 51 + sy, 28, 51 + sy, 1, 1);
    }, 2, true);
    flush();
    return canvas;
  };
})();
return deathknight_mono;
}
]);
