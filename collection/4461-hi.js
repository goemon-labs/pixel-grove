window.pixelBatch("4461-hi",[
function(){
const sahlep_drink_hi = (() => {
  // サーレップ　12fps・48コマ
  const VIEW = [33, 33, 2.32], SHIFT = 0;
  function scene(f, ph) {
    const CER = M(["#5a1a30", "#a93c4c", "#d35a5e", "#f08c7e", "#ffc8b4"], T.grain, 0.45);
    const GD = M(GOLD, T.metal, 0.4);
    const PL = M(WHITE, T.grain, 0.3);
    const open = (1 - Math.cos(ph + 2.2)) / 2;
    part(() => {
      ell(32, 57, 27, 6, PL, -0.06);
      ring(32, 57, 26, 5.4, 0.08, "#d99f26");
      ell(32, 56, 22, 3.6, PL, -0.14);
      ell(32, 56.6, 20, 2.8, PL, 0);
    }, "saucer");
    part(() => {
      path([[48, 40], [53, 39.6], [56, 40], [57, 46], [52, 51], [45, 52]], CER, 4);
      path([[49, 39], [55, 38.8], [57, 41]], "#ffc8b4", 0);
      path([[48, 41.6], [54, 41.6], [55, 45.6], [51, 49.4], [46, 50]], "#7d2a3c", 0);
    }, "handle");
    part(() => {
      poly([[14, 35], [50, 35], [49, 43], [47, 49], [44, 54], [41, 57], [23, 57], [20, 54], [17, 49], [15, 43]], CER, 0.02, 7);
      cap(19, 40, 21.4, 50, 0.9, 0.5, "#ffc8b4");
      for (const y of [41, 52]) {
        const x0 = y === 41 ? 15 : 19, x1 = y === 41 ? 49 : 45;
        path(bez([x0, y - 0.6], [32, y + 1.8], [x1, y - 0.6], 14), "#ffd045", 0);
        path(bez([x0, y + 0.1], [32, y + 2.5], [x1, y + 0.1], 14), "#a86f16", 0);
      }
      for (let k = 0; k < 4; k++) {
        const x = 20 + k * 8;
        for (let p = 0; p < 4; p++) ell(x + 1.4 * Math.cos(p * TAU / 4), 46.6 + 1.4 * Math.sin(p * TAU / 4), 1.1, 1.1, GD);
        ell(x, 46.6, 0.7, 0.7, "#fff6ba");
        px(x + 4, 46.4, "#ffe9a0", 2); px(x + 4, 44.4, "#d99f26", 1); px(x + 4, 48.6, "#d99f26", 1);
      }
    }, "cup");
    part(() => {
      ell(32, 35, 19, 6.5, GD);
      ell(32, 35, 16.8, 5, "#d9c49c");
      ell(32, 35.4, 16.4, 4.6, "#fff5e2");
      ell(32, 36, 14, 3.4, "#fffaf0");
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6;
        path(bez([32, 35], [32 + 6 * Math.cos(a + 0.5), 35 + 2 * Math.sin(a + 0.5)], [32 + 11 * Math.cos(a), 35 + 3.2 * Math.sin(a)], 8), "#b86a30", 0);
      }
      for (let i = 0; i < 70; i++) {
        const a = i * 2.39, r = 2 + (i * 7) % 12;
        px(32 + r * Math.cos(a), 35 + r * 0.29 * Math.sin(a), i % 3 ? "#d29560" : "#a85a28", 1);
      }
      for (let i = 0; i < 13; i++) { const a = i * TAU / 13; px(32 + 13.4 * Math.cos(a), 35 + 3.8 * Math.sin(a), "#b86a30", 2); }
      ell(32, 35, 2.4, 1.2, "#8a4a20");
    }, "milk");
    steam(24, 30, 8 + Math.round(open * 17), f, 0, 2);
    steam(33, 31, 9 + Math.round(open * 19), f, 7, 3);
    steam(41, 30, 7 + Math.round(open * 15), f, 12, 2);
    const ly = 30 - open * 17, la = -open * 0.42, lx = 32 + open * 5;
    const L = (x, y) => rot(lx + x, ly + y, lx, ly, la);
    const BR = M(["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff2a0"], T.grain, 0.5);
    part(() => {
      poly([L(-19, 3), L(-17, -1), L(-12, -5), L(-4, -7), L(4, -7), L(12, -5), L(17, -1), L(19, 3), L(12, 5), L(0, 6), L(-12, 5)], BR, 0, 6);
      path([L(-16, 1), L(-8, 3), L(0, 4), L(8, 3), L(16, 1)], "#8a5612", 0);
      path([L(-16, 2), L(-8, 4), L(0, 5), L(8, 4), L(16, 2)], "#fff2a0", 0);
      path([L(-14, -1), L(-9, -4), L(-3, -5.4)], "#fff6ba", 1);
      for (let x = -12; x <= 12; x += 4) { const p = L(x, 1.4 - Math.abs(x) * 0.08); px(p[0], p[1], "#8a5612", 2); }
    });
    part(() => {
      const k = L(0, -9), j = L(0, -7);
      ell(j[0], j[1], 2.4, 1.4, BR);
      ell(k[0], k[1], 3.5, 3, BR);
      mote(k[0] - 1, k[1] - 1, 1, "#ffffff");
    });
    if (open > 0.7) { spark(9, 19, f % 4 < 2 ? 2 : 3, "#ffc930"); spark(57, 30, 2, "#ffc930"); }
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
return sahlep_drink_hi;
},
function(){
const aojiru_hi = (() => {
  // 青汁　12fps・48コマ
  const VIEW = [33, 34, 2.32], SHIFT = 0;
  function scene(f, ph) {
    const GL = M(["#4c7098", "#86aed0", "#bcdcf0", "#e2f4fd", "#ffffff"]);
    const KALE = M(["#082822", "#1c5a38", "#2e8040", "#4fa748", "#a0dc70"], T.stone);
    const sw = Math.sin(ph) * 0.09;
    part(() => {
      const P = (x, y) => rot(x, y, 24, 58, sw - 0.12);
      const base = [[22, 56], [14, 49], [6, 46], [9, 40], [4, 34], [11, 30], [7, 22], [15, 20], [15, 11], [23, 12], [27, 5], [33, 11], [40, 9], [39, 18], [46, 22], [40, 28], [43, 36], [35, 40], [34, 49], [27, 56]];
      const ruffle = [];
      for (let i = 0; i < base.length; i++) {
        const a = base[i], b = base[(i + 1) % base.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        ruffle.push(P(a[0], a[1]));
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
        ruffle.push(P(mx + dy / l * 1.3, my - dx / l * 1.3));
      }
      poly(ruffle, KALE, 0, 3);
      const rib = bez(P(25, 60), P(20, 34), P(27, 10), 16);
      for (const [x, y, k] of [[10, 25, 34], [13, 37, 46], [9, 45, 52], [32, 13, 27], [42, 23, 37], [40, 36, 48], [19, 15, 29], [6, 34, 43]]) {
        const a = P(x, y), b = P(23.5, k);
        path(bez(b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2], a, 8), "#a4dc78", 0);
        path(bez([b[0], b[1] + 0.8], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2.8], [a[0], a[1] + 0.8], 8), "#174c34", 0);
      }
      path(rib, "#c6ee9a", 1.6);
      path(rib.map(([x, y]) => [x + 0.9, y]), "#6cb050", 0);
    });
    part(() => { poly([[24, 18], [52, 18], [50, 58], [48, 62], [28, 62], [26, 58]], GL, 0, 3); }, "glass");
    const J = ["#3f9e44", "#2e8a3c", "#287838", "#236e34", "#1d5e30", "#17522c"].map(C);
    part(() => {
      raster(27, 23, 50, 57, (x, y, X, Y) => {
        const top = 27 + 2 * Math.sin(ph * 2) * (x - 38) / 11 + Math.sin(x / 3 + ph * 2) * 0.7;
        if (y < top || y > 56 || x < 27 || x > 49.6) return 0;
        if (y < top + 0.6) return C("#d0f498");
        if (y < top + 2) return C("#9ad862");
        const u = (x - 27) / 22;
        let i = u < 0.12 ? 1 : u < 0.28 ? 0 : u < 0.45 ? 2 : u < 0.72 ? 3 : u < 0.88 ? 4 : 5;
        const h = HS[ti(X, Y)];
        if (h > 0.86) i = Math.max(0, i - 1); else if (h < 0.1) i = Math.min(5, i + 1);
        return J[i];
      });
    });
    for (let i = 0; i < 11; i++) { const y = 54 - ((i * 9 + f * 24 / 48) % 24); mote(31 + (i * 7) % 16, y, i % 3 === 0 ? 1 : 0, "#9ad862"); }
    cap(29.2, 21, 30, 52, 0.8, 0.8, "#ffffff"); line(31.6, 44, 32, 55, "#bcf0b0", 0);
    line(48, 22, 47, 42, "#e2f4fd", 0);
    part(() => {
      ring(38, 18, 14.5, 3.6, 0.3, GL, 0.05);
      ell(38, 18, 11.8, 2, "#86aed0");
    }, "rim");
    part(() => { rr(28, 58.6, 21, 2.6, 1, GL, 0.1, 1); line(30, 59.4, 46, 59.4, "#ffffff", 0); }, "base");
    part(() => {
      poly([[48, 40], [61, 43], [58, 62], [44, 59]], M(["#6c8a3a", "#a8c466", "#d4e89a", "#eef8c4", "#fdffe8"], T.paper), 0.02, 2);
      line(48, 43, 60, 46, "#6f8c3c", 0); line(47.6, 44.4, 59.6, 47.4, "#fbffe4", 0);
      for (let i = 0; i < 9; i++) line(48.6 + i * 1.3, 40.6 + i * 0.3, 48.4 + i * 1.3, 42.2 + i * 0.3, "#6f8c3c", 0);
    }, "pack");
    part(() => {
      poly([[47, 53], [50, 48], [56, 48], [55, 54], [51, 56]], GREEN, 0.02, 2);
      line(48, 55, 55, 49, "#c4ee8a", 0);
      for (const d of [0, 2.4]) { line(50 + d, 53 - d, 49.6 + d, 50.4 - d * 0.6, "#c4ee8a", 0); line(50 + d, 53 - d, 52.8 + d * 0.6, 53.4 - d, "#c4ee8a", 0); }
    }, "leaf");
    if (f % 24 < 12) spark(55, 13, f % 24 < 4 || f % 24 > 8 ? 1.2 : 3, "#66c255");
    if ((f + 12) % 24 < 8) spark(58, 30, 2, "#66c255");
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
return aojiru_hi;
},
function(){
const hibiscus_tea_hi = (() => {
  // ハイビスカスティー　12fps・48コマ
  const VIEW = [33, 34, 2.34], SHIFT = 0;
  function scene(f, ph) {
    const GL = M(["#4c7098", "#86aed0", "#bcdcf0", "#e2f4fd", "#ffffff"]);
    const RUBY = M(["#42041a", "#8a0e2e", "#c0163c", "#ec3450", "#ff8a84"], T.grain, 0.3);
    const SV = M(SILVER, T.metal, 0.4);
    const HONEY = M(["#8a500c", "#d08a14", "#ffb820", "#ffd850", "#fff6b0"], null, 0.6);
    part(() => {
      path([[44, 34], [50, 33], [55, 33], [59, 39], [57, 47], [50, 52], [42, 53]], GL, 5);
      path([[45, 31.6], [55, 31.4], [59, 36]], "#ffffff", 0);
      path([[45, 35.8], [54, 36], [56.4, 39.6], [55, 45.6], [49.6, 49.8], [43, 50.6]], "#e2f4fd", 0);
    }, "handle");
    part(() => {
      poly([[9, 29], [48, 29], [47.4, 38], [46, 45], [41, 55], [35, 58], [22, 58], [15, 55], [11, 45], [9.6, 38]], GL, 0, 4);
    }, "cup");
    const R = ["#4c0418", "#6e0824", "#8a0e2e", "#a81236", "#c0163c", "#d82246", "#ec3450", "#ff5c66"].map(C);
    part(() => {
      raster(11, 32, 46, 55, (x, y, X, Y) => {
        if (y < 32 || y > 54.6) return 0;
        const hw = y < 44 ? 16.8 : 16.8 - (y - 44) * (y - 44) / 13;
        if (Math.abs(x - 28.5) > hw) return 0;
        const u = (x - 28.5) / 17;
        let k = u < -0.78 ? 6 : u < -0.5 ? 5 : u < 0.1 ? 4 : u < 0.5 ? 3 : u < 0.78 ? 2 : 1;
        const w = Math.sin(x / 3.2 + y / 4 - ph * 2) + Math.sin(x / 5 - y / 3 + ph);
        if (w > 1.2) k += w > 1.7 ? 2 : 1; else if (w < -1.3) k--;
        if (y > 50 && ((X + Y) & 1)) k--;
        return R[Math.max(0, Math.min(7, k))];
      });
    });
    part(() => {
      ring(28.5, 30, 20, 4.6, 0.3, GL, 0.05);
      ell(28.5, 30.4, 17.2, 2.8, RUBY);
      ell(24, 30, 8, 1.2, "#ff6a70");
      line(20, 29.6, 26, 29.4, "#ffc0bc", 0);
    }, "rim");
    cap(13.6, 37, 15.4, 49, 0.8, 0.6, "#ffffff"); line(17, 52, 21, 54.6, "#ffffff", 0);
    function flower(x, y, r, a) {
      part(() => {
        for (let k = 0; k < 5; k++) {
          const t = a + k * TAU / 5, ex = x + r * 0.65 * Math.cos(t), ey = y + r * 0.55 * Math.sin(t);
          ell(ex, ey, r * 0.62, r * 0.55, RUBY, 0.02);
          line(x, y, x + r * 1.05 * Math.cos(t), y + r * 0.9 * Math.sin(t), "#8a0e2e", 0);
          line(x + 0.6, y - 0.4, x + r * 0.9 * Math.cos(t - 0.3), y + r * 0.76 * Math.sin(t - 0.3), "#ff6a70", 0);
        }
        ell(x, y, r * 0.4, r * 0.36, "#42041a");
        px(x - 0.4, y - 0.4, "#ffe466", 2); px(x + 0.6, y - 1.2, "#ffc930", 1); px(x + 0.9, y + 0.5, "#ffc930", 1);
      });
    }
    flower(22, 45 + Math.sin(ph), 5.5, 0.4 + 0.2 * Math.sin(ph));
    flower(35, 49 - Math.sin(ph), 4.5, 1.6);
    part(() => {
      ell(29, 61, 23, 2.8, M(WOOD, T.wood, 0.2));
      line(10, 60.4, 48, 60.4, "#eeb466", 0);
    }, "coaster");
    flower(54, 57, 6, -0.5);
    part(() => { poly([[45.6, 62], [50, 56.6], [53.4, 61], [49.6, 62.6]], GREEN, 0.02, 1.4); line(46.4, 62, 52, 59, "#c4ee8a", 0); });
    part(() => {
      cap(33, 12.4, 59, 5, 1.2, 1.8, SV);
      line(36, 10.6, 57, 4.6, "#ffffff", 0);
    }, "stick");
    part(() => {
      ell(27, 14, 9, 5.5, SV);
      ell(27, 13, 7.2, 3.8, HONEY, -0.1);
      ell(27.6, 13.6, 5.6, 2.6, HONEY, 0.08);
      ell(24.6, 11.8, 2.6, 1.1, "#fff6b0");
    }, "bowl");
    const t = f % 24, len = t < 16 ? t : 16;
    part(() => {
      if (t < 16) {
        cap(23, 17, 23, 17.6 + len * 0.55, 1.3, 0.7, HONEY);
        ell(23, 18 + len * 0.7, 2.4, 3, HONEY);
        mote(22.2, 17.4 + len * 0.7, 1, "#fff6b0");
      } else {
        const k = (t - 16) / 8;
        cap(23, 17, 23, 26 - k * 8, 1.3, 0.6, HONEY);
        if (t < 20) ell(23, 29 + (t - 16) * 0.6, 2.2, 2.6, HONEY);
      }
    });
    if (t >= 19) { mote(19, 29, 1, "#ffd045", "#8a500c"); mote(27.4, 29, 1, "#ffd045", "#8a500c"); mote(17, 27, 0, "#ffe466"); mote(29, 27, 0, "#ffe466"); }
    if (f % 24 < 12) spark(52, 20, f % 24 < 4 || f % 24 > 8 ? 1.2 : 3, "#ff6a70");
    if ((f + 12) % 24 < 10) spark(9, 13, 2, "#ffc930");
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
return hibiscus_tea_hi;
},
function(){
const music_box_ballerina_hi = (() => {
  // オルゴールの踊り子　12fps・48コマ
  const VIEW = [34, 33.5, 2.34], SHIFT = 0;
  function scene(f, ph) {
    const VEL = M(["#3a061c", "#6e1532", "#942040", "#c03c54", "#e87080"], T.cloth);
    const RD = M(["#4a0618", "#8a1026", "#c02436", "#e8443e", "#ff9074"], T.wood, 0.3);
    const GD = M(GOLD, T.metal, 0.4);
    part(() => {
      rr(10, 4, 48, 38, 3, RD, 0, 2.4);
      rr(14, 8, 40, 30, 2, GD, 0, 1.8);
      poly([[17, 11], [51, 11], [51, 35], [17, 35]], ["#86aed0", "#a0c6e4", "#bcdcf2", "#d4ecfa", "#f0fbff"], 0, 0);
      cap(20.5, 26, 29, 14.6, 0.9, 0.9, "#ffffff"); line(23, 30, 27, 25, "#ffffff", 0); line(42, 32.6, 49, 23.6, "#ffffff", 0); line(45, 33, 49, 28, "#f0fbff", 0);
      line(17, 11.4, 51, 11.4, "#6890b8", 0); line(17.4, 11, 17.4, 35, "#6890b8", 0);
      for (const [x, y] of [[12, 6], [56, 6], [12, 40], [56, 40]]) ell(x, y, 1.2, 1.2, GD);
    }, "lid");
    part(() => {
      poly([[9, 42], [59, 42], [62, 50], [6, 50]], VEL, -0.02, 1.6);
      for (let x = 14; x < 58; x += 6) px(x, 48, "#6e1532", 2);
    }, "top");
    part(() => {
      rr(6, 50, 57, 13, 1.5, RD, 0, 2.4);
      line(9, 53, 59, 53, "#ffd045", 0); line(9, 53.6, 59, 53.6, "#8a5612", 0);
      line(9, 60, 59, 60, "#d99f26", 0); line(9, 60.6, 59, 60.6, "#5c370a", 0);
      ell(34, 56, 4, 3.4, GD); ell(34, 55.6, 1.2, 1.2, "#251728"); line(34, 56, 34, 58, "#251728", 0.8);
      for (const x of [11, 57]) ell(x, 56.6, 2, 2, GD);
      for (const x of [20, 48]) {
        for (const s of [-1, 1]) path(bez([x, 56.6], [x + s * 3, 53.8], [x + s * 6, 56.6], 8), "#ffd045", 0);
        px(x, 56.4, "#fff6ba", 2);
      }
    }, "front");
    part(() => { ell(34, 46, 9, 2.6, GD); ring(34, 46, 6.4, 1.8, 0.3, "#a86f16"); }, "stage");
    const c = Math.cos(ph * 2), s = Math.sin(ph * 2);
    const X = (x) => 34 + x;
    const DRESS = M(["#8c96c4", "#c6cee8", "#e6ebf8", "#ffffff", "#ffffff"], T.grain);
    const SKIN = M(["#a86250", "#dc9a7c", "#f6c4a2", "#ffdcc0", "#fff0e0"]);
    part(() => { cap(X(0), 33, X(0), 45, 1.4, 0.9, SKIN); ell(X(0), 45, 1.4, 1.9, PINK); });
    part(() => {
      const kx = X(8 * c), ky = 37 + s;
      cap(X(1), 33, kx, ky, 1.4, 1.1, SKIN); cap(kx, ky, X(3 * c), 40, 1.1, 0.8, SKIN);
      ell(X(3 * c), 40.4, 1.3, 1.3, PINK);
    });
    part(() => {
      const a = 10 * Math.abs(c) + 4 * Math.abs(s);
      for (const d of [-1, 1]) {
        cap(X(2 * d), 23.6, X(d * a * 0.8), 21, 1.1, 0.9, SKIN);
        cap(X(d * a * 0.8), 21, X(d * a * 0.5), 14, 0.9, 0.8, SKIN);
      }
    });
    part(() => {
      poly([[X(-2.8), 22], [X(2.8), 22], [X(1.8), 27], [X(2.2), 31], [X(-2.2), 31], [X(-1.8), 27]], DRESS, 0.02, 1.4);
      line(X(-2), 26.6, X(2), 26.6, "#ee7fa8", 0.8);
    });
    part(() => {
      const hem = [];
      for (let k = 0; k < 24; k++) {
        const a = k * TAU / 24, r = k % 2 ? 1 : 0.86;
        hem.push([X(11.4 * r * Math.cos(a)), 32 + 4.2 * r * Math.sin(a)]);
      }
      poly(hem, DRESS, 0.03, 1.6);
      for (let k = 0; k < 8; k++) {
        const t = ph * 2 + k * TAU / 8;
        line(X(0), 31, X(9.6 * Math.cos(t)), 32 + 3 * Math.sin(t), "#aab4da", 0);
        line(X(0), 31, X(9.6 * Math.cos(t + 0.2)), 32 + 3 * Math.sin(t + 0.2), "#ffffff", 0);
        if (Math.sin(t) > 0) mote(X(9 * Math.cos(t)), 33 + 3 * Math.sin(t), 1, "#ffa9c4");
      }
    });
    part(() => { ell(X(0), 17, 4.6, 4.8, SKIN, 0.04); });
    const HAIR = M(BROWN, T.woodv, 0.3);
    part(() => {
      ell(X(0), 14.5, 4.9, 3.1, HAIR); ell(X(-2 * s), 11.4, 2.7, 2.5, HAIR);
      if (c < -0.3) ell(X(0), 17, 4.7, 4.9, HAIR);
    });
    if (c >= -0.3) {
      const fc = 2 * s;
      if (c > 0.2 || s < 0) { px(X(fc - 2.2), 17.4, "#251728", 2); px(X(fc - 2.2), 17.4, "#ffffff", 1); }
      if (c > 0.2 || s > 0) { px(X(fc + 1.6), 17.4, "#251728", 2); px(X(fc + 1.6), 17.4, "#ffffff", 1); }
      px(X(fc - 0.4), 19.8, "#d02c38", 2);
      px(X(fc - 3.4), 19, "#ee7fa8", 2); px(X(fc + 2.8), 19, "#ee7fa8", 2);
    }
    for (const d of [-2, 0, 2]) px(X(d - 0.4), 12.4 + Math.abs(d) * 0.3, d ? "#d99f26" : "#ffd045", 2);
    [[8, 0, "#d02c38"], [59, 16, "#2555a8"], [8, 32, "#8a3ab0"]].forEach(([x, o, col]) => {
      const t = (f + o) % 48;
      if (t > 40) return;
      const qx = x + 2 * Math.sin(t * TAU / 16), qy = 40 - t * 0.8;
      part(() => {
        ell(qx - 0.2, qy + 4.8, 1.8, 1.4, col);
        line(qx + 1.2, qy + 4.6, qx + 1.2, qy - 0.6, col, 0.8);
        path(bez([qx + 1.4, qy - 0.4], [qx + 4.4, qy + 1], [qx + 3.4, qy + 3.4], 8), col, 0.9);
        px(qx - 0.8, qy + 4.2, "#ffffff", 1);
      });
    });
    if (f % 24 < 8) spark(48, 15, f % 24 < 3 ? 2 : 3, "#ffc930");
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
return music_box_ballerina_hi;
},
function(){
const flower_crown_hi = (() => {
  // 花かんむり　12fps・48コマ
  const VIEW = [34, 34.5, 2.32], SHIFT = 0;
  function scene(f, ph) {
    const sway = Math.sin(ph);
    const GRN = M(GREEN, T.stone), PNK = M(PINK, T.grain), BLU = M(BLUE, T.grain), WHT = M(WHITE, T.grain);
    [[22, PINK, -1, 0], [28, BLUE, -0.4, 2], [44, PINK, 0.6, 4], [49, YELLOW, 1, 1]].forEach(([x, ramp, dir, o]) => {
      part(() => {
        let prev = [x, 40];
        for (let i = 1; i <= 12; i++) {
          const u = i * 8 / 12;
          const p = [x + dir * u * 0.8 + Math.sin(u * 0.8 - ph * 2 + o) * u * 0.34, 40 + u * 2.7];
          const tw = Math.sin(u * 0.8 - ph * 2 + o + 1);
          cap(prev[0], prev[1], p[0], p[1], 2, 2, ramp[tw > 0.3 ? 3 : tw > -0.4 ? 2 : 1]);
          line(prev[0] - 1.2, prev[1], p[0] - 1.2, p[1], ramp[4], 0);
          line(prev[0] + 1.1, prev[1], p[0] + 1.1, p[1], ramp[1], 0);
          prev = p;
        }
      });
    });
    const at = (a, dx = 0, dy = 0) => [34 + 22 * Math.cos(a) + dx, 27 + 14 * Math.sin(a) + dy];
    part(() => {
      let p0 = at(0), q0 = at(0);
      for (let i = 1; i <= 96; i++) {
        const a = i * TAU / 96, w = Math.sin(a * 9) * 1.6;
        const p = at(a, Math.cos(a) * w, w), q = at(a, -Math.cos(a) * w, -w);
        cap(q0[0], q0[1], q[0], q[1], 1.4, 1.4, GRN, -0.14);
        cap(p0[0], p0[1], p[0], p[1], 1.6, 1.6, GRN);
        p0 = p; q0 = q;
      }
    }, "vine");
    for (let i = 0; i < 14; i++) {
      const a = i * TAU / 14 + 0.22, p = at(a), s = i % 2 ? 1 : -1;
      const w = Math.sin(ph * 2 + i);
      part(() => {
        const e = [p[0] + Math.cos(a + s * 0.5) * s * 8, p[1] + Math.sin(a + s * 0.5) * s * 7 + w];
        const m = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2];
        poly([p, [m[0] - 2.5, m[1] + 1], e, [m[0] + 2.5, m[1] - 1]], GRN, 0.04, 1.6);
        line(p[0], p[1], e[0], e[1], "#c4ee8a", 0);
      });
    }
    function flower(x, y, kind, a) {
      part(() => {
        if (kind === 0) {
          ell(x, y, 5.2, 4.8, WHT, -0.1);
          for (let ringNo = 0; ringNo < 2; ringNo++) {
            const n = ringNo ? 8 : 13, r = ringNo ? 2.2 : 3.9;
            for (let k = 0; k < n; k++) {
              const t = a + k * TAU / n + ringNo * 0.3;
              cap(x + r * 0.4 * Math.cos(t), y + r * 0.4 * Math.sin(t), x + r * 1.2 * Math.cos(t), y + r * 1.1 * Math.sin(t), 0.55, 0.75, WHT, ringNo ? 0.12 : 0);
            }
          }
          ell(x, y, 1.5, 1.5, "#cfe89a"); px(x - 0.6, y - 0.6, "#f4ffd0", 2);
        } else {
          const r = kind === 1 ? PNK : BLU, hi = kind === 1 ? "#ffdfea" : "#c6eeff", dk = kind === 1 ? "#c75386" : "#2555a8";
          for (let k = 0; k < 5; k++) {
            const t = a + k * TAU / 5;
            ell(x + 3.3 * Math.cos(t), y + 3.1 * Math.sin(t), 3, 2.8, r);
            line(x + 2 * Math.cos(t), y + 2 * Math.sin(t), x + 4.6 * Math.cos(t), y + 4.4 * Math.sin(t), dk, 0);
            px(x + 4.4 * Math.cos(t - 0.25), y + 4.2 * Math.sin(t - 0.25), hi, 1);
          }
          ell(x, y, 2.1, 2.1, M(YELLOW, T.stone));
        }
      });
    }
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * TAU / 10, p = at(a);
      flower(p[0] + Math.sin(ph + i), p[1] + 0.7 * Math.sin(ph * 2 + i * 2), [1, 0, 2][i % 3], i + 0.15 * sway);
    }
    if (f % 24 < 12) spark(34, 27, f % 24 < 4 || f % 24 > 8 ? 1.2 : 3, "#ffc930");
    if ((f + 12) % 24 < 10) spark(59, 8, 2, "#ff8fb0");
    if ((f + 6) % 24 < 10) spark(8, 10, 2, "#66b8ee");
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
return flower_crown_hi;
},
function(){
const noh_mask_hi = (() => {
  // 能面　12fps・48コマ
  const VIEW = [34, 33.5, 2.3], SHIFT = 0;
  function scene(f, ph) {
    const FACE = M(["#8c7e7c", "#c8b8aa", "#ebdecb", "#faf1df", "#fffcf4"], T.grain);
    const HAIR = M(["#07060a", "#1c1624", "#2a2236", "#423858", "#7a6e9c"], T.woodv);
    const CORD = M(["#7a1c08", "#b83214", "#e8481e", "#ff7a3a", "#ffc080"], T.knit);
    const t = Math.sin(ph);
    const dy = t * 2.2;
    for (const s of [-1, 1]) {
      const w = Math.sin(ph * 2 + s) * 2;
      part(() => {
        path([[34 + s * 19, 30 + dy * 0.5], [34 + s * 26, 33], [34 + s * 24 + w, 46], [34 + s * 27 + w, 60]], CORD, 2.8);
        path([[34 + s * 26, 33], [34 + s * 29 + w * 0.5, 42], [34 + s * 28 + w, 49]], CORD, 2);
        ell(34 + s * 25, 33, 3, 3, CORD);
        line(34 + s * 23.4, 31.4, 34 + s * 26.6, 34.6, "#7a1c08", 0);
        for (let k = -1; k <= 1; k++) {
          line(34 + s * 27 + w, 59, 34 + s * 27 + w + k * 1.8, 64, "#e8481e", 0.7);
          line(34 + s * 28 + w, 48, 34 + s * 28 + w + k * 1.4, 52, "#b83214", 0.6);
        }
        line(34 + s * 27 + w - 1.4, 59, 34 + s * 27 + w + 1.4, 59, "#ffd045", 0.8);
      });
    }
    const outline = [[21, 7], [28, 4], [40, 4], [47, 7], [53, 16], [55, 28], [53, 40], [48, 51], [41, 60], [37, 62.6], [31, 62.6], [27, 60], [20, 51], [15, 40], [13, 28], [15, 16]];
    part(() => {
      poly(outline, FACE, 0.06, 9);
      if (t > 0.25) {
        for (const x of [25, 43]) ell(x, 29 + dy, 6.8, 2.4, "#e2d3c0");
        path(bez([22, 55], [34, 66], [46, 55], 12), "#fffaf0", 0);
      } else if (t < -0.25) {
        path(bez([21, 52], [34, 68], [47, 52], 14), "#cdbcae", 1.6);
        for (const x of [21, 47]) { ell(x, 40 + dy, 4, 2.4, "#f4ccbc"); ell(x, 40 + dy, 2.4, 1.4, "#f0bcae"); }
      }
      path([[52.4, 27], [51.4, 40], [47, 50], [41, 58.4]], "#c8b8aa", 0);
    });
    part(() => {
      poly([[15, 17], [19, 9], [27, 4], [41, 4], [49, 9], [53, 17], [55, 29], [50, 20], [43, 13], [35, 11 + dy * 0.4], [34, 8], [33, 11 + dy * 0.4], [25, 13], [18, 20], [13, 29]], HAIR, -0.02, 2.4);
      for (const s of [-1, 1]) {
        path(bez([34 + s * 3, 5.4], [34 + s * 14, 6], [34 + s * 19, 18], 10), "#7a6e9c", 0);
        path(bez([34 + s * 2, 7], [34 + s * 10, 8], [34 + s * 17, 14], 8), "#423858", 0);
      }
    });
    line(34, 4.4, 34, 10, "#ebdecb", 0);
    for (const s of [-1, 1]) {
      path(bez([34 + s * 3, 10.4 + dy * 0.4], [34 + s * 18, 13], [34 + s * 19, 40 + dy], 16), "#1c1624", 0);
      path(bez([34 + s * 5, 10.4 + dy * 0.4], [34 + s * 16.4, 13], [34 + s * 17.4, 34 + dy], 14), "#423858", 0);
      ell(34 + s * 9, 19 + dy, 4.8, 2.1, "#c4b4b4");
      ell(34 + s * 9, 18.8 + dy, 4, 1.6, "#8d8090");
      ell(34 + s * 9, 18.5 + dy, 3, 1.1, "#4a3e52");
      ell(34 + s * 9, 18.3 + dy, 1.8, 0.7, "#2a2236");
      const ex = 34 + s * 9, ey = 29 + dy;
      ell(ex, ey, 4.8, 1.7, "#ffffff");
      path(bez([ex - 5.4, ey + 0.2], [ex, ey - 3.6], [ex + 5.4, ey + 0.2], 10), "#1c1624", 0.9);
      path(bez([ex - 5, ey + 0.6], [ex, ey + 2.4], [ex + 5, ey + 0.4], 10), "#7a5c60", 0);
      ell(ex, ey, 1.7, 1.7, "#1c1624"); px(ex - 1, ey - 1, "#ffffff", 1);
      path(bez([ex - 4.6, ey - 3], [ex, ey - 5.2], [ex + 4.6, ey - 3], 8), "#d2c2b2", 0);
      path(bez([ex - 4, ey + 3], [ex, ey + 3.8], [ex + 4, ey + 2.6], 8), "#d8cab8", 0);
    }
    path([[33.2, 31 + dy], [32.2, 39 + dy]], "#d2c2b2", 0);
    path([[34.8, 31 + dy], [35.4, 37 + dy]], "#fffcf4", 0);
    path(bez([31, 39.6 + dy], [34, 42.4 + dy], [37, 39.6 + dy], 8), "#a8948c", 0);
    px(31.8, 39.4 + dy, "#8c6e6a", 1); px(35.8, 39.4 + dy, "#8c6e6a", 1);
    mote(33, 37 + dy, 1, "#ffffff");
    const corner = -t * 1.8, my = 48 + dy;
    poly([[27, my + corner], [31, my - 2], [34, my - 1], [37, my - 2], [41, my + corner], [37, my + 4], [31, my + 4]], "#c8242c");
    poly([[30, my + 1.4], [38, my + 1.4], [36.4, my + 3.4], [31.6, my + 3.4]], "#e23a3a");
    path([[27, my + corner], [31, my + 0.8], [34, my + 0.8], [37, my + 0.8], [41, my + corner]], "#4a0c18", 0.7);
    line(31.6, my + 2.6, 34.6, my + 2.6, "#ff8a80", 0);
    if (f % 24 < 10) spark(8, 9, f % 24 < 3 || f % 24 > 6 ? 1.2 : 3, "#ffc930");
    if ((f + 12) % 24 < 10) spark(60, 12, 2, "#ffc930");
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
return noh_mask_hi;
},
function(){
const mizuhiki_ornament_hi = (() => {
  // 水引の鶴飾り　12fps・48コマ
  const VIEW = [34, 34, 2.34], SHIFT = 0;
  function scene(f, ph) {
    const flap = Math.sin(ph);
    const RC = [M(["#5c0b1b", "#a3162a", "#d02c38", "#ee4b45", "#ffb4a0"], T.knit, 0.4), "#8a0e1e", "#ffb4a0"];
    const WC = [M(["#8d98ba", "#c8d0e6", "#eef1f9", "#ffffff", "#ffffff"], T.knit, 0.4), "#a8b2d0", "#ffffff"];
    const GC = [M(["#6e450f", "#a86f16", "#d99f26", "#ffd045", "#fff8cc"], T.knit, 0.5), "#8a5612", "#fff8cc"];
    function cord(p, col, w) {
      for (const d of [-0.75, 0.75]) {
        const q = p.map(([x, y], i) => {
          const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
          const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
          return [x - dy / l * d, y + dx / l * d];
        });
        for (let i = 1; i < q.length; i++) cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], w || 0.8, w || 0.8, col[0]);
        path(q.map(([x, y]) => [x, y - 0.25]), d < 0 ? col[2] : col[1], 0);
      }
    }
    const golds = [];
    function wing(s) {
      const cols = [RC, WC, GC, RC, WC];
      for (let k = 4; k >= 0; k--) {
        const tip = [34 + s * (28 - k * 3.2), 7 + k * 5.5 - flap * (5 - k * 0.7)];
        const p = bez([34, 34], [34 + s * (8 + k), 14 + k * 6 - flap * 2], tip, 14);
        part(() => cord(p, cols[k]));
        if (k === 2) golds.push(p);
      }
    }
    wing(-1); wing(1);
    [[26, 48], [34, 50], [42, 48]].forEach(([x, y], i) => part(() => cord(bez([34, 36], [x, 40], [x + (i - 1) * 6, y], 12), i === 1 ? GC : RC)));
    part(() => {
      ell(34, 36, 7, 8, RC[0]);
      for (let k = -2; k <= 2; k++) path(bez([28, 34 + k * 2.6], [34, 39 + k * 2.6], [40, 34 + k * 2.6], 10), k % 2 ? "#8a0e1e" : "#ff8a74", 0);
      path(bez([29, 33], [34, 40], [39, 33], 10), "#ffffff", 0.9); path(bez([29, 37], [34, 44], [39, 37], 10), "#ffd045", 0.9);
    }, "body");
    part(() => cord(bez([33, 32], [42, 24], [35, 13], 14), WC, 0.9), "neckW");
    part(() => cord(bez([36, 32], [45, 23], [37, 13], 14), RC, 0.9), "neckR");
    part(() => { ell(35, 11, 4, 3.6, WC[0]); ell(35, 9, 2.6, 1.7, RC[0]); px(33.4, 10.6, "#251728", 2); px(33.6, 10.6, "#ffffff", 1); }, "head");
    part(() => { poly([[32, 10], [24, 14.2], [33, 14]], GC[0], 0.02, 1); line(32, 12, 26, 13.6, "#8a5612", 0); }, "beak");
    const STAND = M(["#7c86ac", "#b8c2da", "#dbe2f0", "#f4f7fd", "#ffffff"], T.paper);
    part(() => { poly([[14, 49], [54, 49], [58, 53], [10, 53]], STAND, 0.04, 1); }, "standTop");
    part(() => { poly([[17, 54], [51, 54], [49, 63], [19, 63]], STAND, -0.04, 2); line(20, 61, 48, 61, "#ffd045", 0); line(20, 61.6, 48, 61.6, "#a86f16", 0); ell(24, 58, 2.2, 2.2, "#b8c2da"); ell(24, 58, 1.4, 1.4, "#f4f7fd"); ell(44, 58, 2.2, 2.2, "#b8c2da"); ell(44, 58, 1.4, 1.4, "#f4f7fd"); }, "standLeg");
    part(() => { rr(10, 52, 49, 4, 0.8, STAND, 0, 1.2); line(12, 55, 57, 55, "#b8c2da", 0); }, "standMid");
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU / 5, x = 34 + 5 * Math.cos(a), y = 55 + 4.6 * Math.sin(a);
        ell(x, y, 3.2, 3, RC[0]);
        ring(x, y, 2.4, 2.2, 0.3, "#ffffff");
        ell(x, y, 0.9, 0.9, RC[0]);
      }
    }, "ume");
    part(() => { ell(34, 55, 2.4, 2.4, GC[0]); line(32.6, 54, 35.4, 56, "#8a5612", 0); }, "umeC");
    golds.forEach((p) => {
      const u = (f % 24) / 24 * (p.length - 1), i = Math.floor(u), t = u - i, a = p[i], b = p[Math.min(p.length - 1, i + 1)];
      spark(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.5, 2.2, "#ffc930");
    });
    if ((f + 8) % 24 < 8) spark(48, 52, 2, "#ffc930");
    if ((f + 16) % 24 < 8) spark(13, 46, 2, "#ff8a74");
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
return mizuhiki_ornament_hi;
},
function(){
const bureau_desk_hi = (() => {
  // ライティングビューロー　12fps・48コマ
  const VIEW = [34.5, 33.5, 2.33], SHIFT = 20;
  function scene(f, ph) {
    const AMB = M(["#3a1808", "#7c3b14", "#ab5a1c", "#d8872f", "#fcc468"], T.wood, 0.15);
    const AMBV = M(["#3a1808", "#7c3b14", "#ab5a1c", "#d8872f", "#fcc468"], T.woodv, 0.15);
    const GD = M(GOLD, null, 0.5);
    const o = f < 6 ? 0 : f < 18 ? (f - 6) / 12 : f < 34 ? 1 : f < 46 ? (46 - f) / 12 : 0;
    const lit1 = o > 0.7;
    part(() => {
      for (const s of [-1, 1]) {
        poly([[34 + s * 24.6, 55], [34 + s * 18, 55], [34 + s * 21.6, 63], [34 + s * 25, 63]], AMBV, -0.04, 1.4);
      }
    }, "legs");
    part(() => poly([[13, 9], [55, 9], [61, 42], [7, 42]], AMBV, 0, 2), "case");
    part(() => { rr(11, 6, 47, 5, 1.2, AMB, 0.04, 1.6); line(13, 9.6, 56, 9.6, "#fcc468", 0); }, "cornice");
    part(() => {
      rr(13, 13, 43, 27, 0.5, lit1 ? "#4c2410" : "#321406", 0, 0);
      if (lit1) { ell(34.5, 22, 17, 9.4, "#7a3c10"); ell(34.5, 20, 12, 7, "#a05814"); ell(34.5, 19, 8, 5, "#cc8424"); }
      rr(13, 27, 43, 2.2, 0.3, AMB, 0.04, 0.8);
      for (const x of [24, 44]) rr(x, 13, 2.2, 14, 0.3, AMBV, 0, 0.8);
      [[15, RED], [18, BLUE], [21, GREEN]].forEach(([x, r], i) => {
        rr(x, 16 + i, 3, 11 - i, 0.5, r, 0, 1);
        line(x + 0.3, 18.6 + i, x + 2.7, 18.6 + i, "#ffd045", 0); line(x + 0.3, 24.6, x + 2.7, 24.6, "#ffd045", 0);
      });
      rr(47, 21, 7, 6, 1, M(WHITE, T.grain), 0, 1.6);
      line(48.4, 20.8, 52.6, 14.6, "#f2f5fc", 0.8); line(50.4, 20.8, 54, 15.6, "#5db4ee", 0.8);
      line(48, 23, 53, 23, "#5db4ee", 0);
    }, lit1 ? "innerL" : "inner");
    for (let k = 0; k < 3; k++) {
      const x = 14 + k * 14;
      part(() => {
        rr(x, 30, 13, 9, 0.8, AMB, 0, 1.6);
        line(x + 2, 32, x + 11, 32, "#7c3b14", 0); line(x + 2, 37, x + 11, 37, "#fcc468", 0);
        ell(x + 6.5, 34.6, 1.4, 1.4, GD);
      }, "drw" + k);
    }
    part(() => { rr(33, 22.6, 3, 4.4, 0.6, GD, 0, 1); rr(30, 25.8, 9, 1.4, 0.5, GD, 0, 0.6); }, "lampFoot");
    part(() => {
      poly([[31, 16], [38, 16], [41, 23], [28, 23]], lit1 ? M(["#c48a14", "#ffc930", "#ffe466", "#fff8b8", "#ffffff"]) : M(["#4c443c", "#6e6458", "#8c8272", "#a69c8a", "#cec4ae"], T.cloth), 0.04, 1.6);
      line(29, 22, 40, 22, lit1 ? "#ffd045" : "#736a5c", 0);
    });
    if (o < 0.6) {
      const k = o / 0.6, top = 13 + k * 26;
      part(() => {
        poly([[16 - k * 3, top], [52 + k * 3, top], [61, 42], [7, 42]], AMB, 0.04, 2);
        if (top < 34) {
          const q = [[18, top + 3], [50, top + 3], [55, 38], [13, 38], [18, top + 3]];
          path(q, "#7c3b14", 0);
          path(q.map(([x, y]) => [x + 0.6, y + 0.6]), "#fcc468", 0);
          path([[20, 34], [33, top + 8]], "#d8872f", 1.4);
          path([[24, 35], [31, top + 12]], "#fcc468", 0);
          ell(34, top + 4.4, 2.2, 2.2, GD); line(34, top + 4, 34, top + 6, "#5c370a", 0);
        }
        line(16 - k * 3, top + 0.4, 52 + k * 3, top + 0.4, "#fcc468", 1);
      });
    } else {
      const k = (o - 0.6) / 0.4, bot = 40 + k * 9;
      part(() => {
        poly([[10, 39], [59, 39], [62, bot], [7, bot]], AMB, 0.06, 1.4);
        if (k > 0.5) {
          poly([[15, 41], [54, 41], [56, bot - 2], [13, bot - 2]], M(["#10402c", "#1e5438", "#2f6e4a", "#3f8a5e", "#66b080"], T.cloth), 0.04, 1);
          poly([[24, 42], [36, 42], [36, bot - 3], [23, bot - 3]], "#fff6de");
          for (let y = 43.4; y < bot - 3.6; y += 1.4) line(25, y, 34, y, "#a89a80", 0);
          line(40, bot - 3, 48, 42, BLACK[2], 0.9); line(46.6, 43.4, 48, 42, "#ffd045", 1);
        }
      });
      part(() => { rr(7, bot + 1, 56, 2.4, 0.6, AMB, 0, 1); });
    }
    if (o < 0.6) {
      part(() => {
        rr(9, 42, 51, 14, 1.2, AMB, -0.03, 2);
        rr(13, 45, 43, 8, 1, AMB, 0.05, 1.4);
        line(13.4, 53.6, 55.6, 53.6, "#3a1808", 0);
        for (const x of [23, 45]) { ell(x, 49.4, 2.1, 1.7, GD); px(x - 0.8, 48.6, "#ffffff", 1); }
        ell(34, 49, 0.9, 1.1, "#251728"); line(34, 49.4, 34, 51, "#251728", 0);
      }, "front");
    } else {
      part(() => { rr(9, 52, 51, 5, 1, AMB, 0, 1.4); ell(34, 54.4, 3, 1.2, GD); }, "apron");
    }
    if (lit1) {
      spark(34.5, 13, f % 4 < 2 ? 2 : 3, "#ffc930");
      for (const [x, y, c] of [[26, 20, "#ffe466"], [43, 20, "#ffe466"], [27, 24, "#ffc930"], [42, 24, "#ffc930"]]) mote(x, y, (f + x) % 6 < 3 ? 1 : 0, c);
    }
    if (f < 6) spark(59, 5, f < 2 || f > 3 ? 1.2 : 2.2, "#ffc930");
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
return bureau_desk_hi;
},
function(){
const goemon_bath_hi = (() => {
  // 五右衛門風呂　12fps・48コマ
  const VIEW = [34, 34.5, 2.34], SHIFT = 0;
  function scene(f, ph) {
    const IRON = M(["#0c0a12", "#262433", "#3b3a50", "#646482", "#b4b6d0"], T.stone, 0.4);
    const ST = M(["#2a2e40", "#545a6c", "#7a808e", "#a0a4ae", "#d6d8d8"], T.stone);
    const PL = M(["#704630", "#b58357", "#d9ab78", "#f4d29e", "#fff2d4"], T.wood);
    part(() => { poly([[12, 40], [56, 40], [61, 62], [7, 62]], M(["#22242f", "#3f4352", "#585d6c", "#70757f", "#90949c"], T.stone), 0, 1); }, "hearth");
    const stones = [[14, 45, 6, 4], [13, 54, 6, 5], [23, 43, 6, 3.5], [34, 42, 7, 3], [45, 43, 6, 3.5], [54, 45, 6, 4], [55, 54, 6, 5], [12, 61, 5, 2.6], [56, 61, 5, 2.6], [21, 57, 4, 5], [47, 57, 4, 5]];
    stones.forEach(([x, y, rx, ry], i) => part(() => {
      ell(x, y, rx, ry, ST);
      line(x - rx * 0.4, y - ry * 0.2 + (i % 2), x + rx * 0.2, y + ry * 0.3, "#545a6c", 0);
      if (i % 3 === 0) ell(x + rx * 0.4, y + ry * 0.4, 1.8, 1, M(["#24482a", "#356b30", "#549238", "#82b842", "#bade68"], T.stone));
    }, "s" + i));
    part(() => {
      ell(34, 55, 10, 9, "#1c0c10"); rr(24, 55, 20.6, 8, 0.3, "#1c0c10", 0, 0);
      ell(34, 59, 9, 5, "#4a1408"); ell(34, 61, 8, 3, "#7a2008");
    }, "mouth");
    for (let i = 0; i < 5; i++) {
      const x = 27 + i * 3.5, h = 6 + (i === 2 ? 3 : i % 2 ? 1 : 0) + 2.5 * Math.sin(ph * 4 + i * 2.1);
      const w = 1.2 * Math.sin(ph * 3 + i);
      poly([[x - 3, 60.6], [x - 2.2, 57], [x + w, 59 - h - 2], [x + 2.4, 57], [x + 3, 60.6]], "#d0321a");
      poly([[x - 2.3, 60.6], [x - 1.4, 57.6], [x + w * 0.6, 60 - h], [x + 1.8, 57.6], [x + 2.3, 60.6]], "#ff7a24");
      poly([[x - 1.6, 60.6], [x + w * 0.4, 62.4 - h], [x + 1.7, 60.6]], "#ffb030");
      poly([[x - 0.9, 60.6], [x + w * 0.2, 64.6 - h], [x + 1, 60.6]], "#ffe466");
      ell(x, 59.8, 0.9, 1.1, "#fff6bc");
    }
    part(() => {
      const LOG = M(WOOD, T.wood);
      cap(24, 62, 40, 59.4, 1.5, 1.5, LOG); cap(30, 59.4, 45, 62, 1.5, 1.5, LOG, -0.1);
      for (const x of [24, 45]) { ell(x, 62, 1.7, 1.7, TAN); ell(x, 62, 0.8, 0.8, "#b58357"); }
      line(28, 61, 33, 60.2, "#ff7a24", 0); line(37, 61, 41, 61.4, "#ff9f38", 0);
    }, "logs");
    part(() => {
      poly([[10, 20], [58, 20], [57, 28], [55, 34], [49, 41], [42, 42.6], [26, 42.6], [19, 41], [13, 34], [11, 28]], IRON, 0, 8);
      path([[14, 26], [16, 33], [21, 38], [25, 39.4]], "#9a9cb8", 0.9);
      path(bez([11.4, 27], [34, 34], [56.6, 27], 20), "#8a8ca8", 0.8);
      path(bez([11.6, 28], [34, 35.2], [56.4, 28], 20), "#16141e", 0);
      for (let x = 17; x <= 51; x += 6.8) { const u = (x - 11) / 46; ell(x, 27 + 14 * u * (1 - u), 0.8, 0.8, "#b4b6d0"); }
      line(20, 36, 22, 38, "#5a2a1c", 0); line(47, 37, 50, 34, "#5a2a1c", 0);
    }, "tub");
    part(() => {
      ell(34, 20, 26, 7.6, IRON, 0.1);
      ell(34, 20.3, 22.6, 5.8, "#16141e");
      ell(34, 20.6, 22, 5.3, "#3a86b8");
      ell(34, 21.4, 20, 4.2, "#4a9ac8");
      ell(34, 22.4, 18, 3, "#6cc0e4");
    }, "water");
    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 12 + 2 * Math.sin(ph * 2 + i), y = 24 - (i % 3 === 0 ? 2 : 0);
      line(x, y, x + 3, y, "#d6f4ff", 0); line(x + 1, y + 0.8, x + 2.4, y + 0.8, "#a8e0f8", 0);
    }
    const bob = Math.sin(ph * 2);
    part(() => {
      ell(34, 21 + bob, 15, 4.6, M(WOOD, T.wood));
      ell(34, 19.5 + bob, 15, 4.4, PL);
      for (const x of [27, 34, 41]) { line(x, 15.8 + bob, x, 23.4 + bob, "#8a5c3c", 0); line(x + 0.6, 15.8 + bob, x + 0.6, 23.4 + bob, "#fff2d4", 0); }
      line(23, 18 + bob, 30, 16 + bob, "#fff2d4", 0);
      rr(25, 17.8 + bob, 19, 2.6, 0.8, M(WOOD, T.wood, 0.2), 0.04, 1);
      px(27, 18.6 + bob, "#2e1618", 2); px(41, 18.6 + bob, "#2e1618", 2);
    });
    steam(14, 17, 13, f, 2); steam(25, 15, 11, f, 9, 3); steam(40, 14, 11, f, 14, 3); steam(52, 17, 13, f, 6);
    for (let i = 0; i < 8; i++) {
      const t = (f + i * 6) % 24;
      if (t < 10) mote(28 + (i * 3) % 13 + Math.sin(t / 2 + i), 52 - t, t < 3 ? 1 : 0, t < 5 ? "#ffe466" : "#ff9f38");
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
return goemon_bath_hi;
},
function(){
const magazine_rack_hi = (() => {
  // マガジンラック　12fps・48コマ
  const VIEW = [34, 33.5, 2.24], SHIFT = 0;
  function scene(f, ph) {
    const PLY = M(["#5a3418", "#9c6730", "#c99048", "#eeba6a", "#ffe2a8"], T.wood, 0.2);
    const PAPER = M(WHITE, T.paper);
    const up = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 34 ? 1 : f < 44 ? (44 - f) / 10 : 0;
    part(() => { poly([[5, 19], [11, 16], [36, 53], [32, 58]], PLY, -0.14, 1.2); poly([[63, 19], [57, 16], [32, 53], [36, 58]], PLY, -0.22, 1.2); }, "back");
    function mag(x, y, w, h, a, ramp, art, kind) {
      const P = (dx, dy) => rot(x + dx, y + dy, x + w / 2, y + h, a);
      const R = M(ramp, T.paper, 0.2);
      part(() => {
        poly([P(0, 0), P(w, 0), P(w, h), P(0, h)], R, 0.02, 1.2);
        path([P(1.2, 1), P(1.2, h - 1)], ramp[4], 0);
        path([P(2.2, 1), P(2.2, h - 1)], ramp[1], 0);
        path([P(3.4, 4), P(w - 3, 4)], "#ffffff", 1.8);
        path([P(3.4, 6.8), P(w - 5, 6.8)], ramp[4], 0);
        path([P(3.4, 8.4), P(w - 7, 8.4)], ramp[4], 0);
        const c = P(w / 2, 17);
        ell(c[0], c[1], 4.4, 4.9, "#ffffff");
        ell(c[0], c[1], 3.7, 4.2, M(art, T.grain));
        if (kind) { ell(c[0] - 1.2, c[1] - 1.2, 1.2, 1.2, "#ffffff"); }
        path([P(3.4, 24), P(w - 3, 24)], ramp[4], 0);
        path([P(3.4, 26), P(w - 5, 26)], ramp[4], 0);
      });
    }
    mag(12, 14, 14, 36, -0.22, BLUE, YELLOW, 1);
    mag(22, 10, 15, 40, -0.08, GREEN, PINK, 0);
    part(() => {
      poly([[46, 10], [55, 13], [44, 46], [36, 43]], M(["#7a7666", "#b4b09c", "#dcd8c4", "#f4f0de", "#fffdf2"], T.paper), 0.02, 3);
      for (let i = 0; i < 9; i++) {
        line(46.2 - i * 1.06, 15 + i * 3.4, 52 - i * 1.06, 17 + i * 3.4, "#9a9682", 0);
      }
      line(47, 12.6, 53, 14.6, "#4a4638", 1);
      line(48.4, 12, 37.6, 42, "#b4b09c", 0);
    }, "news");
    part(() => { ell(50.5, 11.5, 5, 2.8, PAPER); ring(50.5, 11.5, 3.6, 1.9, 0.3, "#8a8674"); ell(50.5, 11.5, 1.6, 0.9, "#5a5648"); }, "roll");
    const lift = up * 9;
    if (up < 1) mag(33, 17 - lift, 16, 35, 0.14 * (1 - up), RED, WHITE, 0);
    else {
      const flip = (f - 16) / 18, k = Math.cos(((flip * 2) % 1) * Math.PI);
      part(() => {
        poly([[24, 9], [32, 9.6], [40, 12], [40, 39], [32, 36.6], [24, 36]], PAPER, 0.04, 1);
        poly([[56, 9], [48, 9.6], [40, 12], [40, 39], [48, 36.6], [56, 36]], PAPER, -0.04, 1);
        line(40, 12, 40, 39, "#8d98ba", 0); line(39.4, 12.4, 39.4, 38, "#c8d0e4", 0);
        ell(32, 19.6, 5.4, 4.4, "#5db4ee"); poly([[27, 22.6], [31, 18], [34, 21], [36, 19.6], [37.4, 22.6]], "#35984a"); ell(34.6, 17.4, 1.1, 1.1, "#ffe466");
        rr(43, 16, 10, 7, 0.6, M(ORANGE, T.grain), 0, 0.8); ell(48, 19.5, 2, 2, "#ffe466");
        for (let i = 0; i < 6; i++) { line(27, 26.4 + i * 1.6, 37, 27.8 + i * 1.6, "#9aa4c4", 0); line(43, 27.8 + i * 1.6, 53 - (i % 3), 26.4 + i * 1.6, "#9aa4c4", 0); }
      }, "spread");
      part(() => {
        const ex = 40 + 16 * k, lf = (1 - Math.abs(k)) * 6;
        poly([[40, 12], [(40 + ex) / 2, 9.6 - lf], [ex, 9 - lf], [ex, 36 - lf], [(40 + ex) / 2, 36.6 - lf], [40, 39]], k > 0 ? M(PINK, T.paper) : PAPER, 0.04, 1);
        for (let i = 0; i < 7; i++) {
          const y = 15 + i * 2.8;
          line(40 + (ex - 40) * 0.2, y - lf * 0.6, 40 + (ex - 40) * 0.82, y - lf * 0.9, k > 0 ? "#ffdfea" : "#9aa4c4", 0);
        }
      });
    }
    part(() => {
      const c = [[6, 34], [10, 41.6], [18, 50], [27, 55.6], [34, 57], [41, 55.6], [50, 50], [58, 41.6], [62, 34]];
      path(c, PLY, 8);
      path([[6, 31], [10, 39], [19, 47], [27, 52.4], [34, 54], [41, 52.4], [49, 47], [58, 39], [62, 31]], "#ffe2a8", 0.8);
      path([[6.4, 35.4], [11, 42.4], [19, 50.4], [27, 55.8], [34, 57.2], [41, 55.8], [49, 50.4], [57, 42.4], [61.6, 35.4]], "#9c6730", 0);
      path([[7, 37.4], [17, 52], [28, 59], [40, 59], [51, 52], [61, 37.4]], "#5a3418", 0);
      path([[10, 42], [22, 52]], "#ffe2a8", 0); path([[46, 55], [58, 43]], "#eeba6a", 0);
      for (const x of [14, 54]) { ell(x, 46, 1, 1, SILVER); }
    }, "front");
    part(() => { poly([[17, 58], [23, 60], [18, 63], [14, 63]], PLY, 0, 1); poly([[51, 58], [45, 60], [50, 63], [54, 63]], PLY, -0.06, 1); }, "feet");
    if (f >= 16 && f < 34 && f % 6 < 3) { spark(14, 9, 2, "#ffc930"); spark(60, 22, 2, "#ffc930"); }
    if (f < 8) spark(61, 9, f < 3 || f > 5 ? 1.2 : 3, "#ffc930");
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
return magazine_rack_hi;
}
]);
