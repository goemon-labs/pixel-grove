window.pixelBatch("4221-mono",[
function(){
const calligrapher_mono = (() => {
  // 書道家 1bit 12fps 48コマ
  const S = 156, K = 1.94, OX = 8, OY = 8, N = 48, NN = S * S;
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
    const skin = [0.75, 1.05];
    const hair = [0, 0.3];
    const navy = [0.02, 0.42];
    const u = (f + 20) % 48;
    const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    const sw = u < 34 ? ease((u - 10) / 10) : 1 - ease((u - 34) / 14);
    const deg = a => a * Math.PI / 180;
    const a = deg(8 + sw * 105);
    const px = 44 - Math.round(sw * 9), py = 44;
    const P = d => [px + Math.sin(a) * d, py - Math.cos(a) * d];
    const tail = bez([20, 17], [6, 16], [8 - sw * 3, 36 + Math.sin(ph * 2) * 2], 10);
    part(() => chain(tail, 5, 1.5, hair));
    path(tail.slice(2, 8), 1, 1);
    // 袴
    part(() => {
      poly([[18, 46], [35, 46], [43, 65], [11, 65]], navy);
      for (const x of [[22, 17], [27, 27], [32, 37]]) { line(x[0], 49, x[1], 64, 0, 2); line(x[0] + 1.2, 49, x[1] + 1.2, 64, 1, 1); }
    });
    part(() => { ell(17, 66, 6, 2.6, [0.75, 1]); ell(37, 66, 6, 2.6, [0.75, 1]); });
    part(() => poly([[18, 33], [35, 33], [37, 48], [16, 48]], [0.72, 1.1]));
    part(() => seg(16, 47, 37, 47, 1.8, 1.8, 0), 1.5);
    path([[24, 40], [27, 33], [31, 40]], 0, 2);
    // たすき
    for (const l of [[19, 34, 34, 45], [34, 34, 19, 45]]) {
      line(l[0], l[1], l[2], l[3], 0, 5);
      line(l[0], l[1], l[2], l[3], 0.4, 2);
    }
    // 頭
    part(() => ell(27, 22, 13, 12, skin));
    part(() => {
      ell(26, 17, 14.5, 10, (x, y, nx, ny) => y > 17 && x > 19 ? null : shade(hair, nx, ny));
      poly([[13, 16], [22, 14], [18, 29], [14, 24]], 0.08);
      poly([[19, 14], [42, 15], [40, 20], [36, 16], [32, 20], [29, 16], [22, 21]], 0.08);
    });
    path(bez([18, 14], [21, 9], [30, 9]), 1, 2);
    part(() => ell(15, 15, 3, 4, 0.55), 1.8);
    put(14, 13.5, 1, 2);
    eye(27, 22); eye(36, 22);
    line(26, 20, 29.5, 20, 0, 2); line(35, 20, 38.5, 20, 0, 2);
    ell(24, 28, 2, 1.2, 0.6); ell(38, 28, 1.6, 1.2, 0.6);
    line(32, 29, 34, 29, 0, 2);
    // 墨の弧
    if (u >= 12 && u < 40) {
      const from = deg(8 + 105 * ease((u - 24) / 16));
      post(() => {
        for (let t = from; t <= a; t += 0.035) {
          const k = (t - from) / (a - from + 0.01);
          const r = 33 + Math.sin(t * 7) * 0.6;
          const x = px + Math.sin(t) * r, y = py - Math.cos(t) * r;
          ell(x, y, 0.8 + k * 2.8, 0.8 + k * 2.8, 0);
          if (noise(Math.round(t * 40), 3) > 72) put(x + Math.sin(t) * 2, y - Math.cos(t) * 2, 1, 2);
        }
      }, 1.6);
    }
    // 大筆
    part(() => {
      const s = P(-13), e = P(20);
      seg(s[0], s[1], e[0], e[1], 2.4, 2.4, [0.65, 1.1]);
      ell(s[0], s[1], 2.8, 2.8, [0, 0.4]);
    });
    part(() => {
      const c0 = P(19), c1 = P(23);
      seg(c0[0], c0[1], c1[0], c1[1], 4.2, 4.2, (x, y) => noise(x * 2, y * 2) < 30 ? 0 : 0.55);
    });
    part(() => {
      const b0 = P(25), b1 = P(29), b2 = P(37);
      const bend = Math.sin(a) * 2 * (sw > 0 && sw < 1 ? 1 : 0.3);
      seg(b0[0], b0[1], b1[0], b1[1], 4, 5, [0.8, 1.1]);
      seg(b1[0], b1[1], b2[0] - bend, b2[1] + bend, 5, 0.8, 0);
      line(b1[0], b1[1], b2[0] - bend, b2[1] + bend, 1, 1);
    });
    // 腕と手
    const h1 = P(-4), h2 = P(8);
    part(() => chain([[19, 37], [21, 47], h1], 4.4, 3.4, [0.65, 1.1]));
    part(() => ell(h1[0], h1[1], 3.2, 3, skin));
    part(() => chain([[34, 36], [40, 40 + sw * 4], h2], 4.4, 3.2, [0.65, 1.1]));
    part(() => ell(h2[0], h2[1], 3.2, 3, skin));
    if (u >= 17 && u < 34) {
      const t = (u - 17) / 17;
      for (const d of [[57, 50, 9, 6], [50, 57, 4, 9], [62, 40, 5, -4], [59, 58, 7, 8], [44, 61, -3, 6]]) {
        const x = d[0] + d[2] * t, y = d[1] + d[3] * t + t * t * 3, r = 2.2 * (1 - t * 0.6);
        post(() => ell(x, Math.min(y, 67), r, r, 0), 1.6);
      }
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
return calligrapher_mono;
},
function(){
const gyoji_referee_mono = (() => {
  // 相撲の行司 1bit 12fps 48コマ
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
    const skin = [0.75, 1.05];
    const gold = [0.55, 1.05];
    const black = [0, 0.28];
    const lift = clamp(0.5 - 0.85 * Math.cos(ph), 0, 1);
    const L = Math.round(lift * 11);
    // 金襴の織り模様
    const brocade = (x, y) => {
      const u = Math.floor(x + y + 80) % 8, v = Math.floor(x - y + 80) % 8;
      if (u <= 0 && v % 4 === 0) return 1;
      if ((u === 0 && (v === 1 || v === 7)) || (v === 0 && (u === 1 || u === 7))) return 1;
      return x < 24 ? 0.4 : x < 38 ? 0.26 : 0.14;
    };
    part(() => {
      poly([[19, 46], [43, 46], [49, 65], [13, 65]], brocade);
      line(31, 52, 31, 65, 0, 2); line(24, 50, 20, 64, 0, 2); line(38, 50, 42, 64, 0, 2);
    });
    part(() => { ell(21, 66, 6, 2.6, [0.75, 1]); ell(41, 66, 6, 2.6, [0.75, 1]); });
    part(() => poly([[20, 34], [42, 34], [43, 49], [19, 49]], brocade));
    part(() => poly([[25, 34], [31, 44], [37, 34]], 1), 1.8);
    path([[24, 34], [31, 46], [38, 34]], 0, 4);
    path([[24, 34], [31, 46], [38, 34]], 1, 1);
    part(() => seg(19, 48, 43, 48, 2.4, 2.4, gold));
    for (let x = 22; x < 42; x += 4) put(x, 48, 0, 2);
    part(() => {
      poly([[20, 35], [12, 41], [7, 53], [16, 56], [22, 44]], brocade);
      line(8, 52.4, 16, 55, 1, 3);
    });
    part(() => ell(11, 56, 3, 3, skin));
    // 頭
    part(() => ell(30, 25, 12.5, 11, skin));
    part(() => { poly([[17, 20], [22, 17], [21, 31], [18, 29]], 0.05); poly([[38, 17], [43, 20], [42, 29], [39, 31]], 0.05); });
    part(() => {
      poly([[18, 19], [19, 10], [24, 4], [33, 3], [40, 7], [42, 19], [30, 16]], black);
      line(23, 8, 29, 5, 1, 2);
      seg(18, 18, 42, 18, 1.8, 1.8, black);
      line(19, 17.6, 41, 17.6, 1, 1);
    });
    line(19, 20, 25, 35, 0, 2); line(41, 20, 35, 35, 0, 2);
    part(() => { ell(30, 36.5, 1.8, 1.8, 1); }, 1.5);
    eye(24, 24); eye(34, 24);
    line(22, 22, 27, 21, 0, 2); line(33, 21, 38, 22, 0, 2);
    ell(21.5, 30, 2, 1.2, 0.6); ell(38.5, 30, 2, 1.2, 0.6);
    if (f % 24 < 12) ell(30, 32, 2.2, 2, 0);
    else line(28, 32, 32, 32, 0, 2);
    // 軍配を持つ腕
    const hx = 49, hy = 47 - L;
    part(() => chain([[40, 37], [47, 44 - L * 0.4], [hx, hy]], 4.6, 4, gold));
    part(() => poly([[41, 37], [49, 41 - L * 0.5], [47, 54 - L * 0.7], [40, 48 - L * 0.3]], brocade));
    part(() => seg(hx, hy + 6, hx + 3, hy - 12, 1.6, 1.6, [0.1, 0.6]));
    const fx = hx + 5, fy = hy - 20;
    part(() => {
      ell(fx, fy - 4, 10, 9, gold);
      ell(fx - 1, fy + 5, 7.5, 6.5, gold);
    });
    ell(fx, fy - 4, 8, 7, black);
    ell(fx - 1, fy + 5, 5.5, 4.5, black);
    ell(fx, fy - 3, 3.8, 3.8, 1);
    ell(fx, fy - 3, 2.2, 2.2, 0.35);
    line(fx - 5.5, fy - 6, fx - 2, fy - 9.5, 1, 2);
    part(() => ell(hx + 0.5, hy, 3.4, 3.2, skin));
    const t = Math.sin(ph - 1) * 3;
    part(() => {
      chain([[hx, hy + 7], [hx - 2 + t, hy + 12], [hx - 2 + t * 1.5, hy + 15]], 1, 2.6, [0.25, 0.8]);
      chain([[hx + 1, hy + 7], [hx + 5 + t * 0.6, hy + 11], [hx + 6 + t, hy + 14]], 1, 2.4, [0.25, 0.8]);
      ell(hx, hy + 7, 2, 2, 1);
    });
    line(hx - 2 + t, hy + 12, hx - 2 + t * 1.5, hy + 16, 0, 1);
    line(hx + 5 + t * 0.6, hy + 11, hx + 6 + t, hy + 15, 0, 1);
    sparkle(fx + 6, fy - 9, f, 4);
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
return gyoji_referee_mono;
},
function(){
const yamabushi_mono = (() => {
  // 山伏 1bit 12fps 48コマ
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
    const skin = [0.6, 1];
    const white = [0.68, 1.12];
    const black = [0, 0.28];
    const puff = (f % 24) < 16 ? 1 : 0;
    // 錫杖
    part(() => seg(8, 19, 8, 67, 1.4, 1.4, [0.15, 0.7]));
    part(() => {
      paint(2, 4, 14, 18, (x, y) => {
        const d = Math.hypot((x - 8) / 5.6, (y - 11) / 7);
        return d <= 1 && d > 0.62 ? (x + y < 19 ? 1 : 0.6) : null;
      });
      seg(8, 5, 8, 17, 0.8, 0.8, 0.8);
      ell(8, 5, 1.8, 2, [0.5, 1]); ell(8, 18, 2.6, 1.8, [0.5, 1]);
    });
    const j = Math.round(Math.sin(ph * 4));
    for (const x of [4, 12]) part(() => paint(x - 3, 14, x + 3, 21, (X, Y) => {
      const d = Math.hypot(X - x - (x < 8 ? j : -j) * 0.5, Y - 17);
      return d <= 2.8 && d > 1.3 ? 1 : null;
    }), 1.6);
    // 脚と胴
    for (const x of [20, 34]) part(() => {
      seg(x, 56, x, 62, 4, 3.4, white);
      ell(x + 1, 66, 5.5, 2.4, [0.1, 0.65]);
      line(x - 2.5, 59, x + 2.5, 60, 0, 2);
    });
    part(() => {
      poly([[17, 44], [36, 44], [42, 58], [29, 59], [27, 54], [25, 59], [12, 58]], [0.55, 1]);
      line(21, 47, 18, 57, 0, 2); line(33, 47, 36, 57, 0, 2); line(27, 47, 27, 53, 0, 1);
    });
    part(() => poly([[17, 33], [35, 33], [38, 47], [15, 47]], white));
    part(() => seg(15, 46, 38, 46, 2, 2, black));
    for (const s of [[21, 24], [35, 31]]) {
      line(s[0], 33, s[1], 44, 0, 5);
      line(s[0], 33, s[1], 44, 1, 1);
    }
    // 梵天
    for (const p of [[22, 37], [23, 43], [33, 37], [32, 43]]) {
      part(() => {
        ell(p[0], p[1], 3, 3, (x, y, nx, ny) => noise(x * 2.5, y * 2.5) < 22 ? 0 : shade([0.3, 1], nx, ny));
        put(p[0] - 1, p[1] - 1, 1, 2);
      }, 2);
    }
    part(() => chain([[18, 36], [11, 44], [9, 41]], 4.4, 3, white));
    part(() => ell(8.5, 40, 3, 3, skin));
    // 頭
    part(() => ell(27, 22, 12.5, 11.5, skin));
    part(() => {
      ell(24, 20, 12.5, 11, (x, y, nx, ny) => (y > 16 && x > 20) ? null : shade(black, nx, ny));
      poly([[13, 18], [21, 17], [20, 31], [14, 28]], 0.05);
    });
    path(bez([14, 17], [16, 10], [25, 11]), 1, 2);
    part(() => poly([[27, 8], [32, 6], [37, 8], [38, 14], [32, 15], [27, 13]], 0));
    line(29, 9, 32, 8, 1, 2); line(28, 13, 37, 13, 1, 1);
    line(27, 14, 16, 16, 0, 2); line(38, 14, 39, 19, 0, 2);
    line(28, 19.5, 31.5, 21.5, 0, 3); line(36.5, 21, 39, 19.5, 0, 3);
    line(29, 24, 31, 23, 0, 2); line(31, 23, 33, 24, 0, 2);
    put(38, 23, 0, 2); put(39, 23, 0, 2);
    ell(25, 28, 2.4 + puff * 0.6, 1.8 + puff * 0.5, 0.55);
    // 法螺貝
    part(() => {
      poly([[34, 29], [40, 26], [45, 23], [53, 25], [55, 33], [52, 42], [45, 40], [39, 34], [34, 32]], [0.6, 1.05]);
      line(40, 27, 41, 35, 0, 2); line(45, 24, 44, 39, 0, 2); line(50, 25, 48, 40, 0, 2);
      for (const d of [[42, 29], [47, 28], [47, 34], [42, 33], [51, 29]]) ell(d[0], d[1], 1.3, 1.3, 0.2);
    });
    part(() => {
      ell(53, 34, 4.5, 9, [0.75, 1]);
      ell(54, 34.5, 2.8, 6.7, 0);
      ell(54.3, 34.5, 1.8, 5.4, 0.35);
    });
    part(() => seg(33, 30, 36, 30, 1.4, 1.4, 0.8));
    part(() => chain([[33, 38], [42, 44], [44, 38]], 4.4, 3, white));
    part(() => ell(44, 37, 3.6, 3.4, skin));
    line(43, 35.5, 46, 36, 0, 1); line(43, 37.5, 46, 38, 0, 1);
    // 音の輪
    for (let k = 0; k < 3; k++) {
      const t = (f / 24 + k / 3) % 1, r = 4 + t * 9;
      post(() => paint(54, 34 - r - 1, 54 + r + 1, 34 + r + 1, (x, y) => {
        const d = Math.hypot(x - 54, y - 34), a = Math.atan2(y - 34, x - 54);
        return Math.abs(d - r) <= 0.8 && Math.abs(a) < 1.05 && x > 58 ? (t < 0.5 ? 1 : 0.7) : null;
      }), 1.8);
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
return yamabushi_mono;
},
function(){
const chocolatier_mono = (() => {
  // ショコラティエ 1bit 12fps 48コマ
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
    const skin = [0.75, 1.05];
    const hair = [0.04, 0.45];
    const white = [0.68, 1.12];
    const brown = [0.08, 0.5];
    const s = Math.sin(ph * 2);
    const sx = 35 + Math.round(s * 12);
    part(() => poly([[22, 32], [48, 32], [52, 50], [19, 50]], white));
    part(() => poly([[27, 37], [43, 37], [45, 52], [25, 52]], brown));
    line(28, 37, 24, 32, 0, 3); line(42, 37, 46, 32, 0, 3);
    path([[31, 43], [31, 47], [39, 47], [39, 43], [31, 43]], 1, 1);
    part(() => poly([[31, 32], [35, 36], [39, 32]], 0.15), 1.6);
    part(() => ell(35, 23, 12, 10.5, skin));
    part(() => {
      ell(35, 19, 13.5, 8, (x, y, nx, ny) => y > 19 ? null : shade(hair, nx, ny));
      poly([[22, 18], [27, 17], [25, 29], [22, 26]], 0.15);
      poly([[43, 17], [48, 18], [48, 26], [45, 29]], 0.15);
      poly([[25, 18], [34, 16], [28, 22]], 0.15);
    });
    part(() => {
      ell(29, 9, 6.5, 5.5, white); ell(41, 9, 6.5, 5.5, white); ell(35, 8, 7.5, 6, white);
      poly([[26, 9], [44, 9], [43, 17], [27, 17]], 1);
    });
    line(28, 14, 42, 14, 0, 2);
    line(31, 9, 31, 13, 0, 1); line(35, 8, 35, 13, 0, 1); line(39, 9, 39, 13, 0, 1);
    const blink = f > 44;
    eye(30, 22, blink); eye(39, 22, blink);
    ell(27, 28, 2, 1.2, 0.6); ell(44, 28, 2, 1.2, 0.6);
    path([[33, 29], [34, 30.2], [36, 30.2], [37, 29]], 0, 2);
    // 銀の台
    for (const x of [11, 58]) part(() => seg(x, 57, x, 66, 2.4, 2, [0.2, 0.9]));
    part(() => poly([[11, 45], [61, 45], [68, 57], [4, 57]], (x, y) => ((x + y * 2) % 23 < 4 ? 1 : y < 48 ? 0.72 : 0.9)));
    part(() => poly([[4, 58], [68, 58], [68, 62], [4, 62]], [0.2, 0.75]));
    line(5, 58.6, 67, 58.6, 1, 2);
    part(() => {
      ell(35, 52, 24, 5, (x, y, nx, ny) => ny < -0.45 ? 0.04 : ny > 0.55 ? 0.35 : 0.16);
      ell(13, 54, 5, 2, 0.16);
    });
    const dir = Math.cos(ph * 2) > 0 ? 1 : -1;
    for (const k of [0, 1]) {
      const wx = sx - dir * (10 + k * 7);
      if (wx < 15 || wx > 55) continue;
      const w = bez([wx - dir * 4, 49], [wx + dir * 4, 51 - k], [wx - dir * 2, 55], 8);
      part(() => chain(w, 2.2 - k * 0.6, 1.2, 0.1), 1.6);
      path(w.slice(1, 7), 1, 1);
    }
    line(16, 52, 22, 50, 1, 2); line(46, 55, 53, 54, 1, 2); line(18, 54.5, 26, 54, 1, 1);
    part(() => seg(sx + dir * 2, 48, sx - dir * 4, 38, 1.8, 2.2, [0.4, 1]));
    part(() => {
      poly([[sx - 7, 52], [sx - 5, 45], [sx + 6, 45], [sx + 8, 52]], (x, y) => (x - sx + y + 100) % 11 < 3 ? 1 : y > 49 ? 0.5 : 0.82);
      line(sx - 6, 52, sx + 7, 52, 0, 3);
    });
    part(() => seg(sx + dir * 9, 52, sx + dir * 11, 53, 2.2, 1.4, 0.15));
    // 両腕
    const h = [sx - dir * 4, 37];
    part(() => chain([[47, 35], [55, 42], [h[0] + 3, h[1]]], 4.2, 3, [0.6, 1.1]));
    part(() => chain([[23, 35], [15, 42], [h[0] - 3, h[1] + 1]], 4.2, 3, [0.6, 1.1]));
    part(() => { ell(h[0] - 2.5, h[1], 3.2, 3, skin); ell(h[0] + 2.5, h[1] - 0.5, 3.2, 3, skin); });
    line(h[0], h[1] - 2, h[0], h[1] + 2, 0, 1);
    sparkle(17, 50, f, 0);
    sparkle(53, 51, f, 12);
    sparkle(58, 20, f, 7);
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
return chocolatier_mono;
},
function(){
const tengu_yokai_mono = (() => {
  // 大天狗 1bit 12fps 48コマ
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
    const red = [0.22, 0.72];
    const wing = [0, 0.22];
    const white = [0.68, 1.12];
    const flap = Math.sin(ph * 2);
    const b = Math.round(-Math.cos(ph * 2) * 2);
    for (const d of [-1, 1]) {
      const m = (x, y) => [32 + d * x, y + b];
      const lift = flap * 8;
      part(() => {
        poly([m(7, 33), m(17, 16 - lift * 0.6), m(30, 13 - lift), m(28, 21 - lift * 0.8), m(31, 27 - lift * 0.7), m(27, 33 - lift * 0.5), m(29, 42 - lift * 0.4), m(23, 42 - lift * 0.3), m(24, 52 - lift * 0.2), m(16, 48), m(8, 45)], wing);
        for (const q of [[27, 18], [27, 30], [25, 40], [18, 45]]) {
          const s = m(9, 34), e = m(q[0], q[1] - lift * q[0] / 30);
          line(s[0], s[1], e[0], e[1], 1, 2);
        }
        const s = m(8, 31), c = m(17, 15 - lift * 0.6), e = m(29, 13 - lift);
        chain([s, c, e], 2.2, 1.2, [0.2, 0.7]);
      });
    }
    // 脚と一本歯の下駄
    for (const x of [26, 39]) part(() => {
      seg(x, 52 + b, x, 59 + b, 3.6, 3, white);
      seg(x - 4, 62 + b, x + 4, 62 + b, 1.4, 1.4, [0.4, 0.95]);
      poly([[x - 2, 63 + b], [x + 2, 63 + b], [x + 2, 66 + b], [x - 2, 66 + b]], 0.35);
    });
    part(() => {
      poly([[23, 44 + b], [41, 44 + b], [46, 55 + b], [34, 56 + b], [32, 52 + b], [30, 56 + b], [18, 55 + b]], [0.08, 0.5]);
      line(25, 47 + b, 22, 54 + b, 1, 1); line(39, 47 + b, 42, 54 + b, 1, 1);
    });
    part(() => poly([[23, 33 + b], [41, 33 + b], [43, 46 + b], [21, 46 + b]], white));
    part(() => seg(21, 45 + b, 43, 45 + b, 2, 2, 0));
    line(27, 34 + b, 29, 43 + b, 0, 4); line(38, 34 + b, 36, 43 + b, 0, 4);
    for (const p of [[27, 37], [28, 42], [38, 37], [37, 42]]) part(() => {
      ell(p[0], p[1] + b, 2.6, 2.6, (x, y, nx, ny) => noise(x * 2.5, y * 2.5) < 20 ? 0 : shade([0.35, 1], nx, ny));
    }, 2);
    // 白髪と顔
    part(() => {
      ell(30, 23 + b, 12.5, 12.5, white);
      for (const p of [[21, 30], [23, 34], [42, 32], [20, 24]]) ell(p[0], p[1] + b, 3.8, 3.8, white);
    });
    for (const p of [[20, 24, 21, 31], [23, 27, 25, 34], [21, 19, 19, 23]]) line(p[0], p[1] + b, p[2], p[3] + b, 0, 1);
    part(() => ell(33, 24 + b, 11, 11, red), 3.2);
    part(() => { poly([[20, 16 + b], [30, 11 + b], [44, 16 + b], [36, 17 + b], [31, 15 + b], [26, 20 + b]], 1); });
    part(() => poly([[30, 8 + b], [33, 5 + b], [38, 7 + b], [39, 13 + b], [34, 14 + b], [30, 12 + b]], 0));
    line(32, 8 + b, 34, 7 + b, 1, 2);
    line(26, 17.5 + b, 32, 21 + b, 1, 3); line(40, 21 + b, 45, 17.5 + b, 1, 3);
    for (const x of [29, 40]) {
      ell(x, 23.5 + b, 2.8, 2.4, 0); ell(x, 23.5 + b, 1.8, 1.5, 1); put(x + 0.6, 23.5 + b, 0, 2);
    }
    part(() => { poly([[26, 30 + b], [33, 31 + b], [41, 30 + b], [39, 36 + b], [35, 34 + b], [33, 40 + b], [29, 34 + b]], 1); }, 3.2);
    for (const x of [29, 33, 37]) line(x, 32 + b, x, 35 + b, 0, 1);
    line(30, 31.5 + b, 39, 31.5 + b, 0, 3);
    put(31.5, 32.5 + b, 1, 2); put(36.5, 32.5 + b, 1, 2);
    part(() => { seg(36, 27 + b, 50, 27 + b, 3, 2.8, [0.45, 1]); ell(50, 27 + b, 3.6, 3.4, [0.45, 1]); }, 3.2);
    line(40, 25.5 + b, 49, 25 + b, 1, 2); put(51, 26 + b, 1, 2);
    // 腕と葉団扇
    part(() => chain([[24, 36 + b], [17, 45 + b], [21, 50 + b]], 4, 2.8, white));
    part(() => ell(22, 50 + b, 3, 3, red));
    const wave = Math.sin(ph * 4) * 0.22;
    const hx = 50, hy = 44 + b;
    part(() => chain([[40, 36 + b], [46, 45 + b], [hx, hy]], 4, 2.8, white));
    const R = (a, r) => [hx + 4 + Math.sin(a + wave) * r, hy - 5 - Math.cos(a + wave) * r];
    part(() => {
      seg(hx - 1, hy + 4, hx + 4, hy - 5, 1.3, 1.3, 0.5);
      const pts = [R(3.14, 1)];
      const tips = [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5, 2.1];
      tips.forEach(a => { pts.push(R(a - 0.3, 6), R(a, 13 - Math.abs(a - 0.2) * 1.2)); });
      pts.push(R(2.45, 5));
      poly(pts, [0.4, 0.95]);
      for (const a of tips) {
        const s = R(0, 0), e = R(a, 10 - Math.abs(a - 0.2));
        line(s[0], s[1], e[0], e[1], 0, 2);
      }
    });
    part(() => ell(hx, hy, 3.2, 3.2, red));
    // 風の渦
    for (let k = 0; k < 2; k++) {
      const t = (f / 24 + k * 0.5) % 1;
      const cx = 57 + t * 2 - k * 2, cy = 56 - k * 3 + t * 2, size = 5 + t * 4.5;
      post(() => {
        for (let q = 0; q < 1; q += 0.02) {
          const a = q * 8.5 - f * 0.52 + k * 3, r = size * (0.2 + q * 0.8);
          ell(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, 1.1, 1.1, 1);
        }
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
return tengu_yokai_mono;
},
function(){
const yukionna_mono = (() => {
  // 雪女 1bit 12fps 48コマ
  const S = 72, OX = 1, OY = -2, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const sw = Math.sin(t), sw2 = Math.sin(t * 2 - 1);
  // 後ろ髪（黒髪に白い艶の筋）
  part(() => {
    poly([[24, 16], [48, 14], [52 + sw * 2, 34], [58 + sw * 3, 48], [63 + sw2 * 2, 56], [54 + sw * 3, 53], [55 + sw2 * 3, 62], [46 + sw, 52], [40, 38], [23, 36]], "K");
    curve(bez([44, 18], [50, 36], [58 + sw * 3, 52], 8), 2.4, 0.8, "K");
    curve(bez([24, 18], [19, 34], [17 + sw * 2, 46], 8), 3, 0.8, "K");
    path(bez([45, 22], [48, 36], [57 + sw * 3, 50], 8), "W", 1);
    path(bez([47, 20], [53, 38], [56 + sw2 * 2, 56], 8), 0.55, 1);
    path(bez([41, 40], [45, 46], [49 + sw, 52], 6), 0.55, 1);
    path(bez([22, 24], [19, 34], [18 + sw * 2, 43], 6), "W", 1);
  });
  // 着物
  part(() => {
    poly([[24, 36], [44, 36], [47, 50], [52 + sw, 66], [17 + sw, 66], [21, 50]], (x, y) => x < 26 ? 0.82 : x < 40 ? "W" : x < 45 ? 0.82 : 0.62);
    line(33, 49, 30 + sw, 65, 0.3, 1.5);
    line(39, 49, 43 + sw, 65, 0.3, 1.5);
    line(25, 52, 22 + sw, 64, 0.5, 1);
    for (const [x0, y0] of [[24, 60], [43, 58], [35, 63]]) {
      const x = x0 + sw;
      for (let a = 0; a < 3; a++) {
        const c = Math.cos(a * Math.PI / 3) * 2.4, s = Math.sin(a * Math.PI / 3) * 2.4;
        line(x - c, y0 - s, x + c, y0 + s, "K", 1);
      }
    }
  });
  // 帯
  part(() => {
    poly([[23, 43], [45, 43], [46, 49], [22, 49]], (x, y) => y < 45 ? 0.45 : 0.2);
    line(23, 46, 45, 46, "W", 2);
  });
  // 左の袖
  part(() => {
    poly([[26, 36], [18, 40], [13 + sw2 * 2, 54], [21 + sw2, 57], [27, 46]], (x, y) => y > 51 ? 0.6 : x < 18 ? 0.8 : "W");
    line(24, 39, 17 + sw2, 52, 0.4, 1);
    line(14 + sw2 * 2, 52, 21 + sw2, 55, "K", 1.5);
  });
  // 顔
  part(() => ell(34, 24, 11, 11, [0.72, 1.3]));
  // 前髪
  part(() => {
    poly([[21, 23], [21, 15], [27, 9], [37, 8], [45, 12], [48, 21], [47, 30], [43, 22], [41, 18], [38, 21], [36, 16], [31, 20], [28, 17], [25, 22], [24, 31], [21, 30]], "K");
    path([[25, 13], [30, 10.5], [36, 10], [41, 12]], "W", 1.5);
    path([[27, 15], [32, 12.5], [38, 13]], 0.5, 1);
    path([[44, 16], [46, 27]], 0.5, 1);
    path([[22.5, 18], [22.5, 28]], 0.5, 1);
  });
  // 髪飾り
  part(() => {
    ell(44, 13, 3, 3, [0.5, 1.2]);
    ell(44, 13, 1, 1, "K");
  });
  // 目
  const blink = f % 24 === 20 || f % 24 === 21;
  for (const ex of [28, 38]) {
    if (blink) line(ex - 1, 25, ex + 2, 25.3, "K", 2);
    else {
      path([[ex - 1.5, 23.6], [ex + 0.5, 22.9], [ex + 2.5, 23.6]], "K", 2);
      ell(ex + 0.5, 25.2, 1.2, 1.8, "K");
      bit(ex + 0.1, 24.5, 0, "W");
    }
    line(ex - 2, 27.5, ex - 1, 27, "K", 1);
    line(ex - 0.5, 27.7, ex + 0.5, 27.2, "K", 1);
  }
  // 口元を隠す袖
  part(() => {
    poly([[23, 27.5], [31, 26.5], [42, 30], [51 + sw, 43], [54 + sw2 * 2, 55], [45 + sw2, 53], [38, 40], [24, 34]], (x, y) => y < 29 ? "W" : x > 46 ? 0.65 : y > 32 && x < 40 ? 0.7 : 0.92);
    line(25, 30, 36, 30.5, 0.4, 1);
    line(30, 33, 42, 37, 0.35, 1.5);
    line(43, 39, 49 + sw, 51, 0.35, 1.5);
    line(46 + sw2, 50.5, 52.5 + sw2 * 2, 53, "K", 1.5);
    line(24.5, 28, 24.5, 33.5, "K", 3);
  });
  // 指先
  part(() => ell(22.5, 31, 2.6, 2.6, [0.75, 1.2]));
  // 吐息の雪の結晶
  for (let k = 0; k < 4; k++) {
    const u = ((f + k * 12) % 48) / 48;
    const x = 19 - u * 12 + Math.sin(u * 9 + k) * 2;
    const y = 33 - u * 23 + (k % 2) * u * 14;
    if (u < 0.15 || u > 0.85) bit(x, y, 1);
    else {
      spark(x, y, 2);
      for (const [dx, dy] of [[-1.3, -1.3], [1.3, 1.3], [1.3, -1.3], [-1.3, 1.3]]) bit(x + dx, y + dy, 0);
    }
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return yukionna_mono;
},
function(){
const salamander_spirit_mono = (() => {
  // サラマンダー 1bit 12fps 48コマ
  const S = 68, OX = -1, OY = -2, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const sw = Math.sin(t * 2), br = Math.sin(t * 2) * 0.6;
  const flame = (x, y, h, lean, w) => {
    const fl = Math.sin(t * 4 + x * 0.7);
    const hh = h + fl * 2;
    poly([[x - w, y], [x - w * 0.8, y - hh * 0.45], [x + lean + fl, y - hh], [x + w * 0.3, y - hh * 0.55], [x + w * 1.1, y - hh * 0.6], [x + w, y]], 0.25);
    poly([[x - w * 0.6, y], [x - w * 0.3, y - hh * 0.4], [x + lean * 0.6 + fl, y - hh * 0.72], [x + w * 0.7, y - hh * 0.25], [x + w * 0.7, y]], 0.62);
    poly([[x - w * 0.35, y], [x + lean * 0.3, y - hh * 0.45], [x + w * 0.45, y]], "W");
  };
  const scales = (x, y) => {
    const r = Math.floor(y / 3), fx = (x + (r & 1) * 2) / 4;
    const dx = (fx - Math.floor(fx) - 0.5) * 4, dy = y - r * 3 - 0.8;
    const d = Math.sqrt(dx * dx + dy * dy);
    return d > 1.5 && d < 2.1 && dy > 0 ? 0.12 : null;
  };
  // 尾
  const tip = [57 + sw * 3, 21 + Math.abs(sw)];
  part(() => flame(tip[0] - 1, tip[1] + 3, 12, 2, 4));
  part(() => {
    curve(bez([44, 46], [64, 50], tip, 12), 6, 1.6, [0.1, 0.85]);
    ell(55, 43, 1.6, 1.4, "W");
    ell(58 + sw, 33, 1, 1, "W");
  });
  // たてがみ
  part(() => flame(31, 34 + br, 19, 3, 4.5));
  part(() => flame(39, 38 + br, 20, 4, 4.5));
  part(() => flame(46, 43 + br, 15, 5, 4));
  // 奥の脚
  part(() => {
    seg(27, 50, 24, 58, 3.4, 2.6, [0, 0.35]);
    seg(46, 49, 50, 58, 3.6, 2.6, [0, 0.35]);
  });
  // 胴
  part(() => {
    ell(35, 44 + br, 15, 10, [0.1, 0.8]);
    area(20, 34, 50, 50, scales, { clip: true });
    ell(33, 49.5 + br, 11, 4.6, [0.75, 1.3], { clip: true });
    for (let x = 27; x <= 40; x += 4) line(x, 47 + br, x + 1, 54 + br, 0.25, 1, { clip: true });
  });
  for (const [x, y, r] of [[37, 41, 2.6], [44, 45, 2.2], [30, 39, 1.8], [42, 37.5, 1.4]]) part(() => ell(x, y + br, r, r * 0.85, "W"));
  // 手前の脚
  for (const [x0, y0, x1] of [[27, 47, 19], [43, 48, 41]]) {
    part(() => {
      seg(x0, y0, x1 + 1, 58, 4.4, 3, [0.15, 0.85]);
      seg(x1 + 2, 59, x1 - 3, 60, 2.6, 2, [0.25, 0.9]);
    });
    for (const d of [-5, -2, 1]) part(() => ell(x1 + d, 62, 1.1, 1, "W"));
  }
  // 頭
  part(() => {
    ell(20, 33 + br, 13, 11, [0.15, 0.95]);
    ell(13, 37 + br, 8, 6, [0.3, 0.95]);
    ell(18, 41.5 + br, 9, 3.4, [0.8, 1.3], { clip: true });
    ell(26.5, 27.5 + br, 2.4, 2, "W");
    ell(21, 23.5 + br, 1.5, 1.3, "W");
    ell(29, 34 + br, 1.6, 1.8, "W");
  });
  // 目
  const blink = f > 43 && f < 46;
  part(() => {
    if (blink) rect(15, 31 + br, 7, 2, "K");
    else {
      ell(18.5, 31 + br, 4.4, 4.8, "K");
      ell(18.5, 31 + br, 3.3, 3.8, "W");
      ell(17.8, 31.5 + br, 2, 3.2, "K");
      ell(18.2, 29.8 + br, 1, 1, "W");
    }
  });
  ell(7.5, 36 + br, 0.9, 0.9, "K");
  ell(10.5, 35 + br, 0.7, 0.7, "K");
  path([[7, 39 + br], [10, 41 + br], [15, 40 + br], [18, 38.5 + br]], "K", 2);
  // 火の粉
  for (let k = 0; k < 7; k++) {
    const u = ((f * 2 + k * 14) % 48) / 48;
    const x = 26 + (k * 17) % 34 + Math.sin(u * 7 + k) * 2;
    const y = 23 - u * 17 + (k % 3) * 3;
    bit(x, y, u < 0.4 ? 2 : u < 0.7 ? 1 : 0, u < 0.7 ? "W" : "K");
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return salamander_spirit_mono;
},
function(){
const hippogriff_mono = (() => {
  // ヒッポグリフ 1bit 12fps 48コマ
  const S = 76, OX = 0, OY = 4, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  const fl = Math.sin(t * 2), lift = Math.sin(t * 2 - 1);
  const claw = Math.sin(t * 2 + 0.6) * 2;
  // 翼（肩を中心に羽ばたく。羽根を一枚ずつ）
  const wing = (ang, dx, tone, feather) => {
    const sx = 35 + dx, sy = 31 + lift;
    const R = p => rot(p.map(q => [sx + (q[0] - sx) * 1.02, sy + (q[1] - sy) * 0.8]), sx, sy, ang);
    part(() => poly(R([[sx, sy], [sx + 4, sy - 16], [sx + 14, sy - 24], [sx + 27, sy - 25], [sx + 22, sy - 20], [sx + 27, sy - 17], [sx + 21, sy - 13], [sx + 25, sy - 8], [sx + 18, sy - 6], [sx + 20, sy - 1], [sx + 12, sy], [sx + 10, sy + 5]]), tone));
    for (const [ex, ey] of [[26, -24], [25, -17], [23, -9], [18, -2]]) {
      const q = R([[sx + 8, sy - 7], [sx + ex, sy + ey]]);
      part(() => {
        seg(q[0][0], q[0][1], q[1][0], q[1][1], 2.4, 1, feather);
        line(q[0][0], q[0][1], q[1][0], q[1][1], 0.15, 1);
      });
    }
    part(() => {
      const q = R([[sx, sy], [sx + 5, sy - 15], [sx + 16, sy - 22]]);
      curve(q, 4.5, 2, feather);
      for (let i = 1; i < 6; i++) {
        const u = i / 6;
        const a = R([[sx + 2 + u * 11, sy - 4 - u * 15]])[0];
        ell(a[0], a[1], 0.8, 0.8, 0.2);
      }
    });
  };
  wing(-0.3 + fl * 0.18, -7, 0.18, [0.1, 0.45]);
  // 尾
  part(() => {
    curve(bez([53, 41], [65 + fl, 41], [61 + fl * 2, 60], 10), 3, 3.6, [0.02, 0.4]);
    path(bez([54, 42], [63, 45], [60 + fl * 2, 57], 8), "W", 1);
    path(bez([56, 40], [66, 45], [63 + fl * 2, 57], 8), 0.5, 1);
  });
  // 奥の後脚
  part(() => {
    curve([[41, 45], [33, 52], [38, 57], [35, 64]], 4, 2.2, [0, 0.35]);
  });
  part(() => poly([[32, 62], [38, 62], [39, 66], [31, 66]], 0.15));
  // 胴
  part(() => {
    ell(44, 42, 13, 10.5, [0.08, 0.6]);
    seg(42, 40, 32, 34 + lift, 10, 9, [0.1, 0.7]);
  });
  // 手前の後脚
  part(() => {
    curve([[50, 43], [54, 52], [49, 57]], 6, 3, [0.15, 0.7]);
    curve([[52, 54], [49, 57], [52, 63]], 2.8, 2.2, [0.15, 0.65]);
  });
  part(() => {
    poly([[48, 62], [55, 62], [56, 66], [47, 66]], (x, y) => y < 64 ? 0.55 : 0.1);
  });
  // 奥の前脚
  part(() => {
    curve([[31, 40], [21, 45 - claw], [16, 42 - claw]], 3.4, 2, 0.45);
    for (const [dx, dy] of [[-4, -1], [-4, 3], [0, 4]]) seg(16, 42 - claw, 16 + dx, 42 + dy - claw, 1.3, 0.8, 0.5);
  });
  // 白い胸と首
  part(() => {
    seg(32, 36 + lift, 26, 21 + lift, 8.5, 7, [0.7, 1.35]);
    for (const [x, y] of [[26, 37], [30, 40], [34, 42], [30, 34], [36, 37]]) {
      poly([[x - 3, y - 2 + lift], [x + 3, y - 2 + lift], [x, y + 4 + lift]], "W");
      path([[x - 3, y - 1 + lift], [x, y + 4 + lift], [x + 3, y - 1 + lift]], "K", 1);
    }
  });
  wing(0.08 + fl * 0.22, 3, 0.55, [0.3, 1.05]);
  // 頭
  part(() => {
    ell(24, 18 + lift, 10, 9, [0.75, 1.4]);
    poly([[29, 11 + lift], [39, 10 + lift], [34, 15 + lift], [39, 17 + lift], [31, 20 + lift]], "W");
    line(31, 16 + lift, 37, 16 + lift, "K", 1);
    line(29, 21 + lift, 31, 25 + lift, "K", 1);
    line(25, 23 + lift, 27, 26 + lift, "K", 1);
  });
  // くちばし
  part(() => {
    poly([[17, 14 + lift], [11, 15 + lift], [6, 19 + lift], [5, 26 + lift], [9, 23 + lift], [17, 23 + lift]], (x, y) => y < 17 + lift ? 0.85 : y < 21 + lift ? 0.65 : 0.4);
    path([[8, 22 + lift], [11, 20.5 + lift], [17, 20.5 + lift]], "K", 2);
    ell(13.5, 17.5 + lift, 0.9, 0.7, "K");
  });
  // 目
  part(() => {
    ell(21, 16 + lift, 3.2, 3.2, 0.7);
    ell(21, 16 + lift, 1.6, 2, "K");
    ell(20.4, 15.2 + lift, 0.6, 0.6, "W");
  });
  path([[17, 11.6 + lift], [21, 11.6 + lift], [25, 13.4 + lift]], "K", 2.5);
  // 上げた前の鉤爪
  part(() => {
    curve([[31, 44 + lift], [20, 34 + claw], [11, 35 + claw]], 4, 2.4, [0.3, 1.0]);
    for (let i = 0; i < 4; i++) line(14 + i * 2.6, 32 + claw + i * 0.6, 13 + i * 2.6, 38 + claw + i * 0.6, "K", 1, { clip: true });
  });
  for (const [dx, dy] of [[-5, -2], [-5, 3], [-1, 6]]) {
    part(() => seg(11, 35 + claw, 11 + dx, 35 + claw + dy, 1.8, 1.2, [0.55, 1.1]));
    part(() => seg(11 + dx, 35 + claw + dy, 11 + dx - 1, 37 + claw + dy, 1, 0.5, "K"));
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hippogriff_mono;
},
function(){
const golden_pagoda_mono = (() => {
  // 黄金の仏塔 1bit 12fps 48コマ
  const S = 75, OX = 1, OY = 2, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  // 金属の帯状反射
  const metal = (cx, w) => (x) => {
    const v = (x - cx) / (w + 0.5);
    return v < -0.75 ? 0.45 : v < -0.45 ? 0.85 : v < -0.25 ? "W" : v < 0.15 ? 0.85 : v < 0.45 ? 0.6 : v < 0.75 ? 0.35 : 0.12;
  };
  const gold = (cx, y, h, w0, w1) => {
    poly([[cx - w0 - 0.4, y - 0.5], [cx + w0 + 0.4, y - 0.5], [cx + w1 + 0.4, y + h - 0.5], [cx - w1 - 0.4, y + h - 0.5]], metal(cx, Math.max(w0, w1)));
  };
  // 基壇（白い石）
  const step = (y, w, h) => part(() => {
    rect(36 - w, y, w * 2 + 1, h, (x, v) => v < y + 0.8 ? "W" : v > y + h - 2 ? 0.45 : x > 36 + w * 0.45 ? 0.65 : 0.9);
  });
  step(60, 27, 7);
  step(54, 23, 6);
  step(50, 19, 4);
  for (let x = 14; x <= 58; x += 6) {
    rect(x, 62, 2, 4, "K");
    line(x, 62, x + 1, 62, "W", 1);
  }
  line(14, 56.5, 58, 56.5, "K", 1);
  for (let x = 17; x <= 55; x += 4) ell(x, 58, 0.6, 0.6, "K");
  // 脇の小塔
  for (const x of [14, 58]) {
    part(() => gold(x, 51, 3, 4, 4));
    part(() => gold(x, 45, 6, 2, 4));
    part(() => gold(x, 38, 7, 0, 2));
    part(() => ell(x, 37, 1.3, 1.3, "W"));
  }
  // 鐘形の塔身
  part(() => gold(36, 47, 3, 16, 16));
  part(() => gold(36, 44, 3, 14, 14));
  part(() => {
    gold(36, 29, 4, 6, 9);
    gold(36, 33, 7, 9, 10.5);
    gold(36, 40, 4, 11, 13);
  });
  line(26.5, 36, 45.5, 36, "K", 2);
  line(26.5, 34.8, 45.5, 34.8, "W", 1);
  for (let x = 28; x <= 44; x += 4) ell(x, 38.2, 1, 1, "K");
  for (let x = 30; x <= 42; x += 3) path([[x - 1.5, 40.5], [x, 42.5], [x + 1.5, 40.5]], "K", 1);
  part(() => gold(36, 27, 3, 7, 7));
  part(() => gold(36, 24, 3, 5, 5));
  part(() => gold(36, 14, 10, 2, 4));
  for (let y = 16; y < 24; y += 3) line(33.2, y, 38.8, y, "K", 1.5, { clip: true });
  part(() => gold(36, 11, 3, 6, 7));
  part(() => gold(36, 6, 5, 0.6, 2));
  part(() => ell(36, 5, 2, 2, [0.4, 1.3]));
  part(() => ell(36, 2.8, 1, 1, "K"));
  // 鈴飾り
  [[29, 14], [43, 14], [23, 45], [49, 45]].forEach(([x, y], i) => {
    const s = Math.sin(t * 3 + i * 1.7) * 1.4;
    line(x, y, x + s, y + 3, "K", 1.5);
    part(() => poly([[x + s - 1.2, y + 2.6], [x + s + 1.2, y + 2.6], [x + s + 2.6, y + 7], [x + s - 2.6, y + 7]], (u) => u < x + s ? "W" : 0.35));
    part(() => ell(x + s, y + 8.2, 0.9, 0.9, "K"));
  });
  // 金の面を巡る光
  const sweep = (f / 48) * 110 - 15;
  area(8, 3, 64, 53, (x, y) => {
    const d = x + y * 0.6 - sweep;
    return (d >= 0 && d < 1.8) || (d >= 4 && d < 4.6) ? "W" : null;
  }, { clip: true });
  [[28, 33], [46, 47], [36, 8], [58, 40], [14, 42]].forEach(([x, y], i) => {
    const p = (f + i * 10) % 24;
    if (p < 6) spark(x, y, p < 2 ? 1 : p < 4 ? 3 : 2);
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return golden_pagoda_mono;
},
function(){
const yaoya_greengrocer_mono = (() => {
  // 町の八百屋 1bit 12fps 48コマ
  const S = 75, OX = 1, OY = 2, N = 48;
  // ---- 1bit 描画部品（黒と白のみ・順序ディザ・太い主線） ----
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const D = 156, NN = D * D, Z = 150 / S, M = (D - S * Z) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const THR = new Float32Array(16);
  [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { THR[i] = (v + 0.5) / 16; });
  const mk = () => ({ k: new Uint8Array(NN), v: new Float32Array(NN), x0: D, y0: D, x1: -1, y1: -1 });
  const pool = [mk(), mk(), mk()];
  let depth = 0, g = pool[0];
  const post = [];
  const wipe = L => { L.k.fill(0); L.x0 = D; L.y0 = D; L.x1 = -1; L.y1 = -1; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const toX = u => (u + OX + 0.5) * Z + M;
  const toY = v => (v + OY + 0.5) * Z + M;
  function set(x, y, val) {
    const i = y * D + x;
    if (val === "K") g.k[i] = 2;
    else if (val === "W") g.k[i] = 3;
    else { g.k[i] = 1; g.v[i] = val; }
    if (x < g.x0) g.x0 = x;
    if (x > g.x1) g.x1 = x;
    if (y < g.y0) g.y0 = y;
    if (y > g.y1) g.y1 = y;
  }
  // fn(u, v) -> 濃淡 0..1 / "K" / "W" / null
  function area(u0, v0, u1, v1, fn, o) {
    const xa = Math.max(2, Math.floor(toX(u0)) - 1), xb = Math.min(D - 3, Math.ceil(toX(u1)) + 1);
    const ya = Math.max(2, Math.floor(toY(v0)) - 1), yb = Math.min(D - 3, Math.ceil(toY(v1)) + 1);
    const clip = o && o.clip;
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5 - M) / Z - OY - 0.5;
      for (let x = xa; x <= xb; x++) {
        if (clip && !g.k[y * D + x]) continue;
        const c = fn((x + 0.5 - M) / Z - OX - 0.5, v);
        if (c !== null && c !== undefined) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c, o) {
    const ramp = Array.isArray(c);
    area(cx - rx, cy - ry, cx + rx, cy + ry, (u, v) => {
      const nx = (u - cx) / rx, ny = (v - cy) / ry, d = nx * nx + ny * ny;
      if (d >= 1) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.5) / 1.45, 0, 1);
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function rect(x, y, w, h, c, o) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => {
      if (u < x - 0.5 || u >= x + w - 0.5 || v < y - 0.5 || v >= y + h - 0.5) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function poly(p, c, o) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    area(a, b, e, f, (u, v) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(u, v) : c;
    }, o);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, o) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, ramp = Array.isArray(c);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (u, v) => {
      let t = ((u - x0) * dx + (v - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ax = u - x0 - t * dx, ay = v - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ax * ax + ay * ay > r * r) return null;
      if (ramp) return c[0] + (c[1] - c[0]) * clamp(0.5 - (0.55 * ax + 0.75 * ay) / r * 0.62, 0, 1);
      return typeof c === "function" ? c(u, v, t) : c;
    }, o);
  }
  function curve(p, r0, r1, c, o) {
    const m = p.length - 1;
    for (let i = 0; i < m; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / m, r0 + (r1 - r0) * (i + 1) / m, c, o);
    }
  }
  function bez(a, b, c, n) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, w = 1 - u;
      p.push([w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 線: 太さ w は実ピクセル
  function line(x0, y0, x1, y1, c, w, o) {
    const r = (w || 2) / 2 / Z;
    seg(x0, y0, x1, y1, r, r, c === undefined ? "K" : c, o);
  }
  function path(p, c, w, o) {
    for (let i = 0; i < p.length - 1; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], c, w, o);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 部品を重ねる。境目に黒い主線を入れる（edge: false で線なし）
  function part(fn, o) {
    const base = g;
    g = pool[++depth] || (pool[depth] = mk());
    wipe(g);
    fn();
    const top = g;
    g = base;
    depth--;
    if (top.x1 < 0) return;
    const edge = !(o && o.edge === false), t = top.k;
    for (let y = Math.max(2, top.y0 - 2); y <= Math.min(D - 3, top.y1 + 2); y++) {
      for (let x = Math.max(2, top.x0 - 2); x <= Math.min(D - 3, top.x1 + 2); x++) {
        const i = y * D + x;
        if (t[i]) {
          const rim = edge && (!t[i - 1] || !t[i + 1] || !t[i - D] || !t[i + D]);
          set(x, y, rim || t[i] === 2 ? "K" : t[i] === 3 ? "W" : top.v[i]);
        } else if (edge && g.k[i] && (t[i - 1] || t[i + 1] || t[i - D] || t[i + D] || t[i - 2] || t[i + 2] || t[i - D - D] || t[i + D + D] || t[i - D - 1] || t[i - D + 1] || t[i + D - 1] || t[i + D + 1])) {
          g.k[i] = 2;
        }
      }
    }
  }
  // 最前面の小物: 白黒の縁取り付き
  function bit(u, v, r, ink) {
    post.push([0, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), r || 1, ink || "W"]);
  }
  function spark(u, v, r) {
    post.push([1, Math.round(toX(u) - 0.5), Math.round(toY(v) - 0.5), Math.max(2, Math.round(r * 2))]);
  }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) out[y * D + x] = c;
  }
  function flush() {
    const k = g.k;
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const i = y * D + x, a = k[i];
        if (a) out[i] = a === 2 ? BLACK : a === 3 ? WHITE : g.v[i] > THR[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && (k[i - 1] || k[i + 1] || k[i - D] || k[i + D] || k[i - 2] || k[i + 2] || k[i - D - D] || k[i + D + D] || k[i - D - 1] || k[i - D + 1] || k[i + D - 1] || k[i + D + 1])) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    for (const q of post) {
      const X = q[1], Y = q[2], r = q[3];
      if (q[0] === 0) {
        const fill = q[4] === "K" ? BLACK : WHITE, halo = q[4] === "K" ? WHITE : BLACK;
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = dx * dx + dy * dy;
            if (d <= r * r + 0.5) mark(X + dx, Y + dy, fill);
            else if (d <= (r + 1.4) * (r + 1.4)) mark(X + dx, Y + dy, halo);
          }
        }
      } else {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, BLACK); mark(X + j, Y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(X + i, Y, WHITE); mark(X, Y + i, WHITE); }
        mark(X - 1, Y - 1, WHITE); mark(X + 1, Y - 1, WHITE); mark(X - 1, Y + 1, WHITE); mark(X + 1, Y + 1, WHITE);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

function scene(f, t) {
  // 店の奥と柱
  part(() => {
    rect(9, 20, 55, 46, 0.2);
    rect(9, 20, 55, 9, "K");
    for (const y of [36, 44]) line(10, y, 62, y, "K", 2);
  });
  for (const x of [7, 61]) part(() => {
    rect(x, 18, 5, 49, (u) => u < x + 0.6 ? 0.9 : u < x + 2.8 ? 0.6 : 0.3);
    for (let y = 26; y < 64; y += 11) line(x + 1.5, y, x + 1.5, y + 5, "K", 1);
  });
  // 屋根の看板
  part(() => poly([[18, 4], [54, 4], [57, 14], [15, 14]], (x, y) => y < 6 ? "W" : y > 11.5 ? 0.25 : 0.55));
  for (const y of [8, 11]) line(17, y, 55, y, "K", 1);
  part(() => {
    seg(29, 11, 42, 8, 1.2, 3.2, [0.8, 1.4]);
    poly([[43, 7], [49, 3.5], [47, 7.5], [52, 8], [47, 10], [50, 12.5], [43, 11]], 0.3);
    for (const x of [34, 37, 40]) line(x, 8.2, x + 0.8, 10, "K", 1);
    line(29, 11, 26.5, 12, "K", 1);
  });
  // 奥の棚の野菜
  for (let x = 17; x <= 29; x += 6) part(() => {
    ell(x, 34, 3.4, 3, [0.3, 1.0]);
    line(x, 32, x, 35.5, "K", 1);
  });
  for (let x = 45; x <= 57; x += 6) part(() => {
    ell(x, 34, 3, 3, [0.05, 0.6]);
    ell(x - 1, 33, 0.7, 0.7, "W");
    path([[x - 1.5, 31], [x, 32], [x + 1.5, 31]], "K", 2);
  });
  part(() => rect(12, 37, 49, 2, (x, y) => y < 38 ? "W" : 0.4));
  // 吊り籠
  const s = Math.sin(t) * 2;
  line(36, 23, 31 + s, 32, "W", 1.5);
  line(36, 23, 41 + s, 32, "W", 1.5);
  part(() => ell(33 + s, 32, 3, 2.6, [0.5, 1.2]));
  part(() => ell(38 + s, 32, 3, 2.6, [0.5, 1.2]));
  part(() => ell(36 + s, 30, 3, 2.6, [0.55, 1.25]));
  part(() => {
    poly([[29 + s, 32], [44 + s, 32], [41 + s, 38], [32 + s, 38]], (x, y) => (Math.floor((x - s) / 2) + Math.floor(y / 2)) & 1 ? 0.75 : 0.3);
    line(29 + s, 32, 44 + s, 32, "W", 2);
  });
  // 木箱
  const crate = (x, y, w, h) => part(() => {
    rect(x, y, w, h, 0.62);
    line(x, y, x + w - 1, y, "W", 2);
    line(x, y + h / 2, x + w - 1, y + h / 2, "K", 2);
    line(x, y + h - 1.4, x + w - 1, y + h - 1.4, 0.2, 2);
    for (const dx of [0, w - 2]) rect(x + dx, y, 2, h, 0.35);
    for (const dx of [1, w - 3.5]) ell(x + dx + 1.5, y + 2, 0.6, 0.6, "K");
  });
  // 左: トマト
  for (const [x, y] of [[14, 45], [20, 44], [26, 45], [17, 49], [23, 49]]) part(() => {
    ell(x, y, 3.5, 3.2, [0.1, 0.8]);
    ell(x - 1.2, y - 1, 0.8, 0.8, "W");
    path([[x - 1.5, y - 3], [x, y - 2], [x + 1.5, y - 3]], "K", 2);
  });
  crate(10, 51, 20, 8);
  // 中: キャベツ
  for (const [x, y] of [[33, 47], [41, 47], [37, 44]]) part(() => {
    ell(x, y, 4.6, 4.2, [0.45, 1.2]);
    path(bez([x - 3.6, y - 1], [x - 2.5, y + 3.5], [x + 1.5, y + 2.5], 8), "K", 1);
    path(bez([x + 3.6, y - 1.5], [x + 1, y + 2], [x - 1.5, y - 1], 8), "K", 1);
    path(bez([x - 1.5, y - 1], [x, y - 3.5], [x + 1.5, y - 1.5], 6), "K", 1);
  });
  crate(29, 51, 17, 8);
  // 右: なすとにんじん
  for (const x of [48, 53, 58]) part(() => {
    seg(x + 1, 44, x - 1, 50, 2, 2.8, [0, 0.4]);
    line(x, 45, x - 1.5, 49, "W", 1);
    rect(x, 41, 3, 2, "W");
  });
  crate(46, 51, 18, 8);
  // 下段
  for (let x = 15; x <= 27; x += 6) part(() => {
    poly([[x - 3, 59], [x + 3, 59], [x + 1, 65]], 0.65);
    line(x - 1.5, 60.5, x + 0.5, 60.5, "K", 1);
    line(x, 62.5, x + 1.5, 62.5, "K", 1);
    seg(x, 59, x - 2, 57, 1, 1, "K");
  });
  for (let k = 0; k < 3; k++) part(() => curve(bez([33 + k, 60 + k * 2], [40, 66], [48, 59 + k * 2], 6), 1.7, 1.4, [0.65, 1.25]));
  for (const [x, y] of [[54, 62], [59, 63]]) part(() => {
    ell(x, y, 3.6, 3.2, [0.35, 1.1]);
    line(x, y - 3.5, x, y - 2, "K", 2);
  });
  // 縞の庇（裾がひらめく）
  part(() => {
    area(4, 13, 68, 29, (x, y) => {
      if (x < 4 || x > 67) return null;
      const top = x < 9 ? 14 + (9 - x) : x > 62 ? 14 + (x - 62) : 14;
      const band = Math.floor((x - 4) / 8);
      const lx = (x - 4) - band * 8;
      const wave = Math.sin(t * 2 - band * 0.9) * 1.2;
      const bottom = 23 + wave + Math.sqrt(Math.max(0, 16 - (lx - 4) * (lx - 4))) * 0.85;
      if (y < top - 0.5 || y > bottom) return null;
      const dark = band % 2 === 0;
      if (y < 16) return dark ? 0.6 : "W";
      if (y > 22 + wave) return dark ? "K" : 0.7;
      return dark ? 0.2 : "W";
    });
    line(5, 22, 66, 22, "K", 1);
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    depth = 0;
    g = pool[0];
    wipe(g);
    post.length = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return yaoya_greengrocer_mono;
}
]);
