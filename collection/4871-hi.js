window.pixelBatch("4871-hi",[
function(){
const type_triangle_hi = (() => {
  // 三すくみ相性図　12fps・48コマ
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

  const RING = ramp("8890ac b0b8d4 d0d6ea e4e8f8 f8faff ffffff");
  const WIN = ramp("a87800 e0b020 ffd848 fff090 fff8b0 ffffff");
  const BASE = [ramp("500810 701018 941620 b81c24 e83830 ff6c48 ffa878"), ramp("063018 0c4828 16783c 1e9044 28a850 5cd068 a8f090"), ramp("081c54 10307c 1c50b8 2468d0 2c7ce4 54acff a8dcff")];
  const ON = ramp("a86800 e8a800 ffd820 ffec60 fffac0");
  const OFF = ramp("545c80 6c749c 8c94b4 a8b0cc c8d0e8");
  const FIRE = ramp("c84000 e86800 ff9010 ffb020 ffd030 ffe848 fffbe0");
  const LEAF = ramp("1c6428 2c8c34 58b83c 88e048 b0f060 d8ff80 f4ffd0");
  const DROP = ramp("2c7cc8 4ca8ec 80d0ff a8e4ff c8f0ff ffffff");
  const C = [[34, 17], [50, 47], [18, 47]];
  const ARC = [0, 1, 2].map(k => {
    const a = C[k], b = C[(k + 1) % 3];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const ox = mx - 34, oy = my - 37, L = Math.hypot(ox, oy);
    const qx = mx + ox / L * 15, qy = my + oy / L * 15;
    return u => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * qx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * qy + u * u * b[1]];
  });
  const arrows = [OFF, ON].map(col => ARC.map(B => bake(() => {
    part(() => {
      const bevel = (u, v, X, Y, nx, ny, nz) => tone(col, light(nx, ny, nz) * 0.86 + 0.1, X, Y);
      let p = B(0.22);
      for (let i = 1; i <= 14; i++) { const q = B(0.22 + i * 0.033); seg(p[0], p[1], q[0], q[1], 2, 2, bevel); p = q; }
      const h = B(0.76), h0 = B(0.66);
      const dx = h[0] - h0[0], dy = h[1] - h0[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
      const tip = [h[0] + ux * 3.4, h[1] + uy * 3.4], l = [h[0] - ux * 4 - uy * 6, h[1] - uy * 4 + ux * 6], r = [h[0] - ux * 4 + uy * 6, h[1] - uy * 4 - ux * 6];
      const mid = [h[0] - ux * 2.4, h[1] - uy * 2.4];
      const litL = (-uy * -0.5 + ux * -0.7) > 0;
      poly([tip, l, mid], col[litL ? 24 : 11]);
      poly([tip, mid, r], col[litL ? 11 : 24]);
      line(l[0], l[1], tip[0], tip[1], col[27], 1);
    });
  })));
  function medal(sx, y, r, win, k) {
    part(() => {
      ell(sx, y, r, r, (u, v, X, Y, nx, ny) => {
        const d = Math.hypot(nx, ny);
        return tone(win ? WIN : RING, 0.6 - (nx * 0.5 + ny * 0.62) * d + (d > 0.93 ? -0.1 : 0), X, Y);
      });
      ell(sx, y, r - 1.8, r - 1.8, (u, v, X, Y, nx, ny, nz) => {
        const d = Math.hypot(nx, ny);
        let q = 0.56 - (nx * 0.34 + ny * 0.42) - d * d * 0.14;
        if (d > 0.88) q = 0.3 + (nx + ny) * 0.3;
        return tone(BASE[k], q + (vn(u * 1.3, v * 1.3) - 0.5) * 0.06, X, Y);
      });
      for (let a = -2.9; a < -1.9; a += 0.05) dot(sx + Math.cos(a) * (r - 3.2), y + Math.sin(a) * (r - 3.2), BASE[k][BASE[k].length - 2], 0, 1);
    });
  }
  function icon(sx, y, k, f) {
    const fl = (f % 8 < 4) ? 1 : 0;
    part(() => {
      if (k === 0) {
        poly([[sx + fl - 1, y - 9.6], [sx + 1, y - 6], [sx + 2.4, y - 3.4], [sx + 5, y - 5.6 - fl], [sx + 6.4, y - 1], [sx + 6, y + 2.6], [sx + 3.4, y + 7], [sx - 3, y + 7.2], [sx - 6, y + 2.4], [sx - 5.6, y - 0.6], [sx - 4, y - 3.6], [sx - 3, y + 0.2], [sx - 2.2, y - 4]], (u, v, X, Y) => tone(FIRE, 0.3 + (v - y + 6) * 0.03 + (vn(u * 0.9, v * 0.6 + f * 0.8) - 0.5) * 0.24, X, Y));
        poly([[sx + 0.6, y - 3.4], [sx + 2.4, y - 0.4], [sx + 4.2, y + 2.8], [sx + 2.2, y + 6.2], [sx - 2.2, y + 6.2], [sx - 3.4, y + 2.4], [sx - 1.4, y + 1.6]], (u, v, X, Y) => tone(FIRE, 0.82 + (v - y) * 0.015, X, Y));
        ell(sx, y + 4, 1.8, 2.2, FIRE[27]);
      } else if (k === 1) {
        poly([[sx + 7.4, y - 7.4], [sx + 7.2, y - 3], [sx + 6, y + 1], [sx + 2, y + 5], [sx - 3, y + 5.4], [sx - 5, y + 2.4], [sx - 5.4, y - 2], [sx - 3, y - 4.6], [sx + 0.4, y - 6.2]], (u, v, X, Y) => {
          const side = (u - sx) + (v - y);
          let q = side < 0 ? 0.76 : 0.52;
          const along = (u - sx) - (v - y);
          if (Math.abs(((along - Math.abs(side)) % 3.2)) < 0.45) q -= 0.14;
          return tone(LEAF, q, X, Y);
        });
        seg(sx + 6, y - 6, sx - 4, y + 4, 0.2, 0.5, LEAF[5]);
        seg(sx - 4, y + 4, sx - 6, y + 7, 0.6, 0.4, LEAF[22]);
        line(sx + 0.4, y - 0.4, sx + 0.4, y - 3.6, LEAF[6], 1);
        line(sx + 0.4, y - 0.4, sx + 3.8, y - 0.4, LEAF[6], 1);
        line(sx - 2, y + 2, sx - 2, y - 1, LEAF[6], 1);
        line(sx - 2, y + 2, sx + 1, y + 2, LEAF[6], 1);
      } else {
        const drop = (u, v, X, Y) => {
          const nx = (u - sx) / 6.4, ny = (v - y - 1) / 7;
          return tone(DROP, 0.74 - nx * 0.3 - Math.max(0, ny) * 0.4 + (ny > 0.62 ? 0.3 : 0), X, Y);
        };
        poly([[sx, y - 9.6], [sx + 2, y - 6], [sx + 4.6, y - 1.6], [sx + 6, y + 1.4], [sx - 6, y + 1.4], [sx - 4.6, y - 1.6], [sx - 2, y - 6]], drop);
        ell(sx, y + 2, 6, 5.6, drop);
        ell(sx + 1.4, y + 3.4, 3.4, 3, (u, v, X, Y, nx, ny) => tone(DROP, 0.34 + ny * 0.2, X, Y));
        seg(sx - 3.4, y - 0.4, sx - 3.2, y + 3.4, 0.7, 0.4, DROP[27]);
        ell(sx - 2.2, y - 3, 0.55, 0.8, DROP[27]);
      }
    }, BASE[k][2]);
  }

  function scene(f, t) {
    const act = Math.floor(f / 16), age = f % 16;
    // 矢印（炎→葉→水→炎）
    for (let k = 0; k < 3; k++) {
      const on = act === k;
      stamp(arrows[on ? 1 : 0][k]);
      if (on) {
        const u = 0.24 + (age / 16) * 0.5, p = ARC[k](u);
        spark(p[0], p[1], 2, hex("#fff8a0"));
        for (let i = 1; i < 4; i++) { const q = ARC[k](u - i * 0.05); dot(q[0], q[1], hex("#ffffff"), 0, i < 2 ? 3 : 2); }
      } else { const p = ARC[k](0.45); dot(p[0], p[1], OFF[27], 0, 2); }
    }
    C.forEach(([x, y], k) => {
      const hit = (act + 1) % 3 === k && age < 6;
      const win = act === k;
      const r = 12 + (win ? (age < 8 ? 1 : 0.5) : 0);
      const sx = x + (hit ? [1, -1, 1, -1, 0, 0][age] : 0);
      medal(sx, y, r, win, k);
      icon(sx, y, k, f);
      if (win && age < 10) { spark(sx - 9, y - 9, 1.2, hex("#fff060")); spark(sx + 10, y - 7, age < 5 ? 2 : 1.2, hex("#fff060")); }
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return type_triangle_hi;
},
function(){
const dikdik_hi = (() => {
  // ディクディク　12fps・48コマ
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

  const FUR = ramp("5c3420 7c4c30 946040 a86c40 bc7e4c cc9058 d8a266 e4b074 eec28a f8d4a0 ffe4bc");
  const CREAM = ramp("b88c68 d0a880 e0bc98 f0d4b0 f8e4c8 fff4e0 fffcf4");
  const HORN = ramp("241418 4c3438 6c5054 8c6c68 b09490");
  const EAR = ramp("c87870 e09088 f0a898 ffc0b0");
  const GRASS = ramp("24642c 3c8c48 4ca050 5cb058 70c064 84d070 a8e890");
  const EYE = ramp("0c0408 1c0c18 2c1420 4c2c3c 6c4858");
  const TUFT = ramp("8c3c10 c85c20 e87c2c ffa448 ffc878");
  // 毛並み
  const coat = (r, base) => (u, v, X, Y, nx, ny, nz) => {
    const hair = vn((u + v * 0.5) * 2.6, (v - u * 0.5) * 0.8) - 0.5;
    return tone(r, light(nx, ny, nz) * 0.7 + (base || 0) + hair * 0.24 + (vn(u * 0.3, v * 0.3) - 0.5) * 0.1, X, Y);
  };

  function scene(f, t) {
    const h = f % 24;
    const hop = h < 12 ? Math.sin(h / 12 * Math.PI) * 5 : 0;
    const crouch = h === 12 || h === 13 || h === 23 ? 1 : 0;
    const tuck = hop > 2 ? 2 : 0;
    const wig = [0, 1, 1, 0, -1, -1][Math.floor(f / 2) % 6];
    const y0 = -hop + crouch;
    part(() => {
      ell(32, 61, 24 - hop, 3, (u, v, X, Y, nx, ny) => tone(GRASS, 0.56 - ny * 0.26 - nx * 0.14 + (vn(u * 1.8, v * 0.8) - 0.5) * 0.4, X, Y));
    });
    for (const [x, s] of [[8, -1], [56, 1], [52, -1]]) part(() => {
      seg(x, 61, x + s * 2, 56, 1, 0.3, GRASS[16]);
      seg(x + 2, 61, x + 4, 57, 1, 0.3, GRASS[23]);
      seg(x + 1, 61, x + 0.4, 58, 0.7, 0.2, GRASS[11]);
    });
    const leg = (x, fx2, base) => part(() => {
      const kx = x + (fx2 - x) * 0.3, ky = 51 + y0;
      seg(x, 44 + y0, kx, ky, 2.6, 1.4, coat(FUR, base));
      seg(kx, ky, fx2, 58 - hop - tuck, 1.2, 1, coat(FUR, base));
      seg(fx2, 59 - hop - tuck, fx2 + 1, 60 - hop - tuck, 1.6, 1.6, HORN);
      line(fx2 + 0.6, 59.4 - hop - tuck, fx2 + 1, 61 - hop - tuck, HORN[1], 1);
    });
    leg(20, 17 - tuck, -0.06); leg(37, 36 + tuck, -0.06);
    part(() => { ell(9, 36 + y0, 3, 4, coat(FUR, 0.1)); ell(8, 36.6 + y0, 1.6, 2.6, CREAM); });
    part(() => {
      ell(26, 40 + y0, 17, 11.5, coat(FUR, 0.1));
      ell(28, 46 + y0, 11, 4.6, (u, v, X, Y, nx, ny, nz) => {
        if (ny < -0.6 && vn(u * 2.4, v * 2.4) > 0.5) return 0;
        return coat(CREAM, 0.3)(u, v, X, Y, nx, ny, nz);
      });
      ell(13, 39 + y0, 3, 5, coat(CREAM, 0.26));
      for (let i = 0; i < 12; i++) {
        const x = 16 + (i % 6) * 4.4 + (i > 5 ? 2 : 0), y = (i > 5 ? 37 : 33.4) + y0 + Math.abs(x - 27) * 0.08;
        line(x, y, x - 1.4, y + 0.9, FUR[24], 1);
      }
    });
    leg(16, 13 - tuck, 0.2); leg(33, 37 + tuck, 0.2);
    part(() => {
      seg(36, 39 + y0, 43, 28 + y0, 7, 5.5, coat(FUR, 0.08));
      seg(39, 41 + y0, 45, 33 + y0, 2.6, 2, coat(CREAM, 0.3));
    });
    const hy = 25 + y0;
    // 耳と角
    part(() => {
      poly([[36, hy - 5], [28, hy - 12.6], [24, hy - 14], [25.4, hy - 9], [27, hy - 5], [34, hy + 1]], (u, v, X, Y) => tone(FUR, 0.34 + (v - hy + 14) * -0.004 + (vn(u * 1.6, v * 1.6) - 0.5) * 0.2, X, Y));
      poly([[34, hy - 4], [27, hy - 10], [29, hy - 5], [34, hy - 1]], (u, v, X, Y) => tone(EAR, 0.5 - (v - hy + 6) * 0.05, X, Y));
      line(28.6, hy - 9, 32, hy - 4.6, CREAM[20], 1);
    });
    for (const [bx, tx] of [[40, 37], [48, 49]]) part(() => {
      seg(bx, hy - 8, tx, hy - 17, 1.8, 0.4, HORN);
      for (let i = 1; i < 5; i++) {
        const q = i * 0.15, x = bx + (tx - bx) * q, y = hy - 8 - 9 * q, w = 1.8 - q * 1.4;
        line(x - w, y + 0.2, x + w, y - 0.3, HORN[3], 1);
      }
      line(bx - 1, hy - 10, tx - 0.2, hy - 15, HORN[21], 1);
    });
    part(() => {
      ell(45, hy, 12, 11, coat(FUR, 0.12));
      seg(51, hy + 3, 59, hy + 6 + wig, 5.2, 3, coat(FUR, 0.3));
      seg(50, hy + 7, 58, hy + 8 + wig, 2.4, 1.6, coat(CREAM, 0.34));
    });
    // 房毛
    const tw = Math.sin(t * TAU * 2) * 1.2;
    part(() => {
      for (const [x0, y1, x1, y2, r, c] of [[43, hy - 8, 41, hy - 15, 2.2, 0.28], [44, hy - 9, 44, hy - 17, 2.2, 0.52], [45, hy - 8, 47, hy - 14, 1.8, 0.74]]) {
        seg(x0, y1, x1 + tw, y2, r, 0.2, (u, v, X, Y, nx) => tone(TUFT, c - nx * 0.26 + (vn(u * 3, v * 0.7) - 0.5) * 0.3, X, Y));
        line(x0, y1 - 1, x1 + tw * 0.9, y2 + 2, TUFT[Math.min(27, Math.floor(c * 27) + 6)], 1);
      }
    });
    part(() => {
      poly([[53, hy - 7], [58.6, hy - 12.6], [62, hy - 14], [62, hy - 9.4], [61, hy - 5], [55, hy - 2]], (u, v, X, Y) => tone(FUR, 0.56 - (u - 55) * 0.02 + (vn(u * 1.6, v * 1.6) - 0.5) * 0.2, X, Y));
      poly([[55, hy - 6], [60, hy - 10.6], [59, hy - 5], [56, hy - 4]], (u, v, X, Y) => tone(EAR, 0.55 - (v - hy + 7) * 0.06, X, Y));
      line(55.6, hy - 5, 59, hy - 9, CREAM[22], 1);
    });
    ell(46, hy - 1, 6.1, 6.1, coat(CREAM, 0.38));
    const blink = f >= 30 && f < 33;
    if (blink) {
      seg(42, hy - 1, 46, hy + 0.4, 0.5, 0.6, EYE[5]);
      seg(46, hy + 0.4, 50, hy - 1, 0.6, 0.5, EYE[5]);
    } else {
      ell(46, hy - 1, 4.4, 4.8, EYE[5]);
      ell(46, hy - 1, 3.8, 4.2, (u, v, X, Y, nx, ny) => tone(EYE, 0.12 + Math.max(0, ny - 0.1) * 0.9, X, Y));
      ell(44.4, hy - 2.8, 1.45, 1.55, hex("#ffffff"));
      ell(47.8, hy + 1.6, 0.6, 0.6, hex("#ffffff"));
      seg(42, hy - 4, 49.6, hy - 5.2, 0.4, 0.4, EYE[2]);
      line(42.2, hy - 4, 40.6, hy - 5.2, EYE[2], 1);
    }
    seg(50, hy - 6.4, 53.4, hy - 7.4, 0.5, 0.35, HORN[6]);
    part(() => {
      ell(60, hy + 5 + wig, 2.4, 2.2, (u, v, X, Y, nx, ny, nz) => tone(EYE, light(nx, ny, nz) * 0.86 + 0.08, X, Y));
      ell(59.2, hy + 4.2 + wig, 0.55, 0.45, hex("#c8a0b0"));
    }, EYE[2]);
    seg(54, hy + 9.2 + wig, 57.4, hy + 8.8 + wig, 0.3, 0.3, hex("#8c4c3c"));
    ell(50.4, hy + 5.6, 1.8, 1.1, (u, v, X, Y) => ((X + Y) & 1) ? hex("#ff9484") : hex("#ffac98"));
    if (h >= 12 && h < 16) for (const s of [-1, 1]) {
      const d = h - 12;
      dot(25 + s * (16 + d), 58, hex("#f4e8cc"), 0, 4);
      dot(25 + s * (18 + d), 56, hex("#f4e8cc"), 0, 3);
      dot(25 + s * (19.5 + d * 1.2), 59.4, hex("#dcc89c"), 0, 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return dikdik_hi;
},
function(){
const hippocampus_hi = (() => {
  // 海馬獣ヒッポカンポス　12fps・48コマ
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

  const HIDE = ramp("34508c 4c6cb0 5c80c0 6c94d0 80a8e0 94bcec a8ccf4 bce0fc d4eeff e8f8ff ffffff");
  const SCALE = ramp("06303c 0c4860 10606c 147c88 1c9498 24acaa 3cc4b4 58dcc4 84ecd4 b0f8e0 e0fff4");
  const FIN = ramp("14205c 2c3c9c 3850b8 4464d0 4c8ce0 58b4f0 7cd0fc a0ecff d8faff");
  const BUBBLE = [hex("#58b4f0"), hex("#a0e4ff"), hex("#ffffff")];
  const hide = base => (u, v, X, Y, nx, ny, nz) => tone(HIDE, light(nx, ny, nz) * 0.76 + (base || 0) + (vn(u * 0.55, v * 0.55) - 0.5) * 0.12, X, Y);
  // 膜とすじのあるひれ
  const finShade = (ox, oy, base) => (u, v, X, Y) => {
    const a = Math.atan2(v - oy, u - ox), d = Math.hypot(u - ox, v - oy);
    const rib = Math.abs(((a * 4.6) % 1 + 1) % 1 - 0.5);
    let q = base + d * 0.022 + (rib < 0.14 ? -0.2 : rib > 0.38 ? 0.07 : 0);
    return tone(FIN, q, X, Y);
  };

  function scene(f, t) {
    const ph = t * TAU * 2;
    const bob = Math.sin(ph) * 1.4;
    const sway = k => Math.sin(ph - k * 0.8) * 2;
    const tail = [];
    const ctrl = [[38, 40], [32, 62], [8, 62], [10, 40]];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, v = 1 - u;
      const x = v * v * v * ctrl[0][0] + 3 * v * v * u * ctrl[1][0] + 3 * v * u * u * ctrl[2][0] + u * u * u * ctrl[3][0];
      const y = v * v * v * ctrl[0][1] + 3 * v * v * u * ctrl[1][1] + 3 * v * u * u * ctrl[2][1] + u * u * u * ctrl[3][1];
      tail.push([x + Math.sin(ph - u * 3) * u * 2, y + bob * (1 - u) + Math.cos(ph - u * 3) * u]);
    }
    const end = tail[30], w = Math.sin(ph - 3.4) * 2;
    part(() => {
      poly([[end[0] - 1, end[1] + 3], [end[0] - 7, end[1] - 4], [end[0] - 7.4 + w * 0.6, end[1] - 10], [end[0] - 6 + w, end[1] - 17], [end[0] - 2 + w * 0.4, end[1] - 12], [end[0] + 1, end[1] - 9], [end[0] + 5 + w * 0.5, end[1] - 11], [end[0] + 10 + w, end[1] - 14], [end[0] + 9.4, end[1] - 8], [end[0] + 8, end[1] - 2], [end[0] + 2, end[1] + 3]], finShade(end[0], end[1] + 1, 0.56));
      for (const [ex, ey] of [[-5 + w, -13], [8 + w, -11], [1, -8]]) seg(end[0], end[1], end[0] + ex, end[1] + ey, 0.7, 0.15, FIN[11]);
    }, FIN[0]);
    part(() => {
      for (let i = 30; i >= 0; i--) {
        const r = 8.4 - i * 0.2;
        ell(tail[i][0], tail[i][1], r, r, (u, v, X, Y, nx, ny, nz) => tone(SCALE, light(nx, ny, nz) * 0.74 + 0.08, X, Y));
      }
      // うろこ
      for (let i = 1; i < 29; i += 2) {
        const [x, y] = tail[i], r = 8.4 - i * 0.2;
        const q = tail[i + 1], p = tail[i - 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
        const tx = dx / L, ty = dy / L, shift = (i >> 1) & 1;
        for (let j = -2; j <= 1; j++) {
          const o = (j + 0.5 + (shift ? 0.25 : -0.25)) * r * 0.46;
          const cx = x - ty * o, cy = y + tx * o, s = r * 0.24;
          const lit = (-ty * o * -0.45 + tx * o * -0.55) > 0;
          line(cx - ty * s, cy + tx * s, cx + tx * s * 1.1, cy + ty * s * 1.1, SCALE[lit ? 8 : 4], 1);
          line(cx + tx * s * 1.1, cy + ty * s * 1.1, cx + ty * s, cy - tx * s, SCALE[lit ? 8 : 4], 1);
          if (lit) dotIn(cx - tx * 0.3, cy - ty * 0.3, SCALE[25]);
        }
      }
    }, SCALE[0]);
    const kick = Math.sin(ph);
    const leg = (sx, sy, kx, ky, ex, ey, base, hoof) => {
      part(() => { seg(sx, sy, kx, ky, 3.6, 2.4, hide(base)); seg(kx, ky, ex, ey, 2.2, 1.8, hide(base)); ell(kx, ky, 2.4, 2.4, hide(base + 0.04)); });
      part(() => {
        poly([[ex - 2, ey - 2], [ex + 3, ey - 1], [ex + 4, ey + 2], [ex + 5.4, ey + 5.4], [ex + 3, ey + 3.8], [ex + 1, ey + 3], [ex - 0.4, ey + 4], [ex - 2, ey + 6.4], [ex - 3, ey + 1]], finShade(ex, ey - 2, hoof));
      }, FIN[0]);
    };
    leg(43, 37 + bob, 54, 40 + bob - kick * 2, 52 - kick * 2, 48 + bob - kick, -0.14, 0.26);
    // ひれのたてがみ
    [[48, 9], [43, 12], [38, 18], [34, 25], [31, 32]].forEach(([x, y], k) => {
      part(() => {
        poly([[x + 5, y + bob], [x - 2 + sway(k) * 0.3, y - 3.4 + bob + sway(k) * 0.6], [x - 7 + sway(k) * 0.5, y - 6 + bob + sway(k)], [x - 4, y + 1 + bob], [x - 9 + sway(k), y + 4 + bob], [x - 3 + sway(k) * 0.4, y + 6 + bob], [x + 2, y + 9 + bob]], finShade(x + 4, y + 3 + bob, 0.46));
        seg(x + 2, y + 3 + bob, x - 5.6 + sway(k) * 0.5, y - 4 + bob + sway(k), 0.5, 0.1, FIN[9]);
        seg(x + 2, y + 4 + bob, x - 7 + sway(k), y + 4 + bob, 0.5, 0.1, FIN[9]);
      }, FIN[0]);
    });
    part(() => {
      seg(38, 39 + bob, 49, 17 + bob, 8.5, 6, hide(0.16));
      ell(40, 37 + bob, 9.5, 10, hide(0.12));
      seg(44, 35 + bob, 52, 21 + bob, 2, 1.5, (u, v, X, Y, nx) => tone(HIDE, 0.82 - (((v - bob) * 0.55) % 1 < 0.22 ? 0.22 : 0) - nx * 0.1, X, Y));
      seg(34, 32 + bob, 43, 16 + bob, 1.4, 1.2, hide(-0.06));
      for (let i = 0; i < 7; i++) {
        const x = 35 + (i % 3) * 3 + (i > 2 ? 1.4 : 0), y = 33 + bob + Math.floor(i / 3) * 3.4 + (i % 3);
        line(x, y, x + 0.9, y + 0.9, HIDE[10], 1);
        line(x + 0.9, y + 0.9, x + 1.8, y, HIDE[10], 1);
      }
    }, HIDE[1]);
    part(() => {
      poly([[45, 12 + bob], [45.4, 6 + bob], [46, 3 + bob], [49, 6.6 + bob], [51, 10 + bob]], (u, v, X, Y) => tone(HIDE, 0.62 - (u - 46) * 0.04, X, Y));
      seg(47.2, 6 + bob, 48.2, 10 + bob, 0.4, 0.8, hex("#f0a8d0"));
    });
    part(() => {
      ell(50, 16 + bob, 8, 7, hide(0.18));
      seg(52, 17 + bob, 60, 24 + bob, 5.4, 3.4, hide(0.14));
      seg(53, 15 + bob, 60, 22 + bob, 1.8, 1, HIDE[23]);
      ell(60, 25 + bob, 3, 2.8, hide(0.3));
    });
    part(() => {
      poly([[50, 9 + bob], [46, 8.4 + bob + sway(0) * 0.3], [43, 7 + bob + sway(0) * 0.6], [45, 10.6 + bob], [47, 13 + bob], [50, 15 + bob]], finShade(51, 12 + bob, 0.66));
    }, FIN[0]);
    const ey = 16 + bob;
    const dark = hex("#14183c");
    if (f >= 36 && f < 39) seg(50, ey, 54, ey + 0.4, 0.5, 0.5, dark);
    else {
      ell(51.7, ey, 2, 2.7, dark);
      ell(51.7, ey + 0.6, 1.4, 1.7, (u, v, X, Y, nx, ny) => tone(SCALE, 0.14 + Math.max(0, ny) * 0.6, X, Y));
      ell(50.9, ey - 1.2, 0.8, 0.9, hex("#ffffff"));
      dotIn(52.7, ey + 1.4, hex("#ffffff"));
    }
    seg(49, ey - 4, 54, ey - 3, 0.4, 0.3, HIDE[3]);
    ell(60.8, 24 + bob, 0.6, 0.8, dark);
    seg(58, 28 + bob, 61.4, 26.8 + bob, 0.3, 0.3, HIDE[2]);
    ell(53.4, 21.4 + bob, 1.7, 0.9, (u, v, X, Y) => ((X + Y) & 1) ? hex("#ffa0c0") : hex("#ffbcd4"));
    leg(39, 42 + bob, 49, 48 + bob + kick * 2, 45 + kick * 2, 56 + bob + kick, 0.14, 0.52);
    // 泡
    for (let k = 0; k < 9; k++) {
      const a = (f + k * 11) % 24;
      const x = [56, 60, 30, 8, 52, 58, 22, 6, 36][k] + Math.sin(a * 0.5 + k) * 1.2, y = [56, 46, 12, 18, 60, 38, 8, 9, 6][k] + 4 - a * 0.4;
      const r = k % 3 === 0 ? 2 : 1.1;
      for (let q = 0; q < TAU; q += 0.22) dot(x + Math.cos(q) * r, y + Math.sin(q) * r, BUBBLE[q > 0.2 && q < 2.4 ? 0 : 1], 1, 1);
      dot(x - r * 0.45, y - r * 0.45, BUBBLE[2], 1, k % 3 === 0 ? 2 : 1);
    }
  }
  function dotIn(u, v, c) { ell(u, v, 0.1, 0.1, c); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return hippocampus_hi;
},
function(){
const haramaki_hi = (() => {
  // 毛糸の腹巻き　12fps・48コマ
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

  const CREAM = ramp("8c7050 b89870 ccb088 e0c8a0 ecd8b4 f8e8c8 fffaec");
  const RED = ramp("500c18 741424 901c2c ac2434 c43038 d83c44 e85054 f46860 ff9088");
  const HEART = ramp("a82848 e04c6c ff7c94 ffa4b4 ffd0d8");

  function scene(f, t) {
    const s = Math.sin(t * TAU * 2);
    const w = 20 + s * 3.5, hh = 17 - s * 4, cy = 39;
    const bot = cy + hh, top = cy - hh;
    const half = y => w - 2 + 4 * Math.sin(Math.max(0, Math.min(1, (y - top) / (bot - top))) * Math.PI);
    // 編み地：縦のうねと小さなV字の目
    part(() => {
      for (let Y = X0(top - 0.5), e = X1(bot + 4); Y <= e; Y++) {
        const v = U(Y);
        for (let X = X0(34 - w - 2.6), m = X1(34 + w + 2.6); X <= m; X++) {
          const x = U(X);
          let q = (x - 34) / half(v);
          if (Math.abs(q) > 1) continue;
          const bend = 3.5 * Math.sqrt(Math.max(0, 1 - q * q));
          const y = v - bend;
          if (y < top - 0.5) continue;
          q = (x - 34) / half(y);
          if (Math.abs(q) > 1 || y > bot + 0.4) continue;
          const band = Math.max(0, Math.min(5, Math.floor((y - top) / (bot - top) * 6)));
          const cream = band % 2 === 1;
          const col = Math.asin(q) * 9.5, stitch = col - Math.floor(col);
          const row = (y - top) / (bot - top) * 26 + Math.abs(stitch - 0.5) * 1.5;
          let k = 0.64 - q * 0.26 - q * q * 0.26;
          if (stitch < 0.14 || stitch > 0.86) k -= 0.22; else if (Math.abs(stitch - 0.5) < 0.1) k -= 0.1; else k += 0.08;
          if (row - Math.floor(row) < 0.28) k -= 0.13;
          k += (h2(X >> 1, Y >> 1) - 0.5) * 0.1;
          const edge = (y - top) / (bot - top) * 6;
          if (edge - Math.floor(edge) > 0.9 && band < 5) k -= 0.1;
          if (y > bot - 2.4) k += (Math.floor(col * 2) & 1) ? 0.08 : -0.16;
          grow(X, Y, X, Y);
          TG[Y * size + X] = tone(cream ? CREAM : RED, k + (cream ? 0.12 : 0), X, Y);
        }
      }
    });
    // 口ゴム
    const hw = half(top);
    part(() => {
      ell(34, top, hw + 0.5, 6, (u, v, X, Y, nx, ny) => {
        const a = Math.atan2(ny, nx) * 22;
        return tone(RED, 0.66 - nx * 0.22 - ny * 0.14 + (a - Math.floor(a) < 0.34 ? -0.2 : 0.08), X, Y);
      });
    });
    ell(34, top, hw - 2.5, 3.8, (u, v, X, Y, nx, ny) => {
      const col = Math.asin(Math.max(-1, Math.min(1, nx))) * 9.5;
      return tone(RED, 0.16 + ny * 0.16 + (col - Math.floor(col) < 0.25 ? -0.1 : 0), X, Y);
    });
    ell(34, top + 1.4, hw - 5, 2.2, (u, v, X, Y, nx, ny) => tone(RED, 0.3 + ny * 0.12 + (((X >> 1) + (Y >> 1)) & 1 ? 0.04 : 0), X, Y));
    // ハートの刺しゅう
    const my = cy + 2;
    part(() => {
      const thread = (u, v, X, Y) => tone(HEART, 0.5 - (u - 34) * 0.038 - (v - my) * 0.028 + ((((X + Y) % 3) === 0) ? -0.16 : 0.06), X, Y);
      ell(31, my - 1, 3.6, 3.4, thread);
      ell(37, my - 1, 3.6, 3.4, thread);
      poly([[27.3, my - 0.2], [40.7, my - 0.2], [38.6, my + 3.4], [34, my + 8], [29.4, my + 3.4]], thread);
      ell(31, my - 2.2, 1.1, 0.85, HEART[25], -0.6);
      dotIn(29.4, my - 0.6, hex("#ffffff"));
    }, CREAM[25]);
    // 立ちのぼる温もり
    const W1 = hex("#ff8c38"), W2 = hex("#ffb860"), Y1 = hex("#ffd060"), Y2 = hex("#ffe8a0");
    for (let k = 0; k < 3; k++) {
      const x = 20 + k * 14, ph = (f + k * 5) % 12;
      for (let d = 0; d < 9; d += 0.34) {
        const y = top - 7 - d - ph / 3;
        const xx = x + Math.sin((d + ph) * TAU / 8) * 2;
        if (y > 1) {
          const wd = d < 1.2 || d > 7.6 ? 1 : 2;
          dot(xx, y, d > 5 ? Y1 : W1, 1, wd);
          dot(xx + 0.85, y, d > 5 ? Y2 : W2, 1, wd);
        }
      }
    }
    if (s > 0.5) for (const d of [-1, 1]) {
      const x = 34 + d * (w + 5);
      ray(x, cy - 6, x + d * 2, cy - 8, W1, 2);
      ray(x + d, cy, x + d * 3, cy, W1, 2);
      ray(x, cy + 6, x + d * 2, cy + 8, W1, 2);
    }
  }
  function dotIn(u, v, c) { ell(u, v, 0.1, 0.1, c); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return haramaki_hi;
},
function(){
const brigadeiro_hi = (() => {
  // ブリガデイロ　12fps・48コマ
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

  const CHOCO = ramp("140608 240c10 3c1818 4c201c 582820 6c3224 7c3c28 904c34 a86040 c88460");
  const CUP = ramp("7c1c4c b83c70 d0508c e8689c ff7cac ff94bc ffaccc ffc4dc ffe0ec fff4f8");
  const SPRINKLE = ["7c4828 c87c48 f4c48c", "b8a8a0 f0e4e0 ffffff", "0c0404 1c0c0c 3c241c", "a87800 ffd848 fff4b0", "4c2010 8c4824 b87448"].map(s => s.split(" ").map(h => hex("#" + h)));
  const BALLS = [[34, 25, 0], [19, 46, 1], [49, 46, 2]];
  const backs = BALLS.map(([x, y]) => bake(() => {
    part(() => {
      ell(x, y + 3, 14, 5, (u, v, X, Y, nx, ny) => {
        const pleat = Math.floor((Math.atan2(ny, nx) + 4) * 8) & 1;
        return tone(CUP, 0.2 + ny * 0.14 + (pleat ? 0.14 : 0) - (Math.hypot(nx, ny) < 0.66 ? 0.08 : 0), X, Y);
      });
    });
  }));
  // 粒チョコをまぶした丸い菓子
  const balls = BALLS.map(([x, y, k]) => bake(() => {
    const cy = y - 2;
    part(() => {
      ell(x, cy, 11, 11, (u, v, X, Y, nx, ny, nz) => tone(CHOCO, light(nx, ny, nz) * 0.74 + 0.04 + (vn(u * 1.4 + k * 9, v * 1.4) - 0.5) * 0.3, X, Y));
      for (let i = 0; i < 64; i++) {
        const r = Math.sqrt((i + 0.5) / 64) * 10.2, an = i * 2.39996 + k;
        const sx = x + Math.cos(an) * r, sy = cy + Math.sin(an) * r;
        const c = SPRINKLE[i % 9 === 3 ? 3 : i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : i % 2 ? 4 : 0];
        const dir = i * 1.7 + k, len = 0.75 * (1 - Math.pow(r / 13, 2));
        const dx = Math.cos(dir) * len, dy = Math.sin(dir) * len;
        const shade = (sx - x) + (sy - cy) > 6 ? 0 : (sx - x) + (sy - cy) < -7 ? 2 : 1;
        line(sx - dx + 0.2, sy - dy + 0.55, sx + dx + 0.2, sy + dy + 0.55, CHOCO[1], 2);
        line(sx - dx, sy - dy, sx + dx, sy + dy, c[shade], 2);
      }
    }, CHOCO[1]);
  }));
  const fronts = BALLS.map(([x, y]) => bake(() => {
    part(() => {
      poly([[x - 14, y + 3], [x + 14.5, y + 3], [x + 10, y + 16], [x + 5, y + 16.8], [x - 4.5, y + 16.8], [x - 9.5, y + 16]], (u, v, X, Y) => {
        const slant = (u - x) / (1 - (v - y - 3) * 0.022);
        const s = ((slant + 30) % 4.6) / 4.6;
        const q = (u - x) / 14;
        let k = 0.6 - q * 0.22 - q * q * 0.14 - (v - y - 3) * 0.008;
        if (s < 0.16) k -= 0.24; else if (s < 0.42) k += 0.24; else if (s > 0.82) k -= 0.1;
        return tone(CUP, k, X, Y);
      });
      // ひだの縁
      for (let i = -14; i <= 14; i += 0.4) {
        const scal = Math.abs(Math.sin((i + 30) * Math.PI / 4.6));
        const yy = y + 2.2 + 2.6 * Math.sqrt(Math.max(0, 1 - i * i / 200)) - scal * 0.9;
        ell(x + i, yy + 0.5, 0.45, 0.8, CUP[i > 7 ? 19 : 24]);
        dotIn(x + i, yy, CUP[i > 7 ? 24 : 27]);
      }
    }, CUP[0]);
  }));

  function scene(f, t) {
    for (const [x, y, k] of BALLS) {
      const a = (f - k * 8 + N) % 24;
      const hop = a < 10 ? Math.sin(a / 10 * Math.PI) * 6 : 0;
      const sq = a === 10 || a === 11 ? 1.2 : 0;
      const cy = y - hop + sq;
      stamp(backs[k]);
      stamp(balls[k], 0, sq - hop);
      stamp(fronts[k]);
      // 艶の光
      const gl = (f + 48 - k * 8) % 24;
      if (gl < 10) {
        const gx = x - 8 + gl * 1.5;
        for (let j = -6; j <= 1; j += 0.4) {
          const xx = gx - j * 0.6, yy = cy - 3 + j;
          if ((xx - x) * (xx - x) + (yy - cy + 2) * (yy - cy + 2) < 90) {
            dot(xx, yy, hex("#ffe8d0"), 0, 2);
            if (j > -4.6 && j < -0.6) dot(xx - 1.6, yy, hex("#c88460"), 0, 1);
          }
        }
      }
      ell(x - 5, cy - 7.4, 1.7, 0.9, hex("#ffe0cc"), -0.7);
      ell(x - 5.4, cy - 7.8, 0.7, 0.5, hex("#ffffff"), -0.7);
      if (hop > 4) { spark(x + 12, cy - 9, 2, hex("#ffd848")); dot(x - 6, y + 1, CUP[20], 1, 3); }
    }
    spark(9, 16, f % 24 < 12 ? 2.2 : 1.2, hex("#ff94bc"));
    spark(58, 20, f % 24 < 12 ? 1.2 : 2.2, hex("#ffd848"));
  }
  function dotIn(u, v, c) { ell(u, v, 0.1, 0.1, c); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return brigadeiro_hi;
},
function(){
const wine_rack_hi = (() => {
  // 斜め格子のワインラック　12fps・48コマ
  const S = 69, OX = 0, OY = 0;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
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
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const wood = R("3a1a14 6b3020 9c5430 c47a44 e4a468 ffd59a", 16);
  const back = R("1c0d12 2e1618 4a2418 63321f", 8);
  const glass = R("0b2a20 14442e 21693a 38953f 68bf48 b0e468", 14);
  const red = R("4a0614 8a1024 c01f30 ec3d3c ff8a70", 10);
  const gold = R("6a3c0c a86c14 e0a024 ffcb3d fff09a fffbd6", 12);
  const neck = R("10301f 21693a 38953f 8ace58 d8f79a", 10);
  const grainH = (x, y) => (vn(x * 0.22, y * 2.4) - 0.5) * 0.3 + (vn(x * 0.6, y * 6) - 0.5) * 0.12;
  const grainV = (x, y) => grainH(y, x);

  function bottle(x, y, s) {
    part(() => {
      ell(x, y, 5.2, 5.2, (nx, ny, nz, lx, ly, px, py) => {
        const d = sqrt(nx * nx + ny * ny);
        let v = lt(nx, ny, nz) * 0.8;
        if (d > 0.62 && d < 0.78) v -= 0.18;
        if (d > 0.78 && nx + ny > 0.7) v += 0.3;
        return pick(glass, v, px, py);
      });
      part(() => {
        ell(x, y, 2.5, 2.5, s ? red : gold, null, 0.05);
        ell(x, y, 1.3, 1.3, s ? red : gold, null, -0.12);
      }, C("14261c"));
    });
    line(x - 3.9, y - 0.8, x - 0.9, y - 3.9, C("c8f08a"), 2);
    dot(x - 1.2, y - 1.3, WHITE, 2);
  }

  const rack = bake(() => {
    // 脚
    for (const lx of [9, 52]) part(() => box(lx, 56, 7, 7, wood, grainV, 1.6, 0.46));
    part(() => {
      box(5, 6, 58, 52, wood, grainH, 2, 0.64);
      slab([[10, 11], [58, 11], [58, 53], [10, 53]], (lx, ly, x, y) => {
        let v = 0.15 + (ly - 11) / 42 * 0.5 + grainV(lx, ly);
        if (ly < 14 || lx < 12.5) v -= 0.4;
        return pick(back, v, x, y);
      });
      // 菱形の格子
      for (const dir of [-1, 1]) {
        slab([[10, 11], [58, 11], [58, 53], [10, 53]], (lx, ly, x, y) => {
          const u = lx - 26, v = ly - 32, a = (((u + dir * v) % 16) + 16) % 16;
          const w = a > 8 ? a - 16 : a;
          if (w > 1.7 && w < 2.7) return C("1c0d12");
          if (abs(w) > 1.7) return 0;
          let t = 0.62 - dir * w * 0.05 + grainH((lx - dir * ly) * 0.7, (lx + dir * ly) * 0.35);
          if (w * dir < -0.9) t += 0.22;
          if (w * dir > 0.9) t -= 0.24;
          if (dir < 0) t -= 0.06;
          return pick(wood, t, x, y);
        });
      }
      // 内枠
      box(8, 8.6, 52, 2.4, wood, grainH, 0.7, 0.52);
      box(8, 53, 52, 2.4, wood, grainH, 0.7, 0.7);
      box(8, 11, 2, 42, wood, grainV, 0.6, 0.48);
      box(58, 11, 2, 42, wood, grainV, 0.6, 0.62);
    });
    for (const q of [[34, 16, 1], [18, 16, 0], [50, 16, 0], [42, 24, 1], [18, 32, 1], [50, 32, 0], [26, 40, 0], [50, 48, 1], [18, 48, 0]]) bottle(q[0], q[1], q[2]);
    for (const q of [[8, 8.6], [60.2, 8.6], [8, 55.6], [60.2, 55.6]]) part(() => ell(q[0], q[1], 1.6, 1.6, gold));
  });
  const still = bake(() => bottle(34, 32, 1));

  function scene(f) {
    const t = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 34 ? 1 : f < 44 ? (44 - f) / 10 : 0;
    const s = smooth(t);
    stamp(rack);
    if (s <= 0) { stamp(still); return; }
    const bx = 34 + 9 * s, by = 32 + 13 * s;
    ell(34, 32, 4.8, 4.8, C("1c0d12"));
    ell(34, 33, 3.8, 3.4, back, null, -0.3);
    part(() => cap(34 + 2 * s, 32 + 3 * s, bx, by, 5, 5.2, glass, null, -0.04));
    part(() => {
      cap(bx, by, bx + 7 * s, by + 10.5 * s, 2.7, 2.2, neck);
      cap(bx + 5 * s, by + 7.5 * s, bx + 7 * s, by + 10.5 * s, 2.7, 2.7, red);
    });
    line(34 + 2 * s - 2.8, 32 + 3 * s - 2, bx - 3.2, by - 1.6, C("c8f08a"), 2);
    line(bx + 0.4 * s, by + 1.6 * s, bx + 4.2 * s, by + 8 * s, C("e8ffb8"), 1);
    part(() => cap((34 + bx) / 2 - 3, (32 + by) / 2 + 2, (34 + bx) / 2 + 3, (32 + by) / 2 - 2, 2.2, 2.2, R("b8a6a8 d8ccc8 f0e8e0 fffaf2", 6)));
    line((34 + bx) / 2 - 1.5, (32 + by) / 2 + 1.4, (34 + bx) / 2 + 1.5, (32 + by) / 2 - 0.6, C("a3162a"), 2);
    ell(bx + 7 * s, by + 10.5 * s, 1.9, 1.9, gold);
    if (f >= 18 && f < 32) sparkle(bx + 7 * s - 1, by + 10.5 * s - 1, f < 22 || f > 27 ? 2 : 4.5);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return wine_rack_hi;
},
function(){
const compass_plaza_hi = (() => {
  // 広場の方位盤　12fps・48コマ
  const S = 68, OX = -1, OY = -4;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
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
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const stone = R("32324a 4a4a62 6c6e86 9396aa bcc0ce e0e4ec f4f6fa", 18);
  const brass = R("4a2a08 8a5412 cf8d1e ffcb3d fff09a fffbd6", 16);
  const redR = R("4a0614 8a1024 c01f30 ec3d3c ff8a70 ffc0a0", 12);
  const blueR = R("121c50 1c2a6e 2a47a8 3c72d8 62a4f4 a8dcff", 12);
  const speck = (x, y, px, py) => (vn(x * 1.4, y * 1.4) - 0.5) * 0.22 + (h2(px, py) > 0.93 ? -0.16 : h2(px + 9, py) > 0.95 ? 0.14 : 0);
  const brushed = (x, y) => (vn((x - 34) * 0.5, (y - 27) * 3) - 0.5) * 0.14;
  const tip = (k, r) => {
    const a = k * TAU / 8 - TAU / 4;
    return [34 + cos(a) * r * 21, 27 + sin(a) * r * 12.2];
  };
  const cylinder = (cx, w, mid) => (lx, ly, x, y) => {
    const u = (lx - cx) / w;
    return pick(stone, mid + 0.34 - abs(u + 0.36) * 0.52 + speck(lx, ly, x, y), x, y);
  };

  const pedestal = bake(() => {
    part(() => ell(34, 55, 27, 8, (nx, ny, nz, lx, ly, x, y) => pick(stone, 0.46 - nx * 0.2 - ny * 0.18 + speck(lx, ly, x, y), x, y)));
    part(() => {
      slab([[16.5, 34], [51.5, 34], [51.5, 53], [16.5, 53]], cylinder(34, 17.5, 0.44));
      ell(34, 53, 17.5, 5, (nx, ny, nz, lx, ly, x, y) => cylinder(34, 17.5, 0.44)(lx, ly, x, y));
      // 石の継ぎ目と彫り
      for (const [y, c] of [[42.8, "4a4a62"], [43.7, "e0e4ec"]]) line(17, y, 51, y, C(c));
      for (const q of [[27, 37, 42], [42, 46, 55], [22, 47, 54]]) { line(q[0], q[1], q[0], q[2], C("5a5c74")); line(q[0] + 0.5, q[1], q[0] + 0.5, q[2], C("bcc0ce")); }
      line(46, 37, 44.5, 40, C("5a5c74"));
      line(31, 50, 34, 49, C("5a5c74"));
      line(34, 49, 36, 51, C("5a5c74"));
    });
    part(() => {
      ell(34, 31.2, 28.2, 17, (nx, ny, nz, lx, ly, x, y) => pick(stone, 0.38 - nx * 0.26 + speck(lx, ly, x, y), x, y));
      ell(34, 29, 28, 17, (nx, ny, nz, lx, ly, x, y) => pick(stone, 0.68 - nx * 0.18 - ny * 0.22 + speck(lx, ly, x, y), x, y));
    });
    part(() => {
      const metal = (bias) => (nx, ny, nz, lx, ly, x, y) => {
        const d = sqrt(nx * nx + ny * ny);
        return pick(brass, bias - (nx + ny) * 0.26 * d + brushed(lx, ly) + sin(Math.atan2(ny, nx) * 2 + 0.8) * 0.08, x, y);
      };
      ell(34, 27, 25, 15, metal(0.68));
      ell(34, 27, 22.6, 13.4, C("8a5412"));
      ell(34, 27, 21.4, 12.6, metal(0.54));
      ell(34, 27, 16, 9.4, C("a86c14"));
      ell(34, 27, 15, 8.8, metal(0.5));
      for (let k = 0; k < 32; k++) {
        const a = k / 32 * TAU, big = k % 4 === 2;
        line(34 + cos(a) * (big ? 22.4 : 23), 27 + sin(a) * (big ? 13.2 : 13.6), 34 + cos(a) * 24, 27 + sin(a) * 14.3, C("8a5412"), big ? 2 : 1);
      }
    });
    for (let k = 0; k < 8; k++) {
      const e = tip(k + 0.5, 0.86);
      part(() => ell(e[0], e[1], 1.1, 0.9, brass, null, 0.15), C("8a5412"));
    }
  });

  function needle(k, hot) {
    const main = k % 2 === 0, a = k * TAU / 8 - TAU / 4, w = main ? 6 : 4.5;
    const end = tip(k, main ? 1 : 0.74);
    const left = [34 - cos(a + TAU / 4) * w, 27 - sin(a + TAU / 4) * w * 0.6];
    const right = [34 + cos(a + TAU / 4) * w, 27 + sin(a + TAU / 4) * w * 0.6];
    const r = hot ? brass : main ? redR : blueR;
    part(() => {
      slab([[34, 27], left, end], r, brushed, 0.7, hot ? 0.95 : 0.66);
      slab([[34, 27], right, end], r, brushed, 0.7, hot ? 0.7 : 0.38);
      line(34, 27, end[0], end[1], hot ? WHITE : C(main ? "ff8a70" : "a8dcff"));
    }, C("6a3c0c"));
  }
  const needles = [-1, 0, 1, 2, 3, 4, 5, 6, 7].map(act => bake(() => {
    for (const k of [1, 3, 5, 7, 0, 2, 4, 6]) needle(k, k === act);
    part(() => ell(34, 27, 4.8, 3.2, brass, null, 0.04), C("6a3c0c"));
    part(() => ell(34, 26.4, 2.2, 1.5, brass, null, 0.14), C("8a5412"));
  }, 0));

  function scene(f) {
    const act = floor(f / 6);
    stamp(pedestal);
    stamp(needles[act + 1]);
    const h = tip(act, act % 2 === 0 ? 1.03 : 0.78);
    sparkle(h[0], h[1], f % 6 > 0 && f % 6 < 5 ? 4.5 : 2);
    const sweep = -20 + f % 48 * 2.4;
    if (sweep > 2 && sweep < 44) line(10 + sweep, 34 + abs(sweep - 24) * -0.12 + 9, 12 + sweep, 34 + abs(sweep - 24) * -0.12 + 7, WHITE);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return compass_plaza_hi;
},
function(){
const hydrangea_slope_hi = (() => {
  // 紫陽花の石段坂　12fps・48コマ
  const S = 69, OX = 0, OY = 0;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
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
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const sky = R("62a4f4 8cc4fa a8dcff d4efff eef4fc", 12);
  const sea = R("182c78 2a47a8 3c72d8 62a4f4 a8dcff", 14);
  const green = R("0c2c24 14442e 21693a 38953f 68bf48 b0e468", 14);
  const stone = R("3a3a52 4a4a62 6c6e86 9396aa bcc0ce e0e4ec", 16);
  const petals = [
    R("121c50 2a47a8 3c72d8 62a4f4 a8dcff eef4fc", 12),
    R("24164c 53339c 7650c8 a27ce4 d2b4fa f4e8ff", 12),
    R("1c2a6e 35206a 53339c 7650c8 a27ce4 d2b4fa", 12),
  ];
  const view = [[5, 6], [63, 6], [63, 62], [5, 62]];

  const backdrop = bake(() => {
    slab(view, (lx, ly, x, y) => (ly < 18 ? pick(sky, (ly - 6) / 12, x, y) : pick(sea, 0.74 - (ly - 18) / 11 * 0.6 + (vn(lx * 0.3, ly * 2) - 0.5) * 0.18, x, y)));
    for (const c of [[18, 12, 8, 2.8], [23, 11, 4, 2.6], [25, 13.2, 6, 2.2], [13, 13, 4, 1.8]]) ell(c[0], c[1], c[2], c[3], (nx, ny, nz, lx, ly, x, y) => pick(sky, 1.02 - (ny + 1) * 0.2, x, y));
    line(5, 18, 63, 18, C("d4efff"));
    slab([[39, 19], [44, 15.6], [48, 14.6], [53, 16], [59, 19]], green, (x, y) => (vn(x, y * 1.6) - 0.5) * 0.3, 1, 0.56);
    // 斜面の茂み
    const bush = (x, y) => (vn(x * 0.7, y * 0.8) - 0.5) * 0.5 + (vn(x * 1.9, y * 2.1) - 0.5) * 0.32;
    part(() => {
      slab([[4, 34], [10, 29], [16, 25], [22, 26.5], [28, 26], [28, 63], [4, 63]], green, bush, 1.6, 0.34);
      slab([[63, 30], [57, 27], [52, 23], [46, 25], [40, 26], [40, 63], [63, 63]], green, bush, 1.6, 0.36);
    });
    // 石段
    part(() => {
      slab([[29, 25], [39, 25], [53, 62], [15, 62]], stone, null, 0, 0.4);
      let y = 25;
      for (let k = 0; k < 9; k++) {
        const h = 2 + floor(k * 0.7), half = 5 + k * 1.7, cx = 34 + sin(k * 0.8) * 1.5;
        const tex = (x, yy, px, py) => (vn(x * 1.1 + k * 7, yy * 1.3) - 0.5) * 0.3 + (h2(px, py) > 0.94 ? -0.18 : 0);
        box(cx - half, y, half * 2, h * 0.46, stone, tex, 0.45, 0.78);
        box(cx - half, y + h * 0.46, half * 2, h * 0.54, stone, tex, 0.5, 0.4);
        line(cx - half, y + h - 0.2, cx + half, y + h - 0.2, C("32324a"));
        const gap = cx - half * 0.3 + (k * 5) % 7;
        line(gap, y, gap, y + h * 0.46, C("4a4a62"));
        if (k % 3 === 1) ell(cx - half + 1.6, y + h * 0.5, 2.4, 1.3, green, bush, 0.05);
        if (k % 3 === 2) ell(cx + half - 1.6, y + h * 0.6, 2, 1, green, bush);
        y += h;
      }
    });
  });

  const flowerDots = [];
  const bloom = (x, y, r, p, seed) => bake(() => {
    part(() => {
      ell(x, y, r, r * 0.85, petals[p], null, -0.18);
      const step = 2.9;
      let row = 0;
      for (let j = -r + 1.6; j <= r - 1.4; j += step * 0.82, row++) {
        for (let i = -r + 1.6 + (row % 2) * step / 2; i <= r - 1.4; i += step) {
          const ox = i + (h2(row, floor(i * 3) + seed * 9) - 0.5), oy = j * 0.9;
          const nx = ox / r, ny = oy / (r * 0.85), d = nx * nx + ny * ny;
          if (d > 0.82) continue;
          const v = lt(nx, ny, sqrt(1 - d)) * 0.82 + (h2(floor(ox * 5), row + seed) - 0.5) * 0.24;
          part(() => {
            for (const q of [[0, -0.8], [-0.85, 0], [0.85, 0], [0, 0.8]]) ell(x + ox + q[0], y + oy + q[1], 0.85, 0.75, (a, b, c, lx, ly, px, py) => pick(petals[p], v + 0.16 - (a + b) * 0.1, px, py));
          }, petals[p][2]);
          dot(x + ox, y + oy, v > 0.6 ? C("fffbd6") : petals[p][9]);
        }
      }
    }, C("24164c"));
  });
  const leaf = (x, y, d) => part(() => {
    slab([[x, y], [x + 3 * d, y - 2.6], [x + 7 * d, y - 2.6], [x + 10.5 * d, y], [x + 7 * d, y + 2.8], [x + 3 * d, y + 2.6]], green, (lx, ly) => (ly < y ? 0.16 : -0.06), 0.8, 0.62);
    line(x + d, y, x + 9 * d, y, C("b0e468"));
    for (let k = 3; k < 8; k += 2) { line(x + k * d, y, x + (k + 1.4) * d, y - 1.8, C("68bf48")); line(x + k * d, y, x + (k + 1.4) * d, y + 1.8, C("38953f")); }
  }, C("0c2c24"));
  const leaves = bake(() => { leaf(16, 39, 1); leaf(53, 37, -1); leaf(10, 55, 1); leaf(59, 56, -1); leaf(27, 33, -1); leaf(41, 33, 1); }, 0);
  const flowers = [[22, 30, 5, 0, 0], [46, 29, 5, 1, 1.5], [12, 37, 8, 1, 2.5], [56, 36, 8, 0, 3.5], [19, 48, 8, 0, 4.5], [50, 47, 8, 1, 0.7], [10, 57, 7, 0, 5.5], [57, 57, 7, 1, 2]]
    .map(q => ({ s: bloom(q[0], q[1], q[2], q[2] === 8 && q[0] > 30 && q[1] > 40 ? 2 : q[3], q[4]), seed: q[4] }));
  const lo = floor(5 * Z), hi = floor(62 * Z), top = floor(6 * Z), bottom = floor(62 * Z);

  function scene(f, ph) {
    stamp(backdrop);
    for (let k = 0; k < 14; k++) {
      const x = 8 + (k * 17) % 50 + sin(ph * 2 + k), y = 20 + (k * 3) % 8;
      if (x > 38 && y < 21) continue;
      if (x < 28 || x > 40) line(x, y, x + 2, y, C("a8dcff"));
    }
    stamp(leaves);
    for (const q of flowers) stamp(q.s, sin(ph * 2 + q.seed) * 0.8, sin(ph * 2 + q.seed + 1.6) * 0.3);
    // 雨粒と波紋
    for (let k = 0; k < 18; k++) {
      const x = 8 + (k * 23) % 53, y = 7 + ((k * 13 + f * 3) % 48);
      line(x, y, x - 0.9, y + 3, C("d4efff"));
      dot(x - 0.9, y + 3, WHITE, 2);
      if (y > 50) { line(x - 3, y + 4, x - 1.6, y + 3.4, WHITE); line(x + 2, y + 4, x + 0.6, y + 3.4, WHITE); }
    }
    // 画面の枠内に収める
    const d = base.d;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (x < lo || x > hi || y < top || y > bottom) d[y * size + x] = 0;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return hydrangea_slope_hi;
},
function(){
const fumarole_vents_hi = (() => {
  // 噴気孔の岩場　12fps・48コマ
  const S = 71, OX = 1, OY = 0;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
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
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const rock = R("2a1410 4a2418 733828 9c5430 c47a44 e4a468", 16);
  const sulf = R("6a3c0c 8a5412 cf8d1e ffcb3d fff09a fffbd6", 14);
  const steam = R("8c98b4 aeb8d0 c9d4e6 e4ecf8 f6faff ffffff", 12);
  const rough = (x, y, px, py) => (vn(x * 0.6, y * 0.6) - 0.5) * 0.36 + (vn(x * 1.8, y * 1.8) - 0.5) * 0.24 + (h2(px, py) > 0.93 ? -0.2 : 0);

  const ground = bake(() => {
    part(() => {
      slab([[4, 52], [9, 44], [18, 41], [30, 45], [40, 40], [52, 43], [61, 47], [64, 55], [56, 61], [38, 63], [16, 61], [5, 58]], rock, rough, 2.4, 0.46);
      slab([[5, 57], [16, 59], [38, 61], [56, 59], [63.5, 55.5], [56, 61], [38, 63], [16, 61]], rock, rough, 0.8, 0.14);
      for (let k = 0; k < 26; k++) {
        const x = 8 + (k * 19) % 52, y = 45 + (k * 7) % 14;
        ell(x, y, 1 + h2(k, 1) * 1.6, 0.7 + h2(k, 2), rock, rough, h2(k, 3) > 0.5 ? 0.1 : -0.2);
      }
      for (const q of [[10, 57, 4.2, 2.4], [56, 57, 5.2, 2.6], [45, 54, 2.4, 1.6], [24, 61, 3, 1.4]]) ell(q[0], q[1], q[2], q[3], sulf, rough, -0.08);
    });
    const boulder = (pts, faces) => part(() => {
      slab(pts, rock, rough, 2, 0.42);
      for (const fc of faces) slab(fc[0], rock, rough, 1, fc[1]);
    });
    boulder([[6, 55], [8, 43], [13, 36], [18, 43], [21, 54]], [[[[8, 44], [13, 36.5], [14, 46], [9, 50]], 0.68], [[[14, 46], [13, 36.5], [18, 43], [20, 52]], 0.34]]);
    boulder([[48, 54], [51, 40], [57, 35], [62, 45], [62, 55]], [[[[51, 41], [56.5, 35.5], [57, 47], [50, 51]], 0.66], [[[57, 47], [56.5, 35.5], [62, 45], [62, 54]], 0.28]]);
    boulder([[23, 50], [27, 38], [34, 34], [42, 39], [45, 50], [34, 54]], [[[[27, 39], [34, 34.5], [35, 45], [28, 48]], 0.7], [[[35, 45], [34, 34.5], [42, 39], [44, 49]], 0.36]]);
    const crust = (x, y, rx, ry) => {
      part(() => {
        ell(x, y, rx, ry, (nx, ny, nz, lx, ly, px, py) => pick(sulf, 0.66 - (nx + ny) * 0.2 + rough(lx, ly, px, py), px, py));
        for (let k = 0; k < 14; k++) {
          const a = k / 14 * TAU;
          ell(x + cos(a) * rx * 0.86, y + sin(a) * ry * 0.86, 1.1, 0.9, sulf, null, k % 3 ? -0.05 : 0.2);
        }
      }, C("6a3c0c"));
      ell(x, y - 0.4, rx * 0.48, ry * 0.5, (nx, ny, nz, lx, ly, px, py) => pick(rock, 0.02 + Math.max(0, ny) * 0.24, px, py));
    };
    crust(34, 40, 8, 4);
    crust(15, 49, 7, 3.5);
    crust(52, 48, 7, 3.5);
    for (const c of [[24, 56, 29, 53], [29, 53, 32, 57], [32, 57, 39, 55], [39, 55, 43, 59], [29, 53, 27, 50]]) {
      line(c[0], c[1], c[2], c[3], C("1c0c0c"), 2);
      line(c[0], c[1] + 0.8, c[2], c[3] + 0.8, C("e4a468"));
    }
    line(28, 57.4, 31, 58.4, C("ffcb3d"), 2);
    line(36, 58.4, 40, 57.4, C("ffcb3d"), 2);
  });

  function plume(f, ph, vx, vy, h, off, lean, amp) {
    const power = 0.85 + 0.15 * sin(ph * 2 + off), puffs = [];
    for (let k = 0; k < 8; k++) {
      const t = ((f + k * 6 + off * 3) % 48) / 48;
      const fade = t > 0.7 ? 1 - (t - 0.7) * 2.6 : 1;
      puffs.push({ t, x: vx + lean * t * t + sin(t * 9 + off) * 2 * t, y: vy - t * h * power, r: (1.7 + 4.4 * t) * amp * fade });
    }
    puffs.sort((a, b) => b.t - a.t);
    part(() => {
      for (const q of puffs) {
        if (q.r <= 0.8) continue;
        const paint = (cx, cy, r) => ell(cx, cy, r, r * 0.92, (nx, ny, nz, lx, ly, x, y) => pick(steam, lt(nx, ny, nz) * 0.75 + 0.34 + (vn(lx * 0.8 - q.t * 7, ly * 0.8 + q.t * 9) - 0.5) * 0.3, x, y));
        paint(q.x, q.y, q.r);
        paint(q.x - q.r * 0.55, q.y + q.r * 0.3, q.r * 0.62);
        paint(q.x + q.r * 0.5, q.y - q.r * 0.35, q.r * 0.55);
      }
    }, C("aeb8d0"), 1);
  }

  function scene(f, ph) {
    stamp(ground);
    plume(f, ph, 15, 47, 30, 2, -3, 0.85);
    plume(f, ph, 52, 46, 28, 9, 3, 0.85);
    plume(f, ph, 34, 38, 31, 0, 2, 1.1);
    if (f % 24 < 8) sparkle(58, 55, f % 24 < 4 ? 1.5 : 2.5);
    if ((f + 12) % 24 < 8) sparkle(8, 56, 1.5);
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return fumarole_vents_hi;
},
function(){
const udu_pot_drum_hi = (() => {
  // 壺太鼓ウドゥ　12fps・48コマ
  const S = 72, OX = -3, OY = 4;
  const size = 164, Z = size / S, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, floor = Math.floor, RD = Math.round;

  function C(h) { const n = parseInt(h.replace("#", ""), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  // 色の段階を作る（暗い順の色を steps 段に補間）
  function R(list, steps = 11) {
    const src = list.split(" ").map(h => parseInt(h, 16)), a = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1) * (src.length - 1), k = Math.min(src.length - 2, floor(f)), t = f - k;
      const m = s => RD(((src[k] >> s) & 255) * (1 - t) + ((src[k + 1] >> s) & 255) * t);
      a[i] = (0xff000000 | (m(0) << 16) | (m(8) << 8) | m(16)) >>> 0;
    }
    return a;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y) {
    const k = floor(v * (r.length - 1) + 0.5 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function lt(nx, ny, nz) { const v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22; return v < 0 ? 0 : v > 1 ? 1 : v; }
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
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  const newLayer = () => ({ d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 });
  const base = newLayer(), pool = [], post = [], soft = new Uint8Array(size * size);
  let cur = base, depth = 0;

  function grow(L, a, b, c, d) { if (a < L.x0) L.x0 = a; if (b < L.y0) L.y0 = b; if (c > L.x1) L.x1 = c; if (d > L.y1) L.y1 = d; }
  // 設計座標の範囲を画素ごとに塗る
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, floor((x0 + OX) * Z)), xb = Math.min(size - 2, Math.ceil((x1 + OX) * Z));
    const ya = Math.max(1, floor((y0 + OY) * Z)), yb = Math.min(size - 2, Math.ceil((y1 + OY) * Z));
    if (xa > xb || ya > yb) return;
    grow(cur, xa, ya, xb, yb);
    const d = cur.d;
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z - OY;
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - OX, ly, x, y);
        if (c) d[y * size + x] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, r, tex, bias = 0) {
    const flat = typeof r === "number", call = typeof r === "function";
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      if (flat) return r;
      const nz = sqrt(1 - d);
      if (call) return r(nx, ny, nz, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  // 面取りつきの多角形
  function slab(p, r, tex, bev = 1.4, tone = 0.6) {
    let a = 1e9, b = 1e9, c = -1e9, e = -1e9, sum = 0;
    const edges = p.map((q, i) => {
      const n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
      sum += q[0] * n[1] - n[0] * q[1];
      const dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1;
      return { x: q[0], y: q[1], dx, dy, l2, l: sqrt(l2) };
    });
    const flat = typeof r === "number", call = typeof r === "function", sign = sum > 0 ? 1 : -1;
    area(a, b, c, e, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      if (flat) return r;
      if (call) return r(lx, ly, x, y);
      let v = tone + (0.5 - (lx - a) / (c - a || 1)) * 0.22 + (0.5 - (ly - b) / (e - b || 1)) * 0.24;
      if (bev > 0) {
        let best = 1e9, bn = 0;
        for (const q of edges) {
          let t = ((lx - q.x) * q.dx + (ly - q.y) * q.dy) / q.l2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = q.x + q.dx * t - lx, ey = q.y + q.dy * t - ly, d = ex * ex + ey * ey;
          if (d < best) { best = d; bn = (-0.6 * q.dy + 0.8 * q.dx) * sign / q.l; }
        }
        best = sqrt(best);
        if (best < bev) v += bn * 0.34 * (1 - best / bev * 0.6);
      }
      return pick(r, v + (tex ? tex(lx, ly, x, y) : 0), x, y);
    });
  }
  function box(x, y, w, h, r, tex, bev, tone) { slab([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, tex, bev, tone); }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, tex, bias = 0) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const flat = typeof r === "number", call = typeof r === "function";
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / l2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, rr = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > rr * rr) return 0;
      if (flat) return r;
      const nx = ex / rr, ny = ey / rr, nz = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (call) return r(nx, ny, nz, t, lx, ly, x, y);
      return pick(r, lt(nx, ny, nz) + bias + (tex ? tex(lx, ly, x, y, t) : 0), x, y);
    });
  }
  function tube(p, r0, r1, r, tex, bias) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r, tex, bias);
  }
  // 画素単位の線。w は画素の太さ
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = (x0 + OX) * Z, ay = (y0 + OY) * Z, bx = (x1 + OX) * Z, by = (y1 + OY) * Z;
    const n = Math.max(1, Math.ceil(Math.max(abs(bx - ax), abs(by - ay))));
    for (let k = 0; k <= n; k++) {
      const px = floor(ax + (bx - ax) * k / n - (w - 1) / 2), py = floor(ay + (by - ay) * k / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const x = px + i, y = py + j;
        if (x > 0 && y > 0 && x < size - 1 && y < size - 1) { cur.d[y * size + x] = c; grow(cur, x, y, x, y); }
      }
    }
  }
  function dot(x, y, c, w = 1) { line(x, y, x, y, c, w); }
  const INK = C("2a1626");
  function part(fn, edge = INK, pale = 0) {
    const to = cur, L = pool[depth] || (pool[depth] = newLayer());
    depth++; cur = L;
    fn();
    depth--; cur = to;
    if (L.x1 < 0) return;
    const d = L.d, t = to.d;
    const x0 = Math.max(1, L.x0 - 1), x1 = Math.min(size - 2, L.x1 + 1), y0 = Math.max(1, L.y0 - 1), y1 = Math.min(size - 2, L.y1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * size + x0; x <= x1; x++, i++) {
        if (d[i]) { t[i] = d[i]; if (to === base) soft[i] = pale; }
        else if (edge && t[i] && (d[i - 1] || d[i + 1] || d[i - size] || d[i + size])) t[i] = edge;
      }
    }
    grow(to, x0, y0, x1, y1);
    for (let y = L.y0; y <= L.y1; y++) d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  // 静止部分の焼き込み
  function bake(fn, edge = INK) {
    const to = cur, keep = depth, L = newLayer();
    depth = keep + 1; cur = L;
    fn();
    depth = keep; cur = to;
    const at = [], col = [], rim = [];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (L.d[i]) { at.push(i); col.push(L.d[i]); }
        else if (edge && (L.d[i - 1] || L.d[i + 1] || L.d[i - size] || L.d[i + size])) rim.push(i);
      }
    }
    return { at, col, rim, edge, L };
  }
  function stamp(s, dx = 0, dy = 0) {
    const mx = RD(dx * Z), my = RD(dy * Z), off = my * size + mx, t = cur.d;
    const ok = i => { const x = i % size + mx, y = floor(i / size) + my; return x > 0 && y > 0 && x < size - 1 && y < size - 1; };
    const moved = mx || my;
    for (const i of s.rim) if ((!moved || ok(i)) && t[i + off]) t[i + off] = s.edge;
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      if (moved && !ok(i)) continue;
      t[i + off] = s.col[k];
      if (cur === base) soft[i + off] = 0;
    }
    if (s.L.x1 >= 0) grow(cur, Math.max(1, s.L.x0 + mx - 1), Math.max(1, s.L.y0 + my - 1), Math.min(size - 2, s.L.x1 + mx + 1), Math.min(size - 2, s.L.y1 + my + 1));
  }
  const WHITE = C("ffffff");
  // 仕上げ後に重ねる光点（設計座標＋画素ずれ）
  function glint(x, y, c, w = 2, ox = 0, oy = 0) {
    const px = RD((x + OX) * Z) + ox, py = RD((y + OY) * Z) + oy;
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) post.push(px + i, py + j, c);
  }
  function sparkle(x, y, r, c = C("ffcb3d")) {
    const mid = C("fff09a"), n = RD(r * Z);
    glint(x, y, WHITE, 2);
    for (let k = 1; k <= n; k++) {
      const col = k > n * 0.65 ? c : k > n * 0.3 ? mid : WHITE, w = k < n * 0.4 ? 2 : 1;
      glint(x, y, col, w, -k, 0); glint(x, y, col, w, k + 1, 0); glint(x, y, col, w, 0, -k); glint(x, y, col, w, 0, k + 1);
    }
    if (n > 5) for (const a of [-2, 3]) for (const b of [-2, 3]) glint(x, y, mid, 1, a, b);
  }
  const PALE = C("7f89a8");
  function flush() {
    const d = base.d;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = d[i];
        if (!c) {
          const n = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - size] ? i - size : d[i + size] ? i + size : 0;
          if (n) c = soft[n] ? PALE : INK;
        }
        out[i] = c;
      }
    }
    for (let k = 0; k < post.length; k += 3) {
      const x = post[k], y = post[k + 1];
      if (x > 0 && y > 0 && x < size - 1 && y < size - 1) out[y * size + x] = post[k + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  function render(f) {
    base.d.fill(0);
    soft.fill(0);
    post.length = 0;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  }

  const clay = R("2e140c 4a2418 733828 9c5430 c47a44 e4a468 ffc890", 18);
  const skin = R("8a4838 b86a52 e89c74 ffc8a0 ffe2c4 fff0dc", 14);
  const cloth = R("121c50 1c2a6e 2a47a8 3c72d8 62a4f4 a8dcff", 14);
  const hole = R("0e0608 1e0c0c 3a1a14", 6);
  const grit = (x, y, px, py) => (vn(x * 0.9, y * 0.9) - 0.5) * 0.14 + (vn(x * 0.25, y * 2.2) - 0.5) * 0.09 + (h2(px, py) > 0.95 ? -0.2 : h2(px, py + 7) > 0.96 ? 0.14 : 0);

  const pot = bake(() => {
    part(() => ell(30, 57, 14.5, 4, clay, grit, -0.3));
    part(() => {
      ell(29, 39, 21, 19, (nx, ny, nz, lx, ly, x, y) => {
        let v = lt(nx, ny, nz) * 0.86 + 0.02 + grit(lx, ly, x, y);
        if (nx > 0.55 && ny > 0.1 && nx * nx + ny * ny > 0.8) v += 0.16;
        return pick(clay, v, x, y);
      });
      // 焼き目の帯と刻み模様
      for (let x = 9; x <= 49; x += 0.4) {
        const dy = sin((x - 29) / 20 * 1.2 + 1.57) * 4;
        dot(x, 44 + dy, C("5a2a18"), 2);
        dot(x, 45.3 + dy, C("eab478"));
        dot(x, 51 + dy, C("4a2418"));
      }
      for (let x = 12; x <= 46; x += 3.4) {
        const dy = sin((x - 29) / 20 * 1.2 + 1.57) * 4;
        line(x, 49.6 + dy, x + 1.6, 46.8 + dy, C("4a2418"));
        line(x + 1.6, 46.8 + dy, x + 3.2, 49.6 + dy, C("4a2418"));
        dot(x + 1.6, 48.9 + dy, C("eab478"), 2);
      }
    });
    part(() => slab([[22, 23.5], [24.4, 17], [33.6, 17], [36, 23.5]], (lx, ly, x, y) => {
      const u = (lx - 29) / 7;
      return pick(clay, 0.78 - abs(u + 0.34) * 0.52 + grit(lx, ly, x, y) - (ly > 22 ? 0.14 : 0), x, y);
    }));
    part(() => {
      ell(29, 16, 9, 4, (nx, ny, nz, lx, ly, x, y) => pick(clay, 0.62 - (nx + ny) * 0.24 + grit(lx, ly, x, y), x, y));
      ell(29, 16, 6.2, 2.4, hole);
      ell(29, 17.2, 4.6, 1.1, clay, null, -0.3);
    });
    ell(18, 31, 3.2, 5.4, (nx, ny, nz, lx, ly, x, y) => (nx * nx + ny * ny > 0.55 && h2(x, y) > 0.5 ? 0 : pick(clay, 0.9 - (nx + ny) * 0.08, x, y)));
    line(16, 29, 17.6, 26.6, C("ffe2c4"), 2);
    part(() => {
      ell(40, 36, 7.6, 8.1, (nx, ny, nz, lx, ly, x, y) => pick(clay, 0.7 - (nx + ny) * 0.26 + grit(lx, ly, x, y), x, y));
      ell(40, 36.5, 5.6, 6.1, (nx, ny, nz, lx, ly, x, y) => pick(clay, 0.24 + (nx + ny) * 0.22, x, y));
      ell(40.5, 37, 4.2, 4.7, hole, null, 0);
    });
  });

  function scene(f) {
    const t = f % 24;
    const lift = [1, 1, 1, 1, 1, 0.7, 0.3, 0, 0, 0, 0, 0.3, 0.6, 0.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1][t];
    stamp(pot);
    const hx = 43 + lift * 10, hy = 36 - lift * 3;
    // 腕と手
    part(() => cap(hx + 3, hy + 4, 60, 49, 4.2, 3.7, skin, null, -0.05));
    part(() => {
      cap(57, 46, 64, 53, 4.8, 4.8, cloth, (lx, ly) => (sin((lx + ly) * 1.9) > 0.7 ? -0.12 : 0));
      cap(55, 47, 59, 43, 1.4, 1.4, R("9396aa e0e4ec ffffff", 6));
    });
    part(() => ell(hx + 2, hy + 2, 6.6, 6.6, skin));
    for (let k = 0; k < 4; k++) {
      const end = hx - 5 + (k === 0 || k === 3 ? 2 : 0);
      part(() => {
        cap(hx + 1, hy - 3 + k * 3.3, end, hy - 4 + k * 3.3, 1.75, 1.55, skin, null, 0.06);
        dot(end - 0.4, hy - 4.3 + k * 3.3, C("fff0dc"), 2);
      }, C("8a4838"));
    }
    part(() => cap(hx + 3, hy - 3, hx - 1, hy - 8, 2, 1.6, skin, null, 0.04), C("8a4838"));
    line(hx + 1, hy + 4, hx + 4, hy + 6, C("b86a52"));
    if (t >= 8 && t < 22) {
      const u = (t - 8) / 14;
      for (let ring = 0; ring < 2; ring++) {
        const v = u - ring * 0.22;
        if (v < 0) continue;
        const rx = 7 + v * 16, ry = 3 + v * 4, cy = 14 - v * 6;
        for (let k = 0; k < 150; k++) {
          const a = k / 150 * TAU;
          if (sin(a) > 0.55 || (v > 0.55 && k % 10 > 5)) continue;
          const x = 29 + cos(a) * rx, y = cy + sin(a) * ry;
          glint(x, y, C(ring ? "3c72d8" : "62a4f4"), 2);
          glint(x, y - 0.8, C("a8dcff"), v > 0.5 ? 1 : 2);
        }
      }
      if (t < 13) for (const q of [[47, 29], [49, 34], [48, 45]]) line(q[0], q[1], q[0] + 2.4, q[1] + (q[1] - 37) * 0.3, C("ffcb3d"), 2);
    } else {
      sparkle(13, 24, t < 4 ? 2.5 : 1.2);
    }
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % N) + N) % N);
  };
})();
return udu_pot_drum_hi;
}
]);
