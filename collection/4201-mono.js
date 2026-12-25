window.pixelBatch("4201-mono",[
function(){
const corn_dog_mono = (() => {
  // アメリカンドッグ 1bit 12fps 48コマ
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
    const dy = Math.round(Math.sin(ph));
    part(() => {
      seg(27, 47 + dy, 15, 64 + dy, 2.6, 2.6, [0.55, 1]);
      line(24, 49.5 + dy, 15, 62 + dy, 0.4, 1);
    });
    const ax = 29, ay = 45 + dy, bx = 47, by = 19 + dy;
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
    part(() => {
      seg(ax, ay, bx, by, 11.5, 11.5, (x, y, t) => {
        const o = -(x - ax) * uy + (y - ay) * ux, n = o / 11.5;
        return clamp(0.82 - n * 0.5 - Math.max(0, Math.abs(n) - 0.7) * 0.5, 0.2, 1);
      });
      for (let i = 0; i < 58; i++) {
        const t = (i * 0.618) % 1, o = ((i * 0.377) % 1) * 19 - 9.5;
        const x = ax + (bx - ax) * t + o * 0.82, y = ay + (by - ay) * t + o * 0.57;
        if (i % 3) { put(x, y, 0, 2); put(x - 0.6, y - 0.6, 1, 1); }
        else put(x, y, 1, 2);
      }
    }, 3);
    function wave(side, amp, shift, core) {
      const pts = [];
      for (let s = -3; s <= len + 4; s += 1) {
        const o = side + amp * Math.sin(s * 0.78 + shift);
        pts.push([ax + ux * s - uy * o, ay + uy * s + ux * o]);
      }
      part(() => {
        chain(pts, 1.7, 1.7, core);
        for (let i = 0; i < pts.length - 1; i++) {
          if (core === 0 && i % 7 < 4) put(pts[i][0] - 0.7, pts[i][1] - 0.7, 1, 2);
          if (core === 1 && i % 7 < 4) put(pts[i][0] + 0.8, pts[i][1] + 0.6, 0.6, 2);
        }
      }, core === 0 ? 3 : 2.5);
    }
    wave(-3.5, 3.2, 0, 0);
    wave(4.5, 2.6, 2.4, 1);
    // 流れる艶
    const s = (f % 24) / 24 * len;
    for (let k = -3; k <= 3; k += 0.4) {
      put(ax + ux * (s + k) + uy * 8.6, ay + uy * (s + k) - ux * 8.6, 1, 3);
    }
    steam(17, 26, f, 0, 17);
    steam(58, 41, f, 0.5, 16);
    sparkle(55, 12, f, 4);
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
return corn_dog_mono;
},
function(){
const champon_noodles_mono = (() => {
  // 長崎ちゃんぽん 1bit 12fps 48コマ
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
    part(() => ell(36, 46, 30, 19, (x, y, nx) => y < 45 ? null : shade([0.35, 1], nx * 0.95, (y - 52) / 22)));
    part(() => poly([[26, 63], [46, 63], [44, 68], [28, 68]], [0.3, 0.9]));
    // 丼の染付模様
    for (let x = 8; x <= 64; x += 0.4) {
      const y = 53.6 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 36) / 29) ** 2));
      put(x, y, 0, 3); put(x, y - 3.8, (x % 6) < 3 ? 0 : 1, 2);
    }
    part(() => {
      ell(36, 45, 30.5, 10.5, [0.6, 1]);
      ell(36, 45, 28, 9.2, 0);
      ell(36, 45, 27, 8.5, (x, y, nx, ny) => ny < -0.55 ? 0.6 : 0.92);
    });
    part(() => {
      for (let i = 0; i < 5; i++) {
        const p = bez([12 + i * 2, 44 + i], [24 + i * 7, 56 - i * 2], [44 + i * 4, 46 + i % 3 * 3]);
        chain(p, 1.5, 1.5, 1);
        path(p.map(q => [q[0], q[1] + 1.5]), 0, 2);
      }
    }, 2);
    const leaf = (cx, cy, rx, ry) => part(() => {
      ell(cx, cy, rx, ry, (x, y, nx, ny) => shade([0.3, 1], nx, ny));
      path(bez([cx - rx * 0.7, cy + ry * 0.4], [cx, cy - ry * 0.6], [cx + rx * 0.6, cy - ry * 0.2]), 0, 1);
      line(cx, cy - ry * 0.2, cx + rx * 0.2, cy + ry * 0.6, 0, 1);
    });
    leaf(26, 40, 11, 8);
    leaf(45, 39, 12, 8);
    leaf(35, 34, 11, 9);
    for (let i = 0; i < 9; i++) {
      const x = 22 + (i * 11) % 29, y = 31 + (i * 7) % 13;
      part(() => line(x, y, x + 4, y - 1 + i % 3, i % 2 ? 1 : 0.35, 3), 1.5);
    }
    // きくらげ
    part(() => {
      ell(31, 30, 3.5, 2.5, [0, 0.35]); put(30, 29, 1, 2);
      ell(50, 43, 3.5, 2.5, [0, 0.35]); put(49, 42, 1, 2);
    });
    // 海老
    part(() => {
      chain(bez([49, 40], [50, 22], [36, 27]), 4.6, 2.2, [0.25, 0.85]);
      poly([[37, 26], [31, 23], [33, 28], [31, 32]], 0.4);
    });
    for (const p of [[47, 31], [44, 27], [49, 35], [40, 26]]) line(p[0] - 2.4, p[1] + 1.4, p[0] + 2.4, p[1] - 2, 1, 2);
    // 烏賊
    part(() => {
      chain(bez([16, 41], [13, 24], [28, 30]), 4, 3.2, (x, y) => (Math.floor(x + y) % 4 === 0 || Math.floor(x - y + 64) % 4 === 0) ? 0.35 : 1);
    });
    // かまぼこ
    for (const k of [[24, 46], [43, 49]]) {
      part(() => {
        ell(k[0], k[1], 6.5, 7, (x, y, nx, ny) => {
          if (y > k[1] + 1) return null;
          const d = nx * nx + ny * ny;
          return d > 0.42 ? 0.45 : d > 0.3 ? 0 : 1;
        });
      });
    }
    steam(21, 26, f, 0, 17);
    steam(36, 22, f, 0.35, 17);
    steam(52, 27, f, 0.68, 18);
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
return champon_noodles_mono;
},
function(){
const goya_champuru_mono = (() => {
  // ゴーヤチャンプルー 1bit 12fps 48コマ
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
    part(() => ell(36, 55, 31, 13, [0.05, 0.55]));
    part(() => {
      ell(36, 52, 31, 13, [0.55, 1]);
      ell(36, 52, 24.8, 9.6, 0);
      ell(36, 52, 24, 9, (x, y, nx, ny) => ny < -0.5 ? 0.45 : 0.82);
    });
    // 琉球焼きの点紋
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * 6.283, x = 36 + Math.cos(a) * 27.8, y = 52 + Math.sin(a) * 11.2;
      ell(x, y, 1.8, 1.3, 0);
      if (i % 2) put(x, y, 1, 2);
    }
    const egg = (cx, cy, rx, ry) => part(() => {
      ell(cx, cy, rx, ry, [0.6, 1]);
      ell(cx - rx * 0.3, cy + ry * 0.2, rx * 0.45, ry * 0.4, (x, y) => noise(x * 3, y * 3) < 25 ? 0.3 : null);
      path(bez([cx - rx * 0.4, cy - ry * 0.2], [cx, cy + ry * 0.5], [cx + rx * 0.5, cy - ry * 0.3]), 0, 1);
    });
    function cube(x, y) {
      part(() => {
        poly([[x, y], [x + 6, y - 3], [x + 12, y], [x + 6, y + 3]], 1);
        poly([[x, y], [x + 6, y + 3], [x + 6, y + 10], [x, y + 7]], 0.8);
        poly([[x + 6, y + 3], [x + 12, y], [x + 12, y + 7], [x + 6, y + 10]], 0.5);
        path([[x, y], [x + 6, y + 3], [x + 12, y]], 0, 1);
        line(x + 6, y + 3, x + 6, y + 10, 0, 1);
        line(x + 1.5, y + 1.5, x + 5, y + 3.3, 0.4, 2);
      });
    }
    function goya(cx, cy, r, rot) {
      part(() => {
        paint(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
          const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
          const side = dx * Math.cos(rot) + dy * Math.sin(rot);
          const bump = Math.cos(Math.atan2(dy, dx) * 11) * 0.8;
          if (side > 1.5 || d > r + bump || d < r * 0.35) return null;
          if (d > r - 2.4) return noise(x * 2, y * 2) < 16 ? 0.9 : 0.14;
          if (d > r - 3.8) return 0.55;
          if (d < r * 0.35 + 0.8) return 0;
          return 1;
        });
      });
    }
    const pork = p => part(() => {
      poly(p, [0.15, 0.6]);
      line(p[0][0] + 2, p[0][1] - 0.5, p[1][0] - 1, p[1][1] + 1.5, 1, 2);
    });
    egg(22, 46, 8, 6);
    egg(49, 47, 9, 6);
    cube(30, 31);
    pork([[13, 46], [23, 40], [28, 46], [18, 52]]);
    goya(25, 39, 9, 1.2);
    goya(47, 38, 9, 2.0);
    cube(14, 44);
    goya(37, 48, 9.5, 1.5);
    egg(36, 39, 7, 5);
    pork([[45, 46], [56, 42], [59, 48], [49, 53]]);
    cube(20, 49);
    goya(52, 51, 7, 1.0);
    // 踊る鰹節
    for (const [x, y, o] of [[24, 34, 0], [35, 28, 1.7], [46, 32, 3.1], [33, 41, 4.4], [50, 40, 5.2]]) {
      const lift = Math.round(2 + 2 * Math.sin(ph * 2 + o));
      const tw = Math.sin(ph * 3 + o) * 3;
      part(() => {
        poly([[x - 5, y - lift + tw], [x - 1, y - 3 - lift], [x + 5, y - 1 - lift - tw], [x + 2, y + 2 - lift], [x - 1, y - lift]], (px, py) => noise(px * 2, py) < 22 ? 0.2 : 0.75);
        line(x - 3, y - lift + tw / 2, x + 3, y - 1 - lift - tw / 2, 1, 1);
      }, 2);
    }
    steam(17, 27, f, 0.2, 15);
    steam(56, 25, f, 0.7, 15);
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
return goya_champuru_mono;
},
function(){
const sata_andagi_mono = (() => {
  // サーターアンダギー 1bit 12fps 48コマ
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
    part(() => poly([[4, 54], [36, 40], [68, 53], [37, 69]], [0.82, 1]));
    path([[8, 55], [37, 66], [64, 54]], 0, 1);
    path([[9, 53.5], [37, 64], [63, 52.5]], 0.45, 1);
    function ball(cx, cy, rx, ry, tilt) {
      part(() => {
        ell(cx, cy, rx, ry, [0.08, 0.7]);
        ell(cx, cy, rx - 1.5, ry - 1.5, (x, y) => {
          const v = noise(x * 2.2, y * 2.2);
          return v < 8 ? 0 : v > 95 ? 1 : null;
        });
      });
      const mx = cx + tilt, my = cy - ry * 0.35;
      part(() => poly([[mx - 10, my - 2], [mx - 3, my - 2], [mx - 2, my - 8], [mx + 2, my - 3], [mx + 7, my - 6], [mx + 4, my], [mx + 10, my + 3], [mx + 2, my + 2], [mx + 3, my + 8], [mx - 2, my + 3], [mx - 7, my + 6], [mx - 4, my + 1]], [0.68, 1]), 2.3);
      line(mx - 5, my, mx + 4, my + 1, 0, 1);
      line(mx - 1, my - 3, mx + 1, my + 3, 0, 1);
      // 砂糖粒
      for (let i = 0; i < 14; i++) {
        const x = cx + ((i * 7) % 17 - 8) * rx / 11, y = cy + ((i * 5) % 13 - 3) * ry / 11;
        if (i % 4) put(x, y, 0, 2);
        else { put(x, y, 1, 2); put(x + 1, y + 1, 0, 1); }
      }
    }
    ball(22, 49, 14, 12, -2);
    ball(50, 49, 14, 12, 2);
    const hop = Math.max(0, Math.sin(ph * 2));
    const squash = Math.sin(ph * 2) < -0.5 ? 1 : 0;
    ball(36 + Math.round(Math.sin(ph) * 2), 31 - Math.round(hop * 11) + squash, 14 + squash, 12.5 - squash, 0);
    sparkle(18, 45, f, 0);
    sparkle(55, 44, f, 8);
    sparkle(43, 56, f, 16);
    sparkle(58, 22, f, 12);
    sparkle(13, 26, f, 3);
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
return sata_andagi_mono;
},
function(){
const sasa_dango_mono = (() => {
  // 笹団子 1bit 12fps 48コマ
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
    const sway = Math.sin(ph) * 4;
    const sx = y => sway * (y - 6) / 60;
    const straw = (x0, y0, x1, y1) => {
      line(x0, y0, x1, y1, 0, 4);
      line(x0, y0, x1, y1, 1, 2);
    };
    function dango(x, y, r, len) {
      const tx = x + sx(y), bx = x + (x - 36) * 0.25 + sx(y + len);
      straw(36 + sx(9), 9, tx, y - 4);
      part(() => {
        const mx = (tx + bx) / 2, my = y + len / 2;
        poly([[tx - 1, y - 7], [tx + 2, y - 7], [tx + 2, y], [tx - 2, y]], 0.4);
        chain([[tx, y], [mx, my], [bx, y + len]], 3, r, [0.1, 0.75]);
        chain([[mx, my], [bx, y + len]], r, 2, [0.1, 0.75]);
        line(tx, y, mx - 2, my, 1, 2);
        line(mx - 2, my, bx - 1, y + len - 1, 0, 2);
        path(bez([tx + 1, y + 3], [mx + r, my], [bx + 1, y + len - 3]), 0, 1);
        for (const t of [0.22, 0.52, 0.8]) {
          const cx = tx + (bx - tx) * t, cy = y + len * t, w = t < 0.5 ? 3 + (r - 3) * t * 2 : r + (2 - r) * (t - 0.5) * 2;
          line(cx - w, cy, cx + w, cy + 1, 0, 6);
          line(cx - w, cy, cx + w, cy + 1, 1, 3);
        }
      });
    }
    dango(21, 20, 7, 33);
    dango(51, 20, 7, 33);
    dango(36, 16, 7, 30);
    // 手前の開いた一本
    const ox = sx(50);
    straw(36 + sway * 0.05, 9, 39 + ox, 31);
    part(() => {
      chain(bez([36 + ox, 52], [20 + ox, 45], [19 + ox, 31]), 4.5, 1, [0.25, 0.9]);
      chain(bez([44 + ox, 52], [58 + ox, 48], [59 + ox, 34]), 4.5, 1, [0.25, 0.9]);
    });
    path(bez([36 + ox, 51], [24 + ox, 44], [20 + ox, 34]), 0, 1);
    path(bez([44 + ox, 51], [55 + ox, 47], [58 + ox, 36]), 0, 1);
    // 緑の餅
    part(() => {
      ell(40 + ox, 43, 9, 13, [0.45, 1]);
      ell(40 + ox, 43, 8, 12, (x, y) => noise(x * 2, y * 2) < 9 ? 0.15 : null);
    });
    ell(37 + ox, 37, 1.8, 2.8, 1);
    part(() => {
      poly([[30 + ox, 49], [40 + ox, 53], [50 + ox, 48], [46 + ox, 60], [40 + ox, 67], [35 + ox, 59]], [0.15, 0.8]);
      line(40 + ox, 54, 40 + ox, 65, 1, 2);
      for (const d of [-1, 1]) line(40 + ox, 62, 40 + ox + d * 6, 55, 0, 1);
      line(32 + ox, 54, 49 + ox, 54, 0, 7);
      line(32 + ox, 54, 49 + ox, 54, 1, 3);
    });
    part(() => {
      ell(36 + sx(9), 9, 4, 3.5, [0.55, 1]);
      line(33 + sx(9), 9, 39 + sx(9), 10, 0, 1);
      line(32 + sx(9), 8, 26 + sx(9), 4, 1, 2);
      line(40 + sx(9), 8, 47 + sx(9), 5, 1, 2);
    });
    sparkle(43 + ox, 38, f, 6);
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
return sasa_dango_mono;
},
function(){
const pumpkin_pie_mono = (() => {
  // パンプキンパイ 1bit 12fps 48コマ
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
    part(() => {
      ell(36, 57, 30, 10, [0.4, 0.95]);
      for (let i = 0; i < 22; i++) {
        const a = i / 22 * 6.283;
        part(() => ell(36 + Math.cos(a) * 29, 52 + Math.sin(a) * 11.5, 3, 2.6, [0.55, 1]), 1.5);
      }
    });
    for (let x = 12; x < 62; x += 5) line(x, 62 + (x < 20 || x > 52 ? -2 : 1), x + 1, 65 - (x < 20 || x > 52 ? 2 : 0), 0, 2);
    part(() => ell(36, 52, 25.5, 9.5, (x, y, nx, ny) => shade([0.22, 0.75], nx * 0.5, ny * 0.6)));
    // 切り取られた跡
    part(() => {
      poly([[36, 52], [23, 63], [32, 66], [42, 66], [50, 62]], 0.06);
      poly([[36, 52], [27, 60], [45, 60]], 0.3);
    });
    const b = Math.round(Math.sin(ph) * 1.5);
    part(() => {
      poly([[14, 27 + b], [48, 40 + b], [48, 46 + b], [14, 33 + b]], 0.3);
      poly([[14, 33 + b], [48, 46 + b], [48, 49 + b], [14, 36 + b]], 0.85);
      poly([[48, 40 + b], [61, 27 + b], [61, 36 + b], [48, 49 + b]], 0.5);
      poly([[14, 27 + b], [33, 21 + b], [61, 27 + b], [48, 40 + b]], [0.55, 0.85]);
      path([[14, 27 + b], [48, 40 + b], [61, 27 + b]], 0, 1);
      path([[14, 33 + b], [48, 46 + b]], 0, 2);
      line(48, 40 + b, 48, 49 + b, 0, 2);
    });
    for (let i = 0; i <= 5; i++) part(() => ell(61 - i * 2.6, 27 + i * 2.6 + b, 3.4, 3, [0.55, 1]), 1.8);
    const w = Math.round(Math.sin(ph * 4) * 1.4);
    const cream = (x, y, nx, ny) => (nx * 0.5 + ny > 0.45 ? 0.7 : 1);
    part(() => ell(36, 27 + b, 11, 5.5, cream), 2.5);
    part(() => ell(36 + w * 0.5, 22 + b, 8, 5, cream), 1.8);
    part(() => {
      ell(36 + w, 17 + b, 5, 4, cream);
      poly([[33 + w, 15 + b], [39 + w, 15 + b], [39 + w * 2, 9 + b]], 1);
    }, 1.8);
    path(bez([29, 26 + b], [35, 30 + b], [44, 27 + b]), 0, 1);
    path(bez([31 + w, 21 + b], [36 + w, 23.5 + b], [42 + w, 21 + b]), 0, 1);
    for (const p of [[32, 25], [40, 24], [36 + w, 16], [44, 28]]) put(p[0], p[1] + b, 0, 2);
    steam(13, 22, f, 0, 15);
    steam(58, 20, f, 0.5, 14);
    sparkle(22, 30 + b, f, 3);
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
return pumpkin_pie_mono;
},
function(){
const tajine_pot_dish_mono = (() => {
  // タジン鍋料理 1bit 12fps 48コマ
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
    part(() => ell(36, 57, 30, 11, [0.08, 0.65]));
    part(() => {
      ell(36, 53, 30, 9, [0.3, 0.9]);
      ell(36, 53, 25.8, 7.2, 0);
      ell(36, 53, 25, 6.5, 0.3);
    });
    for (let x = 12; x <= 60; x += 6) {
      const y = Math.round(58 + 5 * Math.sqrt(1 - ((x - 36) / 30) ** 2));
      part(() => poly([[x - 2.2, y], [x, y - 2.2], [x + 2.2, y], [x, y + 2.2]], 1), 1.5);
      put(x, y, 0, 2);
    }
    for (const m of [[26, 49, 9, 6.5], [46, 48, 10, 7], [36, 46, 9, 7]]) {
      part(() => {
        ell(m[0], m[1], m[2], m[3], [0.25, 0.9]);
        for (let i = 0; i < 6; i++) put(m[0] + (i * 5) % 11 - 5, m[1] + (i * 3) % 7 - 3, 0, 2);
      });
    }
    part(() => seg(50, 45, 55, 41, 1.6, 2.2, [0.7, 1]));
    // レモンの輪切り
    for (const l of [[18, 51], [41, 53]]) {
      part(() => {
        ell(l[0], l[1], 7, 5, 1);
        ell(l[0], l[1], 5.6, 3.9, 0);
        ell(l[0], l[1], 4.8, 3.2, 0.9);
        for (let a = 0; a < 6; a++) line(l[0], l[1], l[0] + Math.cos(a * 1.047) * 4.6, l[1] + Math.sin(a * 1.047) * 3, 0, 1);
        put(l[0], l[1], 1, 3);
      });
    }
    for (const o of [[29, 54], [52, 53], [33, 42], [51, 45]]) {
      part(() => {
        ell(o[0], o[1], 3.4, 2.8, [0.02, 0.45]);
        put(o[0] - 1.2, o[1] - 1, 1, 2);
      });
    }
    for (const l of [[23, 45, 26, 44], [40, 48, 43, 50], [45, 43, 47, 45]]) line(l[0], l[1], l[2], l[3], 0, 2);
    // 持ち上がる三角帽子の蓋
    const up = Math.round(1.5 + 1.5 * Math.sin(ph));
    const t = Math.round(Math.sin(ph * 2));
    const by = 32 - up, ax = 41 + t, ay = 9 - up;
    part(() => {
      const L = bez([14, by], [31, by - 8], [ax - 4, ay + 2]);
      const R = bez([ax + 4, ay + 2], [46, by - 12], [60, by - 5]);
      poly(L.concat(R, bez([60, by - 5], [40, by + 9], [14, by], 10)), (x, y) => {
        const v = (x - ax) * 0.9 / (y - ay + 8);
        const k = clamp(0.62 - v * 0.6, 0.1, 0.95);
        const d = y - ay - (x - 36) * (x - 36) * -0.006 + (x - 36) * 0.12;
        if (d > 18 && d < 22) return ((x + y) % 6 < 3 ? 1 : 0);
        if (d > 16 && d < 24) return d < 17 || d > 23 ? 0 : 1;
        if (d > 7 && d < 10) return d < 7.6 || d > 9.4 ? 0 : 1;
        return k * 0.8;
      });
      path(bez([17, by - 1], [31, by - 8], [ax - 4, ay + 4]), 1, 1);
    });
    part(() => {
      ell(ax, ay, 5, 3.5, [0.4, 1]);
      ell(ax - 1.5, ay - 1, 1.5, 1, 1);
    });
    steam(14, 41, f, 0, 18);
    steam(56, 38, f, 0.4, 19);
    steam(31, 41, f, 0.75, 9);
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
return tajine_pot_dish_mono;
},
function(){
const nasi_goreng_mono = (() => {
  // ナシゴレン 1bit 12fps 48コマ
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
    part(() => {
      ell(36, 53, 32, 15, [0.5, 1]);
      ell(36, 52, 26.6, 11.6, 0);
      ell(36, 52, 26, 11, (x, y, nx, ny) => ny < -0.4 ? 0.6 : 0.9);
    });
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * 6.283;
      put(36 + Math.cos(a) * 29.2, 53 + Math.sin(a) * 13, 0, 3);
    }
    for (const c of [[15, 36, 9, 8], [57, 35, 9, 8]]) {
      part(() => {
        ell(c[0], c[1], c[2], c[3], [0.7, 1]);
        for (let i = 0; i < 9; i++) {
          const x = c[0] + (i * 5) % 11 - 5, y = c[1] + (i * 3) % 9 - 4;
          put(x, y, 0, 2); put(x - 0.8, y - 0.8, 1, 2);
        }
      });
    }
    // 炒め飯
    part(() => {
      ell(36, 46, 23, 15, [0.15, 0.7]);
      for (let y = 32; y < 60; y += 2) {
        for (let x = 15 + (y % 4); x < 59; x += 3) {
          const nx = (x - 36) / 21, ny = (y - 46) / 13;
          if (nx * nx + ny * ny > 1) continue;
          const v = noise(x, y);
          if (v < 14) put(x, y, 0, 3);
          else if (v < 62) { put(x, y, 1, 2); put(x + 0.6, y + 0.9, 0, 2); }
        }
      }
    });
    // 目玉焼き
    const w = Math.round(Math.sin(ph * 4) * 1.3);
    part(() => {
      ell(35, 34, 16, 8, (x, y, nx, ny) => ny > 0.5 ? 0.75 : 1);
      ell(25, 37, 7, 5, 1); ell(46, 36, 6, 5, 1);
    });
    part(() => ell(35 + w, 31 - Math.abs(w) * 0.5, 7.5 + Math.abs(w) * 0.4, 6.5 - Math.abs(w) * 0.4, [0.12, 0.8]));
    ell(32 + w, 29, 1.6, 1.3, 1);
    // 胡瓜
    for (const c of [[13, 54], [19, 59], [27, 61]]) {
      part(() => {
        ell(c[0], c[1], 6, 4.5, 0.12);
        ell(c[0], c[1] - 0.5, 4.6, 3.2, 1);
        ell(c[0], c[1] - 0.5, 2.2, 1.6, 0.65);
        put(c[0] - 1, c[1] - 1, 0, 1); put(c[0] + 1, c[1], 0, 1);
      });
    }
    // トマト
    for (const t of [[52, 57], [59, 52]]) {
      part(() => {
        poly([[t[0] - 8, t[1] - 2], [t[0] + 5, t[1] - 7], [t[0] + 5, t[1] - 1], [t[0], t[1] + 4], [t[0] - 5, t[1] + 3]], [0.05, 0.5]);
        line(t[0] - 6, t[1] - 2, t[0] + 3, t[1] - 5, 1, 2);
        put(t[0] - 1, t[1] - 0.5, 1, 2); put(t[0] + 2, t[1] - 2.5, 1, 2);
      });
    }
    steam(26, 25, f, 0, 16);
    steam(48, 24, f, 0.5, 16);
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
return nasi_goreng_mono;
},
function(){
const raclette_cheese_mono = (() => {
  // ラクレット 1bit 12fps 48コマ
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
    part(() => {
      ell(37, 59, 31, 9, [0.15, 0.6]);
      ell(37, 58, 26.6, 6.6, 0);
      ell(37, 58, 26, 6, 0.3);
    });
    for (const p of [[50, 57, 11, 8], [28, 60, 10, 7], [61, 55, 6, 6]]) {
      part(() => {
        ell(p[0], p[1], p[2], p[3], [0.4, 0.95]);
        for (let i = 0; i < 4; i++) put(p[0] + (i * 7) % 9 - 4, p[1] + (i * 5) % 7 - 3, 0, 2);
      });
    }
    part(() => {
      ell(14, 59, 4, 6, [0.05, 0.55]);
      for (let i = 0; i < 6; i++) put(13 + (i % 2) * 2, 55.5 + i * 1.5, 1, 1);
    });
    // 傾いた半円のチーズ
    part(() => {
      const top = bez([4, 20], [9, -2], [40, 6], 10);
      poly(top.concat([[51, 27], [15, 41]]), (x, y) => noise(x * 2, y * 2) < 14 ? 0.7 : 0.25);
    });
    part(() => poly([[6, 21], [39, 8], [49, 26], [15, 39]], [0.75, 1]));
    for (const h of [[17, 25, 2.5], [29, 17, 2], [34, 27, 3], [22, 32, 1.6]]) {
      ell(h[0], h[1], h[2], h[2] * 0.8, 0);
      ell(h[0] + 0.5, h[1] + 0.6, h[2] - 0.7, h[2] * 0.8 - 0.6, 0.7);
    }
    line(9, 22, 37, 11, 1, 2);
    // とろける流れ
    const s = Math.sin(ph);
    part(() => {
      poly([[14, 38], [49, 24], [52, 32], [50, 37], [47, 33], [40, 36], [33, 40], [31, 45 + s * 2], [28, 40], [22, 42], [18, 47 + Math.sin(ph + 2) * 2], [15, 43]], (x, y) => y - (38 - (x - 14) * 0.4) < 3 ? 1 : 0.82);
      chain([[46, 27], [50, 36], [48 + s, 44], [49, 54]], 5.5, 3.5 - s * 0.8, [0.6, 1]);
      ell(49, 52, 10 + s, 4.5, [0.6, 1]);
      chain([[42, 53], [39, 57 + s]], 2.5, 2, [0.6, 1]);
      chain([[58, 53], [59, 57 - s]], 2.5, 1.8, [0.6, 1]);
    });
    for (let k = 0; k < 2; k++) {
      const t = ((f % 24) / 24 + k * 0.5) % 1;
      const y = 29 + t * 22, x = 46 + Math.min(1, t * 2.5) * 3;
      line(x + 1, y + 1, x + 1, y + 5, 0, 2);
      line(x, y, x, y + 4, 1, 2);
    }
    ell(46, 50, 2.5, 1, 1);
    steam(62, 42, f, 0, 17);
    steam(10, 53, f, 0.5, 8);
    sparkle(26, 14, f, 2);
    sparkle(55, 51, f, 14);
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
return raclette_cheese_mono;
},
function(){
const croquembouche_mono = (() => {
  // クロカンブッシュ 1bit 12fps 48コマ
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
    part(() => ell(36, 64, 27, 4.5, [0.35, 1]));
    const rows = [[7, 58], [6, 51], [5, 44], [4, 37], [3, 30], [2, 23], [1, 16]];
    for (const [n, y] of rows) {
      for (let i = 0; i < n; i++) {
        const x = 36 + (i - (n - 1) / 2) * 7.2;
        part(() => {
          ell(x, y, 4.8, 4.6, [0.55, 1.05]);
          ell(x - 0.5, y - 2.5, 3, 1.5, 0.1);
          put(x - 2, y - 3, 1, 2);
        }, 2);
      }
    }
    // 飴の糸
    const threads = [[[12, 58], [30, 68], [59, 51]], [[15, 50], [40, 56], [52, 36]], [[20, 42], [34, 46], [50, 29]], [[25, 29], [40, 34], [41, 18]], [[55, 58], [30, 36], [30, 17]], [[24, 62], [56, 46], [36, 8]]];
    threads.forEach((t, k) => {
      const p = bez(t[0], t[1], t[2], 14);
      path(p, 0, 3);
      for (let i = 0; i < p.length - 1; i++) {
        const lit = (i + k * 3 - Math.floor(f / 2) + 24) % 8;
        line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 1, lit < 2 ? 2 : 1);
        if (lit === 0) { put(p[i][0], p[i][1], 0, 4); put(p[i][0], p[i][1], 1, 2); }
      }
    });
    const bloom = (x, y, tone) => {
      part(() => {
        for (let a = 0; a < 5; a++) ell(x + Math.cos(a * 1.2566 - 1.57) * 2.6, y + Math.sin(a * 1.2566 - 1.57) * 2.6, 2.1, 2.1, tone);
        ell(x, y, 1.6, 1.6, tone > 0.8 ? 0 : 1);
      }, 2);
    };
    part(() => { seg(13, 60, 8, 55, 2, 1, [0.1, 0.6]); seg(60, 61, 65, 57, 2, 1, [0.1, 0.6]); });
    bloom(14, 60, 0.45);
    bloom(58, 61, 1);
    bloom(46, 47, 0.45);
    bloom(26, 37, 1);
    bloom(42, 24, 0.45);
    bloom(36, 8, 1);
    sparkle(19, 45, f, 0);
    sparkle(56, 38, f, 8);
    sparkle(24, 17, f, 16);
    sparkle(48, 14, f, 5);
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
return croquembouche_mono;
}
]);
