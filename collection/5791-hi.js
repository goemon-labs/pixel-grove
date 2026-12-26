window.pixelBatch("5791-hi",[
function(){
const trunk_table_hi = (() => {
  // 旅行鞄のローテーブル　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const hide = ramp("1c0d0a 3a1c10 5a2e18 74401f 8e5428 ac6c34 cf9450 ecc078");
  const strapR = ramp("140806 2a120e 4a2016 6a2e1c 8a4028 a85a38");
  const skinTex = (base) => (v, x, y) => pick(hide, base + (v - 0.6) * 0.45 + (vn(x * 0.6, y * 0.6) - 0.5) * 0.14 + (vn(x * 0.06, y * 0.09) - 0.5) * 0.24, x, y);
  const legs = layer(() => {
    for (const [x, y] of [[15, 46], [49, 46]]) part(() => { poly([[x, y], [x + 4, y], [x + 3, 56], [x + 1, 56]], wood(timber, true), () => 0.3); });
    for (const [x, s] of [[7, -1], [56, 1]]) {
      part(() => { poly([[x, 49], [x + 5, 49], [x + 4 + s, 62], [x + 1 + s, 62]], wood(timber, true), (X) => 0.72 - (X - x) * 0.09); });
      part(() => { box(x + s, 59.6, 5, 3.2, metal(gold, true), 0.8, 0.55); });
    }
  });
  const body = layer(() => {
    part(() => {
      box(6, 34, 56, 19, skinTex(0.44), 1.4, 0.6);
      line(8, 35.2, 60, 35.2, hide[10]);
      for (let x = 8; x < 60; x += 1.8) { line(x, 37, x + 0.9, 37, cream[6]); line(x, 50.8, x + 0.9, 50.8, cream[5]); }
    });
    for (const x of [16, 47]) {
      part(() => { box(x, 34, 5, 19, leather(strapR), 0.3, 0.5); line(x + 0.8, 35, x + 0.8, 52, strapR[11]); line(x + 4.2, 35, x + 4.2, 52, strapR[2]); });
      part(() => { box(x - 1, 36, 7, 5, metal(gold), 1, 0.6); box(x + 0.6, 37.4, 3.8, 2.2, dark, 0.3, 0.2); line(x + 2.4, 36.6, x + 2.4, 40, gold[11], 2); });
    }
    // 旅のシール
    part(() => {
      ell(27, 44, 4.6, 4.6, azure, 0.06);
      poly([[23.6, 46.4], [27, 40.8], [30.4, 46.4]], cream, (x) => 0.9 - (x - 27) * 0.08);
      poly([[25.4, 43.4], [27, 40.8], [28.6, 43.4], [27.6, 42.8], [26.8, 43.6], [26.2, 42.9]], cream, () => 1);
      ell(29.6, 41.6, 0.9, 0.9, gold, 0.2);
    });
    part(() => {
      box(36, 40.6, 9.4, 7.4, crimson, 0.5, 0.6);
      line(37, 42.4, 44.4, 42.4, cream[11], 2);
      ell(40.7, 45.4, 1.5, 1.5, gold, 0.1);
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; dot(40.7 + Math.cos(a) * 2.2, 45.4 + Math.sin(a) * 1.9, gold[10]); }
    });
    for (const [x, y] of [[6, 34], [57, 34], [6, 48], [57, 48]]) part(() => { box(x, y, 5, 5, metal(gold), 1.2, 0.6); ell(x + 2.5, y + 2.5, 0.9, 0.9, gold, -0.2); });
    for (let x = 9; x < 61; x += 5) ell(x + 0.5, 50.4, 0.7, 0.7, gold, 0.1);
    part(() => { box(31, 34, 6, 6, metal(gold), 1.2, 0.62); ell(34, 36.4, 1, 1, INK); line(34, 36.8, 34, 38.4, INK, 2); });
  });
  // ふた（y=34 を下端にして描き、浮き上がりに合わせてずらす）
  const lid = layer(() => {
    const ly = 34;
    part(() => {
      poly([[10, ly - 12], [58, ly - 12], [62, ly - 8], [62, ly], [6, ly], [6, ly - 8]], (v, x, y, lx, py) => {
        return skinTex(py < ly - 9.6 ? 0.76 : py > ly - 2.6 ? 0.22 : 0.5)(v, x, y);
      });
      for (let x = 8; x < 60; x += 1.8) line(x, ly - 7.8, x + 0.9, ly - 7.8, cream[7]);
    });
    for (const x of [16, 47]) part(() => { box(x, ly - 12, 5, 12, leather(strapR), 0.3, 0.66); line(x + 0.8, ly - 11, x + 0.8, ly - 1, strapR[12]); });
    for (let x = 9; x < 61; x += 5) { ell(x + 0.5, ly - 1.8, 0.8, 0.8, gold, 0.15); }
    for (const [x, y] of [[6, ly - 8], [57, ly - 5]]) part(() => { box(x, y, 5, 5, metal(gold), 1.2, 0.62); ell(x + 2.5, y + 2.5, 0.9, 0.9, gold, -0.2); });
    part(() => { box(30, ly - 3, 8, 5.4, metal(gold), 1.4, 0.68); line(31.4, ly - 0.4, 36.6, ly - 0.4, gold[2]); });
  });
  const starRamps = [gold, gold, azure, ramp("8a2c55 c8457a f57fa8 ffb8cc ffe6ee"), leafR];
  const star = (x, y, r, c) => {
    part(() => {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 - Math.PI / 2, b = a + Math.PI / 4;
        const q = k % 2 ? r * 0.36 : r, s = k % 2 ? r : r * 0.36;
        poly([[x, y], [x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(b) * s, y + Math.sin(b) * s]], c, () => (k < 2 || k > 5 ? 0.88 : 0.62) - (k % 2) * 0.12);
      }
      ell(x, y, r * 0.2, r * 0.2, WHITE);
    });
  };

  function scene(f) {
    const ph = f * TAU / N;
    const gapF = 3 + Math.sin(ph) * 1.5, gap = gapF;
    const ly = 34 - gap;
    stamp(legs);
    stamp(body);
    // すき間の光
    part(() => {
      area(8, ly - 0.4, 60, 34.4, (lx, py, x, y) => {
        if (lx < 8 || lx > 60) return 0;
        const d = (34 - py) / gap, mid = 1 - Math.abs(lx - 34) / 30;
        return pick(gold, 0.45 + mid * 0.45 - Math.abs(d - 0.45) * 0.3 + (vn(x * 0.2 + f * 0.5, 2) - 0.5) * 0.18, x, y);
      });
    }, 0);
    stamp(lid, 0, -R(gap * Z));
    // こぼれる旅の星
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 48 / 5) % N) / N;
      const s = k % 2 ? 1 : -1;
      const x = 34 + s * (4 + u * (14 + k * 2.5));
      const y = ly - 8 - Math.sin(u * Math.PI * 0.75) * 15 + (k % 3) * 2;
      const r = u < 0.15 ? 2.6 : u > 0.8 ? 2.6 : 4.1;
      star(x, y, r, starRamps[k]);
      for (let j = 1; j < 4; j++) dot(x - s * (r + j * 1.3) * 0.7, y + (r + j * 1.3) * 0.6, starRamps[k][9], j < 2 ? 2 : 1);
    }
    spark(12, 30 - gap, f % 16 < 8 ? 2.2 : 1.2, hex("ffcb3d"));
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return trunk_table_hi;
},
function(){
const basil_seed_drink_hi = (() => {
  // つぶつぶバジルシード飲料　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const juice = ramp("c8620e e68a18 ffaa28 ffc438 ffda58 ffec88 fff6bc");
  const glass = ramp("737d9a 8d97b0 bcc5d8 dce4f4 f4f8ff ffffff");
  const outline = [[28, 11], [40, 11], [40, 19], [49, 28], [50, 32], [50, 59], [47, 63], [21, 63], [18, 59], [18, 32], [19, 28], [28, 19]];
  const bottle = layer(() => {
    part(() => {
      poly(outline, (v, x, y, lx) => pick(glass, lx < 21 ? 0.96 : lx > 47 ? 0.3 : 0.7, x, y));
    });
  });
  const front = layer(() => {
    // ガラスの映り込み
    for (let y = 31; y < 56; y += 0.4) { dot(20.6, y, WHITE, 2, 1); if (y > 33 && y < 46) dot(22.2, y, WHITE, 1); }
    for (let y = 33; y < 57; y += 0.4) dot(46.8, y, juice[12], 1);
    line(23.6, 26.6, 29, 21, WHITE, 2);
    // 首の帯
    part(() => { box(27, 13.8, 14.4, 4.2, leafR, 0.6, 0.6); line(28.4, 15.6, 40, 15.6, leafR[12], 2); });
    // ふた
    part(() => {
      cyl(26, 4.6, 16.6, 7.4, metal(leafR, true), 0.06);
      for (let x = 28; x < 41; x += 2) { line(x, 6.4, x, 11.4, leafR[3]); line(x + 0.45, 6.4, x + 0.45, 11.4, leafR[11]); }
    });
    part(() => { ell(34.3, 5.2, 8.2, 1.4, leafR, 0.18); }, 0.5);
    // ラベル
    part(() => {
      poly([[18, 46], [34, 49], [50, 46], [50, 55], [34, 58], [18, 55]], (v, x, y, lx) => pick(cream, 0.82 - (lx - 34) * 0.012 + (h2(x, y) - 0.5) * 0.08, x, y));
      line(18.4, 47.2, 34, 50.2, leafR[7]); line(34, 50.2, 49.6, 47.2, leafR[7]);
      line(18.4, 54, 34, 57, leafR[7]); line(34, 57, 49.6, 54, leafR[7]);
    });
    // バジルの葉
    const leaf = (x, y, rx, ry, tx, ty) => part(() => {
      poly([[x - tx, y - ty], [x - ty * 0.62, y + tx * 0.62], [x + tx * 0.45 - ty * 0.5, y + ty * 0.45 + tx * 0.5], [x + tx, y + ty], [x + tx * 0.45 + ty * 0.5, y + ty * 0.45 - tx * 0.5], [x + ty * 0.62, y - tx * 0.62]], leafR, (lx, ly) => 0.66 - (lx - x) * 0.03 - (ly - y) * 0.11);
      line(x - tx * 0.8, y - ty * 0.8, x + tx * 0.8, y + ty * 0.8, leafR[11]);
    });
    leaf(29, 53.6, 5, 2.6, -4.6, -0.6);
    leaf(39, 53.6, 5, 2.6, 4.6, -0.6);
    leaf(34, 51.4, 2.6, 3.4, 0, -3.8);
  });

  function scene(f) {
    const ph = f * TAU / N;
    stamp(bottle);
    // 果汁と液面
    area(20, 22, 48, 61.4, (lx, ly, x, y) => {
      if (lx < 20 || lx > 48) return 0;
      if (ly < 28 && Math.abs(lx - 34) > 6 + (ly - 19)) return 0;
      if (ly > 59 && Math.abs(lx - 34) > 14 - (ly - 59) * 1.2) return 0;
      const top = 24 + Math.sin(lx * 0.35 + ph * 2) * 0.8;
      if (ly < top) return 0;
      if (ly < top + 0.9) return juice[13];
      if (ly < top + 1.7) return juice[11];
      const swirl = vn(x * 0.07 + Math.sin(ph) * 1.2, y * 0.05 + Math.cos(ph) * 1.2);
      return pick(juice, (lx < 23.6 ? 0.82 : lx > 44 ? 0.24 : 0.6) - (ly - 40) * 0.008 + (swirl - 0.5) * 0.3, x, y);
    });
    // ゼリーをまとったバジルシード
    for (let k = 0; k < 30; k++) {
      const h = 32;
      const base = (k * 23) % h;
      const y = 27 + ((base - f * h / N * (k % 4 === 0 ? 2 : 1)) % h + h) % h;
      const x = 23 + (k * 11) % 23 + Math.sin(ph * 2 + k) * 1.5;
      area(x - 1.5, y - 1.5, x + 2.4, y + 2.6, (lx, ly) => {
        const dx = lx - x - 0.5, dy = ly - y - 0.55, d = Math.hypot(dx / 1.75, dy / 1.9);
        return d > 1 ? 0 : d > 0.7 ? (dx + dy < 0 ? cream[12] : cream[7]) : juice[11];
      });
      ell(x + 0.55, y + 0.6, 0.85, 1, dark, -0.18);
      dot(x, y, cream[11], 1);
    }
    stamp(front);
    if (f % 24 < 12) spark(45, 34, f % 24 < 6 ? 2.2 : 3.2, hex("fff09a"));
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      spark(k ? 53 : 14, 30 - u * 16, u < 0.5 ? 2.4 : 1.4, hex("ffcb3d"), hex("ffe070"));
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return basil_seed_drink_hi;
},
function(){
const finger_trap_hi = (() => {
  // 指が抜けない編み筒　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const bamboo = ramp("8a5412 cf8d1e f0b42c ffd84e fff09a fffbe0");
  // 片手分（中心 x=34 に描き、左右へずらして使う）
  const hands = [-1, 1].map((s) => {
    const fist = 34;
    return layer(() => {
      const sleeve = s < 0 ? azure : leafR;
      part(() => { cyl(fist + s * 2 - 3, 46, 8, 14, cloth(sleeve), 0.04); box(fist + s * 2 - 3.4, 45.6, 8.8, 2.8, cloth(sleeve), 0.6, 0.8); });
      part(() => { ell(fist + s * 1, 40, 5.5, 8.5, skin); });
    });
  });
  const fingers = [-1, 1].map((s) => {
    const fist = 34, cy = 33, end = 34 - s * 13;
    return layer(() => {
      part(() => {
        cap(end, cy, fist, cy + 1, 3.4, 4, skin, 0.08);
        line(end + s * 4, cy - 2, fist - s * 2, cy - 2, skin[11]);
      });
      for (let k = 0; k < 3; k++) {
        part(() => { cap(fist + s * 1, 40 + k * 3.7, fist - s * 3.2, 40 + k * 3.7, 2, 2, skin, 0.05); dot(fist - s * 3.6, 39.4 + k * 3.7, skin[12], 3, 2); });
      }
      line(fist - s * 1, cy - 2, fist - s * 0.6, cy + 2, skin[4]);
    });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const half = 8 + pull * 4;
    const rad = 10 - pull * 4;
    const cy = 33;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      const off = R(s * (half + 11) * Z);
      stamp(hands[i], off, 0);
      stamp(fingers[i], off, 0);
    }
    // 斜めに編んだ筒
    const L = 34 - half, Rr = 34 + half;
    const stretch = 0.85 + pull * 0.4, sq = rad * (1.25 - pull * 0.5) / (Math.PI / 2);
    part(() => {
      area(L, cy - rad - 0.4, Rr, cy + rad + 0.4, (lx, ly, x, y) => {
        const v = (ly - cy) / rad;
        if (Math.abs(v) > 1 || lx < L || lx > Rr) return 0;
        const wrap = Math.asin(v) * sq, u = (lx - 34) / stretch;
        const a = u + wrap, b = u - wrap;
        const redTop = (((Math.floor(a / 5) + Math.floor(b / 5)) % 2) + 2) % 2 === 0;
        const across = redTop ? ((b % 5) + 5) % 5 : ((a % 5) + 5) % 5;
        const along = redTop ? ((a % 5) + 5) % 5 : ((b % 5) + 5) % 5;
        const r = redTop ? crimson : bamboo;
        const round = Math.sin(across / 5 * Math.PI);
        const fiber = across % 1.25 < 0.3 ? -0.12 : 0;
        const tuck = along < 0.7 || along > 4.3 ? -0.2 : 0;
        const light = lt(0, v, Math.sqrt(1 - v * v));
        if (across < 0.45) return pick(r, 0.08, x, y);
        return pick(r, 0.14 + light * 0.52 + round * 0.22 + fiber + tuck, x, y);
      });
    });
    // 両端の口
    for (const x of [L - 1.4, Rr - 1.6]) part(() => {
      cyl(x, cy - rad - 0.6, 3, rad * 2 + 1.2, plain(bamboo), 0.05);
      for (let y = cy - rad + 0.6; y < cy + rad; y += 1.6) line(x + 0.3, y, x + 2.7, y - 0.8, bamboo[3]);
    });
    // 引く・押すの矢印
    const pulling = Math.sin(ph * 2) > 0;
    for (const s of [-1, 1]) {
      const x = 34 + s * 12, d = pulling ? s : -s;
      part(() => {
        poly([[x - d * 4.4, 13], [x + d * 0.4, 13], [x + d * 0.4, 10], [x + d * 4.6, 14.4], [x + d * 0.4, 18.8], [x + d * 0.4, 15.8], [x - d * 4.4, 15.8]], ramp("a8401c e2661f ff922e ffc066 ffe6b0"), (lx, ly) => 0.95 - (ly - 10) * 0.08);
      });
    }
    if (pull > 0.85) spark(34, cy - rad - 6, 3.2, hex("ffcb3d"));
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return finger_trap_hi;
},
function(){
const hurling_stick_hi = (() => {
  // ハーリングの打球　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const ash = ramp("4a2418 71391f 9c5a2c c4813f dca25a f0c47c ffe2a8 fff2d0");
  const gx = 9, gy = 50;
  // 打棒（水平に描いて、握り元を中心に回転させる）
  const stick = raw(() => {
    const pts = [[0, -2.4], [20, -2.2], [29, -4], [37, -8], [45, -8.5], [49, -5], [49, 2], [45, 6], [38, 6], [30, 3], [20, 2.2], [0, 2.4]].map(([d, w]) => [gx + d, gy + w]);
    part(() => {
      poly(pts, (v, x, y, lx, ly) => {
        const w = ly - gy, d = lx - gx;
        const g = Math.sin(w * 2.6 + vn(d * 0.14, w * 0.3) * 6);
        const edge = w < -5.6 ? 0.22 : w > 3.4 ? -0.2 : w < -1.6 ? 0.08 : 0;
        return pick(ash, 0.56 + edge + (g > 0.8 ? -0.18 : g < -0.88 ? 0.1 : 0) + (vn(x * 0.09, y * 0.5) - 0.5) * 0.14, x, y);
      });
    });
    // 補強の金帯
    part(() => {
      cap(gx + 43, gy - 7.6, gx + 43, gy + 5.4, 1.4, 1.4, metal(steel, true));
      for (const w of [-6, -1, 4]) dot(gx + 42.6, gy + w, steel[2], 2, 2);
    });
    // 握りの巻き布
    part(() => {
      cap(gx, gy, gx + 13, gy, 3.2, 3, cloth(dark), 0.14);
      for (let d = 1; d < 13; d += 2.4) { line(gx + d, gy - 2.8, gx + d + 1.8, gy + 2.8, dark[11]); line(gx + d + 0.5, gy - 2.8, gx + d + 2.3, gy + 2.8, dark[2]); }
    });
    part(() => { ell(gx - 0.5, gy, 3.6, 3.6, crimson); dot(gx - 2, gy - 2, WHITE, 3, 2); });
  });
  const grass = layer(() => {
    part(() => { ell(34, 60, 25, 2.6, stone(leafR)); });
  });

  function scene(f) {
    const t = f % N;
    let ang = -0.3, bx, by;
    if (t < 24) {
      const h = Math.abs(Math.sin(t / 8 * Math.PI));
      ang = -0.3 + (1 - h) * 0.07;
      bx = 49; by = 25 - h * 13;
    } else if (t < 32) {
      const u = (t - 24) / 8;
      ang = -0.3 - 0.75 * u;
      bx = 49; by = 25 - Math.sin(u * Math.PI / 2) * 15;
    } else if (t < 36) {
      const u = (t - 32) / 4;
      ang = -1.05 + u;
      bx = 49 + u * 2; by = 10 + u * 22;
    } else if (t < 42) {
      const u = (t - 36) / 6;
      ang = -0.05 - 0.55 * Math.sin(u * Math.PI / 2);
      bx = 51 + u * 6; by = 32 - u * 22;
    } else {
      const u = (t - 42) / 6;
      ang = -0.6 + 0.3 * u;
      bx = 49; by = 10 + u * u * 15;
    }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    stamp(grass);
    for (let x = 12; x < 58; x += 4) part(() => {
      const sw = Math.sin(f * TAU / N * 2 + x);
      cap(x, 60.4, x + sw, 56 - (x % 3), 0.7, 0.15, leafR, 0.18);
      cap(x + 1.4, 60.8, x + 2.6 + sw * 0.5, 58, 0.6, 0.15, leafR, -0.04);
    });
    // 振り抜きの軌跡
    if (t >= 32 && t < 38) for (let a = -1.2; a < -0.1; a += 0.014) {
      dot(gx + Math.cos(a) * 47, gy + Math.sin(a) * 47, WHITE, 2);
      if (a > -0.85) dot(gx + Math.cos(a) * 45, gy + Math.sin(a) * 45, azure[11], 1, 2);
    }
    part(() => { xform(stick, gx, gy, ang, 1, 1, 0, 0); }, 0);
    // 手と腕
    const h = [gx + ca * 7, gy + sa * 7];
    part(() => { cap(h[0] - 1, h[1] + 2, h[0] - 2, h[1] + 8, 2.8, 3.5, cloth(azure), -0.08); line(h[0] - 3.6, h[1] + 4.4, h[0] + 1.4, h[1] + 4, cream[11], 2); });
    part(() => {
      ell(h[0], h[1], 3.8, 3.8, skin, 0.05);
      line(h[0] - 2.4, h[1] - 0.2, h[0] + 2.4, h[1] - 1.4, skin[4]);
      line(h[0] - 1.6, h[1] + 1.6, h[0] + 3, h[1] + 0.6, skin[4]);
    });
    // 球
    part(() => {
      ell(bx, by, 5, 5, cream, 0.05);
      const r = t * 0.8, c = Math.cos(r), s = Math.sin(r);
      for (let a = -1.25; a <= 1.25; a += 0.09) {
        const u = Math.cos(a) * 2.5, v = Math.sin(a) * 4;
        const x = bx + c * u - s * v, y = by + s * u + c * v;
        dot(x, y, crimson[7], 2, 2);
        const nx = Math.cos(a) * 0.9, ny = Math.sin(a) * 0.5;
        line(x - c * nx + s * ny, y - s * nx - c * ny, x + c * nx - s * ny, y + s * nx + c * ny, crimson[5]);
      }
      dot(bx - 2.8, by - 2.8, WHITE, 3, 3);
    });
    if (t >= 34 && t < 38) spark(56, 34, 4, hex("ffcb3d"));
    if (t >= 36 && t < 42) for (let k = 1; k < 5; k++) line(bx - k * 1.6, by + k * 3.6 + 2.4, bx - k * 2.1, by + k * 4.4 + 2.8, k < 3 ? WHITE : azure[11], 2);
    if (t < 24 && t % 8 < 2) for (const [x, s] of [[40.6, 1], [55.6, -1]]) { line(x, 24, x - s * 2.4, 22.4, hex("cf8d1e"), 2); line(x, 26.6, x - s * 2.8, 26.6, hex("cf8d1e"), 2); }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hurling_stick_hi;
},
function(){
const tortilla_espanola_hi = (() => {
  // 芋たっぷりスペインオムレツ　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const egg = ramp("5a2c0a 8a4a10 b86c18 da8e1c f4ac24 ffc638 ffda58 ffea80 fff4b4");
  const potato = ramp("b88a3a dab45a f0d480 ffe9a4 fff6cc fffdf0");
  const china = ramp("5d6580 8d97b0 b4bcd0 d8deea f0f4fa ffffff");
  const cx = 31, cy = 31, rx = 23, ry = 12, H = 12;
  const a0 = 0.35, a1 = 1.35, am = (a0 + a1) / 2;
  const plate = layer(() => {
    part(() => { ell(34, 48, 29, 14, china, 0.1); });
    part(() => {
      ell(34, 47, 25, 11.5, (v, x, y, lx, ly) => pick(china, 0.66 + (lx - 34) * 0.006 + (ly - 47) * 0.022, x, y));
    }, 0.5);
    for (let a = 0; a < TAU; a += 0.09) {
      const x = 34 + Math.cos(a) * 27, y = 48 + Math.sin(a) * 12.6;
      dot(x, y, azure[6], 2);
      if (R(a / 0.09) % 4 === 0) dot(34 + Math.cos(a) * 26, 48 + Math.sin(a) * 12, azure[9], 2);
    }
  });
  const inWedge = (x, y) => { const a = Math.atan2((y - cy) / ry, (x - cx) / rx); return a > a0 && a < a1; };
  // 切り口の断面（芋の層）
  const face = (a) => {
    const e = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    part(() => {
      poly([[cx, cy], e, [e[0], e[1] + H], [cx, cy + H]], (v, x, y, lx, ly) => {
        const u = (lx - cx) / (e[0] - cx || 1);
        const d = ly - (cy + (e[1] - cy) * u);
        if (d < 1.4) return pick(egg, 0.36, x, y);
        if (d > H - 1.6) return pick(egg, 0.22, x, y);
        // 芋の薄切りが重なる二層
        const wave = Math.sin(lx * 1.3 + ly * 0.4) * 0.5;
        for (const mid of [3.9, 8.2]) {
          const q = (d + wave - mid) / 1.35;
          if (Math.abs(q) < 1 && (lx * 1.0 + mid) % 5.4 > 0.7) return pick(potato, 0.74 - q * 0.26, x, y);
          if (Math.abs(q) < 1.35) return pick(egg, 0.4, x, y);
        }
        return pick(egg, 0.66 + (vn(x * 0.45, y * 0.45) - 0.5) * 0.4, x, y);
      });
    });
  };
  // 本体（wedge が真なら切り出す一切れ）
  const body = (wedge) => {
    part(() => {
      area(cx - rx, cy, cx + rx, cy + ry + H, (lx, ly, x, y) => {
        const nx = (lx - cx) / rx;
        if (nx * nx > 1) return 0;
        const ny0 = (ly - cy) / ry;
        if (nx * nx + ny0 * ny0 <= 1 && inWedge(lx, ly) === wedge) return 0;
        let hit = false;
        for (let d = 0; d <= H && !hit; d += 0.5) {
          const ny = (ly - d - cy) / ry;
          if (nx * nx + ny * ny <= 1 && inWedge(lx, ly - d) === wedge) hit = true;
        }
        if (!hit || ly < cy) return 0;
        const top = cy + Math.sqrt(1 - nx * nx) * ry;
        const brown = vn(x * 0.14, y * 0.2);
        return pick(egg, (ly > top + H - 2 ? 0.16 : 0.46) - nx * 0.22 + (brown - 0.5) * 0.32, x, y);
      });
      area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
        const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1 || inWedge(lx, ly) !== wedge) return 0;
        const toast = vn(lx * 0.2 + 3, ly * 0.34 + 1) * 0.7 + vn(lx * 0.6, ly * 0.8) * 0.3;
        let v = 0.76 - (nx + ny) * 0.12 - (toast > 0.6 ? (toast - 0.6) * 1.5 : 0) + (h2(x, y) - 0.5) * 0.08;
        if (d > 0.82) v = ny < 0 ? 0.66 - nx * 0.1 : 0.42;
        return pick(egg, v, x, y);
      });
    });
  };
  const main = layer(() => { body(false); face(a0); face(a1); });
  const slice = layer(() => { body(true); face(a1); });
  const parsley = layer(() => {
    for (const [x, y] of [[22, 27], [33, 24], [18, 33]]) part(() => {
      ell(x - 1.1, y + 0.2, 1.4, 1.1, leafR, -0.04); ell(x + 1, y + 0.3, 1.4, 1.1, leafR, -0.1); ell(x, y - 0.7, 1.4, 1.2, leafR, 0.1);
      line(x, y, x + 2.2, y - 1.2, leafR[5]);
    });
  });
  const fork = layer(() => {
    part(() => { cap(57, 55, 61.4, 41, 1.2, 1.9, metal(steel, true), 0.08); });
    part(() => { cap(57, 53.6, 57, 57, 2.4, 2.2, metal(steel), 0.06); });
    for (let k = -1; k <= 1; k++) part(() => { cap(57 + k * 1.8, 56.4 + k * 0.6, 55.8 + k * 2, 61.4 + k * 0.8, 0.75, 0.35, steel, 0.12); });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph)) / 2;
    stamp(plate);
    stamp(main);
    const d = 3 + pull * 7;
    stamp(slice, R(Math.cos(am) * d * Z), R(Math.sin(am) * d * 0.75 * Z));
    stamp(parsley);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      const bx = 19 + k * 12, y0 = 22 - u * 12;
      const len = u < 0.2 ? u * 40 : u > 0.75 ? (1 - u) * 32 : 8;
      for (let j = 0; j < len; j += 0.4) {
        const x = bx + Math.sin((j + f) * 0.5 + k) * 1.8;
        const w = j < 1.5 || j > len - 1.5 ? 2 : 3;
        dot(x, y0 - j, WHITE, w - 1, 1);
        dot(x + (w - 1) / Z, y0 - j, china[7], 1);
      }
    }
    stamp(fork);
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tortilla_espanola_hi;
},
function(){
const andon_light_hi = (() => {
  // 三色の積層表示灯　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const lamps = [
    { y: 9, lit: ramp("a3162a d02432 ec3d3c ff6a52 ff9a80 ffd4c4 ffffff"), off: ramp("24040e 3a0614 560c1a 6e0f1e 8a1a2a a83240"), ray: crimson },
    { y: 20, lit: ramp("cf8d1e f0b42c ffd040 ffe468 fff09a fffbe0 ffffff"), off: ramp("2c1806 43210a 5c3410 7a4a12 966018 b47c24"), ray: gold },
    { y: 31, lit: ramp("236b3c 3a9a48 56bc52 80d858 b5e86c e8ffc0 ffffff"), off: ramp("04160e 0c2a1e 123626 17402f 205438 2c6c44"), ray: leafR }
  ];
  const stand = layer(() => {
    part(() => {
      hcyl(18, 57, 33, 6.2, metal(dark), 0.06);
      line(19, 58.2, 50, 58.2, dark[11]);
      for (const x of [21.6, 47.4]) { ell(x, 60.4, 1.3, 1.3, steel); line(x - 0.7, 60.4, x + 0.7, 60.4, steel[2]); }
    });
    part(() => { cyl(28, 52, 13, 5.2, metal(steel, true)); });
    part(() => { cyl(31, 45, 7, 7.2, metal(steel, true)); line(31.4, 48.6, 37.6, 48.6, steel[3]); });
    part(() => { cyl(22, 41, 25, 5, metal(dark, true), 0.08); });
    part(() => { cyl(22, 7, 25, 3.2, metal(dark, true), 0.1); });
    part(() => { ell(34.5, 7, 9, 3.2, metal(steel)); ell(34.5, 4.8, 2.4, 1.4, steel, 0.08); });
  });
  // 消灯・点灯それぞれの筒を先に描いておく
  const tubes = lamps.map((l) => [false, true].map((on) => layer(() => {
    part(() => {
      const r = on ? l.lit : l.off;
      area(23, l.y, 46, l.y + 10, (lx, ly, x, y) => {
        if (lx < 23 || lx >= 46) return 0;
        const n = (lx - 23) / 23 * 2 - 1;
        const rib = ((lx - 23) % 2.6) / 2.6;
        const prism = rib < 0.18 ? -0.16 : rib < 0.4 ? 0.12 : 0;
        const edge = ly < l.y + 1 || ly > l.y + 9 ? -0.14 : 0;
        if (on) {
          const glow = 1 - Math.hypot((lx - 34.5) / 12, (ly - l.y - 5) / 6.5);
          return pick(r, 0.3 + Math.max(0, glow) * 0.62 + prism + edge, x, y);
        }
        return pick(r, lt(n, 0, Math.sqrt(1 - n * n)) * 0.8 + 0.06 + prism + edge, x, y);
      });
      for (let y = l.y + 1.2; y < l.y + 9; y += 0.4) dot(27.2, y, on ? WHITE : r[11], on ? 4 : 2, 1);
    }, 0.6);
    part(() => { cyl(22, l.y + 9.8, 25, 1.4, metal(steel, true)); }, 0);
  })));

  function scene(f) {
    const stage = Math.floor(f / 16);
    const t = f % 16;
    const on = [stage === 2 && t % 8 < 5, stage === 1, stage === 0 && t % 8 < 5];
    stamp(stand);
    lamps.forEach((l, k) => {
      stamp(tubes[k][on[k] ? 1 : 0]);
      // 黄色は光の帯が回る
      if (k === 1 && on[1]) {
        const c = 23 + ((t * 23 / 16 * 2) % 23);
        for (let j = -2.4; j <= 2.4; j += 0.4) {
          const x = c + j;
          if (x < 23.4 || x > 45.6) continue;
          const col = Math.abs(j) > 1.6 ? gold[8] : Math.abs(j) > 0.8 ? gold[12] : WHITE;
          for (let y = l.y + 0.4; y < l.y + 9.6; y += 0.4) dot(x, y, col, 1);
        }
      }
    });
    // 放たれる光
    lamps.forEach((l, k) => {
      if (!on[k]) return;
      const cy = l.y + 4.6;
      if (k === 1) {
        const a = t * TAU / 16;
        const len = Math.abs(Math.cos(a)) * 8 + 5;
        const s = Math.cos(a) >= 0 ? 1 : -1;
        for (let j = 0; j < len; j += 0.4) {
          const x = 34.5 + s * (14.4 + j), w = 1 + j / 4;
          dot(x, cy, j < len * 0.6 ? l.lit[12] : l.lit[8], 1, 3);
          dot(x, cy - w, l.lit[3], 1, 2); dot(x, cy + w, l.lit[3], 1, 2);
        }
        for (let j = 0; j < 4; j += 0.4) dot(34.5 - s * (14.4 + j), cy, l.lit[3], 1, 2);
      } else {
        const e = 13.8 + (t % 4 < 2 ? 1 : 0);
        for (const s of [-1, 1]) {
          line(34.5 + s * e, cy, 34.5 + s * (e + 6), cy, l.ray[8], 3);
          line(34.5 + s * e, cy - 3.6, 34.5 + s * (e + 4), cy - 6, l.ray[8], 2);
          line(34.5 + s * e, cy + 3.6, 34.5 + s * (e + 4), cy + 6, l.ray[8], 2);
          line(34.5 + s * (e + 1), cy, 34.5 + s * (e + 4), cy, l.ray[12]);
        }
      }
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return andon_light_hi;
},
function(){
const night_funfair_hi = (() => {
  // 夜の移動遊園地　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const sky = ramp("101a45 1b2a6b 29286a 3b1c5a 4e2680 6a35a0 8a48b4", 20);
  const night = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const lampC = [hex("fff09a"), hex("ffcb3d"), hex("f57fa8"), hex("5cc0f0")];
  const inSky = (lx, ly) => {
    const dx = Math.max(0, 15 - lx, lx - 53), dy = Math.max(0, 15 - ly, ly - 53);
    return lx >= 5 && lx <= 63 && ly >= 5 && ly <= 63 && dx * dx + dy * dy <= 101;
  };
  const back = layer(() => {
    part(() => {
      area(5, 5, 63, 63, (lx, ly, x, y) => {
        if (!inSky(lx, ly)) return 0;
        const cloud = vn(x * 0.035, y * 0.11) * 0.7 + vn(x * 0.1, y * 0.25) * 0.3;
        return pick(sky, 0.04 + (ly - 5) / 52 * 0.8 + (cloud > 0.62 ? (cloud - 0.62) * 0.6 : 0), x, y);
      });
      for (let k = 0; k < 60; k++) {
        const x = 7 + h2(k, 21) * 54, y = 7 + h2(k, 43) * 32;
        if (inSky(x, y)) dot(x, y, sky[13 + (k % 3) * 2], 1);
      }
    }, 0);
    // 三日月
    area(47, 9, 57, 19, (lx, ly, x, y) => {
      if (Math.hypot(lx - 52, ly - 14) > 4.5 || Math.hypot(lx - 50, ly - 12) < 4.1) return 0;
      return pick(gold, 0.9 - (vn(x * 0.3, y * 0.3) > 0.62 ? 0.14 : 0), x, y);
    });
  });
  const stand = layer(() => {
    const wx = 20, wy = 28;
    for (const [a, b] of [[-9, 0], [9, 0]]) { line(wx, wy, wx + a + b, 53.4, night[7], 3); line(wx + 0.6, wy, wx + a + 0.6, 53.4, night[4], 1); }
    line(15.4, 41, 24.6, 41, night[6], 2);
  });
  const tent = layer(() => {
    part(() => {
      area(28, 41, 56.4, 55.4, (lx, ly, x, y) => {
        if (lx < 28 || lx > 56 || ly < 41 || ly > 55) return 0;
        const s = Math.floor((lx - 28) / 4) % 2, fold = Math.sin((lx - 28) / 4 * Math.PI);
        const v = 0.66 - (lx - 34) * 0.014 + Math.abs(fold) * 0.14 - (ly < 45 ? 0.2 : 0);
        return s ? pick(cream, v + 0.08, x, y) : pick(crimson, v - 0.1, x, y);
      });
      poly([[37.6, 55], [42, 44.6], [46.4, 55]], night, () => 0.06);
      poly([[39.6, 55], [42, 48.6], [44.4, 55]], gold, (x, y) => 0.45 + (y - 48) * 0.07);
    });
    part(() => {
      poly([[42, 22.6], [59.4, 41.2], [24.6, 41.2]], (v, x, y, lx, ly) => {
        const u = (lx - 42) / (ly - 21.6);
        const q = (u + 1.2) * 3.2, s = Math.floor(q) % 2, fold = Math.sin((q % 1) * Math.PI);
        const l = 0.6 - u * 0.24 + fold * 0.14 - (ly > 39.4 ? 0.14 : 0);
        return s ? pick(cream, l + 0.14, x, y) : pick(crimson, l, x, y);
      });
      for (let x = 24.6; x < 58; x += 4.35) {
        const even = R(x / 4.35) % 2;
        poly([[x, 41], [x + 4.35, 41], [x + 3.4, 43.2], [x + 2.2, 44.2], [x + 1, 43.2]], even ? crimson : gold, () => 0.66);
      }
    });
    part(() => { cyl(41.6, 16.6, 1.4, 6.6, metal(steel, true), 0.1); ell(42.3, 16.4, 0.9, 0.9, gold, 0.1); });
  });
  const ground = layer(() => {
    part(() => {
      area(6, 55, 62, 62, (lx, ly, x, y) => {
        if (lx < 6 || lx > 62 || ly < 55 || ly > 61.6 || (ly > 58.6 && (lx < 10 || lx > 58))) return 0;
        if (ly < 55.6) return night[8];
        return pick(night, 0.34 - (ly - 55) * 0.03 + (h2(x >> 1, y) > 0.88 ? 0.22 : 0), x, y);
      });
    });
    for (let x = 8; x < 36; x += 4) part(() => { box(x, 52.6, 1.4, 5.4, wood(cream, true), 0.3, 0.55); });
    part(() => { box(8, 54, 26, 1.3, wood(cream), 0.3, 0.6); });
  });

  function scene(f) {
    const ph = f * TAU / N;
    stamp(back);
    for (const [x, y, k] of [[10, 13, 0], [18, 7.4, 3], [30, 9, 1], [55, 10, 2], [58, 27, 4], [8, 28, 5], [46, 7.6, 6], [31, 19, 7]]) {
      const v = (Math.floor(f / 4) + k) % 6;
      dot(x, y, v < 2 ? WHITE : steel[9], 2);
      if (v === 0) spark(x + 0.4, y + 0.4, 1.6, steel[9]);
    }
    // 観覧車
    stamp(stand);
    const wx = 20, wy = 28, wr = 13;
    for (let a = 0; a < TAU; a += 0.025) {
      dot(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, night[9], 2);
      dot(wx + Math.cos(a) * (wr - 2.6), wy + Math.sin(a) * (wr - 2.6), night[6], 1);
    }
    for (let k = 0; k < 8; k++) {
      const a = ph / 4 + k * TAU / 8;
      const x = wx + Math.cos(a) * wr, y = wy + Math.sin(a) * wr;
      line(wx, wy, x, y, night[7]);
      dot(wx + Math.cos(a + TAU / 16) * wr, wy + Math.sin(a + TAU / 16) * wr, (k + Math.floor(f / 3)) % 2 ? lampC[0] : lampC[2], 2);
      part(() => {
        poly([[x - 2.6, y + 0.4], [x - 1.4, y - 1.2], [x + 1.6, y - 1.2], [x + 2.8, y + 0.4]], night, () => 0.62);
        box(x - 2.3, y + 0.4, 4.8, 2.8, night, 0.8, 0.34);
        rect(x - 1.1, y + 1, 2.4, 1.2, (k + Math.floor(f / 4)) % 2 === 0 ? lampC[0] : lampC[1]);
      });
    }
    part(() => { ell(wx, wy, 2.1, 2.1, gold); ell(wx, wy, 0.8, 0.8, night, -0.1); }, 0.6);
    stamp(tent);
    // はためく旗
    part(() => { const w = Math.sin(ph * 4); poly([[43, 16.8], [46.6, 17.6 + w * 0.6], [50.4, 19.2 + w], [46.6, 20.6 + w * 0.6], [43, 22]], gold, (x, y) => 0.9 - (y - 17) * 0.09); });
    // 順に点滅する電球
    const bulbs = [];
    for (let k = 0; k <= 8; k++) { bulbs.push([42 - k * 2.1, 23 + k * 2.25]); if (k) bulbs.push([42 + k * 2.1, 23 + k * 2.25]); }
    for (let x = 7; x <= 27; x += 5) bulbs.push([x, 46 + Math.sin((x - 7) / 20 * Math.PI) * 4]);
    for (let x = 7; x <= 27; x += 0.4) dot(x, 45 + Math.sin((x - 7) / 20 * Math.PI) * 4, night[1], 1);
    bulbs.forEach((b, k) => {
      const on = (Math.floor(b[1] / 3) + Math.floor(f / 3)) % 4;
      const c = lampC[k % 4], x = b[0], y = b[1];
      ell(x + 0.2, y + 0.3, 0.85, 0.85, on === 0 ? WHITE : on === 1 ? c : on === 2 ? gold[5] : gold[2]);
      if (on === 0) for (const [dx, dy] of [[-1.3, 0.1], [1.4, 0.1], [0, -1.2], [0, 1.4]]) dot(x + dx, y + dy, c, 2, 2);
    });
    stamp(ground);
    // 昇る赤い風船
    const u = f / N;
    const bx = 12 + Math.sin(ph * 2) * 3 + u * 6, by = 50 - u * 40;
    for (let j = 0; j < 8; j += 0.4) dot(bx + Math.sin(j * 0.9 + ph * 4), by + 5 + j, cream[9], 1);
    part(() => {
      ell(bx, by, 4, 4.9, crimson, 0.08);
      poly([[bx, by + 4.4], [bx + 1.4, by + 6.2], [bx - 1.4, by + 6.2]], crimson, () => 0.45);
      ell(bx - 1.5, by - 1.9, 0.9, 1.3, crimson[13]);
      dot(bx - 2, by - 2.4, WHITE, 2, 2);
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return night_funfair_hi;
},
function(){
const swing_axe_hall_hi = (() => {
  // 振り子斧の罠通路　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const rock = ramp("181a2c 2a2e44 3a3f55 4c5470 5d6580 757e9a 8d97b0 aab3c8 cdd5e6");
  const flame = ramp("a8401c e2661f ff922e ffcb3d fff09a fffbe0");
  const ox = 34, oy = 8;
  // 石積み
  const bricks = (bw, bh, base) => (v, x, y, lx, ly) => {
    const row = Math.floor(ly / bh), u = (lx + (row & 1) * bw / 2) / bw, col = Math.floor(u);
    const gx = (u - col) * bw, gy = ly - row * bh;
    const n = (vn(x * 0.16, y * 0.16) - 0.5) * 0.26 + (h2(col, row) - 0.5) * 0.16 + (h2(x, y) > 0.95 ? 0.14 : 0);
    const bevel = gy < 0.6 || gx < 0.5 ? -0.3 : gy < 1.2 || gx < 1.1 ? 0.14 : gy > bh - 0.6 ? -0.12 : 0;
    return pick(rock, base + (v - 0.6) * 0.5 + n + bevel, x, y);
  };
  const hall = layer(() => {
    for (const x of [5, 55]) part(() => { box(x, 8, 8, 47, bricks(8, 8, 0.56), 0.6, 0.62); });
    part(() => { box(5, 4, 58, 7, bricks(10, 7, 0.66), 0.8, 0.62); });
    for (const x of [9, 59]) part(() => {
      poly([[x - 2.4, 27], [x + 2.4, 27], [x + 1.2, 33], [x - 1.2, 33]], wood(timber, true));
      box(x - 3, 25.8, 6, 2.2, metal(dark), 0.6, 0.6);
    });
  });
  const floor = layer(() => {
    part(() => {
      poly([[10, 49], [58, 49], [62, 56], [6, 56]], (v, x, y, lx, ly) => {
        const u = (lx - 34) / (1 + (ly - 49) * 0.022) + 34;
        const seam = Math.abs(ly - 52.6) < 0.3 || (u + (ly > 52.6 ? 5 : 0)) % 11 < 0.5;
        return pick(rock, 0.76 + (seam ? -0.34 : 0) + (vn(x * 0.13, y * 0.3) - 0.5) * 0.28 + (ly < 49.8 ? 0.14 : 0), x, y);
      });
      line(30, 50, 33, 52, rock[3]); line(33, 52, 32, 55, rock[3]); line(33, 52, 35.6, 53, rock[3]);
    });
    part(() => { box(6, 56, 56, 6.4, bricks(12, 3.2, 0.42), 0.4, 0.6); });
  });
  // 半月の刃と柄（真下向きに描き、支点を中心に振る）
  const axe = raw(() => {
    part(() => {
      cap(ox, oy, ox, oy + 25, 1.6, 1.6, wood(timber, true), 0.05);
      for (let d = 6; d < 24; d += 7) box(ox - 2.2, oy + d, 4.4, 2, metal(steel), 0.4, 0.55);
    });
    const outline = [];
    for (let k = 0; k <= 32; k++) {
      const s = -1 + k / 16;
      outline.push([ox + s * 13, oy + 25 + 11 * Math.sqrt(Math.max(0, 1 - s * s * 0.85))]);
    }
    for (let k = 32; k >= 0; k--) {
      const s = -1 + k / 16;
      outline.push([ox + s * 13, oy + 23 + 4 * s * s]);
    }
    part(() => {
      poly(outline, (v, x, y, lx, ly) => {
        const d = ly - oy, w = lx - ox, s = w / 13;
        const edge = 25 + 11 * Math.sqrt(Math.max(0, 1 - s * s * 0.85));
        const brush = (vn(lx * 0.3, ly * 2.2) - 0.5) * 0.14;
        if (edge - d < 1) return WHITE;
        if (edge - d < 2.2) return pick(steel, 0.86, x, y);
        if (edge - d < 2.9) return pick(steel, 0.3, x, y);
        return pick(steel, 0.52 - w * 0.02 + brush + (Math.abs(w + 5 - (d - 28)) < 1.2 ? 0.2 : 0), x, y);
      });
      for (const w of [-8, 8]) { ell(ox + w, oy + 28.4, 1.1, 1.1, gold); }
    });
    part(() => { ell(ox, oy + 25, 3.4, 3.4, gold); ell(ox, oy + 25, 1.5, 1.5, crimson); });
  });
  const pivot = layer(() => { part(() => { ell(ox, oy, 4, 4, metal(steel)); ell(ox, oy, 1.4, 1.4, dark, -0.2); }); });

  function scene(f) {
    const ph = f * TAU / N;
    const th = 0.6 * Math.sin(ph + 0.5);
    const P = (d, w) => [ox + Math.sin(th) * d + Math.cos(th) * w, oy + Math.cos(th) * d - Math.sin(th) * w];
    stamp(hall);
    // たいまつの炎
    for (const x of [9, 59]) {
      const h = 5 + ((Math.floor(f / 3) + x) % 3), lean = Math.sin(ph * 6 + x) * 0.9;
      part(() => {
        poly([[x - 3, 24.6], [x - 1.8, 22], [x + lean, 26 - h - 1], [x + 2, 22.4], [x + 3, 24.6], [x + 1.6, 26.4], [x - 1.6, 26.4]], flame, () => 0.34);
        poly([[x - 1.8, 25], [x + lean * 0.6, 27 - h * 0.7], [x + 1.8, 25], [x, 26.2]], flame, () => 0.68);
        ell(x, 24.8, 1, 1.4, flame[13]);
      }, 0);
    }
    stamp(floor);
    // 床を走る影
    const sx = 34 + Math.sin(th) * 22, sw = 11 - Math.abs(th) * 3;
    ell(sx, 52.4, sw, 2.1, rock[3]);
    ell(sx, 52.4, sw * 0.65, 1.3, rock[2]);
    part(() => { xform(axe, ox, oy, -th, 1, 1, 0, 0); }, 0);
    stamp(pivot);
    // 刃先の光
    const s = ((f % 16) / 16) * 1.8 - 0.9;
    const gp = P(24.4 + 11 * Math.sqrt(1 - s * s * 0.85), s * 13);
    if (f % 16 < 11) spark(gp[0], gp[1], f % 16 > 3 && f % 16 < 8 ? 3 : 1.4, hex("5cc0f0"));
    // 風切り
    const v = Math.cos(ph + 0.5);
    if (Math.abs(v) > 0.6) {
      const dir = v > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const r = 27 + k * 3;
        for (let j = 0.3; j < 0.62; j += 0.01) {
          const q = th + dir * j;
          const x = ox + Math.sin(q) * r, y = oy + Math.cos(q) * r;
          if (x > 13.6 && x < 54.4 && y < 48) dot(x, y, k === 1 ? WHITE : steel[9], j < 0.45 ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swing_axe_hall_hi;
},
function(){
const tabletop_fountain_hi = (() => {
  // 卓上の石の噴水　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const rock = ramp("23263a 3a3f55 525a74 6c748e 8d97b0 aab2c6 ccd2e0 eef0f6");
  const water = ramp("14255c 1b3a80 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const bowls = [[34, 49, 29, 8, 9], [25, 34, 17, 5, 6], [39, 18, 13, 4, 5]];
  // 小石を積んだ鉢
  const pebbled = (v, x, y, lx, ly) => {
    const row = Math.floor(ly / 2.8), u = (lx + (row & 1) * 2) / 4.2, col = Math.floor(u);
    const dx = (u - col - 0.5) * 2, dy = (ly / 2.8 - row - 0.5) * 2, d = dx * dx * 0.8 + dy * dy;
    return pick(rock, (d > 1 ? 0.14 : 0.3 + lt(dx * 0.7, dy * 0.7, 0.6) * 0.5) + (v - 0.6) * 0.6 + (h2(col, row) - 0.5) * 0.24 + (vn(x * 0.4, y * 0.4) - 0.5) * 0.14, x, y);
  };
  const bowlArt = (cx, cy, rx, ry, h) => {
    part(() => {
      poly([[cx - rx, cy], [cx + rx, cy], [cx + rx * 0.86, cy + h * 0.55], [cx + rx * 0.68, cy + h], [cx - rx * 0.68, cy + h], [cx - rx * 0.86, cy + h * 0.55]], pebbled, (x) => 0.82 - (x - cx + rx) / rx * 0.24);
      ell(cx, cy, rx, ry, stone(rock), 0.14);
    });
    part(() => {
      ell(cx, cy + 0.5, rx - 3, ry - 1.5, (v, x, y, lx, ly) => {
        const d = Math.hypot((lx - cx - 2) / (rx - 4), (ly - cy - 1) / (ry - 1.5));
        return pick(water, d < 0.6 ? 0.3 : ly < cy - ry * 0.3 ? 0.22 : 0.5, x, y);
      });
    }, 0.5);
  };
  const moss = (x, y, rx) => part(() => {
    for (let k = -rx + 1.2; k < rx; k += 1.7) ell(x + k, y - 0.8 - Math.abs(Math.sin(k * 2.3)) * 1.2, 1.5, 1.5, stone(leafR), 0.04);
    ell(x, y, rx, 2.2, stone(leafR), -0.04);
    for (let k = -rx + 1; k < rx; k += 1.3) dot(x + k, y - 2 - (R(k * 3) & 1), leafR[11], 2, 1);
  });
  // 奥から手前の順に、鉢・柱・滝を重ねる
  const tray = layer(() => { part(() => { hcyl(8, 58, 52, 5, wood(timber)); line(9, 59, 59, 59, timber[11]); }); bowlArt(...bowls[0]); });
  const col1 = layer(() => { part(() => { cyl(30, 34, 9, 14.6, stone(rock)); }); });
  const mid = layer(() => { bowlArt(...bowls[1]); });
  const col2 = layer(() => { part(() => { cyl(38, 19, 7, 12.6, stone(rock)); }); });
  const upper = layer(() => {
    bowlArt(...bowls[2]);
    part(() => { ell(43, 13, 6, 5, stone(rock), 0.08); });
  });
  const deco = layer(() => {
    moss(11, 34, 4); moss(52, 18, 3); moss(11, 53, 6); moss(55, 55.4, 4);
    part(() => { ell(50.4, 52.4, 3.5, 2.5, stone(rock), 0.04); });
    part(() => { ell(18, 56.4, 4, 2.6, stone(cream), -0.04); });
    // 石灯籠
    part(() => { box(50, 33, 9, 3, stone(rock), 0.8, 0.64); });
    part(() => { box(51, 36, 7, 7, dark, 0.4, 0.4); });
    part(() => { box(53, 43, 3, 6.4, stone(rock), 0.4, 0.55); });
    part(() => { poly([[47.6, 33.4], [50.6, 31], [54.5, 26.6], [58.4, 31], [61.4, 33.4]], stone(rock), (x, y) => 0.82 - (x - 48) * 0.035); ell(54.5, 26.8, 1.1, 1.1, rock, 0.1); });
  });

  function scene(f) {
    const ph = f * TAU / N;
    const ripples = (k0) => {
      const [cx, cy, rx, ry] = bowls[k0];
      for (let k = 0; k < 2; k++) {
        const u = ((f + k * 12) % 24) / 24;
        const a = 2 + u * (rx - 6), b = 0.5 + u * (ry - 2.5);
        for (let q = 0; q < TAU; q += 0.4 / (a * Z)) if (Math.sin(q * 3 + k) > -0.4) dot(cx + Math.cos(q) * a, cy + 0.5 + Math.sin(q) * b, u < 0.5 ? water[11] : water[8], 1);
      }
    };
    const fall = (x, y0, y1, w) => {
      part(() => {
        for (let y = R(y0 * Z); y <= R(y1 * Z); y++) for (let k = 0; k < R(w * Z); k++) {
          const s = (((y - f * 4 + Math.floor(k / 2) * 11) % 16) + 16) % 16;
          const side = k === 0 || k === R(w * Z) - 1;
          set(R(x * Z) + k, y, side ? water[8] : s < 5 ? WHITE : s < 9 ? water[11] : water[9]);
        }
      }, 0);
      for (let k = 0; k < 7; k++) {
        const u = ((f + k * 4) % 12) / 12;
        dot(x + w / 2 + (k - 3) * (0.6 + u * 2), y1 - Math.sin(u * Math.PI) * (2 + (k % 3)), WHITE, u < 0.6 ? 3 : 2);
      }
    };
    stamp(tray); ripples(0);
    stamp(col1);
    fall(16, 36, 49, 3.2);
    stamp(mid); ripples(1);
    stamp(col2);
    fall(30.4, 20, 33.4, 3.2);
    stamp(upper); ripples(2);
    // 湧き水
    const jet = Math.sin(ph * 4);
    part(() => {
      cap(37.2, 17, 37.2, 10 - jet, 1.5, 0.7, water, 0.3);
      poly([[34.4, 11 - jet], [35.6, 9 - jet], [37.2, 8.2 - jet], [38.8, 9 - jet], [40, 11 - jet], [38.4, 10.2 - jet], [37.2, 10.8 - jet], [36, 10.2 - jet]], water, () => 0.85);
      line(36.6, 16, 36.6, 10.4 - jet, WHITE, 2);
    }, 0.4);
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 4) % 24) / 24, s = k % 2 ? 1 : -1;
      const x = 37.2 + s * u * (4 + k * 0.6), y = 9 - Math.sin(u * Math.PI) * 4 + u * 5;
      dot(x, y, u < 0.5 ? water[11] : water[8], u < 0.6 ? 3 : 2);
      dot(x, y, WHITE, 1);
    }
    stamp(deco);
    // 灯り
    const lit = f % 16 < 10;
    part(() => {
      box(52, 36.8, 5, 5.4, gold, 0.5, lit ? 0.82 : 0.55);
      ell(54.5, 39.8, 1.4, 1.8, lit ? gold[13] : gold[9]);
      line(54.5, 36.8, 54.5, 42.2, timber[3]);
    }, 0);
    if (lit) for (const s of [-1, 1]) {
      const x = 54.5 + s * 5;
      line(x, 39.4, x + s * 2, 39.4, gold[9], 2);
      line(x - s * 0.4, 36.6, x + s * 1, 35.6, gold[7], 2);
      line(x - s * 0.4, 42.4, x + s * 1, 43.4, gold[7], 2);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tabletop_fountain_hi;
},
function(){
const lap_steel_hi = (() => {
  // 膝置きのスチールギター　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, R = Math.round;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), top = new Uint32Array(size * size);
  let B = fb, D = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t, g + (((b >> 8) & 255) - g) * t, u + (((b >> 16) & 255) - u) * t);
  }
  function ramp(s, steps = 14) {
    const src = s.split(" ").map(hex), res = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      res[i] = mix(src[k], src[k + 1], f - k);
    }
    return res;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = Math.floor((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (r.length - 1) + 0.5);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1); }

  // 素材（明るさ v と画素座標から色を返す）
  const plain = (r) => (v, x, y) => pick(r, v, x, y);
  // 色の段だけを渡したときは無地の素材にする
  const mat = (m) => (typeof m === "object" ? plain(m) : m);
  const wood = (r, vert) => (v, x, y) => {
    const a = vert ? x : y, b = vert ? y : x;
    const g = vn(b * 0.05, a * 0.33), s = Math.sin(a * 0.95 + g * 8 + vn(b * 0.025, a * 0.09) * 7);
    return pick(r, v + (s > 0.78 ? -0.17 : s < -0.86 ? 0.09 : 0) + (g - 0.5) * 0.14, x, y);
  };
  const cloth = (r) => (v, x, y) => pick(r, v + (((x + y) & 3) === 0 ? 0.08 : ((x - y) & 3) === 0 ? -0.07 : 0) + (vn(x * 0.11, y * 0.11) - 0.5) * 0.1, x, y);
  const metal = (r, vert) => (v, x, y) => pick(r, v + (vn(x * (vert ? 0.7 : 0.05), y * (vert ? 0.05 : 0.7)) - 0.5) * 0.16, x, y);
  const stone = (r) => (v, x, y) => {
    const n = vn(x * 0.11, y * 0.11) * 0.65 + vn(x * 0.33 + 9, y * 0.33 + 4) * 0.35, s = h2(x, y);
    return pick(r, v + (n - 0.5) * 0.34 + (s > 0.94 ? 0.13 : s < 0.05 ? -0.13 : 0), x, y);
  };
  const leather = (r) => (v, x, y) => pick(r, v + (vn(x * 0.5, y * 0.5) - 0.5) * 0.2 + (vn(x * 0.08, y * 0.08) - 0.5) * 0.14, x, y);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    D[y * size + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(size - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(size - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = R(y * Z), je = R((y + h) * Z); j < je; j++) for (let i = R(x * Z), ie = R((x + w) * Z); i < ie; i++) set(i, j, c);
  }
  function ell(cx, cy, rx, ry, m, bias = 0) {
    m = mat(m);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : typeof m === "number" ? m : m(lt(nx, ny, Math.sqrt(1 - d)) + bias, x, y, lx, ly);
    });
  }
  // 多角形。light を省くと左上が明るい面になる
  function poly(p, m, light) {
    m = mat(m);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const w = e - a || 1, h = f - b || 1;
    for (let y = Math.max(1, Math.floor(b * Z)), ye = Math.min(size - 2, Math.ceil(f * Z)); y <= ye; y++) {
      const ly = (y + 0.5) / Z, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((xj - xi) * (ly - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k] * Z - 0.5), xe = Math.ceil(xs[k + 1] * Z - 0.5); x < xe; x++) {
          if (typeof m === "number") set(x, y, m);
          else {
            const lx = (x + 0.5) / Z;
            const v = light ? light(lx, ly) : 0.62 - ((lx - a) / w - 0.5) * 0.24 - ((ly - b) / h - 0.5) * 0.3;
            const c = m(v, x, y, lx, ly);
            if (c) set(x, y, c);
          }
        }
      }
    }
  }
  function box(x0, y0, w, h, m, r = 0.6, base = 0.6) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const qx = Math.max(0, x0 + r - lx, lx - (x0 + w - r)), qy = Math.max(0, y0 + r - ly, ly - (y0 + h - r));
      if (qx * qx + qy * qy > r * r) return 0;
      return typeof m === "number" ? m : m(base - ((lx - x0) / w - 0.5) * 0.22 - ((ly - y0) / h - 0.5) * 0.32, x, y, lx, ly);
    });
  }
  function cyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (lx - x0) / w * 2 - 1;
      return m(lt(n, -0.1, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  function hcyl(x0, y0, w, h, m, bias = 0) {
    m = mat(m);
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      if (lx < x0 || lx >= x0 + w || ly < y0 || ly >= y0 + h) return 0;
      const n = (ly - y0) / h * 2 - 1;
      return m(lt(-0.1, n, Math.sqrt(1 - n * n)) + bias, x, y, lx, ly);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
    m = mat(m);
    const g = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    area(Math.min(x0, x1) - g, Math.min(y0, y1) - g, Math.max(x0, x1) + g, Math.max(y0, y1) + g, (lx, ly, x, y) => {
      const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2, 0, 1);
      const px = x0 + t * dx - lx, py = y0 + t * dy - ly, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 > r * r) return 0;
      if (typeof m === "number") return m;
      const s = Math.sqrt(d2) / r, ss = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? s : -s;
      return m(lt((-dy / len) * ss, (dx / len) * ss, Math.sqrt(1 - s * s)) + bias, x, y, lx, ly);
    });
  }
  // w は画素数
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, ex = x1 * Z, ey = y1 * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - ax), Math.abs(ey - ay))));
    const o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(ax + (ex - ax) * k / n - o), y = Math.floor(ay + (ey - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function dot(x, y, c, w = 1, h = w) {
    const px = Math.floor(x * Z), py = Math.floor(y * Z);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function spark(x, y, r, c1, c2 = 0xffffffff) {
    const px = R(x * Z), py = R(y * Z), n = R(r * Z);
    for (let k = 0; k <= n; k++) {
      const c = k <= n * 0.5 ? c2 : c1;
      set(px - k, py, c); set(px + k, py, c); set(px, py - k, c); set(px, py + k, c);
    }
    for (let k = 1; k <= n * 0.35; k++) { set(px - k, py - k, c1); set(px + k, py - k, c1); set(px - k, py + k, c1); set(px + k, py + k, c1); }
  }
  const HI = hex("fff6dc"), SH = hex("1e0e30");
  function ink(c) { return pack(20 + (c & 255) * 0.22, 9 + ((c >> 8) & 255) * 0.18, 30 + ((c >> 16) & 255) * 0.22); }
  // 部品を描き、縁の光と影・色つき輪郭を付けて重ねる
  function part(fn, bevel = 1) {
    const prev = D;
    D = top; bx0 = by0 = size; bx1 = by1 = -1;
    fn();
    D = prev;
    if (bx1 < 0) return;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(size - 2, bx1 + 1), y0 = Math.max(1, by0 - 1), y1 = Math.min(size - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * size + x, c = top[i];
        if (c) {
          if (bevel && (!top[i - size - 1] || !top[i - size * 2])) D[i] = mix(c, HI, 0.26 * bevel);
          else if (bevel && (!top[i + size + 1] || !top[i + size * 2])) D[i] = mix(c, SH, 0.3 * bevel);
          else D[i] = c;
        } else {
          const n = top[i - 1] || top[i + 1] || top[i - size] || top[i + size];
          if (n) D[i] = ink(n);
        }
      }
    }
    for (let y = y0; y <= y1; y++) top.fill(0, y * size + x0, y * size + x1 + 1);
  }
  // 動かない部分は一度だけ描いて貼る
  function layer(fn) {
    const b = new Uint32Array(size * size);
    B = D = b; fn(); B = D = fb;
    const idx = [], col = [];
    for (let i = 0; i < b.length; i++) if (b[i]) { idx.push(i); col.push(b[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.idx.length; k++) {
      const x = (L.idx[k] % size) + dx, y = ((L.idx[k] / size) | 0) + dy;
      set(x, y, L.col[k]);
    }
  }
  // 変形して使う素の絵
  function raw(fn) {
    const b = new Uint32Array(size * size), prev = D;
    D = b; fn(); D = prev;
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let i = 0; i < b.length; i++) {
      if (!b[i]) continue;
      const x = i % size, y = (i / size) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    return { b, x0, y0, x1, y1 };
  }
  // (cx,cy) を中心に回転 a・拡大 sx,sy し、(tx,ty) 単位ずらして描く
  function xform(S, cx, cy, a, sx, sy, tx, ty) {
    cx *= Z; cy *= Z; tx *= Z; ty *= Z;
    const ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const px = ((k & 1 ? S.x1 : S.x0) - cx) * sx, py = ((k & 2 ? S.y1 : S.y0) - cy) * sy;
      const qx = cx + tx + px * ca - py * sa, qy = cy + ty + px * sa + py * ca;
      x0 = Math.min(x0, qx); x1 = Math.max(x1, qx); y0 = Math.min(y0, qy); y1 = Math.max(y1, qy);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(size - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(size - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - cx - tx, dy = y + 0.5 - cy - ty;
        const u = Math.floor(cx + (dx * ca + dy * sa) / sx), v = Math.floor(cy + (dy * ca - dx * sa) / sy);
        if (u < 0 || v < 0 || u >= size || v >= size) continue;
        const c = S.b[v * size + u];
        if (c) set(x, y, c);
      }
    }
  }

  const gold = ramp("43210a 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const steel = ramp("23263a 454b66 737d9a a9b3ca e9eef8 ffffff");
  const dark = ramp("140c1c 251728 3b2a47 574766 7a6a86 a394ad");
  const timber = ramp("2a120e 4a2418 71391f 9c5a2c c4813f e8b06a ffd99a");
  const crimson = ramp("3a0614 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc2ac");
  const azure = ramp("101a45 1b2a6b 2453a8 2f86d6 5cc0f0 bdeeff ffffff");
  const leafR = ramp("0c2a1e 17402f 236b3c 3a9a48 6cc652 b5e86c e8ffb0");
  const skin = ramp("5c2a2c 8a3f3a c2705a eaa078 ffc9a0 ffe6cc fff4e8");
  const cream = ramp("6e5a58 a8907e d6c0a8 f4e6d0 fffaf0 ffffff");
  const INK = hex("251728"), WHITE = hex("ffffff");

  const N = 48;
  const burst = ramp("24040e 3a0a10 6e0f1e 9a2418 c04818 e2661f ff922e ffb84a ffd57a");
  const noteP = ramp("3b1c5a 6a35a0 a060d8 d8a8ff f2e0ff");
  const flame = ramp("a8401c e2661f ff922e ffcb3d fff09a fffbe0");
  const T = (x) => -(x - 34) * 0.22;
  const at = (x, y) => [x, y + T(x)];
  const guitar = layer(() => {
    // 胴（サンバースト塗装と木目）
    part(() => {
      const top = [[20, 32], [28, 34], [40, 32], [44, 29], [48, 26.8], [55, 26], [61, 29], [63, 37], [61, 47], [54, 51], [45, 49], [36, 45], [20, 45]];
      poly(top.map(([x, y]) => [x, y + T(x) + 3]), wood(timber), () => 0.14);
      poly(top.map(([x, y]) => at(x, y)), (v, x, y, lx, ly) => {
        const w = ly - T(lx);
        const d = Math.hypot((lx - 46) / 18, (w - 39) / 11);
        const g = Math.sin(w * 2.1 + vn(lx * 0.12, w * 0.3) * 7);
        const rim = w < 33 && d > 0.7 ? 0.1 : 0;
        return pick(burst, 0.92 - Math.max(0, d - 0.3) * 0.72 + (g > 0.8 ? -0.1 : g < -0.9 ? 0.06 : 0) + rim, x, y);
      });
      line(48, 27.6 + T(48), 56, 26.8 + T(56), burst[11], 2);
    });
    // ヘッドとペグ
    part(() => {
      poly([[5, 31], [10, 29], [21, 33], [21, 44], [10, 48], [5, 46]].map(([x, y]) => at(x, y)), wood(timber), (x, y) => {
        const w = y - T(x);
        return w < 34 ? 0.74 : w > 44 ? 0.3 : 0.52;
      });
      line(20.6, 33.4 + T(20.6), 20.6, 44 + T(20.6), cream[11], 2);
    });
    for (const x of [8, 13, 18]) for (const y of [27, 50]) part(() => {
      cap(x, y + T(x), x, (y < 30 ? 31 : 46) + T(x), 0.7, 0.7, steel);
      ell(x, y + T(x), 2.2, 2.2, metal(steel));
      ell(x, y + T(x), 0.8, 0.8, steel, -0.2);
    });
    // 指板
    part(() => {
      poly([at(20, 34), at(46, 34), at(46, 44), at(20, 44)], leather(dark), () => 0.3);
      for (let x = 23; x < 46; x += 3.6) { line(x, 34.4 + T(x), x, 43.6 + T(x), steel[9], 2); line(x + 0.9, 34.4 + T(x), x + 0.9, 43.6 + T(x), dark[1]); }
      for (const x of [28, 35.2, 42.4]) ell(x, 39 + T(x), 0.9, 0.9, cream, 0.15);
    });
    // ピックアップとブリッジ
    part(() => {
      poly([at(47, 32), at(52, 32), at(52, 46), at(47, 46)], metal(steel), (x) => 0.9 - (x - 47) * 0.1);
      for (let y = 35; y < 45; y += 3) ell(49.5, y + T(49.5), 0.8, 0.8, dark);
    });
    part(() => { poly([at(55, 34), at(58, 34), at(58, 44), at(55, 44)], metal(gold, true), (x) => 0.86 - (x - 55) * 0.13); });
    // つまみ
    for (const [x, y, r] of [[53, 49, 2.6], [59, 46, 2.2]]) part(() => {
      ell(x, y + T(x), r, r, metal(gold));
      line(x, y + T(x), x - 1, y + T(x) - 1.6, gold[2], 2);
    });
  });
  const note = (c) => layer(() => {
    part(() => {
      ell(34, 40, 2.3, 1.7, c, 0.05);
      box(35.2, 33, 1.3, 7, c, 0.3, 0.6);
      poly([[36, 33], [38.6, 34.6], [39, 37.4], [37.6, 35.8], [36, 35.4]], c, () => 0.7);
    });
  });
  const notes = [note(noteP), note(leafR)];

  function scene(f) {
    const ph = f * TAU / N;
    const bar = 32 + Math.sin(ph) * 9;
    stamp(guitar);
    // 震える弦
    for (let s = 0; s < 4; s++) {
      const y = 35 + s * 3;
      for (let px = R(8 * Z); px <= R(56 * Z); px++) {
        const x = px / Z;
        const amp = x > bar + 2 && x < 55 ? Math.sin((x - bar - 2) / (53 - bar) * Math.PI) : 0;
        const w = amp * Math.sin(f * Math.PI / 2 + s * 1.7) * 1.3;
        const py = R((y + T(x) + w) * Z);
        set(px, py, px % 12 < 2 ? WHITE : steel[10]);
        set(px, py + 1, steel[3]);
        if (amp > 0.35) set(px, R((y + T(x) - w) * Z), steel[8]);
      }
    }
    // 銀のスライドバー
    part(() => { cap(bar - 1, 31 + T(bar - 1), bar + 2, 47 + T(bar + 2), 2.6, 2.6, metal(steel, true), 0.04); line(bar - 2, 31.4 + T(bar - 2), bar + 1, 46.4 + T(bar + 1), WHITE, 2); });
    // バーを押さえる指
    part(() => { cap(bar - 4, 25 + T(bar), bar - 1, 31 + T(bar), 1.9, 1.6, skin, 0.06); ell(bar - 1.1, 31 + T(bar), 1, 1, skin[11]); });
    part(() => { cap(bar + 2, 25 + T(bar), bar + 1, 33 + T(bar), 1.9, 1.5, skin, -0.02); ell(bar + 1, 33 + T(bar), 0.9, 1, skin[10]); });
    part(() => { ell(bar - 1, 23 + T(bar), 5, 3.4, skin, 0.05); line(bar - 3.6, 23.6 + T(bar), bar - 0.6, 24.6 + T(bar), skin[4]); });
    // 揺れる音の帯
    for (let k = 0; k < 2; k++) {
      for (let x = 6; x <= 61; x += 0.41) {
        const env = Math.sin((x - 6) / 55 * Math.PI);
        const y = (k ? 56 : 12) + Math.sin(x * 0.45 - ph * 4 * (k ? -1 : 1)) * 3.5 * env + T(x) * 0.3;
        if (Math.abs(x - bar) > 9 || k) {
          const r = k ? azure : flame;
          dot(x, y, r[11], 1, 2);
          dot(x, y + 0.8, r[8], 1, 2);
          if (env > 0.5) dot(x, y + 1.6, r[5], 1);
        }
      }
    }
    stamp(notes[0], R((10 - 35.4) * Z), R((17 - Math.sin(ph * 2) * 2 - 38) * Z));
    stamp(notes[1], R((52 - 35.4) * Z), R((60.4 + Math.sin(ph * 2) - 40) * Z));
  }

  return function(frame = 0) {
    fb.fill(0);
    B = D = fb;
    scene(((frame % N) + N) % N);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lap_steel_hi;
}
]);
