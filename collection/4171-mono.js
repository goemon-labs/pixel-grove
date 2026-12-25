window.pixelBatch("4171-mono",[
function(){
const bobsleigh_mono = (() => {
  // ボブスレー　1bit 12fps 48コマ
  const L = 74, DX = 2, DY = 2;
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
    const tilt = Math.sin(p) * 0.1, bob = f % 6 < 3 ? 0 : 1;
    // 氷の筋
    for (let i = 0; i < 7; i++) {
      const x = 62 - ((f * 3 + i * 11) % 56), y = 55 + (i % 4) * 2.4;
      streak(x, y, Math.min(64, x + 7), y);
    }
    xf(tilt, 34, 45, 0, bob);
    part(() => {
      path([[8, 50], [13, 54], [54, 54], [62, 48]], 1.2, W);
      rect(19, 47, 3, 7, 0.5); rect(45, 47, 3, 7, 0.5);
    });
    const rider = (x, y, helmet, visor, suit) => {
      part(() => poly([[x - 7, y + 17], [x - 5, y + 6], [x + 2, y + 5], [x + 9, y + 10], [x + 8, y + 18]], u => suit + (u < x - 2 ? 0.25 : u < x + 4 ? 0 : -0.2)));
      part(() => { ell(x, y, 8, 7.5, helmet); line(x - 5, y - 3.5, x + 3, y - 6, visor === 1 ? B : W, 0.7); });
      part(() => { poly([[x + 1, y - 2], [x + 8, y - 1], [x + 7, y + 3], [x + 2, y + 3]], B); line(x + 3, y - 0.5, x + 5.5, y + 0.5, W, 0.4); });
    };
    rider(19, 24, [0.6, 1.3], 1, 0.3);
    rider(36, 23, [0.15, 0.9], 0, 0.85);
    part(() => {
      poly([[6, 33], [13, 30], [24, 33], [42, 33], [52, 36], [59, 41], [63, 45], [58, 48], [46, 49], [10, 49], [6, 45]], (x, y) => (y < 36 ? 0.75 : y < 40 ? 0.45 : y < 45 ? 0.25 : 0.06));
      line(12, 32, 23, 35, W); line(24, 35, 42, 35, W); line(43, 35, 58, 42, W);
    });
    part(() => poly([[8, 41], [40, 40], [60, 44], [56, 46], [38, 43], [8, 44]], W));
    part(() => { ell(29, 36, 3, 2.2, W); ell(29, 36, 1.2, 0.9, B); });
    part(() => ell(52, 40.5, 3.6, 1.8, 0.3), W);
    line(12, 47, 45, 47, 0.6, 0.35);
    xf();
    for (let i = 0; i < 14; i++) {
      const t = ((f * 2 + i * 7) % 24) / 24;
      const x = 14 - t * 9 + (i % 3) * 2, y = 51 - Math.sin(t * Math.PI * 0.8) * (8 + (i % 5) * 3) + (i % 2) * 2;
      puff(x + 1, y, t < 0.35 ? 1 : 0.15);
    }
    for (let i = 0; i < 4; i++) {
      const x = 60 - ((f * 4 + i * 17) % 48), y = 8 + i * 4 + (i % 2) * 2;
      streak(x, y, x + 6, y);
    }
    if (f % 16 < 5) spark(57, 51, 2.5);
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
return bobsleigh_mono;
},
function(){
const ski_goggles_mono = (() => {
  // スキーゴーグル　1bit 12fps 48コマ
  const L = 74, DX = 4, DY = 5;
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
    xf(Math.sin(p) * 0.04, 34, 34, 0, Math.round(Math.sin(p) * 1.6));
    // 縞のベルト
    for (const s of [-1, 1]) part(() => poly([[34 + s * 22, 27], [34 + s * 29, 30], [34 + s * 29, 39], [34 + s * 22, 43]],
      (x, y) => (y < 31 ? 0.25 : y < 33 ? B : y < 36 ? W : y < 38 ? B : 0.25)));
    part(() => {
      const band = [[10, 26], [13, 15], [22, 8], [34, 6], [46, 8], [55, 15], [58, 26]];
      path(band, 3.6, 0.15);
      path(band, 1.3, W);
      path([[13, 17], [22, 9], [34, 7], [46, 9], [55, 17]], 0.4, B);
    });
    const rim = [[8, 24], [13, 19], [24, 17], [44, 17], [55, 19], [60, 24], [60, 41], [55, 50], [46, 53], [39, 50], [34, 44], [29, 50], [22, 53], [13, 50], [8, 41]];
    part(() => poly(rim, (x, y) => (y > 47 ? 0.75 : x > 53 ? 0.85 : W)));
    const lens = [[12, 26], [17, 23], [26, 21.5], [42, 21.5], [51, 23], [56, 26], [56, 40], [52, 46], [45, 49], [40, 46], [34, 39], [28, 46], [23, 49], [16, 46], [12, 40]];
    // 虹色レンズは濃淡の帯で表現
    const bow = [0.05, 0.25, 0.45, 0.68, 0.88, 0.6, 0.35, 0.15];
    part(() => {
      poly(lens, (x, y) => bow[Math.max(0, Math.min(7, Math.floor((x * 0.5 + y - 28) / 4.6)))]);
      const shift = (f % 48) - 24;
      poly(lens, (x, y) => {
        const u = ((x - shift * 0.4 + 96) % 24) - 12, ridge = 34 + Math.abs(u) * 0.9;
        if (y > ridge - 1 && y < ridge) return B;
        if (y >= ridge && y < ridge + 7) return y < ridge + 2.6 ? W : u < 0 ? 0.85 : 0.4;
        return null;
      });
      const gx = 34 + shift * 1.8;
      poly(lens, (x, y) => { const d = x + y * 0.8 - gx - 28; return (d > 0 && d < 3.5) || (d > 5.5 && d < 7) ? W : null; });
    });
    line(14, 27, 20, 23, W, 0.7); line(14, 29, 16, 27, W, 0.6);
    for (const x of [27, 34, 41]) rect(x - 2, 18, 4, 1, B);
    part(() => { ell(10.5, 33, 2.4, 6, [0.5, 1.2]); ell(57.5, 33, 2.4, 6, [0.3, 1]); });
    xf();
    for (let i = 0; i < 9; i++) {
      const x = 4 + ((i * 23) % 60) + Math.sin(p * 2 + i) * 2, y = 3 + ((f * (i % 2 ? 2 : 1) + i * 17) % 48) * 1.25;
      stamp(x, y, i % 3 === 0
        ? ["...#...", ".#.o.#.", "..#o#..", "#ooooo#", "..#o#..", ".#.o.#.", "...#..."]
        : [".###.", "##o##", "#ooo#", "##o##", ".###."]);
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
return ski_goggles_mono;
},
function(){
const boxing_ring_mono = (() => {
  // ボクシングリング　1bit 12fps 48コマ
  const L = 76, DX = 3, DY = 5;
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
    const flex = Math.sin(p * 4) * (f < 24 ? 3 * (1 - f / 24) : 0);
    part(() => poly([[3, 45], [63, 45], [61, 60], [5, 60]], x => (x < 20 ? 0.3 : x < 46 ? 0.16 : 0.07)));
    // キャンバス床
    part(() => poly([[12, 27], [52, 27], [63, 46], [3, 46]], (x, y) => (y < 31 ? 0.45 : 0.68)));
    rect(4, 46, 59, 2, W);
    ell(32, 36, 12, 4.6, B); ell(32, 36, 10.6, 3.6, 0.85); ell(32, 36, 3.5, 1.5, B); ell(32, 36, 2, 0.8, W);
    for (let x = 12; x < 56; x += 8) { rect(x, 51, 4, 6, 0.75); rect(x, 51, 4, 1, W); rect(x, 57, 4, 1, B); }
    const post_ = (x, y, h, pad) => part(() => {
      cyl(x - 2, y - h, 5, h + 1, 0.1, 1);
      rect(x - 3, y - h + 3, 7, h - 9, u => pad + 0.4 * tone((u - x + 3.5) / 7) - 0.15);
      ell(x, y - h - 1, 2.8, 2.4, [0.4, 1.2]);
    });
    const ropes = (a, b, hs, bx, by) => {
      [0.2, W, 0.55].forEach((c, i) => {
        part(() => {
          const ya = a[1] - hs[0] + i * hs[0] * 0.27, yb = b[1] - hs[1] + i * hs[1] * 0.27;
          path([[a[0], ya], [(a[0] + b[0]) / 2 + bx * flex, (ya + yb) / 2 + by * flex + 1], [b[0], yb]], 0.45, c);
        });
      });
    };
    post_(13, 29, 13, 0.85);
    post_(51, 29, 13, 0.85);
    ropes([13, 29], [51, 29], [12, 12], 0, -0.7);
    ropes([13, 29], [5, 48], [12, 15], -0.6, 0);
    ropes([51, 29], [61, 48], [12, 15], 0.6, 0);
    post_(5, 48, 17, 0.15);
    post_(61, 48, 17, 0.55);
    ropes([5, 48], [61, 48], [14, 14], 0, 1);
    // ゴング
    const ring = f < 20, jig = ring && f % 4 < 2 ? 1 : 0;
    line(52, 13, 55, 5, B, 0.6); line(55, 5, 61, 5, B, 0.6);
    part(() => { rect(57, 4, 8, 2, 0.6); line(61, 6, 61, 8, B); });
    part(() => {
      ell(60 + jig, 14, 6, 6, [0.4, 1.25]);
      ell(60 + jig, 14, 3.2, 3.2, B);
      ell(60 + jig, 14, 2.2, 2.2, [0.3, 1]);
    });
    if (ring) {
      const r = 8 + (f % 6);
      for (let a = 2.3; a < 3.9; a += 0.4) streak(60 + Math.cos(a) * r, 14 + Math.sin(a) * r, 60 + Math.cos(a + 0.22) * r, 14 + Math.sin(a + 0.22) * r);
      if (f % 8 < 5) spark(57, 11, 3);
    }
    if (f >= 28 && f < 34) spark(5, 30, 2.5);
    if (f >= 36 && f < 42) spark(13, 15, 2.5);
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
return boxing_ring_mono;
},
function(){
const shot_put_ball_mono = (() => {
  // 砲丸　1bit 12fps 48コマ
  const L = 76, DX = 2, DY = 6;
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
    // 投てき円の土
    part(() => ell(34, 52, 29, 10.5, (x, y, px, py) => (((px * 7 + py * 13) % 11) === 0 ? W : ((px * 3 + py * 5) % 7) === 0 ? B : y < 47 ? 0.45 : 0.68)));
    ell(34, 52, 29, 10.5, (x, y) => {
      const r = Math.pow((x - 34) / 29, 2) + Math.pow((y - 52) / 10.5, 2);
      return r > 0.76 ? W : r > 0.7 ? B : null;
    });
    let h = 0, sq = 0;
    if (f >= 14 && f < 26) h = 13 * Math.sin((f - 14) / 12 * Math.PI / 2);
    else if (f >= 26 && f < 30) h = 13;
    else if (f >= 30 && f < 36) h = 13 * (1 - Math.pow((f - 29) / 7, 2));
    if (f >= 36 && f < 40) sq = [3, 2, 1, 0][f - 36];
    if (f >= 36 || f < 14) { ell(34, 52, 19, 5.5, 0.2); ell(34, 52, 15, 3.8, B); }
    else ell(34, 52, 17 - h * 0.45, 4.5 - h * 0.1, 0.05);
    const cx = 34, cy = 33 - h + sq, rx = 20 + sq * 0.8, ry = 20 - sq * 0.8;
    // 鉄球
    part(() => {
      ell(cx, cy, rx, ry, (x, y, px, py) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = -0.42 * nx - 0.54 * ny + 0.66 * nz - 0.2;
        if (ny > 0.55 && nz < 0.6) v += 0.28;
        if ((px * 11 + (py - Math.round(cy * K)) * 7 + 997) % 29 === 0) v -= 0.35;
        const d = (x - cx) + (y - cy) * 0.5 - (-16 + ((f * 2) % 48) * 0.9);
        if (d > 0 && d < 3.4 && nz > 0.35) v += 0.25;
        return clamp(v);
      });
      ell(cx - 8, cy - 9, 4, 2.8, 0.9);
      ell(cx - 9, cy - 10, 1.9, 1.3, W);
    });
    if (f >= 36) {
      const t = (f - 36) / 12;
      for (let i = 0; i < 18; i++) {
        const s = i % 2 ? 1 : -1;
        const x = 34 + s * (14 + (i % 5) * 1.5 + t * (7 + (i % 4) * 3));
        const y = 52 - Math.sin(t * Math.PI) * (5 + (i % 6) * 2.6);
        if (i % 3 === 0 && t < 0.75) puff(x, y, 1);
        else stamp(x, y, ["##.", "#o#", ".##"]);
      }
      if (f < 41) for (const s of [-1, 1]) { streak(34 + s * 25, 42, 34 + s * 29, 39); streak(34 + s * 22, 36, 34 + s * 24, 32); }
    }
    if (f % 24 > 3 && f % 24 < 10) spark(cx - 9, cy - 10, f % 24 > 5 && f % 24 < 8 ? 4 : 2);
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
return shot_put_ball_mono;
},
function(){
const karakuri_clock_tower_mono = (() => {
  // からくり時計　1bit 12fps 48コマ
  const L = 76, DX = 3, DY = 6;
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
    if (f >= 6 && f < 12) open = (f - 5) / 6;
    else if (f >= 12 && f < 40) open = 1;
    else if (f >= 40 && f < 46) open = 1 - (f - 39) / 7;
    part(() => cyl(28, 52, 13, 9, 0.1, 0.85));
    part(() => { rect(21, 59, 27, 3, x => (x < 34 ? 0.75 : 0.45)); rect(21, 59, 27, 1, W); });
    // 煉瓦の壁
    part(() => rect(16, 17, 37, 36, (x, y) => {
      const row = Math.floor((y + 40) / 4);
      if ((y + 40) % 4 < 0.8 || (x + row * 4 + 80) % 8 < 0.8) return B;
      return x < 22 ? 0.75 : x > 46 ? 0.25 : 0.5;
    }));
    part(() => rect(14, 52, 41, 3, x => (x < 34 ? W : 0.75)));
    part(() => { rect(20, 36, 29, 15, B); rect(20, 36, 29, 3, 0.2); }, W);
    // 人形の楽隊
    [[25, 0.25, 0], [34, 0.75, 1], [43, 0.5, 2]].forEach(q => {
      const x = q[0], turn = Math.cos(p * 4 + q[2] * 2);
      const y = 41 + (Math.sin(p * 6 + q[2] * 2) > 0 || open === 0 ? 0 : 1);
      part(() => {
        poly([[x - 2, y + 2], [x + 3, y + 2], [x + 4, y + 7], [x - 3, y + 7]], u => (u < x ? q[1] + 0.2 : q[1]));
        ell(x, y, 3.2, 3.2, W);
        rect(x - 3, y - 4, 7, 2, q[1]); rect(x - 1, y - 5, 3, 1, W);
      }, W);
      const look = Math.round(turn) * 0.8;
      ell(x - 1 + look, y, 0.55, 0.65, B); ell(x + 1.2 + look, y, 0.55, 0.65, B);
      if (q[2] === 0) { ell(x + look * 2, y + 5, 2, 2, B); ell(x + look * 2, y + 5, 1.1, 1.1, W); }
      else if (q[2] === 1) { line(x - 3, y + 4, x + 3 + look, y + 3, B); ell(x + 3 + look, y + 3, 1.3, 1.7, W); }
      else { rect(x - 2, y + 4, 5, 3, W); line(x - 2, y + 4, x + 2, y + 4, B, 0.3); line(x - 2, y + 6, x + 2, y + 6, B, 0.3); }
    });
    const dw = Math.round(14 * (1 - open));
    for (const s of [-1, 1]) {
      const w = Math.max(3, dw), x = s < 0 ? 20 - (open > 0.5 ? 2 : 0) : 49 - w + (open > 0.5 ? 2 : 0);
      part(() => {
        rect(x, 36, w, 15, (u, v) => (u - x < 0.5 ? W : (u + 80) % 3 < 0.6 ? 0.2 : s < 0 ? 0.7 : 0.55));
        if (w > 6) for (const y of [38, 44]) { rect(x + 2, y, w - 4, y > 40 ? 5 : 4, B); rect(x + 3, y + 1, w - 6, y > 40 ? 3 : 2, 0.45); }
        ell(s < 0 ? x + w - 2 : x + 1, 43, 0.9, 0.9, W);
      });
    }
    part(() => { rect(18, 34, 33, 2, 0.8); rect(18, 34, 33, 1, W); });
    // 瓦屋根
    part(() => {
      poly([[34, 3], [59, 19], [9, 19]], (x, y) => {
        const row = Math.floor((y + 40) / 3);
        if ((y + 40) % 3 < 0.7 || (x + row * 2 + 80) % 5 < 0.7) return x < 34 ? 0.6 : 0.3;
        return x < 34 ? 0.2 : 0.04;
      });
      line(34, 3, 10, 19, W);
    });
    part(() => rect(10, 18, 49, 2, 0.85));
    // 大時計
    part(() => ell(34, 22, 11, 11, [0.3, 1.2]));
    part(() => ell(34, 22, 8.8, 8.8, W));
    for (let k = 0; k < 12; k++) ell(34 + Math.sin(k * TAU / 12) * 7.2, 22 - Math.cos(k * TAU / 12) * 7.2, k % 3 ? 0.4 : 0.8, k % 3 ? 0.4 : 0.8, B);
    line(34, 22, 34 + Math.sin(p) * 6.2, 22 - Math.cos(p) * 6.2, B, 0.4);
    line(34, 22, 38, 19, B, 0.75);
    ell(34, 22, 1.3, 1.3, B); ell(34, 22, 0.5, 0.5, W);
    for (const s of [-1, 1]) {
      const x = 34 + s * 24, a = Math.sin(p * 6) * 0.45 * open * s;
      line(34 + s * 17, 25.5, x, 25.5, B, 0.9);
      xf(a, x, 26);
      part(() => {
        ell(x, 32, 4, 5, (u, v) => (v > 32 ? null : u < x - 1 ? 1 : u < x + 2 ? 0.7 : 0.3));
        rect(x - 5, 32, 11, 2, 0.85);
        ell(x, 35, 1.4, 1.4, 0.35);
        rect(x, 26, 1, 2, 0.6);
      });
      xf();
      if (open === 1 && f % 8 < 4) { streak(x + s * 6, 33, x + s * 7.5, 31.5); streak(x + s * 6, 38, x + s * 7.5, 39.5); }
    }
    part(() => ell(34, 3, 2, 2, [0.4, 1.2]));
    if (open === 1) for (let i = 0; i < 2; i++) {
      const t = ((f * 2 + i * 24) % 48) / 48;
      stamp((i ? 59 : 9) + Math.sin(t * 6) * 2, 54 - t * 10, [
        "....###.", "....####", "....#.##", "....#..#", "....#...", ".####...", "#####...", "#####...", ".###...."]);
    }
    if (f < 6) spark(28, 17, 2.5);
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
return karakuri_clock_tower_mono;
},
function(){
const revolving_door_mono = (() => {
  // 回転ドア 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const a = f / N * Math.PI;
    part(() => ell(34, 55.5, 26, 6, [0.35, 1]));
    part(() => {
      rect(12, 20, 45, 33, (x, y) => y < 24 ? 0 : (x + y * 0.8) % 17 < 3 ? 0.45 : 0.18);
      ell(34, 52, 22, 5, 0.1);
      ell(34, 53.2, 17, 3, (x, y) => (Math.floor(x * 1.2) % 3 === 0 ? 0.25 : 0.6));
    });
    const doors = [0, 1, 2, 3].map(i => a + i * Math.PI / 2 + 0.3);
    doors.sort((p, q) => Math.sin(p) - Math.sin(q));
    for (const d of doors) {
      const ex = 34 + 20 * Math.cos(d), dz = 4 * Math.sin(d);
      const x0 = Math.min(34, ex), x1 = Math.max(34, ex);
      if (x1 - x0 < 2) continue;
      const front = Math.sin(d) > 0;
      part(() => {
        poly([[34, 21], [ex, 21 + dz], [ex, 52 + dz], [34, 52]], (x, y) => {
          const s = (x - 34) / (ex - 34 || 1);
          const top = 21 + dz * s, bot = 52 + dz * s;
          if (y < top + 2 || y > bot - 2 || x < x0 + 1.3 || x > x1 - 1.3) {
            return y < top + 0.8 || y > bot - 0.8 ? 0 : front ? 1 : 0.6;
          }
          const shine = (x + y + 96 - f * 2) % 24;
          if (shine < 2.2) return 1;
          if (shine > 3.6 && shine < 4.6) return 1;
          return front ? 0.82 - (y - 21) / 70 : 0.4;
        });
        if (front) seg(34 + (ex - 34) * 0.72, 36 + dz * 0.72, 34 + (ex - 34) * 0.72, 43 + dz * 0.72, 1.4, 0);
      }, 1.4);
    }
    part(() => rect(32.5, 20, 3, 34, cyl(32.5, 3)));
    part(() => {
      rect(9, 19, 4.5, 37, cyl(9, 4.5));
      rect(55.5, 19, 4.5, 37, cyl(55.5, 4.5));
    });
    part(() => {
      ell(34, 16, 25, 12, (x, y) => {
        const nx = (x - 34) / 25, ny = (y - 16) / 12;
        const rib = Math.abs(((Math.asin(Math.max(-1, Math.min(1, nx / Math.sqrt(Math.max(0.05, 1 - ny * ny))))) * 5 / Math.PI) + 10) % 1 - 0.5) > 0.44;
        return rib ? 0.1 : 0.85 - nx * 0.35 - ny * 0.1 - (nx > 0.5 ? 0.15 : 0);
      });
      rect(9, 15, 51, 7, cyl(9, 51, 0.3, 1));
    });
    part(() => rr(8, 19.5, 53, 4, 1.5, (x, y) => y < 21 ? 1 : y < 22 ? 0.75 : 0.35));
    part(() => ell(34, 5.5, 3, 2.4, [0.2, 1]));
    for (let i = 0; i < 7; i++) {
      const x = 13 + i * 7, on = (i + Math.floor(f / 4)) % 3 === 0;
      part(() => ell(x + 1, 17, 1.3, 1.3, on ? 1 : 0), 1);
    }
    const p = (f * 2) % 37;
    spark(16 + p, 10.5 + p / 12, f % 16 < 8 ? 5 : 3);
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return revolving_door_mono;
},
function(){
const playground_spring_rider_mono = (() => {
  // スプリング遊具 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const a = 0.14 * Math.sin(t * 2);
    part(() => ell(34, 60.5, 18, 4.2, [0.15, 0.95]));
    for (const x of [21, 47]) part(() => ell(x, 60.5, 1.5, 1.1, 1), 1.2);
    part(() => {
      for (let i = 0; i < 4; i++) {
        const y = 56 - i * 4, k = (y - 58) / -18, j = (y - 62) / -18;
        const c0 = 34 + Math.sin(a) * 18 * k * k, c1 = 34 + Math.sin(a) * 18 * j * j;
        if (i < 3) seg(c0 + 7, y, c1 - 7, y - 2, 2, 0.25);
        seg(c0 - 7, y + 2, c0 + 7, y, 3, (s, v) => v < -0.3 ? 1 : v < 0.3 ? 0.75 : 0.2);
      }
    });
    rot(a, 34, 58, 0, 0, () => {
      part(() => seg(18, 33, 12, 27, 6, (s, v) => v < 0 ? 0.6 : 0.35));
      part(() => seg(34, 41, 34, 46, 10, 0.3));
      part(() => {
        ell(29, 36, 16, 9, [0.35, 1]);
        seg(36, 34, 44, 26, 11, 0.8);
      });
      part(() => ell(35, 13, 3, 6, 0.3));
      part(() => {
        ell(42, 22, 12, 11, [0.45, 1.05]);
        ell(51, 26, 7.5, 5.2, [0.85, 1.2]);
      });
      part(() => ell(38, 14, 4, 6, [0.1, 0.65]));
      part(() => ell(56.5, 23.5, 2.3, 2, 0), 1);
      if (f % 24 === 11) path([[43, 20], [45, 18.6], [47, 20]], 1.1, 0);
      else { ell(45, 19, 1.9, 2.6, 0); ell(44.4, 18, 0.8, 0.9, 1); }
      ell(43, 27, 2.6, 1.6, 0.4);
      path([[49.5, 29], [52, 30], [55, 29]], 0.9, 0);
      part(() => ell(27, 30, 9.5, 4.2, [0, 0.6]));
      part(() => seg(35, 30, 35, 17, 2.2, (s, v) => v < 0 ? 1 : 0.55));
      part(() => ell(35, 16.5, 3.2, 3.2, [0, 0.7]));
      part(() => seg(33, 46, 44, 46, 2.6, (s, v) => v < 0 ? 1 : 0.5));
      part(() => { ell(33, 46, 2.3, 2.3, [0, 0.5]); ell(44.5, 46, 2.3, 2.3, [0, 0.5]); });
    });
    if (Math.abs(a) > 0.11) {
      const s = a > 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) part(() => seg(34 + s * 25, 40 + k * 6, 34 + s * 28.5, 37.5 + k * 6, 1, 1), 1.2);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return playground_spring_rider_mono;
},
function(){
const daruma_tumbler_mono = (() => {
  // 起き上がりこぼし 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const a = f < 10 ? 0.62 * Math.sin(f / 10 * Math.PI / 2) : 0.62 * Math.exp(-(f - 10) / 15) * Math.cos((f - 10) * 0.33) * Math.min(1, (47 - f) / 6);
    const cx = 34 + a * 8, cy = 43;
    for (let x = 14; x <= 52; x += 4) seg(x, 63, x + 2, 63, 0.9, 0);
    rot(a, cx, cy, 0, 0, () => {
      part(() => ell(cx, cy, 19, 18, (x, y) => {
        const nx = (x - cx) / 19, ny = (y - cy) / 18;
        const l = 0.3 - 0.55 * nx - 0.45 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        if (y < cy - 3.6) return 0.05 + clamp(l) * 0.45;
        if (y < cy - 2.6) return 0;
        if (y < cy) return 0.75 + l * 0.2;
        if (y < cy + 1) return 0;
        return 0.5 + clamp(l) * 0.65;
      }));
      part(() => ell(cx, cy - 20, 15, 14, [0.05, 0.55]));
      part(() => ell(cx, cy - 18, 11.4, 9.4, 1), 2);
      for (const s of [-1, 1]) {
        const ex = cx + s * 5;
        path([[ex - 2.3, cy - 19], [ex, cy - 21], [ex + 2.3, cy - 19]], 1.3, 0);
        path([[cx + s * 2, cy - 23.5], [cx + s * 5.5, cy - 24.8], [cx + s * 8, cy - 23]], 0.9, 0);
        ell(cx + s * 7.3, cy - 15.6, 2.3, 1.6, 0.55);
      }
      poly([[cx - 4, cy - 14.6], [cx, cy - 13.6], [cx + 4, cy - 14.6], [cx + 2.2, cy - 11.4], [cx, cy - 10.6], [cx - 2.2, cy - 11.4]], 0);
      ell(cx, cy - 11.9, 1.7, 0.8, 0.75);
      part(() => ell(cx, cy + 8, 7, 6.6, 1), 1.5);
      ell(cx, cy + 8, 5.2, 4.9, 0.3);
      ell(cx, cy + 8, 3.4, 3.2, 1);
      ell(cx, cy + 8, 1.6, 1.5, 0);
      seg(cx - 12, cy - 24, cx - 8.5, cy - 30, 2, 1);
      seg(cx - 14, cy + 2, cx - 13, cy + 9, 2.2, 1);
    });
    if (f >= 7 && f < 16) {
      part(() => seg(cx + 22, 12, cx + 25, 16, 1.1, 1), 1.2);
      part(() => seg(cx + 18.5, 7, cx + 20.5, 10, 1.1, 1), 1.2);
    }
    if (f > 36 || f < 3) spark(55.5, 21, f % 4 < 2 ? 4 : 6);
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return daruma_tumbler_mono;
},
function(){
const pikopiko_hammer_mono = (() => {
  // ピコピコハンマー 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    const ease = x => x * x * (3 - 2 * x);
    let s = 0;
    if (f >= 16 && f < 23) s = ((f - 16) / 7) ** 2;
    else if (f >= 23 && f < 32) s = 1;
    else if (f >= 32 && f < 44) s = 1 - ease((f - 32) / 12);
    const a = -0.16 - s * 0.62 - (f < 16 ? 0.1 * Math.sin(f / 16 * Math.PI) : 0);
    const sq = f >= 23 && f < 32 ? Math.max(0, 1 - (f - 23) / 7) : 0;
    const vx = 45, vy = 55, hl = 17 - sq * 5, hw = 11 + sq * 2, hy = vy - 33;
    rot(a, vx, vy, 0, 0, () => {
      part(() => rect(vx - 3.6, vy - 26, 7.2, 30, (x, y) => (y > vy - 10 && (Math.round(y) + 100) % 4 === 0 ? 0.15 : cyl(vx - 3.6, 7.2, 0.4, 1.05)(x))));
      part(() => ell(vx, vy + 5, 5, 3.2, [0.3, 1]));
      part(() => fill(vx - hl + 3, hy - hw, vx + hl - 3, hy + hw, (x, y) => {
        const step = Math.abs(x - vx) / (hl - 4) * 9;
        const rib = Math.floor(step) % 2;
        const h = hw - 0.6 - rib * 2.2;
        const v = (y - hy) / hw;
        if (Math.abs(y - hy) > h) return null;
        if (step % 1 < 0.18) return 0;
        return rib ? 0.34 - v * 0.34 : 0.55 - v * 0.55 + (v < -0.45 && v > -0.65 ? 0.4 : 0);
      }));
      for (const side of [-1, 1]) {
        part(() => ell(vx + side * (hl - 2), hy, 4.4, hw + 1, [0.05, 0.85]));
        seg(vx + side * (hl - 3), hy - hw * 0.65, vx + side * (hl - 3), hy - hw * 0.2, 1.3, 1);
      }
      part(() => rr(vx - 4.4, hy - hw, 8.8, hw * 2, 2, cyl(vx - 4.4, 8.8, 0.45, 1.1)));
      part(() => ell(vx, hy, 2, 2, 0.35), 1.2);
    });
    if (f >= 23 && f < 34) {
      const k = f - 23;
      const star = (x, y, r) => part(() => poly([[x, y - r], [x + r * 0.35, y - r * 0.3], [x + r, y - r * 0.2], [x + r * 0.45, y + r * 0.25], [x + r * 0.65, y + r], [x, y + r * 0.55], [x - r * 0.65, y + r], [x - r * 0.45, y + r * 0.25], [x - r, y - r * 0.2], [x - r * 0.35, y - r * 0.3]], 1), 2.2);
      star(14 - Math.min(4, k * 0.6), 20 - Math.min(8, k), 5.8);
      star(36 + Math.min(5, k * 0.5), 57 + Math.min(1, k), 4.8);
      star(10, 56 - k * 0.3, 4.2);
      for (const q of [[13, 29, 7, 27], [15, 46, 10, 51], [24, 16, 22, 10], [34, 17, 37, 11]]) part(() => seg(q[0], q[1], q[2], q[3], 1.3, 1), 1.4);
    } else if (f >= 18 && f < 23) {
      for (let k = 0; k < 3; k++) part(() => seg(44 + k * 5, 8 + k * 6, 50 + k * 4, 14 + k * 6, 0.9, 1), 1.2);
    }
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return pikopiko_hammer_mono;
},
function(){
const pin_art_toy_mono = (() => {
  // ピンアート盤 1bit 12fps 48コマ
  const N = 48;
  const S = 156, K = 2.25, O = 1.5, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const main = new Float32Array(S * S), layer = new Float32Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, ca = 1, sa = 0, ox = 0, oy = 0, tx = 0, ty = 0;
  let lx0 = S, ly0 = S, lx1 = 0, ly1 = 0;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function rot(a, cx, cy, dx, dy, fn) {
    const keep = [ca, sa, ox, oy, tx, ty];
    ca = Math.cos(a); sa = Math.sin(a); ox = cx; oy = cy; tx = dx; ty = dy;
    fn();
    [ca, sa, ox, oy, tx, ty] = keep;
  }
  function fill(x0, y0, x1, y1, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? x1 : x0) - ox, v = (k & 2 ? y1 : y0) - oy;
      const X = (ox + tx + u * ca - v * sa) * K + O, Y = (oy + ty + u * sa + v * ca) * K + O;
      a = Math.min(a, X); d = Math.max(d, X); b = Math.min(b, Y); e = Math.max(e, Y);
    }
    a = Math.max(1, Math.floor(a)); b = Math.max(1, Math.floor(b));
    d = Math.min(S - 2, Math.ceil(d)); e = Math.min(S - 2, Math.ceil(e));
    const fn = typeof c === "function";
    for (let Y = b; Y <= e; Y++) {
      for (let X = a; X <= d; X++) {
        const u = (X + 0.5 - O) / K - ox - tx, v = (Y + 0.5 - O) / K - oy - ty;
        const x = ox + u * ca + v * sa, y = oy - u * sa + v * ca;
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const t = fn ? c(x, y, X, Y) : c;
        if (t === null) continue;
        g[Y * S + X] = clamp(t);
        if (g === layer) {
          if (X < lx0) lx0 = X;
          if (X > lx1) lx1 = X;
          if (Y < ly0) ly0 = Y;
          if (Y > ly1) ly1 = Y;
        }
      }
    }
  }
  function rect(x, y, w, h, c) { fill(x, y, x + w, y + h, c); }
  function ell(cx, cy, rx, ry, c) {
    const shade = Array.isArray(c);
    fill(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, X, Y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (shade) return c[0] + (c[1] - c[0]) * clamp(0.3 - 0.55 * nx - 0.65 * ny + 0.55 * Math.sqrt(1 - d));
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function rr(x0, y0, w, h, r, c) {
    const x1 = x0 + w, y1 = y0 + h;
    fill(x0, y0, x1, y1, (x, y, X, Y) => {
      const dx = Math.max(x0 + r - x, 0, x - x1 + r), dy = Math.max(y0 + r - y, 0, y - y1 + r);
      if (dx * dx + dy * dy > r * r) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y, X, Y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return typeof c === "function" ? c(x, y, X, Y) : c;
    });
  }
  // thick line; a shading function receives (position 0..1 along, side -1..1, x, y)
  function seg(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1, n = Math.sqrt(len);
    fill(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / len);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > r * r) return null;
      return typeof c === "function" ? c(s, ((y - y0) * dx - (x - x0) * dy) / n / r, x, y) : c;
    });
  }
  function path(p, w, c) {
    for (let i = 0; i + 1 < p.length; i++) seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, c);
  }
  // shape with an outline of w device pixels around it
  function part(fn, w = 2, ink = 0) {
    layer.fill(-1);
    lx0 = S; ly0 = S; lx1 = 0; ly1 = 0;
    g = layer;
    fn();
    g = main;
    const n = Math.ceil(w), rr2 = w * w + 0.6;
    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const i = y * S + x;
        if (layer[i] < 0) continue;
        main[i] = layer[i];
        if (layer[i - 1] >= 0 && layer[i + 1] >= 0 && layer[i - S] >= 0 && layer[i + S] >= 0) continue;
        for (let v = -n; v <= n; v++) {
          for (let u = -n; u <= n; u++) {
            const X = x + u, Y = y + v;
            if (u * u + v * v > rr2 || X < 1 || Y < 1 || X > S - 2 || Y > S - 2) continue;
            const j = Y * S + X;
            if (layer[j] < 0) main[j] = ink;
          }
        }
      }
    }
  }
  function mark(X, Y, t) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = t;
  }
  // four-point glint; size in device pixels
  function spark(x, y, r) {
    if (r < 1) return;
    const X = Math.round(x * K + O), Y = Math.round(y * K + O);
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let j = -1; j <= 1; j++) { mark(X + i, Y + j, 0); mark(X + j, Y + i, 0); }
    }
    for (let i = -r; i <= r; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (r > 3) for (const u of [-1, 1]) for (const v of [-1, 1]) mark(X + u, Y + v, 1);
  }
  // cylinder shading across x
  const cyl = (x0, w, lo = 0, hi = 1) => x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / w - 0.3) * 1.8);

  function render(frame) {
    const f = ((frame % N) + N) % N;
    main.fill(-1);
    g = main;
    scene(f, f / N * TAU);
    for (let y = 0, i = 0; y < S; y++) {
      for (let x = 0; x < S; x++, i++) {
        const v = main[i];
        out[i] = v < 0 ? 0 : v > BAYER[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f, t) {
    part(() => { rect(9, 60, 9, 4, 0.4); rect(50, 60, 9, 4, 0.4); });
    part(() => rr(6, 6, 56, 55, 5, (x, y) => ((x + y) % 40 < 3 ? 1 : x < 9 || y < 9 ? 0.9 : x > 58 || y > 57 ? 0.35 : 0.65)));
    part(() => rect(11, 11, 46, 45, 0), 1);
    const shape = [
      "...............", "......##.......", "...##.##.##....", "...##.##.##....", "...##.##.##.##.", "...##.##.##.##.", "...##.##.##.##.",
      "...###########.", "##.###########.", "###.##########.", ".#############.", "..###########..", "....########...", "....########..."
    ];
    const amp = 0.62 + 0.38 * Math.cos(t);
    for (let j = 0; j < 14; j++) {
      for (let i = 0; i < 15; i++) {
        const x = 12.8 + i * 3, y = 14 + j * 3;
        const hand = shape[j][i] === "#" && amp > 0.3 - 0.01 * j;
        const ripple = 0.5 + 0.5 * Math.sin(Math.hypot(x - 34, y - 38) * 0.34 - t * 3);
        const h = hand ? 0.8 + amp * 1.6 + ripple * 0.8 : ripple * 1.2;
        if (hand) {
          seg(x, y + 0.6, x, y - h + 0.6, 2.4, 0.35);
          ell(x, y - h, 1.55, 1.55, 1);
          ell(x + 0.55, y - h + 0.55, 0.55, 0.55, 0.3);
        } else {
          ell(x, y - h, 1.15, 1.15, h > 0.7 ? 0.45 : 0.2);
          ell(x - 0.35, y - h - 0.35, 0.45, 0.45, h > 0.7 ? 1 : 0.6);
        }
      }
    }
    for (const q of [[9.5, 9.5], [58, 9.5], [9.5, 57.5], [58, 57.5]]) {
      part(() => ell(q[0], q[1], 2, 2, [0.4, 1.1]), 1.5);
      seg(q[0] - 1, q[1] + 1, q[0] + 1, q[1] - 1, 0.6, 0);
    }
    seg(14 + f % 12, 8.8, 24 + f % 12, 8.8, 1, 1);
}

  return function(frame = 0) {
    return render(frame);
  };
})();
return pin_art_toy_mono;
}
]);
