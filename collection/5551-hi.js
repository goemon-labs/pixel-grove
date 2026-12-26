window.pixelBatch("5551-hi",[
function(){
const hichiriki_hi = (() => {
  // 雅楽の篳篥　12fps・48コマ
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

  const bamboo = ramp("2e1810 5a3320 8a5a2c c08c46 e6bb6c fbe3a0 fff6cc");
  const bark = ramp("26101a 4a1c22 7a2e2c a94a38 d37a52 f0a878");
  const reed = ramp("5c4a30 8d7a4a bba866 ded08f f7efc0 fffbe2");
  const hole = ramp("14060c 34101a 5a2028");
  const wave = [hex("#d8fbf4"), hex("#6fd0cf"), hex("#2f8f9a")];

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const cx = 41, cy = 19;
    for (let k = 0; k < 3; k++) {
      const r = 10 + ((f / 2 + k * 6) % 18);
      const col = r < 16 ? wave[0] : r < 22 ? wave[1] : wave[2];
      for (const mid of [-0.25, Math.PI + 0.55]) {
        for (let a = -0.65; a <= 0.65; a += 0.012) {
          const rr = r + 1.3 * Math.sin(a * 9 + ph * 4 + k);
          const x = cx + Math.cos(mid + a) * rr, y = cy + Math.sin(mid + a) * rr * 0.9;
          if (x < 3 || y < 3 || x > 63 || y > 62) continue;
          dot(x, y, col, r < 24 && Math.abs(a) < 0.5 ? 3 : 2);
        }
      }
    }
    xf(0.5, 34, 36);
    const v = [0, 1, 0, -1][Math.floor(f / 2) % 4];
    grp(() => {
      // 幅広の葦の舌（繊維の筋と先端の削り）
      poly([[30, 29], [38, 29], [38.5, 23], [42 + v, 9], [39, 6], [29, 6], [26 - v, 9], [29.5, 23]], (x, y, X, Y) => {
        const u = (x - 34) / (5 + Math.max(0, 23 - y) * 0.22);
        let k = 0.72 - u * 0.32 - Math.max(0, y - 20) * 0.02 + (vn(x * 2.6, y * 0.25) - 0.5) * 0.3;
        if (y < 10) k += 0.22 - (y - 6) * 0.03;
        if (Math.abs(x - 34) < 0.45 && y < 19) k -= 0.34;
        if (Math.abs(x - 34.9) < 0.3 && y < 19) k += 0.14;
        if (Math.abs(u) > 0.88) k -= 0.14;
        return pick(reed, k, X, Y);
      });
      rect(29, 19, 11, 3, (x, y, X, Y) => pick(bamboo, 0.8 - (x - 29) * 0.055 + ((y * 1.6 | 0) % 2 ? 0.08 : -0.08), X, Y));
      rect(31, 7, 7, 1, hex("#8d6a3a"));
    });
    grp(() => {
      const grain = (x, y) => (vn(x * 2.4, y * 0.16) - 0.5) * 0.28 + (h2(x * 5 | 0, y * 2 | 0) > 0.93 ? -0.16 : 0);
      cyl(28, 28, 13, 35, bamboo, grain);
      for (const y of [28, 36, 47, 58]) {
        // 樺巻き（斜めの巻き目）
        cyl(27, y, 15, 5, bark, (x, py) => {
          const s = ((py * 1.5 + x * 0.35) % 1.5 + 1.5) % 1.5;
          return (s < 0.4 ? -0.24 : s < 0.75 ? 0.12 : 0) + (py > y + 3.3 ? -0.2 : 0);
        });
      }
      for (const y of [33, 43, 53]) {
        ell(34, y, 2.3, 2.1, bamboo, () => 0.2);
        ell(34, y, 1.7, 1.6, hole, (x, py) => (py - y) * 0.2);
        seg(33, y + 1.9, 35, y + 1.9, 0.3, 0.3, hex("#fbe3a0"));
      }
      ell(34, 62.5, 5.5, 1.2, hole);
    });
    xf();
    if (f % 24 < 6) sparkle(15, 52, 2.4, hex("#fbe3a0"), hex("#fffbe2"));
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return hichiriki_hi;
},
function(){
const sheet_glass_hi = (() => {
  // 立てかけた板ガラス　12fps・48コマ
  const N = 48, Z = 2.34;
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

  const wood = ramp("33170f 59301f 8c4f28 c07a38 e7a955 ffd488 ffeab8");
  const glass = ramp("4aa8a4 6cc6bc 96dcd6 bdece6 e0faf4 f6fffc");
  const edge = ramp("0e444c 14606a 1f8f8c 5cc6bc 96dcd6 e0faf4");
  const white = hex("#ffffff"), pale = hex("#eefffb");
  const grain = (x, y) => Math.sin(y * 2.6 + vn(x * 0.16, y * 0.7) * 7) * 0.07 + (vn(x * 0.9, y * 3) - 0.5) * 0.12;

  function scene(f) {
    still("post", () => {
      rect(56, 26, 6, 30, (x, y, X, Y) => pick(wood, 0.6 - (x - 56) * 0.07 + grain(y, x), X, Y));
      rect(55, 24, 8, 4, (x, y, X, Y) => pick(wood, y < 25 ? 0.86 : 0.66 - (x - 55) * 0.03, X, Y));
    });
    const panes = [[13, 0.3], [6.5, 0.48], [0, 0.66]];
    panes.forEach(([o, tone], i) => {
      const lift = Math.round(o * 0.5);
      const x0 = 9 + o, by = 55 - lift, tx = 16 + o, ty = 13 - lift;
      const t = (f + 40 - i * 8) % 48;
      const quad = [[x0, by], [x0 + 30, by], [tx + 30, ty], [tx, ty]];
      grp(() => {
        still("pane" + i, () => poly(quad, (x, y, X, Y) => {
          const w = x + y * 0.8 - (x0 + ty * 0.8);
          // 奥の板や台がうっすら映り込む縦の濃淡
          let v = tone + (1 - (y - ty) / (by - ty)) * 0.28 - 0.06;
          v += (vn((x + y * 0.8) * 0.28, i * 9) - 0.5) * 0.26;
          if (Math.abs(w - 33) < 1.6) v += 0.16;
          return pick(glass, v, X, Y);
        }), null);
        // 斜めに滑る白い反射の帯
        const s = t * 2.6 - 8;
        if (s > -12 && s < 66) {
          poly(quad, (x, y) => {
            const w = x + y * 0.8 - (x0 + ty * 0.8);
            if (Math.abs(w - s) < 2.4) return white;
            return Math.abs(w - s) < 3.4 || Math.abs(w - s - 8) < 1 ? pale : 0;
          });
        }
        seg(tx, ty, tx + 30, ty, 1.2, 1.2, edge, () => 0.16);
        seg(tx + 30, ty, x0 + 30, by, 1.4, 1.4, edge, (x, y) => -0.08);
        seg(tx, ty, x0, by, 1.4, 1.4, edge);
        seg(x0, by, x0 + 30, by, 1.4, 1.4, edge, () => -0.24);
        seg(tx + 1.4, ty + 2, x0 + 2.2, by - 7, 0.3, 0.3, white);
        seg(tx + 3, ty + 1.6, tx + 12, ty + 1.6, 0.25, 0.25, white);
      });
    });
    still("base", () => {
      grp(() => {
        rect(5, 54, 51, 8, (x, y, X, Y) => pick(wood, (y < 56 ? 0.86 : y < 59 ? 0.62 - (x - 5) * 0.002 : 0.42) + grain(x, y), X, Y));
        rect(5, 55.6, 51, 1, hex("#59301f"));
        poly([[55.5, 54], [63, 48], [63, 55], [55.5, 62]], (x, y, X, Y) => pick(wood, 0.24 + grain(x, y + x * 0.75), X, Y));
        for (const x of [13, 25, 37, 48]) {
          seg(x, 58.4, x + 3, 58.4, 0.35, 0.35, hex("#59301f"));
          seg(x, 59.3, x + 3, 59.3, 0.25, 0.25, hex("#e7a955"));
        }
        for (const x of [9, 52]) ell(x, 59, 1, 1, wood, () => 0.3);
      });
      grp(() => {
        for (const x of [5, 50]) {
          rect(x, 45, 5, 12, (px, py, X, Y) => pick(wood, (px < x + 1.6 ? 0.74 : 0.52) + grain(py, px), X, Y));
          rect(x - 1, 43, 7, 4, (px, py, X, Y) => pick(wood, (py < 44 ? 0.96 : 0.74) + grain(px, py) * 0.5, X, Y));
        }
      });
    });
    if (f % 16 < 5) sparkle(50, 13, 2.4, hex("#96dcd6"), white);
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return sheet_glass_hi;
},
function(){
const jeepney_hi = (() => {
  // 色鮮やかなジープニー　12fps・48コマ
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

  const silver = ramp("3c4464 56607e 8892b0 bcc6dc e4ecf8 ffffff");
  const sky = ramp("1d3558 2c4c74 3f6a98 86bbe0 d4f0ff");
  const tyre = ramp("140e1c 2c2438 3e3650 544a66 6c627e");
  const RD = ramp("6c0c24 a81c34 e03442 ff6a64 ffb0a0", 10);
  const OR = ramp("8c3404 cc5c10 ff8a26 ffb45c ffdca0", 10);
  const YL = ramp("9c6c04 d8a418 ffd93a ffee80 fffbd0", 10);
  const GN = ramp("0c4c24 1c8040 3cb85a 74dc84 c0f4c0", 10);
  const BL = ramp("0c2870 1c4cac 2f7ee0 68acff bcdcff", 10);
  const PU = ramp("401470 6c2ca0 9a4fd0 bc80ea e0c0fa", 10);
  const RB = [RD, OR, YL, GN, BL, PU];
  const smoke = ramp("8a8498 b8b2c4 e8e4ee ffffff", 8);
  const road = hex("#544a66"), mark = hex("#b8b2c4"), dark = hex("#56607e");
  // 磨いたステンレスの帯状の映り込み
  const metal = (x, y) => (vn(x * 0.18, y * 2.2) - 0.5) * 0.16 + Math.max(0, Math.sin((x + y * 0.7) * 0.34)) * 0.08;

  function scene(f) {
    const b = f % 8 < 4 ? 0 : 1;
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      puff(8 - p * 3, 49 - p * 14, 1.5 + p * 1.8, smoke, hex("#8a8498"));
    }
    const fw = f % 12 < 6 ? 0 : 1;
    seg(52, 33 + b, 52, 12 + b, 0.5, 0.5, silver);
    poly([[52, 12 + b], [56, 12.6 + b + fw], [60.5, 14.4 + b + fw], [56, 16 + b], [52, 18 + b]], (x, y, X, Y) => pick(RD, 0.55 + Math.sin(x * 0.9 - f * Math.PI / 6) * 0.22, X, Y));
    grp(() => {
      // 客室の銀板とリベット
      rect(8, 20 + b, 38, 27, (x, y, X, Y) => {
        let v = y < 34 + b ? 0.62 : y < 36 + b ? 0.95 : y < 43 + b ? 0.6 : 0.42;
        v += metal(x, y - b);
        return pick(silver, v, X, Y);
      });
      for (let x = 9.5; x < 45; x += 3) dot(x, 45 + b, hex("#e4ecf8"));
      for (let i = 0; i < 4; i++) {
        const x = 11 + i * 8.5;
        rect(x - 0.6, 22.4 + b, 8.2, 11.4, (px, py, X, Y) => pick(silver, 0.9 - (py - 22 - b) * 0.04, X, Y));
        rect(x, 23 + b, 7, 10, (px, py, X, Y) => {
          const d = px - x + py - b;
          let v = py < 24.6 + b ? 0.1 : d < 27 ? 0.72 : d < 30 ? 0.86 : 0.45 - (py - 28 - b) * 0.02;
          if (Math.abs(d - 27.6) < 0.5) v = 1;
          return pick(sky, v, X, Y);
        });
      }
      [RD, YL, GN, BL].forEach((c, i) => {
        rect(8, 36 + b + i * 2, 38, 2, (x, y, X, Y) => pick(c, (y < 36.5 + b + i * 2 ? 0.72 : 0.48) + (Math.sin((x + i * 2) * 0.8) > 0.9 ? 0.24 : 0), X, Y));
      });
      // 屋根
      poly([[6, 21 + b], [9, 15 + b], [44, 15 + b], [49, 21 + b]], (x, y, X, Y) => pick(silver, 0.98 - (y - 15 - b) * 0.075 + metal(x, y - b) * 0.6, X, Y));
      for (let x = 12; x < 44; x += 4) seg(x, 16.5 + b, x - 0.6, 19 + b, 0.25, 0.25, hex("#8892b0"));
      rect(6, 20 + b, 44, 3, (x, y, X, Y) => {
        const u = ((x + 0.5) % 3 + 3) % 3;
        return pick(RB[cl(Math.floor((x + 0.5) / 3) % 6, 0, 5) | 0], 0.68 - (y - 20 - b) * 0.14 - (u > 2.4 ? 0.3 : 0), X, Y);
      });
      for (let i = 0; i < 4; i++) {
        ell(14 + i * 9, 13 + b, 2.5, 2.5, [RD, OR, GN, BL][i]);
        seg(14 + i * 9, 9.8 + b, 14 + i * 9, 11 + b, 0.3, 0.3, silver);
        dot(13.2 + i * 9, 12.2 + b, hex("#ffffff"));
      }
    });
    grp(() => {
      poly([[45, 30 + b], [58, 32 + b], [61, 36 + b], [62, 47 + b], [45, 47 + b]], (x, y, X, Y) => {
        let v = y < 34 + b ? 0.96 : y < 40 + b ? 0.76 - (x - 45) * 0.008 : 0.46;
        return pick(silver, v + metal(x, y - b), X, Y);
      });
      [RD, YL, BL].forEach((c, i) => rect(46, 37 + b + i * 2, 11, 2, (x, y, X, Y) => pick(c, y < 37.5 + b + i * 2 ? 0.72 : 0.46, X, Y)));
      for (let y = 35; y < 45; y += 1.6) seg(58, y + b, 61.2, y + b, 0.28, 0.28, dark);
      ell(57, 34.4 + b, 2.5, 2.5, silver);
      ell(57, 34.4 + b, 1.7, 1.7, YL, () => 0.2);
      rect(58, 45 + b, 5, 4, (x, y, X, Y) => pick(silver, 0.86 - (y - 45 - b) * 0.13, X, Y));
      rect(45, 23 + b, 3, 10, (x, y, X, Y) => pick(sky, 0.8 - (x - 45) * 0.2, X, Y));
    });
    // 鼻先の銀の馬
    grp(() => {
      seg(51.5, 30.4 + b, 55.4, 29.6 + b, 1.4, 1.4, silver, () => 0.12);
      seg(55, 30 + b, 57, 26.4 + b, 1.1, 0.8, silver, () => 0.16);
      seg(57, 26.2 + b, 58.6, 26.8 + b, 0.8, 0.5, silver);
      seg(51.5, 30 + b, 50, 27.8 + b, 0.5, 0.3, silver);
      for (const x of [52, 54.8]) seg(x, 31 + b, x - 0.4, 33 + b, 0.4, 0.4, silver);
    });
    // 房飾り
    for (let i = 0; i < 9; i++) {
      const x = 9 + i * 4.5, s = Math.sin(f * Math.PI / 8 + i) * 1.1;
      const c = RB[i % 6];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        glint(x + s * u * u, 23 + b + u * 3.4, c[k < 2 ? 8 : k < 6 ? 6 : 4], 2);
      }
      glint(x + s, 27 + b, c[5], 3);
    }
    // 車輪
    for (const cx of [18, 51]) {
      grp(() => {
        ell(cx, 50, 8, 8, tyre, (x, y) => {
          const r = Math.hypot(x - cx, y - 50), a = Math.atan2(y - 50, x - cx) - f * Math.PI / 24;
          return (r > 6.6 && Math.sin(a * 16) > 0.5 ? -0.3 : 0) + (r > 5.6 && r < 6.2 ? 0.2 : 0);
        });
        ell(cx, 50, 4.4, 4.4, silver);
        ell(cx, 50, 3.3, 3.3, silver, () => -0.3);
        for (let k = 0; k < 4; k++) {
          const a = f * Math.PI / 8 + k * Math.PI / 2;
          seg(cx, 50, cx + Math.cos(a) * 3.6, 50 + Math.sin(a) * 3.6, 0.55, 0.5, silver, () => 0.2);
        }
        ell(cx, 50, 1.5, 1.5, YL);
      });
    }
    rect(10, 60.3, 49, 0.6, road);
    for (let x = 0; x < 49; x += 0.5) if ((x + f * 2) % 12 < 5) dot(10 + x, 60.3, mark);
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return jeepney_hi;
},
function(){
const longhouse_hi = (() => {
  // 北の大きな長屋住居　12fps・48コマ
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

  const thatch = ramp("3c240e 5c3a1e 8a5a26 b98232 dcab4a f4d272 ffeaa4");
  const log = ramp("24120e 3d2320 633a28 8c5634 b57844 d8a064");
  const stone = ramp("4c4a60 6a687e 85849a a8a6ba c9c7d6 e4e2ee");
  const grass = ramp("1e4424 2e5c2c 3f7a32 6fae3c a6d65a d4ee84");
  const fire = ramp("7c1408 c8361e ff8a20 ffd040 fff6c0");
  const smoke = ramp("85849a b0aec0 c9c7d6 eeeef6 ffffff", 10);
  const smokeE = hex("#85849a"), WH = hex("#fff6c0");
  const top = x => 14 + 12 * Math.pow((x - 34) / 29, 2);
  const bot = x => 36 + 6 * Math.pow((x - 34) / 29, 2);
  const logTex = (x, y) => (vn(x * 1.7, y * 0.22) - 0.5) * 0.3 + (h2(x * 3 | 0, y * 1.4 | 0) > 0.95 ? -0.2 : 0);

  function scene(f) {
    still("ground", () => {
      ell(34, 57, 30, 5, grass, (x, y, X, Y) => (vn(x * 2.2, y * 0.9) - 0.5) * 0.5 - 0.06);
    }, null);
    const glow = f % 12 < 6 ? 0.66 : 0.82;
    // 丸太の壁
    grp(() => {
      still("wall", () => {
        rect(9, 36, 50, 21, (x, y, X, Y) => {
          const u = (((x - 9 + 0.5) % 5) + 5) % 5;
          let v = 0.66 - Math.pow((u - 1.8) / 2.8, 2) * 0.7;
          if (u < 0.55) v = 0.06;
          return pick(log, v + logTex(x, y) - Math.max(0, 40 - y) * 0.06, X, Y);
        });
        rect(9, 40, 50, 2, (x, y, X, Y) => pick(log, (y < 40.5 ? 0.5 : 0.16) + logTex(y * 3, x), X, Y));
        rect(9, 54, 50, 3, (x, y, X, Y) => {
          const s = x + (y > 55.5 ? 3 : 0);
          const u = ((s % 7) + 7) % 7;
          return pick(stone, u < 0.8 ? 0.05 : 0.7 - (y - 54) * 0.14 - u * 0.03 + (vn(x * 1.6, y * 1.6) - 0.5) * 0.35, X, Y);
        });
      }, null);
      for (const x of [14, 50]) {
        rect(x - 0.3, 43.7, 6.6, 6.6, (px, py, X, Y) => pick(log, py < 45 ? 0.2 : 0.08, X, Y));
        rect(x + 1, 45, 4, 4, (px, py, X, Y) => pick(fire, glow - Math.hypot(px - x - 3, py - 47.5) * 0.1, X, Y));
        rect(x + 2.7, 45, 0.6, 4, hex("#3d2320"));
        rect(x + 1, 46.7, 4, 0.6, hex("#3d2320"));
        rect(x - 0.3, 50.2, 6.6, 1, hex("#b57844"));
      }
    });
    // 戸口と炉明かり
    grp(() => {
      ell(34, 45, 8, 7, log, () => 0.14);
      rect(26, 45, 17, 12, (x, y, X, Y) => pick(log, (x < 28.5 ? 0.62 : x > 39.5 ? 0.3 : 0.45) + logTex(x, y), X, Y));
      const fl = [0, 1, 2, 1, 0, 2][Math.floor(f / 3) % 6];
      const room = (x, y, X, Y) => pick(fire, cl(0.34 + fl * 0.02 - Math.hypot((x - 34) / 6.5, (y - 55) / 13) * 0.36), X, Y);
      ell(34, 46, 5.5, 5, hex("#3d1a18"));
      rect(29, 46, 11, 11, room);
      for (const [rx, ry, t] of [[5, 4 + fl * 0.6, 0.3], [3.6, 3.4 + fl * 0.7, 0.55], [2, 2.6 + fl * 0.6, 0.8]]) {
        const fx = 34 + (t > 0.7 ? fl - 1 : 0);
        poly([[fx - rx, 55], [fx - rx * 0.7, 55 - ry * 0.6], [fx - rx * 0.3, 55 - ry * 0.4], [fx + (fl - 1) * 0.6, 55 - ry * 1.3], [fx + rx * 0.35, 55 - ry * 0.55], [fx + rx * 0.75, 55 - ry * 0.75], [fx + rx, 55]],
          (x, y, X, Y) => pick(fire, t + (y - 52) * 0.07 + (vn(x * 1.4, y + f) - 0.5) * 0.16, X, Y));
      }
      dot(34, 54.6, WH, 3);
      seg(29.5, 56.2, 38.5, 55.4, 0.8, 0.8, log);
      seg(30, 55.4, 38, 56.4, 0.7, 0.7, log, () => 0.15);
    });
    // 舟を伏せた形の茅屋根
    still("roof", () => {
      shape(5, 14, 63, 42, (x, y, X, Y) => {
        const t = top(x), b = bot(x) + (vn(x * 1.9, 3) - 0.5) * 1.6;
        if (y < t || y > b) return 0;
        const v = (y - t) / (b - t);
        const flow = x + (x - 34) * (y - t) * -0.012;
        let k = 0.72 - v * 0.34 - (x - 34) * 0.005;
        k += (vn(flow * 2.3, y * 0.24) - 0.5) * 0.42 + (h2(flow * 2.4 | 0, y * 0.8 | 0) - 0.5) * 0.14;
        const band = ((y - t + (vn(x * 1.1, 8) - 0.5) * 1.6) % 6.4 + 6.4) % 6.4;
        if (band > 5.4 && y < b - 2) k -= 0.28;
        else if (band < 0.9) k += 0.12;
        if (y < t + 1.8) k += 0.24;
        if (y > b - 1.6) k -= 0.26;
        return pick(thatch, k, X, Y);
      });
      for (let x = 10; x < 60; x += 6) seg(x - 1, top(x) - 1, x + 2, top(x) + 2.4, 0.6, 0.6, log, () => 0.08);
      seg(34 - 20, top(14) + 3, 34, 17, 0.45, 0.45, log);
      seg(34, 17, 54, top(54) + 3, 0.45, 0.45, log);
    });
    still("gable", () => {
      seg(5, 25, 14, 34, 1.1, 1.1, log, () => 0.12);
      seg(14, 23, 6, 32, 1.1, 1.1, log, () => 0.24);
      seg(63, 25, 54, 34, 1.1, 1.1, log, () => -0.12);
      seg(54, 23, 62, 32, 1.1, 1.1, log);
      for (const x of [9.6, 58.4]) ell(x, 28.6, 1.3, 1.3, thatch);
    });
    grp(() => {
      rect(39, 13, 9, 4, (x, y, X, Y) => pick(log, 0.62 - (x - 39) * 0.05 - (y - 13) * 0.08, X, Y));
      rect(41, 14, 5, 2, hex("#24120e"));
    });
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      puff(43 + p * 10 + Math.sin(p * 7) * 2, 12 - p * 6, 1.6 + Math.sin(p * Math.PI) * 2.2, smoke, smokeE);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return longhouse_hi;
},
function(){
const split_bill_hi = (() => {
  // 割り勘の計算　12fps・60コマ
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

  const paper = ramp("b8b2b8 d6d2cc f4f2ec ffffff", 14);
  const gold = ramp("6a3c08 8a5412 d89418 ffcb30 fff09a fffbe0");
  const green = ramp("0c4c28 1c7a3c 34b556 8fe58a d8ffd0");
  const skin = ramp("c47c60 eeb088 ffd9b4 ffeed8", 14);
  const cols = [ramp("701838 a82c4c e2506a ff8c94 ffc4c4"), ramp("10386c 1f5a9c 3a8cd8 7cc4f4 c4ecff"), ramp("40206c 6a3a9c 9862cc c89cee ead4ff")];
  const K = hex("#251728"), W = hex("#ffffff"), gray = hex("#8d8a9a"), blush = hex("#ff8a8a"), lip = hex("#a82c4c");

  function scene(fr) {
    const t = (fr + 27) % 60;
    const split = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 56 ? 1 : (60 - t) / 4;
    const gap = split * 4;
    for (let i = 0; i < 3; i++) {
      const x0 = 22 + i * 8 + (i - 1) * gap;
      grp(() => {
        const sheet = (x, y, X, Y) => pick(paper, 0.82 - Math.max(0, x - x0 - 5.6) * 0.2 - (y > 23 ? (y - 23) * 0.04 : 0) + (vn(x * 2.5, y * 2.5) - 0.5) * 0.12, X, Y);
        rect(x0, 5, 8, 21, sheet);
        poly([[x0 - 0.5, 25.4], [x0 + 1, 28.6], [x0 + 2.4, 26.4], [x0 + 3.8, 28.8], [x0 + 5.2, 26.4], [x0 + 6.4, 28.6], [x0 + 7.5, 25.4]], sheet);
        const line = (x, y, w) => rect(x, y, w, 0.7, gray);
        line(x0 + 1, 7.8, 6); line(x0 + 1.6, 9.2, 4);
        line(x0 + 1, 13, i === 2 ? 3 : 4); line(x0 + 5.6, 13, 1.4);
        line(x0 + 1, 16, i === 0 ? 3 : 4); line(x0 + 5.6, 16, 1.4);
        for (let x = x0 + 0.8; x < x0 + 7; x += 1.4) dot(x, 18.6, hex("#b8b2b8"));
        rect(x0 + 1, 19.8, 6, 1, K);
        rect(x0 + 1.6, 21.8, 4.6, 2.4, (x, y, X, Y) => pick(cols[i], y < 22.6 ? 0.66 : 0.48, X, Y));
      }, gap > 0.3 ? 0 : hex("#d6d2cc"));
    }
    const paid = i => t >= 38 + i * 5 && t < 58;
    for (let i = 0; i < 3; i++) {
      const cx = 13 + i * 21;
      const hop = paid(i) && t < 42 + i * 5 ? -2 : 0;
      grp(() => {
        shape(cx - 9, 53 + hop, cx + 9, 63, (x, y, X, Y) => {
          const nx = (x - cx) / 8.8, ny = (y - 62 - hop) / 9;
          const d = nx * nx + ny * ny;
          if (d > 1) return 0;
          let v = lum(nx, ny, Math.sqrt(1 - d)) + ((X + Y) % 4 < 2 ? 0.02 : -0.02);
          if (Math.abs(x - cx) < 0.3 && y > 57) v -= 0.18;
          return pick(cols[i], v, X, Y);
        });
        seg(cx - 3, 54.4 + hop, cx, 57 + hop, 0.45, 0.45, W);
        seg(cx + 3, 54.4 + hop, cx, 57 + hop, 0.45, 0.45, W);
      });
      grp(() => {
        ell(cx, 49 + hop, 7, 6.5, skin, () => 0.14);
        shape(cx - 7, 42 + hop, cx + 7, 48 + hop, (x, y, X, Y) => {
          const nx = (x - cx) / 7.2, ny = (y - 49 - hop) / 6.7;
          const fringe = 45.4 + hop + Math.abs(((x - cx + 9) % 3) - 1.5) * 0.9 + Math.abs(x - cx) * 0.12;
          const d = nx * nx + ny * ny;
          if (d > 1 || y > fringe) return 0;
          return pick(cols[i], lum(nx, ny, Math.sqrt(1 - d)) * 0.8 + (vn(x * 2.6, y * 0.6) - 0.5) * 0.22, X, Y);
        });
      });
      const happy = paid(i);
      for (const s of [-1, 1]) {
        const ex = cx + s * 2.8;
        if (happy) {
          seg(ex - 1.3, 50 + hop, ex, 48.8 + hop, 0.45, 0.45, K);
          seg(ex, 48.8 + hop, ex + 1.3, 50 + hop, 0.45, 0.45, K);
        } else {
          ell(ex, 49.4 + hop, 0.8, 1.2, K);
          dot(ex - 0.3, 48.9 + hop, W, 1);
        }
        ell(cx + s * 4.8, 52 + hop, 1.3, 0.8, blush);
      }
      if (happy) ell(cx, 53 + hop, 1.6, 1.1, lip);
      else seg(cx - 0.8, 53.2 + hop, cx + 0.8, 53.2 + hop, 0.4, 0.4, lip);
    }
    for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 2; k++) {
        const u = (t - 18 - k * 7) / 13;
        if (u < 0 || u > 1) continue;
        const sx = 26 + i * 8 + (i - 1) * gap, ex = 13 + i * 21;
        const x = sx + (ex - sx) * u, y = 28 + 15 * u - 6 * Math.sin(u * Math.PI);
        const w = [4.2, 3.6, 2.6, 3.6][(t + k) % 4];
        grp(() => {
          ell(x, y, w, 4, gold);
          ell(x, y, w * 0.72, 2.9, gold, () => -0.2);
          ell(x, y, w * 0.55, 2.2, gold, () => 0.08);
          if (w > 2.8) rect(x - 0.1, y - 1.2, 0.8, 2.6, gold[3]);
          dot(x - w * 0.4, y - 2, gold[19]);
        });
      }
    }
    for (let i = 0; i < 3; i++) {
      if (!paid(i)) continue;
      const cx = 19 + i * 21, cy = 37;
      grp(() => {
        ell(cx, cy, 5.6, 5.6, green);
        ell(cx, cy, 4.3, 4.3, green, () => -0.08);
        seg(cx - 3, cy, cx - 1, cy + 2, 0.9, 0.9, W);
        seg(cx - 1, cy + 2, cx + 3, cy - 2, 0.9, 0.9, W);
      });
      if (t < 42 + i * 5) sparkle(cx + 5, cy - 5, 1.6, green[14], W);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return split_bill_hi;
},
function(){
const soap_foam_net_hi = (() => {
  // 石けんの泡立てネット　12fps・48コマ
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

  const net1 = ramp("0c2660 143f86 1f66c0 3492e8 6cc0fa b6e6ff");
  const soap = ramp("8c3466 c2558a ee82a8 ffabc4 ffd6e0 fff0f4");
  const foam = ramp("8a9ccc 9fb8dc d3e4f8 eef6ff ffffff", 22);
  const rim = hex("#6a82b4"), W = hex("#ffffff");

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const rub = 5 * Math.sin(ph * 3);
    // 重なった網の輪（斜め格子の糸と波打つふち）
    const net = (cx, cy, rx, ry, front) => {
      shape(cx - rx - 4, cy - ry - 4, cx + rx + 4, cy + ry + 4, (x, y, X, Y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
        const edge = 1.02 + 0.09 * Math.abs(Math.sin(a * 7));
        if (d > edge || d < 0.56) return 0;
        if (front ? y < cy : y >= cy) return 0;
        const m1 = (((x + y * 1.2 + Math.sin(a * 5) * 0.8) % 2.8) + 2.8) % 2.8;
        const m2 = (((x - y * 1.2 - Math.sin(a * 6) * 0.8) % 2.8) + 2.8) % 2.8;
        const thread = m1 < 0.8 || m2 < 0.8;
        let v = 0.45 + (nx * -0.5 + ny * -0.6) * 0.28 + (d > 0.8 ? 0.08 : -0.12) + Math.sin(a * 14 + d * 6) * 0.08;
        if (d > edge - 0.07) v += 0.24;
        else if (thread) v += 0.26;
        else v -= 0.1;
        return pick(net1, v, X, Y);
      });
    };
    still("back", () => net(34, 45, 28, 15, false));
    still("bowl", () => ell(34, 45, 17, 8, net1, (x, y, X, Y) => ((X + Y) % 5 < 2 || (X - Y + 160) % 5 < 2 ? -0.18 : -0.4)));
    grp(() => {
      xf(-0.12 + rub * 0.012, 34, 40, rub, 0);
      ell(34, 41, 12, 7, soap, (x, y) => (vn(x * 0.5, y * 0.9) - 0.5) * 0.14);
      ell(34, 39, 8.4, 3.6, soap, () => 0.14);
      ell(34, 39.3, 5.6, 2.1, soap, (x, y, X, Y, nx, ny) => -0.2 + ny * 0.2);
      seg(28, 38.6, 32.4, 37.4, 0.5, 0.4, W);
      xf();
    });
    still("front", () => net(34, 45, 28, 15, true));
    // 育つ泡（大小の粒が重なる）
    const grow = 0.72 + 0.3 * (0.5 - 0.5 * Math.cos(ph));
    const list = [[34, 22, 9], [20, 31, 7.5], [48, 30, 8], [27, 18, 6], [42, 17, 6.5], [15, 40, 5],
      [53, 40, 5.5], [23, 51, 4.5], [45, 52, 5], [34, 12, 4.5]];
    list.forEach(([x, y, r], i) => {
      const rr = r * (grow + 0.05 * Math.sin(ph * 2 + i * 2));
      const yy = y + (1 - grow) * (36 - y) * 0.6;
      grp(() => {
        ell(x, yy, rr, rr * 0.9, foam, () => 0.12);
        for (let k = 0; k < 6; k++) {
          const a = k * 2.4 + i, q = rr * (0.3 + (k % 3) * 0.2);
          const bx = x + Math.cos(a) * q, by = yy + Math.sin(a) * q * 0.9, br = rr * (0.16 + (k % 2) * 0.1);
          ell(bx, by, br, br, foam, (lx, ly, X, Y, nx, ny) => ny * 0.18 + nx * 0.08 + 0.02);
          dot(bx - br * 0.35, by - br * 0.35, W, 1);
        }
        ell(x - rr * 0.4, yy - rr * 0.42, rr * 0.16, rr * 0.13, W);
      }, rim);
    });
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = [10, 57, 52][k] + Math.sin(p * 6) * 2, y = 28 - p * 20;
      puff(x, y, k === 1 ? 3 : 2.2, foam, net1[13]);
      glint(x - 1, y - 1, W, 2);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return soap_foam_net_hi;
},
function(){
const transform_ribbon_hi = (() => {
  // 変身の光リボン　12fps・48コマ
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

  const pink = ramp("701448 a8246c e8408e ff7cb4 ffc4de fff0f8");
  const aqua = ramp("104878 1c70b0 32acdf 74dcf8 ccf6ff f4feff");
  const gold = ramp("b86808 e89a10 ffd63a fff39c ffffff");
  const W = hex("#ffffff"), V = hex("#b48cf0"), Z1 = hex("#fff39c"), Y1 = hex("#ffd63a");

  function scene(f) {
    const t = (f + 33) % 48;
    const head = Math.min(1, (t + 10) / 30);
    const tail = t < 38 ? 0 : (t - 38) / 10;
    const next = t < 38 ? 0 : (t - 38) / 30;
    const spin = t * Math.PI / 10;
    const at = (u, k) => {
      const a = u * Math.PI * 3.6 + k * Math.PI - spin;
      const R = 23 - 13 * u;
      return [34 + R * Math.sin(a), 58 - 36 * u + 4 * Math.cos(a), Math.cos(a)];
    };
    const draw = front => {
      [pink, aqua].forEach((col, k) => {
        grp(() => {
          let prev = null;
          for (let u = 0; u < head; u += 0.011) {
            if (u < tail && u >= next) { prev = null; continue; }
            const lo = u < next ? 0 : tail, hi = u < next ? next : head;
            const [x, y, z] = at(u, k);
            if ((z >= 0) !== front) { prev = null; continue; }
            const w = 0.8 + 2.8 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - lo) / (hi - lo) * 0.85 + 0.08)));
            if (prev) {
              const [px, py, pw] = prev;
              poly([[px, py - pw - 0.5], [x + 0.3, y - w - 0.5], [x + 0.3, y + w + 0.5], [px, py + pw + 0.5]], (lx, ly, X, Y) => {
                const s = cl((ly - y) / (w + 0.5), -1, 1);
                // 帯の中央に走る光と筋
                let v = (front ? 0.5 + z * 0.12 : 0.22) - s * 0.16 + Math.sin(u * 30 - spin * 2) * 0.08;
                if (front && s < -0.55) v += 0.34;
                if (front && Math.abs(s - 0.15) < 0.16) v += 0.2;
                return pick(col, v, X, Y);
              });
            }
            prev = [x, y, w];
          }
        });
      });
    };
    draw(false);
    draw(true);
    for (let i = 0; i < 80; i++) {
      const a = i * Math.PI / 40 + spin * 0.3;
      if (i % 10 < 6) glint(34 + 22 * Math.cos(a), 60 + 4 * Math.sin(a), i % 20 < 10 ? pink[13] : aqua[10], i % 10 > 0 && i % 10 < 5 ? 3 : 2);
      if (i % 4 === 0) glint(34 + 17 * Math.cos(-a), 60 + 2.8 * Math.sin(-a), i % 8 ? pink[16] : aqua[15], 1);
    }
    const b = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 40 ? 1 : Math.max(0, (47 - t) / 7);
    const R = 4 + 8 * b + (t >= 30 && t < 40 && t % 4 < 2 ? 1 : 0);
    if (b > 0.05 || t >= 20) {
      const pts = r => {
        const p = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.46 : r;
          p.push([34 + Math.cos(a) * rr, 16 + Math.sin(a) * rr]);
        }
        return p;
      };
      grp(() => {
        // 星は稜線で面が分かれる
        poly(pts(R), (x, y, X, Y) => {
          const a = Math.atan2(y - 16, x - 34) + Math.PI / 2;
          const facet = ((a / (Math.PI / 5)) % 2 + 2) % 2 < 1 ? 0.14 : -0.1;
          const d = Math.hypot(x - 34, y - 16) / R;
          return pick(gold, 0.92 - d * 0.62 + facet - (y - 16) / R * 0.14, X, Y);
        });
        ell(33, 15, R * 0.16, R * 0.16, W);
      });
    }
    if (t >= 28 && t < 46) {
      const r = 8 + (t - 28) * 1.3;
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 + 0.3;
        const x = 34 + Math.cos(a) * r, y = 16 + Math.sin(a) * r * 0.75;
        if (x > 3 && x < 64 && y > 3 && y < 62) sparkle(x, y, i % 2 ? 1.2 : 2, [Y1, pink[13], aqua[10], V][i % 4], Z1);
      }
    }
    for (let k = 0; k < 5; k++) {
      const p = ((f + k * 10) % 24) / 24;
      if (p < 0.6) sparkle([10, 57, 14, 54, 49][k], [44, 36, 22, 52, 14][k] - p * 8, p < 0.3 ? 2.2 : 1.2, k % 2 ? aqua[9] : pink[8], W);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return transform_ribbon_hi;
},
function(){
const puffball_hi = (() => {
  // 煙を吐くホコリタケ　12fps・48コマ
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

  const cap1 = ramp("6a5660 8e7c78 b9a896 ded0b8 f4ecd8 fffcf0", 22);
  const moss = ramp("12301c 24542c 3c7e30 62a638 98cc4a c8ea6c e8fa9c");
  const hole = ramp("3c2418 6a4a30 8a6a3c bc9c5c dcc486");
  const spore = ramp("8a6a3c bc9c5c dcc486 f0e0ac fff6d4", 10);
  const water = ramp("1858a8 2f86d8 7cccf8 d0f0ff ffffff");
  const sE = hex("#bc9c5c"), sE2 = hex("#8a6a3c"), uC = hex("#2f86d8"), vC = hex("#7cccf8"), W = hex("#ffffff");
  const fuzz = (x, y) => (vn(x * 1.3, y * 1.3) - 0.5) * 0.55 + (vn(x * 3.4, y * 3.4) - 0.5) * 0.25;

  function mound(x, y, r, ry) {
    shape(x - r - 1, y - ry - 1, x + r + 1, y + ry + 1, (lx, ly, X, Y) => {
      const nx = (lx - x) / r, ny = (ly - y) / ry;
      const d = nx * nx + ny * ny + (vn(lx * 1.5, ly * 1.5) - 0.5) * 0.45;
      if (d > 1) return 0;
      return pick(moss, lum(nx, ny, Math.sqrt(Math.max(0, 1 - d))) * 0.85 + fuzz(lx, ly), X, Y);
    });
  }

  function scene(f) {
    const hit = f >= 14 && f < 20 ? [2, 2, 1, 1, -1, 0][f - 14] : 0;
    still("moss", () => {
      mound(34, 57, 29, 7);
      for (const [x, y, r] of [[9, 56, 5], [20, 54, 6], [33, 57, 7], [47, 55, 6], [58, 57, 5], [27, 60, 5], [41, 60, 5]]) mound(x, y, r, r * 0.65);
    });
    const shroom = (x, y, r, sq, h) => {
      grp(() => {
        ell(x, y + r * 0.75, r * 0.55, r * 0.5, cap1, (lx, ly) => (vn(lx * 2.4, ly * 0.4) - 0.5) * 0.2 - 0.16);
        const rx = r + sq * 0.5, ry = r * 0.94 - sq * 0.6;
        ell(x, y + sq, rx, ry, cap1, (lx, ly) => (vn(lx * 0.7, ly * 0.7) - 0.5) * 0.14 + 0.05);
        const top = y - r * 0.94 + sq * 1.6;
        // 表面の細かな突起
        for (let j = -4; j <= 4; j++) {
          for (let i = -4; i <= 4; i++) {
            const px = x + i * r * 0.22 + (j & 1) * r * 0.11, py = y + j * r * 0.19 + sq;
            const d = Math.hypot(px - x, (py - sq - y) * 1.08);
            if (d < r * 0.86 && py > top + 3.6) {
              dot(px, py, d < r * 0.5 && px < x + 2 ? cap1[12] : cap1[8], 2);
              dot(px - 0.4, py - 0.6, cap1[21], d < r * 0.6 ? 2 : 1);
            }
          }
        }
        ell(x, top + 2, h + 1.5, h * 0.55 + 1.1, hole, () => 0.18);
        ell(x, top + 2, h, h * 0.55, hole, (lx, ly) => (ly - top - 2) * 0.18 - 0.42);
      });
    };
    shroom(15, 46, 9, 0, 2);
    shroom(53, 47, 8.5, 0, 1.8);
    shroom(34, 40, 14, hit, 3.4);
    still("front", () => {
      for (const [x, y, r] of [[17, 58, 4], [30, 60, 4.5], [45, 59, 4.5]]) grp(() => mound(x, y, r, r * 0.65));
      for (let k = 0; k < 26; k++) {
        const x = 8 + h2(k, 3) * 52, y = 55 + h2(k, 7) * 7;
        seg(x, y, x + (h2(k, 9) - 0.5) * 2, y - 1.6, 0.3, 0.25, moss[15]);
      }
    });
    if (f < 14) {
      const y = 6 + f * f * 0.1;
      grp(() => {
        ell(34, y + 2, 2.7, 2.9, water);
        poly([[34, y - 4.4], [36.3, y + 1], [31.7, y + 1]], (x, py, X, Y) => pick(water, 0.66 - (x - 34) * 0.14, X, Y));
        dot(33, y + 1, W, 3);
      });
    } else if (f < 19) {
      const s = f - 13;
      for (const d of [-1, 1]) {
        puff(34 + d * (3 + s * 2), 27 - s * 2 + s * s * 0.3, 1.1, water, uC);
        glint(34 + d * (2 + s * 1.4), 28 - s * 2.6 + s * s * 0.3, vC);
      }
    }
    if (f >= 16) {
      for (let k = 0; k < 7; k++) {
        const p = (f - 16 - k * 3) / 18;
        if (p < 0 || p > 1) continue;
        const x = 34 + Math.sin(k * 2.4) * p * 13, y = 26 - p * 18;
        puff(x, y, 2 + Math.sin(p * Math.PI) * 3, spore, p < 0.7 ? sE : sE2);
      }
    }
    for (let k = 0; k < 22; k++) {
      const p = ((f + k * 11) % 48) / 48;
      glint(34 + Math.sin(k * 1.7) * (6 + p * 18), 24 - p * 17 + (k % 3) * 3, k % 2 ? sE : sE2, k % 3 ? 2 : 1);
    }
    for (const x of [15, 53]) {
      const p = ((f + x) % 24) / 24;
      if (p < 0.7) puff(x + p * 3, (x < 30 ? 36 : 37) - p * 9, 1 + p * 1.5, spore, sE);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return puffball_hi;
},
function(){
const reload_ring_hi = (() => {
  // 装填中の円形ゲージ　12fps・48コマ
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

  const idle = ramp("1a1a2e 28283e 44445e 6a6a88 9292b0");
  const lit = ramp("8c92b4 c8cce0 eef2ff ffffff");
  const grn = ramp("0c5428 16803c 34d064 a8ffb0 ffffff");
  const brass = ramp("5a2a08 8a4a14 c8821c f4bc34 ffe680 fffbd8");
  const copper = ramp("541c14 8c3420 cc5c2c ff9a58 ffd0a0");
  const W = hex("#ffffff"), P1 = hex("#ffe680"), H = hex("#a8ffb0"), G1 = hex("#34d064");

  function scene(f) {
    const t = (f + 20) % 48;
    const fill = Math.min(1, t / 30);
    const done = t >= 30 && t < 46;
    const flash = t === 30 || t === 31;
    // 溝と満ちる輪
    shape(5, 5, 63, 63, (x, y, X, Y) => {
      const dx = x - 34, dy = y - 34, r = Math.hypot(dx, dy);
      if (r > 28.6 || r < 20.2) return 0;
      const a = (Math.atan2(dx, -dy) / (Math.PI * 2) + 1) % 1;
      const s = (r - 24.4) / 4.2;
      const light = -(dx * 0.5 + dy * 0.7) / r;
      let v = 0.62 - s * s * 0.3 + light * s * 0.45 + light * 0.06;
      if (Math.abs(s + 0.35) < 0.16) v += 0.2;
      if (Math.abs(s) > 0.86) return pick(idle, 0.1 + light * s * 0.4 + 0.2, X, Y);
      if (done) return pick(grn, v + (flash ? 0.34 : 0.02), X, Y);
      if (t < 46 && a <= fill) return pick(lit, v + (a > fill - 0.03 ? 0.3 : 0), X, Y);
      return pick(idle, 0.42 + light * s * -0.3 - s * s * 0.1 + ((X + Y) % 4 < 2 ? 0.03 : -0.03), X, Y);
    });
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      seg(34 + Math.sin(a) * 25.6, 34 - Math.cos(a) * 25.6, 34 + Math.sin(a) * 27.6, 34 - Math.cos(a) * 27.6, 0.4, 0.4, done ? grn[3] : idle[2]);
    }
    still("hub", () => {
      ell(34, 34, 18.4, 18.4, idle, (x, y) => {
        const r = Math.hypot(x - 34, y - 34);
        return -0.22 + Math.sin(r * 3.2) * 0.035 + (r > 16.6 ? 0.18 * -((x - 34) * 0.5 + (y - 34) * 0.7) / r : 0);
      });
    });
    grp(() => {
      rect(25, 43, 19, 7, (x, y, X, Y) => pick(idle, y < 45 ? 0.84 - (x - 25) * 0.012 : 0.58 - (x - 25) * 0.014, X, Y));
      rect(28, 43, 13, 2, idle[1]);
    });
    let lift = -5;
    if (t >= 30 && t < 33) lift = -5 + (t - 29) * 3;
    else if (t >= 33 && t < 46) lift = t === 34 ? 3 : 4;
    grp(() => {
      const y = lift;
      poly([[28.6, 27 + y], [29.4, 23 + y], [31, 20 + y], [32.6, 18.2 + y], [34, 17.6 + y], [35.4, 18.2 + y], [37, 20 + y], [38.6, 23 + y], [39.4, 27 + y]], (x, py, X, Y) => {
        const u = (x - 34) / (2 + Math.max(0, py - y - 17) * 0.36);
        let v = lum(cl(u, -0.95, 0.95), -0.15, Math.sqrt(Math.max(0, 1 - u * u * 0.9)));
        if (Math.abs(u + 0.45) < 0.12) v += 0.22;
        return pick(copper, v, X, Y);
      });
      cyl(29, 27 + y, 11, 16, brass, (x, py) => (vn(x * 3, py * 0.3) - 0.5) * 0.08);
      rect(29, 26.8 + y, 11, 1.6, (x, py, X, Y) => pick(brass, py < 27.4 + y ? 0.1 : 0.8 - (x - 29) * 0.05, X, Y));
      rect(29, 39 + y, 11, 2, (x, py, X, Y) => pick(brass, 0.34 - (x - 29) * 0.02, X, Y));
      cyl(28, 41 + y, 13, 3, brass, (x, py) => py < 41.8 + y ? 0.14 : -0.06);
      seg(31, 30 + y, 31, 37 + y, 0.35, 0.35, W);
      dot(33, 21 + y, W, 2);
    });
    grp(() => {
      rect(24, 47, 21, 4, (x, y, X, Y) => pick(lit, y < 48 ? 0.45 - (x - 24) * 0.008 : 0.14 - (x - 24) * 0.008, X, Y));
      for (const x of [26, 42]) ell(x, 49, 0.9, 0.9, idle, () => 0.2);
    });
    if (t >= 32 && t < 37) {
      const s = t - 31;
      for (const d of [-1, 1]) {
        seg(34 + d * (11 + s), 45, 34 + d * (13 + s), 45 - s, 0.4, 0.3, P1);
        glint(34 + d * (10 + s), 49, W);
        glint(34 + d * (11 + s), 50, P1);
      }
    }
    if (done && !flash) {
      if (t % 8 < 5) sparkle(12, 13, 3, G1, H);
      if (t % 8 > 2) sparkle(56, 55, 2.4, G1, H);
    }
    if (!done && t > 1 && t < 30) {
      const a = fill * Math.PI * 2;
      sparkle(34 + Math.sin(a) * 24, 34 - Math.cos(a) * 24, 2.2, P1, W);
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return reload_ring_hi;
},
function(){
const lasso_loop_hi = (() => {
  // 牧童の投げ縄　12fps・48コマ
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

  const hemp = ramp("3c2410 6a4420 9a6c2c c99a44 e8c470 fbe8a8 fff6d0");
  const leather = ramp("2a1008 4a2418 7a3c24 a85a30 d08448 eca870");
  const red = ramp("6c1420 9c2028 c02c34 ee5048 ff8a70");
  const gold = hex("#c99a44"), W = hex("#ffffff"), m = hex("#b9a890");

  function scene(f) {
    const ph = f * Math.PI / 8;
    let cx = 34, cy = 20, rx = 26, ry = 12;
    if (f < 32) {
      cx += 2 * Math.cos(ph);
      cy += 2 * Math.sin(ph);
    } else {
      const u = f - 32;
      const fly = [[36, 23, 24, 12], [39, 27, 21, 13], [42, 31, 18, 13], [45, 34, 15, 12], [47, 36, 11, 9],
        [49, 37, 7, 6], [49, 37, 6, 5], [48, 37, 6, 5], [46, 34, 9, 7], [43, 30, 14, 9], [40, 26, 19, 10], [37, 23, 24, 11]];
      const k = u < 8 ? u : 8 + Math.floor((u - 8) / 2);
      [cx, cy, rx, ry] = fly[Math.min(11, k)];
    }
    // 三つ撚りの麻縄
    const rope = (pts, r, shift) => {
      let len = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1;
        const start = len;
        seg(x0, y0, x1, y1, r, r, (x, y, X, Y, t, v) => {
          const side = ((x - x0) * -dy + (y - y0) * dx) / d;
          const s = (((start + t * d - shift + side * 1.5) % 3.4) + 3.4) % 3.4;
          const strand = s < 0.75 ? -0.34 : s < 1.9 ? 0.14 : 0;
          return pick(hemp, v * 0.82 + 0.06 + strand + (h2(X, Y) - 0.5) * 0.08, X, Y);
        });
        len += d;
      }
    };
    const spin = f < 32 ? ph : ph * 0.5;
    const knot = f < 32 ? spin : Math.PI * 0.8;
    const kx = cx + rx * Math.cos(knot), ky = cy + ry * Math.sin(knot);
    const hx = 17, hy = 46;
    grp(() => {
      for (let k = 0; k < 3; k++) {
        const pts = [];
        for (let i = 0; i <= 28; i++) {
          const a = i * Math.PI / 14;
          pts.push([15 + k + (9 - k * 1.5) * Math.cos(a), 54 + k * 2 + (7 - k) * Math.sin(a)]);
        }
        grp(() => rope(pts, 1.15, f * 0.5));
      }
    });
    grp(() => {
      const mx = (hx + kx) / 2, my = (hy + ky) / 2 + 5, pts = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
        pts.push([a * hx + b * mx + c * kx, a * hy + b * (my + 2) + c * ky]);
      }
      rope(pts, 1.4, f * 2);
    });
    grp(() => {
      const pts = [];
      for (let i = 0; i <= 56; i++) {
        const a = i * Math.PI / 28;
        pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
      }
      rope(pts, 1.75, f * 2.5);
    });
    grp(() => {
      ell(kx, ky, 3.4, 3, hemp, (x, y) => Math.sin((x + y * 0.4) * 3) * 0.14);
      seg(kx - 2, ky - 1.6, kx + 1.6, ky + 2, 0.3, 0.3, hemp[4]);
    });
    // 革手袋の手と赤い袖
    grp(() => {
      still("arm", () => {
        seg(34, 61, 23, 51, 5.5, 4.5, red, (x, y) => {
          const check = ((x + y) % 4 + 4) % 4 < 1.2 || ((x - y) % 4 + 4) % 4 < 1.2;
          return check ? -0.2 : 0.02;
        });
        seg(24, 52, 20, 49, 4.6, 4.6, leather, () => -0.12);
        for (let k = 0; k < 4; k++) dot(21 + k * 1.2 + 1.6, 52.8 - k * 1.2 + 1.2, gold);
        ell(17.5, 47, 6.5, 5.5, leather, (x, y) => (vn(x * 1.6, y * 1.6) - 0.5) * 0.16);
        for (let k = 0; k < 3; k++) grp(() => seg(12.6 + k * 0.5, 43.6 + k * 3, 18, 45 + k * 3, 1.3, 1.4, leather, () => 0.08));
        grp(() => seg(18, 43, 23, 46.4, 1.7, 1.5, leather, () => 0.16));
      });
    });
    if (f >= 37 && f < 41) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.5, r = 9 + (f - 37);
        sparkle(49 + Math.cos(a) * r, 37 + Math.sin(a) * r, 1.4, gold, W);
      }
    }
    if (f < 32) {
      for (let k = 0; k < 28; k++) {
        const a = spin - 0.5 - k * 0.03;
        if (k % 10 < 7) glint(cx + (rx + 3) * Math.cos(a), cy + (ry + 4) * Math.sin(a), m, k < 12 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    return run(frame);
  };
})();
return lasso_loop_hi;
}
]);
