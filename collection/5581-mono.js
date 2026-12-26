window.pixelBatch("5581-mono",[
function(){
const nazar_amulet_mono = (() => {
  // 青い目玉の魔除けガラス 1bit 12fps 48コマ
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
    const a = Math.sin(f / N * TAU) * 0.22;
    const at = d => [34 + Math.sin(a) * d, 5 + Math.cos(a) * d];
    const c = at(35), bead = at(11), knot = at(17);
    ell(34, 5, 3, 3, ball(0.5, 1.2));
    ell(34, 5, 1, 1, "K", 0);
    const s0 = at(3);
    seg(s0[0], s0[1], knot[0], knot[1], 0.8, 0.8, 0.3, 2);
    ell(bead[0], bead[1], 3.2, 3.2, ball(0.1, 0.9));
    ell(bead[0] - 1, bead[1] - 1, 0.7, 0.7, "W", 0);
    ell(knot[0], knot[1], 4, 2.4, ball(0.55, 1.2));
    line(knot[0] - 1.4, knot[1] - 1.6, knot[0] - 1.4, knot[1] + 1.6, "K", 1.1);
    line(knot[0] + 1.4, knot[1] - 1.6, knot[0] + 1.4, knot[1] + 1.6, "K", 1.1);
    ell(c[0], c[1], 20, 20, ball(-0.25, 0.45));
    const rot = (dx, dy) => [c[0] + dx * Math.cos(a) + dy * Math.sin(a), c[1] - dx * Math.sin(a) + dy * Math.cos(a)];
    const w = rot(0, 1), b = rot(0, 2.5), k = rot(0, 3.5);
    ell(w[0], w[1], 14.5, 14.5, ball(0.72, 1.3), 2);
    ell(b[0], b[1], 10, 10, ball(0.22, 0.75), 2);
    ell(k[0], k[1], 5, 5, "K", 0);
    // ガラスの艶
    const arc = (r, q0, q1, wd) => {
      const pts = [];
      for (let i = 0; i <= 12; i++) { const q = Math.PI * (q0 + (q1 - q0) * i / 12); pts.push([c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r]); }
      curve(pts, "W", wd);
    };
    arc(17.2, 1.05, 1.5, 3.4);
    arc(17.2, 1.55, 1.6, 2.4);
    arc(17.4, 0.18, 0.43, 2);
    ell(c[0] - 9, c[1] - 9, 2.4, 1.9, "W", 0);
    ell(c[0] - 12, c[1] - 4, 0.6, 0.6, "W", 0);
    ell(k[0] - 2, k[1] - 2, 1, 1, "W", 0);
    const gl = f % 24;
    const r = gl < 8 ? [1, 2, 3, 5, 4, 3, 2, 1][gl] : 0;
    if (r) spark(k[0] - 2, k[1] - 2, r * 1.2);
    if (f % 24 > 11 && f % 24 < 17) spark(10, 24, 3);
    if (f % 24 > 17) spark(58, 52, 2.2);
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return nazar_amulet_mono;
},
function(){
const janggu_mono = (() => {
  // 砂時計形の杖鼓チャング 1bit 12fps 48コマ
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
    const t = f % 12, left = Math.floor(f / 12) % 2 === 0;
    const hitL = left && t < 3, hitR = !left && t < 3;
    const lift = hit => (hit ? 0 : Math.sin(clamp((t - 3) / 9, 0, 1) * Math.PI));
    const vib = [1, -1, 1][t] || 0;
    rect(9, 56, 10, 4, 0.25); rect(49, 56, 10, 4, 0.25);
    // くびれた胴
    const top = [], bot = [];
    for (let x = 15; x <= 53; x++) {
      const u = Math.abs(x - 34) / 19;
      const h = u < 0.14 ? 6 : 6 + Math.pow((u - 0.14) / 0.86, 0.7) * 9;
      top.push([x, 42 - h]); bot.push([x, 42 + h]);
    }
    poly(top.concat(bot.reverse()), (u, v) => 0.9 - Math.abs(v - 0.28) * 1.3);
    curve([[20, 37], [28, 40], [34, 40.5], [40, 40], [48, 37]], "K", 1.1);
    curve([[20, 48], [28, 45], [34, 44.5], [40, 45], [48, 48]], "K", 1.1);
    rect(31, 35, 7, 15, tb(1.2, 0.35));
    line(33, 36, 33, 49, "K", 1.2); line(35.5, 36, 35.5, 49, "K", 1.2);
    // 皮の面
    const head = (cx, sh) => {
      ell(cx + sh, 42, 7, 18, lr(0.5, 0.08));
      ell(cx + sh, 42, 5, 15.5, ball(0.75, 1.3), 2);
      ell(cx + sh, 42, 2.2, 7, 0.72, 0);
      for (let k = -3; k <= 3; k++) ell(cx + sh + (Math.abs(k) === 3 ? 4 : 6) * (cx < 34 ? 1 : -1), 42 + k * 4.6, 0.6, 0.6, "W", 1.6);
    };
    head(16, hitL ? vib : 0);
    head(52, hitR ? vib : 0);
    // 締め紐
    for (const z of [[[20, 55], [35, 33], [47, 55]], [[20, 29], [33, 51], [47, 29]]]) {
      curve(z, "K", 5); curve(z, "W", 2);
    }
    for (const x of [25, 43]) rect(x, 39, 2, 6, "K", 2);
    // 左手
    const ly = 30 - lift(hitL) * 9 + (left ? 0 : 3), lx = 15 - lift(hitL) * 3;
    seg(lx - 3, ly - 11, lx, ly - 4, 4, 3, tube(0.05, 0.5));
    part(() => { ell(lx + 1, ly, 4.5, 4, ball(0.7, 1.2)); for (let k = 0; k < 3; k++) seg(lx + 1 + k * 2.6, ly + 1, lx + 2 + k * 2.6, ly + 6 - k, 1.2, 1, 1); });
    for (let k = 0; k < 2; k++) line(lx + 2.4 + k * 2.6, ly + 1.5, lx + 3.2 + k * 2.6, ly + 4.5 - k, "K", 1.1);
    line(lx - 2.5, ly - 5, lx + 2.5, ly - 3, "W", 2);
    // 右手と撥
    const l2 = lift(hitR), tipx = 54 - l2 * 4, tipy = 34 - l2 * 16 + (left ? -2 : 0);
    part(() => { seg(57, 20 - l2 * 6, tipx, tipy, 1, 0.8, 1); ell(tipx, tipy, 1.8, 1.8, 1); });
    seg(56, 11 - l2 * 4, 58, 17 - l2 * 6, 4, 3, tube(0.05, 0.5));
    line(54.5, 17 - l2 * 6, 61, 16 - l2 * 6, "W", 2);
    ell(57, 20 - l2 * 6, 3.6, 3.6, ball(0.65, 1.2));
    line(55, 19 - l2 * 6, 57.5, 22 - l2 * 6, "K", 1.1);
    // 打音
    if (hitL || hitR) {
      const x = hitL ? 7 : 60, s = hitL ? -1 : 1;
      for (let k = 0; k < 3 + t; k++) {
        ell(x + s * Math.min(k, 3), 27 - k, 0.55, 0.55, "W", 1.6);
        ell(x + s * Math.min(k, 3), 52 + k, 0.55, 0.55, "W", 1.6);
      }
      spark(hitL ? 22 : 46, hitL ? 22 : 24, 3.5 - t * 0.7);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return janggu_mono;
},
function(){
const cardboard_sheets_mono = (() => {
  // 波芯の段ボール板 1bit 12fps 48コマ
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

  function sheet(x, y, tilt) {
    poly([[x, y], [x + 10, y - 9 + tilt], [x + 49, y - 9 - tilt], [x + 39, y - tilt]], (u, v) => 0.92 - u * 0.2 + v * 0.08);
    poly([[x, y - tilt * 0], [x + 39, y - tilt], [x + 39, y + 8 - tilt], [x, y + 8]], "K");
    line(x, y + 0.6, x + 39, y + 0.6 - tilt, "W", 3);
    line(x, y + 7.4, x + 39, y + 7.4 - tilt, "W", 2.6);
    const wave = [];
    for (let u = 0.5; u <= 38.5; u += 0.5) wave.push([x + u, y - tilt * u / 39 + 4 + Math.sin(u * TAU / 7) * 2.2]);
    curve(wave, "W", 2.4);
    poly([[x + 39, y - tilt], [x + 49, y - 9 - tilt], [x + 49, y - 1 - tilt], [x + 39, y + 8 - tilt]], lr(0.45, 0.2));
    line(x + 39.5, y + 1.5 - tilt, x + 48.5, y - 7 - tilt, "W", 1.3);
  }
  function scene(f) {
    const t = (f + 30) % N;
    sheet(10, 52, 0);
    sheet(8, 43, 0);
    sheet(10, 34, 0);
    const fall = ease(2, 24, t), away = ease(40, 48, t);
    const y = 25 - (1 - fall) * 9 - away * 9;
    const x = 9 + Math.sin(t / 24 * TAU) * 3 * (1 - fall) - away;
    const tilt = Math.round(Math.sin(t / 24 * TAU * 1.5) * 4 * (1 - fall));
    sheet(x, y, tilt);
    for (let k = 0; k < 7; k++) line(x + 13 + k * 5.5, y - 6.5 + (k % 3), x + 15 + k * 5.5, y - 7 + (k % 3), "K", 1.1);
    // 紙の繊維
    for (let k = 0; k < 16; k++) {
      const u = ((f + k * 9) % 24) / 24;
      const bx = k % 2 ? 9 + (k % 4) : 58 - (k % 5), by = 28 + (k * 7) % 28;
      const xx = bx + (k % 2 ? -1 : 1) * u * 4 + Math.sin(u * TAU + k) * 1.5, yy = by - u * 9;
      if (k % 3 === 0) glint(xx, yy, xx + 1.4, yy - 1.4, 1.8); else ell(xx, yy, 0.45, 0.45, "W", 1.6);
    }
    if (t >= 24 && t < 30) {
      const d = t - 23;
      for (const s of [-1, 1]) {
        ell(34 + s * (22 + d * 0.8), 36, 2 - d * 0.2, 2 - d * 0.2, "W", 1.8);
        ell(34 + s * (20 + d), 31 - d, 0.6, 0.6, "W", 1.6);
      }
    }
    if (f % 24 < 6) spark(52, 15, 2.4);
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cardboard_sheets_mono;
},
function(){
const airboat_mono = (() => {
  // 湿地のエアボート 1bit 12fps 48コマ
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
    const p = f / N, bob = Math.round(Math.sin(p * TAU * 4));
    // 奥の葦
    for (let k = 0; k < 7; k++) {
      const x = (((k * 13 - f * 2.5) % 48) + 48) % 48 + 10, h = 12 + (k * 7) % 11;
      path([[x, 55], [x - 1, 55 - h * 0.6], [x - 3, 55 - h]], 0.7, 0.5, "K", 0);
      ell(x - 3, 55 - h - 1, 1.3, 3, 0.3, 1.8);
      line(x - 3.4, 55 - h - 3, x - 3.4, 55 - h, "W", 1.1);
    }
    // 推進器の籠
    const cx = 18, cy = 29 + bob;
    seg(cx, cy + 10, cx - 3, cy + 20, 1.5, 1.5, 0.6); seg(cx, cy + 10, cx + 7, cy + 20, 1.5, 1.5, 0.6);
    ell(cx, cy, 10.5, 16.5, lr(1.1, 0.4));
    ell(cx, cy, 8.4, 14.4, "W", 2);
    for (let k = 0; k < 3; k++) {
      const a = f * TAU / 16 + k * TAU / 3;
      seg(cx, cy, cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 12.5, 1, 2.4, 0.2, 1.5);
    }
    const ring = [];
    for (let a = 0; a <= 32; a++) ring.push([cx + Math.cos(a / 32 * TAU) * 5, cy + Math.sin(a / 32 * TAU) * 8]);
    curve(ring, "K", 1.2);
    line(cx - 9, cy, cx + 9, cy, "K", 1.2); line(cx, cy - 15, cx, cy + 15, "K", 1.2);
    ell(cx, cy, 2.4, 2.4, ball(0.3, 1.1));
    poly([[cx - 2, cy - 15], [cx - 10, cy - 12], [cx - 11, cy - 2], [cx - 7, cy - 8]], 0.2);
    // 座席と操縦者
    seg(36, 33 + bob, 36, 48 + bob, 1.5, 1.5, 0.8); seg(40, 40 + bob, 34, 49 + bob, 1.2, 1.2, 0.8);
    rect(30, 36 + bob, 11, 3, 0.7); rect(30, 28 + bob, 3, 9, "K");
    line(30.6, 29 + bob, 30.6, 35 + bob, "W", 1.1);
    part(() => { seg(37, 36 + bob, 44, 39 + bob, 2.5, 2, 0.15); seg(44, 39 + bob, 45, 46 + bob, 2, 1.8, 0.15); });
    poly([[33, 27 + bob], [40, 26 + bob], [42, 37 + bob], [33, 37 + bob]], lr(1.1, 0.55));
    line(36.5, 28 + bob, 37.5, 36 + bob, "K", 2);
    ell(38, 21 + bob, 4.8, 5, ball(0.7, 1.25));
    part(() => { ell(37, 17.5 + bob, 6, 3, ball(0.3, 0.9)); seg(39, 19 + bob, 45, 19 + bob, 1, 1, 0.5); });
    line(40, 22 + bob, 41.5, 22 + bob, "K", 2.4);
    line(39.5, 24.5 + bob, 41.5, 24.5 + bob, "K", 1.2);
    seg(39, 29 + bob, 45, 34 + bob, 2, 1.5, 0.75);
    line(46, 34 + bob, 49, 27 + bob, "K", 3);
    ell(49, 27 + bob, 1.2, 1.2, "W", 1.8);
    // 船体
    poly([[9, 47 + bob], [52, 47 + bob], [62, 44 + bob], [58, 53 + bob], [50, 58 + bob], [13, 58 + bob]], tb(0.55, 0.05));
    poly([[9, 46 + bob], [52, 46 + bob], [63, 42 + bob], [61, 46 + bob], [52, 50 + bob], [10, 50 + bob]], tb(1.2, 0.65));
    line(14, 54 + bob, 52, 54 + bob, "W", 2.8);
    for (let x = 16; x < 52; x += 7) ell(x, 51.8 + bob, 0.5, 0.5, "W", 0);
    // 水面と水しぶき
    const w = [];
    for (let x = 8; x <= 61; x++) w.push([x, 58 + Math.sin(x * 0.5 + f / N * TAU * 6)]);
    poly(w.concat([[61, 61], [59, 62], [10, 62], [8, 61]]), 0.45);
    curve(w.map(q => [q[0], q[1] + 0.4]), "W", 2.4);
    for (let x = 10; x < 58; x += 8) { const a = x + (((-f * 3) % 8) + 8) % 8 - 4; if (a > 9 && a < 56) line(a, 60.5, a + 3, 60.5, "W", 1.4); }
    for (let k = 0; k < 24; k++) {
      const u = ((f + k * 5) % 16) / 16;
      const x = 16 - u * (6 + k % 7), y = 57 - Math.sin(u * Math.PI) * (3 + (k * 5) % 10);
      const r = k % 4 === 0 ? 1.1 : 0.55;
      if (x > 3) ell(x, y, r, r, "W", 1.7);
    }
    for (let k = 0; k < 6; k++) ell(58 + (k + f) % 5, 56 - (k * 3 + f) % 5, 0.45, 0.45, "W", 1.5);
    for (let k = 0; k < 4; k++) {
      const x = 8 + ((k * 7 + 40 - f * 2) % 20 + 20) % 20, y = 7 + k * 5;
      if (x < 14) line(x - 3, y + 6, x + 1, y + 6, "K", 1.6);
    }
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24;
      glint(56 - u * 6 + k * 2, 36 - Math.sin(u * Math.PI) * 14, 58 - u * 6 + k * 2, 35 - Math.sin(u * Math.PI) * 14, 1.6);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return airboat_mono;
},
function(){
const turf_house_mono = (() => {
  // 草屋根の芝土の家 1bit 12fps 48コマ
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
    const p = f / N, sw = Math.sin(p * TAU * 2);
    // 煙突
    rect(45, 15, 7, 17, lr(0.85, 0.35));
    for (let y = 19; y < 30; y += 4) line(45, y, 51, y, "K", 1.2);
    rect(44, 13, 9, 3, 0.6);
    // 壁
    poly([[13, 58], [13, 42], [34, 17], [55, 42], [55, 58]], lr(1.15, 0.7));
    for (let x = 18; x < 55; x += 6) line(x, x < 34 ? 42 - (x - 13) * 1.15 : 42 - (55 - x) * 1.15, x, 58, "K", 1.3);
    line(13, 42, 55, 42, "K", 3);
    // 扉と丸窓
    part(() => { rect(28, 46, 13, 13, 0.25); ell(34, 46, 6, 4, 0.25); });
    line(31, 44, 31, 58, "K", 1.3); line(37, 44, 37, 58, "K", 1.3);
    ell(38, 52, 0.9, 1.2, "W", 1.4);
    ell(34, 32, 4.5, 4.5, 0.4); ell(34, 32, 2.8, 2.8, "W", 1.5);
    line(34, 29, 34, 35, "K", 1.4); line(31, 32, 37, 32, "K", 1.4);
    for (const x of [16, 45]) {
      rect(x, 46, 8, 7, "K"); rect(x + 1, 47, 6, 5, "W", 0);
      line(x + 3.5, 47, x + 3.5, 51, "K", 1.5); line(x + 1, 49, x + 6, 49, "K", 1.5);
      rect(x - 0.5, 53, 9, 2, 0.5, 1.8);
    }
    // 草屋根
    for (const side of [-1, 1]) {
      const e = 34 + side * 25;
      part(() => {
        poly([[34, 7], [e, 41], [e - side * 3, 48], [34, 18]], side < 0 ? 0.55 : 0.3);
        for (let k = 0; k <= 11; k++) {
          const u = k / 11, x = 34 + side * u * 24, y = 8 + u * 33;
          const s = Math.round(sw * (k % 2 ? 1 : 0.5) + Math.sin(p * TAU * 3 + k) * 0.6);
          seg(x, y, x + s + side, y - 4 - (k % 3), 0.9, 0.3, "K");
          seg(x + 1, y, x + 1 + s + side * 2, y - 2, 0.8, 0.3, "K");
          ell(x - side * 2, y + 9 - u * 3, 2.2, 1.8 + (k % 3) * 0.5, side < 0 ? 0.55 : 0.3);
        }
      });
      for (let k = 0; k <= 11; k++) {
        const u = k / 11, x = 34 + side * u * 23, y = 9 + u * 33;
        const s = Math.sin(p * TAU * 2 + k) * 0.7;
        line(x - side, y + 2, x + s, y - 0.5, "W", 1.4);
        line(x - side * 3, y + 8 - u * 3, x - side * 2 + s, y + 5.5 - u * 3, "W", 1.4);
      }
    }
    // 花
    const flowers = [[15, 34], [22, 26], [29, 16], [41, 17], [48, 29], [53, 37], [23, 35], [44, 27]];
    flowers.forEach((q, k) => {
      const x = q[0] + Math.round(Math.sin(p * TAU * 2 + k)), y = q[1];
      part(() => { for (const d of [[-1.1, 0], [1.1, 0], [0, -1.1], [0, 1.1]]) ell(x + d[0], y + d[1], 1, 1, "W"); }, 2);
      ell(x, y, 0.7, 0.7, "K", 0);
    });
    // 地面
    ell(34, 59.5, 25, 3, tb(0.7, 0.2));
    for (let x = 11; x < 60; x += 4) if (x < 27 || x > 42) line(x, 58, x + Math.round(sw), 55 - (x % 3), "K", 2);
    // 煙
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      const x = 49 + Math.sin(u * TAU * 1.3) * 4 + u * 6, y = 11 - u * 6;
      const r = 1.4 + Math.sin(u * Math.PI) * 2;
      ell(x, y, r, r, ball(0.65, 1.3), 1.8);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return turf_house_mono;
},
function(){
const markhor_mono = (() => {
  // ねじれ角のマーコール 1bit 12fps 48コマ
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

  function horn(bx, by, ex, ey, lo, hi) {
    const pt = i => {
      const u = i / 22;
      return [bx + (ex - bx) * u + Math.sin(u * TAU * 2.5) * 3.2 * (1 - u * 0.5), by + (ey - by) * u, u];
    };
    part(() => { for (let i = 0; i <= 22; i++) { const q = pt(i), u = q[2]; ell(q[0], q[1], 2.9 - u * 1.9, 2.3 - u * 1.3, ball(lo, hi)); } });
    for (let i = 3; i < 21; i += 3) {
      const q = pt(i), w = 2.5 - q[2] * 1.7;
      line(q[0] - w, q[1] + 1.2, q[0] + w, q[1] - 0.8, "K", 1.5);
    }
  }
  function scene(f) {
    const p = f / N, up = Math.round((Math.sin(p * TAU) + 1) * 1.2), w = Math.sin(p * TAU * 3);
    poly([[5, 62], [9, 55], [18, 52], [31, 53], [42, 50], [55, 51], [62, 62]], tb(0.4, 0.08));
    poly([[10, 56], [18, 53], [30, 54], [25, 57]], 0.75, 0);
    poly([[36, 53], [43, 51], [54, 52], [50, 55]], 0.75, 0);
    line(33, 55, 36, 61, "K", 2); line(20, 57, 17, 61, "K", 2); line(47, 57, 51, 60, "W", 1.3);
    // 奥の脚と尾
    seg(22, 42, 24, 52, 2.4, 1.6, 0.25); seg(40, 42, 39, 51, 2.4, 1.6, 0.25);
    path([[14, 34], [9, 31 - w], [8, 26 - w]], 2.5, 1, tube(0.3, 1.1));
    const hy = 28 - up;
    horn(50, hy - 5, 57, 6, 0.1, 0.65);
    // 胴
    ell(27, 39, 15, 9.5, ball(0.2, 1.15));
    part(() => { ell(17, 40, 6, 8, ball(0.2, 1.05)); seg(17, 43, 14, 49, 2.8, 2, 0.6); seg(14, 49, 16, 54, 1.8, 1.6, 0.8); ell(17, 55, 2.5, 1.8, "K"); });
    for (const q of [[22, 36], [27, 34], [31, 37], [24, 41], [29, 43]]) curve([[q[0], q[1]], [q[0] - 2, q[1] + 1], [q[0] - 3, q[1] + 3]], "K", 1.2);
    seg(35, 39, 46, hy + 3, 8, 5.5, tube(0.35, 1.15));
    part(() => { seg(34, 43, 34, 53, 2.8, 1.7, 0.85); ell(35, 54, 2.5, 1.8, "K"); });
    part(() => { seg(41, 41, 45, 45, 3, 2, 0.85); seg(45, 45, 45, 50, 1.8, 1.6, 0.85); ell(46, 51, 2.5, 1.8, "K"); });
    // 胸毛
    const tuft = [];
    part(() => {
      for (let k = 0; k < 7; k++) {
        const x = 37 + k * 1.8, y = 40 - k * 1.2;
        path([[x, y - up * k / 7], [x + 1 - w, y + 6], [x - w * 2 - 1, y + 12 - (k % 2) * 3]], 2, 0.6, "W", 0);
        tuft.push([[x, y + 1], [x + 1 - w, y + 6], [x - w * 2 - 0.6, y + 10 - (k % 2) * 3]]);
      }
    });
    tuft.forEach(t => curve(t, "K", 1.1));
    // ひげ
    part(() => {
      for (let k = 0; k < 3; k++) path([[52 + k * 2, hy + 8], [52 + k * 2 - w, hy + 14], [50 + k * 2 - w * 2.5, hy + 20 - k * 2]], 1.8, 0.5, "W", 0);
    });
    for (let k = 0; k < 2; k++) curve([[53 + k * 2, hy + 9], [53 + k * 2 - w, hy + 14], [51.5 + k * 2 - w * 2.2, hy + 18 - k * 2]], "K", 1.1);
    // 頭
    part(() => { ell(49, hy, 6.5, 6.5, ball(0.55, 1.2)); seg(50, hy + 1, 57, hy + 6, 4.5, 2.8, tube(0.6, 1.2)); });
    ell(57, hy + 6, 2.8, 2.4, 0.45, 1.8);
    ell(58, hy + 5, 0.8, 0.8, "K", 0);
    horn(46, hy - 5, 37, 5, 0.45, 1.25);
    poly([[45, hy - 2], [36, hy - 1], [34, hy + 2], [43, hy + 3]], 0.85);
    line(37, hy + 1, 42, hy + 1, "K", 1.6);
    ell(51, hy - 1, 2.2, 2, "W", 2);
    line(50, hy - 1, 52.4, hy - 1, "K", 2.6);
    line(48, hy - 4, 53.5, hy - 3, "K", 2.4);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 24) / 24;
      const x = 20 - u * 14, y = 14 + k * 7 + (k === 2 ? 1 : 0);
      if (u > 0.08) glint(x, y, x + 5 * Math.sin(u * Math.PI), y, 1.4);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return markhor_mono;
},
function(){
const sharps_box_mono = (() => {
  // 注射針の回収ボックス 1bit 12fps 48コマ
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
    const t = (f + 6) % 24;
    const open = t < 15 ? 1 : 1 - ease(15, 18, t) + ease(22, 24, t);
    // 本体(黄色は明るい網点)
    poly([[49, 32], [58, 28], [55, 57], [46, 62]], 0.4);
    poly([[11, 32], [49, 32], [46, 62], [14, 62]], u => (u < 0.14 ? 1.2 : 0.86 - u * 0.22));
    rect(19, 41, 23, 15, "W");
    // 感染性の印(三つ輪)
    for (const q of [[30, 45.4], [27.2, 50.2], [32.8, 50.2]]) {
      const pts = [];
      for (let a = 0; a <= 20; a++) pts.push([q[0] + Math.cos(a / 20 * TAU) * 3.4, q[1] + Math.sin(a / 20 * TAU) * 3.4]);
      curve(pts, "K", 2.2);
    }
    ell(30, 48.6, 1.5, 1.5, "K", 0);
    // 赤いふた(濃い網点)
    poly([[9, 29], [50, 29], [59, 24], [59, 29], [50, 35], [9, 35]], lr(0.35, 0.06));
    poly([[9, 29], [19, 23], [59, 23], [50, 29]], 0.38);
    line(10, 30.3, 49, 30.3, "W", 1.8); line(12, 28.4, 20, 23.8, "W", 1.3);
    ell(34, 26, 11, 2.6, "K");
    const h = Math.round(open * 7);
    if (h > 1) {
      poly([[23, 26], [45, 26], [48, 26 - h], [26, 26 - h]], 0.3);
      line(28, 27 - h, 45, 27 - h, "W", 2);
    } else {
      ell(34, 26, 11, 2.6, 0.32);
      line(27, 25, 40, 25, "W", 1.6);
    }
    // 針
    if (t < 14) {
      const u = t / 14, y = 4 + u * u * 30, x = 30 + u * 3;
      const lim = 25;
      if (y + 2 <= lim + 2) rect(x - 3, y, 7, 2, 0.55, 2);
      if (y + 2 < lim) {
        rect(x - 2, y + 2, 5, Math.min(9, lim - y - 2), "W", 2);
        for (let k = 0; k < 3; k++) if (y + 3.5 + k * 2.5 < lim) line(x - 2, y + 3.5 + k * 2.5, x - 0.2, y + 3.5 + k * 2.5, "K", 1.2);
      }
      if (y + 11 < lim) rect(x - 1, y + 11, 3, Math.min(2, lim - y - 11), 0.35, 1.8);
      if (y + 13 < lim) glint(x, y + 13.5, x, Math.min(lim, y + 17), 1.4);
      if (t > 3 && t < 11) { line(x - 6, y - 2, x - 6, y + 4, "K", 1.6); line(x + 6.5, y, x + 6.5, y + 6, "K", 1.6); }
    }
    if (t >= 18 && t < 22) {
      spark(52, 17, (t - 16) * 1.1);
      spark(17, 17, 3);
      for (const s of [-1, 1]) glint(34 + s * 14, 21, 34 + s * 18, 17, 2);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sharps_box_mono;
},
function(){
const night_light_mono = (() => {
  // 足元の常夜灯 1bit 12fps 48コマ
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
    const glow = 1 - (ease(0.6, 0.72, (p + 0.25) % 1) - ease(0.86, 0.98, (p + 0.25) % 1));
    const on = glow > 0.6, half = glow > 0.2;
    // 光の筋(点灯中)
    if (half) {
      const r = 19 + glow * 2 + Math.sin(p * TAU * 4);
      for (let i = 0; i < 14; i++) {
        const q = i / 14 * TAU + 0.12;
        const a = 33 + Math.cos(q) * r, b = 27 + Math.sin(q) * r, len = i % 2 ? 2 : 3.6 * glow;
        if (b < 37) glint(a, b, a + Math.cos(q) * len, b + Math.sin(q) * len, 1.6);
      }
    }
    // コンセント板
    rect(18, 39, 32, 22, tb(1.05, 0.55));
    line(19, 40, 49, 40, "W", 2); line(19, 59, 49, 59, "K", 2.2); line(48.5, 40, 48.5, 60, "K", 1.6);
    rect(25, 49, 18, 9, 0.82, 1.8);
    rect(29, 51, 2, 5, "K", 0); rect(37, 51, 2, 5, "K", 0);
    for (const q of [[22, 43], [45, 43], [22, 56], [45, 56]]) ell(q[0], q[1], 0.9, 0.9, "K", 0);
    rect(26, 40, 16, 9, tb(0.9, 0.35), 1.8);
    line(29, 43, 38.5, 43, "K", 1.4); line(29, 45.5, 38.5, 45.5, "K", 1.4);
    // 月
    const tone = (u, v, x, y) => {
      const dx = (x - 77.5) / Z + 33.5, dy = (y - 77.5) / Z + 33.5;
      const d = Math.hypot(dx - 32, dy - 24), e = Math.hypot(dx - 42, dy - 19);
      const edge = d > 14.3 && dx + dy > 56;
      if (on) return e < 15.4 ? 1.2 : edge ? 0.55 : 0.96;
      if (half) return e < 15 ? 1.2 : edge ? 0.3 : 0.68;
      return e < 15 ? 0.6 : edge ? 0.08 : 0.3;
    };
    const moon = [];
    for (let i = 0; i <= 120; i++) {
      const q = i / 120 * TAU, x = 32 + Math.cos(q) * 16.5, y = 24 + Math.sin(q) * 16.5;
      if (Math.hypot(x - 42, y - 19) >= 13) moon.push([x, y, q]);
    }
    let cut = 0;
    for (let i = 1; i < moon.length; i++) if (moon[i][2] - moon[i - 1][2] > 0.1) cut = i;
    const outer = moon.slice(cut).concat(moon.slice(0, cut));
    const last = outer[outer.length - 1], first = outer[0];
    const a0 = Math.atan2(last[1] - 19, last[0] - 42), a1 = Math.atan2(first[1] - 19, first[0] - 42);
    let da = a1 - a0;
    while (da > 0) da -= TAU;
    for (let i = 1; i < 24; i++) outer.push([42 + Math.cos(a0 + da * i / 24) * 13, 19 + Math.sin(a0 + da * i / 24) * 13]);
    poly(outer, tone);
    for (const c of [[22, 29, 1.8], [27, 36, 1.4], [21, 20, 1]]) ell(c[0], c[1], c[2], c[2], on ? "W" : "K", 1.4);
    // 寝顔
    curve([[19.5, 23.5], [21, 25], [23, 25], [24.5, 23.5]], "K", 1.8);
    curve([[24.5, 30], [26, 31.4], [27.8, 30.2]], "K", 1.8);
    if (on) for (let k = 0; k < 3; k++) line(19.2 + k * 1.3, 28.8, 19.8 + k * 1.3, 27.6, "K", 1.1);
    // 星の粒
    const stars = [[46, 14, 0], [54, 28, 7], [49, 37, 13], [13, 11, 19], [9, 34, 4], [39, 7, 10], [56, 47, 16], [11, 50, 22]];
    for (const s of stars) {
      const t = (f + s[2]) % 24, r = [0, 1, 2, 3, 2, 1][Math.floor(t / 2)] || 0;
      if (t < 12 && glow > 0.4) spark(s[0], s[1], r * 1.25);
      else ell(s[0], s[1], 0.5, 0.5, "W", 1.8);
    }
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return night_light_mono;
},
function(){
const shrink_light_mono = (() => {
  // 体が縮む縮小光 1bit 12fps 48コマ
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
    const t = (f + 4) % 24, u = t / 24;
    const cx = 33.5, cy = 33.5;
    // 同心の輪
    for (let k = 0; k < 3; k++) {
      const v = (u + k / 3) % 1, r = 28 - v * 22;
      const th = 2.4 - v;
      for (let s = 0; s < 4; s++) {
        const q0 = (s * 60 - k * 20 - f * 3) / 180 * TAU, pts = [];
        for (let i = 0; i <= 10; i++) {
          const q = q0 + i / 10 * TAU * 0.19;
          pts.push([cx + Math.cos(q) * (r - th / 2), cy + Math.sin(q) * (r - th / 2)]);
        }
        curve(pts, "K", th * Z + 3.4);
        curve(pts, "W", th * Z * 0.6);
      }
    }
    // 内向きの矢じり
    const inward = ease(0, 0.8, u);
    for (let k = 0; k < 8; k++) {
      const q = k / 8 * TAU;
      const r = 27.5 - inward * 12 - (k % 2) * 1.5;
      const c = Math.cos(q), s = Math.sin(q);
      const pt = (d, side) => [cx + c * d - s * side, cy + s * d + c * side];
      poly([pt(r - 7, 0), pt(r + 1, -5.5), pt(r - 2, 0), pt(r + 1, 5.5)], k % 2 ? 0.28 : 0.55);
      line(pt(r - 6, -0.6)[0], pt(r - 6, -0.6)[1], pt(r - 0.5, -3.6)[0], pt(r - 0.5, -3.6)[1], "W", 1.6);
      const a = pt(r + 2.5, 0), b = pt(Math.min(30, r + 6), 0);
      if (Math.min(30, r + 6) > r + 3) glint(a[0], a[1], b[0], b[1], 1.4);
    }
    // 光の球
    const rad = t < 18 ? 11 - ease(0, 17, t) * 9 : t < 21 ? 1.2 : 1.2 + (t - 20) * 3.2;
    if (rad > 2) {
      ell(cx, cy, rad + 1.5, rad + 1.5, ball(0, 0.7));
      ell(cx - 0.3, cy - 0.3, rad * 0.75, rad * 0.75, ball(0.5, 1.1), 0);
      ell(cx - rad * 0.25, cy - rad * 0.25, rad * 0.35, rad * 0.35, "W", 0);
    } else {
      ell(cx, cy, 1.8, 1.8, "W", 3);
    }
    if (t >= 17 && t < 21) {
      spark(cx, cy, [6, 9, 7, 4][t - 17]);
      for (const a of [1, 3, 5, 7]) {
        const q = a / 8 * TAU, d = 4 + (t - 17) * 2.5;
        ell(cx + Math.cos(q) * d, cy + Math.sin(q) * d, 1, 1, "W", 2);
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
return shrink_light_mono;
},
function(){
const bleeding_heart_mono = (() => {
  // ハート形のケマンソウ 1bit 12fps 48コマ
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
    const p = f / N, sway = Math.sin(p * TAU);
    const stem = [[9, 62], [10, 46], [13, 31], [20, 20], [30, 14], [42, 13], [52, 17], [59, 26]];
    const leaf = (x, y, a, len, g) => {
      const c = Math.cos(a), s = Math.sin(a);
      const pt = (d, w) => [x + c * d - s * w, y + s * d + c * w];
      poly([pt(0, 0), pt(len * 0.3, -5), pt(len * 0.55, -3), pt(len * 0.75, -5), pt(len, 0), pt(len * 0.7, 4), pt(len * 0.5, 2), pt(len * 0.25, 4)], g);
      const e = pt(len - 2, 0);
      line(x, y, e[0], e[1], "W", 1.6);
      for (const d of [0.3, 0.55, 0.75]) {
        const m = pt(len * d, 0), n = pt(len * (d + 0.1), -3), o = pt(len * (d + 0.08), 2.4);
        line(m[0], m[1], n[0], n[1], "K", 1.1); line(m[0], m[1], o[0], o[1], "K", 1.1);
      }
    };
    leaf(10, 55, -0.35 + sway * 0.05, 24, 0.5);
    leaf(10, 46, -0.9 - sway * 0.05, 14, 0.35);
    leaf(10, 60, -0.05, 27, 0.25);
    leaf(12, 39, 0.25 + sway * 0.05, 17, 0.5);
    path(stem, 1.8, 0.8, tube(0.2, 0.9));
    // 花
    const blooms = [[19, 22, 7.5, 0], [31, 14, 7, 1], [43, 14, 6, 2], [53, 18, 5, 3]];
    for (const b of blooms) {
      const a = Math.sin(p * TAU * 2 - b[3] * 0.8) * 0.28;
      const len = 6 + (3 - b[3]) * 0.3, r = b[2];
      const x = b[0] + Math.sin(a) * len, y = b[1] + Math.cos(a) * len;
      const at = (dx, dy) => [x + dx * Math.cos(a) + dy * Math.sin(a), y - dx * Math.sin(a) + dy * Math.cos(a)];
      line(b[0], b[1], x, y, "K", 2.4);
      const tip = at(0, r * 1.7), drop = at(0, r * 2.25);
      seg(tip[0], tip[1] - 2, drop[0], drop[1], 0.8, r * 0.22 + 0.4, "W", 2);
      const heart = [];
      for (let i = 0; i < 40; i++) {
        const q = i / 40 * TAU;
        heart.push(at(Math.pow(Math.sin(q), 3) * r * 0.92, r * 0.62 - (13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q)) * r * 0.066));
      }
      poly(heart, (u, v) => 1.12 - u * 0.45 - v * 0.42);
      const h = at(-r * 0.45, r * 0.2), n = at(0, r * 0.3), m = at(0, r * 1.05);
      ell(h[0], h[1], r * 0.14, r * 0.2, "W", 0);
      line(n[0], n[1], m[0], m[1], "K", 1.4);
      for (const side of [-1, 1]) {
        const c = [at(0, r * 1.55), at(side * r * 0.4, r * 1.75), at(side * r * 0.65, r * 1.45)];
        curve(c, "K", 3.8); curve(c, "W", 1.4);
      }
    }
    for (let k = 0; k < 5; k += 2) {
      const u = ((f + k * 10) % N) / N;
      const x = 24 + k * 8 + Math.sin(u * TAU * 2) * 2, y = 38 + u * 22;
      glint(x, y, x + 1.2, y + 0.6, 2);
    }
    if (f % 24 < 6) spark(55, 7, 3);
  }

  return function(frame = 0) {
    P.fill(0);
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bleeding_heart_mono;
}
]);
