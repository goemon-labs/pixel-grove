window.pixelBatch("4331-hi",[
function(){
const leaning_tower_hi = (() => {
  // 傾いた石の斜塔　12fps・48コマ
  const S = 71, OX = 2, OY = 1, P = 48;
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

  const marble = ramp("3a3550 68678a 9a9fbc cdd4e8 eef1fc ffffff");
  const grass = ramp("12382e 1f5e3e 2f8a4a 55b84e a4e06a");
  const tile = ramp("6e0f1e a3162a d02432 ec3d3c ff7a62 ffb8a0");
  const gold = ramp("6e3a0c a86a14 e0a020 ffcb3d ffe878 fffad0");
  const dark = ramp("17121f 2b2438 453a5a 6a5c82");
  const cx = 26, lean = y => (58 - y) * 0.2;
  // 大理石の筋と丸胴の陰影（傾きに沿う）
  const stone = (hw, add = 0) => (u, w, x, y) => {
    const h = (u - cx - lean(w)) / (hw + 0.5);
    if (abs(h) > 1) return 0;
    const vein = sin(u * 0.55 + w * 0.34 + vn(u * 0.3, w * 0.3) * 7);
    let v = 0.7 + add - h * 0.26 - (h > 0.55 ? (h - 0.55) * 0.7 : 0) + (h < -0.86 ? -0.08 : 0);
    if (vein > 0.93) v -= 0.17;
    return tone(marble, v + (vn(x * 0.25, y * 0.25) - 0.5) * 0.14, x, y);
  };
  function band(y0, y1, hw, fn) { area(cx - hw + lean(y1) - 1, y0 - 0.5, cx + hw + lean(y0) + 1, y1 + 0.5, (u, w, x, y) => w < y0 - 0.5 || w >= y1 + 0.5 ? 0 : fn(u, w, x, y)); }
  // 半円アーチの並び
  function arches(y0, y1, hw, n) {
    const step = hw * 2 / n;
    for (let k = 0; k < n; k++) {
      const h = -hw + step * (k + 0.5);
      const squash = 1 - 0.35 * pow2(h / hw);
      const r = step * 0.33 * squash, hx = w => cx + lean(w) + h;
      area(hx(y1) - r - 1, y0, hx(y0) + r + 1, y1, (u, w, x, y) => {
        const dx = u - hx(w), top = y0 + r;
        if (w > y1 || (w < top ? hypot(dx, w - top) > r : abs(dx) > r)) return 0;
        return tone(dark, 0.18 + (dx + r) / r * 0.22 + (w - y0) / (y1 - y0) * 0.25, x, y);
      });
      for (const s of [-1, 1]) line(hx(y0 + r) + s * step * 0.5, y0 + r, hx(y1) + s * step * 0.5, y1, 0.8, marble[21 - (h > 0 ? 6 : 0)]);
    }
  }
  function pow2(a) { return a * a; }
  function cornice(y0, y1, hw) {
    part(() => band(y0, y1, hw, (u, w, x, y) => stone(hw, w < y0 + 0.4 ? 0.2 : -0.06)(u, w, x, y)));
    for (let h = -hw + 1.5; h < hw; h += 2.6) dot(cx + h + lean(y1), y1 + 0.2, 0.35, marble[7]);
  }
  const ground = layer(() => {
    ell(30, 59, 24, 4, (v, u, w, x, y) => tone(grass, v + (h2(x, y >> 1) - 0.5) * 0.35, x, y));
    for (let k = 0; k < 34; k++) {
      const x = 8 + k * 1.33, y = 58 + h2(k, 5) * 3;
      line(x, y, x + (h2(k, 8) - 0.5) * 1.4, y - 1.6, 0.45, grass[13 + (k % 3) * 4]);
    }
  });
  const tower = layer(() => {
    part(() => band(49, 58, 13, stone(13)));
    arches(50.4, 58, 12.6, 6);
    for (let f = 0; f < 3; f++) {
      const top = 41 - f * 8;
      part(() => band(top, top + 7, 12, stone(12, -0.02)));
      arches(top + 1.8, top + 6.6, 11.8, 7);
      cornice(top, top + 1, 14);
    }
    part(() => band(12, 24, 9, stone(9)));
    arches(14.8, 22.8, 7.4, 2);
    cornice(11, 12, 11);
    part(() => band(7, 10, 7, (u, w, x, y) => {
      const h = (u - cx - lean(w)) / 7.5;
      if (abs(h) > 1) return 0;
      return tone(tile, 0.68 - h * 0.32 - ((u - lean(w)) % 2.4 < 0.55 ? 0.2 : 0) + (w % 1.8 < 0.45 ? -0.1 : 0), x, y);
    }));
    part(() => {
      band(5, 6, 4, (u, w, x, y) => tone(tile, 0.66 - (u - cx - lean(w)) / 14, x, y));
      line(cx + lean(5), 4.6, cx + lean(3), 3, 0.7, gold[10]);
      dot(cx + lean(3), 2.8, 0.9, gold[17]);
    });
  });
  function bell(sw) {
    const bx = cx + lean(19);
    part(() => {
      line(bx, 14.6, bx + sw / 2, 17, 0.8, gold[6]);
      chain([[bx + 0.5 + sw / 2, 17.4], [bx + 0.5 + sw * 0.8, 20]], 2, 3, gold);
      poly([[bx - 2.6 + sw * 0.8, 19.6], [bx + 3.6 + sw * 0.8, 19.6], [bx + 4.4 + sw, 22.4], [bx - 3.4 + sw, 22.4]],
        (v, u, w, x, y, a) => tone(gold, 0.92 - a * 0.65 + (abs(a - 0.25) < 0.08 ? 0.15 : 0), x, y));
      line(bx - 3 + sw, 21.4, bx + 4 + sw, 21.4, 0.45, gold[5]);
      dot(bx + 0.5 + sw * 1.5, 23.4, 0.8, gold[4]);
    });
  }

  function scene(t, ph) {
    put(ground);
    put(tower);
    bell(R(3 * sin(ph * 2) * 4) / 4);
    for (let k = 0; k < 3; k++) {
      const a = ph + k * PI * 2 / 3;
      const x = 32.5 + cos(a) * 26, y = 22 + sin(a) * 9 + k * 4;
      const up = -sin(((t + k * 3) % 8) * PI / 4) * 2.2;
      part(() => {
        chain([[x, y], [x - 1.6, y + up * 0.6 - 0.6], [x - 3.4, y + up]], 0.9, 0.35, dark);
        chain([[x + 1, y], [x + 2.6, y + up * 0.6 - 0.6], [x + 4.4, y + up]], 0.9, 0.35, dark);
        ell(x + 0.5, y + 0.4, 1.6, 1.1, ramp("2b2438 68678a cdd4e8"));
        dot(x + 2.2, y + 0.2, 0.35, hex("ffcb3d"));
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
return leaning_tower_hi;
},
function(){
const ox_cart_gissha_hi = (() => {
  // 牛車　12fps・48コマ
  const S = 71, OX = 1, OY = -1, P = 48;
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

  const wood = ramp("220f0c 4a2418 733828 a0542c cc7c3e eeb066");
  const lacquer = ramp("17121f 2b2438 453a5a 6a5c82 9a8cb8");
  const red = ramp("4a0818 8a1024 c42030 ec3d3c ff7a62");
  const gold = ramp("6e3a0c a86a14 e0a020 ffcb3d ffe878 fffad0");
  const green = ramp("12382e 1f5e3e 2f8a4a 55b84e a4e06a");
  const fur = ramp("0e0a12 1c1624 2e2638 484058 706888 a89cc0");
  const horn = ramp("8a7450 d8c09a f4e4c0 fffcf0");
  const hide = (v, u, w, x, y) => tone(fur, v * 0.82 + (vn(x * 0.9 + y * 0.3, y * 0.28) - 0.5) * 0.24, x, y);
  const grain = (v, u, w, x, y) => tone(wood, v + (sin(w * 4 + vn(u * 0.3, w * 0.8) * 6) > 0.7 ? -0.16 : 0.03), x, y);
  function wheel(cx, cy, r, rot, far) {
    const dim = far ? 0.45 : 1;
    const wd = (v, u, w, x, y) => grain(v * dim, u, w, x, y);
    part(() => {
      area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (u, w, x, y) => {
        const dx = u - cx, dy = w - cy, d = hypot(dx, dy);
        if (d > r + 0.4 || d < r - 2.6) return 0;
        const light = -(dx * 0.6 + dy * 0.8) / r;
        if (d > r - 1.1) return tone(lacquer, (0.34 + light * 0.34) * dim, x, y);
        let a = Math.atan2(dy, dx) - rot;
        return tone(wood, (0.56 + light * 0.3 - (abs(sin(a * 8)) < 0.14 ? 0.3 : 0)) * dim, x, y);
      });
      for (let k = 0; k < 12; k++) {
        const a = rot + k * PI / 6;
        seg(cx, cy, cx + cos(a) * (r - 2), cy + sin(a) * (r - 2), 0.55, 0.55, wd);
      }
      for (let k = 0; k < 12; k++) {
        const a = rot + (k + 0.5) * PI / 6;
        dot(cx + cos(a) * (r - 0.4), cy + sin(a) * (r - 0.4), 0.33, gold[far ? 8 : 18]);
      }
      ell(cx, cy, 3.3, 3.3, far ? wd : gold);
      ell(cx, cy, 1.4, 1.4, far ? wood[3] : lacquer);
      if (!far) dot(cx - 0.4, cy - 0.4, 0.4, gold[23]);
    });
  }
  const cabin = layer(() => {
    part(() => {
      box(30, 22, 27, 23, grain);
      for (const x of [31.5, 47.3, 55]) line(x, 23, x, 44, 0.45, wood[3]);
      box(33, 26, 14, 13, (v, u, w, x, y) => tone(green, 0.6 - (w - 26) / 40 - (w % 1.3 < 0.45 ? 0.24 : 0) + (abs((u % 3.5) - 1.7) < 0.2 ? 0.2 : 0), x, y));
      box(33, 26, 14, 2.4, red);
      for (let x = 34; x < 47; x += 2) dot(x, 26.8, 0.35, gold[17]);
      line(39, 28.6, 39, 37.5, 0.6, green[2]);
      for (const s of [-1, 1]) line(39, 36, 39 + s * 1.3, 39.6, 0.55, red[13]);
      box(48, 26, 7, 13, wood);
      ell(51, 32, 2.8, 2.8, gold);
      for (let k = 0; k < 3; k++) ell(51 + cos(k * PI * 2 / 3 - PI / 2) * 1.2, 32 + sin(k * PI * 2 / 3 - PI / 2) * 1.2, 0.8, 0.8, red[10]);
      box(30, 39.5, 27, 5, (v, u, w, x, y) => tone(red, 0.56 + (abs((u + w) % 4 - 2) < 0.45 ? 0.22 : 0) + (abs((u - w + 80) % 4 - 2) < 0.45 ? 0.22 : 0) - (w - 39) / 30, x, y));
      box(30, 44, 28, 2.2, gold);
    });
    part(() => {
      const top = u => {
        const v = (u - 43.5) / 17.5;
        return 22 - 11 * max(0, cos(v * PI * 0.62)) - max(0, abs(v) - 0.8) * 10;
      };
      area(25.5, 8, 61.5, 31, (u, w, x, y) => {
        const hi = top(u), q = w - hi;
        if (u < 25.6 || u > 61.4 || q < 0 || q > 7.6) return 0;
        if (q < 0.9) return tone(lacquer, 0.86 - (u - 26) / 90, x, y);
        if (q > 5.6) return tone(gold, 0.8 - (u - 26) / 80 - (q > 6.8 ? 0.3 : 0), x, y);
        const rib = ((u - 43.5) / (1 + q * 0.03) + 60) % 3.2;
        return tone(lacquer, (rib < 1 ? 0.56 : rib > 2.4 ? 0.1 : 0.28) - (u - 43) / 90, x, y);
      });
      ell(43.5, 11, 3.5, 2.5, gold);
      dot(43.5, 11, 0.8, red[12]);
      for (let x = 28; x < 61; x += 3.6) dot(x, top(x) + 6.5, 0.4, lacquer[4]);
    });
  });
  const shaft = layer(() => {
    seg(18, 40, 33, 46, 1.4, 1.4, grain);
    for (const x of [21, 28]) seg(x, 40 + (x - 18) * 0.4 - 1.4, x - 0.5, 40 + (x - 18) * 0.4 + 1.4, 0.5, 0.5, gold);
  });
  const legsBack = layer(() => {
    for (const [x, d] of [[14, 0], [26, 1]]) {
      seg(x, 46, x + (d ? 1 : -1), 58, 2.4, 2, (v, u, w, px, py) => hide(v * 0.55, u, w, px, py));
      box(x + (d ? -0.8 : -2.8), 58.4, 4.4, 2.4, lacquer[5]);
    }
  });
  const trunk = layer(() => {
    ell(20, 42, 12, 9, hide);
    path([[24, 36], [28.5, 39], [29.5, 44]], 0.45, fur[8]);
    path([[14, 48], [19, 49.6], [25, 49]], 0.45, fur[3]);
  });
  function legs(a) {
    for (const [x, up] of [[11, a], [23, !a]]) {
      part(() => {
        seg(x, 46, x, up ? 57 : 59, 2.8, 2.3, hide);
        box(x - 2.2, up ? 57.8 : 59.8, 5.2, 3, lacquer);
        line(x + 0.3, up ? 58 : 60, x + 0.3, up ? 60.2 : 62.2, 0.4, lacquer[1]);
      });
    }
  }
  const harness = layer(() => {
    box(17, 33, 4, 17, (v, u, w, x, y) => tone(red, v + ((w + u) % 3 < 1 ? -0.28 : 0.12), x, y));
    dot(19, 49.5, 1.3, gold[18]);
  });
  const headParts = layer(() => {
    part(() => {
      chain([[11, 31], [8, 30], [6, 28], [6, 26], [7, 24]], 1.6, 0.6, horn);
      chain([[16, 31], [18.5, 30], [20, 28], [20, 26], [19, 24]], 1.6, 0.6, horn);
      ell(19, 34, 3.8, 2, hide, 0.3);
      ell(19.6, 34.2, 2, 0.8, hex("8a5a78"), 0.3);
    });
    part(() => {
      ell(13, 37, 7, 7.5, hide);
      ell(10, 43, 5.5, 3.8, ramp("2e2638 5a5070 8a80a0 b4aac8"));
      for (const x of [8, 12]) ell(x, 43, 0.6, 0.9, fur[0]);
      path([[7.5, 45.4], [10, 46], [13, 45]], 0.45, fur[2]);
      for (const x of [9.5, 16]) {
        ell(x, 36, 1.2, 1.6, hex("ffffff"));
        ell(x + 0.2, 36.4, 0.7, 1, fur[0]);
        dot(x - 0.1, 35.8, 0.25, hex("ffffff"));
        line(x - 1.8, 33.8, x + 1.6, 34.3, 0.7, fur[1]);
      }
      for (let k = 0; k < 6; k++) line(12 + k * 0.6, 30.4, 11 + k * 0.9, 32.2 + (k % 2), 0.45, fur[11]);
    });
    part(() => {
      line(11, 46, 16, 47, 0.8, gold[12]);
      ell(13, 49, 2, 2, gold);
      line(11.8, 49.6, 14.2, 49.6, 0.45, gold[2]);
      dot(12.3, 48.2, 0.35, gold[23]);
    });
  });

  function scene(t, ph) {
    const jolt = t % 12 < 6 ? 0 : 1;
    const q = t % 12;
    put(cache("wf" + q, () => wheel(52, 47, 11, q * PI / 72, true)));
    put(cabin, 0, jolt);
    put(shaft);
    put(cache("wn" + q, () => wheel(43, 49, 13, q * PI / 72, false)));
    const sw = R(sin(ph * 2) * 6) / 2;
    part(() => {
      chain([[29, 38], [32, 40], [33, 43], [32.4 + sw * 0.5, 46], [32 + sw, 50]], 1.3, 0.9, hide);
      ell(32 + sw, 52.4, 2, 3.2, hide);
      for (let k = -2; k <= 2; k++) line(32 + sw + k * 0.6, 51, 32 + sw * 1.2 + k, 55.6, 0.45, fur[k < 0 ? 12 : 5]);
    });
    put(legsBack);
    put(trunk);
    const up = t % 24 < 12;
    put(cache("legs" + up, () => legs(up)));
    put(harness);
    put(headParts, 0, t % 24 < 12 ? 0 : 1);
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
return ox_cart_gissha_hi;
},
function(){
const autogyro_hi = (() => {
  // ジャイロコプター　12fps・48コマ
  const S = 73, OX = 3, OY = 1, P = 48;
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

  const red = ramp("4a0818 8a1024 c42030 ec3d3c ff7a62 ffd0c0");
  const steel = ramp("241f36 3a3550 68678a 9a9fbc cdd4e8 ffffff");
  const gold = ramp("6e3a0c a86a14 e0a020 ffcb3d ffe878 fffad0");
  const rubber = ramp("0e0a12 17121f 2b2438 453a5a 6a5c82");
  const jacket = ramp("101a40 1c2c5e 2a52a0 3b87d4 6cc4ee");
  const paint = (v, u, w, x, y) => {
    let k = v * 0.92 + (vn(x * 0.07, y * 0.3) - 0.5) * 0.08;
    return tone(red, k, x, y);
  };
  function tyre(cx, cy) {
    part(() => {
      ell(cx, cy, 4.2, 4.2, rubber);
      ell(cx, cy, 2.2, 2.2, steel);
      for (let k = 0; k < 5; k++) dot(cx + cos(k * PI * 0.4) * 1.3, cy + sin(k * PI * 0.4) * 1.3, 0.28, steel[4]);
      dot(cx, cy, 0.5, steel[22]);
    });
  }
  const airframe = layer(() => {
    part(() => seg(36, 40, 56, 37, 2.2, 1.5, steel));
    part(() => {
      poly([[50, 42], [57, 27], [64, 26], [61, 38], [58, 43]], (v, u, w, x, y) => w < 31 ? tone(steel, 0.95 - (u - 55) / 40, x, y) : paint(v + 0.05, u, w, x, y));
      line(55.4, 32, 62.6, 31.4, 0.7, steel[18]);
      line(57.5, 41, 60.5, 29, 0.4, red[5]);
    });
    part(() => {
      seg(34, 36, 31, 16, 1.4, 1.4, steel);
      seg(43, 38, 32, 22, 0.9, 0.9, steel);
      for (const [x, y] of [[33.6, 33], [31.6, 20]]) dot(x, y, 0.45, steel[2]);
    });
    part(() => {
      for (const [a, b] of [[19, 14], [30, 35]]) { seg(a, 47, b, 55, 0.6, 0.6, steel); seg(a + 1.4, 47, b + 1.2, 55, 0.45, 0.45, steel); }
      seg(12, 52, 14, 55, 1, 1, steel);
    });
    tyre(14, 56);
    tyre(36, 56);
  });
  const pilot = layer(() => {
    part(() => {
      seg(27, 36, 26, 30, 4.5, 3.5, jacket);
      path([[24.5, 29.5], [28, 32], [27.4, 36]], 0.45, jacket[4]);
    });
    part(() => {
      ell(24, 25, 5.5, 5.5, gold);
      line(21, 21.6, 27.6, 22.4, 0.7, red[12]);
      ell(21, 26, 3, 2.8, ramp("b8745a d9966c f2b48c ffd5b0"));
      box(18.6, 22.6, 6.6, 1.1, rubber[6]);
      ell(20.5, 25, 1.9, 1.6, steel[8]);
      ell(20.4, 25, 1.2, 1, ramp("1c2c5e 3b87d4 c6f0ff"));
      dot(19.9, 24.5, 0.35, steel[23]);
      path([[19.4, 27.8], [20.8, 28.2]], 0.45, hex("8a4a3a"));
      ell(26.6, 26, 1.6, 2.2, red);
    });
    part(() => {
      seg(28, 31, 36, 31, 2, 1.5, jacket);
      ell(36, 31, 1.7, 1.6, rubber);
    });
  });
  const hull = layer(() => {
    part(() => {
      poly([[6, 42], [10, 36], [18, 34], [30, 36], [42, 35], [44, 43], [36, 49], [18, 50], [9, 47]], (v, u, w, x, y) => {
        if (w > 43.4 && w < 45.6) return tone(steel, 1 - (u - 6) / 70, x, y);
        const k = 0.9 - (w - 34) / 22 - (u - 6) / 160 + (abs(w - 38) < 0.7 && u < 34 ? 0.16 : 0);
        return tone(red, k + (vn(x * 0.06, y * 0.3) - 0.5) * 0.1, x, y);
      });
      for (const x of [20, 30]) path([[x, 36.5], [x - 0.6, 43]], 0.4, red[5]);
      for (let x = 10; x < 42; x += 3.2) dot(x, 47.3, 0.25, red[20]);
      path([[10, 39], [12, 37.6], [15, 37]], 0.8, red[22]);
      for (let k = 0; k < 4; k++) line(33 + k * 1.8, 39.4, 32.4 + k * 1.8, 42, 0.6, red[3]);
      ell(8.5, 42, 1.6, 1.6, gold);
    });
    part(() => {
      poly([[13, 36], [18, 30], [20, 35]], (v, u, w, x, y) => tone(ramp("3b87d4 6cc4ee c6f0ff ffffff"), 0.9 - (u - 13) / 12 + ((u + w) % 4 < 0.9 ? 0.4 : 0), x, y));
      path([[13, 36], [18, 30], [20, 35]], 0.6, steel[18]);
    });
  });
  function pusher(q) {
    const s = abs(sin(q * PI / 3));
    part(() => {
      ell(47, 38, 2.4, 9 + 6 * s, (v, u, w, x, y, a, b) => tone(steel, v + (abs(b) > 0.8 ? 0 : (y % 3 === 0 ? -0.16 : 0.02)), x, y));
      for (const k of [29 - 6 * s, 45 + 6 * s]) box(45, R(k), 5, 3, gold);
      ell(46, 38, 3, 3, steel);
      dot(45.4, 37.4, 0.7, steel[23]);
    });
  }
  function rotor(q) {
    const a = q * PI / 8;
    const len = 27 * (0.45 + 0.55 * abs(cos(a)));
    const tilt = sin(a) * 2.5;
    part(() => {
      for (const s of [-1, 1]) {
        chain([[31, 13], [31 + s * len, 13 + s * tilt]], 1.8, 1.4, (v, u, w, x, y, al, b) => {
          if (al > len - 4) return tone(gold, v + 0.05, x, y);
          return tone(steel, v + (abs(b) < 0.18 ? -0.2 : 0.02), x, y);
        });
      }
    });
    part(() => {
      ell(31, 13, 3, 2.6, red);
      ell(31, 11.4, 1.5, 1.2, steel);
      dot(29.8, 12, 0.5, red[23]);
    });
  }

  function scene(t, ph) {
    const bob = R(2 * sin(ph) * Z) / Z;
    put(airframe, 0, bob);
    put(pilot, 0, bob);
    put(hull, 0, bob);
    put(cache("p" + (t % 3), () => pusher(t % 3)), 0, bob);
    part(() => {
      for (let k = 0; k < 3; k++) {
        const x = 51 + (t + k * 2) % 6, y = 31 + k * 6 + bob;
        line(x, y, x + 2.6, y, 0.45, steel[14]);
      }
    });
    put(cache("r" + (t % 16), () => rotor(t % 16)), 0, bob);
    part(() => {
      for (let x = 12; x < 52; x += 6) line(x + (t % 6), 9 + bob, x + (t % 6) + 2.2, 9 + bob, 0.45, steel[15]);
    });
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
return autogyro_hi;
},
function(){
const fish_creel_hi = (() => {
  // 魚籠　12fps・48コマ
  const S = 74, OX = 5, OY = 5, P = 48;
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

  const bamboo = ramp("2a140e 4a2418 733828 a0542c cc7c3e eeb066 ffe0a0");
  const strap = ramp("0e1838 1c2c5e 2a52a0 3b87d4 6cc4ee");
  const fish = ramp("241f36 4a4666 8a8fb0 c4cce2 eef1fc ffffff");
  const water = ramp("2a52a0 3b87d4 6cc4ee c6f0ff ffffff");
  const webbing = (v, u, w, x, y, a, b) => tone(strap, v + (((a * 1.8 + b * 1.2) % 1.6 + 1.6) % 1.6 < 0.55 ? -0.18 : 0.06), x, y);
  const rope = (v, u, w, x, y, a, b) => tone(bamboo, v * 0.9 + (sin(a * 3.6 + b * 2.4) > 0.3 ? 0.1 : -0.2), x, y);
  const backStrap = layer(() => chain([[15, 43], [10, 42.5], [7, 40], [6.5, 35], [8, 31], [11, 29.4], [15, 29], [22, 30]], 1.6, 1.6, webbing));
  const half = w => w < 33 ? 12 - (w - 28) * 0.5 : w < 36 ? 9.5 : w < 50 ? 9.5 + 10.5 * sin((w - 36) / 14 * PI / 2) : 20 - (w - 50) * (w - 50) * 0.09;
  const basket = layer(() => {
    part(() => area(12, 28.6, 54, 61.5, (u, w, x, y) => {
      const h = half(w) + 0.4;
      const n = (u - 33) / h;
      if (w < 28.6 || w > 61.4 || abs(n) > 1) return 0;
      const around = Math.asin(n) * 8.2 + 40, row = floor(w / 2.1);
      const col = floor(around / 2 + (row & 1) * 0.5);
      const fx = around / 2 + (row & 1) * 0.5 - col, fy = w / 2.1 - row;
      const over = ((col + row) & 1) === 0;
      let k = 0.66 - n * 0.36 - (n * n) * 0.14 + (n > -0.6 && n < -0.25 ? 0.12 : 0) - (w > 55 ? (w - 55) / 30 : 0);
      k += over ? 0.13 - abs(fy - 0.45) * 0.3 : -0.14 + abs(fx - 0.5) * 0.16;
      if (fy > 0.82) k -= 0.26;
      if (fx < 0.14) k -= 0.2;
      return tone(bamboo, k + (h2(col, row) - 0.5) * 0.16, x, y);
    }));
    for (const x of [24, 33, 42]) path([[x + (x - 33) * -0.2, 31], [x, 37], [x + (x - 33) * 0.55, 50], [x + (x - 33) * 0.4, 58]], 0.8, bamboo[x < 30 ? 19 : 8]);
    part(() => {
      chain([[21, 29], [45, 29]], 2, 2, (v, u, w, x, y) => tone(bamboo, v + (sin(u * 2.4 + w * 2) > 0.45 ? -0.24 : 0.1), x, y));
    });
    part(() => chain([[19, 60], [47, 60]], 2, 2, (v, u, w, x, y) => tone(bamboo, v * 0.85 + (sin(u * 2.4 - w * 2) > 0.45 ? -0.2 : 0.05), x, y)));
    part(() => chain([[23, 36], [43, 36]], 1.4, 1.4, rope));
  });
  const frontStrap = layer(() => chain([[15, 43], [20, 45], [25, 46], [33, 46.6], [40, 46], [47, 44.4], [52, 42]], 2, 2, webbing));
  function sparkDrop(x, y, r) {
    ell(x, y, r, r * 1.25, water);
    dot(x - r * 0.3, y - r * 0.4, r * 0.3, water[23]);
  }
  function catchFish(flip, jy) {
    const tx = 50 + flip * 2, ty = 14 + flip * 5 + jy;
    part(() => {
      poly([[39, 15 + jy], [tx, ty - 9], [tx - 3, ty], [tx + 5, ty + 5], [39, 20 + jy]], (v, u, w, x, y) => tone(fish, v * 0.72 + (sin((w - ty) * 2.6 - (u - 40) * 0.8) > 0.5 ? -0.16 : 0.06), x, y));
    });
    part(() => {
      poly([[28, 11 + jy], [35, 4 + jy], [37, 13 + jy]], (v, u, w, x, y) => tone(fish, v * 0.7 + (sin(u * 3 + w) > 0.5 ? -0.14 : 0.04), x, y));
      poly([[29, 18 + jy], [35, 26 + jy], [36.5, 18 + jy]], (v, u, w, x, y) => tone(fish, v * 0.6 + (sin(u * 3 - w) > 0.5 ? -0.14 : 0), x, y));
    });
    part(() => {
      chain([[15.5, 18.5 + jy], [21, 17 + jy], [27, 14 + jy], [33, 15 + jy], [41, 18 + jy]], 4, 2.6, (v, u, w, x, y, a, b) => {
        let k = v * 0.74 + 0.22;
        if (b < -0.3) k -= 0.34;
        else if (cells(u, w, 1.5) > 0.45) k -= 0.14;
        if (abs(b) < 0.1 && a > 8) k = 0.3;
        return tone(fish, k, x, y);
      });
      ell(23, 15.5 + jy, 6, 4.6, (v, u, w, x, y) => tone(fish, v * 0.75 + 0.24 - (w < 14 + jy ? 0.3 : 0), x, y));
      ell(21.2, 14.6 + jy, 2, 2, hex("ffffff"));
      ell(21.4, 14.8 + jy, 1.2, 1.3, fish[0]);
      dot(20.9, 14.2 + jy, 0.35, hex("ffffff"));
      path([[25.6, 11.8 + jy], [27.4, 15 + jy], [26.4, 19 + jy]], 0.55, fish[7]);
      path([[16, 18.6 + jy], [19, 18.8 + jy]], 0.55, fish[3]);
    });
  }

  function scene(t, ph) {
    const flip = sin(t * PI / 4);
    const jy = R(2 * sin(ph * 2) * 2) / 2;
    put(backStrap);
    put(cache("f" + (t % 8) + "_" + jy, () => catchFish(flip, jy)));
    put(basket);
    put(frontStrap);
    const sw = R(sin(ph) * 2) / 2;
    part(() => {
      chain([[46, 47], [48 + sw * 0.5, 50], [50 + sw, 53], [53 + sw, 57]], 1.5, 1.2, webbing);
      seg(46, 47, 45, 55, 1.4, 1.2, webbing);
      for (const [x, y] of [[53 + sw, 57], [45, 55]]) for (let k = -1; k <= 1; k++) line(x + k * 0.5, y + 0.4, x + k * 1.1, y + 2.8, 0.45, strap[9 + k * 3]);
      ell(46, 45, 3, 3, webbing);
      dot(45, 44, 0.6, strap[23]);
    });
    part(() => {
      for (const [x0, y0, vx, off] of [[17, 24, -9, 0], [45, 27, 12, 8], [20, 27, -10, 16], [46, 26, 8, 4]]) {
        const u = ((t + off) % 24) / 24;
        sparkDrop(x0 + vx * u, y0 - 14 * u + 20 * u * u, u < 0.5 ? 1.2 : 0.75);
      }
    });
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
return fish_creel_hi;
},
function(){
const paste_brush_pail_hi = (() => {
  // 刷毛とのり桶　12fps・48コマ
  const S = 75, OX = 6, OY = 6, P = 48;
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
  const paste = ramp("8a8fb0 b4bcd8 cdd4e8 eef1fc ffffff");
  const iron = ramp("241f36 4a4666 68678a 9a9fbc cdd4e8 ffffff");
  const hair = ramp("8a7a8a b4aab8 d8d0d8 f2eee8 ffffff");
  const grain = (v, u, w, x, y, a, b) => tone(wood, v + (sin(b * 8 + vn(a * 0.4, b * 2) * 5) > 0.55 ? -0.15 : 0.05), x, y);
  const rimW = v => 37 + 7 * Math.sqrt(max(0, 1 - v * v));
  const pail = layer(() => {
    part(() => ell(28, 37, 22, 7, (v, u, w, x, y, a, b) => {
      const ring = hypot(a, b);
      let k = 0.66 - a * 0.14 - b * 0.16 + (sin(ring * 30 + vn(u * 0.4, w) * 3) > 0.7 ? -0.14 : 0);
      if (abs(sin(Math.atan2(b, a) * 8)) < 0.1) k -= 0.24;
      return tone(wood, k, x, y);
    }));
    part(() => ell(28, 37, 19, 5, (v, u, w, x, y, a, b) => tone(paste, b < -0.55 ? 0.2 : 0.74 + b * 0.16 + (vn(u * 0.35, w * 0.9) - 0.5) * 0.3, x, y)));
    part(() => area(5.5, 37, 50.5, 62.5, (u, w, x, y) => {
      const v = (u - 28) / 22.4;
      if (abs(v) > 1) return 0;
      const rim = rimW(v), bot = 55 + 7 * Math.sqrt(max(0, 1 - v * v * 1.25)) - (abs(v) > 0.85 ? 2 : 0);
      if (w < rim || w > bot + 0.4) return 0;
      const h = w - rim;
      const around = Math.asin(v) * 14 + 30, stave = around / 5.2, f = stave - floor(stave);
      let k = 0.68 - v * 0.34 - v * v * 0.12 + (v > -0.6 && v < -0.3 ? 0.1 : 0);
      if ((h >= 3 && h < 6) || (h >= 13 && h < 16)) {
        const q = h >= 13 ? h - 13 : h - 3;
        return tone(iron, k + (q < 0.8 ? 0.22 : q > 2.2 ? -0.24 : 0) - 0.06 + (h2(x, y) - 0.5) * 0.08, x, y);
      }
      if (f < 0.1) k -= 0.3;
      else if (f < 0.2) k += 0.14;
      if (sin(around * 4.5 + vn(u * 0.5, w * 0.2) * 7) > 0.72) k -= 0.12;
      return tone(wood, k + (h2(floor(stave), 7) - 0.5) * 0.12, x, y);
    }));
    for (let x = 10; x <= 46; x += 9) {
      const v = (x - 28) / 22.4;
      for (const h of [4.4, 14.4]) { dot(x, rimW(v) + h, 0.55, iron[2]); dot(x - 0.2, rimW(v) + h - 0.3, 0.3, iron[20]); }
    }
  });
  const brush = layer(() => {
    const by = 34;
    part(() => {
      chain([[43, by - 13.4], [48, by - 17.4], [53, by - 21]], 2.8, 3.2, grain);
      ell(51.2, by - 19.6, 1.3, 1.3, wood[1]);
      path([[48, by - 17.4], [50, by - 19.4]], 0.6, hex("d02432"));
    });
    part(() => {
      poly([[25, by - 11], [42, by - 19], [48, by - 8], [31, by]], (v, u, w, x, y) => {
        const along = u * 0.9 - (w - by) * 0.43, across = u * 0.43 + (w - by) * 0.9;
        return tone(wood, v * 0.9 + (sin(across * 2.6 + vn(along * 0.2, across) * 5) > 0.55 ? -0.14 : 0.06), x, y);
      });
      path([[26.2, by - 11], [41.6, by - 18.2]], 0.7, wood[21]);
    });
    part(() => {
      poly([[29, by - 6], [47, by - 14], [49, by - 9], [31, by - 1]], (v, u, w, x, y) => tone(wood, v * 0.5 + (u % 3.4 < 1.7 ? 0.22 : 0), x, y));
      for (const [x, y] of [[33, by - 5.6], [39, by - 8.4], [45, by - 11]]) { dot(x, y, 0.75, iron[16]); dot(x - 0.2, y - 0.2, 0.3, iron[23]); }
    });
    part(() => {
      poly([[30, by - 1], [49, by - 10], [53, by - 1], [51, by], [50, by + 3], [47, by + 2], [46, by + 6], [43, by + 5], [42, by + 9], [39, by + 8], [37, by + 11], [32, by + 8]], (v, u, w, x, y) => {
        const s = u * 2 - (w - by);
        const strand = sin(s * 2.7 + vn(s * 0.9, w * 0.2) * 4);
        return tone(hair, v * 0.6 + 0.4 + strand * 0.2 - max(0, (w - by - 4) / 40), x, y);
      });
    });
  });

  function scene(t, ph) {
    const lift = R((5 - 5 * cos(ph)) * Z) / Z;
    const by = 34 - lift;
    put(pail);
    part(() => {
      const sx = 26 + sin(ph) * 2;
      line(sx - 6, 38, sx + 5, 38.6, 0.8, paste[22]);
      line(20, 36, 29, 35, 0.6, paste[23]);
      line(sx + 2, 40, sx + 8, 39.6, 0.5, paste[20]);
    });
    put(brush, 0, -lift);
    part(() => {
      if (by + 10 > 36) {
        ell(34, 38.4, 11, 3.2, (v, u, w, x, y, a, b) => tone(paste, 0.72 - b * 0.12 + (abs(hypot(a, b) - 0.72) < 0.14 ? (b < 0 ? -0.2 : 0.24) : 0), x, y));
        path([[27, 38.6], [31, 39.8], [37, 39.8], [41, 38.6]], 0.5, paste[9]);
      } else {
        const end = min(37, by + 14 + sin(ph * 2) * 2);
        ell(33, by + 7, 3.5, 2.5, paste);
        ell(39, by + 6, 2.8, 2, paste);
        chain([[34, by + 8], [34, (by + 8 + end) / 2], [34, end]], 1.6, 0.8, paste);
        ell(34, end, 2, 2.4, paste);
        dot(33.3, end - 0.8, 0.45, paste[23]);
        line(14 + 17, 38.6, 37, 38.6, 0.7, paste[22]);
      }
      const u = (t % 16) / 16;
      if (lift > 5) ell(43, by + 6 + u * u * 16, 1, 1.4, paste);
    });
    spark(16, 33, t % 24 < 12 ? 1.2 : 2.2, hex("c6f0ff"));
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
return paste_brush_pail_hi;
},
function(){
const flint_steel_hi = (() => {
  // 火打ち石　12fps・48コマ
  const S = 71, OX = 5, OY = -6, P = 48;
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

  const stone = ramp("17121f 2b2438 453a5a 6a5c82 9a9fbc cdd4e8");
  const iron = ramp("1c1830 3a3550 68678a 9a9fbc cdd4e8 eef1fc ffffff");
  const tow = ramp("5a3208 8a5412 cf8d1e e8b860 ffe09a fff4d0");
  const fire = ramp("8a2008 ee6a1a ffa030 ffd050 fff09a ffffff");
  function facet(pts, base) {
    poly(pts, (v, u, w, x, y) => {
      let k = base + (vn(x * 0.22, y * 0.22) - 0.5) * 0.3 + (vn(x * 0.7, y * 0.7) - 0.5) * 0.14 - (w - 26) / 140;
      if (h2(x, y) > 0.95) k += 0.18;
      return tone(stone, k, x, y);
    });
  }
  const flint = layer(() => {
    const p = [[7, 30], [12, 18], [22, 15], [31, 23], [29, 34], [19, 40], [10, 38]];
    facet(p, 0.34);
    facet([p[0], p[1], p[2], [19, 25]], 0.58);
    facet([p[1], p[2], [20, 20]], 0.76);
    facet([p[2], p[3], [19, 25]], 0.48);
    facet([[19, 25], p[3], p[4], p[5]], 0.3);
    facet([p[4], p[5], p[6], [19, 25]], 0.2);
    path([p[1], p[2], p[3]], 0.55, stone[20]);
    path([p[0], [19, 25], p[3]], 0.45, stone[17]);
    path([[19, 25], p[5]], 0.45, stone[14]);
    path([[13, 19.4], [18.6, 17.4]], 0.6, stone[23]);
    path([[21, 27], [23.6, 31], [23, 34.5]], 0.45, stone[3]);
  });
  const steel = layer(() => {
    part(() => area(32.5, 11.5, 55, 43, (u, w, x, y) => {
      const v = (w - 27) / 15.4;
      if (abs(v) > 1 || u < 32.6) return 0;
      const wide = 21 * Math.sqrt(1 - v * v), q = u - 33;
      if (q > wide + 0.4) return 0;
      let k = 0.62 - q / 60 - v * 0.2 + (vn(x * 0.9, y * 0.12) - 0.5) * 0.16;
      if (q < 1.7) k = 0.95 - v * 0.1;
      else if (q < 3.6) k = 0.76 - v * 0.16;
      else if (q > wide - 1.6) k = v < 0 ? 0.6 : 0.2;
      else if (abs(q - wide + 4) < 0.55) k -= 0.24;
      return tone(iron, k, x, y);
    }));
    part(() => {
      ell(46, 27, 3.4, 5, ramp("0e0a12 17121f 2b2438 453a5a"));
      path([[43, 29], [43.6, 25], [45, 22.4]], 0.5, iron[9]);
    });
    path([[39, 17], [46, 19], [50, 23]], 0.55, iron[21]);
    dot(40, 16, 0.55, iron[23]);
    for (const [x, y] of [[38, 38], [44, 37]]) { ell(x, y, 1.1, 1.1, iron); dot(x, y, 0.4, iron[2]); }
  });
  const nest = layer(() => {
    ell(32, 55, 19, 6, (v, u, w, x, y) => tone(tow, v * 0.55 + (vn(x * 0.5, y * 0.9) - 0.5) * 0.5 + 0.12, x, y));
    for (let k = 0; k < 110; k++) {
      const a = k * 2.4, x = 32 + cos(a) * (3 + (k % 9) * 1.55), y = 54.6 + sin(a) * (1 + k % 5);
      const ex = x + cos(a * 1.7) * 7.5, ey = y + sin(a * 1.7) * 3.4;
      path([[x, y], [(x + ex) / 2, (y + ey) / 2 - 1], [ex, ey]], 0.45, tow[6 + (k * 7) % 18]);
    }
  });
  const gaps = [9, 10, 11, 11, 10, 9, 6, 3, 0, 0, 1, 3, 4, 5, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9];

  function scene(t, ph) {
    const c = t % 24, gap = gaps[c], lit = c >= 9 && c < 22;
    put(nest);
    const big = lit ? [2, 3, 5, 7, 9, 10, 11, 11, 10, 8, 6, 4, 2][c - 9] : 0;
    if (big) {
      const w = R(sin(t * PI / 2) * 1.5 * 2) / 2;
      part(() => {
        poly([[32 - big * 0.7, 53], [32 - big * 0.62, 52 - big * 0.55], [32 - big * 0.34, 52 - big * 0.5], [32 + w, 52 - big * 1.4], [32 + big * 0.3, 52 - big * 0.6], [32 + big * 0.6, 52 - big * 0.85], [32 + big * 0.7, 53], [32, 57]],
          (v, u, y, px, py, a, b) => tone(fire, 0.12 + b * 0.36, px, py));
        ell(32 + w * 0.3, 53, big * 0.45, big * 0.55, (v, u, y, px, py, a, b) => tone(fire, 0.96 - hypot(a, b) * 0.46, px, py));
        dot(32, 53.4, max(0.5, big * 0.14), fire[23]);
      });
    } else {
      part(() => {
        ell(32.5, 53, 1.8, 1.1, fire[c < 9 && c > 6 ? 11 : 4]);
        dot(32.5, 53, 0.45, fire[c < 9 && c > 6 ? 17 : 9]);
      });
    }
    put(flint, -R(gap / 2) + 1, 0);
    put(steel, R(gap / 2) - 1, 0);
    if (c >= 8 && c < 17) {
      const u = c - 8;
      part(() => {
        for (let k = 0; k < 11; k++) {
          const a = k * 0.62 - 1.9 + (k % 2) * 0.3, sp = 2 + (k % 3);
          const x = 31 + cos(a) * sp * u * 0.9, y = 28 + sin(a) * sp * u * 0.7 + u * u * 0.3;
          line(x - cos(a) * 2, y - sin(a) * 2, x, y, 0.55, fire[u < 4 ? 11 : 6]);
          dot(x, y, u < 3 ? 0.55 : 0.4, fire[u < 3 ? 21 : 13]);
        }
      });
      if (u < 3) spark(31, 28, 6 - u, hex("ffcb3d"), hex("fffad0"));
      if (u > 1 && u < 7) spark(31, 34 + u * 3, 1.1, hex("ee6a1a"), hex("ffd050"));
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
return flint_steel_hi;
},
function(){
const sensitive_plant_hi = (() => {
  // オジギソウ　12fps・48コマ
  const S = 76, OX = 4, OY = 6, P = 48;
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

  const soil = ramp("220f0c 4a2418 733828 a0542c cc7c3e");
  const leaf = ramp("0c2a20 12382e 1f5e3e 2f8a4a 55b84e a4e06a e2f7a8");
  const pink = ramp("6a1c48 a8346a e0599a ff94c0 ffd0e2 fff0f6");
  const stem = (v, u, w, x, y) => tone(leaf, v * 0.8 + (h2(x, y) > 0.86 ? 0.22 : 0), x, y);
  const base = layer(() => {
    ell(34, 59, 20, 4, (v, u, w, x, y) => tone(soil, v * 0.85 + (h2(x >> 1, y >> 1) - 0.5) * 0.45, x, y));
    for (let k = 0; k < 16; k++) ell(17 + k * 2.3, 58.4 + h2(k, 2) * 2.2, 0.9, 0.7, soil);
    part(() => chain([[34, 59], [33.2, 53], [33, 47], [33.4, 41], [34, 34], [33.3, 26], [32, 18]], 1.8, 1.2, stem));
  });
  const fronds = [[33, 50, 8, 46, 0], [34, 49, 59, 47, 1], [33, 37, 10, 23, 1], [34, 36, 58, 25, 2], [32, 24, 26, 6, 2]];
  function frond(x0, y0, x1, y1, delay, front) {
    const dx = x1 - x0, dy = y1 - y0, L = hypot(dx, dy), ux = dx / L, uy = dy / L;
    part(() => chain([[x0, y0], [x1, y1]], 0.6, 0.3, stem));
    for (let k = 0; k < 6; k++) {
      const q = 1 - k * 0.16, bx = x0 + dx * q, by = y0 + dy * q;
      const fold = cl((front - k - delay) / 3, 0, 1);
      const spread = 1.5 - fold * 1.2;
      const len = 7 - (k === 0 ? 2 : 0) - (k > 4 ? 1 : 0);
      for (const side of [-1, 1]) {
        const ex = bx + (ux * cos(spread) - side * uy * sin(spread)) * len;
        const ey = by + (uy * cos(spread) + side * ux * sin(spread)) * len;
        const sx = bx + (ex - bx) * 0.16, sy = by + (ey - by) * 0.16;
        part(() => {
          chain([[sx, sy], [(sx + ex) / 2, (sy + ey) / 2], [ex, ey]], 1.7, 1.05, (v, u, w, x, y, a, b) => {
            let k2 = v * 0.74 + (side < 0 ? 0.24 : 0.1) - fold * 0.1;
            if (abs(b) < 0.17) k2 += 0.2;
            else if ((a * 1.6 - abs(b) * 1.4 + 9) % 1.7 < 0.45) k2 -= 0.13;
            return tone(leaf, k2, x, y);
          });
        });
      }
    }
    part(() => chain([[x0, y0], [x0 + dx * 0.9, y0 + dy * 0.9]], 0.45, 0.25, leaf[14]));
  }
  function flower(x, y, r, ph) {
    part(() => {
      for (let k = 0; k < 36; k++) {
        const a = k * PI / 18 + 0.04 * sin(ph * 2 + k);
        const rr = r + [2.4, 0.8, 1.6, 1.1][k % 4];
        line(x, y, x + cos(a) * rr, y + sin(a) * rr, 0.45, pink[k % 2 ? 13 : 9]);
        if (k % 2) dot(x + cos(a) * rr, y + sin(a) * rr, 0.42, pink[20]);
      }
      ell(x, y, r - 0.6, r - 0.6, (v, u, w, px, py) => tone(pink, v * 0.85 + (cells(u, w, 1.3) < 0.28 ? 0.24 : -0.08), px, py));
      for (const [ax, ay] of [[1, 0], [-2, 1], [0.4, -1.8], [1.6, 1.8]]) dot(x + ax, y + ay, 0.35, hex("fff09a"));
    });
  }

  function scene(t, ph) {
    const front = t < 24 ? t / 2 : (48 - t) / 2;
    put(base);
    fronds.forEach((f, i) => put(cache(i + "_" + cl(front - f[4], 0, 8), () => frond(...f, front))));
    const s = R(sin(ph) * 2) / 2;
    part(() => {
      chain([[34, 34], [38, 24], [43, 17], [45 + s, 13]], 0.75, 0.75, stem);
      chain([[33, 50], [27, 42], [23, 37], [22 - s, 36]], 0.75, 0.75, stem);
    });
    put(cache("fa" + t % 24, () => flower(45 + s, 13, 5, ph)));
    put(cache("fb" + t % 24, () => flower(22 - s, 36, 4, ph)));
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
return sensitive_plant_hi;
},
function(){
const balloon_vine_hi = (() => {
  // フウセンカズラ　12fps・48コマ
  const S = 74, OX = 3, OY = 4, P = 48;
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

  const vineC = ramp("0c2a20 1f5e3e 2f8a4a 55b84e a4e06a e2f7a8");
  const pod = ramp("1c4a34 2f8a4a 4aa84a 78cc58 a4e06a d2f490 f8ffd0");
  const seedC = ramp("0e0a12 17121f 2b2438 453a5a 8a80a0");
  const cream = ramp("b4a070 e4d4a8 fff8e4 ffffff");
  const vineM = (v, u, w, x, y, a) => tone(vineC, v * 0.85 + (sin(a * 2.2) > 0.6 ? 0.14 : 0), x, y);
  function leaf(x, y, d) {
    part(() => {
      poly([[x, y], [x + d * 2.4, y - 3], [x + d * 3, y - 4], [x + d * 5, y - 1], [x + d * 7.5, y - 2], [x + d * 11, y - 1], [x + d * 7, y + 2], [x + d * 8, y + 6], [x + d * 5, y + 3.6], [x + d * 3, y + 4]],
        (v, u, w, px, py) => tone(vineC, (w < y + 1 ? 0.72 : 0.48) - (u - x) * d / 60 + (vn(px * 0.3, py * 0.3) - 0.5) * 0.14, px, py));
      for (const [ex, ey] of [[9.6, -0.8], [6.6, 4.4], [3.4, -2.8]]) line(x, y, x + d * ex, y + ey, 0.45, vineC[19]);
      for (const k of [3, 5.5]) { line(x + d * k, y - k * 0.08, x + d * (k + 1.6), y - 1.6, 0.35, vineC[17]); line(x + d * k, y + k * 0.5, x + d * (k + 0.4), y + 2.6 + k * 0.2, 0.35, vineC[5]); }
    });
  }
  const top = layer(() => {
    const vine = [[4, 12], [8, 9], [13, 8], [18, 10.4], [23, 12], [28, 9.4], [34, 8], [39, 9.6], [45, 12], [50, 9.6], [55, 8], [59, 9.4], [63, 12]];
    part(() => chain(vine, 1.5, 1.5, vineM));
    part(() => {
      for (const [x, y, d] of [[13, 8, -1], [45, 12, 1]]) {
        const pts = [[x, y]];
        for (let k = 0; k <= 16; k++) {
          const a = k * 0.55, r = 4.5 - k * 0.24;
          pts.push([x + d * (4 + cos(a) * r), y + 6 + sin(a) * r]);
        }
        path(pts, 0.6, vineC[13]);
      }
    });
    leaf(22, 11, 1); leaf(55, 9, -1); leaf(8, 10, 1);
  });
  // 紙風船の実。稜線と薄皮の脈を持つ
  function balloon(r) {
    return (x, y) => {
      part(() => {
        ell(x, y + r, r, r * 1.08, (v, u, w, px, py, a, b) => {
          const lon = a / Math.sqrt(max(0.05, 1 - b * b));
          let k = v * 0.86 + 0.12;
          for (const m of [-0.62, 0, 0.62]) {
            const d = lon - m;
            if (abs(d) < 0.055) k -= 0.26;
            else if (d < 0 && d > -0.17) k += 0.1;
          }
          if (abs(sin((w - y) * 2.1 + abs(lon - (lon > 0 ? 0.31 : -0.31)) * 9)) < 0.14) k -= 0.1;
          return tone(pod, k + (vn(px * 0.4, py * 0.4) - 0.5) * 0.1, px, py);
        });
        ell(x - r * 0.52, y + r * 0.52, r * 0.14, r * 0.2, pod[23], 0.7);
        dot(x - r * 0.2, y + r * 0.26, 0.35, pod[22]);
        ell(x, y + 0.6, 1.4, 0.9, vineC);
        line(x, y + r * 2.02, x, y + r * 2.18, 0.8, vineC[5]);
      });
    };
  }
  function swing(x0, y0, len, off, ph) {
    const a = 0.16 * sin(ph * 2 + off);
    const x = R((x0 + sin(a) * len) * 2) / 2, y = R((y0 + cos(a) * len) * 2) / 2;
    part(() => chain([[x0, y0], [(x0 + x) / 2 + 0.5, (y0 + y) / 2], [x, y + 0.6]], 0.5, 0.5, vineM));
    return [x, y];
  }
  function split(x, y, s, open) {
    part(() => {
      const shell = k => (v, u, w, px, py) => tone(pod, k - (w - y) / 50 + (sin(u * 1.4 + w * 2.1) > 0.86 ? -0.16 : 0), px, py);
      poly([[x - 1, y], [x - 5 - s * 0.6, y + 2], [x - 7 - s, y + 5], [x - 8 - s, y + 12], [x - 2 - s, y + 17], [x - 4, y + 9]], shell(0.86));
      poly([[x + 1, y], [x + 5 + s * 0.6, y + 2], [x + 7 + s, y + 5], [x + 8 + s, y + 12], [x + 2 + s, y + 17], [x + 4, y + 9]], shell(0.66));
      for (const d of [-1, 1]) path([[x + d, y + 0.6], [x + d * (6 + s), y + 6], [x + d * (6 + s), y + 11.6], [x + d * (2.4 + s), y + 15.6]], 0.4, pod[d < 0 ? 22 : 8]);
    });
    const sy = y + 11 + R(open * 2);
    part(() => {
      line(x, y, x, sy - 5, 0.7, pod[18]);
      ell(x, sy, 5.5, 5.5, (v, u, w, px, py) => tone(seedC, v * 0.9 + (h2(px, py) > 0.92 ? 0.16 : 0), px, py));
      // 白いハート模様
      area(x - 5, sy - 4, x + 5, sy + 5, (u, w, px, py) => {
        const hx = (u - x) / 3.5, hy = -(w - sy - 0.4) / 3.2;
        const q = hx * hx + hy * hy - 0.8;
        return q * q * q - hx * hx * hy * hy * hy < 0 ? tone(cream, 0.9 - (w - sy) / 9 - (u - x) / 16, px, py) : 0;
      });
      dot(x - 3.2, sy - 3, 0.6, seedC[23]);
    });
  }

  function scene(t, ph) {
    put(top);
    let p = swing(14, 9, 14, 0, ph); put(cache("b8", () => balloon(8)(32, 20)), p[0] - 32, p[1] - 20);
    p = swing(54, 9, 10, 2, ph); put(cache("b8", () => balloon(8)(32, 20)), p[0] - 32, p[1] - 20);
    p = swing(27, 11, 29, 4, ph); put(cache("b7", () => balloon(7.5)(32, 20)), p[0] - 32, p[1] - 20);
    p = swing(43, 11, 24, 1, ph);
    const open = cl(t < 24 ? (t - 8) / 6 : (40 - t) / 6, 0, 1);
    if (open < 0.1) put(cache("b9", () => balloon(9)(32, 20)), p[0] - 32, p[1] - 20);
    else {
      split(p[0], p[1], R(open * 5), open);
      if (open >= 1) spark(p[0] + 10, p[1] + 20, t % 6 < 3 ? 1.2 : 2.2);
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
return balloon_vine_hi;
},
function(){
const infusion_pump_hi = (() => {
  // 輸液ポンプ　12fps・48コマ
  const S = 72, OX = 1, OY = 1, P = 48;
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
  const body = ramp("68678a 9a9fbc c4cce2 e4e9f8 f6f8ff ffffff");
  const screen = ramp("06140f 0c2a20 12382e 1c4c3c");
  const liquid = ramp("2a6aa8 3b87d4 6cc4ee a8e4fa d8f6ff ffffff");
  const rubber = ramp("0e0a12 17121f 2b2438 453a5a 6a5c82");
  const tubing = (v, u, w, x, y, a, b) => tone(liquid, b > 0.42 || b < -0.6 ? 0.22 : v * 0.6 + 0.38 + (abs(b + 0.15) < 0.14 ? 0.35 : 0), x, y);
  const stand = layer(() => {
    part(() => box(45, 5, 3.4, 55, (v, u, w, x, y) => {
      const q = (u - 44.5) / 3.4;
      return tone(steel, q < 0.2 ? 0.62 : q < 0.42 ? 0.98 : q < 0.7 ? 0.64 : 0.34, x, y);
    }));
    part(() => {
      seg(35, 7, 56, 7, 1.2, 1.2, steel);
      for (const x of [36, 55]) path([[x, 7.6], [x, 10], [x + (x < 45 ? 1.6 : -1.6), 10.6]], 0.7, steel[13]);
      dot(46.3, 6.6, 1.7, steel[8]);
      dot(45.8, 6, 0.55, steel[23]);
    });
    part(() => { seg(46, 56, 31, 61, 2, 1.6, steel); seg(46, 56, 60, 61, 2, 1.6, steel); ell(46.3, 56, 2.6, 2.2, steel); });
    part(() => {
      for (const [x, y, r] of [[31, 62, 3], [60, 62, 3], [46, 61, 2.5]]) {
        part(() => { ell(x, y, r, r * 0.88, rubber); ell(x, y, r * 0.4, r * 0.36, steel); });
      }
    });
    part(() => {
      line(50, 9.4, 55.4, 9.4, 0.8, steel[10]);
      poly([[51, 11], [60, 11], [62, 14], [61, 28], [58, 31], [53, 31], [50, 28], [49, 14]], (v, u, w, x, y) => {
        const q = (u - 49) / 13;
        const full = w > 17.6 + sin(u * 0.8) * 0.4;
        let k = full ? 0.66 - q * 0.3 - (w - 18) / 70 : 0.94 - q * 0.14;
        if (abs(q - 0.18) < 0.06) k = 0.98;
        if (q > 0.86) k -= 0.2;
        if (full && w < 18.8) k = 0.92;
        return tone(liquid, k, x, y);
      });
      box(52, 14, 6, 1.2, steel[9]);
      for (const y of [22, 25, 28]) line(52, y, 56, y, 0.45, liquid[5]);
      box(53, 31.6, 5, 4.6, (v, u, w, x, y) => tone(liquid, 0.92 - (u - 52.5) / 9, x, y), 1.4);
    });
    part(() => chain([[55, 36], [55.6, 41], [56, 46], [54.6, 51], [52, 55], [47, 55.6], [42, 55], [37, 53.6], [33, 51], [30, 46]], 1.4, 1.4, tubing));
    part(() => chain([[12, 46], [10, 50], [9, 53], [10.4, 56.4], [13, 58], [18, 59.4], [22, 59], [26, 56]], 1.4, 1.4, tubing));
  });
  const unit = layer(() => {
    part(() => box(6, 17, 40, 31, (v, u, w, x, y) => {
      let k = 0.86 - (u - 6) / 200 - (w - 17) / 150;
      if (w < 19.6) k = 1;
      if (u > 42 || w > 44) k = 0.3;
      else if (u > 39.4 || w > 42) k = 0.52;
      return tone(body, k, x, y);
    }, 3));
    part(() => {
      box(9, 20, 33, 13, steel[11], 1.6);
      box(10, 21, 31, 11, (v, u, w, x, y) => tone(screen, 0.3 + ((u + w * 0.8) % 30 > 24 ? 0.4 : 0) + (y % 3 === 0 ? -0.2 : 0), x, y), 1);
    });
    part(() => {
      ell(18, 39, 7.4, 7.4, steel);
      ell(18, 39, 6, 6, rubber);
    });
    for (const [x, y, w, c] of [[29, 34, 6, ramp("0c2a20 2f8a4a 55b84e a4e06a")], [37, 34, 5, ramp("4a0818 a3162a ec3d3c ff9a80")]]) {
      part(() => { box(x, y, w, 4.4, c, 1.2); line(x + 1, y + 0.6, x + w - 2.6, y + 0.6, 0.45, c[22]); });
    }
    part(() => box(29, 41, 13, 3.2, liquid, 1));
    line(31, 42.2, 39, 42.2, 0.45, liquid[22]);
    for (let y = 36; y < 44; y += 1.6) line(8.4, y, 9.8, y, 0.4, body[5]);
  });
  const wave = u => u < 2 ? 27 - u * 2 : u < 4 ? 23 + (u - 2) * 3 : u < 5 ? 29 - (u - 4) * 2 : 27;

  function scene(t, ph) {
    put(stand);
    part(() => {
      const q = t % 8;
      ell(55, 32.6 + q * 0.34, 0.8, q < 2 ? 0.8 : 1.2, liquid[21]);
      for (let k = 0; k < 3; k++) {
        const u = ((t + k * 8) % 24) / 24;
        const x = 55 + (u < 0.3 ? 1 : 1 - (u - 0.3) * 20), y = u < 0.3 ? 37 + u * 40 : u < 0.5 ? 49 + (u - 0.3) * 30 : 55 - (u - 0.5) * 14;
        ell(x, y, 0.85, 0.85, liquid[4]);
        dot(x - 0.2, y - 0.3, 0.3, liquid[23]);
      }
    });
    put(unit);
    part(() => {
      const pts = [];
      for (let x = 0; x <= 28.5; x += 0.5) pts.push([11 + x, wave((x + t / 2) % 12)]);
      path(pts.map(([x, y]) => [x, y + 0.8]), 0.5, hex("2f8a4a"));
      path(pts, 0.65, hex("a4f08a"));
      for (let k = 0; k < 3; k++) box(12 + k * 3, 21.8, 2, 1.4, hex(k === floor(t / 4) % 3 ? "a4e06a" : "2f8a4a"), 0.2);
      for (let k = 0; k < 4; k++) box(32 + k * 2.2, 30, 1.4, 1.2, hex(k <= floor(t / 6) % 4 ? "6cc4ee" : "1c4c3c"), 0.1);
      dot(43, 19.4, 1, hex(t % 16 < 8 ? "a4e06a" : "2f8a4a"));
      for (let k = 0; k < 3; k++) {
        const a = ph * 2 + k * PI * 2 / 3;
        seg(18, 39, 18 + cos(a) * 3.6, 39 + sin(a) * 3.6, 0.9, 0.9, steel);
        ell(18 + cos(a) * 4, 39 + sin(a) * 4, 1.7, 1.7, steel);
        dot(18 + cos(a) * 4, 39 + sin(a) * 4, 0.45, steel[5]);
      }
      chain([[12, 46], [11.6, 40], [13.4, 34.8], [18, 32.6], [22.6, 34.8], [24.4, 40], [26, 47]], 1, 1, tubing);
      ell(18, 39, 2, 2, steel);
      dot(17.4, 38.4, 0.6, steel[23]);
    });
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
return infusion_pump_hi;
},
function(){
const arm_sling_hi = (() => {
  // 三角巾の腕つり　12fps・48コマ
  const S = 74, OX = 3, OY = 5, P = 48;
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

  const shirt = ramp("101a40 1c2c5e 2a52a0 3b87d4 6cc4ee a8dcf6");
  const skin = ramp("8a4a3a b8745a d9966c f2b48c ffd5b0 ffeada");
  const hairC = ramp("220f0c 4a2418 733828 a0542c cc7c3e");
  const cloth = ramp("68678a 9a9fbc cdd4e8 eef1fc ffffff");
  const gauze = ramp("8a7450 b4a070 d8c09a f4e4c0 fff8e4 ffffff");
  const green = ramp("0c2a20 1f5e3e 2f8a4a 55b84e a4e06a f0ffd8");
  const weaveC = (base, fold) => (v, u, w, x, y) => tone(cloth, base + (((x + y) & 3) === 0 ? -0.07 : 0) + (sin(u * 0.55 - w * 0.4 + sin(w * 0.3)) > 0.78 ? -fold : 0), x, y);
  const torso = layer(() => {
    part(() => poly([[9, 63], [10, 36], [15, 25], [26, 21], [38, 21], [48, 26], [53, 36], [55, 63]], (v, u, w, x, y) => {
      let k = 0.64 - (u - 9) / 130 - (w - 21) / 220;
      if (u < 14) k -= 0.14;
      if (u > 46 || w > 58) k -= 0.2;
      if (sin(u * 0.7 + w * 0.22) > 0.9) k -= 0.12;
      return tone(shirt, k + ((x & 1) ? 0 : -0.04), x, y);
    }));
    path([[15, 36], [14, 62]], 0.6, shirt[5]);
    path([[17, 26], [25, 22.6]], 0.8, shirt[20]);
    part(() => {
      box(26, 14, 12, 9, (v, u, w, x, y) => tone(skin, 0.56 - (u - 26) / 36 - (w < 18 ? 0.18 : 0), x, y), 1.4);
      poly([[26, 22], [38, 22], [32, 28]], (v, u, w, x, y) => tone(skin, 0.6 - (u - 26) / 50, x, y));
    });
    path([[25.6, 21.6], [32, 28.4], [38.4, 21.6]], 0.9, shirt[19]);
  });
  const head = layer(() => {
    part(() => ell(32, 10, 9, 7.5, (v, u, w, x, y) => tone(skin, v * 0.55 + 0.42, x, y)));
    part(() => {
      const hair = (v, u, w, x, y) => tone(hairC, v + (sin((u - 32) * 2.4 / (1 + (w - 1) / 14) + vn(u, w * 0.3) * 3) > 0.45 ? 0.14 : -0.14), x, y);
      ell(32, 5, 11, 4.5, hair);
      ell(23, 9, 2.6, 4, hair); ell(41, 9, 2.6, 4, hair);
      for (let k = 0; k < 6; k++) chain([[27 + k * 2.2, 4.6], [25.6 + k * 2.4, 8 + (k % 2) * 0.6]], 1.3, 0.3, hair);
    });
    for (const x of [28, 36]) {
      ell(x, 11.2, 1.3, 1.6, hex("17121f"));
      dot(x - 0.4, 10.5, 0.45, hex("ffffff"));
      line(x - 1.6, 8.9, x + 1.4, 8.7, 0.5, hairC[5]);
      ell(x + (x < 32 ? -0.8 : 0.8), 14, 1.5, 0.8, hex("ff9c94"));
    }
    path([[30, 14.6], [32, 15.4], [34, 14.6]], 0.6, hex("8a4a3a"));
    dot(32.2, 12.8, 0.4, skin[8]);
  });
  function sling() {
    part(() => {
      seg(25, 22, 12, 43, 2, 3, weaveC(0.82, 0.18));
      seg(39, 22, 49, 38, 2, 3, weaveC(0.76, 0.18));
    });
    part(() => {
      poly([[8, 40], [55, 34], [50, 49], [34, 59], [28, 58]], (v, u, w, x, y) => weaveC(w > 52 || u > 44 ? 0.54 : 0.72, 0.2)(v, u, w, x, y));
      path([[12, 43], [30, 56]], 0.6, cloth[8]);
      path([[33, 55], [50, 41]], 0.6, cloth[10]);
      path([[16, 42], [30, 52]], 0.8, cloth[23]);
    });
    part(() => {
      chain([[52, 37], [45, 40], [38, 42], [30, 41.6], [22, 40]], 6, 4.6, (v, u, w, x, y, a, b) => {
        const q = (a + b * 2.2) % 4.4;
        let k = v * 0.72 + 0.24;
        if (q < 0.6) k -= 0.26;
        else if (q < 1.3) k += 0.1;
        return tone(gauze, k + (((x ^ y) & 1) ? -0.04 : 0), x, y);
      });
    });
    part(() => {
      ell(16, 39, 5, 4.2, skin);
      for (let k = 0; k < 3; k++) part(() => seg(13, 37 + k * 2.5, 8.4, 37.2 + k * 2.5, 1.2, 1.1, skin));
      for (let k = 0; k < 3; k++) dot(8.2, 37 + k * 2.5, 0.35, skin[23]);
      part(() => seg(17, 36.4, 13, 34.8, 1.6, 1.1, skin));
    });
    part(() => {
      poly([[14, 44], [33, 48], [54, 37], [50, 49], [34, 59], [28, 58]], (v, u, w, x, y) => weaveC(w > 53 || u > 42 ? 0.6 : 0.82, 0.18)(v, u, w, x, y));
      path([[16, 45], [33, 49], [52, 39]], 0.7, cloth[23]);
      path([[32, 57], [33, 50]], 0.6, cloth[8]);
      for (let k = 0; k < 14; k++) dot(17 + k * 2.4, k < 7 ? 46.6 + k * 0.5 : 50 - (k - 7) * 1.25, 0.25, cloth[7]);
    });
    part(() => {
      ell(38, 23, 3.4, 2.8, weaveC(0.84, 0.1));
      chain([[37, 24.6], [35.6, 28]], 1.3, 0.5, weaveC(0.7, 0.1));
      path([[36.6, 22], [39.4, 23.8]], 0.5, cloth[8]);
    });
  }
  const sl = layer(sling);
  function cross(cy) {
    part(() => {
      box(52, cy - 7, 5.4, 15, green, 1.6); box(47, cy - 2, 15.4, 5.4, green, 1.6);
      box(53.2, cy - 5.8, 2.8, 12.6, (v, u, w, x, y) => tone(green, 0.84 - (w - cy + 6) / 40, x, y), 1);
      box(48.2, cy - 0.8, 13, 2.8, (v, u, w, x, y) => tone(green, 0.84 - (u - 48) / 46, x, y), 1);
      dot(54.2, cy + 0.2, 1.1, green[23]);
    });
  }

  function scene(t, ph) {
    const s = R(sin(ph) * Z) / Z;
    put(torso);
    put(head);
    put(sl, s, 0);
    const cy = R((15 + 2 * sin(ph * 2)) * 2) / 2, big = t % 16 < 8;
    put(cache("c" + cy, () => cross(cy)));
    const rr = big ? 10 : 9;
    part(() => {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const a = rr - 4, b = rr - (big ? 2.4 : 3.4);
        line(54.2 + dx * a, cy + dy * a, 54.2 + dx * b, cy + dy * b, 0.65, green[big ? 17 : 13]);
      }
    });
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
return arm_sling_hi;
}
]);
