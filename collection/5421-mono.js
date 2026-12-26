window.pixelBatch("5421-mono",[
function(){
const bath_stool_set_mono = (() => {
  // 銭湯の椅子と桶　12fps・48コマ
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
// 腰掛け
part(() => { box(8, 41, 6, 20, 0.6, 1, 0.3); box(25, 41, 6, 20, 0.6, 1, 0.3); rect(13, 50, 13, 3, 0.68); });
part(() => box(5, 35, 30, 9, (u, v) => Math.sin(v * 2.4 + Math.sin(u * 0.45) * 1.6) > 0.72 ? 0.8 : 0.3, 3, 0.35));
// 手ぬぐい
part(() => poly([[8, 33], [23, 31], [25, 36], [22, 37], [23, 54], [13, 55], [11, 37], [7, 36]], (u, v) => u > 20 && v > 37 ? 0.22 : 0.02));
ln(9, 34.6, 22, 32.8, "K", 1);
ln(13, 48, 22.6, 47, "K", 4); ln(13.3, 51.6, 22.8, 50.6, "K", 2);
ln(14, 38, 15, 46, 0.5, 2); ln(19, 38, 20, 44, 0.5, 2);
// 桶(黄色は薄い網点と木目の箍)
part(() => {
  for (let y = 43; y <= 56; y += 0.5) {
    const hw = 16 - (y - 43) * 0.22;
    cyl(45 - hw, y, hw * 2 + 1, 0.55, 0.24, 0.85);
  }
  ell(45, 56, 13, 5, 0.34, 0.5);
});
for (const b of [50.5, 55.5]) {
  const p = [];
  for (let a = 0.12; a <= 3.03; a += 0.2) { const hw = 16 - (b - 43) * 0.22; p.push([45.5 - Math.cos(a) * hw, b + Math.sin(a) * 4]); }
  path(p, "K", 2);
}
part(() => ell(45, 43, 16, 6.5, 0.14, 0.45), 1);
ell(45, 43, 13.6, 4.9, "K");
ell(45, 43.6, 13, 4.2, 0.48);
ln(36, 44, 42, 46, "W", 2);
ln(31.6, 49, 33.4, 55, "W", 2);
// 波紋
for (let k = 0; k < 2; k++) {
  const q = (t * 4 + k / 2) % 1;
  const rx = 3 + q * 10;
  for (let a = 0; a < TAU; a += 0.05) {
    const x = 47 + Math.cos(a) * rx, y = 44 + Math.sin(a) * rx * 0.28;
    if (((x - 45) / 13) ** 2 + ((y - 44) / 4) ** 2 < 0.94 && (q < 0.5 || Math.floor(a * 6) % 2)) ell(x, y, 0.5, 0.45, "W");
  }
}
// 蛇口と湯
part(() => { rect(53, 7, 3, 5, 0.6); box(50, 6, 9, 3, 0.75, 1, 0.25); });
part(() => { seg(58, 14, 49, 14, 3, 3, 0.3, 0.8); seg(49, 14, 47, 19, 3, 3, 0.3, 0.8); });
ln(50, 12.4, 57, 12.4, "W", 2);
part(() => {
  for (let y = 22; y <= 44; y += 0.5) {
    const w = Math.sin(y * 0.6 - ph * 6) * 0.7;
    rect(45.8 + w, y, 3, 0.55, (u, v) => u > 47.6 + w ? 0.55 : "W");
  }
}, 1);
// 跳ねる雫
const q = (f % 12) / 12;
for (const s of [-1, 1]) {
  const x = 47 + s * (3 + q * 9), y = 42 - Math.sin(q * Math.PI) * 8;
  part(() => ell(x + 0.5, y, 1.1, 1.3, "W"), 1);
}
// 湯気
for (let k = 0; k < 3; k++) {
  const w = (t * 2 + k / 3) % 1;
  const x = [31, 38, 58][k], y = 35 - w * 18;
  part(() => {
    for (let j = 0; j < 7; j += 0.4) {
      if (w > 0.7 && Math.floor(j) % 2) continue;
      ell(x + Math.sin(j * 0.9 + ph * 3 + k * 2) * 1.8 + 0.5, y + j, 0.85, 0.6, "W");
    }
  }, 1);
}
if (f % 24 < 5) sparkle(33, 47, [1.4, 2.4, 3.4, 2.4, 1.4][f % 24]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return bath_stool_set_mono;
},
function(){
const papyrus_reed_pen_mono = (() => {
  // パピルスと葦のペン　12fps・48コマ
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
// 紙(縦横の繊維)
part(() => poly([[10, 13], [52, 11], [55, 52], [12, 55]], (u, v, X, Y) => {
  if (u > 52 || u < 13) return 0.24;
  const h = Math.floor((X + Math.floor(Y / 7) * 9) / 17), k = Math.floor((Y + Math.floor(X / 9) * 7) / 19);
  if (Y % 7 === 0 && (X + h * 5) % 17 < 6) return "K";
  if (X % 9 === 0 && (Y + k * 3) % 19 < 4) return "K";
  return 0.05;
}));
const rod = (y) => {
  part(() => box(8, y - 4.4, 48, 9, (u, v) => { const j = v - y; return j < -2.6 ? 0.3 : j < -0.4 ? 0.04 : j < 2 ? 0.34 : 0.66; }, 1, 0));
  ln(10, y + 0.8, 54, y + 0.8, "K", 1);
  for (const x of [8, 56]) {
    part(() => ell(x, y, 2.8, 4.6, 0.55, 0.7), 1);
    ell(x, y, 1.6, 2.8, "W"); ell(x, y, 0.8, 1.5, "K");
  }
};
rod(11);
rod(55);
// 魚と眼の絵記号
const strokes = [
  [[15, 25], [19, 21], [25, 20], [31, 23], [35, 27]],
  [[15, 25], [19, 29], [25, 30], [31, 27], [35, 23]],
  [[35, 27], [35, 23]],
  [[21, 24], [22, 24]],
  [[27, 22], [29, 25], [27, 28]],
  [[22, 41], [28, 36], [36, 36], [44, 41]],
  [[22, 41], [29, 44], [37, 44], [44, 41]],
  [[32, 39], [34, 40], [32, 42], [31, 40], [32, 39]],
  [[31, 45], [30, 49]],
  [[23, 37], [30, 33], [37, 33], [44, 36]],
  [[36, 45], [40, 49], [45, 46]]
];
const segs = [];
for (const s of strokes) for (let i = 1; i < s.length; i++) segs.push([s[i - 1], s[i]]);
const lens = segs.map(s => Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]));
const total = lens.reduce((a, b) => a + b, 0);
let left = f >= 46 ? 0 : Math.min(1, f / 36) * total;
let tip = [15, 25];
const done = [];
for (let i = 0; i < segs.length && left > 0; i++) {
  const a = segs[i][0], b = segs[i][1], w = Math.min(1, left / lens[i]);
  tip = [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w];
  done.push([a, tip]);
  left -= lens[i];
}
for (const d of done) ln(d[0][0], d[0][1], d[1][0], d[1][1], "W", 7);
for (const d of done) ln(d[0][0], d[0][1], d[1][0], d[1][1], "K", 3);
if (f >= 36) {
  const w = Math.min(1, (f - 36) / 10);
  tip = [tip[0] + (15 - tip[0]) * w, tip[1] + (25 - tip[1]) * w - Math.sin(w * Math.PI) * 5];
}
// 葦のペン
const x = tip[0], y = tip[1];
part(() => poly([[x, y], [x + 2, y - 7], [x + 8, y - 4]], 0.2));
poly([[x, y], [x + 1.5, y - 3], [x + 3.5, y - 2]], "K");
part(() => seg(x + 5, y - 5, x + 14, y - 12, 3, 2.8, 0.5, 0.9));
seg(x + 5.4, y - 6.4, x + 12.4, y - 12, 0.7, 0.7, "W");
ln(x + 8.6, y - 10.4, x + 11.8, y - 6.4, "K", 3);
ln(x + 1, y - 2, x + 5, y - 5, "K", 1);
if (f >= 36 && f < 44) {
  const s = [1.4, 2.4, 3.4, 3.4, 2.4, 2.4, 1.4, 1.4][f - 36];
  sparkle(14, 20, s); sparkle(47, 37, s);
}
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return papyrus_reed_pen_mono;
},
function(){
const finger_moistener_mono = (() => {
  // 指先湿らせ器　12fps・48コマ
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
const flip = f >= 24 && f < 40 ? (f - 24) / 16 : -1;
// 紙の束
part(() => {
  for (let k = 5; k >= 0; k--) {
    const d = k * 2;
    poly([[32, 30 + d], [53, 26 + d], [61, 45 + d], [39, 50 + d]], k % 2 ? 0.5 : 0.08);
  }
  poly([[32, 30], [53, 26], [61, 45], [39, 50]], 0.02);
});
path([[32, 30], [39, 50], [61, 45]], "K", 2);
for (let j = 0; j < 4; j++) ln(37 + j * 1.6, 33 + j * 4, 51 + j * 1.6, 30 + j * 4, "K", 1);
if (flip >= 0) {
  const a = flip * Math.PI, c = Math.cos(a), s = Math.sin(a);
  part(() => poly([[32, 30], [32 + 21 * c, 30 - 4 * c - s * 17], [40 + 21 * c, 49 - 4 * c - s * 17], [39, 50]], c > 0 ? 0.02 : 0.24));
  ln(34 + 8 * c, 36 - s * 8, 34 + 17 * c, 34 - s * 14, "K", 1);
  ln(36 + 8 * c, 42 - s * 8, 36 + 17 * c, 40 - s * 14, "K", 1);
}
// 緑の丸い容器
part(() => { for (let y = 43; y <= 53; y += 0.5) cyl(4, y, 31, 0.55, 0.62, 0.95); ell(19, 53, 15, 6, 0.7, 0.5); });
part(() => ell(19, 43, 15.5, 7, 0.45, 0.8), 1);
ell(19, 43, 12.8, 5.4, "K");
const press = f >= 10 && f < 18 ? 1 : 0;
// 海綿
part(() => ell(19, 43 + press, 11.5, 4.4, 0.14, 0.45), 1);
for (const p of [[12, 42], [16, 45], [22, 41], [26, 44], [20, 44], [14, 44], [24, 42], [18, 42], [28, 42.6], [10.6, 43.6]]) ell(p[0], p[1] + press, 0.8, 0.55, "K");
ln(7, 47.6, 8, 54, "W", 2);
// にじむ水
if (f >= 10 && f < 28) {
  const q = (f - 10) / 18;
  const rx = 3 + q * 9;
  for (let a = 0; a < TAU; a += 0.04) {
    if (q >= 0.5 && Math.floor(a * 5) % 2) continue;
    const x = 19 + Math.cos(a) * rx, y = 43 + Math.sin(a) * rx * 0.4;
    ell(x, y, 0.75, 0.65, "K");
  }
  if (q < 0.5) for (const s of [-1, 1]) {
    const x = 19 + s * (6 + q * 12), y = 39 - Math.sin(q * 2 * Math.PI) * 7;
    part(() => ell(x + 0.5, y, 1.2, 1.5, "W"));
  }
}
// 指
let h;
if (f < 10) h = 1 - f / 10;
else if (f < 18) h = 0;
else if (f < 26) h = (f - 18) / 8;
else h = 1;
const hx = 19 + h * 1.5, hy = 40 - h * 9 + press;
part(() => {
  seg(hx, hy, hx + 7, hy - 14, 3.6, 4.2, 0.12, 0.6);
  seg(hx + 7, hy - 14, hx + 13, hy - 21, 4.2, 6, 0.12, 0.6);
  ell(hx + 14, hy - 19, 6, 5.4, 0.12, 0.6);
});
part(() => ell(hx + 0.6, hy - 2.4, 1.7, 2.4, 0.04), 1);
ln(hx + 6, hy - 12, hx + 9.4, hy - 10, "K", 1); ln(hx + 2.6, hy - 6.4, hx + 6, hy - 4.6, "K", 1);
part(() => ell(hx + 9.4, hy - 14, 3, 3.8, 0.24, 0.7));
if (f >= 10 && f < 16) sparkle(8, 34, [2.4, 3.4, 3.4, 2.4, 2.4, 1.4][f - 10]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return finger_moistener_mono;
},
function(){
const name_badge_clip_mono = (() => {
  // 安全ピン付き名札　12fps・48コマ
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
let a = 0;
if (f >= 16 && f < 24) a = (f - 16) / 8 * Math.PI;
else if (f >= 24 && f < 40) a = Math.PI;
else if (f >= 40) a = Math.PI + (f - 40) / 8 * Math.PI;
const c = Math.cos(a);
const wide = Math.max(0.14, Math.abs(c));
const back = c < 0;
const tmp = new Uint8Array(S * S), keep = g;
g = tmp;
// 花形の台紙
for (let k = 0; k < 8; k++) {
  const q = k * TAU / 8 - Math.PI / 2;
  const x = 34 + Math.cos(q) * 18, y = 34 + Math.sin(q) * 18;
  part(() => ell(x, y, 10, 10, back ? 0.62 : 0.3, 0.6));
  if (!back) ln(34 + Math.cos(q) * 19, 34 + Math.sin(q) * 19, 34 + Math.cos(q) * 25, 34 + Math.sin(q) * 25, "K", 1);
}
part(() => ell(34, 34, 19, 19, back ? 0.5 : 0.22, 0.4));
if (!back) {
  part(() => box(17, 24, 35, 22, 0.14, 3, 0.4));
  rect(19.6, 26.6, 29.8, 16.8, "K");
  rect(20.4, 27.4, 28.2, 15.2, "W");
  rect(20.4, 27.4, 28.2, 4, 0.62);
  ln(24, 35.4, 45, 35.4, "K", 3); ln(27, 39.4, 42, 39.4, "K", 2);
  ln(40, 44.4, 49, 30, "W", 3); ln(43.6, 44.4, 50.4, 34, "W", 2);
  part(() => box(29, 19, 11, 7, 0.34, 2, 0.45));
  rect(31.6, 21.8, 6, 1.6, "K");
} else {
  part(() => {
    seg(22, 34, 45, 28, 1.1, 1.1, "W");
    seg(22, 35, 45, 41, 1.1, 1.1, 0.2);
    ell(22, 34.5, 4, 4, 0.16, 0.6);
  });
  ell(22, 34.5, 1.6, 1.6, "K");
  part(() => box(42, 25, 8, 8, 0.3, 2, 0.45));
  ln(43.6, 29, 48.4, 29, "K", 2); ell(44, 27, 0.6, 0.6, "W");
}
g = keep;
// 横幅を縮めて回転を表す
part(() => {
  for (let X = 1; X < S - 1; X++) {
    const u = (X + 0.5 - O) / Z;
    const from = Math.floor((34 + (u - 34) / wide) * Z + O);
    if (from < 0 || from >= S) continue;
    for (let Y = 1; Y < S - 1; Y++) if (tmp[Y * S + from]) set(X, Y, tmp[Y * S + from]);
  }
});
if (f < 14) {
  const spots = [[34, 8], [53, 19], [55, 47], [14, 47], [14, 20]];
  const i = Math.floor(f / 3) % 5;
  sparkle(spots[i][0], spots[i][1], [2.4, 4.4, 3.4][f % 3]);
}
if (f >= 26 && f < 38) sparkle(47, 30, [1.4, 2.4, 3.4, 4.4, 3.4, 2.4, 1.4, 2.4, 3.4, 2.4, 1.4, 1.4][f - 26]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return name_badge_clip_mono;
},
function(){
const departure_bell_mono = (() => {
  // 駅の発車ベル箱　12fps・48コマ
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
const ringing = f < 36;
const shake = ringing ? [0, 1, 0, -1][f % 4] : 0;
// ホーム柱
part(() => cyl(10, 5, 13, 53, 0.5, 1));
rect(10, 46, 13, 3, (u, v) => ((u + v) % 4 < 2 ? "K" : "W"));
rect(10, 49, 13, 2, "K");
ln(13, 8, 13, 33, "W", 2);
part(() => box(7, 57, 20, 4, 0.55, 1, 0.4));
// 腕金具
part(() => box(20, 15, 17, 5, 0.5, 1, 0.4));
// 操作箱
part(() => box(17, 36, 29, 21, 0.1, 3, 0.42));
part(() => rect(21, 40, 21, 7, "K"), 1);
const lamp = Math.floor(f / 8) % 3;
for (let k = 0; k < 3; k++) {
  const x = 24 + k * 7;
  if (k === lamp) {
    ell(x, 43.5, 2.4, 2.4, "W");
    ln(x, 38.4, x, 39.2, "K", 2); ln(x - 2.6, 38.8, x - 2, 39.4, "K", 2); ln(x + 2.6, 38.8, x + 2, 39.4, "K", 2);
  } else {
    ell(x, 43.5, 2.2, 2.2, "W"); ell(x, 43.5, 1.6, 1.6, 0.8);
  }
}
const down = f % 24 < 6 ? 1 : 0;
part(() => ell(27, 52, 3.4, 3, 0.5, 0.6), 1);
part(() => ell(27, 51 + down, 2.4, 2.2, 0.7, 0.9), 1);
ell(26.2, 50.2 + down, 0.6, 0.6, "W");
ln(33, 50.4, 41, 50.4, "K", 2); ln(33, 53.4, 39, 53.4, "K", 2);
for (const p of [[19.6, 38.6], [43.4, 54.4]]) ell(p[0], p[1], 0.7, 0.7, "K");
// 赤い丸鐘
const cx = 43 + shake, cy = 20;
part(() => ell(cx, cy, 14, 14, 0.62, 0.75));
part(() => ell(cx, cy, 9, 9, 0.56, 0.8), 1);
part(() => ell(cx, cy, 3.6, 3.6, 0.2, 0.75), 1);
ell(cx - 1, cy - 1, 1, 1, "W");
path([[cx - 11, cy - 3], [cx - 9, cy - 7.6], [cx - 5, cy - 10.6]], "W", 3);
ell(cx + 6, cy + 9.6, 0.7, 0.7, "W");
// 打ち棒
const tap = ringing && f % 2 ? 1 : 0;
part(() => { seg(44, 37, 52, 32 - tap, 1, 1, 0.4); ell(53, 32 - tap * 2, 2.6, 2.6, 0.24, 0.8); });
// 音の輪
if (ringing) {
  for (let k = 0; k < 2; k++) {
    const q = (f / 12 + k / 2) % 1;
    const r = 17.6 + q * 3;
    for (const mid of [-1.95, -0.35, 2.85]) {
      part(() => {
        for (let d = -0.3; d <= 0.3; d += 0.03) {
          const x = 43 + Math.cos(mid + d) * r, y = 20 + Math.sin(mid + d) * r;
          if (x >= 2 && x <= 63 && y >= 2.6) ell(x, y, 0.75, 0.75, "W");
        }
      }, q < 0.5 ? 2 : 1);
    }
  }
}
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return departure_bell_mono;
},
function(){
const milestone_stone_mono = (() => {
  // 旅の道しるべ石　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const grain = (lo) => (u, v, s, tt, x, y) => { const h = hash(x, y); return h > 0.93 ? 16 : lo + (h < 0.12 ? 3 : 0); };
    E(34, 56, 26, 6, (u, v, s, tt, x, y) => hash(x, y >> 1) > 0.72 ? 14 : 6);
    P([[42, 17], [49, 13], [49, 52], [42, 57]], (u, v, s, tt, x, y) => (x + y) % 4 < 2 ? 13 : 8);
    P([[20, 17], [42, 17], [42, 57], [20, 57]], grain(1));
    P([[20, 17], [31, 8], [42, 17]], grain(0));
    P([[31, 8], [38, 6], [49, 13], [42, 17]], grain(5));
    L([[22, 19], [40, 19]], 1, 2);
    L([[38, 48], [36, 51], [37, 54], [35, 56]], 2); L([[24, 36], [23, 39], [25, 40]], 2); L([[45, 28], [47, 32], [46, 35]], 2);
    // 苔
    const moss = (u, v, s, tt, x, y) => hash(x >> 1, y >> 1) > 0.5 ? 13 : 7;
    E(23, 19, 5, 3, moss, 1); E(22, 22, 2, 2, moss, 1); E(25, 21, 1.5, 2, moss, 1);
    E(36, 9.5, 4.5, 2.2, moss, 1); E(46, 49, 3, 4, moss, 1); E(22, 54, 5, 3, moss, 1);
    // 指差す手と矢印の彫り
    const step = Math.floor(f / 12) % 4;
    const hand = step === 0 || step === 3, arrow = step === 1 || step === 3;
    const carve = on => on ? (u, v, s, tt, x, y) => (x + y) % 4 === 0 && (x & 1) ? 16 : 0 : 16;
    P([[26, 25], [30, 25], [31, 24], [33, 23], [34, 25], [33, 27], [40, 27], [41, 28], [40, 29.5], [35, 29.5], [36, 31], [35, 32.5], [36, 33], [35, 34.5], [33, 35], [29, 35], [29, 34], [26, 34]], carve(hand), hand ? 2 : 1);
    L([[29, 26], [29, 34]], hand ? 2 : 1); L([[31, 30], [35, 30]], hand ? 2 : 1); L([[31, 32.5], [35, 32.5]], hand ? 2 : 1);
    L([[29, 36.5], [35, 36.5]], 1, 1); L([[35, 31], [39, 31]], 1, 1);
    P([[24, 41.5], [33, 41.5], [33, 38], [40, 43.5], [33, 49], [33, 46], [24, 46]], carve(arrow), arrow ? 2 : 1);
    L([[24, 47.5], [31, 47.5]], 1, 1);
    if (step < 2 && f % 12 > 2 && f % 12 < 9) star(39, step === 0 ? 23 : 39, f % 12 > 4 && f % 12 < 7 ? 3 : 2);
    // 野花
    const flower = (x, y, len, ph, petal) => {
      const sw = 2 * Math.sin(t * 2 + ph);
      L([[x, y], [x, y - len / 2], [x + sw, y - len]], 2, 2);
      P([[x, y - 2], [x - 4, y - 5], [x - 3, y - 2]], 6, 1); P([[x, y - 1], [x + 4, y - 4], [x + 2, y - 1]], 11, 1);
      const hx = x + sw, hy = y - len;
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; E(hx + Math.cos(a) * 2.3, hy + Math.sin(a) * 2.3, 1.7, 1.7, petal, 1); }
      E(hx, hy, 1.4, 1.4, 16, 1); dot(hx - 0.3, hy - 0.3, 1, 1);
    };
    flower(11, 57, 17, 0, 0);
    flower(16, 59, 9, 2, 6);
    flower(55, 57, 14, 1.4, 0);
    flower(50, 60, 6, 3, 6);
    for (const x of [8, 26, 33, 43, 58]) { L([[x, 58], [x - 1.5, 54]], 2); L([[x + 1, 58], [x + 2.5, 55]], 2); }
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return milestone_stone_mono;
},
function(){
const rail_turntable_mono = (() => {
  // 機関車の転車台　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const cx = 34, cy = 33, k = 0.72;
    E(cx, cy + 6, 28, 21, V(9, 15));
    E(cx, cy, 28, 21, D(0, 7));
    for (let i = 0; i < 20; i++) {
      const a = i * TAU / 20 + 0.1;
      L([[cx + Math.cos(a) * 24, cy + Math.sin(a) * 18], [cx + Math.cos(a) * 28, cy + Math.sin(a) * 21]], 2);
    }
    E(cx, cy, 24, 17.5, 16);
    E(cx, cy + 3, 22, 14, (u, v, s, tt, x, y) => hash(x, y) > 0.82 ? 3 : 11, 0);
    const ring = [], ring2 = [];
    for (let i = 0; i <= 64; i++) {
      const a = i * TAU / 64;
      ring.push([cx + Math.cos(a) * 20, cy + 2 + Math.sin(a) * 13]);
      ring2.push([cx + Math.cos(a) * 18, cy + 2 + Math.sin(a) * 11.6]);
    }
    L(ring, 1, 2); L(ring2, 1, 1);
    const a = t + 0.35;
    const Pt = (u, v, h) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + (u * Math.sin(a) + v * Math.cos(a)) * k - (h || 0)];
    const quad = (u0, u1, v0, v1, h) => [Pt(u0, v0, h), Pt(u1, v0, h), Pt(u1, v1, h), Pt(u0, v1, h)];
    const wheels = front => {
      for (const u of [-20, 20]) for (const v of [-6, 6]) {
        const p = Pt(u, v, -1);
        if ((p[1] > cy) === front) { E(p[0], p[1] + 1, 3.2, 3.2, 16, 1, true); E(p[0], p[1] + 1, 1.3, 1.3, 0, 0); }
      }
    };
    wheels(false);
    E(cx, cy + 3, 5, 4, Q(4, 14));
    for (let h = -1; h < 3; h++) P(quad(-24, 24, -7, 7, h), 13, h < 0 ? 2 : 0);
    P(quad(-24, 24, -7, 7, 3), 3, 1);
    for (let u = -22; u <= 22; u += 4) L([Pt(u, -5.5, 3), Pt(u, 5.5, 3)], 2, 2);
    for (const v of [-3, 3]) {
      L([Pt(-23, v, 3.4), Pt(23, v, 3.4)], 2, 2);
      L([Pt(-23, v, 4.4), Pt(23, v, 4.4)], 1, 2);
      L([Pt(-23, v, 5.2), Pt(23, v, 5.2)], 2, 1);
    }
    wheels(true);
    const c = Pt(-18, 8, 3);
    R(c[0] - 4.5, c[1] - 9, 9, 10, H(0, 11));
    R(c[0] - 2.2, c[1] - 7, 4.4, 4, f % 24 < 12 ? 0 : 6, 1);
    L([[c[0], c[1] - 7], [c[0], c[1] - 3]], 2);
    P([[c[0] - 6.5, c[1] - 9], [c[0], c[1] - 14.5], [c[0] + 6.5, c[1] - 9]], D(11, 16));
    L([[c[0] - 5, c[1] - 10], [c[0], c[1] - 14]], 1);
    const m = Pt(22, 0, 4);
    R(m[0] - 1, m[1] - 5, 2, 5, 3, 1);
    E(m[0], m[1] - 6.5, 2.4, 2.4, f % 12 < 6 ? 0 : 12);
    if (f % 12 < 6) { glint(m[0] - 4.5, m[1] - 7, 1); glint(m[0] + 4.5, m[1] - 7, 1); glint(m[0], m[1] - 11, 1); }
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return rail_turntable_mono;
},
function(){
const crossing_flag_stand_mono = (() => {
  // 横断旗の設置箱　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    // 支柱と歩道
    E(34, 58.5, 20, 3.5, (u, v, s, tt, x, y) => (x % 9 < 2 || (y % 6 === 0)) ? 13 : 5);
    R(31, 46, 6, 12, H(2, 13));
    const pull = f < 8 ? 0 : f < 14 ? (f - 7) / 6 : f < 36 ? 1 : f < 44 ? (43 - f) / 8 : 0;
    const wave = f >= 14 && f < 36 ? Math.sin((f - 14) * TAU / 11) : 0;
    const flag = (x, y, ang, ph, flut) => {
      const top0 = rot([[x, y - 23]], x, y, ang)[0];
      C(x, y, top0[0], top0[1], 1, 4, 2);
      const sw = Math.sin(t * 2 + ph) * flut;
      const q = rot([[x, y - 23], [x + 5, y - 22.5 + sw * 0.4], [x + 12, y - 21 + sw], [x + 11.5, y - 13 + sw], [x + 5, y - 12 - sw * 0.3], [x, y - 12.5]], x, y, ang);
      P(q, (u, v, s, tt) => Math.sin(s * 7 - t * 2 + ph) > 0.45 ? 5 : 0);
      E(top0[0], top0[1], 1.6, 1.6, 16, 1, true);
    };
    flag(24, 34, -0.34, 0, 1);
    flag(31, 34, -0.08, 2, 1);
    flag(41, 34, 0.28, 4, 1);
    // 抜き差しする旗
    if (pull > 0) flag(36 - pull * 4, 34 - pull * 8, 0.1 + wave * 0.55 - pull * 0.35, 1, 2.5);
    else flag(36, 34, 0.1, 1, 1);
    // 箱
    E(34, 33, 14, 4, 16);
    P([[20, 33], [24, 36], [34, 37.5], [44, 36], [48, 33], [46, 49], [41, 52], [34, 53], [27, 52], [22, 49]], H(0, 11));
    L([[21, 37], [26, 39.5], [34, 41], [42, 39.5], [47, 37]], 2, 2);
    L([[22, 47], [27, 49], [34, 50], [41, 49], [46, 47]], 2, 2);
    // 絵記号(歩く人)
    R(28, 42, 12, 7.5, 0, 2);
    E(34.5, 43.3, 1.1, 1.1, 16, 0);
    L([[34, 44.5], [33.5, 46.5]], 2, 2); L([[34, 45], [36.5, 46]], 2); L([[34, 45], [31.5, 46.3]], 2);
    L([[33.5, 46.5], [31, 49]], 2, 2); L([[33.5, 46.5], [36, 49]], 2, 2);
    if (f >= 14 && f < 36) {
      const r = (f % 6 < 3) ? 1 : 2;
      glint(52, 8 + wave * 3, r); glint(14, 14 - wave * 3, r);
      L([[50, 14], [54, 17], [55, 21]], 2, 2);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return crossing_flag_stand_mono;
},
function(){
const sarafan_mono = (() => {
  // 刺繍のサラファン衣装　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const sw = Math.sin(t) * 1.2;
    // 白い袖
    for (const s of [-1, 1]) {
      const puff = Math.sin(t * 2 + (s > 0 ? 0.6 : 0)) * 0.8;
      E(34 + s * 17, 26, 8.5 + puff, 8, Q(0, 8));
      E(34 + s * 20, 35, 5 + puff * 0.5, 6, Q(0, 8));
      R(34 + s * 20 - 3, 40, 6, 3, 14);
      for (let i = -2; i <= 2; i += 2) dot(34 + s * 20 + i, 41.5, 1, 2);
      E(34 + s * 20, 45, 2.2, 2.4, 3, 2);
      L([[34 + s * 12, 24], [34 + s * 18, 30]], 2); L([[34 + s * 14, 20], [34 + s * 21, 23]], 2); L([[34 + s * 18, 33], [34 + s * 23, 37]], 2);
    }
    // ブラウス
    P([[25, 18], [43, 18], [45, 29], [23, 29]], H(0, 6));
    // ジャンパースカート
    const skirt = [[25, 28], [43, 28], [46, 34], [56 + sw, 58], [50, 61], [34, 62], [18, 61], [12 + sw, 58], [22, 34]];
    P(skirt, (u, v, s) => { const fold = Math.sin((u - 34) / (v - 10) * 26); return fold > 0.55 ? 8 : fold < -0.6 ? 16 : 13; });
    // 肩紐
    for (const s of [-1, 1]) { P([[34 + s * 5, 18], [34 + s * 9, 18], [34 + s * 9, 29], [34 + s * 4, 29]], 13, 2); L([[34 + s * 7, 19], [34 + s * 7, 28]], 1); }
    R(24, 28, 20, 3, 0);
    for (let x = 26; x < 44; x += 3) dot(x, 29.6, 2, 2);
    // 中央の飾り帯
    P([[32, 31], [36, 31], [38, 62], [30, 62]], 0);
    for (let i = 0; i < 6; i++) { const y = 34 + i * 4.6; E(34, y, 1.6, 1.6, (i + Math.floor(f / 4)) % 3 === 0 ? 16 : 4, 1); }
    // 裾の模様
    for (let i = 0; i < 13; i++) {
      const x = 15 + i * 3.2 + sw * 0.6, y = 54.5 + Math.sin((i / 12) * Math.PI) * 2.6;
      if (i > 4 && i < 8) continue;
      const lit = (i - Math.floor(f / 3) + 48) % 4 === 0;
      P([[x, y - 2.4], [x + 1.6, y], [x, y + 2.4], [x - 1.6, y]], 0, 1);
      dot(x, y, 2, 2);
      if (lit) star(x, y, 2);
    }
    L([[13 + sw, 58.5], [18, 60], [34, 61], [50, 60], [55 + sw, 58.5]], 1, 1);
    // 首元と頭飾り
    E(34, 18, 4, 2.2, 16);
    P([[21, 14], [24, 6], [29, 8], [34, 3], [39, 8], [44, 6], [47, 14], [41, 12], [34, 10], [27, 12]], D(1, 9));
    L([[24, 12], [34, 8.5], [44, 12]], 2, 2);
    for (const [x, y] of [[26, 9.5], [30, 9], [34, 6.5], [38, 9], [42, 9.5]]) E(x, y, 1.2, 1.2, 0, 1);
    for (const s of [-1, 1]) {
      const d = Math.sin(t * 2 + s) * 0.8;
      L([[34 + s * 12, 14], [34 + s * 12.5 + d, 20]], 2);
      for (let i = 0; i < 3; i++) E(34 + s * 12.5 + d * i / 3, 15.5 + i * 2.4, 1, 1, 0, 1);
    }
    if (f % 24 < 10) star(34, 6.5, f % 24 < 5 ? 2 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return sarafan_mono;
},
function(){
const fustanella_mono = (() => {
  // 白ひだスカートの衛兵服　12fps・48コマ
  const S = 156, K = 2.2, O = 3, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffffbff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S); // 0 透明 1 白 2 黒
  const mask = new Int32Array(S * S);
  const list = new Int32Array(S * S);
  let gen = 0, count = 0;
  const top = [];

  const px = u => O + u * K;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 濃さ 0=白 16=黒
  function put(x, y, tone) {
    const i = y * S + x;
    g[i] = BAYER[(y & 3) * 4 + (x & 3)] < tone ? 2 : 1;
    mask[i] = gen; list[count++] = i;
  }
  const clip = v => v < 1 ? 1 : v > S - 2 ? S - 2 : v;
  // o: 輪郭の太さ(px)。wht=true で白い縁
  function edge(o, wht) {
    if (!o) return;
    const col = wht ? 1 : 2;
    for (let k = 0; k < count; k++) {
      const i = list[k], x = i % S, y = (i / S) | 0;
      if (x > 0 && x < S - 1 && y > 0 && y < S - 1 && mask[i - 1] === gen && mask[i + 1] === gen && mask[i - S] === gen && mask[i + S] === gen) continue;
      for (let dy = -o; dy <= o; dy++) {
        for (let dx = -o; dx <= o; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > o) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= S || yy >= S) continue;
          const j = yy * S + xx;
          if (mask[j] !== gen && g[j]) g[j] = col;
        }
      }
    }
  }
  const val = (tone, x, y, s, t) => typeof tone === "function" ? tone((x - O) / K, (y - O) / K, s, t, x, y) : tone;

  // 多角形
  function P(p, tone, o = 2, wht) {
    gen++; count = 0;
    const q = p.map(a => [px(a[0]), px(a[1])]);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const v of q) { a = Math.min(a, v[0]); c = Math.max(c, v[0]); b = Math.min(b, v[1]); d = Math.max(d, v[1]); }
    const xs = [];
    for (let y = clip(Math.floor(b)); y <= clip(Math.ceil(d)); y++) {
      const ty = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const yi = q[i][1], yj = q[j][1];
        if ((yi > ty) !== (yj > ty)) xs.push((q[j][0] - q[i][0]) * (ty - yi) / (yj - yi) + q[i][0]);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = clip(Math.ceil(xs[k])); x <= clip(Math.floor(xs[k + 1])); x++) {
          const v = val(tone, x, y, (x - a) / (c - a || 1), (y - b) / (d - b || 1));
          if (v !== null) put(x, y, v);
        }
      }
    }
    edge(o, wht);
  }
  function R(x, y, w, h, tone, o = 2, wht) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone, o, wht); }
  // 楕円
  function E(cx, cy, rx, ry, tone, o = 2, wht) {
    gen++; count = 0;
    const X = px(cx), Y = px(cy), A = rx * K, B = ry * K;
    for (let y = clip(Math.ceil(Y - B)); y <= clip(Math.floor(Y + B)); y++) {
      const ny = (y - Y) / B, w = A * Math.sqrt(Math.max(0, 1 - ny * ny));
      for (let x = clip(Math.ceil(X - w)); x <= clip(Math.floor(X + w)); x++) {
        const v = val(tone, x, y, ((x - X) / A + 1) / 2, (ny + 1) / 2);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 太い線(丸端)
  function C(x0, y0, x1, y1, r, tone, o = 2, wht) {
    gen++; count = 0;
    const ax = px(x0), ay = px(y0), dx = px(x1) - ax, dy = px(y1) - ay, rr = r * K, L = dx * dx + dy * dy || 1;
    for (let y = clip(Math.floor(Math.min(ay, ay + dy) - rr)); y <= clip(Math.ceil(Math.max(ay, ay + dy) + rr)); y++) {
      for (let x = clip(Math.floor(Math.min(ax, ax + dx) - rr)); x <= clip(Math.ceil(Math.max(ax, ax + dx) + rr)); x++) {
        let h = ((x - ax) * dx + (y - ay) * dy) / L;
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        const ex = x - ax - dx * h, ey = y - ay - dy * h;
        if (ex * ex + ey * ey > rr * rr) continue;
        const v = val(tone, x, y, 0.5 + (ex + ey) / (2.8 * rr || 1), h);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 任意形状 fn(u,v) は濃さか null
  function F(x0, y0, x1, y1, fn, o = 2, wht) {
    gen++; count = 0;
    for (let y = clip(Math.floor(px(y0))); y <= clip(Math.ceil(px(y1))); y++) {
      for (let x = clip(Math.floor(px(x0))); x <= clip(Math.ceil(px(x1))); x++) {
        const v = fn((x - O) / K, (y - O) / K, x, y);
        if (v !== null) put(x, y, v);
      }
    }
    edge(o, wht);
  }
  // 画素単位の細線。col 1=白 2=黒
  function L(p, col, w = 1) {
    const lo = -Math.floor((w - 1) / 2), hi = Math.floor(w / 2);
    for (let k = 1; k < p.length; k++) {
      const ax = px(p[k - 1][0]), ay = px(p[k - 1][1]), bx = px(p[k][0]), by = px(p[k][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
        for (let a = lo; a <= hi; a++) for (let b = lo; b <= hi; b++) {
          if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
        }
      }
    }
  }
  function dot(u, v, col, s = 2) {
    const x = Math.round(px(u) - s / 2), y = Math.round(px(v) - s / 2);
    for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) {
      if (x + a > 0 && y + b > 0 && x + a < S - 1 && y + b < S - 1) g[(y + b) * S + x + a] = col;
    }
  }
  // 最前面の光(黒い縁つきの白)
  function glint(u, v, r = 1) { top.push([Math.round(px(u)), Math.round(px(v)), r, 0]); }
  function star(u, v, r) { top.push([Math.round(px(u)), Math.round(px(v)), Math.round(r * K), 1]); }
  function tset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function drawTop() {
    for (const pass of [2, 1]) {
      const e = pass === 2 ? 1 : 0;
      for (const [x, y, r, kind] of top) {
        if (kind) {
          for (let k = -r; k <= r; k++) {
            for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { tset(x + k + a, y + b, pass); tset(x + a, y + k + b, pass); }
          }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) tset(x + a, y + b, pass);
        } else {
          const R2 = r + e;
          for (let a = -R2; a <= R2; a++) for (let b = -R2; b <= R2; b++) if (a * a + b * b <= R2 * R2 + e) tset(x + a, y + b, pass);
        }
      }
    }
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 陰影: H 円柱 / V 上が明るい / D 左上光 / Q 球
  const H = (a, b) => (u, v, s) => a + (b - a) * Math.min(1, Math.abs(s - 0.32) * 1.6);
  const V = (a, b) => (u, v, s, t) => a + (b - a) * t;
  const D = (a, b) => (u, v, s, t) => a + (b - a) * (s + t) / 2;
  const Q = (a, b) => (u, v, s, t) => {
    const nx = s * 2 - 1, ny = t * 2 - 1;
    const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return b + (a - b) * Math.max(0, Math.min(1, (l + 0.3) / 1.25));
  };

  function render() {
    for (let i = 0; i < g.length; i++) data[i] = g[i] === 2 ? BLACK : g[i] === 1 ? WHITE : 0;
    // 外周の太い主線
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) continue;
        if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] || (x > 1 && g[i - 2]) || (x < S - 2 && g[i + 2]) || (y > 1 && g[i - 2 * S]) || (y < S - 2 && g[i + 2 * S]) || g[i - S - 1] || g[i - S + 1] || g[i + S - 1] || g[i + S + 1]) data[i] = BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, t) {
    const sw = Math.sin(t * 2);
    // 脚
    for (const s of [-1, 1]) {
      R(34 + s * 6 - 3, 40, 6, 16, H(0, 7));
      L([[34 + s * 6 - 3, 47], [34 + s * 6 + 3, 47]], 2, 2);
      E(34 + s * 6, 47.5, 1.6, 1.8, 16, 0);
      // 靴と房
      const bx = 34 + s * 7;
      P([[bx - 4, 54], [bx + 3, 54], [bx + 4 + s * 3, 58], [bx + 3 + s * 3, 60], [bx - 4 + s, 60], [bx - 5, 57]], D(10, 16));
      L([[bx - 3, 55], [bx + 2, 55]], 1);
      const u = (f + (s > 0 ? 12 : 0)) % 24;
      const hop = u < 12 ? Math.sin(u / 12 * Math.PI) * 3 : 0;
      E(bx + s * 4, 55.5 - hop, 3, 3, (x, y, s0, t0, X, Y) => hash(X, Y) > 0.5 ? 15 : 5, 2);
    }
    // 白袖
    for (const s of [-1, 1]) {
      P([[34 + s * 8, 13], [34 + s * 15, 16], [34 + s * 22, 30], [34 + s * 17, 34], [34 + s * 10, 24]], H(0, 8));
      L([[34 + s * 13, 20], [34 + s * 18, 30]], 2); L([[34 + s * 11, 18], [34 + s * 14, 26]], 2);
      E(34 + s * 20, 34.5, 2.2, 2.4, 3);
    }
    // 胴衣
    P([[26, 12], [42, 12], [44, 30], [24, 30]], D(11, 16));
    P([[31, 12], [37, 12], [34, 26]], 0, 1);
    for (const s of [-1, 1]) {
      L([[34 + s * 7, 13], [34 + s * 3, 24], [34 + s * 5, 29]], 1, 2);
      for (let y = 17; y < 28; y += 3) dot(34 + s * 8, y, 1, 2);
    }
    R(24, 28, 20, 4, 5);
    L([[24, 30], [44, 30]], 2);
    // ひだスカート
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n;
      const x0 = 24 + a * 20, x1 = 24 + b * 20;
      const w0 = 12 + a * 44 + sw * Math.sin(i * 0.9 + t) * 0.9, w1 = 12 + b * 44 + sw * Math.sin((i + 1) * 0.9 + t) * 0.9;
      const h = 45 + (i % 2) * 1.5 + Math.sin(t * 2 + i * 0.7) * 0.8;
      P([[x0, 31], [x1, 31], [w1, h], [w0, h - 0.5]], i % 2 ? 6 : 0, 1);
    }
    // 頭と帽子
    E(34, 9, 4.2, 4.2, 3);
    dot(32.5, 9, 2, 2); dot(35.5, 9, 2, 2); L([[32, 11], [36, 11]], 2, 2);
    P([[28.5, 7], [30, 3.5], [38, 3.5], [39.5, 7]], 14);
    L([[30, 6], [38, 6]], 1);
    C(38, 4.5, 43 + sw, 11, 1.2, 16, 1, true);
    if (f % 24 < 8) star(19, 40, f % 24 < 4 ? 2 : 3);
    if ((f + 12) % 24 < 8) star(49, 39, (f + 12) % 24 < 4 ? 2 : 3);
  }

  return function(frame = 0) {
    g.fill(0);
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    drawTop();
    render();
    return canvas;
  };
})();
return fustanella_mono;
}
]);
