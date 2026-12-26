window.pixelBatch("5321-mono",[
function(){
const chigaidana_mono = (() => {
  // 床の間の違い棚　12fps・48コマ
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

  const alcove = bake(() => {
    part(() => {
      box(8, 6, 52, 58, (lx, ly, px, py) => (Math.round(lx) % 9 === 0 && (py & 1)) || ly < 10 ? T(0.4, px, py) : ((px * 5 + py * 11) % 41 === 0 ? B : W));
      box(8, 40, 52, 2, tone(0.34));
    });
    for (const x of [4, 59]) part(() => {
      box(x, 3, 5, 62, (lx, ly, px, py) => T(lx < x + 1.5 ? 0.45 : lx > x + 2.5 ? 0.9 : 0.68, px, py));
      line(x + 1.6, 8, x + 1.6, 30, W, 1); line(x + 2.6, 34, x + 2.6, 58, B, 1);
    });
    part(() => { rbox(3, 2, 62, 6, 1, bevel(0.5)); line(8, 4, 30, 4, W, 1); line(34, 5.6, 58, 5.6, B, 1); });
    part(() => {
      rbox(8, 49, 52, 14, 1, bevel(0.66));
      box(11, 52, 22, 9, W); box(35, 52, 22, 9, W);
      line(11, 52.4, 32, 52.4, B, 2); line(35, 52.4, 56, 52.4, B, 2);
      ell(30, 57, 1.5, 1.5, B); ell(38, 57, 1.5, 1.5, B);
      for (const q of [[17, 58], [20, 55], [23, 59], [48, 55], [51, 58]]) {
        path([[q[0] - 1.4, q[1] - 1.4], [q[0], q[1]], [q[0] + 2, q[1] - 2]], B, 2); dot(q[0], q[1] - 2, B, 2);
      }
      rbox(8, 46, 52, 4, 1, bevel(0.3));
    });
    const board = (x, y, w) => part(() => { rbox(x, y, w, 5, 1, bevel(0.6)); line(x + 3, y + 1.6, x + w - 8, y + 1.6, W, 1); line(x + 6, y + 3, x + w - 4, y + 3, B, 1); });
    part(() => { box(32, 28, 5, 11, (lx, ly, px, py) => T(lx < 33.5 ? 0.4 : lx > 34.5 ? 0.9 : 0.66, px, py)); });
    board(9, 24, 29);
    board(31, 38, 28);
    part(() => { box(8, 21, 3, 4, tone(0.6)); box(56, 35, 3, 4, tone(0.6)); });
    part(() => {
      ell(20, 18, 7.5, 6.5, ball(0.58));
      box(18, 10, 5, 3, tone(0.6)); box(16, 9, 9, 2, tone(0.3)); box(17, 23, 7, 1, B);
      path([[13.4, 18], [15.6, 20], [17.8, 18], [20, 20], [22.2, 18], [24.4, 20], [26.6, 18]], W, 2);
      path([[14.6, 16], [16, 13.8], [18, 12.6]], W, 3);
    });
    path([[21, 9], [22.6, 7], [25, 4.6]], B, 2);
    for (const q of [[25.6, 5.6], [22, 5.6]]) part(() => { ell(q[0], q[1], 1.6, 1.4, W); dot(q[0], q[1], B, 2); });
    part(() => {
      tube(37, 34, 53, 34, 3.6, 3.6, cyl(0.08));
      for (const x of [36, 54]) ell(x, 34, 2, 4.6, ball(0.6));
      box(43, 31, 4, 8, tone(0.82)); line(44, 31, 48, 37, W, 2);
      line(39, 32.6, 41, 32.6, B, 1); line(49, 35.4, 52, 35.4, B, 1);
    });
  });
  function scene(f, t) {
    g.set(alcove);
    const gx = f < 24 ? 20 : 45, gy = f < 24 ? 18 : 34;
    const k = (f % 24) / 24;
    if (k > 0.15) {
      spark(gx - 4 + k * 7, gy - 2, k < 0.4 || k > 0.8 ? 1.4 : 3);
      spark(gx + 6, gy - 6, k > 0.4 && k < 0.7 ? 2.2 : 1.2);
    }
    if (f >= 20 && f < 28) { const u = (f - 20) / 8; spark(lerp(26, 40, u), lerp(20, 31, u), 2.2); }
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
return chigaidana_mono;
},
function(){
const key_hook_rack_mono = (() => {
  // 壁掛けの鍵フック　12fps・48コマ
  const N = 48, K = 2.05, MX = 34, MY = 34;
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

  function key(x, y, a, d, kind) {
    xf(a, x, y, 0, 0);
    part(() => {
      ell(x, y + 5, 4.5, 4.5, ball(d));
      ell(x, y + 5, 2, 2, B);
      ell(x, y + 5, 1.2, 1.2, W);
      box(x - 1, y + 9, 3, 12, (lx, ly, px, py) => lx < x ? W : T(d + 0.2, px, py));
      box(x + 2, y + 15, 2, 2, tone(d + 0.2)); box(x + 2, y + 19, 3, 2, tone(d + 0.2));
    });
    if (kind !== null) {
      part(() => { line(x - 1, y + 8, x - 5, y + 13, B, 3); });
      part(() => { rbox(x - 8, y + 12, 6, 9, 2, cyl(kind)); ell(x - 5, y + 14.6, 1, 1, kind > 0.4 ? W : B); line(x - 6.6, y + 18, x - 3.4, y + 18, kind > 0.4 ? W : B, 2); });
    }
    xf(0, 0, 0, 0, 0);
  }
  function scene(f, t) {
    let fly = 0, shake = 0;
    if (f < 12) { fly = 1 - ease(f / 12); }
    else if (f < 36) { const k = (f - 12) / 24; shake = Math.sin(k * TAU * 2.5) * (1 - k); }
    else if (f >= 40) fly = ease((f - 40) / 8);
    const jolt = f >= 12 && f < 18 ? (f % 2 ? 1 : -1) : 0;
    xf(0, 0, 0, jolt, 0);
    part(() => {
      poly([[34, 3], [63, 24], [63, 30], [5, 30], [5, 24]], tone(0.3));
      box(7, 24, 55, 17, tone(0.3));
      box(7, 39, 55, 2, tone(0.7));
      for (const y of [20, 28, 35]) line(y < 24 ? 18 : 9, y, y < 24 ? 50 : 59, y, B, 1);
      for (const x of [15, 33, 52]) line(x - 2, 32, x + 1, 32, B, 2);
    });
    part(() => {
      tube(5, 25, 34, 4, 3, 3, cyl(0.72));
      tube(34, 4, 63, 25, 3, 3, cyl(0.72));
      for (let k = 1; k < 6; k++) {
        const u = k / 6;
        line(5 + 29 * u - 1.4, 25 - 21 * u - 2, 5 + 29 * u + 1.4, 25 - 21 * u + 2, B, 1);
        line(34 + 29 * u + 1.4, 4 + 21 * u - 2, 34 + 29 * u - 1.4, 4 + 21 * u + 2, B, 1);
      }
    });
    part(() => { ell(34, 17, 5, 5, W); ell(34, 17, 3.6, 3.6, B); line(34, 13.6, 34, 20.4, W, 2); line(30.6, 17, 37.4, 17, W, 2); });
    for (const x of [16, 34, 52]) part(() => { rbox(x - 3, 29, 7, 5, 1, cyl(0.4)); box(x - 1, 34, 3, 3, tone(0.62)); box(x, 37, 4, 2, tone(0.62)); dot(x - 1, 30.4, W, 2); });
    xf(0, 0, 0, 0, 0);
    const sw = shake * 0.28 + Math.sin(t * TAU) * 0.05;
    key(16 + jolt, 35, sw, 0.04, 0.12);
    key(34 + jolt, 35, -sw * 0.8, 0.34, null);
    if (fly < 0.98) key(52 + jolt - fly * 4, 35 + fly * 7, -shake * 0.5 - fly * 0.7, 0.3, 0.74);
    if (f >= 12 && f < 24) {
      const k = f % 4 < 2 ? 2.2 : 1.4;
      spark(61, 37, k); spark(43, 49, 3.6 - k); spark(7, 45, k);
      streak([[61, 45], [64, 43]], 2); streak([[61, 50], [65, 50]], 2); streak([[4, 55], [6, 53]], 2);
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
return key_hook_rack_mono;
},
function(){
const iko_rack_mono = (() => {
  // 着物を掛ける衣桁　12fps・48コマ
  const N = 48, K = 2.06, MX = 34, MY = 34;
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

  function crane(x, y, d) {
    const P = (a, b) => [x + a * d, y + b];
    path([P(-5, -4), P(-2.4, -3.4), P(0, 0)], W, 3); path([P(5, -4), P(2.4, -3.4), P(0, 0)], W, 3);
    line(P(-4.4, -2)[0], y - 2, P(-1, 0.6)[0], y + 0.6, W, 1); line(P(4.4, -2)[0], y - 2, P(1, 0.6)[0], y + 0.6, W, 1);
    path([P(-1.4, 1), P(1.4, 0.6), P(2.6, -1.4), P(4, -1.4)], W, 3);
    line(P(-1.4, 1.6)[0], y + 1.6, P(-3.6, 3.6)[0], y + 3.6, W, 2);
    dot(P(3.2, -2.2)[0], y - 2.2, W, 2);
  }
  const robe = bake(() => {
    for (const x of [13, 55]) part(() => {
      box(x - 2, 6, 5, 56, (lx, ly, px, py) => lx < x - 0.8 ? T(0.5, px, py) : B);
      line(x - 0.4, 12, x - 0.4, 54, W, 1);
      rbox(x - 7, 60, 15, 5, 1, bevel(0.72));
      box(x - 2, 56, 5, 3, tone(0.2)); line(x - 2, 58.6, x + 3, 58.6, B, 1);
    });
    part(() => {
      rbox(2, 5, 65, 6, 2, bevel(0.82));
      line(9, 6.4, 58, 6.4, W, 1);
      for (const x of [2, 61]) { box(x, 5, 6, 6, tone(0.18)); line(x, 5.4, x + 5, 5.4, W, 2); line(x, 9.6, x + 5, 9.6, B, 2); dot(x + 2.5, 7.6, B, 3); }
      for (const x of [12, 33, 54]) { box(x, 6, 3, 4, tone(0.2)); dot(x + 0.6, 6.6, W, 2); }
    });
    part(() => {
      poly([[24, 8], [44, 8], [46, 30], [51, 52], [57, 60], [11, 60], [17, 52], [22, 30]], (lx, ly, px, py) => T(lx < 27 ? 0.74 : lx > 43 ? 0.94 : 0.86, px, py));
      line(27, 30, 21, 54, B, 2); line(41, 30, 47, 54, B, 2); line(31, 40, 30, 54, B, 2);
    });
    for (const s of [-1, 1]) part(() => {
      const X = v => 34 + s * v;
      poly([[X(9), 8], [X(30), 10], [X(30), 36], [X(25), 39], [X(14), 37], [X(10), 26]], tone(s < 0 ? 0.78 : 0.88));
      path([[X(28.6), 12], [X(28.6), 34.6], [X(24.6), 37.2], [X(15), 35.6]], W, 2);
      for (const q of [[18, 18], [24, 28], [15, 28]]) {
        for (let a = 0; a < 5; a++) ell(X(q[0]) + Math.cos(a * TAU / 5 - 1.57) * 1.9, q[1] + Math.sin(a * TAU / 5 - 1.57) * 1.9, 1.2, 1.2, W);
        dot(X(q[0]), q[1], B, 3);
      }
    });
    part(() => {
      poly([[28, 8], [31, 8], [36, 20], [34, 22]], tone(0.24));
      poly([[40, 8], [37, 8], [32, 18], [34, 22]], W);
      line(34, 21, 34, 57, W, 2); line(33, 22, 33, 56, B, 1);
    });
    part(() => {
      poly([[17, 52], [33, 52], [33, 61], [10, 61], [11, 58]], tone(0.5));
      poly([[35, 52], [51, 52], [57, 58], [58, 61], [35, 61]], tone(0.5));
      for (const a of [11, 36]) { line(a, 59.6, a + 21, 59.6, B, 2); line(a, 61, a + 21, 61, W, 2); }
      for (let x = 14; x < 56; x += 7) path([[x - 1, 57.4], [x + 1, 55.6], [x + 3, 57.4]], W, 2);
    });
    crane(21, 49, 1); crane(46, 45, -1); crane(27, 37, 1); crane(42, 29, -1);
  });
  function scene(f) {
    g.set(robe);
    const at = [[21, 49], [46, 45], [27, 37], [42, 29]];
    const k = Math.floor(f / 12), j = f % 12;
    const q = at[k % 4];
    spark(q[0] + 3, q[1] - 3, j < 3 ? 1.4 : j < 8 ? 3.2 : 2.2);
    if (j > 4) spark(q[0] - 4, q[1] + 2, 1.4);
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
return iko_rack_mono;
},
function(){
const choba_lattice_mono = (() => {
  // 帳場格子と銭箱　12fps・48コマ
  const N = 48, K = 2.0, MX = 34, MY = 34;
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

  const wood = d => (lx, ly, px, py, u) => T(u < -0.4 ? d - 0.24 : u > 0.4 ? d + 0.2 : d, px, py);
  const shop = bake(() => {
    part(() => { for (let x = 17; x <= 50; x += 6) box(x, 13, 3, 27, wood(0.6)); });
    part(() => { rbox(13, 10, 43, 5, 1, bevel(0.5)); line(16, 11.4, 34, 11.4, W, 1); });
    part(() => { rbox(13, 30, 43, 3, 0, bevel(0.5)); });
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v;
      part(() => { for (const v of [25, 29]) { const y = 13 + (v - 21) * 0.9; tube(X(v), y, X(v), y + 34, 1.5, 1.5, cyl(0.55)); } });
      part(() => {
        tube(X(21), 11, X(31), 21, 2.4, 2.4, cyl(0.46));
        tube(X(21), 33, X(31), 44, 1.8, 1.8, cyl(0.56));
        tube(X(31), 19, X(31), 58, 2.4, 2.4, cyl(0.46));
        tube(X(21), 9, X(21), 40, 2.4, 2.4, cyl(0.46));
        ell(X(31), 19, 2.8, 2.2, ball(0.2)); ell(X(21), 9, 2.8, 2.2, ball(0.2));
      });
    }
    part(() => {
      poly([[14, 40], [54, 40], [58, 49], [10, 49]], (lx, ly, px, py) => (py % 6 === 0 && ((px + py) % 17) < 8) ? B : T(0.3, px, py));
      line(15, 41, 53, 41, W, 2);
    });
    part(() => {
      box(10, 49, 49, 4, tone(0.66)); line(10, 49.4, 58, 49.4, W, 2);
      box(13, 53, 4, 10, tone(0.84)); box(52, 53, 4, 10, tone(0.84));
      box(17, 53, 35, 5, tone(0.66)); line(31, 55.4, 37, 55.4, W, 3); dot(34, 55.4, B, 2);
    });
    part(() => {
      poly([[14, 40], [26, 38], [26, 47], [13, 48]], W);
      poly([[26, 38], [38, 40], [39, 48], [26, 47]], (lx, ly, px, py) => lx < 28 ? T(0.3, px, py) : W);
      for (let k = 0; k < 4; k++) { line(16 + k * 3, 41, 15 + k * 3, 45 - (k % 2), B, 2); line(29 + k * 3, 42, 29 + k * 3, 45 - (k % 2), B, 2); }
      line(26, 38, 26, 47, B, 2);
    });
  });
  function scene(f) {
    g.set(shop);
    const flip = (f % 24) / 12;
    if (flip < 1) {
      const a = Math.PI * ease(flip);
      part(() => {
        const ex = 26 + Math.cos(a) * 12, ey = 40 - Math.sin(a) * 9;
        poly([[26, 38], [ex, ey], [ex, ey + 7 - Math.sin(a) * 2], [26, 47]], tone(Math.cos(a) > 0 ? 0 : 0.18));
        line(lerp(26, ex, 0.3), lerp(40.6, ey + 3, 0.3), lerp(26, ex, 0.8), lerp(40.6, ey + 3, 0.8), B, 1);
      });
    }
    part(() => {
      rbox(42, 36, 15, 12, 1, bevel(0.76));
      box(44, 38, 11, 3, B); line(46, 39, 52, 39, W, 1);
      for (const x of [43, 55]) { line(x, 37, x, 46.4, W, 1); }
      ell(49.5, 44, 2.2, 2.2, W); dot(49.5, 44, B, 3);
    });
    const c = f % 16;
    if (c < 11) {
      const y = lerp(13, 36, Math.pow(c / 10, 1.6));
      const w = [3.2, 2, 0.9, 2][Math.floor(f / 2) % 4];
      bead(49, y, w, 0.08, 3.2);
      if (w > 2.5) bead(49, y, 0.7, 1);
    } else {
      spark(45, 35, c < 13 ? 2.2 : 1.4); spark(55, 34, c < 13 ? 1.4 : 2.2);
      streak([[49, 29], [49, 32]], 2);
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
return choba_lattice_mono;
},
function(){
const drafting_brush_mono = (() => {
  // 製図用の羽根ぼうき　12fps・48コマ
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

  const paper = bake(() => {
    part(() => {
      poly([[9, 37], [62, 37], [66, 64], [3, 64]], W);
      line(9, 38.4, 61, 38.4, B, 1);
      for (let y = 44; y < 63; y += 6) for (let x = 9 - (y - 38) / 6; x < 60 + (y - 38) / 8; x += 1.4) dot(x, y, B, 1);
      for (let x = 14; x < 60; x += 8) for (let v = 0; v <= 1; v += 0.06) dot(lerp(x, 34 + (x - 34) * 1.14, v), lerp(39, 62, v), B, 1);
    });
    line(13, 58, 28, 45, B, 2); line(28, 45, 44, 58, B, 2); line(13, 58, 56, 58, B, 2); line(44, 45, 56, 45, B, 2); line(56, 45, 56, 58, B, 2); line(44, 45, 44, 58, B, 2);
    for (let a = 0; a < 20; a++) line(28 + Math.cos(a * TAU / 20) * 5, 53 + Math.sin(a * TAU / 20) * 4, 28 + Math.cos((a + 1) * TAU / 20) * 5, 53 + Math.sin((a + 1) * TAU / 20) * 4, B, 1);
  });
  function scene(f) {
    g.set(paper);
    let bx, lift;
    if (f < 6) { bx = 18; lift = 1 - ease(f / 6); }
    else if (f < 28) { bx = lerp(18, 47, ease((f - 6) / 22)); lift = 0; }
    else { bx = lerp(47, 18, ease((f - 28) / 18)); lift = ease((f - 28) / 6); }
    const dens = k => k % 3 === 0 ? 0.25 : k % 3 === 1 ? 0.6 : 0.9;
    const crumb = (x, y, k) => { const r = k % 2 ? 1.5 : 1.1; ell(x + 1, y + 0.4, r + 0.6, 1.5, B); ell(x + 1, y + 0.4, r - 0.3, 0.6, tone(dens(k))); };
    const flying = [];
    for (let k = 0; k < 22; k++) {
      const x = 11 + (k * 17) % 47, y = 46 + (k * 7) % 14;
      const hit = 6 + Math.max(0, (x - 16) / 40) * 19;
      if (f < hit) crumb(x, y, k);
      else if (f < hit + 10) {
        const v = (f - hit) / 10;
        flying.push([Math.min(62, x + v * (8 + k % 7)), y - Math.sin(v * Math.PI * 0.8) * (10 + k % 9), k]);
      } else if (f >= 38) {
        if ((f - 38) / 10 * 22 > k) crumb(x, y, k);
      }
    }
    const hop = Math.round(lift * 5);
    const ang = f >= 6 && f < 28 ? -0.18 + Math.sin((f - 6) / 22 * Math.PI) * 0.36 : -0.18 * (lift < 1 ? 1 - lift : 0);
    xf(ang, bx + 2, 26, 0, -hop);
    const cx = bx + 2;
    part(() => {
      for (let k = -4; k <= 4; k++) {
        const tipX = cx + k * 3.1 - 3, tipY = 51 - Math.abs(k) * 1.6 - (k % 2 ? 2 : 0);
        tube(cx + k * 1.6, 25, tipX, tipY - 7, 2.6, 3, cyl(k % 2 ? 0.16 : 0.0));
        tube(tipX + 1, tipY - 8, tipX, tipY, 3, 1, cyl(k % 2 ? 0.56 : 0.72));
        line(cx + k * 1.6, 28, tipX + 0.6, tipY - 8, B, 1);
      }
    });
    part(() => { rbox(cx - 9, 20, 19, 8, 2, bevel(0.64)); line(cx - 7, 23.6, cx + 7, 23.6, W, 2); line(cx - 7, 25.4, cx + 7, 25.4, B, 2); });
    part(() => { tube(cx, 20, cx + 3, 10, 3.5, 4, cyl(0.42)); ell(cx + 3, 10, 4.5, 4.5, ball(0.42)); ell(cx + 3, 10, 1.6, 1.6, B); ell(cx + 3, 10, 0.7, 0.7, W); });
    xf(0, 0, 0, 0, 0);
    for (const p of flying) bead(p[0] + 1, p[1] + 0.4, p[2] % 2 ? 1.3 : 0.9, dens(p[2]), 0.9);
    if (f >= 30 && f < 40) { spark(12, 50, f % 4 < 2 ? 3 : 2.2); spark(50, 46, f % 4 < 2 ? 2.2 : 3); }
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
return drafting_brush_mono;
},
function(){
const suiteki_mono = (() => {
  // 硯の水滴　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  // 硯：黒い石肌
  lay(() => {
    P([[10, 38], [58, 38], [63, 55], [5, 55]], vg(38, 55, 0.5, 0.3));
    P([[5, 55], [63, 55], [63, 61], [5, 61]], 0.12);
    R(6, 55.3, 56, 1, 1);
    L(11, 39.2, 57, 39.2, 0.8, 1);
    P([[13, 42], [55, 42], [58, 52], [10, 52]], 0.1);
    PL([[13, 42], [55, 42], [58, 52]], 0.6, 0.9);
    for (let x = 9; x < 62; x += 7) L(x, 58, x + 3, 59, 0.5, 0.55);
  });
  // 墨の池
  E(42, 48, 14, 4.5, 0);
  ring(42, 48, 13, 3.8, 0.6, 0.85, 0.15, 1.7);
  L(33, 46, 40, 46, 0.8, 1);
  if (t >= 20 && t < 44) {
    for (const d of [0, 8]) {
      const r = (t - 20 - d) * 0.8 + 2;
      if (t - 20 < d || r > 13) continue;
      ring(42, 48, r, r * 0.33, r < 8 ? 0.7 : 0.45, 1);
    }
  }
  // 蛙形の銅の水差し
  const br = t % 24 < 12 ? 0 : 1;
  lay(() => {
    E(12, 39, 6, 4, ball(12, 39, 6, 4, 0.15, 0.7));
    E(29, 41, 4, 2.5, ball(29, 41, 4, 2.5, 0.15, 0.75));
  });
  lay(() => {
    E(19, 30 + br, 13, 11 - br * 0.5, ball(19, 30, 13, 11, 0.08, 0.95));
    for (const [x, y, r] of [[13, 31, 1.6], [18, 27, 1], [11.5, 26, 0.8], [15, 36, 1.1]]) {
      E(x, y + br, r, r, 0.05);
      dot(x - 0.4, y - 0.6 + br, 1, 0);
    }
  });
  lay(() => {
    E(26, 20 + br, 10, 8, ball(26, 20, 10, 8, 0.2, 0.95));
    E(21, 13 + br, 4.8, 4.8, ball(21, 13, 4.8, 4.8, 0.3, 1));
    E(31, 13 + br, 4.8, 4.8, ball(31, 13, 4.8, 4.8, 0.2, 0.95));
  });
  lay(() => {
    P([[32, 22 + br], [40, 23.5 + br], [40, 29.5 + br], [32, 28 + br]], vg(22, 29, 0.95, 0.35));
    E(40, 26.5 + br, 2.2, 3.2, 0.9);
    E(40.3, 26.5 + br, 0.9, 1.7, 0);
  });
  PL([[18, 22 + br], [24, 25.2 + br], [33, 25 + br]], 0.9, 0);
  const blink = t > 40 && t < 43;
  for (const ex of [21, 31]) {
    if (blink) L(ex - 2, 13 + br, ex + 2, 13 + br, 1, 0);
    else {
      E(ex, 13 + br, 2.9, 2.9, 1);
      E(ex, 13 + br, 2.1, 2.3, 0);
      dot(ex - 0.8, 12 + br, 2, 0);
    }
  }
  E(25, 34 + br, 3, 2, 0.95);
  lay(() => {
    E(27, 39, 3.8, 2.2, ball(27, 39, 3.8, 2.2, 0.35, 1));
    for (const x of [25.5, 27.5, 29.5]) L(x, 39.5, x, 41, 0.45, 0);
  });
  // 雫
  const drop = (x, y, rx, ry) => lay(() => {
    E(x, y, rx, ry, 0);
    P([[x - rx * 0.9, y - ry * 0.4], [x, y - ry * 2], [x + rx * 0.9, y - ry * 0.4]], 0);
  }, 0);
  if (t < 12) {
    drop(41.5, 29.5 + br + (t > 6 ? 1 : 0), t > 6 ? 1.7 : 1.1, t > 6 ? 2 : 1.2);
    dot(41, 29 + br, 1, 0);
  } else if (t < 20) {
    const y = 30 + (t - 12) * (t - 12) * 0.36;
    drop(42, y, 1.8, 2.3);
    dot(41.3, y - 0.5, 2, 0);
    streak(42, y - 7, 42, y - 5);
  } else if (t < 25) {
    const k = t - 20;
    dot(40 - k, 46 - k, 3);
    dot(44 + k, 46 - k, 3);
    dot(42, 44 - k, 2);
  }
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return suiteki_mono;
},
function(){
const mimeograph_mono = (() => {
  // 謄写版の印刷器　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  let lift = 0;
  if (t >= 24 && t < 30) lift = (t - 23) / 6;
  else if (t >= 30 && t < 42) lift = 1;
  else if (t >= 42) lift = (48 - t) / 7;
  // 木の台板
  lay(() => {
    P([[12, 33], [56, 33], [63, 56], [5, 56]], (x, y) => (Math.sin(y * 2.4 + Math.sin(x * 0.23) * 2.2) > 0.86 ? 0.15 : 0.6));
    P([[5, 56], [63, 56], [63, 62], [5, 62]], 0.28);
    L(6, 56.4, 62, 56.4, 0.8, 1);
  });
  // 刷り紙と花柄
  lay(() => {
    P([[16, 35], [52, 35], [57, 53], [11, 53]], 1);
    const flower = (cx, cy, v) => {
      for (const [dx, dy] of [[0, -2.2], [-2.3, -0.4], [2.3, -0.4], [-1.4, 1.8], [1.4, 1.8]]) {
        E(cx + dx, cy + dy * 0.85, 1.7, 1.4, 0);
        E(cx + dx, cy + dy * 0.85, 0.9, 0.75, v);
      }
      E(cx, cy, 1.1, 0.9, 0);
    };
    flower(23, 40, 0.1);
    flower(44, 40, 0.55);
    flower(33, 46, 0.1);
    flower(20, 49, 0.55);
    flower(47, 49, 0.1);
    for (const [x, y] of [[28, 41], [39, 45], [26, 47], [40, 50], [34, 38]]) {
      L(x, y, x + 2, y - 1.5, 1.2, 0);
    }
  });
  // 木枠の網（奥の蝶番で持ち上がる）
  const fy = 55 - 47 * lift;
  const lx = 7 + 6 * lift, rx = 68 - lx;
  if (Math.abs(fy - 32) < 3) {
    lay(() => R(10, 30, 48, 4, 0.55));
  } else {
    const down = fy > 32;
    const quad = down ? [[15, 31], [53, 31], [rx, fy], [lx, fy]] : [[lx, fy], [rx, fy], [53, 32], [15, 32]];
    const inner = down
      ? [[18.5, 34], [49.5, 34], [rx - 5, fy - 3], [lx + 5, fy - 3]]
      : [[lx + 4, fy + 3], [rx - 4, fy + 3], [50, 29], [18, 29]];
    lay(() => {
      P(quad, 0.62);
      L(quad[0][0], quad[0][1] + 0.6, quad[1][0], quad[1][1] + 0.6, 0.8, 1);
      lay(() => {
        P(inner, (x, y, X, Y) => (X % 3 === 0 || Y % 3 === 0 ? 0.35 : 1));
        if (Math.abs(fy - 32) > 14) {
          const stencil = down
            ? [[22, 37], [46, 37], [rx - 11, fy - 6], [lx + 11, fy - 6]]
            : [[lx + 11, fy + 6], [rx - 11, fy + 6], [45, 26], [23, 26]];
          P(stencil, 0.8);
          const mid = (fy + 32) / 2, h = Math.abs(fy - 32);
          for (const [dx, dy] of [[-7, -0.18], [7, -0.18], [0, 0.04], [-8, 0.2], [8, 0.2]]) {
            const cx = 34 + dx, cy = mid + dy * h;
            for (const [a, b] of [[0, -2], [-2, 0], [2, 0], [0, 2]]) E(cx + a, cy + b, 1.3, 1.3, 0);
            E(cx, cy, 0.7, 0.7, 0);
          }
        }
      });
    });
  }
  for (const x of [18, 50]) lay(() => { R(x - 2, 29, 4, 4, 0.35); R(x - 1, 30, 1.5, 1.2, 1); });
  if (lift === 0) {
    // ローラー
    const ry = 42 + 5 * Math.cos(t / 24 * Math.PI * 2);
    lay(() => {
      R(19, ry, 30, 9, vg(ry, ry + 9, 0.45, 0));
      L(20, ry + 2, 48, ry + 2, 0.9, 1);
      for (let i = 21; i < 47; i += 6) L(i + (ry % 3), ry + 5, i + 2 + (ry % 3), ry + 5, 0.6, 0.8);
      R(16.5, ry + 2, 2.5, 5, 0.9);
      R(49, ry + 2, 2.5, 5, 0.6);
    });
    lay(() => {
      PL([[17.5, ry + 4], [17.5, ry - 5], [50.5, ry - 5], [50.5, ry + 4]], 1.8, 0.85);
      L(34, ry - 5, 41, ry - 14, 2.4, 0.6);
    });
    lay(() => {
      L(41, ry - 15, 48, ry - 22, 5.2, 0.35);
      L(40, ry - 16, 47, ry - 23, 1.2, 1);
    });
  } else {
    lay(() => {
      R(52, 14, 8, 12, cyl(52, 8, 0.05, 0.7));
      L(56, 14, 56, 9, 1.6, 0.8);
    });
    if (t >= 30 && t < 40) {
      spark(17, 39, t % 4 < 2 ? 6 : 3);
      spark(51, 45, t % 4 < 2 ? 3 : 6);
    }
  }
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return mimeograph_mono;
},
function(){
const pointer_stick_mono = (() => {
  // 伸縮する指示棒　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  let e;
  if (t < 4) e = 0;
  else if (t < 12) e = (t - 3) / 8;
  else if (t < 38) e = 1;
  else if (t < 43) e = 1 - (t - 37) / 5;
  else e = 0;
  const circ = t >= 14 && t < 36 ? (t - 14) / 22 * Math.PI * 2 : null;
  let ox = 0, oy = 0;
  if (circ !== null) {
    ox = Math.cos(circ - 2.36) * 5 + 3.5;
    oy = Math.sin(circ - 2.36) * 5 + 3.5;
  }
  const bx = 9, by = 58, gx = 20, gy = 47;
  const tx = 34 + 17 * e + ox, ty = 33 - 17 * e + oy;
  const at = k => [gx + (tx - gx) * k, gy + (ty - gy) * k];
  const seg = (k0, k1, w) => {
    const [ax, ay] = at(k0), [cx, cy] = at(k1);
    lay(() => {
      L(ax, ay, cx, cy, w, 0.55);
      L(ax - w * 0.18, ay - w * 0.18, cx - w * 0.18, cy - w * 0.18, w * 0.4, 1);
      if (w > 2.5) L(ax + w * 0.3, ay + w * 0.3, cx + w * 0.3, cy + w * 0.3, 0.8, 0.1);
    });
    lay(() => {
      E(cx, cy, w / 2 + 0.6, w / 2 + 0.6, ball(cx, cy, w / 2 + 0.6, w / 2 + 0.6, 0.2, 1));
    });
  };
  seg(0.55, 1, 2.2);
  seg(0.3, 0.6, 3.6);
  seg(0, 0.35, 5.2);
  // 握り（巻き革）
  lay(() => {
    L(bx, by, gx, gy, 7.4, 0.08);
    L(bx - 2, by - 2, gx - 2, gy - 2, 1.4, 0.75);
    for (let k = 0; k < 4; k++) L(bx + 1 + k * 3, by - 3.4 - k * 3, bx + 4.4 + k * 3, by - k * 3, 0.7, 0.8);
  });
  lay(() => E(gx + 1, gy - 1, 3.8, 3.8, ball(gx + 1, gy - 1, 3.8, 3.8, 0.2, 1)));
  lay(() => {
    E(bx - 1, by + 1, 3, 3, ball(bx - 1, by + 1, 3, 3, 0.2, 1));
    E(bx - 1, by + 1, 1, 1, 0);
  });
  // 先端の赤玉（濃い玉につや）
  lay(() => {
    E(tx, ty, 5.6, 5.6, ball(tx, ty, 5.6, 5.6, -0.05, 0.62));
    E(tx - 1.9, ty - 2.1, 1.5, 1.2, 1);
    ring(tx, ty, 4.2, 4.2, 0.6, 1, 0.35, 1.2);
  });
  if (circ !== null) {
    for (let k = 3; k < 16; k += 2) {
      const a = circ - k * 0.22;
      if (a < 0) break;
      const x = tx - ox + Math.cos(a - 2.36) * 5 + 3.5, y = ty - oy + Math.sin(a - 2.36) * 5 + 3.5;
      dot(x + Math.cos(a - 2.36) * 5.4, y + Math.sin(a - 2.36) * 5.4, k < 9 ? 3 : 2);
    }
  }
  if (t >= 43 && t < 47) {
    for (const [dx, dy] of [[-9, -2], [-2, -9], [8, 5], [6, -7]]) {
      streak(tx + dx * 0.85, ty + dy * 0.85, tx + dx * 1.25, ty + dy * 1.25);
    }
  }
  if (t >= 12 && t < 16) spark(tx + 8, ty - 6, 6);
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return pointer_stick_mono;
},
function(){
const water_level_post_mono = (() => {
  // 川の水位観測柱　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  const rise = (1 - Math.cos(ph)) / 2;
  const level = Math.round(49 - 21 * rise);
  const danger = level <= 35;
  // 目盛り柱：下3段は濃色、上2段は中間色
  lay(() => {
    R(27, 17, 14, 44, cyl(27, 14, 0.45, 1));
    for (let k = 0; k < 5; k++) {
      const y = 19 + k * 8;
      R(27, y, 14, 7, cyl(27, 14, -0.05, k < 3 ? 0.55 : 0.22));
      L(35, y + 1.6, 40, y + 1.6, 0.8, 1);
      L(37, y + 4.5, 40, y + 4.5, 0.8, 1);
    }
  });
  lay(() => {
    R(24, 14, 20, 4, cyl(24, 20, 0.3, 0.95));
  });
  lay(() => R(29, 12, 10, 3, cyl(29, 10, 0.05, 0.6)));
  const rot = (t % 12) / 12 * Math.PI * 2;
  lay(() => {
    P([[27, 14], [27, 9], [29, 6], [32, 5], [36, 5], [39, 6], [41, 9], [41, 14]], danger ? ball(34, 10, 7, 6, 0, 0.35) : ball(34, 10, 7, 6, 0.6, 1));
    R(27, 13.2, 14, 1.6, 0.5);
  });
  if (danger) {
    const off = Math.cos(rot) * 4;
    lay(() => R(32.8 + off, 7, 2.8, 5.6, 1), 1);
    const dir = Math.sin(rot) >= 0 ? 1 : -1;
    const len = 6 + 10 * Math.abs(Math.sin(rot));
    for (const s of [-1, 0, 1]) {
      streak(34 + dir * 10, 10 + s * 1.5, 34 + dir * (9 + len), 10 + s * 4.5);
    }
  } else {
    L(31, 9, 32.5, 7, 0.9, 0.2);
    dot(31, 8, 2, 0);
  }
  // 濁流
  const wave = x => level + 1.4 * Math.sin(x * 0.4 - ph * 4);
  lay(() => {
    const top = [];
    for (let x = 6; x <= 62; x += 1.5) top.push([x, wave(x)]);
    P([...top, [62, 60], [60, 62], [8, 62], [6, 60]], (x, y) => {
      const d = y - wave(x);
      if (d < 0.8) return 1;
      const flow = Math.sin(x * 0.55 + y * 1.5 + ph * 2 + Math.sin(y * 0.8) * 2);
      if (flow > 0.82) return 0.95;
      return d < 4 ? 0.65 : d < 10 ? 0.42 : 0.22;
    });
    PL(top, 0.9, 1);
    for (let x = 9; x < 60; x += 9) {
      const xx = x + (t % 12) * 0.75;
      L(xx, wave(xx) + 2.5, xx + 3, wave(xx + 3) + 2.5, 0.6, 0);
    }
  });
  for (let k = 0; k < 4; k++) {
    dot(25 - k * 1.2, wave(25 - k), 2, 0);
    dot(43 + k * 1.2, wave(43 + k), 2, 0);
    if (k === (t >> 1) % 4) { dot(25 - k, wave(27) - 3, 2); dot(43 + k, wave(41) - 4, 2); }
  }
  // 流れる小枝
  const sx = 9 + (t % 48);
  L(sx, wave(sx) + 5, sx + 6, wave(sx) + 3.8, 1.8, 0);
  L(sx + 3, wave(sx) + 4.2, sx + 4, wave(sx) + 2, 1, 0);
  L(sx + 0.5, wave(sx) + 4.4, sx + 4, wave(sx) + 3.8, 0.5, 1);
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return water_level_post_mono;
},
function(){
const portable_toilet_mono = (() => {
  // 工事現場の仮設トイレ　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  let open = 0;
  if (t >= 10 && t < 15) open = (t - 9) / 5;
  else if (t >= 15 && t < 24) open = 1;
  else if (t >= 24 && t < 29) open = 1 - (t - 23) / 5;
  const busy = t >= 29;
  // 換気筒
  lay(() => R(43, 6, 6, 10, cyl(43, 6, 0.15, 1)));
  lay(() => { E(46, 7, 5, 2.5, ball(46, 7, 5, 2.5, 0.35, 1)); });
  // 本体
  lay(() => {
    R(17, 15, 32, 43, 0.72);
    R(17, 15, 3, 43, 1);
    P([[49, 15], [56, 18], [56, 57], [49, 59]], 0.3);
    for (let y = 22; y < 52; y += 4) L(51, y, 54, y + 1.2, 0.8, 0);
    L(49, 15, 49, 58, 0.8, 0);
  });
  // 屋根
  lay(() => {
    P([[14, 12], [50, 12], [59, 16], [59, 19], [49, 17], [14, 17]], 0.92);
    R(15, 14.6, 34, 2.4, 0.5);
    L(17, 12.6, 46, 12.6, 0.8, 1);
  });
  // 土台
  lay(() => {
    R(15, 58, 35, 3, 0.35);
    P([[50, 58], [57, 56], [57, 59], [50, 61]], 0.1);
    L(16, 58.4, 48, 58.4, 0.7, 1);
  });
  // 入口の内部
  lay(() => {
    R(21, 20, 25, 38, 0.1);
    R(21, 20, 25, 3, 0);
  }, 1);
  if (open > 0) {
    lay(() => R(32, 33, 11, 9, cyl(32, 11, 0.4, 1)));
    lay(() => R(33, 47, 9, 8, cyl(33, 9, 0.35, 0.95)));
    lay(() => {
      E(37, 45, 7, 3.5, ball(37, 45, 7, 3.5, 0.55, 1));
      E(37, 45, 4, 1.8, 0.1);
    });
    lay(() => { E(27, 30, 2.8, 3.8, 0.9); E(27, 30, 1, 1.4, 0.15); });
  }
  // 扉（左の蝶番で手前に開く）
  const w = 25 - 33 * open;
  const x1 = 21 + w;
  const o = 3 * open;
  lay(() => {
    if (open === 0) {
      R(21, 20, 25, 38, 0.8);
      R(21, 20, 25, 1, 1);
      R(21, 20, 2, 38, 1);
      R(44, 20, 2, 38, 0.45);
      R(25, 26, 15, 12, 0.55);
      for (let y = 28; y < 37; y += 2.6) L(27, y, 38, y, 1, 0);
      R(25, 50, 16, 3, 0.5);
      L(25.5, 50.3, 40.5, 50.3, 0.6, 1);
      for (const [x, y] of [[23.5, 23], [23.5, 55], [42, 23], [42, 55]]) E(x, y, 0.7, 0.7, 0);
    } else if (w >= 0) {
      P([[21, 20], [x1 + 1, 20 - o], [x1 + 1, 59 + o * 0.5], [21, 58]], 0.5);
    } else {
      P([[x1, 20 - o], [22, 20], [22, 58], [x1, 59 + o * 0.5]], 0.92);
      L(x1 + 2, 27, 19, 29, 1.4, 0.45);
      L(x1 + 2, 49, 19, 48, 1.4, 0.45);
    }
  });
  if (open === 0) {
    // 表示窓：空きは白地に丸、使用中は黒地に×
    lay(() => {
      R(34.5, 39, 9, 7, 0.95);
      R(35.8, 40.2, 6.4, 4.6, busy ? 0 : 1);
      if (busy) {
        L(37, 40.8, 41, 44.2, 1, 1);
        L(41, 40.8, 37, 44.2, 1, 1);
      } else {
        ring(39, 42.5, 1.7, 1.7, 0.9, 0);
      }
    });
    lay(() => R(40, 47, 3, 5, 1));
    if (busy && t < 34) spark(45, 38, 5);
    if (!busy && t < 6) spark(45, 38, 3);
  } else {
    lay(() => R(x1 - 1, 40, 3, 4, 1));
  }
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return portable_toilet_mono;
}
]);
