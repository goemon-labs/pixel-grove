window.pixelBatch("4711-mono",[
function(){
const turkish_coffee_mono = (() => {
  // トルココーヒー 1bit 12fps 48コマ
  const S = 156, K = 2.328, OX = 0.64, OY = -2.05, N = 48;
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
    const bob = Math.sin(ph);
    layer(() => ell(24, 57, 20, 5.5, [0.55, 1.4]));
    layer(() => ell(24, 56, 14, 3.2, 0.35));
    layer(() => ell(39, 46, 6, 6, (lx, ly) => (Math.hypot(lx - 39, ly - 46) < 3 ? null : 0.9)));
    layer(() => poly([[10, 40], [38, 40], [35, 52], [31, 56], [17, 56], [13, 52]], (lx, ly) => {
      const s = (lx - 10) / 28;
      if ((ly > 44 && ly < 45.6) || (ly > 51 && ly < 52.6)) return 0;
      if (ly >= 45.6 && ly <= 51) {
        const z = Math.abs((((lx - 10) % 8) + 8) % 8 - 4) + Math.abs(ly - 48.3);
        return z < 2.4 ? 0 : z < 3.8 ? 1 : 0.4;
      }
      return s < 0.2 ? 1.2 : s < 0.72 ? 1 : 0.6;
    }));
    layer(() => ell(24, 40, 14.5, 4.6, 1));
    layer(() => ell(24, 40.4, 12, 3.2, 0.45));
    for (let i = 0; i < 9; i++) {
      const a = ph + i * 0.75, r = 3 + (i % 3) * 3.4;
      dot(24 + Math.cos(a) * r, 40.4 + Math.sin(a) * r * 0.26, i % 2 ? 1 : 0, i % 3 ? 2 : 3);
    }
    layer(() => {
      let px = 31, py = 22 + bob;
      for (let i = 1; i <= 10; i++) {
        const u = i / 10, x = 31 - 7 * u + Math.sin(u * 9 - ph * 4) * 0.4, y = 22 + bob + (18 - bob) * u * u;
        seg(px, py, x, y, 1.8, 1.8, ((Math.round(u * 12 - f / 2) % 3) + 3) % 3 === 0 ? 0.65 : 0.05);
        px = x; py = y;
      }
    });
    xf(-0.42, 43, 21, 0, bob);
    layer(() => seg(48, 18, 64, 17, 2.3, 1.9, [0.2, 1]), true);
    layer(() => {
      poly([[33, 13], [28, 14], [34, 18]], 0.7);
      poly([[33, 13], [51, 13], [49, 18], [52, 27], [50, 30], [34, 30], [32, 27], [35, 18]], (lx) => {
        const v = 0.85 - (lx - 32) / 23;
        return lx > 36.5 && lx < 39 ? 1 : v;
      });
    }, true);
    layer(() => ell(42, 13, 9, 2.7, 0.75));
    layer(() => ell(42, 13.4, 7, 1.7, 0));
    for (let i = 0; i < 6; i++) dot(36 + i * 2.6, 25 + (i % 2) * 1.4, 0, 2);
    line(34, 21, 50, 21, 0, 2);
    line(34, 22.2, 50, 22.2, 1, 1);
    xf();
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 10 + i * 4 + Math.sin(u * TAU * 1.5 + i) * 2.5, y = 36 - u * 24;
      const n = u < 0.7 ? 5 : 3;
      layer(() => {
        for (let k = 0; k < n; k++) dot(x + Math.sin(k * 1.3 + ph * 2) * 1.2, y - k, 1, 2);
      });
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
return turkish_coffee_mono;
},
function(){
const monkey_bars_mono = (() => {
  // 雲梯 1bit 12fps 48コマ
  const S = 156, K = 2.237, OX = 2.8, OY = -3.22, N = 48;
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
    const n = 5, act = Math.floor(f / 48 * n);
    layer(() => ell(34, 58, 30, 6, [0.55, 1.05]));
    for (let i = 0; i < 16; i++) dot(10 + (i * 17) % 49, 56 + (i * 7) % 6, 0, 2);
    for (const x of [15, 61]) layer(() => seg(x, 12, x, 52, 2.2, 2.2, [0, 0.55]));
    layer(() => seg(15, 13, 61, 13, 2, 2, [0.05, 0.65]));
    for (let i = 0; i < n; i++) {
      const x = 13 + i * 9.6;
      layer(() => seg(x + 7, 13, x, 27, 1.7, 1.7, i === act ? 1.3 : [0.45, 0.85]), true);
      if (i === act) spark(x + 3.6, 20, 4.5 + (f % 3 === 0 ? 1 : 0));
    }
    for (let k = 0; k < 3; k++) {
      const i = act - k;
      if (i < 0) continue;
      const x = 13 + i * 9.6 + (i % 2 ? 2 : 5), y = i % 2 ? 23 : 17;
      layer(() => {
        const v = k === 0 ? 1 : k === 1 ? 0.7 : 0.4;
        ell(x, y + 1.4, 1.9, 1.7, v);
        for (let j = -1; j <= 2; j++) line(x + j * 1.1 - 0.4, y, x + j * 1.4 - 0.6, y - 2.2, v, 2);
      });
    }
    layer(() => seg(8, 27, 54, 27, 2.6, 2.6, [0.05, 0.75]), true);
    for (const x of [8, 54]) {
      layer(() => seg(x, 25, x, 60, 2.8, 2.8, [0, 0.6]), true);
      layer(() => ell(x, 25, 3.6, 3.2, [0.6, 1.4]));
      layer(() => box(x - 4.5, 58, 9, 4, [0.4, 1.1]));
    }
    layer(() => {
      for (let y = 35; y <= 51; y += 8) seg(9, y, 18, y, 1.4, 1.4, [0.7, 1.3]);
      seg(18, 28, 18, 58, 1.9, 1.9, [0, 0.6]);
    });
    for (const x of [15, 61]) layer(() => ell(x, 11, 3, 2.6, [0.6, 1.4]));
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
return monkey_bars_mono;
},
function(){
const medal_rosette_mono = (() => {
  // 勲章のロゼット 1bit 12fps 48コマ
  const S = 156, K = 2.101, OX = 7.37, OY = 14.65, N = 48;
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
    const sw = Math.sin(ph) * 2;
    for (const s of [-1, 1]) {
      const bx = 34 + s * 13 + sw;
      layer(() => poly([[34 + s * 2, 34], [34 + s * 12, 34], [bx + s * 7, 61], [bx + s * 2, 57], [bx - s * 4, 62]], (lx, ly) => {
        const t = (ly - 34) / 27, m = 34 + s * 7 + (bx - 34 - s * 6) * t;
        const d = (lx - m) * s;
        if (Math.abs(d) < 1.4) return 1;
        if (Math.abs(d) < 2.4) return 0;
        return s < 0 ? (d < 0 ? 0.5 : 0.3) : (d > 0 ? 0.25 : 0.45);
      }));
    }
    const pleats = (R, n, off, tones) => layer(() => ell(34, 27, R + 2, R + 2, (lx, ly) => {
      const a = Math.atan2(ly - 27, lx - 34), d = Math.hypot(lx - 34, ly - 27);
      const u = (((a + off) * n / TAU) % 1 + 1) % 1;
      if (d > R + 1.6 - Math.abs(u - 0.5) * 3.6) return null;
      const light = -Math.cos(a) * 0.1 - Math.sin(a) * 0.15;
      return (u < 0.14 ? 0 : u < 0.5 ? tones[0] : u < 0.8 ? tones[1] : tones[2]) + light;
    }));
    pleats(21, 20, 0, [1, 0.7, 0.4]);
    pleats(15.5, 16, 0.2, [0.6, 0.35, 0.12]);
    layer(() => ell(34, 27, 11.8, 11.8, [0.4, 1.2]), true);
    layer(() => ell(34, 27, 9.2, 9.2, 1));
    const p = [];
    for (let i = 0; i < 10; i++) {
      const t = ph - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 4 : 9;
      p.push([34 + Math.cos(t) * q, 27 + Math.sin(t) * q]);
    }
    layer(() => poly(p, [0, 0.55]), true);
    for (let i = 0; i < 10; i += 2) line(34, 27, p[i][0], p[i][1], 1, 1);
    layer(() => ell(34, 27, 2.6, 2.6, [0.7, 1.4]));
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ph / 2;
      if ((i + Math.floor(f / 6)) % 2) continue;
      layer(() => line(34 + Math.cos(a) * 24, 27 + Math.sin(a) * 24, 34 + Math.cos(a) * 27, 27 + Math.sin(a) * 27, 1, 3));
    }
    const sp = [[22, 17], [48, 34], [45, 15], [21, 39]][Math.floor(f / 12)];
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
return medal_rosette_mono;
},
function(){
const baren_print_mono = (() => {
  // 版画のばれんと版木 1bit 12fps 48コマ
  const S = 156, K = 2.237, OX = 1.94, OY = 4.52, N = 48;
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

  function picture(px, py) {
    const sun = Math.hypot(px - 43, py - 28);
    if (sun < 6) return sun > 4.6 ? 0 : 0.45;
    const m = Math.abs(px - 25);
    if (py > 26 + m * 0.9 && py < 47) return py < 31 + Math.abs((((px % 4) + 4) % 4) - 2) ? 1 : 0;
    if (py >= 47) return (((py + Math.sin(px * 0.8) * 1.6) % 4) + 4) % 4 < 1.8 ? 0 : 1;
    return null;
  }
  function scene(f, ph) {
    const u = (f + 36) % 48;
    const open = u < 24 ? 0 : u < 32 ? (u - 24) / 8 : u < 42 ? 1 : 1 - (u - 42) / 6;
    layer(() => box(6, 27, 56, 35, (lx, ly) => {
      const g = (((ly + Math.sin(lx * 0.2 + Math.floor(ly / 5) * 5) * 1.2) % 5) + 5) % 5;
      return g < 0.8 ? 0 : 0.6 - (lx - 6) / 200;
    }, 2), true);
    layer(() => box(12, 31, 44, 27, (lx, ly) => {
      if (lx > 14 && lx < 54 && ly > 33 && ly < 56) {
        const c = picture(68 - lx, ly - 7);
        if (c !== null) return c < 0.5 ? 0.15 : 0.45;
      }
      return 0.78;
    }));
    const top = lerp(31, 4, open);
    layer(() => box(12, top, 44, 29, (lx, ly) => {
      const x = lx - 12, y = ly - top;
      if (x > 2 && x < 42 && y > 2 && y < 27) {
        const c = picture(12 + x, 22 + y);
        if (c !== null) {
          if (open > 0.15) return c;
          if (u > 8) return 0.8;
        }
      }
      return lx > 52 ? 0.82 : 1;
    }));
    const a = ph * 4, rest = open > 0;
    const bx = rest ? 52 : 34 + Math.cos(a) * 11, by = rest ? 52 : 43 + Math.sin(a) * 7;
    layer(() => ell(bx, by + 2, 10, 8.5, [0, 0.45]), true);
    layer(() => {
      ell(bx, by, 10, 8, (lx, ly) => {
        const k = lx - bx - (ly - by) * (ly - by) * 0.05 * Math.sign(lx - bx);
        const v = 0.95 - (lx - bx) / 25 - (ly - by) / 20;
        return (((k % 3) + 3) % 3) < 0.9 ? v - 0.6 : v;
      });
      seg(bx - 8, by, bx + 8, by, 2.3, 2.3, [0.55, 1.3]);
      line(bx - 4, by - 0.6, bx + 4, by - 0.6, 0, 2);
    });
    if (!rest) layer(() => {
      for (let i = 4; i < 9; i++) dot(34 + Math.cos(a - i * 0.2) * 23, 43 + Math.sin(a - i * 0.2) * 16, 1, i < 7 ? 3 : 2);
    });
    if (open > 0.9) spark(56, 7, f % 4 < 2 ? 4 : 5);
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
return baren_print_mono;
},
function(){
const dragon_treasure_lair_mono = (() => {
  // 竜の財宝の間 1bit 12fps 48コマ
  const S = 156, K = 2.208, OX = 2.93, OY = 2.08, N = 48;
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
    layer(() => box(4, 7, 60, 55, (lx, ly) => {
      const d = Math.hypot((lx - 34) / 1.2, ly - 34);
      const a = Math.floor(lx / 7 + Math.sin(ly * 0.3)), b = Math.floor(ly / 6 + Math.sin(lx * 0.25));
      const n = (((a * 5 + b * 3) % 4) + 4) % 4;
      return (d < 19 ? 0.2 : d < 27 ? 0.1 : 0) + (n === 0 ? 0.1 : 0);
    }, 3));
    for (const [x, w, h] of [[10, 4, 12], [18, 3, 7], [49, 3, 8], [57, 5, 13], [31, 2, 4]]) {
      layer(() => poly([[x - w, 7.5], [x + w, 7.5], [x, 8 + h]], (lx) => (lx < x ? 0.65 : 0.25)));
    }
    const br = Math.sin(ph);
    layer(() => {
      for (const s of [-1, 1]) {
        seg(34 + s * 9, 22 + br, 34 + s * 17, 15 + br, 2.8, 2, [0.5, 1.3]);
        seg(34 + s * 17, 15 + br, 34 + s * 19, 10 + br, 2, 0.7, [0.5, 1.3]);
      }
      const scale = (lx, ly) => {
        const row = Math.floor((ly - br) / 3), x = lx + (row % 2) * 2;
        const u = (((x % 4) + 4) % 4) - 2, v = (((ly - br) % 3) + 3) % 3;
        return Math.abs(v - 2.4 + u * u * 0.35) < 0.55 ? 0.85 : 0.28 - (lx - 34) / 80;
      };
      ell(34, 27 + br, 14, 10, scale);
      poly([[27, 30 + br], [41, 30 + br], [44, 41 + br], [24, 41 + br]], scale);
      ell(34, 39 + br, 11, 6, [0.2, 0.85]);
    }, true);
    for (const s of [-1, 1]) {
      layer(() => ell(34 + s * 4.5, 38 + br, 1.6, 1.1, 0));
      line(34 + s * 2, 30.5 + br, 34 + s * 3, 34 + br, 1, 2);
      const ex = 34 + s * 8, ey = 27 + br;
      layer(() => seg(ex - s * 4.5, ey - 1.5, ex + s * 4.5, ey - 4.5, 1.5, 1.5, 0.75));
      const k = (f + 30) % 48;
      const open = s > 0 ? (k < 16 ? 0 : k < 20 ? (k - 16) / 4 : k < 40 ? 1 : k < 44 ? (44 - k) / 4 : 0) : 0;
      if (open > 0.2) {
        layer(() => {
          ell(ex, ey + 0.5, 4.4, 1 + open * 2.4, 1);
          seg(ex, ey - open + 0.5, ex, ey + open + 0.5, 0.9, 0.9, 0);
        });
      } else {
        path([[ex - 3.5, ey + 0.6], [ex, ey + 2], [ex + 3.5, ey + 0.2]], 1, 2);
      }
    }
    if (f % 16 < 8) { const r = f % 8; for (const s of [-1, 1]) layer(() => ell(34 + s * (6 + r), 37 - r * 0.6, 1 + r * 0.12, 1 + r * 0.12, 0.85)); }
    const pile = (cx, top, w) => layer(() => {
      poly([[cx - w, 61], [cx - w * 0.55, lerp(61, top, 0.7)], [cx, top], [cx + w * 0.6, lerp(61, top, 0.65)], [cx + w, 61]], 0.5);
      for (let j = 0; j * 3 + top + 2 < 61; j++) {
        const y = top + 2 + j * 3, hw = w * clamp((y - top) / (61 - top) * 1.15);
        for (let x = cx - hw + (j % 2) * 2; x <= cx + hw; x += 4.2) {
          layer(() => ell(x, y, 2.4, 1.6, [0.6, 1.35]));
        }
      }
    });
    pile(16, 37, 9);
    pile(52, 34, 9);
    pile(34, 48, 26);
    const gem = (x, y, v) => layer(() => {
      poly([[x - 3, y - 2], [x + 3, y - 2], [x + 4.5, y], [x, y + 4.5], [x - 4.5, y]], v);
      poly([[x - 3, y - 2], [x, y - 2], [x, y + 3], [x - 3, y]], v + 0.35);
      dot(x - 2, y - 1, 1, 2);
    });
    gem(16, 52, 0.1);
    gem(48, 55, 0.3);
    gem(31, 56, 0);
    gem(53, 45, 0.2);
    layer(() => {
      box(22, 49, 8, 4, [0.3, 1.2]);
      seg(26, 49, 26, 45, 1.1, 1.1, 0.9);
      ell(26, 44, 3.2, 2.2, [0.5, 1.4]);
    });
    [[13, 40], [55, 36], [34, 49], [22, 56], [44, 51], [9, 55], [59, 52], [26, 44]].forEach((p, i) => {
      const k = (f + i * 7) % 16;
      if (k < 6) spark(p[0], p[1], [0, 2, 3, 3, 2, 0][k]);
    });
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
return dragon_treasure_lair_mono;
},
function(){
const molkky_pins_mono = (() => {
  // モルック 1bit 12fps 48コマ
  const S = 156, K = 2.101, OX = 6.57, OY = 2.53, N = 48;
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

  function pin(x, y, h, color, a) {
    xf(a, x + (a < 0 ? -4 : 4), y);
    layer(() => {
      poly([[x - 4.5, y - h], [x + 4.5, y - h + 5], [x + 4.5, y], [x - 4.5, y]], (lx) => 1.15 - (lx - x + 4.5) / 11);
      ell(x, y, 4.5, 1.8, 0.45);
    });
    layer(() => poly([[x - 4.5, y - h], [x - 2, y - h - 1], [x + 4.5, y - h + 4], [x + 4.5, y - h + 6], [x + 2, y - h + 6], [x - 4.5, y - h + 1]], 1));
    line(x - 2.6, y - h + 0.8, x + 2.6, y - h + 4.6, 0, 1);
    layer(() => seg(x - 4, y - h + 8.5, x + 4, y - h + 10.5, 1.6, 1.6, color));
    line(x - 2, y - 6, x - 2, y - 3, 0, 2);
    line(x + 1.5, y - 10, x + 1.5, y - 8, 0, 2);
    xf();
  }
  function scene(f, ph) {
    const u = (f + 6) % 48;
    const fall = u < 14 ? 0 : u < 24 ? Math.pow((u - 14) / 10, 1.6) : u < 36 ? 1 : u < 46 ? 1 - (u - 36) / 10 : 0;
    layer(() => ell(36, 55, 27, 7, [0.25, 0.65]));
    for (let i = 0; i < 18; i++) {
      const x = 12 + (i * 19) % 49, y = 52 + (i * 5) % 8;
      line(x, y, x + 0.6, y - 1.6, i % 2 ? 0 : 1, 1);
    }
    pin(27, 46, 24, 0, -fall * 0.55);
    pin(38, 45, 25, 0.5, fall * 0.12);
    pin(46, 47, 23, 0, fall * 0.95);
    pin(22, 55, 23, 0.5, -fall * 0.15);
    pin(33, 56, 22, 0, fall * 0.35);
    pin(43, 57, 22, 0.5, fall * 1.05);
    let sx, sy, sa;
    if (u < 14) { const t = u / 14; sx = lerp(11, 24, t); sy = lerp(20, 40, t) - Math.sin(t * Math.PI) * 8; sa = t * 5; }
    else if (u < 36) { const t = clamp((u - 14) / 10); sx = lerp(24, 13, t); sy = lerp(40, 57, t) - Math.sin(t * Math.PI) * 8; sa = 5 - t * 5 + 0.1; }
    else { const t = (u - 36) / 12; sx = lerp(13, 11, t); sy = lerp(57, 20, t); sa = 0.1 - t * 0.1; }
    xf(sa, sx, sy);
    layer(() => seg(sx - 6, sy, sx + 6, sy, 3.3, 3.3, [0, 0.85]), true);
    layer(() => ell(sx - 7, sy, 2.2, 3.1, 1));
    dot(sx - 7, sy, 0, 2);
    xf();
    if (u < 13 && u > 2) for (let i = 0; i < 3; i++) layer(() => line(sx - 8 - i, sy - 8 + i * 4, sx - 5, sy - 6 + i * 4, 1, 2));
    if (u >= 13 && u < 20) {
      const r = u - 12;
      spark(25, 36, Math.max(2, 8 - r));
      for (let i = 0; i < 7; i++) layer(() => dot(30 + Math.cos(i * 0.9 + 3) * r * 2.4, 34 + Math.sin(i * 0.9 + 3) * r * 2, 1, 3));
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
return molkky_pins_mono;
},
function(){
const flame_jet_floor_mono = (() => {
  // 火柱の噴き出し床 1bit 12fps 48コマ
  const S = 156, K = 2.153, OX = 4.8, OY = 5.63, N = 48;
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

  function flame(x, y, h, f, s) {
    if (h < 2) return;
    // 左右に舌を持つ炎の形を、白→網点→白の三重にする
    const shapeOf = (w, hh, v, off) => {
      const sway = k => Math.sin(f * TAU / 8 + k + off) * 1.3;
      poly([[x - w * 0.8, y], [x - w, y - hh * 0.22], [x - w * 1.15 + sway(1), y - hh * 0.55], [x - w * 0.45, y - hh * 0.4],
        [x - w * 0.6 + sway(2), y - hh * 0.74], [x - w * 0.15, y - hh * 0.66], [x + sway(3), y - hh],
        [x + w * 0.3, y - hh * 0.6], [x + w * 0.9 + sway(4), y - hh * 0.72], [x + w * 0.65, y - hh * 0.42],
        [x + w * 1.1 + sway(5), y - hh * 0.46], [x + w, y - hh * 0.18], [x + w * 0.8, y]], v);
      ell(x, y, w * 0.82, w * 0.42, v);
    };
    layer(() => {
      shapeOf(7.8, h, 1, s);
      shapeOf(5.6, h * 0.74, 0.3, s + 2);
      shapeOf(3.2, h * 0.46, 1, s + 4);
    });
  }
  function scene(f, ph) {
    layer(() => {
      poly([[10, 39], [58, 39], [65, 55], [3, 55]], (lx, ly) => 0.55 - (ly - 39) / 60 - (lx - 34) / 200);
      poly([[3, 55], [65, 55], [65, 61], [3, 61]], (lx) => ((((lx - 3) % 15) + 15) % 15 < 1 ? 0 : 0.2));
      line(4, 55, 64, 55, 1, 2);
      line(24, 40, 21, 54, 0, 2);
      line(45, 40, 49, 54, 0, 2);
      line(8, 46, 14, 45, 0, 1);
      line(56, 44, 60, 46, 0, 1);
    });
    [[15, 48], [34, 48], [53, 48]].forEach(([x, y], i) => {
      const u = (f - i * 16 + 60) % 48;
      const k = u < 6 ? u / 6 : u < 22 ? 1 : u < 30 ? 1 - (u - 22) / 8 : 0;
      layer(() => ell(x, y, 9, 4.5, [0.3, 1.1]), true);
      layer(() => ell(x, y, 7, 3.2, k > 0.3 ? 1 : u > 28 && u < 40 ? 0.3 : 0));
      flame(x, y, k * (36 + Math.sin(f * TAU / 4 + i) * 2), f, i * 3);
      if (k > 0.3) for (let j = 0; j < 4; j++) {
        const t = ((f * 3 + j * 11 + i * 5) % 24) / 24;
        layer(() => dot(x + Math.sin(j * 2.3 + t * 6) * 8, y - 8 - t * 34 * k, 1, t < 0.5 ? 3 : 2));
      }
      if (u >= 26 && u < 44) {
        const t = (u - 26) / 18;
        for (let j = 0; j < 3; j++) {
          layer(() => ell(x + Math.sin(t * 7 + j * 2) * 3 + (j - 1) * 4, y - 6 - t * 24 - j * 4, 2.6 - t * 1.4, 2.2 - t * 1.2, 0.55));
        }
      }
    });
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
return flame_jet_floor_mono;
},
function(){
const musical_saw_mono = (() => {
  // ミュージックソー 1bit 12fps 48コマ
  const S = 156, K = 2.237, OX = 2.8, OY = 1.94, N = 48;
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
    const bend = Math.cos(ph) * 2.5 + 2.5, vib = Math.sin(f * Math.PI / 1.5) * 0.7;
    const cx = y => 33 + Math.sin((47 - y) / 41 * TAU) * bend + vib * Math.sin((47 - y) / 41 * Math.PI);
    const wd = y => 4.5 + (y - 6) / 41 * 6.5;
    layer(() => shape(15, 6, 52, 47, (lx, ly) => {
      const m = cx(ly), w = wd(ly), d = lx - m;
      const tooth = (((ly % 3.2) + 3.2) % 3.2) * 0.85;
      if (d < -w || d > w + tooth) return null;
      if (d > w - 1) return 0.55;
      const s = (d + w) / (2 * w), slope = cx(ly - 2) - cx(ly + 2);
      return Math.abs(s - 0.4) < 0.1 ? 1.2 : 0.8 - slope * 0.1 + (s < 0.2 ? 0.2 : s > 0.75 ? -0.3 : 0);
    }));
    layer(() => poly([[24, 45], [44, 45], [46, 49], [51, 52], [51, 59], [46, 62], [31, 62], [27, 56], [23, 52]], (lx, ly) => {
      const g = (((ly + Math.sin(lx * 0.3) * 1.5) % 3.6) + 3.6) % 3.6;
      return g < 0.8 ? 0 : 0.62 - (lx - 24) / 90 - (ly - 45) / 60;
    }), true);
    layer(() => ell(39, 55.5, 6.5, 3.2, 0));
    for (const x of [28, 34, 40]) layer(() => ell(x, 48, 1.8, 1.8, [0.6, 1.4]));
    const bx = Math.sin(ph * 2) * 6;
    layer(() => seg(13 + bx, 38, 55 + bx, 30, 0.9, 0.9, 1));
    layer(() => {
      let px = 13 + bx, py = 37;
      for (let i = 1; i <= 14; i++) {
        const u = i / 14, x = 13 + bx + 42 * u, y = lerp(37, 29, u) - Math.sin(u * Math.PI) * 5;
        seg(px, py, x, y, 1.2, 1.2, 0.25);
        px = x; py = y;
      }
      box(10 + bx, 35, 5, 6, [0, 0.5]);
      dot(12.5 + bx, 37.5, 1, 2);
    });
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const r = ((f + i * 16) % 48) / 48;
        const ox = 34 + s * (16 + r * 12), y0 = 15 + i;
        const p = [];
        for (let k = -5; k <= 5; k++) p.push([ox + Math.sin(k * 0.9 + ph * 4) * 1.6, y0 + k]);
        layer(() => path(p, r < 0.6 ? 1 : 0.65, r < 0.6 ? 3 : 2));
      }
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
return musical_saw_mono;
},
function(){
const windup_submarine_mono = (() => {
  // ぜんまい潜水艦 1bit 12fps 48コマ
  const S = 156, K = 2.208, OX = 1.23, OY = 7.17, N = 48;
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
    const b = Math.sin(ph) * 2;
    const sp = f * Math.PI / 6;
    layer(() => {
      for (const s of [0, Math.PI]) {
        const c = Math.cos(sp + s);
        layer(() => ell(55, 38 + b + c * 7, 3.4, Math.max(1.8, Math.abs(c) * 7), [0.05, 0.75]), true);
      }
    });
    layer(() => seg(48, 38 + b, 55, 38 + b, 2.2, 2.2, [0.2, 1.1]));
    layer(() => ell(55, 38 + b, 2.6, 2.6, [0.4, 1.4]));
    const kw = Math.cos(ph * 3);
    layer(() => seg(41, 25 + b, 41, 15 + b, 1.8, 1.8, [0.2, 1.1]));
    layer(() => seg(41 - kw * 6, 14 + b, 41 + kw * 6, 14 + b, 1.6, 1.6, [0.2, 1]));
    for (const s of [-1, 1]) {
      const x = 41 + s * kw * 7, rx = 1.6 + Math.abs(kw) * 4.4;
      layer(() => ell(x, 11 + b, rx, 5, (lx, ly) => {
        const d = Math.hypot((lx - x) / rx, (ly - 11 - b) / 5);
        if (rx > 3 && d < 0.42) return null;
        return 0.85 - (lx - x) / rx * 0.3 - (ly - 11 - b) / 10;
      }), true);
    }
    layer(() => {
      seg(20, 25 + b, 20, 14 + b, 1.8, 1.8, [0.3, 1.1]);
      seg(20, 14 + b, 15, 14 + b, 2.3, 2.3, [0.3, 1.1]);
      dot(14, 14 + b, 0, 3);
    });
    layer(() => box(17, 19 + b, 17, 11, [0.45, 1.2]));
    layer(() => box(15, 17 + b, 21, 4, [0.05, 0.6]));
    layer(() => ell(30, 39 + b, 24, 15, [0.3, 1.35]));
    layer(() => ell(30, 39 + b, 24, 15, (lx, ly) => {
      if (ly < 45 + b) return null;
      return ly < 46.6 + b ? 1 : 0.5 - (lx - 6) / 90 - (ly - 46 - b) / 20;
    }));
    for (let x = 12; x <= 48; x += 6) dot(x, 29 + b + Math.pow((x - 30) / 14, 2) * 2, 0, 2);
    layer(() => ell(20, 37 + b, 9, 9, [0.2, 1.2]));
    for (let i = 0; i < 6; i++) dot(20 + Math.cos(i * TAU / 6) * 7.5, 37 + b + Math.sin(i * TAU / 6) * 7.5, 0, 2);
    layer(() => ell(20, 37 + b, 5.8, 5.8, [0, 0.55]), true);
    line(17, 36.5 + b, 19.5, 34 + b, 1, 3);
    layer(() => ell(38, 38 + b, 4.6, 4.6, [0.2, 1.2]));
    layer(() => ell(38, 38 + b, 2.7, 2.7, [0, 0.4]));
    dot(37, 37 + b, 1, 2);
    for (let i = 0; i < 7; i++) {
      const u = ((f * 2 + i * 14) % 48) / 48;
      const x = 55 + u * 6 + Math.sin(u * 9 + i) * 2, y = 30 + b - u * 24 + (i % 3) * 2;
      const r = i % 3 === 0 ? 2.6 : 1.7;
      layer(() => {
        ell(x, y, r, r, 1);
        if (r > 2) ell(x + 0.4, y + 0.4, 1, 1, 0.5);
      });
    }
    for (let i = 0; i < 3; i++) {
      const x = 8 + i * 18 + Math.sin(ph + i) * 2;
      const p = [];
      for (let k = 0; k < 9; k++) p.push([x + k, 59.5 + Math.sin(k * 0.8 + ph * 2)]);
      layer(() => path(p, 1, 3));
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
return windup_submarine_mono;
},
function(){
const racing_wheel_controller_mono = (() => {
  // ハンドル型コントローラー 1bit 12fps 48コマ
  const S = 156, K = 2.101, OX = 9.8, OY = 8.99, N = 48;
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
    const a = Math.sin(ph) * 0.95;
    layer(() => poly([[14, 40], [40, 40], [47, 52], [7, 52]], [0, 0.55]), true);
    layer(() => box(7, 50, 41, 7, [0, 0.35]), true);
    for (let i = 0; i < 3; i++) {
      const press = Math.sin(ph * 2 + i * 2) > 0.6 ? 1 : 0;
      layer(() => {
        box(12 + i * 11, 57.5 + press, 8, 6 - press, [0.45, 1.2]);
        line(13.5 + i * 11, 60 + press, 18.5 + i * 11, 60 + press, 0, 2);
      });
    }
    const gx = 57 + Math.sin(ph * 2) * 2;
    layer(() => box(49, 46, 15, 12, [0, 0.55]), true);
    layer(() => ell(56, 49, 4.2, 2.6, 0.1), true);
    layer(() => seg(56, 49, gx, 34, 1.8, 1.8, [0.3, 1.2]));
    layer(() => ell(gx, 32, 4.8, 4.8, [0.05, 0.6]), true);
    layer(() => ell(gx - 1.8, 30.4, 1.2, 1.2, 1));
    const cx = 28, cy = 27;
    xf(a, cx, cy);
    layer(() => ell(cx, cy, 23, 23, (lx, ly) => {
      const d = Math.hypot(lx - cx, ly - cy);
      if (d < 15.5) return null;
      if (d > 21.2 && d < 22 && lx < cx && ly < cy) return 0.8;
      return 0.12 - (lx - cx) / 110 - (ly - cy) / 100;
    }), true);
    for (let i = 0; i < 28; i++) {
      const t = i * TAU / 28;
      line(cx + Math.cos(t) * 17.2, cy + Math.sin(t) * 17.2, cx + Math.cos(t + 0.09) * 17.2, cy + Math.sin(t + 0.09) * 17.2, 1, 2);
    }
    layer(() => seg(cx, cy - 22, cx, cy - 16.5, 2.6, 2.6, 1));
    layer(() => {
      seg(cx - 17, cy - 1, cx - 6, cy + 1, 3, 3.6, [0.35, 1.2]);
      seg(cx + 17, cy - 1, cx + 6, cy + 1, 3, 3.6, [0.35, 1.2]);
      seg(cx, cy + 17, cx, cy + 6, 3, 3.6, [0.35, 1.2]);
    });
    layer(() => ell(cx, cy, 9, 8, [0, 0.6]), true);
    layer(() => ell(cx, cy, 4, 3.5, [0.3, 1.2]));
    layer(() => ell(cx - 12, cy + 1, 1.9, 1.9, 0.1));
    layer(() => ell(cx + 12, cy + 1, 1.9, 1.9, 1));
    xf();
    const k = Math.floor(f / 4) % 4;
    for (let i = 0; i < 4; i++) {
      const x = 14.5 + i * 8;
      layer(() => ell(x, 53.5, 2, 2, i <= k ? 1 : 0));
    }
    if (Math.abs(a) > 0.7) {
      const s = a > 0 ? 1 : -1, p = [];
      for (let i = -3; i <= 3; i++) p.push([cx + s * (26 - i * i * 0.2), cy - 8 + i * 2]);
      layer(() => path(p, 1, 3));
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
return racing_wheel_controller_mono;
}
]);
