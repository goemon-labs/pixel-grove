window.pixelBatch("4351-mono",[
function(){
const graduation_cap_mono = (() => {
  // 角帽 1bit 12fps 48コマ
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
    const lift = (k) => 11 * Math.max(0, Math.sin(k * TAU / N));
    const cy = 34 - lift(f), lag = 34 - lift(f - 5);
    const a = ph + 0.5, tilt = 0.16 * Math.sin(ph);
    const pt = (ang, r = 1) => {
      const x = Math.cos(ang) * 27 * r, y = Math.sin(ang) * 11.5 * r;
      return [35 + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
    };
    const c = [0, 1, 2, 3].map((i) => pt(a + i * TAU / 4));
    part(() => {
      poly([[22, cy + 3], [48, cy + 3], [47, cy + 17], [41, cy + 20], [29, cy + 20], [23, cy + 17]], (x) => clamp(0.5 - (x - 24) * 0.022, 0.04, 0.5));
      line(25, cy + 15.5, 45, cy + 15.5, 0.45, 0.95);
      line(25.5, cy + 6, 25.5, cy + 13, 0.5, 0.9);
    }, 3);
    part(() => poly(c.map((p) => [p[0], p[1] + 3]), 0.08), 2);
    part(() => {
      poly(c, (x, y) => clamp(0.3 - ((x - 35) + (y - cy) * 2) * 0.008, 0.07, 0.62));
    }, 2);
    for (let i = 0; i < 4; i++) {
      const p = c[i], q = c[(i + 1) % 4];
      line(35 + (p[0] - 35) * 0.84, cy + (p[1] - cy) * 0.8, 35 + (q[0] - 35) * 0.84, cy + (q[1] - cy) * 0.8, 0.35, (p[1] + q[1]) / 2 < cy ? 1 : 0.5);
    }
    const e = pt(a + 0.7, 0.86);
    const ex = clamp(e[0] + 3 * Math.sin(ph - 1.2), 10, 60);
    const ey = Math.max(e[1] + 8, lag + 15);
    part(() => path([[35, cy - 1], [e[0], e[1]], [ex, ey]], 1.4, 1), 1);
    part(() => poly([[ex - 2, ey], [ex + 2, ey], [ex + 5.5, ey + 11], [ex - 4.5, ey + 11]], (x, y, X) => (X % 3 === 0 ? 0 : x < ex ? 1 : 0.8)), 2);
    part(() => box(Math.round(ex) - 3, ey - 1.5, 7, 3, sph(ex, ey, 4, 2.5, 0.5, 1), 1), 2);
    part(() => ell(35, cy - 1, 3.8, 2.5, sph(35, cy - 1, 3.8, 2.5, 0.35, 1.2)), 2);
    if (f % 24 < 8) spark(c[2][0] + 6, cy - 6, f % 8 < 4 ? 6 : 3);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return graduation_cap_mono;
},
function(){
const junihitoe_mono = (() => {
  // 十二単 1bit 12fps 48コマ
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
    const sw = 1.4 * Math.sin(ph);
    const lit = Math.floor(f / 6) % 4;
    const pats = [
      (x, y, X, Y) => (X % 4 === 0 && Y % 4 === 0 ? 0 : 0.97),
      (x, y, X, Y) => ((X + Y) % 5 === 0 ? 0 : 0.85),
      (x, y, X, Y) => (Y % 3 === 0 ? 0.2 : 0.75),
      (x, y, X, Y) => (((X >> 1) + (Y >> 1)) % 2 ? 0.15 : 0.7)
    ];
    const tone = (i) => (lit === i ? 1 : pats[i]);
    for (let i = 3; i >= 0; i--) {
      const w = i * 2;
      part(() => poly([[24, 34], [46, 34], [55 + w + sw, 55 + i * 2], [52 + w + sw, 58 + i * 2], [18 - w + sw, 58 + i * 2], [15 - w + sw, 55 + i * 2]], i ? tone(i - 1) : 0.4), 2);
    }
    for (const q of [[18, 52], [27, 49], [45, 50], [52, 54]]) {
      part(() => ell(q[0] + sw, q[1], 2.4, 2.4, 1), 2);
      ell(q[0] + sw, q[1], 0.7, 0.7, 0);
    }
    part(() => poly([[27, 9], [43, 9], [47, 22], [48, 46], [44, 50], [26, 50], [22, 46], [23, 22]], (x, y, X, Y) => ((X + (Y >> 3)) % 7 === 0 && y > 14 && y < 40 ? 0.75 : 0.05)), 2);
    for (const s of [-1, 1]) {
      const P = (x, y) => [35 + s * x, y];
      part(() => poly([P(4, 26), P(12, 29), P(27, 44), P(26, 47), P(8, 47)], s < 0 ? 0.55 : 0.32), 3);
      line(35 + s * 9, 31, 35 + s * 22, 43, 0.45, 1);
      for (let i = 3; i >= 0; i--) {
        part(() => poly([P(8, 45 + i * 2), P(26 - i, 45 + i * 2), P(25 - i, 47.4 + i * 2), P(8, 47.4 + i * 2)], tone(i)), 1);
      }
      part(() => ell(35 + s * 17, 40, 2.6, 2.6, 1), 2);
      ell(35 + s * 17, 40, 0.7, 0.7, 0);
    }
    part(() => poly([[29, 24], [41, 24], [45, 46], [25, 46]], 0.45), 3);
    for (let i = 0; i < 4; i++) {
      line(29 + i, 24 + i, 35, 35 + i * 1.2, 0.55, i % 2 ? 0 : (lit === i ? 1 : 0.85));
      line(41 - i, 24 + i, 35, 35 + i * 1.2, 0.55, i % 2 ? 0 : (lit === i ? 1 : 0.85));
    }
    part(() => ell(35, 17, 7.2, 7.7, sph(35, 17, 7.2, 7.7, 0.8, 1.25)), 2);
    part(() => poly([[28, 17], [28, 11], [32, 8], [38, 8], [42, 11], [42, 17], [40, 13], [35, 12], [30, 13]], 0.05), 1);
    path([[30.5, 10.8], [33, 9.5], [36, 9.3]], 0.35, 0.9);
    const blink = f % 24 < 2;
    for (const x of [32, 38]) {
      if (blink) line(x - 0.8, 17.6, x + 0.8, 17.6, 0.4, 0);
      else line(x, 16.8, x, 18, 0.65, 0);
      ell(x + (x < 35 ? -1.2 : 1.2), 20.2, 1.3, 0.8, 0.6);
    }
    line(34.6, 21.3, 35.4, 21.3, 0.45, 0);
    part(() => ell(35, 7, 4.4, 2.8, sph(35, 7, 4.4, 2.8, 0.4, 1.2)), 2);
    part(() => ell(35, 4.2, 1.2, 1.2, 1), 1);
    const base = [35, 45], fan = [base];
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI * (0.84 - 0.085 * i) + 0.04 * Math.sin(ph);
      fan.push([base[0] + Math.cos(a) * 12.5, base[1] + Math.sin(a) * 12.5]);
    }
    part(() => poly(fan, 1), 2);
    for (let i = 1; i < 8; i++) {
      const a = -Math.PI * (0.84 - 0.085 * i) + 0.04 * Math.sin(ph);
      line(35, 45, 35 + Math.cos(a) * 11.5, 45 + Math.sin(a) * 11.5, 0.25, 0);
    }
    for (const q of [[31.5, 37.5], [39, 38]]) {
      ell(q[0], q[1], 2, 2, 0);
      ell(q[0], q[1], 0.8, 0.8, 1);
    }
    part(() => ell(35, 45, 2.7, 2.2, 0.9), 2);
    spark(14 + lit * 14, 44 - (lit % 2) * 14, f % 6 < 3 ? 5 : 3);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return junihitoe_mono;
},
function(){
const wetsuit_mono = (() => {
  // ウェットスーツ 1bit 12fps 48コマ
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
    part(() => path([[35, 13], [35, 9], [39, 7], [39, 4], [36, 3], [33, 4], [32, 6]], 1.2, 0.9), 1);
    part(() => {
      line(12, 20, 35, 11, 2.2, 0.65);
      line(35, 11, 58, 20, 2.2, 0.5);
    }, 2);
    const band = (f * 2) % 96;
    const gloss = (base) => (x, y, X, Y) => {
      const d = x + y - (band + 40);
      if (d > -1.2 && d < 2.2) return d > 0 && d < 1.2 ? 0.95 : 0.45;
      return base;
    };
    for (const s of [-1, 1]) {
      part(() => line(35 + s * 12, 19, 35 + s * 19, 40, 4.2, gloss(s < 0 ? 0.14 : 0.04), 2.8), 3);
      line(35 + s * 14, 20, 35 + s * 20, 37, 0.7, (x, y, X, Y) => ((X + Y) & 1 ? 1 : 0.8));
      part(() => line(35 + s * 19, 39, 35 + s * 19.6, 42, 3, 0.7), 2);
    }
    part(() => poly([[30, 13], [40, 13], [41, 16], [49, 18], [47, 30], [44, 38], [47, 47], [46, 62], [39, 62], [36, 47], [34, 47], [31, 62], [24, 62], [23, 47], [26, 38], [23, 30], [21, 18], [29, 16]],
      (x, y, X, Y) => gloss(x < 27 ? 0.18 : x < 42 ? 0.04 : 0)(x, y, X, Y)), 3);
    for (const s of [-1, 1]) {
      path([[35 + s * 6, 17], [35 + s * 4, 30], [35 + s * 8, 44], [35 + s * 7, 60]], 0.75, (x, y, X, Y) => ((X + Y) & 1 ? 1 : 0.85));
    }
    part(() => box(30, 13, 11, 3.4, 0.7), 2);
    line(35, 17, 35, 34, 0.45, 1);
    part(() => box(34, 16, 3, 4.5, 1, 1), 2);
    part(() => box(25, 59, 6.5, 4, 0.65), 2);
    part(() => box(40, 59, 6.5, 4, 0.55), 2);
    for (const d of [[28, 22, 0], [44, 30, 17], [30, 40, 31], [41, 46, 9], [17, 30, 24], [52, 28, 39]]) {
      const t = (f + d[2]) % N;
      const y = d[1] + Math.max(0, t - 16) / 2;
      drop(d[0], y, 1);
      if (t > 16) line(d[0], y - 3, d[0], y - 1.6, 0.35, 0.8);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return wetsuit_mono;
},
function(){
const playing_card_tower_mono = (() => {
  // トランプタワー 1bit 12fps 48コマ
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
    const lift = f >= 28 && f < 42 ? 5 * Math.sin((f - 28) * Math.PI / 14) : 0;
    const since = (f - 42 + N) % N;
    const amp = since < 30 ? 2.6 * (1 - since / 30) * Math.sin(since * TAU / 10) : 0;
    const sx = (x, y) => x + amp * Math.max(0, 62 - y) / 46;
    const backs = [
      (x, y, X, Y) => ((X + Y) % 4 < 2 ? 0 : 1),
      (x, y, X, Y) => (((X >> 1) + (Y >> 1)) % 2 ? 0.1 : 0.62)
    ];
    const card = (x0, y0, x1, y1, col) => {
      const a = sx(x0, y0), b = sx(x1, y1);
      part(() => line(a, y0, b, y1, 3, 1), 2);
      line(a + (b - a) * 0.08, y0 + (y1 - y0) * 0.08, a + (b - a) * 0.92, y0 + (y1 - y0) * 0.92, 1.6, backs[col]);
    };
    const house = (x, y, n, dy) => {
      card(x - 1, y - 13 - dy, x - 7, y - dy, n % 2);
      card(x + 1, y - 13 - dy, x + 7, y - dy, (n + 1) % 2);
    };
    house(17, 62, 0, 0);
    house(35, 62, 1, 0);
    house(53, 62, 0, 0);
    card(17, 47, 34, 47, 1);
    card(36, 47, 53, 47, 0);
    house(26, 45, 1, 0);
    house(44, 45, 0, 0);
    card(26, 30, 44, 30, 0);
    house(35, 27, 1, lift);
    if (lift > 1) {
      for (const s of [-1, 1]) line(35 + s * 11, 23 - lift, 35 + s * 14, 20 - lift, 0.6, 1);
    }
    if (since > 2 && since < 14) {
      for (const s of [-1, 1]) line(35 + s * 16, 26, 35 + s * 18.5, 35, 0.6, 1);
    }
    if (f % 16 < 6) spark(53, 16, f % 16 < 3 ? 6 : 3);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return playing_card_tower_mono;
},
function(){
const hopping_pogo_mono = (() => {
  // ホッピング 1bit 12fps 48コマ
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
    const t = (f % 24) / 24;
    const air = t > 0.45 ? Math.sin((t - 0.45) / 0.55 * Math.PI) : 0;
    const comp = t <= 0.45 ? 8 * Math.sin(t / 0.45 * Math.PI) : 0;
    const h = 6 * air;
    const tip = 63 - h;
    const foot = tip - 31 + comp;
    const top = foot - 21;
    part(() => box(32, top + 3, 7, foot - top - 3, tube(31.5, 38.5, 0.25, 1)), 2);
    part(() => box(31, top + 8, 9, foot - top - 11, tube(30.5, 39.5, 0.05, 0.65)), 3);
    part(() => box(20, top + 1, 31, 5, (x, y) => (y < top + 2.5 ? 0.75 : 0.32), 2), 3);
    for (const x of [17, 45]) {
      part(() => box(x, top, 9, 7, (u, v, X) => (X % 4 === 0 ? 0.6 : 0.08), 2), 2);
      line(x + 1.5, top + 1.5, x + 6, top + 1.5, 0.4, 1);
    }
    part(() => box(31, top - 1, 9, 8, sph(35, top + 3, 6, 6, 0.1, 0.95), 3), 3);
    const y0 = foot + 6, step = (tip - 8 - y0) / 4;
    for (let i = 0; i < 4; i++) {
      const y = y0 + i * step;
      part(() => line(43, y, 27, y + step / 2, 1, 0.35), 1);
      part(() => line(27, y + step / 2, 43, y + step, 1.6, (x) => (x < 34 ? 1 : x < 39 ? 0.85 : 0.6)), 2);
    }
    part(() => box(19, foot, 32, 5.5, (x, y) => (y < foot + 1.5 ? 0.75 : 0.3), 2), 3);
    for (let x = 22; x < 30; x += 3) {
      ell(x, foot + 2.5, 0.7, 0.7, 1);
      ell(x + 19, foot + 2.5, 0.7, 0.7, 1);
    }
    part(() => box(31, tip - 6, 9, 3, tube(30.5, 39.5, 0.4, 1)), 2);
    part(() => poly([[31, tip - 3], [40, tip - 3], [43, tip + 1], [28, tip + 1]], (x) => (x < 33 ? 0.45 : 0.1)), 2);
    if (h > 3) {
      for (const x of [23, 47]) line(x, tip - 2, x, 65, 0.6, 1);
    }
    if (t < 0.12) {
      for (const s of [-1, 1]) {
        line(35 + s * 12, 61, 35 + s * 18, 57, 0.8, 1);
        line(35 + s * 14, 64, 35 + s * 21, 64, 0.8, 1);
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
return hopping_pogo_mono;
},
function(){
const amidakuji_mono = (() => {
  // あみだくじ 1bit 12fps 48コマ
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
    const t = (f + 22) % N;
    part(() => box(8, 6, 55, 59, 0.55, 2), 2);
    part(() => box(7, 5, 54, 58, (x, y) => (x + y > 108 ? 0.85 : 1), 2), 3);
    part(() => poly([[52, 63], [61, 54], [61, 63]], HOLE), 0);
    part(() => poly([[52.5, 62.5], [60.5, 54.5], [52.5, 54.5]], 0.65), 2);
    const xs = [14, 27, 40, 53];
    for (const x of xs) line(x, 11, x, 46, 0.45, 0);
    for (const r of [[0, 17], [2, 21], [1, 27], [0, 34], [2, 37], [1, 42]]) line(xs[r[0]], r[1], xs[r[0] + 1], r[1], 0.45, 0);
    for (let i = 0; i < 4; i++) {
      part(() => ell(xs[i], 10, 2.7, 2.7, [0, 1, 0.5, 0.2][i]), 2);
    }
    const way = [[14, 11], [14, 17], [27, 17], [27, 27], [40, 27], [40, 37], [53, 37], [53, 47]];
    let dist = Math.min(t, 34) / 34 * 75, pos = way[0];
    for (let i = 1; i < way.length; i++) {
      const a = way[i - 1], b = way[i];
      const l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
      const u = Math.min(1, dist / l);
      pos = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      line(a[0], a[1], pos[0], pos[1], 1.3, (x, y, X, Y) => ((X + Y) % 6 < 2 ? 0.85 : 0));
      dist -= l;
      if (dist <= 0) break;
    }
    const win = t >= 34;
    if (win) {
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12 + (t % 4 < 2 ? 0.26 : 0);
        line(52 + Math.cos(a) * 8, 54 + Math.sin(a) * 7, 52 + Math.cos(a) * 11, 54 + Math.sin(a) * 9, 0.45, 0);
      }
    }
    part(() => box(46, 53, 13, 8, (x, y, X, Y) => (Y % 4 === 0 ? 0.1 : 0.55)), 2);
    part(() => box(46, 49, 13, 5, (x, y) => (y < 50.5 ? 0.6 : 0.25), 2), 2);
    line(46, 54, 58, 54, 0.5, 1);
    for (const x of [49, 55]) line(x, 50, x, 59.5, 0.55, 1);
    part(() => box(51, 52.5, 3, 4.5, 1), 2);
    ell(52, 55, 0.6, 0.6, 0);
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.4 : 7.5;
      p.push([27 + Math.cos(a) * r, 55 + Math.sin(a) * r]);
    }
    part(() => poly(p, (x, y) => (x + y < 82 ? 1 : 0.5)), 2);
    for (const x of [14, 40]) {
      line(x - 3, 52, x + 3, 58, 0.65, 0.2);
      line(x + 3, 52, x - 3, 58, 0.65, 0.2);
    }
    if (!win) {
      part(() => ell(pos[0], pos[1], 3.6, 3.6, sph(pos[0], pos[1], 3.6, 3.6, 0, 0.55)), 2);
      ell(pos[0] - 1.1, pos[1] - 1.2, 0.8, 0.8, 1);
    } else {
      spark(48, 46, t % 4 < 2 ? 6 : 4);
      spark(59, 47, t % 4 < 2 ? 3 : 4);
      spark(44, 58, t % 4 < 2 ? 4 : 3);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return amidakuji_mono;
},
function(){
const electric_blanket_mono = (() => {
  // 電気毛布 1bit 12fps 48コマ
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
    const plaid = (x, y) => {
      const a = ((x + 3) % 12 + 12) % 12, b = ((y + 1) % 9 + 9) % 9;
      if ((a >= 7 && a < 8) || (b >= 6 && b < 6.9)) return 1;
      const v = a < 4, h = b < 3;
      return v && h ? 0.08 : v || h ? 0.38 : 0.78;
    };
    const fold = (x, y, w, h) => {
      part(() => box(x, y, w, h, (px, py) => {
        if (py <= y + 0.8) return 1;
        const k = plaid(px, py);
        return py > y + h - 3 ? k * 0.55 : k;
      }, 5), 3);
    };
    fold(5, 49, 49, 14);
    fold(7, 38, 47, 13);
    fold(6, 29, 46, 12);
    part(() => line(8, 34, 8, 38, 2.2, 0.85), 2);
    for (let x = 10; x < 50; x += 4) part(() => ell(x, 40.3, 2.3, 1.9, 0.95), 2);
    part(() => path([[50, 55], [56, 61], [60, 56], [57, 51]], 1, 0.1), 0);
    part(() => box(49, 36, 15, 18, (x, y) => (x > 60 || y > 51 ? 0.65 : 0.97), 5), 3);
    part(() => ell(56.5, 48, 3.8, 3.8, 0.7), 2);
    line(56.5, 45.5, 56.5, 47.8, 0.45, 0);
    const on = f % 16 < 12;
    part(() => ell(56.5, 40.5, 3, 2.8, on ? sph(56, 40, 3, 2.8, 0.7, 1.3) : 0.2), 2);
    if (on) {
      for (const d of [[50, 33.5], [56.5, 31.5], [63, 33.5]]) line(d[0], d[1], 56.5 + (d[0] - 56.5) * 0.65, d[1] + 2.2, 0.55, 1);
    }
    for (let i = 0; i < 3; i++) {
      const rise = (f + i * 5) % 12;
      const x = 16 + i * 13;
      const p = [];
      for (let k = 0; k < 14; k += 2) {
        p.push([x + 2.4 * Math.sin((k + f / 2) * 0.7 + i), 25 - k - rise / 2]);
      }
      part(() => path(p, 1.3, 1), 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return electric_blanket_mono;
},
function(){
const mosquito_zapper_mono = (() => {
  // 電撃殺虫灯 1bit 12fps 48コマ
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
    const p = 1.5 + 1.5 * Math.sin(ph * 4);
    part(() => {
      ell(35, 8, 4.8, 4.3, 0.75);
      ell(35, 8, 2, 2, HOLE);
    }, 2);
    part(() => line(35, 11, 35, 15, 1.3, 0.8), 1);
    part(() => box(17, 24, 37, 31, (x, y) => {
      const d = Math.hypot((x - 35) / (15 + p), (y - 39) / 18);
      return d < 0.6 ? 0.72 : d < 0.85 ? 0.45 : d < 1.1 ? 0.22 : 0.07;
    }), 2);
    for (const x of [29, 37]) {
      part(() => box(x, 28, 5.4, 23, tube(x - 0.5, x + 4.9, p > 1 ? 0.8 : 0.55, 1.1), 2), 2);
      part(() => box(x - 1, 26, 7.4, 3, 0.7), 2);
      part(() => box(x - 1, 50, 7.4, 3, 0.5), 2);
    }
    for (let x = 22; x <= 48; x += 6.6) line(x + 0.2, 24, x + 0.2, 54, 0.45, 0);
    line(17, 39.5, 53, 39.5, 0.55, 0);
    part(() => box(14, 22, 5, 34, tube(13.5, 18.5, 0.05, 0.6)), 2);
    part(() => box(51, 22, 5, 34, tube(50.5, 55.5, 0.02, 0.45)), 2);
    part(() => poly([[30, 13], [40, 13], [56, 22], [59, 26], [11, 26], [14, 22]], (x, y) => (y >= 23.5 ? 0.08 : x < 27 ? 0.6 : x < 40 ? 0.35 : 0.15)), 3);
    line(17, 22, 30, 15, 0.5, 1);
    part(() => box(31, 13, 9, 3.4, 0.25), 2);
    part(() => box(13, 53, 45, 6.5, (x, y) => (y < 54.5 ? 0.7 : 0.18), 2), 3);
    part(() => poly([[20, 59.5], [50, 59.5], [45, 64], [25, 64]], tube(20, 50, 0.04, 0.45)), 2);
    const s = f % 12;
    if (s < 4) {
      const n = Math.floor(f / 12);
      const x = [22, 46, 24, 44][n], y = [34, 45, 47, 32][n];
      const bolt = [[x - 4, y - 5], [x, y - 2], [x - 2, y + 1], [x + 3, y + 3], [x + 1, y + 6]];
      path(bolt, 1.6, 0);
      path(bolt, 0.75, 1);
      spark(x, y, s < 2 ? 11 : 5);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mosquito_zapper_mono;
},
function(){
const water_flosser_mono = (() => {
  // 口腔洗浄器 1bit 12fps 48コマ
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
    // 水タンク
    part(() => box(7, 15, 25, 23, (x, y) => (x > 27 ? 0.75 : 0.96), 4), 3);
    const wl = 22 + Math.sin(f * TAU / 24);
    box(9, wl, 21, 36 - wl, (x, y) => (y < wl + 0.8 ? 0 : x < 13 ? 0.65 : x > 25 ? 0.3 : 0.48));
    line(11.5, 18, 11.5, 33, 0.7, 1);
    for (let i = 0; i < 3; i++) {
      const y = 35 - ((f + i * 16) % 48) / 4;
      if (y > wl + 1.5) {
        ell(15 + i * 5, y, 1.3, 1.3, 1);
        ell(15 + i * 5, y, 0.5, 0.5, 0);
      }
    }
    part(() => box(9, 11, 21, 6, tube(8.5, 29.5, 0.55, 1.1), 2), 2);
    part(() => box(5, 37, 29, 27, (x, y) => (x > 29 || y > 60 ? 0.6 : x > 26 ? 0.85 : 1), 4), 3);
    part(() => box(8, 40, 23, 4, 0.2, 1), 1);
    line(10, 41, 20, 41, 0.35, 0.9);
    part(() => ell(19.5, 54, 6.3, 6.3, sph(19.5, 54, 6.3, 6.3, 0.3, 1)), 2);
    part(() => ell(19.5, 54, 3.7, 3.7, sph(19.5, 54, 3.7, 3.7, 0, 0.55)), 2);
    line(19.5, 51, 19.5, 53.5, 0.45, 1);
    part(() => ell(11, 48.5, 2, 1.6, f % 16 < 10 ? 1 : 0.3), 2);
    // ホース
    const hose = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16, v = 1 - u;
      hose.push([v * v * 32 + 2 * u * v * 39 + u * u * 43, v * v * 58 + 2 * u * v * 70 + u * u * 55]);
    }
    part(() => path(hose, 1.8, (x, y) => (Math.floor((x + y) / 1.6) % 2 ? 0.45 : 0.9)), 2);
    // ノズル
    part(() => line(43, 53, 43, 33, 4.5, tube(38.5, 47.5, 0.5, 1.15)), 3);
    part(() => box(39, 39, 9, 4, 0.25, 1), 2);
    part(() => ell(43, 34, 2, 2.4, 0.3), 2);
    line(43, 47, 43, 50, 1.2, 0.3);
    part(() => box(40, 25, 7, 5, tube(39.5, 46.5, 0.3, 1), 1), 2);
    part(() => path([[43, 25], [43, 20], [46, 17], [50, 17]], 1.5, 0.8), 1);
    const jet = (x) => 17 + (x - 50) * (x - 50) / 28;
    const stream = [];
    for (let x = 51; x <= 63; x += 1.5) stream.push([x, jet(x)]);
    part(() => path(stream, 1.5, (x) => (((x - f * 2) % 6 + 6) % 6 < 3.5 ? 1 : 0.5)), 1);
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 3) % 12;
      const x = [62, 56, 64, 58][i], y = [28, 29, 19, 9][i];
      if (t < 4) drop(x, y, 2 + (t >> 1));
      else if (t < 8) spark(x, y, 4);
      else if (t < 10) for (const q of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) drop(x + q[0], y + q[1], 1);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return water_flosser_mono;
},
function(){
const coconut_water_mono = (() => {
  // ココナッツジュース 1bit 12fps 48コマ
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
    const d = 1.3 * Math.sin(ph * 2);
    part(() => poly([[23 + d, 60], [47 + d, 60], [42 + d, 64.5], [28 + d, 64.5]], 0.22), 2);
    const skin = sph(35 + d, 44, 24, 20, 0.02, 0.92);
    part(() => ell(35 + d, 44, 24, 20, (x, y, X, Y) => skin(x, y) - (hash(X >> 1, Y >> 1) > 0.9 ? 0.25 : 0)), 3);
    for (const s of [-1, 0, 1]) {
      path([[35 + d + s * 9, 34], [35 + d + s * 15, 50], [35 + d + s * 7, 62]], 0.45, s < 0 ? 1 : 0);
    }
    part(() => ell(35 + d, 28, 17, 7.2, (x, y) => (y > 30 ? 0.6 : 0.88)), 3);
    part(() => ell(35 + d, 28.5, 12, 4.6, 1), 2);
    part(() => ell(35 + d, 29, 9, 3, 0.55), 1);
    line(30 + d, 28.5, 35 + d, 28.5, 0.45, 1);
    // 縞ストロー
    const run = (f * 2) % 24;
    const stripe = (x, y) => (Math.floor((x + y * 2) / 4) % 2 ? 0.08 : 1);
    part(() => line(36 + d, 29, 47 + d, 8, 2.5, (x, y, X, Y, t) => {
      const u = t * 24;
      if (Math.abs(u - run) < 2.5) return u < run ? 0.6 : 1;
      return stripe(x, y);
    }), 2);
    part(() => line(47 + d, 8, 56 + d, 7, 2.5, (x) => (Math.floor(x / 2.4) % 2 ? 0.08 : 1)), 2);
    // 蘭の花
    const cx = 19 + d, cy = 28;
    part(() => line(cx, cy, cx - 8, cy + 9, 3.2, 0.3, 0.6), 2);
    line(cx - 7, cy + 8, cx - 2, cy + 3, 0.35, 1);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * TAU / 5 + 0.08 * Math.sin(ph);
      const px = cx + Math.cos(a) * 6, py = cy + Math.sin(a) * 6;
      part(() => ell(px, py, 4.7, 4.7, (x, y) => (Math.hypot(x - cx, y - cy) < 5 ? 0.6 : 1)), 2);
      line(cx, cy, px, py, 0.3, 0);
    }
    part(() => ell(cx, cy, 2.8, 2.8, 0.85), 2);
    ell(cx, cy, 0.9, 0.9, 0);
    if (f % 16 < 8) spark(21 + d, 46, f % 16 < 4 ? 6 : 3);
    if (run > 16) spark(60 + d, 13, 4);
  }

  return function(frame = 0) {
    begin();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return coconut_water_mono;
}
]);
