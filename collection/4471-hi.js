window.pixelBatch("4471-hi",[
function(){
const polo_mallet_hi = (() => {
  // ポロのマレット　12fps・48コマ
  const VIEW = [32, 34.5, 2.14], SHIFT = 16;
  function scene(f, ph) {
    const HIT = 24;
    const keys = [[0, 0.12], [6, 0.1], [18, -0.44], [21, -0.44], [24, -0.1], [29, 0.44], [33, 0.44], [42, 0.12], [48, 0.12]];
    function angle(t) {
      for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
        const [t0, a0] = keys[i - 1], [t1, a1] = keys[i];
        const k = (t - t0) / (t1 - t0);
        return a0 + (a1 - a0) * k * k * (3 - 2 * k);
      }
      return keys[0][1];
    }
    const a = angle(f);
    const vel = angle(Math.min(48, f + 1)) - angle(Math.max(0, f - 1));
    const bend = Math.max(-4, Math.min(4, -vel * 12));
    const O = [33, 8], L = 46;
    const at = (r, off) => [O[0] + Math.sin(a) * r + Math.cos(a) * off, O[1] + Math.cos(a) * r - Math.sin(a) * off];
    part(() => {
      rr(5, 60.6, 58, 4, 1.6, M(GREEN, T.fur), 0, 1.4);
      for (let x = 6; x < 62; x += 1.7) {
        const h = 1 + ((x * 7) % 3) * 0.6, lean = ((x * 3) % 2) - 1;
        line(x, 61.4, x + lean * 0.7, 61.4 - h, (x * 5 | 0) % 2 ? "#66c255" : "#35984a", 0);
      }
    }, "turf");
    let bx = 43, by = 57;
    if (f >= HIT && f < 34) { const t = f - HIT; bx = 43 + t * 2.4; by = 57 - t * 3.2 + t * t * 0.16; }
    else if (f >= 34 && f < 46) { bx = 43 + (46 - f) * 1.4; }
    if (!(f >= HIT + 6 && f < 34)) part(() => {
      ell(bx, by, 4, 4, M(WHITE, T.grain, 0.3));
      for (const [dx, dy] of [[-1.4, 0.6], [0.8, -0.4], [1.2, 1.8], [-0.4, 2.4], [2.2, 0.4]]) px(bx + dx, by + dy, "#b8c2da", 1);
      mote(bx - 1.6, by - 1.6, 1, "#ffffff");
    });
    const shaft = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14; shaft.push(at(L * t, bend * t * t)); }
    part(() => {
      const CANE = M(["#8a5c3c", "#b58357", "#d9ab78", "#f2cf9c", "#fff4d8"], T.grain, 0.3);
      for (let i = 1; i < shaft.length; i++) cap(shaft[i - 1][0], shaft[i - 1][1], shaft[i][0], shaft[i][1], 1.2, 1.2, CANE);
      for (let i = 4; i < 14; i += 3) ell(shaft[i][0], shaft[i][1], 1, 0.6, "#8a5c3c");
    });
    part(() => {
      const p = at(-3, 0), q = at(10, 0);
      cap(p[0], p[1], q[0], q[1], 2, 2, M(RED, T.cloth, 0.3));
      for (let r = -2; r <= 9; r += 2.2) { const u = at(r, -1.8), v = at(r + 1.8, 1.8); line(u[0], u[1], v[0], v[1], "#6e0f1e", 0); line(u[0], u[1] + 0.6, v[0], v[1] + 0.6, "#ff9a84", 0); }
      const e = at(-3, 0); ell(e[0], e[1], 2.2, 2.2, GOLD);
    });
    part(() => { path([at(-2, -1), at(1, -5), at(5, -5.8), at(8, -5), at(10, -1)], M(BROWN, T.grain), 1.5); });
    part(() => {
      const HD = M(["#3c1c14", "#72391f", "#9c5528", "#cc803c", "#f4bc70"], T.wood, 0.4);
      poly([at(L - 5, bend - 10.5), at(L - 5, bend + 10.5), at(L - 3, bend + 11.4), at(L + 3, bend + 11.4), at(L + 5, bend + 10.5), at(L + 5, bend - 10.5), at(L + 3, bend - 11.4), at(L - 3, bend - 11.4)], HD, 0.02, 4);
      const ln = (r, s0, s1, c, w) => { const p = at(r, bend + s0), q = at(r, bend + s1); line(p[0], p[1], q[0], q[1], c, w); };
      ln(L - 2.4, -7, 7, "#f4bc70", 0);
      ln(L + 1.4, -6, 5, "#72391f", 0); ln(L + 3, -5, 7, "#72391f", 0); ln(L - 0.4, -3, 6, "#9c5528", 0);
      for (const s of [-8, 8]) {
        const p = at(L - 4.4, bend + s), q = at(L + 4.4, bend + s);
        cap(p[0], p[1], q[0], q[1], 1.1, 1.1, M(GOLD, null, 0.6));
      }
    });
    if (f >= HIT && f < 34) {
      const t = f - HIT;
      if (t < 4) spark(47, 54, 5 - t, "#ffc930");
      for (let i = 0; i < 14; i++) {
        const x = 40 + (i % 9 - 4) * t * 0.7 + (i > 8 ? 2 : 0), y = 59 - (5 + (i * 3) % 7) * t * 0.5 + t * t * 0.45;
        if (y < 61) mote(x, y, i % 3 === 0 ? 2 : 1, i % 2 ? "#ad6a3c" : "#85472c", "#3a1d1c");
      }
    }
    if (f >= 21 && f < 28) for (let k = 1; k <= 3; k++) {
      const p = at(L - k * 4, -13 - k), q = at(L - k * 4, -18 - k * 1.6);
      line(p[0], p[1], q[0], q[1], "#8fa0c8", 0); line(p[0], p[1] + 0.6, q[0], q[1] + 0.6, "#c8d4f0", 0);
    }
  }

  const S = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  const tmpI = new Int32Array(S * S), tmpC = new Uint32Array(S * S);
  const Z = VIEW[2], CX = VIEW[0], CY = VIEW[1];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, TOX = 0, TOY = 0;
  const cache = {}, hexCache = {};

  const RED = ["#5c0b1b", "#a3162a", "#d02c38", "#ee4b45", "#ff9a84"];
  const PINK = ["#7d2c56", "#c75386", "#ee7fa8", "#ffa9c4", "#ffdfea"];
  const ORANGE = ["#7a2a0c", "#c25216", "#ee7a1e", "#ff9f38", "#ffd48a"];
  const YELLOW = ["#94600e", "#d89a1c", "#ffc930", "#ffe466", "#fffac4"];
  const GOLD = ["#5c370a", "#a86f16", "#d99f26", "#ffd045", "#fff6ba"];
  const WOOD = ["#3c1c14", "#72391f", "#9c5528", "#c47a38", "#eeb466"];
  const BROWN = ["#2e1618", "#5c2f23", "#85472c", "#ad6a3c", "#dca672"];
  const TAN = ["#704630", "#b58357", "#d9ab78", "#f2cf9c", "#fff0d2"];
  const GREEN = ["#0e3230", "#1d6b3c", "#35984a", "#66c255", "#c4ee8a"];
  const BLUE = ["#172460", "#2555a8", "#3484d4", "#5db4ee", "#c6eeff"];
  const WHITE = ["#7c86ac", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#363d5a", "#6f7a9c", "#9fabc6", "#cdd7e8", "#ffffff"];
  const STONE = ["#32364a", "#5f6473", "#848996", "#a8acb4", "#dcdedc"];
  const BLACK = ["#0e0b12", "#241e2e", "#383046", "#534a68", "#8a82a4"];

  function C(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  // 素材：5色の階調を12段に補間し、質感関数と光沢を持たせる
  function M(colors, tex, gloss) {
    const src = colors.map(C), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k, a = src[k], b = src[k + 1];
      const R = (a & 255) + ((b & 255) - (a & 255)) * t, G = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
      const B = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
      r[i] = (0xff000000 | ((B + 0.5) << 16) | ((G + 0.5) << 8) | (R + 0.5)) >>> 0;
    }
    return { r, t: tex || null, g: gloss || 0 };
  }
  function mat(m) {
    if (typeof m === "string") return C(m);
    if (Array.isArray(m)) return m._m || (m._m = M(m));
    return m;
  }

  // ノイズ表（質感用）
  const HS = new Float32Array(S * S), NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  function h2(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    HS[i] = h2(x, y); NA[i] = vnoise(x / 8, y / 8); NB[i] = vnoise(x / 3 + 31, y / 3 + 17);
  }
  function ti(x, y) { return (y & 127) * S + (x & 127); }
  const T = {
    fur: (x, y) => (HS[ti(x, (y + (x * 7) % 5) >> 2)] - 0.5) * 0.36 + (NB[ti(x, y)] - 0.5) * 0.16,
    wood: (x, y) => {
      const g = Math.sin(y * 0.95 + NA[ti(x >> 1, y)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x >> 2, y)] - 0.5) * 0.08;
    },
    woodv: (x, y) => {
      const g = Math.sin(x * 0.95 + NA[ti(x, y >> 1)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x, y >> 2)] - 0.5) * 0.08;
    },
    knit: (x, y) => {
      const c = ((x % 5) + 5) % 5, r = (((y + Math.abs(c - 2)) % 4) + 4) % 4;
      return (r === 0 ? -0.17 : r === 2 ? 0.1 : 0) + (HS[ti(x, y)] - 0.5) * 0.08;
    },
    cloth: (x, y) => (((x + y) & 1) ? 0.025 : -0.025) + ((x % 4 === 0) ? -0.025 : 0) + (NA[ti(x, y)] - 0.5) * 0.08,
    stone: (x, y) => {
      const h = HS[ti(x, y)];
      return (NA[ti(x, y)] - 0.5) * 0.3 + (NB[ti(x, y)] - 0.5) * 0.22 + (h > 0.94 ? -0.22 : h < 0.04 ? 0.17 : 0);
    },
    metal: (x, y) => Math.sin(x * 0.3 + y * 0.06) * 0.13 + (HS[ti(x >> 3, y)] - 0.5) * 0.05,
    grain: (x, y) => (HS[ti(x, y)] - 0.5) * 0.09 + (NB[ti(x, y)] - 0.5) * 0.06
  };
  const BY = [0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34];
  function shade(m, v, X, Y) {
    if (m.t) v += m.t(X - TOX, Y - TOY);
    const k = (v * 11 + BY[(Y & 3) * 4 + (X & 3)] * 0.8 + 0.1) | 0;
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 左上光源
  function lit(m, nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + d * 0.68;
    if (m.g && d > 0.86) v += (d - 0.86) / 0.14 * m.g;
    return v;
  }

  function PX(x) { return 82 + (x - CX) * Z; }
  function PY(y) { return 82 + (y - CY) * Z; }
  function raster(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(PX(x0))), xb = Math.min(S - 2, Math.ceil(PX(x1)));
    const ya = Math.max(1, Math.floor(PY(y0))), yb = Math.min(S - 2, Math.ceil(PY(y1)));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - 82) / Z + CY;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5 - 82) / Z + CX, y, X, Y);
        if (c) tgt[Y * S + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return flat ? m : shade(m, lit(m, nx, ny, Math.sqrt(1 - d)) + bias, X, Y);
    });
  }
  // 多角形。縁は面取りした立体に、面は左上が明るい勾配にする
  function poly(p, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2.2 : bev;
    const flat = typeof m === "number", n = p.length;
    let a = 999, b = 999, e = -999, f = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const w = e - a + 0.01, h = f - b + 0.01, xs = [];
    let row = -1;
    raster(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (flat) return m;
      let best = bev * bev, ox = 0, oy = 0;
      if (bev > 0) for (let i = 0, j = n - 1; i < n; j = i++) {
        const sx = p[j][0], sy = p[j][1], dx = p[i][0] - sx, dy = p[i][1] - sy;
        let t = ((x - sx) * dx + (y - sy) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = sx + dx * t - x, qy = sy + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ox = qx; oy = qy; }
      }
      let nx = 0, ny = 0, nz = 1;
      if (ox || oy) {
        const d = Math.sqrt(best) || 0.01, k = (1 - d / bev) * 0.85 / d;
        nx = ox * k; ny = oy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      }
      const g = (0.5 - ((x - a) / w * 0.55 + (y - b) / h * 0.45)) * 0.34;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 角丸の箱
  function rr(x0, y0, w, h, r, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2 : bev;
    const flat = typeof m === "number", mx = x0 + w / 2, my = y0 + h / 2;
    r = Math.min(r, w / 2, h / 2);
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      const sx = x < mx ? -1 : 1, sy = y < my ? -1 : 1;
      const qx = Math.abs(x - mx) - (w / 2 - r), qy = Math.abs(y - my) - (h / 2 - r);
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) { const l = Math.sqrt(qx * qx + qy * qy); d = r - l; gx = qx / l; gy = qy / l; }
      else if (qx > qy) { d = r - qx; gx = 1; }
      else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      if (flat) return m;
      let nx = 0, ny = 0, nz = 1;
      if (d < bev) { const k = (1 - d / bev) * 0.85; nx = gx * sx * k; ny = gy * sy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); }
      const g = (0.5 - ((x - x0) / w * 0.5 + (y - y0) / h * 0.5)) * 0.24;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - dx * t, qy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (flat) return m;
      return shade(m, lit(m, qx / r, qy / r, Math.sqrt(1 - d / (r * r))) + bias, X, Y);
    });
  }
  // 楕円の輪（th は内側へ向かう太さの割合）
  function ring(cx, cy, rx, ry, th, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - th) return 0;
      if (flat) return m;
      const s = (e - (1 - th / 2)) / (th / 2), ux = nx / (e || 1), uy = ny / (e || 1);
      return shade(m, lit(m, ux * s * 0.9, uy * s * 0.9, Math.sqrt(1 - s * s * 0.81)) + bias, X, Y);
    });
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, m, bias) {
    m = mat(m); bias = bias || 0;
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const nx = (x - x0) / w * 2 - 1;
      return shade(m, lit(m, nx * 0.96, -0.08, Math.sqrt(1 - nx * nx * 0.92)) + bias, X, Y);
    });
  }
  function put(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c; }
  function mark(X, Y) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
  // 画素単位の小さな点（n×n）
  function px(x, y, col, n) {
    const c = C(col), X = Math.round(PX(x)), Y = Math.round(PY(y));
    n = n || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      put(X + i, Y + j, c);
      if (X + i > 0 && X + i < S - 1 && Y + j > 0 && Y + j < S - 1) mark(X + i, Y + j);
    }
  }
  // 線。細い指定は1画素の線、太い指定は丸棒
  function line(x0, y0, x1, y1, col, w) {
    w = w || 0;
    if (w * Z > 1.6) { cap(x0, y0, x1, y1, w / 2, w / 2, col); return; }
    const c = typeof col === "string" ? C(col) : mat(col).r[8];
    let X = Math.round(PX(x0)), Y = Math.round(PY(y0));
    const X1 = Math.round(PX(x1)), Y1 = Math.round(PY(y1));
    const dx = Math.abs(X1 - X), dy = -Math.abs(Y1 - Y), sx = X < X1 ? 1 : -1, sy = Y < Y1 ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 400; i++) {
      put(X, Y, c);
      if (X > 0 && X < S - 1 && Y > 0 && Y < S - 1) mark(X, Y);
      if (X === X1 && Y === Y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; X += sx; }
      if (e2 <= dx) { err += dx; Y += sy; }
    }
  }
  function path(p, col, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col, w); }
  function bez(a, b, c, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 30) << 16) | ((((c >> 8) & 255) * 0.22 + 12) << 8) | ((c & 255) * 0.3 + 24)) >>> 0;
  }
  // 部品を別紙に描いて濃い輪郭を付けて重ねる。key を付けた部品は使い回し、dx,dy(画素)でずらせる
  function part(fn, key, dx, dy) {
    let s = key === undefined ? null : cache[key];
    let n = 0, I = tmpI, V = tmpC;
    if (!s) {
      const prev = tgt, ox = bx0, oy = by0, ex = bx1, ey = by1;
      tgt = scratch; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
      fn();
      tgt = prev;
      const ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1), xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        let c = scratch[i];
        if (!c) {
          const q = scratch[i - S] || scratch[i - 1] || scratch[i + 1] || scratch[i + S];
          if (!q) continue;
          c = ink(q);
        }
        tmpI[n] = i; tmpC[n] = c; n++;
      }
      for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
      bx0 = ox; by0 = oy; bx1 = ex; by1 = ey;
      if (key !== undefined) s = cache[key] = { i: tmpI.slice(0, n), c: tmpC.slice(0, n) };
    }
    if (s) { I = s.i; V = s.c; n = I.length; }
    dx = dx || 0; dy = dy || 0;
    if (!dx && !dy) { for (let k = 0; k < n; k++) tgt[I[k]] = V[k]; return; }
    for (let k = 0; k < n; k++) {
      const i = I[k], x = i % S + dx, y = (i / S | 0) + dy;
      put(x, y, V[k]);
    }
  }
  // きらめき（輪郭なし）
  function spark(x, y, r, col, core) {
    const c = C(col || "#ffc930"), w = C(core || "#ffffff"), e = ink(c);
    const X = Math.round(PX(x)), Y = Math.round(PY(y)), R = Math.max(2, Math.round(r * Z));
    for (let k = R; k >= 0; k--) {
      const q = k > R * 0.55 ? c : w;
      put(X - k, Y, q); put(X + k, Y, q); put(X, Y - k, q); put(X, Y + k, q);
      if (k < R * 0.45) {
        put(X - k, Y - 1, c); put(X + k, Y + 1, c); put(X - 1, Y + k, c); put(X + 1, Y - k, c);
      }
    }
    put(X - R - 1, Y, e); put(X + R + 1, Y, e); put(X, Y - R - 1, e); put(X, Y + R + 1, e);
    if (R > 3) { put(X - 2, Y - 2, c); put(X + 2, Y + 2, c); put(X + 2, Y - 2, c); put(X - 2, Y + 2, c); }
  }
  // 立ちのぼる湯気（16コマ周期）
  function steam(x, y, len, f, seed, amp) {
    amp = amp === undefined ? 2 : amp;
    const n = Math.round(len * Z), Y0 = Math.round(PY(y));
    const c0 = C("#ffffff"), c1 = C("#e2e8f6"), c2 = C("#a4b0d2");
    for (let j = 0; j < n; j++) {
      const i = j / Z, m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 11) continue;
      const cx = Math.round(PX(x + amp * Math.sin((i - f + seed) * TAU / 16)));
      const hw = Math.round(Math.sin(Math.PI * (m + 0.3) / 11.6) * (1 + j / n * 1.2) * Z * 0.8);
      const Y = Y0 - j;
      for (let k = -hw; k <= hw; k++) {
        const e = Math.abs(k) >= hw - 0.5;
        if (e && ((cx + k + Y) & 1)) continue;
        put(cx + k, Y, e ? c2 : Math.abs(k) > hw * 0.45 ? c1 : c0);
      }
    }
  }
  // 音もなく舞う丸い粒（雪・泡の光など）
  function mote(x, y, r, col, rim) {
    const c = C(col), e = rim ? C(rim) : 0, X = Math.round(PX(x)), Y = Math.round(PY(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, c);
      else if (e && d <= (r + 1) * (r + 1) + 0.3) put(X + i, Y + j, e);
    }
  }

  function render(frame) {
    const f = (((frame + SHIFT) % 48) + 48) % 48;
    fb.fill(0);
    tgt = fb;
    TOX = 0; TOY = 0;
    scene(f, f * TAU / 48);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return polo_mallet_hi;
},
function(){
const swim_start_block_lane_hi = (() => {
  // 競泳プール台　12fps・48コマ
  const VIEW = [34, 34, 2.35], SHIFT = 0;
  function scene(f, ph) {
    const SV = M(SILVER, T.metal, 0.4), SVN = M(SILVER, T.grain, 0.3);
    const DECK = M(STONE, T.stone);
    part(() => {
      poly([[8, 19], [60, 19], [61, 26.4], [7, 26.4]], DECK, 0.06, 1);
      for (let x = 14; x < 58; x += 9) { line(x, 19.4, x - 1, 26, "#5f6473", 0); line(x + 0.6, 19.4, x - 0.4, 26, "#dcdedc", 0); }
      line(8, 23, 60.6, 23, "#848996", 0);
    }, "deck");
    const W = ["#123a78", "#1c4c94", "#2555a8", "#2c6cbe", "#3484d4", "#46a0e2", "#5db4ee", "#8ed2f8", "#c6eeff"].map(C);
    part(() => {
      raster(3, 27, 65, 62.4, (x, y, X, Y) => {
        const k = (y - 27) / 35;
        if (y < 27 || y > 62 || x < 7 - 4 * k || x > 61 + 4 * k) return 0;
        const s = 0.55 + k * 0.45;
        const w = Math.sin(x * 0.35 / s + y * 0.7 - ph * 2) + Math.sin(x * 0.22 / s - y * 0.55 + ph);
        let i = y < 31 ? 2 : y < 38 ? 3 : 4;
        if (w > 1.05) i++; if (w > 1.5) i++; if (w > 1.78) i += 2;
        if (w < -1.25) i--; if (w < -1.7) i--;
        if (y < 29) i = 1;
        if (HS[ti(X, Y)] > 0.93) i++;
        return W[Math.max(0, Math.min(8, i))];
      });
      for (let x = 19; x < 52; x += 16) for (let y = 36; y < 58; y += 1.3) if ((y * 3 | 0) % 2) line(x + 1.2 * Math.sin(y + ph * 2) + (x - 34) * (y - 36) / 90, y, x + 2 + 1.2 * Math.sin(y + ph * 2) + (x - 34) * (y - 36) / 90, y, "#123a78", 0);
    });
    for (const [a, b] of [[[17, 28], [8, 61]], [[50, 28], [59, 61]]]) {
      line(a[0], a[1], b[0], b[1], "#dbe2f0", 0);
      let n = 0;
      for (let t = 0; t < 1.01; t += 0.105, n++) {
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + Math.sin(ph * 2 + n * 0.9);
        part(() => {
          const rx = 1.8 + t * 1.2, ry = 1.6 + t * 0.8;
          ell(x, y, rx, ry, M(n % 2 ? WHITE : RED, null, 0.5));
          line(x, y - ry * 0.7, x, y + ry * 0.7, n % 2 ? "#b8c2da" : "#8a0e1e", 0);
          px(x - rx * 0.55, y - ry * 0.55, "#ffffff", 2);
        });
      }
    }
    part(() => {
      poly([[26, 14], [42, 14], [41, 28], [27, 28]], SV, 0, 3);
      line(29, 17, 29, 27, "#ffffff", 0); line(38.6, 17, 38, 27, "#363d5a", 0);
      rr(30.6, 18.6, 7.8, 6, 1, M(RED, T.grain, 0.4), 0, 1);
      line(32, 20, 36.6, 20, "#ff9a84", 0); rr(33.6, 20.6, 1.8, 3.2, 0.2, "#ffffff");
    }, "post");
    part(() => {
      poly([[23, 6], [45, 6], [48, 13], [20, 13]], SVN, 0.06, 1.4);
      rr(20, 13, 29, 3.2, 0.6, SVN, -0.14, 1);
      for (let x = 26; x <= 43; x += 2.8) for (let y = 8; y < 12; y += 1.6) { px(x - (y - 8) * 0.25, y, "#6f7a9c", 1); px(x - (y - 8) * 0.25, y + 0.45, "#ffffff", 1); }
      line(24, 6.8, 44, 6.8, "#ffffff", 0); line(20.6, 13.4, 48, 13.4, "#ffffff", 0);
    }, "plate");
    part(() => { path([[21, 18], [21, 22], [25, 23]], SV, 2); path([[47, 18], [47, 22], [43, 23]], SV, 2); }, "grips");
    const t = f - 8, cx = 34, cy = 49;
    if (t >= 0 && t < 30) {
      const k = t / 30;
      for (let i = 0; i < 3; i++) {
        const R = k * 30 - i * 6;
        if (R > 2 && R < 23) {
          const n = Math.ceil(R * 16);
          for (let q = 0; q < n; q++) {
            if (i === 2 && q % 4 > 1) continue;
            const a = q * TAU / n;
            px(cx + R * Math.cos(a), cy + R * 0.34 * Math.sin(a), i ? "#c6eeff" : "#ffffff", i ? 1 : 2);
          }
        }
      }
      const h = Math.sin(Math.min(1, t / 20) * Math.PI);
      if (h > 0.05) {
        part(() => {
          const WT = M(["#5cb0e4", "#8ed2f8", "#c6eeff", "#eafaff", "#ffffff"], T.stone);
          for (const [dx, m] of [[-8, 0.55], [-4, 0.85], [0, 1.25], [4, 0.9], [8, 0.6]]) {
            const tx = cx + dx * (1 + k), ty = cy - h * 17 * m;
            poly([[cx + dx - 3.5, cy + 2], [cx + dx * (1 + k * 0.5) - 1.2, (cy + ty) / 2], [tx, ty], [cx + dx * (1 + k * 0.5) + 1.4, (cy + ty) / 2 + 1], [cx + dx + 3.5, cy + 2]], WT, 0.04, 2);
            ell(tx, ty - 1.6, 1, 1.2, WT);
            line(cx + dx, cy, tx, ty + 2, "#ffffff", 0);
          }
          ell(cx, cy + 1, 7 + h * 6, 2.5 + h, WHITE);
        });
      }
      for (let i = 0; i < 16; i++) {
        const vx = (i - 7.5) * 0.14, vy = 2 + ((i * 5) % 7) * 0.27;
        const u = t * 0.75, x = cx + vx * u * 1.7, y = cy - 4 - vy * u * 1.5 + u * u * 0.22;
        if (y < 56 && y > 14 && x > 8 && x < 58) mote(x, y, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? "#ffffff" : "#c6eeff", "#2555a8");
      }
    }
    if ((f + 4) % 24 < 8) spark(54, 10, 2, "#66b8ee");
  }

  const S = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  const tmpI = new Int32Array(S * S), tmpC = new Uint32Array(S * S);
  const Z = VIEW[2], CX = VIEW[0], CY = VIEW[1];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, TOX = 0, TOY = 0;
  const cache = {}, hexCache = {};

  const RED = ["#5c0b1b", "#a3162a", "#d02c38", "#ee4b45", "#ff9a84"];
  const PINK = ["#7d2c56", "#c75386", "#ee7fa8", "#ffa9c4", "#ffdfea"];
  const ORANGE = ["#7a2a0c", "#c25216", "#ee7a1e", "#ff9f38", "#ffd48a"];
  const YELLOW = ["#94600e", "#d89a1c", "#ffc930", "#ffe466", "#fffac4"];
  const GOLD = ["#5c370a", "#a86f16", "#d99f26", "#ffd045", "#fff6ba"];
  const WOOD = ["#3c1c14", "#72391f", "#9c5528", "#c47a38", "#eeb466"];
  const BROWN = ["#2e1618", "#5c2f23", "#85472c", "#ad6a3c", "#dca672"];
  const TAN = ["#704630", "#b58357", "#d9ab78", "#f2cf9c", "#fff0d2"];
  const GREEN = ["#0e3230", "#1d6b3c", "#35984a", "#66c255", "#c4ee8a"];
  const BLUE = ["#172460", "#2555a8", "#3484d4", "#5db4ee", "#c6eeff"];
  const WHITE = ["#7c86ac", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#363d5a", "#6f7a9c", "#9fabc6", "#cdd7e8", "#ffffff"];
  const STONE = ["#32364a", "#5f6473", "#848996", "#a8acb4", "#dcdedc"];
  const BLACK = ["#0e0b12", "#241e2e", "#383046", "#534a68", "#8a82a4"];

  function C(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  // 素材：5色の階調を12段に補間し、質感関数と光沢を持たせる
  function M(colors, tex, gloss) {
    const src = colors.map(C), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k, a = src[k], b = src[k + 1];
      const R = (a & 255) + ((b & 255) - (a & 255)) * t, G = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
      const B = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
      r[i] = (0xff000000 | ((B + 0.5) << 16) | ((G + 0.5) << 8) | (R + 0.5)) >>> 0;
    }
    return { r, t: tex || null, g: gloss || 0 };
  }
  function mat(m) {
    if (typeof m === "string") return C(m);
    if (Array.isArray(m)) return m._m || (m._m = M(m));
    return m;
  }

  // ノイズ表（質感用）
  const HS = new Float32Array(S * S), NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  function h2(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    HS[i] = h2(x, y); NA[i] = vnoise(x / 8, y / 8); NB[i] = vnoise(x / 3 + 31, y / 3 + 17);
  }
  function ti(x, y) { return (y & 127) * S + (x & 127); }
  const T = {
    fur: (x, y) => (HS[ti(x, (y + (x * 7) % 5) >> 2)] - 0.5) * 0.36 + (NB[ti(x, y)] - 0.5) * 0.16,
    wood: (x, y) => {
      const g = Math.sin(y * 0.95 + NA[ti(x >> 1, y)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x >> 2, y)] - 0.5) * 0.08;
    },
    woodv: (x, y) => {
      const g = Math.sin(x * 0.95 + NA[ti(x, y >> 1)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x, y >> 2)] - 0.5) * 0.08;
    },
    knit: (x, y) => {
      const c = ((x % 5) + 5) % 5, r = (((y + Math.abs(c - 2)) % 4) + 4) % 4;
      return (r === 0 ? -0.17 : r === 2 ? 0.1 : 0) + (HS[ti(x, y)] - 0.5) * 0.08;
    },
    cloth: (x, y) => (((x + y) & 1) ? 0.025 : -0.025) + ((x % 4 === 0) ? -0.025 : 0) + (NA[ti(x, y)] - 0.5) * 0.08,
    stone: (x, y) => {
      const h = HS[ti(x, y)];
      return (NA[ti(x, y)] - 0.5) * 0.3 + (NB[ti(x, y)] - 0.5) * 0.22 + (h > 0.94 ? -0.22 : h < 0.04 ? 0.17 : 0);
    },
    metal: (x, y) => Math.sin(x * 0.3 + y * 0.06) * 0.13 + (HS[ti(x >> 3, y)] - 0.5) * 0.05,
    grain: (x, y) => (HS[ti(x, y)] - 0.5) * 0.09 + (NB[ti(x, y)] - 0.5) * 0.06
  };
  const BY = [0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34];
  function shade(m, v, X, Y) {
    if (m.t) v += m.t(X - TOX, Y - TOY);
    const k = (v * 11 + BY[(Y & 3) * 4 + (X & 3)] * 0.8 + 0.1) | 0;
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 左上光源
  function lit(m, nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + d * 0.68;
    if (m.g && d > 0.86) v += (d - 0.86) / 0.14 * m.g;
    return v;
  }

  function PX(x) { return 82 + (x - CX) * Z; }
  function PY(y) { return 82 + (y - CY) * Z; }
  function raster(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(PX(x0))), xb = Math.min(S - 2, Math.ceil(PX(x1)));
    const ya = Math.max(1, Math.floor(PY(y0))), yb = Math.min(S - 2, Math.ceil(PY(y1)));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - 82) / Z + CY;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5 - 82) / Z + CX, y, X, Y);
        if (c) tgt[Y * S + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return flat ? m : shade(m, lit(m, nx, ny, Math.sqrt(1 - d)) + bias, X, Y);
    });
  }
  // 多角形。縁は面取りした立体に、面は左上が明るい勾配にする
  function poly(p, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2.2 : bev;
    const flat = typeof m === "number", n = p.length;
    let a = 999, b = 999, e = -999, f = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const w = e - a + 0.01, h = f - b + 0.01, xs = [];
    let row = -1;
    raster(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (flat) return m;
      let best = bev * bev, ox = 0, oy = 0;
      if (bev > 0) for (let i = 0, j = n - 1; i < n; j = i++) {
        const sx = p[j][0], sy = p[j][1], dx = p[i][0] - sx, dy = p[i][1] - sy;
        let t = ((x - sx) * dx + (y - sy) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = sx + dx * t - x, qy = sy + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ox = qx; oy = qy; }
      }
      let nx = 0, ny = 0, nz = 1;
      if (ox || oy) {
        const d = Math.sqrt(best) || 0.01, k = (1 - d / bev) * 0.85 / d;
        nx = ox * k; ny = oy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      }
      const g = (0.5 - ((x - a) / w * 0.55 + (y - b) / h * 0.45)) * 0.34;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 角丸の箱
  function rr(x0, y0, w, h, r, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2 : bev;
    const flat = typeof m === "number", mx = x0 + w / 2, my = y0 + h / 2;
    r = Math.min(r, w / 2, h / 2);
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      const sx = x < mx ? -1 : 1, sy = y < my ? -1 : 1;
      const qx = Math.abs(x - mx) - (w / 2 - r), qy = Math.abs(y - my) - (h / 2 - r);
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) { const l = Math.sqrt(qx * qx + qy * qy); d = r - l; gx = qx / l; gy = qy / l; }
      else if (qx > qy) { d = r - qx; gx = 1; }
      else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      if (flat) return m;
      let nx = 0, ny = 0, nz = 1;
      if (d < bev) { const k = (1 - d / bev) * 0.85; nx = gx * sx * k; ny = gy * sy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); }
      const g = (0.5 - ((x - x0) / w * 0.5 + (y - y0) / h * 0.5)) * 0.24;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - dx * t, qy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (flat) return m;
      return shade(m, lit(m, qx / r, qy / r, Math.sqrt(1 - d / (r * r))) + bias, X, Y);
    });
  }
  // 楕円の輪（th は内側へ向かう太さの割合）
  function ring(cx, cy, rx, ry, th, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - th) return 0;
      if (flat) return m;
      const s = (e - (1 - th / 2)) / (th / 2), ux = nx / (e || 1), uy = ny / (e || 1);
      return shade(m, lit(m, ux * s * 0.9, uy * s * 0.9, Math.sqrt(1 - s * s * 0.81)) + bias, X, Y);
    });
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, m, bias) {
    m = mat(m); bias = bias || 0;
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const nx = (x - x0) / w * 2 - 1;
      return shade(m, lit(m, nx * 0.96, -0.08, Math.sqrt(1 - nx * nx * 0.92)) + bias, X, Y);
    });
  }
  function put(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c; }
  function mark(X, Y) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
  // 画素単位の小さな点（n×n）
  function px(x, y, col, n) {
    const c = C(col), X = Math.round(PX(x)), Y = Math.round(PY(y));
    n = n || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      put(X + i, Y + j, c);
      if (X + i > 0 && X + i < S - 1 && Y + j > 0 && Y + j < S - 1) mark(X + i, Y + j);
    }
  }
  // 線。細い指定は1画素の線、太い指定は丸棒
  function line(x0, y0, x1, y1, col, w) {
    w = w || 0;
    if (w * Z > 1.6) { cap(x0, y0, x1, y1, w / 2, w / 2, col); return; }
    const c = typeof col === "string" ? C(col) : mat(col).r[8];
    let X = Math.round(PX(x0)), Y = Math.round(PY(y0));
    const X1 = Math.round(PX(x1)), Y1 = Math.round(PY(y1));
    const dx = Math.abs(X1 - X), dy = -Math.abs(Y1 - Y), sx = X < X1 ? 1 : -1, sy = Y < Y1 ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 400; i++) {
      put(X, Y, c);
      if (X > 0 && X < S - 1 && Y > 0 && Y < S - 1) mark(X, Y);
      if (X === X1 && Y === Y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; X += sx; }
      if (e2 <= dx) { err += dx; Y += sy; }
    }
  }
  function path(p, col, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col, w); }
  function bez(a, b, c, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 30) << 16) | ((((c >> 8) & 255) * 0.22 + 12) << 8) | ((c & 255) * 0.3 + 24)) >>> 0;
  }
  // 部品を別紙に描いて濃い輪郭を付けて重ねる。key を付けた部品は使い回し、dx,dy(画素)でずらせる
  function part(fn, key, dx, dy) {
    let s = key === undefined ? null : cache[key];
    let n = 0, I = tmpI, V = tmpC;
    if (!s) {
      const prev = tgt, ox = bx0, oy = by0, ex = bx1, ey = by1;
      tgt = scratch; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
      fn();
      tgt = prev;
      const ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1), xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        let c = scratch[i];
        if (!c) {
          const q = scratch[i - S] || scratch[i - 1] || scratch[i + 1] || scratch[i + S];
          if (!q) continue;
          c = ink(q);
        }
        tmpI[n] = i; tmpC[n] = c; n++;
      }
      for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
      bx0 = ox; by0 = oy; bx1 = ex; by1 = ey;
      if (key !== undefined) s = cache[key] = { i: tmpI.slice(0, n), c: tmpC.slice(0, n) };
    }
    if (s) { I = s.i; V = s.c; n = I.length; }
    dx = dx || 0; dy = dy || 0;
    if (!dx && !dy) { for (let k = 0; k < n; k++) tgt[I[k]] = V[k]; return; }
    for (let k = 0; k < n; k++) {
      const i = I[k], x = i % S + dx, y = (i / S | 0) + dy;
      put(x, y, V[k]);
    }
  }
  // きらめき（輪郭なし）
  function spark(x, y, r, col, core) {
    const c = C(col || "#ffc930"), w = C(core || "#ffffff"), e = ink(c);
    const X = Math.round(PX(x)), Y = Math.round(PY(y)), R = Math.max(2, Math.round(r * Z));
    for (let k = R; k >= 0; k--) {
      const q = k > R * 0.55 ? c : w;
      put(X - k, Y, q); put(X + k, Y, q); put(X, Y - k, q); put(X, Y + k, q);
      if (k < R * 0.45) {
        put(X - k, Y - 1, c); put(X + k, Y + 1, c); put(X - 1, Y + k, c); put(X + 1, Y - k, c);
      }
    }
    put(X - R - 1, Y, e); put(X + R + 1, Y, e); put(X, Y - R - 1, e); put(X, Y + R + 1, e);
    if (R > 3) { put(X - 2, Y - 2, c); put(X + 2, Y + 2, c); put(X + 2, Y - 2, c); put(X - 2, Y + 2, c); }
  }
  // 立ちのぼる湯気（16コマ周期）
  function steam(x, y, len, f, seed, amp) {
    amp = amp === undefined ? 2 : amp;
    const n = Math.round(len * Z), Y0 = Math.round(PY(y));
    const c0 = C("#ffffff"), c1 = C("#e2e8f6"), c2 = C("#a4b0d2");
    for (let j = 0; j < n; j++) {
      const i = j / Z, m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 11) continue;
      const cx = Math.round(PX(x + amp * Math.sin((i - f + seed) * TAU / 16)));
      const hw = Math.round(Math.sin(Math.PI * (m + 0.3) / 11.6) * (1 + j / n * 1.2) * Z * 0.8);
      const Y = Y0 - j;
      for (let k = -hw; k <= hw; k++) {
        const e = Math.abs(k) >= hw - 0.5;
        if (e && ((cx + k + Y) & 1)) continue;
        put(cx + k, Y, e ? c2 : Math.abs(k) > hw * 0.45 ? c1 : c0);
      }
    }
  }
  // 音もなく舞う丸い粒（雪・泡の光など）
  function mote(x, y, r, col, rim) {
    const c = C(col), e = rim ? C(rim) : 0, X = Math.round(PX(x)), Y = Math.round(PY(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, c);
      else if (e && d <= (r + 1) * (r + 1) + 0.3) put(X + i, Y + j, e);
    }
  }

  function render(frame) {
    const f = (((frame + SHIFT) % 48) + 48) % 48;
    fb.fill(0);
    tgt = fb;
    TOX = 0; TOY = 0;
    scene(f, f * TAU / 48);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return swim_start_block_lane_hi;
},
function(){
const pole_vault_hi = (() => {
  // 棒高跳び　12fps・48コマ
  const VIEW = [35, 36, 2.26], SHIFT = 17;
  function scene(f, ph) {
    const MAT = M(["#0e1c52", "#1e42a0", "#2e66d0", "#4c92ee", "#acd6ff"], T.cloth, 0.2);
    const SV = M(SILVER, T.metal, 0.4);
    part(() => {
      rr(4, 63.6, 62, 3.6, 1, M(ORANGE, T.stone), 0, 1);
      line(5, 65.4, 66, 65.4, "#ffd48a", 0);
    }, "track");
    part(() => { poly([[30, 50], [60, 48], [66, 53], [36, 56]], MAT, 0.1, 1.4); line(33, 51, 60, 49.2, "#acd6ff", 0); }, "matTop");
    part(() => { poly([[30, 51], [36, 56], [36, 66], [30, 61]], MAT, -0.24, 1); }, "matSide");
    part(() => {
      rr(36, 55, 30, 11, 1.4, MAT, -0.02, 2.4);
      for (const x of [46, 56]) { line(x, 56, x, 65, "#0e1c52", 0); line(x + 0.6, 56, x + 0.6, 65, "#4c92ee", 0); }
      line(38, 61, 63.6, 61, "#ffffff", 0.8);
    }, "matFront");
    const shake = f >= 28 && f < 33 ? (f % 2) * 0.8 : 0;
    part(() => {
      cap(47, 9, 47, 50, 1.2, 1.2, SV); rr(44, 49, 7, 3, 0.8, SV, -0.1, 0.8);
      ell(47, 9, 1.8, 1.8, M(RED, null, 0.5));
      for (let y = 14; y < 46; y += 4) line(46.2, y, 47.4, y, "#363d5a", 0);
    }, "postB");
    part(() => {
      cap(47, 22 + shake, 36, 29 + shake, 1.1, 1.1, YELLOW);
      for (let k = 0; k < 4; k++) cap(45 - k * 3, 23.3 + k * 1.9 + shake, 44 - k * 3, 23.9 + k * 1.9 + shake, 1.1, 1.1, RED);
    });
    part(() => {
      cap(35, 16, 35, 58, 1.3, 1.3, SV); rr(32, 57, 7, 3, 0.8, SV, -0.1, 0.8);
      ell(35, 16, 1.9, 1.9, M(RED, null, 0.5));
      for (let y = 21; y < 54; y += 4) line(34.2, y, 35.4, y, "#363d5a", 0);
    }, "postF");
    const keys = [
      [0, 15, 48, 0], [6, 20, 47, 0.15], [13, 27, 38, 1.3], [19, 32, 19, 2.6], [24, 42, 14, 1.6],
      [29, 52, 22, 0.4], [34, 50, 45, -1.2], [36, 50, 49, -1.5], [38, 50, 46, -1.4], [41, 50, 48, -1.3], [48, 15, 48, 0]
    ];
    let x = 15, y = 48, a = 0;
    for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
      const p = keys[i - 1], q = keys[i], k = (f - p[0]) / (q[0] - p[0]);
      x = p[1] + (q[1] - p[1]) * k; y = p[2] + (q[2] - p[2]) * k; a = p[3] + (q[3] - p[3]) * k;
      break;
    }
    const B = (dx, dy) => rot(x + dx, y + dy, x, y, a);
    const run = f < 8 ? Math.sin(f * Math.PI / 2) * 4 : 0;
    let pole;
    if (f < 8) pole = [[x - 7, y + 4], [x + 6, y - 1], [x + 22, y - 6 + f]];
    else if (f < 22) {
      const hand = B(3, -8), k = Math.sin((f - 8) / 14 * Math.PI);
      pole = [[31, 62], [(31 + hand[0]) / 2 - 12 * k, (62 + hand[1]) / 2 - 2], hand];
    } else if (f < 40) {
      const k = Math.min(1, (f - 22) / 12);
      pole = [[31, 62], [31 - 10 * k, 46], [31 - 22 * k, 30 + 31 * k]];
    } else {
      const k = (f - 40) / 8;
      pole = [[31 + (4 - 31) * k, 62 - 6 * k], [9 + 8 * k, 46 + 5 * k], [9 + 24 * k, 61 - 15 * k]];
    }
    const curve = bez(pole[0], pole[1], pole[2], 18);
    part(() => {
      for (let i = 1; i < curve.length; i++) cap(curve[i - 1][0], curve[i - 1][1], curve[i][0], curve[i][1], 1, 1, ["#8a8468", "#b8b298", "#e8e2c8", "#fbf8e8", "#ffffff"]);
      for (const i of [3, 4, 5]) ell(curve[i][0], curve[i][1], 1.1, 1.1, RED);
    });
    const SKIN = M(["#a86250", "#d4906c", "#f2b890", "#ffd8bc", "#fff0e0"]);
    for (const s of [-1, 1]) {
      part(() => {
        const p = B(s * 1, 4), q = B(s * 3 + s * run * 0.5, 9), r = B(s * (s < 0 ? 4 : 1) + s * run, 14);
        const R = s < 0 ? B(-4 - run, 14) : B(1 + run, 14);
        cap(p[0], p[1], q[0], q[1], 1.8, 1.4, SKIN, s < 0 ? -0.1 : 0); cap(q[0], q[1], R[0], R[1], 1.4, 1.1, SKIN, s < 0 ? -0.1 : 0);
        ell(R[0], R[1], 2.3, 2.1, M(WHITE, null, 0.3));
        line(R[0] - 1.4, R[1] + 1, R[0] + 1.6, R[1] + 1, "#2555a8", 0);
      });
    }
    part(() => {
      poly([B(-3.6, -5), B(3.6, -5), B(3, 3), B(-3, 3)], M(RED, T.cloth, 0.2), 0.02, 2);
      const p = B(-1.2, -4.4), q = B(-1.2, 2.4); line(p[0], p[1], q[0], q[1], "#ff9a84", 0.8);
      const n = B(0.8, -1.4); ell(n[0], n[1], 1.7, 1.7, "#ffffff"); px(n[0] - 0.2, n[1] - 0.6, "#a3162a", 2);
    });
    part(() => { poly([B(-3.5, 2), B(3.5, 2), B(3.6, 6), B(0.4, 6), B(0, 4.6), B(-0.4, 6), B(-3.6, 6)], BLACK, 0.02, 1.4); });
    part(() => {
      const h = B(0, -10); ell(h[0], h[1], 4.2, 4.2, SKIN);
      const hr = B(-0.4, -12.2); ell(hr[0], hr[1], 4.2, 2.6, M(BROWN, T.woodv, 0.3));
      const hb = B(-3, -10.4); ell(hb[0], hb[1], 1.6, 2.6, M(BROWN, T.woodv, 0.3));
      const e = B(1.6, -9.6), m = B(2, -7.6);
      px(e[0], e[1], "#251728", 2); px(m[0], m[1], "#a8403c", 1);
    });
    part(() => {
      const p = B(2, -4), q = B(6, -5), r = B(f < 22 ? 4 : 8, f < 22 ? -8 : -1);
      cap(p[0], p[1], q[0], q[1], 1.4, 1.1, SKIN); cap(q[0], q[1], r[0], r[1], 1.1, 0.9, SKIN);
      ell(r[0], r[1], 1.2, 1.2, SKIN);
    });
    if (f >= 35 && f < 40) { const t = f - 35; for (const s of [-1, 1]) { spark(50 + s * (9 + t * 1.5), 49 - t, 2, "#5db4ee"); mote(50 + s * (13 + t), 52 - t * 2, 1, "#c6eeff", "#2e66d0"); } }
    if (f >= 23 && f < 31) spark(58, 10, f < 25 || f > 28 ? 2 : 3, "#ffc930");
  }

  const S = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  const tmpI = new Int32Array(S * S), tmpC = new Uint32Array(S * S);
  const Z = VIEW[2], CX = VIEW[0], CY = VIEW[1];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, TOX = 0, TOY = 0;
  const cache = {}, hexCache = {};

  const RED = ["#5c0b1b", "#a3162a", "#d02c38", "#ee4b45", "#ff9a84"];
  const PINK = ["#7d2c56", "#c75386", "#ee7fa8", "#ffa9c4", "#ffdfea"];
  const ORANGE = ["#7a2a0c", "#c25216", "#ee7a1e", "#ff9f38", "#ffd48a"];
  const YELLOW = ["#94600e", "#d89a1c", "#ffc930", "#ffe466", "#fffac4"];
  const GOLD = ["#5c370a", "#a86f16", "#d99f26", "#ffd045", "#fff6ba"];
  const WOOD = ["#3c1c14", "#72391f", "#9c5528", "#c47a38", "#eeb466"];
  const BROWN = ["#2e1618", "#5c2f23", "#85472c", "#ad6a3c", "#dca672"];
  const TAN = ["#704630", "#b58357", "#d9ab78", "#f2cf9c", "#fff0d2"];
  const GREEN = ["#0e3230", "#1d6b3c", "#35984a", "#66c255", "#c4ee8a"];
  const BLUE = ["#172460", "#2555a8", "#3484d4", "#5db4ee", "#c6eeff"];
  const WHITE = ["#7c86ac", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#363d5a", "#6f7a9c", "#9fabc6", "#cdd7e8", "#ffffff"];
  const STONE = ["#32364a", "#5f6473", "#848996", "#a8acb4", "#dcdedc"];
  const BLACK = ["#0e0b12", "#241e2e", "#383046", "#534a68", "#8a82a4"];

  function C(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  // 素材：5色の階調を12段に補間し、質感関数と光沢を持たせる
  function M(colors, tex, gloss) {
    const src = colors.map(C), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k, a = src[k], b = src[k + 1];
      const R = (a & 255) + ((b & 255) - (a & 255)) * t, G = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
      const B = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
      r[i] = (0xff000000 | ((B + 0.5) << 16) | ((G + 0.5) << 8) | (R + 0.5)) >>> 0;
    }
    return { r, t: tex || null, g: gloss || 0 };
  }
  function mat(m) {
    if (typeof m === "string") return C(m);
    if (Array.isArray(m)) return m._m || (m._m = M(m));
    return m;
  }

  // ノイズ表（質感用）
  const HS = new Float32Array(S * S), NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  function h2(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    HS[i] = h2(x, y); NA[i] = vnoise(x / 8, y / 8); NB[i] = vnoise(x / 3 + 31, y / 3 + 17);
  }
  function ti(x, y) { return (y & 127) * S + (x & 127); }
  const T = {
    fur: (x, y) => (HS[ti(x, (y + (x * 7) % 5) >> 2)] - 0.5) * 0.36 + (NB[ti(x, y)] - 0.5) * 0.16,
    wood: (x, y) => {
      const g = Math.sin(y * 0.95 + NA[ti(x >> 1, y)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x >> 2, y)] - 0.5) * 0.08;
    },
    woodv: (x, y) => {
      const g = Math.sin(x * 0.95 + NA[ti(x, y >> 1)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x, y >> 2)] - 0.5) * 0.08;
    },
    knit: (x, y) => {
      const c = ((x % 5) + 5) % 5, r = (((y + Math.abs(c - 2)) % 4) + 4) % 4;
      return (r === 0 ? -0.17 : r === 2 ? 0.1 : 0) + (HS[ti(x, y)] - 0.5) * 0.08;
    },
    cloth: (x, y) => (((x + y) & 1) ? 0.025 : -0.025) + ((x % 4 === 0) ? -0.025 : 0) + (NA[ti(x, y)] - 0.5) * 0.08,
    stone: (x, y) => {
      const h = HS[ti(x, y)];
      return (NA[ti(x, y)] - 0.5) * 0.3 + (NB[ti(x, y)] - 0.5) * 0.22 + (h > 0.94 ? -0.22 : h < 0.04 ? 0.17 : 0);
    },
    metal: (x, y) => Math.sin(x * 0.3 + y * 0.06) * 0.13 + (HS[ti(x >> 3, y)] - 0.5) * 0.05,
    grain: (x, y) => (HS[ti(x, y)] - 0.5) * 0.09 + (NB[ti(x, y)] - 0.5) * 0.06
  };
  const BY = [0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34];
  function shade(m, v, X, Y) {
    if (m.t) v += m.t(X - TOX, Y - TOY);
    const k = (v * 11 + BY[(Y & 3) * 4 + (X & 3)] * 0.8 + 0.1) | 0;
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 左上光源
  function lit(m, nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + d * 0.68;
    if (m.g && d > 0.86) v += (d - 0.86) / 0.14 * m.g;
    return v;
  }

  function PX(x) { return 82 + (x - CX) * Z; }
  function PY(y) { return 82 + (y - CY) * Z; }
  function raster(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(PX(x0))), xb = Math.min(S - 2, Math.ceil(PX(x1)));
    const ya = Math.max(1, Math.floor(PY(y0))), yb = Math.min(S - 2, Math.ceil(PY(y1)));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - 82) / Z + CY;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5 - 82) / Z + CX, y, X, Y);
        if (c) tgt[Y * S + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return flat ? m : shade(m, lit(m, nx, ny, Math.sqrt(1 - d)) + bias, X, Y);
    });
  }
  // 多角形。縁は面取りした立体に、面は左上が明るい勾配にする
  function poly(p, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2.2 : bev;
    const flat = typeof m === "number", n = p.length;
    let a = 999, b = 999, e = -999, f = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const w = e - a + 0.01, h = f - b + 0.01, xs = [];
    let row = -1;
    raster(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (flat) return m;
      let best = bev * bev, ox = 0, oy = 0;
      if (bev > 0) for (let i = 0, j = n - 1; i < n; j = i++) {
        const sx = p[j][0], sy = p[j][1], dx = p[i][0] - sx, dy = p[i][1] - sy;
        let t = ((x - sx) * dx + (y - sy) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = sx + dx * t - x, qy = sy + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ox = qx; oy = qy; }
      }
      let nx = 0, ny = 0, nz = 1;
      if (ox || oy) {
        const d = Math.sqrt(best) || 0.01, k = (1 - d / bev) * 0.85 / d;
        nx = ox * k; ny = oy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      }
      const g = (0.5 - ((x - a) / w * 0.55 + (y - b) / h * 0.45)) * 0.34;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 角丸の箱
  function rr(x0, y0, w, h, r, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2 : bev;
    const flat = typeof m === "number", mx = x0 + w / 2, my = y0 + h / 2;
    r = Math.min(r, w / 2, h / 2);
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      const sx = x < mx ? -1 : 1, sy = y < my ? -1 : 1;
      const qx = Math.abs(x - mx) - (w / 2 - r), qy = Math.abs(y - my) - (h / 2 - r);
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) { const l = Math.sqrt(qx * qx + qy * qy); d = r - l; gx = qx / l; gy = qy / l; }
      else if (qx > qy) { d = r - qx; gx = 1; }
      else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      if (flat) return m;
      let nx = 0, ny = 0, nz = 1;
      if (d < bev) { const k = (1 - d / bev) * 0.85; nx = gx * sx * k; ny = gy * sy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); }
      const g = (0.5 - ((x - x0) / w * 0.5 + (y - y0) / h * 0.5)) * 0.24;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - dx * t, qy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (flat) return m;
      return shade(m, lit(m, qx / r, qy / r, Math.sqrt(1 - d / (r * r))) + bias, X, Y);
    });
  }
  // 楕円の輪（th は内側へ向かう太さの割合）
  function ring(cx, cy, rx, ry, th, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - th) return 0;
      if (flat) return m;
      const s = (e - (1 - th / 2)) / (th / 2), ux = nx / (e || 1), uy = ny / (e || 1);
      return shade(m, lit(m, ux * s * 0.9, uy * s * 0.9, Math.sqrt(1 - s * s * 0.81)) + bias, X, Y);
    });
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, m, bias) {
    m = mat(m); bias = bias || 0;
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const nx = (x - x0) / w * 2 - 1;
      return shade(m, lit(m, nx * 0.96, -0.08, Math.sqrt(1 - nx * nx * 0.92)) + bias, X, Y);
    });
  }
  function put(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c; }
  function mark(X, Y) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
  // 画素単位の小さな点（n×n）
  function px(x, y, col, n) {
    const c = C(col), X = Math.round(PX(x)), Y = Math.round(PY(y));
    n = n || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      put(X + i, Y + j, c);
      if (X + i > 0 && X + i < S - 1 && Y + j > 0 && Y + j < S - 1) mark(X + i, Y + j);
    }
  }
  // 線。細い指定は1画素の線、太い指定は丸棒
  function line(x0, y0, x1, y1, col, w) {
    w = w || 0;
    if (w * Z > 1.6) { cap(x0, y0, x1, y1, w / 2, w / 2, col); return; }
    const c = typeof col === "string" ? C(col) : mat(col).r[8];
    let X = Math.round(PX(x0)), Y = Math.round(PY(y0));
    const X1 = Math.round(PX(x1)), Y1 = Math.round(PY(y1));
    const dx = Math.abs(X1 - X), dy = -Math.abs(Y1 - Y), sx = X < X1 ? 1 : -1, sy = Y < Y1 ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 400; i++) {
      put(X, Y, c);
      if (X > 0 && X < S - 1 && Y > 0 && Y < S - 1) mark(X, Y);
      if (X === X1 && Y === Y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; X += sx; }
      if (e2 <= dx) { err += dx; Y += sy; }
    }
  }
  function path(p, col, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col, w); }
  function bez(a, b, c, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 30) << 16) | ((((c >> 8) & 255) * 0.22 + 12) << 8) | ((c & 255) * 0.3 + 24)) >>> 0;
  }
  // 部品を別紙に描いて濃い輪郭を付けて重ねる。key を付けた部品は使い回し、dx,dy(画素)でずらせる
  function part(fn, key, dx, dy) {
    let s = key === undefined ? null : cache[key];
    let n = 0, I = tmpI, V = tmpC;
    if (!s) {
      const prev = tgt, ox = bx0, oy = by0, ex = bx1, ey = by1;
      tgt = scratch; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
      fn();
      tgt = prev;
      const ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1), xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        let c = scratch[i];
        if (!c) {
          const q = scratch[i - S] || scratch[i - 1] || scratch[i + 1] || scratch[i + S];
          if (!q) continue;
          c = ink(q);
        }
        tmpI[n] = i; tmpC[n] = c; n++;
      }
      for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
      bx0 = ox; by0 = oy; bx1 = ex; by1 = ey;
      if (key !== undefined) s = cache[key] = { i: tmpI.slice(0, n), c: tmpC.slice(0, n) };
    }
    if (s) { I = s.i; V = s.c; n = I.length; }
    dx = dx || 0; dy = dy || 0;
    if (!dx && !dy) { for (let k = 0; k < n; k++) tgt[I[k]] = V[k]; return; }
    for (let k = 0; k < n; k++) {
      const i = I[k], x = i % S + dx, y = (i / S | 0) + dy;
      put(x, y, V[k]);
    }
  }
  // きらめき（輪郭なし）
  function spark(x, y, r, col, core) {
    const c = C(col || "#ffc930"), w = C(core || "#ffffff"), e = ink(c);
    const X = Math.round(PX(x)), Y = Math.round(PY(y)), R = Math.max(2, Math.round(r * Z));
    for (let k = R; k >= 0; k--) {
      const q = k > R * 0.55 ? c : w;
      put(X - k, Y, q); put(X + k, Y, q); put(X, Y - k, q); put(X, Y + k, q);
      if (k < R * 0.45) {
        put(X - k, Y - 1, c); put(X + k, Y + 1, c); put(X - 1, Y + k, c); put(X + 1, Y - k, c);
      }
    }
    put(X - R - 1, Y, e); put(X + R + 1, Y, e); put(X, Y - R - 1, e); put(X, Y + R + 1, e);
    if (R > 3) { put(X - 2, Y - 2, c); put(X + 2, Y + 2, c); put(X + 2, Y - 2, c); put(X - 2, Y + 2, c); }
  }
  // 立ちのぼる湯気（16コマ周期）
  function steam(x, y, len, f, seed, amp) {
    amp = amp === undefined ? 2 : amp;
    const n = Math.round(len * Z), Y0 = Math.round(PY(y));
    const c0 = C("#ffffff"), c1 = C("#e2e8f6"), c2 = C("#a4b0d2");
    for (let j = 0; j < n; j++) {
      const i = j / Z, m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 11) continue;
      const cx = Math.round(PX(x + amp * Math.sin((i - f + seed) * TAU / 16)));
      const hw = Math.round(Math.sin(Math.PI * (m + 0.3) / 11.6) * (1 + j / n * 1.2) * Z * 0.8);
      const Y = Y0 - j;
      for (let k = -hw; k <= hw; k++) {
        const e = Math.abs(k) >= hw - 0.5;
        if (e && ((cx + k + Y) & 1)) continue;
        put(cx + k, Y, e ? c2 : Math.abs(k) > hw * 0.45 ? c1 : c0);
      }
    }
  }
  // 音もなく舞う丸い粒（雪・泡の光など）
  function mote(x, y, r, col, rim) {
    const c = C(col), e = rim ? C(rim) : 0, X = Math.round(PX(x)), Y = Math.round(PY(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, c);
      else if (e && d <= (r + 1) * (r + 1) + 0.3) put(X + i, Y + j, e);
    }
  }

  function render(frame) {
    const f = (((frame + SHIFT) % 48) + 48) % 48;
    fb.fill(0);
    tgt = fb;
    TOX = 0; TOY = 0;
    scene(f, f * TAU / 48);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return pole_vault_hi;
},
function(){
const punching_mitts_hi = (() => {
  // パンチングミット　12fps・48コマ
  const VIEW = [34, 34.5, 2.3], SHIFT = 5;
  function scene(f, ph) {
    const DARK = ["#0c0910", "#201a28", "#342c42", "#54486a", "#948ab0"];
    const RD = ["#4c0614", "#98101f", "#d02c38", "#f4524a", "#ffa894"];
    function pop(t) { return t < 0 || t > 10 ? 0 : t < 3 ? t / 3 : t < 6 ? 1 : (10 - t) / 4; }
    const lk = pop(f % 24 - 2), rk = pop((f + 12) % 24 - 2);
    function mitt(s, ramp, other, k) {
      const cx = 34 + s * (16 - k * 2), cy = 29 + k * 3 + Math.sin(ph * 2 + s);
      const z = 1 + k * 0.14;
      const LE = M(ramp, T.grain, 0.55), AR = M(other, T.cloth, 0.2);
      part(() => {
        poly([[cx - 6, cy + 12], [cx + 6, cy + 12], [cx + s * 3 + 6, 61], [cx + s * 3 - 6, 61]], AR, 0, 3);
        for (let d = -3; d <= 3; d += 3) line(cx + d, cy + 15, cx + s * 3 + d, 53, other[3], 0);
      });
      part(() => {
        rr(cx + s * 3 - 7, 53.6, 14, 8, 2, LE, 0, 2);
        line(cx + s * 3 - 5.6, 56, cx + s * 3 + 5.6, 56, "#f2f5fc", 0.8);
        line(cx + s * 3 - 5.6, 59.4, cx + s * 3 + 5.6, 59.4, ramp[4], 0);
        rr(cx + s * 3 - 2.4, 57, 4.8, 3.4, 0.8, LE, 0.12, 0.8);
      });
      part(() => { ell(cx - s * 10 * z, cy + 7, 4 * z, 7 * z, LE); line(cx - s * 10 * z, cy + 2, cx - s * 11 * z, cy + 10, ramp[1], 0); });
      part(() => {
        ell(cx, cy, 13 * z, 16 * z, LE);
        ring(cx, cy, 11.8 * z, 14.6 * z, 0.05, ramp[1]);
        for (let i = 0; i < 46; i++) {
          if (i % 2) continue;
          const a = i * TAU / 46, b = (i + 0.8) * TAU / 46;
          line(cx + 10.6 * z * Math.cos(a), cy + 13.2 * z * Math.sin(a), cx + 10.6 * z * Math.cos(b), cy + 13.2 * z * Math.sin(b), ramp[4], 0);
        }
        path(bez([cx - 9.4 * z, cy - 6 * z], [cx - 8 * z, cy - 13.6 * z], [cx - 2 * z, cy - 13.6 * z], 10), ramp[4], 1.2);
        px(cx + 1 * z, cy - 13.8 * z, "#ffffff", 2);
      });
      part(() => {
        ell(cx, cy - 2, 7 * z, 7.5 * z, M(WHITE, T.grain, 0.3));
        ell(cx, cy - 2, 4.8 * z, 5.2 * z, M(RED, T.grain));
        ell(cx, cy - 2, 2.5 * z, 2.8 * z, "#ffffff");
        mote(cx - 4.6 * z, cy - 6.6 * z, 1, "#ffffff");
      });
    }
    if (lk >= rk) { mitt(1, DARK, DARK, rk); mitt(-1, RD, DARK, lk); }
    else { mitt(-1, RD, DARK, lk); mitt(1, DARK, DARK, rk); }
    function impact(x, y, t) {
      if (t < 3 || t > 9) return;
      const r = 4 + (t - 3);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.2, c = Math.cos(a), s = Math.sin(a);
        cap(x + r * c, y + r * s, x + (r + 4) * c, y + (r + 4) * s, 0.9, 0.2, "#f06a1e");
        cap(x + r * c, y + r * s, x + (r + 2) * c, y + (r + 2) * s, 0.7, 0.4, "#ffc930");
      }
      if (t < 6) spark(x, y, 5, "#ffc930");
    }
    impact(23, 14, f % 24);
    impact(45, 14, (f + 12) % 24);
  }

  const S = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  const tmpI = new Int32Array(S * S), tmpC = new Uint32Array(S * S);
  const Z = VIEW[2], CX = VIEW[0], CY = VIEW[1];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, TOX = 0, TOY = 0;
  const cache = {}, hexCache = {};

  const RED = ["#5c0b1b", "#a3162a", "#d02c38", "#ee4b45", "#ff9a84"];
  const PINK = ["#7d2c56", "#c75386", "#ee7fa8", "#ffa9c4", "#ffdfea"];
  const ORANGE = ["#7a2a0c", "#c25216", "#ee7a1e", "#ff9f38", "#ffd48a"];
  const YELLOW = ["#94600e", "#d89a1c", "#ffc930", "#ffe466", "#fffac4"];
  const GOLD = ["#5c370a", "#a86f16", "#d99f26", "#ffd045", "#fff6ba"];
  const WOOD = ["#3c1c14", "#72391f", "#9c5528", "#c47a38", "#eeb466"];
  const BROWN = ["#2e1618", "#5c2f23", "#85472c", "#ad6a3c", "#dca672"];
  const TAN = ["#704630", "#b58357", "#d9ab78", "#f2cf9c", "#fff0d2"];
  const GREEN = ["#0e3230", "#1d6b3c", "#35984a", "#66c255", "#c4ee8a"];
  const BLUE = ["#172460", "#2555a8", "#3484d4", "#5db4ee", "#c6eeff"];
  const WHITE = ["#7c86ac", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#363d5a", "#6f7a9c", "#9fabc6", "#cdd7e8", "#ffffff"];
  const STONE = ["#32364a", "#5f6473", "#848996", "#a8acb4", "#dcdedc"];
  const BLACK = ["#0e0b12", "#241e2e", "#383046", "#534a68", "#8a82a4"];

  function C(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  // 素材：5色の階調を12段に補間し、質感関数と光沢を持たせる
  function M(colors, tex, gloss) {
    const src = colors.map(C), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k, a = src[k], b = src[k + 1];
      const R = (a & 255) + ((b & 255) - (a & 255)) * t, G = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
      const B = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
      r[i] = (0xff000000 | ((B + 0.5) << 16) | ((G + 0.5) << 8) | (R + 0.5)) >>> 0;
    }
    return { r, t: tex || null, g: gloss || 0 };
  }
  function mat(m) {
    if (typeof m === "string") return C(m);
    if (Array.isArray(m)) return m._m || (m._m = M(m));
    return m;
  }

  // ノイズ表（質感用）
  const HS = new Float32Array(S * S), NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  function h2(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    HS[i] = h2(x, y); NA[i] = vnoise(x / 8, y / 8); NB[i] = vnoise(x / 3 + 31, y / 3 + 17);
  }
  function ti(x, y) { return (y & 127) * S + (x & 127); }
  const T = {
    fur: (x, y) => (HS[ti(x, (y + (x * 7) % 5) >> 2)] - 0.5) * 0.36 + (NB[ti(x, y)] - 0.5) * 0.16,
    wood: (x, y) => {
      const g = Math.sin(y * 0.95 + NA[ti(x >> 1, y)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x >> 2, y)] - 0.5) * 0.08;
    },
    woodv: (x, y) => {
      const g = Math.sin(x * 0.95 + NA[ti(x, y >> 1)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x, y >> 2)] - 0.5) * 0.08;
    },
    knit: (x, y) => {
      const c = ((x % 5) + 5) % 5, r = (((y + Math.abs(c - 2)) % 4) + 4) % 4;
      return (r === 0 ? -0.17 : r === 2 ? 0.1 : 0) + (HS[ti(x, y)] - 0.5) * 0.08;
    },
    cloth: (x, y) => (((x + y) & 1) ? 0.025 : -0.025) + ((x % 4 === 0) ? -0.025 : 0) + (NA[ti(x, y)] - 0.5) * 0.08,
    stone: (x, y) => {
      const h = HS[ti(x, y)];
      return (NA[ti(x, y)] - 0.5) * 0.3 + (NB[ti(x, y)] - 0.5) * 0.22 + (h > 0.94 ? -0.22 : h < 0.04 ? 0.17 : 0);
    },
    metal: (x, y) => Math.sin(x * 0.3 + y * 0.06) * 0.13 + (HS[ti(x >> 3, y)] - 0.5) * 0.05,
    grain: (x, y) => (HS[ti(x, y)] - 0.5) * 0.09 + (NB[ti(x, y)] - 0.5) * 0.06
  };
  const BY = [0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34];
  function shade(m, v, X, Y) {
    if (m.t) v += m.t(X - TOX, Y - TOY);
    const k = (v * 11 + BY[(Y & 3) * 4 + (X & 3)] * 0.8 + 0.1) | 0;
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 左上光源
  function lit(m, nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + d * 0.68;
    if (m.g && d > 0.86) v += (d - 0.86) / 0.14 * m.g;
    return v;
  }

  function PX(x) { return 82 + (x - CX) * Z; }
  function PY(y) { return 82 + (y - CY) * Z; }
  function raster(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(PX(x0))), xb = Math.min(S - 2, Math.ceil(PX(x1)));
    const ya = Math.max(1, Math.floor(PY(y0))), yb = Math.min(S - 2, Math.ceil(PY(y1)));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - 82) / Z + CY;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5 - 82) / Z + CX, y, X, Y);
        if (c) tgt[Y * S + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return flat ? m : shade(m, lit(m, nx, ny, Math.sqrt(1 - d)) + bias, X, Y);
    });
  }
  // 多角形。縁は面取りした立体に、面は左上が明るい勾配にする
  function poly(p, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2.2 : bev;
    const flat = typeof m === "number", n = p.length;
    let a = 999, b = 999, e = -999, f = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const w = e - a + 0.01, h = f - b + 0.01, xs = [];
    let row = -1;
    raster(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (flat) return m;
      let best = bev * bev, ox = 0, oy = 0;
      if (bev > 0) for (let i = 0, j = n - 1; i < n; j = i++) {
        const sx = p[j][0], sy = p[j][1], dx = p[i][0] - sx, dy = p[i][1] - sy;
        let t = ((x - sx) * dx + (y - sy) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = sx + dx * t - x, qy = sy + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ox = qx; oy = qy; }
      }
      let nx = 0, ny = 0, nz = 1;
      if (ox || oy) {
        const d = Math.sqrt(best) || 0.01, k = (1 - d / bev) * 0.85 / d;
        nx = ox * k; ny = oy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      }
      const g = (0.5 - ((x - a) / w * 0.55 + (y - b) / h * 0.45)) * 0.34;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 角丸の箱
  function rr(x0, y0, w, h, r, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2 : bev;
    const flat = typeof m === "number", mx = x0 + w / 2, my = y0 + h / 2;
    r = Math.min(r, w / 2, h / 2);
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      const sx = x < mx ? -1 : 1, sy = y < my ? -1 : 1;
      const qx = Math.abs(x - mx) - (w / 2 - r), qy = Math.abs(y - my) - (h / 2 - r);
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) { const l = Math.sqrt(qx * qx + qy * qy); d = r - l; gx = qx / l; gy = qy / l; }
      else if (qx > qy) { d = r - qx; gx = 1; }
      else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      if (flat) return m;
      let nx = 0, ny = 0, nz = 1;
      if (d < bev) { const k = (1 - d / bev) * 0.85; nx = gx * sx * k; ny = gy * sy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); }
      const g = (0.5 - ((x - x0) / w * 0.5 + (y - y0) / h * 0.5)) * 0.24;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - dx * t, qy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (flat) return m;
      return shade(m, lit(m, qx / r, qy / r, Math.sqrt(1 - d / (r * r))) + bias, X, Y);
    });
  }
  // 楕円の輪（th は内側へ向かう太さの割合）
  function ring(cx, cy, rx, ry, th, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - th) return 0;
      if (flat) return m;
      const s = (e - (1 - th / 2)) / (th / 2), ux = nx / (e || 1), uy = ny / (e || 1);
      return shade(m, lit(m, ux * s * 0.9, uy * s * 0.9, Math.sqrt(1 - s * s * 0.81)) + bias, X, Y);
    });
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, m, bias) {
    m = mat(m); bias = bias || 0;
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const nx = (x - x0) / w * 2 - 1;
      return shade(m, lit(m, nx * 0.96, -0.08, Math.sqrt(1 - nx * nx * 0.92)) + bias, X, Y);
    });
  }
  function put(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c; }
  function mark(X, Y) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
  // 画素単位の小さな点（n×n）
  function px(x, y, col, n) {
    const c = C(col), X = Math.round(PX(x)), Y = Math.round(PY(y));
    n = n || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      put(X + i, Y + j, c);
      if (X + i > 0 && X + i < S - 1 && Y + j > 0 && Y + j < S - 1) mark(X + i, Y + j);
    }
  }
  // 線。細い指定は1画素の線、太い指定は丸棒
  function line(x0, y0, x1, y1, col, w) {
    w = w || 0;
    if (w * Z > 1.6) { cap(x0, y0, x1, y1, w / 2, w / 2, col); return; }
    const c = typeof col === "string" ? C(col) : mat(col).r[8];
    let X = Math.round(PX(x0)), Y = Math.round(PY(y0));
    const X1 = Math.round(PX(x1)), Y1 = Math.round(PY(y1));
    const dx = Math.abs(X1 - X), dy = -Math.abs(Y1 - Y), sx = X < X1 ? 1 : -1, sy = Y < Y1 ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 400; i++) {
      put(X, Y, c);
      if (X > 0 && X < S - 1 && Y > 0 && Y < S - 1) mark(X, Y);
      if (X === X1 && Y === Y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; X += sx; }
      if (e2 <= dx) { err += dx; Y += sy; }
    }
  }
  function path(p, col, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col, w); }
  function bez(a, b, c, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 30) << 16) | ((((c >> 8) & 255) * 0.22 + 12) << 8) | ((c & 255) * 0.3 + 24)) >>> 0;
  }
  // 部品を別紙に描いて濃い輪郭を付けて重ねる。key を付けた部品は使い回し、dx,dy(画素)でずらせる
  function part(fn, key, dx, dy) {
    let s = key === undefined ? null : cache[key];
    let n = 0, I = tmpI, V = tmpC;
    if (!s) {
      const prev = tgt, ox = bx0, oy = by0, ex = bx1, ey = by1;
      tgt = scratch; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
      fn();
      tgt = prev;
      const ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1), xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        let c = scratch[i];
        if (!c) {
          const q = scratch[i - S] || scratch[i - 1] || scratch[i + 1] || scratch[i + S];
          if (!q) continue;
          c = ink(q);
        }
        tmpI[n] = i; tmpC[n] = c; n++;
      }
      for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
      bx0 = ox; by0 = oy; bx1 = ex; by1 = ey;
      if (key !== undefined) s = cache[key] = { i: tmpI.slice(0, n), c: tmpC.slice(0, n) };
    }
    if (s) { I = s.i; V = s.c; n = I.length; }
    dx = dx || 0; dy = dy || 0;
    if (!dx && !dy) { for (let k = 0; k < n; k++) tgt[I[k]] = V[k]; return; }
    for (let k = 0; k < n; k++) {
      const i = I[k], x = i % S + dx, y = (i / S | 0) + dy;
      put(x, y, V[k]);
    }
  }
  // きらめき（輪郭なし）
  function spark(x, y, r, col, core) {
    const c = C(col || "#ffc930"), w = C(core || "#ffffff"), e = ink(c);
    const X = Math.round(PX(x)), Y = Math.round(PY(y)), R = Math.max(2, Math.round(r * Z));
    for (let k = R; k >= 0; k--) {
      const q = k > R * 0.55 ? c : w;
      put(X - k, Y, q); put(X + k, Y, q); put(X, Y - k, q); put(X, Y + k, q);
      if (k < R * 0.45) {
        put(X - k, Y - 1, c); put(X + k, Y + 1, c); put(X - 1, Y + k, c); put(X + 1, Y - k, c);
      }
    }
    put(X - R - 1, Y, e); put(X + R + 1, Y, e); put(X, Y - R - 1, e); put(X, Y + R + 1, e);
    if (R > 3) { put(X - 2, Y - 2, c); put(X + 2, Y + 2, c); put(X + 2, Y - 2, c); put(X - 2, Y + 2, c); }
  }
  // 立ちのぼる湯気（16コマ周期）
  function steam(x, y, len, f, seed, amp) {
    amp = amp === undefined ? 2 : amp;
    const n = Math.round(len * Z), Y0 = Math.round(PY(y));
    const c0 = C("#ffffff"), c1 = C("#e2e8f6"), c2 = C("#a4b0d2");
    for (let j = 0; j < n; j++) {
      const i = j / Z, m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 11) continue;
      const cx = Math.round(PX(x + amp * Math.sin((i - f + seed) * TAU / 16)));
      const hw = Math.round(Math.sin(Math.PI * (m + 0.3) / 11.6) * (1 + j / n * 1.2) * Z * 0.8);
      const Y = Y0 - j;
      for (let k = -hw; k <= hw; k++) {
        const e = Math.abs(k) >= hw - 0.5;
        if (e && ((cx + k + Y) & 1)) continue;
        put(cx + k, Y, e ? c2 : Math.abs(k) > hw * 0.45 ? c1 : c0);
      }
    }
  }
  // 音もなく舞う丸い粒（雪・泡の光など）
  function mote(x, y, r, col, rim) {
    const c = C(col), e = rim ? C(rim) : 0, X = Math.round(PX(x)), Y = Math.round(PY(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, c);
      else if (e && d <= (r + 1) * (r + 1) + 0.3) put(X + i, Y + j, e);
    }
  }

  function render(frame) {
    const f = (((frame + SHIFT) % 48) + 48) % 48;
    fb.fill(0);
    tgt = fb;
    TOX = 0; TOY = 0;
    scene(f, f * TAU / 48);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return punching_mitts_hi;
},
function(){
const dosojin_statue_hi = (() => {
  // 道祖神の石像　12fps・48コマ
  const VIEW = [35, 35, 2.2], SHIFT = 0;
  function scene(f, ph) {
    const MOSS = M(["#14301e", "#356b30", "#549238", "#86bc44", "#cce874"], T.stone);
    const ROCK = M(["#353844", "#6e7078", "#93959a", "#bcbdb8", "#e4e4da"], T.stone);
    const BACK = M(["#46484f", "#686a72", "#83858c", "#9c9ea0", "#c0c1bd"], T.stone);
    const FIG = M(["#5a5c66", "#8c8e94", "#b0b1b2", "#d4d4cc", "#f4f2e8"], T.grain);
    part(() => { ell(31, 59, 25, 4.5, ROCK); line(12, 59, 22, 60.6, "#353844", 0); line(40, 61, 50, 59.4, "#353844", 0); }, "plinth");
    part(() => {
      poly([[9, 58], [8, 34], [11, 20], [18, 10], [28, 5], [38, 7], [46, 15], [51, 28], [52, 45], [50, 58]], ROCK, 0, 6);
      poly([[13, 54], [13, 30], [17, 19], [25, 13], [37, 13], [44, 21], [47, 32], [47, 54]], BACK, -0.04, 1.6);
      path([[47, 33], [46.6, 53]], "#e4e4da", 0); path([[13.4, 54.4], [47, 54.4]], "#e4e4da", 0);
      path([[41, 8.6], [39, 12], [40.4, 14]], "#353844", 0); path([[9, 45], [11.4, 47], [11, 50]], "#353844", 0);
    }, "slab");
    function figure(cx, hy, lean, key) {
      part(() => {
        const hx = cx + lean;
        poly([[cx - 6, hy + 8], [cx + 6, hy + 8], [cx + 8, 54], [cx - 8, 54]], FIG, -0.02, 3);
        ell(hx, hy, 7.5, 7.5, FIG, 0.02);
        ring(hx, hy + 0.4, 8, 8, 0.1, "#6a6c74");
        ell(hx, hy, 7.3, 7.3, FIG, 0.02);
        for (const s of [-1, 1]) {
          path(bez([hx + s * 1, hy], [hx + s * 2.6, hy - 2], [hx + s * 4.4, hy], 6), "#2e2430", 0);
          ell(hx + s * 4.2, hy + 2.2, 1.3, 0.8, "#e8a8a4");
        }
        path([[hx, hy - 0.4], [hx - 0.4, hy + 1.8]], "#8c8e94", 0);
        path(bez([hx - 2, hy + 3], [hx, hy + 5], [hx + 2, hy + 3], 6), "#5a3c48", 0);
        path(bez([cx - 5, 46], [cx, 41], [cx + 5, 46], 8), "#6a6c74", 0);
        path(bez([cx - 5, 47], [cx, 42], [cx + 5, 47], 8), "#f4f2e8", 0);
        path([[cx - 4, 49], [cx - 5, 53]], "#8c8e94", 0); path([[cx + 4, 49], [cx + 5, 53]], "#8c8e94", 0);
      }, key);
      part(() => {
        poly([[cx - 6, hy + 7], [cx + 6, hy + 7], [cx + 5, hy + 15], [cx, hy + 18], [cx - 5, hy + 15]], M(RED, T.cloth), 0.02, 2.4);
        line(cx - 5.4, hy + 8.6, cx + 5.4, hy + 8.6, "#ff9a84", 0.7);
        path(bez([cx - 3, hy + 10], [cx - 2, hy + 14], [cx, hy + 16.4], 6), "#8a0e1e", 0);
        for (let x = -4; x <= 4; x += 2) px(cx + x, hy + 9.8, "#ffd0c0", 1);
      }, key + "bib");
    }
    figure(22, 26, 1, "figA");
    figure(38, 25, -1, "figB");
    part(() => {
      path([[29, 38], [31, 36]], "#353844", 1.4);
      ell(23, 18, 5, 2.8, ROCK); ell(23, 16.4, 2.4, 1.8, ROCK);
      ell(37, 17, 3.5, 3, ROCK); line(35, 18, 39, 18, "#353844", 0);
    }, "hats");
    part(() => {
      for (const [x, y, rx, ry] of [[24, 7.6, 8, 3], [34, 8, 6, 2.6], [10, 36, 3, 6], [49, 41, 3, 8], [13, 55, 7, 3], [45, 56, 6, 3], [15, 19, 3, 3]]) {
        ell(x, y, rx, ry, MOSS);
        for (let i = 0; i < 9; i++) ell(x + rx * Math.cos(i * 2.4) * 0.95, y + ry * Math.sin(i * 2.4) * 0.95, 0.9, 0.8, MOSS, 0.04);
      }
    }, "moss");
    part(() => { cap(56, 62, 56, 27, 1, 1, M(WOOD, T.woodv)); }, "stick");
    const spin = f * TAU / 4 / 12;
    part(() => {
      [RED, YELLOW, BLUE, GREEN].forEach((r, k) => {
        const a = spin + k * TAU / 4;
        poly([[56, 26], [56 + 9 * Math.cos(a), 26 + 9 * Math.sin(a)], [56 + 7.5 * Math.cos(a + 1.05), 26 + 7.5 * Math.sin(a + 1.05)]], r[2], 0, 0);
        poly([[56, 26], [56 + 7.5 * Math.cos(a + 1.05), 26 + 7.5 * Math.sin(a + 1.05)], [56 + 4 * Math.cos(a + 0.7), 26 + 4 * Math.sin(a + 0.7)]], r[1], 0, 0);
        line(56, 26, 56 + 8.2 * Math.cos(a), 26 + 8.2 * Math.sin(a), r[4], 0.7);
      });
    });
    part(() => { ell(56, 26, 2, 2, M(GOLD, null, 0.6)); px(55.2, 25.2, "#ffffff", 1); }, "pin");
    [[7, 0], [11, 1], [29, 2], [34, 3], [51, 4], [61, 5]].forEach(([x, i]) => {
      const w = 2 * Math.sin(ph * 2 + i * 1.3);
      part(() => {
        const blade = (a, b, c, col, hi) => {
          const p = bez(a, b, c, 7);
          for (let k = 1; k < p.length; k++) cap(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], 1 - (k - 1) / 9, 1 - k / 9, col);
          path(p, hi, 0);
        };
        blade([x, 63], [x - 0.6, 57], [x - 3 + w, 54], "#356b30", "#549238");
        blade([x + 1, 63], [x + 3.4, 59], [x + 4 + w, 56], "#356b30", "#549238");
        blade([x, 63], [x + 0.4, 56], [x + 1 + w, 51 + (i % 2) * 2], "#549238", "#cce874");
      });
    });
    part(() => {
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ell(30 + 2.4 * Math.cos(a), 61 + 1.6 * Math.sin(a), 1.4, 1.1, WHITE); }
      ell(30, 61, 1.5, 1.1, YELLOW);
    }, "daisy");
    if ((f + 6) % 24 < 8) spark(56, 8, 2, "#ffc930");
  }

  const S = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S), scratch = new Uint32Array(S * S);
  const tmpI = new Int32Array(S * S), tmpC = new Uint32Array(S * S);
  const Z = VIEW[2], CX = VIEW[0], CY = VIEW[1];
  let tgt = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, TOX = 0, TOY = 0;
  const cache = {}, hexCache = {};

  const RED = ["#5c0b1b", "#a3162a", "#d02c38", "#ee4b45", "#ff9a84"];
  const PINK = ["#7d2c56", "#c75386", "#ee7fa8", "#ffa9c4", "#ffdfea"];
  const ORANGE = ["#7a2a0c", "#c25216", "#ee7a1e", "#ff9f38", "#ffd48a"];
  const YELLOW = ["#94600e", "#d89a1c", "#ffc930", "#ffe466", "#fffac4"];
  const GOLD = ["#5c370a", "#a86f16", "#d99f26", "#ffd045", "#fff6ba"];
  const WOOD = ["#3c1c14", "#72391f", "#9c5528", "#c47a38", "#eeb466"];
  const BROWN = ["#2e1618", "#5c2f23", "#85472c", "#ad6a3c", "#dca672"];
  const TAN = ["#704630", "#b58357", "#d9ab78", "#f2cf9c", "#fff0d2"];
  const GREEN = ["#0e3230", "#1d6b3c", "#35984a", "#66c255", "#c4ee8a"];
  const BLUE = ["#172460", "#2555a8", "#3484d4", "#5db4ee", "#c6eeff"];
  const WHITE = ["#7c86ac", "#b8c2da", "#dbe2f0", "#f2f5fc", "#ffffff"];
  const SILVER = ["#363d5a", "#6f7a9c", "#9fabc6", "#cdd7e8", "#ffffff"];
  const STONE = ["#32364a", "#5f6473", "#848996", "#a8acb4", "#dcdedc"];
  const BLACK = ["#0e0b12", "#241e2e", "#383046", "#534a68", "#8a82a4"];

  function C(h) {
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  // 素材：5色の階調を12段に補間し、質感関数と光沢を持たせる
  function M(colors, tex, gloss) {
    const src = colors.map(C), r = new Uint32Array(12);
    for (let i = 0; i < 12; i++) {
      const f = i / 11 * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k, a = src[k], b = src[k + 1];
      const R = (a & 255) + ((b & 255) - (a & 255)) * t, G = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
      const B = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
      r[i] = (0xff000000 | ((B + 0.5) << 16) | ((G + 0.5) << 8) | (R + 0.5)) >>> 0;
    }
    return { r, t: tex || null, g: gloss || 0 };
  }
  function mat(m) {
    if (typeof m === "string") return C(m);
    if (Array.isArray(m)) return m._m || (m._m = M(m));
    return m;
  }

  // ノイズ表（質感用）
  const HS = new Float32Array(S * S), NA = new Float32Array(S * S), NB = new Float32Array(S * S);
  function h2(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    HS[i] = h2(x, y); NA[i] = vnoise(x / 8, y / 8); NB[i] = vnoise(x / 3 + 31, y / 3 + 17);
  }
  function ti(x, y) { return (y & 127) * S + (x & 127); }
  const T = {
    fur: (x, y) => (HS[ti(x, (y + (x * 7) % 5) >> 2)] - 0.5) * 0.36 + (NB[ti(x, y)] - 0.5) * 0.16,
    wood: (x, y) => {
      const g = Math.sin(y * 0.95 + NA[ti(x >> 1, y)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x >> 2, y)] - 0.5) * 0.08;
    },
    woodv: (x, y) => {
      const g = Math.sin(x * 0.95 + NA[ti(x, y >> 1)] * 9);
      return (g > 0.75 ? -0.13 : g < -0.86 ? 0.09 : 0) + (HS[ti(x, y >> 2)] - 0.5) * 0.08;
    },
    knit: (x, y) => {
      const c = ((x % 5) + 5) % 5, r = (((y + Math.abs(c - 2)) % 4) + 4) % 4;
      return (r === 0 ? -0.17 : r === 2 ? 0.1 : 0) + (HS[ti(x, y)] - 0.5) * 0.08;
    },
    cloth: (x, y) => (((x + y) & 1) ? 0.025 : -0.025) + ((x % 4 === 0) ? -0.025 : 0) + (NA[ti(x, y)] - 0.5) * 0.08,
    stone: (x, y) => {
      const h = HS[ti(x, y)];
      return (NA[ti(x, y)] - 0.5) * 0.3 + (NB[ti(x, y)] - 0.5) * 0.22 + (h > 0.94 ? -0.22 : h < 0.04 ? 0.17 : 0);
    },
    metal: (x, y) => Math.sin(x * 0.3 + y * 0.06) * 0.13 + (HS[ti(x >> 3, y)] - 0.5) * 0.05,
    grain: (x, y) => (HS[ti(x, y)] - 0.5) * 0.09 + (NB[ti(x, y)] - 0.5) * 0.06
  };
  const BY = [0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34];
  function shade(m, v, X, Y) {
    if (m.t) v += m.t(X - TOX, Y - TOY);
    const k = (v * 11 + BY[(Y & 3) * 4 + (X & 3)] * 0.8 + 0.1) | 0;
    return m.r[k < 0 ? 0 : k > 11 ? 11 : k];
  }
  // 左上光源
  function lit(m, nx, ny, nz) {
    const d = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let v = 0.2 + d * 0.68;
    if (m.g && d > 0.86) v += (d - 0.86) / 0.14 * m.g;
    return v;
  }

  function PX(x) { return 82 + (x - CX) * Z; }
  function PY(y) { return 82 + (y - CY) * Z; }
  function raster(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(PX(x0))), xb = Math.min(S - 2, Math.ceil(PX(x1)));
    const ya = Math.max(1, Math.floor(PY(y0))), yb = Math.min(S - 2, Math.ceil(PY(y1)));
    if (xa > xb || ya > yb) return;
    if (xa < bx0) bx0 = xa; if (xb > bx1) bx1 = xb; if (ya < by0) by0 = ya; if (yb > by1) by1 = yb;
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y + 0.5 - 82) / Z + CY;
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5 - 82) / Z + CX, y, X, Y);
        if (c) tgt[Y * S + X] = c;
      }
    }
  }
  function ell(cx, cy, rx, ry, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return 0;
      return flat ? m : shade(m, lit(m, nx, ny, Math.sqrt(1 - d)) + bias, X, Y);
    });
  }
  // 多角形。縁は面取りした立体に、面は左上が明るい勾配にする
  function poly(p, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2.2 : bev;
    const flat = typeof m === "number", n = p.length;
    let a = 999, b = 999, e = -999, f = -999;
    for (let i = 0; i < n; i++) {
      const q = p[i];
      if (q[0] < a) a = q[0]; if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1]; if (q[1] > f) f = q[1];
    }
    const w = e - a + 0.01, h = f - b + 0.01, xs = [];
    let row = -1;
    raster(a, b, e, f, (x, y, X, Y) => {
      if (Y !== row) {
        row = Y; xs.length = 0;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const yi = p[i][1], yj = p[j][1];
          if ((yi > y) !== (yj > y)) xs.push((p[j][0] - p[i][0]) * (y - yi) / (yj - yi) + p[i][0]);
        }
      }
      let inside = false;
      for (let i = 0; i < xs.length; i++) if (x < xs[i]) inside = !inside;
      if (!inside) return 0;
      if (flat) return m;
      let best = bev * bev, ox = 0, oy = 0;
      if (bev > 0) for (let i = 0, j = n - 1; i < n; j = i++) {
        const sx = p[j][0], sy = p[j][1], dx = p[i][0] - sx, dy = p[i][1] - sy;
        let t = ((x - sx) * dx + (y - sy) * dy) / (dx * dx + dy * dy || 1);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = sx + dx * t - x, qy = sy + dy * t - y, d = qx * qx + qy * qy;
        if (d < best) { best = d; ox = qx; oy = qy; }
      }
      let nx = 0, ny = 0, nz = 1;
      if (ox || oy) {
        const d = Math.sqrt(best) || 0.01, k = (1 - d / bev) * 0.85 / d;
        nx = ox * k; ny = oy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      }
      const g = (0.5 - ((x - a) / w * 0.55 + (y - b) / h * 0.45)) * 0.34;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 角丸の箱
  function rr(x0, y0, w, h, r, m, bias, bev) {
    m = mat(m); bias = bias || 0; bev = bev === undefined ? 2 : bev;
    const flat = typeof m === "number", mx = x0 + w / 2, my = y0 + h / 2;
    r = Math.min(r, w / 2, h / 2);
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      const sx = x < mx ? -1 : 1, sy = y < my ? -1 : 1;
      const qx = Math.abs(x - mx) - (w / 2 - r), qy = Math.abs(y - my) - (h / 2 - r);
      let d, gx = 0, gy = 0;
      if (qx > 0 && qy > 0) { const l = Math.sqrt(qx * qx + qy * qy); d = r - l; gx = qx / l; gy = qy / l; }
      else if (qx > qy) { d = r - qx; gx = 1; }
      else { d = r - qy; gy = 1; }
      if (d < 0) return 0;
      if (flat) return m;
      let nx = 0, ny = 0, nz = 1;
      if (d < bev) { const k = (1 - d / bev) * 0.85; nx = gx * sx * k; ny = gy * sy * k; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); }
      const g = (0.5 - ((x - x0) / w * 0.5 + (y - y0) / h * 0.5)) * 0.24;
      return shade(m, lit(m, nx, ny, nz) + g + bias, X, Y);
    });
  }
  // 太さが変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - x0 - dx * t, qy = y - y0 - dy * t, r = r0 + (r1 - r0) * t, d = qx * qx + qy * qy;
      if (d > r * r) return 0;
      if (flat) return m;
      return shade(m, lit(m, qx / r, qy / r, Math.sqrt(1 - d / (r * r))) + bias, X, Y);
    });
  }
  // 楕円の輪（th は内側へ向かう太さの割合）
  function ring(cx, cy, rx, ry, th, m, bias) {
    m = mat(m); bias = bias || 0;
    const flat = typeof m === "number";
    raster(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, e = Math.sqrt(nx * nx + ny * ny);
      if (e > 1 || e < 1 - th) return 0;
      if (flat) return m;
      const s = (e - (1 - th / 2)) / (th / 2), ux = nx / (e || 1), uy = ny / (e || 1);
      return shade(m, lit(m, ux * s * 0.9, uy * s * 0.9, Math.sqrt(1 - s * s * 0.81)) + bias, X, Y);
    });
  }
  // 縦向きの円柱
  function cyl(x0, y0, w, h, m, bias) {
    m = mat(m); bias = bias || 0;
    raster(x0, y0, x0 + w, y0 + h, (x, y, X, Y) => {
      if (x < x0 || x > x0 + w || y < y0 || y > y0 + h) return 0;
      const nx = (x - x0) / w * 2 - 1;
      return shade(m, lit(m, nx * 0.96, -0.08, Math.sqrt(1 - nx * nx * 0.92)) + bias, X, Y);
    });
  }
  function put(X, Y, c) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) tgt[Y * S + X] = c; }
  function mark(X, Y) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
  // 画素単位の小さな点（n×n）
  function px(x, y, col, n) {
    const c = C(col), X = Math.round(PX(x)), Y = Math.round(PY(y));
    n = n || 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      put(X + i, Y + j, c);
      if (X + i > 0 && X + i < S - 1 && Y + j > 0 && Y + j < S - 1) mark(X + i, Y + j);
    }
  }
  // 線。細い指定は1画素の線、太い指定は丸棒
  function line(x0, y0, x1, y1, col, w) {
    w = w || 0;
    if (w * Z > 1.6) { cap(x0, y0, x1, y1, w / 2, w / 2, col); return; }
    const c = typeof col === "string" ? C(col) : mat(col).r[8];
    let X = Math.round(PX(x0)), Y = Math.round(PY(y0));
    const X1 = Math.round(PX(x1)), Y1 = Math.round(PY(y1));
    const dx = Math.abs(X1 - X), dy = -Math.abs(Y1 - Y), sx = X < X1 ? 1 : -1, sy = Y < Y1 ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 400; i++) {
      put(X, Y, c);
      if (X > 0 && X < S - 1 && Y > 0 && Y < S - 1) mark(X, Y);
      if (X === X1 && Y === Y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; X += sx; }
      if (e2 <= dx) { err += dx; Y += sy; }
    }
  }
  function path(p, col, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], col, w); }
  function bez(a, b, c, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return o;
  }
  function rot(x, y, ox, oy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c];
  }
  function ink(c) {
    return (0xff000000 | ((((c >> 16) & 255) * 0.3 + 30) << 16) | ((((c >> 8) & 255) * 0.22 + 12) << 8) | ((c & 255) * 0.3 + 24)) >>> 0;
  }
  // 部品を別紙に描いて濃い輪郭を付けて重ねる。key を付けた部品は使い回し、dx,dy(画素)でずらせる
  function part(fn, key, dx, dy) {
    let s = key === undefined ? null : cache[key];
    let n = 0, I = tmpI, V = tmpC;
    if (!s) {
      const prev = tgt, ox = bx0, oy = by0, ex = bx1, ey = by1;
      tgt = scratch; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
      fn();
      tgt = prev;
      const ya = Math.max(1, by0 - 1), yb = Math.min(S - 2, by1 + 1), xa = Math.max(1, bx0 - 1), xb = Math.min(S - 2, bx1 + 1);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        let c = scratch[i];
        if (!c) {
          const q = scratch[i - S] || scratch[i - 1] || scratch[i + 1] || scratch[i + S];
          if (!q) continue;
          c = ink(q);
        }
        tmpI[n] = i; tmpC[n] = c; n++;
      }
      for (let y = ya; y <= yb; y++) scratch.fill(0, y * S + xa, y * S + xb + 1);
      bx0 = ox; by0 = oy; bx1 = ex; by1 = ey;
      if (key !== undefined) s = cache[key] = { i: tmpI.slice(0, n), c: tmpC.slice(0, n) };
    }
    if (s) { I = s.i; V = s.c; n = I.length; }
    dx = dx || 0; dy = dy || 0;
    if (!dx && !dy) { for (let k = 0; k < n; k++) tgt[I[k]] = V[k]; return; }
    for (let k = 0; k < n; k++) {
      const i = I[k], x = i % S + dx, y = (i / S | 0) + dy;
      put(x, y, V[k]);
    }
  }
  // きらめき（輪郭なし）
  function spark(x, y, r, col, core) {
    const c = C(col || "#ffc930"), w = C(core || "#ffffff"), e = ink(c);
    const X = Math.round(PX(x)), Y = Math.round(PY(y)), R = Math.max(2, Math.round(r * Z));
    for (let k = R; k >= 0; k--) {
      const q = k > R * 0.55 ? c : w;
      put(X - k, Y, q); put(X + k, Y, q); put(X, Y - k, q); put(X, Y + k, q);
      if (k < R * 0.45) {
        put(X - k, Y - 1, c); put(X + k, Y + 1, c); put(X - 1, Y + k, c); put(X + 1, Y - k, c);
      }
    }
    put(X - R - 1, Y, e); put(X + R + 1, Y, e); put(X, Y - R - 1, e); put(X, Y + R + 1, e);
    if (R > 3) { put(X - 2, Y - 2, c); put(X + 2, Y + 2, c); put(X + 2, Y - 2, c); put(X - 2, Y + 2, c); }
  }
  // 立ちのぼる湯気（16コマ周期）
  function steam(x, y, len, f, seed, amp) {
    amp = amp === undefined ? 2 : amp;
    const n = Math.round(len * Z), Y0 = Math.round(PY(y));
    const c0 = C("#ffffff"), c1 = C("#e2e8f6"), c2 = C("#a4b0d2");
    for (let j = 0; j < n; j++) {
      const i = j / Z, m = (((i - f + seed) % 16) + 16) % 16;
      if (m > 11) continue;
      const cx = Math.round(PX(x + amp * Math.sin((i - f + seed) * TAU / 16)));
      const hw = Math.round(Math.sin(Math.PI * (m + 0.3) / 11.6) * (1 + j / n * 1.2) * Z * 0.8);
      const Y = Y0 - j;
      for (let k = -hw; k <= hw; k++) {
        const e = Math.abs(k) >= hw - 0.5;
        if (e && ((cx + k + Y) & 1)) continue;
        put(cx + k, Y, e ? c2 : Math.abs(k) > hw * 0.45 ? c1 : c0);
      }
    }
  }
  // 音もなく舞う丸い粒（雪・泡の光など）
  function mote(x, y, r, col, rim) {
    const c = C(col), e = rim ? C(rim) : 0, X = Math.round(PX(x)), Y = Math.round(PY(y));
    for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = i * i + j * j;
      if (d <= r * r + 0.5) put(X + i, Y + j, c);
      else if (e && d <= (r + 1) * (r + 1) + 0.3) put(X + i, Y + j, e);
    }
  }

  function render(frame) {
    const f = (((frame + SHIFT) % 48) + 48) % 48;
    fb.fill(0);
    tgt = fb;
    TOX = 0; TOY = 0;
    scene(f, f * TAU / 48);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return dosojin_statue_hi;
},
function(){
const moving_walkway_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 動く歩道（60コマ）
  const silver = ramp("3a4262 6d7896 a9b4cc d6deee ffffff");
  const steel = ramp("232740 3a3f5a 59607e 8089a8 b9c2da");
  const yellow = ramp("8a4a08 d08a10 f2b51f ffe05a fff8b0");
  const rubber = ramp("100c16 211d2e 3a384f 5c5c7c 9a9cc0");
  const at = (u, v) => [6 + 38 * u + 20 * v, 42 - 24 * u + 20 * v];
  const posts = [0.04, 0.35, 0.66, 0.96];
  const side = bake(() => {
    // 側面の板と下の台
    poly([...at(0, 1), ...at(1, 1), 64, 43, 26, 67], (u, v, x, y, lx, ly) => {
      const s = (lx - 26) / 38, k = ly - (67 - s * 24);
      let t = 0.55 - (k + 12) * 0.012 + (noise(x * 0.5, y * 0.06) - 0.5) * 0.12 + (u < -0.6 ? 0.14 : 0);
      if (k > -3.2) t = 0.28 - (k + 3.2) * 0.04;
      else if (k < -17) t += 0.3;
      if (Math.abs(k + 9) < 0.35) t = 0.14;
      if (Math.abs(k + 8.3) < 0.3) t = 0.92;
      return pick(silver, t, x, y);
    });
    poly([...at(0, 0), ...at(0, 1), 26, 67, 6, 47], (u, v, x, y, lx, ly) => pick(steel, 0.66 - (ly - 45) * 0.014 - u * 0.1, x, y));
    for (let i = 0; i < 6; i++) {
      const bx = 29 + i * 6.4, by = 63.4 - i * 4.04;
      ell(bx, by, 0.8, 0.8, ball(silver), C("#3a4262"));
    }
    for (let i = 0; i < 4; i++) line(9 + i * 4.6, 49.6 + i * 4.6, 9 + i * 4.6, 53 + i * 4.6, C("#232740"), 2);
  });
  const rails = [0.02, 0.98].map((v) => bake(() => {
    const a = at(0.02, v), b = at(0.98, v);
    for (const u of posts) {
      const p = at(u, v);
      rr(p[0] - 1.2, p[1] - 10, 3.4, 11.5, 0.6, tube(silver));
      ell(p[0] + 0.2, p[1] + 0.6, 2.4, 1.2, ball(steel, 0.15));
    }
    // 手すりの下の透明板の枠
    line(a[0], a[1] - 5, b[0], b[1] - 5, C("#8d99b6"), 2);
    line(a[0], a[1] - 5.6, b[0], b[1] - 5.6, C("#eef3ff"));
    cap(a[0], a[1] - 11, b[0], b[1] - 11, 2.3, 2.3, (u, v2, x, y) => pick(rubber, light(u, v2) * 0.9 + (hash(x, y) - 0.5) * 0.05, x, y));
    ell(a[0], a[1] - 11, 2.4, 2.4, ball(rubber, 0.05));
    ell(b[0], b[1] - 11, 2.4, 2.4, ball(rubber, 0.05));
  }));
  function belt(t) {
    poly([...at(0, 0), ...at(1, 0), ...at(1, 1), ...at(0, 1)], (u0, v0, x, y, lx, ly) => {
      const u = (20 * (lx - 6) - 20 * (ly - 42)) / 1240, v = (24 * (lx - 6) + 38 * (ly - 42)) / 1240;
      if (v < 0.13 || v > 0.87) {
        const edge = v < 0.13 ? v / 0.13 : (v - 0.87) / 0.13;
        return pick(yellow, (edge < 0.4 ? 0.9 : edge < 0.75 ? 0.55 : 0.3) + (noise(x * 0.4, y * 0.4) - 0.5) * 0.12, x, y);
      }
      if (u < 0.09 || u > 0.91) return pick(silver, (x + y) % 3 === 0 ? 0.35 : 0.72 - u * 0.1, x, y);
      const p = (((u * 9 - t / 10) % 1) + 1) % 1;
      const grain = Math.floor(v * 44) % 2 ? 0.07 : -0.03;
      const k = p < 0.12 ? 0.9 : p < 0.34 ? 0.14 : p < 0.56 ? 0.76 : p < 0.86 ? 0.48 : 0.36;
      return pick(steel, k + grain - (v - 0.5) * 0.14, x, y, 0.03);
    });
  }
  return animate((t) => {
    belt(t);
    stamp(side);
    [0.02, 0.98].forEach((v, n) => {
      stamp(rails[n]);
      const a = at(0.02, v), b = at(0.98, v), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = t % 10; k < len - 1; k += 10) {
        const q = k / len, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q - 12.1;
        line(x, y, x + 2.4, y - 1.5, C("#c4c8e8"), 2);
        line(x + 2.6, y - 1.6, x + 3.4, y - 2.1, C("#6f7090"), 2);
      }
    });
    outline();
  });
})();
return moving_walkway_hi;
},
function(){
const car_wash_machine_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 自動洗車機（60コマ）
  const blue = ramp("102a60 20509c 2f7ad8 5aa8f5 b9e3ff eefaff");
  const base = ramp("2c3150 4a5070 737b9c 9aa2c0 dbe0f0");
  const red = ramp("4a0a1c 99142c e32f3c ff6a5c ffb09a fff0e4");
  const glass = ramp("1c4468 3b79b0 7cc9ee b8ecff ffffff");
  const tyre = ramp("0c0912 16121f 332d45 554e6c 80799a");
  const chrome = ramp("4a5272 8890ac c8cee0 f4f7ff");
  const teal = ramp("0a4a58 177f8c 35c9c0 9af3e2 eafff8");
  const amber = ramp("7a3c0c c4761c ffc22e fff08a fffbe0");
  const gate = bake(() => {
    // 床のレール
    rr(7, 59, 58, 7, 2, (u, v, x, y) => pick(base, 0.62 - v * 0.34 + (noise(x * 0.3, y * 0.9) - 0.5) * 0.12, x, y));
    for (let i = 0; i < 14; i++) line(10 + i * 4, 62, 11.5 + i * 4, 64.5, C("#2c3150"), 2);
    for (const px of [8, 54]) {
      rr(px, 14, 10, 46, 1, tube(blue));
      for (let y = 22; y < 56; y += 8) { dot(px + 1.6, y, C("#b9e3ff"), 2); dot(px + 7, y, C("#102a60"), 2); }
      rr(px - 0.6, 55, 11.2, 4, 1, tube(chrome));
    }
    rr(7, 7, 58, 12, 4, (u, v, x, y) => pick(blue, 0.58 - v * 0.34 - u * 0.1 + (v < -0.62 ? 0.22 : 0), x, y));
    rr(15, 9.4, 42, 7.2, 2.5, C("#17366c"), C("#8ac4ff"));
    for (const x of [9.5, 61.5]) ell(x, 13, 1.3, 1.3, ball(chrome), C("#102a60"));
  });
  const car = bake(() => {
    poly([25, 44, 29, 32.6, 31, 31.4, 43, 31.4, 45, 32.6, 49, 44], (u, v, x, y) => pick(red, 0.66 - v * 0.24 - u * 0.18, x, y));
    poly([27.6, 41.8, 30.6, 34.4, 34.8, 34.4, 34.8, 41.8], (u, v, x, y) => pick(glass, 0.62 - v * 0.2 + (Math.abs(u + v * 0.6) < 0.2 ? 0.3 : 0), x, y));
    poly([37.2, 34.4, 41.4, 34.4, 45.4, 41.8, 37.2, 41.8], (u, v, x, y) => pick(glass, 0.5 - v * 0.2 + (Math.abs(u + v * 0.6) < 0.16 ? 0.3 : 0), x, y));
    rr(19, 42, 35, 12, 5, (u, v, x, y) => pick(red, 0.56 - v * 0.3 - u * 0.1 + (v > -0.75 && v < -0.55 ? 0.26 : 0), x, y));
    line(22, 49.5, 50, 49.5, C("#99142c"));
    line(36, 43, 36, 53, C("#99142c"));
    rr(30, 45.6, 4.6, 1.6, 0.6, C("#ffc2ae"), C("#4a0a1c"));
    rr(49.4, 44.4, 3.8, 3.8, 1.4, (u, v, x, y) => pick(amber, 0.9 - (u * u + v * v) * 0.3, x, y));
    rr(19.6, 44.6, 2.8, 3.6, 1, (u, v, x, y) => pick(amber, 0.5 - v * 0.2, x, y));
    rr(21, 51.6, 31, 2.4, 1, tube(chrome), C("#4a0a1c"));
  });
  function brush(side, t) {
    const bx = 36 + side * 18 - side * Math.abs(Math.sin((TAU * t) / 30)) * 2;
    const half = (y) => 4.7 + 1.1 * Math.abs(Math.sin((y + t) * 1.55));
    shape(bx - 7, 21, bx + 7, 55.5, (x, y) => y >= 21 && y <= 55.5 && Math.abs(x - bx) <= half(y), (lx, ly, x, y) => {
      const u = clamp((lx - bx) / 6, -1, 1), k = (((ly + side * (lx - bx) - t * 2) % 10) + 10) % 10;
      const strand = hash(Math.floor((lx - bx) * 2.4 + 40), Math.floor((ly + t * 2) * 0.55)) - 0.5;
      const v = 0.64 - u * 0.34 - u * u * 0.14 + strand * 0.34;
      return pick(k < 5 ? teal : amber, v, x, y);
    });
    rr(bx - 2.5, 19, 5.4, 3, 1, tube(chrome));
    rr(bx - 2.5, 55, 5.4, 2.6, 1, tube(chrome));
  }
  function wheel(cx, t) {
    ell(cx, 55, 5.4, 5.4, ball(tyre, 0, 0.1));
    ell(cx, 55, 2.8, 2.8, ball(chrome, 0.05), C("#0c0912"));
    for (let k = 0; k < 4; k++) {
      const a = (t * TAU) / 24 + (k * TAU) / 4;
      line(cx, 55, cx + Math.cos(a) * 2.2, 55 + Math.sin(a) * 2.2, C("#4a5272"));
    }
    dot(cx, 55, C("#f4f7ff"), 2);
  }
  return animate((t) => {
    stamp(gate);
    for (let i = 0; i < 5; i++) {
      const x = 21 + i * 7.5, on = (Math.floor(t / 5) + i) % 3 === 0;
      ell(x, 13, 2.2, 2.2, (u, v, px, py) => pick(amber, (on ? 0.82 : 0.34) - (u * u + v * v) * 0.24 - v * 0.14, px, py), C("#0a1c40"));
      if (on) { dot(x - 0.7, 12.2, WHITE, 2); spark(x, 13, C("#fff6a0"), 6); }
    }
    const dx = Math.round(3 * Math.sin((TAU * t) / 60) * Z);
    stamp(car, dx);
    brush(-1, t);
    brush(1, t);
    wheel(27 + dx / Z, t);
    wheel(46 + dx / Z, t);
    outline();
    // 泡と水滴
    for (let i = 0; i < 14; i++) {
      const p = ((t + i * 11) % 30) / 30, s = i % 2 ? 1 : -1;
      const x = 36 + s * (8 + hash(i, 3) * 8 + p * 6), y = 28 + hash(i, 9) * 24 - Math.sin(p * Math.PI) * 9;
      if (i % 3 === 0) {
        cap(x, y - 1.6, x, y + 1.4, 0.25, 1.1, (u, v, px, py) => pick(glass, 0.65 - u * 0.3, px, py), C("#2a6aa0"));
        dot(x - 0.4, y + 0.9, WHITE);
      } else {
        const r = (i % 3 === 1 ? 2.2 : 1.4) * (1 - p * 0.2);
        ell(x, y, r, r, (u, v, px, py) => (u * u + v * v > 0.5 ? pick(glass, 0.78 + u * 0.1 + v * 0.14, px, py) : C("#f4fdff")), C("#4b8fc4"));
        dot(x - r * 0.45, y - r * 0.45, WHITE, 2);
      }
    }
  });
})();
return car_wash_machine_hi;
},
function(){
const glow_spin_top_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 光る電飾コマ（60コマ）
  const silver = ramp("333a58 68718f a9b4cc dbe3f2 ffffff");
  const acryl = ramp("24587e 3d79a8 6fb6d8 a8e4f2 e6fcff");
  const face = ramp("4a8cb8 62a9cf b4e9f4 dffaff ffffff");
  const knob = ramp("5c0c30 a81f4a ec3f66 ff7f98 ffe0e6");
  const hues = ["ff4f62", "ff9d2e", "ffe84a", "4fe06a", "3fc4ff", "a878ff"];
  const glow = hues.map((h) => { const c = C("#" + h); return [mix(c, C("#2c2050"), 0.35), c, mix(c, WHITE, 0.6)]; });
  const spike = bake(() => {
    poly([20.8, 44, 36, 64, 51.2, 44], (u, v, x, y) => pick(silver, light(u * 0.95, -0.15) - v * 0.08 + (Math.abs(u + 0.4) < 0.07 ? 0.3 : 0), x, y));
    ell(36, 45.5, 14, 4, ball(silver, -0.1));
  });
  const disc = bake(() => {
    ell(36, 43, 27.4, 13.4, (u, v, x, y) => pick(acryl, 0.52 - u * 0.24 + v * 0.1 + (Math.abs(((u * 9 + 20) % 2) - 1) < 0.18 ? 0.16 : 0), x, y));
    ell(36, 39, 27.4, 13.4, (u, v, x, y) => pick(face, 0.64 - u * 0.2 - v * 0.14, x, y), C("#3d79a8"));
  });
  const cap1 = bake(() => {
    ell(36, 36.6, 9, 5, ball(silver, -0.04));
    ell(36, 35.4, 6, 3, ball(silver, 0.1), C("#68718f"));
    rr(33.6, 13, 5, 23, 1.6, tube(silver));
    for (const y of [19, 22, 25]) line(33.8, y, 37.8, y + 0.7, C("#68718f"));
    ell(36, 34.6, 3.6, 1.6, ball(silver, -0.12), C("#333a58"));
    ell(36, 12, 5.3, 4.4, ball(knob, 0.02));
    dot(33.4, 9.6, WHITE, 3, 2);
  });
  function rings(t) {
    shape(9, 26, 63, 52, (x, y) => {
      const r = Math.hypot((x - 36) / 27, (y - 39) / 13.2);
      return (r > 0.66 && r < 0.9) || (r > 0.33 && r < 0.54);
    }, (lx, ly, x, y) => {
      const dx = (lx - 36) / 27, dy = (ly - 39) / 13.2, r = Math.hypot(dx, dy), ring = r > 0.6 ? 0 : 1;
      const q = (Math.atan2(dy, dx) / TAU) * 12 + (ring ? -t / 2.5 : t / 2.5) + 120;
      const k = Math.floor(q), f = q - k, i = (k + Math.floor(t / 10)) % 6;
      const inner = Math.abs(r - (ring ? 0.435 : 0.78));
      const tone = inner < 0.035 || (f > 0.12 && f < 0.3) ? 2 : inner > 0.09 || f > 0.88 ? 0 : 1;
      if (k % 2 && ring) return tone === 0 ? C("#b4e9f4") : WHITE;
      return glow[k % 2 ? (i + 1) % 6 : i][tone];
    }, C("#2c5c86"));
  }
  // 傾けるために一枚にまとめる
  return animate((t) => {
    const body = bake(() => {
      stamp(spike);
      stamp(disc);
      rings(t);
      // 透明な円盤の映り込み
      for (let a = 2.9; a < 4.3; a += 0.03) dot(36 + Math.cos(a) * 25, 39 + Math.sin(a) * 11.8, WHITE, 2);
      stamp(cap1);
      outline();
    });
    stampRot(body, 0.13 * Math.sin((TAU * t) / 30), 36, 63);
    for (let i = 0; i < 4; i++) {
      const base = (t * TAU) / 20 + (i * TAU) / 4;
      for (let k = 0; k < 16; k++) {
        const a = base - k * 0.036, x = 36 + Math.cos(a) * 31.5, y = 41 + Math.sin(a) * 18;
        if (Math.abs(Math.sin(a)) > 0.3 || k < 5) dot(x, y, glow[(i + Math.floor(t / 5)) % 6][k < 4 ? 2 : k < 10 ? 1 : 0], k < 7 ? 2 : 1);
      }
    }
    for (let i = 0; i < 4; i++) {
      const p = (t + i * 7) % 20;
      if (p < 12) spark([13, 58, 53, 12][i], [23, 20, 62, 56][i], glow[(i * 2 + Math.floor(t / 6)) % 6][1], p > 3 && p < 9 ? 6 : 3);
    }
  });
})();
return glow_spin_top_hi;
},
function(){
const bouncing_head_clown_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // 首ばねピエロ（60コマ）
  const blue = ramp("10285c 1f4a96 2f73d0 58a4f0 bfe4ff");
  const gold = ramp("5c3008 a86a12 e0a020 ffd84a fff6b0 fffef0");
  const silver = ramp("333a58 68718f b4bed6 e4eaf7 ffffff");
  const hair = ramp("6a2410 b8451a f47a24 ffa23c ffd27a");
  const skin = ramp("9a6458 dfa587 ffd4b4 ffe8d0 fff6ea ffffff");
  const white = ramp("6c5890 a87ac0 e8d8f8 ffffff");
  const red = ramp("4a0a1c 99142c e32f3c ff6a5c ffd0c4");
  const teal = ramp("0a3c38 1d7a68 2fbb8e 62e0ae c8ffe4");
  const stand = bake(() => {
    rr(17, 55, 39, 11, 2.5, (u, v, x, y) => pick(blue, 0.56 - u * 0.22 - v * 0.24 + (noise(x * 0.2, y * 0.7) - 0.5) * 0.08, x, y));
    ell(36, 56, 19.4, 3.4, (u, v, x, y) => pick(gold, 0.66 - u * 0.26 - v * 0.16, x, y));
    ell(36, 55.6, 14, 2, (u, v, x, y) => pick(gold, 0.4 + v * 0.3, x, y), C("#a86a12"));
    line(18, 63.6, 54, 63.6, C("#e0a020"), 2);
    for (const sx of [23, 36, 49]) spark(sx, 60.6, C("#ffd84a"), 5);
  });
  const headX = 36, headY = 27;
  const head = bake(() => {
    for (const d of [-1, 1]) {
      const curl = (cx, cy, r) => ell(cx, cy, r, r, (u, v, x, y, lx, ly) => {
        const a = Math.atan2(v, u), k = Math.sin(a * 3 + Math.hypot(u, v) * 8 * d);
        return pick(hair, light(u * 0.9, v * 0.9) * 0.86 + k * 0.13 + 0.04, x, y);
      });
      curl(headX + d * 12, headY - 1, 5.6);
      curl(headX + d * 13.4, headY + 4.6, 4);
      curl(headX + d * 10.6, headY - 5.4, 3.4);
    }
    ell(headX, headY, 12.4, 11.4, (u, v, x, y) => pick(skin, light(u * 0.85, v * 0.85) * 0.8 + 0.26, x, y, 0.04));
    for (let i = -2; i <= 2; i++) {
      ell(headX + i * 4.2, headY + 11.2, 3.2, 2.6, (u, v, x, y) => pick(i % 2 ? gold : white, light(u, v) + 0.12 + (Math.abs((u * 3 + 9) % 1 - 0.5) < 0.12 ? -0.14 : 0), x, y));
    }
    for (const d of [-1, 1]) {
      const ex = headX + d * 5;
      cap(ex - 2.2, headY - 4.6, ex + 2.2, headY - 4.6, 0.6, 0.6, C("#3f8fe0"), 0);
      cap(ex - 1.4, headY - 5.3, ex + 1.4, headY - 5.3, 0.5, 0.5, C("#3f8fe0"), 0);
      ell(headX + d * 8, headY + 4, 2.3, 1.7, (u, v, x, y) => (u * u + v * v < 0.45 || (x + y) % 2 === 0 ? C("#ff8f8f") : 0), 0);
    }
    // 口
    poly([headX - 6.5, headY + 5, headX - 3, headY + 6.8, headX, headY + 7.2, headX + 3, headY + 6.8, headX + 6.5, headY + 5, headX + 4, headY + 8.6, headX, headY + 9.8, headX - 4, headY + 8.6], (u, v, x, y) => (v > -0.35 && v < 0.15 && Math.abs(u) < 0.6 ? WHITE : pick(red, 0.45 - v * 0.2, x, y)), C("#7a1024"));
    ell(headX, headY + 2, 3.9, 3.7, ball(red, 0.04));
    dot(headX - 1.8, headY + 0.2, WHITE, 3, 2);
  });
  return animate((t) => {
    const sw = Math.sin((TAU * t) / 30), dx = 8 * sw, dy = 1.4 * Math.cos((TAU * t) / 15);
    const cx = headX + dx, cy = headY + dy;
    stamp(stand);
    // ばね
    for (let i = 0; i < 5; i++) {
      const k = (i + 0.5) / 5, x = 36 + dx * k * k, y = 54.5 + (cy + 14 - 54.5) * k;
      shape(x - 9, y - 4, x + 9, y + 4, (a, b) => {
        const o = ((a - x) / 8.4) ** 2 + ((b - y) / 2.7) ** 2;
        return o <= 1 && o >= 0.36;
      }, (lx, ly, px, py) => pick(silver, 0.62 - ((lx - x) / 8) * 0.34 + (ly < y ? -0.16 : 0.14) + (Math.abs(lx - x + 4) < 1 ? 0.3 : 0), px, py), C("#333a58"));
    }
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    stamp(head, ox, oy);
    const fx = ox / Z + headX, fy = oy / Z + headY;
    for (const d of [-1, 1]) {
      const ex = fx + d * 5;
      if (t % 30 >= 27) line(ex - 1.6, fy - 0.6, ex + 1.6, fy - 0.6, INK, 2);
      else {
        ell(ex, fy - 1, 1.7, 2.4, INK, 0);
        dot(ex - 0.9, fy - 2.6, WHITE, 2);
      }
    }
    const tip = cx + 4 * Math.sin((TAU * t) / 30 - 1.1);
    poly([cx - 11.2, cy - 9, tip - 0.6, cy - 18, tip + 0.6, cy - 18, cx + 11.2, cy - 9], (u, v, x, y) => pick(teal, 0.62 - u * 0.36 - v * 0.08 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.1, x, y));
    for (const [a, b] of [[-4, -11.6], [3.4, -12.4], [0, -15], [-7, -10], [6.6, -10]]) {
      ell(cx + a + ((tip - cx) * (-b - 9)) / 12, cy + b, 1.1, 1.1, ball(gold, 0.2), C("#1d7a68"));
    }
    rr(cx - 12, cy - 10.4, 25, 3.4, 1.4, (u, v, x, y) => pick(red, 0.64 - u * 0.24 - v * 0.24, x, y));
    ell(tip, cy - 18, 3.2, 3.2, (u, v, x, y) => pick(gold, light(u, v) + (fbm(x * 0.5, y * 0.5) - 0.5) * 0.36, x, y));
    outline();
    if (Math.abs(sw) > 0.75) {
      const d = sw > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) line(cx + d * 20.5, cy - 5 + i * 6, cx + d * (i === 1 ? 25 : 23.5), cy - 5 + i * 6, C("#7fa0d8"), 2);
    }
  });
})();
return bouncing_head_clown_hi;
},
function(){
const windup_marching_soldier_hi = (() => {
  const size = 164, Z = size / 72, TAU = Math.PI * 2, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const scratch = new Uint32Array(N);
  const mask = new Uint8Array(N);
  let T = data, CLIP = null;

  const C = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
  const INK = C("#251728"), WHITE = C("#ffffff");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
    const u = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 色の帯（暗→明）を作る
  function ramp(list, steps = 20) {
    const s = list.split(" ").map((h) => C("#" + h)), out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (s.length - 1), k = Math.min(s.length - 2, f | 0);
      out[i] = mix(s[k], s[k + 1], f - k);
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(r, v, x, y, d = 0.06) {
    const k = Math.round((v + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d) * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function hash(x, y = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3 + 4) * 0.28 + noise(x * 5.1 + 2, y * 5.1 + 7) * 0.12;
  // 左上からの光
  function light(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp((-0.45 * u - 0.55 * v + 0.7 * z) * 0.76 + 0.22);
  }
  const PX = (v) => Math.round((v + 0.5) * Z - 0.5);

  function set(x, y, c) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (!CLIP || CLIP[i]) T[i] = c;
  }
  // 図形の基本。座標は 0〜72 の設計座標。paint は色か関数
  function shape(x0, y0, x1, y1, test, paint, edge = INK) {
    const xa = Math.max(1, PX(x0) - 1), xb = Math.min(size - 2, PX(x1) + 1);
    const ya = Math.max(1, PX(y0) - 1), yb = Math.min(size - 2, PX(y1) + 1);
    if (xa > xb || ya > yb) return;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      if (test((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5)) mask[y * size + x] = 1;
    }
    if (edge) for (let y = ya - 1; y <= yb + 1; y++) for (let x = xa - 1; x <= xb + 1; x++) {
      const i = y * size + x;
      if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - size] || mask[i + size])) set(x, y, edge);
    }
    const flat = typeof paint === "number";
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * size + x;
      if (!mask[i]) continue;
      mask[i] = 0;
      const c = flat ? paint : paint((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
      if (c) set(x, y, c);
    }
  }
  // paint(u, v, x, y, lx, ly) の u,v は図形内の -1〜1
  function boxed(x0, y0, x1, y1, test, paint, edge) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    shape(x0, y0, x1, y1, test, typeof paint === "number" ? paint : (lx, ly, x, y) => paint((lx - cx) / rx, (ly - cy) / ry, x, y, lx, ly), edge);
  }
  function ell(cx, cy, rx, ry, paint, edge) {
    boxed(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, paint, edge);
  }
  function rr(x, y, w, h, r, paint, edge) {
    const x0 = x - 0.5, y0 = y - 0.5, x1 = x0 + w, y1 = y0 + h;
    boxed(x0, y0, x1, y1, (px, py) => {
      if (px < x0 || py < y0 || px > x1 || py > y1) return false;
      const dx = Math.max(x0 + r - px, px - x1 + r, 0), dy = Math.max(y0 + r - py, py - y1 + r, 0);
      return dx * dx + dy * dy <= r * r + 0.01;
    }, paint, edge);
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
    }
    return inside;
  }
  function poly(p, paint, edge) {
    let a = 99, b = 99, c = -99, d = -99;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
    boxed(a, b, c, d, (x, y) => inPoly(p, x + 0.011, y + 0.017), paint, edge);
  }
  // 太さが変わる丸棒。paint(u, v, x, y, t, s): u,v は法線、t は長さ方向、s は幅方向
  function cap(x0, y0, x1, y1, r0, r1, paint, edge) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
    const test = (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2);
      return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t;
    };
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, test,
      typeof paint === "number" ? paint : (lx, ly, x, y) => {
        const t = clamp(((lx - x0) * dx + (ly - y0) * dy) / L2), r = r0 + (r1 - r0) * t || 1;
        const s = ((lx - x0) * -dy + (ly - y0) * dx) / len / r;
        return paint((lx - x0 - dx * t) / r, (ly - y0 - dy * t) / r, x, y, t, clamp(s, -1, 1));
      }, edge);
  }
  // よく使う塗り
  const ball = (r, bias = 0, rough = 0) => (u, v, x, y) => pick(r, light(u * 0.93, v * 0.93) + bias + (rough ? (fbm(x * 0.13, y * 0.13) - 0.5) * rough : 0), x, y);
  const tube = (r, bias = 0) => (u, v, x, y) => pick(r, light(u, -0.2) + bias + (u > 0.82 ? 0.14 : 0), x, y);

  function dot(lx, ly, c, w = 1, h = w) {
    const px = PX(lx), py = PX(ly);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(px + i, py + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const ax = PX(x0), ay = PX(y0), bx = PX(x1), by = PX(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay)), o = (w - 1) >> 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + ((bx - ax) * k) / n) - o, y = Math.round(ay + ((by - ay) * k) / n) - o;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    }
  }
  function spark(lx, ly, c, r = 4) {
    const x = PX(lx), y = PX(ly);
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r / 3 ? WHITE : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    const d = r >> 2;
    for (let k = 1; k <= d; k++) { set(x - k, y - k, c); set(x + k, y - k, c); set(x - k, y + k, c); set(x + k, y + k, c); }
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    scratch.fill(0);
    const prev = T, clip = CLIP;
    T = scratch; CLIP = null;
    fn();
    T = prev; CLIP = clip;
    let n = 0;
    for (let i = 0; i < N; i++) if (scratch[i]) n++;
    const L = { n, i: new Int32Array(n), c: new Uint32Array(n) };
    for (let i = 0, k = 0; i < N; i++) if (scratch[i]) { L.i[k] = i; L.c[k++] = scratch[i]; }
    return L;
  }
  function stamp(L, dx = 0, dy = 0) {
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k] + dy * size + dx, x = (L.i[k] % size) + dx;
      if (x < 1 || x > size - 2 || i < size || i >= N - size || (CLIP && !CLIP[i])) continue;
      T[i] = L.c[k];
    }
  }
  // 回転して重ねる（ang ラジアン、支点は設計座標）
  function stampRot(L, ang, px, py, dx = 0, dy = 0) {
    const cx = (px + 0.5) * Z, cy = (py + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    scratch.fill(0);
    let x0 = size, y0 = size, x1 = 0, y1 = 0;
    for (let k = 0; k < L.n; k++) {
      const i = L.i[k], x = i % size, y = (i / size) | 0;
      scratch[i] = L.c[k];
      const rx = cx + (x - cx) * ca - (y - cy) * sa + dx, ry = cy + (x - cx) * sa + (y - cy) * ca + dy;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx; if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    for (let y = Math.max(1, (y0 | 0) - 1); y <= Math.min(size - 2, (y1 | 0) + 2); y++) {
      for (let x = Math.max(1, (x0 | 0) - 1); x <= Math.min(size - 2, (x1 | 0) + 2); x++) {
        const ex = x + 0.5 - cx - dx, ey = y + 0.5 - cy - dy;
        const sx = Math.floor(cx + ex * ca + ey * sa), sy = Math.floor(cy - ex * sa + ey * ca);
        if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
        const c = scratch[sy * size + sx];
        if (c) set(x, y, c);
      }
    }
  }
  // 外周の輪郭線
  function outline(c = INK) {
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (T[i]) continue;
      const a = T[i - 1], b = T[i + 1], d = T[i - size], e = T[i + size];
      if ((a && a !== c) || (b && b !== c) || (d && d !== c) || (e && e !== c)) T[i] = c;
    }
  }
  // 角丸の絵はがき型背景（描画範囲の制限にも使う）
  function cardMask(r) {
    const m = new Uint8Array(N), L = bake(() => rr(6, 6, 60, 60, r, WHITE, 0));
    for (let k = 0; k < L.n; k++) m[L.i[k]] = 1;
    return m;
  }
  function animate(paint) {
    return function (frame = 0) {
      const t = ((Math.floor(frame) % 60) + 60) % 60;
      data.fill(0);
      CLIP = null; T = data;
      paint(t);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  // ぜんまい行進兵（60コマ）
  const blue = ramp("0e1c50 1b3a85 2a5cc4 4c8ae8 a8d0ff");
  const wood = ramp("6a3a28 b9784a e0a06c ffc890 ffe4c0 fff6e4");
  const gold = ramp("5c3404 a86a12 f0b428 ffdf5a fff8c0 ffffff");
  const red = ramp("4a0a1c 99142c e32f3c ff6a5c ffc2ae");
  const hat = ramp("0a0810 141019 2e2842 4a4468 8a86b0");
  const white = ramp("6c6c90 9c9cb8 d4d4e8 ffffff");
  const drumskin = ramp("8c8478 b8b0a0 e8e0cc fffaee ffffff");
  const grain = (r, bias) => (u, v, x, y, lx, ly) => pick(r, light(u * 0.85, v * 0.85) + bias + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12, x, y);
  const torso = bake(() => {
    poly([27, 30.4, 45.6, 30.4, 48.4, 52, 24, 52], (u, v, x, y) => pick(blue, 0.6 - u * 0.36 + (hash(x, y) - 0.5) * 0.06 - Math.max(0, v - 0.6) * 0.3, x, y));
    rr(27, 45, 19, 2.4, 0.5, tube(white), C("#1b3a85"));
    for (const d of [-1, 1]) {
      ell(36 + d * 11, 31.6, 4.4, 2.9, ball(gold, 0.04));
      for (let i = -2; i <= 2; i++) line(36 + d * 11 + i * 1.5, 33.4, 36 + d * 11 + i * 1.5, 35.6, C("#e0a020"), 2);
      for (const y of [33.6, 37.2]) ell(36 + d * 3.4, y, 1, 1, ball(gold, 0.15), C("#1b3a85"));
    }
    // 高帽
    rr(30, 6.6, 13, 15, 3, (u, v, x, y) => pick(hat, light(u * 0.95, -0.2) * 0.8 + (hash(x, y >> 2) - 0.5) * 0.16, x, y));
    rr(30, 15.4, 13, 2.6, 0.6, tube(red), 0);
    ell(36, 6.4, 3.4, 2.7, ball(red, 0.04, 0.3));
    ell(36, 13.4, 2.8, 2.8, ball(gold, 0.05));
    line(36, 12, 36, 15, C("#a86a12"));
    rr(31, 17.6, 11, 2.2, 0.8, tube(gold), C("#141019"));
    // 顔
    rr(28, 20, 17, 12, 4, grain(wood, 0.14));
    for (const x of [31.6, 39.6]) {
      ell(x, 23.8, 1.4, 2, INK, 0);
      dot(x - 0.8, 22.4, WHITE, 2);
      line(x - 1.6, 21, x + 1.4, 20.8, C("#6a3a28"), 2);
    }
    for (const x of [29.8, 41.8]) ell(x, 27.4, 1.7, 1.3, (u, v, px, py) => ((px + py) % 2 || u * u + v * v < 0.4 ? C("#ff8170") : 0), 0);
    line(36, 23.4, 36, 26, C("#b9784a"), 2);
    line(32.4, 28, 35, 29.2, C("#5a2e22"), 2);
    line(35, 29.2, 37.4, 29.2, C("#5a2e22"), 2);
    line(37.4, 29.2, 40, 28, C("#5a2e22"), 2);
  });
  const drum = bake(() => {
    rr(25, 40, 23, 12.4, 2, tube(red));
    for (let x = 25.4; x < 46; x += 5.5) {
      line(x, 42, x + 2.75, 50.4, C("#ffdf5a"), 2);
      line(x + 2.75, 50.4, x + 5.5, 42, C("#ffdf5a"), 2);
    }
    rr(24.6, 50.6, 23.8, 2.4, 0.8, tube(gold), C("#4a0a1c"));
    ell(36, 40, 11.8, 3.2, (u, v, x, y) => pick(gold, 0.6 - u * 0.3 - v * 0.14, x, y));
    ell(36, 39.8, 10, 2.3, (u, v, x, y) => pick(drumskin, 0.76 - u * 0.2 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.2, x, y), C("#a86a12"));
  });
  function key(t, bob) {
    const kw = Math.abs(Math.cos((TAU * t) / 15));
    rr(46, 37.4 + bob, 10, 3.8, 1, (u, v, x, y) => pick(gold, 0.6 - v * 0.36, x, y));
    for (const d of [-1, 1]) {
      const ry = 2 + 4 * kw, cy = 39.3 + bob + d * ry;
      ell(58, cy, 4.8, Math.max(1.6, ry), ball(gold, 0.04));
      if (kw > 0.3) ell(58, cy, 1.9, Math.max(0.8, ry - 2.4), C("#5c3404"), C("#fff8c0"));
    }
    ell(55.4, 39.3 + bob, 1.6, 2.4, ball(gold, 0.1));
  }
  function arm(d, v, bob) {
    const hx = 36 + d * 14, hy = 39 + bob - v * 5;
    cap(36 + d * 11, 33 + bob, hx, hy, 2.9, 2.4, (u, n, x, y) => pick(blue, light(u, n) * 0.92, x, y));
    ell(hx - d * 0.3, hy - 0.4, 2.8, 2.8, ball(wood, 0.08));
    cap(hx - d * 1.4, hy, 36 + d * 4, 38 + bob - Math.max(0, v * 5), 0.95, 0.95, grain(wood, -0.04));
    ell(36 + d * 4, 38 + bob - Math.max(0, v * 5), 1.5, 1.5, ball(wood, 0.16));
    ell(hx - d * 2.6, hy - 3.6 * 0.2, 1.2, 1.8, ball(white, 0.1), C("#1b3a85"));
  }
  return animate((t) => {
    const step = Math.sin((TAU * t) / 20), bob = Math.abs(step) > 0.7 ? -0.9 : 0, oy = Math.round(bob * Z);
    key(t, bob);
    [[28, step], [39, -step]].forEach(([x, v]) => {
      const lift = Math.max(0, v * 5);
      rr(x, 49, 7, 12 - lift, 1.2, tube(white));
      line(x + 3.2, 51, x + 3.2, 58 - lift, C("#9c9cb8"));
      rr(x - 2, 59 - lift, 10.4, 6.2, 2.4, (u, n, px, py) => pick(hat, 0.5 - u * 0.22 - n * 0.3 + (Math.hypot(u + 0.4, n + 0.45) < 0.28 ? 0.5 : 0), px, py));
      line(x - 1.4, 63.4 - lift, x + 7.4, 63.4 - lift, C("#8a86b0"));
    });
    stamp(torso, 0, oy);
    stamp(drum, 0, oy);
    arm(-1, step, bob);
    arm(1, -step, bob);
    outline();
    if (Math.abs(step) < 0.35) for (const d of [-1, 1]) {
      line(36 + d * 4, 35.4, 36 + d * 6.4, 33, C("#f0a020"), 2);
      line(36 + d * 1.6, 35, 36 + d * 2, 32.8, C("#f0a020"), 2);
    }
  });
})();
return windup_marching_soldier_hi;
}
]);
