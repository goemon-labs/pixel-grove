window.pixelBatch("4371-mono",[
function(){
const water_polo_cap_ball_mono = (() => {
  // 水球 1bit 12fps 48コマ
  const Z = 1, DX = 0, DY = 0;
  const S = 156, N = 48, TAU = Math.PI * 2, HOLE = -9;
  const K = (S / 70) * Z, OX = (S - 70 * K) / 2 + DX * K, OY = (S - 70 * K) / 2 + DY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
  const T = new Float32Array(S * S), L = new Float32Array(S * S).fill(-1);
  const post = [], edge = [];
  let cur = T, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dx0 = (u) => OX + (u + 0.5) * K - 0.5;
  const dy0 = (v) => OY + (v + 0.5) * K - 0.5;
  const ux = (X) => (X + 0.5 - OX) / K - 0.5;
  const uy = (Y) => (Y + 0.5 - OY) / K - 0.5;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(X, Y, t) {
    const i = Y * S + X;
    cur[i] = t === HOLE ? -1 : t < 0 ? 0 : t;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function span(Y, v, ua, ub, c) {
    const a = Math.max(1, Math.ceil(dx0(ua))), b = Math.min(S - 2, Math.floor(dx0(ub)));
    for (let X = a; X <= b; X++) {
      const t = typeof c === "function" ? c(ux(X), v, X, Y) : c;
      if (t !== null) set(X, Y, t);
    }
  }
  function rows(va, vb, fn) {
    const a = Math.max(1, Math.ceil(dy0(va))), b = Math.min(S - 2, Math.floor(dy0(vb)));
    for (let Y = a; Y <= b; Y++) fn(Y, uy(Y));
  }
  function ell(cx, cy, rx, ry, c) {
    rows(cy - ry, cy + ry, (Y, v) => {
      const h = 1 - ((v - cy) / ry) * ((v - cy) / ry);
      if (h < 0) return;
      const w = rx * Math.sqrt(h);
      span(Y, v, cx - w, cx + w, c);
    });
  }
  function poly(p, c) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    rows(a, b, (Y, v) => {
      const xs = [], w = v + 0.001;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const q = p[i], r = p[j];
        if ((q[1] > w) !== (r[1] > w)) xs.push(q[0] + ((r[0] - q[0]) * (w - q[1])) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, v, xs[i], xs[i + 1], c);
    });
  }
  // 整数グリッド指定の角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x0 = x - 0.5, x1 = x + w - 0.5, y0 = y - 0.5, y1 = y + h - 0.5;
    rows(y0, y1, (Y, v) => {
      let inset = 0;
      const d = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (d > 0) inset = r - Math.sqrt(Math.max(0, r * r - d * d));
      span(Y, v, x0 + inset, x1 - inset, c);
    });
  }
  // 両端が丸い太線（c には位置 t も渡る）
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    rows(Math.min(y0, y1) - R, Math.max(y0, y1) + R, (Y, v) => {
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - R - y0) / dy, q = (v + R - y0) / dy;
        ta = clamp(Math.min(p, q)); tb = clamp(Math.max(p, q));
      }
      const a = Math.max(1, Math.ceil(dx0(Math.min(x0 + dx * ta, x0 + dx * tb) - R)));
      const b = Math.min(S - 2, Math.floor(dx0(Math.max(x0 + dx * ta, x0 + dx * tb) + R)));
      for (let X = a; X <= b; X++) {
        const u = ux(X), t = clamp(((u - x0) * dx + (v - y0) * dy) / l);
        const ex = x0 + t * dx - u, ey = y0 + t * dy - v, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r) continue;
        const k = typeof c === "function" ? c(u, v, X, Y, t) : c;
        if (k !== null) set(X, Y, k);
      }
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, c);
  }
  // 部品ごとに描き、内側に黒い主線を入れてから重ねる
  function part(draw, rim = 2) {
    cur = L; bx0 = by0 = S; bx1 = by1 = -1;
    draw();
    cur = T;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (L[i] < 0) continue;
        T[i] = L[i];
        if (rim && (L[i - 1] < 0 || L[i + 1] < 0 || L[i - S] < 0 || L[i + S] < 0)) edge.push(i);
      }
    }
    for (const i of edge) {
      T[i] = 0;
      if (rim > 1) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (L[j] >= 0) T[j] = 0;
      }
      if (rim > 2) {
        for (const j of [i - 2, i + 2, i - 2 * S, i + 2 * S, i - S - 1, i - S + 1, i + S - 1, i + S + 1]) {
          if (j >= 0 && j < S * S && L[j] >= 0) T[j] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) L.fill(-1, y * S + bx0, y * S + bx1 + 1);
  }
  // 球面の陰影
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    return lo + (hi - lo) * clamp(0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  };
  // 円柱の陰影（左寄りにハイライト）
  const tube = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * (u < 0.3 ? 0.4 + u * 2 : clamp(1 - (u - 0.3) * 1.45));
  };
  // 仕上げ後に載せる十字の輝き（r は実ピクセル）
  function spark(x, y, r) { post.push([0, Math.round(dx0(x)), Math.round(dy0(y)), Math.round(r)]); }
  // 黒縁の白い粒
  function drop(x, y, r = 1) { post.push([1, Math.round(dx0(x)), Math.round(dy0(y)), r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function begin() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > BM[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (T[i - 1] > 0.02 || T[i + 1] > 0.02 || T[i - S] > 0.02 || T[i + S] > 0.02) out[i] = BLACK;
      }
    }
    for (const [kind, x, y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let w = -1; w <= 1; w++) { mark(x + i, y + w, BLACK); mark(x + w, y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(x + i, y, WHITE); mark(x, y + i, WHITE); }
        if (r > 3) for (let i = -1; i <= 1; i++) { mark(x + i, y + i, WHITE); mark(x + i, y - i, WHITE); }
      } else {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r + 1) mark(x + i, y + j, WHITE);
            else if (d <= (r + 1) * (r + 1) + 1) mark(x + i, y + j, BLACK);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = (f + 14) % N;
    const air = t < 34 ? Math.sin(t * Math.PI / 34) : 0;
    const by = 43 - 28 * air, bx = 45;
    const bob = 1.2 * Math.sin(f * TAU / 24);
    part(() => ell(35, 54, 29, 10, (x, y, X, Y) => (Y % 4 === 0 && hash(X >> 3, Y) > 0.55 ? 0.95 : y > 57 ? 0.18 : 0.38)), 2);
    for (let i = 0; i < 6; i++) {
      const x = [11, 22, 36, 55, 29, 48][i], y = [54, 59, 61, 57, 48, 62][i];
      const dx = 2 * Math.sin(f * TAU / 24 + i);
      line(x - 3 + dx, y, x + 3 + dx, y, 0.45, 1);
    }
    const cy = 46 + bob;
    part(() => ell(21, cy, 14, 17, (x, y) => (y > cy + 2 ? null : sph(21, cy, 14, 17, 0.55, 1.25)(x, y))), 3);
    path([[21, cy - 16], [18, cy - 8], [17, cy]], 0.5, 0);
    path([[21, cy - 16], [26, cy - 10], [29, cy - 2]], 0.5, 0);
    part(() => box(7, cy - 1, 29, 4, 0.2, 1), 2);
    part(() => ell(14, cy - 3, 5.2, 5.8, 0.25), 2);
    part(() => ell(14, cy - 3, 3, 3.4, 1), 1);
    for (const q of [[-1.1, -1], [1.1, -1], [0, 1.2]]) ell(14 + q[0], cy - 3 + q[1], 0.6, 0.6, 0);
    line(14, cy + 2.5, 17, cy + 8, 0.8, 1);
    // ボール
    part(() => ell(bx, by, 11.8, 11.8, (x, y, X, Y) => {
      const k = sph(bx, by, 11.8, 11.8, 0.3, 1.05)(x, y);
      return X % 3 === 0 && Y % 3 === 0 ? k - 0.4 : k;
    }), 3);
    const a = t * TAU / 17;
    for (const k of [0, Math.PI / 2]) {
      const p = [];
      for (let i = -8; i <= 8; i++) {
        const u = i / 8 * 1.45;
        const x = Math.sin(u) * 11, y = Math.cos(u) * 11 * 0.45 * Math.cos(k);
        p.push([bx + x * Math.cos(a + k) - y * Math.sin(a + k), by + x * Math.sin(a + k) + y * Math.cos(a + k)]);
      }
      path(p, 0.6, 0);
    }
    ell(bx - 4.6, by - 5.8, 1.8, 1.4, 1);
    if (t >= 34 || t < 8) {
      const u = t >= 34 ? (t - 34) / 22 : (t + 14) / 22;
      for (const q of [[-17, -14], [-12, -19], [13, -17], [17, -10], [-19, -6], [19, -3]]) {
        const x = bx + q[0] * (0.55 + 0.45 * u), y = 50 + q[1] * Math.sin(Math.min(1, u) * 2.4);
        drop(x, y, 2);
      }
    }
    if (by > 36) {
      for (const q of [[-13, 0], [-8, 2], [-2, 3], [4, 2], [9, 0]]) {
        part(() => line(bx + q[0], 53 + q[1], bx + q[0] + 5, 53 + q[1], 1.4, 1), 1);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return water_polo_cap_ball_mono;
},
function(){
const hammer_throw_mono = (() => {
  // ハンマー投げの鉄球 1bit 12fps 48コマ
  const Z = 1, DX = 0, DY = 0;
  const S = 156, N = 48, TAU = Math.PI * 2, HOLE = -9;
  const K = (S / 70) * Z, OX = (S - 70 * K) / 2 + DX * K, OY = (S - 70 * K) / 2 + DY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
  const T = new Float32Array(S * S), L = new Float32Array(S * S).fill(-1);
  const post = [], edge = [];
  let cur = T, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dx0 = (u) => OX + (u + 0.5) * K - 0.5;
  const dy0 = (v) => OY + (v + 0.5) * K - 0.5;
  const ux = (X) => (X + 0.5 - OX) / K - 0.5;
  const uy = (Y) => (Y + 0.5 - OY) / K - 0.5;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(X, Y, t) {
    const i = Y * S + X;
    cur[i] = t === HOLE ? -1 : t < 0 ? 0 : t;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function span(Y, v, ua, ub, c) {
    const a = Math.max(1, Math.ceil(dx0(ua))), b = Math.min(S - 2, Math.floor(dx0(ub)));
    for (let X = a; X <= b; X++) {
      const t = typeof c === "function" ? c(ux(X), v, X, Y) : c;
      if (t !== null) set(X, Y, t);
    }
  }
  function rows(va, vb, fn) {
    const a = Math.max(1, Math.ceil(dy0(va))), b = Math.min(S - 2, Math.floor(dy0(vb)));
    for (let Y = a; Y <= b; Y++) fn(Y, uy(Y));
  }
  function ell(cx, cy, rx, ry, c) {
    rows(cy - ry, cy + ry, (Y, v) => {
      const h = 1 - ((v - cy) / ry) * ((v - cy) / ry);
      if (h < 0) return;
      const w = rx * Math.sqrt(h);
      span(Y, v, cx - w, cx + w, c);
    });
  }
  function poly(p, c) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    rows(a, b, (Y, v) => {
      const xs = [], w = v + 0.001;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const q = p[i], r = p[j];
        if ((q[1] > w) !== (r[1] > w)) xs.push(q[0] + ((r[0] - q[0]) * (w - q[1])) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, v, xs[i], xs[i + 1], c);
    });
  }
  // 整数グリッド指定の角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x0 = x - 0.5, x1 = x + w - 0.5, y0 = y - 0.5, y1 = y + h - 0.5;
    rows(y0, y1, (Y, v) => {
      let inset = 0;
      const d = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (d > 0) inset = r - Math.sqrt(Math.max(0, r * r - d * d));
      span(Y, v, x0 + inset, x1 - inset, c);
    });
  }
  // 両端が丸い太線（c には位置 t も渡る）
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    rows(Math.min(y0, y1) - R, Math.max(y0, y1) + R, (Y, v) => {
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - R - y0) / dy, q = (v + R - y0) / dy;
        ta = clamp(Math.min(p, q)); tb = clamp(Math.max(p, q));
      }
      const a = Math.max(1, Math.ceil(dx0(Math.min(x0 + dx * ta, x0 + dx * tb) - R)));
      const b = Math.min(S - 2, Math.floor(dx0(Math.max(x0 + dx * ta, x0 + dx * tb) + R)));
      for (let X = a; X <= b; X++) {
        const u = ux(X), t = clamp(((u - x0) * dx + (v - y0) * dy) / l);
        const ex = x0 + t * dx - u, ey = y0 + t * dy - v, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r) continue;
        const k = typeof c === "function" ? c(u, v, X, Y, t) : c;
        if (k !== null) set(X, Y, k);
      }
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, c);
  }
  // 部品ごとに描き、内側に黒い主線を入れてから重ねる
  function part(draw, rim = 2) {
    cur = L; bx0 = by0 = S; bx1 = by1 = -1;
    draw();
    cur = T;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (L[i] < 0) continue;
        T[i] = L[i];
        if (rim && (L[i - 1] < 0 || L[i + 1] < 0 || L[i - S] < 0 || L[i + S] < 0)) edge.push(i);
      }
    }
    for (const i of edge) {
      T[i] = 0;
      if (rim > 1) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (L[j] >= 0) T[j] = 0;
      }
      if (rim > 2) {
        for (const j of [i - 2, i + 2, i - 2 * S, i + 2 * S, i - S - 1, i - S + 1, i + S - 1, i + S + 1]) {
          if (j >= 0 && j < S * S && L[j] >= 0) T[j] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) L.fill(-1, y * S + bx0, y * S + bx1 + 1);
  }
  // 球面の陰影
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    return lo + (hi - lo) * clamp(0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  };
  // 円柱の陰影（左寄りにハイライト）
  const tube = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * (u < 0.3 ? 0.4 + u * 2 : clamp(1 - (u - 0.3) * 1.45));
  };
  // 仕上げ後に載せる十字の輝き（r は実ピクセル）
  function spark(x, y, r) { post.push([0, Math.round(dx0(x)), Math.round(dy0(y)), Math.round(r)]); }
  // 黒縁の白い粒
  function drop(x, y, r = 1) { post.push([1, Math.round(dx0(x)), Math.round(dy0(y)), r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function begin() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > BM[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (T[i - 1] > 0.02 || T[i + 1] > 0.02 || T[i - S] > 0.02 || T[i + S] > 0.02) out[i] = BLACK;
      }
    }
    for (const [kind, x, y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let w = -1; w <= 1; w++) { mark(x + i, y + w, BLACK); mark(x + w, y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(x + i, y, WHITE); mark(x, y + i, WHITE); }
        if (r > 3) for (let i = -1; i <= 1; i++) { mark(x + i, y + i, WHITE); mark(x + i, y - i, WHITE); }
      } else {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r + 1) mark(x + i, y + j, WHITE);
            else if (d <= (r + 1) * (r + 1) + 1) mark(x + i, y + j, BLACK);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = f * TAU / 24 - 0.75;
    const c = Math.cos(a), s = Math.sin(a);
    const R = 22;
    const bx = 35 + c * R, by = 35 + s * R;
    part(() => {
      for (let k = 26; k >= 9; k--) {
        const u = a - k * 0.085;
        const w = k < 14 ? 2.6 : k < 20 ? 1.7 : 0.9;
        line(35 + Math.cos(u) * R, 35 + Math.sin(u) * R, 35 + Math.cos(u + 0.085) * R, 35 + Math.sin(u + 0.085) * R, w, k < 14 ? 1 : k < 20 ? 0.75 : 0.5);
      }
    }, 1);
    const P = (u, v) => [35 + c * u - s * v, 35 + s * u + c * v];
    part(() => line(35 + c * 3, 35 + s * 3, bx - c * 6, by - s * 6, 0.9, 0.8), 1);
    const tri = [P(4, 0), P(-6, -7), P(-6, 7)];
    for (let i = 0; i < 3; i++) {
      const p = tri[i], q = tri[(i + 1) % 3];
      part(() => line(p[0], p[1], q[0], q[1], 1.9, i === 1 ? 0.15 : 0.85), 2);
    }
    for (const v of tri) part(() => ell(v[0], v[1], 1.8, 1.8, 0.35), 1);
    part(() => ell(bx - c * 7.6, by - s * 7.6, 2.4, 2.4, 0.75), 2);
    part(() => ell(bx, by, 8, 8, sph(bx, by, 8, 8, 0, 0.95)), 3);
    ell(bx - 3.2, by - 3.4, 1.5, 1.3, 1);
    if (f % 12 < 6) spark(bx - 4, by - 4, f % 12 < 3 ? 7 : 3);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hammer_throw_mono;
},
function(){
const sepak_takraw_ball_mono = (() => {
  // セパタクロー球 1bit 12fps 48コマ
  const Z = 1, DX = 0, DY = 0;
  const S = 156, N = 48, TAU = Math.PI * 2, HOLE = -9;
  const K = (S / 70) * Z, OX = (S - 70 * K) / 2 + DX * K, OY = (S - 70 * K) / 2 + DY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
  const T = new Float32Array(S * S), L = new Float32Array(S * S).fill(-1);
  const post = [], edge = [];
  let cur = T, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dx0 = (u) => OX + (u + 0.5) * K - 0.5;
  const dy0 = (v) => OY + (v + 0.5) * K - 0.5;
  const ux = (X) => (X + 0.5 - OX) / K - 0.5;
  const uy = (Y) => (Y + 0.5 - OY) / K - 0.5;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(X, Y, t) {
    const i = Y * S + X;
    cur[i] = t === HOLE ? -1 : t < 0 ? 0 : t;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function span(Y, v, ua, ub, c) {
    const a = Math.max(1, Math.ceil(dx0(ua))), b = Math.min(S - 2, Math.floor(dx0(ub)));
    for (let X = a; X <= b; X++) {
      const t = typeof c === "function" ? c(ux(X), v, X, Y) : c;
      if (t !== null) set(X, Y, t);
    }
  }
  function rows(va, vb, fn) {
    const a = Math.max(1, Math.ceil(dy0(va))), b = Math.min(S - 2, Math.floor(dy0(vb)));
    for (let Y = a; Y <= b; Y++) fn(Y, uy(Y));
  }
  function ell(cx, cy, rx, ry, c) {
    rows(cy - ry, cy + ry, (Y, v) => {
      const h = 1 - ((v - cy) / ry) * ((v - cy) / ry);
      if (h < 0) return;
      const w = rx * Math.sqrt(h);
      span(Y, v, cx - w, cx + w, c);
    });
  }
  function poly(p, c) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    rows(a, b, (Y, v) => {
      const xs = [], w = v + 0.001;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const q = p[i], r = p[j];
        if ((q[1] > w) !== (r[1] > w)) xs.push(q[0] + ((r[0] - q[0]) * (w - q[1])) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, v, xs[i], xs[i + 1], c);
    });
  }
  // 整数グリッド指定の角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x0 = x - 0.5, x1 = x + w - 0.5, y0 = y - 0.5, y1 = y + h - 0.5;
    rows(y0, y1, (Y, v) => {
      let inset = 0;
      const d = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (d > 0) inset = r - Math.sqrt(Math.max(0, r * r - d * d));
      span(Y, v, x0 + inset, x1 - inset, c);
    });
  }
  // 両端が丸い太線（c には位置 t も渡る）
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    rows(Math.min(y0, y1) - R, Math.max(y0, y1) + R, (Y, v) => {
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - R - y0) / dy, q = (v + R - y0) / dy;
        ta = clamp(Math.min(p, q)); tb = clamp(Math.max(p, q));
      }
      const a = Math.max(1, Math.ceil(dx0(Math.min(x0 + dx * ta, x0 + dx * tb) - R)));
      const b = Math.min(S - 2, Math.floor(dx0(Math.max(x0 + dx * ta, x0 + dx * tb) + R)));
      for (let X = a; X <= b; X++) {
        const u = ux(X), t = clamp(((u - x0) * dx + (v - y0) * dy) / l);
        const ex = x0 + t * dx - u, ey = y0 + t * dy - v, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r) continue;
        const k = typeof c === "function" ? c(u, v, X, Y, t) : c;
        if (k !== null) set(X, Y, k);
      }
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, c);
  }
  // 部品ごとに描き、内側に黒い主線を入れてから重ねる
  function part(draw, rim = 2) {
    cur = L; bx0 = by0 = S; bx1 = by1 = -1;
    draw();
    cur = T;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (L[i] < 0) continue;
        T[i] = L[i];
        if (rim && (L[i - 1] < 0 || L[i + 1] < 0 || L[i - S] < 0 || L[i + S] < 0)) edge.push(i);
      }
    }
    for (const i of edge) {
      T[i] = 0;
      if (rim > 1) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (L[j] >= 0) T[j] = 0;
      }
      if (rim > 2) {
        for (const j of [i - 2, i + 2, i - 2 * S, i + 2 * S, i - S - 1, i - S + 1, i + S - 1, i + S + 1]) {
          if (j >= 0 && j < S * S && L[j] >= 0) T[j] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) L.fill(-1, y * S + bx0, y * S + bx1 + 1);
  }
  // 球面の陰影
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    return lo + (hi - lo) * clamp(0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  };
  // 円柱の陰影（左寄りにハイライト）
  const tube = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * (u < 0.3 ? 0.4 + u * 2 : clamp(1 - (u - 0.3) * 1.45));
  };
  // 仕上げ後に載せる十字の輝き（r は実ピクセル）
  function spark(x, y, r) { post.push([0, Math.round(dx0(x)), Math.round(dy0(y)), Math.round(r)]); }
  // 黒縁の白い粒
  function drop(x, y, r = 1) { post.push([1, Math.round(dx0(x)), Math.round(dy0(y)), r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function begin() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > BM[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (T[i - 1] > 0.02 || T[i + 1] > 0.02 || T[i - S] > 0.02 || T[i + S] > 0.02) out[i] = BLACK;
      }
    }
    for (const [kind, x, y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let w = -1; w <= 1; w++) { mark(x + i, y + w, BLACK); mark(x + w, y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(x + i, y, WHITE); mark(x, y + i, WHITE); }
        if (r > 3) for (let i = -1; i <= 1; i++) { mark(x + i, y + i, WHITE); mark(x + i, y - i, WHITE); }
      } else {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r + 1) mark(x + i, y + j, WHITE);
            else if (d <= (r + 1) * (r + 1) + 1) mark(x + i, y + j, BLACK);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f % 24;
    const up = Math.sin(t * Math.PI / 24);
    const cy = 41 - 15 * up, cx = 35;
    const sq = t < 2 || t > 22 ? 2 : 0;
    const rx = 21 + sq, ry = 21 - sq;
    const a = f * TAU / N, b = 0.5;
    const g0 = 0.5257, g1 = 0.8507;
    const axes = [[0, g0, g1], [0, -g0, g1], [g0, g1, 0], [-g0, g1, 0], [g1, 0, g0], [g1, 0, -g0]];
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    const band = (x, y, z) => {
      const X = x * ca + y * sa, Y0 = -x * sa + y * ca;
      const Y = Y0 * cb - z * sb, Z2 = Y0 * sb + z * cb;
      let best = 9;
      for (const n of axes) {
        const d = Math.abs(X * n[0] + Y * n[1] + Z2 * n[2]);
        if (d < best) best = d;
      }
      return best;
    };
    part(() => ell(cx, cy + sq, rx, ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy - sq) / ry, d = Math.min(1, nx * nx + ny * ny);
      const nz = Math.sqrt(1 - d);
      const light = 0.1 - 0.4 * nx - 0.5 * ny + 0.7 * nz;
      const v = band(nx, ny, nz);
      if (v < 0.15) {
        if (v > 0.115) return 0;
        if (v < 0.022) return light - 0.1;
        return 0.55 + light * 0.55;
      }
      if (d > 0.9) return light > 0.4 ? 0.7 : 0;
      return band(nx, ny, -nz) < 0.12 ? 0.3 : 0;
    }), 2);
    line(cx - 10, cy - 11, cx - 7, cy - 13, 0.9, 1);
    if (t < 4) {
      for (const s of [-1, 1]) {
        line(cx + s * 14, 62, cx + s * 22, 59, 0.8, 1);
        line(cx + s * 9, 64, cx + s * 16, 65, 0.8, 1);
      }
      spark(cx, 64, t < 2 ? 6 : 3);
    } else if (t < 14) {
      for (const x of [-13, 0, 13]) {
        const y1 = Math.min(64, cy + 29 + (x ? 0 : 3));
        if (y1 > cy + 24) line(cx + x, cy + 24, cx + x, y1, 0.55, 1);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sepak_takraw_ball_mono;
},
function(){
const pickleball_paddle_mono = (() => {
  // ピックルボール 1bit 12fps 48コマ
  const Z = 1, DX = 0, DY = 0;
  const S = 156, N = 48, TAU = Math.PI * 2, HOLE = -9;
  const K = (S / 70) * Z, OX = (S - 70 * K) / 2 + DX * K, OY = (S - 70 * K) / 2 + DY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
  const T = new Float32Array(S * S), L = new Float32Array(S * S).fill(-1);
  const post = [], edge = [];
  let cur = T, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dx0 = (u) => OX + (u + 0.5) * K - 0.5;
  const dy0 = (v) => OY + (v + 0.5) * K - 0.5;
  const ux = (X) => (X + 0.5 - OX) / K - 0.5;
  const uy = (Y) => (Y + 0.5 - OY) / K - 0.5;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(X, Y, t) {
    const i = Y * S + X;
    cur[i] = t === HOLE ? -1 : t < 0 ? 0 : t;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function span(Y, v, ua, ub, c) {
    const a = Math.max(1, Math.ceil(dx0(ua))), b = Math.min(S - 2, Math.floor(dx0(ub)));
    for (let X = a; X <= b; X++) {
      const t = typeof c === "function" ? c(ux(X), v, X, Y) : c;
      if (t !== null) set(X, Y, t);
    }
  }
  function rows(va, vb, fn) {
    const a = Math.max(1, Math.ceil(dy0(va))), b = Math.min(S - 2, Math.floor(dy0(vb)));
    for (let Y = a; Y <= b; Y++) fn(Y, uy(Y));
  }
  function ell(cx, cy, rx, ry, c) {
    rows(cy - ry, cy + ry, (Y, v) => {
      const h = 1 - ((v - cy) / ry) * ((v - cy) / ry);
      if (h < 0) return;
      const w = rx * Math.sqrt(h);
      span(Y, v, cx - w, cx + w, c);
    });
  }
  function poly(p, c) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    rows(a, b, (Y, v) => {
      const xs = [], w = v + 0.001;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const q = p[i], r = p[j];
        if ((q[1] > w) !== (r[1] > w)) xs.push(q[0] + ((r[0] - q[0]) * (w - q[1])) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, v, xs[i], xs[i + 1], c);
    });
  }
  // 整数グリッド指定の角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x0 = x - 0.5, x1 = x + w - 0.5, y0 = y - 0.5, y1 = y + h - 0.5;
    rows(y0, y1, (Y, v) => {
      let inset = 0;
      const d = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (d > 0) inset = r - Math.sqrt(Math.max(0, r * r - d * d));
      span(Y, v, x0 + inset, x1 - inset, c);
    });
  }
  // 両端が丸い太線（c には位置 t も渡る）
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    rows(Math.min(y0, y1) - R, Math.max(y0, y1) + R, (Y, v) => {
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - R - y0) / dy, q = (v + R - y0) / dy;
        ta = clamp(Math.min(p, q)); tb = clamp(Math.max(p, q));
      }
      const a = Math.max(1, Math.ceil(dx0(Math.min(x0 + dx * ta, x0 + dx * tb) - R)));
      const b = Math.min(S - 2, Math.floor(dx0(Math.max(x0 + dx * ta, x0 + dx * tb) + R)));
      for (let X = a; X <= b; X++) {
        const u = ux(X), t = clamp(((u - x0) * dx + (v - y0) * dy) / l);
        const ex = x0 + t * dx - u, ey = y0 + t * dy - v, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r) continue;
        const k = typeof c === "function" ? c(u, v, X, Y, t) : c;
        if (k !== null) set(X, Y, k);
      }
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, c);
  }
  // 部品ごとに描き、内側に黒い主線を入れてから重ねる
  function part(draw, rim = 2) {
    cur = L; bx0 = by0 = S; bx1 = by1 = -1;
    draw();
    cur = T;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (L[i] < 0) continue;
        T[i] = L[i];
        if (rim && (L[i - 1] < 0 || L[i + 1] < 0 || L[i - S] < 0 || L[i + S] < 0)) edge.push(i);
      }
    }
    for (const i of edge) {
      T[i] = 0;
      if (rim > 1) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (L[j] >= 0) T[j] = 0;
      }
      if (rim > 2) {
        for (const j of [i - 2, i + 2, i - 2 * S, i + 2 * S, i - S - 1, i - S + 1, i + S - 1, i + S + 1]) {
          if (j >= 0 && j < S * S && L[j] >= 0) T[j] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) L.fill(-1, y * S + bx0, y * S + bx1 + 1);
  }
  // 球面の陰影
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    return lo + (hi - lo) * clamp(0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  };
  // 円柱の陰影（左寄りにハイライト）
  const tube = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * (u < 0.3 ? 0.4 + u * 2 : clamp(1 - (u - 0.3) * 1.45));
  };
  // 仕上げ後に載せる十字の輝き（r は実ピクセル）
  function spark(x, y, r) { post.push([0, Math.round(dx0(x)), Math.round(dy0(y)), Math.round(r)]); }
  // 黒縁の白い粒
  function drop(x, y, r = 1) { post.push([1, Math.round(dx0(x)), Math.round(dy0(y)), r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function begin() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > BM[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (T[i - 1] > 0.02 || T[i + 1] > 0.02 || T[i - S] > 0.02 || T[i + S] > 0.02) out[i] = BLACK;
      }
    }
    for (const [kind, x, y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let w = -1; w <= 1; w++) { mark(x + i, y + w, BLACK); mark(x + w, y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(x + i, y, WHITE); mark(x, y + i, WHITE); }
        if (r > 3) for (let i = -1; i <= 1; i++) { mark(x + i, y + i, WHITE); mark(x + i, y - i, WHITE); }
      } else {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r + 1) mark(x + i, y + j, WHITE);
            else if (d <= (r + 1) * (r + 1) + 1) mark(x + i, y + j, BLACK);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f % 24;
    const out1 = Math.sin(t * Math.PI / 24);
    const swing = t < 6 ? 0.28 * (1 - t / 6) : t > 18 ? -0.18 * Math.sin((t - 18) / 6 * Math.PI / 2) : 0;
    const ang = -0.62 + swing;
    const px = 17, py = 57;
    const ax = Math.sin(-ang), ay = -Math.cos(ang);
    const P = (u, v) => [px + ax * u - ay * v, py + ay * u + ax * v];
    const rounded = (u0, u1, w, r) => {
      const p = [];
      for (const c of [[u1 - r, w - r, 0], [u0 + r, w - r, 1], [u0 + r, -w + r, 2], [u1 - r, -w + r, 3]]) {
        for (let i = 0; i <= 4; i++) {
          const q = c[2] * Math.PI / 2 + i * Math.PI / 8;
          p.push(P(c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r));
        }
      }
      return p;
    };
    const g0 = P(-1, 0), g1 = P(16, 0);
    part(() => line(g0[0], g0[1], g1[0], g1[1], 3.4, 0.12), 2);
    for (let u = 2; u < 14; u += 4) {
      const c = P(u, -3), d = P(u + 2, 3);
      line(c[0], c[1], d[0], d[1], 0.55, 1);
    }
    part(() => ell(g0[0], g0[1], 4, 3, 0.6), 2);
    part(() => poly(rounded(13, 45, 14, 9), 0.08), 2);
    part(() => poly(rounded(15.4, 42.6, 11.6, 7.2), (x, y) => {
      const v = (x - px) * -ay + (y - py) * ax;
      return v < -6 ? 0.85 : v < 4 ? 0.65 : 0.45;
    }), 1);
    const s0 = P(20, -8), s1 = P(39, -8);
    line(s0[0], s0[1], s1[0], s1[1], 0.7, 1);
    const m0 = P(23, 9), m1 = P(33, -7), m2 = P(27, 9), m3 = P(37, -7);
    part(() => line(m0[0], m0[1], m1[0], m1[1], 1.5, 1), 1);
    line(m2[0], m2[1], m3[0], m3[1], 0.7, 0.1);
    const bx = 41 + 14 * out1, by = 27 - 11 * out1;
    if (t > 1 && t < 12) {
      for (let k = 1; k <= 3; k++) {
        const u = Math.sin((t - k * 1.1) * Math.PI / 24);
        if (u > 0) part(() => ell(41 + 14 * u, 27 - 11 * u, 3.6 - k * 0.8, 3.6 - k * 0.8, 1 - k * 0.15), 1);
      }
    }
    part(() => ell(bx, by, 8.8, 8.8, sph(bx, by, 8.8, 8.8, 0.55, 1.2)), 3);
    const a = f * TAU / 12;
    for (const h of [[0, 0], [5, 0], [5, 2.09], [5, 4.19]]) {
      const x = bx + Math.cos(a + h[1]) * h[0], y = by + Math.sin(a + h[1]) * h[0];
      ell(x, y, 1.6, 1.6, 0);
      ell(x + 0.6, y + 0.6, 0.5, 0.5, 0.8);
    }
    if (t < 4) {
      const r = 10 + t;
      for (let i = 0; i < 5; i++) {
        const q = -2.2 + i * 0.85;
        line(bx + Math.cos(q) * r, by + Math.sin(q) * r, bx + Math.cos(q) * (r + 3), by + Math.sin(q) * (r + 3), 0.65, 1);
      }
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pickleball_paddle_mono;
},
function(){
const road_thermometer_mono = (() => {
  // 街頭の温度塔 1bit 12fps 48コマ
  const Z = 1, DX = 0, DY = 0;
  const S = 156, N = 48, TAU = Math.PI * 2, HOLE = -9;
  const K = (S / 70) * Z, OX = (S - 70 * K) / 2 + DX * K, OY = (S - 70 * K) / 2 + DY * K;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
  const T = new Float32Array(S * S), L = new Float32Array(S * S).fill(-1);
  const post = [], edge = [];
  let cur = T, bx0 = S, by0 = S, bx1 = -1, by1 = -1;

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const dx0 = (u) => OX + (u + 0.5) * K - 0.5;
  const dy0 = (v) => OY + (v + 0.5) * K - 0.5;
  const ux = (X) => (X + 0.5 - OX) / K - 0.5;
  const uy = (Y) => (Y + 0.5 - OY) / K - 0.5;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function set(X, Y, t) {
    const i = Y * S + X;
    cur[i] = t === HOLE ? -1 : t < 0 ? 0 : t;
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function span(Y, v, ua, ub, c) {
    const a = Math.max(1, Math.ceil(dx0(ua))), b = Math.min(S - 2, Math.floor(dx0(ub)));
    for (let X = a; X <= b; X++) {
      const t = typeof c === "function" ? c(ux(X), v, X, Y) : c;
      if (t !== null) set(X, Y, t);
    }
  }
  function rows(va, vb, fn) {
    const a = Math.max(1, Math.ceil(dy0(va))), b = Math.min(S - 2, Math.floor(dy0(vb)));
    for (let Y = a; Y <= b; Y++) fn(Y, uy(Y));
  }
  function ell(cx, cy, rx, ry, c) {
    rows(cy - ry, cy + ry, (Y, v) => {
      const h = 1 - ((v - cy) / ry) * ((v - cy) / ry);
      if (h < 0) return;
      const w = rx * Math.sqrt(h);
      span(Y, v, cx - w, cx + w, c);
    });
  }
  function poly(p, c) {
    let a = 999, b = -999;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    rows(a, b, (Y, v) => {
      const xs = [], w = v + 0.001;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const q = p[i], r = p[j];
        if ((q[1] > w) !== (r[1] > w)) xs.push(q[0] + ((r[0] - q[0]) * (w - q[1])) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(Y, v, xs[i], xs[i + 1], c);
    });
  }
  // 整数グリッド指定の角丸の箱
  function box(x, y, w, h, c, r = 0) {
    const x0 = x - 0.5, x1 = x + w - 0.5, y0 = y - 0.5, y1 = y + h - 0.5;
    rows(y0, y1, (Y, v) => {
      let inset = 0;
      const d = Math.max(y0 + r - v, v - (y1 - r), 0);
      if (d > 0) inset = r - Math.sqrt(Math.max(0, r * r - d * d));
      span(Y, v, x0 + inset, x1 - inset, c);
    });
  }
  // 両端が丸い太線（c には位置 t も渡る）
  function line(x0, y0, x1, y1, r0, c, r1 = r0) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1;
    rows(Math.min(y0, y1) - R, Math.max(y0, y1) + R, (Y, v) => {
      let ta = 0, tb = 1;
      if (Math.abs(dy) > 0.01) {
        const p = (v - R - y0) / dy, q = (v + R - y0) / dy;
        ta = clamp(Math.min(p, q)); tb = clamp(Math.max(p, q));
      }
      const a = Math.max(1, Math.ceil(dx0(Math.min(x0 + dx * ta, x0 + dx * tb) - R)));
      const b = Math.min(S - 2, Math.floor(dx0(Math.max(x0 + dx * ta, x0 + dx * tb) + R)));
      for (let X = a; X <= b; X++) {
        const u = ux(X), t = clamp(((u - x0) * dx + (v - y0) * dy) / l);
        const ex = x0 + t * dx - u, ey = y0 + t * dy - v, r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > r * r) continue;
        const k = typeof c === "function" ? c(u, v, X, Y, t) : c;
        if (k !== null) set(X, Y, k);
      }
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, c);
  }
  // 部品ごとに描き、内側に黒い主線を入れてから重ねる
  function part(draw, rim = 2) {
    cur = L; bx0 = by0 = S; bx1 = by1 = -1;
    draw();
    cur = T;
    edge.length = 0;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (L[i] < 0) continue;
        T[i] = L[i];
        if (rim && (L[i - 1] < 0 || L[i + 1] < 0 || L[i - S] < 0 || L[i + S] < 0)) edge.push(i);
      }
    }
    for (const i of edge) {
      T[i] = 0;
      if (rim > 1) {
        for (const j of [i - 1, i + 1, i - S, i + S]) if (L[j] >= 0) T[j] = 0;
      }
      if (rim > 2) {
        for (const j of [i - 2, i + 2, i - 2 * S, i + 2 * S, i - S - 1, i - S + 1, i + S - 1, i + S + 1]) {
          if (j >= 0 && j < S * S && L[j] >= 0) T[j] = 0;
        }
      }
    }
    for (let y = by0; y <= by1; y++) L.fill(-1, y * S + bx0, y * S + bx1 + 1);
  }
  // 球面の陰影
  const sph = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    return lo + (hi - lo) * clamp(0.08 - 0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
  };
  // 円柱の陰影（左寄りにハイライト）
  const tube = (x0, x1, lo, hi) => (x) => {
    const u = clamp((x - x0) / (x1 - x0));
    return lo + (hi - lo) * (u < 0.3 ? 0.4 + u * 2 : clamp(1 - (u - 0.3) * 1.45));
  };
  // 仕上げ後に載せる十字の輝き（r は実ピクセル）
  function spark(x, y, r) { post.push([0, Math.round(dx0(x)), Math.round(dy0(y)), Math.round(r)]); }
  // 黒縁の白い粒
  function drop(x, y, r = 1) { post.push([1, Math.round(dx0(x)), Math.round(dy0(y)), r]); }
  function mark(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function begin() { T.fill(-1); post.length = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = T[i];
        if (v >= 0) out[i] = v > BM[(y & 7) * 8 + (x & 7)] ? WHITE : BLACK;
        else if (T[i - 1] > 0.02 || T[i + 1] > 0.02 || T[i - S] > 0.02 || T[i + S] > 0.02) out[i] = BLACK;
      }
    }
    for (const [kind, x, y, r] of post) {
      if (kind === 0) {
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let w = -1; w <= 1; w++) { mark(x + i, y + w, BLACK); mark(x + w, y + i, BLACK); }
        }
        for (let i = -r; i <= r; i++) { mark(x + i, y, WHITE); mark(x, y + i, WHITE); }
        if (r > 3) for (let i = -1; i <= 1; i++) { mark(x + i, y + i, WHITE); mark(x + i, y - i, WHITE); }
      } else {
        for (let j = -r - 1; j <= r + 1; j++) {
          for (let i = -r - 1; i <= r + 1; i++) {
            const d = i * i + j * j;
            if (d <= r * r + 1) mark(x + i, y + j, WHITE);
            else if (d <= (r + 1) * (r + 1) + 1) mark(x + i, y + j, BLACK);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const level = 20 - 7 * Math.cos(ph);
    const spin = ph / 2;
    for (let i = 0; i < 12; i++) {
      const q = i * TAU / 12 + spin;
      const r = 10.5 + ((i + Math.floor(f / 6)) % 2);
      part(() => line(35 + Math.cos(q) * 7, 14 + Math.sin(q) * 7, 35 + Math.cos(q) * r, 14 + Math.sin(q) * r, 1.8, i % 2 ? 0.55 : 1, 0.6), 1);
    }
    part(() => ell(35, 14, 7.8, 7.8, sph(35, 14, 7.8, 7.8, 0.65, 1.2)), 3);
    for (const x of [32.3, 37.7]) line(x, 12.8, x, 14, 0.65, 0);
    path([[32.8, 16.6], [34, 17.6], [36, 17.6], [37.2, 16.6]], 0.45, 0);
    for (const x of [30.5, 39.5]) ell(x, 16, 1.1, 0.8, 0.45);
    part(() => box(23, 23, 25, 39, tube(22.5, 47.5, 0.6, 1.1), 5), 3);
    part(() => box(31, 26, 9, 30, 0.93, 4), 2);
    part(() => ell(35, 55, 6.6, 6.2, sph(35, 55, 6.6, 6.2, 0, 0.6)), 2);
    part(() => box(33, 55 - level + 2, 5, level - 2, tube(32.5, 37.5, 0.02, 0.5)), 1);
    box(33, 52, 5, 2, 0.12);
    line(33, 55 - level + 2, 37, 55 - level + 2, 0.45, 0);
    ell(32.4, 52.8, 1.2, 1.4, 1);
    line(32.3, 29, 32.3, 35, 0.45, 1);
    for (let y = 29; y <= 47; y += 3) {
      const long = (y - 29) % 9 === 0;
      line(long ? 25 : 27, y, 29, y, 0.45, 0);
      line(41, y, long ? 45 : 43, y, 0.45, 0);
    }
    part(() => box(18, 60, 35, 4, tube(17.5, 52.5, 0.15, 0.85), 1), 2);
    if (f % 12 < 6) spark(55, 10, f % 12 < 3 ? 7 : 3);
    else spark(15, 21, f % 12 < 9 ? 5 : 3);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return road_thermometer_mono;
},
function(){
const steam_street_clock_mono = (() => {
  // 蒸気時計　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 36;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    // 鋳鉄: 暗い地に左の照り返し
    const iron = (x0, w) => (x) => {
      const n = (x - x0) / w;
      return n > 0.16 && n < 0.27 ? 1 : n < 0.45 ? 0.3 : n < 0.75 ? 0.14 : 0;
    };
    const brass = (x0, w) => (x) => cylT(clamp((x - x0) / w));
    part(() => {
      rect(23, 62, 26, 5, iron(23, 26)); rect(23, 62, 26, 1, 1);
      rect(26, 57, 20, 5, iron(26, 20)); rect(26, 57, 20, 1, 1);
      rect(29, 40, 14, 17, iron(29, 14));
      rect(29, 55, 14, 1, 0.7);
    });
    // ガラス部と昇降する玉
    part(() => {
      rect(32, 43, 8, 12, 0);
      ln(36, 43, 36, 54, 0.4, 0.5);
      const by = 46 + Math.round(3 * Math.sin(TAU * t));
      ell(36, by, 2.4, 2.4, [0.6, 1]);
      ell(36, 97 - by, 1.6, 1.6, 1);
      hair(33, 43.5, 33, 47, 1);
    }, 1, 1);
    part(() => { rect(27, 38, 18, 3, brass(27, 18)); });
    part(() => {
      poly([[19, 21], [24, 19], [24, 37.5], [19, 35.5]], 0.45);
      poly([[53, 21], [48, 19], [48, 37.5], [53, 35.5]], 0.12);
      rect(24, 19, 25, 19, iron(24, 25));
      for (const x of [25.5, 46.5]) for (const y of [21, 35]) ell(x, y, 0.8, 0.8, 1);
    });
    part(() => {
      ell(21.5, 28, 1.8, 6, 1); ell(50.5, 28, 1.8, 6, 0.8);
      hair(21.5, 28, 21.5, 24, 2, 2); hair(50.5, 28, 50.5, 32, 2, 2);
    });
    part(() => {
      ell(36, 28.5, 9, 9, [0.35, 1]);
      ell(36, 28.5, 7.3, 7.3, 0);
      ell(36, 28.5, 6.7, 6.7, 1);
      for (let i = 0; i < 12; i++) {
        const s = Math.sin(i * TAU / 12), c = -Math.cos(i * TAU / 12);
        hair(36 + (i % 3 ? 5.6 : 4.8) * s, 28.5 + (i % 3 ? 5.6 : 4.8) * c, 36 + 6.1 * s, 28.5 + 6.1 * c, 2, i % 3 ? 1 : 2);
      }
      const a = TAU * t;
      ln(36, 28.5, 36 + 5 * Math.sin(a), 28.5 - 5 * Math.cos(a), 0.55, 0);
      ln(36, 28.5, 32.6, 26.4, 0.9, 0);
      ell(36, 28.5, 1, 1, 0);
    });
    // 屋根と汽笛
    part(() => {
      poly([[18, 19], [54, 19], [44, 12], [28, 12]], (x, y) => y > 17 ? (y > 18 ? 0.5 : 1) : x < 31 ? 0.55 : Math.sin(x * 2.2) > 0.6 ? 0.55 : 0.1);
      ln(28, 13, 44, 13, 0.5, 1);
      ell(36, 11, 4.2, 3, [0.3, 1]);
      rect(35, 6, 2, 3, 1);
      ell(36, 6, 1.7, 1.7, [0.4, 1]);
    });
    for (const wx of [24, 47]) {
      part(() => {
        rect(wx - 1, 13, 4, 5, brass(wx - 1.5, 4));
        rect(wx - 2, 11, 6, 2, brass(wx - 2.5, 6));
      });
    }
    // 白い蒸気
    for (const [wx, dir, ph] of [[24.5, -1, 0], [47.5, 1, 0.5]]) {
      for (let k = 0; k < 2; k++) {
        const p = wrap(t * 2 + ph + k * 0.5);
        const r = 1.6 + 3 * p * (p < 0.8 ? 1 : (1 - p) * 5);
        if (r < 1) continue;
        const x = wx + dir * (1 + 10 * p), y = 8.5 - 1.5 * p;
        part(() => {
          ell(x, y, r, r * 0.85, (u, v) => (u - x) + (v - y) * 1.5 > r * 0.7 ? 0.6 : 1);
          ell(x + dir * r * 0.65, y - r * 0.35, r * 0.6, r * 0.55, 1);
        });
      }
    }
    if (f % 12 < 6) star(31, 34, 1.3);
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steam_street_clock_mono;
},
function(){
const disaster_speaker_tower_mono = (() => {
  // 防災放送塔　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 35.5;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    // 音波の弧(内側から順に)
    for (let k = 0; k < 3; k++) {
      if (wrap(t * 2 - k * 0.16) >= 0.6) continue;
      const r = 4 + k * 4.5;
      part(() => {
        for (const s of [-1, 1]) {
          for (let a = -0.8; a < 0.79; a += 0.2) {
            const p = (b) => [36 + s * (18 + Math.cos(b) * r - 1), 23 + Math.sin(b) * (r + 2)];
            const [x0, y0] = p(a), [x1, y1] = p(a + 0.2);
            ln(x0, y0, x1, y1, 0.85, 0);
          }
        }
      }, 1, 1);
    }
    const post = (x) => cylT(clamp((x - 32.5) / 6));
    part(() => {
      rect(25, 62, 22, 5, (x, y) => y < 63 ? 1 : hash(Math.floor(x * 2), Math.floor(y * 2)) < 0.12 ? 0.1 : x < 40 ? 0.7 : 0.4);
      rect(30, 58, 12, 4, (x, y) => y < 59 ? 1 : x < 38 ? 0.6 : 0.3);
    });
    part(() => {
      rect(33, 12, 6, 46, post);
      for (let y = 34; y < 56; y += 5) rect(33, y, 6, 1, 0);
    });
    part(() => {
      rect(31, 43, 10, 10, (x) => x < 39 ? 0.85 : 0.35);
      rect(33, 45, 6, 3, 0);
      for (let x = 34; x < 39; x += 1.6) hair(x, 45.2, x, 47, 1);
      ell(34, 50.5, 1.2, 1.2, f % 16 < 8 ? 1 : 0);
      ell(38, 50.5, 1.2, 1.2, 0.25);
    });
    part(() => { ln(36, 4, 36, 13, 0.6, 0); ell(36, 5, 1.8, 1.8, [0, 0.7]); }, 1, 1);
    part(() => {
      poly([[33, 17], [39, 17], [43, 9], [29, 9]], (x) => x < 33 ? 0.9 : x > 39 ? 0.25 : 0.55);
      ell(36, 9.5, 7, 2, 1); ell(36, 9.8, 5, 1.1, 0);
    });
    const shake = f % 4 < 2 && wrap(t * 2) < 0.6 ? 1 : 0;
    for (const s of [-1, 1]) {
      part(() => {
        const X = (d) => 36 + s * d;
        rect(Math.min(X(3), X(8)), 21, 6, 4, 0.35);
        poly([[X(7), 20], [X(17 + shake * 0.5), 12.5], [X(17 + shake * 0.5), 33.5], [X(7), 26]], (x, y) => y < 19 ? 1 : y < 23 ? 0.8 : y < 28 ? 0.55 : 0.28);
        ell(X(17), 23, 3.4, 10.5, 1);
        ell(X(17.3), 23, 2.2, 8.4, 0);
        ell(X(17.3), 23, 1, 3.5, 0.6);
        rect(X(9) - 0.5, 20, 1.4, 7, 0);
      });
    }
    part(() => {
      rect(30, 17, 12, 13, 0.3);
      ell(36, 24, 8.8, 8.8, [0.45, 1]);
      ell(36, 24, 6.6, 6.6, 0);
      ell(36, 24.3, 5.2, 5.2, (x, y) => x + y > 61 ? 0.45 : 0.12);
      const r = 2.6 + shake * 0.5;
      ell(36, 24, r + 0.6, r + 0.6, 0);
      ell(36, 24, r, r, [0.5, 1]);
    });
    part(() => {
      rect(28, 33, 16, 3, 0.8);
      for (let x = 29; x < 44; x += 4) rect(x, 36, 1, 3, 0.2);
      rect(29, 39, 14, 1, 0.5);
    });
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return disaster_speaker_tower_mono;
},
function(){
const kataka_push_cart_mono = (() => {
  // カタカタ押し車　1bit 12fps 48コマ
  const K = 1.98, CX = 36, CY = 39.5;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    const spin = TAU * t * 2;
    for (const wx of [23, 56]) part(() => { ell(wx, 55, 7, 7, 0.3); ell(wx, 55, 3.5, 3.5, 0); });
    // 持ち手(赤は濃い網点)
    part(() => {
      ln(18, 47, 8, 18, 2.1, 0.28);
      ln(17, 45, 8, 19, 0.5, 1);
    });
    part(() => {
      ln(4.5, 18, 15, 14, 2.6, 0.28);
      ln(5.5, 16.8, 13.5, 13.8, 0.6, 1);
      ell(4.8, 18, 2.7, 2.7, [0.6, 1]); ell(15, 14, 2.7, 2.7, [0.6, 1]);
    });
    part(() => {
      rect(13, 45, 53, 8, wood(0.62, 1.7));
      rect(13, 45, 53, 1.2, 1);
      rect(15, 48.4, 48, 1, 0);
      rect(13, 51, 53, 2, 0.2);
    });
    // アヒル二羽(交互に首を振る)
    for (const [dx, ph] of [[27, 0], [48, Math.PI]]) {
      const nod = Math.sin(spin + ph);
      const hx = Math.round(2 * nod), hy = Math.round(Math.abs(nod));
      part(() => {
        poly([[dx - 8, 32.5], [dx - 3, 37], [dx - 7, 42]], 0.8);
        ell(dx, 39, 9, 6.6, [0.55, 1.15]);
      });
      part(() => {
        ell(dx - 2, 39.3, 4.8, 3.1, (x, y) => y > 40 ? 0.55 : 1);
        hair(dx - 5, 40, dx - 1, 41, 2); hair(dx - 4, 41.6, dx + 1, 41.4, 2);
      }, 2, 1);
      part(() => {
        ln(dx + 3, 36, dx + 4 + hx, 29 + hy, 2.6, 0.95);
        ell(dx + 5 + hx, 27 + hy, 6, 5.6, [0.65, 1.2]);
      });
      part(() => {
        poly([[dx + 9 + hx, 26.5 + hy], [dx + 15.5 + hx, 29 + hy], [dx + 9 + hx, 32.5 + hy]], 0.3);
        hair(dx + 10 + hx, 29.3 + hy, dx + 14 + hx, 29.3 + hy, 2);
      });
      ell(dx + 6.6 + hx, 25.8 + hy, 1.3, 1.7, 0);
      ell(dx + 6.2 + hx, 25.2 + hy, 0.5, 0.5, 1);
      ell(dx + 4.5 + hx, 29.6 + hy, 1.5, 0.9, 0.5);
      hair(dx + 2 + hx, 22 + hy, dx + 3.5 + hx, 19.8 + hy, 2, 2);
      hair(dx + 4 + hx, 21.5 + hy, dx + 6 + hx, 20 + hy, 2, 2);
    }
    // 手前の車輪
    for (const wx of [21, 54]) {
      part(() => {
        ell(wx, 58, 8.6, 8.6, 0.22);
        ell(wx - 0.6, 57.4, 7.4, 7.4, (x, y) => (x - wx) * (x - wx) + (y - 58) * (y - 58) > 36 && x + y < wx + 52 ? 1 : null);
        ell(wx, 58, 6, 6, 0);
        ell(wx, 58, 5.4, 5.4, 1);
        for (let k = 0; k < 4; k++) {
          const a = spin / 2 + k * Math.PI / 4;
          ln(wx - 5 * Math.cos(a), 58 - 5 * Math.sin(a), wx + 5 * Math.cos(a), 58 + 5 * Math.sin(a), 0.45, 0);
        }
        ell(wx, 58, 2.4, 2.4, 0);
        ell(wx, 58, 1.6, 1.6, [0.5, 1]);
      });
    }
    if (f % 12 < 6) {
      part(() => { ln(64, 40, 67, 37, 0.55, 0); ln(65, 45, 68.5, 44, 0.55, 0); }, 1, 1);
    }
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kataka_push_cart_mono;
},
function(){
const magnet_fishing_game_mono = (() => {
  // 磁石の魚釣り玩具　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 36.5;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    // 池の縁と水
    part(() => {
      ell(34, 53, 29, 14, (x) => cylT(clamp((x - 5) / 58)) * 0.6);
      ell(34, 49, 29, 14, (x, y) => x + y < 76 ? 1 : 0.78);
      ell(34, 49.5, 25.4, 11.4, 0);
      ell(34, 51, 24, 9.6, (x, y) => Math.sin(y * 2.3 + Math.sin(x * 0.55) * 1.6) > 0.9 ? 0.9 : 0.25);
    });
    for (let i = 0; i < 5; i++) {
      const x = 16 + i * 9, y = 47 + (i % 2) * 8 + Math.round(Math.sin(TAU * t * 2 + i));
      hair(x - 2, y, x, y - 0.6, 1); hair(x, y - 0.6, x + 2, y, 1);
    }
    // 紙の魚: 模様で色違いを表す
    const skins = [
      (u) => Math.sin(u * 2.4) > 0.1 ? 0 : 1,
      () => 1,
      (u, v) => wrap(u / 2.6) < 0.4 && wrap(v / 2.6) < 0.4 ? 0 : 1,
      (u) => u > 0 ? 1 : 0.5,
      (u, v) => Math.sin((u + v) * 2) > 0.2 ? 0.2 : 1
    ];
    function fish(x, y, skin, dir, vert) {
      part(() => {
        if (vert) {
          poly([[x - 4.5, y + 11.5], [x, y + 5], [x + 4.5, y + 11.5]], 1);
          ell(x, y + 2, 4.2, 6.2, (u, v) => skins[skin](v - y, u - x));
          ell(x, y - 1, 3, 2.6, 1);
          rect(x - 1, y - 4.5, 2.4, 2.4, 0);
          ell(x - 1.6, y - 0.2, 0.9, 0.9, 0);
        } else {
          poly([[x - dir * 10.5, y - 4.5], [x - dir * 4, y], [x - dir * 10.5, y + 4.5]], 1);
          hair(x - dir * 9.6, y - 2, x - dir * 6, y, 2); hair(x - dir * 9.6, y + 2, x - dir * 6, y, 2);
          ell(x, y, 7.2, 4.2, (u, v) => (u - x) * dir > 2 ? 1 : skins[skin](u - x, v - y));
          ell(x + dir * 4, y - 0.8, 1.2, 1.2, 0);
          hair(x + dir * 5.5, y + 1.4, x + dir * 7, y + 0.8, 2);
        }
      }, 2, 2);
    }
    const wob = (i) => Math.round(Math.sin(TAU * t + i * 2));
    fish(21 + wob(1), 47, 0, 1);
    fish(44 + wob(2), 45, 1, -1);
    fish(20 - wob(3), 56, 2, -1);
    fish(47 + wob(4), 55, 3, 1);
    // 磁石と釣れる魚
    const caught = f >= 10 && f < 38;
    let my;
    if (f < 10) my = 22 + 22 * ease(f / 10);
    else if (f < 22) my = 44 - 24 * ease((f - 10) / 12);
    else if (f < 32) my = 20;
    else if (f < 40) my = 20 + 24 * ease((f - 32) / 8);
    else my = 44 - 22 * ease((f - 40) / 8);
    const sw = caught && f >= 18 && f < 32 ? Math.round(2.5 * Math.sin((f - 18) * Math.PI / 4)) : 0;
    const mx = 34 + sw, m = Math.round(my);
    if (caught) fish(mx, m + 6, 4, 1, true);
    else fish(34, 50, 4, 1);
    // 竿と紐
    part(() => {
      ln(66, 33, 47, 7, 1.3, 0.8);
      ln(66, 33, 60, 25, 2.3, (x, y) => Math.sin((x + y) * 3) > 0.4 ? 1 : 0.1);
    });
    part(() => { ln(47, 7, 34, 8, 0.4, 0); ln(34, 8, mx, my - 3, 0.4, 0); }, 1, 1);
    part(() => {
      rect(mx - 3, m - 3, 7, 3.4, 0.25);
      rect(mx - 3, m, 2.3, 2.4, 0.25); rect(mx + 1.7, m, 2.3, 2.4, 0.25);
      rect(mx - 3, m + 2, 2.3, 2, 1); rect(mx + 1.7, m + 2, 2.3, 2, 1);
      hair(mx - 2, m - 2.4, mx + 1.5, m - 2.4, 1, 2);
    });
    if (f >= 10 && f < 18) { star(mx - 9, my + 3, 2.2); star(mx + 9, my + 1, 2.2); }
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnet_fishing_game_mono;
},
function(){
const push_puppet_mono = (() => {
  // くにゃくにゃ人形　1bit 12fps 48コマ
  const K = 2.05, CX = 36, CY = 39.5;
  const S = 156, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  // 0:透明 1:白 2:黒
  const base = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const TH = new Float32Array(64);
  for (let i = 0; i < 64; i++) TH[i] = (BM[i] + 0.5) / 64;
  const DISC = [[], [], [], []];
  for (let r = 1; r < 4; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) DISC[r].push(j * S + i);
  let g = base, CL = null, dx0 = S, dy0 = S, dx1 = -1, dy1 = -1;

  const wrap = (v) => v - Math.floor(v);
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const hash = (i, k = 0) => wrap(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
  const SX = (x) => (x - CX) * K + 78;
  const SY = (y) => (y - CY) * K + 78;

  function mark(x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    if (CL && (x < SX(CL[0]) - 1 || x > SX(CL[2]) || y < SY(CL[1]) - 1 || y > SY(CL[3]))) return;
    g[y * S + x] = v;
    if (g === layer) {
      if (x < dx0) dx0 = x; if (x > dx1) dx1 = x;
      if (y < dy0) dy0 = y; if (y > dy1) dy1 = y;
    }
  }
  // 塗り: tone は白の割合(0=黒, 1=白) または (x, y) => 割合 | null
  function shape(x0, y0, x1, y1, test, c) {
    const a = Math.max(1, Math.floor(SX(x0))), b = Math.min(S - 2, Math.ceil(SX(x1)));
    const d = Math.max(1, Math.floor(SY(y0))), e = Math.min(S - 2, Math.ceil(SY(y1)));
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py + 0.5 - 78) / K + CY;
      if (CL && (y < CL[1] || y > CL[3])) continue;
      for (let px = a; px <= b; px++) {
        const x = (px + 0.5 - 78) / K + CX;
        if (CL && (x < CL[0] || x > CL[2])) continue;
        if (test && !test(x, y)) continue;
        const t = fn ? c(x, y, px, py) : c;
        if (t === null) continue;
        mark(px, py, t > TH[((py & 7) << 3) | (px & 7)] ? 1 : 2);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    let col = c;
    if (Array.isArray(c)) {
      col = (x, y) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        return c[0] + (c[1] - c[0]) * clamp((v + 0.3) / 1.15);
      };
    }
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => (x - cx) * (x - cx) / (rx * rx) + (y - cy) * (y - cy) / (ry * ry) <= 1, col);
  }
  function inside(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    shape(a, b, e, f, (x, y) => inside(p, x, y), c);
  }
  function rect(x, y, w, h, c) {
    shape(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (u, v) => u >= x - 0.5 && u < x + w - 0.5 && v >= y - 0.5 && v < y + h - 0.5, c);
  }
  // 丸い端をもつ太線 (r は半径)
  function ln(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y;
      return ex * ex + ey * ey <= r * r;
    }, c);
  }
  // 回転座標で塗る (u:軸方向, v:直交方向, R:中心からの最大半径)
  function rot(cx, cy, a, R, fn) {
    const c = Math.cos(a), s = Math.sin(a);
    shape(cx - R, cy - R, cx + R, cy + R, null, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy;
      return fn(dx * c + dy * s, -dx * s + dy * c, x, y, px, py);
    });
  }
  // 画素 1〜2px の細線
  function hair(x0, y0, x1, y1, v, w = 1) {
    const ax = SX(x0), ay = SY(y0), bx = SX(x1), by = SY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const px = Math.floor(ax + (bx - ax) * i / n), py = Math.floor(ay + (by - ay) * i / n);
      for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) mark(px + k, py + j, v);
    }
  }
  // 輪郭線つきレイヤー (ol: 1=白縁 2=黒縁 0=なし, th: 縁の太さpx)
  function part(fn, ol = 2, th = 2) {
    dx0 = S; dy0 = S; dx1 = -1; dy1 = -1;
    g = layer;
    fn();
    g = base;
    if (dx1 < 0) return;
    if (ol) {
      const d = DISC[th];
      for (let y = dy0; y <= dy1; y++) {
        for (let x = dx0; x <= dx1; x++) {
          const i = y * S + x;
          if (!layer[i] || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
          for (let k = 0; k < d.length; k++) {
            const j = i + d[k], col = j % S, row = (j - col) / S;
            if (col > 0 && col < S - 1 && row > 0 && row < S - 1 && !layer[j] && (!CL || (col >= SX(CL[0]) - 2 && col <= SX(CL[2]) + 1 && row >= SY(CL[1]) - 2 && row <= SY(CL[3]) + 1))) base[j] = ol;
          }
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      for (let x = dx0; x <= dx1; x++) {
        const i = y * S + x;
        if (layer[i]) { base[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  // きらめき (白い十字 + 黒縁)
  function star(x, y, r) {
    const X = Math.floor(SX(x)), Y = Math.floor(SY(y)), n = Math.round(r * K);
    if (n < 1) return;
    for (let i = -n - 1; i <= n + 1; i++) {
      mark(X + i, Y - 1, 2); mark(X + i, Y + 1, 2); mark(X - 1, Y + i, 2); mark(X + 1, Y + i, 2);
    }
    mark(X - n - 2, Y, 2); mark(X + n + 2, Y, 2); mark(X, Y - n - 2, 2); mark(X, Y + n + 2, 2);
    for (let i = -n; i <= n; i++) { mark(X + i, Y, 1); mark(X, Y + i, 1); }
    if (n > 2) { mark(X - 1, Y - 1, 1); mark(X + 1, Y - 1, 1); mark(X - 1, Y + 1, 1); mark(X + 1, Y + 1, 1); }
  }
  // 円柱の照り返し (n: 0=光側の端 1=影側の端)
  const cylT = (n) => n < 0.14 ? 0.7 : n < 0.34 ? 1 : n < 0.58 ? 0.78 : n < 0.8 ? 0.45 : 0.18;
  // 木目
  const wood = (t, freq = 1.9) => (x, y) => Math.sin(y * freq + Math.sin(x * 0.23) * 2.4) > 0.88 ? 0 : t;

  function scene(f, t) {
    // 崩れ具合 0:立つ 1:崩れる
    const c = f < 10 ? 0 : f < 16 ? ease((f - 10) / 6) : f < 30 ? 1 : f < 35 ? 1.12 - 1.12 * ease((f - 30) / 5) : f < 39 ? -0.12 * Math.sin((f - 35) / 4 * Math.PI) : 0;
    const press = Math.round(3 * clamp(c));
    part(() => { rect(30, 63 - press, 12, 5, (x, y) => y < 64 - press ? 1 : 0.3); });
    // 台
    const side = (x) => x < 14 ? 0.7 : x < 19 ? 1 : x < 46 ? 0.55 : 0.22;
    part(() => {
      ell(36, 60, 27, 5, side);
      rect(9, 52, 55, 8.5, side);
      rect(9, 56, 55, 2.6, (x, y) => y < 57 ? 0 : y > 58 ? 0 : 1);
      ell(36, 52, 27, 5.5, 1);
      ell(36, 52, 23, 3.9, 0);
      ell(36, 52.3, 22, 3.4, 0.8);
    });
    const L = (a, b) => [a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c];
    const bead = (p, rx, ry = rx, tone = [0.45, 1.15]) => part(() => { ell(p[0], p[1], rx, ry, tone); });
    const leg = (x, fx) => {
      bead(L([x, 49], [fx, 49]), 3.4, 2.6, [0.15, 0.6]);
      bead(L([x, 44], [fx + 3, 47]), 2.7);
      bead(L([x, 39], [x + 2, 47]), 2.7);
    };
    const tl = [[15, 30], [13, 25], [12, 20]], tc = [[13, 49], [10, 50], [7, 50]];
    for (let i = 0; i < 3; i++) bead(L(tl[i], tc[i]), 2.5, 2.5, i === 2 ? [0, 0.4] : [0.45, 1.15]);
    leg(25, 19);
    leg(46, 50);
    bead(L([23, 34], [20, 45]), 6, 6);
    leg(20, 14);
    bead(L([31, 34], [31, 46]), 6, 6);
    bead(L([39, 34], [41, 45]), 6.5, 6.5);
    leg(41, 44);
    bead(L([43, 29], [48, 44]), 4, 4);
    // 頭
    const h = L([49, 21], [56, 40]).map(Math.round);
    part(() => { ell(h[0] - 7, h[1] - 1 + c * 3, 3.6, 7, [0.05, 0.5]); });
    part(() => { ell(h[0], h[1], 9, 8.5, [0.55, 1.2]); });
    part(() => { ell(h[0] + 6, h[1] + 3, 5, 3.8, [0.8, 1.2]); }, 2, 1);
    part(() => { ell(h[0] + 10, h[1] + 1, 2.1, 1.8, 0); ell(h[0] + 9.4, h[1] + 0.4, 0.6, 0.5, 1); }, 2, 1);
    hair(h[0] + 10, h[1] + 3, h[0] + 9, h[1] + 4.6, 2);
    hair(h[0] + 9, h[1] + 4.6, h[0] + 6, h[1] + 5, 2);
    if (c > 0.7) {
      hair(h[0] - 0.4, h[1] - 2.4, h[0] + 1.5, h[1] - 1.4, 2, 2); hair(h[0] + 1.5, h[1] - 1.4, h[0] + 3.4, h[1] - 2.4, 2, 2);
    } else {
      ell(h[0] + 1.6, h[1] - 2, 1.3, 1.8, 0);
      ell(h[0] + 1.2, h[1] - 2.7, 0.5, 0.5, 1);
    }
    ell(h[0] + 1.5, h[1] + 2.6, 1.6, 1, 0.45);
    part(() => { ell(h[0] - 4, h[1] + c * 2, 3.3, 6.6, [0.05, 0.55]); });
    // 首輪と鈴
    const n = L([43, 30], [48, 45]);
    part(() => { ln(n[0] - 1, n[1] - 3, n[0] + 3, n[1] + 2, 1.1, 0.15); }, 2, 1);
    bead([n[0] + 2, n[1] + 3.4], 2, 2, [0.6, 1.2]);
    hair(n[0] + 2, n[1] + 3.6, n[0] + 2, n[1] + 5, 2);
    if (f >= 35 && f < 42) { star(62, 14, 2.2); star(36, 18, 1.4); }
    if (press > 1) part(() => { ln(26, 66, 22, 67.5, 0.55, 0); ln(46, 66, 50, 67.5, 0.55, 0); }, 1, 1);
  }

  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let buf = cache[f];
    if (!buf) {
      base.fill(0); g = base; CL = null;
      scene(f, f / N);
      buf = cache[f] = base.slice();
    }
    for (let i = 0; i < S * S; i++) out[i] = buf[i] === 0 ? 0 : buf[i] === 1 ? WHITE : BLACK;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return push_puppet_mono;
}
]);
