window.pixelBatch("5331-mono",[
function(){
const recycle_station_mono = (() => {
  // 分別回収ステーション　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  // 三色の箱は明暗3段で区別
  const bins = [[5, 0.82], [25, 0.55], [45, 0.3]];
  const gulp = t >= 15 && t < 21;
  const squash = t >= 15 && t < 18 ? 1 : 0;
  bins.forEach(([x, v], i) => {
    const s = i === 0 ? squash : 0;
    lay(() => {
      R(x + 1, 27 + s, 16, 33 - s, v);
      R(x + 1, 27 + s, 2, 33 - s, Math.min(1, v + 0.3));
      R(x + 13, 27 + s, 4, 33 - s, v * 0.6);
      R(x + 1, 56, 16, 4, v * 0.45);
    });
    lay(() => {
      P([[x + 2, 22 + s], [x + 16, 22 + s], [x + 18, 28 + s], [x, 28 + s]], Math.min(1, v + 0.25));
      R(x, 27 + s, 18, 3, v);
      L(x + 2.5, 22.8 + s, x + 15.5, 22.8 + s, 0.7, 1);
    });
  });
  // 投入口：缶・瓶・紙の形
  const open = gulp ? (t < 17 ? 0 : t < 19 ? 0.4 : 0.8) : 1;
  const hole = fn => lay(fn, 1.6);
  hole(() => { R(11, 33, 7, 10, 0); R(12, 31.8, 5, 12.4, 0); });
  hole(() => { R(32.5, 31.5, 3, 5, 0); R(31, 36, 6, 2, 0); R(30, 38, 8, 6.5, 0); });
  hole(() => { R(47, 35.5, 13, 5.5, 0); });
  ring(14.5, 38, 6.2, 8, 0.7, 1);
  ring(34, 38, 6.2, 8, 0.7, 1);
  L(47, 42.5, 60, 42.5, 0.7, 1);
  if (open < 1) {
    const h = 12 * (1 - open);
    lay(() => {
      R(11, 32, 7, h, 0.75);
      R(11, 32 + h - 1, 7, 1, 1);
    }, 1);
    if (open === 0) for (const x of [12, 14.5, 17]) dot(x, 37, 2);
  }
  // 正面の印
  lay(() => { R(11, 47, 7, 9, 1); L(12, 49, 17, 49, 0.8, 0); L(12, 54, 17, 54, 0.8, 0); R(13, 50.2, 3, 2.6, 0.45); }, 1.6);
  lay(() => {
    P([[51, 47], [56, 47], [58, 49], [58, 56], [51, 56]], 1);
    for (const y of [50, 52, 54]) L(52.5, y, 56, y, 0.7, 0);
  }, 1.6);
  const glow = t >= 20 && t < 38;
  lay(() => {
    E(34, 51, 6, 6, glow ? 1 : 0.1);
    const leaf = [[30.5, 54.5], [30, 50], [33, 47], [39.2, 46.8], [38.5, 52], [35, 55]];
    P(leaf, glow ? (t % 6 < 3 ? 0 : 0.35) : 0.9);
    L(31, 55, 37, 49, 0.8, glow ? 1 : 0);
  });
  if (glow) {
    const k = (t - 20) % 9;
    for (const [dx, dy] of [[-9, -4], [8, -5], [-8, 6], [9, 5]]) {
      spark(34 + dx * (1 + k * 0.04), 51 + dy, k < 4 ? 4 : 2);
    }
  }
  // 投げ込まれる缶
  if (t < 15) {
    const k = t / 15;
    const x = 38 - 24 * k, y = 13 - 24 * k * (1 - k) + 24 * k * k;
    const flip = (t >> 2) % 2;
    lay(() => {
      if (flip) {
        R(x - 5, y - 3.5, 10, 7, cyl(y, 1, 0.5, 0.5));
        R(x - 5, y - 3.5, 2, 7, 1);
        R(x + 3, y - 3.5, 2, 7, 0.8);
        L(x - 2, y - 1.5, x + 2, y - 1.5, 1, 1);
      } else {
        R(x - 3.5, y - 5, 7, 10, cyl(x - 3.5, 7, 0.15, 0.8));
        R(x - 3.5, y - 5, 7, 2, 1);
        R(x - 3.5, y + 3.2, 7, 2, 0.85);
        R(x - 3.5, y - 1.2, 7, 2.2, 1);
      }
    });
    streak(x + 7, y - 4, x + 10, y - 5.5);
    streak(x + 8, y, x + 11, y - 0.5);
  } else if (t < 19) {
    spark(7, 31 - (t - 15), 3);
    spark(21, 31 - (t - 15), 3);
  }
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return recycle_station_mono;
},
function(){
const barong_tagalog_mono = (() => {
  // 透かし刺繍のバロン礼服　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  const sway = y => (y > 42 ? 2 * Math.sin(ph * 2 - y * 0.12) * (y - 42) / 18 : 0);
  // 薄い袖（布目の透け）
  for (const s of [-1, 1]) {
    lay(() => {
      const m = x => 34 + s * x;
      P([[m(11), 14], [m(19), 17], [m(27), 49], [m(19), 52]], (x, y, X, Y) => (s < 0 ? (X % 4 === 0 && Y % 4 === 0 ? 0 : 0.96) : 0.72));
      L(m(15), 20, m(22), 46, 0.7, 0.25);
      P([[m(19), 47], [m(27), 45], [m(28), 51], [m(20), 53]], 0.62);
      L(m(20), 49, m(26.5), 47, 0.9, 1);
    });
  }
  // 身ごろ
  lay(() => {
    const edge = s => {
      const p = [];
      for (let y = 11; y <= 61; y++) {
        const half = y < 16 ? 9 + (y - 11) : y < 30 ? 15 - (y - 16) / 6 : 12.7 + (y - 30) / 10;
        p.push([34 + s * (half + 0.5) + sway(y), y]);
      }
      return p;
    };
    P([...edge(-1), ...edge(1).reverse()], (x, y, X, Y) => {
      const u = x - 34 - sway(y);
      if (u > 11) return 0.6;
      if (u > 6) return 0.85;
      return X % 4 === 0 && Y % 4 === 0 ? 0.2 : 0.98;
    });
    for (const u of [-9, 9]) {
      const p = [];
      for (let y = 34; y <= 58; y += 4) p.push([34 + u + sway(y), y]);
      PL(p, 0.6, 0.15);
    }
    const hem = [];
    for (let x = -14; x <= 14; x += 4) hem.push([34 + x + sway(58), 58]);
    PL(hem, 0.6, 0.15);
  });
  // 胸の当て布と刺繍
  lay(() => R(25.5, 16, 18, 30, 0.14), 1.4);
  const step = t < 36 ? Math.floor(t / 5) : 7;
  for (let k = 0; k < 7; k++) {
    const y = 19 + k * 4;
    const on = k <= step;
    for (const cx of [29.8, 39.2]) {
      if (on) {
        const big = k === step && t < 36 ? 1.3 : 1;
        for (const [a, b] of [[0, -1.3], [-1.3, 0], [1.3, 0], [0, 1.3]]) E(cx + a * big, y + b * big, 0.75, 0.75, 1);
        L(cx - 2.4, y + 1.6, cx - 1.6, y + 2.2, 0.8, 1);
        L(cx + 2.4, y + 1.6, cx + 1.6, y + 2.2, 0.8, 1);
      } else {
        E(cx, y, 0.6, 0.6, 1);
      }
    }
  }
  // 前立てとボタン
  lay(() => {
    R(32.6, 15, 3.8, 32, 1);
    for (let y = 19; y < 46; y += 6) { E(34.5, y + 0.5, 1.2, 1.2, 0); }
  }, 1.4);
  // 立ち襟
  lay(() => {
    P([[25, 8], [33, 10], [33, 16], [26, 14]], 1);
    P([[35, 10], [43, 8], [42, 14], [35, 16]], 0.82);
    R(33, 9, 3, 3.4, 0.2);
    L(26.5, 11.8, 32, 13.8, 0.6, 0.1);
    L(36, 13.8, 41.5, 11.8, 0.6, 0.1);
  });
  if (t >= 36) {
    const y = 18 + (t - 36) * 2.4;
    spark(30, y, 6);
    spark(38, y + 4, 3);
  } else if (step < 7) {
    spark(t % 10 < 5 ? 24 : 45, 19 + step * 4, 4);
  }
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return barong_tagalog_mono;
},
function(){
const djellaba_mono = (() => {
  // 尖り頭巾のジュラバ　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  const gust = Math.sin(ph * 2);
  const puff = 1.5 + 1.5 * gust;
  const flap = y => (y > 34 ? (y - 34) / 26 * (2 * gust + 1.2 * Math.sin(ph * 4 + y * 0.2)) : 0);
  const stripe = (u, base) => {
    const k = ((u % 7) + 7) % 7;
    if (k < 1) return 0.05;
    if (k < 2.2) return base * 0.5;
    return base;
  };
  // 後ろの尖り頭巾
  lay(() => {
    const tx = 46 + puff, ty = 4 + gust;
    P([[22, 29], [20 - puff * 0.5, 20], [24, 13], [33, 9], [tx, ty], [46 + puff * 0.5, 13], [49 + puff, 22], [44, 30]], (x, y) => stripe(x + y / 2, x < 38 ? 0.85 : 0.6));
    L(33, 11, tx - 2, ty + 1, 0.8, 1);
  });
  lay(() => E(47 + puff, 6 + gust, 2.2, 2.2, ball(47 + puff, 6 + gust, 2.2, 2.2, 0, 0.6)));
  // 袖
  lay(() => P([[22, 24], [27, 30], [17 - puff * 0.4, 49], [7 - puff * 0.4, 45]], (x, y) => stripe(x + y / 3, 0.9)));
  lay(() => P([[46, 24], [42, 30], [52 + puff * 0.6, 49], [61, 44]], (x, y) => stripe(x - y / 3, 0.55)));
  // 身ごろ
  lay(() => {
    const l = [], r = [];
    for (let y = 22; y <= 58; y += 2) {
      const half = y < 27 ? 8 + (y - 22) * 1.2 : 14 + (y - 27) * 0.19;
      l.push([34 - half + flap(y), y]);
      r.push([34 + half + flap(y), y]);
    }
    const hem = [];
    for (let x = -19; x <= 19; x += 2) hem.push([34 + x + flap(60), 60 + 1.5 * Math.sin((34 + x) * 0.45 - ph * 4)]);
    P([...l, ...hem, ...r.reverse()], (x, y) => {
      const u = x - 34 - flap(y);
      return stripe(u + u * (30 - y) / 140 + 4, u < 3 ? 0.92 : 0.62);
    });
  });
  // 頭巾の開口部
  lay(() => {
    E(33, 22, 9.8 + puff * 0.3, 9.2, ball(33, 22, 10, 9, 0.5, 1));
    E(33, 23, 6.8, 6.8, 0.2);
    E(33, 25, 4.8, 4.3, 0);
  });
  // 胸の組紐と房
  const cs = gust * 1.5;
  lay(() => {
    L(28, 30, 33.5, 35.5, 2, 0.1);
    L(39, 30, 33.5, 35.5, 2, 0.1);
    for (let y = 36; y < 45; y += 2) {
      E(33, y, 1.2, 1.2, 0.05);
      E(34.6, y + 1, 1.2, 1.2, 0.05);
    }
    E(33.8, 35.5, 2.2, 2.2, ball(33.8, 35.5, 2.2, 2.2, 0, 0.8));
  }, 1.4);
  lay(() => {
    E(34 + cs, 46, 2.2, 2.2, 0.1);
    P([[33 + cs, 47], [36 + cs, 47], [39 + cs * 2, 54], [30.5 + cs * 2, 54]], 0.1);
    L(34 + cs, 49, 33 + cs * 2, 53, 0.6, 1);
    L(35.5 + cs, 49, 36.5 + cs * 2, 53, 0.6, 1);
  }, 1.4);
  if (gust > 0.4) {
    const k = t % 6;
    streak(5 + k, 56, 9 + k, 56);
    streak(54 + k, 33, 58 + k, 33);
  }
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return djellaba_mono;
},
function(){
const kamishimo_mono = (() => {
  // 武家の裃　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  const bow = t < 14 ? 0 : t < 22 ? (t - 13) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 31) / 9 : 0;
  const d = 7 * bow, s = 4 * bow;
  // 小紋：藍地に白い点
  const komon = base => (x, y, X, Y) => {
    const a = (X + 1) % 6, b = Y % 6;
    if ((a < 2 && b < 2) || (Math.abs(a - 3) < 2 && Math.abs(b - 3) < 2 && (a + b) % 2 === 0)) return 1;
    return base;
  };
  // 袴
  lay(() => {
    P([[23, 36 + d], [45, 36 + d], [53 + s, 61], [35, 61], [34, 53], [33, 61], [15 - s, 61]], (x, y, X, Y) => komon(x < 34 ? 0.3 : 0.12)(x, y, X, Y));
    L(27, 40 + d, 20 - s, 60, 1.6, 0);
    L(31, 40 + d, 27 - s * 0.5, 60, 0.8, 0);
    L(41, 40 + d, 48 + s, 60, 1.6, 0);
    L(37, 40 + d, 41 + s * 0.5, 60, 0.8, 0);
    L(24.5, 39 + d, 17 - s, 60, 0.9, 0.9);
    L(29.5, 40 + d, 24.5 - s * 0.6, 60, 0.6, 0.8);
  });
  // 袖口の白小袖
  lay(() => {
    P([[18, 19 + d], [25, 24 + d], [22, 36 + d], [13, 33 + d]], 0.95);
    P([[50, 19 + d], [43, 24 + d], [46, 36 + d], [55, 33 + d]], 0.7);
    L(15, 33 + d, 21, 35 + d, 0.8, 0);
    L(53, 33 + d, 47, 35 + d, 0.8, 0);
  });
  // 胸元の合わせ
  lay(() => {
    P([[24, 13 + d], [45, 13 + d], [43, 36 + d], [25, 36 + d]], 0.2);
    P([[28, 13 + d], [34, 24 + d], [34, 29 + d], [25, 17 + d]], 1);
    P([[41, 13 + d], [34, 24 + d], [34, 29 + d], [44, 17 + d]], 0.8);
    P([[29, 13 + d], [40, 13 + d], [34, 23 + d]], 0.55);
    P([[31.5, 13 + d], [37.5, 13 + d], [34.5, 19 + d]], 0);
  });
  // 肩衣（張った肩）
  lay(() => {
    P([[5, 10 + d], [27, 14 + d], [32, 37 + d], [23, 37 + d], [16, 22 + d]], komon(0.32));
    L(6, 10.8 + d, 26, 14.8 + d, 1.2, 1);
    L(8, 13 + d, 17, 22 + d, 0.8, 0);
    L(27, 17 + d, 31, 34 + d, 0.9, 1);
  });
  lay(() => {
    P([[63, 10 + d], [42, 14 + d], [36, 37 + d], [45, 37 + d], [52, 22 + d]], komon(0.14));
    L(62, 10.8 + d, 43, 14.8 + d, 1.1, 0.9);
    L(42, 17 + d, 37, 34 + d, 0.8, 0.7);
  });
  // 腰紐
  lay(() => {
    R(23, 36 + d, 23, 3.4, 0.82);
    L(23.5, 37.8 + d, 45.5, 37.8 + d, 0.6, 0);
    P([[31, 36 + d], [38, 36 + d], [37, 41.5 + d], [32, 41.5 + d]], 0.6);
    L(33, 41 + d, 29, 48 + d, 2, 0.9);
    L(36, 41 + d, 40, 48 + d, 2, 0.65);
  });
  if (t < 6) spark(8, 9, t < 3 ? 4 : 7);
  if (t >= 6 && t < 12) spark(60, 9, t < 9 ? 4 : 7);
  if (bow === 1) {
    spark(9, 60 - (t % 4), 3);
    spark(59, 57 + (t % 4), 3);
  }
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return kamishimo_mono;
},
function(){
const bonnet_ribbon_mono = (() => {
  // 花飾りのボンネット　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  const untie = t < 12 ? 0 : t < 20 ? (t - 11) / 8 : t < 30 ? 1 : t < 38 ? 1 - (t - 29) / 8 : 0;
  const flut = Math.sin(ph * 4);
  // 麦わらの編み目
  const straw = f => (x, y, X, Y) => {
    const v = f(x, y);
    return (((X + Y) >> 2) + ((X - Y + 400) >> 2)) % 2 ? v : v - 0.2;
  };
  lay(() => E(38, 20, 19, 15, straw(ball(38, 20, 19, 15, 0.35, 1))));
  lay(() => {
    E(33, 29, 25, 23, straw(ball(33, 29, 25, 23, 0.4, 1.1)));
    ring(33, 29, 21.5, 19.5, 0.7, 0.1);
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20;
      L(33 + Math.cos(a) * 22.5, 29 + Math.sin(a) * 20.5, 33 + Math.cos(a + 0.09) * 24, 29 + Math.sin(a + 0.09) * 22, 0.7, 0.1);
    }
  });
  // 内側の裏地
  lay(() => {
    E(33, 33, 16, 16, 0.92);
    E(34, 35, 13, 13.5, 0.45);
    E(34, 36, 11, 12, 0.2);
    E(34, 39, 8, 8.5, 0);
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      E(33 + Math.cos(a) * 14.8, 33.3 + Math.sin(a) * 14.8, 0.65, 0.65, 0);
    }
  });
  // リボン帯
  const bx = 34, by = 51;
  const band = (pts, v) => lay(() => { PL(pts, 3.2, v); }, 1.4);
  band([[14, 34], [17, 43], [24, 49], [bx - 3 - untie * 3, by + untie * 2]], 0.55);
  band([[53, 34], [51, 43], [44, 49], [bx + 3 + untie * 3, by + untie * 2]], 0.35);
  const k = 1 - untie;
  if (k > 0.15) {
    for (const s of [-1, 1]) {
      lay(() => {
        const cx = bx + s * (3 + 6 * k);
        E(cx, by - 1, 1 + 5.8 * k, 1 + 3.7 * k, ball(cx, by - 1, 7, 5, 0.25, 0.9));
        if (k > 0.5) E(cx, by - 1, 2.2 * k, 1.6 * k, 0.1);
      });
    }
  }
  // 垂れ
  const sp = 4 + untie * 5 + flut;
  band([[bx - 2 - untie * 3, by + untie * 2], [bx - sp - 2, by + 9 + untie]], 0.6);
  band([[bx + 2 + untie * 3, by + untie * 2], [bx + sp + 2, by + 9 + untie]], 0.4);
  L(bx - 2.5 - untie * 3, by + untie * 2, bx - sp - 2, by + 8 + untie, 0.6, 1);
  if (k > 0.15) lay(() => E(bx, by, 3, 3, ball(bx, by, 3, 3, 0.25, 1)));
  // 葉と小花
  for (const [x, y] of [[17, 20], [34, 8], [51, 19]]) {
    lay(() => { E(x, y, 4.2, 2.6, 0.25); L(x - 3, y, x + 3, y, 0.6, 1); }, 1.4);
  }
  const flower = (x, y, v, c) => {
    lay(() => {
      for (const [dx, dy] of [[0, -3], [-3, -1], [3, -1], [-2, 2.2], [2, 2.2]]) {
        lay(() => E(x + dx * 0.95, y + dy * 0.95, 2.2, 2.2, v), 1);
      }
      E(x, y, 1.7, 1.7, c);
    }, 1.6);
  };
  flower(14, 25, 1, 0.1);
  flower(22, 14, 0.75, 0);
  flower(43, 9, 1, 0.1);
  flower(52, 24, 0.75, 0);
  if (t % 16 < 6) spark(30 + (t >> 4) * 9, 13, t % 16 < 3 ? 3 : 6);
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return bonnet_ribbon_mono;
},
function(){
const agua_fresca_mono = (() => {
  // 大瓶のアグアフレスカ　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  const dip = (1 - Math.cos(ph)) / 2;
  lay(() => {
    R(20, 57, 29, 5, cyl(20, 29, 0.1, 0.8));
    L(20, 59.5, 49, 59.5, 0.6, 0);
  });
  lay(() => {
    E(33, 37, 23, 21, ball(33, 37, 23, 21, 0.75, 1.2));
    R(21, 13, 25, 6, cyl(21, 25, 0.5, 1.1));
  });
  // 果水（西瓜色は中間〜濃いめの網点）
  const surf = x => 24 + Math.sin(x * 0.35 + ph * 3);
  lay(() => {
    const juice = ball(33, 37, 21, 20, 0.12, 0.68);
    E(33, 37, 21, 19.5, (x, y) => (y < surf(x) ? null : y < surf(x) + 1.3 ? 1 : juice(x, y)));
  }, 1);
  // 回る果肉と種
  for (let i = 0; i < 6; i++) {
    const a = -ph + i * Math.PI / 3;
    const x = 33 + Math.cos(a) * (8 + i % 2 * 8), y = 41 + Math.sin(a) * (7 + i % 3 * 2);
    E(x, y, 0.9, 1.4, 0);
    dot(x - 0.3, y - 0.8, 1, 0);
  }
  // 回る氷
  for (let i = 0; i < 4; i++) {
    const a = ph + i * Math.PI / 2;
    const x = 33 + Math.cos(a) * 14, y = 39 + Math.sin(a) * 9;
    lay(() => {
      P([[x - 3, y - 2], [x + 2, y - 3], [x + 3.5, y + 3], [x - 2, y + 4]], 0.85);
      L(x - 2.4, y - 1.6, x + 1.6, y - 2.4, 0.8, 1);
      L(x - 2.4, y - 1.6, x - 1.6, y + 2.8, 0.8, 1);
      L(x, y + 2, x + 2.2, y + 1.4, 0.6, 0.2);
    }, 1.4);
  }
  // 柄杓
  const lx = 30 + 3 * Math.sin(ph), ly = 41 - 17 * (1 - dip);
  lay(() => {
    L(lx + 4, ly - 2, 55, 6 + dip * 5, 3, 0.5);
    L(lx + 4, ly - 3, 55, 5 + dip * 5, 0.9, 1);
  });
  lay(() => {
    E(lx, ly, 6.4, 5.2, ball(lx, ly, 6.4, 5.2, 0.35, 1.1));
    E(lx, ly - 1.2, 4.4, 2.7, 0.3);
    L(lx - 3, ly - 2, lx, ly - 2.4, 0.8, 1);
  });
  // 瓶の口と艶
  lay(() => {
    R(19, 11, 29, 3.4, cyl(19, 29, 0.35, 1.2));
  });
  L(15, 30, 13.4, 40, 1.4, 1);
  dot(14.5, 44, 2, 0);
  dot(15.5, 46.5, 1, 0);
  L(20.5, 23.5, 17.5, 27, 0.9, 1);
  L(51, 42, 46.5, 49.5, 0.9, 1);
  if (ly < 26) {
    const k = t % 8;
    dot(lx - 4, ly + 5.5 + k, 2);
  }
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return agua_fresca_mono;
},
function(){
const bloody_mary_mono = (() => {
  // セロリのブラッディメアリー　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  const sway = Math.sin(ph * 2);
  // セロリの茎と葉
  lay(() => {
    L(35, 45, 40 + sway, 14, 5.6, 0.72);
    L(34, 44, 39 + sway, 15, 1.2, 1);
    L(37, 44, 42 + sway, 16, 0.7, 0.1);
  });
  const leaf = (x, y, rx, ry) => lay(() => {
    E(x, y, rx, ry, ball(x, y, rx, ry, 0.12, 0.8));
    E(x - rx * 0.8, y + 1, rx * 0.45, ry * 0.5, 0.45);
    E(x + rx * 0.3, y - ry * 0.8, rx * 0.45, ry * 0.5, 0.55);
    L(x - rx * 0.6, y + ry * 0.4, x + rx * 0.5, y - ry * 0.4, 0.7, 1);
    L(x, y, x - 0.6, y - ry * 0.6, 0.5, 1);
  });
  leaf(32 + sway * 2.5, 12, 5.8, 3.7);
  leaf(49 + sway * 2.5, 11 + sway, 5.8, 4.2);
  leaf(41 + sway * 3, 8.5, 4.7, 3.7);
  // 厚底の杯
  lay(() => P([[17, 29], [48, 29], [45, 62], [20, 62]], 0.92));
  // 濃いトマトの酒と渦
  lay(() => {
    P([[19, 33], [46, 33], [44, 57], [21, 57]], (x, y) => {
      const dx = x - 32.5, dy = (y - 45) * 1.3, r = Math.sqrt(dx * dx + dy * dy);
      let v = x < 23 ? 0.45 : x > 40 ? 0.1 : 0.24;
      if (r < 14 && r > 1.5) {
        const s = Math.sin(Math.atan2(dy, dx) * 2 + r * 0.55 - ph * 4);
        if (s > 0.72) v = 0.7;
        else if (s < -0.82) v = 0.02;
      }
      return y < 35 ? 0.65 : v;
    });
    for (let x = 20; x < 46; x += 3.5) dot(x + (t >> 2) % 3, 33.8, 1, 0);
  }, 1);
  P([[21, 58.2], [44, 58.2], [44, 61], [21, 61]], 0.55);
  L(22, 59, 42, 59, 0.6, 1);
  L(21.5, 36, 23, 52, 1.3, 1);
  dot(23.3, 55, 2, 0);
  L(43, 37, 42, 48, 0.8, 1);
  // 塩と胡椒の縁
  lay(() => {
    R(16, 27.6, 34, 4.6, 1);
    for (let x = 17; x < 49; x += 3) {
      E(x + 0.3, 29 + (x * 7) % 3, 0.55, 0.55, 0);
      E(x + 2, 30.7, 0.45, 0.45, 0.3);
    }
  });
  // 杯に透ける茎
  L(36, 34, 34, 51, 2.2, 0.55);
  L(35.4, 35, 33.6, 49, 0.6, 0.95);
  // レモン
  lay(() => {
    E(17, 28, 7.2, 7.2, ball(17, 28, 7.2, 7.2, 0.2, 0.75));
    E(17, 28, 5.6, 5.6, 1);
    E(17, 28, 4.4, 4.4, 0.75);
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3;
      L(17 - Math.cos(a) * 4.4, 28 - Math.sin(a) * 4.4, 17 + Math.cos(a) * 4.4, 28 + Math.sin(a) * 4.4, 0.7, 1);
    }
    E(17, 28, 1.1, 1.1, 1);
  });
  if (t % 24 < 8) spark(46, 37, t % 24 < 4 ? 3 : 6);
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return bloody_mary_mono;
},
function(){
const boza_mono = (() => {
  // 雑穀の冬の飲み物ボザ　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  // 受け皿
  lay(() => {
    E(33, 56, 26, 5.4, ball(33, 56, 26, 5, 0.25, 0.95));
    ring(32.5, 55.2, 20, 3, 0.6, 0.1);
  });
  // 厚手の杯と取っ手
  lay(() => {
    ring(50.5, 42, 7, 7, 4.4, ball(50.5, 42, 9, 9, 0.2, 1));
  });
  lay(() => {
    P([[12, 33], [52, 33], [49, 52], [44, 57], [20, 57], [15, 52]], 0.9);
    P([[15, 36], [49, 36], [46, 51], [42, 54], [22, 54], [18, 51]], (x, y) => (x < 22 ? 0.95 : x > 42 ? 0.3 : x > 36 ? 0.5 : 0.82));
    for (let x = 22; x < 44; x += 6) L(x, 41, x + 1, 50, 1.6, x > 36 ? 0.15 : 0.45);
    L(16.5, 37, 19.5, 50, 1.4, 1);
    L(47, 38, 45, 48, 0.8, 1);
    L(18, 54.3, 46, 54.3, 0.6, 0);
  });
  lay(() => {
    E(32, 33, 21, 7, 1);
    E(32, 33, 18, 5, 0.86);
    E(35, 34, 13, 3, 0.96);
  });
  // 炒り豆とシナモンの粉
  for (const [x, y] of [[20, 32], [26, 35], [43, 31], [46, 35], [39, 36]]) {
    lay(() => {
      E(x, y, 2.6, 2.3, ball(x, y, 2.6, 2.3, 0, 0.65));
      L(x - 0.6, y - 1, x + 0.6, y + 1, 0.5, 0);
    }, 1.4);
    dot(x - 1, y - 1, 1, 0);
  }
  for (const [x, y] of [[24, 31], [30, 29], [36, 31], [41, 34], [31, 37], [22, 35], [34, 36], [47, 32], [27, 32]]) E(x, y, 0.55, 0.45, 0);
  // シナモン棒
  lay(() => {
    L(10, 57, 25, 60, 4.2, 0.35);
    L(10, 56, 24, 58.8, 0.9, 0.9);
    L(12, 58.4, 24, 60.8, 0.6, 0);
    E(10, 57, 2.1, 2.1, 0.75);
    ring(10, 57, 1.1, 1.1, 0.5, 0);
  });
  // 匙と糸を引く一すくい
  const up = t < 8 ? 0 : t < 26 ? (t - 8) / 18 : t < 40 ? 1 : 1 - (t - 39) / 9;
  const sx = 30 + 3 * up, sy = 33 - 17 * up;
  if (up > 0 && sy < 30) {
    const snap = t >= 31 && t < 40;
    const bottom = snap ? sy + 6 + (t - 31) : 33;
    lay(() => {
      const l = [], r = [];
      for (let y = sy + 2; y <= Math.min(bottom, 33.5); y += 1) {
        const k = (y - sy) / (33 - sy);
        const w = k > 0.85 ? 4.4 : k < 0.2 ? 3.2 : up > 0.8 ? 1.3 : 2.2;
        const cx = sx - 2 + Math.sin(k * 3 + ph * 2);
        l.push([cx - w / 2, y]);
        r.push([cx + w / 2, y]);
      }
      if (l.length > 1) P([...l, ...r.reverse()], 0.93);
    }, 1.4);
    if (snap) lay(() => E(sx - 2, Math.min(32, sy + 8 + (t - 31) * 2), 1.8, 2.2, 0.95), 1.4);
  }
  lay(() => {
    L(sx + 4, sy, 53, sy - 11, 3, 0.55);
    L(sx + 4, sy - 0.8, 52, sy - 11.4, 0.9, 1);
    E(sx, sy, 6.2, 3.7, ball(sx, sy, 6.2, 3.7, 0.2, 0.9));
    E(sx - 1, sy - 1, 4.6, 2.3, 0.95);
    dot(sx - 3, sy - 2, 1, 0);
  });
  // 冷気
  for (let i = 0; i < 2; i++) {
    const k = (t + i * 24) % 48;
    if (k < 30) {
      const x = 8 + i * 4 + Math.sin(k / 4), y = 28 - k / 2;
      streak(x, y, x + 1, y - 1.5);
    }
  }
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return boza_mono;
},
function(){
const kava_bowl_mono = (() => {
  // 椰子殻のカヴァ　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  const T = (t + 24) % 48;
  const grain = f => (x, y) => {
    const v = f(x, y);
    return Math.sin(y * 2.1 + Math.sin(x * 0.19) * 2.4) > 0.8 ? v * 0.45 : v;
  };
  for (const x of [14, 31, 48]) {
    lay(() => {
      P([[x, 49], [x + 8, 49], [x + 6, 62], [x + 2, 62]], cyl(x, 8, 0.08, 0.6));
    });
  }
  // 木鉢
  lay(() => {
    const bowl = grain(ball(34, 39, 28, 17, 0.1, 0.82));
    E(34, 39, 28, 17, (x, y) => (y < 38 ? null : bowl(x, y)));
    for (let x = 12; x < 57; x += 5) {
      PL([[x, 45], [x + 2.5, 48], [x + 5, 45]], 0.8, 0);
      dot(x + 2.5, 45.6, 1, 0);
    }
  });
  lay(() => {
    E(34, 38, 28, 9, ball(34, 38, 28, 9, 0.45, 1));
    E(34, 38, 24, 6.5, 0.08);
    E(34, 39, 23, 5.5, 0.6);
    E(31, 40, 15, 3, 0.74);
  });
  const ripple = (cx, cy, r) => {
    for (let i = 0; i < 56; i++) {
      const a = i * Math.PI / 28;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.3;
      const u = (x - 34) / 22, v = (y - 39) / 5;
      if (u * u + v * v > 1) continue;
      E(x, y, 0.55, 0.5, Math.sin(a) > 0 ? 1 : 0.05);
    }
  };
  if (T >= 22) {
    ripple(31, 40, (T - 22) * 0.8 + 2);
    if (T >= 30) ripple(31, 40, (T - 30) * 0.8 + 2);
  } else if (T < 8) ripple(31, 40, T + 8);
  // 椰子殻
  const up = T < 8 ? 0 : T < 20 ? (T - 8) / 12 : T < 36 ? 1 : 1 - (T - 35) / 13;
  const sx = 32 + 4 * up, sy = 39 - 22 * up;
  const tilt = T >= 22 && T < 36 ? 2 : 0;
  if (up < 0.2) {
    lay(() => {
      E(sx, 39, 11, 3.6, 0.3);
      E(sx, 39, 8.5, 2.1, 0.7);
      ring(sx, 39, 10, 3, 0.6, 1, 3.4, 5.6);
    });
  } else {
    lay(() => {
      const shell = [];
      for (let i = 0; i <= 16; i++) {
        const a = i * Math.PI / 16, c = Math.cos(a);
        shell.push([sx + c * 11.3, sy + Math.sin(a) * 10 - c * tilt]);
      }
      P(shell, (x, y, X, Y) => {
        const u = (x - sx) / 11;
        const v = u < -0.5 ? 0.6 : u < 0.3 ? 0.35 : 0.14;
        return ((X * 3 + Y * 5) % 13 === 0 || (X + Y * 2) % 17 === 0) ? 1 - Math.round(v) : v;
      });
      L(sx - 11, sy + tilt, sx + 11, sy - tilt, 2.4, 1);
      L(sx - 8, sy + tilt * 0.7, sx + 8, sy - tilt * 0.7, 1.6, 0.6);
    });
  }
  // 雫
  if (T >= 14 && T < 40) {
    for (let i = 0; i < 2; i++) {
      const k = (T + i * 5) % 10;
      const y = sy + (i ? 10.5 : 7) + k * k * 0.22;
      const x = i ? sx + 2 : sx - 10;
      if (y < 39) dot(x, y, 3);
      else { dot(x - 2, 38, 2); dot(x + 2, 38, 2); }
    }
  }
  if (T % 24 < 6) spark(9, 33, 4);
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return kava_bowl_mono;
},
function(){
const rural_station_summer_mono = (() => {
  // 夏空の無人駅　1bit 12fps 48コマ
  const S = 156, K = 2.23, O = 78 - 34 * K, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const BM = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const THR = BM.map(v => (v + 0.5) / 64);
  // 0=透明 1=黒 2=白
  const pool = [new Uint8Array(NN), new Uint8Array(NN), new Uint8Array(NN)];
  let g = pool[0], depth = 0;
  const post = [];
  const lo = [NN, NN, NN], hi = [0, 0, 0];
  const NEAR = [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1];

  // 塗り：数値は明るさ(0=黒,1=白)、関数は (x, y, X, Y) から明るさを返す
  function ink(X, Y, f) {
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    let v = f;
    if (typeof f === "function") {
      v = f((X + 0.5 - O) / K, (Y + 0.5 - O) / K, X, Y);
      if (v === null) return;
    }
    const i = Y * S + X;
    if (i < lo[depth]) lo[depth] = i;
    if (i > hi[depth]) hi[depth] = i;
    g[i] = v > THR[(Y & 7) * 8 + (X & 7)] ? 2 : 1;
  }
  function P(p, f) {
    const q = p.map(a => [O + a[0] * K, O + a[1] * K]);
    let y0 = S, y1 = 0;
    for (const a of q) { if (a[1] < y0) y0 = a[1]; if (a[1] > y1) y1 = a[1]; }
    for (let Y = Math.max(1, Math.floor(y0)); Y <= Math.min(S - 2, Math.ceil(y1)); Y++) {
      const c = Y + 0.513, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > c) !== (b[1] > c)) xs.push(a[0] + (c - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let X = Math.ceil(xs[k] - 0.5); X <= Math.floor(xs[k + 1] - 0.5); X++) ink(X, Y, f);
      }
    }
  }
  function R(x, y, w, h, f) { P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f); }
  function E(cx, cy, rx, ry, f) {
    const X0 = O + cx * K, Y0 = O + cy * K, a = rx * K, b = ry * K;
    if (a <= 0 || b <= 0) return;
    for (let Y = Math.ceil(Y0 - b - 0.5); Y <= Math.floor(Y0 + b - 0.5); Y++) {
      const n = (Y + 0.5 - Y0) / b, h = a * Math.sqrt(Math.max(0, 1 - n * n));
      for (let X = Math.ceil(X0 - h - 0.5); X <= Math.floor(X0 + h - 0.5); X++) ink(X, Y, f);
    }
  }
  // 太さ w の丸端の線
  function L(x0, y0, x1, y1, w, f) {
    const ax = O + x0 * K, ay = O + y0 * K, bx = O + x1 * K, by = O + y1 * K;
    const r = Math.max(0.6, w * K / 2), dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
    const lo = Math.floor(Math.min(ay, by) - r), hi = Math.ceil(Math.max(ay, by) + r);
    for (let Y = lo; Y <= hi; Y++) {
      for (let X = Math.floor(Math.min(ax, bx) - r); X <= Math.ceil(Math.max(ax, bx) + r); X++) {
        let t = ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / d2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = ax + dx * t - X - 0.5, ey = ay + dy * t - Y - 0.5;
        if (ex * ex + ey * ey <= r * r) ink(X, Y, f);
      }
    }
  }
  function PL(p, w, f) { for (let i = 0; i + 1 < p.length; i++) L(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], w, f); }
  // 楕円の弧
  function ring(cx, cy, rx, ry, w, f, a0 = 0, a1 = Math.PI * 2) {
    const n = Math.max(6, Math.ceil((a1 - a0) * Math.max(rx, ry) / 2));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, f);
      px = x; py = y;
    }
  }
  const discs = {};
  function disc(ow) {
    if (discs[ow]) return discs[ow];
    const o = [], r2 = ow * ow + 0.5, n = Math.ceil(ow);
    for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if ((dx || dy) && dx * dx + dy * dy <= r2) o.push(dy * S + dx);
    return (discs[ow] = o);
  }
  // 手前の部品を黒い輪郭つきで重ねる
  function lay(fn, ow = 2) {
    const base = g;
    const top = pool[++depth];
    lo[depth] = NN;
    hi[depth] = 0;
    g = top;
    fn();
    g = base;
    depth--;
    const d = ow ? disc(ow) : null;
    const a = lo[depth + 1], b = hi[depth + 1];
    if (a < lo[depth]) lo[depth] = a;
    if (b > hi[depth]) hi[depth] = b;
    for (let i = a; i <= b; i++) {
      if (!top[i]) continue;
      base[i] = top[i];
      if (ow && (!top[i - 1] || !top[i + 1] || !top[i - S] || !top[i + S])) {
        for (let k = 0; k < d.length; k++) {
          const j = i + d[k];
          if (!top[j] && base[j]) base[j] = 1;
        }
      }
    }
    if (b >= a) top.fill(0, a, b + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  const kept = [];
  function still(n, fn) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(2);
      depth--;
      for (let i = a; i <= b; i++) {
        if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
        for (let k = 0; k < d.length; k++) if (!buf[i + d[k]]) halo.push(i + d[k]);
      }
      c = kept[n] = { buf, halo, a, b };
    }
    for (let k = 0; k < c.halo.length; k++) if (g[c.halo[k]]) g[c.halo[k]] = 1;
    for (let i = c.a; i <= c.b; i++) if (c.buf[i]) g[i] = c.buf[i];
    if (c.a < lo[depth]) lo[depth] = c.a;
    if (c.b > hi[depth]) hi[depth] = c.b;
  }
  // 陰影
  const ball = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, (v + 0.55) / 1.45));
  };
  const cyl = (x, w, lo, hi) => px => hi + (lo - hi) * Math.min(1, Math.abs((px - x) / w - 0.32) / 0.6);
  const vg = (y0, y1, a, b) => (x, y) => a + (b - a) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const hg = (x0, x1, a, b) => x => a + (b - a) * Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));

  // 輪郭の後に描く光やしぶき（黒い縁で明るい背景でも見える）
  function dot(x, y, r = 1, halo = 1) { post.push([0, Math.round(O + x * K), Math.round(O + y * K), r, halo]); }
  function spark(x, y, r) { if (r >= 1) post.push([1, Math.round(O + x * K), Math.round(O + y * K), Math.round(r)]); }
  function streak(x0, y0, x1, y1, col = 1) {
    post.push([2, O + x0 * K, O + y0 * K, O + x1 * K, O + y1 * K, col]);
  }
  function set(X, Y, v) { if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1) g[Y * S + X] = v; }
  function flushPost() {
    for (const p of post) {
      if (p[0] === 0) {
        const [, X, Y, r, halo] = p, a = -(r >> 1), b = a + r - 1;
        if (halo) for (let j = a - 1; j <= b + 1; j++) for (let i = a - 1; i <= b + 1; i++) {
          if ((i < a || i > b) && (j < a || j > b)) continue;
          set(X + i, Y + j, 1);
        }
        for (let j = a; j <= b; j++) for (let i = a; i <= b; i++) set(X + i, Y + j, 2);
      } else if (p[0] === 1) {
        const [, X, Y, r] = p;
        for (let i = -r - 1; i <= r + 1; i++) {
          for (let k = -1; k <= 1; k++) { set(X + i, Y + k, 1); set(X + k, Y + i, 1); }
        }
        for (let i = -r; i <= r; i++) { set(X + i, Y, 2); set(X, Y + i, 2); }
        set(X - 1, Y - 1, 2); set(X + 1, Y - 1, 2); set(X - 1, Y + 1, 2); set(X + 1, Y + 1, 2);
      } else {
        const [, ax, ay, bx, by, col] = p;
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (const pass of [0, 1]) for (let k = 0; k <= n; k++) {
          const X = Math.round(ax + (bx - ax) * k / n), Y = Math.round(ay + (by - ay) * k / n);
          if (!pass) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) set(X + i, Y + j, col === 1 ? 2 : 1);
          else { set(X, Y, col); set(X + 1, Y, col); set(X, Y + 1, col); set(X + 1, Y + 1, col); }
        }
      }
    }
  }
  const mask = new Uint8Array(NN);
  function present() {
    mask.fill(0);
    for (let i = S; i < NN - S; i++) {
      if (!g[i] || (g[i - 1] && g[i + 1] && g[i - S] && g[i + S])) continue;
      for (let k = 0; k < 12; k++) {
        const d = NEAR[k];
        const j = i + d;
        if (j >= 0 && j < NN && !g[j]) mask[j] = 1;
      }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (mask[y * S + x]) g[y * S + x] = 1;
    flushPost();
    for (let i = 0; i < NN; i++) out[i] = g[i] === 2 ? WHITE : g[i] === 1 ? BLACK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const scene = (t, ph) => {
  // 夏空（上ほど濃い）
  still(0, () => lay(() => P([[5, 9], [8, 6], [60, 6], [63, 9], [63, 62], [5, 62]], vg(6, 36, 0.3, 0.85))));
  // 入道雲
  const sw = Math.sin(ph);
  lay(() => {
    for (const [x, y, r] of [[13, 31, 6 + sw * 0.6], [19, 24 - sw, 8 + sw], [27, 20 - sw * 1.5, 7 + sw * 1.2], [32, 27, 7 + sw], [23, 31, 9], [39, 32, 4.5 + sw * 0.5]]) {
      lay(() => E(x, y, r, r, ball(x, y, r, r, 0.45, 1.3)), 0);
    }
  }, 1.4);
  // 山と田
  still(1, () => {
  lay(() => P([[5, 36], [16, 31], [27, 37], [44, 32], [55, 36], [63, 32], [63, 42], [5, 42]], 0.22), 1.2);
  lay(() => P([[5, 39], [20, 35], [36, 40], [50, 37], [63, 40], [63, 43], [5, 43]], 0.45), 1);
  R(5, 41, 58, 8, (x, y, X, Y) => (X % 5 === 0 && Y % 4 < 2 ? 0 : 0.72));
  // 待合小屋
  lay(() => {
    R(38, 28, 19, 17, 0.6);
    for (let x = 40; x < 57; x += 3) L(x, 29, x, 45, 0.6, 0);
    R(42, 32, 11, 13, 0.05);
    R(43, 39, 9, 2, 0.95);
    R(44, 41, 1.2, 4, 0.95);
    R(50, 41, 1.2, 4, 0.95);
    R(43, 35, 9, 1.8, 0.75);
  });
  lay(() => {
    P([[34, 29], [40, 21], [57, 21], [62, 29]], 0.3);
    for (let x = 41; x < 58; x += 4) L(x, 22, x + (x - 48) * 0.3, 28, 0.8, 0.8);
    L(40, 21.6, 57, 21.6, 0.8, 1);
    L(35, 28.4, 61, 28.4, 0.8, 1);
  });
  // ホーム
  lay(() => {
    R(5, 45, 58, 4, 0.92);
    R(5, 45, 58, 1, 1);
    R(5, 48, 58, 3, 0.25);
    for (let x = 7; x < 62; x += 4) R(x, 46, 1.4, 1, 0.2);
  });
  });
  // 砂利と二本の線路
  lay(() => {
    R(5, 51, 58, 11, (x, y, X, Y) => ((X * 7 + Y * 13) % 23 < 2 ? 0.1 : 0.9));
    for (let x = 6; x < 60; x += 7) P([[x + 1, 52], [x + 4, 52], [x + 3, 61.5], [x - 1, 61.5]], 0.2);
    for (const y of [53.5, 58.5]) {
      const p = [];
      for (let x = 5; x <= 63; x += 2) p.push([Math.min(x, 62.5), y + (y < 55 ? 0.6 * Math.sin(x * 0.45 - ph * 5) : 0)]);
      PL(p, 2, 0);
      PL(p, 0.8, 1);
    }
  });
  // 陽炎
  for (let i = 0; i < 7; i++) {
    const k = (t + i * 7) % 24;
    const x = 9 + i * 8 + Math.sin(ph * 6 + k * 1.3), y = 52 - k * 0.4;
    streak(x, y, x + 1.6, y);
  }
  // ひまわり
  const sun = (x, y, r, bend) => {
    const hx = x + bend;
    lay(() => {
      L(x, 60, hx, y, 1.8, 0.15);
      E(x - 3, Math.min(y + 8, 59), 3.2, 2.1, 0.4);
      E(x + 4, Math.min(y + 11, 59), 3.2, 2.1, 0.3);
      L(x - 5, Math.min(y + 8, 59), x - 1, Math.min(y + 8, 59), 0.5, 1);
    });
    lay(() => {
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI * 2 / 9;
        lay(() => E(hx + Math.cos(a) * r, y + Math.sin(a) * r, 1.8, 1.8, 1), 1);
      }
      lay(() => {
        E(hx, y, r - 0.5, r - 0.5, (px, py, X, Y) => (X % 3 === 0 && Y % 3 === 0 ? 1 : 0));
      }, 1);
    }, 1.4);
  };
  const b = Math.sin(ph * 2);
  sun(12, 43, 4.2, b);
  sun(21, 50, 3.2, -b);
  sun(56, 47, 3.7, b);
  };

  return function(frame = 0) {
    pool[0].fill(0);
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    return present();
  };
})();
return rural_station_summer_mono;
}
]);
