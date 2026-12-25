window.pixelBatch("4911-hi",[
function(){
const ginger_honey_yu_hi = (() => {
  // しょうが湯　12fps・48コマ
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

  const cup = bake(() => {
    part(() => box(22, 57.6, 18, 4.6, 1.4, WOOD, wood(0.1), 0.48));
    part(() => scan(12, 29, 50, 59, (lx, ly, x, y) => {
      if (ly < 29) return 0;
      const half = ly < 50 ? 18.2 - (ly - 29) * 0.08 : 16.5 - (ly - 50) * (ly - 50) * 0.075, u = (lx - 31) / half;
      if (Math.abs(u) > 1 || ly > 58.6) return 0;
      const nz = Math.sqrt(1 - u * u), l = -0.5 * u + 0.62 * nz;
      if (ly > 46 && ly < 48.2) return pick(LINEN, 0.3 + l * 0.6, x, y);
      if (ly >= 48.2) return pick(WOOD, 0.16 + l * 0.56 + (h2(x, y) > 0.86 ? -0.18 : 0) + (vn(x * 0.3, y * 0.3) - 0.5) * 0.14, x, y);
      return pick(BLUE, 0.1 + l * 0.54 + (vn(x * 0.12, y * 0.4) - 0.5) * 0.09 + (h2(x, y) > 0.96 ? 0.14 : 0), x, y);
    }));
    line(19, 34, 19.4, 43.6, BLUE[11], 3);
    line(19.2, 35, 19.4, 40, BLUE[14], 1);
    for (const x of [27, 36, 43]) {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2;
        ell(x + Math.cos(a) * 1.3, 40 + Math.sin(a) * 1.3, 0.85, 0.85, LINEN, null, 0.14);
      }
      dot(x, 40, GOLD[10], 2);
    }
    part(() => ell(31, 29, 18.6, 6.6, BLUE, null, 0.12));
    scan(15, 24, 47, 35, (lx, ly, x, y) => {
      const nx = (lx - 31) / 15.6, ny = (ly - 29.5) / 4.9, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return pick(GOLD, 0.44 + ny * 0.1 + Math.sin(d * 9 + lx * 0.3) * 0.05 - (ny < -0.55 ? 0.14 : 0), x, y);
    });
    curve([[20, 31.6], [26, 33], [33, 33.2], [40, 32]], GOLD[11], 1);
  });
  function slice(cx0, cy0, rx, ry) {
    part(() => ell(cx0, cy0, rx, ry, GOLD, null, 0.04));
    ell(cx0, cy0 - 0.3, rx - 0.9, ry - 0.7, LINEN, (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.1, 0.02);
    for (const [a, b] of [[-0.5, -0.2], [0.1, 0.3], [0.4, -0.3]]) line(cx0 + a * rx, cy0 + b * ry, cx0 + a * rx + 1.4, cy0 + b * ry + 0.3, GOLD[8], 1);
  }
  const spoon = bake(() => {
    part(() => {
      cap(45, 17, 60, 6.4, 1.8, 1.8, WOOD, wood(0.1), 0.05);
      ell(60, 6.4, 2, 2, WOOD, null, 0.1);
    });
    part(() => {
      ell(42, 19, 6.6, 6.1, GOLD, null, -0.08);
      for (const o of [-3.4, 0, 3.4]) {
        line(38.4 + o * 0.7, 17 - o * 0.7, 45.4 + o * 0.7, 23.4 - o * 0.7, GOLD[2], 2);
        line(39 + o * 0.7, 16.4 - o * 0.7, 46 + o * 0.7, 22.8 - o * 0.7, GOLD[11], 1);
      }
      dot(39.4, 16.6, W, 3);
    });
  });
  function scene(f) {
    stamp(cup);
    const bob = sn(2) > 0 ? 0.6 : 0;
    slice(23, 29 + bob, 5.6, 2.9);
    slice(34.4, 31 - bob, 5.6, 2.7);
    stamp(spoon);
    const u = (f % 24) / 24, len = 2 + u * 4.2;
    part(() => {
      cap(41, 24.2, 41, 24 + len * 0.7, 1.3, 0.7, GOLD, null, 0.08);
      ell(41, 24 + len, 1.7, 2.2, GOLD, null, 0.08);
      dot(40.4, 23.4 + len, GOLD[15], 2);
    });
    if (u > 0.6) fx(() => { dot(37.4, 28, GOLD[13], 2); dot(45, 28.2, GOLD[13], 2); });
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % N) / N;
      const x = 13 + k * 9, y = 21 - t * 9, ln = 3 + Math.sin(t * Math.PI) * 7;
      if (t < 0.92) part(() => {
        for (let j = 0; j < ln; j += 0.6) {
          const w = Math.sin(j / ln * Math.PI) * 0.8 + 0.45;
          ell(x + Math.sin((j + t * 12) * 0.8 + k) * 1.8, y - j, w, w, WHITE, null, 0.1);
        }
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
return ginger_honey_yu_hi;
},
function(){
const whirling_pole_hi = (() => {
  // 回旋塔の遊具　12fps・48コマ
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

  const HUE = [RED, GOLD, BLUE, GRN, PUR, ORG];
  const ground = bake(() => part(() => {
    ell(34, 59, 22.4, 4.8, WOOD, stone(0.24), 0.18);
    for (const [x, y] of [[18, 59], [24, 61.4], [45, 61], [51, 59.4], [39, 57]]) dot(x, y, WOOD[13], 2);
  }));
  function scene(f) {
    const th = f * TAU / N / 2, spread = 18 + sn(1) * 3.5, items = [];
    for (let k = 0; k < 6; k++) {
      const a = th * 2 + k * Math.PI / 3;
      items.push({ x: 34 + Math.cos(a) * spread, y: 39 - (spread - 15) * 0.5 + Math.sin(a) * 8, s: Math.sin(a), R: HUE[k] });
    }
    const draw = it => {
      const tx = it.x, ty = it.y - 4;
      for (let k = 0; k <= 14; k++) {
        const u = k / 14;
        dot(34 + (tx - 34) * u, 11 + (ty - 11) * u, STEEL[it.s < 0 ? (k % 2 ? 5 : 8) : (k % 2 ? 7 : 12)], 2);
      }
      part(() => scan(it.x - 8, it.y - 6, it.x + 8, it.y + 6, (lx, ly, x, y) => {
        const dx = lx - it.x, dy = ly - it.y, e = Math.sqrt((dx * dx) / 46 + (dy * dy) / 23);
        if (e > 1.03 || e < 0.54) return 0;
        const q = (e - 0.785) / 0.25, ux = e ? dx / 6.8 / e : 0, uy = e ? dy / 4.8 / e : 0;
        return pick(it.R, lit(ux * q * 0.9, uy * q * 0.9, Math.sqrt(Math.max(0, 1 - q * q * 0.8))) + (it.s < 0 ? -0.1 : 0.02), x, y);
      }));
      dot(it.x - 3.6, it.y - 2.8, W, 3);
      part(() => ell(it.x, ty, 1.2, 1.4, STEEL, null, 0.05));
    };
    stamp(ground);
    items.filter(i => i.s < 0).forEach(draw);
    part(() => {
      cap(34, 12, 34, 58, 2.7, 2.7, STEEL, brushed(0.08), 0.05);
      for (let y = 16; y < 55; y += 8) {
        const yy = y + ((f >> 1) % 8);
        scan(31.3, yy, 36.8, yy + 2.6, (lx, ly, x, y2) => Math.abs(lx - 34) <= 2.7 && ly >= yy + (lx - 34) * 0.3 && ly < yy + 2 + (lx - 34) * 0.3 ? pick(RED, 0.64 - (lx - 34) * 0.12, x, y2) : 0);
      }
    });
    part(() => {
      box(28, 53, 13, 6.4, 1.4, STEEL, brushed(0.14), 0.45);
      for (const x of [30, 34, 39]) dot(x, 57.4, STEEL[13], 2);
    });
    items.filter(i => i.s >= 0).forEach(draw);
    part(() => {
      ell(34, 11, 8.2, 4.6, RED, null, 0.04);
      for (const x of [28, 31.4, 34.4, 37.4, 40]) dot(x, 12.6 - Math.abs(x - 34) * 0.06, GOLD[11], 2);
    });
    part(() => ell(34, 7, 3, 3, GOLD, null, 0.08));
    fx(() => {
      const swish = (x, y, c) => { line(x, y, x + 1.8, y - 0.4, c, 2); line(x + 0.6, y + 2, x + 2, y + 1.7, c, 1); };
      if (f % 16 < 8) { swish(9, 22, GOLD[10]); swish(56.6, 24, GOLD[10]); }
      else { swish(7.6, 30, BLUE[11]); swish(58.6, 16, BLUE[11]); }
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
return whirling_pole_hi;
},
function(){
const macrame_hanger_hi = (() => {
  // マクラメの鉢吊り　12fps・48コマ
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

  function scene(f) {
    const sw = sn(1) * 3;
    const X = (x, y) => x + sw * (y - 4) / 58;
    const cord = (x0, y0, x1, y1) => part(() => {
      const ax = X(x0, y0), bx = X(x1, y1), len = Math.hypot(bx - ax, y1 - y0);
      cap(ax, y0, bx, y1, 1.15, 1.15, LINEN, (lx, ly) => {
        const d = ((lx - ax) * (bx - ax) + (ly - y0) * (y1 - y0)) / len;
        return Math.sin(d * 4.4 + (lx - ax - (ly - y0) * (bx - ax) / (y1 - y0 || 1)) * 2.6) * 0.12;
      });
    });
    const knot = (x, y) => part(() => {
      ell(X(x, y), y, 2.3, 2.1, LINEN, (lx, ly) => Math.sin((lx + ly) * 4.6) * 0.12, 0.02);
      line(X(x, y) - 1.6, y - 1, X(x, y) + 1.6, y + 1, LINEN[4], 1);
    });
    part(() => scan(29, 3, 39, 13, (lx, ly, x, y) => {
      const dx = lx - 34, dy = ly - 8, d = Math.hypot(dx, dy);
      if (d > 4.6 || d < 2.5) return 0;
      const q = (d - 3.55) / 1.05, nx = dx / d * q, ny = dy / d * q;
      return pick(WOOD, lit(nx, ny, Math.sqrt(Math.max(0, 1 - q * q))) + 0.08, x, y);
    }));
    cord(34, 11, 34, 17);
    part(() => {
      const x = 30.6 + sw * 0.2;
      box(x, 13, 7, 5, 1.6, LINEN, null, 0.66);
      for (let k = 0; k < 4; k++) line(x + 0.4, 13.8 + k * 1.1, x + 6.6, 14.3 + k * 1.1, LINEN[5], 1);
    });
    cord(32, 18, 17, 36); cord(36, 18, 51, 36); cord(34, 18, 34, 30);
    const leaf = (x, y, rx, ry, ang, ph) => {
      const cx = X(x, y) + sn(2, ph) * 1.2, c = Math.cos(ang), s = Math.sin(ang);
      part(() => scan(cx - rx - 1, y - rx - 1, cx + rx + 1, y + rx + 1, (lx, ly, px, py) => {
        const u = ((lx - cx) * c + (ly - y) * s) / rx, v = (-(lx - cx) * s + (ly - y) * c) / ry;
        const tip = 1 - Math.max(0, u) * 0.35;
        if (u * u + (v / tip) ** 2 > 1) return 0;
        let val = 0.6 - v * 0.16 - (ly - y) * 0.03;
        if (Math.abs(v) < 0.12) val += 0.22;
        else if (Math.abs(((u - Math.abs(v) * 0.8) * 3.4) % 1) < 0.14) val += 0.09;
        return pick(GRN, val + (h2(px, py) - 0.5) * 0.05, px, py);
      }));
    };
    leaf(26, 31, 5, 3.4, 3.7, 0); leaf(42, 30, 5, 3.4, -0.6, 1); leaf(34, 28, 5.4, 3.6, -1.6, 2);
    leaf(20, 35, 4.4, 3, 3.3, 3); leaf(48, 35, 4.4, 3, -0.1, 4); leaf(30, 33, 4, 2.8, 4.3, 5); leaf(39, 33.6, 4, 2.8, -1.1, 0.6);
    part(() => scan(18, 36, 52, 51, (lx, ly, x, y) => {
      if (ly < 36 || ly > 50.6) return 0;
      const half = 14.2 - (ly - 36) * 0.4, u = (lx - X(34, ly)) / half;
      if (Math.abs(u) > 1) return 0;
      let v = 0.14 + (-0.5 * u + 0.62 * Math.sqrt(1 - u * u)) * 0.6 + (h2(x, y) - 0.5) * 0.08 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.1;
      if (Math.abs(ly - 47 - u * u * -1.4) < 0.45) v -= 0.18;
      return pick(WOOD, v, x, y);
    }));
    part(() => box(19 + sw * 0.55, 34, 31, 4, 1.4, WOOD, grain(0.1), 0.68));
    cord(17, 37, 26, 45); cord(26, 45, 34, 52); cord(51, 37, 42, 45); cord(42, 45, 34, 52); cord(26, 45, 34, 38); cord(42, 45, 34, 38);
    knot(17, 37); knot(51, 37); knot(26, 45); knot(42, 45); knot(34, 38); knot(34, 52);
    part(() => {
      const t = sn(1, -0.8) * 2.5;
      for (let k = -7; k <= 7; k++) {
        const u = k / 2.3;
        curve([[X(34 + u * 0.6, 53), 54], [X(34, 57) + u * 1.6 + t * 0.4, 57], [X(34, 61) + u * 2.2 + t, 60.6 - Math.abs(u) * 0.4]], LINEN[k & 1 ? 9 : 13], 2);
      }
    });
    part(() => {
      const x = 30.6 + sw * 0.86;
      box(x, 52.6, 7, 3.4, 1.2, LINEN, null, 0.64);
      line(x + 0.4, 53.8, x + 6.6, 53.8, LINEN[4], 1);
      line(x + 0.4, 54.8, x + 6.6, 54.8, LINEN[13], 1);
    });
    for (const [bx, by, len, ph] of [[20, 37, 21, 0], [48, 37, 18, 2], [40, 38, 8, 4]]) {
      part(() => {
        let px = X(bx, by), py = by;
        for (let k = 1; k <= len; k++) {
          const u = k / len;
          const x = X(bx, by + k) + (bx < 34 ? -1 : 1) * Math.sin(u * 2) * 5 + sn(2, ph + u * 3) * 2 * u;
          line(px, py, x, by + k, GRN[4], 2);
          px = x; py = by + k;
          if (k % 4 === 2) {
            const s = (k >> 2) % 2 ? 1 : -1;
            ell(x + s * 2.4, by + k, 2.4, 1.8, GRN, null, 0.04);
            line(x + s * 0.8, by + k, x + s * 3.8, by + k - 0.3, GRN[12], 1);
          }
        }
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
return macrame_hanger_hi;
},
function(){
const finger_sack_hi = (() => {
  // 事務用指サック　12fps・48コマ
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

  const sheet = [[6, 37], [32, 31], [53, 43], [27, 51]];
  const stack = bake(() => {
    part(() => {
      for (let k = 4; k >= 0; k--) {
        poly([[6, 38 + k * 2], [32, 32 + k * 2], [53, 44 + k * 2], [27, 52 + k * 2]], k % 2 ? WHITE : STEEL, null, k % 2 ? 0.52 : 0.6, 0.4);
      }
    });
    part(() => poly(sheet, WHITE, grain(0.045), 0.76, 0.5));
    for (let k = 0; k < 6; k++) line(13 + k * 3.4, 37.6 + k * 1.9, 29 + k * 3.2, 33.8 + k * 2, STEEL[10], 1);
  });
  function cot(x, y, R) {
    part(() => {
      cap(x, y, x, y + 9, 5, 5.4, R, grain(0.05));
      for (let j = 1; j <= 7; j += 2.4) for (let i = -3.4; i <= 3.6; i += 2.4) {
        const ix = x + i + (Math.round(j / 2.4) % 2 ? 1.2 : 0);
        if (Math.abs(ix - x) > 4) continue;
        ell(ix, y + j, 0.8, 0.8, R, null, ix < x ? 0.2 : 0);
      }
    });
    part(() => {
      ell(x, y + 11, 6.1, 2.7, R, null, 0.04);
      ell(x, y + 11.4, 3.8, 1.4, R, (lx) => (lx - x) * 0.04, -0.34);
    });
  }
  const cots = bake(() => { cot(13, 13, GRN); cot(27, 9, ORG); cot(56, 46.6, GRN); });
  function scene(f) {
    const u = (f % 24) / 24, push = u < 0.25 ? u * 4 : u < 0.75 ? 1 : (1 - u) * 4;
    stamp(stack);
    const lift = u < 0.2 ? 0 : u < 0.75 ? (u - 0.2) / 0.55 : 0;
    if (lift > 0) {
      const ex = 53 - lift * 30, ey = 43 - Math.sin(lift * Math.PI) * 14 - lift * 4;
      part(() => {
        poly([[32, 31], [ex - lift * 6, ey - 8], [ex, ey], [27 + (1 - lift) * 2, 51]], WHITE, grain(0.04), 0.8, 0.7);
        for (let k = 1; k <= 4; k++) {
          const t = k / 5;
          line(32 + (27 - 32) * t + 2, 31 + 20 * t, ex - lift * 6 * (1 - t) - 2, ey - 8 * (1 - t), STEEL[11], 1);
        }
      });
    }
    const ox = -push * 5, oy = push * 3;
    part(() => {
      cap(57, 13, 51 + ox, 25 + oy, 5.5, 5, SKIN, grain(0.04), 0.03);
      curve([[50.6 + ox, 20 + oy], [53 + ox, 21.6 + oy], [56 + ox, 21.4 + oy]], SKIN[5], 1);
    });
    part(() => {
      cap(52 + ox, 25 + oy, 43 + ox, 36 + oy, 5.8, 4.8, ORG, grain(0.05), 0.02);
      cap(53 + ox, 24 + oy, 52 + ox, 25 + oy, 6.4, 6.4, ORG, null, -0.06);
      for (const [x, y] of [[47, 28], [50.6, 29.4], [44.4, 31.6], [48, 33], [51, 34], [42, 35.6], [45.4, 36.4], [43, 39]]) {
        ell(x + ox, y + oy, 1, 1, ORG, null, 0.18);
        dot(x + ox + 0.8, y + oy + 0.8, ORG[3], 1);
      }
    });
    stamp(cots);
    if (u > 0.2 && u < 0.6) fx(() => {
      line(24.6, 24, 23, 22, BLUE[9], 2); line(27, 23, 27, 20.6, BLUE[9], 2); line(29.4, 24, 31, 22, BLUE[9], 2);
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
return finger_sack_hi;
},
function(){
const sky_temple_clouds_hi = (() => {
  // 雲上の神殿　12fps・48コマ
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

  const inside = (x, y) => {
    const ax = Math.max(0, Math.abs(x - 34) - 21), ay = Math.max(0, Math.abs(y - 34) - 21);
    return ax * ax + ay * ay <= 64;
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const sky = bake(() => scan(5, 5, 63, 63, (lx, ly, x, y) => {
    if (!inside(lx, ly)) return 0;
    const v = 0.42 + (ly - 5) / 58 * 0.58 + (vn(x * 0.03, y * 0.14) - 0.5) * 0.06;
    return pick(BLUE, v, x, y);
  }));
  const temple = bake(() => {
    part(() => { box(18, 40, 33, 4.2, 1, WHITE, stone(0.12), 0.46, 1); box(21, 36.8, 27, 3.4, 0.8, WHITE, stone(0.1), 0.62, 0.8); });
    part(() => {
      scan(22, 24, 47, 37, (lx, ly, x, y) => ly >= 24 && ly < 37 ? pick(STEEL, 0.16 + (ly - 24) * 0.012, x, y) : 0);
      for (let k = 0; k < 5; k++) {
        const x0 = 22 + k * 6;
        scan(x0, 24, x0 + 3, 37, (lx, ly, x, y) => {
          const u = (lx - x0 - 1.5) / 1.5;
          if (Math.abs(u) > 1 || ly < 24 || ly > 37) return 0;
          return pick(LINEN, 0.3 + (-0.5 * u + 0.62 * Math.sqrt(1 - u * u)) * 0.66 + (Math.sin(u * 7) > 0.6 ? -0.1 : 0), x, y);
        });
        box(x0 - 0.8, 23.8, 4.6, 1.6, 0.3, WHITE, null, 0.68, 0.4);
        box(x0 - 0.8, 35.4, 4.6, 1.6, 0.3, WHITE, null, 0.5, 0.4);
      }
    });
    scan(32.2, 28, 36.8, 37, (lx, ly, x, y) => {
      if (lx < 32.2 || lx > 36.8 || ly > 37 || (ly < 30.3 && Math.hypot(lx - 34.5, ly - 30.3) > 2.3)) return 0;
      return pick(GOLD, 0.88 - Math.abs(lx - 34.5) * 0.14 - (ly - 28) * 0.012, x, y);
    });
    part(() => {
      box(19, 20.6, 31, 3.4, 0.6, WHITE, null, 0.64, 0.7);
      for (let x = 21; x < 49; x += 2.6) line(x, 21.6, x, 23, STEEL[9], 1);
    });
    part(() => {
      poly([[34, 9], [52, 21], [16, 21]], GOLD, (lx, ly) => (Math.floor(lx * 1.1 + (ly * 1.4 | 0) * 0.5) % 2 ? 0.04 : -0.05) + (Math.floor(ly * 1.4) % 2 ? -0.04 : 0.03), 0.66, 0.8);
      poly([[34, 13.4], [43.6, 19.4], [24.4, 19.4]], GOLD, null, 0.34, 0.5);
      line(34, 9.6, 17.4, 20.6, GOLD[14], 2);
      disc(34, 17, 1.8, 1.8, GOLD[12]);
    });
    part(() => ell(34, 8.6, 2.6, 2.6, GOLD, null, 0.08));
    line(34, 5.4, 34, 6.4, GOLD[11], 2);
    part(() => {
      for (let k = 0; k < 8; k++) {
        const w = 7 + k, x = 34 - w / 2 - Math.sin(k / 7 * 3.1) * 2;
        box(x, 44 + k * 2, w, 2.1, 0.2, WHITE, stone(0.1), 0.64 - k * 0.012, 0.6);
      }
    });
  });
  function cloud(cy, r, speed, v0, ph, f) {
    for (let k = -1; k < 6; k++) {
      const x = ((k * 16 + ph + f * speed / N * 16) % 96 + 96) % 96 - 14, rr = r + (((k % 3) + 3) % 3);
      if (x + rr + 4 < 5 || x - rr - 4 > 63) continue;
      for (const [ox, oy, s] of [[-rr * 0.75, rr * 0.22, 0.68], [rr * 0.78, rr * 0.18, 0.72], [0, -rr * 0.12, 1]]) {
        const cx = x + ox, y0 = cy + oy, a = rr * s + 1.6 * s, b = rr * s;
        scan(cx - a, y0 - b, cx + a, y0 + b, (lx, ly, px, py) => {
          const nx = (lx - cx) / a, ny = (ly - y0) / b;
          if (nx * nx + ny * ny > 1 || !inside(lx, ly)) return 0;
          return pick(WHITE, v0 - ny * 0.26 - nx * 0.08, px, py);
        });
      }
    }
  }
  function scene(f) {
    stamp(sky);
    for (let k = 0; k < 3; k++) {
      const on = sn(1, k * 2.1);
      if (on < -0.4) continue;
      const x0 = 10 + k * 10, dens = on > 0.5 ? 9 : on > 0 ? 6 : 3;
      scan(x0, 6, x0 + 30, 46, (lx, ly, x, y) => {
        const d = lx - x0 - ly * 0.55;
        if (d < 0 || d > 3.4 || !inside(lx, ly)) return 0;
        return BAYER[(y & 3) * 4 + (x & 3)] < dens * (1 - Math.abs(d - 1.7) / 2.4) ? GOLD[13] : 0;
      });
    }
    cloud(19, 2, 1, 0.68, 4, f);
    cloud(46, 5, 1, 0.56, 9, f);
    stamp(temple);
    cloud(57, 6, 1, 0.76, 0, f);
    cloud(63, 6, 2, 0.6, 8, f);
    for (const [bx, sp] of [[10, 1], [58, -1]]) {
      const x = bx + sn(1) * 4 * sp;
      for (const [ox, oy, rx, ry] of [[0, 0, 7, 2.8], [-3, 0.6, 4.4, 2.4], [2.6, -1, 4, 2.6]]) {
        scan(x + ox - rx, 42 + oy - ry, x + ox + rx, 42 + oy + ry, (lx, ly, px, py) => {
          const nx = (lx - x - ox) / rx, ny = (ly - 42 - oy) / ry;
          if (nx * nx + ny * ny > 1 || !inside(lx, ly)) return 0;
          return pick(WHITE, 0.76 - ny * 0.22, px, py);
        });
      }
    }
    fx(() => spark(34, 8.6, f % 16 < 8 ? 8 : 5, GOLD[12]));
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
return sky_temple_clouds_hi;
},
function(){
const handball_throw_hi = (() => {
  // ハンドボールのシュート　12fps・48コマ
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

  const goalPost = (x0, y0, x1, y1) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4.4);
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n;
      cap(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b, 1.7, 1.7, i % 2 ? WHITE : RED, null, i % 2 ? 0.06 : 0);
    }
  };
  const goal = bake(() => {
    part(() => goalPost(58.2, 28, 58.2, 58));
    part(() => goalPost(41.4, 23.4, 58.4, 27.4));
    part(() => goalPost(39.4, 23, 39.4, 60));
  });
  const torso = bake(() => {
    part(() => {
      poly([[5, 61], [7, 51], [14, 46], [24, 49], [30, 55], [31, 61]], BLUE, weave(0.04), 0.48, 1.4);
      line(8, 56.2, 29.6, 57.2, GOLD[11], 3);
      line(8, 57.6, 29.6, 58.6, GOLD[7], 2);
    });
    part(() => cap(15, 50, 19, 52, 5.2, 4.8, BLUE, weave(0.035), 0.06));
    line(13, 47, 17, 45, W, 2);
  });
  function ball(x, y, spin, turn) {
    part(() => {
      ell(x, y, 6.4, 6.4, BLUE, grain(0.07), 0.02);
      scan(x - 6.4, y - 6.4, x + 6.4, y + 6.4, (lx, ly, px, py) => {
        const dx = (lx - x) / 6.4, dy = (ly - y) / 6.4, d = dx * dx + dy * dy;
        if (d > 0.93) return 0;
        const c = Math.cos(spin), s = Math.sin(spin), u = turn ? dx * c + dy * s : dx, v = turn ? -dx * s + dy * c : dy;
        const e = Math.abs(Math.hypot(u + 0.78, v) - 1.02);
        return e < 0.17 ? pick(GOLD, lit(dx, dy, Math.sqrt(1 - d)) + 0.02, px, py) : 0;
      });
      dot(x - 2.6, y - 3, W, 4);
    });
  }
  function finger(x0, y0, x1, y1) { part(() => cap(x0, y0, x1, y1, 1.8, 1.3, SKIN, null, 0.02)); }
  function scene(f) {
    const shake = f >= 22 && f < 38 ? Math.sin((f - 22) * 1.3) * (1 - (f - 22) / 16) : 0;
    const bulge = f >= 22 && f < 38 ? (1 - (f - 22) / 16) * 4 + shake * 2 : 0;
    for (let k = 0; k <= 10; k++) {
      const y = 24 + k * 3, mid = Math.sin(k / 10 * Math.PI) * bulge;
      curve([[41, y], [49 + mid, y + 1 + shake], [57, y + 3]], STEEL[k % 2 ? 8 : 9], 1);
    }
    for (let k = 0; k <= 8; k++) {
      const x = 41 + k * 2, b = Math.sin((k + 0.5) / 9 * Math.PI) * bulge;
      curve([[x, 23 + k * 0.3], [x + b * 0.75, 31], [x + b, 39], [x + b * 0.75, 48], [x, 57]], STEEL[k % 2 ? 11 : 10], 1);
    }
    stamp(goal);
    let hx, hy, held = true;
    if (f < 12) { hx = 15 - f * 0.25; hy = 19 + sn(4); }
    else if (f < 17) { const u = (f - 12) / 5; hx = 12 + u * 15; hy = 19 - Math.sin(u * Math.PI) * 6 + u * 6; }
    else if (f < 40) { hx = 27; hy = 31; held = false; }
    else { const u = (f - 40) / 8; hx = 27 - u * 12; hy = 31 - u * 12; held = f >= 44; }
    const ex = 7 + (hx - 8) * 0.3, ey = 40 + (hy - 19) * 0.3;
    part(() => cap(17, 52, ex, ey, 4.8, 4.2, SKIN, grain(0.035), 0.02));
    part(() => cap(ex, ey, hx - 2, hy + 7, 4.4, 3.4, SKIN, grain(0.035), 0.04));
    stamp(torso);
    part(() => ell(hx - 1, hy + 4, 5.1, 5.1, SKIN, grain(0.035), 0.04));
    if (held) {
      ball(hx + 2, hy - 3, 0, false);
      finger(hx - 3.2, hy + 3, hx - 3.4, hy - 4);
      finger(hx + 2, hy + 5, hx + 8, hy + 1);
    } else {
      for (let k = 0; k < 3; k++) finger(hx + 1, hy + 2 + k * 3, hx + 7.4, hy + 1 + k * 4);
      let bx, by;
      if (f < 22) { const u = (f - 16) / 6; bx = 30 + u * 22; by = 28 + u * 11; }
      else if (f < 34) { bx = 52 + bulge * 0.5; by = 39 + (f > 26 ? (f - 26) * 1.6 : 0); }
      else { bx = 52; by = 52 - (f < 38 ? (38 - f) * 0.5 : 0); }
      ball(bx, by, f * 0.5, true);
      if (f < 24) fx(() => {
        for (let k = 0; k < 3; k++) { const y = by - 4 + k * 4; line(bx - 16, y - 4.6, bx - 9, y - 1.2, GOLD[k === 1 ? 13 : 10], 2); }
      });
      if (f >= 22 && f < 27) fx(() => spark(56, 36, (27 - f) * 3, GOLD[11], GOLD[14]));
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
return handball_throw_hi;
},
function(){
const wall_arrow_trap_hi = (() => {
  // 矢が飛び出す罠の壁　12fps・48コマ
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

  const moss = (lx, ly, x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.14;
  const mouths = [18, 31, 44];
  const wall = bake(() => {
    part(() => {
      box(6, 8, 23, 45.4, 0.6, STEEL, stone(0.14), 0.24, 0.5);
      const rows = [[8, [6, 16, 29]], [15, [6, 11, 22, 29]], [22, [6, 17, 29]], [29, [6, 10, 23, 29]], [36, [6, 18, 29]], [43, [6, 12, 24, 29]]];
      for (const [y, xs] of rows) for (let i = 0; i + 1 < xs.length; i++) box(xs[i], y, xs[i + 1] - xs[i] - 0.6, 6.5, 1.2, STEEL, stone(0.24), 0.54 + (h2(xs[i], y) - 0.5) * 0.14, 1);
      curve([[8, 46], [9.6, 47.6], [9, 49.4]], STEEL[3], 1);
      curve([[25, 24], [26.4, 25.4], [26, 27]], STEEL[3], 1);
    });
    part(() => scan(5, 5.4, 31, 15, (lx, ly, x, y) => {
      if (lx < 5 || lx > 30.6) return 0;
      const h = 8.6 + vn(lx * 0.55, 1) * 3.4 + (vn(lx * 1.6, 7) - 0.5) * 1.6;
      if (ly < 6 - vn(lx * 1.3, 4) * 0.8 || ly > h) return 0;
      return pick(GRN, 0.62 - (ly - 6) * 0.075 + moss(lx, ly, x, y), x, y);
    }));
    for (const [x, y, r] of [[8.6, 30.6, 2], [25.6, 45.6, 2.2], [7.8, 47, 1.4], [13.4, 22, 1.5], [23, 8.6, 1.6]]) ell(x, y, r, r * 0.7, GRN, moss, -0.02);
  });
  const heads = [0, 1].map(down => bake(() => {
    for (const y of mouths) {
      part(() => ell(22, y, 6.9, 5.7, STEEL, stone(0.2), 0.1));
      disc(22.5, y + 0.5, 4.7, 3.7, K);
      disc(22.8, y + 1.4, 3.4, 2, RED[1]);
      for (const x of [19.2, 22.2, 25.2]) {
        poly([[x - 0.9, y - 3], [x + 0.9, y - 3], [x, y - 0.8]], WHITE, null, 0.76, 0.3);
        poly([[x - 0.1, y + 4.2], [x + 1.9, y + 4.2], [x + 0.9, y + 2.4]], LINEN, null, 0.72, 0.3);
      }
      for (const x of [19.2, 25.2]) {
        ell(x, y - 4.6, 1.4, 1.1, DARK, null, -0.1);
        dot(x, y - 4.6, down ? RED[11] : GOLD[11], 2);
      }
      curve([[16.6, y - 4], [19, y - 6], [21.4, y - 4.6]], STEEL[12], 1);
      curve([[23, y - 4.6], [25.4, y - 6], [27.6, y - 4]], STEEL[10], 1);
    }
  }));
  const floor = bake(() => part(() => {
    box(5, 55, 58, 7, 1, STEEL, stone(0.24), 0.46, 1.1);
    for (const x of [18, 34, 51]) { line(x, 56, x, 61.4, STEEL[3], 2); line(x + 0.9, 56, x + 0.9, 61.4, STEEL[11], 1); }
  }));
  function scene(f) {
    const t = (f + 5) % 24, down = t < 12;
    stamp(wall);
    stamp(heads[down ? 1 : 0]);
    stamp(floor);
    const py = down ? 54 : 51;
    part(() => {
      box(37, py, 17, 56 - py + (down ? 1 : 0), 0.8, WOOD, wood(0.12), 0.56, 0.9);
      dot(39.6, py + 1.3, GOLD[12], 3); dot(51.4, py + 1.3, GOLD[12], 3);
    });
    for (let k = 0; k < 3; k++) {
      const u = (t - k * 3 + 24) % 24;
      if (u > 11) continue;
      const y = mouths[k], head = Math.min(61, 30 + u * 4.5), tail = Math.max(24, head - 17);
      part(() => {
        box(tail, y - 0.1, head - tail - 3, 2.1, 0.3, WOOD, wood(0.08), 0.68, 0.5);
        poly([[head - 5.2, y - 3], [head + 1.2, y + 1], [head - 5.2, y + 5], [head - 3.8, y + 1]], STEEL, brushed(0.12), 0.72, 0.8);
        line(head - 4, y + 0.7, head, y + 0.9, STEEL[15], 1);
        if (head - 17 >= 24) {
          for (const s of [-1, 1]) {
            const by = y + 1 + s;
            poly([[tail, by], [tail + 4.4, by], [tail + 1.2, by + s * 4], [tail - 2.2, by + s * 4]], RED, null, s < 0 ? 0.64 : 0.46, 0.4);
            for (let i = 0; i < 3; i++) line(tail + i * 1.4, by, tail - 2 + i * 1.4, by + s * 3.6, RED[s < 0 ? 11 : 9], 1);
          }
        }
      });
      fx(() => { for (let i = 2; i < 8; i += 2) line(tail - i - 1.6, y + (i % 4 ? -1 : 2.4), tail - i, y + (i % 4 ? -1 : 2.4), STEEL[8], 1); });
    }
    if (t < 4) for (const x of [35, 56]) part(() => ell(x + (x < 45 ? -t : t), 53 - t, 2.6 - t * 0.3, 2.3 - t * 0.3, WHITE, grain(0.1), 0.02));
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
return wall_arrow_trap_hi;
},
function(){
const glass_harp_hi = (() => {
  // グラスハープ　12fps・48コマ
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

  const glasses = [
    { x: 13, level: 40, R: BLUE }, { x: 27, level: 34, R: PINK },
    { x: 41, level: 37, R: GRN }, { x: 55, level: 31, R: GOLD }
  ];
  const stand = bake(() => {
    part(() => box(8, 59, 5, 4, 0.8, WOOD, wood(0.08, true), 0.34));
    part(() => box(55, 59, 5, 4, 0.8, WOOD, wood(0.08, true), 0.34));
    part(() => box(5, 54, 58, 6, 1.6, WOOD, wood(0.12), 0.58, 1.2));
    for (const g of glasses) {
      const x = g.x;
      part(() => scan(x - 6.6, 24, x + 6.6, 46, (lx, ly, px, py) => {
        if (ly < 24 || ly > 45.6) return 0;
        const v = (ly - 24) / 21, half = v < 0.55 ? 6.3 : 6.3 * Math.sqrt(Math.max(0.05, 1 - ((v - 0.55) / 0.48) ** 2));
        const u = (lx - x) / half;
        if (Math.abs(u) > 1) return 0;
        if (ly >= g.level) {
          let val = 0.62 - u * 0.2 - (ly - g.level) * 0.012 + (Math.abs(u) > 0.82 ? -0.12 : 0);
          if (ly < g.level + 0.9) val = 0.88;
          return pick(g.R, val, px, py);
        }
        let val = 0.76 - u * 0.1 + (Math.abs(u) > 0.84 ? -0.24 : 0);
        return pick(BLUE, val + 0.08, px, py);
      }));
      line(x - 6, 24.2, x + 6, 24.2, W, 2);
      line(x - 4.2, 27, x - 4.2, 40, W, 2);
      line(x - 2.6, 27, x - 2.6, 29.4, W, 1);
      line(x + 4.6, 28, x + 4.6, 34, BLUE[15], 1);
      part(() => {
        cap(x, 46.4, x, 52.4, 1.3, 1.3, BLUE, null, 0.2);
        ell(x, 46.6, 2, 1.2, BLUE, null, 0.2);
        ell(x, 53.2, 6.2, 1.9, WHITE, null, 0.04);
        line(x - 0.7, 47, x - 0.7, 52, W, 1);
      });
    }
  });
  function scene(f) {
    const a = f * Math.PI * 2 / 12;
    stamp(stand);
    glasses.forEach((g, k) => {
      for (let y = g.level + 3; y < 44; y += 3.4) {
        const bx = g.x + 2 + ((Math.floor(y) + f + k) % 3) - 1, by = y - ((f >> 2) % 3);
        dot(bx, by, W, ((y * 3) | 0) % 2 ? 2 : 1);
      }
    });
    const gx = 27, u = (f % 12) / 12;
    for (let i = -(1 + u * 4.4); i <= 1 + u * 4.4; i += 0.4) {
      if (Math.abs(i) >= u * 3) dot(gx + i, 34.3 + Math.sin(Math.abs(i) * 2.4 - f * 1.4) * 0.45, W, 2);
    }
    const fxp = gx + Math.cos(a) * 4.5, fyp = 23 + Math.sin(a) * 1.3;
    part(() => cap(fxp + 16, fyp - 13, fxp + 9, fyp - 8, 4.8, 4.4, PUR, weave(0.045), 0.04));
    part(() => {
      ell(fxp + 9, fyp - 7, 2.8, 2.8, SKIN, null, 0.02);
      cap(fxp + 10, fyp - 10, fxp + 1, fyp - 2, 3.8, 2.3, SKIN, grain(0.03), 0.04);
      curve([[fxp + 3.6, fyp - 5.6], [fxp + 5.4, fyp - 4]], SKIN[6], 1);
      ell(fxp + 1.2, fyp - 2.6, 1.1, 1, PINK, null, 0.12);
    });
    dot(fxp, fyp - 0.6, W, 3); dot(fxp - 1.6, fyp, BLUE[14], 2);
    fx(() => {
      for (let k = 0; k < 2; k++) {
        const v = ((f + k * 12) % 24) / 24, r = 6 + v * 9;
        for (let an = -2.9; an <= -1.8; an += 0.015) dot(gx + Math.cos(an) * r, 23 + Math.sin(an) * r, BLUE[v < 0.5 ? 8 : 11], v < 0.5 ? 2 : 1);
      }
      spark(10, 14 + sn(2) * 2, f % 16 < 8 ? 8 : 5, BLUE[10]);
      spark(56, 17 + sn(2, 2), f % 12 < 6 ? 5 : 3, GOLD[10], GOLD[13]);
      spark(gx - 6, 24, f % 12 < 6 ? 5 : 3, BLUE[12]);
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
return glass_harp_hi;
},
function(){
const whoopee_cushion_hi = (() => {
  // ブーブークッション　12fps・48コマ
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

  const rubber = (lx, ly, x, y) => (vn(x * 0.3, y * 0.3) - 0.5) * 0.06 + (h2(x, y) - 0.5) * 0.035;
  function scene(f) {
    const t = (f + 30) % N;
    let k;
    if (t < 24) k = 0.35 + 0.65 * Math.sin(t / 24 * Math.PI / 2);
    else if (t < 29) k = 1 + (t % 2) * 0.03;
    else if (t < 34) k = 1 - (t - 29) / 5;
    else k = Math.max(0, (t - 44) / 4) * 0.35;
    const ry = 8 + k * 12, rx = 19 - k * 2, cy = 54 - ry, air = t >= 29 && t < 42, wob = air ? (t % 2) * 2 - 1 : 0;
    part(() => {
      ell(25, cy + 1, rx + 2, ry * 0.45 + 1, RED, rubber, -0.14);
      for (let a = 0; a < TAU; a += 0.2) dot(25 + Math.cos(a) * (rx + 0.8), cy + 1 + Math.sin(a) * (ry * 0.45 + 0.2), RED[Math.sin(a) < 0 ? 8 : 3], 2);
    });
    part(() => ell(25, cy, rx, ry, RED, rubber, -0.01));
    ell(24 - rx * 0.4, cy - ry * 0.45, rx * 0.22, ry * 0.17, RED, rubber, 0.2);
    curve([[24 - rx * 0.6, cy - ry * 0.28], [24 - rx * 0.46, cy - ry * 0.52], [24 - rx * 0.22, cy - ry * 0.62]], PINK[11], 2);
    dot(24 - rx * 0.63, cy - ry * 0.14, W, 2);
    for (let a = 0.35; a < 2.8; a += 0.03) dot(24 + Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.66, RED[4], 2);
    for (let a = 0.6; a < 2.5; a += 0.03) dot(24 + Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.66 + 0.9, RED[11], 1);
    if (k < 0.45) {
      curve([[14, cy - 1], [19, cy + 1.4], [23, cy + 2]], RED[2], 2);
      curve([[30, cy - 3], [34, cy - 1], [37, cy]], RED[2], 2);
      curve([[22, cy + 4], [28, cy + 3], [34, cy + 3]], RED[2], 2);
    }
    part(() => {
      const ny = cy + 3;
      poly([[23 + rx, ny - 3], [46, ny - 3 + wob], [46, ny + 4 + wob], [23 + rx, ny + 4]], RED, rubber, 0.54, 1.2);
      line(24.6 + rx, ny - 1.4, 45, ny - 1.4 + wob, RED[11], 2);
      cap(46, ny - 3 + wob, 46, ny + 4 + wob, 1.7, 1.7, RED, null, 0.08);
      cap(46.6, ny - 1.6 + wob, 46.6, ny + 2.6 + wob, 0.6, 0.6, RED, null, -0.4);
    });
    if (air) {
      const u = (t - 29) / 13;
      for (let j = 0; j < 3; j++) {
        const x = 52 + u * 3 + (j === 1 ? 3 : 0), y = cy + 3 + (j - 1) * (6 + u * 7), r = 5 - u * 2.2 - (j !== 1 ? 1 : 0);
        part(() => {
          for (let a = 0; a < 5.4; a += 0.08) {
            const rr = r * (1 - a / 8), w = 0.95 - a * 0.11;
            const px = Math.min(60.4, x + Math.cos(a + u * 9 + j) * rr) + 0.4, py = y + Math.sin(a + u * 9 + j) * rr + 0.4;
            disc(px, py, w, w, a < 1.6 ? W : a < 3.4 ? BLUE[14] : BLUE[11]);
          }
        });
      }
      fx(() => { for (let j = 0; j < 5; j++) line(48.4 + u * 6, cy + 3 + (j - 2) * 3, 51 + u * 8, cy + 3 + (j - 2) * (4 + u * 2), BLUE[j % 2 ? 11 : 9], 2); });
    } else if (t < 24) {
      fx(() => {
        for (let j = 0; j < 3; j++) { const x = 60 - ((t + j * 4) % 12); line(x, cy - 2 + j * 5, x + 3, cy - 2 + j * 5, STEEL[9], 2); }
      });
    }
    if (t >= 24 && t < 29) fx(() => { spark(12, cy - ry - 3, 6, GOLD[10]); spark(42, cy - ry - 2, 9, GOLD[10], GOLD[14]); });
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
return whoopee_cushion_hi;
},
function(){
const portable_power_station_hi = (() => {
  // ポータブル電源　12fps・48コマ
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

  const unit = bake(() => {
    const grip = (lx, ly, x, y) => ((x + y) % 4 === 0 ? 0.1 : 0) + (h2(x, y) - 0.5) * 0.06;
    part(() => {
      cap(18, 17, 20, 8, 2.9, 2.9, STEEL, grip, -0.2);
      cap(48, 17, 46, 8, 2.9, 2.9, STEEL, grip, -0.24);
      cap(20, 8, 46, 8, 2.9, 2.9, STEEL, grip, -0.12);
    });
    part(() => box(7, 16, 54, 42.4, 3.4, ORG, grain(0.05), 0.6, 2));
    for (const x of [6, 55]) part(() => {
      box(x, 18, 7, 38, 2.6, STEEL, grain(0.07), 0.22, 1.4);
      for (let y = 28; y <= 46; y += 3) line(x + 1.4, y, x + 5.4, y, STEEL[1], 2);
    });
    part(() => box(11, 57.6, 9, 4.4, 1.4, DARK, null, 0.5));
    part(() => box(48, 57.6, 9, 4.4, 1.4, DARK, null, 0.5));
    part(() => box(15, 20, 38, 35, 2.4, STEEL, grain(0.045), 0.18, 1.2));
    part(() => box(17, 22, 34, 16, 1.4, BLUE, (lx, ly) => (lx + ly > 47 && lx + ly < 52 ? 0.07 : 0), 0.12, 0.6));
    for (const x of [18, 29]) {
      part(() => box(x, 41, 9, 11.2, 2, WHITE, null, 0.56, 1.1));
      disc(x + 4.5, 46.6, 3.4, 4, STEEL[11]);
      line(x + 2.6, 44.4, x + 2.6, 47.4, DARK[1], 2);
      line(x + 6.4, 44.4, x + 6.4, 47.4, DARK[1], 2);
      disc(x + 4.5, 49.8, 0.8, 0.9, DARK[1]);
    }
    for (let k = 0; k < 2; k++) {
      part(() => box(41, 41 + k * 6, 10, 4.4, 1.2, STEEL, null, 0.34, 0.6));
      box(43, 42.4 + k * 6, 6, 1.6, 0.3, k ? BLUE : GOLD, null, 0.62, 0.3);
    }
    for (const [x, y] of [[10, 22], [57.6, 22], [10, 52], [57.6, 52]]) { ell(x, y, 1.1, 1.1, STEEL, null, 0.1); line(x - 0.6, y, x + 0.6, y, STEEL[3], 1); }
  });
  function scene(f) {
    const level = Math.min(5, Math.floor(((f + 24) % N) / 8) + 1);
    stamp(unit);
    for (let k = 0; k < 5; k++) {
      const x = 19 + k * 4.2, on = k < level, R = on ? (level === 1 ? RED : GRN) : BLUE;
      box(x, 26, 3.4, 9, 0.6, R, null, on ? 0.66 : 0.24, 0.7);
      if (on) line(x + 0.8, 27.4, x + 0.8, 31, R[14], 1);
    }
    const bright = f % 8 < 4;
    part(() => poly([[47.4, 23], [41, 31.4], [44.2, 31.4], [41.4, 37.2], [49.6, 28], [45.6, 28], [49.8, 23]], GOLD, null, bright ? 0.84 : 0.62, 0.7));
    const led = level === 5 || f % 12 < 6 ? GRN[12] : GRN[7];
    dot(14, 21.4, led, 3);
    fx(() => {
      if (level >= 4) {
        spark(56, 9, f % 8 < 4 ? 9 : 6, GOLD[11], GOLD[14]);
        spark(9, 10, f % 8 < 4 ? 4 : 6, GOLD[11], GOLD[14]);
      } else {
        curve([[58.4, 8], [56.4, 10], [57.6, 10.4], [55.8, 12.4]], GOLD[10], 2);
        curve([[8.6, 9.4], [10.4, 11], [9.4, 11.6], [10.8, 13]], GOLD[10], 2);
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
return portable_power_station_hi;
}
]);
