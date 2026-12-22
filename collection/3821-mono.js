window.pixelBatch("3821-mono",[
function(){
const boxfish_mono = (() => {
  // ハコフグ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const spots = [
    [26, 29], [33, 27], [40, 28], [24, 36], [31, 35], [38, 34],
    [28, 41], [35, 40], [42, 40], [32, 22], [38, 22], [26, 24],
    [16, 33], [19, 36], [19, 29], [44, 34]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 6.0;
    const flutter = Math.sin(ph * 4) * 5.2;
    reset();

    const K = 2.32, OX = 2, OY = 2;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;
    const cy = Y(34) + bob;

    // 1: Fluttering fan tail on left
    const tx = X(17);
    for (let dy = -14; dy <= 14; dy++) {
      const v = Math.abs(dy) / 14;
      const w = 18.5 + Math.round(v * 5.0);
      const yS = Math.round(flutter * v * 0.45);
      for (let dx = 0; dx < w; dx++) {
        const x = Math.round(tx - dx), y = Math.round(cy + dy + yS);
        setPx(x, y, (Math.abs(dy) % 5 === 0) ? 2 : (dx > 13 ? bayer(x, y, 5.0) : 1), 1);
      }
    }

    // 2: Dorsal & anal fluttering stub fins
    for (let dx = -7; dx <= 7; dx++) {
      const h = 9.5 - Math.abs(dx) * 1.1;
      for (let dy = 0; dy < h; dy++) {
        setPx(X(24) + dx, cy - 31 - dy + flutter * 0.25, bayer(dx, dy, dy > 5 ? 4 : 1.5), 2);
        setPx(X(24) + dx, cy + 31 + dy - flutter * 0.25, bayer(dx, dy, dy > 5 ? 4 : 1.5), 2);
      }
    }

    // 3: Tapered tail peduncle
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -7; dx <= 3; dx++) {
        setPx(X(19) + dx, cy + dy, bayer(dx, dy, dy < -4 ? 0.5 : (dy > 4 ? 7.5 : 2.5)), 3);
      }
    }

    // 4: Rounded-angular 3D cube boxfish body (clean luminous paper + crisp bevel edges!)
    const rx = 39.5, ry = 30.2;
    for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) {
      for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
        const d = Math.pow(Math.abs(x / rx), 3.6) + Math.pow(Math.abs(y / ry), 3.6);
        if (d > 1) continue;
        const px = Math.round(X(35) + x), py = Math.round(cy + y);
        let col;
        if (y < -18) col = 1; // sunlit flat top cube face
        else if (y > 19) col = bayer(px, py, y > 24 ? 10.5 : 6.2); // shaded bottom bevel plane
        else if (x < -28) col = bayer(px, py, 5.5);
        else col = bayer(px, py, 1.8 + (y / ry) * 1.4);
        // Subtle crisp cube bevel ridge seams!
        if ((Math.abs(y + 18.5) < 0.8 || Math.abs(y - 18.5) < 0.8) && x > -34 && x < 34) col = 2;
        setPx(px, py, col, 4);
      }
    }

    // 5: Iconic crisp solid-black polka dots!
    for (const [sx, sy] of spots) {
      const r = ((sx + sy) % 3 === 0) ? 2.8 : 2.2;
      ell(X(sx), Y(sy) + bob, r, r, () => 2, 201);
    }

    // 6: Puckered cute O-lips jutting right
    ell(X(54.2), cy + 9.2, 5.8, 4.8, (nx, ny, x, y) => bayer(x, y, ny > 0.2 ? 6.5 : 1.0), 6);
    ell(X(55.8), cy + 9.2, 2.0, 2.2, () => 2, 201);

    // 7: Big bright expressive round eye with catchlight
    const ex = X(46), ey = cy - 9.2;
    ell(ex, ey, 7.6, 7.2, () => 2, 202);
    ell(ex, ey, 5.8, 5.5, () => 1, 203);
    ell(ex + 0.5, ey + 0.2, 3.8, 3.8, () => 2, 204);
    ell(ex - 1.2, ey - 1.4, 1.6, 1.6, () => 1, 205);

    // 8: Fluttering translucent pectoral fin on side
    const fx = X(39), fy = cy + 7;
    const fS = flutter * 0.9;
    for (let dx = -14; dx <= 0; dx++) {
      const u = -dx / 14;
      const maxY = 4.6 + u * 9.5;
      for (let dy = -2; dy <= maxY; dy++) {
        const x = Math.round(fx + dx), y = Math.round(fy + dy + fS * u);
        setPx(x, y, (Math.abs(dy) % 3 === 0 && u > 0.2) ? 2 : 1, 8);
      }
    }

    flush();
    return canvas;
  };
})();
return boxfish_mono;
},
function(){
const discus_fish_mono = (() => {
  // ディスカス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 4.8;
    reset();

    const K = 2.15, OX = 8;
    const cx = OX + 36 * K, cy = 76 + bob;

    // 1: Graceful rayed fan tail behind disc body
    for (let dy = -19; dy <= 19; dy++) {
      const v = Math.abs(dy) / 19;
      const w = 21.5 - v * 3.0;
      const sx = Math.sin(ph - dy * 0.07) * 3.0;
      for (let dx = 0; dx < w; dx++) {
        const x = Math.round(cx - 41 - dx + sx * 0.3), y = Math.round(cy + dy);
        setPx(x, y, Math.abs(dy) % 5 === 0 ? 2 : 1, 1);
      }
    }

    // 2: Sweeping trailing ventral feeler ribbons
    let rx0 = cx + 17, ry0 = cy + 36;
    for (let k = 1; k <= 12; k++) {
      const u = k / 12;
      const x = cx + 17 - u * 21.5 + Math.sin(ph - u * 2) * 3.2;
      const y = cy + 36 + u * 17.5;
      line(rx0, ry0, x, y, 2.0, k % 2 ? 1 : 2, 2);
      rx0 = x; ry0 = y;
    }

    // 3: Regal flat round disc body with wavy high-contrast turquoise/orange-style bands!
    for (let y = -52; y <= 52; y++) {
      for (let x = -47; x <= 46; x++) {
        const nx = x / 44.0, ny = y / 47.2;
        const r = Math.hypot(nx, ny);
        const snout = (x > 34 && Math.abs(y - 2) < 11) ? (x - 34) * 0.022 : 0;
        if (r > 1.0 + snout) continue;
        const px = Math.round(cx + x), py = Math.round(cy + y);
        const isOuterFin = r > 0.78 && x < 24 && Math.abs(y) > 17;
        if (isOuterFin) {
          const wave = Math.sin(ph * 2 - x * 0.21) * 0.095;
          if (r > 0.96 + wave) continue;
          const stripe = Math.sin(x * 0.4 + Math.sin(y * 0.12) * 1.6);
          setPx(px, py, stripe > 0.15 ? 1 : (stripe < -0.35 ? 2 : bayer(px, py, 8.0)), 3);
          continue;
        }
        // Flowing wavy stripes: crisp light band vs rich woodcut dark band!
        const wavePat = Math.sin(y * 0.17 + Math.sin(x * 0.1) * 1.45);
        const shade = -nx * 0.2 - ny * 0.65;
        let col;
        if (wavePat > 0.12) {
          col = bayer(px, py, clamp(2.0 - shade * 2.5, 0, 5.5));
        } else {
          col = bayer(px, py, clamp(10.5 - shade * 3.8, 5, 14.5));
        }
        setPx(px, py, col, 4);
      }
    }
    // Forehead highlight & pouted lips
    line(cx + 24, cy - 26, cx + 31, cy - 19, 1.5, 1, 4);
    line(cx + 36, cy + 4.5, cx + 45, cy + 4.5, 1.1, 2, 201);

    // 4: Iconic big dark-ringed discus eye!
    const ex = cx + 25.8, ey = cy - 6.5;
    ell(ex, ey, 6.4, 6.2, () => 2, 202);
    ell(ex, ey, 4.8, 4.6, () => 1, 203);
    ell(ex, ey, 2.8, 2.8, () => 2, 204);
    ell(ex - 1.5, ey - 1.6, 1.3, 1.3, () => 1, 205);

    // 5: Delicate fluttering pectoral fin
    for (let dx = -13; dx <= 0; dx++) {
      for (let dy = 0; dy <= 9 + (-dx) * 0.5; dy++) {
        setPx(cx + 13 + dx, cy + 6.5 + dy + Math.sin(ph * 2) * 1.8, dx % 3 === 0 ? 2 : 1, 5);
      }
    }

    flush();
    return canvas;
  };
})();
return discus_fish_mono;
},
function(){
const mantis_shrimp_mono = (() => {
  // モンハナシャコ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const snap = (t >= 10 && t <= 13) ? Math.sin((t - 9.5) / 4 * Math.PI) : 0;
    const eyeMove = Math.sin(ph * 2) * 3.2;
    reset();

    const K = 2.02, OX = 4;
    const X = (v) => OX + v * K;
    const cy = 82;

    // 1: Fan-like peacock tail uropods at left
    for (let k = -2; k <= 2; k++) {
      const ang = Math.PI + k * 0.28;
      tube([[X(17), cy + 2], [X(17) + Math.cos(ang) * 23, cy + 2 + Math.sin(ang) * 23]], (u) => 4.5 - u * 0.8, (u, nx, ny, x, y) => {
        if (u > 0.72) return 2; // dark cobalt rim
        if (u > 0.45) return bayer(x, y, 5.5);
        return bayer(x, y, 10.5);
      }, 3 + k);
    }

    // 2: Pleated walking legs under abdomen
    for (let k = 0; k < 5; k++) {
      const lx = X(21 + k * 5);
      const sway = Math.sin(ph * 2 - k * 0.9) * 2.5;
      tube([[lx, cy + 12], [lx + 2 + sway, cy + 28]], () => 2.5, (u, nx, ny, x, y) => bayer(x, y, k % 2 ? 12 : 3.5), 6);
    }

    // 3..10: Vivid alternating rainbow carapace segments with bold leopard spots on thorax!
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      const xC = X(18 + u * 27);
      const h = (7.2 + Math.sin(u * Math.PI) * 2.2) * K;
      for (let dy = -Math.ceil(h); dy <= Math.ceil(h); dy++) {
        const v = dy / h;
        for (let dx = -4; dx <= 4; dx++) {
          const x = Math.round(xC + dx), y = Math.round(cy + dy);
          let col;
          if (v < -0.58) col = 1; // crisp dorsal highlight
          else if (v > 0.56) col = bayer(x, y, 3.0); // bright orange ventral skirt
          else if (v > 0.25) col = bayer(x, y, 12.5); // dark band
          else col = bayer(x, y, i % 2 === 0 ? 9.5 : 4.2);
          setPx(x, y, col, 8 + i);
        }
      }
      if (i >= 5) ell(xC, cy - 4, 2.4, 2.2, () => 2, 201); // peacock spots!
      ell(xC, cy - h, 1.8, 1.6, () => 1, 202); // golden edge bead
    }

    // 11: Sweeping front sensory antennae
    for (const side of [-1, 1]) {
      const w = Math.sin(ph + side * 0.5) * 4.5;
      let px0 = X(49), py0 = cy - 6 + side * 2;
      for (let s = 1; s <= 14; s++) {
        const u = s / 14;
        const ax = X(49 + u * 14), ay = cy - 6 + side * (u * 10) + w * u;
        line(px0, py0, ax, ay, 1.1, s % 2 ? 2 : 1, 17);
        px0 = ax; py0 = ay;
      }
    }

    // 12: Snapping raptorial smasher clubs!
    const reach = snap * 27.0;
    tube([[X(44), cy + 8], [X(49) + reach * 0.5, cy + 16], [X(45) + reach * 0.9, cy + 24]], (u) => 4.2 - u * 0.6, (u, nx, ny, x, y) => bayer(x, y, 13.5), 18);
    tube([
      [X(45), cy + 6],
      [X(51) + reach * 0.65, cy + 14 - snap * 6],
      [X(47) + reach, cy + 26 - snap * 16]
    ], (u) => 4.6 + Math.sin(u * Math.PI) * 2.8, (u, nx, ny, x, y) => {
      if (u > 0.65) return 1; // bright impact knuckle bulb!
      return bayer(x, y, ny < -0.2 ? 3.0 : 10.5);
    }, 19);
    if (snap > 0.4) {
      line(X(63), cy - 1, X(66), cy + 2, 1.3, 1, 203);
      line(X(64), cy + 5, X(67), cy + 8, 1.3, 1, 203);
    }

    // 13: Prominent stalked compound eyes with classic horizontal trinocular band!
    for (const [ox, oy] of [[-2, -9], [4, -7]]) {
      const ex = X(48 + ox) + eyeMove * (ox < 0 ? 1 : -0.5);
      const ey = cy + oy * K + Math.abs(eyeMove) * 0.3;
      tube([[X(46 + ox * 0.4), cy - 6], [ex, ey]], () => 2.6, (u, nx, ny, x, y) => bayer(x, y, 9), 20);
      ell(ex, ey, 5.2, 5.0, (nx, ny, x, y) => {
        if (Math.abs(ny) < 0.24) return 2; // signature mantis shrimp pseudopupil bar!
        return bayer(x, y, 2.2);
      }, 204);
      ell(ex - 1.8, ey - 2.0, 1.2, 1.2, () => 1, 205);
    }

    flush();
    return canvas;
  };
})();
return mantis_shrimp_mono;
},
function(){
const coelacanth_mono = (() => {
  // シーラカンス 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(16, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function drawLobedFin(bx, by, ang, len, dark, lid) {
    const mx = bx + Math.cos(ang) * (len * 0.48), my = by + Math.sin(ang) * (len * 0.48);
    for (let k = -2; k <= 2; k++) {
      const a = ang + k * 0.18;
      tube([[mx, my], [bx + Math.cos(a) * len * 1.1, by + Math.sin(a) * len * 1.1]], () => 2.7, (u, nx, ny, x, y) => {
        if (dark) return bayer(x, y, k === -2 ? 7.5 : 13);
        return (k === 0 || k === -2) ? bayer(x, y, 4.0) : bayer(x, y, 10.5);
      }, lid);
    }
    tube([[bx, by], [mx, my]], () => 5.2, (u, nx, ny, x, y) => {
      if (dark) return bayer(x, y, 13.5);
      return ny < -0.25 ? 1 : bayer(x, y, 9.5);
    }, lid);
    if (!dark) ell(mx, my, 2.0, 2.0, () => 1, 201);
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 3.2;
    const pad1 = Math.sin(ph) * 0.34;
    const pad2 = Math.sin(ph + Math.PI) * 0.34;
    const tailW = Math.sin(ph - 0.8) * 5.2;
    reset();

    const K = 2.12, OX = 5;
    const X = (v) => OX + v * K;
    const cy = 76 + bob;

    // 1: Iconic 3-lobed prehistoric coelacanth tail fin
    const tx = X(14), ty = cy + tailW;
    for (let dy = -23; dy <= 23; dy++) {
      const v = Math.abs(dy) / 23;
      const w = 19.5 - v * 4.2;
      for (let dx = 0; dx < w; dx++) {
        const x = Math.round(tx - dx), y = Math.round(ty + dy);
        setPx(x, y, dx > w - 3.5 ? 1 : (Math.abs(dy) % 4 === 0 ? bayer(x, y, 7) : bayer(x, y, 12.2)), 1);
      }
    }
    ell(tx - 21, ty, 6.2, 4.5, (nx, ny, x, y) => nx < -0.3 ? 1 : bayer(x, y, 9.5), 1);

    // 2: Spiny anterior dorsal fin & rear fleshy lobed fins
    for (let k = 0; k < 5; k++) {
      line(X(33 + k * 2), cy - 19, X(28 + k * 2.4), cy - 36, 1.9, k % 2 ? 1 : 2, 2);
    }
    drawLobedFin(X(24), cy - 17, -2.1 + pad2 * 0.5, 21.5, true, 3);
    drawLobedFin(X(23), cy + 17, 2.1 + pad1 * 0.5, 21.5, true, 4);

    // 3: Heavy deep-indigo armored scale body (dark woodcut shading + crisp scale arcs!)
    tube([
      [X(14), cy + tailW * 0.7],
      [X(25), cy],
      [X(38), cy - 1],
      [X(50), cy + 2],
      [X(57), cy + 4]
    ], (u) => {
      if (u < 0.25) return 11.0 + u * 38;
      if (u < 0.7) return 20.4 + Math.sin((u - 0.25) / 0.45 * Math.PI * 0.8) * 6.4;
      return 24.2 - (u - 0.7) * 35;
    }, (u, nx, ny, x, y) => {
      if (ny < -0.66) return 1; // wet specular back rim
      const sc = (((x + (y >> 2) * 4) % 9 === 0) && (y % 6 === 0));
      return bayer(x, y, clamp(10.5 + ny * 3.8 + (sc ? -4.2 : 0), 2, 15));
    }, 5);

    // Iconic bright pure-white chalky speckles scattered across dark body!
    const spots = [
      [22,-2],[26,2],[29,-4],[33,1],[37,-3],[40,3],[35,6],
      [28,5],[44,-2],[45,5],[48,0],[31,-7],[42,-6],[23,4],[18,-1]
    ];
    for (const [sx, sy] of spots) ell(X(sx), cy + sy * K, 2.1, 1.7, () => 1, 201);

    // Curved gill plate seam
    for (let dy = -15; dy <= 15; dy++) {
      setPx(X(45) + Math.cos(dy / 15 * 1.4) * 4.5, cy + dy, 2, 202);
      setPx(X(45) + Math.cos(dy / 15 * 1.4) * 4.5 - 1.5, cy + dy, 1, 202);
    }

    // 4: Foreground fleshy limb-like paddling pectoral & pelvic fins!
    drawLobedFin(X(41), cy + 10.5, 2.0 + pad1, 27.5, false, 6);
    drawLobedFin(X(31), cy + 17, 2.1 + pad2, 23.5, false, 7);

    // 5: Big luminous ancient eye & lower jaw seam
    line(X(52), cy + 10.6, X(60), cy + 10.6, 1.0, 2, 203);
    ell(X(53.5), cy - 1.5, 4.4, 4.0, () => 2, 203);
    ell(X(53.2), cy - 1.6, 3.0, 2.7, () => 1, 204);
    ell(X(54.2), cy - 1.2, 1.4, 1.4, () => 2, 205);

    flush();
    return canvas;
  };
})();
return coelacanth_mono;
},
function(){
const narwhal_mono = (() => {
  // イッカク 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(18, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 4.2;
    const fluke = Math.sin(ph - 0.9) * 8.6;
    const gleamU = t / N;
    reset();

    const K = 2.02, OX = 5;
    const X = (v) => OX + v * K;
    const cy = 80 + bob;

    // 1: Horizontal sweeping whale tail flukes
    const tx = X(11), ty = cy + fluke;
    for (let dx = -12; dx <= 4; dx++) {
      const u = (dx + 12) / 16;
      const spread = 13.5 - u * 8.2 + Math.abs(fluke) * 0.25;
      for (let dy = -Math.ceil(spread); dy <= Math.ceil(spread); dy++) {
        const x = Math.round(tx + dx), y = Math.round(ty + dy);
        setPx(x, y, bayer(x, y, dy < -4 ? 3.5 : (dy > 4 ? 10.5 : 6.2)), 1);
      }
    }

    // 2: Long straight iconic spiraled ivory tusk with sliding gleam!
    for (let i = 0; i <= 52; i++) {
      const u = i / 52;
      const x = Math.round(X(44) + u * 49);
      const y = cy - 2 - u * 7.2;
      const hh = Math.max(1.0, 3.8 * (1 - u * 0.65));
      for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy++) {
        const py = Math.round(y + dy);
        const stripe = ((i + dy) % 6 < 2);
        const onGleam = Math.abs(u - gleamU) < 0.14;
        setPx(x, py, onGleam ? 1 : (stripe ? 2 : 1), 2);
      }
    }
    // Crisp diamond sparkle gliding along tusk!
    if (gleamU > 0.1 && gleamU < 0.9) {
      const gx = X(44) + gleamU * 49, gy = cy - 2 - gleamU * 7.2 - 7.5;
      line(gx - 3, gy, gx + 3, gy, 0.7, 2, 201);
      line(gx, gy - 3, gx, gy + 3, 0.7, 2, 201);
      setPx(gx, gy, 1, 202);
    }

    // 3: Chubby pale gray-white dappled Narwhal body
    tube([
      [X(12), cy + fluke * 0.72],
      [X(22), cy + fluke * 0.15],
      [X(33), cy - 1],
      [X(41), cy + 1]
    ], (u) => {
      if (u < 0.28) return 5.8 + u * 36;
      if (u < 0.75) return 15.8 + Math.sin((u - 0.28) / 0.47 * Math.PI * 0.85) * 7.8;
      return 21.6 - (u - 0.75) * 28.5;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.34) return ny > 0.78 ? bayer(x, y, 4.0) : 1; // clean snowy belly
      if (ny < -0.58) return 1;
      return bayer(x, y, 1.8 + Math.max(0, ny) * 4.2);
    }, 3);

    // Classic dappled slate-gray spots along back
    const spots = [[19,-2],[23,-4],[27,-2],[26,-6],[31,-5],[34,-2],[38,-5],[30,1],[35,2],[40,-1],[22,0]];
    for (const [sx, sy] of spots) {
      ell(X(sx), cy + sy * K, 3.0, 2.2, (nx, ny, x, y) => bayer(x, y, 11.5), 3);
    }

    // 4: Cute rounded pectoral flipper
    tube([[X(36), cy + 10.5], [X(31), cy + 25], [X(28), cy + 27]], (u) => 6.2 - u * 2.8, (u, nx, ny, x, y) => {
      return ny < -0.2 ? bayer(x, y, 3.0) : bayer(x, y, 9.5);
    }, 4);

    // Friendly round bead eye & sweet smile
    ell(X(42.5), cy + 3.0, 2.8, 2.8, () => 2, 201);
    setPx(X(41.5), cy + 2.0, 1, 202);
    line(X(43), cy + 10.5, X(46.5), cy + 10.0, 0.9, 2, 201);

    flush();
    return canvas;
  };
})();
return narwhal_mono;
},
function(){
const sawfish_mono = (() => {
  // ノコギリエイ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(18, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 5.8;
    const tailW = Math.sin(ph - 1.1) * 6.2;
    const wingWave = Math.sin(ph * 2) * 3.0;
    reset();

    const K = 2.02, OX = 5;
    const X = (v) => OX + v * K;
    const cy = 78;

    // 1: Asymmetric shark-ray caudal tail fin
    const tx = X(8), ty = cy + tailW;
    for (let k = 0; k <= 20; k++) {
      const u = k / 20;
      const fx = tx - u * 6 + Math.abs(u - 0.5) * 8;
      const fy = ty - 18 + u * 32.5;
      const w = 5.0 + Math.sin(u * Math.PI) * 4.5;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        setPx(fx + dx, fy, bayer(fx + dx, fy, dx < 0 ? 3.5 : 8.5), 1);
      }
    }

    // 2: Flat diamond-wing pectoral & pelvic fins rippling subtly!
    for (const side of [-1, 1]) {
      for (let x = Math.round(X(27)); x <= Math.round(X(44)); x++) {
        const u = (x - X(27)) / (X(44) - X(27));
        const sp = Math.sin(Math.pow(u, 0.72) * Math.PI) * 29.5 + wingWave * (1 - u);
        for (let k = 0; k <= sp; k++) {
          const v = k / Math.max(1, sp);
          const px = Math.round(x - v * 8), py = Math.round(cy + side * (8 + k));
          const col = v > 0.8 ? 1 : bayer(px, py, side < 0 ? 2.8 + v * 2.5 : 5.8 + v * 3.5);
          setPx(px, py, col, 2);
        }
      }
      for (let x = Math.round(X(16)); x <= Math.round(X(25)); x++) {
        const u = (x - X(16)) / (X(25) - X(16));
        const sp = Math.sin(u * Math.PI) * 15.2;
        for (let k = 0; k <= sp; k++) {
          const px = Math.round(x - k * 0.3), py = Math.round(cy + side * (6 + k));
          setPx(px, py, bayer(px, py, side < 0 ? 3.2 : 7.5), 2);
        }
      }
    }

    // 3: Central flattened tapered sawfish trunk spine
    tube([
      [X(9), cy + tailW * 0.85],
      [X(21), cy + tailW * 0.25],
      [X(33), cy],
      [X(44), cy]
    ], (u) => 4.5 + Math.sin(Math.pow(u, 0.65) * Math.PI * 0.85) * 9.8, (u, nx, ny, x, y) => {
      if (ny < -0.5) return 1;
      return bayer(x, y, ny > 0.45 ? 9.5 : (ny < -0.1 ? 2.8 : 5.5));
    }, 3);
    // Subtle dorsal ridges
    for (const dx0 of [19, 28]) ell(X(dx0), cy - 1.5, 2.5, 1.8, () => 1, 3);
    // Pair of dorsal eyes on flat head!
    for (const side of [-1, 1]) {
      ell(X(41.5), cy + side * 7.2, 2.4, 2.0, () => 2, 201);
      setPx(X(40.8), cy + side * 7.2 - 0.5, 1, 202);
    }

    // 4: Huge iconic toothed SAW-BLADE rostrum sweeping gently!
    const len = 43;
    for (let i = 0; i <= len; i++) {
      const u = i / len;
      const sx = X(44) + u * len;
      const sy = cy + sway * u * 1.05;
      const hw = 5.3 - u * 1.8;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const y = Math.round(sy + dy);
        setPx(sx, y, dy < -1 ? 1 : bayer(sx, y, dy > 1.5 ? 9.5 : 4.5), 4);
      }
      if (i >= 6 && i <= len - 2 && i % 6 === 0) {
        for (const side of [-1, 1]) {
          line(sx, sy + side * hw, sx, sy + side * (hw + 6.5), 1.35, 1, 5);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return sawfish_mono;
},
function(){
const cheetah_mono = (() => {
  // チーター 1-bit木版調　12fps・20コマ
  const S = 156;
  const N = 20;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(18, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const stride = Math.sin(ph);
    const arch = -stride * 6.5;
    const lift = Math.abs(stride) * -4.5;
    const bodyY = 78 + lift;
    reset();

    const K = 1.98, OX = 5;
    const X = (v) => OX + v * K;

    // 1: Far hind & fore legs (shaded darker)
    tube([[X(28), bodyY + 4], [X(23 - stride * 7), bodyY + 18], [X(16 - stride * 9), bodyY + (15 + stride * 2) * K]], (u) => 5.0 - u * 2.2, (u, nx, ny, x, y) => bayer(x, y, 10.5), 1);
    tube([[X(44), bodyY + 4], [X(49 + stride * 7), bodyY + 16], [X(55 + stride * 8), bodyY + (15 + stride * 2) * K]], (u) => 4.6 - u * 2.0, (u, nx, ny, x, y) => bayer(x, y, 10.5), 1);

    // 2: Long slender balancing cheetah tail with black rings & pure-white tip!
    const tailWave = Math.sin(ph - 0.8) * 7.2;
    tube([
      [X(25), bodyY],
      [X(16), bodyY - 2 + tailWave * 0.4],
      [X(6), bodyY - 6 + tailWave]
    ], (u) => 4.0 - u * 1.0, (u, nx, ny, x, y) => {
      if (u > 0.84) return 1;
      if (u > 0.5 && Math.floor(u * 14) % 2 === 0) return 2;
      return bayer(x, y, ny < -0.2 ? 1.0 : 4.2);
    }, 2);

    // 3: Sleek deep-chested flexible runner torso
    tube([
      [X(25), bodyY + 2],
      [X(35), bodyY + arch * 0.65],
      [X(44), bodyY + 1],
      [X(50), bodyY - 5]
    ], (u) => {
      if (u < 0.35) return 9.6 + u * 4.0;
      if (u < 0.72) return 8.4 + (u - 0.35) * 8.4;
      return 10.8 - (u - 0.72) * 16.0;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.48 && u > 0.15 && u < 0.85) return 1; // clean white belly
      if (ny < -0.5) return 1;
      return bayer(x, y, 2.2 + Math.max(0, ny) * 4.5);
    }, 3);

    // Crisp iconic round solid-black cheetah spots!
    const spots = [[26,0],[30,-2],[31,2],[35,-3],[36,1],[40,-2],[41,2],[44,-1],[47,-2],[34,0],[28,3]];
    for (const [sx, sy] of spots) {
      const yA = bodyY + sy * K + (sx > 30 && sx < 42 ? arch * 0.45 : 0);
      ell(X(sx), yA, 2.1, 1.8, () => 2, 201);
    }

    // 4: Foreground powerful hind leg & reaching foreleg
    tube([[X(29), bodyY + 4], [X(25 - stride * 8), bodyY + 18], [X(19 - stride * 10), bodyY + (16 + stride * 2) * K]], (u) => 6.0 - u * 2.8, (u, nx, ny, x, y) => bayer(x, y, ny < -0.25 ? 0.8 : 3.8), 4);
    ell(X(26 - stride * 5), bodyY + 14, 2.0, 1.8, () => 2, 201);
    tube([[X(45), bodyY + 2], [X(50 + stride * 8), bodyY + 14], [X(56 + stride * 10), bodyY + (15 + stride * 2) * K]], (u) => 5.2 - u * 2.4, (u, nx, ny, x, y) => bayer(x, y, ny < -0.25 ? 0.8 : 3.8), 5);
    ell(X(48 + stride * 4), bodyY + 8, 1.8, 1.6, () => 2, 201);

    // 5: Sleek cheetah head with iconic BLACK TEAR STREAK!
    const hx = X(54), hy = bodyY - 11;
    ell(hx - 5, hy - 7, 3.6, 3.6, (nx, ny, x, y) => bayer(x, y, Math.hypot(nx, ny) < 0.4 ? 10 : 2.5), 6);
    ell(hx, hy, 9.6, 7.6, (nx, ny, x, y) => ny > 0.35 ? 1 : bayer(x, y, ny < -0.45 ? 0.5 : 3.0), 7);
    ell(hx + 8, hy + 2.8, 5.2, 4.0, (nx, ny, x, y) => ny < -0.2 ? bayer(x, y, 2.5) : 1, 7);
    ell(hx + 12, hy + 1.0, 1.8, 1.4, () => 2, 201);
    ell(hx + 4.5, hy - 2.0, 2.0, 2.0, () => 2, 202);
    setPx(hx + 3.5, hy - 2.8, 1, 203);
    // Signature black tear line curving eye -> mouth corner!
    line(hx + 4.5, hy - 0.5, hx + 8.5, hy + 4.6, 1.05, 2, 202);

    flush();
    return canvas;
  };
})();
return cheetah_mono;
},
function(){
const snow_leopard_mono = (() => {
  // ユキヒョウ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(18, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function rosette(x, y) {
    ell(x, y, 3.8, 3.3, (nx, ny, px, py) => {
      const d = Math.hypot(nx, ny);
      if (d > 0.56) return bayer(px, py, 14.0);
      return bayer(px, py, 3.5);
    }, 201);
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tailWag = Math.sin(ph) * 9.0;
    const earTwitch = (t === 15 || t === 16) ? -3.2 : 0;
    const breathe = Math.sin(ph) * 1.1;
    reset();

    const K = 2.15, OX = 8, OY = 6;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: Astonishingly thick plush fluffy snow-leopard tail!
    tube([
      [X(30), Y(52)],
      [X(21), Y(51)],
      [X(14) + tailWag * 0.4, Y(43)],
      [X(13) + tailWag, Y(31)],
      [X(17) + tailWag * 1.4, Y(21)]
    ], (u) => 9.0 + Math.sin(u * Math.PI * 0.75) * 3.8, (u, nx, ny, x, y) => {
      if (u > 0.9) return bayer(x, y, 13.5);
      if (nx < -0.3 || ny < -0.3) return 1;
      return bayer(x, y, nx > 0.4 ? 6.5 : 1.8);
    }, 1);
    rosette(X(14) + tailWag * 0.6, Y(39));
    rosette(X(14) + tailWag * 1.0, Y(29));

    // 2: Seated plush body & snowy chest fluff
    ell(X(34), Y(46), 24.8, 24.0, (nx, ny, x, y) => {
      if (nx > 0.35 && ny > -0.25) return 1;
      if (ny < -0.45) return 1;
      return bayer(x, y, ny > 0.55 ? 8.0 : 2.5);
    }, 2);
    tube([[X(36), Y(46)], [X(42), Y(37) + breathe], [X(45), Y(29) + breathe]], (u) => 19.8 - u * 4.8, (u, nx, ny, x, y) => {
      if (nx > 0.25) return 1;
      return bayer(x, y, nx < -0.45 ? 5.5 : 2.0);
    }, 2);
    rosette(X(29), Y(44));
    rosette(X(33), Y(39));
    rosette(X(30), Y(50));
    rosette(X(38), Y(36));

    // 3: Big fluffy paws & foreground foreleg
    ell(X(45), Y(56), 10.2, 5.4, (nx, ny, x, y) => bayer(x, y, ny > 0.35 ? 6.5 : 0.6), 3);
    ell(X(37), Y(56), 9.4, 5.0, (nx, ny, x, y) => bayer(x, y, ny > 0.35 ? 8.5 : 1.8), 3);
    tube([[X(43), Y(39)], [X(44), Y(54)]], (u) => 7.6 - u * 0.8, (u, nx, ny, x, y) => bayer(x, y, nx > 0.3 ? 0 : 2.8), 4);

    // 4: Round plush broad head with twitching rounded ears!
    const hx = X(47), hy = Y(24) + breathe;
    ell(hx - 9.8, hy - 16 + earTwitch * 0.6, 6.0, 6.0, (nx, ny, x, y) => bayer(x, y, Math.hypot(nx, ny) < 0.45 ? 8 : 3.5), 5);
    ell(hx, hy, 17.6, 15.4, (nx, ny, x, y) => {
      if (ny > 0.25 && nx > -0.15) return 1;
      if (ny < -0.5) return 1;
      return bayer(x, y, nx < -0.45 ? 4.8 : 1.8);
    }, 6);
    ell(hx + 5.4, hy - 15.4 + earTwitch, 6.4, 6.0, (nx, ny, x, y) => bayer(x, y, Math.hypot(nx, ny) < 0.45 ? 8 : 1.8), 7);
    // Little forehead spots
    ell(hx - 4, hy - 8.5, 2.0, 1.6, () => 2, 201);
    ell(hx + 2, hy - 10.5, 1.8, 1.6, () => 2, 201);
    ell(hx + 8.5, hy - 6.5, 1.8, 1.6, () => 2, 201);
    // White muzzle, cute nose & smile
    ell(hx + 12.8, hy + 5.4, 7.6, 6.0, () => 1, 8);
    ell(hx + 17.2, hy + 3.2, 2.0, 1.5, () => 2, 201);
    line(hx + 17.0, hy + 4.8, hx + 15.0, hy + 7.5, 0.9, 2, 201);
    // Piercing pale-rimmed eye!
    ell(hx + 8.5, hy - 2.0, 3.6, 2.8, () => 2, 202);
    ell(hx + 8.5, hy - 2.0, 2.2, 1.8, () => 1, 203);
    ell(hx + 8.8, hy - 2.0, 1.0, 1.4, () => 2, 204);

    flush();
    return canvas;
  };
})();
return snow_leopard_mono;
},
function(){
const quokka_mono = (() => {
  // クオッカ 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hop = Math.sin(ph * 2) * 2.5;
    const pawBob = Math.sin(ph) * 4.5;
    const cheekBounce = Math.sin(ph * 2) * 1.6;
    reset();

    const K = 2.36, OX = 3, OY = 1;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;
    const cx = X(33), cy = Y(38) + hop;

    // 1: Short thick tail peeking left
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      ell(cx - 26 - u * 23, cy + 28 + u * 4.5, 7.5 - u * 3.8, 5.8 - u * 2.8, (nx, ny, x, y) => bayer(x, y, ny < 0 ? 7.5 : 11.5), 1);
    }

    // 2: Sturdy grounded feet
    ell(cx - 14, Y(56), 12.2, 5.8, (nx, ny, x, y) => bayer(x, y, ny > 0.25 ? 11.5 : 7.0), 2);
    ell(cx + 19, Y(56), 13.2, 5.8, (nx, ny, x, y) => bayer(x, y, ny > 0.25 ? 11.5 : 6.0), 2);

    // 3: Chubby pear-shaped upright body with cream tummy!
    ell(cx, cy + 12, 31.8, 30.2, (nx, ny, x, y) => {
      if (nx > -0.35 && nx < 0.65 && ny > -0.25) return bayer(x, y, ny > 0.62 ? 2.5 : 0);
      if (ny < -0.45) return 1;
      return bayer(x, y, ny > 0.5 ? 9.5 : 5.2);
    }, 3);

    // 4: Cute wiggling forepaws on chest
    for (const [ox, dir, lid] of [[-12, 1, 4], [14, -1, 5]]) {
      const py = cy + 4.8 + pawBob * dir;
      ell(cx + ox, py, 7.6, 9.4, (nx, ny, x, y) => bayer(x, y, ny > 0.4 ? 9.5 : 4.2), lid);
      ell(cx + ox - 2.2, py + 7.2, 1.4, 1.4, () => 1, lid);
      ell(cx + ox + 2.2, py + 7.2, 1.4, 1.4, () => 1, lid);
    }

    // 5: Round teddy ears & smiling plush head!
    const hx = cx + 4.6, hy = Y(22) + hop;
    ell(hx - 19, hy - 19, 9.8, 9.4, (nx, ny, x, y) => Math.hypot(nx, ny) < 0.5 ? bayer(x, y, 2.0) : bayer(x, y, 7.5), 6);
    ell(hx + 16.5, hy - 19, 9.8, 9.4, (nx, ny, x, y) => Math.hypot(nx, ny) < 0.5 ? bayer(x, y, 2.0) : bayer(x, y, 6.2), 6);
    ell(hx, hy, 26.4 + cheekBounce * 0.6, 22.6, (nx, ny, x, y) => {
      if (ny > 0.22 && Math.abs(nx - 0.1) < 0.72) return 1;
      if (ny < -0.52) return 1;
      return bayer(x, y, nx < -0.45 ? 7.0 : 4.2);
    }, 7);
    // Fluffy happy side cheeks
    ell(hx - 17.5, hy + 5.8 + cheekBounce, 9.8, 9.0, (nx, ny, x, y) => bayer(x, y, ny > 0.35 ? 6.5 : 1.5), 7);
    ell(hx + 20, hy + 5.8 + cheekBounce, 9.8, 9.0, (nx, ny, x, y) => bayer(x, y, ny > 0.35 ? 6.0 : 1.5), 7);

    // Subtle rosy cheek stipple dots!
    ell(hx - 8.5, hy + 6.2, 3.2, 2.2, (nx, ny, x, y) => bayer(x, y, 4.5), 201);
    ell(hx + 17.5, hy + 6.2, 3.2, 2.2, (nx, ny, x, y) => bayer(x, y, 4.5), 201);

    // Big cute button nose & sweet gentle quokka smile!
    ell(hx + 5.8, hy + 2.8, 4.6, 3.6, (nx, ny, x, y) => (nx < -0.2 && ny < -0.2) ? 1 : 2, 202);
    let sx0 = hx - 4.5, sy0 = hy + 11.4 - 2.6;
    for (let dx = -4; dx <= 16; dx++) {
      const u = (dx - 6) / 10.5;
      const sx = hx + dx, sy = hy + 11.4 - u * u * 2.6;
      line(sx0, sy0, sx, sy, 0.85, 2, 202);
      sx0 = sx; sy0 = sy;
    }

    // Sparkling friendly dark eyes!
    for (const ex of [hx - 8.2, hx + 15.2]) {
      const ey = hy - 3.5;
      ell(ex, ey, 3.6, 3.6, () => 2, 203);
      ell(ex - 1.1, ey - 1.1, 1.2, 1.2, () => 1, 204);
    }

    flush();
    return canvas;
  };
})();
return quokka_mono;
},
function(){
const caracal_mono = (() => {
  // カラカル 1-bit木版調　12fps・24コマ
  const S = 156;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let bx0, by0, bx1, by1;

  function reset() { ink.fill(0); part.fill(0); bx0 = S; by0 = S; bx1 = 0; by1 = 0; }
  function bayer(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const idx = iy * S + ix;
    ink[idx] = col; part[idx] = lid;
    if (ix < bx0) bx0 = ix; if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy; if (iy > by1) by1 = iy;
  }
  function tube(pts, rFn, colFn, lid) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const n = Math.max(18, Math.ceil(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const f = t * (pts.length - 1);
      const i0 = Math.min(pts.length - 2, Math.floor(f));
      const u = f - i0;
      const a = pts[i0], b = pts[i0 + 1];
      const cx = a[0] + (b[0] - a[0]) * u, cy = a[1] + (b[1] - a[1]) * u;
      const r = rFn(t), ri = Math.ceil(r), rr = r * r;
      const x0 = Math.round(cx), y0 = Math.round(cy);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) {
            const x = x0 + dx, y = y0 + dy;
            const c = colFn(t, r > 0 ? dx / r : 0, r > 0 ? dy / r : 0, x, y);
            if (c) setPx(x, y, c, lid);
          }
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, colFn, lid) {
    const rxi = Math.ceil(rx), ryi = Math.ceil(ry);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rx, ny = dy / ry;
        if (nx * nx + ny * ny <= 1) {
          const x = x0 + dx, y = y0 + dy;
          const c = colFn(nx, ny, x, y);
          if (c) setPx(x, y, c, lid);
        }
      }
    }
  }
  function line(ax, ay, bx, by, r, col, lid) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    const ri = Math.ceil(r), rr = r * r;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= rr) setPx(cx + dx, cy + dy, col, lid);
        }
      }
    }
  }
  function drawEar(bx, by, tilt, darkBack, lid) {
    for (let dy = 0; dy <= 21; dy++) {
      const u = dy / 21;
      const w = Math.max(0.8, (1 - u * 0.92) * 9.5);
      const xShift = u * tilt;
      for (let dx = -w; dx <= w; dx++) {
        const px = Math.round(bx + dx + xShift), py = Math.round(by - dy);
        let col;
        if (darkBack) col = 2;
        else if (dx < -w * 0.45) col = 2;
        else if (dx > -w * 0.1 && dy < 16) col = 1;
        else col = bayer(px, py, 6.2);
        setPx(px, py, col, lid);
      }
    }
    // Delicate sweeping curved black tassel plume off pointed ear tip!
    const tipX = bx + tilt, tipY = by - 21;
    let px0 = tipX, py0 = tipY;
    for (let k = 1; k <= 9; k++) {
      const u = k / 9;
      const tx = tipX + u * tilt * 1.15 - u * 3.8;
      const ty = tipY - k * 1.7 + u * u * 5.8;
      line(px0, py0, tx, ty, Math.max(0.75, 1.35 - u * 0.6), 2, lid);
      px0 = tx; py0 = ty;
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(S - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(S - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) out[i] = 2;
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      const r = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tailTip = Math.sin(ph) * 8.2;
    const earSwivel = Math.sin(ph * 2) * 3.0;
    const breath = Math.sin(ph) * 1.3;
    reset();

    const K = 2.15, OX = 4, OY = 16;
    const X = (v) => OX + v * K;
    const Y = (v) => OY + v * K;

    // 1: Far foreleg
    tube([[X(41), Y(47)], [X(46), Y(52)], [X(53), Y(53)]], (u) => 5.6 - u * 0.8, (u, nx, ny, x, y) => bayer(x, y, 12.5), 1);

    // 2: Long slender tail with dark tip
    tube([
      [X(21), Y(44)],
      [X(13), Y(47) + tailTip * 0.3],
      [X(7), Y(44) + tailTip]
    ], (u) => 5.2 - u * 1.1, (u, nx, ny, x, y) => u > 0.78 ? 2 : bayer(x, y, ny < 0 ? 2.5 : 6.8), 2);

    // 3: Sleek low crouched stalking feline body
    tube([
      [X(21), Y(43) + breath],
      [X(33), Y(44) + breath],
      [X(44), Y(42) + breath],
      [X(49), Y(36) + breath]
    ], (u) => {
      if (u < 0.35) return 13.4 + u * 4.2;
      if (u < 0.75) return 14.6;
      return 13.4 - (u - 0.75) * 8.5;
    }, (u, nx, ny, x, y) => {
      if (ny > 0.55) return 1;
      if (ny < -0.52) return 1;
      return bayer(x, y, 4.5 + ny * 4.2);
    }, 3);

    // 4: Tucked coiled haunch & hind leg
    ell(X(24), Y(47), 16.4, 13.4, (nx, ny, x, y) => bayer(x, y, ny < -0.35 ? 2.0 : (ny > 0.5 ? 10.0 : 5.8)), 4);
    tube([[X(25), Y(51)], [X(34), Y(53)]], () => 5.6, (u, nx, ny, x, y) => bayer(x, y, ny < 0 ? 4.5 : 10.5), 4);

    // 5: Outstretched crouched front leg & paw
    tube([[X(41), Y(45)], [X(45), Y(52)], [X(55), Y(53)]], (u) => 6.4 - u * 1.1, (u, nx, ny, x, y) => bayer(x, y, ny < -0.25 ? 1.8 : 5.5), 5);
    ell(X(56), Y(53), 6.4, 3.8, (nx, ny, x, y) => bayer(x, y, ny > 0.3 ? 9 : 4), 5);

    // 6: Fierce poised Caracal head + HUGE black-plumed ears!
    const hx = X(52), hy = Y(34) + breath;
    drawEar(hx - 6.5, hy - 10.2, -10.5 + earSwivel * 0.6, true, 6);
    ell(hx, hy, 14.6, 11.6, (nx, ny, x, y) => ny > 0.35 ? 1 : bayer(x, y, ny < -0.45 ? 1.5 : 5.0), 7);
    drawEar(hx + 2.0, hy - 10.2, 4.5 + earSwivel, false, 8);
    // Cream muzzle, dark nose, fierce white-rimmed eye
    ell(hx + 10.8, hy + 3.2, 6.8, 4.8, () => 1, 9);
    ell(hx + 15.0, hy + 1.1, 2.2, 1.6, () => 2, 201);
    line(hx + 14.8, hy + 2.7, hx + 13.0, hy + 5.5, 0.9, 2, 201);
    line(hx + 4.0, hy - 4.2, hx + 8.8, hy - 4.2, 1.3, 1, 202);
    ell(hx + 6.4, hy - 1.6, 3.4, 2.5, () => 2, 203);
    ell(hx + 6.0, hy - 1.6, 1.9, 1.6, () => 1, 204);
    setPx(hx + 6.8, hy - 1.4, 2, 205);

    flush();
    return canvas;
  };
})();
return caracal_mono;
}
]);
