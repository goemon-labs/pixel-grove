window.pixelBatch("5681-hi",[
function(){
const tamarind_water_hi = (() => {
  // タマリンドの冷たい水　12fps
  const size = 164, S0 = 72, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const GLS = M("#4a6a94", "#7298c0", "#a4c8e4", "#d4ecfa", "#ffffff");
  const TEA = M("#4a1e08", "#74340c", "#a45414", "#cc7a22", "#f0aa48");
  const ICE = M("#b07a3a", "#d8a860", "#f0cc8c", "#ffe8bc", "#fffaea");
  const POD = M("#2e180c", "#4e2a12", "#76441e", "#9e6430", "#c48c50");
  const PULP = M("#3a0e08", "#621a0c", "#8c2e12", "#b44a1e", "#d87434");
  const LEAF = M("#163e1c", "#226028", "#348a34", "#5ab440", "#96da5a");
  const strawP = (v, x, y, X, Y) => tone(LEAF, v + ((x * 0.4 - y * 1.7) % 5 < -3.8 ? 0.16 : 0), X, Y);
  const straw = bake((L) => tube(L, 36, 40, 45, 8, 2.1, 2.1, strawP));
  const glass = bake((L) => {
    poly(L, [[14, 17], [46, 17], [42.4, 63], [40, 64.6], [20, 64.6], [17.6, 63]], GLS, (x, y) => {
      const u = (x - 30) / (16 - (y - 17) * 0.08);
      return 0.66 - u * 0.18 + (abs(u) > 0.82 ? 0.14 : 0) - (y > 60.5 ? 0.24 : 0);
    });
    poly(L, [[17, 25], [43, 25], [40.2, 59.4], [38, 60.8], [22, 60.8], [19.8, 59.4]], (v, x, y, X, Y) => tone(TEA, v + (fbm(x * 0.25, y * 0.14) - 0.5) * 0.16, X, Y), (x, y) => {
      const u = (x - 30) / 13;
      return 0.58 - u * 0.2 + (u < -0.55 && u > -0.75 ? 0.18 : 0) + (u > 0.82 ? 0.14 : 0) - (y - 25) * 0.007 + (y > 57 ? 0.1 : 0);
    });
    ell(L, 30, 25, 13, 3.1, TEA, (x, y, nx, ny) => (ny < -0.1 ? 0.66 : 0.84) - nx * 0.08);
    for (const q of [[22, 49], [25, 55], [36, 52], [33, 45], [38, 34], [21, 40]]) ell(L, q[0], q[1], 0.8, 0.8, TEA, 0.95);
  });
  const rim = bake((L) => {
    for (let a = 0; a < TAU; a += 0.02) line(L, 30 + cos(a) * 15.6, 17.4 + sin(a) * 2.6, 30 + cos(a) * 15.6, 17.4 + sin(a) * 2.6, col(GLS, a > PI ? 2 : 4), 2);
    line(L, 17.6, 21, 21, 58, col(GLS, 4), 2); line(L, 19.6, 21, 21.4, 40, col(GLS, 3), 1); line(L, 41, 29, 39.6, 46, col(GLS, 4), 1);
    line(L, 21, 62.4, 39, 62.4, col(GLS, 4), 1);
  }, false, false);
  const strawFront = bake((L) => tube(L, 41, 22, 45, 8, 2.1, 2.1, strawP));
  const podP = (v, x, y, X, Y) => tone(POD, v + (vn(x * 0.9, y * 0.9) - 0.5) * 0.3 + (h2(X, Y) > 0.93 ? 0.14 : 0) - (sin((x + y) * 2.2 + vn(x, y) * 4) > 0.9 ? 0.15 : 0), X, Y);
  const pods = bake((L) => {
    const add = (fn) => {
      const c = mk(); fn(c); seal(c);
      for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]);
    };
    add((c) => {
      for (const q of [[46, 63, 4.2, 3.6], [52, 60, 4.6, 4.1], [58, 55.6, 4.6, 4.1], [61.6, 49, 4.2, 4.6]]) ell(c, q[0], q[1], q[2], q[3], podP);
      tube(c, 62, 45, 61, 40.6, 1.4, 1, podP);
    });
    add((c) => { for (const q of [[46, 56, 4.2, 3.7], [51, 51, 4.6, 4.1], [52, 45, 3.7, 3.7]]) ell(c, q[0], q[1], q[2], q[3], podP); });
    add((c) => {
      ell(c, 50, 52, 2.8, 2.2, PULP); ell(c, 52.2, 46, 2.1, 2.1, PULP);
      line(c, 48, 52.4, 52, 51, col(PULP, 4), 1); line(c, 51, 46.6, 53, 45, col(PULP, 4), 1);
      ell(c, 49.4, 51.6, 0.8, 0.6, POD, 0.1);
    });
    add((c) => { ell(c, 56, 40, 5.2, 2.5, LEAF); ell(c, 50, 38, 3.2, 2.1, LEAF); line(c, 52, 40, 60.6, 40, col(LEAF, 1), 1); line(c, 47.6, 38, 52, 38.2, col(LEAF, 1), 1); });
  }, false, false);

  function scene(f) {
    const ph = f * TAU / N;
    put(straw); put(glass);
    for (let i = 0; i < 3; i++) {
      const a = ph + i * TAU / 3, cx = 29.5 + cos(a) * 7, cy = 33 + i * 4 + sin(a) * 3, t = a * 0.7, r = 4.7;
      part((L) => {
        const sq = [];
        for (let k = 0; k < 4; k++) for (const d of [-0.28, 0.28]) sq.push([cx + cos(t + k * TAU / 4 + d) * r * 1.12, cy + sin(t + k * TAU / 4 + d) * r * 1.02]);
        poly(L, sq, (v, x, y, X, Y) => tone(ICE, v + (fbm(x * 0.8 - cx, y * 0.8 - cy) - 0.5) * 0.2, X, Y), (x, y) => {
          const u = (x - cx) * cos(t) + (y - cy) * sin(t), w = -(x - cx) * sin(t) + (y - cy) * cos(t);
          return max(abs(u), abs(w)) < 2 ? 0.55 - (u + w) * 0.05 : 0.72 - (x - cx + y - cy) * 0.06;
        });
      }, true, 0.45);
      fline(cx - 2.4, cy - 1.2, cx - 1, cy - 2.6, "#fffaea", 2);
    }
    put(rim); put(strawFront);
    for (const d of [[20, 30, 0], [39.4, 22, 17], [35, 38, 31], [23, 40, 40], [27, 30, 9]]) {
      const t = ((f + d[2]) % 48) / 48, y = d[1] + t * t * 24;
      fline(d[0], y - 2.2 * t - 0.6, d[0], y, "#bfe6ff", 1);
      bead(d[0], y + 0.4, 0.85, "#d8f2ff", "#ffffff");
      dot(d[0] + 0.3, y + 0.8, "#7ab8e8", 1);
    }
    put(pods);
    if (f % 24 < 5) spark(16, 22, 3 - abs(f % 24 - 2), "#d4ecfa");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tamarind_water_hi;
},
function(){
const teething_ring_hi = (() => {
  // 赤ちゃんの歯固めリング　12fps
  const size = 164, S0 = 72, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const WOOD = M("#7a4a22", "#a86e36", "#d29a54", "#ecc07a", "#ffe2ac");
  const PINK = M("#a44a6a", "#d4708e", "#f49cb0", "#ffc4d0", "#ffeaee");
  const MINT = M("#2e7a6a", "#48a890", "#74d0b4", "#aaecd4", "#e4fff4");
  const SKY = M("#3a5e9a", "#5a8ac8", "#86b4ec", "#b8d8ff", "#eaf6ff");
  const CRM = M("#a08a70", "#c8b294", "#ecdcc0", "#fff2dc", "#fffcf2");
  const knit = (m) => (v, x, y, X, Y) => tone(m, v + (((X + Y * 2) % 4 < 2) ? 0.04 : -0.04) + (h2(X, Y) > 0.93 ? -0.09 : 0), X, Y);
  const ring = bake((L) => {
    const p = [];
    for (let i = 0; i <= 36; i++) p.push([36 + cos(i * TAU / 36) * 18, 44 + sin(i * TAU / 36) * 18]);
    chain(L, p, 3.4, 3.4, (v, x, y, X, Y) => {
      const d = hypot(x - 36, y - 44), a = atan2(y - 44, x - 36);
      const g = sin(d * 3.3 + vn(a * 4, d * 0.5) * 5);
      return tone(WOOD, v + (g > 0.8 ? -0.16 : g < -0.88 ? 0.08 : 0) + (vn(a * 22, d * 2) - 0.5) * 0.08, X, Y);
    });
    for (const i of [2.3, 9.1, 15.6]) ell(L, 36 + cos(i * TAU / 24) * 18, 44 + sin(i * TAU / 24) * 18, 1.1, 0.8, WOOD, 0.2);
  });
  const knot = bake((L) => {
    ell(L, 36, 26, 6.3, 4.8, knit(CRM));
    for (const s of [-1, 1]) {
      ell(L, 36 + s * 2.2, 25.6, 0.9, 1.1, () => INK); line(L, 36 + s * 2.2 - 0.3, 25, 36 + s * 2.2 - 0.3, 25, WHITE, 1);
      ell(L, 36 + s * 4.2, 27.4, 1.2, 0.8, PINK, 0.66);
    }
    ell(L, 36, 27.2, 0.9, 0.7, PINK, 0.3);
    line(L, 36, 27.8, 35, 29, col(CRM, 0), 1); line(L, 36, 27.8, 37, 29, col(CRM, 0), 1);
    line(L, 31, 23.6, 33.4, 22.4, col(CRM, 1), 1); line(L, 38.6, 22.4, 41, 23.6, col(CRM, 1), 1);
  });
  const beads = [PINK, MINT, SKY, CRM, PINK].map((m, n) => bake((L) => {
    ell(L, 36, 36, 4.5, 4.5, wood(m, 1, 0.25, 0.07));
    ell(L, 34.4, 34.2, 1.3, 1, () => col(m, 4));
    ell(L, 36, 36 + (n & 1 ? 0.4 : -0.4), 0.8, 0.8, m, 0.18);
  }));

  function scene(f) {
    const ph = f * TAU / N;
    const a = 0.34 * sin(ph), cx = 36 + a * 10, cy = 44;
    const P = (ang, r) => [cx + cos(ang + a) * r, cy + sin(ang + a) * r];
    const flop = sin(ph - 0.9) * 2.5;
    for (const s of [-1, 1]) {
      const b = P(-PI / 2 + s * 0.22, 19);
      const mid = [b[0] + s * 6 + flop * 0.5, b[1] - 9], tip = [b[0] + s * 8 + flop * 1.4, b[1] - 17 + (s > 0 ? 2 : 0)];
      const curve = (k) => {
        const u = k / 8, q = 1 - u;
        return [q * q * b[0] + 2 * q * u * mid[0] + u * u * tip[0], q * q * b[1] + 2 * q * u * mid[1] + u * u * tip[1]];
      };
      part((L) => {
        const out = [], inn = [];
        for (let k = 0; k <= 8; k++) out.push(curve(k));
        for (let k = 2; k <= 7; k++) inn.push(curve(k));
        for (let k = 0; k < 8; k++) tube(L, out[k][0], out[k][1], out[k + 1][0], out[k + 1][1], 3.3 + sin(k / 8 * PI) * 1.4, 3.3 + sin((k + 1) / 8 * PI) * 1.4, knit(CRM), (x, y) => 0.72 - (x - b[0] - (y - b[1]) * s * 0.4) * 0.03);
        chain(L, inn, 1.3, 2, knit(PINK));
      });
    }
    rot(ring, a, 36, 44, a * 10);
    rot(knot, a, 36, 44, a * 10);
    const gather = max(-1, min(1, sin(ph - 0.7) * 1.8));
    for (let i = 0; i < 5; i++) {
      const base = PI / 2 + (i - 2) * 0.46, tight = PI / 2 + (i - 2) * 0.38 - gather * 0.45;
      const p = P(base + (tight - base) * abs(gather) - a, 18);
      put(beads[i], p[0] - 36, p[1] - 36);
    }
    if (abs(cos(ph - 0.7)) < 0.2) {
      const s = sin(ph - 0.7) > 0 ? -1 : 1;
      fline(cx + s * 19, 60.4, cx + s * 22.4, 57.4, "#f0a040", 2);
      fline(cx + s * 20, 63, cx + s * 23, 63.4, "#f0a040", 2);
    }
    if (f >= 3 && f < 10) spark(cx - 13, 32, 2.6 - abs(f - 6) * 0.6, "#ffe2ac");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return teething_ring_hi;
},
function(){
const parkour_vault_hi = (() => {
  // パルクールの壁越え　12fps
  const size = 164, S0 = 72, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const WALL = M("#3e3a4a", "#5e5a6c", "#848092", "#aca8b8", "#d6d2de");
  const SKIN = M("#8a4a34", "#bc7450", "#eaa878", "#ffd0a4", "#ffead0");
  const HAIR = M("#1a0e10", "#2e1a18", "#4a2c22", "#6a4430", "#8e6244");
  const TOP = M("#8a2a0a", "#c04412", "#ee6a1c", "#ff9a3c", "#ffcc78");
  const PANT = M("#141c34", "#222e52", "#344674", "#4e669c", "#7c96c8");
  const SHOE = M("#6a6a7a", "#9a9aa8", "#c8c8d4", "#eeeef4", "#ffffff");
  const GRD = M("#3a3446", "#544c62", "#726a80", "#948ca0", "#bab2c4");
  const LIP = M("#7a2a2a", "#a0403a", "#c0584a", "#d87060", "#f09080");
  const top = cloth(TOP), pant = cloth(PANT);
  const hairP = (v, x, y, X, Y) => tone(HAIR, v + (sin((x * 2 + y * 3) * 1.7) > 0.6 ? 0.14 : -0.02), X, Y);
  const ground = bake((L) => {
    rect(L, 5, 62, 62, 4.6, rough(GRD, 0.22, 0.9), (x, y) => (y < 63.2 ? 0.74 : y > 65.4 ? 0.28 : 0.52));
  });
  const wall = bake((L) => {
    const stone = rough(WALL, 0.24, 0.8);
    rect(L, 31, 47, 11, 15.4, stone, (x, y) => {
      if (y < 49.6) return 0.8 - (x - 31) * 0.012;
      const r = floor((y - 49.6) / 4.2), yy = (y - 49.6) % 4.2, xx = (x - 31 + (r & 1) * 3 + 60) % 6;
      if (yy < 0.6 || xx < 0.55) return 0.22;
      return 0.5 + (h2(floor((x - 31 + (r & 1) * 3) / 6), r) - 0.5) * 0.2 + (yy < 1.2 ? 0.16 : 0) - (x - 31) * 0.014;
    });
    line(L, 31, 49.6, 42, 49.6, col(WALL, 0), 1);
  });
  const stripes = [];
  for (let k = 0; k < 6; k++) stripes.push(bake((L) => {
    for (let x = 6 - k * 2; x < 66; x += 12) if (x >= 5) poly(L, [[x + 1, 63.4], [x + 3, 63.4], [x + 2, 65.6], [x, 65.6]], GRD, 0.14);
  }, false, false));
  const run = (p) => {
    const s = sin(p), c = cos(p);
    return [[33, 45 - abs(c) * 2], [37, 33 - abs(c) * 2], [40, 24 - abs(c) * 2],
      [37 + s * 10, 42 - c * 2], [37 - s * 10, 42 + c * 2],
      [33 + s * 12, 58 - max(0, c) * 8], [33 - s * 12, 58 - max(0, -c) * 8]];
  };
  const keys = [
    [0, run(0)], [6, run(PI)], [12, run(TAU)],
    [17, [[34, 39], [37, 29], [41, 20], [46, 44], [28, 28], [40, 52], [22, 48]]],
    [23, [[34, 35], [42, 34], [49, 27], [39, 46], [52, 24], [19, 34], [23, 42]]],
    [28, [[37, 43], [39, 31], [42, 22], [48, 34], [31, 27], [50, 53], [39, 57]]],
    [32, [[37, 51], [42, 47], [46, 47], [50, 58], [45, 59], [34, 58], [27, 56]]],
    [42, run(0)], [48, run(0)]
  ];
  const shoe = (L, x, y, l) => {
    ell(L, x, y, 3.9, 2.6, SHOE, l === undefined ? undefined : l);
    line(L, x - 3, y + 1.4, x + 3.2, y + 1.4, col(TOP, l === undefined ? 2 : 1), 1);
    line(L, x - 0.6, y - 1.4, x + 1.4, y - 0.8, col(SHOE, 0), 1);
  };
  const hairShape = (x, y) => [[x - 7.2, y + 2], [x - 6.4, y - 4.6], [x - 3, y - 7.6], [x + 1, y - 8.3], [x + 4.6, y - 6.6], [x + 6.8, y - 3.6], [x + 4, y - 3.6], [x + 2, y - 2.8], [x - 1, y - 2], [x - 2, y + 1], [x - 3.4, y + 1.6], [x - 4, y + 5.2], [x - 6, y + 4.4]];

  function scene(f) {
    put(ground); put(stripes[f % 6]);
    const wx = 36 + (((24 - f) * 1.5 + 36 + 72) % 72) - 36;
    if (wx > 10 && wx < 61) put(wall, wx - 36);
    let pose = null;
    const rolling = f >= 32 && f < 39;
    if (!rolling) {
      let i = 0;
      while (keys[i + 1][0] <= f) i++;
      const a = keys[i], b = keys[i + 1], t = (f - a[0]) / (b[0] - a[0]);
      pose = a[1].map((q, k) => [q[0] + (b[1][k][0] - q[0]) * t, q[1] + (b[1][k][1] - q[1]) * t]);
      if (f < 12 || f >= 42) pose = run(f * TAU / 12 + 1.3);
      if (f >= 39 && f < 42) pose = [[34, 50], [39, 41], [43, 33], [46, 52], [36, 50], [40, 58], [27, 57]];
    }
    if (rolling) {
      const a = (f - 32) / 7 * TAU;
      const R = (ang, r) => [36 + cos(ang + a) * r, 50 + sin(ang + a) * r];
      part((L) => ell(L, 36, 50, 11.2, 11.2, top));
      part((L) => chain(L, [R(1.2, 7), R(2.3, 11), R(3.3, 8)], 3.1, 2.5, pant));
      part((L) => { const p = R(3.6, 8); shoe(L, p[0], p[1]); });
      part((L) => { const p = R(-0.4, 8); ell(L, p[0], p[1], 6, 6, SKIN); });
      part((L) => { const p = R(-0.8, 10); ell(L, p[0], p[1], 4.7, 4.7, hairP); });
      part((L) => { chain(L, [R(0.3, 5), R(0.9, 10)], 2.3, 1.9, top); const p = R(1, 11); ell(L, p[0], p[1], 2.1, 2.1, SKIN); });
      for (let k = 0; k < 3; k++) arc(36, 50, 14.6, a - 2.4 - k * 0.5, a - 2.1 - k * 0.5, "#8c9cc0", 2);
    } else {
      const [hip, sh, hd, h1, h2p, f1, f2] = pose;
      const elbow = (h) => [(sh[0] + h[0]) / 2 - 2, (sh[1] + h[1]) / 2 + 2];
      const knee = (ft) => [(hip[0] + ft[0]) / 2 + 3, (hip[1] + ft[1]) / 2 - 1];
      part((L) => { chain(L, [sh, elbow(h2p), h2p], 2.7, 2.1, top, 0.3); ell(L, h2p[0], h2p[1], 2.1, 2.1, SKIN, 0.34); });
      part((L) => { chain(L, [hip, knee(f2), f2], 3.5, 2.5, pant, 0.28); shoe(L, f2[0] + 1, f2[1] + 1, 0.36); });
      part((L) => {
        tube(L, hip[0], hip[1], sh[0], sh[1], 4.6, 5.7, top);
        const mx = (hip[0] + sh[0]) / 2, my = (hip[1] + sh[1]) / 2;
        line(L, mx + 2, my - 3, mx + 1, my + 2, col(TOP, 0), 1);
        line(L, hip[0] - 3.6, hip[1] - 0.6, hip[0] + 3.8, hip[1] + 0.6, col(PANT, 0), 2);
      });
      part((L) => chain(L, [hip, knee(f1), f1], 3.7, 2.7, pant));
      part((L) => shoe(L, f1[0] + 1, f1[1] + 1));
      part((L) => ell(L, hd[0], hd[1], 6.6, 6.6, SKIN));
      part((L) => poly(L, hairShape(hd[0], hd[1]), hairP, (x, y) => 0.72 - (y - hd[1] + 8) * 0.035), true, 0.6);
      part((L) => {
        chain(L, [[hd[0] - 6, hd[1] - 3.2], [hd[0], hd[1] - 3.6], [hd[0] + 6.2, hd[1] - 2.2]], 0.9, 0.9, TOP);
        chain(L, [[hd[0] - 6, hd[1] - 3.2], [hd[0] - 9, hd[1] - 2 + sin(f) * 0.8]], 0.9, 0.5, TOP);
        ell(L, hd[0] + 3.2, hd[1] + 0.5, 0.9, 1.3, () => INK);
        line(L, hd[0] + 2.9, hd[1], hd[0] + 2.9, hd[1], WHITE, 1);
        line(L, hd[0] + 2.4, hd[1] - 1.4, hd[0] + 4.6, hd[1] - 1, col(HAIR, 1), 1);
        line(L, hd[0] + 3, hd[1] + 3.6, hd[0] + 4.8, hd[1] + 3.3, col(LIP, 1), 1);
        line(L, hd[0] - 1, hd[1] + 1.6, hd[0] - 1, hd[1] + 2.6, col(SKIN, 0), 1);
      }, false, false);
      part((L) => { chain(L, [sh, elbow(h1), h1], 2.9, 2.2, top); ell(L, h1[0], h1[1], 2.4, 2.4, SKIN); });
    }
    if (f < 17 || f >= 42) for (let k = 0; k < 3; k++) { const x = 18 - ((f * 3 + k * 5) % 12); fline(x, 30 + k * 9, x + 5, 30 + k * 9, "#8c9cc0", 1); }
    if (f >= 28 && f < 34) for (let k = 0; k < 4; k++) {
      const d = f - 28;
      bead(46 - d * 3 - k * 2, 59 - (k % 2) * 3, 1.4 - d * 0.18, "#c8c0d4");
      bead(52 + d + k, 60 - (k % 3) * 2, 1.2 - d * 0.15, "#c8c0d4");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return parkour_vault_hi;
},
function(){
const haggis_hi = (() => {
  // スコットランドのハギス　12fps
  const size = 164, S0 = 76, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const SKINB = M("#4a2414", "#7a4020", "#aa6430", "#cc8a48", "#f4bc7c");
  const FILL = M("#2e1608", "#52280e", "#7c4418", "#a86828", "#d69a4c");
  const OAT = M("#8a6a3a", "#b89058", "#dcb478", "#f4d8a0", "#fff0c8");
  const TURN = M("#8a3a0a", "#c05c10", "#ee8a1c", "#ffb03c", "#ffd87c");
  const MASH = M("#9a7a44", "#ccaa68", "#f0d490", "#fff0bc", "#fffbe4");
  const PLT = M("#5a6a8a", "#8a9ab8", "#bcc8de", "#e2eaf6", "#ffffff");
  const BLU = M("#14285a", "#20408a", "#3060b8", "#5088da", "#88b8f4");
  const HERB = M("#163e1c", "#226028", "#348a34", "#5ab440", "#96da5a");
  const STR = M("#8a7050", "#b09670", "#d4be94", "#eedcb4", "#fff4d8");
  // ほぐれた中身（麦と刻んだ具の粒）
  const mince = (v, x, y, X, Y) => {
    const gx = floor(x * 0.9 + vn(x, y) * 1.5), gy = floor(y * 0.9 + vn(y, x) * 1.5), r = h2(gx, gy);
    if (r > 0.82) return tone(OAT, v + 0.12, X, Y);
    return tone(FILL, v + (r - 0.45) * 0.5 + (h2(X, Y) - 0.5) * 0.12, X, Y);
  };
  const plate = bake((L) => {
    ell(L, 36, 54, 32.4, 12.3, metal(PLT, 0.4), (x, y, nx, ny) => 0.64 - ny * 0.18 - nx * 0.12);
    ell(L, 36, 53, 27.4, 9.4, PLT, (x, y, nx, ny) => (ny < -0.55 ? 0.36 : 0.74 + ny * 0.1 - nx * 0.06));
    for (let i = 0; i < 26; i++) {
      const a = i * TAU / 26, x = 36 + cos(a) * 29.8, y = 53.8 + sin(a) * 10.7;
      ell(L, x, y, 1.3, 0.8, BLU, 0.5);
      ell(L, 36 + cos(a + TAU / 52) * 29.8, 53.8 + sin(a + TAU / 52) * 10.7, 0.45, 0.45, BLU, 0.66);
    }
  });
  const sides = bake((L) => {
    const add = (fn) => { const c = mk(); fn(c); seal(c, true, 0.66); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
    add((c) => { ell(c, 15, 45, 9.2, 7.2, rough(TURN, 0.3, 0.8)); ell(c, 13, 41, 5.2, 4.2, rough(TURN, 0.3, 0.8)); });
    add((c) => { ell(c, 59, 46, 8.2, 7.2, rough(MASH, 0.2, 0.6)); ell(c, 57, 41, 5.2, 4.7, rough(MASH, 0.2, 0.6)); });
    for (const q of [[13, 45], [18, 46], [12, 41], [57, 45], [62, 47], [56, 40]]) {
      const m = q[0] < 36 ? TURN : MASH;
      for (let a = 3.5; a < 6; a += 0.1) { const x = q[0] + cos(a) * 2.4, y = q[1] + 1.6 + sin(a) * 1.6; line(L, x, y, x, y, col(m, 4), 1); line(L, x, y + 0.5, x, y + 0.5, col(m, 1), 1); }
    }
    add((c) => { ell(c, 59, 37, 3.2, 1.9, rough(HERB, 0.4, 1)); ell(c, 63, 40, 2.2, 1.7, rough(HERB, 0.4, 1)); ell(c, 61, 36.4, 1.6, 1.4, rough(HERB, 0.4, 1)); });
  }, false, false);
  const sack = bake((L) => {
    ell(L, 34, 40, 18.3, 14.2, (v, x, y, X, Y) => {
      const wr = sin(hypot(x - 52, y - 40) * 1.9 + vn(x * 0.3, y * 0.3) * 5);
      let k = v * 0.92 + (fbm(x * 0.35, y * 0.35) - 0.5) * 0.22 + (x > 42 && wr > 0.8 ? -0.14 : 0);
      const g = ((x - 27) / 5) ** 2 + ((y - 33) / 3) ** 2;
      if (g < 1 && vn(x * 1.2, y * 1.2) > 0.42) k += 0.24 * (1 - g);
      return tone(SKINB, k, X, Y);
    });
    poly(L, [[50, 37], [53, 36], [56, 32.6], [55.4, 36], [57.6, 35.4], [55.6, 39], [59, 43], [55, 42.4], [50, 43.4]], wood(SKINB, 0.8, 0.6), 0.58);
  });
  const tie = bake((L) => {
    chain(L, [[51, 35.6], [52.2, 39.4], [52, 44]], 1.3, 1.3, (v, x, y, X, Y) => tone(STR, v + (sin((x + y) * 4) > 0 ? 0.08 : -0.12), X, Y));
    chain(L, [[52, 40], [55, 46], [54, 49.6]], 0.6, 0.6, STR);
    ell(L, 52.4, 40, 1.6, 1.6, STR);
  });
  const slice = bake((L) => {
    poly(L, [[18, 33], [22, 30.6], [27, 29], [31.6, 30.6], [34, 34], [37.6, 39], [39, 45], [36.6, 50], [34, 53], [29, 52.4], [24, 50], [21, 47], [20, 44]], mince, (x, y) => 0.66 - (x - 18) * 0.008 - (y - 29) * 0.008);
    // 皮の切り口
    const rim = [[16.8, 33.4], [21, 30], [27, 28], [32, 29.6], [35, 33], [38.6, 38.4], [40.4, 45]];
    for (let i = 0; i + 1 < rim.length; i++) {
      line(L, rim[i][0], rim[i][1], rim[i + 1][0], rim[i + 1][1], col(SKINB, 4), 2);
      line(L, rim[i][0] + 0.7, rim[i][1] + 0.9, rim[i + 1][0] + 0.2, rim[i + 1][1] + 0.9, col(SKINB, 1), 1);
    }
    for (const q of [[23, 34], [28, 33], [25, 39], [31, 38], [22, 43], [29, 45], [34, 43], [26, 48], [32, 49], [33, 36]]) {
      ell(L, q[0], q[1], 1.15, 0.75, OAT, 0.74); line(L, q[0] - 0.6, q[1] + 0.9, q[0] + 1, q[1] + 0.9, col(FILL, 0), 1);
    }
  }, false, 0.7);
  const spill = bake((L) => {
    ell(L, 25, 55, 8.2, 4.1, mince); ell(L, 31, 57, 5.2, 3.1, mince);
    for (const q of [[21, 54], [26, 53], [29, 57], [33, 56], [24, 57]]) ell(L, q[0], q[1], 1, 0.7, OAT, 0.74);
    for (const q of [[15.4, 57], [37, 59], [39.4, 56.4], [19, 59.4]]) ell(L, q[0], q[1], 1.2, 0.9, mince);
  });
  const crumb = bake((L) => { ell(L, 30, 50, 2.1, 1.7, mince, 0.62); ell(L, 29.4, 49.4, 0.8, 0.6, OAT, 0.7); });

  function scene(f) {
    const ph = f * TAU / N;
    put(plate); put(sides); put(sack); put(tie); put(slice); put(spill);
    const t = (f % 24) / 24;
    put(crumb, t * 6, min(1, t * 1.6) * 9);
    fline(40, 30, 45.6, 32.8, "#f4bc7c", 2); dot(39, 29, "#ffe0b8"); dot(44.4, 31.4, "#ffe0b8", 1);
    for (let s = 0; s < 3; s++) {
      const bx = [22, 36, 48][s];
      for (let k = 0; k < 34; k++) {
        const u = k * 0.36, y = 25 - u - ((f + s * 5) % 12) * 0.5;
        const x = bx + sin(u * 0.6 - ph * 3 + s * 2) * 2.2;
        if (y > 7 && (k + floor(f * 1.4)) % 26 < 20) { dot(x, y, "#e8eef8", u > 2 && u < 9 ? 2 : 1); dot(x + 0.9, y, "#b8c4dc", 1); }
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return haggis_hi;
},
function(){
const mica_flakes_hi = (() => {
  // はがれる雲母の薄片　12fps
  const size = 164, S0 = 72, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const SIL = M("#3e3038", "#685660", "#948288", "#c2b2b0", "#eee4da");
  const BRN = M("#3a2418", "#604028", "#8a6440", "#b4905e", "#dcbc88");
  const IRI = [M("#8a2a6a", "#c0448a", "#f070b0", "#ffa8d4", "#ffe0f0"), M("#2a5a9a", "#3c8ac8", "#60bcec", "#a0e4ff", "#e4faff"), M("#2a7a4a", "#3cac68", "#68d890", "#a8f4bc", "#e8ffec"), M("#9a7a1a", "#c8a824", "#f0d844", "#fff48c", "#fffce0")];
  const hexa = (cx, cy, rx, ry) => [[cx - rx, cy], [cx - rx * 0.5, cy - ry], [cx + rx * 0.55, cy - ry], [cx + rx, cy], [cx + rx * 0.5, cy + ry], [cx - rx * 0.55, cy + ry]];
  const stack = bake((L) => {
    const add = (fn) => { const c = mk(); fn(c); seal(c, true, 0.7); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
    add((c) => poly(c, [[7, 58], [14, 52], [58, 52], [66, 58], [60, 66], [16, 67]], rough(BRN, 0.36, 0.7), (x, y) => (y < 57 ? 0.52 : x < 36 ? 0.36 : 0.22) + (vn(x * 0.35, y * 0.5) - 0.5) * 0.3));
    for (let i = 0; i < 6; i++) {
      const cy = 55 - i * 4.4, cx = 35 + [0, 2, -2, 1, -1, 2][i], m = i % 2 ? BRN : SIL, rx = 27 - i * 1.3;
      // 薄い層が重なる側面
      add((c) => poly(c, hexa(cx, cy + 2.6, rx, 9), (v, x, y, X, Y) => tone(m, v + (Y % 3 === 0 ? 0.2 : Y % 3 === 1 ? -0.1 : 0), X, Y), 0.2));
      add((c) => poly(c, hexa(cx, cy, rx, 9), (v, x, y, X, Y) => {
        const a = atan2((y - cy) * 2.6, x - cx - rx * 0.3);
        return tone(m, v + sin(a * 23 + vn(a * 5, i) * 6) * 0.05 + (h2(X, Y) > 0.97 ? 0.28 : 0) + (vn(x * 0.4, y * 0.8) - 0.5) * 0.16, X, Y);
      }, (x, y) => {
        const d = (x - cx) * 0.6 + (y - cy) * 1.5;
        return 0.54 - d * 0.014;
      }));
    }
    for (const q of [[24, 30], [30, 34], [42, 28], [46, 36]]) { line(L, q[0], q[1], q[0] + 6, q[1] - 2, col(SIL, 4), 1); line(L, q[0] + 0.6, q[1] + 0.8, q[0] + 4, q[1] - 0.3, col(SIL, 1), 1); }
  }, false, false);
  const WH = hex("#fff6ea");

  function scene(f) {
    put(stack);
    // 層を横切る光
    for (let Y = stack.y0; Y <= stack.y1; Y++) for (let X = stack.x0; X <= stack.x1; X++) {
      const i = Y * size + X;
      if (!stack.d[i]) continue;
      const x = X / Z, y = Y / Z, sh = (x + y * 2 - f * 3 + 480) % 48;
      if (y < 55 && sh < 3.4) fb[i] = mix(fb[i], WH, sh > 0.8 && sh < 2.4 ? 0.34 : 0.16);
    }
    const t = f / 48;
    const lift = sin(min(1, t * 1.25) * PI / 2);
    const back = t > 0.8 ? (t - 0.8) / 0.2 : 0;
    const fy = 33 - lift * 19 + back * 19, fxp = 35 + sin(t * TAU) * 9;
    const tilt = sin(t * TAU * 2) * 0.35, sq = 0.45 + 0.55 * abs(cos(t * TAU));
    const tr = (q) => [fxp + q[0] * cos(tilt) - q[1] * sq * sin(tilt), fy + q[0] * sin(tilt) + q[1] * sq * cos(tilt)];
    const pts = hexa(0, 0, 16, 7).map(tr);
    const inner = pts.map((q) => [fxp + (q[0] - fxp) * 0.82, fy + (q[1] - fy) * 0.72]);
    part((L) => poly(L, pts, SIL, (x, y) => 0.68 - (x - fxp) * 0.008 - (y - fy) * 0.03));
    part((L) => poly(L, inner, (v, x, y, X, Y) => {
      const u = (x - fxp + (y - fy) * 1.6 + f * 1.5 + 160 + vn(x * 0.4, y * 0.4) * 2) / 6;
      const k = floor(u) % 4, fr = u - floor(u);
      let m = IRI[k];
      if (fr > 0.78 && B4[(Y & 3) * 4 + (X & 3)] < (fr - 0.78) * 72) m = IRI[(k + 1) % 4];
      return tone(m, v + sin(fr * PI) * 0.12 + (h2(X, Y) > 0.96 ? 0.25 : 0), X, Y);
    }, 0.58), false, false);
    fline(inner[0][0] + 3, inner[0][1] - 1, inner[1][0] + 4, inner[1][1] + 1, "#fff4ea", 1);
    fline(fxp - 2, fy - 3 * sq, fxp + 5, fy - 4 * sq, "#ffffff", 1);
    if (f % 16 < 6) spark(fxp + 16, fy - 7, 3 - abs(f % 16 - 3), "#ffd8f0");
    if ((f + 8) % 16 < 6) spark(13, 35, 3 - abs((f + 8) % 16 - 3));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mica_flakes_hi;
},
function(){
const wig_craft_hi = (() => {
  // 水面すれすれの地面効果機　12fps
  const size = 164, S0 = 76, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const HULL = M("#5a6480", "#8a94ac", "#c0c8da", "#e6ecf6", "#ffffff");
  const RED = M("#6a1018", "#9a1c24", "#d03434", "#f05c48", "#ff9878");
  const GLS = M("#0c2a4a", "#145080", "#2484bc", "#5cc0ea", "#c4f4ff");
  const ENG = M("#24283a", "#3c4258", "#5c647c", "#848ca4", "#b4bcd0");
  const SEA = M("#0c2e66", "#14509a", "#1e78c4", "#3aa4e0", "#86d4f8");
  const skinP = metal(HULL, 0.35), redP = metal(RED, 0.5), engP = metal(ENG);
  const seas = [];
  for (let k = 0; k < 6; k++) seas.push(bake((L) => {
    poly(L, [[4, 59], [10, 57], [62, 57], [68, 59], [66, 64], [6, 64]], SEA, (x, y) => {
      const u = x + k * 2;
      const w = sin(u * TAU / 12 + y * 1.3) + sin(u * TAU / 6 - y * 2.1) * 0.35;
      return (w > 0.9 ? 0.86 : w > 0.45 ? 0.62 : w < -0.8 ? 0.3 : 0.48) - (y - 57) * 0.028;
    });
  }, false, 0.6));
  const plane = bake((L) => {
    const add = (fn, o) => { const c = mk(); fn(c); seal(c, true, o === undefined ? 0.74 : o); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
    add((c) => poly(c, [[30, 36], [44, 24], [51, 24], [43, 37]], skinP, (x, y) => 0.3 + (36 - y) * 0.012));
    add((c) => poly(c, [[49, 38], [57, 15], [65, 15], [63, 39]], skinP, (x, y) => 0.72 - (x - 49) * 0.022));
    add((c) => poly(c, [[54, 27], [56, 21], [64, 21], [64, 27]], redP, 0.52), 0.4);
    add((c) => poly(c, [[50, 17], [56, 12], [67, 12], [66, 16]], redP, (x, y) => 0.82 - (y - 12) * 0.07));
    line(L, 60.4, 27.6, 58.4, 37, col(HULL, 0), 1);
    add((c) => poly(c, [[6, 40], [8, 37.4], [11, 35], [16, 33.6], [22, 33], [46, 35], [66, 36], [66.6, 38], [66, 40], [59, 41.6], [52, 44], [48, 47], [44, 50], [18, 50], [13, 48.4], [10, 46]], skinP, (x, y) => {
      let v = y < 37 ? 0.93 : y < 40.5 ? 0.82 - (y - 37) * 0.02 : y < 44 ? 0.66 - (y - 40.5) * 0.02 : 0.46 - (y - 44) * 0.035;
      if (x > 56) v -= (x - 56) * 0.012;
      return v;
    }));
    add((c) => poly(c, [[9, 45], [48, 45], [43, 50], [18, 50], [13, 48.4]], redP, (x, y) => 0.74 - (y - 45) * 0.08), 0.5);
    line(L, 8, 42.4, 55, 42.4, col(HULL, 1), 1);
    line(L, 8, 43.2, 55, 43.2, col(RED, 3), 1);
    for (const x of [30, 40, 50]) line(L, x, 34.6, x - 1, 44, col(HULL, 1), 1);
    for (let x = 12; x < 52; x += 3) line(L, x, 40.8, x, 40.8, col(HULL, 0), 1);
    add((c) => poly(c, [[11, 39], [13, 37], [15, 36], [22, 36], [22, 39]], GLS, (x, y) => 0.62 - (x - 11) * 0.022 + ((x + y * 1.4) % 7 < 1.4 ? 0.28 : 0)));
    for (let x = 27; x < 48; x += 5) {
      add((c) => ell(c, x + 1.5, 39, 1.8, 1.9, GLS, (px, py, nx, ny) => 0.52 - ny * 0.26 - nx * 0.12), 0.6);
      line(L, x + 0.6, 38.2, x + 1.2, 37.6, col(GLS, 4), 1);
    }
    // 前部エンジン
    add((c) => tube(c, 25, 32, 28, 36, 1.3, 1.3, engP));
    add((c) => tube(c, 20, 30, 30, 30, 3.7, 3.1, engP));
    ell(L, 19, 30, 1.6, 3.2, engP, 0.3);
    line(L, 23, 27, 23, 33, col(ENG, 0), 1); line(L, 27, 27.2, 27, 32.8, col(ENG, 0), 1);
    rect(L, 18, 29, 2.2, 2.6, redP, 0.7);
    add((c) => poly(c, [[27, 43], [42, 43], [55, 53], [50, 54], [36, 52]], skinP, (x, y) => 0.84 - (y - 43) * 0.032));
    add((c) => poly(c, [[49, 49], [57, 50], [56, 55], [50, 54]], redP, 0.54));
    line(L, 31, 45, 48, 51, col(HULL, 1), 1);
    line(L, 29, 43.6, 41, 43.6, col(HULL, 4), 1);
    line(L, 36, 49.4, 49, 52, col(HULL, 1), 1);
  }, false, false);

  function scene(f) {
    const ph = f * TAU / N;
    const b = sin(ph * 2) * 1.5;
    put(seas[f % 6]);
    for (let i = 0; i < 16; i++) {
      const t = (i * 3 + f * 2) % 42;
      const x = 30 + t * 0.9, y = 57 - abs(sin(i * 2.7)) * (5 - t * 0.08) + (i % 2) * 3;
      if (x < 66) { bead(x, y, 1.15 - t * 0.014, "#ffffff"); dot(x + 1.2, y + 0.4, "#d0f0ff", 2, 1); if (i % 3 === 0) dot(x, y - 1.4, "#d0f0ff", 1); }
    }
    for (let x = 34; x < 64; x += 0.5) if ((x - f * 2 + 96) % 7 < 4) {
      dot(x, 60 + sin(x * 0.9) * 0.4, "#e8fbff", 2);
      if (floor(x) % 2) dot(x, 58.2, "#b8e8ff", 2, 1);
    }
    put(plane, 0, b);
    const pr = f % 4;
    if (pr < 2) { fline(17.4, 23 + b, 17.4, 36 + b, "#cfd8ee", 2); fline(18.4, 24 + b, 18.4, 28 + b, "#ffffff", 1); fline(16.6, 32 + b, 16.6, 35 + b, "#8a94ac", 1); }
    else { fline(17.4, 26 + b, 17.4, 33 + b, "#ffffff", 2); fline(16.4, 22 + b, 17.2, 24 + b, "#cfd8ee", 2); fline(16.4, 37 + b, 17.2, 35 + b, "#cfd8ee", 2); }
    if (f % 24 < 5) spark(33, 34 + b, 3 - abs(f % 24 - 2), "#c4f4ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return wig_craft_hi;
},
function(){
const azekura_granary_hi = (() => {
  // 高床の校倉造り　12fps
  const size = 164, S0 = 76, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const LOG = M("#34180e", "#5a2e18", "#844a26", "#ae6e3a", "#d89c5e");
  const ROOF = M("#1e2430", "#323c4c", "#4a586c", "#6c7c92", "#9cacc0");
  const STN = M("#4a4650", "#6c6872", "#928e98", "#bab6be", "#e0dce2");
  const IRON = M("#141420", "#24242e", "#3a3a48", "#5a5a6a", "#8a8a9a");
  const GOLD = M("#8a5a0a", "#c08814", "#eeb828", "#ffdc50", "#fff4a0");
  const MOSS = M("#1e3a1c", "#2e5428", "#467038", "#64904a", "#8cb464");
  const plank = wood(LOG, 1, 0, 0.14), post = wood(LOG, 0, 1, 0.16), gold = metal(GOLD), iron = metal(IRON);
  const house = bake((L) => {
    const add = (fn, o) => { const c = mk(); fn(c); seal(c, true, o === undefined ? 0.74 : o); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
    for (const x of [14, 26, 46, 58]) {
      add((c) => tube(c, x, 50, x, 63, 3.1, 3.1, post));
      add((c) => ell(c, x, 64, 5.2, 2.5, rough(STN, 0.34, 0.9)));
      ell(L, x - 2.6, 65, 1.6, 0.7, MOSS, 0.5);
    }
    add((c) => rect(c, 6, 48, 61, 5, plank, (x, y) => (y < 49.6 ? 0.82 : y < 51.6 ? 0.5 : 0.3)));
    for (let x = 12; x < 66; x += 9) line(L, x, 49.8, x, 52.6, col(LOG, 0), 1);
    // 三角の角材を積んだ壁
    rect(L, 11, 25, 51, 23, (v, x, y, X, Y) => {
      const r = floor((y - 25) / 4), t = (y - 25) / 4 - r;
      const g = sin(y * 5.4 + vn(x * 0.13 + r * 7, y * 0.6) * 7);
      let k = t < 0.14 ? 0.86 : t < 0.46 ? 0.7 - (t - 0.14) * 0.2 : t < 0.8 ? 0.44 : 0.16;
      k += (g > 0.8 ? -0.14 : g < -0.88 ? 0.09 : 0) - (x - 11) * 0.0024;
      if (h2(floor(x / 6 + r * 3), r) > 0.86 && abs(t - 0.5) < 0.1) k -= 0.2;
      return tone(LOG, k, X, Y);
    });
    for (let r = 0; r < 6; r++) {
      const y = 25 + r * 4;
      for (const cx of [10.5, 62]) {
        add((c) => poly(c, [[cx - 4.2, y + 2], [cx, y - 0.6], [cx + 4.2, y + 2], [cx, y + 4.6]], (v, px, py, X, Y) => {
          const d = abs(px - cx) / 4.2 + abs(py - y - 2) / 2.6;
          return tone(LOG, v + (sin(d * 17) > 0.45 ? -0.16 : 0.06), X, Y);
        }, (px, py) => 0.72 - (px - cx) * 0.03 - (py - y - 2) * 0.09), 0.7);
      }
    }
    // 扉
    rect(L, 27.4, 28.4, 18.2, 19.8, plank, 0.04);
    add((c) => rect(c, 29, 30, 7.2, 18, post, (x) => 0.58 - (x - 29) * 0.02), 0.6);
    add((c) => rect(c, 37, 30, 7.2, 18, post, (x) => 0.5 - (x - 37) * 0.02), 0.6);
    for (const y of [33, 43]) for (const x0 of [29, 37]) {
      rect(L, x0, y, 7.2, 2, iron, (px, py) => (py < y + 0.8 ? 0.64 : 0.36));
      for (let x = x0 + 1; x < x0 + 7; x += 2.4) ell(L, x, y + 1, 0.55, 0.55, IRON, 0.95);
    }
    add((c) => rect(c, 33, 37, 7.2, 5.4, gold, (x, y) => 0.82 - (y - 37) * 0.06 - (x - 33) * 0.03));
    chain(L, [[34, 37], [34.2, 35], [36.4, 34.2], [38.6, 35], [38.8, 37]], 0.6, 0.6, gold);
    ell(L, 36.5, 39.4, 0.9, 0.9, () => INK); rect(L, 36.1, 39.4, 0.9, 1.9, () => INK);
    // 軒の影
    rect(L, 12, 24.6, 49, 2.4, (v, x, y, X, Y) => (y < 26 || (X + Y) & 1 ? col(LOG, 0) : 0), 0);
    // 屋根板
    add((c) => poly(c, [[3, 26], [14, 19], [22, 7], [51, 7], [59, 19], [70, 26]], (v, x, y, X, Y) => {
      const r = floor((y - 7) / 3.2), t = (y - 7) / 3.2 - r, u = (x + (r & 1) * 2 + 100) % 4;
      let k = v + (h2(floor((x + (r & 1) * 2 + 100) / 4), r) - 0.5) * 0.2;
      if (t > 0.76) k -= 0.26; else if (t < 0.18) k += 0.14;
      if (u < 0.55) k -= 0.2;
      return tone(ROOF, k, X, Y);
    }, (x, y) => (x < 36 ? 0.66 : 0.48) - (y - 7) * 0.006));
    for (const q of [[16, 20], [18, 22], [56, 22], [27, 13]]) ell(L, q[0], q[1], 2, 0.9, MOSS, 0.55);
    add((c) => chain(c, [[20, 8], [53, 8]], 2.1, 2.1, metal(ROOF, 0.6)));
    add((c) => rect(c, 5, 24, 63, 3, plank, (x, y) => (y < 25.2 ? 0.76 : 0.34)));
    for (let x = 8; x < 66; x += 5) ell(L, x, 25.6, 0.6, 0.6, GOLD, 0.7);
    add((c) => { ell(c, 20, 7, 2.5, 2.5, gold); ell(c, 53, 7, 2.5, 2.5, gold); });
  }, false, false);

  function scene(f) {
    put(house);
    const lx = 8 + (f % 32) * 2;
    if (f % 32 < 29) for (let k = 0; k < 16; k++) {
      const x = lx - k * 0.45;
      dot(x, 27, k < 4 ? "#ffffff" : k < 10 ? "#ffe890" : "#e0a040", 1, 2);
      if (k < 9) dot(x, 28, "#ffd060", 1);
    }
    const s = f - 34;
    if (s >= 0 && s < 9) spark(34, 38, max(1, 4 - abs(s - 4)), "#fff4a0");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return azekura_granary_hi;
},
function(){
const capsule_endoscope_hi = (() => {
  // 飲むカプセル内視鏡　12fps
  const size = 164, S0 = 72, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const SIL = M("#3a425c", "#66708c", "#9ca6c0", "#d0d8ea", "#ffffff");
  const DOME = M("#123a5a", "#1e6490", "#3a9ac8", "#80d4ee", "#e0fcff");
  const LENS = M("#06060e", "#101028", "#20204a", "#40408a", "#9090e0");
  const LED = M("#a08a20", "#e0c840", "#fff080", "#fffcc8", "#ffffff");
  function scene(f) {
    const ph = f * TAU / N;
    const a = -0.55 + 0.22 * sin(ph);
    const ux = cos(a), uy = sin(a), bob = sin(ph * 2) * 1.5;
    const P = (u, v) => [35 + ux * u - uy * v, 39 + bob + uy * u + ux * v];
    const on = f % 12 < 6;
    // 胴と透明ドームをカプセル座標で塗る
    part((L) => {
      area(L, 8, 12, 62, 66, (x, y, X, Y) => {
        const dx = x - 35, dy = y - 39 - bob;
        const u = dx * ux + dy * uy, v = -dx * uy + dy * ux;
        const cu = u < -13 ? -13 : u > 8 ? 8 : u;
        const du = u - cu, d = hypot(du, v);
        const body = d <= 12;
        const dd = hypot(u - 13, v);
        if (body && !(u > 8 && dd <= 12)) {
          // 金属の胴
          const n = v / 12, nu = du / 12, nz = sqrt(max(0, 1 - n * n - nu * nu));
          const nx = nu * ux - n * uy, ny = nu * uy + n * ux;
          let k = 0.1 + lt(nx, ny, nz) * 0.82 + (vn(v * 3.1, 2) - 0.5) * 0.07;
          if (abs(n + 0.42) < 0.09) k += 0.18;
          if (abs(n - 0.62) < 0.07) k += 0.14;
          const th = Math.asin(max(-1, min(1, n))) + ph * 2 + u * 0.05;
          const s = ((th % (TAU / 3)) + TAU / 3) % (TAU / 3);
          if (u > -12 && u < 4) {
            if (s < 0.14) k -= 0.26; else if (s < 0.24) k += 0.22;
            else if (s > 0.8 && s < 1.04 && floor(u * 0.8) % 2 === 0) k -= 0.1;
          }
          if (abs(u - 6.4) < 0.6) k = 0.1; else if (abs(u - 7.5) < 0.55) k += 0.24; else if (abs(u + 8) < 0.45) k -= 0.28;
          return tone(SIL, k, X, Y);
        }
        if (dd <= 12) {
          const n = (u - 13) / 12, m = v / 12, nz = sqrt(max(0, 1 - n * n - m * m));
          const nx = n * ux - m * uy, ny = n * uy + m * ux;
          let k = 0.16 + lt(nx, ny, nz) * 0.6;
          if (dd > 10.6) k += ny < 0 ? 0.24 : 0.1;
          const gl = hypot((nx + 0.45) * 1.4, (ny + 0.55) * 2.4);
          if (gl < 0.42) return tone(DOME, gl < 0.24 ? 1 : 0.86, X, Y);
          if (abs(hypot(n + 0.2, m) - 0.62) < 0.05) k += 0.13;
          return tone(DOME, k, X, Y);
        }
        return 0;
      });
    });
    const l = P(17, 0);
    part((L) => {
      ell(L, l[0], l[1], 5.6, 5.6, metal(SIL));
      ell(L, l[0], l[1], 4.1, 4.1, LENS, (x, y, nx, ny) => 0.2 + (hypot(nx, ny) > 0.62 && ny > 0 ? 0.36 : 0) + (abs(hypot(nx, ny) - 0.42) < 0.08 ? 0.28 : 0));
    }, false);
    bead(l[0] - 1.4, l[1] - 1.6, 1.05, "#c8c8ff", "#ffffff");
    bead(l[0] + 1.3, l[1] + 1.3, 0.5, "#9090e0");
    for (const s of [-1, 1]) {
      const p = P(16, s * 8.5);
      part((L) => ell(L, p[0], p[1], 2.1, 2.1, LED, on ? (x, y, nx, ny) => 0.9 - hypot(nx, ny) * 0.3 : (x, y, nx, ny) => 0.34 - ny * 0.14));
      if (on) spark(p[0], p[1], 2.6, "#fff080");
    }
    if (on) for (let k = -2; k <= 2; k++) {
      const s = P(24, k * 4), e = P(27 + (k === 0 ? 2 : 0), k * 5.5);
      fline(s[0], s[1], e[0], e[1], "#ffe870", 2);
    }
    for (let i = 0; i < 2; i++) {
      const t = ((f + i * 12) % 24) / 24, r = 6 + t * 16, o = P(-14, 0);
      arc(o[0], o[1], r, a + PI - 0.9, a + PI + 0.9, t < 0.5 ? "#2a8ae0" : "#88c4f4", t < 0.6 ? 2 : 1);
      arc(o[0], o[1], r - 1.2, a + PI - 0.7, a + PI + 0.7, t < 0.5 ? "#88c4f4" : "#b8dcf8", 1);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return capsule_endoscope_hi;
},
function(){
const winnowing_basket_hi = (() => {
  // もみをふるう竹の箕　12fps
  const size = 164, S0 = 76, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const BAM = M("#5a3a10", "#8a601c", "#bc8c30", "#e0b450", "#fadc88");
  const RIM = M("#3a220c", "#5e3a12", "#86581c", "#b07c2c", "#d8a64c");
  const GRN = M("#8a5a10", "#c28a18", "#eab428", "#ffd84c", "#fff2a0");
  const HUSK = M("#a08a58", "#c8b078", "#e8d298", "#fff0c0", "#fffce8");
  const basket = bake((L) => {
    // 縦横の竹ひごを一つおきにくぐらせた網代編み
    poly(L, [[14, 44], [56, 41], [64, 54], [55, 62], [17, 63], [8, 54]], (v, x, y, X, Y) => {
      const u = x + (y - 52) * 0.12, w = y + (x - 36) * 0.02;
      const i = floor(u / 3.4), j = floor(w / 2.6), fu = u / 3.4 - i, fw = w / 2.6 - j;
      const over = (i + j) & 1;
      const t = over ? fw : fu, s = over ? fu : fw;
      let k = 0.62 + (h2(over ? j : i, over ? 5 : 9) - 0.5) * 0.24;
      if (t < 0.16) k += 0.16; else if (t > 0.78) k -= 0.34;
      if (s < 0.14 || s > 0.86) k -= 0.16;
      k += (vn(x * (over ? 0.5 : 2.6), y * (over ? 2.6 : 0.5)) - 0.5) * 0.14;
      const d = min(y - 42.6 + (x - 14) * 0.07, 62 - y);
      if (d < 4) k -= (4 - d) * 0.045;
      return tone(BAM, k, X, Y);
    });
    const twine = (v, x, y, X, Y, t) => tone(RIM, v + (sin(t * 120) > 0.55 ? -0.2 : 0.04), X, Y);
    const add = (fn) => { const c = mk(); fn(c); seal(c); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
    add((c) => chain(c, [[14, 44], [8, 54], [17, 63], [55, 62], [64, 54], [56, 41]], 2.6, 2.6, twine));
    add((c) => chain(c, [[14, 44], [35, 41], [56, 41]], 1.6, 1.6, twine));
    for (const q of [[11, 58], [27, 63], [45, 62], [60, 58]]) {
      for (const d of [-0.8, 0.8]) { line(L, q[0] - 1 + d, q[1] - 2.2, q[0] + 1 + d, q[1] + 2, col(HUSK, 2), 2); line(L, q[0] - 0.6 + d, q[1] - 2.2, q[0] + 1.4 + d, q[1] + 2, col(HUSK, 0), 1); }
    }
  }, false, false);
  const grain = bake((L) => { ell(L, 36, 36, 1.7, 1.35, GRN); line(L, 35.4, 36.2, 36.8, 35.6, col(GRN, 1), 1); }, false);

  function scene(f) {
    const ph = (f % 24) * TAU / 24;
    const tilt = -0.2 * sin(ph), lift = -3 * max(0, sin(ph));
    const P = (x, y) => {
      const dx = x - 36, dy = y - 50;
      return [36 + dx * cos(tilt) - dy * sin(tilt), 50 + lift + dx * sin(tilt) + dy * cos(tilt)];
    };
    rot(basket, tilt, 36, 50, 0, lift);
    const air = max(0, sin((f % 24) / 24 * PI * 1.25 - 0.2));
    for (let i = 0; i < 40; i++) {
      const bx = 16 + ((i * 13) % 41) + (i > 33 ? 2 : 0), by = 48 + ((i * 7) % 11);
      const h = air * (i % 3 === 0 ? 20 + (i % 7) : i % 3 === 1 ? 8 : 0);
      const p = P(bx + air * ((i % 5) - 2), by);
      put(grain, p[0] - 36, p[1] - h - 36);
    }
    for (let i = 0; i < 18; i++) {
      const t = ((f + i * 3) % 48) / 48;
      const x = 20 + ((i * 11) % 30) + t * 26 + sin(t * 12 + i) * 2;
      const y = 46 - sin(t * PI * 0.75) * (24 + (i % 4) * 6);
      const fl = (f + i) % 6 < 3;
      fline(x - 1, y + (fl ? 1 : -0.3), x + 1.1, y + (fl ? -0.5 : 0.6), "#c89c3c", 2);
      fline(x - 0.4, y + (fl ? 0.4 : -0.2), x + 0.6, y + (fl ? -0.4 : 0.2), "#fff0c0", 1);
      dot(x - 1.4, y + 1.2, "#8a6a28", 1);
    }
    if (f % 24 >= 6 && f % 24 < 14) { fline(7, 42, 9, 36, "#8c9cc0", 2); fline(10.4, 38, 11.4, 34, "#8c9cc0", 1); fline(65, 66, 61, 68, "#8c9cc0", 2); }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return winnowing_basket_hi;
},
function(){
const neck_massager_hi = (() => {
  // 首もみマッサージ器　12fps
  const size = 164, S0 = 72, Z = size / S0, O = (S0 - 72) / 2, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(size * size);
  const zb = new Float32Array(size * size);
  const marks = new Int32Array(size * size);
  const { sin, cos, round, floor, ceil, abs, min, max, hypot, sqrt, atan2, PI } = Math;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, n >> 8, n); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(c0, c1, t) {
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    return pack(r0 + ((c1 & 255) - r0) * t + 0.5, g0 + (((c1 >> 8) & 255) - g0) * t + 0.5, b0 + (((c1 >> 16) & 255) - b0) * t + 0.5);
  }
  const INK = hex("#241724"), WHITE = hex("#fffdf2"), DUSK = hex("#1c1030");
  // 素材の階調。指定の5色の外側に深い影と強い光を足して28段にする
  function M(...cs) {
    const s = cs.map(hex);
    s.unshift(mix(s[0], DUSK, 0.45));
    s.push(mix(s[s.length - 1], WHITE, 0.55));
    const out = new Uint32Array(28);
    for (let i = 0; i < 28; i++) {
      const f = (i / 27) * (s.length - 1), k = min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, X, Y) {
    const k = floor(v * 27 + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 1.3 + 0.5);
    return m[k < 0 ? 0 : k > 27 ? 27 : k];
  }
  // 16bit版の明るさ段階(0〜4)を階調の位置にする
  const LV = (l) => (l + 1) / 6;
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
  const fbm = (x, y) => vn(x, y) * 0.65 + vn(x * 2.3 + 7, y * 2.3 + 3) * 0.35;
  const lt = (nx, ny, nz) => cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.2, 0, 1);

  // ---- 質感（paint関数: 明るさvと位置から色を返す） ----
  const rough = (m, k = 0.16, f = 0.55) => (v, x, y, X, Y) => tone(m, v + (fbm(x * f * 2, y * f * 2) - 0.5) * k + (h2(x * 5, y * 5) > 0.93 ? -k * 0.6 : 0), X, Y);
  const wood = (m, dx = 1, dy = 0, k = 0.17) => (v, x, y, X, Y) => {
    const u = x * dx + y * dy, w = y * dx - x * dy;
    const g = sin(w * 3.6 + fbm(u * 0.16, w * 0.45) * 7);
    return tone(m, v + (g > 0.78 ? -k : g < -0.85 ? k * 0.55 : 0) + (vn(u * 0.9, w * 3) - 0.5) * 0.08, X, Y);
  };
  const cloth = (m, k = 0.07) => (v, x, y, X, Y) => tone(m, v + (((X + (Y >> 1)) & 1) ? k * 0.5 : -k * 0.5) + (Y % 3 === 0 ? -k * 0.4 : 0) + (fbm(x * 0.3, y * 0.14) - 0.5) * 0.14, X, Y);
  const metal = (m, k = 1) => (v, x, y, X, Y) => {
    let u = (v - 0.5) * (1 + 0.35 * k) + 0.5 + (h2(0, Y) - 0.5) * 0.05 * k;
    if (v > 0.74) u += 0.12 * k;
    if (v > 0.36 && v < 0.44) u -= 0.1 * k;
    return tone(m, u, X, Y);
  };
  const solid = (m, l) => () => m[cl(round(LV(l) * 27), 0, 27)];

  // ---- レイヤー ----
  function mk() { return { d: new Uint32Array(size * size), x0: size, y0: size, x1: -1, y1: -1 }; }
  function wipe(L) {
    if (L.x1 >= 0) for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * size + L.x0, y * size + L.x1 + 1);
    L.x0 = L.y0 = size; L.x1 = L.y1 = -1;
  }
  function plot(L, X, Y, c) {
    if (X < 2 || Y < 2 || X > size - 3 || Y > size - 3) return;
    L.d[Y * size + X] = c;
    if (X < L.x0) L.x0 = X; if (X > L.x1) L.x1 = X; if (Y < L.y0) L.y0 = Y; if (Y > L.y1) L.y1 = Y;
  }
  const shade = (paint, v, x, y, X, Y, a, b) => (typeof paint === "function" ? paint(v, x, y, X, Y, a, b) : tone(paint, v, X, Y));
  // 図形は16bit版と同じ座標系で指定し、実画素ごとに塗る
  function area(L, x0, y0, x1, y1, fn) {
    const xa = max(2, floor((x0 + O) * Z)), xb = min(size - 3, ceil((x1 + O) * Z));
    const ya = max(2, floor((y0 + O) * Z)), yb = min(size - 3, ceil((y1 + O) * Z));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5) / Z - O;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - O, y, X, Y);
        if (c) plot(L, X, Y, c);
      }
    }
  }
  // 球面の陰影を持つ楕円
  function ell(L, cx, cy, rx, ry, paint, v) {
    area(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      const b = v === undefined ? 0.1 + lt(nx, ny, sqrt(1 - d)) * 0.82 : typeof v === "function" ? v(x, y, nx, ny) : v;
      return shade(paint, b, x, y, X, Y, nx, ny);
    });
  }
  // 多角形。vを省くと左上から右下へ暗くなる
  function poly(L, p, paint, v) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    area(L, a, b, e, f, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const s = p[i], t = p[j];
        if ((s[1] > y) !== (t[1] > y) && x < (t[0] - s[0]) * (y - s[1]) / (t[1] - s[1]) + s[0]) inside = !inside;
      }
      if (!inside) return 0;
      const base = v === undefined ? 0.66 - (x - a) / (e - a + 1) * 0.14 - (y - b) / (f - b + 1) * 0.2 : typeof v === "function" ? v(x, y) : v;
      return shade(paint, base, x, y, X, Y);
    });
  }
  const rect = (L, x, y, w, h, paint, v) => poly(L, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], paint, v);
  // 太さが変わる丸棒の連なり。重なりは手前（高い面）を残す
  function chain(L, pts, r0, r1, paint, v) {
    const n = pts.length - 1, R = max(r0, r1);
    let a = size, b = size, e = 0, f = 0;
    for (const q of pts) { const X = (q[0] + O) * Z, Y = (q[1] + O) * Z; a = min(a, X); e = max(e, X); b = min(b, Y); f = max(f, Y); }
    const P = ceil(R * Z) + 2;
    a = max(0, floor(a) - P); b = max(0, floor(b) - P); e = min(size - 1, ceil(e) + P); f = min(size - 1, ceil(f) + P);
    for (let Y = b; Y <= f; Y++) zb.fill(-1, Y * size + a, Y * size + e + 1);
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const ra = r0 + (r1 - r0) * k / n, rb = r0 + (r1 - r0) * (k + 1) / n, rr = max(ra, rb);
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      area(L, min(x0, x1) - rr, min(y0, y1) - rr, max(x0, x1) + rr, max(y0, y1) + rr, (x, y, X, Y) => {
        const t = cl(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, r = ra + (rb - ra) * t, d2 = ex * ex + ey * ey;
        if (d2 > r * r) return 0;
        const nz = sqrt(1 - d2 / (r * r)), h = nz * r, i = Y * size + X;
        if (h <= zb[i]) return 0;
        zb[i] = h;
        const nx = ex / r, ny = ey / r;
        const base = v === undefined ? 0.1 + lt(nx, ny, nz) * 0.82 : typeof v === "function" ? v(x, y) : v;
        return shade(paint, base, x, y, X, Y, (k + t) / n, (dx * ey - dy * ex) / (sqrt(L2) * r));
      });
    }
  }
  const tube = (L, x0, y0, x1, y1, r0, r1, paint, v) => chain(L, [[x0, y0], [x1, y1]], r0, r1, paint, v);
  // w画素の線
  function line(L, x0, y0, x1, y1, c, w = 1) {
    const X0 = (x0 + O) * Z, Y0 = (y0 + O) * Z, X1 = (x1 + O) * Z, Y1 = (y1 + O) * Z;
    const n = max(1, ceil(max(abs(X1 - X0), abs(Y1 - Y0))));
    for (let i = 0; i <= n; i++) {
      const X = floor(X0 + (X1 - X0) * i / n - (w - 1) / 2), Y = floor(Y0 + (Y1 - Y0) * i / n - (w - 1) / 2);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) plot(L, X + k, Y + j, c);
    }
  }
  const col = (m, l) => m[cl(round(LV(l) * 27), 0, 27)];
  // 縁の面取りと色つき輪郭
  function seal(L, bev = true, out = true) {
    if (L.x1 < 0) return L;
    const d = L.d, W = size;
    const xa = max(2, L.x0 - 1), xb = min(W - 3, L.x1 + 1), ya = max(2, L.y0 - 1), yb = min(W - 3, L.y1 + 1);
    if (bev) for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      const i = y * W + x, c = d[i];
      if (!c) continue;
      if (!d[i - W] || !d[i - 1]) d[i] = mix(c, WHITE, 0.3);
      else if (!d[i + W] || !d[i + 1]) d[i] = mix(c, DUSK, 0.38);
      else if (!d[i - 2 * W] || !d[i - 2]) d[i] = mix(c, WHITE, 0.12);
      else if (!d[i + 2 * W] || !d[i + 2]) d[i] = mix(c, DUSK, 0.18);
    }
    if (out) {
      let n = 0;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * W + x;
        if (!d[i] && (d[i - 1] || d[i + 1] || d[i - W] || d[i + W])) marks[n++] = i;
      }
      const tmpc = [];
      for (let k = 0; k < n; k++) {
        const i = marks[k];
        tmpc.push(mix(d[i - W] || d[i + W] || d[i - 1] || d[i + 1], DUSK, out === true ? 0.74 : out));
      }
      for (let k = 0; k < n; k++) d[marks[k]] = tmpc[k];
      L.x0 = xa; L.x1 = xb; L.y0 = ya; L.y1 = yb;
    }
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const ox = round(dx * Z), oy = round(dy * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 2 || ty > size - 3) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x], tx = x + ox;
        if (c && tx >= 2 && tx <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  // (cx,cy)を支点に回転して重ねる
  function rot(L, a, cx, cy, dx = 0, dy = 0) {
    if (L.x1 < 0) return;
    const px = (cx + O) * Z, py = (cy + O) * Z, tx = dx * Z, ty = dy * Z, ca = cos(a), sa = sin(a);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, w = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const rx = px + tx + u * ca - w * sa, ry = py + ty + u * sa + w * ca;
      x0 = min(x0, rx); x1 = max(x1, rx); y0 = min(y0, ry); y1 = max(y1, ry);
    }
    for (let y = max(2, floor(y0)); y <= min(size - 3, ceil(y1)); y++) for (let x = max(2, floor(x0)); x <= min(size - 3, ceil(x1)); x++) {
      const u = x + 0.5 - px - tx, w = y + 0.5 - py - ty;
      const sx = floor(px + u * ca + w * sa), sy = floor(py - u * sa + w * ca);
      if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
      const c = L.d[sy * size + sx];
      if (c) fb[y * size + x] = c;
    }
  }
  // 列ごとに縦へ / 行ごとに横へずらして重ねる（うねり・なびき用）
  function warp(L, fy, fx) {
    for (let y = L.y0; y <= L.y1; y++) {
      const ox = fx ? round(fx((y + 0.5) / Z - O) * Z) : 0;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * size + x];
        if (!c) continue;
        const tx = x + ox, ty = y + (fy ? round(fy((x + 0.5) / Z - O) * Z) : 0);
        if (tx >= 2 && ty >= 2 && tx <= size - 3 && ty <= size - 3) fb[ty * size + tx] = c;
      }
    }
  }
  const bake = (fn, bev, out) => { const L = mk(); fn(L); return seal(L, bev, out); };
  const scratch = mk();
  function part(fn, bev, out) { wipe(scratch); fn(scratch); seal(scratch, bev, out); put(scratch); }

  // ---- 輪郭なしの効果（フレームへ直接） ----
  function dot(x, y, c, w = 2, h = w) {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), k = typeof c === "string" ? hex(c) : c;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = X + i, b = Y + j;
      if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = k;
    }
  }
  function fline(x0, y0, x1, y1, c, w = 1) {
    const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)) * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, w);
  }
  function arc(cx, cy, r, a0, a1, c, w = 1) {
    const n = max(2, ceil(abs(a1 - a0) * r * Z)), k = hex(c);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; dot(cx + cos(a) * r, cy + sin(a) * r, k, w); }
  }
  function spark(x, y, r, c = "#ffe27a") {
    const X = floor((x + O) * Z), Y = floor((y + O) * Z), n = max(2, round(r * Z)), k = hex(c);
    const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) fb[b * size + a] = v; };
    for (let i = -n; i <= n; i++) { const v = abs(i) > n / 2 ? k : WHITE; set(X + i, Y, v); set(X, Y + i, v); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { set(X + a, Y + b, WHITE); set(X + a * 2, Y + b * 2, k); }
  }
  // 丸い粒（水滴・火の粉など）
  function bead(x, y, r, c, hi) {
    const k = hex(c);
    const X = (x + O) * Z, Y = (y + O) * Z, R = r * Z;
    for (let b = floor(Y - R); b <= Y + R; b++) for (let a = floor(X - R); a <= X + R; a++) {
      if ((a + 0.5 - X) ** 2 + (b + 0.5 - Y) ** 2 > R * R || a < 2 || b < 2 || a > size - 3 || b > size - 3) continue;
      fb[b * size + a] = k;
    }
    if (hi) dot(x - r * 0.45, y - r * 0.45, hi, 1);
  }

  const SOFT = M("#26243e", "#3e3c60", "#5c5a84", "#8280aa", "#b4b2d4");
  const INNER = M("#6a625c", "#9a9088", "#c8beb4", "#e8e0d6", "#fffaf2");
  const BALL = M("#4a3a4a", "#786478", "#a894a4", "#d4c4cc", "#fff4f4");
  const HEAT = M("#8a1a10", "#d03018", "#ff5a28", "#ff9448", "#ffd890");
  const BTN = M("#1a5a6a", "#2a8a9a", "#48c0c8", "#90eae8", "#e8ffff");
  const U = (rad) => {
    const p = [[36 - rad, 14]];
    for (let i = 0; i <= 16; i++) { const a = PI - i * PI / 16; p.push([36 + cos(a) * rad, 38 + sin(a) * rad * 0.95]); }
    p.push([36 + rad, 14]);
    return p;
  };
  const jersey = (v, x, y, X, Y) => tone(SOFT, v + (((X + Y) & 2) ? 0.035 : -0.035) + (h2(X, Y) > 0.92 ? 0.09 : 0) + (fbm(x * 0.3, y * 0.3) - 0.5) * 0.08, X, Y);
  const whole = bake((L) => {
    chain(L, U(22), 8.6, 8.6, jersey);
    const c = mk();
    chain(c, U(17).slice(0, 19), 4.3, 4.3, cloth(INNER, 0.09));
    seal(c, true, 0.6);
    for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]);
    // 縫い目
    const seam = U(27);
    for (let i = 0; i < seam.length - 1; i++) {
      const a = seam[i], b = seam[i + 1], n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / 2.6);
      for (let k = 0; k < n; k++) {
        const u = k / n, w = (k + 0.55) / n;
        line(L, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, col(SOFT, 4), 1);
      }
    }
    for (const s of [-1, 1]) line(L, 36 + s * 14.6, 14.6, 36 + s * 29.4, 14.6, col(SOFT, 0), 1);
  }, false);
  // 左右に分けて下端を支点に開閉させる
  const half = (right) => {
    const L = mk(), mid = floor((36 + O) * Z);
    for (let Y = whole.y0; Y <= whole.y1; Y++) for (let X = whole.x0; X <= whole.x1; X++) {
      if (right ? X < mid : X > mid + 1) continue;
      const c = whole.d[Y * size + X];
      if (c) plot(L, X, Y, c);
    }
    return L;
  };
  const left = half(false), right = half(true);
  const ball = bake((L) => {
    ell(L, 36, 36, 5.4, 5.4, metal(BALL, 0.6));
    ell(L, 34.2, 34, 1.5, 1.1, () => col(BALL, 4));
  });
  const buttons = bake((L) => {
    ell(L, 61, 34, 2.5, 2.5, metal(BTN)); ell(L, 61, 41, 2.5, 2.5, BTN, (x, y, nx, ny) => 0.32 - ny * 0.2);
    line(L, 59.8, 34, 62.2, 34, col(BTN, 0), 1); line(L, 61, 32.8, 61, 35.2, col(BTN, 0), 1); line(L, 59.8, 41, 62.2, 41, col(BTN, 4), 1);
  });

  function scene(f) {
    const ph = f * TAU / N;
    const squeeze = sin(ph * 2) * 1.2;
    rot(left, squeeze / 45, 36, 59);
    rot(right, -squeeze / 45, 36, 59);
    for (const s of [[20, 28, 1, 0], [21, 47, 1, 1], [52, 28, -1, 1], [51, 47, -1, 0]]) {
      const push = sin(ph * 2 + s[3] * PI) * 2.4;
      const x = s[0] + push * s[2], y = s[1];
      part((L) => ell(L, x - s[2], y, 7.2, 7.2, (v, px, py, X, Y) => {
        const d = hypot(px - x + s[2], py - y) / 7.2;
        const k = (push > 0 ? 0.82 : 0.5) - d * d * 0.5;
        return d > 0.8 && ((X + Y) & 1) ? 0 : tone(HEAT, k, X, Y);
      }), false, false);
      put(ball, x - 36, y - 36);
      for (let k = 0; k < 3; k++) {
        const a = ph * 4 * s[2] + k * TAU / 3;
        const bx = x + cos(a) * 2.9, by = y + sin(a) * 2.9;
        bead(bx, by, 1.15, push > 0 ? "#ff9448" : "#d03018", "#ffd890");
      }
      if (push > 1) for (const d of [-1, 1]) fline(x + s[2] * 7.4, y + d * 3, x + s[2] * 9.4, y + d * 4.4, d < 0 ? "#ff7a30" : "#ffb050", 2);
    }
    const glow = sin(ph * 2) > 0;
    part((L) => {
      ell(L, 36, 58, 7.2, 2.7, HEAT, glow ? (x, y, nx, ny) => 0.86 - abs(nx) * 0.24 - ny * 0.1 : (x, y, nx, ny) => 0.5 - abs(nx) * 0.14 - ny * 0.1);
    });
    fline(32.6, 57.2, 39.4, 57.2, glow ? "#fff2c0" : "#ff9448", 1);
    put(buttons);
    for (let s = -1; s <= 1; s++) for (let k = 0; k < 24; k++) {
      const u = k / 3;
      const y = 44 - u * 2 - ((f + s * 4 + 8) % 8) * 0.5 - abs(s) * 4;
      const x = 36 + s * 6 + sin(u * 1.1 - ph * 4 + s) * 1.6;
      if (k % 12 < 9 && y > 18) dot(x, y, u < 4 ? "#ff7040" : "#ffb088", u < 5 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return neck_massager_hi;
}
]);
