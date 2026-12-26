window.pixelBatch("5691-hi",[
function(){
const spiral_gear_ruler_hi = (() => {
  // 歯車の模様描き定規　12fps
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

  const RING = M("#2a78a8", "#48a4cc", "#78cce8", "#b0eafa", "#eaffff");
  const GEAR = M("#a03a78", "#cc58a0", "#f080c0", "#ffaedc", "#ffe0f2");
  const PEN = M("#14285a", "#20408a", "#3060b8", "#5088da", "#98c8ff");
  const TIP = M("#6a6a7a", "#9a9aa8", "#c8c8d4", "#eeeef4", "#ffffff");
  const R = 24, r = 9, d = 7, cx = 36, cy = 37;
  // 透明な大きな輪
  const ring = bake((L) => {
    area(L, 4, 4, 68, 70, (x, y, X, Y) => {
      const rr = hypot(x - cx, y - cy), a = atan2(y - cy, x - cx);
      const t = ((a / TAU * 56 + 112) % 1);
      const inner = R + (t < 0.5 ? 0 : 1.6);
      if (rr > 30.2 || rr < inner) return 0;
      const lx = (x - cx) / rr, ly = (y - cy) / rr, lit = -lx * 0.6 - ly * 0.8;
      let k = 0.6 + lit * 0.14;
      if (rr > 29) k = 0.56 + lit * 0.42;
      else if (rr < R + 2.6) k = 0.36 - lit * 0.18;
      else {
        if (abs(rr - 27.6) < 0.35 && abs(a + 2.3) < 0.75) k = 0.98;
        if (abs(rr - 27) < 0.3 && abs(a - 0.8) < 0.45) k += 0.24;
        if ((x + y * 0.8) % 9 < 1.2) k += 0.1;
      }
      return tone(RING, k, X, Y);
    });
    for (let i = 0; i < 48; i++) {
      const a = i * TAU / 48, len = i % 6 === 0 ? 2.2 : i % 2 === 0 ? 1.4 : 0.7;
      line(L, cx + cos(a) * 29, cy + sin(a) * 29, cx + cos(a) * (29 - len), cy + sin(a) * (29 - len), col(RING, 0), 1);
    }
  }, false, 0.6);
  // 穴あき歯車（中心を盤面中央に作って回して運ぶ）
  const gear = bake((L) => {
    area(L, cx - 12, cy - 12, cx + 12, cy + 12, (x, y, X, Y) => {
      const rr = hypot(x - cx, y - cy), a = atan2(y - cy, x - cx);
      const t = (a / TAU * 18 + 90) % 1;
      const out = r - 1.6 + (t < 0.5 ? 0 : 1.7);
      if (rr > out) return 0;
      for (let i = 0; i < 5; i++) {
        const b = i * TAU / 5, q = i % 2 ? 3.5 : 5;
        const h = hypot(x - cx - cos(b) * q, y - cy - sin(b) * q);
        if (h < 1.2) return 0;
        if (h < 1.7) return tone(GEAR, 0.22, X, Y);
      }
      let k = rr > r - 2.4 ? 0.48 : abs(rr - (r - 2.8)) < 0.35 ? 0.82 : 0.62;
      if (rr < 1.3) k = 0.2;
      return tone(GEAR, k + (vn(x, y) - 0.5) * 0.06, X, Y);
    });
  });
  const pen = bake((L) => {
    const add = (fn) => { const c = mk(); fn(c); seal(c); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
    add((c) => ell(c, 36, 36, 2.3, 2.3, metal(TIP)));
    add((c) => tube(c, 38, 33, 43, 23, 2.1, 2.7, metal(PEN, 0.5)));
    add((c) => tube(c, 37, 35, 38, 33, 0.9, 1.7, metal(TIP)));
    line(L, 39.6, 28.4, 42, 23.6, col(PEN, 4), 1);
    for (let k = 0; k < 3; k++) line(L, 37.4 + k * 0.6, 31.6 - k * 1.2, 40.6 + k * 0.6, 33.2 - k * 1.2, col(PEN, 0), 1);
    ell(L, 36, 36, 0.7, 0.7, () => col(PEN, 1));
  }, false, false);
  const pt = (u) => { const q = 14.5 + d * cos(u * 6 + (u > TAU ? PI : 0)); return [cx + q * cos(u), cy + q * sin(u)]; };

  function scene(f) {
    const prog = min(1, (f + 1) / 42) * TAU * 2;
    put(ring);
    const gx = cx + (R - r) * cos(prog), gy = cy + (R - r) * sin(prog);
    const spin = -prog * (R - r) / r;
    rot(gear, spin, cx, cy, gx - cx, gy - cy);
    const fade = f >= 45;
    const c1 = hex(fade ? "#7a9ae8" : "#2a2ac0"), c2 = hex(fade ? "#7a9ae8" : "#d01c70");
    for (let u = 0; u <= prog + 0.001; u += 0.016) {
      const q = pt(u);
      dot(q[0] - 0.2, q[1] - 0.2, u <= TAU ? c1 : c2, fade ? 1 : 2);
    }
    const p = pt(prog);
    put(pen, p[0] - 36, p[1] - 36);
    if (f >= 42) { spark(14, 16, max(1, 3 - abs(f - 44)), "#b0eafa"); spark(58, 56, 2, "#ffaedc"); }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spiral_gear_ruler_hi;
},
function(){
const weather_radome_hi = (() => {
  // 白い球の気象レーダー塔　12fps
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

  const WHT = M("#6a7490", "#98a4bc", "#c8d2e4", "#eaf0fa", "#ffffff");
  const STL = M("#33404e", "#54646e", "#7c8c94", "#aab8be", "#dce6ea");
  const DISH = M("#3a4a7a", "#566ca0", "#7a94c4", "#a4bce0", "#d0e4ff");
  const CON = M("#4a4650", "#6c6872", "#928e98", "#bab6be", "#e0dce2");
  const RED = M("#6a1018", "#9a1c24", "#d03434", "#f05c48", "#ff9878");
  const steel = metal(STL);
  const cx = 36, cy = 22, R = 17;
  const tower = bake((L) => {
    const add = (fn) => { const c = mk(); fn(c); seal(c); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
    add((c) => { tube(c, 29, 40, 25, 63, 1.7, 1.9, steel); tube(c, 43, 40, 47, 63, 1.7, 1.9, steel); });
    for (let y = 41; y < 62; y += 7) {
      const w = 7 + (y - 40) * 0.17;
      add((c) => { tube(c, 36 - w, y, 36 + w, y + 7, 0.6, 0.6, steel, 0.5); tube(c, 36 + w, y, 36 - w, y + 7, 0.6, 0.6, steel, 0.34); tube(c, 36 - w, y, 36 + w, y, 0.7, 0.7, steel); });
      for (const x of [36 - w, 36, 36 + w]) ell(L, x, y, 0.8, 0.8, STL, 0.95);
    }
    add((c) => tube(c, 36, 40, 36, 63, 2.1, 2.1, steel));
    for (let y = 42; y < 62; y += 2.4) line(L, 34.8, y, 37.2, y, col(STL, 0), 1);
    add((c) => rect(c, 19, 63, 35, 5, rough(CON, 0.26, 1), (x, y) => (y < 64.8 ? 0.74 : 0.32)));
    add((c) => rect(c, 23, 37, 27, 4, steel, (x, y) => (y < 38.6 ? 0.76 : 0.34)));
    for (let x = 25; x < 49; x += 2.6) ell(L, x, 39.6, 0.5, 0.5, STL, 0.95);
    add((c) => { for (let x = 23; x < 50; x += 4) tube(c, x, 33, x, 36.6, 0.55, 0.55, steel); tube(c, 23, 33, 49, 33, 0.65, 0.65, steel); });
  }, false, false);
  const dome = bake((L) => {
    ell(L, cx, cy, R, R, (v, x, y, X, Y) => tone(WHT, v + (vn(x * 0.8, y * 0.8) - 0.5) * 0.05, X, Y), (x, y, nx, ny) => 0.14 + lt(nx, ny, sqrt(max(0, 1 - nx * nx - ny * ny))) * 0.76);
  });
  // 多面体の継ぎ目（皿の上に重ねる）
  const seams = bake((L) => {
    const rows = [-17, -12.5, -6.5, 0, 6.5, 12.5, 17];
    const vert = [];
    for (let j = 0; j < rows.length; j++) {
      const half = sqrt(max(0, R * R - rows[j] * rows[j]));
      const n = j === 0 || j === rows.length - 1 ? 1 : 5;
      const pts = [];
      for (let k = 0; k <= n; k++) {
        const th = n === 1 ? 0 : -PI / 2 + (k + (j & 1 ? 0.35 : -0.1)) * PI / n;
        const s = sin(max(-PI / 2, min(PI / 2, th)));
        pts.push([cx + s * half, cy + rows[j] + abs(s) * (rows[j] < 0 ? 1.6 : -1.6)]);
      }
      vert.push(pts);
    }
    const seg = (a, b) => {
      const dark = col(WHT, (a[0] + a[1] < cx + cy) ? 1 : 0);
      line(L, a[0], a[1], b[0], b[1], dark, 1);
      line(L, a[0] + 0.45, a[1] + 0.45, b[0] + 0.45, b[1] + 0.45, col(WHT, (a[0] + a[1] < cx + cy) ? 4 : 3), 1);
    };
    for (let j = 1; j < vert.length - 1; j++) for (let k = 0; k + 1 < vert[j].length; k++) seg(vert[j][k], vert[j][k + 1]);
    for (let j = 0; j + 1 < vert.length; j++) {
      const a = vert[j], b = vert[j + 1];
      for (let k = 0; k < max(a.length, b.length); k++) {
        const p = a[min(k, a.length - 1)], q = b[min(k, b.length - 1)];
        seg(p, q);
        if (k + 1 < b.length && k < a.length) seg(a[min(k, a.length - 1)], b[k + 1]);
      }
    }
    ell(L, cx - 8, cy - 9, 3.4, 2.4, (v, x, y, X, Y) => ((X + Y) & 1 ? WHITE : 0), 1);
    ell(L, cx - 8.6, cy - 9.6, 1.6, 1.2, () => WHITE);
  }, false, false);
  const lamp = [3, 1].map((l) => bake((L) => {
    tube(L, 36, 5.4, 36, 6, 1.4, 1.6, steel);
    ell(L, 36, 4.2, 1.9, 1.9, RED, (x, y, nx, ny) => LV(l) - ny * 0.1 - nx * 0.08);
  }));

  function scene(f) {
    const ph = f * TAU / N;
    put(tower); put(dome);
    // 透けて回る皿
    const a = ph * 2, w = max(2, abs(cos(a)) * 10);
    const ox = cx + sin(a) * 3, ox2 = cx + sin(a) * 4.6;
    const X0 = floor((cx - R + O) * Z), X1 = ceil((cx + R + O) * Z);
    for (let Y = floor((cy - 10 + O) * Z); Y <= ceil((cy + 16 + O) * Z); Y++) for (let X = X0; X <= X1; X++) {
      const x = (X + 0.5) / Z - O, y = (Y + 0.5) / Z - O;
      if (hypot(x - cx, y - cy) > R - 0.6) continue;
      const e = hypot((x - ox) / w, (y - cy - 1) / 9.6);
      const inner = hypot((x - ox2) / max(1, w - 2.4), (y - cy - 1) / 6.8);
      let k = -1;
      if (e <= 1) {
        k = e > 0.84 ? (y < cy + 1 ? 0.86 : 0.24) : 0.6 - (y - cy) * 0.02;
        if (inner <= 1) k = (sin(a) > 0 ? 0.3 : 0.46) + (y - cy) * 0.016 + (abs(inner - 0.55) < 0.07 ? 0.16 : 0);
      } else if (abs(x - cx) < 1.1 && y > cy + 8 && y < cy + 15.4) k = x < cx ? 0.42 : 0.2;
      if (k >= 0) fb[Y * size + X] = mix(fb[Y * size + X], tone(DISH, k, X, Y), 0.8);
    }
    fline(ox2, cy + 1, cx + sin(a) * 11, cy - 2, "#3a4a7a", 2);
    bead(cx + sin(a) * 11, cy - 2, 1.1, "#d03434", "#ff9878");
    put(seams);
    put(lamp[f % 16 < 8 ? 0 : 1]);
    if (f % 16 < 8) { dot(33, 4, "#ff9878", 2, 1); dot(38.4, 4, "#ff9878", 2, 1); }
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 8) % 24) / 24, r = 19 + t * 14;
      const c = t < 0.5 ? "#2878e8" : "#80bcf8";
      arc(cx, cy, r, -0.55, 0.55, c, t < 0.6 ? 2 : 1); arc(cx, cy, r, PI - 0.55, PI + 0.55, c, t < 0.6 ? 2 : 1);
      if (t < 0.6) { arc(cx, cy, r + 1.2, -0.3, 0.3, "#a8d4ff"); arc(cx, cy, r + 1.2, PI - 0.3, PI + 0.3, "#a8d4ff"); }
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
return weather_radome_hi;
},
function(){
const kasha_cat_hi = (() => {
  // 炎の車を引く火車　12fps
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

  const FUR = M("#5a2a10", "#8e4a16", "#c87424", "#f0a040", "#ffd084");
  const CRM = M("#a08060", "#c8a884", "#ecd4b0", "#fff0d8", "#fffcf0");
  const FIR = M("#a01c10", "#e03c10", "#ff7a14", "#ffbc24", "#fff494");
  const WOOD = M("#2e140c", "#522814", "#7a4220", "#a46434", "#cc8c52");
  const CLD = M("#140e1e", "#241c34", "#3a304e", "#54486a", "#766a8c");
  const RED = M("#5a0c1a", "#8e1826", "#c42c34", "#ee5044", "#ff8a70");
  const EYE = M("#6a5a00", "#b09a00", "#f0d820", "#fff470", "#ffffd0");
  // 縞のある毛並み
  const fur = (v, x, y, X, Y) => {
    const hair = (h2(X, (Y + (X & 1) * 2) >> 2) - 0.5) * 0.18;
    const stripe = sin(y * 1.5 + sin(x * 0.55) * 2.4 + vn(x * 0.5, y * 0.5) * 2) > 0.86 ? -0.22 : 0;
    return tone(FUR, v + hair + stripe, X, Y);
  };
  const cream = (v, x, y, X, Y) => tone(CRM, v + (h2(X, (Y + (X & 1) * 2) >> 2) - 0.5) * 0.14, X, Y);
  const add = (L, fn, o) => { const c = mk(); fn(c); seal(c, true, o === undefined ? 0.74 : o); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
  const cart = bake((L) => {
    add(L, (c) => poly(c, [[41, 24], [46, 20], [64, 20], [65, 39], [43, 41]], wood(WOOD, 0, 1, 0.16), (x, y) => ((x % 5) < 0.7 ? 0.22 : y < 25 ? 0.7 : 0.5 - (x - 41) * 0.004)));
    add(L, (c) => poly(c, [[38, 24], [45, 16], [64, 16], [66, 22], [46, 22]], metal(RED, 0.3), (x, y) => (((x + y * 0.6) % 4) < 0.8 ? 0.26 : y < 18.6 ? 0.76 : 0.52)));
    line(L, 43, 33, 64.6, 31, col(WOOD, 0), 2);
    for (const x of [46, 52, 58, 63]) ell(L, x, 32.2 - (x - 43) * 0.09, 0.7, 0.7, EYE, 0.55);
    add(L, (c) => tube(c, 24, 45, 45, 40, 1.7, 1.9, wood(WOOD, 1, -0.24, 0.16)));
  }, false, false);
  const rim = bake((L) => {
    area(L, 38, 33, 66, 61, (x, y, X, Y) => {
      const r = hypot(x - 52, y - 47);
      if (r > 13.6 || r < 9.4) return 0;
      const lx = (x - 52) / r, ly = (y - 47) / r, lit = -lx * 0.6 - ly * 0.8;
      const a = atan2(y - 47, x - 52);
      if (r > 12.2) return tone(WOOD, 0.24 + lit * 0.14, X, Y);
      return tone(WOOD, 0.56 + lit * 0.3 + (sin(r * 5 + vn(a * 4, r) * 4) > 0.7 ? -0.14 : 0), X, Y);
    });
  });
  const spokes = bake((L) => {
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; tube(L, 52, 47, 52 + cos(a) * 10, 47 + sin(a) * 10, 1.3, 1.3, WOOD, 0.66); }
    add(L, (c) => ell(c, 52, 47, 3.7, 3.7, metal(RED, 0.5)));
    ell(L, 52, 47, 1.4, 1.4, metal(EYE));
  });
  const cat = bake((L) => {
    add(L, (c) => ell(c, 21, 40, 7.7, 10.2, fur));
    add(L, (c) => ell(c, 18, 41, 4.1, 6.7, cream), 0.4);
    for (const q of [[25, 35], [26, 39], [26, 43]]) chain(L, [[q[0] - 0.4, q[1] - 0.2], [q[0] + 2.2, q[1] + 1]], 0.7, 0.3, fur, 0.14);
  }, false, false);
  const head = bake((L) => {
    add(L, (c) => { poly(c, [[8, 22], [7.8, 10], [10, 11], [17, 17]], fur, 0.56); poly(c, [[21, 17], [28, 11.6], [30, 11], [29, 23]], fur, 0.46); });
    poly(L, [[9.8, 19], [9.6, 13.4], [14.4, 18]], RED, 0.72); poly(L, [[23.6, 18], [28.2, 14], [27.2, 20]], RED, 0.6);
    add(L, (c) => ell(c, 19, 26, 12.2, 10.2, fur));
    add(L, (c) => { ell(c, 14.6, 31, 4.6, 3.8, cream); ell(c, 20, 31, 4.6, 3.8, cream); ell(c, 17, 33, 4, 2.6, cream); }, 0.3);
    for (const q of [[[19, 16], [19, 20.4]], [[15.6, 17], [16.4, 19.6]], [[22.4, 17], [21.8, 19.6]]]) chain(L, q, 0.8, 0.3, fur, 0.12);
    for (const s of [-1, 1]) chain(L, [[19 + s * 11.6, 25], [19 + s * 8.6, 26.4]], 0.6, 0.3, fur, 0.14);
    for (const ex of [13, 22]) {
      add(L, (c) => ell(c, ex, 25, 2.8, 2.6, EYE, (x, y, nx, ny) => 0.62 + ny * 0.24), 0.8);
      ell(L, ex, 25, 0.7, 2.2, () => INK);
      ell(L, ex - 1, 24, 0.6, 0.6, () => WHITE);
      line(L, ex - 3.2, 22, ex + 2.8, ex < 17 ? 23 : 21.4, col(FUR, 0), 2);
    }
    ell(L, 17.2, 29.2, 1.4, 1, RED, 0.66);
    line(L, 17.2, 30, 17.2, 31.6, col(FUR, 0), 1);
    chain(L, [[13, 31.2], [16, 33.2], [17.2, 31.8], [18.4, 33.2], [21.4, 31.2]], 0.5, 0.5, () => INK);
    for (const x of [14.4, 20]) poly(L, [[x - 0.8, 32], [x + 0.9, 32.2], [x, 35]], CRM, 0.95);
    for (const s of [[11, 30, 5, 28], [11, 31.6, 5, 33], [23, 30.4, 32, 29], [23, 32, 30, 33.6]]) line(L, s[0], s[1], s[2], s[3], col(WOOD, 4), 1);
    for (const x of [12.6, 13.6, 21, 22]) line(L, x, 30.2, x, 30.2, col(FUR, 1), 1);
  }, false, false);
  const paw = bake((L) => {
    add(L, (c) => chain(c, [[23, 37], [29, 43], [27, 45]], 3.1, 2.5, fur));
    add(L, (c) => ell(c, 27, 45, 3.1, 2.9, cream), 0.5);
    for (const x of [25.8, 27.4, 29]) line(L, x, 46, x - 0.3, 47.6, col(CRM, 0), 1);
  }, false, false);

  function flame(x, y, r, k, ph) {
    const s = sin(ph * 4 + k);
    part((L) => {
      poly(L, [[x - r, y], [x - r * 0.4, y - r * 0.9], [x + r * 0.2, y - r * 1.1], [x + r * 0.6, y - r * 1.9 - s * 2], [x + r * 0.7, y - r * 0.9], [x + r * 1.8 + s, y - r * 0.7], [x + r * 1.1, y - r * 0.1], [x + r, y + r * 0.5]], (v, px, py, X, Y) => tone(FIR, v + (vn(px * 1.1 - ph * 5, py * 1.1 + ph * 8) - 0.5) * 0.24, X, Y), 0.34);
      ell(L, x, y, r, r * 0.9, FIR, (px, py, nx, ny) => 0.66 - hypot(nx, ny) * 0.24);
      ell(L, x - r * 0.1, y + r * 0.05, r * 0.55, r * 0.55, FIR, (px, py, nx, ny) => 0.98 - hypot(nx, ny) * 0.24);
    }, false, 0.3);
  }
  function scene(f) {
    const ph = f * TAU / N;
    const b = sin(ph * 2) * 1.5;
    part((L) => {
      for (let i = 0; i < 9; i++) {
        const x = 10 + ((i * 6 + f * 1.125) % 54), s = sin((x - 8) / 58 * PI), y = 62 - (i % 3) * 2 + b * 0.5;
        ell(L, x, y, 2 + s * 6, 1.5 + s * 3.5, (v, px, py, X, Y) => tone(CLD, v + (sin(hypot(px - x, py - y) * 2.4 + atan2(py - y, px - x) * 2) > 0.75 ? 0.14 : 0), X, Y));
      }
    });
    const wy = 47 + b;
    put(cart, 0, b);
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + ph * 2;
      flame(52 + cos(a) * 12, wy + sin(a) * 12, 2.8 + (i % 3) * 0.4, i * 1.7, ph);
    }
    put(rim, 0, b);
    rot(spokes, -ph * 3, 52, 47, 0, b);
    for (let i = 3; i >= 0; i--) flame(27 + i * 3.5, 40 + b - i * 6 + sin(ph * 3 - i) * 2, 4.2 - i * 0.6, i, ph);
    const s = sin(ph * 3) * 4;
    part((L) => chain(L, [[21, 45 + b], [28 + s, 50 + b], [31 + s, 56 + b]], 3.5, 2.7, fur, 0.3));
    put(cat, 0, b);
    part((L) => chain(L, [[20, 46 + b], [14 - s, 51 + b], [12 - s, 57 + b]], 4.1, 2.9, fur));
    part((L) => {
      ell(L, 11 - s, 58 + b, 3.7, 2.5, cream);
      for (const k of [-1.6, 0, 1.6]) line(L, 11 - s + k - 0.6, 59 + b, 11 - s + k - 0.6, 60.2 + b, col(CRM, 0), 1);
    });
    put(head, 0, b);
    put(paw, 0, b);
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 24) / 24;
      bead(34 + i * 5 + t * 6, 12 + (i % 3) * 3 - t * 6, 0.95 - t * 0.4, t < 0.5 ? "#ffbc24" : "#e03c10", "#fff494");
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
return kasha_cat_hi;
},
function(){
const optician_hi = (() => {
  // 眼鏡調整の職人　12fps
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

  const SKIN = M("#8a4a34", "#bc7450", "#eaa878", "#ffd0a4", "#ffead0");
  const HAIR = M("#2a1a14", "#48301e", "#6c4a2c", "#926a40", "#bc925c");
  const VEST = M("#34363e", "#50535e", "#727682", "#9a9eaa", "#c4c8d2");
  const SHRT = M("#7a86a8", "#a8b4d0", "#d2dcf0", "#eef4ff", "#ffffff");
  const FRM = M("#5a2a10", "#8a4818", "#c07024", "#e8a040", "#ffd888");
  const LNS = M("#3a80a8", "#62b0d0", "#98dcee", "#ccf4fc", "#ffffff");
  const TOOL = M("#14502e", "#1e7844", "#30a860", "#64d088", "#b0f4c4");
  const TIE = M("#4a0c2a", "#701a40", "#9c2c58", "#c84a74", "#f07c9c");
  const DESK = M("#3e2010", "#68381a", "#94562a", "#bc7c40", "#e4aa68");
  const shirt = cloth(SHRT, 0.05), vest = cloth(VEST, 0.08), gold = metal(FRM), steel = metal(VEST, 0.9);
  const hairP = (v, x, y, X, Y) => tone(HAIR, v + (sin((x - 36) * 2.6 - y * 1.1 + vn(x * 0.5, y * 0.5) * 4) > 0.62 ? 0.16 : -0.03), X, Y);
  const add = (L, fn, o) => { const c = mk(); fn(c); seal(c, true, o === undefined ? 0.74 : o); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
  const torso = bake((L) => {
    add(L, (c) => poly(c, [[19, 40], [28, 35], [44, 35], [53, 40], [56, 62], [16, 62]], shirt, (x, y) => 0.72 - (x - 16) * 0.006));
    add(L, (c) => poly(c, [[23, 38], [30, 36], [36, 48], [42, 36], [49, 38], [51, 62], [21, 62]], vest, (x, y) => (x < 29 ? 0.66 : x > 44 ? 0.34 : 0.5) - (y - 36) * 0.003), 0.6);
    line(L, 29.6, 36.4, 35.6, 47.6, col(VEST, 4), 1); line(L, 42.4, 36.4, 36.4, 47.6, col(VEST, 3), 1);
    add(L, (c) => poly(c, [[34, 40], [38, 40], [37, 43], [39, 50], [36, 53], [33, 50], [35, 43]], (v, x, y, X, Y) => tone(TIE, v + ((x + y) % 3 < 0.7 ? 0.14 : 0), X, Y), 0.52), 0.6);
    add(L, (c) => { poly(c, [[29, 35], [36, 39.6], [33, 42]], shirt, 0.86); poly(c, [[43, 35], [36, 39.6], [39, 42]], shirt, 0.76); }, 0.5);
    line(L, 36, 53.6, 36, 61, col(VEST, 0), 1);
    for (const y of [56, 60]) ell(L, 37.4, y, 0.9, 0.9, gold);
    for (const s of [-1, 1]) { line(L, 36 + s * 6, 55, 36 + s * 11.4, 54, col(VEST, 0), 1); line(L, 36 + s * 6, 55.8, 36 + s * 11.4, 54.8, col(VEST, 3), 1); }
  }, false, false);
  const head = bake((L) => {
    add(L, (c) => tube(c, 36, 30, 36, 35, 3.6, 4, SKIN, 0.44));
    add(L, (c) => { ell(c, 23.6, 25, 2.2, 2.8, SKIN); ell(c, 48.4, 25, 2.2, 2.8, SKIN); });
    add(L, (c) => ell(c, 36, 23, 12.6, 12.6, SKIN, (x, y, nx, ny) => 0.22 + lt(nx * 0.8, ny * 0.7, sqrt(max(0, 1 - nx * nx * 0.64 - ny * ny * 0.49))) * 0.62));
    add(L, (c) => {
      poly(c, [[23, 24], [22.6, 14], [25.4, 10.4], [30, 8], [36, 7.4], [42, 8], [46.6, 10.4], [49.4, 14], [50, 24], [48, 22], [46, 19], [43, 15], [39, 17], [34, 17], [31, 16], [27, 17], [25, 22]], hairP, (x, y) => 0.68 - (y - 8) * 0.02 - (x - 23) * 0.005);
      ell(c, 38, 12, 9.2, 5.2, hairP);
    }, 0.66);
    ell(L, 36.2, 28, 1.4, 1.7, SKIN, (x, y, nx, ny) => 0.56 - nx * 0.26 - ny * 0.1);
    chain(L, [[33.4, 30.8], [35, 31.7], [37.4, 31.6], [38.8, 30.6]], 0.45, 0.45, SKIN, 0.1);
    for (const x of [27.4, 45.4]) ell(L, x, 29, 1.8, 1, TIE, 0.9);
    chain(L, [[27.6, 19.2], [30.4, 18.2], [33.4, 19]], 0.55, 0.55, HAIR, 0.3);
    chain(L, [[38.8, 19], [41.8, 18.2], [44.6, 19.2]], 0.55, 0.55, HAIR, 0.3);
    for (const ex of [31, 42]) {
      add(L, (c) => ell(c, ex, 24, 4.6, 4.4, gold), 0.66);
      ell(L, ex, 24, 3.5, 3.3, LNS, (x, y, nx, ny) => 0.7 + ny * 0.12 + ((nx - ny) % 1.1 < -0.7 ? 0.2 : 0));
      ell(L, ex, 24.6, 1.1, 1.5, () => INK);
      ell(L, ex - 0.4, 23.8, 0.45, 0.45, () => WHITE);
      line(L, ex - 2.6, 22.6, ex - 1, 21.4, WHITE, 1);
    }
    chain(L, [[35.4, 23.2], [36.5, 22.6], [37.6, 23.2]], 0.55, 0.55, gold);
    line(L, 26.4, 23.4, 24, 23, col(FRM, 2), 2); line(L, 46.6, 23.4, 48.6, 23, col(FRM, 2), 2);
  }, false, false);
  const desk = bake((L) => {
    add(L, (c) => rect(c, 6, 61, 61, 6, wood(DESK, 1, 0, 0.18), (x, y) => (y < 62.8 ? 0.72 : 0.36)));
    line(L, 6.4, 63.2, 66.6, 63.2, col(DESK, 4), 1);
    for (const x of [17, 34, 51]) line(L, x, 63.6, x, 66.8, col(DESK, 0), 1);
    add(L, (c) => poly(c, [[52, 56], [63, 56], [62, 61], [53, 61]], metal(LNS, 0.3), (x) => 0.46 - (x - 52) * 0.012));
    line(L, 52, 56, 63, 56, col(LNS, 4), 2);
    add(L, (c) => { tube(c, 55, 58, 55.4, 53, 1, 1, gold); tube(c, 59, 58, 60, 52, 1.1, 1.1, metal(TOOL)); tube(c, 57, 58, 57, 54.6, 0.6, 0.6, steel); }, 0.6);
    line(L, 54, 59, 61, 59, col(LNS, 4), 1);
  }, false, false);
  const glasses = bake((L) => {
    const gx = 30, gy = 49;
    add(L, (c) => { ell(c, gx - 7, gy, 6.1, 5.6, gold); ell(c, gx + 7, gy, 6.1, 5.6, gold); tube(c, gx - 2, gy - 1, gx + 2, gy - 1, 1.1, 1.1, gold); });
    for (const s of [-7, 7]) {
      ell(L, gx + s, gy, 4.6, 4.1, LNS, (x, y, nx, ny) => 0.56 + ny * 0.18 + ((nx + ny + 3) % 1.3 < 0.3 ? 0.26 : 0));
      line(L, gx + s - 3, gy - 0.8, gx + s - 1, gy - 2.8, WHITE, 2);
      line(L, gx + s + 1.4, gy + 2.6, gx + s + 2.8, gy + 1.2, col(LNS, 4), 1);
    }
    add(L, (c) => chain(c, [[gx + 12, gy - 1], [gx + 16, gy - 4], [gx + 17, gy - 1]], 1.05, 1.05, gold));
    ell(L, gx + 12.4, gy - 1.4, 0.7, 0.7, steel);
  }, false, false);
  const hand = bake((L) => {
    ell(L, 36, 36, 3.6, 3.4, SKIN);
    line(L, 33.8, 35.4, 36.6, 34.6, col(SKIN, 1), 1); line(L, 34, 37, 36.8, 36.6, col(SKIN, 1), 1);
  });

  function scene(f) {
    const ph = f * TAU / N;
    const lift = f < 26 ? 0 : f < 32 ? (f - 25) / 7 : f < 42 ? 1 : (48 - f) / 6;
    const twist = f < 26 ? sin(f * TAU / 6.5) : 0;
    const breathe = sin(ph * 2) * 0.6;
    put(torso);
    put(head, 0, breathe - lift);
    put(desk);
    const gx = 30 - lift * 9, gy = 49 - lift * 22;
    part((L) => chain(L, [[23, 42], [13 - lift, 53 - lift * 8], [gx - 12, gy + 2]], 4.7, 3.1, shirt));
    put(glasses, gx - 30, gy - 49);
    put(hand, gx - 12 - 36, gy + 2 - 36);
    const hx = 55 - lift, hyy = 46 + twist + lift * 10;
    part((L) => chain(L, [[49, 42], [60, 52], [hx, hyy + 1]], 4.7, 3.1, shirt));
    if (lift < 0.3) {
      part((L) => tube(L, gx + 17, gy - 2, hx - 6, hyy - 1, 0.8, 0.8, steel));
      part((L) => tube(L, hx - 6, hyy - 1, hx + 3, hyy - 3 + twist, 2.3, 2.3, metal(TOOL, 0.6)));
      fline(hx - 3 + twist * 2, hyy - 3.6, hx - 3 + twist * 2, hyy - 0.6, "#14502e", 1);
      fline(hx - 1 + twist * 2, hyy - 3.8, hx - 1 + twist * 2, hyy - 1, "#b0f4c4", 1);
      if (f < 26 && f % 7 < 3) spark(gx + 17, gy - 6, 2.2);
    } else {
      part((L) => tube(L, hx - 1, hyy - 2, hx + 2, hyy - 10, 2.1, 2.1, metal(TOOL, 0.6)));
      fline(hx + 2, hyy - 12, hx + 3, hyy - 15, "#c4c8d2", 2);
    }
    put(hand, hx - 36, hyy - 36);
    if (lift >= 1) {
      const s = f - 32;
      spark(gx - 9, gy - 3, max(1, 4 - abs(s % 8 - 3)));
      for (let k = 0; k < 4; k++) fline(6 + k * 4, 7, 8 + k * 4, 11 + (k % 2), "#f0c040", 2);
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
return optician_hi;
},
function(){
const passport_book_hi = (() => {
  // 旅券の冊子　12fps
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

  const NAVY = M("#0c1030", "#182050", "#263278", "#3a4a9c", "#6478c4");
  const GOLD = M("#8a5a0a", "#c08814", "#eeb828", "#ffdc50", "#fff4a0");
  const PAGE = M("#a89878", "#d0c0a0", "#f0e4c8", "#fdf6e4", "#ffffff");
  const INKS = [M("#7a1424", "#a81c30", "#d82c40", "#f05060", "#ff8c94"), M("#10507a", "#1874a8", "#249cd4", "#50c0ec", "#98e0ff"), M("#14602a", "#1e8838", "#2cb048", "#58d068", "#98f0a0"), M("#4a1e7a", "#6c2ca8", "#9040d4", "#b468ec", "#d8a0ff"), M("#8a4200", "#c06000", "#f08408", "#ffa830", "#ffd070")];
  // 型押しの革
  const leather = (v, x, y, X, Y) => tone(NAVY, v + (vn(x * 1.4, y * 1.4) - 0.5) * 0.14 + (vn(x * 3, y * 3) > 0.72 ? 0.05 : 0), X, Y);
  // 地紋の入った頁
  const paper = (v, x, y, X, Y) => {
    const g = sin(x * 1.1 + sin(y * 0.55) * 2.2) + sin(y * 1.4 - x * 0.35);
    return tone(PAGE, v + (abs(g) < 0.14 ? -0.11 : 0) + (h2(X, Y) > 0.96 ? -0.07 : 0), X, Y);
  };
  const add = (L, fn, o) => { const c = mk(); fn(c); seal(c, true, o === undefined ? 0.74 : o); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
  function emblem(L, cx, cy, w) {
    const k = w / 30, gold = metal(GOLD);
    for (let i = 0; i < 36; i++) {
      const a = i * TAU / 36;
      ell(L, cx + cos(a) * 9.4 * k, cy + sin(a) * 9.4, max(0.45, 0.75 * k), 0.75, gold, sin(a) < 0 ? 0.74 : 0.56);
    }
    ell(L, cx, cy, 4.7 * k, 4.7, gold);
    ell(L, cx, cy, 2.3 * k, 2.3, GOLD, 0.34);
    ell(L, cx, cy, 1.4 * k, 1.4, gold);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      line(L, cx + cos(a) * 5.6 * k, cy + sin(a) * 5.6, cx + cos(a) * 7.6 * k, cy + sin(a) * 7.6, col(GOLD, 3), w > 20 ? 2 : 1);
    }
    for (const y of [cy + 14, cy + 17]) line(L, cx - 8 * k + (y - cy - 14) * k, y, cx + 8 * k - (y - cy - 14) * k, y, col(GOLD, 2), 2);
    line(L, cx - 9 * k, cy - 15, cx + 9 * k, cy - 15, col(GOLD, 3), 2);
    line(L, cx - 6 * k, cy - 13, cx + 6 * k, cy - 13, col(GOLD, 1), 1);
  }
  const closed = bake((L) => {
    add(L, (c) => rect(c, 19, 13, 37, 51, leather, 0.26));
    add(L, (c) => rect(c, 20, 14, 34, 48, PAGE, (x, y) => 0.66), 0.5);
    for (let y = 61; y >= 58; y -= 1.3) line(L, 22, y, 53.6, y, col(PAGE, 0), 1);
    for (let x = 53.6; x > 53; x -= 0.45) line(L, x, 15, x, 61, col(PAGE, 1), 1);
    add(L, (c) => rect(c, 17, 11, 36, 50, leather, (x, y) => (x < 19.6 ? 0.28 : x < 20.6 ? 0.14 : 0.66 - ((x - 17) + (y - 11)) * 0.0044)));
    emblem(L, 36.5, 33, 30);
    for (let y = 14; y < 58; y += 1.8) { line(L, 50.4, y, 50.4, y + 0.8, col(NAVY, 4), 1); }
  }, false, false);
  const pageBase = bake((L) => {
    add(L, (c) => rect(c, 35, 13, 33, 50, leather, 0.42));
    add(L, (c) => rect(c, 36, 14, 29, 47, paper, (x) => (x < 39 ? 0.34 : x < 41 ? 0.52 : 0.72)));
    add(L, (c) => rect(c, 4, 13, 33, 50, leather, 0.42));
    add(L, (c) => rect(c, 7, 14, 29, 47, paper, (x) => (x > 32 ? 0.34 : x > 30 ? 0.52 : 0.72)));
    for (let y = 20; y <= 26; y += 3) line(L, 10, y, 20, y, col(PAGE, 1), 2);
    add(L, (c) => rect(c, 23, 18, 9, 11, PAGE, 0.3), 0.5);
    ell(L, 27.5, 22.2, 2.4, 2.5, NAVY, 0.56);
    ell(L, 27.5, 29, 3.8, 3.4, NAVY, (x, y) => (y < 28.9 ? 0.42 : -1));
    ell(L, 27.5, 28.2, 3.4, 2.4, NAVY, 0.42);
    for (let y = 56; y <= 58.6; y += 1.8) for (let x = 10; x < 31; x += 1.5) if (h2(x * 3, y) > 0.2) line(L, x, y, x + 0.6, y, col(PAGE, 0), 1);
    line(L, 36, 14, 36, 61, col(PAGE, 0), 1);
  }, false, false);
  function stamp(sx, sy, r, ink, t) {
    const c = col(ink, 2), dk = col(ink, 1);
    for (let i = 0; i < 90; i++) {
      const a = i * TAU / 90;
      if (h2(i, sx) > 0.04) dot(sx + cos(a) * r - 0.3, sy + sin(a) * r - 0.3, c, 2);
      if (i % 2 === 0) dot(sx + cos(a) * (r - 1.5), sy + sin(a) * (r - 1.5), dk, 1);
    }
    bead(sx, sy - r * 0.08, r * 0.27, "#ffffff");
    const k = INKS.indexOf(ink);
    for (let y = -r * 0.3; y <= r * 0.3; y += 0.45) for (let x = -r * 0.3; x <= r * 0.3; x += 0.45) {
      const d = hypot(x, y) / (r * 0.3);
      if (d <= 1 && (k !== 1 || d < 0.5 || d > 0.75) && (k !== 3 || abs(x) + abs(y) < r * 0.3)) dot(sx + x, sy - r * 0.08 + y, c, 1);
    }
    fline(sx - r * 0.62, sy + r * 0.45, sx + r * 0.62, sy + r * 0.45, "#5a4a5a", 1);
    for (let x = -r * 0.45; x <= r * 0.45; x += 1.2) dot(sx + x, sy + r * 0.62, dk, 1);
    for (let x = -r * 0.3; x <= r * 0.3; x += 1.3) dot(sx + x, sy - r * 0.62, dk, 2, 1);
    if (t < 3) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.4; fline(sx + cos(a) * (r + 1.4 + t), sy + sin(a) * (r + 1.4 + t), sx + cos(a) * (r + 2.6 + t), sy + sin(a) * (r + 2.6 + t), "#f0c040", 2); }
  }

  function scene(f) {
    const o = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : f < 42 ? 1 : max(0, (47 - f) / 6);
    const bob = f < 6 || f >= 47 ? sin(f * TAU / 8) : 0;
    if (o === 0) {
      put(closed, 0, bob);
      const s = f % 48;
      if (s < 6) spark(46, 18 + s, max(1, 3 - abs(s - 2)), "#fff4a0");
      return;
    }
    if (o >= 1) {
      put(pageBase);
      for (const s of [[16, 39, 15, 0, 6], [49, 24, 19, 1, 7], [27, 51, 23, 2, 6], [55, 45, 27, 3, 6], [43, 51, 31, 4, 5]]) {
        const t = f - s[2];
        if (t >= 0) stamp(s[0], s[1], s[4] * (t === 0 ? 1.4 : t === 1 ? 1.15 : 1), INKS[s[3]], t);
      }
      return;
    }
    const c = cos(o * PI), spine = 19 + 17 * o;
    part((L) => rect(L, spine - 1, 13, 33, 50, leather, 0.42));
    part((L) => rect(L, spine, 14, 29, 47, paper, (x) => (x < spine + 3 ? 0.34 : x < spine + 5 ? 0.52 : 0.72)));
    if (c < 0) {
      const lw = -c * 30;
      part((L) => rect(L, spine - lw - 3, 13, lw + 3, 50, leather, 0.42));
      part((L) => rect(L, spine - lw, 14, lw, 47, paper, (x) => (x > spine - 4 ? 0.34 : x > spine - 6 ? 0.52 : 0.72)));
    } else {
      const cw = c * 30, sk = (1 - c) * 4;
      part((L) => {
        poly(L, [[spine, 13], [spine + cw + 1, 13 - sk], [spine + cw + 1, 63 - sk], [spine, 63]], leather, (x, y) => 0.66 - ((x - spine) + (y - 13)) * 0.0044);
        if (cw > 20) emblem(L, spine + cw / 2, 33 - sk / 2, cw);
      });
    }
    fline(spine, 14, spine, 61, "#a89878", 1);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return passport_book_hi;
},
function(){
const mud_splat_hi = (() => {
  // べちゃりと泥はね　12fps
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

  const MUD = M("#2e1a0c", "#4c2e16", "#714622", "#976434", "#c08c54");
  const WET = M("#5a3a1c", "#80542a", "#a8743e", "#d0a060", "#fff0c8");
  const cx = 36, cy = 37;
  const mud = (v, x, y, X, Y) => tone(MUD, v + (fbm(x * 0.5, y * 0.5) - 0.5) * 0.2 + (h2(X >> 1, Y >> 1) > 0.93 ? -0.14 : 0), X, Y);
  const spikes = [[-2.75, 27, 3.6], [-2.2, 25, 3], [-1.62, 28, 3.8], [-1.05, 24, 3], [-0.45, 28, 3.6], [0.15, 22, 2.8], [3.35, 24, 2.8], [0.75, 17, 2.6], [2.35, 18, 2.6]];
  // 王冠形の飛沫（最大の形を作っておき拡大縮小する）
  const crown = bake((L) => {
    for (const s of spikes) {
      const len = s[1] * 0.95, x = cx + cos(s[0]) * len, y = cy + sin(s[0]) * len;
      chain(L, [[cx + cos(s[0]) * 7, cy + sin(s[0]) * 6], [cx + cos(s[0]) * len * 0.6, cy + sin(s[0]) * len * 0.6], [x, y]], s[2] + 1.5, 1.2, mud);
      ell(L, x, y, s[2], s[2], mud);
    }
    ell(L, cx, cy, 17, 15, mud, (x, y, nx, ny) => 0.5 - ny * 0.18 - nx * 0.12);
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.3; ell(L, cx + cos(a) * 14, cy + sin(a) * 12, 4.6, 4.6, mud); }
  }, false, false);
  const core = bake((L) => {
    ell(L, cx - 1, cy - 1, 9.2, 7.7, mud);
    for (const q of [[-7, -7, 1.6], [-8.4, -4.4, 0.8], [-4.6, -8.6, 0.8], [3.4, 2.4, 0.9], [-14, 3, 1], [8, -11, 1.1], [12.4, 6, 0.8]]) {
      ell(L, cx + q[0], cy + q[1], q[2] * 1.3, q[2], WET, 0.66);
      ell(L, cx + q[0] - 0.4, cy + q[1] - 0.3, q[2] * 0.6, q[2] * 0.5, WET, 0.96);
    }
  }, false, false);
  const tmp = mk();
  function scaled(src, k, dx, dy) {
    const ox = (cx + O) * Z, oy = (cy + O) * Z, ty = dy * Z;
    const x0 = floor(ox + (src.x0 - ox) * k), x1 = ceil(ox + (src.x1 + 1 - ox) * k);
    const y0 = floor(oy + ty + (src.y0 - oy) * k), y1 = ceil(oy + ty + (src.y1 + 1 - oy) * k);
    for (let Y = max(2, y0); Y <= min(size - 3, y1); Y++) for (let X = max(2, x0); X <= min(size - 3, x1); X++) {
      const sx = floor(ox + (X + 0.5 - ox) / k), sy = floor(oy + (Y + 0.5 - oy - ty) / k);
      if (sx < src.x0 || sx > src.x1 || sy < src.y0 || sy > src.y1) continue;
      const c = src.d[sy * size + sx];
      if (c) plot(tmp, X, Y, c);
    }
  }
  function blob(x, y, r) {
    part((L) => ell(L, x, y, r, r, mud));
    if (r > 1.9) bead(x - r * 0.42, y - r * 0.46, r * 0.22, "#d0a060", "#fff0c8");
  }
  function scene(f) {
    if (f < 6) {
      const t = f / 6, x = 12 + t * 24, y = 58 - t * 21, r = 6 + t * 3;
      part((L) => chain(L, [[x - 9, y + 8], [x - 6, y + 6], [x - 4, y + 4], [x, y]], 1, r * 0.8, mud));
      blob(x, y, r);
      for (let k = 0; k < 4; k++) fline(x - 14 + k * 3, y + 4 + k * 3, x - 10 + k * 3, y + 1 + k * 3, "#8a6a50", 2);
      for (const q of [[52, 20], [58, 30], [46, 14]]) blob(q[0], q[1] + f, 2.2);
      bead(x - 11, y + 11, 1.4, "#714622", "#c08c54"); bead(x - 6, y + 10, 0.9, "#714622");
      return;
    }
    const t = f - 6;
    const grow = min(1, (t + 1) / 5);
    const fall = max(0, t - 10);
    const shrink = t < 30 ? 1 : max(0, 1 - (t - 30) / 11);
    const g2 = grow * (0.35 + 0.65 * shrink);
    if (shrink > 0) {
      wipe(tmp);
      scaled(crown, g2, 0, min(5, fall * 0.2) * 0.5);
      seal(tmp);
      put(tmp);
      wipe(tmp);
      scaled(core, g2, 0, 0);
      seal(tmp, true, 0.5);
      put(tmp);
    }
    for (const d of [[-10, 0, 1], [1, 3, 1.35], [11, 6, 0.85]]) {
      const u = t - d[1] - 3;
      if (u < 0 || shrink <= 0.15) continue;
      const len = min(19, u * 0.8 * d[2]) * (0.4 + 0.6 * shrink);
      const x = cx + d[0], y0 = cy + 9 * g2, y1 = min(64, y0 + len), rr = 2.8 * (0.5 + 0.5 * shrink);
      part((L) => { chain(L, [[x, y0], [x, (y0 + y1) / 2], [x, y1]], 2.4, 1.3, mud); ell(L, x, y1, rr, rr * 1.1, mud); });
      fline(x - 0.9, y0 + 1, x - 0.7, y0 + len * 0.55, "#d0a060", 1);
      bead(x - rr * 0.38, y1 - rr * 0.4, rr * 0.22, "#fff0c8");
    }
    const dots = [[-2.5, 30], [-1.9, 29], [-1.3, 31], [-0.7, 30], [0, 29], [3.0, 30], [0.5, 27], [2.6, 27]];
    dots.forEach((s, i) => {
      const len = s[1] * 0.95 * min(1, 0.4 + t / 8);
      const x = cx + cos(s[0]) * len, y = cy + sin(s[0]) * len + fall * fall * 0.02 * (1 + i % 3);
      if (y < 64 && t < 34 - i) {
        blob(x, y, 1.4 + (i % 2) * 0.8);
        bead(x + cos(s[0] + 0.3) * 3.4, y + sin(s[0] + 0.3) * 3.4, 0.55, "#714622");
      }
    });
    if (t < 4) for (let i = 0; i < 12; i++) { const a = i * TAU / 12; fline(cx + cos(a) * (22 + t * 2), cy + sin(a) * (22 + t * 2), cx + cos(a) * (25 + t * 2), cy + sin(a) * (25 + t * 2), "#c89050", 2); }
    if (t >= 34) { const k = t - 34; blob(cx - 24 + k * 3 - 2, cy + 23 - k * 1.5, 1.5 + k * 0.5); }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mud_splat_hi;
},
function(){
const mammatus_cloud_hi = (() => {
  // こぶが垂れる乳房雲　12fps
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

  const SKY = M("#6a2c4a", "#a84a50", "#e07848", "#fca858", "#ffe0a0");
  const TOP = M("#4a2448", "#6e3458", "#9c4c5e", "#cc7462", "#f4a478");
  const puffs = [[19, 22, 14, 11], [36, 17, 17, 12], [53, 22, 14, 11], [11, 28, 8, 7], [61, 28, 8, 7]];
  const top = bake((L) => {
    const paint = (v, x, y, X, Y) => tone(TOP, v + (fbm(x * 0.28, y * 0.34) - 0.5) * 0.34, X, Y);
    rect(L, 8, 24, 57, 10, paint, (x, y) => 0.48 - (y - 24) * 0.012);
    for (const p of puffs) ell(L, p[0], p[1], p[2], p[3], paint, (x, y, nx, ny) => 0.46 - ny * 0.26 - nx * 0.14);
    for (const q of [[28, 12, 8], [46, 15, 7], [15, 19, 6], [56, 21, 5], [36, 22, 9]]) {
      for (let a = -2.7; a < -0.9; a += 0.03) {
        const x = q[0] + cos(a) * q[2], y = q[1] + 7 + sin(a) * q[2] + sin(a * 9) * 0.3;
        line(L, x, y, x, y, col(TOP, 4), a > -2.2 && a < -1.4 ? 2 : 1);
      }
    }
  }, false);
  const belt = bake((L) => {
    ell(L, 36, 33, 31.4, 7.2, (v, x, y, X, Y) => tone(TOP, v + (fbm(x * 0.2, y * 0.5) - 0.5) * 0.3, X, Y), (x, y) => (y < 31 ? 0.46 : 0.3 + max(0, y - 36) * 0.03));
  }, false, 0.6);
  // 垂れ下がるこぶ
  const lobe = (x, y, r, lift) => bake((L) => {
    const ry = r * 1.06;
    ell(L, x, y, r, ry, (v, px, py, X, Y) => tone(SKY, v + (fbm(px * 0.6, py * 0.6) - 0.5) * 0.16, X, Y), (px, py, nx, ny) => {
      const d = hypot(nx, ny);
      let k = ny < -0.55 ? 0.14 + (ny + 1) * 0.1 : ny < 0 ? 0.3 + (ny + 0.55) * 0.3 : 0.48 + ny * 0.34;
      k += -nx * 0.14 + (1 - d * d) * 0.12;
      if (d > 0.8 && ny > 0.35) k += 0.12;
      return k + lift * 0.14;
    });
  }, false, 0.52);
  const lobes = [];
  const layout = [
    [[13, 36, 6], [24, 38, 6.5], [37, 37, 6], [49, 39, 6.5], [60, 36, 5.5]],
    [[18, 44, 7], [31, 47, 8], [45, 45, 7.5], [56, 43, 6]],
    [[10, 42, 4.5], [24, 54, 5], [39, 55, 6], [52, 52, 5], [63, 40, 4]]
  ];
  [[1.6, -1], [0, 0], [3.1, 0]].forEach((o, row) => {
    for (const q of layout[row]) lobes.push({ L: lobe(q[0], q[1], q[2], o[1]), x: q[0], k: o[0] });
  });

  function scene(f) {
    const ph = f * TAU / N;
    put(top); put(belt);
    for (const o of lobes) put(o.L, 0, sin(ph * 2 - o.x * 0.14 + o.k) * 1.6);
    for (let i = 0; i < 3; i++) {
      const x = 8 + ((f * 1.15 + i * 19) % 52);
      fline(x, 63 + i * 1.6, x + 6, 63 + i * 1.6, i === 1 ? "#ffd080" : "#f09058", 2);
      fline(x + 7, 63 + i * 1.6, x + 9, 63 + i * 1.6, "#f09058", 1);
    }
    if (f % 24 < 7) spark(63, 14, max(1, 3 - abs(f % 24 - 3)), "#ffc878");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((frame % N) + N) % N);
    data.set(fb);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mammatus_cloud_hi;
},
function(){
const crucible_heating_hi = (() => {
  // 素焼きるつぼの加熱　12fps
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

  const WHT = M("#8a7c78", "#b8a8a0", "#e0d4c8", "#f6efe4", "#ffffff");
  const HOT = M("#8a1408", "#c82808", "#ff4810", "#ff8424", "#ffd060");
  const CLAY = M("#5a2a1a", "#8a442a", "#b8643c", "#da8a58", "#f4b888");
  const IRON = M("#16161e", "#2a2a36", "#444454", "#666678", "#9a9aae");
  const FLM = M("#14247a", "#2040c0", "#3078f0", "#60c0ff", "#d8faff");
  const BRS = M("#6a4a0a", "#9a7014", "#cc9c24", "#ecc448", "#fff098");
  const iron = metal(IRON), brass = metal(BRS);
  // 素焼きの細かな気孔
  const bisque = (v, x, y, X, Y) => tone(WHT, v + (vn(x * 1.5, y * 1.5) - 0.5) * 0.1 - (h2(X, Y) > 0.95 ? 0.16 : 0), X, Y);
  const add = (L, fn, o) => { const c = mk(); fn(c); seal(c, true, o === undefined ? 0.74 : o); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
  const stand = bake((L) => {
    add(L, (c) => { tube(c, 17, 41, 11, 65, 2.1, 2.3, iron); tube(c, 55, 41, 61, 65, 2.1, 2.3, iron); });
    add(L, (c) => tube(c, 36, 55, 36, 63, 3.5, 3.5, brass));
    add(L, (c) => ell(c, 36, 64, 12.2, 3.1, iron, (x, y, nx, ny) => 0.46 - ny * 0.24 - nx * 0.2));
    add(L, (c) => tube(c, 40, 59, 50, 62, 1.3, 1.3, (v, x, y, X, Y) => tone(CLAY, v + (sin(x * 5) > 0.5 ? -0.16 : 0.04), X, Y)));
    add(L, (c) => rect(c, 31, 52, 11, 4, brass, (x) => (x < 34 ? 0.82 : x > 39 ? 0.32 : 0.54)));
    for (const x of [33.6, 36.6, 39.6]) ell(L, x, 58.4, 0.7, 1, BRS, 0.1);
    line(L, 31.4, 52.4, 41.6, 52.4, col(BRS, 4), 1);
  }, false, false);
  const triangle = bake((L) => {
    add(L, (c) => chain(c, [[13, 40], [24, 34], [48, 34], [59, 40]], 1.7, 1.7, iron));
    add(L, (c) => chain(c, [[13, 40], [59, 40]], 2.3, 2.3, rough(CLAY, 0.22, 1)));
    for (let x = 18; x <= 54; x += 6) { line(L, x, 38.4, x, 41.6, col(CLAY, 0), 1); line(L, x + 0.6, 38.4, x + 0.6, 41.6, col(CLAY, 4), 1); }
  }, false, false);
  const pot = bake((L) => {
    poly(L, [[21, 18], [51, 18], [50, 25], [48, 31], [43, 38], [29, 38], [24, 31], [22, 25]], bisque, (x, y) => {
      const w = 15 - max(0, y - 22) * 0.5, u = max(-1, min(1, (x - 36) / w));
      return 0.2 + lt(u * 0.95, max(0, y - 30) * 0.06, sqrt(1 - u * u * 0.9)) * 0.72;
    });
    for (const y of [23.6, 28.4]) for (let x = 36 - (y < 26 ? 13.4 : 11); x <= 36 + (y < 26 ? 13.4 : 11); x += 0.4) {
      const yy = y + 1.2 * (1 - ((x - 36) / 14) ** 2);
      line(L, x, yy, x, yy, col(WHT, 1), 1);
    }
  });
  const lid = bake((L) => {
    add(L, (c) => poly(c, [[20, 15], [23, 12.6], [28, 11], [36, 10], [44, 11], [49, 12.6], [52, 15], [46, 16.4], [36, 17], [26, 16.4]], bisque, (x, y) => 0.82 - (x - 20) * 0.012 - max(0, y - 14) * 0.05));
    line(L, 22, 14.6, 30, 15.8, col(WHT, 4), 1); line(L, 30, 15.8, 42, 15.8, col(WHT, 3), 1); line(L, 42, 15.8, 50, 14.6, col(WHT, 1), 1);
    add(L, (c) => { tube(c, 36, 9, 36, 11, 1.6, 2.2, bisque); ell(c, 36, 8, 3.6, 2.9, bisque); });
  }, false, false);
  // 熱を帯びた底と縁（明るさ違いを用意）
  const heat = [-0.16, 0, 0.16].map((b) => bake((L) => {
    add(L, (c) => poly(c, [[28, 34], [44, 34], [43, 38], [29, 38]], HOT, (x, y) => 0.66 + b - abs(x - 36) * 0.035 + (y - 34) * 0.04), 0.4);
    for (let x = 27; x <= 45; x += 2) ell(L, x, 33.4 + (x % 4 === 1 ? 0 : -1 - b * 3), 0.9, 1.4, HOT, 0.62 + b);
    add(L, (c) => ell(c, 36, 18.5, 16.2, 3.3, HOT, (x, y, nx, ny) => (ny < -0.1 ? 0.42 : 0.7) + b - nx * nx * 0.12));
    ell(L, 36, 17.6, 13, 1.5, HOT, 0.22 + b);
  }, false, false));

  function scene(f) {
    const ph = f * TAU / N;
    const s = sin(ph * 6), s2 = cos(ph * 8);
    put(stand);
    const flm = (v, x, y, X, Y) => tone(FLM, v + (vn(x * 0.9, y * 0.5 + f * 0.9) - 0.5) * 0.22, X, Y);
    part((L) => poly(L, [[30, 51.6], [29, 46], [31 + s, 40], [33, 43.6], [34, 44], [36 + s2, 36.6], [38, 43], [39, 44], [42 - s, 40], [43, 46], [42, 51.6]], flm, 0.34), false, 0.3);
    part((L) => poly(L, [[32, 51.4], [32, 47], [34 + s2, 42.4], [36, 46], [38 - s, 41.6], [40, 47], [40, 51.4]], flm, 0.56), false, false);
    part((L) => ell(L, 36, 49, 2.6 + s * 0.3, 3.6 + s2 * 0.5, flm, (x, y, nx, ny) => 0.92 - hypot(nx, ny) * 0.24), false, false);
    put(triangle);
    put(pot);
    const glow = 0.5 + 0.5 * sin(ph * 2);
    put(heat[glow > 0.7 ? 2 : glow < 0.3 ? 0 : 1]);
    const j = f % 12 < 6 ? [0, -2, -3, -1, 0, -1][f % 6] : 0;
    const tl = f % 12 < 3 ? -1 : f % 12 < 6 ? 1 : 0;
    rot(lid, tl * 0.09, 36, 14, 0, j);
    if (j < -1) for (const d of [-1, 1]) fline(36 + d * 18.6, 13, 36 + d * 20.6, 11, "#f07030", 2);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 18; i++) {
      const u = i / 3, y = 27 - u * 2 - ((f + k * 6) % 12) * 0.5;
      dot((k ? 59 : 13) + sin(u * 1.1 - ph * 4) * 1.8, y, u < 3 ? "#f09050" : "#f8b880", u < 3.5 ? 2 : 1);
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
return crucible_heating_hi;
},
function(){
const sarong_wrap_hi = (() => {
  // 腰に巻くサロン　12fps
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

  const IND = M("#0c1440", "#16246a", "#22389a", "#3858c0", "#6c90e4");
  const BRN = M("#3a1808", "#642c0e", "#944618", "#c06c28", "#e89c50");
  const CRM = M("#9a7c58", "#c4a478", "#e8ce9c", "#fbe8c0", "#fff8e4");
  const SKIN = M("#6e3a24", "#9e5c38", "#cc8456", "#eaac7c", "#ffd4a8");
  const add = (L, fn, o) => { const c = mk(); fn(c); seal(c, true, o === undefined ? 0.74 : o); for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]); };
  const body = bake((L) => {
    add(L, (c) => poly(c, [[25, 6], [47, 6], [46, 9], [45, 12], [46, 15], [48, 20], [24, 20], [26, 15], [27, 12], [26, 9]], SKIN, (x, y) => {
      const u = (x - 36) / 12.5;
      return 0.22 + lt(u * 0.9, 0.1, sqrt(max(0, 1 - u * u * 0.81))) * 0.66 - (y > 16 ? (y - 16) * 0.05 : 0);
    }));
    ell(L, 36, 13.4, 0.8, 1.2, SKIN, 0.16);
    line(L, 36, 7, 36, 11, col(SKIN, 1), 1);
    add(L, (c) => { tube(c, 29, 56, 28, 65, 3.1, 2.7, SKIN); tube(c, 43, 56, 44, 65, 3.1, 2.7, SKIN); });
    add(L, (c) => { ell(c, 26, 66, 4.6, 2.3, SKIN); ell(c, 46, 66, 4.6, 2.3, SKIN); });
    for (const d of [0, 1.5, 3]) { line(L, 23 + d, 66.6, 23 + d, 68, col(SKIN, 0), 1); line(L, 49 - d, 66.6, 49 - d, 68, col(SKIN, 0), 1); }
  }, false, false);
  const widthAt = (y) => {
    if (y < 26) return 13 + (y - 17) * 0.45;
    return 17 + sin((y - 17) / 42 * 2.6) * 1.5 - (y - 17) / 42 * 2;
  };
  // ろうけつ染め（ひび割れ線の入った藍と茶の文様）
  function batik(u, v) {
    if (v < 4) return BRN;
    if (v < 6 || (v >= 30 && v < 32)) return CRM;
    if (v >= 32) {
      const t = (u + 600) % 6, w = v - 32;
      return abs(t - 3) < (w % 5) * 0.5 ? CRM : BRN;
    }
    const dx = ((u % 12) + 12) % 12 - 6, dy = ((v % 12) + 12) % 12 - 6;
    const a = ((u + v) % 12 + 12) % 12, b = ((u - v) % 12 + 12) % 12;
    const m = abs(dx) + abs(dy);
    if (m < 0.8) return BRN;
    if (hypot(abs(dx) - 1.3, abs(dy) - 1.3) < 0.9 || m < 1.8) return CRM;
    if (a < 1.7 || b < 1.7) return a < 0.5 || b < 0.5 ? CRM : BRN;
    if (m > 3.5 && m < 4.4) return CRM;
    if (hypot(dx, abs(dy) - 6) < 1.3 || hypot(abs(dx) - 6, dy) < 1.3) return BRN;
    return IND;
  }

  function scene(f) {
    const ph = f * TAU / N;
    const wave = (y) => sin(ph * 2 - y * 0.16) * max(0, (y - 24) / 14);
    put(body);
    part((L) => {
      area(L, 14, 17, 58, 59.5, (x, y, X, Y) => {
        const off = wave(y), u = x - off, w = widthAt(y);
        if (abs(u - 36) > w || y < 17) return 0;
        const v = y + sin(ph * 2 - x * 0.22) * 1.6 - 17;
        const fold = sin((u - 36) * 0.42 - y * 0.02 + 0.6);
        const e = (u - 36) / w;
        let k = 0.54 + fold * 0.19 - e * 0.14 + (((X + Y) & 1) ? 0.03 : -0.03);
        if (y > 57) k -= 0.12;
        const m = batik(u - 36, v);
        if (vn(u * 1.1, v * 1.1) > 0.76) k += m === IND ? 0.16 : -0.08;
        return tone(m, k, X, Y);
      });
    });
    const hem = wave(56);
    fline(38, 25, 44 + hem, 58, "#0c1440", 2);
    fline(39.2, 25, 45.2 + hem, 58, "#e8ce9c", 1);
    part((L) => {
      poly(L, [[22, 16], [50, 16], [52, 22], [44, 23.4], [36, 24], [28, 23.4], [20, 22]], (v, x, y, X, Y) => {
        const s = sin((x - 36) * 1.2 - (y - 16) * 0.5 * (x < 36 ? -1 : 1));
        return tone(BRN, v + (s > 0.7 ? 0.14 : s < -0.8 ? -0.2 : 0), X, Y);
      }, (x, y) => (y < 17.6 ? 0.82 : 0.56 - (x - 36) * 0.008));
      for (let x = 24; x <= 48; x += 4) { ell(L, x + 0.5, 20.2, 0.9, 0.9, CRM, 0.7); line(L, x + 2, 18, x + 3, 19, col(CRM, 2), 1); }
    });
    const s = sin(ph * 2), s2 = sin(ph * 2 - 1.3);
    part((L) => {
      poly(L, [[37, 23], [43, 22], [47 + s * 2, 26], [51 + s * 3, 32 + s], [56 + s2 * 4, 45], [53 + s2 * 4, 45], [50 + s2 * 4, 43 + s2], [47 + s2 * 3, 48], [45 + s * 2, 42], [43 + s * 2, 35]], (v, x, y, X, Y) => {
        const t = (y - 22) * 0.8 + (x - 40) * 0.3;
        const m = ((t % 7) + 7) % 7 < 1.2 ? CRM : ((t % 7) + 7) % 7 < 2.6 ? BRN : IND;
        return tone(m, v + sin((x - y * 0.6) * 0.9) * 0.14, X, Y);
      }, 0.54);
    });
    part((L) => chain(L, [[40, 24], [47 + s * 3, 33], [51 + s2 * 4, 43]], 1.2, 1.9, CRM));
    part((L) => {
      poly(L, [[36, 23], [40, 25], [40.4 + s2 * 0.6, 31], [40 + s2, 37], [36 + s2 * 2, 40], [33.6 + s * 1.4, 36], [33 + s, 33]], (v, x, y, X, Y) => tone(BRN, v + sin((x + y * 0.3) * 1.3) * 0.12, X, Y), 0.56);
      for (const q of [[36 + s, 31], [37 + s, 34], [35 + s2, 37]]) ell(L, q[0], q[1], 0.9, 0.9, CRM, 0.72);
    });
    part((L) => ell(L, 38, 21.5, 5.1, 4.1, wood(BRN, 0.8, 0.5, 0.18)));
    part((L) => { ell(L, 34, 19.5, 3.6, 2.7, wood(IND, 0.9, -0.4, 0.16)); ell(L, 43, 20, 3.3, 2.5, wood(IND, 0.9, 0.4, 0.16)); });
    fline(36.4, 19.8, 39.2, 19.4, "#e89c50", 2);
    if (abs(s) > 0.8) {
      const d = s > 0 ? 1 : -1;
      fline(60 + d, 34, 61.4 + d, 36.4, "#8c9cc0", 2);
      fline(62 + d, 40, 62.4 + d, 42, "#8c9cc0", 2);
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
return sarong_wrap_hi;
},
function(){
const wobbegong_hi = (() => {
  // 海底に化けるオオセ　12fps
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

  const SKN = M("#3a2410", "#5e401c", "#88622c", "#b08a48", "#d8b874");
  const DARK = M("#241408", "#3a2410", "#4e3418", "#68482a", "#8a6844");
  const PALE = M("#8a7048", "#b49a68", "#dcc48c", "#f4e0ac", "#fff4cc");
  const SAND = M("#8a6a3a", "#b8945a", "#dcbc7c", "#f0d8a0", "#fff0c4");
  const MOU = M("#2a060e", "#4a0c18", "#701426", "#932238", "#b83a4c");
  const FSH = M("#10506a", "#1884a0", "#2cbcc8", "#7ae4e0", "#e0fffc");
  const WEED = M("#122e1c", "#1e4a28", "#2e6c34", "#4a9440", "#7cc050");
  const spots = [[20, 36, 3.4], [33, 37, 4], [44, 41, 3.2], [29, 45, 3], [40, 50, 3.4], [53, 45, 2.6], [17, 45, 2.4], [37, 44, 2], [59, 41, 2]];
  // まだら模様の鮫肌
  const hide = (v, x, y, X, Y) => {
    let m = SKN, k = v + (fbm(x * 0.42, y * 0.42) - 0.5) * 0.46 + (h2(X >> 1, Y >> 1) > 0.9 ? 0.1 : 0) - (h2(X, Y) > 0.95 ? 0.14 : 0);
    for (const s of spots) {
      const d = hypot((x - s[0]) / s[2], (y - s[1]) / (s[2] * 0.75)) + (vn(x * 1.3, y * 1.3) - 0.5) * 0.5;
      if (d < 0.5) { m = DARK; k = v * 0.45; break; }
      if (d < 1) { m = DARK; k = v * 0.85 + 0.04; break; }
      if (d < 1.45 && vn(x * 1.5, y * 1.5) > 0.48) { m = PALE; k = v * 0.9; break; }
    }
    return tone(m, k, X, Y);
  };
  const sand = bake((L) => {
    ell(L, 36, 58, 31.3, 9.2, (v, x, y, X, Y) => {
      const rip = sin(y * 2.2 + sin(x * 0.28) * 2.4);
      return tone(SAND, v + (rip > 0.8 ? 0.12 : rip < -0.85 ? -0.12 : 0) + (h2(X, Y) - 0.5) * 0.24, X, Y);
    }, (x, y, nx, ny) => 0.58 - ny * 0.14 - nx * 0.08);
    for (let i = 0; i < 30; i++) {
      const x = 9 + (i * 17) % 55, y = 52 + (i * 7) % 13;
      ell(L, x, y, 0.8 + (i % 3) * 0.25, 0.6, i % 4 ? SAND : PALE, i % 2 ? 0.88 : 0.2);
    }
  }, false, 0.6);
  const fins = bake((L) => {
    poly(L, [[30, 48], [38, 62], [43, 62], [48, 60], [47, 53], [46, 47]], hide, (x, y) => 0.4 - (y - 48) * 0.006);
    poly(L, [[38, 34], [46, 24], [49, 24.6], [52, 27], [51, 32], [50, 38]], hide, 0.46);
    for (let k = 0; k < 5; k++) { line(L, 35 + k * 2, 50, 39 + k * 2, 60.4, col(SKN, 0), 1); line(L, 42 + k * 1.5, 34, 47 + k * 1.2, 26.4, col(SKN, 1), 1); }
  });
  const body = bake((L) => {
    const c = mk();
    chain(c, [[34, 44], [41, 43.5], [48, 43], [54, 43], [60, 43]], 9.2, 3.6, hide);
    ell(c, 27, 44, 21.2, 12.7, hide, (x, y, nx, ny) => 0.1 + lt(nx * 0.8, ny, sqrt(max(0, 1 - nx * nx * 0.64 - ny * ny))) * 0.8);
    for (let i = 0; i < size * size; i++) if (c.d[i]) plot(L, i % size, (i / size) | 0, c.d[i]);
    for (let x = 30; x < 58; x += 2.6) ell(L, x, 39.4 + (x - 30) * 0.08 + sin(x) * 0.6, 0.8, 0.6, PALE, 0.5);
  });
  const eyeBump = bake((L) => {
    for (const e of [[17, 36], [27, 33]]) ell(L, e[0], e[1], 3.4, 3, hide, (x, y, nx, ny) => 0.62 - ny * 0.22 - nx * 0.14);
  });
  const eyes = [false, true].map((shut) => bake((L) => {
    for (const e of [[17, 36], [27, 33]]) {
      if (shut) chain(L, [[e[0] - 2.2, e[1] - 0.2], [e[0] - 0.4, e[1] + 0.6], [e[0] + 1.6, e[1] - 0.2]], 0.55, 0.55, () => INK);
      else {
        ell(L, e[0] - 0.3, e[1], 1.7, 1.9, PALE, 0.66);
        ell(L, e[0] - 0.3, e[1] + 0.1, 0.8, 1.7, () => INK);
        ell(L, e[0] - 0.9, e[1] - 0.8, 0.5, 0.5, () => WHITE);
      }
      chain(L, [[e[0] - 2.8, e[1] - 1.6], [e[0], e[1] - 2.6], [e[0] + 2.4, e[1] - 1.4]], 0.55, 0.55, DARK, 0.4);
    }
  }, false, false));

  function scene(f) {
    const ph = f * TAU / N;
    const gulp = f >= 27 && f < 35 ? 1 : f >= 24 && f < 27 ? (f - 23) / 4 : f >= 35 && f < 39 ? (39 - f) / 5 : 0;
    for (let k = 0; k < 2; k++) {
      const bx = k ? 62 : 54;
      part((L) => {
        const p = [];
        for (let i = 0; i <= 6; i++) {
          const u = i / 6, q = 1 - u;
          p.push([q * q * bx + 2 * q * u * (bx + 2 + sin(ph * 2 + k) * 2) + u * u * (bx + sin(ph * 2 + k + 1.5) * 3), q * q * 52 + 2 * q * u * 40 + u * u * (26 + k * 8)]);
        }
        chain(L, p, 2.1, 1.2, WEED);
        for (let i = 1; i < 6; i++) { const d = i & 1 ? 1 : -1; chain(L, [p[i], [p[i][0] + d * 2.6, p[i][1] - 2.4]], 1.1, 0.4, WEED); }
      });
    }
    put(sand);
    const tw = sin(ph) * 2;
    part((L) => {
      poly(L, [[52, 40], [60, 36 + tw], [63, 31 + tw], [66, 27 + tw], [67, 33 + tw], [66, 39 + tw], [63, 46 + tw], [54, 50]], hide, 0.4);
      for (let k = 0; k < 4; k++) line(L, 56 + k, 43 + k * 1.3, 65, 29 + tw + k * 3.6, col(SKN, 0), 1);
    });
    put(fins);
    warp(body, (x) => (x > 40 ? (x - 40) / 20 * tw * 0.5 : 0));
    put(eyeBump);
    put(eyes[gulp >= 1 ? 1 : 0]);
    const mh = 1.2 + gulp * 5.5, mw = 11 - gulp * 1.5;
    part((L) => ell(L, 17, 50, mw, mh, MOU, (x, y, nx, ny) => 0.3 - hypot(nx, ny) * 0.1 + (ny > 0.45 ? 0.24 : -0.06)), false);
    part((L) => {
      const p = [], q = [];
      for (let i = 0; i <= 10; i++) { const a = PI + i * PI / 10; p.push([17 + cos(a) * (mw + 0.4), 49.6 + sin(a) * mh * 0.85]); }
      for (let i = 0; i <= 10; i++) { const a = i * PI / 10; q.push([17 + cos(a) * mw, 50.2 + sin(a) * mh]); }
      chain(L, p, 1, 1, PALE);
      if (gulp > 0) chain(L, q, 0.8, 0.8, hide);
    });
    if (gulp > 0.5) for (let x = 11; x <= 23; x += 2.4) {
      const k = sqrt(max(0, 1 - ((x - 17) / mw) ** 2));
      fline(x, 50 - mh * 0.85 * k + 0.8, x + 0.3, 50 - mh * 0.85 * k + 2.2, "#fff4cc", 2);
      fline(x + 1.2, 50 + mh * k - 1.8, x + 1.2, 50 + mh * k - 0.6, "#f4e0ac", 1);
    }
    const tassel = [[9, 45, -5, -1], [7, 49, -4, 2], [9, 52 + mh * 0.4, -3, 5], [14, 51 + mh * 0.8, -1, 6], [20, 51 + mh * 0.8, 1, 6], [25, 50 + mh * 0.5, 3, 5], [10, 41, -5, -4]];
    tassel.forEach((t, i) => {
      const w = sin(ph * 3 + i * 1.3) * 1.6;
      const mx = t[0] + t[2] * 0.6 + w * 0.5, my = t[1] + t[3] * 0.6;
      part((L) => {
        const m = i % 2 ? SKN : PALE;
        chain(L, [[t[0], t[1]], [mx, my], [t[0] + t[2] + w, t[1] + t[3] + w * 0.3]], 1.7, 0.8, m);
        chain(L, [[mx, my], [mx + t[2] * 0.2 - w, my + 3]], 0.9, 0.55, m);
        chain(L, [[t[0] + t[2] * 0.3, t[1] + t[3] * 0.3], [t[0] + t[2] * 0.3 + w * 0.6, t[1] + t[3] * 0.3 - 2.4]], 0.8, 0.45, m);
      });
    });
    if (f < 30) {
      let x, y;
      if (f < 12) { x = 34 - f * 2; y = 14 + f * 2.6; }
      else if (f < 24) { x = 10 + (f - 12) * 0.2; y = 45 + sin(f) * 1.5 + (f < 16 ? (16 - f) * 0.4 : 0); }
      else { const t = (f - 23) / 7; x = 12 + t * 6; y = 45 + t * 5; }
      const sz = f < 24 ? 1 : 1 - (f - 23) / 9;
      part((L) => {
        poly(L, [[x + 3 * sz, y], [x + 8 * sz, y - 3.2 * sz], [x + 7 * sz, y], [x + 8 * sz, y + 3.2 * sz]], FSH, 0.54);
        ell(L, x, y, 4.6 * sz, 2.9 * sz, (v, a, b, X, Y) => tone(FSH, v + (sin(a * 3.4) > 0.7 && a > x - sz ? -0.14 : 0) + (b > y + 0.8 ? 0.18 : 0), X, Y));
        ell(L, x - 2.2 * sz, y - 0.6, 0.85 * sz, 0.85 * sz, () => INK);
      });
    }
    if (f >= 26 && f < 34) for (let i = 0; i < 6; i++) { const t = ((f * 2 + i * 3) % 10) / 10; bead(4.6 + t * 6, 36 + i * 4.5 + t * (50 - 36 - i * 4.5), 0.7, "#8cd4f0"); }
    if (f >= 36 || f < 6) {
      const u = (f + 12) % 48;
      bead(14 - (u % 5), 34 - u * 0.9, 1, "#9fdcf0", "#ffffff");
      bead(19, 28 - u * 0.8, 1.35, "#c8f0ff", "#ffffff");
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
return wobbegong_hi;
}
]);
