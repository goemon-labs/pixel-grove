window.pixelBatch("4211-mono",[
function(){
const nightjar_bird_mono = (() => {
  // ヨタカ 1bit 12fps 48コマ
  const S = 156, K = 2.08, OX = 3, OY = 3, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const bark = (lo, hi) => (x, y, nx, ny) => {
      const v = noise(x * 1.1, y * 2.3);
      return v < 13 ? 0 : v > 90 ? 1 : shade([lo, hi], nx || 0, ny || 0);
    };
    part(() => {
      seg(8, 62, 64, 53, 4.5, 3.8, [0.15, 0.8]);
      seg(19, 61, 13, 68, 2.5, 1.5, [0.15, 0.8]);
      for (let x = 8; x < 64; x += 7) line(x, 62 - (x - 5) * 0.15, x + 3, 62 - (x - 5) * 0.15, 0, 2);
    });
    part(() => { ell(10, 67, 4, 2.2, [0.3, 0.9]); line(7, 67, 13, 67, 0, 1); });
    part(() => {
      poly([[5, 59], [20, 41], [29, 52], [11, 62]], (x, y) => ((x + y * 2) % 7 < 2 ? 0 : (x + y * 2) % 7 < 3 ? 1 : 0.5));
    });
    const br = Math.round(Math.sin(ph * 2) * 0.6 + 0.4);
    part(() => ell(33, 46 - br, 23, 12 + br, bark(0.15, 0.85)));
    part(() => {
      poly([[20, 41 - br], [36, 37 - br], [47, 46], [38, 55], [13, 57], [4, 60]], (x, y) => noise(x * 2, y * 2) < 20 ? 0.85 : 0.25);
      for (let k = 0; k < 4; k++) {
        line(14 + k * 7, 55 - k * 2, 27 + k * 6, 45 + k, 0, 3);
        line(14 + k * 7, 53.8 - k * 2, 27 + k * 6, 43.8 + k, 1, 2);
      }
    });
    part(() => ell(49, 36, 16, 14, bark(0.35, 1)));
    for (let x = 37; x < 56; x += 2) line(x, 25 + (x % 6 === 1 ? 1 : 0), x - 0.5, 27, 0, 2);
    part(() => poly([[35, 27], [33, 19], [41, 24]], [0.15, 0.7]));
    path([[39, 45], [59, 47]], 1, 2);
    path([[40, 46.4], [56, 49]], 1, 2);
    const open = Math.max(0, Math.min(1, (f - 6) / 3, (42 - f) / 3));
    const m = Math.max(0, Math.min(1, (f - 16) / 5, (36 - f) / 5));
    // 目
    if (open < 0.3) {
      ell(50, 33, 6, 3.5, 1);
      path([[45, 32], [49, 34.5], [53, 34.5], [55.5, 32]], 0, 3);
      line(47, 29.5, 53, 29, 0, 2);
    } else {
      const ry = 6 * open;
      ell(50, 32, 7, ry + 1.3, 0);
      ell(50, 32, 5.6, ry - 0.1, 1);
      ell(50.5, 32, 3.5, Math.max(1, ry - 2), 0);
      if (open > 0.7) { ell(49, 30, 1.3, 1.3, 1); put(52, 34, 1, 2); }
    }
    // 大きな口
    const up = m * 6, dn = m * 8;
    if (m > 0) {
      part(() => {
        poly([[45, 41], [67, 39 - up], [64, 41 + dn], [52, 44 + dn * 0.5]], 0.06);
        poly([[50, 42], [62, 40 - up * 0.4], [62, 40 + dn * 0.7], [54, 43 + dn * 0.4]], 0.55);
      });
    }
    part(() => poly([[53, 37], [62, 35 - up], [69, 38 - up], [68, 41 - up], [62, 40 - up * 0.8], [46, 42]], [0.2, 0.75]));
    if (m > 0) part(() => poly([[45, 41], [52, 44 + dn * 0.6], [66, 40 + dn], [58, 45 + dn], [48, 45 + dn * 0.4]], [0.5, 0.95]));
    else line(46, 42, 66, 40, 0, 2);
    put(64, 37 - up, 0, 2);
    // ひげ
    line(55, 36, 64, 29, 0, 2); line(58, 37, 66, 33, 0, 2);
    part(() => { seg(30, 56, 30, 60, 1.2, 1.2, 0.8); seg(42, 56, 43, 58, 1.2, 1.2, 0.8); });
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return nightjar_bird_mono;
},
function(){
const serval_cat_mono = (() => {
  // サーバル 1bit 12fps 48コマ
  const S = 156, K = 2.08, OX = 3, OY = 3, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const fur = [0.5, 1];
    const spots = (list, rx = 1.6, ry = 1.3) => list.forEach(p => ell(p[0], p[1], rx, ry, 0));
    const tw = Math.max(0, Math.sin(ph * 3)) * (f < 32 ? 1 : 0);
    const tip = [63 + Math.round(tw * 2), 40 - Math.round(tw * 4)];
    part(() => {
      chain([[47, 62], [58, 64], [64, 57]], 3.8, 3.2, fur);
      chain([[64, 57], [66, 48], tip], 3.2, 2.6, fur);
    });
    spots([[55, 63], [63, 59], [65, 51]], 1.3, 2);
    part(() => ell(tip[0], tip[1], 2.4, 3, 0.05), 1.5);
    part(() => ell(45, 54, 14, 12, fur));
    spots([[46, 46], [52, 50], [55, 56], [48, 54], [42, 50], [50, 60]]);
    part(() => ell(51, 65, 7, 3, [0.8, 1]));
    part(() => ell(33, 46, 13, 15, fur));
    ell(31, 45, 6, 10, (x, y, nx, ny) => ny > 0.6 ? 0.85 : 1);
    spots([[23, 44], [25, 51], [40, 42], [42, 49], [38, 55], [22, 37], [39, 36]]);
    for (const x of [26, 39]) {
      part(() => { seg(x, 48, x - 1, 65, 4.6, 3.6, fur); ell(x - 1, 66, 4.6, 3, [0.8, 1]); });
      spots([[x - 1, 52], [x + 1, 57], [x - 2, 61]], 1.2, 1);
      line(x - 2, 66, x - 2, 68, 0, 1); line(x + 1, 66, x + 1, 68, 0, 1);
    }
    // 大きな耳
    const rot = Math.max(-1, Math.min(1, Math.sin(ph) * 1.8));
    function ear(base1, base2, apex, inner) {
      part(() => {
        const mid1 = [(base1[0] + apex[0]) / 2 - 3, (base1[1] + apex[1]) / 2 - 1];
        const mid2 = [(base2[0] + apex[0]) / 2 + 3, (base2[1] + apex[1]) / 2 - 1];
        poly([base1, mid1, [apex[0] - 2, apex[1]], [apex[0] + 2, apex[1]], mid2, base2], [0.45, 0.95]);
        poly([[base1[0] + 3, base1[1] - 1], [apex[0] - 2 + inner, apex[1] + 6], [apex[0] + 2 + inner, apex[1] + 6], [base2[0] - 3, base2[1] - 1]], 0.28);
        poly([[apex[0] - 3, apex[1] + 4], [apex[0], apex[1]], [apex[0] + 3, apex[1] + 4]], 0);
        line(base1[0] + 4, base1[1] - 2, apex[0] - 1 + inner, apex[1] + 8, 1, 2);
      });
    }
    ear([16, 24], [30, 17], [14, 4], 1);
    ear([36, 17], [50, 24], [52 + Math.round(rot * 5), 4 + Math.round(Math.abs(rot) * 2)], Math.round(-rot * 3));
    part(() => ell(33, 27, 14.5, 12, [0.6, 1]));
    ell(28.5, 32.5, 6, 4.5, 1); ell(37.5, 32.5, 6, 4.5, 1);
    ell(33, 36, 5, 3, 1);
    const blink = f > 44;
    for (const x of [26, 40]) {
      if (blink) { line(x - 3, 25, x + 3, 25, 0, 2); continue; }
      ell(x, 25, 3.9, 3.3, 0);
      ell(x, 25, 2.8, 2.3, 1);
      ell(x, 25, 1, 2.3, 0);
      put(x - 1.2, 24, 1, 1);
    }
    poly([[30, 30], [36, 30], [33, 33]], 0);
    line(33, 33, 33, 35, 0, 2); line(33, 35, 30, 36, 0, 2); line(33, 35, 36, 36, 0, 2);
    line(29, 27, 30, 31, 0, 2); line(37, 27, 36, 31, 0, 2);
    line(30, 17, 31, 22, 0, 2); line(36, 17, 35, 22, 0, 2); line(33, 16, 33, 19, 0, 2);
    spots([[22, 29], [44, 29], [24, 33], [42, 33]], 1, 1);
    for (const p of [[25, 33, 16, 32], [25, 35, 17, 37], [41, 33, 50, 32], [41, 35, 49, 37]]) {
      line(p[0], p[1], p[2], p[3], 0, 2);
      line(p[0], p[1] + 0.9, p[2], p[3] + 0.9, 1, 1);
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return serval_cat_mono;
},
function(){
const fossa_animal_mono = (() => {
  // フォッサ 1bit 12fps 48コマ
  const S = 156, K = 2.02, OX = 5, OY = 5, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const fur = [0.12, 0.78];
    const dark = [0.02, 0.4];
    const bob = Math.round(Math.sin(ph * 4) * 0.8);
    const sway = Math.sin(ph * 2);
    const tail = bez([22, 37 + bob], [4 + sway * 2, 38], [13 + sway * 5, 10 - sway * 2], 14);
    part(() => chain(tail, 5.5, 3, fur));
    for (let i = 2; i < 13; i += 2) line(tail[i][0] - 2, tail[i][1] - 1, tail[i][0] + 0.5, tail[i][1] - 2, 1, 1);
    function leg(x, y, off, col) {
      const s = Math.sin(ph * 4 + off), lift = Math.max(0, Math.cos(ph * 4 + off)) * 3;
      const fx = x + s * 4, fy = 57 - (fx - 36) * 0.1 - lift;
      part(() => {
        chain([[x, y + bob], [x + s * 1.5 - 1, (y + fy) / 2 + 2], [fx, fy]], 4.6, 2.6, col);
        ell(fx + 2, fy, 4, 2.4, col);
        line(fx + 3, fy + 0.5, fx + 3, fy + 2, 1, 1);
      });
    }
    leg(27, 40, Math.PI, dark);
    leg(48, 40, 0, dark);
    part(() => {
      seg(7, 62, 63, 56, 4, 4, [0.45, 1]);
      seg(54, 58, 62, 66, 2.6, 1.6, [0.45, 1]);
      for (let x = 7; x < 66; x += 8) line(x, 62 - x * 0.1, x + 3, 62 - x * 0.1, 0, 2);
    });
    part(() => { ell(62, 66, 4.5, 2.5, [0.3, 0.95]); line(59, 66, 65, 66, 0, 1); });
    part(() => {
      seg(25, 37 + bob, 46, 37 + bob, 10, 9.5, fur);
      seg(44, 36 + bob, 54, 29 + bob, 8.5, 6.5, fur);
    });
    for (let i = 0; i < 16; i++) {
      const x = 22 + (i * 7) % 27, y = 31 + (i * 5) % 9 + bob;
      line(x, y, x - 2, y + 1, i % 2 ? 1 : 0, 1);
    }
    path([[28, 45 + bob], [44, 45 + bob]], 1, 2);
    path([[31, 46.5 + bob], [41, 46.5 + bob]], 1, 2);
    leg(23, 40, 0, fur);
    leg(45, 41, Math.PI, fur);
    const hy = bob;
    for (const e of [[50, 18], [61, 18]]) {
      part(() => { ell(e[0], e[1] + hy, 4.8, 5, [0.15, 0.7]); ell(e[0], e[1] + 0.5 + hy, 2.6, 3, 0.85); });
    }
    part(() => { ell(56, 27 + hy, 10, 9, [0.2, 0.85]); ell(63, 31 + hy, 6.5, 4.8, [0.2, 0.85]); });
    ell(62, 33 + hy, 5, 2.6, 1);
    part(() => { ell(66, 29.5 + hy, 2.2, 2, 0); put(65, 28.6 + hy, 1, 2); }, 1.5);
    ell(58, 25 + hy, 3.2, 3.2, 0); ell(58, 25 + hy, 2.1, 2.1, 1); line(58, 24 + hy, 58, 26.4 + hy, 0, 2); put(57, 24 + hy, 1, 1);
    line(61, 34 + hy, 66, 33 + hy, 0, 2);
    line(61, 32 + hy, 66, 36 + hy, 1, 1); line(61, 33 + hy, 64, 39 + hy, 1, 1);
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return fossa_animal_mono;
},
function(){
const emperor_tamarin_mono = (() => {
  // コウテイタマリン 1bit 12fps 48コマ
  const S = 156, K = 2.08, OX = 3, OY = 3, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const grey = [0.15, 0.75];
    const rust = [0.05, 0.6];
    const sw = Math.sin(ph);
    const tilt = 0.24 * Math.max(-1, Math.min(1, Math.sin(ph) * 1.7));
    const R = (x, y) => {
      const dx = x - 34, dy = y - 34;
      return [34 + dx * Math.cos(tilt) - dy * Math.sin(tilt), 34 + dx * Math.sin(tilt) + dy * Math.cos(tilt)];
    };
    part(() => {
      seg(8, 58, 62, 55, 3.6, 3.6, [0.45, 1]);
      for (let x = 9; x < 62; x += 9) line(x, 58, x + 3, 58, 0, 2);
    });
    for (const l of [[11, 52, 5, 3], [12, 63, 4, 2.6]]) part(() => { ell(l[0], l[1], l[2], l[3], [0.3, 0.95]); line(l[0] - 3, l[1], l[0] + 3, l[1], 0, 1); });
    part(() => ell(36, 44, 13, 13, grey));
    ell(35, 46, 6, 8, [0.6, 0.95]);
    const t1 = bez([43, 50], [66, 40], [59 + sw * 2, 58], 10);
    const t2 = bez([59 + sw * 2, 58], [55 + sw * 4, 70], [46 + sw * 6, 66], 8);
    part(() => { chain(t1, 4.4, 3.8, rust); chain(t2, 3.8, 2.6, rust); });
    for (let i = 2; i < 10; i += 2) line(t1[i][0] - 1.5, t1[i][1] - 1.5, t1[i][0] + 1, t1[i][1] - 2, 1, 1);
    for (const x of [23, 49]) part(() => { ell(x, 50, 7, 7, grey); ell(x + (x < 36 ? 1 : -1), 56, 5, 2.8, rust); });
    for (const x of [29, 43]) part(() => {
      seg(x, 40, x + (x < 36 ? 1 : -1), 54, 3.6, 2.6, grey);
      ell(x + (x < 36 ? 1 : -1), 55.5, 3.4, 2.4, [0, 0.3]);
    });
    const at = (x, y, rx, ry, col) => { const p = R(x, y); ell(p[0], p[1], rx, ry, col); };
    for (const x of [21, 47]) part(() => { at(x, 16, 5, 5, [0.05, 0.6]); at(x, 16, 2.4, 2.8, 0.7); });
    part(() => at(34, 23, 14, 12.5, [0.2, 0.85]));
    at(34, 15, 6, 3, 0.2);
    part(() => at(34, 27, 9, 7.5, [0, 0.3]), 1.5);
    for (const x of [29, 39]) {
      const p = R(x, 23);
      ell(p[0], p[1], 3, 3, 1); ell(p[0], p[1], 2.2, 2.3, 0);
      put(p[0] - 0.9, p[1] - 0.9, 1, 2);
    }
    const n = R(34, 27);
    ell(n[0], n[1], 2.6, 1.7, 0);
    put(n[0] - 1, n[1] - 0.4, 1, 1); put(n[0] + 1, n[1] - 0.4, 1, 1);
    const lag = Math.sin(ph - 0.8) * 4;
    for (const d of [-1, 1]) {
      const a = R(34 + d * 2, 30), b = R(34 + d * 17, 27);
      const c = [34 + d * 18 + lag * 0.8, 50 - d * lag * 0.5];
      const main = bez(a, b, c, 12);
      part(() => {
        chain(main, 3.2, 1, 1);
        chain(bez(R(34 + d * 2, 31), R(34 + d * 11, 34), [34 + d * 12 + lag * 0.6, 45], 8), 2, 0.6, 1);
      });
      path(main.slice(2, 10), 0.6, 1);
    }
    const m = R(34, 33.5);
    line(m[0] - 2, m[1], m[0] + 2, m[1], 1, 2);
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return emperor_tamarin_mono;
},
function(){
const thorny_devil_mono = (() => {
  // モロクトカゲ 1bit 12fps 48コマ
  const S = 156, K = 2.08, OX = 3, OY = 3, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sand = [0.55, 1];
    const red = [0.1, 0.55];
    const rock = [0, 1, 2, 2, 1, 0, -1, -1][(f >> 1) % 8];
    const step = Math.max(0, Math.sin(ph)) * 4, x0 = Math.round(Math.sin(ph));
    const dx = rock + x0;
    part(() => ell(36, 63, 30, 5, [0.55, 1]));
    for (let i = 0; i < 22; i++) put(8 + (i * 13) % 57, 61 + (i * 5) % 6, 0, 2);
    function cone(x, y, ax, ay, w, col) {
      part(() => {
        const vx = ax - x, vy = ay - y, l = Math.hypot(vx, vy) || 1;
        const px = -vy / l * w, py = vx / l * w;
        poly([[x + px, y + py], [ax, ay], [x - px, y - py]], col);
        line(x, y, ax - vx * 0.15, ay - vy * 0.15, 1, 1);
      }, 2);
    }
    function leg(x, y, fx, lift, col) {
      part(() => {
        chain([[x + dx, y], [(x + fx) / 2 + dx + (fx > x ? 3 : -3), y + 3 - lift], [fx, 61 - lift]], 4, 2.6, col);
        for (let k = -3; k <= 3; k += 3) line(fx, 61 - lift, fx + k + 1, 64 - lift, 0, 2);
      });
    }
    leg(24, 47, 25, 4 - step, red);
    leg(45, 46, 51, step, red);
    part(() => chain(bez([22 + dx, 45], [11 + dx, 50], [8, 32 - Math.abs(rock)], 10), 7, 1.6, sand));
    cone(10 + dx / 2, 45, 6, 44, 2.5, sand); cone(13 + dx / 2, 42, 9, 35, 2.8, sand);
    for (const s of [[20, 36, 15, 24], [28, 32, 25, 19], [37, 31, 38, 18], [45, 34, 49, 23]]) cone(s[0] + dx, s[1], s[2] + dx, s[3], 4.5, red);
    part(() => ell(33 + dx, 43, 20, 13.5, (x, y, nx, ny) => {
      const v = Math.sin((x - dx) * 0.42) + Math.sin(y * 0.55 + (x - dx) * 0.14);
      if (noise((x - dx) * 1.6, y * 1.6) < 7) return 0;
      return shade(v > 0.45 ? red : sand, nx, ny);
    }));
    for (const s of [[21, 40, 17, 33], [30, 37, 28, 28], [40, 38, 41, 29], [25, 47, 20, 43], [35, 46, 33, 38], [45, 47, 46, 40], [30, 54, 27, 49], [40, 53, 40, 47], [16, 45, 12, 40]]) cone(s[0] + dx, s[1], s[2] + dx, s[3], 3, s[0] % 2 ? red : sand);
    cone(56 + dx, 31, 57 + dx, 19, 3.5, red);
    part(() => { ell(53 + dx, 39, 10, 8.5, sand); ell(61 + dx, 42, 6.5, 5, sand); });
    cone(50 + dx, 33, 45 + dx, 25, 3, sand);
    cone(60 + dx, 36, 66 + dx, 28, 2.5, sand);
    ell(56 + dx, 37, 3.3, 3.3, 0); ell(56 + dx, 37, 2.1, 2.1, 1); ell(56 + dx, 37, 1, 1, 0); put(55 + dx, 36, 1, 1);
    line(59 + dx, 45, 66 + dx, 43, 0, 2); put(65 + dx, 40, 0, 2);
    path(bez([46 + dx, 42], [48 + dx, 46], [53 + dx, 45]), 0, 1);
    leg(21, 49, 16, step, sand);
    leg(43, 50, 46, 4 - step, sand);
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return thorny_devil_mono;
},
function(){
const soft_shell_turtle_mono = (() => {
  // スッポン 1bit 12fps 48コマ
  const S = 156, K = 2.08, OX = 3, OY = 3, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const shell = [0.08, 0.68];
    const skin = [0.3, 0.92];
    const e = Math.max(0, Math.min(1, 0.5 - 0.8 * Math.cos(ph)));
    function flipper(x, y, a, b, col) {
      part(() => {
        chain([[x, y], [a, b]], 4.5, 3.2, col);
        poly([[a - 3, b - 3], [a + 6, b - 2], [a + 9, b + 4], [a + 4, b + 3], [a + 3, b + 6], [a - 1, b + 3], [a - 5, b + 5], [a - 4, b]], col);
        for (const k of [-3, 2, 6]) put(a + k, b + 5 - (k > 3 ? 1 : 0), 1, 2);
        line(a - 1, b, a + 2, b + 3, 0, 1);
      });
    }
    flipper(17, 52, 11, 59, [0.1, 0.55]);
    flipper(40, 52, 45, 59, [0.1, 0.55]);
    part(() => chain([[8, 50], [5, 54]], 3, 1, skin));
    const hx = 51 + Math.round(e * 6), hy = 37 - Math.round(e * 14);
    part(() => chain(bez([42, 47], [52, 45 - e * 4], [hx - 1, hy + 2], 10), 7, 5, skin));
    path(bez([45, 50], [53, 48 - e * 4], [hx - 1, hy + 7]), 1, 2);
    part(() => { ell(hx, hy, 7, 6, skin); seg(hx + 4, hy + 0.5, hx + 10, hy + 1.5, 3, 1.8, skin); });
    ell(hx + 1, hy - 2, 2.8, 2.8, 0); ell(hx + 1, hy - 2, 1.9, 1.9, 1); ell(hx + 1.5, hy - 2, 1, 1.3, 0);
    put(hx + 10, hy + 1, 0, 2);
    line(hx + 1, hy + 3, hx + 8, hy + 3, 0, 2);
    line(hx - 6, hy, hx - 2, hy - 3, 0, 2);
    part(() => ell(28, 51, 24, 9, [0.65, 1]));
    part(() => ell(28, 45, 23, 13.5, shell));
    for (let i = 0; i < 34; i++) {
      const x = 9 + (i * 17) % 39, y = 36 + (i * 7) % 16;
      if (((x - 28) / 20) ** 2 + ((y - 45) / 11) ** 2 < 1) {
        if (i % 3) put(x, y, 0, 3);
        else { put(x, y, 1, 2); put(x + 0.8, y + 0.8, 0, 2); }
      }
    }
    line(16, 37, 27, 34, 1, 2); line(29, 34, 33, 34, 1, 2); line(13, 40, 15, 38, 1, 2);
    for (let x = 8; x <= 48; x += 0.4) put(x, 45 + 10 * Math.sqrt(Math.max(0, 1 - ((x - 28) / 21) ** 2)), 1, 2);
    flipper(14, 53, 9, 61, skin);
    flipper(36, 54, 40, 62, skin);
    // 水しぶき
    for (const d of [[57, 58, 9, 0], [60, 60, 13, 0.3], [54, 63, 6, 0.6], [23, 65, 5, 0.15], [63, 52, 8, 0.75]]) {
      const t = (f / 24 + d[3]) % 1, x = d[0] + (t - 0.5) * 7, y = d[1] + 6 - Math.sin(t * Math.PI) * d[2];
      post(() => {
        ell(x, y, 1.6, 1.9, 1);
        poly([[x - 1.3, y - 0.8], [x, y - 4], [x + 1.3, y - 0.8]], 1);
        put(x + 0.5, y + 0.5, 0.4, 2);
      }, 1.8);
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return soft_shell_turtle_mono;
},
function(){
const frogfish_mono = (() => {
  // カエルアンコウ 1bit 12fps 48コマ
  const S = 156, K = 2.02, OX = 5, OY = 5, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const yel = [0.45, 1];
    const fin = [0.3, 0.85];
    const bob = Math.round(Math.sin(ph * 4));
    const s = Math.sin(ph * 2);
    part(() => ell(36, 65, 31, 4.5, [0.4, 0.9]));
    part(() => { seg(63, 64, 65, 52, 2.4, 1.6, [0.05, 0.6]); seg(64, 59, 68, 55, 1.6, 1.2, [0.05, 0.6]); });
    for (const p of [[63.5, 60], [65, 54], [67, 56]]) put(p[0], p[1], 1, 2);
    part(() => { ell(9, 64, 4, 3, [0.15, 0.8]); });
    for (let i = 0; i < 16; i++) put(12 + (i * 11) % 50, 63 + (i * 3) % 5, i % 2 ? 0 : 1, 2);
    function hand(x, y, off) {
      const c = Math.sin(ph * 2 + off) * 3.5, lift = Math.max(0, Math.cos(ph * 2 + off)) * 3;
      const fx = x + c, fy = 62 - lift;
      part(() => {
        seg(x, y + bob, fx, fy - 2, 4.5, 3, fin);
        for (const k of [-4, 0, 4, 7]) seg(fx, fy - 2, fx + k, fy + 1, 2, 1.3, fin);
      });
    }
    hand(45, 49, Math.PI);
    part(() => {
      poly([[16, 36 + bob], [4, 25 + bob + s * 2], [7, 37 + bob], [3, 49 + bob - s * 2], [17, 45 + bob]], fin);
      line(14, 38 + bob, 6, 29 + bob + s * 2, 0, 2); line(14, 41 + bob, 5, 46 + bob - s * 2, 0, 2);
      line(13, 40 + bob, 6, 38 + bob, 0, 1);
    });
    part(() => poly([[18, 27 + bob], [22, 17 + bob], [25, 22 + bob], [30, 15 + bob], [34, 24 + bob]], fin));
    part(() => ell(34, 39 + bob, 22, 19, yel));
    for (const d of [[20, 32, 3], [27, 26, 2], [18, 43, 2], [29, 50, 2.6], [38, 27, 1.5]]) {
      ell(d[0], d[1] + bob, d[2], d[2] * 0.85, 0.15);
      ell(d[0] - 0.5, d[1] - 0.5 + bob, d[2] - 1.1, d[2] - 1.3, 0.85);
    }
    for (let i = 0; i < 18; i++) {
      const x = 16 + (i * 13) % 33, y = 27 + (i * 7) % 27 + bob;
      put(x, y, i % 2 ? 1 : 0, 2);
    }
    // 口と目
    part(() => poly([[39, 45 + bob], [48, 39 + bob], [57, 38 + bob], [56, 45 + bob], [50, 50 + bob], [43, 50 + bob]], 0.04));
    ell(50, 47 + bob, 4, 2.2, 0.55);
    path([[40, 43.6 + bob], [48, 37.8 + bob], [56.5, 36.6 + bob]], 1, 3);
    for (const t of [[46, 40], [50, 39], [54, 39]]) poly([[t[0] - 1.2, t[1] + bob], [t[0] + 1.2, t[1] + bob], [t[0], t[1] + 3.5 + bob]], 1);
    part(() => ell(47, 30 + bob, 6, 6, 1));
    ell(48, 30 + bob, 3.8, 4, 0); ell(46.5, 28 + bob, 1.4, 1.4, 1);
    hand(27, 51, 0);
    part(() => {
      ell(31, 45 + bob, 6, 4.5, fin);
      line(28, 45 + bob, 35, 47 + bob, 0, 2); line(28, 43 + bob, 34, 43.5 + bob, 1, 1);
    });
    // 疑似餌
    const sw = Math.sin(ph * 2) * 6;
    const end = [57 + sw, 15 - Math.abs(sw) * 0.3];
    part(() => chain(bez([43, 22 + bob], [47 + sw * 0.4, 4], end, 12), 1.2, 0.8, 0.6), 2);
    part(() => {
      for (const k of [[-3, 3], [3, 3], [0, 5]]) seg(end[0], end[1], end[0] + k[0] + sw * 0.15, end[1] + k[1], 1.4, 1, 0.8);
      ell(end[0], end[1], 3.4, 3.2, [0.1, 0.8]);
      put(end[0] - 1.3, end[1] - 1.3, 1, 3);
    });
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1;
      const x = 62 + Math.sin(t * 12 + k) * 2, y = 34 - t * 26;
      post(() => { ell(x, y, 1.8, 1.8, 1); put(x + 0.5, y + 0.5, 0.4, 2); }, 1.8);
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return frogfish_mono;
},
function(){
const chambered_nautilus_mono = (() => {
  // オウムガイ 1bit 12fps 48コマ
  const S = 156, K = 2.02, OX = 5, OY = 5, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const flesh = [0.4, 0.95];
    const dy = Math.round(Math.sin(ph) * 3);
    const cx = 27, cy = 34 + dy;
    function tent(i, back) {
      const y0 = 40 + i * 2.2 + dy, w = Math.sin(ph * 2 + i * 1.3) * 3.5;
      const x1 = 64 - Math.abs(i - 3) * 1.6 + Math.sin(ph * 2 + i) * 1.5;
      const y1 = y0 + (i - 2.5) * 4 + w;
      part(() => {
        const p = bez([44, y0], [55, y0 - w], [x1, y1], 9);
        chain(p, 2.1, 1, back ? [0.15, 0.6] : flesh);
        for (let k = 3; k < p.length - 1; k += 2) put(p[k][0], p[k][1], 0, 2);
      }, 2);
    }
    for (const i of [0, 2, 4, 6]) tent(i, true);
    part(() => ell(cx, cy, 24, 23, (x, y, nx, ny) => {
      const dx = x - cx - 3, ey = y - cy - 4;
      const a = Math.atan2(ey, dx), d = Math.hypot(dx, ey);
      const band = Math.sin(a * 9 + d * 0.2);
      if (band > 0.25 && a < 0.9 && d > 8 && !(nx > 0.3 && ny > 0.3)) return shade([0.02, 0.42], nx, ny);
      return shade([0.6, 1.08], nx, ny);
    }));
    const sp = [];
    for (let a = 0; a < 13; a += 0.35) {
      const r = 1 + a * 1.02;
      sp.push([cx + 4 + Math.cos(a + 1.5) * r, cy + 5 + Math.sin(a + 1.5) * r]);
    }
    path(sp, 0, 2);
    ell(cx + 4, cy + 5, 2.5, 2.5, 0);
    line(12, 24 + dy, 17, 18 + dy, 1, 3); line(19, 16 + dy, 23, 15 + dy, 1, 3);
    part(() => ell(44, 43 + dy, 11, 13, flesh));
    for (const i of [1, 3, 5]) tent(i, false);
    part(() => {
      poly([[34, 31 + dy], [44, 25 + dy], [54, 30 + dy], [59, 38 + dy], [52, 38 + dy], [42, 37 + dy], [36, 40 + dy]], [0.05, 0.55]);
      for (const d of [[42, 30], [48, 31], [52, 35], [45, 34], [39, 34]]) ell(d[0], d[1] + dy, 1.4, 1.2, 1);
    });
    part(() => ell(46, 43 + dy, 6, 6, 1));
    ell(46, 43 + dy, 4.6, 4.6, 0.55);
    ell(47, 43 + dy, 3, 3.4, 0); ell(45.5, 41.5 + dy, 1.3, 1.3, 1);
    for (let k = 0; k < 3; k++) {
      const t = (f / 48 + k / 3) % 1;
      const x = 61 + Math.sin(t * 10 + k * 2) * 2.5, y = 30 - t * 23, r = 1.3 + k * 0.5;
      post(() => { ell(x, y, r, r, 1); put(x + 0.4, y + 0.4, 0.4, 2); }, 1.8);
    }
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return chambered_nautilus_mono;
},
function(){
const stick_insect_mono = (() => {
  // ナナフシ 1bit 12fps 48コマ
  const S = 156, K = 1.97, OX = 7, OY = 7, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const body = [0.18, 0.78];
    const sx = Math.round(Math.sin(ph) * 3), sy = Math.round(Math.sin(ph * 2));
    part(() => {
      seg(6, 66, 65, 50, 3.8, 2.6, [0.05, 0.55]);
      seg(22, 61, 14, 52, 2, 1.2, [0.05, 0.55]);
      seg(50, 54, 62, 62, 2, 1.2, [0.05, 0.55]);
      for (let x = 8; x < 62; x += 9) line(x, 65 - (x - 4) * 0.27, x + 3, 64 - (x - 4) * 0.27, 1, 1);
    });
    function leafAt(a, b) {
      part(() => {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, px = -(b[1] - a[1]) * 0.28, py = (b[0] - a[0]) * 0.28;
        poly([a, [mx + px, my + py], b, [mx - px, my - py]], [0.25, 0.85]);
        line(a[0], a[1], b[0], b[1], 1, 2);
      });
    }
    leafAt([14, 53], [5, 42]);
    leafAt([60, 61], [67, 68]);
    leafAt([62, 49], [66, 38]);
    const P = (x, y, k = 1) => [x + sx * k, y + sy * k];
    function leg(root, knee, foot, col) {
      part(() => {
        chain([root, knee], 1.7, 1.3, col);
        chain([knee, foot], 1.3, 0.9, col);
        ell(knee[0], knee[1], 1.6, 1.6, col);
        line(foot[0], foot[1], foot[0] + 3, foot[1] + 1, 0, 3);
      }, 2);
    }
    const back = 0.35;
    leg(P(22, 40), P(20, 31, 0.6), [30, 58], back);
    leg(P(34, 34), P(37, 24, 0.6), [45, 54], back);
    const up = Math.max(0, Math.sin(ph * 2)) * 9;
    leg(P(48, 24), P(55, 17 - up * 0.5, 0.8), [60, 49], back);
    part(() => {
      chain([P(9, 46, 0.3), P(20, 41)], 1.6, 3.2, body);
      chain([P(20, 41), P(34, 33)], 3.4, 2.8, body);
      chain([P(34, 33), P(50, 23)], 2.6, 2.4, body);
    });
    path([P(12, 45, 0.5), P(20, 41), P(34, 33), P(48, 24)], 0, 1);
    for (const s of [[14, 43], [18, 42], [24, 39], [34, 33], [45, 26]]) {
      const p = P(s[0], s[1]);
      line(p[0] - 1, p[1] - 3, p[0] + 2, p[1] + 2, 0, 2);
    }
    part(() => ell(54 + sx, 20 + sy, 5.5, 4.2, body));
    ell(56 + sx, 19 + sy, 2.2, 2.2, 0); put(55.4 + sx, 18.4 + sy, 1, 2);
    const aw = Math.sin(ph * 2) * 2;
    path([[56 + sx, 16 + sy], [59 + sx + aw, 4], [63 + sx + aw, 3]], 0, 3);
    line(58 + sx, 18 + sy, 65, 11 - aw, 0, 3);
    leg(P(20, 42), P(9, 40, 0.6), [11, 65], 0.8);
    leg(P(33, 35), P(27, 50, 0.6), [33, 59], 0.8);
    leg(P(46, 27), P(47, 41, 0.6), [53, 52], 0.8);
    sparkle(30, 14, f, 5);
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return stick_insect_mono;
},
function(){
const longhorn_beetle_mono = (() => {
  // カミキリムシ 1bit 12fps 48コマ
  const S = 156, K = 2.08, OX = 3, OY = 3, N = 48, NN = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  // 諧調バッファ：-1 は透明、0 は黒、1 は白、中間は網点
  const base = new Float32Array(NN).fill(-1), layer = new Float32Array(NN).fill(-1);
  const list = new Int32Array(NN);
  const later = [];
  let g = base, free = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function noise(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) % 100;
  }
  function dot(i, j, t) {
    if (i < 1 || j < 1 || i > S - 2 || j > S - 2) return;
    g[j * S + i] = t;
    if (i < bx0) bx0 = i; if (i > bx1) bx1 = i; if (j < by0) by0 = j; if (j > by1) by1 = j;
  }
  function paint(x0, y0, x1, y1, fn) {
    const a = Math.max(1, Math.floor(OX + x0 * K)), b = Math.max(1, Math.floor(OY + y0 * K));
    const c = Math.min(S - 2, Math.ceil(OX + x1 * K)), d = Math.min(S - 2, Math.ceil(OY + y1 * K));
    for (let j = b; j <= d; j++) {
      for (let i = a; i <= c; i++) {
        const t = fn((i - OX) / K, (j - OY) / K, i, j);
        if (t !== null && t !== undefined) dot(i, j, t);
      }
    }
  }
  // 画素ブロック（w は画素単位の太さ）
  function put(x, y, t, w = 2) {
    const i = Math.round(OX + x * K - w / 2), j = Math.round(OY + y * K - w / 2);
    for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) dot(i + u, j + v, t);
  }
  function line(x0, y0, x1, y1, t, w = 2) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * K) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t, w);
  }
  function path(p, t, w) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], t, w);
  }
  // 左上からの光
  function shade(r, nx, ny) {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return r[0] + (r[1] - r[0]) * clamp((v + 0.4) / 1.25, 0, 1);
  }
  function ell(cx, cy, rx, ry, col) {
    paint(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, nx, ny);
      return shade(col, nx, ny);
    });
  }
  function poly(p, col) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    paint(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y);
      const t = ((x - a) / (c - a + 1) + (y - b) / (d - b + 1)) / 2;
      return col[1] + (col[0] - col[1]) * clamp(t * 1.5 - 0.25, 0, 1);
    });
  }
  // 太さが変わる丸い線
  function seg(x0, y0, x1, y1, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    paint(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof col === "number") return col;
      if (typeof col === "function") return col(x, y, t);
      return shade(col, ox / (r + 0.3), oy / (r + 0.3));
    });
  }
  function chain(p, r0, r1, col) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, col);
  }
  function bez(a, b, c, n = 8) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return p;
  }
  const DISCS = {};
  function disc(r) {
    if (DISCS[r]) return DISCS[r];
    const o = [], n = Math.ceil(r);
    for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if ((u || v) && u * u + v * v <= r * r) o.push([u, v]);
    return (DISCS[r] = o);
  }
  function stamp(i, j, r, mask) {
    for (const o of disc(r)) {
      const u = i + o[0], v = j + o[1];
      if (u < 1 || v < 1 || u > S - 2 || v > S - 2) continue;
      const k = v * S + u;
      if (mask) { if (mask[k] < 0 && (free || base[k] >= 0)) base[k] = 0; }
      else if (base[k] < 0) base[k] = 0;
    }
  }
  // 部品を重ね、下の絵との境目に黒い主線を引く
  function part(fn, ol = 2.3) {
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    for (let j = by0; j <= by1; j++) {
      for (let i = bx0; i <= bx1; i++) {
        const k = j * S + i, t = layer[k];
        if (t < 0) continue;
        base[k] = t;
        if (ol && (layer[k - 1] < 0 || layer[k + 1] < 0 || layer[k - S] < 0 || layer[k + S] < 0)) stamp(i, j, ol, layer);
      }
    }
    for (let j = by0; j <= by1; j++) layer.fill(-1, j * S + bx0, j * S + bx1 + 1);
  }
  function post(fn, ol) { later.push([fn, ol]); }
  function steam(x, y, f, off, h) {
    const t = (f / N * 2 + off) % 1, r = 1.2 + 2.5 * Math.sin(t * Math.PI);
    const sx = x + Math.sin(t * 6.283 + off * 9) * 2.5, sy = y - t * h;
    const tone = (px, py, nx, ny) => (nx + ny > 0.55 ? 0.55 : 1);
    post(() => {
      ell(sx, sy, r, r, tone);
      ell(sx + r * 0.7, sy - r * 0.8, r * 0.65, r * 0.65, tone);
    }, 1.5);
  }
  // 四方に伸びるきらめき
  function sparkle(x, y, f, off) {
    const t = (f + off) % 24;
    if (t >= 9) return;
    const r = [1, 2, 4, 5, 6, 5, 3, 2, 1][t];
    post(() => {
      const i = Math.round(OX + x * K), j = Math.round(OY + y * K);
      for (let k = -r; k <= r; k++) { dot(i + k, j, 1); dot(i, j + k, 1); }
      const c = Math.max(0, Math.min(2, r - 2));
      for (let v = -c; v <= c; v++) for (let u = -c; u <= c; u++) if (Math.abs(u) + Math.abs(v) <= c) dot(i + u, j + v, 1);
    }, 1.5);
  }
  function eye(x, y, closed) {
    if (closed) line(x - 1.2, y + 1.2, x + 2, y + 1.2, 0, 2);
    else { ell(x + 0.6, y + 1.2, 1.6, 2, 0); put(x, y + 0.4, 1, 2); }
  }
  function flush() {
    let n = 0;
    for (let k = S; k < NN - S; k++) {
      if (base[k] >= 0 && (base[k - 1] < 0 || base[k + 1] < 0 || base[k - S] < 0 || base[k + S] < 0)) list[n++] = k;
    }
    for (let q = 0; q < n; q++) stamp(list[q] % S, (list[q] / S) | 0, 2.3, null);
    free = true;
    for (const [fn, ol] of later) part(fn, ol === undefined ? 2.3 : ol);
    for (let j = 0; j < S; j++) {
      for (let i = 0; i < S; i++) {
        const k = j * S + i, t = base[k];
        out[k] = t < 0 ? 0 : t > (BM[(j & 7) * 8 + (i & 7)] + 0.5) / 64 ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    const gap = f % 8 < 4 ? 3 : 0.6;
    function leg(d, a, b, c) {
      part(() => {
        const m = p => [36 + d * p[0], p[1]];
        chain([m(a), m(b)], 3, 2.2, [0, 0.4]);
        chain([m(b), m(c)], 1.9, 1.3, [0.5, 1]);
        const e = m(c);
        line(e[0], e[1], e[0] + d * 3, e[1] + 2, 0, 3);
      });
    }
    for (const d of [-1, 1]) {
      leg(d, [8, 32], [20, 27], [23, 36]);
      leg(d, [9, 42], [21, 45], [24, 56]);
      leg(d, [8, 52], [17, 58], [18, 67]);
    }
    for (const d of [-1, 1]) {
      const w = sw * d * 5 + sw * 3;
      const p = bez([36 + d * 5, 17], [36 + d * 25 + w, -5], [36 + d * 29 + w * 0.5, 30 - w * d], 18);
      part(() => {
        for (let i = 0; i < p.length - 1; i++) {
          seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 1.5, 1.5, i % 4 < 2 ? 0 : 1);
        }
        for (let i = 4; i < p.length; i += 4) ell(p[i][0], p[i][1], 2, 2, 0);
      });
    }
    part(() => ell(36, 48, 14, 20, [0.3, 1]));
    line(36, 31, 36, 67, 0, 3);
    line(37.5, 32, 37.5, 66, 1, 2);
    for (const s of [[29, 39, 3.4, 3], [43, 39, 3.4, 3], [27.5, 51, 3, 4], [44.5, 51, 3, 4], [31, 61, 2.4, 2.4], [41, 61, 2.4, 2.4]]) {
      ell(s[0], s[1], s[2], s[3], 0);
      put(s[0] - 1, s[1] - 1, 1, 1);
    }
    line(26, 41, 24, 47, 1, 3); line(29, 33, 32, 32, 1, 3); put(25, 50, 1, 2);
    part(() => ell(36, 28, 10, 7, [0.2, 0.9]));
    ell(31.5, 29, 2.4, 2, 0); ell(40.5, 29, 2.4, 2, 0);
    part(() => {
      chain(bez([33, 15], [28 - gap, 9], [35.5 - gap, 7]), 2.2, 1, 0.1);
      chain(bez([39, 15], [44 + gap, 9], [36.5 + gap, 7]), 2.2, 1, 0.1);
    });
    part(() => ell(36, 19, 7.5, 6, [0, 0.45]));
    for (const x of [30.5, 41.5]) { ell(x, 18, 2.8, 3, 1); ell(x, 18, 1.8, 2, 0); put(x - 0.8, 17.2, 1, 2); }
    line(34, 15, 38, 15, 1, 2);
    sparkle(30, 37, f, 3);
    sparkle(44, 56, f, 15);
  }

  return function(frame = 0) {
    base.fill(-1);
    later.length = 0;
    free = false;
    const f = ((frame % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return longhorn_beetle_mono;
}
]);
