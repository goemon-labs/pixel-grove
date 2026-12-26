window.pixelBatch("5641-mono",[
function(){
const moraine_lake_mono = (() => {
  // 堆石がせき止めた湖　1bit 12fps 48コマ
  const W16 = 76, OX = 4, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  part(() => {
    poly([[4, 36], [12, 20], [17, 24], [27, 6], [35, 20], [39, 16], [49, 8], [57, 24], [59, 22], [64, 36]], (x, y) => y > 8 + Math.abs(x - 38) * 0.2 ? 0.35 : 0.55);
    for (const [a, b, c] of [[27, 6, 7], [49, 8, 6], [12, 20, 3]]) {
      poly([[a, b], [a + c, b + c + 3], [a + 2, b + c], [a, b + c + 3], [a - 2, b + c - 1], [a - c, b + c + 2]], 1);
      seg(a, b + 1, a + c * 0.5, b + c, 0.8, 0);
    }
  });
  part(() => {
    poly([[4, 36], [10, 30], [15, 33], [20, 28], [26, 34], [40, 33], [47, 29], [52, 33], [58, 29], [64, 36]], 0.1);
    for (const x of [8, 14, 20, 46, 52, 58]) seg(x, 31, x, 34, 0.7, 1);
  });
  part(() => {
    ell(34, 42, 30, 14, (x, y) => {
      const v = (y - 42) / 14;
      const wx = x + Math.sin(t / 24 * TAU + y * 0.9) * 1.4;
      const depth = y - 30;
      for (const [p, h] of [[27, 18], [49, 16], [12, 10]]) {
        const half = (h - depth) * 0.75;
        if (depth >= 0 && half > 0 && Math.abs(wx - p) <= half) {
          return depth < h * 0.35 ? 0.3 : Math.abs(wx - p) < half * 0.35 && (Math.floor(y) % 2) ? 0.95 : 0.45;
        }
      }
      if (v < -0.55) return 0.6;
      return v > 0.35 ? 0.92 : 0.8;
    });
    for (let i = 0; i < 7; i++) {
      const x = 14 + (i * 17) % 40, y = 40 + (i * 5) % 11;
      const d = Math.sin(t / 24 * TAU + i * 2) * 2;
      seg(x + d, y, x + d + 4, y, 0.9, 1);
    }
  });
  const rocks = [[6, 42, 4], [62, 42, 4], [8, 47, 5], [60, 47, 5], [13, 52, 6], [55, 52, 6], [21, 55, 6], [47, 55, 6], [30, 57, 6.5], [39, 57, 6.5], [6, 54, 4], [62, 54, 4], [14, 59, 5], [54, 59, 5], [24, 60, 5.5], [45, 60, 5.5], [34, 61, 5]];
  rocks.forEach(([x, y, r], i) => {
    part(() => {
      const c = i % 3 === 0 ? 0.85 : 0.6;
      poly([[x - r, y + 1], [x - r * 0.6, y - r * 0.6], [x + r * 0.2, y - r * 0.8 + (i % 2)], [x + r, y - r * 0.2], [x + r * 0.8, y + r * 0.6], [x - r * 0.4, y + r * 0.7]], grad(x - r * 0.3, y - r * 0.5, x + r * 0.5, y + r * 0.7, c + 0.4, c - 0.45));
    });
  });
  const p = t < 30 ? t / 30 : 1;
  if (t < 36) {
    const qx = 8 + p * 16, qy = 40 + p * 9 - Math.abs(Math.sin(p * Math.PI * 3)) * 4 * (1 - p * 0.5);
    part(() => {
      ell(qx, qy, 2.6, 2.4, 1);
      ell(qx + 0.6, qy + 0.6, 1, 0.9, 0.4);
    });
  } else {
    const r = 2 + (t - 36) * 0.8;
    part(() => ring(24, 49, r, r * 0.45, 0.9, 1));
    if (t < 40) for (const d of [-2, 0, 2]) part(() => ell(24 + d, 46 - (t - 36) + Math.abs(d), 0.4, 0.4, 1));
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return moraine_lake_mono;
},
function(){
const prayer_flags_mono = (() => {
  // 五色の祈祷旗　1bit 12fps 48コマ
  const W16 = 76, OX = 3, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  for (const x of [5, 60]) {
    part(() => rect(x, 7, 4, 53, bv(0.35)));
    part(() => ell(x + 1.5, 7, 3, 3, sph(x + 1.5, 7, 3, 3, 0.4, 1.3)));
  }
  // 青・白・赤・緑・黄を網点の濃さと模様で描き分ける
  const TONE = [0.22, 1, 0.45, 0.62, 0.85];
  function row(y0, sag, shift) {
    const at = (x) => y0 + sag * (1 - Math.pow((x - 34) / 28, 2));
    const pts = [];
    for (let x = 6; x <= 62; x += 4) pts.push([x, at(x)]);
    part(() => trail(pts, 0.7, 1));
    for (let i = 0; i < 5; i++) {
      const x0 = 9 + i * 10.4, w = 9;
      const tone = TONE[(i + (shift ? 2 : 0)) % 5];
      const wv = (x) => Math.sin(t / 48 * TAU * 2 - (x + shift) * 0.22);
      const top = [], bot = [];
      for (let k = 0; k <= 6; k++) {
        const x = x0 + w * k / 6;
        top.push([x, at(x) + 0.8]);
        bot.push([x, at(x) + 13 + wv(x) * 2.4 + (k % 2) * 0.7]);
      }
      part(() => {
        poly(top.concat(bot.reverse()), (x, y) => {
          const slope = Math.cos(t / 48 * TAU * 2 - (x + shift) * 0.22 - (y - at(x)) * 0.12);
          return tone + (slope > 0.45 ? 0.2 : slope < -0.5 ? -0.18 : 0);
        });
        const cx = x0 + 4.5, cy = at(cx) + 7 + wv(cx) * 1.2;
        const ink = tone > 0.5 ? 0 : 1;
        for (const [a, b] of [[0, -2.4], [-2.4, 0], [0, 0], [2.4, 0], [0, 2.4]]) ell(cx + a, cy + b, 0.5, 0.5, ink);
      });
    }
  }
  row(9, 7, 0);
  row(32, 7, 23);
  part(() => {
    ell(8, 59, 5, 4, sph(8, 59, 5, 4, 0.2, 1));
    ell(61, 59, 5, 4, sph(61, 59, 5, 4, 0.2, 1));
  });
  part(() => {
    poly([[4, 60], [65, 60], [61, 65], [8, 65]], 0.45);
    for (let x = 14; x < 60; x += 5) seg(x, 63, x + 1, 61, 0.7, 0);
  });
  for (let k = 0; k < 3; k++) {
    const x = (t * 1.2 + k * 20) % 48 + 10;
    const y = 27 + k * 14 + Math.sin(x / 6) * 2;
    seg(x, y + 1, x + 5, y, 1, 0);
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return prayer_flags_mono;
},
function(){
const ondes_martenot_mono = (() => {
  // 電子の波の鍵盤オンド　1bit 12fps 48コマ
  const W16 = 76, OX = 4, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const slide = Math.sin(t / 48 * TAU);
  const rx = 33 + slide * 17;
  part(() => rect(17, 32, 4, 10, bv(0.3)));
  part(() => {
    poly([[19, 36], [9, 31], [5, 21], [7, 11], [13, 16], [14, 8], [19, 2], [24, 8], [25, 16], [31, 11], [33, 21], [29, 31]], 0.45);
    poly([[19, 32], [12, 27], [10, 19], [14, 21], [19, 10], [24, 21], [28, 19], [26, 27]], 1);
    for (let k = -2; k <= 2; k++) seg(19 + k * 1.4, 14 + Math.abs(k) * 3, 19 + k * 2.6, 31, 0.7, 0);
    rect(15, 30, 9, 2, 0.1);
  });
  part(() => {
    rect(6, 53, 4, 13, bv(0.3));
    rect(57, 53, 4, 13, bv(0.3));
  });
  part(() => {
    poly([[6, 38], [61, 38], [65, 46], [2, 46]], 0.55);
    rect(2, 46, 64, 10, bv(0.28));
    seg(5, 51.8, 62, 51.8, 0.9, 1);
  });
  part(() => {
    rect(8, 40, 52, 6, 1);
    rect(8, 45.2, 52, 0.8, 0.6);
    for (let x = 11; x < 60; x += 4) rect(x, 40, 0.6, 6, 0);
    for (let i = 0; i < 13; i++) {
      if (i % 7 === 2 || i % 7 === 6) continue;
      rect(10 + i * 4, 40, 2.6, 3, 0);
    }
    const press = 8 + Math.floor((rx - 16) / 4) * 4;
    rect(press, 43, 3, 3, 0.3);
  });
  for (const x of [8, 59]) part(() => rect(x - 1, 46, 4, 5, bv(0.75)));
  part(() => seg(9, 49, 59, 49, 0.7, 1));
  part(() => ring(rx, 49, 4.4, 4.4, 2, 1));
  for (let i = 0; i < 3; i++) part(() => { ell(46 + i * 6, 34, 2.4, 2.4, sph(46 + i * 6, 34, 2.4, 2.4, 0.4, 1.3)); });
  part(() => rect(43, 36, 19, 3, bv(0.3)));
  const amp = 3 + (slide + 1) * 1.2;
  const w1 = [], w2 = [];
  for (let x = 35; x <= 63; x += 1) {
    const env = Math.sin((x - 35) / 28 * Math.PI);
    const freq = 0.45 + (slide + 1) * 0.1;
    w1.push([x, 17 + Math.sin(x * freq - t / 48 * TAU * 4) * amp * env]);
    w2.push([x, 24.5 - Math.sin(x * freq - t / 48 * TAU * 4 + 1.6) * amp * env * 0.7]);
  }
  part(() => trail(w1, 1.3, 1));
  for (let i = 0; i + 1 < w2.length; i += 3) trail([w2[i], w2[i + 1]], 1, 0);
  spark(35 + ((t * 2) % 28), 8, 2.4);
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ondes_martenot_mono;
},
function(){
const kipp_apparatus_mono = (() => {
  // キップの気体発生装置　1bit 12fps 48コマ
  const W16 = 76, OX = 4, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const k = (Math.sin(t / 48 * TAU) + 1) / 2;
  const cx = 28;
  function bulb(cy, r, level) {
    ell(cx, cy, r, r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (y >= level) {
        if (y - level < 1) return 1;
        if (d > r - 1.4) return x < cx ? 0.6 : 0.1;
        return x - cx > r * 0.35 ? 0.2 : 0.38;
      }
      if (d > r - 1.4) return x < cx ? 1 : 0.45;
      return x - cx > r * 0.45 ? 0.82 : 1;
    });
    trail([[cx - r * 0.66, cy - r * 0.12], [cx - r * 0.55, cy - r * 0.45], [cx - r * 0.3, cy - r * 0.66]], 1.1, y0(level, cy, r));
  }
  function y0(level, cy, r) { return level < cy - r * 0.3 ? 1 : 0; }
  part(() => rect(10, 61, 37, 4, bv(0.35)));
  part(() => bulb(50, 13, 46 - 3 * (1 - k)));
  part(() => rect(cx - 4, 34, 9, 6, bv(0.85)));
  part(() => bulb(29, 10.5, 39 - k * 9));
  part(() => rect(cx - 3, 16, 7, 4, bv(0.85)));
  const topLv = 10 + k * 6;
  part(() => bulb(10, 8.5, topLv));
  part(() => rect(cx - 4, 1, 9, 2, bv(0.85)));
  part(() => rect(cx - 1, topLv, 2, 50 - topLv, 1));
  for (const [x, y] of [[21, 33], [35, 32], [23, 30], [32, 35]]) {
    part(() => poly([[x - 2, y], [x, y - 2], [x + 3, y - 1], [x + 2, y + 2], [x - 1, y + 2]], grad(x - 1, y - 2, x + 2, y + 2, 0.9, 0.1)));
  }
  part(() => rect(cx - 8, 36, 6, 2, 0.6));
  for (let i = 0; i < 9; i++) {
    const p = (t * 2 + i * 11) % 24;
    const x = 21 + (i * 7) % 15, y = 33 - p * 0.55;
    if (y > 21) {
      if (i % 3 === 0) ring(x, y, 1.6, 1.6, 0.9, 0);
      else { ell(x, y, 0.8, 0.8, 0); ell(x - 0.3, y - 0.3, 0.3, 0.3, 1); }
    }
  }
  part(() => trail([[38, 27], [50, 27], [56, 22], [56, 12]], 4, 0.9));
  trail([[39, 26.2], [49, 26.2]], 0.9, 1);
  part(() => rect(37, 24, 4, 7, bv(0.4)));
  part(() => {
    rect(45, 24, 4, 7, bv(0.8));
    rect(46, 18, 2, 7, 0.3);
    rect(42, 16, 10, 3, bv(0.3));
  });
  for (let i = 0; i < 3; i++) {
    const p = (t + i * 8) % 24;
    if (p < 12) ell(38 + p * 1.5, 27.4, 0.7, 0.7, 0);
    const y = 10 - p * 0.35;
    ring(56 + Math.sin(p / 3 + i) * 2, y, 1 + p / 14, 1 + p / 14, 0.8, 0);
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kipp_apparatus_mono;
},
function(){
const ainu_attus_mono = (() => {
  // アイヌ文様の樹皮衣　1bit 12fps 48コマ
  const W16 = 76, OX = 4, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const s1 = Math.sin(t / 48 * TAU);
  const sw = (y) => s1 * Math.max(0, y - 30) / 30 * 2;
  const BARK = (x, y) => ((Math.floor(y * 1.4) % 4 === 0) && (Math.floor(x * 1.2 + y) % 3 !== 0)) ? 0.35 : 0.72;
  part(() => {
    rect(3, 7, 62, 3, bv(0.35));
    ell(3.5, 8, 2.4, 2.4, sph(3.5, 8, 2.4, 2.4, 0.4, 1.3));
    ell(64, 8, 2.4, 2.4, sph(64, 8, 2.4, 2.4, 0.4, 1.3));
  });
  const sl = s1 * 1.5;
  const sr = Math.sin(t / 48 * TAU - 1) * 1.5;
  part(() => poly([[23, 11], [6, 13], [3 + sl, 33], [17 + sl, 35], [21, 27]], BARK));
  part(() => poly([[45, 11], [62, 13], [65 + sr, 33], [51 + sr, 35], [47, 27]], BARK));
  part(() => {
    poly([[22, 10], [46, 10], [48, 26], [50 + sw(62), 62], [34 + sw(62), 64], [18 + sw(62), 62], [20, 26]], BARK);
    seg(34, 20, 34 + sw(62), 63, 0.8, 0);
  });
  const band = (pts) => part(() => poly(pts, 0));
  const line = (pts) => trail(pts, 1, 1);
  function curl(x, y, dx, dy) {
    const P = (u, v) => [x + u * dx, y + v * dy];
    line([P(0, 0), P(3, 0), P(4, 1), P(4, 3), P(3, 4), P(2, 3), P(2, 2)]);
  }
  band([[26, 9], [31, 9], [34, 18], [37, 9], [42, 9], [37, 23], [31, 23]]);
  line([[28, 10], [33, 21], [34, 21], [40, 10]]);
  band([[5 + sl, 25], [20 + sl, 27], [18 + sl, 34], [3 + sl, 32]]);
  line([[6 + sl, 27], [9 + sl, 30], [12 + sl, 28], [15 + sl, 32], [18 + sl, 29]]);
  band([[63 + sr, 25], [48 + sr, 27], [50 + sr, 34], [65 + sr, 32]]);
  line([[62 + sr, 27], [59 + sr, 30], [56 + sr, 28], [53 + sr, 32], [50 + sr, 29]]);
  const h = sw(56);
  band([[19 + h, 45], [28 + h, 45], [34 + h, 50], [40 + h, 45], [49 + h, 45], [50 + h, 61], [34 + h, 63], [18 + h, 61]]);
  curl(22 + h, 48, 1, 1);
  curl(46 + h, 48, -1, 1);
  curl(22 + h, 59, 1, -1);
  curl(46 + h, 59, -1, -1);
  line([[34 + h, 52], [30 + h, 55], [34 + h, 58], [38 + h, 55], [34 + h, 52]]);
  for (const [x, y, dx, dy] of [[34, 52, 0, -2], [34, 58, 0, 2], [30, 55, -2, 0], [38, 55, 2, 0]]) line([[x + h, y], [x + h + dx, y + dy]]);
  band([[25, 29], [30, 27], [34, 31], [38, 27], [43, 29], [43, 37], [38, 40], [34, 36], [30, 40], [25, 37]]);
  curl(27, 30, 1, 1);
  curl(41, 30, -1, 1);
  line([[31, 37], [34, 33], [37, 37]]);
  part(() => {
    rect(20 + sw(42), 41, 29, 3.4, 0.2);
    for (let x = 23; x < 48; x += 4) ell(x + sw(42), 42.2, 0.6, 0.6, 1);
  });
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ainu_attus_mono;
},
function(){
const threshing_flail_mono = (() => {
  // 麦打ちの唐竿　1bit 12fps 48コマ
  const W16 = 76, OX = 4, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  let a, b;
  if (t < 18) { a = -0.55 - (t / 18) * 0.55; b = -1.9 + Math.sin(t / 18 * Math.PI) * 0.4 - (t / 18) * 1.6; }
  else if (t < 24) { const p = (t - 17) / 7; a = -1.1 + p * p * 1.15; b = -3.5 + p * p * 4.9; }
  else if (t < 34) { a = 0.05; b = 1.45 + (t < 28 ? Math.sin((t - 24) / 4 * Math.PI) * -0.25 : 0); }
  else { const p = (t - 34) / 14; a = 0.05 - p * 0.6; b = 1.45 - p * 3.35; }
  const hit = t >= 23 && t < 40;
  part(() => {
    poly([[6, 56], [62, 56], [65, 65], [4, 65]], 0.3);
    for (let y = 58; y < 65; y += 3) for (let x = 5 + (y % 6); x < 62; x += 6) seg(x, y, x + 3, y, 0.7, 0.7);
  });
  const sq = t >= 23 && t < 29 ? 2 : 0;
  part(() => {
    for (let i = 0; i < 9; i++) {
      const y = 54 + (i % 4) * 2.4 + sq * 0.5;
      seg(27, 58, 59 - (i % 3) * 3, y - 6 + i * 1.4, 1.6, i % 2 ? 0.65 : 1);
    }
    seg(27, 58, 40, 56, 5, 0.8);
    seg(34, 52 + sq, 36, 62, 2.4, 0.1);
  });
  for (const [x, y] of [[55, 48], [60, 52], [51, 50], [58, 57], [48, 53]]) {
    part(() => {
      ell(x, y + sq, 3.4, 2.4, sph(x, y + sq, 3.4, 2.4, 0.5, 1.3));
      seg(x + 2, y - 1 + sq, x + 5.5, y - 3.5 + sq, 0.9, 1);
      seg(x - 2, y + 0.8 + sq, x + 1.5, y - 0.6 + sq, 0.6, 0);
    });
  }
  const gx = 7, gy = 45, L = 33;
  const jx = gx + Math.cos(a) * L, jy = gy + Math.sin(a) * L;
  part(() => {
    seg(gx, gy, jx, jy, 3.6, 0.5);
    seg(gx, gy - 0.8, jx, jy - 0.8, 1, 1);
    seg(gx, gy, gx + Math.cos(a) * 8, gy + Math.sin(a) * 8, 4.2, 0.15);
  });
  const sx = jx + Math.cos(b) * 4, sy = jy + Math.sin(b) * 4;
  const ex = jx + Math.cos(b) * 18, ey = jy + Math.sin(b) * 18;
  part(() => {
    seg(sx, sy, ex, ey, 6, 0.32);
    seg(sx - 1, sy - 0.5, ex - 1, ey - 0.5, 1.8, 0.85);
    seg(sx + (ex - sx) * 0.75, sy + (ey - sy) * 0.75, sx + (ex - sx) * 0.82, sy + (ey - sy) * 0.82, 6, 0);
  });
  part(() => {
    seg(jx, jy, sx, sy, 2, 1);
    ell(jx, jy, 2.6, 2.6, sph(jx, jy, 2.6, 2.6, 0.1, 1));
  });
  if (hit) {
    const p = t - 23;
    [[-9, -3.4], [-4, -4.2], [1, -3], [6, -4.6], [10, -2.6], [-12, -2], [4, -2]].forEach(([vx, vy], i) => {
      const x = 47 + (i % 3) * 3 + vx * p * 0.11;
      const y = 52 + vy * p * 0.9 + 0.22 * p * p;
      if (y < 63) part(() => ell(x, y, 1.6, 1.4, 1));
    });
    if (p < 5) for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1.4]]) seg(52 + dx * 6, 50 + dy * 6, 52 + dx * 11, 50 + dy * 11, 1.2, 0);
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return threshing_flail_mono;
},
function(){
const graphene_layers_mono = (() => {
  // 黒鉛の六角薄層　1bit 12fps 48コマ
  const W16 = 76, OX = 4, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const lift = (1 - Math.cos(t / 48 * TAU)) / 2;
  // 六角網目は一度だけ表にして使い回す
  if (!scene.lut) {
    scene.lut = new Float32Array(256 * 192);
    for (let j = 0; j < 192; j++) for (let i = 0; i < 256; i++) scene.lut[j * 256 + i] = gap(i / 4 - 32, j / 4 - 24);
  }
  function hexEdge(u, v, thick) {
    const i = Math.max(0, Math.min(255, Math.round((u + 32) * 4))), j = Math.max(0, Math.min(191, Math.round((v + 24) * 4)));
    return scene.lut[j * 256 + i] < thick;
  }
  function gap(u, v) {
    const R = 4.6, W = Math.sqrt(3) * R, H = 1.5 * R;
    let best = 1e9, next = 1e9;
    const r0 = Math.round(v / H);
    for (let r = r0 - 1; r <= r0 + 1; r++) {
      const off = (r & 1) ? W / 2 : 0;
      const c0 = Math.round((u - off) / W);
      for (let c = c0 - 1; c <= c0 + 1; c++) {
        const d = Math.hypot(u - (c * W + off), v - r * H);
        if (d < best) { next = best; best = d; }
        else if (d < next) next = d;
      }
    }
    return next - best;
  }
  function sheet(cy, peel, glow) {
    const curl = (x) => peel * Math.pow(Math.max(0, x - 36) / 27, 2) * 8;
    const pts = [], low = [];
    for (let k = 0; k <= 10; k++) {
      const a = -23 - 8 + k * 4.6 + 34, b = -23 + 8 + k * 4.6 + 34;
      pts.push([a, cy - 11 - curl(a)]);
      low.push([b, cy + 11 - curl(b)]);
    }
    const shapeAt = (d) => pts.concat(low.slice().reverse()).map((q) => [q[0], q[1] + d]);
    part(() => poly(shapeAt(3), 0.3));
    part(() => {
      poly(shapeAt(0), (x, y) => {
        const yy = y + curl(x) - cy;
        const u = x - 34 + (yy / 11) * 8;
        if (hexEdge(u, yy * 1.5, glow ? 1.5 : 1.3)) {
          if (!glow) return 0.75;
          const wave = (x + y * 1.4 - t * 2 + 960) % 48;
          return wave < 11 ? 1 : 0.7;
        }
        if (!glow) return 0;
        const wave = (x + y * 1.4 - t * 2 + 960) % 48;
        return wave < 5 ? 0.45 : 0;
      });
    });
  }
  sheet(50, 0, false);
  sheet(43, 0, false);
  sheet(36, 0, false);
  sheet(28 - (2 + lift * 5), 0.35 + lift * 0.65, true);
  const up = lift * 6;
  for (const [x, y, i] of [[7, 17, 0], [61, 31, 1], [12, 31, 2]]) {
    const p = (t + i * 16) % 48;
    if (p < 16) spark(x, y - up + 4, p < 4 || p > 11 ? 1 : 3);
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return graphene_layers_mono;
},
function(){
const tiltrotor_mono = (() => {
  // 傾く翼端プロペラ機　1bit 12fps 48コマ
  const W16 = 76, OX = 4, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const GR = [0.3, 0.7, 1], DK = [0.1, 0.32, 0.55];
  const f = t < 14 ? 0 : t < 26 ? (t - 14) / 12 : t < 38 ? 1 : 1 - (t - 38) / 10;
  const ang = (1 - f) * Math.PI / 2;
  const ox = f * 3 - 1;
  const oy = 2 - (Math.sin(t / 48 * TAU) * 1.5 + f * 2);
  function rotor(px0, py, sc, col) {
    const ux = Math.cos(ang), uy = -Math.sin(ang);
    const nx = -uy, ny = ux;
    const hx = px0 + ux * 11 * sc, hy = py + uy * 11 * sc;
    part(() => {
      seg(px0 - ux * 5 * sc, py - uy * 5 * sc, px0 + ux * 7 * sc, py + uy * 7 * sc, 7 * sc, col[1]);
      seg(px0 - ux * 4 * sc - nx, py - uy * 4 * sc - ny, px0 + ux * 6 * sc - nx, py + uy * 6 * sc - ny, 2 * sc, col[2]);
      seg(px0 + ux * 7 * sc, py + uy * 7 * sc, hx, hy, 3 * sc, col[0]);
    });
    const R = 17 * sc;
    const at = (th) => [hx + nx * Math.cos(th) * R + ux * Math.sin(th) * R * 0.36, hy + ny * Math.cos(th) * R + uy * Math.sin(th) * R * 0.36];
    for (let q = 0; q < 9; q++) {
      const th = (q + (t % 10) * 0.3 / 1) / 9 * TAU;
      trail([at(th), at(th + 0.17), at(th + 0.34)], 0.8, 0);
    }
    const sp = t * TAU / 12;
    part(() => {
      for (const d of [0, TAU / 3, TAU * 2 / 3]) {
        const e = at(sp + d);
        seg(hx, hy, e[0], e[1], 2.2 * sc + 0.4, col[2]);
        seg(hx + (e[0] - hx) * 0.8, hy + (e[1] - hy) * 0.8, e[0], e[1], 2.2 * sc + 0.4, 0.35);
      }
    });
    part(() => { ell(hx, hy, 2.8 * sc, 2.8 * sc, 0); ell(hx - 0.6 * sc, hy - 0.6 * sc, 1.2 * sc, 1.2 * sc, 1); });
  }
  rotor(17 + ox, 25 + oy, 0.65, DK);
  part(() => poly([[16 + ox, 25 + oy], [23 + ox, 24 + oy], [40 + ox, 40 + oy], [31 + ox, 41 + oy]], 0.4));
  part(() => {
    poly([[5 + ox, 30 + oy], [11 + ox, 30 + oy], [18 + ox, 41 + oy], [12 + ox, 45 + oy]], 0.65);
    poly([[3 + ox, 29 + oy], [17 + ox, 31 + oy], [16 + ox, 34 + oy], [4 + ox, 33 + oy]], 0.3);
  });
  part(() => {
    poly([[11 + ox, 42 + oy], [20 + ox, 39 + oy], [50 + ox, 39 + oy], [59 + ox, 43 + oy], [63 + ox, 49 + oy], [58 + ox, 54 + oy], [28 + ox, 55 + oy], [19 + ox, 51 + oy]], grad(36, 41 + oy, 36, 55 + oy, 1.1, 0.4));
    seg(22 + ox, 50 + oy, 58 + ox, 50 + oy, 0.7, 0);
    for (let k = 0; k < 4; k++) { rect(27 + ox + k * 6, 43.5 + oy, 3.4, 3.4, 0); rect(27.4 + ox + k * 6, 44 + oy, 1, 1, 1); }
  });
  part(() => {
    poly([[51 + ox, 41 + oy], [57 + ox, 43 + oy], [60 + ox, 47 + oy], [51 + ox, 47 + oy]], 0.12);
    seg(53 + ox, 43 + oy, 57 + ox, 45 + oy, 0.9, 1);
  });
  part(() => {
    for (const x of [28, 54]) {
      seg(x + ox, 55 + oy, x + ox, 58 + oy - f * 2, 1.8, 0.7);
      ell(x + ox, 59 + oy - f * 3, 2.6, 2.4, 0.15);
      ell(x + ox, 59 + oy - f * 3, 0.8, 0.8, 1);
    }
  });
  part(() => poly([[33 + ox, 39 + oy], [45 + ox, 39 + oy], [42 + ox, 45 + oy], [35 + ox, 45 + oy]], 0.6));
  rotor(39 + ox, 39 + oy, 1, GR);
  if (f < 0.5) {
    for (let k = 0; k < 5; k++) {
      const x = 18 + k * 10, y = 61 + ((t + k * 3) % 6);
      seg(x, y, x, y + 1.5, 1, 0);
    }
  } else {
    for (let k = 0; k < 4; k++) {
      const x = 16 - ((t * 2 + k * 5) % 14), y = 48 + k * 5;
      seg(x, y, x + 7, y, 1, 0);
    }
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tiltrotor_mono;
},
function(){
const ice_house_mono = (() => {
  // 茅葺きの氷室　1bit 12fps 48コマ
  const W16 = 76, OX = 4, OY = 4;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const open = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 36 ? 1 : t < 46 ? 1 - (t - 36) / 10 : 0;
  part(() => {
    poly([[4, 56], [64, 56], [66, 66], [2, 66]], 0.4);
    for (let x = 7; x < 64; x += 5) seg(x, 64, x + 1, 62, 0.7, 0);
  });
  part(() => {
    poly([[34, 7], [45, 13], [56, 28], [66, 54], [62, 58], [58, 55], [53, 60], [15, 60], [10, 55], [6, 58], [2, 54], [12, 28], [23, 13]], grad(18, 14, 56, 54, 0.95, 0.45));
    on(() => {
      for (let i = 0; i < 100; i++) {
        const x = 6 + (i * 29) % 57, y = 14 + (i * 17) % 42;
        const d = (x - 34) * 0.1;
        seg(x, y, x + d, y + 4, 0.7, i % 3 === 0 ? 1 : 0);
      }
    });
    trail([[13, 29], [23, 26], [34, 28], [45, 26], [55, 29]], 2, 0);
    trail([[7, 44], [20, 40], [34, 43], [48, 40], [61, 44]], 2, 0);
  });
  part(() => poly([[24, 11], [34, 6], [44, 11], [44, 15], [34, 11], [24, 15]], 0.3));
  part(() => {
    for (const s of [-1, 1]) seg(34 - s * 6, 14, 34 + s * 7, 3, 2.4, 0.6);
  });
  part(() => {
    poly([[21, 40], [34, 33], [47, 40], [45, 42], [34, 36], [23, 42]], 0.75);
    rect(21, 40, 26, 22, bv(0.3));
  });
  const inner = open > 0;
  part(() => {
    rect(24, 43, 20, 18, inner ? 0.12 : 0);
    if (inner) {
      for (const [x, y, w, h] of [[25, 52, 9, 8], [35, 53, 8, 7], [30, 46, 8, 7]]) {
        part(() => {
          rect(x, y, w, h, bv(0.82));
          seg(x + 2, y + 2, x + 4, y + 4, 0.8, 1);
        });
      }
    }
  });
  const w = 20 * (1 - open * 0.78);
  part(() => {
    rect(24, 43, Math.max(4, w), 18, bv(0.6));
    for (let x = 28; x < 24 + w - 1; x += 4) rect(x, 44, 0.8, 16, 0);
    rect(24, 46, Math.max(4, w) - 1, 2, 0);
    rect(24, 56, Math.max(4, w) - 1, 2, 0);
  });
  if (w > 8) part(() => ell(24 + w - 3, 52, 1.6, 1.6, 1));
  part(() => {
    for (const x of [17, 51]) ell(x, 59, 5, 3.6, sph(x, 59, 5, 3.6, 0.25, 1.1));
    rect(22, 61, 24, 3, bv(0.65));
  });
  if (open > 0.3) {
    for (let i = 0; i < 6; i++) {
      const p = (t + i * 6) % 18;
      const s = i % 2 ? 1 : -1;
      const x = 36 + s * (3 + p * 1.1), y = 59 + (i % 3) - p * 0.15;
      const r = 1.4 + p * 0.12;
      part(() => ring(x, y, r + 1, r, 1.4, 1));
    }
    spark(39, 46, t % 8 < 4 ? 3 : 1);
    spark(48, 34, t % 12 < 6 ? 2 : 1);
    spark(19, 37, (t + 6) % 12 < 6 ? 2 : 1);
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ice_house_mono;
},
function(){
const battery_saver_mono = (() => {
  // 省電力モード　1bit 12fps 48コマ
  const W16 = 76, OX = 4, OY = 3;
  const S = 156, U = S / W16, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const NN = S * S;
  const base = new Uint8Array(NN), mask = new Uint8Array(NN), list = new Int32Array(NN);
  const pool = [];
  let g = base, touched = null, count = 0, clip = false;

  const DX = (x) => (x + OX + 0.5) * U;
  const DY = (y) => (y + OY + 0.5) * U;

  function span(y, a, b) {
    if (y < 1 || y > S - 2) return;
    let x0 = Math.ceil(a - 0.5), x1 = Math.floor(b - 0.5);
    if (x0 < 1) x0 = 1;
    if (x1 > S - 2) x1 = S - 2;
    for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (!mask[i]) { mask[i] = 1; list[count++] = i; }
    }
  }
  function disc(cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry - 0.5); y <= Math.floor(cy + ry - 0.5); y++) {
      const v = (y + 0.5 - cy) / ry, h = rx * Math.sqrt(Math.max(0, 1 - v * v));
      span(y, cx - h, cx + h);
    }
  }
  function scan(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const xs = [];
    for (let y = Math.max(1, Math.ceil(lo - 0.5)); y <= Math.min(S - 2, Math.floor(hi - 0.5)); y++) {
      const c = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(y, xs[k], xs[k + 1]);
    }
  }
  function set(i, v) {
    if (clip && !g[i]) return;
    if (touched && !g[i]) touched.push(i);
    g[i] = v;
  }
  // 色は明るさ 0（黒）〜1（白）、関数、または {bev: 明るさ}（左上を白く右下を暗くする）
  function paint(c) {
    const bev = typeof c === "object", fn = typeof c === "function";
    for (let k = 0; k < count; k++) {
      const i = list[k], X = i % S, Y = (i - X) / S;
      let v = c;
      if (fn) v = c((X + 0.5) / U - OX - 0.5, (Y + 0.5) / U - OY - 0.5, X, Y);
      else if (bev) v = !mask[i + 3 * S + 3] ? c.bev - 0.45 : !mask[i - 2 * S - 2] ? 1 : c.bev;
      if (v === null) continue;
      set(i, v > TH[(Y & 3) * 4 + (X & 3)] ? 2 : 1);
    }
    for (let k = 0; k < count; k++) mask[list[k]] = 0;
    count = 0;
  }

  function ell(cx, cy, rx, ry, c) {
    disc(DX(cx), DY(cy), (rx + 0.35) * U, (ry + 0.35) * U);
    paint(c);
  }
  function ring(cx, cy, rx, ry, th, c) {
    const X = DX(cx), Y = DY(cy), a = (rx + 0.35) * U, b = (ry + 0.35) * U;
    const ia = Math.max(0.1, a - th * U), ib = Math.max(0.1, b - th * U);
    for (let y = Math.ceil(Y - b - 0.5); y <= Math.floor(Y + b - 0.5); y++) {
      const v = (y + 0.5 - Y) / b, h = a * Math.sqrt(Math.max(0, 1 - v * v));
      const w = (y + 0.5 - Y) / ib;
      if (Math.abs(w) >= 1) span(y, X - h, X + h);
      else {
        const j = ia * Math.sqrt(1 - w * w);
        span(y, X - h, X - j);
        span(y, X + j, X + h);
      }
    }
    paint(c);
  }
  function rect(x, y, w, h, c) {
    const x0 = (x + OX) * U, x1 = (x + w + OX) * U;
    for (let Y = Math.round((y + OY) * U); Y < Math.round((y + h + OY) * U); Y++) span(Y, x0, x1);
    paint(c);
  }
  function poly(p, c) {
    scan(p.map((q) => [DX(q[0]), DY(q[1])]));
    paint(c);
  }
  function cap(x0, y0, x1, y1, r) {
    disc(x0, y0, r, r);
    disc(x1, y1, r, r);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l < 0.01) return;
    const nx = -dy / l * r, ny = dx / l * r;
    scan([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]);
  }
  // w は設計座標での太さ
  function trail(p, w, c) {
    const r = Math.max(0.75, w * U / 2);
    for (let i = 1; i < p.length; i++) cap(DX(p[i - 1][0]), DY(p[i - 1][1]), DX(p[i][0]), DY(p[i][1]), r);
    paint(c);
  }
  function seg(x0, y0, x1, y1, w, c) {
    trail([[x0, y0], [x1, y1]], w, c);
  }
  // 部品ごとに太い黒の輪郭線をつけて重ねる
  function part(fn) {
    const prev = g, outer = touched;
    const layer = g = pool.pop() || new Uint8Array(NN);
    const mine = touched = [];
    fn();
    g = prev;
    touched = outer;
    const mark = (j) => {
      if (layer[j]) return;
      const x = j % S;
      if (x < 1 || x > S - 2 || j < S || j >= NN - S) return;
      if (touched && !g[j]) touched.push(j);
      g[j] = 1;
    };
    for (const i of mine) {
      if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
      mark(i - 1); mark(i + 1); mark(i - S); mark(i + S);
      mark(i - 2); mark(i + 2); mark(i - 2 * S); mark(i + 2 * S);
      mark(i - S - 1); mark(i - S + 1); mark(i + S - 1); mark(i + S + 1);
    }
    for (const i of mine) {
      if (touched && !g[i]) touched.push(i);
      g[i] = layer[i];
    }
    for (const i of mine) layer[i] = 0;
    pool.push(layer);
  }
  // すでに描いた場所の上にだけ模様を重ねる
  function on(fn) {
    clip = true;
    fn();
    clip = false;
  }
  function px(X, Y, v) {
    if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) set(Y * S + X, v);
  }
  // 白い十字の光（黒いふちで明るい背景でも見える）
  function spark(x, y, r) {
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), L = Math.max(2, Math.round(r * U));
    for (let i = -L - 1; i <= L + 1; i++) {
      px(X + i, Y, 1); px(X, Y + i, 1);
      if (Math.abs(i) <= L) { px(X + i, Y - 1, 1); px(X + i, Y + 1, 1); px(X - 1, Y + i, 1); px(X + 1, Y + i, 1); }
    }
    for (let i = -L + 1; i < L; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    if (L > 3) { px(X - 1, Y - 1, 2); px(X + 1, Y - 1, 2); px(X - 1, Y + 1, 2); px(X + 1, Y + 1, 2); }
  }
  // 球の陰影（左上が明るい）
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.35) / 1.15));
    };
  }
  // 直線方向のなめらかな濃淡
  function grad(x0, y0, x1, y1, a, b) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => a + (b - a) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l));
  }
  const bv = (t) => ({ bev: t });

  function flush() {
    for (let i = 0; i < NN; i++) {
      const v = base[i];
      if (v) out[i] = v === 2 ? WHITE : BLACK;
      else {
        const x = i % S;
        out[i] = x > 0 && x < S - 1 && i >= S && i < NN - S &&
          (base[i - 1] === 2 || base[i + 1] === 2 || base[i - S] === 2 || base[i + S] === 2) ? BLACK : 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(t) {
  const br = (1 - Math.cos(t / 24 * TAU)) / 2;
  const grow = (1 - Math.cos(t / 48 * TAU)) / 2;
  part(() => rect(27, 3, 14, 7, bv(0.8)));
  part(() => {
    rect(17, 9, 34, 54, bv(0.55));
    rect(19, 9, 30, 1.4, 1);
  });
  part(() => rect(22, 13, 24, 44, 0));
  for (let i = 0; i < 4; i++) {
    const y = 47 - i * 10.6;
    const lv = (1 - Math.cos(t / 24 * TAU - i * 0.7)) / 2;
    const c = i < 2 ? (lv > 0.66 ? 1 : lv > 0.33 ? 0.9 : 0.8) : (i === 2 && br > 0.55 ? 0.4 : 0.12);
    part(() => {
      rect(24, y, 20, 8, c);
      if (i < 2) rect(25, y + 1, 18, 1, 1);
    });
  }
  function leaf(x, y, a, len) {
    if (len < 2) return;
    const ux = Math.cos(a), uy = Math.sin(a);
    const P = (u, v) => [x + ux * u * len - uy * v * len, y + uy * u * len + ux * v * len];
    part(() => {
      poly([P(0, 0), P(0.3, -0.38), P(0.7, -0.34), P(1, 0), P(0.7, 0.34), P(0.3, 0.38)], 1);
      poly([P(0, 0), P(1, 0), P(0.7, 0.34), P(0.3, 0.38)], 0.55);
      trail([P(0, 0), P(0.75, 0)], 0.7, 0);
    });
  }
  const vine = (pts) => part(() => {
    trail(pts, 2.4, 0.7);
    trail(pts.map((p) => [p[0], p[1] - 0.6]), 0.8, 1);
  });
  vine([[13, 63], [11, 55], [20, 58], [40, 57], [52, 52]]);
  vine([[52, 52], [55, 42], [50, 36], [42, 35], [24, 35], [15, 32]]);
  vine([[15, 32], [13, 23], [16, 14], [23, 10]]);
  vine([[50, 36], [53, 26], [52, 14]]);
  const br2 = Math.sin(t / 24 * TAU) * 0.12;
  leaf(12, 57, -2.5 + br2, 10);
  leaf(13, 63, 0.1 - br2, 10);
  leaf(54, 45, 0.5 + br2, 11);
  leaf(30, 58, 1.0 - br2, 8);
  leaf(14, 27, 3.5 + br2, 10);
  leaf(53, 27, 0.7 - br2, 8);
  leaf(52, 14, -0.9 + br2, 5 + grow * 7);
  leaf(52, 14, 0.4 - br2, 4 + grow * 6);
  leaf(17, 13, -2.3 + br2, 4 + grow * 4);
  for (const [x, y, i] of [[9, 14, 0], [61, 27, 1], [59, 58, 2]]) {
    const p = (t + i * 8) % 24;
    if (p < 12) spark(x, y, p < 3 || p > 8 ? 1 : 3);
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return battery_saver_mono;
}
]);
