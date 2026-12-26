window.pixelBatch("5311-mono",[
function(){
const pollen_grain_mono = (() => {
  // とげとげの花粉粒　12fps・48コマ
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

  const lens = bake(() => {
    ell(34, 34, 30.5, 30.5, B);
    ell(34, 34, 29, 29, tone(0.3));
    ell(34, 34, 27.6, 27.6, B);
    ell(34, 34, 26.4, 26.4, (lx, ly, px, py) => {
      const d = Math.hypot(lx - 31, ly - 31);
      return d < 22 ? W : T(clamp((d - 22) * 0.07, 0, 0.42), px, py);
    });
    path([[16, 17], [21, 12], [28, 10]], W, 3);
  });
  function scene(f, t) {
    g.set(lens);
    for (const q of [[15, 24], [20, 50], [48, 17], [52, 26], [24, 15], [46, 53]]) {
      const y = q[1] + Math.sin(t * TAU + q[0]) * 1.2;
      ell(q[0], y, 1.3, 1.3, B); ell(q[0], y, 0.5, 0.5, W);
    }
    const grow = f < 8 ? 0 : f < 30 ? ease((f - 8) / 22) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
    const gx = 31, gy = 31;
    if (grow > 0.02) part(() => {
      let px = gx + 9, py = gy + 9;
      const L = grow * 18;
      for (let k = 1; k <= 8; k++) {
        const v = k / 8 * L;
        const x = gx + 9 + v * 0.8, y = gy + 9 + v * 0.55 + Math.sin(v * 0.35) * 2.5 * grow;
        tube(px, py, x, y, 3.4, 3, cyl(0.2));
        if (k % 2 === 0) dot(x, y, B, 2);
        px = x; py = y;
      }
      ell(px, py, 3.8, 3.8, ball(0.15));
    });
    const rot = t * TAU / 4;
    part(() => {
      for (let k = 0; k < 16; k++) {
        const a = k * TAU / 16 + rot;
        const x = gx + Math.cos(a) * 14, y = gy + Math.sin(a) * 14;
        poly([[x - Math.sin(a) * 2.8, y + Math.cos(a) * 2.8], [gx + Math.cos(a) * 19.4, gy + Math.sin(a) * 19.4], [x + Math.sin(a) * 2.8, y - Math.cos(a) * 2.8]], tone(Math.sin(a) + Math.cos(a) < 0 ? 0.2 : 0.7));
      }
    });
    part(() => {
      ell(gx, gy, 15, 15, ball(0.3));
      for (let k = 0; k < 40; k++) {
        const lat = Math.asin(-0.9 + 1.8 * ((k * 0.618) % 1)), lon = k * 2.4 + t * TAU;
        const z = Math.cos(lat) * Math.cos(lon);
        if (z < 0.3) continue;
        const x = gx + Math.cos(lat) * Math.sin(lon) * 13.6, y = gy + Math.sin(lat) * 13.6;
        ell(x + 0.5, y + 0.6, 1.5, 1.5, B);
        ell(x, y, 1, 1, W);
      }
      ell(gx - 6, gy - 7, 2.6, 2, W);
    });
    if (f % 24 < 8) spark(48, 14, f % 24 < 4 ? 2.2 : 1.4);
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
return pollen_grain_mono;
},
function(){
const planaria_mono = (() => {
  // 再生するプラナリア　12fps・72コマ
  const N = 72, K = 2.14, MX = 34, MY = 34;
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

  function worm(hx, hy, len, ph, head, amp) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20, x = hx - u * len;
      const y = hy + Math.sin(u * 5.5 - ph) * amp * (0.25 + u);
      const r = u < 0.08 ? 6 : u < 0.2 ? 5 : u < 0.7 ? 5.8 : Math.max(1.2, 5.8 - (u - 0.7) * 17);
      pts.push([x, y, r * clamp(len / 30, 0.75, 1)]);
    }
    part(() => {
      const y0 = pts[1][1], x0 = hx;
      const body = tone(0.68);
      if (head > 0.05) {
        const s = head;
        poly([[x0 + 10 * s, y0], [x0 + 3 * s, y0 - 7 * s], [x0 + 1 * s, y0 - 11 * s], [x0 - 3 * s, y0 - 5 * s], [x0 - 6, y0 - 3],
          [x0 - 6, y0 + 3], [x0 - 3 * s, y0 + 5 * s], [x0 + 1 * s, y0 + 11 * s], [x0 + 3 * s, y0 + 7 * s]], body);
      }
      const yc = new Float32Array(21), rr = new Float32Array(21);
      for (let i = 0; i <= 20; i++) { yc[i] = pts[i][1]; rr[i] = pts[i][2]; }
      shape(hx - len - 1.5, hy - 14, hx + 1, hy + 14, (lx, ly, px, py) => {
        const q = clamp((hx - lx) / len * 20, 0, 19.999), i = q | 0, k = q - i;
        const cy = yc[i] + (yc[i + 1] - yc[i]) * k, r = rr[i] + (rr[i + 1] - rr[i]) * k;
        const over = lx > hx ? lx - hx : lx < hx - len ? hx - len - lx : 0;
        const d = ly - cy;
        if (d * d + over * over > r * r) return 0;
        if (d > r - 2.2 && d < r - 1.2) return B;
        return T(d < -r * 0.15 && d > -r * 0.75 ? 0.22 : 0.68, px, py);
      });
      for (let i = 3; i < 18; i += 2) { dot(pts[i][0], pts[i][1], B, 3); dot(pts[i][0] - 1, pts[i][1] + 2, W, 2); }
      if (head > 0.6) {
        for (const s of [-1, 1]) {
          ell(x0 + 1, y0 + s * 3.4, 3, 3, B);
          ell(x0 + 1, y0 + s * 3.4, 2.3, 2.3, W);
          ell(x0 + 1.6, y0 + s * 2.3, 1.2, 1.2, B);
        }
        path([[x0 + 5, y0 - 3], [x0 + 7.4, y0 - 0.6]], W, 2);
      }
    });
  }
  function scene(f) {
    const ph = f / 72 * TAU * 4;
    let split;
    if (f < 18) split = 0;
    else if (f < 36) split = ease((f - 18) / 18);
    else if (f < 58) split = 1;
    else split = 1 - ease((f - 58) / 14);
    const sx0 = Math.sin(f / 72 * TAU) * 2;
    if (split < 0.04) worm(46 + sx0, 34, 40, ph, 1, 3);
    else {
      const g1 = ease((split - 0.35) / 0.65);
      const frontY = 34 - g1 * 15, backY = 34 + g1 * 15;
      const L = lerp(21, 32, g1);
      worm(lerp(46, 48, g1) + sx0, frontY, L, ph, 1, 2.6);
      worm(lerp(46 - 21 - split * 2, 46, g1) + sx0, backY, L, ph + 2, ease((split - 0.3) / 0.6), 2.6);
      if (f >= 40 && f < 52) { spark(58, 49, f % 6 < 3 ? 2.2 : 1.4); spark(12, 19, f % 6 < 3 ? 1.4 : 2.2); }
    }
    for (let k = 0; k < 4; k++) {
      const x = 6 + ((k * 17 - f * 56 / 72) % 56 + 56) % 56, y = k % 2 ? 56 + (k % 3) : 9 - (k % 3);
      streak([[x, y], [x + 2.6, y]], 2);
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
return planaria_mono;
},
function(){
const giant_ball_roll_mono = (() => {
  // 大玉転がし　12fps・48コマ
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

  function kid(x, y, ph, shirt, lean) {
    const s = Math.sin(ph), bob = Math.round(Math.abs(Math.cos(ph)) * 1.5);
    const hipX = x, hipY = y - 9 - bob, shX = x + lean, shY = hipY - 9;
    for (const dir of [-1, 1]) part(() => {
      const lift = Math.max(0, s * dir) * 4;
      tube(hipX, hipY, hipX + (dir < 0 ? -3 : -1) + s * 5 * dir, y - 2 - lift, 2.4, 2.2, cyl(0.18));
      box(hipX + (dir < 0 ? -5 : -2) + s * 5 * dir, y - 2.4 - lift, 5.4, 3.4, tone(0.78));
    });
    part(() => {
      tube(hipX, hipY, shX, shY, 4.2, 4.6, shirt);
      tube(hipX - 1, hipY + 1, hipX + 1, hipY, 3.2, 3.2, tone(0.88));
    });
    const hx = shX + 2, hy = shY - 7;
    part(() => {
      ell(hx, hy, 6.5, 6.5, ball(0.0));
      shape(hx - 7, hy - 7, hx + 7, hy + 7, (lx, ly, px, py) => (Math.hypot(lx - hx, ly - hy) <= 7 && (ly < hy - 3 || lx < hx - 3) ? T(0.92, px, py) : 0));
      box(hx - 7, hy - 3.6, 14, 2.6, W); line(hx - 7, hy - 3.8, hx + 6, hy - 3.8, B, 1); line(hx - 7, hy - 0.9, hx + 6, hy - 0.9, B, 1);
      box(hx + 2.8, hy - 0.2, 1.6, 2.4, B); dot(hx + 5, hy + 3.4, B, 2);
      line(hx + 0.5, hy + 2.6, hx + 2, hy + 2.6, B, 1);
    });
    streak([[hx - 8, hy - 2], [hx - 11.5, hy - 3 + s * 2]], 2); streak([[hx - 8, hy - 1], [hx - 10.5, hy + 1 - s * 2]], 2);
    part(() => { tube(shX + 1, shY + 1, shX + 9, shY + 2 + s, 2.3, 2, cyl(0.1)); });
  }
  function scene(f, t) {
    const bx = 45, by = 38, R = 21, rot = t * TAU;
    const co = Math.cos(rot), si = Math.sin(rot);
    part(() => {
      ell(bx, by, R, R, (lx, ly, px, py, u0, v0) => {
        const dx = lx - bx, dy = ly - by, d = Math.hypot(dx, dy);
        const u = dx * co + dy * si, v = -dx * si + dy * co;
        const shade = dx + dy > R * 0.55;
        const star = Math.hypot(Math.abs(v) - 12.5, u);
        if ((Math.abs(u) < 3.5 && d > 7) || d < 4.5) {
          if (Math.abs(Math.abs(u) - 3) < 0.5 && d > 7) return B;
          return shade ? T(0.34, px, py) : W;
        }
        if (star < 4.6) return star > 3.6 ? B : star < 1.6 ? B : shade ? T(0.5, px, py) : W;
        if (d < 5.3) return B;
        const lit = -0.45 * u0 - 0.55 * v0 + 0.7 * Math.sqrt(Math.max(0, 1 - u0 * u0 - v0 * v0));
        return T(clamp(0.78 + (0.45 - lit) * 0.5, 0.38, 0.95), px, py);
      });
      path([[bx - 15, by - 9], [bx - 11, by - 14], [bx - 6, by - 16.5]], W, 4); dot(bx - 17, by - 4, W, 4);
    });
    kid(10, 49, t * TAU * 4 + 2.2, tone(0.1), 2);
    kid(19, 60, t * TAU * 4, tone(0.5), 4);
    line(6, 62.6, 63, 62.6, B, 3); line(12, 64, 24, 64, B, 2); line(34, 64.4, 56, 64.4, B, 2);
    for (let k = 0; k < 5; k++) {
      const q = (t * 4 + k / 5) % 1;
      const x = 44 - q * 14 + (k % 3) * 8, y = 60 - q * 5 - (k % 2) * 2;
      const r = q < 0.25 ? 1.3 : q < 0.7 ? 2.4 : 1.4;
      bead(x, y, r, q > 0.6 ? 0.35 : 0.12, r * 0.75);
    }
    for (let k = 0; k < 3; k++) {
      const x = 61 - ((t * 4 + k / 3) % 1) * 3, y = 10 + k * 5;
      streak([[x, y], [x + 4.5, y]], 2);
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
return giant_ball_roll_mono;
},
function(){
const crossword_puzzle_mono = (() => {
  // クロスワードの升目　12fps・48コマ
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

  const MAP = ["..#....", ".....#.", "#..#...", ".......", "...#..#", ".#.....", "....#.."];
  const ORDER = [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [4, 0], [4, 1], [4, 2], [4, 4], [4, 5]];
  const board = bake(() => {
    part(() => {
      rbox(4, 9, 48, 48, 2, bevel(0.62));
      for (let k = 0; k < 6; k++) { line(9 + k * 7, 10.6, 13 + k * 7, 10.6, W, 1); line(7 + k * 7, 55, 10 + k * 7, 55, B, 1); }
    });
    part(() => {
      box(6.5, 11.5, 43, 43, B);
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const x = 7 + c * 6, y = 12 + r * 6;
        if (MAP[r][c] === "#") { box(x, y, 5, 5, (lx, ly, px, py) => (px + py) % 6 === 0 ? W : B); }
        else { box(x, y, 5, 5, (lx, ly, px, py, u, v) => u > 0.65 || v > 0.65 ? T(0.3, px, py) : W); }
      }
    });
  });
  function scene(f) {
    g.set(board);
    const n = Math.min(ORDER.length, Math.floor(f / 3));
    const done = f >= 36 && f < 46;
    for (let k = 0; k < n; k++) {
      const c = ORDER[k][0], r = ORDER[k][1], x = 7 + c * 6, y = 12 + r * 6;
      const gold = done && c === 4;
      box(x, y, 5, 5, gold ? B : W);
      if (gold) { box(x + 0.6, y + 0.6, 3.8, 3.8, W); box(x + 1.3, y + 1.3, 2.4, 2.4, B); dot(x + 1.6, y + 1.6, W, 2); }
      else { box(x + 0.9, y + 0.9, 3.2, 3.2, tone(0.55)); line(x + 1, y + 2.6, x + 1.8, y + 3.4, B, 2); line(x + 1.8, y + 3.4, x + 3.4, y + 1.2, B, 2); }
    }
    if (done) {
      const k = (f - 36) % 5;
      spark(29, 9, k < 3 ? 3 : 2); spark(37, 54, k < 3 ? 2 : 3); spark(22, 30, 2);
    }
    const writing = f < 36;
    const dy = writing ? [0, 2, 3, 1][f % 4] : Math.round(Math.sin(f * 0.5));
    const dx = writing ? (f % 4 < 2 ? 0 : -1) : 0;
    xf(0.16, 61, 34, dx, dy);
    part(() => { rbox(57, 9, 9, 7, 2, cyl(0.45)); });
    part(() => { box(57, 16, 9, 4, cyl(0.3)); line(57, 17, 65, 17, B, 1); line(57, 18.6, 65, 18.6, B, 1); });
    part(() => {
      box(57, 20, 9, 30, (lx, ly, px, py) => lx < 59.5 ? W : lx > 62.5 ? T(0.68, px, py) : T(0.22, px, py));
      line(59.5, 20, 59.5, 49, B, 1); line(62.5, 20, 62.5, 49, B, 1);
    });
    part(() => {
      poly([[56.5, 49.5], [65.5, 49.5], [61, 61]], (lx, ly, px, py) => ly > 56.5 ? B : lx < 60 ? W : T(lx > 62 ? 0.55 : 0.2, px, py));
    });
    xf(0, 0, 0, 0, 0);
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
return crossword_puzzle_mono;
},
function(){
const kibasen_mono = (() => {
  // 騎馬戦　12fps・48コマ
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

  const skinP = cyl(0.14);
  function mini(x, y) {
    part(() => {
      ell(x, y, 5.5, 5.5, ball(0.0));
      shape(x - 6, y - 6, x + 6, y + 6, (lx, ly, px, py) => (Math.hypot(lx - x, ly - y) <= 6 && ly < y - 2 ? T(0.93, px, py) : 0));
      path([[x - 4, y - 3.6], [x - 1, y - 5]], W, 1);
    });
  }
  function team(x, d, sway, cap, shirt, hasCap, f) {
    const step = Math.sin(f / 48 * TAU * 4) * 1.5;
    const X = v => x + d * v;
    for (const k of [-10, 9]) {
      part(() => {
        tube(X(k), 49, X(k - 2 + step), 60, 2.4, 2, skinP);
        tube(X(k + 1), 49, X(k + 3 - step), 60, 2.4, 2, skinP);
        box(X(k - 2 + step) - 2.5, 59.6, 5.4, 2.6, tone(0.85)); box(X(k + 3 - step) - 2.5, 59.6, 5.4, 2.6, tone(0.85));
      });
      part(() => { tube(X(k), 44, X(k), 50, 4.5, 4.5, cyl(0.1)); box(X(k) - 4, 49, 9, 3, tone(0.85)); });
      const mx = X(k + (k > 0 ? 2 : 0));
      mini(mx, 39);
      box(X(k + (k > 0 ? 4 : 2)) - 0.5, 39.6, 1.4, 2.4, B);
    }
    part(() => { tube(X(-10), 46, X(10), 46, 2, 2, skinP); });
    const rx = X(sway);
    part(() => {
      tube(rx - d * 2, 40, X(sway + 6), 45, 2.6, 2.4, skinP);
      tube(rx - d, 27, rx - d * 2, 38, 4.8, 5, shirt);
      box(rx - d * 2 - 4.5, 36, 9, 4, tone(0.85));
    });
    const hx = rx + d, hy = 18;
    mini(hx, hy);
    box(hx + d * 2 - 0.5, hy - 0.4, 1.4, 2.4, B); line(hx + d * 2, hy + 3.4, hx + d * 3.4, hy + 3, B, 1);
    if (hasCap) part(() => {
      shape(hx - 7, hy - 8, hx + 7, hy - 1, (lx, ly, px, py) => (((lx - hx) / 6.5) ** 2 + ((ly - hy + 1) / 6.5) ** 2 <= 1 && ly <= hy - 1.7 ? cap(lx, ly, px, py, (lx - hx) / 6.5) : 0));
      box(hx + d * 5 - 2.5, hy - 3, 5, 2, B);
      line(hx - 3, hy - 6, hx, hy - 6.8, W, 2);
    });
  }
  const whiteCap = (lx, ly, px, py, u) => u > 0.35 ? T(0.3, px, py) : W;
  const redCap = (lx, ly, px, py, u) => T(u > 0.35 ? 0.92 : u < -0.3 ? 0.6 : 0.76, px, py);
  function scene(f, t) {
    const sway = Math.sin(t * TAU * 2) * 2.5;
    const lost = f >= 14 && f < 42;
    const reach = f < 6 ? 0 : f < 14 ? ease((f - 6) / 8) : f < 24 ? 1 - ease((f - 14) / 10) : 0;
    line(3, 63.6, 64, 63.6, B, 2);
    team(17, 1, sway, whiteCap, cyl(0.06), true, f);
    team(50, -1, sway * 0.7, redCap, cyl(0.6), !lost, f);
    const ax = 17 + sway, tx = lerp(ax + 7, 50 + sway * 0.7 - 7, reach), ty = lerp(30, 15, reach);
    part(() => { tube(ax + 1, 27, tx, ty, 2.6, 2, skinP); ell(tx, ty, 2.5, 2.5, ball(0.05)); });
    const bx = 50 - sway * 0.7;
    part(() => { tube(bx - 2, 28, bx - 9 - Math.sin(t * TAU * 4) * 2, 32 + Math.sin(t * TAU * 4) * 3, 2.6, 2, skinP); });
    if (lost) {
      const q = (f - 14) / 28;
      const x = 50 + Math.sin(q * Math.PI) * 9, y = 14 - Math.sin(q * Math.PI) * 6;
      xf(q * TAU, x, y, 0, 0);
      part(() => {
        shape(x - 7, y - 4, x + 7, y + 3, (lx, ly, px, py) => (((lx - x) / 6.5) ** 2 + ((ly - y - 2) / 6) ** 2 <= 1 && ly <= y + 2 ? redCap(lx, ly, px, py, (lx - x) / 6.5) : 0));
        line(x - 3, y - 1.6, x, y - 2.6, W, 2);
      });
      xf(0, 0, 0, 0, 0);
      if (q < 0.3) spark(48, 8, 2);
    }
    if (f % 16 < 8) { spark(33, 55, 1.4); spark(34, 8, f % 16 < 4 ? 2.4 : 1.4); }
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
return kibasen_mono;
},
function(){
const xiangqi_mono = (() => {
  // 中国象棋の盤　12fps・48コマ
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

  const PCS = [];
  for (const red of [false, true]) {
    const row = v => red ? 9 - v : v;
    [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0], [1, 2], [7, 2], [0, 3], [4, 3], [8, 3]].forEach(p => PCS.push({ c: p[0], r: row(p[1]), red }));
  }
  const GX = c => 10 + c * 6;
  const GY = r => r < 5 ? 8 + r * 5 : 37 + (r - 5) * 5;
  // 赤駒は白地に二重輪、黒駒は墨地に白い印
  function piece(x, y, red, lift) {
    if (lift > 0) ell(x + 0.6, y + 2, 3.4, 2, tone(0.6));
    const Y = y - lift;
    part(() => {
      ell(x, Y + 0.9, 3.2, 3, B);
      ell(x, Y, 3.2, 3, red ? W : B);
      if (red) {
        ell(x, Y, 2.4, 2.25, B); ell(x, Y, 1.7, 1.55, W);
        line(x - 0.9, Y, x + 0.9, Y, B, 2); line(x, Y - 0.9, x, Y + 0.9, B, 2);
      } else {
        ell(x, Y, 2.3, 2.15, W); ell(x, Y, 1.8, 1.65, B);
        dot(x, Y, W, 3);
      }
    });
  }
  const table = bake(() => {
    part(() => { rbox(4, 3, 60, 62, 2, bevel(0.56)); for (let k = 0; k < 5; k++) line(9 + k * 11, 4.6, 16 + k * 11, 4.4, W, 1); });
    part(() => { box(7, 6, 54, 56, (lx, ly, px, py) => (py % 9 === 0 && ((px + py * 5) % 23) < 9) ? B : W); });
    for (let c = 0; c < 9; c++) { line(GX(c), 8, GX(c), 28, B, 1); line(GX(c), 37, GX(c), 57, B, 1); }
    for (let r = 0; r < 10; r++) line(GX(0), GY(r), GX(8), GY(r), B, 1);
    line(GX(0), 28, GX(0), 37, B, 1); line(GX(8), 28, GX(8), 37, B, 1);
    line(GX(3), GY(0), GX(5), GY(2), B, 1); line(GX(5), GY(0), GX(3), GY(2), B, 1);
    line(GX(3), GY(7), GX(5), GY(9), B, 1); line(GX(5), GY(7), GX(3), GY(9), B, 1);
    box(10.5, 29.5, 47, 6, tone(0.3));
    line(10.5, 29.5, 57.5, 29.5, B, 2); line(10.5, 35.5, 57.5, 35.5, B, 2);
  });
  function scene(f) {
    g.set(table);
    for (let x = 12; x < 55; x += 7) {
      const o = Math.floor(f / 4) % 3;
      path([[x + o - 0.5, 33.2], [x + 1.5 + o, 31.6], [x + 3.5 + o, 33.2]], B, 2);
    }
    let go;
    if (f < 8) go = 0; else if (f < 20) go = ease((f - 8) / 12); else if (f < 34) go = 1; else go = 1 - ease((f - 34) / 12);
    const moving = PCS.find(p => p.red && p.c === 1 && p.r === 7);
    const target = PCS.find(p => !p.red && p.c === 1 && p.r === 2);
    const captured = f >= 20 && f < 40;
    for (const p of PCS) {
      if (p === moving || (p === target && captured)) continue;
      const back = p === target && f >= 40;
      piece(GX(p.c), GY(p.r), p.red, back ? Math.max(0, 8 - (f - 40)) : 0);
    }
    const mx = GX(1), my = Math.round(lerp(GY(7), GY(2), go));
    piece(mx, my, true, go > 0 && go < 1 ? 2 : 0);
    if (f >= 20 && f < 34) {
      const k = (f - 20) / 14, R = 5 + k * 8;
      const ring = [];
      for (let a = 0; a <= 24; a++) ring.push([mx + Math.cos(a * TAU / 24) * R, GY(2) + Math.sin(a * TAU / 24) * R]);
      if (k < 0.65) streak(ring, 2);
      else for (let a = 0; a < 24; a += 2) bead(ring[a][0], ring[a][1], 0.6, 0);
      if (f < 26) spark(mx + 7, GY(2) - 6, 3);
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
return xiangqi_mono;
},
function(){
const epilator_mono = (() => {
  // 光美容器　12fps・48コマ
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

  function scene(f) {
    const c = f % 24;
    const down = c < 6 ? ease(c / 6) : c < 16 ? 1 : 1 - ease((c - 16) / 8);
    const dy = Math.round((down - 1) * 5);
    part(() => {
      shape(2, 52, 56, 65, (lx, ly, px, py) => {
        const top = 53 + Math.pow((lx - 28) / 26, 2) * 5 + (lx > 14 && lx < 32 && down > 0.9 ? 1 : 0);
        if (ly < top || ly > top + 9 || lx < 4 || lx > 54) return 0;
        const d = ly - top;
        return d < 1.6 ? W : T(d < 5 ? 0.1 : 0.34, px, py);
      });
    });
    xf(0, 0, 0, 0, dy);
    part(() => { tube(32, 29, 52, 14, 9, 7, cyl(0.1)); ell(52, 14, 7, 7, ball(0.12)); });
    part(() => { tube(36, 26, 47, 18, 3.5, 3, cyl(0.58)); line(37, 23.6, 45, 17.8, W, 2); });
    part(() => { ell(45, 19.5, 2.5, 2.5, ball(0.3)); dot(44.4, 19, W, 2); });
    for (let k = 0; k < 3; k++) ell(50 + k * 2.2, 16 - k * 1.6, 0.8, 0.8, B);
    part(() => {
      poly([[14, 30], [28, 19], [40, 31], [31, 44], [31, 53], [13, 53], [13, 44]], (lx, ly, px, py) => lx + ly < 55 ? W : T(lx > 30 ? 0.36 : 0.1, px, py));
    });
    part(() => {
      box(13, 47, 19, 6, tone(0.7)); line(13, 47.2, 31, 47.2, W, 1);
      const lit = c >= 7 && c < 13;
      box(15, 48.8, 15, 4, B);
      box(16, 49.6, 13, 2.4, lit ? W : tone(0.66));
      if (!lit) line(17, 50, 20, 50, W, 2);
    });
    path([[17, 33], [24, 27]], W, 3); line(16, 36, 17, 35, W, 3);
    line(30, 43, 38, 32, B, 1); line(34, 21, 44, 13, W, 3);
    xf(0, 0, 0, 0, 0);
    if (c >= 7 && c < 16) {
      const k = (c - 7) / 9, R = 8 + k * 16;
      for (let a = 0; a <= 8; a++) {
        const th = -0.25 + a * (Math.PI + 0.5) / 8, len = a % 2 ? 2.4 : 4.4;
        const pt = s => [22 - Math.cos(th) * (R + s - 2), 52 - Math.sin(th) * (R * 0.55 + s * 0.6 - 2)];
        if (k < 0.75) streak([pt(0), pt(len)], 2);
        else { const p = pt(len); bead(p[0], p[1], 0.6, 0); }
      }
      if (c < 11) { spark(8, 45, 3); spark(39, 47, 2.2); streak([[12, 55], [34, 55]], 2); }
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
return epilator_mono;
},
function(){
const donut_maker_mono = (() => {
  // ドーナツメーカー　12fps・48コマ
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
  const body = sprite(() => {
    ell(34, 52, 30, 13, tone(0.84));
    box(4, 43, 61, 10, (lx, ly, px, py) => T(lx < 11 ? 0.42 : lx > 53 ? 0.86 : 0.66, px, py));
    part(() => {
      ell(34, 43, 30, 14, tone(0.5));
    });
    line(8, 53, 14, 58, W, 2);
    box(17, 63, 8, 2, B); box(44, 63, 8, 2, B);
    part(() => ell(34, 43, 27.5, 11.5, tone(0.76)));
  });
  const dome = sprite(() => { ell(34, 40, 30, 17, ball(0.62)); });
  function scene(f) {
    const T0 = (f + 30) % 48;
    const lid = T0 < 6 ? ease(T0 / 6) : T0 < 40 ? 1 : 1 - ease((T0 - 40) / 8);
    const bake0 = T0 < 8 ? 0 : T0 < 30 ? (T0 - 8) / 22 : 1;
    const cy = lerp(34, 21, lid), ry = lerp(8, 16, lid);
    const red = ball(0.62);
    if (lid > 0.3) {
      part(() => {
        ell(34, cy, 27, ry, red);
        ell(34, cy + 1, 23.6, ry - 3.4, B);
        ell(34, cy + 1, 23, ry - 4, tone(0.34));
        const sy = (ry - 4) / 12;
        for (const q of [[21, -5], [34, -6], [47, -5], [21, 4], [34, 5], [47, 4]]) {
          ell(q[0], cy + 1 + q[1] * sy, 5.4, 3.9 * sy, B);
          ell(q[0], cy + 1 + q[1] * sy, 4.4, 3 * sy, tone(0.62));
          ell(q[0], cy + 1 + q[1] * sy, 2, 1.4 * sy, W);
        }
      });
      part(() => { rbox(29, cy - ry - 2, 11, 4, 1, cyl(0.5)); });
    }
    stamp(body);
    const pos = [[19, 39], [34, 36], [49, 39], [19, 49], [34, 51], [49, 49]];
    pos.forEach((q, i) => {
      const x = q[0], y = q[1];
      ell(x, y, 7.8, 5.2, B);
      ell(x, y + 0.4, 6.4, 4, tone(0.34));
      const k = clamp(bake0 * 1.3 - i * 0.04, 0, 1);
      const puff = k * 2;
      const base = k < 0.35 ? 0.0 : k < 0.65 ? 0.14 : 0.42;
      part(() => {
        shape(x - 8, y - 8, x + 8, y + 6, (lx, ly, px, py) => {
          const ox = (lx - x) / (5.8 + k * 1.2), oy = (ly - y + puff * 0.5) / (3.6 + k * 1.1);
          const d = ox * ox + oy * oy;
          const ix = (lx - x) / 2.2, iy = (ly - y + puff * 0.5 + 0.5) / 1.3;
          if (d > 1 || ix * ix + iy * iy < 1) return 0;
          if (ix * ix + iy * iy < 2) return B;
          return T(clamp(base + ox * 0.12 + oy * 0.28 + (d > 0.72 ? 0.2 : -0.06), 0, 0.9), px, py);
        });
      });
      if (k > 0.75) { line(x - 4.4, y - puff - 0.4, x - 2.4, y - puff - 1.6, W, 2); }
    });
    part(() => { rbox(27, 57, 15, 5, 1, cyl(0.2)); box(31, 58.6, 2.4, 2, bake0 < 1 ? B : W); box(36, 58.6, 2.4, 2, tone(0.5)); });
    if (lid < 0.3) {
      stamp(dome);
      part(() => { rbox(27, 53, 15, 4, 1, cyl(0.45)); });
      path([[14, 34], [19, 29.5], [27, 27]], W, 4); dot(11, 38, W, 4);
    }
    if (bake0 > 0.5) for (let k = 0; k < 3; k++) {
      const q = (f / 24 + k / 3) % 1;
      const x = 18 + k * 16, y = 36 - q * 24;
      const pts = [];
      for (let j = 0; j < 6; j++) pts.push([x + Math.sin((j + q * 12) * 0.9) * 2, y - j]);
      streak(pts, 2);
    }
    if (T0 >= 30 && T0 < 40) { spark(9, 27, T0 % 4 < 2 ? 2.2 : 1.4); spark(59, 28, T0 % 4 < 2 ? 1.4 : 2.2); }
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
return donut_maker_mono;
},
function(){
const hot_carpet_mono = (() => {
  // ホットカーペット　12fps・48コマ
  const N = 48, K = 2.14, MX = 34, MY = 34;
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

  const A = [3, 45], Bp = [42, 29], D = [26, 62];
  const Cp = [Bp[0] + D[0] - A[0], Bp[1] + D[1] - A[1]];
  const edge = bake(() => {
    part(() => {
      poly([A, Bp, Cp, [Cp[0], Cp[1] + 3.5], [D[0], D[1] + 3.5], [A[0], A[1] + 3.5]], tone(0.72));
    });
  });
  function scene(f, t) {
    g.set(edge);
    const ux = Bp[0] - A[0], uy = Bp[1] - A[1], vx = D[0] - A[0], vy = D[1] - A[1], det = ux * vy - uy * vx;
    const R = ((t * 2) % 1) * 0.75;
    poly([A, Bp, Cp, D], (lx, ly, px, py) => {
      const ax = lx - A[0], ay = ly - A[1];
      const u = (ax * vy - ay * vx) / det, v = (ux * ay - uy * ax) / det;
      if (u < 0.02 || u > 0.98 || v < 0.03 || v > 0.97) return B;
      if (u < 0.06 || u > 0.94 || v < 0.09 || v > 0.91) return W;
      const heat = Math.abs(Math.hypot((u - 0.5) * 1.3, v - 0.5) - R);
      if (heat < 0.04) return W;
      if (heat < 0.075) return B;
      const a = Math.floor(u * 8) % 2, b = Math.floor(v * 5) % 2;
      return T(a && b ? 0.86 : a || b ? 0.5 : 0.12, px, py);
    });
    part(() => {
      rbox(51, 47, 13, 9, 2, bevel(0.3));
      box(54, 49, 4, 3, B); box(55, 49.8, 2, 1.4, f % 24 < 14 ? W : tone(0.5)); ell(61, 50, 1, 1, B);
      line(54, 53.6, 61, 53.6, B, 1);
    });
    const s = ease(f < 12 ? 0 : f < 24 ? (f - 12) / 10 : f < 36 ? 1 : 1 - (f - 36) / 10);
    const br = Math.sin(t * TAU * 2) * 0.6;
    const fur = d => (lx, ly, px, py, u, v) => T(clamp(d + (v || 0) * 0.14 + (u || 0) * 0.06, 0, 0.8), px, py);
    part(() => {
      tube(44, 42, 52, 39 - s * 2, 3.5, 2, cyl(0.3));
      tube(52, 39 - s * 2, 47 - s * 3, 32 - s * 6, 2.4, 1.8, cyl(0.3));
      line(50, 36 - s * 3, 53, 37 - s * 3, B, 2); line(48, 33 - s * 5, 50, 32 - s * 5, B, 2);
    });
    part(() => {
      ell(35 + s, 42 - br - s * 2, 13 + s * 2, 8.5 + br - s, fur(0.26));
      for (const q of [31, 37, 43]) path([[q + s, 34 - br - s], [q + 2 + s, 36.6 - s], [q + 2 + s, 39 - s]], B, 3);
    });
    const px0 = 24 - s * 9;
    part(() => {
      tube(30, 46, px0, 48 + s * 2, 3, 2.6, cyl(0.05));
      tube(34, 48, px0 + 6, 51 + s * 2, 3, 2.6, cyl(0.05));
      for (const p of [[px0, 48 + s * 2], [px0 + 6, 51 + s * 2]]) line(p[0] - 2.4, p[1] - 0.5, p[0] - 1, p[1] - 0.3, B, 1);
    });
    const hx = 25 - s * 2, hy = 38 - s * 5;
    part(() => {
      poly([[hx - 8, hy - 2], [hx - 8, hy - 12], [hx - 1, hy - 7]], tone(0.34));
      poly([[hx + 8, hy - 2], [hx + 8, hy - 12], [hx + 1, hy - 7]], tone(0.5));
      poly([[hx - 6.6, hy - 5], [hx - 6.8, hy - 9.6], [hx - 3.4, hy - 7]], B);
      poly([[hx + 6.6, hy - 5], [hx + 6.8, hy - 9.6], [hx + 3.4, hy - 7]], B);
      ell(hx, hy, 9, 8, fur(0.18));
      ell(hx, hy + 3, 5.4, 3.8, W);
    });
    for (const e of [-4, 4]) {
      if (s > 0.5) path([[hx + e - 2, hy - 1.4], [hx + e, hy + 0.2], [hx + e + 2, hy - 1.4]], B, 2);
      else line(hx + e - 2, hy - 1, hx + e + 2, hy - 1, B, 2);
    }
    box(hx - 0.8, hy + 1.4, 1.8, 1.4, B); path([[hx - 1.6, hy + 4], [hx, hy + 3], [hx + 1.6, hy + 4]], B, 1);
    if (s > 0.8) { box(hx - 1, hy + 4, 3, 3, B); dot(hx + 0.4, hy + 5.6, W, 2); }
    line(hx - 2, hy - 7, hx - 2, hy - 4.6, B, 2); line(hx + 1.4, hy - 7, hx + 1.4, hy - 4.6, B, 2);
    for (const e of [-1, 1]) { line(hx + e * 6, hy + 2.4, hx + e * 11, hy + 1.6, B, 1); line(hx + e * 6, hy + 3.8, hx + e * 10.6, hy + 4.6, B, 1); }
    [[8, 40], [17, 26], [45, 22], [59, 38], [36, 20]].forEach((q, k) => {
      const v = (t * 2 + k * 0.2) % 1;
      const pts = [];
      for (let j = 0; j < 7; j += 1.5) pts.push([q[0] + Math.sin((j + v * 10) * 0.9) * 1.6, q[1] - v * 10 - j]);
      streak(pts, v < 0.6 ? 2 : 1);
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
return hot_carpet_mono;
},
function(){
const evaporative_cooler_mono = (() => {
  // 冷風扇　12fps・48コマ
  const N = 48, K = 2.1, MX = 34, MY = 34;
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

  const tower = bake(() => {
    part(() => {
      poly([[29, 8], [38, 5], [38, 56], [29, 61]], (lx, ly, px, py) => T(lx > 34 ? 0.66 : 0.44, px, py));
      poly([[5, 8], [15, 5], [38, 5], [29, 8]], W);
      for (let y = 46; y < 56; y += 3) line(31, y, 36, y - 1.6, B, 2);
    });
    part(() => {
      rbox(5, 8, 25, 54, 3, bevel(0.05));
      box(8, 11, 18, 4, B);
      line(10, 13, 13, 13, W, 3); dot(16, 13, W, 3); dot(20, 13, W, 2); dot(24, 13, W, 3);
    });
  });
  function scene(f, t) {
    g.set(tower);
    part(() => {
      box(8, 18, 19, 25, B);
      const tilt = Math.sin(t * TAU) * 2;
      for (let k = 0; k < 6; k++) {
        const y = 19 + k * 4;
        poly([[8.6, y], [26, y + tilt * 0.4], [26, y + 2.3 + tilt * 0.4], [8.6, y + 2.3]], tone(0.2));
        line(8.6, y, 26, y + tilt * 0.4, W, 2);
      }
      line(17, 18, 17, 42, B, 2);
    });
    part(() => {
      box(8, 47, 19, 12, (lx, ly, px, py) => {
        const w = 51 + Math.sin(lx * 0.6 + t * TAU * 3) * 1.2;
        return ly < w ? W : ly < w + 1 ? B : T(lx > 22 ? 0.72 : 0.45, px, py);
      });
      line(10, 49, 10, 56, W, 3);
    });
    for (let k = 0; k < 3; k++) { const v = (t * 3 + k / 3) % 1; ell(14 + k * 4, 57 - v * 4, 0.8, 0.8, W); }
    for (const x of [8, 22, 33]) part(() => { ell(x + 1, 63, 2.6, 2.6, ball(0.75)); dot(x + 1, 63, W, 2); });
    for (let k = 0; k < 4; k++) {
      const y0 = 21 + k * 6.5, x0 = 32;
      let pts = [];
      for (let j = 0; j <= 30; j++) {
        const ph = ((j - f * 30 / 16 - k * 7) % 30 + 30) % 30;
        if (ph <= 19 && j < 30) pts.push([x0 + j, y0 + (k - 1.5) * j * 0.22 + Math.sin(j * 0.32 + k) * 2]);
        else { if (pts.length > 2) streak(pts, 2); pts = []; }
      }
    }
    for (let k = 0; k < 5; k++) {
      const v = (t * 2 + k / 5) % 1;
      const x = 40 + v * 21, y = 28 + (k - 2) * (4 + v * 6) + Math.sin(v * TAU + k) * 2;
      const r = k % 2 ? 2.2 : 3.2;
      post.push(() => {
        const X = Math.round(sx(x)), Y = Math.round(sy(y)), n = Math.round(r * K);
        for (let j = -n - 2; j <= n + 2; j++) for (let i = -n - 2; i <= n + 2; i++) {
          const d = Math.abs(i) + Math.abs(j);
          if (d <= n) pset(X + i, Y + j, d >= n - 1 || (i === 0 && j > 0) || (j === 0 && i > 0) ? B : i + j > 2 ? T(0.4, X + i, Y + j) : W);
          else if (d <= n + 2) pset(X + i, Y + j, B);
        }
      });
    }
    if (f % 16 < 8) spark(58, 10, f % 16 < 4 ? 2.2 : 1.4);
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
return evaporative_cooler_mono;
}
]);
