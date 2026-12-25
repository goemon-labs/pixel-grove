window.pixelBatch("4851-hi",[
function(){
const kantele_hi = (() => {
  // カンテレ　12fps・48コマ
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

  const WOOD = ramp("5a3422 8a5a3a a87850 b98a5c cca472 dcb987 eaca96 f2dcae fae8c0 fff2d4 fffbea");
  const PEG = ramp("2c3048 4e5874 6e7a98 8d9bbb b8c6e0 e8f2ff ffffff");
  const HOLE = ramp("2a1418 4a2c28 6c4230");
  const SKIN = ramp("8c4c3c c07860 d8906e e8a583 f4b894 ffc9a4 ffe0c4 fff0e0");
  const SLEEVE = ramp("182a50 27457a 3b5f9e 5884c4 86b0e4");
  const CUFF = ramp("a8a0b4 d0c8cc f4f0e8 ffffff");
  const body = bake(() => {
    const top = [[5, 27], [7, 24.6], [10, 23], [58, 8], [60.6, 8.8], [63, 13], [59, 48], [56, 51], [52, 53], [46, 52], [7, 38], [5.2, 34]];
    part(() => {
      poly(top, (u, v, X, Y) => {
        // 上の縁・側板・木目
        const edgeTop = 25 - (u - 10) * 0.31;
        if (v < edgeTop) return tone(WOOD, 0.9 + (edgeTop - v) * 0.04 - 0.05 * (vn(u * 3, v * 3) > 0.7), X, Y);
        if (v < edgeTop + 0.5) return WOOD[13];
        if (u > 56.2 - (v - 30) * 0.02) return tone(WOOD, 0.38 - (u - 56) * 0.02 + 0.08 * vn(u * 4, v * 0.6), X, Y);
        const flow = v + (u - 30) * 0.12 + 2.2 * vn(u * 0.09, v * 0.16) + Math.sin(u * 0.17) * 0.7;
        const g = flow * 0.62 - Math.floor(flow * 0.62);
        let t = 0.78 - (u + v - 40) * 0.0036 + (vn(u * 0.35, v * 2.4) - 0.5) * 0.1;
        if (g < 0.13) t -= 0.19; else if (g < 0.24) t -= 0.07; else if (g > 0.9) t += 0.07;
        if (v > 40 + (u - 30) * 0.2) t -= 0.12;
        return tone(WOOD, t, X, Y);
      });
      // 手前の厚み
      poly([[7, 37.4], [46, 51.4], [46, 52.6], [7, 38.6]], WOOD[10]);
      line(7.5, 37, 46, 50.8, WOOD[23], 1);
      line(46, 51.2, 52, 52.4, WOOD[5], 2);
      line(52, 52.6, 58.6, 47.6, WOOD[7], 2);
      line(10, 23.6, 57, 9, WOOD[27], 1);
      // 節
      ell(24, 41.6, 1.5, 0.8, (u, v, X, Y, nx, ny) => tone(WOOD, 0.34 + Math.abs(nx) * 0.3 + Math.abs(ny) * 0.2, X, Y), 0.3);
      ell(51, 21, 0.9, 0.6, WOOD[9], 0.2);
    });
    // 花形の響き穴と象嵌の輪
    ell(45, 40, 7, 7, (u, v, X, Y) => {
      const r = Math.hypot(u - 45, v - 40);
      if (r > 6.5) return WOOD[9];
      if (r > 5.9) return WOOD[25];
      return 0;
    });
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6, x = 45 + 4 * Math.cos(a), y = 40 + 4 * Math.sin(a);
      ell(x, y, 1.6, 1.6, WOOD[24]);
      ell(x, y, 1.35, 1.35, (u, v, X, Y, nx, ny) => tone(HOLE, 0.55 + ny * 0.5 + nx * 0.2, X, Y));
    }
    ell(45, 40, 2.4, 2.4, WOOD[25]);
    ell(45, 40, 2, 2, (u, v, X, Y, nx, ny) => tone(HOLE, 0.3 + ny * 0.45, X, Y));
    // 緒留めの金属棒
    part(() => {
      seg(12, 26, 13, 39, 1.5, 1.5, PEG);
      line(11.3, 26.5, 12.3, 38.4, PEG[27], 1);
      for (let k = 0; k < 7; k++) ell(12.6 + k * 0.1, 27 + k * 1.8, 0.45, 0.45, PEG[4]);
    });
  });
  const pins = bake(() => {
    for (let k = 0; k < 7; k++) {
      const x1 = 53 + (k > 4 ? -1 : 1), y1 = 14 + k * 5.6;
      part(() => {
        ell(x1 + 2, y1, 1.75, 1.75, PEG);
        line(x1 + 1.3, y1 + 0.4, x1 + 2.7, y1 - 0.4, PEG[2], 1);
        ell(x1 + 1.4, y1 - 0.7, 0.3, 0.3, PEG[27]);
      });
    }
  });

  function scene(f, t) {
    const beat = Math.floor(f / 12), age = f % 12;
    const which = [2, 5, 1, 4][beat];
    stamp(body);
    for (let k = 0; k < 7; k++) {
      const y0 = 27 + k * 1.8, x1 = 53 + (k > 4 ? -1 : 1), y1 = 14 + k * 5.6;
      const amp = k === which ? [2, -2, 1.6, -1.6, 1, -1, 1, -1, 0.5, -0.5, 0, 0][age] : 0;
      let px0 = 13, py0 = y0;
      const steps = 22;
      for (let i = 1; i <= steps; i++) {
        const u = i / steps, x = 13 + (x1 - 13) * u, y = y0 + (y1 - y0) * u + amp * Math.sin(u * Math.PI);
        line(px0, py0 + 0.75, x, y + 0.75, WOOD[6], 1);
        line(px0, py0, x, y, amp ? PEG[27] : ((i + k) % 7 < 2 ? PEG[25] : PEG[14]), amp ? 2 : 1);
        if (amp && age < 6) line(px0, py0 + (y - y0 - (y1 - y0) * u) * -1.7, x, y - amp * Math.sin(u * Math.PI) * 1.7, hex("#c8f6ff"), 1);
        px0 = x; py0 = y;
      }
    }
    stamp(pins);
    // はじく指
    const dip = age < 2 ? -2 : age < 4 ? -1 : 0;
    const hx = [30, 36, 28, 34][beat];
    part(() => {
      seg(hx + 9, 58, hx + 13, 60, 4.5, 4.5, (u, v, X, Y, nx, ny, nz) => tone(SLEEVE, light(nx, ny, nz) * 0.9 + (((X + Y) % 4) < 1 ? 0.12 : 0), X, Y));
      seg(hx + 7, 56, hx + 10, 58, 4, 4, CUFF);
      line(hx + 5.6, 58.4, hx + 9.6, 53.8, CUFF[5], 1);
    });
    part(() => {
      ell(hx + 4, 53 + dip, 6, 4.5, SKIN);
      seg(hx + 6, 51 + dip, hx + 4, 46 + dip, 1.8, 1.3, SKIN);
      seg(hx + 2, 52 + dip, hx - 2, 45 + dip, 2.2, 1.4, SKIN);
      ell(hx - 1.8, 45.2 + dip, 0.75, 1, SKIN[27], -0.55);
      ell(hx + 4.1, 46.2 + dip, 0.6, 0.85, SKIN[26], -0.3);
      line(hx + 0.8, 52.4 + dip, hx + 3.4, 50.8 + dip, SKIN[7], 1);
      line(hx + 4.6, 54.2 + dip, hx + 8, 52.8 + dip, SKIN[9], 1);
    });
    // こぼれる冷たい光の粒
    const sy = 27 + which * 1.8 + (14 + which * 5.6 - 27 - which * 1.8) * 0.45;
    for (let k = 0; k < 9; k++) {
      const a = k * 1.3 + beat * 1.9, d = 3 + age * (1.2 + (k % 3) * 0.2);
      const x = 31 + Math.cos(a) * d * 1.3, y = sy + Math.sin(a) * d * 0.6 - age * 0.9;
      if (age < 4 && k % 3 === 0) spark(x, y, 1.2, hex("#8fe4ff"));
      else if (age < 10) { dot(x, y, hex("#c8f6ff"), 0, 2); dot(x, y + 0.9, hex("#5fb8f0"), 0, age < 6 ? 2 : 1); dot(x - 0.3, y + 1.7, hex("#3a78c8"), 1, 1); }
    }
    spark(9, 13 + (beat % 2), age < 6 ? 2.2 : 1.4, hex("#8fe4ff"));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return kantele_hi;
},
function(){
const pata_pata_boards_hi = (() => {
  // ぱたぱた板返し　12fps・48コマ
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

  const PAPER = ["70101c a41c30 c8283c f2555a ff8a84 ffc0b4", "0c346c 144c94 1f6fc0 3fa0ea 7cc4f8 bce4ff", "7c4800 a86400 d98c0c ffc328 ffdc68 fff0b0",
    "0c4c28 146838 23894a 3fc470 7ce098 bcf4c8", "461c68 682c8c 8a3fb4 bd6fe0 d8a0f4 f0d0ff"].map(ramp);
  const WOOD = ramp("4c2c18 6c421e 8c5a30 a87440 c99558 e0b070 f6d398 fff0c4");
  const TAPE = ramp("8c7050 b89c70 d8c094 f4e3c0 fff6e0");
  const RED = ramp("701c34 a02c44 d9455a f47c84 ffb4b4");
  const SKIN = ramp("8c4c3c c07860 d8906e e8a583 f4b894 ffc9a4 ffe0c4 fff0e0");
  const CREAM = ramp("c8b08c e8d4ac fff6dc ffffff");
  const weave = r => (u, v, X, Y, nx, ny, nz) => tone(r, light(nx, ny, nz) * 0.8 + 0.1 + ((((X >> 1) + (Y >> 1)) & 1) ? 0.08 : -0.06), X, Y);

  function board(b) {
    const y = b.cy - b.h / 2, c = (b.i + b.side * 2) % 5, col = PAPER[c], h = b.h;
    part(() => {
      // 木の台（木目）
      poly([[b.x, y - 0.5], [b.x + 29, y - 0.5], [b.x + 29.5, y], [b.x + 29.5, y + h - 1], [b.x + 29, y + h - 0.5], [b.x, y + h - 0.5], [b.x - 0.5, y + h - 1], [b.x - 0.5, y]], (u, v, X, Y) => {
        const dv = v - y;
        let k = 0.62 + (vn(u * 0.25, v * 2.6) - 0.5) * 0.3;
        if (dv < 0.5) k = 0.92; else if (dv > h - 1.6) k = 0.28; else if (u > b.x + 28) k -= 0.2; else if (u < b.x + 0.6) k += 0.2;
        return tone(WOOD, k, X, Y);
      });
      // 色紙（和紙の繊維）
      const ph = Math.max(1, h - 2);
      poly([[b.x + 1.5, y + 0.6], [b.x + 27.5, y + 0.6], [b.x + 27.5, y + 0.6 + ph], [b.x + 1.5, y + 0.6 + ph]], (u, v, X, Y) => {
        const du = u - b.x, dv = (v - y - 0.6) / ph;
        let k = 0.68 - dv * 0.3 - (du - 14) * 0.004 + (h2(X >> 1, Y + c * 7) - 0.5) * 0.1;
        if (h2((X + Y) >> 2, (Y >> 1) + 31) > 0.93) k += 0.14;
        if (dv < 0.1) k += 0.14;
        if (dv > 0.82 && h > 4) k -= 0.22;
        return tone(col, k, X, Y);
      });
      if (h > 6) {
        const mx = b.x + 14.5, my = y + h / 2 - 0.2, ry = h / 3;
        if (b.side === 0) {
          // 丸い花紋
          ell(mx, my, 3.6, ry, col[5]);
          ell(mx, my, 3.1, ry - 0.45, CREAM);
          for (let k = 0; k < 6; k++) ell(mx + Math.cos(k * TAU / 6) * 2, my + Math.sin(k * TAU / 6) * ry * 0.55, 0.45, 0.45 * h / 10, col[12]);
          ell(mx, my, 0.85, 0.85 * h / 10, col[7]);
        } else {
          const s = h / 10;
          poly([[mx, my - 4.6 * s], [mx + 5.6, my], [mx, my + 4.6 * s], [mx - 5.6, my]], col[5]);
          poly([[mx, my - 3.8 * s], [mx + 4.6, my], [mx, my + 3.8 * s], [mx - 4.6, my]], CREAM);
          poly([[mx, my - 2 * s], [mx + 2.4, my], [mx, my + 2 * s], [mx - 2.4, my]], col[12]);
          ell(mx, my, 0.5, 0.5, CREAM[27]);
        }
        for (const o of [6, 23]) {
          poly([[b.x + o, my - 1.4 * h / 10], [b.x + o + 1.4, my], [b.x + o, my + 1.4 * h / 10], [b.x + o - 1.4, my]], CREAM[20]);
        }
      }
      line(b.x + 3, y + 1.2, b.x + 8, y + 1.2, hex("#ffffff"), 1);
      if (h > 6) line(b.x + 3, y + 2.2, b.x + 4.6, y + 2.2, hex("#ffffff"), 1);
      // 釘の留め
      for (const o of [1, 28]) ell(b.x + o, y + h - 1.3, 0.35, 0.35, WOOD[5]);
    });
  }

  function scene(f, t) {
    const half = Math.floor(f / 24);
    const boards = [];
    for (let i = 0; i < 5; i++) {
      const age = (f % 24) - i * 3 - 2;
      const p = Math.max(0, Math.min(1, age / 9));
      const side = (half + (p >= 0.5 ? 1 : 0)) % 2;
      const h = Math.max(3, 10 * Math.abs(Math.cos(Math.PI * p)));
      const sw = 5 * Math.sin(Math.PI * p);
      const x = 18 + (i % 2) * 2 + sw + Math.sin(t * TAU + i * 0.9) * 1.2;
      boards.push({ x, cy: 10 + i * 11.6, h, side, i, p });
    }
    for (let i = 0; i < 4; i++) {
      const a = boards[i], b = boards[i + 1];
      part(() => {
        for (const o of [3, 24]) seg(a.x + o, a.cy, b.x + o, b.cy, 1.4, 1.4, weave(TAPE));
        seg(a.x + 13, a.cy, b.x + 13, b.cy, 1.4, 1.4, weave(RED));
      });
    }
    for (const b of boards) {
      board(b);
      if (b.p > 0.3 && b.p < 0.75) {
        spark(b.x + 34, b.cy - 3, 1.3, hex("#ffe466"));
        line(b.x - 3, b.cy, b.x - 6, b.cy - 1.4, hex("#ffc328"), 2);
        line(b.x - 3, b.cy + 2.4, b.x - 5.4, b.cy + 2.6, hex("#ffc328"), 2);
      }
    }
    // 上の札をつまむ指
    const top = boards[0], q = f % 24, lift = q < 6 ? -1 : q < 8 ? -0.5 : 0;
    part(() => {
      seg(top.x - 9, 12 + lift, top.x, 12 + lift, 2.2, 1.7, (u, v, X, Y, nx, ny, nz) => tone(SKIN, light(nx, ny, nz) * 0.7 + 0.12, X, Y));
    });
    part(() => {
      seg(top.x - 8, 5 + lift, top.x - 2, 8 + lift, 2.6, 2.4, SKIN);
      seg(top.x - 2, 8 + lift, top.x + 2, 9 + lift, 2.2, 1.6, SKIN);
      ell(top.x + 1.8, 8.4 + lift, 1, 0.7, SKIN[27], 0.3);
      line(top.x - 3.4, 6.2 + lift, top.x - 2.2, 9.6 + lift, SKIN[9], 1);
    });
    part(() => {
      seg(top.x - 11, 7 + lift, top.x - 9, 9 + lift, 3.4, 3.4, weave(RED));
      line(top.x - 8.4, 5.6 + lift, top.x - 10.4, 11.6 + lift, CREAM[18], 2);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return pata_pata_boards_hi;
},
function(){
const airstair_truck_hi = (() => {
  // 空港のタラップ車　12fps・48コマ
  const S = 76, M = 2, N = 48;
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

  const WHITE = ramp("565e80 7d86a8 98a2c2 aeb8d4 c4cee6 d8e0f2 e8eefa f4f8ff ffffff");
  const BLUE = ramp("0c2c5c 164c8c 2f7fd0 54a4e8 98d0fc");
  const STEEL = ramp("262c44 3f4868 5d6788 8b95b6 c7d2ee e4ecff ffffff");
  const TYRE = ramp("120e1a 1f1a2c 2e2a40 46425c 66627c 8a86a0");
  const AMBER = ramp("8c4400 d97a00 ffae10 ffd83a fff6a0 ffffff");
  const GLASS = ramp("1c4c78 2c6c9c 4f9ecf 80c4e8 bff0ff eafcff");
  const RED = ramp("801818 c02c28 ff5a4a ff9484");
  const truck = bake(() => {
    // 車体（荷台）
    part(() => {
      poly([[5.5, 48.5], [60.5, 48.5], [60.5, 59.5], [5.5, 59.5]], (u, v, X, Y) => {
        let k = 0.86 - (v - 49) * 0.018 - (u - 30) * 0.0015;
        if (v < 49.6) k = 1;
        if (v > 56.6) k = 0.42 - (v - 57) * 0.05;
        if (Math.abs(u - 34) < 0.2 || Math.abs(u - 46) < 0.2) k -= 0.28;
        if (Math.abs(u - 34.5) < 0.2 || Math.abs(u - 46.5) < 0.2) k += 0.12;
        if (v > 54.5 && v < 56.6) return tone(BLUE, v < 55.2 ? 0.8 : v > 56 ? 0.25 : 0.5, X, Y);
        return tone(WHITE, k, X, Y);
      });
      // 通風口と尾灯
      for (let k = 0; k < 4; k++) line(37 + k * 1.8, 51, 37 + k * 1.8, 53.4, WHITE[6], 1);
      ell(59, 52, 1.4, 1.6, RED);
      ell(58.6, 51.4, 0.4, 0.4, hex("#ffffff"));
      for (let u = 25; u <= 57; u += 8) ell(u, 57.8, 0.35, 0.35, WHITE[22]);
      // タイヤの覆い
      for (const wx of [14, 49]) ell(wx, 61, 7.6, 7.6, (u, v, X, Y) => v < 59.5 ? tone(STEEL, 0.25 + (59 - v) * 0.02, X, Y) : 0);
    });
    // 運転台
    part(() => {
      poly([[5, 42], [6.6, 38.6], [9, 36], [11, 35.5], [19.5, 35.5], [20.5, 36.6], [21, 60], [4, 60], [3.5, 46]], (u, v, X, Y) => {
        let k = 0.9 - (v - 37) * 0.008;
        if (v < 37) k = 1;
        if (u > 18.6) k -= 0.14;
        if (u < 5) k -= 0.1;
        if (v > 55.5) k = 0.42 - (v - 56) * 0.04;
        return tone(WHITE, k, X, Y);
      });
      // 窓
      poly([[6.8, 44], [9.8, 38.8], [17, 38.6], [17.4, 39.2], [17.4, 47], [6.8, 47]], STEEL[8]);
      poly([[7.6, 44.2], [10.3, 39.6], [16.5, 39.5], [16.5, 46.2], [7.6, 46.2]], (u, v, X, Y) => {
        let k = 0.72 - (u - 7) * 0.035 - (v - 39) * 0.035;
        const d = u + v - 54;
        if (Math.abs(d) < 0.8 || Math.abs(d - 2.6) < 0.35) k = 0.95;
        return tone(GLASS, k, X, Y);
      });
      line(13.6, 39.6, 13.6, 46.2, STEEL[9], 1);
      // 扉の継ぎ目と取手
      line(17.8, 48, 17.8, 56, WHITE[8], 1);
      line(8, 48, 17.8, 48, WHITE[11], 1);
      rect(14, 49.5, 3, 1.2, STEEL[5]);
      line(14, 49.4, 16, 49.4, STEEL[20], 1);
      // 前照灯とバンパー
      ell(5, 53, 1.8, 2, STEEL);
      ell(5, 53, 1.2, 1.4, hex("#ffe466"));
      ell(4.6, 52.6, 0.5, 0.5, hex("#ffffff"));
      poly([[3, 57], [11, 57], [11, 60.2], [3, 60.2]], (u, v, X, Y) => tone(STEEL, v < 58 ? 0.75 : 0.35, X, Y));
      // 鏡
      line(6, 43, 3.4, 42, STEEL[9], 2);
      ell(3, 43, 0.9, 2, STEEL);
    });
    // 回転灯の台
    part(() => { rect(11, 34, 7, 2, STEEL); line(11, 33.7, 17, 33.7, STEEL[22], 1); });
  });
  const wheel = bake(() => {
    part(() => {
      ell(14, 61, 6, 6, (u, v, X, Y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        const tread = r > 0.82 && (Math.floor((Math.atan2(ny, nx) + 3.2) * 5) & 1);
        return tone(TYRE, 0.42 - nx * 0.18 - ny * 0.26 + (Math.abs(r - 0.7) < 0.07 ? 0.2 : 0) - (tread ? 0.22 : 0), X, Y);
      });
      ell(14, 61, 3.3, 3.3, STEEL);
      ell(14, 61, 2.2, 2.2, (u, v, X, Y, nx, ny) => tone(STEEL, 0.68 + nx * 0.2 + ny * 0.3, X, Y));
    }, 0);
  });

  function scene(f, t) {
    const lift = 5 - 5 * Math.cos(t * TAU);
    const top = 22 - lift;
    const stair = x => 45 + (top - 45) * (x - 17) / 41;
    // 油圧支柱
    part(() => {
      seg(42, 52, 44, stair(44) + 3, 2.4, 2.4, STEEL);
      seg(43, 51, 45, stair(45) + 3, 1, 1, (u, v, X, Y, nx) => tone(STEEL, 0.85 - nx * 0.4, X, Y));
      ell(42, 50, 3, 2.4, STEEL);
    });
    part(() => {
      poly([[15, 46], [57, top + 1], [66, top + 1], [66, top + 6], [58, top + 7], [22, 52], [15, 52]], (u, v, X, Y) => {
        const d = v - stair(u);
        let k = d > 4 ? 0.46 - (d - 4) * 0.025 : 0.86 - d * 0.02;
        if (u > 57) k = v < top + 3 ? 0.88 : 0.55;
        return tone(WHITE, k, X, Y);
      });
      for (let k = 0; k < 8; k++) {
        const x = 19 + k * 5, y = stair(x + 2);
        poly([[x - 0.4, y - 1.4], [x + 4.6, y - 1.4], [x + 4.6, y - 0.2], [x - 0.4, y - 0.2]], WHITE[27]);
        poly([[x - 0.4, y - 0.2], [x + 4.6, y - 0.2], [x + 4.6, y + 1.8], [x - 0.4, y + 1.8]], (u, v, X, Y) => tone(STEEL, 0.24 + (X % 3 === 0 ? 0.14 : 0), X, Y));
        line(x - 0.3, y + 2.2, x + 4.4, y + 2.2, STEEL[14], 2);
        line(x - 0.3, y - 0.4, x + 4.4, y - 0.4, hex("#ffd83a"), 1);
      }
      line(18, stair(18) + 5, 57, stair(57) + 5, BLUE[13], 3);
      line(18, stair(18) + 4.5, 57, stair(57) + 4.5, BLUE[25], 1);
      line(57.6, top - 0.2, 65.4, top - 0.2, WHITE[27], 1);
      line(58, top + 3, 65.4, top + 3, BLUE[13], 2);
      for (let x = 22; x <= 54; x += 8) ell(x, stair(x) + 6.6, 0.35, 0.35, WHITE[4]);
    });
    // 手すり
    part(() => {
      for (let x = 18; x <= 58; x += 10) seg(x, stair(x), x, stair(x) - 9, 0.65, 0.65, STEEL[19]);
      seg(18, stair(18) - 4.6, 58, stair(58) - 4.6, 0.25, 0.25, STEEL[17]);
      seg(17, stair(17) - 9, 58, top - 9, 1.15, 1.15, WHITE);
      seg(58, top - 9, 65, top - 9, 1.15, 1.15, WHITE);
      seg(65, top - 9, 65, top, 0.8, 0.8, STEEL[19]);
      ell(17, stair(17) - 9, 1.5, 1.5, WHITE);
    });
    stamp(truck);
    // 黄色い回転灯
    const on = Math.floor(f / 4) % 3;
    part(() => {
      ell(14, 33, 3, 3.4, (u, v, X, Y, nx, ny) => {
        if (v > 34.4) return 0;
        const beamX = [-0.55, 0, 0.55][on];
        return tone(AMBER, 0.45 - nx * 0.2 - ny * 0.25 + (Math.abs(nx - beamX) < 0.28 ? 0.4 : 0), X, Y);
      });
      ell(12.8, 31.4, 0.45, 0.8, hex("#ffffff"));
    });
    const Y1 = hex("#ffd83a"), Y2 = hex("#ffae10");
    if (on === 0) for (const s of [-1, 1]) { line(14 + s * 5, 31.4, 14 + s * 8.6, 29.8, Y1, 2); line(14 + s * 5.4, 33.6, 14 + s * 9, 33.6, Y2, 2); }
    if (on === 1) { spark(14, 32, 1.8, hex("#fff6a0")); line(14, 27.6, 14, 24, Y1, 2); }
    if (on === 2) for (const s of [-1, 1]) { line(14 + s * 4, 29.4, 14 + s * 6.6, 26.6, Y1, 2); dot(14 + s * 7, 33, Y2, 0, 3); }
    for (const wx of [14, 49]) {
      stamp(wheel, wx - 14, 0);
      for (let k = 0; k < 5; k++) {
        const a = t * TAU + k * TAU / 5;
        dot(wx + Math.cos(a) * 2.1, 61 + Math.sin(a) * 2.1, STEEL[6], 0, 2);
      }
      dot(wx, 61, STEEL[27], 0, 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return airstair_truck_hi;
},
function(){
const photo_studio_retro_hi = (() => {
  // 町の写真館　12fps・48コマ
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

  const WALL = ramp("3c6c58 5f9c7e 78b894 8fcca6 a4d8b8 b4e4c4 ccf0d8");
  const TRIM = ramp("8c8470 c2b698 d9cfb4 ece4cc f6f0dc fffdf0");
  const ROOF = ramp("4c1828 6c2438 8c3448 a04052 b2485a d2606a f08a84 ffb4a8");
  const BRICK = ramp("5c2018 8c3a2e a44c38 b9563e e0805a f4a47c");
  const WOOD = ramp("3c2014 5c3420 70422a 8a5638 a86c44 c48c5c e0b07c");
  const DOOR = ramp("4c241c 6c342c 8a4a3a 94503c b86a48 d8906c");
  const GLASS = ramp("1c3c54 2f5a70 4a86a0 6ca8c0 8ccadc bff0ff e8fbff");
  const CURTAIN = ramp("3a2444 543a62 76527c 9a6c96 c79ab0 ecc4d0");
  const STONE = ramp("6c6478 8c849c a8a0b4 c0bacc d4cede ece8f4");
  const LEAF = ramp("143c28 236040 35945a 4cae68 6ac878 a8ec9c");
  const house = bake(() => {
    // 煙突
    part(() => {
      poly([[42.5, 7.5], [48.5, 7.5], [48.5, 20], [42.5, 20]], (u, v, X, Y) => {
        const row = Math.floor((v - 7.5) / 1.6), m = ((v - 7.5) % 1.6 < 0.4) || ((u + (row & 1) * 1.5) % 3 < 0.4);
        return tone(BRICK, (m ? 0.2 : 0.62) - (u - 45) * 0.06 + (h2(row, Math.floor((u + (row & 1) * 1.5) / 3)) - 0.5) * 0.2, X, Y);
      });
      rect(42, 7, 8, 1.6, BRICK[20]);
    });
    // 外壁（下見板）
    part(() => {
      poly([[9.5, 26.5], [57.5, 26.5], [57.5, 60.5], [9.5, 60.5]], (u, v, X, Y) => {
        const b = (v - 27) % 3.4;
        let k = 0.74 + (h2(X >> 2, Y >> 1) - 0.5) * 0.07 - (v - 45) * 0.003;
        if (b < 0.45) k = 0.3; else if (b < 1) k += 0.18;
        if (v < 32.6) k -= 0.28;
        if (u > 54) k -= 0.14;
        return tone(WALL, k, X, Y);
      });
      for (const [x, d] of [[9.6, 0.1], [54.6, -0.12]]) {
        poly([[x, 27], [x + 3, 27], [x + 3, 60.5], [x, 60.5]], (u, v, X, Y) => {
          const m = (v - 27) % 4.4 < 0.5;
          return tone(TRIM, (m ? 0.3 : 0.74) + d - (u - x - 1.5) * 0.12, X, Y);
        });
      }
    });
    // 屋根（瓦）
    part(() => {
      poly([[34, 3.6], [63.6, 28.4], [4.6, 28.4]], (u, v, X, Y) => {
        const row = Math.floor((v + 0.3) / 3.2), vv = (v + 0.3) / 3.2 - row;
        const uu = ((u + (row & 1) * 2.6) / 5.2) % 1;
        const dome = 1 - (uu - 0.5) * (uu - 0.5) * 3;
        let k = (u < 34 ? 0.68 : 0.5) + (dome - 0.6) * 0.18 + (h2(Math.floor((u + (row & 1) * 2.6) / 5.2), row) - 0.5) * 0.14;
        if (vv > 0.66 + dome * 0.2) k = 0.16; else if (vv < 0.2) k -= 0.12;
        return tone(ROOF, k, X, Y);
      });
      seg(34, 4.4, 6.4, 27.4, 0.9, 0.9, ROOF[23]);
      seg(34, 4.4, 61.8, 27.4, 0.9, 0.9, ROOF[7]);
      poly([[4.6, 27], [63.6, 27], [63.6, 29.8], [4.6, 29.8]], (u, v, X, Y) => tone(TRIM, v < 27.8 ? 0.95 : v > 29 ? 0.25 : 0.72 - (u > 34 ? 0.08 : 0), X, Y));
      for (let u = 7; u < 62; u += 3) ell(u, 29.8, 0.9, 0.9, TRIM[9]);
      ell(34, 3.6, 1.6, 1.6, TRIM);
    });
    // 丸い看板（カメラ）
    part(() => {
      ell(34, 19, 7, 7, TRIM);
      ell(34, 19, 5.6, 5.6, (u, v, X, Y, nx, ny) => tone(TRIM, 0.2 + (nx + ny) * 0.2, X, Y));
      ell(34, 19, 5, 5, (u, v, X, Y, nx, ny) => tone(GLASS, 0.34 - ny * 0.3 - nx * 0.15, X, Y));
      poly([[30.5, 17.8], [32, 16.4], [35, 16.4], [36, 17.8], [37.6, 17.8], [37.6, 22], [30.5, 22]], hex("#2a2438"));
      line(31, 18.4, 37, 18.4, hex("#8c84a8"), 1);
      ell(34, 20, 1.8, 1.8, STONE[20]);
      ell(34, 20, 1.3, 1.3, GLASS);
      ell(33.6, 19.6, 0.35, 0.35, hex("#ffffff"));
      ell(36.6, 19, 0.45, 0.45, hex("#ffe466"));
    });
  });
  const front = bake(() => {
    // 扉
    part(() => {
      rect(43, 39, 11, 22, DOOR[6]);
      poly([[44, 39.8], [52.6, 39.8], [52.6, 60.4], [44, 60.4]], (u, v, X, Y) => tone(DOOR, 0.66 - (u - 48) * 0.03 + (vn(u * 2.4, v * 0.22) - 0.5) * 0.3, X, Y));
      rect(45, 42, 7, 8, DOOR[5]);
      poly([[45.4, 42.4], [51, 42.4], [51, 49], [45.4, 49]], (u, v, X, Y) => tone(GLASS, 0.62 - (v - 45) * 0.05 + (Math.abs(u + v - 93.5) < 0.6 ? 0.34 : 0), X, Y));
      line(48.2, 42.4, 48.2, 49, DOOR[7], 1);
      rect(45, 52, 7, 6, DOOR[10]);
      line(45, 52, 51, 52, DOOR[3], 1);
      line(45, 57, 51, 57, DOOR[22], 1);
      ell(45.6, 50.8, 0.8, 0.8, hex("#ffd848"));
      ell(45.3, 50.5, 0.25, 0.25, hex("#ffffff"));
    });
    // 縞の日よけ
    part(() => {
      for (let i = 0; i < 4; i++) {
        const c = i % 2 ? TRIM : ROOF;
        poly([[41 + i * 3.8, 33], [44.8 + i * 3.8, 33], [45.3 + i * 3.8, 38.4], [40.5 + i * 3.8, 38.4]], (u, v, X, Y) => tone(c, (i % 2 ? 0.94 : 0.74) - (v - 33) * 0.06 + (v < 33.6 ? 0.2 : 0), X, Y));
        ell(42.9 + i * 3.8, 38.4, 2.1, 1.3, c[i % 2 ? 17 : 14]);
      }
    });
    // 敷石と段
    part(() => {
      poly([[11.5, 56.6], [39.5, 56.6], [39.5, 60], [11.5, 60]], (u, v, X, Y) => tone(TRIM, v < 57.6 ? 0.9 : 0.5, X, Y));
      poly([[7.6, 60.4], [59.6, 60.4], [59.6, 63], [7.6, 63]], (u, v, X, Y) => tone(STONE, (v < 61.2 ? 0.8 : 0.48) - (Math.floor((u + (v > 61.8 ? 3 : 0)) / 0.4) % 17 === 0 ? 0.3 : 0) + (h2(X >> 1, Y >> 1) - 0.5) * 0.14, X, Y));
    });
    // 植え込み
    for (const [bx, fl] of [[14, "#ff7a9a"], [19, "#ffe466"], [34, "#ff7a9a"]]) {
      part(() => {
        for (const [dx, dy, r] of [[-1.6, 0.6, 1.7], [1.6, 0.6, 1.7], [0, -0.6, 2]]) ell(bx + dx, 56 + dy, r, r, (u, v, X, Y, nx, ny, nz) => tone(LEAF, light(nx, ny, nz) + (h2(X, Y) > 0.78 ? 0.2 : 0), X, Y));
        for (const [dx, dy] of [[0, -1.6], [-2, 0.4], [1.8, -0.2]]) {
          ell(bx + dx, 56 + dy, 0.6, 0.6, hex(fl));
          ell(bx + dx - 0.2, 55.8 + dy, 0.15, 0.15, hex("#ffffff"));
        }
      });
    }
  });

  function scene(f, t) {
    const flash = (f >= 10 && f < 16) ? f - 10 : (f >= 34 && f < 38) ? f - 34 + 2 : -1;
    stamp(house);
    // 飾り窓
    part(() => {
      rect(14, 34, 25, 22, (u, v, X, Y) => tone(WOOD, 0.62 - (u + v - 70) * 0.008 + (vn(u * 0.4, v * 2.2) - 0.5) * 0.28 + (v < 34.4 ? 0.3 : 0), X, Y));
      rect(15, 35, 23, 20, TRIM[22]);
      rect(16, 36, 21, 18, (u, v, X, Y) => {
        const fold = Math.sin(u * 1.5 + Math.sin(v * 0.2) * 0.8);
        if (flash >= 0 && flash < 3) return Math.hypot(u - 26.5, v - 45) < 10 - flash * 2 ? hex("#ffffff") : hex("#fffbe0");
        return tone(CURTAIN, (flash >= 3 ? 0.78 : 0.3) + fold * 0.16 - (v - 45) * 0.008 + (u + v < 62 ? 0.14 : 0), X, Y);
      });
      for (const [x, y, w, h, c] of [[17, 40, 9, 11, "#e0563e"], [28, 38, 8, 9, "#3f7fc0"]]) {
        const m = x + (w - 1) / 2, coat = hex(c);
        rect(x, y, w, h, (u, v, X, Y) => tone(AMB, 0.75 - (u - x + v - y) * 0.035, X, Y));
        rect(x + 1, y + 1, w - 2, h - 2, (u, v, X, Y) => tone(TRIM, 0.86 - (v - y) * 0.028, X, Y));
        ell(m, y + 3.8, 2.2, 2.2, WOOD[6]);
        ell(m, y + 4.9, 1.6, 1.6, hex("#ffc9a4"));
        ell(m - 0.3, y + 3.5, 1.6, 0.9, WOOD[10]);
        dotIn(m - 0.7, y + 4.8, WOOD[2]); dotIn(m + 0.7, y + 4.8, WOOD[2]);
        line(m - 0.4, y + 5.8, m + 0.4, y + 5.8, hex("#c85a50"), 1);
        poly([[m - 2.6, y + h - 1.6], [m - 1.6, y + h - 3.6], [m + 1.6, y + h - 3.6], [m + 2.6, y + h - 1.6]], coat);
        line(m, y + h - 3.6, m, y + h - 2, TRIM[27], 1);
      }
      line(29, 53, 36, 47, CURTAIN[26], 2);
      line(32, 53.6, 36.6, 49.6, CURTAIN[24], 1);
      line(15.8, 54.3, 36.4, 54.3, TRIM[6], 2);
    });
    stamp(front);
    if (flash >= 0) {
      if (flash < 4) spark(26.5, 45, 7 - flash, hex("#fff6a0"));
      if (flash < 3) for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) line(26.5 + a * 2.4, 45 + b * 2.4, 26.5 + a * (6 - flash), 45 + b * (6 - flash), hex("#ffffff"), 2);
      else spark(20, 38, 1.2, hex("#ffffff"));
    }
    // 屋根脇の星
    spark(8, 12, (f % 24 < 12) ? 1.2 : 2.2, hex("#ffe466"));
    // 煙突のけむり
    for (let k = 0; k < 3; k++) {
      const a = (f + k * 16) % 48;
      const x = 46 + a * 0.16 + Math.sin(a * 0.3 + k) * 1.1, y = 5.6 - a * 0.085, r = 1.1 + a * 0.02;
      if (a < 40) part(() => { ell(x, y + 0.2, r, r * 0.8, STONE[a < 24 ? 25 : 21]); }, -1);
    }
  }
  function dotIn(u, v, c) { ell(u, v, 0.1, 0.1, c); }
  const AMB = ramp("8c5c08 c48c18 ffcf4a ffe478 fff09a");

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return photo_studio_retro_hi;
},
function(){
const anvil_cloud_hi = (() => {
  // かなとこ雲　12fps・48コマ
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

  const CL = ramp("4a5078 565c88 6a729c 8b94bc 9ca6cc b4bedc c8d2ec dbe4f6 ecf2fe f6faff ffffff");
  const BOLT = ramp("a86800 e8a000 ffd830 ffee80 fffbd0 ffffff");
  // もくもくした雲の塊。下側は暗く、ふちは細かく波打つ
  function puff(cx, cy, rx, ry, base) {
    ell(cx, cy, rx, ry, (u, v, X, Y, nx, ny, nz) => {
      const wob = vn(u * 0.55 + cx, v * 0.55);
      if (nx * nx + ny * ny > 0.82 + wob * 0.34) return 0;
      let k = light(nx, ny, nz) * 0.62 + base + (vn(u * 0.42, v * 0.42) - 0.5) * 0.24 + (vn(u * 1.1, v * 1.1) - 0.5) * 0.1;
      k -= Math.max(0, v - 34) * 0.014;
      return tone(CL, k, X, Y);
    });
  }
  const anvil = bake(() => {
    part(() => {
      poly([[5, 9.4], [8, 7.6], [20, 7], [34, 5.4], [46, 6.6], [60, 7.4], [63.4, 9.2], [63, 12], [57, 13.4], [52, 17], [47, 19.4], [43, 24], [25, 24], [21, 19.4], [16, 17], [11, 13.6], [5, 12]], (u, v, X, Y) => {
        const streak = vn(u * 0.14 + 3, v * 1.15);
        let k = 1.02 - (v - 6) * 0.033 + (streak - 0.5) * 0.3 - Math.max(0, u - 40) * 0.003;
        if (v > 15) k += (vn(u * 0.4, v * 0.4) - 0.5) * 0.2;
        return tone(CL, k, X, Y);
      });
      puff(34, 9, 13, 4.4, 0.46);
      puff(46, 10, 9, 3.2, 0.38);
      puff(22, 10.4, 9, 3, 0.4);
      for (const [x, y, len] of [[7, 9.6, 12], [44, 11.4, 15], [12, 12.4, 9], [52, 8.6, 9]]) line(x, y, x + len, y - 0.4, CL[25], 1);
      for (const [x, y, len] of [[9, 11.4, 9], [47, 13, 10]]) line(x, y, x + len, y - 0.2, CL[13], 1);
    }, 0);
  });
  const side = [
    bake(() => { part(() => { puff(17, 16, 7.4, 3, 0.26); puff(12, 14, 4.4, 2.4, 0.3); }, CL[15]); }),
    bake(() => { part(() => { puff(50, 16, 8.4, 3.2, 0.22); puff(56, 14, 4.4, 2.4, 0.2); }, CL[13]); })
  ];
  const tower = bake(() => {
    part(() => {
      puff(34, 27, 12.4, 10.4, 0.34);
      puff(30, 20, 6, 4.4, 0.42);
      puff(40, 22, 6.4, 5, 0.34);
    }, CL[13]);
    part(() => { puff(25, 33, 10.4, 9.6, 0.32); puff(19, 36, 5.6, 5, 0.3); }, CL[14]);
    part(() => { puff(43, 32, 11.4, 9.4, 0.24); puff(49, 36, 6, 5.4, 0.2); }, CL[11]);
    part(() => { puff(33, 37, 13.4, 8.4, 0.3); puff(34, 31, 7, 5.4, 0.38); }, CL[12]);
  });
  const low = [
    bake(() => { part(() => { puff(17, 42, 10.4, 7.4, 0.2); puff(12, 45, 6, 4.4, 0.16); }, CL[11]); }),
    bake(() => { part(() => { puff(51, 42, 10.4, 7.4, 0.1); puff(57, 45, 5.4, 4, 0.08); }, CL[9]); }),
    bake(() => {
      part(() => { puff(29, 43, 11.4, 7.4, 0.18); }, CL[10]);
      part(() => { puff(40, 44, 11.4, 6.6, 0.1); }, CL[9]);
      part(() => {
        poly([[13.6, 44.6], [53.6, 44.6], [52, 48], [46, 49.6], [22, 49.6], [16, 48]], (u, v, X, Y) => tone(CL, 0.34 - (v - 44) * 0.055 + (vn(u * 0.4, v * 0.9) - 0.5) * 0.22, X, Y));
      }, -1);
    })
  ];

  function scene(f, t) {
    const b = Math.sin(t * TAU), b2 = Math.cos(t * TAU);
    const zap = (f >= 8 && f < 14) || (f >= 30 && f < 36);
    const lit = zap && f % 3 !== 2;
    stamp(anvil, b * 0.6, 0);
    stamp(side[0], b2, 0);
    stamp(side[1], -b2, 0);
    stamp(tower, 0, b * 0.5);
    stamp(low[0], 0, b * 0.6);
    stamp(low[1], 0, -b * 0.6);
    stamp(low[2]);
    if (lit) {
      // 雲の内側の発光
      const G = [hex("#fff6c0"), hex("#ffe890"), hex("#ffffff")];
      ell(34, 33, 10, 8, (u, v, X, Y, nx, ny) => {
        const r = nx * nx + ny * ny + (vn(u * 0.6, v * 0.6) - 0.5) * 0.5;
        if (r < 0.14) return G[2];
        if (r < 0.34) return G[0];
        if (r < 0.62) return ((X + Y) & 1) ? G[0] : 0;
        return r < 0.9 && (X & 1) && (Y & 1) ? G[1] : 0;
      });
    }
    // 雨脚
    const R1 = hex("#4f8fe0"), R2 = hex("#9fd4ff"), R3 = hex("#2c60b8");
    for (let k = 0; k < 16; k++) {
      const x = 15 + k * 2.55, ph = (f * 1.5 + k * 5 + (k % 3) * 2) % 12;
      for (let n = 0; n < 2; n++) {
        const y = 50.6 + ph + n * 7;
        if (y > 63) continue;
        const sl = q => x - (q - 51) * 0.3;
        ray(sl(y), y, sl(y + 1.6), y + 1.6, R2, 1);
        ray(sl(y + 1.6), y + 1.6, sl(y + 3), y + 3, R1, 1);
        ray(sl(y + 3), y + 3, sl(y + 3.6), y + 3.6, R3, 2);
      }
    }
    if (zap) {
      const pts = f < 20 ? [[36, 30], [31, 37], [33.4, 38], [29, 43], [35, 43.6], [31, 52], [32.6, 52.4], [28, 61]] : [[31, 26], [36, 33], [34.6, 34.4], [39, 40], [33, 42.4], [38, 50], [36.4, 51], [40, 60]];
      part(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const r = 1.7 - i * 0.2;
          seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r - 0.2, BOLT[12]);
        }
        for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], BOLT[24], i < 3 ? 3 : 2);
        const m = pts[3];
        line(m[0], m[1], m[0] - 6, m[1] + 4, BOLT[14], 2);
        line(m[0] - 6, m[1] + 4, m[0] - 6.6, m[1] + 9, BOLT[14], 1);
      }, BOLT[1]);
      const e = pts[pts.length - 1];
      spark(e[0], e[1] + 1, 2, hex("#ffe466"));
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return anvil_cloud_hi;
},
function(){
const moussaka_hi = (() => {
  // ムサカ　12fps・48コマ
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

  const PLATE = ramp("5c648c 8c94b8 a4accc b8c0dc ccd4ec dce4f6 eaf0fc f6f8ff ffffff");
  const BLUE = ramp("24447c 3c68ac 6c98d4");
  const BECH = ramp("b08848 d8b870 e8d098 f6dfa0 fcecc0 fff3cc fffae4");
  const CRUST = ramp("5c2c08 8a4c10 b8661c d8882c e8a23c f8c458 ffd870 ffe9a0 fff6c8");
  const MEAT = ramp("3c0c0c 681c18 8a3020 a0402a b0482a cc5c34 e07a48");
  const SKIN = ramp("1c0824 3c1448 5a2068 7a3488 9c54a4");
  const FLESH = ramp("8c7444 c4a870 e8d49a f8e8b8");
  const LEAF = ramp("103c1c 1f6030 2c7c3c 35944a 50b054 6ac860 a8e88c");
  const plate = bake(() => {
    part(() => {
      ell(34, 50, 29, 12, (u, v, X, Y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        let k = 0.72 - nx * 0.14 - ny * 0.2;
        if (r > 0.93) k += ny < 0 ? 0.2 : -0.22;
        else if (r > 0.84) k += ny < 0 ? -0.12 : 0.16;
        if (r > 0.86 && r < 0.9) return tone(BLUE, 0.6 - nx * 0.3 - ny * 0.3, X, Y);
        return tone(PLATE, k, X, Y);
      });
      ell(34, 49.6, 23.4, 9, (u, v, X, Y, nx, ny) => tone(PLATE, 0.46 + ny * 0.34 + nx * 0.1, X, Y));
      ell(34, 50.4, 22.6, 7.8, (u, v, X, Y, nx, ny) => tone(PLATE, 0.8 + ny * 0.1 - nx * 0.06, X, Y));
      // 皿の上の影とソース
      ell(36, 52.6, 20, 4.4, (u, v, X, Y) => tone(PLATE, 0.4, X, Y));
      for (const [x, y, r] of [[16, 55, 1.6], [50, 55.4, 1.2], [53, 53.6, 0.6]]) ell(x, y, r * 1.5, r * 0.7, (u, v, X, Y, nx, ny, nz) => tone(MEAT, 0.6 - ny * 0.2 + nz * 0.1, X, Y));
    });
  });
  // 断面の層。右の面は暗くする
  function layers(u, d, shadeK, X, Y) {
    const n = vn(u * 0.9, d * 0.9), g = h2(X >> 1, Y >> 1);
    if (d < 3) return tone(BECH, 0.82 - d * 0.07 + (n - 0.5) * 0.3 - shadeK, X, Y);
    if (d < 6) return tone(BECH, 0.54 + (n - 0.5) * 0.45 - (g > 0.93 ? 0.25 : 0) - shadeK, X, Y);
    if (d < 7) return tone(CRUST, 0.34 + (n - 0.5) * 0.3 - shadeK * 0.6, X, Y);
    if (d < 11) {
      let k = 0.56 - (d - 7) * 0.07 + (vn(u * 1.7, d * 1.7) - 0.5) * 0.7;
      if (g > 0.9) k = 0.95;
      return tone(MEAT, k - shadeK, X, Y);
    }
    if (d < 12) return tone(SKIN, 0.3 - shadeK, X, Y);
    if (d < 14.2) {
      const seed = Math.abs(((u + 1) % 3.4) - 1.7) < 0.35 && Math.abs(d - 13) < 0.4;
      return seed ? FLESH[2] : tone(FLESH, 0.72 + (n - 0.5) * 0.45 - (d - 12) * 0.08 - shadeK, X, Y);
    }
    if (d < 15.4) return tone(SKIN, 0.55 + (n - 0.5) * 0.4 - shadeK, X, Y);
    if (d < 19) return tone(MEAT, 0.48 - (d - 15) * 0.07 + (vn(u * 1.9, d * 1.9) - 0.5) * 0.66 - shadeK + (g > 0.94 ? 0.3 : 0), X, Y);
    return tone(SKIN, 0.55 - (d - 19) * 0.13 + (n - 0.5) * 0.35 - shadeK, X, Y);
  }
  const block = bake(() => {
    part(() => {
      poly([[10.6, 24], [43, 32], [43, 55.4], [10.6, 47.4]], (u, v, X, Y) => {
        const d = v - (24 + (u - 11) * 0.25) + (vn(u * 0.45, v * 0.2) - 0.5) * 1.6;
        return layers(u, d, (u - 11) * 0.001, X, Y);
      });
      poly([[43, 32], [59.4, 21.8], [59.4, 45], [43, 55.4]], (u, v, X, Y) => {
        const d = v - (32 - (u - 43) * 0.625) + (vn(u * 0.45 + 9, v * 0.2) - 0.5) * 1.6;
        return layers(u + 40, d, 0.2, X, Y);
      });
      line(43, 32.6, 43, 54.8, MEAT[3], 2);
      line(43.6, 32.6, 43.6, 54.6, BECH[13], 1);
    });
    // 焼き目のある白ソースの天面
    part(() => {
      poly([[10.4, 24.2], [12, 22.4], [28, 14.6], [31, 14.4], [58, 21.2], [59.8, 22.4], [58, 23.8], [45, 31.8], [42, 32.6]], (u, v, X, Y) => {
        const a = vn(u * 0.23, v * 0.4), b = vn(u * 0.6 + 7, v * 0.9);
        let k = 0.86 - (a > 0.56 ? (a - 0.56) * 1.6 : 0) - (b > 0.68 ? (b - 0.68) * 1.1 : 0) - (u - 30) * 0.002;
        if (h2(X >> 1, Y) > 0.95) k += 0.12;
        return tone(CRUST, k, X, Y);
      });
      for (const [x, y, rx, ry] of [[24, 22, 5, 2.4], [40, 20, 6, 2.4], [47.4, 24, 4, 2], [34, 27, 5, 2], [18, 24, 3, 1.5]]) {
        ell(x, y, rx, ry, (u, v, X, Y, nx, ny) => {
          const r = Math.hypot(nx, ny) + (vn(u * 0.9, v * 1.4) - 0.5) * 0.7;
          if (r > 0.92) return 0;
          return tone(CRUST, 0.24 + r * 0.45 - ny * 0.08 + (vn(u * 2, v * 2) - 0.5) * 0.24, X, Y);
        });
      }
      line(13, 23, 28, 15.6, CRUST[27], 2);
      line(12, 24.8, 42.4, 32.2, BECH[25], 2);
      line(43.6, 32, 58.4, 22.8, BECH[14], 1);
    }, CRUST[4]);
  });
  const herb = bake(() => {
      for (const [x, y, rx, ry, a] of [[29, 17.4, 4.6, 2.2, -0.2], [35.4, 14.8, 3.4, 2, -0.6], [33, 19, 3, 1.6, 0.5]]) {
        part(() => {
          ell(x, y, rx, ry, (u, v, X, Y, nx, ny, nz) => {
            const p = (u - x) * Math.cos(a) + (v - y) * Math.sin(a), q = (v - y) * Math.cos(a) - (u - x) * Math.sin(a);
            let k = light(nx, ny, nz) * 0.75 + (q < 0 ? 0.12 : -0.06);
            if (Math.abs(q) < 0.22) k = 0.95;
            else if (Math.abs(((p * 1.1 - Math.abs(q)) % 1.6)) < 0.22) k -= 0.18;
            return tone(LEAF, k, X, Y);
          }, a);
        }, LEAF[2]);
      }
  });

  function scene(f, t) {
    stamp(plate);
    stamp(block);
    const spots = [[30, 20], [46, 22], [23, 26], [38, 26], [50, 21]];
    spots.forEach(([x, y], k) => {
      const a = (f + k * 7) % 16;
      if (a < 4) {
        ell(x, y, 0.9 + a * 0.2, 0.6 + a * 0.12, CRUST[25]);
        ell(x + 0.4, y + 0.3, 0.5, 0.35, CRUST[9]);
      } else if (a < 10) {
        const r = 1.3 + (a - 4) * 0.14;
        ell(x, y + 0.35, r + 0.35, r * 0.75, CRUST[7]);
        ell(x, y - 0.25, r, r * 0.85, (u, v, X, Y, nx, ny, nz) => tone(CRUST, light(nx, ny, nz) * 0.5 + 0.55, X, Y));
        ell(x - r * 0.35, y - r * 0.55, 0.3, 0.22, hex("#ffffff"));
      } else if (a < 12) {
        const d = a - 9;
        for (const [p, q] of [[-2, -1.4], [2, -1.4], [0, -2.6]]) dot(x + p * d * 0.6, y + q * d * 0.6, BECH[25], 0, 2);
      }
    });
    stamp(herb);
    // 湯気
    const S1 = hex("#ffffff"), S2 = hex("#b8c4e0");
    for (let k = 0; k < 3; k++) {
      const x = 20 + k * 14, ph = (f + k * 16) % 48;
      for (let d = 0; d < 26; d++) {
        const q = d * 0.3, y = 16 - ph / 6 - q;
        const xx = x + Math.sin((q + ph / 3) * 0.7) * 1.8;
        if (y > 1) { dot(xx, y, S1, 1, d < 4 || d > 21 ? 1 : 2); dot(xx + 0.85, y, S2, 1, d < 7 || d > 18 ? 1 : 2); }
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
return moussaka_hi;
},
function(){
const umibozu_hi = (() => {
  // 海坊主　12fps・48コマ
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

  const BODY = ramp("05040c 0c0a18 110e1e 161226 1c182e 221c3a 2a2446 322a52 3e3866 4a4478 6c68a4");
  const EYE = ramp("7a5a10 c87a00 f0a808 ffd418 ffe858 fff8a0 ffffff");
  const FOAM = ramp("5ca0d0 7fc8f0 bfeaff e8f8ff ffffff");
  const BACK = ramp("081830 0e2448 163a6a 20548c 3878ac 6ca8d0");
  const SEA = ramp("0c1c3c 12305c 1c4c86 2a6fb0 4a9cd4 8ccaf0");
  const TS = [hex("#1a1020"), hex("#ffffff"), hex("#05040c"), hex("#6a2a58")];

  function wave(base, amp, phase, bottom, cols) {
    const top = x => base + amp * Math.sin(x * 0.33 + phase) + amp * 0.5 * Math.sin(x * 0.67 - phase);
    part(() => {
      for (let X = X0(3.5); X <= X1(63.5); X++) {
        const u = U(X), y0 = top(u), e = (u - 33.5) / 31;
        const y1 = bottom - 7 * Math.pow(Math.abs(e), 4);
        const Ya = X0(y0), Yb = X1(y1);
        if (Ya > Yb) continue;
        grow(X, Ya, X, Yb);
        // 波頭のしぶき模様
        const lip = 1.1 + vn(u * 0.9 - phase * 2, 3) * 1.3;
        for (let Y = Ya; Y <= Yb; Y++) {
          const v = U(Y), d = v - y0;
          let c;
          if (d < lip) c = tone(FOAM, 1 - d / lip * 0.45 + (h2(X, Y) - 0.8) * 0.3, X, Y);
          else {
            const flow = Math.sin((v - top(u + 4) * 0.55) * 1.35 + vn(u * 0.2 + phase, v * 0.2) * 3);
            let k = 0.86 - d * 0.052 + (flow > 0.72 ? 0.17 : flow < -0.8 ? -0.1 : 0);
            if (d < lip + 0.7) k = 0.98;
            c = tone(cols, k, X, Y);
            if (d > 1.6 && d < 8 && vn(u * 1.1 - phase * 3, v * 1.3) > 0.8) c = tone(FOAM, 0.35, X, Y);
          }
          TG[Y * size + X] = c;
        }
      }
    }, SEA[0]);
  }
  function eye(ex, ey, blink) {
    if (blink) {
      seg(ex - 4.6, ey, ex, ey + 0.9, 0.7, 0.9, EYE[13]);
      seg(ex, ey + 0.9, ex + 4.6, ey, 0.9, 0.7, EYE[13]);
      return;
    }
    ell(ex, ey, 7.4, 7.4, (u, v, X, Y, nx, ny) => ((X + Y) & 1) && Math.hypot(nx, ny) > 0.86 ? BODY[20] : 0);
    ell(ex, ey, 6.2, 6.2, EYE[1]);
    ell(ex, ey, 5.3, 5.3, (u, v, X, Y, nx, ny) => {
      const r = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
      let k = 0.66 - nx * 0.14 - ny * 0.2 - (r > 0.84 ? 0.2 : 0) + (Math.sin(a * 17) > 0.7 && r > 0.4 ? 0.08 : 0);
      return tone(EYE, k, X, Y);
    });
    const px = ex + (ex < 34 ? 1 : -1);
    ell(px, ey + 1, 1.7, 2.7, EYE[5]);
    ell(px, ey + 1, 1.2, 2.2, TS[0]);
    ell(ex - 2.1, ey - 2.6, 1.15, 1.15, TS[1]);
    ell(ex + 2.2, ey + 2.6, 0.4, 0.4, EYE[26]);
  }
  function scene(f, t) {
    const rise = 4 * Math.sin(t * TAU);
    const ph = t * TAU * 2;
    wave(41, 2.2, -ph, 56, BACK);
    part(() => {
      const cy = 29 - rise;
      const dome = (u, v, X, Y) => {
        const nx = (u - 34) / 21.4, ny = Math.min(0, (v - cy) / 23.4);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let k = 0.1 + Math.max(0, -nx * 0.42 - ny * 0.55 + nz * 0.55) * 0.55 + (vn(u * 0.35, (v + rise) * 0.35) - 0.5) * 0.09;
        const rim = nx * nx + ny * ny;
        if (rim > 0.8 && nx + ny < -0.45) k += (rim - 0.8) * 2.1;
        if (rim > 0.88 && nx > 0.6) k += 0.12;
        // ぬめった筋
        if (Math.sin(u * 0.9 + vn(u * 0.2, (v + rise) * 0.12) * 5) > 0.95 && v > cy + 9) k += 0.1;
        return tone(BODY, k, X, Y);
      };
      ell(34, cy, 21, 23, dome);
      rect(14, cy + 2, 40.9, 30, dome);
      for (let k = 0; k < 14; k++) {
        const a = -2.72 + k * 0.07;
        dotIn(34 + Math.cos(a) * 17.6, cy + Math.sin(a) * 19.6, BODY[k > 3 && k < 10 ? 25 : 22]);
      }
      ell(23.4, cy - 13, 2.2, 3.6, BODY[25], 0.55);
      ell(22.6, cy - 14.2, 0.9, 1.6, hex("#c8c8f0"), 0.55);
      const blink = f >= 30 && f < 33;
      eye(25, cy - 1, blink);
      eye(43, cy - 1, blink);
      ell(34, cy + 9, 4, 2.1, TS[2]);
      seg(30.6, cy + 8.8, 34, cy + 9.6, 0.3, 0.3, TS[3]);
      seg(34, cy + 9.6, 37.4, cy + 8.8, 0.3, 0.3, TS[3]);
    }, BODY[0]);
    wave(49 - rise * 0.4, 2.6, ph, 62, SEA);
    for (let k = 0; k < 11; k++) {
      const a = (f + k * 7) % 24, side = k % 2 ? 1 : -1;
      const x = 34 + side * (17 + (k % 3) * 3 + a * 0.3 - (k > 6 ? 3 : 0)), y = 47 - rise * 0.4 - a * 0.9 + a * a * 0.04;
      dot(x, y, FOAM[27], 0, a < 14 ? 3 : 2);
      if (a < 14) dot(x - side * 0.2, y + 1.2, FOAM[8], 0, 2);
    }
    if (f % 16 < 8) spark(8, 12, 1.4, hex("#8c9ce0")); else spark(60, 9, 1.4, hex("#8c9ce0"));
  }
  function dotIn(u, v, c) { ell(u, v, 0.15, 0.15, c); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return umibozu_hi;
},
function(){
const peacock_spider_hi = (() => {
  // クジャクハエトリグモ　12fps・48コマ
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

  const WHITE = ramp("9c94c4 c8c0e0 f4f0ff ffffff");
  const ORANGE = ramp("8c1c08 c43414 ff5a28 ff7c20 ff9a20 ffc040");
  const YELLOW = ramp("b88400 e8b820 ffe048 fff6a0");
  const BLUE = ramp("0c2c6c 1c64c4 2a8ce8 48b4f4 80e0fc");
  const TEAL = ramp("0c6c70 14a898 30e0c0 90f8e0 d8fff8");
  const PURPLE = ramp("34104c 541c70 7a2a9a a44cc0");
  const RED = ramp("6c1010 a01c1c d03428 e84830 ff8a70");
  const FUR = ramp("241820 3a2830 5a4048 806058 a88470 d0b094 f0d8c0");
  const LEGC = ramp("1c1020 322434 4a3844 5a4450 8a6a60 b09080");
  const PALP = ramp("806050 a88470 d8c4b0 fff4e8 ffffff");
  const EYE = ramp("05020a 140c1c 2a1c40 3c2860 6c54a0 b8d8ff");
  const cx = 34, cy = 40;
  // 扇の腹は一度描いて回転させる
  const fan = bake(() => {
    part(() => {
      for (let Y = X0(4); Y <= X1(46); Y++) {
        const y = U(Y);
        for (let X = X0(3); X <= X1(65); X++) {
          const x = U(X), dx = x - cx, dy = y - cy;
          const a = Math.atan2(dy, dx), r = Math.hypot(dx, dy * 0.9);
          const edge = 28 + 1.3 * Math.abs(Math.sin(a * 7));
          if (r > edge || dy > 4) continue;
          const stripe = Math.abs(Math.sin(a * 6));
          // 細かい鱗毛と放射状の毛並み
          const hair = (vn(a * 38, r * 0.34) - 0.5) * 0.44;
          const scale = (h2(X >> 1, Y >> 1) - 0.5) * 0.18;
          const lit = -Math.cos(a) * 0.08 - Math.sin(a) * 0.05;
          let c;
          if (r > 26) c = tone(WHITE, 0.72 + hair + (r > 28 ? 0.2 : 0), X, Y);
          else if (r > 22.5) c = tone(ORANGE, (stripe > 0.6 ? 0.42 : 0.74) + hair + lit, X, Y);
          else if (r > 20.5) c = tone(YELLOW, 0.66 + hair + lit + (r > 21.4 && r < 21.8 ? 0.3 : 0), X, Y);
          else if (r > 14) {
            if (stripe > 0.75) c = tone(ORANGE, 0.5 + hair + lit, X, Y);
            else if (stripe > 0.45) c = tone(TEAL, 0.5 + hair + scale + lit + (20.5 - r) * 0.02, X, Y);
            else c = tone(BLUE, (Math.cos(a) < -0.1 ? 0.56 : 0.34) + hair + scale + (r - 17) * 0.025, X, Y);
          } else if (r > 12) c = tone(TEAL, 0.74 + hair + scale, X, Y);
          else c = stripe > 0.6 ? tone(RED, 0.5 + hair + lit, X, Y) : tone(PURPLE, 0.55 + hair + lit, X, Y);
          grow(X, Y, X, Y);
          TG[Y * size + X] = c;
        }
      }
      for (const a of [-2.4, -1.57, -0.74]) {
        const x = cx + Math.cos(a) * 17.4, y = cy + Math.sin(a) * 19;
        ell(x, y, 2.3, 2.3, PURPLE[5]);
        ell(x, y, 1.8, 1.8, TEAL);
        ell(x - 0.5, y - 0.6, 0.55, 0.55, TEAL[27]);
      }
    });
  });
  function spin(L, ang, du) {
    const ox = PX(cx) + Math.round(du * Z), oy = PX(cy), sx0 = PX(cx), sy0 = PX(cy), ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let y = Math.max(1, L.b - 14); y <= Math.min(size - 2, L.e + 14); y++) {
        for (let x = Math.max(1, L.a - 14); x <= Math.min(size - 2, L.c + 14); x++) {
          const dx = x - ox, dy = y - oy;
          const sx = Math.round(sx0 + dx * ca + dy * sa), sy = Math.round(sy0 - dx * sa + dy * ca);
          if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
          const c = L.d[sy * size + sx];
          if (c) { grow(x, y, x, y); TG[y * size + x] = c; }
        }
      }
    }, FUR[1]);
  }
  const hairy = r => (u, v, X, Y, nx, ny, nz) => tone(r, light(nx, ny, nz) * 0.82 + (vn(X * 0.55, Y * 0.3) - 0.5) * 0.34 + 0.06, X, Y);

  function scene(f, t) {
    const bob = Math.sin(t * TAU * 4);
    const tilt = 0.14 * Math.sin(t * TAU * 2);
    const step = Math.floor(f / 6) % 2;
    spin(fan, tilt, 0);
    const tw = Math.floor(f / 3);
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI + 0.22 + k * 0.34 + tilt, r = k % 2 ? 18 : 24;
      if ((tw + k) % 4 < 2) spark(cx + Math.cos(a) * r, cy + Math.sin(a) * r / 0.9, (tw + k) % 4 === 0 ? 1.3 : 0.5, TEAL[27]);
    }
    for (const s of [-1, 1]) {
      const up = (s < 0) === (step === 0);
      part(() => {
        const kx = cx + s * 24, ky = up ? 29 : 37;
        seg(cx + s * 8, 45 + bob, kx, ky, 1.8, 1.6, hairy(LEGC));
        seg(kx, ky, cx + s * 27, up ? 19 : 29, 1.5, 1.3, LEGC);
        ell(kx, ky, 1.7, 1.7, LEGC);
        seg(cx + s * 26.6, up ? 21 : 31, cx + s * 27, up ? 18 : 28, 1.8, 1.8, PALP);
        for (let i = 1; i < 6; i++) {
          const q = i / 6, x = cx + s * (8 + 16 * q), y = 45 + bob + (ky - 45 - bob) * q;
          line(x, y - 1.6, x + s * 0.6, y - 2.9, LEGC[18], 1);
        }
      });
      [[20, 49, 23, 61], [16, 55, 16, 62], [10, 56, 8, 62]].forEach(([kx, ky, fx2, fy], i) => {
        const l = ((i + step + (s > 0 ? 1 : 0)) % 2) ? -2 : 0;
        part(() => {
          seg(cx + s * 7, 47 + bob, cx + s * kx, ky + l, 1.8, 1.6, hairy(LEGC));
          seg(cx + s * kx, ky + l, cx + s * fx2, fy + l, 1.4, 1, LEGC);
          ell(cx + s * kx, ky + l, 1.6, 1.5, LEGC[20]);
          ell(cx + s * fx2, fy + l, 1.2, 0.8, LEGC[24]);
        });
      });
    }
    part(() => {
      ell(cx, 46 + bob, 14, 11, hairy(FUR));
      for (let x = -12; x <= 12; x += 1.5) {
        const y = 36 + bob + x * x * 0.03;
        line(cx + x, y + 1, cx + x * 1.06, y - 0.6 - (Math.floor(x * 7) & 1) * 0.7, FUR[20], 1);
      }
      for (const x of [-10, 3]) {
        ell(cx + x + 3.5, 38.4 + bob, 4.2, 1.2, hairy(RED), x < 0 ? -0.16 : 0.16);
      }
    });
    for (const s of [-1, 1]) {
      part(() => {
        const ex = cx + s * 6, ey = 44 + bob;
        ell(ex, ey, 5.6, 5.8, EYE[3]);
        ell(ex, ey, 4.8, 5, (u, v, X, Y, nx, ny) => tone(EYE, 0.12 + Math.max(0, ny - 0.1) * 0.66 * (1 - Math.abs(nx) * 0.7), X, Y));
        ell(ex - 1.8, ey - 2.2, 1.6, 1.8, hex("#ffffff"));
        ell(ex + 2, ey + 2, 0.55, 0.55, EYE[27]);
        ell(ex + 0.6, ey + 3.6, 1.6, 0.4, EYE[17]);
      }, FUR[22]);
      part(() => {
        ell(cx + s * 13, 42 + bob, 2.2, 2.2, EYE);
        ell(cx + s * 13 - 0.7, 41.2 + bob, 0.6, 0.6, hex("#ffffff"));
      }, FUR[20]);
      part(() => { ell(cx + s * 3, 55 + bob, 2.6, 3.6 + (step ? 0.4 * s : -0.4 * s), hairy(PALP)); });
    }
    for (const s of [-1, 1]) {
      ell(cx + s * 11.4, 49.2 + bob, 1.6, 0.8, (u, v, X, Y) => ((X + Y) & 1) ? hex("#ff8a80") : hex("#ffaaa0"));
    }
    seg(cx - 2, 51 + bob, cx, 52.2 + bob, 0.25, 0.25, FUR[2]);
    seg(cx, 52.2 + bob, cx + 2, 51 + bob, 0.25, 0.25, FUR[2]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return peacock_spider_hi;
},
function(){
const laksa_hi = (() => {
  // ラクサ麺　12fps・48コマ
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

  const BOWL = ramp("14285c 24488c 3264b4 4a88d8 70b0f0 a8d4fc");
  const RIM = ramp("6c7498 8c98bc c4cce4 eef2fc ffffff");
  const SOUP = ramp("6c1c08 8c2c10 a83818 cc5018 f0701c fc9428 ffb840 ffd060");
  const NOODLE = ramp("a85820 c89048 e0b468 f4d8a0 f8dc9c fff4d8 fffdf0");
  const WHITE = ramp("a89880 c8b8a0 ece4d4 fffdf6 ffffff");
  const YOLK = ramp("a84800 d06a00 f49a08 ffc420 ffe060 fff6b0");
  const SHRIMP = ramp("7a2010 c83818 ee5a28 ff8a48 ffb884 ffe4d0");
  const LEAF = ramp("143c1c 1c5a28 2f8c3c 58c050 a0e470");
  const WOOD = ramp("4c2010 6c3018 8c4424 a85a30 c8743c f0a868 ffd0a0");
  const CHILI = ramp("7c0c10 b81820 e83028 ff7060");
  const bowl = bake(() => {
    part(() => {
      ell(34, 40, 28, 22, (u, v, X, Y, nx, ny, nz) => {
        if (v < 39.6) return 0;
        let k = light(nx, Math.max(0, ny - 0.2), nz) * 0.72 + 0.08;
        if (Math.abs(nx + 0.62) < 0.07 && ny < 0.7) k += 0.28;
        if (ny > 0.55 && nx > 0.1) k -= 0.1;
        return tone(BOWL, k, X, Y);
      });
      // 白抜きの丸紋と帯
      for (let x = 11; x <= 57; x += 9) {
        const y = 52 - Math.pow((x - 34) / 12, 2);
        ell(x, y, 2.5, 2.5, (u, v, X, Y, nx) => tone(RIM, 0.85 - nx * 0.2 - (x > 40 ? 0.15 : 0), X, Y));
        for (let k = 0; k < 4; k++) ell(x + Math.cos(k * TAU / 4) * 1.3, y + Math.sin(k * TAU / 4) * 1.3, 0.35, 0.35, BOWL[13]);
        ell(x, y, 0.5, 0.5, BOWL[8]);
      }
      for (let x = 7; x <= 61; x += 0.4) {
        const y = 45.6 + 2 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 28, 2)));
        dotIn(x, y, RIM[x > 44 ? 12 : 20]);
      }
      rect(24, 61, 21, 3, (u, v, X, Y) => tone(BOWL, (v < 61.2 ? 0.8 : 0.34) - (u - 34) * 0.012, X, Y));
    });
    part(() => {
      ell(34, 39, 29, 10, (u, v, X, Y, nx, ny) => {
        const r = Math.hypot(nx, ny);
        return tone(RIM, 0.68 - nx * 0.18 - ny * 0.14 + (r > 0.92 ? (ny < 0 ? 0.3 : -0.16) : 0), X, Y);
      });
    });
    ell(34, 39, 25.2, 7.8, (u, v, X, Y, nx, ny) => tone(SOUP, 0.14 + ny * 0.1 + vn(u, v) * 0.14, X, Y));
    ell(34, 40, 24.2, 6.7, (u, v, X, Y, nx, ny) => {
      const s = vn(u * 0.22 + 4, v * 0.55);
      let k = 0.56 + (s - 0.5) * 0.5 + (vn(u * 0.8, v * 1.4) - 0.5) * 0.16 - nx * 0.04;
      // 辛味油の輪
      if (vn(u * 0.7 + 9, v * 1.3) > 0.77) k += 0.22;
      return tone(SOUP, k, X, Y);
    });
    for (const [x, y] of [[14, 39], [27, 44.4], [46, 44.4], [55, 39], [38, 34], [18, 43], [50, 43.4]]) {
      ell(x, y, 0.8, 0.5, SOUP[25]);
      ell(x + 1.2, y + 0.3, 0.5, 0.35, CHILI[18]);
      dotIn(x - 0.3, y - 0.2, SOUP[27]);
    }
  });
  const toppings = bake(() => {
    // 米麺
    for (let k = 0; k < 4; k++) {
      let p = null;
      for (let x = 21; x <= 45; x += 1) {
        const q = [x, 36 + k * 2.4 + Math.sin(x * 0.55 + k * 2) * 1.6];
        if (p) {
          line(p[0], p[1] + 0.8, q[0], q[1] + 0.8, NOODLE[5], 2);
          line(p[0], p[1], q[0], q[1], NOODLE[k % 2 ? 24 : 18], 3);
          line(p[0], p[1] - 0.4, q[0], q[1] - 0.4, NOODLE[k % 2 ? 27 : 23], 1);
        }
        p = q;
      }
    }
    // 半熟卵
    part(() => {
      ell(47, 36, 8, 6, (u, v, X, Y, nx, ny, nz) => tone(WHITE, light(nx, ny, nz) * 0.6 + 0.4, X, Y));
      ell(47, 36, 4.6, 3.7, WHITE[17]);
      ell(47, 36, 4.2, 3.4, (u, v, X, Y, nx, ny, nz) => tone(YOLK, light(nx, ny, nz) * 0.62 + 0.24 + (vn(u * 1.6, v * 1.6) - 0.5) * 0.16, X, Y));
      ell(47.6, 36.6, 1.8, 1.3, YOLK[13]);
      ell(45.6, 34.6, 0.9, 0.6, hex("#ffffff"));
    });
    // 海老
    part(() => {
      poly([[22, 40.6], [26, 40], [29.4, 38.4], [28, 41.6], [28.4, 45.4], [25.4, 43.4], [23, 43.6]], (u, v, X, Y) => tone(SHRIMP, 0.34 + Math.sin((u - v) * 2.4) * 0.12 + (30 - u) * 0.02, X, Y));
      for (let i = 0; i <= 14; i++) {
        const a = 2.7 + i * 0.27, r = 4.2 - i * 0.14, stripe = i % 4 === 3;
        ell(19 + Math.cos(a) * 6, 37 + Math.sin(a) * 5, r, r, (u, v, X, Y, nx, ny, nz) => tone(SHRIMP, light(nx, ny, nz) * (stripe ? 0.4 : 0.6) + (stripe ? 0.6 : 0.16), X, Y));
      }
      ell(14.2, 38.6, 0.9, 0.9, hex("#2a1020"));
      dotIn(13.9, 38.2, hex("#ffffff"));
      seg(13.4, 39.4, 9.4, 34.6, 0.25, 0.1, SHRIMP[14]);
    }, SHRIMP[0]);
    // 香草
    for (const [x, y, rx, ry, a] of [[33, 44, 5, 2.4, -0.1], [39.4, 42, 3.2, 3, 0.7], [29, 34, 3.2, 2, -0.4]]) {
      part(() => {
        ell(x, y, rx, ry, (u, v, X, Y, nx, ny, nz) => {
          const p = (u - x) * Math.cos(a) + (v - y) * Math.sin(a), q = (v - y) * Math.cos(a) - (u - x) * Math.sin(a);
          let k = light(nx, ny, nz) * 0.7 + 0.14 + (q < 0 ? 0.1 : -0.06);
          if (Math.abs(q) < 0.22) k = 0.22;
          else if (Math.abs((p - Math.abs(q)) % 1.7) < 0.22) k -= 0.16;
          return tone(LEAF, k, X, Y);
        }, a);
      }, LEAF[2]);
    }
    part(() => {
      rect(54, 36, 2, 2, CHILI);
      ell(53, 42, 2.4, 1.6, CHILI, 0.3);
      ell(52.4, 41.4, 0.6, 0.35, CHILI[27]);
      dotIn(53.4, 42.4, NOODLE[23]);
    });
  });

  function scene(f, t) {
    const lift = 3 * Math.sin(t * TAU);
    stamp(bowl);
    stamp(toppings);
    // 持ち上げた麺と箸
    const hy = 18 - lift;
    part(() => {
      for (let k = 0; k < 4; k++) {
        for (let Y = X0(hy), e = X1(38.4); Y <= e; Y++) {
          const y = U(Y), x = 28 + k * 3 + Math.sin(y * 0.45 + k * 1.7 - t * TAU * 2) * 1.2;
          const X = PX(x - 0.5);
          if (X < 2 || X > size - 8) continue;
          grow(X, Y, X + 4, Y);
          const b = k % 2 ? 0.04 : -0.06;
          TG[Y * size + X] = NOODLE[18];
          TG[Y * size + X + 1] = tone(NOODLE, 0.96 + b, X + 1, Y);
          TG[Y * size + X + 2] = tone(NOODLE, 0.84 + b, X + 2, Y);
          TG[Y * size + X + 3] = tone(NOODLE, 0.66 + b, X + 3, Y);
          TG[Y * size + X + 4] = NOODLE[9];
        }
      }
    }, NOODLE[1]);
    part(() => {
      seg(22, hy + 3, 58, 6 - lift / 2, 1, 1.7, WOOD);
      line(30, hy, 56, 5 - lift / 2, WOOD[23], 1);
      for (let i = 0; i < 3; i++) line(52 + i * 2, 6.4 - lift / 2 + (hy - 3) * 0.09 * (2 - i), 53 + i * 2, 9 - lift / 2 + (hy - 3) * 0.09 * (2 - i), WOOD[4], 1);
    }, WOOD[1]);
    part(() => {
      seg(25, hy - 3, 62, 11 - lift / 2, 1, 1.7, (u, v, X, Y, nx, ny, nz) => tone(WOOD, light(nx, ny, nz) * 0.62 + 0.05, X, Y));
      line(30, hy - 2.4, 60, 10 - lift / 2, WOOD[17], 1);
    }, WOOD[0]);
    for (const x of [30, 36]) ell(x, 38, 1, 0.55, SOUP[26]);
    // 箸先のしずく
    const d = f % 24;
    if (d < 12) dot(33.4, hy + 5 + d * d * 0.13, SOUP[24], 0, 3);
    // 湯気
    const S1 = hex("#ffffff"), S2 = hex("#b8c4e0");
    for (let k = 0; k < 2; k++) {
      const bx = k ? 50 : 11, ph = (f + k * 24) % 48;
      for (let i = 0; i < 34; i++) {
        const q = i * 0.33;
        if (q >= 11 - ph / 12) break;
        const y = 31 - q - ph / 8, x = bx + Math.sin(q * 0.65 - t * TAU * 3 + k * 2) * (1 + q * 0.22);
        const w = i < 4 || q > 9 - ph / 12 ? 1 : 2;
        dot(x, y, S1, 1, w); dot(x + 0.85, y, S2, 1, w);
      }
    }
  }
  function dotIn(u, v, c) { ell(u, v, 0.12, 0.12, c); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return laksa_hi;
},
function(){
const cave_explorer_hi = (() => {
  // 洞窟探検家　12fps・48コマ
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

  const SKIN = ramp("8c4438 c07058 d88468 e89c78 f4b088 ffc49c ffd4b0 ffddc0 ffecd8");
  const SUIT = ramp("5c2408 8c3c14 a84c14 c4621c d87424 ec8a2c ff9c3c ffb050 ffcc80");
  const HELM = ramp("704000 b86c00 e49c08 ffc81c ffe460 fff4a8 ffffff");
  const BOOT = ramp("140c0c 2c1c18 4c3024 74503c a07858");
  const ROPE = ramp("6c4418 8c5c24 a87438 c08c48 d8a860 f4d090 fff0c8");
  const MUD = ramp("3c2414 54341c 6c4428 8c5c3c a87850");
  const STEEL = ramp("2c3450 54607c 6c7898 8490ac a8b4d0 c4d0e8 f0f6ff");
  const DROP = [hex("#dff6ff"), hex("#5cc0f4"), hex("#2a7cc4")];
  const weave = (r, k) => (u, v, X, Y, nx, ny, nz) => {
    let q = light(nx, ny, nz) * 0.86 + (k || 0) + ((((X + Y * 2) & 3) === 0) ? -0.07 : 0.02) + (vn(u * 0.45, v * 0.45) - 0.5) * 0.14;
    // 泥はね
    if (vn(u * 0.62 + 13, v * 0.62) > 0.77) return tone(MUD, q, X, Y);
    return tone(r, q, X, Y);
  };
  const face = bake(() => {
    part(() => {
      ell(32, 28, 12, 11, (u, v, X, Y, nx, ny, nz) => tone(SKIN, light(nx, ny, nz) * 0.66 + 0.3 - (v < 25 ? (25 - v) * 0.09 : 0), X, Y));
      ell(29, 33, 1.6, 0.9, (u, v, X, Y) => ((X + Y) & 1) ? MUD[18] : 0);
    });
  });
  const helm = bake(() => {
    part(() => {
      ell(32, 20, 15, 12, (u, v, X, Y, nx, ny, nz) => {
        if (v > 22) return 0;
        let k = light(nx, ny, nz) * 0.82 + 0.08 + (vn(u * 1.4, v * 1.4) - 0.5) * 0.06;
        if (Math.abs(nx + 0.5) < 0.09 && ny < -0.1) k += 0.24;
        return tone(HELM, k, X, Y);
      });
      line(32, 8.6, 32, 14, HELM[9], 2);
      line(32.7, 8.8, 32.7, 14, HELM[23], 1);
      for (const s of [-1, 1]) line(32 + s * 10.4, 12.6, 32 + s * 13, 19, HELM[10], 1);
      rect(15, 21, 35, 3, (u, v, X, Y) => tone(HELM, (v < 21.4 ? 0.82 : 0.44) - (u - 30) * 0.008, X, Y));
      for (const x of [19, 45]) { ell(x, 22.4, 0.7, 0.7, STEEL); }
      ell(42, 17, 2.4, 1.6, (u, v, X, Y) => vn(u * 1.6, v * 1.6) > 0.45 ? MUD[14] : 0);
    });
  });
  const lamp = bake(() => {
    part(() => {
      ell(32, 17, 4.6, 4.6, STEEL);
      ell(32, 17, 3.4, 3.4, STEEL[4]);
      ell(32, 17, 2.8, 2.8, (u, v, X, Y, nx, ny) => Math.hypot(nx, ny) < 0.55 ? hex("#fffce8") : tone(HELM, 0.9 - ny * 0.1, X, Y));
      ell(31, 16, 1, 1, hex("#ffffff"));
    });
  });

  function scene(f, t) {
    const dir = Math.sin(t * TAU);
    const bob = f % 24 < 12 ? 0 : 1;
    const look = dir * 3;
    const rope = y => 46 + Math.sin(y * 0.12 + t * TAU) * 1.2;
    part(() => {
      for (let Y = X0(3.6), e = X1(63.4); Y <= e; Y++) {
        const y = U(Y), x = rope(y), X = PX(x - 1.5);
        grow(X, Y, X + 6, Y);
        for (let i = 0; i < 7; i++) {
          const q = y * 1.5 + i * 0.62, tw = q - Math.floor(q / 2.6) * 2.6;
          TG[Y * size + X + i] = tone(ROPE, (i < 2 ? 0.82 : i > 4 ? 0.34 : 0.62) - (tw < 0.6 ? 0.3 : tw > 1.8 ? -0.14 : 0), X + i, Y);
        }
      }
    });
    // 脚と長靴
    part(() => {
      seg(27, 48, 25, 57, 3.6, 3.4, weave(SUIT, 0));
      seg(38, 48, 39, 57, 3.6, 3.4, weave(SUIT, -0.16));
      for (const x of [24, 40]) {
        ell(x, 60, 6, 3.6, BOOT);
        ell(x, 61.6, 6, 1.4, BOOT[5]);
        ell(x - 2.4, 58.6, 1.6, 0.7, BOOT[24]);
        line(x - 3.6, 57, x + 3.6, 57, STEEL[9], 1);
        for (let i = -4; i <= 4; i += 2) dotIn(x + i, 62.4, BOOT[20]);
      }
    });
    part(() => {
      ell(32, 44 + bob, 11, 11, weave(SUIT, 0.02));
      line(32, 37 + bob, 32, 48 + bob, SUIT[4], 2);
      line(32.6, 37 + bob, 32.6, 48 + bob, STEEL[20], 1);
      for (const x of [26, 37]) {
        rect(x, 38 + bob, 2, 8, STEEL[8]);
        line(x, 38 + bob, x, 45 + bob, STEEL[16], 1);
        ell(x + 0.5, 45 + bob, 1.3, 1, STEEL);
      }
      rect(22, 49 + bob, 20, 3, (u, v, X, Y) => tone(BOOT, v < 49.4 + bob ? 0.82 : 0.5, X, Y));
      rect(30, 49 + bob, 4, 3, HELM[18]);
      rect(31, 50 + bob, 2, 1, BOOT[10]);
      for (const [x, y, rx, ry] of [[27, 46, 2.5, 1.6], [36, 53, 3, 1.8], [39, 43, 0.8, 0.8], [29, 54, 0.7, 0.7], [25, 41, 0.7, 0.7]]) {
        ell(x, y + bob, rx, ry, (u, v, X, Y, nx, ny, nz) => vn(u * 1.9, v * 1.9) > 0.35 ? tone(MUD, light(nx, ny, nz), X, Y) : 0);
      }
    });
    stamp(face, look * 0.4, bob);
    const ex = 32 + look;
    for (const s of [-5, 5]) {
      ell(ex + s, 28.6 + bob, 1.3, 1.9, hex("#2a1828"));
      ell(ex + s - 0.5, 27.7 + bob, 0.55, 0.65, hex("#ffffff"));
      dotIn(ex + s + 0.6, 29.8 + bob, hex("#8c78b8"));
      line(ex + s - 1.6, 25.4 + bob, ex + s + 1.6, 25 + bob + (s < 0 ? 0.5 : -0.2), SKIN[3], 2);
    }
    for (const s of [-8.4, 8.4]) ell(ex + s, 31.4 + bob, 1.5, 0.8, (u, v, X, Y) => ((X + Y) & 1) ? hex("#ff8a80") : hex("#ffa898"));
    ell(ex, 31.4 + bob, 0.8, 0.6, SKIN[9]);
    seg(ex - 2, 33.8 + bob, ex, 34.8 + bob, 0.25, 0.3, hex("#8c3428"));
    seg(ex, 34.8 + bob, ex + 2, 33.8 + bob, 0.3, 0.25, hex("#8c3428"));
    ell(ex + 7, 34 + bob, 1.8, 1.2, MUD[18], 0.3);
    stamp(helm, 0, bob);
    const lx = 32 + dir * 8, ly = 17 + bob;
    stamp(lamp, dir * 8, bob);
    // 光の帯
    const s = dir >= 0 ? 1 : -1, reach = Math.abs(dir) * 17;
    if (reach > 1) {
      later.push(() => {
        const G1 = hex("#ffd848"), G2 = hex("#fff4a0"), G3 = hex("#fffce8");
        for (let X = PX(lx + (s > 0 ? 5 : -5 - reach)), e = PX(lx + (s > 0 ? 5 + reach : -5)); X <= e; X++) {
          const d = (U(X) - lx) * s, w = 1 + d * 0.3, mid = ly - d * 0.12;
          for (let Y = PX(mid - w), eY = PX(mid + w); Y <= eY; Y++) {
            const q = Math.abs(U(Y) - mid) / w;
            const dens = (1 - q * 0.8) * (1 - (d - 5) / (reach + 3) * 0.55);
            if ((BAYER[(Y & 3) * 4 + (X & 3)] + 0.5) / 16 < dens * 0.8) pset(X, Y, q < 0.3 ? G3 : q < 0.7 ? G2 : G1, 1);
          }
        }
      });
    }
    // 腕と手袋
    part(() => {
      seg(23, 41 + bob, 33, 47, 3.2, 2.8, weave(SUIT, 0.1));
      seg(33, 47, 43, 43, 2.8, 2.4, weave(SUIT, 0.1));
      ell(rope(43), 43, 3.6, 3.2, BOOT.subarray(7));
      for (let i = 0; i < 3; i++) line(rope(43) - 1.6, 41.6 + i * 1.4, rope(43) + 2.6, 41.4 + i * 1.4, BOOT[7], 1);
    });
    part(() => {
      seg(41, 40 + bob, 45, 37, 2.8, 2.4, weave(SUIT, -0.08));
      ell(rope(36), 36, 3.6, 3.2, BOOT.subarray(7));
      for (let i = 0; i < 3; i++) line(rope(36) - 1.6, 34.6 + i * 1.4, rope(36) + 2.6, 34.4 + i * 1.4, BOOT[7], 1);
    });
    // 水滴
    for (const [x, o] of [[9, 0], [57, 24], [14, 34]]) {
      const a = (f + o) % 24, y = 5 + a * a * 0.11;
      if (a < 22) {
        ell(x, y + 0.8, 1.2, 1.3, DROP[1]);
        seg(x, y - 1.2, x, y + 0.4, 0.1, 0.8, DROP[1]);
        dot(x - 0.4, y + 0.3, DROP[0], 0, 2);
        dot(x + 0.5, y + 1.4, DROP[2], 0, 2);
      } else {
        const d = a - 21;
        for (const q of [-1, 1]) { dot(x + q * (2 + d), 58.6 - d * 0.6, DROP[1], 0, 3); dot(x + q * (1 + d), 56.6 - d, DROP[0], 0, 2); }
        ray(x - 2 - d, 60.4, x + 2 + d, 60.4, DROP[2], 1, 1);
      }
    }
  }
  function dotIn(u, v, c) { ell(u, v, 0.15, 0.15, c); }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    begin();
    scene(f, f / N);
    return end();
  };
})();
return cave_explorer_hi;
}
]);
