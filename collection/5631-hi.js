window.pixelBatch("5631-hi",[
function(){
const uv_dish_sterilizer_hi = (() => {
  const S = 68, OX = 0, OY = 0;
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

  const SILVER = mat(["#8c94ac", "#bcc4d8", "#e4e9f4", "#ffffff"], "metal", 1.1);
  const CHINA = [mat(["#9ca4bc", "#ccd4e4", "#eef0f8", "#ffffff"], "skin", 1.1), mat(["#8880c8", "#c0b8f0", "#e8e4ff", "#ffffff"], "skin", 1.1)];
  const shell = bake(() => {
    part(() => {
      box(13, 60, 7, 3, "#5a6078");
      box(48, 60, 7, 3, "#5a6078");
    });
    part(() => {
      box(9, 7, 50, 53, SILVER, 3, 2.4);
      box(12, 11, 44, 39, "#4a526c", 1);
      for (const [x, y] of [[11, 9], [56, 9], [11, 57], [56, 57]]) { dot(x, y, "#8c94ac"); dot(x, y - 0.4, "#ffffff", 1); }
    });
  });
  // 庫内（0:消灯 1:点灯 2:点灯の明滅）
  const insides = [["#3c4864", "#54607c", "#6c7a98", "#8c98b4"], ["#4c2cb0", "#7248dc", "#9c74f4", "#d0b8ff"], ["#5c38c8", "#8a5cf0", "#b48cff", "#f0e0ff"]].map((c, mode) => bake(() => {
    const china = CHINA[mode ? 1 : 0];
    part(() => {
      box(13, 12, 42, 37, mat(c, "soft", 0.3), 0.5, 0);
      box(15, 14, 38, 11, c[2], 2, 0);
      box(15, 32, 38, 12, c[2], 2, 0);
      box(17, 12, 34, 2, c[3], 0.8, 0);
      for (const y of [29, 46]) {
        box(13, y, 42, 2, mat(["#8c94ac", "#a8b0c8", "#d0d8e8", "#ffffff"], "metal"), 0.3, 0.8);
        for (let x = 16; x < 54; x += 3) line([[x, y + 1.8], [x, y + 3]], "#a0a8c0");
      }
    });
    for (const x of [20, 27, 34]) part(() => {
      ell(x, 22, 3.8, 7, china);
      ell(x + 0.6, 22, 2.4, 5, mode ? "#a89ce0" : "#b8c0d4");
      ell(x + 0.6, 22, 1.6, 4, china);
      line([[x - 2.4, 18], [x - 2.8, 22], [x - 2.4, 26]], "#5878e0", 2);
      dot(x - 1, 17, "#ffffff");
    });
    for (const [x, col] of [[41, ["#a83830", "#d04c40", "#f06858", "#ffa890"]], [49, ["#187868", "#249888", "#38b8a8", "#98ecd8"]]]) part(() => {
      ring(x + 3, 23.5, 3.2, 3.2, 1.3, mat(col));
      box(x - 3, 19, 7, 10, mat(col), 1.6, 2.4);
      box(x - 3, 19, 7, 1.6, "#f4f8ff", 0.4);
      line([[x - 1.6, 21], [x - 1.6, 27]], col[3], 2);
    });
    for (const x of [20, 31]) part(() => {
      poly([[x - 5.4, 37], [x + 6.4, 37], [x + 5.4, 42], [x + 3, 45.4], [x - 2, 45.4], [x - 4.4, 42]], china, 2.6);
      line([[x - 4.4, 39.6], [x + 5.4, 39.6]], "#e87858", 2);
      for (let k = -3; k <= 4; k += 2) dot(x + k + 0.3, 41.4, "#5878e0", 1);
      line([[x - 4.6, 37.6], [x + 5.6, 37.6]], "#ffffff");
    });
    part(() => {
      poly([[40, 34], [50.4, 34], [48.4, 45.4], [42, 45.4]], mat(["#6890c8", "#a8d8f0", "#d0f0ff", "#ffffff"]), 1.8);
      line([[40.6, 35], [49.6, 35]], "#ffffff");
      line([[42, 36], [43, 43.6]], "#ffffff", 2);
      line([[47.6, 37], [46.8, 43]], "#8cb8e0");
    });
  }));
  const panel = bake(() => {
    part(() => box(13, 51, 42, 7, mat(["#60687c", "#8890a8", "#a8b0c4", "#d0d8e8"], "metal"), 1.6, 1.4));
    part(() => box(38, 53, 13, 3, "#30384c", 0.6));
    for (const x of [32, 35]) part(() => { ell(x, 54.4, 1, 1, SILVER); });
  });
  function scene(t) {
    const open = t < 6 ? 1 : t < 12 ? 1 - (t - 5) / 7 : t < 40 ? 0 : (t - 39) / 9;
    const lit = t >= 13 && t < 40;
    const pulse = lit && Math.floor(t / 4) % 2 === 0;
    stamp(shell);
    stamp(insides[lit ? (pulse ? 2 : 1) : 0]);
    stamp(panel);
    part(() => ell(20, 54.4, 2, 2, mat(lit ? ["#189880", "#30d0b0", "#60ffe0", "#e0fff8"] : ["#203c38", "#2c504c", "#386860", "#609890"])));
    part(() => ell(27, 54.4, 2, 2, mat(lit ? ["#6838c0", "#9868f0", "#c8a0ff", "#f4e8ff"] : ["#302448", "#443460", "#584878", "#8874a8"])));
    if (lit) box(38.8, 53.8, Math.min(11.4, (t - 13) / 2.4 + 1), 1.4, "#80f0ff", 0);
    const w = 44 - open * 39, sk = open * 4, x1 = 12 + w;
    part(() => {
      seg(12, 11, x1, 11 - sk, 2, SILVER);
      seg(12, 49, x1, 49 + sk, 2, mat(["#6c7490", "#8c94ac", "#aab2cc", "#e4e9f4"], "metal"));
      seg(12, 11, 12, 49, 2, SILVER);
      seg(x1, 11 - sk, x1, 49 + sk, 2.2, SILVER);
      for (const y of [15, 44]) box(10.6, y, 2.8, 4, "#6c7490", 0.4);
    });
    if (w > 10) part(() => box(x1 - 4, 24, 2.2, 12, mat(["#98a4c0", "#c8d2e4", "#f8fbff", "#ffffff"], "metal"), 1));
    const gl = lit ? "#e8d8ff" : "#d8f0ff";
    for (let k = 0; k < w / 4; k += 0.5) {
      dot(15 + k, 27 - k, gl, 2);
      dot(17 + k, 28 - k, gl, 1);
      if (k < 7) dot(18 + k, 45 - k, gl, 1);
    }
    if (lit) {
      [[18, 17], [46, 16], [33, 35], [50, 41], [17, 43], [37, 19]].forEach(([x, y], i) => {
        const p = (t + i * 5) % 12;
        if (p < 8) spark(x, y, p < 2 || p > 5 ? 2 : 6, i % 2 ? "#e0c8ff" : "#a8e8ff");
      });
      for (let k = 0; k < 6; k++) {
        const a = 14 + k * 7 + (t % 4), b = 14 + k * 7 + ((t + 2) % 4);
        line([[6, a], [6, a + 1.6]], "#a878ff", 2);
        line([[61.6, b], [61.6, b + 1.6]], "#a878ff", 2);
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
return uv_dish_sterilizer_hi;
},
function(){
const water_brush_hi = (() => {
  const S = 68, OX = 4, OY = -2;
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

  const BLUE = mat(["#2858a0", "#3878c8", "#58a0e8", "#c0e4ff"], "soft", 1.2);
  const CLEAR = mat(["#8cb4d0", "#bcdcec", "#def2fa", "#ffffff"], "skin", 1.1);
  const tx = 17, ty = 50, ux = 0.69, uy = -0.724, nx = 0.724, ny = 0.69;
  const P = (u, v) => [tx + ux * u + nx * v, ty + uy * u + ny * v];
  const paper = bake(() => part(() => {
    ell(27, 55, 23, 8, mat(["#c8bcac", "#e4dccc", "#f8f4e8", "#fffdf6"], "speck"), 0.3);
    ell(27, 54.2, 21.4, 6.6, mat(["#e4dccc", "#f8f4e8", "#fffdf6", "#ffffff"], "speck"), 0.2);
  }, "#8a7a78"));
  const nib = bake(() => part(() => {
    poly([P(0, 0), P(2.4, -1.8), P(5, -3.2), P(8, -3.7), P(10, -3.5), P(13, -2.5), P(13, 2.5), P(10, 3.5), P(7, 3.6), P(5, 3), P(2, 1.4)], mat(["#24182c", "#40304c", "#5c4868", "#9880a8"], "soft", 1.3), 2.6);
    trail([P(3, -1), P(7, -2), P(11, -1.6)], 0.7, "#b8a0cc");
    for (const v of [-1.6, 0.2, 1.8]) line([P(2.4, v * 0.3), P(8, v), P(12.6, v * 0.8)], v < 0 ? "#7c6490" : "#24182c");
    trail([P(0, 0), P(4, -0.4)], 1.4, "#48b8f0");
    line([P(0.4, -0.2), P(3, -0.8)], "#c8f0ff", 2);
  }));
  const grip = bake(() => part(() => {
    poly([P(12, -3.5), P(20, -4.5), P(20, 4.5), P(12, 3.5)], BLUE, 3);
    for (const u of [14, 16, 18]) { line([P(u, -3.8), P(u, 3.8)], "#2858a0", 2); line([P(u + 0.6, -3.8), P(u + 0.6, 3.8)], "#8cc8f8"); }
    line([P(12.6, -2.6), P(19.6, -3.4)], "#e0f4ff", 2);
  }));
  const tail = bake(() => part(() => {
    poly([P(46, -5), P(53, -4.6), P(55.2, -3.2), P(56.4, -1), P(56.4, 1), P(55.2, 3.2), P(53, 4.6), P(46, 5)], BLUE, 3.4);
    line([P(48, -4.8), P(48, 4.8)], "#2858a0", 2);
    line([P(49.2, -4.6), P(49.2, 4.6)], "#c0e4ff");
    line([P(50, -2.8), P(54, -2.2)], "#ffffff", 2);
  }));
  function scene(t) {
    const sq = t >= 10 && t < 30 ? Math.sin((t - 10) / 20 * Math.PI) : 0;
    stamp(paper);
    const q = (t - 16 + 48) % 48;
    for (const [d, col] of [[0, "#48b8f0"], [7, "#f078b0"], [14, "#a880f0"]]) {
      const a = q - d;
      if (a >= 0 && a < 24) {
        const r = 4 + a * 0.65;
        ring(19, 55, r, r * 0.32, a < 14 ? 1.8 : 0.9, col);
        ring(19, 55, r + 1.2, r * 0.32 + 0.4, 0.5, mix(hex(col), WHITE, 0.55));
      }
    }
    ell(19, 55, 4 + sq * 2, 1.6 + sq * 0.6, "#48b8f0");
    ell(18.4, 54.6, 2.4 + sq * 1.4, 0.8 + sq * 0.3, "#8cd8ff");
    dot(17, 54.4, "#ffffff");
    stamp(nib);
    stamp(grip);
    const half = 6 - sq * 2;
    part(() => {
      poly([P(20, -5.5), P(25, -5.5), P(28, -(5.5 + half) / 2), P(31, -half), P(34, -(5.8 + half) / 2), P(37, -5.8), P(46, -5.8), P(46, 5.8), P(37, 5.8), P(34, (5.8 + half) / 2), P(31, half), P(28, (5.5 + half) / 2), P(25, 5.5), P(20, 5.5)], CLEAR, 2.6);
      poly([P(22, -3), P(26, -3), P(31, -half + 2.6), P(37, -3.3), P(43, -3.3), P(43, 3.3), P(37, 3.3), P(31, half - 2.6), P(26, 3), P(22, 3)], mat(["#2c80c4", "#48a4e0", "#6cc8f4", "#b0e8ff"], "soft", 1.1), 1.8);
      trail([P(23, 1.6), P(27, 1.4), P(31, half - 3.6), P(36, 1.6), P(42, 1.8)], 1, "#3c9cdc");
      line([P(24, -3.8), P(27, -3.8), P(31, -half + 1.8), P(36, -4), P(43, -4)], "#ffffff", 2);
      line([P(26, 4.2), P(31, half - 1.2), P(37, 4.4), P(44, 4.4)], "#ffffff");
      for (const u of [39, 41, 43]) line([P(u, -5.4), P(u, -4)], "#8cb4d0");
      for (let k = 0; k < 5; k++) {
        const u = 24 + ((t / 3 + k * 3.6) % 18);
        const p = P(u, Math.sin(u + k) * 1.4);
        dot(p[0], p[1], "#e4f8ff", k % 2 ? 1 : 2);
      }
    });
    stamp(tail);
    if (sq > 0.1) {
      const dy = ((t - 10) % 8) * 0.7;
      part(() => {
        ell(14, 47 + dy, 1.7, 2.3, mat(["#2890d8", "#48b8f0", "#80d8ff", "#e0f8ff"]));
        dot(13.4, 46.2 + dy, "#ffffff");
      }, "#2868a8");
      for (const u of [29, 34]) {
        for (const s of [-1, 1]) {
          const a = P(u, s * (9.5 - sq * 1.5)), b = P(u, s * (12.5 - sq * 1.5));
          seg(a[0], a[1], b[0], b[1], 1.3, "#f08848", 0.5);
          line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]], "#ffc890");
        }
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
return water_brush_hi;
},
function(){
const rail_switch_lever_hi = (() => {
  const S = 76, OX = 2, OY = 2;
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

  const STEEL = mat(["#6c7490", "#8c98b4", "#b8c4dc", "#ffffff"], "metal", 1.3);
  const IRON = mat(["#2c2c38", "#484858", "#646478", "#9c9cb0"], "speck", 1.2);
  const ground = bake(() => {
    part(() => {
      poly([[10, 25], [36, 25], [46, 34], [55, 43], [60, 50], [64.4, 58], [58, 64.4], [7, 64.4], [4, 57], [7, 40]], mat(["#4c4652", "#5a5460", "#726c78", "#8c8690"], "stone"), 3);
      const cols = ["#b4aeb8", "#4c4652", "#99929c", "#8a7c70", "#c8c0c8"].map(c => [c, hex(c)]);
      for (let i = 0; i < 230; i++) {
        const x = 7 + h2(i, 11) * 54, y = 28 + h2(i, 23) * 34;
        if (x > 36 + (y - 25) * 0.9 || x < 11 - (y - 25) * 0.18) continue;
        const c = cols[i % 5];
        ell(x, y, 0.9, 0.6, c[0]);
        line([[x - 0.6, y + 0.9], [x + 0.9, y + 0.9]], "#3c3844");
        dot(x - 0.4, y - 0.4, "#d8d0d8", 1);
      }
    });
    for (let i = 0; i < 4; i++) {
      const y = 29 + i * 9 + Math.floor(i / 2) * 2;
      part(() => {
        box(9 - i, y, 28 + i * 3, 4, mat(["#4a2814", "#744420", "#9a6434", "#c8945c"], "wood", 1.1), 0.8, 1.2);
        line([[11 - i, y + 1.4], [20, y + 1.2], [34 + i * 2, y + 1.6]], "#5a3418");
        for (const x of [10.6 - i, 34.6 + i * 2]) dot(x, y + 1.4, "#c8a478");
      });
    }
    const rail = (x0, y0, x1, y1) => part(() => {
      seg(x0, y0, x1, y1, 2.6, STEEL);
      line([[x0 - 0.5, y0], [x1 - 0.5, y1]], "#ffffff");
      line([[x0 + 0.8, y0], [x1 + 0.8, y1]], "#6c7490");
    });
    rail(15, 25, 8, 62);
    rail(30, 25, 38, 62);
  });
  const base = bake(() => part(() => {
    box(40, 50, 22, 9, IRON, 1.2, 2);
    box(45, 45, 12, 7, IRON, 1.6, 1.8);
    for (const x of [43, 58.6]) {
      ell(x, 54.6, 1.2, 1.2, mat(["#60687c", "#98a0b4", "#c8d0e0", "#ffffff"]));
      line([[x - 0.8, 54.6], [x + 0.8, 54.6]], "#20202c");
    }
    line([[41, 57], [61, 57]], "#20202c", 2);
    line([[41, 51], [44.6, 51]], "#b8b8cc");
    dot(48, 52, "#8a5030");
    dot(52, 56, "#8a5030", 1);
  }));
  function scene(t) {
    const k = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
    const sw = k * 5;
    const clack = (t >= 18 && t < 23) || (t >= 40 && t < 45);
    stamp(ground);
    for (const [x0, x1, x2] of [[19, 17, 18], [25, 28, 26]]) part(() => {
      seg(x0 + sw, 25, x1, 61, 2.6, STEEL, 2.8);
      line([[x0 + sw - 0.5, 25], [x1 - 0.5, 61]], "#ffffff");
      line([[x0 + sw + 0.8, 25.6], [x1 + 0.8, 61]], "#6c7490");
      dot(x1, 59.6, "#3c4058");
    });
    part(() => {
      seg(24 + sw, 37, 48, 49, 2.4, mat(["#4c5468", "#70788c", "#98a0b4", "#d0d8e8"], "metal"));
      line([[24 + sw, 36.4], [48, 48.4]], "#e4ecf8");
      ell(24 + sw, 37, 2.1, 2.1, STEEL);
      dot(24 + sw, 37, "#3c4058");
    });
    stamp(base);
    const a = -0.5 + k * 1.0 + (clack ? (t % 2 ? 0.05 : -0.03) : 0);
    const px = 49, py = 47, ux = Math.sin(a), uy = -Math.cos(a);
    part(() => {
      seg(px, py, px + ux * 26, py + uy * 26, 4, mat(["#383c50", "#484c60", "#70748c", "#c8d0e4"], "metal", 1.3));
      line([[px - 1, py], [px + ux * 26 - 1, py + uy * 26]], "#c8d0e4");
    });
    part(() => {
      seg(px + ux * 26, py + uy * 26, px + ux * 32, py + uy * 32, 4.4, mat(["#8c1c18", "#b02820", "#d83c30", "#ff9a80"], "soft", 1.3));
      line([[px + ux * 27 - 1, py + uy * 27], [px + ux * 31 - 1, py + uy * 31]], "#ffb8a0", 2);
    });
    const wx = px + ux * 14, wy = py + uy * 14;
    part(() => {
      ell(wx, wy, 8, 8, mat(["#1c1c28", "#383848", "#54546c", "#a0a4c0"], "speck", 1.4));
      ring(wx, wy, 5.4, 5.4, 0.7, "#282834");
      ell(wx, wy, 3, 3, mat(["#8a5412", "#e0a020", "#ffd23c", "#fff09a"], "metal", 1.2));
      dot(wx - 4.4, wy - 4, "#e8ecff");
      dot(wx - 3.2, wy - 5.2, "#c0c4e0");
      dot(wx, wy, "#8a5412");
    });
    part(() => {
      ell(px, py, 3, 3, mat(["#484858", "#8890a4", "#c8d0e0", "#ffffff"]));
      ell(px, py, 1.1, 1.1, "#484858");
    });
    if (clack) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 0.2]]) {
        seg(25 + sw + dx * 4, 26 + dy * 4, 25 + sw + dx * 8, 26 + dy * 8, 1.3, "#ffcb3d", 0.4);
        line([[25 + sw + dx * 4, 26 + dy * 4], [25 + sw + dx * 6, 26 + dy * 6]], "#fff4b0");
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
return rail_switch_lever_hi;
},
function(){
const konaki_jiji_hi = (() => {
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

  const SKIN = mat(["#b8705a", "#e09c7c", "#f8c4a0", "#ffdec0"], "skin", 1.1);
  const HAIR = mat(["#a0a0b8", "#c8c8d8", "#f0f0f8", "#ffffff"], "fiber");
  const STRAW = mat(["#6a4418", "#96682a", "#c49440", "#ecc460"], "straw");
  const ground = bake(() => part(() => {
    box(7, 61, 54, 4, mat(["#4a3828", "#6c5438", "#8c7048", "#b49868"], "stone"), 1.2, 1.4);
    for (let i = 0; i < 18; i++) line([[9 + h2(i, 5) * 48, 61.6], [10 + h2(i, 5) * 48, 60.4]], "#8ca048", 2);
  }));
  const GRAY = ["#3c3e4a", "#4c4e5c", "#646674", "#777986", "#888a96", "#9c9ea8", "#aeb0ba", "#c2c4cc", "#d4d6dc"].map(hex);
  const HEAD = 30;
  // 泣き顔と寝顔
  const face = cry => {
    part(() => {
      ell(16.5, 24, 4, 5, SKIN);
      ell(51.5, 24, 4, 5, SKIN);
      line([[15, 22], [17.4, 24], [16, 26.4]], "#c87c64", 2);
      line([[53, 22], [50.6, 24], [52, 26.4]], "#c87c64", 2);
    });
    part(() => {
      ell(34, 22, 17, 15, SKIN);
      line([[22, 16], [25, 12], [29, 10]], "#fff0dc", 2);
      for (const y of [11, 14]) {
        line([[28, y + 1], [31, y], [37, y], [40, y + 1]], "#c88468", 2);
        line([[29, y + 1.8], [31.6, y + 1], [36.4, y + 1], [39, y + 1.8]], "#ffe8cc");
      }
    });
    part(() => {
      for (const s of [-1, 1]) {
        poly([[34 + s * 14, 14], [34 + s * 17, 13.4], [34 + s * 20.4, 16], [34 + s * 18, 17], [34 + s * 17, 19], [34 + s * 21.4, 22], [34 + s * 18, 21.4], [34 + s * 16, 23], [34 + s * 14, 20]], HAIR, 1.4);
        line([[34 + s * 15, 16], [34 + s * 19, 16.4]], "#b8b8cc");
        line([[34 + s * 15, 19], [34 + s * 19.6, 21.4]], "#b8b8cc");
      }
      trail([[34, 8], [32.8, 5.4], [34, 3.4], [36.4, 3], [38, 5]], 1.1, HAIR);
      trail([[33, 8], [30.6, 6], [30, 4.4]], 0.7, HAIR);
    });
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 3, 17, 34 + s * 8, 17.6, 3, HAIR);
        seg(34 + s * 8, 17.6, 34 + s * 13, 21, 2.8, HAIR, 0.8);
        line([[34 + s * 4, 17], [34 + s * 10, 18.4]], "#c8c8d8");
      }, "#a06858");
      const ex = 34 + s * 7;
      if (cry) {
        trail([[ex - s * 3, 24], [ex + s * 2.4, 21.6]], 1.2, "#251728");
        trail([[ex - s * 3, 24], [ex + s * 2.4, 25.4]], 1.2, "#251728");
        line([[ex - s * 3.4, 27], [ex + s, 27.4]], "#c88468");
      } else {
        trail([[ex - 3, 23], [ex - 1.4, 24], [ex + 1.4, 24], [ex + 3, 23]], 1.2, "#251728");
        line([[ex - 2, 26], [ex + 2, 26]], "#c88468");
      }
      ell(34 + s * 11, 28.4, 2.8, 1.6, mat(["#d86860", "#e87870", "#f8908a", "#ffb8a8"]));
      line([[34 + s * 14, 23], [34 + s * 12, 24.4]], "#c88468", 2);
      line([[34 + s * 14.4, 25.4], [34 + s * 12.8, 25.6]], "#c88468");
      line([[34 + s * 5, 28], [34 + s * 6, 31]], "#c88468");
    }
    part(() => {
      ell(34, 25.6, 2.6, 2.2, mat(["#c07860", "#e8a888", "#ffd0b0", "#fff0dc"]));
    }, "#a86450");
  };
  const faces = [bake(() => face(false)), bake(() => face(true))];
  function scene(t) {
    const stone = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 42 ? 1 : 1 - (t - 41) / 7;
    const sink = stone * 4;
    const cry = t < 24;
    const b = cry ? (Math.floor(t / 3) % 2) : 0;
    const oy = sink - b;
    part(() => {
      poly([[22, 31 + oy], [46, 31 + oy], [51, 39 + oy], [55, 48 + oy], [57.4, 56], [52, 53], [49, 59.4], [44, 54], [39, 60.4], [34, 55], [29, 60.4], [24, 54], [19, 59.4], [16, 53], [10.6, 56], [13, 48 + oy], [17, 39 + oy]], STRAW, 2.6);
      for (let i = 0; i < 34; i++) {
        const x = 15.4 + i * 1.12;
        line([[34 + (x - 34) * 0.45, 37 + oy + (i % 3) * 2], [34 + (x - 34) * 0.8, 46 + oy * 0.5 + (i % 5)], [x, 52 + (i % 4) * 1.6]], i % 3 === 0 ? "#f4d478" : i % 3 === 1 ? "#8a5c20" : "#d4a850", i % 4 ? 1 : 2);
      }
      seg(19, 41 + oy, 49, 41 + oy, 2.2, mat(["#4a2c0c", "#7a4c1c", "#9c6c2c", "#cc9c50"]));
      for (let x = 21; x < 48; x += 3) line([[x, 40.2 + oy], [x + 1.4, 42 + oy]], "#4a2c0c");
      line([[30, 42 + oy], [28, 49 + oy]], "#7a4c1c", 2);
      line([[31, 42 + oy], [32.4, 48 + oy]], "#7a4c1c", 2);
    }, "#3a2008");
    part(() => {
      for (const x of [25, 43]) {
        ell(x, 59, 5, 2.8, mat(["#a86a50", "#d89470", "#f0b890", "#ffd8b8"]));
        for (let k = -1; k <= 1; k++) line([[x + k * 2, 59.6], [x + k * 2.2, 61.4]], "#a86a50");
      }
    });
    stamp(faces[cry ? 1 : 0], 0, oy);
    if (cry) {
      part(() => {
        ell(34, 32 + oy, 5.6, 3.7 + b, mat(["#4c0c18", "#64101c", "#7a1828", "#a02c3c"]));
        ell(34, 34 + oy + b, 3.4, 1.7, mat(["#c04050", "#d85060", "#f06070", "#ff98a0"]));
        box(32, 28.8 + oy - b, 2.2, 2, "#ffffff", 0.5);
        line([[33, 33.4 + oy + b], [33.2, 35 + oy + b]], "#c04050");
      });
      for (const s of [-1, 1]) {
        const d = (t + (s > 0 ? 3 : 0)) % 8;
        part(() => {
          const WATER = mat(["#3890d8", "#58b4f0", "#80d0ff", "#e0f8ff"]);
          seg(34 + s * 9, 25 + oy, 34 + s * 12, 30 + oy, 1.6, WATER);
          ell(34 + s * (13 + d * 0.5), 31 + oy + d, 1.6, 2, WATER);
          dot(34 + s * (13 + d * 0.5) - 0.5, 30.2 + oy + d, "#ffffff", 1);
        }, "#2868a8");
      }
    } else {
      part(() => trail([[29, 33 + oy], [32, 31 + oy], [36, 31 + oy], [39, 33 + oy]], 1.6, "#7a1828"), "#a86050");
    }
    part(() => {
      for (const s of [-1, 1]) {
        ell(34 + s * 10, 38.4 + oy, 4, 3.4, SKIN);
        for (let k = -1; k <= 1; k++) line([[34 + s * 9 + k * 1.6, 39.4 + oy], [34 + s * 8 + k * 1.6, 41 + oy]], "#c07860");
      }
    });
    if (stone > 0) {
      const level = PY(62 - stone * 62);
      for (let y = Math.max(0, Math.ceil(level)); y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = y * size + x, c = fb[i];
          if (!c) continue;
          const v = ((c & 255) * 3 + ((c >> 8) & 255) * 5 + ((c >> 16) & 255) * 2) / 2550;
          if (v < 0.17) continue;
          const g = v * 9.4 - 0.9 + (vn(x * 0.19, y * 0.19) - 0.5) * 1.8 + (h2(x, y) > 0.93 ? -1.6 : 0);
          fb[i] = GRAY[cl(g | 0, 0, 8)];
        }
      }
    }
    stamp(ground);
    if (stone > 0.6) {
      for (const s of [-1, 1]) {
        line([[34 + s * 16, 61.4], [34 + s * 19, 63.6], [34 + s * 22, 62], [34 + s * 25, 64.4]], "#251728", 2);
        const r = t % 6;
        part(() => ell(34 + s * (25 + r * 0.4), 58 - r, 1.6, 1.4, mat(["#646068", "#848088", "#a8a0a0", "#d0ccd0"])));
      }
      line([[41, 9 + oy], [38, 13 + oy], [41, 16 + oy], [39.6, 19 + oy]], "#3c3e4a", 2);
      line([[38, 13 + oy], [35, 14 + oy]], "#3c3e4a");
    }
    if (cry) {
      for (let k = 0; k < 2; k++) {
        const p = (t + k * 4) % 8;
        for (const s of [-1, 1]) {
          const r = 22 + p + k * 3;
          const arc = [];
          for (let a = -0.45; a <= 0.46; a += 0.09) arc.push([34 + s * Math.min(Math.cos(a) * Math.min(r, 30), 30), 27 + Math.sin(a) * r * 0.8]);
          line(arc, k ? "#b090f0" : "#8060d0", 2);
        }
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
return konaki_jiji_hi;
},
function(){
const butcher_shopkeeper_hi = (() => {
  const S = 76, OX = 3, OY = 5;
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

  const SKIN = mat(["#b86a50", "#e29474", "#f8bc94", "#ffdcba"], "skin", 1.1);
  const WH = mat(["#98a4c0", "#c8d2e4", "#eef2fa", "#ffffff"], "cloth", 1.1);
  const legs = bake(() => {
    part(() => {
      for (const x of [24, 37]) {
        box(x, 55, 8, 8, mat(["#1c2440", "#2c3860", "#404e80", "#6878ac"], "cloth"), 0.8, 1.6);
        line([[x + 3.6, 57], [x + 3.4, 62]], "#1c2440");
      }
    });
    part(() => {
      for (const x of [21, 36]) {
        box(x, 61, 12, 4, mat(["#2c1810", "#4a2c1c", "#6c442c", "#9c6c48"], "soft", 1.3), 1.8, 1.6);
        line([[x + 2, 62], [x + 6, 61.6]], "#c89870", 2);
        line([[x + 1, 63.6], [x + 10.6, 63.6]], "#2c1810");
      }
    });
  });
  const torso = bake(() => {
    part(() => {
      poly([[23, 34], [46, 34], [48, 42], [50.4, 56.4], [18.6, 56.4], [21, 42]], WH, 2.6);
    });
    part(() => {
      const apron = mat(["#a8a4ac", "#d4d0d4", "#f4f0ec", "#ffffff"], "cloth");
      poly([[27, 37], [42, 37], [42, 43], [48.4, 44], [46.4, 57.4], [22.6, 57.4], [20.6, 44], [27, 43]], apron, 2);
      clip(() => {
        for (let x = 23; x < 49; x += 6) {
          box(x, 36, 3, 22, mat(["#24387c", "#2c4890", "#3458a8", "#5880c8"], "cloth"), 0, 0);
          line([[x - 0.4, 36], [x - 0.4, 57]], "#203470");
        }
        line([[20, 56], [50, 56]], "#203470", 2);
      });
      seg(21.6, 45, 47.4, 45, 2.2, mat(["#101838", "#203470", "#2c4890", "#6888c8"]));
      box(30, 48, 10, 6, "#3458a8", 1);
      line([[30, 48.4], [39, 48.4]], "#90b0e8");
      trail([[34, 45], [31, 49], [30.6, 51]], 1, "#203470");
      trail([[34.6, 45], [36.4, 49], [36, 52]], 1, "#203470");
    });
  });
  const head = bake(() => {
    trail([[29, 33], [30, 37]], 1.4, "#203470");
    trail([[40, 33], [39, 37]], 1.4, "#203470");
    part(() => {
      ell(34, 24, 13, 12, SKIN);
    });
    part(() => {
      ell(21, 25, 2.4, 3, SKIN);
      ell(47, 25, 2.4, 3, SKIN);
      line([[20.4, 23.6], [21.8, 25], [20.8, 26.6]], "#c87c60");
      line([[47.6, 23.6], [46.2, 25], [47.2, 26.6]], "#c87c60");
    });
    part(() => {
      poly([[21, 17.6], [47, 17.6], [47.4, 23.4], [45.4, 22], [44, 19], [38, 19.6], [34, 18.6], [30, 19.6], [24, 19], [22.6, 22], [20.6, 23.4]], mat(["#2c1408", "#4c2810", "#6c3c18", "#9c6030"], "grain", 1.1), 1.4);
    });
    part(() => {
      ell(27, 11, 7, 6, WH);
      ell(41, 11, 7, 6, WH);
      ell(34, 9.5, 9, 6.5, WH);
      box(22, 12, 25, 7, WH, 1, 1.6);
      line([[29, 6], [30.4, 10], [30, 12.6]], "#c8d2e4", 2);
      line([[39, 6], [37.8, 10], [38.4, 12.6]], "#c8d2e4", 2);
      seg(22.6, 15.6, 45.6, 15.6, 1.6, mat(["#24387c", "#2c4890", "#3458a8", "#88a8e0"]));
      line([[23, 13], [45, 13]], "#98a4c0");
    });
    for (const s of [-1, 1]) {
      const ex = 34 + s * 5;
      trail([[ex - 3, 22], [ex, 20.8], [ex + 2.4, 21]], 1, "#4c2810");
      ell(34 + s * 9, 28.2, 2.5, 1.5, mat(["#e06860", "#f07870", "#f88880", "#ffb0a0"]));
      line([[34 + s * 8, 28.6], [34 + s * 9, 27.6]], "#ffc8b8");
    }
    line([[33.4, 26], [33, 27.4], [34.6, 27.6]], "#c87c60", 2);
    part(() => {
      poly([[29, 29], [40.4, 29], [39, 31.4], [37, 33.4], [32, 33.4], [30, 31.4]], "#8a1c28", 0);
      box(31, 29, 8, 1.2, "#ffffff", 0);
      ell(34.6, 32.4, 2.4, 0.9, "#f87080");
    }, "#8a3c30");
  });
  function scene(t) {
    const bob = Math.sin(t / 24 * TAU) * 0.8;
    const give = (1 - Math.cos(t / 48 * TAU)) * 1.6;
    stamp(legs);
    stamp(torso, 0, bob * 0.5);
    part(() => {
      seg(23, 39 + bob, 15, 41 + bob, 7, WH);
      line([[22, 41.4 + bob], [19, 42.6 + bob], [16, 43 + bob]], "#c8d2e4", 2);
    });
    part(() => {
      poly([[5, 16 + bob], [17, 16 + bob], [17, 34 + bob], [8, 34 + bob], [5.6, 32 + bob], [5, 30 + bob]], mat(["#5c6884", "#98a4bc", "#c8d2e4", "#ffffff"], "metal", 1.2), 2.2);
      ell(8.5, 20 + bob, 1.4, 1.4, "#3c4664");
      line([[6.6, 25 + bob], [6.6, 31 + bob]], "#ffffff", 2);
      line([[14, 17 + bob], [14, 33 + bob]], "#8c98b0");
    });
    part(() => {
      box(12, 34 + bob, 5, 11, mat(["#4a2410", "#70401c", "#98602c", "#c88c4c"], "grain"), 1.2, 1.6);
      box(12, 34 + bob, 5, 1.4, "#c8d2e4", 0);
      dot(14.2, 37 + bob, "#e8ecf4");
      dot(14.2, 43 + bob, "#e8ecf4");
    });
    part(() => {
      ell(14.5, 40 + bob, 4, 3.6, SKIN);
      for (const y of [39, 40.8, 42.4]) line([[11.6, y + bob], [15.4, y + 0.2 + bob]], "#c87c60");
    });
    stamp(head, 0, bob);
    const smile = t >= 16 && t < 40;
    for (const s of [-1, 1]) {
      const ex = 34 + s * 5;
      if (smile) trail([[ex - 2.2, 26 + bob], [ex - 1, 24.4 + bob], [ex + 1, 24.4 + bob], [ex + 2.2, 26 + bob]], 1.1, "#251728");
      else {
        ell(ex, 24.6 + bob, 1.2, 1.9, "#251728");
        dot(ex - 0.5, 23.8 + bob, "#ffffff");
      }
    }
    const mx = give, my = bob + give;
    part(() => {
      seg(46, 39 + bob, 50 + mx, 45 + my, 7, WH);
    });
    part(() => {
      poly([[41 + mx, 38 + my], [60 + mx, 36 + my], [63.4 + mx, 47 + my], [45 + mx, 50.4 + my]], mat(["#9c7444", "#c8a064", "#e8c88c", "#fff0c4"], "speck"), 1.8);
      line([[42 + mx, 39 + my], [46 + mx, 49 + my]], "#9c7444");
      line([[58.6 + mx, 36.6 + my], [61.4 + mx, 46.6 + my]], "#fff0c4", 2);
      poly([[44 + mx, 39 + my], [56 + mx, 37 + my], [59.4 + mx, 44 + my], [48 + mx, 46.4 + my]], mat(["#8a1830", "#b82840", "#e04458", "#ff8c94"], "speck", 1.1), 1.8);
      trail([[47 + mx, 41 + my], [49 + mx, 42 + my], [51 + mx, 41.6 + my], [55 + mx, 39.6 + my]], 0.9, "#ffe8e0");
      trail([[50 + mx, 45 + my], [52 + mx, 43.6 + my], [56 + mx, 43 + my]], 0.7, "#ffe8e0");
      line([[53 + mx, 41 + my], [55 + mx, 42 + my]], "#ffc8c0");
    });
    part(() => {
      ell(49 + mx, 49 + my, 4.6, 3.6, SKIN);
      for (const x of [47.6, 49.6, 51.6]) line([[x + mx, 46.4 + my], [x + 0.4 + mx, 49.6 + my]], "#c87c60");
    });
    if (t % 24 < 6) spark(8, 18 + bob, t % 24 < 2 || t % 24 > 3 ? 2 : 6, "#fff09a");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return butcher_shopkeeper_hi;
},
function(){
const body_temp_gauge_hi = (() => {
  const S = 72, OX = 0, OY = 0;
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

  const COLS = [["#1c50c0", "#3480f0", "#90c8ff"], ["#1890b0", "#30c8e0", "#a8f4f8"], ["#1c9050", "#38c868", "#b0f8a8"], ["#c08010", "#f8b820", "#fff098"], ["#b82020", "#f04830", "#ffa888"]];
  const METAL = mat(["#585c80", "#7c80a4", "#a4a8c8", "#dce0f4"], "metal", 1.2);
  // 枠（0:通常 1:青点滅 2:赤点滅）
  const frames = [["#585c80", "#6c7098", "#8890b0", "#d8dcf0"], ["#1c70c0", "#2c8ce8", "#40a8ff", "#c0ecff"], ["#b02818", "#e03828", "#ff4838", "#ffc0a0"]].map(c => bake(() => {
    part(() => {
      box(6, 18, 60, 37, mat(c, "metal", 1.2), 3.4, 2.4);
      box(8.6, 20.6, 54.8, 31.8, c[0], 1.6, 0);
      box(9.6, 21.6, 53.2, 30.2, mat(["#1c1c38", "#24243f", "#28284c", "#383864"], "speck", 0.3), 1, 0);
      line([[10, 22], [62, 22]], "#404470", 2);
      for (const [x, y] of [[7.8, 19.8], [63.2, 19.8], [7.8, 52.2], [63.2, 52.2]]) { dot(x, y, c[0]); dot(x - 0.3, y - 0.3, "#ffffff", 1); }
    });
  }));
  const dial = bake(() => {
    part(() => {
      for (let i = 0; i < 10; i++) {
        const c = COLS[i >> 1], x = 11 + i * 5;
        box(x, 39, 4.4, 8, mat([c[0], c[1], mix(hex(c[1]), hex(c[2]), 0.4), c[2]]), 0.8, 1.2);
        line([[x + 0.4, 40], [x + 0.4, 43]], c[2]);
      }
    });
    for (let i = 0; i <= 20; i++) {
      const x = 11 + i * 2.5 - 0.5;
      line([[x, 48.4], [x, i % 10 === 0 ? 51.2 : i % 2 === 0 ? 50 : 49.2]], i % 2 ? "#8488b0" : "#c0c4e0", i % 10 === 0 ? 2 : 1);
    }
    part(() => {
      box(32, 53.6, 8, 3, METAL, 0.6);
      box(25, 55.4, 22, 4.8, METAL, 1.8, 1.8);
      line([[28, 58.4], [44, 58.4]], "#585c80");
    });
    part(() => { box(22.4, 15.6, 3.2, 3.4, METAL, 0.6); box(46.4, 15.6, 3.2, 3.4, METAL, 0.6); });
  });
  const flake = col => bake(() => part(() => {
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + TAU / 4;
      seg(18, 29, 18 + Math.cos(a) * 8.2, 29 + Math.sin(a) * 8.2, 1.4, col, 1);
      const mx = 18 + Math.cos(a) * 4.8, my = 29 + Math.sin(a) * 4.8;
      for (const d of [-0.8, 0.8]) seg(mx, my, mx + Math.cos(a + d) * 2.8, my + Math.sin(a + d) * 2.8, 1, col);
      line([[18, 29], [18 + Math.cos(a) * 7, 29 + Math.sin(a) * 7]], "#e0f8ff");
      dot(18 + Math.cos(a) * 8.2, 29 + Math.sin(a) * 8.2, "#ffffff");
    }
    ell(18, 29, 2, 2, mat(["#58a0e0", "#90d8ff", "#d8f4ff", "#ffffff"]));
  }, "#1c50a0"));
  const flakes = [flake("#90d8ff"), flake("#ffffff")];
  const sun = (ray, hot) => bake(() => part(() => {
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ray * TAU / 16;
      seg(54 + Math.cos(a) * 6.4, 29 + Math.sin(a) * 6.4, 54 + Math.cos(a) * 9, 29 + Math.sin(a) * 9, 2, "#ffa828", 0.7);
      line([[54 + Math.cos(a) * 6.4, 29 + Math.sin(a) * 6.4], [54 + Math.cos(a) * 7.8, 29 + Math.sin(a) * 7.8]], "#ffe060");
    }
    ell(54, 29, 4.9, 4.9, mat(hot ? ["#e03018", "#ff6830", "#ffa050", "#fff0b0"] : ["#d86010", "#ffa020", "#ffd840", "#fff8b0"], "speck", 1.2));
    line([[51, 28], [51.8, 26.2], [53.4, 25.4]], "#ffffff", 2);
  }, "#8a2810"));
  const suns = [sun(0, false), sun(1, false), sun(0, true), sun(1, true)];
  const COLD = mat(["#1c70d0", "#40a8ff", "#90d8ff", "#ffffff"]), COLD_OFF = mat(["#182850", "#243c70", "#34549c", "#7890c8"]);
  const HOT = mat(["#c02018", "#ff4838", "#ff9070", "#ffffff"]), HOT_OFF = mat(["#401820", "#642830", "#8c3c44", "#c07880"]);
  function scene(t) {
    const s = Math.sin(t / 48 * TAU);
    const v = Math.max(-1, Math.min(1, s * 1.15));
    const cold = v <= -0.98, hot = v >= 0.98;
    const blink = Math.floor(t / 3) % 2 === 0;
    const cb = cold && blink, hb = hot && blink;
    stamp(frames[cb ? 1 : hb ? 2 : 0]);
    stamp(dial);
    stamp(flakes[cb ? 1 : 0]);
    stamp(suns[Math.floor(t / 6) % 2 + (hb ? 2 : 0)]);
    const nx = 36 + v * 23;
    part(() => {
      poly([[nx - 5.4, 30.6], [nx + 5.4, 30.6], [nx + 0.8, 39], [nx - 0.8, 39]], mat(["#98a0b8", "#d0d6e8", "#f4f6ff", "#ffffff"]), 1.8);
      seg(nx, 38, nx, 48.4, 1.8, mat(["#98a0b8", "#d0d6e8", "#f4f6ff", "#ffffff"]));
      line([[nx, 33], [nx, 46]], "#e04858");
    });
    part(() => { ell(24, 14, 3.4, 3.4, cb ? COLD : COLD_OFF); dot(22.8, 12.8, cb ? "#ffffff" : "#a8b8e0"); });
    part(() => { ell(48, 14, 3.4, 3.4, hb ? HOT : HOT_OFF); dot(46.8, 12.8, hb ? "#ffffff" : "#e0a8b0"); });
    if (cb) for (const [x, y] of [[8, 12], [15, 8], [10, 60]]) spark(x, y, 4, "#90d8ff");
    if (hb) for (const [x, y] of [[64, 12], [57, 8], [62, 60]]) spark(x, y, 4, "#ff8060");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return body_temp_gauge_hi;
},
function(){
const mizugumo_hi = (() => {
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

  const WD = mat(["#6a3814", "#9a5a22", "#c88434", "#f0b458"], "wood", 1.3);
  const pond = bake(() => part(() => {
    ell(34, 38, 31, 24, "#3a8cc8", 0);
    ell(34, 37, 29.4, 22.4, mat(["#2c78b8", "#3a8cc8", "#48a4d8", "#70c4ec"], "soft", 0.3), 0.4);
    ell(31, 33, 22, 15, mat(["#48a4d8", "#50aedc", "#5cb8e4", "#88d4f0"], "soft", 0.3), 0.3);
    ell(27, 29, 12, 7, mat(["#5cb8e4", "#64bee6", "#70c8ec", "#98dcf4"], "soft", 0.3), 0.3);
    line([[8, 32], [13, 24], [21, 19]], "#a8e4f8", 2);
  }, "#1c4878"));
  function float(t, cx, cy, phase) {
    const p = (t + phase) % 48;
    const press = p < 24 ? Math.sin(p / 24 * Math.PI) : 0;
    const y = cy + press * 2 - 1;
    for (let k = 0; k < 2; k++) {
      const a = (p + k * 8) % 24;
      if (p < 36) {
        const rx = 16 + a * 0.45, ry = 10 + a * 0.3;
        let prev = null;
        for (let i = 0; i <= 72; i++) {
          const q = i / 72 * TAU, x = cx + Math.cos(q) * rx, yy = cy + 2 + Math.sin(q) * ry;
          const cur = x < 6 || x > 62 || yy > 58 ? null : [x, yy];
          if (prev && cur) line([prev, cur], a < 14 ? "#e4f8ff" : "#98e0f8", a < 8 ? 2 : 1);
          prev = cur;
        }
      }
    }
    part(() => {
      ell(cx, y + 3, 15, 9.5, mat(["#4a2408", "#6a3814", "#8a4c1c", "#b8742c"], "wood"));
      ell(cx, y, 15, 9.5, WD, 0.8);
      ring(cx, y, 12.6, 7.8, 0.8, "#8a4c1c");
      ring(cx, y, 13.8, 8.6, 0.5, "#f0c070");
      ell(cx, y, 9.5, 5.4, mat(["#1c5080", "#2c6898", "#3c80b0", "#68b0d8"], "soft", 0.3), 0.3);
      ring(cx, y, 10.4, 6.2, 0.9, "#6a3814");
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.2;
        seg(cx + Math.cos(a) * 10, y + Math.sin(a) * 6, cx + Math.cos(a) * 14.8, y + Math.sin(a) * 9.2, 1.7, mat(["#3c1c08", "#5a2c10", "#7a4018", "#b06c2c"]));
        line([[cx + Math.cos(a - 0.1) * 11, y + Math.sin(a - 0.1) * 6.6], [cx + Math.cos(a - 0.08) * 14, y + Math.sin(a - 0.08) * 8.6]], "#d8a058");
      }
    });
    const sway = Math.sin(t / 12 * TAU + phase) * 1.4;
    part(() => {
      box(cx - 5, y - 2.4, 11, 5.4, WD, 1.4, 1.6);
      line([[cx - 4, y - 1], [cx + 4.6, y - 1.2]], "#f8d090");
      line([[cx - 4, y + 1.4], [cx + 4.6, y + 1.2]], "#8a4c1c");
    });
    part(() => {
      const ROPE = mat(["#a89468", "#d8c8a0", "#f4ecd0", "#ffffff"], "speck", 1.1);
      trail([[cx - 12, y - 3], [cx - 7 + sway * 0.6, y - 5.4], [cx - 3 + sway, y - 6], [cx + 1, y]], 1.5, ROPE);
      trail([[cx + 12, y - 3], [cx + 8 + sway * 0.6, y - 5.4], [cx + 4 + sway, y - 6], [cx, y]], 1.5, ROPE);
      trail([[cx - 10, y + 5], [cx, y]], 1.5, ROPE);
      trail([[cx + 10, y + 5], [cx, y]], 1.5, ROPE);
      for (let k = 1; k < 5; k++) line([[cx - 10 + k * 2, y + 5 - k], [cx - 9 + k * 2, y + 5.6 - k]], "#8a7448");
      ell(cx + 0.5, y, 2.1, 1.9, mat(["#901c20", "#c02830", "#e03838", "#ff9080"]));
      trail([[cx, y + 1], [cx - 1 + sway * 0.5, y + 3.6], [cx - 2 + sway, y + 6]], 1, "#e03838");
      trail([[cx + 1, y + 1], [cx + 1.6 + sway * 0.5, y + 4.6]], 0.8, "#b02428");
    });
  }
  function scene(t) {
    stamp(pond);
    for (let i = 0; i < 12; i++) {
      const x = 10 + (i * 29) % 46, y = 19 + (i * 17) % 38;
      const d = Math.sin(t / 24 * TAU + i) * 2;
      line([[x + d, y], [x + d + 5, y]], "#98e0f8", 2);
      line([[x + d + 1.4, y + 1.2], [x + d + 4, y + 1.2]], "#3a8cc8");
    }
    float(t, 23, 29, 0);
    float(t, 44, 46, 24);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mizugumo_hi;
},
function(){
const tonometer_puff_hi = (() => {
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

  const CREAM = mat(["#8890a8", "#b8c0d4", "#e2e8f2", "#ffffff"], "soft", 1.3);
  const BLUE = mat(["#1c3c68", "#2c5c94", "#4484c0", "#90c4ec"], "soft", 1.3);
  const stand = bake(() => {
    part(() => {
      box(2, 59, 64, 7, mat(["#3c4460", "#58627e", "#78849e", "#b0bcd4"], "metal"), 2, 2.2);
      line([[5, 64], [63, 64]], "#3c4460", 2);
      for (const x of [7, 61]) { ell(x, 62, 1.1, 1.1, CREAM); }
    });
    part(() => {
      for (const x of [4, 20]) {
        box(x, 8, 4, 52, mat(["#8890a8", "#b8c0d4", "#e2e8f2", "#ffffff"], "metal", 1.4), 1.4, 1.8);
        for (let y = 18; y < 36; y += 3) line([[x + 0.4, y], [x + 2, y]], "#8890a8");
        ell(x + 1.5, 56, 1, 1, "#8890a8");
      }
      box(4, 6, 20, 5, BLUE, 2.2, 2.2);
      line([[7, 7.2], [20, 7.2]], "#b8e0f8", 2);
    });
    part(() => {
      box(6, 11, 16, 4, mat(["#205868", "#308090", "#48a8b0", "#a0e4e0"], "cloth"), 1.8, 1.6);
    });
    part(() => {
      poly([[4, 42], [8, 46], [20, 46], [24, 42], [23, 50], [18, 52.4], [10, 52.4], [5, 50]], BLUE, 2.4);
      seg(9, 46, 19, 46, 1.6, mat(["#a8c0d8", "#d8e8f4", "#ffffff", "#ffffff"]));
      line([[7, 49.4], [10, 51], [18, 51], [21, 49.4]], "#1c3c68");
    });
    part(() => {
      box(46, 46, 9, 14, CREAM, 1.6, 2.4);
      line([[47, 52], [53.6, 52]], "#8890a8");
      line([[47, 55], [53.6, 55]], "#8890a8");
    });
  });
  const body = kick => bake(() => {
    part(() => {
      poly([[40 + kick, 14], [59 + kick, 13], [64.4 + kick, 19], [64.4 + kick, 42], [59 + kick, 48.4], [40 + kick, 46]], CREAM, 3.6);
      line([[42 + kick, 36], [63 + kick, 36]], "#b8c0d4", 2);
      line([[46 + kick, 43], [57 + kick, 43.6]], "#b8c0d4");
      for (let k = 0; k < 3; k++) line([[58 + kick, 15.6 + k * 1.2], [61 + kick, 17.4 + k * 1.2]], "#8890a8");
    });
    part(() => box(52 + kick, 19, 9, 13, mat(["#182840", "#243c60", "#34547c", "#6890b8"], "soft", 0.5), 1, 1.2));
    part(() => { ell(55 + kick, 39.4, 2.2, 2.2, mat(["#a82820", "#d83c38", "#ff6058", "#ffb0a0"])); dot(54.4 + kick, 38.6, "#ffffff", 1); });
    part(() => { ell(61 + kick, 39.4, 1.6, 1.6, mat(["#a87808", "#d8a020", "#ffd040", "#fff0a0"])); });
    part(() => {
      ell(40 + kick, 28, 7, 14, mat(["#30384c", "#505c78", "#7884a0", "#b4c0d8"], "metal", 1.4));
      ring(39.4 + kick, 28, 5.8, 11.6, 0.6, "#30384c");
    });
    part(() => {
      ell(39 + kick, 28, 4.6, 10, mat(["#0c2038", "#14385c", "#1c5484", "#58a8d8"], "soft", 1.2));
      ring(39 + kick, 28, 3, 7, 0.6, "#2c6c9c");
      line([[36.4 + kick, 24], [37, 21], [38.4 + kick, 19.6]], "#e0f8ff", 2);
      dot(41.4 + kick, 35, "#88c8e8");
    });
    part(() => {
      box(34 + kick, 40, 8, 5, mat(["#384058", "#60688a", "#8890b0", "#d0d8ec"], "metal", 1.3), 1.4, 1.8);
      ell(34.8 + kick, 42, 0.9, 1.6, "#20283c");
    });
  });
  const bodies = [body(0), body(1)];
  const GREEN = mat(["#20a840", "#38d850", "#60ff70", "#d8ffd8"]), GREEN_OFF = mat(["#14582c", "#187038", "#208848", "#58b070"]);
  function scene(t) {
    const puff = t >= 20 && t < 40 ? t - 20 : -1;
    const kick = puff >= 0 && puff < 4 ? 1 : 0;
    stamp(stand);
    stamp(bodies[kick]);
    const h = 2 + Math.floor(t / 4) % 5;
    line([[53 + kick, 27], [54 + kick, 25], [55 + kick, 25], [56 + kick, 25 - h % 4 - 1], [57.4 + kick, 27], [58.4 + kick, 25], [59.6 + kick, 25]], "#60ffc0", 2);
    for (let i = 0; i < 4; i++) line([[53.4 + kick + i * 1.8, 30], [54.4 + kick + i * 1.8, 30]], i <= h % 4 ? "#60ffc0" : "#34547c", 2);
    const on = Math.floor(t / 6) % 2 === 0;
    part(() => { ell(39 + kick, 29, 2.2, 2.6, on ? GREEN : GREEN_OFF); dot(38.4 + kick, 28, on ? "#ffffff" : "#90d0a0", 1); }, "#0c2038");
    if (on) spark(39 + kick, 29, 7, "#a0ffa0", "#f0fff0");
    if (puff >= 0) {
      const x = 33 - puff * 0.8, r = 3 + puff * 0.45;
      part(() => {
        ring(x, 40 - puff * 0.35, r * 0.55, r, puff < 12 ? 1.8 : 1, mat(puff < 12 ? ["#80b8e8", "#b0d8f8", "#d8f4ff", "#ffffff"] : ["#70a8e0", "#88c0ec", "#a8d8f8", "#e0f4ff"]));
      }, "#4880b8");
      if (puff < 8) {
        for (const d of [-4, 0, 4]) {
          line([[33 - puff, 42 + d * 0.6], [30 - puff, 42 + d]], "#70b8f0", 2);
          dot(28.6 - puff, 42 + d * 1.15, "#a8d8f8", 1);
        }
        part(() => {
          ell(32 - puff, 42, 2.4, 2, "#ffffff");
          ell(33.6 - puff, 41.4, 1.4, 1.2, "#ffffff");
          ell(32.6 - puff, 42.8, 1.4, 1, "#d8f4ff");
        }, "#4880b8");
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
return tonometer_puff_hi;
},
function(){
const fax_machine_hi = (() => {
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

  const IV = mat(["#9c8864", "#c8b488", "#ecdcb0", "#fff8da"], "speck", 1.2);
  const DARKIV = mat(["#80704c", "#a89470", "#c8b488", "#ecdcb0"], "speck", 1.2);
  const body = bake(() => {
    part(() => {
      poly([[8, 29], [61, 29], [65.4, 36], [2.6, 36]], mat(["#a89470", "#c8b488", "#dccb9c", "#fff8da"], "speck"), 1.6);
      box(26, 30, 31, 3, "#4c3c2c", 1);
      line([[27, 32.4], [56, 32.4]], "#8c7858");
      line([[58.4, 31], [62, 34.6]], "#fff8da", 2);
    });
    part(() => {
      box(3, 36, 63, 23, IV, 2.4, 2.6);
      line([[5, 54], [63, 54]], "#c8b488", 2);
      line([[5, 55], [63, 55]], "#fff8da");
      for (let x = 27; x < 48; x += 3) line([[x, 57], [x + 1.4, 57]], "#9c8864", 2);
    });
    part(() => {
      for (const x of [6, 55]) box(x, 59, 8, 4, mat(["#4c3c2c", "#6c5840", "#8c7858", "#b4a078"]), 1.2, 1.4);
    });
    part(() => box(7, 29, 16, 27, DARKIV, 2.6, 2.4));
    part(() => {
      box(10.4, 30, 9.2, 25, IV, 2.4, 3);
      ell(15, 29.4, 8, 6, IV);
      ell(15, 54, 8, 6, IV);
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { dot(13 + x * 2, 27 + y * 2, "#9c8864"); dot(13.4 + x * 2, 27.6 + y * 2, "#fff8da", 1); }
      for (let y = 52; y < 57; y += 2) line([[12.4, y], [17.6, y]], "#9c8864");
      line([[17, 36], [17, 48]], "#ffffff", 2);
      line([[11.6, 36], [11.6, 48]], "#c8b488");
    });
    trail([[8, 57], [5, 59], [7, 60.4], [9, 61], [5, 63], [9, 64.6], [13, 64], [15, 62], [17, 61]], 1.3, mat(["#4c3c2c", "#6c5840", "#8c7858", "#c8b488"]));
  });
  const paper = bake(() => part(() => {
    const top = 4;
    box(28, top, 27, 26, mat(["#b8bcd0", "#e8ecf4", "#fcfcff", "#ffffff"], "speck", 0.6), 0.5, 1);
    ell(47, top + 6, 3.2, 3.2, mat(["#e87010", "#ff9828", "#ffb840", "#ffe890"]));
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line([[47 + Math.cos(a) * 4, top + 6 + Math.sin(a) * 4], [47 + Math.cos(a) * 5.2, top + 6 + Math.sin(a) * 5.2]], "#ff9828"); }
    poly([[30, 24], [36, 21], [42, 22.4], [46, 14 + top], [53, 23], [53, 25], [30, 25]], mat(["#247030", "#389840", "#70c850", "#a8e870"], "speck"), 1.6);
    box(33.4, 16, 8.6, 8, mat(["#d09838", "#e8ac48", "#f8c860", "#fff0a0"]), 0.3, 1);
    poly([[31.6, 16.4], [37.7, 9.6], [43.8, 16.4]], mat(["#a82830", "#c83840", "#e04848", "#ff9080"]), 1.4);
    box(36.4, 19, 2.8, 5, "#8a5028", 0.4);
    dot(38.4, 21.6, "#ffd048", 1);
    box(34.4, 18, 1.6, 1.8, "#68b0f0", 0.2);
    box(40, 18, 1.6, 1.8, "#68b0f0", 0.2);
    line([[30, 27], [46, 27]], "#c8ccdc");
  }));
  const KEY = mat(["#585c70", "#8488a0", "#acb0c8", "#e8ecf8"]), KEYON = mat(["#c87818", "#e89828", "#ffc040", "#fff0a0"]);
  function scene(t) {
    const u = (t + 30) % 48;
    const out = u < 36 ? u * 23 / 35 : u < 44 ? 23 : 23 - (u - 43) * 4;
    const len = Math.max(3, Math.min(23, out));
    const dy = Math.round((23 - len) * Z), limit = PY(31.4);
    for (let k = 0; k < paper.at.length; k++) {
      const i = paper.at[k] + dy * size;
      if (i < limit * size) fb[i] = paper.col[k];
    }
    stamp(body);
    part(() => {
      box(27, 39, 20, 8, mat(["#20483c", "#387060", "#58a080", "#b0f0c0"], "soft", 0.6), 0.8, 1.2);
      for (let k = 0; k < 5; k++) box(30 + k * 3, 42, 2, 3, k <= Math.floor(t / 4) % 6 ? "#104030" : "#68b890", 0.2);
      line([[29, 40.4], [40, 40.4]], "#104030");
      line([[28, 46], [28, 40], [31, 40]], "#b0f0c0");
    });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        const press = t < 10 && (t >> 1) === r * 5 + c;
        part(() => {
          box(27 + c * 4.6, 49 + r * 4 + (press ? 0.5 : 0), 3, 3, press ? KEYON : KEY, 0.9, 1.2);
          dot(28 + c * 4.6, 50 + r * 4 + (press ? 0.5 : 0), press ? "#8a5008" : "#484c60", 1);
        }, "#6c5840");
      }
    }
    const blink = Math.floor(t / 4) % 2 === 0;
    part(() => { box(51, 39, 11, 5, mat(["#288850", "#38b868", "#58e088", "#c0ffd0"]), 1.2, 1.6); line([[53, 41], [59, 41]], "#c0ffd0", 2); });
    part(() => { ell(53.5, 50, 2.6, 2.6, blink ? mat(["#28b848", "#40e060", "#60ff80", "#d8ffe0"]) : mat(["#18382c", "#205040", "#286848", "#58a078"])); dot(52.6, 49, "#ffffff", 1); });
    part(() => { ell(60, 50, 2.6, 2.6, !blink ? mat(["#c02820", "#e84038", "#ff5848", "#ffc0b0"]) : mat(["#481c20", "#602428", "#783030", "#a86060"])); dot(59.2, 49, "#ffffff", 1); });
    if (blink) spark(53, 49, 6, "#b0ffc0");
    else spark(60, 49, 5, "#ffb0a0");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return fax_machine_hi;
},
function(){
const captain_cabin_hi = (() => {
  const S = 72, OX = 2, OY = 2;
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

  const PLANK = mat(["#3c1c10", "#5a2c18", "#743c20", "#8c4c28"], "wood", 1.2);
  const POST = mat(["#3c1c10", "#5a2c18", "#743c20", "#a8643c"], "grain", 1.3);
  const BRASS = mat(["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"], "metal", 1.2);
  const arch = x => Math.pow((x - 33.5) / 22.5, 2) * 5;
  const wall = bake(() => {
    const WALLW = mat(["#3c1c10", "#4c2414", "#64301a", "#8c4c28"], "grain", 1);
    for (let x = 4; x < 64; x += 8) box(x, 4, Math.min(8, 64 - x), 42, WALLW, 0.6, 1);
    const FLOOR = mat(["#5a2c14", "#70381a", "#8a4c24", "#b0703c"], "wood", 1);
    for (let y = 46; y < 63; y += 6) {
      for (let x = 4 - ((y - 46) / 6 * 9) % 20; x < 64; x += 20) {
        const a = Math.max(4, x), b = Math.min(64, x + 20);
        if (b - a > 1) box(a, y, b - a, Math.min(6, 64 - y), FLOOR, 0.4, 0.9);
      }
    }
    line([[4, 45.6], [63, 45.6]], "#3c1c10", 2);
    part(() => {
      box(4, 4, 60, 6, PLANK, 0.8, 1.8);
      for (const x of [8, 22, 44, 59]) { ell(x, 7, 1, 1, "#3c1c10"); dot(x - 0.4, 6.6, "#c8884c", 1); }
    });
    part(() => {
      const pts = [];
      for (let x = 10.4; x <= 56.8; x += 2.9) pts.push([x, 12 + arch(x)]);
      pts.push([56.8, 37.6], [10.4, 37.6]);
      poly(pts, "#a86828", 0);
    });
  });
  const front = bake(() => {
    const frame = mat(["#6a3c18", "#a86828", "#c8883c", "#f8cc78"], "grain", 1.2);
    for (const x of [11, 22, 33.5, 45, 56]) {
      const top = 13 + arch(x);
      part(() => { seg(x, top, x, 37, 1.8, frame); });
    }
    part(() => seg(11, 28, 56, 28, 1.4, frame));
    part(() => {
      const pts = [];
      for (let x = 11; x <= 56.5; x += 2.8) pts.push([x, 12.6 + arch(x)]);
      trail(pts, 2, frame);
      line(pts.map(p => [p[0], p[1] - 0.6]), "#ffe0a0");
    });
    part(() => {
      box(9, 37, 50, 4, frame, 1, 1.6);
      for (let x = 14; x < 56; x += 10) dot(x, 39, "#6a3c18");
    });
    part(() => {
      for (const x of [4, 60]) {
        box(x, 10, 4, 36, POST, 1, 1.8);
        for (const y of [13, 41]) box(x - 0.2, y, 4.4, 2.4, BRASS, 0.4, 1);
      }
    });
    part(() => {
      box(14, 53, 5, 10, PLANK, 1, 1.8);
      box(49, 53, 5, 10, PLANK, 1, 1.8);
    });
    part(() => {
      poly([[13, 44], [55, 44], [61, 53], [7, 53]], mat(["#5a2c10", "#8a4c1c", "#a86428", "#d89448"], "wood"), 1.6);
      box(7, 53, 55, 4, mat(["#3c1c08", "#5a2c10", "#7a4018", "#a86428"], "wood", 1.3), 0.6, 1.4);
      for (const x of [10, 32.5, 56]) { dot(x, 55, "#e8b040"); }
    });
    part(() => {
      poly([[19, 45], [44, 45], [47, 52], [16, 52]], mat(["#b89458", "#d8b87c", "#f4dca4", "#fff4cc"], "speck"), 1.2);
      trail([[21, 48], [24, 47], [27, 49], [26, 51]], 0.6, "#5a9868");
      trail([[34, 46], [38, 48], [36, 50], [41, 51]], 0.6, "#5a9868");
      line([[22, 51], [26, 49], [30, 47], [33, 49], [38, 48], [42, 47]], "#d04038");
      line([[41.4, 46], [43.4, 48]], "#d04038", 2);
      line([[43.4, 46], [41.4, 48]], "#d04038", 2);
      ring(24, 49.6, 2, 1.6, 0.5, "#8a6a40");
      line([[24, 47.4], [24, 51.8]], "#8a6a40");
      line([[21.6, 49.6], [26.4, 49.6]], "#8a6a40");
    });
  });
  const inside = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = U[x], v = V[y];
      if (u >= 11 && u <= 56 && v <= 37 && v >= 13 + arch(u)) inside[y * size + x] = 1;
    }
  }
  const SEA = ["#68b0f0", "#84c0f4", "#9cd0f8", "#d8f0ff", "#e8fcff", "#3890c8", "#2470a8", "#185488", "#a8e8f0", "#ffffff", "#c8e4f8"].map(hex);
  function scene(t) {
    const roll = Math.sin(t / 48 * TAU);
    const lx = 34 + roll * 5;
    stamp(wall);
    const cloud = 16 + t / 48 * 2;
    const puffs = [[cloud + 4, 18, 3], [cloud + 8, 19, 2.4], [cloud + 1, 19.4, 2], [cloud + 30, 17, 2], [cloud + 33, 17.8, 1.6]];
    for (let y = Math.floor(PY(12)); y <= Math.ceil(PY(38)); y++) {
      for (let x = Math.floor(PX(10)); x <= Math.ceil(PX(57)); x++) {
        const i = y * size + x;
        if (!inside[i]) continue;
        const u = U[x], v = V[y], horizon = 24 + roll * (u - 34) * 0.2, d = B4[(y & 3) * 4 + (x & 3)] / 16;
        let c;
        if (v < horizon - 0.5) {
          const h = horizon - v + (d - 0.5) * 1.4;
          c = h > 7 ? SEA[0] : h > 4.4 ? SEA[1] : h > 2.2 ? SEA[2] : SEA[3];
          for (const p of puffs) {
            const a = u - p[0], b = v - p[1];
            if (a * a + b * b * 2 <= p[2] * p[2]) { c = b > 0.5 ? SEA[10] : SEA[9]; break; }
          }
        } else if (v < horizon + 0.5) c = SEA[4];
        else {
          const h = v - horizon + (d - 0.5) * 1.6;
          c = h < 4 ? SEA[5] : h < 9 ? SEA[6] : SEA[7];
          const w = Math.sin((u + t / 4 * 2) * 0.75 + v * 2.3) + Math.sin(v * 3.1 + u * 0.2);
          if (w > 1.45) c = SEA[8]; else if (w < -1.6) c = SEA[h < 6 ? 6 : 7];
        }
        fb[i] = c;
      }
    }
    stamp(front);
    const lampY = 19 - Math.abs(roll);
    // 壁と卓に落ちる明かり（点描）
    for (let y = Math.floor(PY(40.6)); y <= Math.ceil(PY(46)); y++) {
      for (let x = Math.floor(PX(8)); x <= Math.ceil(PX(60)); x++) {
        const a = U[x] - lx, b = V[y] - 43.6, q = a * a / 190 + b * b / 40, i = y * size + x;
        if (q < 1 && (x + y) % 2 === 0 && (q < 0.5 || x % 4 < 2)) fb[i] = mix(fb[i], hex("#ffd068"), 0.42);
      }
    }
    part(() => {
      ell(52, 49, 4.2, 3.2, BRASS);
      ell(52, 49, 2.4, 1.8, "#eef8ff");
      line([[52, 49], [52 + roll * 2, 47.6]], "#d02432", 2);
      line([[52, 49], [52 - roll * 1.4, 50]], "#3c4058", 2);
    });
    line([[34, 9], [lx, lampY]], "#d8c088", 2);
    for (let k = 0; k < 90; k++) {
      const a = k / 90 * TAU, r = 8 + (k % 3) * 1.6 + (t % 6 < 3 ? 0.4 : 0);
      if (k % 2 === 0) dot(lx + Math.cos(a) * r, lampY + 7 + Math.sin(a) * r, "#ffe490", k % 3 === 0 ? 2 : 1);
    }
    part(() => {
      ell(lx, lampY, 1.4, 1.2, BRASS);
      poly([[lx - 3, lampY + 0.4], [lx + 3, lampY + 0.4], [lx + 6, lampY + 3.2], [lx - 6, lampY + 3.2]], BRASS, 1.4);
      box(lx - 4.5, lampY + 3, 9, 8, mat(["#e88820", "#ffb830", "#ffe060", "#fff8c0"], "soft", 1.1), 1.8, 2);
      ell(lx, lampY + 7, 1.6, 2.6 + (t % 6 < 3 ? 0.4 : 0), "#fffbe0");
      ell(lx, lampY + 7.8, 0.8, 1.2, "#ffffff");
      line([[lx - 2.8, lampY + 3.4], [lx - 2.8, lampY + 11]], "#cf8d1e", 2);
      line([[lx + 2.8, lampY + 3.4], [lx + 2.8, lampY + 11]], "#8a5412", 2);
      box(lx - 5.5, lampY + 11, 11, 3, BRASS, 1, 1.2);
    });
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return captain_cabin_hi;
}
]);
