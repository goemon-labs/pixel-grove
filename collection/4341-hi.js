window.pixelBatch("4341-hi",[
function(){
const prosthetic_blade_leg_hi = (() => {
  // 義足　12fps・48コマ
  const S = 76, OX = 3, OY = 6, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const skin = ramp("8a4a3a b8745a d9966c f2b48c ffd5b0 ffeada");
  const jersey = ramp("101a40 1c2c5e 2a52a0 3b87d4 6cc4ee");
  const carbon = ramp("0e0a12 17121f 2b2438 453a5a 6a5c82 a89cc0");
  const steel = ramp("241f36 3a3550 68678a 9a9fbc cdd4e8 ffffff");
  const sole = ramp("6e1c0c b03a14 ee6a1a ffa030 ffd070");
  const speed = ramp("2a52a0 3b87d4 6cc4ee c6f0ff ffffff");
  // 綾織りの炭素繊維
  const twill = (u, w) => {
    const i = floor(u / 1.15), j = floor(w / 1.15);
    return ((i + j) & 3) < 2 ? ((i & 1) ? 0.1 : 0.04) : ((j & 1) ? -0.08 : -0.02);
  };
  const upper = layer(() => {
    part(() => seg(34, 12, 33, 15, 8.5, 9.5, skin));
    part(() => {
      box(22, 8, 25, 5.4, (v, u, w, x, y) => tone(jersey, 0.86 - (u - 22) / 34 - (w > 12 ? 0.18 : 0), x, y), 1.4);
      for (let x = 23; x < 46; x += 1.6) line(x, 11.6, x, 12.6, 0.45, jersey[x < 34 ? 21 : 10]);
    });
    part(() => {
      poly([[23, 13], [44, 13], [40, 28], [28, 28]], (v, u, w, x, y) => {
        const q = (u - 23 - (w - 13) * 0.3) / (21 - (w - 13) * 0.6);
        const shine = abs(q - 0.3) < 0.07 ? 0.34 : abs(q - 0.4) < 0.04 ? 0.2 : 0;
        return tone(carbon, 0.56 - q * 0.36 + shine + twill(u, w), x, y);
      });
      path([[29, 15], [31, 25]], 0.55, carbon[20]);
      box(26, 16, 15, 2.2, sole[5], 0.3);
      box(26.4, 16, 14.2, 1.1, hex("ec3d3c"), 0.2);
    });
    part(() => {
      box(30, 28, 9.4, 4.4, (v, u, w, x, y) => {
        const q = (u - 29.5) / 9.4;
        return tone(steel, q < 0.2 ? 0.8 : q < 0.36 ? 1 : q < 0.62 ? 0.64 : q < 0.82 ? 0.34 : 0.52, x, y);
      });
      line(30, 30, 39, 30, 0.45, steel[5]);
    });
    part(() => {
      ell(34, 34, 5.5, 4, steel);
      for (const x of [31, 37]) { dot(x, 33.6, 0.75, steel[3]); dot(x - 0.2, 33.4, 0.35, steel[22]); }
    });
  });
  function blade(sq, up) {
    const pts = [[34, 36 + sq - up], [39 + sq * 0.6, 38.6 + sq - up], [42 + sq * 0.6, 41 + sq - up], [45 + sq, 46 - up + R(sq * 0.5)], [43 + sq * 0.8, 50 - up], [39 + sq * 0.6, 53 - up], [34, 56.6 - up], [28, 59 - up], [22, 60.2 - up], [16, 60 - up]];
    part(() => {
      chain(pts, 4.2, 2.4, (v, u, w, x, y, a, b) => {
        let k = v * 0.62 + 0.04 + twill(a, b * 4);
        if (b > 0.3 && b < 0.56) k += 0.36;
        if (abs(b) > 0.82) k -= 0.12;
        return tone(carbon, k, x, y);
      });
      for (let k = 0; k < 6; k++) {
        const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
        line(x0 - 1.2, y0 - 0.8, x1 - 1.2, y1 - 0.8, 0.45, carbon[19]);
      }
    });
    part(() => {
      chain([[14, 62 - up], [20, 62 - up], [27, 61 - up]], 1.4, 1.4, sole);
      for (let x = 15; x < 28; x += 2.2) seg(x, 62.6 - up, x - 0.5, 64 - up, 0.55, 0.3, sole[7]);
    });
    part(() => {
      ell(35, 39 + sq - up, 2.4, 2.4, steel);
      line(33.8, 39 + sq - up, 36.2, 39 + sq - up, 0.45, steel[3]);
      line(35, 37.8 + sq - up, 35, 40.2 + sq - up, 0.45, steel[3]);
    });
  }

  function scene(t, ph) {
    const b = max(0, sin(ph * 2));
    const up = R(max(0, -sin(ph * 2)) * 4 * 2) / 2;
    const sq = R(b * 5 * 2) / 2;
    for (const [y, len, off, c] of [[46, 12, 0, 13], [52, 15, 5, 17], [58, 9, 10, 13], [39, 8, 3, 9]]) {
      const x = 47 + ((t + off) % 12) / 2;
      streak(x, y, x + len - 2, y, speed[c]);
      streak(x, y + 0.45, x + (len - 2) * 0.6, y + 0.45, speed[c - 4]);
      streak(x + 3, y + 1.5, x + len - 5, y + 1.5, speed[7]);
    }
    for (const [y, len, off] of [[50, 8, 2], [56, 6, 8]]) {
      const x = 4 + ((t + off) % 12) / 2;
      streak(x, y, x + len, y, speed[13]);
      streak(x + len * 0.4, y + 0.45, x + len, y + 0.45, speed[9]);
    }
    put(upper, 0, sq - up);
    put(cache(sq + "_" + up, () => blade(sq, up)));
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return prosthetic_blade_leg_hi;
},
function(){
const medicated_patch_hi = (() => {
  // 湿布　12fps・48コマ
  const S = 71, OX = 2, OY = 4, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const paper = ramp("8a7450 b4a070 d8c09a f4e4c0 fff8e4 ffffff");
  const fabric = ramp("68678a 9a9fbc cdd4e8 e8ecfa f8faff ffffff");
  const gel = ramp("1c4a80 2a6aa8 3b87d4 6cc4ee a8e4fa d8f6ff ffffff");
  const sheet = layer(() => {
    part(() => {
      poly([[5, 36], [42, 22], [62, 45], [25, 61]], (v, u, w, x, y) => {
        let k = (w > 52 ? 0.48 : 0.72) - (u - 5) / 300 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.14;
        return tone(paper, k, x, y);
      });
      path([[8, 37], [42, 24]], 0.7, paper[23]);
      path([[5.4, 36.6], [25, 60], [61, 45.4]], 0.7, paper[8]);
      for (let k = 0; k < 4; k++) line(33 + k * 6, 51 - k * 2, 37 + k * 6, 54 - k * 2, 0.55, paper[9]);
    });
    part(() => poly([[7, 36], [31, 27], [50, 46], [25, 57]], fabric[7]));
    part(() => {
      poly([[7, 34], [31, 25], [50, 44], [25, 55]], (v, u, w, x, y) => {
        const i = (u * 0.93 - w * 0.37), j = (u * 0.66 + w * 0.75);
        let k = 0.9 - (u + w - 40) / 180;
        if (abs((i % 2.6 + 2.6) % 2.6 - 1.3) < 0.38 && abs((j % 2.6) - 1.3) < 0.38) k -= 0.2;
        return tone(fabric, k + (h2(x, y) - 0.5) * 0.06, x, y);
      });
      path([[8, 34.2], [31, 25.6], [49, 43.6]], 0.45, fabric[23]);
    });
  });
  const flap = layer(() => {
    part(() => {
      poly([[24, 28], [28, 14], [32, 9], [38, 6], [48, 12], [57, 22], [55, 29], [52, 33], [43, 40]], (v, u, w, x, y) => {
        const d = u - w;
        let k = d < 8 ? 0.42 : d < 16 ? 0.56 : d < 22 ? 0.72 : 0.56;
        k += (vn(x * 0.12, y * 0.12) - 0.5) * 0.2 + (abs(d - 27) < 1.5 ? 0.14 : 0);
        return tone(gel, k, x, y);
      });
      for (let k = 0; k < 26; k++) {
        const x = 30 + h2(k, 1) * 22, y = 14 + h2(k, 2) * 20;
        dot(x, y, 0.35, gel[18]);
        dot(x + 0.4, y + 0.4, 0.25, gel[7]);
      }
      path([[29, 17], [33, 11], [38, 9]], 0.7, gel[20]);
      path([[25, 28.4], [43, 39.4]], 0.8, gel[5]);
    });
    part(() => chain([[38, 6], [43.6, 9.6], [48, 14], [53, 17.6], [57, 22]], 2, 2, (v, u, w, x, y) => tone(fabric, v * 0.8 + 0.2, x, y)));
  });
  function crystal(cx, cy) {
    for (let k = 0; k < 6; k++) {
      const a = k * PI / 3 + PI / 2, ex = cos(a), ey = sin(a);
      line(cx, cy, cx + ex * 5, cy + ey * 5, 0.7, gel[13]);
      for (const s of [-1, 1]) line(cx + ex * 2.8, cy + ey * 2.8, cx + cos(a + s * 0.8) * 1.8 + ex * 2.8, cy + sin(a + s * 0.8) * 1.8 + ey * 2.8, 0.5, gel[11]);
    }
    dot(cx, cy, 1.1, gel[20]);
    dot(cx, cy, 0.45, gel[23]);
  }

  function scene(t, ph) {
    const lift = R(sin(ph) * 2 * 2) / 2;
    put(sheet);
    put(flap, 0, lift);
    part(() => {
      const u = (t % 24) * 1.2;
      for (let k = 0; k < 14; k++) {
        const x = 28 + u + k * 0.45, y = 17 + lift + k * 1.05;
        if (x < 52 && y < 34 && x - y + lift > 6) { dot(x, y, 0.55, gel[23]); dot(x + 1.2, y, 0.45, gel[18]); }
      }
    });
    spark(45, 25 + lift, t % 16 < 8 ? 2.2 : 3.2, hex("a8e4fa"));
    part(() => {
      for (const [bx, by, off] of [[9, 24, 0], [16, 20, 8], [55, 12, 16]]) {
        const rise = ((t + off) % 24) / 4;
        const pts = [];
        for (let k = 0; k < 13; k++) {
          const y = by - rise - k + 4;
          if (y > 2) pts.push([bx + sin(k * 0.6 + ph * 3 + off) * 2, y]);
        }
        path(pts, 1.1, gel[10]);
        path(pts.slice(0, 9), 0.45, gel[18]);
      }
    });
    part(() => crystal(56, R((52 + sin(ph * 2) * 2) * 2) / 2));
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return medicated_patch_hi;
},
function(){
const pompadour_hair_hi = (() => {
  // リーゼント頭　12fps・48コマ
  const S = 74, OX = 2, OY = 4, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const skin = ramp("8a4a3a b8745a d9966c f2b48c ffd5b0 ffeada");
  const hairC = ramp("08060c 17121f 2b2438 453a5a 6a5c82 9a9fc8 e4e9ff");
  const jacket = ramp("0e0a12 17121f 2b2438 453a5a 6a5c82");
  const skinM = (v, u, w, x, y) => tone(skin, v * 0.62 + 0.34, x, y);
  // 毛流れに沿った細い筋とつや
  const flow = (v, a, b, x, y) => {
    const strand = vn(b * 7.5, a * 0.14);
    let k = v * 0.5 - 0.02 + (strand - 0.5) * 0.3;
    const gloss = max(0, 1 - abs(b + 0.42) / 0.3);
    if (strand > 0.42) k += gloss * 0.5;
    return tone(hairC, k, x, y);
  };
  const lower = layer(() => {
    part(() => seg(43, 44, 45, 55, 7.5, 8, skinM));
    part(() => {
      poly([[24, 63], [30, 55], [39, 52], [45, 56], [53, 51], [60, 55], [63, 63]], (v, u, w, x, y) => tone(jacket, (u < 33 ? 0.72 : u > 52 ? 0.24 : 0.46) - (w - 52) / 50 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.16, x, y));
      path([[37, 54], [45, 58], [53, 53]], 0.8, jacket[20]);
      path([[31, 57], [29, 63]], 0.45, jacket[3]);
      path([[55, 56], [56, 63]], 0.45, jacket[3]);
    });
    part(() => {
      ell(33, 37, 12, 13, skinM);
      seg(23, 38, 20, 40, 2, 1.4, skinM);
    });
    path([[24, 34.6], [26, 33.2], [29, 33]], 1.1, hairC[3]);
    ell(25, 36.6, 1, 1.4, hairC[2]);
    dot(24.6, 36, 0.35, hex("ffffff"));
    path([[23.6, 45], [25.6, 45.6], [27.6, 45]], 0.55, hex("8a3a3a"));
    ell(28, 41, 2.2, 1.3, hex("ffa08c"));
  });
  const back = layer(() => {
    part(() => {
      const m = (v, u, w, x, y) => flow(v, Math.atan2(w - 31, u - 43) * 14, (hypot(u - 43, w - 31) / 17) * 1.6 - 1, x, y);
      ell(43, 31, 17, 17, m);
      poly([[33, 22], [42, 34], [40, 44], [50, 48], [57, 42], [58, 30]], (v, u, w, x, y) => m(0.55 - (w - 30) / 50, u, w, x, y));
      poly([[33, 28], [38, 30], [37, 40], [34, 39]], (v, u, w, x, y) => flow(0.5, w, (u - 35.5) / 3, x, y));
    });
    for (const [x0, y0] of [[44, 22], [48, 28], [50, 35]]) path([[x0 - 8, y0 - 3], [x0 - 2, y0 - 1.6], [x0 + 3, y0], [x0 + 5.6, y0 + 4], [x0 + 7, y0 + 9]], 0.55, hairC[13]);
    part(() => {
      ell(41, 39, 4, 5.5, skinM);
      path([[41, 35.6], [39.4, 37.4], [39.8, 40], [41.6, 41.6]], 0.7, skin[6]);
      dot(41.4, 43, 0.45, hex("ffcb3d"));
    });
  });
  function quiff(b) {
    part(() => {
      chain([[45, 21], [39, 18 + b * 0.2], [33, 16 + b * 0.4], [26, 14.4 + b * 0.8], [20, 14 + b]], 10, 10, (v, u, w, x, y, a, s) => flow(v, a, s, x, y));
      ell(17, 18 + b, 11, 10, (v, u, w, x, y) => flow(v, Math.atan2(w - 20 - b, u - 20) * 12, hypot(u - 19, w - 20 - b) / 6 - 1.4, x, y));
    });
    part(() => chain([[50, 17], [44, 12 + b * 0.2], [36, 9 + b * 0.5], [28, 8 + b * 0.8], [21, 8 + b], [15, 9.6 + b], [11, 13 + b], [9.4, 17 + b], [10, 21 + b], [12.6, 24.4 + b], [16, 25 + b], [19, 24.4 + b], [21, 22 + b]], 2.6, 1.6, (v, u, w, x, y, a, s) => tone(hairC, v * 0.62 + (abs(s + 0.4) < 0.24 ? 0.34 : 0) + (vn(s * 6, a * 0.2) - 0.5) * 0.2, x, y)));
    path([[45, 25], [37, 23.4 + b * 0.3], [30, 23 + b * 0.6], [22, 26 + b]], 0.55, hairC[15]);
    path([[44, 19], [37, 16.4 + b * 0.3], [30, 15 + b * 0.6], [23, 14.6 + b * 0.8], [18, 15 + b], [15, 19 + b]], 0.55, hairC[16]);
    path([[22, 9 + b], [28, 8.4 + b * 0.8], [33, 9 + b * 0.5]], 0.6, hairC[21]);
    path([[16, 11.2 + b], [20, 9.8 + b]], 0.7, hairC[23]);
  }
  const stars = [[24, 8], [40, 14], [13, 17], [52, 26]];

  function scene(t, ph) {
    const b = R(sin(ph * 2) * 2 * 2) / 2;
    put(lower);
    put(back);
    put(cache("q" + b, () => quiff(b)));
    const n = floor(t / 12), k = t % 12;
    const r = k < 3 ? k + 1 : k > 8 ? 12 - k : 4;
    spark(stars[n][0], stars[n][1] + (n < 3 ? b : 0), r, hex("a8b0e8"));
    spark(stars[(n + 2) % 4][0], stars[(n + 2) % 4][1], 0.6, hex("cdd4ff"));
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return pompadour_hair_hi;
},
function(){
const pointed_elf_ear_hi = (() => {
  // とがった長い耳　12fps・48コマ
  const S = 75, OX = 5, OY = 5, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const skin = ramp("8a4a3a b8745a d9966c f2b48c ffd5b0 ffeada fff6ee");
  const gold = ramp("6e3a0c a86a14 cf8d1e ffcb3d ffe878 fffad0");
  const gem = ramp("101a40 1c2c5e 2a52a0 3b87d4 6cc4ee c6f0ff ffffff");
  const lock = (v, u, w, x, y, a, b) => {
    const s = vn(b * 5.5, a * 0.1);
    let k = v * 0.66 + 0.08 + (s - 0.5) * 0.5;
    if (abs(b + 0.3) < 0.2 && s > 0.45) k += 0.24;
    return tone(gold, k, x, y);
  };
  const backHair = sw => chain([[18, 8], [13, 12], [10, 18], [8.6, 26], [9, 34], [10.4, 42], [13, 48], [11 + sw * 0.6, 55], [8 + sw, 61]], 6, 1.5, lock);
  const ear = tw => {
    part(() => {
      poly([[20, 28], [29, 23], [38, 19], [50, 12 - tw], [61, 5 - tw], [55, 19 - tw], [49, 29], [43, 37], [38, 46], [34, 52], [27, 53], [22, 48], [18, 38]], (v, u, w, x, y) => {
        let k = 0.72 - (u + w - 68) / 100;
        if (u + w < 55) k += 0.14;
        if (w > 46) k -= 0.18;
        const flush = max(0, 1 - hypot(u - 55, w - 10) / 13);
        if (flush > 0.25 && ((x + y) & 1)) return tone(ramp("d9766c f29a8c ffc4b0"), flush, x, y);
        return tone(skin, k + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
      });
      chain([[23, 33], [25.6, 29.6], [30, 27], [36, 24.6], [41, 23], [47, 19 - tw * 0.6], [52, 15 - tw]], 1.6, 1, (v, u, w, x, y) => tone(skin, v * 0.6 + 0.3, x, y));
      poly([[27, 34], [33, 29], [45, 24], [49, 19 - tw], [47, 27], [40, 35], [36, 43], [31, 41]], (v, u, w, x, y) => tone(skin, 0.18 + (u + w - 60) / 46, x, y));
      chain([[28, 34], [31, 32.4], [34, 32], [36, 34], [36, 37], [35, 41], [33, 44]], 1.7, 1.2, (v, u, w, x, y) => tone(skin, v * 0.7 + 0.2, x, y));
      chain([[24, 38], [24.6, 41], [26, 44], [30, 47]], 1.5, 1.5, (v, u, w, x, y) => tone(skin, v * 0.55 + 0.4, x, y));
      path([[33, 30], [38, 27], [43, 25]], 0.55, skin[5]);
    });
  };
  const frontHair = layer(() => {
    part(() => chain([[9, 6], [14, 7], [18, 10], [20, 16], [19, 22], [16, 28], [15, 34], [16.4, 40], [19, 45], [18.6, 51], [16, 56]], 5.5, 1, lock));
    part(() => chain([[9, 8], [7, 15], [6, 22], [7, 28], [7.6, 34]], 3.5, 1, lock));
    path([[11, 8], [15, 10.6], [17, 14], [17.4, 20], [16, 26]], 0.55, gold[23]);
    path([[9, 14], [8.6, 22], [10, 28]], 0.45, gold[5]);
  });
  function earring(sw) {
    const ex = 30 + sw, ey = 61;
    part(() => {
      for (let k = 0; k <= 16; k++) {
        const a = k * PI / 8;
        dot(29 + cos(a) * 2, 52 + sin(a) * 2.5, 0.6, gold[sin(a) + cos(a) < -0.4 ? 21 : 13]);
      }
      line(29, 54, ex, ey - 6.5, 0.55, gold[13]);
      ell((29 + ex) / 2, (54 + ey - 6.5) / 2, 0.8, 0.8, gold);
    });
    part(() => {
      const L = [ex - 6, ey - 2], T = [ex, ey - 7], Rr = [ex + 6, ey - 2], B = [ex, ey + 3], C = [ex, ey - 2];
      const facet = (pts, k) => poly(pts, (v, u, w, x, y) => tone(gem, k + (v - 0.5) * 0.3, x, y));
      facet([L, T, C], 0.74); facet([T, Rr, C], 0.56); facet([L, C, B], 0.46); facet([C, Rr, B], 0.26);
      poly([[ex - 2.6, ey - 2], [ex, ey - 4.2], [ex + 2.6, ey - 2], [ex, ey + 0.2]], (v, u, w, x, y) => tone(gem, 0.9 - (u - ex + 2.6) / 9 - (w - ey + 4) / 12, x, y));
      line(ex - 3.4, ey - 3, ex - 1, ey - 5.2, 0.7, gem[23]);
      for (const [x, y] of [T, L, Rr, B]) dot(x, y, 0.55, gold[17]);
    });
  }

  function scene(t, ph) {
    const c = t % 24;
    const tw = c === 6 || c === 9 ? 2 : c === 7 || c === 8 ? 4 : c === 10 ? 1 : 0;
    const sw = R(sin(ph * 2) * 3);
    put(cache("h" + sw, () => backHair(sw)));
    put(cache("e" + tw, () => ear(tw)));
    put(frontHair);
    put(cache("r" + sw, () => earring(sw)));
    if (t % 16 < 8) spark(30 + sw + 7, 55, t % 16 < 4 ? 1.2 : 2.2, hex("6cc4ee"));
    spark(52, 38, c < 12 ? 1.2 : 2.2);
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return pointed_elf_ear_hi;
},
function(){
const fox_shadow_hand_hi = (() => {
  // 手影絵のキツネ　12fps・48コマ
  const S = 74, OX = 5, OY = 6, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const skin = ramp("8a4a3a b8745a d9966c f2b48c ffd5b0 ffeada fff6ee");
  const shadowC = ramp("2b2438 453a5a 564a70 6a5c82");
  const sleeve = ramp("101a40 1c2c5e 2a52a0 3b87d4 6cc4ee c6f0ff");
  const flesh = (v, u, w, x, y) => tone(skin, v * 0.7 + 0.24 + (vn(x * 0.25, y * 0.25) - 0.5) * 0.08, x, y);
  // 壁に落ちる影（平らで、縁に向かってわずかに薄い）
  const flat = (v, u, w, x, y) => tone(shadowC, 0.5 - v * 0.34 + (((x + y) & 1) ? 0.04 : 0), x, y);
  function shadow(open) {
    part(() => {
      const s = (x0, y0, x1, y1, r0, r1) => seg(x0 - 3, y0 - 2, x1 - 3, y1 - 2, r0, r1, flat);
      s(24, 24, 36, 38, 9, 10);
      s(24, 22, 8, 27, 6, 2.5);
      s(24, 30, 10, 34 + open * 1.4, 4, 2);
      s(22, 20, 15, 4, 4.5, 1);
      s(33, 21, 39, 3, 5, 1);
      s(34, 36, 40, 46, 8, 8);
      ell(20.6, 19.4, 1.8, 1.1, hex("fff09a"), -0.3);
      line(20.8, 18.6, 20.4, 20.2, 0.5, shadowC[0]);
    });
  }
  // 指。節のしわと爪を付ける
  function finger(pts, r0, r1, joints, nail) {
    part(() => {
      chain(pts, r0, r1, flesh);
      for (const [x, y, dx, dy] of joints) {
        path([[x - dx, y - dy], [x, y + 0.3], [x + dx, y + dy]], 0.45, skin[7]);
        path([[x - dx * 0.6, y - dy * 0.6 + 1], [x + dx * 0.6, y + dy * 0.6 + 1]], 0.4, skin[19]);
      }
      if (nail) {
        ell(nail[0], nail[1], nail[2], nail[3], ramp("d9766c f29a9c ffc4c0 ffeae8"), nail[4]);
      }
    });
  }
  const arm = layer(() => {
    part(() => seg(48, 47, 53, 54, 7, 7, flesh));
    part(() => {
      poly([[43, 56], [56, 43], [60, 49], [59, 59], [48, 59]], (v, u, w, x, y) => {
        const d = u + w;
        const rib = (u - w + 100) % 3 < 1 ? -0.12 : 0.04;
        return tone(sleeve, (d < 103 ? 0.78 : d < 109 ? 0.56 : 0.36) + rib, x, y);
      });
      path([[43.6, 55.6], [55.6, 43.6]], 0.9, sleeve[21]);
    });
    finger([[46, 37], [47.6, 31], [50, 24], [52, 13]], 3.2, 2.4, [[48.4, 29, 2.2, 0.6], [50.4, 21.6, 2, 0.5]], [51.9, 14, 1.2, 2.2, 0.15]);
  });
  function hand(open) {
    finger([[45, 48], [39, 48.6 + open * 0.3], [32, 48 + open * 0.5], [25, 45.6 + open * 0.8], [19, 42 + open]], 4.5, 2.8, [[32, 48 + open * 0.5, 0.7, 3]], [19.6, 41 + open, 2.2, 1.2, 0.5]);
    finger([[42, 39], [36, 39.8], [30, 40], [23, 40 + open * 0.3], [17, 39 + open * 0.6]], 4, 2.6, [[28, 40 + open * 0.15, 0.3, 2.8]]);
    part(() => {
      ell(43, 40, 10, 11, flesh);
      path([[37, 45], [42, 47], [48, 45]], 0.45, skin[7]);
      path([[45, 34], [49, 37], [50, 42]], 0.45, skin[20]);
    });
    finger([[43, 33], [37, 31], [30, 31], [23, 33], [16, 36]], 4.6, 2.8, [[29, 31.2, 0.4, 3.2], [22, 33.2, 0.7, 2.8]]);
    finger([[39, 34], [36.4, 29], [34, 23], [32.6, 17], [32, 11]], 4, 2.5, [[34.6, 23, 2.6, -0.8], [33, 17, 2.2, -0.5]], [32.1, 12, 1.2, 2.2, -0.15]);
  }

  function scene(t, ph) {
    const open = R((1 - cos(ph * 3)) * 3);
    put(cache("s" + open, () => shadow(open)), 0, 0, false);
    put(arm);
    put(cache("h" + open, () => hand(open)));
    if (open < 2) spark(12, 39, 1.3);
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return fox_shadow_hand_hi;
},
function(){
const wave_machine_hi = (() => {
  // 波動実験機　12fps・48コマ
  const S = 75, OX = 3, OY = 1, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const steel = ramp("241f36 4a4666 68678a 9a9fbc cdd4e8 eef1fc ffffff");
  const wood = ramp("220f0c 4a2418 733828 a0542c cc7c3e eeb066 ffd898");
  const balls = ["4a0818 8a1024 c42030 ec3d3c ff7a62 ffd0c0", "6e1c0c b03a14 ee6a1a ffa030 ffd070 fff4d0", "6e3a0c a86a14 e0a020 ffcb3d ffe878 fffad0",
    "0c2a20 1f5e3e 2f8a4a 55b84e a4e06a e2f7a8", "101a40 1c2c5e 2a52a0 3b87d4 6cc4ee d8f6ff", "4a1438 8a2a60 c84a8a f070b0 ffb0d4 ffe8f2"].map(ramp);
  const rod = (v, u, w, x, y, a, b) => tone(steel, b < -0.45 ? 0.5 : b < 0.1 ? 0.92 : 0.36, x, y);
  const stand = layer(() => {
    part(() => {
      for (const x of [5, 60]) {
        box(x, 32, 3.4, 27, (v, u, w, px, py) => {
          const q = (u - x + 0.5) / 3.4;
          return tone(steel, (q < 0.22 ? 0.62 : q < 0.45 ? 0.96 : q < 0.7 ? 0.6 : 0.3) - (x > 30 ? 0.06 : 0), px, py);
        });
        box(x - 1, 55.6, 5.4, 2.8, steel[9]);
      }
    });
    part(() => box(4, 58, 60, 5.4, (v, u, w, x, y) => {
      let k = w < 58.6 ? 0.88 : w > 61.4 ? 0.14 : 0.56;
      k += sin(w * 3.4 + vn(u * 0.18, w) * 6) > 0.62 ? -0.14 : 0.03;
      return tone(wood, k, x, y);
    }, 1));
    for (const x of [7.5, 60]) { dot(x, 60.4, 0.8, steel[14]); line(x - 0.6, 60.4, x + 0.6, 60.4, 0.35, steel[3]); }
  });
  const axle = layer(() => {
    chain([[5, 33], [63, 33]], 2, 2, steel);
    for (const x of [5.4, 62.6]) { ell(x, 33, 2.6, 2.6, wood); dot(x, 33, 0.9, steel[18]); }
  });

  function scene(t, ph) {
    put(stand);
    put(axle);
    for (let i = 0; i < 9; i++) {
      const a = ph * 2 - i * 0.72;
      const x = 9 + i * 6, y = R((31 + sin(a) * 18) * 2) / 2;
      part(() => {
        chain([[x + 2, 33], [x, y]], 0.85, 0.85, rod);
        ell(x + 2, 33, 1.3, 1.6, steel);
        dot(x + 2, 33, 0.45, steel[2]);
      });
      put(cache("b" + i % 6, () => {
        const r = balls[i % 6];
        ell(30, 30, 3.6, 3.6, (v, u, w, px, py, a2, b2) => tone(r, v * 0.94 + (a2 > 0.25 && b2 > 0.45 ? 0.2 : 0), px, py));
        ell(28.7, 28.4, 0.8, 0.65, hex("ffffff"), -0.6);
        dot(30.3, 27.5, 0.28, r[22]);
      }), x - 30, y - 30);
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return wave_machine_hi;
},
function(){
const insect_specimen_box_hi = (() => {
  // 昆虫標本箱　12fps・48コマ
  const S = 69, OX = 0, OY = 0, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const wood = ramp("220f0c 4a2418 733828 a0542c cc7c3e eeb066 ffd898");
  const linen = ramp("8a7450 b4a070 d8c09a f4e4c0 fff8e4 fffdf6");
  const blue = ramp("101a40 1c2c5e 2a52a0 3b87d4 6cc4ee c6f0ff");
  const beetle = ramp("06201a 0f4a32 1f7a48 3ab868 7ae090 d8ffd0");
  const wing = ramp("5a9aa8 8cc4d8 b8e4f4 dff2fc ffffff");
  const dark = ramp("08060c 17121f 2b2438 453a5a 6a5c82");
  const gold = ramp("6e3a0c a86a14 e0a020 ffcb3d ffe878 fffad0");
  const steel = ramp("4a4666 8a8fb0 cdd4e8 ffffff");
  const grain = (k, hz) => (v, u, w, x, y) => {
    const p = hz ? w : u, q = hz ? u : w;
    return tone(wood, k + (v - 0.55) * 0.5 + (sin(p * 3.4 + vn(q * 0.16, p * 0.5) * 8) > 0.55 ? -0.13 : 0.03) + (h2(x, y) - 0.5) * 0.05, x, y);
  };
  const box1 = layer(() => {
    part(() => {
      poly([[4.5, 8.5], [62.5, 8.5], [57.5, 13.5], [9.5, 13.5]], grain(0.76, true));
      poly([[4.5, 8.5], [9.5, 13.5], [9.5, 54.5], [4.5, 59.5]], grain(0.62, false));
      poly([[62.5, 8.5], [62.5, 59.5], [57.5, 54.5], [57.5, 13.5]], grain(0.36, false));
      poly([[4.5, 59.5], [9.5, 54.5], [57.5, 54.5], [62.5, 59.5]], grain(0.28, true));
    });
    part(() => area(9.5, 13.5, 57.5, 54.5, (u, w, x, y) => {
      if (u < 9.5 || u > 57.5 || w < 13.5 || w > 54.5) return 0;
      let k = 0.76 - (w - 14) / 260 + (((x & 2) ^ (y & 2)) ? 0.035 : -0.02) + (h2(x, y) - 0.5) * 0.08;
      if (w < 15.2 || u < 11.2) k -= 0.3;
      return tone(linen, k, x, y);
    }));
    for (const [x, y] of [[7, 11], [60, 11], [7, 57], [60, 57]]) { ell(x, y, 1.1, 1.1, gold); line(x - 0.6, y + 0.6, x + 0.6, y - 0.6, 0.35, gold[2]); }
  });
  const labels = layer(() => {
    for (const x of [20, 43]) {
      part(() => {
        box(x, 39, 9.4, 2.6, ramp("b4a070 f4e4c0 fffdf6"), 0.3);
        for (let k = 0; k < 4; k++) line(x + 0.6 + k * 1.8, 40, x + 1.6 + k * 1.8, 40, 0.45, dark[3]);
      });
    }
    part(() => {
      box(30, 56, 9.4, 4.2, gold, 0.8);
      line(31.6, 58, 37, 58, 0.55, gold[3]);
      for (const x of [31, 38]) dot(x, 58, 0.4, gold[4]);
    });
  });
  // 青い蝶。翅脈と縁の白い斑点
  function butterfly(f) {
    for (const d of [-1, 1]) {
      part(() => {
        const upper = [[24, 27], [24 + d * 4, 20 - f], [24 + d * 8, 17 - f], [24 + d * 13, 17 - f], [24 + d * 12.6, 21], [24 + d * 11, 25], [24 + d * 6, 29]];
        const lower = [[24, 28], [24 + d * 9, 30], [24 + d * 10.4, 32.6], [24 + d * 9, 35 + f], [24 + d * 4, 37], [24, 32]];
        for (const [pts, base] of [[upper, 0.78], [lower, 0.58]]) {
          poly(pts, (v, u, w, x, y) => {
            const r = hypot(u - 24, w - 28), ang = Math.atan2(w - 28, (u - 24) * d);
            let k = base - r / 34 + (abs(sin(ang * 9)) < 0.16 && r > 3 ? -0.22 : 0);
            if (r > 12.2) k = 0.12;
            return tone(blue, k + (h2(x, y) > 0.9 ? 0.14 : 0), x, y);
          });
          path(pts.slice(1, -1), 0.7, blue[2]);
        }
        ell(24 + d * 8, 22, 3.2, 2.6, (v, u, w, x, y, a, b) => tone(blue, 0.96 - hypot(a, b) * 0.34, x, y), d * -0.4);
        ell(24 + d * 5, 32, 2, 1.8, blue[18]);
        for (const [x, y] of [[11.4, 18.6], [11, 21.4], [10, 23.8], [8.4, 33.6], [6.4, 35.6]]) dot(24 + d * x, y - (y < 25 ? f : 0), 0.4, hex("ffffff"));
        dot(24 + d * 7, 34, 0.7, gold[15]);
      });
    }
    part(() => {
      chain([[24, 23], [24, 28], [24, 34]], 1.5, 0.9, (v, u, w, x, y, a) => tone(dark, v + (a % 1.6 < 0.5 && a > 3 ? -0.2 : 0.1), x, y));
      ell(24, 22.4, 1.5, 1.4, dark);
      for (const d of [-1, 1]) { path([[24 + d, 21.6], [24 + d * 2.4, 19], [24 + d * 4, 17]], 0.45, dark[2]); dot(24 + d * 4, 17, 0.6, dark[2]); }
    });
  }
  const bug = layer(() => {
    for (const d of [-1, 1]) {
      for (const [y0, x1, y1, x2, y2] of [[23, 6, 20, 9, 17], [27, 8, 26, 10, 29], [31, 7, 33, 8.6, 36.6]]) {
        path([[47, y0], [47 + d * x1, y1], [47 + d * x2, y2]], 0.75, dark[2]);
      }
      path([[47 + d * 2, 18.6], [47 + d * 3, 16.6], [47 + d * 4.6, 15.8]], 0.55, dark[2]);
    }
    part(() => {
      ell(47, 29, 6, 7.5, (v, u, w, x, y, a) => tone(beetle, v * 0.92 + (abs(abs(a) - 0.5) < 0.08 ? -0.14 : 0) + (h2(x, y) > 0.9 ? 0.12 : 0) + (a > 0.7 ? 0.12 : 0), x, y));
      line(47, 24, 47, 36, 0.55, beetle[2]);
      ell(44.4, 26.4, 0.9, 2.2, beetle[22], 0.4);
      dot(50, 27, 0.5, beetle[19]);
    });
    part(() => { ell(47, 21.4, 4, 3, beetle); dot(45.4, 20, 0.6, beetle[22]); });
  });
  function dragonfly(f) {
    for (const d of [-1, 1]) {
      for (const [x1, y0, y1, r] of [[18, 43, 39 - f, 2.8], [16, 46, 49 + f, 2.6]]) {
        part(() => {
          chain([[34 + d * 2, y0], [34 + d * x1 * 0.6, y0 + (y1 - y0) * 0.66], [34 + d * x1, y1]], 1.4, r, (v, u, w, x, y, a, b) => {
            const mesh = (a % 2.2 < 0.4) || abs(b - 0.1) < 0.12;
            return tone(wing, mesh ? 0.22 : 0.78 - b * 0.26 + (((x + y) & 1) ? 0.08 : -0.08), x, y);
          });
          line(34 + d * 3, y0 - 0.6, 34 + d * (x1 - 1.6), y1 - 1.2, 0.45, wing[1]);
          dot(34 + d * (x1 - 2.4), y1 - 0.8, 0.6, dark[3]);
        });
      }
    }
    part(() => {
      chain([[34, 43], [34, 48], [34, 53.4]], 1.6, 0.9, (v, u, w, x, y, a) => tone(ramp("4a0818 a3162a ec3d3c ff9a80"), v - (a % 1.8 < 0.45 ? 0.3 : 0), x, y));
      ell(34, 42, 2.6, 2.6, ramp("4a0818 a3162a ec3d3c ff9a80"));
      for (const x of [32, 36]) { ell(x, 40, 1.7, 1.7, beetle); dot(x - 0.5, 39.5, 0.4, hex("ffffff")); }
    });
  }
  const pins = layer(() => {
    for (const [x, y] of [[24, 26], [47, 26], [34, 44]]) {
      part(() => { line(x, y, x + 1.6, y - 2, 0.5, steel[6]); ell(x + 1.8, y - 2.2, 0.55, 0.55, steel); });
    }
  });

  function scene(t, ph) {
    const f = R(sin(ph * 2));
    put(box1);
    put(labels);
    put(cache("b" + f, () => butterfly(f)));
    put(bug);
    put(cache("d" + f, () => dragonfly(f)));
    put(pins);
    // 蓋ガラスを斜めに滑る反射
    const shift = R((t * 2 - 10 + 20) * Z);
    const x0 = R(10 * Z), x1 = R(57 * Z), y0 = R(14.5 * Z), y1 = R(54 * Z);
    for (let y = y0; y < y1; y++) {
      const base = shift - R((y - y0) * 0.6);
      for (const [off, w, step] of [[0, 8, 2], [13, 3, 2], [19, 1, 1]]) {
        for (let k = 0; k < w; k++) {
          const x = base + off + k;
          if (x > x0 && x < x1 && (x + y) % (step * 2) === 0) {
            const i = y * size + x, c = fb[i];
            if (c) fb[i] = mix(c, 0xffffffff, 0.8);
          }
        }
      }
    }
    if (t % 24 < 10) spark(t < 24 ? 15 : 52, t < 24 ? 19 : 46, t % 24 < 5 ? 2.2 : 1.2, hex("c6f0ff"));
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return insect_specimen_box_hi;
},
function(){
const ant_farm_hi = (() => {
  // アリの巣観察ケース　12fps・48コマ
  const S = 74, OX = 3, OY = 3, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const glass = ramp("2a6a98 4a9ac4 7cc4e4 b0e0f4 dcf4ff ffffff");
  const sand = ramp("6a3a1a 8a5428 b07838 cc9a54 e4bc74 f8dca0");
  const tunnel = ramp("1c0e0a 33190f 4a2418 6a3a20 8a5428");
  const antC = ramp("08060c 17121f 2b2438 6a5c82");
  const cap = ramp("101a40 1c2c5e 2a52a0 3b87d4 6cc4ee c6f0ff");
  const main = [[20, 18], [22, 27], [33, 31], [34, 40], [24, 46], [19, 49]];
  const side = [[33, 31], [44, 27], [50, 34], [48, 46], [40, 50]];
  const nest = [[22, 29], [15, 31]];
  function holes(grow) {
    const m = (v, u, w, x, y) => tone(tunnel, 0.34 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.5 + grow[1], x, y);
    const g = grow[0];
    chain(main, 3 + g, 3 + g, m);
    chain(side, 3 + g, 3 + g, m);
    ell(19, 49, 8 + g, 4.5 + g, m);
    ell(40, 50, 8 + g, 4 + g, m);
    ell(50, 34, 6 + g, 4.5 + g, m);
    ell(15, 31, 5 + g, 3.5 + g, m);
    chain(nest, 2.2 + g, 2.2 + g, m);
  }
  const farm = layer(() => {
    part(() => box(5, 9, 58, 50, (v, u, w, x, y) => tone(glass, 0.62 - (u - 5) / 260 + (u < 7 || u > 60 ? 0.2 : 0), x, y), 1.4));
    part(() => area(7.5, 11.5, 59.5, 55.5, (u, w, x, y) => {
      if (u < 7.5 || u > 59.5 || w < 11.5 || w > 55.5) return 0;
      const top = 19 + sin(u * 0.35) * 1.2;
      if (w < top) return tone(glass, 0.72 + (u + w) % 19 / 19 * 0.1 + ((u - w * 0.6 + 40) % 17 < 2.4 ? 0.2 : 0), x, y);
      const layerK = w > 45 ? -0.18 : sin(w * 0.55 + vn(u * 0.15, w * 0.15) * 3) > 0.6 ? -0.1 : 0;
      const grain = h2(x >> 1, y >> 1);
      return tone(sand, 0.62 + layerK + (grain - 0.5) * 0.34 + (w - top < 0.8 ? 0.24 : 0) + (h2(x, y) > 0.95 ? 0.24 : 0), x, y);
    }));
    part(() => holes([0.8, 0.3]));
    holes([0, 0]);
    for (const pts of [main, side, nest]) path(pts.map(([x, y]) => [x, y + 1]), 0.9, tunnel[11]);
    for (const [x, y] of [[15, 32.4], [13.6, 33], [17, 50.6], [21, 51.4], [23, 50.4], [42, 51.4], [39, 51.6], [44, 50.8], [52, 36.4], [50.4, 36.8]]) {
      ell(x, y, 1.1, 0.8, ramp("8a7450 d8c09a fff8e4"));
    }
  });
  const lids = layer(() => {
    part(() => {
      box(4, 6, 60, 5.4, cap, 1.2);
      for (let x = 24; x < 46; x += 4) { ell(x, 8.6, 1, 0.9, cap[2]); dot(x + 0.3, 9, 0.3, cap[18]); }
      line(5.6, 6.6, 61, 6.6, 0.45, cap[23]);
    });
    part(() => {
      box(3, 57, 62, 5.4, cap, 1.2);
      line(4.6, 57.6, 62, 57.6, 0.45, cap[23]);
      line(5, 60.4, 63, 60.4, 0.45, cap[4]);
    });
      });
  function ant(pts, u, carry, t) {
    const n = pts.length - 1;
    const go = u < 0.5 ? u * 2 : 2 - u * 2;
    const k = min(n - 1, floor(go * n)), q = go * n - k;
    const a = pts[k], b = pts[k + 1];
    const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const L = hypot(dx, dy) * (u < 0.5 ? 1 : -1);
    dx /= L; dy /= L;
    const at = (f, s) => [x + dx * f - dy * s, y + dy * f + dx * s];
    const step = sin(t * PI / 2);
    part(() => {
      for (const m of [-1.6, 0.2, 1.8]) {
        for (const s of [-1, 1]) {
          const sw = step * s * (m === 0.2 ? -0.8 : 0.8);
          path([at(m * 0.5, s * 0.6), at(m + sw * 0.4, s * 2), at(m * 1.4 + sw, s * 3.1)], 0.45, antC[3]);
        }
      }
      for (const s of [-1, 1]) path([at(4.2, s * 0.7), at(5.6, s * 1.5), at(6.4, s * 2.4)], 0.35, antC[3]);
      for (const [d, rx, ry] of [[-3.8, 2.3, 1.8], [-0.2, 1.4, 1], [2.9, 1.7, 1.5]]) {
        const [cx, cy] = at(d, 0);
        ell(cx, cy, rx, ry, antC, Math.atan2(dy, dx));
      }
      const [hx, hy] = at(-4.2, -0.6);
      dot(hx, hy, 0.45, antC[23]);
      if (carry) {
        const [gx, gy] = at(5.8, 0);
        ell(gx, gy, 1.5, 1.4, ramp("8a5412 e0a020 ffe878 fffad0"));
      }
    });
  }

  function scene(t, ph) {
    put(farm);
    ant(main, t / 48, t < 24, t);
    ant(side, ((t + 16) % 48) / 48, ((t + 16) % 48) >= 24, t);
    ant([[12, 16], [28, 16], [44, 17], [55, 15]], ((t + 30) % 48) / 48, true, t);
    put(lids);
    streak(9.4, 21, 9.4, 30, glass[21]);
    streak(10.8, 21, 10.8, 24, glass[19]);
    streak(56.6, 40, 56.6, 52, glass[21]);
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return ant_farm_hi;
},
function(){
const hand_generator_hi = (() => {
  // 手回し発電機　12fps・48コマ
  const S = 76, OX = 3, OY = 1, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const green = ramp("0c3a28 14603c 1f8a50 3ab870 7ae0a0 c8ffd8");
  const steel = ramp("241f36 3a3550 68678a 9a9fbc cdd4e8 ffffff");
  const brass = ramp("5a3208 8a5412 cf8d1e ffcb3d ffe878 fffad0");
  const red = ramp("4a0818 8a1024 c42030 ec3d3c ff7a62 ffc0a8");
  const black = ramp("0e0a12 17121f 2b2438 453a5a 6a5c82");
  const glassOn = ramp("ee8a10 ffb020 ffd040 ffe878 fff6b0 ffffff");
  const glassOff = ramp("68678a 9a9fbc c4cce2 e4e9f8 ffffff");
  const insulated = col => (v, u, w, x, y, a, b) => tone(col, v * 0.85 + (abs(b + 0.3) < 0.14 ? 0.3 : 0), x, y);
  const wires = layer(() => {
    part(() => chain([[24, 50], [24.4, 55], [26, 59], [31, 61.6], [38, 62], [44, 61], [48, 58], [49.6, 52], [49, 40]], 1.3, 1.3, insulated(red)));
    part(() => chain([[34, 50], [35, 54], [38, 56], [42, 56], [46, 54], [51, 51], [54.4, 46], [55, 40]], 1.3, 1.3, insulated(black)));
  });
  const caseBack = layer(() => {
    part(() => box(17, 23, 27, 29, (v, u, w, x, y) => {
      let k = 0.64 - (w - 23) / 120;
      if (w < 26) k = 0.86;
      if (u > 40.5 || w > 48.5) k = 0.38;
      return tone(green, k, x, y);
    }, 1.6));
    part(() => box(20, 27, 21, 21, (v, u, w, x, y) => tone(green, 0.14 + (w - 27) / 90 + ((u - w * 0.7 + 60) % 13 < 2 ? 0.16 : 0), x, y), 1));
    for (const [x, y] of [[18, 24.4], [41.6, 24.4], [18, 49.6], [41.6, 49.6]]) { ell(x, y, 0.9, 0.9, steel); line(x - 0.5, y, x + 0.5, y, 0.3, steel[2]); }
  });
  function gear(cx, cy, r, n, rot, col) {
    part(() => {
      for (let k = 0; k < n; k++) {
        const g = rot + k * PI * 2 / n;
        seg(cx + cos(g) * (r - 1), cy + sin(g) * (r - 1), cx + cos(g) * (r + 1.6), cy + sin(g) * (r + 1.6), 1.2, 0.85, col);
      }
      ell(cx, cy, r, r, (v, u, w, x, y, a, b) => {
        const d = hypot(a, b);
        return tone(col, v * 0.8 + 0.1 + (d > 0.66 && d < 0.8 ? -0.3 : 0), x, y);
      });
      for (let k = 0; k < 3; k++) {
        const g = rot + k * PI * 2 / 3;
        ell(cx + cos(g) * r * 0.45, cy + sin(g) * r * 0.45, r * 0.15, r * 0.15, col[2]);
      }
      ell(cx, cy, r * 0.2, r * 0.2, steel);
    });
  }
  const front = layer(() => {
    line(21, 28.4, 23, 28.4, 0.55, green[21]);
    line(21, 28.4, 21, 31, 0.55, green[20]);
    
    for (const x of [19, 36]) part(() => box(x, 52, 6.4, 3.4, black));
    part(() => {
      box(46, 35, 12.4, 5.4, (v, u, w, x, y) => {
        const q = (u - 45.5) / 12.4;
        return tone(steel, (q < 0.3 ? 0.86 : q < 0.55 ? 0.66 : q < 0.8 ? 0.44 : 0.6) - ((w % 1.7) < 0.55 ? 0.3 : 0), x, y);
      }, 0.8);
      box(48, 32, 8.4, 3.4, brass);
    });
  });
  function bulb(lit) {
    const g = lit ? glassOn : glassOff;
    part(() => {
      box(49, 29.6, 7.4, 3, g[lit ? 6 : 8]);
      ell(52, 23, 9, 10, (v, u, w, x, y, a, b) => {
        const d = hypot(a, b);
        return tone(g, lit ? 0.98 - d * d * 0.62 : v * 0.55 + 0.4 + (d > 0.86 ? -0.24 : 0), x, y);
      });
    });
    const wireC = hex("8a5412"), hot = hex(lit ? "ee6a1a" : "9a9fbc");
    line(50, 31.6, 50, 25, 0.6, wireC);
    line(54, 31.6, 54, 25, 0.6, wireC);
    path([[50, 25], [50.6, 22], [51.4, 25], [52, 22], [52.8, 25], [53.4, 22], [54, 25]], 0.55, hot);
    path([[46, 22], [46.6, 18.4], [49, 15.8]], 0.9, hex("ffffff"));
    dot(46, 25, 0.5, hex("ffffff"));
  }

  function scene(t, ph) {
    const a = ph * 2;
    const on = 0.5 + 0.5 * sin(ph * 4);
    put(wires);
    put(caseBack);
    const q = t % 24, rot = q * PI / 12;
    put(cache("g" + q, () => { gear(28, 34, 6, 8, rot, brass); gear(36, 42, 4, 6, -rot * 1.5, steel); }));
    put(front);
    const hx = 11 + cos(a) * 5, hy = 37 + sin(a) * 11;
    part(() => seg(17, 37, 11, 37, 2, 2, steel));
    part(() => {
      seg(11, 37, hx, hy, 2.6, 2.4, steel);
      line(11, 37, hx, hy, 0.6, steel[5]);
    });
    part(() => { ell(11, 37, 2.6, 2.6, steel); dot(11, 37, 0.8, steel[2]); });
    part(() => {
      ell(hx, hy, 3.8, 3.8, red);
      ell(hx - 1.3, hy - 1.4, 1, 0.75, red[23], -0.6);
    });
    const lit = on > 0.3;
    put(cache(lit ? "on" : "off", () => bulb(lit)));
    if (lit) {
      const len = on > 0.75 ? 5 : 3;
      part(() => {
        for (const g of [-PI, -PI * 0.75, -PI * 0.5, -PI * 0.25, 0]) {
          const x0 = 52 + cos(g) * 11.6, y0 = 23 + sin(g) * 11.6;
          chain([[x0, y0], [x0 + cos(g) * len * 0.85, y0 + sin(g) * len * 0.85]], 0.75, 0.3, brass[on > 0.75 ? 17 : 13]);
        }
      });
    }
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return hand_generator_hi;
},
function(){
const scottish_kilt_hi = (() => {
  // キルト　12fps・48コマ
  const S = 74, OX = 5, OY = 3, P = 48;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(N), pool = [];
  let depth = 0;
  let buf = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;
  const post = [];
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, hypot = Math.hypot,
    min = Math.min, max = Math.max, floor = Math.floor, ceil = Math.ceil, R = Math.round;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(c0, c1, t) {
    const r = c0 & 255, g = (c0 >> 8) & 255, b = (c0 >> 16) & 255;
    return pack(R(r + ((c1 & 255) - r) * t), R(g + (((c1 >> 8) & 255) - g) * t), R(b + (((c1 >> 16) & 255) - b) * t));
  }
  // 暗い順の色並びを 24 段に補間する
  function ramp(list) {
    const src = list.split(" ").map(hex), out = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * (src.length - 1), k = min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06) * 23 + 0.5);
    return r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 互い違いの粒（鱗・編み目用）。0=粒の中心
  function cells(u, w, s) {
    const q = w / s, row = floor(q), p = u / s + (row & 1) * 0.5;
    return hypot(p - floor(p) - 0.5, q - row - 0.5);
  }
  function segd(u, w, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, q = cl(((u - x0) * dx + (w - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return hypot(u - x0 - dx * q, w - y0 - dy * q);
  }
  function lit(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.8 + 0.18, 0, 1); }
  // m は 色の段階・単色・関数 のいずれか
  function shade(m, v, u, w, x, y, a, b) {
    if (typeof m === "number") return m;
    if (typeof m === "function") return m(v, u, w, x, y, a, b);
    return tone(m, v + (vn(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
  }
  // 設計座標の範囲を 1 画素ずつ塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = max(1, floor((x0 + OX + 0.5) * Z) - 1), xb = min(size - 2, ceil((x1 + OX + 0.5) * Z));
    const ya = max(1, floor((y0 + OY + 0.5) * Z) - 1), yb = min(size - 2, ceil((y1 + OY + 0.5) * Z));
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX - 0.5, (y + 0.5) / Z - OY - 0.5, x, y);
        if (c) buf[y * size + x] = c;
      }
    }
  }
  // 球面の陰影を持つ楕円（rot は傾き）
  function ell(cx, cy, rx, ry, m, rot = 0) {
    const ca = cos(rot), sa = sin(rot), ex = rx + 0.35, ey = ry + 0.35, r = max(ex, ey);
    area(cx - r, cy - r, cx + r, cy + r, (u, w, x, y) => {
      const dx = u - cx, dy = w - cy;
      const a = (dx * ca + dy * sa) / ex, b = (dy * ca - dx * sa) / ey, d = a * a + b * b;
      if (d > 1) return 0;
      return shade(m, lit(a * ca - b * sa, a * sa + b * ca, Math.sqrt(1 - d)), u, w, x, y, a, b);
    });
  }
  // 太さが変わる丸い管。関数には a=根元からの長さ, b=左右(-1..1)
  function chain(pts, r0, r1, m) {
    const segs = [];
    let total = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], dx = pts[k + 1][0] - x0, dy = pts[k + 1][1] - y0, len = hypot(dx, dy) || 0.001;
      segs.push([x0, y0, dx, dy, len, total]);
      total += len;
    }
    const big = max(r0, r1) + 1;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    area(min(...xs) - big, min(...ys) - big, max(...xs) + big, max(...ys) + big, (u, w, x, y) => {
      let best = 1, bn = 0, bm = 0, ba = 0, bs = 0;
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k];
        let q = ((u - s[0]) * s[2] + (w - s[1]) * s[3]) / (s[4] * s[4]);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const along = s[5] + q * s[4], rad = r0 + (r1 - r0) * along / total + 0.3;
        const nx = (u - s[0] - s[2] * q) / rad, ny = (w - s[1] - s[3] * q) / rad, d = nx * nx + ny * ny;
        if (d >= best) continue;
        best = d; bn = nx; bm = ny; ba = along;
        bs = Math.sqrt(d) * (s[2] * ny - s[3] * nx < 0 ? -1 : 1);
      }
      if (best >= 1) return 0;
      return shade(m, lit(bn, bm, Math.sqrt(1 - best)), u, w, x, y, ba, bs);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m) { chain([[x0, y0], [x1, y1]], r0, r1, m); }
  // 多角形。左上が明るい面。関数には a,b=範囲内の位置(0..1)
  function poly(p, m) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = min(...xs), y0 = min(...ys), x1 = max(...xs), y1 = max(...ys);
    area(x0, y0, x1, y1, (u, w, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > w) !== (yj > w) && u < (xj - xi) * (w - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      const a = (u - x0) / (x1 - x0 || 1), b = (w - y0) / (y1 - y0 || 1);
      return shade(m, 0.82 - a * 0.25 - b * 0.3, u, w, x, y, a, b);
    });
  }
  // 面取りした四角（座標は 16bit 版の rect と同じ数え方）
  function box(bx, by, bw, bh, m, round = 0.4) {
    const x0 = bx - 0.5, y0 = by - 0.5;
    area(x0, y0, x0 + bw, y0 + bh, (u, w, x, y) => {
      const qx = abs(u - x0 - bw / 2) - (bw / 2 - round), qy = abs(w - y0 - bh / 2) - (bh / 2 - round);
      if (hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) > round) return 0;
      const a = (u - x0) / bw, b = (w - y0) / bh;
      let v = 0.66 - a * 0.14 - b * 0.2;
      if (w - y0 < 0.65 || u - x0 < 0.65) v += 0.2;
      else if (y0 + bh - w < 0.75 || x0 + bw - u < 0.75) v -= 0.22;
      return shade(m, v, u, w, x, y, a, b);
    });
  }
  // 平らな線（太さは設計座標）
  function line(x0, y0, x1, y1, th, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, r = th / 2;
    area(min(x0, x1) - r, min(y0, y1) - r, max(x0, x1) + r, max(y0, y1) + r, (u, w) => {
      const q = cl(((u - x0) * dx + (w - y0) * dy) / L, 0, 1), ex = u - x0 - dx * q, ey = w - y0 - dy * q;
      return ex * ex + ey * ey <= r * r ? c : 0;
    });
  }
  function path(pts, th, c) {
    for (let k = 0; k < pts.length - 1; k++) line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], th, c);
  }
  function dot(cx, cy, r, c) { line(cx, cy, cx, cy, r * 2, c); }
  function ink(c, k) { return pack(R(20 + (c & 255) * k), R(10 + ((c >> 8) & 255) * k * 0.85), R(30 + ((c >> 16) & 255) * k)); }
  // 部品を別紙に描いて画素の一覧にする（境目の線の位置も持つ）
  function layer(fn) {
    const prev = buf, outer = [bx0, by0, bx1, by1];
    const scratch = pool[depth] || (pool[depth] = new Uint32Array(N));
    depth++;
    buf = scratch;
    bx0 = by0 = size; bx1 = by1 = 0;
    fn();
    buf = prev;
    depth--;
    const p = [], c = [], e = [];
    for (let y = max(1, by0 - 1); y <= min(size - 2, by1 + 1); y++) {
      for (let x = max(1, bx0 - 1); x <= min(size - 2, bx1 + 1); x++) {
        const i = y * size + x;
        if (scratch[i]) { p.push(i); c.push(scratch[i]); }
        else if (scratch[i - 1] || scratch[i + 1] || scratch[i - size] || scratch[i + size]) e.push(i);
      }
    }
    for (let k = 0; k < p.length; k++) scratch[p[k]] = 0;
    [bx0, by0, bx1, by1] = outer;
    return { p: Int32Array.from(p), c: Uint32Array.from(c), e: Int32Array.from(e) };
  }
  // 部品を重ねる。tx,ty は設計座標のずれ。rowDx は行ごと、colDy は列ごとの画素ずれ
  function put(L, tx = 0, ty = 0, edge = true, rowDx, colDy) {
    const sx = R(tx * Z), sy = R(ty * Z);
    function at(i) {
      let x = i % size, y = (i / size) | 0;
      const ox = x, oy = y;
      x += sx + (rowDx ? rowDx(oy) : 0);
      y += sy + (colDy ? colDy(ox) : 0);
      return x > 0 && y > 0 && x < size - 1 && y < size - 1 ? y * size + x : -1;
    }
    if (edge) {
      for (let k = 0; k < L.e.length; k++) {
        const q = at(L.e[k]);
        if (q >= 0 && buf[q]) buf[q] = ink(buf[q], 0.3);
      }
    }
    for (let k = 0; k < L.p.length; k++) {
      const q = at(L.p[k]);
      if (q < 0) continue;
      buf[q] = L.c[k];
      if (depth) {
        const x = q % size, y = (q / size) | 0;
        if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      }
    }
  }
  function part(fn, tx, ty) { put(layer(fn), tx, ty); }
  const memo = new Map();
  function cache(key, fn) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn));
    return L;
  }
  // 輪郭の上に乗せる光
  function spark(u, w, r, c1 = hex("ffe27a"), c2 = hex("ffffff")) {
    post.push([R((u + OX + 0.5) * Z), R((w + OY + 0.5) * Z), R(r * Z), c1, c2]);
  }
  // 輪郭を付けない細い光の線（点は 1 画素）
  function streak(x0, y0, x1, y1, c) {
    const ax = (x0 + OX + 0.5) * Z, ay = (y0 + OY + 0.5) * Z, bx = (x1 + OX + 0.5) * Z, by = (y1 + OY + 0.5) * Z;
    const n = max(1, ceil(max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) post.push([R(ax + (bx - ax) * k / n), R(ay + (by - ay) * k / n), 0, c, c]);
  }
  function plot(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let n = fb[i];
        if (n) data[i] = n;
        else if ((n = fb[i - size])) data[i] = ink(n, 0.14);
        else if ((n = fb[i - 1] || fb[i + 1])) data[i] = ink(n, 0.2);
        else if ((n = fb[i + size])) data[i] = ink(n, 0.26);
        else data[i] = 0;
      }
    }
    for (const [x, y, r, c1, c2] of post) {
      plot(x, y, c2);
      for (let k = 1; k <= r; k++) {
        const c = k <= r / 2 ? c2 : c1;
        plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c);
      }
      if (r > 2) { plot(x - 1, y - 1, c1); plot(x + 1, y - 1, c1); plot(x - 1, y + 1, c1); plot(x + 1, y + 1, c1); }
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const red = ramp("380612 6e0f1e a3162a d02432 ec3d3c ff7a62");
  const green = ramp("081c16 12382e 1f5e3e 2f8a4a 55b84e a4e06a");
  const mixC = ramp("220f14 4a2418 6a3a20 8a5428 b07838 d8a860");
  const leather = ramp("150a08 2a140e 4a2418 733828 a0542c cc7c3e eeb066");
  const gold = ramp("6e3a0c a86a14 e0a020 ffcb3d ffe878 fffad0");
  const steel = ramp("241f36 4a4666 68678a 9a9fbc cdd4e8 ffffff");
  const fur = ramp("8a7450 b4a070 d8c09a f4e4c0 fff8e4 ffffff");
  // 格子柄の布。ひだごとに明暗を付け、綾織りで縞を混ぜる
  function cloth(t) {
    const s = sin(t * PI / 12);
    part(() => area(2, 13.5, 62, 58.6, (u, w, x, y) => {
      if (w < 13.5) return 0;
      const q = (w - 14) / 44;
      const hw = 17 + q * 11, sway = s * q * q * 3;
      const v = (u - 32 - sway) / (hw + 0.4);
      if (abs(v) > 1) return 0;
      const pleat = (v + 1) * 4 + q * q * s * 0.35, fold = pleat - floor(pleat);
      if (w > 55 + fold * 3) return 0;
      const tu = v * 17 + 34, gx = (tu + 2) % 11, gy = w % 11;
      const vg = gx < 4, hg = gy < 4, twill = (x + y) & 3;
      let col = red, k = 0.62;
      if (vg && hg) { col = green; k = 0.46; }
      else if (vg || hg) { col = twill < 2 ? green : red; k = twill < 2 ? 0.56 : 0.46; }
      if ((gx > 6.8 && gx < 7.8) || (gy > 6.8 && gy < 7.8)) { col = twill < 2 ? mixC : col; k = twill < 2 ? 0.84 : k; }
      if ((gx > 1.6 && gx < 2.3) || (gy > 1.6 && gy < 2.3)) { col = green; k = 0.16; }
      k += fold < 0.09 ? -0.42 : fold < 0.22 ? -0.24 : fold > 0.86 ? 0.24 : fold > 0.68 ? 0.14 : (fold - 0.45) * 0.2;
      k += -v * 0.08 + (((x ^ (y >> 1)) & 1) ? 0.03 : -0.03) - (w < 17 ? 0.14 : 0);
      if (w > 54 + fold * 3) k -= 0.18;
      return tone(col, k, x, y);
    }));
  }
  const belt = layer(() => {
    part(() => {
      box(14, 9, 37, 7.4, (v, u, w, x, y) => tone(leather, v * 0.62 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.22 + 0.06, x, y), 1);
      for (let x = 15.4; x < 50; x += 1.7) { line(x, 10.2, x + 0.7, 10.2, 0.4, leather[18]); line(x, 14.6, x + 0.7, 14.6, 0.4, leather[16]); }
    });
    for (const x of [18, 22, 42, 46]) part(() => { ell(x, 12.4, 1, 1, gold); dot(x - 0.3, 12.1, 0.35, gold[23]); });
    part(() => {
      box(27, 8, 11.4, 9.4, gold, 1.6);
      box(29.6, 10.4, 6.2, 4.4, leather[5], 0.8);
      line(30, 12.6, 35.6, 12.6, 0.7, steel[18]);
      for (const [x, y] of [[28.2, 9.2], [36.2, 9.2], [28.2, 15.2], [36.2, 15.2]]) dot(x, y, 0.45, gold[4]);
    });
  });
  const chains = layer(() => {
    for (const [x0, x1] of [[16, 25], [48, 39]]) {
      for (let k = 0; k <= 9; k++) {
        const x = x0 + (x1 - x0) * k / 9, y = 16 + 13 * k / 9;
        part(() => ell(x, y, k % 2 ? 0.55 : 1, k % 2 ? 1 : 0.75, steel));
      }
    }
  });
  const pouch = layer(() => {
    part(() => {
      const hide = (v, u, w, x, y) => tone(leather, v * 0.78 + 0.08 + (vn(x * 0.35, y * 0.35) - 0.5) * 0.26, x, y);
      ell(32, 37, 10, 10, hide);
      box(23, 29, 19, 8, (v, u, w, x, y) => hide(0.55 - (u - 23) / 60, u, w, x, y));
      for (let k = 0; k <= 14; k++) { const a = k * PI / 14; dot(32 + cos(a) * 8.4, 37 + sin(a) * 8.4, 0.35, leather[21]); }
    });
    part(() => {
      poly([[22, 27], [43, 27], [42, 33], [32, 37], [23, 33]], (v, u, w, x, y) => w < 29 ? tone(steel, 0.9 - (u - 22) / 34, x, y) : tone(leather, (u < 30 ? 0.72 : 0.54) - (w - 29) / 30 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.2, x, y));
      path([[23.4, 32.4], [32, 35.8], [41.6, 32.4]], 0.45, leather[20]);
      ell(32, 33, 2.2, 2.2, gold);
      dot(31.4, 32.4, 0.6, gold[23]);
    });
  });
  function tassel(tx, ty) {
    part(() => {
      poly([[tx - 1, ty + 1], [tx + 2, ty + 1], [tx + 3, ty + 8], [tx - 2, ty + 8]], (v, u, w, x, y) => {
        const hair = vn((u - tx - (w - ty) * (u - tx) * 0.07) * 3.2, w * 0.3);
        return tone(fur, 0.66 - (u - tx) / 8 + (hair - 0.5) * 0.66, x, y);
      });
      for (let k = -2; k <= 3; k++) line(tx + k * 0.9, ty + 7, tx + k * 1.1, ty + 8.8 + (k & 1) * 0.6, 0.45, fur[k < 1 ? 19 : 10]);
      box(tx - 1, ty - 1, 3.4, 2.4, gold, 0.6);
    });
  }
  function pin(p) {
    part(() => {
      seg(47 + p, 34, 50 + p, 52, 1.3, 0.8, steel);
      ell(47 + p, 32, 3, 3, steel);
      ell(47 + p, 32, 1.6, 1.6, ramp("101a40 2a52a0 6cc4ee c6f0ff"));
      dot(46.3 + p, 31.3, 0.5, steel[23]);
      path([[48 + p, 36], [50.6 + p, 44], [51, 49]], 0.45, steel[5]);
    });
  }

  function scene(t, ph) {
    const s = sin(ph * 2);
    put(cache("c" + (t % 24), () => cloth(t % 24)));
    put(belt);
    put(chains);
    const sway = R(s * 2) / 2, bounce = t % 12 < 6 ? 0 : 1;
    put(pouch, sway, 0);
    for (const d of [-6, 0, 6]) {
      const tx = 32 + sway + d + R(sin(ph * 4 + d) * 2) / 2, ty = 43 + bounce + (d === 0 ? 1 : 0);
      part(() => line(32 + sway + d, 37, tx + 0.5, ty, 0.6, steel[14]));
      tassel(tx, ty);
    }
    const p = R(s * 1.5 * 2) / 2;
    put(cache("p" + p, () => pin(p)));
    if (t % 24 < 10) spark(49 + p, 40, t % 24 < 5 ? 1.2 : 2.2, hex("ffe878"));
  }

  return function(frame = 0) {
    const t = ((frame % P) + P) % P;
    buf = fb;
    fb.fill(0);
    post.length = 0;
    scene(t, t * PI * 2 / P);
    finish();
    return canvas;
  };
})();
return scottish_kilt_hi;
}
]);
