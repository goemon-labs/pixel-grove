window.pixelBatch("5041-mono",[
function(){
const egg_coffee_mono = (() => {
  // ベトナムのたまごコーヒー　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function tube(x0, y0, x1, y1, r0, r1, lo, hi) {
    const flip = (y1 - y0) - (x1 - x0) > 0 ? 1 : -1;
    seg(x0, y0, x1, y1, r0, r1, (x, y, i, j, u, s) => lo + (hi - lo) * clamp(1 - Math.abs(s * flip - 0.4) / 1.1, 0, 1));
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  function scene(f) {
    const ph = f * TAU / 48;
    const wob = Math.sin(ph * 2);
    const sink = Math.round(2.5 - 2.5 * Math.cos(ph));
    part(() => {
      ell(36, 60, 27, 6, [0.35, 1]);
      ell(36, 59, 18.5, 3.2, 0.5);
    });
    part(() => {
      poly([[20, 25], [52, 25], [48, 60], [45, 62], [27, 62], [24, 60]], 0.92);
      poly([[23, 36], [49, 36], [46, 56], [26, 56]], (x, y) => (y < 39 ? 0.3 : x < 29 ? 0.22 : x > 44 || y > 50 ? B : 0.09));
      line(26.6, 41, 28.4, 53, W, 2);
      poly([[24, 57], [48, 57], [46, 60], [26, 60]], 0.66);
      line(27, 58, 35, 58, W, 2);
    });
    const top = [];
    for (let i = 0; i <= 8; i++) top.push([21 + i * 3.75, 23 - 8 * Math.sin(i / 8 * Math.PI) + 1.3 * Math.sin(i * 1.9 + ph * 2)]);
    const cream = spline(top, false, 6).concat([[51, 28], [50, 37], [44, 39 + wob], [37, 37 - wob], [30, 39 + wob], [22, 37], [21, 28]]);
    part(() => {
      poly(cream, (x, y) => clamp(0.86 - (x - 36) / 55 - (y - 25) / 40 + 0.08 * Math.sin(x * 0.7 + y * 0.9 + ph), 0.35, 1));
      path(spline([[28, 24], [34, 19 + wob], [43, 20], [44, 25], [37, 27], [34, 24], [38, 22]], false, 10), B, 1);
      path(spline([[28, 25], [34, 20 + wob], [43, 21]], false, 10), W, 2);
      path(spline([[24, 33], [31, 31 + wob], [38, 33], [47, 31]], false, 10), W, 2);
    });
    for (let k = 0; k < 6; k++) {
      const x = 24 + (k * 11) % 24, y = 30 + (k * 5) % 8;
      if ((f + k * 8) % 24 < 14) { ell(x, y, 1, 1, W); line(x + 0.4, y + 1.2, x + 1.2, y + 0.6, B); }
    }
    line(22.6, 39, 25.4, 56, W, 2);
    line(52, 27, 48, 59, B, 2);
    line(20, 27, 24, 60, B, 2);
    part(() => {
      tube(58, 7 + sink, 45, 18 + sink, 1.9, 1.4, 0.35, 1);
      ell(58.5, 8 + sink, 3.6, 3.6, [0.3, 1]);
      ell(44, 19 + sink, 2.8, 2.2, [0.4, 1]);
    });
    for (let j = 0; j < 2; j++) {
      part(() => {
        for (let k = 0; k < 12; k++) {
          const y = 14 - ((k + f / 2) % 12);
          if (k % 6 < 4 && y > 5) ell(20 + j * 10 + Math.sin(y * 0.6 + j * 2) * 2, y, 0.8, 0.8, W);
        }
      }, 1);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return egg_coffee_mono;
},
function(){
const tequila_sunrise_mono = (() => {
  // 朝焼けカクテル　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), Q = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * Q + (dx || 0), cy + (q[0] - cx) * Q + (q[1] - cy) * C + (dy || 0)]);
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  function scene(f) {
    const ph = f * TAU / 48;
    part(() => { seg(34, 40, 21, 6, 1.9, 1.9, (x, y) => ((x + y) % 7 < 3 ? W : 0.18)); });
    part(() => {
      poly([[20, 15], [50, 15], [47, 62], [44, 65], [26, 65], [23, 62]], 0.94);
      poly([[22, 20], [48, 20], [46, 59], [24, 59]], (x, y) => {
        const wave = Math.sin(x * 0.35 + ph * 2) * 1.6 + Math.sin(x * 0.8 - ph) * 0.8;
        let v = (59 - y - wave) / 37;
        for (let k = 0; k < 3; k++) {
          const t = ((f + k * 16) % 48) / 48;
          const dx = (x - (28 + k * 7 + Math.sin(t * 5 + k) * 2)) / (2.6 - t), dy = (y - (30 + t * 26)) / 7;
          if (dx * dx + dy * dy < 1) v -= 0.34 * (1 - t * 0.6);
        }
        return clamp(v * 0.92 + 0.02, 0, 0.94);
      });
      rect(22, 19, 27, 2.2, W);
      line(22, 21.6, 48, 21.6, B);
      poly([[24, 60], [46, 60], [44, 63], [26, 63]], 0.6);
      line(27, 61, 35, 61, W, 2);
    });
    const ice = (x, y, a) => {
      const dy = Math.sin(ph + a * 3) * 1.2;
      const p = rot([[x - 5, y - 5 + dy], [x + 5, y - 5 + dy], [x + 5, y + 5 + dy], [x - 5, y + 5 + dy]], x, y + dy, a);
      path(p.concat([p[0]]), B, 1);
      path([p[0], p[1]], W, 3);
      path([p[0], p[3]], W, 3);
    };
    ice(30, 26, 0.35);
    ice(40, 34, -0.3);
    line(23.4, 20, 25.4, 56, W, 3);
    line(46, 24, 44, 55, W, 1);
    line(20, 16, 23.4, 62, B, 2);
    line(50, 16, 46.8, 62, B, 2);
    part(() => {
      ell(50, 17, 11, 11, 0.34);
      ell(50, 17, 9.4, 9.4, W);
      ell(50, 17, 8, 8, 0.5);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.3;
        line(50, 17, 50 + Math.cos(a) * 8, 17 + Math.sin(a) * 8, W, 3);
      }
      ell(50, 17, 2.2, 2.2, W);
    });
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 10) % 48) / 48;
      const y = 56 - t * 34, x = 27 + (k * 7) % 18 + Math.sin(t * 9);
      ell(x, y, 1.2, 1.2, B);
      ell(x - 0.2, y - 0.2, 0.7, 0.7, W);
    }
    const d = (f % 48) / 48;
    line(48.4, 40 + d * 16, 48.4, 41.6 + d * 16, W, 3);
    if (f % 24 < 6) spark(59, 8, f % 3 === 0 ? 6 : 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return tequila_sunrise_mono;
},
function(){
const baobab_dusk_mono = (() => {
  // バオバブ並木の夕暮れ　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  function mask(x0, y0, x1, y1, r) {
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5 - O) / K, y = (j + 0.5 - O) / K;
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (x < x0 || x > x1 || y < y0 || y > y1 || dx * dx + dy * dy > r * r) base[j * S + i] = -1;
    }
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const sky = bake(() => {
    rect(5, 5, 62, 42, (x, y) => clamp(0.36 + (y - 5) / 58, 0, 0.96));
    ell(36, 43, 11.5, 11.5, W);
    ell(36, 44, 8, 8, W);
    for (const h of [[39.5, 25, 47], [43, 24, 48]]) line(h[1], h[0], h[2], h[0], 0.7, 1);
  });
  const land = bake(() => {
    rect(5, 46, 62, 21, (x, y) => clamp(0.56 - (y - 46) / 50, 0.2, 0.56));
    line(5, 46.4, 66, 46.4, B, 2);
    poly([[33, 46], [39, 46], [60, 67], [12, 67]], (x, y) => clamp(0.98 - (y - 46) / 60, 0.7, 0.98));
    path([[34, 47], [22, 66]], B, 2); path([[38, 47], [50, 66]], B, 2);
    path([[35, 47], [27, 66]], W, 2); path([[37, 47], [45, 66]], W, 2);
    for (let k = 0; k < 14; k++) {
      const x = 24 + (k * 17) % 27, y = 52 + (k * 7) % 14;
      line(x, y, x + 1.2, y, k % 2 ? W : B, 2);
    }
    const tree = (x, foot, s, side) => {
      const top = foot - 27 * s;
      const ink = s < 0.5 ? 0.3 : s < 0.8 ? 0.12 : B;
      part(() => {
        poly(spline([[x - 4.6 * s, foot], [x - 3.8 * s, foot - 8 * s], [x - 4.4 * s, foot - 18 * s], [x - 2.2 * s, top], [x + 2.2 * s, top], [x + 4.4 * s, foot - 18 * s], [x + 3.8 * s, foot - 8 * s], [x + 5 * s, foot]], true, 5), ink);
        for (const q of [[-10, -7], [-4.5, -11], [3, -12], [10, -6.5]]) {
          const ex = x + q[0] * s, ey = top + q[1] * s;
          seg(x + q[0] * s * 0.12, top + s, ex, ey, 1.5 * s, 0.7 * s, ink);
          ell(ex, ey - 0.6, 3 * s, 1.5 * s, ink);
        }
        path([[x + side * 3 * s, foot - 3 * s], [x + side * 3 * s, foot - 20 * s]], W, s > 0.5 ? 2 : 1);
      }, 0);
    };
    tree(27.5, 48, 0.38, 1);
    tree(45, 48, 0.38, -1);
    tree(20, 54, 0.62, 1);
    tree(54, 54, 0.62, -1);
    tree(10.5, 64, 0.92, 1);
    tree(62, 64, 0.92, -1);
  });
  function scene(f) {
    base.set(sky);
    const cloud = (x0, y, w, t) => {
      const x = ((x0 + f * 2) % 96 + 96) % 96 - 14;
      ell(x, y, w, 2.3, t);
      ell(x + w * 0.4, y - 1.6, w * 0.5, 2.1, t);
      ell(x - w * 0.4, y - 0.9, w * 0.35, 1.6, t);
      line(x - w * 0.65, y + 1.9, x + w * 0.65, y + 1.9, W, 2);
    };
    cloud(20, 13, 11, 0.22);
    cloud(68, 21, 9, 0.42);
    cloud(44, 30, 13, 0.55);
    for (let k = 0; k < 3; k++) {
      const x = ((f * 2 + 34 - k * 7) % 96 + 96) % 96 - 8, y = 18 + [0, 4, -4][k] + Math.round(Math.sin((f + k * 4) * TAU / 16));
      const w = (f + k * 3) % 8 < 4 ? -1.4 : 1.4;
      path([[x - 3.4, y + w], [x - 1.6, y - 0.6], [x, y + 0.4], [x + 1.6, y - 0.6], [x + 3.4, y + w]], B, 2);
    }
    for (let i = 0; i < S * S; i++) if (land[i] !== -1) base[i] = land[i];
    mask(5, 5, 66, 66, 5);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return baobab_dusk_mono;
},
function(){
const glow_shroom_forest_mono = (() => {
  // 光るキノコの幻想林　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  function mask(x0, y0, x1, y1, r) {
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5 - O) / K, y = (j + 0.5 - O) / K;
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (x < x0 || x > x1 || y < y0 || y > y1 || dx * dx + dy * dy > r * r) base[j * S + i] = -1;
    }
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const woods = bake(() => {
    rect(5, 5, 62, 62, (x, y) => clamp(0.05 + (y - 5) / 300 + 0.04 * Math.sin(x * 0.13), 0, 0.3));
    for (const t of [[13, 4], [28, 2], [47, 3], [61, 4]]) {
      seg(t[0], 4, t[0] + 1, 52, t[1] * 0.8, t[1], B);
      line(t[0] - t[1] + 1, 6, t[0] - t[1] + 2, 46, 0.34, 2);
      seg(t[0], 22, t[0] + 8, 13, 1.4, 0.6, B);
    }
    rect(5, 58, 62, 9, (x, y) => (y - 58 + Math.sin(x * 0.4) * 2 > 3 ? B : 0.16));
    for (let x = 7; x < 66; x += 4) { line(x, 60, x - 1, 56 + (x % 3), 0.7); line(x + 1, 60, x + 2, 57, 0.45); }
  });
  function scene(f) {
    base.set(woods);
    const ph = f * TAU / 48;
    const shroom = (cx, cy, rx, ry, foot, dim, beat) => {
      const glow = Math.max(0, Math.sin(ph * 2 - beat));
      const hr = rx + 3 + glow * 3, hy = ry + 3 + glow * 2;
      area(cx - hr, cy - hy, cx + hr, cy + hy, (x, y, i, j) => {
        const d = Math.pow((x - cx) / hr, 2) + Math.pow((y - cy) / hy, 2);
        if (d > 1) return null;
        const n = glow > 0.3 ? 2 : 4;
        return (i + j * 2) % (n * 2) === 0 && (j % n === 0 || glow > 0.7) ? W : null;
      });
      part(() => {
        poly(spline([[cx - rx * 0.22, cy], [cx + rx * 0.22, cy], [cx + rx * 0.18, (cy + foot) / 2], [cx + rx * 0.34, foot], [cx - rx * 0.34, foot], [cx - rx * 0.12, (cy + foot) / 2]], true, 5), (x) => (x < cx - rx * 0.04 ? W : x < cx + rx * 0.12 ? 0.82 : 0.55));
      });
      part(() => {
        ell(cx, cy + 1, rx * 0.85, ry * 0.34, 0.72);
        for (let x = cx - rx * 0.7; x < cx + rx * 0.7; x += 1.8) line(x, cy + 1.2, cx + (x - cx) * 1.15, cy + ry * 0.3 + 0.4, B);
        area(cx - rx, cy - ry, cx + rx, cy + 1, (x, y) => {
          const nx = (x - cx) / rx, ny = (y - cy - 0.5) / ry;
          if (nx * nx + ny * ny > 1) return null;
          if (ny > -0.14) return W;
          return clamp((dim ? 0.36 : 0.66) - nx * 0.4 - ny * 0.25 + glow * 0.36, 0.1, 1);
        });
        for (let k = 0; k < 5; k++) {
          const x = cx + [-0.55, -0.15, 0.35, 0.62, 0.05][k] * rx, y = cy - [0.3, 0.72, 0.55, 0.22, 0.34][k] * ry;
          const r = Math.max(0.7, rx * 0.1);
          ell(x, y, r + 0.6, r * 0.8 + 0.6, B);
          ell(x, y, r, r * 0.8, W);
        }
      });
    };
    shroom(52, 25, 11, 10, 60, true, 0);
    shroom(12, 34, 7, 7, 58, false, 1.3);
    shroom(30, 31, 18, 16, 62, false, 2.6);
    shroom(56, 48, 8, 8, 62, false, 3.9);
    shroom(44, 53, 6, 6, 63, true, 5.2);
    shroom(15, 55, 6, 6, 64, true, 4.4);
    shroom(24, 60, 3.5, 3.5, 65, false, 0.8);
    for (let k = 0; k < 18; k++) {
      const t = ((f + k * 8) % 48) / 48;
      const x = 8 + (k * 23) % 56 + Math.sin(t * TAU + k) * 3;
      const y = 8 + (((k * 17) % 56 - t * 56) % 56 + 56) % 56;
      ell(x, y, 1.2, 1.2, B);
      ell(x, y, 0.7, 0.7, W);
      if (k % 5 === 0) for (const d of [[-2, 0], [2, 0], [0, -2], [0, 2]]) line(x + d[0], y + d[1], x + d[0], y + d[1], W, 2);
    }
    mask(5, 5, 66, 66, 5);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return glow_shroom_forest_mono;
},
function(){
const witch_study_mono = (() => {
  // 魔女の調合部屋　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  function mask(x0, y0, x1, y1, r) {
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + 0.5 - O) / K, y = (j + 0.5 - O) / K;
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (x < x0 || x > x1 || y < y0 || y > y1 || dx * dx + dy * dy > r * r) base[j * S + i] = -1;
    }
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const bottle = (x, y, w, h, t) => {
    part(() => {
      if (w > 5) ell(x + w / 2 - 0.5, y - h / 2, w / 2, h / 2, t);
      else rect(x, y - h, w - 0.5, h, t);
      rect(x + Math.floor(w / 2) - 1.2, y - h - 2.6, 2.6, 3.6, 0.9);
      rect(x + Math.floor(w / 2) - 1.4, y - h - 4.2, 3, 2, 0.4);
      line(x + 1.4, y - h + 1.8, x + 1.4, y - h + 3.6, W, 2);
    });
  };
  const shelf = (x0, x1, y) => {
    part(() => {
      rect(x0, y, x1 - x0, 3.2, (px, py) => (py < y + 1.1 ? W : py > y + 2.2 ? 0.14 : 0.46));
    });
  };
  const room = bake(() => {
    rect(5, 5, 62, 62, (x, y) => {
      const row = Math.floor(y / 7), sx = (x + (row % 2) * 6) % 12;
      if (y % 7 < 0.8 || sx < 0.8) return B;
      if (y % 7 < 1.6) return 0.86;
      return (Math.floor((x + (row % 2) * 6) / 12) + row) % 3 === 0 ? 0.5 : 0.64;
    });
    rect(5, 5, 62, 5.4, (x, y) => (y < 6.2 ? W : y > 9.2 ? B : Math.sin(x * 0.5 + y * 2.6) > 0.8 ? 0.2 : 0.55));
    shelf(5, 27, 36); shelf(45, 67, 36);
    bottle(7, 36, 7, 7, 0.55); bottle(15, 36, 4, 8, 0.88); bottle(20, 36, 6, 6, 0.3);
    bottle(46, 36, 6, 6, 0.75); bottle(54, 36, 4, 9, 0.9); bottle(59, 36, 7, 7, 0.5);
    shelf(29, 43, 24);
    bottle(30, 24, 6, 6, 0.35); bottle(37, 24, 4, 7, 0.82);
    rect(5, 60, 62, 7, (x, y) => (y < 61.2 ? W : (x + (y > 63.5 ? 8 : 0)) % 16 < 0.8 || (y > 63 && y < 64) ? B : 0.36));
  });
  function scene(f) {
    base.set(room);
    const ph = f * TAU / 48;
    const herb = (x, len, k) => {
      const sw = Math.sin(ph + k) * 1.4;
      line(x, 10, x + sw * 0.4, 14, W, 2);
      part(() => {
        for (let i = -3; i <= 3; i += 2) {
          const ex = x + sw + i * 1.7, ey = 15 + len - Math.abs(i);
          line(x + sw * 0.4, 14, ex, ey, B, 2);
          for (const u of [0.55, 1]) ell(x + sw * 0.4 + (ex - x - sw * 0.4) * u, 14 + (ey - 14) * u, 1.4, 1.9, k % 2 ? 0.3 : 0.92);
        }
        seg(x, 13, x + sw, 14 + len, 1, 0.6, 0.2);
        if (k === 1 || k === 3) for (let i = -2; i <= 2; i += 2) ell(x + sw + i * 1.6, 13 + len - Math.abs(i), 1.6, 1.6, [0.3, 1]);
        rect(x - 1.4 + sw * 0.4, 13, 3.2, 1.8, W);
      });
    };
    herb(12, 10, 1); herb(23, 8, 2); herb(50, 8, 3); herb(61, 10, 4);
    const candle = (x, y, k) => {
      const fl = [0, 1, 1, 0, -1, 0, 1, -1][(f + k) % 8];
      area(x - 6, y - 14, x + 8, y + 1, (px, py, i, j) => {
        const d = (px - x - 1.5) * (px - x - 1.5) + (py - y + 5) * (py - y + 5);
        return d < 36 + fl * 7 && (i + j * 2) % 5 === 0 ? W : null;
      });
      part(() => {
        rect(x, y, 3.2, 60 - y, (px) => (px < x + 1.8 ? W : 0.7));
        rect(x - 1.2, 58.6, 5.6, 2.2, 0.55);
      });
      part(() => {
        poly([[x - 0.6, y - 2], [x + 1.6 + fl, y - 9 - (k % 2)], [x + 3.8, y - 2], [x + 1.6, y]], W);
        ell(x + 1.6, y - 2.4, 0.8, 1.4, 0.3);
      });
    };
    candle(8.6, 48, 0); candle(60, 45, 3);
    part(() => {
      for (let k = 0; k < 4; k++) {
        const x = 26 + k * 7, hgt = 4 + ((f + k * 3) % 6 < 3 ? 2 : 0);
        poly([[x - 3, 64], [x, 62 - hgt], [x + 3, 64]], W);
        poly([[x - 1.4, 64], [x, 64.6 - hgt], [x + 1.4, 64]], 0.5);
      }
    }, 1);
    part(() => {
      ell(36, 49, 19, 13, [0, 0.2]);
      rect(23, 59, 4, 4, 0.1); rect(45, 59, 4, 4, 0.1);
      ell(36, 40, 18, 4.8, [0.1, 0.7]);
      ell(36, 40.5, 15.2, 3.2, B);
      ell(36, 40.8, 14.4, 2.6, 0.72);
      ell(33, 40.8, 9, 1.6, 0.92);
      path(spline([[20, 48], [28, 52], [36, 53], [44, 52], [52, 48]], false, 8), W, 2);
      for (const q of [[24, 51.4], [36, 54.2], [48, 51.4]]) ell(q[0], q[1], 0.9, 0.9, W);
      path(spline([[20.5, 48], [22.5, 44.4], [28, 43]], false, 8), W, 3);
    });
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 6) % 24) / 24;
      const x = 25 + (k * 9) % 23 + Math.sin(t * 6 + k) * 1.5, y = 40 - t * 13;
      const r = k % 3 === 0 ? 2.5 : 1.7;
      if (t < 0.75) part(() => { ell(x, y, r, r, [0.5, 1]); ell(x - 0.6, y - 0.7, 0.55, 0.55, W); }, 2);
      else for (const d of [[-2, -1], [2, -1], [0, -3], [-2, 2], [2, 2]]) line(x + d[0], y + d[1], x + d[0], y + d[1], W, 2);
    }
    mask(5, 5, 66, 66, 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return witch_study_mono;
},
function(){
const rainbow_mountain_mono = (() => {
  // 虹色の縞模様の山　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const ridge = [[5, 56], [10, 47], [15, 43], [21, 30], [25, 31], [33, 17], [37, 14], [41, 20], [46, 24], [50, 33], [56, 35], [61, 47], [66, 56]];
  const rocks = [[11, 61, 5, 3], [23, 64, 4, 2.4], [52, 63, 6, 3], [62, 60, 3.5, 2.6]];
  function scene(f) {
    const ph = f * TAU / 48;
    const hot = Math.floor(f / 8) % 6;
    const shadowX = ((f * 2) % 96) - 12;
    part(() => {
      poly(ridge.concat([[64, 61], [56, 64], [36, 65], [16, 64], [7, 61]]), (x, y, i, j) => {
        const v = y + (x - 36) * 0.55 + Math.sin(x * 0.24 + y * 0.09) * 2.4;
        const idx = ((Math.floor((v + 40) / 6) % 6) + 6) % 6;
        const at = (v + 40) % 6;
        if (at < 0.75) return B;
        const spur = x - 37 - (y - 14) * 0.18 - Math.sin(y * 0.33) * 2.5;
        const gully = Math.sin((x - 36) * 0.9 / (1 + (y - 14) * 0.045) + Math.sin(y * 0.4) * 0.5);
        const sx = x - shadowX + (y - 40) * 0.3, sy = y - 36;
        const shade = (spur < 0 ? 0 : 0.16) + (gully < -0.9 ? 0.2 : 0) + (sx * sx / 190 + sy * sy / 300 < 1 ? 0.24 : 0);
        if (idx === hot) return shade > 0.3 ? 0.75 : (i + j) % 8 === 0 && shade > 0 ? 0 : W;
        let tone;
        if (idx === 0) tone = 0.3;
        else if (idx === 1) tone = 0.94;
        else if (idx === 2) tone = (i + j) % 6 < 3 ? 0.2 : 0.95;
        else if (idx === 3) tone = 0.56;
        else if (idx === 4) tone = (i % 4 === 0 && j % 4 === 0) || (i % 4 === 2 && j % 4 === 2) ? 0 : 0.97;
        else tone = 0.72;
        return clamp(tone - shade, 0, 1);
      });
      path(ridge.slice(0, 7).map((q) => [q[0] + 0.6, q[1] + 1.2]), W, 2);
    });
    for (const q of rocks) {
      part(() => {
        ell(q[0], q[1], q[2], q[3], [0.12, 0.95]);
      });
    }
    const cloud = (x0, y, s) => {
      const x = x0 + Math.sin(ph + x0) * 2;
      part(() => {
        ell(x, y, 8 * s, 3.4 * s, W);
        ell(x - 1, y - 2.5 * s, 4.4 * s, 3.6 * s, W);
        ell(x + 5 * s, y - s, 3.6 * s, 2.8 * s, W);
        rect(x - 7 * s, y + 1, 14 * s, 2.2, 0.62);
      });
    };
    cloud(17, 17, 1);
    cloud(54, 13, 0.85);
    if (f % 16 < 5) spark(37, 9, f % 16 === 2 ? 6 : 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return rainbow_mountain_mono;
},
function(){
const chain_platform_mono = (() => {
  // 鎖で吊られた足場　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function rot(p, cx, cy, a, dx, dy) {
    const C = Math.cos(a), Q = Math.sin(a);
    return p.map((q) => [cx + (q[0] - cx) * C - (q[1] - cy) * Q + (dx || 0), cy + (q[0] - cx) * Q + (q[1] - cy) * C + (dy || 0)]);
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  function scene(f) {
    const ph = f * TAU / 48;
    const a = 0.1 * Math.sin(ph);
    const P = (x, y) => rot([[36 + x, 8 + y]], 36, 8, a)[0];
    const top = P(0, 0);
    const BL = P(-14, 33), BR = P(14, 33), FL = P(-22, 45), FR = P(22, 45);
    const down = (q, h) => [q[0] - Math.sin(a) * h, q[1] + h];
    const mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const chain = (to, dim) => {
      const dx = to[0] - top[0], dy = to[1] - top[1], len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len, n = Math.round(len / 5.4);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.6) * len / n;
        const cx = top[0] + ux * t, cy = top[1] + uy * t;
        part(() => {
          if (k % 2 === 0) {
            seg(cx - ux * 1.8, cy - uy * 1.8, cx + ux * 1.8, cy + uy * 1.8, 2.5, 2.5, dim ? 0.55 : 0.9);
            seg(cx - ux * 1.3, cy - uy * 1.3, cx + ux * 1.3, cy + uy * 1.3, 0.9, 0.9, B);
            line(cx - 1.7, cy - 0.8, cx - 1.2, cy - 1.4, W, 2);
          } else {
            seg(cx - ux * 2.8, cy - uy * 2.8, cx + ux * 2.8, cy + uy * 2.8, 1.2, 1.2, dim ? 0.6 : W);
          }
        }, 1);
      }
    };
    const staple = (q) => {
      part(() => {
        ell(q[0], q[1], 3.4, 2.5, [0.1, 0.9]);
        ell(q[0], q[1], 1, 0.8, B);
      });
    };
    const speck = (t, m) => (x, y, i, j) => {
      const n = Math.sin((i - Math.round(a * 60)) * 12.9898 + j * 78.233) * 43758.5453;
      const r = n - Math.floor(n);
      return r > 1 - m ? B : r < m ? W : t;
    };
    part(() => {
      poly([FL, FR, down(FR, 10), down(FL, 10)], speck(0.3, 0.05));
      poly([BL, BR, FR, FL], speck(0.78, 0.04));
      path([FL, FR], W, 3);
      path([down(FL, 1.4), down(FR, 1.4)], B, 1);
      for (const t of [0.34, 0.68]) {
        path([mid(BL, BR, t), mid(FL, FR, t)], B, 1);
        path([down(mid(FL, FR, t), 2), down(mid(FL, FR, t), 10)], B, 2);
      }
      path([mid(BL, FL, 0.5), mid(BR, FR, 0.5)], B, 1);
      path([down(mid(FL, FR, 0.34), 6), down(mid(FL, FR, 0.68), 6)], B, 2);
      path([mid(BL, FR, 0.45), mid(BL, FR, 0.56), mid(BR, FR, 0.62)], B, 1);
    });
    staple(BL); staple(BR);
    chain(BL, true); chain(BR, true);
    for (const q of [mid(FL, FR, 0.18), mid(FL, FR, 0.55), mid(FL, FR, 0.86), mid(BL, BR, 0.42)]) {
      part(() => {
        ell(q[0], q[1], 3.8, 1.7, 0.28);
        ell(q[0] - 1, q[1] - 0.5, 1.7, 0.8, 0.8);
        line(q[0] - 1, q[1] + 1, q[0] - 1, q[1] + 4, 0.2, 2);
        line(q[0] + 2, q[1] + 1, q[0] + 2, q[1] + 2.4, 0.2, 2);
      }, 1);
    }
    staple(FL); staple(FR);
    chain(FL); chain(FR);
    part(() => {
      ell(top[0], top[1], 4.6, 4.6, [0.08, 0.95]);
      ell(top[0], top[1], 1.7, 1.7, B);
      ell(top[0] - 2, top[1] - 2, 0.8, 0.8, W);
    });
    if (Math.abs(Math.sin(ph)) > 0.88) {
      const s = Math.sin(ph) > 0 ? 1 : -1;
      const x = top[0] + s * 8, y = top[1] + 3;
      line(x, y, x + s * 3, y - 2.4, B, 3);
      line(x + s, y + 3, x + s * 5, y + 3, B, 3);
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 17) % 48) / 16;
      if (t > 1) continue;
      part(() => { ell([17, 33, 55][k], 58 + t * t * 6, 1.4, 1.4, 0.7); }, 1);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return chain_platform_mono;
},
function(){
const nixie_clock_mono = (() => {
  // ニキシー管時計　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const GL = [
    [[1, 0], [4, 0], [5, 2], [5, 10], [4, 12], [1, 12], [0, 10], [0, 2], [1, 0]],
    [[1, 2], [3, 0], [3, 12]],
    [[0, 2], [1, 0], [4, 0], [5, 2], [5, 4], [0, 12], [5, 12]],
    [[0, 0], [5, 0], [2, 5], [4, 5], [5, 7], [5, 10], [4, 12], [1, 12], [0, 10]],
    [[4, 12], [4, 0], [0, 8], [5, 8]],
    [[5, 0], [0, 0], [0, 5], [4, 5], [5, 7], [5, 10], [4, 12], [0, 12]],
    [[5, 1], [4, 0], [1, 0], [0, 2], [0, 10], [1, 12], [4, 12], [5, 10], [5, 7], [4, 6], [0, 6]],
    [[0, 0], [5, 0], [2, 12]],
    [[1, 0], [4, 0], [5, 2], [4, 5], [1, 5], [0, 2], [1, 0], [1, 5], [0, 8], [0, 10], [1, 12], [4, 12], [5, 10], [5, 8], [4, 5]],
    [[5, 4], [4, 6], [1, 6], [0, 4], [0, 2], [1, 0], [4, 0], [5, 2], [5, 8], [3, 12]]
  ];
  const sets = [[1, 0], [2, 9], [4, 3], [7, 8]];
  const stand = bake(() => {
    part(() => {
      poly([[9, 45], [63, 45], [66, 50], [6, 50]], 0.72);
      line(9, 45.4, 63, 45.4, W, 2);
      rect(6, 50, 61, 12, (x, y) => (y < 51.2 ? W : y > 60 ? 0.08 : (y + Math.sin(x * 0.2) * 2) % 4 < 0.9 ? 0.18 : x < 9 ? 0.72 : 0.44));
      rect(9, 62, 8, 3, 0.12); rect(55, 62, 8, 3, 0.12);
    });
  });
  function scene(f) {
    base.set(stand);
    part(() => {
      rect(24, 52.6, 24, 6.8, (x, y) => (y < 53.8 ? W : 0.86));
      for (let i = 0; i < 4; i++) {
        const x = 27.4 + i * 5;
        ell(x + 1.4, 56.2, 1.7, 1.7, B);
        if ((f + i * 12) % 48 < 24) ell(x + 1.4, 56.2, 0.9, 0.9, W);
      }
    });
    for (const x of [14, 57]) {
      part(() => {
        ell(x, 56, 3.6, 3.6, [0.08, 0.95]);
        line(x, 53.4, x, 55.6, W, 2);
      });
    }
    for (let k = 0; k < 4; k++) {
      const x = 8 + k * 15;
      const since = (f - k * 6 + 48) % 24;
      const d = sets[k][Math.floor((f - k * 6 + 48) / 24) % 2];
      part(() => {
        rect(x, 17, 12, 27, B);
        ell(x + 6, 17, 6, 7.2, B);
        rect(x + 4, 6.6, 4, 5, (px) => (px < x + 5.6 ? W : 0.45));
        for (let y = 16; y < 41; y += 4) for (let px = x + 2; px < x + 10.5; px += 2) line(px, y, px, y, 0.55);
      });
      const q = GL[d].map((v) => [x + 3.4 + v[0], 22 + v[1]]);
      path(q, 0.5, 6);
      path(q, B, 4);
      path(q, W, since < 2 ? 1 : (f + k * 5) % 12 < 6 ? 3 : 2);
      line(x + 1.3, 17, x + 1.3, 38, W, 2);
      path([[x + 1.8, 13.6], [x + 3, 11.8], [x + 4.6, 11]], W, 2);
      line(x + 10.6, 19, x + 10.6, 35, 0.5);
      part(() => {
        rect(x - 1, 41.6, 14, 4.4, (px, py) => (py < 42.8 ? W : px > x + 9 ? 0.25 : 0.62));
      });
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return nixie_clock_mono;
},
function(){
const telegraph_key_mono = (() => {
  // モールス電鍵　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function tube(x0, y0, x1, y1, r0, r1, lo, hi) {
    const flip = (y1 - y0) - (x1 - x0) > 0 ? 1 : -1;
    seg(x0, y0, x1, y1, r0, r1, (x, y, i, j, u, s) => lo + (hi - lo) * clamp(1 - Math.abs(s * flip - 0.4) / 1.1, 0, 1));
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  function spline(p, closed, step) {
    const n = p.length, res = [], m = step || 8;
    const at = (i) => p[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < m; s++) {
        const t = s / m, t2 = t * t, t3 = t2 * t;
        res.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    if (!closed) res.push(p[n - 1]);
    return res;
  }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const wire = spline([[14, 53], [8, 46], [7, 32], [10, 18], [20, 10], [34, 9], [48, 11], [60, 8], [64, 14]], false, 16);
  const marks = [[0, 3], [6, 3], [12, 9], [24, 3], [30, 9], [42, 3]];
  const bench = bake(() => {
    part(() => {
      for (let i = 1; i < wire.length; i++) seg(wire[i - 1][0], wire[i - 1][1], wire[i][0], wire[i][1], 1.3, 1.3, 0.32);
      path(wire.map((v) => [v[0], v[1] - 0.7]), W, 1, true);
    });
    part(() => {
      poly([[13, 45], [60, 45], [66, 54], [7, 54]], (x, y) => (y < 46.4 ? W : 0.46));
      rect(7, 54, 60, 9, (x, y) => (y < 55.2 ? 0.8 : y > 60.5 ? B : x < 10 ? 0.5 : 0.2));
      line(12, 57.6, 30, 57.6, 0.6, 2);
    });
  });
  const stud = (x, y, h) => {
    part(() => {
      rect(x - 3, y - h, 7, h, (px) => (px < x - 1.6 ? 0.55 : px < x ? W : px < x + 2 ? 0.6 : 0.2));
      rect(x - 4, y - 2, 9, 3, (px) => (px < x ? 0.8 : 0.3));
      ell(x, y - h, 3.6, 2.1, [0.45, 1]);
    });
  };
  function scene(f) {
    base.set(bench);
    let down = false;
    for (const m of marks) if (f >= m[0] && f < m[0] + m[1]) down = true;
    const dy = down ? 4 : 0;
    stud(14, 52, 6);
    stud(56, 51, 3);
    part(() => {
      for (let y = 34 + dy / 2; y < 48; y += 3) seg(38.6, y + 1.4, 43.4, y, 0.8, 0.8, 0.88);
    }, 2);
    stud(28, 51, 15);
    const Y = (x) => 33 + (x - 29) * dy / 27;
    part(() => { tube(12, Y(12), 56, Y(56), 2.8, 2.8, 0.25, 1); });
    part(() => {
      tube(17, Y(17) - 6, 17, Y(17) + 6, 1.8, 1.8, 0.2, 1);
      ell(17, Y(17) - 7, 3, 2.4, [0.4, 1]);
      ell(29, 34, 4.4, 4.4, [0.2, 1]);
      ell(29, 34, 1.6, 1.6, B);
    });
    const ky = Y(54);
    part(() => {
      tube(54, ky - 7, 54, ky - 1, 2.2, 2.6, 0.2, 1);
      ell(54, ky - 8, 9, 3.6, [0.02, 0.4]);
      ell(54, ky - 11, 7, 4.6, [0.02, 0.6]);
      line(49.6, ky - 12, 51.4, ky - 13.8, W, 3);
    });
    if (down) {
      const t = marks.filter((m) => f >= m[0]).pop();
      if (f - t[0] < 2) spark(56, 46, 5);
    }
    for (const m of marks) {
      const age = (f - m[0] + 48) % 48;
      if (age >= 24) continue;
      const head = Math.round(age / 24 * (wire.length - 1));
      const len = m[1] > 3 ? 12 : 1;
      part(() => {
        for (let i = Math.max(0, head - len); i <= head; i++) ell(wire[i][0], wire[i][1], 1.7, 1.7, W);
      }, 2);
    }
    if (f % 24 < 6) spark(64, 14, 6);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return telegraph_key_mono;
},
function(){
const tlr_camera_mono = (() => {
  // 二眼レフカメラ　1bit 12fps 48コマ
  const S = 156, K = 2.08, O = 3.1, TAU = Math.PI * 2;
  const BK = 0xff1a1010, WH = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const base = new Float32Array(S * S).fill(-1), tmp = new Float32Array(S * S).fill(-1);
  let G = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const post = [];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dev = (v) => Math.floor(O + v * K);

  function set(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    G[y * S + x] = v;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn, clip) {
    const xa = Math.max(1, dev(x0)), xb = Math.min(S - 2, dev(x1) + 1);
    const ya = Math.max(1, dev(y0)), yb = Math.min(S - 2, dev(y1) + 1);
    const isF = typeof fn === "function";
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      for (let i = xa; i <= xb; i++) {
        const x = (i + 0.5 - O) / K;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        if (clip && G[j * S + i] === -1) continue;
        const v = isF ? fn(x, y, i, j) : fn;
        if (v !== null) set(i, j, v);
      }
    }
  }
  const val = (t, x, y, i, j) => (typeof t === "function" ? t(x, y, i, j) : t);
  function rect(x, y, w, h, t, clip) { area(x, y, x + w, y + h, t, clip); }
  function ell(cx, cy, rx, ry, t, clip) {
    const sh = Array.isArray(t);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (!sh) return val(t, x, y, i, j);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return t[0] + (t[1] - t[0]) * clamp((v + 0.45) / 1.35, 0, 1);
    }, clip);
  }
  function poly(p, t, clip) {
    let b = 999, f = -999;
    for (const q of p) { b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const isF = typeof t === "function", xs = [];
    const ya = Math.max(1, dev(b)), yb = Math.min(S - 2, dev(f) + 1);
    for (let j = ya; j <= yb; j++) {
      const y = (j + 0.5 - O) / K;
      xs.length = 0;
      for (let n = 0, m = p.length - 1; n < p.length; m = n++) {
        const u = p[n], v = p[m];
        if ((u[1] > y) !== (v[1] > y)) xs.push((v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((c, d) => c - d);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(O + xs[k] * K - 0.5)), xb = Math.min(S - 2, Math.floor(O + xs[k + 1] * K - 0.5));
        for (let i = xa; i <= xb; i++) {
          if (clip && G[j * S + i] === -1) continue;
          const v = isF ? t((i + 0.5 - O) / K, y, i, j) : t;
          if (v !== null) set(i, j, v);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, t, clip) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, i, j) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const px = x - x0 - u * dx, py = y - y0 - u * dy, r = r0 + (r1 - r0) * u;
      if (px * px + py * py > r * r) return null;
      return typeof t === "function" ? t(x, y, i, j, u, (px * -dy + py * dx) / len / r) : t;
    }, clip);
  }
  function line(x0, y0, x1, y1, t, w, clip) {
    const ax = O + x0 * K, ay = O + y0 * K, ex = O + x1 * K, ey = O + y1 * K, k = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    for (let s = 0; s <= n; s++) {
      const cx = Math.round(ax + (ex - ax) * s / n - k / 2), cy = Math.round(ay + (ey - ay) * s / n - k / 2);
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) {
        if (clip && G[(cy + b) * S + cx + a] === -1) continue;
        set(cx + a, cy + b, t);
      }
    }
  }
  function path(p, t, w, clip) { for (let k = 1; k < p.length; k++) line(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], t, w, clip); }
  const offs = {};
  function disc(r) {
    if (offs[r]) return offs[r];
    const o = [];
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) o.push([x, y]);
    return (offs[r] = o);
  }
  function solo(fn) {
    tmp.fill(-1); G = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    G = base;
  }
  function part(fn, th) {
    solo(fn);
    const r = th === undefined ? 2 : th, o = r ? disc(r) : null;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      const i = y * S + x, v = tmp[i];
      if (v === -1) continue;
      if (o && (tmp[i - 1] === -1 || tmp[i + 1] === -1 || tmp[i - S] === -1 || tmp[i + S] === -1)) {
        for (const d of o) {
          const j = i + d[1] * S + d[0];
          if (j >= 0 && j < S * S && tmp[j] === -1 && base[j] !== -1) base[j] = B;
        }
      }
      base[i] = v;
    }
  }
  function bake(fn) { base.fill(-1); G = base; fn(); return base.slice(); }
  function spark(x, y, r) {
    const i = dev(x), j = dev(y);
    if (r < 1) return;
    for (let k = -r - 1; k <= r + 1; k++) post.push([i + k, j - 1, BK], [i + k, j + 1, BK], [i - 1, j + k, BK], [i + 1, j + k, BK]);
    post.push([i - r - 1, j, BK], [i + r + 1, j, BK], [i, j - r - 1, BK], [i, j + r + 1, BK]);
    for (let k = -r; k <= r; k++) post.push([i + k, j, WH], [i, j + k, WH]);
  }
  const RIM = disc(2);
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, v = base[i];
      if (v === -1) continue;
      out[i] = v === B ? BK : v === W ? WH : v * 64 > BM[(y & 7) * 8 + (x & 7)] + 0.5 ? WH : BK;
      if (base[i - 1] === -1 || base[i + 1] === -1 || base[i - S] === -1 || base[i + S] === -1) {
        for (const d of RIM) {
          const xx = x + d[0], yy = y + d[1];
          if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && base[yy * S + xx] === -1) out[yy * S + xx] = BK;
        }
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }
  const N = 48;
  const leather = (x, y, i, j) => (x < 19 ? 0.5 : x > 50 ? 0.05 : (i * 3 + j * 5) % 11 === 0 || (i * 7 + j * 2) % 17 === 0 ? 0.55 : 0.14);
  const body = bake(() => {
    part(() => {
      poly([[22, 16], [20, 6], [27, 5], [27, 16]], 0.7);
      poly([[45, 16], [52, 6], [45, 5]], 0.3);
      poly([[26, 5], [46, 5], [44, 16], [28, 16]], B);
      rect(29, 8, 14, 7, (x, y) => ((x - y + 40) % 13 < 2.4 ? W : y < 11 ? 0.72 : 0.4));
      line(20, 6, 27, 5, W, 2); line(45, 5, 52, 6, 0.7, 2); line(27, 5, 45, 5, W, 2);
    });
    part(() => {
      seg(14, 23, 9, 30, 1.7, 1.7, 0.4); seg(9, 30, 10, 48, 1.7, 1.7, 0.6); seg(10, 48, 15, 55, 1.7, 1.7, 0.4);
      path([[14, 23], [9.4, 30], [10, 48], [14.6, 54.6]], W, 1);
      ell(15, 22, 2.5, 2.5, [0.3, 1]);
    });
    part(() => {
      rect(16, 17, 38, 48, leather);
      rect(16, 15, 38, 6, (x, y) => (y < 16.2 ? W : y > 19 ? 0.56 : 0.86));
      rect(16, 60, 38, 5, (x, y) => (y < 61.2 ? W : y > 63 ? 0.3 : 0.66));
    });
    part(() => {
      poly([[25, 19], [45, 19], [48, 25], [48, 57], [44, 61], [26, 61], [22, 57], [22, 25]], (x) => (x < 25 ? W : x > 45 ? 0.5 : 0.82));
    });
  });
  function scene(f) {
    base.set(body);
    const ph = f * TAU / 48;
    const lens = (cx, cy, r, k) => {
      part(() => {
        ell(cx, cy, r, r, [0.2, 1]);
        ell(cx, cy, r - 1.8, r - 1.8, B);
        for (let i = 0; i < 16; i++) {
          const a = i * TAU / 16 + ph * k;
          if (i % 2) ell(cx + Math.cos(a) * (r - 2.6), cy + Math.sin(a) * (r - 2.6), 0.55, 0.55, W);
        }
        ell(cx, cy, r - 3.6, r - 3.6, [0.02, 0.62]);
        ell(cx + 1.5, cy + 1.5, r * 0.2, r * 0.2, B);
        const a = -2.3 + Math.sin(ph + k) * 0.5;
        const gx = cx + Math.cos(a) * (r - 5.4), gy = cy + Math.sin(a) * (r - 5.4);
        ell(gx, gy, 1.5, 1.5, W);
        ell(cx - Math.cos(a) * (r - 5), cy - Math.sin(a) * (r - 5), 0.8, 0.8, W);
      });
    };
    lens(35, 29, 9.2, 1);
    lens(35, 48, 11.6, -1);
    for (const y of [24, 56]) ell(19, y, 1.1, 1.1, W);
    part(() => { ell(19, 40, 2.8, 2.8, [0.2, 1]); });
    part(() => {
      rect(54, 32, 4, 16, (x, y) => (y < 35 ? W : x > 55.6 ? 0.25 : 0.55));
      ell(58, 40, 5, 6, [0.15, 0.9]);
    });
    const a = f * TAU / 24;
    const hx = 58 + Math.cos(a) * 5, hy = 40 + Math.sin(a) * 9;
    part(() => {
      seg(58, 40, hx, hy, 1.8, 1.5, 0.92);
      ell(hx, hy, 2.9, 2.9, [0.1, 0.85]);
    });
    ell(58, 40, 1.1, 1.1, B);
    const sh = f % 24;
    if (sh < 6) spark(31, 44, sh < 3 ? 4 + sh * 2 : 14 - sh * 2);
    else if (sh >= 12 && sh < 17) spark(31, 26, sh === 14 ? 6 : 4);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    base.fill(-1);
    post.length = 0;
    G = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return tlr_camera_mono;
}
]);
