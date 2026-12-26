window.pixelBatch("5911-hi",[
function(){
const candle_snuffer_hi = (() => {
  // ろうそくの火消し鐘　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const brass = M(C.gold, 6), wax = M("8a6c5a c4a88c e6d2b4 f8ecd4 fffaec ffffff"), handle = M(C.wood, 1, 0.02), flameR = M(C.orange, 0, 0.08), flameY = M(C.gold, 0, 0.16);
  const holder = mk(() => {
    part(() => {
      ring(43, 55, 7, 6, 2.3, brass, -0.06);
      ell(25, 56, 18, 6, brass, -0.1);
      ring(25, 55.6, 16.6, 5, 0.8, brass, 0.16);
      ell(25, 54.5, 13, 3.6, brass, 0.02);
      ring(25, 54.5, 9, 2.4, 0.6, brass, -0.2);
      box(18.5, 49.5, 30.5, 54, brass, 0, 1);
      line(20, 50, 20, 53.5, col(gold, 0.95)); line(28.5, 50, 28.5, 53.5, col(gold, 0.25));
    });
    part(() => {
      shape(18.5, 33, 30.5, 50.5, (x, y, X, Y) => {
        const u = (x - 24.5) / 6;
        if (Math.abs(u) > 1) return 0;
        return paint(wax, 0.72 - 0.26 * u * u - 0.2 * u + Math.max(0, 40 - y) * 0.012 + (vn(X * 0.2, Y * 0.06) - 0.5) * 0.1, X, Y);
      });
      ell(24.5, 33, 6, 2.4, wax, 0.14);
      ell(24.5, 33, 4, 1.4, wax, -0.14);
      seg(21, 33, 21, 40, 1.4, 1.7, wax, 0.1);
      seg(28, 34, 28, 37, 1.2, 1.5, wax);
    });
  });
  function scene(f) {
    const down = ease(f, 8, 18) - ease(f, 24, 32);
    const out_ = f >= 18 && f < 42;
    stamp(holder);
    line(25, 32.6, 25, 29.8, col(wood, 0.1), 2);
    dot(25, 29.4, out_ ? (f < 30 ? col(orange, 0.55) : col(dark, 0.4)) : col(gold, 0.6), 3, 3);
    if (!out_) {
      const grow_ = f >= 42 ? (f - 41) / 6 : 1;
      const w = Math.sin(f * Math.PI / 4) * 1.2;
      part(() => {
        const h = 11 * grow_, tipY = 27 - h - 3;
        shape(20, tipY, 30, 31, (x, y, X, Y) => {
          const t = clamp((26 - y) / (26 - tipY));
          const cxf = 25 + w * t * t;
          const half = y > 26 ? 4 * grow_ * Math.sqrt(Math.max(0, 1 - Math.pow((y - 26) / (4.5 * grow_), 2))) : 4 * grow_ * (1 - t * t * 0.55 - t * 0.45);
          if (y < tipY || half <= 0.2 || Math.abs(x - cxf) > half) return 0;
          const u = Math.abs(x - cxf) / half;
          const core = Math.hypot((x - 25 - w * 0.2) / (2.2 * grow_), (y - 27.5) / (5 * grow_));
          if (core < 0.45) return paint(flameY, 0.92, X, Y);
          if (core < 1) return paint(flameY, 0.8 - core * 0.3, X, Y);
          return paint(flameR, 0.78 - u * 0.35 - t * 0.2, X, Y);
        });
        ell(25, 30, 1.3 * grow_, 1.1 * grow_, blue, 0.05);
      });
      if (grow_ === 1) {
        const k = f % 12;
        if (k < 6) { dot(15, 24, col(gold, 0.6)); dot(35, 22, col(gold, 0.6)); dot(25, 9, col(gold, 0.65)); }
        else { dot(16, 19, col(orange, 0.65)); dot(34, 27, col(orange, 0.65)); }
      }
    }
    if (f >= 25 && f < 43) {
      const k = f - 25, len = Math.min(24, 4 + k * 2.2);
      for (let n = 0; n < len; n += 0.5) {
        const y = 27 - n - k * 0.3, x = 25 - Math.sin(n / 3.4 - k / 4) * (n / 4.5) - n * 0.15;
        if (k > 12 && Math.floor(n) % 4 < (k - 12) / 2) continue;
        const r = n > 6 ? 0.9 : 0.55;
        ell(x, y, r, r, col(gray, n < 8 ? 0.42 : n < 16 ? 0.56 : 0.72));
        if (n > 7) dot(x - 0.3, y - 0.3, col(gray, 0.86), 1, 1);
      }
    }
    const bx = 47 - down * 22, by = 16 + down * 12;
    part(() => {
      seg(bx + 2, by - 6, bx + 17, by - 13, 1.4, 1.4, brass, -0.04);
      line(bx + 3, by - 7.6, bx + 16, by - 13.6, col(gold, 0.92));
      seg(bx + 12, by - 10.7, bx + 18, by - 13.5, 2.1, 2.4, handle);
      ell(bx + 18.6, by - 13.8, 2.6, 2.6, handle);
      dot(bx + 18, by - 15, col(wood, 0.9));
    });
    part(() => {
      poly([[bx - 2, by - 8], [bx + 2, by - 8], [bx + 5, by - 4], [bx + 6, by + 2], [bx + 8, by + 5], [bx - 8, by + 5], [bx - 6, by + 2], [bx - 5, by - 4]], brass, 0.02, 3);
      line(bx - 3.4, by - 5, bx - 4.2, by + 2, col(gold, 0.95), 2); line(bx + 3.5, by - 4, bx + 4.5, by + 2, col(gold, 0.3));
      box(bx - 8, by + 3.5, bx + 8.5, by + 5.8, brass, 0.06, 0.7);
      line(bx - 6, by + 2.4, bx + 6, by + 2.4, col(gold, 0.25));
      ell(bx, by - 8.5, 2.4, 2, brass, 0.08); dot(bx - 0.8, by - 9.2, W);
    });
    if (f >= 18 && f < 22) { const d = f - 17; dot(14 - d, 32, col(gold, 0.6), 3, 3); dot(37 + d, 31, col(gold, 0.6), 3, 3); dot(13, 27 - d, col(orange, 0.6), 3, 3); }
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return candle_snuffer_hi;
},
function(){
const tractor_beam_hi = (() => {
  // 吸い上げる光線　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const half = y => 8 + (y - 15) * 0.47;
  const beamIn = col(lime, 0.9), beamMid = col(lime, 0.72), beamEdge = col(lime, 0.5), beamDeep = col(lime, 0.28);
  const card = M("3a1c10 6a3a1c 9c5c2a c6843c e4aa58 f8d488", 9, 0.02), hull = M(C.gray, 6, 0.03), dome_ = M(C.teal);
  const ufo = mk(() => {
    part(() => { ell(34, 9, 9, 6, dome_); ell(31, 6.6, 2.4, 1.5, W); ring(34, 9, 7.4, 4.8, 0.6, dome_, 0.2); });
    part(() => {
      ell(34, 13, 20, 5, hull);
      ring(34, 12.6, 15, 3, 0.7, hull, -0.2);
      line(18, 14.6, 50, 14.6, col(gray, 0.25));
      for (let x = 22; x < 48; x += 6.5) line(x, 14.6, x + (x - 34) * 0.12, 17, col(gray, 0.25));
    });
    part(() => { ell(34, 16, 9, 2.4, lime, 0.12); ell(34, 16, 5, 1.3, col(lime, 0.95)); });
  });
  const beamBack = mk(() => {
    shape(10, 15, 58, 63.5, (x, y, X, Y) => {
      const g = Math.hypot((x - 34) / 24, (y - 59) / 4.5);
      const h = half(y), u = Math.abs(x - 34) / h;
      if (y > 15 && y < 60 && u <= 1) {
        if (u > 0.93) return beamMid;
        if (g < 0.75) return paint(lime, 0.84, X, Y);
        if (u > 0.82) return (X + Y) & 1 ? beamEdge : 0;
        if (u < 0.35) return (X + Y) & 1 ? (vn(X * 0.3, Y * 0.04) > 0.55 ? W : beamIn) : 0;
        return (X & 1) === 0 && (Y & 1) === 0 ? beamMid : 0;
      }
      return g >= 1 ? 0 : g > 0.82 ? beamEdge : g > 0.55 ? beamMid : ((X + Y) & 1 ? beamIn : beamMid);
    });
  });
  function scene(f) {
    stamp(beamBack);
    const rings = front => {
      for (let n = 0; n < 3; n++) {
        const y = 57 - ((f + n * 16) % 48) * 0.82;
        const rx = half(y) - 1;
        shape(34 - rx, y - 4, 34 + rx, y + 4, (x, yy) => {
          if ((yy >= y) !== front) return 0;
          const d = Math.hypot((x - 34) / rx, (yy - y) / 4);
          if (d >= 1 || d < 1 - 1.7 / rx - 0.06) return 0;
          return front ? (d > 0.94 ? beamEdge : beamIn) : beamDeep;
        });
      }
    };
    rings(false);
    const t = ((f + 20) % 48) / 48;
    const cy = 52 - t * 29, size = t > 0.85 ? 7 * (1 - (t - 0.85) * 3) : t < 0.1 ? 4 + t * 30 : 7;
    const cx = 34 + Math.sin(t * TAU * 2) * 2;
    part(() => {
      const a = t * TAU * 2, tilt = Math.sin(a) * 0.3, c = Math.cos(tilt), s = Math.sin(tilt);
      const p = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
      const k = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
      const l = Math.cos(k) * size, r = Math.sin(k) * size;
      const x0 = -(l + r), mid = x0 + 2 * l, x1 = l + r;
      poly([p(x0, -size * 0.8), p(mid, -size * 0.55), p(mid, size), p(x0, size * 0.75)], card, 0.04, 1);
      poly([p(mid, -size * 0.55), p(x1, -size * 0.8), p(x1, size * 0.75), p(mid, size)], card, -0.16, 1);
      poly([p(x0, -size * 0.8), p(0, -size * 1.15), p(x1, -size * 0.8), p(mid, -size * 0.55)], card, 0.2, 1);
      line(...p(x0, 0), ...p(mid, size * 0.2), col(gold, 0.55), 2); line(...p(mid, size * 0.2), ...p(x1, 0), col(gold, 0.3), 2);
      line(...p(mid, -size * 0.5), ...p(mid, size), col(wood, 0.15));
      line(...p(x0 / 2 + mid / 2, -size * 0.98), ...p(mid / 2 + x1 / 2, -size * 0.68), col(wood, 0.92), 2);
    });
    rings(true);
    stamp(ufo);
    for (let k = 0; k < 5; k++) {
      const on = (Math.floor(f / 4) + k) % 3 === 0, x = 20 + k * 7;
      ell(x, 13, 1.4, 1.4, on ? col(lime, 0.85) : col(lime, 0.35)); if (on) dot(x - 0.4, 12.6, W);
    }
    for (let n = 0; n < 7; n++) {
      const y = 56 - ((f + n * 7) % 48) * 0.8;
      const x = 34 + Math.sin(n * 2.4) * (half(y) - 4);
      dot(x, y, W, 2, 2); dot(x, y + 1.1, beamIn, 2, 2); dot(x, y + 2.2, beamMid, 1, 2);
    }
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tractor_beam_hi;
},
function(){
const fulgurite_hi = (() => {
  // 稲妻の化石フルグライト　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const crust = M("2c201c 4a362c 6e5440 98765a bc9c78 dcc4a0 f2e6c8", 5), hot = M("2a52a0 3d86d6 72bdf2 c4ecff ffffff"),
    sandM = M("5a3a20 8a6034 b8894a dcb468 f4d890 fff0c0", 5, 0.06), pebble = M(C.wood, 5, 0.02);
  const branches = [
    [[33, 56, 0], [30, 47, 0.14], [35, 39, 0.28], [31, 29, 0.45], [35, 20, 0.62], [32, 12, 0.8], [36, 6, 0.95]],
    [[35, 39, 0.28], [44, 34, 0.45], [47, 25, 0.62], [56, 20, 0.8], [58, 12, 0.95]],
    [[31, 29, 0.45], [22, 26, 0.62], [17, 17, 0.8], [9, 14, 0.95]],
    [[30, 47, 0.14], [19, 41, 0.35], [11, 34, 0.55]],
    [[47, 25, 0.62], [57, 30, 0.8]],
    [[22, 26, 0.62], [23, 15, 0.85]]
  ];
  // 管の各画素と稲光の届く順番を作り置き
  const dist = new Float32Array(SIZE * SIZE);
  const tube = mk(() => {
    branches.forEach((pts, b) => {
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], c = pts[k + 1];
        const r0 = b === 0 ? 5.2 - k * 0.45 : 3.4 - k * 0.3, r1 = r0 - 0.5;
        const dx = c[0] - a[0], dy = c[1] - a[1], L2 = dx * dx + dy * dy;
        shape(Math.min(a[0], c[0]) - r0, Math.min(a[1], c[1]) - r0, Math.max(a[0], c[0]) + r0, Math.max(a[1], c[1]) + r0, (x, y, X, Y) => {
          const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2);
          const r = (r0 + (r1 - r0) * t) * (0.86 + vn(X * 0.22, Y * 0.22) * 0.3);
          const nx = (x - a[0] - t * dx) / r, ny = (y - a[1] - t * dy) / r, d = nx * nx + ny * ny;
          if (d > 1) return 0;
          dist[Y * SIZE + X] = a[2] + (c[2] - a[2]) * t;
          let v = lt(nx, ny, Math.sqrt(1 - d)) + (vn(X * 0.45, Y * 0.2) - 0.5) * 0.35;
          if (h2(X, Y) > 0.965) return col(hot, 0.85);
          return paint(crust, v, X, Y);
        });
        const mx = (a[0] + c[0]) / 2 + (k % 2 ? r0 - 0.5 : 0.5 - r0), my = (a[1] + c[1]) / 2;
        shape(mx - 2.2, my - 1.9, mx + 2.2, my + 1.9, (x, y, X, Y) => {
          const nx = (x - mx) / 2.2, ny = (y - my) / 1.9, d = nx * nx + ny * ny;
          if (d >= 1) return 0;
          dist[Y * SIZE + X] = (a[2] + c[2]) / 2;
          return paint(crust, lt(nx, ny, Math.sqrt(1 - d)) + 0.04, X, Y);
        });
      }
    });
  });
  const sandPile = mk(() => {
    part(() => { poly([[4, 62], [12, 57], [22, 55], [30, 52], [36, 54], [46, 53], [56, 58], [64, 62], [60, 64], [8, 64]], sandM, 0.04, 3); });
    part(() => { ell(50, 58, 4, 2.4, pebble, 0.04); });
    part(() => { ell(17, 59, 3, 2, pebble); });
    for (let k = 0; k < 40; k++) dot(10 + (k * 17) % 49, 57 + (k * 7) % 7, col(sandM, k % 3 ? 0.95 : 0.2), 1, 1);
  });
  const tips = [[36, 6], [58, 12], [9, 14], [11, 34], [57, 30], [23, 15]];
  const depth_ = [0.95, 0.95, 0.95, 0.55, 0.8, 0.85];
  function scene(f) {
    const p = (f % 24) / 18;
    const glow = d => { const q = p - d; return q > -0.04 && q < 0.09 ? 2 : q >= 0.09 && q < 0.22 ? 1 : 0; };
    for (let j = 0; j < tube.h; j++) {
      for (let i = 0; i < tube.w; i++) {
        let c = tube.d[j * tube.w + i];
        if (!c) continue;
        const x = tube.x + i, y = tube.y + j, d = dist[y * SIZE + x];
        if (d > 0) {
          const g = glow(d);
          if (g) {
            const lum = ((c & 255) + ((c >> 8) & 255)) / 510;
            c = col(hot, g === 2 ? 0.68 + lum * 0.55 : 0.2 + lum * 0.85);
          }
        }
        put(x, y, c);
      }
    }
    tips.forEach(([x, y], n) => {
      const g = glow(depth_[n]);
      ell(x, y, 2.2, 1.8, crust, 0.16);
      ell(x, y, 1.3, 1, g ? W : col(crust, 0.08));
      if (g === 2) spark(x, y, 3, col(blue, 0.7), W);
      else if (g === 1) spark(x, y, 2, col(blue, 0.55), col(blue, 0.85));
    });
    stamp(sandPile);
    if (p < 0.2) { line(26, 54, 23, 50, col(blue, 0.85), 2); line(41, 52, 44, 48, col(blue, 0.85), 2); }
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fulgurite_hi;
},
function(){
const vein_viewer_hi = (() => {
  // 血管を映す光の装置　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const arm = M("7a3430 b05c44 dc8c66 f4b48a ffd4ae ffeacc fff8ea", 0, 0.02),
    lit = M("0e3a26 1c6a38 34a04c 68d068 a8f092 e4ffd0", 0, 0.04), case_ = M(C.gray, 0, 0.06), metal = M(C.gray, 6);
  const veins = [
    [3, 53, 14, 52], [14, 52, 24, 55], [24, 55, 36, 53], [36, 53, 47, 54], [47, 54, 56, 49],
    [14, 52, 21, 47], [21, 47, 31, 48], [24, 55, 30, 59], [36, 53, 42, 49], [47, 54, 55, 56], [31, 48, 37, 46], [10, 53, 16, 59]
  ];
  const outline_ = [[3, 44], [18, 42], [34, 45], [47, 48], [53, 45], [58, 44], [62, 46], [60, 49], [65, 49], [65, 53], [64, 56], [56, 59], [46, 58], [32, 60], [16, 62], [3, 62]];
  const armL = mk(() => {
    poly(outline_, arm, 0.04, 4);
    line(56, 52, 64, 52, col(skin, 0.3)); line(57, 55, 62, 55, col(skin, 0.3));
    line(53, 46.5, 58, 46, col(skin, 0.88)); line(60.5, 49.5, 63.5, 50, col(skin, 0.9));
  });
  const armG = mk(() => { poly(outline_, lit, 0.04, 4); line(56, 52, 64, 52, col(lit, 0.25)); line(57, 55, 62, 55, col(lit, 0.25)); });
  const veinPix = [];
  for (const [x0, y0, x1, y1] of veins) {
    for (let k = 0; k <= 44; k++) veinPix.push([x0 + (x1 - x0) * k / 44, y0 + (y1 - y0) * k / 44 + Math.sin(k / 7) * 0.8, y0 > 46 && y0 < 58 && y1 > 46 && y1 < 58]);
  }
  const head = mk(() => {
    part(() => {
      poly([[24, 8], [28, 5], [42, 5], [46, 8], [46, 18], [42, 21], [26, 21], [24, 18]], case_, 0.14, 2.2);
      line(25, 16, 45, 16, col(gray, 0.55)); line(28, 6.4, 42, 6.4, W);
      for (let k = 0; k < 4; k++) line(42.6, 13 + k * 1.3, 45, 13 + k * 1.3, col(gray, 0.3));
    });
    part(() => { box(26.5, 20.5, 41.5, 23.5, metal, -0.12); box(28.5, 22.5, 39.5, 24, M(C.green, 0, 0.18), 0, 0.5); });
    box(27.5, 8.5, 36.5, 14.8, M(C.blue, 0, -0.26), 0, 0.7);
    line(29, 13, 31, 11, col(lit, 0.7)); line(31, 11, 34, 12, col(lit, 0.7)); line(31, 11, 31.5, 9.5, col(lit, 0.55));
    line(28.4, 9.2, 30, 9.2, col(blue, 0.85));
    box(27.5, 16.8, 30.5, 18.6, metal, -0.1, 0.5); box(32.5, 16.8, 35.5, 18.6, metal, -0.1, 0.5);
  });
  function scene(f) {
    const lx = Math.round(34 + 13 * Math.sin(f * TAU / 48));
    stamp(armL);
    // 光の当たる帯だけ緑の腕に差し替える
    const xa = PX(lx - 13), xb = PX(lx + 13);
    for (let j = 0; j < armG.h; j++) {
      for (let i = Math.max(0, xa - armG.x); i <= Math.min(armG.w - 1, xb - armG.x); i++) {
        const c = armG.d[j * armG.w + i];
        if (c) put(armG.x + i, armG.y + j, c);
      }
    }
    for (const [x, y, main] of veinPix) {
      const d = Math.abs(x - lx);
      if (d >= 12.6) continue;
      const w = main ? 3 : 2;
      dot(x, y, col(green, d < 9 ? 0.06 : 0.3), w, d < 9 ? w : 2);
      if (d < 9 && main) dot(x, y + 1.1, col(green, 0.34), 2, 1);
    }
    shape(lx - 13, 23.5, lx + 13, 44, (x, y, X, Y) => {
      const u = Math.abs(x - lx) / (7 + (y - 23) * 0.29);
      if (u > 1) return 0;
      if (u > 0.9) return col(lit, 0.6);
      if (u > 0.72) return (X + Y) & 1 ? col(lit, 0.66) : 0;
      return (X + Y * 2) % 4 === 0 ? col(lit, u < 0.34 && vn(X * 0.25, Y * 0.05) > 0.5 ? 0.95 : 0.76) : 0;
    });
    part(() => {
      seg(62, 10, 62, 36, 1.4, 1.4, metal, 0.04);
      seg(lx + 10, 11, 62, 10, 1.6, 1.6, metal, 0.14);
      ell(62, 10.5, 2.4, 2.4, metal, -0.08); dot(62, 10.5, K);
      ell(61, 37, 3.4, 2.4, metal);
    });
    stamp(head, lx - 34, 0);
    const blink = f % 12 < 6;
    ell(lx + 7, 11, 1.6, 1.6, col(lit, blink ? 0.75 : 0.35)); if (blink) dot(lx + 6.5, 10.5, W);
    line(lx - 12, 43.6, lx + 12, 43.6, col(lit, 0.9), 2); line(lx - 9, 43.3, lx + 9, 43.3, W);
    spark(lx + Math.round(Math.sin(f / 3) * 5), 44, 1, col(lit, 0.9), W);
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vein_viewer_hi;
},
function(){
const rosin_lump_hi = (() => {
  // 琥珀色の松やに塊　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const amber = M("4a1c06 8a3a08 c46410 ee9420 ffc040 ffe27a fffbd0"), powder = M("8a7c80 bcb0ac ded6cc f4efe4 ffffff", 7, 0.04);
  const facet = (p, v, bev = 1.4) => poly(p, M("4a1c06 8a3a08 c46410 ee9420 ffc040 ffe27a fffbd0", 0, v), 0, bev);
  const lump = mk(() => {
    facet([[9, 40], [15, 21], [28, 10], [43, 13], [54, 25], [58, 44], [50, 56], [22, 57]], -0.02);
    facet([[15, 21], [28, 10], [31, 25], [18, 33]], 0.14);
    facet([[28, 10], [43, 13], [41, 27], [31, 25]], 0.26);
    facet([[43, 13], [54, 25], [41, 27]], 0.04);
    facet([[9, 40], [15, 21], [18, 33], [20, 45]], 0.02);
    facet([[18, 33], [31, 25], [41, 27], [39, 45], [20, 45]], 0.04, 2);
    facet([[21, 33], [31, 28], [36, 30], [28, 42], [22, 42]], 0.12, 0.8);
    facet([[41, 27], [54, 25], [58, 44], [39, 45]], -0.14);
    facet([[44, 30], [52, 30], [52, 40]], -0.03, 0.8);
    facet([[9, 40], [20, 45], [22, 57]], -0.08);
    facet([[20, 45], [39, 45], [34, 57], [22, 57]], -0.07);
    facet([[39, 45], [58, 44], [50, 56], [34, 57]], -0.18);
    facet([[40, 48], [52, 47], [47, 53], [39, 54]], -0.28, 0.8);
    // 透けて見える内側の濁りと反射
    shape(12, 14, 55, 55, (x, y, X, Y) => {
      const i = Y * SIZE + X, c = cur.d[i];
      if (!c) return 0;
      const n = vn(X * 0.11 + vn(X * 0.04, Y * 0.04) * 4, Y * 0.09);
      if (n > 0.73 && ((X + Y) & 1)) return col(amber, 0.8);
      return 0;
    });
    for (const [x0, y0, x1, y1] of [[15, 21, 31, 25], [31, 25, 41, 27], [31, 25, 28, 10], [41, 27, 43, 13], [41, 27, 39, 45], [20, 45, 39, 45], [18, 33, 31, 25]]) line(x0, y0, x1, y1, col(amber, 0.86));
    line(39, 45, 34, 56, col(amber, 0.3)); line(24, 49, 30, 53, col(amber, 0.62)); line(46, 34, 49, 41, col(amber, 0.3));
    for (const [x, y, r] of [[27, 37, 1.3], [34, 40, 0.9], [46, 37, 1], [25, 19, 0.8], [34, 34, 1.4], [30, 49, 0.8]]) { ring(x, y, r + 0.3, r + 0.3, 0.6, col(amber, 0.88)); dot(x - r * 0.3, y - r * 0.3, W, 1, 1); }
  });
  const chip = mk(() => {
    poly([[15, 16], [22, 15], [26, 22], [19, 24]], M("4a1c06 8a3a08 c46410 ee9420 ffc040 ffe27a fffbd0", 0, 0.06), 0, 2);
    line(16, 17, 21, 16, col(amber, 0.95)); dot(19, 19, col(amber, 0.85));
  });
  const flour = mk(() => {
    part(() => { poly([[4, 62], [9, 56], [15, 52], [21, 55], [27, 61], [27, 63], [4, 63]], powder, 0.06, 4); });
    part(() => { ell(33, 61, 5, 2.4, powder, 0.04); });
    for (const [x, y] of [[29, 56], [8, 52], [42, 61], [46, 63], [20, 50]]) { ell(x + 0.5, y, 1.2, 0.8, powder, 0.1); }
  });
  function scene(f) {
    const fall = f >= 20 && f < 44;
    const k = f - 20;
    stamp(lump);
    const s = (f % 24) * 5 - 20;
    shape(14, 12, 54, 54, (x, y, X, Y) => {
      const d = x - (s + 40 - y * 0.6);
      if (d < -0.6 || d > 2.6) return 0;
      if (!(x > 14 + Math.max(0, 26 - y) * 0.9 && x < 52 - Math.max(0, 22 - y) * 1.2)) return 0;
      if (d < 0.8) return W;
      return d < 1.7 ? col(amber, 0.95) : (X + Y) & 1 ? col(amber, 0.88) : 0;
    });
    const cx = fall ? 52 + Math.min(6, k * 0.6) : 51;
    const cy = fall ? 17 + Math.min(38, k * k * 0.45) : 17;
    const a = fall ? Math.min(3.6, k * 0.4) : 0;
    const z = f >= 44 ? (f - 43) / 5 : 1;
    blit(chip, a, 20.5, 19.5, cx - 20.5, cy - 19.5, z, z);
    if (f >= 19 && f < 23) spark(48, 20, 23 - f, col(gold, 0.6), W);
    stamp(flour);
    if (f % 16 < 6) spark(13, 17, f % 16 < 3 ? 3 : 2);
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rosin_lump_hi;
},
function(){
const glass_bottom_boat_hi = (() => {
  // 海中をのぞく遊覧船　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const hullW = M(C.cream, 0, 0.06), hullR = M(C.red, 1, 0.02), hullB = M(C.blue, 1, -0.06), pole = M(C.gray, 6, 0.08),
    canR = M(C.red, 3, 0.02), canW = M(C.cream, 3, 0.04), sea = M("0c2258 143a80 1f62b0 3490d4 62bce8 a8e4f6"), sandM = M(C.wood, 7, 0.2), face = M(C.skin, 0, 0.08);
  const top_ = mk(() => {
    part(() => { for (const x of [14, 28, 43, 54]) box(x - 0.5, 13.5, x + 1.5, 29.5, pole, 0, 0.6); });
    part(() => {
      for (let x = 9; x < 60; x += 6) ell(x + 3, 16, 3.4, 2.8, Math.floor((x + 5) / 6) % 2 ? canR : canW, -0.08);
      shape(9, 8, 60, 16.3, (x, y, X, Y) => {
        const t = (y - 8) / 8, l = 15 - t * 6, r = 52 + t * 8;
        if (y < 8 || y > 16.2 || x < l || x > r) return 0;
        const u = (x - l) / (r - l);
        return paint(Math.floor((x + 2) / 6) % 2 ? canR : canW, 0.78 - u * 0.24 - t * 0.14 + (y < 9.2 ? 0.16 : 0), X, Y);
      });
      line(10, 15.6, 59, 15.6, col(red, 0.2));
    });
    for (const [x, hair, shirt] of [[21, wood, gold], [36, gold, green], [49, wood, pink]]) {
      part(() => {
        box(x - 4.5, 25.5, x + 4.5, 32, shirt, -0.04);
        ell(x, 23, 4, 4, face);
        ell(x, 21, 4.4, 2.6, hair, -0.04);
      });
      ell(x - 0.8, 24, 0.6, 0.9, K); ell(x + 2, 24, 0.6, 0.9, K); dot(x + 0.6, 26, col(skin, 0.25), 3, 1);
    }
    part(() => {
      shape(3, 28.5, 65, 62.5, (x, y, X, Y) => {
        const left = y < 55 ? 3 + (y - 29) * 0.23 : 9 + (y - 55) * 1.3, right = y < 56 ? 65 - (y - 29) * 0.22 : 59 - (y - 56) * 1.5;
        if (y < 29 || y > 62 || x < left || x > right) return 0;
        const u = (x - 34) / 31;
        if (y < 31) return paint(hullW, 0.96 - u * 0.1, X, Y);
        if (y < 35) return paint(hullW, 0.76 - u * 0.2 - (y - 31) * 0.02, X, Y);
        if (y < 38) return paint(hullR, 0.66 - u * 0.22, X, Y);
        return paint(hullB, 0.6 - u * 0.2 - (y - 38) * 0.008 - ((y - 38) % 6 < 0.6 ? 0.14 : 0), X, Y);
      });
      line(5, 33.6, 63, 33.6, col(cream, 0.35)); line(5, 35, 63, 35, col(gold, 0.65));
      for (let x = 8; x < 62; x += 4) dot(x, 32.4, col(gray, 0.55), 1, 1);
    });
  });
  const tank = mk(() => {
    part(() => {
      poly([[10, 39], [58, 39], [55, 54], [48, 59], [20, 59], [13, 53]], pole, 0.1, 1.8);
      shape(12, 40.4, 56, 58, (x, y, X, Y) => {
        const left = y < 53 ? 11.5 + (y - 40) * 0.2 : 14 + (y - 53) * 1.2, right = y < 54 ? 56.5 - (y - 40) * 0.2 : 54 - (y - 54) * 1.4;
        if (y < 40.4 || y > 57.8 || x < left || x > right) return 0;
        let v = 0.78 - (y - 40) * 0.033 + (vn(X * 0.07 - Y * 0.05, Y * 0.02) - 0.5) * 0.3;
        return paint(sea, v, X, Y);
      });
      for (let x = 16; x < 53; x++) box(x - 0.5, 56.5 - (x % 7 < 3 ? 1 : 0), x + 0.5, 58, sandM, x % 5 ? 0 : -0.14, 0.4);
    });
    const coral = (x, m) => {
      seg(x, 57, x, 49.5, 1, 0.8, m); seg(x, 54, x - 3, 51, 0.8, 0.7, m); seg(x - 3, 51, x - 3, 48.8, 0.7, 0.8, m, 0.1);
      seg(x, 53, x + 3.6, 50, 0.8, 0.7, m); seg(x + 3.6, 50, x + 4, 48.6, 0.7, 0.8, m, 0.1); dot(x, 49, col(m, 0.95));
    };
    coral(19, pink); coral(46, orange);
    part(() => { ell(33, 57, 5, 3, purple); });
    for (let k = -3; k <= 3; k += 1.5) { line(33, 59, 33 + k, 54.6, col(purple, 0.3)); dot(33 + k, 55, col(purple, 0.95), 1, 1); }
  });
  const fishes = [[blue, orange], [gold, orange], [pink, red]].map((q, n) => mk(() => {
    const m = [orange, gold, pink][n], fin = [red, orange, red][n];
    part(() => {
      poly([[19, 20], [14, 17], [15, 20], [14, 23]], fin, 0.1, 0.8);
      ell(22, 20, 4.6, 2.6, m, 0.08);
    });
    line(21, 18, 21, 22, col(cream, 0.96), 2); line(23, 18, 23, 22, col(m, 0.3));
    ell(24.6, 19.4, 0.9, 0.9, W); dot(24.8, 19.4, K, 2, 2);
  }));
  function scene(f) {
    const ph = f * TAU / 48;
    const b = Math.round(Math.sin(ph) * 1.5);
    stamp(top_, 0, b);
    stamp(tank, 0, b);
    for (const x of [27, 38, 52]) {
      for (let y = 0; y < 8; y += 0.5) dot(x + Math.sin(y / 1.6 + ph * 2 + x), 57 + b - y, col(green, y > 4 ? 0.82 : 0.6), 2, 2);
    }
    const x0 = PX(13), x1 = PX(55);
    const fish = (n, off, y, dir) => {
      const x = dir > 0 ? 8 + ((f * 52 / 48 + off) % 52) : 60 - ((f * 52 / 48 + off) % 52);
      const F = fishes[n], ox = PX(x), oy = PY(y + b) - (F.h >> 1);
      for (let j = 0; j < F.h; j++) {
        for (let i = 0; i < F.w; i++) {
          const c = F.d[j * F.w + (dir > 0 ? i : F.w - 1 - i)], X = ox - (F.w >> 1) + i;
          if (c && X >= x0 && X <= x1) put(X, oy + j, c);
        }
      }
    };
    fish(0, 18, 45, 1); fish(1, 40, 51, -1); fish(2, 2, 47, -1);
    line(14, 41 + b, 23, 41 + b, col(blue, 0.93), 2); line(14, 42 + b, 14.5, 48 + b, col(blue, 0.88));
    line(25, 41 + b, 28, 41 + b, col(blue, 0.93));
    ring(52, 46 - (f % 12) / 2 + b, 1.2, 1.2, 0.6, col(blue, 0.92));
    shape(2, 36, 66, 43, (x, y, X, Y) => {
      const wy = 38 + Math.sin(x / 4 - ph * 3) * 1.4;
      if (x < 10 || x > 58) {
        const d = y - wy;
        if (d < 0 || d > 3.6) return 0;
        return d < 0.9 ? col(blue, 0.93) : paint(sea, 1 - d * 0.2 + (vn(X * 0.2 + f, Y * 0.4) - 0.5) * 0.25, X, Y);
      }
      return Math.abs(y - wy) < 0.45 && (x + f / 3) % 9 < 4 ? col(blue, 0.93) : 0;
    });
    if (f % 24 < 8) spark(60, 25 + b, 2);
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_bottom_boat_hi;
},
function(){
const bowling_hall_hi = (() => {
  // 巨大ピンのボウリング場　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const wallM = M("8a6a5a c0a080 e2c8a0 f4e2bc fdf2d8 ffffff", 9), roof = M(C.blue, 1, 0.02), stone = M(C.gray, 5),
    frameM = M(C.gray, 6), glassM = M(C.blue, 0, 0.14), warm = M(C.gold, 0, 0.08), pin = M("77728e aaa6bc d8d5e0 f0eef4 ffffff", 0, 0.05);
  const hall = mk(() => {
    part(() => {
      box(5.5, 39.5, 61.5, 60.5, wallM, 0.02);
      for (let y = 44; y < 60; y += 3) line(6, y, 61, y, col(wallM, 0.42));
    });
    part(() => {
      box(3.5, 33.5, 63.5, 41.5, roof, 0, 1.4);
      for (let y = 35; y < 41; y += 2) for (let x = 5 + (y % 4 ? 0 : 2); x < 63; x += 4) line(x, y, x, y + 1.3, col(blue, 0.22));
    });
    for (let x = 6; x < 62; x++) if (x % 8 < 4) box(x - 0.5, 41.5, x + 0.5, 44.5, red, 0, 0.4);
    line(6, 41.8, 61, 41.8, col(red, 0.68), 2);
    part(() => {
      box(2.5, 60.5, 64.5, 63.8, stone, 0.08);
      for (let x = 8; x < 64; x += 7) line(x, 61, x, 63.6, col(gray, 0.35));
    });
    part(() => {
      box(25.5, 45.5, 41.5, 60.5, frameM, -0.14);
      for (const x of [27.5, 34.5]) { box(x, 47.5, x + 5, 60.5, glassM, 0, 0.8); line(x + 0.6, 53, x + 4, 49, col(blue, 0.94), 2); line(x + 1.6, 55, x + 4.4, 52, col(blue, 0.86)); }
      ell(32, 55, 0.9, 1.3, gold); ell(35, 55, 0.9, 1.3, gold);
    });
    for (const x of [10, 45]) {
      part(() => {
        box(x - 0.5, 46.5, x + 12.5, 55.5, warm, 0.02);
        box(x - 0.5, 51.5, x + 12.5, 55.5, warm, -0.2);
        for (let k = 0; k < 3; k++) ell(x + 2.5 + k * 3.8, 53.6, 1.1, 1.6, col(wood, 0.2));
        line(x + 6, 46.6, x + 6, 55.4, col(wood, 0.3), 2);
        line(x + 1, 50, x + 4, 47, W);
      });
      part(() => { box(x - 1.5, 55.5, x + 13.5, 57.6, stone, 0.14, 0.6); });
    }
    part(() => { box(23.5, 29.5, 43.5, 33.8, frameM, 0.04); line(25, 31.6, 42, 31.6, col(gray, 0.4)); });
    part(() => {
      ell(34, 23, 9.5, 11, pin);
      seg(34, 16, 34, 10, 3.6, 3.2, pin, 0.02);
      ell(34, 8, 5.5, 5.5, pin);
      box(27.5, 28.5, 40.5, 32, pin, -0.02, 0.8);
      for (const y of [13, 15.2]) shape(29.5, y - 1, 38.5, y + 0.8, (x, yy, X, Y) => (Math.abs(x - 34) > 3.6 + (yy - 13) * 0.3 ? 0 : paint(red, 0.66 - (x - 34) * 0.07, X, Y)));
      ell(31.4, 6.2, 1.2, 1.5, W); line(28, 19, 27, 25, W, 2);
    });
  });
  const lampOn = mk(() => { ell(20, 20, 3.4, 3.4, M(C.gold, 0, 0.16)); ell(19, 19, 0.6, 0.6, col(wood, 0.4)); ell(21, 19, 0.6, 0.6, col(wood, 0.4)); ell(20, 21.4, 0.6, 0.6, col(wood, 0.4)); });
  const lampHead = mk(() => { ell(20, 20, 3.4, 3.4, M(C.gold, 0, 0.34)); ell(19, 19, 0.6, 0.6, col(wood, 0.4)); ell(21, 19, 0.6, 0.6, col(wood, 0.4)); ell(20, 21.4, 0.6, 0.6, col(wood, 0.4)); dot(18, 18.4, W, 3, 3); });
  const lampOff = mk(() => { ell(20, 20, 3.4, 3.4, M(C.purple, 0, -0.06)); ell(19, 19, 0.6, 0.6, col(purple, 0.1)); ell(21, 19, 0.6, 0.6, col(purple, 0.1)); ell(20, 21.4, 0.6, 0.6, col(purple, 0.1)); dot(18.4, 18.6, col(purple, 0.9)); });
  const balls = [red, blue].map(m => mk(() => { ell(20, 20, 5.6, 5.6, m); ring(20, 20, 5.2, 5.2, 0.5, m, -0.24); dot(18, 17, W, 3, 2); }));
  function scene(f) {
    stamp(hall);
    const head = Math.floor(f / 4) % 12;
    for (let n = 0; n < 8; n++) {
      const x = 8 + n * 7.4, d = (head - n + 12) % 12;
      stamp(d === 0 ? lampHead : d < 3 ? lampOn : lampOff, x - 20, 14);
      if (d === 0) spark(x, 28, 1, col(gold, 0.6), col(gold, 0.82));
    }
    for (const [x, m, off] of [[9, 0, 0], [59, 1, 24]]) {
      stamp(balls[m], x - 20, 7);
      const a = (f + off) * Math.PI / 12;
      for (let k = 0; k < 3; k++) ell(x + Math.cos(a + k * 2.1) * 2, 27 + Math.sin(a + k * 2.1) * 2, 0.8, 0.8, K);
    }
    const k = f % 24;
    if (k < 8) spark(50, 9, k < 4 ? 3 : 2, col(gold, 0.55), col(gold, 0.8));
    else if (k > 11 && k < 20) spark(17, 14, k < 16 ? 2 : 3, col(gold, 0.55), col(gold, 0.8));
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bowling_hall_hi;
},
function(){
const tuatara_hi = (() => {
  // 第三の目をもつムカシトカゲ　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const hide = M("14302c 244c40 3c6c52 5c8c62 86ac74 b4cc94 dce8bc", 5, 0.02), farM = M("0e2424 163f33 2a5a44 447050", 5),
    belly = M("7a7460 aaa488 d0caaa ece6c8 fcf8e4", 5, 0.02), rock = M("20222f 3b3f55 636b85 939db5 c3ccdc e9eff8", 5),
    spineM = M("7a4a24 b07a3c dca860 f4d898 fffbe8"), eyeM = M(C.gold, 0, 0.04), third = M(C.teal, 0, 0.08);
  const ground = mk(() => {
    part(() => {
      poly([[4, 62], [8, 55], [20, 52], [44, 53], [58, 55], [64, 62], [58, 64], [10, 64]], rock, 0.02, 3.5);
      line(20, 57, 27, 60, col(gray, 0.15)); line(27, 60, 30, 63, col(gray, 0.15)); line(45, 56, 50, 61, col(gray, 0.15));
      line(20.6, 56.6, 27.4, 59.4, col(gray, 0.72)); line(45.6, 55.6, 50.4, 60.2, col(gray, 0.72));
      for (const [x, y] of [[11, 58], [12.5, 59], [51, 57], [53, 58], [38, 61]]) dot(x, y, col(green, 0.55), 3, 2);
    });
    part(() => { seg(24, 44, 17, 50, 3, 2, farM); seg(40, 44, 45, 51, 2.6, 2, farM); });
  });
  // 鱗の点描
  const scales = (x0, y0, x1, y1) => {
    shape(x0, y0, x1, y1, (x, y, X, Y) => {
      const i = Y * SIZE + X;
      if (!cur.d[i]) return 0;
      const r = (Y / 4 | 0) & 1, u = (X + r * 2) % 5, v = Y % 4;
      if (v === 3 && u > 0 && u < 4) return col(hide, 0.14 + vn(X * 0.1, Y * 0.1) * 0.3);
      if (v === 1 && u === 2 && h2(X, Y) > 0.4) return col(hide, 0.8);
      return 0;
    });
  };
  const torso = mk(() => {
    part(() => {
      ell(31, 41, 16, 10.5, hide);
      scales(15, 31, 47, 52);
      ell(32, 46, 11, 4, belly);
      for (let x = 24; x < 42; x += 3) line(x, 44, x + 0.6, 49, col(belly, 0.35));
      for (const [x, y] of [[20, 39], [25, 37], [31, 35], [37, 38], [28, 42], [17, 43], [34, 41], [23, 42]]) { ell(x + 0.5, y, 1.2, 0.8, lime, 0.02); dot(x + 1, y + 1.2, col(farM, 0.2), 3, 2); }
    });
  });
  const spikes = [[8, 45], [13, 44], [18, 38], [23, 33], [28, 31], [33, 31], [38, 32]];
  const headL = mk(() => {
    part(() => {
      ell(20, 20, 10, 8, hide, 0.02);
      ell(27, 22, 7.5, 5, hide, 0.02);
      scales(10, 12, 35, 27);
    });
    line(21, 24, 33.5, 23, col(farM, 0.1), 2); line(21, 25.2, 32, 24.4, col(belly, 0.6));
    for (let x = 3; x < 13; x += 3) dot(20 + x, 25, W, 2, 3);
    dot(32.4, 20, K, 3, 2);
    ell(23, 19, 3.5, 3.5, col(farM, 0.05)); ell(23, 19, 2.6, 2.6, eyeM);
    line(19, 15, 26, 16, col(farM, 0.15), 2);
  });
  function scene(f) {
    const lift = ease(f, 8, 22) - ease(f, 32, 46);
    const br = Math.round(Math.sin(f * Math.PI / 12) * 0.6);
    stamp(ground);
    const wag = Math.sin(f * Math.PI / 24) * 2;
    part(() => {
      seg(23, 43 + br, 12, 50, 7, 4.5, hide, -0.06);
      seg(12, 50, 4, 46 + wag, 4.5, 2.2, hide, -0.04);
      seg(4, 46 + wag, 6, 38 + wag * 1.5, 2.2, 0.8, hide);
      seg(21, 40 + br, 11, 47, 3, 1.8, hide, 0.04);
      for (const [x, y] of [[15, 47], [10, 49], [6, 47], [18, 45]]) { ell(x, y, 1.2, 0.8, lime, -0.04); dot(x + 0.5, y + 1.3, col(farM, 0.2), 3, 2); }
      line(9, 51, 14, 52, col(hide, 0.2));
    });
    stamp(torso, 0, br);
    const hx = 48 + lift, hy = 37 - lift * 15;
    part(() => {
      seg(40, 41 + br, hx - 3, hy + 2, 8, 6, hide, 0.02);
      seg(43, 45 + br, hx - 1, hy + 5, 3, 3, belly);
      for (let k = 1; k < 6; k++) { const t = k / 6, x = 41 + (hx - 45) * t, y = 40 + br + (hy - 39) * t; line(x - 2, y - 1, x + 2.5, y + 1.5, col(hide, 0.22)); dot(x + 1, y - 3, col(hide, 0.82), 2, 1); }
    });
    spikes.forEach(([x, y], n) => {
      const yy = y + (n > 1 ? br : 0);
      part(() => { poly([[x - 2.5, yy + 2], [x - 1, yy - 4.2], [x + 2.5, yy + 1]], spineM, 0.06, 1.4); line(x - 1, yy - 3, x - 0.4, yy + 1, col(spineM, 0.95)); });
    });
    for (let k = 1; k < 3; k++) {
      const t = k / 3;
      const x = 39 + (hx - 8 - 39) * t, y = 32 + br + (hy - 4 - 32) * t;
      part(() => poly([[x - 2.5, y + 2], [x - 2, y - 4.2], [x + 2, y]], spineM, 0, 1.4));
    }
    stamp(headL, hx - 20, hy - 20);
    if (f === 40 || f === 41) { ell(hx + 3, hy - 1, 2.9, 2.9, hide, -0.05); line(hx + 1, hy - 0.5, hx + 5.5, hy - 0.5, K); }
    else { ell(hx + 3, hy - 1, 0.6, 2.4, K); dot(hx + 2, hy - 2, W); }
    const gl = f % 24 < 12;
    part(() => { ell(hx - 3, hy - 6, 2.4, 2.2, gl ? third : M(C.teal, 0, -0.14)); ell(hx - 3, hy - 6, 0.8, 1.2, col(teal, gl ? 0.95 : 0.15)); });
    if (gl) spark(hx - 3, hy - 6, f % 24 < 3 || f % 24 > 8 ? 3 : 5, col(teal, 0.6), col(teal, 0.9));
    const leg = (x, y, x2, fx) => {
      part(() => {
        seg(x, y + br, x2, y + 6, 4.5, 3, hide, 0.05);
        seg(x2, y + 6, fx, 55, 2.8, 2.4, hide, 0.02);
        ell(fx + 1.5, 55.5, 4.5, 2, hide, 0.06);
        for (let k = 0; k < 3; k++) seg(fx + 1 + k * 1.8, 55.8, fx + 2 + k * 2.2, 57.2, 0.9, 0.6, hide, 0.04);
        line(x - 1, y + 2 + br, x + 2, y + 3 + br, col(hide, 0.2));
        ell(x, y + br, 1.3, 0.9, lime, 0.02);
      });
      dot(fx + 6, 57, W); dot(fx + 3.8, 57.6, W); dot(fx + 1.4, 57.8, W);
    };
    leg(23, 45, 29, 24);
    leg(40, 45, 45, 44);
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tuatara_hi;
},
function(){
const underwater_drone_hi = (() => {
  // 水中探査ドローン　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const shellM = M("6a3406 b06a08 e89c10 ffc62e ffe268 fff6b0 fffdea", 0, 0.01), metal = M(C.gray, 6), darkM = M("12141f 262a3e 454b68 6a7294 9aa4c4", 6),
    lens = M("060c24 0e1e52 1c3c8c 3a7ad0 8ad0ff"), lamp = M(C.gold, 0, 0.18), glow_ = col(gold, 0.82);
  const farPod = mk(() => {
    part(() => { box(11.5, 24.5, 26, 34, darkM, 0.06, 1.4); ell(12, 29, 3, 4.6, metal, -0.1); ell(12, 29, 1.6, 2.8, darkM, -0.1); });
  });
  const hullL = mk(() => {
    part(() => {
      poly([[17, 27], [22, 23], [48, 23], [57, 30], [57, 45], [52, 49], [20, 49], [16, 45]], shellM, 0.06, 3);
      shape(17, 40, 56, 48.5, (x, y, X, Y) => (cur.d[Y * SIZE + X] && x > 17.5 && x < 55.5 ? paint(shellM, (y < 45 ? 0.46 : 0.32) - (x - 36) * 0.004, X, Y) : 0));
      line(21, 30, 44, 30, col(shellM, 0.95), 2); line(21, 31.2, 44, 31.2, col(shellM, 0.25));
      line(23, 25, 30, 25, W); line(19, 28, 19, 37, col(shellM, 0.9));
      for (const [x, y] of [[20, 34], [43, 34], [20, 44], [43, 44], [47, 25.6], [20, 27.6]]) { ell(x, y, 0.8, 0.8, metal, 0.1); dot(x, y, col(gray, 0.2), 1, 1); }
      for (let x = 33; x < 44; x += 3) line(x, 34, x - 2, 39, col(darkM, 0.2), 2);
      box(33, 25.5, 41, 28, darkM, 0, 0.5); for (let x = 34; x < 41; x += 1.6) line(x, 26, x, 27.4, col(teal, 0.75));
    });
    part(() => { seg(22, 49, 20, 54, 1.2, 1.2, metal); seg(49, 49, 51, 54, 1.2, 1.2, metal); seg(15, 55, 56, 55, 1.6, 1.6, darkM, 0.08); });
    line(17, 54.2, 54, 54.2, col(gray, 0.62));
    part(() => {
      box(13.5, 36.5, 30, 48, metal, 0.04, 2);
      line(18, 37, 18, 47.5, col(gray, 0.35)); line(26, 37, 26, 47.5, col(gray, 0.35));
      ell(30, 42, 3, 6, metal, -0.06);
      ell(14, 42.5, 3.6, 6, metal, 0.04); ell(14, 42.5, 2.6, 5, darkM, -0.12);
    });
    box(19, 40.5, 27, 43, M(C.blue, 0, 0.06), 0, 0.6); line(20, 41.2, 26, 41.2, col(blue, 0.88));
    part(() => { ell(55, 36, 7, 8, metal, 0.02); ring(55, 36, 6.4, 7.4, 0.7, metal, 0.16); });
    part(() => { ell(56, 36, 4.6, 5.4, lens); ring(56, 36, 3, 3.6, 0.6, col(blue, 0.62)); ell(54.6, 33.8, 1.4, 1.6, W); dot(58, 39, col(blue, 0.8), 3, 3); });
    for (const y of [25, 48]) part(() => { ell(52, y, 4, 3.2, metal); ell(52.5, y, 2.8, 2.3, lamp); dot(51.6, y - 0.8, W); });
  });
  function scene(f) {
    const ph = f * TAU / 48;
    const b = Math.round(Math.sin(ph) * 2.5);
    for (const [y0, y1, x1, y2] of [[22, 14, 65, 27], [49, 50, 63, 60]]) {
      shape(53, Math.min(y0, y1) + b, 65, Math.max(y2, 51) + b, (x, yy, X, Y) => {
        const y = yy - b, t = (x - 54) / 11;
        if (t < 0 || t > 1) return 0;
        const a = y0 + (y1 - y0) * t, z = y0 < 30 ? 27 : 50 + (y2 - 50) * t;
        if (y < a || y > z) return 0;
        return (X + Y * 2) % (t < 0.4 ? 3 : 5) === 0 ? glow_ : 0;
      });
    }
    part(() => {
      for (let y = 5; y <= 24 + b; y += 0.5) {
        const x = 27.5 + Math.sin(y / 4 - ph * 2) * 2.5 * clamp((24 - y) / 12) - (24 - y) * 0.3;
        ell(x, y, 0.9, 0.9, darkM, (y * 2) % 5 < 1 ? 0.25 : 0.08);
      }
    });
    stamp(farPod, 0, b);
    stamp(hullL, 0, b);
    for (let k = 0; k < 3; k++) {
      const a = f * Math.PI / 4 + k * TAU / 3;
      seg(14, 42.5 + b, 14 + Math.cos(a) * 2.1, 42.5 + b + Math.sin(a) * 4.4, 0.5, 1.1, metal, 0.12);
    }
    ell(14, 42.5 + b, 0.9, 0.9, W);
    if (f % 16 < 6) spark(55, 34 + b, f % 16 < 3 ? 4 : 2, col(blue, 0.7), W);
    for (let n = 0; n < 9; n++) {
      const k = (f + n * 16 / 3) % 24;
      const x = 11 - k * 0.3 + Math.sin(n * 3 + k / 3) * 1.5;
      const y = (n % 2 ? 42 : 30) + b - k * 0.7 + (n % 3) * 2;
      const r = 1.4 + (n % 3) * 0.6;
      ring(x, y, r + 0.5, r + 0.5, 0.85, blue, 0.12);
      dot(x - r * 0.4, y - r * 0.4, W, 2, 2); dot(x + r * 0.4, y + r * 0.45, col(blue, 0.85), 1, 1);
    }
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return underwater_drone_hi;
},
function(){
const lantern_alley_hi = (() => {
  // 赤ちょうちんの横丁　12fps・48コマ
  const S = 74, N = 48, PX0 = 3, PY0 = 3;
  const SIZE = 164, Z = SIZE / S, OX = PX0 + 0.5, OY = PY0 + 0.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const out = new Uint32Array(img.data.buffer);
  const newLayer = d => ({ d: d || new Uint32Array(SIZE * SIZE), x0: SIZE, y0: SIZE, x1: -1, y1: -1 });
  const base = newLayer(out);
  let cur = base, depth = 0;
  const pool = [];

  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = (f, a, b) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
  function hex(h) { const n = parseInt(h.slice(-6), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }

  // 素材の色階調（暗→明を24段に補間）
  function M(stops, t = 0, b = 0, k = 1) {
    const c = stops.split(" ").map(h => parseInt(h, 16)), r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const p = i / 23 * (c.length - 1), j = Math.min(c.length - 2, p | 0), u = p - j, a = c[j], z = c[j + 1];
      const R = Math.round((a >> 16) + ((z >> 16) - (a >> 16)) * u);
      const G = Math.round(((a >> 8) & 255) + (((z >> 8) & 255) - ((a >> 8) & 255)) * u);
      const B = Math.round((a & 255) + ((z & 255) - (a & 255)) * u);
      r[i] = (0xff000000 | R | (G << 8) | (B << 16)) >>> 0;
    }
    return { r, t, b, k };
  }
  const C = {
    red: "3d0714 6e0f1e a3162a d02432 ec3d3c ff7a62 ffd0bc",
    wood: "2a1210 4a2418 733828 9c5630 c67c42 e8ab68 f8d8a0",
    gold: "3e2206 8a5412 cf8d1e ffcb3d fff09a fffbe0",
    cream: "6e5e72 a99aa8 d8cbc6 f3e9da fffaf0 ffffff",
    green: "0d2a28 163f33 23674a 379a52 6cc656 b4ea72 e8ffc0",
    blue: "11173a 1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff f4fdff",
    gray: "20222f 3b3f55 636b85 939db5 c3ccdc e9eff8 ffffff",
    skin: "6a2c2c a8513a d97e55 f2a877 ffcda0 ffe8cc fff6e8",
    pink: "6a1c46 a63468 df5c8c ff94b4 ffcada fff0f4",
    purple: "261540 4c2c78 7d52b8 b792e8 e4d0ff",
    teal: "083c44 147c80 35c0b4 a2f4dc e8fff6",
    lime: "33500e 6f9a1c b6dc2c eaff7c fbffd0",
    orange: "6a2408 b8480c f4761c ffa62e ffd46a fff2b8",
    ink: "100a14 251728 453049 6a5578 8d7a9c"
  };
  const red = M(C.red), wood = M(C.wood, 1), gold = M(C.gold, 6), cream = M(C.cream), green = M(C.green),
    blue = M(C.blue), gray = M(C.gray, 6), skin = M(C.skin), pink = M(C.pink), purple = M(C.purple),
    teal = M(C.teal), lime = M(C.lime), orange = M(C.orange), dark = M(C.ink);
  const K = hex("251728"), W = hex("ffffff");
  const col = (m, v) => m.r[Math.round(clamp(v) * 23)];

  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) {
    let h = Math.imul(i + 11, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    NT[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = (yi & 63) << 6, b = ((yi + 1) & 63) << 6, c = xi & 63, d = (xi + 1) & 63;
    const p = NT[a | c] + (NT[a | d] - NT[a | c]) * fx, q = NT[b | c] + (NT[b | d] - NT[b | c]) * fx;
    return p + (q - p) * fy;
  }
  const h2 = (x, y) => NT[((x * 37 + y * 101) ^ (x * y)) & 4095];
  // 1木目横 2木目縦 3織物 4革 5石肌 6金属 7食べ物 8毛並み 9紙
  function tex(t, x, y) {
    let s;
    switch (t) {
      case 1: s = Math.sin(y * 0.95 + vn(x * 0.05, y * 0.16) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.45, y * 0.1) - 0.5) * 0.07;
      case 2: s = Math.sin(x * 0.95 + vn(x * 0.16, y * 0.05) * 11); return (s > 0.72 ? -0.13 : s < -0.82 ? 0.08 : 0) + (vn(x * 0.1, y * 0.45) - 0.5) * 0.07;
      case 3: return ((x ^ y) & 1 ? 0.025 : -0.025) + (y % 4 === 0 ? -0.035 : 0) + (vn(x * 0.14, y * 0.14) - 0.5) * 0.08;
      case 4: return (vn(x * 0.34, y * 0.34) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.08 : 0);
      case 5: s = h2(x, y); return (vn(x * 0.13, y * 0.13) - 0.5) * 0.3 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.14 + (s > 0.95 ? 0.14 : s < 0.05 ? -0.14 : 0);
      case 6: return Math.sin((x + y * 0.35) * 0.3) * 0.08 + (vn(x * 0.05, y * 0.75) - 0.5) * 0.09;
      case 7: s = h2(x, y); return (vn(x * 0.2, y * 0.2) - 0.5) * 0.13 + (s > 0.94 ? 0.11 : s < 0.06 ? -0.09 : 0);
      case 8: return Math.sin(x * 0.55 + y * 0.95 + vn(x * 0.11, y * 0.11) * 7) * 0.09;
      case 9: return (h2(x, y) > 0.9 ? -0.05 : 0) + (vn(x * 0.1, y * 0.1) - 0.5) * 0.05;
    }
    return 0;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function paint(m, v, x, y) {
    if (typeof m === "number") return m;
    if (m.t) v += tex(m.t, x, y);
    const i = ((0.5 + (v - 0.5) * m.k + m.b) * 23 + B4[((y & 3) << 2) | (x & 3)] / 16) | 0;
    return m.r[i < 0 ? 0 : i > 23 ? 23 : i];
  }
  const lt = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24;

  function grow(a, b, c, d) {
    if (a < cur.x0) cur.x0 = a;
    if (b < cur.y0) cur.y0 = b;
    if (c > cur.x1) cur.x1 = c;
    if (d > cur.y1) cur.y1 = d;
  }
  // 設計座標の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX) * Z)), xb = Math.min(SIZE - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, Math.floor((y0 + OY) * Z)), yb = Math.min(SIZE - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * SIZE + x] = c;
      }
    }
    grow(xa, ya, xb, yb);
  }
  function ell(cx, cy, rx, ry, m, a = 0) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  function ring(cx, cy, rx, ry, th, m, a = 0) {
    const inner = 1 - th / Math.min(rx, ry), mid = (1 + inner) / 2, half = (1 - inner) / 2;
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e >= 1 || e < inner || !e) return 0;
      const s = (e - mid) / half;
      return paint(m, lt(nx / e * s, ny / e * s, Math.sqrt(1 - s * s)) + a, x, y);
    });
  }
  // 太さの変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, m, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t;
      const nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      return d > 1 ? 0 : paint(m, lt(nx, ny, Math.sqrt(1 - d)) + a, x, y);
    });
  }
  // 面取りつき多角形
  function poly(p, m, a = 0, bev = 1.8) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        const ex = xi - xj, ey = yi - yj, t = clamp(((lx - xj) * ex + (ly - yj) * ey) / (ex * ex + ey * ey || 1));
        const qx = xj + t * ex - lx, qy = yj + t * ey - ly, d = qx * qx + qy * qy;
        if (d < best) { best = d; bx = qx; by = qy; }
      }
      if (!inside) return 0;
      let v = 0.6 + a - 0.18 * (lx - mx) / w - 0.24 * (ly - my) / h;
      const d = Math.sqrt(best);
      if (d < bev && d > 0) v += 0.28 * (-0.6 * bx - 0.8 * by) / d * (1 - d / bev);
      return paint(m, v, x, y);
    });
  }
  // 連続座標の角箱（面取りつき）
  function box(x0, y0, x1, y1, m, a = 0, bev = 1.6) {
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      if (lx < x0 || lx > x1 || ly < y0 || ly > y1) return 0;
      let v = 0.62 + a - 0.16 * ((lx - x0) / w - 0.5) - 0.22 * ((ly - y0) / h - 0.5);
      if (ly - y0 < bev) v += 0.2;
      else if (y1 - ly < bev) v -= 0.22;
      else if (lx - x0 < bev) v += 0.12;
      else if (x1 - lx < bev) v -= 0.16;
      return paint(m, v, x, y);
    });
  }
  const rect = (x, y, w, h, m, a, bev = 0.8) => box(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, m, a, bev);

  function put(x, y, c) {
    if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) return;
    cur.d[y * SIZE + x] = c;
    grow(x, y, x, y);
  }
  const PX = x => Math.floor((x + OX) * Z), PY = y => Math.floor((y + OY) * Z);
  function line(x0, y0, x1, y1, c, th = 1) {
    const ax = PX(x0), ay = PY(y0), bx = PX(x1), by = PY(y1);
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      for (let i = 0; i < th; i++) for (let j = 0; j < th; j++) put(x + i, y + j, c);
    }
  }
  // 画素単位の小さな点
  function dot(x, y, c, w = 2, h = 2) {
    const ax = PX(x) - (w >> 1), ay = PY(y) - (h >> 1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ax + i, ay + j, c);
  }
  function spark(x, y, r, c = hex("ffe27a"), c2 = W) {
    const cx = PX(x), cy = PY(y), n = Math.round(r * Z) + 1;
    put(cx, cy, c2);
    for (let k = 1; k <= n; k++) {
      const q = k > n * 0.55 ? c : c2;
      put(cx - k, cy, q); put(cx + k, cy, q); put(cx, cy - k, q); put(cx, cy + k, q);
    }
    if (n > 3) for (let k = 1; k <= 2; k++) { put(cx - k, cy - k, c); put(cx + k, cy - k, c); put(cx - k, cy + k, c); put(cx + k, cy + k, c); }
  }
  // 別レイヤーに描き、色味を暗くした輪郭をつけて重ねる
  function part(fn) {
    const prev = cur, s = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = s; fn(); cur = prev; depth--;
    if (s.x1 < 0) return;
    const xa = Math.max(1, s.x0 - 1), xb = Math.min(SIZE - 2, s.x1 + 1), ya = Math.max(1, s.y0 - 1), yb = Math.min(SIZE - 2, s.y1 + 1);
    const sd = s.d, pd = cur.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa, i = y * SIZE + xa; x <= xb; x++, i++) {
        let c = sd[i];
        if (!c) {
          let k = 0.2, n = sd[i - SIZE];
          if (!n) { k = 0.25; n = sd[i - 1] || sd[i + 1]; }
          if (!n) { k = 0.32; n = sd[i + SIZE]; }
          if (!n) continue;
          c = (0xff000000 | ((30 + ((n >> 16) & 255) * k) << 16) | ((12 + ((n >> 8) & 255) * k * 0.9) << 8) | (22 + (n & 255) * k)) >>> 0;
        }
        pd[i] = c;
      }
    }
    for (let y = s.y0; y <= s.y1; y++) sd.fill(0, y * SIZE + s.x0, y * SIZE + s.x1 + 1);
    s.x0 = s.y0 = SIZE; s.x1 = s.y1 = -1;
    grow(xa, ya, xb, yb);
  }
  // 静止部品を作り置きする
  function mk(fn) {
    const t = newLayer(), prev = cur;
    cur = t; part(fn); cur = prev;
    const w = Math.max(0, t.x1 - t.x0 + 1), h = Math.max(0, t.y1 - t.y0 + 1), d = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) d.set(t.d.subarray((t.y0 + j) * SIZE + t.x0, (t.y0 + j) * SIZE + t.x0 + w), j * w);
    return { x: t.x0, y: t.y0, w, h, d };
  }
  function stamp(L, dx = 0, dy = 0) {
    const ox = L.x + Math.round(dx * Z), oy = L.y + Math.round(dy * Z);
    for (let j = 0; j < L.h; j++) {
      for (let i = 0; i < L.w; i++) {
        const c = L.d[j * L.w + i];
        if (c) put(ox + i, oy + j, c);
      }
    }
  }
  // 支点(cx,cy)まわりに回転・拡大縮小して重ねる
  function blit(L, a, cx, cy, dx = 0, dy = 0, sx = 1, sy = 1) {
    const px = (cx + OX) * Z, py = (cy + OY) * Z, tx = Math.round(dx * Z), ty = Math.round(dy * Z), ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (let k = 0; k < 4; k++) {
      const u = (L.x + (k & 1 ? L.w : 0) - px) * sx, v = (L.y + (k & 2 ? L.h : 0) - py) * sy;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SIZE - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SIZE - 2, Math.ceil(x1)); x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const i = Math.floor(px + (u * ca + v * sa) / sx) - L.x, j = Math.floor(py + (v * ca - u * sa) / sy) - L.y;
        if (i < 0 || j < 0 || i >= L.w || j >= L.h) continue;
        const c = L.d[j * L.w + i];
        if (c) put(x, y, c);
      }
    }
  }

  const plaster = M(C.wood, 1, -0.02), roofM = M(C.ink, 0, 0.02), stoneM = M("2a2440 453a5a 685c7c 8c80a0 b0a6c0", 5),
    cartM = M(C.gray, 6), meat = M(C.wood, 7), smokeM = M("a89aa8 ccc0c8 e6dce0 faf4f4");
  const sky = [[6, "4c2c78"], [13, "7d52b8"], [19, "df5c8c"], [25, "ff94b4"], [31, "ffa62e"], [37, "ffcb3d"], [43, "ffcb3d"]].map(q => [q[0], hex(q[1])]);
  const street = mk(() => {
    part(() => {
      shape(20, 6, 48, 42, (x, y, X, Y) => {
        const t = (y - 6) / 36, l = 20 + t * 5, r = 48 - t * 5;
        if (y < 6 || x < l || x > r) return 0;
        const v = y + (B4[((Y & 3) << 2) | (X & 3)] / 16 - 0.5) * 6 + (vn(X * 0.05, Y * 0.22) - 0.5) * 5;
        let i = 0;
        while (i < 5 && v > sky[i + 1][0]) i++;
        return sky[i][1];
      });
      for (const [x, y, rx] of [[27, 17, 5], [40, 23, 5], [33, 29, 4]]) ell(x, y, rx, 1.1, pink, 0.06);
      poly([[24, 42], [24, 34], [29, 34], [29, 37], [33, 37], [33, 32], [38, 32], [38, 36], [44, 35], [44, 42]], roofM, -0.12, 0.8);
      for (const [x, y] of [[26, 37], [35, 35], [41, 39], [31, 40]]) box(x - 0.5, y - 0.5, x + 0.8, y + 1, gold, 0.1, 0.2);
    });
    part(() => {
      shape(6, 42, 62, 63, (x, y, X, Y) => {
        const t = (y - 42) / 21;
        if (y < 42 || y > 63 || x < 25 - t * 19 || x > 43 + t * 19) return 0;
        const row = Math.floor(Math.sqrt(y - 42) * 1.9), top = Math.pow(row / 1.9, 2) + 42;
        const u = (x - 34) / (9 + t * 19) * 4.5 + (row & 1) * 0.5, c = u - Math.floor(u);
        if (y - top < 0.5 || c < 0.07) return col(stoneM, 0.12);
        return paint(stoneM, 0.42 + t * 0.2 - Math.abs(x - 34) * 0.006 + (y - top < 1.4 ? 0.22 : 0) + (h2(Math.floor(u) + 9, row) - 0.5) * 0.3 + Math.max(0, 1 - Math.abs(x - 34) / 9) * 0.12, X, Y);
      });
    });
    for (const m of [false, true]) {
      const X_ = x => m ? 68 - x : x;
      part(() => {
        poly([[X_(4), 8], [X_(25), 20], [X_(25), 43], [X_(4), 62]], plaster, m ? -0.14 : -0.06, 1.2);
        poly([[X_(4), 30], [X_(20), 34], [X_(20), 47], [X_(4), 59]], M(C.orange, 0, m ? 0.02 : 0.1), 0, 1);
        for (const x of [8, 13, 18]) line(X_(x), 33, X_(x), 52 - x * 0.3, col(wood, 0.16), 2);
        line(X_(4), 44, X_(20), 41, col(wood, 0.22), 2);
        poly([[X_(3), 5], [X_(27), 19], [X_(27), 23], [X_(3), 13]], roofM, 0.04, 1);
        line(X_(3), 5.4, X_(27), 19.4, col(dark, 0.85));
        for (let x = 6; x <= 25; x += 3) line(X_(x), 6.8 + x * 0.58, X_(x), 10.6 + x * 0.52, col(dark, 0.12), 2);
        line(X_(23), 24, X_(23), 44, col(wood, 0.12), 2);
      });
    }
    part(() => {
      box(45.5, 51.5, 62, 61, cartM, -0.1, 1.2);
      line(46, 57.5, 61, 57.5, col(gray, 0.2));
      for (let x = 48; x < 60; x += 4) { line(x, 48, x + 1.3, 53, col(wood, 0.88)); ell(x, 49, 1.8, 1.6, meat, 0.04); ell(x + 1, 52, 1.8, 1.4, meat); }
    });
  });
  const curtain = [false, true].map(m => [-1, 0, 1].map(s => mk(() => {
    const X_ = x => m ? 68 - x : x;
    part(() => {
      poly([[X_(4), 26], [X_(21), 31], [X_(21), 40 + s], [X_(4), 39 - s]], M(m ? C.blue : C.red, 3, -0.04), 0, 1);
      for (const x of [9, 15]) line(X_(x), 30 + x * 0.2, X_(x), 41, col(dark, 0.1), 2);
      for (const x of [6, 12, 18]) line(X_(x), 30 + x * 0.2, X_(x), 37.5 + x * 0.05, col(m ? blue : red, 0.28));
      ell(X_(12), 34.4, 2, 2, cream); ell(X_(12), 34.4, 0.8, 0.8, col(m ? blue : red, 0.3));
      line(X_(4), 26, X_(21), 31, col(m ? blue : red, 0.82), 2);
    });
  })));
  const lantern = r => [0, 1, 2].map(fl => mk(() => {
    const b = [-0.1, 0, 0.1][fl];
    part(() => {
      shape(20 - r, 20 - r * 1.2, 20 + r, 20 + r * 1.2, (x, y, X, Y) => {
        const nx = (x - 20) / r, ny = (y - 20) / (r * 1.2), d = nx * nx + ny * ny;
        if (d >= 1) return 0;
        let v = 0.34 + 0.42 * Math.sqrt(1 - d) - 0.1 * nx + Math.max(0, 1 - d * 2.6) * 0.3 + b;
        if (r > 3 && (y - 20 + r * 1.2 + nx * nx * 1.2) % 2 < 0.5) v -= 0.13;
        return paint(red, v, X, Y);
      });
      box(20 - r * 0.6, 20 - r * 1.4, 20 + r * 0.6, 20 - r * 1.02, dark, 0.1, 0.4);
      box(20 - r * 0.6, 20 + r * 1.02, 20 + r * 0.6, 20 + r * 1.4, dark, 0.1, 0.4);
      ell(20, 20, r * 0.3, r * 0.52, col(gold, 0.55 + fl * 0.12));
      ell(20, 20 + r * 0.1, r * 0.15, r * 0.26, col(gold, 0.82 + fl * 0.09));
    });
  }));
  const big = lantern(5.6), mid = lantern(3.4), small = lantern(2.4);
  function scene(f) {
    stamp(street);
    const sw = x => Math.round(Math.sin(f * Math.PI / 12 + x / 5));
    stamp(curtain[0][sw(21) + 1]); stamp(curtain[1][sw(13) + 1]);
    const lamp = (set, x, y, r, off) => {
      const fl = [2, 2, 1, 2, 0, 1, 2, 2][Math.floor((f + off) / 3) % 8];
      const dx = Math.round(Math.sin(f * Math.PI / 24 + off) * 0.8);
      line(x, y - r - 3, x + dx, y - r * 1.2, col(wood, 0.12), 2);
      stamp(set[fl], x + dx - 20, y - 20);
    };
    lamp(small, 28, 27, 2.4, 5); lamp(small, 40, 27, 2.4, 11);
    lamp(mid, 21, 24, 3.4, 9); lamp(mid, 47, 24, 3.4, 2);
    lamp(big, 11, 22, 5.6, 0); lamp(big, 57, 22, 5.6, 13);
    for (let x = 48; x < 61; x += 2) dot(x, 55, (x + f) % 6 < 3 ? col(orange, 0.55) : col(gold, 0.65), 3, 3);
    for (let n = 0; n < 6; n++) {
      const k = (f + n * 8) % 48;
      const y = 46 - k * 0.55, x = 52 - k * 0.3 + Math.sin(k / 5 + n) * 3;
      const r = 1 + k / 16;
      shape(x - r, y - r, x + r, y + r, (px, py, X, Y) => {
        const d = Math.hypot(px - x, (py - y) * 1.2) / r;
        if (d >= 1 || (k >= 30 && (X + Y) & 1) || (k >= 40 && (X & 1))) return 0;
        return paint(smokeM, (k < 20 ? 0.8 : 0.55) - (py - y) / r * 0.3 - d * 0.15, X, Y);
      });
    }
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lantern_alley_hi;
}
]);
