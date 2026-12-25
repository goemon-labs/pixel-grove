window.pixelBatch("4361-mono",[
function(){
const matcha_frappe_mono = (() => {
  // 抹茶フラッペ 1bit 12fps 48コマ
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
    part(() => ell(35, 32, 19.5, 21, (x, y) => {
      if (y > 32) return null;
      const nx = (x - 35) / 19.5, ny = (y - 32) / 21;
      return nx * nx + ny * ny > 0.8 ? (x < 35 ? 0.95 : 0.55) : x < 27 ? 0.97 : 0.86;
    }), 2);
    part(() => line(38, 28, 47, 6, 2.8, (x, y) => (x + (y - 17) * 0.4 < 42.5 ? 0.55 : 0.12)), 2);
    part(() => ell(35, 29, 15, 6, sph(35, 29, 15, 6, 0.7, 1.2)), 2);
    part(() => ell(34, 24, 11, 5.5, sph(34, 24, 11, 5.5, 0.7, 1.2)), 2);
    part(() => ell(36, 19, 7, 4.5, sph(36, 19, 7, 4.5, 0.7, 1.2)), 2);
    part(() => poly([[32, 17], [40, 17], [39, 12]], 1), 2);
    for (const q of [[28, 27], [33, 23], [39, 28], [37, 17], [42, 24], [25, 29], [35, 29], [32, 19], [45, 29]]) {
      ell(q[0], q[1], 0.9, 0.7, 0.05);
      ell(q[0] + 1.4, q[1] - 0.4, 0.5, 0.5, 0.2);
    }
    line(20, 26, 24, 17, 0.6, 1);
    part(() => poly([[17, 33], [53, 33], [47, 63], [23, 63]], (x, y) => {
      const wav = y + 2 * Math.sin(x * 0.35);
      const s = x < 22 ? 0.18 : x > 46 ? -0.18 : 0;
      if (wav < 39) return 0.3 + s;
      if (wav < 45) return 0.9 + s * 0.8;
      if (wav < 55) return 0.45 + s;
      return 0.14 + s;
    }), 3);
    for (const q of [[25, 40], [38, 37], [44, 49], [29, 51], [36, 57], [42, 42], [31, 45]]) {
      part(() => poly([[q[0], q[1] - 3], [q[0] + 4, q[1] - 1], [q[0] + 2, q[1] + 3], [q[0] - 2, q[1] + 1]], 0.78), 1);
      line(q[0] - 1, q[1] - 1, q[0] + 2, q[1] - 2, 0.45, 1);
    }
    line(21, 37, 25, 59, 0.8, 1);
    part(() => box(15, 30, 41, 5, (x, y) => (y < 31.5 ? 1 : x > 48 ? 0.5 : 0.82), 2), 3);
    part(() => box(22, 62, 27, 3, tube(21.5, 48.5, 0.35, 1), 1), 2);
    for (const q of [[27, 38, 0], [46, 39, 20], [33, 47, 34]]) {
      const t = (f + q[2]) % N;
      const y = q[1] + t / 3;
      if (y < 61) {
        line(q[0], y, q[0], y + 1.6, 1, 0);
        line(q[0], y + 0.3, q[0], y + 1.4, 0.55, 1);
      }
    }
    const q = [[29, 39], [42, 50], [38, 38], [27, 52]][Math.floor(f / 12)];
    spark(q[0], q[1], f % 12 < 3 || f % 12 > 8 ? 3 : 7);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return matcha_frappe_mono;
},
function(){
const ale_wooden_mug_mono = (() => {
  // 木樽ジョッキのエール 1bit 12fps 48コマ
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
    part(() => path([[45, 30], [56, 32], [59, 40], [55, 51], [45, 54]], 3.6, (x, y) => (y < 34 ? 0.72 : 0.4)), 3);
    path([[47, 29], [55, 30.5]], 0.45, 1);
    part(() => poly([[13, 24], [48, 24], [50, 43], [47, 63], [14, 63], [11, 43]], (x, y, X, Y) => {
      const k = x < 17 ? 0.42 : x < 23 ? 0.85 : x < 34 ? 0.66 : x < 43 ? 0.42 : 0.2;
      const s = ((x - 11) % 7 + 7) % 7;
      if (s < 0.8) return 0;
      return hash(X >> 1, Y >> 3) > 0.82 ? k - 0.3 : k;
    }), 3);
    for (const y of [30, 52]) {
      part(() => box(11, y, 40, 6, tube(10.5, 50.5, 0.04, 0.4)), 2);
      line(13, y + 1, 47, y + 1, 0.4, 0.95);
      for (const x of [15, 25, 36, 46]) {
        ell(x + 0.4, y + 3.3, 1.2, 1.2, 1);
        ell(x + 0.8, y + 3.7, 0.5, 0.5, 0);
      }
    }
    const sw = (k) => 1.3 * Math.sin(ph * 2 + k);
    const drips = [[18, 0, 16], [30, 20, 9], [44, 34, 13]];
    part(() => box(14, 22, 34, 5, tube(13.5, 47.5, 0.4, 0.9)), 2);
    const foam = (cx, cy, rx, ry) => part(() => ell(cx, cy, rx, ry, sph(cx, cy, rx, ry, 0.66, 1.25)), 2);
    foam(17, 22, 6.5, 6 + sw(0));
    foam(27, 17, 9, 8 + sw(1.5));
    foam(39, 19, 8, 7.5 + sw(3));
    foam(47, 23, 5.5, 5 + sw(4.5));
    foam(31, 23, 13, 5);
    for (const d of drips) {
      const len = Math.min(d[2], 2 + ((f + d[1]) % N) * 0.5);
      part(() => {
        line(d[0], 24, d[0], 25 + len, 3, (x) => (x > d[0] + 1 ? 0.7 : 1), 1.7);
        ell(d[0], 26 + len, 2.4, 2.6, 1);
      }, 2);
      box(d[0] - 2, 23, 5, 3, 1);
    }
    for (const d of drips) {
      const t = (f + d[1]) % N;
      const y = 29 + d[2] + (t - 30);
      if (t > 30 && y < 61) drop(d[0], y, 2);
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 7) % 16;
      const x = [19, 29, 40, 34][i], y = [20, 14, 18, 22][i];
      if (t < 8) {
        ell(x + 0.5, y, 1.4, 1.2, 0);
        ell(x + 0.2, y - 0.2, 0.7, 0.6, 1);
      } else if (t < 11) spark(x, y - 2, 4);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ale_wooden_mug_mono;
},
function(){
const homemade_fruit_liqueur_mono = (() => {
  // 果実酒の仕込み瓶 1bit 12fps 48コマ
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
    part(() => {
      box(11, 17, 49, 47, (x) => (x > 54 ? 0.72 : 0.97), 11);
      box(19, 14, 33, 6, tube(18.5, 51.5, 0.55, 1.1));
    }, 3);
    box(14, 25, 43, 36, (x, y) => {
      const dx = Math.max(22 - x, x - 48, 0), dy = Math.max(y - 52, 0);
      if (dx * dx + dy * dy > 66) return null;
      const s = 25 + Math.sin(x * 0.3 + ph * 2);
      if (y < s) return null;
      if (y < s + 1) return 0;
      if (y < s + 2.4) return 1;
      return x < 19 ? 0.82 : x < 30 ? 0.62 : x < 47 ? 0.45 : 0.28;
    });
    for (const c of [[22, 53, 7, 0], [34, 55, 8, 2], [46, 52, 7, 4], [28, 47, 5, 1], [41, 47, 5, 3]]) {
      const s = c[2] - (Math.sin(ph + c[3]) > 0.4 ? 1 : 0);
      const x = c[0] + 0.8 * Math.sin(ph * 3 + c[3]), y = c[1];
      part(() => poly([[x - s / 2, y - 1], [x - 1, y - s / 2 - 1], [x + s / 2, y - 2], [x + s / 2 - 1, y + s / 2], [x - s / 2 + 1, y + s / 2 - 1]],
        (px, py) => (px + py < x + y - 1 ? 1 : px > x + 1 ? 0.72 : 0.92)), 2);
    }
    for (const u of [[23, 38, 0], [44, 34, 2.1], [34, 43, 4.2]]) {
      const y = u[1] + 3 * Math.sin(ph + u[2]);
      part(() => ell(u[0], y, 6.6, 6.6, sph(u[0], y, 6.6, 6.6, 0, 0.66)), 3);
      path([[u[0] + 1, y - 5], [u[0] + 3, y], [u[0] + 1, y + 4.5]], 0.45, 0);
      ell(u[0] - 2.6, y - 2.8, 1.2, 1, 1);
      ell(u[0], y - 5, 0.9, 0.9, 0);
    }
    part(() => box(17, 7, 37, 9, (x, y) => (y < 9 ? 0.6 : 0.24), 3), 3);
    for (let x = 21; x < 52; x += 4) line(x, 10.5, x, 14, 0.45, 0.85);
    line(20, 8.5, 40, 8.5, 0.45, 1);
    line(14.5, 27, 14.5, 50, 0.8, 1);
    line(17, 21, 20, 20, 0.6, 1);
    line(56.5, 30, 56.5, 42, 0.5, 1);
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % N;
      const x = [28, 37, 50, 18][i] + Math.sin(t * 0.5);
      const y = 52 - t / 2;
      if (y > 29) drop(x, y, 1);
    }
    if (f % 24 < 8) spark(50, 23, f % 8 < 4 ? 6 : 3);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return homemade_fruit_liqueur_mono;
},
function(){
const advent_candles_mono = (() => {
  // アドベントキャンドル 1bit 12fps 48コマ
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
    const t = (f + 36) % N;
    const count = t >= 32 ? 4 : Math.floor(t / 8) + 1;
    const all = t >= 32;
    const candle = (x, base, top, i) => {
      part(() => {
        box(x - 3, top, 7, base - top, tube(x - 3.5, x + 3.5, 0.05, 0.75));
        ell(x, top, 3.5, 1.7, 0.75);
      }, 2);
      line(x - 2, top + 1, x - 2, top + 4 + (i % 2) * 2, 0.7, 1);
      line(x, top - 3, x, top - 0.5, 0.5, 0);
      if (i < count) {
        const w = Math.sin(f * TAU / 8 + i * 2);
        part(() => {
          ell(x, top - 6, 3.2, 4.2, 0.6);
          poly([[x - 2.2, top - 8], [x + 3, top - 7], [x + w, top - 13.5]], 0.6);
        }, 2);
        ell(x, top - 5.4, 1.9, 2.9, 1);
        ell(x, top - 4, 0.6, 0.9, 0);
        if (all && (f + i * 2) % 8 < 4) {
          for (const q of [[-5, -8], [5, -8], [-6.5, -4], [6.5, -4]]) drop(x + q[0], top + q[1], 1);
        }
      }
    };
    const ring = (back) => {
      for (let i = 0; i < 30; i++) {
        const a = i * TAU / 30;
        if ((Math.sin(a) < 0) !== back) continue;
        const x = 35 + Math.cos(a) * 24, y = 52 + Math.sin(a) * 9;
        const k = i % 2 ? 0.42 : 0.18;
        part(() => ell(x, y, 5.2, 4.4, k), 2);
        line(x, y, x + Math.cos(a + 0.9) * 6, y + Math.sin(a + 0.9) * 4, 0.45, 0.9);
        line(x, y, x - Math.cos(a - 0.5) * 6, y - Math.sin(a - 0.5) * 4, 0.45, 0.7);
      }
    };
    ring(true);
    candle(25, 47, 28, 1);
    candle(45, 47, 24, 2);
    ring(false);
    candle(15, 54, 33, 0);
    candle(55, 54, 30, 3);
    for (const p of [[25, 58], [47, 59]]) {
      part(() => ell(p[0], p[1], 4.8, 4.2, (x, y) => (((Math.floor((x + y) / 1.7) + Math.floor((x - y) / 1.7)) & 1) ? 0.15 : 0.7)), 2);
    }
    part(() => {
      poly([[36, 60], [27, 55], [27, 65]], 0.8);
      poly([[36, 60], [45, 55], [45, 65]], 0.65);
    }, 3);
    part(() => line(34, 61, 31, 65, 1.5, 0.85), 2);
    part(() => line(38, 61, 41, 65, 1.5, 0.7), 2);
    line(28.5, 56.5, 33, 59, 0.45, 1);
    part(() => box(33, 57, 7, 7, sph(36, 60, 5, 5, 0.4, 1.1), 2), 2);
    for (const b of [[13, 53], [57, 52], [35, 45]]) {
      part(() => ell(b[0], b[1], 2.6, 2.6, sph(b[0], b[1], 2.6, 2.6, 0.45, 1.3)), 2);
    }
    if (all) {
      spark(9, 34, f % 8 < 4 ? 6 : 3);
      spark(61, 40, f % 8 < 4 ? 3 : 6);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return advent_candles_mono;
},
function(){
const toro_nagashi_mono = (() => {
  // 灯籠流し 1bit 12fps 48コマ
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
    const bob = 1.2 * Math.sin(ph * 2);
    part(() => ell(35, 56, 30, 9.4, (x, y, X, Y) => (Y % 5 === 0 && hash(X >> 3, Y) > 0.6 ? 0.7 : 0.1)), 2);
    for (let y = 56; y < 64; y += 2) {
      const w = 14 - (y - 56) + 2 * Math.sin(y * 1.7 + ph * 4);
      const dx = 2 * Math.sin(y * 1.1 - ph * 3);
      line(35 - w + dx, y, 35 + w + dx, y, 0.45, 1);
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 24) / 24;
      const x = [10, 58, 15, 53][i], y = [55, 57, 60, 52][i];
      const w = 1 + t * 4;
      line(x - w, y, x + w, y, 0.45, t < 0.5 ? 1 : 0.65);
    }
    const flick = [0, 1, 0, 2, 1, 0, 1, 2][Math.floor(f / 3) % 8];
    part(() => box(12, 49 + bob, 46, 5, (x, y) => (y < 50.5 + bob ? 0.85 : 0.35), 1), 3);
    for (const x of [20, 34, 48]) line(x, 51 + bob, x, 53 + bob, 0.45, 0);
    part(() => box(19, 15 + bob, 33, 34, (x, y) => {
      const d = Math.hypot((x - 33) / 15, (y - 35 - bob) / 18) - flick * 0.07;
      const k = d < 0.3 ? 1.1 : d < 0.55 ? 0.97 : d < 0.85 ? 0.8 : d < 1.1 ? 0.58 : 0.4;
      return x > 44 ? k - 0.2 : k;
    }), 2);
    part(() => ell(33, 40 + bob, 2.6, 4.2 + flick * 0.6, 1), 2);
    part(() => box(31, 44 + bob, 5, 4, 0.3), 2);
    for (const x of [19, 44, 51]) part(() => line(x, 15 + bob, x, 48 + bob, 1, 0), 0);
    line(19, 31 + bob, 51, 31 + bob, 0.45, 0);
    part(() => box(16, 12 + bob, 39, 4, (x, y) => (y < 13 + bob ? 0.8 : 0.3), 1), 2);
    part(() => box(21, 8 + bob, 29, 4, 0.12, 1), 2);
    line(23, 9 + bob, 46, 9 + bob, 0.35, 0.9);
    part(() => box(17, 47 + bob, 37, 3, 0.4), 2);
    for (const s of [-1, 1]) {
      if (flick > 0) line(35 + s * 22, 24 + bob, 35 + s * 25, 22 + bob, 0.6, 1);
      if (flick > 0) line(35 + s * 22, 31 + bob, 35 + s * 26, 31 + bob, 0.6, 1);
      if (flick > 1) line(35 + s * 22, 38 + bob, 35 + s * 25, 40 + bob, 0.6, 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toro_nagashi_mono;
},
function(){
const totem_pole_mono = (() => {
  // トーテムポール 1bit 12fps 48コマ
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
    const t = f % N;
    const eye = (x, y, lit) => {
      part(() => ell(x, y, 3.2, 2.8, 1), 2);
      if (lit) {
        ell(x, y, 0.6, 0.6, 0);
        spark(x, y, 7);
      } else ell(x, y, 1.5, 1.5, 0);
    };
    for (const s of [-1, 1]) {
      const P = (x, y) => [35 + s * x, y];
      part(() => poly([P(9, 11), P(30, 8), P(29, 15), P(26, 15), P(27, 20), P(23, 20), P(23, 25), P(18, 24), P(9, 24)], s < 0 ? 0.4 : 0.25), 3);
      part(() => poly([P(9, 13), P(28, 10), P(28, 13), P(9, 18)], (x, y, X, Y) => (((X + Y) % 4 < 2) ? 0.1 : 0.7)), 1);
      part(() => poly([P(9, 19), P(24, 16), P(24, 18.5), P(9, 23)], 0.95), 1);
      line(35 + s * 11, 12, 35 + s * 29, 9, 0.45, 1);
    }
    part(() => box(23, 6, 25, 58, (x, y, X, Y) => (hash(X >> 1, Y >> 3) > 0.84 ? 0.2 : tube(22.5, 47.5, 0.2, 0.75)(x))), 3);
    part(() => box(24, 5, 23, 7, 0.25, 3), 2);
    for (const x of [28, 35, 42]) line(x, 6.5, x, 9.5, 0.7, 1);
    part(() => box(25, 12, 21, 9, 0.42, 2), 2);
    eye(29, 16, t >= 24 && t < 44);
    eye(41, 16, t >= 24 && t < 44);
    part(() => poly([[31, 19], [40, 19], [39, 24], [35, 29.5], [32, 24]], (x) => (x < 34 ? 1 : x < 37 ? 0.9 : 0.6)), 2);
    line(32, 23.5, 39, 23.5, 0.45, 0);
    for (const x of [24, 46]) part(() => ell(x, 31, 3.8, 3.8, 0.1), 2);
    part(() => box(23, 30, 25, 16, (x, y, X, Y) => (X % 3 === 0 && Y % 3 === 0 ? 0.7 : 0.06), 4), 3);
    line(27, 32, 33, 33, 0.8, 1);
    line(43, 32, 37, 33, 0.8, 1);
    part(() => ell(35, 41, 7.2, 4.7, 0.85), 2);
    ell(35, 39, 2.7, 1.9, 0);
    line(31, 43, 39, 43, 0.45, 0);
    for (const x of [32.5, 37.5]) poly([[x - 1, 43], [x + 1, 43], [x, 45.5]], 1);
    eye(29, 36, t >= 14 && t < 44);
    eye(41, 36, t >= 14 && t < 44);
    part(() => box(22, 48, 27, 15, (x, y, X, Y) => (hash(X >> 1, Y >> 1) > 0.82 ? 0.3 : 0.68), 5), 3);
    for (const x of [28, 42]) part(() => ell(x, 50, 5, 4.4, 0.6), 2);
    part(() => box(25, 56.5, 21, 4, 0.1, 1.5), 1);
    line(27, 58.5, 43, 58.5, 0.5, 1);
    for (const x of [33, 37]) ell(x, 53.5, 0.7, 0.7, 0);
    eye(28, 50, t >= 4 && t < 44);
    eye(42, 50, t >= 4 && t < 44);
    part(() => box(18, 62, 35, 3, 0.15, 1), 2);
    line(20, 62.5, 50, 62.5, 0.35, 0.9);
    for (const s of [-1, 1]) {
      part(() => poly([[35 + s * 12, 53], [35 + s * 19, 58], [35 + s * 19, 61.5], [35 + s * 12, 61.5]], s < 0 ? 0.75 : 0.45), 2);
    }
    if (t < 4) spark(57, 40, 5);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return totem_pole_mono;
},
function(){
const kokedama_moss_ball_mono = (() => {
  // 苔玉 1bit 12fps 48コマ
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
    part(() => ell(35, 58, 28, 6.4, (x, y) => (y > 60 ? 0.55 : 0.9)), 3);
    part(() => ell(35, 57, 21, 4.5, (x, y) => (y < 56 ? 0.6 : 1)), 1);
    const moss = sph(35, 45, 18, 15, 0.02, 0.8);
    const mossTone = (x, y, X, Y) => {
      const n = hash(X >> 1, Y >> 1);
      return moss(x, y) + (n > 0.8 ? 0.35 : n < 0.18 ? -0.3 : 0);
    };
    part(() => {
      ell(35, 45, 18, 15, mossTone);
      for (let i = 0; i < 22; i++) {
        const a = i * TAU / 22;
        ell(35 + Math.cos(a) * 17, 45 + Math.sin(a) * 14, 2.6, 2.4, mossTone);
      }
    }, 3);
    const sw = (k) => 1.6 * Math.sin(ph * 2 + k);
    part(() => line(35, 33, 34, 24, 1.6, 0.35), 1);
    part(() => line(34, 24, 37, 14, 1.3, 0.35), 1);
    line(34, 25, 24, 19, 0.9, 0);
    line(35, 22, 47, 19, 0.9, 0);
    const maple = (cx, cy, r, rot, k) => {
      const p = [];
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI / 2 + i * TAU / 14 + rot;
        const rr = i % 2 ? r * 0.45 : i === 6 || i === 8 ? r * 0.6 : r;
        p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
      }
      part(() => poly(p, (x, y) => k + ((x - cx) + (y - cy) < -1 ? 0.22 : (x - cx) + (y - cy) > 3 ? -0.18 : 0)), 2);
      const vein = k > 0.5 ? 0 : 1;
      line(cx, cy, cx, cy - r * 0.7, 0.35, vein);
      line(cx, cy, cx - r * 0.6, cy - r * 0.2, 0.35, vein);
      line(cx, cy, cx + r * 0.6, cy - r * 0.2, 0.35, vein);
    };
    maple(23 + sw(0), 18, 9.8, -0.5 + 0.12 * Math.sin(ph * 2), 0.4);
    maple(48 + sw(2), 19, 9.3, 0.5 + 0.12 * Math.sin(ph * 2 + 2), 0.75);
    maple(36 + sw(4), 15, 10.3, 0.12 * Math.sin(ph * 2 + 4), 0.3);
    const d = [[26, 39], [44, 43], [31, 52], [41, 36]];
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % N;
      drop(d[i][0], d[i][1], 2);
      if (t < 10) spark(d[i][0], d[i][1] - 1, t < 3 || t > 6 ? 3 : 7);
    }
    const fall = (f % N) / N;
    const lx = 55 + 4 * Math.sin(fall * TAU * 2), ly = 25 + fall * 28;
    part(() => poly([[lx - 3.5, ly], [lx, ly - 2.4], [lx + 3.5, ly], [lx, ly + 2.4]], 0.45), 2);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kokedama_moss_ball_mono;
},
function(){
const rotating_bookcase_mono = (() => {
  // 回転本棚 1bit 12fps 48コマ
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
    const rot = f * TAU / N;
    part(() => box(11, 14, 49, 48, (x) => (Math.abs(x - 35) > 19 ? 0.04 : 0.14), 2), 2);
    const covers = [
      () => 1,
      () => 0.2,
      (x, y, X, Y) => (Y % 4 < 2 ? 0.15 : 0.9),
      () => 0.7,
      (x, y, X, Y) => (X % 3 === 0 && Y % 3 === 0 ? 0 : 0.95),
      () => 0.45,
      (x, y, X, Y) => ((X + Y) % 6 < 3 ? 0.2 : 0.85),
      () => 0.85,
      (x, y, X, Y) => (((X >> 1) + (Y >> 1)) % 2 ? 0.1 : 0.8),
      () => 0.32
    ];
    const shelf = (y0, y1, off) => {
      const n = 18;
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n + rot;
        if (Math.cos(a) <= 0.12) continue;
        const x = 35 + Math.sin(a) * 23;
        const w = Math.max(1.5, 7.8 * Math.cos(a));
        const id = (i * 7 + off) % 10;
        const top = y0 + [0, 3, 1, 4, 2][(i + off) % 5];
        const x0 = x - w / 2;
        part(() => box(x0, top, w, y1 - top, covers[id]), 2);
        if (w > 3) {
          const ink = id === 1 || id === 5 || id === 9 ? 1 : 0;
          line(x0 + 0.6, top + 3, x0 + w - 1.8, top + 3, 0.4, ink);
          line(x0 + 0.6, y1 - 4, x0 + w - 1.8, y1 - 4, 0.4, ink);
        }
      }
    };
    shelf(19, 36, 0);
    shelf(42, 58, 4);
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + rot + TAU / 36;
      if (Math.cos(a) <= 0.1) continue;
      const x = 35 + Math.sin(a) * 24;
      part(() => box(x - 1, 16, 3.4, 44, tube(x - 1.5, x + 1.9, 0.45, 1.1)), 2);
    }
    const disc = (y, h) => {
      part(() => {
        ell(35, y + h, 28, 4, 0.3);
        box(7, y, 57, h + 1, tube(6.5, 63.5, 0.15, 0.6));
      }, 2);
      part(() => ell(35, y, 28, 4.5, (x, u) => (u < y - 1 ? 0.9 : 0.72)), 2);
      line(14, y - 1, 34, y - 2.8, 0.5, 1);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + rot;
        if (Math.cos(a) > 0) ell(35 + Math.sin(a) * 26, y + h + 1 + 2 * Math.cos(a), 0.9, 0.9, 1);
      }
    };
    part(() => {
      ell(35, 41, 26, 3, 0.3);
      box(10, 36, 51, 5, tube(9.5, 60.5, 0.2, 0.7));
    }, 2);
    part(() => ell(35, 37, 25, 2.2, 0.85), 1);
    disc(57, 3);
    disc(15, 3);
    part(() => box(29, 9, 12, 7, tube(28.5, 40.5, 0.2, 0.8), 2), 2);
    line(31, 11, 31, 13.5, 0.55, 1);
    part(() => line(34, 9, 30, 5, 1.8, 0.75, 0.8), 1);
    part(() => line(35, 9, 36, 4.5, 1.8, 0.55, 0.8), 1);
    part(() => line(36, 9, 41, 6, 1.8, 0.35, 0.8), 1);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rotating_bookcase_mono;
},
function(){
const baby_high_chair_mono = (() => {
  // ベビーチェア 1bit 12fps 48コマ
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
    const wood = (k) => (x, y, X, Y) => (hash(X >> 1, Y >> 3) > 0.86 ? k - 0.3 : k);
    part(() => line(25, 40, 18, 62, 2.4, 0.3), 2);
    part(() => line(46, 40, 53, 62, 2.4, 0.3), 2);
    part(() => line(23, 42, 11, 63, 2.8, wood(0.92)), 2);
    part(() => line(48, 42, 60, 63, 2.8, wood(0.66)), 2);
    part(() => line(17, 53, 54, 53, 2, wood(0.72)), 2);
    part(() => line(22, 10, 24, 38, 2.8, wood(0.92)), 2);
    part(() => line(49, 10, 47, 38, 2.8, wood(0.66)), 2);
    part(() => box(21, 6, 30, 8, wood(0.85), 3), 3);
    part(() => box(31, 8, 10, 3, 0.05, 1.5), 1);
    part(() => box(25, 15, 22, 21, sph(36, 25, 16, 16, 0.45, 1), 6), 3);
    for (const q of [[30, 21], [41, 21], [35.5, 26], [30, 31], [41, 31]]) {
      ell(q[0] + 0.3, q[1] + 0.3, 1.4, 1.4, 0);
      ell(q[0], q[1], 0.5, 0.5, 1);
    }
    part(() => box(18, 39, 35, 6, (x, y) => (y > 42 ? 0.45 : 0.75), 3), 2);
    part(() => ell(35, 39, 27, 6.2, 0.3), 2);
    part(() => ell(35, 37, 27, 6.2, 0.82), 2);
    part(() => ell(35, 37, 22, 4, 1), 1);
    const j = [0, 1, 0, -1, 0, 1, -1, 0][f % 8];
    const up = f % 4 < 2 ? 1 : 0;
    part(() => ell(20, 36, 5.8, 2.8, 0.25), 2);
    part(() => ell(20, 35, 3.9, 1.4, 0.7), 1);
    part(() => line(34, 37 - j, 49, 36 + j - up, 1.3, 0.8), 2);
    part(() => line(44, 36, 50, 36 + j - up, 1.8, 0.2), 2);
    part(() => ell(32, 37 - j, 4.2, 2.8, sph(32, 37 - j, 4.2, 2.8, 0.35, 1.3)), 2);
    if (up) {
      for (const q of [[28, 31], [39, 31], [52, 32]]) line(q[0], q[1], q[0] + (q[0] < 35 ? -2 : 2), q[1] - 2.5, 0.55, 1);
    }
    if (f % 24 < 8) spark(57, 20, f % 8 < 4 ? 6 : 3);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return baby_high_chair_mono;
},
function(){
const camping_folding_chair_mono = (() => {
  // キャンプチェア 1bit 12fps 48コマ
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
    const sag = 2.5 + 2.5 * Math.sin(ph * 2);
    const glow = f % 6 < 3 ? 0.92 : 0.7;
    const pipe = (x0, y0, x1, y1) => {
      part(() => line(x0, y0, x1, y1, 2, 0.05), 0);
      line(x0 - 0.8, y0, x1 - 0.8, y1, 0.45, x0 < 35 ? 1 : 0.6);
    };
    pipe(18, 38, 22, 57);
    pipe(52, 38, 48, 57);
    pipe(18, 8, 16, 38);
    pipe(52, 8, 54, 38);
    const weave = (k) => (x, y, X, Y) => (((X + Y) % 6 === 0) ? k - 0.25 : k);
    // 背布
    part(() => box(19, 9, 33, 28, (x, y) => {
      const u = (x - 35) / 16;
      const top = 10 + (1 - u * u) * sag * 0.5, bot = 30 + (1 - u * u) * sag * 0.6;
      if (y < top || y > bot) return null;
      if (Math.abs(y - top - 2) < 0.5 || Math.abs(y - bot + 2) < 0.5) return 0.95;
      if (x > 46) return glow;
      return x < 24 ? 0.45 : x < 38 ? 0.3 : 0.18;
    }), 3);
    part(() => box(31, 17 + sag * 0.5, 9, 6, 0.95, 1), 2);
    line(33, 21 + sag * 0.5, 37, 21 + sag * 0.5, 0.4, 0);
    ell(35, 19 + sag * 0.5, 0.9, 0.9, 0);
    // 座面
    part(() => box(16, 36, 39, 18, (x, y) => {
      const u = Math.max(0, 1 - ((x - 35) / 18) * ((x - 35) / 18));
      const top = 38 + u * sag, bot = 45.5 + u * sag;
      if (y < top || y > bot) return null;
      if (y < top + 1.6) return 0.75;
      if (y > bot - 2) return 0.08;
      if (x > 46) return glow;
      return weave(x < 24 ? 0.55 : x < 40 ? 0.42 : 0.25)(x, y, Math.round(dx0(x)), Math.round(dy0(y)));
    }), 3);
    pipe(17, 46, 53, 63);
    pipe(53, 46, 17, 63);
    part(() => ell(35, 54.5, 2.4, 2.4, sph(35, 54.5, 2.4, 2.4, 0.5, 1.2)), 2);
    part(() => box(13, 62, 8, 3, 0.15, 1), 2);
    part(() => box(50, 62, 8, 3, 0.15, 1), 2);
    // 肘掛けと飲み物入れ
    part(() => box(8, 33, 14, 5, 0.12, 2), 2);
    part(() => box(49, 33, 15, 5, 0.12, 2), 2);
    line(9.5, 34, 19.5, 34, 0.45, 1);
    part(() => box(55, 26, 8, 8, tube(54.5, 62.5, 0.25, 1)), 2);
    part(() => ell(58.5, 26, 4, 1.7, 0.6), 2);
    line(55.5, 30, 61.5, 30, 0.5, 0);
    part(() => box(54, 33, 10, 10, weave(0.4), 2), 2);
    line(55.5, 35, 62, 35, 0.45, 1);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % N;
      if (t < 32) drop(64 + Math.sin(t * 0.4), 59 - t / 2, t < 16 ? 2 : 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return camping_folding_chair_mono;
}
]);
