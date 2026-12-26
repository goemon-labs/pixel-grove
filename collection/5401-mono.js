window.pixelBatch("5401-mono",[
function(){
const rakugan_mono = (() => {
  // 四季の落雁　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
// 塗り盆(黒漆)
poly([[9, 12], [58, 12], [63, 54], [4, 54]], "K");
poly([[4, 54], [63, 54], [61, 60], [6, 60]], 0.72);
ln(6, 56.5, 61, 56.5, "W", 1);
path([[11, 15], [56, 15], [59, 51], [8, 51], [11, 15]], "W", 2);
poly([[13, 17], [54, 17], [57, 49], [10, 49]], (u, v) => 0.9 - Math.max(0, 0.34 - Math.abs(u + v - 50) * 0.04));
ln(10, 13, 57, 13, "W", 1);
ln(12, 20, 11, 38, "W", 1);
ln(15, 19, 25, 19, "W", 2);
// 菊
part(() => {
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10; ell(21 + Math.cos(a) * 6.5, 27 + Math.sin(a) * 5.2, 2.7, 2.5, 0.6); }
  ell(21, 27, 7, 6, 0.6);
});
for (let k = 0; k < 10; k++) {
  const a = k * TAU / 10;
  part(() => ell(21 + Math.cos(a) * 6.5, 24 + Math.sin(a) * 5.2, 2.7, 2.5, 0.12, 0.5), 1);
}
part(() => ell(21, 24, 5.6, 4.8, 0.1, 0.4), 1);
for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + 0.31; ln(21 + Math.cos(a) * 2.6, 24 + Math.sin(a) * 2.2, 21 + Math.cos(a) * 4.8, 24 + Math.sin(a) * 4, "K", 1); }
ell(21, 24, 1.8, 1.5, "K"); ln(20.4, 23.4, 20.8, 23.4, "W", 2);
// 紅葉
const leaf = [[0, -10], [2, -4], [8, -7], [7, -1], [11, 1], [5, 3], [7, 8], [1, 5], [0, 9], [-1, 5], [-7, 8], [-5, 3], [-11, 1], [-7, -1], [-8, -7], [-2, -4]];
part(() => poly(leaf.map(q => [46 + q[0], 28 + q[1] * 0.85]), 0.82));
part(() => poly(leaf.map(q => [46 + q[0], 25 + q[1] * 0.85]), (u, v) => u - 46 + v - 25 < -4 ? 0.12 : u - 46 + v - 25 > 5 ? 0.56 : 0.34), 1);
for (const e of [[46, 19], [52, 21], [40, 21], [53, 26], [39, 26], [50, 30], [42, 30]]) ln(46, 27, e[0], e[1], "K", 1);
ln(46, 26, 46, 20, "W", 1); ln(46, 27, 46, 31, "K", 2);
// 梅
const ume = (cx, cy, t, side) => {
  const petal = (y, tt, a) => {
    for (let k = 0; k < 5; k++) { const q = k * TAU / 5 - Math.PI / 2; ell(cx + Math.cos(q) * 5.4, y + Math.sin(q) * 4.6, 4.4, 3.8, tt, a); }
    ell(cx, y, 5, 4, tt, a);
  };
  part(() => petal(cy + 3, side, 0));
  for (let k = 0; k < 5; k++) { const q = k * TAU / 5 - Math.PI / 2; part(() => ell(cx + Math.cos(q) * 5.2, cy + Math.sin(q) * 4.4, 4.2, 3.6, t, 0.45), 1); }
  part(() => ell(cx, cy, 3, 2.6, t, 0.3), 1);
  for (let k = 0; k < 5; k++) { const q = k * TAU / 5 - Math.PI / 2; ln(cx, cy, cx + Math.cos(q) * 4.2, cy + Math.sin(q) * 3.6, "K", 1); ell(cx + Math.cos(q) * 4.6, cy + Math.sin(q) * 3.9, 0.8, 0.8, "K"); }
  ell(cx, cy, 1.6, 1.4, "W");
};
ume(21, 39, 0.16, 0.66);
// 割れる一つ
const open = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 36 ? 1 : f < 44 ? 1 - (f - 36) / 8 : 0;
const gap = open * 3;
const tmp = new Uint8Array(S * S), keep = g;
g = tmp;
ume(45, 39, 0.04, 0.5);
g = keep;
const cut = Math.round(45 * Z + O);
for (const s of [-1, 1]) part(() => {
  const dx = s * Math.round(gap * Z), dy = s > 0 ? Math.round(open * 2) : 0;
  for (let Y = Math.floor(28 * Z + O); Y < 51 * Z + O; Y++) for (let X = Math.floor(33 * Z + O); X < 57 * Z + O; X++) {
    const zig = cut + Math.abs((Y % 8) - 4) - 2;
    if (!tmp[Y * S + X] || (s < 0 ? X > zig : X <= zig)) continue;
    const crumbEdge = gap > 0.5 && Math.abs(X - zig) < 4;
    set(X + dx, Y + dy, crumbEdge ? ((X + Y * 3) % 5 ? 2 : 1) : tmp[Y * S + X]);
  }
}, gap > 0.3 ? 2 : 0);
// こぼれる粉
if (f >= 10 && f < 40) {
  for (let k = 0; k < 9; k++) {
    if (f - 10 < k) continue;
    const q = Math.min(1, (f - 10 - k) / 10);
    const x = 45 + ((k * 7) % 9) - 4, y = 42 + q * (6 + (k % 3) * 2);
    part(() => rect(x, y, k % 3 ? 1 : 1.6, k % 3 ? 1 : 1.4, "W"), 1);
  }
}
const s = f % 16, spots = [[17, 20], [50, 20], [17, 36]];
if (s < 6) sparkle(spots[Math.floor(f / 16)][0], spots[Math.floor(f / 16)][1], [1.4, 2.4, 3.4, 2.4, 1.4, 1.4][s]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return rakugan_mono;
},
function(){
const sawachi_platter_mono = (() => {
  // 豪快な皿鉢料理　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
// 藍の大皿
part(() => ell(34, 45, 29, 17, 0.92));
part(() => ell(34, 42, 29, 17, 0.72, 0.4));
part(() => ell(34, 42, 24, 13.5, 0.1, 0.35), 1);
for (let k = 0; k < 24; k++) {
  const a = k * TAU / 24, x = 34 + Math.cos(a) * 26.5, y = 42 + Math.sin(a) * 15.2;
  ell(x, y, 1.3, 1, "W"); ell(x + Math.cos(a + TAU / 48) * 0.6, y, 0.45, 0.45, "K");
}
// 大葉
for (const c of [[22, 33, -1], [45, 31, 1]]) {
  part(() => poly([[c[0] - 9, c[1] + 1], [c[0] - 6, c[1] - 3], [c[0] - 4, c[1] - 6], [c[0], c[1] - 5], [c[0] + 3, c[1] - 7], [c[0] + 5, c[1] - 3], [c[0] + 9, c[1] - 1], [c[0] + 5, c[1] + 3], [c[0], c[1] + 6], [c[0] - 5, c[1] + 4]], 0.68));
  ln(c[0] - 6, c[1] + 2 * c[2], c[0] + 6, c[1] - 2 * c[2], "W", 1);
  for (let j = -3; j <= 3; j += 3) ln(c[0] + j, c[1] - j * 0.3 * c[2], c[0] + j + 2 * c[2], c[1] - 4, "W", 1);
}
// 大根のつま
for (let k = 0; k < 7; k++) { const x = 28 + k * 2; path([[x, 31 + (k % 3)], [x + 2.4, 35], [x + 0.6, 38 + (k % 2) * 2]], "K", 1); }
// 揚げ物
for (const p of [[30, 25], [40, 24], [35, 19]]) {
  part(() => {
    ell(p[0], p[1], 6, 5, 0.32, 0.75);
    for (let k = 0; k < 9; k++) { const a = k * TAU / 9; ell(p[0] + Math.cos(a) * 5.2, p[1] + Math.sin(a) * 4.3, 1.5, 1.4, 0.45); }
  });
  for (const d of [[-2, -2], [1, 1], [2, -1], [-2, 2], [0, -3], [-3, 0], [3, 2]]) { ln(p[0] + d[0], p[1] + d[1], p[0] + d[0] + 0.6, p[1] + d[1], "W", 2); ell(p[0] + d[0] + 0.6, p[1] + d[1] + 0.8, 0.5, 0.5, "K"); }
}
// 海老の天ぷら
part(() => seg(28, 20, 21, 13, 2.8, 2.2, 0.3, 0.6));
for (let k = 0; k < 4; k++) ln(26.5 - k * 1.7, 20.5 - k * 1.8, 28.3 - k * 1.7, 18.8 - k * 1.8, "K", 1);
part(() => poly([[21, 14], [15, 13], [19, 10], [17, 6], [23, 11]], 0.55), 2);
ln(20, 12, 17, 8, "W", 1); ln(20, 12, 17, 12.5, "W", 1);
// 果物
part(() => ell(48, 26, 7, 7, 0.65));
ell(48, 26, 5.8, 5.8, "W"); ell(48, 26, 4.8, 4.8, 0.3);
for (let k = 0; k < 8; k++) ln(48, 26, 48 + Math.cos(k * TAU / 8) * 4.6, 26 + Math.sin(k * TAU / 8) * 4.6, "W", 1);
ell(48, 26, 1, 1, "W");
part(() => ell(52, 34, 4, 4.5, 0.55, 0.8));
ell(50.6, 32, 1.1, 1.3, "W"); ell(53, 36, 0.5, 0.5, "W"); ell(51, 36.4, 0.5, 0.5, "W");
part(() => poly([[49, 29], [52, 30], [55, 28.5], [54, 31], [50, 31]], 0.85), 1);
part(() => ell(15, 37, 4.5, 4, 0.25, 0.8));
ell(15, 37, 1.6, 1.4, "K"); ell(13, 35, 1, 1, "W");
// 鰹のたたき
for (let k = 0; k < 5; k++) {
  const x = 16 + k * 5, y = 42 + k * 2.2;
  part(() => {
    poly([[x, y - 2], [x + 5, y - 6], [x + 10, y + 1], [x + 4, y + 7]], 0.95);
    poly([[x + 1.5, y - 1.5], [x + 5, y - 4], [x + 8.5, y + 1], [x + 4, y + 5]], 0.5);
    ln(x + 3, y, x + 6, y - 2, "W", 2);
    ln(x + 4, y + 3, x + 6.5, y + 0.8, "K", 1);
    ln(x + 1, y - 3, x + 4.5, y - 5.4, "W", 1);
  });
}
// 寿司
const sushi = (x, y, t, stripe) => {
  part(() => ell(x, y + 2, 5.5, 3.5, 0.08, 0.4));
  for (let j = -3; j <= 3; j += 2) ell(x + j, y + 3.6, 0.5, 0.5, "K");
  part(() => ell(x, y - 1, 6, 3, t, 0.5));
  ln(x - 3, y - 1, x - 1, y - 3, stripe, 2); ln(x + 1, y, x + 3, y - 2, stripe, 2); ln(x - 1, y - 0.5, x + 1, y - 2.5, stripe, 1);
};
sushi(44, 40, 0.42, "W");
sushi(53, 44, 0.78, "W");
sushi(46, 50, 0.1, "K");
part(() => rect(45, 47, 3.4, 6.5, 0.94));
// 湯気
for (let k = 0; k < 3; k++) {
  const q = (t * 2 + k / 3) % 1;
  const x = 28 + k * 9, y = 16 - q * 11;
  part(() => {
    for (let j = 0; j < 6; j += 0.5) {
      if (q > 0.75 && Math.floor(j) % 2) continue;
      ell(x + Math.sin(j * 1.1 + ph * 2 + k) * 1.6 + 0.5, y + j, 0.9, 0.6, "W");
    }
  }, 1);
}
const spots = [[21, 41], [48, 23], [44, 38], [33, 17]], s = f % 12;
if (s < 6) sparkle(spots[Math.floor(f / 12)][0], spots[Math.floor(f / 12)][1], [1.4, 2.4, 3.4, 3.4, 2.4, 1.4][s]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return sawachi_platter_mono;
},
function(){
const traction_frame_mono = (() => {
  // 脚の牽引装置　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
const sw = Math.sin(ph * 2) * 2.4;
const bob = Math.sin(ph * 2 + 1) * 0.8;
// 支柱と上枠
part(() => { cyl(7, 8, 4, 53, 0.42, 0.9); cyl(55, 8, 4, 53, 0.42, 0.9); box(6, 6, 54, 4, 0.3, 1); });
ln(8.5, 12, 8.5, 58, "W", 1); ln(56.5, 12, 56.5, 58, "W", 1);
// ベッド
part(() => { box(8, 46, 44, 8, 0.06, 2, 0.4); });
ln(10, 50, 50, 50, 0.6, 1);
part(() => { box(8, 54, 44, 3, 0.7, 0); rect(14, 57, 3, 5, 0.62); rect(44, 57, 3, 5, 0.62); });
part(() => ell(16, 44, 7, 4, 0.08, 0.5));
ln(12, 45, 19, 46, "K", 1);
// 病衣の腰
part(() => ell(22, 44, 8, 5, 0.5, 0.7));
ln(19, 41, 21, 48, "K", 1); ln(24, 40, 27, 47, "K", 1);
// 吊られた脚(包帯)
const ky = 32 + bob, fy = 28 + bob;
part(() => { seg(24, 43, 34, ky, 5, 4.2, 0.12, 0.65); seg(34, ky, 46, fy, 4.2, 3.4, 0.12, 0.65); });
for (let k = 0; k < 7; k++) {
  const q = k / 7 + 0.07;
  const x = q < 0.45 ? 24 + 10 * q / 0.45 : 34 + 12 * (q - 0.45) / 0.55;
  const y = q < 0.45 ? 43 + (ky - 43) * q / 0.45 : ky + (fy - ky) * (q - 0.45) / 0.55;
  ln(x - 2, y - 3, x + 1.6, y + 3, "K", 1);
}
part(() => ell(49, fy - 3, 3.2, 5.5, 0.14, 0.6));
for (let k = 0; k < 3; k++) ln(50, fy - 6.6 + k * 2, 52, fy - 6.4 + k * 2, "K", 1);
// 吊り帯
part(() => box(36, ky - 4, 6, 9, 0.82, 1, 0.2));
ln(37.5, ky - 3, 37.5, ky + 3, "W", 1);
// 滑車と紐
ln(39, ky - 4, 35, 14, "K", 2);
ln(39, 10.5, 51, 10.5, "K", 2);
ln(49, fy - 8, 48, 14, "K", 2);
const wx = 54 + sw, wy = 40 - bob * 2;
ln(54, 14, wx, wy - 8, "K", 2);
for (const p of [39, 51]) {
  part(() => { rect(p - 0.6, 9, 1.6, 3, 0.5); ell(p, 14, 4, 4, 0.25, 0.9); });
  ell(p, 14, 2.4, 2.4, "K"); ell(p, 14, 1.6, 1.6, "W"); ell(p, 14, 0.7, 0.7, "K");
  ln(p, 14, p + Math.cos(ph * 3) * 2.2, 14 + Math.sin(ph * 3) * 2.2, "K", 2);
}
// 重り
part(() => { rect(wx - 1, wy - 8, 3, 3, 0.5); });
part(() => box(wx - 5, wy - 5, 11, 7, 0.55, 2, 0.45));
part(() => box(wx - 4, wy + 3, 9, 6, 0.68, 2, 0.35));
ln(wx - 3, wy - 3, wx - 3, wy, "W", 2); ln(wx - 2, wy + 4.5, wx - 2, wy + 7, "W", 1);
if (f % 24 < 5) sparkle(wx - 2, wy - 3, [1.4, 2.4, 2.4, 1.4, 1.4][f % 24]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return traction_frame_mono;
},
function(){
const infrared_lamp_mono = (() => {
  // 赤外線治療灯　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
// 台座と支柱
part(() => ell(15, 56, 10, 4.5, 0.45, 0.8));
part(() => cyl(12, 28, 4, 27, 0.4, 1));
part(() => box(11, 40, 6, 5, 0.55, 1));
ln(13, 30, 13, 38, "W", 1); ln(13, 47, 13, 53, "W", 1);
// 首(蛇腹)
const pts = [[14, 28], [13, 21], [15, 15], [20, 11], [26, 11]];
part(() => { for (let i = 0; i < 4; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.2, 2.2, 0.55, 0.7); });
for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) {
  const a = pts[i], b = pts[i + 1], q = k / 3, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * 2, ny = (b[0] - a[0]) / L * 2;
  ln(x - nx, y - ny, x + nx, y + ny, "K", 1);
}
// 肩
part(() => {
  ell(51, 51, 10, 9, 0.14, 0.55);
  rect(42, 52, 18, 8, 0.14);
  rect(52, 42, 8, 6, 0.14);
  ell(54, 40, 6, 5, 0.14, 0.55);
});
ln(45, 50, 49, 45.5, "W", 2);
part(() => poly([[40, 55], [48, 53], [56, 55], [61, 52], [61, 60], [40, 60]], (u, v) => v > 57.5 ? 0.3 : 0.04));
ln(42, 57.5, 59, 56.5, "K", 1);
// ランプ
const pulse = f % 12 < 6 ? 1 : 0;
part(() => ell(30, 16, 12, 11, 0.62, 0.75));
ell(26, 9.5, 3, 1.4, "W");
part(() => ell(23, 11, 3, 3, 0.35, 0.8));
const c = Math.cos(0.75), s = Math.sin(0.75);
const oval = (rx, ry, t) => scan(22, 9, 50, 38, (X, Y, u, v) => {
  const dx = u - 36, dy = v - 23, a = dx * c + dy * s, b = -dx * s + dy * c;
  if ((a * a) / (ry * ry) + (b * b) / (rx * rx) <= 1) tone(X, Y, u, v, t, 0);
});
part(() => oval(12, 6, 0.3));
oval(10, 4.6, "K");
oval(8.6, 3.8, pulse ? 0.38 : 0.55);
oval(6, 2.7, pulse ? 0.08 : 0.2);
oval(3, 1.4, "W");
// 熱の波
for (let k = 0; k < 3; k++) {
  const q = (t * 3 + k / 3) % 1;
  const r = 8 + q * 16;
  part(() => {
    for (let a = 0.3; a <= 1.25; a += 0.025) {
      const wob = Math.sin(a * 22) * 1.1;
      const x = 36 + Math.cos(a) * (r + wob), y = 23 + Math.sin(a) * (r + wob);
      if (q > 0.7 && Math.floor(a * 14) % 2) continue;
      ell(x, y, q < 0.35 ? 1.1 : 0.8, q < 0.35 ? 1.1 : 0.8, "W");
    }
  }, q < 0.5 ? 2 : 1);
}
if (f % 24 < 5) sparkle(27, 10, [1.4, 2.4, 3.4, 2.4, 1.4][f % 24]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return infrared_lamp_mono;
},
function(){
const medicine_handbook_mono = (() => {
  // お薬手帳と処方袋　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
// 処方袋
part(() => {
  poly([[33, 10], [57, 8], [60, 42], [36, 44]], (u) => u > 54 ? 0.3 : 0.14);
  poly([[35, 12], [55, 10], [58, 40], [38, 42]], 0.04);
  poly([[33, 10], [57, 8], [57, 14], [33, 16]], 0.38);
});
ln(33, 16, 57, 14, "K", 1);
// カプセル
part(() => seg(42, 26, 48, 20, 3.2, 3.2, 0.06, 0.4));
seg(42.3, 25.7, 45, 23, 2.6, 2.6, 0.74);
ln(43.6, 21.5, 46.4, 24.4, "K", 1); ln(42, 24, 43, 23, "W", 2);
// 錠剤
part(() => ell(52, 29, 4, 4, 0.28, 0.7));
ln(50, 31, 54, 27, "K", 2); ell(50.6, 27.6, 0.7, 0.7, "W");
ln(42, 33, 55, 32, "K", 1); ln(42, 36, 51, 35.2, "K", 1); ln(43, 39, 49, 38.5, "K", 1);
part(() => ell(46, 12, 2, 2, 0.75));
ell(46, 12, 0.8, 0.8, "W");
// 手帳(表紙)
part(() => poly([[5, 36], [29, 33], [31, 36], [33, 33], [57, 36], [59, 58], [33, 56], [31, 59], [29, 56], [4, 58]], (u, v, X, Y) => (X + Y) % 6 === 0 ? "W" : 0.86));
ln(5, 37, 28, 34, "W", 1); ln(34, 34, 56, 37, "W", 1);
part(() => {
  poly([[8, 37], [29, 35], [31, 38], [31, 55], [29, 53], [7, 55]], (u) => u > 28 ? 0.25 : 0.02);
  poly([[31, 38], [33, 35], [54, 37], [56, 55], [33, 53], [31, 55]], (u) => u < 34 ? 0.3 : 0.08);
});
ln(31, 38, 31, 55, "K", 1);
for (let k = 0; k < 4; k++) {
  ln(35, 40 + k * 3.6, 52, 41 + k * 3.6, "K", 1);
  ln(10, 41 + k * 3.6, 13, 41 + k * 3.6, "K", 2);
  ln(16, 41 + k * 3.6, 27, 40.4 + k * 3.6, "K", 1);
}
// 頁めくり
if (f < 14) {
  const a = (f / 14) * Math.PI;
  const ex = 31 + Math.cos(a) * 23, lift = Math.sin(a) * 9;
  part(() => poly([[31, 37], [ex, 36 - lift], [ex + 2, 54 - lift], [31, 55]], Math.cos(a) > 0 ? 0.02 : 0.2));
  for (const d of [43, 48]) ln(31 + (ex - 31) * 0.3, d - lift * 0.3, 31 + (ex - 31) * 0.8, d - 1 - lift * 0.8, "K", 1);
}
// 丸いシール
if (f >= 16) {
  const q = Math.min(1, (f - 16) / 8);
  const x = 22, y = 24 + q * q * 23;
  const squash = f >= 24 && f < 28 ? 1.3 : 1;
  const out = f >= 44 ? (f - 43) * 0.18 : 0;
  part(() => ell(x, y, 6.2 * squash - out * 4, 6.2 / squash - out * 4, "W"));
  ell(x, y, 4.8 * squash - out * 4, 4.8 / squash - out * 4, 0.7, 0.5);
  if (!out) { ln(x - 2.4, y, x - 0.4, y + 2, "W", 3); ln(x - 0.4, y + 2, x + 3, y - 2, "W", 3); }
  if (f >= 27 && f < 40) {
    sparkle(14, 42, f % 6 < 3 ? 3.4 : 2.2);
    sparkle(29, 51, f % 6 < 3 ? 1.6 : 2.6);
    sparkle(28, 39, f % 4 < 2 ? 2.4 : 1.6);
  }
}
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return medicine_handbook_mono;
},
function(){
const fundus_camera_mono = (() => {
  // 眼底検査カメラ　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
// 台
part(() => box(6, 54, 55, 6, 0.6, 2, 0.35));
ln(9, 55.8, 58, 55.8, "W", 1);
// 顎乗せ台
part(() => { cyl(7, 15, 3, 40, 0.35, 0.9); cyl(19, 15, 3, 40, 0.35, 0.9); });
part(() => box(6, 13, 17, 4, 0.8, 1, 0.2));
ln(8, 14, 20, 14, "W", 1);
part(() => poly([[8, 40], [11, 44], [18, 44], [21, 40], [21, 46], [18, 48], [11, 48], [8, 46]], 0.3));
ln(11, 45.4, 17, 45.4, "W", 2);
// 本体
part(() => box(35, 46, 17, 10, 0.16, 2, 0.45));
ell(44, 51, 2.2, 2.2, "K"); ell(43.4, 50.4, 0.6, 0.6, "W");
part(() => box(29, 27, 32, 20, (u, v) => u > 52 ? 0.24 : v > 40 ? 0.14 : 0.04, 6, 0.4));
ln(34, 40, 57, 40, "K", 1); ln(34, 42.6, 57, 42.6, 0.55, 1);
ell(55, 34, 2.6, 2.6, "K"); ell(55, 34, 1.6, 1.6, f % 16 < 8 ? "W" : 0.5);
// 対物レンズ筒
part(() => box(22, 30, 9, 12, 0.76, 2, 0.24));
part(() => box(19, 32, 4, 8, 0.92, 1, 0.08));
ln(24, 31.5, 24, 40, "W", 1); ln(27, 31.5, 27, 40, "W", 1);
const lit = 0.5 + 0.5 * Math.sin(ph * 3);
rect(19, 34, 2, 4, lit > 0.5 ? "W" : 0.4);
if (lit > 0.3) part(() => rect(16.4, 35, 1.4, 2, "W"), 1);
if (lit > 0.6) { part(() => { rect(13.6, 32.4, 1.4, 1.4, "W"); rect(12.6, 35.3, 2, 1.4, "W"); rect(13.6, 38.4, 1.4, 1.4, "W"); }, 1); }
// 丸い表示窓
part(() => cyl(44, 25, 7, 4, 0.45, 0.9));
part(() => ell(47, 17, 12.4, 12.4, 0.14, 0.6));
part(() => ell(47, 16, 10, 10, "K"), 1);
ell(47, 16, 9, 9, 0.4, 0.55);
ell(51, 16, 2.8, 3, "W");
const vessels = [[51, 16, 48, 11], [48, 11, 43, 9], [48, 11, 45, 13], [51, 16, 48, 21], [48, 21, 42, 23], [48, 21, 45, 19], [51, 16, 55, 12], [51, 16, 55, 21], [43, 9, 40, 12], [42, 23, 40, 20]];
vessels.forEach((s, i) => ln(s[0], s[1], s[2], s[3], "K", i % 3 === 0 ? 2 : 1));
ell(43, 16, 1.6, 1.6, "K");
const scanY = 7 + (f % 24);
if (scanY <= 25) {
  const half = Math.sqrt(Math.max(0, 80 - (scanY - 16) * (scanY - 16)));
  for (let x = 47 - half; x <= 47 + half; x += 1.4) rect(x, scanY, 0.8, 0.6, "W");
}
if (f % 24 < 5) sparkle(40, 9, [1.4, 2.4, 3.4, 2.4, 1.4][f % 24]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return fundus_camera_mono;
},
function(){
const gallbladder_mono = (() => {
  // 胆のう　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
const squeeze = f >= 12 && f < 32 ? Math.sin((f - 12) / 20 * Math.PI) : 0;
const rx = 11 - squeeze * 2.6, ry = 13.5 - squeeze * 2.2;
// 腸の一部
part(() => { seg(10, 55, 18, 57, 4, 4, 0.2, 0.7); seg(18, 57, 28, 54, 4, 4, 0.2, 0.7); });
for (const x of [13, 17, 21, 25]) ln(x, 53.5 + (x > 18 ? -0.8 : 0.5), x + 1, 58.5 - (x - 13) * 0.2, "K", 1);
// 胆管
const duct = [[27, 24], [28, 34], [23, 44], [20, 54]];
part(() => {
  for (let i = 0; i < 3; i++) seg(duct[i][0], duct[i][1], duct[i + 1][0], duct[i + 1][1], 2.4, 2.4, 0.42, 0.8);
  seg(40, 30, 34, 36, 2, 2, 0.42, 0.8);
  seg(34, 36, 27, 35, 2, 2, 0.42, 0.8);
});
for (let i = 0; i < 3; i++) ln(duct[i][0] - 1, duct[i][1], duct[i + 1][0] - 1, duct[i + 1][1], "W", 1);
// 肝臓
part(() => poly([[5, 18], [9, 10], [20, 6], [36, 7], [51, 10], [59, 17], [58, 23], [50, 26], [40, 31], [30, 30], [20, 34], [10, 31], [5, 25]], (u, v) => Math.max(0.2, Math.min(0.9, 0.52 + ((u - 24) * 0.5 + (v - 14) * 1.4) * 0.014))));
ln(11, 13, 19, 9, "W", 2); ln(20, 9, 26, 9, "W", 2); ell(9, 16.4, 0.7, 0.7, "W");
path([[33, 8], [30.5, 16], [30, 22], [31, 29]], "K", 2);
ln(34.4, 9, 32, 18, "W", 1);
// 胆のう
const cx = 44, top = 27;
part(() => {
  seg(40, 29, cx, top + 8, 2.4, 3.4 - squeeze, 0.55, 0.8);
  ell(cx + 2, top + 11 + (13.5 - ry) * 0.3, rx * 0.7, ry * 0.7, 0.72, 0.4);
  ell(cx + 4, top + 26 - ry, rx, ry, 0.62, 0.8);
  seg(41, 30, cx + 2, top + 12, 2.2, rx * 0.45, 0.55, 0.5);
});
seg(cx + 4 - rx * 0.55, top + 23 - ry, cx + 4 - rx * 0.45, top + 28 - ry, 1.3, 1, "W");
ell(cx + 4 - rx * 0.4, top + 31 - ry, 0.7, 0.7, "W");
if (squeeze > 0.5) {
  for (const s of [-1, 1]) {
    const x = cx + 4 + s * (rx + 4);
    for (let k = -1; k <= 1; k++) ln(x + s * Math.abs(k), 40 + k * 5, x + s * (2.4 + Math.abs(k)), 40 + k * 6, "K", 2);
  }
}
// 緑の雫
if (f >= 16 && f < 40) {
  const q = (f - 16) / 24;
  const pts = [[40, 30], [34, 36], [28, 35], [23, 44], [20, 54]];
  const s = q * 4, i = Math.min(3, Math.floor(s)), w = s - i;
  const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * w, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * w;
  part(() => ell(x, y, 3, 3, 0.22, 0.6));
  ell(x - 1, y - 1, 0.9, 0.9, "W");
}
if (f >= 40) sparkle(20, 54, [2.4, 3.4, 3.4, 2.4, 2.4, 1.4, 1.4, 1.4][f - 40]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return gallbladder_mono;
},
function(){
const ear_ossicles_mono = (() => {
  // 鼓膜と耳小骨　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
const wave = (lag) => Math.sin(ph * 4 - lag) * 1.6;
// 奥の壁と内耳の渦
part(() => poly([[52, 20], [60, 24], [61, 58], [52, 58], [50, 50], [54, 42]], (u, v, X, Y) => (X + Y) % 5 === 0 ? "W" : 0.75));
ln(53, 22, 59, 25, "W", 1);
part(() => ell(53, 50, 8, 8, 0.5, 0.7));
for (let k = 0; k < 90; k++) {
  const a = k * 0.155, r = 6.4 - k * 0.064;
  ell(53 + Math.cos(a) * r, 50 + Math.sin(a) * r, 0.6, 0.6, "W");
}
// 鼓膜
const m = wave(0);
part(() => ell(19, 36, 8, 22, 0.66, 0.4));
part(() => ell(19 + m * 0.5, 36, 6, 19.5, 0.22, 0.55), 1);
ln(16 + m * 0.5, 23, 15 + m * 0.5, 34, "W", 2);
ln(19 + m, 36, 22 + m, 50, "K", 1); ln(19 + m, 36, 23 + m, 24, "K", 1); ln(19 + m, 36, 16 + m, 45, "K", 1);
// 槌骨
const a = wave(0.6), b = wave(1.3), c = wave(2.0);
part(() => {
  seg(20 + m, 39, 26 + a, 25, 1.8, 2.4, 0.08, 0.5);
  ell(28 + a, 19, 6, 6.5, 0.14, 0.65);
  seg(27 + a, 25, 31 + a, 30, 1.8, 1.2, 0.08, 0.5);
});
ln(25 + a, 23, 31 + a, 24, "K", 1);
// 砧骨
part(() => {
  ell(38 + b, 21, 6.5, 6, 0.14, 0.65);
  seg(42 + b, 19, 52 + b, 14, 3, 1.2, 0.14, 0.6);
  seg(39 + b, 24, 41 + b, 40, 3, 1.8, 0.14, 0.6);
  ell(40 + b, 42, 2.2, 2.2, 0.14, 0.6);
});
path([[34 + b, 18], [33 + b, 21], [34 + b, 25]], "K", 1);
ln(38 + b, 27, 39.6 + b, 37, "W", 2);
// 鐙骨
const x = 40 + c;
part(() => {
  seg(x + 1, 46, x + 9, 43, 1.6, 1.6, 0.1, 0.5);
  seg(x + 1, 46, x + 9, 54, 1.6, 1.6, 0.1, 0.5);
  seg(x + 9, 43, x + 10, 54, 2, 2, 0.2, 0.5);
  ell(x + 1, 46, 2.6, 2.6, 0.14, 0.6);
});
// 音の波
for (let k = 0; k < 3; k++) {
  const q = (t * 4 + k / 3) % 1;
  const wx = 6 + q * 4, h = 5 + q * 5;
  part(() => {
    for (let j = -h; j <= h; j += 0.4) ell(wx - (j * j) / (h * h) * 3 + 1.5, 36 + j, 0.55, 0.55, "W");
  }, q < 0.5 ? 2 : 1);
}
const s = f % 12;
if (s < 6) sparkle([28, 38, 50, 28][Math.floor(f / 12)], [17, 19, 45, 17][Math.floor(f / 12)], [1.4, 2.4, 3.4, 2.4, 1.4, 1.4][s]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return ear_ossicles_mono;
},
function(){
const sneeze_face_mono = (() => {
  // 盛大なくしゃみの鼻　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
let dy = 0, open = 0, burst = -1;
if (f < 18) { const q = f / 18; dy = -q * 3; open = 2 + q * 5; }
else if (f < 24) { dy = -3 - (f % 2); open = 7; }
else if (f < 36) { dy = f < 27 ? 3 : f < 31 ? 2 : 1; open = f < 31 ? 9 : 6; burst = (f - 24) / 12; }
else { const q = (f - 36) / 12; dy = 1 - q; open = 6 - q * 4; }
const Y0 = 31 + dy;
part(() => { ell(13, Y0 + 2, 4, 5, 0.16, 0.6); ell(55, Y0 + 2, 4, 5, 0.16, 0.6); });
part(() => ell(34, Y0, 21, 21, 0.06, 0.42));
// 髪
part(() => poly([[13, Y0 - 2], [12, Y0 - 13], [20, Y0 - 21], [30, Y0 - 23], [35, Y0 - 21], [40, Y0 - 23], [50, Y0 - 20], [56, Y0 - 12], [55, Y0 - 2], [49, Y0 - 13], [42, Y0 - 11], [39, Y0 - 15], [32, Y0 - 11], [24, Y0 - 15], [19, Y0 - 9], [17, Y0 - 12]], 0.82));
path([[18, Y0 - 16], [23, Y0 - 19], [30, Y0 - 21]], "W", 2);
path([[41, Y0 - 20], [46, Y0 - 19], [50, Y0 - 16]], "W", 2);
ln(34, Y0 - 19, 29, Y0 - 15, "W", 1);
// 固く閉じた目と眉、頬の赤み(斜線)
const tight = f >= 14 && f < 40;
for (const s of [-1, 1]) {
  const x = 34 + s * 10;
  if (tight) {
    path([[x + s * 4, Y0 - 8], [x - s * 2, Y0 - 4], [x + s * 4, Y0 - 1]], "K", 4);
  } else {
    path([[x - 4, Y0 - 5], [x, Y0 - 3], [x + 4, Y0 - 5]], "K", 3);
  }
  seg(x - s * 3, Y0 - 10 + (tight ? 1 : 0), x + s * 4, Y0 - 12 - (tight ? 0 : 1), 1.2, 0.8, 0.9);
  for (let k = -1; k <= 1; k++) ln(34 + s * 15 + k * 2.4 - 1, Y0 + 8, 34 + s * 15 + k * 2.4 + 1, Y0 + 4.6, "K", 1);
}
// 赤い鼻
part(() => ell(34, Y0 + 3, 6.2, 5.2, 0.5, 0.85));
ell(31.6, Y0 + 6, 1.2, 0.8, "K"); ell(36.4, Y0 + 6, 1.2, 0.8, "K");
ell(31.6, Y0 + 1, 1.5, 1, "W");
// 口
const my = Y0 + 14;
part(() => ell(34, my, 4 + open * 0.75, Math.max(1.6, open * 0.75), 0.94));
if (open > 3) {
  const tw = 7 + open * 0.6, tx = 34 - tw / 2, ty = my - open * 0.75 + 1;
  rect(tx, ty, tw, 2.2, "W");
  for (let k = 3; k < tw - 1; k += 3) ln(tx + k, ty, tx + k, ty + 1.8, "K", 1);
  ell(34, my + open * 0.42, 2 + open * 0.35, open * 0.25, 0.4);
}
// 吸い込み線
if (f >= 4 && f < 18) {
  for (const s of [-1, 1]) {
    const q = ((f - 4) % 7) / 7;
    const x = 34 + s * (21 - q * 7), y = my + 6 - q * 4;
    ln(x, y, x + s * 4, y + 1.4, "K", 2);
    ln(x - s, y + 4, x + s * 2.6, y + 6.4, "K", 2);
  }
}
// しぶき
if (burst >= 0) {
  for (let k = 0; k < 17; k++) {
    const a = 0.12 + (k / 16) * (Math.PI - 0.24);
    const r = 7 + burst * (15 + (k % 3) * 5);
    const x = Math.max(6, Math.min(61, 34 + Math.cos(a) * r * 1.5));
    const y = Math.min(61, my + 1 + Math.sin(a) * r * 0.72);
    const size = burst < 0.75 ? (k % 2 ? 1.6 : 1.1) : 0.7;
    part(() => ell(x, y, size, size, k % 3 === 0 ? 0.3 : "W"), 1);
  }
}
if (burst >= 0 && burst < 0.5) { sparkle(9, 46, 3.4); sparkle(59, 46, 3.4); }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return sneeze_face_mono;
},
function(){
const salute_hand_mono = (() => {
  // 敬礼の手　12fps・48コマ
  const N = 48, Z = 2.2;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const COL = [0, 0xff1a1010, 0xfffbffff];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const O = (S - 68 * Z) / 2;
  const main = new Uint8Array(S * S), pool = [];
  let g = main, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  // 画素を置く(端の1列は常に透明に保つ)
  function set(X, Y, c) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    g[Y * S + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  // 濃さ(0=白, 1=黒)を網点に変換
  function ink(X, Y, d) {
    return (BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < d ? 1 : 2;
  }
  function tone(X, Y, u, v, t, add) {
    if (typeof t === "function") t = t(u, v, X, Y);
    if (t === null) return;
    if (t === "K") set(X, Y, 1);
    else if (t === "W") set(X, Y, 2);
    else set(X, Y, ink(X, Y, t + add));
  }
  function scan(x0, y0, x1, y1, fn) {
    const X0 = Math.max(0, Math.floor(x0 * Z + O)), X1 = Math.min(S - 1, Math.ceil(x1 * Z + O));
    const Y0 = Math.max(0, Math.floor(y0 * Z + O)), Y1 = Math.min(S - 1, Math.ceil(y1 * Z + O));
    for (let Y = Y0; Y <= Y1; Y++) {
      const v = (Y + 0.5 - O) / Z;
      for (let X = X0; X <= X1; X++) fn(X, Y, (X + 0.5 - O) / Z, v);
    }
  }
  // 楕円。a を指定すると左上光源の球面陰影
  function ell(cx, cy, rx, ry, t, a = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y, u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return;
      tone(X, Y, u, v, t, a ? (0.55 + 0.45 * nx + 0.55 * ny - 0.7 * Math.sqrt(1 - d)) * a : 0);
    });
  }
  function inside(u, v, p) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, t) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (X, Y, u, v) => {
      if (inside(u, v, p)) tone(X, Y, u, v, t, 0);
    });
  }
  // 太さが変化する丸端の棒。a で円柱状の陰影
  function seg(x0, y0, x1, y1, r0, r1, t, a = 0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    let lx = -dy / len, ly = dx / len;
    if (lx * 0.6 + ly * 0.8 > 0) { lx = -lx; ly = -ly; }
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (X, Y, u, v) => {
      const k = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L));
      const ex = u - x0 - k * dx, ey = v - y0 - k * dy, r = r0 + (r1 - r0) * k;
      if (ex * ex + ey * ey > r * r) return;
      tone(X, Y, u, v, t, a ? (0.25 - (ex * lx + ey * ly) / r) * a : 0);
    });
  }
  function rect(x, y, w, h, t) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      if (u >= x && u < x + w && v >= y && v < y + h) tone(X, Y, u, v, t, 0);
    });
  }
  // 角丸の箱。上辺は明るく、右と下に影の面
  function box(x, y, w, h, t, r = 1, a = 0.4) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const i = u - x, j = v - y;
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const ex = Math.max(0, r - Math.min(i, w - i)), ey = Math.max(0, r - Math.min(j, h - j));
      if (ex * ex + ey * ey > r * r) return;
      let add = 0;
      if (j > h - 1.8 || i > w - 1.8) add = a;
      else if (j < 1.3 || i < 1) add = -a;
      tone(X, Y, u, v, t, add);
    });
  }
  // 縦の円柱
  function cyl(x, y, w, h, t, a = 0.6) {
    scan(x, y, x + w, y + h, (X, Y, u, v) => {
      const s = (u - x) / w;
      if (s < 0 || s >= 1 || v < y || v >= y + h) return;
      tone(X, Y, u, v, t, (Math.abs(s - 0.3) * 1.5 - 0.4) * a);
    });
  }
  // 画素幅指定の線
  function ln(x0, y0, x1, y1, c = "K", w = 2) {
    const ax = x0 * Z + O, ay = y0 * Z + O, ex = (x1 - x0) * Z, ey = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex), Math.abs(ey))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + ex * i / n - w / 2), Y = Math.round(ay + ey * i / n - w / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c === "K" ? 1 : c === "W" ? 2 : ink(X + k, Y + j, c));
    }
  }
  function path(p, c, w) {
    for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 周囲の透明部分に黒の縁を足しながら重ねる
  function stamp(layer, base, x0, y0, x1, y1, o) {
    for (let Y = Math.max(1, y0 - o); Y <= Math.min(S - 2, y1 + o); Y++) {
      for (let X = Math.max(1, x0 - o); X <= Math.min(S - 2, x1 + o); X++) {
        const i = Y * S + X;
        if (layer[i]) { base[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S] ||
          (o > 1 && (layer[i - S - 1] || layer[i - S + 1] || layer[i + S - 1] || layer[i + S + 1] ||
            (X > 1 && layer[i - 2]) || (X < S - 2 && layer[i + 2]) || layer[i - 2 * S] || layer[i + 2 * S]))) base[i] = 1;
      }
    }
  }
  // 独立した主線を持つパーツ
  function part(fn, o = 2) {
    const base = g, a = bx0, b = by0, c = bx1, d = by1;
    const layer = g = pool.pop() || new Uint8Array(S * S);
    bx0 = by0 = S; bx1 = by1 = -1;
    fn();
    if (bx1 >= 0) {
      stamp(layer, base, bx0, by0, bx1, by1, o);
      for (let Y = by0; Y <= by1; Y++) layer.fill(0, Y * S + bx0, Y * S + bx1 + 1);
    }
    pool.push(layer);
    g = base;
    bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d);
  }
  // 黒縁つきの白い十字光
  function sparkle(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * Z + O), Y = Math.round(y * Z + O), n = Math.round(r * Z);
    part(() => {
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const a = Math.abs(i), b = Math.abs(j);
        if (a * b <= n * 0.45 && a + b <= n) set(X + i, Y + j, 2);
      }
    });
  }
  function render(frame) {
    main.fill(0);
    g = main;
    bx0 = by0 = S; bx1 = by1 = -1;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f / N, f * TAU / N);
    px.fill(0);
    const out = new Uint8Array(main);
    stamp(main, out, bx0, by0, bx1, by1, 2);
    for (let i = 0; i < out.length; i++) px[i] = COL[out[i]];
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t, ph) {
let q;
if (f < 8) q = 0;
else if (f < 14) { const w = (f - 8) / 6; q = 1 - (1 - w) * (1 - w); }
else if (f < 38) q = 1;
else q = 1 - (f - 38) / 10;
const dx = (1 - q) * 4, dy = (1 - q) * 18;
// 首と肩
part(() => rect(19, 40, 10, 10, 0.4));
part(() => poly([[6, 60], [8, 51], [17, 46], [24, 52], [31, 46], [41, 51], [43, 60]], (u, v) => u > 30 ? 0.9 : 0.74));
part(() => poly([[17, 46], [24, 54], [31, 46], [28, 45], [24, 49], [20, 45]], 0.04), 1);
ln(8, 52.5, 16, 48.5, "W", 1);
part(() => rect(11, 54.5, 6, 2.6, "W"), 1);
ln(12.5, 55.8, 15.5, 55.8, "K", 1);
ell(24, 56.5, 1.1, 1.1, "W"); ell(24, 60, 1.1, 1.1, "W");
// 顔
part(() => ell(10, 32, 3, 4, 0.2, 0.5));
part(() => ell(23, 31, 13, 14, 0.07, 0.45));
for (const x of [18, 29]) {
  ell(x + 0.5, 31, 1.7, 2.3, "K"); ell(x, 30.1, 0.65, 0.65, "W");
  ln(x - 2.6, 27.4, x + 2.6, 26.4, "K", 3);
}
path([[23.6, 33], [22.8, 35.4], [24, 35.8]], "K", 1);
ln(20.5, 39.4, 26.5, 39.4, "K", 2);
for (const x of [14, 32]) for (let k = -1; k <= 1; k++) ln(x + k * 1.6 - 0.5, 37, x + k * 1.6 + 0.5, 35.2, "K", 1);
// 制帽
part(() => poly([[5, 16], [10, 7], [23, 4], [37, 7], [42, 16], [36, 21], [10, 21]], (u, v) => u > 32 ? 0.94 : 0.76));
path([[8, 14], [12, 9], [22, 6], [30, 7]], "W", 1);
part(() => rect(10, 18, 27, 4, 0.94), 1);
ln(11, 19, 36, 19, "W", 1);
part(() => ell(23, 14, 3.6, 3.6, 0.2, 0.7));
ell(23, 14, 1.2, 1.2, "K");
part(() => poly([[9, 22], [37, 22], [34, 25], [12, 25]], "K"));
ln(14, 23.2, 24, 23.2, "W", 1);
// 腕
const hx = 37 + dx, hy = 22 + dy;
part(() => {
  const ex = 54, ey = 47 + (1 - q) * 2;
  seg(43, 54, ex, ey, 6, 6.5, 0.74, 0.5);
  seg(ex, ey, hx + 14, hy + 10, 6, 4.4, 0.74, 0.5);
});
ln(53, 43 + (1 - q) * 2, hx + 15, hy + 6, "W", 1);
part(() => seg(hx + 14, hy + 9, hx + 15, hy + 12, 4.4, 4.6, 0.28, 0.6));
ln(hx + 11, hy + 12, hx + 18, hy + 9, "K", 1);
// 白手袋
part(() => poly([[hx - 2, hy - 2], [hx + 1, hy - 4], [hx + 10, hy - 1], [hx + 17, hy + 4], [hx + 17, hy + 9], [hx + 12, hy + 12], [hx + 6, hy + 8], [hx - 1, hy + 2]], (u, v) => (v - hy) - (u - hx) * 0.55 > 3 ? 0.22 : 0.02));
ln(hx - 0.6, hy - 0.4, hx + 9.4, hy + 2.8, "K", 1);
ln(hx + 0.6, hy + 2, hx + 8, hy + 5.2, "K", 1);
ln(hx + 7, hy + 8, hx + 12, hy + 11, "K", 1);
path([[hx + 10, hy + 2.6], [hx + 13, hy + 5], [hx + 13.4, hy + 8]], "K", 1);
if (f >= 14 && f < 30) {
  const s = (f - 14) % 8;
  sparkle(47, 13, [3.4, 4.4, 4.4, 3.4, 2.4, 1.4, 2.4, 3.4][s]);
  sparkle(58, 24, [1.4, 1.4, 2.4, 2.4, 3.4, 2.4, 1.4, 1.4][s]);
}
if (f >= 10 && f < 16) { ln(52, 43, 57, 35, "K", 2); ln(58, 41, 61, 36, "K", 2); }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return salute_hand_mono;
}
]);
