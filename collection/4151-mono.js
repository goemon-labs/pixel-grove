window.pixelBatch("4151-mono",[
function(){
const indian_sari_mono = (() => {
  // サリー　1bit 12fps 48コマ
  const L = 68, DX = -6, DY = 1;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const w = Math.sin(p), w2 = Math.sin(p - 1.4), w3 = Math.sin(p * 2 - 2);
    // 金の縁（市松の刺繍）
    const gold = (x, y, px, py) => (((px >> 1) + (py >> 1)) % 3 === 0 ? B : W);
    // 布の小花模様
    const butti = (x, y) => { const u = ((x + 64 + (((y + 64) / 6) | 0) % 2 * 3) % 6) - 3, v = ((y + 64) % 6) - 3; return Math.abs(u) + Math.abs(v) < 1.1; };
    part(() => {
      poly([[33, 23], [43, 22], [50 + w, 30], [56 + 3 * w2, 41 + w3], [62 + 2 * w, 52 + 2 * w2], [53 + 2 * w, 57 + w3], [47 + w2, 45], [40, 36]],
        (x, y) => (butti(x - 2 * w2, y) ? W : 0.4 + 0.32 * Math.sin((x - y) * 0.45 - p * 2)));
      path([[43, 22], [50 + w, 30], [56 + 3 * w2, 41 + w3], [62 + 2 * w, 52 + 2 * w2]], 1.4, gold);
      path([[62 + 2 * w, 52 + 2 * w2], [53 + 2 * w, 57 + w3]], 1.8, gold);
    });
    ell(31, 14, 10.5, 10.5, [0, 0.3]);
    part(() => { ell(41, 10, 4.5, 4.5, [0, 0.45]); line(39, 8, 42, 7, W, 0.3); });
    part(() => {
      poly([[23, 34], [38, 34], [42, 46], [46, 60], [12, 60], [18, 46]], (x, y) => {
        const u = (x - 29) / (1 + (y - 30) * 0.5);
        return y < 52 && butti(x, y) ? W : 0.42 - u * 0.2 + 0.3 * Math.sin(u * 11);
      });
      poly([[14, 53], [44, 53], [45, 56], [13, 56]], gold);
      line(13, 56.5, 45, 56.5, B, 0.5);
      poly([[13, 57], [45, 57], [46, 60], [12, 60]], x => (((x + 60) % 4) < 1 ? 0.2 : 0.9));
      line(14, 52, 44, 52, W);
    });
    part(() => {
      rect(27, 22, 7, 5, 0.85);
      poly([[22, 26], [39, 26], [37, 35], [24, 35]], x => 0.3 - (x - 22) * 0.015);
      rect(24, 32, 14, 3, 0.9);
    });
    part(() => {
      seg(22, 28, 18, 38, 2.6, W, 2);
      seg(18, 38, 24, 42, 2, 0.88, 1.8);
      seg(22, 27, 20, 31, 3, 0.25);
      rect(19, 39, 2, 4, gold);
    });
    part(() => {
      poly([[34, 23], [42, 24], [28, 37], [22, 34]], (x, y) => 0.45 + 0.35 * Math.sin((x + y) * 0.6));
      line(34, 24, 22, 34, W);
      line(42, 24, 28, 37, gold, 1.1);
    });
    part(() => {
      ell(29.5, 16, 7.6, 7.6, (x, y) => (x > 34 || y > 21.5 ? 0.85 : W));
      poly([[21, 14], [23, 7], [31, 5], [38, 8], [39, 15], [33, 10], [30, 9], [26, 12]], B);
      line(24.5, 9.5, 29, 7, W, 0.3); line(33, 7.5, 36.5, 10, W, 0.3);
    });
    const blink = f === 30 || f === 31;
    for (const x of [26, 33]) {
      if (blink) rect(x - 1, 17, 3, 1, B);
      else { rect(x - 0.5, 15, 2, 3, B); ell(x - 0.3, 15.2, 0.5, 0.5, W); line(x - 1, 13.5, x + 1.5, 13.2, B, 0.35); }
    }
    ell(29.8, 12, 1.1, 1.1, B);
    ell(23.5, 19.5, 1.4, 0.9, 0.55); ell(35.5, 19.5, 1.4, 0.9, 0.55);
    line(29, 21.3, 31, 21.3, B, 0.6);
    for (const x of [21.5, 38]) { ell(x, 21, 1.2, 1.8, B); ell(x, 21, 0.5, 0.9, W); }
    const gl = [[50, 29], [17, 57], [61, 50], [30, 58], [30, 30], [41, 58]];
    if (f % 8 < 5) spark(gl[(f / 8) | 0][0], gl[(f / 8) | 0][1], f % 8 === 2 ? 3 : 2);
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return indian_sari_mono;
},
function(){
const tailcoat_mono = (() => {
  // 燕尾服　1bit 12fps 48コマ
  const L = 70, DX = 0, DY = 1;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const sw = Math.sin(p) * 3, sw2 = Math.sin(p - 1) * 3;
    for (const s of [-1, 1]) {
      const o = s < 0 ? sw : sw2;
      part(() => {
        poly([[34 + s * 3, 32], [34 + s * 15, 33], [34 + s * 15 + o * 0.5, 46], [34 + s * 12 + o, 62], [34 + s * 6 + o, 61], [34 + s * 2 + o * 0.4, 46]],
          (x, y) => 0.13 - s * 0.05 + 0.2 * Math.sin((x - o * (y - 32) / 30) * 0.7));
        line(34 + s * 13, 36, 34 + s * 11 + o * 0.8, 58, W, 0.35);
        path([[34 + s * 15, 33], [34 + s * 15 + o * 0.5, 46], [34 + s * 12 + o, 61]], 0.35, 0.6);
      });
    }
    for (const s of [-1, 1]) {
      part(() => {
        seg(34 + s * 15, 13, 34 + s * 23, 27, 5, s < 0 ? 0.22 : 0.08, 4);
        seg(34 + s * 23, 27, 34 + s * 22, 40, 4, s < 0 ? 0.22 : 0.08, 3.4);
        line(34 + s * 17, 12, 34 + s * 25.5, 27, W, 0.35);
        line(34 + s * 25.5, 27, 34 + s * 24.5, 39, s < 0 ? W : 0.55, 0.35);
        line(34 + s * 20, 28, 34 + s * 24, 26, 0.6, 0.35);
        rect(34 + s * 22 - 3, 42, 6, 3, W);
        ell(34 + s * 22 + s, 39, 0.8, 0.8, W);
      }, W);
    }
    part(() => {
      poly([[25, 6], [43, 6], [51, 11], [48, 24], [46, 37], [22, 37], [20, 24], [17, 11]], x => (x < 25 ? 0.2 : x < 40 ? 0.1 : 0.02));
      line(20, 11, 27, 7.5, W, 0.35);
      line(21, 24, 23, 35, 0.6, 0.35); line(47, 24, 45, 35, 0.4, 0.35);
    });
    part(() => {
      poly([[28, 5], [40, 5], [37, 28], [34, 34], [31, 28]], x => (x > 36 ? 0.82 : W));
      poly([[30, 26], [38, 26], [36, 33], [34, 36], [32, 33]], (x, y, px) => (px % 4 === 0 ? B : W));
      for (const y of [19, 23]) ell(34, y, 0.8, 0.8, B);
      line(30, 26, 34, 29, B, 0.35); line(38, 26, 34, 29, B, 0.35);
    });
    for (const s of [-1, 1]) {
      part(() => {
        poly([[34 + s * 6, 5], [34 + s * 11, 10], [34 + s * 9, 13], [34 + s * 12, 16], [34 + s * 3, 29], [34 + s * 3.5, 13]], s < 0 ? 0.3 : 0.15);
        line(34 + s * 10.5, 16, 34 + s * 4, 26, W, 0.4);
        line(34 + s * 6.5, 6, 34 + s * 10, 10, W, 0.35);
      }, W);
    }
    part(() => {
      poly([[25, 8], [33, 11], [33, 13], [25, 16]], W);
      poly([[43, 8], [35, 11], [35, 13], [43, 16]], 0.88);
      line(27, 11, 31, 12, B, 0.35); line(41, 11, 37, 12, B, 0.35);
      rect(32, 10, 5, 5, B); rect(33, 11, 3, 3, W);
    });
    part(() => {
      ell(22.5, 22.5, 2.6, 1.8, 0.3);
      for (let k = 0; k < 5; k++) part(() => ell(24 + Math.cos(k * 1.26 - 1.57) * 2.6, 19 + Math.sin(k * 1.26 - 1.57) * 2.6, 2.3, 2.3, [0.35, 1]));
      ell(24, 19, 1.5, 1.5, B); ell(23.6, 18.6, 0.5, 0.5, W);
    }, W);
    const bt = [[29, 33], [39, 33], [30, 38], [38, 38]];
    for (const b of bt) part(() => { ell(b[0], b[1], 1.4, 1.4, [0.6, 1.1]); ell(b[0] + 0.3, b[1] + 0.3, 0.45, 0.45, B); }, W);
    const k = (f / 12) | 0;
    if (f % 12 < 6) spark(bt[k][0] - 1, bt[k][1] - 1, f % 12 === 2 || f % 12 === 3 ? 3.5 : 2);
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tailcoat_mono;
},
function(){
const jinbei_wear_mono = (() => {
  // 甚平　1bit 12fps 48コマ
  const L = 72, DX = 2, DY = 3;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const sw = Math.sin(p) * 2.4, sw2 = Math.sin(p - 1.2) * 2.4;
    // 紺地に白い絣の十字
    const cloth = t => (x, y) => {
      const row = Math.floor((y + 60) / 6);
      const u = (x + 60 + (row % 2) * 3) % 6 - 2.5, v = (y + 60) % 6 - 2.5;
      if ((Math.abs(u) < 0.5 && Math.abs(v) < 1.6) || (Math.abs(v) < 0.5 && Math.abs(u) < 1.6)) return W;
      return t + 0.08 * Math.sin(x * 0.35 + y * 0.12 - p);
    };
    part(() => {
      poly([[22, 40], [46, 40], [49 + sw2 * 0.4, 61], [37, 61], [34, 49], [31, 61], [19 + sw2 * 0.4, 61]], cloth(0.14));
      rect(18, 58, 33, 1, W);
      line(34, 46, 34, 49, W, 0.35);
    });
    part(() => {
      poly([[21, 9], [9 - sw * 0.3, 21 + sw], [8 - sw, 31 + sw], [18, 34 + sw * 0.5], [23, 22]], cloth(0.24));
      line(9 - sw, 30 + sw, 18, 33 + sw * 0.5, W);
      line(19, 12, 11, 22 + sw, 0.7, 0.35);
    }, W);
    part(() => {
      poly([[47, 9], [59 + sw2 * 0.3, 21 - sw2], [60 + sw2, 31 - sw2], [50, 34 - sw2 * 0.5], [45, 22]], cloth(0.08));
      line(59 + sw2, 30 - sw2, 50, 33 - sw2 * 0.5, W);
    }, W);
    part(() => {
      poly([[21, 9], [28, 6], [40, 6], [47, 9], [47, 28], [49 + sw * 0.5, 46], [19 + sw * 0.5, 46], [21, 28]], cloth(0.17));
      line(21 + sw * 0.4, 43.5, 47 + sw * 0.4, 43.5, W, 0.35);
      line(22, 22, 23, 36, 0.6, 0.35);
    });
    part(() => {
      poly([[28, 6], [40, 6], [34, 19]], B);
      seg(27, 6, 40, 30, 2.3, W);
      seg(40, 30, 41 + sw * 0.4, 45, 2.3, W);
      line(29, 8, 40.5, 28, B, 0.25);
    });
    part(() => {
      seg(41, 6, 34.5, 18, 2.3, W);
      line(41, 6.5, 35, 17, B, 0.25);
    });
    part(() => {
      ell(38, 31, 3, 2, W);
      ell(46, 30, 3, 2, 0.85);
      seg(42, 31, 39 + sw, 42, 1.2, W);
      seg(42, 31, 46 + sw2, 43, 1.2, 0.85);
      part(() => ell(42, 31, 2.1, 2.1, [0.6, 1.2]));
    });
    // 涼風
    const wind = (x0, y0, o) => {
      if (o >= 14) return;
      for (let i = 0; i < 6; i++) streak(x0 + o * 0.5 + i, y0 + Math.sin(i) * 1.4, x0 + o * 0.5 + i + 1, y0 + Math.sin(i + 1) * 1.4);
    };
    wind(4, 45, (f * 1.2) % 24);
    wind(51, 8, ((f + 24) * 1.2) % 24);
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jinbei_wear_mono;
},
function(){
const cats_cradle_mono = (() => {
  // あやとり　1bit 12fps 48コマ
  const L = 76, DX = 3, DY = 0;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    const a = [[[18, 16], [50, 16]], [[18, 46], [50, 46]], [[18, 16], [34, 34], [50, 46]], [[50, 16], [34, 34], [18, 46]], [[18, 26], [34, 16], [50, 26]], [[18, 36], [34, 46], [50, 36]]];
    const b = [[[18, 16], [50, 36]], [[18, 46], [50, 26]], [[18, 26], [34, 12], [50, 46]], [[50, 16], [34, 50], [18, 36]], [[18, 46], [34, 12], [50, 46]], [[18, 16], [34, 50], [50, 16]]];
    const ease = t => t * t * (3 - 2 * t);
    const m = f < 18 ? 0 : f < 24 ? ease((f - 17) / 7) : f < 42 ? 1 : 1 - ease((f - 41) / 7);
    const mix = (u, v) => [u[0] + (v[0] - u[0]) * m, u[1] + (v[1] - u[1]) * m];
    const wig = m > 0 && m < 1 ? Math.sin(f * 2.1) : 0;
    const three = s => (s.length === 3 ? s : [s[0], [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2], s[1]]);
    const strings = a.map((s, i) => three(s).map((q, j) => mix(q, three(b[i])[j])));
    for (const s of [-1, 1]) {
      const X = v => 34 + s * v, sh = s < 0 ? 0 : 0.12;
      part(() => seg(X(24), 52, X(22), 63, 5.5, 0.85 - sh, 5));
      part(() => {
        // 左右で柄の違う袖口
        rect(X(23) - 6, 57, 13, 6, (x, y) => (s < 0 ? (((x + y + 80) % 4) < 2 ? 0.1 : 0.45) : ((x + 80) % 3 < 1.2 ? W : 0.15)));
        rect(X(23) - 6, 57, 13, 1.6, W);
      });
      part(() => {
        ell(X(24), 41, 7, 13, [0.7 - sh, 1.15 - sh]);
        seg(X(21), 50, X(14), 55, 3, 1 - sh, 2.4);
        line(X(27), 36, X(24), 49, 0.45, 0.35);
      });
      [16, 26, 36, 46].forEach((y, i) => {
        part(() => {
          const d = i % 2 ? wig : -wig;
          seg(X(25), y + 6, X(16), y + d, 2.8, (x, yy) => (yy - (y + d) - (Math.abs(x - X(16)) * 0.67) > 1 ? 0.6 : 1 - sh), 2.3);
          ell(X(16.3), y - 0.6 + d, 1.3, 0.9, 0.65);
          line(X(20.5), y + 1.5 + d, X(21.5), y + 4 + d, 0.3, 0.3);
        });
      });
    }
    // 毛糸（撚り目付き）
    part(() => {
      for (const s of strings) path(s, 1, (x, y, px, py) => (((px + py) % 6) < 2 ? W : B));
    });
    for (const y of [16, 26, 36, 46]) for (const x of [18, 50]) { ell(x, y, 1.7, 1.7, B); ell(x - 0.4, y - 0.4, 0.6, 0.6, W); }
    if (f >= 23 && f < 29) spark(34, 8, f < 26 ? 3.5 : 2);
    if (f >= 47 || f < 5) spark(34, 56, 2.5);
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cats_cradle_mono;
},
function(){
const stilts_takeuma_mono = (() => {
  // 竹馬　1bit 12fps 48コマ
  const L = 72, DX = 1, DY = 4;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    [[21, 1, Math.sin(p)], [47, -1, -Math.sin(p)]].forEach(q => {
      const x = q[0], s = q[1], lift = Math.max(0, q[2]) * 6;
      xf(s * Math.max(0, q[2]) * 0.07, x, 58, 0, -lift);
      part(() => {
        rect(x - 3, 9, 7, 52, (lx, y) => {
          const u = (lx - x + 3.5) / 7;
          const grain = Math.abs(lx - x - 1) < 0.25 && ((y + 80) % 7) < 4 ? 0.35 : 0;
          return 0.15 + 0.95 * tone(u) - grain;
        });
        for (const y of [19, 33, 50]) {
          rect(x - 4, y, 9, 2, lx => 0.3 + 0.9 * tone((lx - x + 4.5) / 9));
          rect(x - 4, y + 2, 9, 1, B);
          line(x - 3, y - 0.8, x + 3, y - 0.8, B, 0.3);
        }
        ell(x, 9, 3.4, 2, W);
        ell(x, 9, 2, 1.1, B);
      });
      part(() => {
        poly([[x + s * 2, 41], [x + s * 10, 41], [x + s * 10, 45], [x + s * 3, 52], [x + s * 2, 52]], 0.2);
        poly([[x + s * 2, 45], [x + s * 8, 45], [x + s * 3, 49]], B);
        rect(Math.min(x + s * 3, x + s * 11), 39, 9, 4, 0.38);
        rect(Math.min(x + s * 3, x + s * 11), 39, 9, 1.4, W);
      });
      part(() => {
        for (const y of [40, 43, 49]) rect(x - 4, y, 9, 2, (lx, ly, px, py) => (((px + py) % 4) === 0 ? B : W));
        line(x - 3, 42, x + 3, 42, B, 0.3);
        line(x - 3, 45, x + 3, 48, W, 0.6);
      });
      xf();
    });
    for (const q of [[21, f - 24], [47, f]]) {
      const t = (q[1] + 48) % 48;
      if (t < 9) for (const s of [-1, 1]) puff(q[0] + s * (6 + t), 60 - t * 0.5, t < 5 ? 1 : 0.2);
    }
    if (f % 24 > 6 && f % 24 < 12) spark(f < 24 ? 45 : 19, 14, 2.5);
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stilts_takeuma_mono;
},
function(){
const ohajiki_marbles_mono = (() => {
  // おはじき　1bit 12fps 48コマ
  const L = 72, DX = 4, DY = -2;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const disc = (x, y, rx, ry, lo, hi, band, ph) => {
      part(() => {
        ell(x, y + 2, rx, ry, 0.1);
        ell(x, y, rx, ry, [lo, hi]);
        // ガラスの中の筋
        ell(x, y, rx - 2, ry - 1.6, (u, v) => {
          const s = v - y + Math.sin((u - x) * 0.55 + ph) * 2.4;
          if (Math.abs(s) < 1.2) return band;
          if (Math.abs(Math.abs(s) - 1.7) < 0.5) return band === W ? B : W;
          return null;
        });
        ell(x, y, rx - 0.9, ry - 0.9, (u, v) => {
          const a = (u - x) / (rx - 0.9), b = (v - y) / (ry - 0.9), r = a * a + b * b;
          return r > 0.62 && a + b > 0.6 ? W : null;
        });
        ell(x - rx * 0.45, y - ry * 0.45, 2.3, 1.4, W);
      });
    };
    const ease = t => t * t * (3 - 2 * t);
    let slide = 0, push = 0;
    if (f >= 10 && f < 19) slide = Math.pow((f - 9) / 10, 0.7);
    else if (f >= 19 && f < 32) slide = 1;
    else if (f >= 32) slide = 1 - ease((f - 31) / 17);
    if (f >= 19 && f < 27) push = 1 - Math.pow(1 - (f - 18) / 9, 2);
    else if (f >= 27 && f < 32) push = 1;
    else if (f >= 32) push = 1 - ease((f - 31) / 17);
    disc(20, 16, 9, 7, 0.45, 1.1, B, 1);
    disc(52, 49, 9, 7, 0.2, 0.8, W, 2.5);
    disc(42 + push * 9, 28 - push * 5, 9.5, 7.5, 0.05, 0.6, W, 0.4);
    disc(21 + slide * 11, 45 - slide * 9, 10, 8, 0.3, 0.9, W, 3.6 + slide * 6);
    const pull = f < 7 ? f / 7 : f < 10 ? 1 : f < 12 ? -0.6 : f < 18 ? -0.6 * (1 - (f - 12) / 6) : 0;
    const fx = 13 - pull * 3, fy = 53 + pull * 2.5;
    part(() => {
      seg(5, 61, 12, 60, 4.5, 0.7, 4.5);
      seg(9, 59, 20, 59, 3.6, 0.85, 3);
      line(16, 57.5, 18, 57.5, B, 0.3);
    });
    part(() => {
      ell(10, 58, 6.5, 5.5, [0.7, 1.15]);
      seg(10, 56, fx + 1, fy - 1, 3.2, W, 2.6);
      line(10, 59.5, fx + 2, fy + 1.5, 0.6, 0.5);
      ell(fx + 1.8, fy - 2.4, 1.4, 1, 0.6);
    });
    if (f >= 19 && f < 25) {
      const r = f - 18;
      spark(40, 31, r < 3 ? 4 : 2);
      for (const d of [[-1, -1], [1, 1], [-1, 0.3], [0.3, 1.2]]) puff(39 + d[0] * (6 + r), 33 + d[1] * (6 + r), 0.2);
    }
    if (f >= 10 && f < 17) for (let k = 0; k < 3; k++) streak(13 + k * 3 + (f - 10), 40 - k - (f - 10), 15 + k * 3 + (f - 10), 37 - k - (f - 10));
    if (f % 24 < 4) spark(f < 24 ? 16 : 55, f < 24 ? 12 : 46, 2.5);
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ohajiki_marbles_mono;
},
function(){
const electric_coffee_mill_mono = (() => {
  // 電動コーヒーミル　1bit 12fps 48コマ
  const L = 72, DX = 1, DY = 3;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const t = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const run = f < 40;
    const jx = run ? f % 2 : 0;
    xf(0, 0, 0, run ? (f % 4 < 2 ? 0 : 0.5) : 0, 0);
    part(() => {
      poly([[20, 7], [48, 7], [44, 27], [24, 27]], x => (x > 42 ? 0.7 : W));
    });
    const top = 12 + t * 9;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
      const i = r * 6 + c, bx = 23 + c * 4.6 + (r % 2) * 2.2, by = 25 - r * 3.2;
      const hop = run && by < top + 4 ? Math.round(Math.sin(i * 2.3 + f * 1.3)) : 0;
      if (by < top || Math.abs(bx - 34) >= 9.5 + (26 - by) * 0.18) continue;
      const x = bx + (hop ? jx : 0), y = by + hop;
      part(() => {
        ell(x, y, 2.4, 1.9, [0.02, 0.55]);
        line(x - 1.2, y + 0.6, x + 1.2, y - 0.6, W, 0.3);
      });
    }
    line(23, 9, 26, 24, W); line(45, 9, 42, 23, 0.4, 0.3);
    part(() => { rect(18, 4, 32, 4, x => (x < 30 ? 0.3 : 0.1)); rect(19, 4, 30, 1.2, W); rect(29, 2, 10, 2, 0.25); });
    part(() => {
      rect(17, 27, 34, 34, x => { const u = (x - 16.5) / 34; return u > 0.08 && u < 0.14 ? 0.85 : u > 0.14 && u < 0.2 ? 0.4 : u > 0.9 ? 0.25 : 0.04; });
      rect(17, 27, 34, 2, 0.8);
      rect(17, 29, 34, 1, B);
    });
    part(() => { rect(20, 32, 18, 3, (x, y) => (y < 33 ? W : 0.55)); }, W);
    part(() => { ell(44, 34, 3.4, 3.4, [0.4, 1.2]); line(44, 34, 46, 32, B); }, W);
    ell(22.5, 33.5, 1.2, 1.2, run ? W : B);
    part(() => rect(21, 39, 26, 19, B), W);
    part(() => rect(23, 42, 22, 15, x => (x < 26 ? 0.2 : 0.03)), 0);
    const h = 2 + t * 9;
    // 挽いた粉
    poly([[23, 57], [45, 57], [45, 55 - h * 0.3], [34, 56 - h], [23, 55 - h * 0.3]], (x, y, px, py) => (((px * 7 + py * 3) % 5) === 0 ? B : x > 37 ? 0.45 : 0.7));
    if (run) for (let y = 40; y < 56 - h; y++) {
      const k = (y - f * 2 + 96) % 4;
      if (k < 3) { rect(33 + ((y + f) % 2), y, 1, 1, 0.75); if (k === 0) rect(35 - ((y + f) % 3), y, 1, 1, W); }
    }
    line(24, 43, 24, 52, W, 0.35); line(26, 43, 26, 46, W, 0.3);
    part(() => rect(31, 39, 6, 2, 0.8));
    part(() => { rect(19, 60, 6, 2, 0.3); rect(43, 60, 6, 2, 0.3); });
    xf();
    if (run && f % 4 < 2) for (const s of [-1, 1]) { streak(34 + s * 20, 36, 34 + s * 23, 33); streak(34 + s * 20, 42, 34 + s * 24, 42); }
    if (f % 24 < 5) spark(20, 30, 2.5);
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return electric_coffee_mill_mono;
},
function(){
const handy_fan_mono = (() => {
  // ハンディ扇風機　1bit 12fps 48コマ
  const L = 72, DX = 0, DY = 1;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const cx = 27, cy = 25;
    part(() => {
      seg(27, 44, 27, 58, 4.6, x => (x < 24 ? 0.9 : x < 25.5 ? W : x < 29 ? 0.65 : 0.35), 5.2);
      rect(23, 56, 9, 1, B);
    });
    part(() => rect(22, 61, 11, 2, 0.4));
    part(() => { ell(27, 50, 2.2, 3, W); ell(27, 50, 0.9, 1.3, B); });
    part(() => rect(24, 43, 7, 3, 0.35));
    part(() => ell(cx, cy, 20, 20, [0.45, 1.1]));
    part(() => ell(cx, cy, 16.5, 16.5, (x, y) => (y + x < cy + cx - 10 ? 0.22 : 0.08)));
    const ang = f * Math.PI / 4;
    for (let b = 0; b < 3; b++) {
      const a0 = ang + b * TAU / 3;
      seg(cx, cy, cx + Math.cos(a0 - 0.55) * 11, cy + Math.sin(a0 - 0.55) * 11, 1.5, 0.35, 4);
    }
    for (let b = 0; b < 3; b++) {
      const a0 = ang + b * TAU / 3;
      part(() => {
        seg(cx, cy, cx + Math.cos(a0) * 10, cy + Math.sin(a0) * 10, 2, (x, y, px, py, t) => 0.65 + t * 0.4, 5);
        line(cx + Math.cos(a0 + 0.25) * 6, cy + Math.sin(a0 + 0.25) * 6, cx + Math.cos(a0 + 0.2) * 11, cy + Math.sin(a0 + 0.2) * 11, W, 0.8);
      });
    }
    // 前面の格子
    for (let k = 0; k < 8; k++) {
      const a1 = k * TAU / 8 + 0.2;
      line(cx + Math.cos(a1) * 6, cy + Math.sin(a1) * 6, cx + Math.cos(a1) * 17, cy + Math.sin(a1) * 17, 0.75, 0.35);
    }
    part(() => { ell(cx, cy, 5.5, 5.5, [0.45, 1.15]); ell(cx - 1.5, cy - 1.5, 1.4, 1.4, W); });
    [[13, 0], [23, 9], [32, 3], [42, 13]].forEach((w, i) => {
      const o = (f * 2 + w[1]) % 16;
      const y0 = w[0] + (i % 2), pts = [];
      for (let k = 0; k < 9 && 45 + o + k < 65; k++) pts.push([45 + o + k, y0 + Math.sin((k + o) * 0.6)]);
      for (let k = 1; k < pts.length; k++) streak(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]);
    });
    if (f % 16 < 5) spark(14, 12, 2.5);
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return handy_fan_mono;
},
function(){
const rice_polisher_mono = (() => {
  // 家庭用精米機　1bit 12fps 48コマ
  const L = 72, DX = 2, DY = 3;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const t = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const run = f < 40;
    part(() => poly([[19, 8], [49, 8], [45, 23], [23, 23]], x => (x > 43 ? 0.7 : W)));
    const top = 11 + t * 8;
    // 玄米の粒
    poly([[21.5, top + 1], [28, top - 1], [34, top + t * 4], [40, top - 1], [46.5, top + 1], [44, 23], [24, 23]], (x, y) => {
      const yy = y + (run && y < top + 4 ? (f >> 2) % 2 : 0);
      const row = Math.floor((yy + 40) / 2.2), u = (x + 80 + (row % 2) * 1.7) % 3.4, v = (yy + 40) % 2.2;
      return u < 0.7 || v < 0.5 ? B : u < 1.8 ? 0.8 : 0.45;
    });
    line(22, 10, 25, 21, W, 0.6);
    part(() => { rect(17, 5, 34, 3, x => (x < 40 ? W : 0.75)); rect(28, 2, 12, 3, 0.85); rect(29, 2, 10, 1, W); });
    part(() => {
      rect(13, 23, 42, 38, (x, y) => { const u = (x - 12.5) / 42; return u > 0.93 ? 0.45 : u > 0.82 ? 0.7 : u > 0.72 ? 0.88 : W; });
      rect(13, 37, 42, 1, B);
      rect(13, 59, 42, 2, 0.6);
    });
    part(() => { rect(18, 27, 22, 7, 0.55); rect(19, 28, 20, 5, B); });
    for (let i = 0; i < 5; i++) rect(21 + i * 3.5, 30, 2, 2, run && ((f >> 2) % 5) >= i ? W : 0.25);
    const lamp = run && f % 8 < 6;
    part(() => ell(47, 30, 3.2, 3.2, lamp ? W : [0, 0.35]));
    if (lamp) { ell(47, 30, 1.2, 1.2, B); streak(51, 27, 53, 25); streak(47, 25.5, 47, 24); }
    part(() => rect(17, 40, 34, 18, 0.35));
    part(() => rect(19, 42, 30, 15, x => (x < 23 ? 0.2 : 0.04)));
    const h = 2 + t * 10;
    poly([[19, 57], [49, 57], [49, 55 - h * 0.25], [34, 56 - h], [19, 55 - h * 0.25]], (x, y, px, py) => (((px * 5 + py * 3) % 9) === 0 ? B : x > 40 ? 0.78 : W));
    if (run) for (let y = 40; y < 56 - h; y++) if ((y - f * 2 + 96) % 3 < 2) { rect(33 + ((y + f) % 2), y, 1, 1, W); rect(35, y + 1, 1, 1, 0.7); }
    line(20, 43, 20, 52, W, 0.35);
    part(() => { rect(28, 38, 12, 3, 0.85); rect(29, 38, 10, 1, W); });
    part(() => { rect(16, 60, 7, 2, 0.3); rect(45, 60, 7, 2, 0.3); });
    if (f % 24 < 5) spark(16, 26, 2.5);
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rice_polisher_mono;
},
function(){
const yuzu_tea_mono = (() => {
  // ゆず茶　1bit 12fps 48コマ
  const L = 70, DX = -1, DY = -3;
  const D = 156, K = D / L, B = -2, W = -3, N = 48, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const px32 = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(D * D), pool = [new Uint8Array(D * D), new Uint8Array(D * D)], post = [];
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const DISC = [];
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 4.5 && (x || y)) DISC.push([x, y]);
  let g = base, depth = 0, CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0;
  // 階調は網点に変換（0=黒, 1=白, B/W=ベタ）
  const ink = (v, x, y) => (v === B ? 1 : v === W ? 2 : v * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);

  function xf(a, ox, oy, tx, ty) {
    CA = Math.cos(a || 0); SA = Math.sin(a || 0); OX = ox || 0; OY = oy || 0; TX = tx || 0; TY = ty || 0;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - OX, v = (k & 2 ? y1 : y0) - OY;
      const X = OX + TX + u * CA - v * SA, Y = OY + TY + u * SA + v * CA;
      a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y);
    }
    const xa = Math.max(1, Math.floor((a + DX) * K) - 1), xb = Math.min(D - 2, Math.ceil((c + DX + 1) * K) + 1);
    const ya = Math.max(1, Math.floor((b + DY) * K) - 1), yb = Math.min(D - 2, Math.ceil((d + DY + 1) * K) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x + 0.5) / K - 0.5 - DX - OX - TX, dy = (y + 0.5) / K - 0.5 - DY - OY - TY;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx >= x1 + 0.5 || ly < y0 - 0.5 || ly >= y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null && v !== undefined) g[y * D + x] = ink(v, x, y);
      }
    }
  }
  function rect(x, y, w, h, c) {
    if (w > 0 && h > 0) shape(x, y, x + w - 1, y + h - 1, c);
  }
  // 球の明るさ
  const lit = (nx, ny) => clamp(-0.42 * nx - 0.54 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  // 楕円。[暗, 明] なら球の陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      if (typeof c === "function") return c(x, y, px, py);
      return Array.isArray(c) ? c[0] + (c[1] - c[0]) * lit(nx, ny) : c;
    });
  }
  // 円柱の陰影（左上から光）
  const tone = u => (u < 0.1 ? 0.45 : u < 0.22 ? 0.75 : u < 0.34 ? 1 : u < 0.62 ? 0.65 : u < 0.82 ? 0.4 : 0.15);
  function cyl(x, y, w, h, lo, hi) {
    rect(x, y, w, h, lx => lo + (hi - lo) * tone((lx - x + 0.5) / w));
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    shape(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y, px, py) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y, px, py) : c) : null;
    });
  }
  // 太い線
  function seg(x0, y0, x1, y1, r, c, r1) {
    const e = r1 === undefined ? r : r1, R = Math.max(r, e), ax = x1 - x0, ay = y1 - y0, len = ax * ax + ay * ay || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / len);
      const dx = x0 + t * ax - x, dy = y0 + t * ay - y, w = r + (e - r) * t;
      if (dx * dx + dy * dy > w * w) return null;
      return typeof c === "function" ? c(x, y, px, py, t) : c;
    });
  }
  function line(x0, y0, x1, y1, c, r) { seg(x0, y0, x1, y1, r || 0.45, c); }
  function path(pts, r, c) {
    for (let i = 1; i < pts.length; i++) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, c);
  }
  // 部品ごとに主線を付けて重ねる
  function part(fn, oc) {
    const under = g, layer = pool[depth++], col = oc === W ? 2 : 1;
    layer.fill(0);
    g = layer;
    fn();
    g = under;
    depth--;
    for (let i = D; i < D * D - D; i++) {
      if (!layer[i]) continue;
      under[i] = layer[i];
      if (layer[i - 1] && layer[i + 1] && layer[i - D] && layer[i + D]) continue;
      for (const o of DISC) {
        const j = i + o[0] + o[1] * D;
        if (!layer[j] && under[j]) under[j] = col;
      }
    }
  }
  // ここから下は主線の後に載せる効果
  function put(x, y, c) {
    if (x > 0 && y > 0 && x < D - 1 && y < D - 1) post.push(y * D + x, c);
  }
  const sx = x => Math.round((x + DX + 0.5) * K), sy = y => Math.round((y + DY + 0.5) * K);
  // 白い粒（黒ふち付き）
  function puff(x, y, r) {
    const cx = sx(x), cy = sy(y), R = Math.max(1.5, (r + 0.4) * K), n = Math.ceil(R + 2);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d <= R) put(cx + i, cy + j, 2);
      else if (d <= R + 1.6) put(cx + i, cy + j, 1);
    }
  }
  // 十字のきらめき
  function spark(x, y, r) {
    const cx = sx(x), cy = sy(y), n = Math.round(r * K);
    for (let k = -n - 1; k <= n + 1; k++) for (let o = -1; o <= 1; o++) { put(cx + k, cy + o, 1); put(cx + o, cy + k, 1); }
    for (let k = -n; k <= n; k++) { put(cx + k, cy, 2); put(cx, cy + k, 2); }
    for (const o of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(cx + o[0], cy + o[1], 2);
  }
  // 文字列の点絵（# 黒, o 白）
  function stamp(x, y, rows) {
    const cx = sx(x), cy = sy(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(cx + i - (row.length >> 1), cy + j - (rows.length >> 1), row[i] === "o" ? 2 : 1);
    });
  }
  // 動きの細線（主線を付けない）
  function streak(x0, y0, x1, y1) {
    const ax = sx(x0), ay = sy(y0), bx = sx(x1), by = sy(y1), n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n);
      put(x, y, 1); put(x + 1, y, 1); put(x, y + 1, 1); put(x + 1, y + 1, 1);
    }
  }

  function scene(f) {
    const p = f * TAU / N;
    part(() => ell(45, 39, 10, 11, (x, y) => (Math.pow((x - 45) / 6, 2) + Math.pow((y - 39) / 7, 2) < 1 ? null : y < 36 ? W : 0.75)));
    part(() => {
      ell(27, 40, 21, 20, (x, y) => (y < 27 ? null : (x - 27) / 21 > 0.8 ? 0.65 : W));
      rect(10, 26, 35, 6, W);
    });
    // お茶
    ell(27, 40, 18, 17.5, (x, y) => (y < 30 ? null : 0.5 - (x - 27) / 46 - (y - 44) / 55));
    rect(11, 30, 33, 7, x => (x < 17 ? 0.8 : 0.62));
    part(() => { ell(27.5, 29, 17, 4.5, 0.62); ell(25, 28.5, 10, 2.2, 0.82); });
    for (let i = 0; i < 6; i++) {
      const a = p + i * TAU / 6, inside = i % 2;
      const x = 27.5 + Math.cos(a) * (inside ? 9 : 11);
      const y = inside ? 41 + Math.sin(a) * 6 + i : 29 + Math.sin(a) * 2.6;
      const d = a * 2 + i;
      part(() => {
        seg(x - Math.cos(d) * 2.6, y - Math.sin(d) * 1.4, x + Math.cos(d) * 2.6, y + Math.sin(d) * 1.4, 1.4, W);
        rect(x - 0.5, y - 0.5, 1, 1, 0.5);
      });
    }
    line(12, 33, 12, 46, W, 0.6); line(14, 49, 17, 53, W, 0.5); line(40, 35, 40, 41, W, 0.35);
    part(() => ell(27.5, 27, 19, 5, (x, y) => (Math.pow((x - 27.5) / 17, 2) + Math.pow((y - 27) / 3.6, 2) < 1 ? null : W)));
    part(() => {
      seg(55, 57, 63, 38, 1.6, (x, y, px, py) => (((px * 2 + py) % 7) === 0 ? B : 0.55), 1.8);
      line(55, 56, 62, 40, 0.9, 0.3);
    });
    part(() => { ell(53, 58, 5.5, 4, [0.2, 0.85]); ell(53, 57, 3.2, 2, 0.15); ell(53, 57.5, 2, 1.2, 0.8); });
    // 湯気
    for (let k = 0; k < 3; k++) {
      const rise = ((f + k * 16) % 48) / 48;
      const top = 19 - rise * 9, len = Math.round(9 * Math.sin(rise * Math.PI)) + 1;
      let px = null, py = 0;
      for (let j = 0; j < len; j++) {
        const y = top + 5 - j, x = 17 + k * 10 + Math.sin(j * 0.75 - p * 3 + k * 2) * 1.8;
        if (y > 23) continue;
        if (px !== null) streak(px, py, x, y);
        px = x; py = y;
      }
    }
  }

  function flush() {
    px32.fill(0);
    for (let i = D; i < D * D - D; i++) {
      if (!base[i]) continue;
      px32[i] = base[i] === 2 ? WHITE : BLACK;
      if (base[i - 1] && base[i + 1] && base[i - D] && base[i + D]) continue;
      for (const o of DISC) {
        const x = (i % D) + o[0], y = ((i / D) | 0) + o[1];
        if (x > 0 && y > 0 && x < D - 1 && y < D - 1 && !base[y * D + x]) px32[y * D + x] = BLACK;
      }
    }
    for (let k = 0; k < post.length; k += 2) px32[post[k]] = post[k + 1] === 2 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    base.fill(0);
    post.length = 0;
    g = base;
    depth = 0;
    xf();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yuzu_tea_mono;
}
]);
