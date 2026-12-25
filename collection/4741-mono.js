window.pixelBatch("4741-mono",[
function(){
const neck_fan_mono = (() => {
  // 首かけ扇風機 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const bob = Math.sin(ph);
  const path = BZ([14, 30], [5, 68], [63, 68], [54, 30], 26);
  const shade = (X, Y) => 0.98 - Math.max(0, X - 24) / 70 - Math.max(0, Y - 50 - bob) / 60;
  G(() => CV(path.map(p => [p[0], p[1] + bob]), 6.6, 6.6, shade));
  const inner = [], shine = [];
  for (let i = 2; i <= 24; i++) {
    const p = path[i];
    const nx = 34 - p[0], ny = 34 - p[1], l = Math.hypot(nx, ny) || 1;
    inner.push([p[0] + nx / l * 3, p[1] + ny / l * 3 + bob]);
    shine.push([p[0] - nx / l * 4, p[1] - ny / l * 4 + bob]);
  }
  PL(inner, 1);
  PL(shine.slice(2, 10), 2, 2);
  for (const [x, s] of [[14, -1], [54, 1]]) {
    G(() => ball(x, 29 + bob, 9, 9.5, 0.45, 1.1));
    E(x, 27.5 + bob, 6.8, 5.8, 1);
    E(x, 27.5 + bob, 5.8, 4.8, 0);
    for (let k = 0; k < 3; k++) {
      const a = t * TAU * 4 + k * TAU / 3;
      LN(x, 27.5 + bob, x + Math.cos(a) * 4.6, 27.5 + bob + Math.sin(a) * 3.6, 2, 3);
    }
    E(x, 27.5 + bob, 1.7, 1.5, 1);
    R(x - 0.4, 27.1 + bob, 0.8, 0.8, 0);
    const on = (f + (s > 0 ? 6 : 0)) % 12 < 7;
    G(() => E(x + s * 2, 35.8 + bob, 1.4, 1.2, on ? 1 : 0), 1.5);
    if (on) for (const [dx, dy] of [[-2.8, 0], [2.8, 0], [0, 2.6]]) R(x + s * 2 + dx - 0.4, 35.8 + bob + dy - 0.4, 0.9, 0.9, 0);
    for (let j = 0; j < 3; j++) {
      const u = (t * 3 + j / 3 + (s > 0 ? 0.15 : 0)) % 1;
      const y0 = 19 - u * 9;
      const q = [];
      for (let k = 0; k < 7; k++) q.push([x + (j - 1) * 5 + Math.sin(k * 0.8 + j + (s > 0 ? 2 : 0)) * 1.3 + s * u * 2, y0 - k * (j === 1 ? 1 : 0.7)]);
      PL(q, 1, 2);
    }
  }
  G(() => E(34, 57 + bob, 4, 2.6, 1), 1.5);
  E(34, 57 + bob, 1.2, 1.1, 0);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return neck_fan_mono;
},
function(){
const fruit_punch_bowl_mono = (() => {
  // フルーツポンチ 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const half = y => 27 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 30) / 27, 2)));
  G(() => {
    E(33, 60.5, 13, 3, (X) => X < 30 ? 1 : 0.65);
    R(29, 53, 9, 8, (X) => X < 31 ? 1 : X > 35 ? 0.4 : 0.8);
  });
  const bowl = [];
  for (let y = 27; y <= 55; y += 1) bowl.push([33 - half(y), y]);
  for (let y = 55; y >= 27; y -= 1) bowl.push([33 + half(y), y]);
  G(() => P(bowl, (X) => X > 50 ? 0.8 : 1));
  // 果汁
  for (let y = 31; y <= 52; y += 0.45) {
    const w = half(y) - 2.6;
    R(33 - w, y, w * 2, 0.5, (X) => X < 33 - w * 0.7 ? 0.5 : X > 33 + w * 0.6 || y > 48 ? 0.08 : 0.24);
  }
  E(33, 31, half(31) - 2.6, 4, (X, Y) => (Y < 31 ? 0.5 : 0.65));
  G(() => {
    SG(40, 36, 55, 9, 1.6, 1.6, 0.9);
    SG(55, 9, 61, 11, 1.6, 1.4, 0.9);
  });
  const fruit = [[16, 31, 0], [26, 34, 1], [42, 32, 2], [20, 43, 3], [35, 45, 0], [46, 41, 1], [30, 27, 3]];
  fruit.forEach(([x, y, kind], i) => {
    const yy = y + Math.sin(ph * 2 + i * 1.7) * 1.6;
    G(() => {
      P([[x - 4, yy - 1], [x, yy - 4], [x + 4, yy - 2], [x, yy + 1]], 1);
      P([[x - 4, yy - 1], [x, yy + 1], [x, yy + 5], [x - 4, yy + 3]], 0.8);
      P([[x, yy + 1], [x + 4, yy - 2], [x + 4, yy + 2], [x, yy + 5]], 0.5);
    }, 1.5);
    PL([[x - 4, yy - 1], [x, yy + 1], [x + 4, yy - 2]], 1);
    LN(x, yy + 1, x, yy + 5, 1);
    if (kind === 1) for (const [dx, dy] of [[-2, 1], [-2, 2.8], [2, 1.2], [0, -2.2]]) R(x + dx - 0.4, yy + dy - 0.4, 0.9, 0.9, 0);
    if (kind === 2) { LN(x - 3, yy - 1.4, x + 2, yy - 2, 1); LN(x - 2, yy + 0.8, x - 2, yy + 3.4, 1); }
    if (kind === 0) E(x, yy - 1.5, 1.2, 0.8, 0.4);
  });
  for (let i = 0; i < 6; i++) {
    const u = (t * 2 + i / 6) % 1;
    const x = 14 + i * 7 + Math.sin(u * 8 + i), y = 49 - u * 17;
    const r = i % 2 ? 1.5 : 1;
    E(x, y, r, r, 1);
    if (i % 2) R(x - 0.4, y - 0.4, 0.8, 0.8, 0);
  }
  // 縁とつや
  const rim = [];
  for (let x = 6; x <= 60; x += 3) {
    const nx = (x - 33) / 28.5;
    rim.push([x, 30 + 4.5 * Math.sqrt(Math.max(0, 1 - nx * nx))]);
  }
  G(() => CV(rim, 1.2, 1.2, 1), 1.5);
  CV([[10, 39], [13, 45], [18, 50]], 1, 0.6, 1);
  R(21, 51.5, 1.2, 1.2, 1);
  G(() => ball(61, 13, 2.4, 3.4, 0.5, 1.1));
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return fruit_punch_bowl_mono;
},
function(){
const moss_terrarium_mono = (() => {
  // ガラスのテラリウム 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const A = [34, 5], L = [8, 24], Rr = [60, 24], BL = [13, 52], BR = [55, 52], M = [24, 30], N2 = [44, 30];
  G(() => P([A, Rr, BR, BL, L], (X, Y, x, y) => X > 47 && (x + y) % 7 === 0 ? 0 : 1));
  LN(12, 28, 12, 40, 1);
  // 土と苔の丘
  const hill = x => 47 - Math.max(0, 1 - Math.pow((x - 28) / 18, 2)) * 13 - Math.max(0, 1 - Math.pow((x - 46) / 11, 2)) * 7;
  G(() => P([[14, 46], [54, 46], [53, 51], [15, 51]], (X, Y, x, y) => speck(x >> 1, y >> 1) > 0.8 ? 1 : 0.12), 1.5);
  const mound = [[55.5, 47], [12.5, 47]];
  for (let x = 12.5; x <= 55.5; x += 1) mound.push([x, hill(x)]);
  G(() => P(mound, (X, Y, x, y) => {
    const h = speck(x >> 1, y >> 1);
    if (Y < hill(X) + 2) return h < 0.6 ? 1 : 0.4;
    return h > 0.75 ? 0.85 : h < 0.25 ? 0.05 : 0.4;
  }), 1.5);
  for (const [x, y, l, k] of [[22, 37, 13, 0], [26, 35, 17, 1], [30, 36, 11, 2], [45, 41, 12, 3], [49, 42, 8, 4]]) {
    const s = Math.sin(ph + k * 0.9) * 3;
    G(() => CV([[x, y], [x + s * 0.3, y - l * 0.6], [x + s + (k % 2 ? 3 : -3), y - l]], 1.3, 0.6, k % 2 ? 0.3 : 0.9), 1);
  }
  G(() => ball(39, 45, 5, 3.6, 0.6, 1.2), 1.5);
  G(() => ball(46, 47, 3, 2.4, 0.7, 1.2), 1.5);
  G(() => ball(19, 46, 3.4, 2.6, 0.6, 1.1), 1.5);
  G(() => { R(34, 36, 3, 6, 1); E(35, 36, 4, 2.6, 0.2); }, 1.5);
  R(33.4, 34.6, 1, 1, 1); R(36.6, 35.6, 1, 1, 1);
  // 黒枠
  const edge = (p, q, r) => SG(p[0], p[1], q[0], q[1], r, r, 0);
  G(() => {
    for (const [p, q] of [[A, L], [A, Rr], [L, BL], [Rr, BR], [BL, BR], [A, M], [A, N2]]) edge(p, q, 1.3);
    edge(L, M, 0.6); edge(Rr, N2, 0.6); edge(M, BL, 0.6); edge(N2, BR, 0.6); edge(M, N2, 0.6);
  }, 0.5);
  G(() => P([[11, 51], [57, 51], [54, 59], [14, 59]], 0));
  LN(14, 53, 54, 53, 2);
  R(29, 55, 10, 2, 0.8);
  G(() => ball(34, 5.5, 2.5, 2.5, 0.5, 1.2), 1.5);
  for (const [x0, y0, x1, y1, off] of [[14, 24, 17, 46, 0], [52, 22, 49, 40, 0.5]]) {
    const u = (t + off) % 1;
    const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u * u;
    G(() => { E(x, y, 1.5, 1.7, 1); R(x - 0.4, y - 2.6, 0.9, 1.4, 1); }, 1.5);
    R(x, y + 0.2, 0.8, 0.8, 0);
    if (u > 0.2) for (let k = 4; k < 8; k += 2) R(x, y - k, 0.6, 0.9, 0);
  }
  PL([[29, 11], [20, 18]], 1);
  if (f % 24 < 8) SP(52, 19, 6);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return moss_terrarium_mono;
},
function(){
const fencing_mask_mono = (() => {
  // フェンシングのマスク 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const hit = t >= 0.4 && t < 0.72;
  const shake = t >= 0.4 && t < 0.5 ? (f % 2 ? 1 : 0) : 0;
  const cx = 28 - shake;
  G(() => P([[cx - 15, 40], [cx + 15, 40], [cx + 19, 54], [cx + 8, 62], [cx - 8, 62], [cx - 19, 54]], (X) => 1 - Math.max(0, X - cx - 4) / 28));
  PL([[cx - 14, 52], [cx, 58], [cx + 14, 52]], 1);
  LN(cx, 50, cx, 61, 1);
  for (let i = -3; i <= 3; i++) if (i) R(cx + i * 4, 53.5 + 4 - Math.abs(i), 0.8, 0.8, 0);
  G(() => ball(cx, 28, 21, 23, 0.3, 1.1));
  // 網面
  G(() => E(cx, 29, 16.5, 19.5, (X, Y, x, y) => {
    const nx = (X - cx) / 16.5, ny = (Y - 29) / 19.5;
    const light = -0.5 * nx - 0.55 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const gx = Math.round(x - (O + (cx + 0.5) * K) + (x - (O + (cx + 0.5) * K)) * ny * ny * 0.18);
    const gy = Math.round(y + nx * nx * 6);
    const mesh = ((gx % 5) + 5) % 5 === 0 || gy % 5 === 0;
    if (mesh) return light > 0.05 ? 1 : 0.55;
    return light > 0.65 ? 0.3 : 0;
  }), 1.5);
  G(() => SG(cx, 8, cx, 16, 2.2, 2, 0.9), 1.5);
  G(() => { ball(cx - 19, 31, 3.4, 4.5, 0.4, 1.2); ball(cx + 19, 31, 3.4, 4.5, 0.2, 0.9); });
  G(() => R(cx - 14, 46, 29, 4, 0.25), 1.5);
  R(cx - 3.5, 46.6, 8, 2.8, 1); R(cx, 46.6, 1.2, 2.8, 0);
  // 判定灯
  G(() => { R(47, 8, 15, 10, 0); R(52, 18, 5, 4, 0.3); });
  LN(48, 9, 60, 9, 2);
  E(54, 12.5, 5.2, 3.8, 1);
  E(54, 12.5, 4.4, 3, hit ? 1 : 0.2);
  if (hit) {
    E(54, 12.5, 2, 1.4, (X, Y, x, y) => (x + y) % 2 ? 1 : 0.85);
    for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [1, 1], [-1, 1]]) {
      const r = f % 4 < 2 ? 0 : 1;
      const ex = dx ? 9 : 0;
      LN(54 + dx * (ex + r), 13 + dy * 7, 54 + dx * (ex ? ex + 1.5 + r : 0), 13 + dy * (8.5 + (dx ? 0 : r)), 1, 3);
    }
  }
  // 剣
  let u;
  if (t < 0.4) u = Math.pow(t / 0.4, 2);
  else if (t < 0.55) u = 1;
  else u = Math.max(0, 1 - (t - 0.55) / 0.3);
  const tx = 52 - u * 13, ty = 39 - u * 6;
  G(() => {
    SG(tx, ty, tx + 9, ty + 9, 0.8, 1.2, 1);
    ball(tx, ty, 1.6, 1.6, 0.6, 1.2);
    ball(tx + 9.5, ty + 9.5, 3, 3, 0.4, 1.2);
    SG(tx + 10, ty + 10, tx + 12, ty + 14, 1.6, 1.6, 0);
  });
  if (hit && t < 0.58) SP(tx - 1, ty - 1, f % 4 < 2 ? 9 : 7);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return fencing_mask_mono;
},
function(){
const saiga_mono = (() => {
  // サイガ 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const p = ph * 2;
  const bob = Math.sin(p) * 1.4;
  const coat = (X, Y) => 0.82 - (Y - 34 - bob) / 38 - Math.max(0, X - 30) / 160;
  const leg = (hx, hy, off, far) => {
    const a = p + off;
    const fx = hx + Math.sin(a) * 8, fy = 59 - Math.max(0, Math.cos(a)) * 7;
    const kx = (hx + fx) / 2 + (hx < 30 ? -2 : 2), ky = (hy + fy) / 2;
    const v = far ? 0.35 : 0.72;
    G(() => {
      SG(hx, hy, kx, ky, 3, 1.8, v);
      SG(kx, ky, fx, fy, 1.7, 1.3, v);
      R(fx - 1, fy, 4, 3, 0);
    }, 1.5);
  };
  leg(18, 41 + bob, 1.2, true);
  leg(36, 42 + bob, 3.9, true);
  G(() => {
    ball(8.5, 31 + bob, 3.6, 4.4, 0.7, 1.2);
    E(25, 36 + bob, 17, 11, coat);
    SG(35, 34 + bob, 42, 24 + bob, 8, 6, coat);
  });
  E(26, 42 + bob, 11, 4.5, 1);
  E(11, 34 + bob, 3.5, 5, 1);
  for (const [x, y] of [[16, 31], [22, 29], [28, 30], [33, 33], [20, 35], [27, 36]]) PL([[x, y + bob], [x + 2.5, y + 1 + bob]], 1);
  leg(15, 41 + bob, 0, false);
  leg(33, 42 + bob, 2.7, false);
  // 琥珀色の角
  const horn = (x, far) => {
    G(() => CV([[x, 17 + bob], [x - 1, 12 + bob], [x - 3, 8 + bob], [x - 2, 4.5 + bob]], 2.3, 0.9, far ? 0.55 : 0.95), 1.5);
    for (const y of [8, 11, 14]) LN(x - (y < 11 ? 4 : 2.6), y + bob + 0.6, x - (y < 11 ? 1 : -0.4), y + bob - 0.4, 1, far ? 1 : 2);
  };
  horn(49, true);
  horn(42, false);
  // 頭と垂れた大きな鼻
  const puff = 0.5 - 0.5 * Math.cos(ph * 4);
  G(() => E(45, 23 + bob, 9.5, 8.5, coat));
  G(() => {
    SG(48, 23 + bob, 55, 29 + bob, 5.5, 5 + puff, 0.82);
    ball(55.5, 33 + bob, 5.6 + puff * 1.2, 6 + puff * 0.8, 0.45, 1.1);
  });
  for (const k of [0, 3, 6]) PL([[50 + k * 0.6, 23 + k + bob], [52.5 + k * 0.5, 21.5 + k + bob], [55 + k * 0.5, 22 + k + bob]], 1);
  E(54, 36.5 + bob, 1.6, 1.8 + puff * 0.6, 0);
  E(58.5, 35.5 + bob, 1.1, 1.6, 0);
  LN(48, 33 + bob, 50.5, 35.5 + bob, 1, 2);
  G(() => SG(39, 19 + bob, 32, 15 + bob, 2.6, 1, 0.6), 1.5);
  LN(38, 18 + bob, 34, 16 + bob, 2, 2);
  E(47, 21 + bob, 2.8, 2.6, 1);
  R(46, 20 + bob, 2.6, 2.8, 0); R(46, 20 + bob, 0.9, 0.9, 1);
  LN(44, 18.5 + bob, 49.5, 18.2 + bob, 1, 2);
  // 土煙
  for (let i = 0; i < 5; i++) {
    const u = (t * 3 + i / 5) % 1;
    const x = 18 - u * 14, y = 61 - u * 4 - (i % 2) * 2;
    const r = u < 0.5 ? 1.5 : 1;
    G(() => E(x, y - 0.5, r, r * 0.8, 0.75), 1);
  }
  for (let i = 0; i < 2; i++) {
    const u = (t * 2 + i / 2) % 1;
    LN(3.5 + (1 - u) * 6, 22 + i * 7, 9.5 + (1 - u) * 6, 22 + i * 7, 1, 2);
  }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return saiga_mono;
},
function(){
const kicho_screen_mono = (() => {
  // 几帳 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  G(() => R(31, 8, 6, 50, 0));
  LN(32.5, 9, 32.5, 56, 2);
  G(() => P([[14, 56], [54, 56], [58, 62], [10, 62]], 0));
  LN(15, 57, 53, 57, 2); LN(12, 60.5, 56, 60.5, 2, 2);
  // 帳（五枚の薄絹）
  for (let n = 0; n < 5; n++) {
    const sway = u => Math.sin(ph - u * 2.4 - n * 0.55) * 3.4 * u * u;
    const hem = 55 + Math.sin(ph - n * 1.1) * 2;
    const tint = n % 2 ? 0.72 : 0.94;
    const bulge = Math.max(0, Math.sin(ph - n * 0.55));
    const inside = (X, Y) => {
      if (Y < 13 || Y > hem) return false;
      const u = (Y - 13) / 43, x0 = 9 + n * 10 + sway(u), belly = 1.2 * Math.sin(u * Math.PI) * bulge + 0.3;
      return X >= x0 - belly && X <= x0 + 9 + belly;
    };
    G(() => area(n * 10 + 4, 13, n * 10 + 23, hem, inside, (X, Y, x, y) => {
      const u = (Y - 13) / 43;
      const x0 = 9 + n * 10 + sway(u);
      if (Y > hem - 2.2) return Y > hem - 0.8 ? 0.25 : (x % 4 < 2 ? 0 : 1);
      if (Y > hem - 9 && Y < hem - 3 && (x + y) % 7 === 0 && x % 2 === 0) return 0;
      const v = Math.sin((X - x0) / 10 * Math.PI * 2 + u * 2 + ph);
      return v > 0.4 ? 1 : v > -0.5 ? tint : tint - 0.32;
    }), 1.5);
    // 赤い飾り紐
    const cord = [];
    for (let y = 13; y <= 41; y += 2) {
      const u = (y - 13) / 43;
      cord.push([13.5 + n * 10 + sway(u) + Math.sin(ph * 2 - u * 6 + n) * u * 2, y]);
    }
    const end = cord[cord.length - 1];
    G(() => {
      CV(cord, 0.9, 0.9, 0);
      P([[end[0], end[1] - 1], [end[0] + 2.2, end[1] + 3.5], [end[0] - 2.2, end[1] + 3.5]], 0);
    }, 0.5);
    LN(end[0] - 1, end[1] + 2.5, end[0] - 1, end[1] + 3, 2);
    const knot = cord[7];
    G(() => E(knot[0], knot[1], 1.3, 1.3, 1), 1);
    for (const [dx, y] of [[2, 34], [6, 45], [3, 22]]) {
      const yy = y + (n % 2) * 3, x = 9 + n * 10 + dx + sway((yy - 13) / 43);
      for (const [ax, ay] of [[0, -1.3], [-1.3, 0], [1.3, 0], [0, 1.3]]) R(x + ax - 0.4, yy + ay - 0.4, 0.9, 0.9, 0);
    }
  }
  // 横木
  G(() => R(5, 9, 58, 5, 0));
  LN(6, 9.3, 61.5, 9.3, 2);
  G(() => {
    for (const x of [4.5, 58.5]) R(x, 8, 5, 7, (X) => X < x + 2 ? 1 : 0.65);
    ball(34, 7, 3.6, 3, 0.6, 1.2);
  }, 1.5);
  for (let x = 14; x < 56; x += 10) E(x + 0.5, 11.3, 1.3, 1.3, 1);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return kicho_screen_mono;
},
function(){
const mist_cooler_mono = (() => {
  // 街角のミスト冷却塔 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const metal = (x0, w) => (X) => {
    const u = (X - x0) / w;
    return u < 0.2 ? 0.7 : u < 0.45 ? 1 : u < 0.72 ? 0.55 : 0.15;
  };
  G(() => ball(33, 59, 14, 4, 0.3, 1.1));
  G(() => R(28, 53, 11, 6, metal(28, 11)));
  G(() => R(30, 17, 7, 38, metal(30, 7)));
  R(30, 45, 7, 2, 0); R(30, 49, 7, 1, 0.2);
  G(() => E(33.3, 41, 1.4, 1.4, f % 16 < 8 ? 1 : 0), 1.5);
  // 小さな虹
  const grow = 0.75 + 0.25 * Math.sin(ph);
  for (let k = 0; k < 6; k++) {
    const q = [];
    for (let i = 0; i <= 30; i++) {
      const u = Math.min(grow, i / 30);
      const a = Math.PI * (1 + u);
      q.push([47 + Math.cos(a) * (15.5 - k * 1.2), 49 + Math.sin(a) * (15.5 - k * 1.2)]);
      if (i / 30 >= grow) break;
    }
    PL(q, [1, 2, 1, 2, 1, 1][k], k === 0 || k === 5 ? 2 : 3);
  }
  // 輪
  const ring = [];
  for (let i = 0; i <= 36; i++) ring.push([33 + Math.cos(i / 36 * TAU) * 15, 17 + Math.sin(i / 36 * TAU) * 5]);
  G(() => {
    CV(ring, 2.2, 2.2, (X, Y) => Y < 15 || (Y > 17 && Y < 21) ? 1 : 0.55);
    SG(19, 17, 47, 17, 1, 1, 0.7);
    ball(33, 16, 5, 4, 0.4, 1.2);
  }, 1.5);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + 0.3;
    R(33 + Math.cos(a) * 15 - 0.6, 17 + Math.sin(a) * 5 + 0.6, 1.4, 1.4, 0);
  }
  // 霧
  for (let i = 0; i < 22; i++) {
    const u = (t * 2 + i * 0.137) % 1;
    const s = i % 2 ? 1 : -1;
    const x = 33 + s * (13 + u * (7 + (i % 5) * 1.9));
    const y = 19 + u * (6 + (i % 7) * 4) - Math.sin(u * Math.PI) * 5;
    const r = 0.8 + u * 1.9;
    if (u > 0.6) {
      for (let k = 0; k < 6; k++) R(x + Math.cos(k * 1.05 + i) * r - 0.4, y + Math.sin(k * 1.05 + i) * r - 0.4, 0.8, 0.8, 0);
    } else {
      G(() => E(x, y, r, r, (X, Y) => Y > y + r * 0.25 ? 0.7 : 1), 1);
    }
  }
  for (let i = 0; i < 6; i++) {
    const u = (t * 3 + i / 6) % 1;
    const x = 33 + (i - 2.5) * (3 + u * 3), y = 13 - u * 8 + u * u * 4;
    G(() => R(x - 0.3, y - 0.8, 0.9, 1.6, 1), 1);
  }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return mist_cooler_mono;
},
function(){
const ginkgo_avenue_mono = (() => {
  // 黄金の銀杏並木 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const inFrame = (X, Y) => X >= 4.5 && X <= 62.5 && Y >= 4.5;
  G(() => {
    // 空
    R(5, 5, 58, 30, (X, Y, x, y) => {
      if (Y < 12) return y % 3 === 0 ? 0 : 1;
      if (Y < 20) return y % 4 === 0 && x % 2 === 0 ? 0 : 1;
      return 1;
    });
    // 落ち葉の積もる地面
    R(5, 33, 58, 30, (X, Y, x, y) => {
      const h = speck((x + (y >> 1)) >> 1, y >> 1);
      return h > 0.78 ? 0 : h > 0.58 ? 0.5 : 1;
    });
  }, 2.5);
  G(() => { E(34, 13, 7, 3, 1); E(39, 12, 4, 3, 1); }, 1);
  // 道
  P([[32, 32], [36, 32], [56, 62.5], [12, 62.5]], (X, Y, x, y) => speck(x >> 1, y >> 1) > 0.93 ? 1 : Y < 40 ? 0.7 : 0.45);
  LN(31.5, 32.5, 11, 62, 1, 2); LN(36.5, 32.5, 57, 62, 1, 2);
  for (const [y, hh] of [[36, 2], [41, 3], [48, 4], [56, 5]]) G(() => R(33.6, y, 1.2, hh, 1), 1);
  // 並木（奥から手前へ）
  const trees = [[28, 33, 3.4], [23, 36, 5], [17, 43, 7.5], [8, 53, 11]];
  for (const side of [-1, 1]) {
    trees.forEach(([x, y, r], k) => {
      const cx = side < 0 ? x : 68 - x;
      const sw = Math.sin(ph + k + side) * (k > 1 ? 0.8 : 0);
      G(() => R(cx - r * 0.18, y - r * 0.9, Math.max(1, r * 0.36), r * 1.1 + 1, (X, Y) => !inFrame(X, Y) ? null : X < cx ? 0.3 : 0), 1);
      const cy = y - r * 2.1;
      G(() => {
        for (const [dx, dy, s] of [[0, -0.7, 0.8], [-0.45, 0.2, 0.75], [0.45, 0.25, 0.75], [0, 0.45, 0.85]]) {
          const ex = cx + dx * r + sw, ey = cy + dy * r, rx = r * s, ry = r * s * 1.05;
          E(ex, ey, rx, ry, (X, Y, px, py) => {
            if (!inFrame(X, Y)) return null;
            const nx = (X - ex) / rx, ny = (Y - ey) / ry;
            const v = 0.82 - 0.32 * nx - 0.48 * ny;
            // 扇形の葉の重なり
            const row = Math.floor(py / 4), lx = (((px + (row & 1) * 3) % 6) + 6) % 6, ly = py - row * 4;
            const vein = (ly === 1 && (lx === 1 || lx === 4)) || (ly === 2 && (lx === 2 || lx === 3));
            if (vein && k > 0) return v > 0.8 ? 0.2 : 0;
            return v;
          });
        }
      }, 2);
    });
  }
  // 舞い落ちる扇形の葉
  for (let i = 0; i < 14; i++) {
    const u = (t + i * 0.618) % 1;
    const x = 9 + (i * 37) % 48 + Math.sin(ph * 2 + i * 2) * 3;
    const y = 8 + u * 50;
    const flip = (Math.floor(t * 8 + i) % 2);
    G(() => {
      if (flip) P([[x - 2, y - 1.6], [x, y - 1], [x + 2, y - 1.6], [x + 0.3, y + 1.3], [x - 0.3, y + 1.3]], 1);
      else P([[x - 1.8, y - 2], [x + 1.6, y - 0.4], [x + 1.6, y + 0.4], [x - 1.8, y + 2], [x - 0.9, y]], 1);
    }, 1.5);
  }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ginkgo_avenue_mono;
},
function(){
const oxbow_lake_mono = (() => {
  // 三日月湖 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const river = BZ([7, 45], [16, 33], [27, 59], [37, 46], 14).concat(BZ([37, 46], [46, 34], [48, 52], [61, 37], 14).slice(1));
  if (scene.bg) base.set(scene.bg);
  else {
  const top = [[18, 9], [50, 9], [62, 20], [62, 42], [50, 53], [18, 53], [6, 42], [6, 20]];
  // 土の断面
  G(() => P([[6, 42], [18, 53], [50, 53], [62, 42], [62, 50], [50, 61], [18, 61], [6, 50]], (X, Y, x, y) => {
    if (speck(x >> 2, y >> 1) > 0.88) return 0.8;
    return X > 50 ? 0.08 : Y > 57 ? 0.2 : 0.38;
  }));
  PL([[18, 57], [34, 56.5], [50, 57]], 1);
  G(() => P(top, (X, Y, x, y) => {
    const tuft = (x + ((y / 6) | 0) * 5) % 9;
    if (y % 6 === 0 && (tuft === 0 || tuft === 2)) return 0;
    if (y % 6 === 1 && tuft === 1) return 0;
    return 0.95 - (X - 6) / 190 - (Y - 9) / 180;
  }));
  // 蛇行する川
  CV(river, 3.4, 3.4, 0);
  CV(river, 2.3, 2.3, (X, Y, x, y) => (x + y * 2) % 7 === 0 ? 0 : 1);
  // 三日月湖
  const lake = [];
  for (let i = 0; i <= 22; i++) {
    const a = Math.PI * (0.86 + 1.28 * i / 22);
    lake.push([33 + Math.cos(a) * 18, 34 + Math.sin(a) * 18]);
  }
  const wid = (v, ex) => {
    for (let i = 0; i < 22; i++) {
      const r0 = 1.2 + 3.6 * Math.sin(Math.PI * i / 22), r1 = 1.2 + 3.6 * Math.sin(Math.PI * (i + 1) / 22);
      SG(lake[i][0], lake[i][1], lake[i + 1][0], lake[i + 1][1], r0 + ex, r1 + ex, v);
    }
  };
  wid(0, 2.2);
  wid(1, 1.4);
  wid(0, 0.3);
  wid((X, Y, x, y) => (y % 4 === 0 && ((x + y) % 11) < 5 ? 1 : Y < 22 ? 0.3 : 0.14), -0.7);
  scene.bg = base.slice();
  }
  // 水面に映る雲
  const cx = 33 + Math.sin(ph) * 6;
  for (const [dx, dy, r] of [[0, 0, 3], [4, 0, 2.2], [-4, 1, 2]]) {
    E(cx + dx, 17 + dy, r + 0.6, r * 0.7, (X, Y, x, y) => {
      const d = Math.hypot(X - 33, Y - 34);
      return d > 14.5 && d < 21.5 ? (Y > 17 + dy && (x + y) % 2 ? 0.3 : 1) : null;
    });
  }
  // 川の流れの光
  for (let i = 0; i < 6; i++) {
    const u = (t + i / 6) % 1;
    const k = u * (river.length - 1), j = Math.floor(k), m = k - j;
    const a = river[j], b = river[Math.min(river.length - 1, j + 1)];
    const x = a[0] + (b[0] - a[0]) * m, y = a[1] + (b[1] - a[1]) * m;
    if (x > 8 && x < 60) LN(x - 1.5, y, x + 0.5, y, 1, 2);
  }
  // 木立
  for (const [x, y] of [[30, 30], [35, 33], [40, 29], [13, 49], [55, 27], [11, 17], [54, 15], [46, 48]]) {
    G(() => { R(x - 0.3, y + 1, 1.4, 3.2, 0); ball(x, y - 1, 3, 3.2, 0, 0.75); }, 1.5);
    R(x - 1.6, y - 2.6, 0.9, 0.9, 1);
  }
  G(() => { R(22, 36, 6, 4.4, 1); P([[20, 36], [25, 31], [30, 36]], hatch(3)); }, 1.5);
  R(23.6, 37.6, 1.6, 2.8, 0);
  if (f % 24 < 10) SP(20, 24, f % 24 < 5 ? 6 : 4);
  if ((f + 12) % 24 < 10) SP(48, 25, 4);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return oxbow_lake_mono;
},
function(){
const kazoo_mono = (() => {
  // カズー 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const bob = Math.sin(ph * 2);
  const cyOf = x => 45 - (x - 6) / 52 * 7 + bob;
  const hOf = x => 4.5 + 5 * Math.sin(Math.min(1, (x - 6) / 52 * 1.05) * Math.PI);
  const hull = [];
  for (let x = 6; x <= 58.1; x += 2) hull.push([x, cyOf(x) - hOf(x) * 0.8]);
  for (let x = 58; x >= 5.9; x -= 2) hull.push([x, cyOf(x) + hOf(x)]);
  // 舟形の筒（艶のある金属）
  G(() => P(hull, (X, Y) => {
    const h = hOf(X);
    const v = (Y - (cyOf(X) - h * 0.8)) / (h * 1.8);
    return v < 0.1 ? 0.4 : v < 0.26 ? 1 : v < 0.42 ? 0.6 : v < 0.65 ? 0.38 : v < 0.86 ? 0.16 : 0.45;
  }));
  G(() => ball(8, 45 + bob, 3.6, 5.6, 0.35, 1.1), 1.5);
  E(7.5, 45 + bob, 1.8, 3.6, 0);
  G(() => ball(58, 38 + bob, 3, 5.4, 0.6, 1.2), 1.5);
  E(58.5, 38 + bob, 1.2, 3.2, 0);
  for (const x of [17, 49]) {
    const cy = cyOf(x), h = hOf(x);
    G(() => R(x, cy - h * 0.8, 2.4, h * 1.8, (X, Y) => (Y < cy - h * 0.3 ? 1 : Y < cy + h * 0.4 ? 0.85 : 0.5)), 1.5);
  }
  // 響き膜の蓋
  const buzz = f % 2;
  G(() => {
    R(26, 27 + bob, 17, 9, (X) => X < 29 ? 0.7 : X < 33 ? 1 : X < 39 ? 0.55 : 0.2);
    E(34, 35.5 + bob, 8.5, 3, (X) => X < 31 ? 0.9 : 0.4);
  });
  G(() => ball(34, 27 + bob, 10, 4.6, 0.55, 1.15), 1.5);
  E(34, 27 + bob, 7.4, 3.2, 0);
  E(34, 27 + bob - buzz * 0.8, 6, 2.4, 1);
  LN(30, 27 + bob - buzz, 33, 26 + bob - buzz, 1);
  R(36.5, 27.3 + bob + buzz * 0.6, 1.6, 0.8, 0);
  // 振動線
  const zz = f % 4 < 2
    ? [[20, 23.5, 22.5, 27], [48, 23.5, 45.5, 27], [34, 16.5, 34, 20]]
    : [[18.5, 29, 22, 30.5], [49.5, 29, 46, 30.5], [27, 18.5, 29.5, 21], [41, 18.5, 38.5, 21]];
  for (const [a, b, c, d] of zz) LN(a, b, c, d, 1, 2);
  // 跳ね出る音符
  for (let i = 0; i < 3; i++) {
    const u = (t * 2 + i / 3) % 1;
    const x = 49 - i * 2 + u * 4 + Math.sin(u * 6 + i) * 2 - (i === 2 ? 38 + u * 12 : 0);
    const y = 29 - Math.sin(u * Math.PI * 0.6) * 19;
    const head = i === 1 ? 1 : 0;
    G(() => {
      E(x, y, 2.8, 2.2, head);
      R(x + 1.8, y - 8, 1.2, 8.5, 0);
      if (i === 1) { E(x + 7, y - 1, 2.8, 2.2, 1); R(x + 8.8, y - 9, 1.2, 8.5, 0); SG(x + 2.4, y - 8, x + 9.4, y - 9, 1.1, 1.1, 0); }
      else SG(x + 3, y - 8, x + 6, y - 4, 1, 0.7, 0);
    }, 1.5);
    R(x - 1.3, y - 1.1, 0.9, 0.9, head ? 0 : 1);
  }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return kazoo_mono;
}
]);
