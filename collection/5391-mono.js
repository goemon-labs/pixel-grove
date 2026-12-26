window.pixelBatch("5391-mono",[
function(){
const cotton_bow_mono = (() => {
  // 綿打ちの弓と槌 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU, k = f % 12;
    const hit = k >= 4 && k < 9;
    const amp = hit ? (9 - k) * 0.7 * (k % 2 ? -1 : 1) : 0;
    const A = [8, 39], B = [56, 17];
    const bow = bez(A, [4, 13], [30, 2], B, 24);
    part(() => {
      path(bow, 2.6, 2, [0.15, 0.85]);
      for (let i = 9; i < 16; i++) ell(bow[i][0], bow[i][1], 2.6, 2.6, i % 2 ? 0 : 0.9, true);
      for (const i of [2, 22]) { ell(bow[i][0], bow[i][1], 2.8, 2.8, 0, true); ell(bow[i][0], bow[i][1], 1.6, 1.6, 1, true); }
    });
    const nx = 0.42, ny = 0.91;
    const str = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, d = Math.sin(u * Math.PI) * amp;
      str.push([A[0] + (B[0] - A[0]) * u + nx * d, A[1] + (B[1] - A[1]) * u + ny * d]);
    }
    part(() => { path(str, 0.5, 0.5, 1); }, 1);
    if (hit) {
      for (let i = 1; i < 24; i += 1) ell(A[0] + (B[0] - A[0]) * i / 24 - nx * amp, A[1] + (B[1] - A[1]) * i / 24 - ny * amp, 0.35, 0.35, 0);
    }
    function fluff(x, y, r) {
      part(() => {
        ell(x, y, r, r * 0.85, [0.7, 1.25]);
        ell(x - r * 0.8, y + r * 0.35, r * 0.7, r * 0.6, [0.65, 1.2]);
        ell(x + r * 0.8, y + r * 0.3, r * 0.72, r * 0.62, [0.65, 1.15]);
        ell(x + r * 0.2, y - r * 0.55, r * 0.65, r * 0.55, 1);
        line(x - r * 0.6, y + r * 0.1, x - r * 0.2, y + r * 0.4, 0.2, true, 1);
        line(x + r * 0.2, y + r * 0.3, x + r * 0.6, y - r * 0.05, 0.2, true, 1);
      });
    }
    fluff(13, 55, 5.5);
    fluff(28, 52, 7);
    fluff(43, 55, 6);
    fluff(22, 57, 4.5);
    fluff(36, 57, 4.5);
    [[18, 0, 3.4], [34, 16, 3], [26, 32, 2.6], [47, 8, 2.4], [12, 24, 2], [40, 40, 2]].forEach(p => {
      const t = (f + p[1]) % 48 / 48;
      const x = p[0] + Math.sin(a * 2 + p[1]) * 3 + (t - 0.5) * 6, y = 49 - t * 30;
      fluff(x, y, p[2] * (1 - t * 0.4));
    });
    const ang = k < 4 ? -0.75 + k * 0.04 : k < 6 ? 0 : -0.15 - (k - 6) * 0.1;
    const piv = [58, 52], head = [38, 28];
    const c = Math.cos(-ang), s = Math.sin(-ang);
    const h = [piv[0] + (head[0] - piv[0]) * c - (head[1] - piv[1]) * s, piv[1] + (head[0] - piv[0]) * s + (head[1] - piv[1]) * c];
    part(() => { seg(piv[0], piv[1], h[0], h[1], 2, 1.8, [0.55, 1.15]); });
    const dx = h[0] - piv[0], dy = h[1] - piv[1], L = Math.hypot(dx, dy);
    const ex = -dy / L, ey = dx / L;
    part(() => {
      seg(h[0] - ex * 6, h[1] - ey * 6, h[0] + ex * 6, h[1] + ey * 6, 4.4, 4.4, [0.1, 0.8]);
      for (const q of [-4, 4]) line(h[0] + ex * q - dx / L * 4, h[1] + ey * q - dy / L * 4, h[0] + ex * q + dx / L * 4, h[1] + ey * q + dy / L * 4, 0, true, 3);
    });
    if (k >= 4 && k < 7) spark(32, 26, 7.5 - k);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return cotton_bow_mono;
},
function(){
const noh_actor_mono = (() => {
  // 能面をかけた能楽師 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU;
    const X = Math.sin(a) * 2.4, step = Math.sin(a * 2);
    const tilt = Math.sin(a * 2 + 0.6) * 1.4;
    for (const [x, s] of [[26, step], [39, -step]]) {
      const dx = s * 2;
      part(() => { ell(x + X + dx, 58, 4.4, 2.6, 1); line(x + X + dx - 1, 58, x + X + dx - 1, 60.5, 0, true); });
    }
    part(() => {
      poly([[21 + X, 40], [45 + X, 40], [50 + X, 56], [34 + X, 57], [33 + X, 52], [32 + X, 57], [16 + X, 56]], [0.05, 0.5]);
      for (const x of [23, 28, 38, 43]) {
        line(x + X, 43, x + X + (x < 33 ? -3 : 3), 55, 0, true);
        line(x + X + 1, 43, x + X + 1 + (x < 33 ? -3 : 3), 55, 0.85, true, 1);
      }
    });
    function crest(x, y) {
      ell(x, y, 2.4, 2.4, 1, true); ell(x, y, 1.5, 1.5, 0, true); ell(x, y, 0.6, 0.6, 1, true);
    }
    part(() => {
      poly([[24 + X, 25], [13 + X, 29], [6 + X, 45], [19 + X, 48], [25 + X, 40]], [0.2, 0.55]);
    });
    part(() => {
      poly([[23 + X, 25], [43 + X, 25], [46 + X, 46], [20 + X, 46]], [0.2, 0.55]);
      poly([[27 + X, 25], [39 + X, 25], [33 + X, 35]], 1, true);
      poly([[29 + X, 25], [37 + X, 25], [33 + X, 32]], 0.1, true);
      rect(20 + X, 39, 27, 5, 0.95, true);
      line(20 + X, 39, 46 + X, 39, 0, true); line(20 + X, 43.5, 46 + X, 43.5, 0, true);
      for (let x = 22; x < 46; x += 4) { line(x + X, 42, x + X + 1.5, 40.5, 0, true, 1); line(x + X + 1.5, 40.5, x + X + 3, 42, 0, true, 1); }
    });
    for (const [x, y] of [[12, 40], [18, 33], [26, 34], [41, 34], [25, 50], [41, 50]]) crest(x + X, y);
    const fy = Math.sin(a) * 1.5;
    part(() => {
      poly([[41 + X, 25], [49 + X, 30 + fy], [54 + X, 34 + fy], [52 + X, 46 + fy], [42 + X, 44], [39 + X, 33]], [0.25, 0.65]);
      crest(47 + X, 39 + fy);
    });
    part(() => {
      const cx = 52 + X, cy = 34 + fy;
      const p = [[cx, cy]];
      for (let i = 0; i <= 8; i++) {
        const q = -2.25 + i * 0.22 + Math.sin(a) * 0.1;
        p.push([cx + Math.cos(q) * 12, cy + Math.sin(q) * 14]);
      }
      poly(p, [0.75, 1.15]);
      for (let i = 1; i < 9; i += 2) line(cx, cy, p[i + 1][0], p[i + 1][1], 0, true, 1);
      ell(cx - 1, cy - 9, 2.8, 2.8, 0.1, true);
    });
    part(() => { ell(52 + X, 35 + fy, 2.4, 2.4, [0.6, 1.1]); });
    part(() => {
      ell(33 + X, 14, 11.5, 10.5, [0, 0.28]);
      poly([[22 + X, 14], [25 + X, 28], [29 + X, 25], [37 + X, 25], [41 + X, 28], [44 + X, 14]], 0);
      rect(30 + X, 4, 7, 3, 0);
      line(29 + X, 7, 37 + X, 7, 1);
      path(bez([24 + X, 14], [24 + X, 8], [28 + X, 6], [32 + X, 6], 6), 0.4, 0.4, 0.8, true);
    });
    const mx = 33 + X + tilt * 0.4, t5 = tilt * 0.5;
    part(() => {
      poly([[mx - 7, 11 + t5], [mx - 3, 9 + t5], [mx + 3, 9 + t5], [mx + 7, 11 + t5], [mx + 7, 20 + t5], [mx + 3, 25 + tilt * 0.6], [mx - 3, 25 + tilt * 0.6], [mx - 7, 20 + t5]],
        (x, y) => 1.08 - Math.max(0, x - mx) * 0.05 - Math.max(0, y - 21 - t5) * 0.06);
    });
    const y = 15 + tilt, side = tilt < -0.4 ? -1 : tilt > 0.4 ? 1 : 0;
    for (const m of [-1, 1]) {
      ell(mx + m * 3.3, y - 4.2, 1.6, 0.7, 0.2);
      line(mx + m * 1.8, y, mx + m * 4.8, y + side * m * 0.2, 0);
      if (side < 0) ell(mx + m * 2.6, y + 1, 0.5, 0.5, 0);
      if (side > 0) ell(mx + m * 4.6, y - 1, 0.5, 0.5, 0);
    }
    line(mx, y + 1.5, mx, y + 3, 0.3, false, 1); ell(mx, y + 3.4, 0.9, 0.5, 0.2);
    line(mx - 2, y + 6, mx + 2, y + 6, 0);
    if (side < 0) { ell(mx - 2.8, y + 5.4, 0.5, 0.5, 0); ell(mx + 2.8, y + 5.4, 0.5, 0.5, 0); }
    else if (side > 0) { ell(mx - 2.8, y + 6.8, 0.5, 0.5, 0); ell(mx + 2.8, y + 6.8, 0.5, 0.5, 0); }
    else line(mx - 1, y + 7.2, mx + 1, y + 7.2, 0.2, false, 1);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return noh_actor_mono;
},
function(){
const window_cleaner_mono = (() => {
  // 高層の窓拭き職人 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU;
    const p = 0.5 - 0.5 * Math.cos(a + 1.5);
    const bob = Math.sin(a * 2) * 0.8;
    const sx = 28 + p * 24, sy = 20 + Math.sin(a * 4) * 6;
    part(() => { rect(9, 8, 49, 36, [0.3, 0.75]); });
    part(() => {
      rect(12, 11, 43, 30, 0.5);
      for (let i = 0; i < 90; i++) ell(12 + (i * 17) % 43, 11 + (i * 11) % 30, 0.45, 0.45, i % 2 ? 0 : 0.9, true);
      rect(12, 11, sx - 12, 30, (x, y) => 0.78 + (y - 11) / 130);
      for (const [x, y, r] of [[19, 17, 3], [23, 16, 4], [27, 18, 3], [43, 31, 3], [47, 30, 3.6]]) {
        area(x - r - 1, y - r - 1, Math.min(sx - 1, x + r + 1), y + r, (i, j) => {
          const d = Math.sqrt((i - x) * (i - x) * 0.64 + (j - y) * (j - y));
          return d <= r && j <= y + 1 ? 1 : null;
        }, true);
        if (x < sx - 3) line(x - r, y + 1.5, x + r, y + 1.5, 0.3, true, 1);
      }
      for (const off of [10, 7]) line(sx - off, 40, sx - off + 12 > sx ? sx - 0.5 : sx - off + 12, 40 - Math.min(12, off - 0.5) * 2.5, 1, true, off === 10 ? 4 : 2);
      line(sx, 11, sx, 40, 0, true);
    });
    rect(33, 11, 2.5, 30, 0.7); line(33, 11, 33, 40, 0);
    for (const x of [8, 59]) { line(x, 5, x, 48 + bob, 0, false, 2); for (let y = 6; y < 46; y += 3) line(x - 0.5, y + bob % 2, x + 0.5, y + bob % 2 + 1, 0.8, true, 1); }
    const bx = sx - 13;
    part(() => {
      poly([[bx - 7, 37 + bob], [bx + 7, 37 + bob], [bx + 8, 52 + bob], [bx - 8, 52 + bob]], [0.05, 0.6]);
      line(bx, 39 + bob, bx, 49 + bob, 0, true);
      line(bx - 5, 38 + bob, bx - 3, 49 + bob, 1, true, 3); line(bx + 5, 38 + bob, bx + 3, 49 + bob, 1, true, 3);
    });
    part(() => { ell(bx, 32 + bob, 6, 6, [0.65, 1.15]); ell(bx - 5, 33 + bob, 1.6, 2, 0.8); });
    ell(bx + 1.4, 32.5 + bob, 0.7, 1.1, 0); ell(bx + 4.2, 32.5 + bob, 0.7, 1.1, 0);
    line(bx + 2, 35.5 + bob, bx + 4, 35.5 + bob, 0);
    part(() => {
      area(bx - 8, 22 + bob, bx + 8, 30 + bob, (x, y) => {
        const u = (x - bx) / 7, v = (y - 28 - bob) / 5.3;
        return u * u + v * v > 1 || y > 29.5 + bob ? null : 0.9 - u * 0.3 - v * 0.2;
      });
      line(bx, 23.5 + bob, bx, 28 + bob, 0, true);
    });
    part(() => { rect(bx - 7, 29 + bob, 16, 2, 0.85); });
    part(() => { path([[bx + 5, 40 + bob], [sx + 6, 34 + bob * 0.5], [sx + 1, sy + 7]], 2.6, 2, [0.1, 0.7]); });
    part(() => { seg(sx, sy + 2, sx + 1, sy + 7, 1.2, 1.2, 0.7); });
    part(() => { rect(sx - 1, sy - 6, 3, 13, [0.5, 1]); rect(sx + 2, sy - 7, 1.4, 15, 0); });
    part(() => { ell(sx + 1, sy + 7, 2.4, 2.2, 1); });
    if (p > 0.15) {
      const u = f % 16;
      if (u < 8) spark(sx - 7, 25, 3.2 - Math.floor(u / 3) * 0.8);
      if (u >= 8) spark(sx - 13, 16, 3.2 - Math.floor((u - 8) / 3) * 0.8);
    }
    part(() => {
      rect(7, 48 + bob, 54, 3, [0.55, 1.05]);
      for (const x of [9, 21, 33, 45, 57]) rect(x, 50 + bob, 2, 6, 0.65);
      part(() => {
        rect(7, 55 + bob, 54, 5, [0.05, 0.5]);
        for (let x = 11; x < 58; x += 8) rect(x, 57 + bob, 4, 1.2, 1, true);
      });
    });
    part(() => { poly([[47, 51 + bob], [56, 51 + bob], [54, 56 + bob], [49, 56 + bob]], [0.3, 0.9]); });
    path([[48, 51 + bob], [51, 48 + bob], [55, 51 + bob]], 0.4, 0.4, 0);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return window_cleaner_mono;
},
function(){
const cooper_mono = (() => {
  // 樽づくりの職人 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU, k = f % 12;
    const hit = k >= 5 && k < 8;
    const bx = 43, top = 25 + (hit ? 1 : 0), bot = 58;
    const half = y => 12 + Math.sin((y - 25) / 33 * Math.PI) * (hit ? 4 : 5);
    part(() => {
      area(bx - 20, top, bx + 20, bot, (x, y) => {
        const h = half(y), n = (x - bx) / h;
        if (n > 1 || n < -1) return null;
        return 0.72 - n * 0.36 - n * n * 0.25;
      });
      for (let i = 0; i < 14; i++) {
        const q = i * TAU / 14 + a * 6 / 14;
        if (Math.cos(q) <= 0.05) continue;
        const s = Math.sin(q);
        for (let y = top; y < bot - 1; y += 4) line(bx + s * half(y), y, bx + s * half(y + 4), y + 4, 0, true, 1);
      }
      for (const y of [top + 3, 36, 50, bot - 3]) {
        area(bx - 20, y - 2, bx + 20, y + 3, (x, j) => {
          const n = (x - bx) / half(j), yy = j - (1 - n * n) * 1.4;
          if (yy < y - 1.6 || yy >= y + 2.4) return null;
          if (yy < y - 0.9 || yy >= y + 1.7) return 0;
          return 0.4 - n * 0.35 + (n > -0.6 && n < -0.35 ? 0.5 : 0);
        }, true);
      }
      for (let i = 0; i < 5; i++) {
        const q = i * TAU / 5 + a;
        if (Math.cos(q) > 0.3) for (const y of [37.5, 51.5]) ell(bx + Math.sin(q) * 15, y, 0.6, 0.6, 1, true);
      }
    });
    part(() => { ell(bx, top, 12.5, 3.6, [0.6, 1.1]); ell(bx, top + 0.5, 9.5, 2.2, 0.15); });
    const hy = hit ? top + 1 : top - 1;
    part(() => {
      area(bx - 14, hy - 4, bx + 14, hy + 4, (x, y) => {
        const u = (x - bx) / 13.6, v = (y - hy) / 4, d = u * u + v * v;
        return d <= 1 && d > 0.55 && y >= hy - 1 ? 0.75 - u * 0.35 : null;
      });
    }, 1);
    part(() => {
      seg(14, 45, 11, 56, 4, 3, [0, 0.45]);
      seg(21, 45, 24, 56, 4, 3, [0, 0.45]);
    });
    part(() => { ell(10, 58, 4.6, 2.6, [0.05, 0.55]); part(() => { ell(25, 58, 4.6, 2.6, [0.05, 0.55]); }, 1); });
    part(() => { poly([[10, 29], [23, 28], [27, 36], [24, 48], [10, 48], [8, 38]], [0.75, 1.15]); });
    part(() => {
      poly([[15, 33], [24, 33], [27, 51], [12, 51]], [0.2, 0.6]);
      line(16, 33, 13, 28, 0); line(23, 33, 22, 28, 0);
      rect(16, 40, 8, 5, 0.1, true); rect(17, 41, 6, 3, 0.6, true);
    });
    part(() => { ell(18, 20 + (hit ? 1 : 0), 8, 8, [0.6, 1.1]); });
    const d = hit ? 1 : 0;
    part(() => {
      ell(17, 15 + d, 9, 5.5, [0, 0.4]);
      rect(8, 17 + d, 19, 2, 0.95);
      path([[9, 18 + d], [6, 21 + d], [6, 24 + d]], 1.4, 0.8, 0.95);
      line(9, 18 + d, 26, 18 + d, 0.2, true, 1);
    });
    ell(20.5, 22 + d, 0.8, 1.2, 0); ell(24.3, 22 + d, 0.6, 1.2, 0);
    line(19, 20 + d, 22, 20.5 + d, 0);
    ell(17.5, 24.5 + d, 1.4, 0.9, 0.45);
    ell(21.5, 26 + d, 3, 1.1, 0);
    const ang = k < 4 ? -1.3 - k * 0.03 : k === 4 ? -0.8 : hit ? -0.12 : -0.3 - (k - 8) * 0.25;
    const sh = [20, 33], hand = [29 + Math.cos(ang) * 3, 33 + Math.sin(ang) * 7];
    const head = [hand[0] + Math.cos(ang) * 10, hand[1] + Math.sin(ang) * 10];
    part(() => { seg(hand[0] - Math.cos(ang) * 2, hand[1] - Math.sin(ang) * 2, head[0], head[1], 1.4, 1.4, 0.8); });
    part(() => {
      const ex = -Math.sin(ang), ey = Math.cos(ang);
      seg(head[0] - ex * 3.6, head[1] - ey * 3.6, head[0] + ex * 3.6, head[1] + ey * 3.6, 3.4, 3.4, [0.2, 0.85]);
    });
    part(() => { path([sh, [19, 41], hand], 3.2, 2.4, [0.8, 1.15]); });
    part(() => { ell(hand[0], hand[1], 2.8, 2.6, [0.55, 1.05]); });
    if (hit) {
      spark(head[0] + 3, head[1] + 1, 4.5 - (k - 5));
      const r = (k - 5) * 3;
      line(48 + r, 19 - r * 0.5, 51 + r, 17 - r * 0.5, 0);
      line(52 + r, 24, 55 + r, 23, 0);
      line(44 + r, 16 - r, 45 + r, 13 - r, 0);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return cooper_mono;
},
function(){
const raise_hand_button_mono = (() => {
  // 会議の挙手ボタン 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const press = f >= 8 && f < 13;
    const jump = f >= 13 && f < 25 ? Math.sin((f - 13) / 12 * Math.PI) * 5 : f >= 25 && f < 29 ? Math.sin((f - 25) / 4 * Math.PI) * 2 : 0;
    const d = press ? 2 : 0;
    function round(y, c) {
      const o = [];
      [[52, y + 5, -1], [52, y + 26.5, 0], [14, y + 26.5, 1], [14, y + 5, 2]].forEach(([px, py, n]) => {
        for (let i = 0; i <= 5; i++) {
          const q = (n + i / 5) * Math.PI / 2;
          o.push([px + Math.cos(q) * 5.6, py + Math.sin(q) * 5.6]);
        }
      });
      poly(o, c);
    }
    part(() => { round(26, 0.08); });
    part(() => { round(22 + d, 0.3); });
    part(() => {
      round(20 + d, (x, y) => y < 23 + d ? 0.95 : 0.8 - (y - 20 - d) / 75 - (x - 33) / 160);
      line(13, 23.5 + d, 19, 23.5 + d, 1, true, 4); line(12.5, 26 + d, 12.5, 30 + d, 1, true, 3);
    });
    const Y = 3 + d - jump + (press ? 1 : 0);
    const wave = f >= 25 && f < 44 ? Math.sin((f - 25) * 0.9) * 0.16 : 0;
    const c = Math.cos(wave), s = Math.sin(wave);
    const R = (x, y) => [33 + (x - 33) * c - (y - 46) * s, 46 + Y + (x - 33) * s + (y - 46) * c];
    part(() => {
      for (const [x0, y0, x1, y1] of [[27, 36, 25, 23], [32, 35, 32, 19], [37, 36, 39, 21], [41, 39, 45, 27]]) {
        const p = R(x0, y0), q = R(x1, y1);
        part(() => { seg(p[0], p[1], q[0], q[1], 2.9, 2.6, [0.75, 1.25]); }, 2);
      }
      const t0 = R(28, 43), t1 = R(19, 35);
      part(() => { seg(t0[0], t0[1], t1[0], t1[1], 3.4, 2.6, [0.75, 1.25]); }, 2);
      const m = R(34, 41);
      ell(m[0], m[1], 10, 9, [0.75, 1.25]);
      poly([R(27, 45), R(41, 45), R(39, 49), R(29, 49)], 0.92);
      const l0 = R(29, 42), l1 = R(33, 45), l2 = R(34, 39), l3 = R(40, 40);
      line(l0[0], l0[1], l1[0], l1[1], 0.2, true, 1); line(l2[0], l2[1], l3[0], l3[1], 0.2, true, 1);
    }, 3);
    for (let i = 0; i < 3; i++) {
      const on = f >= 15 + i * 7 || f < 4;
      const x = 18 + i * 15, pop = f >= 15 + i * 7 && f < 18 + i * 7 ? 1.4 : 0;
      part(() => { ell(x, 10, 5 + pop, 5 + pop, on ? [0.75, 1.3] : [0, 0.3]); });
      if (on) { line(x - 2.4, 10, x - 0.6, 12, 0); line(x - 0.6, 12, x + 2.6, 8, 0); }
      else ell(x - 1.8, 8.2, 0.8, 0.7, 1);
      if (pop) spark(x + 5, 6, 2.4);
    }
    if (jump > 3) {
      line(14, 16, 17, 20, 0, false, 3); line(52, 16, 49, 20, 0, false, 3); line(10, 22, 14, 23, 0, false, 3); line(56, 22, 52, 23, 0, false, 3);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return raise_hand_button_mono;
},
function(){
const elephant_shrew_mono = (() => {
  // ハネジネズミ 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU;
    const c = a * 4, hop = Math.max(0, Math.sin(c)) * 4, y = -hop;
    const swing = Math.sin(c + 0.8);
    part(() => {
      const t = bez([20, 38 + y], [6, 40 + y], [5, 30 + y + swing * 4], [9 + swing * 2, 16 + y + swing * 3], 16);
      path(t, 1.7, 0.7, 0.7);
      for (let i = 2; i < 16; i += 2) ell(t[i][0], t[i][1], 0.4, 0.4, 0.1, true);
    });
    function hind(dx, col, ph) {
      const s = Math.sin(c + ph);
      const hip = [23 + dx, 41 + y], knee = [31 + dx + s * 2, 47 + y * 0.8], ankle = [20 + dx - s * 4, 52 + y * 0.4], toe = [28 + dx - s * 6, 56 - hop * 0.3 * (1 + s)];
      part(() => {
        seg(hip[0], hip[1], knee[0], knee[1], 4.4, 2, col);
        seg(knee[0], knee[1], ankle[0], ankle[1], 1.6, 1.2, col);
        seg(ankle[0], ankle[1], toe[0], toe[1], 1.2, 1.4, 0.82);
      });
    }
    function fore(x, col, ph) {
      const s = Math.sin(c + ph);
      part(() => { path([[x, 40 + y], [x + s * 3, 48 + y * 0.6], [x + 2 + s * 4, 55 - hop * 0.4]], 2, 1.1, col); });
    }
    hind(5, [0.05, 0.4], 1.2);
    fore(39, [0.05, 0.4], 2.6);
    part(() => {
      ell(28, 36 + y, 13, 10.5, [0.22, 0.82]);
      ell(35, 37 + y, 9, 8.5, [0.22, 0.82]);
      ell(31, 43.5 + y, 10, 4, 0.98, true);
      for (let i = 0; i < 30; i++) {
        const x = 18 + (i * 11) % 22, Y = 28 + (i * 7) % 13;
        line(x, Y + y, x - 2, Y + 1 + y, i % 2 ? 0 : 1, true, 1);
      }
      line(19, 34 + y, 36, 29 + y, 0.1, true);
    });
    hind(0, [0.35, 0.95], 0);
    fore(35, [0.35, 0.95], 3.4);
    const hy = y + Math.sin(c + 0.5);
    part(() => { ell(38, 18 + hy, 4.4, 6.4, [0.3, 0.7]); ell(38, 19 + hy, 2.4, 4.2, 0.8); });
    const q = a * 6, tx = 56 + Math.cos(q) * 3, ty = 30 + hy + Math.sin(q) * 3.4;
    part(() => {
      path(bez([46, 31 + hy], [52, 33 + hy], [54, 28 + hy + Math.sin(q - 1) * 3], [tx, ty], 12), 3.6, 1.4, [0.4, 1]);
      ell(42, 28 + hy, 9.5, 8.5, [0.35, 1]);
    });
    part(() => { ell(tx + 0.5, ty, 1.8, 1.8, [0, 0.4]); }, 1);
    part(() => { ell(45, 19 + hy, 4, 5.6, [0.35, 0.8]); ell(45, 20 + hy, 2.2, 3.6, 0.92); });
    ell(43.5, 27 + hy, 4.2, 4, 1);
    ell(44, 27 + hy, 2.8, 2.8, 0);
    ell(43, 26 + hy, 0.9, 0.9, 1); ell(45, 28 + hy, 0.4, 0.4, 1);
    ell(42, 33 + hy, 2, 1.2, 0.45, true);
    line(50, 32 + hy, 56, 36 + hy, 0, false, 1); line(49, 33 + hy, 53, 39 + hy, 0, false, 1);
    for (let i = 0; i < 3; i++) {
      const x = 56 - ((f * 3 + i * 17) % 48);
      if (x > 8) part(() => { rect(x, 60 + (i % 2) * 0.6, 4, 1, 0.2); }, 0);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return elephant_shrew_mono;
},
function(){
const ribbon_eel_mono = (() => {
  // ハナヒゲウツボ 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU;
    function spine(u) {
      const amp = 10 * Math.sin(Math.min(1, u * 1.3) * Math.PI / 2);
      return [30 + Math.sin(u * 7.4 - a * 2) * amp + u * 5, 54 - u * 37];
    }
    part(() => { ell(31, 56, 24, 5, [0.55, 1]); });
    ell(30, 53.5, 7.5, 2.4, 0, true);
    const pts = [];
    for (let i = 0; i <= 34; i++) pts.push(spine(i / 34));
    part(() => {
      for (let i = 2; i < 33; i++) {
        const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
        const nx = dy / L, ny = -dx / L;
        seg(p[0] + nx * 4, p[1] + ny * 4, q[0] + nx * 4, q[1] + ny * 4, 2, 2, 0.97);
      }
    });
    part(() => {
      for (let i = 0; i < 34; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3.6 + i / 34 * 0.6, 3.6 + (i + 1) / 34 * 0.6, [0, 0.6]);
      for (let i = 3; i < 33; i++) line(pts[i - 1][0] - 1.6, pts[i - 1][1], pts[i][0] - 1.6, pts[i][1], 1, true, 2);
    });
    const h = pts[34];
    const hx = h[0] + 2, hy = h[1] - 1;
    const gape = 1.6 + Math.sin(a * 4) * 1.2;
    part(() => { poly([[hx, hy + 1 + gape * 0.4], [hx + 12, hy + 1 + gape], [hx + 10, hy + 4 + gape], [hx, hy + 5]], [0.6, 1.1]); });
    if (gape > 1) line(hx + 3, hy + 2, hx + 10, hy + 2, 0);
    part(() => {
      ell(hx, hy, 6.4, 5.6, [0.05, 0.6]);
      poly([[hx - 1, hy - 5], [hx + 6, hy - 4], [hx + 14, hy - 1], [hx + 13, hy + 2], [hx + 2, hy + 2], [hx - 2, hy]], [0.75, 1.15]);
    });
    part(() => { ell(hx + 1, hy - 2, 2.6, 2.6, 1); }, 2);
    ell(hx + 1.6, hy - 2, 1.4, 1.6, 0);
    ell(hx + 1, hy - 2.8, 0.5, 0.5, 1);
    const fl = Math.sin(a * 3);
    part(() => {
      part(() => { ell(hx + 14, hy - 4 + fl, 2.2, 2.2, [0.7, 1.15]); }, 1);
      part(() => { ell(hx + 16, hy - 1, 1.8, 1.8, [0.7, 1.15]); }, 1);
      part(() => { ell(hx + 11, hy - 5 - fl, 1.8, 2.2, [0.7, 1.15]); }, 1);
      seg(hx + 11, hy - 1, hx + 14, hy - 3 + fl, 0.8, 0.8, 0.9);
    });
    line(hx + 10, hy + 4 + gape, hx + 12, hy + 7 + gape + fl, 0);
    part(() => {
      poly([[9, 57], [18, 54], [24, 52.5], [27, 55], [34, 55.5], [39, 53], [48, 55], [54, 57], [46, 60], [18, 60]], [0.6, 1.05]);
      for (let i = 0; i < 24; i++) ell(13 + (i * 13) % 37, 55 + (i * 3) % 5, 0.35, 0.35, i % 2 ? 1 : 0.1, true);
    });
    part(() => { ell(11, 56, 3.4, 2.6, [0.1, 0.75]); part(() => { ell(52, 57, 4, 3, [0.1, 0.75]); }, 1); });
    part(() => { path([[52, 54], [54, 49], [52 + Math.sin(a) * 1.5, 43]], 1.4, 0.8, 0.35); path([[53, 50], [58, 46 + Math.sin(a)]], 1.2, 0.6, 0.6); });
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48, x = 11 + i * 3 + Math.sin(a * 3 + i * 2), y = 46 - t * 0.7;
      part(() => { ell(x, y, 1.9, 1.9, 0); ell(x, y, 1.1, 1.1, 0.9); }, 0);
      ell(x - 0.5, y - 0.5, 0.3, 0.3, 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return ribbon_eel_mono;
},
function(){
const bee_eater_mono = (() => {
  // 虹色のハチクイ 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU;
    const PX = 24, PY = 36, CX = 40, CY = 21;
    const ease = t => t * t * (3 - 2 * t);
    let x = PX, y = PY, fly = false;
    if (f >= 16 && f < 24) { const t = ease((f - 15) / 9); x = PX + (CX - PX) * t; y = PY + (CY - PY) * t; fly = true; }
    else if (f >= 24 && f < 27) { x = CX; y = CY; fly = true; }
    else if (f >= 27 && f < 36) { const t = ease((f - 26) / 10); x = CX + (PX - CX) * t; y = CY + (PY - CY) * t; fly = true; }
    const shake = f >= 24 && f < 27;
    part(() => {
      path([[6, 53], [20, 50], [36, 51], [60, 46]], 2.8, 2, [0.1, 0.75]);
      path([[42, 50], [50, 56], [58, 57]], 1.6, 0.8, [0.1, 0.75]);
      for (let i = 0; i < 10; i++) line(9 + i * 5, 52 - i * 0.4, 12 + i * 5, 51 - i * 0.4, 0, true, 1);
    });
    for (const [lx, ly, dx, dy] of [[10, 53, -2, 5], [56, 46, 3, -5], [51, 56, -3, 3], [15, 50, 1, 7]]) {
      part(() => { seg(lx, ly, lx + dx, ly + dy, 2.4, 0.6, [0.35, 1]); line(lx, ly, lx + dx * 0.8, ly + dy * 0.8, 0, true, 1); });
    }
    const flap = fly ? Math.sin(f * Math.PI * 0.5) : 0;
    const hb = !fly && f < 16 ? Math.sin(a * 6) * 0.8 : 0;
    const caught = f >= 24 && f < 46;
    function wing(dir, lo) {
      part(() => {
        const tipY = y - 2 - dir * 16;
        poly([[x + 4, y - 3], [x + 2, tipY + 2], [x - 5, tipY], [x - 9, tipY + 7 * dir], [x - 6, y + 2]], [lo, lo + 0.55]);
        line(x - 1, y - 2, x - 4, tipY + 4 * dir, 0, true);
        line(x - 3, y, x - 7, tipY + 6 * dir, 0, true, 1);
      });
    }
    if (fly) wing(flap * 0.8 + 0.2, 0.2);
    part(() => {
      poly([[x - 6, y + 3], [x - 2, y + 8], [x - 11, y + 17], [x - 14, y + 14]], [0.15, 0.6]);
      seg(x - 10, y + 13, x - 17, y + 22, 1.3, 0.5, 0.1);
      line(x - 4, y + 6, x - 12, y + 15, 0, true, 1);
    });
    if (!fly) {
      line(x - 1, y + 9, x - 1, 49, 0); line(x + 4, y + 9, x + 4, 49, 0);
      line(x - 3, 49, x + 1, 49, 0); line(x + 2, 49, x + 6, 49, 0);
    }
    part(() => {
      poly([[x + 2, y - 8], [x + 8, y - 5], [x + 9, y + 3], [x + 5, y + 10], [x - 2, y + 11], [x - 7, y + 6], [x - 5, y - 2]], [0.25, 0.7]);
      ell(x + 5, y + 5, 4.5, 6, [0.75, 1.15], true);
    });
    const hx = x + 6, hy = y - 8 + hb + (shake ? (f % 2) * 0.8 : 0);
    part(() => {
      ell(hx, hy, 6.4, 5.8, [0.3, 0.85]);
      ell(hx - 1, hy - 4, 6, 3, 0.1, true);
      poly([[hx - 1, hy + 2], [hx + 6, hy + 1], [hx + 4, hy + 6], [hx, hy + 6]], 1, true);
    });
    rect(hx - 4, hy - 1, 10, 2, 0);
    line(hx - 3, hy + 1.6, hx + 5, hy + 1.6, 1);
    ell(hx + 1.6, hy - 0.8, 1.6, 1.6, 1); ell(hx + 2, hy - 0.6, 0.8, 0.9, 0);
    part(() => { path(bez([hx + 5, hy], [hx + 9, hy - 1], [hx + 13, hy], [hx + 15, hy + 4], 8), 1.6, 0.5, 0.05); });
    if (!fly) {
      part(() => {
        poly([[x - 2, y - 2], [x + 4, y + 1], [x + 1, y + 6], [x - 10, y + 12], [x - 8, y + 4]], [0.2, 0.75]);
        poly([[x - 4, y + 4], [x + 1, y + 6], [x - 10, y + 12]], 0.12, true);
        line(x - 2, y + 1, x - 8, y + 8, 0, true); line(x + 1, y + 3, x - 6, y + 9, 1, true, 1);
      });
    } else wing(flap, 0.45);
    function bee(bx, by) {
      const w = f % 2;
      part(() => { seg(bx, by - 2, bx - 2 + w, by - 7 + w, 1.2, 2.2, 1); part(() => { seg(bx + 2, by - 2, bx + 5 - w, by - 6, 1.2, 2, 0.9); }, 1); });
      part(() => {
        ell(bx + 1, by, 4.2, 3, 0.95);
        line(bx + 0.5, by - 3, bx + 0.5, by + 3, 0, true, 3); line(bx + 3, by - 3, bx + 3, by + 3, 0, true, 3);
      });
      line(bx + 5.5, by, bx + 6.5, by, 0);
      part(() => { ell(bx - 3, by, 2, 2, 0.1); });
      ell(bx - 3.3, by - 0.6, 0.5, 0.5, 1);
      line(bx - 3, by - 2, bx - 5, by - 4, 0);
    }
    if (caught) bee(Math.min(54, hx + 15), hy + 3);
    else if (f < 24) {
      const t = f / 24;
      bee(52 + Math.sin(a * 6) * 2 * (1 - t), 19 + Math.sin(a * 4) * 3 * (1 - t) - t);
    } else bee(52, 12);
    if (f >= 24 && f < 28) spark(55, 14, 28.5 - f);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return bee_eater_mono;
},
function(){
const larb_salad_mono = (() => {
  // ひき肉のハーブ和えラープ 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const lift = f < 10 ? 0 : f < 20 ? (f - 10) / 10 : f < 32 ? 1 : f < 42 ? (42 - f) / 10 : 0;
    const vein = (x0, y0, list) => { for (const [x, y] of list) path([[x0, y0], [(x0 + x) / 2 + 1, (y0 + y) / 2], [x, y]], 0.6, 0.3, 0.35, true); };
    part(() => { ell(33, 48, 28.5, 12, [0.45, 1]); ell(33, 47.5, 24, 9, 0.3); ell(33, 47, 22, 7.8, 0.85); });
    part(() => {
      poly([[7, 40], [8, 29], [13, 31], [16, 22], [24, 26], [31, 20], [38, 25], [46, 19], [51, 28], [58, 27], [59, 40], [53, 50], [33, 55], [13, 50]], [0.7, 1.12]);
      vein(33, 52, [[11, 33], [19, 26], [32, 24], [46, 23], [55, 31]]);
    });
    function meat(x, y, rx, ry, seed) {
      part(() => {
        ell(x, y, rx, ry, [0.05, 0.65]);
        const n = Math.round(rx * ry / 6);
        for (let i = 0; i < n; i++) {
          const q = i * 2.4 + seed, d = Math.sqrt((i + 0.5) / n) * 0.92;
          const X = x + Math.cos(q) * rx * d, Y = y + Math.sin(q) * ry * d;
          ell(X, Y, 2, 1.6, i % 3 ? 0.55 : 0.2, true);
          ell(X - 0.5, Y - 0.4, 0.8, 0.6, 0.85, true);
          if (i % 4 === 1) rect(X, Y, 1.4, 1.4, 1, true);
        }
      });
    }
    meat(31, 40, 18, 10.5, 0);
    function onion(x, y, r, q0) {
      part(() => {
        const p = [];
        for (let i = 0; i <= 8; i++) { const q = q0 + i * 0.36; p.push([x + Math.cos(q) * r, y + Math.sin(q) * r * 0.8]); }
        path(p, 1.4, 0.8, 1);
        for (let i = 0; i < 8; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 0.3, true, 1);
      });
    }
    function herb(x, y, q) {
      const c = Math.cos(q), s = Math.sin(q);
      part(() => {
        poly([[x - c * 5, y - s * 5], [x - s * 2.8, y + c * 2.8], [x + c * 5, y + s * 5], [x + s * 2.8, y - c * 2.8]], [0.15, 0.7]);
        line(x - c * 3, y - s * 3, x + c * 3, y + s * 3, 1, true, 1);
      });
    }
    onion(23, 37, 6, 2.6);
    onion(39, 41, 6.5, 0.2);
    onion(32, 34, 5, 3.6);
    herb(30, 31, -0.5);
    herb(36, 32, 0.6);
    herb(17, 41, 1.0);
    herb(44, 36, -0.9);
    herb(31, 45, 0.1);
    part(() => { path([[40, 34], [44, 32], [47, 33]], 1.5, 0.7, 0.1); line(41, 33, 45, 32, 1, true, 1); });
    part(() => {
      poly([[7, 46], [13, 44], [20, 50], [28, 48], [34, 52], [30, 58], [18, 59], [10, 55]], [0.65, 1.1]);
      vein(28, 56, [[11, 47], [18, 51], [27, 50]]);
    });
    const lx = 48 - lift * 2, ly = 50 - lift * 27;
    if (lift > 0.1) meat(lx - 2, ly - 1, 8, 5.5, 2);
    part(() => {
      poly([[lx - 13, ly - 1], [lx - 8, ly + 1], [lx - 3, ly + 3], [lx + 4, ly + 1], [lx + 11, ly - 5], [lx + 12, ly + 2], [lx + 7, ly + 8], [lx - 3, ly + 10], [lx - 10, ly + 6]], [0.7, 1.12]);
      vein(lx + 10, ly, [[lx - 9, ly + 4], [lx - 2, ly + 7]]);
    });
    if (lift > 0.1) {
      herb(lx - 3, ly - 5, -0.3);
      const t = f % 8;
      if (lift >= 1) part(() => { ell(lx - 8, ly + 12 + t * 1.4, 1.4, 1.8, [0.4, 1]); });
    }
    const gl = [[22, 39], [34, 38], [42, 43], [28, 43], [17, 52], [lx + 7, ly + 4]];
    for (let i = 0; i < gl.length; i++) {
      const t = (f + i * 8) % 24;
      if (t < 8) spark(gl[i][0], gl[i][1], t < 2 || t > 5 ? 1.3 : 2.2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return larb_salad_mono;
},
function(){
const pupusa_mono = (() => {
  // 具入り厚焼きププサ 1bit 12fps 48コマ
  const S = 156, U = S / 68, TAU = Math.PI * 2, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const LO = 9, HI = 144;

  // 階調バッファ（-1 は透明、0 は黒、1 は白、中間は網点）
  const pool = [];
  let depth = 0;
  function newLayer() { return { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 }; }
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  const root = newLayer();
  let cur = root;
  const post = [];
  function plot(i, x, y, v) {
    cur.t[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    if (x < cur.x0) cur.x0 = x;
    if (x > cur.x1) cur.x1 = x;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  // 座標は 68 単位系。fn(u, v) は階調か null を返す
  function grow(x0, x1, y) {
    if (x0 < cur.x0) cur.x0 = x0;
    if (x1 > cur.x1) cur.x1 = x1;
    if (y < cur.y0) cur.y0 = y;
    if (y > cur.y1) cur.y1 = y;
  }
  const IU = 1 / U;
  function span(y, xa, xb, c, fn, over) {
    const t = cur.t, v = (y + 0.5) * IU - 0.5;
    let lo = -1, hi = -1;
    for (let x = xa; x <= xb; x++) {
      const i = y * S + x;
      if (over && t[i] < 0) continue;
      const k = fn ? fn((x + 0.5) * IU - 0.5, v) : c;
      if (k === null) continue;
      t[i] = k < 0 ? 0 : k > 1 ? 1 : k;
      if (lo < 0) lo = x;
      hi = x;
    }
    if (lo >= 0) grow(lo, hi, y);
  }
  function area(x0, y0, x1, y1, fn, over) {
    const xa = Math.max(LO, Math.floor(x0 * U)), xb = Math.min(HI, Math.ceil((x1 + 1) * U));
    const ya = Math.max(LO, Math.floor(y0 * U)), yb = Math.min(HI, Math.ceil((y1 + 1) * U));
    for (let y = ya; y <= yb; y++) span(y, xa, xb, 0, fn, over);
  }
  const lerp = (c, k) => c[0] + (c[1] - c[0]) * (k < 0 ? 0 : k > 1 ? 1 : k);
  function ell(cx, cy, rx, ry, c, over) {
    const ex = rx + 0.3, ey = ry + 0.3, flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c : (x, y) => {
      const nx = (x - cx) / ex, ny = (y - cy) / ey;
      return lerp(c, 0.12 - 0.42 * nx - 0.52 * ny + 0.66 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
    };
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    const ya = Math.max(LO, Math.ceil((cy - ey + 0.5) * U - 0.5)), yb = Math.min(HI, Math.floor((cy + ey + 0.5) * U - 0.5));
    for (let y = ya; y <= yb; y++) {
      const ny = ((y + 0.5) * IU - 0.5 - cy) / ey, w = ex * Math.sqrt(Math.max(0, 1 - ny * ny));
      const xa = Math.max(LO, Math.ceil((cx - w + 0.5) * U - 0.5)), xb = Math.min(HI, Math.floor((cx + w + 0.5) * U - 0.5));
      span(y, xa, xb, k, fn, over);
    }
  }
  const cuts = [];
  function poly(p, c, over) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      if (q[0] < a) a = q[0];
      if (q[0] > e) e = q[0];
      if (q[1] < b) b = q[1];
      if (q[1] > f) f = q[1];
    }
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (x, y) => lerp(c, 0.5 - 0.34 * ((x - a) / (e - a || 1) * 2 - 1) - 0.34 * ((y - b) / (f - b || 1) * 2 - 1));
    const ya = Math.max(LO, Math.floor((b + 0.5) * U)), yb = Math.min(HI, Math.ceil((f + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      const v = (y + 0.5) * IU - 0.5 + 0.013;
      cuts.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > v) !== (yj > v)) cuts.push((p[j][0] - p[i][0]) * (v - yi) / (yj - yi) + p[i][0]);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        const xa = Math.max(LO, Math.ceil((cuts[k] + 0.49) * U - 0.5)), xb = Math.min(HI, Math.floor((cuts[k + 1] + 0.49) * U - 0.5));
        span(y, xa, xb, flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0, fn, over);
      }
    }
  }
  function rect(x, y, w, h, c, over) {
    const flat = typeof c === "number";
    const fn = flat ? null : typeof c === "function" ? c :
      (i, j) => lerp(c, 0.5 - 0.32 * ((i - x) / (w || 1) * 2 - 1) - 0.3 * ((j - y) / (h || 1) * 2 - 1));
    const xa = Math.max(LO, Math.ceil(x * U - 0.5)), xb = Math.min(HI, Math.ceil((x + w) * U - 0.5) - 1);
    const ya = Math.max(LO, Math.ceil(y * U - 0.5)), yb = Math.min(HI, Math.ceil((y + h) * U - 0.5) - 1);
    const k = flat ? (c < 0 ? 0 : c > 1 ? 1 : c) : 0;
    for (let j = ya; j <= yb; j++) span(j, xa, xb, k, fn, over);
  }
  // 太さが変化する線分（配列指定で円柱状の陰影）
  function seg(x0, y0, x1, y1, r0, r1, c, over) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const fn = (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.12) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y);
      return lerp(c, 0.55 - 0.6 * (ox * 0.55 + oy * 0.83) / (r || 1));
    };
    const RR = Math.max(r0, r1) + 0.5;
    const ya = Math.max(LO, Math.floor((Math.min(y0, y1) - RR + 0.5) * U)), yb = Math.min(HI, Math.ceil((Math.max(y0, y1) + RR + 0.5) * U));
    for (let y = ya; y <= yb; y++) {
      let u0 = 0, u1 = 1;
      if (dy > 0.01 || dy < -0.01) {
        const v = (y + 0.5) * IU - 0.5, p = (v - RR - y0) / dy, q = (v + RR - y0) / dy;
        u0 = Math.max(0, Math.min(p, q)); u1 = Math.min(1, Math.max(p, q));
        if (u0 > u1) continue;
      }
      const m = x0 + dx * u0, n = x0 + dx * u1;
      const xa = Math.max(LO, Math.floor((Math.min(m, n) - RR + 0.5) * U)), xb = Math.min(HI, Math.ceil((Math.max(m, n) + RR + 0.5) * U));
      span(y, xa, xb, 0, fn, over);
    }
  }
  function path(p, r0, r1, c, over) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c, over);
    }
  }
  // 実ピクセル幅 w の細線
  function line(x0, y0, x1, y1, c, over, w) {
    w = w || 2;
    const ax = (x0 + 0.5) * U, ay = (y0 + 0.5) * U, bx = (x1 + 0.5) * U, by = (y1 + 0.5) * U;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(ax + (bx - ax) * i / n - w / 2), Y = Math.round(ay + (by - ay) * i / n - w / 2);
      for (let j = 0; j < w; j++) {
        for (let k = 0; k < w; k++) {
          const x = X + k, y = Y + j, m = y * S + x;
          if (x < LO || x > HI || y < LO || y > HI || (over && cur.t[m] < 0)) continue;
          plot(m, x, y, c);
        }
      }
    }
  }
  function dot(x, y, r, c, over) { ell(x, y, r, r, c, over); }
  function bez(a, b, c, d, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      o.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return o;
  }
  function star(x, y, r, a, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const q = a - Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(q) * d, y + Math.sin(q) * d]);
    }
    poly(p, c);
  }
  const DISC = {};
  function disc(r) {
    if (!DISC[r]) {
      DISC[r] = [];
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && x * x + y * y <= r * r + 1) DISC[r].push(y * S + x);
    }
    return DISC[r];
  }
  // top の外周に黒い主線を引きながら base へ重ねる
  function composite(top, base, th, onEmpty) {
    if (top.x1 < 0) return;
    const t = top.t, b = base.t, d = disc(th), n = d.length;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let i = y * S + top.x0, end = y * S + top.x1; i <= end; i++) {
        const v = t[i];
        if (v < 0) continue;
        b[i] = v;
        if (th === 0 || (t[i - 1] >= 0 && t[i + 1] >= 0 && t[i - S] >= 0 && t[i + S] >= 0)) continue;
        for (let k = 0; k < n; k++) {
          const j = i + d[k];
          if (t[j] < 0 && (onEmpty || b[j] >= 0)) b[j] = 0;
        }
      }
    }
    const m = onEmpty ? th : 0;
    if (top.x0 - m < base.x0) base.x0 = top.x0 - m;
    if (top.x1 + m > base.x1) base.x1 = top.x1 + m;
    if (top.y0 - m < base.y0) base.y0 = top.y0 - m;
    if (top.y1 + m > base.y1) base.y1 = top.y1 + m;
  }
  // 別レイヤーに描いて主線つきで重ねる
  function part(fn, th) {
    const base = cur;
    const L = pool[depth] || (pool[depth] = newLayer());
    wipe(L);
    depth++;
    cur = L;
    fn();
    depth--;
    cur = base;
    composite(L, base, th === undefined ? 2 : th, false);
  }
  function fixed(L, fn) {
    if (L.x1 < 0) {
      const keep = cur;
      cur = L;
      fn();
      cur = keep;
    }
    composite(L, cur, 0, false);
  }
  function spark(x, y, r) { post.push([Math.round((x + 0.5) * U), Math.round((y + 0.5) * U), Math.max(2, Math.round(r * U))]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const THR = new Float32Array(64);
  for (let i = 0; i < 64; i++) THR[i] = (BM[i] + 0.5) / 64;
  const D2 = disc(2), edge = new Int32Array(NN);
  function begin() { wipe(root); cur = root; depth = 0; post.length = 0; }
  function flush() {
    const t = root.t;
    let n = 0;
    out.fill(0);
    for (let y = root.y0; y <= root.y1; y++) {
      const row = (y & 7) * 8;
      for (let x = root.x0, i = y * S + x; x <= root.x1; x++, i++) {
        const v = t[i];
        if (v < 0) continue;
        out[i] = v > THR[row + (x & 7)] ? WHITE : BLACK;
        if (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0) edge[n++] = i;
      }
    }
    // 全体の外周線
    for (let e = 0; e < n; e++) {
      for (let k = 0; k < D2.length; k++) {
        const j = edge[e] + D2[k];
        if (t[j] < 0) out[j] = BLACK;
      }
    }
    for (const [X, Y, r] of post) {
      for (let i = -r; i <= r; i++) {
        for (let k = -2; k <= 2; k++) {
          if (Math.abs(i) < r || Math.abs(k) < 2) { mark(X + i, Y + k, BLACK); mark(X + k, Y + i, BLACK); }
        }
      }
      for (let i = -r + 1; i <= r - 1; i++) {
        mark(X + i, Y, WHITE); mark(X, Y + i, WHITE);
        if (Math.abs(i) < r / 3) { mark(X + i, Y + 1, WHITE); mark(X + 1, Y + i, WHITE); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  function scene(f) {
    const a = f / N * TAU;
    const s = Math.max(0, Math.min(1, 0.55 - 0.75 * Math.cos(a + 1.4)));
    const sep = s * 9;
    const cx = 33, cy = 29;
    part(() => { ell(33, 48, 28.5, 12, [0.08, 0.6]); ell(33, 47, 24, 8.5, 0.5); });
    function half(m) {
      const ox = m * sep, lean = m * s;
      part(() => {
        const rim = dy => {
          const o = [];
          for (let i = 0; i <= 14; i++) {
            const q = Math.PI / 2 + m * -i * Math.PI / 14;
            o.push([cx + ox + Math.cos(q) * 20, cy + lean + dy + Math.sin(q) * 10]);
          }
          return o;
        };
        const top = rim(0), low = rim(6);
        poly(low, 0.1);
        poly(rim(5), 0.4);
        poly(rim(2.5), 0.45);
        poly(top, 0);
        poly(top.map(q => [cx + ox + (q[0] - cx - ox) * 0.93, cy + lean + (q[1] - cy - lean) * 0.9]), (x, y) => 0.93 - Math.max(0, (x - cx - ox) / 55 + (y - cy) / 30) * 0.55);
        for (const [dx, dy, rx, ry] of [[-10, -3, 4.5, 2.4], [-4, 4, 3.6, 1.8], [8, -4, 4, 2.2], [11, 3, 4.5, 2.2], [1, -2, 2.4, 1.4], [-14, 2, 2.4, 1.4]]) {
          const X = cx + dx + ox, Y = cy + dy + lean;
          if ((m < 0) !== (dx < 0) && s > 0.05) continue;
          ell(X, Y, rx, ry, 0.55, true);
          ell(X, Y, rx * 0.55, ry * 0.55, 0.15, true);
        }
        if (s > 0.05) {
          const fx = cx + ox;
          area(fx - 4, cy - 10, fx + 4, cy + 16, (x, y) => {
            const d = (x - fx) * m, yy = y - cy - lean, edge = 2.2 + Math.sin(y * 1.1) * 0.7;
            if (d < -0.3 || d > edge + 0.6 || yy < -8 || yy > 15) return null;
            if (d > edge) return 0;
            return yy < -6 || yy > 12 ? 0.75 : 1;
          }, true);
        }
      });
    }
    if (sep > 0.4) {
      part(() => {
        for (const [y, th, sag] of [[26, 2.2, 3], [32, 1.8, 4], [37, 1.4, 3]]) {
          const w = Math.max(0.6, th * (1 - s * 0.55));
          path(bez([cx - sep - 1, y], [cx - sep / 3, y + sag * s + 1], [cx + sep / 3, y + sag * s + 1], [cx + sep + 1, y], 10), w, w, 1);
        }
      });
    }
    half(-1);
    half(1);
    if (sep <= 0.4) path([[33, 20], [31, 24], [34, 29], [32, 33], [33, 38]], 0.4, 0.4, 0, true);
    part(() => {
      ell(20, 50, 12, 7, [0.55, 1.05]);
      ell(12, 52, 6, 5, [0.7, 1.1]);
      for (let i = 0; i < 24; i++) {
        const x = 9 + (i * 7) % 20, y = 45 + (i * 5) % 11;
        line(x, y, x + 3 + (i % 2), y + (i % 3) - 1, i % 5 === 0 || i % 7 === 0 ? 0 : i % 2 ? 1 : 0.15, true, 2);
      }
    });
    part(() => { path([[41, 55], [47, 52], [53, 53]], 2.4, 1, [0, 0.55]); path([[41, 55], [38, 54]], 1, 0.8, 0.9); line(44, 53, 49, 51.5, 1, true, 2); });
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (s < 0.2) continue;
      const x = 22 + i * 11 + Math.sin(t * 0.3 + i) * 2, y = 17 - t * 0.18;
      for (let k = 0; k < 6; k++) line(x + Math.sin(k * 1.1 + a * 2) * 1.2, y - k, x + Math.sin((k + 1) * 1.1 + a * 2) * 1.2, y - k - 1, 0, false, 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return pupusa_mono;
}
]);
