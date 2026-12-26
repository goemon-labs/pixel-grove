window.pixelBatch("5641-hi",[
function(){
const moraine_lake_hi = (() => {
  const S = 76, OX = 4, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const back = bake(() => {
    part(() => {
      poly([[4, 36], [12, 20], [17, 24], [27, 6], [35, 20], [39, 16], [49, 8], [57, 24], [59, 22], [64, 36]], mat(["#343c5c", "#4c587c", "#66749a", "#a4b4d0"], "stone", 0.9), 2.4);
      for (const [a, b] of [[27, 6], [49, 8], [12, 20], [39, 16]]) {
        line([[a, b + 1], [a + 1.4, b + 7], [a + 4, b + 12], [a + 6, b + 18]], "#343c5c", 2);
        line([[a, b + 3], [a - 2, b + 9], [a - 1.4, b + 15]], "#4c587c", 2);
        line([[a - 1, b + 2], [a - 5, b + 10], [a - 7, b + 14]], "#a4b4d0", 2);
      }
      for (const [a, b, c] of [[27, 6, 7], [49, 8, 6], [12, 20, 3]]) {
        poly([[a, b], [a + c, b + c + 3], [a + 2, b + c], [a, b + c + 3], [a - 2, b + c - 1], [a - c, b + c + 2]], mat(["#a8bcdc", "#d4e0f4", "#f4f8ff", "#ffffff"], "speck", 0.9), 1.6);
        line([[a, b + 1], [a + c * 0.6, b + c]], "#a8bcdc", 2);
      }
    });
    part(() => {
      poly([[4, 36], [10, 30], [15, 33], [20, 28], [26, 34], [40, 33], [47, 29], [52, 33], [58, 29], [64, 36]], mat(["#173c30", "#245840", "#347450", "#64a870"], "speck"), 2);
      for (let i = 0; i < 26; i++) {
        const x = 7 + i * 2.2, y = 34.4 - h2(i, 7) * 2.6;
        poly([[x, y - 3.6], [x + 1.5, y + 1], [x - 1.5, y + 1]], i % 3 ? "#245840" : "#347450", 0);
        line([[x, y - 3], [x - 0.8, y - 0.6]], "#64a870");
      }
    });
  });
  // 湖面：各画素の座標と陰影を先に用意しておく
  const at = [], base = [];
  const LAKE = ["#38a0ac", "#4cc4cc", "#64d4d8", "#8ce8e4", "#3c8ca4", "#48a4b8", "#c0f0f0", "#e0fcfc", "#1c5c70"].map(hex);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = U[x], v = V[y], a = (u - 34) / 30.4, b = (v - 42) / 14.4, d = a * a + b * b;
      if (d > 1) continue;
      const q = b + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.22 + (vn(x * 0.06, y * 0.14) - 0.5) * 0.14;
      at.push(y * size + x);
      base.push(d > 0.94 ? 8 : q < -0.55 ? 0 : q < -0.2 ? 1 : q < 0.38 ? 2 : 3);
    }
  }
  const rocks = bake(() => {
    const ROCK = mat(["#4c4854", "#6e6a78", "#948e9a", "#c4bec8"], "stone", 1.3);
    const TAN = mat(["#5a4434", "#80644c", "#a88c6c", "#d4bc98"], "stone", 1.3);
    [[6, 42, 4], [62, 42, 4], [8, 47, 5], [60, 47, 5], [13, 52, 6], [55, 52, 6], [21, 55, 6], [47, 55, 6], [30, 57, 6.5], [39, 57, 6.5], [6, 54, 4], [62, 54, 4], [14, 59, 5], [54, 59, 5], [24, 60, 5.5], [45, 60, 5.5], [34, 61, 5]].forEach(([x, y, r], i) => {
      part(() => {
        const c = i % 3 === 0 ? TAN : ROCK;
        poly([[x - r, y + 1], [x - r * 0.85, y - r * 0.25], [x - r * 0.55, y - r * 0.65], [x + r * 0.2, y - r * 0.8 + (i % 2)], [x + r * 0.7, y - r * 0.55], [x + r, y - r * 0.1], [x + r * 0.8, y + r * 0.6], [x + r * 0.2, y + r * 0.75], [x - r * 0.4, y + r * 0.7]], c, r * 0.6);
        line([[x - r * 0.5, y - r * 0.3], [x, y - r * 0.5], [x + r * 0.4, y - r * 0.4]], i % 3 === 0 ? "#d4bc98" : "#c4bec8", 2);
        line([[x + r * 0.1, y - r * 0.1], [x + r * 0.35, y + r * 0.2], [x + r * 0.2, y + r * 0.5]], i % 3 === 0 ? "#5a4434" : "#4c4854");
        dot(x - r * 0.3, y + r * 0.2, "#7c9c58", i % 4 === 1 ? 3 : 1);
      });
    });
  });
  function scene(t) {
    stamp(back);
    for (let k = 0; k < at.length; k++) {
      const i = at[k], x = i % size, y = (i / size) | 0;
      let c = base[k];
      if (c !== 8) {
        const u = U[x], v = V[y], wx = u + Math.sin(t / 24 * TAU + v * 0.9) * 1.4, depth = v - 29.6;
        for (const p of [[27, 18], [49, 16], [12, 10]]) {
          const half = (p[1] - depth) * 0.75, off = Math.abs(wx - p[0]);
          if (depth >= 0 && half > 0 && off <= half) {
            c = depth < p[1] * 0.3 ? 4 : off < half * 0.35 && depth > p[1] * 0.45 && (y % 5) < 2 ? 6 : 5;
            break;
          }
        }
      }
      fb[i] = LAKE[c];
    }
    for (let i = 0; i < 11; i++) {
      const x = 12 + (i * 17) % 42, y = 38 + (i * 5) % 14;
      const d = Math.sin(t / 24 * TAU + i * 2) * 2;
      line([[x + d, y], [x + d + 4, y]], "#e0fcfc", i < 7 ? 2 : 1);
      line([[x + d + 1, y + 1.2], [x + d + 3, y + 1.2]], "#48a4b8");
    }
    stamp(rocks);
    const p = t < 30 ? t / 30 : 1;
    if (t < 36) {
      const px = 8 + p * 16, py = 40 + p * 9 - Math.abs(Math.sin(p * Math.PI * 3)) * 4 * (1 - p * 0.5);
      part(() => {
        ell(px, py, 2.6, 2.4, mat(["#80502c", "#b07c44", "#dcac68", "#fff0b8"], "stone"));
        dot(px - 0.8, py - 0.8, "#ffffff");
        dot(px + Math.cos(t * 0.6) * 1.3, py + Math.sin(t * 0.6) * 1.2, "#80502c");
      });
    } else {
      const r = 2 + (t - 36) * 0.8;
      ring(24, 49, r, r * 0.45, 0.9, "#f0ffff");
      if (r > 4) ring(24, 49, r - 2.6, (r - 2.6) * 0.45, 0.6, "#c0f0f0");
      if (t < 40) for (const d of [-2, 0, 2]) dot(24 + d * (1 + (t - 36) * 0.3), 46 - (t - 36) + Math.abs(d), "#f0ffff");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return moraine_lake_hi;
},
function(){
const prayer_flags_hi = (() => {
  const S = 76, OX = 3, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const COLS = [
    ["#0c2868", "#123c90", "#1c58c0", "#2c7ce8", "#5ca0f8", "#a8d0ff"],
    ["#7c84a4", "#98a0bc", "#c8cede", "#eef0f8", "#f8f9fc", "#ffffff"],
    ["#64101c", "#8c1420", "#bc2028", "#e83c38", "#ff6858", "#ffa890"],
    ["#0c482c", "#14683c", "#1c9050", "#34bc64", "#68dc88", "#b8f8c0"],
    ["#885408", "#b87808", "#e4a010", "#ffc828", "#ffe060", "#fff8b0"]
  ].map(c => c.map(hex));
  const posts = bake(() => {
    for (const x of [5, 60]) {
      part(() => {
        box(x, 7, 4, 53, mat(["#4a2814", "#74441c", "#9a622c", "#cc9450"], "grain", 1.4), 1, 1.8);
        for (const y of [12, 35]) { box(x - 0.3, y, 4.6, 2.6, mat(["#885408", "#b87808", "#e4a010", "#ffe060"], "cloth"), 0.4, 1); }
        ell(x + 1.6, 26, 0.9, 1.4, "#4a2814");
      });
      part(() => {
        ell(x + 1.5, 7, 3, 3, mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], "metal", 1.3));
        dot(x + 0.4, 5.8, "#ffffff");
      });
    }
  });
  const base = bake(() => {
    part(() => {
      const ROCK = mat(["#4c4854", "#6e6a78", "#948e9a", "#c4bec8"], "stone", 1.3);
      ell(8, 59, 5, 4, ROCK);
      ell(61, 59, 5, 4, ROCK);
      line([[5, 58], [8, 59.4], [11, 58.6]], "#4c4854", 2);
      line([[58, 59.6], [61, 58.4], [64, 59.4]], "#4c4854", 2);
    });
    part(() => {
      poly([[4, 60], [65, 60], [61, 65], [8, 65]], mat(["#2c5428", "#3c7434", "#549844", "#90cc68"], "speck"), 1.8);
      for (let i = 0; i < 30; i++) {
        const x = 7 + i * 1.9, y = 61 + h2(i, 4) * 2.6;
        line([[x, y], [x + 0.6, y - 1.6]], i % 3 ? "#90cc68" : "#2c5428");
        if (i % 9 === 4) dot(x, y, "#fff090");
      }
    });
  });
  function row(t, y0, sag, shift) {
    const at = x => y0 + sag * (1 - Math.pow((x - 34) / 28, 2));
    const pts = [];
    for (let x = 6; x <= 62; x += 4) pts.push([x, at(x)]);
    part(() => trail(pts, 1.3, mat(["#8c7040", "#b89c68", "#e8d0a0", "#fff4d0"])), "#4a3418");
    const ph = t / 48 * TAU * 2;
    for (let i = 0; i < 5; i++) {
      const x0 = 9 + i * 10.4, w = 9, h = 12;
      const k = (i + (shift ? 2 : 0)) % 5, c = COLS[k];
      part(() => {
        const xa = Math.floor(PX(x0 - 0.5)), xb = Math.floor(PX(x0 + w - 0.5));
        for (let X = xa; X < xb; X++) {
          const u = U[X], wave = Math.sin(ph - (u + shift) * 0.22);
          const top = PY(at(u) + 0.6), rel = X - xa, fr = (xb - X) <= 3;
          for (let dy = 0; dy < h * Z; dy++) {
            const q = dy / (h * Z), Y = Math.round(top + wave * 2.4 * q * Z + dy);
            if (dy > h * Z - 3 && rel % 4 === 1) continue;
            const slope = Math.cos(ph - (u + shift) * 0.22 - q * h * 0.12);
            const d = (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 0.35;
            const s = slope + d + ((X + Y) % 3 === 0 ? -0.12 : 0);
            let col = s > 0.75 ? c[4] : s > -0.05 ? c[3] : s > -0.65 ? c[2] : c[1];
            if (dy < 3) col = c[1];
            else if (dy < 5) col = c[4];
            else if (fr || rel < 1) col = c[1];
            put(Y * size + X, col);
          }
        }
        // 版木の印と経文風の点
        const cx = x0 + 4, wave = Math.sin(ph - (cx + shift) * 0.22), cy = at(cx) + 7 + wave * 1.3;
        const ink = k === 1 ? "#54607c" : c[0];
        line([[cx - 2.2, cy], [cx, cy - 2.4], [cx + 2.2, cy], [cx, cy + 2.4], [cx - 2.2, cy]], ink);
        dot(cx, cy, ink, 3);
        for (const d of [-3.4, 3.4]) line([[cx - 2.4, cy + d], [cx - 0.8, cy + d]], ink);
        for (const d of [-3.4, 3.4]) line([[cx + 0.4, cy + d], [cx + 2.4, cy + d]], ink);
      });
    }
  }
  function scene(t) {
    stamp(posts);
    row(t, 9, 7, 0);
    row(t, 32, 7, 23);
    stamp(base);
    for (let k = 0; k < 3; k++) {
      const x = (t * 1.2 + k * 20) % 48 + 10;
      const y = 27 + k * 14 + Math.sin(x / 6) * 2;
      line([[x, y + 1], [x + 2.4, y + 0.2], [x + 5, y]], "#b8d0f0", 2);
      dot(x - 2, y + 1.4, "#d8e8ff");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return prayer_flags_hi;
},
function(){
const ondes_martenot_hi = (() => {
  const S = 76, OX = 4, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const WOOD = mat(["#3c1a10", "#62301a", "#8a4a24", "#c07c40"], "wood", 1.3);
  const GOLD = mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], "metal", 1.3);
  const body = bake(() => {
    part(() => box(17, 32, 4, 10, WOOD, 0.8, 1.6));
    part(() => {
      poly([[19, 36], [13, 34.4], [9, 31], [6, 26], [5, 21], [5.6, 15], [7, 11], [13, 16], [14, 8], [19, 2], [24, 8], [25, 16], [31, 11], [32.6, 16], [33, 21], [32, 26], [29, 31], [25, 34.6]], mat(["#6a2c14", "#a0501c", "#cc7c2c", "#f4b050"], "grain", 1.3), 3);
      poly([[19, 32], [12, 27], [10, 19], [14, 21], [16, 14], [19, 10], [22, 14.4], [24, 21], [28, 19], [26, 27]], mat(["#c89040", "#e8b860", "#fcd888", "#fff0c0"], "grain"), 2);
      for (let k = -2; k <= 2; k++) {
        line([[19 + k * 1.4, 14 + Math.abs(k) * 3], [19 + k * 2.2, 22 + Math.abs(k)], [19 + k * 2.6, 31]], "#8a4a1c", 2);
        line([[19.6 + k * 1.4, 14 + Math.abs(k) * 3], [19.6 + k * 2.6, 31]], "#fff0c0");
      }
      box(15, 30, 9, 2.4, "#62301a", 0.8);
      line([[16, 30.2], [23, 30.2]], "#c07c40", 2);
    });
    part(() => {
      for (const x of [6, 57]) { box(x, 53, 4, 13, WOOD, 1, 1.6); box(x - 0.4, 63.4, 4.8, 2.6, GOLD, 0.4, 1); }
    });
    part(() => {
      poly([[6, 38], [61, 38], [65.4, 46.4], [1.6, 46.4]], mat(["#3c1a10", "#70381c", "#9c562c", "#d08c4c"], "wood", 1.3), 1.6);
      box(2, 46, 64, 10, WOOD, 1.2, 2);
      line([[5, 51], [62, 51]], "#c07c40", 2);
      line([[5, 52], [62, 52]], "#3c1a10");
      line([[5, 54.6], [62, 54.6]], "#e0a860");
    });
    part(() => {
      box(8, 40, 52, 6, mat(["#c0b8b0", "#e4ded6", "#f8f4ec", "#ffffff"], "speck", 0.5), 0.4, 0.8);
      box(8, 45, 52, 1.2, "#c0b8b0", 0);
      for (let x = 11; x < 60; x += 4) line([[x, 40], [x, 45.6]], "#8c848c", 1);
      for (let i = 0; i < 13; i++) {
        if (i % 7 === 2 || i % 7 === 6) continue;
        box(10.2 + i * 4, 40, 2.6, 3.4, mat(["#141020", "#241c30", "#342c44", "#6c6484"]), 0.4, 1);
      }
    });
    for (const x of [8, 59]) part(() => { box(x - 1, 46, 4, 5, GOLD, 1, 1.6); dot(x + 1, 49, "#4a2408"); });
    part(() => box(43, 36, 19, 3, WOOD, 1, 1.4));
    for (let i = 0; i < 3; i++) part(() => {
      ell(46 + i * 6, 34, 2.4, 2.4, GOLD);
      line([[46 + i * 6, 34], [44.8 + i * 6 + i, 32.4]], "#4a2408", 2);
    });
  });
  function scene(t) {
    const slide = Math.sin(t / 48 * TAU);
    const rx = 33 + slide * 17;
    stamp(body);
    const press = 8 + Math.floor((rx - 16) / 4) * 4;
    box(press, 43.2, 3, 2.8, mat(["#2890d8", "#48b0f0", "#78d8ff", "#e0f8ff"]), 0.6, 1);
    line([[9, 49], [59, 49]], "#f4f4ff", 2);
    line([[9, 50], [59, 50]], "#8c848c");
    part(() => {
      ring(rx, 49, 4.4, 4.4, 1.9, GOLD);
      dot(rx - 2.4, 46.4, "#ffffff");
      dot(rx - 3.2, 47.6, "#fff8c0");
      box(rx - 1.2, 52.4, 2.4, 2, GOLD, 0.6, 0.8);
    }, "#4a2408");
    const amp = 3 + (slide + 1) * 1.2;
    const freq = 0.45 + (slide + 1) * 0.1;
    const a = [], b = [], c = [];
    for (let x = 35; x <= 63.2; x += 0.6) {
      const env = Math.sin(Math.min(1, (x - 35) / 28) * Math.PI);
      const y = 17 + Math.sin(x * freq - t / 48 * TAU * 4) * amp * env;
      a.push([x, y]);
      c.push([x, y + 1.1]);
      b.push([x, 24.4 - Math.sin(x * freq - t / 48 * TAU * 4 + 1.6) * amp * env * 0.7]);
    }
    line(c, "#2898e0", 2);
    line(a, "#70d8ff", 2);
    line(a.map(p => [p[0], p[1] - 0.4]), "#e0fcff");
    for (let i = 0; i < b.length - 1; i += 3) line([b[i], b[i + 1]], "#b878f0", 2);
    spark(35 + ((t * 2) % 28), 9, 5, "#a8e8ff");
    spark(62 - ((t + 24) % 48) * 0.4, 30, t % 12 < 6 ? 3 : 1, "#d8b0ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ondes_martenot_hi;
},
function(){
const kipp_apparatus_hi = (() => {
  const S = 76, OX = 4, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const GL = mat(["#7ca4c4", "#b0d4e8", "#dcf0fa", "#ffffff"], "soft", 1.2);
  const METAL = mat(["#40485c", "#687088", "#98a0b8", "#e0e8f8"], "speck", 1.4);
  const GLASS = ["#5c84a8", "#7ca4c4", "#b0d4e8", "#c0dcec", "#d4ecf6", "#e0f2fa", "#ffffff"].map(hex);
  const LQ = ["#105c44", "#187858", "#28a070", "#38b480", "#48c890", "#78e0b0", "#b0f8d0"].map(hex);
  const cx = 28;
  function bulb(cy, r, level) {
    const R = r + 0.4;
    scan(cx - R, cy - R, cx + R, cy + R, (u, v, x, y) => {
      const a = u - cx, b = v - cy, d = Math.sqrt(a * a + b * b);
      if (d > R) return 0;
      const q = d / R, lit = (-0.6 * a - 0.55 * b) / R, dt = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.22;
      if (v >= level) {
        if (v - level < 0.9) return LQ[6];
        const s = lit * 0.75 - q * q * 0.45 + dt + 0.55;
        if (q > 0.9) return a < 0 ? LQ[4] : LQ[0];
        if (b > r * 0.5 && q > 0.72 && a < r * 0.2) return LQ[5];
        return LQ[s > 0.62 ? 4 : s > 0.36 ? 3 : s > 0.1 ? 2 : 1];
      }
      if (q > 0.9) return a < 0 ? GLASS[2] : GLASS[0];
      if (q > 0.8) return a < 0 ? GLASS[4] : GLASS[1];
      return GLASS[lit + dt > 0.18 ? 5 : lit + dt > -0.3 ? 4 : 3];
    });
    line([[cx - r * 0.66, cy - r * 0.05], [cx - r * 0.6, cy - r * 0.34], [cx - r * 0.4, cy - r * 0.57], [cx - r * 0.18, cy - r * 0.66]], "#ffffff", 2);
    dot(cx - r * 0.66, cy + r * 0.22, "#ffffff");
    line([[cx + r * 0.68, cy + r * 0.2], [cx + r * 0.52, cy + r * 0.5]], "#ffffff");
  }
  const stand = bake(() => part(() => {
    box(10, 61, 37, 4, mat(["#3c4054", "#585e78", "#7c849c", "#c0c8dc"], "metal", 1.3), 1.4, 1.6);
    line([[13, 63.4], [44, 63.4]], "#3c4054");
  }));
  const tap = bake(() => {
    part(() => {
      seg(38, 27, 50, 27, 4, GL);
      seg(50, 27, 56, 22, 4, GL);
      seg(56, 22, 56, 12, 4, GL);
      line([[39, 26], [49.6, 26], [55, 21.4], [55, 13]], "#ffffff", 2);
    });
    part(() => box(37, 24, 4, 7, mat(["#8a3818", "#b85828", "#d87c40", "#f8b878"], "speck", 1.2), 1.2, 1.6));
    part(() => {
      box(45, 24, 4, 7, GL, 1, 1.6);
      box(46, 18, 2, 7, mat(["#384058", "#505874", "#707894", "#b0b8d0"], "metal"), 0.4, 0.8);
      box(42, 16, 10, 3, mat(["#8c1420", "#bc2028", "#e83c38", "#ff9078"], "soft", 1.3), 1.4, 1.4);
      line([[43.6, 17], [50, 17]], "#ffc0b0");
    });
  });
  function scene(t) {
    const k = (Math.sin(t / 48 * TAU) + 1) / 2;
    stamp(stand);
    part(() => bulb(50, 13, 46 - 3 * (1 - k)));
    part(() => { box(cx - 4, 34, 9, 6, GL, 1, 2); });
    part(() => bulb(29, 10.5, 39 - k * 9));
    part(() => box(cx - 3, 16, 7, 4, GL, 0.8, 1.8));
    const topLv = 10 + k * 6;
    part(() => bulb(10, 8.5, topLv));
    part(() => {
      box(cx - 4, 1, 9, 2.2, GL, 0.8, 1);
      for (const y of [17.6, 36, 38]) line([[cx - 3, y], [cx + 3, y]], "#7ca4c4");
    });
    box(cx - 1, topLv, 2.4, 50 - topLv, mat(["#187858", "#28a070", "#38b480", "#8cf0c0"]), 0.2, 1);
    line([[cx - 0.4, topLv], [cx - 0.4, 49]], "#b0f8d0");
    for (const [x, y] of [[21, 33], [35, 32], [23, 30], [31, 34]]) {
      part(() => {
        poly([[x - 2, y], [x - 0.8, y - 1.8], [x + 1.4, y - 1.8], [x + 3, y - 0.6], [x + 2, y + 2], [x - 1, y + 2.2]], METAL, 1.6);
        line([[x - 0.8, y - 0.8], [x + 1, y - 1]], "#e0e8f8", 2);
        line([[x, y + 0.4], [x + 1.4, y + 1]], "#40485c");
      }, "#2c3044");
    }
    part(() => {
      box(cx - 8, 36, 6, 2.2, METAL, 0.6, 1);
      for (let x = cx - 7; x < cx - 3; x += 1.6) dot(x, 37, "#40485c");
    });
    for (let i = 0; i < 12; i++) {
      const p = (t * 2 + i * 11) % 24;
      const x = 21 + (i * 7) % 15 + Math.sin(p * 0.5 + i) * 0.5, y = 33 - p * 0.55;
      if (y > 21 && y > 39 - k * 9 - 1) {
        if (i % 3 === 0) { ring(x, y, 1.4, 1.4, 0.6, "#105c44"); dot(x - 0.5, y - 0.5, "#ffffff"); }
        else { dot(x, y, "#ffffff", i % 2 ? 2 : 1); dot(x + 0.8, y + 0.8, "#187858", 1); }
      }
    }
    stamp(tap);
    for (let i = 0; i < 3; i++) {
      const p = (t + i * 8) % 24;
      if (p < 12) { ring(38 + p * 1.5, 27, 1.2, 1.2, 0.55, "#3888a8"); dot(37.6 + p * 1.5, 26.4, "#ffffff", 1); }
      const y = 10 - p * 0.35, x = 56 + Math.sin(p / 3 + i) * 2, r = 1 + p / 14;
      ring(x, y, r, r, 0.55, "#88c8e0");
      dot(x - r * 0.4, y - r * 0.4, "#ffffff", 1);
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kipp_apparatus_hi;
},
function(){
const ainu_attus_hi = (() => {
  const S = 76, OX = 4, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const BARK = mat(["#6a4020", "#8c5a30", "#ac7844", "#d4a46c"], "fiber", 1.1);
  const NAVY = mat(["#10183c", "#182250", "#222e62", "#38488c"], "cloth");
  const W = "#f4f0e0";
  const pole = bake(() => {
    part(() => {
      box(3, 7, 62, 3, mat(["#2c1810", "#4a2c1c", "#6c442c", "#a87c54"], "wood", 1.3), 0.8, 1.2);
      for (const x of [3.5, 64]) {
        ell(x, 8, 2.4, 2.4, mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], "metal", 1.3));
        dot(x - 0.8, 7.2, "#ffffff");
      }
    });
  });
  const band = pts => part(() => {
    poly(pts, NAVY, 1.4);
  }, "#10142c");
  const stitch = pts => line(pts, W, 2);
  function curl(x, y, dx, dy) {
    const P = (u, v) => [x + u * dx, y + v * dy];
    stitch([P(0, 0), P(2.4, -0.2), P(3.6, 0.6), P(4.2, 2), P(3.6, 3.4), P(2.4, 3.8), P(1.6, 3), P(1.6, 2), P(2.4, 1.6)]);
    stitch([P(3.6, 0.6), P(5, -0.6)]);
    stitch([P(1.6, 3), P(0.4, 4.2)]);
  }
  const motif = bake(() => {
    band([[26, 9], [31, 9], [34, 18], [37, 9], [42, 9], [37, 23], [31, 23]]);
    stitch([[28, 10], [33, 21], [34.4, 21], [40, 10]]);
    stitch([[30, 9.6], [32, 13]]);
    stitch([[38, 9.6], [36, 13]]);
    part(() => {
      poly([[25, 29], [30, 27], [34, 31], [38, 27], [43, 29], [43, 37], [38, 40], [34, 36], [30, 40], [25, 37]], NAVY, 1.4);
    }, "#10142c");
    curl(26.6, 29.8, 1, 1);
    curl(41.4, 29.8, -1, 1);
    stitch([[31, 37.4], [32.6, 34.6], [34, 33], [35.4, 34.6], [37, 37.4]]);
  });
  function scene(t) {
    const s1 = Math.sin(t / 48 * TAU);
    const sw = y => s1 * Math.max(0, y - 30) / 30 * 2;
    stamp(pole);
    const sl = s1 * 1.5;
    const sr = Math.sin(t / 48 * TAU - 1) * 1.5;
    part(() => {
      poly([[23, 11], [6, 13], [4.4 + sl * 0.5, 24], [3 + sl, 33], [17 + sl, 35], [21, 27]], BARK, 2.4);
      line([[19, 14], [11 + sl * 0.5, 22], [8 + sl, 26]], "#6a4020");
      line([[20, 17], [15 + sl * 0.5, 24]], "#d4a46c");
    });
    part(() => {
      poly([[45, 11], [62, 13], [63.6 + sr * 0.5, 24], [65 + sr, 33], [51 + sr, 35], [47, 27]], BARK, 2.4);
      line([[49, 14], [57 + sr * 0.5, 22], [60 + sr, 26]], "#6a4020");
      line([[48, 17], [53 + sr * 0.5, 24]], "#8c5a30");
    });
    part(() => {
      poly([[22, 10], [46, 10], [47, 18], [48, 26], [48.8 + sw(44), 44], [50 + sw(62), 62], [34 + sw(62), 64], [18 + sw(62), 62], [19.2 + sw(44), 44], [20, 26], [21, 18]], BARK, 2.6);
      for (const x of [23.5, 44.5]) line([[x, 26], [x + sw(45), 45], [x + (x < 34 ? -1.6 : 1.6) + sw(60), 61]], "#8c5a30", 2);
      line([[34, 20], [34 + sw(42), 42], [34 + sw(63), 63]], "#5a3418", 2);
      line([[35, 20], [35 + sw(42), 42], [35 + sw(63), 63]], "#d4a46c");
    });
    stamp(motif);
    for (const [o, s, dir] of [[sl, 0, 1], [sr, 68, -1]]) {
      const X = x => s + dir * x + o;
      band([[X(5), 25], [X(20), 27], [X(18), 34], [X(3), 32]]);
      stitch([[X(6), 27], [X(9), 30.4], [X(12), 28], [X(15), 32], [X(18), 29]]);
      stitch([[X(9), 30.4], [X(8.6), 32]]);
      stitch([[X(12), 28], [X(12.4), 26.6]]);
      stitch([[X(15), 32], [X(14.6), 33.4]]);
    }
    const h = sw(56);
    band([[19 + h, 45], [28 + h, 45], [34 + h, 50], [40 + h, 45], [49 + h, 45], [50 + h, 61], [34 + h, 63], [18 + h, 61]]);
    line([[20 + h, 46.4], [27.6 + h, 46.4], [34 + h, 51.6], [40.4 + h, 46.4], [48 + h, 46.4]], "#6878b8");
    curl(21.6 + h, 48.4, 1, 1);
    curl(46.4 + h, 48.4, -1, 1);
    curl(21.6 + h, 59.2, 1, -1);
    curl(46.4 + h, 59.2, -1, -1);
    stitch([[34 + h, 52], [32 + h, 54], [30 + h, 55], [32 + h, 56], [34 + h, 58], [36 + h, 56], [38 + h, 55], [36 + h, 54], [34 + h, 52]]);
    for (const [x, y, dx, dy] of [[34, 52, 0, -2], [34, 58, 0, 2.4], [30, 55, -2.4, 0], [38, 55, 2.4, 0]]) stitch([[x + h, y], [x + h + dx, y + dy]]);
    dot(34 + h, 55, "#d84838", 3);
    part(() => {
      const o = sw(42);
      box(20 + o, 41, 29, 3, mat(["#101838", "#1c2858", "#2c3c78", "#6878b8"], "cloth", 1.3), 0.6, 1);
      for (let x = 23; x < 48; x += 4) line([[x - 1 + o, 42], [x + o, 41.2], [x + 1 + o, 42], [x + o, 43], [x - 1 + o, 42]], W);
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ainu_attus_hi;
},
function(){
const threshing_flail_hi = (() => {
  const S = 76, OX = 4, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const GRIP = mat(["#3c1c08", "#6a3818", "#8a5020", "#c08440"], "cloth", 1.3);
  const STICK = mat(["#5a3014", "#86501e", "#b0742c", "#e4ac58"], "grain", 1.3);
  const EAR = mat(["#a86c14", "#d89c28", "#fcd048", "#fff0a0"], "speck", 1.2);
  const mats0 = bake(() => part(() => {
    poly([[6, 56], [62, 56], [65.4, 65], [3.6, 65]], mat(["#8a6428", "#b08838", "#ccaa50", "#f0d880"], "straw", 0.9), 1.8);
    for (let y = 57.4; y < 65; y += 2.4) {
      for (let x = 5 + (Math.round(y / 2.4) % 2) * 3; x < 63; x += 6) {
        line([[x, y], [x + 3, y]], "#a88030", 2);
        line([[x, y - 0.6], [x + 3, y - 0.6]], "#f8e898");
      }
    }
    line([[14, 56], [11, 65]], "#8a6428", 2);
    line([[52, 56], [55, 65]], "#8a6428", 2);
  }));
  const sheaf = sq => bake(() => {
    part(() => {
      for (let i = 0; i < 11; i++) {
        const y = 53.4 + (i % 4) * 2.2 + sq * 0.5;
        const x = 59 - (i % 3) * 3, ey = y - 6 + i * 1.1;
        seg(27, 58, x, ey, 1.4, i % 2 ? mat(["#a87418", "#c89428", "#e8b838", "#fff098"]) : mat(["#b88420", "#e0ac34", "#fcd860", "#fff8b0"]));
        line([[30, 57.6], [x - 6, ey + 1]], "#a87418");
      }
      seg(27, 58, 40, 56, 5, mat(["#8a5410", "#b07818", "#d89c28", "#fcd048"], "straw"));
      seg(34, 52 + sq, 36, 62, 2.6, mat(["#4a2408", "#6a3410", "#8a4a18", "#c88030"], "cloth"));
    });
    for (const [x, y] of [[55, 48], [60, 52], [51, 50], [58, 57], [48, 53]]) {
      part(() => {
        ell(x, y + sq, 3.4, 2.4, EAR);
        for (let k = -1; k <= 1; k++) {
          line([[x + k * 1.6 - 0.6, y - 1.4 + sq], [x + k * 1.6 + 0.4, y + sq], [x + k * 1.6 - 0.6, y + 1.4 + sq]], "#a86c14");
          dot(x + k * 1.6 - 1, y - 0.8 + sq, "#fff8c0", 1);
        }
        seg(x + 2, y - 1 + sq, x + 5.4, y - 3.4 + sq, 0.9, "#fcd860", 0.4);
        line([[x + 1, y - 2 + sq], [x + 3.4, y - 4.6 + sq]], "#e8b838");
      }, "#5a3408");
    }
  });
  const sheaves = [sheaf(0), sheaf(2)];
  function scene(t) {
    let a, b;
    if (t < 18) { a = -0.55 - (t / 18) * 0.55; b = -1.9 + Math.sin(t / 18 * Math.PI) * 0.4 - (t / 18) * 1.6; }
    else if (t < 24) { const p = (t - 17) / 7; a = -1.1 + p * p * 1.15; b = -3.5 + p * p * 4.9; }
    else if (t < 34) { a = 0.05; b = 1.45 + (t < 28 ? Math.sin((t - 24) / 4 * Math.PI) * -0.25 : 0); }
    else { const p = (t - 34) / 14; a = 0.05 - p * 0.6; b = 1.45 - p * 3.35; }
    const hit = t >= 23 && t < 40;
    stamp(mats0);
    stamp(sheaves[t >= 23 && t < 29 ? 1 : 0]);
    const gx = 7, gy = 45, L = 33;
    const jx = gx + Math.cos(a) * L, jy = gy + Math.sin(a) * L;
    part(() => {
      seg(gx, gy, jx, jy, 3.6, STICK);
      line([[gx, gy - 0.8], [jx, jy - 0.8]], "#e4ac58");
      line([[gx + Math.cos(a) * 12, gy + Math.sin(a) * 12 + 0.6], [gx + Math.cos(a) * 26, gy + Math.sin(a) * 26 + 0.6]], "#86501e");
      seg(gx, gy, gx + Math.cos(a) * 8, gy + Math.sin(a) * 8, 4.4, GRIP);
      for (let k = 1; k < 4; k++) {
        const x = gx + Math.cos(a) * k * 2, y = gy + Math.sin(a) * k * 2;
        line([[x + Math.sin(a) * 2, y - Math.cos(a) * 2], [x - Math.sin(a) * 2 + Math.cos(a), y + Math.cos(a) * 2 + Math.sin(a)]], "#3c1c08", 2);
      }
    });
    const sx = jx + Math.cos(b) * 4, sy = jy + Math.sin(b) * 4;
    const ex = jx + Math.cos(b) * 18, ey = jy + Math.sin(b) * 18;
    const at = q => [sx + (ex - sx) * q, sy + (ey - sy) * q];
    part(() => {
      seg(sx, sy, ex, ey, 6, mat(["#4a2810", "#6c3c14", "#86501e", "#c8883c"], "speck", 1.3));
      line([[sx - 1, sy - 0.5], [ex - 1, ey - 0.5]], "#c8883c", 2);
      seg(at(0.75)[0], at(0.75)[1], at(0.82)[0], at(0.82)[1], 6, "#4a2810");
      seg(at(0.12)[0], at(0.12)[1], at(0.17)[0], at(0.17)[1], 6, "#4a2810");
    });
    part(() => {
      seg(jx, jy, sx, sy, 2, mat(["#6a1810", "#a83020", "#d84830", "#ff9070"], "cloth"));
      ell(jx, jy, 2.6, 2.6, mat(["#6a1810", "#a83020", "#d84830", "#ff9070"]));
      ell(sx, sy, 1.6, 1.6, mat(["#6a1810", "#a83020", "#d84830", "#ff9070"]));
      dot(jx - 0.8, jy - 0.8, "#ffd0b8");
    });
    if (hit) {
      const p = t - 23;
      [[-9, -3.4], [-4, -4.2], [1, -3], [6, -4.6], [10, -2.6], [-12, -2], [4, -2], [-6, -2.8], [8, -3.6]].forEach(([vx, vy], i) => {
        const x = 47 + (i % 3) * 3 + vx * p * 0.11;
        const y = 52 + vy * p * 0.9 + 0.22 * p * p;
        if (y < 63) part(() => {
          ell(x, y, 1.4, 1.2, mat(["#c89018", "#f0c030", "#ffe060", "#fff8c0"]));
          dot(x - 0.4, y - 0.4, "#ffffff", 1);
        }, "#8a5410");
      });
      if (p < 5) for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1.4]]) {
        seg(52 + dx * 6, 50 + dy * 6, 52 + dx * 11, 50 + dy * 11, 1.2, "#ff8838", 0.4);
        line([[52 + dx * 6, 50 + dy * 6], [52 + dx * 8.6, 50 + dy * 8.6]], "#ffd898");
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return threshing_flail_hi;
},
function(){
const graphene_layers_hi = (() => {
  const S = 76, OX = 4, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  function hexEdge(u, v) {
    const R = 4.6, W = Math.sqrt(3) * R, H = 1.5 * R;
    let best = 1e9, next = 1e9;
    const r0 = Math.round(v / H);
    for (let r = r0 - 1; r <= r0 + 1; r++) {
      const off = (r & 1) ? W / 2 : 0;
      const c0 = Math.round((u - off) / W);
      for (let c = c0 - 1; c <= c0 + 1; c++) {
        const d = Math.hypot(u - (c * W + off), v - r * H);
        if (d < best) { next = best; best = d; }
        else if (d < next) next = d;
      }
    }
    return next - best;
  }
  const FACE = ["#1c1c30", "#22243a", "#282a40", "#30344c", "#3c4058", "#4a5070"].map(hex);
  const WIRE = ["#4c5270", "#646a88", "#848cac", "#9ca4c4", "#c4ccec", "#58e8ff", "#c0f8ff", "#ffffff"].map(hex);
  const RIM = hex("#8890b4"), RIM2 = hex("#c0c8ec"), SIDE = hex("#1c1c30"), SIDE2 = hex("#343854");
  // 1枚の層の画素を求める。kind: 0上面 1網目 2側面
  function build(cy, peel) {
    const curl = x => peel * Math.pow(Math.max(0, x - 36) / 27, 2) * 8;
    const inside = (x, y) => {
      const v = (y + curl(x) - cy) / 11;
      if (v < -1 || v > 1) return false;
      const u = x - 34 + v * 8;
      return u >= -23 && u <= 23;
    };
    const at = [], col = [], wire = [], wp = [];
    const one = 1.05 / Z;
    for (let Y = Math.floor(PY(cy - 20)); Y <= Math.ceil(PY(cy + 18)); Y++) {
      for (let X = 2; X < size - 2; X++) {
        const x = U[X], y = V[Y], d = B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.5;
        if (inside(x, y)) {
          const yy = y + curl(x) - cy, u = x - 34 + (yy / 11) * 8;
          const e = hexEdge(u, yy * 1.5);
          if (!inside(x, y - one)) { at.push(Y * size + X); col.push(x < 34 ? RIM2 : RIM); }
          else if (e < 1.05) {
            wire.push(at.length); wp.push(x + y * 1.4, yy < -3 ? 2 : yy < 4 ? 1 : 0);
            at.push(Y * size + X); col.push(0);
          } else {
            const s = -yy / 11 * 1.5 - (x - 34) / 40 + d * 0.9 + 2.4 + (vn(X * 0.08, Y * 0.3) - 0.5) * 0.9 + (e < 1.8 ? -0.9 : 0);
            at.push(Y * size + X); col.push(FACE[cl(s | 0, 0, 5)]);
          }
          continue;
        }
        for (let k = one; k <= 3.2; k += one) {
          if (inside(x, y - k)) {
            at.push(Y * size + X);
            col.push(k < 1.6 * one ? RIM : k < 2 ? SIDE2 : SIDE);
            break;
          }
        }
      }
    }
    return { at, col, wire, wp };
  }
  const INKC = hex("#0c0c1c");
  function paint(s, t, glow, dy) {
    const off = Math.round(dy * Z) * size;
    for (const i of s.at) {
      const j = i + off;
      fb[j - 1] = INKC; fb[j + 1] = INKC; fb[j - size] = INKC; fb[j + size] = INKC;
    }
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
    for (let k = 0; k < s.wire.length; k++) {
      const q = s.wp[k * 2], tone = s.wp[k * 2 + 1];
      let c = WIRE[tone];
      if (glow) {
        const w = (q - t * 2 + 960) % 48;
        c = w < 2 ? WIRE[7] : w < 5 ? WIRE[6] : w < 11 ? WIRE[5] : WIRE[tone + 2];
      }
      fb[s.at[s.wire[k]] + off] = c;
    }
  }
  const low = [build(50, 0), build(43, 0), build(36, 0)];
  const tops = new Map();
  function scene(t) {
    const lift = (1 - Math.cos(t / 48 * TAU)) / 2;
    for (const s of low) paint(s, t, false, 0);
    const key = t > 24 ? 48 - t : t;
    let top = tops.get(key);
    if (!top) tops.set(key, top = build(28 - (2 + lift * 5), 0.35 + lift * 0.65));
    paint(top, t, true, 0);
    const up = lift * 6;
    for (const [x, y, i] of [[7, 17, 0], [61, 31, 1], [12, 31, 2]]) {
      const p = (t + i * 16) % 48;
      if (p < 16) spark(x, y - up + 4, p < 4 || p > 11 ? 2 : 6, "#70e8ff");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return graphene_layers_hi;
},
function(){
const tiltrotor_hi = (() => {
  const S = 76, OX = 4, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const GR = mat(["#4c5670", "#727e9a", "#9ca8c0", "#d8e0f0"], "metal", 1.4);
  const DK = mat(["#303850", "#485470", "#647090", "#a0acc8"], "metal", 1.4);
  const HUB = mat(["#8c1420", "#bc2028", "#e83c38", "#ff9078"]);
  const BLADE = mat(["#8890a8", "#a4aec4", "#c4cce0", "#f4f8ff"]);
  const TIP = mat(["#a87008", "#e09c10", "#ffc828", "#fff090"]);
  // 胴体側（機体と一緒に揺れる固定部分）
  const rear = bake(() => {
    part(() => poly([[16, 25], [23, 24], [40, 40], [31, 41]], DK, 1.8));
    part(() => {
      poly([[5, 30], [11, 30], [18, 41], [12, 45]], GR, 1.8);
      line([[8, 31], [14, 43]], "#727e9a", 2);
      poly([[3, 29], [17, 31], [16, 34], [4, 33]], DK, 1.2);
      line([[6, 33], [10, 33]], "#e83c38", 2);
    });
  });
  const hull = bake(() => {
    part(() => {
      poly([[11, 42], [20, 39], [50, 39], [55, 40.4], [59, 43], [62, 46], [63.4, 49], [61, 52], [58, 54], [45, 55.4], [28, 55], [19, 51]], GR, 4);
      line([[22, 50], [58, 50]], "#4c5670", 2);
      line([[22, 51.2], [58, 51.2]], "#d8e0f0");
      line([[14, 43], [21, 40.6], [32, 40.6]], "#d8e0f0", 2);
      for (const x of [24, 33, 47]) line([[x, 41], [x, 49]], "#727e9a");
      for (let k = 0; k < 4; k++) {
        box(27 + k * 6, 44, 3, 3, mat(["#14385c", "#285888", "#3c78a8", "#90c4ec"]), 0.8, 1);
        dot(27.4 + k * 6, 44.4, "#c0ecff");
      }
      for (let x = 23; x < 58; x += 4) dot(x, 53, "#727e9a", 1);
    });
    part(() => {
      poly([[51, 41], [57, 43], [60.4, 47], [51, 47]], mat(["#14385c", "#1c5c94", "#3c90d0", "#c0ecff"]), 1.6);
      line([[52.4, 42.6], [56.6, 44]], "#ffffff", 2);
      line([[55, 43], [55, 46.6]], "#14385c");
    });
  });
  const front = bake(() => part(() => {
    poly([[33, 39], [45, 39], [42, 45], [35, 45]], GR, 1.8);
    line([[35, 40.4], [42.6, 40.4]], "#d8e0f0", 2);
    line([[36, 43.6], [41, 43.6]], "#4c5670");
  }));
  function rotor(t, ang, px, py, sc, col) {
    const ux = Math.cos(ang), uy = -Math.sin(ang);
    const nx = -uy, ny = ux;
    const hx = px + ux * 11 * sc, hy = py + uy * 11 * sc;
    part(() => {
      seg(px - ux * 5 * sc, py - uy * 5 * sc, px + ux * 7 * sc, py + uy * 7 * sc, 7 * sc, col);
      line([[px - ux * 4 * sc - nx, py - uy * 4 * sc - ny], [px + ux * 6 * sc - nx, py + uy * 6 * sc - ny]], "#d8e0f0", 2);
      seg(px - ux * 2.4 * sc + nx * 3 * sc, py - uy * 2.4 * sc + ny * 3 * sc, px - ux * 2.4 * sc - nx * 3 * sc, py - uy * 2.4 * sc - ny * 3 * sc, 0.7, "#4c5670");
      seg(px + ux * 7 * sc, py + uy * 7 * sc, hx, hy, 3 * sc, DK);
    });
    const R = 17 * sc;
    // 回転面（点描と外周の残像）
    const x0 = Math.max(2, Math.floor(PX(hx - R))), x1 = Math.min(size - 3, Math.ceil(PX(hx + R)));
    const y0 = Math.max(2, Math.floor(PY(hy - R))), y1 = Math.min(size - 3, Math.ceil(PY(hy + R)));
    const wash = hex("#b8d4f8"), edge = hex("#88b0e8");
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const du = U[x] - hx, dv = V[y] - hy;
        const a = (du * nx + dv * ny) / R, b = (du * ux + dv * uy) / (R * 0.36), d = a * a + b * b;
        if (d > 1.06) continue;
        const i = y * size + x;
        if (d > 0.9) {
          const q = (Math.atan2(b, a) / TAU * 90 + t * 3 + 900) % 10;
          if (q < 5) fb[i] = edge;
        } else if (!fb[i] && ((x + y) & 3) === 0 && (y & 1) === 0) fb[i] = wash;
      }
    }
    const sp = t * TAU / 12;
    part(() => {
      for (const d of [0, TAU / 3, TAU * 2 / 3]) {
        const c = Math.cos(sp + d) * R, s = Math.sin(sp + d) * R * 0.36;
        const ex = hx + nx * c + ux * s, ey = hy + ny * c + uy * s;
        const mx = hx + (ex - hx) * 0.8, my = hy + (ey - hy) * 0.8;
        seg(hx, hy, mx, my, 1.6 * sc + 0.4, BLADE, 2.6 * sc + 0.4);
        seg(mx, my, ex, ey, 2.6 * sc + 0.4, TIP, 2 * sc + 0.4);
      }
    }, "#283048");
    part(() => {
      ell(hx, hy, 2.8 * sc, 2.8 * sc, HUB);
      dot(hx - sc, hy - sc, "#ffd0c0");
    });
  }
  function scene(t) {
    const f = t < 14 ? 0 : t < 26 ? (t - 14) / 12 : t < 38 ? 1 : 1 - (t - 38) / 10;
    const ang = (1 - f) * Math.PI / 2;
    const ox = f * 3 - 1;
    const oy = 2 - (Math.sin(t / 48 * TAU) * 1.5 + f * 2);
    rotor(t, ang, 17 + ox, 25 + oy, 0.65, DK);
    stamp(rear, ox, oy);
    stamp(hull, ox, oy);
    part(() => {
      for (const x of [28, 54]) {
        seg(x + ox, 54.6 + oy, x + ox, 58 + oy - f * 2, 1.8, BLADE);
        ell(x + ox, 59 + oy - f * 3, 2.6, 2.4, mat(["#181c28", "#2c3040", "#484c60", "#808498"]));
        dot(x + ox, 59 + oy - f * 3, "#c4cce0");
      }
    });
    stamp(front, ox, oy);
    rotor(t, ang, 39 + ox, 39 + oy, 1, GR);
    if (f < 0.5) {
      for (let k = 0; k < 5; k++) {
        const x = 18 + k * 10, y = 61 + ((t + k * 3) % 6);
        line([[x, y], [x, y + 1.4]], "#a8c4e8", 2);
        dot(x + 2.4, y - 0.6, "#c8dcf4", 1);
      }
    } else {
      for (let k = 0; k < 4; k++) {
        const x = 16 - ((t * 2 + k * 5) % 14), y = 48 + k * 5;
        line([[x, y], [x + 4, y]], "#70a0e0", 2);
        line([[x + 4, y], [x + 8, y]], "#b8d4f8");
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tiltrotor_hi;
},
function(){
const ice_house_hi = (() => {
  const S = 76, OX = 4, OY = 4;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const WD = mat(["#3c1c10", "#62301a", "#8a4a24", "#c07c40"], "grain", 1.3);
  const DOOR = mat(["#4a2410", "#74401c", "#9c5c2c", "#d09450"], "grain", 1.2);
  const ROCK = mat(["#4c4854", "#6e6a78", "#948e9a", "#c4bec8"], "stone", 1.3);
  const ICE = mat(["#3890c8", "#60c0e8", "#a8e8f8", "#ffffff"], "soft", 1.3);
  const IRON = mat(["#24242c", "#3c3c48", "#5c5c6c", "#9c9cb0"], "speck");
  const house = bake(() => {
    part(() => {
      poly([[4, 56], [64, 56], [66.4, 66], [1.6, 66]], mat(["#38602c", "#4c7c38", "#689c48", "#a0cc6c"], "speck"), 1.8);
      for (let i = 0; i < 40; i++) {
        const x = 5 + h2(i, 8) * 59, y = 60 + h2(i, 9) * 5;
        line([[x, y], [x + 0.6, y - 1.8]], i % 3 ? "#a0cc6c" : "#38602c");
      }
    });
    part(() => {
      const roof = [[34, 7], [45, 13], [51, 20], [56, 28], [61, 40], [66, 54], [62, 58], [58, 55], [53, 60], [15, 60], [10, 55], [6, 58], [2, 54], [7, 40], [12, 28], [17, 20], [23, 13]];
      poly(roof, mat(["#6a4818", "#96702c", "#bc9444", "#e8c870"], "straw", 1), 4);
      clip(() => {
        for (let i = 0; i < 420; i++) {
          const x = 3 + h2(i, 1) * 62, y = 9 + h2(i, 2) * 48;
          const d = (x - 34) * 0.1;
          line([[x, y], [x + d, y + 2.6 + h2(i, 3) * 2.4]], ["#f4dc8c", "#846020", "#d4ac54", "#a88434"][i % 4]);
        }
        for (const band of [[[13, 29], [23, 26], [34, 28], [45, 26], [55, 29]], [[6, 44.6], [20, 40], [34, 43], [48, 40], [62, 44.6]]]) {
          trail(band, 2.2, mat(["#3c2408", "#6a4818", "#8c6428", "#c09448"], "cloth"));
          line(band.map(p => [p[0], p[1] + 2]), "#6a4818", 2);
          for (let k = 0; k < band.length - 1; k++) {
            const a = band[k], b = band[k + 1];
            for (const q of [0.2, 0.7]) {
              const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
              line([[x - 0.8, y - 1], [x + 0.8, y + 1]], "#e8c870");
              line([[x + 0.8, y - 1], [x - 0.8, y + 1]], "#e8c870");
            }
          }
        }
      });
    });
    part(() => {
      poly([[24, 11], [34, 6], [44, 11], [44, 15], [34, 11], [24, 15]], mat(["#4a2c10", "#74481c", "#98682c", "#cc9c50"], "straw"), 1.4);
      for (let x = 26; x < 44; x += 3) line([[x, 14 - Math.abs(x - 34) * -0.35 - 3.4], [x + 0.6, 15 - Math.abs(x - 34) * -0.35 - 3.4]], "#3c2408");
    });
    part(() => {
      for (const s of [-1, 1]) {
        seg(34 - s * 6, 14, 34 + s * 7, 3, 2.4, WD);
        ell(34 + s * 7, 3.2, 1, 1, mat(["#8a5c34", "#b07c48", "#e4ac6c", "#ffd8a0"]));
      }
      ell(34, 8.6, 1.4, 1.4, IRON);
    });
    part(() => {
      poly([[21, 40], [34, 33], [47, 40], [45, 42], [34, 36], [23, 42]], WD, 1.4);
      box(21, 40, 26, 22, WD, 0.8, 1.8);
      for (const x of [22.4, 45]) for (const y of [43, 58]) dot(x, y, "#c07c40");
    });
  });
  const dark = bake(() => part(() => box(24, 43, 20, 18, "#3c1c10", 0.3)));
  const icy = bake(() => {
    part(() => {
      box(24, 43, 20, 18, mat(["#0c2448", "#122e58", "#183c68", "#28548c"], "soft", 0.3), 0.3, 1);
      line([[25, 44], [28, 47]], "#28548c", 2);
    });
    for (const [x, y, w, h] of [[30, 46, 8, 7], [25, 52, 9, 8], [35, 53, 8, 7]]) part(() => {
      box(x, y, w, h, ICE, 1.6, 2.4);
      line([[x + 1.4, y + 2.6], [x + 1.4, y + 1], [x + 3.6, y + 1]], "#ffffff", 2);
      line([[x + 3, y + 2.6], [x + 4.4, y + 4]], "#ffffff");
      line([[x + w - 3, y + 2], [x + w - 4.4, y + 4], [x + w - 3.4, y + h - 2.4]], "#60c0e8");
    }, "#14406c");
  });
  const stones = bake(() => part(() => {
    for (const x of [17, 51]) {
      ell(x, 59, 5, 3.6, ROCK);
      line([[x - 3, 58], [x, 59.4], [x + 3, 58.6]], "#4c4854");
    }
    box(22, 61, 24, 3, ROCK, 1, 1.2);
    for (const x of [30, 38]) line([[x, 61], [x + 0.4, 63.4]], "#4c4854", 2);
  }));
  function scene(t) {
    const open = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 36 ? 1 : t < 46 ? 1 - (t - 36) / 10 : 0;
    stamp(house);
    stamp(open > 0 ? icy : dark);
    const w = 20 * (1 - open * 0.78), dw = Math.max(4, w);
    part(() => {
      box(24, 43, dw, 18, DOOR, 0.6, 1.4);
      for (let x = 28; x < 24 + w - 1; x += 4) {
        line([[x, 43.6], [x, 60]], "#62301a", 2);
        line([[x + 0.8, 43.6], [x + 0.8, 60]], "#d09450");
      }
      for (const y of [46, 56]) {
        box(24, y, dw - 1, 2, IRON, 0.3, 0.8);
        for (let x = 25; x < 23 + dw - 1; x += 3) dot(x, y + 0.6, "#c4c4d4", 1);
      }
    });
    if (w > 8) part(() => {
      ell(24 + w - 3, 52, 1.6, 1.6, mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]));
      dot(23.5 + w - 3, 51.4, "#ffffff", 1);
    });
    stamp(stones);
    if (open > 0.3) {
      for (let i = 0; i < 6; i++) {
        const p = (t * 1 + i * 6) % 18;
        const s = i % 2 ? 1 : -1;
        const x = 36 + s * (3 + p * 1.1), y = 59 + (i % 3) - p * 0.15;
        const r = 1.4 + p * 0.12;
        // 冷気は縁を点描でほぐした小さな雲
        for (const [ox, oy, q] of [[0, 0, 1], [s * 1.6, -0.7, 0.75], [-s * 1.5, 0.5, 0.6]]) {
          const cx = x + ox, cy = y + oy, rx = (r + 1) * q, ry = r * q * 0.75;
          scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, px, py) => {
            const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
            if (d > 1 || (d > 0.45 && (px + py) % 2) || (p > 12 && px % 2)) return 0;
            return hex(b < -0.15 ? "#ffffff" : b < 0.4 ? "#e0f6ff" : "#b8e0f4");
          });
        }
      }
      spark(39, 46, t % 8 < 4 ? 6 : 2, "#a8f0ff");
      spark(48, 34, t % 12 < 6 ? 4 : 2, "#a8f0ff");
      spark(19, 37, (t + 6) % 12 < 6 ? 4 : 2, "#a8f0ff");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ice_house_hi;
},
function(){
const battery_saver_hi = (() => {
  const S = 76, OX = 4, OY = 3;
  const size = 164, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const fb = new Uint32Array(frameData.data.buffer);
  const Z = size * 0.97 / S;
  const PX = u => (u + OX + 0.5 - S / 2) * Z + size / 2;
  const PY = v => (v + OY + 0.5 - S / 2) * Z + size / 2;
  const U = new Float32Array(size), V = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    U[i] = (i + 0.5 - size / 2) / Z + S / 2 - OX - 0.5;
    V[i] = (i + 0.5 - size / 2) / Z + S / 2 - OY - 0.5;
  }
  const scratch = new Uint32Array(size * size), list = new Int32Array(size * size);
  let T = fb, count = 0, clipping = false;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  const hexCache = {};
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = pack(n >> 16, n >> 8, n);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(r + ((b & 255) - r) * t + 0.5, g + (((b >> 8) & 255) - g) * t + 0.5, bl + (((b >> 16) & 255) - bl) * t + 0.5);
  }
  const INK = hex("#251728"), WHITE = hex("#ffffff");
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    const s = fx * fx * (3 - 2 * fx), q = fy * fy * (3 - 2 * fy);
    return a + (b - a) * s + (c - a) * q + (a - b - c + d) * s * q;
  }

  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    wood: (x, y) => (vn(x * 0.05, y * 0.42) - 0.5) * 0.24 + (Math.sin(y * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    grain: (x, y) => (vn(x * 0.42, y * 0.05) - 0.5) * 0.24 + (Math.sin(x * 0.9 + vn(x * 0.07, y * 0.07) * 7) > 0.86 ? -0.12 : 0),
    metal: (x, y) => (vn(x * 0.04, y * 0.6) - 0.5) * 0.1 + (((x + y) % 41 + 41) % 41 < 4 ? 0.13 : 0),
    stone: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.22 + (h2(x, y) > 0.93 ? -0.16 : h2(x, y) < 0.05 ? 0.13 : 0),
    cloth: (x, y) => (x % 3 === 0 ? -0.055 : y % 3 === 0 ? 0.05 : 0) + (vn(x * 0.09, y * 0.09) - 0.5) * 0.08,
    straw: (x, y) => (vn(x * 0.7, y * 0.09) - 0.5) * 0.38 + (h2(x, y) > 0.94 ? 0.14 : 0),
    skin: (x, y) => (vn(x * 0.13, y * 0.13) - 0.5) * 0.05,
    speck: (x, y) => (h2(x, y) > 0.9 ? 0.12 : h2(x, y) < 0.08 ? -0.1 : 0) + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fiber: (x, y) => (vn(x * 0.55, y * 0.16) - 0.5) * 0.2 + ((y + (vn(x * 0.2, 3) * 3 | 0)) % 5 === 0 ? -0.08 : 0)
  };

  const mats = new Map();
  // 暗→明の4色から陰影用の階調を作る
  function mat(colors, tex, k) {
    const key = colors.join() + (tex || "") + (k || "");
    let m = mats.get(key);
    if (m) return m;
    const c = colors.map(hex);
    const src = [mix(c[0], INK, 0.45), c[0], c[1], c[2], c[3], mix(c[3], WHITE, 0.55)];
    const r = new Uint32Array(24);
    for (let i = 0; i < 24; i++) {
      const f = i / 23 * 5, j = Math.min(4, f | 0);
      r[i] = mix(src[j], src[j + 1], f - j);
    }
    m = { r, tex: tex ? TX[tex] : TX.soft, k: k || 0.8 };
    mats.set(key, m);
    return m;
  }
  function toMat(m) { return typeof m === "string" ? hex(m) : Array.isArray(m) ? mat(m) : m; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, nx, ny, nz, x, y, g) {
    if (typeof m === "number") return m;
    const lt = cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22, 0, 1);
    const v = 0.6 + (lt - 0.766) * m.k + g + m.tex(x, y);
    const k = (v * 23 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 1.2 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 23 ? 23 : k];
  }
  function put(i, c) {
    if (clipping && !T[i]) return;
    if (T === scratch && !scratch[i]) list[count++] = i;
    T[i] = c;
  }
  function scan(u0, v0, u1, v1, fn) {
    const xa = Math.max(2, Math.floor(PX(u0)) - 1), xb = Math.min(size - 3, Math.ceil(PX(u1)) + 1);
    const ya = Math.max(2, Math.floor(PY(v0)) - 1), yb = Math.min(size - 3, Math.ceil(PY(v1)) + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(U[x], V[y], x, y);
        if (c) put(y * size + x, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, tilt) {
    m = toMat(m);
    rx += 0.4; ry += 0.4;
    const flat = tilt === undefined ? 1 : tilt;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, d = a * a + b * b;
      if (d > 1) return 0;
      const nx = a * flat, ny = b * flat;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function box(px, py, w, h, m, r, bv) {
    m = toMat(m);
    const x0 = px - 0.5, y0 = py - 0.5, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    const rad = Math.min(r === undefined ? 0.7 : r, hw, hh), b = bv === undefined ? Math.min(2, hw, hh) : bv;
    scan(x0, y0, x0 + w, y0 + h, (u, v, x, y) => {
      const du = u - cx, dv = v - cy, qx = Math.abs(du) - (hw - rad), qy = Math.abs(dv) - (hh - rad);
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const d = len + Math.min(Math.max(qx, qy), 0) - rad;
      if (d > 0) return 0;
      let nx = 0, ny = 0;
      if (b > 0 && d > -b) {
        const t = (1 + d / b) * 0.85;
        if (len > 0) { nx = ax / len * t; ny = ay / len * t; } else if (qx > qy) nx = t; else ny = t;
        if (du < 0) nx = -nx;
        if (dv < 0) ny = -ny;
      }
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, -du / w * 0.07 - dv / h * 0.12);
    });
  }
  function poly(p, m, bv) {
    m = toMat(m);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9, area = 0;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const edges = [];
    for (let i = 0; i < n; i++) {
      const q = p[i], s = p[(i + 1) % n], ex = s[0] - q[0], ey = s[1] - q[1], l = Math.hypot(ex, ey) || 1;
      edges.push([q[0], q[1], ex, ey, l * l, (area > 0 ? ey : -ey) / l, (area > 0 ? -ex : ex) / l]);
    }
    const bev = bv === undefined ? 2 : bv, w = c - a || 1, h = d - b || 1;
    scan(a, b, c, d, (u, v, x, y) => {
      let inside = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0; i < n; i++) {
        const e = edges[i], du = u - e[0], dv = v - e[1];
        if ((dv < 0) !== (dv < e[3]) && du < e[2] * dv / e[3]) inside = !inside;
        const t = cl((du * e[2] + dv * e[3]) / e[4], 0, 1), qx = du - t * e[2], qy = dv - t * e[3], q = qx * qx + qy * qy;
        if (q < best) { best = q; bx = e[5]; by = e[6]; }
      }
      if (!inside) return 0;
      if (typeof m === "number") return m;
      const t = bev > 0 ? Math.max(0, 1 - Math.sqrt(best) / bev) * 0.85 : 0, nx = bx * t, ny = by * t;
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, -((u - a) / w - 0.5) * 0.07 - ((v - b) / h - 0.5) * 0.12);
    });
  }
  // 太さ w の線。w2 を指定すると先細りになる
  function seg(x0, y0, x1, y1, w, m, w2) {
    m = toMat(m);
    const r0 = w / 2, r1 = (w2 === undefined ? w : w2) / 2, R = Math.max(r0, r1);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v, x, y) => {
      const t = cl(((u - x0) * dx + (v - y0) * dy) / L2, 0, 1);
      const qx = u - x0 - t * dx, qy = v - y0 - t * dy, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      const nx = qx / r, ny = qy / r;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  function trail(p, w, m) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, m);
  }
  function ring(cx, cy, rx, ry, th, m) {
    m = toMat(m);
    rx += 0.3; ry += 0.3;
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (u, v, x, y) => {
      const a = (u - cx) / rx, b = (v - cy) / ry, e = Math.sqrt(a * a + b * b);
      if (e > 1 || e === 0) return 0;
      const p = (u - cx) / Math.max(0.3, rx - th), q = (v - cy) / Math.max(0.3, ry - th), f = Math.sqrt(p * p + q * q);
      if (f <= 1) return 0;
      const s = cl(((f - 1) - (1 / e - 1)) / ((f - 1) + (1 / e - 1) || 1), -1, 1);
      const nx = a / e * s, ny = b / e * s;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, 0);
    });
  }
  // 画素単位の細い線
  function pline(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) {
        for (let b = 0; b < w; b++) {
          const qx = x + a, qy = y + b;
          if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) put(qy * size + qx, c);
        }
      }
    }
  }
  function line(p, c, w) {
    c = hex(c);
    w = w || 1;
    const o = (w - 1) / 2;
    for (let i = 1; i < p.length; i++) pline(PX(p[i - 1][0]) - 0.5 - o, PY(p[i - 1][1]) - 0.5 - o, PX(p[i][0]) - 0.5 - o, PY(p[i][1]) - 0.5 - o, c, w);
  }
  function dot(u, v, c, w) { line([[u, v], [u, v]], c, w || 2); }
  function clip(fn) {
    clipping = true;
    fn();
    clipping = false;
  }
  function inkOf(c) { return pack(18 + (c & 255) * 0.2, 9 + ((c >> 8) & 255) * 0.16, 28 + ((c >> 16) & 255) * 0.2); }
  function draw(fn) {
    T = scratch;
    count = 0;
    fn();
    T = fb;
  }
  // 部品を描き、濃い輪郭線つきで重ねる
  function part(fn, ink) {
    draw(fn);
    const fixed = ink ? hex(ink) : 0;
    for (let k = 0; k < count; k++) {
      const i = list[k], c = fixed || inkOf(scratch[i]);
      if (!scratch[i - 1]) fb[i - 1] = c;
      if (!scratch[i + 1]) fb[i + 1] = c;
      if (!scratch[i - size]) fb[i - size] = c;
      if (!scratch[i + size]) fb[i + size] = c;
    }
    for (let k = 0; k < count; k++) {
      const i = list[k];
      fb[i] = scratch[i];
      scratch[i] = 0;
    }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn, ink) {
    const keep = fb.slice();
    fb.fill(0);
    fn();
    let n = 0;
    for (let i = 0; i < fb.length; i++) if (fb[i]) n++;
    const at = new Int32Array(n), col = new Uint32Array(n);
    for (let i = 0, k = 0; i < fb.length; i++) if (fb[i]) { at[k] = i; col[k++] = fb[i]; }
    fb.set(keep);
    return { at, col };
  }
  function stamp(s, du, dv) {
    const off = Math.round((dv || 0) * Z) * size + Math.round((du || 0) * Z);
    for (let k = 0; k < s.at.length; k++) fb[s.at[k] + off] = s.col[k];
  }
  // きらめき（r は腕の長さ・画素）
  function spark(u, v, r, c, core) {
    const x = Math.round(PX(u) - 0.5), y = Math.round(PY(v) - 0.5), a = hex(c), b = hex(core || "#ffffff");
    const set = (dx, dy, col) => {
      const qx = x + dx, qy = y + dy;
      if (qx > 1 && qy > 1 && qx < size - 2 && qy < size - 2) fb[qy * size + qx] = col;
    };
    set(0, 0, b);
    for (let k = 1; k <= r; k++) {
      const col = k <= r / 2 ? b : a;
      set(-k, 0, col); set(k, 0, col); set(0, -k, col); set(0, k, col);
    }
    if (r > 2) { set(-1, -1, a); set(1, -1, a); set(-1, 1, a); set(1, 1, a); }
  }

  const OR = mat(["#a84808", "#d86810", "#fc8c1c", "#ffc468"], "soft", 1.3);
  const LF = mat(["#14601c", "#229030", "#48c444", "#b4f478"], "speck", 1.2);
  const VINE = mat(["#145418", "#1c7824", "#32a434", "#8ce45c"], "speck", 1.2);
  const SILVER = mat(["#70788c", "#98a0b4", "#c8d0e0", "#ffffff"], "metal", 1.4);
  const shell = bake(() => {
    part(() => {
      box(27, 3, 14, 7, SILVER, 1.4, 2);
      line([[29, 4.6], [37, 4.6]], "#ffffff", 2);
    });
    part(() => {
      box(17, 9, 34, 54, OR, 4, 3.2);
      box(19, 8.6, 30, 1.6, "#ffa838", 0.6);
      box(19, 62, 30, 1.4, "#a84808", 0.6);
      line([[19, 13], [19, 56]], "#ffc468", 2);
      line([[49.4, 15], [49.4, 58]], "#d86810", 2);
    });
    part(() => {
      box(22, 13, 24, 44, mat(["#181020", "#20141f", "#241828", "#3c2c40"], "soft", 0.6), 2, 1.6);
      line([[22, 55], [22, 14], [44, 14]], "#140c18", 2);
    }, "#7a2c04");
  });
  const SEG = {
    hi: mat(["#e87010", "#ff9820", "#ffc038", "#fff4b0"]),
    mid: mat(["#d86408", "#ff8814", "#ffac28", "#ffe490"]),
    low: mat(["#c05008", "#e86c10", "#ff8c1c", "#ffc870"]),
    soon: mat(["#6c3818", "#8c4c20", "#ac6028", "#d88c44"]),
    off: mat(["#342430", "#40303c", "#4c3844", "#6c545c"])
  };
  const vine = pts => bake(() => part(() => {
    trail(pts, 2.4, VINE);
    line(pts.map(p => [p[0], p[1] - 0.6]), "#8ce45c");
    for (let i = 1; i < pts.length; i++) {
      const x = (pts[i - 1][0] + pts[i][0]) / 2, y = (pts[i - 1][1] + pts[i][1]) / 2;
      line([[x - 0.4, y + 0.2], [x + 0.6, y + 1]], "#145418");
    }
  }, "#0c3814"));
  const vines = bake(() => {
    for (const pts of [[[13, 63], [11, 55], [20, 58], [30, 58.4], [40, 57], [52, 52]], [[52, 52], [55, 42], [50, 36], [42, 35], [33, 36], [24, 35], [15, 32]], [[15, 32], [13, 23], [16, 14], [23, 10]], [[50, 36], [53, 26], [52, 14]]]) stamp(vine(pts));
  });
  function leaf(x, y, a, len) {
    if (len < 2) return;
    const ux = Math.cos(a), uy = Math.sin(a);
    const P = (u, v) => [x + ux * u * len - uy * v * len, y + uy * u * len + ux * v * len];
    part(() => {
      poly([P(0, 0), P(0.15, -0.25), P(0.4, -0.38), P(0.7, -0.31), P(1, 0), P(0.7, 0.31), P(0.4, 0.38), P(0.15, 0.25)], LF, 1.6);
      line([P(0, 0), P(0.82, 0)], "#b4f478", 2);
      for (const q of [0.28, 0.52]) {
        line([P(q, 0), P(q + 0.18, -0.2)], "#8ce45c");
        line([P(q, 0), P(q + 0.18, 0.2)], "#229030");
      }
    }, "#0c3814");
  }
  function scene(t) {
    const br = (1 - Math.cos(t / 24 * TAU)) / 2;
    const grow = (1 - Math.cos(t / 48 * TAU)) / 2;
    stamp(shell);
    for (let i = 0; i < 4; i++) {
      const y = Math.round(47 - i * 10.6);
      const lv = (1 - Math.cos(t / 24 * TAU - i * 0.7)) / 2;
      const on = i < 2;
      const m = on ? (lv > 0.66 ? SEG.hi : lv > 0.33 ? SEG.mid : SEG.low) : (i === 2 && br > 0.55 ? SEG.soon : SEG.off);
      box(24, y, 20, 8, m, 1.4, 2);
      line([[25.6, y + 1], [on ? 38 : 30, y + 1]], on ? "#fff4b0" : "#6c545c", 2);
      if (on) line([[25.6, y + 2.6], [25.6, y + 5]], "#ffe490");
    }
    stamp(vines);
    const br2 = Math.sin(t / 24 * TAU) * 0.12;
    leaf(12, 57, -2.5 + br2, 10);
    leaf(13, 63, 0.1 - br2, 10);
    leaf(54, 45, 0.5 + br2, 11);
    leaf(30, 58, 1.0 - br2, 8);
    leaf(14, 27, 3.5 + br2, 10);
    leaf(53, 27, 0.7 - br2, 8);
    leaf(52, 14, -0.9 + br2, 5 + grow * 7);
    leaf(52, 14, 0.4 - br2, 4 + grow * 6);
    leaf(17, 13, -2.3 + br2, 4 + grow * 4);
    for (const [x, y, i] of [[9, 14, 0], [61, 27, 1], [59, 58, 2]]) {
      const p = (t + i * 8) % 24;
      if (p < 12) spark(x, y, p < 3 || p > 8 ? 2 : 6, "#ffd048");
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return battery_saver_hi;
}
]);
