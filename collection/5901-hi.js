window.pixelBatch("5901-hi",[
function(){
const egg_spoon_race_hi = (() => {
  // スプーン卵運び競走　12fps・48コマ
  const S = 76, N = 48, PX0 = 1, PY0 = 3;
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

  const shirt = M(C.cream, 3), denim = M(C.blue, 3, -0.08), bib = M(C.gold, 3), hair = M(C.wood, 8, -0.12),
    face = M(C.skin, 0, 0.08), rear = M(C.skin, 0, -0.08), steel = M(C.gray, 6, 0.04), shell = M(C.cream, 7, 0.04);
  const torso = mk(() => {
    part(() => {
      poly([[18, 34], [30, 34], [32, 47], [16, 47]], shirt);
      for (let y = 36; y < 45; y += 1) dot(17.6 + (y % 3), y, col(cream, 0.4), 1, 3);
      box(16.5, 44.5, 30.5, 49.5, denim);
      line(17, 46, 30, 46, col(blue, 0.75)); line(23.5, 46, 23.5, 49, col(blue, 0.15));
      for (let x = 18; x < 30; x += 1.6) dot(x, 48.6, col(gold, 0.6), 1, 1);
      box(20.5, 37.5, 27.5, 42.5, bib);
      dot(21.6, 38.6, col(gray, 0.9)); dot(26.4, 38.6, col(gray, 0.9));
      line(22, 41, 26, 41, col(gold, 0.3));
    });
  });
  const head = mk(() => {
    part(() => {
      ell(24, 21, 13, 12.5, hair);
      ell(27, 24, 10, 9, face, 0.06);
      poly([[14, 20], [19, 11], [34, 12], [37, 20], [31, 17], [28, 20], [24, 16], [19, 22]], hair, 0.04);
      for (let k = 0; k < 7; k++) line(17 + k * 2.6, 13 + (k % 2), 15.5 + k * 2.9, 17.5 + (k % 3), col(wood, 0.62 - (k % 2) * 0.3));
      seg(13, 17, 36, 15, 1.6, 1.6, red);
      line(14, 16.2, 35, 14.3, col(red, 0.85));
      for (let x = 15; x < 35; x += 2.4) dot(x, 17.6 - (x - 13) * 0.087, col(cream, 0.85), 1, 1);
      ell(17, 25, 2.4, 2.6, face); ell(17.3, 25.2, 1, 1.3, col(skin, 0.3));
    });
    for (const x of [28.5, 34.5]) {
      line(x - 1, 20.2, x + 1.2, 20, col(wood, 0.15));
      ell(x, 23.5, 1.4, 2.4, K); dot(x - 0.4, 22.4, W); dot(x + 0.5, 24.6, col(blue, 0.6), 1, 1);
    }
    dot(31.8, 25.6, col(skin, 0.35));
    ell(25.8, 27.8, 2.1, 1.3, col(pink, 0.6)); ell(36, 27.6, 1, 1.2, col(pink, 0.6));
  });
  const spoon = mk(() => {
    part(() => {
      seg(36, 42, 47, 38, 1.2, 1.2, steel);
      line(36, 41.4, 46, 37.8, col(gray, 0.95));
      ell(52, 37, 7, 3.4, steel);
      ell(52.3, 37.2, 5, 2.1, M(C.gray, 6, -0.16));
      line(48, 36, 51.5, 35.2, W);
      ell(38, 41, 2.7, 2.6, face);
      line(36.5, 40.4, 39.5, 40, col(skin, 0.35)); line(36.6, 42, 39.6, 41.6, col(skin, 0.35));
    });
  });
  const egg = mk(() => {
    part(() => {
      ell(20, 20, 5, 6.5, shell);
      for (const [x, y] of [[21, 17], [18, 21], [22, 23], [19, 24], [23, 20], [17, 19]]) dot(x, y, col(wood, 0.7), 1, 1);
      ell(18, 17, 1.3, 1.9, W);
    });
  });
  function scene(f) {
    const run = f * Math.PI / 6 + 1.25;
    const bob = Math.round(Math.abs(Math.sin(run)) * 2) - 1;
    const tip = ease(f, 14, 22) - ease(f, 27, 34);
    const save = ease(f, 19, 25) - ease(f, 30, 38);
    const hx = 50 + Math.round(save * 4), hy = 37 + bob + Math.round(save * 3);
    const limb = (x, y, a, m) => {
      const kx = x + Math.sin(a) * 7, ky = y + Math.cos(a) * 6;
      const b = a - 0.7 - 0.5 * Math.max(0, Math.cos(a));
      const ax = kx + Math.sin(b) * 7, ay = ky + Math.cos(b) * 7;
      part(() => {
        seg(x, y, kx, ky, 2.8, 2.2, m);
        seg(kx, ky, ax, ay, 2.1, 1.8, m);
        seg(kx + (ax - kx) * 0.6, ky + (ay - ky) * 0.6, ax, ay, 2, 2, cream);
        ell(ax + 1.5, ay + 1, 3.6, 2.4, red);
        line(ax - 1.4, ay + 2.6, ax + 4.4, ay + 2.6, col(cream, 0.7), 2);
        dot(ax + 1.2, ay - 0.2, W); dot(ax + 2.6, ay + 0.3, W);
      });
    };
    const s = Math.sin(run) * 0.8;
    limb(22, 47 + bob, -s, rear);
    part(() => seg(24, 37 + bob, 15 - s * 4, 43 + bob, 2.2, 1.8, rear));
    stamp(torso, 0, bob);
    limb(25, 48 + bob, s, face);
    const flap = Math.round(Math.sin(run) * 2);
    part(() => {
      seg(13, 17 + bob, 6, 16 + bob + flap, 1.5, 1, red);
      seg(13, 18 + bob, 7, 22 + bob - flap, 1.4, 0.8, M(C.red, 0, -0.18));
    });
    stamp(head, 0, bob);
    if (tip > 0.3) { ell(32, 29.3 + bob, 1.8, 2, col(red, 0.12)); ell(32, 30.2 + bob, 1.1, 0.8, col(pink, 0.5)); }
    else line(30, 29 + bob, 33.4, 28.8 + bob, col(red, 0.15), 2);
    part(() => {
      seg(27, 37 + bob, 35, 42 + bob, 2.4, 2.2, shirt);
      seg(35, 42 + bob, hx - 12, hy + 4, 2, 1.7, face);
    });
    stamp(spoon, hx - 50, hy - 37);
    const ex = hx + 2 + tip * 5 + (f > 12 && f < 36 ? Math.sin(f * 1.9) * 0.8 : 0);
    const ey = hy - 7 + tip;
    blit(egg, tip * 0.9, 20, 20, ex - 20, ey - 20);
    if (tip > 0.25) {
      line(ex + 6, ey - 7, ex + 8.5, ey - 9.5, col(blue, 0.6), 2); line(ex - 1, ey - 9, ex - 1, ey - 11.5, col(blue, 0.6), 2);
      part(() => { ell(40, 12 + bob, 2.2, 2.8, blue, 0.12); seg(40, 8.6 + bob, 40, 11 + bob, 0.4, 1.4, blue, 0.2); });
      dot(39.2, 11 + bob, W);
    }
    const d = (f * 2) % 8;
    line(10 - d, 34, 13 - d, 34, col(gray, 0.55)); line(11 - (d + 4) % 8, 52, 14 - (d + 4) % 8, 52, col(gray, 0.55));
    if (f % 12 < 6) { ell(10, 61, 3, 2, cream); ell(14, 62, 1.8, 1.3, cream); dot(6, 59, col(cream, 0.3)); }
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return egg_spoon_race_hi;
},
function(){
const recliner_sofa_hi = (() => {
  // 足乗せ付きリクライニング椅子　12fps・48コマ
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

  const leather = M(C.wood, 4), deep = M(C.wood, 4, -0.1), lite = M(C.wood, 4, 0.08);
  const stitch = (x0, y0, x1, y1) => {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.4);
    for (let k = 0; k <= n; k++) dot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, col(wood, 0.86), 1, 1);
  };
  const back16 = mk(() => {
    part(() => {
      ell(20, 18, 10, 9, leather);
      seg(20, 19, 23, 40, 9, 8.5, leather, -0.08);
      seg(19, 19, 22, 38, 7, 6.5, lite, -0.04);
      // まくら部分と横向きのふくらみ
      seg(15.5, 17, 23.5, 16.2, 4.6, 4.6, lite, 0.02);
      line(13, 22.6, 26, 21.4, col(wood, 0.14), 2); line(13, 23.8, 26, 22.6, col(wood, 0.84));
      line(14.5, 29.6, 27, 28.6, col(wood, 0.2)); line(14.5, 30.6, 27, 29.6, col(wood, 0.74));
      line(16, 35.6, 28, 34.8, col(wood, 0.2)); line(16, 36.6, 28, 35.8, col(wood, 0.74));
      stitch(12, 15, 16, 11); stitch(16, 11, 24, 11);
      line(13.5, 14, 17, 11, col(wood, 0.9));
    });
  });
  const seat = mk(() => {
    part(() => {
      poly([[16, 44], [48, 44], [47, 57], [17, 57]], deep);
      box(16.8, 53.5, 47, 57, M(C.wood, 1, -0.2));
      box(18.5, 56.5, 23.5, 60.5, M(C.wood, 2, -0.25)); box(40.5, 56.5, 45.5, 60.5, M(C.wood, 2, -0.25));
    });
    part(() => {
      seg(24, 42, 44, 42, 5, 5, leather);
      seg(24, 40.4, 44, 40.4, 3, 3, lite);
      line(25, 37.6, 41, 37.6, col(wood, 0.92));
      stitch(23, 43.5, 46, 43.5);
    });
  });
  const arm = mk(() => {
    part(() => {
      poly([[15, 37], [41, 37], [43, 55], [17, 55]], leather);
      seg(18, 36, 40, 36, 4.5, 4.5, leather, 0.03);
      seg(18, 34.2, 40, 34.2, 2.4, 2.4, lite, 0.06);
      line(19, 32.2, 36, 32.2, col(wood, 0.92));
      ell(41, 37, 4.5, 4.8, lite);
    });
    ring(41, 37, 2.8, 3, 1, deep, -0.1);
    ell(41, 37, 1, 1, col(gold, 0.6));
    line(20, 42, 37, 42, col(wood, 0.15), 2); stitch(20, 43.2, 37, 43.2);
    line(20, 50.5, 39, 50.5, col(wood, 0.15), 2); stitch(20, 51.7, 39, 51.7);
    for (let x = 17.5; x < 41; x += 3) dot(x + 0.5, 54, col(gold, 0.72));
    line(19, 39, 20, 49, col(wood, 0.72));
  });
  function scene(f) {
    const o = ease(f, 8, 18) - ease(f, 32, 43);
    const a = o * 1.45;
    const px = 45 + o * 3, py = 43;
    const fx = px + Math.sin(a) * 9, fy = py + Math.cos(a) * 9;
    if (o > 0.2) part(() => { seg(42, 48, fx - 1, fy + 1, 1.2, 1.2, gray); seg(44, 52, (px + fx) / 2, (py + fy) / 2, 1, 1, gray, 0.15); });
    part(() => {
      seg(px, py, fx, fy, 3.6, 3.6, deep);
      seg(px - 1, py - 1, fx - 1, fy - 1, 2.2, 2.2, leather);
      line(px - 1, py - 3, fx - 2, fy - 3, col(wood, 0.88));
      stitch(px, py + 1.4, fx, fy + 1.4);
    });
    blit(back16, -0.55 * o, 23, 42);
    stamp(seat);
    stamp(arm);
    const la = -0.5 + o * 1.3, lx = 33 + Math.sin(la) * 8, ly = 47 - Math.cos(la) * 8;
    part(() => {
      seg(33, 47, lx, ly, 1.2, 1, gray, 0.08);
      ell(lx, ly, 2.6, 2.6, red); dot(lx - 0.9, ly - 0.9, W);
      ell(33, 47, 2, 2, gray); dot(33, 47, K);
    });
    if (f > 8 && f < 15) spark(33, 33, 2);
    if (f > 19 && f < 32) {
      const z = (f - 19) % 6;
      const c = col(blue, 0.6);
      line(52, 24 - z, 56, 24 - z, c, 2); line(56, 24 - z, 52, 28 - z, c, 2); line(52, 28 - z, 56, 28 - z, c, 2);
      line(58, 17 - z, 61, 17 - z, c); line(61, 17 - z, 58, 20 - z, c); line(58, 20 - z, 61, 20 - z, c);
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
return recliner_sofa_hi;
},
function(){
const cheese_foam_tea_hi = (() => {
  // 塩チーズ泡のお茶　12fps・48コマ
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

  const w = y => 17 - (y - 14) * 0.09;
  const tea = M(C.orange, 0, -0.04), foam = M("8a6a40 c9a666 ecd391 fbeab0 fff6d4 fffdf0", 7, 0.04),
    glass = M("4a6284 7b97b6 a9c4da cfe2ee eef8fd ffffff"), straw = M(C.red), strawW = M(C.cream);
  const stem = mk(() => {
    seg(42, 24, 50, 6, 2.2, 2.2, strawW);
    for (let k = 0; k < 6; k++) { const t = k / 6 + 0.03; seg(42 + 8 * t + 0.6, 24 - 18 * t - 1.3, 42 + 8 * t + 1.1, 24 - 18 * t - 2.4, 2.2, 2.2, straw); }
    line(49, 6, 42, 22, W);
    ell(50, 6, 2.2, 1, col(red, 0.1));
  });
  const cup = mk(() => {
    part(() => {
      poly([[34 - w(12) - 1, 12], [34 + w(12) + 1, 12], [34 + w(60) + 1, 60], [34 - w(60) - 1, 60]], glass, 0.06);
      ell(34, 59, 13.5, 4, glass, -0.08);
    });
    shape(18, 24, 50, 58.5, (x, y, X, Y) => {
      const half = w(y) - 1, u = (x - 34) / half;
      if (y < 24 || Math.abs(u) > 1 || y > 56 + 2.6 * Math.sqrt(1 - u * u)) return 0;
      let v = 0.56 - 0.3 * u * u - 0.14 * u - (y - 24) * 0.0075 + Math.pow(Math.max(0, 1 - Math.abs(u + 0.74) * 6), 2) * 0.35;
      v += (vn(X * 0.09 + vn(Y * 0.07, 3) * 3, Y * 0.045) - 0.5) * 0.24;
      if (y > 52) v += (y - 52) * 0.035 * (1 - u * u);
      return paint(tea, v, X, Y);
    });
    ring(34, 56, 12.5, 3.4, 1.1, tea, 0.12);
  });
  const ice = a => mk(() => {
    const c = Math.cos(a), s = Math.sin(a);
    const p = (x, y) => [20 + x * c - y * s, 20 + x * s + y * c];
    poly([p(-5, -5), p(5, -5), p(5, 5), p(-5, 5)], tea, 0.14, 2);
    poly([p(-3, -3), p(3, -3), p(3, 3), p(-3, 3)], tea, 0.04, 1.2);
    line(...p(-4, -4), ...p(3, -4), col(gold, 0.95)); line(...p(-4, -4), ...p(-4, 3), col(gold, 0.95));
    dot(...p(-2, -2), W, 3, 3); dot(...p(1.5, 1.5), col(gold, 0.85));
  });
  const ice1 = ice(0.3), ice2 = ice(-0.4);
  const crown = mk(() => {
    part(() => {
      ell(34, 14, 15.5, 5, foam);
      ell(27, 12, 6, 3.2, foam, 0.1);
      ell(38, 12, 7, 3.6, foam, 0.08);
      ell(32, 14.5, 4, 2, foam, 0.12);
      for (const [x, y] of [[23, 14], [29, 16], [36, 15], [44, 13], [40, 17], [26, 10], [39, 10], [33, 12]]) { dot(x, y, col(gold, 0.66), 1, 1); dot(x + 0.5, y - 0.5, W, 1, 1); }
    });
  });
  const front = mk(() => {
    ell(19, 30, 1, 1.3, glass, 0.2);
  });
  function scene(f) {
    const ph = f * TAU / 48;
    const sink = Math.round(1.5 * Math.sin(ph));
    stamp(stem);
    stamp(cup);
    stamp(ice1, 8, 19 + Math.sin(ph + 1));
    stamp(ice2, 20, 25 + Math.sin(ph + 3));
    const foamB = 28 + sink;
    shape(17, 14, 51, foamB + 1, (x, y, X, Y) => {
      const half = w(y) - 1, u = (x - 34) / half;
      if (y < 14 || Math.abs(u) > 1 || y > foamB + 0.7 * Math.sin(x * 0.9 + ph)) return 0;
      let v = 0.78 - 0.2 * u * u - 0.14 * u - (y - 14) * 0.012 + (vn(X * 0.3, Y * 0.3) - 0.5) * 0.22;
      if (y > foamB - 2.2) v -= 0.14;
      return paint(foam, v, X, Y);
    });
    const drips = [[23, 0, 8], [30, 16, 11], [39, 30, 9], [45, 8, 6]];
    for (const [x, off, len] of drips) {
      const k = (f + off) % 48;
      const l = len * (k < 36 ? k / 36 : (48 - k) / 12);
      seg(x, foamB - 1.5, x, foamB + l, 1.4, 1.5, foam, -0.14);
      if (l > 3) dot(x - 0.6, foamB + l - 0.6, W);
    }
    stamp(crown, 0, sink / 2);
    const salt = [[25, 13], [31, 15], [37, 11], [42, 15], [33, 10], [46, 13], [22, 15]];
    salt.forEach(([x, y], n) => {
      const k = (f + n * 7) % 24, yy = y + Math.round(sink / 2);
      dot(x, yy, col(blue, 0.82), 3, 2); dot(x, yy - 0.4, W, 1, 1);
      if (k < 8) spark(x, yy, k < 3 || k > 5 ? 1 : 3, col(blue, 0.7), W);
    });
    line(20, 18, 21, 50, W, 2); line(21.8, 30, 22, 36, col(cream, 0.85));
    line(48, 19, 46.6, 50, col(blue, 0.85));
    line(23, 58.6, 44, 58.6, col(gray, 0.85), 2); line(27, 61, 41, 61, col(gray, 0.65));
    stamp(front, 0, (f % 48) / 48 * 24);
    for (const [x, y] of [[24, 42], [45, 36], [22, 52], [43, 51], [48, 24]]) { ell(x, y, 0.9, 1.2, col(cream, 0.75)); dot(x - 0.3, y - 0.4, W, 1, 1); }
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cheese_foam_tea_hi;
},
function(){
const whirligig_hi = (() => {
  // 風で働く木の風車人形　12fps・48コマ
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

  const oak = M(C.wood, 2), plank = M(C.wood, 1, 0.08), paintR = M(C.red, 1), paintW = M(C.cream, 1, -0.05),
    plaid = M(C.red, 3), trou = M(C.blue, 3, -0.12), steel = M(C.gray, 6), face = M(C.skin, 0, 0.06), hat = M(C.green, 3);
  const stand = mk(() => {
    part(() => {
      box(26.5, 39.5, 33.5, 59.5, oak);
      poly([[18, 58], [43, 58], [47, 63], [14, 63]], plank);
      line(15, 61, 46, 61, col(wood, 0.2));
      for (const x of [19, 42]) dot(x, 59.6, col(gray, 0.6));
    });
  });
  const beam = mk(() => {
    part(() => {
      box(11.5, 37.5, 61.5, 42.5, plank);
      for (let x = 16; x < 60; x += 9) { ell(x, 40, 0.9, 0.9, gray); dot(x, 40, K, 1, 1); }
    });
    part(() => { seg(19, 38, 19, 22, 2, 1.6, oak); });
  });
  const blade = m => mk(() => {
    part(() => {
      box(18.5, 19.5, 26.5, 21.5, oak);
      poly([[23, 20], [34, 14], [34, 20], [25, 22]], m, 0.04, 1.4);
      line(25, 19.6, 33, 15.6, col(cream, 0.9)); line(26, 21, 33, 19.4, col(wood, 0.25));
      dot(32, 18, col(gray, 0.8));
    });
  });
  const b1 = blade(paintR), b2 = blade(paintW);
  const hub = mk(() => { ell(19, 21, 3.5, 3.5, gold); ring(19, 21, 2.2, 2.2, 0.8, gold, -0.25); dot(18.4, 20.4, W); });
  const legs = mk(() => {
    part(() => {
      seg(41, 31, 39, 37, 2, 1.8, trou); seg(44, 31, 46, 37, 2, 1.8, trou, 0.08);
      box(35.5, 35.5, 40.5, 37.5, M(C.wood, 4, -0.2)); box(44.5, 35.5, 49.5, 37.5, M(C.wood, 4, -0.2));
    });
  });
  const torso = mk(() => {
    part(() => {
      seg(42, 23, 42, 31, 4.6, 4, plaid);
      for (const x of [39.5, 42, 44.5]) line(x, 21, x, 30, col(red, 0.18));
      for (const y of [22.5, 25.5]) line(38, y, 46, y, col(red, 0.18));
      box(38.5, 28.5, 45.5, 30.5, M(C.wood, 4, -0.1)); dot(42, 29.5, col(gold, 0.7), 3, 2);
    });
  });
  const head = mk(() => {
    part(() => {
      ell(43, 15, 5.5, 5.5, face);
      poly([[36, 13], [43, 5], [50, 11], [50, 13]], hat);
      line(37, 13, 50, 13, col(green, 0.7), 2);
      dot(43, 5.5, col(red, 0.7), 3, 3);
      poly([[41, 17], [49, 17], [46, 23], [42, 21]], M(C.wood, 8, 0.06));
      line(44, 18, 48, 18, col(wood, 0.2));
    });
    ell(46.4, 15.3, 0.8, 1.2, K); dot(46.2, 14.8, W, 1, 1);
    ell(48.4, 16.4, 1.1, 0.9, col(skin, 0.35));
  });
  const log = mk(() => {
    part(() => {
      box(51.5, 31, 61.5, 37.8, M(C.wood, 2, -0.1));
      ell(56.5, 31, 5, 2.2, M(C.wood, 0, 0.18));
      ring(56.5, 31, 3.4, 1.5, 0.45, col(wood, 0.5)); ring(56.5, 31, 1.6, 0.8, 0.4, col(wood, 0.4));
      line(53, 34, 53, 37, col(wood, 0.15)); line(59, 33, 59, 36, col(wood, 0.15));
    });
  });
  // 肩(44,24)を支点にした斧と腕
  const axe = mk(() => {
    part(() => {
      seg(42, 25, 59, 24, 0.9, 0.9, M(C.wood, 0, 0.15));
      poly([[56, 23], [61, 23], [63, 31], [55, 30]], steel, 0.02, 1.4);
      line(55.4, 29.8, 62.6, 30.8, W); dot(58.5, 24.4, col(gray, 0.2));
    });
  });
  const arm = mk(() => {
    part(() => { seg(42, 24, 53, 24, 2.2, 1.8, plaid); line(45, 22.6, 45, 25.4, col(red, 0.18)); line(49, 22.6, 49, 25.4, col(red, 0.18)); ell(53, 24, 2, 2, face); });
  });
  function scene(f) {
    const t = f / 48;
    const sway = Math.sin(t * Math.PI * 4);
    stamp(stand);
    const tw = 8 + sway * 4;
    part(() => {
      seg(22, 41, 14, 45 + sway, 1, 1, oak);
      poly([[16, 44 + sway], [15 - tw, 39 + sway * 3], [17 - tw, 46 + sway * 2], [15 - tw, 54 + sway], [16, 48 + sway]], paintR);
      line(15, 46 + sway, 18 - tw, 46 + sway * 2, col(cream, 0.9), 2);
      line(15.4, 44.6 + sway, 16 - tw, 40 + sway * 3, col(red, 0.8));
    });
    stamp(beam);
    const rot = t * Math.PI * 4;
    for (let k = 0; k < 4; k++) blit(k % 2 ? b1 : b2, rot + k * Math.PI / 2 + 0.4, 19, 21);
    stamp(hub);
    const c = f % 12;
    const sw = c < 6 ? -1.05 - 0.15 * Math.sin(c / 6 * Math.PI) : c < 8 ? -0.5 + (c - 6) * 0.9 : c < 10 ? 0.55 : 0.55 - (c - 9) * 0.55;
    const lean = sw > 0 ? 2 : 0;
    stamp(legs);
    stamp(torso, lean, 0);
    stamp(head, lean, 0);
    stamp(log);
    blit(axe, sw, 44, 24, lean, 0);
    blit(arm, sw, 44, 24, lean, 0);
    if (c >= 8 && c < 11) {
      const d = c - 7;
      rect(52 - d * 2, 27 - d * 2, 2, 2, col(wood, 0.8)); rect(60 + d, 28 - d * 3, 2, 1, col(wood, 0.7)); rect(56 + d, 25 - d * 2, 1, 2, col(wood, 0.6));
      spark(56, 29, 4 - d, col(gold, 0.6), W);
    }
    const d = (f * 2) % 12;
    line(40 + d, 48, 46 + d, 48, col(gray, 0.55)); line(36 + (d + 6) % 12, 53, 40 + (d + 6) % 12, 53, col(gray, 0.7));
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whirligig_hi;
},
function(){
const uneven_bars_hi = (() => {
  // 段違い平行棒の回転　12fps・48コマ
  const S = 76, N = 48, PX0 = 3, PY0 = 4;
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

  const steel = M(C.gray, 6, 0.02), bar = M(C.wood, 1, 0.12), mat = M(C.blue, 4, -0.02),
    leo = M(C.pink, 3), leoD = M(C.pink, 0, -0.15), hair = M(C.wood, 8, -0.08), face = M(C.skin, 0, 0.08), leg = M(C.skin);
  const HX = 28, HY = 31, LX = 47, LY = 44, A0 = -1.75;
  const rig = mk(() => {
    for (const [x, y, l, r] of [[HX, HY, -10, 7], [LX, LY, -6, 9]]) {
      part(() => {
        seg(x, y, x + l, 61, 1.2, 1.4, steel, 0.06); seg(x, y, x + r, 61, 1.2, 1.4, steel, -0.12);
        line(x - 0.5, y + 1, x + l - 0.5, 60, col(gray, 0.95));
        const m = (61 - y) * 0.6;
        line(x + l * 0.6, y + m, x + r * 0.6, y + m, col(gray, 0.45));
      });
    }
    part(() => {
      box(7.5, 60.5, 64.5, 64.8, mat);
      line(9, 62.6, 63, 62.6, col(blue, 0.25));
      for (let x = 12; x < 63; x += 8) line(x, 61, x, 64.4, col(blue, 0.18));
      for (let x = 9; x < 63; x += 1.5) dot(x, 61.4, col(blue, 0.82), 1, 1);
    });
    for (const [x, y] of [[HX, HY], [LX, LY]]) part(() => { ell(x, y, 2.6, 2.6, bar); ring(x, y, 1.6, 1.6, 0.6, bar, -0.2); dot(x - 0.6, y - 0.6, W); });
  });
  function scene(f) {
    stamp(rig);
    let gx, gy, a, bend = 0;
    if (f < 24) {
      gx = HX; gy = HY;
      a = A0 + TAU * ease(f, 0, 26);
      bend = 0.25 * Math.sin(a);
    } else if (f < 34) {
      const t = (f - 24) / 10;
      const a0 = A0 + TAU * ease(24, 0, 26);
      gx = HX + (LX - HX) * t; gy = HY + (LY - HY) * t - 14 * Math.sin(t * Math.PI);
      a = a0 + (TAU + 2.35 - a0) * t;
      bend = 1.8 * Math.sin(t * Math.PI);
    } else if (f < 38) {
      gx = LX; gy = LY;
      a = 2.35 + 0.45 * ease(f, 34, 38);
    } else {
      const t = (f - 38) / 10;
      gx = LX + (HX - LX) * t; gy = LY + (HY - LY) * t - 12 * Math.sin(t * Math.PI);
      a = 2.8 + (A0 + TAU - 2.8) * t;
      bend = -0.6 * Math.sin(t * Math.PI);
    }
    const dir = (r, q) => [r * Math.sin(q), r * Math.cos(q)];
    const sh = dir(6, a), hp = dir(15, a), kn = dir(6, a + bend), ft = dir(11.5, a + bend * 1.2);
    const Sx = gx + sh[0], Sy = gy + sh[1], Px = gx + hp[0], Py = gy + hp[1];
    const Kx = Px + kn[0], Ky = Py + kn[1], Ex = Px + ft[0], Ey = Py + ft[1];
    part(() => {
      seg(Px, Py, Kx, Ky, 2.9, 2.2, leg);
      seg(Kx, Ky, Ex, Ey, 2.1, 1.6, face);
      ell(Ex, Ey, 1.8, 1.8, cream);
    });
    part(() => {
      seg(Sx, Sy, Px, Py, 4.4, 3.4, leo);
      const mx = Sx + (Px - Sx) * 0.47, my = Sy + (Py - Sy) * 0.47, n = dir(3.6, a + Math.PI / 2);
      seg(mx - n[0], my - n[1], mx + n[0], my + n[1], 1, 1, gold, 0.08);
      seg(Sx - 1, Sy - 1, (Sx + Px) / 2 - 1, (Sy + Py) / 2 - 1, 1, 1, pink, 0.22);
      seg(Px - (Px - Sx) * 0.12, Py - (Py - Sy) * 0.12, Px, Py, 3.3, 3.3, leoD);
      for (let k = 1; k < 4; k++) dot(Sx + (Px - Sx) * (0.55 + k * 0.1), Sy + (Py - Sy) * (0.55 + k * 0.1), W, 1, 1);
    });
    const up = dir(1, a + Math.PI / 2);
    const hx = Sx + up[0] * 5.5, hy = Sy + up[1] * 5.5;
    part(() => {
      ell(hx, hy, 5.4, 5.4, face);
      ell(hx - 0.5, hy - 2.5, 5.4, 3.6, hair);
      ell(hx - 5, hy - 2, 2.6, 2.6, hair, -0.04);
      ell(hx - 3.6, hy - 2.6, 1, 1.4, col(red, 0.65));
    });
    ell(hx + 1.2, hy + 1.2, 0.7, 1.1, K); ell(hx + 3.4, hy + 1.2, 0.6, 1.1, K);
    dot(hx + 0.9, hy + 0.7, W, 1, 1); ell(hx + 1.4, hy + 3.4, 1.2, 0.7, col(pink, 0.55));
    part(() => {
      seg(gx, gy, Sx, Sy, 1.4, 1.7, face);
      ell(gx, gy, 1.8, 1.8, cream); dot(gx, gy, col(cream, 0.35));
    });
    const puff = (x, y, k) => {
      if (k < 0 || k > 8) return;
      for (let n = 0; n < 9; n++) {
        const q = n * 0.7, r = 3 + k * (0.8 + (n % 3) * 0.35);
        const s = k < 3 ? 1.5 : 0.8;
        const X = x + Math.cos(q) * r, Y = y + Math.sin(q) * r * 0.7 + k * 0.4;
        ell(X, Y, s, s, col(cream, n % 2 ? 0.8 : 0.55));
        dot(X + 1.6, Y - 1.2, col(gray, 0.85), 1, 1);
      }
    };
    puff(HX, HY, f - 24); puff(LX, LY, f - 34); puff(HX, HY, f < 8 ? f : -1);
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return uneven_bars_hi;
},
function(){
const princess_cake_hi = (() => {
  // 緑の丸いプリンセスケーキ　12fps・48コマ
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

  const marz = M("123a24 236034 3f9244 69bd50 9cdc68 cdf394 efffc8", 9, 0.02), sponge = M("7a4a18 b97c2e e0aa52 f4cf7c ffe9ae", 7),
    cr = M(C.cream, 7, 0.1), jam = M(C.red, 7), plate = M("5a6488 8d97b8 bcc6dc e2e9f4 ffffff"), leafM = M(C.green), rose = M(C.pink);
  const cx = 30, floor = 50, R = 23, H = 27, cut = 38;
  const top = x => floor - H * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x - cx) / R, 2.4)));
  const low = x => floor + 3 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / R, 2)));
  const green_ = (x, y, X, Y) => {
    const nx = (x - cx) / R, ny = (y - floor) / H;
    let v = lt(nx * 0.92, ny * 0.92, Math.sqrt(Math.max(0, 1 - nx * nx * 0.85 - ny * ny * 0.85))) * 0.86 + 0.04;
    if (y > low(x) - 1.3) v -= 0.18;
    return paint(marz, v, X, Y);
  };
  const inside = (x, y, X, Y) => {
    const d = y - top(x) - Math.sin(x * 1.3) * 0.25;
    if (d < 1.6) return paint(marz, 0.7, X, Y);
    if (y < 34) return paint(cr, 0.72 + (vn(X * 0.2, Y * 0.2) - 0.5) * 0.4, X, Y);
    if (y < 36.6) return paint(jam, 0.6, X, Y);
    if (y < 40) return paint(sponge, 0.66, X, Y);
    if (y < 42.8) return paint(cr, 0.7 + (vn(X * 0.2, Y * 0.2) - 0.5) * 0.3, X, Y);
    if (y < 44.6) return paint(jam, 0.42, X, Y);
    return paint(sponge, y < 49.5 ? 0.62 : 0.4, X, Y);
  };
  const dome = (x0, x1, fill) => shape(x0, 22, x1, 53.5, (x, y, X, Y) => (x < x0 || x > x1 || y < top(x) || y > low(x) ? 0 : fill(x, y, X, Y)));
  const dish = mk(() => {
    part(() => { ell(34, 54, 30, 9, plate, -0.04); });
    ring(34, 53.5, 26, 7, 1.2, plate, -0.1);
    ring(34, 53.8, 29, 8.4, 0.8, col(gold, 0.6));
  });
  const whole = mk(() => part(() => { dome(7, 53, green_); line(cut, top(cut) + 1, cut, 52, col(green, 0.35)); line(cut + 0.6, top(cut) + 1.6, cut + 0.6, 51, col(lime, 0.7)); }));
  const leftCut = mk(() => part(() => { dome(7, cut - 6.5, green_); dome(cut - 6.5, cut - 0.5, inside); line(cut - 6.5, top(cut - 6.5) + 1.5, cut - 6.5, low(cut - 6.5) - 1, col(green, 0.25)); }));
  const slice = mk(() => part(() => { dome(cut - 0.5, cut + 5.5, inside); dome(cut + 5.5, 53, green_); line(cut + 5.5, top(cut + 5.5) + 1.5, cut + 5.5, low(cut + 5.5) - 1, col(green, 0.25)); }));
  const deco = mk(() => {
    for (const [x, y] of [[16, 34], [22, 28], [13, 43], [26, 44], [19, 47], [33, 29], [17, 40], [24, 36], [30, 45], [12, 37]]) dot(x, y, col(cream, 0.85), 1, 1);
    part(() => {
      poly([[16, 27], [24, 20], [28, 26], [22, 30]], leafM);
      poly([[33, 24], [41, 19], [44, 26], [37, 29]], leafM, 0.06);
      line(18, 27, 26, 24, col(green, 0.85)); line(34, 25, 42, 22, col(green, 0.85));
      line(21, 26, 22, 23, col(green, 0.8)); line(38, 23, 39, 26, col(green, 0.8));
    });
    part(() => { ell(29, 21, 8, 6.5, rose); });
    ring(29, 20.6, 6.2, 4.8, 1.1, rose, -0.14);
    ring(29.6, 20, 4, 3.2, 1, rose, 0.12);
    ring(30, 19.6, 2.3, 1.8, 0.9, rose, -0.2);
    line(22.4, 23, 25.4, 26, col(pink, 0.22)); line(33, 25.4, 36, 22, col(pink, 0.3));
    line(24, 18, 27, 15.5, col(pink, 0.95)); dot(31, 26.4, col(pink, 0.3));
    for (let x = 12; x <= 34; x += 7) {
      const y = low(x);
      part(() => { ell(x, y, 3.2, 2.6, cr); ring(x, y, 2, 1.6, 0.6, cr, -0.2); ell(x, y - 2.4, 1.2, 1.4, cr, 0.1); });
    }
  });
  function scene(f) {
    const o = ease(f, 8, 18) - ease(f, 34, 44);
    stamp(dish);
    if (o > 0.02) { stamp(leftCut); stamp(slice, o * 11, o * 4); }
    else stamp(whole);
    stamp(deco);
    const k = f % 24;
    if (k < 8) spark(16, 24, k < 4 ? 2 : 1);
    if (o > 0.9) spark(56, 24, f % 4 < 2 ? 3 : 2);
  }

  return function(frame = 0) {
    out.fill(0);
    cur = base;
    scene(((frame % N) + N) % N);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return princess_cake_hi;
},
function(){
const detection_eye_hi = (() => {
  // 発見される度合いの目　12fps・48コマ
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

  const bezel = M("14162a 2a2d44 454a68 6a7298 9aa4c8 cdd6ee", 6), core = M("0e0a1c 1c1438 2a2458 3a3a7c 4c58a0", 5, 0.02),
    lid = M(C.gray, 0, 0.04), sclera = M(C.cream, 0, 0.04);
  const hot = [M(C.gold), M(C.orange), M(C.red)];
  function scene(f) {
    const p = ease(f, 4, 30) - ease(f, 43, 47);
    const full = f >= 30 && f < 43;
    const cx = 34 + (full ? (f % 2 ? 1 : -1) : 0), cy = 34;
    const m = p < 0.4 ? hot[0] : p < 0.7 ? hot[1] : hot[2];
    part(() => {
      shape(cx - 28, cy - 28, cx + 28, cy + 28, (x, y, X, Y) => {
        const ex = x - cx, ey = y - cy, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= 28 || d < 22) return 0;
        const s = (d - 25) / 3, v = lt(ex / d * s, ey / d * s, Math.sqrt(1 - s * s * 0.96));
        let q = Math.atan2(ey, ex) / TAU + 0.25;
        if (q < 0) q += 1;
        if (p > 0.02 && q <= p + 0.001) {
          if (full && f % 4 < 2) return paint(m, v * 0.7 + 0.38, X, Y);
          return paint(m, v * 0.75 + 0.1 + (p - q < 0.035 ? 0.3 : 0), X, Y);
        }
        return paint(bezel, v * 0.62, X, Y);
      });
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + Math.PI / 8, c = Math.cos(a), s = Math.sin(a);
        line(cx + c * 22.3, cy + s * 22.3, cx + c * 27.6, cy + s * 27.6, K, 2);
      }
    });
    const open = ease(f, 6, 30) - ease(f, 42, 47);
    part(() => {
      ell(cx, cy, 19.4, 19.4, core);
      ring(cx, cy, 19.4, 19.4, 1.4, bezel, 0.05);
      ring(cx, cy, 15.5, 15.5, 0.6, col(purple, 0.2));
      for (let k = 0; k < 24; k++) { const a = k * TAU / 24; dot(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, col(purple, 0.45), 1, 1); }
    });
    const h = 11 * open;
    if (h < 1.5) {
      part(() => {
        shape(cx - 14, cy - 3, cx + 14, cy + 6, (x, y, X, Y) => {
          const u = (x - cx) / 14, yy = cy + 4 * (1 - u * u);
          if (Math.abs(u) > 1 || y < yy - 1.7 || y > yy + 1.3) return 0;
          return paint(lid, 0.82 - (y - yy + 1.7) * 0.14 - u * 0.18, X, Y);
        });
        for (const x of [-10, -4, 4, 10]) seg(cx + x, cy + 5, cx + x * 1.3, cy + 10, 0.9, 0.55, lid, -0.04);
      });
    } else {
      const lidAt = x => h * Math.max(0, 1 - Math.pow((x - cx) / 16.5, 2));
      const iris = full ? M(C.red, 0, 0.12) : p > 0.7 ? M(C.red) : p > 0.4 ? M(C.orange) : M(C.gold, 0, -0.08);
      part(() => {
        shape(cx - 16.5, cy - 13, cx + 16.5, cy + 11, (x, y, X, Y) => {
          const l = lidAt(x), t = cy - l, b = cy + l * 0.85;
          if (Math.abs(x - cx) > 16.5 || y < t - 2 || y > b + 1) return 0;
          if (y < t - 0.6) return paint(lid, 0.85, X, Y);
          if (y < t + 0.3) return col(bezel, 0.25);
          if (y > b) return paint(lid, 0.5, X, Y);
          const ex = x - cx, ey = y - cy, r = Math.sqrt(ex * ex + ey * ey);
          if (r < 8) {
            const spoke = vn(Math.atan2(ey, ex) * 7 + 20, r * 0.25) - 0.5;
            if (full) {
              if (r < 3) return W;
              if (r < 5.5) return paint(hot[0], 0.82 + spoke * 0.3, X, Y);
              return paint(iris, 0.55 + spoke * 0.4, X, Y);
            }
            if (r > 6.9) return col(iris, 0.12);
            if (r < 2.8 + 0.4 * p) return col(dark, r < 2 ? 0 : 0.15);
            return paint(iris, 0.62 + (ex + ey) * 0.028 + spoke * 0.55, X, Y);
          }
          return paint(sclera, 0.78 - (r - 8) * 0.026 - Math.max(0, 1 - (y - t) / 3) * 0.35, X, Y);
        });
        if (!full && h > 5) { ell(cx - 2.2, cy - 3, 1.6, 1.4, W); dot(cx + 2.8, cy + 3, W); }
      });
    }
    if (full) {
      spark(cx - 3, cy - 3, f % 4 < 2 ? 5 : 3, col(gold, 0.6), W);
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4, r = 28.5 + (f % 2);
        seg(34 + Math.cos(a) * r, 34 + Math.sin(a) * r, 34 + Math.cos(a) * (r + 6), 34 + Math.sin(a) * (r + 6), 1.3, 0.6, f % 4 < 2 ? red : orange, 0.1);
      }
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
return detection_eye_hi;
},
function(){
const monk_spade_hi = (() => {
  // 武僧の月牙鏟　12fps・48コマ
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

  const shaft = M(C.wood, 1, 0.04), brass = M(C.gold, 6), steel = M("262c42 4a5470 76849e a8b6cc d4deec f8fcff", 6, 0.04),
    wrap = M(C.red, 3);
  const spade = mk(() => {
    part(() => {
      box(12.5, 32.5, 54.5, 35.6, shaft, 0, 1);
      for (const x of [15, 24, 42, 51]) { box(x - 0.5, 31.5, x + 2.5, 36.5, brass, 0, 1); line(x + 1, 32, x + 1, 36, col(gold, 0.3)); }
      box(28.5, 32.3, 38.5, 35.8, wrap, -0.05, 0.8);
      for (let x = 29.5; x < 38; x += 1.8) line(x, 32.6, x + 1.6, 35.4, col(red, 0.14));
    });
    part(() => {
      poly([[53, 31], [56, 32], [62, 24], [65, 29], [66, 34], [65, 39], [62, 44], [56, 36], [53, 37]], steel, 0, 2.4);
      seg(55, 34, 61, 34, 0.7, 0.7, steel, 0.2);
      ell(60, 34, 2.1, 2.1, steel, -0.2); ell(60, 34, 0.9, 0.9, col(gray, 0.1));
      line(63, 27.5, 65, 34, W); line(65, 34.5, 62.5, 42, col(gray, 0.9));
      for (let y = 29; y < 40; y += 2) dot(63.4, y, col(gray, 0.45), 1, 1);
    });
    part(() => {
      shape(0, 22, 24, 46, (x, y, X, Y) => {
        const d1 = Math.hypot(x - 12, y - 34), d2 = Math.hypot(x - 3, y - 34);
        if (d1 > 10.5 || d2 < 10) return 0;
        let v = 0.62 - (y - 34) * 0.022;
        if (d2 < 11.6) v += 0.32; else if (d1 > 9.2) v -= 0.2; else if (d2 < 12.4) v -= 0.14;
        return paint(steel, v, X, Y);
      });
      box(9.5, 31.5, 15, 36.5, brass, 0, 1);
      dot(11, 33, W); line(13.5, 32, 13.5, 36, col(gold, 0.3));
    });
  });
  function scene(f) {
    const spin = TAU * ease(f, 14, 38);
    const a = -0.9 + spin;
    const jing = f < 14 || f >= 38 ? Math.sin(f * Math.PI / 3) * 2 : 0;
    const c = Math.cos(a), s = Math.sin(a);
    blit(spade, a, 34, 34);
    for (const [lx, side] of [[51, 1], [47, -1], [17, 1], [22, -1]]) {
      const bx = 34 + (lx - 34) * c - side * 4 * s, by = 34 + (lx - 34) * s + side * 4 * c;
      const x = bx + side * jing * 0.5, y = by + 3;
      part(() => { ring(x, y, 3.7, 3.9, 1.5, brass, 0.06); dot(x - 2, y - 2, W, 1, 1); });
    }
    if (spin > 0.3 && spin < 6) {
      for (let k = 0; k < 40; k++) {
        const q = a - 0.35 - k * 0.025;
        const m = col(blue, 0.95 - k * 0.012);
        if (k % 9 < 7) {
          dot(34 + Math.cos(q) * 30, 34 + Math.sin(q) * 30, m, k < 14 ? 2 : 1, k < 14 ? 2 : 1);
          dot(34 - Math.cos(q) * 30, 34 - Math.sin(q) * 30, m, k < 14 ? 2 : 1, k < 14 ? 2 : 1);
          if (k < 24) dot(34 + Math.cos(q) * 27, 34 + Math.sin(q) * 27, col(blue, 0.8), 1, 1);
        }
      }
    } else {
      const k = f % 12;
      if (k < 5) {
        const x = 34 + c * 16, y = 34 + s * 16;
        spark(x + 10, y + 6, k < 3 ? 2 : 1);
        line(52, 50, 55, 53, col(gold, 0.6), 2); line(56, 47, 60, 48, col(gold, 0.6), 2);
      }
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
return monk_spade_hi;
},
function(){
const chloroplast_hi = (() => {
  // 光合成する葉緑体　12fps・48コマ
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

  const skinOut = M("0d3a2c 196040 2e8a48 58b452 94d866 d6f79a", 7, 0.02), stroma = M("123c30 1f6044 317e4a 4a9c50 74bc5c", 7),
    disc = M("0d2a28 163f33 23674a 379a52 5cb852", 0, 0.04), discL = M("2e7a28 5caa30 9ad838 d8f860 fbffc0", 0, 0.08), sun = M(C.gold);
  const stacks = [[15, 5], [27, 7], [40, 6], [51, 4]];
  const cellBody = mk(() => {
    part(() => { ell(33, 39, 29, 21, skinOut); });
    ring(33, 39, 26.4, 18.4, 1.2, M(C.green, 0, -0.22));
    ell(33.5, 39.5, 25, 17, stroma, -0.06);
    line(14, 40, 54, 36, col(green, 0.42), 2); line(16, 46, 50, 46, col(green, 0.42), 2);
    line(14, 39, 54, 35, col(green, 0.68)); line(16, 45, 50, 45, col(green, 0.68));
    for (const [x, y] of [[19, 30], [33, 26], [47, 29], [56, 40], [44, 53], [21, 52], [10, 40], [34, 49]]) { ell(x, y, 1.4, 1.1, lime, -0.15); }
    for (let k = 0; k < 26; k++) { const a = k * TAU / 26; dot(33 + Math.cos(a) * 27.6, 39 + Math.sin(a) * 19.6, col(lime, 0.66), 1, 1); }
  });
  const thylakoid = m => mk(() => {
    part(() => {
      ell(20, 20.4, 5.7, 2.1, m, -0.22);
      ell(20, 19.4, 5.4, 1.7, m, 0.12);
      ring(20, 19.4, 4, 1.1, 0.4, m, 0.3);
    });
  });
  const off = thylakoid(disc), on = thylakoid(discL);
  const solar = mk(() => { part(() => { ell(10, 10, 5.7, 5.7, sun, 0.08); ring(10, 10, 4, 4, 0.8, sun, -0.14); dot(8, 8, W, 3, 3); }); });
  function scene(f) {
    const b = Math.round(Math.sin(f * TAU / 48));
    stamp(cellBody, 0, b);
    stacks.forEach(([x, n], s) => {
      const lit = (f + 48 - s * 12) % 48 < 12;
      const bottom = 45 + b + (s === 1 ? 7 : s === 2 ? 5 : 1);
      line(x, bottom, x, bottom - (n - 1) * 3, col(green, 0.2), 2);
      for (let k = 0; k < n; k++) stamp(lit ? on : off, x - 20, bottom - k * 3 - 20);
      if (lit) spark(x + 4, bottom - n * 3 + 2, (f + 48 - s * 12) % 48 < 6 ? 3 : 1, col(gold, 0.6), W);
    });
    stacks.forEach(([x, n], s) => {
      const k = (f + 48 - s * 12 + 10) % 48;
      if (k < 12) {
        const t = k / 11;
        const ty = 44 - n * 3 + (s === 1 ? 7 : s === 2 ? 5 : 1);
        const px = x - 12 * (1 - t), py = 7 + (ty - 7) * t;
        line(px - 4.5, py - 7, px - 2, py - 3.5, col(gold, 0.55), 2);
        ell(px, py, 3, 3, sun, 0.1); dot(px - 1, py - 1, W, 3, 3);
      }
    });
    for (let n = 0; n < 5; n++) {
      const k = (f + n * 10) % 48;
      const x = 48 + (n % 3) * 5 + Math.sin(k / 5 + n) * 2, y = 30 - k * 0.5, r = 1.6 + k / 24;
      ring(x, y, r + 0.6, r + 0.6, 0.9, blue, 0.08);
      dot(x - r * 0.4, y - r * 0.4, W); dot(x + r * 0.45, y + r * 0.45, col(blue, 0.85), 1, 1);
    }
    stamp(solar);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + (f % 12) / 12 * Math.PI / 4;
      line(10 + Math.cos(a) * 7.2, 10 + Math.sin(a) * 7.2, 10 + Math.cos(a) * 8.8, 10 + Math.sin(a) * 8.8, col(gold, 0.6), 2);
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
return chloroplast_hi;
},
function(){
const chef_toque_hi = (() => {
  // 背高のコック帽　12fps・48コマ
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

  const linen = M("6e6a8a a5a3bc cfcdda e9e7ee f9f8fa ffffff", 3, 0.04), puffM = M("77728e aaa6bc d3d0dc ece9ef fbfafb ffffff", 3, 0.05);
  const puff = (cx, cy, rx, ry, folds) => mk(() => {
    part(() => {
      ell(cx, cy, rx, ry, puffM);
      for (const [a, l] of folds) {
        const x = cx + Math.cos(a) * rx * 0.86, y = cy + Math.sin(a) * ry * 0.86;
        const mx = cx + Math.cos(a + 0.2) * rx * l, my = cy + Math.sin(a + 0.2) * ry * l;
        line(x, y, mx, my, col(cream, 0.3)); line(x + 0.6, y + 0.3, mx + 0.6, my + 0.3, W);
      }
    });
  });
  const left = puff(21, 22, 11, 11, [[2.4, 0.45], [3.2, 0.4], [4.2, 0.5]]), right = puff(47, 22, 11, 11, [[0.7, 0.45], [-0.1, 0.4], [-1.0, 0.5]]),
    crown = puff(34, 17, 13, 12, [[-2.4, 0.4], [-1.5, 0.55], [-0.6, 0.4], [2.6, 0.5], [0.4, 0.5]]);
  const band = mk(() => {
    part(() => {
      ell(34, 59, 17, 3, linen, -0.08);
      shape(16.5, 45.5, 50.5, 59, (x, y, X, Y) => {
        const u = (x - 33.5) / 17;
        if (Math.abs(u) > 1) return 0;
        return paint(linen, 0.74 - 0.3 * u * u - 0.2 * u + (y > 56.5 ? -0.1 : 0), X, Y);
      });
    });
    line(17, 46.5, 50, 46.5, col(cream, 0.3), 2); line(17, 48, 50, 48, W);
    line(17, 54.6, 50, 54.6, col(cream, 0.25)); line(17, 55.6, 50, 55.6, W);
    for (let x = 17.5; x < 50; x += 1.5) { dot(x, 57.4, col(cream, 0.3), 1, 1); dot(x, 52.8, col(cream, 0.4), 1, 1); }
    for (let x = 22; x < 48; x += 6) { line(x, 49.5, x, 52, col(cream, 0.45)); line(x + 0.6, 49.5, x + 0.6, 52, W); }
  });
  function scene(f) {
    const ph = f * TAU / 48;
    const s = Math.sin(ph * 2) * 1.8, q = Math.round(Math.sin(ph * 2 + 1));
    stamp(left, s, q);
    stamp(right, s, -q);
    stamp(crown, s * 1.4, -q);
    part(() => {
      poly([[18, 46], [13 + s * 0.6, 27], [23 + s, 24], [34 + s, 28], [45 + s, 24], [55 + s * 0.6, 27], [50, 46]], linen, 0.1, 1.4);
      shape(13, 27, 55, 45.6, (x, y, X, Y) => {
        const u = (x - 34 - s * (46 - y) / 30) / (16 + (46 - y) * 0.25);
        if (Math.abs(u) > 0.94 || y < 29 + Math.abs(Math.sin(u * 5 * Math.PI)) * 2.2) return 0;
        const g = (u + 1) * 5, t = g - Math.floor(g);
        let v = 0.66 + 0.3 * Math.sin(t * Math.PI) - 0.2 * u - 0.24 * u * u - (t > 0.7 ? (t - 0.7) * 0.5 : 0);
        if (t < 0.12) v -= 0.22;
        if (y > 43.5) v -= (y - 43.5) * 0.07;
        return paint(linen, v, X, Y);
      });
    });
    line(24 + s, 25, 27 + s, 30, col(cream, 0.35)); line(45 + s, 25, 42 + s, 30, col(cream, 0.35));
    stamp(band);
    for (const [x0, off] of [[6, 0], [62, 24]]) {
      const k = (f + off) % 48;
      const y = 46 - k * 0.55;
      for (let n = 0; n < 24; n++) {
        const x = x0 + Math.sin((n / 2 + k) / 2.6) * 2.4;
        const r = n < 6 ? 0.6 : n < 16 ? 1 : 0.6;
        ell(x, y - n * 0.5, r, r, col(gray, n < 8 ? 0.62 : n < 16 ? 0.74 : 0.85));
      }
    }
    for (const [x, y, off] of [[8, 12, 0], [58, 8, 12], [61, 34, 24], [6, 38, 36]]) {
      const k = (f + off) % 48;
      if (k < 20) spark(x, y, k < 4 || k > 15 ? 1 : k < 8 || k > 11 ? 3 : 4, col(gold, 0.55), col(gold, 0.82));
      else spark(x, y, 1, col(gold, 0.4), col(gold, 0.65));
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
return chef_toque_hi;
}
]);
