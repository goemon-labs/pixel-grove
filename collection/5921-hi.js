window.pixelBatch("5921-hi",[
function(){
const bubble_platform_hi = (() => {
  // ぷかぷか浮かぶ泡の足場　12fps・48コマ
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

  const bird = M(C.gold, 8, 0.06);
  const iris = [col(blue, 0.66), col(teal, 0.72), col(blue, 0.88), col(gold, 0.8), col(pink, 0.85), col(pink, 0.62), col(purple, 0.75), col(blue, 0.66)];
  const film = [col(blue, 0.82), col(teal, 0.85), col(purple, 0.9), col(pink, 0.8)];
  function bubble(x, y, rx, ry, f) {
    const R = rx + 1;
    shape(x - R, y - ry - 1, x + R, y + ry + 1, (px, py, X, Y) => {
      const nx = (px - x) / rx, ny = (py - y) / ry, e = Math.sqrt(nx * nx + ny * ny);
      const eo = Math.hypot((px - x) / R, (py - y) / (ry + 1));
      if (eo >= 1) return 0;
      if (e >= 0.985) return col(blue, 0.44);
      const rim = 1 - 2.6 / rx;
      const q = Math.atan2(ny, nx) / TAU + 1 + f / 48;
      const k = q * 8 + (e - rim) * 9 + vn(X * 0.08, Y * 0.08) * 1.6;
      if (e > rim) {
        const i = Math.floor(k) % 8;
        return e < rim + 0.05 && (X + Y) & 1 ? 0 : iris[i];
      }
      const n = vn(X * 0.07 + f / 6, Y * 0.07) + vn(X * 0.17, Y * 0.17) * 0.4;
      if (e > rim - 0.14) return (X + Y) & 1 ? iris[Math.floor(k) % 8] : 0;
      if (n > 0.8 && (X & 1) && (Y & 1)) return film[Math.floor(n * 9) % 4];
      return 0;
    });
    ring(x, y, rx - 3.6, ry - 3.1, 0.8, col(blue, 0.93));
    seg(x - rx * 0.56, y - ry * 0.24, x - rx * 0.26, y - ry * 0.58, 1.3, 1.3, W);
    ell(x - rx * 0.63, y + 1, 0.9, 1.1, W);
    ell(x + rx * 0.46, y + ry * 0.46, 1.2, 0.9, W);
  }
  const chick = [0, 1].map(sq => mk(() => {
    part(() => {
      ell(20, 20, 6.5, 6 - sq, bird);
      ell(20, 22.4, 4, 2.6, M(C.gold, 8, 0.2));
      poly([[25, 19], [30.2, 21], [25, 23]], orange, 0.1, 0.8);
      line(19, 12 + sq, 21, 14.5 + sq, col(gold, 0.55), 2); line(21.4, 12.6 + sq, 21, 14.5 + sq, col(gold, 0.75));
    });
    line(25.4, 21, 29, 21.2, col(orange, 0.2));
    ell(22, 18, 1.1, 1.8, K); dot(21.7, 17.2, W); ell(22.4, 21.6, 1.4, 0.8, col(pink, 0.6));
  }));
  function scene(f) {
    const ph = f * TAU / 48;
    const j = (f % 24) / 24;
    const air = j < 0.25 ? 0 : Math.sin((j - 0.25) / 0.75 * Math.PI);
    const press = j < 0.25 ? Math.sin(j / 0.25 * Math.PI) : 0;
    const by = 48 + press * 4;
    bubble(18, by + Math.sin(ph), 15 + press * 1.5, 12 - press * 2.5, f);
    bubble(51, 39 + Math.sin(ph + 2) * 2, 13, 12, f + 16);
    const cx = 33, cy = 14 + Math.sin(ph + 4) * 1.5;
    if (f < 26) bubble(cx, cy, 11, 10, f + 32);
    else if (f < 32) {
      const d = f - 26;
      for (let n = 0; n < 10; n++) {
        const a = n * Math.PI / 5, r = 10 + d * 1.4, l = 2.5 - d * 0.3;
        seg(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85, cx + Math.cos(a) * (r + l), cy + Math.sin(a) * (r + l) * 0.85, 0.8, 0.8, n % 2 ? blue : pink, 0.12);
        dot(cx + Math.cos(a + 0.3) * (r - 1), cy + Math.sin(a + 0.3) * (r - 1) * 0.85, col(blue, 0.9));
      }
      if (d < 3) spark(cx, cy, 5 - d, col(blue, 0.7), W);
    } else if (f >= 36) {
      const s = ease(f, 36, 47);
      bubble(cx, cy, 4 + 7 * s, 3.5 + 6.5 * s, f + 32);
    } else spark(cx, cy, 2, col(blue, 0.7), W);
    const x = 18, y = by - (12 - press * 2.5) - 5 - air * 9;
    part(() => { seg(x - 5, y, x - 9.4, y - 1 - air * 3, 2.2, 1, M(C.gold, 8, -0.04)); });
    stamp(chick[press > 0.5 ? 1 : 0], x - 20, y - 20);
    part(() => { seg(x - 3.6, y, x - 0.5, y + 1.5 - air * 3, 2, 1, M(C.gold, 8, -0.08)); });
    for (const lx of [x - 2, x + 2]) { line(lx, y + 6 - press, lx, y + 7.4 - press, col(orange, 0.45), 2); line(lx, y + 7.4 - press, lx + 1.2, y + 7.4 - press, col(orange, 0.55)); }
    for (let n = 0; n < 3; n++) {
      const k = (f + n * 16) % 48;
      const px = [39, 62, 34][n] + Math.sin(k / 6) * 2, py = 62 - k * 0.45;
      ring(px, py, 2.6, 2.6, 0.9, blue, 0.14); dot(px - 1, py - 1, W);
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
return bubble_platform_hi;
},
function(){
const ship_figurehead_hi = (() => {
  // 船首の女神像　12fps・48コマ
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

  const plank = M(C.wood, 1, -0.02), gild = M(C.gold, 6, 0.02), hairM = M(C.gold, 8, -0.04), gown = M(C.blue, 3, 0.02),
    face = M(C.skin, 0, 0.1), foam = M("1d2a5e 2a52a0 3d86d6 72bdf2 c4ecff ffffff");
  const prow = mk(() => {
    part(() => {
      poly([[3, 27], [14, 29], [24, 34], [36, 38], [44, 37], [38, 46], [30, 56], [22, 62], [3, 62]], plank, 0.02, 1.8);
      shape(3, 28, 44, 62, (x, y, X, Y) => {
        if (!cur.d[Y * SIZE + X]) return 0;
        const v = (y - x * 0.18 + 70) % 7;
        if (v < 0.55) return col(wood, 0.08);
        if (v < 1.1) return col(wood, 0.68);
        return 0;
      });
    });
    part(() => { seg(3, 27, 15, 29, 1.8, 1.8, gild); seg(15, 29, 36, 39, 1.8, 1.8, gild); });
    line(3, 26.2, 15, 28.2, col(gold, 0.95)); line(15, 28.2, 35, 38.2, col(gold, 0.95));
    for (const [x, y] of [[8, 40], [17, 45]]) part(() => { ell(x, y, 3.6, 3.6, gild); ell(x, y, 2.1, 2.1, M(C.blue, 0, -0.18)); dot(x - 0.8, y - 0.8, col(blue, 0.85)); });
    part(() => { seg(30, 36, 62, 27, 2, 1, M(C.wood, 1, 0.04)); });
    line(34, 34.4, 60, 27, col(wood, 0.8));
    part(() => {
      ring(35, 44, 6, 6, 2.4, gild); ell(35, 44, 1.8, 1.8, gild, 0.08); seg(29, 45, 24, 56, 1.4, 0.8, gild, -0.08);
      ring(35, 44, 3.6, 3.6, 0.7, col(gold, 0.3));
    });
  });
  const statue = mk(() => {
    part(() => {
      poly([[42, 22], [52, 24], [50, 32], [44, 42], [39, 46], [30, 40], [34, 32]], gown, 0.02, 2);
      for (const [x0, y0, x1, y1] of [[40, 32, 35, 40], [45, 33, 40, 44], [47, 30, 45, 38]]) { line(x0, y0, x1, y1, col(blue, 0.22), 2); line(x0 + 1.2, y0, x1 + 1.2, y1, col(blue, 0.78)); }
      for (const [x, y] of [[38, 37], [43, 36], [36, 40]]) dot(x, y, col(gold, 0.75));
    });
    line(30, 40, 39, 46, col(gold, 0.6), 2); line(31, 39, 39, 45, col(gold, 0.9)); line(39, 46, 44, 42, col(gold, 0.55), 2);
    line(43, 32, 49, 31, col(gold, 0.75), 2); line(43, 33.3, 49, 32.3, col(gold, 0.35));
    part(() => { seg(47, 22, 48, 27, 3.6, 3.4, gown, 0.05); });
    line(44, 23, 48, 26, col(gold, 0.7), 2); line(48, 26, 51, 23, col(gold, 0.7), 2); ell(48, 26.6, 1, 1.2, red, 0.1);
    part(() => { seg(45, 25, 39, 31, 2.2, 1.8, face); seg(39, 31, 33, 33, 1.8, 1.4, face); });
    ring(39, 31, 2.4, 2.4, 1, gild);
    part(() => {
      ell(49, 16, 6.5, 7, face);
      poly([[41, 15], [43, 8], [50, 7], [56, 11], [56, 15], [51, 11], [46, 13], [44, 20]], hairM, 0.08, 1.4);
      line(44, 12, 49, 9, col(gold, 0.92)); line(45, 14, 48, 11.6, col(gold, 0.4)); line(52, 9.6, 55, 12.6, col(gold, 0.9));
    });
    line(50.6, 14.6, 53.4, 14.6, col(wood, 0.45)); ell(52, 16.3, 1.1, 0.9, col(blue, 0.25)); dot(51.6, 15.9, W, 1, 1);
    dot(53.6, 18, col(skin, 0.35), 2, 3); ell(51, 19, 1.4, 0.9, col(pink, 0.6)); line(52.6, 21, 54.2, 21, col(red, 0.45), 2);
    line(44, 10, 53, 9, col(gold, 0.3), 2); ell(50, 8, 1.6, 1.6, blue, 0.15); dot(49.4, 7.4, W);
  });
  function scene(f) {
    const ph = f * TAU / 48;
    const wind = Math.sin(ph * 2);
    stamp(prow);
    part(() => {
      seg(43, 15, 32, 17 + wind * 1.5, 5.5, 4, hairM, -0.05);
      seg(32, 17 + wind * 1.5, 22, 15 - wind * 2, 4, 1, hairM, -0.05);
      seg(41, 18, 31, 24 + wind, 4, 2.5, hairM, 0.06);
      seg(31, 24 + wind, 23, 23 + wind * 2.5, 2.5, 0.8, hairM, 0.06);
      line(39, 13.4, 28, 16 + wind, col(gold, 0.92)); line(28, 16 + wind, 23, 15 - wind * 1.6, col(gold, 0.85));
      line(38, 20, 30, 23 + wind, col(gold, 0.95)); line(40, 16.4, 30, 19 + wind * 1.2, col(gold, 0.32));
    });
    stamp(statue);
    part(() => {
      shape(2.5, 54, 62.5, 63.5, (x, y, X, Y) => {
        const top = 58 + Math.sin(x / 4.5 - ph * 3) * 2 - Math.max(0, 1 - Math.abs(x - 31) / 8) * 3.4;
        const d = y - top;
        if (d < 0) return 0;
        const n = vn(X * 0.14 - f * 0.5, Y * 0.3);
        if (d < 1.2) return paint(foam, 0.9 + (n - 0.5) * 0.3, X, Y);
        return paint(foam, 0.62 - d * 0.075 + (n > 0.7 ? 0.24 : 0) + (n - 0.5) * 0.2, X, Y);
      });
    });
    for (let n = 0; n < 11; n++) {
      const k = (f + n * 7) % 16;
      const dir = n % 2 ? 1 : -0.6;
      const x = 32 + dir * (k * (0.9 + (n % 3) * 0.45)) + (n % 4);
      const y = 57 - k * (2 - (n % 3) * 0.3) + k * k * 0.11;
      const r = k < 9 ? 1.1 : 0.6;
      ell(x, y, r, r * 1.25, foam, n % 3 ? 0.12 : 0.24);
      if (k < 9) dot(x - 0.3, y - 0.4, W, 1, 1);
    }
    if (f % 24 < 8) spark(36, 41, f % 24 < 4 ? 3 : 1, col(gold, 0.55), W);
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ship_figurehead_hi;
},
function(){
const darbuka_hi = (() => {
  // 杯形太鼓ダラブッカ　12fps・48コマ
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

  const silver = M("22243a 454a6a 737c9c a8b2cc d8e0f0 ffffff", 6), brass = M(C.gold, 6), head_ = M("9a7c5c c4a882 e4ceaa f6e8cc fffaea", 9, 0.02),
    hand = M(C.skin, 0, 0.06), cuff = M(C.blue, 3), shellX = M(C.teal, 0, -0.06);
  const prof = y => y < 34 ? 19 - Math.pow((y - 24) / 10, 2) * 2 : y < 44 ? 17 - (y - 34) * 0.95 : y < 52 ? 7.5 : 7.5 + (y - 52) * 0.85;
  const band_ = (y, r) => {
    shape(31 - r, y - 0.5, 31 + r, y + 3, (x, yy, X, Y) => {
      const u = (x - 31) / r, d = yy - y - (1 - u * u) * 1.1;
      if (Math.abs(u) > 1 || d < -0.4 || d > 1.6) return 0;
      return paint(brass, 0.74 - u * u * 0.34 - u * 0.2 - (d > 0.9 ? 0.2 : 0) + (d < 0.1 ? 0.18 : 0) - (X % 4 === 0 ? 0.14 : 0), X, Y);
    });
  };
  const drum = mk(() => {
    part(() => {
      ell(31, 60.5, 15, 3.5, silver, -0.08);
      shape(11, 25.5, 51, 61, (x, y, X, Y) => {
        const r = prof(y), u = (x - 31) / r;
        if (y < 25.5 || Math.abs(u) > 1) return 0;
        let v = 0.58 - 0.34 * u * u - 0.16 * u + Math.pow(Math.max(0, 1 - Math.abs(u + 0.48) * 4), 2) * 0.4 + (u > 0.8 && u < 0.92 ? 0.16 : 0);
        const g = Math.asin(u) * 14, h = y * 1.1;
        if ((Math.abs(((g + h) % 5 + 5) % 5 - 2.5) > 2.2 || Math.abs(((g - h) % 5 + 5) % 5 - 2.5) > 2.2) && y < 58) v -= 0.1;
        return paint(silver, v, X, Y);
      });
    });
    band_(28, 19); band_(40, 11); band_(49.5, 7.8); band_(56.5, 12);
    part(() => { ell(31, 24, 20, 8, brass, -0.02); });
    part(() => { ell(31, 23, 18, 6.5, head_, 0.04); });
    ring(31, 23, 10.5, 3.8, 0.7, col(head_, 0.42));
    ring(31, 23, 6, 2.2, 0.5, col(head_, 0.55));
    for (let x = 14; x <= 48; x += 4.8) {
      const y = 24 + 7 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 31) / 20, 2)));
      ell(x, y - 0.4, 0.9, 0.9, silver, 0.1); dot(x, y - 0.4, col(gray, 0.15), 1, 1);
    }
  });
  const inlayX = [16, 24, 31, 38, 46];
  const art = [0, 1, 2].map(lit => mk(() => {
    inlayX.forEach((x, n) => {
      const on = n % 3 === lit;
      poly([[x - 3.2, 35], [x, 30.8], [x + 3.2, 35], [x, 39.2]], on ? M(C.teal, 0, 0.22) : shellX, 0, 1.4);
      poly([[x - 1.6, 35], [x, 32.9], [x + 1.6, 35], [x, 37.1]], on ? M(C.cream, 0, 0.14) : M(C.blue, 0, -0.1), 0, 0.7);
      dot(x, 35, col(on ? gold : teal, on ? 0.75 : 0.6));
    });
    for (let n = 0; n < 5; n++) { const x = 25 + n * 3 + (n > 2 ? 1 : 0); ell(x, 46, 1.1, 1.8, n % 3 === lit ? gold : red, n % 3 === lit ? 0.14 : -0.06); }
    for (let n = 0; n < 4; n++) {
      const on = n % 3 === lit;
      poly([[22 + n * 5, 55.6], [24 + n * 5, 52], [26 + n * 5, 55.6]], on ? M(C.gold, 0, 0.16) : M(C.red, 0, -0.04), 0, 0.8);
    }
    for (let x = 15; x < 48; x += 4) { const on = (x >> 2) % 3 === lit; ell(x, 31.4 - Math.pow((x - 31) / 19, 2) * 1.2, 0.9, 0.9, on ? W : col(gold, 0.35)); }
  }));
  function scene(f) {
    const lit = Math.floor(f / 4) % 3;
    stamp(drum);
    stamp(art[lit]);
    part(() => {
      seg(63, 6, 52, 9, 4.5, 3.6, cuff);
      line(53, 6, 54, 12, col(gold, 0.7), 2);
      ell(49, 11, 6, 5, hand);
    });
    const hit = Math.floor(f / 6) % 4;
    for (let n = 3; n >= 0; n--) {
      const k = (f - n * 2 + 48) % 8;
      const d = k < 2 ? 1 : k === 2 || k === 7 ? 0.5 : 0;
      const bx = 45 + n * 2.6, by = 10 + n * 1.4;
      const tx = 25 + n * 5.5, ty = 14 + d * 7 + n * 0.8;
      part(() => {
        const mx = (bx + tx) / 2, my = (by + ty) / 2 - 4;
        seg(bx, by, mx, my, 2.4, 2, hand);
        seg(mx, my, tx, ty, 2, 1.7, hand, 0.04);
        line(mx - 1, my + 0.4, mx + 0.6, my + 1.6, col(skin, 0.45));
        ell(tx, ty + 0.3, 0.9, 1, col(skin, 0.88));
      });
      if (k < 2) ring(tx, 23 + n * 0.3, 4 + k * 2, 2 + k, 0.7, col(gold, 0.55));
    }
    part(() => seg(50, 14, 43, 17 + (hit % 2), 2.4, 1.7, hand, -0.04));
    const note = (x, y, m) => {
      part(() => { ell(x, y, 2.1, 1.7, m, 0.06); seg(x + 1.6, y, x + 1.6, y - 6, 0.55, 0.55, m); seg(x + 1.6, y - 6, x + 4, y - 3.8, 1, 0.5, m, 0.1); });
    };
    note(7, 18 - (f % 24) / 3, purple);
    note(59, 40 - ((f + 12) % 24) / 3, pink);
    if (f % 6 < 3) { line(8, 27, 5, 25, col(gold, 0.55), 2); line(10, 33, 6, 34, col(gold, 0.55), 2); }
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return darbuka_hi;
},
function(){
const sushi_rice_robot_hi = (() => {
  // シャリ玉の成形ロボ　12fps・48コマ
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

  const bodyM = M("5c6080 9096b4 c0c6da e4e8f2 f8faff ffffff", 0, 0.03), lidM = M(C.blue, 0, 0.02), trim = M(C.gray, 6),
    glassM = M("5a86a8 8ab4cc b8dcea dcf2f8 f8ffff"), riceM = M("8a7c80 c0b4ae e4dcd0 f8f4e8 ffffff", 0, 0.06), dishM = M("56648c 8a96ba bac4dc e0e8f4 ffffff");
  const PX_ = 45, PY_ = 55, RX = 16, RY = 5.5;
  const grain = (x0, y0, x1, y1, step) => {
    for (let y = y0, r = 0; y < y1; y += step, r++) {
      for (let x = x0 + (r & 1) * step * 0.6; x < x1; x += step * 1.35) {
        const i = PY(y) * SIZE + PX(x);
        if (cur.d[i]) { const a = h2(x * 7 | 0, y * 7 | 0); line(x, y, x + 0.8, y + (a - 0.5) * 1.2, col(riceM, a > 0.5 ? 0.98 : 0.86)); dot(x + 0.5, y + 0.6, col(riceM, 0.42), 2, 1); }
      }
    }
  };
  const robot = mk(() => {
    part(() => {
      poly([[7, 24], [10, 21], [34, 21], [37, 24], [37, 60], [7, 60]], bodyM, 0.06, 2.6);
      line(31.5, 25, 31.5, 59, col(bodyM, 0.45));
      line(9, 52, 34, 52, col(bodyM, 0.35)); line(9, 53, 34, 53, W);
      for (let x = 12; x < 34; x += 3) { line(x, 55, x, 58, col(bodyM, 0.25), 2); }
    });
    part(() => { box(8.5, 59.5, 14.5, 62.5, trim, -0.24); box(28.5, 59.5, 34.5, 62.5, trim, -0.24); });
    part(() => {
      poly([[10, 6], [32, 6], [30, 20], [12, 20]], glassM, 0.06, 1.6);
      poly([[12.4, 11], [18, 9], [25, 12], [30.4, 10], [29.2, 19], [13.2, 19]], riceM, 0.02, 1);
      grain(12, 10, 30, 19, 2);
      line(13, 8, 14.4, 18, W, 2); line(16, 7.6, 16.4, 9, W);
    });
    part(() => { box(7.5, 2.5, 34.5, 6.8, lidM, 0.04, 1); box(17, 2.5, 25, 3.8, lidM, 0.2, 0.4); });
    part(() => { box(10.5, 19.5, 31.5, 23, trim, 0.06, 0.8); });
    part(() => { box(10.5, 27.5, 31.5, 38.5, M(C.blue, 0, -0.26), 0, 1); });
    line(12, 29, 20, 29, col(blue, 0.45));
    line(13, 35, 28, 35, col(blue, 0.45), 2);
    part(() => { ell(15, 45, 3.4, 3.4, red); ring(15, 45, 2.3, 2.3, 0.5, red, -0.2); dot(14, 44, W); });
    part(() => { ell(25, 45, 3.4, 3.4, green); ring(25, 45, 2.3, 2.3, 0.5, green, -0.2); dot(24, 44, W); });
    part(() => {
      poly([[35, 30], [51, 30], [53, 36], [53, 39], [39, 39], [35, 38]], bodyM, -0.02, 1.8);
      box(41.5, 38.5, 50.5, 40.5, trim, -0.22, 0.4);
      line(37, 32, 50, 32, W);
    });
    part(() => { ell(PX_, PY_ + 2, RX + 3, RY + 2.5, dishM, -0.14); ell(PX_, PY_, RX + 3, RY + 2, dishM, 0.06); });
    ring(PX_, PY_, RX - 3, RY - 1, 0.7, col(blue, 0.55));
  });
  const riceBall = sq => mk(() => {
    part(() => {
      ell(20, 20, 5.7 + sq, 4.1 - sq, riceM, 0.04);
      grain(15, 17.5, 25.5, 23.5, 1.7);
    });
  });
  const balls_ = { "-0.3": riceBall(-0.3), "0": riceBall(0), "1.2": riceBall(1.2) };
  function scene(f) {
    const c = f % 16;
    stamp(robot);
    for (let n = 0; n < 3; n++) {
      const on = Math.floor(f / 8) % 3 === n;
      box(12.5 + n * 6, 29.8, 16.5 + n * 6, 33, on ? M(C.teal, 0, 0.16) : M(C.teal, 0, -0.18), 0, 0.5);
    }
    line(13, 35, 13 + (c / 15) * 15, 35, col(lime, 0.75), 2);
    for (let n = 0; n < 6; n++) {
      const a = n * Math.PI / 3 + f * Math.PI / 24;
      ell(PX_ + Math.cos(a) * (RX + 0.8), PY_ + Math.sin(a) * (RY + 0.6), 1.2, 0.8, col(blue, 0.38));
    }
    const step = ease(c, 9, 16);
    const list = [];
    for (let k = 1; k <= 3; k++) {
      const a = -Math.PI / 2 + (k + step) * Math.PI / 2;
      list.push([PX_ + Math.cos(a) * 11, PY_ + Math.sin(a) * 4.5 - 2, "0"]);
    }
    if (c >= 7) {
      const ang = -Math.PI / 2 + step * Math.PI / 2;
      list.push([PX_ + Math.cos(ang) * 11, PY_ + Math.sin(ang) * 4.5 - 2, c < 9 ? "1.2" : "0"]);
    }
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, y, sq] of list) stamp(balls_[sq], x - 20, y - 20);
    if (c < 7) {
      const y = 41 + Math.max(0, c - 2) * Math.max(0, c - 2) * 0.36;
      stamp(balls_[c < 3 ? "-0.3" : "0"], 26, Math.min(48, y) - 20);
    }
    for (const [x0, off] of [[58, 0], [62, 16], [55, 30]]) {
      const k = (f + off) % 24;
      const y = 46 - k * 0.8;
      for (let n = 0; n < 7; n += 0.5) {
        if (k > 18 && Math.floor(n) % 2) continue;
        dot(x0 + Math.sin((n + k) / 2) * 1.6, y - n, col(gray, n < 3 ? 0.62 : 0.78), 2, 2);
      }
    }
    if (c >= 7 && c < 11) spark(54, 46, 11 - c, col(gold, 0.55), W);
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sushi_rice_robot_hi;
},
function(){
const light_box_hi = (() => {
  // 絵を写すトレース台　12fps・48コマ
  const S = 76, N = 48, PX0 = 1, PY0 = 8;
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

  const frameM = M("2a2e48 4a5274 7a84a4 aab4cc d8deec ffffff", 6, 0.04), paper = M("a8a4b4 d0ccd4 e8e6e8 f8f6f2 ffffff", 9, 0.02),
    pencil = M(C.gold, 0, 0.02), woodP = M(C.wood, 2, 0.14), lightM = M("72bdf2 a8dcfa d4f2ff eefcff ffffff");
  const desk = mk(() => {
    part(() => {
      poly([[4, 53], [64, 53], [62, 58], [6, 58]], frameM, -0.14, 1);
      poly([[13, 14], [55, 14], [64, 53], [4, 53]], frameM, 0.14, 2);
    });
    line(5, 53.4, 63, 53.4, col(frameM, 0.95), 2);
    box(31.5, 54.5, 36.5, 56.8, M(C.blue, 0, 0.1), 0, 0.5); dot(33, 55.4, W, 3, 2);
    for (let x = 9; x < 16; x += 2) dot(x, 55.6, col(gray, 0.15), 2, 2);
  });
  const panel = [0, 1].map(p => mk(() => {
    shape(8, 16, 60, 50.5, (x, y, X, Y) => {
      const t = (y - 16) / 34;
      if (y < 16 || y > 50 || x < 15 - t * 7 || x > 53 + t * 7) return 0;
      const d = Math.hypot((x - 34) / 30, (y - 33) / 22);
      return paint(lightM, 0.95 - d * (p ? 0.5 : 0.68) + (p ? 0.08 : 0), X, Y);
    });
    line(8, 50.2, 60, 50.2, W); line(15, 16, 8, 50, W);
  }));
  const sheet = mk(() => {
    part(() => { poly([[20, 19], [50, 19], [55, 47], [14, 47]], paper, 0.14, 0.9); });
    line(14.6, 46, 54.4, 46, col(paper, 0.55));
    shape(23, 22, 50, 44, (x, y, X, Y) => {
      const t = (y - 23) / 20;
      if (y < 23 || y > 43 || x < 24 - t * 4 || x > 46 + t * 3) return 0;
      return Math.hypot((x - 34.5) / 13, (y - 33) / 11) < 0.9 ? W : paint(paper, 0.92, X, Y);
    });
  });
  const strokes = [
    [[26, 37], [25, 31], [26, 23], [31, 27], [36, 26], [40, 27], [45, 23], [45, 31], [44, 37], [40, 42], [30, 42], [26, 37]],
    [[30, 33], [31, 31], [32, 33]], [[38, 33], [39, 31], [40, 33]], [[34, 35], [36, 35], [35, 37], [34, 35]],
    [[35, 37], [33, 39], [31, 38]], [[35, 37], [37, 39], [39, 38]], [[29, 36], [20, 35]], [[41, 36], [50, 35]]
  ];
  // 下絵の画素列と筆順の長さを作り置き
  const path = [];
  let total = 0;
  for (const s of strokes) {
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(len * 3);
      for (let k = 0; k <= n; k++) path.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, total + len * k / n, k]);
      total += len;
    }
  }
  const pen = mk(() => {
    part(() => {
      seg(24, 40, 34, 27, 2.8, 2.8, pencil);
      line(24.4, 39, 33.4, 27.2, col(gold, 0.95)); line(25.8, 40.8, 35, 28.6, col(gold, 0.25));
      line(25, 40, 34, 28, col(gold, 0.45));
      poly([[20, 45], [22, 38], [27, 42]], woodP, 0.06, 1);
      poly([[20, 45], [21, 41.6], [23.2, 43.2]], dark, 0.1, 0.5);
      seg(34, 27, 35.4, 25.2, 2.8, 2.8, gray, 0.08);
      line(32.6, 25.2, 36.4, 28.2, col(gray, 0.3));
      seg(36, 24.4, 36.6, 23.8, 2.6, 2.6, pink, 0.04);
    });
  });
  function scene(f) {
    const prog = ease(f, 2, 38);
    const fade = f >= 44 ? (f - 43) / 5 : 0;
    const pulse = f % 24 < 12;
    const ray = col(blue, 0.82), k0 = Math.floor(f / 4);
    for (let k = 0; k < 9; k++) if ((k + k0) % 2) line(14 + k * 5, 8.6, 14 + k * 5, 11.4, ray, 2);
    for (let k = 0; k < 6; k++) {
      const t = k / 6 + 0.05;
      if ((k + k0) % 2) {
        line(9 - t * 6, 18 + t * 34, 11.4 - t * 6, 18 + t * 34, ray, 2);
        line(59 + t * 6, 18 + t * 34, 56.6 + t * 6, 18 + t * 34, ray, 2);
      }
    }
    stamp(desk);
    stamp(panel[pulse ? 1 : 0]);
    stamp(sheet);
    let tip = [26, 37];
    for (const [x, y, at, k] of path) {
      if (at <= prog * total) {
        tip = [x, y];
        if (fade < 0.5) dot(x, y, col(dark, 0.45), 2, 2);
        else dot(x, y, col(gray, 0.6), 1, 1);
      } else if (k % 5 < 2) dot(x, y, col(blue, 0.7), 1, 1);
    }
    const back = ease(f, 38, 47);
    const px = tip[0] + (26 - tip[0]) * back + Math.sin(back * Math.PI) * 6;
    const py = tip[1] + (37 - tip[1]) * back - Math.sin(back * Math.PI) * 6;
    stamp(pen, px - 20, py - 45);
    if (f >= 36 && f < 44) spark(19, 22, f < 40 ? 3 : 2, col(blue, 0.7), W);
    if (f % 12 < 6) spark(57, 41, 2, col(blue, 0.6), W);
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return light_box_hi;
},
function(){
const hydrogen_station_hi = (() => {
  // 水素の充てんスタンド　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const AQUA = ramp("#1c3c86", "#2a70c0", "#46a8e4", "#86d8f8", "#dcfaff");
  const HOSE = ramp("#14141f", "#2e3048", "#4a5070", "#707896");
  const HOSEON = ramp("#2a5a9a", "#46a8e4", "#a8eaff", "#ffffff");
  const NOZ = ramp("#3c4060", "#6f7796", "#aab4ca", "#eef4ff");
  function scene(f, t, ph) {
    keep("body", () => {
      B(6, 56, 57, 6, DARK, 1, { b: 0.05, m: mottle(1.4, 0.2) });
      for (let x = 8; x < 60; x += 5) P([[x, 61.2], [x + 2, 61.2], [x + 4.4, 58.6], [x + 2.4, 58.6]], GOLD, { v: 0.55, e: 0.5 });
      part(() => {
        E(50, 21, 10.2, 8, METAL, { s: 0.25 });
        CY(40, 20.5, 21, 32.5, METAL, { m: brushed(0.1, true) });
        E(50, 52, 10.2, 4, METAL, { b: -0.2 });
        L(40, 21, 60, 21, hx("#7f88a6"));
        for (const y of [26, 45]) { CY(40, y, 21, 3.4, BLUE); L(40, y - 0.5, 60, y - 0.5, hx("#56b8f0")); }
        for (const y of [23.5, 31.5, 42.5, 50.5]) for (let x = 42; x < 60; x += 4) { D(x, y, 0.45, hx("#565b7c")); D(x - 0.3, y - 0.4, 0.3, hx("#ffffff")); }
        E(50, 36.5, 6, 6, METAL, { b: -0.12 });
        E(50, 36.5, 4.4, 4.4, AQUA, { s: 0.3 });
        P([[50, 33.5], [52.2, 37], [50, 39.6], [47.8, 37]], AQUA, { v: 0.85, e: 0.7 });
        D(48.2, 34.6, 0.8, hx("#ffffff"));
      });
      part(() => { CY(47, 8.5, 7, 5, METAL, { b: -0.12 }); B(45, 7, 11, 2.6, METAL, 1); E(50.5, 6.5, 2, 1.2, RED); });
      part(() => {
        B(8, 17, 23, 40, AQUA, 3, { b: -0.02, m: brushed(0.07, true) });
        B(6, 12, 27, 7, BLUE, 3, { b: 0.04 });
        L(9, 14, 29, 14, hx("#c6f2ff"));
        for (const x of [8.5, 30]) for (const y of [20, 54]) D(x, y, 0.7, hx("#dcfaff"));
        for (let x = 12; x < 28; x += 2.5) L(x, 54, x, 55.8, hx("#1c3c86"));
      });
      part(() => { B(11, 21, 17, 25, DARK, 2); L(12.5, 23, 18, 23, hx("#98a2bf")); L(12.5, 23, 12.5, 28, hx("#98a2bf")); });
      part(() => B(10.5, 48.5, 18, 3.4, DARK, 1));
    });
    const level = Math.min(4, Math.floor(t * 6));
    [[19.5, 41.5, 3.4], [15.8, 35.6, 2.5], [22.4, 32, 3], [17.6, 25.8, 2.6]].forEach((s, k) => {
      const on = k < level;
      keep("bub" + k + on, () => {
        E(s[0], s[1], s[2], s[2], on ? HOSEON : DARK, { b: on ? 0.05 : -0.05, s: 0.3 });
        if (on) { D(s[0] - s[2] * 0.4, s[1] - s[2] * 0.4, s[2] * 0.22, hx("#ffffff")); D(s[0] + s[2] * 0.45, s[1] + s[2] * 0.45, 0.4, hx("#dcfaff")); }
      });
    });
    for (let k = 0; k < 4; k++) R(12.5 + k * 3.8, 49.3, 3, 2, k < level ? hx(level >= 4 ? "#74e06a" : "#56b8f0") : hx("#2a2b40"));
    const bez = (u) => {
      const v = 1 - u;
      return [v * v * v * 30 + 3 * v * v * u * 43 + 3 * v * u * u * 33 + u * u * u * 40,
        v * v * v * 40 + 3 * v * v * u * 44 + 3 * v * u * u * 66 + u * u * u * 37];
    };
    part(() => {
      const pos = (t * 2) % 1;
      for (let k = 0; k <= 54; k++) {
        const u = k / 54, p = bez(u), bulge = Math.max(0, 1 - Math.abs(u - pos) / 0.14), r = 2 + 1.6 * bulge;
        E(p[0], p[1], r, r, bulge > 0.5 ? HOSEON : HOSE, { b: k % 3 === 0 ? -0.16 : 0.02, s: 0.1 });
      }
    });
    keep("nozzle", () => {
      part(() => {
        B(37, 31, 7, 9, NOZ, 2);
        CY(38.5, 27, 4, 4.4, GOLD);
        L(38, 34, 42.5, 34, hx("#3c4060"));
        L(38, 36, 42.5, 36, hx("#3c4060"));
      });
      part(() => { B(28, 38, 4, 4, NOZ, 1); });
    });
    if (level >= 4) { spark(58, 9, 2.4, hx("#86d8f8")); spark(36, 9, 1.4, hx("#56b8f0")); }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return hydrogen_station_hi;
},
function(){
const ammit_hi = (() => {
  // 魂を量る冥界獣アメミット　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const HIPPO = ramp("#2c1a40", "#4d3560", "#6c5680", "#8e7ca2", "#b8a8c8");
  const LION = ramp("#6e3414", "#a45c22", "#d08a34", "#f0b65a", "#ffe09a");
  const MANE = ramp("#4a1808", "#86300e", "#bc5016", "#e47a24", "#ffb048");
  const CROC = ramp("#10341f", "#1c5a32", "#34843e", "#66b04c", "#b6dc7a");
  const BELLY = ramp("#8a8438", "#bcb45a", "#e4da84", "#fff4bc");
  const MOUTH = ramp("#3e0816", "#741026", "#a8243a", "#d05060");
  const PAN = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const tooth = (x, y, d) => P([[x - 0.9, y], [x + 0.9, y], [x, y + d]], hx(d > 0 ? "#fffbe8" : "#ece4c8"));
  function scene(f, t, ph) {
    const breathe = Math.round(Math.sin(ph * 2) * 0.6);
    const snap = f % 24;
    const mouth = snap < 10 ? ease(snap / 8) : snap < 12 ? 1 : snap < 13 ? 0.3 : 0;
    keep("back", () => {
      part(() => { S(12, 52, 7, 46, 3, 2, HIPPO); S(7, 46, 8, 39, 2, 1.2, HIPPO, { b: 0.08 }); E(8, 37, 2.6, 3.6, LION, { m: fur(0.4) }); });
      part(() => {
        E(18, 47, 12, 12, HIPPO, { m: mottle(0.8, 0.2) });
        L(12, 45, 16, 41, hx("#8e7ca2"));
        E(14, 55, 4, 5, HIPPO, { b: -0.12, m: mottle(0.8, 0.16) });
        E(23, 57, 6.5, 4, HIPPO, { b: 0.04, m: mottle(0.8, 0.16) });
        for (const x of [20, 23, 26]) E(x, 59.6, 1.1, 1, BELLY, { b: -0.05 });
      });
      part(() => {
        E(31, 43, 10, 12, LION, { m: fur(0.3) });
        S(29, 46, 29, 57, 3.3, 3.3, LION, { b: -0.14, m: fur(0.22) });
        part(() => S(37, 45, 38, 57, 3.5, 3.5, LION, { m: fur(0.22) }));
        part(() => E(30, 58, 4.5, 3, LION, { b: -0.06 }));
        part(() => E(40, 58, 4.8, 3, LION, { b: 0.05 }));
        for (const x of [28.6, 31.6, 38.6, 41.6]) { L(x, 58.4, x, 60.6, hx("#6e3414")); P([[x + 0.6, 60], [x + 2, 60], [x + 1.6, 61.6]], hx("#fffbe8")); }
      });
    });
    keep("mane", () => {
      part(() => {
        for (let k = 0; k < 13; k++) {
          const a = k / 13 * TAU, c = Math.cos(a), s = Math.sin(a);
          part(() => P([[30 + c * 7 - s * 4.4, 29 + s * 7 + c * 4.4], [30 + c * 15 - s * 0.6, 29 + s * 15.6 + c * 0.6], [30 + c * 7 + s * 4.4, 29 + s * 7 - c * 4.4]], MANE, { v: 0.58 - s * 0.16, m: fur(0.5) }));
        }
        E(30, 29, 9.8, 10.8, MANE, { b: 0.12, m: fur(0.45) });
      });
    }, 0, breathe);
    keep("jaw", () => {
      part(() => {
        P([[31, 28], [52, 30], [52.6, 33], [45, 35.6], [31, 35.6]], (lx, ly) => (ly > 32
          ? tone(BELLY, 0.62 - (ly - 32) * 0.07 + (Math.floor(lx / 2.4) % 2 ? 0 : -0.14), Math.floor(lx * Z), Math.floor(ly * Z))
          : tone(CROC, 0.55 + scales(1.6, 0.18)(lx, ly), Math.floor(lx * Z), Math.floor(ly * Z))));
        for (let x = 37; x <= 49; x += 3) tooth(x, 30.2, -3);
      });
    }, 0, breathe, mouth * 0.42, 33, 30);
    if (mouth > 0.3) {
      P([[34, 29 + breathe], [48, 30 + breathe], [46, 30 + breathe + mouth * 6.4], [34, 31.5 + breathe]], MOUTH, { v: 0.36, g: 0.2, e: 0 });
      S(36, 31.4 + breathe, 42, 31 + breathe + mouth * 3.4, 1.3, 0.8, MOUTH, { b: 0.26 });
    }
    keep("head", () => {
      part(() => {
        E(34, 22, 8.5, 8, CROC, { m: scales(2.2, 0.22) });
        P([[35, 19], [51, 22], [55, 24], [55.4, 29], [34, 30.4]], CROC, { v: 0.62, g: 0.34, e: 1.6, m: scales(2, 0.2) });
        E(52, 24, 3.6, 3, CROC, { b: 0.08 });
        D(53, 22.2, 0.9, hx("#10341f")); D(50.8, 22, 0.7, hx("#10341f"));
        L(36, 29, 54, 28.2, hx("#1c5a32"));
        for (let x = 38; x <= 53; x += 2.8) tooth(x, 29.4, x % 2 < 1 ? 2.8 : 2);
        for (let x = 38; x <= 47; x += 3) E(x, 21.4 + (x - 38) * 0.22, 1.2, 0.8, CROC, { b: 0.2 });
        E(34, 16.4, 4, 3.8, CROC, { b: 0.06 });
        E(35, 17, 2.4, 2.5, PAN, { b: 0.08 });
        L(35, 15, 35, 19, hx("#141018"), 2);
        D(34, 15.8, 0.6, hx("#ffffff"));
        L(31.6, 13.8, 37.6, 14.4, hx("#10341f"), 2);
        P([[26, 17], [29, 12.6], [31, 17.4]], CROC, { v: 0.45 });
      });
    }, 0, breathe, -mouth * 0.12, 33, 28);
    const tilt = Math.round(2 * Math.sin(ph) * 2) / 2;
    keep("pillar", () => {
      part(() => {
        E(55, 59.4, 7, 2.8, PAN);
        CY(53.6, 37, 3.4, 22, PAN, { m: brushed(0.12, true) });
        for (const y of [42, 52]) CY(53, y, 4.6, 1.6, PAN, { b: 0.1 });
        E(55.2, 35, 2.5, 2.5, PAN, { s: 0.35 });
      });
    });
    part(() => S(48, 39 + tilt, 62, 39 - tilt, 0.9, 0.9, PAN, { b: 0.1 }));
    for (const side of [[49, tilt, 0], [60, -tilt, 1]]) {
      const x = side[0], y = 39 + side[1];
      L(x, y + 1, x - 3.4, y + 10, hx("#a36414")); L(x, y + 1, x + 3.4, y + 10, hx("#ffd048"));
      keep("pan" + side[2], () => {
        part(() => {
          P([[x - 4.4, 49], [x + 4.4, 49], [x + 2.4, 52.4], [x - 2.4, 52.4]], PAN, { v: 0.56, e: 1.2 });
          L(x - 4, 49, x + 4, 49, hx("#fff6b8"));
        });
        if (side[2]) part(() => {
          S(x - 2, 47, x + 2.4, 43.6, 1.4, 0.9, METAL, { b: 0.08 });
          L(x - 2, 47, x + 2, 43.8, hx("#7f88a6"));
          for (let k = 0; k < 3; k++) L(x - 1 + k, 46 - k * 0.8, x + 0.4 + k, 46.4 - k * 0.8, hx("#aab4ca"));
        });
        else part(() => {
          E(x - 1.2, 46.4, 2, 2, RED, { s: 0.3 }); E(x + 1.5, 46.4, 2, 2, RED, { b: -0.08 });
          P([[x - 3, 47], [x + 3.4, 47], [x + 0.2, 49.6]], RED, { v: 0.45 });
        });
      }, 0, side[1]);
    }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return ammit_hi;
},
function(){
const bellhop_hi = (() => {
  // ホテルのベルボーイ　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const SUIT = ramp("#48081a", "#7e1024", "#b41e30", "#da3638", "#ff6e58");
  const TRUNK = ramp("#173c42", "#286064", "#4a8c84", "#82c0ac", "#d0f0e0");
  const HAIR = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438");
  const GLOVE = ramp("#8c90ac", "#c0c6da", "#e8ecf6", "#ffffff");
  function scene(f, t, ph) {
    const bow = ease(Math.sin(ph) * 1.3);
    const roll = Math.round(Math.sin(ph) * 1.5 * Z) / Z;
    keep("cart", () => {
      part(() => {
        S(38, 53, 38, 17, 1.2, 1.2, GOLD, { b: 0.08 });
        S(59, 53, 59, 17, 1.2, 1.2, GOLD, { b: -0.06 });
        S(38, 17, 43, 11, 1.2, 1.2, GOLD, { b: 0.08 });
        S(43, 11, 54, 11, 1.2, 1.2, GOLD, { b: 0.16 });
        S(54, 11, 59, 17, 1.2, 1.2, GOLD, { b: -0.06 });
        E(48.5, 10, 2.3, 2.3, GOLD, { s: 0.4 });
      });
      part(() => {
        B(40, 37, 19, 16, WOOD, 2, { b: 0.04, m: mottle(2, 0.22) });
        for (const x of [43.6, 52.6]) { B(x, 37, 2.6, 16, WOOD, 0, { b: -0.3 }); for (let y = 39; y < 52; y += 3) D(x + 0.8, y, 0.35, hx("#eeb06c")); }
        B(47.6, 42.4, 3.6, 3.6, GOLD, 1);
        for (const x of [41, 58]) for (const y of [38.4, 51.4]) D(x, y, 0.9, hx("#ffd048"));
      });
      part(() => {
        B(42, 25, 15, 11.6, TRUNK, 2, { m: cloth(0.12) });
        S(47.4, 23, 51.4, 23, 1, 1, DARK); L(47, 24, 47, 25, hx("#2a2b40")); L(52, 24, 52, 25, hx("#2a2b40"));
        R(42, 30, 15, 2, TRUNK, { b: -0.34 });
        for (let x = 43; x < 57; x += 2) D(x, 27, 0.25, hx("#d0f0e0"));
        B(48, 29.4, 3, 3, GOLD, 1);
      });
      part(() => { B(36, 52, 27, 5, GOLD, 1, { m: brushed(0.16) }); });
      for (const wx of [40, 59]) part(() => { E(wx, 59.4, 3.1, 3.1, DARK, { b: -0.04 }); E(wx, 59.4, 1.4, 1.4, METAL); D(wx, 59.4, 0.5, hx("#2a2b40")); });
    }, roll, 0);
    keep("legs", () => {
      part(() => {
        S(16, 45, 15, 56, 3, 3, SUIT, { b: -0.2, m: cloth(0.1) });
        part(() => S(24, 45, 25, 56, 3, 3, SUIT, { b: -0.08, m: cloth(0.1) }));
        L(24.6, 47, 25.6, 55, hx("#e0a022"));
        part(() => E(16, 59, 4.6, 2.7, DARK, { s: 0.3 }));
        part(() => E(27, 59, 4.6, 2.7, DARK, { s: 0.3 }));
      });
    });
    keep("torso", () => {
      part(() => {
        B(11, 30, 19, 18, SUIT, 4, { m: cloth(0.12) });
        L(19.5, 32, 19.5, 46, hx("#7e1024"), 2);
        for (let y = 33.6; y <= 43.6; y += 5) {
          E(24, y, 1.2, 1.2, GOLD, { s: 0.4 }); E(16.4, y, 1.2, 1.2, GOLD, { b: -0.1 });
          L(17.8, y, 22.6, y, hx("#e0a022"));
        }
        B(12, 44, 17, 2.4, GOLD, 0);
        P([[18, 30.4], [26, 30.4], [22, 34]], GLOVE, { v: 0.6 });
      });
      part(() => {
        E(21, 21, 10, 10, SKIN, { b: 0.12, s: 0.08 });
        E(14, 20, 5.2, 8, HAIR, { m: fur(0.45) });
        E(20, 14, 9.2, 4.2, HAIR, { m: fur(0.45) });
        E(16, 23, 2.1, 2.7, SKIN, { b: 0.06 }); L(16, 22, 16.6, 24, hx("#c0745a"));
        E(23.4, 25, 1.7, 0.9, hx("#ff9a8e")); E(30, 25, 0.9, 0.8, hx("#ff9a8e"));
        L(26, 27, 28.6, 26.6, hx("#8a1226"));
        L(31, 22, 31.6, 23.6, hx("#c0745a"));
      });
      part(() => {
        CY(14, 6, 15, 8, SUIT, { m: cloth(0.1) });
        E(21, 6.4, 7.6, 1.6, SUIT, { b: 0.18 });
        CY(14, 11, 15, 2.6, GOLD);
        E(21, 6, 2.1, 1.7, GOLD, { s: 0.4 });
        D(26, 9, 0.7, hx("#ffd048"));
        L(27, 13, 30.4, 19, hx("#a36414"));
      });
    }, 0, 0, bow * 0.36, 20, 46);
    rot(bow * 0.36, 20, 46, () => {
      if (bow > 0.8) { L(23, 21.6, 25.6, 22.2, INK, 2); L(28.4, 22.2, 30.6, 21.6, INK, 2); }
      else {
        for (const x of [23.6, 29]) { E(x, 21, 0.9, 1.5, INK); D(x - 0.3, 20.3, 0.45, hx("#ffffff")); }
      }
      L(22.6, 18, 25, 17.6, hx("#5c2c1a")); L(28, 17.6, 30.2, 18, hx("#5c2c1a"));
    });
    const hxp = 37 + roll, hy = 35;
    const sx = 20 + Math.cos(bow * 0.36) * 4 + Math.sin(bow * 0.36) * 11;
    const sy = 46 + Math.sin(bow * 0.36) * 4 - Math.cos(bow * 0.36) * 11;
    part(() => {
      S(sx, sy, (sx + hxp) / 2, hy + 4, 3, 2.6, SUIT, { b: 0.08, m: cloth(0.1) });
      S((sx + hxp) / 2, hy + 4, hxp - 2, hy, 2.6, 2.2, SUIT, { b: 0.08, m: cloth(0.1) });
      S(hxp - 4.6, hy + 1.4, hxp - 3.4, hy + 0.8, 2.4, 2.4, GOLD);
    });
    part(() => { E(hxp, hy, 2.9, 2.9, GLOVE); L(hxp - 1, hy - 1, hxp + 2, hy - 1, hx("#8c90ac")); L(hxp - 1.4, hy + 0.6, hxp + 2, hy + 0.6, hx("#8c90ac")); });
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return bellhop_hi;
},
function(){
const finger_frame_hi = (() => {
  // 指で作る四角いフレーム　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const HAND = ramp("#8c4438", "#c4785c", "#eaa27e", "#fdc6a0", "#ffe2c6");
  const NAIL = ramp("#c4707a", "#eea0a0", "#ffd0c8", "#fff4ee");
  const SLEEVE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0");
  const CUFF = ramp("#8c90ac", "#c0c6da", "#e8ecf6", "#ffffff");
  const SLEEVE2 = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38");
  const CREASE = hx("#c4785c");
  const sk = { m: mottle(1.1, 0.07), s: 0.08 };
  function left(b) {
    part(() => S(17, 51, 10, 58, 6, 5.5, HAND, sk));
    part(() => {
      P([[5, 55], [13, 63], [19, 58], [10, 49]], SLEEVE, { m: cloth(0.14) });
      P([[9, 50], [18, 59], [21, 56], [12, 47]], CUFF, { v: 0.62 });
      L(7, 56, 12.4, 61.4, hx("#56b8f0")); D(16.4, 55.6, 1, hx("#e0a022"));
    });
    part(() => S(17, 47, 17, 19 - b, 5.2, 3.6, HAND, sk));
    part(() => S(20, 52, 42 + b, 52, 5.4, 3.7, HAND, sk));
    part(() => {
      P([[11, 42], [22, 40], [27, 46], [27, 53], [21, 58], [12, 55], [9, 48]], HAND, { v: 0.62, g: 0.3, e: 2.4, m: mottle(1.1, 0.07) });
      L(13, 46, 18, 51, CREASE); L(18, 51, 23, 52.6, CREASE);
    });
    for (const k of [[23, 41.5], [26, 45.5], [27.5, 50]]) part(() => S(k[0] - 4, k[1] - 1, k[0], k[1], 2.5, 2.7, HAND, sk));
    part(() => E(17.2, 17.8 - b, 1.9, 2.6, NAIL, { s: 0.3 }));
    part(() => E(41 + b, 51, 2.6, 1.9, NAIL, { s: 0.3 }));
    L(14.4, 30, 19.6, 30, CREASE); L(15, 31.4, 18.4, 31.4, CREASE); L(33, 49.6, 33, 54, CREASE); L(34.4, 50.4, 34.4, 53, CREASE);
  }
  function right(b) {
    part(() => S(51, 17, 58, 10, 6, 5.5, HAND, sk));
    part(() => {
      P([[55, 5], [63, 13], [58, 19], [49, 10]], SLEEVE2, { m: cloth(0.14) });
      P([[50, 9], [59, 18], [56, 21], [47, 12]], CUFF, { v: 0.62 });
      L(56, 7, 61, 12, hx("#ff8a6a")); D(52, 12.4, 1, hx("#e0a022"));
    });
    part(() => S(51, 21, 51, 49 + b, 5.2, 3.6, HAND, sk));
    part(() => S(48, 16, 26 - b, 16, 5.4, 3.7, HAND, sk));
    part(() => {
      P([[57, 26], [46, 28], [41, 22], [41, 15], [47, 10], [56, 13], [59, 20]], HAND, { v: 0.62, g: 0.3, e: 2.4, m: mottle(1.1, 0.07) });
      L(55, 22, 50, 17, CREASE); L(50, 17, 45, 15.4, CREASE);
    });
    for (const k of [[45, 26.5], [42, 22.5], [40.5, 18]]) part(() => S(k[0] + 4, k[1] + 1, k[0], k[1], 2.5, 2.7, HAND, sk));
    part(() => E(50.8, 50.2 + b, 1.9, 2.6, NAIL, { s: 0.3 }));
    part(() => E(27 - b, 15, 2.6, 1.9, NAIL, { s: 0.3 }));
    L(48.4, 38, 53.6, 38, CREASE); L(49.6, 36.6, 53, 36.6, CREASE); L(35, 13.6, 35, 18.4, CREASE); L(33.6, 14.6, 33.6, 17.6, CREASE);
  }
  function scene(f, t, ph) {
    const b1 = Math.round(Math.max(0, Math.sin(ph * 2)) * 2);
    const b2 = Math.round(Math.max(0, Math.sin(ph * 2 - 1.2)) * 2);
    keep("l" + b1, () => left(b1));
    keep("r" + b2, () => right(b2));
    const sweep = 40 + ease(t * 1.6) * 56;
    if (t < 0.65) {
      const w = hx("#ffffff"), c = hx("#c6f2ff");
      for (let y = 25; y <= 43; y += 0.5) {
        for (let x = 25; x <= 43; x += 0.5) {
          const d = x + y - sweep;
          if (d >= 0 && d < 3) G(x, y, d > 0.9 && d < 2.1 ? w : c, 1);
          else if (d >= -3.5 && d < -2.5) G(x, y, c, 1);
        }
      }
    }
    const r = Math.max(0, Math.sin(ph * 2 + 0.5)) * 5.4;
    spark(34, 34, r, hx("#56b8f0"));
    if (r > 2) { spark(27, 28, 1.2, hx("#c6f2ff")); spark(42, 40, 2, hx("#56b8f0")); }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return finger_frame_hi;
},
function(){
const apple_bobbing_hi = (() => {
  // りんごくわえ遊び　12fps・48コマ
  const SZ = 164, Z = SZ / 68, AREA = SZ * SZ;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const data = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { const c = cl(v); return c * c * (3 - 2 * c); };

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hx(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5,
      ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5,
      ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  // 暗→明の色列を細かい段階に分ける
  function ramp(...hs) {
    const src = hs.map(hx), steps = src.length * 3 - 2, out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const p = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return r[k < 0 ? 0 : k > n ? n : k];
  }

  const HT = new Float32Array(16384);
  for (let i = 0, s = 1234567; i < 16384; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; HT[i] = (s >>> 8) / 16777216; }
  const h2 = (x, y) => HT[((y & 127) << 7) | (x & 127)];
  function nz(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const grain = (a) => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const mottle = (s, a) => (lx, ly, x, y) => (nz(lx * s, ly * s) - 0.5) * a + (h2(x, y) - 0.5) * a * 0.25;
  const wood = (a, vert) => (lx, ly) => {
    const u = vert ? ly : lx, v = vert ? lx : ly;
    const w = v * 1.5 + nz(u * 0.13, v * 0.45) * 3.2;
    const f = w - Math.floor(w);
    return (f < 0.2 ? -a : f > 0.72 ? a * 0.45 : 0) + (nz(u * 0.5, v * 3) - 0.5) * a * 0.8;
  };
  const cloth = (a) => (lx, ly) => {
    const i = Math.floor(lx * Z), j = Math.floor(ly * Z);
    return (((i + j) & 3) === 0 ? a : ((i - j) & 3) === 0 ? -a : 0) + (nz(lx * 0.5, ly * 0.5) - 0.5) * a;
  };
  const brushed = (a, vert) => (lx, ly) => (nz((vert ? ly : lx) * 0.14, (vert ? lx : ly) * 2.6) - 0.5) * a;

  const INK = hx("#251728");
  function ink(c, k) { return pack(22 + (c & 255) * k, 12 + ((c >> 8) & 255) * k * 0.9, 32 + ((c >> 16) & 255) * k); }

  const pool = [], boxes = [];
  for (let i = 0; i < 5; i++) { pool.push(new Uint32Array(AREA)); boxes.push([SZ, SZ, -1, -1]); }
  let depth = 0, g = pool[0], bb = boxes[0];
  const post = [], store = {};
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;

  function mark(x, y) { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }
  function rot(a, ox, oy, fn, tx, ty) {
    const s = [CA, SA, OX, OY, TX, TY];
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx || 0; TY = ty || 0;
    fn();
    [CA, SA, OX, OY, TX, TY] = s;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? x1 : x0) - OX, py = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + px * CA - py * SA, Y = OY + TY + px * SA + py * CA;
      if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y;
    }
    const xa = Math.max(1, Math.floor((a + 0.5) * Z)), xb = Math.min(SZ - 2, Math.ceil((c + 0.5) * Z));
    const ya = Math.max(1, Math.floor((b + 0.5) * Z)), yb = Math.min(SZ - 2, Math.ceil((d + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      const dy = (y + 0.5) / Z - 0.5 - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const col = fn(lx, ly, x, y);
        if (col) { g[y * SZ + x] = col; mark(x, y); }
      }
    }
  }
  // c: 数値=単色、関数=画素ごと、配列=明るさ v で段階を選ぶ
  function paint(c, v, o, lx, ly, x, y) {
    if (typeof c === "number") return c;
    if (typeof c === "function") return c(lx, ly, x, y, v);
    if (o) {
      if (o.b) v += o.b;
      if (o.m) v += o.m(lx, ly, x, y);
    }
    return tone(c, v, x, y);
  }
  const lum = (nx, ny, nz3) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz3) * 0.74 + 0.22);

  function E(cx, cy, rx, ry, c, o) {
    const a = rx + 0.4, b = ry + 0.4;
    shape(cx - a, cy - b, cx + a, cy + b, (lx, ly, x, y) => {
      const nx = (lx - cx) / a, ny = (ly - cy) / b, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const n3 = Math.sqrt(1 - d);
      let v = lum(nx, ny, n3);
      if (nx * 0.6 + ny * 0.75 > 0.72) v += 0.09;
      const gx = nx + 0.4, gy = ny + 0.45, gl = gx * gx + gy * gy;
      if (gl < 0.09) v += (o && o.s !== undefined ? o.s : 0.14) * (1 - gl / 0.09);
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 角丸の箱（面取りの明暗つき）
  function B(px, py, w, h, c, rad, o) {
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const r = Math.min(rad === undefined ? 2 : rad, w / 2, h / 2), bv = o && o.e !== undefined ? o.e : 1.6;
    shape(x0, y0, x1, y1, (lx, ly, x, y) => {
      const qx = Math.max(x0 + r - lx, lx - (x1 - r), 0), qy = Math.max(y0 + r - ly, ly - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.15) return 0;
      let v = 0.6 - (ly - y0) / h * 0.16 - (lx - x0) / w * 0.1;
      const t = ly - y0, l = lx - x0, bt = y1 - ly, rt = x1 - lx;
      if (t < bv * 0.55) v += 0.34; else if (t < bv) v += 0.16;
      else if (l < bv * 0.55) v += 0.2;
      if (bt < bv * 0.55) v -= 0.34; else if (bt < bv * 1.3) v -= 0.18;
      else if (rt < bv) v -= 0.18;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  function R(px, py, w, h, c, o) {
    shape(px - 0.5, py - 0.5, px + w - 0.5, py + h - 0.5, (lx, ly, x, y) => paint(c, 0.62 - (ly - py) / h * 0.2 - (lx - px) / w * 0.14, o, lx, ly, x, y));
  }
  // 円筒（縦。o.h なら横）
  function CY(px, py, w, h, c, o) {
    const x0 = px - 0.5, y0 = py - 0.5, hz = o && o.h;
    shape(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const n = cl(hz ? (ly - y0) / h : (lx - x0) / w) * 2 - 1;
      const n3 = Math.sqrt(Math.max(0, 1 - n * n));
      let v = hz ? lum(0, n, n3) : lum(n, -0.15, n3);
      if (n > 0.82) v += 0.12;
      const gl = Math.abs(n + 0.42);
      if (gl < 0.14) v += 0.14;
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 太さが変わる丸棒
  function S(x0, y0, x1, y1, r0, r1, c, o) {
    const a = r0 + 0.3, b = r1 + 0.3, m = Math.max(a, b), ux = x1 - x0, uy = y1 - y0, L2 = ux * ux + uy * uy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * ux + (ly - y0) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ux, py = ly - y0 - t * uy, r = a + (b - a) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      const k = d2 / (r * r), d = Math.sqrt(d2) || 1;
      const s = Math.sqrt(k);
      return paint(c, lum(px / d * s, py / d * s, Math.sqrt(1 - k)), o, o && o.al ? t * len : lx, o && o.al ? (px * -uy + py * ux) / len : ly, x, y);
    });
  }
  // 多角形。o.v=基本の明るさ o.g=左上からの勾配 o.e=縁の面取り幅
  function P(pts, c, o) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9, area = 0;
    for (const q of pts) { if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1]; }
    const n = pts.length, ed = [];
    for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xj = pts[j][0], yj = pts[j][1], dx = pts[i][0] - xj, dy = pts[i][1] - yj, L2 = dx * dx + dy * dy || 1, ln = Math.sqrt(L2);
      ed.push([xj, yj, dx, dy, L2, (-0.45 * dy * sg / ln) + (0.55 * dx * sg / ln)]);
    }
    const base = o && o.v !== undefined ? o.v : 0.62, gr = o && o.g !== undefined ? o.g : 0.28, ew = o && o.e !== undefined ? o.e : 1.1;
    const flatc = typeof c === "number";
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const yi = pts[i][1], yj = pts[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (pts[j][0] - pts[i][0]) * (ly - yi) / (yj - yi) + pts[i][0]) inside = !inside;
      }
      if (!inside) return 0;
      if (flatc) return c;
      let v = base - (((lx - a) / (e - a || 1)) * 0.5 + ((ly - b) / (f - b || 1)) * 0.5 - 0.5) * gr * 2;
      if (ew) {
        let best = ew * ew, lit = 0;
        for (let k = 0; k < n; k++) {
          const q = ed[k], wx = lx - q[0], wy = ly - q[1];
          let t = (wx * q[2] + wy * q[3]) / q[4];
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px = wx - q[2] * t, py = wy - q[3] * t, d = px * px + py * py;
          if (d < best) { best = d; lit = q[5]; }
        }
        v += lit * 0.34;
      }
      return paint(c, v, o, lx, ly, x, y);
    });
  }
  // 画素幅の線
  function L(x0, y0, x1, y1, c, w) {
    const map = (x, y) => [(OX + TX + (x - OX) * CA - (y - OY) * SA + 0.5) * Z, (OY + TY + (x - OX) * SA + (y - OY) * CA + 0.5) * Z];
    const p = map(x0, y0), q = map(x1, y1), t = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
    for (let k = 0; k <= n; k++) {
      const X = Math.floor(p[0] + (q[0] - p[0]) * k / n - (t - 1) / 2), Y = Math.floor(p[1] + (q[1] - p[1]) * k / n - (t - 1) / 2);
      for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) {
        const xx = X + i, yy = Y + j;
        if (xx > 0 && yy > 0 && xx < SZ - 1 && yy < SZ - 1) { g[yy * SZ + xx] = c; mark(xx, yy); }
      }
    }
  }
  // 小さな丸（単色）
  function D(x, y, r, c) {
    shape(x - r, y - r, x + r, y + r, (lx, ly) => ((lx - x) * (lx - x) + (ly - y) * (ly - y) <= r * r ? c : 0));
  }
  function open() { depth++; g = pool[depth]; bb = boxes[depth]; }
  function close() { depth--; g = pool[depth]; bb = boxes[depth]; }
  function wipe(i) {
    const a = boxes[i];
    for (let y = a[1]; y <= a[3]; y++) pool[i].fill(0, y * SZ + a[0], y * SZ + a[2] + 1);
    a[0] = a[1] = SZ; a[2] = a[3] = -1;
  }
  // 重なった所に下の色を沈めた輪郭を入れて合成
  function stamp(top, a, sx, sy) {
    const x0 = Math.max(1, a[0] + sx - 1), x1 = Math.min(SZ - 2, a[2] + sx + 1);
    const y0 = Math.max(1, a[1] + sy - 1), y1 = Math.min(SZ - 2, a[3] + sy + 1);
    const at = (x, y) => (x >= 0 && y >= 0 && x < SZ && y < SZ ? top[y * SZ + x] : 0);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * SZ + x, u = x - sx, v = y - sy, c = at(u, v);
        if (c) { g[i] = c; mark(x, y); }
        else if (g[i] && (at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1))) g[i] = ink(g[i], 0.24);
      }
    }
  }
  function part(fn) {
    open();
    fn();
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 動かない層は一度だけ描いて使い回す。a=回転角、(ox,oy)=支点
  function keep(key, fn, tx, ty, a, ox, oy) {
    let s = store[key];
    if (!s) {
      const sv = [CA, SA, OX, OY, TX, TY];
      CA = 1; SA = OX = OY = TX = TY = 0;
      open(); fn();
      const d = depth;
      close();
      s = store[key] = { d: pool[d].slice(), bb: boxes[d].slice() };
      wipe(d);
      [CA, SA, OX, OY, TX, TY] = sv;
    }
    const sx = Math.round((tx || 0) * Z), sy = Math.round((ty || 0) * Z);
    if (!a) { stamp(s.d, s.bb, sx, sy); return; }
    const cx = (ox + 0.5) * Z, cy = (oy + 0.5) * Z, ca = Math.cos(a), sa = Math.sin(a), b = s.bb;
    open();
    let x0 = SZ, y0 = SZ, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const px = (k & 1 ? b[2] + 1 : b[0]) - cx, py = (k & 2 ? b[3] + 1 : b[1]) - cy;
      const X = cx + sx + px * ca - py * sa, Y = cy + sy + px * sa + py * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(SZ - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(SZ - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - sx, dy = y + 0.5 - cy - sy;
        const u = Math.floor(cx + dx * ca + dy * sa), v = Math.floor(cy - dx * sa + dy * ca);
        if (u < 0 || v < 0 || u >= SZ || v >= SZ) continue;
        const c = s.d[v * SZ + u];
        if (c) { g[y * SZ + x] = c; mark(x, y); }
      }
    }
    const d = depth;
    close();
    if (boxes[d][2] >= 0) stamp(pool[d], boxes[d], 0, 0);
    wipe(d);
  }
  // 輪郭の付かない光の粒
  function G(x, y, c, s) { post.push([Math.floor((x + 0.5) * Z), Math.floor((y + 0.5) * Z), c, s || 2]); }
  const WHITE = hx("#ffffff");
  function spark(x, y, r, c, c2) {
    const X = Math.floor((x + 0.5) * Z), Y = Math.floor((y + 0.5) * Z), n = Math.round(r * Z);
    const hi = c2 === undefined ? WHITE : c2;
    post.push([X - 1, Y - 1, hi, 3]);
    for (let k = 2; k <= n; k++) {
      const col = k > n * 0.55 ? c : hi;
      post.push([X - k, Y, col, 1], [X + k, Y, col, 1], [X, Y - k, col, 1], [X, Y + k, col, 1]);
    }
    if (n > 3) post.push([X - 2, Y - 2, c, 1], [X + 2, Y - 2, c, 1], [X - 2, Y + 2, c, 1], [X + 2, Y + 2, c, 1]);
  }
  function begin() {
    while (depth) close();
    wipe(0);
    post.length = 0;
  }
  function finish() {
    const f = pool[0];
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (f[i]) { data[i] = f[i]; continue; }
        const n = f[i - SZ] || f[i - 1] || f[i + 1] || f[i + SZ];
        data[i] = n ? ink(n, 0.2) : 0;
      }
    }
    for (const q of post) {
      for (let j = 0; j < q[3]; j++) for (let i = 0; i < q[3]; i++) {
        const x = q[0] + i, y = q[1] + j;
        if (x > 0 && y > 0 && x < SZ - 1 && y < SZ - 1) data[y * SZ + x] = q[2];
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const scales = (s, a) => (lx, ly) => {
    const j = Math.floor(ly / s), u = lx / s + (j & 1) * 0.5, dx = u - Math.floor(u) - 0.5, dy = ly / s - j;
    const d = dx * dx * 1.6 + (dy - 0.2) * (dy - 0.2);
    return d > 0.62 ? -a : d < 0.14 ? a * 0.7 : 0;
  };
  const fur = (a) => (lx, ly) => (nz(lx * 2.2 + ly * 0.6, ly * 0.55) - 0.5) * a;
  const METAL = ramp("#565b7c", "#7f88a6", "#aab4ca", "#d6deec", "#ffffff");
  const DARK = ramp("#161624", "#2a2b40", "#41455f", "#636a89", "#98a2bf");
  const RED = ramp("#4e0a1c", "#8a1226", "#c01e30", "#e83c38", "#ff8a6a");
  const WOOD = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const GOLD = ramp("#5e3208", "#a36414", "#e0a022", "#ffd048", "#fff6b8");
  const SKIN = ramp("#8c4438", "#c0745a", "#e89c78", "#ffc8a0", "#ffe9d0");
  const GREEN = ramp("#0e3326", "#18603a", "#2c9048", "#68c45e", "#c2f29a");
  const BLUE = ramp("#141c50", "#23479a", "#2f7cd0", "#56b8f0", "#c6f2ff");
  const PURPLE = ramp("#2a1340", "#56286e", "#86419e", "#bc6ec8", "#edbaf0");
  const ORANGE = ramp("#6a1e0c", "#b0421a", "#ee6c22", "#ffa03a", "#ffdc8e");
  const N = 48;
  const TUB = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const WATER = ramp("#1c3c86", "#2a68b8", "#3c96dc", "#78ccf4", "#d4f6ff");
  const HAIR = ramp("#32160f", "#5c2c1a", "#8c4a26", "#bc7438", "#eeb06c");
  const hoop = ramp("#2a2b40", "#565b7c", "#98a2bf", "#d6deec");
  const apple = () => {
    part(() => {
      E(32, 34, 4.6, 5, RED, { s: 0.3, m: mottle(1.5, 0.12) }); E(36, 34, 4.6, 5, RED, { m: mottle(1.5, 0.12) });
      for (const q of [[31, 35], [34, 36.6], [36.4, 33], [37.6, 36], [33, 32]]) D(q[0], q[1], 0.3, hx("#ffb070"));
      L(33, 29.4, 35, 29.8, hx("#4e0a1c"), 2);
      S(34, 29.4, 35.2, 26, 0.8, 0.6, WOOD);
      P([[35.6, 27.4], [38, 25], [41.2, 26], [38.6, 28.2]], GREEN, { v: 0.62 });
      L(36, 27.4, 40, 26.2, hx("#18603a"));
      D(30.4, 31.8, 1, hx("#ffffff")); D(31.4, 30.6, 0.6, hx("#ffd0c8"));
    });
  };
  function scene(f, t, ph) {
    const dip = ease(Math.sin(ph) * 1.2);
    const slide = ease((dip - 0.35) / 0.5);
    const bob = (k) => Math.round(Math.sin(ph * 2 + k) * 1.2 * 2) / 2;
    keep("water", () => {
      part(() => {
        E(34, 43, 28, 9, TUB, { b: 0.1, m: wood(0.2) });
        E(34, 43, 25, 7, (lx, ly, x, y) => tone(WATER, 0.42 + (ly - 37) * 0.022 + Math.sin(lx * 0.7 + nz(lx * 0.2, ly * 0.5) * 6) * 0.07 + (ly < 38 ? -0.18 : 0), x, y));
      });
    });
    for (let k = 0; k < 3; k++) {
      const x = 14 + k * 17 + bob(k * 2);
      L(x, 46 + (k % 2), x + 5, 46 + (k % 2), hx("#d4f6ff"));
      L(x + 2, 47.4 + (k % 2), x + 7, 47.4 + (k % 2), hx("#78ccf4"));
    }
    const put = (k, x, y) => {
      keep("apple", apple, x - 34, y - 34);
      L(x - 6.4, y + 4, x - 3, y + 5.2, hx("#d4f6ff")); L(x + 3, y + 5.2, x + 6.4, y + 4, hx("#d4f6ff"));
    };
    put(0, 16, 42 + bob(1));
    put(1, 52, 41 + bob(3));
    put(2, 32 + slide * 11, 45 + bob(0) - Math.sin(slide * Math.PI) * 2);
    const fy = Math.round(dip * 14);
    const eyes = slide > 0.5;
    keep("face" + eyes, () => {
      part(() => {
        E(29, 16, 12, 11, SKIN, { b: 0.12, s: 0.06 });
        E(29, 9, 12.5, 6.6, HAIR, { m: fur(0.45) });
        E(19, 14, 4.2, 7, HAIR, { b: -0.06, m: fur(0.45) }); E(39, 13, 3.6, 6, HAIR, { m: fur(0.45) });
        for (const q of [[24, 13], [29, 14], [34, 12.6]]) P([[q[0] - 3, q[1] - 3], [q[0] + 3, q[1] - 3], [q[0] - 1, q[1] + 0.6]], HAIR, { v: 0.5 });
        E(18, 19, 2.1, 2.6, SKIN, { b: 0.05 });
        if (eyes) {
          for (const x of [24, 34]) { E(x, 17.4, 2, 2.4, hx("#fffaf2")); E(x, 17.8, 1.3, 1.7, INK); D(x - 0.6, 16.8, 0.6, hx("#ffffff")); }
        } else {
          for (const x of [24, 34]) { L(x - 2, 18.4, x, 16.2, INK, 2); L(x, 16.2, x + 2, 18.4, INK, 2); }
        }
        E(22, 20.8, 2, 1.2, hx("#ff9a8e")); E(37, 20.8, 2, 1.2, hx("#ff9a8e"));
        E(29.5, 23, 3, 2.5, RED, { b: -0.3 });
        E(29.5, 24.4, 1.9, 1.1, hx("#ff7a82"));
        R(28, 21, 4, 1.2, hx("#ffffff"));
        D(30, 20, 0.5, hx("#c0745a"));
      });
    }, 0, fy);
    keep("tub", () => {
      part(() => {
        P([[6, 44], [10, 61], [58, 61], [62, 44], [58, 47], [48, 50], [34, 52], [20, 50], [10, 47]], (lx, ly, x, y) => {
          const n = (lx - 34) / 29, u = (Math.asin(Math.max(-1, Math.min(1, n))) * 8 + 20) % 2.6;
          let v = 0.7 - Math.abs(n + 0.3) * 0.34 + wood(0.22, true)(lx, ly);
          if (u < 0.22) v -= 0.3; else if (u < 0.5) v += 0.12;
          return tone(TUB, v, x, y);
        });
        for (const yy of [51, 57.4]) {
          const pts = [], low = [];
          for (let x = 8; x <= 60; x += 4) {
            const c = yy + 2.2 * (1 - Math.pow((x - 34) / 28, 2)), px = yy > 55 ? 34 + (x - 34) * 0.92 : 34 + (x - 34) * 0.98;
            pts.push([px, c]); low.unshift([px, c + 2.2]);
          }
          P(pts.concat(low), (lx, ly, x, y) => tone(hoop, 0.66 - Math.abs((lx - 22) / 40) + brushed(0.24)(lx, ly), x, y));
          for (const x of [16, 30, 44, 54]) D(x, yy + 2.2 * (1 - Math.pow((x - 34) / 28, 2)) + 1, 0.6, hx("#d6deec"));
        }
      });
    });
    if (slide > 0.05 && dip > 0.35) {
      for (const d of [[22, -1, 14], [26, -0.3, 10], [44, 0.6, 12], [48, 1, 9], [18, -1.3, 8]]) {
        const x = d[0] + d[1] * slide * 6, y = 40 - Math.sin(slide * 2.4) * d[2];
        part(() => { E(x, y, 1.4, 1.8, WATER, { b: 0.3 }); P([[x - 1.2, y - 0.6], [x + 1.2, y - 0.6], [x, y - 3.4]], WATER, { v: 0.78 }); });
        G(x - 0.6, y - 0.4, hx("#ffffff"));
      }
    }
  }

  return function(frame = 0) {
    begin();
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f / N * TAU);
    finish();
    return canvas;
  };
})();
return apple_bobbing_hi;
}
]);
