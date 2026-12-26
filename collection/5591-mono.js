window.pixelBatch("5591-mono",[
function(){
const incline_cart_mono = (() => {
  // 斜面の台車実験 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 33) % N;
    const x0 = 9, y0 = 23, x1 = 58, y1 = 52;
    const len = Math.hypot(x1 - x0, y1 - y0), c = (x1 - x0) / len, s = (y1 - y0) / len;
    const at = (d, h) => [x0 + c * d + s * h, y0 + s * d - c * h];
    // 支えと床
    poly([[11, 27], [21, 33], [21, 58], [11, 58]], lr(0.65, 0.3));
    line(13, 30, 19, 56, "K", 1.6); line(19, 35, 13, 56, "K", 1.6);
    rect(8, 57, 53, 5, tb(0.9, 0.2));
    // 斜面
    poly([at(-1, 0), at(len + 1, 0), at(len + 1, -7), at(-1, -7)], 0.86);
    const l = (a, b, w, col) => line(a[0], a[1], b[0], b[1], col || "K", w);
    l(at(0, -1.4), at(len, -1.4), 2.4, "W");
    l(at(0, -5.8), at(len, -5.8), 1.2);
    const u = clamp(t / 36, 0, 1);
    const dist = 9 + u * u * (len - 19);
    // 記録の点
    for (let k = 0; k <= 5; k++) {
      const uk = k / 6;
      if (t >= uk * 36) {
        const q = at(9 + uk * uk * (len - 19), -3.4);
        ell(q[0], q[1], 1.5, 1.5, "K", 1.8);
        ell(q[0] - 0.4, q[1] - 0.4, 0.4, 0.4, "W", 0);
      }
    }
    // 台車
    const fade = t >= 44;
    const d = fade ? 9 : dist;
    if (!fade || t % 2 === 0) {
      poly([at(d - 9, 4), at(d + 9, 4), at(d + 9, 11), at(d - 9, 11)], 0.22);
      poly([at(d - 6, 11), at(d + 2, 11), at(d + 1, 15), at(d - 5, 15)], 0.9);
      l(at(d - 7.5, 8.8), at(d + 7.5, 8.8), 2.2, "W");
      for (const w of [-6, 6]) {
        const q = at(d + w, 3.5);
        ell(q[0], q[1], 3.6, 3.6, "K");
        ell(q[0], q[1], 1.7, 1.7, "W", 0);
        const a = d / 3.6;
        line(q[0], q[1], q[0] + Math.cos(a) * 1.7, q[1] + Math.sin(a) * 1.7, "K", 1.4);
        ell(q[0] + Math.cos(a) * 2.7, q[1] + Math.sin(a) * 2.7, 0.5, 0.5, "W", 0);
      }
      if (t > 14 && t < 44) {
        for (let k = 0; k < 3; k++) {
          const n = 3 + u * 6 - k, a = at(d - 11, 6 + k * 3), b = at(d - 11 - n, 6 + k * 3);
          if (d - 11 - n > -1) l(a, b, 1.8);
        }
      }
    }
    if (t >= 36 && t < 42) { const q = at(len - 2, 9); spark(Math.min(58, q[0]), q[1], 4 - ((t - 36) >> 1)); }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return incline_cart_mono;
},
function(){
const vyshyvanka_shirt_mono = (() => {
  // 刺繍シャツのヴィシヴァンカ 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const p = f / N, sway = Math.sin(p * TAU * 2);
    const t = (f + 36) % N;
    // 袖と身頃
    poly([[21, 12], [11, 20], [5, 49], [15, 52], [23, 29]], lr(1.2, 0.82));
    poly([[47, 12], [57, 20], [63, 49], [53, 52], [45, 29]], lr(1.0, 0.68));
    poly([[21, 11], [28, 8], [40, 8], [47, 11], [46, 30], [49, 61], [19, 61], [22, 30]], u => (u < 0.2 ? 1.2 : u > 0.82 ? 0.8 : 1.02));
    for (const x of [26, 42]) line(x, 47, x + (x < 34 ? -2 : 2), 53, "K", 1.1);
    line(23, 31, 25, 36, "K", 1.1); line(45, 31, 43, 36, "K", 1.1);
    poly([[28, 7], [40, 7], [37, 12], [31, 12]], 0.3, 1.8);
    // 刺繍(下の段から順に浮かぶ)
    const stitch = (x, y, red) => {
      if (!(t >= 38 || y >= 60 - t * 1.6)) return;
      const fresh = t < 38 && y < 60 - t * 1.6 + 3;
      const a = Math.round(X(x)), b = Math.round(X(y));
      for (let j = -1; j <= 0; j++) for (let i = -1; i <= 0; i++) {
        if (red && !fresh && i === 0 && j === -1) continue;
        dot1(a + i, b + j, fresh && (i + j) % 2 ? "W" : "K");
      }
    };
    const block = (ox, oy, rows) => {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") stitch(ox + i, oy + j, row[i] === "r");
      });
    };
    const motif = ["..r.r..", ".rkrkr.", "rk.r.kr", ".rrkrr.", "rk.r.kr", ".rkrkr.", "..r.r.."];
    for (let y = 13; y < 41; y++) { stitch(30, y, true); stitch(38, y, true); }
    for (let k = 0; k < 4; k++) block(31, 13 + k * 7, motif);
    for (let x = 25; x <= 43; x++) { if (x > 29 && x < 39) continue; stitch(x, 11 + (x % 2), true); stitch(x, 13 - (x % 2), false); }
    for (let x = 21; x <= 47; x++) {
      stitch(x, 53.5, false); stitch(x, 59.5, false);
      const k = x % 6;
      stitch(x, 55 + (k < 4 ? k : 6 - k), false);
      stitch(x, 58 - (k < 4 ? k : 6 - k), true);
    }
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const cx = 34 + side * (19 + k * 1.3), cy = 23 + k * 6;
        block(Math.round(cx - 3), cy - 3, ["...r...", "..rkr..", ".rk.kr.", "..rkr..", "...r..."]);
      }
      for (let i = -4; i <= 4; i++) {
        const x = 34 + side * 25 + i, y = 45 + Math.round(side * i * -0.3);
        stitch(x, y, true); stitch(x, y + 3, false); stitch(x, y + 1 + (i & 1), true);
      }
    }
    // 結び紐と房
    for (const side of [-1, 1]) {
      const ex = 34 + side * 6 + sway * 2.5, ey = 27 + side * 2;
      curve([[34, 13], [34 + side * 3 + sway, 20], [ex, ey]], "K", 3.6);
      poly([[ex - 1, ey], [ex + 1, ey], [ex + 3 + sway * 0.5, ey + 7], [ex - 3 + sway * 0.5, ey + 7]], 0.15);
      for (let k = -1; k <= 1; k++) line(ex + k * 0.4, ey + 2.5, ex + k * 1.7 + sway * 0.5, ey + 6.4, "W", 1.1);
      ell(ex, ey + 0.5, 1.1, 1.1, "W", 1.6);
    }
    if (t >= 38 && t < 46) { spark(10, 10, 3); spark(58, 57, 2.4); }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return vyshyvanka_shirt_mono;
},
function(){
const overheat_gauge_mono = (() => {
  // 武器の過熱ゲージ 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 20) % N;
    const rise = ease(0, 26, t), cool = ease(34, 47, t);
    const level = clamp(0.12 + rise * 0.88 - cool * 0.88, 0.12, 1);
    const hot = t >= 24 && t < 37;
    const shake = hot ? (f % 2 ? 1 : 0) : 0;
    const x = 24 + shake;
    const steel = u => (u < 0.12 ? 0.35 : u < 0.3 ? 1.15 : u < 0.55 ? 0.8 : u < 0.8 ? 0.5 : 0.25);
    // 銃身
    part(() => { rect(x - 7, 6, 15, 8, steel); rect(x - 9, 5, 19, 3, steel); });
    rect(x - 9, 13, 19, 40, steel);
    rect(x - 11, 52, 23, 5, steel);
    rect(x - 8, 57, 17, 6, steel);
    ell(x, 6, 4, 1.3, "K", 0);
    // 目盛り窓
    rect(x - 5, 15, 11, 36, "K", 2);
    const blue = t >= 37;
    const top = Math.round(50 - level * 34);
    const fill = (u, v, a, b) => {
      const h = (50 - ((b - 77.5) / Z + 33.5)) / 34;
      if (hot && f % 4 < 2) return 1.2;
      if (blue) return b % 4 < 2 ? 1.2 : 0.25;
      return h > 0.72 ? 0.2 : h > 0.45 ? 0.5 : 0.85;
    };
    rect(x - 4, top, 9, 50 - top, fill, 0);
    line(x - 4.2, top, x + 4.2, top, "W", 2.6);
    line(x - 2.6, top + 2, x - 2.6, 49, "W", 1.6);
    for (let y = 18; y <= 46; y += 5) line(x + 2.6, y, x + 5, y, "W", 1.6);
    for (const y of [16, 54]) { ell(x - 7, y, 0.8, 0.8, "K", 1); ell(x + 7, y, 0.8, 0.8, "K", 1); }
    // 右側の印
    const blink = hot && f % 6 < 4;
    rect(42, 38, 20, 22, tb(0.9, 0.4));
    rect(44, 40, 16, 18, blink ? "W" : "K", 1.6);
    poly([[52, 42], [55, 47], [57, 46], [58, 52], [56, 56], [48, 56], [46, 52], [47, 47], [49, 49]], blink ? "K" : blue ? 0.3 : 0.45, 0);
    poly([[52, 47], [55, 52], [54, 55], [50, 55], [49, 52]], blink ? "W" : blue ? 0.6 : 0.8, 0);
    poly([[52, 51], [53, 54], [52, 55], [51, 54]], blink ? "K" : "W", 0);
    // 煙
    const smoke = ease(24, 30, t) - ease(40, 46, t);
    if (smoke > 0.1) {
      for (let k = 0; k < 4; k++) {
        const u = ((f + k * 6) % 24) / 24;
        const sx = 50 + Math.sin(u * TAU + k) * 3 + u * 4, sy = 34 - u * 24;
        const r = (1.5 + u * 4) * smoke;
        ell(sx, sy, r, r * 0.85, u < 0.5 ? ball(0.2, 0.85) : ball(0.6, 1.25));
      }
      for (const q of [[9, 12], [38, 9], [10, 27]]) if ((f + q[0]) % 8 < 4) spark(q[0], q[1], 3);
    } else {
      for (let k = 0; k < 3; k++) {
        const q = k * Math.PI / 3 + Math.PI / 2, dx = Math.cos(q) * 7, dy = Math.sin(q) * 7;
        if (k === 0 || blue) glint(52 - dx, 27 - dy, 52 + dx, 27 + dy, 1.8);
        else glint(52 - 6, 27, 52 + 6, 27, 1.8);
      }
      ell(52, 27, 2.6, 2.6, ball(0.6, 1.2));
      if (blue) spark(12, 12, 3);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return overheat_gauge_mono;
},
function(){
const retiarius_net_mono = (() => {
  // 闘士の重り付き投網 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const p = f / N;
    const open = 0.5 + 0.5 * Math.cos(p * TAU);
    const spin = p * TAU + Math.sin(p * TAU) * 1.2;
    const R = 10 + open * 16, cx = 34, cy = 33 + (1 - open) * 2;
    const tw = (1 - open) * 2.4;
    const at = (k, u) => {
      const a = k / 10 * TAU + spin + tw * u;
      const sag = 1 + (1 - open) * 0.12 * Math.sin(u * Math.PI * 3 + k);
      return [cx + Math.cos(a) * R * u * sag, cy + Math.sin(a) * R * u * (0.62 + (1 - open) * 0.28) * sag];
    };
    const strands = [];
    for (let ring = 1; ring <= 4; ring++) {
      const u = ring / 4;
      for (let k = 0; k < 10; k++) strands.push([at(k, u), at(k + 0.5, u * 0.92), at(k + 1, u)]);
    }
    for (let k = 0; k < 10; k++) strands.push([at(k, 0), at(k, 0.25), at(k, 0.5), at(k, 0.75), at(k, 1)]);
    const hand = [57, 57];
    const mid = [cx + 14 + Math.sin(p * TAU * 2) * 4, cy + 18];
    strands.push([[cx, cy], mid, hand]);
    for (const s of strands) curve(s, "K", 3.8);
    for (const s of strands) curve(s, "W", 1.3);
    ell(cx, cy, 2.2, 2.2, ball(0.5, 1.2));
    const balls = [];
    for (let k = 0; k < 10; k++) balls.push(at(k, 1));
    balls.sort((a, b) => a[1] - b[1]);
    for (const b of balls) {
      ell(b[0], b[1], 2.6, 2.6, ball(-0.1, 0.8));
      ell(b[0] - 0.9, b[1] - 0.9, 0.6, 0.6, "W", 0);
    }
    ell(hand[0], hand[1], 3.8, 3.8, ball(0.4, 1.15));
    ell(hand[0], hand[1], 1.2, 1.2, "K", 0);
    if (open > 0.6) {
      for (let k = 0; k < 3; k++) {
        const pts = [];
        for (let i = 0; i < 9; i++) {
          const a = spin * 1.5 + k * TAU / 3 + i * 0.05;
          pts.push([cx + Math.cos(a) * 29, cy + Math.sin(a) * 22]);
        }
        curve(pts, "K", 2);
      }
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return retiarius_net_mono;
},
function(){
const capillary_net_mono = (() => {
  // 網目の毛細血管 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    // 赤側は濃く、青側は明るい網点
    const tone = (u, v, x, y) => {
      const g = clamp(((x - 77.5) / Z + 33.5 - 14) / 40, 0, 1);
      return 0.08 + g * 0.8;
    };
    const beat = Math.sin(f / N * TAU * 4) > 0.6 ? 0.3 : 0;
    const routes = [
      [[9, 33], [15, 32], [20, 22], [27, 15], [35, 13], [44, 17], [50, 26], [53, 33], [59, 33]],
      [[9, 33], [15, 32], [21, 33], [27, 29], [34, 32], [42, 36], [49, 33], [53, 33], [59, 33]],
      [[9, 33], [15, 32], [19, 44], [26, 51], [35, 53], [44, 48], [50, 41], [53, 33], [59, 33]]
    ];
    const twigs = [
      [[20, 22], [15, 15], [11, 12]], [[27, 15], [25, 8], [19, 6]], [[35, 13], [40, 7], [47, 6]], [[50, 26], [54, 19], [57, 14]],
      [[19, 44], [14, 49], [11, 54]], [[26, 51], [24, 57], [19, 60]], [[44, 48], [47, 56], [54, 60]], [[50, 41], [54, 46], [57, 52]],
      [[20, 22], [27, 29]], [[35, 13], [37, 23], [34, 32]], [[36, 43], [35, 53]], [[42, 36], [44, 48]], [[27, 29], [26, 40], [19, 44]]
    ];
    part(() => {
      for (const tw of twigs) path(tw, 0.9, 0.55, tone);
      for (const r of routes) {
        for (let i = 0; i < r.length - 1; i++) {
          const w = k => (k === 0 || k === r.length - 1 ? 3.2 : k === 1 || k === r.length - 2 ? 2.4 + beat : 1.4);
          seg(r[i][0], r[i][1], r[i + 1][0], r[i + 1][1], w(i), w(i + 1), tone, 0);
        }
      }
    });
    const along = (r, u) => {
      const n = r.length - 1, i = Math.min(n - 1, Math.floor(u * n)), v = u * n - i;
      return [r[i][0] + (r[i + 1][0] - r[i][0]) * v, r[i][1] + (r[i + 1][1] - r[i][1]) * v];
    };
    routes.forEach((r, j) => {
      for (let k = 0; k < 3; k++) {
        const u = (f / N + k / 3 + j * 0.11) % 1;
        const q = along(r, u), g = clamp((q[0] - 14) / 40, 0, 1);
        ell(q[0], q[1], 2.3, 2.3, g < 0.33 ? "W" : g < 0.66 ? ball(0.35, 1) : ball(0, 0.5), 2.6);
        ell(q[0] - 0.8, q[1] - 0.8, 0.55, 0.55, "W", 0);
      }
    });
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return capillary_net_mono;
},
function(){
const crokinole_mono = (() => {
  // 指ではじくクロキノール盤 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 6) % N;
    const cx = 34, cy = 34, k = 0.74;
    const E = (rx, tone, dy, o) => ell(cx, cy + (dy || 0), rx, rx * k, tone, o);
    E(28, tb(0.4, 0.05), 5);
    E(28, lr(0.6, 0.2), 0);
    E(25, "K", 0, 0);
    E(23.5, lr(0.95, 0.68), 0, 0);
    E(19, "K", 0, 0); E(17.8, "W", 0, 0);
    E(14, "K", 0, 0); E(12.8, lr(1.05, 0.8), 0, 0);
    curve([[17.5, 32], [20, 27.5], [25, 24]], "K", 1.1);
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI / 2 + Math.PI / 4;
      line(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19 * k, cx + Math.cos(a) * 23, cy + Math.sin(a) * 23 * k, "K", 1.8);
    }
    E(4.5, "K", 0, 0);
    // 円盤の軌道
    let dx, dy, sink = 0;
    if (t < 8) { dx = 21; dy = 52; }
    else if (t < 15) { const u = (t - 8) / 7; dx = 21 + u * 6; dy = 52 - u * 12; }
    else if (t < 24) { const u = ease(15, 24, t) * 0.5 + (t - 15) / 18; dx = 27 + u * 11; dy = 40 - u * 7; }
    else if (t < 30) { const u = (t - 24) / 6; dx = 38 - u * 4; dy = 33 + u; }
    else { dx = 34; dy = 34; sink = ease(30, 34, t); }
    if (t >= 42) { dx = 21; dy = 52; sink = 0; }
    const disk = () => {
      if (sink < 0.95) {
        const s = 1 - sink * 0.35;
        ell(dx, dy + 2 + sink, 4.6 * s, 3.2 * s, "K");
        ell(dx, dy + sink, 4.6 * s, 3.2 * s, 0.22);
        ell(dx, dy + sink, 2.6 * s, 1.7 * s, "W", 0);
        ell(dx, dy + sink, 1.4 * s, 0.9 * s, "K", 0);
      } else {
        ell(34, 35, 3, 1.8, 0.25, 0);
      }
    };
    const peg = i => {
      const a = i / 8 * TAU + TAU / 16;
      let x = cx + Math.cos(a) * 10.5;
      const y = cy + Math.sin(a) * 10.5 * k;
      if (i === 0 && t >= 22 && t < 28) x += t % 2 ? 1 : -1;
      seg(x, y - 2, x, y, 1.1, 1.1, 0.6, 2);
      ell(x, y - 2.5, 1.7, 1.4, "W", 2);
    };
    for (let i = 4; i < 8; i++) peg(i);
    disk();
    for (let i = 0; i < 4; i++) peg(i);
    if (t >= 30) disk();
    // ほかの円盤
    for (const q of [[18, 29], [50, 41]]) {
      ell(q[0], q[1] + 2, 4, 2.8, 0.2);
      ell(q[0], q[1], 4, 2.8, ball(0.6, 1.25));
      ell(q[0], q[1], 1.7, 1, "K", 0);
    }
    // 指
    if (t < 11 || t >= 42) {
      const flick = t >= 8 && t < 11;
      const hx = 12 + (flick ? 3 : 0), hy = 58 - (flick ? 2 : 0);
      ell(11, 57, 5.5, 4.5, ball(0.5, 1.2));
      path([[hx - 2, hy + 2], [hx + 5, hy + 3], [17, 58]], 2.2, 1.6, tube(0.55, 1.2));
      path([[hx, hy], [hx + 4, hy - 4], [flick ? 21 : 17, flick ? 52 : 55]], 2.4, 1.8, tube(0.6, 1.25));
    }
    if (t >= 11 && t < 15) for (let i = 0; i < 3; i++) glint(dx - 5 - i * 2, dy + 3 + i * 3, dx - 8 - i * 2, dy + 8 + i * 3, 1.4);
    if (t >= 22 && t < 26) spark(44, 33, 4 - (t - 22 >> 1));
    if (t >= 32 && t < 41) {
      spark(34, 23, t < 36 ? 4 : 2.6);
      spark(23, 30, 2); spark(46, 29, 2);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crokinole_mono;
},
function(){
const barber_chair_mono = (() => {
  // 理髪店の昇降椅子 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 22) % N;
    const rise = Math.round((ease(2, 16, t) - ease(34, 46, t)) * 5);
    const rec = (ease(17, 25, t) - ease(27, 34, t)) * 0.6;
    const pump = t >= 2 && t < 16 && t % 6 < 3;
    const sy = 40 - rise;
    const chrome = u => (u < 0.18 ? 0.55 : u < 0.4 ? 1.25 : u < 0.62 ? 0.8 : u < 0.8 ? 0.35 : 0.9);
    const hide = tube(0.02, 0.5);
    // 台座
    ell(33, 58, 18, 4.5, ball(0.25, 1.05));
    ell(33, 56.5, 13, 2.2, lr(1.2, 0.6), 1.6);
    rect(29, 45, 9, 13, chrome);
    rect(31, sy + 6, 5, 48 - sy - 4, chrome);
    rect(28, 46, 11, 3, 0.75);
    // 足踏み
    seg(36, 52, 49, pump ? 58 : 53, 1.3, 1.3, 0.8);
    rect(47, pump ? 57 : 52, 8, 3, 0.4);
    // 背もたれ
    const bx = 24, by = sy;
    const at = (d, w) => [bx - Math.sin(rec) * d + Math.cos(rec) * w, by - Math.cos(rec) * d - Math.sin(rec) * w];
    const sg = (a, b, r0, r1, tone) => seg(a[0], a[1], b[0], b[1], r0, r1, tone);
    sg(at(1, -2), at(19, -2), 5, 5.5, ball(0.1, 0.4));
    poly([at(3, -2), at(3, 4), at(19, 4), at(19, -2)], lr(0.35, 0.08));
    const hl0 = at(3, -5), hl1 = at(19, -5.5);
    line(hl0[0], hl0[1], hl1[0], hl1[1], "W", 2);
    for (const d of [8, 14]) for (const w of [-2.5, 1.5]) {
      const q = at(d, w);
      ell(q[0], q[1], 0.8, 0.8, "W", 1.6);
    }
    sg(at(22, -1), at(25, -1), 1, 1, 0.9);
    const q = at(26, -1);
    ell(q[0], q[1], 5.5, 3.6, ball(0.05, 0.6));
    ell(q[0] - 2, q[1] - 1.4, 1.2, 0.7, "W", 0);
    // 座面
    rect(21, sy + 3, 29, 5, tb(1.2, 0.45));
    seg(24, sy + 1, 46, sy + 1, 3.6, 3.6, hide);
    line(25, sy - 0.8, 45, sy - 0.8, "W", 1.8);
    // 足置き
    seg(48, sy + 3, 54, sy + 10 - rec * 8, 2, 2, hide);
    seg(54, sy + 10 - rec * 8, 56, sy + 14 - rec * 9, 1, 1, 0.9);
    rect(51, Math.round(sy + 14 - rec * 9), 10, 3, 0.7);
    // 肘掛け
    seg(29, sy - 1, 30, sy - 7, 1.5, 1.5, 0.9); seg(42, sy - 1, 42, sy - 7, 1.5, 1.5, 0.9);
    seg(27, sy - 8, 45, sy - 8, 2.4, 2.4, tube(0.45, 1.3));
    seg(28, sy - 10, 42, sy - 10, 1.8, 1.8, hide);
    line(29, sy - 10.6, 41, sy - 10.6, "W", 1.4);
    if (t >= 2 && t < 16) {
      for (const x of [12, 57]) {
        const y = sy - 2 - (t % 4);
        glint(x, y, x, y + 5, 1.4); glint(x, y, x - 2, y + 2, 1.4); glint(x, y, x + 2, y + 2, 1.4);
      }
    }
    if (t >= 38 || t < 2) spark(52, 14, 3.2);
    if (f % 24 < 6) spark(31, 49, 2);
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barber_chair_mono;
},
function(){
const hk_milk_tea_mono = (() => {
  // 香港の布こしミルクティー 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const p = f / N, bob = Math.round(Math.sin(p * TAU * 2) * 1.5) + 1;
    const sag = Math.sin(p * TAU * 4);
    const enamel = u => (u < 0.14 ? 0.8 : u < 0.3 ? 1.25 : u < 0.72 ? 1.0 : 0.62);
    // 布の袋こし(下は紅茶が染みて濃い)
    const bag = (u, v, x, y) => {
      const dy = (y - 77.5) / Z + 33.5;
      if (dy > 22 + bob) return 0.42 - u * 0.3;
      return dy > 18 + bob ? 0.75 - u * 0.25 : 1.15 - u * 0.45;
    };
    poly([[10, 10 + bob], [30, 10 + bob], [28, 18 + bob], [24.5, 27 + bob], [22 + sag * 0.5, 34 + bob], [18, 34 + bob], [15.5, 27 + bob], [12, 18 + bob]], bag);
    line(17, 14 + bob, 19, 30 + bob, "K", 1.2); line(24, 14 + bob, 22, 30 + bob, "K", 1.2);
    ell(20, 10 + bob, 11, 2.8, lr(1.1, 0.5));
    ell(20, 10 + bob, 8, 1.4, "K", 0);
    seg(30, 10 + bob, 45, 7 + bob, 1.4, 1.4, tube(0.2, 0.8));
    ell(46, 7 + bob, 3.5, 3, ball(0.65, 1.25));
    line(44, 7 + bob, 47.5, 8 + bob, "K", 1.1);
    // 壺
    path([[10, 47], [7, 49], [7.5, 55], [11, 57]], 1.7, 1.7, "W");
    poly([[9, 43], [32, 43], [30, 58], [27, 61], [14, 61], [11, 58]], enamel);
    line(12, 55.5, 29.5, 55.5, "K", 2.4); line(12.5, 58, 28.5, 58, "K", 1.2);
    ell(20.5, 43, 12.5, 3, 0.45);
    ell(20.5, 43, 9.5, 1.8, "K", 0);
    // 落ちる紅茶
    const fall = [];
    for (let y = 35 + bob; y <= 43; y++) fall.push([20 + Math.round(Math.sin(y * 0.9 - f * TAU / 8) * 0.6), y]);
    curve(fall, "K", 6);
    for (let y = 35 + bob; y < 43; y++) if ((((y - f) % 5) + 5) % 5 < 2) line(19.7, y, 19.7, y + 0.6, "W", 1.8);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 3) % 12) / 12, s = k % 2 ? 1 : -1;
      ell(20 + s * (2 + u * 5), 42 - Math.sin(u * Math.PI) * 4, 0.6, 0.6, 0.2, 1.6);
    }
    // 受け皿とカップ
    ell(46.5, 58, 13.5, 3.2, ball(0.6, 1.2));
    path([[55, 46], [59, 47], [59, 53], [55, 55]], 1.9, 1.9, "W");
    poly([[36, 40], [58, 40], [56, 55], [52, 58], [42, 58], [38, 55]], enamel);
    line(39, 50.5, 55.5, 50.5, "K", 2); line(39, 53, 55, 53, "K", 1.1);
    ell(47, 40, 11.5, 3.6, lr(1.2, 0.8));
    ell(47, 40, 9, 2.4, 0.4, 1.6);
    const spread = 2 + ((f % 24) / 24) * 7;
    ell(47, 40, Math.min(8.5, spread), Math.min(2.2, spread * 0.28), 0.8, 0);
    ell(47 + Math.sin(p * TAU * 2) * 2, 40, Math.min(5, spread * 0.55), 1.1, "W", 0);
    // 湯気
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      const pts = [];
      for (let i = 0; i < 6 - u * 4; i++) {
        const y = 33 - u * 12 - i;
        pts.push([42 + k * 10 + Math.sin(y * 0.55 + k * 2) * 1.8, y]);
      }
      curve(pts, "K", 4.4); curve(pts, "W", 1.8);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hk_milk_tea_mono;
},
function(){
const peg_light_art_mono = (() => {
  // 光るペグのお絵かき盤 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 36) % N;
    rect(6, 6, 56, 56, (u, v) => 0.85 - u * 0.3 - v * 0.3);
    rect(10, 10, 48, 48, "K");
    for (let y = 13; y <= 55; y += 6) for (let x = 13; x <= 55; x += 6) ell(x, y, 0.5, 0.5, "W", 0);
    for (const q of [[8, 8], [59, 8], [8, 59], [59, 59]]) {
      ell(q[0], q[1], 1.3, 1.3, "W", 2);
      line(q[0] - 0.8, q[1] + 0.8, q[0] + 0.8, q[1] - 0.8, "K", 1.1);
    }
    // 色は模様で描き分ける: g=網点 y=白 p=輪 r=芯あり b=市松
    const pegs = [
      [34, 53, "g"], [34, 47, "g"], [28, 47, "g"], [22, 41, "g"], [34, 41, "g"], [40, 47, "g"], [46, 41, "g"],
      [34, 23, "y"], [31, 29, "y"], [37, 29, "y"],
      [34, 15, "p"], [28, 17, "p"], [40, 17, "p"], [25, 23, "p"], [43, 23, "p"], [26, 30, "p"], [42, 30, "p"], [30, 35, "r"], [38, 35, "r"],
      [16, 15, "b"], [52, 17, "b"], [15, 29, "b"], [53, 31, "b"], [17, 52, "b"], [51, 52, "b"]
    ];
    pegs.forEach((q, i) => {
      const born = i * 1.4;
      if (t < born) return;
      const x = q[0], y = q[1], c = q[2];
      const fresh = t - born < 3 && t < 40;
      const tw = (t >= 36 && (i + f) % 8 < 3) || fresh;
      ell(x, y, 2.8, 2.8, "W", 0);
      if (!tw) {
        if (c === "g") ell(x, y, 2.1, 2.1, 0.45, 0);
        else if (c === "p") { ell(x, y, 1.8, 1.8, "K", 0); ell(x, y, 0.8, 0.8, "W", 0); }
        else if (c === "r") ell(x, y, 1.2, 1.2, "K", 0);
        else if (c === "b") ell(x, y, 2.1, 2.1, (u, v, a, b) => ((a >> 1) + (b >> 1)) % 2 ? 1 : 0, 0);
      }
      ell(x - 0.8, y - 0.8, 0.6, 0.6, "W", 0);
      if (tw) {
        line(x - 4.4, y, x - 3.4, y, "W", 1.6); line(x + 3.4, y, x + 4.4, y, "W", 1.6);
        line(x, y - 4.4, x, y - 3.4, "W", 1.6); line(x, y + 3.4, x, y + 4.4, "W", 1.6);
      }
      if (fresh) spark(x, y, 4);
    });
    const next = Math.floor(t / 1.4) + 1;
    if (next < pegs.length) {
      const q = pegs[next];
      seg(q[0], q[1] - 4, q[0] + 2, q[1] - 7, 1.6, 1.6, "K", 0);
      line(q[0], q[1] - 4, q[0] + 2, q[1] - 7, "W", 4.4);
      line(q[0] + 0.6, q[1] - 5, q[0] + 1.6, q[1] - 6.4, "K", 1.2);
    }
    if (t >= 36) {
      for (const s of [[21, 22, 0], [48, 40, 3], [46, 12, 6], [19, 45, 9]]) if ((t + s[2]) % 12 < 6) spark(s[0], s[1], 2.8);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return peg_light_art_mono;
},
function(){
const skeleton_sled_mono = (() => {
  // 頭から滑るスケルトン 1bit 12fps 48コマ
  const S = 156, N = 48, TAU = Math.PI * 2, Z = 2.18;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const P = new Uint8Array(S * S); // 0 透明 / 1 黒 / 2 白
  const BK = 0xff1a1010, WH = 0xfffbffff;
  const BY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const X = x => (x - 33.5) * Z + 77.5;
  let mode = 0, ow = 2.4; // mode 1: 輪郭の下敷き / 2: 塗りのみ

  // tone: "K" | "W" | 明るさ0..1 | (u, v, x, y) => 明るさ
  function dot1(x, y, tone, u, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    let c;
    if (tone === "K") c = 1;
    else if (tone === "W") c = 2;
    else {
      const g = typeof tone === "function" ? tone(u, v, x, y) : tone;
      if (g === null) return;
      c = g > BY[(y & 7) * 8 + (x & 7)] ? 2 : 1;
    }
    P[y * S + x] = c;
  }
  const ball = (lo, hi) => (u, v) => {
    const l = clamp((-0.5 * u - 0.62 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.55) / 1.6, 0, 1);
    return lo + (hi - lo) * l;
  };
  const tube = (lo, hi) => (u, v) => lo + (hi - lo) * clamp(1 - Math.abs(v + 0.35) * 0.95, 0, 1);
  const lr = (a, b) => u => a + (b - a) * u;
  const tb = (a, b) => (u, v) => a + (b - a) * v;

  function rawEll(cx, cy, rx, ry, tone) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - h); x <= Math.floor(cx + h); x++) dot1(x, y, tone, (x - cx) / rx, v);
    }
  }
  function rawSeg(x0, y0, x1, y1, r0, r1, tone) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    const sgn = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1;
    const ya = Math.max(1, Math.ceil(Math.min(y0, y1) - R)), yb = Math.min(S - 2, Math.floor(Math.max(y0, y1) + R));
    for (let y = ya; y <= yb; y++) {
      let lo = Math.min(x0, x1) - R, hi = Math.max(x0, x1) + R;
      if (Math.abs(dy) > 0.5) {
        const xc = x0 + dx * (y - y0) / dy, w = R * len / Math.abs(dy) + 1;
        if (xc - w > lo) lo = xc - w;
        if (xc + w < hi) hi = xc + w;
      }
      for (let x = Math.max(1, Math.ceil(lo)); x <= Math.min(S - 2, Math.floor(hi)); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
        if (ox * ox + oy * oy > r * r + 0.2) continue;
        dot1(x, y, tone, t, clamp(sgn * (oy * dx - ox * dy) / len / (r + 0.1), -1, 1));
      }
    }
  }
  function rawPoly(p, tone) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = Math.ceil(b); y <= Math.floor(f); y++) {
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot1(x, y, tone, (x - a) / (e - a || 1), (y - b) / (f - b || 1));
      }
    }
  }
  // 以下は設計座標(68マス基準)。o は輪郭の太さ(px)
  function ell(cx, cy, rx, ry, tone, o) {
    o = o === undefined ? ow : o;
    const x = X(cx), y = X(cy), a = rx * Z, b = ry * Z;
    if (mode === 1) { rawEll(x, y, a + ow, b + ow, "K"); return; }
    if (mode === 0 && o) rawEll(x, y, a + o, b + o, "K");
    rawEll(x, y, a, b, tone);
  }
  function seg(x0, y0, x1, y1, r0, r1, tone, o) {
    o = o === undefined ? ow : o;
    const a = X(x0), b = X(y0), c = X(x1), d = X(y1), p = r0 * Z, q = r1 * Z;
    if (mode === 1) { rawSeg(a, b, c, d, p + ow, q + ow, "K"); return; }
    if (mode === 0 && o) rawSeg(a, b, c, d, p + o, q + o, "K");
    rawSeg(a, b, c, d, p, q, tone);
  }
  function path(pts, r0, r1, tone, o) {
    const n = pts.length - 1;
    const go = () => {
      for (let i = 0; i < n; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, tone, 0);
    };
    if (mode) go(); else part(go, o);
  }
  function poly(pts, tone, o) {
    o = o === undefined ? ow : o;
    const p = pts.map(q => [X(q[0]), X(q[1])]);
    const rim = w => { for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; rawSeg(a[0], a[1], b[0], b[1], w, w, "K"); } };
    if (mode === 1) { rim(ow); rawPoly(p, "K"); return; }
    if (mode === 0 && o) rim(o);
    rawPoly(p, tone);
  }
  function rect(x, y, w, h, tone, o) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, o);
  }
  // 部品をまとめて一本の外周線にする
  function part(fn, o) {
    const m = mode, w = ow;
    ow = o === undefined ? 2.4 : o;
    if (ow) { mode = 1; fn(); }
    mode = 2; fn();
    mode = m; ow = w;
  }
  // 線 (w は太さpx)
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w === undefined ? 1.6 : w) / 2;
    rawSeg(X(x0), X(y0), X(x1), X(y1), r, r, mode === 1 ? "K" : tone || "K");
  }
  function curve(pts, tone, w) {
    for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone, w);
  }
  // 白芯+黒縁の線(背景を選ばず見える)
  function glint(x0, y0, x1, y1, w) {
    line(x0, y0, x1, y1, "K", (w || 2) + 2.6);
    line(x0, y0, x1, y1, "W", w || 2);
  }
  // 十字の輝き (r は設計座標)
  function spark(x, y, r) {
    if (r <= 0) return;
    const a = X(x), b = X(y), q = r * Z;
    const star = (g, tone) => {
      rawPoly([[a - q - g, b], [a - 1 - g, b - 1 - g], [a, b - q - g], [a + 1 + g, b - 1 - g], [a + q + g, b], [a + 1 + g, b + 1 + g], [a, b + q + g], [a - 1 - g, b + 1 + g]], tone);
      rawSeg(a - q, b, a + q, b, 0.6 + g, 0.6 + g, tone);
      rawSeg(a, b - q, a, b + q, 0.6 + g, 0.6 + g, tone);
    };
    star(1.5, "K");
    star(0, "W");
  }
  function flush() {
    for (let i = 0; i < P.length; i++) out[i] = P[i] === 0 ? 0 : P[i] === 1 ? BK : WH;
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const p = f / N, bob = [0, 0, 1, 0, -1, 0][f % 6];
    const tilt = x => Math.round((x - 34) * 0.16);
    const curve0 = x => 48 + tilt(x) + Math.round(Math.pow((x - 34) / 28, 2) * -3);
    // 氷の曲面
    const top = [];
    for (let x = 5; x <= 62; x += 1) top.push([x, curve0(x)]);
    poly(top.concat([[62, 58], [57, 62], [11, 62], [5, 58]]), (u, v, x, y) => {
      const dx = (x - 77.5) / Z + 33.5, d = (y - 77.5) / Z + 33.5 - curve0(dx);
      return d < 3 ? 1.2 : d < 7 ? 0.82 : d < 11 ? 0.58 : 0.3;
    });
    for (let x = 8; x < 58; x += 1) {
      if ((x + f * 4) % 16 >= 6) continue;
      for (const d of [5, 9]) if (curve0(x) + d < 61) line(x, curve0(x) + d, x + 1, curve0(x + 1) + d, "W", 1.6);
    }
    const P0 = (x, y) => [x, y + bob + tilt(x)];
    const S2 = (a, b, r0, r1, tone, o) => seg(a[0], a[1], b[0], b[1], r0, r1, tone, o);
    const L2 = (a, b, col, w) => line(a[0], a[1], b[0], b[1], col, w);
    // そり
    S2(P0(13, 46), P0(52, 46), 0.8, 0.8, "W", 2.2); S2(P0(52, 46), P0(55, 43), 0.8, 0.8, "W", 2.2);
    for (const x of [19, 43]) S2(P0(x, 43), P0(x, 45), 0.8, 0.8, 0.5, 2);
    S2(P0(14, 42), P0(50, 42), 2, 2, tube(0.05, 0.6));
    // 奥の脚
    part(() => { S2(P0(26, 34), P0(15, 33), 3, 2.2, 0.15); S2(P0(15, 33), P0(8, 31), 2.2, 1.8, 0.15); });
    S2(P0(9, 31), P0(6, 28), 2.2, 1.8, 0.7);
    // 胴
    S2(P0(24, 36), P0(41, 33), 5.5, 7, tube(0.08, 0.75));
    // 手前の脚
    part(() => { S2(P0(27, 37), P0(17, 39), 3.8, 2.8, tube(0.15, 0.85)); S2(P0(17, 39), P0(10, 38), 2.6, 2, tube(0.15, 0.85)); });
    S2(P0(10, 38), P0(7, 37), 2.6, 2.2, ball(0.5, 1.1));
    for (let i = 0; i < 3; i++) L2(P0(27 + i * 5, 30), P0(24 + i * 5, 40), "W", i === 1 ? 3.4 : 2);
    // 頭とヘルメット
    const h = P0(50, 33), v = P0(54, 36);
    ell(h[0], h[1], 9, 8.5, ball(0.55, 1.3));
    ell(v[0], v[1], 5.5, 3.8, ball(-0.2, 0.4), 2);
    const g = P0(52.5, 35);
    line(g[0] - 0.5, g[1], g[0] + 2.5, g[1] - 0.8, "W", 2);
    const s = P0(45, 28);
    line(s[0], s[1] + 2, s[0] + 7, s[1] - 2, "K", 2.6); line(s[0] + 0.6, s[1] + 4, s[0] + 8, s[1], "K", 1.2);
    // 手前の腕
    part(() => { S2(P0(40, 35), P0(34, 41), 3.4, 2.4, tube(0.25, 1)); S2(P0(34, 41), P0(25, 43), 2.2, 1.8, tube(0.25, 1)); });
    const hd = P0(24, 43);
    ell(hd[0], hd[1], 2.6, 2.3, ball(0, 0.5));
    // 速度線
    for (let k = 0; k < 7; k++) {
      const u = ((f * 2 + k * 7) % 24) / 24;
      const x = 34 - u * 30 + (k % 3) * 5, y = 8 + k * 3.6 + (k % 2) * 2;
      const len = 5 + (k * 3) % 7;
      if (x + len > 4) glint(Math.max(3, x), y, Math.max(3, x + len), y, 1.4);
    }
    // 氷片
    for (let k = 0; k < 14; k++) {
      const u = ((f + k * 5) % 12) / 12;
      const x = 20 - u * 16 + (k % 4) * 2, y = curve0(Math.max(5, x)) - 1 - Math.sin(u * Math.PI) * (2 + (k * 3) % 8);
      const r = k % 3 === 0 ? 1.1 : 0.55;
      if (x > 3) ell(x, y, r, r, "W", 1.7);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return skeleton_sled_mono;
}
]);
