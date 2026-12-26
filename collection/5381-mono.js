window.pixelBatch("5381-mono",[
function(){
const balsam_pods_mono = (() => {
  // はじけるホウセンカの実 1bit 12fps 48コマ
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
    const a = f / N * TAU, sw = Math.sin(a) * 1.2;
    const burst = f >= 20 && f < 42;
    function leaf(x, y, x2, y2, w) {
      const mx = (x + x2) / 2, my = (y + y2) / 2, dx = x2 - x, dy = y2 - y, L = Math.hypot(dx, dy);
      const nx = -dy / L * w, ny = dx / L * w;
      part(() => {
        poly([[x, y], [mx + nx - dx * 0.12, my + ny - dy * 0.12], [x2, y2], [mx - nx - dx * 0.12, my - ny - dy * 0.12]],
          (u, v) => ((u - x) * nx + (v - y) * ny > 0 ? 0.35 : 0.7) - ((u - x) * dx + (v - y) * dy) / (L * L) * 0.15);
        line(x, y, x + dx * 0.85, y + dy * 0.85, 0, true);
        for (let i = 1; i <= 3; i++) {
          const t = i * 0.22, bx = x + dx * t, by = y + dy * t;
          line(bx, by, bx + dx * 0.14 + nx * 0.55, by + dy * 0.14 + ny * 0.55, 0, true, 1);
          line(bx, by, bx + dx * 0.14 - nx * 0.55, by + dy * 0.14 - ny * 0.55, 0, true, 1);
        }
      });
    }
    part(() => { path(bez([30, 61], [34, 46], [26, 30], [29 + sw, 17], 12), 2.6, 1.4, [0.3, 1]); });
    leaf(30, 52, 8, 43, 6);
    leaf(32, 55, 56, 50, 6);
    leaf(29, 29, 10, 20, 4.5);
    leaf(29, 24, 50, 13, 4.5);
    for (const [x, y] of [[29 + sw, 14], [20 + sw, 13]]) {
      if (x < 25) line(28 + sw, 21, x, y + 3, 0);
      part(() => {
        for (let i = 0; i < 5; i++) {
          const q = -Math.PI / 2 + i * TAU / 5;
          part(() => { ell(x + Math.cos(q) * 4, y + Math.sin(q) * 3.4, 3.8, 3.3, [0.35, 1]); }, 1);
        }
      });
      part(() => { ell(x, y, 2, 1.8, [0.7, 1.1]); });
      ell(x + 0.4, y + 0.3, 0.6, 0.6, 0);
    }
    function pod(x, y, s, j) {
      part(() => {
        const X = x + j;
        poly([[X - 1, y - 9 * s], [X + 4 * s, y - 4 * s], [X + 5.5 * s, y + 3 * s], [X + 2 * s, y + 8 * s], [X - 1, y + 11 * s], [X - 4 * s, y + 7 * s], [X - 6 * s, y + 2 * s], [X - 4 * s, y - 5 * s]], [0.4, 1.05]);
        path([[X - 1, y - 8 * s], [X - 2.4 * s, y], [X - 1, y + 9 * s]], 0.35, 0.35, 0, true);
        path([[X + 2 * s, y - 5 * s], [X + 2.6 * s, y + 1], [X + 1.5 * s, y + 6 * s]], 0.35, 0.35, 0, true);
        for (let i = 0; i < 7; i++) ell(X + Math.cos(i * 2.3) * 3.4 * s, y + Math.sin(i * 2.3) * 5.5 * s, 0.3, 0.3, 0.1, true);
        ell(X - 3.2 * s, y - 1.5 * s, 0.9 * s, 2 * s, 1);
      });
    }
    part(() => { seg(30, 34, 17, 29, 0.8, 0.7, 0.9); }, 1);
    pod(16, 36, 0.8, 0);
    part(() => { seg(29, 33, 43, 27, 0.8, 0.7, 0.9); }, 1);
    const cx = 44, cy = 36;
    if (!burst) {
      const s = f >= 42 ? 0.35 + (f - 42) * 0.12 : f < 6 ? 0.95 + f * 0.015 : 1.05 + (f - 6) * 0.012;
      const j = f > 11 && f < 20 ? (f % 2 ? 0.7 : -0.7) : 0;
      pod(cx, cy, Math.min(s, 1.2), j);
    } else {
      const t = f - 20, c = Math.min(1, (t + 1) / 4);
      for (const [dir, ang] of [[-1, 2.4], [1, 0.75], [-1, 3.6], [1, -0.4], [1, 1.75]]) {
        const p = [];
        for (let i = 0; i <= 10; i++) {
          const u = i / 10, th = ang + dir * u * u * 5 * c, r = 1.15 * (1 - u * 0.45);
          const last = p.length ? p[p.length - 1] : [cx, cy - 4];
          p.push([last[0] + Math.cos(th) * r, last[1] + Math.sin(th) * r]);
        }
        part(() => { path(p, 1.9, 0.9, [0.4, 1]); });
      }
      if (t < 17) {
        for (let i = 0; i < 10; i++) {
          const q = i * TAU / 10 + 0.3, r = 7 + t * (1.5 + (i % 3) * 0.4);
          const x = cx + Math.cos(q) * r, y = cy - 4 + Math.sin(q) * r + t * t * 0.04;
          if (x > 7 && x < 59 && y > 7 && y < 59) {
            part(() => { ell(x, y, 1.8, 1.6, [0, 0.45]); });
            ell(x - 0.6, y - 0.6, 0.4, 0.4, 1);
            if (t < 6) line(x - Math.cos(q) * 5, y - Math.sin(q) * 5, x - Math.cos(q) * 3, y - Math.sin(q) * 3, 0);
          }
        }
      }
      if (t < 4) spark(cx, cy - 3, 5.5 - t);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return balsam_pods_mono;
},
function(){
const mirage_oasis_mono = (() => {
  // 揺らぐ蜃気楼 1bit 12fps 48コマ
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
  const sky = newLayer();
  function scene(f) {
    const a = f / N * TAU;
    const fade = Math.max(0, Math.sin(a - 1.6));
    part(() => { ell(10, 27, 4.5, 4.5, [0.7, 1.15]); });
    for (let i = 0; i < 10; i++) {
      const q = i * TAU / 10 + a / 10;
      line(10 + Math.cos(q) * 6, 27 + Math.sin(q) * 6, 10 + Math.cos(q) * 7.6, 27 + Math.sin(q) * 7.6, 0);
    }
    const base = cur;
    wipe(sky);
    cur = sky;
    part(() => {
      ell(34, 13, 25, 5, (x, y) => 0.55 + (13 - y) * 0.06);
      ell(34, 11, 19, 3, 0.9);
      for (let i = 0; i < 5; i++) line(14 + i * 9 + Math.sin(a + i) * 1.5, 14 - (i % 2), 19 + i * 9 + Math.sin(a + i) * 1.5, 14 - (i % 2), 1, true);
      for (let i = 0; i < 4; i++) line(18 + i * 9 - Math.sin(a + i), 15.5, 22 + i * 9 - Math.sin(a + i), 15.5, 0, true, 1);
    });
    function palm(x, y, len, sc) {
      const tx = x + 4 * sc, ty = y + len;
      part(() => {
        path(bez([x, y], [x - 2, y + len * 0.4], [x + 2, y + len * 0.7], [tx, ty], 8), 2.4 * sc, 1.4 * sc, [0.15, 0.8]);
        for (let i = 1; i < 5; i++) line(x - 4, y + i * len / 5, x + 8, y + i * len / 5 - 0.5, 0, true);
      });
      for (const [dx, dy] of [[-12, -5], [-10, 4], [-3, 8], [7, 7], [12, 0], [9, -7]]) {
        part(() => {
          const p = bez([tx, ty], [tx + dx * sc * 0.3, ty + (dy + 5) * sc * 0.6], [tx + dx * sc * 0.8, ty + (dy + 4) * sc], [tx + dx * sc, ty + dy * sc * 0.6], 8);
          path(p, 2.3 * sc, 0.5, [0.05, 0.6]);
          for (let i = 0; i < 8; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 0.95, true, 1);
        }, 1);
      }
      part(() => { ell(tx - 1, ty, 2 * sc, 2 * sc, [0, 0.5]); ell(tx + 2, ty + 1, 2 * sc, 2 * sc, [0.3, 0.9]); });
    }
    palm(21, 15, 13, 0.85);
    palm(43, 14, 18, 0.95);
    cur = base;
    // 蜃気楼の揺らぎ：走査線ごとに横へずらして写す
    for (let y = 0; y < S; y++) {
      const gy = y / U;
      const amp = ((gy > 14 ? 1 : 0.4) + fade * 2.6 + (gy > 34 ? 1 : 0)) * U;
      const dx = Math.round(Math.sin(gy * 0.75 - a * 3) * amp * 0.9);
      if (fade > 0.2 && ((y + f) % 11) < fade * 7) continue;
      for (let x = LO; x <= HI; x++) {
        const v = sky.t[y * S + x], nx = x + dx;
        if (v >= 0 && nx >= LO && nx <= HI) plot(y * S + nx, nx, y, v);
      }
    }
    for (let i = 0; i < 3; i++) {
      const y = 40 + i * 3, x = 18 + i * 13 + Math.sin(a * 2 + i * 2) * 3;
      for (let k = 0; k < 11; k++) line(x + k, y + Math.sin(k * 0.9 + a * 4) * 0.8, x + k + 1, y + Math.sin((k + 1) * 0.9 + a * 4) * 0.8, 0, false, 1);
    }
    part(() => {
      poly([[5, 55], [12, 50], [22, 48], [32, 51], [43, 47], [53, 49], [61, 55], [58, 60], [8, 60]], [0.45, 0.95]);
      part(() => { poly([[7, 57], [20, 53], [34, 57], [46, 54], [59, 57], [57, 60], [9, 60]], [0.65, 1.05]); }, 1);
      line(22, 49, 30, 53, 1); line(43, 48, 52, 52, 1);
      for (let i = 0; i < 26; i++) ell(10 + (i * 19) % 47, 53 + (i * 7) % 7, 0.35, 0.35, i % 2 ? 1 : 0.1, true);
    });
    part(() => {
      seg(14, 50, 14, 43, 1.7, 1.7, [0.05, 0.7]); seg(14, 47, 11, 46, 1, 1, 0.25); seg(11, 46, 11, 43.5, 1, 1, 0.25);
      seg(14, 48, 17, 47, 1, 1, 0.25); seg(17, 47, 17, 44.5, 1, 1, 0.25);
      line(14, 43, 14, 49, 0.9, true, 1);
    });
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return mirage_oasis_mono;
},
function(){
const lichen_rock_mono = (() => {
  // 岩を彩る地衣類 1bit 12fps 48コマ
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
  const stone = newLayer();
  function scene(f) {
    const a = f / N * TAU, grow = (1 - Math.cos(a)) / 2;
    part(() => {
      fixed(stone, () => {
      poly([[5, 57], [7, 42], [14, 30], [23, 23], [36, 20], [48, 25], [56, 35], [61, 48], [59, 57], [50, 60], [15, 60]], [0.3, 0.78]);
      poly([[14, 30], [23, 23], [36, 20], [48, 25], [38, 31], [24, 32]], [0.75, 0.95], true);
      poly([[48, 25], [56, 35], [61, 48], [59, 57], [47, 59], [45, 43], [38, 31]], [0.12, 0.4], true);
      path([[24, 32], [21, 43], [25, 49], [23, 57]], 0.35, 0.35, 0, true);
      path([[45, 43], [39, 47], [40, 52]], 0.35, 0.35, 0, true);
      for (let i = 0; i < 90; i++) ell(8 + (i * 23) % 51, 24 + (i * 17) % 35, 0.35, 0.35, i % 3 ? 0 : 1, true);
      });
      function patch(x, y, r, dark, seed) {
        const R = r * (0.68 + 0.42 * grow);
        area(x - R - 2, y - R - 2, x + R + 2, y + R + 2, (i, j) => {
          const d = Math.sqrt((i - x) * (i - x) + (j - y) * (j - y) * 1.32);
          if (d > R + 1.6) return null;
          const q = Math.atan2(j - y, i - x);
          const e = R + Math.sin(q * 7 + seed) * 0.5 + Math.sin(q * 11 + seed * 2) * 0.35;
          if (d > e + 0.7) return null;
          if (d > e) return 0;
          if (d > e - 1.6) return dark ? 0.55 : 1;
          if (d > e * 0.55) return (Math.floor(q * 6 + seed) & 1) ? (dark ? 0.2 : 0.8) : (dark ? 0.05 : 0.55);
          if (d > e * 0.3) return dark ? 0 : 0.3;
          return dark ? 0.6 : 0.95;
        }, true);
      }
      patch(19, 40, 9, true, 1);
      patch(39, 30, 8, false, 3);
      patch(32, 49, 9.5, false, 5);
      patch(50, 46, 8, true, 2);
      patch(29, 28, 5, true, 4);
      patch(13, 53, 5.5, false, 2);
    });
    function cup(x, y, h) {
      const H = h * (0.3 + 0.7 * grow);
      part(() => {
        seg(x, y, x, y - H, 1.2, 1.4, [0.4, 1]);
        poly([[x - 1, y - H + 2], [x - 4, y - H - 2], [x + 4, y - H - 2], [x + 1, y - H + 2]], [0.45, 1.05]);
        ell(x, y - H - 2, 4, 1.8, 1);
        ell(x, y - H - 2, 2.6, 1, 0);
      });
      if (grow > 0.6) for (const s of [-3, 3]) part(() => { ell(x + s, y - H - 3.4, 1, 1, 0); }, 1);
    }
    cup(20, 29, 10);
    cup(27, 25, 13);
    cup(46, 28, 11);
    cup(53, 34, 7);
    part(() => {
      for (const [x, y, r] of [[9, 59, 3], [14, 60, 2.2], [54, 59, 3.4], [58, 60, 2]]) part(() => { ell(x, y, r, r * 0.8, [0.05, 0.8]); }, 1);
    });
    if (f % 24 < 8) spark(34, 22, 2.6 - Math.floor((f % 24) / 4));
    if ((f + 12) % 24 < 8) spark(57, 20, 2.6 - Math.floor(((f + 12) % 24) / 4));
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return lichen_rock_mono;
},
function(){
const shotel_blade_mono = (() => {
  // 三日月形の曲剣ショーテル 1bit 12fps 48コマ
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
    const a = f / N * TAU, bob = Math.sin(a) * 1.4;
    const cx = 34, cy = 31 + bob, R = 23, a0 = 150 * Math.PI / 180, span = 200 * Math.PI / 180;
    function at(s, off) {
      const q = a0 + span * s;
      return [cx + Math.cos(q) * (R + off), cy + Math.sin(q) * (R + off)];
    }
    const width = s => 4.6 * Math.pow(Math.max(0, 1 - Math.pow(s, 2.4)), 0.75) + 0.3;
    const outer = [], inner = [], mid = [];
    for (let i = 0; i <= 40; i++) {
      const s = i / 40;
      outer.push(at(s, width(s))); inner.push(at(s, -width(s))); mid.push(at(s, 0));
    }
    const g0 = (f % 24) / 24;
    part(() => {
      poly(outer.concat(inner.slice().reverse()), (x, y) => {
        const d = Math.hypot(x - cx, y - cy) - R;
        let q = Math.atan2(y - cy, x - cx) - a0;
        if (q < 0) q += TAU;
        const s = q / span, gl = Math.abs(s - (g0 * 1.15 - 0.07) - d * 0.006);
        if (gl < 0.045) return 1;
        if (gl < 0.065) return 0;
        return d > 0 ? 0.92 - d * 0.04 : 0.38 + d * 0.05 + 0.2 * Math.sin(s * 7);
      });
      for (let i = 0; i < 34; i++) line(mid[i][0], mid[i][1], mid[i + 1][0], mid[i + 1][1], 0, true);
      path(outer, 0.3, 0.3, 1, true);
    });
    const sp = at(Math.min(0.97, g0 * 1.15), width(Math.min(0.97, g0 * 1.15)));
    spark(sp[0], sp[1], 3.2);
    const h = at(0, 0), dx = 0.5, dy = 0.866;
    const E = [h[0] + dx * 14, h[1] + dy * 14];
    part(() => {
      seg(h[0], h[1], E[0], E[1], 2.8, 2.6, [0, 0.55]);
      for (let i = 2; i < 13; i += 2.4) line(h[0] + dx * i - 2.6, h[1] + dy * i + 1.5, h[0] + dx * i + 2.6, h[1] + dy * i - 1.5, 0.95, true);
    });
    part(() => {
      seg(h[0] - 6, h[1] + 3.6, h[0] + 6, h[1] - 3.6, 2, 2, [0.35, 1.05]);
      part(() => { ell(h[0] + 0.3, h[1] + 0.3, 1.7, 1.7, [0, 0.4]); }, 1);
      ell(h[0] - 0.2, h[1] - 0.2, 0.4, 0.4, 1);
    });
    part(() => { ell(E[0] + 0.5, E[1] + 0.8, 3.4, 3.2, [0.2, 1.1]); });
    const t = (f + 24) % 48;
    if (t >= 24 && t < 40) {
      const u = (t - 24) / 16;
      for (let k = 0; k < 3; k++) {
        const p = bez([42 + k * 5, 33 + k * 2], [52 + k * 3, 39], [51 + k * 2, 50], [34 + k * 5, 58 - k], 20);
        const from = Math.floor(Math.max(0, u - 0.5) * 2 * 20), to = Math.floor(Math.min(1, u * 2) * 20);
        for (let i = from; i < to; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 0, false, i > to - 8 ? 4 : 2);
      }
    } else {
      line(48, 46, 52, 50, 0); line(52, 44, 55, 47, 0);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return shotel_blade_mono;
},
function(){
const speargun_mono = (() => {
  // 水中銃 1bit 12fps 48コマ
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
    const ux = 0.866, uy = -0.5, vx = 0.5, vy = 0.866;
    const bob = Math.sin(a);
    const P = (s, n) => [9 + s * ux + n * vx, 40 + bob + s * uy + n * vy];
    const Q = (list, c) => poly(list.map(q => P(q[0], q[1])), c);
    const L = (s0, n0, s1, n1, c, over, w) => { const p = P(s0, n0), q = P(s1, n1); line(p[0], p[1], q[0], q[1], c, over, w); };
    const fired = f >= 12 && f < 36;
    let shift = 0;
    if (f >= 12 && f < 18) shift = (f - 11) * 3;
    else if (f >= 18 && f < 24) shift = 18;
    else if (f >= 24 && f < 36) shift = 18 * (36 - f) / 12;
    part(() => {
      Q([[-3, -1], [9, -2], [9, 4], [1, 5], [-3, 9]], [0, 0.55]);
      Q([[9, 2], [16, 2], [12, 17], [5, 16]], [0, 0.5]);
      for (let i = 0; i < 5; i++) L(10 - i * 0.9, 6.5 + i * 2, 13.4 - i * 0.9, 6.5 + i * 2, 0.95, true);
      L(-2, 0, 8, -1, 1, true);
    });
    const tr = f >= 10 && f < 16 ? 1.5 : 0;
    part(() => { path([P(15, 4), P(22, 6), P(19, 11), P(13, 11)], 1, 1, 0.7); });
    part(() => { path([P(17, 4), P(17 - tr, 8)], 1.2, 0.8, 0.9); }, 1);
    part(() => {
      const p = P(5, 1.5), q = P(41, 1.5);
      seg(p[0], p[1], q[0], q[1], 3.6, 3.2, [-0.05, 0.6]);
      L(8, 0, 39, 0, 1, true);
      for (let s = 20; s < 36; s += 4) L(s, 2, s + 1, 4, 0.8, true);
    });
    part(() => { Q([[38, -3], [44, -2], [44, 5], [38, 6]], [0.3, 1]); const c = P(41, 2); ell(c[0], c[1], 1, 1, 0); });
    part(() => {
      if (!fired) {
        for (const n of [-4.5, 5]) {
          const p = P(42, n < 0 ? -2 : 4), q = P(13, -3);
          seg(p[0], p[1], q[0], q[1], 0.9, 0.9, 0.4);
        }
        const q = P(13, -3);
        ell(q[0], q[1], 2, 2, 0.1);
      } else {
        const w = Math.sin(f * 2.2) * Math.max(0, 20 - f) * 0.4;
        path([P(42, -2), P(40 + w, -8), P(37, -2)], 1.1, 1.1, 0.4);
        path([P(42, 4), P(38 - w, 10), P(34, 5)], 1.1, 1.1, 0.4);
      }
    }, 1);
    const tail = 9 + shift, tip = 47 + shift;
    if (shift > 2 && tail > 41) L(41, -3.6, tail, -3.6, 0, false, 2);
    part(() => {
      const p = P(tail, -3.6), q = P(tip - 4, -3.6);
      seg(p[0], p[1], q[0], q[1], 1.2, 1.2, [0.6, 1.1]);
      Q([[tip + 5, -3], [tip - 4, -7], [tip - 2, -3], [tip - 4, 1]], [0.55, 1.15]);
      Q([[tip - 7, -3], [tip - 12, 1], [tip - 9, -3]], 0.5);
      L(tip - 2, -3.6, tip + 4, -3, 0, true, 1);
    });
    function bubble(x, y, r) {
      part(() => { ell(x, y, r + 0.3, r + 0.3, 0); ell(x, y, r - 0.3, r - 0.3, 0.9); }, 0);
      ell(x - r * 0.3, y - r * 0.3, 0.3, 0.3, 1);
    }
    if (f >= 12) {
      const t = f - 12;
      for (let i = 0; i < 11; i++) {
        const s = 26 + i * 3.4;
        if (s > 45 + shift || t > 20 + i) continue;
        const q = P(s, -3 + Math.sin(i * 2.1 + t * 0.6) * 4);
        bubble(q[0], q[1] - t * 0.5 - (i % 3), 1.2 + (i % 3) * 0.6);
      }
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % 48;
      bubble(40 + i * 6 + Math.sin(a * 3 + i * 2), 60 - t * 0.55, 1.6);
    }
    if (f >= 12 && f < 15) { const q = P(45, -3); spark(q[0], q[1], 4.5); }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return speargun_mono;
},
function(){
const taotie_mono = (() => {
  // 青銅に宿る饕餮 1bit 12fps 48コマ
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
  const slab = newLayer();
  function scene(f) {
    const a = f / N * TAU;
    const open = f < 16 ? 0 : f < 22 ? (f - 15) / 6 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    const o = open * 9;
    const glow = f >= 10 && f < 40;
    const Y = Math.sin(a);
    fixed(slab, () => {
      part(() => {
        poly([[9, 8], [57, 8], [60, 11], [60, 57], [57, 60], [9, 60], [6, 57], [6, 11]], [0.04, 0.36]);
        line(8, 10, 58, 10, 0.95, true); line(8, 58, 58, 58, 0, true);
        for (let x = 9; x < 56; x += 8) {
          for (const y of [12, 53]) {
            for (const [x0, y0, x1, y1] of [[0, 0, 5, 0], [0, 0, 0, 4], [0, 4, 5, 4], [5, 2, 5, 4], [2, 2, 5, 2]]) line(x + x0, y + y0, x + x1, y + y1, 0.85, true);
          }
        }
        for (let i = 0; i < 50; i++) ell(8 + (i * 29) % 50, 10 + (i * 13) % 48, 0.35, 0.35, i % 4 ? 0.9 : 0, true);
      });
    });
    for (const m of [1, -1]) {
      const X = x => 33 + (x - 33) * m;
      part(() => {
        const p = bez([X(24), 24 + Y], [X(20), 11 + Y], [X(5), 9 + Y], [X(8), 23 + Y], 14);
        path(p, 4, 1.4, [0.4, 1.1]);
        path(bez([X(8), 23 + Y], [X(9), 29 + Y], [X(16), 27 + Y], [X(14), 22 + Y], 8), 1.6, 0.8, [0.35, 1.05]);
        for (let i = 2; i < 12; i += 2) line(p[i][0] - 2, p[i][1] + 3, p[i][0] + 2, p[i][1] - 3, 0, true);
      });
      part(() => {
        poly([[X(14), 32 + Y], [X(7), 30 + Y], [X(9), 38 + Y], [X(7), 43 + Y], [X(16), 42 + Y]], [0.3, 0.85]);
        line(X(10), 33 + Y, X(14), 38 + Y, 0, true);
      });
    }
    part(() => {
      poly([[18, 40 + Y + o], [48, 40 + Y + o], [45, 50 + Y + o * 0.7], [38, 54 + Y + o * 0.6], [28, 54 + Y + o * 0.6], [21, 50 + Y + o * 0.7]], [0.25, 0.75]);
      line(27, 50 + Y + o * 0.65, 40, 50 + Y + o * 0.65, 1, true);
    });
    if (o > 0) {
      part(() => {
        rect(20, 42 + Y, 27, o + 2, 0);
        ell(33, 43 + Y + o, 8, Math.max(1, o * 0.35), 0.55);
      });
    }
    for (const x of [22, 41]) part(() => { poly([[x, 45 + Y + o], [x + 4, 45 + Y + o], [x + 2, 39 + Y + o]], 1); }, 1);
    part(() => {
      poly([[16, 21 + Y], [27, 17 + Y], [33, 20 + Y], [39, 17 + Y], [50, 21 + Y], [54, 31 + Y], [49, 43 + Y], [42, 45 + Y], [33, 43 + Y], [24, 45 + Y], [17, 43 + Y], [12, 31 + Y]], [0.3, 0.92]);
      path([[33, 20 + Y], [33, 27 + Y]], 1.2, 1.2, 0, true);
      poly([[33, 18.5 + Y], [37.5, 23 + Y], [33, 27.5 + Y], [28.5, 23 + Y]], 0, true);
      poly([[33, 20 + Y], [36, 23 + Y], [33, 26 + Y], [30, 23 + Y]], 1, true);
    });
    for (const m of [1, -1]) {
      const X = x => 33 + (x - 33) * m;
      part(() => { path(bez([X(29), 29 + Y], [X(24), 22 + Y], [X(17), 23 + Y], [X(14), 27 + Y], 10), 2.6, 1.2, [0.55, 1.15]); });
      part(() => { ell(X(22), 32 + Y, 6.2, 4.6, glow ? (f % 6 < 3 ? 1 : 0.8) : 0.95); });
      ell(X(22), 32 + Y, 3, 3.2, 0);
      if (glow) { ell(X(22), 32 + Y, 1.6, 2, 0.6); rect(X(22), 30 + Y, 1, 5, 0); }
      ell(X(22) - 1.5, 30.5 + Y, 0.7, 0.7, 1);
      if (glow && f % 12 < 6) spark(X(22), 32 + Y, 5.5);
      line(X(16), 38 + Y, X(21), 40 + Y, 0, true);
    }
    part(() => {
      poly([[30, 29 + Y], [36, 29 + Y], [37, 35 + Y], [42, 38 + Y], [39, 42 + Y], [33, 40 + Y], [27, 42 + Y], [24, 38 + Y], [29, 35 + Y]], [0.45, 1.05]);
      ell(29, 39 + Y, 1.4, 0.9, 0); ell(37.5, 39 + Y, 1.4, 0.9, 0);
      line(32.5, 31 + Y, 32.5, 36 + Y, 1, true);
    });
    part(() => {
      rect(20, 42 + Y, 27, 2, 1);
      for (let x = 22; x < 46; x += 4) line(x, 42 + Y, x, 44 + Y, 0, true);
      for (const x of [19, 43]) poly([[x, 43 + Y], [x + 5, 43 + Y], [x + 2.5, 51 + Y]], [0.8, 1.15]);
    });
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return taotie_mono;
},
function(){
const homunculus_mono = (() => {
  // フラスコの中の小人 1bit 12fps 48コマ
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
    const a = f / N * TAU, bob = Math.sin(a) * 2;
    part(() => { part(() => { ell(33, 39, 22.5, 21.5, 0.93); rect(26, 11, 15, 10, 0.93); }); });
    area(10, 17, 56, 59, (x, y) => {
      const u = (x - 33) / 20.5, v = (y - 39) / 19.5, d = u * u + v * v;
      const w = 22 + Math.sin(x * 0.4 + a * 2);
      if (d > 1 || y < w) return null;
      if (y < w + 0.8) return 0;
      if (y < w + 2.2) return 1;
      return 0.62 - d * 0.42 - (y - 39) / 90;
    }, true);
    rect(28, 13, 2, 9, 1);
    part(() => { rect(24, 9, 19, 4, [0.55, 1.1]); });
    part(() => { poly([[28, 4], [39, 4], [37, 9], [29, 9]], [0.15, 0.75]); ell(31, 6, 0.4, 0.4, 0); ell(35, 5.5, 0.4, 0.4, 0); });
    const tap = f % 12 < 6, hx = tap ? 51 : 47, y = bob;
    part(() => {
      path([[29, 44 + y], [26, 50 + y], [23, 52 + y + Math.sin(a * 2)]], 2.4, 1.6, [0.75, 1.1]);
      path([[34, 45 + y], [35, 51 + y], [32, 54 + y - Math.sin(a * 2)]], 2.4, 1.6, [0.75, 1.1]);
      path([[27, 39 + y], [21, 42 + y], [19, 38 + y]], 2, 1.5, [0.75, 1.1]);
    });
    part(() => { ell(31, 42 + y, 6, 6.5, [0.7, 1.2]); });
    part(() => { path([[35, 39 + y], [42, 42 + y], [hx, 36 + y]], 2, 1.6, [0.8, 1.1]); ell(hx, 35 + y, 2.6, 2.8, 1); });
    part(() => {
      ell(32, 30 + y, 10, 9, [0.72, 1.25]);
      path([[32, 22 + y], [34, 18 + y], [37, 19 + y]], 1.3, 0.6, 0.95);
    });
    const blink = f % 24 >= 20 && f % 24 < 23;
    for (const x of [29, 37]) {
      if (blink) line(x - 1.5, 31 + y, x + 1.5, 31 + y, 0);
      else { ell(x, 30.5 + y, 1.6, 2.2, 0); ell(x - 0.5, 29.6 + y, 0.6, 0.7, 1); }
    }
    ell(26, 34 + y, 1.8, 1, 0.5); ell(40, 34 + y, 1.8, 1, 0.5);
    ell(33, 35.5 + y, 1.5, 0.8, 0);
    if (tap) {
      const r = (f % 12) * 0.5;
      line(54 + r * 0.3, 30 + y - r, 55 + r * 0.6, 28 + y - r, 0);
      line(55 + r * 0.6, 35 + y, 57 + r * 0.6, 35 + y, 0);
      line(54 + r * 0.3, 40 + y + r, 55 + r * 0.6, 42 + y + r, 0);
    }
    [[18, 0, 1.8], [45, 13, 1.4], [23, 27, 1.2], [43, 34, 2], [38, 8, 1], [16, 40, 1.2]].forEach(b => {
      const t = (f + b[1]) % 48, by = 55 - t * 0.64, bx = b[0] + Math.sin(a * 3 + b[1]);
      if (by > 25) { ell(bx, by, b[2] + 0.3, b[2] + 0.3, 0, true); ell(bx, by, b[2] - 0.3, b[2] - 0.3, 1, true); }
    });
    path(bez([15, 39], [15, 29], [20, 25], [25, 22.5], 8), 0.6, 0.6, 1, true);
    ell(16, 43, 0.7, 0.7, 1); ell(17.5, 45.5, 0.6, 0.6, 1);
    line(50, 49, 45, 55, 1, true);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return homunculus_mono;
},
function(){
const amphisbaena_mono = (() => {
  // 双頭蛇アンフィスバエナ 1bit 12fps 48コマ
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
    const spin = f / N * TAU, cx = 33, cy = 33, R = 19;
    const at = (q, r) => [cx + Math.cos(q + spin) * r, cy + Math.sin(q + spin) * r];
    const h0 = -Math.PI / 2 - 0.66, h1 = -Math.PI / 2 + 0.66, len = TAU - (h1 - h0);
    const pts = [];
    for (let i = 0; i <= 36; i++) pts.push(at(h1 + len * i / 36, R));
    part(() => {
      for (let i = 0; i < 36; i++) {
        const u = (i + 0.5) / 36, r = 4 + Math.sin(u * Math.PI) * 2.4;
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, r, [0.18, 0.95]);
      }
      for (let i = 1; i < 36; i++) {
        const q = h1 + len * i / 36, p = at(q, R - 4.6), s = at(q, R - 1.6);
        ell((p[0] + s[0]) / 2, (p[1] + s[1]) / 2, 1.2, 1.2, 1, true);
        line(p[0], p[1], s[0], s[1], 0, true, 1);
        if (i % 3 === 0) {
          const d = at(q, R + 2);
          ell(d[0], d[1], 1.7, 1.7, 0, true);
          ell(d[0] - 0.4, d[1] - 0.4, 0.5, 0.5, 1, true);
        } else {
          const b0 = at(q - 0.03, R + 0.5), b1 = at(q + 0.05, R + 2), b2 = at(q - 0.03, R + 3.5);
          line(b0[0], b0[1], b1[0], b1[1], 0, true, 1); line(b1[0], b1[1], b2[0], b2[1], 0, true, 1);
        }
      }
    });
    const phase = f % 16 < 8;
    [[h0, 1, phase], [h1, -1, !phase]].forEach(([q, dir, out]) => {
      const H = (along, side) => at(q + dir * along / R, R + side);
      if (out) {
        const p = H(7, 0), b = H(11, 0), c = H(13.5, -2.4), d = H(13.5, 2.4);
        line(p[0], p[1], b[0], b[1], 0, false, 3);
        line(b[0], b[1], c[0], c[1], 0);
        line(b[0], b[1], d[0], d[1], 0);
      }
      part(() => {
        const p = H(0, 0), s = H(5, 0);
        seg(p[0], p[1], s[0], s[1], 6.6, 4.4, [0.35, 1.05]);
      });
      for (const p of [H(3, 3), H(3, -3)]) {
        part(() => { ell(p[0], p[1], 2, 2, 1); }, 2);
        ell(p[0], p[1], 0.9, 0.9, 0);
      }
      for (const s of [1.4, -1.4]) { const n = H(8, s); ell(n[0], n[1], 0.6, 0.6, 0); }
      const b0 = H(-2, 4), b1 = H(3, 5.5);
      line(b0[0], b0[1], b1[0], b1[1], 0, true);
    });
    if (f % 16 === 8 || f % 16 === 9) spark(cx, cy, 3.5);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return amphisbaena_mono;
},
function(){
const krampus_mono = (() => {
  // 鎖を鳴らすクランプス 1bit 12fps 48コマ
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
    const bob = Math.sin(a * 2) * 0.8, sw = Math.sin(a * 2);
    const FUR = [0, 0.36];
    const fur = (cx, cy, rx, ry) => {
      ell(cx, cy, rx, ry, FUR);
      const n = Math.round((rx + ry) * 0.8);
      for (let i = 0; i < n; i++) {
        const q = i * TAU / n, x = cx + Math.cos(q) * rx, y = cy + Math.sin(q) * ry;
        seg(x, y, x + Math.cos(q) * 2, y + Math.sin(q) * 2 + 1.5, 1.3, 0.3, 0.08);
      }
      for (let i = 0; i < rx * 2; i++) {
        const x = cx - rx * 0.75 + (i * 7) % (rx * 1.5), y = cy - ry * 0.7 + (i * 5) % (ry * 1.4);
        line(x, y, x - 1, y + 2, i % 2 ? 0.85 : 0, true, 1);
      }
    };
    part(() => {
      poly([[41, 24 + bob], [60, 22 + bob], [57, 46 + bob], [45, 48 + bob]], [0.45, 0.98]);
      for (let y = 27; y < 47; y += 4) line(40, y + bob, 62, y + bob - 1, 0, true);
      for (let x = 43; x < 60; x += 4) line(x, 23 + bob, x - 1, 47 + bob, 0.15, true);
      part(() => { seg(41, 24 + bob, 60, 22 + bob, 1.6, 1.6, [0.4, 1]); }, 1);
    });
    part(() => { seg(52, 22 + bob, 56, 14 + bob, 1.2, 0.8, 0.5); seg(48, 23 + bob, 48, 16 + bob, 1.4, 0.8, 0.5); });
    for (const x of [25, 41]) {
      const X = x + (x < 33 ? -2 : 2);
      part(() => { seg(x, 46, X, 55, 4.5, 3, FUR); });
      part(() => { poly([[X - 3, 54], [X + 3, 54], [X + 4, 60], [X - 4, 60]], [0.45, 1]); line(X, 57, X, 60, 0, true); });
    }
    part(() => { fur(33, 39 + bob, 13, 12); });
    part(() => { path([[43, 33 + bob], [50, 40 + bob], [46, 47 + bob]], 3.8, 3, [0.05, 0.45]); part(() => { ell(46, 48 + bob, 3, 3, [0.35, 1]); }, 1); });
    for (const m of [1, -1]) {
      const X = x => 31 + (x - 31) * m;
      part(() => {
        const p = bez([X(24), 16 + bob], [X(20), 5 + bob], [X(7), 6 + bob], [X(11), 18 + bob], 14);
        path(p, 3.6, 0.8, [0.5, 1.1]);
        for (let i = 2; i < 13; i += 2) line(p[i][0] - 2, p[i][1] + 2.4, p[i][0] + 2, p[i][1] - 2.4, 0, true);
      });
      part(() => { poly([[X(21), 23 + bob], [X(14), 21 + bob], [X(21), 29 + bob]], 0.35); });
    }
    part(() => { fur(31, 23 + bob, 11, 10); });
    part(() => { ell(31, 26 + bob, 8, 8, [0.3, 0.9]); });
    for (const m of [1, -1]) {
      const X = x => 31 + (x - 31) * m;
      ell(X(27), 24 + bob, 2, 1.4, 1); ell(X(27), 24 + bob, 0.7, 0.9, 0);
      seg(X(23), 19 + bob, X(29), 22 + bob, 1.4, 0.8, 0);
    }
    part(() => { ell(31, 26.8 + bob, 2.3, 1.6, [0.05, 0.6]); }, 1);
    ell(30.3, 26.2 + bob, 0.5, 0.4, 1);
    ell(31, 31.5 + bob, 6.8, 2.8, 0);
    for (const x of [27, 35]) poly([[x - 0.6, 29.8 + bob], [x + 1.6, 29.8 + bob], [x + 0.5, 33 + bob]], 1);
    const tx = Math.sin(a * 3) * 2;
    part(() => {
      path([[31, 32.5 + bob], [31, 38 + bob], [31 + tx, 43.5 + bob]], 2.3, 1.9, [0.2, 0.7]);
      line(31, 33 + bob, 31 + tx * 0.6, 41 + bob, 0, true, 2);
    }, 2);
    const hx = 14 + sw, hy = 35 + bob - Math.abs(sw) * 2;
    part(() => { path([[23, 34 + bob], [15, 41 + bob], [hx, hy]], 3.8, 3, [0, 0.45]); });
    let x = hx, y = hy + 3;
    for (let i = 0; i < 7; i++) {
      const ang = Math.PI / 2 + Math.sin(a * 2 - i * 0.45) * 0.55 * (i / 6 + 0.3);
      const X = x, Y = y;
      part(() => {
        if (i % 2) seg(X, Y - 0.5, X + Math.cos(ang) * 2.5, Y + Math.sin(ang) * 2.5, 1, 1, 0.7);
        else { ell(X, Y + 1, 2.3, 2.6, [0.5, 1.1]); ell(X, Y + 1, 0.7, 1.1, 0); }
      }, 1);
      x += Math.cos(ang) * 3; y += Math.sin(ang) * 3;
      if (y > 57) break;
    }
    part(() => { ell(hx, hy, 3.4, 3.2, [0.35, 1]); });
    if (f % 12 < 3) { line(8, 52, 6, 50, 0); line(8, 56, 5, 57, 0); }
    const t = f % 24;
    if (t < 18) {
      const bx = 22 - t * 0.8, by = 30 + bob - t * 0.15;
      part(() => {
        ell(bx, by, 1.5 + t * 0.14, 1.3 + t * 0.12, 1);
        if (t > 5) ell(bx - 3, by - 2, 1 + t * 0.08, 1 + t * 0.07, 0.94);
      }, 2);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return krampus_mono;
},
function(){
const tea_stone_mill_mono = (() => {
  // 抹茶を挽く茶臼 1bit 12fps 48コマ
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
    function drum(cy, rx, ry, h) {
      part(() => {
        area(33 - rx, cy, 33 + rx, cy + h + ry, (x, y) => {
          const nx = (x - 33) / rx;
          if (nx > 1 || nx < -1) return null;
          if (y > cy + h + ry * Math.sqrt(1 - nx * nx)) return null;
          return 0.28 - nx * 0.28 - Math.max(0, nx * nx - 0.6) * 0.4;
        });
        ell(33, cy, rx, ry, 0.72);
        ell(33, cy, rx - 2.5, ry - 1.4, 0.38);
        for (let i = 0; i < 40; i++) ell(33 - rx + (i * 11) % (rx * 2), cy + 2 + (i * 7) % (h + 2), 0.35, 0.35, i % 3 ? 0 : 0.9, true);
        line(33 - rx, cy, 33 - rx * 0.6, cy + ry, 0.95, true); line(33 - rx * 0.6, cy + ry, 33, cy + ry + 0.5, 0.95, true);
      });
    }
    part(() => {
      ell(33, 53, 28, 7.5, [0.35, 0.85]);
      ell(33, 51.5, 24.5, 5, 0.25);
    });
    drum(41, 21, 6, 8);
    part(() => {
      ell(33, 40, 18.5, 5.2, [0.65, 1.1]);
      for (let i = 0; i < 40; i++) ell(16 + (i * 13) % 35, 38 + (i * 3) % 7, 0.35, 0.35, i % 2 ? 1 : 0.1, true);
    });
    drum(27, 16, 6, 10);
    for (let x = 20; x < 48; x += 4) line(x, 35, x, 40, 0, true);
    part(() => { ell(29, 26, 4, 1.8, 0); });
    ell(29, 26, 2.5, 1, 0.9);
    const hx = 33 + Math.cos(a) * 21, hy = 25 + Math.sin(a) * 7;
    const sx = 33 + Math.cos(a) * 9, sy = 26 + Math.sin(a) * 3;
    part(() => { ell(33, 26, 3, 1.5, 0.2); });
    part(() => { seg(sx, sy, hx, hy, 2.2, 2.2, [0.3, 0.95]); line(sx, sy, hx, hy, 0, true, 1); });
    part(() => { seg(hx, hy + 1, hx, hy - 10, 2.6, 2.6, [0.55, 1.15]); ell(hx, hy - 10, 2.6, 1.4, 1); line(hx - 2, hy - 8.5, hx + 2, hy - 8.5, 0, true); });
    for (let i = 0; i < 18; i++) {
      const t = (f * 2 + i * 11) % 48 / 48;
      const q = 0.15 + ((i * 7) % 18) / 18 * (Math.PI - 0.3);
      const x = 33 + Math.cos(q) * (17 + t * 5), y = 33 + Math.sin(q) * 6 + t * t * 14;
      part(() => { ell(x, y, i % 3 ? 0.5 : 0.8, i % 3 ? 0.5 : 0.8, i % 3 ? 0 : 1); }, i % 3 ? 0 : 1);
    }
    const grow = 0.7 + 0.3 * (1 - Math.cos(a)) / 2;
    for (const [x, y, r] of [[12, 52, 6], [54, 53, 5.5], [25, 56, 5], [43, 57, 4.5]]) {
      part(() => {
        const R = r * grow;
        poly([[x - R, y + 2], [x - R * 0.4, y - R * 0.45], [x, y - R * 0.7], [x + R * 0.5, y - R * 0.35], [x + R, y + 2], [x + R * 0.4, y + 3], [x - R * 0.4, y + 3]], [0.5, 1.15]);
        for (let i = 0; i < 7; i++) ell(x + Math.cos(i * 2.4) * R * 0.5, y + 0.5 + Math.sin(i * 2.4) * R * 0.3, 0.3, 0.3, 0, true);
      });
    }
    if (f % 16 < 6) spark(49, 45, 2.6 - Math.floor(f % 16 / 2) * 0.6);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return tea_stone_mill_mono;
}
]);
