window.pixelBatch("4451-hi",[
function(){
const ushanka_hat_hi = (() => {
  // ウシャンカ帽　12fps・48コマ
  const VIEW = [34, 33, 2.19], SHIFT = 0;
  function scene(f, ph) {
    const FUR = M(["#2a120e", "#5e2f1c", "#874826", "#b06a36", "#e2a05c"], T.fur);
    const CREAM = M(["#6a4434", "#a87750", "#cfa274", "#eecb98", "#fff0d0"], T.fur);
    const INNER = M(["#7a5138", "#a87750", "#cfa274", "#ebc694", "#ffe4ba"], T.fur);
    const CORD = M(TAN, T.cloth);
    function tufts(cx, cy, rx, ry, m, n, a0, a1) {
      for (let i = 0; i <= n; i++) {
        const a = a0 + (a1 - a0) * i / n, c = Math.cos(a), s = Math.sin(a), j = (i * 7) % 3;
        cap(cx + c * (rx - 1.6), cy + s * (ry - 1.6), cx + c * (rx + 0.5 + j * 0.35) + 0.5, cy + s * (ry + 0.5 + j * 0.35) + 0.5, 1.1, 0.25, m);
      }
    }
    const flap = Math.sin(ph * 2);
    for (const s of [-1, 1]) {
      const hx = 34 + s * 17, a = -s * (0.12 + 0.24 * (flap + 1) / 2);
      const P = (x, y) => rot(hx + s * x, 33 + y, hx, 33, a);
      part(() => {
        poly([P(-7, -4), P(6, -3), P(8, 9), P(6, 19), P(1, 23), P(-4, 20), P(-7, 10)], FUR, 0, 4);
        for (let k = 0; k < 6; k++) {
          const p = P(8 - k * 0.6, 8 + k * 2.4), q = P(9.4 - k * 0.9, 10 + k * 2.5);
          cap(p[0], p[1], q[0], q[1], 1, 0.2, FUR);
        }
      });
      part(() => poly([P(-4, 1), P(3, 2), P(5, 10), P(3, 17), P(0, 19), P(-3, 16), P(-4, 9)], INNER, -0.02, 3));
      const e = P(1, 23), sw = Math.round(2 * Math.sin(ph * 2 + s));
      part(() => {
        path([e, [e[0] + sw * 0.5, e[1] + 4], [e[0] + sw, e[1] + 8]], TAN[1], 1.6);
        for (let k = 1; k < 4; k++) px(e[0] + sw * k / 4, e[1] + k * 2.1, TAN[3], 2);
      });
      part(() => {
        ell(e[0] + sw, e[1] + 8, 2.1, 2.1, CORD);
        for (const d of [-1, 0, 1]) line(e[0] + sw + d, e[1] + 9, e[0] + sw + d * 1.6, e[1] + 11.5, TAN[2], 0.8);
      });
    }
    part(() => {
      ell(34, 27, 21, 18, FUR);
      tufts(34, 27, 21, 18, FUR, 30, Math.PI, Math.PI * 2);
      path([[34, 11], [33, 18], [34, 26]], "#3b1c14", 0);
      for (let i = 0; i < 9; i++) line(33, 13 + i * 1.5, 35, 13.6 + i * 1.5, "#c47e48", 0);
    }, "crown");
    part(() => {
      ell(34, 33, 20, 8, CREAM);
      rr(14.5, 31, 39, 10, 4.5, CREAM, 0.02, 4);
      tufts(34, 33, 19.5, 8, CREAM, 18, Math.PI * 1.05, Math.PI * 1.95);
      for (let i = 0; i < 70; i++) {
        const x = 17 + (i * 17) % 34 + (i % 3) * 0.3, y = 27.5 + (i * 7) % 12;
        if (((x - 34) * (x - 34)) / 400 + ((y - 34) * (y - 34)) / 55 < 0.9)
          line(x, y, x + 0.6, y + 1.5, i % 2 ? "#fff0d0" : "#a87750", 0);
      }
    }, "brim");
    part(() => {
      ell(27, 9, 6, 3.5, CORD); ell(41, 9, 6, 3.5, CORD);
      ell(27, 9, 2.6, 1.1, BROWN[1]); ell(41, 9, 2.6, 1.1, BROWN[1]);
      path([[33, 11], [30, 15], [28, 17]], TAN[2], 1.8);
      path([[35, 11], [39, 15], [41, 16]], TAN[2], 1.8);
      ell(34, 10, 3, 3, CORD);
      line(32, 9, 36, 11, TAN[0], 0);
    }, "knot");
    const flakes = [[7, 2], [15, 20], [24, 34], [46, 8], [56, 26], [61, 40], [10, 40], [52, 45], [34, 30]];
    flakes.forEach(([x, y0], i) => {
      const y = 3 + ((y0 + f) % 48) * 1.25;
      const xx = x + 2 * Math.sin(ph * 2 + i);
      const col = i % 3 ? "#8fb6ee" : "#c4dcff";
      mote(xx, y, i % 2 ? 1 : 2, "#ffffff", col);
      if (i % 3 === 0) { line(xx - 1.6, y, xx + 1.6, y, col, 0); line(xx, y - 1.6, xx, y + 1.6, col, 0); mote(xx, y, 1, "#ffffff"); }
    });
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
return ushanka_hat_hi;
},
function(){
const kappogi_apron_hi = (() => {
  // 割烹着　12fps・48コマ
  const VIEW = [34, 33.5, 2.3], SHIFT = 0;
  function scene(f, ph) {
    const sw = Math.sin(ph), s2 = 2 * sw;
    const CL = M(["#6f7aa6", "#aeb9d6", "#d6def0", "#f1f4fc", "#ffffff"], T.cloth);
    const BL = "#7fb0e8", F1 = "#b4bfda", F2 = "#ffffff", ST = "#c2cbe2";
    for (const s of [-1, 1]) {
      const w = 2 * Math.sin(ph * 2 + s);
      part(() => {
        const a = [[34 + s * 13, 40], [34 + s * 20, 46 + w], [34 + s * (22 + w * s * 0.5), 54 + w]];
        const b = [[34 + s * 13, 41], [34 + s * 16, 50 - w], [34 + s * 18 + s2, 57]];
        path(a, CL, 3); path(b, CL, 3);
        path(a, F1, 0); path(b, F2, 0);
      });
    }
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      part(() => {
        poly([[X(8), 19], [X(16), 22], [X(25), 34], [X(28), 42], [X(19), 45], [X(12), 34], [X(8), 30]], CL, 0, 4);
        path(bez([X(14), 25], [X(20), 31], [X(21), 41], 8), F1, 0);
        path(bez([X(16), 25], [X(22), 31], [X(23), 41], 8), F2, 0);
        path(bez([X(11), 30], [X(16), 36], [X(19), 43], 8), ST, 0);
        path(bez([X(20), 28], [X(24), 33], [X(26), 40], 8), F1, 0);
      });
      part(() => {
        poly([[X(19), 43], [X(28), 40], [X(28), 44.5], [X(21), 48]], CL, 0.02, 2);
        for (let k = 0; k < 5; k++) line(X(20.5 + k * 1.7), 43.6 - k * 0.65, X(21.2 + k * 1.7), 46 - k * 0.6, F1, 0);
        line(X(19), 43.5, X(28), 40.5, "#8d98ba", 0);
      });
    }
    part(() => {
      poly([[25, 17], [30, 18], [34, 22], [38, 18], [43, 17], [46, 30], [48, 44], [51 + s2, 61], [42 + s2, 63], [34, 61], [26 - s2, 63], [17 + s2, 61], [20, 44], [22, 30]], CL, 0.01, 4);
      path(bez([28, 42], [25, 52], [26 + s2 * 0.5, 61], 8), F1, 0);
      path(bez([29.2, 42], [26.2, 52], [27.4 + s2 * 0.5, 61], 8), F2, 0);
      path(bez([40, 42], [40, 52], [43 + s2, 61], 8), F1, 0);
      path(bez([41.2, 42], [41.2, 52], [44.4 + s2, 61], 8), F2, 0);
      path(bez([34, 45], [33, 52], [34 + s2 * 0.5, 59], 8), ST, 0);
      path(bez([23, 45], [22, 52], [20 + s2, 59], 6), ST, 0);
      path(bez([25, 25], [28, 31], [26, 37], 6), ST, 0);
      path(bez([43, 25], [40, 31], [42, 37], 6), ST, 0);
      path([[30, 18], [34, 22], [38, 18]], "#7c86ac", 0);
      path([[30, 19.4], [34, 23.4], [38, 19.4]], F1, 0);
      line(19 + s2, 59.5, 33, 59.5, ST, 0); line(35, 59.5, 49 + s2, 59.5, ST, 0);
      rr(21, 38, 27, 3.4, 1, CL, -0.08, 1.4);
      line(22, 39, 47, 39, F2, 0);
      for (let x = 23; x < 47; x += 2) line(x, 40.3, x + 0.8, 40.3, "#8d98ba", 0);
    });
    part(() => {
      rr(26, 44, 16, 9.5, 2, CL, 0.03, 1.6);
      line(28, 46, 40, 46, BL, 0);
      for (let x = 28; x < 40; x += 2) { line(x, 51.5, x + 0.9, 51.5, "#8d98ba", 0); }
      line(34, 47.5, 34, 50.5, ST, 0);
    }, "pocket");
    part(() => {
      poly([[20, 13], [23, 6], [29, 3], [39, 3], [45, 6], [48, 13], [40, 11], [34, 10], [28, 11]], CL, 0.01, 3);
      path([[24, 9], [30, 6], [38, 6], [44, 9]], BL, 0);
      path([[24, 10.2], [30, 7.2], [38, 7.2], [44, 10.2]], "#b4d4f6", 0);
      path(bez([27, 5], [24, 8], [24, 11], 5), F1, 0);
      path(bez([41, 5], [44, 8], [44, 11], 5), F1, 0);
    }, "cap");
    part(() => {
      ell(47, 14, 2.6, 2.6, CL);
      path([[48, 15], [52 + s2 * 0.5, 19]], CL, 2);
      path([[47, 16], [47, 21 + s2 * 0.5]], CL, 2);
    });
    const tw = [[10, 13, 0], [57, 22, 16], [9, 53, 32], [58, 57, 8]];
    for (const [x, y, o] of tw) {
      const t = (f + o) % 24;
      if (t < 12) spark(x, y, t < 3 || t > 8 ? 1.2 : t < 5 || t > 6 ? 2.4 : 4, "#66b8ee");
      else if (t < 17) mote(x, y, 1, "#b4e6ff", "#66b8ee");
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
return kappogi_apron_hi;
},
function(){
const leg_warmers_hi = (() => {
  // レッグウォーマー　12fps・48コマ
  const VIEW = [34, 33.5, 2.35], SHIFT = 0;
  function scene(f, ph) {
    const PNK = M(["#6e2048", "#b84678", "#ee7fa8", "#ffabc6", "#ffe0ec"], T.knit);
    const GRY = M(["#3c3f58", "#6c6f88", "#9fa2b5", "#c8cada", "#f0f1f8"], T.knit);
    function warmer(cx, bottom, hgt, lean, odd) {
      const n = 7, step = hgt / n, top = bottom - hgt;
      part(() => {
        for (let i = n - 1; i >= 0; i--) {
          const y = top + step * (i + 0.5), x = cx + lean * (1 - i / n);
          const bulge = (25 / Math.max(3, step) - 4) * 0.5;
          const w = (i === 0 || i === n - 1 ? 10 : 11.5) + Math.max(0, bulge);
          const m = (i + odd) % 2 ? GRY : PNK;
          ell(x, y + 0.5, w, step * 0.5 + 1.8, m, -0.22);
          ell(x, y - 0.2, w - 0.3, step * 0.5 + 1.2, m, 0.02);
          const dk = (i + odd) % 2 ? "#6c6f88" : "#a83a6c", hi = (i + odd) % 2 ? "#eef0f8" : "#ffd0e0";
          for (let k = -8; k <= 8; k += 3.2) {
            const yy = y - step * 0.3 + Math.abs(k) * 0.05;
            path([[x + k - 0.8, yy], [x + k, yy + step * 0.45], [x + k + 0.8, yy]], dk, 0);
            line(x + k - 0.8, yy - 0.6, x + k - 0.3, yy + 0.2, hi, 0);
          }
        }
      });
      part(() => {
        ell(cx + lean, top + 1, 10.5, 4.2, PNK, 0.06);
        for (let k = 0; k < 22; k++) {
          const a = k * TAU / 22;
          line(cx + lean + 7.8 * Math.cos(a), top + 1 + 2.6 * Math.sin(a), cx + lean + 10 * Math.cos(a), top + 1 + 3.8 * Math.sin(a), "#a83a6c", 0);
        }
        ell(cx + lean, top + 1, 7.5, 2.3, "#5a2444");
        ell(cx + lean, top + 1.8, 5.8, 1.4, "#32142c");
      });
      for (let i = 0; i < 22; i++) {
        const y = top + 3 + i * (hgt - 4) / 22, s = i % 2 ? 1 : -1;
        const wob = Math.sin(ph * 3 + i * 2);
        const x = cx + lean * (1 - (y - top) / hgt) + s * 12.2;
        line(x, y, x + s * (1.2 + wob * 0.6), y - 0.8 + wob * 0.7, i % 3 ? "#ffabc6" : "#c8cada", 0);
      }
    }
    const sq = (1 - Math.cos(ph)) / 2;
    warmer(20, 60, 49 + Math.sin(ph * 2), Math.sin(ph), 0);
    warmer(48, 60, 49 - sq * 18, -2 * sq, 1);
    if (sq > 0.6) { spark(58, 12, 2.4, "#ff7fb0"); spark(38, 8, 1.4, "#ff7fb0"); }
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
return leg_warmers_hi;
},
function(){
const kataminuki_candy_hi = (() => {
  // 型抜き菓子　12fps・48コマ
  const VIEW = [34.5, 30.6, 2.28], SHIFT = 0;
  function scene(f, ph) {
    const CANDY = M(["#b4526e", "#e58a9e", "#f8afbc", "#ffd0d6", "#fff0f2"], T.grain);
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7.5 : 17;
      star.push([30 + r * Math.cos(a), 33 + r * Math.sin(a)]);
    }
    star.push(star[0]);
    const out2 = f < 30 ? 0 : f < 36 ? (f - 30) / 6 : f < 43 ? 1 : (48 - f) / 6;
    part(() => poly([[7, 17], [49, 12], [55, 52], [12, 59]], CANDY, -0.2, 1.5), "slabSide");
    part(() => {
      poly([[7, 14], [49, 9], [55, 48], [12, 55]], CANDY, 0.02, 2.6);
      line(10, 16, 47, 12, "#fff0f2", 0);
      for (let i = 0; i < 90; i++) {
        const x = 11 + (i * 29) % 41 + (i % 4) * 0.25, y = 13 + (i * 13) % 39;
        px(x, y, i % 3 ? "#ffe4e8" : "#e8929f", 1);
      }
    }, "slab");
    if (out2 > 0) {
      poly(star, "#a8486a");
      poly(star.map(([x, y]) => [x + 1, y + 1]), "#8a3456");
      part(() => {
        const m = star.slice(0, 10).map(([x, y]) => {
          const p = rot(x, y, 30, 33, out2 * 0.45);
          return [p[0] + out2 * 3, p[1] + out2 * 7];
        });
        poly(m, CANDY, 0.03, 3);
        path([m[9], m[0], m[1]], "#fff0f2", 0);
        const mid = rot(30, 33, 30, 33, 0);
        for (let k = 0; k < 10; k += 2) line(mid[0] + out2 * 3, mid[1] + out2 * 7, m[k][0] * 0.6 + (mid[0] + out2 * 3) * 0.4, m[k][1] * 0.6 + (mid[1] + out2 * 7) * 0.4, "#ffd0d6", 0);
      });
      if (f >= 34 && f < 44) { spark(13, 25, 2 + (f % 2), "#ff8fb0"); spark(48, 19, 3 - (f % 2), "#ffc930"); spark(50, 46, 2, "#ff8fb0"); }
    } else {
      path(star, "#b85674", 1.6);
      path(star.map(([x, y]) => [x + 0.5, y + 0.6]), "#ffd8de", 0);
      path(star, "#e58a9e", 0);
    }
    const prog = Math.min(1, f / 30) * 10, seg = Math.min(9, Math.floor(prog)), t = prog - seg;
    const nx = star[seg][0] + (star[seg + 1][0] - star[seg][0]) * t;
    const ny = star[seg][1] + (star[seg + 1][1] - star[seg][1]) * t;
    if (!out2) {
      for (let i = 0; i < seg; i++) line(star[i][0], star[i][1], star[i + 1][0], star[i + 1][1], "#7a2848", 0.9);
      line(star[seg][0], star[seg][1], nx, ny, "#7a2848", 0.9);
    }
    const back = out2;
    const lift = f < 30 ? Math.abs(Math.sin(f * Math.PI / 3)) * 2 : 0;
    const tx = nx + (48 - nx) * back, ty = ny + (30 - ny) * back - lift;
    part(() => {
      cap(tx, ty, tx + 8, ty - 11, 0.15, 1.2, SILVER);
      line(tx + 1, ty - 1.8, tx + 7, ty - 10, "#ffffff", 0);
    });
    part(() => {
      cap(tx + 7.5, ty - 10.5, tx + 10, ty - 14, 1.8, 1.8, RED);
      ell(tx + 11, ty - 15, 4, 4, M(RED, null, 0.4));
      mote(tx + 9.6, ty - 16.4, 2, "#ffc4b4");
    });
    if (f < 30) {
      if (f % 4 < 2) { mote(nx - 3, ny - 1, 1, "#ffffff", "#e5708f"); mote(nx - 1.5, ny - 4, 1, "#e5708f"); mote(nx + 3, ny + 2, 1, "#e5708f"); }
      else { mote(nx - 3.5, ny + 1, 1, "#ffd0d6", "#e5708f"); mote(nx + 2, ny + 3, 1, "#ffffff", "#e5708f"); }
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
return kataminuki_candy_hi;
},
function(){
const karom_board_hi = (() => {
  // カロム盤　12fps・48コマ
  const VIEW = [34, 34, 2.4], SHIFT = 0;
  function scene(f, ph) {
    const FR = M(["#2e140e", "#6a341a", "#9c5528", "#c87c3a", "#f0b86a"], T.wood, 0.1);
    const FRV = M(["#2e140e", "#6a341a", "#9c5528", "#c87c3a", "#f0b86a"], T.woodv, 0.1);
    const BD = M(["#8a5c3c", "#c49462", "#e0b680", "#f4d6a2", "#fff0d0"], T.wood);
    const holes = [[13, 13], [55, 13], [13, 55], [55, 55]];
    part(() => {
      rr(5, 5, 58, 58, 6, FR, 0, 3);
      rr(5.8, 10, 4.4, 48, 0.5, FRV, -0.03, 1.2);
      rr(57.8, 10, 4.4, 48, 0.5, FRV, -0.08, 1.2);
      for (const [a, b] of [[5.6, 5.6], [62.4, 5.6], [5.6, 62.4], [62.4, 62.4]]) line(a, b, a < 34 ? 10 : 58, b < 34 ? 10 : 58, "#4a2418", 0);
      for (const [a, b] of [[34, 7.5], [34, 60.5], [7.8, 34], [60, 34]]) ell(a, b, 1.1, 1.1, GOLD);
      rr(10, 10, 48, 48, 1.5, BD, -0.02, 1.4);
      line(10, 10.4, 58, 10.4, "#8a5c3c", 0); line(10.4, 10, 10.4, 58, "#8a5c3c", 0);
      for (const d of [17, 18.6]) {
        line(17, d, 51, d, "#7a4a2a", 0); line(17, 68 - d, 51, 68 - d, "#7a4a2a", 0);
        line(d, 17, d, 51, "#7a4a2a", 0); line(68 - d, 17, 68 - d, 51, "#7a4a2a", 0);
      }
      for (const [x, y] of [[17.8, 17.8], [50.2, 17.8], [17.8, 50.2], [50.2, 50.2]]) { ell(x, y, 2, 2, M(RED)); ell(x, y, 0.8, 0.8, "#f4d6a2"); }
      ring(34, 34, 11.6, 11.6, 0.07, "#a3162a");
      ring(34, 34, 9.8, 9.8, 0.05, "#7a4a2a");
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        line(34 + sx * 13, 34 + sy * 13, 34 + sx * 21, 34 + sy * 21, "#7a4a2a", 0);
        ell(34 + sx * 13, 34 + sy * 13, 1, 1, "#a3162a");
      }
      for (const [x, y] of holes) {
        ell(x, y, 5.2, 5.2, "#4a2418"); ell(x + 0.3, y + 0.4, 4.4, 4.4, "#1c0c10"); ell(x + 0.8, y + 1, 3, 3, BLACK[0]);
        ring(x, y, 5.2, 5.2, 0.14, GOLD);
      }
    }, "board");
    function disc(x, y, r, ramp) {
      part(() => {
        ell(x, y + 1, r, r, ramp[0]);
        ell(x, y, r, r, ramp);
        if (r > 2.5) {
          ring(x, y, r - 0.9, r - 0.9, 0.2, ramp[1]);
          ell(x, y, r - 2, r - 2, ramp[2]);
          ell(x - 0.5, y - 0.6, (r - 2) * 0.45, (r - 2) * 0.35, ramp[3]);
        }
      });
    }
    const DARK = ["#141018", "#241e2e", "#3b3350", "#5a5074", "#9a90b4"];
    const scatter = Math.max(0, Math.min(1, (f - 13) / 17));
    const ease = 1 - (1 - scatter) * (1 - scatter);
    const men = [[34, 34, RED, 34, 45], [34, 27, WHITE, 55, 13], [40, 31, DARK, 45, 22], [40, 38, WHITE, 55, 55], [34, 41, DARK, 24, 47], [28, 38, WHITE, 13, 55], [28, 31, DARK, 13, 13]];
    men.forEach(([sx, sy, ramp, ex, ey]) => {
      const sunk = (ex === 13 || ex === 55) && (ey === 13 || ey === 55);
      if (f < 38) {
        let r = 3.6;
        if (sunk && scatter > 0.85) r = 3.6 * (1 - scatter) / 0.15;
        if (r >= 1) disc(sx + (ex - sx) * ease, sy + (ey - sy) * ease, r, ramp);
      } else {
        const k = Math.min(1, (f - 37) / 8);
        if (sunk) disc(sx, sy - (1 - k) * 2, 1.2 + 2.4 * k, ramp);
        else disc(ex + (sx - ex) * k, ey + (sy - ey) * k, 3.6, ramp);
      }
    });
    let qx = 34, qy = 51;
    if (f >= 4 && f < 10) qy = 51 + (f - 4) * 0.5;
    else if (f >= 10 && f < 14) qy = 54 - (f - 9) * 3.6;
    else if (f >= 14 && f < 34) { const k = (f - 14) / 20; qx = 34 + 9 * Math.sin(k * 2); qy = 39.6 + 5 * k; }
    else if (f >= 34) { const k = Math.min(1, (f - 34) / 12); qx = 34 + 9 * Math.sin(2) * (1 - k); qy = 44.6 + 6.4 * k; }
    disc(qx, qy, 5, BLUE);
    if (f >= 10 && f < 14) for (const d of [-2.5, 0, 2.5]) line(qx + d, qy + 6, qx + d, qy + 10, "#5db4ee", 0);
    if (f >= 13 && f < 19) { spark(34, 34, 7 - (f - 13), "#ffc930"); spark(23, 28, 2, "#ff9f38"); spark(46, 41, 2, "#ff9f38"); }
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
return karom_board_hi;
},
function(){
const kamishibai_stage_hi = (() => {
  // 紙芝居舞台　12fps・48コマ
  const VIEW = [34, 34.5, 2.2], SHIFT = 0;
  function scene(f, ph) {
    const WD = M(["#3c1c14", "#72391f", "#9c5528", "#c47a38", "#eeb466"], T.wood, 0.1);
    const WDV = M(["#3c1c14", "#72391f", "#9c5528", "#c47a38", "#eeb466"], T.woodv, 0.1);
    const BX = M(["#2e1618", "#5c2f23", "#85472c", "#ad6a3c", "#dca672"], T.wood);
    const SV = M(SILVER, T.metal, 0.3);
    part(() => {
      ring(34, 54, 12.8, 12.8, 0.2, BLACK);
      for (let i = 0; i < 40; i++) { const a = i * TAU / 40; line(34 + 11.6 * Math.cos(a), 54 + 11.6 * Math.sin(a), 34 + 12.6 * Math.cos(a), 54 + 12.6 * Math.sin(a), "#141018", 0); }
      ring(34, 54, 10.2, 10.2, 0.14, SV);
    }, "tire");
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + f * TAU / 6 / 48;
      line(34, 54, 34 + 8.8 * Math.cos(a), 54 + 8.8 * Math.sin(a), i % 2 ? "#6f7a9c" : "#cdd7e8", 0);
    }
    part(() => { ell(34, 54, 2.6, 2.6, GOLD); ell(34, 54, 0.9, 0.9, "#5c370a"); }, "hub");
    part(() => { line(13, 52, 55, 52, SV, 2); line(19, 52, 33, 55, RED, 2.4); line(14, 51.4, 54, 51.4, "#ffffff", 0); }, "rack");
    part(() => {
      rr(16, 41, 36, 11, 1.5, BX, 0, 2);
      line(17, 44.5, 51, 44.5, "#3a1d1c", 0); line(17, 45.3, 51, 45.3, "#dca672", 0);
      for (const x of [18, 48]) { rr(x, 41.5, 2.4, 10, 0.3, SV, -0.08, 0.8); px(x + 0.8, 43, "#363d5a", 2); px(x + 0.8, 49, "#363d5a", 2); }
      ell(34, 47, 2.6, 2.6, M(GOLD, null, 0.4)); line(34, 46.5, 34, 48.2, "#5c370a", 0);
    }, "box");
    for (const s of [-1, 1]) {
      const X = (x) => 34 + s * x;
      part(() => {
        poly([[X(19), 9], [X(29), 5], [X(29), 39], [X(19), 40]], WDV, -0.02, 1.6);
        const q = [[X(21), 12], [X(27), 10], [X(27), 34], [X(21), 36], [X(21), 12]];
        path(q, "#4a2418", 0); path(q.map(([x, y]) => [x + 0.6, y + 0.6]), "#eeb466", 0);
        ell(X(22), 24, 1.3, 1.3, M(GOLD, null, 0.4));
        for (const y of [12, 36]) rr(X(19) - (s < 0 ? 2.6 : 0), y - 1.5, 2.6, 2.4, 0.4, GOLD, 0, 0.8);
      }, "door" + s);
    }
    part(() => {
      rr(14, 8, 41, 33, 2, WD, 0, 2.6);
      line(15, 39.5, 54, 39.5, "#3c1c14", 0);
      for (const [x, y] of [[15.8, 9.8], [53.2, 9.8], [15.8, 39], [53.2, 39]]) ell(x, y, 0.8, 0.8, GOLD);
      rr(17, 11, 35, 27.5, 0.5, "#2e1618", 0, 0);
    }, "frame");
    part(() => {
      poly([[13, 9], [20, 4], [48, 4], [56, 9]], RED, 0.02, 1.8);
      for (let x = 18; x < 52; x += 4) line(x, 8.6, x + 1.5, 4.8, "#8a0e1e", 0);
      line(14, 8.6, 55, 8.6, "#ffd045", 0);
    }, "roof");
    part(() => { ell(34, 4, 3, 2.2, M(GOLD, null, 0.4)); }, "knob");
    function picture(k, dx) {
      const x0 = 18 + dx;
      raster(Math.max(18, x0), 12, Math.min(62, x0 + 33), 37.4, (x, y, X, Y) => {
        const i = x - x0, yy = y;
        if (i < 0 || i >= 33 || x < 18 || x > 62 || y < 12 || y >= 37.4) return 0;
        let c;
        if (i < 0.8 || i > 31.6 || yy < 12.8 || yy > 36.4) return C(i > 31.6 ? "#8a5c3c" : "#fff3d6");
        if (k === 0) {
          c = yy < 18 ? "#74c2f8" : yy < 22 ? "#8fd4ff" : yy < 27 ? "#b4e6ff" : "#d2f0ff";
          const sd = (i - 25) * (i - 25) + (yy - 18) * (yy - 18);
          if (sd <= 18) c = sd < 5 ? "#ffb060" : "#ff6a3c";
          else if (sd <= 27 && ((X + Y) & 1)) c = "#ffc090";
          const m = Math.abs(i - 12);
          if (yy >= 19 + m) c = yy < 23 + 1.2 * Math.abs((i * 0.7) % 2 - 1) ? (i < 12 ? "#ffffff" : "#d4e4f8") : (i < 12 ? "#4f86c4" : "#345c98");
          const hill = 31 + 1.2 * Math.sin(i / 2.6);
          if (yy > hill) c = yy > hill + 2.5 ? "#35883a" : ((X + Y * 3) % 7 === 0 ? "#8fd066" : "#4fae4a");
        } else {
          c = yy < 18 ? "#1f2258" : yy < 24 ? "#2c2f6e" : "#3d418c";
          const md = (i - 8) * (i - 8) + (yy - 19) * (yy - 19);
          if (md <= 30) c = md < 16 ? "#fff6a8" : "#ffe466";
          if (HS[ti(X - Math.round(dx * Z), Y)] > 0.985 && yy < 27 && md > 45) c = "#ffffff";
          const hill = 30 - 2 * Math.sin(i / 6);
          if (yy > hill) c = yy > hill + 3 ? "#155a42" : "#1f7a58";
          const bx = i - 22, by = yy - 27;
          if (bx * bx / 30 + by * by / 18 <= 1 || (bx + 4) * (bx + 4) + (by + 5) * (by + 5) <= 9 || (Math.abs(bx + 3) <= 0.9 && by < -6 && by > -13) || (Math.abs(bx + 7) <= 0.9 && by < -6 && by > -12)) c = by > 2 ? "#cdd7e8" : "#ffffff";
          if ((Math.abs(bx + 3) <= 0.35 && by < -7 && by > -12) || (Math.abs(bx + 7) <= 0.35 && by < -7 && by > -11)) c = "#ffa9c4";
          if ((bx + 5) * (bx + 5) + (by + 5) * (by + 5) <= 0.7) c = "#d02c38";
        }
        return C(c);
      });
    }
    const cur = f < 24 ? 0 : 1, lt = f % 24;
    part(() => {
      if (lt < 14) picture(cur, 0);
      else {
        const k = (lt - 13) / 11;
        picture(1 - cur, 0);
        picture(cur, k * k * 44);
      }
    });
    if (lt < 6) { spark(9, 46, lt < 2 || lt > 3 ? 1.2 : 3, "#ffc930"); spark(60, 46, 2, "#ff9f38"); }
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
return kamishibai_stage_hi;
},
function(){
const yogurt_maker_hi = (() => {
  // ヨーグルトメーカー　12fps・48コマ
  const VIEW = [34.5, 33, 2.3], SHIFT = 0;
  function scene(f, ph) {
    const GLASS = M(["#6a92b8", "#9fc4de", "#bfdcef", "#dcf0fa", "#ffffff"]);
    const BODY = M(["#7c86ac", "#b8c2da", "#dbe2f0", "#f4f7fd", "#ffffff"], T.grain, 0.2);
    const SV = M(SILVER, T.metal, 0.3);
    const WDS = M(WOOD, T.woodv, 0.2);
    part(() => {
      ell(34, 22, 18, 17, GLASS, 0.02);
      rr(16, 22, 36.6, 17, 0.5, GLASS, -0.02, 3);
      ell(34, 22, 15.5, 14.5, "#cfe8f6");
      rr(18.5, 22, 31.6, 16, 0.5, "#cfe8f6");
      rr(17, 29, 2, 9, 0.6, "#9fc4de"); rr(48.6, 23, 3, 15, 1, "#9fc4de");
    }, "dome");
    part(() => ell(34, 5, 6, 3, BODY), "knob");
    const puff = Math.max(0, Math.sin(ph * 2));
    part(() => {
      cap(39.6, 27, 46, 11, 1.4, 1.5, WDS);
      ell(46.2, 11, 3.1, 4.2, WDS); ell(46, 11.2, 1.7, 2.7, "#72391f");
      ell(46.4, 11.8, 1.3, 2, "#9c5528");
    }, "spoon");
    part(() => {
      cyl(23, 22, 22, 17, ["#9aa4c4", "#c9d1e6", "#e8edf8", "#ffffff", "#ffffff"]);
    }, "jar");
    part(() => {
      ell(34, 21, 11, 4, GLASS);
      ell(34, 21, 9.2, 2.9, "#f0e4c8");
      ell(34, 21.3, 8.6, 2.5, "#fff9ea");
      ell(32, 21 - puff, 4 + puff * 2, 1.4 + puff * 1.6, ["#d8cba8", "#f0e6cc", "#fff9ea", "#ffffff", "#ffffff"]);
    });
    part(() => {
      rr(23, 27, 22, 6.4, 0.6, M(["#2a6c9c", "#4d8fcc", "#7fc4ee", "#b4e6ff", "#e0f6ff"], T.cloth), 0, 1.2);
      ell(34, 30.2, 2.6, 2.6, WHITE); ell(34, 30.2, 1.1, 1.1, "#5db4ee");
      line(25, 29, 29, 29, "#ffffff", 0); line(39, 31.4, 43, 31.4, "#ffffff", 0);
    }, "label");
    const b = (f % 16) / 16;
    if (b < 0.7) {
      const bx = f < 16 ? 37 : f < 32 ? 30 : 35;
      part(() => ell(bx, 21 - b * 2, 1 + b * 2, 1 + b, "#ffffff"));
      px(bx - 1, 20 - b * 2, "#b8c2da", 2);
    }
    cap(20.5, 13, 19.2, 26, 0.5, 0.9, "#ffffff"); line(23, 9, 27, 7.6, "#ffffff", 0);
    cap(49.4, 16, 50.4, 22, 0.55, 0.3, "#ffffff"); line(50.6, 25, 50.8, 29, "#ffffff", 0);
    part(() => {
      cyl(13, 38, 43, 20, BODY);
      ell(34.5, 57, 21.5, 5, BODY, -0.2);
      cyl(13, 54, 43, 3, BODY, -0.14);
      line(14, 54, 55, 54, "#8d98ba", 0);
      for (let x = 17; x <= 21; x += 2) line(x, 43, x, 51, "#b8c2da", 0);
    }, "body");
    part(() => { cyl(12, 36, 45, 5, SV); line(13, 36.4, 56, 36.4, "#ffffff", 0); }, "rim");
    part(() => {
      rr(24, 45, 21, 10, 2, M(["#1c2038", "#343a58", "#4d5578", "#6a739a", "#9aa4c4"]), 0, 1.6);
    }, "panel");
    const on = f % 12 < 7;
    part(() => {
      ell(30, 49.5, 2.7, 2.7, on ? M(["#a04810", "#e07020", "#ff9f38", "#ffd045", "#fff2a0"], null, 0.3) : M(["#3a2014", "#5a3018", "#8a4a20", "#a86028", "#c48848"], null, 0.3));
    });
    if (on) { mote(29.2, 48.7, 1, "#fff2a0"); if (f % 12 > 1) spark(30, 49.5, 4, "#ffb040", "#ffe466"); }
    for (let k = 0; k < 3; k++) {
      const lit1 = k <= Math.floor(f / 16);
      rr(36 + k * 2.8, 48, 2, 3.2, 0.4, lit1 ? "#4ce080" : "#232840");
      if (lit1) line(36.3 + k * 2.8, 48.5, 37.2 + k * 2.8, 48.5, "#c8ffd8", 0);
    }
    part(() => { rr(17, 61.6, 8, 2.6, 1, BLACK); rr(44, 61.6, 8, 2.6, 1, BLACK); }, "feet");
    if (f % 24 < 12) spark(10, 17, f % 24 < 4 || f % 24 > 8 ? 1.2 : 2.2, "#ffc930");
    if ((f + 12) % 24 < 12) spark(59, 30, 2, "#66b8ee");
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
return yogurt_maker_hi;
},
function(){
const foot_warmer_hi = (() => {
  // 足温器　12fps・48コマ
  const VIEW = [35, 35, 2.35], SHIFT = 0;
  function scene(f, ph) {
    const FLUF = M(["#32180f", "#6e3f2a", "#96592f", "#c28048", "#ecb478"], T.fur);
    const TOP = M(["#72421f", "#a96a3a", "#c4854a", "#e6aa6c", "#fccc92"], T.fur);
    const RIM = M(["#704630", "#b58357", "#d9ab78", "#f6d6a4", "#fff4dc"], T.fur);
    const pulse = (Math.sin(ph * 2) + 1) / 2;
    part(() => {
      path([[57, 54], [63, 56], [62, 62], [50, 63]], BLACK[2], 1.8);
      path([[57, 53.6], [63, 55.6], [62, 61]], "#8a82a4", 0);
    }, "cord");
    part(() => {
      ell(34, 34, 25, 10, FLUF);
      poly([[9, 34], [59, 34], [61, 54], [56, 61], [12, 61], [7, 54]], FLUF, 0.02, 5);
      ell(12, 55, 6, 7, FLUF); ell(56, 55, 6, 7, FLUF);
      for (let i = 0; i <= 22; i++) {
        const a = Math.PI + i * Math.PI / 22, x = 34 + 24 * Math.cos(a), y = 34 + 9 * Math.sin(a);
        cap(x, y, x + Math.cos(a) * 1.8 + 0.5, y + Math.sin(a) * 1.8 + 0.3, 1.2, 0.2, FLUF);
      }
      ell(34, 33, 22, 7, TOP);
      for (let i = 0; i < 90; i++) {
        const x = 10 + (i * 23) % 49 + (i % 3) * 0.3, y = 36 + (i * 11) % 23;
        line(x, y, x + 0.5, y + 1.3, i % 2 ? "#ecb478" : "#6e3f2a", 0);
      }
      path(bez([14, 33], [34, 22], [54, 33], 16), "#72421f", 0);
      for (let x = 17; x < 52; x += 2.4) line(x, 30 - Math.sin((x - 14) / 40 * Math.PI) * 2, x + 0.8, 30 - Math.sin((x - 14) / 40 * Math.PI) * 2, "#fccc92", 0);
    }, "body");
    for (const cx of [21, 47]) {
      part(() => {
        ell(cx, 49, 11.5, 9.5, RIM);
        for (let i = 0; i < 26; i++) {
          const a = i * TAU / 26;
          cap(cx + 10.4 * Math.cos(a), 49 + 8.5 * Math.sin(a), cx + 12 * Math.cos(a + 0.08), 49 + 10 * Math.sin(a + 0.08), 1, 0.25, RIM);
        }
      }, "rim" + cx);
      part(() => {
        ell(cx, 49.5, 8.5, 6.8, "#3e140c");
        ell(cx, 50, 8, 6.2, "#5a2014");
        ell(cx, 50.5, 7.5, 5.4, "#9c3414");
        ell(cx, 51, 6.6, 4.6, "#c8481c");
        ell(cx, 51.5, 5.6 + pulse, 3.8 + pulse * 0.6, "#f57a1e");
        ell(cx, 52.5, 3.6 + pulse * 1.4, 2.4 + pulse, "#ffb030");
        ell(cx, 53.5, 1.8 + pulse * 1.6, 1.1 + pulse * 0.6, "#ffe466");
        ell(cx, 54, 0.7 + pulse, 0.5 + pulse * 0.3, "#fff6bc");
      });
    }
    part(() => { rr(30, 37.4, 8, 5.4, 2.4, WHITE, 0, 1.6); }, "knob");
    px(32, 39.3, "#ff9f38", 2); px(33.5, 39.3, "#ff9f38", 2); px(35, 39.3, pulse > 0.5 ? "#ffe466" : "#c25216", 2);
    [[18, 0], [34, 5], [50, 10]].forEach(([x, o]) => {
      for (let j = 0; j < 44; j++) {
        const i = j / Z, m = (((i + o - f + 96) % 16) + 16) % 16;
        if (m > 11) continue;
        const qx = x + 2.4 * Math.sin((i - f) * TAU / 12), qy = 25 - i;
        if (qy < 4) continue;
        const X = Math.round(PX(qx)), Y = Math.round(PY(qy)), thin = m < 2 || m > 9;
        put(X, Y, C("#ff9f38")); put(X + 1, Y, C("#e85a20"));
        if (!thin) { put(X - 1, Y, C("#ffd070")); put(X + 2, Y, C("#c24414")); }
      }
    });
    steam(26, 23, 15, f, 3); steam(42, 23, 17, f, 11);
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
return foot_warmer_hi;
},
function(){
const chocolate_fountain_hi = (() => {
  // チョコレートファウンテン　12fps・48コマ
  const VIEW = [34, 34, 2.35], SHIFT = 0;
  function scene(f, ph) {
    const CHOC = ["#2e130e", "#4c2114", "#62301a", "#72351c", "#8a4622", "#9b5128", "#b86c38", "#d18a52", "#f2b880"].map(C);
    const SV = M(SILVER, T.metal, 0.35);
    function fall(y0, y1, w0, w1) {
      part(() => {
        raster(34 - w1 - 0.5, y0, 34 + w1 + 0.5, y1 + 1.5, (x, y) => {
          const i = x - (34 - w1), lane = Math.floor(i / 4), q = (((i % 4) + 4) % 4), u = (x - 34) / w1;
          const end = y1 - Math.abs(q - 2) * 1.1 - (lane % 2) + Math.sin(f * TAU / 16 + lane * 2);
          if (y > end || y < y0) return 0;
          if (Math.abs(x - 34) > w0 + (w1 - w0) * Math.sqrt(Math.max(0, y - y0) / (y1 - y0))) return 0;
          const m = (((y - f + lane * 5) % 16) + 16) % 16;
          let c = q < 0.8 ? 1 : q < 1.4 ? 4 : q < 2.4 ? 5 : q < 3.2 ? 3 : 2;
          if (u > 0.55) c -= 2; else if (u < -0.5) c++;
          if (q >= 1 && q < 2 && m < 5) c = m > 1 && m < 3.5 && u < 0.3 ? 8 : 7;
          if (q >= 2.4 && q < 3 && m < 3) c = 6;
          return CHOC[Math.max(0, Math.min(8, c))];
        });
      });
    }
    function tray(y, rx) {
      part(() => {
        ell(34, y + 1.8, rx, 3.1, SV, -0.2);
        ell(34, y, rx, 3.1, SV, 0.06);
        ell(34, y - 0.4, rx - 2.6, 1.9, "#4c2114");
        ell(34, y - 0.2, rx - 3.4, 1.5, "#9b5128");
        line(34 - rx + 5, y - 0.6, 34 - rx + 12, y - 1.2, "#f2b880", 0);
        line(34 - rx + 2, y + 2, 34 - rx + 8, y + 3.2, "#ffffff", 0);
      }, "tray" + rx);
    }
    part(() => {
      poly([[12, 51], [56, 51], [50, 62], [18, 62]], SV, 0, 3);
      line(30, 57, 38, 57, "#ffffff", 0); ell(34, 57, 1.6, 1.6, M(GOLD, null, 0.4));
      line(19, 60.4, 49, 60.4, "#363d5a", 0);
    }, "base");
    part(() => { ell(34, 51, 23, 4.6, SV); ell(34, 51, 20.4, 3.2, "#4c2114"); ell(34, 51.3, 19, 2.7, "#72351c"); }, "pool");
    part(() => cyl(31, 12, 6, 38, SV), "pole");
    fall(42, 51, 14, 16);
    tray(40, 18);
    fall(30, 38, 9, 11);
    tray(27, 13);
    fall(15, 25, 4.5, 6.5);
    part(() => { ell(34, 13, 6, 3.5, M(["#2e130e", "#4c2114", "#72351c", "#9b5128", "#d18a52"], null, 0.6)); ell(32, 11.8, 1.6, 0.7, "#f2b880"); }, "cap");
    part(() => ell(34, 8, 2.5, 3, SV), "tip");
    for (let i = 0; i < 4; i++) {
      const x = 22 + i * 8, t = ((f + i * 5) % 16) / 16;
      ring(x, 51.4 + (i % 2), 1.2 + t * 3.4, 0.7 + t * 1.1, 0.4, t < 0.5 ? "#d18a52" : "#9b5128");
    }
    for (const s of [-1, 1]) {
      const bob = Math.sin(ph * 2 + s);
      const X = (x) => 34 + s * x;
      part(() => {
        line(X(19), 34 + bob, X(29), 10 + bob, M(TAN, T.woodv), 1.6);
        ell(X(29), 10 + bob, 1.2, 1.2, TAN);
      });
      part(() => {
        const R = M(RED, T.grain, 0.5);
        poly([[X(16.8), 28 + bob], [X(19), 25.6 + bob], [X(23), 25 + bob], [X(26.6), 26.4 + bob], [X(28), 29.6 + bob], [X(25.6), 35 + bob], [X(21), 39.6 + bob], [X(18.4), 39 + bob], [X(17), 35 + bob]], R, 0.02, 4);
        for (const [dx, dy] of [[21, 29], [24.4, 30.6], [21.8, 32.6], [19, 30.8], [25.4, 28.4], [23, 35], [19.6, 34]]) {
          px(X(dx), dy + bob, "#ffe466", 1); px(X(dx), dy + 0.45 + bob, "#8a0e1e", 1);
        }
        if (s > 0) {
          poly([[X(16), 34 + bob], [X(18.4), 33.2 + bob], [X(20), 34.4 + bob], [X(22.4), 33 + bob], [X(25.6), 35.2 + bob], [X(21), 40.4 + bob], [X(17.6), 39 + bob]], M(["#2e130e", "#4c2114", "#72351c", "#9b5128", "#d18a52"]), 0, 2.4);
          line(X(18), 35.4 + bob, X(20.4), 36 + bob, "#f2b880", 0);
        }
      });
      part(() => {
        poly([[X(19), 27.4 + bob], [X(21), 25 + bob], [X(23), 22 + bob], [X(24), 25 + bob], [X(29), 24 + bob], [X(26.4), 27 + bob], [X(27), 29.6 + bob], [X(24), 27.4 + bob], [X(21), 28.6 + bob]], GREEN, 0, 1.2);
      });
    }
    if (f % 24 < 8) spark(21, 9, f % 24 < 3 ? 2 : 3, "#ffc930");
    if ((f + 12) % 24 < 8) spark(46, 16, 2, "#ffc930");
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
return chocolate_fountain_hi;
},
function(){
const lemon_sour_hi = (() => {
  // レモンサワー　12fps・48コマ
  const VIEW = [33, 33.5, 2.35], SHIFT = 0;
  function scene(f, ph) {
    const GL = M(["#4c7098", "#86aed0", "#bcdcf0", "#e2f4fd", "#ffffff"]);
    part(() => {
      const h = [[45, 22], [52, 22], [57, 23], [60, 29], [60, 42], [56, 49], [51, 51], [45, 51]];
      path(h, GL, 6);
      path([[46, 20.6], [57, 21.4], [61, 28]], "#ffffff", 0);
      path([[59.4, 30], [59.4, 42], [56, 47.6]], "#6c92b8", 0);
      path([[47, 24.4], [55, 25], [57.6, 30], [57.6, 41], [54.6, 47], [47, 48.6]], "#e2f4fd", 0);
    }, "handle");
    part(() => {
      cyl(9, 14, 40, 45, GL);
      ell(29, 58, 20, 5, GL, -0.08);
    }, "glass");
    const L = ["#fdf6bc", "#fffbd8", "#fcf3b0", "#f8ec9c", "#efdc80", "#e0c864"].map(C);
    part(() => {
      raster(13, 19, 45, 56, (x, y, X, Y) => {
        const u = (x - 13) / 31, w = Math.sin(x / 4 + ph * 2) * 0.8;
        if (x > 45 || y > 56 || y < 20 + w) return 0;
        if (y < 21.4 + w) return C(y < 20.6 + w ? "#ffffff" : "#fffbd8");
        let i = u < 0.1 ? 0 : u < 0.28 ? 1 : u < 0.55 ? 2 : u < 0.76 ? 3 : u < 0.9 ? 4 : 5;
        if (y > 46 && ((X + Y) & 1) && y > 46 + (X * 7 % 9)) i = Math.min(5, i + 1);
        return L[i];
      });
    });
    function slice(cx, cy, a) {
      part(() => {
        ell(cx, cy, 9, 9, M(["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"], T.stone));
        ell(cx, cy, 7.6, 7.6, "#fffbe0");
        ell(cx, cy, 6.2, 6.2, "#ffe466");
        for (let k = 0; k < 7; k++) {
          const t = a + k * TAU / 7;
          for (let j = -1; j <= 1; j++) line(cx + 2 * Math.cos(t + j * 0.2), cy + 2 * Math.sin(t + j * 0.2), cx + 5 * Math.cos(t + j * 0.28), cy + 5 * Math.sin(t + j * 0.28), j ? "#fff6a0" : "#ffd838", 0);
          line(cx, cy, cx + 6 * Math.cos(t + TAU / 14), cy + 6 * Math.sin(t + TAU / 14), "#fffbe0", 0.8);
        }
        ell(cx, cy, 1.3, 1.3, "#ffffff");
        mote(cx - 4, cy - 4, 1, "#ffffff");
      });
    }
    slice(23, 46, ph / 3);
    slice(36, 30, -ph / 3 + 0.5);
    function ice(cx, cy, s, a) {
      const p = [[-s, -s + 1], [-s + 1, -s], [s - 1, -s], [s, -s + 1], [s, s - 1], [s - 1, s], [-s + 1, s], [-s, s - 1]].map(([x, y]) => rot(cx + x, cy + y, cx, cy, a));
      part(() => {
        poly(p, M(["#78aed4", "#aed8f0", "#cdeafa", "#e8f7ff", "#ffffff"]), 0, 2.6);
        path([p[6], p[7], p[0], p[1], p[2]], "#ffffff", 0);
        const q = rot(cx - s * 0.4, cy + s * 0.4, cx, cy, a), r2 = rot(cx + s * 0.4, cy - s * 0.4, cx, cy, a);
        line(q[0], q[1], r2[0], r2[1], "#ffffff", 0);
      });
    }
    ice(22, 27 + Math.sin(ph), 5.6, 0.25 + 0.3 * Math.sin(ph));
    ice(37, 45 + Math.sin(ph + 2), 5.6, -0.35 + 0.3 * Math.sin(ph + 2));
    for (let i = 0; i < 26; i++) {
      const x = 15 + (i * 11) % 29 + 0.8 * Math.sin(ph * 4 + i);
      const y = 54 - ((i * 7 + f * (i % 2 ? 33 : 66) / 48) % 33);
      mote(x, y, i % 5 === 0 ? 2 : i % 2 ? 1 : 0, "#ffffff", i % 5 === 0 ? "#d8c458" : null);
    }
    cap(11.6, 19, 11.6, 50, 0.8, 0.8, "#ffffff"); line(14, 40, 14, 54, "#ffffff", 0);
    line(45.6, 26, 45.6, 52, "#bcdcf0", 0);
    part(() => {
      ring(29, 14, 21, 4.6, 0.2, GL, 0.05);
      ell(29, 14, 17.6, 2.8, "#86aed0");
      ell(29, 14.6, 16, 2.2, "#fffbd8");
      line(12, 15, 20, 17, "#ffffff", 0);
    }, "rim");
    part(() => {
      ell(42, 11, 8, 8, M(["#a06a12", "#d89a1c", "#ffc930", "#ffe466", "#fff8b8"], T.stone));
      ell(42, 11, 6.6, 6.6, "#fffbe0");
      ell(42, 11, 5.6, 5.6, "#fff3a0");
      for (let k = 0; k < 7; k++) {
        const t = k * TAU / 7 + 0.3;
        line(42, 11, 42 + 5.6 * Math.cos(t), 11 + 5.6 * Math.sin(t), "#ffffff", 0.7);
        line(42 + 2 * Math.cos(t + 0.45), 11 + 2 * Math.sin(t + 0.45), 42 + 4.4 * Math.cos(t + 0.45), 11 + 4.4 * Math.sin(t + 0.45), "#ffe466", 0);
      }
    }, "deco");
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 24;
      if (t < 12) mote(17 + i * 6, 10 - t / 2, t < 7 ? 2 : 1, "#b4e6ff", "#3484d4");
    }
    if (f % 24 < 10) spark(7, 10, f % 24 < 3 || f % 24 > 6 ? 1.2 : 3, "#ffc930");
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
return lemon_sour_hi;
}
]);
