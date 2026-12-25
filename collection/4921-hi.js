window.pixelBatch("4921-hi",[
function(){
const rubber_latex_hi = (() => {
  // 天然ゴムの樹液　12fps・48コマ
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

  const trunk = bake(() => {
    part(() => {
      scan(6, 6, 48, 61, (lx, ly, x, y) => {
        if (ly < 6 || ly > 60.6) return 0;
        const flare = ly > 52 ? (ly - 52) * (ly - 52) * 0.11 : 0;
        const x0 = 14 - flare + (vn(ly * 0.3, 2) - 0.5) * 0.9, x1 = 40 + flare + (vn(ly * 0.3, 9) - 0.5) * 0.9;
        if (lx < x0 || lx > x1) return 0;
        const u = (lx - x0) / (x1 - x0) * 2 - 1;
        let v = 0.1 + (-0.5 * u + 0.62 * Math.sqrt(1 - u * u)) * 0.6;
        const bark = vn(lx * 1.5 + vn(ly * 0.25, lx * 0.2) * 2, ly * 0.24);
        v += (bark - 0.5) * 0.34 + (h2(x, y) - 0.5) * 0.07;
        if (bark < 0.3) v -= 0.1;
        return pick(WOOD, v, x, y);
      });
      for (const [x, y] of [[19, 47], [36, 40], [22, 55]]) { ell(x, y, 2, 1.3, WOOD, null, -0.22); ell(x, y, 0.9, 0.6, WOOD, null, -0.4); }
    });
    part(() => {
      ell(27, 6.5, 13.6, 3.1, LINEN, (lx, ly) => Math.sin(Math.hypot(lx - 27, (ly - 6.5) * 4.2) * 2.6) * 0.1, -0.06);
    });
    for (const y of [14, 23, 32]) {
      for (let x = 17; x <= 34.2; x += 0.34) {
        const yy = y + (x - 17) * 0.45;
        dot(x, yy - 1.7, WOOD[2], 2); dot(x, yy - 0.8, LINEN[10], 2); dot(x, yy + 0.2, W, 3); dot(x, yy + 1.4, WOOD[4], 2);
      }
      ell(17.4, y + 0.3, 1, 0.9, WHITE, null, 0.14);
    }
    part(() => { cap(34, 23, 34, 46, 1.3, 1.7, WHITE, null, 0.14); });
    part(() => poly([[31, 43], [43, 46], [42, 49.2], [33, 47]], STEEL, brushed(0.14), 0.7, 0.8));
  });
  const cupS = bake(() => {
    part(() => ell(33, 40, 1.6, 1.6, STEEL, null, 0.06));
    part(() => {
      poly([[35, 53], [58, 53], [54.4, 62], [38.8, 62]], WOOD, wood(0.1, true), 0.54, 1.1);
      line(36.6, 56, 56.6, 56, WOOD[12], 2);
      line(38, 59.4, 55.4, 59.4, WOOD[3], 2);
    });
    part(() => ell(46.5, 53, 11.9, 3.7, WOOD, null, 0.12));
    ell(46.5, 53.3, 9.6, 2.4, WHITE, (lx, ly) => (ly - 53.3) * -0.02, 0.1);
  });
  function scene(f) {
    stamp(trunk);
    for (let k = 0; k < 3; k++) {
      const y = 22 + ((f + k * 8) % 24);
      line(34, y, 34, y + 1.2, WHITE[5], 2);
      dot(33.4, y - 0.6, W, 2);
    }
    const u = (f % 24) / 24, dripY = 49 + Math.max(0, u - 0.3) * 8;
    line(33, 40, 36, 52, STEEL[8], 1);
    line(33, 40, 56, 52, STEEL[11], 1);
    stamp(cupS);
    part(() => {
      const y = u < 0.3 ? 49 : dripY, ry = u < 0.3 ? 1.2 + u * 5 : 2.4;
      ell(43, y, 1.8, ry, WHITE, null, 0.12);
      if (u >= 0.3) cap(43, y - ry - 0.6, 43, y - ry + 1, 0.3, 1, WHITE, null, 0.1);
    });
    if (u > 0.75 || u < 0.2) {
      const v = u > 0.75 ? u - 0.75 : u + 0.25, r = 2 + v * 15;
      for (let an = 0; an < TAU; an += 0.04) {
        const x = 45 + Math.cos(an) * r, y = 53.3 + Math.sin(an) * r * 0.25;
        if (Math.abs(x - 46.5) < 9 && Math.abs(y - 53.3) < 2.2) dot(x, y, WHITE[Math.sin(an) < 0 ? 3 : 6], 1);
      }
      if (v < 0.12) { dot(40, 49.6 - v * 12, W, 2); dot(50, 50.4 - v * 12, W, 2); }
    }
    const s = sn(1) * 1.5;
    const leaf = (pts, a, b, v) => part(() => {
      poly(pts, GRN, grain(0.05), v, 0.8);
      line(a[0], a[1], b[0], b[1], GRN[12], 1);
      for (const k of [0.25, 0.45, 0.65]) {
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
        line(x, y, x + 3, y - 2.2, GRN[10], 1); line(x, y, x + 3.2, y + 2, GRN[9], 1);
      }
    });
    leaf([[40, 14], [43.6, 9.6], [48 + s, 7], [54 + s, 7.4], [59.4 + s, 9], [56 + s, 13.4], [52 + s, 16], [45, 16.4]], [41, 14], [57 + s, 9.6], 0.66);
    leaf([[40, 18], [45, 16.6], [50 - s, 17], [54.6 - s, 20], [58 - s, 24], [52 - s, 25], [47 - s, 24]], [41, 18.4], [56 - s, 23.4], 0.46);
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
return rubber_latex_hi;
},
function(){
const hand_warmer_kairo_hi = (() => {
  // 使い捨てカイロ　12fps・48コマ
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

  const pouch = bake(() => {
    part(() => {
      box(17, 20, 35, 37, 3, WHITE, (lx, ly, x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.14 + (h2(x, y) - 0.5) * 0.06, 0.7, 2);
      for (let y = 23.4; y <= 53; y += 3) for (let x = 20; x <= 49; x += 3) dot(x + ((y / 3 | 0) % 2) * 1.4, y, WHITE[5], 1);
      for (let x = 19; x <= 50; x += 1.8) { line(x, 21.6, x, 23, WHITE[3], 1); line(x, 54, x, 55.4, WHITE[2], 1); }
    });
  });
  function scene(f) {
    const dx = Math.sin(f * Math.PI / 4) * 2, dy = Math.sin(f * Math.PI / 2);
    fx(() => {
      for (let k = 0; k < 3; k++) {
        const u = ((f + k * 8) % 24) / 24, r = 20 + u * 9, R = u < 0.35 ? RED : ORG, c = R[u < 0.35 ? 9 : u < 0.7 ? 8 : 11];
        for (let a = -2.75; a <= -0.39; a += 0.01) {
          const w = Math.sin(a * 14 + k) * 1.2, x = 34 + Math.cos(a) * (r + w), y = 34 + Math.sin(a) * (r + w) * 0.95;
          dot(x, y, c, u < 0.6 ? 3 : 2);
          if (u < 0.6) dot(x, y - 0.5, GOLD[12], 1);
        }
      }
    });
    const X = v => v + dx, Y = v => v + dy;
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      part(() => cap(X(34 + s * 21), Y(45 - k * 6), X(34 + s * 16.6), Y(39 - k * 6), 3, 2.6, SKIN, grain(0.03), -0.1));
    }
    stamp(pouch, dx, dy);
    const px = X(34), py = Y(38), rr = 6 + sn(4);
    scan(px - 11, py - 11, px + 11, py + 11, (lx, ly, x, y) => {
      const d = Math.hypot(lx - px, ly - py);
      if (d > 10.6) return 0;
      if (d < rr) return pick(ORG, 0.82 - d * 0.045, x, y);
      return (d - rr) / (10.6 - rr) < h2(x, y) * 0.9 ? pick(ORG, 0.82 - (d - rr) * 0.02, x, y) : 0;
    });
    for (let k = -1; k <= 1; k++) {
      const pts = [];
      for (let y = -5; y <= 5; y++) pts.push([X(34 + k * 5 + Math.sin((y + f * Math.PI / 4) * 0.9) * 1.3), Y(38 + y)]);
      curve(pts, RED[8], 3);
      curve(pts.map(p => [p[0] - 0.3, p[1]]), RED[11], 1);
    }
    for (const s of [-1, 1]) {
      part(() => {
        cap(34 + s * 24, 61, X(34 + s * 20), Y(50), 4.5, 5.5, SKIN, grain(0.03));
        ell(X(34 + s * 18), Y(50), 6.5, 6.5, SKIN, grain(0.03), 0.02);
      });
      part(() => {
        cap(X(34 + s * 17), Y(48), X(34 + s * 9), Y(52), 3.2, 2.7, SKIN, grain(0.03), 0.05);
        ell(X(34 + s * 9), Y(51.8), 1.3, 1, PINK, null, 0.14);
        curve([[X(34 + s * 13), Y(48.4)], [X(34 + s * 13.6), Y(51)]], SKIN[5], 1);
      });
      part(() => {
        cap(34 + s * 20.6, 60, 34 + s * 25, 60, 3.7, 3.7, BLUE, weave(0.06), -0.02);
        line(34 + s * 20, 58, 34 + s * 20, 62, BLUE[11], 2);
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
return hand_warmer_kairo_hi;
},
function(){
const ink_splash_hi = (() => {
  // インクの大飛沫　12fps・48コマ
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

  const liquid = (lx, ly, x, y) => (vn(x * 0.12, y * 0.12) - 0.5) * 0.1;
  function scene(f) {
    const t = (f + 12) % N;
    const grow = t < 16 ? Math.sin(t / 16 * Math.PI / 2) : 1;
    const fade = t < 28 ? 1 : Math.max(0, 1 - (t - 28) / 18);
    const k = (0.2 + 0.8 * grow) * (0.15 + 0.85 * fade);
    if (fade > 0.05) {
      part(() => {
        const spikes = [[-3.0, 24], [-2.55, 20], [-2.1, 29], [-1.6, 22], [-1.1, 29], [-0.6, 21], [-0.15, 24]];
        for (const [a, len] of spikes) {
          const l = len * k, x = 34 + Math.cos(a) * l, y = 44 + Math.sin(a) * l, mx = 34 + Math.cos(a) * l * 0.6, my = 45 + Math.sin(a) * l * 0.6;
          cap(34 + Math.cos(a) * 7, 46 + Math.sin(a) * 4, mx, my, 4.2 * fade + 0.5, 1.5 * fade + 0.4, PUR, liquid, -0.14);
          cap(mx, my, x, y, 1.5 * fade + 0.4, 0.9, PUR, liquid, -0.1);
          ell(x, y, 3.4 * fade + 0.3, 3.4 * fade + 0.3, PUR, liquid, -0.06);
          if (fade > 0.5) dot(x - 1.2, y - 1.2, PUR[14], 3);
        }
        ell(34, 48, 5 + 17 * k, 2 + 7 * k, PUR, liquid, -0.18);
        ell(34, 46, 3 + 9 * k, 2 + 4 * k, PUR, liquid, -0.14);
        for (const [x, r] of [[-20, 4], [-9, 5], [6, 4.5], [18, 4]]) ell(34 + x * k, 51 + 2 * k, r * k + 0.5, r * k * 0.7 + 0.5, PUR, liquid, -0.22);
      });
      ell(34 - 8 * k, 46, 5 * k, 1.8 * k, PUR, null, 0.14);
      line(34 - 11 * k, 46, 34 - 8 * k, 45, PUR[15], 2);
      dot(34 - 6.4 * k, 45.1, W, 3);
      curve([[34 + 6 * k, 51], [34 + 12 * k, 50], [34 + 16 * k, 48.6]], BLUE[7], 1);
    }
    const drops = [[-2.85, 30, 2.8], [-2.35, 31, 2.2], [-1.85, 33, 3], [-1.35, 34, 2], [-0.85, 32, 3], [-0.3, 30, 2.4], [2.75, 27, 2], [0.35, 28, 2.6]];
    drops.forEach(([a, len, r], i) => {
      const u = Math.min(1, t / 26), d = 8 + (len - 10) * 0.9 * Math.sin(u * Math.PI / 2);
      const x = 34 + Math.cos(a) * d * 0.98, y = 42 + Math.sin(a) * d * 0.78 + u * u * 8;
      const s = r * (t < 30 ? 1 : Math.max(0, 1 - (t - 30) / 14)) * (i % 2 ? 1 : 1.1);
      if (s > 0.6) {
        const yy = Math.min(y, 61 - s);
        part(() => ell(x, yy, s, s, PUR, liquid, -0.08));
        if (s > 1.8) { dot(x - s * 0.36, yy - s * 0.38, PUR[15], 3); dot(x + s * 0.4, yy + s * 0.4, BLUE[7], 2); }
      }
    });
    if (fade <= 0.05) {
      part(() => ell(34, 47, 9, 3.5, PUR, liquid, -0.14));
      line(29, 46.4, 32, 45.4, PUR[13], 2);
    }
    if (t >= 3 && t < 12) fx(() => { spark(12, 14, 6, PUR[11]); spark(56, 12, 9, PUR[11]); });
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
return ink_splash_hi;
},
function(){
const recumbent_bike_hi = (() => {
  // 寝そべり型自転車　12fps・48コマ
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

  function wheel(x, y, r, rot) {
    part(() => scan(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (lx, ly, px, py) => {
      const dx = lx - x, dy = ly - y, d = Math.hypot(dx, dy);
      if (d > r + 0.3 || d < r - 2.6) return 0;
      const l = (-dx - dy) / (d * 1.41);
      if (d > r - 1.2) return pick(DARK, 0.46 + l * 0.34 + (Math.sin((Math.atan2(dy, dx) - rot) * r * 2.4) > 0.5 ? -0.12 : 0.04), px, py);
      return pick(STEEL, 0.66 + l * 0.3, px, py);
    }));
    for (let k = 0; k < 8; k++) {
      const b = rot + k * Math.PI / 4;
      line(x, y, x + Math.cos(b) * (r - 2.6), y + Math.sin(b) * (r - 2.6), STEEL[k % 2 ? 7 : 11], 1);
    }
    part(() => { ell(x, y, 2.2, 2.2, STEEL, null, 0.06); dot(x, y, STEEL[3], 2); });
  }
  const BX = 45, BY = 43;
  function leg(a, ph, far) {
    const p = [BX + 8 + Math.cos(a + ph) * 4.5, BY - 3 + Math.sin(a + ph) * 4.5], hip = [27, 41];
    const kx = (hip[0] + p[0]) / 2 - 1 + Math.cos(a + ph) * 1.5, ky = Math.min(hip[1], p[1]) - 8 + Math.sin(a + ph) * 2.5;
    const k = far ? -0.2 : 0;
    part(() => {
      cap(hip[0], hip[1], kx, ky, 3.4, 2.8, BLUE, weave(0.035), k - 0.08);
      cap(kx, ky, p[0], p[1], 2.6, 2, SKIN, grain(0.03), k);
    });
    part(() => {
      cap(p[0], p[1] + 1, p[0] + 2.2, p[1] - 1, 2.3, 2.2, RED, null, k + 0.02);
      line(p[0] - 1.2, p[1] + 2.4, p[0] + 3.2, p[1] - 0.2, WHITE[far ? 3 : 10], 2);
    });
  }
  const frame = bake(() => {
    const gloss = (lx, ly, x, y) => (h2(x, y) - 0.5) * 0.04;
    part(() => {
      cap(16, 49, 26, 48, 1.8, 1.8, GOLD, gloss, 0.02);
      cap(26, 48, 44, 46, 2, 2, GOLD, gloss, 0.04);
      cap(44, 46, 53, 40, 2, 1.8, GOLD, gloss, 0.04);
      cap(44, 46, 52, 53, 1.6, 1.6, GOLD, gloss, -0.06);
      cap(16, 49, 16, 37, 1.5, 1.5, GOLD, gloss);
      line(27, 46.8, 43, 45, GOLD[14], 1);
    });
    part(() => {
      cap(18, 29, 23, 44, 2.9, 3, STEEL, weave(0.07), -0.26);
      cap(23, 45, 31, 45, 2.6, 2.6, STEEL, weave(0.07), -0.22);
    });
  });
  const rider = bake(() => {
    part(() => cap(22, 29, 27, 40, 4.8, 4.5, GRN, weave(0.04), 0.02));
    line(19.4, 28.6, 24, 40, GRN[11], 2);
    part(() => ell(22, 19, 6.6, 6.6, SKIN, grain(0.025), 0.06));
    part(() => {
      ell(21.5, 16, 7.6, 5.6, BLUE, null, 0.04);
      for (const o of [-4, -0.5, 3]) curve([[21.5 + o, 11.4 + Math.abs(o) * 0.3], [22.5 + o * 1.1, 13.6], [23 + o, 16.4]], BLUE[3], 2);
      line(15, 18.4, 29, 18.4, BLUE[4], 2);
      line(27, 18.6, 31.4, 18.6, BLUE[6], 3);
    });
    disc(26, 21, 0.9, 1.2, K);
    dot(25.7, 20.5, W, 1);
    curve([[25.2, 23.4], [26.4, 23.8], [27.6, 23]], RED[5], 2);
    ell(23, 23, 1.5, 0.9, PINK, null, 0.08);
    part(() => cap(36, 47, 38, 36, 1.4, 1.4, STEEL, brushed(0.1), 0.02));
    part(() => {
      cap(24, 31, 31, 37, 2.4, 2, GRN, weave(0.04), 0.08);
      cap(31, 37, 37, 36, 1.9, 1.7, SKIN, null, 0.04);
    });
    part(() => cap(37, 35, 41, 34, 1.5, 1.5, DARK, grain(0.1), 0.1));
    part(() => ell(BX + 8, BY - 3, 2.4, 2.4, STEEL, null, 0.04));
  });
  function scene(f) {
    const a = f * Math.PI * 2 / 12;
    part(() => cap(9, 46, 6, 7, 0.9, 0.9, STEEL, null, 0.06));
    ell(6, 6.6, 1.3, 1.3, GOLD, null, 0.1);
    part(() => scan(6, 4, 26, 24, (lx, ly, x, y) => {
      const i = lx - 6.8;
      if (i < 0 || i > 17.6) return 0;
      const phase = F * 4 * TAU / N - i * 0.45;
      const top = 7 + i * 0.27 + Math.sin(phase) * 1.8 * i / 17, h = 12 - i * 0.55;
      if (ly < top || ly > top + h) return 0;
      const v = (ly - top) / h;
      return pick(RED, 0.6 + Math.cos(phase) * 0.14 * (i / 17) - (v - 0.5) * 0.24 + (((x + y) & 1) ? 0.02 : -0.02), x, y);
    }));
    leg(a, Math.PI, true);
    wheel(16, 49, 12, f * Math.PI / 12);
    wheel(52, 53, 8, f * Math.PI / 8);
    stamp(frame);
    stamp(rider);
    leg(a, 0, false);
    fx(() => {
      for (let k = 0; k < 3; k++) { const x = 30 - ((f * 2 + k * 9) % 24); if (x > 5) line(x, 59 + k, x + 4.6, 59 + k, STEEL[8 + k], 2); }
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
return recumbent_bike_hi;
},
function(){
const button_mash_gauge_hi = (() => {
  // 連打ゲージ　12fps・48コマ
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

  const gx = 34, gy = 37, A0 = Math.PI * 0.75, SPAN = Math.PI * 1.5;
  const arc = [];
  const bezel = bake(() => {
    part(() => scan(gx - 27, gy - 27, gx + 27, gy + 27, (lx, ly, x, y) => {
      const dx = lx - gx, dy = ly - gy, d = Math.hypot(dx, dy);
      if (d > 26.6 || d < 17.8) return 0;
      let a = Math.atan2(dy, dx) - A0;
      while (a < 0) a += TAU;
      if (a > SPAN + 0.05) return 0;
      const u = a / SPAN, l = (-dx - dy * 1.2) / (d * 1.6);
      const seg = u > 0.05 && u < 0.95 && Math.abs((u * 8 + 0.5) % 1 - 0.5) < 0.055;
      if (d > 24.8 || d < 19.6) return pick(STEEL, 0.46 + l * 0.34 + (d > 25.8 || d < 18.6 ? -0.14 : 0.08), x, y);
      if (!seg) arc.push(x, y, u, d);
      return pick(STEEL, seg ? 0.04 : 0.2 - (d - 22.2) * 0.012, x, y);
    }));
  });
  const socket = bake(() => {
    part(() => ell(gx, gy + 3, 14.6, 13.6, STEEL, brushed(0.1), 0.02));
    ell(gx, gy + 2, 12.4, 11.4, STEEL, null, -0.3);
    for (const [x, y] of [[-11, 11], [11, 11]]) { ell(gx + x, gy + y, 1.2, 1.2, STEEL, null, 0.12); dot(gx + x, gy + y, STEEL[3], 2); }
  });
  function scene(f) {
    const hit = f % 6 < 3, t = (f + 30) % N, fill = Math.min(1, t / 36), full = fill >= 1;
    stamp(bezel);
    const sets = [[GOLD, 0.62], [ORG, 0.72], [ORG, 0.56], [RED, 0.62]];
    for (let i = 0; i < arc.length; i += 4) {
      const x = arc[i], y = arc[i + 1], u = arc[i + 2], d = arc[i + 3];
      if (u > fill) continue;
      const [R, v] = sets[Math.min(3, u * 4 | 0)];
      let val = v + (d > 23.2 ? 0.2 : d < 21 ? -0.14 : 0);
      if (full && f % 4 < 2) val = d > 23.2 ? 1 : val + 0.18;
      plot(x, y, pick(R, val, x, y));
    }
    stamp(socket);
    const push = hit ? 3 : 0;
    part(() => {
      ell(gx, gy + 2, 11.6, 10.6, RED, null, -0.28);
      box(gx - 11.6, gy - 2 + push, 23.2, 5 - push + 0.4, 0.2, RED, null, 0.24, 0.3);
    });
    part(() => {
      const ry = hit ? 9 : 10;
      ell(gx, gy - 2 + push, 11.6, ry, RED, grain(0.025), -0.02);
    });
    ell(gx, gy - 1.6 + push, 8.6, hit ? 6.4 : 7.2, RED, (lx, ly) => (ly - (gy - 1.6 + push)) * 0.012, 0.03);
    ell(gx - 4, gy - 6 + push, 3.6, 2.2, RED, null, 0.26);
    curve([[gx - 7, gy - 4.4 + push], [gx - 5.4, gy - 7.2 + push], [gx - 2.6, gy - 8.6 + push]], PINK[11], 2);
    dot(gx - 7.4, gy - 2.4 + push, W, 2);
    if (hit) fx(() => {
      for (const [x, y, dx, dy] of [[-14, -5, -2.4, -1.2], [14, -5, 2.4, -1.2], [-15, 4, -2.4, 0], [15, 4, 2.4, 0]]) line(gx + x, gy + y, gx + x + dx, gy + y + dy, W, 3);
    });
    const a = A0 + SPAN * fill, x = gx + Math.cos(a) * 22, y = gy + Math.sin(a) * 22;
    fx(() => {
      spark(x, y, hit ? 11 : 6, GOLD[11], GOLD[14]);
      for (let k = 0; k < 4; k++) {
        const u = ((f + k * 3) % 8) / 8, an = a - 1.2 + k * 0.8;
        const px = x + Math.cos(an) * (3 + u * 6), py = y + Math.sin(an) * (3 + u * 6);
        line(px, py, px - Math.cos(an) * 1.4, py - Math.sin(an) * 1.4, u < 0.5 ? GOLD[12] : ORG[8], 2);
        dot(px, py, u < 0.5 ? GOLD[14] : ORG[10], 3);
      }
      if (full) { spark(9, 11, f % 8 < 4 ? 9 : 4, GOLD[11], GOLD[14]); spark(59, 11, f % 8 < 4 ? 4 : 9, GOLD[11], GOLD[14]); }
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
return button_mash_gauge_hi;
},
function(){
const parliament_hall_hi = (() => {
  // 議事堂　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = R("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const TE = R("12424f 1a6b73 25998f 4cc7ad a4efd2");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");

  // 切石の目地と石肌
  const stone = (u, v) => {
    const row = Math.floor(v / 2.6);
    const joint = v - row * 2.6 < 0.42 || ((u + (row & 1) * 2.5) % 5) < 0.42;
    return (joint ? -0.17 : 0) + TX_.speck(u, v) * 0.6;
  };
  function column(x, y, w, h) {
    cyl(x, y, w, h, WH);
    line(x + w / 2 - 0.3, y + 1.5, x + w / 2 - 0.3, y + h - 2, WH[7], 1);
    box(x - 0.4, y - 0.4, w + 0.8, 1.6, WH);
    box(x - 0.4, y + h - 1.4, w + 0.8, 1.6, WH);
  }
  function scene(f, ph) {
    keep("base", () => {
      box(5, 61, 62, 4, WH, 0, null, stone);
      box(9, 58, 54, 4, WH, 0, null, stone);
      for (let x = 12; x < 62; x += 7) line(x, 62, x, 64, WH[3], 1);
    });
    for (const [n, x] of [[0, 7], [1, 46]]) {
      keep("wing" + n, () => {
        box(x, 39, 19, 19, WH, 0, null, stone);
        rect(x + 2, 43, 15, 13, WH[1]);
        for (let k = 0; k < 4; k++) rect(x + 2.6 + k * 4, 45, 1.6, 9, DK[4]);
        for (let k = 0; k < 4; k++) column(x + 2 + k * 4, 43, 3, 14);
        box(x - 1, 35, 21, 5, WH, 0, null, TX_.speck);
        line(x - 1, 39, x + 19, 39, WH[3], 1);
        for (let k = 0; k < 10; k++) rect(x + 0.2 + k * 1.9, 39.6, 0.8, 1.4, WH[13]);
      });
      for (let k = 0; k < 5; k++) {
        const lit = (Math.floor(f / 4) + k) % 5 === 0;
        box(x + 2 + k * 4, 36, 2.4, 2.6, lit ? GD : BL);
        dot(x + 2.2 + k * 4, 36.2, lit ? W : BL[13], 1);
      }
    }
    keep("tower", () => {
      box(27, 24, 18, 12, WH, 0, null, stone);
      box(25, 23, 22, 3, WH);
      for (let x = 26; x < 47; x += 2) rect(x, 26, 0.8, 1.2, WH[3]);
    });
    for (let k = 0; k < 3; k++) {
      const lit = (Math.floor(f / 6) + k) % 3 === 0, x = 30 + k * 5;
      part(() => {
        box(x, 29, 3, 5, lit ? GD : BL, 0);
        ell(x + 1, 29, 1.5, 1.8, lit ? GD : BL);
        line(x + 1, 28, x + 1, 33, lit ? GD[5] : BL[3], 1);
        line(x, 31, x + 2, 31, lit ? GD[5] : BL[3], 1);
      });
    }
    keep("drum", () => {
      box(30, 16, 12, 8, WH, 0, null, stone);
      box(29, 15, 14, 2, WH);
      for (const x of [31, 39]) column(x, 17, 2, 6);
    });
    part(() => {
      box(34, 18, 4, 4, f % 16 < 8 ? GD : OR, 1);
      line(36, 18, 36, 21, GD[3], 1);
    });
    keep("spire", () => {
      poly([[30.5, 15], [33, 10.5], [36, 8.5], [39, 10.5], [41.5, 15]], TE, null, (u, v) => (u > 36 ? -0.3 : 0.05) + (((u - 36) * 36 / (v - 3) + 40) % 3 < 0.7 ? -0.18 : 0));
      line(31, 14.5, 41, 14.5, GD[12], 1);
    });
    tube(36, 4, 36, 9, 0.45, 0.45, GD);
    ell(36, 3.8, 0.9, 0.9, GD);
    part(() => {
      for (let i = 0; i < 24; i++) {
        const d = i / 2, dy = Math.sin(ph * 4 - d * 0.6) * Math.min(1.2, d * 0.3);
        const l = 0.55 + Math.cos(ph * 4 - d * 0.6) * 0.25;
        shape(36.6 + d, 4.6 + dy, 37.1 + d, 10.4 + dy, (u, v, x, y) => pick(RD, l - (v - dy - 4.6) * 0.03, x, y));
        rect(36.8 + d, 7.2 + dy, 0.5, 0.8, GD[11]);
      }
    });
    keep("front", () => {
      box(22, 41, 28, 17, WH, 0, null, stone);
      rect(24, 43, 24, 15, WH[3]);
      box(33, 47, 7, 11, BR, 3, null, TX_.vwood);
      line(36, 48, 36, 57, BR[1], 1);
      dot(35, 53, GD[13]); dot(37.5, 53, GD[13]);
      for (const x of [24, 29, 41, 46]) column(x, 42, 3, 16);
      box(21, 38, 30, 4, WH);
      for (let x = 23; x < 50; x += 2.4) rect(x, 40, 0.9, 1.4, WH[2]);
      poly([[20, 38], [36, 29.5], [52, 38]], WH);
      poly([[25, 36.8], [36, 31.5], [47, 36.8]], WH, null, () => -0.4);
      ell(36, 35, 2.3, 2.3, GD);
      ell(36, 35, 1, 1, OR);
      for (const s of [-1, 1]) { line(36 + s * 3, 35.5, 36 + s * 7, 36, WH[13], 1); dot(36 + s * 5, 34.5, WH[14]); }
    });
    spark(12 + (f < 24 ? 0 : 47), 36, f % 24 < 6 ? (f % 24 < 3 ? 2 : 3) : 0, GD[14]);
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return parliament_hall_hi;
},
function(){
const frost_flower_hi = (() => {
  // フロストフラワー　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const PK = R("8e2b5c c2477a ea6e98 ff9ab8 ffd0dc");

  const frost = (u, v) => TX_.speck(u, v) * 1.2 + (sn(u * 0.9, v * 0.9) - 0.5) * 0.16;
  function scene(f, ph) {
    keep("ice", () => {
      ell(36, 59, 30, 8, BL, null, TX_.soft);
      ell(36, 57, 28, 6.4, IC, null, (u, v) => -0.3 + (sn(u * 0.35, v * 1.3) - 0.5) * 0.35);
      line(16, 57, 22, 55, IC[14], 1); line(22, 55, 27, 55, IC[14], 1); line(44, 60, 50, 59, IC[14], 1);
      line(50, 59, 56, 57, IC[13], 1); line(24, 61, 31, 62, IC[14], 1); line(46, 55, 53, 53.5, W, 1);
      line(12, 59, 18, 61, IC[10], 1); line(19, 61, 20, 63, IC[10], 1);
      for (let i = 0; i < 26; i++) dot(12 + (i * 17.3) % 48, 54 + (i * 5.7) % 9, i % 3 ? IC[12] : W, 1);
    });
    const grow = 0.92 + 0.08 * Math.sin(ph);
    const tips = [[-27, -13], [27, -13], [-21, -32], [21, -32], [0, -44], [-11, -20], [12, -22]];
    tips.forEach((t, n) => {
      const bx = 36, by = 53, ex = bx + t[0] * grow, ey = by + t[1] * grow;
      const mx = bx + t[0] * 0.45, my = by + t[1] * 0.62;
      const pt = u => [(1 - u) * (1 - u) * bx + 2 * u * (1 - u) * mx + u * u * ex, (1 - u) * (1 - u) * by + 2 * u * (1 - u) * my + u * u * ey];
      const col = n < 5 ? IC : WH;
      part(() => {
        for (let k = 2; k <= 11; k++) {
          const u = k / 12, a = pt(u), b = pt(u + 0.04);
          const dir = Math.atan2(b[1] - a[1], b[0] - a[0]), len = (1 - u) * 8.4 + 1.6;
          for (const s of [-1, 1]) {
            const q = dir + s * 0.92, cx = a[0] + Math.cos(q) * len, cy = a[1] + Math.sin(q) * len;
            tube(a[0], a[1], cx, cy, 0.6, 0.15, col, null, frost);
            if (len > 3.5) {
              for (const m of [0.4, 0.68]) {
                const px = a[0] + (cx - a[0]) * m, py = a[1] + (cy - a[1]) * m, r = q - s * 0.8;
                line(px, py, px + Math.cos(r) * len * 0.26, py + Math.sin(r) * len * 0.26, col[13], 1);
              }
            }
          }
        }
        for (let k = 0; k < 10; k++) {
          const a = pt(k / 10), b = pt((k + 1) / 10);
          tube(a[0], a[1], b[0], b[1], 1.7 - k * 0.14, 1.55 - k * 0.14, col, null, frost);
        }
        const a = pt(0.2), b = pt(0.6), c = pt(0.98);
        line(a[0], a[1], b[0], b[1], W, 1); line(b[0], b[1], c[0], c[1], W, 1);
      });
    });
    keep("heart", () => {
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        tube(36, 51.5, 36 + Math.cos(a) * 8.5, 51.5 + Math.sin(a) * 5, 2, 0.4, IC, null, frost);
      }
      ell(36, 50.5, 3.4, 3.2, PK, null, TX_.grit);
      dot(35, 49, W);
    });
    const hue = [hex("ff8fb0"), hex("ffd545"), hex("8ef0c0"), hex("7fd0ff"), hex("d3a8f5")];
    tips.slice(0, 5).forEach((t, n) => {
      const s = (f + n * 9) % 24, c = hue[(n + Math.floor(f / 12)) % 5];
      const x = 36 + t[0] * grow, y = 53 + t[1] * grow;
      if (s < 12) {
        spark(x, y, s > 3 && s < 9 ? 3 : 1.6, c);
        glint(x + 2.4, y + 2, c); glint(x - 2.6, y + 2.6, hue[(n + 2) % 5]);
      }
    });
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return frost_flower_hi;
},
function(){
const bola_weapon_hi = (() => {
  // 三つ球の投げ縄　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = R("8a5a34 b7824a dcab68 f2cd8e ffeabb");

  const leather = (u, v) => TX_.grit(u, v) * 0.7;
  const twist = (u, v) => (((u + v) * 1.1 % 2 + 2) % 2 < 0.8 ? -0.2 : 0.08);
  function scene(f, ph) {
    const spin = f * Math.PI / 8;
    const balls = [0, 1, 2].map(k => {
      const a = spin + k * Math.PI * 2 / 3;
      return { a, x: 36 + Math.cos(a) * 22, y: 36 + Math.sin(a) * 20 };
    });
    for (const b of balls) {
      for (let i = 0; i < 26; i++) {
        const a = b.a - 0.42 - i * 0.03, th = i < 8 ? 2 : 1;
        glint(36 + Math.cos(a) * 28.5, 36 + Math.sin(a) * 26.5, i < 9 ? IC[6] : IC[10], th);
        if (i < 17) glint(36 + Math.cos(a) * 25, 36 + Math.sin(a) * 23, IC[9], th);
        if (i > 3 && i < 14) glint(36 + Math.cos(a) * 31, 36 + Math.sin(a) * 29, IC[12], 1);
      }
      const p = [];
      for (let i = 0; i <= 12; i++) {
        const u = i / 12, a = b.a - Math.sin(u * Math.PI) * 0.45;
        p.push([36 + Math.cos(a) * 22 * u, 36 + Math.sin(a) * 20 * u]);
      }
      part(() => { path(p, 1.25, 1.25, TN, null, twist); });
    }
    part(() => {
      ell(36, 36, 5.2, 5.2, BR, null, leather);
      for (let k = -1; k <= 1; k++) {
        line(32.5, 36 + k * 2 - 2, 39.5, 36 + k * 2 + 2, TN[12], 1);
        line(32.5, 36 + k * 2 + 2, 39.5, 36 + k * 2 - 2, TN[7], 1);
      }
      ell(36, 36, 1.6, 1.6, TN);
    });
    for (const b of balls) {
      part(() => {
        ell(b.x, b.y, 8.2, 8.2, BR, null, leather);
        const c = Math.cos(b.a), s = Math.sin(b.a);
        for (let i = -7; i <= 7; i++) {
          const w = Math.cos(i / 8) * 3 - 3;
          const px = b.x - s * i * 0.98 + c * w, py = b.y + c * i * 0.98 + s * w;
          dot(px, py, BR[2], 2);
          if (i % 2 === 0) line(px - c * 1.1, py - s * 1.1, px + c * 1.1, py + s * 1.1, TN[13], 1);
        }
        ell(b.x - c * 7.2, b.y - s * 7.2, 2.7, 2.7, TN, null, twist);
        ell(b.x - 3, b.y - 3.6, 2, 1.4, BR[13]);
        dot(b.x - 3.6, b.y - 4, TN[15], 3); dot(b.x - 2.2, b.y - 4.4, W);
      });
    }
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bola_weapon_hi;
},
function(){
const shoe_shine_kit_hi = (() => {
  // 靴磨きセット　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const GY = R("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const DK = R("1b1424 2d2538 423a52 5d5570 8a82a0");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = R("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const BL = R("1c2a6b 2849a6 2f74d4 4aa6ee 9fdcff");
  const IC = R("5d7fb8 8cb4e0 bcdcf6 e0f3ff ffffff");
  const BR = R("3a1c18 5e2e1d 8a4a26 b56d35 dc9a55");
  const TN = R("8a5a34 b7824a dcab68 f2cd8e ffeabb");

  function scene(f, ph) {
    keep("stand", () => {
      part(() => {
        box(8, 49, 38, 17, BR, 2, null, TX_.wood);
        box(6, 47, 42, 5, TN, 1, null, TX_.wood);
        box(13, 55, 28, 7, BR, 1, null, TX_.wood);
        line(15, 58.5, 38, 58.5, BR[2], 1); line(19, 60.5, 33, 60.5, BR[2], 1);
        for (const x of [9.5, 43.5]) { ell(x, 53, 0.9, 0.9, GD); ell(x, 63, 0.9, 0.9, GD); }
        ell(27, 58.5, 2.4, 2.4, GD); ell(27, 58.5, 1, 1, OR);
      });
      part(() => {
        poly([[16, 47], [20, 40], [36, 40], [40, 47]], BR, null, TX_.wood);
        box(20, 39.6, 17, 2.4, TN, 0, null, TX_.wood);
      });
      const LE = R("24090f 48131a 701f22 a03a2c e08058");
      part(() => {
        const p = [[11, 39], [10, 28], [12, 21], [17, 19.8], [23, 21], [25, 25], [32, 29], [42, 31], [50, 32], [54, 35], [55, 39]];
        poly(p, (u, v, x, y) => {
          let l = 0.52 - (v - 30) * 0.018 + TX_.speck(u, v) * 0.6;
          const a = (u - 46) / 7, b = (v - 34) / 3.4, d = a * a + b * b;
          if (d < 1) l += 0.42 * (1 - d);
          const h = Math.hypot((u - 17) / 4.5, (v - 30) / 8);
          if (h < 1) l += 0.2 * (1 - h);
          if (v > 36.4) l -= 0.22;
          if (u < 13) l -= 0.18;
          return pick(LE, l, x, y);
        });
        ell(17.5, 22, 5.8, 2.1, DK, null, () => -0.45);
        dot(19.5, 21, LE[10], 1);
        line(25, 26, 30, 32, LE[1], 1); line(30, 32, 34, 37, LE[1], 1); line(26, 26, 31, 32, LE[11], 1);
        line(41, 32, 43, 38, LE[1], 1); line(42, 32, 44, 38, LE[12], 1);
        for (let k = 0; k < 3; k++) {
          tube(23 + k * 4, 29.4 + k, 27 + k * 4, 26.4 + k, 0.45, 0.45, TN);
          dot(23 + k * 4, 29.4 + k, K, 2); dot(27 + k * 4, 26.4 + k, K, 2);
        }
        for (let y = 24; y < 36; y += 1.8) dot(13.4, y, LE[13], 1);
        for (let x = 14; x < 52; x += 1.8) dot(x, 37.6, LE[13], 1);
        box(10, 39, 46, 3, DK, 1);
        box(10, 41, 10, 3, DK);
        line(12, 39, 53, 39, TN[11], 1);
      });
      part(() => {
        cyl(49, 55, 17, 10, RD);
        ell(57, 65, 8.4, 2, RD, null, () => -0.4);
        rect(49, 62.5, 17, 0.8, GD[11]); rect(49, 56.6, 17, 0.8, GD[11]);
        ell(57, 55, 8.8, 3.3, GY, null, TX_.brush);
        ell(57, 55, 6.8, 2.2, DK, null, (u, v) => -0.25 + TX_.speck(u, v));
        dot(61, 54.4, GY[14], 2);
        line(53, 54.4, 57, 53.8, DK[13], 1);
        ell(57, 60, 3.2, 2.4, GD); ell(57, 60, 1.6, 1.1, RD);
      });
      part(() => {
        for (let x = 49; x < 64.5; x += 0.9) {
          const i = Math.round(x / 0.9);
          line(x, 48.5, x + (i % 3 - 1) * 0.3, 52 + (i % 2) * 0.9, i % 2 ? DK[12] : DK[5], 1);
        }
        box(48, 43, 17, 6, TN, 2, null, TX_.wood);
        line(50, 47.4, 63, 47.4, TN[4], 1);
      });
    });
    const m = Math.sin(ph * 4) * 4;
    part(() => {
      const cloth = (u, v) => TX_.weave(u, v) * 0.8 + Math.sin((u - m) * 0.7 + v * 0.35) * 0.12;
      poly([[43 + m, 28], [50 + m, 29], [57 + m * 0.4, 35], [60 + m * 0.3, 43], [53 + m * 0.3, 43], [51 + m, 36], [44 + m, 33]], IC, null, cloth);
      line(46 + m, 29.6, 52 + m * 0.8, 32, BL[11], 2);
      line(52 + m * 0.8, 32, 55 + m * 0.5, 37, BL[11], 2);
      line(54 + m * 0.3, 40, 59 + m * 0.3, 40, BL[10], 2);
      line(54 + m * 0.3, 41.6, 59 + m * 0.3, 41.6, BL[13], 1);
      poly([[43 + m, 28], [37 + m, 31], [38 + m, 35], [44 + m, 33]], IC, null, () => -0.22);
      line(39 + m, 32, 44 + m, 30, IC[5], 1);
    });
    const s = f % 24;
    if (s >= 12 && s < 22) spark(52, 31, s < 15 || s > 19 ? 2 : 4.4, GD[13]);
    if (s < 8) spark(15, 27, 1.6, GD[14]);
    if (s >= 15 && s < 19) { glint(47, 33, W, 3); glint(49, 33.5, W, 2); }
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return shoe_shine_kit_hi;
},
function(){
const pomodoro_timer_ui_hi = (() => {
  // 集中タイマー　12fps・48コマ
  const S = 164, SPAN = 72, Z = S / SPAN, O = (SPAN - 71) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S), pool = [];
  let depth = 0;
  let g = base;
  const post = [];
  const rgb = (r, gg, b) => (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0;
  const hex = s => { const n = parseInt(s.slice(-6), 16); return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, gg = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const bl = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return rgb(r | 0, gg | 0, bl | 0);
  }
  function R(s) {
    const src = s.split(" ").map(hex), out = new Uint32Array(17);
    for (let i = 0; i < 17; i++) {
      const f = i / 16 * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      out[i] = mix(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const K = hex("251728"), W = hex("ffffff");
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function pick(r, v, x, y) {
    const n = r.length - 1;
    const i = Math.floor(v * n + B4[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i > n ? n : i];
  }
  // 固定ノイズ（質感用）
  const NT = new Float32Array(4096);
  for (let i = 0, s = 12345; i < 4096; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; NT[i] = (s >>> 8) / 16777216; }
  const nz = (x, y) => NT[((y & 63) << 6) | (x & 63)];
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = nz(xi, yi), b = nz(xi + 1, yi), c = nz(xi, yi + 1), d = nz(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const TX_ = {
    speck: (u, v) => (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.14,
    grit: (u, v) => (sn(u * 1.1, v * 1.1) - 0.5) * 0.2 + (nz(Math.floor(u * Z), Math.floor(v * Z)) - 0.5) * 0.16,
    wood: (u, v) => (Math.sin((v + sn(u * 0.16, v * 0.5) * 2.6) * 3.6) > 0.55 ? -0.15 : 0.02) + (sn(u * 0.5, v * 2.4) - 0.5) * 0.12,
    vwood: (u, v) => (Math.sin((u + sn(u * 0.5, v * 0.14) * 2.4) * 3.6) > 0.55 ? -0.14 : 0.02) + (sn(u * 2.4, v * 0.4) - 0.5) * 0.12,
    weave: (u, v) => (((Math.floor(u * Z) >> 1) + (Math.floor(v * Z) >> 1)) & 1 ? 0.055 : -0.055),
    twill: (u, v) => (((Math.floor(u * Z) + Math.floor(v * Z)) & 3) < 2 ? 0.045 : -0.045),
    brush: (u, v) => (sn(u * 0.25, v * 2.6) - 0.5) * 0.2,
    soft: (u, v) => (sn(u * 0.4, v * 0.4) - 0.5) * 0.12
  };

  let CA = 1, SA = 0, OX = 0, OY = 0, MX = 0, MY = 0, SX = 1;
  // 回転・平行移動・横伸縮
  function xf(a, ox, oy, tx, ty, sx) {
    CA = Math.cos(a); SA = Math.sin(a); OX = ox; OY = oy; MX = tx || 0; MY = ty || 0; SX = sx || 1;
  }
  function still() { xf(0, 0, 0); }
  function fwd(x, y) {
    const dx = (x - OX) * SX, dy = y - OY;
    return [OX + MX + dx * CA - dy * SA, OY + MY + dx * SA + dy * CA];
  }
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const toPx = u => Math.round((u + O) * Z - 0.5);
  function plot(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  // 設計座標(0〜71)の範囲を1画素ずつ塗る
  function shape(x0, y0, x1, y1, fn, over) {
    let a = 999, b = 999, e = -999, h = -999;
    for (let k = 0; k < 4; k++) {
      const q = fwd(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0]; if (q[1] < b) b = q[1]; if (q[1] > h) h = q[1];
    }
    const xa = Math.max(2, toPx(a) - 1), xb = Math.min(S - 3, toPx(e) + 1);
    const ya = Math.max(2, toPx(b) - 1), yb = Math.min(S - 3, toPx(h) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / Z - O - OX - MX, dy = (y + 0.5) / Z - O - OY - MY;
        const u = OX + (dx * CA + dy * SA) / SX, v = OY - dx * SA + dy * CA;
        if (u < x0 || u > x1 || v < y0 || v > y1) continue;
        if (over) { const o = g[y * S + x]; if (!o || over.indexOf(o) < 0) continue; }
        const c = fn(u, v, x, y);
        if (c) plot(x, y, c);
      }
    }
  }
  // 球面の陰影つき楕円
  function ell(cx, cy, rx, ry, c, over, tex) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return 0;
      if (typeof c === "number") return c;
      let l = 0.12 - 0.36 * nx - 0.46 * ny + 0.62 * Math.sqrt(1 - d);
      if (d > 0.66 && nx * 0.5 + ny * 0.8 > 0.55) l += 0.12;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 角丸の面取りボックス
  function box(px, py, w, h, c, r, over, tex) {
    r = r || 0;
    const x0 = px - 0.5, y0 = py - 0.5, x1 = px + w - 0.5, y1 = py + h - 0.5;
    const e = Math.min(1.1, Math.min(w, h) * 0.2);
    shape(x0, y0, x1, y1, (u, v, x, y) => {
      const qx = Math.max(x0 + r - u, u - (x1 - r), 0), qy = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (qx * qx + qy * qy > r * r + 0.3) return 0;
      if (typeof c === "number") return c;
      let l = 0.66 - 0.2 * ((u - x0) / w - 0.5) - 0.3 * ((v - y0) / h - 0.5);
      if (v - y0 < e || u - x0 < e * 0.8) l += 0.28;
      else if (y1 - v < e * 1.5 || x1 - u < e) l -= 0.3;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 縦向き円柱
  function cyl(px, py, w, h, c, over, tex) {
    const x0 = px - 0.5;
    shape(x0, py - 0.5, x0 + w, py + h - 0.5, (u, v, x, y) => {
      const s = (u - x0) / w * 2 - 1;
      let l = 0.22 + 0.52 * Math.sqrt(Math.max(0, 1 - s * s)) - 0.28 * s;
      if (s > -0.55 && s < -0.3) l += 0.2;
      if (s > 0.86) l += 0.1;
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 多角形。cは単色・色の段階・関数のいずれか
  function poly(p, c, over, tex) {
    let a = 999, b = 999, e = -999, h = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); h = Math.max(h, q[1]); }
    shape(a, b, e, h, (u, v, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(u, v, x, y);
      let l = 0.86 - 0.3 * (u - a) / (e - a + 1) - 0.34 * (v - b) / (h - b + 1);
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  // 太さが変わる丸端の管
  function tube(x0, y0, x1, y1, r0, r1, c, over, tex) {
    const M = Math.max(r0, r1) + 0.3, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - M, Math.min(y0, y1) - M, Math.max(x0, x1) + M, Math.max(y0, y1) + M, (u, v, x, y) => {
      let t = ((u - x0) * ax + (v - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = u - x0 - t * ax, py = v - y0 - t * ay, r = r0 + (r1 - r0) * t + 0.2, d = px * px + py * py;
      if (d > r * r) return 0;
      if (typeof c === "number") return c;
      let l = 0.2 - (px * 0.5 + py * 0.66) / r * 0.52 + 0.46 * Math.sqrt(1 - d / (r * r));
      if (tex) l += tex(u, v);
      return pick(c, l, x, y);
    }, over);
  }
  function path(p, r0, r1, c, over, tex) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) tube(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over, tex);
  }
  function blot(x, y, c, n) {
    const o = n >> 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) plot(x - o + i, y - o + j, c);
  }
  function dot(u, v, c, n) { const q = fwd(u, v); blot(toPx(q[0]), toPx(q[1]), c, n || 2); }
  function line(x0, y0, x1, y1, c, w) {
    const a = fwd(x0, y0), b = fwd(x1, y1);
    const ax = toPx(a[0]), ay = toPx(a[1]), dx = toPx(b[0]) - ax, dy = toPx(b[1]) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    for (let i = 0; i <= n; i++) blot(Math.round(ax + dx * i / n), Math.round(ay + dy * i / n), c, w || 2);
  }
  function rect(x, y, w, h, c, over) { shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, () => c, over); }

  function ink(c) {
    return rgb((c & 255) * 0.26 + 18 | 0, ((c >> 8) & 255) * 0.2 + 10 | 0, ((c >> 16) & 255) * 0.27 + 28 | 0);
  }
  const reset = () => { bx0 = S; by0 = S; bx1 = 0; by1 = 0; };
  // 別レイヤーに描き、下の絵との境目に色つきの輪郭を入れて重ねる
  function grab(draw) {
    const prev = g, saved = [bx0, by0, bx1, by1];
    const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
    depth++; g = tmp; reset(); draw(); g = prev; depth--;
    const P = [], C = [], E = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { P.push(i); C.push(tmp[i]); }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) E.push(i);
      }
    }
    for (const i of P) tmp[i] = 0;
    const b = [bx0, by0, bx1, by1];
    bx0 = saved[0]; by0 = saved[1]; bx1 = saved[2]; by1 = saved[3];
    return { P, C, E, b };
  }
  function stamp(L, o) {
    const E = L.E, P = L.P, C = L.C, n = S * S;
    for (let k = 0; k < E.length; k++) { const i = E[k] + o; if (i >= 0 && i < n && g[i]) g[i] = ink(g[i]); }
    for (let k = 0; k < P.length; k++) { const i = P[k] + o; if (i >= 0 && i < n) g[i] = C[k]; }
    if (g !== base && P.length) {
      const oy = Math.round(o / S), ox = o - oy * S;
      bx0 = Math.min(bx0, L.b[0] + ox); bx1 = Math.max(bx1, L.b[2] + ox);
      by0 = Math.min(by0, L.b[1] + oy); by1 = Math.max(by1, L.b[3] + oy);
    }
  }
  function part(draw) { stamp(grab(draw), 0); }
  // 動かない部品は一度だけ描いて使い回す（dx,dyで平行移動）
  const store = {};
  function keep(key, draw, dx, dy) {
    let L = store[key];
    if (!L) {
      const s = [CA, SA, OX, OY, MX, MY, SX];
      still(); L = store[key] = grab(draw);
      CA = s[0]; SA = s[1]; OX = s[2]; OY = s[3]; MX = s[4]; MY = s[5]; SX = s[6];
    }
    stamp(L, Math.round((dy || 0) * Z) * S + Math.round((dx || 0) * Z));
  }
  // 輪郭処理の後に載せる光や粒
  function glint(u, v, c, n) { post.push(toPx(u), toPx(v), c, n || 2); }
  function spark(u, v, r, c, core) {
    if (r <= 0) return;
    const x = toPx(u), y = toPx(v), L = Math.round(r * Z);
    for (let k = 1; k <= L; k++) {
      const col = k < L * 0.45 ? core || W : c;
      post.push(x - k, y, col, 1, x + k, y, col, 1, x, y - k, col, 1, x, y + k, col, 1);
      if (k <= L * 0.35) post.push(x - k, y - k, c, 1, x + k, y - k, c, 1, x - k, y + k, c, 1, x + k, y + k, c, 1);
    }
    post.push(x, y, core || W, 3);
  }
  function arc(u, v, r, a0, a1, c, w) {
    const n = Math.ceil(Math.abs(a1 - a0) * r * Z) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      post.push(toPx(u + Math.cos(a) * r), toPx(v + Math.sin(a) * r), c, w || 2);
    }
  }
  // 立ちのぼる湯気（淡い青の縁どりで、黒い輪郭を付けない）
  function steam(u, v, f, rise, phase, c) {
    const t = ((f + phase) % 24) / 24, puffs = [];
    for (let k = 0; k < 4; k++) {
      const tt = t - k * 0.07;
      if (tt < 0) continue;
      puffs.push([u + Math.sin(tt * 6.28) * 2.2 + (k & 1 ? 0.7 : -0.5), v - tt * rise, (1.1 + Math.sin(tt * 3.14) * 1.6) * (1 - k * 0.17)]);
    }
    const inside = (x, y) => puffs.some(p => Math.hypot((x + 0.5) / Z - O - p[0], (y + 0.5) / Z - O - p[1]) < p[2]);
    const x0 = toPx(u - 6), x1 = toPx(u + 6), y0 = toPx(v - rise - 4), y1 = toPx(v + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        post.push(x, y, edge ? c[3] : pick(c, inside(x + 2, y + 2) ? 0.95 : 0.6, x, y), 1);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = base[i];
        if (!c) {
          const n = base[i - S] || base[i - 1] || base[i + 1] || base[i + S];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 4) {
      const n = post[k + 3], o = n >> 1;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = post[k] - o + i, y = post[k + 1] - o + j;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[k + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = R("8f8db0 b9bbd6 dcdff0 f2f3fb ffffff");
  const GY = R("474760 66687f 8b8ea3 b4b7c8 dadce6");
  const RD = R("6e1023 a5182c d5282f f2493f ff8a70");
  const OR = R("8a2f14 bd4a18 ea6c1f ff9330 ffc266");
  const GD = R("80501a b97d1c eaae2a ffd545 fff39c");
  const GR = R("173f2c 236b37 36983f 62c24a aee86a");
  const DG = R("0f2b2a 17463a 236148 337f58 58a872");
  const LM = R("3d5c1c 679022 94bf2c c4e244 eefb8a");

  function scene(f, ph) {
    const done = f >= 36;
    const hop = done ? -Math.round(Math.abs(Math.sin((f - 36) * Math.PI / 6)) * 4) : 0;
    const body = done ? GR : RD;
    const tag = done ? "g" : "r";
    keep("body" + tag, () => {
      const skin = (u, v) => TX_.speck(u, v) * 0.45 + (((u - 36) * 0.9 / (1 + (v - 20) * 0.04) + 40) % 7 < 0.5 ? -0.07 : 0);
      part(() => {
        ell(28, 41, 24, 24, body, null, skin);
        ell(44, 41, 24, 24, body, null, skin);
        ell(36, 41, 25, 25, body, null, skin);
      });
    }, 0, hop);
    keep("leaf", () => {
      for (const q of [[-14, 4], [-9, 11], [1, 13], [12, 9], [15, 2], [0, -3]]) {
        tube(36, 17, 36 + q[0], 17 + q[1], 3.2, 0.4, DG, null, TX_.speck);
        line(36, 17, 36 + q[0] * 0.75, 17 + q[1] * 0.75, DG[13], 1);
      }
      tube(36, 17, 37, 12, 2.4, 1.9, DG, null, TX_.vwood);
      tube(37, 12, 39.5, 8.5, 1.9, 1.7, DG, null, TX_.vwood);
      ell(39.6, 8.3, 1.8, 1.1, LM);
    }, 0, hop);
    keep("face", () => {
      ell(36, 43, 19.8, 19.8, GY);
      ell(36, 43, 18.8, 18.8, WH, null, () => 0.14);
    }, 0, hop);
    const left = done ? 1 : 1 - f / 36;
    const col = done ? GR : OR;
    xf(0, 0, 0, 0, hop);
    shape(19, 26, 53, 60, (u, v, x, y) => {
      const dx = u - 36, dy = v - 43, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 16.6 || d < 11) return 0;
      const a = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
      if (a < Math.PI * 2 * (1 - left)) return pick(WH, 0.3 + (d - 11) * 0.02, x, y);
      const m = Math.abs(d - 13.8) / 2.8;
      return pick(col, 0.92 - m * 0.55 - dy * 0.008, x, y);
    });
    for (let k = 0; k < 60; k++) {
      const a = k * Math.PI / 30, major = k % 5 === 0;
      const r = major ? 17.2 : 17.9;
      line(36 + Math.sin(a) * r, 43 - Math.cos(a) * r, 36 + Math.sin(a) * 18.3, 43 - Math.cos(a) * 18.3, major ? GY[3] : GY[10], 1);
    }
    if (!done) {
      const a = (1 - left) * Math.PI * 2;
      ell(36 + Math.sin(a) * 13.8, 43 - Math.cos(a) * 13.8, 2.2, 2.2, GD);
    }
    part(() => {
      poly([[32, 35.5], [44, 43], [32, 50.5]], col, null, TX_.soft);
      line(33, 37.5, 33, 45, col[14], 2); line(33, 37.5, 39, 41.3, col[14], 1);
    });
    for (let i = 0; i <= 20; i++) {
      const a = 3.55 + i * 0.045;
      dot(36 + Math.cos(a) * 23, 41 + Math.sin(a) * 23, body[15], i > 3 && i < 17 ? 3 : 2);
    }
    dot(15, 41, W, 3);
    still();
    if (done) {
      const r = f % 6 < 3 ? 3 : 1.4;
      spark(9, 16, r, GD[13]); spark(62, 20, 4.4 - r, GD[13]); spark(61, 8, r - 0.6, LM[13]);
    }
  }

  return function(frame = 0) {
    g = base;
    g.fill(0);
    post.length = 0;
    still();
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pomodoro_timer_ui_hi;
}
]);
