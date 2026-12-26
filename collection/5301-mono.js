window.pixelBatch("5301-mono",[
function(){
const color_vision_plate_mono = (() => {
  // 色覚検査の点描図　12fps・48コマ
  const N = 48, K = 2.2, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  const FLY = ["....#...#....", ".....#.#.....", "..##..#..##..", ".####.#.####.", ".###########.", "..#########..", "....#####....", "..###.#.###..", "..###.#.###..", "...#.....#..."];
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const DOTS = [];
  for (let j = -3; j <= 13; j++) for (let i = -3; i <= 15; i++) {
    const x = 10 + i * 4, y = 16 + j * 4, k = (j + 5) * 23 + i + 5;
    if (Math.hypot(x - 34, y - 34) <= 27) DOTS.push({ x, y, fly: !!FLY[j] && FLY[j][i] === "#", a: rnd(k), b: rnd(k + 500), c: rnd(k + 900) });
  }
  const dotAt = (x, y, r, d) => {
    ell(x, y, r, r, B);
    ell(x, y, r - 0.55, r - 0.55, d >= 1 ? B : ball(d));
    if (d >= 0.9) dot(x - r * 0.35, y - r * 0.4, W, 2);
  };
  const bg = bake(() => {
    ell(34, 34, 30.5, 30.5, B);
    ell(34, 34, 29.4, 29.4, (lx, ly, px, py, u, v) => u * u + v * v > 0.86 && u + v > 0.1 ? T(0.3, px, py) : W);
    for (const d of DOTS) if (!d.fly) dotAt(d.x, d.y, d.c > 0.45 ? 1.9 : 1.45, d.b < 0.34 ? 0.12 : d.b < 0.7 ? 0.3 : 0.46);
    for (let k = 0; k < 90; k++) {
      const a = rnd(k + 40) * TAU, r = Math.sqrt(rnd(k + 70)) * 28;
      const x = 8 + Math.floor((26 + Math.cos(a) * r) / 4) * 4, y = 14 + Math.floor((26 + Math.sin(a) * r) / 4) * 4;
      if (Math.hypot(x - 34, y - 34) < 28.5) dot(x, y, B, rnd(k) < 0.5 ? 2 : 3);
    }
  });
  function scene(f, t) {
    g.set(bg);
    const reveal = 0.5 + 0.5 * Math.cos(t * TAU);
    for (const d of DOTS) {
      if (!d.fly) continue;
      const on = d.a * 0.8 < reveal + 0.15;
      dotAt(d.x, d.y, 1.95, on ? 0.95 : d.b < 0.5 ? 0.18 : 0.4);
    }
    DOTS.forEach((d, i) => {
      const k = (f + Math.floor(d.a * 48)) % 48;
      if (i % 9 === 0 && k < 6) spark(d.x, d.y, k < 2 || k > 3 ? 1.5 : 2.6);
    });
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return color_vision_plate_mono;
},
function(){
const organ_cooler_mono = (() => {
  // 臓器搬送の保冷箱　12fps・48コマ
  const N = 48, K = 2.08, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  const base = bake(() => {
    part(() => {
      const p = cyl(0.68);
      tube(21, 24, 23, 12, 3, 3, p);
      tube(23, 12, 45, 12, 3, 3, p);
      tube(45, 12, 47, 24, 3, 3, p);
      for (let x = 27; x <= 41; x += 2) line(x, 9.6, x, 14.4, B, 2);
      box(28, 10, 12, 1, W);
    });
    part(() => {
      rbox(9, 30, 50, 29, 4, bevel(0.05));
      line(11, 53, 56, 53, B, 2);
      box(10, 54, 48, 4, tone(0.3));
      for (let x = 14; x < 22; x += 2) line(x, 45, x, 51, B, 1);
      for (const p of [[12, 34], [55, 34], [12, 50], [55, 50]]) { ell(p[0], p[1], 1, 1, B); dot(p[0] - 0.3, p[1] - 0.3, W, 1); }
    });
    for (const x of [13, 47]) part(() => { rbox(x, 58.5, 8, 3, 1, tone(0.82)); });
    part(() => {
      rbox(7, 21, 54, 11, 4, bevel(0.08));
      line(10, 29, 57, 29, B, 2);
      line(12, 23.5, 36, 23.5, W, 2);
      for (let x = 22; x < 48; x += 4) line(x, 26, x + 1.5, 26, B, 2);
    });
    for (const lx of [13, 49]) part(() => { rbox(lx, 27, 6, 9, 1, cyl(0.4)); box(lx + 1.5, 30.5, 3, 4, B); dot(lx + 2.5, 31, W, 2); });
    part(() => {
      const cross = [[22, 36], [31, 36], [31, 41], [36, 41], [36, 50], [31, 50], [31, 55], [22, 55], [22, 50], [17, 50], [17, 41], [22, 41]];
      poly(cross.map(p => [p[0] - 0.5, p[1] - 0.5]), B);
      poly([[23, 37], [29, 37], [29, 42], [34, 42], [34, 48], [29, 48], [29, 53], [23, 53], [23, 48], [18, 48], [18, 42], [23, 42]].map(p => [p[0], p[1]]), tone(0.62));
      line(23.2, 37.2, 28.8, 37.2, W, 2); line(18.2, 42.2, 22, 42.2, W, 2); line(23.2, 37.2, 23.2, 41, W, 2);
    });
    part(() => {
      rbox(40, 37, 15, 17, 2, tone(0.55));
      box(42, 39, 11, 7, B);
    });
  });
  function scene(f, t) {
    g.set(base);
    const on = (f % 16) < 9;
    for (let k = 0; k < 3; k++) box(43 + k * 3, 41, 2, on || k < 1 ? 4 : 2, on ? tone(0.08) : tone(0.5));
    ell(47.5, 49.5, 3.4, 3.4, B);
    ell(47.5, 49.5, 2.5, 2.5, on ? W : tone(0.75));
    if (on) { dot(47.5, 49.5, B, 3); for (let a = 0; a < 8; a++) line(47.5 + Math.cos(a * TAU / 8) * 4.2, 49.5 + Math.sin(a * TAU / 8) * 4.2, 47.5 + Math.cos(a * TAU / 8) * 6, 49.5 + Math.sin(a * TAU / 8) * 6, W, 2); }
    for (let k = 0; k < 10; k++) {
      const q = (t * 2 + k / 10) % 1, side = k % 2 ? 1 : -1;
      const x = 34 + side * (22 + q * 7 + (k % 3)), y = 33 + q * 20 + Math.sin(q * TAU + k) * 2 - (k % 4);
      const r = q < 0.2 ? 1.3 : q < 0.7 ? 2.3 : 1.4;
      bead(x, y, r, q > 0.6 ? 0.28 : 0.06, r * 0.75);
      bead(x + side * r, y + 0.5, r * 0.6, 0.18);
    }
    if (f % 24 < 8) spark(14, 24, f % 24 < 4 ? 2.4 : 1.4);
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return organ_cooler_mono;
},
function(){
const pill_packer_mono = (() => {
  // 薬の自動分包機　12fps・48コマ
  const N = 48, K = 2.17, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  const KINDS = [0.95, 0.04, 0.5, 0.75, 0.25, 0.95, 0.04, 0.5];
  const base = bake(() => {
    part(() => {
      rbox(9, 5, 50, 38, 4, bevel(0.08));
      line(12, 8, 55, 8, B, 1);
      line(12, 39, 55, 39, B, 2);
    });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = 13 + c * 11, y = 10 + r * 11;
      part(() => {
        box(x, y, 9, 9, (lx, ly, px, py, u, v) => v < -0.55 ? T(0.55, px, py) : u + v > 1 ? T(0.3, px, py) : W);
        for (const q of [[2, 6.3], [6, 6.8], [4.5, 4.3]]) {
          const d = KINDS[r * 4 + c];
          ell(x + q[0], y + q[1], 1.8, 1.5, B);
          ell(x + q[0], y + q[1], 1.1, 0.8, d > 0.9 ? B : tone(d));
          dot(x + q[0] - 0.6, y + q[1] - 0.5, W, 1);
        }
        line(x + 0.8, y + 3.4, x + 3, y + 1.2, W, 2);
      });
    }
    box(14, 33, 8, 3, B); box(19, 34, 2, 1, tone(0.3));
    box(46, 33, 8, 3, B); line(47, 34, 52, 34, W, 2);
    part(() => { poly([[26, 32], [42, 32], [37, 43], [31, 43]], cyl(0.3)); poly([[26, 32], [31, 32], [33, 43], [31, 43]], tone(0.1)); line(27, 34, 41, 34, B, 2); });
  });
  function scene(f) {
    g.set(base);
    const k = f % 24;
    dot(16, 34, f % 12 < 6 ? W : B, 4);
    const move = ease(k / 8) * 14;
    part(() => {
      box(7, 46, 54, 15, tone(0.12));
      line(7, 46.2, 60, 46.2, W, 2);
      box(7, 59, 54, 2, tone(0.45));
      for (let s = -1; s < 5; s++) {
        const x = 3 + s * 14 + move;
        const put = (dx, y, w, h, c) => { const a = Math.max(8, x + dx), b = Math.min(60, x + dx + w); if (b > a) box(a, y, b - a, h, c); };
        put(0, 46, 2, 15, tone(0.55));
        put(3, 49, 10, 9, B);
        put(3.7, 49.7, 8.6, 7.6, W);
        const filled = x + 6 > 34 || (x + 6 > 22 && k >= 15);
        if (filled) [[0.95, 4, 53.5], [0.3, 8.5, 54], [0.55, 7, 51.3]].forEach(q => {
          if (x + q[1] > 8 && x + q[1] < 58) { ell(x + q[1], q[2], 1.9, 1.4, B); ell(x + q[1], q[2], 1, 0.6, q[0] > 0.9 ? B : tone(q[0])); }
        });
      }
    });
    if (k >= 9 && k < 16) {
      const q = (k - 9) / 7;
      [[32, 0, 0.95], [36, 0.25, 0.3], [34, 0.45, 0.6]].forEach(p => {
        const v = q - p[1];
        if (v >= 0) bead(p[0], 43 + v * 16, 1.5, p[2]);
      });
    }
    const press = k >= 17 && k < 21;
    for (const y of [press ? 45 : 43, press ? 59 : 62]) part(() => { box(27, y, 15, 2, tone(0.7)); line(28, y, 40, y, W, 1); });
    if (press) { spark(24, 47, 2.4); spark(45, 47, 2.4); }
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return pill_packer_mono;
},
function(){
const lumbar_corset_mono = (() => {
  // 腰痛用コルセット　12fps・48コマ
  const N = 48, K = 2.04, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  function scene(f) {
    let c;
    if (f < 10) c = 1;
    else if (f < 18) c = 1 - ease((f - 10) / 8);
    else if (f < 24) c = 0;
    else if (f < 36) c = ease((f - 24) / 12);
    else c = 1;
    const snap = f >= 36 && f < 40 ? 1 : 0;
    const hw = lerp(29, 23, c) - snap;
    const arc = u => Math.sqrt(Math.max(0, 1 - u * u)) * 6 * c;
    const X = 33.5;
    if (c > 0.05) part(() => {
      box(X - hw, 16, hw * 2 + 1, 30, (lx, ly, px, py) => {
        const u = (lx - X) / hw, a = arc(u);
        if (ly < 26 - a || ly > 26 + a + 2) return 0;
        if (ly < 27.5 - a) return T(0.15, px, py);
        return T(Math.abs(u) > 0.7 ? 0.9 : 0.7, px, py);
      });
    });
    part(() => {
      box(X - hw, 22, hw * 2 + 1, 34, (lx, ly, px, py) => {
        const u = (lx - X) / hw, top = 26 + arc(u), h = 22;
        if (ly < top || ly > top + h) return 0;
        const d = ly - top;
        if (d < 2.4 || d > h - 2.4) {
          if (Math.abs(d - 1.9) < 0.35 || Math.abs(d - h + 1.9) < 0.35) return (px & 3) < 2 ? B : W;
          return T(0.12, px, py);
        }
        const s = Math.asin(clamp(u, -1, 1)) / (Math.PI / 2);
        const stay = (s * 3.5 + 10.5) % 1;
        const side = Math.abs(u) * c + (u > 0 ? 0.1 : 0);
        if (stay < 0.05) return B;
        if (stay < 0.17) return T(side > 0.75 ? 0.3 : 0.05, px, py);
        if (stay < 0.24) return B;
        if (((px + py) % 5) === 0) return B;
        return T(clamp(0.14 + side * 0.45 + u * 0.12, 0, 0.8), px, py);
      });
    });
    const fxp = lerp(X + 16, X - 9, c);
    part(() => {
      box(fxp, 29, 19, 26, (lx, ly, px, py) => {
        const u = (lx - X) / hw, top = 28 + arc(u), d = ly - top;
        if (d < 0 || d > 20 || lx > X + hw + 4) return 0;
        if (d < 2) return T(0.08, px, py);
        if (d > 18) return T(0.6, px, py);
        if (lx < fxp + 2.6) return lx > fxp + 1.6 && (py & 3) < 2 ? B : W;
        return (px % 4 < 2) !== (py % 4 < 2) ? T(0.75, px, py) : T(0.35, px, py);
      });
    });
    const pull = f >= 30 && f < 44 ? (f < 36 ? ease((f - 30) / 6) : 1 - ease((f - 38) / 6)) : 0;
    for (const s of [-1, 1]) {
      const x0 = X + s * (hw - 3), x1 = X + s * (hw + 1 + pull * 2), y1 = 52 - pull * 7;
      part(() => {
        for (const y of [34, 46]) { line(x0, y, x1, y1, B, 5); line(x0, y, x1, y1, W, 2); }
        rbox(x1 - 2.5, y1, 6, 7, 1, cyl(0.7));
        line(x1 - 1, y1 + 2, x1 + 2, y1 + 2, W, 1);
      });
    }
    if (f >= 36 && f < 46) {
      const r = f < 40 ? 3 : 2;
      spark(12, 20, r); spark(55, 17, r - 0.6); spark(34, 59, r - 0.6);
    }
    if (f < 10 && f % 10 < 5) spark(22, 36, 2.2);
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return lumbar_corset_mono;
},
function(){
const urinary_bladder_mono = (() => {
  // 膀胱　12fps・48コマ
  const N = 48, K = 2.2, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  const paths = [[[13, 7], [18, 16], [15, 27], [22, 36]], [[54, 7], [49, 16], [52, 27], [45, 36]]];
  const tubes = bake(() => {
    for (const p of paths) part(() => {
      for (let k = 0; k < 3; k++) tube(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], 3, 3, cyl(0.3));
      for (let k = 0; k < 3; k++) line((p[k][0] + p[k + 1][0]) / 2 - 1.5, (p[k][1] + p[k + 1][1]) / 2, (p[k][0] + p[k + 1][0]) / 2 + 1.5, (p[k][1] + p[k + 1][1]) / 2 + 1, B, 1);
      ell(p[0][0], p[0][1], 3, 1.8, B); ell(p[0][0], p[0][1], 1.6, 0.8, tone(0.5));
    });
  });
  function scene(f, t) {
    g.set(tubes);
    const b = 0.5 - 0.5 * Math.cos(t * TAU);
    const rx = lerp(17, 22, b), ry = lerp(15, 19, b), cy = 39;
    part(() => { tube(34, cy + ry - 3, 34, 61, 4.5, 3, cyl(0.34)); });
    part(() => {
      ell(34, cy, rx, ry, ball(0.16));
      const lv = cy + ry - lerp(9, 2 * ry - 9, b);
      ell(34, cy + 1, rx - 3.2, ry - 3.2, B);
      ell(34, cy + 1, rx - 4, ry - 4, (lx, ly, px, py, u, v) => {
        const w = lv + Math.sin(lx * 0.45 + t * TAU * 3) * 1.2;
        if (ly < w) return u + v > 0.55 ? T(0.14, px, py) : W;
        if (ly < w + 0.9) return B;
        if (ly < w + 1.8) return W;
        return T(clamp(0.45 + (u + v) * 0.22 + (ly - w) * 0.008, 0.2, 0.85), px, py);
      });
      for (const dx of [-9, -2, 6, 11]) {
        const y = cy + ry - 8 - ((t * 2 + dx * 0.13 + 2) % 1) * (b * 12 + 2);
        if (y > lv + 3) { ell(34 + dx, y, 1, 1, W); }
      }
      path([[34 - rx * 0.7, cy - ry * 0.2], [34 - rx * 0.62, cy - ry * 0.45], [34 - rx * 0.4, cy - ry * 0.66]], W, 3);
      dot(34 - rx * 0.74, cy + ry * 0.05, W, 3);
      for (const s of [-1, 1]) line(34 + s * rx * 0.6, cy - ry * 0.55, 34 + s * rx * 0.82, cy - ry * 0.1, B, 1);
    });
    paths.forEach((p, s) => {
      for (let k = 0; k < 2; k++) {
        const q = ((t * 3 + k / 2 + s * 0.25) % 1) * 3, i = Math.min(2, Math.floor(q)), v = q - i;
        const x = lerp(p[i][0], p[i + 1][0], v), y = lerp(p[i][1], p[i + 1][1], v);
        if (Math.hypot((x - 34) / rx, (y - cy) / ry) < 1.05) continue;
        bead(x, y, 1.5, 0.75, 2.2);
      }
    });
    const d = (t * 4) % 1;
    if (d > 0.3) bead(34, Math.min(62.5, 57 + d * 6), 1.3, 0.6, 1.8);
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return urinary_bladder_mono;
},
function(){
const shoulder_joint_mono = (() => {
  // 肩の球関節　12fps・48コマ
  const N = 48, K = 2.2, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  const speck = d => (lx, ly, px, py, u, v) => ((px * 7 + py * 13) % 29 === 0 || (px * 11 + py * 5) % 31 === 0) ? B : T(d + Math.max(0, (u || 0)) * 0.22, px, py);
  const scap = bake(() => {
    part(() => {
      poly([[5, 14], [15, 17], [21, 23], [21, 40], [15, 50], [11, 60], [6, 46]], speck(0.14));
      path([[9, 26], [11, 34], [12, 44]], B, 2);
      path([[10, 20], [16, 24], [18, 30]], B, 1);
      path([[8, 40], [13, 47], [11, 56]], B, 1);
    });
    part(() => {
      tube(10, 17, 22, 9, 4, 4, cyl(0.24));
      tube(22, 9, 36, 12, 4, 3, cyl(0.24));
      line(14, 14, 20, 11, B, 1); line(26, 11, 32, 12, B, 1);
    });
    part(() => {
      shape(12, 15, 27, 47, (lx, ly, px, py) => {
        const d = Math.hypot(lx - 31, ly - 31);
        if (d < 11 || d > 17.8 || Math.abs(ly - 31) > 14) return 0;
        if (d < 13.4) return ((px + py) % 4 < 2) ? B : W;
        if (d < 14.1) return B;
        return T(clamp(0.08 + (d - 14) * 0.1 + (ly - 31) * 0.008, 0, 0.6), px, py);
      });
    });
  });
  function scene(f, t) {
    g.set(scap);
    const th = lerp(0.1, 1.55, 0.5 - 0.5 * Math.cos(t * TAU));
    const hx = 31, hy = 31, s = Math.sin(th), c = Math.cos(th), ex = hx + s * 26, ey = hy + c * 26;
    part(() => {
      tube(hx + s * 6, hy + c * 6, ex, ey, 6, 4.2, cyl(0.2));
      ell(ex, ey, 6, 6, ball(0.18));
      ell(hx, hy, 11, 11, ball(0.1));
      shape(hx - 11, hy - 11, hx + 1, hy + 11, (lx, ly, px, py) => {
        const d = Math.hypot(lx - hx, ly - hy);
        if (d > 11 || d < 8.4) return 0;
        return d < 9 ? B : ((px + py) % 3 === 0 ? B : W);
      });
      line(hx + s * 14 - 1, hy + c * 14 - 1, ex - s * 7 - 1, ey - c * 7 - 1, W, 3);
      line(hx + s * 13 + c * 2, hy + c * 13 - s * 2, ex - s * 8 + c * 1.6, ey - c * 8 - s * 1.6, B, 1);
      path([[ex - 3, ey + 1], [ex, ey + 3], [ex + 3, ey + 1]], B, 1);
    });
    const g2 = f % 12;
    spark(20, 31, g2 < 4 ? 2 : g2 < 8 ? 4 : 3);
    for (let k = 0; k < 5; k++) {
      const a = th - 0.2 - k * 0.15;
      if (a > 0.1) bead(hx + Math.sin(a) * 31, hy + Math.cos(a) * 31, 1.4 - k * 0.18, k < 2 ? 1 : 0.5);
    }
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return shoulder_joint_mono;
},
function(){
const bob_haircut_mono = (() => {
  // 内巻きボブの髪　12fps・48コマ
  const N = 48, K = 2.03, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  function sprite(fn) {
    const a = bake(() => part(fn)), idx = [], val = [], ring = [];
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (a[i]) { idx.push(i); val.push(a[i]); }
      else if (a[i - 1] || a[i + 1] || a[i - S] || a[i + S] || a[i - 2] || a[i + 2] || a[i - S - S] || a[i + S + S] || a[i - S - 1] || a[i - S + 1] || a[i + S - 1] || a[i + S + 1]) ring.push(i);
    }
    return { idx, val, ring };
  }
  function stamp(sp, dx) {
    dx = dx || 0;
    for (let k = 0; k < sp.ring.length; k++) if (g[sp.ring[k] + dx]) g[sp.ring[k] + dx] = B;
    for (let k = 0; k < sp.idx.length; k++) g[sp.idx[k] + dx] = sp.val[k];
  }
  const hair = tone(0.93);
  const face = sprite(() => {
    part(() => { box(29, 52, 11, 10, tone(0.12)); box(29, 52, 11, 4, tone(0.55)); });
    part(() => { ell(34, 40, 18, 18, (lx, ly, px, py, u, v) => u * 0.8 + v * 0.5 > 0.66 ? T(0.22, px, py) : W); });
  });
  const crown = sprite(() => {
    part(() => {
      shape(10, 6, 58, 36, (lx, ly, px, py) => {
        const d = ((lx - 34) / 24) ** 2 + ((ly - 29) / 23) ** 2;
        if (d > 1) return 0;
        const edge = 34 - ((lx - 34) / 22) ** 4 * 3;
        if (ly > edge) return 0;
        const st = (Math.round(lx * 2) * 7 + 3) % 13;
        const ring = Math.abs(d - 0.46) + (st % 3) * 0.035 < 0.14 && lx < 45;
        if (ring) return st < 3 ? B : W;
        if (st === 5 && ly > 18) return W;
        return T(clamp(0.88 + (lx - 34) * 0.006, 0.6, 0.96), px, py);
      });
      line(30, 24, 27, 33.6, W, 1); line(42, 26, 43, 33.4, W, 1);
    });
    part(() => { tube(44, 22, 55, 28, 2.2, 2.2, tone(0.3)); line(45, 21, 53, 25.6, W, 2); ell(44, 22, 2.8, 2.8, ball(0.25)); });
  });
  function scene(f, t) {
    const sw = Math.sin(t * TAU * 2);
    const tilt = Math.round(sw * 1.6);
    const tbl = new Int8Array(64);
    for (let i = 0; i < 64; i++) { const k = clamp((i - 26) / 30, 0, 1); tbl[i] = Math.round(sw * 4.5 * k * Math.sqrt(k)); }
    const bend = y => tbl[y < 0 ? 0 : y > 63 ? 63 : y | 0];
    xf(0, 0, 0, tilt, 0);
    WARP = bend;
    part(() => {
      ell(34, 33, 26, 27, hair);
      box(8, 33, 53, 21, hair);
      ell(17, 51, 10, 8, hair); ell(51, 51, 10, 8, hair);
      path([[11, 34], [11, 46], [14, 54]], W, 2);
      path([[57, 36], [57, 46], [54, 54]], W, 1);
    });
    WARP = null;
    const shift = Math.round(tilt * K);
    stamp(face, shift);
    const blink = f % 48 > 20 && f % 48 < 23;
    for (const ex of [26, 42]) {
      if (blink) { path([[ex - 3, 42.5], [ex, 44], [ex + 3, 42.5]], B, 2); }
      else {
        ell(ex, 42, 2.8, 3.8, B); box(ex - 2, 39.5, 2, 2, W); dot(ex + 1, 44, W, 2);
        path([[ex - 3, 38], [ex - 1, 37], [ex + 3, 37.4]], B, 2);
      }
    }
    for (const ex of [22, 46]) for (let k = -1; k <= 1; k++) line(ex + k * 2 + 0.6, 47, ex + k * 2 - 0.6, 49.4, B, 1);
    path([[31, 51], [33, 53], [35, 53], [37, 51]], B, 2);
    WARP = bend;
    for (const s of [-1, 1]) part(() => {
      const X = 34 + s * 20;
      poly([[X - 5, 24], [X + 5, 24], [X + 6, 46], [X + 4, 54], [X - s * 3, 57], [X - s * 7, 54], [X - s * 2, 50], [X - 4 * s, 40]], hair);
      path([[X - 1, 30], [X, 40], [X - s, 48], [X - s * 3, 52]], W, 2);
      path([[X + 2.4 * s, 34], [X + 2.4 * s, 44], [X + s, 50]], W, 1);
    });
    WARP = null;
    stamp(crown, shift);
    if (f % 16 < 8) spark(23 + tilt, 16, f % 16 < 4 ? 2 : 1.2);
    if (f % 24 >= 12 && f % 24 < 18) spark(47 + tilt, 15, 1.4);
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return bob_haircut_mono;
},
function(){
const six_pack_mono = (() => {
  // 割れた腹筋　12fps・48コマ
  const N = 48, K = 2.13, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  const skin = d => (lx, ly, px, py, u) => T(clamp(d + (u || 0) * 0.14, 0, 0.9), px, py);
  const torso = bake(() => {
    for (const s of [-1, 1]) {
      const X = x => 34 + s * x;
      part(() => {
        tube(X(22), 13, X(27), 30, 6, 4.5, cyl(0.18));
        tube(X(27), 30, X(26), 48, 4.5, 3, cyl(0.22));
        ell(X(26), 52, 3.5, 4, ball(0.2));
        line(X(26), 29, X(28), 31, B, 1); line(X(25), 51, X(26), 55, B, 1); line(X(27), 51, X(28), 54, B, 1);
      });
    }
    part(() => {
      poly([[27, 4], [41, 4], [42, 9], [55, 12], [55, 22], [49, 30], [47, 42], [49, 54], [19, 54], [21, 42], [19, 30], [13, 22], [13, 12], [26, 9]],
        (lx, ly, px, py) => T(lx > 44 ? 0.34 : lx < 23 ? 0.04 : 0.11, px, py));
      line(30, 5, 32, 10, B, 2); line(38, 5, 36, 10, B, 2);
    });
  });
  function scene(f) {
    g.set(torso);
    const act = Math.floor(f / 6) % 8;
    for (const s of [-1, 1]) part(() => {
      const flex = act >= 6 ? 1 : 0;
      ell(34 + s * 9.5, 16, 10 + flex * 0.5, 7 + flex, (lx, ly, px, py, u, v) => T(clamp(v * 0.55 - 0.02 + (s > 0 ? 0.1 : 0), 0, 0.7), px, py));
      path([[34 + s * 2.5, 20], [34 + s * 9, 22.4 + flex], [34 + s * 16, 20]], B, 1);
    });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const on = act === r * 2 + c || act === 7;
      const cx = c ? 39 : 29, cy = 28 + r * 7, o = on ? 1 : 0;
      part(() => {
        rbox(cx - 4 - o, cy - 2 - o, 9 + o * 2, 6 + o, 2, (lx, ly, px, py, u, v) => {
          if (on) return v > 0.55 || u > 0.78 ? T(0.6, px, py) : W;
          return T(clamp(0.12 + v * 0.34 + u * 0.14, 0, 0.7), px, py);
        });
        if (!on) line(cx - 2.5, cy - 0.6, cx + 0.5, cy - 0.8, W, 2);
      });
      if (on && act !== 7) spark(c ? 46 : 22, cy, f % 6 < 3 ? 2.2 : 1.4);
    }
    line(34, 24, 34, 48, B, 2);
    path([[21, 30], [23, 38], [24, 45]], B, 1); path([[47, 30], [45, 38], [44, 45]], B, 2);
    for (const y of [31, 36]) { line(23, y, 25, y + 2, B, 1); line(45, y, 43, y + 2, B, 1); }
    ell(34, 48.6, 1, 1.4, B);
    part(() => {
      poly([[20, 51], [48, 51], [52, 64], [38, 64], [34, 58], [30, 64], [16, 64]], (lx, ly, px, py) => T(lx > 42 ? 0.9 : lx < 26 ? 0.62 : 0.76, px, py));
      box(20, 51, 29, 4, B); line(20, 51.4, 48, 51.4, W, 1);
      for (let x = 22; x < 47; x += 4) box(x, 53, 2, 1, W);
      line(22, 58, 19, 63, W, 1); line(45, 57, 47, 63, W, 1);
    });
    if (act === 7) { spark(10, 8, 3); spark(58, 8, 3); spark(34, 37, 2); }
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return six_pack_mono;
},
function(){
const tornado_bottle_mono = (() => {
  // 瓶の中の渦巻き実験　12fps・60コマ
  const N = 60, K = 2.03, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  function scene(f, t) {
    const rot = f < 46 ? 0 : ease((f - 46) / 14) * Math.PI;
    const q = f < 46 ? ease(f / 46) : 1;
    const cx = 33.5, cy = 33;
    const co = Math.cos(rot), si = Math.sin(rot);
    xf(rot, cx, cy, 0, 0);
    const half = ly => {
      const d = Math.abs(ly - cy);
      if (d < 3) return 4;
      if (d > 31) return 0;
      if (d < 6) return 5;
      if (d < 14) return 5 + (d - 6) * 1.1;
      return d > 29 ? 13 - (d - 29) * 1.5 : 14;
    };
    const uy = cy - 17 * co, ly2 = cy + 17 * co;
    const topHigh = uy <= ly2;
    const levUp = lerp(-6, 9, q), levDn = lerp(12, -4, q);
    part(() => {
      shape(cx - 15, cy - 31, cx + 15, cy + 31, (lx, ly, px, py) => {
        const h = half(ly), u = lx - cx;
        if (Math.abs(u) > h) return 0;
        const upper = ly < cy;
        const wx = cx + u * co - (ly - cy) * si, wy = cy + u * si + (ly - cy) * co;
        const bc = upper ? uy : ly2;
        const isTop = upper ? topHigh : !topHigh;
        const lev = bc + (isTop ? levUp : levDn) + Math.sin(wx * 0.5 + t * TAU * 6) * 0.8;
        const water = wy >= lev;
        if (Math.abs(u) > h - 1) return water ? B : W;
        if (water) {
          if (wy < lev + 0.9) return B;
          if (wy < lev + 1.8) return W;
          const sw = Math.sin(wy * 0.75 + u * 0.45 - t * TAU * 8);
          return T(clamp(0.66 + (u / h) * 0.16 - (sw > 0.6 ? 0.34 : 0), 0.2, 0.9), px, py);
        }
        return u > h - 3 ? T(0.3, px, py) : W;
      });
    });
    if (f < 46 && q < 0.96) {
      const top = uy + levUp;
      for (let y = top; y < cy + 3; y += 0.45) {
        const k = (y - top) / (cy + 3 - top);
        const r = lerp(6.4, 1.2, Math.sqrt(k)) * Math.min(1, (1 - q) * 4);
        const wob = Math.sin(y * 0.6 - t * TAU * 8) * 1.4 * (1 - k * 0.3);
        line(cx - r + wob, y, cx + r + wob, y, ((Math.floor(y * 1.1 - f * 0.9) % 3) + 3) % 3 === 0 ? B : W, 1);
        dot(cx - r + wob, y, B, 2);
      }
      const bot = ly2 + levDn;
      for (let y = cy + 3; y < bot; y += 0.45) {
        const wob = Math.sin(y * 0.8 - t * TAU * 10) * 0.8;
        dot(cx + wob, y, W, 3); dot(cx + wob + 1.4, y, B, 1);
      }
      for (let k = 0; k < 7; k++) {
        const v = (t * 8 + k / 7) % 1;
        const y = bot + 1.5 + (1 - v) * Math.max(0, 62 - bot - 3.5);
        const x = cx + Math.sin(k * 2.3 + v * 7) * (2 + k % 3);
        ell(x, y, k % 2 ? 0.9 : 0.6, k % 2 ? 0.9 : 0.6, W);
      }
    }
    part(() => {
      rbox(27, 29, 14, 9, 1, cyl(0.62));
      for (let x = 29; x < 40; x += 3) { line(x, 29.5, x, 36.5, B, 2); line(x + 0.9, 29.5, x + 0.9, 36.5, W, 1); }
    });
    path([[cx - 11, 8], [cx - 11, 17]], W, 3); line(cx - 9, 8, cx - 9, 12, W, 2);
    path([[cx - 11, 46], [cx - 11, 56]], W, 3); dot(cx - 11, 59, W, 3);
    part(() => { box(24, 1.5, 20, 3, tone(0.25)); box(24, 62.5, 20, 3, tone(0.25)); });
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return tornado_bottle_mono;
},
function(){
const red_cabbage_dye_mono = (() => {
  // 紫キャベツの指示薬　12fps・72コマ
  const N = 72, K = 2.18, MX = 34, MY = 34;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const W = 1, B = 2;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16));
  const T = (d, px, py) => d > BAYER[((py & 3) << 2) | (px & 3)] ? B : W;

  // 塗り：階調は黒の密度で表す
  const tone = d => (lx, ly, px, py) => T(d, px, py);
  const ball = base => (lx, ly, px, py, u, v) => {
    const lit = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return T(clamp(base + (0.55 - lit) * 0.62, 0, 0.94), px, py);
  };
  const cyl = base => (lx, ly, px, py, u) => T(clamp(base - u * 0.5 + (u < -0.55 ? 0.16 : 0), 0, 0.94), px, py);
  const bevel = base => (lx, ly, px, py, u, v) => {
    if (u > 0.78 || v > 0.74) return T(Math.min(0.9, base + 0.5), px, py);
    if (u < -0.82 || v < -0.8) return W;
    return T(clamp(base + (u + v) * 0.07, 0, 0.94), px, py);
  };

  let g = new Uint8Array(S * S);
  const pool = [];
  let depth = 0;
  let BX0 = S, BY0 = S, BX1 = 0, BY1 = 0;
  function grow(a, b, c, d) {
    if (a < BX0) BX0 = a; if (b < BY0) BY0 = b; if (c > BX1) BX1 = c; if (d > BY1) BY1 = d;
  }
  const post = [];
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, WARP = null;
  const sx = x => (x + 0.5 - MX) * K + 78;
  const sy = y => (y + 0.5 - MY) * K + 78;

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
  }
  function fx(x, y) { return sx(OX + TX + (x - OX) * CA - (y - OY) * SA); }
  function fy(x, y) { return sy(OY + TY + (x - OX) * SA + (y - OY) * CA); }

  function shape(x0, y0, x1, y1, fn) {
    let a = 1e4, b = 1e4, e = -1e4, f = -1e4;
    for (let k = 0; k < 4; k++) {
      const cx = k & 1 ? x1 : x0, cy = k & 2 ? y1 : y0;
      const X = fx(cx, cy), Y = fy(cx, cy);
      if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y;
    }
    const pad = WARP ? 11 : 1;
    const xa = Math.max(0, Math.floor(a) - pad), xb = Math.min(S - 1, Math.ceil(e) + pad);
    const ya = Math.max(0, Math.floor(b) - 1), yb = Math.min(S - 1, Math.ceil(f) + 1);
    const inv = 1 / K;
    if (depth) grow(xa, ya, xb, yb);
    for (let py = ya; py <= yb; py++) {
      const dy = (py + 0.5 - 78) * inv + MY - 0.5 - OY - TY;
      for (let px = xa; px <= xb; px++) {
        const dx = (px + 0.5 - 78) * inv + MX - 0.5 - OX - TX;
        let lx = OX + dx * CA + dy * SA;
        const ly = OY - dx * SA + dy * CA;
        if (WARP) lx -= WARP(ly);
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const c = fn(lx, ly, px, py);
        if (c) g[py * S + px] = c;
      }
    }
  }
  // 座標は元の升目（x, y, 幅, 高さ）
  function box(x, y, w, h, p) {
    const x0 = x - 0.5, y0 = y - 0.5, f = typeof p === "function";
    shape(x0, y0, x0 + w, y0 + h, f ? (lx, ly, px, py) => p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : () => p);
  }
  function rbox(x, y, w, h, r, p) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, f = typeof p === "function";
    const R = r + 0.5;
    shape(x0, y0, x1, y1, (lx, ly, px, py) => {
      const cx = lx < x0 + R ? x0 + R : lx > x1 - R ? x1 - R : lx, cy = ly < y0 + R ? y0 + R : ly > y1 - R ? y1 - R : ly;
      if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > R * R) return 0;
      return f ? p(lx, ly, px, py, (lx - x0) / w * 2 - 1, (ly - y0) / h * 2 - 1) : p;
    });
  }
  function ell(cx, cy, rx, ry, p) {
    rx += 0.3; ry += 0.3;
    const f = typeof p === "function";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, px, py) => {
      const u = (lx - cx) / rx, v = (ly - cy) / ry;
      if (u * u + v * v > 1) return 0;
      return f ? p(lx, ly, px, py, u, v) : p;
    });
  }
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const R = Math.max(r0, r1) + 1, ddx = x1 - x0, ddy = y1 - y0, L2 = ddx * ddx + ddy * ddy || 1;
    let nx = -ddy / Math.sqrt(L2), ny = ddx / Math.sqrt(L2);
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    const f = typeof p === "function";
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, px, py) => {
      const t = clamp(((lx - x0) * ddx + (ly - y0) * ddy) / L2, 0, 1);
      const qx = lx - x0 - t * ddx, qy = ly - y0 - t * ddy, r = r0 + (r1 - r0) * t + 0.25;
      if (qx * qx + qy * qy > r * r) return 0;
      return f ? p(lx, ly, px, py, (qx * nx + qy * ny) / r, t) : p;
    });
  }
  function poly(pts, p) {
    let a = 1e4, b = 1e4, e = -1e4, h = -1e4;
    for (const q of pts) {
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const f = typeof p === "function";
    shape(a, b, e, h, (lx, ly, px, py) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      return f ? p(lx, ly, px, py, (lx - a) / (e - a || 1) * 2 - 1, (ly - b) / (h - b || 1) * 2 - 1) : p;
    });
  }
  function stampPx(X, Y, c, w) {
    const x = Math.round(X - w / 2), y = Math.round(Y - w / 2);
    if (depth) grow(x, y, x + w - 1, y + w - 1);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const px = x + i, py = y + j;
      if (px >= 0 && py >= 0 && px < S && py < S) g[py * S + px] = c;
    }
  }
  // 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w) {
    w = w || 2;
    const ax = fx(x0, y0), ay = fy(x0, y0), bx = fx(x1, y1), by = fy(x1, y1);
    const wa = WARP ? WARP(y0) * K : 0, wb = WARP ? WARP(y1) * K : 0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx + wb - ax - wa), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) stampPx(ax + wa + (bx + wb - ax - wa) * k / n, ay + (by - ay) * k / n, c, w);
  }
  function path(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function dot(x, y, c, w) { stampPx(fx(x, y) + (WARP ? WARP(y) * K : 0), fy(x, y), c, w || 2); }

  // 部品を別の層に描き、下の絵との境目に墨の輪郭を入れて重ねる
  function part(fn, thin) {
    const base = g;
    const top = pool[depth] || (pool[depth] = new Uint8Array(S * S));
    top.fill(0);
    depth++;
    g = top;
    const k0 = BX0, k1 = BY0, k2 = BX1, k3 = BY1;
    BX0 = S; BY0 = S; BX1 = 0; BY1 = 0;
    fn();
    g = base;
    depth--;
    const xa = Math.max(2, BX0 - 2), xb = Math.min(S - 3, BX1 + 2), ya = Math.max(2, BY0 - 2), yb = Math.min(S - 3, BY1 + 2);
    for (let y = ya; y <= yb; y++) {
      const row = y * S;
      for (let i = row + xa, end = row + xb; i <= end; i++) {
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S] ||
          (!thin && (top[i - 2] || top[i + 2] || top[i - S - S] || top[i + S + S] || top[i - S - 1] || top[i - S + 1] || top[i + S - 1] || top[i + S + 1])))) base[i] = B;
      }
    }
    const n0 = BX0, n1 = BY0, n2 = BX1, n3 = BY1;
    BX0 = k0; BY0 = k1; BX1 = k2; BY1 = k3;
    if (depth) grow(n0, n1, n2, n3);
  }

  // 輪郭の後に重ねる光と粒
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c === B ? INK : PAPER; }
  function spark(x, y, r) { post.push(() => {
    const X = Math.round(fxs(x)), Y = Math.round(fys(y)), n = Math.max(2, Math.round(r * K));
    for (let i = -n - 1; i <= n + 1; i++) for (let j = -1; j <= 1; j++) {
      if (Math.abs(i) <= n || j === 0) { pset(X + i, Y + j, B); pset(X + j, Y + i, B); }
    }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 3) pset(X + i, Y + j, B);
    for (let i = -n; i <= n; i++) { pset(X + i, Y, W); pset(X, Y + i, W); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, W);
  }); }
  const fxs = x => sx(x), fys = y => sy(y);
  // 墨縁つきの粒。r は元の升目の半径、d は黒の密度
  function bead(x, y, r, d, ry) { post.push(() => {
    const X = sx(x), Y = sy(y), a = r * K, b = (ry || r) * K;
    for (let py = Math.floor(Y - b - 2); py <= Y + b + 2; py++) for (let px = Math.floor(X - a - 2); px <= X + a + 2; px++) {
      const u = px + 0.5 - X, v = py + 0.5 - Y;
      if (u * u / (a * a) + v * v / (b * b) <= 1) pset(px, py, d >= 1 ? B : d <= 0 ? W : T(d, px, py));
      else if (u * u / ((a + 1.6) * (a + 1.6)) + v * v / ((b + 1.6) * (b + 1.6)) <= 1) pset(px, py, B);
    }
  }); }
  // 墨縁つきの白い筋
  function streak(pts, w) { post.push(() => {
    w = w || 2;
    for (const pass of [0, 1]) for (let s = 1; s < pts.length; s++) {
      const ax = sx(pts[s - 1][0]), ay = sy(pts[s - 1][1]), bx = sx(pts[s][0]), by = sy(pts[s][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const m = pass ? w : w + 3, off = pass ? 0 : 1.5;
      for (let k = 0; k <= n; k++) {
        const X = Math.round(ax + (bx - ax) * k / n - w / 2 - off), Y = Math.round(ay + (by - ay) * k / n - w / 2 - off);
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pset(X + i, Y + j, pass ? W : B);
      }
    }
  }); }

  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = g[i] === B ? INK : g[i] === W ? PAPER : 0;
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let i = row + 2, end = row + S - 2; i < end; i++) {
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || g[i - 2] || g[i + 2] || g[i - S - S] || g[i + S + S] || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) out[i] = INK;
      }
    }
    for (const q of post) q();
    ctx.putImageData(img, 0, 0);
  }

  // 静止部分を一度だけ描いて使い回す
  function bake(fn) {
    const keep = g;
    g = new Uint8Array(S * S);
    xf(0, 0, 0, 0, 0); WARP = null;
    fn();
    const made = g;
    g = keep;
    return made;
  }

  // 液の表し方：紫は市松、赤は濃い網、青は斜め縞、緑は細かな点
  const liquid = [
    (px, py) => T(0.5, px, py),
    (px, py) => T(0.82, px, py),
    (px, py) => (px + py) % 6 < 3 ? B : W,
    (px, py) => (px % 4 < 2 && py % 4 < 2) ? B : W
  ];
  function scene(f) {
    const T0 = (f + 46) % 72;
    const cups = [13, 34, 55], hit = [10, 26, 42];
    cups.forEach((x, i) => {
      let col = 0, mix = -1;
      const d = T0 - hit[i];
      if (d >= 0 && T0 < 60) { if (d < 6) mix = d / 6; else col = i + 1; }
      else if (T0 >= 60 && T0 < 66) { mix = 1 - (T0 - 60) / 6; }
      part(() => {
        box(x - 9, 33, 19, 29, (lx, ly, px, py) => {
          const u = lx - x, h = ly > 57 ? 9.4 - (ly - 57) * 0.5 : ly < 35 ? 9.5 : 8.4;
          if (Math.abs(u) > h) return 0;
          if (ly < 35) return ly > 34.2 ? B : u > 5 ? T(0.3, px, py) : W;
          if (ly >= 40 && ly < 60 && Math.abs(u) < h - 1) {
            let c = col;
            if (mix >= 0 && (ly - 40) < mix * 21 + Math.sin(u * 0.9 + f) * 2) c = i + 1;
            if (ly < 40.8) return B;
            if (ly < 42) return W;
            return liquid[c](px, py);
          }
          return u > 6 ? T(0.3, px, py) : W;
        });
        line(x - 6, 43, x - 6, 53, W, 3); dot(x - 6, 56, W, 3);
        for (const y of [46, 50, 54]) { line(x + 2.5, y, x + 6.5, y, W, 4); line(x + 3, y, x + 6, y, B, 2); }
      });
      if (d >= 0 && d < 10 && T0 < 60) {
        bead(x - 8 - (d > 4 ? 1 : 0), 30 - d * 0.3, 1.2, [0.82, 0.5, 0.25][i]);
        bead(x + 8 + (d > 4 ? 1 : 0), 29 - d * 0.3, 1.2, [0.82, 0.5, 0.25][i]);
        if (d < 6) spark(x, 29, 2);
      }
    });
    const keys = [[0, 13], [12, 13], [18, 34], [28, 34], [34, 55], [44, 55], [56, 34], [68, 13], [72, 13]];
    let px0 = 13;
    for (let k = 0; k < keys.length - 1; k++) {
      const a = keys[k], b = keys[k + 1];
      if (T0 >= a[0] && T0 <= b[0]) px0 = lerp(a[1], b[1], ease((T0 - a[0]) / (b[0] - a[0])));
    }
    const sq = hit.some(h => T0 >= h - 7 && T0 < h);
    part(() => {
      ell(px0, 8, sq ? 6 : 5, sq ? 5 : 6, ball(0.62));
      box(px0 - 4, 13, 9, 3, tone(0.3)); line(px0 - 4, 13.4, px0 + 4, 13.4, W, 1);
      poly([[px0 - 2.8, 16], [px0 + 2.8, 16], [px0 + 1.2, 27], [px0 - 1.2, 27]], (lx, ly, px, py) => ly < 19 ? W : T(lx < px0 - 0.5 ? 0.25 : 0.55, px, py));
    });
    hit.forEach(h => {
      const d = T0 - (h - 5);
      if (d >= 0 && d < 5) bead(px0, 29.5 + d * 2.3, 1.3, 0.6, 2);
    });
  }

  const cache = new Array(N);
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    if (cache[f]) {
      out.set(cache[f]);
      ctx.putImageData(img, 0, 0);
      return canvas;
    }
    g.fill(0);
    post.length = 0;
    xf(0, 0, 0, 0, 0);
    WARP = null;
    scene(f, f / N);
    flush();
    cache[f] = out.slice();
    return canvas;
  };
})();
return red_cabbage_dye_mono;
}
]);
