window.pixelBatch("5561-hi",[
function(){
const gharial_hi = (() => {
  // 細長い口のインドガビアル　12fps・48コマ
  const N = 48, Z = 2.3;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const hide = ramp("1a2c24 2c4434 476248 6a8660 92a878 bccb96 dce4b4");
  const belly = ramp("7c8c5c a8b480 ccd4a0 e8e2b0 fff8d4");
  const mouth = ramp("5c1430 8c2c44 d8607a ff9aa4");
  const water = ramp("123c6c 1d5c94 2f86c4 58b4e0 a4e2f4 e8faff", 22);
  const bub = ramp("58b4e0 a4e2f4 ecfcff ffffff", 8);
  const W = hex("#ffffff"), K = hex("#251728"), y1 = hex("#e8e2b0"), dk = hex("#2c4434"), vC = hex("#2f86c4");
  // うろこ模様
  function scales(x, y, s) {
    const row = Math.floor(y / s);
    const u = ((x + (row & 1) * s * 0.7) % (s * 1.4) + s * 1.4) % (s * 1.4) / (s * 1.4) - 0.5;
    const v = y / s - row - 0.5;
    const d = u * u + v * v;
    return d > 0.22 ? -0.18 : -u * 0.14 - v * 0.2 + 0.02;
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(1.2 * Math.sin(ph) * 2) / 2;
    const open = f < 12 ? 0 : f < 20 ? (f - 12) / 8 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    grp(() => {
      const tx = 61, ty = 30 + bob + Math.sin(ph * 2) * 2, ex = 61, ey = 22 + bob + Math.sin(ph * 2) * 3;
      seg(52, 37 + bob, tx, ty, 5, 1.8, hide, (x, y) => scales(x, y - bob, 2.4));
      seg(tx, ty, ex, ey, 1.8, 0.8, hide, (x, y) => scales(x, y, 1.6));
      for (let k = 0; k < 3; k++) poly([[59.6 - k * 2.4, 27 + bob + k * 2.6], [60.4 - k * 2.4, 23.6 + bob + k * 2.8], [61.6 - k * 2.4, 28 + bob + k * 2.6]], hide[12]);
      for (let i = 0; i < 4; i++) {
        const x = 34 + i * 6;
        poly([[x, 34.5 + bob], [x + 3.4, 27 + bob + i], [x + 6, 34.5 + bob]], (px, py, X, Y) => pick(hide, px < x + 3.4 ? 0.66 : 0.34, X, Y));
      }
      ell(44, 40 + bob, 16, 9, hide, (x, y) => scales(x, y - bob, 3));
      for (let i = 0; i < 9; i++) {
        const x = 35.6 + (i % 5) * 4.5 + (i > 4 ? 2 : 0), y = (i > 4 ? 39.6 : 35.6) + bob;
        ell(x, y, 1.6, 1.1, hide, () => -0.3);
        seg(x - 1, y - 0.6, x + 0.4, y - 1, 0.3, 0.3, hide[16]);
      }
    });
    const drop = open * 9;
    // 下あご
    grp(() => {
      if (open > 0) {
        poly([[38, 36 + bob], [8, 35 + bob], [8, 36 + bob + drop], [38, 42 + bob]], (x, y, X, Y) => pick(mouth, 0.14 + (x - 8) * -0.004 + (y - 36 - bob) * 0.03, X, Y));
        seg(34, 39 + bob, 17, 37 + bob + drop * 0.6, 1.4, 0.8, mouth, () => 0.14);
      }
      seg(39, 41 + bob, 29, 38 + bob + drop * 0.4, 3.5, 1.2, belly, (x, y) => -0.08 + (((x % 2.4) + 2.4) % 2.4 < 0.5 ? -0.18 : 0));
      seg(29, 38 + bob + drop * 0.4, 8, 37 + bob + drop, 1.05, 0.95, belly, () => -0.06);
      for (let x = 9.5; x < 32; x += 2.4) {
        const y = 36 + bob + drop * (x < 27 ? (27 - x) / 20 * 0.55 + 0.45 : 0.4) - 0.2;
        poly([[x - 0.6, y], [x, y - 1.9], [x + 0.6, y]], W);
      }
    });
    // 頭と細長い上あご
    grp(() => {
      seg(41, 35 + bob, 31, 34 + bob, 7, 1.8, hide, (x, y) => scales(x, y - bob, 2.2) * 0.7 + 0.06);
      seg(31, 33.2 + bob, 8, 33 + bob, 1.55, 1.35, hide, (x, y) => 0.1 + (((x % 3.2) + 3.2) % 3.2 < 0.6 ? -0.3 : 0));
      seg(30, 32.3 + bob, 11, 32.2 + bob, 0.3, 0.3, hide[17]);
      for (let x = 10; x < 34; x += 2.4) {
        const y = 34 + bob + (x > 28 ? (x - 28) * 0.3 + 0.2 : 0);
        poly([[x - 0.55, y], [x, y + 1.8], [x + 0.55, y]], W);
      }
      ell(40, 29 + bob, 4.6, 4, hide, () => 0.08);
    });
    // 吻の先のこぶ
    grp(() => {
      ell(9, 29.2 + bob, 5.1, 4.6, hide, (x, y) => (vn(x * 1.4, y * 1.4 - bob * 1.4) - 0.5) * 0.14);
      seg(6.4, 27 + bob, 8, 26.2 + bob, 0.55, 0.45, y1);
      ell(10.2, 28 + bob, 1.1, 0.9, hide, () => -0.5);
    });
    grp(() => {
      ell(40, 28.5 + bob, 2.7, 2.7, ramp("a86808 e8a010 ffd23a fff6a0"), () => 0.06);
      if (f % 24 === 9 || f % 24 === 10) {
        seg(37.6, 28.6 + bob, 42.4, 28.6 + bob, 0.8, 0.8, hide, () => 0.1);
      } else {
        ell(40.2, 28.5 + bob, 0.6, 2.2, K);
        dot(39, 27.4 + bob, W, 2);
      }
    });
    seg(36.6, 26 + bob, 43, 25.6 + bob, 0.55, 0.55, dk);
    // 水面
    grp(() => {
      shape(3, 43, 64, 60, (x, y, X, Y) => {
        const top = 44 + Math.sin(x * 0.35 + ph * 2);
        const nx = (x - 33.5) / 31, ny = (y - 46) / 14;
        if (y < top || nx * nx + ny * ny > 1) return 0;
        const d = y - top;
        if (d < 0.9) return water[20];
        let v = 0.62 - d * 0.037 - nx * 0.06;
        const s = Math.sin(x * 0.45 - ph * 3 + y * 1.3) + (vn(x * 0.5, y * 0.9) - 0.5) * 0.9;
        if (s > 0.86) v += 0.3;
        else if (s < -0.9) v -= 0.12;
        if (y > 44 && y < 54 && x > 30 && Math.sin(y * 2.4 + ph * 2) > 0.35 && Math.abs(x - 42 - Math.sin(y + ph) * 2) < 13 - (y - 44)) v -= 0.14;
        return pick(water, v, X, Y);
      });
    });
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const x = 9 + Math.sin(p * 9 + k) * 3 + p * 6, y = 22 + bob - p * 17, r = 1.2 + (k % 2) + p;
      puff(x, y, r, bub, vC);
      glint(x - r * 0.4, y - r * 0.4, W, 2);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return gharial_hi;
},
function(){
const tourniquet_band_hi = (() => {
  // 採血の駆血帯　12fps・48コマ
  const N = 48, Z = 2.22;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const skin = ramp("8c4438 a85c48 d8865e f4ac7c ffcc9c ffe4c0 fff0d8", 24);
  const band = ramp("102c68 173e8c 2264cc 3c92ee 8cc8ff d4ecff");
  const shirt = ramp("123c48 1c6c66 2c9c8c 58c8b0 a0ecd4");
  const plast = ramp("3c4060 565a78 9aa0bc e4e8f4 ffffff");
  const tray = ramp("565a78 787e9c 9aa0bc c4c8dc e4e8f4 ffffff");
  const vein = ramp("8c6468 4e7c9c 74a4bc a8ccd4");
  const red = ramp("8c1c2c e8505c ff9a98");
  const W = hex("#ffffff"), Y1 = hex("#ffd83a"), R1 = hex("#e8505c"), e = hex("#ffe4c0");
  const pores = (x, y) => (vn(x * 1.8, y * 1.8) - 0.5) * 0.08 + (h2(x * 3 | 0, y * 3 | 0) > 0.94 ? -0.07 : 0);

  function scene(f) {
    const t = (f + 22) % 48;
    const tight = t < 6 ? 0 : t < 14 ? (t - 6) / 8 : t < 36 ? 1 : 0;
    const swell = t < 12 ? 0 : t < 24 ? (t - 12) / 12 : t < 36 ? 1 : t < 46 ? (46 - t) / 10 : 0;
    const pulse = tight === 1 && f % 8 < 4 ? 0.4 : 0;
    // 腕の下の支え
    const rest = () => still("rest", () => {
      ell(35, 56, 20, 5.5, tray, (x, y) => (vn(x * 0.2, y * 3) - 0.5) * 0.14);
      rect(22, 57.6, 27, 1.2, tray[9]);
    });
    rest();
    // そで
    still("sleeve", () => {
      seg(8, 36, 14, 36, 14, 14, shirt, (x, y, X, Y) => ((X + Y * 2) % 5 < 2 ? 0.04 : -0.04) + Math.sin(y * 0.9 + x * 0.3) * 0.06);
      for (let y = 26; y < 48; y += 0.8) dot(20.4, y, shirt[4], 2);
    });
    // 丸太のような腕
    grp(() => {
      const top = x => 24 + Math.max(0, x - 34) * 0.2 + tight * 3 * Math.max(0, 1 - Math.abs(x - 23) / 6) - swell * Math.max(0, 1 - Math.abs(x - 39) / 8);
      const bot = x => 49 - Math.max(0, x - 30) * 0.2 - tight * 3 * Math.max(0, 1 - Math.abs(x - 23) / 6);
      shape(13, 22, 52, 50, (x, y, X, Y) => {
        const a = top(x), b = bot(x);
        if (y < a || y > b) return 0;
        const s = (y - a) / (b - a) * 2 - 1;
        let v = lum(0, s * 0.95, Math.sqrt(Math.max(0, 1 - s * s * 0.9))) * 0.92 + 0.08;
        if (Math.abs(s + 0.5) < 0.14) v += 0.1;
        if (tight > 0.5 && Math.abs(Math.abs(x - 23) - 5.4) < 0.5) v -= 0.14;
        return pick(skin, v + pores(x, y), X, Y);
      });
    });
    grp(() => {
      ell(55, 37, 8, 8, skin, pores);
    });
    for (let k = 0; k < 4; k++) {
      grp(() => {
        const ex = 62.2 - (k === 3 ? 2 : 0), y = 32.5 + k * 3.6;
        seg(56, y, ex, y + 0.5, 1.75, 1.65, skin, pores);
        seg(ex - 1.4, y - 0.3, ex - 0.2, y - 0.1, 0.55, 0.5, skin[22]);
      });
    }
    grp(() => seg(49, 32, 57, 28, 2.6, 1.8, skin, () => 0.06));
    // 血管
    const w = 0.4 + swell * 0.8 + pulse * 0.5;
    const path = [[27, 40], [32, 36], [38, 35], [43, 38], [49, 37]];
    const branch = [[38, 35], [42, 31], [47, 31]];
    for (const line of [path, branch]) {
      for (let i = 1; i < line.length; i++) {
        const [x0, y0] = line[i - 1], [x1, y1] = line[i];
        if (swell > 0.4) {
          seg(x0, y0 + 0.4, x1, y1 + 0.4, w, w, skin[8]);
          seg(x0, y0, x1, y1, w * 0.9, w * 0.9, vein, () => -0.04);
          seg(x0, y0 - 0.6, x1, y1 - 0.6, 0.3, 0.3, vein[17]);
        } else {
          seg(x0, y0, x1, y1, w * 0.8, w * 0.8, skin[8]);
        }
      }
    }
    const g2 = (1 - tight) * 3;
    const flyoff = t >= 36 && t < 46;
    const lift = t >= 36 ? (t < 40 ? t - 35 : t < 46 ? 4 : 48 - t) : 0;
    // ゴムの帯
    grp(() => {
      const x0 = 19 - g2 * 0.3, y0 = 23 + tight * 3 - g2 - lift * 0.3, h = 28 - tight * 5 + g2 * 2;
      cyl(x0, y0, 9, h, band, (x, y) => (((y + lift * 0.3) % 1.6 + 1.6) % 1.6 < 0.5 ? -0.1 : 0.03) - Math.max(0, y - y0 - h * 0.7) * 0.04);
    });
    const bx = 23, by = 23 + tight * 3 - g2 - lift * 1.5;
    grp(() => {
      const sw = Math.sin(f * Math.PI / 6) * 2;
      seg(bx + 2, by - 1, bx + 9 + sw + lift, by - 9 + lift * 0.4, 2.4, 1.8, band, () => 0.04);
      seg(bx + 2, by - 2, bx + 9 + sw + lift, by - 10 + lift * 0.4, 0.4, 0.4, band[17]);
      seg(bx - 2, by - 1, bx - 7 - sw, by - 8 + lift * 0.6, 2.4, 1.8, band, () => -0.1);
    });
    grp(() => {
      if (flyoff) {
        rect(bx - 7 - lift, by - 3, 6, 6, (x, y, X, Y) => pick(plast, 0.56 - (y - by) * 0.07, X, Y));
        rect(bx + 3 + lift, by - 3, 6, 6, (x, y, X, Y) => pick(plast, 0.78 - (y - by) * 0.07, X, Y));
      } else {
        rect(bx - 5, by - 3, 11, 6, (x, y, X, Y) => pick(plast, (y < by - 1 ? 0.8 : y < by + 1 ? 0.55 : 0.28) - (x - bx) * 0.012, X, Y));
        rect(bx - 1.4, by - 2, 3.8, 3.4, (x, y, X, Y) => pick(red, 0.7 - (y - by + 2) * 0.18, X, Y));
        for (const d of [-3.6, 4]) seg(bx + d, by - 1.6, bx + d, by + 1.4, 0.3, 0.3, plast[5]);
        dot(bx - 4, by - 2.4, W, 2);
      }
    });
    if (t >= 36 && t < 41) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.3, r = 7 + (t - 36) * 1.6;
        sparkle(bx + Math.cos(a) * r * 1.2, by + Math.sin(a) * r * 0.8, 1.4, Y1, W);
      }
    }
    if (swell > 0.8) {
      if (f % 12 < 8) sparkle(40, 16, 2.4, R1, e);
      if (f % 12 > 3) sparkle(50, 21, 1.4, R1, e);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return tourniquet_band_hi;
},
function(){
const branding_iron_hi = (() => {
  // 焼き印の鉄こて　12fps・60コマ
  const N = 60, Z = 2.3;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const wood = ramp("3c2420 6b3a22 9a5c2c c8873c e8b060 f8d490 ffecc0");
  const iron = ramp("1c1c2c 34344c 5c607c 9298b4 cfd4e8 ffffff");
  const char = ramp("120a0c 2a1816 3c2420 6b3a22 9a5c2c");
  const hot = [ramp("8c1808 c42818 ff7018 ffc428 fff2a0"), ramp("2a1014 6c1814 c42818 ff7018 ffc428"), ramp("1c141c 3c2420 8c2418 e05018 ff9020")];
  const flame = ramp("a01808 c42818 ff7018 ffc428 fff2a0 ffffff");
  const smoke = ramp("8c88a0 b4b0c4 dcdae6 ffffff", 10);
  const smokeE = hex("#b4b0c4"), O = hex("#ff7018"), Zc = hex("#fff2a0");
  const grain = (x, y) => Math.sin(y * 2.1 + Math.sin(x * 0.22) * 2.2 + vn(x * 0.14, y * 0.6) * 5) * 0.08 + (vn(x * 0.5, y * 3.4) - 0.5) * 0.14;

  const starPts = (x, y, r, sy) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy]);
    }
    return pts;
  };

  function scene(fr) {
    const t = (fr + 26) % 60;
    const coal = [15, 48], board = [47, 50];
    let hx, hy, heat;
    const ease = u => u * u * (3 - 2 * u);
    if (t < 16) { [hx, hy] = coal; heat = Math.min(1, t / 12); }
    else if (t < 26) {
      const u = ease((t - 16) / 10);
      hx = coal[0] + (board[0] - coal[0]) * u;
      hy = coal[1] + (44 - coal[1]) * u - 14 * Math.sin(u * Math.PI);
      heat = 1;
    } else if (t < 38) { hx = board[0]; hy = t < 28 ? 47 : board[1]; heat = 1 - (t - 26) / 30; }
    else if (t < 46) { hx = board[0]; hy = board[1] - (t - 37) * 2; heat = 0.55; }
    else {
      const u = ease((t - 46) / 14);
      hx = board[0] + (coal[0] - board[0]) * u;
      hy = 34 + (coal[1] - 34) * u - 6 * Math.sin(u * Math.PI);
      heat = 0.5 - 0.5 * u;
    }
    const mark = t >= 29 || t < 14;
    still("board", () => {
      rect(31, 44, 33, 13, (x, y, X, Y) => {
        const knot = Math.hypot((x - 58) * 0.8, (y - 47.5) * 1.6);
        const v = 0.68 + grain(x, y) + (knot < 3.4 ? Math.sin(knot * 3.6) * 0.14 - 0.12 : 0);
        return pick(wood, y < 44.6 ? 0.95 : v, X, Y);
      });
      rect(31, 57, 33, 5, (x, y, X, Y) => pick(wood, (y < 58 ? 0.46 : 0.3) + grain(y * 2, x * 0.3) * 0.6, X, Y));
    });
    if (mark) {
      poly(starPts(47, 51, 8.4, 0.7), (x, y, X, Y) => pick(char, 0.86 + grain(x, y) - Math.max(0, 1 - Math.hypot(x - 47, (y - 51) * 1.4) / 8) * 0.3, X, Y));
      poly(starPts(47, 51, 5.4, 0.7), (x, y, X, Y) => pick(char, 0.38 + (vn(x * 1.8, y * 1.8) - 0.5) * 0.3, X, Y));
    }
    // 炭火の器
    grp(() => {
      still("pot", () => {
        poly([[3, 49], [28, 49], [25, 61], [6, 61]], (x, y, X, Y) => {
          const u = (x - 15.5) / 12.6;
          return pick(iron, lum(cl(u, -0.95, 0.95), 0.05, Math.sqrt(Math.max(0, 1 - u * u * 0.9))) * 0.66 + (vn(x * 1.5, y * 1.5) - 0.5) * 0.14 + (Math.abs(y - 56) < 0.6 ? 0.2 : 0), X, Y);
        });
        ell(15.5, 49, 12.8, 4.2, iron, () => -0.02);
        ell(15.5, 49.2, 11.2, 3.2, iron, () => -0.4);
      }, null);
      for (const [x, y] of [[8, 49], [13, 47], [19, 47], [23, 49], [11, 51], [18, 51]]) {
        const k = (x + Math.floor(fr / 4)) % 3;
        grp(() => {
          ell(x, y, 3.5, 2.7, char, (px, py) => (vn(px * 1.6, py * 1.6) - 0.5) * 0.4 - 0.1);
          ell(x, y - 0.2, 1.7, 1.3, flame, (px, py) => (k - 1) * 0.14 - 0.14 + (vn(px * 2, py * 2 + fr) - 0.5) * 0.3);
        });
      }
    });
    if (t < 16 || t >= 56) {
      for (let k = 0; k < 5; k++) {
        const p = ((fr + k * 6) % 15) / 15;
        const x = 7 + k * 4.5 + Math.sin(p * 5 + k) * 2;
        const y = 46 - p * 7, rx = 2 * (1 - p) + 0.6, ry = 4 * (1 - p) + 0.8;
        grp(() => {
          poly([[x - rx, y], [x - rx * 0.5, y - ry * 0.5], [x + 0.3, y - ry * 1.3], [x + rx * 0.6, y - ry * 0.45], [x + rx, y], [x + rx * 0.5, y + ry * 0.7], [x - rx * 0.5, y + ry * 0.7]],
            (px, py, X, Y) => pick(flame, (p < 0.4 ? 0.66 : 0.44) + (py - y) * 0.06 - Math.abs(px - x) * 0.1, X, Y));
        }, flame[3]);
      }
    }
    // 焼きごて
    const col = heat > 0.75 ? hot[0] : heat > 0.4 ? hot[1] : heat > 0.15 ? hot[2] : iron;
    const ex = hx + 13, ey = hy - 38;
    grp(() => {
      seg(hx, hy - 3, ex - 3, ey + 9, 1.5, 1.5, iron, (x, y) => (vn(x * 2, y * 2) - 0.5) * 0.12);
      seg(hx - 1, hy - 4, ex - 4, ey + 9, 0.3, 0.3, iron[15]);
      if (heat > 0.4) seg(hx, hy - 3, hx + 2.4, hy - 10, 1.5, 1.5, hot[1], () => -0.1);
    });
    grp(() => {
      seg(ex - 3.5, ey + 10, ex, ey + 1, 3.2, 3.2, (x, y, X, Y, u, v) => {
        if (u > 0.9 || u < 0.08) return pick(iron, v, X, Y);
        const g2 = Math.sin((x * 0.93 + y * 0.37) * 3.2 + vn(x, y * 0.3) * 3) * 0.08;
        return pick(wood, v * 0.62 + 0.14 + g2 + (Math.abs(u - 0.82) < 0.025 || Math.abs(u - 0.18) < 0.025 ? -0.24 : 0), X, Y);
      });
      ell(ex - 0.2, ey + 1.6, 1.3, 1.3, iron);
    });
    grp(() => {
      poly(starPts(hx, hy, 9.4, 0.85), (x, y, X, Y) => {
        const d = Math.hypot(x - hx, (y - hy) / 0.85) / 9.4;
        const a = Math.atan2((y - hy) / 0.85, x - hx) + Math.PI / 2;
        const facet = ((a / (Math.PI / 5)) % 2 + 2) % 2 < 1 ? 0.1 : -0.1;
        return pick(col, (col === iron ? 0.6 : 0.96) - d * 0.55 + facet + (vn(x * 1.6, y * 1.6) - 0.5) * 0.12, X, Y);
      });
      seg(hx - 0.6, hy - 6.4, hx - 2, hy - 2.4, 0.3, 0.3, col[18]);
    });
    if (t >= 28 && t < 56) {
      for (let k = 0; k < 8; k++) {
        const p = (t - 28 - k * 2.2) / 15;
        if (p < 0 || p > 1) continue;
        const side = k % 2 ? 1 : -1;
        puff(47 + side * (8 + p * 5) + Math.sin(p * 6 + k) * 2, 50 - p * 30, 1.5 + Math.sin(p * Math.PI) * 3, smoke, smokeE);
      }
    }
    if (t >= 27 && t < 31) {
      for (const d of [-1, 1]) sparkle(47 + d * (11 + t - 27), 53 - (t - 27), 1.5, O, Zc);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return branding_iron_hi;
},
function(){
const lever_balance_hi = (() => {
  // てこのつり合い実験器　12fps・60コマ
  const N = 60, Z = 2.26;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const wood = ramp("3c2012 6a3c22 9a5c2c c8873c e8b060 fbd890 fff0c4");
  const steel = ramp("26263c 3c3c58 686c8c a4aac4 dce0f0 ffffff");
  const brassR = ramp("6a1a24 a02834 e2464c ff8a7a ffd0c0");
  const blueR = ramp("142860 24468c 3c70c8 60a4f0 c0e0ff");
  const gold = ramp("5a3408 8a5412 cf8d1e ffc83a fff09a");
  const green = ramp("0c5c2c 189844 34c85a b0ffb8");
  const red = ramp("7c1420 c42c38 e2464c ff8a7a");
  const G = hex("#34c85a"), H = hex("#b0ffb8");
  const grain = (x, y) => Math.sin(y * 2.4 + vn(x * 0.15, y * 0.8) * 6) * 0.07 + (vn(x * 0.6, y * 3) - 0.5) * 0.14;

  function scene(fr) {
    const t = (fr + 6) % 60;
    const ease = u => u * u * (3 - 2 * u);
    const d = t < 14 ? 12 : t < 30 ? 12 + 12 * ease((t - 14) / 16) : t < 48 ? 24 : 24 - 12 * ease((t - 48) / 12);
    let ang = -(24 - d) / 12 * 0.2;
    if (t >= 30 && t < 40) ang += 0.05 * Math.sin((t - 30) * 1.4) * (40 - t) / 10;
    const level = t >= 36 && t < 48;
    const px = 34, py = 21;
    const at = u => [px + u * Math.cos(ang), py + u * Math.sin(ang)];
    still("stand", () => {
      poly([[29, 56], [33, 24], [36, 24], [40, 56]], (x, y, X, Y) => {
        const u = (x - 34.5) / (1.8 + (y - 24) * 0.12);
        return pick(wood, 0.62 - u * 0.3 + grain(y, x * 1.6), X, Y);
      });
      rect(17, 56, 35, 6, (x, y, X, Y) => pick(wood, (y < 58 ? 0.8 : y < 60 ? 0.56 : 0.36) - (x - 17) * 0.004 + grain(x, y), X, Y));
      rect(17, 57.7, 35, 0.6, wood[5]);
      for (const x of [20, 49]) ell(x, 59.6, 1, 1, steel);
    });
    const weight = (u, count, r) => {
      const [x, y] = at(u);
      const sw = t >= 30 && t < 42 && u > 0 ? Math.sin(t - 30) * 1.2 : 0;
      grp(() => {
        seg(x, y + 2, x + sw, y + 14, 0.35, 0.35, steel, () => 0.2);
      });
      for (let i = 0; i < count; i++) {
        grp(() => {
          const top = y + 13 + i * 8;
          cyl(x - 6 + sw, top + 1, 13, 6.4, r);
          ell(x + sw, top + 7.2, 6.4, 1.3, r, () => -0.2);
          ell(x + sw, top + 1, 6.3, 1.9, r, () => 0.2);
          ell(x + sw, top + 1, 2.2, 0.8, r, () => -0.35);
          seg(x - 5 + sw, top + 5.6, x + 5 + sw, top + 5.6, 0.3, 0.3, r[6]);
        });
      }
      grp(() => {
        ell(x, y + 2.6, 1.5, 1.5, steel);
      });
    };
    weight(-12, 2, blueR);
    weight(d, 1, brassR);
    // 目盛りつきの横棒
    grp(() => {
      const [x0, y0] = at(-29), [x1, y1] = at(29);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      seg(x0, y0, x1, y1, 3, 3, (x, y, X, Y) => {
        const u = (x - px) * ca + (y - py) * sa, v = (y - py) * ca - (x - px) * sa;
        let k = 0.66 - v * 0.13 + grain(u, v);
        if (v < -1.9) k += 0.18;
        const m = ((u + 30) % 3 + 3) % 3;
        if (m < 0.45 && v < -0.2) k -= 0.4;
        return pick(wood, k, X, Y);
      });
      for (let u = -24; u <= 24; u += 6) {
        const [x, y] = at(u);
        ell(x, y + 1.2, 0.85, 0.85, steel, () => -0.2);
      }
      for (const u of [-28.4, 28.4]) {
        const [x, y] = at(u);
        ell(x, y, 1.6, 2.6, gold);
      }
    });
    grp(() => {
      ell(px, py, 4.6, 4.6, steel);
      ell(px, py, 2.8, 2.8, steel, () => -0.22);
      ell(px, py, 1.2, 1.2, gold);
    });
    grp(() => {
      seg(px + Math.sin(ang) * 5, py - Math.cos(ang) * 5, px + Math.sin(ang * 1.8) * 14, py - Math.cos(ang * 1.8) * 14, 1.4, 0.45, level ? green : red, () => 0.08);
    });
    grp(() => {
      poly([[30.6, 2.6], [37.4, 2.6], [34, 6.4]], (x, y, X, Y) => pick(level ? green : gold, 0.82 - (x - 31) * 0.08, X, Y));
    });
    if (level) {
      if (t % 6 < 4) sparkle(22, 9, 2.4, G, H);
      if (t % 6 > 1) sparkle(47, 8, 2.4, G, H);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return lever_balance_hi;
},
function(){
const gakti_coat_hi = (() => {
  // サーミの青い民族衣装　12fps・48コマ
  const N = 48, Z = 2.26;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const blue = ramp("0a1440 12205c 1c3692 2a52c4 4a7ae6 80a8fa b8d0ff", 24);
  const red = ramp("5c0c18 a81c2c e63a3a ff7a68");
  const yel = ramp("9c6408 d89a14 ffd83c fff6a0");
  const grn = ramp("0c4c28 1e8c4c 4cc478");
  const silver = ramp("3c4060 62688a a4a6c6 dfe4f4 ffffff");
  const skin = ramp("c48868 ecb490 ffd9b4 ffecd8", 12);
  const wd = ramp("3c2010 6a3e22 8a5a32 b98248 e0b478");
  const W = hex("#ffffff"), O4 = hex("#dfe4f4"), Yc = hex("#ffd83c");
  // 毛織物の綾目
  const twill = (X, Y) => ((X + Y) % 4 < 2 ? 0.035 : -0.035) + (h2(X, Y) - 0.5) * 0.05;

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const sw = 1.4 * Math.sin(ph * 2);
    still("rack", () => {
      rect(32, 54, 4, 6, (x, y, X, Y) => pick(wd, 0.66 - (x - 32) * 0.12, X, Y));
      rect(22, 60, 24, 3, (x, y, X, Y) => pick(wd, (y < 61 ? 0.72 : 0.36) + (vn(x * 0.3, y * 3) - 0.5) * 0.3, X, Y));
    });
    for (const s of [-1, 1]) {
      grp(() => {
        still("sleeve" + s, () => {
          seg(34 + s * 10, 27, 34 + s * 22, 45, 5.5, 4, (x, y, X, Y, t, v) => pick(blue, v * 0.64 + (s < 0 ? 0.14 : 0.02) + Math.sin(t * 14 + x * 0.3) * 0.04 + twill(X, Y), X, Y));
          seg(34 + s * 19.3, 41.2, 34 + s * 20.4, 43, 4.9, 4.9, red);
          seg(34 + s * 21, 44, 34 + s * 21.5, 45, 4.4, 4.4, yel);
          ell(34 + s * 23.5, 48.5, 2.8, 2.8, skin, () => 0.12);
          seg(34 + s * 11, 24.6, 34 + s * 21, 39, 0.4, 0.4, blue[18]);
        }, null);
      });
    }
    const hem = x => Math.sin(x * 0.4 + ph) * 0.9;
    grp(() => {
      poly([[24, 22], [44, 22], [46, 38], [54, 56], [14, 56], [22, 38]], (x, y, X, Y) => {
        const k = (x - 34) / (12 + Math.max(0, y - 38) * 0.45);
        const fold = y > 40 ? Math.sin(k * 9 + Math.sin(ph) * 0.6) * Math.min(1, (y - 40) / 6) : 0;
        return pick(blue, 0.5 - k * 0.26 + fold * 0.17 + twill(X, Y), X, Y);
      });
      // 裾の帯飾り
      shape(14, 45, 54, 56, (x, y, X, Y) => {
        const k = 12 + Math.max(0, y - 38) * 0.45;
        if (Math.abs(x - 34) > k + 0.5) return 0;
        const v = y - 47 - hem(x);
        const shade = -(x - 34) / k * 0.18;
        if (v >= -0.6 && v < 1.6) return pick(red, 0.64 + shade, X, Y);
        if (v >= 1.6 && v < 3.8) return pick(yel, 0.66 + shade + (Math.abs(v - 2.7) < 0.35 && ((x % 2) + 2) % 2 < 1 ? -0.4 : 0), X, Y);
        if (v >= 4.6 && v < 7.8) {
          const u = ((x % 4) + 4) % 4;
          const dia = Math.abs(u - 2) + Math.abs(v - 6.2);
          return dia < 1 ? pick(yel, 0.8, X, Y) : dia < 1.8 ? O4 : pick(red, 0.4 + shade, X, Y);
        }
        return v >= 7.8 ? pick(yel, 0.54 + shade, X, Y) : 0;
      });
    });
    grp(() => {
      still("belt", () => {
        rect(22, 39, 25, 5, (x, y, X, Y) => {
          if (y < 39.6 || y > 42.6) return pick(yel, 0.66 - (x - 34) * 0.012, X, Y);
          const u = ((x % 5) + 5) % 5, z = Math.abs(u - 2.5) + Math.abs(y - 41.1);
          return z < 1.1 ? pick(yel, 0.85, X, Y) : z < 2.3 ? pick(red, 0.62, X, Y) : pick(grn, 0.6, X, Y);
        });
      }, null);
    });
    grp(() => {
      still("collar", () => {
        poly([[26, 21], [34, 34], [42, 21], [39, 20], [34, 27], [29, 20]], (x, y, X, Y) => pick(red, 0.68 - (x - 34) * 0.025 + twill(X, Y), X, Y));
        poly([[29, 21], [34, 28], [39, 21]], (x, y, X, Y) => pick(yel, 0.72 - (x - 34) * 0.03, X, Y));
        poly([[31, 21], [34, 25], [37, 21]], skin[8]);
        seg(34, 34, 34, 38.4, 0.55, 0.55, red);
        for (let k = 0; k < 6; k++) {
          dot(27.4 + k * 1.1, 22.6 + k * 1.8, O4, 2);
          dot(40.6 - k * 1.1, 22.6 + k * 1.8, O4, 2);
        }
      }, null);
    });
    grp(() => cyl(31, 17, 7, 5, wd, () => 0.14));
    // 銀の丸飾り
    const lit = Math.floor(f / 6) % 8;
    const discs = [[24, 27, 0], [28, 33, 1], [34, 36, 2], [40, 33, 3], [44, 27, 4]];
    discs.forEach(([x, y, i]) => {
      const s = i % 2 ? sw : -sw;
      grp(() => {
        const bright = lit === i ? 0.3 : 0;
        ell(x, y, 2.3, 2.3, silver, () => bright);
        ell(x, y, 1.3, 1.3, silver, () => bright - 0.3);
        dot(x, y, W, 2);
        seg(x, y + 2, x + s * 0.7, y + 3, 0.3, 0.3, silver[9]);
        ell(x + s, y + 3.9, 1.1, 1.4, silver, () => bright + 0.08);
      });
      if (lit === i) sparkle(x - 1, y - 1, 3, O4, W);
    });
    // 四つ角の帽子と房
    grp(() => {
      const felt = (x, y, X, Y) => pick(blue, 0.54 - (x - 34) * 0.022 + twill(X, Y), X, Y);
      poly([[26, 13], [28, 8], [40, 8], [42, 13]], felt);
      for (const s of [-1, 1]) {
        poly([[34 + s * 6, 9], [34 + s * 14, 4 + sw * s], [34 + s * 10, 11]], (x, y, X, Y) => pick(blue, (s < 0 ? 0.6 : 0.34) - (y - 7) * 0.04, X, Y));
        ell(34 + s * 14, 4.5 + sw * s, 2.1, 2.1, red, (x, y) => (vn(x * 3, y * 3) - 0.5) * 0.4);
      }
      poly([[30, 8], [34, 4], [38, 8]], felt);
      rect(25, 13, 19, 5, (x, y, X, Y) => {
        const shade = -(x - 34) * 0.02;
        if (y < 13.6 || (y > 15.5 && y < 16.6)) return pick(yel, 0.7 + shade, X, Y);
        return pick(red, (y < 16 ? 0.62 : 0.3) + shade + (y > 14 && y < 15 && ((x % 2) + 2) % 2 < 0.8 ? 0.35 : 0), X, Y);
      });
    });
    grp(() => {
      ell(34, 4.5, 2.6, 2.3, red, (x, y) => (vn(x * 3, y * 3) - 0.5) * 0.4 + 0.1);
      for (let k = -1; k <= 1; k++) seg(43 + k * 0.8, 15, 46 + k * 2 + sw, 23 - Math.abs(k) * 0.6, 0.65, 0.55, k ? red : yel, () => 0.1);
      ell(43, 15, 1.8, 1.8, yel);
    });
    if (lit > 4) sparkle(lit === 5 ? 12 : lit === 6 ? 56 : 52, lit === 5 ? 20 : lit === 6 ? 16 : 61, 2, Yc, W);
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return gakti_coat_hi;
},
function(){
const taste_buds_hi = (() => {
  // 舌の味蕾　12fps・48コマ
  const N = 48, Z = 2.3;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const tongue = ramp("641838 8c2450 c23e68 ea6488 ff8ea6 ffb8c4 ffe0e2", 24);
  const inset = ramp("e8a8b4 ffc8cc ffe0e2 fff4f4");
  const cellL = ramp("3c1c58 6c3a8c 9c62b8 c894dc");
  const cellM = ramp("54287a 9c62b8 c894dc f0c8f4");
  const cellH = ramp("9c62b8 f0c8f4 fff0ff");
  const hair = ramp("c25c78 ffb8c4 ffe0e2 ffffff");
  const goldR = ramp("b06c08 d89a14 ffd830 fff6a0 ffffff");
  const sourR = ramp("2c6c18 4a9c2c 92d838 dcfc8c f8ffd8");
  const W = hex("#ffffff");
  const G = hex("#92d838"), H = hex("#dcfc8c"), y1 = hex("#d89a14"), Z1 = hex("#fff6a0"), Y1 = hex("#ffd830");

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const u = (f % 24) / 24;
    const sour = f >= 24;
    const touch = u >= 0.5 && u < 0.85;
    still("tongue", () => {
      shape(3, 30, 65, 63, (x, y, X, Y) => {
        const top = 40 + 3 * Math.abs(Math.sin((x - 3) * 0.22)) - 2;
        const nx = (x - 34) / 31, ny = (y - 40) / 23;
        if (y < top || Math.pow(Math.abs(nx), 3) + Math.pow(Math.abs(ny), 3) > 1) return 0;
        const d = y - 40 + Math.abs(x - 34) * 0.2;
        let v = 0.74 - Math.max(0, d) * 0.022 - nx * 0.08;
        if (y < top + 1.6) v += 0.18;
        // 乳頭の粒立ち
        const row = Math.floor(y / 3.2);
        const cu = ((x + (row & 1) * 1.8) % 3.6 + 3.6) % 3.6 - 1.8, cv = y - row * 3.2 - 1.6;
        const r2 = cu * cu + cv * cv * 1.2;
        if (r2 < 1.9) v += -cu * 0.05 - cv * 0.09 + 0.03;
        else v -= 0.07;
        if (Math.abs(x - 34) < 0.7 && y > 56) v -= 0.14;
        return pick(tongue, v + (vn(x * 2, y * 2) - 0.5) * 0.08, X, Y);
      });
      for (const x of [9, 59]) ell(x, 40, 5, 5, tongue, (px, py) => (vn(px * 1.6, py * 1.6) - 0.5) * 0.2 + 0.1);
    });
    still("lens", () => {
      grp(() => ell(34, 43, 17, 15, inset));
      grp(() => {
        ell(34, 43, 15, 13, tongue, (x, y) => -0.26 + (vn(x * 1.2, y * 1.2) - 0.5) * 0.14);
        poly([[30, 29], [38, 29], [45, 34], [23, 34]], (x, y, X, Y) => pick(tongue, 0.5 - (x - 34) * 0.008 + (Math.sin(x * 2.2) > 0.7 ? 0.1 : 0), X, Y));
      });
    });
    const cells = [[-10, 7, 0], [-6, 10, 1], [-2, 12, 2], [2, 12, 1], [6, 10, 2], [10, 7, 0]];
    cells.forEach(([dx, w, c], i) => {
      grp(() => {
        const hot = touch && (i + Math.floor(f / 2)) % 2 === 0;
        const col = hot ? cellH : c === 0 ? cellL : c === 1 ? cellM : cellL;
        const boost = c === 2 && !hot ? 0.3 : 0.08;
        seg(34 + dx * 0.25, 32, 34 + dx, 43, 0.8, 2.2, col, () => boost);
        seg(34 + dx, 43, 34 + dx * 0.35, 54, 2.2, 0.8, col, () => boost - 0.08);
        ell(34 + dx * 0.9, 45, 1.3, 2.2, cellL, () => -0.14);
        dot(34 + dx * 0.9 - 0.3, 44, cellM[13], 2);
      });
    });
    for (let i = 0; i < 5; i++) {
      const x = 28 + i * 3;
      const s = Math.sin(ph * (touch ? 8 : 2) + i * 1.3) * (touch ? 2.4 : 1.3);
      const tx = x + (i - 2) * 0.7 + s, ty = 23 - (i === 2 ? 2 : i % 2);
      grp(() => {
        seg(x, 31, (x + tx) / 2 - s * 0.2, (31 + ty) / 2, 0.95, 0.75, touch ? goldR : hair, () => 0.04);
        seg((x + tx) / 2 - s * 0.2, (31 + ty) / 2, tx, ty, 0.75, 0.55, touch ? goldR : hair, () => 0.1);
        ell(tx, ty - 0.4, 0.9, 0.9, touch ? goldR : hair, () => 0.3);
      });
    }
    const k = Math.min(1, u / 0.5);
    if (u < 0.82) {
      const shrink = u < 0.5 ? 1 : 1 - (u - 0.5) * 1.6;
      if (!sour) {
        const x = 10 + 18 * k, y = 9 + 9 * k - 4 * Math.sin(k * Math.PI);
        const rot = k * 1.2 - 1.2;
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5 + rot, r = (i % 2 ? 4 : 8.5) * shrink;
          pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
        }
        grp(() => {
          poly(pts, (px, py, X, Y) => {
            const a = Math.atan2(py - y, px - x) + Math.PI / 2 - rot;
            const facet = ((a / (Math.PI / 5)) % 2 + 2) % 2 < 1 ? 0.12 : -0.08;
            return pick(goldR, 0.7 - (px - x + py - y) * 0.022 + facet, X, Y);
          });
          ell(x - 1, y - 1, 2.5 * shrink, 2.5 * shrink, goldR, () => 0.3);
          dot(x - 2, y - 2, W, 2);
        });
      } else {
        const x = 58 - 18 * k, y = 10 + 9 * k - 4 * Math.sin(k * Math.PI);
        grp(() => {
          poly([[x, y - 9 * shrink], [x + 2 * shrink, y - 5 * shrink], [x + 5.5 * shrink, y], [x - 5.5 * shrink, y], [x - 2 * shrink, y - 5 * shrink]],
            (px, py, X, Y) => pick(sourR, 0.64 - (px - x) * 0.05, X, Y));
          ell(x, y + 1, 5.6 * shrink, 5.6 * shrink, sourR, () => 0.04);
          ell(x - 2 * shrink, y - shrink, 1.3 * shrink, 1.8 * shrink, W);
        });
      }
    }
    if (!sour) sparkle(56, 13 + Math.sin(ph * 4), 3, G, H);
    else sparkle(12, 13 + Math.sin(ph * 4), 3, y1, Z1);
    if (touch) {
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + i * Math.PI / 6, r = 11 + (u - 0.5) * 22;
        sparkle(34 + Math.cos(a) * r * 1.3, 25 + Math.sin(a) * r, 1.4, sour ? G : Y1, W);
      }
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return taste_buds_hi;
},
function(){
const ur_game_hi = (() => {
  // 古代ウルの盤上遊戯　12fps・48コマ
  const N = 48, Z = 2.3;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const wood = ramp("2c1408 4a2418 7c3e24 a85e30 cc8844 ecb870 ffdca0");
  const shell = ramp("a89070 d8c8a8 f4e8cc fffaec ffffff");
  const lapis = ramp("081448 122a7c 2050bc 4c86e8 9cc4ff");
  const car = ramp("5c1414 c03430 ff7a60");
  const stoneD = ramp("141020 2e2a44 57527a 8c88b0 c0bcd8");
  const stoneL = ramp("9c886c d8c8a8 f4e8cc ffffff");
  const W = hex("#ffffff"), Yc = hex("#ffd03a"), m = hex("#2e2a44");
  const cells = [];
  for (let c = 0; c < 8; c++) {
    for (let r = 0; r < 3; r++) {
      if (r !== 1 && (c === 4 || c === 5)) continue;
      cells.push([c, r]);
    }
  }
  const cx = c => 6 + c * 7, cy = r => 11 + r * 8;
  const pearl = (x, y) => Math.sin((x + y) * 0.9 + vn(x * 0.7, y * 0.7) * 5) * 0.08;
  const fleck = (x, y) => (vn(x * 1.6, y * 1.6) - 0.5) * 0.24 + (h2(x * 3 | 0, y * 3 | 0) > 0.95 ? 0.3 : 0);

  function board() {
    grp(() => {
      for (const [c, r] of cells) {
        rect(cx(c) - 1, cy(r) - 1, 9, 10, (x, y, X, Y) => pick(wood, 0.66 + (vn(x * 0.2, y * 1.6) - 0.5) * 0.3, X, Y));
        rect(cx(c) - 1, cy(r) + 9, 9, 4, (x, y, X, Y) => {
          const u = ((x % 3.5) + 3.5) % 3.5;
          return pick(wood, (y < cy(r) + 11.6 ? 0.42 : 0.2) + (u < 0.6 ? -0.14 : 0) + (vn(x * 0.3, y * 2) - 0.5) * 0.2, X, Y);
        });
      }
    });
    for (const [c, r] of cells) {
      const x = cx(c), y = cy(r);
      const rose = (r !== 1 && (c === 0 || c === 6)) || (r === 1 && c === 3);
      rect(x - 0.1, y - 0.1, 7.2, 8.2, (px, py, X, Y) => {
        const bevel = px - x < 0.3 || py - y < 0.3 ? 0.2 : px - x > 5.9 || py - y > 6.8 ? -0.26 : 0;
        return rose ? pick(lapis, 0.56 + fleck(px, py) + bevel, X, Y) : pick(shell, 0.62 + pearl(px, py) + bevel, X, Y);
      });
      const mx = x + 3, my = y + 3.4;
      if (rose) {
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4;
          ell(mx + Math.cos(a) * 2.2, my + Math.sin(a) * 2.5, 0.95, 1.05, k % 2 ? lapis : shell, () => k % 2 ? 0.36 : 0.06);
        }
        ell(mx, my, 1.1, 1.2, car);
      } else if ((c + r) % 2) {
        for (const i of [-1, 1]) for (const j of [-1, 1]) {
          ell(mx + i * 1.7, my + j * 1.9, 1.5, 1.6, lapis, (px, py) => fleck(px, py) * 0.6);
        }
        ell(mx, my, 0.8, 0.9, car);
      } else {
        ell(mx, my, 2.7, 2.9, lapis);
        ell(mx, my, 1.7, 1.9, shell, () => 0.1);
        ell(mx, my, 0.8, 0.9, car);
      }
    }
  }

  function scene(f) {
    still("board", board);
    const t = f % 48;
    const step = Math.min(4, Math.floor(t / 9));
    const u = step < 4 ? Math.min(1, (t % 9) / 6) : 0;
    const e = u * u * (3 - 2 * u);
    const col = Math.min(7, 1 + step + e);
    const piece = (x, y, r, pip) => {
      grp(() => {
        ell(x, y + 1.5, 3.9, 3, r, () => -0.3);
        ell(x, y, 3.9, 3, r);
        ell(x, y, 2.4, 1.8, r, (px, py) => (y - py) * -0.1 - 0.06);
        for (const [i, j] of [[0, 0], [-1.3, 0], [1.3, 0], [0, -0.9], [0, 0.9]]) dot(x + i, y + j, pip, 2);
      });
    };
    piece(cx(1) + 3, cy(0) + 3, stoneD, W);
    piece(cx(6) + 3, cy(1) + 3, stoneL, m);
    const back = t >= 42 ? (t - 42) / 6 : 0;
    const px = back ? cx(5) + 3 + (cx(1) - cx(5)) * back : cx(0) + 3 + col * 7;
    piece(px, cy(back ? 2 : 1) + 3 - Math.sin(u * Math.PI) * 3 - (back ? Math.sin(back * Math.PI) * 5 + (1 - back) * 8 : 0), stoneD, W);
    for (let i = 0; i < 3; i++) {
      const roll = f % 24 < 14;
      const k = (f + i * 5) % 24;
      const x = 14 + i * 19 + (roll ? Math.sin((f % 24) / 14 * Math.PI) * (i - 1) * 2 : 0);
      const hop = roll ? Math.abs(Math.sin((f % 24) / 14 * Math.PI * 2)) * (5 - i) : 0;
      const y = 55 - hop;
      const a = roll ? (f % 24) / 14 * Math.PI * 4 / 3 * (i % 2 ? -1 : 1) : 0;
      const pts = [0, 1, 2].map(j => {
        const th = a - Math.PI / 2 + j * Math.PI * 2 / 3;
        return [x + Math.cos(th) * 8.5, y + Math.sin(th) * 8.5];
      });
      grp(() => {
        // 面ごとに法線の向きで明るさを変える四面体
        for (let j = 0; j < 3; j++) {
          const th = a - Math.PI / 2 + (j + 0.5) * Math.PI * 2 / 3;
          const v = 0.55 - Math.cos(th) * 0.2 - Math.sin(th) * 0.24;
          poly([pts[j], pts[(j + 1) % 3], [x, y]], (lx, ly, X, Y) => pick(wood, v + (vn(lx * 0.5 + i * 7, ly * 2) - 0.5) * 0.22, X, Y));
        }
        for (const p of pts) seg(x, y, p[0], p[1], 0.35, 0.3, wood[16]);
        const tip = pts[(i + (roll ? k % 3 : 0)) % 3];
        ell(x + (tip[0] - x) * 0.66, y + (tip[1] - y) * 0.66, 1.7, 1.7, shell, () => 0.2);
      });
    }
    if (t % 9 >= 6 && step < 4) sparkle(cx(1 + step + 1) + 3, cy(1) - 1, 2.4, Yc, W);
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return ur_game_hi;
},
function(){
const theater_seats_hi = (() => {
  // 劇場の跳ね上げ座席　12fps・48コマ
  const N = 48, Z = 2.26;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const velvet = ramp("2c0414 4c0c20 801428 b42034 dc3a48 f86c70 ffa8a0", 24);
  const brass = ramp("3c2008 6a3e10 b07818 e8b430 ffe478 fffbe0");
  const iron = ramp("1a1626 2a2438 4c4460 726a8a a8a0c0");
  const W = hex("#ffffff"), pc = hex("#ffe478");
  // 起毛ビロードの細かな毛並み
  const pile = (x, y, X, Y) => (h2(X, Y) - 0.5) * 0.09 + (vn(x * 0.7, y * 0.35) - 0.5) * 0.16;

  function back(x) {
    const mid = x + 7;
    const v = px => {
      const u = (px - mid) / 7.5;
      return 0.5 - u * 0.2 - u * u * 0.26;
    };
    const btn = [[x + 4, 19], [x + 10, 19], [x + 7, 23.5], [x + 4, 28], [x + 10, 28]];
    const cloth = (px, py, X, Y) => {
      let k = v(px) + pile(px, py, X, Y);
      // 菱形のボタン締め（中央のボタンから斜めにしわが走る）
      if (py > 19 && py < 28 && Math.abs(Math.abs(px - mid) / 3 + Math.abs(py - 23.5) / 4.5 - 1) < 0.1) k -= 0.14;
      if (py < 14) k += (14 - py) * 0.035;
      if (Math.abs(Math.abs(px - mid) - 6) < 0.3 && py > 13) k += 0.2;
      return pick(velvet, k, X, Y);
    };
    shape(x, 8, x + 14, 46, (px, py, X, Y) => {
      if (py < 17 && Math.pow((px - mid) / 7.5, 2) + Math.pow((py - 17) / 9, 2) > 1) return 0;
      return cloth(px, py, X, Y);
    });
    for (const [bx, by] of btn) {
      ell(bx, by, 0.75, 0.75, velvet[3]);
      dot(bx - 0.4, by - 0.4, velvet[20], 1);
    }
  }

  function scene(f) {
    const down = i => {
      const t = (f - i * 10 + 48 + 8) % 48;
      if (t < 6) return t / 6;
      if (t < 8) return t === 6 ? 0.85 : 1;
      if (t < 20) return 1;
      if (t < 25) return 1 - (t - 20) / 5;
      return 0;
    };
    still("floor", () => rect(4, 57, 61, 5, (x, y, X, Y) => pick(iron, (y < 59 ? 0.76 : 0.5) + (vn(x * 0.8, y * 0.8) - 0.5) * 0.2 - (x - 34) * 0.003, X, Y)));
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 19, mid = x + 7;
      const d = down(i);
      still("back" + i, () => back(x));
      still("leg" + i, () => {
        rect(mid - 2, 46, 5, 12, (px, py, X, Y) => pick(iron, 0.75 - (px - mid + 2) * 0.12, X, Y));
        rect(mid - 4, 56, 9, 3, (px, py, X, Y) => pick(iron, py < 57 ? 0.52 : 0.2, X, Y));
      });
      const top = 29 + d * 9;
      const bottom = 46 + d * 4;
      const flare = d * 3;
      if (d > 0.5) rect(x + 1, top - 3, 13, 3, velvet[3]);
      grp(() => {
        poly([[x + 1, top], [x + 13, top], [x + 14 + flare, bottom], [x - flare, bottom]], (px, py, X, Y) => {
          const u = (px - mid) / (7 + flare);
          const s = (py - top) / Math.max(1, bottom - top);
          let v = (d > 0.5 ? 0.76 : 0.54) - u * 0.2 - u * u * 0.18 + Math.sin(s * Math.PI) * 0.1;
          if (py < top + 1.6) v += 0.24;
          if (Math.abs(Math.abs(u) - 0.74) < 0.04) v -= 0.14;
          return pick(velvet, v + pile(px, py - top, X, Y), X, Y);
        });
        rect(x - flare, bottom, 15 + flare * 2, 5, (px, py, X, Y) => {
          const s = py - bottom;
          return pick(velvet, (s < 0.7 ? 0.82 : s < 2.6 ? 0.46 : 0.24) - (px - mid) * 0.012 + pile(px, s, X, Y) * 0.5, X, Y);
        });
        for (let px = x - flare + 1; px < x + 14.4 + flare; px += 2) dot(px, bottom + 2.6, brass[10], 2);
      });
    }
    for (let k = 0; k < 4; k++) {
      const x = 6 + k * 19;
      grp(() => {
        still("arm" + k, () => {
          cyl(x - 1, 37, 4, 22, brass);
          rect(x - 3, 58, 8, 3, (px, py, X, Y) => pick(brass, (py < 59 ? 0.62 : 0.34) - (px - x) * 0.04, X, Y));
          grp(() => {
            cyl(x - 2, 34, 6, 5, brass, () => 0.04);
            seg(x - 2, 38.6, x + 3, 38.6, 0.4, 0.4, brass[4]);
            ell(x + 0.5, 34, 3.1, 2, brass, () => 0.24);
            dot(x - 0.6, 33.2, W, 2);
          });
        }, null);
      });
      if (Math.floor(f / 6) % 8 === k) sparkle(x, 33, 3, pc, W);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return theater_seats_hi;
},
function(){
const yuanyang_tea_hi = (() => {
  // 珈琲と紅茶の鴛鴦茶　12fps・48コマ
  const N = 48, Z = 2.26;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const china = ramp("9c8c7c c8bca8 e8e0d0 fbf7ee ffffff");
  const green = ramp("062c20 0e4a34 177050 28986a 58c490 b0ecc8");
  const coffee = ramp("1c0a06 3a1c10 6a3418 8c4a20");
  const tea = ramp("5c2008 a8481c d87830 f4a858");
  const milk = ramp("c49468 ecd0a4 fbf0d8 ffffff");
  const tealiq = ramp("2c140c 3a1c10 6a3418 a8481c c49468 ecd0a4 f8ead0");
  const metal = ramp("3c4258 60687e 9aa4bc d8e0f0 ffffff");
  const steam = ramp("c8c0b4 e8e0d0 ffffff", 8);
  const ye = hex("#9aa4bc"), v1 = hex("#ecd0a4"), t1 = hex("#d87830");

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    still("saucer", () => {
      ell(32, 57, 28, 7.5, china, () => 0.04);
      ell(32, 56, 21, 4.8, china, (x, y) => (y - 56) * 0.05 - 0.14);
      ell(32, 56.2, 18.5, 3.8, china, () => -0.06);
    });
    still("cup", () => {
      grp(() => {
        shape(46, 36, 62, 54, (x, y, X, Y) => {
          const r = Math.hypot((x - 50) / 11, (y - 45) / 9);
          if (r > 1 || r <= 0.55) return 0;
          const s = (r - 0.775) / 0.225;
          return pick(china, 0.66 - s * (y - 45) / 9 * 0.34 - s * s * 0.26, X, Y);
        });
      });
      grp(() => {
        shape(13, 36, 51, 59, (x, y, X, Y) => {
          const v = Math.max(0, y - 36) / 22;
          const half = 19 - 6 * v * v;
          const k = (x - 32) / half;
          if (Math.abs(k) > 1 || y > 55 + 3 * Math.sqrt(1 - k * k)) return 0;
          const arc = 3 * Math.sqrt(1 - k * k);
          let l = lum(k * 0.92, v * 0.35, Math.sqrt(Math.max(0, 1 - k * k * 0.85)));
          if (Math.abs(k + 0.56) < 0.07) l += 0.3;
          if (y > 45.6 + arc && y < 50.4 + arc) {
            if (y < 46.2 + arc || y > 49.8 + arc) return pick(china, l * 0.7, X, Y);
            const wave = Math.sin(x * 1.5) > 0.6 && Math.abs(y - 48 - arc - Math.sin(x * 0.75)) < 0.7 ? 0.26 : 0;
            return pick(green, l * 0.8 + 0.06 + wave, X, Y);
          }
          if (y > 53.6 + arc) l -= 0.18;
          return pick(china, l * 0.82 + 0.2, X, Y);
        });
      });
    });
    // 緑の縁と渦巻く液面
    grp(() => {
      still("rim", () => {
        ell(32, 36, 20.5, 8, green, () => 0.06);
        ell(32, 35.7, 18.6, 6.8, green, () => 0.2);
        ell(32, 36, 17, 5.8, green, () => -0.34);
      }, null);
      shape(15, 30, 49, 42, (x, y, X, Y) => {
        const nx = (x - 32) / 16, ny = (y - 36.5) / 5;
        const r = Math.hypot(nx, ny);
        if (r > 1) return 0;
        const a = Math.atan2(ny, nx);
        let w = 0.5 + Math.sin(a * 2 + r * 8 - ph * 3) * 0.36 + Math.sin(a * 3 - r * 13 - ph * 3) * 0.08;
        if (r > 0.9) w -= 0.14;
        if (ny < -0.62) w -= 0.18;
        return pick(tealiq, w, X, Y);
      });
      seg(19, 37.6, 24, 39.4, 0.35, 0.35, milk[18]);
    });
    for (const s of [-1, 1]) {
      grp(() => {
        still("spout" + s, () => {
          seg(32 + s * 27, 6, 32 + s * 17, 11, 5.5, 3, metal, (x, y) => Math.sin((x * s + y * 2) * 1.1) * 0.05);
          seg(32 + s * 17, 11, 32 + s * 13, 14, 2, 1.5, metal, () => 0.1);
          seg(32 + s * 20, 6.6, 32 + s * 18.6, 12.4, 0.6, 0.6, metal[5]);
        }, null);
      });
    }
    const stream = (x0, y0, x1, y1, r, w, k) => {
      grp(() => {
        let px = x0, py = y0;
        const shine = [];
        for (let i = 1; i <= 18; i++) {
          const u = i / 18;
          const x = x0 + (x1 - x0) * u + Math.sin(u * 9 - ph * 6 + k) * 0.6, y = y0 + (y1 - y0) * u * u;
          const ripple = Math.floor((u * 30 - f + 48) / 3) % 3 ? 0.04 : -0.24;
          seg(px, py, x, y, w * (1.12 - u * 0.24), w * (1.12 - u * 0.24), r, () => ripple * 0.5);
          shine.push([px - w * 0.4, py, x - w * 0.4, y, ripple]);
          px = x;
          py = y;
        }
        for (const [ax, ay, bx, by, k] of shine) if (k > 0) seg(ax, ay, bx, by, 0.3, 0.3, r[r.length - 2]);
      });
    };
    stream(19, 14, 27, 35, coffee, 1.6, 0);
    stream(45, 14, 37, 35, tea, 1.6, 2);
    stream(32, 6, 32, 33, milk, 1.05, 4);
    grp(() => {
      ell(32, 4.8, 4, 2.5, metal);
    });
    for (const [x, k] of [[27, 0], [37, 8]]) {
      const p = ((f + k) % 12) / 12;
      glint(x - 3 - p * 3, 34 - Math.sin(p * Math.PI) * 4, v1);
      glint(x + 3 + p * 3, 34 - Math.sin(p * Math.PI) * 4, t1);
      glint(x - 2 - p * 5, 33 - Math.sin(p * Math.PI) * 6, t1, 1);
    }
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      puff(32 + side * (16 + Math.sin(p * 7) * 2 + p * 3), 30 - p * 13, 1 + Math.sin(p * Math.PI) * 2.2, steam, ye);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return yuanyang_tea_hi;
},
function(){
const geoboard_hi = (() => {
  // 輪ゴムの図形ボード　12fps・48コマ
  const N = 48, Z = 2.25;
  const D = 164, OFF = (D - 68 * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(D * D);

  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = h => { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); };
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  // 暗い順の色並びを多段階の階調にする
  function ramp(list, steps = 20) {
    const src = list.split(" ").map(s => hex("#" + s)), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = src.length < 2 ? src[0] : mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.8 + 0.5);
  function pick(r, v, X, Y) {
    const k = Math.floor(v * (r.length - 1) + B4[(Y & 3) * 4 + (X & 3)]);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const NT = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) NT[i] = h2(i & 63, i >> 6);
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const lum = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22);
  const ink = (c, k) => pack(18 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // ---- 層の管理 ----
  const pool = [], cache = {};
  let g = main, bx0 = D, by0 = D, bx1 = -1, by1 = -1, depth = 0;
  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  const post = [];
  function plot(X, Y, c) {
    if (X < 2 || Y < 2 || X > D - 3 || Y > D - 3) return;
    g[Y * D + X] = c;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function merge(under, src, x0, y0, x1, y1, line) {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1, i = y * D + x; x <= x1 + 1; x++, i++) {
        const c = src[i];
        if (c) under[i] = c;
        else if (line !== null && under[i]) {
          const n = src[i - 1] || src[i + 1] || src[i - D] || src[i + D];
          if (n) under[i] = line || ink(n, 0.36);
        }
      }
    }
  }
  function layer(fn) {
    const save = [g, bx0, by0, bx1, by1];
    g = pool[depth] || (pool[depth] = new Uint32Array(D * D));
    depth++;
    bx0 = D; by0 = D; bx1 = -1; by1 = -1;
    fn();
    const res = { d: g, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    depth--;
    [g, bx0, by0, bx1, by1] = save;
    return res;
  }
  function put(L, line) {
    if (L.x1 < 0) return;
    merge(g, L.d, L.x0, L.y0, L.x1, L.y1, line);
    bx0 = Math.min(bx0, L.x0); by0 = Math.min(by0, L.y0);
    bx1 = Math.max(bx1, L.x1); by1 = Math.max(by1, L.y1);
  }
  // まとまりごとに境界線を付けて重ねる（line: 色指定 / null で線なし）
  function grp(fn, line = 0) {
    const L = layer(fn);
    put(L, line);
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * D + L.x0, y * D + L.x1 + 1);
  }
  // 動かない部分は最初の1回だけ描いて使い回す
  function still(id, fn, line = 0) {
    let L = cache[id];
    if (!L) {
      const t = layer(fn);
      L = cache[id] = { d: t.d.slice(), x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 };
      t.d.fill(0);
    }
    put(L, line);
  }

  // ---- 図形（座標は68マスの設計座標） ----
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const toPx = v => (v + 0.5) * Z + OFF;
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 + 0.5 : x0 - 0.5) - OX, cy = (k & 2 ? y1 + 0.5 : y0 - 0.5) - OY;
      const X = OX + TX + cx * CA - cy * SA, Y = OY + TY + cx * SA + cy * CA;
      a = Math.min(a, X); e = Math.max(e, X); b = Math.min(b, Y); f = Math.max(f, Y);
    }
    const xa = Math.max(2, Math.floor(toPx(a))), xb = Math.min(D - 3, Math.ceil(toPx(e)));
    const ya = Math.max(2, Math.floor(toPx(b))), yb = Math.min(D - 3, Math.ceil(toPx(f)));
    for (let Y = ya; Y <= yb; Y++) {
      const dy = (Y + 0.5 - OFF) / Z - 0.5 - OY - TY;
      for (let X = xa; X <= xb; X++) {
        const dx = (X + 0.5 - OFF) / Z - 0.5 - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const c = fn(lx, ly, X, Y);
        if (c) plot(X, Y, c);
      }
    }
  }
  const paint = c => typeof c === "function" ? c : () => c;
  function rect(x, y, w, h, c) { shape(x, y, x + w - 1, y + h - 1, paint(c)); }
  // 階調ramp + 追加の明暗tex で塗る球面
  function ell(cx, cy, rx, ry, r, tex) {
    const flat = typeof r === "number";
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      return pick(r, lum(nx, ny, Math.sqrt(1 - d)) + (tex ? tex(lx, ly, X, Y, nx, ny) : 0), X, Y);
    });
  }
  // 太さの変わる丸棒。r が関数なら (lx,ly,X,Y,t,明るさ)
  function seg(x0, y0, x1, y1, r0, r1, r, tex) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
      const t = cl(((lx - x0) * ax + (ly - y0) * ay) / L);
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, rr = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > rr * rr) return 0;
      if (typeof r === "number") return r;
      const v = lum(px / rr, py / rr, Math.sqrt(1 - d2 / (rr * rr)));
      if (typeof r === "function") return r(lx, ly, X, Y, t, v);
      return pick(r, v + (tex ? tex(lx, ly, X, Y, t) : 0), X, Y);
    });
  }
  // 縦向き円柱（左上から光、細い反射つき）
  function cyl(x, y, w, h, r, tex) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, X, Y) => {
      const u = cl((lx - x + 0.5) / w) * 2 - 1;
      let v = lum(u * 0.95, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
      if (u > -0.55 && u < -0.36) v += 0.16;
      if (u > 0.86) v += 0.12;
      return pick(r, v + (tex ? tex(lx, ly, X, Y) : 0), X, Y);
    });
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c) {
    const f = paint(c);
    let a = 1e9, b = 1e9, e = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    shape(a, b, e, d, (lx, ly, X, Y) => inPoly(p, lx, ly) ? f(lx, ly, X, Y) : 0);
  }
  // 画素1点（現在の層へ）
  function dot(x, y, c, s = 2) {
    const dx = x - OX, dy = y - OY;
    const X = Math.round(toPx(OX + TX + dx * CA - dy * SA) - s / 2), Y = Math.round(toPx(OY + TY + dx * SA + dy * CA) - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(X + i, Y + j, c);
  }

  // ---- 輪郭の後に載せる光や粒 ----
  function set(X, Y, c) { if (X > 1 && Y > 1 && X < D - 2 && Y < D - 2) out[Y * D + X] = c; }
  function glint(x, y, c, s = 2) {
    post.push(() => {
      const X = Math.round(toPx(x) - s / 2), Y = Math.round(toPx(y) - s / 2);
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) set(X + i, Y + j, c);
    });
  }
  function sparkle(x, y, r, c, core = c) {
    post.push(() => {
      const X = Math.round(toPx(x)), Y = Math.round(toPx(y)), n = Math.round(r * Z);
      for (let k = 0; k <= n; k++) {
        const col = k > n * 0.55 ? c : core;
        set(X + k, Y, col); set(X - k, Y, col); set(X, Y + k, col); set(X, Y - k, col);
        if (k < n * 0.45) { set(X + k, Y + 1, col); set(X - k, Y - 1, col); set(X - 1, Y + k, col); set(X + 1, Y - k, col); }
      }
      const m = Math.max(1, Math.round(n * 0.3));
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) if (Math.abs(i) + Math.abs(j) <= m) set(X + i, Y + j, core);
    });
  }
  // 陰影つきの湯気・煙・泡
  function puff(cx, cy, r, ra, edge) {
    post.push(() => {
      const px = toPx(cx), py = toPx(cy), R = (r + 0.3) * Z;
      for (let Y = Math.floor(py - R); Y <= py + R; Y++) {
        for (let X = Math.floor(px - R); X <= px + R; X++) {
          const nx = (X + 0.5 - px) / R, ny = (Y + 0.5 - py) / R;
          const d = Math.sqrt(nx * nx + ny * ny) + (vn((X - px) * 0.28 + 9, (Y - py) * 0.28 + 9) - 0.5) * 0.22;
          if (d > 1) continue;
          set(X, Y, d > 1 - 1.5 / R ? edge : pick(ra, lum(nx * 0.8, ny * 0.8, Math.sqrt(Math.max(0, 1 - d * d * 0.64))), X, Y));
        }
      }
    });
  }

  function flush() {
    out.fill(0);
    for (let y = 1; y < D - 1; y++) {
      for (let x = 1, i = y * D + 1; x < D - 1; x++, i++) {
        const c = main[i];
        if (c) { out[i] = c; continue; }
        const n = main[i - D] || main[i - 1] || main[i + 1] || main[i + D];
        if (n) out[i] = ink(n, 0.2);
      }
    }
    for (const p of post) p();
    ctx.putImageData(img, 0, 0);
  }
  function run(frame) {
    main.fill(0);
    post.length = 0;
    g = main; depth = 0;
    xf();
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  }

  const wood = ramp("4a2c10 6a4420 a06c30 cc9648 ecc070 ffdc98 ffeec4");
  const pin = ramp("4c5070 6a6e90 a8aecc e8ecfa ffffff");
  const rubR = ramp("6c0c24 c81e3c ff5a62 ffb0a8");
  const rubB = ramp("0c2c6c 1c58c0 50a4f8 b0dcff");
  const rubG = ramp("0c4c24 1c8c44 58d870 c0fcc8");
  const yc = hex("#ffd834"), W = hex("#ffffff");
  const at = i => 10 + i * 12;
  const py = j => 9 + j * 11;

  function band(pts, r, rad) {
    grp(() => {
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        seg(x0, y0, x1, y1, rad, rad, r, () => 0.06);
      }
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        seg(x0, y0 - 0.55, x1, y1 - 0.55, 0.28, 0.28, r[17]);
      }
    });
  }

  function base() {
    grp(() => {
      rect(5, 5, 58, 52, (x, y, X, Y) => {
        const ring = Math.sin(y * 1.1 + Math.sin(x * 0.11) * 2.4 + vn(x * 0.1, y * 0.35) * 6);
        let v = 0.66 + (ring > 0.72 ? -0.16 : ring < -0.85 ? 0.07 : 0) + (vn(x * 0.4, y * 2.6) - 0.5) * 0.14;
        if (x < 6.4 || y < 6.4) v += 0.22;
        if (x > 61.4) v -= 0.18;
        return pick(wood, v, X, Y);
      });
      rect(5, 57, 58, 6, (x, y, X, Y) => pick(wood, (y < 60 ? 0.36 : 0.2) + Math.sin(x * 1.4 + vn(x * 0.5, y) * 4) * 0.06, X, Y));
    });
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        ell(at(i) + 1.4, py(j) + 2.6, 2.3, 1.4, wood, () => -0.45);
        grp(() => {
          seg(at(i), py(j), at(i), py(j) + 2.6, 1.3, 1.5, pin, () => -0.18);
          ell(at(i), py(j), 1.9, 1.9, pin, () => 0.08);
          dot(at(i) - 0.7, py(j) - 0.7, W, 2);
        }, wood[5]);
      }
    }
  }

  function scene(f) {
    still("base", base);
    still("small", () => {
      band([[at(0), py(0)], [at(1), py(0)], [at(0), py(1)]], rubB, 1);
      band([[at(3), py(4)], [at(4), py(3)], [at(4), py(4)]], rubG, 1);
    }, null);
    const t = (f + 24) % 48;
    let m;
    if (t < 8) m = 0;
    else if (t < 20) {
      const u = (t - 8) / 12;
      m = 1 - Math.pow(1 - u, 2) * Math.cos(u * Math.PI * 2.5);
    } else if (t < 40) m = 1 + 0.13 * Math.sin((t - 20) * 1.4) * Math.exp(-(t - 20) / 6);
    else m = 1 - (t - 40) / 8;
    const cx = 34, cy = 32;
    const tri = [[34, 10], [57, 50], [11, 50]];
    const star = [], from = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26;
      star.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      const dx = Math.cos(a), dy = Math.sin(a);
      let best = 99;
      for (let k = 0; k < 3; k++) {
        const [x0, y0] = tri[k], [x1, y1] = tri[(k + 1) % 3];
        const den = dx * (y1 - y0) - dy * (x1 - x0);
        if (!den) continue;
        const s = ((x0 - cx) * (y1 - y0) - (y0 - cy) * (x1 - x0)) / den;
        const q = ((x0 - cx) * dy - (y0 - cy) * dx) / den;
        if (s > 0 && q >= -0.001 && q <= 1.001 && s < best) best = s;
      }
      from.push([cx + dx * best, cy + dy * best]);
    }
    const pts = star.map((p, i) => [from[i][0] + (p[0] - from[i][0]) * m, from[i][1] + (p[1] - from[i][1]) * m]);
    band(pts, rubR, 1.6);
    for (let i = 0; i < 10; i += 2) {
      grp(() => {
        ell(pts[i][0], pts[i][1], 2.4, 2.4, pin);
        ell(pts[i][0], pts[i][1], 1.2, 1.2, pin, () => -0.22);
        dot(pts[i][0] - 1, pts[i][1] - 1, W, 2);
      });
    }
    if (t >= 18 && t < 30) {
      sparkle(9, 33, 2 + (t % 4 < 2 ? 1 : 0), yc, W);
      sparkle(59, 22, 2 + (t % 4 < 2 ? 0 : 1), yc, W);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return geoboard_hi;
}
]);
