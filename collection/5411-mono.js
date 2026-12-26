window.pixelBatch("5411-mono",[
function(){
const rotary_evaporator_mono = (() => {
  // ロータリーエバポレーター　12fps・48コマ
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
// 支柱
part(() => { cyl(33, 20, 4, 40, 0.42, 1); box(24, 58, 22, 4, 0.6, 1); });
ln(34, 29, 34, 56, "W", 1);
// 蒸気の首
part(() => seg(19, 39, 34, 23, 3, 3, 0.45, 0.4));
seg(19, 39, 34, 23, 1.6, 1.6, 0.06);
// 丸底フラスコ
part(() => ell(17, 42, 11, 11, 0.45, 0.5));
ell(17, 42, 9.4, 9.4, 0.04, 0.25);
scan(8, 40, 27, 52, (X, Y, u, v) => {
  const wl = 42 + (u - 17) * 0.1 + Math.sin(ph * 3 + u * 0.5);
  if ((u - 17) * (u - 17) + (v - 42) * (v - 42) <= 88 && v >= wl) tone(X, Y, u, v, v < wl + 1 ? "K" : v > 47 ? 0.72 : 0.45, 0);
});
for (let k = 0; k < 3; k++) {
  const a = ph * 4 + k * TAU / 3, c = Math.cos(a);
  if (Math.sin(a) > 0) ln(17 + c * 8, 44.5, 17 + c * 6, 48, "W", 2);
}
ell(12.6, 37, 1.6, 2.8, "W");
// 湯浴
part(() => box(5, 47, 26, 13, 0.18, 2, 0.45));
rect(6, 48, 23, 3, 0.55);
for (let x = 6; x < 29; x += 1) if ((x + Math.floor(f / 3)) % 6 < 2) rect(x, 48, 1, 0.6, "W");
ln(6, 51.4, 29, 51.4, "K", 1);
rect(8, 54, 10, 3.4, "K"); ln(9.5, 55.7, 13, 55.7, "W", 1);
ell(24, 55.5, 2.4, 2.4, "K"); ell(24, 55.5, 1.4, 1.4, 0.12); ln(24, 55.5, 24.8, 54.4, "K", 1);
// モーター
part(() => box(29, 17, 13, 10, 0.55, 2, 0.4));
rect(31, 20, 4.4, 3.4, "K"); rect(32, 20.8, 2.4, 1.8, "W");
for (let y = 20; y < 26; y += 1.8) ln(37, y, 40.5, y, "K", 1);
// 冷却管
part(() => seg(40, 21, 47, 21, 2.4, 2.4, 0.3, 0.6));
part(() => box(45, 6, 15, 33, 0.07, 4, 0.35));
for (let y = 10; y < 35; y += 0.45) {
  const a = y * 0.9 - ph * 4;
  const x = 52 + Math.sin(a) * 4.5;
  if (Math.cos(a) > 0) ell(x + 0.5, y, 0.9, 0.7, "K");
  else ell(x + 0.5, y, 0.5, 0.45, 0.6);
}
ln(47.4, 9, 47.4, 17, "W", 2); ln(57.6, 9, 57.6, 36, 0.5, 2);
// 受けフラスコ
part(() => { seg(52, 39, 52, 45, 1.8, 1.8, 0.1); ell(52, 52, 9, 9, 0.45, 0.5); });
ell(52, 52, 7.6, 7.6, 0.04, 0.2);
const lv = 56 - Math.sin(ph);
scan(44, lv, 60, 60, (X, Y, u, v) => {
  if (v >= lv && (u - 52) * (u - 52) + (v - 52) * (v - 52) <= 57) tone(X, Y, u, v, v < lv + 0.8 ? "K" : 0.62, 0);
});
ell(48.8, 48.4, 1.4, 2.4, "W");
// 蒸気の泡と雫
for (let k = 0; k < 3; k++) {
  const q = (t * 3 + k / 3) % 1;
  const x = 19 + q * 15, y = 39 - q * 16;
  ell(x + 0.5, y, 1.5, 1.5, "K"); ell(x + 0.5, y, 0.8, 0.8, "W");
}
const d = (f % 16) / 16;
const y = 40 + d * d * 15;
ell(52.5, y, 1.3, 1.6, "K"); ell(52.2, y - 0.4, 0.45, 0.45, "W");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return rotary_evaporator_mono;
},
function(){
const gel_electrophoresis_mono = (() => {
  // 電気泳動のゲル槽　12fps・48コマ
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
// 槽
part(() => {
  poly([[13, 16], [55, 16], [61, 52], [7, 52]], 0.1);
  poly([[7, 52], [61, 52], [59, 60], [9, 60]], (u) => u > 50 ? 0.7 : 0.48);
  poly([[15, 18], [53, 18], [58, 50], [10, 50]], 0.56);
});
ln(14, 19, 53, 19, "K", 2); ln(11, 54.6, 57, 54.6, "W", 1); ln(7.5, 52, 60.5, 52, "K", 2);
// ゲル板
part(() => {
  poly([[18, 22], [50, 22], [54, 47], [14, 47]], 0.07);
  poly([[14, 47], [54, 47], [54, 49], [14, 49]], 0.38);
});
ln(19, 22.6, 49, 22.6, "W", 1);
// 色の帯(列ごとに濃さと形を変える)
for (let k = 0; k < 5; k++) {
  const u = k - 2;
  const xat = (y) => 34 + u * (6 + (y - 22) / 25 * 1.6);
  rect(xat(24) - 2.2, 23.6, 5, 2.2, "K");
  const phase = [0, 0.37, 0.16, 0.55, 0.28][k];
  const shade = [1, 0.62, 0.82, 0.45, 1][k];
  for (let j = 0; j < 3; j++) {
    const q = (t + phase + j / 3) % 1;
    const y = 27.4 + q * 18, x = xat(y) + 0.3;
    if (q > 0.9 || q < 0.05) rect(x - 1.4, y, 3, 1, shade);
    else { rect(x - 2.4, y, 5.2, 2, shade); ln(x - 1.4, y + 0.6, x, y + 0.6, "W", 1); }
  }
}
// 液面の光
for (let k = 0; k < 3; k++) {
  const x = 11 + ((k * 17 + f) % 48);
  if (x < 54) ln(x, 48.6 + (k % 2) * 0.8, x + 2, 48.6 + (k % 2) * 0.8, "W", 2);
}
// 電極(黒端子と赤端子)
part(() => { box(8, 10, 9, 8, 0.9, 2, 0.1); box(51, 10, 9, 8, 0.45, 2, 0.45); });
ln(10, 12, 14, 12, "W", 1); ln(12.5, 14, 12.5, 16.6, "W", 1); ln(11, 15.3, 14, 15.3, "W", 1);
ln(54, 15.3, 57, 15.3, "K", 2); ln(55.5, 13.8, 55.5, 16.8, "K", 2);
part(() => {
  seg(12, 9, 14, 6, 1.2, 1.2, "K"); seg(14, 6, 24, 5, 1.2, 1.2, "K"); seg(24, 5, 28, 10, 1.2, 1.2, "K");
  seg(55, 9, 53, 6, 1.2, 1.2, 0.45); seg(53, 6, 43, 5, 1.2, 1.2, 0.45); seg(43, 5, 39, 10, 1.2, 1.2, 0.45);
});
part(() => { box(25, 8, 7, 6, 0.9, 1, 0.1); box(36, 8, 7, 6, 0.45, 1, 0.4); });
if (f % 12 < 6) part(() => poly([[34.6, 8.4], [32.6, 11.4], [34, 11.4], [33, 14.4], [36, 10.4], [34.4, 10.4], [35.6, 8.4]], "W"), 1);
// 泡
for (let k = 0; k < 4; k++) {
  const q = (t * 2 + k / 4) % 1;
  for (const p of [[9.6 + k % 2 * 2 + k, 46 - q * 18], [58.6 - k % 2 * 2 - k, 46 - q * 14]]) { ell(p[0], p[1], 1.2, 1.2, "K"); ell(p[0], p[1], 0.65, 0.65, "W"); }
}
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return gel_electrophoresis_mono;
},
function(){
const polarizer_rainbow_mono = (() => {
  // 偏光板の虹模様　12fps・48コマ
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
const rot = (x, y, a) => [34 + (x - 34) * Math.cos(a) - (y - 34) * Math.sin(a), 34 + (x - 34) * Math.sin(a) + (y - 34) * Math.cos(a)];
const a = (f / 48) * Math.PI / 2;
const dark = (1 - Math.cos(4 * a)) / 2;
// 下の偏光板
part(() => box(11, 11, 46, 46, 0.3, 4, 0.4));
for (let k = 0; k < 8; k++) ln(14 + k * 6, 13, 13, 14 + k * 6, "K", 1);
// 虹の縞は白・斜線・点・濃網・黒の模様で表す
const band = (X, Y, i) => {
  if (i === 0) return "W";
  if (i === 1) return 0.25;
  if (i === 2) return (X + Y) % 4 < 2 ? "K" : "W";
  if (i === 3) return 0.75;
  if (i === 4) return "K";
  if (i === 5) return 0.5;
  if (i === 6) return (X - Y + 160) % 4 < 1 ? "K" : "W";
  return 0.12;
};
const ruler = [[7, 45], [52, 11], [61, 23], [16, 57]];
part(() => poly(ruler, (u, v, X, Y) => {
  const p = (u - 34) * 0.8 - (v - 34) * 0.6, q = (u - 34) * 0.6 + (v - 34) * 0.8;
  const s = p / 4.2 + Math.sin(q * 0.22) * 1.3 + (q * q) * 0.015 + t * 8;
  return band(X, Y, ((Math.floor(s) % 8) + 8) % 8);
}));
ln(8, 45, 52, 12, "W", 2);
for (let k = 1; k < 16; k++) {
  const x = 16 + k * 2.8, y = 56 - k * 2.12, n = k % 4 === 0 ? 4.6 : 2.6;
  ln(x, y, x - 0.6 * n, y - 0.8 * n, "W", 4); ln(x, y, x - 0.6 * n, y - 0.8 * n, "K", 2);
}
// 上の偏光板(回転すると網が濃くなる)
const p = [[16, 16], [52, 16], [52, 52], [16, 52]].map(c => rot(c[0], c[1], a));
scan(8, 8, 60, 60, (X, Y, u, v) => {
  if (!inside(u, v, p)) return;
  const d = dark > 0.66 ? (X % 4 !== 0 || Y % 4 !== 0) && (X + Y) % 2 === 0 || (X % 2 === 0 && Y % 2 === 0)
    : dark > 0.33 ? (X % 4 === 0 && Y % 2 === 0) || (X % 4 === 2 && Y % 2 === 1)
    : X % 6 === 0 && Y % 6 === 0;
  if (d) set(X, Y, 1);
});
for (let i = 0; i < 4; i++) {
  const c = p[i], e = p[(i + 1) % 4];
  ln(c[0], c[1], e[0], e[1], "W", 4); ln(c[0], c[1], e[0], e[1], "K", 2);
}
const m = rot(34, 17, a), n = rot(34, 21.5, a);
ln(m[0], m[1], n[0], n[1], "K", 5); ln(m[0], m[1], n[0], n[1], "W", 3);
const g1 = rot(19, 26, a), g2 = rot(26, 19, a);
ln(g1[0], g1[1], g2[0], g2[1], "W", 3);
if (f % 24 < 5) sparkle(52, 14, [1.4, 2.4, 3.4, 2.4, 1.4][f % 24]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return polarizer_rainbow_mono;
},
function(){
const spot_the_difference_mono = (() => {
  // 間違い探しの二枚絵　12fps・48コマ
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
const flash = f >= 30 && f < 42 && (f - 30) % 6 < 3;
const card = (top, second) => {
  part(() => box(6, top, 56, 27, flash ? "W" : 0.34, 2, 0.45));
  const y = top + 3;
  rect(8.6, y - 0.4, 50.8, 21.8, "K");
  rect(9, y, 50, 21, (u, v) => v < y + 3 ? 0.14 : "W");
  rect(9, y + 15, 50, 6, (u, v, X, Y) => (X + Y * 3) % 7 === 0 || v > y + 20 ? "K" : 0.18);
  ln(9, y + 15, 59, y + 15, "K", 1);
  // 太陽か雲
  if (!second) {
    for (let k = 0; k < 8; k++) { const q = k * TAU / 8; ln(52 + Math.cos(q) * 4.8, y + 6 + Math.sin(q) * 4.8, 52 + Math.cos(q) * 6, y + 6 + Math.sin(q) * 6, "K", 2); }
    part(() => ell(52, y + 6, 3.6, 3.6, 0.2, 0.5));
  } else {
    part(() => { ell(51, y + 6, 4, 2.6, "W"); ell(54, y + 5, 2.6, 2.6, "W"); ell(48, y + 7, 2.4, 1.8, "W"); }, 1);
  }
  // 家
  part(() => rect(27, y + 2, 3, 7, 0.6), 1);
  part(() => { rect(15, y + 9, 17, 10, 0.05); rect(29, y + 9, 3, 10, 0.4); }, 1);
  part(() => poly([[12, y + 10], [23, y + 1], [35, y + 10]], (u, v, X, Y) => Y % 4 === 0 ? "K" : 0.62), 1);
  ln(14, y + 8.4, 22, y + 2.6, "W", 1);
  rect(18, y + 12, 4, 7, 0.88); ell(20.8, y + 15.5, 0.55, 0.55, "W");
  rect(24.6, y + 11, 5.4, 4.6, "K"); rect(25.4, y + 11.8, 3.8, 3, "W"); ln(27.3, y + 11.8, 27.3, y + 14.6, "K", 1); ln(25.4, y + 13.3, 29, y + 13.3, "K", 1);
  // 木
  part(() => rect(38, y + 12, 3, 7, 0.82), 1);
  part(() => { ell(39, y + 9, 6.5, 6.5, 0.55, 0.85); }, 1);
  for (const d of [[-3, -2], [0, -4], [2, 0], [-1, 1], [-4, 2], [3, 3]]) ln(39 + d[0], y + 9 + d[1], 40 + d[0], y + 8.4 + d[1], "W", 2);
};
card(5, false);
card(35, true);
// 赤い丸が順に描かれる
const circle = (cx, cy, r, q) => {
  const n = Math.round(120 * Math.min(1, Math.max(0, q)));
  if (!n) return;
  part(() => {
    for (let k = 0; k <= n; k++) {
      const ang = -Math.PI / 2 + k * TAU / 120;
      ell(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 1.3, 1.3, "K");
    }
  }, 1);
  for (let k = 0; k <= n; k++) {
    const ang = -Math.PI / 2 + k * TAU / 120;
    ell(cx + Math.cos(ang) * (r + 1.6), cy + Math.sin(ang) * (r + 1.6), 0.5, 0.5, "W");
  }
};
const fade = f >= 45 ? 0 : 1;
circle(52, 14, 6, (f - 4) / 10 * fade);
circle(51, 44, 6, (f - 16) / 10 * fade);
if (f >= 30 && f < 42) {
  const s = [2.4, 3.4, 4.4, 3.4, 2.4, 1.4][(f - 30) % 6];
  sparkle(9, 7, s); sparkle(59, 29, s); sparkle(9, 37, s); sparkle(59, 59, s);
}
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return spot_the_difference_mono;
},
function(){
const bread_eating_race_mono = (() => {
  // パン食い競走　12fps・48コマ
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
let jump = 0;
if (f >= 10 && f < 34) jump = Math.sin((f - 10) / 24 * Math.PI);
const hit = f >= 22 ? f - 22 : f + 26;
const sw = Math.sin(hit * TAU / 24) * 5 * Math.max(0, 1 - hit / 44);
const bounce = Math.sin(hit * TAU / 8) * 2.6 * Math.max(0, 1 - hit / 26);
// 地面
part(() => box(8, 57, 52, 4, 0.45, 1, 0.4));
for (let x = 11; x < 58; x += 5) ln(x, 59.6, x + 1.5, 58.4, "K", 1);
// 柱と紐
part(() => { cyl(8, 7, 4, 51, 0.6, 0.9); cyl(56, 7, 4, 51, 0.6, 0.9); });
ln(9.2, 10, 9.2, 55, "W", 1); ln(57.2, 10, 57.2, 55, "W", 1);
part(() => { ell(10, 6, 2.6, 2.6, 0.65, 0.8); ell(58, 6, 2.6, 2.6, 0.65, 0.8); });
ell(9.2, 5.2, 0.7, 0.7, "W"); ell(57.2, 5.2, 0.7, 0.7, "W");
const ry = (x) => 9 + Math.sin((x - 11) / 46 * Math.PI) * (5 + bounce);
for (let x = 11; x < 56; x += 3) ln(x, ry(x), x + 3, ry(Math.min(56, x + 3)), "K", 3);
// あんパン
const b1x = 35 + sw, b1y = 24 + bounce, b2x = 50 - sw * 0.6, b2y = 25 - bounce * 0.6;
ln(34, ry(34) + 1, b1x, b1y - 6, "K", 2);
ln(50, ry(50) + 1, b2x, b2y - 6, "K", 2);
const bun = (x, y) => {
  part(() => ell(x, y, 7, 6, 0.34, 0.8));
  for (const d of [[-1, -2], [1.4, -3], [1.2, -0.8], [-0.4, -0.6], [2.8, -1.8]]) ell(x + d[0], y + d[1], 0.55, 0.55, "K");
  ln(x - 4, y - 2.4, x - 2, y - 4.2, "W", 3);
  ln(x - 4.5, y + 2.6, x + 4.5, y + 2.6, "K", 1);
};
bun(b2x, b2y);
bun(b1x, b1y);
// 走者
const dy = -jump * 11;
const x = 26, y = 41 + dy;
const air = jump > 0.05;
part(() => {
  if (air) { seg(x - 2, y + 9, x - 8, y + 12, 2.2, 2, 0.14, 0.6); seg(x + 2, y + 9, x + 5, y + 15, 2.2, 2, 0.14, 0.6); }
  else { seg(x - 3, y + 10, x - 4, y + 15, 2.2, 2, 0.14, 0.6); seg(x + 3, y + 10, x + 4, y + 15, 2.2, 2, 0.14, 0.6); }
});
part(() => {
  if (air) { ell(x - 10, y + 13, 3, 2.2, 0.8, 0.6); ell(x + 6, y + 16, 2.4, 3, 0.8, 0.6); }
  else { ell(x - 5, y + 15.5, 3.4, 1.8, 0.8, 0.6); ell(x + 5, y + 15.5, 3.4, 1.8, 0.8, 0.6); }
}, 1);
part(() => seg(x - 4, y + 3, x - 11, y + (air ? -1 : 8), 2, 2, 0.16, 0.5));
part(() => { box(x - 5, y + 1, 11, 9, 0.05, 2, 0.35); });
rect(x - 4.6, y + 8, 10.2, 3, 0.82);
part(() => rect(x - 2, y + 3, 5, 3.6, "W"), 1);
ln(x + 0.6, y + 3.8, x + 0.6, y + 6, "K", 2);
part(() => seg(x + 4, y + 3, x + 10, y + (air ? 4 : 8), 2, 2, 0.16, 0.5));
part(() => ell(x + 1, y - 7, 9, 8.5, 0.09, 0.5));
part(() => poly([[x - 9, y - 6], [x - 8, y - 13], [x, y - 17], [x + 7, y - 15], [x + 10, y - 11], [x + 3, y - 12], [x - 3, y - 10], [x - 5, y - 2]], 0.84), 1);
path([[x - 6, y - 14], [x - 1, y - 15.6], [x + 4, y - 15]], "W", 1);
part(() => ln(x - 7, y - 11, x + 9, y - 11, "W", 3), 1);
rect(x + 2, y - 8, 1.8, 3, "K"); rect(x + 7, y - 8, 1.8, 3, "K");
ell(x + 2.4, y - 7.6, 0.45, 0.45, "W"); ell(x + 7.4, y - 7.6, 0.45, 0.45, "W");
ln(x - 0.5, y - 2.2, x + 0.4, y - 3.6, "K", 1); ln(x + 1.2, y - 2.2, x + 2.1, y - 3.6, "K", 1);
if (air || f >= 34) ell(x + 6, y - 1.8, 2.3, 2.3, "K");
else ln(x + 4, y - 2, x + 7, y - 2, "K", 2);
if (!air && f < 10) { part(() => { ell(x - 14, 54 - (f % 3), 1.2, 1.2, "W"); ell(x - 11.6, 55.4, 0.9, 0.9, "W"); }, 1); }
if (f >= 20 && f < 28) sparkle(b1x - 7, b1y + 5, [2.4, 3.4, 4.4, 3.4, 3.4, 2.4, 1.4, 1.4][f - 20]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return bread_eating_race_mono;
},
function(){
const catan_like_tiles_mono = (() => {
  // 六角タイルの開拓盤　12fps・48コマ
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
const r = 11, qy = 0.84;
const centers = [[25, 14], [43, 14], [16, 30], [34, 30], [52, 30], [25, 46], [43, 46]];
const kinds = [0, 1, 2, 0, 1, 1, 2];
const hex = (cx, cy, rr) => [0, 1, 2, 3, 4, 5].map(k => {
  const a = k * TAU / 6 - Math.PI / 2;
  return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * qy];
});
const order = [3, 0, 4, 5, 1, 6, 2];
const lit = order[Math.floor(f / 48 * 7) % 7];
part(() => { for (const c of centers) poly(hex(c[0], c[1] + 3, r), 0.8); });
centers.forEach((c, i) => {
  const cx = c[0], cy = c[1], on = i === lit && f % 6 < 5;
  const k = kinds[i];
  part(() => {
    poly(hex(cx, cy, r), on ? "W" : 0.28);
    poly(hex(cx, cy, r - 2), k === 0 ? 0.3 : k === 1 ? 0.08 : 0.5);
  }, 1);
  if (k === 0) {
    for (const p of [[-4, -1], [4, -2], [0, 3]]) {
      const x = cx + p[0], y = cy + p[1];
      part(() => rect(x - 0.6, y + 1.5, 1.4, 2.4, 0.9), 1);
      part(() => poly([[x - 4, y + 2], [x, y - 5], [x + 4, y + 2]], 0.82), 1);
      ln(x - 0.6, y - 3, x - 2.4, y + 0.6, "W", 1);
    }
  } else if (k === 1) {
    for (let n = -6; n <= 6; n += 3) {
      ln(cx + n, cy - 4, cx + n, cy + 5, "K", 1);
      for (let m = -4; m <= 3; m += 2.4) { ln(cx + n, cy + m + 1.2, cx + n - 1.2, cy + m, "K", 1); ln(cx + n, cy + m + 1.2, cx + n + 1.2, cy + m, "K", 1); }
    }
  } else {
    part(() => poly([[cx - 8, cy + 5], [cx - 2, cy - 7], [cx + 4, cy + 5]], (u) => u < cx - 2 ? 0.55 : 0.9), 1);
    part(() => poly([[cx - 1, cy + 5], [cx + 4, cy - 3], [cx + 9, cy + 5]], (u) => u < cx + 4 ? 0.45 : 0.82), 1);
    poly([[cx - 4.5, cy - 2], [cx - 2, cy - 7], [cx + 0.5, cy - 2], [cx - 1, cy - 3], [cx - 2.4, cy - 1.6]], "W");
    ln(cx + 2.6, cy - 1, cx + 4, cy - 3, "W", 2);
  }
});
// 光る札の縁
{
  const c = centers[lit], p = hex(c[0], c[1], r + 0.4);
  for (let k = 0; k < 6; k++) {
    const a = p[k], b = p[(k + 1) % 6];
    ln(a[0], a[1], b[0], b[1], "K", 6); ln(a[0], a[1], b[0], b[1], "W", 3);
  }
  if (f % 6 < 3) for (let k = 0; k < 6; k += 2) sparkle(p[k][0], p[k][1], 1.8);
}
// 家の駒
const house = (x, y, t1, t2) => {
  part(() => rect(x - 3, y, 7, 5, t1));
  part(() => poly([[x - 5, y + 1], [x, y - 5], [x + 5, y + 1]], t2), 1);
  rect(x - 0.8, y + 2, 2, 3, "K");
};
house(25, 29, 0.6, 0.94);
house(43, 30, 0.4, 0.7);
house(34, 46, "W", 0.25);
// 賽
const rolling = f < 14;
const dx = rolling ? Math.sin(f / 14 * Math.PI) * -3 : 0;
const dy = rolling ? -Math.abs(Math.sin(f / 14 * Math.PI * 2)) * 5 : 0;
const num = rolling ? (Math.floor(f / 2) % 6) + 1 : 5;
const x = 49 + dx, y = 48 + dy;
part(() => box(x, y, 12, 12, 0.08, 2, 0.45));
const pips = [[], [[5, 5]], [[2, 2], [8, 8]], [[2, 2], [5, 5], [8, 8]], [[2, 2], [8, 2], [2, 8], [8, 8]], [[2, 2], [8, 2], [5, 5], [2, 8], [8, 8]], [[2, 2], [8, 2], [2, 5], [8, 5], [2, 8], [8, 8]]][num];
for (const p of pips) ell(x + p[0] + (p[0] > 5 ? 0.3 : 0.9), y + p[1] + (p[1] > 5 ? 0.3 : 0.9), 1.25, 1.25, "K");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return catan_like_tiles_mono;
},
function(){
const thread_window_game_mono = (() => {
  // ゴム跳び遊び　12fps・48コマ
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
const jump = Math.abs(Math.sin(ph * 2));
const dy = -jump * 9;
const cross = Math.floor(f / 12) % 2;
part(() => box(6, 57, 56, 5, 0.4, 1, 0.4));
for (let x = 10; x < 60; x += 6) ln(x, 60.4, x + 1.6, 58.8, "K", 1);
const kid = (x, y, shirt, pants, hair, face, girl) => {
  part(() => { seg(x - 3, y + 9, x - 3, y + 17, 2, 1.8, 0.14, 0.6); seg(x + 3, y + 9, x + 3, y + 17, 2, 1.8, 0.14, 0.6); });
  part(() => { ell(x - 3.5, y + 18, 3, 1.8, pants); ell(x + 3.5, y + 18, 3, 1.8, pants); }, 1);
  part(() => {
    poly([[x - 4, y], [x + 4, y], [x + 6, y + 12], [x - 6, y + 12]], shirt);
    rect(x - 5, y + 9, 11, 3, pants);
  });
  ln(x - 3, y + 2, x - 4, y + 7, "W", 2);
  part(() => {
    if (girl) { ell(x - 8, y - 6, 3, 4, hair, 0.4); ell(x + 8, y - 6, 3, 4, hair, 0.4); }
    ell(x, y - 7, 8, 7.5, 0.08, 0.45);
  });
  part(() => poly([[x - 8, y - 7], [x - 7, y - 12], [x, y - 15], [x + 7, y - 12], [x + 8, y - 7], [x + 4, y - 11], [x - 2, y - 10], [x - 6, y - 9]], hair), 1);
  ln(x - 4, y - 12.6, x, y - 13.6, "W", 1);
  rect(x - 4 + face, y - 7, 1.8, 2.8, "K"); rect(x + 2.2 + face, y - 7, 1.8, 2.8, "K");
  ell(x - 3.5 + face, y - 6.5, 0.45, 0.45, "W"); ell(x + 2.7 + face, y - 6.5, 0.45, 0.45, "W");
  ln(x - 1 + face, y - 2, x + 1.2 + face, y - 2, "K", 2);
  for (const s of [-1, 1]) ln(x + s * 5.6 + face - 0.7, y - 2.4, x + s * 5.6 + face + 0.7, y - 3.8, "K", 1);
};
const mid = 34, footY = 53 + dy;
// 奥の紐
{
  const pts = [[15, 48], [mid - 8 - cross * 3, footY - 4 - (cross ? 4 : -1)], [mid + 8 + cross * 3, footY - 4 + (cross ? 2 : -2)], [51, 48]];
  part(() => path(pts, "W", 2), 2);
}
kid(15, 37, 0.62, 0.9, 0.84, 1, false);
kid(51, 37, 0.3, 0.72, 0.62, -1, true);
kid(34, 34 + dy, (u, v, X, Y) => (X % 6 < 2 && Y % 6 < 2) ? "W" : 0.55, 0.3, 0.92, 0, true);
// 手前の紐(跳ぶ子の足に絡む)
{
  const k = cross * 4;
  const pts = [[13, 54], [mid - 6 + k, footY + 2 - (cross ? 6 : 0)], [mid + 6 - k, footY + 2], [53, 54]];
  part(() => { for (let i = 0; i < 3; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.1, 1.1, "W"); });
}
if (jump > 0.8) for (const x of [27, 34, 41]) ln(x, footY + 3.6, x, footY + 6.6, "K", 2);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return thread_window_game_mono;
},
function(){
const meat_slicer_mono = (() => {
  // 電動ハムスライサー　12fps・48コマ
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
const u = (f % 24) / 24;
const stroke = (1 - Math.cos(u * TAU)) / 2;
const cx = stroke * 6;
// 本体
part(() => { rect(12, 58, 6, 4, 0.85); rect(45, 58, 6, 4, 0.85); });
part(() => box(9, 47, 45, 12, 0.34, 3, 0.4));
part(() => ell(17, 53, 3, 3, 0.62, 0.8), 1);
ell(16, 52, 0.7, 0.7, "W");
rect(24, 51.6, 16, 2.4, "K"); for (let x = 26; x < 39; x += 3) ln(x, 52.8, x + 1, 52.8, "W", 1);
// 丸刃
part(() => ell(22, 30, 17, 17, 0.42, 0.8));
part(() => ell(22, 30, 13, 13, 0.14, 0.55), 1);
part(() => ell(22, 30, 5, 5, 0.45, 0.8), 1);
ell(22, 30, 1.4, 1.4, "K");
for (let k = 0; k < 3; k++) {
  const a = ph * 6 + k * TAU / 3;
  for (let r = 6.6; r <= 11.4; r += 0.4) ell(22 + Math.cos(a + r * 0.04) * r, 30 + Math.sin(a + r * 0.04) * r, 0.65, 0.65, "W");
}
// 滑り台と肉
part(() => { box(32 + cx, 38, 20, 6, 0.4, 1, 0.4); box(46 + cx, 24, 6, 15, 0.4, 2, 0.4); rect(40, 44, 6, 3, 0.75); });
part(() => box(32 + cx, 23, 15, 15, (x, y, X, Y) => (X % 5 === 0 && Y % 4 === 0) ? "W" : 0.45, 4, 0.4));
rect(34 + cx, 23.4, 11, 2.2, "W");
path([[36 + cx, 27], [39 + cx, 26.4], [43 + cx, 28]], "W", 3);
path([[35 + cx, 31], [38 + cx, 31.6], [40 + cx, 33.4]], "W", 2);
ln(41 + cx, 34.6, 45 + cx, 33, "W", 2);
part(() => box(48 + cx, 18, 8, 7, 0.82, 2, 0.18));
ln(49.5 + cx, 19.6, 54 + cx, 19.6, "W", 1);
// 受け皿と切り落とし
const slice = (x, y, s) => {
  part(() => ell(x, y, 9, 4 * s, 0.34), 1);
  ell(x, y, 7.2, 2.7 * s, 0.14);
  ln(x - 5, y, x - 1, y - 1 * s, "W", 2); ln(x, y + 1 * s, x + 5, y, "W", 2);
};
part(() => ell(44, 56, 17, 5, 0.3, 0.6));
ell(44, 55.6, 14.5, 3.6, 0.55);
slice(45, 56, 1);
slice(43, 53, 1);
const q = Math.min(1, u / 0.75);
if (u < 0.75) {
  const flip = 0.45 + Math.abs(Math.cos(q * Math.PI * 1.5)) * 0.8;
  slice(36 + q * 9 + Math.sin(q * TAU) * 3, 40 + q * q * 10, flip);
} else slice(45, 50, 1);
if (f % 24 >= 8 && f % 24 < 14) sparkle(33, 19, [1.4, 2.4, 3.4, 3.4, 2.4, 1.4][f % 24 - 8]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return meat_slicer_mono;
},
function(){
const companion_robot_home_mono = (() => {
  // 家庭の会話ロボット　12fps・48コマ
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
const tilt = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : 0;
const lean = tilt * 0.22;
const bob = Math.sin(ph * 2);
const R = (x, y) => [34 + (x - 34) * Math.cos(lean) - (y - 40) * Math.sin(lean), 40 + bob + (x - 34) * Math.sin(lean) + (y - 40) * Math.cos(lean)];
const inv = (x, y) => {
  const dx = x - 34, dy = y - 40 - bob;
  return [34 + dx * Math.cos(lean) + dy * Math.sin(lean), 40 - dx * Math.sin(lean) + dy * Math.cos(lean)];
};
// 頭の輪
const glow = 0.5 + 0.5 * Math.sin(ph * 2);
part(() => scan(10, 0, 58, 22, (X, Y, u, v) => {
  const p = inv(u, v), nx = (p[0] - 34) / 15, ny = (p[1] - 10) / 4.6, d = nx * nx + ny * ny;
  if (d <= 1 && d >= 0.42) tone(X, Y, u, v, ny < 0 ? "W" : glow > 0.5 ? 0.18 : 0.55, 0);
}));
if (glow > 0.6) part(() => { for (const p of [[13, 9], [55, 9], [15, 4], [53, 4]]) ell(p[0], p[1], 1.1, 1.1, "W"); }, 1);
// 台座と胴体
part(() => ell(34, 59, 14, 2.4, 0.5, 0.6));
part(() => scan(10, 10, 58, 62, (X, Y, u, v) => {
  const p = inv(u, v), lx = p[0], ly = p[1];
  const ry = ly < 40 ? 25 : 18.6, nx = (lx - 34) / (20 - (ly < 40 ? (40 - ly) * 0.09 : 0)), ny = (ly - 40) / ry, d = nx * nx + ny * ny;
  if (d > 1) return;
  const lum = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
  tone(X, Y, u, v, Math.max(0, Math.min(0.75, (0.6 - lum) * 0.62)), 0);
}));
// 画面
const screen = (rx, ry, c) => scan(10, 14, 58, 54, (X, Y, u, v) => {
  const p = inv(u, v), nx = (p[0] - 34) / rx, ny = (p[1] - 31) / ry;
  if (nx * nx * nx * nx + ny * ny * ny * ny <= 1) tone(X, Y, u, v, c, 0);
});
screen(16.4, 12.4, "K");
screen(15, 11, 0.55);
screen(14, 10, "K");
const blink = (f >= 20 && f < 23) || (f >= 42 && f < 44);
for (const s of [-1, 1]) {
  const e = R(34 + s * 6.5, 30);
  if (blink) { const a = R(34 + s * 6.5 - 3, 30), b = R(34 + s * 6.5 + 3, 30); ln(a[0], a[1], b[0], b[1], "W", 3); }
  else { ell(e[0], e[1], 3, 4.4, "W"); ell(e[0], e[1] + 1.6, 2, 2, 0.3); ell(e[0] - 0.6, e[1] - 1.6, 1, 1.2, "W"); ell(e[0] + 0.6, e[1] + 0.2, 1.1, 1.4, "K"); }
  for (let k = -1; k <= 1; k++) { const c = R(34 + s * 10.6 + k * 1.4, 36.6); ln(c[0] - 0.4, c[1] + 0.6, c[0] + 0.4, c[1] - 0.6, "W", 1); }
}
const m = R(34, 37);
path([[m[0] - 2.2, m[1]], [m[0] - 1, m[1] + 1.2], [m[0] + 1, m[1] + 1.2], [m[0] + 2.2, m[1]]], "W", 2);
const g1 = R(22.5, 25), g2 = R(26.5, 22.4);
ln(g1[0], g1[1], g2[0], g2[1], "W", 1);
const core = R(34, 51);
ell(core[0], core[1], 3.6, 3.6, "K"); ell(core[0], core[1], 2.6, 2.6, glow > 0.5 ? 0.15 : 0.45); ell(core[0] - 0.8, core[1] - 0.8, 0.8, 0.8, "W");
// 丸い手
const wave = tilt * 9;
part(() => ell(12, 46 + bob, 5.6, 5.6, 0.14, 0.75));
part(() => ell(56, 46 + bob - wave, 5.6, 5.6, 0.14, 0.75));
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return companion_robot_home_mono;
},
function(){
const nail_dryer_mono = (() => {
  // ネイル硬化ライト　12fps・48コマ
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
const pulse = 0.5 + 0.5 * Math.sin(ph * 3);
// 本体アーチ
const dome = (rx, ry, cy, t) => scan(34 - rx, cy - ry, 34 + rx, 53, (X, Y, u, v) => {
  const nx = (u - 34) / rx, ny = Math.min(0, v - cy) / ry, d = nx * nx + ny * ny;
  if (d > 1 || v >= 53) return;
  tone(X, Y, u, v, typeof t === "function" ? t(nx, ny, d, X, Y) : t, 0);
});
part(() => box(7, 50, 55, 10, 0.14, 3, 0.4));
part(() => dome(27, 29, 37, (nx, ny, d) => Math.max(0, Math.min(0.7, (0.62 + 0.5 * nx + 0.6 * ny - 0.5 * Math.sqrt(1 - d)) * 0.55))));
part(() => dome(21, 21, 39, "K"), 1);
// 内側の紫の光は同心の網点の濃淡で表す
dome(19, 19, 39, 0.86);
dome(15, 14, 41, pulse > 0.33 ? 0.6 : 0.72);
dome(10, 8, 43, pulse > 0.66 ? 0.14 : 0.36);
// 内側の灯
for (const p of [[21, 29], [27, 23], [34, 21], [41, 23], [47, 29]]) {
  rect(p[0] - 1.2, p[1], 3.4, 2.2, "W");
  if (pulse > 0.4) { ln(p[0] + 0.4, p[1] + 3.4, p[0] + 0.4, p[1] + 4.2, "W", 2); ln(p[0] + 0.4, p[1] + 5.4, p[0] + 0.4, p[1] + 6, "W", 2); }
}
// 台のボタン
ell(11, 55, 2.8, 2.8, "K"); ell(11, 55, 1.8, 1.8, 0.2); ell(10.4, 54.4, 0.6, 0.6, "W");
rect(51.6, 53.6, 7.8, 3.8, "K"); rect(53, 54.8, 1 + Math.floor(t * 5), 1.4, "W");
ln(13, 19, 17, 15, "W", 3);
// 手
const inY = Math.max(0, f < 8 ? 1 - f / 8 : f >= 42 ? (f - 42) / 6 : 0) * 6;
const fingers = [[24, 38, 2.6], [30, 33, 2.8], [37, 32, 2.8], [44, 36, 2.6]];
part(() => { ell(34, 51 + inY * 0.5, 13, 7, 0.08, 0.5); rect(27, 53 + inY, 15, 8 - inY, 0.08); });
for (const p of fingers) {
  part(() => seg(34 + (p[0] - 34) * 0.7, 50 + inY * 0.5, p[0], p[1] + inY, 3.2, p[2], 0.08, 0.5));
  ln(p[0] - 1.6, p[1] + 6 + inY, p[0] + 1.2, p[1] + 6 + inY, "K", 1);
}
part(() => seg(44, 53 + inY * 0.5, 52, 45 + inY, 3.6, 2.8, 0.08, 0.5));
const nails = fingers.concat([[52, 45, 2.6]]);
const hard = f >= 24;
for (const p of nails) {
  ell(p[0], p[1] + inY, 2.2, 3, "K");
  ell(p[0], p[1] + inY, 1.4, 2.2, hard ? 0.84 : 0.48);
  if (hard) ln(p[0] - 0.7, p[1] - 1.4 + inY, p[0] - 0.7, p[1] + inY, "W", 2);
  else ell(p[0] - 0.6, p[1] - 1 + inY, 0.5, 0.5, "W");
}
nails.forEach((p, i) => {
  const s = f - 24 - i * 3;
  if (s >= 0 && s < 6) sparkle(p[0] - 1, p[1] - 1 + inY, [1.4, 2.4, 3.4, 3.4, 2.4, 1.4][s]);
});
part(() => box(22, 58, 25, 4, 0.2, 1, 0.35));
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return nail_dryer_mono;
}
]);
