window.pixelBatch("5631-mono",[
function(){
const uv_dish_sterilizer_mono = (() => {
  // 紫外線の食器消毒庫　1bit 12fps 48コマ
  const W16 = 68, OX = 0, OY = 0;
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
  const open = t < 6 ? 1 : t < 12 ? 1 - (t - 5) / 7 : t < 40 ? 0 : (t - 39) / 9;
  const lit = t >= 13 && t < 40;
  const pulse = lit && Math.floor(t / 4) % 2 === 0;
  const bg = lit ? (pulse ? 0.66 : 0.52) : 0.16;
  part(() => {
    rect(13, 60, 7, 3, 0.3);
    rect(48, 60, 7, 3, 0.3);
  });
  part(() => rect(9, 7, 50, 53, bv(0.86)));
  part(() => {
    rect(13, 12, 42, 37, bg);
    rect(17, 12, 34, 2, lit ? 1 : 0.4);
    rect(13, 29, 42, 2, 1);
    rect(13, 31, 42, 0.8, 0);
    rect(13, 46, 42, 2, 1);
    rect(13, 48, 42, 0.8, 0);
  });
  for (const x of [20, 27, 34]) {
    part(() => {
      ell(x, 22, 3.8, 7, 1);
      ell(x + 0.6, 22, 1.8, 4.4, 0);
      ell(x + 0.6, 22, 1, 3.4, 0.85);
    });
  }
  for (const x of [41, 49]) {
    part(() => {
      ring(x + 3, 23, 3, 3, 1.4, 1);
      rect(x - 3, 19, 7, 10, x === 41 ? 0.55 : 0.8);
      rect(x - 3, 19, 7, 2, 1);
      rect(x - 2, 21, 1, 7, 1);
    });
  }
  for (const x of [20, 31]) {
    part(() => {
      poly([[x - 5, 37], [x + 6, 37], [x + 4, 45], [x - 3, 45]], grad(x - 4, 40, x + 6, 40, 1.2, 0.6));
      seg(x - 3, 40, x + 4, 40, 0.9, 0);
    });
  }
  part(() => {
    poly([[40, 34], [50, 34], [48, 45], [42, 45]], 0.9);
    seg(42, 36, 43, 43, 0.7, 1);
    seg(41, 37, 49, 37, 0.7, 0);
  });
  part(() => rect(13, 51, 42, 7, bv(0.55)));
  part(() => ell(20, 54, 2, 2, lit ? 1 : 0.1));
  part(() => ell(27, 54, 2, 2, lit ? 0.6 : 0.1));
  part(() => {
    rect(38, 52.5, 13, 3.5, 0);
    if (lit) rect(39, 53.5, Math.min(11, Math.floor((t - 13) / 2.4) + 1), 1.5, 1);
  });
  const w = 44 - open * 39;
  const sk = open * 4;
  const x0 = 12, x1 = 12 + w;
  part(() => {
    seg(x0, 11, x1, 11 - sk, 2, 1);
    seg(x0, 49, x1, 49 + sk, 2, 0.75);
    seg(x0, 11, x0, 49, 2, 1);
    seg(x1, 11 - sk, x1, 49 + sk, 2, 0.75);
  });
  if (w > 10) part(() => rect(x1 - 3, 24, 2, 12, 1));
  for (let k = 0; k < Math.round(w / 4); k++) {
    rect(15 + k, 27 - k, 1, 1, 1);
    if (k < 7) rect(18 + k, 45 - k, 1, 1, 1);
  }
  if (lit) {
    [[18, 17], [46, 16], [33, 35], [50, 41], [17, 43], [37, 19]].forEach(([x, y], i) => {
      const p = (t + i * 5) % 12;
      if (p < 8) spark(x, y, p < 2 || p > 5 ? 1 : 3);
    });
    for (let k = 0; k < 6; k++) {
      ell(5, 14 + k * 7 + (t % 4), 0.7, 0.7, 0);
      ell(63, 14 + k * 7 + ((t + 2) % 4), 0.7, 0.7, 0);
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
return uv_dish_sterilizer_mono;
},
function(){
const water_brush_mono = (() => {
  // 水を含む携帯水筆　1bit 12fps 48コマ
  const W16 = 68, OX = 4, OY = -2;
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
  const sq = t >= 10 && t < 30 ? Math.sin((t - 10) / 20 * Math.PI) : 0;
  part(() => ell(27, 55, 23, 8, grad(27, 50, 27, 63, 1.5, 0.75)));
  const q = (t - 16 + 48) % 48;
  for (const [d, tone] of [[0, 0], [7, 0.45], [14, 0.2]]) {
    const a = q - d;
    if (a >= 0 && a < 24) {
      const r = 4 + a * 0.65;
      on(() => ring(19, 55, r, r * 0.32, a < 14 ? 1.8 : 1, tone));
    }
  }
  ell(19, 55, 4 + sq * 2, 1.6 + sq * 0.6, 0.3);
  const tx = 17, ty = 50, ux = 0.69, uy = -0.724, nx = -uy, ny = ux;
  const P = (u, v) => [tx + ux * u + nx * v, ty + uy * u + ny * v];
  part(() => {
    poly([P(0, 0), P(5, -3.2), P(10, -3.5), P(13, -2.5), P(13, 2.5), P(10, 3.5), P(5, 3)], 0.12);
    trail([P(3, -1), P(11, -1.6)], 0.8, 1);
    trail([P(5, 1.2), P(11, 1.4)], 0.6, 1);
  });
  part(() => {
    poly([P(12, -3.5), P(20, -4.5), P(20, 4.5), P(12, 3.5)], 0.45);
    trail([P(13, -2.4), P(19, -3)], 1.2, 1);
  });
  const half = 6 - sq * 2;
  part(() => {
    poly([P(20, -5.5), P(25, -5.5), P(31, -half), P(37, -5.8), P(46, -5.8), P(46, 5.8), P(37, 5.8), P(31, half), P(25, 5.5), P(20, 5.5)], 1);
    poly([P(22, -3), P(26, -3), P(31, -half + 2.6), P(37, -3.3), P(43, -3.3), P(43, 3.3), P(37, 3.3), P(31, half - 2.6), P(26, 3), P(22, 3)], 0.5);
    trail([P(23, 1.6), P(31, half - 3.6), P(42, 1.8)], 1.1, 0.2);
    trail([P(24, -3.6), P(31, -half + 1.8), P(43, -3.8)], 1, 1);
    for (let k = 0; k < 3; k++) {
      const u = 24 + ((t / 3 + k * 7) % 18);
      const p = P(u, Math.sin(u + k) * 1.4);
      ell(p[0], p[1], 0.6, 0.6, 1);
    }
  });
  part(() => {
    poly([P(46, -5), P(53, -4.5), P(56, -2), P(56, 2), P(53, 4.5), P(46, 5)], 0.3);
    trail([P(48, -4.6), P(48, 4.6)], 0.8, 0);
    trail([P(50, -3), P(53, -2.6)], 1, 1);
  });
  if (sq > 0.1) {
    const dy = ((t - 10) % 8) * 0.7;
    part(() => ell(14, 47 + dy, 1.8, 2.4, 0.85));
    for (const u of [29, 34]) {
      const a = P(u, -9.5 + sq * 1.5), b = P(u, -12.5 + sq * 1.5);
      seg(a[0], a[1], b[0], b[1], 1.2, 0);
      const c = P(u, 9.5 - sq * 1.5), d = P(u, 12.5 - sq * 1.5);
      seg(c[0], c[1], d[0], d[1], 1.2, 0);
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
return water_brush_mono;
},
function(){
const rail_switch_lever_mono = (() => {
  // 線路の手動転てつてこ　1bit 12fps 48コマ
  const W16 = 76, OX = 2, OY = 2;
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
  const k = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
  const sw = k * 5;
  const clack = (t >= 18 && t < 23) || (t >= 40 && t < 45);
  part(() => {
    poly([[10, 25], [36, 25], [55, 43], [64, 58], [58, 64], [7, 64], [4, 57]], 0.66);
    on(() => {
      for (let i = 0; i < 130; i++) {
        const x = 5 + (i * 37) % 56, y = 27 + (i * 23) % 36;
        ell(x, y, 0.8, 0.5, i % 3 ? 1 : 0);
      }
    });
  });
  for (let i = 0; i < 4; i++) {
    const y = 29 + i * 9 + Math.floor(i / 2) * 2;
    part(() => rect(9 - i, y, 28 + i * 3, 4, bv(0.3)));
  }
  const rail = (x0, y0, x1, y1) => {
    part(() => {
      seg(x0, y0, x1, y1, 2.6, 0.45);
      seg(x0 - 0.5, y0, x1 - 0.5, y1, 1.1, 1);
    });
  };
  rail(15, 25, 8, 62);
  rail(30, 25, 38, 62);
  rail(19 + sw, 25, 17, 61);
  rail(25 + sw, 25, 28, 61);
  part(() => {
    seg(24 + sw, 37, 48, 49, 2.4, 0.3);
    seg(24 + sw, 36.4, 48, 48.4, 0.8, 1);
    ell(24 + sw, 37, 2, 2, 1);
  });
  part(() => {
    rect(40, 50, 22, 9, bv(0.3));
    rect(45, 45, 12, 7, bv(0.3));
    for (const x of [43, 58]) ell(x, 55, 1, 1, 1);
  });
  const a = -0.5 + k * 1.0 + (clack ? (t % 2 ? 0.05 : -0.03) : 0);
  const px0 = 49, py = 47, ux = Math.sin(a), uy = -Math.cos(a);
  part(() => {
    seg(px0, py, px0 + ux * 26, py + uy * 26, 4, 0.2);
    seg(px0 - 0.9, py, px0 + ux * 26 - 0.9, py + uy * 26, 1.1, 1);
  });
  part(() => {
    seg(px0 + ux * 26, py + uy * 26, px0 + ux * 32, py + uy * 32, 4.4, 0.5);
    seg(px0 + ux * 27 - 1, py + uy * 27, px0 + ux * 31 - 1, py + uy * 31, 0.9, 1);
  });
  const wx = px0 + ux * 14, wy = py + uy * 14;
  part(() => {
    ell(wx, wy, 8, 8, sph(wx, wy, 8, 8, -0.1, 0.95));
    ell(wx, wy, 3, 3, 0);
    ell(wx, wy, 2, 2, 1);
  });
  part(() => { ell(px0, py, 3, 3, 1); ell(px0, py, 1, 1, 0); });
  if (clack) {
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 0.2]]) seg(25 + sw + dx * 4, 26 + dy * 4, 25 + sw + dx * 9, 26 + dy * 9, 1.3, 0);
  }
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rail_switch_lever_mono;
},
function(){
const konaki_jiji_mono = (() => {
  // 重くなる子泣きじじい　1bit 12fps 48コマ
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
  const stone = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 42 ? 1 : 1 - (t - 41) / 7;
  const sink = stone * 4;
  const cry = t < 24;
  const b = cry ? (Math.floor(t / 3) % 2) : 0;
  const oy = sink - b;
  const level = 62 - stone * 62;
  // 石化は下から灰色の網点になって広がる
  const T = (v) => stone > 0 ? (x, y) => y > level ? ((Math.floor(x * 1.3) * 7 + Math.floor(y * 1.3) * 13) % 11 === 0 ? 0 : Math.min(0.5, v * 0.55)) : v : v;
  part(() => {
    poly([[22, 31 + oy], [46, 31 + oy], [55, 48 + oy], [57, 56], [52, 53], [49, 59], [44, 54], [39, 60], [34, 55], [29, 60], [24, 54], [19, 59], [16, 53], [11, 56], [13, 48 + oy]], T(0.68));
    for (let i = 0; i < 17; i++) {
      const x = 16 + i * 2.3;
      seg(34 + (x - 34) * 0.45, 37 + oy + (i % 3) * 2, x, 52 + (i % 4) * 1.5, 0.8, i % 3 ? 0 : 1);
    }
    seg(19, 41 + oy, 49, 41 + oy, 2, 0.15);
  });
  part(() => { for (const x of [25, 43]) ell(x, 59, 5, 2.8, T(0.85)); });
  part(() => {
    ell(16.5, 24 + oy, 4, 5, T(0.82));
    ell(51.5, 24 + oy, 4, 5, T(0.82));
  });
  part(() => ell(34, 22 + oy, 17, 15, stone > 0 ? T(0.95) : sph(34, 22 + oy, 17, 15, 0.55, 1.45)));
  part(() => {
    for (const s of [-1, 1]) poly([[34 + s * 14, 14 + oy], [34 + s * 20, 16 + oy], [34 + s * 17, 19 + oy], [34 + s * 21, 22 + oy], [34 + s * 16, 22 + oy], [34 + s * 14, 20 + oy]], T(1));
    trail([[34, 8 + oy], [33, 4 + oy], [36, 3 + oy], [38, 5 + oy]], 1.2, T(1));
  });
  for (const y of [11, 14]) trail([[28, y + 1 + oy], [31, y + oy], [37, y + oy], [40, y + 1 + oy]], 0.7, 0);
  for (const s of [-1, 1]) {
    part(() => seg(34 + s * 3, 17 + oy, 34 + s * 12, 20 + oy, 2.4, 1));
    const ex = 34 + s * 7;
    if (cry) {
      trail([[ex - s * 3, 24 + oy], [ex + s * 2, 22 + oy]], 1.2, 0);
      trail([[ex - s * 3, 24 + oy], [ex + s * 2, 25 + oy]], 1.2, 0);
    } else trail([[ex - 3, 23 + oy], [ex, 24.5 + oy], [ex + 3, 23 + oy]], 1.4, 0);
    ell(34 + s * 11, 28.5 + oy, 2.6, 1.4, 0.55);
    trail([[34 + s * 14, 23 + oy], [34 + s * 12, 24 + oy]], 0.7, 0);
  }
  ell(34, 25.5 + oy, 2.8, 2.4, 0);
  ell(34, 25.2 + oy, 2, 1.6, T(0.9));
  if (cry) {
    part(() => {
      ell(34, 32 + oy, 5.5, 3.6 + b, 0);
      ell(34, 34 + oy + b, 3.4, 1.6, 0.6);
      rect(32, 29 + oy - b, 2, 2, 1);
    });
    for (const s of [-1, 1]) {
      const d = (t + (s > 0 ? 3 : 0)) % 8;
      part(() => {
        seg(34 + s * 9, 25 + oy, 34 + s * 12, 30 + oy, 1.4, 1);
        ell(34 + s * (13 + d * 0.5), 31 + oy + d, 1.6, 2, 1);
      });
    }
  } else {
    part(() => trail([[29, 33 + oy], [32, 31 + oy], [36, 31 + oy], [39, 33 + oy]], 1.6, 0));
  }
  for (const s of [-1, 1]) {
    part(() => {
      ell(34 + s * 10, 38.5 + oy, 4, 3.4, T(0.9));
      trail([[34 + s * 10, 39 + oy], [34 + s * 7, 40 + oy]], 0.7, 0);
    });
  }
  part(() => {
    rect(7, 61, 54, 4, bv(0.45));
  });
  if (stone > 0.6) {
    for (const s of [-1, 1]) {
      trail([[34 + s * 16, 61], [34 + s * 19, 63], [34 + s * 22, 62], [34 + s * 25, 64]], 1, 0);
      const r = t % 6;
      part(() => ell(34 + s * (25 + r * 0.4), 58 - r, 1.6, 1.4, 0.6));
    }
    trail([[41, 9 + oy], [38, 13 + oy], [41, 16 + oy]], 1, 0);
  }
  if (cry) {
    for (let k = 0; k < 2; k++) {
      const p = (t + k * 4) % 8;
      for (const s of [-1, 1]) {
        const r = 22 + p + k * 3;
        const pts = [];
        for (let a = -0.45; a <= 0.46; a += 0.15) pts.push([34 + s * Math.cos(a) * Math.min(r, 30), 27 + Math.sin(a) * r * 0.8]);
        trail(pts, k ? 0.8 : 1.4, 0);
      }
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
return konaki_jiji_mono;
},
function(){
const butcher_shopkeeper_mono = (() => {
  // 精肉店の店主　1bit 12fps 48コマ
  const W16 = 76, OX = 3, OY = 5;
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
  const bob = Math.sin(t / 24 * TAU) * 0.8;
  const give = (1 - Math.cos(t / 48 * TAU)) * 1.6;
  part(() => {
    rect(24, 55, 8, 8, bv(0.3));
    rect(37, 55, 8, 8, bv(0.3));
  });
  part(() => {
    rect(21, 61, 12, 4, bv(0.15));
    rect(36, 61, 12, 4, bv(0.15));
  });
  part(() => poly([[23, 34 + bob], [46, 34 + bob], [50, 56], [19, 56]], 0.9));
  part(() => {
    poly([[27, 37 + bob], [42, 37 + bob], [42, 43 + bob], [48, 44], [46, 57], [23, 57], [21, 44], [27, 43 + bob]], (x) => ((x + 101) % 6) < 2.6 ? 0.12 : 1);
    seg(22, 45, 47, 45, 2, 0);
  });
  trail([[29, 33 + bob], [30, 37 + bob]], 1.4, 0);
  trail([[40, 33 + bob], [39, 37 + bob]], 1.4, 0);
  part(() => {
    seg(23, 39 + bob, 15, 41 + bob, 7, 1);
    seg(22, 41.4 + bob, 16, 43.4 + bob, 1.6, 0.6);
  });
  part(() => {
    poly([[5, 16 + bob], [17, 16 + bob], [17, 34 + bob], [8, 34 + bob], [5, 30 + bob]], grad(6, 17, 17, 33, 1.05, 0.45));
    ell(8.5, 20 + bob, 1.4, 1.4, 0);
    seg(7, 24 + bob, 7, 30 + bob, 0.8, 1);
    seg(14, 17 + bob, 14, 33 + bob, 0.8, 0);
  });
  part(() => rect(12, 34 + bob, 5, 11, bv(0.3)));
  part(() => ell(14.5, 40 + bob, 4, 3.6, sph(14.5, 40 + bob, 4, 3.6, 0.6, 1.3)));
  part(() => ell(34, 24 + bob, 13, 12, sph(34, 24 + bob, 13, 12, 0.55, 1.5)));
  part(() => {
    ell(21, 25 + bob, 2.4, 3, 0.8);
    ell(47, 25 + bob, 2.4, 3, 0.8);
  });
  part(() => poly([[21, 18 + bob], [47, 18 + bob], [47, 23 + bob], [44, 19.5 + bob], [24, 19.5 + bob], [21, 23 + bob]], 0.1));
  part(() => {
    ell(27, 11 + bob, 7, 6, 1);
    ell(41, 11 + bob, 7, 6, 1);
    ell(34, 9.5 + bob, 9, 6.5, 1);
    rect(22, 12 + bob, 25, 7, 1);
    seg(23, 15.5 + bob, 45, 15.5 + bob, 1.2, 0);
    seg(29, 7 + bob, 30, 11 + bob, 0.7, 0.5);
    seg(39, 7 + bob, 38, 11 + bob, 0.7, 0.5);
  });
  const smile = t % 48 >= 16 && t % 48 < 40;
  for (const s of [-1, 1]) {
    const ex = 34 + s * 5;
    trail([[ex - 3, 21.6 + bob], [ex + 2, 21 + bob]], 1, 0);
    if (smile) trail([[ex - 2, 26 + bob], [ex, 24 + bob], [ex + 2, 26 + bob]], 1.1, 0);
    else {
      ell(ex, 24.6 + bob, 1.3, 1.8, 0);
      ell(ex - 0.5, 23.8 + bob, 0.3, 0.3, 1);
    }
    ell(34 + s * 9, 28 + bob, 2.4, 1.2, 0.5);
  }
  part(() => {
    poly([[29, 29 + bob], [40, 29 + bob], [37, 33.5 + bob], [32, 33.5 + bob]], 0);
    rect(31, 29 + bob, 8, 1.2, 1);
    rect(33, 32 + bob, 3, 1, 0.6);
  });
  const mx = give, my = bob + give;
  part(() => seg(46, 39 + bob, 50 + mx, 45 + my, 7, 1));
  part(() => {
    poly([[41 + mx, 38 + my], [60 + mx, 36 + my], [63 + mx, 47 + my], [45 + mx, 50 + my]], 0.82);
    poly([[44 + mx, 39 + my], [56 + mx, 37 + my], [59 + mx, 44 + my], [48 + mx, 46 + my]], 0.25);
    trail([[47 + mx, 41 + my], [51 + mx, 42 + my], [55 + mx, 40 + my]], 1.2, 1);
    trail([[50 + mx, 45 + my], [54 + mx, 43 + my]], 1, 1);
  });
  part(() => ell(49 + mx, 49 + my, 4.6, 3.6, sph(49 + mx, 49 + my, 4.6, 3.6, 0.6, 1.3)));
  if (t % 24 < 6) spark(8, 18 + bob, t % 24 < 2 || t % 24 > 3 ? 1 : 3);
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return butcher_shopkeeper_mono;
},
function(){
const body_temp_gauge_mono = (() => {
  // 寒暖の体温ゲージ　1bit 12fps 48コマ
  const W16 = 72, OX = 0, OY = 0;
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
  const s = Math.sin(t / 48 * TAU);
  const v = Math.max(-1, Math.min(1, s * 1.15));
  const cold = v <= -0.98, hot = v >= 0.98;
  const blink = Math.floor(t / 3) % 2 === 0;
  const flash = (cold || hot) && blink;
  part(() => {
    rect(6, 18, 60, 37, bv(flash ? 0.95 : 0.5));
    rect(9, 21, 54, 31, 0.08);
    rect(10, 22, 52, 1, 0.4);
  });
  part(() => {
    for (let i = 0; i < 10; i++) {
      const tone = [0.2, 0.4, 0.55, 0.75, 1][i >> 1];
      const x = 11 + i * 5;
      rect(x, 39, 5, 8, tone);
      rect(x, 39, 5, 1.2, 1);
      rect(x + 4, 39, 1, 8, 0);
    }
  });
  for (let i = 0; i <= 10; i++) rect(11 + i * 5 - (i === 10 ? 1 : 0), 48.5, 0.9, i % 5 === 0 ? 3 : 2, 1);
  const flake = () => {
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + TAU / 4;
      const ex = 18 + Math.cos(a) * 8, ey = 29 + Math.sin(a) * 8;
      seg(18, 29, ex, ey, 1.4, 1);
      const mx = 18 + Math.cos(a) * 5, my = 29 + Math.sin(a) * 5;
      for (const d of [-0.8, 0.8]) seg(mx, my, mx + Math.cos(a + d) * 2.8, my + Math.sin(a + d) * 2.8, 0.9, 1);
    }
    ell(18, 29, 1.6, 1.6, cold && blink ? 0 : 1);
  };
  part(flake);
  const ray = Math.floor(t / 6) % 2;
  part(() => {
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ray * TAU / 16;
      seg(54 + Math.cos(a) * 6.8, 29 + Math.sin(a) * 6.8, 54 + Math.cos(a) * 8.6, 29 + Math.sin(a) * 8.6, 1.5, 1);
    }
    ell(54, 29, 4.8, 4.8, hot && blink ? 1 : sph(54, 29, 4.8, 4.8, 0.4, 1.3));
  });
  const nx = 36 + v * 23;
  part(() => {
    poly([[nx - 5, 31], [nx + 6, 31], [nx + 1.2, 39], [nx - 0.2, 39]], 1);
    seg(nx, 38, nx, 48, 2, 1);
  });
  part(() => rect(25, 55, 22, 5, bv(0.55)));
  part(() => {
    ell(24, 14, 3.4, 3.4, cold && blink ? 1 : 0.15);
    ell(23, 13, 0.8, 0.8, 1);
  });
  part(() => {
    ell(48, 14, 3.4, 3.4, hot && blink ? 1 : 0.15);
    ell(47, 13, 0.8, 0.8, 1);
  });
  if (cold && blink) for (const [x, y] of [[8, 12], [15, 8], [10, 60]]) spark(x, y, 2.5);
  if (hot && blink) for (const [x, y] of [[64, 12], [57, 8], [62, 60]]) spark(x, y, 2.5);
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return body_temp_gauge_mono;
},
function(){
const mizugumo_mono = (() => {
  // 忍びの水上歩行具　1bit 12fps 48コマ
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
    ell(34, 38, 31, 24, 0.3);
    ell(34, 37, 29, 22, (x, y) => (((Math.floor(y * 1.05) % 4) + 4) % 4 === 0 ? 0.85 : 0.38));
  });
  for (let i = 0; i < 9; i++) {
    const x = 10 + (i * 29) % 46, y = 19 + (i * 17) % 38;
    const d = Math.sin(t / 24 * TAU + i) * 2;
    seg(x + d, y, x + d + 5, y, 0.9, 1);
  }
  function float(cx, cy, phase) {
    const p = (t + phase) % 48;
    const press = p < 24 ? Math.sin(p / 24 * Math.PI) : 0;
    const y = cy + press * 2 - 1;
    for (let k = 0; k < 2; k++) {
      const a = (p + k * 8) % 24;
      if (p < 36) on(() => ring(cx, cy + 2, 16 + a * 0.45, 10 + a * 0.3, a < 14 ? 1.5 : 0.8, 1));
    }
    part(() => {
      ell(cx, y + 3, 15, 9.5, 0.15);
      ell(cx, y, 15, 9.5, sph(cx, y, 15, 9.5, 0.55, 1.2));
      ell(cx, y, 9.5, 5.4, 0.2);
      ring(cx, y, 12.6, 7.8, 0.8, 0);
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.2;
        seg(cx + Math.cos(a) * 10, y + Math.sin(a) * 6, cx + Math.cos(a) * 14.5, y + Math.sin(a) * 9, 1.2, 0);
      }
    });
    const sway = Math.sin(t / 12 * TAU + phase) * 1.4;
    part(() => rect(cx - 5, y - 2, 11, 5, bv(0.62)));
    part(() => {
      trail([[cx - 12, y - 3], [cx - 3 + sway, y - 6], [cx + 1, y]], 1.6, 1);
      trail([[cx + 12, y - 3], [cx + 4 + sway, y - 6], [cx, y]], 1.6, 1);
      trail([[cx - 10, y + 5], [cx, y]], 1.6, 1);
      trail([[cx + 10, y + 5], [cx, y]], 1.6, 1);
      ell(cx + 0.5, y, 2, 1.8, 0);
      trail([[cx, y + 1], [cx - 2 + sway, y + 6]], 1.1, 1);
    });
  }
  float(23, 29, 0);
  float(44, 46, 24);
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mizugumo_mono;
},
function(){
const tonometer_puff_mono = (() => {
  // 眼圧検査の空気噴射器　1bit 12fps 48コマ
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
  const puff = t >= 20 && t < 40 ? t - 20 : -1;
  const kick = puff >= 0 && puff < 4 ? 1 : 0;
  part(() => rect(2, 59, 64, 7, bv(0.45)));
  part(() => {
    rect(4, 8, 4, 52, bv(0.85));
    rect(20, 8, 4, 52, bv(0.85));
    rect(4, 6, 20, 5, bv(0.3));
  });
  part(() => rect(6, 11, 16, 4, bv(0.6)));
  part(() => {
    poly([[4, 42], [8, 46], [20, 46], [24, 42], [23, 50], [18, 52], [10, 52], [5, 50]], 0.25);
    seg(9, 46.5, 19, 46.5, 1.6, 1);
  });
  part(() => rect(46, 46, 9, 14, bv(0.7)));
  part(() => {
    poly([[40 + kick, 14], [59 + kick, 13], [64 + kick, 19], [64 + kick, 42], [59 + kick, 48], [40 + kick, 46]], grad(42, 16, 66, 46, 1.2, 0.6));
    rect(52 + kick, 19, 9, 13, 0);
    const h = 2 + Math.floor(t / 4) % 5;
    trail([[53.5 + kick, 26], [55.5 + kick, 26 - h % 4 - 1], [57 + kick, 28], [59.5 + kick, 26]], 0.8, 1);
    ell(55 + kick, 39, 2.2, 2.2, 0);
    ell(55 + kick, 39, 1, 1, 0.7);
    ell(61 + kick, 39, 1.6, 1.6, 0);
  });
  part(() => ell(40 + kick, 28, 7, 14, sph(40 + kick, 28, 7, 14, 0.05, 0.9)));
  part(() => {
    ell(39 + kick, 28, 4.6, 10, 0.08);
    seg(37 + kick, 21, 37 + kick, 25, 1.4, 1);
  });
  const on1 = Math.floor(t / 6) % 2 === 0;
  part(() => ell(39 + kick, 29, 2.2, 2.6, on1 ? 1 : 0.35));
  if (on1) spark(39 + kick, 29, 3.4);
  part(() => rect(34 + kick, 40, 8, 5, bv(0.5)));
  if (puff >= 0) {
    const x = 33 - puff * 0.8, r = 3 + puff * 0.45;
    part(() => ring(x, 40 - puff * 0.35, r * 0.55, r, puff < 12 ? 2 : 1.2, 1));
    if (puff < 8) {
      for (const d of [-4, 0, 4]) seg(33 - puff, 42 + d * 0.6, 30 - puff, 42 + d, 1.1, 0);
      part(() => ell(32 - puff, 42, 2.4, 2, 1));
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
return tonometer_puff_mono;
},
function(){
const fax_machine_mono = (() => {
  // 受話器付きファックス　1bit 12fps 48コマ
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
  const u = (t + 30) % 48;
  const o = u < 36 ? u * 23 / 35 : u < 44 ? 23 : 23 - (u - 43) * 4;
  const len = Math.max(3, Math.min(23, o));
  part(() => {
    const top = 27 - len;
    rect(28, top, 27, len + 3, 1);
    on(() => {
      const show = (p, c) => { const q = p.map((v) => [v[0], Math.min(27, v[1] + top + 2)]); poly(q, c); };
      if (len > 5) ell(47, Math.min(25, top + 6), 3, 3, 0.45);
      show([[31, 8], [37, 3], [43, 8]], 0);
      show([[33, 8], [41, 8], [41, 15], [33, 15]], 0.7);
      show([[36, 11], [38, 11], [38, 15], [36, 15]], 0);
      show([[41, 18], [46, 11], [53, 18]], 0.3);
      show([[30, 16], [53, 16], [53, 18], [30, 18]], 0.5);
    });
  });
  part(() => {
    poly([[8, 29], [61, 29], [65, 36], [3, 36]], 0.7);
    rect(26, 30, 31, 3, 0);
  });
  part(() => {
    rect(3, 36, 63, 23, bv(0.85));
    rect(5, 54, 59, 1, 0);
  });
  part(() => {
    rect(6, 59, 8, 4, bv(0.3));
    rect(55, 59, 8, 4, bv(0.3));
  });
  part(() => rect(7, 29, 16, 27, bv(0.55)));
  part(() => {
    rect(10, 30, 10, 25, 0.95);
    ell(15, 29, 8, 6, sph(15, 29, 8, 6, 0.55, 1.4));
    ell(15, 54, 8, 6, sph(15, 54, 8, 6, 0.55, 1.4));
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) ell(13 + x * 2, 27 + y * 2, 0.35, 0.35, 0);
    seg(17.5, 36, 17.5, 48, 1.4, 0.45);
  });
  trail([[8, 57], [5, 59], [9, 61], [5, 63], [13, 64], [17, 61]], 1.4, 0);
  part(() => {
    rect(27, 39, 20, 8, bv(0.4));
    for (let k = 0; k < 5; k++) rect(30 + k * 3, 41.5, 2, 3.5, k <= Math.floor(t / 4) % 6 ? 0 : 1);
  });
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 5; c++) {
      const press = t % 48 < 10 && (t >> 1) === r * 5 + c;
      part(() => rect(27 + c * 4.6, 49 + r * 4.2, 3, 2.8, press ? 1 : 0.3));
    }
  }
  const blink = Math.floor(t / 4) % 2 === 0;
  part(() => rect(51, 39, 11, 5, bv(0.6)));
  part(() => ell(53.5, 50, 2.6, 2.6, blink ? 1 : 0.15));
  part(() => ell(60, 50, 2.6, 2.6, !blink ? 1 : 0.15));
  if (blink) spark(53.5, 50, 3.4);
  else spark(60, 50, 3);
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fax_machine_mono;
},
function(){
const captain_cabin_mono = (() => {
  // 帆船の船長室　1bit 12fps 48コマ
  const W16 = 72, OX = 2, OY = 2;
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
  const roll = Math.sin(t / 48 * TAU);
  const lx = 34 + roll * 5;
  rect(4, 4, 60, 60, (x, y) => {
    if (y >= 46) {
      if (((y - 46) % 6) > 4.9 || ((x + Math.floor((y - 46) / 6) * 13) % 22) < 0.8) return 0;
      return 0.55;
    }
    const m = ((x % 8) + 8) % 8;
    return m < 1 ? 0 : m < 2 ? 0.5 : 0.22;
  });
  part(() => rect(4, 4, 60, 6, bv(0.35)));
  const arch = (x) => Math.pow((x - 33.5) / 22.5, 2) * 5;
  const win = [[11, 37.5]];
  for (let x = 11; x <= 56; x += 3) win.push([x, 13 + arch(x)]);
  win.push([56, 13 + arch(56)], [56, 37.5]);
  part(() => {
    poly(win, (x, y) => {
      const horizon = 24 + roll * (x - 34) * 0.2;
      if (y < horizon) return 1;
      if (y < horizon + 1.2) return 0;
      const w = (x + t / 2 + y * 5 + 280) % 14;
      if (w < 3.5 && ((y - horizon) % 3) < 1.6 && (y - horizon) > 2) return 1;
      return y - horizon < 6 ? 0.45 : 0.18;
    });
    on(() => {
      const cloud = 16 + t / 48 * 2;
      for (const [x, y, r] of [[cloud + 4, 18, 3], [cloud + 8, 19, 2.4], [cloud + 30, 18, 2]]) ell(x, y, r, r * 0.65, 0.6);
    });
  });
  for (const x of [11, 22, 33, 45, 56]) part(() => seg(x, 13 + arch(x), x, 37, 1.3, 1));
  part(() => seg(11, 29, 56, 29, 1, 1));
  const top = [];
  for (let x = 11; x <= 56; x += 3) top.push([x, 12.4 + arch(x)]);
  top.push([56, 12.4 + arch(56)]);
  part(() => trail(top, 1.4, 1));
  part(() => rect(9, 37, 50, 4, bv(0.7)));
  part(() => {
    rect(14, 53, 5, 10, bv(0.25));
    rect(49, 53, 5, 10, bv(0.25));
  });
  part(() => {
    poly([[13, 44], [55, 44], [61, 53], [7, 53]], 0.42);
    rect(7, 53, 55, 4, bv(0.18));
  });
  part(() => {
    poly([[19, 45], [44, 45], [47, 52], [16, 52]], 1);
    trail([[21, 48], [24, 47], [27, 49], [26, 51]], 0.9, 0.3);
    trail([[34, 46], [38, 48], [36, 50], [41, 51]], 0.9, 0.3);
    for (const [x, y] of [[22, 51], [25, 49.8], [28, 48.3], [31, 47.6], [34, 48.8], [37, 48.2], [40, 47.4]]) ell(x, y, 0.4, 0.4, 0);
    seg(41, 45.8, 43.5, 48, 0.8, 0);
    seg(43.5, 45.8, 41, 48, 0.8, 0);
  });
  part(() => {
    ell(52, 49, 4, 3, 0.75);
    ell(52, 49, 2.4, 1.8, 1);
    seg(52, 49, 52 + roll * 2, 47.4, 0.8, 0);
  });
  const lampY = 19 - Math.abs(roll);
  part(() => trail([[34, 9], [lx, lampY]], 0.9, 1));
  for (let i = 0; i < 9; i++) {
    const a = -0.5 + i * (Math.PI + 1) / 8;
    const r0 = 9, r1 = 11.5 + ((i + Math.floor(t / 4)) % 2);
    part(() => seg(lx + Math.cos(a) * r0, lampY + 7 + Math.sin(a) * r0, lx + Math.cos(a) * r1, lampY + 7 + Math.sin(a) * r1, 0.8, 1));
  }
  part(() => {
    poly([[lx - 3, lampY], [lx + 4, lampY], [lx + 6, lampY + 3], [lx - 5, lampY + 3]], 0.3);
    rect(lx - 4, lampY + 3, 9, 8, 1);
    ell(lx + 0.5, lampY + 7.5, 1.6, 2.6 + (t % 6 < 3 ? 0.4 : 0), 0);
    ell(lx + 0.5, lampY + 8, 0.6, 1.2, 1);
    rect(lx - 5, lampY + 11, 11, 3, bv(0.35));
  });
  part(() => {
    rect(4, 10, 4, 36, bv(0.4));
    rect(60, 10, 4, 36, bv(0.4));
  });
}

  return function(frame = 0) {
    base.fill(0);
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return captain_cabin_mono;
}
]);
