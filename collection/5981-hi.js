window.pixelBatch("5981-hi",[
function(){
const circus_interior_hi = (() => {
  // サーカス天幕の内部　12fps・48コマ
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

  const redC = mat("3a0814 6e0f1e a3162a d02432 ec3d3c ff7a64", "cloth");
  const creamC = mat("8a6a4a d8b072 f2dcaa fff6dc ffffff", "cloth");
  const gold = mat("7a4a12 b87a18 eeb02c ffd84a fff3a0", "soft");
  const stand = mat("14102a 33205a 563a8c 8860bc", "soft");
  const floor = mat("4a2418 7a4224 a86a36 d09a58 f2dcaa fff6dc", "stone");
  const metal = mat("3a3a52 5e6480 8c94ac bcc4d6 e8eef8", "metal");
  const suit = mat("1c2660 2b4a9c 3b7ad6 67b0f2 b4e2ff", "cloth");
  const skin = mat("b06a4a e0986c f8c49a ffe0bc", "skin");
  const apex = 34;
  const tent = bake(() => {
    part(() => {
      poly([[apex, 4], [50, 9], [64, 21], [63, 56], [5, 56], [4, 21], [18, 9]], (X, Y, v, u, w) => {
        const a = Math.atan2(Y + 4, X - apex), q = a * 7.5 + 40, fr = q - Math.floor(q);
        const red = Math.floor(q) % 2;
        let l = 0.68 + Math.sin(fr * Math.PI) * 0.22 - (fr < 0.14 ? 0.16 : 0);
        l -= Math.abs(X - apex) / 150 + Math.max(0, Y - 26) * 0.012;
        if (Y > 37) l -= 0.3;
        return sh(red ? redC : creamC, l, u, w);
      }, { bev: 0.6 });
    });
    // 中柱と綱
    line(13, 14, 10, 46, "#5a1a2a");
    line(55, 14, 58, 46, "#5a1a2a");
    // 軒飾り
    for (let x = 7; x <= 61; x += 6) {
      part(() => {
        ell(x, 34.5, 3, 3.2, gold);
        box(x - 3, 30.5, 7, 4, redC, { r: 0.2, bev: 0.6 });
      }, "#4a0c18");
      dot(x, 36, "#fff3a0", 0.9);
    }
    part(() => box(4, 30.5, 61, 2.4, gold, { r: 0.3, bev: 0.7 }), "#4a0c18");
    for (let x = 6; x < 64; x += 3) dot(x, 31.6, "#fff3a0", 0.8);
    // 観客席
    part(() => {
      box(5, 45.5, 59, 11, stand, { r: 0.5 });
      line(5, 50, 63, 50, "#bc96e4");
      line(5, 53.4, 63, 53.4, "#14102a");
    });
    // 天井の照明具
    for (const x of [10, 58]) line(x, 6.5 + (x < 34 ? 6 : 6), x, 11, "#251728", 2);
  });
  const crowd = [];
  const shirt = [suit, gold, mat("1f4a22 329a48 6cc450 b4ea6c", "cloth"), mat("6e1e44 d85484 f48aac ffc2d4", "cloth")];
  const hair = ["#4a2418", "#251728", "#b87a18"];
  for (let hop = 0; hop < 2; hop++) {
    crowd.push(bake(() => {
      for (let i = 0; i < 14; i++) {
        const h = (i * 5 + hop) % 4 === 0 ? 1 : 0;
        const x = 8 + i * 4, y = 48.6 - h + (i % 2) * 2.4;
        part(() => box(x - 1.4, y + 1.6, 3.8, 3, shirt[i % 4], { r: 1 }));
        part(() => {
          ell(x, y, 1.5, 1.6, skin);
          ell(x, y - 1, 1.6, 0.9, hair[i % 3]);
        });
        dot(x - 0.5, y + 0.2, "#251728");
        dot(x + 0.6, y + 0.2, "#251728");
      }
    }));
  }
  const ringL = bake(() => {
    part(() => {
      ell(34, 57, 25, 6, redC, { flat: 0.7 });
    });
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      ell(34 + Math.cos(a) * 23, 56.6 + Math.sin(a) * 5, 1.3, 0.8, i % 2 ? "#fff6dc" : "#ffd84a");
    }
    ell(34, 56, 21, 4.2, floor, { flat: 0.3, bias: 0.1 });
    ring(34, 56, 21, 4.2, 1.2, gold);
    ring(34, 56, 13, 2.4, 0.6, "#a86a36");
  });
  function beam(sx, tx, m) {
    const c = rgbOf(m);
    paint(Math.min(sx - 2, tx - 8), 12, Math.max(sx + 3, tx + 8), 57, (X, Y, x, y) => {
      const t = (Y - 12) / 44;
      if (t < 0 || t > 1) return 0;
      const l = sx - 1 + (tx - 7 - sx + 1) * t, r = sx + 2 + (tx + 7 - sx - 2) * t;
      if (X < l || X > r) return 0;
      const cur = fb[y * size + x];
      if (!cur) return 0;
      const e = Math.min(X - l, r - X) / (r - l);
      const k = e > 0.3 ? 0.42 : e > 0.12 ? 0.3 : 0.55;
      const R = cur & 255, G = (cur >> 8) & 255, B = (cur >> 16) & 255;
      return rgbc(R + (c[0] - R) * k | 0, G + (c[1] - G) * k | 0, B + (c[2] - B) * k | 0);
    });
  }
  function rgbOf(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function draw(f, ph) {
    stamp(tent);
    const hop = Math.floor(f / 6) % 2;
    stamp(crowd[hop]);
    stamp(ringL);
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 5, y = 60 + (i > 1 && i < 7 ? 2 : 0), on = (i + Math.floor(f / 4)) % 2;
      ell(x, y, 1.2, 1.2, "#4a2418");
      dot(x, y, on ? "#fff3a0" : "#b87a18", 1.8);
      if (on) dot(x - 0.4, y - 0.4, "#ffffff", 0.7);
    }
    // 交差する光の筒
    const s = Math.sin(ph) * 17;
    beam(10, 34 - s, "#fff3a0");
    beam(58, 34 + s, "#b4e2ff");
    ell(34 - s, 56, 7, 2, "#fff3a0");
    ell(34 - s, 56, 4, 1.1, "#ffffff");
    ell(34 + s, 56, 7, 2, "#b4e2ff");
    ell(34 + s, 56, 4, 1.1, "#ffffff");
    for (const q of [[10, 34 - s], [58, 34 + s]]) {
      const an = Math.atan2(44, q[1] - q[0]);
      part(() => seg(q[0] - Math.cos(an) * 2.5, 12 - Math.sin(an) * 2.5, q[0] + Math.cos(an) * 1.5, 12 + Math.sin(an) * 1.5, 2.4, 3, metal));
      ell(q[0] + Math.cos(an) * 2.4, 12 + Math.sin(an) * 2.4, 1.6, 1.4, "#fff3a0");
    }
    // 空中ぶらんこ
    const a = Math.sin(ph) * 0.55, bx = apex + Math.sin(a) * 24, by = 8 + Math.cos(a) * 22;
    line(apex - 4, 7, bx - 5.5, by, "#251728", 1);
    line(apex + 4, 7, bx + 5.5, by, "#251728", 1);
    part(() => seg(bx - 6.5, by, bx + 6.5, by, 0.9, 0.9, gold));
    part(() => {
      seg(bx - 3, by + 0.5, bx - 2, by + 6, 0.8, 1.1, skin);
      seg(bx + 3, by + 0.5, bx + 2, by + 6, 0.8, 1.1, skin);
    });
    part(() => {
      seg(bx - 1.2, by + 12, bx - 3 - a * 6, by + 17, 1.4, 1, suit);
      seg(bx + 1.2, by + 12, bx + 1 - a * 6, by + 17, 1.4, 1, suit);
      ell(bx, by + 10, 2.8, 3.6, suit);
    });
    line(bx - 2, by + 11.4, bx + 2, by + 11.4, "#ffd84a", 2);
    part(() => ell(bx, by + 5, 2.6, 2.6, skin));
    ell(bx, by + 3.4, 2.6, 1.4, "#7a4224");
    dot(bx - 1, by + 5.2, "#251728", 0.8);
    dot(bx + 1, by + 5.2, "#251728", 0.8);
    line(bx - 0.6, by + 6.6, bx + 0.6, by + 6.6, "#a3162a");
    // 旗
    line(34, 2.5, 34, 7, "#3c2c44", 2);
    part(() => poly([[34.6, 2.2], [42, 4.6 + Math.sin(ph * 3)], [34.6, 7.6]], gold, { bev: 0.8 }));
    if (f % 16 < 6) spark(22, 24, 2.2, "#fff3a0");
    if ((f + 8) % 16 < 6) spark(47, 22, 2.2, "#fff3a0");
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
return circus_interior_hi;
},
function(){
const color_switch_blocks_hi = (() => {
  // 赤青の切替足場　12fps・48コマ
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

  const kinds = [
    { c: ["#6e0f1e", "#a3162a", "#d02432", "#ec3d3c", "#ff7a64"], m: mat("4a0814 6e0f1e a3162a d02432 ec3d3c ff7a64 ffc2ae", "stone") },
    { c: ["#1c2660", "#2b4a9c", "#3b7ad6", "#67b0f2", "#b4e2ff"], m: mat("10183e 1c2660 2b4a9c 3b7ad6 67b0f2 b4e2ff", "stone") }
  ];
  const metal = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metal");
  const gold = mat("7a4a12 b87a18 eeb02c ffd84a fff3a0 ffffff", "soft");
  const blocks = [[4, 0], [40, 1]].map(([x, n]) => bake(() => {
    const k = kinds[n], y = 27;
    part(() => {
      poly([[x, y + 7], [x + 6, y], [x + 24, y], [x + 18, y + 7]], k.m, { bias: 0.22 });
      poly([[x + 18, y + 7], [x + 24, y], [x + 24, y + 19], [x + 18, y + 27]], k.m, { bias: -0.3 });
      box(x, y + 7, 19, 21, k.m, { r: 0.6 });
    });
    line(x, y + 6.6, x + 18.4, y + 6.6, k.c[4], 2);
    line(x + 6, y + 0.4, x + 22.5, y + 0.4, k.c[4]);
    line(x + 18.6, y + 7, x + 23.4, y + 1, k.c[3]);
    line(x + 18.5, y + 7.5, x + 18.5, y + 26.5, k.c[0], 2);
    // 天面の溝
    curve([[x + 5.5, y + 5.2], [x + 9, y + 1.8], [x + 19, y + 1.8], [x + 15.5, y + 5.2], [x + 5.5, y + 5.2]], k.c[1]);
    // 正面のはめ込み板
    part(() => box(x + 3.5, y + 10.5, 12, 14, k.m, { r: 1.5, bias: 0.14 }), k.c[0]);
    line(x + 4.6, y + 23.6, x + 14, y + 23.6, k.c[4]);
    // 記号
    poly([[x + 9, y + 13], [x + 13, y + 17.5], [x + 9, y + 22], [x + 5, y + 17.5]], k.m, { bias: n ? 0.35 : 0.3, bev: 1 });
    ell(x + 9, y + 17.5, 1.4, 1.4, k.c[1]);
    for (const q of [[1.8, 9], [16.2, 9], [1.8, 25.2], [16.2, 25.2]]) rivet(x + q[0], y + q[1], "#ffffff", k.c[0]);
    // ひび
    curve([[x + 1, y + 16], [x + 2.6, y + 17.5], [x + 2, y + 19.5]], k.c[0]);
    curve([[x + 16, y + 20], [x + 17.4, y + 21.5]], k.c[0]);
  }));
  const post0 = bake(() => {
    part(() => {
      cyl(29, 52, 11, 8, metal);
      ell(34, 60, 9, 2.5, metal);
    });
    for (let y = 53.5; y < 59; y += 2) line(29, y, 39, y, "#5e6480");
    rivet(28, 60, "#ffffff", "#3a3a52");
    rivet(40, 60, "#ffffff", "#3a3a52");
  });
  function ghost(x, k, march) {
    const y = 27;
    const seq = [
      [x, y + 7, x + 18, y + 7], [x, y + 7, x, y + 27], [x + 18, y + 7, x + 18, y + 27], [x, y + 27, x + 18, y + 27],
      [x, y + 7, x + 6, y], [x + 6, y, x + 24, y], [x + 24, y, x + 18, y + 7], [x + 24, y, x + 24, y + 19], [x + 24, y + 19, x + 18, y + 27]
    ];
    for (const [a, b, c, d] of seq) {
      const len = Math.hypot(c - a, d - b) * Z;
      for (let i = 0; i <= len; i++) {
        if (((i + march) % 10) >= 6) continue;
        const u = i / len, X = a + (c - a) * u, Y = b + (d - b) * u;
        dot(X, Y, k.c[2], 1.2);
        dot(X - 0.2, Y - 0.2, k.c[3], 0.5);
      }
    }
    // 残像の格子点
    for (let gy = y + 12; gy < y + 26; gy += 4) {
      for (let gx = x + 4; gx < x + 17; gx += 4) dot(gx, gy, k.c[3], 0.6);
    }
  }
  function draw(f, ph) {
    const redOn = f < 24, t = f % 24, press = t < 3 ? 4 : t < 6 ? 2 : 0;
    [[4, 0], [40, 1]].forEach(([x, n]) => {
      const on = (n === 0) === redOn;
      const bob = on && t < 6 ? (t < 3 ? -2 : -1) : 0;
      if (on) {
        stamp(blocks[n], 0, bob);
        if (t < 10) spark(x + 7, 27 + bob + 3, t < 5 ? 3.2 : 2, kinds[n].c[4]);
      } else {
        ghost(x, kinds[n], Math.floor(f / 3) * 2);
      }
    });
    stamp(post0);
    part(() => {
      ell(34, 50 + press, 8, 6, gold);
      box(25.5, 52 + press, 17.5, 3.4, gold, { r: 1 });
    });
    line(27, 52 + press, 41, 52 + press, "#7a4a12");
    ell(30.8, 47.4 + press, 1.6, 1, "#ffffff");
    dot(33.6, 46 + press, "#fff3a0", 1);
    part(() => box(31.5, 49.5 + press, 6, 4, kinds[redOn ? 0 : 1].m, { r: 1, bias: 0.15 }), "#7a4a12");
    if (t < 8) {
      for (const s of [-1, 1]) {
        const r = 9 + Math.floor(t / 4);
        line(34 + s * r, 49, 34 + s * (r + 2.5), 46.5, "#ffd84a", 2);
        line(34 + s * r, 53, 34 + s * (r + 2.5), 53, "#fff3a0", 2);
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
return color_switch_blocks_hi;
},
function(){
const wind_spinner_hi = (() => {
  // 庭の回るきらめき飾り　12fps・48コマ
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

  const copper = mat("4a2012 8a3a12 c85a18 f0862a ffb24a ffe2b0", "metal");
  const bronze = mat("2a1410 4a2418 7a4224 a86a36 d09a58 f2dcaa", "metal");
  const gold = mat("5a300c 8a3a12 c85a18 eeb02c ffd84a fff3a0", "metal");
  const pole = mat("5a300c b87a18 eeb02c ffd84a fff3a0", "metalv");
  const hues = [
    "6e0f1e d02432 ec3d3c ff7a64 ffffff", "8a3a12 c85a18 f0862a ffb24a ffffff", "7a4a12 b87a18 ffd84a fff3a0 ffffff",
    "153f2e 329a48 6cc450 b4ea6c ffffff", "1c2660 2b4a9c 3b7ad6 b4e2ff ffffff", "33205a 563a8c 8860bc bc96e4 ffffff"
  ].map(h => mat(h, "soft"));
  const stand = bake(() => {
    part(() => {
      cyl(33, 30, 3, 31, pole);
      ell(34, 61, 9.5, 2.6, bronze);
      ell(34, 59.6, 5, 1.6, gold);
      ell(34, 44, 2.6, 1.4, gold);
      ell(34, 53, 2.6, 1.4, gold);
    });
    for (let x = 27.5; x <= 41; x += 3.4) dot(x, 61.6, "#f2dcaa", 0.8);
  });
  const cx = 34, cy = 29;
  function blade(a, r, curl, m, w, rim) {
    part(() => {
      let X = cx, Y = cy;
      for (let i = 1; i <= 6; i++) {
        const u = i / 6, b = a + curl * u * u;
        const x = cx + Math.cos(b) * r * u, y = cy + Math.sin(b) * r * u;
        seg(X, Y, x, y, 0.4 + w * Math.sin((u - 1 / 6) * 2.6 + 0.1), 0.4 + w * Math.sin(u * 2.6 + 0.1), m);
        X = x; Y = y;
      }
      ell(X, Y, 1.4, 1.4, m, { bias: 0.1 });
      // 打ち出しの中筋
      let px0 = cx, py0 = cy;
      for (let i = 1; i <= 6; i++) {
        const u = i / 6, b = a + curl * u * u;
        const x = cx + Math.cos(b) * r * u, y = cy + Math.sin(b) * r * u;
        line(px0, py0, x, y, rim);
        px0 = x; py0 = y;
      }
    }, "#3a1a0c");
  }
  function layer3(n, r, rot, curl, m, w, rim) {
    for (let k = 0; k < n; k++) blade(k / n * TAU + rot, r, curl, m, w, rim);
  }
  const rings = {};
  // 羽根の段は同じ向きが繰り返すので一度描いたものを使い回す
  function ringOf(key, fn) { return rings[key] || (rings[key] = bake(fn)); }
  function draw(f, ph) {
    stamp(stand);
    stamp(ringOf("a" + f % 16, () => layer3(10, 26, f % 16 / 16 * TAU / 10, 0.9, copper, 2.3, "#ffd8a0")));
    stamp(ringOf("b" + f % 16, () => layer3(8, 18, -(f % 16) / 16 * TAU / 8, -1.0, bronze, 2.1, "#f2dcaa")));
    stamp(ringOf("c" + f % 12, () => layer3(6, 11, f % 12 / 12 * TAU / 6, 0.9, gold, 1.7, "#fff3a0")));
    const i = Math.floor(f / 8) % 6, c = hues[i], c2 = hues[(i + 2) % 6], c3 = hues[(i + 4) % 6];
    part(() => ell(cx, cy, 7, 7, gold), "#3a1a0c");
    part(() => {
      ell(cx, cy, 5.6, 5.6, c);
      ell(cx + 1.6, cy + 1.8, 3.2, 2.8, c2, { bias: 0.05 });
      ell(cx - 1.4, cy + 2.6, 2, 1.4, c3, { bias: 0.1 });
    }, "#5a300c");
    ring(cx, cy, 4.6, 4.6, 0.6, c2);
    ell(cx - 2.2, cy - 2.4, 1.4, 1.1, "#ffffff", { rot: -0.7 });
    dot(cx + 2.8, cy + 2.8, "#ffffff", 1);
    spark(cx - 2, cy - 2, f % 16 < 8 ? 2.4 : 1.2, "#fff3a0");
    const tips = [[12, 14], [56, 20], [52, 46], [14, 43]], j = Math.floor(f / 12);
    if (f % 12 < 8) spark(tips[j][0], tips[j][1], f % 12 < 4 ? 2 : 3.2, "#fff3a0");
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
return wind_spinner_hi;
},
function(){
const cabasa_hi = (() => {
  // 玉鎖のカバサ　12fps・48コマ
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

  const wood = mat("2a1410 4a2418 7a4224 a86a36 d09a58 f2dcaa", "wood");
  const woodV = mat("2a1410 4a2418 7a4224 a86a36 d09a58 f2dcaa", "woodv");
  const steel = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metalv");
  const bead = mat("251728 3a3a52 8c94ac bcc4d6 e8eef8 ffffff", "none");
  const grip = bake(() => {
    part(() => {
      seg(34, 44, 34, 58, 4.5, 4, woodV);
      ell(34, 59, 6, 4, woodV);
    });
    for (const y of [46.6, 49.8, 53]) {
      part(() => box(29.6, y, 9.6, 1.6, mat("14101c 3c2c44 5e6480", "cloth"), { r: 0.6, bev: 0.5 }), "#2a1410");
    }
    ell(34, 60.4, 1.8, 1, "#4a2418");
    dot(33.6, 60, "#f2dcaa", 0.8);
  });
  const caps = bake(() => {
    part(() => {
      cyl(13, 9, 43, 6, wood);
      ell(34, 9, 21, 3, wood, { bias: 0.1, flat: 0.5 });
    });
    ring(34, 9, 15, 2, 0.5, "#7a4224");
    ring(34, 9, 9, 1.2, 0.5, "#a86a36");
    part(() => cyl(31, 4.5, 7, 4.5, wood));
    part(() => ell(34.5, 4.6, 3.6, 1.2, mat("5e6480 8c94ac e8eef8 ffffff")));
    part(() => {
      cyl(13, 41, 43, 5, wood);
      ell(34, 45.4, 20, 2.4, wood, { bias: -0.06 });
    });
    for (const x of [18, 34, 50]) {
      rivet(x, 12, "#ffffff", "#5e6480");
      rivet(x, 43.2, "#ffffff", "#5e6480");
    }
  });
  const beadDark = bake(() => ell(34, 34, 2.9, 2.9, "#251728"));
  const beadL = bake(() => {
    ell(34, 34, 2.3, 2.3, bead);
    dot(33.2, 33.2, "#ffffff", 1);
    dot(34.9, 35, "#e8eef8", 0.4);
  });
  const beadS = bake(() => {
    ell(34, 34, 2.3, 2.3, bead, { bias: -0.18 });
    dot(33.3, 33.3, "#e8eef8", 0.6);
  });
  function draw(f, ph) {
    const tw = Math.sin(ph * 2), off = tw * 5;
    stamp(grip);
    // 波板の円筒
    part(() => {
      paint(15.5, 13.5, 52.5, 42, (X, Y, x, y) => {
        if (X < 15.5 || X > 52.5 || Y < 13.5 || Y > 41.8) return 0;
        const n = (X - 34) / 18.5;
        const k = (((X - off) % 3.4) + 3.4) % 3.4 / 3.4;
        const v = lt(n, 0, Math.sqrt(1 - n * n)) + 0.08 + Math.sin(k * TAU) * 0.17;
        return sh(steel, v, x - Math.round(off * Z), y);
      });
    });
    for (let row = 0; row < 5; row++) {
      const y = 17 + row * 5.5, list = [];
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU + tw * 0.55 + row * 0.2;
        if (Math.cos(a) < -0.12) continue;
        list.push([34 + Math.sin(a) * 20, y + Math.cos(a) * 2, Math.cos(a), k]);
      }
      // 鎖の紐
      list.sort((p, q) => p[0] - q[0]);
      for (let i = 1; i < list.length; i++) line(list[i - 1][0], list[i - 1][1], list[i][0], list[i][1], "#5e6480", 2);
      list.sort((p, q) => p[2] - q[2]);
      for (const b of list) {
        stamp(beadDark, b[0] - 34, b[1] - 34, false);
        stamp(b[0] > 46 ? beadS : beadL, b[0] - 34, b[1] - 34, false);
        if ((b[3] + row * 3 + Math.floor(f / 3)) % 11 === 0) spark(b[0] - 0.8, b[1] - 0.8, 1.2, "#b4e2ff");
      }
    }
    stamp(caps);
    [[9, 20], [60, 30], [8, 36], [59, 14]].forEach((p, i) => {
      if ((f + i * 6) % 24 < 8) spark(p[0], p[1], 2.2, "#ffd84a");
    });
    // ゆれの線
    const s = tw > 0 ? 1 : -1;
    if (Math.abs(tw) > 0.4) {
      for (let k = 0; k < 2; k++) {
        const x = 34 + s * (24 + k * 3);
        curve([[x, 21 + k * 2], [x + s * 1.3, 24], [x + s * 1.5, 27], [x + s * 1.3, 29], [x, 32 - k * 2]], "#3b7ad6", 2);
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
return cabasa_hi;
},
function(){
const electric_meat_grinder_hi = (() => {
  // 電動ミートミンサー　12fps・48コマ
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

  const steel = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metalv");
  const steelH = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metal");
  const wood = mat("2a1410 4a2418 7a4224 a86a36 d09a58 f2dcaa", "woodv");
  const meat = mat("4a0814 6e0f1e a3162a d02432 ec3d3c ff9a90", "stone");
  const mince = mat("6e0f1e a3162a d02432 ec3d3c ff7a64 ffc2ae", "leaf");
  const plate = mat("5e6480 8c94ac bcc4d6 e8eef8 ffffff ffffff", "soft");
  const dark = mat("14101c 251728 3c2c44 5e6480", "soft");
  const bodyL = bake(() => {
    part(() => {
      cyl(8, 34, 26, 24, steel);
      box(8, 34, 26, 2.4, steelH, { bias: 0.15 });
    });
    part(() => box(12, 45, 12, 8.5, dark, { r: 1.5 }), "#8c94ac");
    ell(18, 49.2, 3.4, 3.4, "#14101c");
    ell(18, 49.2, 2.6, 2.6, meat, { bias: 0.1 });
    dot(17, 48, "#ffffff", 1.2);
    box(8, 55, 26, 3, "#5e6480", { r: 0.3 });
    line(8, 55, 33, 55, "#e8eef8");
    for (let x = 10; x <= 14; x += 2) line(x, 38, x, 42, "#5e6480");
    for (const q of [[10, 36.6], [31.5, 36.6], [10, 56.5], [31.5, 56.5]]) rivet(q[0], q[1], "#ffffff", "#5e6480");
    part(() => {
      box(10, 59, 6, 3, dark);
      box(27, 59, 6, 3, dark);
    });
    // 横向きの筒と固定の輪
    part(() => hcyl(20, 29, 21, 15, steelH));
    part(() => hcyl(23.5, 28.4, 3, 16.2, steelH, { bias: 0.1 }), "#3c2c44");
    part(() => hcyl(36, 28.4, 4, 16.2, steelH, { bias: -0.05 }), "#3c2c44");
    for (let y = 30; y < 43; y += 2) line(36.4, y, 38.6, y, "#5e6480");
    part(() => ell(41, 36, 4.5, 9, steel, { bias: 0.04 }));
    ring(41, 36, 3.6, 7.8, 0.5, "#8c94ac");
    for (const q of [[41, 30.4], [39, 33.5], [43, 33.5], [41, 36.5], [39, 39.5], [43, 39.5], [41, 42]]) {
      ell(q[0], q[1], 0.9, 1.1, "#251728");
      dot(q[0] + 0.3, q[1] + 0.6, "#e8eef8", 0.5);
    }
  });
  const dish = bake(() => {
    part(() => ell(49, 58, 14, 4, plate));
    ring(49, 58, 11, 2.6, 0.7, "#3b7ad6");
    ring(49, 58.4, 13, 3.4, 0.5, "#bcc4d6");
    part(() => {
      ell(49, 55, 9, 4, mince, { bias: -0.08 });
      ell(47, 53, 5, 3, mince);
      ell(52, 54, 4, 2.5, mince, { bias: 0.05 });
      // 挽き肉の細いうねり
      for (let k = 0; k < 16; k++) {
        const x = 42 + hash(k, 1) * 13, y = 52.5 + hash(k, 2) * 5;
        curve([[x, y], [x + 1.4, y - 0.8], [x + 2.6, y + 0.3]], k % 3 ? "#ff7a64" : "#ffc2d4", k % 4 ? 1 : 2);
        line(x, y + 0.8, x + 2.4, y + 1, "#6e0f1e");
      }
    }, "#4a0814");
  });
  function draw(f, ph) {
    const push = 3 + 3 * Math.sin(ph * 2);
    // 押し棒
    part(() => {
      cyl(21, 6 + push, 7, 14, wood);
      ell(24.5, 6.2 + push, 6, 2.6, wood, { bias: 0.1 });
    });
    ring(24.5, 6.2 + push, 4, 1.5, 0.5, "#7a4224");
    // 受け皿の肉
    const sq = push > 3 ? 1 : 0;
    part(() => {
      ell(19.5, 19, 4.2, 3.2, meat);
      ell(30.5, 18 + sq, 4.8, 3.6, meat);
    });
    curve([[17, 19], [19, 17.6], [21.5, 18.5]], "#ffc2d4", 2);
    curve([[28, 18 + sq], [30, 16.8 + sq], [33, 18.4 + sq]], "#ffc2d4", 2);
    // 受け皿（漏斗）
    part(() => {
      cyl(19, 24, 12, 9, steel);
      poly([[9, 20], [41, 20], [39, 25], [11, 25]], (X, Y, v, u, w) => {
        const n = (X - 25) / 16;
        return sh(steelH, lt(n * 0.9, Y < 21.4 ? -0.6 : 0.2, 0.7) + (Y < 21.4 ? 0.1 : 0), u, w);
      });
    });
    line(10, 21.4, 40, 21.4, "#ffffff");
    stamp(bodyL);
    stamp(dish);
    // にゅるにゅる出る挽き肉
    [31, 35, 39].forEach((y, i) => {
      const len = 4 + ((f + i * 5) % 16) / 16 * 9;
      part(() => {
        let X = 42.6, Y = y - 1;
        for (let k = 1; k <= 8; k++) {
          const u = k / 8;
          const x = 43 + len * u, ny = y - 1 + u * u * len * 0.8 + Math.sin(k * 1.2 + ph * 2 + i) * 0.6;
          seg(X, Y, x, ny, 1.15, 1.15, mince, { bias: k % 2 ? 0.1 : -0.04 });
          X = x; Y = ny;
        }
        dot(X - 0.3, Y - 0.3, "#ffc2ae", 1);
      }, "#4a0814");
    });
    const g0 = (f % 16) / 16;
    if (g0 > 0.3) part(() => ell(54.5, 46 + (g0 - 0.3) * 10, 1.3, 1.9, mince), "#4a0814");
    if (f % 24 < 7) spark(13, 37, 2, "#b4e2ff");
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
return electric_meat_grinder_hi;
},
function(){
const rocket_pencil_hi = (() => {
  // ロケット鉛筆　12fps・48コマ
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

  const gold = mat("5a300c 8a4a10 c98a1c ffcb3d fff3a8 ffffff", "metalv");
  const red = mat("6e0f1e a3162a d02432 ec3d3c ff7a64 ffc2ae", "soft");
  const tip = mat("2a1410 7a4224 a86a36 d8b072 f2dcaa", "woodv");
  const glass = mat("67b0f2 8cc8f8 b4e2ff d8f0ff ffffff", "soft");
  const bx = 30;
  const piece = bake(() => {
    const x = 30, y = 30;
    part(() => {
      poly([[x - 0.6, y - 7.4], [x + 0.8, y - 7.4], [x + 4.2, y - 0.8], [x - 4, y - 0.8]], (X, Y, v, u, w) =>
        Y < y - 4.6 ? (X < x ? hex("#8c94ac") : hex("#3a3a52")) : sh(tip, v + (X < x ? 0.12 : -0.14), u, w), { bev: 0.7 });
      cyl(x - 3, y - 1, 7, 4.4, red);
      line(x - 3, y + 1.6, x + 3.4, y + 1.6, "#6e0f1e");
    }, "#3c2c44");
    line(x - 2, y - 0.4, x - 2, y + 2.6, "#ffffff");
  });
  const putPiece = (x, y) => stamp(piece, x - 30, y - 30);
  const barrel = bake(() => {
    part(() => box(bx - 6, 18, 13, 37, glass, { r: 1.5, bev: 1.6 }), "#2b4a9c");
    box(bx - 4.2, 19, 9.4, 35, mat("b4e2ff d8f0ff ffffff"), { r: 0.6, bev: 0 });
  });
  const front = bake(() => {
    // ガラスの映り込み
    line(bx - 4.6, 21, bx - 4.6, 51, "#ffffff", 3);
    line(bx - 2.8, 23, bx - 2.8, 33, "#ffffff");
    line(bx + 3.8, 20, bx + 3.8, 52, "#ffffff");
    line(bx + 5.2, 20, bx + 5.2, 52, "#3b7ad6", 2);
    for (let y = 26; y < 52; y += 7) line(bx + 2.2, y, bx + 3.2, y, "#67b0f2");
    // 先端の口金
    part(() => {
      poly([[bx - 4, 14], [bx + 5, 14], [bx + 7.4, 19.4], [bx - 6.4, 19.4]], (X, Y, v, u, w) => sh(gold, lt((X - bx - 0.5) / 7.5, -0.2, 0.7) + 0.06, u, w));
      box(bx - 6.4, 18.6, 14.4, 1.6, gold, { r: 0.4, bev: 0.5 });
    });
    ell(bx + 0.5, 14.3, 4, 0.8, "#5a300c");
  });
  const cap = bake(() => {
    part(() => {
      cyl(bx - 7, 53, 15, 5, gold);
      cyl(bx - 6, 57, 13, 2.4, gold, { bias: -0.15 });
    });
    line(bx - 7, 54, bx + 7.4, 54, "#fff3a8");
    for (let x = bx - 5; x <= bx + 6; x += 2) line(x, 55, x, 57, "#8a4a10");
  });
  function draw(f, ph) {
    const t = f, push = t < 34 ? 0 : Math.min(8, t - 33);
    stamp(barrel);
    for (let k = 4; k >= 1; k--) putPiece(bx, 23 + k * 7 - push * 7 / 8);
    stamp(front);
    stamp(cap);
    let x = bx, y = 15, moving = false;
    if (t >= 8 && t < 14) { y = 15 - (t - 7); moving = true; }
    else if (t >= 14 && t < 28) {
      const u = (t - 14) / 14;
      x = bx + Math.sin(u * Math.PI) * 24;
      y = 9 + u * 52 - Math.sin(u * TAU) * 2;
      moving = true;
    } else if (t >= 28 && t < 34) { y = 61 - (t - 27) * 0.8; moving = true; }
    if (t >= 34) {
      putPiece(bx, 22 - push * 7 / 8);
      putPiece(bx, 61 - push * 7 / 8);
      stamp(cap);
    } else {
      putPiece(x, y);
      if (moving && t >= 28) part(() => cyl(bx - 7, 57, 15, 3, gold));
      if (t >= 14 && t < 28) {
        for (let k = 1; k < 5; k++) if (y - k * 2.6 - 5 > 4) glint(x - k * 2, y - k * 2.6 - 5, k < 3 ? "#3b7ad6" : "#67b0f2", 1.6 - k * 0.25);
      }
    }
    if (t >= 40) spark(bx + 1, 8, t < 44 ? 3.2 : 2, "#ffd84a");
    if (t >= 8 && t < 14) {
      line(bx - 8, 12, bx - 11.5, 8.5, "#3b7ad6", 2);
      line(bx + 9, 12, bx + 12.5, 8.5, "#3b7ad6", 2);
    }
    const g = (f % 24) / 24;
    if (f % 24 < 10) spark(bx - 4.5, 22 + g * 70, 1.6, "#b4e2ff");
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
return rocket_pencil_hi;
},
function(){
const boarding_bridge_hi = (() => {
  // 空港の搭乗橋　12fps・48コマ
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

  const hull = mat("5e6480 8c94ac bcc4d6 e8eef8 ffffff", "soft");
  const panel = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metal");
  const legM = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metalv");
  const blue = mat("1c2660 2b4a9c 3b7ad6 67b0f2 b4e2ff", "soft");
  const rubber = mat("14101c 251728 3c2c44 5e6480 8c94ac", "stone");
  const yellow = mat("7a4a12 b87a18 eeb02c ffd84a fff3a0", "soft");
  const win = (x, y, w, h) => {
    part(() => box(x - 0.6, y - 0.6, w + 1.2, h + 1.2, panel, { r: 1.4 }), "#3c2c44");
    box(x, y, w, h, blue, { r: 1, bev: 0.6, bias: -0.05 });
    line(x + 0.4, y + h * 0.6, x + w * 0.6, y + 0.2, "#b4e2ff", 2);
    line(x + w * 0.35, y + h - 1.4, x + w - 1, y + h * 0.3, "#67b0f2");
  };
  const plane = bake(() => {
    part(() => {
      poly([[53, 8], [64, 8], [64, 58], [55, 58], [50, 48], [49, 22]], (X, Y, v, u, w) => {
        const n = (X - 55) / 10;
        return sh(hull, 0.9 - Math.max(0, n) * 0.55 - (X < 50.5 ? 0.1 : 0), u, w);
      });
    });
    box(50, 45, 15, 3, blue, { r: 0.2, bev: 0.6 });
    line(52, 49, 64, 49, "#1c2660", 2);
    for (let y = 11; y < 57; y += 4) { dot(62, y, "#8c94ac"); }
    line(58, 9, 58, 22, "#8c94ac");
    part(() => box(51, 24, 8, 19, hull, { r: 2.4 }), "#5e6480");
    line(52, 34, 53.6, 34, "#3c2c44", 2);
    ell(55, 29, 2.2, 2.8, blue);
    dot(54.2, 28, "#ffffff", 1);
    for (const y of [13, 53]) {
      ell(59, y, 2.6, 3.4, "#8c94ac");
      ell(59, y, 2, 2.8, blue);
      dot(58.2, y - 1.2, "#ffffff", 1);
    }
  });
  const tun1 = bake(() => {
    part(() => box(4, 25, 27, 18, panel, { r: 1.5 }));
    for (let x = 6; x < 30; x += 4) line(x, 26, x, 28, "#8c94ac");
    for (let i = 0; i < 2; i++) win(7 + i * 8, 29, 6, 8);
  });
  const tun2 = bake(() => {
    part(() => box(18, 24, 21, 20, panel, { r: 1.5, bias: 0.04 }));
    for (let i = 0; i < 2; i++) win(21 + i * 8, 29, 6, 8);
    box(18.5, 39, 20, 2.2, blue, { r: 0.1, bev: 0.4 });
    for (let x = 21; x < 38; x += 4) rivet(x, 26, "#ffffff", "#5e6480");
    for (let x = 21; x < 38; x += 4) dot(x, 42, "#5e6480");
  });
  function draw(f, ph) {
    const ext = 3 - 3 * Math.cos(ph), e = Math.round(ext * 2) / 2, docked = ext >= 5;
    stamp(plane);
    // 脚と車輪
    const lx = 28 + e;
    part(() => {
      cyl(lx - 4, 40, 4, 15, legM);
      cyl(lx + 3, 40, 4, 15, legM);
      seg(lx - 3, 43, lx + 4, 52, 0.7, 0.7, panel);
      seg(lx + 4, 43, lx - 3, 52, 0.7, 0.7, panel);
      box(lx - 6, 52.5, 15, 3.6, yellow, { r: 1 });
    });
    for (let x = lx - 5; x < lx + 8; x += 3) line(x, 55, x + 1.4, 53, "#3c2c44", 2);
    for (const wx of [lx - 5, lx + 7]) {
      part(() => ell(wx, 58, 4.5, 4.5, rubber));
      ell(wx, 58, 2.4, 2.4, legM);
      for (let k = 0; k < 3; k++) {
        const a = e * 1.3 + k * TAU / 3;
        dot(wx + Math.cos(a) * 1.4, 58 + Math.sin(a) * 1.4, "#3c2c44", 1);
      }
      dot(wx, 58, "#ffffff", 0.8);
    }
    stamp(tun1);
    box(4, 39, 15 + e, 2.2, blue, { r: 0.1, bev: 0.4 });
    stamp(tun2, e, 0);
    // 蛇腹
    part(() => {
      const x0 = 39 + e - 0.5, w = 51 - x0 - 0.5;
      paint(x0, 22, x0 + w, 46.5, (X, Y, x, y) => {
        if (X < x0 || X > x0 + w) return 0;
        const s = (X - x0) / w * 4, fr = s - Math.floor(s), bulge = Math.sin(fr * Math.PI);
        if (Y < 23.6 - bulge * 1.8 || Y > 44.2 + bulge * 1.8) return 0;
        return sh(rubber, 0.3 + bulge * 0.45 - (Y - 24) / 60 + (fr < 0.14 ? -0.25 : 0), x, y);
      });
    });
    box(49.6, 23, 2, 23, yellow, { r: 0.4, bev: 0.5 });
    // 灯
    part(() => {
      box(28 + e, 19, 3, 5, panel);
      ell(29 + e, 17, 3, 3, mat(docked ? "1f6b3c 329a48 6cc450 b4ea6c ffffff" : "4a2418 7a4a12 b87a18 eeb02c fff3a0"));
    });
    dot(28 + e, 16, "#ffffff", 1.2);
    if (docked && f % 8 < 5) spark(29 + e, 16, 4, "#b4ea6c");
    for (let i = 0; i < 4; i++) {
      const on = (i + Math.floor(f / 4)) % 4 === 0;
      ell(7 + i * 6, 23.4, 1.2, 1, on ? "#ffd84a" : "#b87a18");
      if (on) dot(7 + i * 6 - 0.3, 23, "#ffffff", 0.7);
    }
    // 地面の誘導線
    for (let x = 6; x < 50; x += 7) line(x, 63.6, x + 3.5, 63.6, "#eeb02c", 2);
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
return boarding_bridge_hi;
},
function(){
const gremlin_hi = (() => {
  // 機械を壊すグレムリン　12fps・48コマ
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

  const skin = mat("0f2f24 153f2e 1f6b3c 329a48 6cc450 b4ea6c", "stone");
  const belly = mat("2a1410 4a2418 7a4224 a86a36 d09a58", "cloth");
  const pink = mat("6e1e44 9c2e5c d85484 f48aac", "skin");
  const eyeM = mat("b87a18 eeb02c ffd84a fff3a0 ffffff", "soft");
  const tooth = mat("8a6a4a d8b072 f2dcaa fff6dc ffffff", "soft");
  const gear = mat("5a300c 7a4a12 b87a18 eeb02c ffd84a fff3a0", "metal");
  const steel = mat("2a2a40 5e6480 8c94ac bcc4d6 e8eef8 ffffff", "metalv");
  const handle = mat("4a0814 a3162a d02432 ec3d3c ff9a80", "soft");
  const legs = bake(() => {
    part(() => {
      seg(27, 53, 21, 59, 4, 3, skin);
      seg(41, 53, 47, 59, 4, 3, skin);
    });
    part(() => {
      ell(20, 60, 5, 2.5, skin);
      ell(48, 60, 5, 2.5, skin);
    });
    for (const x of [16.5, 19.5, 22.5, 45.5, 48.5, 51.5]) {
      ell(x, 61.6, 1, 0.9, tooth);
    }
  });
  const torso = bake(() => {
    part(() => ell(34, 47, 12, 11, skin));
    part(() => poly([[27, 43], [41, 43], [39, 55], [29, 55]], belly, { bev: 1 }));
    part(() => box(30, 47, 8, 5.4, belly, { r: 1, bias: 0.16 }), "#4a2418");
    line(30, 48.6, 37.4, 48.6, "#4a2418");
    dot(33.6, 49.6, "#ffd84a", 1.4);
    for (let y = 44; y < 55; y += 2) { dot(28.4 + (y - 43) * 0.14, y, "#f2dcaa"); dot(39.6 - (y - 43) * 0.14, y, "#f2dcaa"); }
  });
  const head = bake(() => {
    part(() => ell(34, 27, 16, 14, skin));
    part(() => poly([[30, 14.5], [34, 6], [35, 12.4], [40.6, 8], [39, 15.5]], skin, { bias: -0.1 }), "#0f2f24");
    for (const q of [[21, 29], [47, 28], [45, 19], [25, 18]]) {
      ell(q[0], q[1], 1.1, 0.9, "#1f6b3c");
      dot(q[0] - 0.3, q[1] - 0.3, "#b4ea6c", 0.7);
    }
    ell(34, 28.6, 2.4, 1.8, skin, { bias: 0.1 });
    dot(33, 29.2, "#0f2f24", 1);
    dot(35, 29.2, "#0f2f24", 1);
    // ぎざぎざ歯の口
    part(() => poly([[22, 31], [46, 31], [41, 38], [34, 40.4], [27, 38]], "#4a0814"), "#0f2f24");
    ell(34, 37.6, 5.4, 2, pink);
    for (let i = 0; i < 6; i++) {
      const x = 22.8 + i * 3.8;
      poly([[x, 31], [x + 3.8, 31], [x + 1.9, 35.2]], tooth, { bev: 0.6 });
    }
    for (let i = 0; i < 3; i++) {
      const x = 28 + i * 4;
      poly([[x, 39.8], [x + 4, 39.8], [x + 2, 35.8]], tooth, { bev: 0.6, bias: -0.08 });
    }
    curve([[21, 30], [22.4, 31.4], [23.6, 31]], "#0f2f24", 2);
    curve([[47, 30], [45.6, 31.4], [44.4, 31]], "#0f2f24", 2);
  });
  function draw(f, ph) {
    const bob = Math.round(Math.sin(ph * 2)), pull = 3 + 3 * Math.sin(ph), flap = Math.sin(ph * 2) * 2;
    // 耳
    part(() => {
      poly([[22, 20 + bob], [4, 9 + flap], [9, 24 + flap], [21, 32 + bob]], skin, { bias: 0.06 });
      poly([[46, 20 + bob], [64, 9 + flap], [59, 24 + flap], [47, 32 + bob]], skin, { bias: -0.06 });
    }, "#0f2f24");
    poly([[20, 23 + bob], [8, 13 + flap], [11.6, 22 + flap], [20, 28.6 + bob]], pink, { bias: 0.08 });
    poly([[48, 23 + bob], [60, 13 + flap], [56.4, 22 + flap], [48, 28.6 + bob]], pink, { bias: -0.08 });
    line(19, 25 + bob, 11, 17 + flap, "#6e1e44");
    line(49, 25 + bob, 57, 17 + flap, "#6e1e44");
    part(() => ring(8, 24 + flap, 2.2, 2.6, 0.9, gear), "#5a300c");
    stamp(legs);
    stamp(torso, 0, bob);
    stamp(head, 0, bob);
    // 目と眉
    const blink = f % 24 > 21;
    for (const ex of [27, 41]) {
      if (blink) line(ex - 4, 24 + bob, ex + 4, 24 + bob, "#0f2f24", 2);
      else {
        part(() => ell(ex, 23 + bob, 5, 4.5, eyeM), "#0f2f24");
        const d = ex < 34 ? 1 : -1;
        ell(ex + d, 23.8 + bob, 2.3, 2.8, "#8a3a12");
        ell(ex + d, 23.8 + bob, 1.1, 2.4, "#14101c");
        dot(ex + d - 1.4, 22 + bob, "#ffffff", 1.6);
        dot(ex + d + 0.9, 25.6 + bob, "#fff3a0", 0.8);
      }
    }
    part(() => {
      seg(21, 16 + bob, 31.4, 20 + bob, 0.9, 1.4, skin, { bias: -0.25 });
      seg(47, 16 + bob, 36.6, 20 + bob, 0.9, 1.4, skin, { bias: -0.25 });
    }, "#0f2f24");
    // ねじ回し
    part(() => seg(13, 43 + bob, 9, 30 + bob, 0.9, 0.9, steel));
    part(() => seg(9.3, 31 + bob, 8.6, 28.6 + bob, 1.3, 0.5, steel));
    part(() => seg(15, 49 + bob, 13, 43 + bob, 2.8, 2.8, handle));
    line(12.6, 45 + bob, 13.8, 48 + bob, "#ffc2ae");
    part(() => {
      seg(25, 43 + bob, 17, 47 + bob, 3, 2.5, skin);
      ell(15, 47 + bob, 3.6, 3.6, skin);
    });
    for (let k = 0; k < 3; k++) line(12.6, 45.4 + k * 1.7 + bob, 15.6, 45.8 + k * 1.7 + bob, "#153f2e");
    // 引き抜く歯車
    const gx = 53 + pull, gy = 46 - pull;
    part(() => {
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU + ph;
        seg(gx + Math.cos(a) * 4, gy + Math.sin(a) * 4, gx + Math.cos(a) * 7.4, gy + Math.sin(a) * 7.4, 1.6, 1.1, gear);
      }
      ell(gx, gy, 5.6, 5.6, gear);
    }, "#4a2418");
    ring(gx, gy, 4, 4, 0.7, "#7a4a12");
    ell(gx, gy, 2, 2, "#251728");
    for (let k = 0; k < 4; k++) {
      const a = ph + k * TAU / 4 + 0.4;
      dot(gx + Math.cos(a) * 3, gy + Math.sin(a) * 3, "#5a300c", 1);
    }
    part(() => {
      seg(43, 44 + bob, gx - 5, gy + 3, 3, 2.5, skin);
      ell(gx - 5, gy + 2, 3.1, 3.1, skin);
    });
    // 火花
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 2) % 12) / 12, a = -2.8 + k * 0.5, r = 4 + t * 11;
      const x = 53 + Math.cos(a) * r, y = 52 + Math.sin(a) * r * 0.7 + t * t * 8;
      const c = t < 0.3 ? "#fff3a0" : t < 0.65 ? "#ffd84a" : "#f0862a";
      glint(x, y, c, t < 0.5 ? 1.2 : 0.6);
      glint(x - Math.cos(a) * 0.8, y - Math.sin(a) * 0.8, "#f0862a");
      glint(x - Math.cos(a) * 1.4, y - Math.sin(a) * 1.4, "#c85a18");
    }
    if (f % 12 < 6) spark(53, 54, 3, "#ffd84a");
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
return gremlin_hi;
},
function(){
const cartographer_hi = (() => {
  // 地図を描く製図師　12fps・48コマ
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

  const coat = mat("10183e 1c2660 2b4a9c 3b7ad6 67b0f2", "cloth");
  const skin = mat("7a4224 b06a4a e0986c f8c49a ffe0bc", "skin");
  const hair = mat("2a1410 4a2418 7a4224 a86a36 d09a58", "woodv");
  const hat = mat("4a0814 6e0f1e a3162a d02432 ec3d3c", "cloth");
  const gold = mat("7a4a12 b87a18 eeb02c ffd84a fff3a0", "soft");
  const paper = mat("a86a36 d8b072 f2dcaa fff6dc ffffff", "stone");
  const desk = mat("2a1410 4a2418 7a4224 a86a36 d09a58", "wood");
  const quill = mat("5e6480 8c94ac bcc4d6 e8eef8 ffffff", "soft");
  const figure = bake(() => {
    part(() => poly([[22, 27], [44, 27], [50, 50], [16, 50]], coat, { bev: 2 }));
    curve([[22, 34], [20, 49]], "#1c2660", 2);
    curve([[44, 34], [46, 49]], "#10183e", 2);
    line(33, 37, 33, 45, "#10183e", 2);
    poly([[28, 27], [38, 27], [33, 36]], paper, { bias: 0.2 });
    poly([[31.4, 28], [34.6, 28], [34, 33], [32, 33]], hat);
    curve([[28, 27], [33, 37], [38, 27]], "#eeb02c", 2);
    for (let i = 0; i < 3; i++) { ell(35.4, 38.6 + i * 3.6, 1, 1, gold); }
    // 頭
    part(() => ell(33, 18, 11, 11, skin));
    part(() => {
      ell(33, 11, 12, 6.5, hair);
      ell(22, 17, 3.5, 7, hair);
      ell(44, 17, 3.5, 7, hair);
    });
    for (const q of [[22, 22], [24, 12], [42, 12], [44, 22]]) curve([[q[0] - 1.4, q[1] - 1], [q[0], q[1] + 1], [q[0] + 1.4, q[1]]], "#d09a58");
    part(() => {
      ell(33, 7, 11, 4, hat);
      box(22, 8, 23, 2.4, gold, { r: 0.6, bev: 0.5 });
    });
    dot(33, 3.6, "#ffd84a", 2);
    part(() => seg(42, 6, 50.5, 3.4, 1.6, 0.4, quill), "#5e6480");
    line(42, 6, 50, 3.6, "#8c94ac");
    ell(25.4, 23, 1.8, 1, "#f48aac");
    ell(40.6, 23, 1.8, 1, "#f48aac");
    line(32.6, 22.4, 33.6, 23.4, "#b06a4a", 2);
    line(31, 26, 34.4, 26, "#a3162a", 2);
    line(25, 14.6, 30, 14, "#4a2418", 2);
    line(36, 14, 41, 14.6, "#4a2418", 2);
  });
  const table = bake(() => {
    part(() => box(5, 56, 58, 5.4, desk, { r: 1 }));
    part(() => poly([[10, 43], [58, 43], [63, 57], [5, 57]], paper, { bev: 1, bias: 0.16 }), "#7a4224");
    // 緯線と羅針図
    for (let x = 17; x < 56; x += 9) line(x, 44, x + (x - 34) * 0.13, 56, "#d8b072");
    line(9, 49, 60, 49, "#d8b072");
    ring(49, 48, 3.6, 2.4, 0.5, "#a86a36");
    poly([[49, 44], [50, 48], [49, 52], [48, 48]], "#d02432");
    poly([[44.4, 48], [49, 47.2], [53.6, 48], [49, 48.8]], "#7a4224");
    for (let x = 12; x < 23; x += 3) line(x, 54, x + 1.6, 54.2, "#3b7ad6", 2);
    part(() => hcyl(4.6, 55.6, 58.6, 2.4, paper, { bias: 0.08 }), "#7a4224");
    // インク壺
    part(() => {
      box(8, 37.6, 6, 6.4, mat("10183e 1c2660 2b4a9c 67b0f2"), { r: 2 });
      box(9.4, 36, 3.2, 2, gold, { r: 0.4 });
    });
    dot(9.4, 39.4, "#b4e2ff", 1);
  });
  const coast = [[14, 51], [17, 48], [20, 50], [23, 47], [27, 49], [29, 53], [33, 52], [36, 55], [40, 51], [43, 53]];
  function draw(f, ph) {
    const bob = f % 24 < 12 ? 0 : 1;
    stamp(figure, 0, bob);
    // 丸眼鏡の目
    for (const ex of [28, 38]) {
      ell(ex, 19 + bob, 4, 4, "#d8f0ff");
      if (f % 48 < 45) {
        ell(ex + 0.4, 19.6 + bob, 1.4, 1.7, "#251728");
        dot(ex, 18.8 + bob, "#ffffff", 1);
      } else line(ex - 1.6, 20 + bob, ex + 1.8, 20 + bob, "#251728", 2);
      ring(ex, 19 + bob, 4.5, 4.5, 1, "#3c2c44");
      line(ex - 2.6, 18 + bob, ex - 1, 16.4 + bob, "#ffffff", 2);
    }
    line(32, 18.6 + bob, 34, 18.6 + bob, "#3c2c44", 2);
    stamp(table);
    const prog = Math.min(1, f / 40) * (coast.length - 1);
    for (let i = 0; i < coast.length - 1; i++) {
      const u = Math.min(1, prog - i), a = coast[i], b = coast[i + 1];
      line(a[0], a[1], b[0], b[1], "#d8b072");
      if (u > 0) line(a[0], a[1], a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, "#2b4a9c", 2);
    }
    const i = Math.floor(prog), u = prog - i;
    const a = coast[i], b = coast[Math.min(coast.length - 1, i + 1)];
    let x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
    if (f > 40) {
      const k = (f - 40) / 8;
      x = 43 - 29 * k;
      y = 53 - 2 * k - Math.sin(k * Math.PI) * 6;
    }
    // 羽根ペンの腕
    part(() => {
      seg(23, 32 + bob, 12, 40, 4, 3, coat);
      seg(12, 40, x - 2, y - 7, 3, 2.5, coat);
    });
    part(() => ell(x - 1.6, y - 6, 2.2, 2.2, gold), "#4a2418");
    part(() => ell(x - 1, y - 5.4, 2.7, 2.7, skin));
    line(x, y, x - 2, y - 5, "#3c2c44", 2);
    part(() => {
      seg(x - 3, y - 8, x - 5.4, y - 12, 0.6, 2, quill);
      seg(x - 5.4, y - 12, x - 7, y - 15, 2, 0.4, quill);
    }, "#5e6480");
    line(x - 2.4, y - 7, x - 6.6, y - 14, "#8c94ac");
    // 分割器
    const spread = 3 + 2 * Math.sin(ph * 2);
    part(() => {
      seg(52, 41, 52 - spread, 52, 0.9, 0.3, gold);
      seg(52, 41, 52 + spread, 52, 0.9, 0.3, gold);
    });
    part(() => ell(52, 40, 2, 2, gold));
    part(() => seg(43, 32 + bob, 56, 37, 4, 3, coat));
    part(() => ell(55.4, 37.4, 1.6, 2.4, gold), "#4a2418");
    part(() => ell(54, 39, 3, 2.8, skin));
    if (f % 16 < 6) spark(52, 39, 2, "#fff3a0");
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
return cartographer_hi;
},
function(){
const puffed_cheeks_hi = (() => {
  // ぷくっと膨れた頬　12fps・48コマ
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

  const skin = mat("8a4a34 b06a4a e0986c f8c49a ffe0bc fff0dc", "skin");
  const blush = mat("e0986c f08a80 f48aac ffb0b4 ffd0c8", "skin");
  const hair = mat("2a1410 4a2418 7a4224 a86a36 d09a58 f2dcaa", "none");
  const shirt = mat("1c2660 2b4a9c 3b7ad6 67b0f2 b4e2ff", "cloth");
  const breath = mat("bcc4d6 e8eef8 ffffff ffffff", "soft");
  const bodyL = bake(() => {
    part(() => {
      box(25, 50, 14, 7, skin, { r: 1, bias: -0.14 });
      poly([[14, 62.4], [20, 54], [44, 54], [50, 62.4]], shirt, { bev: 1.6 });
    });
    poly([[25, 54], [39, 54], [32, 59.4]], "#ffffff");
    curve([[24.6, 54], [32, 60], [39.4, 54]], "#1c2660", 2);
    for (let x = 18; x < 48; x += 5) line(x, 59, x, 61.6, "#2b4a9c");
    dot(32, 61, "#ffd84a", 1.8);
  });
  const hairL = bake(() => {
    part(() => {
      paint(6, 3, 60, 35, (X, Y, x, y) => {
        const dx = (X - 32) / 24, dy = (Y - 27) / 22;
        if (dx * dx + dy * dy > 1) return 0;
        const fringe = 20 + Math.abs(((X + 2) % 9) - 4.5) * 1.2 + Math.abs(X - 32) * 0.12;
        if (Y > fringe && Math.abs(X - 32) < 19) return 0;
        const ang = Math.atan2(Y - 2, X - 32);
        const strand = (hash(Math.floor(ang * 34), 9) - 0.5) * 0.3;
        const halo = Math.abs(dy + 0.55 - dx * dx * 0.3 + Math.sin(ang * 30) * 0.025) < 0.085 ? 0.3 : 0;
        return sh(hair, 0.48 - dx * 0.26 - dy * 0.22 + strand + halo - (Y > fringe - 1.4 ? 0.2 : 0), x, y);
      });
    }, "#2a1410");
    curve([[30, 6], [31, 2.6], [35, 3], [34, 5.4]], "#7a4224", 2);
  });
  // 頬の大きさごとに顔を一度だけ描いて使い回す
  const faces = {};
  function face(cr) {
    const puff = (cr - 5) / 5;
    part(() => {
      ell(32, 30, 22, 23, skin, { flat: 0.55, bias: 0.1 });
      ell(18, 40, cr + 1, cr, skin, { flat: 0.75, bias: 0.08 });
      ell(46, 40, cr + 1, cr, skin, { flat: 0.75 });
    }, "#6a2a20");
    // 頬の赤み
    for (const cx of [17, 47]) {
      ell(cx, 40, cr * 0.74, cr * 0.56, blush, { flat: 0.5, bias: 0.06 });
      for (let k = -1; k <= 1; k++) line(cx + k * 2.2 - 0.6, 41.2, cx + k * 2.2 + 0.6, 39.2, "#d85484");
      ell(cx - cr * 0.34, 40 - cr * 0.4, 0.4 + puff * 1.2, 0.2 + puff * 0.7, "#fff0dc", { rot: -0.5 });
    }
    curve([[17 + cr * 0.75, 40 - cr * 0.6], [18 + cr * 0.95, 40], [17 + cr * 0.75, 40 + cr * 0.6]], "#b06a4a");
    curve([[47 - cr * 0.75, 40 - cr * 0.6], [46 - cr * 0.95, 40], [47 - cr * 0.75, 40 + cr * 0.6]], "#b06a4a");
  }
  function draw(f, ph) {
    let puff = 1 + 0.05 * Math.sin(ph * 4), fingerX = 66, leak = 0;
    if (f >= 10 && f < 18) fingerX = 66 - (f - 9) * 1.2;
    else if (f >= 18 && f < 30) fingerX = 56;
    else if (f >= 30 && f < 36) fingerX = 56 + (f - 29) * 1.7;
    if (f >= 18 && f < 32) { puff = 1 - (f - 17) * 0.07; leak = 1; }
    else if (f >= 32) puff = (f - 31) / 16;
    puff = Math.max(0.05, Math.min(1.06, puff));
    const cr = Math.round((5 + 5 * puff) * 4) / 4;
    stamp(bodyL);
    const key = Math.round(cr * 4);
    stamp(faces[key] || (faces[key] = bake(() => face(key / 4))));
    stamp(hairL);
    // すねた目と眉
    for (const ex of [23, 40]) {
      ell(ex + 0.4, 32.4, 3, 2.4, "#ffffff");
      ell(ex + 1.2, 33, 2, 2.2, "#4a2418");
      ell(ex + 1.4, 33.2, 1.1, 1.4, "#14101c");
      dot(ex + 0.4, 32.2, "#ffffff", 1.4);
      poly([[ex - 3.6, 29.6], [ex + 4, 29.6], [ex + 4, 31.6], [ex - 3.6, 31.6]], skin, { bev: 0, bias: -0.06 });
      line(ex - 3.6, 31.6, ex + 3.8, 31.6, "#251728", 2);
      line(ex - 2, 35.8, ex + 2.6, 35.8, "#b06a4a");
    }
    seg(19, 24.4, 27, 27.6, 0.7, 1.1, hair, { bias: -0.3 });
    seg(44, 24.4, 36, 27.6, 0.7, 1.1, hair, { bias: -0.3 });
    curve([[31.4, 34.6], [33, 36.4], [31.6, 37]], "#b06a4a", 2);
    // 口
    if (leak) {
      ell(32, 44, 3, 3.3, "#b06a4a");
      ell(32, 44, 2.2, 2.6, "#4a0814");
      ell(32, 45.4, 1.4, 1, "#ec3d3c");
    } else {
      curve([[28.6, 45.4], [30.4, 43.6], [32, 43], [33.6, 43.6], [35.4, 45.4]], "#6e0f1e", 2);
      line(30.4, 45.4, 33.6, 45.4, "#f08a80", 2);
      line(27.6, 44.6, 28.4, 46.2, "#b06a4a");
      line(36.4, 44.6, 35.6, 46.2, "#b06a4a");
    }
    // 漏れる息
    if (leak) {
      const t = f - 18;
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 3) % 9) / 9, x = 30 - u * 21, y = 48 + u * 8 + (k - 1) * 2;
        part(() => {
          ell(x, y, 1.5 + u * 2.8, 1.2 + u * 2, breath);
          ell(x + 1 + u, y - 0.6, 0.8 + u * 1.6, 0.8 + u * 1.3, breath, { bias: 0.15 });
        }, "#8c94ac");
      }
      line(27, 47, 22, 49.6, "#b4e2ff");
      line(28, 49.4, 24, 52, "#b4e2ff");
    }
    // つつく指
    if (fingerX < 63) {
      part(() => {
        seg(fingerX, 40, 62, 43, 2.6, 3.2, skin);
        ell(62, 47, 3, 5, skin, { bias: -0.08 });
      }, "#6a2a20");
      ell(fingerX + 0.6, 39.2, 1.4, 1, "#ffc2d4", { rot: 0.2 });
      line(fingerX + 4, 38.6, fingerX + 4.4, 42.6, "#b06a4a");
      line(60, 45.6, 63, 45, "#b06a4a");
      line(60, 48.6, 63, 48, "#b06a4a");
      if (f >= 18 && f < 24) spark(fingerX - 2, 33, 2.2, "#ffd84a");
    }
    // ぷんすか印
    if (f < 14 || f > 40) {
      const s = f % 8 < 4 ? 0 : 1;
      for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = 55 + d[0] * (2 + s), y = 11 + d[1] * (2 + s);
        line(x, y, x + d[0] * 2.4, y, "#ec3d3c", 3);
        line(x, y, x, y + d[1] * 2.4, "#ec3d3c", 3);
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
return puffed_cheeks_hi;
}
]);
