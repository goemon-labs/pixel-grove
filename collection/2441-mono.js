window.pixelBatch("2441-mono",[
function(){
const orcwarrior_mono = (() => {
  // オーク戦士　12fps・48コマ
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

    const br = Math.sin(a);
    const sy = br * 1.9;
    const axeSw = Math.sin(a - 0.3) * 3.4;
    const blink = t >= 34 && t <= 36;
    const SKIN = [11.0, 3.0];
    const SKIN_FAR = [13.0, 5.4];
    const IRON = [12.4, 3.6];
    const LEATHER = [13.2, 5.6];
    const TUSK = [5.2, 0.0];
    const FUR = txFur(2.4);

    // Legs & heavy leather boots
    part(() => {
      tube([[40, 47], [43, 55], [44, 61]], [5.6, 4.6, 4.2], SKIN_FAR, FUR);
      box(40, 58, 9, 6, LEATHER, false, txCross(2.0, 5));
      tube([[27, 47], [25, 55], [24, 61]], [6.0, 5.0, 4.4], SKIN, FUR);
      box(20, 58, 10, 6, LEATHER, false, txCross(2.0, 5));
    }, 2);
    // Massive bulky orc torso + leather skirt & iron belt
    part(() => {
      oval(33, 35 + sy, 13.5, 12.2, SKIN, FUR);
      oval(35, 33 + sy, 7.2, 5.0, [8.8, 1.8]);
      line(31, 36.5 + sy, 39, 36.5 + sy, 2, 1);
      poly([[21, 45], [46, 45], [47, 53], [20, 53]], LEATHER, txCross(2.2, 4));
      box(22, 44, 23, 3.2, IRON, false, txMetal(2.0));
      box(35, 43, 5, 5, [7.2, 0.2], false, txMetal(2.0));
      solidBox(36.7, 44.5, 1.6, 2.0, 2);
    }, 2);
    // Orc head + pointy ear + iron brow band + twin large lower tusks
    part(() => {
      poly([[29, 20 + sy], [22, 16 + sy], [27, 23 + sy]], SKIN);
      oval(35, 21 + sy, 9.2, 8.2, SKIN, FUR);
      poly([[33, 24 + sy], [46, 24 + sy], [45, 29 + sy], [34, 29 + sy]], SKIN);
      line(35, 25 + sy, 45, 25 + sy, 2, 2);
      poly([[39, 25 + sy], [40, 19.5 + sy], [42, 25 + sy]], TUSK);
      poly([[44, 25 + sy], [45, 20.5 + sy], [46.4, 25 + sy]], TUSK);
      line(27.5, 16 + sy, 43, 16 + sy, 2, 3);
      line(28, 15.6 + sy, 42.5, 15.6 + sy, 1, 1);
    }, 2);
    eye(40, 19 + sy, 2.2, 1.35, blink, 1, 'slit');
    // Large iron BATTLEAXE held diagonally in BOTH hands!
    partGap(() => {
      tube([[29, 46 + sy], [54, 19 + axeSw]], [1.8, 1.8], [11.8, 3.4], txWood(2.4));
      poly([
        [49, 23 + axeSw], [58, 12 + axeSw], [65, 19 + axeSw],
        [63, 29 + axeSw], [55, 34 + axeSw], [51, 27 + axeSw]
      ], IRON, txMetal(2.4));
      // Gleaming sharpened white blade edge
      line(62.5, 17.5 + axeSw, 61.8, 28 + axeSw, 1, 2);
      line(55.5, 32 + axeSw, 61.8, 28 + axeSw, 1, 2);
    }, 2);
    // Far hand gripping upper shaft
    part(() => {
      tube([[43, 30 + sy], [46, 33 + sy + axeSw * 0.3]], [4.2, 3.6], SKIN_FAR);
      disc(46, 33 + sy + axeSw * 0.3, 4.0, SKIN_FAR);
    }, 2);
    // Single heavy spiked iron shoulder pauldron + near arm gripping lower shaft
    partGap(() => {
      oval(23, 29 + sy, 7.6, 5.8, IRON, txMetal(2.4));
      poly([[22, 24 + sy], [22, 17.5 + sy], [27, 24 + sy]], [6.8, 0.2]);
      solidOval(19, 29 + sy, 1.1, 1.1, 1);
      solidOval(26, 29 + sy, 1.1, 1.1, 1);
      tube([[23, 34 + sy], [25, 42 + sy], [34, 41 + sy]], [4.6, 4.0, 3.8], SKIN, FUR);
      disc(35, 41 + sy, 4.2, SKIN);
    }, 2, true);
    flush();
    return canvas;
  };
})();
return orcwarrior_mono;
},
function(){
const darkmage_mono = (() => {
  // 闇魔導士　12fps・48コマ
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
    const hem = sw * 3.4;
    const bob = Math.sin(a) * 1.1;
    const orbY = 35 + Math.cos(a * 2) * 3.0;
    const pulseR = 6.2 + Math.sin(a * 3) * 1.2;
    const ROBE = [13.6, 5.4];
    const TRIM = [5.8, 0.0];

    // Deep dark sweeping hooded robe with bright trim & center stole
    part(() => {
      poly([
        [27, 25 + bob], [42, 25 + bob], [45, 46],
        [47 + hem * 0.3, 62], [35 + hem * 0.5, 64],
        [20 + hem, 62], [17 + hem * 0.7, 54], [23, 39]
      ], ROBE, txCross(2.0, 6));
      line(21 + hem, 59.8, 45 + hem * 0.3, 59.8, 1, 2);
      poly([[35, 25 + bob], [41, 25 + bob], [40, 58], [34, 58]], TRIM, txHatch(1.8, 5));
      line(37.5, 27 + bob, 37.5, 56, 2, 1);
      // Hood cowl & deep pitch-black interior
      poly([
        [17, 17 + bob], [25, 9 + bob], [40, 10 + bob],
        [46, 20 + bob], [44, 30 + bob], [26, 30 + bob], [21, 22 + bob]
      ], ROBE, txHatch(2.2, 5));
      line(41, 13 + bob, 44, 27 + bob, 1, 2);
      solidOval(39, 21 + bob, 5.6, 6.2, 2);
    }, 2, true);
    // Twin piercing white eyes deep inside dark hood void
    part(() => {
      solidOval(38.0, 20.2 + bob, 1.5, 1.0, 1);
      solidOval(42.4, 20.2 + bob, 1.5, 1.0, 1);
      px(38.0, 20.2 + bob, 1, 2);
      px(42.4, 20.2 + bob, 1, 2);
    }, 0);
    // Robe sleeves reaching out framing the floating magic orb
    partGap(() => {
      poly([[35, 31 + bob], [49, 36 + bob], [46, 44 + bob], [32, 39 + bob]], ROBE, txHatch(2.0, 5));
      line(46, 36 + bob, 44, 42 + bob, 1, 2);
    }, 2, true);
    // Floating pulsing dark-core magic orb + orbiting white energy sparks!
    part(() => {
      disc(56, orbY, pulseR, [10.5, 2.0], txStipple(1.8));
      solidOval(56, orbY, 3.6, 3.6, 2);
      solidOval(54.2, orbY - 1.8, 1.2, 1.2, 1);
    }, 1);
    for (let k = 0; k < 4; k++) {
      const ang = a * 2 + k * Math.PI / 2;
      const ex = 56 + Math.cos(ang) * (pulseR + 2.4);
      const ey = orbY + Math.sin(ang) * (pulseR + 1.8);
      if (k % 2 === 0) sparkle(ex, ey, 1.8);
      else part(() => { px(ex, ey, 1, 2); }, 1);
    }
    flush();
    return canvas;
  };
})();
return darkmage_mono;
},
function(){
const hellhound_mono = (() => {
  // ヘルハウンド　12fps・48コマ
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

  ox = 8; oy = 6; sc = 2.04;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const br = Math.sin(a);
    const sy = br * 1.4;
    const FD = txFurDark(3.4);
    const HOUND = [13.8, 6.2];
    const HOUND_FAR = [14.6, 8.8];

    // Roaring inked flames erupting along spine & blazing tail whip!
    part(() => {
      flame(21, 37, 4.5, 14 + Math.sin(a * 3) * 3, a * 3, false);
      flame(28, 36, 5.2, 17 + Math.cos(a * 3) * 3.5, a * 3 + 1.1, false);
      flame(36, 36, 5.0, 16 + Math.sin(a * 3 + 2) * 3, a * 3 + 2.2, false);
      flame(11, 39, 5.5, 19 + Math.sin(a * 4) * 3.5, a * 4, false);
      flame(14, 38, 3.2, 11 + Math.cos(a * 4) * 2.5, a * 4 + 1.8, false);
    }, 1);
    // Low jet-black tail
    part(() => {
      tube(curve([20, 44], [12, 43], [11, 35], 6), radLerp(3.0, 1.5, 6), HOUND, FD);
    }, 2, true);
    // Far crouching legs
    part(() => {
      tube([[28, 50], [25, 57], [28, 62]], [4.2, 2.9, 2.5], HOUND_FAR, FD);
      oval(30, 63, 4.0, 2.3, HOUND_FAR);
      tube([[46, 48], [50, 55], [53, 61]], [3.8, 2.7, 2.4], HOUND_FAR, FD);
      oval(55, 62, 4.0, 2.3, HOUND_FAR);
    }, 2, true);
    // Low muscular dark hound torso
    part(() => {
      oval(33, 45 + sy * 0.5, 15, 8.8, HOUND, FD);
      oval(43, 43 + sy, 7.8, 7.6, HOUND, FD);
      line(27, 44, 31, 49, 1, 1);
      line(32, 44, 36, 49, 1, 1);
    }, 2, true);
    // Near crouching hind & front legs
    partGap(() => {
      oval(23, 48, 6.4, 6.6, HOUND, FD);
      tube([[20, 53], [17, 59], [20, 63]], [4.4, 3.0, 2.6], HOUND, FD);
      oval(23, 63, 4.4, 2.5, HOUND);
      tube([[42, 48], [45, 56], [47, 63]], [4.4, 3.0, 2.6], HOUND, FD);
      oval(50, 63, 4.4, 2.5, HOUND);
    }, 2, true);
    // Fierce dark hound head + ears + snarling fangs
    partGap(() => {
      poly([[44, 32 + sy], [42, 23 + sy], [49, 29 + sy]], HOUND, FD);
      poly([[49, 31 + sy], [52, 23 + sy], [55, 31 + sy]], HOUND_FAR);
      oval(50, 35 + sy, 7.4, 6.0, HOUND, FD);
      poly([[53, 33 + sy], [65, 35 + sy], [63, 39 + sy], [52, 39 + sy]], HOUND, FD);
      poly([[53, 40 + sy], [62, 40 + sy], [61, 42 + sy], [52, 42 + sy]], HOUND_FAR);
      solidOval(64, 35.4 + sy, 1.1, 1.0, 2);
      solidPoly([[58.4, 38.8 + sy], [59.2, 40.8 + sy], [60.0, 38.8 + sy]], 1);
      solidPoly([[61.4, 38.8 + sy], [62.2, 40.8 + sy], [63.0, 38.8 + sy]], 1);
    }, 2, true);
    eye(54, 33 + sy, 2.2, 1.3, false, 1, 'glow');
    flush();
    return canvas;
  };
})();
return hellhound_mono;
},
function(){
const bonedragon_mono = (() => {
  // ボーンドラゴン　12fps・48コマ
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

  ox = 10; oy = 6; sc = 2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const flap = Math.sin(a);
    const wy = flap * 4.8;
    const hy = Math.sin(a - 0.4) * 1.4;
    const tw = Math.sin(a * 1.5) * 2.8;
    const BONE = [5.2, 0.0];
    const BONE_FAR = [9.4, 2.4];

    // Far bony wing struts (NO membrane!)
    part(() => {
      tube([[35, 34], [30, 15 + wy], [22, 10 + wy]], [2.2, 1.8, 1.3], BONE_FAR);
      line(30, 15 + wy, 35, 19 + wy, 2, 2);
      line(30, 15 + wy, 38, 25 + wy * 0.5, 2, 2);
    }, 1);
    // Long segmented curling bony tail with dorsal spines
    part(() => {
      const pts = curve([26, 48], [9.5, 51], [10.5 + tw, 31], 11);
      for (let i = 0; i < pts.length; i++) {
        const [tx, ty] = pts[i];
        disc(tx, ty, 3.0 - i * 0.14, BONE);
        if (i % 2 === 0 && i < 8) line(tx, ty - 2, tx - 1.2, ty - 5.2, 2, 2);
      }
    }, 2);
    // Far skeleton hind leg
    part(() => {
      tube([[34, 49], [31, 57], [34, 62]], [2.2, 1.8, 1.6], BONE_FAR);
      poly([[32, 62], [40, 63], [36, 65], [31, 64]], BONE_FAR);
    }, 2);
    // Exposed spine & curved RIBCAGE showing crisp open air gaps!
    part(() => {
      tube(curve([26, 48], [36, 44], [46, 30 + hy], 10), radLerp(2.8, 2.2, 10), BONE);
      for (let i = 0; i < 4; i++) {
        const rx = 29 + i * 4.2, ry = 44 - i * 1.4;
        tube(curve([rx, ry - 4], [rx + 4, ry + 1], [rx + 1, ry + 8], 5), radLerp(1.6, 1.1, 5), BONE);
      }
      oval(27, 49, 4.2, 3.5, BONE);
      tube([[26, 52], [22, 59], [26, 63]], [2.5, 1.9, 1.7], BONE);
      poly([[23, 63], [32, 64], [27, 65], [22, 65]], BONE);
      tube([[42, 46], [46, 55], [48, 63]], [2.4, 1.9, 1.7], BONE);
      poly([[46, 63], [55, 64], [50, 65], [45, 65]], BONE);
    }, 2);
    // Horned dragon skull + deep black socket + spectral soul=true eye flame!
    partGap(() => {
      tube(curve([46, 20 + hy], [38, 12 + hy], [32, 15 + hy], 6), radLerp(2.0, 0.8, 6), BONE);
      oval(49, 23 + hy, 6.8, 5.2, BONE);
      poly([[52, 20 + hy], [65, 22 + hy], [63, 26 + hy], [52, 26 + hy]], BONE);
      poly([[51, 27 + hy], [61, 29 + hy], [60, 31 + hy], [50, 30 + hy]], BONE);
      solidPoly([[54.4, 25.8 + hy], [55.2, 27.8 + hy], [56.0, 25.8 + hy]], 1);
      solidPoly([[58.0, 25.8 + hy], [58.8, 27.8 + hy], [59.6, 25.8 + hy]], 1);
      solidPoly([[61.0, 25.8 + hy], [61.8, 27.8 + hy], [62.6, 25.8 + hy]], 1);
      solidOval(52, 22 + hy, 2.7, 2.6, 2);
    }, 2);
    flame(52, 23.4 + hy, 1.7, 5.2 + Math.sin(a * 3) * 1.4, a * 3, true);
    // Dramatic foreground bony wing finger struts (NO membrane!)
    partGap(() => {
      tube([[33, 37], [21, 18 + wy], [11, 14 + wy]], [2.5, 2.0, 1.5], BONE);
      tube([[21, 18 + wy], [9.5, 23 + wy * 0.85]], [1.5, 1.0], BONE);
      tube([[21, 18 + wy], [12.5, 30 + wy * 0.6]], [1.5, 1.0], BONE);
      tube([[21, 18 + wy], [20, 35 + wy * 0.35]], [1.5, 1.0], BONE);
    }, 2);
    flush();
    return canvas;
  };
})();
return bonedragon_mono;
},
function(){
const irongolem_mono = (() => {
  // 鉄のゴーレム　12fps・48コマ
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

  ox = 3; oy = 2; sc = 2.2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const sw = Math.sin(a);
    const sy = sw * 1.0;
    const armSw = Math.sin(a - 0.4) * 2.4;
    const pulse = Math.sin(a * 2) * 0.5 + 0.5;
    const IRON = [12.0, 3.6];
    const IRON_FAR = [13.6, 5.8];
    const BAND = [14.4, 7.6];

    // Far colossal riveted arm
    part(() => {
      box(48, 25 + sy - armSw * 0.3, 10, 16, IRON_FAR, false, txMetal(2.4));
      box(50, 41 + sy - armSw, 11, 14, IRON_FAR, false, txMetal(2.4));
      solidOval(52, 43 + sy - armSw, 1.1, 1.1, 1);
      solidOval(58, 43 + sy - armSw, 1.1, 1.1, 1);
    }, 2, true);
    // Massive pillar iron legs
    part(() => {
      box(39, 47, 10, 16, IRON_FAR, false, txMetal(2.4));
      box(38, 60, 13, 5, BAND);
      box(23, 47, 11, 16, IRON, false, txMetal(2.4));
      box(22, 60, 14, 5, BAND);
      solidOval(25, 50, 1.1, 1.1, 1);
      solidOval(31, 50, 1.1, 1.1, 1);
    }, 2, true);
    // Angular riveted iron chest hulk
    part(() => {
      poly([[20, 23 + sy], [52, 23 + sy], [49, 46 + sy], [23, 46 + sy]], IRON, txMetal(2.6));
      line(23, 25 + sy, 49, 25 + sy, 1, 2);
      solidOval(23, 27 + sy, 1.1, 1.1, 1);
      solidOval(49, 27 + sy, 1.1, 1.1, 1);
      solidOval(25, 43 + sy, 1.1, 1.1, 1);
      solidOval(46, 43 + sy, 1.1, 1.1, 1);
      box(23, 44, 26, 4, BAND, false, txMetal(2.0));
    }, 2, true);
    // Pulsing bright POWER CORE inside dark chest cavity!
    part(() => {
      solidOval(38, 34 + sy, 5.4, 5.4, 2);
      oval(38, 34 + sy, 3.8 + pulse * 0.8, 3.8 + pulse * 0.8, [3.2, 0.0]);
      solidOval(38, 34 + sy, 1.8 + pulse * 0.5, 1.8 + pulse * 0.5, 1);
    }, 0);
    // Boxy riveted iron head with glowing white eye slit!
    partGap(() => {
      box(30, 12 + sy, 14, 11, IRON, false, txMetal(2.4));
      solidBox(34, 16 + sy, 9.2, 3.2, 2);
      line(36, 17.5 + sy, 38.2, 17.5 + sy, 1, 2);
      line(39.8, 17.5 + sy, 42, 17.5 + sy, 1, 2);
      solidOval(32, 14 + sy, 1.0, 1.0, 1);
      solidOval(42, 14 + sy, 1.0, 1.0, 1);
    }, 2, true);
    // Near massive iron pauldron + forearm
    partGap(() => {
      box(14, 23 + sy + armSw * 0.3, 12, 14, IRON, false, txMetal(2.6));
      box(12, 37 + sy + armSw, 13, 16, IRON, false, txMetal(2.6));
      solidOval(16, 26 + sy + armSw * 0.3, 1.1, 1.1, 1);
      solidOval(23, 26 + sy + armSw * 0.3, 1.1, 1.1, 1);
      solidOval(14, 39 + sy + armSw, 1.1, 1.1, 1);
      solidOval(22, 39 + sy + armSw, 1.1, 1.1, 1);
      line(14, 50 + sy + armSw, 22, 50 + sy + armSw, 2, 2);
    }, 2, true);
    flush();
    return canvas;
  };
})();
return irongolem_mono;
},
function(){
const crystalgolem_mono = (() => {
  // 水晶ゴーレム　12fps・48コマ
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

  ox = 8; oy = 6; sc = 2.04;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.sin(a) * 2.0;
    const glintIdx = Math.floor((t / N) * 5);
    const LIT = [3.8, 0.0];
    const MID = [9.6, 1.8];
    const DARK = [13.6, 5.6];

    // Far angular crystal cluster shoulder & arm
    part(() => {
      poly([[47, 25 + bob], [55, 19 + bob], [60, 29 + bob], [56, 37 + bob], [48, 33 + bob]], DARK);
      poly([[50, 35 + bob], [61, 38 + bob], [59, 53 + bob], [50, 50 + bob]], MID);
      line(55, 19 + bob, 54, 34 + bob, 1, 1);
    }, 2);
    // Crystalline angular pillar legs
    part(() => {
      poly([[39, 47], [48, 47], [51, 63], [40, 64]], DARK);
      line(44, 47, 45, 63, 1, 1);
      poly([[25, 47], [35, 47], [33, 64], [21, 63]], MID);
      poly([[25, 47], [30, 47], [28, 63], [21, 63]], LIT);
    }, 2);
    // Multi-faceted geometric crystal torso!
    part(() => {
      poly([[24, 23 + bob], [48, 22 + bob], [52, 36 + bob], [45, 48 + bob], [26, 48 + bob], [21, 35 + bob]], MID);
      poly([[24, 23 + bob], [37, 23 + bob], [35, 34 + bob], [22, 35 + bob]], LIT);
      poly([[38, 23 + bob], [48, 22 + bob], [51, 35 + bob], [40, 36 + bob]], DARK);
      poly([[26, 48 + bob], [35, 38 + bob], [45, 48 + bob]], DARK);
    }, 2);
    // Crisp pure-WHITE DIAMOND CORE inside chest
    part(() => {
      const cx = 37, cy = 35 + bob;
      solidPoly([[cx, cy - 6.5], [cx + 5.5, cy], [cx, cy + 6.5], [cx - 5.5, cy]], 2);
      solidPoly([[cx, cy - 4.4], [cx + 3.6, cy], [cx, cy + 4.4], [cx - 3.6, cy]], 1);
    }, 0);
    // Pointed crystal crown head with glowing eye slit
    part(() => {
      poly([[32, 23 + bob], [31, 14 + bob], [37, 7 + bob], [44, 13 + bob], [43, 23 + bob]], MID);
      poly([[32, 23 + bob], [31, 14 + bob], [37, 7 + bob], [37, 22 + bob]], LIT);
      line(37, 7 + bob, 37, 22 + bob, 2, 1);
      solidBox(37.6, 16 + bob, 5.6, 2.5, 2);
      px(39.4, 17.2 + bob, 1, 2);
      px(41.8, 17.2 + bob, 1, 2);
    }, 2);
    // Huge spiky crystal cluster foreground shoulder & arm!
    partGap(() => {
      poly([[12, 28 + bob], [16, 15 + bob], [24, 20 + bob], [29, 11 + bob], [31, 26 + bob], [25, 35 + bob], [14, 34 + bob]], MID);
      poly([[16, 15 + bob], [24, 20 + bob], [20, 32 + bob], [14, 34 + bob]], LIT);
      poly([[13, 35 + bob], [25, 34 + bob], [27, 52 + bob], [18, 56 + bob], [13, 49 + bob]], MID);
      poly([[13, 35 + bob], [21, 35 + bob], [22, 52 + bob], [18, 56 + bob], [13, 49 + bob]], LIT);
      line(21, 36 + bob, 22, 52 + bob, 2, 1);
    }, 2);
    // Sequential bright sparkle glints sweeping crystal corners
    const glints = [[17, 17 + bob], [37, 9 + bob], [55, 22 + bob], [21, 52 + bob], [47, 46 + bob]];
    const [gx, gy] = glints[glintIdx % glints.length];
    sparkle(gx, gy, 2.4);
    flush();
    return canvas;
  };
})();
return crystalgolem_mono;
},
function(){
const livingarmor_mono = (() => {
  // 動く鎧　12fps・48コマ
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

  ox = 8; oy = 5; sc = 2.08;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const twitch = (t % 12 < 3) ? 1.0 : 0;
    const armSw = Math.sin(a) * 1.8;
    const sy = Math.sin(a) * 1.4;
    const STEEL = [10.4, 1.4];
    const STEEL_FAR = [12.4, 3.8];

    // Far silver arm (unarmed!) with glowing magic joint leak
    part(() => {
      oval(47, 29 + sy, 4.8, 4.2, STEEL_FAR, txMetal(2.2));
      solidBox(44.5, 32.2 + sy, 6.2, 2.0, 2);
      line(45.5, 33.2 + sy, 49.8, 33.2 + sy, 1, 2);
      tube([[48, 34 + sy], [52 - armSw * 0.4, 42 + sy + twitch], [51 - armSw, 49 + sy]], [3.8, 3.2, 2.8], STEEL_FAR, txMetal(2.2));
      disc(51 - armSw, 50 + sy, 3.3, STEEL_FAR);
    }, 2);
    // Silver greaves, sabatons & glowing knee joint leaks
    part(() => {
      box(39, 47, 7, 13, STEEL_FAR, false, txMetal(2.2));
      poly([[38, 59], [49, 59], [50, 64], [38, 64]], STEEL_FAR);
      solidBox(39, 50.2, 7, 2.0, 2);
      line(39.5, 51.2, 45.5, 51.2, 1, 2);
      box(27, 47, 8, 13, STEEL, false, txMetal(2.2));
      poly([[26, 59], [37, 59], [38, 64], [25, 64]], STEEL);
      solidBox(27, 50.2, 8, 2.0, 2);
      line(27.5, 51.2, 34.5, 51.2, 1, 2);
    }, 2);
    // Hollow silver cuirass + leaking neck & waist magic seams
    part(() => {
      poly([[26, 26 + sy], [47, 26 + sy], [43, 45 + sy], [30, 45 + sy]], STEEL, txMetal(2.4));
      solidOval(37, 26 + sy, 5.6, 2.1, 2);
      line(33.5, 26 + sy, 40.5, 26 + sy, 1, 2);
      line(37, 28.5 + sy, 37, 43.5 + sy, 1, 2);
      solidBox(27, 42.8, 19, 2.4, 2);
      line(28, 44, 45, 44, 1, 2);
      poly([[26, 45], [35, 45], [34, 51], [26, 50]], STEEL, txMetal(2.0));
      poly([[37, 45], [46, 45], [45, 51], [37, 50]], STEEL_FAR, txMetal(2.0));
    }, 2);
    // Silver knight helmet with glowing magic visor slit & breath vents
    partGap(() => {
      poly([[32, 11 + sy], [37, 6.8 + sy], [42, 11 + sy]], [6.2, 0.0]);
      poly([[29, 24 + sy], [29, 13 + sy], [36, 10 + sy], [44, 12 + sy], [47, 18 + sy], [44, 26 + sy], [34, 26 + sy]], STEEL, txMetal(2.4));
      solidBox(35, 16.8 + sy, 11.2, 3.2, 2);
      line(36.8, 18.4 + sy, 44.6, 18.4 + sy, 1, 2);
      solidOval(38.5, 22.5 + sy, 0.7, 0.7, 2);
      solidOval(41.0, 22.5 + sy, 0.7, 0.7, 2);
      solidOval(43.4, 22.5 + sy, 0.7, 0.7, 2);
    }, 2);
    // Near silver pauldron + arm with glowing shoulder leak
    partGap(() => {
      oval(25, 29 + sy, 6.2, 4.8, STEEL, txMetal(2.4));
      solidBox(21.5, 32 + sy, 8.0, 2.0, 2);
      line(22.2, 33 + sy, 28.8, 33 + sy, 1, 2);
      tube([[24, 34 + sy], [21 + armSw * 0.4, 42 + sy - twitch], [24 + armSw, 49 + sy]], [4.0, 3.4, 3.2], STEEL, txMetal(2.2));
      disc(24 + armSw, 51 + sy, 3.6, STEEL);
    }, 2);
    flush();
    return canvas;
  };
})();
return livingarmor_mono;
},
function(){
const shadowstalker_mono = (() => {
  // 影の魔物　12fps・48コマ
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

  ox = 10; oy = 6; sc = 2.04;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const bob = Math.sin(a) * 2.5;
    const s1 = Math.sin(a * 2) * 3.2;
    const s2 = Math.cos(a * 2 + 1) * 3.4;
    const narrow = (t >= 18 && t <= 26) ? Math.sin((t - 18) * Math.PI / 8) : 0;
    const SHADOW = [14.2, 6.4];
    const SMOKE = txSmoke(3.6);

    // Swirling frayed smoky humanoid silhouette + white upper-left rim
    part(() => {
      poly([
        [31, 24 + bob], [43, 24 + bob], [47, 42 + bob],
        [45 + s1 * 0.4, 58 + bob], [40 + s2 * 0.5, 52 + bob],
        [36 + s1 * 0.6, 62 + bob], [31 + s2 * 0.6, 54 + bob],
        [24 + s1, 61 + bob], [20 + s2 * 0.8, 49 + bob], [24, 36 + bob]
      ], SHADOW, SMOKE);
      tube(curve([41, 28 + bob], [50, 27 + bob + s1 * 0.5], [57, 36 + bob + s2 * 0.6], 7), radLerp(3.5, 1.0, 7), SHADOW, SMOKE);
      tube(curve([29, 28 + bob], [20, 29 + bob + s2 * 0.5], [14, 39 + bob + s1 * 0.5], 7), radLerp(3.6, 1.0, 7), SHADOW, SMOKE);
      oval(37, 19 + bob, 8.2, 8.0, SHADOW, SMOKE);
      poly([[31, 14 + bob], [26 + s1 * 0.5, 6 + bob], [34, 11 + bob], [38 + s2 * 0.4, 5 + bob], [43, 13 + bob]], SHADOW, SMOKE);
    }, 2, true);
    // Detached opaque drifting smoke wisps around silhouette
    for (let i = 0; i < 6; i++) {
      const ang = a + i * Math.PI / 3;
      const wx = 35 + Math.cos(ang) * 21.5 + Math.sin(a * 2 + i) * 1.5;
      const wy = 36 + bob + Math.sin(ang) * 22.0;
      part(() => { px(wx, wy, 2, 2); }, 1);
    }
    // Razor-sharp glowing PURE WHITE EYES narrowing smoothly & opening!
    part(() => {
      const h = narrow > 0.45 ? 0.9 : (narrow > 0.15 ? 1.5 : 2.1);
      const ey = 19 + bob;
      solidPoly([[34.2, ey - h + 0.5], [39.3, ey + 0.4], [39.3, ey + h], [34.2, ey + h * 0.65]], 1);
      solidPoly([[41.0, ey + 0.4], [46.0, ey - h + 0.5], [46.0, ey + h * 0.65], [41.0, ey + h]], 1);
    }, 0);
    flush();
    return canvas;
  };
})();
return shadowstalker_mono;
},
function(){
const giantspider_mono = (() => {
  // 大クモ　12fps・48コマ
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

  ox = 4; oy = 1; sc = 2.16;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const dip = Math.sin(a * 2) * 2.0;
    const l1 = Math.max(0, Math.sin(a * 2)) * 4.8;
    const l2 = Math.max(0, -Math.sin(a * 2)) * 4.8;
    const SHELL = [13.4, 5.4];
    const SHELL_FAR = [14.4, 7.6];
    const FD = txFurDark(3.0);

    // 4 FAR segmented hairy legs
    const backLegs = [
      [[38, 41 + dip], [43, 25 + dip], [52, 20]],
      [[42, 42 + dip], [50, 29 + dip], [60, 27]],
      [[45, 44 + dip], [55, 36 + dip], [64, 42]],
      [[47, 46 + dip], [56, 46 + dip - l2], [65, 55 - l2]]
    ];
    for (const [p0, p1, p2] of backLegs) {
      part(() => { tube([p0, p1, p2], [2.4, 2.0, 1.2], SHELL_FAR, FD); }, 2, true);
    }
    // Giant dark round abdomen with crisp WHITE-FRAMED HOURGLASS marking!
    part(() => {
      oval(27, 36 + dip, 14.5, 13.0, SHELL, FD);
      // Black halo around bright white hourglass marking
      solidPoly([[21, 28 + dip], [31, 28 + dip], [26.8, 36 + dip], [31, 44 + dip], [21, 44 + dip], [25.2, 36 + dip]], 2);
      solidPoly([[22.2, 29.2 + dip], [29.8, 29.2 + dip], [26, 36 + dip]], 1);
      solidPoly([[26, 36 + dip], [29.8, 42.8 + dip], [22.2, 42.8 + dip]], 1);
      // Glossy shell highlight upper-left
      oval(19.5, 28.5 + dip, 3.3, 2.0, [0.0, 0.0]);
    }, 2, true);
    // Cephalothorax + curved fangs
    partGap(() => {
      oval(44, 43 + dip, 8.8, 7.2, SHELL, FD);
      poly([[50, 46 + dip], [55, 50 + dip], [51, 52 + dip]], SHELL_FAR);
      solidPoly([[53.2, 49.4 + dip], [55.2, 51.6 + dip], [52.6, 51.2 + dip]], 1);
      poly([[47, 48 + dip], [51, 52 + dip], [48, 53 + dip]], SHELL_FAR);
    }, 2, true);
    // Cluster of multiple bright spider eyes!
    part(() => {
      solidOval(48.2, 40.0 + dip, 1.15, 1.15, 1);
      solidOval(51.5, 41.0 + dip, 1.25, 1.25, 1);
      solidOval(47.2, 42.4 + dip, 0.95, 0.95, 1);
      solidOval(50.2, 43.3 + dip, 1.05, 1.05, 1);
      solidOval(52.5, 43.2 + dip, 0.95, 0.95, 1);
    }, 0);
    // 4 NEAR segmented hairy legs (front leg lifts alternately!)
    const frontLegs = [
      [[35, 43 + dip], [26, 36 + dip], [15, 49]],
      [[39, 44 + dip], [31, 44 + dip], [21, 58]],
      [[42, 46 + dip], [38, 52 + dip], [33, 64]],
      [[46, 47 + dip], [50, 50 + dip - l1], [59, 61 - l1]]
    ];
    for (const [p0, p1, p2] of frontLegs) {
      partGap(() => { tube([p0, p1, p2], [2.7, 2.2, 1.3], SHELL, FD); }, 2, true);
    }
    flush();
    return canvas;
  };
})();
return giantspider_mono;
},
function(){
const carnivorousplant_mono = (() => {
  // 人食い花　12fps・48コマ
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

  ox = 3; oy = 0; sc = 2.26;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const a = t * Math.PI * 2 / N;
    grid.fill(0);

    const snap = Math.sin(a * 2) * 0.5 + 0.5;
    const jawAng = 0.28 + snap * 0.52;
    const lw = Math.sin(a) * 2.8;
    const headSway = Math.sin(a - 0.5) * 1.8;
    const LEAF = [10.6, 2.6];
    const LEAF_FAR = [12.6, 4.8];
    const HEAD = [12.4, 3.6];
    const MAW = [15.4, 13.6];

    // Two serrated fanning leaves (NO pot, NO ground!)
    part(() => {
      poly([
        [33, 56], [45, 51 + lw * 0.5], [56, 47 + lw], [52, 53 + lw * 0.6],
        [58, 56 + lw * 0.6], [47, 59 + lw * 0.3], [35, 62]
      ], LEAF_FAR, txHatch(2.0, 5));
      poly([
        [31, 56], [19, 50 - lw * 0.5], [10, 46 - lw], [16, 53 - lw * 0.6],
        [10, 57 - lw * 0.6], [22, 60 - lw * 0.3], [31, 62]
      ], LEAF, txHatch(2.0, 5));
      line(30, 58, 13, 49 - lw * 0.8, 1, 2);
      line(34, 58, 53, 50 + lw * 0.8, 1, 1);
    }, 2);
    // Thick curved stem, root bulb & calyx collar leaves
    part(() => {
      tube(curve([32, 60], [22, 46], [30 + headSway, 30], 10), radLerp(4.4, 3.6, 10), LEAF, txHatch(1.8, 5));
      oval(32, 60, 7.2, 4.0, LEAF);
      poly([[22 + headSway, 31], [15 + headSway, 27], [24 + headSway, 24]], LEAF);
      poly([[24 + headSway, 33], [17 + headSway, 37], [28 + headSway, 36]], LEAF);
    }, 2);
    // Open snapping monster flower head + dark cavernous maw + fangs + tongue!
    const hx = 34 + headSway, hy = 29;
    const ux = hx + Math.cos(-jawAng) * 20, uy = hy + Math.sin(-jawAng) * 20;
    const lx = hx + Math.cos(jawAng * 0.85) * 19, ly = hy + Math.sin(jawAng * 0.85) * 19;
    partGap(() => {
      poly([[hx, hy - 3], [ux, uy + 2], [hx + 12, hy], [lx, ly - 2], [hx, hy + 4]], MAW);
      // Curled flicking tongue inside dark maw
      tube(curve([hx + 4, hy + 1], [hx + 12, hy - 1], [hx + 17, hy + 4], 5), radLerp(2.1, 1.1, 5), [6.2, 0.2]);
      // Upper spotted jaw dome
      poly([
        [hx - 6, hy], [hx + 1, hy - 14], [hx + 16, hy - 16],
        [ux + 4, uy - 2], [ux, uy + 3], [hx + 2, hy]
      ], HEAD, txStipple(1.8));
      // Lower jaw bowl
      poly([
        [hx - 6, hy], [hx + 2, hy + 2], [lx, ly - 2],
        [lx + 3, ly + 4], [hx + 12, hy + 13], [hx + 1, hy + 11]
      ], HEAD, txStipple(1.8));
      // Bright pale monster spots
      solidOval(hx + 3, hy - 8, 1.8, 1.8, 1);
      solidOval(hx + 12, hy - 11, 2.2, 2.2, 1);
      solidOval(hx + 9, hy + 8, 1.9, 1.9, 1);
      // Sharp crisp white FANGS lining upper & lower jaws!
      for (let i = 0; i < 4; i++) {
        const fx = hx + 7 + i * 4.2;
        const fuy = hy - 2 - (i + 1) * jawAng * 3.8;
        const fly = hy + 3 + (i + 1) * jawAng * 3.0;
        solidPoly([[fx - 1.1, fuy], [fx + 1.0, fuy + 5.4], [fx + 3.1, fuy]], 1);
        solidPoly([[fx - 1.1, fly], [fx + 1.0, fly - 5.4], [fx + 3.1, fly]], 1);
      }
    }, 2);
    flush();
    return canvas;
  };
})();
return carnivorousplant_mono;
}
]);
