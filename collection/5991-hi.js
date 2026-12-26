window.pixelBatch("5991-hi",[
function(){
const clear_ball_walk_hi = (() => {
  // 水上の透明大玉歩き　12fps・48コマ
  const W = 74, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const water = mat("1c2660 2b4a9c 3b7ad6 67b0f2 b4e2ff", "soft");
  const air = mat("8cc8f8 b4e2ff d0eeff e8f8ff ffffff", "none");
  const skin = mat("7a4224 b06a4a e0986c f8c49a ffe0bc", "skin");
  const hair = mat("2a1410 4a2418 7a4224 a86a36 d09a58", "fur");
  const shirt = mat("6e0f1e a3162a d02432 ec3d3c ff7a64", "cloth");
  const jeans = mat("10183e 1c2660 2b4a9c 3b7ad6 67b0f2", "cloth");
  const pool0 = bake(() => {
    part(() => ell(34, 54, 29, 8, water, { flat: 0.35, bias: 0.04 }), "#1c2660");
    for (let k = 0; k < 24; k++) {
      const x = 10 + hash(k, 5) * 46, y = 49 + hash(k, 8) * 9;
      decal(() => line(x, y, x + 1.5 + hash(k, 2) * 2, y, k % 3 ? "#67b0f2" : "#2b4a9c"));
    }
  });
  const airBall = bake(() => {
    const cx = 34, cy = 31, R = 24;
    // 球の中の空気
    paint(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (X, Y, x, y) => {
      const nx = (X - cx) / R, ny = (Y - cy) / R, d = nx * nx + ny * ny;
      if (d > 1.02) return 0;
      return sh(air, 0.86 - d * 0.5 - (nx + ny) * 0.1, x, y);
    });
  });
  const filmBall = bake(() => {
    const cx = 34, cy = 31, R = 24;
    // 透明な球の膜
    ring(cx, cy, R, R, 2.4, "#67b0f2");
    ring(cx, cy, R, R, 1.2, "#3b7ad6");
    ring(cx, cy, R - 2.4, R - 2.4, 0.6, "#d0eeff");
    for (let a = 3.45; a < 4.55; a += 0.03) {
      const w = Math.sin((a - 3.45) / 1.1 * Math.PI) * 2;
      dot(cx + Math.cos(a) * (R - 4.4), cy + Math.sin(a) * (R - 4.4), "#ffffff", w);
    }
    for (let a = 0.45; a < 1.15; a += 0.03) dot(cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4), "#ffffff", Math.sin((a - 0.45) / 0.7 * Math.PI) * 1.2);
    dot(cx - 9, cy - 17.6, "#ffffff", 2.4);
  });
  function draw(f, ph) {
    const roll = Math.round(Math.sin(ph) * 5), bob = Math.round(Math.sin(ph * 2));
    const cx = 34 + roll, cy = 31 + bob, R = 24;
    stamp(pool0);
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      ring(cx, 54, 12 + t * 15, 3 + t * 4, 0.8, t < 0.5 ? "#d0eeff" : "#8cc8f8");
    }
    stamp(airBall, roll, bob, false);
    const tumble = f >= 22 && f < 38;
    let ang = 0;
    if (tumble) {
      if (f < 27) ang = (f - 21) * 0.3;
      else if (f < 32) ang = 1.55;
      else ang = 1.55 - (f - 31) * 0.24;
    }
    const step = tumble ? 0 : Math.sin(ph * 6) * 3;
    const ox = cx, oy = cy + 7, ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (x, y) => [ox + x * ca - y * sa, oy + x * sa + y * ca];
    const limb = (x0, y0, x1, y1, r0, r1, m) => {
      const a = rot(x0, y0), b = rot(x1, y1);
      part(() => seg(a[0], a[1], b[0], b[1], r0, r1, m));
    };
    const blob = (x, y, rx, ry, m, o) => {
      const a = rot(x, y);
      ell(a[0], a[1], rx, ry, m, Object.assign({ rot: ang }, o));
    };
    // 足と靴
    limb(-3, 5, -4 - step, 13, 2.6, 2.2, jeans);
    limb(3, 5, 4 + step, 13, 2.6, 2.2, jeans);
    for (const s of [-1, 1]) part(() => blob(s * (4.4 + 0) + s * step, 14.6, 3, 2, mat("7a4a12 eeb02c ffd84a fff3a0")));
    // 胴
    limb(0, -3, 0, 5, 5.2, 5, shirt);
    const s0 = rot(-4, -1), s1 = rot(4, -1), t0 = rot(-4.4, 2), t1 = rot(4.4, 2);
    line(s0[0], s0[1], s1[0], s1[1], "#fff6dc", 2);
    line(t0[0], t0[1], t1[0], t1[1], "#fff6dc", 2);
    // 腕
    limb(-4, -2, -11, -4 + step, 2.1, 1.6, skin);
    limb(4, -2, 11, -4 - step, 2.1, 1.6, skin);
    limb(-4, -2, -6.5, -2.8 + step * 0.35, 2.4, 2.2, shirt);
    limb(4, -2, 6.5, -2.8 - step * 0.35, 2.4, 2.2, shirt);
    for (const s of [-1, 1]) part(() => blob(s * 11.6, -4.2 - s * step, 2.1, 2.1, skin));
    // 頭
    part(() => blob(0, -13, 7.5, 7.5, skin, { flat: 0.6, bias: 0.08 }));
    part(() => {
      blob(0, -18, 6.8, 3.4, hair);
      blob(-4.6, -16, 2.6, 3, hair);
      blob(4.8, -16.4, 2.4, 2.8, hair);
    }, "#2a1410");
    const e1 = rot(-3, -12.2), e2 = rot(3, -12.2), m = rot(0, -8.6);
    if (tumble) {
      for (const e of [e1, e2]) {
        line(e[0] - 1.2, e[1] - 1, e[0] + 1, e[1] + 0.2, "#251728", 2);
        line(e[0] + 1, e[1] + 0.2, e[0] - 1.2, e[1] + 1.2, "#251728", 2);
      }
      ell(m[0], m[1], 1.6, 1.6, "#6e0f1e");
    } else {
      for (const e of [e1, e2]) {
        ell(e[0], e[1], 1, 1.4, "#251728");
        dot(e[0] - 0.3, e[1] - 0.6, "#ffffff", 0.8);
      }
      ell(m[0], m[1], 1.8, 1, "#a3162a");
      line(m[0] - 1.6, m[1] - 0.8, m[0] + 1.6, m[1] - 0.8, "#6e0f1e");
    }
    for (const s of [-1, 1]) {
      const c = rot(s * 4.8, -10.2);
      ell(c[0], c[1], 1.5, 1, "#ff9a90");
    }
    stamp(filmBall, roll, bob, false);
    // 回る継ぎ目の点
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + Math.sin(ph) * 1.6, x = cx + Math.cos(a) * (R - 1), y = cy + Math.sin(a) * (R - 1);
      part(() => ell(x, y, 1.3, 1.3, mat(k % 2 ? "b87a18 ffd84a fff3a0 ffffff" : "9c2e5c f48aac ffc2d4 ffffff")), "#2b4a9c");
    }
    // 手前の水
    part(() => {
      poly([[cx - 18, 52], [cx - 9, 54.4], [cx, 52.8], [cx + 9, 54.4], [cx + 18, 52], [cx + 12, 58.6], [cx - 12, 58.6]], water, { bev: 1, bias: 0.04 });
    }, "#2b4a9c");
    curve([[cx - 17, 52.4], [cx - 9, 54.6], [cx, 53], [cx + 9, 54.6], [cx + 17, 52.4]], "#d0eeff", 2);
    for (let x = 12; x < 58; x += 9) line(x + (f % 9) - 3, 58 + (x % 2) * 1.5, x + (f % 9), 58 + (x % 2) * 1.5, "#d0eeff", 2);
    if (tumble && f < 34) {
      const t = (f - 22) / 12;
      for (let k = 0; k < 8; k++) {
        const x = cx + (k - 3.5) * (5 + t * 3), y = 52 - Math.sin(t * Math.PI) * (6 + (k % 3) * 2.4);
        glint(x, y, "#ffffff", 1.4);
        glint(x, y + 1.2, "#67b0f2", 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return clear_ball_walk_hi;
},
function(){
const baby_playpen_hi = (() => {
  // ベビーサークル　12fps・48コマ
  const W = 74, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const cols = [
    mat("6e0f1e a3162a d02432 ec3d3c ff9a80", "none"), mat("7a4a12 b87a18 eeb02c ffd84a fff3a0", "none"),
    mat("153f2e 1f6b3c 329a48 6cc450 d8fa9c", "none"), mat("1c2660 2b4a9c 3b7ad6 67b0f2 d0eeff", "none"),
    mat("6e1e44 9c2e5c d85484 f48aac ffd8e0", "none")
  ];
  const wood = mat("4a2418 a86a36 d09a58 f2dcaa fff6dc", "wood");
  const pillar = mat("2a1410 4a2418 7a4224 a86a36 d09a58", "woodv");
  const floorA = mat("d8b072 f2dcaa fff6dc ffffff", "cloth");
  const floorB = mat("5cd0bc 8ce0d0 b8f0e0 e0fff6", "cloth");
  const bar = (x, y, h, k) => part(() => {
    cyl(x, y, 3, h, cols[k % 5], { bias: 0.04 });
    line(x + 0.2, y + 1, x + 0.2, y + h - 2, "#ffffff");
  });
  const back = bake(() => {
    // 床マット
    part(() => poly([[15, 27], [53, 27], [63, 50], [5, 50]], (X, Y, v, u, w) => {
      const k = (Math.floor((X - 34) / (7 + (Y - 27) * 0.14) + 10) + Math.floor((Y - 27) / 7)) % 2;
      const seam = Math.abs(((Y - 27) % 7) - 3.5) > 3.1 ? -0.2 : 0;
      return sh(k ? floorB : floorA, v + seam, u, w);
    }, { bev: 1 }));
    // 奥の柵
    for (let i = 0; i < 6; i++) bar(16 + i * 7, 13, 17, i + 2);
    part(() => seg(16, 13, 53, 13, 1.8, 1.8, wood));
    // 左右の柵
    for (let i = 1; i < 3; i++) {
      bar(15 - i * 3.6, 13 + i * 7, 17 + i * 2, i);
      bar(51 + i * 3.6, 13 + i * 7, 17 + i * 2, i + 3);
    }
    part(() => seg(16, 13, 6, 34, 1.8, 1.8, wood));
    part(() => seg(52, 13, 62, 34, 1.8, 1.8, wood));
  });
  function cube(x, y, s, k, mark) {
    part(() => {
      poly([[x - 0.5, y], [x + 2, y - 2.6], [x + s + 2, y - 2.6], [x + s - 0.5, y]], cols[k], { bias: 0.2 });
      poly([[x + s - 0.5, y], [x + s + 2, y - 2.6], [x + s + 2, y + s - 3], [x + s - 0.5, y + s - 0.5]], cols[k], { bias: -0.28 });
      box(x, y, s, s, cols[k], { r: 1 });
      box(x + 1.6, y + 1.6, s - 4.2, s - 4.2, mat("d8b072 f2dcaa fff6dc ffffff"), { r: 0.6, bev: 0.6 });
    });
    const cx = x + s / 2 - 0.9, cy = y + s / 2 - 0.9;
    if (mark === 0) ell(cx, cy, 1.8, 1.8, "#ec3d3c");
    else if (mark === 1) poly([[cx, cy - 2], [cx + 2, cy + 1.6], [cx - 2, cy + 1.6]], "#3b7ad6");
    else {
      line(cx - 1.6, cy, cx + 1.6, cy, "#329a48", 3);
      line(cx, cy - 1.6, cx, cy + 1.6, "#329a48", 3);
    }
  }
  const blocks = bake(() => {
    cube(21, 23, 9, 1, 2);
    cube(16, 32, 10, 0, 1);
    cube(27, 34, 9, 3, 0);
  });
  const front = bake(() => {
    for (let i = 0; i < 7; i++) bar(7 + i * 8.8, 45, 15, i);
    part(() => seg(6, 45, 62, 45, 2.4, 2.4, wood));
    part(() => seg(6, 59, 62, 59, 2, 2, wood, { bias: -0.08 }));
    for (const x of [6, 62]) {
      part(() => cyl(x - 2, 42, 5, 20, pillar));
      part(() => ell(x, 41, 3, 3, cols[0], { bias: 0.04 }));
      dot(x - 1, 40, "#ffffff", 1.4);
      rivet(x, 45, "#ffffff", "#7a4224");
      rivet(x, 59, "#ffffff", "#7a4224");
    }
  });
  function draw(f, ph) {
    stamp(back);
    stamp(blocks);
    // 転がる玉
    const bx = 45 + Math.sin(ph) * 7;
    ell(bx, 40.6, 5, 1.4, "#3a8a80");
    part(() => ell(bx, 35, 6, 6, cols[2]));
    const a = bx / 5.5, c = Math.cos(a), s = Math.sin(a);
    curve([[bx - c * 5.4, 35 - s * 5.4], [bx - s * 1.8, 35 + c * 1.8], [bx + c * 5.4, 35 + s * 5.4]], "#fff6dc", 3);
    dot(bx - c * 2.6 + s * 2.6, 35 - s * 2.6 - c * 2.6, "#ffd84a", 2);
    ell(bx - 2.4, 32.4, 1.5, 1, "#ffffff", { rot: -0.6 });
    stamp(front);
    // 鈴
    const sw = Math.sin(ph * 3) * 4 * (f < 24 ? 1 : 0.4), x = 38 + sw;
    line(38, 46, x, 50, "#a3162a", 2);
    part(() => ell(38, 46.4, 1.6, 1, cols[0]));
    part(() => {
      ell(x, 53, 4.5, 4.5, cols[1], { bias: 0.04 });
      box(x - 4.4, 54.6, 9.8, 2.2, cols[1], { r: 1 });
    }, "#5a300c");
    line(x - 3.4, 53, x + 3.6, 53, "#7a4a12");
    line(x - 2, 56.4, x + 2, 56.4, "#4a2418", 2);
    ell(x + Math.round(sw / 3), 58, 1.2, 1.2, "#b87a18");
    ell(x - 2, 50.8, 0.9, 1.3, "#ffffff", { rot: 0.5 });
    if (f < 24 && f % 8 < 5) {
      curve([[x - 7.4, 50], [x - 8.8, 52.4], [x - 8.4, 55]], "#eeb02c", 2);
      curve([[x + 7.4, 50], [x + 8.8, 52.4], [x + 8.4, 55]], "#eeb02c", 2);
      spark(x + 7, 49, 2.2, "#ffd84a");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return baby_playpen_hi;
},
function(){
const bamboo_sake_hi = (() => {
  // 青竹の筒燗酒　12fps・48コマ
  const W = 68, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const bam = mat("0f2f24 1f6b3c 329a48 6cc450 b4ea6c e8ffc0", "none");
  const cut = mat("a86a36 d8b072 f2dcaa fff6dc", "wood");
  const wood = mat("2a1410 4a2418 7a4224 a86a36 d09a58 f2dcaa", "wood");
  const coal = mat("0c0812 14101c 251728 3c2c44 5e6480", "stone");
  const sake = mat("67b0f2 8cc8f8 b4e2ff e8f8ff ffffff", "none");
  const bamT = (u, w) => (nz(w >> 1, u >> 4) - 0.5) * 0.18 + (hash(w, 7) > 0.8 ? -0.07 : 0);
  const skinB = (X, Y, v, u, w) => sh(bam, v + bamT(u, w), u, w);
  const stove = bake(() => {
    part(() => {
      poly([[6, 49], [36, 49], [33, 61.4], [9, 61.4]], wood, { bev: 1.4, bias: -0.04 });
      box(5, 47, 32, 3.4, wood, { r: 0.8, bias: 0.12 });
    });
    for (const y of [53, 57]) line(8, y, 34, y, "#4a2418");
    rivet(10, 51.5, "#8c94ac", "#251728");
    rivet(32, 51.5, "#8c94ac", "#251728");
    for (let i = 0; i < 4; i++) part(() => ell(11 + i * 7, 46, 4, 3, coal));
  });
  const tube = bake(() => {
    part(() => seg(13, 40, 36, 19, 8, 8, skinB));
    // 節
    for (const t of [0.22, 0.68]) {
      const x = 13 + 23 * t, y = 40 - 21 * t;
      part(() => seg(x - 5.6, y - 6.1, x + 5.6, y + 6.1, 1, 1, bam, { bias: 0.1 }), "#153f2e");
      line(x - 4.4, y - 6.4, x + 6.4, y + 5.4, "#e8ffc0");
    }
    for (let k = 0; k < 14; k++) {
      const t = hash(k, 2), s = (hash(k, 4) - 0.5) * 10;
      const x = 13 + 23 * t + s * 0.67, y = 40 - 21 * t + s * 0.74;
      decal(() => line(x, y, x + 2.2, y - 2, k % 2 ? "#1f6b3c" : "#b4ea6c"));
    }
    // 斜めの切り口
    part(() => poly([[30, 11], [38, 13], [47, 24], [43, 26], [35, 21], [30, 15]], bam, { bev: 1, bias: 0.16 }), "#1f6b3c");
    part(() => poly([[32.6, 13.4], [37.4, 14.6], [44.4, 23.2], [42.4, 23.6], [36, 19.6]], cut, { bev: 0.8 }), "#7a4224");
    curve([[35, 15.6], [39, 19], [41.6, 22.2]], "#a86a36");
    ell(39.4, 20.2, 2.8, 1.4, "#b4e2ff", { rot: 0.85 });
    line(37.6, 18.4, 40.6, 21.4, "#ffffff", 2);
  });
  const cup = bake(() => {
    part(() => {
      cyl(42, 46, 20, 15, skinB);
      ell(51.5, 60.6, 10, 1.8, bam, { bias: -0.2 });
    });
    for (const y of [54]) {
      box(42, y, 20, 2, bam, { r: 0.2, bev: 0.5, bias: 0.06 });
      line(42, y - 0.4, 61.4, y - 0.4, "#153f2e");
    }
    for (let x = 44; x < 61; x += 3) line(x, 57, x, 59.4, "#1f6b3c");
    part(() => ell(51.5, 46, 10, 3.5, cut, { flat: 0.4, bias: 0.1 }), "#1f6b3c");
    ell(51.5, 46.6, 8.2, 2.5, sake, { flat: 0.4 });
    line(46, 47.4, 48, 48, "#ffffff", 2);
  });
  function draw(f, ph) {
    stamp(stove);
    // 炭火の赤み
    for (let i = 0; i < 4; i++) {
      const hot = (Math.floor(f / 4) + i * 3) % 4, x = 10.4 + i * 7;
      curve([[x - 2, 46], [x, 46.8], [x + 1.4, 45.4], [x + 3, 46.6]], hot ? "#f0862a" : "#ffd84a", 2);
      dot(x + 0.6, 47.4, "#d02432", 1.4);
      dot(x + 1.8, 44.6, hot > 1 ? "#ec3d3c" : "#f0862a", 1.2);
    }
    for (let i = 0; i < 3; i++) {
      const h = 3 + ((f + i * 7) % 12) / 3, x = 12 + i * 8, lean = Math.sin(ph * 4 + i * 2) * 0.8;
      part(() => poly([[x, 45], [x + 1, 43], [x + 3 + lean, 43 - h], [x + 5, 43], [x + 6, 45]], mat("c85a18 f0862a ffb24a ffd84a"), { bev: 0 }), "#a3162a");
      poly([[x + 1.8, 45], [x + 3 + lean * 0.5, 44 - h * 0.55], [x + 4.4, 45]], "#fff3a0");
    }
    stamp(tube);
    // 注がれる酒
    const sway = Math.sin(ph * 4) * 0.6;
    paint(43, 24, 56, 46.5, (X, Y, x, y) => {
      const u = (Y - 24) / 22;
      if (u < 0 || u > 1) return 0;
      const cx = 45 + Math.sqrt(u) * 7 + (Y > 34 ? sway * (u - 0.45) * 2 : 0), d = X - cx;
      if (Math.abs(d) > 1.35 - u * 0.25) return 0;
      if (((Y - f * 2 + 200) % 7) < 2.4 && d < 0.5) return hex("#ffffff");
      return hex(d > 0.6 ? "#3b7ad6" : d > 0 ? "#8cc8f8" : "#d0eeff");
    });
    stamp(cup);
    ring(51, 47, 2 + (f % 8) * 0.6, 0.8 + (f % 8) * 0.16, 0.5, "#ffffff");
    for (let k = 0; k < 3; k++) dot(51 + (k - 1) * 2.6, 45.4 - ((f + k * 3) % 6) * 0.5, "#e8f8ff", 0.8);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const bx = [39, 57, 49][k], by = [16, 41, 39][k], len = 9 - t * 6;
      for (let i = 0; i < len; i += 0.4) {
        const y = by - t * 9 - i, x = bx + Math.sin((i + f * 0.8) * 0.6 + k) * 1.8;
        const r = 1.7 * Math.sin((i + 0.5) / (len + 1) * Math.PI) * (1 - t * 0.4);
        glint(x, y, "#e8eef8", r);
        glint(x + 0.7, y, "#bcc4d6", r * 0.3);
      }
    }
    if (f % 24 < 8) spark(17, 30, 2.4, "#b4ea6c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return bamboo_sake_hi;
},
function(){
const rubber_chicken_hi = (() => {
  // 鳴くゴムのニワトリ　12fps・48コマ
  const W = 74, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const body = mat("7a4a12 b87a18 eeb02c ffd84a fff3a0 ffffff", "soft");
  const beakM = mat("8a3a12 c85a18 f0862a ffb24a ffe2b0", "soft");
  const comb = mat("6e0f1e a3162a d02432 ec3d3c ff9a80", "soft");
  const skin = mat("7a4224 b06a4a e0986c f8c49a ffe0bc", "skin");
  const sleeve = mat("10183e 1c2660 2b4a9c 3b7ad6 67b0f2", "cloth");
  const eyeM = mat("8c94ac bcc4d6 e8eef8 ffffff ffffff", "none");
  const legs = bake(() => {
    part(() => {
      seg(27, 50, 23, 60, 1.6, 1.4, beakM);
      seg(36, 50, 41, 60, 1.6, 1.4, beakM);
    });
    for (const x of [23, 41]) {
      part(() => {
        seg(x, 60, x - 4.4, 62.4, 1.2, 0.6, beakM);
        seg(x, 60, x, 62.6, 1.2, 0.6, beakM);
        seg(x, 60, x + 4.4, 62.4, 1.2, 0.6, beakM);
      });
    }
    for (let y = 53; y < 59; y += 2) { dot(24.6, y, "#8a3a12"); dot(39, y, "#8a3a12"); }
  });
  const poses = {};
  function toy(sq, jit) {
    part(() => {
      ell(31, 44, 11 + sq * 2, 10, body);
      seg(30, 38, 33, 23, 6 - sq * 2, 4.5, body);
    }, "#7a4a12");
    // ゴムの照りと腹のしわ
    curve([[23 - sq * 1.6, 44], [23.6 - sq * 1.2, 40], [26, 37]], "#ffffff", 2);
    curve([[29.6 + sq * 1.4, 34], [31 + sq * 1, 28], [32, 26]], "#fff3a0", 2);
    for (let k = 0; k < 3; k++) curve([[28 + k, 33 - k * 3], [31 + k, 34 - k * 3], [34 + k * 0.6, 33 - k * 3]], "#eeb02c");
    curve([[28, 50], [33, 52], [38, 49]], "#b87a18");
    for (let k = 0; k < 26; k++) {
      const x = 23 + hash(k, 1) * 17, y = 40 + hash(k, 6) * 12;
      decal(() => dot(x, y, k % 3 ? "#eeb02c" : "#fff3a0"));
    }
    part(() => ell(34 + jit, 19, 10 + sq, 9 + sq, body), "#7a4a12");
    ell(29 + jit - sq * 0.4, 25, 2, 1.2, "#f0862a");
    // とさか
    part(() => {
      ell(29 + jit, 9 - sq, 3.5, 3.5, comb);
      ell(35 + jit, 7 - sq, 3.8, 3.8, comb);
      ell(41 + jit, 9 - sq, 3.2, 3.2, comb);
    }, "#4a0814");
    for (const q of [[28, 7.6], [34, 5.6], [40, 7.8]]) dot(q[0] + jit, q[1] - sq, "#ffc2ae", 1.2);
    // くちばし
    const open = 1 + sq * 7;
    if (sq > 0.3) {
      part(() => poly([[42, 19], [52 + sq * 4, 17 + open / 2], [42, 23 + open / 2]], "#4a0814"), "#8a3a12");
      ell(46.6, 22.4, 2.8, 1.3, mat("9c2e5c d85484 f48aac ffc2d4"), { rot: -0.1 });
    }
    part(() => poly([[41, 16], [55 + sq * 3 + jit, 19 - open / 3], [42, 21]], beakM, { bev: 1.2, bias: 0.1 }), "#8a3a12");
    part(() => poly([[41, 21 + open / 2], [52 + sq * 3 + jit, 21 + open], [41, 24 + open / 2]], beakM, { bev: 1, bias: -0.14 }), "#8a3a12");
    dot(47, 17.6, "#8a3a12", 1);
    part(() => ell(41 + jit, 27 + sq * 3, 2.2, 3.5, comb), "#4a0814");
    // 飛び出す目
    [[29 - sq * 3, 17 - sq * 2], [39 + sq, 15 - sq * 2]].forEach((e, i) => {
      const x = e[0] + jit, r = 3.6 + sq * 1.6;
      part(() => ell(x, e[1], r, r, eyeM), "#3c2c44");
      const px0 = x + (i ? -0.5 : 1), py0 = e[1] + (i ? 1 : 0);
      ell(px0, py0, 1.6, 1.6, "#14101c");
      dot(px0 - 0.5, py0 - 0.6, "#ffffff", 0.9);
      if (sq > 0.5) {
        line(x - r + 0.8, e[1] + 1, x - r + 2.2, e[1] + 0.6, "#ff7a64");
        line(x + r - 0.8, e[1] - 1, x + r - 2.2, e[1] - 0.4, "#ff7a64");
      }
    });
    // 翼
    part(() => ell(25 - sq * 3, 44 - sq * 4, 4, 6.2, body, { rot: 0.3 + sq * 0.5, bias: -0.1 }), "#7a4a12");
    curve([[24 - sq * 3, 42 - sq * 4], [25 - sq * 3, 47 - sq * 4], [27 - sq * 3, 48 - sq * 4]], "#b87a18", 2);
    // 握る手
    const hx = 46 - sq * 6;
    part(() => {
      seg(hx + 6, 44, 60, 52, 6, 5, skin);
      for (let i = 0; i < 4; i++) seg(hx - 9 + i * 0.6, 36 + i * 4, hx + 4, 37 + i * 4.2, 2, 2.2, skin);
    }, "#4a2418");
    part(() => seg(58.6, 50, 61, 54, 4.6, 4.6, sleeve));
    line(55, 53, 61, 47, "#eeb02c", 2);
    for (let i = 0; i < 4; i++) {
      part(() => seg(hx - 9 + i * 0.6, 36 + i * 4, hx - 1, 36 + i * 4, 1.9, 2, skin), "#8a4a34");
      ell(hx - 8.8 + i * 0.6, 35.6 + i * 4, 1.1, 0.8, "#ffd8d0");
    }
  }
  function draw(f, ph) {
    const t = f % 24;
    const sq = t < 4 ? t / 4 : t < 14 ? 1 : t < 18 ? (18 - t) / 4 : 0;
    const jit = sq === 1 && f % 2 ? 0.8 : 0;
    stamp(legs);
    // 握り具合ごとの姿を一度だけ描いて使い回す
    const key = sq + "_" + jit;
    stamp(poses[key] || (poses[key] = bake(() => toy(sq, jit))));
    // 音の波
    if (sq > 0.2) {
      for (let k = 0; k < 3; k++) {
        const r = 5 + ((f + k * 3) % 9) * 0.8;
        for (let a = -0.75; a <= 0.75; a += 0.05) {
          const c = k === 1 ? "#3b7ad6" : "#f0862a";
          glint(52 + Math.cos(a - 0.4) * r, 17 + Math.sin(a - 0.4) * r, c, 0.8);
          glint(14 - Math.cos(a + 0.2) * r * 0.7, 20 + Math.sin(a + 0.2) * r, c, 0.8);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return rubber_chicken_hi;
},
function(){
const skydiving_hi = (() => {
  // 大空のスカイダイビング　12fps・48コマ
  const W = 76, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const suit = mat("8a3a12 c85a18 f0862a ffb24a ffe2b0", "cloth");
  const pants = mat("10183e 1c2660 2b4a9c 3b7ad6 67b0f2", "cloth");
  const skin = mat("7a4224 b06a4a e0986c f8c49a ffe0bc", "skin");
  const helmet = mat("4a0814 a3162a d02432 ec3d3c ff7a64 ffc2ae", "none");
  const boot = mat("14101c 251728 3c2c44 5e6480", "soft");
  const cloudM = mat("8cc8f8 d0eeff e8f8ff ffffff ffffff", "soft");
  const gores = [
    "6e0f1e a3162a d02432 ec3d3c ff9a80", "8a3a12 c85a18 f0862a ffb24a ffe2b0", "7a4a12 b87a18 eeb02c ffd84a fff3a0",
    "153f2e 1f6b3c 329a48 6cc450 d8fa9c", "10183e 1c2660 2b4a9c 3b7ad6 b4e2ff"
  ].map(s => mat(s, "cloth"));
  const cloudS = bake(() => {
    part(() => {
      ell(20, 30, 5, 3, cloudM);
      ell(24, 28, 4, 3.5, cloudM);
      ell(28, 30, 4, 2.5, cloudM);
    }, "#67b0f2");
  });
  const chutes = {};
  function chute(open) {
    const cx = 34, w = 8 + open * 21, h = 6 + open * 10, top = 5 + (1 - open) * 18;
    part(() => {
      paint(cx - w, top, cx + w, top + h + 3, (X, Y, x, y) => {
        const nx = (X - cx) / w, ny = (Y - top - h) / h;
        if (ny > 0) {
          const s = ((nx + 1) * 2.5) % 1;
          if (Y > top + h - Math.sin(s * Math.PI) * 2.5 + 2) return 0;
        }
        if (nx * nx + Math.min(0, ny) * Math.min(0, ny) > 1) return 0;
        const q = (nx / Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, ny * ny))) + 1) * 2.5;
        const g = Math.max(0, Math.min(4, Math.floor(q))), fr = q - Math.floor(q);
        let v = 0.55 + (-nx * 0.6 - ny * 0.8) * 0.3 + Math.sin(fr * Math.PI) * 0.16 - 0.06;
        if (fr < 0.07) v -= 0.22;
        if (ny > 0) v -= 0.14;
        return sh(gores[g], v, x, y);
      });
    });
    for (let a = 3.7; a < 4.4; a += 0.02) dot(cx + Math.cos(a) * w * 0.82, top + h + Math.sin(a) * h * 0.82, "#ffffff", Math.sin((a - 3.7) / 0.7 * Math.PI) * 1.2);
  }
  function draw(f, ph) {
    let open = 0;
    if (f >= 18 && f < 24) open = (f - 17) / 6;
    else if (f >= 24 && f < 42) open = 1;
    else if (f >= 42) open = Math.max(0, 1 - (f - 41) / 6);
    const hang = Math.min(1, open * 1.4);
    const sway = Math.round(Math.sin(ph * 2) * 2 * hang), flut = Math.round(Math.sin(ph * 12));
    const cx = 34 + sway, cy = 34 + Math.round(hang * 12 + Math.sin(ph * 4) * (1 - hang));
    const speed = open > 0.6 ? 1 : 3, scroll = f < 24 ? f * 2 : 48 + (f - 24) * 0.5;
    stamp(cloudS, 5 - 20, 58 - (scroll % 48) - 30);
    stamp(cloudS, 50 - 20, 58 - ((scroll + 26) % 48) - 30);
    // 風の線
    if (open < 0.6) {
      for (let k = 0; k < 6; k++) {
        const x = [12, 20, 48, 57, 27, 42][k], y = 56 - ((f * speed + k * 11) % 50);
        line(x, y, x, y + 5.4, "#67b0f2", 2);
        line(x + 0.8, y + 2, x + 0.8, y + 5, "#d0eeff");
      }
    }
    if (open > 0) {
      const w = 8 + open * 21, h = 6 + open * 10, top = 5 + (1 - open) * 18;
      for (const k of [-1, -0.4, 0.4, 1]) line(cx + k * w * 0.9, top + h, cx + k * 3, cy - 2, "#5e6480", Math.abs(k) === 1 ? 2 : 1);
      const key = Math.round(open * 6);
      stamp(chutes[key] || (chutes[key] = bake(() => chute(key / 6))), sway, 0);
    }
    const arm = hang, hx = 14 - arm * 6, hy = -5 - arm * 8 + flut * (1 - arm);
    const ry = cy + hy - flut * (1 - arm) * 2;
    part(() => {
      seg(cx - 4, cy - 1, cx - hx, cy + hy, 3, 2.3, suit);
      seg(cx + 4, cy - 1, cx + hx, ry, 3, 2.3, suit);
    });
    const ly = cy + 16 - flut * (1 - arm), my = cy + 16 + flut * (1 - arm);
    part(() => {
      seg(cx - 3, cy + 8, cx - 11 + arm * 7, ly, 3.2, 2.6, pants);
      seg(cx + 3, cy + 8, cx + 11 - arm * 7, my, 3.2, 2.6, pants);
    });
    part(() => {
      ell(cx - hx, cy + hy, 2.6, 2.6, skin);
      ell(cx + hx, ry, 2.6, 2.6, skin);
      ell(cx - 11 + arm * 7, ly + 1, 3, 2.3, boot);
      ell(cx + 11 - arm * 7, my + 1, 3, 2.3, boot);
    });
    part(() => ell(cx, cy + 3, 6, 7.5, suit));
    line(cx - 3, cy - 1, cx - 2, cy + 9, "#3a3a52", 3);
    line(cx + 3, cy - 1, cx + 2, cy + 9, "#3a3a52", 3);
    part(() => box(cx - 2.5, cy + 4, 6, 2.6, mat("3a3a52 8c94ac e8eef8"), { r: 0.6 }));
    line(cx, cy + 7, cx, cy + 9.6, "#8a3a12");
    part(() => ell(cx, cy - 7, 6.5, 6.5, helmet));
    line(cx - 1, cy - 13, cx + 1, cy - 13, "#ffffff", 2);
    ell(cx - 3, cy - 11, 1.4, 0.8, "#ffffff", { rot: -0.7 });
    part(() => ell(cx, cy - 5.5, 5, 3.6, skin, { flat: 0.6 }));
    for (const s of [-1, 1]) {
      part(() => box(cx + s * 2.6 - 1.6, cy - 8.4, 3.8, 3, mat("1c2660 3b7ad6 67b0f2 b4e2ff"), { r: 1.2 }), "#251728");
      dot(cx + s * 2.6 - 0.8, cy - 7.8, "#ffffff", 0.9);
    }
    line(cx - 0.8, cy - 7.2, cx + 0.8, cy - 7.2, "#251728", 2);
    ell(cx, cy - 3.2, 1.4, 0.8, "#6e0f1e");
    // ばたつく服
    if (open < 0.5) {
      curve([[cx - 9, cy + 4 + flut], [cx - 11, cy + 2 - flut], [cx - 12.6, cy + 3 + flut]], "#f0862a", 2);
      curve([[cx + 9, cy + 4 - flut], [cx + 11, cy + 2 + flut], [cx + 12.6, cy + 3 - flut]], "#f0862a", 2);
    }
    if (f >= 22 && f < 28) {
      spark(10, 15, 3, "#ffd84a");
      spark(57, 12, 3, "#ffd84a");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return skydiving_hi;
},
function(){
const ayu_shioyaki_hi = (() => {
  // 串打ちの鮎の塩焼き　12fps・48コマ
  const W = 72, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const coal = mat("0c0812 14101c 251728 3c2c44 5e6480 8c94ac", "stone");
  const skew = mat("7a4224 a86a36 d09a58 f2dcaa fff6dc", "woodv");
  const silver = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "soft");
  const back = mat("14241c 2a3c38 4a5a50 6a7a60 9aa47c", "stone");
  const belly = mat("8c94ac bcc4d6 e8eef8 ffffff ffffff", "soft");
  const gold = mat("7a4a12 b87a18 eeb02c ffd84a fff3a0", "soft");
  const fin = mat("5a300c 8a3a12 b87a18 eeb02c ffd84a", "none");
  const cx = y => 31 + Math.sin((y - 9) / 46 * TAU * 1.05) * 7.5;
  const half = y => {
    const u = (y - 7) / 36;
    return u < 0.25 ? 3 + u * 28 : 10 - (u - 0.25) * 10.5;
  };
  const coals = bake(() => {
    part(() => {
      ell(34, 57, 27, 6, coal, { bias: -0.1 });
      box(8, 57, 53, 3.4, coal, { r: 1 });
    });
    for (let i = 0; i < 6; i++) {
      const x = 13 + i * 8.5, y = 54 + (i % 2);
      part(() => poly([[x - 5, y + 1], [x - 3.4, y - 3], [x + 1, y - 3.6], [x + 4.6, y - 1.4], [x + 4, y + 2.6], [x - 2, y + 3.4]], coal, { bev: 1.4, bias: -0.12 }));
      line(x - 2, y - 1.6, x + 1, y - 2, "#8c94ac");
    }
  });
  const fish = bake(() => {
    part(() => seg(30, 60, 30, 45, 1.3, 1.3, skew));
    // 背びれ
    part(() => poly([[cx(20) - half(20), 18.6], [cx(20) - half(20) - 6, 25], [cx(27) - half(27), 28.4]], fin, { bev: 0.8 }), "#4a2418");
    part(() => {
      const tx = cx(43);
      poly([[tx - 2, 41.6], [tx + 3, 41.6], [tx + 11.4, 50], [tx + 2, 47], [tx - 5.4, 51.4]], fin, { bev: 1, bias: 0.14 });
      for (const q of [[8, 49], [5, 48], [-3, 49]]) line(tx, 43, tx + q[0], q[1], "#5a300c");
      paint(14, 6.5, 48, 43.6, (X, Y, x, y) => {
        const yy = cl(Y, 7, 43), c = cx(yy), h = half(yy) + 0.35;
        const u = (X - c) / h;
        if (Math.abs(u) > 1 || Y < 6.6 || Y > 43.5) return 0;
        const n = lt(u * 0.85, -0.1, Math.sqrt(1 - u * u));
        const scale = (((x + (y >> 1) * 2) % 5 === 0) && y % 2 === 0) ? -0.14 : 0;
        if (u < -0.5) return sh(back, n - 0.1 + scale, x, y);
        if (u < -0.12) return sh(back, n + 0.12 + scale - (hash(x >> 1, y >> 1) > 0.85 ? 0.2 : 0), x, y);
        if (u > 0.12 && u < 0.42 && Y > 15 && Y < 36) return sh(gold, 0.72 + scale + (nz(x, y) - 0.5) * 0.4, x, y);
        // 焼き目
        const sear = nz(x >> 1, y >> 2) > 0.74 && Y > 17 && Y < 40 && u > -0.1;
        if (sear) return sh(fin, 0.4 + n * 0.3, x, y);
        return sh(u > 0.5 ? belly : silver, n + 0.1 + scale, x, y);
      });
    }, "#251728");
    // 胸びれ
    part(() => poly([[cx(19) + 1, 19], [cx(19) + 9.4, 26.4], [cx(23) + 2, 24.4]], fin, { bev: 0.7, bias: 0.2 }), "#4a2418");
    line(cx(19) + 2, 20.4, cx(19) + 8, 25.6, "#8a3a12");
    // 顔
    const ex = cx(12);
    ell(ex, 13, 2.6, 2.6, gold);
    ell(ex - 0.2, 13, 1.4, 1.4, "#14101c");
    dot(ex - 0.8, 12.4, "#ffffff", 1);
    curve([[cx(17) - 5, 16.6], [cx(17) - 1, 19], [cx(18) + 2, 18.4], [cx(17) + 5, 15.8]], "#3c2c44", 2);
    curve([[cx(17) - 4.6, 18], [cx(18) - 1, 20], [cx(18) + 3, 19.4]], "#ffffff");
    curve([[cx(8), 8], [cx(8) + 2, 9.6], [cx(8) + 3.6, 8.6]], "#251728", 2);
    // 串
    part(() => seg(cx(7), 6.6, cx(7) - 1, 3.6, 1, 0.5, skew));
    part(() => seg(cx(31) - 3.6, 33.6, cx(31) + 3.6, 28.6, 1.2, 1.2, skew));
    // 化粧塩
    for (let k = 0; k < 46; k++) {
      const y = 8 + hash(k, 3) * 34, x = cx(y) + (hash(k, 9) - 0.5) * half(y) * 1.6;
      decal(() => dot(x, y, "#ffffff", k % 5 ? 0.3 : 1));
    }
    const tx = cx(43);
    for (const q of [[6, 48], [7, 49], [-3, 49], [-2, 48]]) dot(tx + q[0], q[1], "#ffffff", 1);
  });
  function draw(f, ph) {
    stamp(coals);
    for (let i = 0; i < 6; i++) {
      const k = (Math.floor(f / 4) + i * 3) % 4, x = 13 + i * 8.5, y = 54 + (i % 2);
      curve([[x - 3, y], [x - 0.6, y + 1.2], [x + 0.6, y - 0.2], [x + 2.4, y + 1.6]], k ? "#f0862a" : "#ffd84a", 2);
      curve([[x - 2, y + 1.4], [x, y + 2.4]], "#d02432", 2);
      dot(x + 2.4, y - 1.2, k > 1 ? "#ec3d3c" : "#ffb24a", 1.4);
    }
    stamp(fish);
    const salt = [[cx(10) - 1, 9], [cx(22) + 2, 22], [cx(26) - 3, 27], [cx(36) + 1, 36], [cx(42) - 1, 41], [cx(33), 34], [cx(18) - 4, 20], [cx(44) + 6, 48], [cx(46) - 3, 49]];
    salt.forEach((s, i) => {
      if ((f + i * 5) % 24 < 4) spark(s[0], s[1], 2, "#fff3a0");
    });
    // 滴る脂
    const d = (f % 16) / 16, dx = cx(32) + half(32) + 1;
    const oil = (x, y, rx, ry) => {
      part(() => ell(x, y, rx, ry, gold, { bias: 0.1 }), "#8a3a12");
      dot(x - 0.4, y - 0.5, "#ffffff", 0.7);
    };
    if (d < 0.35) oil(dx, 32 + d * 6, 1.3, 1.6);
    else oil(dx + 1, 34 + (d - 0.35) * 30, 1.1, 1.9);
    // 煙
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 34; i += 0.5) {
        const y = 47 - i, p = (i + k * 7 - f * 2 / 3 + 96) % 16;
        if (p > 10) continue;
        const x = (k ? 52 : 13) + Math.sin(i * 0.3 - ph * 3 + k * 2) * (1.5 + i * 0.07);
        const r = Math.sin(p / 10 * Math.PI) * (1 + i * 0.03);
        glint(x, y, "#8c94ac", r);
        glint(x + 0.6, y, "#bcc4d6", r * 0.7);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return ayu_shioyaki_hi;
},
function(){
const air_cannon_box_hi = (() => {
  // 段ボール空気砲　12fps・48コマ
  const W = 76, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const card = mat("4a2418 7a4224 a86a36 d09a58 d8b072 f2dcaa", "card");
  const skin = mat("7a4224 b06a4a e0986c f8c49a ffe0bc", "skin");
  const sleeve = mat("10183e 1c2660 2b4a9c 3b7ad6 67b0f2", "cloth");
  const wood = mat("4a2418 7a4224 a86a36 d09a58", "woodv");
  const paper = mat("8c94ac bcc4d6 e8eef8 ffffff ffffff", "soft");
  const red = mat("6e0f1e a3162a d02432 ec3d3c ff7a64", "soft");
  const smoke = mat("8c94ac bcc4d6 e8eef8 ffffff ffffff", "soft");
  const boxes = [0, 1, 2].map(squash => bake(() => {
    part(() => {
      poly([[5 + squash, 32], [12 + squash, 25], [34, 25], [27, 32]], card, { bias: 0.22 });
      poly([[27, 32], [34, 25], [34, 50], [27, 58.4]], card, { bias: -0.22 });
      box(5 + squash, 32, 23 - squash, 27, card, { r: 0.4 });
    });
    // テープと合わせ目
    poly([[8 + squash, 28.2], [30.8, 28.2], [29.4, 30], [6.6 + squash, 30]], mat("7a4a12 b87a18 eeb02c fff3a0"), { bev: 0.4 });
    line(5 + squash, 31.6, 27, 31.6, "#f2dcaa", 2);
    line(27, 32, 27, 57, "#7a4224");
    box(14 + squash, 32, 5, 9, mat("8a6a4a d8b072 f2dcaa fff6dc", "soft"), { r: 0.2, bev: 0.6 });
    line(8, 52, 11, 48.6, "#4a2418", 2); line(11, 48.6, 14, 52, "#4a2418", 2);
    line(11, 49, 11, 54, "#4a2418", 2);
    line(18, 48.6, 18, 54, "#4a2418", 2); line(15.8, 50.6, 18, 48.6, "#4a2418"); line(20.2, 50.6, 18, 48.6, "#4a2418");
    line(8, 55.6, 21, 55.6, "#4a2418", 2);
    ell(31, 41, 3.8, 7.8, card, { bias: 0.1 });
    ell(31, 41, 2.8, 6.6, "#251728");
    ell(31.6, 41.4, 1.8, 5.4, "#0c0812");
  }));
  function draw(f, ph) {
    const hit = f >= 4 && f < 10, squash = hit ? (f < 7 ? 2 : 1) : 0;
    const fly = f >= 8 ? (f - 8) / 20 : -1;
    let tilt = 0;
    if (f >= 27 && f < 33) tilt = (f - 26) / 6;
    else if (f >= 33 && f < 40) tilt = 1;
    else if (f >= 40) tilt = 1 - (f - 39) / 9;
    // 紙の的
    const a = tilt * 1.4, bx = 56, by = 58, tx = bx + Math.sin(a) * 6, ty = by - Math.cos(a) * 26;
    part(() => seg(bx, by, tx, ty, 1.2, 1.2, wood));
    part(() => box(50.6, 58, 11.6, 4.4, wood, { r: 1 }));
    const w = 6 - tilt * 2, h = 8 - tilt * 3;
    part(() => {
      ell(tx, ty, w, h, paper, { flat: 0.4, bias: 0.1 });
      ell(tx, ty, w * 0.72, h * 0.72, red, { flat: 0.4 });
      ell(tx, ty, w * 0.46, h * 0.46, paper, { flat: 0.4, bias: 0.1 });
      ell(tx, ty, w * 0.21 + 0.2, h * 0.21 + 0.2, red, { flat: 0.4 });
    });
    stamp(boxes[squash]);
    // 叩く手
    const px = f < 4 ? 8 - f : hit ? 12 : f < 16 ? 10 - (f - 10) : 4;
    part(() => seg(px - 1, 47, 6, 56.6, 3.5, 3, sleeve));
    part(() => {
      ell(px, 44, 4.5, 5.5, skin);
      ell(px + 3, 40, 2, 2.6, skin, { bias: 0.08 });
    }, "#4a2418");
    for (let k = 0; k < 3; k++) line(px + 0.6, 42.4 + k * 2.4, px + 3.8, 42.6 + k * 2.4, "#b06a4a");
    line(px - 3, 48.4, px + 1.4, 49, "#3b7ad6", 3);
    if (hit) {
      for (const q of [[17, 40, 21, 37], [18, 45, 23, 45], [17, 50, 21, 53]]) {
        line(q[0], q[1], q[2], q[3], "#ffffff", 3);
        line(q[0], q[1] + 1.2, q[2], q[3] + 1.2, "#ec3d3c", 2);
      }
    }
    // 煙の輪
    if (fly >= 0 && fly <= 1) {
      const x = 34 + fly * 16, ry = 7 + fly * 9, rx = 3 + fly * 3;
      part(() => {
        for (let k = 0; k < 16; k++) {
          const an = k / 16 * TAU + fly * 2, r = 1.7 + fly * 0.9 + (k % 2) * 0.5;
          ell(x + Math.cos(an) * rx, 41 + Math.sin(an) * ry, r, r, smoke, { bias: 0.08 });
        }
      }, "#5e6480");
      for (let k = 0; k < 3; k++) line(x - rx - 2 - k, 37 + k * 4, x - rx - 6 - k, 37 + k * 4, "#bcc4d6");
    }
    if (f >= 28 && f < 44) {
      const k = (f - 28) / 16;
      for (let i = 0; i < 3; i++) {
        const x = 48 + i * 5 - k * 3, y = 25 - k * 10 + i * 2;
        part(() => ell(x, y, 2.6 * (1 - k) + 0.6, 2 * (1 - k) + 0.6, smoke), "#8c94ac");
      }
    }
    if (f >= 27 && f < 34) spark(48, 22, 3.2, "#ffd84a");
    // 待機中のもれ煙
    if (f < 4 || f > 34) {
      const k = (f % 12) / 12;
      part(() => {
        ell(36 + k * 6, 40 - k * 5, 2, 1.8, smoke);
        ell(37.4 + k * 6, 39 - k * 5, 1.3, 1.2, smoke, { bias: 0.15 });
      }, "#8c94ac");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return air_cannon_box_hi;
},
function(){
const crochet_shawl_hi = (() => {
  // かぎ編みの三角ショール　12fps・48コマ
  const W = 76, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const yarn = mat("33205a 563a8c 8860bc bc96e4 d8c0f4 f0e4ff", "none");
  const light = mat("8860bc bc96e4 d8c0f4 f0e4ff ffffff", "none");
  const rose = mat("9c2e5c d85484 f48aac ffc2d4 fff0f4", "soft");
  const gold = mat("7a4a12 b87a18 eeb02c ffd84a fff3a0", "soft");
  const metal = mat("5e6480 8c94ac bcc4d6 e8eef8 ffffff", "none");
  const L = [6, 14], Rr = [62, 14], B = [34, 50];
  const edge = [];
  for (let i = 0; i <= 6; i++) edge.push([L[0] + (B[0] - L[0]) * i / 6, L[1] + (B[1] - L[1]) * i / 6]);
  for (let i = 5; i >= 0; i--) edge.push([Rr[0] + (B[0] - Rr[0]) * i / 6, Rr[1] + (B[1] - Rr[1]) * i / 6]);
  const flowers = [[13, 16], [24, 21], [34, 25], [44, 21], [55, 16], [19, 25], [29, 31], [39, 31], [49, 25], [34, 37], [27, 39], [41, 39], [34, 45]];
  const cloth = bake(() => {
    part(() => {
      poly([[5, 12], [20, 16], [34, 18], [48, 16], [63, 12], [34, 52]], (X, Y, v, u, w) => {
        const d = Math.abs(X - 34) / 29 + (Y - 12) / 40;
        const drape = Math.sin((X - 34) * 0.42 + (Y - 12) * 0.08) * 0.1;
        // かぎ編みの目
        const mx = (u + ((w / 4) & 1) * 3) % 6, my = w % 4;
        const hole = (mx === 1 || mx === 2) && my === 1;
        const lit = mx === 4 || my === 3 ? 0.14 : 0;
        return sh(yarn, 0.56 - (X - 34) / 130 - (Y - 12) / 150 + drape + lit - (hole ? 0.42 : 0) - (d > 0.91 ? 0.22 : 0), u, w);
      }, { bev: 1 });
    }, "#33205a");
    // 縁の貝模様
    for (let i = 0; i < edge.length - 1; i++) {
      const a = edge[i], b = edge[i + 1];
      for (let k = 0; k < 2; k++) {
        const x = a[0] + (b[0] - a[0]) * (k + 0.5) / 2, y = a[1] + (b[1] - a[1]) * (k + 0.5) / 2;
        const inx = x < 34 ? 1.1 : -1.1;
        ell(x + inx * 0.8, y - 0.6, 1.3, 1.3, light);
        dot(x + inx * 0.8, y - 0.6, "#563a8c", 0.6);
      }
    }
    // 花形の編み目
    flowers.forEach((q, i) => {
      const x = q[0], y = q[1];
      decal(() => {
        for (let k = 0; k < 6; k++) {
          const an = k / 6 * TAU + 0.26;
          ell(x + Math.cos(an) * 2.7, y + Math.sin(an) * 2.7, 1.75, 1.75, "#563a8c");
        }
        for (let k = 0; k < 6; k++) {
          const an = k / 6 * TAU + 0.26;
          ell(x + Math.cos(an) * 2.5, y + Math.sin(an) * 2.5, 1.35, 1.35, light, { bias: i % 2 ? -0.06 : 0.06 });
          dot(x + Math.cos(an) * 2.6, y + Math.sin(an) * 2.6, "#8860bc", 0.5);
        }
        ell(x, y, 1.4, 1.4, rose);
        dot(x, y, "#33205a", 0.6);
      });
    });
    for (let i = 0; i + 1 < flowers.length; i++) {
      const a = flowers[i], b = flowers[i + 1];
      if (Math.abs(a[0] - b[0]) < 12 && Math.abs(a[1] - b[1]) < 9) {
        decal(() => dot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, "#f0e4ff", 1));
      }
    }
    // 首元のリブ
    part(() => {
      paint(13.5, 8.5, 54.5, 21, (X, Y, x, y) => {
        const u = (X - 34) / 20;
        if (Math.abs(u) > 1.02) return 0;
        const top = 8.6 + (1 - u * u) * 9;
        if (Y < top || Y > top + 3.2) return 0;
        const rib = Math.sin((X + (Y - top) * 0.8) * 2.3);
        return sh(yarn, 0.66 + rib * 0.2 - (Y - top) * 0.09 - u * 0.12, x, y);
      });
    }, "#33205a");
  });
  const pin = bake(() => {
    part(() => seg(28, 22, 41, 17, 0.8, 0.8, metal));
    part(() => ell(34, 20, 4, 4, gold), "#5a300c");
    ring(34, 20, 3.2, 3.2, 0.5, "#7a4a12");
    for (let k = 0; k < 8; k++) dot(34 + Math.cos(k / 8 * TAU) * 3.1, 20 + Math.sin(k / 8 * TAU) * 3.1, "#fff3a0", 0.6);
    ell(34, 20, 1.9, 1.9, rose);
    dot(33.2, 19.2, "#ffffff", 1);
    dot(32, 17.8, "#ffffff", 1.2);
  });
  function draw(f, ph) {
    // 房
    edge.forEach((p, i) => {
      const s = Math.sin(ph * 2 - i * 0.6) * 2.5, x = p[0], y = p[1];
      line(x, y, x + s * 0.5, y + 5, "#563a8c", 2);
      part(() => {
        const tx = x + s * 0.5;
        ell(tx, y + 5, 1.6, 1.4, light);
        poly([[tx - 1, y + 5.4], [tx + 1, y + 5.4], [x + s + 2.6, y + 12], [x + s - 2.6, y + 12]], yarn, { bev: 0.7, bias: 0.06 });
        for (const k of [-1.5, -0.3, 1]) line(tx + k * 0.3, y + 6.4, x + s + k * 1.4, y + 11.8, k < 0 ? "#d8c0f4" : "#563a8c");
      }, "#33205a");
      line(x + s * 0.5 - 1.2, y + 6.2, x + s * 0.5 + 1.2, y + 6.2, "#f48aac", 2);
    });
    stamp(cloth);
    stamp(pin);
    const t = f % 24;
    if (t < 9) spark(33, 18, t < 3 || t > 5 ? 2 : 4, "#fff3a0");
    if ((f + 12) % 48 < 8) spark(16, 17, 2, "#f0e4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return crochet_shawl_hi;
},
function(){
const patient_lift_hi = (() => {
  // 介護用の移乗リフト　12fps・48コマ
  const W = 68, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const steel = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "none");
  const steelV = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metalv");
  const blue = mat("10183e 1c2660 2b4a9c 3b7ad6 67b0f2 b4e2ff", "soft");
  const teal = mat("06303a 125a60 1f9490 5cd0bc b8f0e0", "cloth");
  const pillow = mat("9c2e5c d85484 f48aac ffc2d4 fff6dc", "cloth");
  const rubber = mat("0c0812 14101c 251728 3c2c44 5e6480", "soft");
  const base = bake(() => {
    part(() => {
      seg(12, 54, 58, 54, 2.5, 2, steel);
      seg(12, 54, 6, 58, 2, 2, steel);
    });
    for (const x of [8, 26, 57]) {
      part(() => box(x - 2.2, 55, 5.4, 3, steel, { r: 1 }));
      part(() => ell(x, 59, 3.6, 3.6, rubber));
      ell(x, 59, 1.7, 1.7, steel);
      dot(x, 59, "#3c2c44", 1);
    }
    part(() => {
      cyl(13, 22, 7, 32, steelV);
      cyl(12, 44, 9, 9.4, blue);
    });
    line(12, 46, 20, 46, "#10183e"); line(12, 51, 20, 51, "#10183e");
    rivet(16, 25, "#ffffff", "#5e6480");
    rivet(16, 40, "#ffffff", "#5e6480");
    line(10, 18, 14, 26, "#3a3a52", 3);
    part(() => box(5.6, 15.4, 7.6, 3.4, rubber, { r: 1.4 }));
  });
  function draw(f, ph) {
    const up = 0.5 - 0.5 * Math.cos(ph);
    const px = 17, py = 24, ex = 46, ey = 27 - up * 17;
    stamp(base);
    // 昇降筒
    part(() => seg(19, 43, 29, (py + ey) / 2 + 3, 1.9, 1.9, steel));
    part(() => seg(19, 43, 24, 34 - up * 4, 3.2, 3.2, blue));
    // 腕
    part(() => seg(px, py, ex, ey, 3.5, 3, blue));
    line(px + 2, py - 1.8, ex - 2, ey - 1.4, "#b4e2ff");
    part(() => ell(px, py, 4, 4, steel));
    ell(px, py, 1.7, 1.7, "#5e6480");
    dot(px - 0.4, py - 0.4, "#ffffff", 0.8);
    rivet(29, (py + ey) / 2 + 3, "#ffffff", "#5e6480");
    // 吊り金具
    const sw = Math.sin(ph * 2) * 1.5, hx = ex + sw, hy = ey + 7;
    part(() => ell(ex, ey, 2.8, 2.8, steel));
    line(ex, ey, hx, hy, "#5e6480", 3);
    line(ex, ey, hx, hy, "#e8eef8");
    part(() => seg(hx - 9, hy + 1, hx + 9, hy + 1, 1.4, 1.4, steel));
    for (const s of [-9, 9]) part(() => ell(hx + s, hy + 1, 1.7, 1.7, steel));
    // 布の吊り具
    const sy = hy + 17 + Math.sin(ph * 4) * 0.8;
    const strap = (x0, y0, x1, y1) => {
      line(x0, y0, x1, y1, "#7a4a12", 3);
      line(x0, y0, x1, y1, "#eeb02c");
    };
    strap(hx - 9, hy + 2, hx - 11, sy - 5);
    strap(hx + 9, hy + 2, hx + 12, sy - 5);
    strap(hx - 9, hy + 2, hx - 4, sy - 2);
    strap(hx + 9, hy + 2, hx + 5, sy - 2);
    part(() => {
      poly([[hx - 12, sy - 6], [hx - 4, sy - 2], [hx + 5, sy - 2], [hx + 13, sy - 6], [hx + 10, sy + 4], [hx + 3, sy + 7], [hx - 3, sy + 7], [hx - 9, sy + 4]],
        (X, Y, v, u, w) => {
          const n = (X - hx) / 12.5;
          return sh(teal, 0.62 - n * 0.3 - (Y - sy) * 0.028 + Math.sin(n * 9 + (Y - sy) * 0.25) * 0.09, u, w);
        }, { bev: 1.4 });
    });
    curve([[hx - 8.6, sy + 2.4], [hx - 3, sy + 4.4], [hx + 3, sy + 4.4], [hx + 9.4, sy + 2.4]], "#125a60", 2);
    curve([[hx - 10.6, sy - 4], [hx - 4, sy - 0.8], [hx + 5, sy - 0.8], [hx + 11.6, sy - 4]], "#b8f0e0");
    // クッション
    const fl = Math.sin(ph * 4);
    part(() => ell(hx, sy - 3 - fl * 0.5, 7.5, 3.5 + fl * 0.4, pillow, { bias: 0.04 }), "#6e1e44");
    curve([[hx - 3, sy - 3.6], [hx, sy - 2.6], [hx + 3, sy - 3.6]], "#d85484");
    dot(hx, sy - 2.8, "#9c2e5c", 1);
    // 灯と矢印
    ell(16.5, 48.6, 2.2, 2.2, "#14101c");
    ell(16.5, 48.6, 1.6, 1.6, f % 12 < 7 ? "#b4ea6c" : "#1f6b3c");
    if (f % 12 < 7) dot(16, 48.1, "#ffffff", 0.8);
    const rising = f < 24, dir = rising ? 1 : -1;
    const ay = 37.6 - (f % 8 < 4 ? 0 : 1) * dir;
    part(() => {
      poly([[8, ay - 4 * dir], [12.4, ay + 1 * dir], [9.6, ay + 1 * dir], [9.6, ay + 5 * dir], [6.4, ay + 5 * dir], [6.4, ay + 1 * dir], [3.6, ay + 1 * dir]], mat("1f6b3c 329a48 6cc450 b4ea6c e8ffc0"), { bev: 0.8 });
    }, "#0f2f24");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return patient_lift_hi;
},
function(){
const velvet_worm_hi = (() => {
  // ビロードのカギムシ　12fps・48コマ
  const W = 68, N = 48;
  const size = 164, TAU = Math.PI * 2, Z = size / W, O = (W - 68) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const pool = [];
  const post = [];
  let T = fb, bb = [size, size, -1, -1], depth = 0, onlyOn = false;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const cache = {};
  function hex(h) {
    let c = cache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  const rgbc = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NZ = new Float32Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4;
      const p = hash(a, b), q = hash((a + 1) & 31, b), r = hash(a, (b + 1) & 31), s = hash((a + 1) & 31, (b + 1) & 31);
      NZ[y * 128 + x] = (p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v) * 0.72 + hash(x, y + 77) * 0.28;
    }
  }
  const nz = (u, v) => NZ[((v & 127) << 7) | (u & 127)];
  const TEX = {
    none: () => 0,
    soft: (u, v) => (nz(u, v) - 0.5) * 0.1,
    wood: (u, v) => Math.sin(v * 1.25 + nz(u >> 2, v >> 1) * 11) * 0.075 + (nz(u >> 3, v) - 0.5) * 0.12,
    woodv: (u, v) => Math.sin(u * 1.25 + nz(u >> 1, v >> 2) * 11) * 0.075 + (nz(u, v >> 3) - 0.5) * 0.12,
    metal: (u, v) => (hash(3, v) - 0.5) * 0.09 + (nz(u >> 2, v) - 0.5) * 0.06,
    metalv: (u, v) => (hash(u, 3) - 0.5) * 0.09 + (nz(u, v >> 2) - 0.5) * 0.06,
    cloth: (u, v) => (((u + v) & 1) ? 0.04 : -0.04) + ((u % 4 === 0) ? -0.035 : 0) + (nz(u, v) - 0.5) * 0.07,
    stone: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.22 + (hash(u, v) > 0.95 ? 0.13 : hash(v, u) > 0.95 ? -0.11 : 0),
    skin: (u, v) => (nz(u, v) - 0.5) * 0.05,
    fur: (u, v) => (hash(u, v >> 1) - 0.5) * 0.17 + (nz(u, v) - 0.5) * 0.07,
    card: (u, v) => (nz(u, v * 2) - 0.5) * 0.11 + (hash(u, v) > 0.93 ? -0.09 : 0) + (u % 5 === 0 ? 0.03 : 0),
    leaf: (u, v) => (nz(u * 2, v * 2) - 0.5) * 0.34
  };
  // 色の帯を12段に展開する
  function mat(colors, tex, o) {
    const src = colors.split(" ").map(c => parseInt(c, 16));
    const r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = rgbc(ch(16), ch(8), ch(0));
    }
    return { r, t: TEX[tex || "soft"], o: o || 0 };
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let SX = 0, SY = 0;
  function sh(m, v, u, w) {
    const k = Math.floor((v + m.t(u | 0, w | 0)) * 11 + 0.5 + (BAY[((SY & 3) << 2) | (SX & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  const resolve = (m, X, Y, v, u, w) => (typeof m === "string" ? hex(m) : typeof m === "function" ? m(X, Y, v, u, w) : sh(m, v, u, w));
  const lt = (nx, ny, nz1) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz1) * 0.72 + 0.27, 0, 1);
  const px = X => (X + O + 0.5) * Z - 0.5;
  const dX = p => (p + 0.5) / Z - O - 0.5;

  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (onlyOn && !T[i]) return;
    T[i] = c;
    if (x < bb[0]) bb[0] = x;
    if (y < bb[1]) bb[1] = y;
    if (x > bb[2]) bb[2] = x;
    if (y > bb[3]) bb[3] = y;
  }
  // fn(X, Y, 画素x, 画素y) を設計座標の範囲に適用
  function paint(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(px(x0))), xb = Math.min(size - 2, Math.ceil(px(x1)));
    const ya = Math.max(1, Math.floor(px(y0))), yb = Math.min(size - 2, Math.ceil(px(y1)));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        SX = x; SY = y;
        const c = fn(dX(x), dX(y), x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  function decal(fn) { const k = onlyOn; onlyOn = true; fn(); onlyOn = k; }

  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot);
    const R = rot ? Math.max(a, b) : 0, flat = o.flat === undefined ? 1 : o.flat, bias = o.bias || 0;
    const ox = Math.round(px(cx)), oy = Math.round(px(cy));
    paint(cx - (R || a), cy - (R || b), cx + (R || a), cy + (R || b), (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      const lx = (dx * ca + dy * sa) / a, ly = (dy * ca - dx * sa) / b, d = lx * lx + ly * ly;
      if (d > 1) return 0;
      const nx = lx * ca - ly * sa, ny = lx * sa + ly * ca;
      const v = 0.55 + (lt(nx, ny, Math.sqrt(1 - d)) - 0.55) * flat + bias;
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, o) {
    o = o || {};
    const R = Math.max(r0, r1) + 0.4, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    const ux = -dy / len, uy = dx / len, bias = o.bias || 0;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = X - x0 - t * dx, qy = Y - y0 - t * dy, r = r0 + (r1 - r0) * t + 0.25, d2 = qx * qx + qy * qy;
      if (d2 > r * r) return 0;
      const v = lt(qx / r, qy / r, Math.sqrt(1 - d2 / (r * r))) + bias;
      return resolve(m, X, Y, v, t * len * Z, (qx * ux + qy * uy) * Z);
    });
  }
  // 多角形。縁に面取りの明暗が付く
  function poly(p, m, o) {
    o = o || {};
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const s = area > 0 ? 1 : -1, bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], len = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, len * len, (s * dy / len) * -0.55 + (-s * dx / len) * -0.7];
    });
    const ox = Math.round(px(a)), oy = Math.round(px(b)), gw = e - a || 1, gh = f - b || 1;
    paint(a, b, e, f, (X, Y, x, y) => {
      let inside = false, best = 1e9, bl = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > Y + 0.001) !== (yj > Y + 0.001) && X < (xj - xi) * (Y + 0.001 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0; i < E.length; i++) {
        const q = E[i];
        const t = cl(((X - q[0]) * q[2] + (Y - q[1]) * q[3]) / (q[4] || 1), 0, 1);
        const ex = X - q[0] - q[2] * t, ey = Y - q[1] - q[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; bl = q[5]; }
      }
      let v = 0.6 - ((X - a) / gw - 0.5) * 0.14 - ((Y - b) / gh - 0.5) * 0.2 + bias;
      if (best < bev * bev) v += bl * 0.34 * (1 - Math.sqrt(best) / bev * 0.5);
      return resolve(m, X, Y, v, x - ox, y - oy);
    });
  }
  // 角丸の面取り箱（座標は左上の画素と幅高さ）
  function box(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    const r = Math.min(o.r === undefined ? 1 : o.r, w / 2, h / 2), bev = o.bev === undefined ? 1.3 : o.bev, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const cx = cl(X, x0 + r, x1 - r), cy = cl(Y, y0 + r, y1 - r);
      if ((X - cx) * (X - cx) + (Y - cy) * (Y - cy) > r * r + 0.01) return 0;
      let v = 0.6 - ((X - x0) / w - 0.5) * 0.12 - ((Y - y0) / h - 0.5) * 0.18 + bias;
      if (Y - y0 < bev) v += 0.2; else if (y1 - Y < bev) v -= 0.24;
      if (X - x0 < bev) v += 0.12; else if (x1 - X < bev) v -= 0.2;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (X - x0) / w * 2 - 1;
      let v = lt(n, 0.15, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  // 横の円柱
  function hcyl(x, y, w, h, m, o) {
    o = o || {};
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h, bias = o.bias || 0;
    const ox = Math.round(px(x0)), oy = Math.round(px(y0));
    paint(x0, y0, x1, y1, (X, Y, sx, sy) => {
      if (X < x0 || X > x1 || Y < y0 || Y > y1) return 0;
      const n = (Y - y0) / h * 2 - 1;
      let v = lt(0.1, n, Math.sqrt(Math.max(0, 1 - n * n))) + bias;
      if (n > 0.82) v += 0.09;
      return resolve(m, X, Y, v, sx - ox, sy - oy);
    });
  }
  function ring(cx, cy, rx, ry, th, m, o) {
    o = o || {};
    const a = rx + 0.3, b = ry + 0.3, ia = Math.max(0.1, a - th), ib = Math.max(0.1, b - th);
    paint(cx - a, cy - b, cx + a, cy + b, (X, Y, x, y) => {
      const dx = X - cx, dy = Y - cy;
      if (dx * dx / (a * a) + dy * dy / (b * b) > 1 || dx * dx / (ia * ia) + dy * dy / (ib * ib) < 1) return 0;
      const v = 0.55 - (dx / a) * 0.2 - (dy / b) * 0.3 + (o.bias || 0);
      return resolve(m, X, Y, v, x, y);
    });
  }
  // 線。wは画素の太さ
  function line(x0, y0, x1, y1, c, w) {
    const ax = px(x0), ay = px(y0), bx = px(x1), by = px(y1), col = hex(c);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n - (w - 1) / 2), y = Math.round(ay + (by - ay) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(x + k, y + j, col);
    }
  }
  function curve(pts, c, w) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  // 画素半径rの点
  function dot(X, Y, c, r) {
    const cx = Math.round(px(X)), cy = Math.round(px(Y)), col = hex(c);
    r = r || 0;
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) plot(cx + i, cy + j, col);
  }
  function rivet(X, Y, hi, lo) {
    dot(X, Y, lo, 1.4);
    const x = Math.round(px(X)), y = Math.round(px(Y));
    plot(x - 1, y - 1, hex(hi)); plot(x, y - 1, hex(hi)); plot(x - 1, y, hex(hi));
  }

  function layerBuf() { return { d: new Uint32Array(size * size), bb: null }; }
  function inkOf(c, k) {
    return rgbc(18 + ((c & 255) * k | 0), 9 + (((c >> 8) & 255) * k * 0.85 | 0), 28 + (((c >> 16) & 255) * k | 0));
  }
  // fnの描画を別の層にまとめ、縁取りを付けて重ねる
  function part(fn, ol) {
    const L = pool[depth] || (pool[depth] = layerBuf()), bt = T, bbb = bb, on = onlyOn;
    depth++; T = L.d; bb = [size, size, -1, -1]; onlyOn = false;
    fn();
    const top = bb, d = L.d;
    depth--; T = bt; bb = bbb; onlyOn = on;
    if (top[2] < 0) return;
    const col = ol ? hex(ol) : 0;
    for (let y = top[1] - 1; y <= top[3] + 1; y++) {
      for (let x = top[0] - 1; x <= top[2] + 1; x++) {
        const i = y * size + x;
        if (d[i]) { plot(x, y, d[i]); continue; }
        if (!T[i]) continue;
        const n = d[i - 1] || d[i + 1] || d[i - size] || d[i + size];
        if (n) T[i] = col || inkOf(n, 0.28);
      }
    }
    for (let y = top[1]; y <= top[3]; y++) d.fill(0, y * size + top[0], y * size + top[2] + 1);
  }
  // 動かない部分は初期化時に焼いておく
  function bake(fn) {
    const L = layerBuf(), bt = T, bbb = bb;
    T = L.d; bb = [size, size, -1, -1];
    fn();
    L.bb = bb; T = bt; bb = bbb;
    return L;
  }
  function stamp(L, dx, dy, ol) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z), b = L.bb, d = L.d;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const c = d[y * size + x];
        if (c) { plot(x + ox, y + oy, c); continue; }
        if (ol === false) continue;
        const i = (y + oy) * size + x + ox;
        if (T[i]) {
          const n = d[y * size + x - 1] || d[y * size + x + 1] || d[(y - 1) * size + x] || d[(y + 1) * size + x];
          if (n) T[i] = inkOf(n, 0.28);
        }
      }
    }
  }
  function glint(X, Y, c, r) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), r || 0, 0]); }
  function spark(X, Y, r, c) { post.push([Math.round(px(X)), Math.round(px(Y)), hex(c), Math.round(r * Z), 1]); }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }

  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size];
        if (n) { data[i] = inkOf(n, 0.18); continue; }
        const s = fb[i - 1] || fb[i + 1];
        if (s) { data[i] = inkOf(s, 0.22); continue; }
        const u = fb[i + size];
        data[i] = u ? inkOf(u, 0.3) : 0;
      }
    }
    const white = hex("#ffffff");
    for (const q of post) {
      const x = q[0], y = q[1], c = q[2], r = q[3];
      if (!q[4]) {
        const R = Math.ceil(r);
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + 0.4) put(x + i, y + j, c);
        continue;
      }
      put(x, y, white);
      for (let k = 1; k <= r; k++) {
        const col = k <= r * 0.55 ? white : c;
        put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
      }
      const h = Math.max(1, r >> 2);
      for (let k = 1; k <= h; k++) {
        const col = k === 1 ? white : c;
        put(x - k, y - k, col); put(x + k, y - k, col); put(x - k, y + k, col); put(x + k, y + k, col);
      }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const velvet = mat("1c1040 33205a 3c3a86 563a8c 7460b8 bc96e4", "fur");
  const velvetB = mat("14102e 251a48 33205a 463478", "fur");
  const leaf = mat("0f2f24 1f6b3c 329a48 6cc450 b4ea6c", "leaf");
  const ground = bake(() => {
    part(() => poly([[5, 62], [18, 57.6], [38, 60], [62, 57.4], [54, 63.4], [20, 63.4]], leaf, { bev: 1.4, bias: 0.06 }), "#0f2f24");
    curve([[8, 61.8], [20, 60.6], [34, 61.4], [48, 60.2], [58, 59]], "#b4ea6c");
    for (let x = 14; x < 56; x += 7) {
      line(x, 61, x + 3, 59, "#1f6b3c");
      line(x + 2, 61.2, x + 4.6, 62.8, "#1f6b3c");
    }
  });
  const bodies = [];
  function trunk(spine) {
    // 胴（節のないひと続き）
    part(() => {
      const X0 = spine[0][0];
      paint(X0 - 4, 14, 55, 56, (X, Y, x, y) => {
        let best = 9, bt = 0, side = 0;
        const k = cl(Math.floor((X - X0) / 37 * 20), 0, 19);
        if (Math.abs(Y - spine[k][1]) > 14) return 0;
        for (let i = Math.max(0, (k & ~1) - 4); i <= Math.min(18, (k & ~1) + 4); i += 2) {
          const a = spine[i], b = spine[i + 2], dx = b[0] - a[0], dy = b[1] - a[1];
          const t = cl(((X - a[0]) * dx + (Y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
          const ex = X - a[0] - dx * t, ey = Y - a[1] - dy * t, s = i + t * 2;
          const r = 3.2 + Math.min(1, s / 5) * 5, d = (ex * ex + ey * ey) / (r * r);
          if (d < best) { best = d; bt = s; side = ey / r; }
        }
        if (best > 1) return 0;
        let v = lt(0, side, Math.sqrt(1 - best)) + 0.02;
        const wrinkle = (bt * 2.6) % 1 < 0.2 ? -0.1 : 0;
        if (side > 0.55) v += 0.04;
        return sh(velvet, v + wrinkle, x - Math.round(px(spine[Math.min(20, bt | 0)][0])), y - Math.round(px(spine[Math.min(20, bt | 0)][1])));
      });
    }, "#1c1040");
  }
  const legs = [];
  function legArt(a, back) {
    const b = back ? 2 : 0, x = 30 + b + Math.sin(a) * 2.2, y = 30 + (back ? 9 : 12) - Math.max(0, Math.cos(a)) * 2;
    part(() => {
      seg(30 + b, 34, x, y, 2.8, 1.8, back ? velvetB : velvet);
      ell(x + 0.5, y + 1, 2.2, 1.4, back ? velvetB : velvet, { bias: -0.04 });
    }, "#1c1040");
    line(x - 1.2, y - 1.6, x + 1.6, y - 1.6, back ? "#33205a" : "#8860bc");
    dot(x - 0.6, y + 2, "#f2dcaa", 0.7);
    dot(x + 1.6, y + 2, "#f2dcaa", 0.7);
  }
  function draw(f, ph) {
    const spine = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      spine.push([9 + u * 37, 46 - u * u * u * 17 + Math.sin(u * 7 - ph * 2) * 2.2]);
    }
    // 脚は12段階の姿勢を一度だけ描き、付け根へ重ねる
    const leg = (i, back) => {
      const p = spine[i];
      const k = ((Math.round((ph * 4 - i * 0.9 + (back ? Math.PI : 0)) / TAU * 12) % 12) + 12) % 12;
      const id = k + (back ? 12 : 0);
      stamp(legs[id] || (legs[id] = bake(() => legArt(k / 12 * TAU, back))), p[0] - 30, p[1] - 30);
    };
    stamp(ground);
    for (let i = 1; i <= 19; i += 3) leg(i, true);
    // 胴の形は24コマで一巡するので使い回す
    const key = f % 24;
    stamp(bodies[key] || (bodies[key] = bake(() => trunk(spine))));
    // ビロードのつぶ
    for (let i = 1; i <= 19; i++) {
      const p = spine[i];
      dot(p[0], p[1] - 1.4, i % 2 ? "#2b4a9c" : "#3b7ad6", 1);
      for (let k = -5; k <= 5; k += 2.5) {
        const x = p[0] + (i % 2) * 0.9, y = p[1] + k * Math.min(1, 0.4 + i / 8) + (i % 3) * 0.4;
        decal(() => dot(x, y, k < -1 ? "#d8c0f4" : k < 2 ? "#bc96e4" : "#33205a", 0.4));
      }
    }
    for (let i = 2; i <= 19; i += 3) leg(i, false);
    // 頭と触角
    const h = spine[20], hx = h[0] + 2, hy = h[1] - 1, w = Math.sin(ph * 3) * 2.5;
    const feeler = (dx, dy, m) => {
      const mx = hx + dx * 0.4 + w * 0.3, my = hy - 12 + dy * 0.4, ex = hx + dx + w, ey = hy - 17 + dy;
      part(() => {
        seg(hx, hy - 5, mx, my, 1.6, 1.3, m);
        seg(mx, my, ex, ey, 1.3, 0.9, m);
        ell(ex, ey, 1.8, 1.8, m, { bias: 0.1 });
      }, "#1c1040");
      for (let k = 1; k <= 3; k++) line(hx + (mx - hx) * k / 3.5 - 1, hy - 5 + (my - hy + 5) * k / 3.5, hx + (mx - hx) * k / 3.5 + 1, hy - 5 + (my - hy + 5) * k / 3.5, "#33205a");
      dot(ex - 0.6, ey - 0.6, "#e4d0fa", 0.8);
    };
    feeler(-6, -1, velvetB);
    part(() => ell(hx, hy, 9, 8.5, velvet, { bias: 0.04 }), "#1c1040");
    feeler(8, 1, velvet);
    for (let k = 0; k < 14; k++) dot(hx - 6 + hash(k, 1) * 11, hy - 6 + hash(k, 4) * 11, "#bc96e4", 0.4);
    part(() => ell(hx + 2, hy - 2, 2.6, 2.8, "#14101c"), "#bc96e4");
    ell(hx + 1.2, hy - 3, 1, 1.1, "#ffffff");
    dot(hx + 3.2, hy - 0.8, "#67b0f2", 0.8);
    ell(hx - 2, hy + 3.2, 2.2, 1.3, "#d85484");
    curve([[hx + 3.6, hy + 4.4], [hx + 5.4, hy + 4.6], [hx + 7.4, hy + 3]], "#1c1040", 2);
    // 白い糸
    const t = f % 24;
    if (t >= 4 && t < 18) {
      const len = Math.min(1, (t - 3) / 6), fade = t > 13 ? (t - 13) / 5 : 0;
      for (let k = 0; k < 2; k++) {
        for (let i = Math.floor(fade * 48); i <= len * 48; i++) {
          const u = i / 48;
          const x = hx + 8 + u * 8, y = hy + 3 + (k ? 1 : -0.3) * u * 12 + Math.sin(u * 14 + k * 3) * 1.8;
          glint(x, y, "#ffffff", 0.6);
          glint(x, y + 0.8, "#bcc4d6");
        }
        const e = len * 1, x = hx + 8 + e * 8, y = hy + 3 + (k ? 1 : -0.3) * e * 12 + Math.sin(e * 14 + k * 3) * 1.8;
        glint(x, y, "#ffffff", 1.6);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    fb.fill(0);
    post.length = 0;
    T = fb;
    bb = [size, size, -1, -1];
    draw(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return velvet_worm_hi;
}
]);
