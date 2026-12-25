window.pixelBatch("4161-mono",[
function(){
const juice_box_mono = (() => {
  // 紙パックジュース　1bit 12fps 48コマ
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
    const sq = f % 24 < 12 ? Math.sin((f % 24) / 12 * Math.PI) : 0;
    const d = sq * 3.4;
    part(() => poly([[41, 22], [53, 17], [53 - d * 0.5, 38], [53, 57], [41, 62]], x => (x > 49 ? 0.12 : 0.28)));
    part(() => {
      poly([[14, 22], [42, 22], [42 - d, 42], [42, 62], [14, 62], [14 + d, 42]], (x, y) => {
        if (y > 55) return ((x + y * 0.8) % 5) < 2 ? 0.1 : 0.4;
        return x < 18 + d ? 0.85 : x < 33 ? 0.6 : 0.45;
      });
      rect(14, 54, 29, 1, W);
    });
    part(() => {
      poly([[14, 22], [42, 22], [53, 17], [26, 17]], W);
      poly([[14, 22], [42, 22], [42, 24], [14, 24]], 0.9);
    });
    part(() => poly([[42, 22], [53, 17], [51, 22], [43, 27]], 0.55));
    line(26, 18, 50, 18, B, 0.3);
    // 果物の絵
    part(() => {
      ell(27 - d * 0.2, 41, 9, 9, (x, y, px, py) => ((px % 4 === 0 && py % 4 === 0) ? B : 0.6 + 0.55 * lit((x - 27 + d * 0.2) / 9, (y - 41) / 9)));
      ell(27 - d * 0.2, 39.5, 1.5, 1, B);
    });
    part(() => {
      const cx = 33 - d * 0.2;
      ell(cx, 47, 6.5, 6.5, W);
      ell(cx, 47, 5, 5, 0.8);
      for (let k = 0; k < 6; k++) line(cx, 47, cx + Math.cos(k * TAU / 6) * 4.6, 47 + Math.sin(k * TAU / 6) * 4.6, W, 0.45);
      ell(cx, 47, 1, 1, W);
    });
    part(() => { seg(27, 32, 33, 29, 0.8, 0.2, 2.4); ell(32, 30, 3.4, 2, [0.05, 0.5]); line(29, 31.5, 34, 29.5, W, 0.3); }, W);
    if (sq > 0.3) { line(17 + d, 34, 19 + d, 42, B); line(19 + d, 42, 17 + d, 50, B); line(40 - d, 33, 39 - d, 40, B); }
    part(() => {
      seg(33, 20, 33, 9, 2.6, W);
      seg(33, 9, 46, 4.5, 2.6, W);
      seg(33, 20, 33, 9, 0.7, 0.55);
      seg(33, 9, 46, 4.5, 0.7, 0.55);
    });
    line(30.5, 10, 35, 11.5, B, 0.3); line(30.5, 8, 35.5, 9, B, 0.3);
    const u = (f % 24) / 24;
    for (let k = 0; k < 5; k++) {
      const s = u * 26 - k * 1.2;
      if (s < 0 || s > 24) continue;
      const x = s < 11 ? 33 : 33 + (s - 11), y = s < 11 ? 20 - s : 9 - (s - 11) * 0.35;
      rect(x - 1, y - 0.5, 3, 2, B);
    }
    ell(33, 20, 3.5, 1.4, B); rect(32, 18, 3, 2, W);
    if (sq > 0.75) for (const s of [[9, 40, -1], [58, 36, 1]]) { streak(s[0], s[1], s[0] + s[2] * 3, s[1] - 2); streak(s[0], s[1] + 4, s[0] + s[2] * 3, s[1] + 4); }
    if (f % 24 > 14 && f % 24 < 20) spark(18, 27, 2.5);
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
return juice_box_mono;
},
function(){
const horchata_mono = (() => {
  // オルチャータ　1bit 12fps 48コマ
  const L = 72, DX = 0, DY = 3;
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
    const bob = Math.sin(p), bob2 = Math.sin(p + 2.2);
    // シナモン棒
    part(() => {
      seg(38, 34, 52, 5, 2.8, (x, y, px, py) => (((px + (py >> 2)) % 5) === 0 ? B : 0.35));
      line(37, 32, 50.5, 5, 0.85, 0.5);
      ell(52, 5, 2.8, 2.4, 0.65); ell(52, 5, 1.3, 1.1, B);
    });
    part(() => poly([[16, 14], [50, 14], [46, 62], [20, 62]], x => (x > 45 ? 0.55 : W)));
    poly([[18.5, 20], [47.5, 20], [44.5, 58], [21.5, 58]], x => (x < 34 ? 0.97 : x < 39 ? 0.86 : x < 43 ? 0.7 : 0.5));
    rect(22, 58, 23, 2, 0.3);
    for (const q of [[24, 27 + bob * 1.6, -0.25, 9], [35, 30 + bob2 * 1.6, 0.3, 8], [28, 39 - bob * 1.2, 0.15, 8]]) {
      xf(q[2] + Math.sin(p + q[0]) * 0.1, q[0] + 4, q[1] + 4);
      part(() => rect(q[0], q[1], q[3], q[3], (x, y) => (x - q[0] < 2 || y - q[1] < 2 ? W : x - q[0] + (y - q[1]) > q[3] ? 0.62 : 0.92)));
      xf();
    }
    part(() => { ell(33, 21, 14.5, 3.6, 0.9); ell(31, 20, 8, 1.8, W); });
    for (const q of [[24, 21], [28, 20], [29, 22], [33, 21], [36, 19], [38, 22], [41, 21], [31, 19], [35, 23]]) ell(q[0] + 0.3, q[1], 0.8, 0.55, B);
    part(() => ell(33, 15, 17, 3.6, (x, y) => (Math.pow((x - 33) / 15.4, 2) + Math.pow((y - 15) / 2.4, 2) < 1 ? null : W)));
    line(21, 23, 23, 54, W, 0.6);
    // 水滴
    for (const q of [[20, 0], [41, 17], [27, 33], [45, 40]]) {
      const t = (f + q[1]) % 48;
      const y = 26 + (t < 20 ? 0 : (t - 20) * 1.15);
      if (y < 57) {
        stamp(q[0], y + 1, ["..#..", ".#o#.", "#ooo#", "#oo##", ".###."]);
        if (t >= 24) streak(q[0], y - 4, q[0], y - 2.5);
      }
    }
    if (f % 24 < 5) spark(19, 17, 2.5);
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
return horchata_mono;
},
function(){
const beer_flight_mono = (() => {
  // ビール飲み比べ　1bit 12fps 48コマ
  const L = 76, DX = 3, DY = 2;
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
    // 4杯の濃さ（金・琥珀・濃琥珀・黒）
    const beers = [0.72, 0.48, 0.25, 0.02];
    part(() => {
      rect(6, 48, 56, 8, (x, y) => (y < 50 ? 0.85 : Math.sin(y * 2.4 + Math.sin(x * 0.22) * 2) > 0.75 ? 0.15 : 0.5));
      rect(6, 54, 56, 2, 0.25);
      ell(6, 52, 3, 3.8, 0.6); ell(62, 52, 3, 3.8, 0.3);
    });
    part(() => { rect(9, 56, 8, 4, 0.3); rect(51, 56, 8, 4, 0.3); });
    beers.forEach((b, i) => {
      const x = 6 + i * 15;
      const cyc = ((f - i * 6 + 48) % 24) / 24;
      const fo = Math.sin(cyc * Math.PI);
      part(() => poly([[x, 17], [x + 12, 17], [x + 10, 49], [x + 2, 49]], u => (u > x + 9 ? 0.6 : W)));
      poly([[x + 1.5, 24], [x + 10.5, 24], [x + 9, 46.5], [x + 3, 46.5]], u => (u < x + 4 ? b + 0.2 : u > x + 7.5 ? b - 0.15 : b));
      line(x + 2.5, 26, x + 3.5, 43, W, 0.35);
      for (let k = 0; k < 4; k++) {
        const t = ((f + k * 12 + i * 6) % 24) / 24;
        const by = 44 - t * 18;
        stamp(x + 5 + ((k * 3 + i) % 4), by, b > 0.7 ? [".#.", "#o#", ".#."] : [".o.", "o#o", ".o."]);
      }
      part(() => {
        ell(x + 3, 21 - fo * 2.5, 3.4, 3.2 + fo, [0.75, 1.2]);
        ell(x + 9, 21 - fo * 1.8, 3.6, 3 + fo, i === 3 ? [0.5, 1] : [0.75, 1.2]);
        ell(x + 6, 19 - fo * 4, 4.4, 3.6 + fo * 1.4, i === 3 ? [0.6, 1.1] : [0.8, 1.25]);
        rect(x + 1, 21, 11, 4, i === 3 ? 0.75 : 0.95);
        rect(x + 1, 24, 11, 1, 0.55);
        if (i % 2) rect(x + 9, 25, 2, 2 + fo * 3, 0.95);
      });
      if (cyc > 0.3 && cyc < 0.55) spark(x + 4, 15 - fo * 3, 2);
    });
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
return beer_flight_mono;
},
function(){
const kusudama_ball_mono = (() => {
  // くす玉　1bit 12fps 48コマ
  const L = 76, DX = 3, DY = 4;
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
    let open = 0;
    if (f >= 8 && f < 14) open = (f - 7) / 6;
    else if (f >= 14 && f < 38) open = 1;
    else if (f >= 38 && f < 46) open = 1 - (f - 37) / 9;
    const shake = f < 8 ? (f % 2 ? 1 : -1) * (f > 2 ? 1 : 0) : 0;
    line(34, 2, 34, 7, B, 0.6);
    part(() => { rect(29, 3, 11, 3, 0.3); rect(29, 3, 11, 1, W); });
    if (open > 0) {
      const len = f < 38 ? Math.min(30, (f - 8) * 3) : 30 * open;
      const wv = Math.sin(p * 3);
      // 垂れ幕
      part(() => {
        poly([[27, 20], [41, 20], [41 + wv, 20 + len], [34 + wv, 17 + len], [27 + wv, 20 + len]], x => (x < 38 ? W : 0.75));
        for (let y = 26; y < 17 + len; y += 7) { const cx = 34 + wv * (y - 20) / 30; ell(cx, y, 2.8, 2.8, B); ell(cx, y, 1.2, 1.2, W); }
        rect(27, 20, 15, 2, 0.3);
      });
      for (const s of [-1, 1]) {
        part(() => {
          const pts = [];
          for (let k = 0; k <= 8; k++) pts.push([34 + s * (10 + k * 0.6) + Math.sin(k * 1.3 - p * 4 + s) * 2, 22 + k * len / 9]);
          path(pts, 1.3, s < 0 ? (x, y) => (((y + 80) % 4) < 2 ? B : W) : 0.45);
        });
      }
    }
    for (const s of [-1, 1]) {
      xf(-s * open * 0.55, 34, 8, s * open * 5 + shake, -open);
      part(() => {
        ell(34, 23, 17, 16.5, (x, y) => {
          if ((x - 34) * s < 0) return null;
          const nx = (x - 34) / 17, ny = (y - 23) / 16.5, r = Math.hypot(nx, ny);
          if (r > 0.6 && r < 0.68) return 0.2;
          return 0.3 + 0.9 * lit(nx, ny);
        });
        if (open > 0.3) ell(34, 23, 5, 15.5, x => ((x - 34) * s >= 0 ? 0.1 : null));
        rect(s < 0 ? 33 : 34, 8, 2, 31, s < 0 ? W : B);
      });
      xf();
    }
    if (open === 0) part(() => { ell(34 + shake, 23, 5, 5, [0.05, 0.6]); ell(34 + shake, 23, 2, 2, W); });
    if (open === 0) {
      const sw = Math.sin(p * 2) * 2;
      part(() => { for (let y = 39; y < 53; y++) rect(33 + shake + sw * (y - 39) / 14, y, 3, 1, ((y / 3) | 0) % 2 ? 0.2 : W); });
      part(() => {
        poly([[32 + sw, 52], [37 + sw, 52], [40 + sw * 1.4, 62], [29 + sw * 1.4, 62]], x => (((x - sw + 80) % 3) < 1 ? B : 0.4));
        rect(31 + sw, 52, 7, 2, W);
      });
    }
    // 紙吹雪
    if (f >= 9) {
      const age = f - 9;
      const bits = [["###", "#o#", "###"], [".#.", "###", ".#."], ["##..", "###.", ".###", "..##"], ["####", "#oo#", "####"]];
      for (let i = 0; i < 30; i++) {
        const vx = ((i * 37) % 53) - 26;
        const x = 34 + vx * Math.min(1, age / 10) + Math.sin(age * 0.5 + i) * 1.5;
        const y = 18 + ((i * 17) % 13) - Math.sin(Math.min(1, age / 8) * Math.PI) * 9 + age * (0.7 + (i % 5) * 0.14);
        if (y > 64 || (f > 40 && i % 2)) continue;
        stamp(x, y, bits[(i + ((f >> 2) % 2)) % 4]);
      }
    }
    if (f >= 9 && f < 14) { spark(12, 12, 3); spark(56, 12, 3); }
    if (f < 8 && f % 6 < 4) spark(25, 15, 2.5);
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
return kusudama_ball_mono;
},
function(){
const easter_eggs_mono = (() => {
  // イースターエッグ　1bit 12fps 48コマ
  const L = 70, DX = 1, DY = -5;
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
    const nest = front => {
      for (let i = 0; i < 46; i++) {
        const x = 8 + (i * 23) % 52, y = front ? 49 + (i * 7) % 10 : 41 + (i * 5) % 6;
        const dx = 7 + (i % 4), dy = ((i * 3) % 7) - 3;
        seg(Math.max(5, x - dx / 2), y - dy / 2, Math.min(62, x + dx / 2), y + dy / 2, 0.55, [W, 0.6, B, 0.9][i % 4]);
      }
    };
    part(() => { ell(34, 48, 28, 10, 0.2); nest(false); });
    const egg = (cx, cy, rx, ry, kind, ang) => {
      xf(ang, cx, cy + ry);
      part(() => {
        ell(cx, cy, rx, ry, (x, y) => {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          const mx = nx / (ny < 0 ? 1 + ny * 0.24 : 1);
          if (mx * mx + ny * ny > 1) return null;
          const v = lit(mx, ny);
          const shade = v < 0.22 ? -0.35 : 0;
          if (kind === 0) {
            // 水玉
            const u = ((x - cx + 40) % 7) - 3.5, w = ((y - cy + 40 + ((((x - cx + 40) / 7) | 0) % 2) * 3.5) % 7) - 3.5;
            return (u * u + w * w < 3.6 ? 1 : 0.12 + v * 0.45) + shade;
          }
          if (kind === 1) {
            // しま
            const w = (y - cy + 40) % 9;
            return (w < 2.4 ? B : w < 3.6 ? 1 : 0.6 + v * 0.55) + (w < 2.4 ? 0 : shade);
          }
          // ぎざぎざ
          const z = Math.abs(((x - cx + 40) % 8) - 4) - 2;
          const w = y - cy - z;
          if (Math.abs(w) < 1.6) return 1 + shade;
          if (Math.abs(w - 6) < 1 || Math.abs(w + 6) < 1) return B;
          return 0.25 + v * 0.5;
        });
        ell(cx - rx * 0.42, cy - ry * 0.5, 1.6, 2.6, W);
      });
      xf();
    };
    const rock = o => { const t = (f - o + 48) % 48; return t < 16 ? Math.sin(t / 16 * TAU * 1.5) * 0.24 * (1 - t / 16) : 0; };
    egg(20, 34, 10.5, 14, 0, rock(0));
    egg(48, 34, 10.5, 14, 2, rock(32));
    egg(34, 34, 12, 17, 1, rock(16));
    part(() => {
      poly([[5, 46], [14, 52], [27, 49], [34, 53], [44, 49], [55, 52], [63, 46], [58, 58], [46, 62], [22, 62], [10, 57]], 0.25);
      nest(true);
    });
    for (const q of [[[16, 26], 0], [[30, 22], 16], [[44, 26], 32]]) { const t = (f - q[1] + 48) % 48; if (t > 3 && t < 10) spark(q[0][0], q[0][1], t < 7 ? 3 : 2); }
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
return easter_eggs_mono;
},
function(){
const lava_lamp_mono = (() => {
  // ラバランプ　1bit 12fps 48コマ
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
    const p = f * TAU / N;
    const half = y => 7 + (y - 9) * 0.19;
    part(() => rect(21, 8, 27, 39, (x, y) => (Math.abs(x - 34) <= half(y) ? 0.2 - (x - 34) / 60 + (y - 30) / 120 : null)));
    const s1 = Math.sin(p), s2 = Math.sin(p + 2.3), s3 = Math.sin(p + 4.4);
    const blobs = [[34 + Math.sin(p * 2) * 2, 29 - s1 * 15, 5.6 + Math.cos(p) * 0.8, 1 + 0.45 * Math.abs(Math.cos(p))],
      [31 + s2 * 1.5, 29 - s2 * 13, 4, 1 + 0.3 * Math.abs(Math.cos(p + 2.3))],
      [38 - s3 * 1.5, 30 - s3 * 15, 3.2, 1.1], [34, 46, 9.5, 0.55], [34, 10, 5, 0.5]];
    rect(20, 9, 29, 37, (x, y) => {
      if (Math.abs(x - 34) > half(y) - 1) return null;
      let v = 0, lx = 0, ly = 0;
      for (const b of blobs) {
        const dx = x - b[0], dy = (y - b[1]) / b[3];
        const w = b[2] * b[2] / (dx * dx + dy * dy + 0.5);
        v += w * w; lx += dx * w * w; ly += dy * w * w;
      }
      if (v < 0.9) return v > 0.62 ? B : null;
      const sh = -(lx * 0.5 + ly * 0.6) / v / 6;
      return sh > 0.2 ? W : sh > -0.35 ? 0.85 : 0.6;
    });
    for (let y = 12; y < 40; y++) { const w = half(y); rect(34 - w + 1.6, y, 1, 1, W); rect(34 + w - 2, y, 1, 1, 0.45); }
    part(() => poly([[29, 3], [39, 3], [42, 9], [26, 9]], x => (x < 30 ? 0.75 : x < 34 ? W : x < 38 ? 0.45 : 0.2)));
    const metal = (cx, w) => x => 0.1 + 0.95 * tone((x - cx + w) / (2 * w));
    part(() => poly([[21, 46], [47, 46], [42, 53], [26, 53]], metal(34, 13)));
    part(() => poly([[26, 53], [42, 53], [50, 62], [18, 62]], metal(34, 16)));
    part(() => rect(20, 45, 29, 2, metal(34, 14)));
    line(29, 54, 24, 60, W);
    if (f % 24 < 6) spark(31, 49, 2.5);
    if (f % 16 < 8) { puff(12 + (f % 3), 30 - (f % 16), 0.3); puff(56, 36 - (f % 16), 0.2); }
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
return lava_lamp_mono;
},
function(){
const haniwa_figure_mono = (() => {
  // 埴輪　1bit 12fps 48コマ
  const L = 74, DX = 2, DY = 4;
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
    const sw = Math.cos(p * 2), lean = sw * 0.07, hop = -Math.abs(Math.sin(p * 2)) * 2 + 2;
    // 素焼きの粒子
    const clay = (lo, hi) => (x, y, px, py) => (((px * 13 + py * 29) % 31) === 0 ? B : lo + (hi - lo) * tone(clamp((x - 22) / 25)));
    part(() => { rect(19, 55, 31, 6, clay(0.15, 0.8)); rect(19, 55, 31, 1, W); ell(34, 61, 15.5, 1.6, 0.2); });
    xf(lean, 34, 55, 0, -hop);
    for (const s of [-1, 1]) {
      const u = (s * sw + 1) / 2;
      const ex = 34 + s * 22, ey = 37 - u * 3, hx = 34 + s * (25 - u * 3), hy = 49 - u * 29;
      part(() => {
        seg(34 + s * 10, 34, ex, ey, 3.8, s < 0 ? 0.75 : 0.5, 3.4);
        seg(ex, ey, hx, hy, 3.4, s < 0 ? 0.75 : 0.5, 2.8);
        ell(hx, hy, 3.8, 3.6, [0.25, 1.1]);
      });
    }
    part(() => {
      rect(23, 30, 23, 26, clay(0.25, 0.92));
      rect(23, 45, 23, 3, x => (((x + 80) % 4) < 2 ? W : B));
      rect(23, 44, 23, 1, B); rect(23, 48, 23, 1, B);
      line(29, 49, 29, 55, B, 0.3); line(39, 49, 39, 55, B, 0.3);
    });
    for (let k = 0; k < 7; k++) part(() => ell(25.5 + k * 2.9, 32 + Math.sin(k / 6 * Math.PI) * 4, 1.6, 1.6, k % 2 ? W : 0.15));
    part(() => {
      rect(22, 12, 25, 18, clay(0.35, 1));
      ell(34, 13, 12.5, 7, (x, y) => (y <= 13 ? 0.9 - (x - 22) / 36 : null));
    });
    part(() => { rect(21, 13, 27, 3, 0.85); for (let x = 23; x < 47; x += 4) ell(x, 14, 0.8, 0.8, B); });
    part(() => ell(34, 6, 5, 3, [0.2, 1]));
    for (const s of [-1, 1]) {
      part(() => ell(34 + s * 13, 23, 2.6, 3.4, [0.3, 1]));
      ell(34 + s * 13, 23, 0.9, 1.2, B);
      const x = 34 + s * 6;
      if (f === 22 || f === 23) rect(x - 2, 21, 5, 1, B);
      else { ell(x, 21, 2.6, 3, B); ell(x - 0.8, 19.8, 0.8, 0.8, W); }
    }
    ell(34, 27, 2.6, 2 + (f % 24 < 12 ? 0.6 : 0), B);
    rect(33, 22, 2, 3, W);
    for (const x of [26, 42]) for (let k = 0; k < 3; k++) line(x - 1.5 + k * 1.3, 27, x - 0.8 + k * 1.3, 25.5, B, 0.25);
    xf();
    if (f % 12 < 7) stamp(sw < 0 ? 10 : 57, 7 + (f % 12), [
      "....##...", "....###..", "....#.##.", "....#..##", "....#...#", "....#....", ".####....", "#####....", "#####....", ".###....."]);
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
return haniwa_figure_mono;
},
function(){
const chaise_longue_mono = (() => {
  // 寝椅子　1bit 12fps 48コマ
  const L = 72, DX = 2, DY = 0;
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
    const sheen = 34 + Math.sin(p) * 20;
    // ビロード（艶の帯が移動）
    const velvet = b => (x, y) => {
      const d = Math.abs(x - sheen + (y - 40) * 0.6);
      return b + (d < 3 ? 0.55 : d < 7 ? 0.25 : 0);
    };
    for (const q of [[23, -1], [46, 1], [14, -1], [55, 1]]) {
      const x = q[0], s = q[1], back = x === 23 || x === 46;
      part(() => {
        const c = back ? 0.45 : 0.85;
        seg(x, 47, x + s * 3, 52, 2.8, c, 2);
        seg(x + s * 3, 52, x + s * 0.5, 56, 2, c, 1.2);
        seg(x + s * 0.5, 56, x + s * 3, back ? 56 : 59, 1.2, c, 1.8);
        if (!back) line(x, 48, x + s * 2, 51, W, 0.4);
      });
    }
    part(() => {
      poly([[8, 17], [20, 17], [23, 28], [30, 36], [30, 42], [8, 42]], velvet(0.18));
      for (const q of [[14, 24], [20, 30], [13, 33]]) { ell(q[0], q[1], 1.4, 1.4, B); ell(q[0] - 0.5, q[1] - 0.5, 0.6, 0.6, W); }
    });
    part(() => {
      ell(12, 16, 9, 7.5, velvet(0.3));
      ell(11, 16, 4.8, 4.2, B);
      ell(11, 16, 2.6, 2.4, W);
      ell(11.3, 16.3, 1.1, 1, 0.3);
    });
    part(() => {
      rect(9, 36, 53, 8, velvet(0.25));
      ell(60, 40, 3.5, 4, velvet(0.12));
      rect(10, 36, 51, 1, W);
    });
    part(() => {
      rect(9, 44, 53, 4, 0.85);
      rect(9, 44, 53, 1, W);
      for (let x = 13; x < 60; x += 6) ell(x + 0.5, 46, 1.2, 0.8, B);
    });
    part(() => {
      seg(24, 31, 32, 31, 5.5, (x, y) => (y < 29 ? 1 : y < 33 ? 0.82 : 0.55));
      rect(26, 26, 2, 11, 0.3); rect(31, 26, 2, 11, 0.3);
    });
    part(() => { ell(33, 31, 2.6, 5, 0.75); ell(33, 31, 1, 1.6, B); });
    const tassel = (x, y, ph) => {
      const o = Math.sin(p * 2 + ph) * 2.2;
      line(x, y, x + o * 0.5, y + 4, B);
      part(() => {
        ell(x + o * 0.5, y + 4, 1.7, 1.7, W);
        poly([[x + o * 0.5 - 1, y + 5], [x + o * 0.5 + 2, y + 5], [x + o + 3, y + 11], [x + o - 2, y + 11]], (u, v, px) => (px % 3 === 0 ? B : W));
      });
    };
    tassel(34, 45, 0);
    tassel(8, 22, 1.5);
    for (let x = 30; x < 42; x += 3) line(x, 48, x + Math.sin(p * 2 + x), 51, B, 0.35);
    if (f % 24 < 6) spark(f < 24 ? 16 : 54, 45, f % 24 > 1 && f % 24 < 4 ? 3 : 2);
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
return chaise_longue_mono;
},
function(){
const kitchen_wagon_mono = (() => {
  // キッチンワゴン　1bit 12fps 48コマ
  const L = 76, DX = 5, DY = 3;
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
    const dx = Math.round(Math.sin(p) * 3), spin = Math.sin(p) * 3 / 3.6;
    xf(0, 0, 0, dx, 0);
    for (const x of [12, 51]) part(() => cyl(x, 17, 3, 41, 0.3, 1));
    part(() => path([[52, 20], [58, 16], [60, 17], [60, 24], [53, 27]], 1.3, 0.75));
    part(() => seg(60, 17, 60, 24, 1.8, 0.1));
    // 瓶と果物
    part(() => {
      rect(17, 12, 7, 15, x => (x < 19 ? 0.6 : x < 22 ? 0.25 : 0.08));
      rect(19, 7, 3, 5, 0.25); rect(19, 5, 3, 2, W);
      rect(17, 18, 7, 5, W); ell(20, 20, 1.6, 1.6, B);
    });
    part(() => {
      rect(26, 17, 7, 10, x => (x < 28 ? 0.95 : x < 31 ? 0.7 : 0.45));
      rect(26, 14, 7, 3, 0.15); rect(26, 14, 7, 1, W);
    });
    part(() => { ell(39, 22, 5, 5, [0.1, 0.75]); line(39, 17, 40, 15, B); ell(42, 16, 2, 1.2, W); ell(37, 20, 0.8, 0.8, W); });
    part(() => { ell(47, 23, 4.6, 4, [0.6, 1.2]); line(50, 22.5, 52, 22.5, B); });
    part(() => { ell(20, 39, 5.5, 3.6, [0.6, 1.2]); ell(26, 38, 4.2, 4.2, [0.3, 0.9]); ell(16, 40, 3, 2.6, [0.05, 0.6]); ell(25, 36, 0.8, 0.8, W); });
    part(() => { rect(33, 32, 5, 11, x => (x < 35 ? 0.75 : 0.3)); rect(34, 29, 3, 3, 0.5); rect(34, 28, 3, 1, W); });
    part(() => { rect(41, 36, 8, 7, x => (x < 43 ? W : x < 47 ? 0.8 : 0.55)); rect(40, 35, 10, 2, 0.2); });
    part(() => { rect(17, 49, 15, 6, x => (x < 20 ? W : 0.9)); rect(17, 51, 15, 1, 0.2); rect(17, 53, 15, 1, 0.2); });
    part(() => { ell(42, 52, 7, 5, [0.15, 1]); rect(35, 47, 15, 2, 0.8); rect(40, 45, 4, 2, B); });
    for (const y of [27, 43, 55]) part(() => {
      rect(10, y, 47, 3, x => (x < 46 ? W : 0.75));
      rect(10, y + 2, 47, 1, 0.4);
    });
    const fl = Math.sin(p * 2) * 1.2;
    part(() => {
      poly([[44, 27], [54, 27], [55 + fl, 39], [50 + fl, 37], [45 + fl, 39]], x => ((Math.floor(x - fl * 0.5 + 40) % 4) < 2 ? 0.15 : W));
      rect(44, 27, 11, 2, 0.4);
    });
    for (const x of [13, 53]) {
      part(() => rect(x - 1, 58, 3, 2, 0.5));
      part(() => {
        ell(x, 60, 3.8, 3.8, B);
        ell(x, 60, 2.4, 2.4, W);
        for (let k = 0; k < 2; k++) { const a = spin * 3 + k * Math.PI / 2; line(x - Math.cos(a) * 2.2, 60 - Math.sin(a) * 2.2, x + Math.cos(a) * 2.2, 60 + Math.sin(a) * 2.2, B, 0.35); }
      });
    }
    xf();
    if (Math.abs(Math.cos(p)) > 0.75) {
      const s = Math.cos(p) > 0 ? -1 : 1, x = s < 0 ? 4 + dx : 61 + dx;
      for (const y of [47, 52]) streak(x, y, x + s * 2.4, y);
    }
    if (f % 24 < 5) spark(18 + dx, 14, 2.5);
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
return kitchen_wagon_mono;
},
function(){
const hanging_egg_chair_mono = (() => {
  // 吊り下げ卵チェア　1bit 12fps 48コマ
  const L = 76, DX = 5, DY = 4;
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
    const sw = Math.sin(p) * 0.16;
    part(() => {
      path([[55, 60], [58, 45], [59, 28], [55, 13], [47, 5], [38, 3], [32, 5], [31, 8]], 1.8, 0.08);
      path([[55, 59], [57, 45], [58, 28], [54, 13], [46, 5], [38, 3]], 0.35, 0.8);
    });
    part(() => ell(39, 61, 22, 2.4, (x, y) => (y < 60 ? 0.5 : x < 40 ? 0.2 : 0.05)));
    xf(sw, 31, 7);
    line(31, 7, 31, 12, B, 0.6);
    for (let y = 7; y < 12; y += 2) { rect(30, y, 1, 1, B); rect(32, y + 1, 1, 1, B); }
    // 籐編み
    const rattan = (x, y) => {
      const u = (x + y + 80) % 4, v = (x - y + 80) % 4;
      if (u < 0.6 || v < 0.6) return B;
      return 0.72 - (x - 31) / 60 - (y - 33) / 80 + (u < 2.2 ? 0.25 : -0.12);
    };
    part(() => ell(31, 33, 20, 22, rattan));
    part(() => ell(31, 35, 15, 17.5, (x, y) => ((x + 80) % 5 < 0.9 ? 0.45 : y < 27 ? 0.03 : 0.2)));
    part(() => ell(31, 33, 20, 22, (x, y) => (Math.pow((x - 31) / 17.5, 2) + Math.pow((y - 33) / 19.5, 2) > 1 ? (((x + y + 80) % 4) < 1.6 ? 0.55 : W) : null)));
    part(() => ell(31, 33, 10, 11, [0.65, 1.2]));
    part(() => ell(31, 46, 13.5, 6, [0.65, 1.2]));
    part(() => {
      ell(24, 39, 5, 5.5, [0.15, 0.75]);
      ell(24, 39, 1, 1, W);
      for (let k = 0; k < 4; k++) ell(24 + Math.cos(k * TAU / 4 + 0.8) * 2.8, 39 + Math.sin(k * TAU / 4 + 0.8) * 3, 0.6, 0.6, W);
    });
    line(26, 33, 31, 35, 0.3, 0.3); line(31, 35, 36, 33, 0.3, 0.3); ell(31, 35, 0.8, 0.8, B);
    line(23, 48, 39, 48, 0.3, 0.3);
    xf();
    if (f % 24 < 6) spark(f < 24 ? 13 : 49, 14, 2.5);
    if (Math.abs(Math.cos(p)) > 0.8) {
      const s = Math.cos(p) > 0 ? 1 : -1;
      for (const q of [30, 38]) { const x = 31 - s * 24 - Math.sin(p) * 6; streak(x, q, x - s * 2.5, q + 0.8); }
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
return hanging_egg_chair_mono;
}
]);
