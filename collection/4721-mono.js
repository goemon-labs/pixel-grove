window.pixelBatch("4721-mono",[
function(){
const raden_shell_mono = (() => {
  // 螺鈿の貝片 1bit 12fps 48コマ
  const S = 156, K = 2.266, OX = 0.96, OY = -6.89, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 干渉色の流れは網点の濃淡の帯で表す
  function shimmer(f, ox, oy, k) {
    const levels = [1.2, 0.82, 0.55, 0.82, 1.2, 0.68, 0.3, 0.68];
    return (lx, ly) => {
      const facet = Math.floor((lx - ox) / 4 + Math.sin(ly * 0.6)) + Math.floor((ly - oy) / 4 + Math.sin(lx * 0.5));
      const i = Math.floor((lx + ly) * 0.22 + facet * 1.6 + k - f / 6);
      return levels[((i % 8) + 8) % 8];
    };
  }
  function scene(f, ph) {
    layer(() => ell(34, 39, 30, 23, [0, 0.4]), true);
    layer(() => ell(34, 36, 30, 23, [0.05, 0.6]), true);
    layer(() => ell(34, 36, 26.5, 19.5, (lx, ly) => ((lx - 34) * 0.7 + (ly - 36) > 18 ? 0.14 : 0)));
    for (let i = -8; i <= 8; i++) {
      const t = -2.2 + i * 0.06;
      dot(34 + Math.cos(t) * 28.2, 36 + Math.sin(t) * 21.2, 1, 2);
      dot(34 + Math.cos(t + Math.PI) * 24.5, 36 + Math.sin(t + Math.PI) * 17.8, 1, 1);
    }
    for (let i = 0; i < 6; i++) {
      const t = -Math.PI / 2 + i * TAU / 6, c = Math.cos(t), s = Math.sin(t);
      const P = (r, q) => [34 + (c * r - s * q) * 1.2, 36 + (s * r + c * q) * 0.9];
      layer(() => poly([P(5, -1.5), P(10, -6), P(16, -6), P(20, -1), P(17, 5), P(10, 6), P(5, 1.5)], shimmer(f, 34, 36, i * 2)));
      const a = P(8, 0), b = P(16, -1);
      line(a[0], a[1], b[0], b[1], 0, 1);
    }
    layer(() => ell(34, 36, 5.8, 4.8, shimmer(f * 2, 3, 5, 6)));
    layer(() => ell(33, 34.6, 1.8, 1.4, 1));
    [[13, 33, 0], [55, 40, 4], [17, 47, 7], [50, 24, 9], [19, 25, 2], [52, 49, 5]].forEach(([x, y, k]) => {
      const v = [1, 0.75, 0.5][(k + Math.floor(f / 4)) % 3];
      layer(() => poly([[x - 2.4, y], [x, y - 2.4], [x + 3.4, y], [x, y + 2.4]], v));
    });
    const sp = [[34, 21], [51, 29], [45, 46], [22, 44], [17, 28], [34, 36]][Math.floor(f / 8)];
    spark(sp[0], sp[1], [0, 2, 3, 4, 4, 3, 2, 0][f % 8]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return raden_shell_mono;
},
function(){
const dish_rack_mono = (() => {
  // 水切りかご 1bit 12fps 48コマ
  const S = 156, K = 2.208, OX = 2.93, OY = 0.38, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wire = (x0, y0, x1, y1, r) => layer(() => seg(x0, y0, x1, y1, r, r, [0.35, 1.3]));
  function scene(f, ph) {
    layer(() => ell(33, 57, 29, 6, [0.3, 1.2]), true);
    layer(() => ell(33, 56.5, 25, 3.8, 0.6));
    wire(7, 30, 59, 30, 1);
    for (let x = 7; x <= 59; x += 13) wire(x, 30, x, 46, 0.9);
    [[18, 27, 0.25], [27, 28, 1], [36, 29, 0.55]].forEach(([x, y, v]) => {
      layer(() => ell(x, y, 8, 14, [v - 0.25, v + 0.35]), true);
      layer(() => ell(x + 0.5, y, 5, 10, v > 0.9 ? 0.78 : v + 0.25));
      layer(() => ell(x + 1, y + 0.5, 3, 7, [v - 0.15, v + 0.25]));
    });
    layer(() => ell(47, 43, 9, 11, (lx, ly) => (ly > 44 ? null : 0.62 - (lx - 47) / 18 - (ly - 38) / 24)), true);
    layer(() => seg(39, 44, 55, 44, 1.5, 1.5, 0.15));
    layer(() => seg(43, 32, 51, 32, 1.5, 1.5, 0.8));
    layer(() => seg(54, 36, 50, 10, 1.2, 1.2, [0.3, 0.9]));
    layer(() => seg(57, 36, 56, 9, 1.2, 1.2, [0.3, 0.9]));
    layer(() => seg(60, 36, 62, 13, 1.2, 1.2, 0.1), true);
    layer(() => box(51, 27, 13, 22, [0.35, 1.2], 2), true);
    for (let y = 32; y < 46; y += 4) for (let x = 54; x < 62; x += 3) dot(x, y, 0, 2);
    wire(5, 41, 50, 41, 1.3);
    for (let x = 10; x <= 46; x += 9) wire(x, 41, x, 50, 1);
    wire(5, 50, 63, 50, 1.5);
    wire(5, 30, 5, 54, 1.4);
    wire(63, 49, 63, 54, 1.4);
    [[14, 0], [31, 16], [45, 32]].forEach(([x, off]) => {
      const u = (f + off) % 24;
      if (u < 12) {
        const y = 50 + Math.pow(u / 12, 2) * 7;
        layer(() => {
          ell(x, y + 0.6, 1.3, 1.3, 1);
          poly([[x - 1.1, y + 0.4], [x, y - 2], [x + 1.1, y + 0.4]], 1);
        });
      } else {
        const r = 1 + (u - 12) * 0.6, p = [];
        for (let k = 0; k <= 20; k++) p.push([x + Math.cos(k * TAU / 20) * r, 57 + Math.sin(k * TAU / 20) * r * 0.35]);
        path(p, u < 18 ? 1 : 0, u < 18 ? 2 : 1);
      }
    });
    const sp = [[14, 21], [31, 23], [46, 36], [22, 24]][Math.floor(f / 12)];
    spark(sp[0], sp[1], [0, 2, 3, 4, 5, 4, 3, 2, 0, 0, 0, 0][f % 12]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return dish_rack_mono;
},
function(){
const ice_flower_bloom_mono = (() => {
  // 氷の花の開花 1bit 12fps 48コマ
  const S = 156, K = 2.297, OX = 0.79, OY = -0.98, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function petal(a, len, wd, grow, cy) {
    if (grow <= 0.05) return;
    const L = len * grow, w = wd * grow, c = Math.cos(a), s = Math.sin(a);
    const P = (r, q) => [34 + c * r - s * q, cy + (s * r + c * q) * 0.78];
    layer(() => {
      poly([P(0, 0), P(L * 0.55, -w), P(L, 0), P(L * 0.55, 0)], 1);
      poly([P(0, 0), P(L * 0.55, 0), P(L, 0), P(L * 0.55, w)], [0.35, 0.85]);
      const a0 = P(2, 0), a1 = P(L - 3, 0);
      line(a0[0], a0[1], a1[0], a1[1], 0, 1);
    });
  }
  function scene(f, ph) {
    const u = (f + 28) % 48, burst = u >= 38;
    const g1 = u < 14 ? u / 14 : 1, g2 = clamp((u - 8) / 14), g3 = clamp((u - 16) / 12);
    layer(() => ell(34, 54, 29, 7.5, [0.45, 1.1]));
    for (let i = 0; i < 9; i++) {
      const x = 9 + i * 6.3, y = 53 + (i % 3) * 2.5;
      layer(() => poly([[x - 2.5, y + 2], [x, y - 3 - (i % 2) * 2], [x + 2.5, y + 2]], (lx) => (lx < x ? 1 : 0.55)));
    }
    layer(() => seg(34, 55, 34, 38, 3, 2.2, [0.2, 1]), true);
    for (const s of [-1, 1]) {
      layer(() => poly([[34, 50], [34 + s * 12, 43], [34 + s * 19, 48], [34 + s * 10, 52]], s < 0 ? 0.75 : 0.45));
      line(34, 50, 34 + s * 15, 46.5, 0, 1);
    }
    const cy = 30;
    if (!burst) {
      const br = 1 + Math.sin(ph * 4) * 0.02;
      for (let i = 0; i < 8; i++) petal(i * TAU / 8 + Math.PI / 8, 27 * br, 7, g1, cy);
      for (let i = 0; i < 8; i++) petal(i * TAU / 8, 20 * br, 6, g2, cy);
      for (let i = 0; i < 6; i++) petal(i * TAU / 6 - Math.PI / 2, 12, 4.5, g3, cy);
      layer(() => ell(34, cy, 3 + g3 * 2, 2.5 + g3 * 1.5, [0.2, 1.3]), true);
    } else {
      const t = (u - 38) / 10;
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39996, r = 5 + (i % 5) * 4 + t * 9;
        const x = 34 + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.75 + t * t * 9;
        const q = 4 * (1 - t) + 1.2;
        layer(() => {
          poly([[x - q * 0.7, y], [x, y - q], [x + q * 0.7, y], [x, y + q]], [1, 0.8, 0.55][i % 3]);
          poly([[x, y - q], [x + q * 0.7, y], [x, y + q]], [0.7, 0.45, 0.25][i % 3]);
        });
      }
      layer(() => ell(34, lerp(cy, 38, t), 4, 3, [0.3, 1.3]));
    }
    for (let i = 0; i < 9; i++) {
      const k = (f + i * 11) % 24;
      if (k > 7) continue;
      spark(10 + (i * 23) % 49, 10 + (i * 17) % 40, [0, 2, 2, 3, 3, 2, 2, 0][k]);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return ice_flower_bloom_mono;
},
function(){
const elephant_howdah_mono = (() => {
  // 象の輿 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 6.4, OY = 9.75, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const w = ph * 2, b = Math.abs(Math.sin(w));
    const hide = [0.2, 0.85], far = [0.05, 0.45];
    const leg = (x, phase, c) => {
      const sw = Math.sin(w + phase) * 3, up = Math.max(0, Math.cos(w + phase)) * 2.5;
      layer(() => {
        seg(x, 42 + b, x + sw, 57 - up, 4.6, 3.8, c);
        seg(x + sw - 1.5, 59 - up, x + sw + 1.5, 59 - up, 3, 3, c);
      });
      for (let i = -1; i <= 1; i++) dot(x + sw + i * 2.5, 61 - up, 1, 3);
      layer(() => seg(x + sw - 3.6, 55 - up, x + sw + 3.6, 55 - up, 0.9, 0.9, 1));
    };
    leg(29, Math.PI, far);
    leg(50, 0, far);
    layer(() => {
      seg(55, 34 + b, 62, 46 + Math.sin(ph * 2) * 2, 1.6, 1.1, hide);
      ell(62, 48 + Math.sin(ph * 2) * 2, 1.9, 2.7, 0.05);
    });
    layer(() => ell(40, 37 + b, 18, 13, hide), true);
    leg(23, 0, hide);
    leg(45, Math.PI, hide);
    const t = Math.sin(ph) * 3;
    layer(() => {
      let px = 13, py = 34 + b;
      for (let i = 1; i <= 12; i++) {
        const u = i / 12;
        const x = 13 - Math.sin(u * Math.PI * 0.75) * 7 + u * u * (t + 1), y = 34 + b + u * 21 - Math.pow(u, 4) * 5;
        seg(px, py, x, y, 4.6 - u * 2.6, 4.4 - u * 2.6, [0.35, 1]);
        if (i % 2 === 0 && i < 11) line(x - 1.8 + u, y - 0.4, x + 1.8 - u, y + 0.4, 0, 1);
        px = x; py = y;
      }
    });
    layer(() => ell(18, 30 + b, 11, 12, [0.35, 1.05]), true);
    layer(() => { seg(13, 39 + b, 8, 45 + b, 2, 1.4, 1); seg(8, 45 + b, 5, 44 + b, 1.4, 0.8, 1); });
    layer(() => ell(12.8, 28.8 + b, 1.6, 1.7, 0));
    dot(12.2, 28.2 + b, 1, 2);
    line(10, 25.5 + b, 15.5, 25 + b, 0, 2);
    layer(() => poly([[14, 19 + b], [22, 20 + b], [18, 29 + b]], 0.2));
    path([[14.5, 19.8 + b], [18, 27.5 + b], [21.3, 20.6 + b]], 1, 2);
    dot(18, 22.6 + b, 1, 3);
    const ear = Math.sin(ph * 2 + 1) * 2.5;
    layer(() => {
      poly([[21, 22 + b], [29 + ear, 21 + b], [33 + ear, 28 + b], [31 + ear, 39 + b], [25 + ear * 0.5, 42 + b], [21, 34 + b]], [0.25, 0.9]);
      poly([[23, 25 + b], [28 + ear, 25 + b], [30 + ear, 30 + b], [28 + ear * 0.8, 37 + b], [24, 35 + b]], 0.5);
    }, true);
    layer(() => poly([[33, 26 + b], [54, 26 + b], [57, 45 + b], [34, 45 + b]], (lx, ly) => {
      if (ly > 42 + b || ly < 28.5 + b) return ((lx % 4) + 4) % 4 < 2 ? 1 : 0.4;
      const d = Math.abs(lx - 45) + Math.abs(ly - 36 - b);
      return d < 2 ? 0 : d < 4 ? 1 : d < 5.5 ? 0 : lx > 52 ? 0.1 : 0.24;
    }));
    for (let i = 0; i < 6; i++) {
      const x = 36 + i * 4, s = Math.sin(w + i) * 1.2;
      line(x, 45 + b, x + s, 48 + b, 0, 2);
      layer(() => ell(x + s, 49 + b, 1.5, 1.9, 0.9));
    }
    layer(() => box(32, 21 + b, 24, 7, [0.5, 1.3]));
    for (let x = 35; x <= 53; x += 4) dot(x, 24.5 + b, 0, 3);
    for (const x of [34, 53]) layer(() => seg(x, 12 + b, x, 21 + b, 1.3, 1.3, [0.5, 1.3]));
    layer(() => box(38, 17 + b, 12, 5, 0.3), true);
    layer(() => poly([[29, 14 + b], [33, 10 + b], [40, 7 + b], [44, 5 + b], [48, 7 + b], [55, 10 + b], [59, 14 + b]], (lx) => {
      const k = (((lx - 44) / Math.max(1, 16) * 40 % 10) + 10) % 10;
      return k < 5 ? 0.15 : 0.55;
    }), true);
    layer(() => seg(30, 14 + b, 58, 14 + b, 1.5, 1.5, 1));
    layer(() => ell(44, 4.8 + b, 2.3, 2.3, [0.6, 1.4]));
    for (let i = 0; i < 7; i++) {
      const x = 31 + i * 4.4, s = Math.sin(w + i * 0.8) * 0.8;
      layer(() => line(x + s, 16 + b, x + s, 17.4 + b, 1, 2));
    }
    const k = f % 12;
    if (k < 6) {
      const p = [[44, 4], [31, 22], [45, 36], [58, 9]][Math.floor(f / 12)];
      spark(p[0], p[1] + b, [0, 2, 3, 4, 3, 2][k]);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return elephant_howdah_mono;
},
function(){
const daily_mission_board_mono = (() => {
  // 日替わり任務の掲示札 1bit 12fps 48コマ
  const S = 156, K = 2.18, OX = 3.88, OY = 1.36, N = 48;
  // 1bit描画: 明度バッファ(-1=透明, 0=黒..1=白)を4x4の網点で白黒2色にする
  const NN = S * S, TAU = Math.PI * 2;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const mk = () => ({ v: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 });
  const pool = [mk()];
  let cur = pool[0], depth = 0;
  let CA = 1, SA = 0, RX = 0, RY = 0, TX = 0, TY = 0;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = Math.cos(a); SA = Math.sin(a); RX = ox; RY = oy; TX = tx; TY = ty;
  }
  // 設計座標 → 画面座標
  function pt(x, y) {
    const dx = x - RX, dy = y - RY;
    return [OX + (RX + TX + dx * CA - dy * SA) * K, OY + (RY + TY + dx * SA + dy * CA) * K];
  }
  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    cur.v[y * S + x] = v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (let k = 0; k < 4; k++) {
      const q = pt(k & 1 ? x1 : x0, k & 2 ? y1 : y0);
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    const xa = Math.max(1, Math.floor(a)), xb = Math.min(S - 2, Math.ceil(e));
    const ya = Math.max(1, Math.floor(b)), yb = Math.min(S - 2, Math.ceil(f));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const dx = (x - OX) / K - RX - TX, dy = (y - OY) / K - RY - TY;
        const lx = RX + dx * CA + dy * SA, ly = RY - dx * SA + dy * CA;
        if (lx < x0 || lx > x1 || ly < y0 || ly > y1) continue;
        const v = fn(lx, ly, x, y);
        if (v !== null) mark(x, y, v < 0 ? 0 : v > 1 ? 1 : v);
      }
    }
  }
  // 塗り c: 数値=単色の明度 / [暗,明]=立体の陰影 / 関数
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d));
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), ux = x1 - x0, uy = y1 - y0, L = ux * ux + uy * uy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      const t = clamp(((lx - x0) * ux + (ly - y0) * uy) / L);
      const dx = lx - x0 - t * ux, dy = ly - y0 - t * uy, r = r0 + (r1 - r0) * t;
      const d = (dx * dx + dy * dy) / (r * r);
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y, t);
      return lerp(c[0], c[1], -0.45 * dx / r - 0.55 * dy / r + 0.7 * Math.sqrt(1 - d));
    });
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (lx, ly, x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, x, y);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - a) / (e - a) - 0.5 * (ly - b) / (f - b));
    });
  }
  function box(x, y, w, h, c, rad = 1) {
    shape(x, y, x + w, y + h, (lx, ly, px, py) => {
      const qx = clamp(lx, x + rad, x + w - rad), qy = clamp(ly, y + rad, y + h - rad);
      if ((lx - qx) * (lx - qx) + (ly - qy) * (ly - qy) > rad * rad) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, px, py);
      return lerp(c[0], c[1], 1 - 0.5 * (lx - x) / w - 0.5 * (ly - y) / h);
    });
  }
  // 画面上の太さ w(px) の線
  function line(x0, y0, x1, y1, v, w = 2) {
    const a = pt(x0, y0), b = pt(x1, y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n - w / 2), y = Math.round(a[1] + (b[1] - a[1]) * k / n - w / 2);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) mark(x + i, y + j, v);
    }
  }
  function path(p, v, w) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], v, w);
  }
  function dot(x, y, v, w = 2) { line(x, y, x, y, v, w); }
  // 下の絵との境目に黒い輪郭を入れて重ねる。rim=true で左上の内側に白い照り返し
  function layer(fn, rim) {
    const base = cur;
    const top = pool[++depth] || (pool[depth] = mk());
    cur = top;
    fn();
    cur = base;
    depth--;
    if (top.x1 < 0) return;
    const t = top.v, b = base.v;
    const xa = Math.max(1, top.x0 - 2), xb = Math.min(S - 2, top.x1 + 2);
    const ya = Math.max(1, top.y0 - 2), yb = Math.min(S - 2, top.y1 + 2);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (t[i] >= 0) {
          let v = t[i];
          if (rim && x > 2 && y > 2 && t[i - 2 * S - 1] < 0) v = 1;
          mark(x, y, v);
        } else if (b[i] >= 0 && (t[i - 1] >= 0 || t[i + 1] >= 0 || t[i - S] >= 0 || t[i + S] >= 0 ||
          (x > 1 && t[i - 2] >= 0) || (x < S - 2 && t[i + 2] >= 0) || (y > 1 && t[i - 2 * S] >= 0) || (y < S - 2 && t[i + 2 * S] >= 0))) {
          b[i] = 0;
        }
      }
    }
    t.fill(-1);
    top.x0 = S; top.y0 = S; top.x1 = -1; top.y1 = -1;
  }
  // きらめき（白い十字星。重ねると黒縁が付く）
  function spark(x, y, r) {
    if (r <= 0) return;
    layer(() => {
      poly([[x - r, y], [x - r * 0.25, y - r * 0.25], [x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y],
        [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25]], 1);
      dot(x, y, 1, 2);
    });
  }
  function flush() {
    const v = cur.v;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (v[i] >= 0) out[i] = v[i] > BM[(y & 3) * 4 + (x & 3)] ? WHITE : BLACK;
        else if (x > 1 && y > 1 && x < S - 2 && y < S - 2 &&
          (v[i - 1] >= 0 || v[i + 1] >= 0 || v[i - S] >= 0 || v[i + S] >= 0 || v[i - 2] >= 0 || v[i + 2] >= 0 ||
            v[i - 2 * S] >= 0 || v[i + 2 * S] >= 0 || v[i - S - 1] >= 0 || v[i - S + 1] >= 0 || v[i + S - 1] >= 0 || v[i + S + 1] >= 0)) out[i] = BLACK;
        else out[i] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, ph) {
    const u = (f + 30) % 48;
    layer(() => box(6, 8, 56, 57, (lx, ly) => {
      const g = (((ly + Math.sin(lx * 0.25) * 1.2) % 4) + 4) % 4;
      return g < 0.7 ? 0 : 0.55 - (ly - 8) / 250;
    }, 2), true);
    layer(() => box(10, 12, 48, 49, 0.08));
    for (const [x, y] of [[9, 11], [59, 11], [9, 61.5], [59, 61.5]]) layer(() => ell(x, y, 2, 2, [0.6, 1.4]));
    layer(() => box(21, 4.5, 26, 9.5, [0.05, 0.5]), true);
    for (let i = -1; i <= 1; i++) layer(() => poly([[34 + i * 7 - 2.4, 9.2], [34 + i * 7, 6.8], [34 + i * 7 + 2.4, 9.2], [34 + i * 7, 11.6]], 1));
    [4, 14, 24].forEach((t, i) => {
      const y = 15 + i * 11, done = u >= t && u < 46, age = u - t;
      const sh = done && age < 2 ? 1 : 0;
      layer(() => box(12, y + sh, 44, 9, (lx) => (lx < 14 || lx > 54 ? 0.7 : 1)));
      line(17, y + 3 + sh, 34 - i * 3, y + 3 + sh, 0, 2);
      line(17, y + 6 + sh, 39 - (i % 2) * 8, y + 6 + sh, 0.4, 2);
      layer(() => ell(14.5, y + 2.5 + sh, 1.1, 1.1, 0));
      layer(() => ell(49, y + 4.5 + sh, 4.6, 4.6, 0.2));
      layer(() => ell(49, y + 4.5 + sh, 3.6, 3.6, 1));
      if (done) {
        path([[46.6, y + 4.6 + sh], [48.5, y + 6.4 + sh], [52.6, y + 1.6 + sh]], 0, 3);
        if (age < 6) {
          for (let k = 0; k < 8; k++) {
            const a = k * TAU / 8, r = 5.5 + age * 1.2;
            layer(() => dot(49 + Math.cos(a) * r, y + 4.5 + Math.sin(a) * r, 1, age < 3 ? 3 : 2));
          }
        }
      }
    });
    const glow = u >= 26 && u < 46;
    const hop = glow && u < 34 ? Math.abs(Math.sin((u - 26) / 8 * TAU)) * 2 : 0;
    xf(0, 0, 0, 0, 3);
    if (glow) for (let k = 0; k < 7; k++) {
      const a = Math.PI + k * Math.PI / 6, r = 13 + (f % 6) * 0.5;
      layer(() => line(34 + Math.cos(a) * r, 54 + Math.sin(a) * r * 0.7, 34 + Math.cos(a) * (r + 3), 54 + Math.sin(a) * (r + 3) * 0.7, 1, 3));
    }
    layer(() => box(24, 50 - hop, 20, 13, [0.1, 0.65]), true);
    layer(() => box(24, 49 - hop, 20, 6, [0.3, 0.9], 2), true);
    layer(() => box(23.5, 54.2 - hop, 21, 1.8, 1, 0));
    for (const x of [27, 41]) layer(() => seg(x, 50 - hop, x, 61 - hop, 1.1, 1.1, 0.95));
    layer(() => ell(34, 56 - hop, 3.1, 3.3, [0.6, 1.4]));
    line(34, 55.3 - hop, 34, 57.3 - hop, 0, 3);
    xf();
    if (glow) {
      spark(21, 52, f % 4 < 2 ? 3 : 4);
      spark(47, 62, f % 4 < 2 ? 4 : 3);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    cur.v.fill(-1);
    cur.x0 = S; cur.y0 = S; cur.x1 = -1; cur.y1 = -1;
    xf();
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return daily_mission_board_mono;
},
function(){
const windcatcher_tower_mono = (() => {
  // 風採り塔の館 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const brick = (tone) => (X, Y, x, y) => {
    const row = Math.floor(y / 7);
    return y % 7 === 0 || (x + (row & 1) * 6) % 12 === 0 ? (tone > 0.6 ? 0.3 : 0) : tone;
  };
  // 屋敷
  G(() => {
    R(7, 43, 46, 19, brick(0.93));
    P([[53, 43], [60, 39], [60, 58], [53, 62]], brick(0.4));
    P([[7, 43], [15, 39], [60, 39], [53, 43]], 1);
  });
  G(() => { R(6, 42, 48, 3, 1); R(6, 44, 48, 1, 0.45); });
  // 塔
  G(() => {
    R(21, 9, 18, 34, brick(0.93));
    R(21, 9, 3, 34, 1);
    P([[39, 9], [47, 6], [47, 39], [39, 43]], brick(0.35));
  });
  G(() => {
    P([[19, 7], [28, 4], [50, 4], [41, 9], [19, 9]], 1);
    R(19, 8, 22, 3, 0.85);
    P([[41, 8], [49, 4], [49, 6], [41, 11]], 0.3);
  });
  // 縦の風穴
  for (let i = 0; i < 3; i++) {
    const x = 23 + i * 5;
    G(() => { E(x + 1.5, 14, 2, 2, 0); R(x, 14, 4, 13, 0); }, 1);
    LN(x + 1.5, 15, x + 1.5, 26, 2, 1);
    R(x - 0.5, 27, 5, 1, 1);
  }
  G(() => P([[41, 14], [45, 12], [45, 26], [41, 28]], 0), 1);
  LN(43, 15, 43, 26, 2);
  for (let i = 0; i < 4; i++) G(() => R(23 + i * 4, 31, 2, 2, 0.1), 1);
  R(21, 36, 18, 2, 0.6); LN(21, 35.5, 38.5, 35.5, 1); LN(21, 37.8, 38.5, 37.8, 1);
  // 扉
  G(() => {
    const wood = (X, Y, x) => x % 5 === 0 ? 0 : 0.28;
    E(30, 51, 5, 5, wood); R(25, 51, 11, 11, wood);
  });
  LN(30, 47, 30, 61, 1, 2);
  R(28, 54, 1, 2, 1); R(31.5, 54, 1, 2, 1);
  // 小窓
  for (const x of [11, 43]) {
    G(() => { E(x + 2.5, 51, 3, 3, 0); R(x, 51, 6, 6, 0); });
    LN(x + 2.5, 49, x + 2.5, 56, 2); LN(x, 52.5, x + 5, 52.5, 2);
    G(() => R(x - 1, 57.5, 8, 1.6, 1), 1);
  }
  // はためく布
  const w = k => Math.sin(ph * 2 - k * 0.7) * (k / 4);
  G(() => {
    for (let k = 0; k < 22; k++) {
      const kk = k / 2, x = 39 + kk, y = 29 + w(kk) + kk * 0.25;
      R(x, y, 0.55, 8, (X, Y) => Math.floor(kk / 2) % 2 ? (Y - y < 1.5 ? 0.85 : 1) : (Y - y < 1.5 ? 0.4 : 0.1));
    }
  });
  G(() => R(38.5, 27.5, 1.2, 13, 0.3), 1);
  // 塔へ吸い込まれる風
  for (let i = 0; i < 4; i++) {
    const u = (t * 2 + i * 0.27) % 1;
    const x0 = i % 2 ? 4 : 63, d = i % 2 ? 1 : -1, y = 12 + i * 4;
    const pts = [];
    for (let k = 0; k < 8; k++) {
      const x = x0 + d * (u * 13 + k);
      if (i % 2 ? x < 19.5 : x > 49) pts.push([x, y + Math.sin((x + i * 3) * 0.45) * 1.2]);
    }
    if (pts.length > 1) { PL(pts, 1, 3); PL(pts.slice(pts.length >> 1), 2, 1); }
  }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return windcatcher_tower_mono;
},
function(){
const lenticular_cloud_mono = (() => {
  // レンズ雲 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const bob = Math.sin(ph);
  const disc = (cx, cy, rx, ry, off, shift) => {
    G(() => {
      E(cx, cy + bob, rx, ry, (X, Y, x, y) => {
        const nx = (X - cx) / rx, ny = (Y - cy - bob) / ry;
        const flow = 0.22 * Math.sin(nx * 3.4 - ph + off) + 0.1 * Math.sin(nx * 8 - ph * 2 + off * 2);
        let v = 0.82 - 0.55 * ny - 0.12 * nx + flow + shift;
        // 層の筋
        const s = ny - 0.2 * Math.sin(nx * 2.6 + off - ph) - 0.12;
        if (Math.abs(s) < 0.09 && Math.abs(nx) < 0.82) return ny > 0.2 ? 0 : 0.35;
        if (ny < -0.45 && v > 0.7) v = 1;
        if (ny > 0.55) v = Math.min(v, 0.32);
        return v;
      });
    }, 2);
  };
  disc(34, 52, 17, 4.5, 4.2, -0.2);
  disc(33, 44, 29, 7, 2.8, -0.08);
  disc(35, 34, 25, 7, 1.4, 0);
  disc(33, 25, 19, 6, 0, 0.06);
  disc(34, 17, 10, 4, 5, 0.14);
  for (let i = 0; i < 3; i++) {
    const u = (t + i / 3) % 1;
    const x = 4 + u * 50, y = [11, 57, 61][i];
    LN(x, y, x + 5, y, 1, 2);
    if (i !== 1) LN(x + 6, y + 0.8, x + 8, y + 0.8, 1, 2);
  }
  if (f % 24 < 10) SP(56, 17, f % 24 < 5 ? 6 : 4);
  if ((f + 12) % 24 < 10) SP(10, 24, 6);
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return lenticular_cloud_mono;
},
function(){
const macuahuitl_mono = (() => {
  // 黒曜石刃の木剣 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const sw = u => {
    u = ((u % 1) + 1) % 1;
    if (u < 0.55) return -0.24 * (1 - Math.cos(Math.PI * u / 0.55)) / 2;
    if (u < 0.7) return -0.24 + 0.46 * (u - 0.55) / 0.15;
    return 0.22 * (1 + Math.cos(Math.PI * (u - 0.7) / 0.3)) / 2;
  };
  const a = -Math.PI / 4 + sw(t);
  const Q = (u, v, ang = a) => [33 + u * Math.cos(ang) - v * Math.sin(ang), 35 + u * Math.sin(ang) + v * Math.cos(ang)];
  const L2 = (u0, v0, u1, v1, c, w) => { const p = Q(u0, v0), q = Q(u1, v1); LN(p[0], p[1], q[0], q[1], c, w); };
  if (t > 0.56 && t < 0.84) {
    for (const r of [28, 23, 18]) {
      const pts = [];
      for (let k = 2; k < 20; k++) pts.push(Q(r, -11, a - k * 0.022));
      PL(pts.slice(0, 9), 1, 3); PL(pts.slice(8, 14), 1, 2); PL(pts.slice(14), 1, 1);
    }
  }
  // 黒曜石の刃
  for (let i = 0; i < 6; i++) {
    const u = -8 + i * 6.3;
    for (const s of [-1, 1]) {
      G(() => P([Q(u, 5 * s), Q(u + 1, 11 * s), Q(u + 5.6, 8.6 * s), Q(u + 5.4, 5 * s)], 0), 1);
      L2(u + 1.5, 9.4 * s, u + 4.4, 7.9 * s, 2, 1);
      if (s < 0) L2(u + 1.2, 7 * s, u + 1.6, 9 * s, 2, 1);
    }
  }
  // 木の打棒
  G(() => P([Q(-13, -3), Q(-7, -6.5), Q(28, -6.5), Q(32, -3), Q(32, 3), Q(28, 6.5), Q(-7, 6.5), Q(-13, 3)], (X, Y) => {
    const u = (X - 33) * Math.cos(a) + (Y - 35) * Math.sin(a), v = -(X - 33) * Math.sin(a) + (Y - 35) * Math.cos(a);
    if (Math.abs(Math.sin(v * 2.4 + Math.sin(u * 0.25) * 1.5)) < 0.18) return 0.2;
    return v < -3.5 ? 0.95 : v > 3.5 ? 0.45 : 0.72;
  }));
  // 赤と緑の模様
  for (let i = 0; i < 5; i++) {
    const u = -5 + i * 7.4;
    G(() => P([Q(u - 3.2, 0), Q(u, -3.6), Q(u + 3.2, 0), Q(u, 3.6)], i % 2 ? 1 : 0), 1);
    G(() => P([Q(u - 1.3, 0), Q(u, -1.5), Q(u + 1.3, 0), Q(u, 1.5)], i % 2 ? 0 : 1), 0.5);
  }
  // 握り
  G(() => { const p = Q(-13, 0), q = Q(-28, 0); SG(p[0], p[1], q[0], q[1], 2.6, 2.6, 0.55); });
  for (let i = 0; i < 4; i++) G(() => { const m = Q(-17 - i * 3, -2.6), n = Q(-18.5 - i * 3, 2.6); SG(m[0], m[1], n[0], n[1], 0.9, 0.9, 0.1); }, 0.5);
  G(() => { const e = Q(-29, 0); ball(e[0], e[1], 3.6, 3.6, 0.3, 1.1); });
  { const e = Q(-29, 0); E(e[0], e[1], 1.2, 1.2, 0); }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return macuahuitl_mono;
},
function(){
const octopus_pot_mono = (() => {
  // 蛸壺 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  G(() => {
    const clay = (X, Y, x, y) => {
      const nx = (X - 33) / 22, ny = (Y - 43) / 19.5;
      let v = 0.62 - 0.42 * nx - 0.34 * ny;
      if (nx * nx + ny * ny > 0.8 && nx > 0.3) v += 0.15;
      return speck(x >> 1, y >> 1) > 0.94 ? 0.1 : v;
    };
    E(33, 43, 22, 19.5, clay);
    R(24, 20, 19, 10, (X) => 0.8 - Math.abs((X - 24) / 19 - 0.3) * 0.8);
  });
  const belt = [];
  for (let x = 13; x <= 53; x += 2) belt.push([x, 49 + 3.5 * Math.sin((x - 14) / 39 * Math.PI)]);
  PL(belt, 1, 2);
  PL(belt.map(p => [p[0], p[1] + 1.2]), 2, 1);
  E(22, 36, 2, 4.5, 1);
  G(() => E(33.5, 19, 13, 5, (X, Y) => Y < 18.5 ? 0.9 : 0.55));
  E(33.5, 19, 9, 3, 0);
  // 太い綱
  const rope = [];
  for (let x = 20; x <= 47; x += 3) rope.push([x, 28 + 2.6 * Math.sin((x - 20) / 27 * Math.PI)]);
  const twist = (X, Y, x, y) => (x + y) % 6 < 2 ? 0 : 1;
  G(() => CV(rope, 2.5, 2.5, twist));
  G(() => {
    SG(43, 33, 47, 41, 1.6, 1.4, twist);
    SG(42, 33, 41, 40, 1.4, 1.2, twist);
    ball(43, 32, 3, 3, 0.5, 1.1);
  });
  const shell = (x, y, r) => {
    G(() => {
      ball(x, y, r, r * 0.85, 0.8, 1.2);
      P([[x - 1.5, y + r - 1], [x + 1.5, y + r - 1], [x, y + r + 1]], 0.7);
    });
    for (let k = -2; k <= 2; k++) LN(x + k * (r - 1) * 0.5, y - r * 0.55 + Math.abs(k) * 0.4, x, y + r * 0.65, 1);
  };
  shell(18, 41, 4.2);
  shell(45, 53, 3.4);
  shell(39, 57, 2.4);
  // にょろりと出る足
  const o = 0.5 - 0.5 * Math.cos(ph);
  const len = 8 + 22 * o;
  const pts = [[32, 20]];
  for (let i = 1; i <= 10; i++) {
    const u = i / 10;
    const ang = -1.75 + u * u * 3.6 * o + Math.sin(ph * 2 - u * 4) * 0.35 * u;
    const q = pts[i - 1];
    pts.push([q[0] + Math.cos(ang) * len / 10, q[1] + Math.sin(ang) * len / 10 * 0.8]);
  }
  G(() => {
    CV(pts, 3.6, 1.2, 0.22);
    E(33, 19.5, 5.5, 2.6, 0.22);
  });
  for (let i = 1; i < 10; i += 2) E(pts[i][0] + 1.7 - i * 0.08, pts[i][1] + 0.6, 1.2 - i * 0.05, 1.2 - i * 0.05, 1);
  PL(pts.slice(1, 6).map(p => [p[0] - 1.8, p[1] - 0.3]), 2, 1);
  for (let i = 0; i < 4; i++) {
    const u = (t * 2 + i * 0.25) % 1;
    const x = [9, 58, 13, 55][i] + Math.sin(u * 7 + i) * 1.5;
    const y = 36 - u * 30;
    const r = i % 2 ? 2.4 : 1.6;
    G(() => E(x, y, r, r, 1), 1.5);
    R(x + r * 0.2, y + r * 0.2, 0.6, 0.6, 0);
  }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return octopus_pot_mono;
},
function(){
const swipe_to_delete_mono = (() => {
  // スワイプで削除 1bit 12fps 48コマ
  const S = 156, N = 48, K = 2.2, O = 3, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let g = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  // 1 = 墨, 2 = 白
  function set(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const dev = v => O + (v + 0.5) * K;
  // p: 濃淡 0(黒)..1(白) か、(X, Y, x, y) を受ける関数
  function area(x0, y0, x1, y1, hit, p) {
    const xa = Math.max(2, Math.floor(dev(x0)) - 1), xb = Math.min(S - 3, Math.ceil(dev(x1)) + 1);
    const ya = Math.max(2, Math.floor(dev(y0)) - 1), yb = Math.min(S - 3, Math.ceil(dev(y1)) + 1);
    const fn = typeof p === "function";
    for (let y = ya; y <= yb; y++) {
      const Y = (y + 0.5 - O) / K - 0.5;
      for (let x = xa; x <= xb; x++) {
        const X = (x + 0.5 - O) / K - 0.5;
        if (!hit(X, Y)) continue;
        const v = fn ? p(X, Y, x, y) : p;
        if (v === null) continue;
        set(x, y, v > BM[(y & 3) * 4 + (x & 3)] ? 2 : 1);
      }
    }
  }
  function E(cx, cy, rx, ry, p) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      return a * a + b * b <= 1;
    }, p);
  }
  // 立体感のある楕円（lo = 影, hi = 光）
  function ball(cx, cy, rx, ry, lo, hi) {
    E(cx, cy, rx, ry, (X, Y) => {
      const a = (X - cx) / rx, b = (Y - cy) / ry;
      const l = 0.5 - 0.42 * a - 0.55 * b + 0.45 * Math.sqrt(Math.max(0, 1 - a * a - b * b)) - 0.2;
      return lo + (hi - lo) * Math.max(0, Math.min(1, l));
    });
  }
  function P(pts, p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (X, Y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
      }
      return ins;
    }, p);
  }
  function R(x, y, w, h, p) {
    area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (X, Y) => X >= x - 0.5 && X < x + w - 0.5 && Y >= y - 0.5 && Y < y + h - 0.5, p);
  }
  function SG(x0, y0, x1, y1, r0, r1, p) {
    const r = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (X, Y) => {
      let t = ((X - x0) * dx + (Y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = X - x0 - t * dx, ey = Y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      return ex * ex + ey * ey <= w * w;
    }, p);
  }
  function CV(pts, r0, r1, p) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) SG(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, p);
  }
  function BZ(a, b, c, d, n) {
    const q = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      q.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return q;
  }
  // 実ピクセル幅 w の線（c: 1 = 墨, 2 = 白）
  function LN(x0, y0, x1, y1, c, w = 1) {
    const ax = dev(x0), ay = dev(y0), bx = dev(x1), by = dev(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + (bx - ax) * i / n - w / 2 + 0.5), y = Math.floor(ay + (by - ay) * i / n - w / 2 + 0.5);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(x + k, y + j, c);
    }
  }
  function PL(pts, c, w) {
    for (let i = 0; i < pts.length - 1; i++) LN(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
  }
  // 太い主線つきで重ねる
  function G(fn, th = 2) {
    layer.fill(0);
    g = layer; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    g = base;
    const r = Math.ceil(th);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let j = -r; j <= r; j++) {
          for (let k = -r; k <= r; k++) {
            if (k * k + j * j > th * th + 0.5) continue;
            const xx = x + k, yy = y + j;
            if (xx > 0 && yy > 0 && xx < S - 1 && yy < S - 1 && !layer[yy * S + xx]) base[yy * S + xx] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (layer[y * S + x]) base[y * S + x] = layer[y * S + x];
  }
  // きらめき（r は実ピクセルの腕の長さ）
  function SP(x, y, r) {
    const X = Math.round(dev(x)), Y = Math.round(dev(y));
    for (let i = -r - 1; i <= r + 1; i++) {
      for (let d = -1; d <= 1; d++) {
        if (Math.abs(i) <= r || d === 0) { set(X + i, Y + d, 1); set(X + d, Y + i, 1); }
      }
    }
    for (let i = -r + 1; i <= r - 1; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
  }
  // 斜線・点描の模様
  const hatch = (gap, dir = 1) => (X, Y, x, y) => (((x + dir * y) % gap) + gap) % gap === 0 ? 0 : 1;
  const speck = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function flush() {
    for (let i = 0; i < S * S; i++) out[i] = base[i] === 1 ? 0xff1a1010 : base[i] === 2 ? 0xfffbffff : 0;
    ctx.putImageData(img, 0, 0);
  }
  function scene(f, t, ph) {
  const ease = u => (u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u));
  let slide = ease((t - 0.12) / 0.26);
  let gap = 1 - ease((t - 0.52) / 0.14);
  if (t > 0.78) { gap = ease((t - 0.78) / 0.08); slide = 1 - ease((t - 0.86) / 0.11); }
  G(() => {
    R(5, 9, 58, 52, (X, Y, x, y) => x % 3 === 0 && y % 3 === 0 ? 0 : 1);
    R(5, 9, 58, 7, 0);
  });
  for (let i = 0; i < 3; i++) E(9 + i * 3.4, 12, 1.1, 1.1, 1);
  R(24, 11.5, 20, 2, 1);
  const row = (y, h, dx, av) => {
    if (h < 3) return;
    const x0 = Math.max(6, 8 + dx), w = 60 + dx - x0;
    if (w < 1) return;
    G(() => R(x0, y, w, h, (X, Y) => Y > y + h - 2 ? 0.75 : 1), 1.5);
    if (h < 11) return;
    const clip = (xa, ya, ww, hh, p) => { const a = Math.max(x0, xa), b = Math.min(60 + dx, xa + ww); if (b > a) R(a, ya, b - a, hh, p); };
    const cx = 15 + dx;
    if (cx - 4 >= x0) {
      E(cx, y + 5.5, 4.4, 4.4, 0);
      if (av === 0) { E(cx, y + 4.2, 1.7, 1.7, 1); E(cx, y + 8.6, 2.8, 2, 1); }
      else if (av === 1) E(cx, y + 5.5, 3, 3, hatch(4));
      else { E(cx, y + 5.5, 3, 3, 1); E(cx, y + 5.5, 1.4, 1.4, 0); }
    }
    clip(22 + dx, y + 2.5, 24, 2.4, 0);
    clip(22 + dx, y + 7, 30, 1.6, 0.45);
    clip(51 + dx, y + 2.5, 6, 2, 0.2);
  };
  const off = -Math.round(slide * 32);
  const h = Math.round(13 * gap);
  if (h > 0) {
    G(() => R(8, 33, 52, h, 0.14), 1.5);
    if (h >= 11 && slide > 0.25) {
      const bx = 48, lid = slide > 0.9 && t < 0.52 ? -1.4 : 0;
      R(bx - 1, 36 + lid, 11, 1.8, 1);
      R(bx + 2.5, 34.6 + lid, 4, 1.4, 1);
      P([[bx - 0.3, 38.4], [bx + 9.3, 38.4], [bx + 8, 44.6], [bx + 1, 44.6]], 1);
      for (let k = 0; k < 3; k++) LN(bx + 2 + k * 2.5, 39.5, bx + 2 + k * 2.5, 43.3, 1, 2);
    }
  }
  row(18, 13, 0, 0);
  if (slide < 1 || h > 0) row(33, h, off, 1);
  row(33 + Math.round(15 * gap), 11, 0, 2);
  // 指
  if (t > 0.04 && t < 0.46) {
    const x = 50 + off;
    G(() => {
      SG(x, 43, x + 5, 53, 2.6, 3, 1);
      E(x + 7, 55, 5.5, 5, (X, Y) => Y > 57 || X > x + 10 ? 0.7 : 1);
    });
    LN(x + 3, 53, x + 7, 51.5, 1); LN(x + 4, 56, x + 8, 54.5, 1);
    LN(x - 1, 42.5, x + 1, 41.8, 1);
    G(() => R(x + 4, 58.5, 9, 4.5, (X, Y) => Y < 60 ? 1 : 0.2));
    if (t > 0.14 && t < 0.36) for (let k = 0; k < 3; k++) LN(x + 6 + k, 36 + k * 3, x + 11 + k, 36 + k * 3, 1, 2);
  }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    base.fill(0);
    g = base;
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return swipe_to_delete_mono;
}
]);
