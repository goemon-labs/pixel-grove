window.pixelBatch("4901-hi",[
function(){
const leafcutter_ant_hi = (() => {
  // ハキリアリ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const HEAD = [27, 14];
  function ant(ox, oy, s, ph) {
    const X = v => ox + v * s, Y = v => oy + v * s, bob = sn(8, ph) * 0.6 * s;
    const legs = far => {
      for (let k = 0; k < 3; k++) {
        const sw = sn(6, ph + k * 2.1 + (far ? Math.PI : 0)) * 2 * s;
        const hx = X(14 + k * 4), tx = X(7 + k * 10) + sw + (far ? 2 : 0), kx = (hx + tx) / 2 + (k - 1) * 2 * s;
        const ky = Y(20.5), ty = Y(far ? 25 : 27);
        part(() => {
          cap(hx, Y(19) + bob, kx, ky, 1.3 * s, 1.1 * s, WOOD, null, far ? -0.22 : 0);
          cap(kx, ky, tx, ty, 1.0 * s, 0.7 * s, WOOD, null, far ? -0.22 : 0);
          cap(tx, ty, tx + 1.8 * s, ty + 0.4 * s, 0.6 * s, 0.4 * s, WOOD, null, far ? -0.25 : -0.05);
        });
      }
    };
    legs(true);
    part(() => {
      ell(X(7), Y(17) + bob, 8 * s, 6.5 * s, WOOD, (lx, ly, x, y) => (Math.sin((lx - X(7)) * 2.6 / s) > 0.78 ? -0.14 : 0) + (h2(x, y) - 0.5) * 0.07, 0.03);
    });
    part(() => ell(X(13.2), Y(18.2) + bob, 2.4 * s, 2.3 * s, WOOD, null, 0.05));
    part(() => {
      cap(X(14.5), Y(18) + bob, X(21), Y(17) + bob, 3 * s, 3.4 * s, WOOD, grain(0.08), 0.08);
      line(X(16), Y(15) + bob, X(16.6), Y(12.8) + bob, WOOD[9], 1);
      line(X(19.6), Y(14.2) + bob, X(20.6), Y(12) + bob, WOOD[9], 1);
    });
    legs(false);
    part(() => {
      ell(X(HEAD[0]), Y(HEAD[1]) + bob, 7.5 * s, 7 * s, WOOD, grain(0.07), 0.12);
      cap(X(30), Y(19) + bob, X(33.5), Y(17.4) + bob, 1.4 * s, 0.6 * s, WOOD, null, -0.12);
      cap(X(28), Y(20) + bob, X(31.5), Y(20.6) + bob, 1.2 * s, 0.5 * s, WOOD, null, -0.18);
    });
    ell(X(28.5), Y(14) + bob, 2.4 * s, 2.8 * s, DARK, (lx, ly, x, y) => ((x + y) % 3 ? -0.04 : 0.08), -0.12);
    dot(X(27.7), Y(12.9) + bob, W, s > 0.8 ? 3 : 2);
    const sw = sn(4, ph) * 0.8 * s;
    curve([[X(24), Y(9) + bob], [X(20) + sw, Y(3)], [X(16.5) + sw, Y(4.2)]], WOOD[8], 2);
    curve([[X(29), Y(8) + bob], [X(31) + sw, Y(3.5)], [X(34.5) + sw, Y(3.2)]], WOOD[6], 2);
  }
  function leaf(cx, cy, s, ph) {
    const sw = sn(2, ph) * 3 * s;
    const pt = (x, y) => [cx + x * s - y * sw / 30, cy + y * s + x * sw / 30];
    part(() => {
      const shape = [[-17, 2], [-15.5, -4], [-12, -9], [-7, -12], [0, -14], [8, -13.4], [14, -11.4], [19, -9.4], [13.6, -6.6], [12.4, -3.4], [14.6, -1], [18, 1.4], [14, 6], [9, 9.4], [3, 11], [-4, 11.2], [-10, 9.8], [-14.5, 6.4]];
      poly(shape.map(p => pt(p[0], p[1])), GRN, (lx, ly, x, y) => (vn(x * 0.14, y * 0.14) - 0.5) * 0.16 + (vn(x * 0.5, y * 0.5) > 0.72 ? -0.07 : 0), 0.62, 1.1);
      const a = pt(-15, 3.4), b = pt(17, -8.4);
      line(a[0], a[1], b[0], b[1], GRN[12], 2);
      for (const k of [0.18, 0.34, 0.5, 0.66, 0.82]) {
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, l = (1 - k * 0.6) * s;
        curve([[x, y], [x + 1 * l, y - 4 * l], [x + 3.6 * l, y - 7.4 * l]], GRN[12], 1);
        curve([[x, y], [x + 4 * l, y + 3 * l], [x + 8.6 * l, y + 4.6 * l]], GRN[11], 1);
      }
    });
  }
  function scene() {
    ant(5, 43, 0.6, 2);
    cap(18, 51, 15, 41, 0.9, 0.9, GRN, null, -0.05);
    leaf(13, 37, 0.45, 2);
    ant(21, 30, 1.15, 0);
    part(() => cap(57, 49, 46.5, 30, 1.4, 1.2, GRN, null, 0.05));
    leaf(40, 21, 1.15, 0);
    part(() => cap(55, 48, 59.5, 45.6, 1.2, 0.9, WOOD));
    for (const [x, y, w] of [[7, 61.2, 6], [30, 62.2, 5], [52, 61.6, 4]]) ell(x + w / 2, y, w / 2, 0.8, LINEN, grain(0.2), -0.1);
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return leafcutter_ant_hi;
},
function(){
const wanyudo_hi = (() => {
  // 輪入道　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const cx = 34, cy = 37;
  const face = bake(() => {
    part(() => ell(cx, cy, 12.8, 13.4, SKIN, (lx, ly, x, y) => (vn(x * 0.2, y * 0.2) - 0.5) * 0.09 + (ly < cy - 7 && h2(x, y) > 0.8 ? -0.12 : 0), 0.02));
    ell(cx - 4, cy - 9.4, 2.8, 1.6, SKIN, null, 0.14);
    for (const s of [-1, 1]) {
      part(() => ell(cx + s * 12.6, cy + 1, 1.8, 3, SKIN, null, -0.02));
      cap(cx + s * 10.6, cy - 6.4, cx + s * 2, cy - 2, 1.1, 1.7, DARK, (lx, ly, x, y) => ((x + y * 2) % 4 ? 0 : 0.14), -0.2);
      curve([[cx + s * 8.6, cy - 8.6], [cx + s * 5, cy - 7.6], [cx + s * 2.4, cy - 5.6]], SKIN[5], 1);
      curve([[cx + s * 8.6, cy + 2.4], [cx + s * 5, cy + 3.6], [cx + s * 2.6, cy + 2.8]], SKIN[4], 1);
      curve([[cx + s * 11.2, cy + 2], [cx + s * 10, cy + 5.4], [cx + s * 7.4, cy + 8]], SKIN[4], 1);
    }
    curve([[cx - 1.5, cy - 4.6], [cx - 0.5, cy - 2.4]], SKIN[4], 1);
    curve([[cx + 1.5, cy - 4.6], [cx + 0.5, cy - 2.4]], SKIN[4], 1);
    cap(cx - 0.2, cy - 0.6, cx - 0.4, cy + 3.4, 0.8, 1.7, SKIN, null, 0.1);
    dot(cx - 1.4, cy + 4.6, SKIN[2], 2); dot(cx + 1.2, cy + 4.6, SKIN[2], 2);
    box(cx - 6.6, cy + 6.4, 13.6, 4, 1.6, DARK, null, 0.1, 0.5);
    for (let x = -5.6; x < 5.6; x += 1.9) {
      box(cx + x, cy + 6.8, 1.7, 1.4, 0.3, WHITE, null, 0.7, 0.4);
      box(cx + x + 0.3, cy + 8.9, 1.5, 1.1, 0.3, LINEN, null, 0.7, 0.3);
    }
    curve([[cx - 8.6, cy + 10], [cx - 6.6, cy + 8]], SKIN[3], 2);
    curve([[cx + 8.6, cy + 10], [cx + 6.6, cy + 8]], SKIN[3], 2);
    curve([[cx - 2.6, cy + 11.8], [cx, cy + 11.3], [cx + 2.6, cy + 11.8]], SKIN[4], 1);
  });
  const rim = bake(() => {
    part(() => scan(cx - 21, cy - 21, cx + 21, cy + 21, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, d = Math.hypot(dx, dy);
      if (d > 20.6 || d < 13.4) return 0;
      const l = (-dx - dy * 1.2) / (d * 1.6), a = Math.atan2(dy, dx);
      if (d > 18.4) return pick(STEEL, 0.34 + l * 0.28 + (d > 19.6 ? -0.08 : 0.06) + (h2(x, y) - 0.5) * 0.1, x, y);
      let v = 0.52 + l * 0.26 + Math.sin(d * 5 + vn(a * 6, d * 0.4) * 4) * 0.07 + (h2(x, y) - 0.5) * 0.06;
      if (d < 14.6) v -= 0.18;
      if (d > 17.6) v -= 0.2;
      return pick(WOOD, v, x, y);
    }));
  });
  function flame(a, len, ph) {
    const w = sn(4, ph) * 0.12, l = len + sn(3, ph * 2) * 2;
    const at = (r, da) => [cx + Math.cos(a + da) * r, cy + Math.sin(a + da) * r];
    poly([at(16, -0.3), at(19, -0.24), at(21 + l * 0.5, -0.14), at(20.4, 0.02), at(20 + l, 0.24 + w), at(21.4, 0.15), at(16, 0.32)], RED, (lx, ly) => (21 + l - Math.hypot(lx - cx, ly - cy)) * 0.03, 0.5, 0);
    poly([at(16, -0.2), at(19, -0.14), at(21 + l * 0.3, -0.02), at(19.6, 0.06), at(19 + l * 0.7, 0.18 + w), at(16, 0.22)], ORG, (lx, ly) => (21 - Math.hypot(lx - cx, ly - cy)) * 0.06, 0.62, 0);
  }
  function scene(f) {
    const rot = f * Math.PI / 2 / N;
    part(() => {
      for (let k = 0; k < 11; k++) {
        const a = k * TAU / 11 + 0.2;
        const up = Math.max(0, -Math.sin(a)) * 3 + Math.max(0, -Math.cos(a)) * 3;
        flame(a, 5 + up, k * 1.7);
      }
    });
    stamp(rim);
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      part(() => {
        cap(cx + c * 11, cy + s * 11, cx + c * 15.4, cy + s * 15.4, 2.1, 1.7, WOOD, grain(0.14));
        line(cx + c * 12, cy + s * 12, cx + c * 15, cy + s * 15, WOOD[5], 1);
      });
      ell(cx + Math.cos(a + 0.39) * 19.5, cy + Math.sin(a + 0.39) * 19.5, 0.9, 0.9, STEEL, null, 0.2);
    }
    stamp(face);
    const glare = sn(2) > 0.6;
    for (const s of [-1, 1]) {
      const ex = cx + s * 5 + 0.3;
      part(() => ell(ex, cy + 0.3, 2.9, 1.9, WHITE, null, 0.1));
      disc(ex - s * 0.5, cy + 0.4, 1.4, 1.6, glare ? RED[9] : K);
      disc(ex - s * 0.5, cy + 0.5, 0.6, 0.8, glare ? GOLD[13] : DARK[1]);
      dot(ex - s * 0.5 - 0.6, cy - 0.3, W, 2);
      line(ex - 2.8, cy - 1.6 - s * 0.6, ex + 2.8, cy - 1.6 + s * 0.6, K, 2);
    }
    fx(() => {
      for (let k = 0; k < 14; k++) {
        const t = ((f + k * 7) % 24) / 24;
        const x = 19 - t * 12 + (k % 3) * 4.6, y = 16 - t * 10 + (k % 4) * 3 + (k % 2) * 30 * (k > 6 ? 1 : 0);
        const c = t < 0.4 ? GOLD[13] : t < 0.7 ? ORG[10] : RED[9];
        dot(x, y, c, t < 0.5 ? 2 : 1);
        if (t < 0.5) line(x, y, x + 1.1, y + 0.9, ORG[8], 1);
      }
    });
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return wanyudo_hi;
},
function(){
const andean_weaver_hi = (() => {
  // アンデスの織り手　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BANDS = [RED, RED, GOLD, BLUE, WHITE, GRN, GRN, PINK];
  const post = bake(() => {
    part(() => {
      cap(60, 33, 60, 61, 1.7, 1.7, WOOD, wood(0.08, true));
      ell(60, 33, 2.2, 1.8, WOOD, null, 0.1);
    });
    part(() => poly([[29, 46], [59, 36], [59, 50], [30, 55]], LINEN, weave(0.04), 0.6, 0.6));
    for (let k = 0; k < 6; k++) line(30, 47 + k * 1.6, 59, 37 + k * 2.6, k % 2 ? RED[8] : BLUE[8], 1);
    for (let k = 0; k < 5; k++) line(30, 47.8 + k * 1.6, 59, 38.3 + k * 2.6, LINEN[6], 1);
  });
  const body = bake(() => {
    part(() => {
      ell(18, 54, 15, 7.6, PUR, (lx, ly, x, y) => Math.sin((lx - 18) * 1.5 + (ly - 54) * 0.2) * 0.08 + (h2(x, y) - 0.5) * 0.05);
      curve([[4.6, 55.8], [9, 57.4], [18, 58], [27, 57.4], [31.4, 55.8]], PINK[8], 2);
      for (let x = 6; x <= 30; x += 2.4) dot(x, 59.2 - Math.abs(x - 18) * 0.05, GOLD[10], 2);
    });
    part(() => { ell(31, 60, 4.6, 2.3, WOOD, null, 0.02); line(29, 59.4, 33, 59.4, WOOD[12], 1); });
  });
  const top2 = bake(() => {
    for (const [x0, y0, x1, y1] of [[10.5, 24, 7, 41], [27.5, 24, 29.5, 38]]) {
      part(() => cap(x0, y0, x1, y1, 2.6, 1.5, DARK, (lx, ly) => Math.sin(ly * 3 + (lx - x0) * 2.2) * 0.14, -0.04));
      part(() => box(x1 - 1.5, y1 - 0.4, 3, 2, 0.6, RED, null, 0.7));
      line(x1 - 0.6, y1 + 1.6, x1 - 1.4, y1 + 4, DARK[5], 2);
      line(x1 + 0.6, y1 + 1.6, x1 + 1.2, y1 + 4, DARK[4], 2);
    }
    part(() => scan(4, 29, 32, 49.5, (lx, ly, x, y) => {
      const w = Math.min(13.2, 6 + (ly - 29) * 0.75);
      if (ly < 29 || Math.abs(lx - 18) > w) return 0;
      const t = ly - 29 + Math.abs(lx - 18) / 4, k = Math.floor(t / 1.6), R = BANDS[k % 8];
      let v = 0.66 - ((lx - 18) / w) * 0.22 + Math.sin((lx - 18) * 0.9) * 0.05 + (((x + y) & 2) ? 0.025 : -0.025);
      if (t - k * 1.6 < 0.35) v -= 0.14;
      if (R === GOLD && Math.floor(lx * 1.2) % 3 === 0) v += 0.16;
      return pick(R, v, x, y);
    }));
    for (let x = 6; x <= 30; x += 1.7) line(x, 49.4, x - 0.2, 51.4, x > 18 ? PUR[7] : PINK[10], 1);
    part(() => ell(19, 22, 8.6, 8.3, SKIN, grain(0.03), 0.06));
    scan(10, 16, 28, 25, (lx, ly, x, y) => {
      const dx = lx - 19;
      if (((dx / 9) ** 2 + ((ly - 22) / 8.6) ** 2) > 1) return 0;
      const line2 = 18.6 + Math.abs(dx) * 0.14 + (Math.abs(dx) > 6.6 ? 9 : 0);
      return ly < line2 ? pick(DARK, 0.2 + Math.sin(lx * 3.4 + ly) * 0.1, x, y) : 0;
    });
    for (const x of [16.4, 23.4]) {
      ell(x, 25.4, 1.7, 1, PINK, null, 0.02);
      line(x - 1.3, 20.2, x + 1, 19.9, WOOD[3], 1);
    }
    curve([[17.8, 26.8], [19.2, 27.6], [20.6, 26.8]], RED[5], 2);
    dot(19.2, 24.6, SKIN[4], 2);
    part(() => ell(19, 11.6, 8, 7.8, WOOD, grain(0.08), -0.05));
    part(() => {
      box(11.2, 12.4, 15.6, 2.8, 0.6, RED, null, 0.58, 0.5);
      for (let x = 12; x < 26; x += 2) dot(x, 13.8, GOLD[11], 2);
    });
    part(() => cap(8.4, 16.8, 29.8, 16.8, 1.7, 1.7, WOOD, grain(0.08), -0.02));
  });
  function scene(f) {
    const beat = sn(4), sh = sn(3) * 5;
    stamp(post);
    part(() => scan(30, 35, 50.5, 55.5, (lx, ly, x, y) => {
      const i = lx - 30;
      if (i < 0 || i > 20.4) return 0;
      const u = i / 29, t = 46 - 10 * u, b = 55 - 5 * u;
      if (ly < t || ly > b) return 0;
      const v = (ly - t) / (b - t), m = (i + f / 4) % 6;
      let R = v < 0.18 || v > 0.82 ? RED : GOLD, val = 0.6;
      if (v > 0.18 && v < 0.82) {
        const d = Math.abs(m - 3) / 6 + Math.abs(v - 0.5);
        R = d < 0.18 ? WHITE : d < 0.4 ? (((i + f / 4) % 12) < 6 ? BLUE : GRN) : RED;
      } else if (v < 0.07 || v > 0.93) R = GOLD;
      val += ((x + y) & 1 ? 0.05 : -0.05) - u * 0.12;
      return pick(R, val, x, y);
    }));
    part(() => cap(46, 37 + sh * 0.2, 48, 54, 1.2, 1.2, WOOD, wood(0.1, true), 0.08));
    part(() => {
      cap(49 - sh * 0.4, 43 + sh, 55.4 - sh * 0.4, 41 + sh, 2, 2, WOOD, wood(0.08), 0.1);
      for (let k = 0; k < 3; k++) line(50.4 - sh * 0.4 + k * 1.6, 41 + sh - k * 0.5, 50.8 - sh * 0.4 + k * 1.6, 45 + sh - k * 0.5, RED[9], 1);
    });
    stamp(body);
    stamp(top2);
    if (f % 24 > 21) {
      for (const x of [16.4, 23.4]) curve([[x - 1.2, 22.4], [x, 23], [x + 1.2, 22.4]], K, 2);
    } else {
      for (const x of [16.4, 23.4]) { disc(x, 22.4, 1.1, 1.5, K); dot(x - 0.4, 21.7, W, 2); }
    }
    const hy = beat * 1.5;
    const hand = (ax, ay, bx, by, hx, hy2) => {
      part(() => { cap(ax, ay, bx, by, 2.4, 1.7, LINEN, weave(0.035), 0.04); line(bx - 1.2, by - 1.2, bx + 1, by + 0.6, RED[9], 2); });
      part(() => {
        ell(hx, hy2, 2.5, 2.2, SKIN, null, 0.06);
        cap(hx + 0.6, hy2 - 0.8, hx + 3.4, hy2 - 0.4, 0.7, 0.6, SKIN, null, 0.08);
        cap(hx + 0.4, hy2 + 0.6, hx + 3, hy2 + 1.4, 0.7, 0.6, SKIN);
      });
    };
    hand(24, 37, 29, 44 + hy, 32, 46 + hy);
    hand(10, 39, 21, 50 - hy, 25, 51 - hy);
    fx(() => spark(52, 30 + sh, beat > 0.5 ? 5 : 3, GOLD[10]));
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return andean_weaver_hi;
},
function(){
const dashiki_hi = (() => {
  // ダシキ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const sleeve = s => bake(() => {
    const X = v => 34 + s * v;
    part(() => {
      poly([[X(11), 12], [X(20), 14], [X(25), 23], [X(29), 33], [X(27), 39], [X(21), 40], [X(16), 38], [X(10), 28]], ORG, weave(0.035), s < 0 ? 0.68 : 0.56, 1);
      curve([[X(14), 18], [X(19), 26], [X(22), 32]], ORG[6], 2);
      curve([[X(18), 17], [X(23), 25], [X(25.6), 30]], ORG[10], 1);
      poly([[X(16), 33], [X(28.6), 30.6], [X(28), 39], [X(21), 40.2], [X(16), 38]], BLUE, weave(0.04), 0.4, 0.6);
      line(X(16), 33.2, X(28.6), 30.8, GOLD[11], 2);
      line(X(16), 37.6, X(28), 38.4, GOLD[9], 2);
    });
  });
  const sleeves = [sleeve(-1), sleeve(1)];
  const gown = bake(() => {
    part(() => {
      poly([[22, 10], [46, 10], [49, 26], [50, 60], [34, 61], [18, 60], [19, 26]], ORG, (lx, ly, x, y) => Math.sin(lx * 0.75 + Math.max(0, ly - 30) * 0.05) * (ly > 34 ? 0.075 : 0.02) + (((x + y) & 1) ? 0.025 : -0.025), 0.66, 1.2);
      for (let x = 24; x <= 44; x += 5) for (let y = 40; y <= 47; y += 5) {
        const px = x + (y > 42 ? 2.5 : 0);
        poly([[px, y - 1.4], [px + 1.4, y], [px, y + 1.4], [px - 1.4, y]], ORG, null, 0.84, 0.4);
      }
      curve([[23, 32], [22.6, 45], [21.6, 48]], ORG[5], 1);
      curve([[45, 32], [45.6, 45], [46.6, 48]], ORG[4], 1);
    });
  });
  const yoke = bake(() => {
    part(() => {
      poly([[24, 10], [44, 10], [45, 22], [40, 30], [34, 42.6], [28, 30], [23, 22]], BLUE, weave(0.045), 0.3, 1);
      curve([[24.4, 11], [23.8, 22], [28.6, 30], [34, 41], [39.4, 30], [44.2, 22], [43.6, 11]], GOLD[10], 2);
    });
    part(() => { ell(34, 12, 6.6, 6, BLUE, null, -0.14); ell(34, 11, 4.8, 4.2, WOOD, null, -0.34); });
  });
  const COLS = [GOLD[11], W, BLUE[12], PINK[9]];
  function scene(f) {
    const sw = sn(2) * 2, sw2 = sn(2, -1) * 1.5;
    for (const [i, s] of [[0, -1], [1, 1]]) {
      const lift = s * sw;
      merge(sleeves[i], 0, 0);
      part(() => {
        const X = v => 34 + s * v;
        poly([[X(16), 33], [X(28.6), 30.6 + lift], [X(28), 39 + lift], [X(21), 40.2 + lift * 0.6], [X(16), 38]], BLUE, weave(0.04), 0.4, 0.6);
        line(X(16), 33.2, X(28.6), 30.8 + lift, GOLD[11], 2);
        line(X(16), 37.6, X(28), 38.4 + lift, GOLD[9], 2);
        for (let k = 0; k < 3; k++) {
          const x = X(19 + k * 3.5), y = 35.5 + lift * (0.3 + k * 0.3) - k * 0.4;
          const c = [GOLD[11], ORG[12], BLUE[12], W][((f >> 2) + k) % 4];
          curve([[x, y - 1.6], [x + 1.5, y], [x, y + 1.6], [x - 1.5, y], [x, y - 1.6]], c, 1);
          dot(x, y, c, 2);
        }
      });
    }
    const shift = y => y > 28 * Z ? Math.round(sw2 * Z * (y / Z - 28) / 32) : 0;
    stamp(gown, shift);
    part(() => scan(17, 48.5, 52, 58, (lx, ly, x, y) => {
      const xx = lx - sw2 * (ly - 28) / 32;
      if (xx < 19.2 || xx > 48.8) return 0;
      if (ly < 50 || ly > 56.8) return pick(GOLD, 0.66 + ((x & 2) ? 0.1 : -0.06), x, y);
      const u = (xx + 3) % 8, m = Math.abs(u - 4) / 1 + Math.abs(ly - 53.4) * 1.15;
      const c = [GOLD, ORG, BLUE][((f / 6 | 0) + ((xx + 3) / 8 | 0)) % 3];
      if (m < 1) return pick(RED, 0.66, x, y);
      if (m < 2.4) return pick(c, 0.8, x, y);
      if (m < 3.6) return pick(WHITE, 0.7, x, y);
      return pick(BLUE, 0.34 + ((x + y) & 1) * 0.08, x, y);
    }));
    for (let x = 20; x <= 48; x += 2) line(x + sw2 * 0.95, 58.4, x + sw2 * 1.05, 60, ORG[11], 1);
    stamp(yoke);
    const cyc = (f >> 2) % 4;
    const trace = (pts, k) => curve(pts, COLS[(cyc + k) % 4], 2);
    trace([[26, 13], [26, 21.6], [30, 29], [34, 36.6], [38, 29], [42, 21.6], [42, 13]], 0);
    trace([[29, 16], [29, 21.4], [34, 31.6], [39, 21.4], [39, 16]], 1);
    for (const [x, y, k] of [[34, 24, 2], [34, 39, 3], [31, 22, 3], [37, 22, 3]]) {
      const c = COLS[(cyc + k) % 4];
      curve([[x, y - 1.4], [x + 1.4, y], [x, y + 1.4], [x - 1.4, y], [x, y - 1.4]], c, 1);
      dot(x, y, c, 2);
    }
    for (let y = 16; y <= 24; y += 2.2) { dot(24.6, y, COLS[(cyc + 2) % 4], 2); dot(43.4, y, COLS[(cyc + 2) % 4], 2); }
    fx(() => {
      if (f % 16 < 8) spark(52, 13, f % 8 < 4 ? 6 : 3, GOLD[11]);
      else spark(13, 48, f % 8 < 4 ? 6 : 3, GOLD[12]);
    });
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return dashiki_hi;
},
function(){
const paper_chromatography_hi = (() => {
  // 色が分かれるろ紙実験　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const back = bake(() => {
    part(() => {
      cap(11, 9, 57, 9, 2, 2, WOOD, wood(0.1), 0.02);
      ell(11, 9, 1.6, 2.2, WOOD, null, 0.14);
      ell(57, 9, 1.6, 2.2, WOOD, null, -0.05);
    });
    part(() => {
      poly([[14, 34], [54, 34], [52.4, 59], [50, 61.4], [18, 61.4], [15.6, 59]], BLUE, null, 0.88, 1);
      ell(34, 34, 20, 3.6, WHITE, null, 0.05);
      disc(34, 34.2, 18.4, 2.6, BLUE[13]);
    });
    scan(17, 46.6, 51, 60, (lx, ly, x, y) => {
      if (lx < 16.6 + (ly - 46) * 0.14 || lx > 51.4 - (ly - 46) * 0.14) return 0;
      if (ly < 47.5) return BLUE[13];
      return pick(BLUE, 0.78 - (ly - 47) * 0.028 - Math.abs(lx - 34) * 0.004 + Math.sin(lx * 0.8 + ly * 2.2) * 0.03, x, y);
    });
  });
  const front = bake(() => {
    part(() => box(29, 5.6, 11, 7.6, 1.4, STEEL, brushed(0.14), 0.5));
    line(31, 7, 31, 11.6, STEEL[13], 1);
    line(38, 7, 38, 11.6, STEEL[4], 1);
  });
  function scene(f) {
    const t = ((f + 32) % N) / N, run = Math.min(1, t * 1.25);
    stamp(back);
    const fr = 46 - run * 30;
    part(() => scan(24, 9, 45, 56, (lx, ly, x, y) => {
      let v = 0.8 + (vn(x * 0.5, y * 0.5) - 0.5) * 0.09 + (h2(x, y) - 0.5) * 0.04;
      if (lx < 25.6) v += 0.08;
      if (lx > 42.8) v -= 0.14;
      const edge = fr + (vn(lx * 0.9, 3) - 0.5) * 1.8;
      if (ly > 47) return pick(BLUE, v - 0.02, x, y);
      if (ly > edge) v -= ly < edge + 1 ? 0.24 : 0.13;
      return pick(WHITE, v, x, y);
    }));
    line(27, 44, 41.6, 44, STEEL[9], 1);
    const bandAt = (speed, R, wd) => {
      const y = 43 - run * speed, h = 1.4 + run * 2.4;
      scan(34 - wd - 1, y - h - 2, 34 + wd + 1, y + h + 2, (lx, ly, x, y2) => {
        const nx = (lx - 34) / wd, ny = (ly - y - (vn(lx * 0.8, speed) - 0.5) * 1.6) / h, d = nx * nx + ny * ny;
        if (d > 1) return 0;
        if (d > 0.7 && h2(x, y2) > 0.55) return 0;
        return pick(R, 0.5 + d * 0.34 + ny * 0.06, x, y2);
      });
    };
    if (run > 0.22) { bandAt(24, GOLD, 6.6); bandAt(16, PINK, 6); bandAt(7, BLUE, 5.6); }
    if (run < 0.6) ell(34, 43 - run * 16, 4 - run * 3, 3.5 - run * 2.5, DARK, grain(0.1), -0.1);
    stamp(front);
    line(16.4, 37.4, 18.4, 57, W, 2);
    line(18.6, 39, 19.8, 51, BLUE[14], 1);
    line(51, 38, 49.8, 55.6, BLUE[14], 2);
    for (const y of [42, 47, 52]) line(48, y, 50.6, y, STEEL[7], 1);
    for (let x = 14.4; x <= 53.6; x += 0.3) if (x < 23.6 || x > 45.4) dot(x, 34 + 3.5 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 20) ** 2)), STEEL[9], 2);
    fx(() => {
      for (let k = 0; k < 3; k++) {
        const u = ((f + k * 16) % N) / N, x = [20, 47, 22.6][k], y = 58.6 - u * 9;
        dot(x, y, W, 2); dot(x + 0.8, y + 0.8, BLUE[12], 1);
      }
      if (run > 0.7) spark(54, 20, f % 8 < 4 ? 6 : 3, GOLD[10]);
    });
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return paper_chromatography_hi;
},
function(){
const titanium_joint_hi = (() => {
  // 人工股関節　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const socket = bake(() => {
    part(() => scan(24, 6, 58, 34, (lx, ly, x, y) => {
      const nx = (lx - 41) / 16.2, ny = (ly - 20) / 13.8, d = nx * nx + ny * ny;
      if (d > 1 || (lx - 41) * -0.55 + (ly - 20) * 0.83 > 3.4) return 0;
      return pick(STEEL, lit(nx, ny, Math.sqrt(1 - d)) + (vn(x * 0.55, y * 0.55) - 0.5) * 0.22, x, y);
    }));
    for (const [x, y] of [[33, 11], [42, 9], [50, 12], [54, 19]]) {
      ell(x, y, 1.8, 1.6, STEEL, null, -0.28);
      ell(x + 0.3, y + 0.3, 1, 0.9, STEEL, null, 0.12);
    }
    part(() => ell(38.5, 22.5, 13.6, 11.6, LINEN, grain(0.03), 0.08));
    ell(36, 23.4, 9.6, 8.8, LINEN, null, -0.14);
  });
  function scene(f) {
    const a = sn(1) * 0.22, ox = 38, oy = 22, ca = Math.cos(a), sa = Math.sin(a);
    const rot = (x, y) => [ox + (x - ox) * ca - (y - oy) * sa, oy + (x - ox) * sa + (y - oy) * ca];
    const R = pts => pts.map(q => rot(q[0], q[1]));
    stamp(socket);
    part(() => {
      poly(R([[25, 31], [33.4, 37], [32, 40], [29, 46], [25, 53], [22, 57.4], [18.6, 58.4], [17, 55], [17.6, 47], [19, 36]]), STEEL, brushed(0.16), 0.66, 1.6);
      curve(R([[21, 37], [20, 45], [19.2, 53]]), STEEL[15], 2);
      curve(R([[29.6, 37.4], [26, 46], [21.6, 54]]), STEEL[6], 2);
      curve(R([[30.6, 38], [27, 46], [22.6, 54]]), STEEL[13], 1);
      for (const [x, y] of [[22, 41], [25, 39], [24, 44], [22, 48], [27, 42], [20, 45], [23, 51]]) {
        const q = rot(x, y);
        ell(q[0], q[1], 0.9, 0.9, STEEL, null, -0.3);
        dot(q[0] + 0.5, q[1] + 0.5, STEEL[13], 1);
      }
    });
    const p = rot(25, 34), q = rot(34, 26), r = rot(27, 32.5), s = rot(24, 35);
    part(() => cap(p[0], p[1], q[0], q[1], 3.6, 3, STEEL, brushed(0.1), 0.03));
    part(() => cap(s[0], s[1], r[0], r[1], 5, 4.6, STEEL, brushed(0.12)));
    part(() => ell(ox, oy, 8.6, 8.6, STEEL, null, 0.05));
    const u = sn(1) * 3;
    scan(ox - 8, oy - 8, ox + 8, oy + 8, (lx, ly) => {
      const dx = lx - ox, dy = ly - oy, d = Math.hypot(dx, dy);
      if (d > 7.6) return 0;
      const k = dy - 3.4 - (dx - u) * 0.16 + (dx - u) * (dx - u) * 0.03;
      return Math.abs(k) < 0.8 ? STEEL[12] : Math.abs(k - 1.8) < 0.7 ? STEEL[4] : 0;
    });
    ell(ox - 3 + u * 0.6, oy - 3.2, 2.3, 2.1, WHITE, null, 0.3);
    dot(ox - 3 + u * 0.6, oy - 3.4, W, 4);
    dot(ox + 3, oy - 1, STEEL[14], 2);
    fx(() => {
      if (f % 24 < 10) spark(14, 16, f % 24 < 5 ? 7 : 4, BLUE[12]);
      else spark(52, 45, f % 24 < 17 ? 7 : 4, BLUE[12]);
    });
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return titanium_joint_hi;
},
function(){
const vocal_cords_hi = (() => {
  // 声帯　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const throat = bake(() => {
    part(() => ell(34, 35, 20.2, 23.2, PINK, (lx, ly, x, y) => (vn(x * 0.18, y * 0.18) - 0.5) * 0.14 + Math.sin(Math.hypot(lx - 34, (ly - 35) * 0.86) * 2.4) * 0.045 + (h2(x, y) > 0.95 ? 0.13 : 0), 0.02));
    part(() => ell(34, 35.4, 15.4, 18.2, PINK, (lx, ly) => (ly - 35) * 0.008, -0.24));
    scan(20, 19, 48, 53, (lx, ly, x, y) => {
      const d = ((lx - 34) / 13.2) ** 2 + ((ly - 36) / 16.2) ** 2;
      if (d > 1) return 0;
      return pick(RED, 0.02 + d * d * 0.34 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.06, x, y);
    });
    for (let y = 40; y <= 49; y += 3) curve([[29.6, y], [34, y + 1.4], [38.4, y]], RED[4], 2);
  });
  function scene(f) {
    const open = (sn(6) + 1) / 2, gap = 1 + open * 9;
    stamp(throat);
    for (const s of [-1, 1]) {
      part(() => {
        poly([[34 + s * 0.5, 20], [34 + s * 5, 21.6], [34 + s * 9, 25], [34 + s * 12.4, 31], [34 + s * 13, 37], [34 + s * 12.6, 43], [34 + s * 11, 47], [34 + s * gap, 49], [34 + s * (gap * 0.72), 42], [34 + s * (gap * 0.45), 34]], WHITE, (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.03, s < 0 ? 0.76 : 0.66, 1.1);
        curve([[34 + s * 2.4, 23], [34 + s * (gap * 0.55 + 2.6), 35], [34 + s * (gap + 2), 46.6]], WHITE[5], 2);
        curve([[34 + s * 6, 26], [34 + s * 9, 34], [34 + s * 10, 43]], PINK[9], 1);
        curve([[34 + s * 8.4, 27.6], [34 + s * 11, 35], [34 + s * 11, 42]], PINK[7], 1);
        line(34 + s * 1, 21.4, 34 + s * (gap * 0.45 + 0.7), 34, W, 1);
        line(34 + s * (gap * 0.45 + 0.7), 34, 34 + s * (gap + 0.8), 48, W, 1);
      });
      part(() => {
        ell(34 + s * (gap + 3), 50, 3.7, 3.3, PINK, grain(0.06));
        dot(34 + s * (gap + 3) - 1.2, 48.6, W, 2);
      });
    }
    part(() => ell(34, 17, 9.2, 5.2, PINK, (lx, ly) => Math.sin((lx - 34) * 1.1) * 0.05, 0.04));
    curve([[20.4, 27], [20, 23.6], [21.6, 20.6]], PINK[13], 3);
    fx(() => {
      for (let k = 0; k < 3; k++) {
        const u = ((f + k * 16 / 3 * 2) % 16) / 16, r = 22.4 + u * 6.4;
        for (let a = -0.52; a <= 0.52; a += 0.012) {
          if (u > 0.6 && ((a * 40) | 0) % 2) continue;
          for (const s of [-1, 1]) dot(34 + s * Math.cos(a) * r, 32 + Math.sin(a) * r, BLUE[u < 0.35 ? 9 : u < 0.7 ? 11 : 13], u < 0.5 ? 2 : 1);
        }
      }
    });
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return vocal_cords_hi;
},
function(){
const musical_chairs_hi = (() => {
  // 椅子取りゲーム　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const HUE = [RED, BLUE, GOLD, GRN, PUR, ORG];
  const chairs = [];
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3 - Math.PI / 2;
    chairs.push({ k, x: Math.round(34 + Math.cos(a) * 22), y: Math.round(39 + Math.sin(a) * 18), c: Math.cos(a), s: Math.sin(a) });
  }
  function chair(ch) {
    const { x, y, c, s, k } = ch, R = HUE[k], side = c > 0.3 ? -1 : c < -0.3 ? 1 : 0;
    const sheen = (lx, ly, px, py) => (vn(px * 0.6, py * 0.09) - 0.5) * 0.09;
    const legs = () => {
      for (const lx of [x - 4, x + 5]) { cap(lx, y + 3, lx, y + 8.4, 1.1, 0.9, R, null, -0.22); dot(lx, y + 8.8, R[2], 2); }
      line(x - 4, y + 7, x + 5, y + 7, R[4], 2);
    };
    const seat = () => {
      box(x - 6, y, 13, 5, 1.4, R, sheen, 0.6, 1.2);
      box(x - 4.4, y + 0.6, 9.8, 2, 1, R, weave(0.03), 0.74, 0.6);
    };
    if (side) {
      const bx = x + side * 5;
      part(() => { legs(); box(bx - 1, y - 11, 4, 13.4, 1.6, R, sheen, 0.58); line(bx + 1, y - 9, bx + 1, y - 1, R[11], 1); });
      part(seat);
    } else if (s < 0) {
      part(() => { legs(); seat(); });
      part(() => {
        box(x - 6, y - 7, 13, 9, 2.4, R, sheen, 0.6);
        box(x - 3.4, y - 5, 7.8, 3.4, 1.4, R, null, 0.28, 0.6);
      });
    } else {
      part(() => { box(x - 6, y - 11, 13, 11.6, 2.8, R, sheen, 0.6); box(x - 3.4, y - 8.6, 7.8, 5.6, 2, R, null, 0.3, 0.6); });
      part(() => { legs(); seat(); });
    }
  }
  const baked = chairs.map(ch => bake(() => chair(ch)));
  const radio = bake(() => {
    part(() => box(26, 32, 17, 14, 2, WOOD, wood(0.11), 0.56, 1.3));
    part(() => ell(34.5, 40.4, 4.8, 4.8, STEEL, null, -0.1));
    part(() => {
      box(28, 33.6, 13, 2.6, 0.6, GOLD, null, 0.62, 0.5);
      for (let x = 29; x < 40; x += 1.6) dot(x, 34.9, GOLD[3], 1);
    });
    dot(28.4, 44, GOLD[10], 2); dot(40.6, 44, GOLD[10], 2);
  });
  const order = chairs.slice().sort((a, b) => a.y - b.y);
  function scene(f) {
    const gone = f >= 22 && f < 42;
    for (const ch of order) if (ch.y <= 39 && !(gone && ch.k === 1)) stamp(baked[ch.k]);
    stamp(radio);
    const pulse = sn(8) > 0 ? 0.6 : 0;
    ell(34.5, 40.4, 3 + pulse * 0.6, 3 + pulse * 0.6, DARK, (lx, ly) => Math.sin(Math.hypot(lx - 34.5, ly - 40.4) * 6) * 0.14, 0.02);
    ell(34.5, 40.4, 1.4 + pulse, 1.4 + pulse, STEEL, null, 0.05);
    for (const ch of order) if (ch.y > 39 && !(gone && ch.k === 1)) stamp(baked[ch.k]);
    const ch = chairs[1];
    if (f >= 22 && f < 30) {
      const u = f - 22;
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + 0.4;
        part(() => ell(ch.x + Math.cos(a) * u * 0.95, ch.y - 2 + Math.sin(a) * u * 0.95, 4.2 - u * 0.4, 4.2 - u * 0.4, WHITE, grain(0.08), 0.08));
      }
      fx(() => spark(ch.x, ch.y - 2, 11, GOLD[11], GOLD[14]));
    }
    if (f >= 38 && f < 42) fx(() => spark(ch.x, ch.y - 2, (42 - f) * 3, BLUE[12]));
    for (let k = 0; k < 3; k++) {
      const a = f * TAU / N + k * TAU / 3;
      const x = 34 + Math.cos(a) * 11, y = 23 + Math.sin(a) * 4, R = [PUR, RED, BLUE][k];
      part(() => {
        ell(x - 1, y + 3, 2.2, 1.7, R, null, 0.08);
        cap(x + 0.6, y - 3.4, x + 0.6, y + 2.8, 0.6, 0.6, R);
        curve([[x + 0.8, y - 3.2], [x + 2.6, y - 1.8], [x + 3, y + 0.2]], R[9], 3);
        dot(x - 1.8, y + 2.2, R[13], 2);
      });
    }
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return musical_chairs_hi;
},
function(){
const fish_roaster_hi = (() => {
  // 無煙魚焼きロースター　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const shell = bake(() => {
    part(() => box(10, 51, 6, 6, 1.4, STEEL, null, 0.3));
    part(() => box(52, 51, 6, 6, 1.4, STEEL, null, 0.3));
    part(() => box(7, 11, 54, 41, 4, STEEL, brushed(0.11), 0.68, 1.8));
    line(9, 17.6, 59, 17.6, STEEL[6], 1);
    line(9, 18.1, 59, 18.1, STEEL[14], 1);
    part(() => box(12, 13, 20, 3.2, 1.2, STEEL, null, 0.28, 0.5));
    for (let x = 14; x < 31; x += 2.4) line(x, 13.8, x, 15.4, STEEL[11], 1);
    part(() => { ell(52, 14.4, 3, 3, STEEL, null, 0.06); line(52, 14.4, 53.6, 12.8, DARK[2], 2); });
    part(() => box(10, 20, 48, 26, 2.4, STEEL, null, 0.32, 1.4));
    for (const x of [9, 58.6]) for (let y = 30; y <= 40; y += 2.4) line(x, y, x + 1, y, STEEL[5], 1);
  });
  const fish = bake(() => {
    part(() => {
      poly([[43, 34], [53, 28], [52, 32], [50.6, 35], [52, 38], [53, 41.6], [43, 37]], STEEL, null, 0.62, 0.6);
      for (const [x, y] of [[52, 29.6], [51, 33], [51, 37], [52, 40]]) line(44, 35.5, x, y, STEEL[6], 1);
    });
    part(() => poly([[24, 30.4], [28, 27], [31, 26], [35, 28], [39, 30.6]], STEEL, (lx) => Math.sin(lx * 3.4) * 0.14, 0.48, 0.5));
    part(() => ell(30, 35, 16.2, 6.9, STEEL, (lx, ly, x, y) => (ly > 33 && ((x + ((y >> 2) & 1) * 2) % 4 === 0 && y % 4 < 2) ? -0.1 : 0) + (ly > 38 ? 0.1 : 0), 0.08));
    scan(17, 27.6, 45, 35, (lx, ly, x, y) => {
      const nx = (lx - 30) / 16.2, ny = (ly - 35) / 6.9;
      const edge = 33.4 - 2.6 * Math.sin((lx - 16) / 30 * Math.PI) + 2.2 + Math.sin(lx * 2.2) * 0.4;
      if (nx * nx + ny * ny > 0.93 || ly > edge || lx < 23) return 0;
      return pick(BLUE, 0.3 + (ly - 28) * 0.03 + (h2(x, y) - 0.5) * 0.14, x, y);
    });
    for (const x of [28, 33, 38]) {
      curve([[x + 2, 31], [x + 0.6, 34.4], [x - 1, 38]], WOOD[4], 3);
      curve([[x + 2.9, 32], [x + 1.6, 35], [x + 0.6, 36.6]], ORG[9], 1);
    }
    curve([[22.4, 30.6], [23.8, 34], [23.4, 39], [21.6, 40.6]], STEEL[4], 2);
    poly([[25, 37], [30, 39], [26.6, 40]], STEEL, null, 0.4, 0);
    disc(18.6, 33.8, 2.1, 2.1, W);
    disc(18.3, 33.9, 1.1, 1.2, K);
    dot(17.9, 33.3, W, 2);
    line(14, 36.6, 16.6, 37.4, DARK[2], 2);
  });
  const front = bake(() => {
    line(52, 22, 56, 27, WHITE[9], 3);
    line(49, 22, 56, 31, STEEL[9], 1);
    part(() => box(21, 47, 26, 4, 1.6, STEEL, brushed(0.16), 0.7, 1));
    line(23, 48.2, 45, 48.2, W, 1);
  });
  function scene(f) {
    const glow = (sn(4) + 1) / 2;
    stamp(shell);
    dot(37, 15, glow > 0.5 ? RED[11] : RED[4], 4); dot(41, 15, GRN[10], 4);
    scan(12, 22, 56, 44, (lx, ly, x, y) => {
      let v = 0.06 + Math.max(0, 1 - Math.abs(ly - 25) / 7) * (0.22 + glow * 0.26) + Math.max(0, 1 - (44 - ly) / 6) * glow * 0.18;
      if (lx < 13 || ly < 23) v -= 0.1;
      return pick(RED, v, x, y);
    });
    for (let x = 13; x <= 55; x += 0.42) {
      const y = 24.6 + Math.sin(x * 1.5) * 0.8;
      dot(x, y, glow > 0.55 ? ORG[11] : ORG[8], 2);
      dot(x, y + 0.9, glow > 0.3 ? RED[10] : RED[8], 2);
      if (glow > 0.7 && Math.floor(x) % 5 === 0) dot(x, y, GOLD[13], 2);
    }
    for (let x = 14; x <= 55; x += 5) line(x, 38, x - 2, 43.4, STEEL[7], 2);
    line(12, 39.4, 56, 39.4, STEEL[11], 2);
    line(12, 43.4, 56, 43.4, STEEL[5], 2);
    stamp(fish);
    stamp(front);
    fx(() => {
      for (let k = 0; k < 9; k++) {
        const u = ((f + k * 5) % 12) / 12;
        const x = 18 + k * 4 + (k % 3), y = 40.6 - u * 5 - (k % 2);
        if (u < 0.7) {
          dot(x, y, u < 0.3 ? W : GOLD[13], u < 0.45 ? 3 : 2);
          if (u < 0.3) { line(x - 1, y + 1.2, x - 0.5, y + 0.6, ORG[10], 1); line(x + 1, y + 1.2, x + 0.5, y + 0.6, ORG[10], 1); }
        }
      }
    });
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return fish_roaster_hi;
},
function(){
const garden_swing_bench_hi = (() => {
  // 屋根付きブランコベンチ　12fps・48コマ
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let F = 0;

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function hex(h) { const n = parseInt(h, 16); return pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
  function ramp(s) {
    const c = s.split(" ").map(v => parseInt(v, 16)), r = new Uint32Array(16);
    for (let i = 0; i < 16; i++) {
      const f = i / 15 * (c.length - 1), k = Math.min(c.length - 2, f | 0), t = f - k;
      const m = sh => Math.round((c[k] >> sh & 255) * (1 - t) + (c[k + 1] >> sh & 255) * t);
      r[i] = pack(m(16), m(8), m(0));
    }
    return r;
  }
  const RED = ramp("3c0818 6e0f1e a3162a d02432 ec3d3c ff7a62 ffc4ae");
  const ORG = ramp("4a1a10 9a3a16 d45a1c f58426 ffab3e ffd27a fff0c0");
  const GOLD = ramp("4a2c0c 8a5412 cf8d1e ffcb3d fff09a fffbe0");
  const WOOD = ramp("2a1410 3f2118 673522 925030 bd7444 e2a265 f4c890");
  const GRN = ramp("0a2420 123f32 1d6b3a 34994a 66c64c b0ea72 e4ffb0");
  const BLUE = ramp("121a44 1b2a63 27489c 3472d0 52a8ee a9e2fa e8fbff");
  const PUR = ramp("180c28 2c1646 4d2672 7a3fa6 b06cd0 e6c0f4");
  const PINK = ramp("5a1840 b03a6a e4648c ff9ab0 ffcbd4 fff0f0");
  const STEEL = ramp("1e1c30 3a3f58 5d6580 8a93ad bcc5d8 e6ecf5 ffffff");
  const SKIN = ramp("6a3430 b56a4a e39a6c ffc595 ffe0bc fff4e4");
  const LINEN = ramp("6e5048 a8876e c9a98f ecd6b4 fff2dc fffdf8");
  const WHITE = ramp("6c7496 8a93ad bcc5d8 e6ecf5 fffdf8 ffffff");
  const DARK = ramp("0c0610 1a101e 251728 3c2a44 5a4466 857096");
  const K = hex("251728"), W = hex("fffdf8");

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 0.065);
  function pick(R, v, x, y) {
    const k = ((v + B4[(y & 3) * 4 + (x & 3)]) * 15 + 0.5) | 0;
    return R[k < 0 ? 0 : k > 15 ? 15 : k];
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
  // 質感（明るさの増減を返す）
  const grain = a => (lx, ly, x, y) => (h2(x, y) - 0.5) * a;
  const weave = a => (lx, ly, x, y) => (((x >> 1) + (y >> 1)) & 1 ? a : -a) + (h2(x, y) - 0.5) * a;
  const wood = (a, vert) => (lx, ly) => {
    const p = vert ? lx : ly, q = vert ? ly : lx;
    return Math.sin(p * 4.2 + vn(q * 0.22, p * 0.7) * 7) * a + (vn(q * 0.6, p * 3) - 0.5) * a * 1.6;
  };
  const stone = a => (lx, ly, x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * a + (vn(x * 0.45, y * 0.45) - 0.5) * a * 0.7 + (h2(x, y) > 0.94 ? -a * 0.6 : 0);
  const brushed = a => (lx, ly, x, y) => (vn(x * 0.09, y * 0.9) - 0.5) * a;

  const layerNew = () => ({ p: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const base = layerNew(), scratch = layerNew(), top = layerNew();
  let T = base;
  function plot(x, y, c) {
    if (!c || x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    T.p[y * S + x] = c;
    if (x < T.x0) T.x0 = x;
    if (x > T.x1) T.x1 = x;
    if (y < T.y0) T.y0 = y;
    if (y > T.y1) T.y1 = y;
  }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.p.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
  }
  const ink = c => pack(18 + (c & 255) * 0.22, 8 + (c >>> 8 & 255) * 0.18, 28 + (c >>> 16 & 255) * 0.22);
  // 部品を濃い輪郭つきで重ねる。dx,dy は画素単位（dx は行ごとの関数でもよい）
  function merge(L, dx, dy) {
    const s = L.p, fn = typeof dx === "function";
    for (let y = Math.max(0, L.y0 - 1); y <= Math.min(S - 1, L.y1 + 1); y++) {
      const ox = fn ? dx(y) : dx, ty = y + dy;
      for (let x = L.x0 - 1; x <= L.x1 + 1; x++) {
        const i = y * S + x, tx = x + ox;
        if (tx < 1 || ty < 1 || tx > S - 2 || ty > S - 2) continue;
        if (s[i]) plot(tx, ty, s[i]);
        else {
          const n = s[i - 1] || s[i + 1] || s[i - S] || s[i + S];
          if (n && T.p[ty * S + tx]) T.p[ty * S + tx] = ink(n);
        }
      }
    }
  }
  function part(fn) {
    const prev = T;
    wipe(scratch); T = scratch; fn(); T = prev;
    if (scratch.x1 >= 0) merge(scratch, 0, 0);
  }
  function bake(fn) {
    const L = layerNew(), prev = T;
    T = L; fn(); T = prev;
    return L;
  }
  const stamp = (L, dx = 0, dy = 0) => merge(L, typeof dx === "function" ? dx : Math.round(dx * Z), Math.round(dy * Z));
  // 輪郭をつけない光・粒
  function fx(fn) { const prev = T; T = top; fn(); T = prev; }

  // ここから下の座標は 68×68 の設計座標
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn((x + 0.5) / Z, (y + 0.5) / Z, x, y);
      if (c) plot(x, y, c);
    }
  }
  const lit = (nx, ny, nz) => (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.2 + (nx * 0.7 + ny * 0.7 > 0.72 ? 0.09 : 0);
  function ell(cx, cy, rx, ry, R, tex, k = 0) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, R, tex, k = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / len;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = r0 + (r1 - r0) * t, nx = (lx - x0 - t * dx) / r, ny = (ly - y0 - t * dy) / r, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(R, lit(nx, ny, Math.sqrt(1 - d)) + k + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 角丸の箱。v=面の明るさ, b=面取り幅
  function box(bx, by, w, h, r, R, tex, v = 0.6, b = 1.1) {
    const cx = bx + w / 2, cy = by + h / 2;
    scan(bx, by, bx + w, by + h, (lx, ly, x, y) => {
      const px = lx - cx, py = ly - cy, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0;
      const d = Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
      if (d > 0) return 0;
      let val = v - (py / h) * 0.2 - (px / w) * 0.08;
      if (d > -b) {
        let gx = 0, gy = 0;
        if (ax && ay) { const l = Math.sqrt(ax * ax + ay * ay); gx = ax / l; gy = ay / l; }
        else if (qx > qy) gx = 1; else gy = 1;
        val += (-(px < 0 ? -gx : gx) * 0.24 - (py < 0 ? -gy : gy) * 0.34) * (1 + d / b * 0.5);
      }
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function poly(pts, R, tex, v = 0.62, b = 0.9) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99, area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      area += p[0] * q[1] - q[0] * p[1];
    }
    const sg = area > 0 ? 1 : -1;
    const E = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      return [p[0], p[1], dx, dy, l * l, (-(sg * dy / l) * 0.24 - (-sg * dx / l) * 0.32), q[1]];
    });
    scan(x0, y0, x1, y1, (lx, ly, x, y) => {
      let inside = false, best = 1e9, edge = 0;
      for (const e of E) {
        if ((e[1] > ly) !== (e[6] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) inside = !inside;
      }
      if (!inside) return 0;
      if (b) for (const e of E) {
        let t = ((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / (e[4] || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = lx - e[0] - e[2] * t, ey = ly - e[1] - e[3] * t, d = ex * ex + ey * ey;
        if (d < best) { best = d; edge = e[5]; }
      }
      let val = v - ((lx - x0) / (x1 - x0 || 1) - 0.5) * 0.16 - ((ly - y0) / (y1 - y0 || 1) - 0.5) * 0.3;
      if (b && best < b * b) val += edge;
      return pick(R, val + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = x0 * Z, ay = y0 * Z, bx = x1 * Z, by = y1 * Z;
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))) || 1, o = (w - 1) / 2;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n - o), y = Math.round(ay + (by - ay) * k / n - o);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) plot(x + i, y + j, c);
    }
  }
  const curve = (pts, c, w) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); };
  // 単色の楕円
  const disc = (cx, cy, rx, ry, c) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly) => ((lx - cx) / rx) ** 2 + ((ly - cy) / ry) ** 2 <= 1 ? c : 0);
  function dot(x, y, c, s = 2) {
    const px = Math.round(x * Z - s / 2), py = Math.round(y * Z - s / 2);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(px + i, py + j, c);
  }
  // きらめき。r は腕の長さ（画素）
  function spark(x, y, r, c, c2 = W) {
    const px = Math.round(x * Z), py = Math.round(y * Z);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r / 2 ? c : c2;
      plot(px + k, py, col); plot(px, py + k, col);
      if (Math.abs(k) <= r / 4) { plot(px + k, py + 1, col); plot(px + 1, py + k, col); plot(px + k, py + k, c); plot(px + k, py - k, c); }
    }
  }
  const sn = (k, o = 0) => Math.sin(F * k * TAU / N + o);

  function finish() {
    const p = base.p;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      let c = p[i];
      if (!c) { const n = p[i - S] || p[i + S] || p[i - 1] || p[i + 1]; c = n ? ink(n) : 0; }
      out[i] = top.p[i] || c;
    }
    ctx.putImageData(img, 0, 0);
  }

  const frame = bake(() => {
    for (const [a, b, c] of [[13, 8, 17], [55, 60, 51]]) {
      part(() => {
        cap(a, 16, c, 58, 1.5, 1.5, WOOD, wood(0.09, true), -0.16);
        cap(a, 16, b, 61, 1.8, 1.8, WOOD, wood(0.11, true), 0.02);
      });
    }
    part(() => cap(11, 17, 57, 17, 1.6, 1.6, WOOD, wood(0.1), -0.08));
  });
  const seat = bake(() => {
    part(() => {
      box(17, 31, 34, 4, 1.4, WHITE, wood(0.035), 0.7);
      for (let k = 0; k < 8; k++) box(18 + k * 4, 34.6, 3, 9.6, 1, WHITE, wood(0.035, true), 0.62, 0.8);
    });
    part(() => {
      box(19, 39.4, 14, 5.8, 2.4, BLUE, weave(0.05), 0.66, 1.6);
      box(35, 39.4, 14, 5.8, 2.4, PINK, weave(0.05), 0.6, 1.6);
      dot(26, 42.3, BLUE[3], 3); dot(42, 42.3, PINK[3], 3);
    });
    part(() => box(15, 45, 38, 6, 2, WHITE, weave(0.04), 0.6, 1.4));
    for (const x of [14, 51]) {
      part(() => { box(x + 1, 41, 2.4, 4.6, 0.6, WHITE, null, 0.5, 0.5); box(x, 39, 4.4, 3, 1.4, WHITE, wood(0.04), 0.74, 0.8); });
    }
    part(() => box(16, 50.6, 36, 3, 1, WHITE, wood(0.04), 0.52, 0.8));
  });
  const roof = bake(() => {
    part(() => {
      scan(5, 4.6, 63, 16.6, (lx, ly, x, y) => {
        const half = 20 + (ly - 5) * 9 / 11, u = (lx - 34) / half;
        if (ly < 4.8 || Math.abs(u) > 1) return 0;
        const s = Math.floor((u + 1) * 3.5), q = (u + 1) * 3.5 - s;
        let v = 0.66 - (ly - 5) * 0.014 + Math.sin(q * Math.PI) * 0.13 - u * 0.07 + (((x + y) & 1) ? 0.025 : -0.025);
        if (ly < 6) v += 0.14;
        return pick(s % 2 === 1 ? LINEN : RED, v, x, y);
      });
      for (let k = 0; k < 8; k++) {
        const x0 = 5 + k * 7.25, R = k % 2 ? LINEN : RED;
        scan(x0, 16.4, x0 + 7.25, 21, (lx, ly, x, y) => {
          const nx = (lx - x0 - 3.62) / 3.62;
          if (lx < x0 || lx >= x0 + 7.25 || ly < 16.4 || ly > 17 + 3.8 * Math.sqrt(Math.max(0, 1 - nx * nx))) return 0;
          return pick(R, 0.58 - nx * 0.12 + (ly < 17.4 ? -0.2 : 0), x, y);
        });
      }
      line(7, 16.4, 61, 16.4, GOLD[10], 1);
    });
  });
  function scene(f) {
    const a = sn(2), dx = a * 3.5, dy = -Math.abs(a);
    stamp(frame);
    for (const x of [20, 48]) {
      for (let k = 0; k <= 16; k++) {
        const u = k / 16, px = x + 0.5 + dx * u, py = 18 + k * 1.62 + dy * u;
        part(() => {
          if (k % 2) cap(px, py - 0.9, px, py + 0.9, 0.5, 0.5, STEEL, null, -0.05);
          else { ell(px, py, 0.95, 1.2, STEEL, null, 0.1); dot(px, py, STEEL[3], 1); }
        });
      }
    }
    stamp(seat, dx, dy);
    stamp(roof);
    for (let k = 0; k < 8; k++) {
      const x = 8.6 + k * 7.25, s = sn(2, k * 0.5 - 1) * 1.4;
      part(() => {
        ell(x, 21.2, 0.8, 0.8, GOLD, null, 0.2);
        for (const o of [-0.6, 0, 0.6]) line(x + o * 0.4, 21.6, x + s + o, 24.2 - Math.abs(o) * 0.4, GOLD[o < 0 ? 11 : o ? 7 : 9], 1);
      });
    }
    for (let x = 7; x <= 62; x += 7.6) for (const [o, c] of [[-1, 10], [0, 7], [1, 5]]) line(x, 62.6, x + o * 1.1, 60.6 + Math.abs(o) * 0.5, GRN[c], 1);
    if (f % 24 < 8) fx(() => spark(60, 27, 6, GOLD[11]));
  }

  return function(frame = 0) {
    F = ((frame % N) + N) % N;
    wipe(base);
    wipe(top);
    scene(F);
    finish();
    return canvas;
  };
})();
return garden_swing_bench_hi;
}
]);
