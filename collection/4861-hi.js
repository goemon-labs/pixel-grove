window.pixelBatch("4861-hi",[
function(){
const filtration_setup_hi = (() => {
  // ろ過の実験　12fps・48コマ
  const S = 70, M = 1, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const METAL = ramp("2c3250 4c5474 626a8c 7880a0 98a0c0 b4bcd8 d4dcf0 eef2ff ffffff");
  const BASE = ramp("1c2038 3c4260 5a6284 8890b0 b8c0d8");
  const GLASS = ramp("3c6488 78a8cc a8cce4 c4e4f8 d4eefc e8f8ff ffffff");
  const WATER = ramp("1c5c94 2c84bc 4cb0e0 5cc0f4 7cd4f4 a8e4fc e8fcff");
  const PAPER = ramp("a89c80 c8bca0 e4dcc8 f4eedc fffdf4 ffffff");
  const MUD = ramp("4c2c10 5c3818 74481c 8c5c2c a06c34 b07c40 c89858 d8b078 f0d4a0");
  const stand = bake(() => {
    part(() => {
      rect(54, 6, 4, 54, (u, v, X, Y) => {
        const q = (u - 53.5) / 4;
        const k = q < 0.12 ? 0.42 : q < 0.26 ? 0.72 : q < 0.4 ? 1 : q < 0.56 ? 0.74 : q < 0.8 ? 0.46 : 0.18;
        return tone(METAL, k + (h2(X, Y >> 3) - 0.5) * 0.07, X, Y);
      });
      ell(55.5, 6, 2.2, 1.4, METAL);
      poly([[40.5, 58.6], [62.6, 58.6], [62.6, 62.6], [40.5, 62.6]], (u, v, X, Y) => tone(BASE, (v < 59.8 ? 0.82 : 0.38) - (u - 50) * 0.008 + (h2(X >> 1, Y >> 1) - 0.5) * 0.1, X, Y));
      line(41, 58.8, 62, 58.8, BASE[25], 1);
      // 腕とクランプ
      rect(42, 30, 13, 3, (u, v, X, Y) => tone(METAL, v < 30 ? 0.88 : v > 31.4 ? 0.22 : 0.52, X, Y));
      rect(52, 28, 8, 7, (u, v, X, Y) => tone(METAL, 0.62 - (u + v - 85) * 0.035, X, Y));
      line(52, 27.8, 59, 27.8, METAL[23], 1);
      ell(56, 31.2, 1.7, 1.7, METAL);
      line(55, 31.6, 57, 30.8, METAL[2], 1);
      ell(60.4, 31.2, 1.1, 2, METAL);
    });
  });
  // 下のビーカー（水面より下は澄んだ水）
  const lower = bake(() => {
    part(() => {
      poly([[18.6, 45.6], [43.4, 45.6], [42.2, 61.4], [40.6, 63], [21.4, 63], [19.8, 61.4]], (u, v, X, Y) => {
        const q = (u - 19) / 24;
        if (v < 52.6) return tone(GLASS, 0.7 + (q < 0.1 || q > 0.92 ? -0.3 : 0) + (Math.abs(q - 0.2) < 0.05 ? 0.3 : 0), X, Y);
        let k = 0.68 - q * 0.3 - (v - 55) * 0.02;
        if (q < 0.07 || q > 0.93) k -= 0.24;
        if (v < 53.4) k = 0.96;
        if (Math.abs(q - 0.78) < 0.08) k -= 0.14;
        if (v > 61.4) k -= 0.2;
        return tone(WATER, k, X, Y);
      });
      poly([[17.6, 44.6], [44.4, 44.6], [44.4, 46.4], [17.6, 46.4]], (u, v, X, Y) => tone(GLASS, v < 45.4 ? 1 : 0.62, X, Y));
      for (let y = 49; y < 60; y += 3) line(35, y, y % 2 ? 38.6 : 37.4, y, WATER[5], 1);
      line(22, 48, 22, 59.6, hex("#ffffff"), 2);
      line(24, 48, 24, 51, hex("#ffffff"), 1);
    }, 0);
  });
  const funnel = bake(() => {
    part(() => {
      poly([[14.8, 25], [47.2, 25], [33, 39.4], [33, 45], [28.6, 45], [28.6, 39.4]], (u, v, X, Y) => {
        let k = 0.62 - (u - 31) * 0.012;
        if (v > 39) k = u < 30 ? 0.75 : u > 31.6 ? 0.2 : 0.55;
        return tone(GLASS, k, X, Y);
      });
      poly([[13.6, 23.6], [48.4, 23.6], [48.4, 25.6], [13.6, 25.6]], (u, v, X, Y) => tone(GLASS, v < 24.6 ? 0.96 : 0.5, X, Y));
      line(16, 26.4, 28.6, 39, GLASS[27], 2);
    }, GLASS[0]);
    // 折ったろ紙
    part(() => {
      poly([[17.8, 21.8], [44.2, 21.8], [31, 37.4]], (u, v, X, Y) => {
        const a = Math.atan2(37.4 - v, u - 31);
        let k = (u < 31 ? 0.86 : 0.54) + Math.sin(a * 11) * 0.09 + (h2(X >> 1, Y >> 1) - 0.5) * 0.09;
        return tone(PAPER, k, X, Y);
      });
      poly([[21, 25.8], [24, 26.4], [27, 25.6], [31, 26.6], [35, 25.6], [38, 26.4], [41, 25.8], [31, 36.4]], (u, v, X, Y) => {
        let k = 0.56 - (u - 27) * 0.022 + (vn(u * 0.8, v * 0.8) - 0.5) * 0.3;
        if (v < 27.4) k = 0.82;
        return tone(MUD, k, X, Y);
      });
      line(31, 27.4, 31, 35, MUD[20], 1);
      line(18.4, 22.2, 30.8, 36.6, hex("#ffffff"), 1);
      line(17.8, 21.6, 44, 21.6, PAPER[25], 1);
    }, PAPER[0]);
    // ガラス棒
    part(() => {
      seg(20, 6, 34, 28, 1.25, 1.25, (u, v, X, Y, nx, ny, nz) => tone(GLASS, light(nx, ny, nz) * 0.7 + 0.28, X, Y));
      line(20.4, 5.8, 33.6, 26.6, hex("#ffffff"), 1);
    }, GLASS[0]);
  });
  const pourer = bake(() => {
    part(() => {
      poly([[3.8, 9.2], [15.8, 3.8], [26.4, 15], [17, 24.4]], (u, v, X, Y) => tone(GLASS, 0.66 - (u + v - 30) * 0.008, X, Y));
      poly([[9, 16.2], [23, 13.8], [24.4, 16], [17, 23.4]], (u, v, X, Y) => {
        let k = 0.66 - (v - 15) * 0.045 + (vn(u * 0.9, v * 0.9) - 0.5) * 0.4;
        if (v < 16.4 - (u - 9) * 0.17) k = 0.92;
        return tone(MUD, k, X, Y);
      });
      line(5, 10.2, 15.6, 22.4, hex("#ffffff"), 2);
      line(6.8, 9.4, 8.8, 11.6, hex("#ffffff"), 1);
      seg(16, 4, 27, 15, 0.8, 0.8, GLASS);
      for (let k = 0; k < 3; k++) line(10 + k * 3, 9 + k * 3, 12.4 + k * 3, 7.8 + k * 3, GLASS[2], 1);
    }, GLASS[0]);
  });

  function scene(f, t) {
    const drip = f % 12;
    stamp(stand);
    stamp(lower);
    stamp(funnel);
    stamp(pourer);
    // 棒を伝う濁り水
    for (let i = 0; i <= 34; i++) {
      const q = i / 34, x = 23 + q * 9, y = 16 + q * 11;
      const wave = ((i - f * 2) % 8 + 8) % 8;
      const c = wave < 2 ? MUD[26] : wave < 5 ? MUD[20] : MUD[15];
      dot(x - 0.35, y + 0.55, c, 0, 2);
      dot(x - 0.9, y + 1, wave < 2 ? MUD[20] : MUD[11], 0, 2);
    }
    // ろ紙の中の粒
    const bob = f % 16 < 8 ? 0 : 0.8;
    for (const [x, y] of [[27, 29], [34, 30], [30, 32], [25.6, 27.6], [36, 28]]) ell(x, y + bob, 0.45, 0.45, MUD[3]);
    // 澄んだ滴
    if (drip < 6) {
      const y = 46 + drip * drip * 0.22;
      part(() => {
        ell(30.5, y + 0.3, 1.1, 1.3, WATER[17]);
        seg(30.5, y - 1.6, 30.5, y, 0.05, 0.7, WATER[17]);
      }, WATER[3]);
      dot(30.1, y - 0.1, hex("#ffffff"), 0, 2);
    } else if (drip < 10) {
      const r = (drip - 5) * 2;
      for (const s of [-1, 1]) ray(30.5 + s * r, 53, 30.5 + s * (r + 1.8), 53, WATER[27], 2);
      ray(30.5 - r * 0.6, 54.4, 30.5 + r * 0.6, 54.4, WATER[22], 1);
      if (drip < 8) { dot(28, 51, WATER[27], 0, 3); dot(33, 51, WATER[27], 0, 3); dot(30.5, 50, WATER[25], 0, 2); }
    }
    if (drip >= 9) ell(30.5, 45.6, 0.7, 0.4 + (drip - 9) * 0.3, WATER[16]);
    spark(48, 50, f % 24 < 12 ? 1.2 : 2.2, hex("#8fe4ff"));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return filtration_setup_hi;
},
function(){
const pacemaker_device_hi = (() => {
  // 心臓ペースメーカー　12fps・48コマ
  const S = 72, M = 2, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const STEEL = ramp("2c3454 4a5478 5c688c 6c789c 8490b4 98a4c4 b0bcd8 c4d0e8 d8e4f8 e8f0ff ffffff");
  const HEAD = ramp("3c7c9c 58a0c0 78b8d4 a4dcec c4ecf8 dffaff ffffff");
  const SCREEN = ramp("04141c 082430 0c3438 14504c");
  const LAMP = ramp("701830 98243c b83c50 e83050 ff5468 ff98a0 ffe0e4");
  const LEAD = [ramp("8c8478 b8b0a4 dcd6c8 f4f0e4 ffffff"), ramp("2c5890 4880b8 68a4e0 8cc4f8 d0ecff")];
  const paths = [
    [[29, 21], [24, -2], [1, 8], [8, 36]],
    [[39, 21], [34, 0], [56, 2], [62, 16]]
  ];
  function at(p, u) {
    const v = 1 - u;
    return [0, 1].map(i => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]);
  }
  const wires = bake(() => {
    paths.forEach((path, k) => {
      const col = LEAD[k], d = path[3];
      part(() => {
        let p = path[0];
        for (let i = 1; i <= 30; i++) {
          const q = at(path, i / 30);
          seg(p[0], p[1], q[0], q[1], 1.1, 1.1, (u, v, X, Y, nx, ny, nz) => tone(col, light(nx, ny, nz) * 0.8 + 0.2, X, Y));
          p = q;
        }
        // 先端の電極
        seg(d[0], d[1], d[0], d[1] + 4, 2.2, 2.2, STEEL);
        for (let i = 0; i < 3; i++) line(d[0] - 2, d[1] + 0.6 + i * 1.5, d[0] + 2, d[1] + 0.6 + i * 1.5, STEEL[6], 1);
        line(d[0], d[1] + 6, d[0], d[1] + 8.4, STEEL[21], 2);
        ell(d[0], d[1] + 8.8, 0.6, 0.6, STEEL);
      });
    });
  });
  const device = bake(() => {
    part(() => {
      ell(34, 41, 23, 21, (u, v, X, Y, nx, ny, nz) => {
        const r = Math.hypot(nx, ny);
        // ヘアライン仕上げの金属
        let k = light(nx, ny, nz) * 0.8 + 0.08 + (vn(u * 0.25, v * 3.4) - 0.5) * 0.16;
        if (r > 0.9) k += (nx + ny > 0.5 ? 0.12 : 0);
        return tone(STEEL, k, X, Y);
      });
      ell(34, 41, 20, 18, (u, v, X, Y, nx, ny) => {
        if (Math.hypot(nx, ny) < 0.93) return 0;
        return tone(STEEL, 0.5 + (nx + ny) * 0.34, X, Y);
      });
      ell(34, 41, 18.6, 16.6, (u, v, X, Y, nx, ny, nz) => tone(STEEL, light(nx * 0.7, ny * 0.7, nz) * 0.7 + 0.2 + (vn(u * 0.25, v * 3.4) - 0.5) * 0.14, X, Y));
      for (let x = 27; x <= 41; x += 2) ell(x, 58.4, 0.3, 0.3, STEEL[6]);
    });
    part(() => {
      poly([[23, 17], [45, 17], [46.6, 18.4], [49.4, 27], [18.6, 27], [21.4, 18.4]], (u, v, X, Y) => {
        let k = 0.66 - (u - 26) * 0.012 - (v - 20) * 0.022;
        if (v < 18.6) k = 0.92;
        if (v > 25.6) k -= 0.18;
        return tone(HEAD, k, X, Y);
      });
      for (const x of [29, 39]) {
        ell(x, 22, 2.8, 2.8, STEEL);
        ell(x, 22, 1.5, 1.5, STEEL[4]);
        ell(x, 22, 1, 1, hex("#2a2448"));
        line(x - 0.6, 22, x + 0.6, 22, STEEL[14], 1);
      }
      line(24, 19, 30, 19, hex("#ffffff"), 1);
      line(20.6, 24.6, 22.4, 20, hex("#ffffff"), 1);
    });
    part(() => {
      ell(34, 45, 17, 10, STEEL[4]);
      ell(34, 45, 16.2, 9.2, (u, v, X, Y, nx, ny) => tone(SCREEN, 0.5 + ny * 0.3 - nx * 0.1 - (Y % 3 === 0 ? 0.14 : 0), X, Y));
      for (let y = 39; y <= 51; y += 4) for (let x = 22; x <= 46; x += 4) {
        line(x - 0.6, y, x + 0.6, y, SCREEN[27], 1);
        line(x, y - 0.6, x, y + 0.6, SCREEN[27], 1);
      }
    }, STEEL[1]);
    line(19, 34, 23.4, 29.4, hex("#ffffff"), 2);
    line(18, 36.4, 18, 38.4, hex("#ffffff"), 2);
    line(23, 54, 28, 57, STEEL[22], 1);
  });

  const ecg = p => {
    const k = [[0, 0], [5.5, 0], [7, -2], [8.5, 0], [9, 0], [10.5, -7], [12.5, 4], [14.5, 0], [16, 0], [17.5, -2], [19.5, 0], [24, 0]];
    for (let i = 1; i < k.length; i++) if (p <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (p - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
    return 0;
  };
  function scene(f, t) {
    const beat = f % 24;
    const pulse = beat < 3 ? 2 : beat < 6 ? 1 : 0;
    stamp(wires);
    if (beat < 18) for (const path of paths) {
      const p = at(path, beat / 18);
      spark(p[0], p[1], 1.2, hex("#58f8c0"));
    }
    stamp(device);
    // 心電図の波形
    const C1 = hex("#40f0a0"), C2 = hex("#e8fff4"), C3 = hex("#14806c");
    let px0 = 19, py0 = 47 + ecg((19 + f) % 24);
    for (let x = 19.5; x <= 49; x += 0.5) {
      const y = 47 + ecg((x + f) % 24);
      line(px0, py0 + 0.6, x, y + 0.6, C3, 1);
      line(px0, py0, x, y, x > 43 ? C2 : C1, 2);
      px0 = x; py0 = y;
    }
    part(() => {
      ell(34, 32, 4.6, 4.6, STEEL);
      ell(34, 32, 3.5, 3.5, (u, v, X, Y, nx, ny, nz) => {
        const k = light(nx, ny, nz);
        return tone(LAMP, pulse === 2 ? 0.55 + k * 0.5 : pulse === 1 ? 0.38 + k * 0.48 : k * 0.46, X, Y);
      });
      ell(32.7, 30.6, 0.85, 0.7, hex(pulse ? "#ffffff" : "#e88894"));
    });
    if (pulse === 2) spark(34, 32, 3, hex("#ff8090"));
    if (pulse === 1) spark(34, 32, 1.6, hex("#ffb0b8"));
    // 脈の輪
    if (beat < 8) {
      const r = 25 + beat * 0.8, col = hex(beat < 4 ? "#ff6880" : "#ffa0b0");
      for (let a = -0.6; a <= 0.6; a += 0.028) {
        const c = Math.cos(a), s = Math.sin(a);
        for (const d of [-1, 1]) {
          dot(34 + d * c * r, 44 + s * r * 0.9, col, 1, Math.abs(a) < 0.42 ? 2 : 1);
          if (beat > 1 && Math.abs(a) < 0.3) dot(34 + d * c * (r - 3), 44 + s * (r - 3) * 0.9, col, 1, 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return pacemaker_device_hi;
},
function(){
const bump_on_head_hi = (() => {
  // たんこぶ　12fps・48コマ
  const S = 68, M = 0, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const SKIN = ramp("8c4438 c07058 d88468 e89c78 f4b088 ffc49c ffd4b0 ffddc0 ffecd8");
  const HAIR = ramp("0c0818 140c20 1c142c 241a36 2e2244 3a2c54 4c3c6c 5c4a80 8c78b8 b4a0d8");
  const BUMP = ramp("8c2450 c03c68 e85c84 ff6c90 ff84a0 ff98ac ffacbc ffc4cc ffd8e0 fff0f2");
  const TAPE = ramp("a87c50 d8c498 f4e8c4 fff4dc ffffff");
  const STAR = ramp("8c4c00 e09000 ffc018 ffd838 ffee60 fffbc0");
  const MOUTH = [hex("#8c2438"), hex("#ff7888"), hex("#2a1828")];
  // 毛の流れに沿った艶のある髪
  const hair = (base, fx, fy) => (u, v, X, Y, nx, ny, nz) => {
    const a = Math.atan2(u - fx, v - fy);
    const strand = vn(a * 16 + Math.hypot(u - fx, v - fy) * 0.05, 3);
    const band = Math.exp(-Math.pow((Math.hypot(u - fx, (v - fy) * 1.2) - 15.5 - Math.sin(a * 14) * 1.2) / 2.2, 2));
    const k = light(nx, ny, nz) * 0.5 + base + (strand - 0.5) * 0.34 + band * (u < 40 ? 0.34 : 0.14) * (strand > 0.42 ? 1 : 0.35);
    return tone(HAIR, k, X, Y);
  };
  const head = bake(() => {
    part(() => { ell(34, 41, 24, 21, hair(0.04, 34, 24)); });
    for (const s of [-1, 1]) part(() => {
      ell(34 + s * 21, 46, 4.5, 5.5, SKIN);
      ell(34 + s * 21.4, 46, 2, 2.9, (u, v, X, Y, nx, ny) => tone(SKIN, 0.3 + ny * 0.25, X, Y));
      ell(34 + s * 21, 46.8, 0.9, 1.2, SKIN[17]);
    });
    part(() => {
      ell(34, 46, 20, 16, (u, v, X, Y, nx, ny, nz) => tone(SKIN, light(nx, ny, nz) * 0.56 + 0.4 - (v < 43 ? (43 - v) * 0.045 : 0), X, Y));
    });
    part(() => {
      ell(34, 34, 21, 11, hair(0.14, 34, 22));
      poly([[13, 33], [20, 33], [18.4, 40], [17, 46], [14, 43], [13, 41]], hair(0.12, 34, 20));
      poly([[55, 33], [48, 33], [49.6, 40], [51, 46], [54, 43], [55, 41]], hair(0.0, 34, 20));
      for (const [x, w] of [[18, 9], [27, 10], [37, 9], [45, 8]]) {
        poly([[x, 37], [x + w, 37], [x + w / 2 - 0.6, 41.6], [x + w / 2 - 2, 44.4]], hair(0.1, 34, 22));
        line(x + w / 2 - 0.6, 38, x + w / 2 - 1.8, 43, HAIR[20], 1);
      }
    });
  });
  const patch = bake(() => {
      for (const [x0, y0, x1, y1] of [[31, 16, 39, 23], [39, 16, 31, 23]]) {
        part(() => {
          seg(x0, y0, x1, y1, 1.7, 1.7, (u, v, X, Y, nx, ny, nz) => tone(TAPE, light(nx, ny, nz) * 0.5 + 0.48 - (((X + Y) % 3) === 0 ? 0.08 : 0), X, Y));
        }, TAPE[1]);
      }
      poly([[33.4, 18.4], [36.6, 18.4], [36.6, 20.8], [33.4, 20.8]], TAPE[11]);
      for (const [x, y] of [[34.4, 19.2], [35.6, 19.2], [34.4, 20.2], [35.6, 20.2]]) ell(x, y, 0.2, 0.2, TAPE[3]);
  });
  function star(x, y, k) {
    const p = [], q = [], w = Math.sin((x + k) * 0.3) * 0.12;
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + w + i * Math.PI / 5, r = i % 2 ? 2.5 : 5.5;
      p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
      q.push([x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62]);
    }
    part(() => {
      poly(p, (u, v, X, Y, nx, ny) => tone(STAR, 0.52 - ny * 0.34 - nx * 0.2, X, Y));
      poly(q, (u, v, X, Y, nx, ny) => tone(STAR, 0.82 - ny * 0.3 - nx * 0.2, X, Y));
      ell(x - 1, y - 1.2, 0.7, 0.55, hex("#ffffff"));
    }, STAR[0]);
  }

  function scene(f, t) {
    const sw = [0, 0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0][Math.floor(f / 2) % 12];
    const stars = [];
    for (let k = 0; k < 3; k++) {
      const a = t * TAU + k * TAU / 3;
      stars.push([34 + Math.cos(a) * 24, 16 + Math.sin(a) * 6, Math.sin(a), k]);
    }
    for (const s of stars) if (s[2] < 0) star(s[0], s[1], s[3]);
    stamp(head);
    // こぶ
    const by = 19 - sw * 0.7, rx = 9 + sw * 0.8, ry = 9 + sw * 0.7;
    part(() => {
      ell(34, by, rx, ry, (u, v, X, Y, nx, ny, nz) => {
        if (v > 27.4) return 0;
        let k = light(nx, ny, nz) * 0.76 + 0.14 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.08;
        if (v > 25.4) k -= (v - 25.4) * 0.1;
        return tone(BUMP, k, X, Y);
      });
      ell(34 - rx * 0.46, by - ry * 0.48, 1.9, 1.2, BUMP[27], -0.65);
      ell(34 - rx * 0.66, by - ry * 0.1, 0.6, 0.6, BUMP[25]);
    }, BUMP[0]);
    stamp(patch);
    // 顔
    for (const s of [-1, 1]) {
      const x = 34 + s * 9;
      seg(x + s * 3, 45, x - s * 2, 48, 0.5, 0.6, MOUTH[2]);
      seg(x - s * 2, 48, x + s * 3, 51, 0.6, 0.5, MOUTH[2]);
      seg(x + s * 2.6, 46.2, x - s * 0.8, 48, 0.1, 0.4, MOUTH[2]);
      ell(x + s * 4, 53.6, 2.6, 1.3, (u, v, X, Y, nx, ny) => Math.hypot(nx, ny) < 0.6 || ((X + Y) & 1) ? hex("#ff7c80") : hex("#ff9c94"));
      for (let i = -1; i <= 1; i++) line(x + s * 4 + i * 1.3, 53, x + s * 4 + i * 1.3 - 0.6, 54.2, hex("#e85c6c"), 1);
    }
    if (sw > 1) {
      ell(34, 56, 4, 3.2, MOUTH[0]);
      ell(34, 57.3, 2.6, 1.5, MOUTH[1]);
      line(31.6, 53.8, 36.4, 53.8, hex("#ffffff"), 2);
    } else {
      const pts = [[30, 56], [32, 54], [34, 56], [36, 54], [38, 56]];
      for (let i = 0; i < 4; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0.35, 0.35, MOUTH[0]);
    }
    const tear = f % 24, ty = 50 + tear * 0.25;
    part(() => {
      const T = ramp2;
      ell(18, ty + 0.6, 2, 2.4 + (tear > 12 ? 0.5 : 0), T);
      seg(18, ty - 3.4, 18, ty - 0.4, 0.1, 1.5, T[14]);
      ell(17.2, ty - 0.2, 0.6, 0.9, hex("#ffffff"));
    }, hex("#1c5c9c"));
    for (const s of stars) if (s[2] >= 0) star(s[0], s[1], s[3]);
    if (sw === 3) for (const s of [-1, 1]) {
      seg(34 + s * 15, by - 5, 34 + s * 18, by - 8, 0.7, 0.3, hex("#ff4868"));
      seg(34 + s * 16.4, by, 34 + s * 20.6, by, 0.7, 0.3, hex("#ff4868"));
    }
  }
  const ramp2 = ramp("2a8cd4 4cacec 5cc4f8 98dcfc c8f0ff");

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return bump_on_head_hi;
},
function(){
const kick_the_can_hi = (() => {
  // 缶けり　12fps・48コマ
  const S = 76, M = 4, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const DIRT = ramp("5c3c24 7c5430 8c6440 a07c4c b08858 c09868 cca470 dcbc88 f4dcac");
  const CHALK = ramp("d8c8a8 f0e4c8 fff8e8 ffffff");
  const RED = ramp("500818 801020 a0141c b81828 d02028 e82c30 ff5448 ff7460 ffb4a0");
  const TIN = ramp("3c4060 5c6488 8088a8 a0a8c4 c0c8e0 dce4f8 f4f8ff ffffff");
  const LABEL = ramp("a89878 c8b898 e4d8bc f8ecd4 ffffff");
  const PANTS = ramp("14244c 1c3060 2c4c8c 4068ac 5c88cc");
  const SHOE = ramp("0c3c6c 1c5c9c 2c84cc 54b0ec 98dcff");
  const WHITE = ramp("a0a4bc d0d4e4 f4f4f8 ffffff");
  const ground = bake(() => {
    part(() => {
      ell(34, 52, 29, 11, (u, v, X, Y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        let k = 0.66 - ny * 0.16 - nx * 0.1 + (vn(u * 0.32, v * 0.7) - 0.5) * 0.3 + (h2(X >> 1, Y >> 1) - 0.5) * 0.16;
        if (r > 0.9) k -= 0.22;
        if (h2(X, Y) > 0.975) k += 0.28;
        return tone(DIRT, k, X, Y);
      });
      // 小石
      for (const [x, y, r] of [[10, 51, 1.3], [20, 60, 1], [48, 60.4, 1.2], [58, 50, 0.9], [28, 46, 0.7], [44, 45, 0.8], [55, 57, 0.6], [13, 56, 0.6]]) {
        ell(x + 0.3, y + 0.5, r, r * 0.6, DIRT[5]);
        ell(x, y, r, r * 0.7, (u, v, X, Y, nx, ny, nz) => tone(DIRT, light(nx, ny, nz) * 0.6 + 0.45, X, Y));
      }
    });
    // 白線の輪（かすれ）
    for (let a = 0; a < TAU; a += 0.012) {
      for (let w = 0; w < 1.3; w += 0.4) {
        const x = 34 + Math.cos(a) * (21 - w), y = 52 + Math.sin(a) * (7.5 - w * 0.45);
        if (vn(x * 1.9, y * 1.9) > 0.24) dotIn(x, y, CHALK[w < 0.5 ? 25 : h2(PX(x), PX(y)) > 0.4 ? 17 : 8]);
      }
    }
  });
  function can(cx, cy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
    part(() => {
      poly([R(-8, -11), R(8, -11), R(8.3, 11), R(4, 12.6), R(0, 13), R(-4, 12.6), R(-8.3, 11)], (u, v, X, Y) => {
        const lx = (u - cx) * ca + (v - cy) * sa, ly = -(u - cx) * sa + (v - cy) * ca;
        // 円筒の陰影
        const q = lx / 8.3;
        let k = 0.62 - q * 0.36 - q * q * 0.18;
        if (Math.abs(q + 0.56) < 0.11) k += 0.34;
        if (Math.abs(q - 0.82) < 0.07) k += 0.2;
        if (Math.abs(ly) > 7.8) {
          if (Math.abs(Math.abs(ly) - 8.3) < 0.35) k -= 0.3;
          if (Math.abs(Math.abs(ly) - 9.8) < 0.3) k += 0.16;
          return tone(TIN, k, X, Y);
        }
        const bandY = ly + Math.sin((lx + 8) * 0.42) * 1.2;
        if (bandY > -2.8 && bandY < 2.6) return tone(LABEL, k + 0.2, X, Y);
        if (Math.abs(bandY + 4.2) < 0.45 || Math.abs(bandY - 4) < 0.45) return tone(TIN, k + 0.24, X, Y);
        return tone(RED, k, X, Y);
      });
      // ラベルの星
      const sp = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.1 : 2.6;
        sp.push(R(-1 + Math.cos(a) * r, Math.sin(a) * r - 0.2));
      }
      poly(sp, RED[18]);
      const top = R(0, -11);
      ell(top[0], top[1], 7.8, 3.1, TIN[21], ang);
      ell(top[0], top[1], 6.8, 2.4, (u, v, X, Y, nx, ny) => tone(TIN, 0.54 + (nx + ny) * 0.3, X, Y), ang);
      ell(top[0], top[1], 5, 1.5, TIN[14], ang);
      const hole = R(2, -11);
      ell(hole[0], hole[1], 1.7, 1.1, hex("#3c3450"), ang);
      const tab = R(-1.8, -11.2);
      ell(tab[0], tab[1], 1.6, 0.9, TIN[25], ang);
      ell(tab[0], tab[1], 0.7, 0.35, TIN[7], ang);
    });
  }

  function scene(f, t) {
    stamp(ground);
    const u = f < 8 ? 0 : f < 40 ? (f - 8) / 32 : 0;
    const cx = 34 + Math.sin(u * TAU) * 7;
    const cy = 42 - 4 * u * (1 - u) * 29;
    const ang = u * TAU * 2 + (f >= 40 && f < 46 ? [0.3, -0.22, 0.14, -0.08, 0.04, 0][f - 40] : 0);
    if (u > 0) ell(cx, 52, 7 - 3 * Math.sin(u * Math.PI), 2.5, (x, y, X, Y) => tone(DIRT, 0.2 + (((X + Y) & 1) ? 0.1 : 0), X, Y));
    can(cx, cy, ang);
    // 蹴り足
    const kick = f >= 3 && f < 8 ? (f - 2) / 5 : f >= 8 && f < 16 ? 1 - (f - 8) / 8 : 0;
    const sx = 11 + kick * 10, sy = 49 - kick * 5;
    part(() => {
      seg(sx - 4, sy - 12, sx - 1, sy - 3, 3.4, 3, (x, y, X, Y, nx, ny, nz) => tone(PANTS, light(nx, ny, nz) * 0.82 + 0.1 + (((X - Y) & 3) === 0 ? 0.14 : 0), X, Y));
      line(sx - 3.6, sy - 10.6, sx - 1.2, sy - 4, PANTS[21], 1);
      seg(sx - 1, sy - 5, sx - 1, sy - 2, 2.8, 2.8, WHITE);
      line(sx - 3.2, sy - 3.6, sx + 1.2, sy - 3.6, RED[18], 1);
    });
    part(() => {
      ell(sx + 1, sy + 1, 6.5, 4.4, SHOE);
      rect(sx - 5, sy + 3, 13, 2, (x, y, X, Y) => tone(WHITE, y < sy + 3.6 ? 0.9 : 0.4, X, Y));
      ell(sx + 6, sy + 1, 2.4, 2.4, WHITE);
      for (let i = 0; i < 3; i++) line(sx - 1.6 + i * 1.7, sy - 2.4 + i * 0.5, sx - 0.2 + i * 1.7, sy - 0.4 + i * 0.4, WHITE[25], 1);
      line(sx - 4.4, sy + 1.4, sx + 2.6, sy + 2.2, WHITE[21], 1);
    });
    if (f >= 7 && f < 12) {
      spark(25, 44, 5 - (f - 7), hex("#ffe030"));
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1]]) {
        const d = f - 4;
        ray(25 + a * d, 44 + b * d, 25 + a * (d + 1.8), 44 + b * (d + 1.8), hex("#ffe030"), 2);
        dot(25 + a * d, 44 + b * d, hex("#ffffff"), 0, 2);
      }
    }
    // 回転の風切り線
    if (u > 0.08 && u < 0.92) {
      for (let k = 1; k <= 5; k++) {
        const v = u - k * 0.035;
        if (v <= 0) continue;
        const x = 34 + Math.sin(v * TAU) * 7, y = 42 - 4 * v * (1 - v) * 29;
        const col = hex(k < 3 ? "#ffffff" : "#8cc8f0"), w = k < 3 ? 3 : 2;
        dot(x - 11, y + 4, col, 1, w); dot(x + 11, y - 2, col, 1, w);
      }
    }
    // 着地の砂ぼこり
    if (f >= 40 && f < 47) {
      const d = f - 40;
      for (const s of [-1, 1]) {
        part(() => {
          const x = 34 + s * (11 + d * 1.6), y = 54 - d * 0.5, r = 3.4 - d * 0.35;
          ell(x, y, r, r * 0.88, DIRT.subarray(14));
          ell(x + s * 2.6, y + 0.8, r * 0.55, r * 0.5, DIRT.subarray(14));
        }, DIRT[7]);
      }
    }
  }
  function dotIn(u, v, c) { ell(u, v, 0.05, 0.05, c); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return kick_the_can_hi;
},
function(){
const tabletop_smoker_hi = (() => {
  // 卓上燻製器　12fps・48コマ
  const S = 72, M = 2, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const WOOD = ramp("3c1c10 5c3420 74442a 8c5430 a46838 b87844 c88c50 dca064 f0c088 ffe0b0");
  const CHEESE = ramp("8c5000 c07808 e09818 ffc030 ffd450 ffe478 fff4b0");
  const EGG = ramp("5c2c10 8c4c20 a45e28 b87030 cc8640 dc9c4c f4c478 ffe4b0 fff8e0");
  const SMOKE = ramp("8c90b0 a8accc c0c4dc d4d8ea e4e8f4 f4f6fc ffffff");
  const METAL = ramp("20243c 30344c 50587c 6c7494 7c88ac a4acc8 b8c4e0 d8e0f4 ffffff");
  const GLASS = [hex("#5c94b8"), hex("#9cd4ec"), hex("#c8ecfc"), hex("#e8fbff"), hex("#ffffff")];
  const FIRE = ramp("a82c00 e05008 ff8020 ffc040 fff0a0");
  const base = bake(() => {
    part(() => {
      ell(37, 56, 25, 8, (u, v, X, Y, nx, ny) => {
        const g = (v + vn(u * 0.1, v * 0.3) * 4) * 0.9;
        let k = 0.54 - nx * 0.18 - ny * 0.26 + (vn(u * 0.3, v * 2) - 0.5) * 0.2;
        if (g - Math.floor(g) < 0.18) k -= 0.14;
        return tone(WOOD, k, X, Y);
      });
      ell(37, 54, 22.4, 6.2, (u, v, X, Y, nx, ny) => tone(WOOD, 0.44 + ny * 0.2 + nx * 0.1, X, Y));
      ell(37, 54.2, 19.4, 4.6, (u, v, X, Y, nx) => {
        const r = Math.hypot((u - 37) / 19, (v - 54) / 4.4) + vn(u * 0.2, v * 0.6) * 0.16;
        return tone(WOOD, 0.7 - nx * 0.1 - ((r * 4) % 1 < 0.16 ? 0.16 : 0), X, Y);
      });
      for (let a = 0.25; a < 3; a += 0.3) dotIn(37 + Math.cos(a) * 23.6, 56 + Math.sin(a) * 6.8, WOOD[22]);
    });
    // 網
    part(() => {
      for (let x = 20; x <= 54; x += 4) {
        seg(x, 47.4, x - 2, 53, 0.35, 0.35, METAL[21]);
      }
      rect(19, 47, 37, 2, (u, v, X, Y) => tone(METAL, v < 47.6 ? 0.95 : 0.66, X, Y));
      rect(17, 52, 37, 1, METAL[18]);
    });
    // チーズ
    part(() => {
      poly([[22, 38], [35, 33], [38.4, 37], [38.4, 47], [22, 47]], (u, v, X, Y) => tone(CHEESE, (v < 38.4 ? 0.86 : 0.64) - (v - 40) * 0.012 + (vn(u * 1.2, v * 1.2) - 0.5) * 0.12, X, Y));
      poly([[35, 37.6], [38.4, 37], [38.4, 47], [35, 47]], (u, v, X, Y) => tone(CHEESE, 0.36, X, Y));
      line(22.2, 38.2, 35, 37.6, CHEESE[27], 1);
      for (const [x, y, r] of [[27, 42, 2], [33, 44.2, 1.5], [31, 40, 0.7], [24.6, 45, 0.6]]) {
        ell(x, y, r, r, CHEESE[7]);
        ell(x + r * 0.14, y + r * 0.2, r * 0.75, r * 0.72, CHEESE[11]);
      }
    }, CHEESE[0]);
    // 燻し卵
    part(() => {
      ell(46, 41, 6.4, 7.6, (u, v, X, Y, nx, ny, nz) => tone(EGG, light(nx, ny, nz) * 0.74 + 0.12 + (vn(u * 0.7, v * 0.7) - 0.5) * 0.2 + (h2(X, Y) > 0.94 ? -0.12 : 0), X, Y));
      ell(43.4, 37, 1.2, 1.8, EGG[27], 0.5);
    }, EGG[0]);
    // 燻煙器と管
    part(() => {
      for (let i = 0; i <= 26; i++) {
        const q = i / 26;
        const x = 9 + q * 12, y = 42 - Math.sin(q * Math.PI) * 14 + q * 4;
        ell(x, y, 1.5, 1.5, i % 3 ? METAL : METAL.subarray(12));
      }
    });
    part(() => {
      rect(5, 43, 10, 17, (u, v, X, Y) => {
        const q = (u - 4.5) / 10;
        const k = q < 0.12 ? 0.3 : q < 0.34 ? 0.82 - Math.abs(q - 0.25) : 0.7 - (q - 0.34) * 0.9;
        return tone(METAL, k + (h2(X, Y >> 4) - 0.5) * 0.06, X, Y);
      });
      rect(5, 43, 10, 2, (u, v, X, Y) => tone(METAL, v < 43.4 ? 0.96 : 0.62, X, Y));
      rect(5, 57.6, 10, 1.4, METAL[6]);
      rect(6.6, 48.4, 6, 5, METAL[3]);
    });
  });
  function puff(x, y, k, f) {
    for (let j = X0(y - 4.4), e = X1(y + 4.4); j <= e; j++) {
      const v = U(j);
      for (let i = X0(x - 5.6), m = X1(x + 5.6); i <= m; i++) {
        const u = U(i), du = (u - x) / 5.4, dv = (v - y) / 4.2;
        const d = du * du + dv * dv + (vn(u * 0.7 + k * 7, v * 0.7 - f * 0.11) - 0.5) * 0.8;
        if (d > 1) continue;
        if (d > 0.66 && (((i >> 1) + (j >> 1)) & 1)) continue;
        TG[j * size + i] = tone(SMOKE, 0.74 - dv * 0.34 - du * 0.14 + (vn(u * 0.9, v * 0.9 + k) - 0.5) * 0.3, i, j);
      }
    }
  }

  function scene(f, t) {
    const lift = f < 24 ? 0 : f < 32 ? (f - 24) : f < 40 ? 8 : 8 - (f - 40);
    const fill = f < 24 ? 0.3 + f / 34 : f < 40 ? 1 - (f - 24) / 18 : 0.12 + (f - 40) / 45;
    stamp(base);
    const P = [[24, 45], [50, 44], [36, 42], [28, 33], [45, 31], [36, 25], [23, 39], [53, 37]];
    const n = Math.round(Math.min(1, fill) * P.length);
    for (let k = 0; k < n; k++) {
      const [x, y] = P[k], a = t * TAU * 3 + k * 1.7;
      puff(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.4, k, f);
    }
    // ガラス蓋
    const top = 50 - lift;
    let p = null;
    for (let a = Math.PI; a <= TAU + 0.001; a += Math.PI / 48) {
      const q = [37 + Math.cos(a) * 22, top + Math.sin(a) * 32];
      if (p) {
        line(p[0], p[1], q[0], q[1], a < 4.3 ? GLASS[3] : GLASS[1], 2);
        line(37 + (p[0] - 37) * 0.952, top + (p[1] - top) * 0.966, 37 + (q[0] - 37) * 0.952, top + (q[1] - top) * 0.966, GLASS[2], 1);
      }
      p = q;
    }
    rect(15, top, 45, 1.8, (u, v, X, Y) => v < top + 0.3 ? GLASS[u < 40 ? 3 : 2] : GLASS[1]);
    line(15.4, top + 1.4, 59, top + 1.4, GLASS[0], 1);
    for (let a = 3.45; a < 4.25; a += 0.02) {
      dot(37 + Math.cos(a) * 18, top + Math.sin(a) * 27, GLASS[4], 0, a > 3.6 && a < 4.1 ? 3 : 2);
    }
    ray(55, top - 13, 56.2, top - 6, GLASS[4], 2);
    ray(56.6, top - 4, 56.8, top - 2.6, GLASS[4], 2);
    part(() => {
      ell(37, top - 34, 4.6, 3.6, (u, v, X, Y, nx, ny, nz) => tone(WOOD, light(nx, ny, nz) * 0.9 + 0.08 + (vn(u * 0.5, v * 2.4) - 0.5) * 0.2, X, Y));
      rect(35, top - 32, 5, 2, (u, v, X, Y) => tone(METAL, 0.9 - (u - 35) * 0.1, X, Y));
    });
    // 炉の火
    rect(7, 49, 5, 4, (u, v, X, Y) => tone(FIRE, 0.5 + (v - 50) * 0.16 + (vn(u * 1.3, v * 1.3 + f * 0.7) - 0.5) * 0.9, X, Y));
    for (let x = 8; x <= 10; x += 2) line(x, 48.6, x, 52.6, METAL[4], 1);
    dot(8.4, 56, f % 8 < 4 ? FIRE[27] : FIRE[20], 0, 3);
    // ふたから逃げる煙
    if (lift > 2) {
      for (let k = 0; k < 6; k++) {
        const d = (f + k * 5) % 16, s = k % 2 ? 1 : -1;
        const x = 37 + s * (23 + d * 0.2), y = top - d * 1.3 - (k % 3) * 3;
        part(() => {
          const r = 3.4 - d * 0.14;
          ell(x, y, r, r * 0.88, SMOKE.subarray(6));
          ell(x - s * 1.6, y + 1.4, r * 0.6, r * 0.55, SMOKE.subarray(6));
        }, SMOKE[1]);
      }
    }
  }
  function dotIn(u, v, c) { ell(u, v, 0.2, 0.2, c); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return tabletop_smoker_hi;
},
function(){
const sugarcane_juice_hi = (() => {
  // サトウキビジュース　12fps・48コマ
  const S = 74, M = 3, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const RED = ramp("4c0c1c 701828 8c2030 a82c34 c03a3c d84840 e86050 f47c60 ffa890");
  const CANE = ramp("2c4c14 3c6420 5c8c28 74a430 88b838 a0cc48 b8dc58 d0e870 e4f490");
  const METAL = ramp("2c3454 4c5474 545c80 6c789c 8490b0 98a4c4 b8c4e0 d4dcf0 eef4ff ffffff");
  const JUICE = ramp("5c7c28 74983c 8cb848 a8d840 c0e468 d0ec84 e0f49c f4ffc8");
  const GLASS = ramp("78a8a0 a8d4d4 cceef4 eefcff ffffff");
  const WOOD = ramp("3c2014 5c3420 8c5430 a86c40 c88c50 e0ac70 f0c088");
  const PINK = ramp("a82048 d83c64 ff6888 ffa0b4 ffd0d8");
  const stalks = bake(() => {
    [[7, 9, 11, 61], [15, 17, 13, 61]].forEach(([x0, y0, x1, y1], k) => {
      part(() => {
        seg(x0, y0, x1, y1, 2.6, 3, (u, v, X, Y, nx, ny, nz) => {
          const node = ((v + k * 4) % 10 + 10) % 10;
          let q = light(nx, ny, nz) * 0.78 + 0.1 + (vn(u * 3.2, v * 0.35) - 0.5) * 0.22;
          if (node < 0.7) q = 0.1 + Math.max(0, -nx) * 0.2;
          else if (node < 1.7) q += 0.32;
          else if (node > 9.2) q -= 0.14;
          return tone(CANE, q, X, Y);
        });
        for (let y = 12 + (k ? 2 : 6); y < 60; y += 10) {
          const q = (y - y0) / (y1 - y0);
          if (q > 0) ell(x0 + (x1 - x0) * q + (k ? 1 : -1), y - k * 4 + 2, 0.45, 0.75, CANE[25]);
        }
      });
      part(() => {
        for (const [ex, ey, r, c] of [[x0 + 5 - k * 2, y0 - 4, 1.6, 0.66], [x0 - 3, y0 - 5, 1.4, 0.88]]) {
          seg(x0, y0, ex, ey, r, 0.3, (u, v, X, Y, nx, ny, nz) => tone(CANE, c + (ny - nx) * -0.16, X, Y));
          line(x0, y0, x0 + (ex - x0) * 0.9, y0 + (ey - y0) * 0.9, CANE[23], 1);
        }
      });
    });
  });
  const press = bake(() => {
    part(() => {
      const red = (u, v, X, Y) => tone(RED, 0.6 + (h2(X >> 1, Y >> 1) - 0.5) * 0.08 - (u - 42) * 0.004, X, Y);
      rect(28, 9, 5, 43, (u, v, X, Y) => tone(RED, u < 28.4 ? 0.88 : u > 31.4 ? 0.34 : 0.62, X, Y));
      rect(52, 9, 5, 43, (u, v, X, Y) => tone(RED, u < 52.6 ? 0.66 : u > 55.4 ? 0.2 : 0.44, X, Y));
      rect(26, 8, 33, 4, (u, v, X, Y) => tone(RED, v < 8.6 ? 0.96 : v > 10.6 ? 0.3 : 0.62, X, Y));
      rect(30, 49, 28, 4, (u, v, X, Y) => tone(RED, v < 49.6 ? 0.9 : v > 51.8 ? 0.2 : 0.5, X, Y));
      rect(32, 53, 4, 10, red);
      rect(51, 53, 4, 10, (u, v, X, Y) => tone(RED, 0.3, X, Y));
      rect(29, 61, 10, 2, (u, v, X, Y) => tone(RED, v < 61.4 ? 0.5 : 0.14, X, Y));
      rect(48, 61, 10, 2, (u, v, X, Y) => tone(RED, v < 61.4 ? 0.5 : 0.14, X, Y));
      for (const [x, y] of [[30, 10], [54.4, 10], [30, 50.6], [54.4, 50.6]]) {
        ell(x, y, 1, 1, METAL);
        ell(x - 0.3, y - 0.3, 0.25, 0.25, hex("#ffffff"));
      }
    });
  });
  function roller(cy, d, off) {
    part(() => {
      rect(33, cy - 7, 19, 15, (u, v, X, Y) => {
        const q = (v - cy + 7.5) / 15;
        let k = 0.95 - Math.abs(q - 0.2) * 1.15;
        const s = (((v - cy + d * off) % 3.6) + 3.6) % 3.6;
        if (s < 0.75) k -= 0.26; else if (s < 1.3) k += 0.12;
        return tone(METAL, k, X, Y);
      });
      for (const x of [33, 50]) rect(x, cy - 7, 2, 15, (u, v, X, Y) => tone(METAL, 0.54 - Math.abs((v - cy + 4) / 15) * 0.6, X, Y));
    });
  }

  function scene(f, t) {
    const turn = t * TAU * 3, off = f * 0.45;
    stamp(stalks);
    stamp(press);
    roller(19, 1, off);
    roller(34, -1, off);
    // 搾られる茎
    part(() => {
      rect(22, 24, 24, 6, (u, v, X, Y) => {
        const node = (((u - f * 0.5) % 8) + 8) % 8;
        const q = (v - 23.5) / 6;
        let k = 0.94 - Math.abs(q - 0.24) * 0.9 + (vn((u - f * 0.5) * 0.4, v * 2.8) - 0.5) * 0.2;
        if (node < 0.8) k = 0.1; else if (node < 1.8) k += 0.3;
        return tone(CANE, k, X, Y);
      });
      ell(22, 26.5, 2, 3.1, CANE[23]);
      ell(22, 26.5, 1.3, 2.2, hex("#f4f8c8"));
      for (const [x, y] of [[21.6, 25.4], [22.4, 26.4], [21.8, 27.6], [22.6, 28]]) dotIn(x, y, CANE[17]);
    });
    // 手回しハンドル
    const hx = 58 + Math.cos(turn) * 3, hy = 26 + Math.sin(turn) * 11;
    part(() => {
      seg(55, 26, hx, hy, 1.6, 1.6, METAL.subarray(4));
      ell(55, 26, 3.4, 3.4, METAL);
      ell(55, 26, 1.2, 1.2, METAL[5]);
      ell(hx + 1, hy, 3, 3, (u, v, X, Y, nx, ny, nz) => tone(WOOD, light(nx, ny, nz) * 0.86 + 0.08 + (vn(u * 0.5, v * 2.4) - 0.5) * 0.2, X, Y));
      ell(hx + 0.1, hy - 1.1, 0.6, 0.45, hex("#fff0d0"));
    });
    // 受け皿
    part(() => {
      poly([[31, 40], [47, 40], [41, 45], [33, 45]], (u, v, X, Y) => tone(METAL, 0.78 - (u - 32) * 0.022 - (v - 40) * 0.03, X, Y));
      line(31, 39.8, 47, 39.8, METAL[27], 2);
      seg(34, 44, 30, 46, 1.4, 1.4, METAL);
    });
    // コップと搾り汁
    part(() => {
      poly([[20, 46], [42, 46], [39.2, 62.4], [38, 63.4], [24, 63.4], [22.8, 62.4]], (u, v, X, Y) => {
        const q = (u - 20) / 22;
        const surf = 49.4 + Math.sin(u * 0.7 + f * TAU / 8) * 0.35;
        if (v < surf) return tone(GLASS, q < 0.14 ? 0.95 : q > 0.82 ? 0.35 : 0.68, X, Y);
        let k = 0.78 - q * 0.52 + (v - 56) * -0.008;
        if (v < surf + 1.4) k = 1;
        if (q < 0.07 || q > 0.93) k -= 0.2;
        if (v > 61.6) return tone(GLASS, 0.6 - q * 0.4, X, Y);
        return tone(JUICE, k, X, Y);
      });
      rect(19, 45, 25, 1.8, (u, v, X, Y) => tone(GLASS, v < 45.4 ? 1 : 0.6, X, Y));
      line(23, 51, 24.6, 60.6, hex("#ffffff"), 2);
      line(38.6, 52, 37.6, 58, JUICE[25], 1);
      for (const [x, y, r] of [[32, 56, 2.6], [35.4, 53, 0.9], [29, 59.6, 0.8]]) {
        ell(x, y, r, r, JUICE[25]);
        ell(x + 0.2, y + 0.3, r * 0.68, r * 0.68, JUICE[19]);
        ell(x - r * 0.3, y - r * 0.36, r * 0.2, r * 0.2, hex("#ffffff"));
      }
    }, hex("#3c6448"));
    const dr = f % 8;
    for (let k = 0; k < 2; k++) {
      const y = 45 + ((dr + k * 4) % 8) * 0.7;
      if (y < 49) {
        ell(30.5, y + 0.6, 0.6, 0.8, JUICE[19]);
        line(30.5, y - 0.8, 30.5, y + 0.2, JUICE[27], 1);
      }
    }
    ell(30.5, 45.2, 0.9, 0.5, JUICE[20]);
    dot(29, 49 + (dr > 4 ? 1 : 0), hex("#ffffff"), 0, 3);
    dot(32.4, 48.4 + (dr > 4 ? 0 : 1), hex("#ffffff"), 0, 2);
    // ストロー
    part(() => {
      seg(38, 52, 45, 41, 0.9, 0.9, (u, v, X, Y, nx, ny) => {
        const s = (((u - v) % 3) + 3) % 3;
        return tone(PINK, (s < 1 ? 0.92 : 0.5) - (nx + ny) * 0.18, X, Y);
      });
    });
    spark(46, 58, f % 24 < 12 ? 2 : 1.2, hex("#c0e468"));
  }
  function dotIn(u, v, c) { ell(u, v, 0.1, 0.1, c); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return sugarcane_juice_hi;
},
function(){
const tsumami_zaiku_hi = (() => {
  // つまみ細工の髪飾り　12fps・48コマ
  const S = 70, M = 1, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const PINK = ["b83c70", "e86c98", "ff98b8", "ffc4d8", "fff0f4"].map(h => hex("#" + h));
  const PINKR = ramp("7c2048 98305c b83c70 d05484 e86c98 f882a8 ff98b8 ffaec8 ffc4d8 ffdce8 fff0f4 ffffff");
  const CRIMR = ramp("480418 6c0c28 8c1230 a81834 c02038 d82c40 e8444c f45c5c ff7c6c ffa494 ffc8b8");
  const GOLD = ramp("6c3c00 a86c08 c88c14 e0a420 f4bc30 ffd448 ffe878 fff4a0 fffce0");
  const LEAF = ramp("0c3020 14482c 24703c 3c9c60 54b874 74d090 90e0a0 c0f4c8");
  // つまみ布の花弁
  function flower(cx, cy, n, len, wid, r, rot, core) {
    for (let k = 0; k < n; k++) {
      const a = rot + k * TAU / n, ca = Math.cos(a), sa = Math.sin(a);
      part(() => {
        const at = (l, w) => [cx + ca * l - sa * w, cy + sa * l + ca * w];
        const lit = -ca * 0.5 - sa * 0.7;
        const tip = r === 0 ? PINKR : CRIMR;
        poly([at(0, -1), at(len * 0.35, -wid * 0.65), at(len * 0.6, -wid), at(len * 0.9, -wid * 0.75), at(len + 1, 0), at(len * 0.9, wid * 0.75), at(len * 0.6, wid), at(len * 0.35, wid * 0.65), at(0, 1)], (u, v, X, Y) => {
          const l = ((u - cx) * ca + (v - cy) * sa) / len, w = (-(u - cx) * sa + (v - cy) * ca) / wid;
          let q = 0.5 + lit * 0.2 + (l - 0.55) * 0.3;
          // 折り山と布目
          const aw = Math.abs(w);
          if (aw < 0.13 && l > 0.3) q -= 0.26;
          else if (aw < 0.5 && l > 0.3) q += 0.2 - aw * 0.3;
          if (aw > 0.74) q -= 0.08;
          if (l > 0.93) q += 0.18;
          if (l < 0.3) q -= 0.18;
          q += ((((X + Y) >> 1) & 1) ? 0.045 : -0.045);
          return tone(tip, q, X, Y);
        });
        const s = at(len * 0.56, -wid * 0.5), e = at(len * 0.86, -wid * 0.4);
        line(s[0], s[1], e[0], e[1], tip[tip.length - 2], 1);
      }, r === 0 ? PINKR[1] : CRIMR[1]);
    }
    part(() => {
      ell(cx, cy, core, core, (u, v, X, Y, nx, ny, nz) => tone(GOLD, light(nx, ny, nz) * 0.7 + 0.08, X, Y));
      const m = core > 4 ? 9 : 6;
      for (let k = 0; k < m; k++) {
        const x = cx + Math.cos(k * TAU / m) * core * 0.6, y = cy + Math.sin(k * TAU / m) * core * 0.6;
        ell(x + 0.2, y + 0.3, core * 0.16, core * 0.16, GOLD[6]);
        ell(x, y, core * 0.16, core * 0.16, GOLD[25]);
      }
      ell(cx, cy, core * 0.26, core * 0.26, GOLD[23]);
    }, GOLD[1]);
  }
  const top = bake(() => {
    part(() => {
      seg(30, 24, 62, 8, 1.6, 0.8, GOLD);
      line(46, 15.2, 61, 7.6, GOLD[26], 1);
      ell(61, 8, 2.6, 2.6, GOLD);
      ell(60.2, 7.2, 0.7, 0.7, hex("#ffffff"));
    });
    for (const [x, y, a] of [[10, 12, -2.5], [46, 37, 0.7], [11, 35, 2.5]]) {
      part(() => {
        const ca = Math.cos(a), sa = Math.sin(a);
        poly([[x - ca * 7, y - sa * 7], [x - ca * 2 - sa * 3.8, y - sa * 2 + ca * 3.8], [x + ca * 3 - sa * 2.8, y + sa * 3 + ca * 2.8], [x + ca * 7.6, y + sa * 7.6], [x + ca * 3 + sa * 2.8, y + sa * 3 - ca * 2.8], [x - ca * 2 + sa * 3.8, y - sa * 2 - ca * 3.8]], (u, v, X, Y) => {
          const p = (u - x) * ca + (v - y) * sa, q = -(u - x) * sa + (v - y) * ca;
          let k = q < 0 ? 0.66 : 0.42;
          if (Math.abs((p - Math.abs(q) * 0.9) % 2.4) < 0.4) k -= 0.14;
          return tone(LEAF, k + (((X + Y) >> 1) & 1 ? 0.04 : -0.04), X, Y);
        });
        line(x - ca * 5, y - sa * 5, x + ca * 5, y + sa * 5, LEAF[24], 1);
      }, LEAF[2]);
    }
  });
  const blooms = bake(() => {
    flower(48, 27, 8, 11, 4.2, 1, 0.4, 3);
    flower(25, 24, 8, 17, 6.4, 0, 0.05, 5);
    flower(25, 24, 6, 9, 4, 1, 0.5, 3.4);
    flower(44, 13, 5, 8, 3.8, 0, -0.3, 2.4);
  });

  function scene(f, t) {
    stamp(top);
    // 下がり房
    [[18, 5, 0], [27, 4, 1], [37, 5, 2]].forEach(([x, n, k]) => {
      const sway = d => Math.sin(t * TAU * 2 - d * 0.55 + k * 0.8) * d * 0.55;
      const y0 = 34 + (k === 1 ? 4 : 0);
      line(x, y0 - 6, x + sway(n + 1), y0 + (n + 1) * 4.4, GOLD[5], 1);
      for (let d = 1; d <= n; d++) {
        const xx = x + sway(d), y = y0 + d * 4.4;
        part(() => {
          poly([[xx, y - 3.1], [xx + 2.2, y - 1.2], [xx + 3.1, y + 0.4], [xx, y + 2.7], [xx - 3.1, y + 0.4], [xx - 2.2, y - 1.2]], (u, v, X, Y) => {
            const du = u - xx;
            let q = du < 0 ? (d % 2 ? 0.6 : 0.9) : (d % 2 ? 0.4 : 0.72);
            if (Math.abs(du) < 0.35) q -= 0.2;
            q += (y - v) * 0.04 + (((X + Y) >> 1) & 1 ? 0.04 : -0.04);
            return tone(PINKR, q, X, Y);
          });
          line(xx - 1.8, y - 0.6, xx - 0.6, y - 1.8, PINK[4], 1);
        }, PINKR[1]);
      }
      const xe = x + sway(n + 1), ye = y0 + (n + 1) * 4.4;
      part(() => {
        ell(xe, ye, 2.2, 2.6, GOLD);
        line(xe - 2, ye + 0.7, xe + 2, ye + 0.7, GOLD[5], 1);
        ell(xe, ye + 2.2, 0.7, 0.6, GOLD[3]);
        ell(xe - 0.8, ye - 1, 0.55, 0.6, hex("#ffffff"));
      }, GOLD[0]);
      if ((Math.floor(f / 4) + k) % 3 === 0) spark(xe + 3, ye - 1, 1.2, hex("#ffe466"));
    });
    stamp(blooms);
    const g1 = Math.floor(f / 8) % 6;
    const spots = [[20, 12], [53, 22], [44, 9], [12, 28], [30, 19], [55, 34]];
    spark(spots[g1][0], spots[g1][1], (f % 8) < 4 ? 2.2 : 1.2, hex("#fff4c0"));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return tsumami_zaiku_hi;
},
function(){
const kairanban_hi = (() => {
  // 回覧板　12fps・48コマ
  const S = 72, M = 2, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const BOARD = ramp("0c3c20 1c6438 287c48 35945a 4cac68 6ccc80 9ce8a8");
  const PAPER = ramp("b0b0c8 d0d0e4 e4e4f0 f4f3ee fdfcf6 ffffff");
  const STEEL = ramp("34405c 545c80 6c789c 8490b0 a4b0d0 c4d0e8 e8f0ff ffffff");
  const SEAL = ramp("8c1020 b81c30 e0283c f4545c ff8c8c");
  const INK = [hex("#5c6888"), hex("#a8b0c8"), hex("#8890ac"), hex("#c0c6d8")];
  const board = bake(() => {
    part(() => {
      poly([[12, 8], [56, 8], [58, 10], [58, 61], [56, 63], [12, 63], [10, 61], [10, 10]], (u, v, X, Y) => {
        let k = 0.56 - (u + v - 68) * 0.003 + (((X + 2 * Y) & 3) === 0 ? 0.07 : 0) + (h2(X >> 1, Y >> 1) - 0.5) * 0.12;
        if (u < 11.2 || v < 9.2) k = 0.86;
        else if (u > 56.6 || v > 61.6) k = 0.16;
        return tone(BOARD, k, X, Y);
      });
      for (const [x, y] of [[12, 10.4], [56, 10.4], [12, 60.6], [56, 60.6]]) ell(x, y, 0.8, 0.8, STEEL);
    });
    part(() => {
      rect(15, 16, 39, 45, PAPER[4]);
      for (let y = 58; y < 61; y += 1.1) line(15, y, 53.4, y, PAPER[0], 1);
    }, BOARD[3]);
  });
  function stampMark(x, y, pop) {
    const cx = x + 5.5, cy = y + 5;
    ell(cx, cy, 4.2 + pop * 0.6, 4.2 + pop * 0.4, (u, v, X, Y, nx, ny) => tone(SEAL, 0.5 + (vn(u * 1.6, v * 1.6) - 0.5) * 0.5 - ny * 0.1, X, Y));
    ell(cx, cy, 3.2 + pop * 0.6, 3.2 + pop * 0.4, hex("#fff0ec"));
    const c = SEAL[12];
    line(cx - 1.6, cy - 1.2, cx + 1.6, cy - 1.2, c, 2);
    line(cx, cy - 2.2, cx, cy + 2, c, 2);
    line(cx - 1.2, cy + 0.4, cx + 1.2, cy + 0.4, c, 1);
    line(cx - 1.8, cy + 2, cx + 1.8, cy + 2, c, 2);
  }
  const paper = bake(() => {
    part(() => {
      rect(14, 14, 39, 45, (u, v, X, Y) => tone(PAPER, 0.84 - (u > 50 ? (u - 50) * 0.14 : 0) - (v > 55 ? (v - 55) * 0.05 : 0) + (h2(X, Y) > 0.9 ? -0.08 : 0), X, Y));
      // 見出しと本文の線
      rect(18, 19, 24, 3, (u, v) => (v < 19 ? INK[2] : INK[0]));
      for (let y = 25; y <= 33; y += 4) line(18, y, y === 33 ? 37.6 : 48.6, y, INK[1], 2);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
        const x = 16 + c * 12, y = 37 + r * 10;
        line(x, y, x + 11, y, INK[2], 1);
        line(x, y + 10, x + 11, y + 10, INK[2], 1);
        line(x, y, x, y + 10, INK[2], 1);
        line(x + 11, y, x + 11, y + 10, INK[2], 1);
      }
    }, INK[0]);
  });
  const clip = bake(() => {
    part(() => {
      rect(22, 7, 24, 9, (u, v, X, Y) => {
        let k = 0.74 - (v - 7) * 0.035 + (vn(u * 0.3, v * 3) - 0.5) * 0.2;
        if (v < 8.4) k = 0.98;
        if (v > 12.8) k = 0.34;
        return tone(STEEL, k, X, Y);
      });
      ell(34, 7, 6, 4, STEEL);
      ell(34, 6, 2.2, 1.8, STEEL[3]);
      ell(34, 6.6, 1.4, 1.1, STEEL[1]);
      for (const x of [26, 42]) {
        ell(x, 11.5, 1.3, 1.3, STEEL[5]);
        ell(x - 0.3, 11.2, 0.6, 0.6, STEEL[20]);
      }
      line(23, 8.6, 28, 8.6, hex("#ffffff"), 1);
    });
  });

  function scene(f, t) {
    const count = f < 36 ? 1 + Math.floor(f / 6) : 0;
    const flip = f < 36 ? 0 : (f - 35) / 13;
    stamp(board);
    stamp(paper);
    for (let i = 0; i < count; i++) stampMark(16 + (i % 3) * 12, 37 + Math.floor(i / 3) * 10, i === count - 1 && f % 6 < 2 ? 1 : 0);
    if (flip > 0) {
      const h = 45 * (1 - flip);
      if (h > 1) {
        const curl = Math.sin(flip * Math.PI) * 7;
        part(() => {
          poly([[14, 14], [53, 14], [53 + curl * 0.6, 14 + h], [14 - curl * 0.3, 14 + h - curl * 0.6]], (u, v, X, Y) => {
            const edge = 14 + h - curl * 0.6 * (1 - (u - 14) / 39);
            let k = 0.66 + (u - 20) * 0.004 - Math.max(0, v - edge + 7) * 0.075;
            return tone(PAPER, k, X, Y);
          });
          for (let y = 20; y < 14 + h - 8; y += 4) line(19, y, 46, y, INK[3], 2);
          seg(14 - curl * 0.3, 14 + h - curl * 0.6, 53 + curl * 0.6, 14 + h, 1.6, 1.6, (u, v, X, Y, nx, ny) => tone(PAPER, 0.8 - ny * 0.34, X, Y));
        }, INK[0]);
      }
    }
    stamp(clip);
    if (count > 0 && f % 6 < 3) {
      const i = count - 1, x = 16 + (i % 3) * 12, y = 37 + Math.floor(i / 3) * 10;
      spark(x + 10, y + 1, 2.2, hex("#ffd838"));
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return kairanban_hi;
},
function(){
const boxing_gong_hi = (() => {
  // 試合開始のゴング　12fps・48コマ
  const S = 76, M = 4, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const BRASS = ramp("482404 6c3c08 8c5409 a46810 c08418 d89c20 ecb42c f8c838 ffdc58 ffe878 fff4a8 fffbd0 ffffff");
  const RED = ramp("500812 7c1020 98182a b8222c c82c34 e03c40 f05450 ff8070");
  const WOOD = ramp("4c2410 6c3818 8c5430 a86c40 c8844c e0a068 f4c088 ffd8a8");
  const IRON = ramp("1c2038 343c5c 4a5474 646c8c 848cac a4acc8 d0d8ec");
  const R = 0.62;
  const stand = bake(() => {
    part(() => {
      rect(25, 44, 8, 13, (u, v, X, Y) => {
        const q = (u - 24.5) / 8;
        return tone(RED, q < 0.3 ? 0.9 - Math.abs(q - 0.18) : 0.68 - (q - 0.3) * 0.66, X, Y);
      });
      poly([[13, 56], [45, 56], [50, 63], [8, 63]], (u, v, X, Y) => {
        let k = 0.54 - (u - 29) * 0.008 + (vn(u * 0.3, v * 2.6) - 0.5) * 0.2;
        if (v < 57.6) k = 0.86; else if (v > 61.4) k = 0.14;
        return tone(RED, k, X, Y);
      });
      rect(21, 53, 16, 3, (u, v, X, Y) => tone(BRASS, (v < 53.4 ? 0.86 : v > 54.8 ? 0.34 : 0.6) - (u - 25) * 0.012, X, Y));
      for (const x of [14, 29, 44]) { ell(x, 59.6, 1, 1, BRASS); ell(x - 0.3, 59.3, 0.3, 0.3, hex("#ffffff")); }
    });
  });
  // 打ち出し真鍮の鐘
  const bell = bake(() => {
    const cx = 29, cy = 27;
    part(() => {
      ell(cx, cy, 22, 22, (u, v, X, Y, nx, ny, nz) => {
        const r = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
        const dir = -(nx * 0.62 + ny * 0.78);
        let k;
        if (r > 0.95) k = 0.3 + dir * 0.34;
        else if (r > 0.84) k = 0.56 + dir * 0.28;
        else {
          // 同心円の削り跡と放射状の照り
          const groove = vn(r * 46, 2.5);
          const sheen = Math.pow(Math.abs(Math.cos(a + 2.25)), 6);
          k = 0.46 + dir * r * 0.24 + sheen * 0.24 * (0.3 + r) + (groove - 0.5) * 0.18;
          if (r > 0.79) k = 0.36 - dir * 0.34;
          if (vn(u * 0.8, v * 0.8) > 0.76) k += 0.06;
        }
        return tone(BRASS, k, X, Y);
      });
      ell(cx, cy, 13.4, 13.4, (u, v, X, Y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        if (r < 0.86) return 0;
        const dir = -(nx * 0.62 + ny * 0.78);
        return tone(BRASS, r > 0.93 ? 0.56 + dir * 0.4 : 0.56 - dir * 0.4, X, Y);
      });
    });
    part(() => {
      ell(cx, cy, 6.5, 6.5, (u, v, X, Y, nx, ny, nz) => tone(BRASS, light(nx, ny, nz) * 0.86 + 0.06 + (nx * 0.6 + ny * 0.8 > 0.72 ? 0.16 : 0), X, Y));
    }, BRASS[2]);
    ell(cx - 2.4, cy - 2.8, 1.5, 1, hex("#ffffff"), -0.7);
    ell(cx - 13, cy - 8.4, 0.8, 2.2, BRASS[27], 0.55);
    ell(cx - 9.6, cy - 12.6, 0.9, 0.9, hex("#ffffff"));
    for (let k = 0; k < 4; k++) {
      const a = 0.78 + k * TAU / 4, x = cx + Math.cos(a) * 19.5, y = cy + Math.sin(a) * 19.5;
      part(() => {
        ell(x, y, 1.6, 1.6, BRASS.subarray(5));
        ell(x - 0.45, y - 0.45, 0.4, 0.4, hex("#ffffff"));
      }, BRASS[1]);
    }
  });

  function scene(f, t) {
    const h = f % 24;
    const since = h >= 8 ? h - 8 : h + 16;
    const vib = since < 10 ? [2, -2, 1, -1, 1, -1, 1, 0, 0, 0][since] : 0;
    stamp(stand);
    stamp(bell, vib, 0);
    const cx = 29 + vib, cy = 27;
    // 槌
    const open = h >= 4 && h < 8 ? 1 - (h - 3) / 5 : h === 8 || h === 9 ? 0 : h > 9 ? Math.min(1, (h - 9) / 5) : 1;
    const hx = 45 + open * 9 + vib * 0.3, hy = 37 + open * 3;
    part(() => {
      const ex = hx + 7 + (1 - open) * 4, ey = hy + 18 - open * 2;
      seg(hx, hy, ex, ey, 1.8, 2.2, (u, v, X, Y, nx, ny, nz) => tone(WOOD, light(nx, ny, nz) * 0.74 + 0.18 + (vn((u - hx) * 2.4 - (v - hy) * 1.1, 4) - 0.5) * 0.3, X, Y));
      line(hx + 1, hy + 2, ex + 0.2, ey - 1, WOOD[24], 1);
      for (let i = 0; i < 4; i++) {
        const q = 0.66 + i * 0.09, x = hx + (ex - hx) * q, y = hy + (ey - hy) * q;
        line(x - 1.8, y + 1, x + 1.8, y - 0.6, RED[16], 2);
      }
    });
    part(() => {
      seg(hx - 4, hy + 1, hx + 4, hy - 2, 4.2, 4.2, (u, v, X, Y, nx, ny, nz) => tone(IRON, light(nx, ny, nz) * 0.95 + (vn(u * 1.3, v * 1.3) - 0.5) * 0.12, X, Y));
      ell(hx - 4, hy + 1, 2.4, 3.6, (u, v, X, Y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        return tone(WOOD, 0.7 - nx * 0.14 - ny * 0.2 - ((r * 3.4) % 1 < 0.26 ? 0.22 : 0), X, Y);
      }, -0.36);
      line(hx + 2.4, hy - 5.2, hx + 5.4, hy + 1.8, BRASS[22], 2);
    });
    if (since < 3) spark(43 + vib, 36, 5 - since, hex("#fff060"));
    // 広がる音の輪
    if (since < 14) {
      for (let k = 0; k < 2; k++) {
        const r = 24 + since * 0.8 - k * 4;
        if (r < 24) continue;
        const col = hex(k ? "#f8c838" : "#ff8c20");
        for (let a = -0.55; a <= 0.55; a += 0.022) {
          const w = Math.abs(a) < 0.4 ? (since < 7 ? 3 : 2) : 1;
          for (const base of [Math.PI, -1.15]) dot(cx + Math.cos(base + a) * r, cy + Math.sin(base + a) * r, col, 1, w);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return boxing_gong_hi;
},
function(){
const pinch_hanger_hi = (() => {
  // ピンチハンガー　12fps・48コマ
  const S = 76, M = 4, N = 48;
  const size = 164, Z = size / S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(size * size), scratch = new Uint32Array(size * size);
  let TG = fb, bx0 = size, by0 = size, bx1 = -1, by1 = -1;
  const later = [];

  function rgb(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, u = (a >> 16) & 255;
    return rgb(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, u + (((b >> 16) & 255) - u) * t + 0.5);
  }
  // 暗い順の色並びから多段階の階調を作る
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h)), n = 28, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0);
      r[i] = mix(src[k], src[k + 1], f - k);
    }
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, X, Y) {
    const k = Math.floor((v + (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05) * (r.length - 1) + 0.5);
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
  // 光源は左上
  function light(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.76 + 0.24, 0, 1); }

  function X0(u) { return Math.max(1, Math.ceil((u + M + 0.5) * Z - 0.5)); }
  function X1(u) { return Math.min(size - 2, Math.floor((u + M + 0.5) * Z - 0.5)); }
  function U(X) { return (X + 0.5) / Z - M - 0.5; }
  function PX(u) { return Math.floor((u + M + 0.5) * Z); }
  function grow(a, b, c, d) { if (a < bx0) bx0 = a; if (b < by0) by0 = b; if (c > bx1) bx1 = c; if (d > by1) by1 = d; }
  // s は 色 / 階調 / 関数(u,v,X,Y,nx,ny,nz) のいずれか
  function shade(X, Y, s, u, v, nx, ny, nz) {
    const c = typeof s === "number" ? s : typeof s === "function" ? s(u, v, X, Y, nx, ny, nz) : tone(s, light(nx, ny, nz), X, Y);
    if (c) TG[Y * size + X] = c;
  }
  function ell(cx, cy, rx, ry, s, ang) {
    rx += 0.35; ry += 0.35;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const a = X0(cx - (R || rx)), b = X0(cy - (R || ry)), c = X1(cx + (R || rx)), d = X1(cy + (R || ry));
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), du = u - cx, dv = v - cy;
        const p = (du * ca + dv * sa) / rx, q = (dv * ca - du * sa) / ry, e = p * p + q * q;
        if (e > 1) continue;
        shade(X, Y, s, u, v, p * ca - q * sa, p * sa + q * ca, Math.sqrt(1 - e));
      }
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, s) {
    const q0 = r0 + 0.3, q1 = r1 + 0.3, R = Math.max(q0, q1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const a = X0(Math.min(x0, x1) - R), b = X0(Math.min(y0, y1) - R), c = X1(Math.max(x0, x1) + R), d = X1(Math.max(y0, y1) + R);
    if (a > c || b > d) return;
    grow(a, b, c, d);
    for (let Y = b; Y <= d; Y++) {
      const v = U(Y);
      for (let X = a; X <= c; X++) {
        const u = U(X), t = cl(((u - x0) * dx + (v - y0) * dy) / L, 0, 1);
        const ex = u - x0 - dx * t, ey = v - y0 - dy * t, r = q0 + (q1 - q0) * t, e = (ex * ex + ey * ey) / (r * r);
        if (e > 1) continue;
        shade(X, Y, s, u, v, ex / r, ey / r, Math.sqrt(1 - e));
      }
    }
  }
  function poly(p, s) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const ya = X0(b), yb = X1(d), xs = [];
    if (ya > yb) return;
    grow(X0(a), ya, X1(c), yb);
    for (let Y = ya; Y <= yb; Y++) {
      const v = U(Y) + 0.004;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const m = p[i], n = p[j];
        if ((m[1] > v) !== (n[1] > v)) xs.push((n[0] - m[0]) * (v - m[1]) / (n[1] - m[1]) + m[0]);
      }
      xs.sort((m, n) => m - n);
      const ny = ((v - b) / (d - b || 1) - 0.5) * 1.1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = X0(xs[k]), e = X1(xs[k + 1]); X <= e; X++) {
          const u = U(X), nx = ((u - a) / (c - a || 1) - 0.5) * 1.1;
          shade(X, Y, s, u, v, nx, ny, Math.sqrt(Math.max(0, 1 - (nx * nx + ny * ny) * 0.7)));
        }
      }
    }
  }
  function rect(x, y, w, h, s) { poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], s); }
  // 画素幅 w の細い線
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const ax = (x0 + M + 0.5) * Z - w / 2, ay = (y0 + M + 0.5) * Z - w / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
      if (X < 1 || Y < 1 || X + w > size - 1 || Y + w > size - 1) continue;
      grow(X, Y, X + w - 1, Y + w - 1);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) TG[(Y + j) * size + X + k] = c;
    }
  }
  function ink(c, k) { return rgb(20 + (c & 255) * k, 11 + ((c >> 8) & 255) * k * 0.9, 31 + ((c >> 16) & 255) * k); }
  // 層を重ねる。edge: 0=自動の色付き輪郭, -1=輪郭なし, 色=指定色
  function merge(dst, src, a, b, c, d, ox, oy, edge) {
    const ya = Math.max(1, b + oy - 1), yb = Math.min(size - 2, d + oy + 1);
    const xa = Math.max(1, a + ox - 1), xb = Math.min(size - 2, c + ox + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox, sy = y - oy;
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const si = sy * size + sx, i = y * size + x, v = src[si];
        if (v) dst[i] = v;
        else if (dst[i] && edge !== -1) {
          const n = src[si - 1] || src[si + 1] || src[si - size] || src[si + size];
          if (n) dst[i] = edge || ink(n, 0.32);
        }
      }
    }
  }
  function part(fn, edge) {
    const under = TG;
    TG = scratch; bx0 = size; by0 = size; bx1 = -1; by1 = -1;
    fn();
    TG = under;
    if (bx1 < 0) return;
    merge(under, scratch, bx0, by0, bx1, by1, 0, 0, edge || 0);
    for (let y = by0; y <= by1; y++) scratch.fill(0, y * size + bx0, y * size + bx1 + 1);
  }
  // 動かない部品は初期化時に一度だけ描いておく
  function bake(fn, edge) {
    const d = new Uint32Array(size * size), under = TG;
    TG = d; fn(); TG = under;
    let a = size, b = size, c = -1, e = -1;
    for (let i = 0; i < d.length; i++) {
      if (!d[i]) continue;
      const x = i % size, y = (i / size) | 0;
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y;
    }
    return { d, a, b, c, e, edge: edge || 0 };
  }
  function stamp(L, du, dv) { merge(TG, L.d, L.a, L.b, L.c, L.e, Math.round((du || 0) * Z), Math.round((dv || 0) * Z), L.edge); }
  // 以下は輪郭の後に載せる光や粒
  function pset(X, Y, c, bg) {
    if (X < 1 || Y < 1 || X > size - 2 || Y > size - 2) return;
    const i = Y * size + X;
    if (!bg || !out[i]) out[i] = c;
  }
  function dot(u, v, c, bg, w) {
    later.push(() => {
      const n = w || 2, X = Math.round((u + M + 0.5) * Z - n / 2), Y = Math.round((v + M + 0.5) * Z - n / 2);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (n < 4 || (i % (n - 1)) || (j % (n - 1))) pset(X + i, Y + j, c, bg);
    });
  }
  // 輪郭の付かない光の線（雨脚・波紋など）
  function ray(x0, y0, x1, y1, c, w, bg) {
    later.push(() => {
      const n0 = w || 1, ax = (x0 + M + 0.5) * Z - n0 / 2, ay = (y0 + M + 0.5) * Z - n0 / 2, dx = (x1 - x0) * Z, dy = (y1 - y0) * Z;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(ax + dx * i / n), Y = Math.round(ay + dy * i / n);
        for (let j = 0; j < n0; j++) for (let k = 0; k < n0; k++) pset(X + k, Y + j, c, bg);
      }
    });
  }
  function spark(u, v, r, c) {
    later.push(() => {
      const X = PX(u), Y = PX(v), L = Math.round(r * Z * 1.25) + 1, w = hex("#ffffff");
      for (let k = 1; k <= L; k++) {
        const col = k <= L * 0.45 ? w : c;
        pset(X - k, Y, col); pset(X + k, Y, col); pset(X, Y - k, col); pset(X, Y + k, col);
      }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) pset(X + i, Y + j, i && j ? c : w);
    });
  }
  function begin() { fb.fill(0); TG = fb; later.length = 0; }
  function end() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { out[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || (y > 1 ? fb[i - 2 * size] : 0);
        out[i] = n ? ink(n, 0.18) : 0;
      }
    }
    for (const fn of later) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const FRAME = ramp("14486c 1c6498 2c84c0 48a4d8 62c4f0 98dcf8 d8f6ff ffffff");
  const STEEL = ramp("54607c 8490ac c4d0e8 eef4ff ffffff");
  const CLIP = ["801c30 c82c4c f04868 ff98a8 ffd0d8", "8c5800 d89008 ffb818 ffe478 fff4c0", "0c5c2c 1c9048 34b860 84e898 c8fcd0", "3c1c70 6c3cb0 9058d8 c49cff e8d8ff", "8c3400 d85808 ff7828 ffb478 ffe0c0"].map(ramp);
  const SOCK = [
    ["981c34 c42c44 e83c54 ff7c88 ffb4b8", "d8a0a0 f0d8d0 fff0e8 ffffff"],
    ["a86000 d08808 f4a81c ffd460 ffec9c", "4c2c70 6c3c90 7c4ca8 a474cc"],
    ["1c3c8c 2c58b0 3c74d8 74a8ff b0d0ff", "b8c4e0 e0e8f8 f4f8ff ffffff"],
    ["1c6c40 2c8850 3ca468 74d898 b0f0c4", "c8b858 ece080 fff4a0 fffcd0"]
  ].map(p => p.map(ramp));
  const sockArt = SOCK.map(([main, sub], k) => (sx, sy, sway, side) => {
    // くつした（編み目つき）
    const knit = (r, base) => (u, v, X, Y, nx, ny, nz) => tone(r, base + light(nx, ny, nz) * 0.5 + (((X + ((Y >> 1) & 1)) % 3 === 0) ? -0.1 : 0.03) + (((Y & 1) === 0) ? 0.04 : 0), X, Y);
    seg(sx, sy, sx + sway * 0.6, sy + 14, 3.6, 3.4, (u, v, X, Y, nx, ny, nz) => (Math.floor((v - sy) / 2.6) % 3 === 1 ? knit(sub, 0.34) : knit(main, 0.24))(u, v, X, Y, nx, ny, nz));
    const hx = sx + sway * 0.6;
    seg(hx, sy + 14, hx + side * 5 + sway * 0.4, sy + 18, 3.8, 3, knit(main, 0.24));
    ell(hx + side * 6 + sway * 0.4, sy + 18, 2.6, 2.6, knit(sub, 0.34));
    ell(hx - side * 1, sy + 16, 2, 2, knit(sub, 0.3));
    rect(sx - 3, sy - 1, 7, 3, (u, v, X, Y) => tone(sub, (X % 3 === 0 ? 0.35 : 0.8) - (u - sx) * 0.05, X, Y));
  });

  function scene(f, t) {
    const th = 0.45 + 0.3 * Math.sin(t * TAU);
    const cx = 34, cy = 22;
    const P = (u, v) => {
      const x = u * Math.cos(th) - v * Math.sin(th), z = u * Math.sin(th) + v * Math.cos(th);
      return [cx + x * 21, cy + z * 6.5, z];
    };
    const corner = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
    const bar = (a, b) => part(() => {
      seg(a[0], a[1], b[0], b[1], 1.8, 1.8, (u, v, X, Y, nx, ny, nz) => tone(FRAME, light(nx, ny, nz) * 0.82 + 0.06, X, Y));
      line(a[0], a[1] - 0.8, b[0], b[1] - 0.8, FRAME[24], 1);
      ell(a[0], a[1], 1.9, 1.9, FRAME);
    }, FRAME[0]);
    const sock = (p, k) => {
      const sway = Math.sin(t * TAU * 2 + k * 1.4) * 2.6;
      part(() => sockArt[k](p[0], p[1] + 8, sway, k % 2 ? 1 : -1));
    };
    const clip = (p, c, k) => {
      const sway = Math.sin(t * TAU * 2 + k * 1.4) * 1.4;
      part(() => {
        line(p[0], p[1], p[0] + sway * 0.5, p[1] + 4, STEEL[14], 2);
        const x = p[0] + sway;
        seg(x, p[1] + 5, x, p[1] + 9, 1.8, 1.4, (u, v, X, Y, nx, ny, nz) => tone(c, light(nx, ny, nz) * 0.84 + 0.06, X, Y));
        line(x, p[1] + 6.6, x, p[1] + 9.8, c[1], 1);
        ell(x, p[1] + 6.4, 1.9, 0.45, STEEL);
        ell(x - 0.7, p[1] + 5, 0.3, 0.6, hex("#ffffff"));
      });
    };
    const items = [];
    [[-0.62, -1], [0.62, -1], [-0.55, 1], [0.55, 1]].forEach(([u, v], k) => { const p = P(u, v); items.push({ z: p[2], fn: () => sock(p, k) }); });
    [[0, -1], [-1, -0.35], [-1, 0.45], [1, -0.35], [1, 0.45], [0, 1], [-1, 1], [1, 1]].forEach(([u, v], k) => {
      const p = P(u, v); items.push({ z: p[2] + 0.01, fn: () => clip(p, CLIP[k % 5], k) });
    });
    // 吊りひもとフック
    part(() => { for (const c of corner) line(cx, 9, c[0], c[1], STEEL[21], 2); }, STEEL[0]);
    part(() => {
      for (let a = -Math.PI; a < 0.9; a += 0.08) ell(cx + Math.cos(a) * 3, 6.5 + Math.sin(a) * 3, 1, 1, FRAME[17]);
      for (let a = -Math.PI; a < -0.3; a += 0.06) dot(cx + Math.cos(a) * 3.3, 6.5 + Math.sin(a) * 3.3, FRAME[25], 0, 1);
      ell(cx, 10.5, 2.6, 2, FRAME.subarray(6));
    }, FRAME[0]);
    items.filter(i => i.z < 0).sort((a, b) => a.z - b.z).forEach(i => i.fn());
    for (let k = 0; k < 4; k++) if (corner[k][2] + corner[(k + 1) % 4][2] < 0) bar(corner[k], corner[(k + 1) % 4]);
    for (let k = 0; k < 4; k++) if (corner[k][2] + corner[(k + 1) % 4][2] >= 0) bar(corner[k], corner[(k + 1) % 4]);
    items.filter(i => i.z >= 0).sort((a, b) => a.z - b.z).forEach(i => i.fn());
    // 風
    const W1 = hex("#8cc8e8"), W2 = hex("#c0e4f8");
    for (let k = 0; k < 3; k++) {
      const x = 4 + (f + k * 16) % 48, y = 47 + k * 6;
      if (k !== 1 || f % 24 < 16) for (let i = 0; i < 6; i += 0.4) {
        dot(x + i, y + Math.sin(i * 0.8), i > 3.6 ? W1 : W2, 1, i > 1.2 && i < 4.8 ? 2 : 1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return pinch_hanger_hi;
}
]);
