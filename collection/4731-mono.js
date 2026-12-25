window.pixelBatch("4731-mono",[
function(){
const stroopwafel_mono = (() => {
  // ストロープワッフル 1bit 12fps 48コマ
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
  for (let i = 0; i < 3; i++) {
    const x = 21 + i * 12;
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      pts.push([x + Math.sin(u * 7 - ph * 2 + i) * 2, 18 - u * 13]);
    }
    const a = (Math.floor(t * 24 + i * 4) % 12);
    const part = pts.slice(Math.max(0, a - 3), Math.min(13, a + 6));
    if (part.length > 1) { G(() => CV(part, 0.9, 0.5, 1), 1.5); }
  }
  // カップ
  const handle = [];
  for (let a = -1.5; a <= 1.51; a += 0.3) handle.push([49 + Math.cos(a) * 9, 46 + Math.sin(a) * 9]);
  G(() => CV(handle, 2.4, 2.4, 0.5));
  G(() => {
    const cup = X => 0.75 - Math.abs((X - 13) / 38 - 0.28) * 1.1;
    P([[13, 32], [51, 32], [48, 54], [42, 61], [22, 61], [16, 54]], cup);
    E(32, 32, 19, 5, 0.9);
  });
  E(32, 33, 16, 3.5, 0);
  R(15.5, 46, 33, 2.4, 1); LN(15.5, 45.3, 48, 45.3, 1); LN(16, 48.3, 47.5, 48.3, 1);
  R(17, 37, 2, 7, 1); R(17.5, 51, 2, 4, 1);
  const waffle = (cy) => {
    G(() => {
      E(31, cy + 3, 22, 7, (X, Y, x) => x % 4 === 0 ? 0 : 0.35);
      E(31, cy, 22, 7, (X, Y) => {
        const nx = (X - 31) / 22, ny = (Y - cy) / 7;
        if (nx * nx + ny * ny > 0.76) return ny < 0 ? 1 : 0.55;
        const a = (((X + (Y - cy) * 2) % 6) + 6) % 6, b = (((X - (Y - cy) * 2) % 6) + 6) % 6;
        if (a < 1 || b < 1) return 0;
        return nx + ny < -0.3 ? 1 : (a < 2 || b < 2) ? 0.45 : 0.8;
      });
    });
  };
  waffle(28);
  const stretch = 0.5 - 0.5 * Math.cos(ph);
  G(() => {
    E(31, 27.5, 21, 6, 0.2);
    for (const [x, b2, amp] of [[15, 30, 7], [42, 32, 13], [28, 33, 4]]) {
      const l = b2 + amp * stretch;
      SG(x, 29, x, l, 1.4, 0.9, 0.2);
      E(x, l + 1, 1.8, 2.2, 0.2);
    }
  }, 1.5);
  for (const [x, b2, amp] of [[15, 30, 7], [42, 32, 13], [28, 33, 4]]) R(x - 0.8, b2 + amp * stretch, 0.8, 1.4, 1);
  LN(12, 29.5, 20, 32, 2, 2); LN(40, 32.5, 47, 30.5, 2, 1);
  waffle(22);
  LN(14, 20, 20, 17.5, 2, 2);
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
return stroopwafel_mono;
},
function(){
const naked_mole_rat_mono = (() => {
  // ハダカデバネズミ 1bit 12fps 48コマ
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
  const dig = Math.sin(ph * 4);
  const tw = f % 12 < 6 ? 0 : 1;
  const skin = (cx, cy, rx, ry) => (X, Y) => {
    const a = (X - cx) / rx, b = (Y - cy) / ry;
    return 1.12 - 0.28 * a - 0.42 * b - 0.3 * (a * a + b * b) * (a + b > 0 ? 1 : 0);
  };
  const wrinkle = (pts) => { PL(pts, 1); };
  G(() => {
    CV(BZ([14, 42], [6, 40], [4, 32], [9, 27 + Math.sin(ph * 2)], 8), 2.2, 1, 0.85);
    SG(19, 46, 16, 54, 4, 2.6, 0.65);
  });
  G(() => {
    E(27, 39, 18, 13, skin(27, 39, 18, 13));
    E(38, 38, 12, 12, skin(30, 39, 20, 13));
  });
  for (const [x, y, l] of [[19, 31, 9], [24, 29, 11], [31, 28, 9], [15, 36, 7]]) {
    const q = [];
    for (let k = 0; k < l; k++) q.push([x + Math.sin(k / (l - 1) * Math.PI) * 2, y + k]);
    wrinkle(q);
  }
  // 頭
  G(() => {
    E(46, 34, 12, 11, skin(46, 34, 12, 11));
    E(55, 37 - tw * 0.5, 7, 6, skin(55, 37, 8, 7));
  });
  G(() => E(41, 24, 3, 3, 0.8));
  E(41, 24.3, 1.3, 1.5, 0.2);
  if (f % 48 > 44) LN(46.5, 31, 50.5, 31, 1, 2);
  else { E(48.5, 31, 1.9, 1.9, 0); R(47.6, 30, 0.9, 0.9, 1); }
  wrinkle([[46, 28], [48, 27], [50, 27.5]]);
  wrinkle([[44, 38], [47, 40], [50, 40]]);
  G(() => E(59, 34 - tw, 2.8, 2.4, 0.7), 1.5);
  R(57.6, 33.6 - tw, 0.9, 1.2, 0); R(60.2, 33.6 - tw, 0.9, 1.2, 0);
  G(() => { R(52, 41, 4, 9, (X) => X > 54 ? 0.85 : 1); }, 1.5);
  G(() => { R(57, 41, 3, 8, (X) => X > 58.3 ? 0.85 : 1); }, 1.5);
  LN(48, 41, 59, 40, 1, 3);
  for (let k = 0; k < 3; k++) LN(57, 37 + k, 63.5, 33 + k * 4 + tw * (k - 1), 1);
  // 前足
  const hx = 40 + dig * 4, hy = 53 - Math.max(0, Math.cos(ph * 4)) * 3;
  G(() => {
    SG(37, 44, hx, hy, 4, 2.8, 0.85);
    for (let k = 0; k < 3; k++) SG(hx, hy, hx + 3 + k, hy + 1 + k, 1, 0.8, 1);
  }, 1.5);
  // 土
  G(() => {
    const soil = (X, Y, x, y) => (speck(x >> 1, y >> 1) > 0.86 ? 1 : 0.22);
    E(33, 61, 27, 7, (X, Y, x, y) => Y > 62.5 ? null : Y < 56.5 ? 0.45 : soil(X, Y, x, y));
    E(12, 55, 8, 5, soil);
  });
  for (const [x, y] of [[20, 58], [47, 59], [10, 53], [30, 57], [53, 60]]) R(x, y, 1.4, 1, 1);
  for (let i = 0; i < 6; i++) {
    const u = (t * 4 + i / 6) % 1;
    const x = 36 - u * (16 + i * 2), y = 54 - Math.sin(u * Math.PI) * (6 + i % 3 * 3);
    G(() => R(x, y, i % 2 ? 2 : 1.4, i % 2 ? 1.6 : 1.4, 0.25), 1);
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
return naked_mole_rat_mono;
},
function(){
const rokurokubi_mono = (() => {
  // ろくろ首 1bit 12fps 48コマ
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
  const s = Math.sin(ph), ext = 0.5 - 0.5 * Math.cos(ph);
  const hx = 38 + s * 8, hy = 23 - ext * 5;
  const flower = (x, y) => {
    for (const [dx, dy] of [[-1.3, 0], [1.3, 0], [0, -1.3], [0, 1.3]]) E(x + dx, y + dy, 0.95, 0.95, 1);
    R(x - 0.4, y - 0.4, 0.8, 0.8, 0);
  };
  const kimono = (X, Y) => 0.52 - (X - 32) / 90;
  G(() => P([[17, 46], [27, 43], [37, 43], [47, 46], [52, 61.8], [12, 61.8]], kimono));
  G(() => {
    P([[17, 46], [10, 57], [15, 61], [22, 53]], 0.6);
    P([[47, 46], [55, 57], [50, 61], [42, 53]], 0.35);
  });
  for (const [x, y] of [[16, 56], [23, 49], [44, 59], [40, 48], [47, 51], [19, 59.5]]) flower(x, y);
  G(() => R(21, 54, 22, 7, 0.12));
  LN(21, 57, 42.5, 57, 2, 2);
  G(() => P([[26, 43], [29, 43], [36, 53], [33, 53]], 1), 1);
  G(() => P([[38, 43], [35, 43], [28, 53], [31, 53]], 0.18), 1);
  // 首
  const neck = BZ([32, 45], [50 - s * 6, 38], [12 + s * 6, 30 - ext * 3], [hx - 2, hy + 9], 14);
  G(() => CV(neck, 3.4, 3.2, 1));
  PL(neck.slice(1, 13).map(p => [p[0] + 1.8, p[1] + 0.6]), 1);
  // 頭
  G(() => {
    E(hx, hy - 1, 14, 12.5, 0);
    E(hx - 3, hy - 13, 6.5, 4.5, 0);
    SG(hx - 11, hy, hx - 12, hy + 9, 3, 2, 0);
    SG(hx + 11, hy, hx + 12, hy + 9, 3, 2, 0);
  });
  PL([[hx - 12, hy - 4], [hx - 9, hy - 8.5], [hx - 4, hy - 11]], 2, 2);
  PL([[hx - 7, hy - 14.5], [hx - 4, hy - 16]], 2, 2);
  G(() => E(hx, hy + 2, 10.5, 9.5, 1), 1.5);
  G(() => P([[hx - 11, hy - 3], [hx - 8, hy - 8], [hx, hy - 10], [hx + 8, hy - 8], [hx + 11, hy - 3], [hx + 7, hy - 3], [hx + 3, hy - 5], [hx - 1, hy - 3], [hx - 6, hy - 4]], 0), 0.5);
  PL([[hx - 7, hy - 7.5], [hx - 2, hy - 8.8], [hx + 2, hy - 8]], 2, 1);
  for (const ex of [-5, 5]) {
    if (f % 24 > 17) PL([[hx + ex - 1.8, hy + 2.6], [hx + ex, hy + 1], [hx + ex + 1.8, hy + 2.6]], 1, 2);
    else { E(hx + ex, hy + 1.6, 1.6, 2.2, 0); R(hx + ex - 1, hy + 0.2, 1, 1, 1); }
    PL([[hx + ex - 2, hy - 1.6], [hx + ex + 2, hy - 1.8]], 1);
    for (let k = 0; k < 3; k++) LN(hx + ex * 1.35 - 1.6 + k * 1.3, hy + 6, hx + ex * 1.35 - 0.8 + k * 1.3, hy + 4.6, 1);
  }
  PL([[hx - 2, hy + 6], [hx - 0.8, hy + 7.4], [hx + 0.8, hy + 7.4], [hx + 2, hy + 6]], 1, 2);
  // かんざし
  G(() => SG(hx + 3, hy - 9, hx + 14, hy - 14, 0.8, 0.8, 1), 1.5);
  G(() => ball(hx + 7, hy - 10, 3, 3, 0.5, 1.2), 1.5);
  G(() => { SG(hx + 14, hy - 13, hx + 14 + s, hy - 8, 0.7, 0.7, 1); E(hx + 14 + s, hy - 7.4, 1.1, 1.1, 1); }, 1);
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
return rokurokubi_mono;
},
function(){
const mongolian_deel_mono = (() => {
  // モンゴルのデール 1bit 12fps 48コマ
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
  const wv = x => Math.sin(ph * 2 - x * 0.22) * 2.2 * Math.max(0, (x - 14) / 40);
  const trim = (X, Y, x, y) => (x + y) % 8 < 2 ? 0 : 1;
  G(() => {
    P([[24, 13], [13, 20], [5, 40 + wv(8)], [13, 44 + wv(8)], [24, 27]], (X, Y) => 0.45 - (Y - 13) / 160);
    P([[42, 13], [53, 20], [62, 39 + wv(56)], [54, 44 + wv(56)], [42, 27]], 0.18);
  });
  LN(20, 20, 12, 35 + wv(8), 1, 2); LN(46, 20, 54, 35 + wv(56), 1, 2);
  G(() => {
    P([[5, 40 + wv(8)], [13, 44 + wv(8)], [12, 48 + wv(8)], [4, 44 + wv(8)]], trim);
    P([[54, 44 + wv(56)], [62, 39 + wv(56)], [63, 43 + wv(56)], [55, 48 + wv(56)]], trim);
  });
  // 身頃（裾がなびく）
  const bottom = x => 60 + wv(x) + (((x % 11) + 11) % 11 > 7 ? -1 : 0);
  const outline = [[15, 17], [24, 11], [43, 11], [55, 23]];
  const hem = [];
  for (let x = 54; x >= 15; x -= 1.5) hem.push([x, bottom(x)]);
  const body = [[23, 13], [43, 13], [44, 30], [56, bottom(55) - 1]].concat(hem, [[15, bottom(15) - 1], [23, 30]]);
  G(() => P(body, (X, Y, x, y) => {
    const b = bottom(X);
    if (Y > b - 2.8) return Y > b - 1 ? (x % 4 < 2 ? 0 : 1) : 1;
    const fold = Math.sin((X - Y * 0.25) * 0.55 + (Y > 36 ? Math.sin(ph) : 0));
    let v = X < 27 ? 0.42 : X > 40 ? 0.1 : 0.24;
    if (Y > 37 && fold > 0.55) v += 0.26;
    if (Y > 37 && fold < -0.7) v = 0.02;
    return v;
  }));
  // 合わせ
  const flap = [[34, 13], [38, 18], [42, 22], [43, 28], [43, 33]];
  G(() => CV(flap, 1.7, 1.7, 1), 1);
  PL(flap, 1);
  for (const [x, y] of [[37, 17], [42, 23], [43, 29]]) { G(() => E(x, y, 1.7, 1.7, 0.2), 1); R(x - 0.9, y - 0.9, 0.8, 0.8, 1); }
  // 高い襟
  G(() => P([[27, 6], [39, 6], [41, 14], [33, 17], [25, 14]], 0.35));
  P([[29, 7.5], [37, 7.5], [35, 11], [31, 11]], 0);
  LN(27, 6.5, 39, 6.5, 2, 2);
  PL([[26, 13], [33, 16.3], [40, 13]], 2, 2);
  // 帯
  G(() => P([[21, 33], [45, 33], [46, 40], [20, 40]], (X, Y) => Y < 35 ? 0.95 : Y > 37.8 ? 0.55 : 0.75));
  LN(21, 36.3, 45, 36.3, 1);
  G(() => {
    SG(28, 40, 25 + Math.sin(ph * 2) * 2, 50, 1.8, 2.2, 0.75);
    SG(30, 40, 32 + Math.sin(ph * 2 - 1) * 2, 48, 1.6, 2, 0.6);
  }, 1.5);
  G(() => ball(28, 37, 3, 3, 0.7, 1.2), 1.5);
  R(27.4, 36.4, 1.2, 1.2, 0);
  for (let i = 0; i < 3; i++) {
    const u = (t * 2 + i / 3) % 1;
    const x = 3.5 + u * 11, y = [9, 55, 62][i];
    const q = [];
    for (let k = 0; k < 7; k++) q.push([x + k, y + Math.sin((k + u * 12) * 0.6)]);
    PL(q, 1, 2);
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
return mongolian_deel_mono;
},
function(){
const jambalaya_mono = (() => {
  // ジャンバラヤ 1bit 12fps 48コマ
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
  G(() => SG(50, 42, 61, 31, 3.4, 3, 0));
  LN(51, 39, 58, 32, 2);
  E(60.5, 31.5, 1.3, 1.3, 1);
  G(() => E(31, 46, 28, 15, 0));
  G(() => E(31, 41, 28, 14, (X, Y) => ((X - 31) / 28 + (Y - 41) / 14 < -0.4 ? 0.55 : 0)));
  E(31, 42, 24, 11.5, 0);
  PL([[6, 49], [10, 53], [17, 56.5]], 2, 2);
  // 飯の山
  const rice = (cx, cy, rx, ry) => (X, Y, x, y) => {
    const gx = (x + ((y >> 1) & 1) * 2) >> 2, gy = y >> 1;
    const h = speck(gx, gy);
    const v = 0.72 - 0.25 * (X - cx) / rx - 0.3 * (Y - cy) / ry;
    return h > 0.8 ? 1 : h < 0.2 ? 0.05 : v;
  };
  G(() => { E(31, 40, 23, 11, rice(31, 40, 23, 11)); E(30, 35, 14, 8, rice(30, 35, 14, 8)); });
  const saus = (x, y) => {
    G(() => { E(x, y + 1, 5, 3.6, 0.15); E(x, y, 5, 3.2, 0.3); });
    E(x, y, 3.4, 2.1, 1);
    for (const [dx, dy] of [[-1.3, -0.4], [0.8, 0.2], [-0.2, 0.9], [1.4, -0.8]]) R(x + dx, y + dy, 0.7, 0.7, 0);
  };
  const shrimp = (x, y, d) => {
    const q = [];
    for (let i = 0; i <= 7; i++) {
      const a = -0.2 - i * 0.5;
      q.push([x + d * Math.cos(a) * 6, y + Math.sin(a) * 5]);
    }
    G(() => {
      CV(q, 3.2, 1.6, 0.95);
      P([[q[7][0], q[7][1]], [q[7][0] + d * 5, q[7][1] - 1], [q[7][0] + d * 3, q[7][1] + 4]], 0.45);
    });
    for (let i = 1; i < 7; i += 1.5) {
      const a = -0.2 - i * 0.5;
      LN(x + d * Math.cos(a) * 4, y + Math.sin(a) * 3, x + d * Math.cos(a) * 8, y + Math.sin(a) * 7, 1, i % 3 === 1 ? 2 : 1);
    }
  };
  saus(14, 40);
  shrimp(26, 34, 1);
  saus(43, 36);
  shrimp(39, 46, -1);
  saus(24, 46);
  for (const [x, y] of [[15, 34], [34, 29], [33, 40], [48, 43], [32, 50], [19, 49]]) {
    G(() => P([[x - 2.5, y], [x, y - 2.5], [x + 3, y - 1], [x + 1, y + 2.5]], 0.12), 1.5);
    LN(x - 1, y - 0.3, x + 1, y - 1.3, 2);
  }
  for (let i = 0; i < 6; i++) {
    const u = (f + i * 8) % 16;
    const [x, y] = [[11, 44], [21, 30], [35, 36], [50, 39], [42, 51], [30, 43]][i];
    if (u < 4) G(() => E(x, y, 1.1, 1.1, 1), 1);
    else if (u < 8) { G(() => E(x, y - 1, 1.8, 1.8, 1), 1); R(x - 0.4, y - 1.4, 0.8, 0.8, 0); }
  }
  // 湯気
  for (let i = 0; i < 3; i++) {
    const a = (Math.floor(t * 30 + i * 5) % 15);
    const q = [];
    for (let k = Math.max(0, a - 4); k < Math.min(15, a + 6); k++) {
      const u = k / 15;
      q.push([16 + i * 14 + Math.sin(u * 7 - ph * 2 + i * 2) * 2, 25 - u * 19]);
    }
    if (q.length > 1) G(() => CV(q, 1, 0.5, 1), 1.5);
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
return jambalaya_mono;
},
function(){
const dyer_indigo_mono = (() => {
  // 藍染め職人 1bit 12fps 48コマ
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
  let lift, tone;
  if (t < 0.25) { lift = t / 0.25; tone = 0; }
  else if (t < 0.85) { lift = 1; tone = Math.min(4, Math.floor((t - 0.25) / 0.11)); }
  else { lift = 1 - (t - 0.85) / 0.15; tone = 4; }
  const L = [0.86, 0.68, 0.48, 0.3, 0.14][tone];
  const hy = 42 - lift * 14;
  const tw = lift > 0.99 ? Math.sin(ph * 4) : 0;
  G(() => P([[20, 24], [44, 24], [50, 48], [14, 48]], (X) => 0.92 - Math.max(0, X - 36) / 30));
  P([[27, 24], [37, 24], [32, 33]], 1);
  PL([[26, 24], [32, 34], [38, 24]], 1, 3);
  G(() => E(32, 15, 9.5, 9, 1));
  G(() => {
    E(32, 9.5, 10.5, 5.5, 0.12);
    P([[22, 10], [42, 10], [42, 13], [22, 13]], 0.3);
    SG(41, 11, 46, 14, 2, 1, 0.2);
  }, 1.5);
  for (const x of [27, 33, 39]) { E(x - 1.5, 8, 1, 1, 1); R(x - 0.4, 9, 0.8, 0.8, 1); }
  for (const ex of [28, 36]) {
    R(ex, 16, 2, 3, 0); R(ex - 0.2, 16, 0.9, 0.9, 1);
    const cx = ex < 32 ? 25 : 39;
    LN(cx - 0.6, 20.6, cx + 0.2, 19.4, 1); LN(cx + 0.8, 20.6, cx + 1.6, 19.4, 1);
  }
  PL([[30, 20.8], [32, 21.8], [34, 20.8]], 1, 2);
  // 甕
  G(() => ball(32, 54, 21, 11, 0.02, 0.75));
  LN(14, 57, 21, 61.5, 2, 2);
  G(() => E(32, 45, 19, 5.5, (X, Y) => Y < 44 ? 0.85 : 0.5));
  E(32, 45.5, 15.5, 3.6, 0);
  for (let i = 0; i < 3; i++) {
    const u = (t * 3 + i / 3) % 1;
    for (const s of [-1, 1]) LN(22 + i * 10 + s * (1 + u * 3), 45 + (i % 2), 22 + i * 10 + s * (2 + u * 3), 45 + (i % 2), 2);
  }
  // 引き上げる布
  G(() => {
    for (let y = hy; y <= 45; y += 0.45) {
      const u = Math.max(0, (y - hy) / (46 - hy));
      const half = 9 - 4 * Math.sin(u * Math.PI) + u;
      R(32 - half, y, half * 2 + 0.5, 0.5, (X) => {
        const v = Math.sin((X - 32) * 1.1 + u * 5 + tw);
        return v > 0.5 ? Math.min(1, L + 0.25) : v > -0.7 ? L : L - 0.3;
      });
    }
  });
  // 青く染まった腕と手
  G(() => { SG(19, 28, 14, 36, 3.6, 3, 1); SG(45, 28, 50, 36, 3.6, 3, 0.8); });
  const dyed = (X, Y, x, y) => (x % 3 === 0 && y % 3 === 0 ? 1 : 0.1);
  G(() => {
    SG(14, 36, 23 + tw, hy + 1, 2.6, 2.4, dyed);
    SG(50, 36, 41 - tw, hy + 1, 2.6, 2.4, dyed);
    E(23 + tw, hy, 3.6, 3.4, dyed);
    E(41 - tw, hy, 3.6, 3.4, dyed);
  });
  for (const x of [23 + tw, 41 - tw]) { LN(x - 2, hy - 1.5, x + 0.5, hy - 2.4, 2); LN(x - 1.5, hy + 1, x + 1.5, hy + 1, 2); }
  if (lift > 0.3) {
    for (let i = 0; i < 4; i++) {
      const u = (t * 6 + i * 0.27) % 1;
      const x = [23, 41, 27, 44][i], y = hy + 4 + u * u * (43 - hy - 4);
      G(() => { E(x, y, 1, 1.1, L); R(x - 0.3, y - 1.8, 0.6, 1, L); }, 1);
    }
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
return dyer_indigo_mono;
},
function(){
const elephant_toothpaste_mono = (() => {
  // 泡が噴き出す実験 1bit 12fps 48コマ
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
  const tones = [0.62, 0.86, 1, 0.45, 0.72, 0.3];
  const puff = (x, y, r, k) => {
    const v = tones[((k % 6) + 6) % 6];
    G(() => ball(x, y, r, r * 0.9, v - 0.22, v + 0.22), 1.5);
    LN(x - r * 0.6, y - r * 0.25, x - r * 0.25, y - r * 0.6, 2, 2);
  };
  const flow = t * 6;
  const step = Math.floor(flow), frac = flow - step;
  for (let i = 6; i >= 0; i--) {
    const h = i + frac;
    const y = 33.3 - h * 3.75;
    const sw = Math.sin(h * 1.9) * (1 + h * 0.4);
    puff(32 + sw, y, 6.5 + Math.min(h, 3) * 0.5 - Math.max(0, h - 5) * 1.6, i - step);
  }
  puff(21 - frac, 17 + frac * 4, 3.8, 1 - step);
  puff(44 + frac, 14 + frac * 5, 3.4, 4 - step);
  // フラスコ
  G(() => P([[27, 33], [38, 33], [38, 42], [52, 61], [13, 61], [27, 42]], 1));
  G(() => R(25, 31, 16, 3, (X) => X > 36 ? 0.6 : 1), 1.5);
  // 中の泡の層
  for (let y = 36; y <= 59; y += 0.45) {
    const half = y < 42 ? 4 : 4 + (y - 42) * 0.68;
    R(32.5 - half, y, half * 2, 0.5, (X) => {
      const b = Math.floor((y + step * 4 + frac * 4 + Math.sin(X * 0.5) * 1.5) / 4) % 6;
      return X > 32 + half * 0.65 ? tones[b] - 0.3 : tones[b];
    });
  }
  LN(28, 36, 28, 43, 2, 2); LN(27, 44, 18, 57, 2, 3);
  for (const y of [47, 52, 56]) LN(38, y, 43, y, 1, 2);
  // あふれて垂れる泡
  const d = 0.5 - 0.5 * Math.cos(ph);
  G(() => {
    SG(27, 33, 24, 41 + d * 6, 3, 2, 0.75);
    SG(39, 33, 43, 39 + (1 - d) * 7, 3, 2, 0.55);
  }, 1.5);
  LN(25.5, 36, 24, 40 + d * 5, 2, 2);
  // 台にたまる泡
  [[9, 60, 4.5], [57, 60, 4.5], [16, 59, 5.5], [50, 59, 5.5], [23, 61, 4], [43, 61, 4]]
    .forEach(([x, y, r], i) => puff(x, y - Math.sin(ph * 2 + i), r, i + 2));
  for (let i = 0; i < 4; i++) {
    const u = (t * 2 + i / 4) % 1;
    const x = 32 + (i % 2 ? 1 : -1) * (10 + u * 16), y = 18 - Math.sin(u * Math.PI) * 10 + u * 16;
    G(() => E(x, y, 1.4, 1.4, tones[i]), 1);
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
return elephant_toothpaste_mono;
},
function(){
const powder_medicine_paper_mono = (() => {
  // 薬包紙の粉薬 1bit 12fps 48コマ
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
  const u0 = (t + 0.45) % 1;
  const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
  const open = ease(u0 / 0.25) * (1 - ease((u0 - 0.82) / 0.16));
  G(() => P([[34, 17], [62, 37], [51, 61], [17, 61], [6, 37]], (X, Y, x, y) => Y > 55 && (x + y) % 4 === 0 ? 0 : 1));
  LN(34, 20, 34, 40, 1);
  PL([[10, 38], [30, 46]], 1); PL([[58, 38], [38, 46]], 1);
  PL([[19, 58], [30, 48]], 1); PL([[49, 58], [38, 48]], 1);
  // 粉の小山
  const slump = open * (0.5 - 0.5 * Math.cos(ph * 3));
  const powder = (X, Y, x, y) => {
    const h = speck(x, y);
    const v = 0.86 - (X - 30) / 45;
    return h > 0.9 ? 0 : v;
  };
  G(() => {
    E(34, 49, 17 + slump * 1.5, 7, powder);
    P([[19, 48], [28, 39 + slump * 2], [32, 33 + slump * 2], [36, 33 + slump * 2], [41, 40 + slump], [49, 48]], powder);
  }, 1.5);
  PL([[34, 35 + slump * 2], [37, 41 + slump], [44, 46]], 1);
  PL([[25, 48], [30, 42 + slump], [32, 37 + slump * 2]], 2, 2);
  if (open > 0.8) {
    for (let i = 0; i < 5; i++) {
      const u = (u0 * 4 + i / 5) % 1;
      const s = i % 2 ? 1 : -1;
      const x = 34 + s * (3 + u * (10 + i * 1.5)), y = 37 + u * u * (15 + i % 3 * 2);
      G(() => R(x, y - 0.8, 1.1, 1.6, 0.6), 1);
    }
  }
  // 開く折り返し
  const tip = 40 - open * 33;
  const flap = (X, Y, x, y) => (x % 4 === 0 && y % 4 === 0 ? 0 : 1);
  G(() => {
    if (tip > 17) P([[34, 17], [62, 37], [34, tip + 10], [6, 37]], flap);
    else P([[34, 17], [23, 25], [34, tip], [45, 25]], flap);
  });
  if (tip <= 17) LN(24, 25, 44, 25, 1);
  else LN(34, 20, 34, tip + 7, 1);
  const side = 1 - open;
  G(() => {
    P([[6, 37], [17, 61], [10 + side * 27, 60 - side * 10], [3 + side * 30, 45 - side * 5]], (X, Y, x, y) => (x + y) % 6 === 0 ? 0 : 1);
    P([[62, 37], [51, 61], [58 - side * 27, 60 - side * 10], [65 - side * 30, 45 - side * 5]], 0.7);
  });
  if (open > 0.9 && f % 16 < 8) SP(52, 24, f % 16 < 4 ? 6 : 4);
  if (open > 0.9 && (f + 8) % 16 < 8) SP(13, 18, 5);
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
return powder_medicine_paper_mono;
},
function(){
const fang_smile_mono = (() => {
  // 八重歯の笑顔の口 1bit 12fps 48コマ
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
  const o = 0.5 - 0.5 * Math.cos(ph * 2);
  const h = 15 + o * 7;
  const top = 24 - o * 2;
  const up = x => top - Math.pow(Math.abs(x - 34) / 27, 2) * 8;
  const lo = x => top - 8 + (h + 12) * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 27, 2)));
  // 上下の曲線にはさまれた帯
  const band = (a, b, x0, x1, p) => area(x0, 0, x1, 62, (X, Y) => X >= x0 && X <= x1 && Y >= a(X) && Y <= b(X), p);
  const lipTop = x => up(x) - 3 - (Math.abs(x - 34) < 12 ? 2 * Math.sin((Math.abs(x - 34) / 12) * Math.PI) : 0);
  G(() => band(lipTop, x => lo(x) + 4, 7, 61, (X, Y) => {
    if (Y < up(X)) return X > 48 ? 0.35 : 0.55;
    if (Y > lo(X) + 2.5) return 0.3;
    return X > 48 ? 0.45 : 0.68;
  }));
  G(() => band(up, lo, 10, 58, 0), 1.5);
  PL([[17, lo(17) + 1.8], [24, lo(24) + 2], [30, lo(30) + 2]], 2, 2);
  const inside = (x, y) => y <= lo(x) - 0.8 && y >= up(x);
  E(34, top + h - 1, 16, 8 + o * 2, (X, Y) => (!inside(X, Y) ? null : Y < top + h - 7 - o * 1.4 ? 0.9 : X > 40 ? 0.45 : 0.65));
  LN(34, top + h - 6, 34, top + h - 1.5, 1, 2);
  // 上の歯
  for (let i = 0; i < 7; i++) {
    const a = 10.5 + i * 6.8, b = a + 6.8;
    const len = Math.abs((a + b) / 2 - 34) > 18 ? 4 : 7;
    G(() => P([[a + 0.3, up(a + 0.3) + 0.3], [b - 0.3, up(b - 0.3) + 0.3], [b - 0.8, up(b) + len - 0.6], [a + 0.8, up(a) + len - 0.6]], (X, Y) => Y > up(X) + len - 2 && X > (a + b) / 2 ? 0.75 : 1), 1);
  }
  // 八重歯
  const fy = up(45) + 5;
  G(() => P([[41, fy - 1], [49, fy - 2], [46.5, fy + 7], [45, fy + 8]], (X) => (X > 46.5 ? 0.7 : 1)));
  // 下の歯
  for (let x = 20; x < 48; x += 5) {
    G(() => P([[x, lo(x) - 2.4], [x + 4, lo(x + 4) - 2.4], [x + 4, lo(x + 4) - 0.5], [x, lo(x) - 0.5]], 1), 1);
  }
  for (const s of [-1, 1]) {
    PL([[34 + s * 27, up(61) - 1], [34 + s * 29.5, up(61) - 5]], 1, 3);
    const bx = 34 + s * 22, by = top + h + 8;
    for (let k = -1; k <= 1; k++) LN(bx + k * 4, by - 2, bx + k * 4 - 2, by + 2, 1, 2);
  }
  if (f % 24 < 12) SP(49, fy + 2, f % 24 < 3 || f % 24 > 8 ? 5 : 9);
  if ((f + 12) % 24 < 8) SP(17, top - 1, 5);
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
return fang_smile_mono;
},
function(){
const rubber_band_gun_mono = (() => {
  // 輪ゴム鉄砲 1bit 12fps 48コマ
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
  const fire = t >= 0.35 && t < 0.75;
  const kick = t >= 0.35 && t < 0.45 ? 2 : 0;
  const grain = (v) => (X, Y) => Math.abs(Math.sin(Y * 2.3 + Math.sin(X * 0.2) * 2)) < 0.16 ? 0.15 : v;
  const bar = (x0, y0, x1, y1, r) => {
    G(() => SG(x0 - kick, y0, x1 - kick, y1, r, r, grain(0.88)));
    LN(x0 - kick, y0 - 1.2, x1 - kick, y1 - 1.2, 2, 2);
    LN(x0 - kick, y0 + 1.6, x1 - kick, y1 + 1.6, 1);
  };
  G(() => P([[11 - kick, 31], [27 - kick, 31], [19 - kick, 58], [5 - kick, 56]], (X, Y) => Math.abs(Math.sin((X + Y * 0.29) * 1.9)) < 0.15 ? 0.1 : X + Y * 0.29 > 27 ? 0.45 : 0.78));
  LN(19 - kick, 33, 12 - kick, 56, 1, 2);
  LN(14 - kick, 35, 9 - kick, 53, 2, 2);
  const pull = t >= 0.28 && t < 0.5 ? 3 : 0;
  G(() => SG(30 - kick - pull, 34, 27 - kick - pull, 44, 1.8, 1.8, 0.4));
  bar(9, 27, 56, 27, 2.6);
  bar(9, 33, 48, 33, 2.6);
  const band = (x, y, hh, v) => G(() => {
    for (let k = 0; k < 2; k++) SG(x - kick + k * 3, y, x - kick + k * 3 + 1, y + hh, 1, 1, v);
  }, 1.5);
  band(14, 24, 13, 0.3);
  band(40, 24, 12, 0);
  G(() => {
    SG(8 - kick, 46, 21 - kick, 49, 1.2, 1.2, hatch(3));
    SG(8 - kick, 49, 20 - kick, 52, 1.2, 1.2, hatch(3));
  }, 1.5);
  const loop = (cx, cy, rx, ry, v) => {
    const q = [];
    for (let i = 0; i <= 24; i++) q.push([cx + Math.cos(i / 24 * TAU) * rx, cy + Math.sin(i / 24 * TAU) * ry]);
    CV(q, 1.15, 1.15, v);
  };
  if (!fire) {
    const load = t >= 0.75 ? (t - 0.75) / 0.25 : 1;
    const dy = (1 - load) * -10;
    G(() => {
      SG(10 - kick, 20 + dy, 57 - kick, 23 + dy, 1.1, 1.1, 1);
      SG(57 - kick, 23 + dy, 58 - kick, 30 + dy, 1.1, 1.1, 1);
    });
    G(() => R(8 - kick, 19 + dy, 4, 6, 0.4), 1.5);
  } else {
    const u = (t - 0.35) / 0.4;
    G(() => loop(54 + u * 4, 24 - u * 9, 3 + u * 2.5, 9 - u * 2, 1), 1.5);
    for (let k = 0; k < 3; k++) LN(40 + u * 8, 11 + k * 4 - u * 8, 47 + u * 8, 11 + k * 4 - u * 8, 1, 2);
    if (u < 0.3) SP(60, 33, 7);
  }
  G(() => loop(39, 52, 9, 4.5, 0.3));
  G(() => loop(52, 49, 8, 4.5, hatch(4, -1)));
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
return rubber_band_gun_mono;
}
]);
