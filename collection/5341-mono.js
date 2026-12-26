window.pixelBatch("5341-mono",[
function(){
const ice_palace_hall_mono = (() => {
  // 氷の宮殿の大広間　1bit 12fps 48コマ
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
  // 丸天井の広間
  still(0, () => {
  lay(() => {
    P([[5, 62], [5, 24], [11, 14], [21, 8], [34, 5], [47, 8], [57, 14], [63, 24], [63, 62]], vg(5, 40, 0.12, 0.3));
    E(34, 27, 14, 17, 0.4);
    E(34, 28, 10, 14, 0.55);
    ring(34, 27, 14, 17, 0.6, 0.85, Math.PI, Math.PI * 2);
  });
  // 鏡のような床
  lay(() => {
    R(5, 44, 58, 18, vg(44, 62, 0.55, 0.85));
    for (let k = -5; k <= 5; k++) L(34 + k * 2, 44, Math.max(5, Math.min(63, 34 + k * 10)), 61.5, 0.5, 0.15);
    for (const y of [47, 52, 59]) L(5, y, 63, y, 0.5, 0.15);
  }, 1);
  // 氷の玉座
  lay(() => {
    P([[27, 36], [27, 24], [30, 27], [31, 19], [34, 14], [37, 19], [38, 27], [41, 24], [41, 36]], 0.95);
    P([[34, 16], [37, 21], [37, 34], [34, 34]], 0.7);
    R(29, 34, 11, 3, 1);
    R(27, 31, 3, 7, 1);
    R(39, 31, 3, 7, 0.65);
    P([[34, 20], [36, 23], [34, 26], [32, 23]], 0.05);
  }, 1.4);
  // 階段と敷物
  for (let i = 0; i < 4; i++) {
    lay(() => {
      const w = 18 + i * 6, y = 38 + i * 4;
      R(34 - w / 2, y, w + 1, 2, 1);
      R(34 - w / 2, y + 2, w + 1, 2, 0.6);
      R(31, y, 7, 2, 0.3);
      R(31, y + 2, 7, 2, 0.1);
      L(31, y, 31, y + 3.5, 0.5, 1);
      L(38, y, 38, y + 3.5, 0.5, 1);
    }, 1.4);
  }
  });
  dot(33.5, 22.5, 1, 0);
  // 氷柱の列
  const lit = Math.floor(t / 8) % 6;
  const pillar = (x, top, bottom, w, idx) => {
    const on = lit === idx;
    lay(() => {
      R(x, top, w, bottom - top, on ? cyl(x, w, 0.85, 1.3) : cyl(x, w, 0.25, 0.85));
      R(x - 1, top, w + 2, 3, on ? 1 : 0.85);
      R(x - 1, bottom - 3, w + 2, 3, on ? 1 : 0.65);
      L(x + w * 0.65, top + 5, x + w * 0.65, bottom - 6, 0.6, on ? 0.55 : 1);
    }, 1.6);
    if (on) spark(x + w / 2, top + 6 + (t % 8) * 3, 6);
  };
  pillar(22, 17, 42, 4, 2);
  pillar(43, 17, 42, 4, 3);
  pillar(14, 14, 50, 6, 1);
  pillar(49, 14, 50, 6, 4);
  pillar(6, 18, 60, 7, 0);
  pillar(55, 18, 60, 7, 5);
  // つらら
  for (const [x, y, h] of [[17, 10, 5], [25, 7, 7], [29, 6, 4], [40, 6, 6], [46, 8, 4], [52, 11, 6]]) {
    lay(() => P([[x - 1.3, y], [x + 3.3, y], [x + 1, y + h + 0.5]], 0.95), 1.2);
  }
  // 粉雪
  for (let i = 0; i < 18; i++) {
    const x = 8 + (i * 23) % 53, y = 9 + ((i * 17) % 48 + t) % 48;
    const sx = x + Math.sin(ph * 2 + i);
    if ((i + (t >> 2)) % 7 === 0) spark(sx, y, 3);
    else dot(sx, y, i % 3 ? 2 : 1);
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
return ice_palace_hall_mono;
},
function(){
const spaceport_dawn_mono = (() => {
  // 宇宙港の発着台　1bit 12fps 48コマ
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
  function still(n, fn, ow = 2) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(ow);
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
  // 朝焼けの空（上は濃く地平は明るい）
  still(0, () => {
    P([[5, 9], [8, 6], [60, 6], [63, 9], [63, 62], [5, 62]], vg(6, 46, 0.08, 0.92));
    E(45, 46, 8, 8, 1);
    ring(45, 46, 10, 10, 0.5, 1, Math.PI * 1.05, Math.PI * 1.95);
    for (const [x, y, w] of [[7, 27, 14], [44, 33, 17], [10, 36, 9]]) {
      R(x, y, w, 2, 1);
      R(x + 3, y - 1, w - 7, 1.2, 1);
    }
  });
  for (const [x, y] of [[10, 10], [20, 13], [47, 9], [57, 15], [31, 8]]) dot(x, y, (x + (t >> 2)) % 5 ? 1 : 3, 0);
  // 遠景の山（各コマの星は後から重ねる）
  still(1, () => P([[5, 45], [13, 40], [22, 45], [33, 42], [42, 46], [55, 41], [63, 44], [63, 50], [5, 50]], 0.22), 1.2);
  // 地面と滑走路
  still(2, () => {
    R(5, 47, 58, 15, 0.3);
    L(5, 47.4, 63, 47.4, 0.7, 1);
    P([[30, 48], [40, 48], [56, 62], [14, 62]], 0.04);
    L(30, 48, 14, 62, 0.6, 0.8);
    L(40, 48, 56, 62, 0.6, 0.8);
  }, 1.4);
  for (let i = 0; i < 6; i++) {
    const k = ((i * 8 + t) % 48) / 48;
    const y = 49 + k * 12;
    const r = k > 0.5 ? 3 : 2;
    dot(30 - 15 * k, y, r);
    dot(40 + 15 * k, y, r);
    R(34.5, y, 1.2, k > 0.5 ? 2.6 : 1.2, 1);
  }
  // 発射塔
  const tower = (n, x, top, w) => {
    still(n, () => {
      R(x, top, 2, 50 - top, 0.1);
      R(x + w, top, 2, 50 - top, 0.1);
      for (let y = top; y < 46; y += 5) {
        L(x + 2, y, x + w, y + 4, 0.9, 0.05);
        L(x + w, y, x + 2, y + 4, 0.9, 0.05);
        L(x, y + 0.4, x + w + 2, y + 0.4, 1, 0.05);
      }
      R(x + (w >> 1), top - 5, 2, 5, 0.05);
      L(x + 0.6, top, x + 0.6, 48, 0.6, 1);
    }, 1.2);
    if (t % 12 < 6) spark(x + (w >> 1) + 1, top - 6, 3);
    else dot(x + (w >> 1) + 1, top - 6, 2);
  };
  tower(3, 10, 23, 7);
  tower(4, 52, 27, 6);
  // 管制ドーム
  still(5, () => {
    E(23, 49, 6, 5, ball(23, 49, 6, 5, 0.25, 1));
    R(16, 49, 15, 4, 0.2);
    L(16, 49.4, 31, 49.4, 0.7, 1);
    for (let x = 18; x < 30; x += 3) R(x, 50.6, 1.4, 1.4, 1);
  });
  // 上昇する船と白煙
  const ry = 39 - t * 0.55;
  lay(() => {
    for (let i = 8; i >= 0; i--) {
      const y = ry + 9 + i * 4;
      if (y > 47) continue;
      const r = 1.5 + i * 0.5, x = 32.5 + Math.sin(i * 2.3 + t * 0.2) * 1.2;
      lay(() => E(x, y, r, r, ball(x, y, r, r, 0.65, 1.2)), 0);
    }
    if (t < 26) {
      E(27, 47, 4 + t * 0.1, 2.5, 0.95);
      E(38, 47, 4 + t * 0.12, 2.5, 0.95);
    }
  }, 1.2);
  if (t <= 40 || t % 2 === 0) {
    const y = Math.max(12, ry);
    lay(() => {
      R(30, y - 3, 5, 9, cyl(30, 5, 0.45, 1.2));
      P([[30, y - 3], [35, y - 3], [32.5, y - 8.5]], 0.2);
      P([[30.2, y + 1], [26.5, y + 7.5], [30.2, y + 6]], 0.15);
      P([[34.8, y + 1], [38.5, y + 7.5], [34.8, y + 6]], 0.15);
      E(32.5, y, 1.2, 1.2, 0);
    }, 1.8);
    dot(32.5, y + 7.4, 4);
    dot(32.5, y + 9.4, t % 2 ? 3 : 2);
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
return spaceport_dawn_mono;
},
function(){
const science_room_mono = (() => {
  // 放課後の理科室　1bit 12fps 48コマ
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
  function still(n, fn, ow = 2) {
    let c = kept[n];
    if (!c) {
      const base = g, buf = new Uint8Array(NN);
      lo[++depth] = NN;
      hi[depth] = 0;
      g = buf;
      fn();
      g = base;
      const a = lo[depth], b = hi[depth], halo = [], d = disc(ow);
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
  // 壁と板張りの床
  still(0, () => {
    R(5, 6, 58, 56, 0.55);
    R(5, 6, 58, 2, 0.8);
    R(5, 44, 58, 18, 0.35);
    for (let y = 48; y < 61; y += 4) {
      L(5, y, 63, y, 0.5, 0.05);
      for (let x = 9 + (y % 8 ? 7 : 0); x < 62; x += 15) L(x, y, x, Math.min(y + 4, 61.5), 0.5, 0.05);
    }
  });
  // 夕日の窓
  still(1, () => {
    R(11, 10, 31, 27, 0.15);
    R(13, 12, 27, 23, vg(12, 30, 0.45, 1));
    E(27, 27, 6, 6, 1);
    ring(27, 27, 7.6, 7.6, 0.5, 1, Math.PI, Math.PI * 2);
    P([[13, 32], [19, 28], [24, 31], [32, 29], [40, 32], [40, 35], [13, 35]], 0.08);
    R(26, 12, 2, 23, 0.1);
    R(13, 22.5, 27, 2, 0.1);
    R(11, 35, 31, 2, 0.9);
  });
  // ふくらむカーテン
  const bulge = (1 + Math.sin(ph * 2)) / 2;
  lay(() => {
    const p = [[8, 9]];
    for (let y = 9; y <= 40; y += 1.5) {
      const k = Math.sin((y - 9) / 31 * Math.PI * 0.85);
      p.push([15 + k * (3 + 9 * bulge) + Math.sin(y * 0.3 - ph * 4) * (y - 9) / 20, y]);
    }
    p.push([8, 40]);
    P(p, (x, y) => {
      const right = 15 + Math.sin((y - 9) / 31 * Math.PI * 0.85) * (3 + 9 * bulge);
      const fold = Math.sin((x - 8) / (right - 8) * 9 + (y > 20 ? 0.5 : 0));
      return fold > 0.4 ? 1 : fold < -0.5 ? 0.6 : 0.88;
    });
    L(7, 8.5, 45, 8.5, 1.8, 0.1);
  }, 1.6);
  // 人体模型の影
  still(2, () => {
    E(52, 18, 5.5, 6, 0.04);
    R(50.5, 23, 3.5, 4, 0.04);
    P([[44, 26], [60, 26], [58, 30], [56, 41], [48, 41], [46, 30]], 0.04);
    L(45, 27, 43, 39, 2, 0.04);
    L(59, 27, 61, 39, 2, 0.04);
    R(51, 41, 3, 5, 0.04);
    for (let y = 29; y < 39; y += 3) {
      L(48, y + 0.5, 51, y, 0.6, 0.85);
      L(53.5, y, 56.5, y + 0.5, 0.6, 0.85);
    }
    L(52.3, 27, 52.3, 40, 0.6, 0.85);
    ring(52, 18, 4.4, 4.9, 0.6, 0.8, -1.4, 0.9);
  }, 1.6);
  // 黒い実験机
  still(3, () => {
    P([[8, 41], [61, 41], [63, 47], [5, 47]], 0.18);
    R(5, 47, 58, 4, 0);
    L(9, 42, 59, 42, 0.7, 1);
    L(6, 47.3, 62, 47.3, 0.6, 0.85);
  });
  still(4, () => {
    R(9, 51, 4, 11, 0.05);
    R(55, 51, 4, 11, 0.05);
    R(14, 51, 40, 6, 0.55);
    R(16, 53, 16, 2, 0.85);
    R(36, 53, 16, 2, 0.85);
    R(23, 53.6, 2, 0.9, 0);
    R(43, 53.6, 2, 0.9, 0);
  });
  // フラスコ
  const flask = (n, cx, base, v, off) => {
    still(n, () => {
      R(cx - 2, base - 15, 5, 7, 1);
      P([[cx - 2, base - 9], [cx + 3, base - 9], [cx + 8, base + 1], [cx - 7, base + 1]], 1);
      R(cx - 3, base - 16.4, 7, 2, 1);
      P([[cx - 3.6, base - 5], [cx + 4.6, base - 5], [cx + 7, base], [cx - 6, base]], v);
      L(cx - 3.4, base - 5, cx + 4.4, base - 5, 0.6, 0);
      L(cx - 2, base - 8, cx - 4.6, base - 3, 0.8, 1);
    }, 1.8);
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 8 + off) % 24;
      const y = base - 2 - k * 0.8;
      if (y > base - 6) dot(cx - 1 + i * 2, y, 2, 0);
      else dot(cx + Math.sin(k * 0.7 + i), y - 8 > 9 ? y - 6 : y, 2);
    }
    if ((t + off) % 24 > 18) {
      dot(cx - 2, base - 6.4, 2);
      dot(cx + 3, base - 7.4, 2);
    }
  };
  flask(5, 24, 44, 0.25, 0);
  still(6, () => {
    R(33, 33, 7, 12, 1);
    R(34, 38, 5, 6, 0.5);
    R(32, 32, 9, 2, 1);
  }, 1.8);
  L(35, 34.5, 35, 37, 0.6, 0.2);
  flask(7, 48, 44, 0.45, 11);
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
return science_room_mono;
},
function(){
const pillar_peaks_mono = (() => {
  // 雲に浮かぶ石柱峰　1bit 12fps 48コマ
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
  const pillar = (cx, top, w, far) => {
    const jit = y => Math.sin(y * 0.55 + cx) * 1.2 + Math.sin(y * 1.3 + cx * 2) * 0.6;
    lay(() => {
      const l = [], r = [];
      for (let y = top; y <= 56; y += 1.5) {
        const half = w / 2 + (y - top) * 0.06;
        l.push([cx - half + jit(y), y]);
        r.push([cx + half + jit(y), y]);
      }
      P([...l, ...r.reverse()], (x, y, X, Y) => {
        const u = (x - cx - jit(y)) / (w + (y - top) * 0.12) + 0.5;
        if (far) return u < 0.4 ? 0.85 : 0.6;
        let v = u < 0.2 ? 1 : u < 0.45 ? 0.82 : u < 0.75 ? 0.45 : 0.2;
        if ((y + cx) % 7 < 0.9 && u > 0.2) v = 0.08;
        if (u > 0.3 && Math.sin(x * 2.3 + Math.sin(y * 0.4) * 2) > 0.9) v = 0.05;
        return v;
      });
    }, far ? 1.2 : 2);
    const pine = (x, y, s) => lay(() => {
      E(x, y, s, s * 0.48, far ? 0.4 : ball(x, y, s, s * 0.48, -0.1, 0.35));
      E(x + 1, y - s * 0.55, s * 0.65, s * 0.42, far ? 0.5 : ball(x + 1, y - s * 0.55, s * 0.65, s * 0.42, -0.05, 0.45));
      L(x, y + 1, x - 1, y + 3.4, 0.9, 0);
      if (!far) for (let i = -2; i <= 2; i++) L(x + i * s * 0.32, y + 0.4, x + i * s * 0.42, y - 1.2, 0.45, 0.9);
    }, far ? 1.2 : 1.8);
    pine(cx - 1, top, w * 0.72);
    pine(cx + w * 0.35, top - 3, w * 0.52);
    if (!far) pine(cx - w * 0.45, top + 12, w * 0.28 + 1);
  };
  still(0, () => {
  pillar(17, 25, 7, true);
  pillar(55, 29, 7, true);
  pillar(45, 20, 9, false);
  pillar(28, 15, 11, false);
  pillar(11, 37, 7, false);
  pillar(57, 43, 6, false);
  });
  // 流れる雲
  const cloud = (cx, cy, s) => {
    for (const [x, y, rx, ry] of [[cx - s, cy + 1, s * 0.8, s * 0.45], [cx + s, cy + 1, s * 0.8, s * 0.45], [cx, cy - 1, s, s * 0.65]]) {
      lay(() => E(x, y, rx, ry, ball(x, y, rx, ry, 0.42, 1.3)), 0);
    }
  };
  lay(() => cloud(34 + 14 * Math.sin(ph), 40, 6), 1.6);
  lay(() => {
    for (let i = 0; i < 4; i++) cloud(18 + i * 10.6 + 2 * Math.sin(ph + i * 1.7), 53 + (i % 2) * 2, 6);
    R(12, 54, 45, 5, 0.95);
    R(14, 58, 41, 2, 0.75);
  }, 1.6);
  lay(() => cloud(16 - 3 * Math.sin(ph), 56, 5), 1.6);
  lay(() => cloud(45 + 5 * Math.sin(ph + 2), 56, 6), 1.6);
  for (let i = 0; i < 2; i++) {
    const x = 6 + (((2 + i * 26 + t * 52 / 48) % 52) + 52) % 52, y = 8 + i * 20;
    const f = (t + i * 3) % 8 < 4 ? 1.4 : -0.2;
    streak(x - 2.6, y - f, x, y, 1);
    streak(x, y, x + 2.6, y - f, 1);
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
return pillar_peaks_mono;
},
function(){
const alluvial_fan_mono = (() => {
  // 山裾の扇状地　1bit 12fps 48コマ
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

  const paths = [
    [[34, 15], [33, 20], [34, 26], [33, 33], [30, 39], [28, 47], [23, 54], [20, 59]],
    [[33, 33], [37, 39], [36, 46], [39, 53], [38, 61]],
    [[37, 39], [43, 45], [47, 51], [53, 55]],
    [[30, 39], [23, 43], [18, 49], [12, 51]]
  ];
  // 地形は動かないので初回だけ描く
  const terrain = () => {
  const rim = x => 54 + 7 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 29) * ((x - 34) / 29)));
  // 土台の厚み（地層）
  lay(() => {
    const p = [[5, 33], [16, 26], [52, 26], [63, 33]];
    for (let x = 63; x >= 5; x -= 2) p.push([x, rim(x)]);
    p.push([5, rim(5)]);
    P(p, (x, y) => (y > rim(x) - 2.2 ? (y > rim(x) - 1 ? 0.1 : 0.55) : 0.3));
  });
  // 扇形の畑
  const ax = 34, ay = 25;
  lay(() => {
    const p = [[ax, ay]];
    for (let a = -0.98; a <= 0.981; a += 0.098) {
      let r = 37;
      while (r > 5 && ay + Math.cos(a) * r > rim(ax + Math.sin(a) * r) - 2.2) r -= 0.5;
      p.push([ax + Math.sin(a) * r, ay + Math.cos(a) * r]);
    }
    P(p, (x, y, X, Y) => {
      const dx = x - ax, dy = y - ay, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dx, dy);
      if (r < 7) return 0.9;
      const band = Math.floor(r / 6), q = (a + 1) / 0.33 + (band % 2) * 0.5, sec = Math.floor(q);
      const kind = (band * 3 + sec * 5) % 7;
      if (r % 6 < 0.8 || Math.abs(q - sec) * r < 2.2) return 0.05;
      if (kind === 0) return 0.95;
      if (kind === 1) return Y % 4 === 0 ? 0.1 : 0.85;
      if (kind === 2) return 0.45;
      if (kind === 3) return (X + Y) % 5 === 0 ? 0.1 : 0.95;
      if (kind === 4) return X % 4 === 0 && Y % 4 < 2 ? 0 : 0.7;
      if (kind === 5) return (X - Y + 160) % 5 === 0 ? 1 : 0.35;
      return 0.6;
    });
  }, 1.4);
  // 山と谷口
  lay(() => {
    P([[5, 34], [6, 22], [15, 6], [21, 15], [25, 12], [33, 28], [26, 29], [14, 36]], 0.4);
    P([[15, 6], [21, 15], [25, 12], [33, 28], [26, 28], [20, 20]], 0.14);
    P([[15, 6], [9, 17], [13, 16], [15, 18], [18, 13]], 1);
    L(10, 22, 7, 31, 1, 0.9);
    L(16, 21, 13, 32, 1.2, 0.05);
  });
  lay(() => {
    P([[63, 34], [62, 21], [52, 8], [46, 17], [42, 13], [35, 28], [43, 29], [55, 36]], 0.4);
    P([[52, 8], [62, 21], [63, 34], [55, 34], [55, 20]], 0.14);
    P([[52, 8], [46, 17], [42, 13], [38, 22], [45, 20], [48, 22], [52, 16]], 0.95);
    L(46, 22, 49, 31, 1, 0.05);
  });
  // 川（枝分かれと下る光）
  lay(() => {
    paths.forEach((p, n) => PL(p, n === 0 ? 2.4 : 1.7, 0.72));
  }, 1.2);
  };
  // 家と木も一度だけ描き、川の上に重ねる画素を覚える
  const houses = () => {
  for (const [x, y] of [[21, 38], [46, 40], [44, 56]]) {
    lay(() => {
      R(x, y, 5, 3.4, 1);
      P([[x - 1.2, y + 0.3], [x + 2.5, y - 3.2], [x + 6.2, y + 0.3]], 0.1);
      R(x + 2, y + 1, 1.3, 2.4, 0);
    }, 1.6);
  }
  for (const [x, y] of [[50, 45], [53, 46], [15, 43], [27, 55], [30, 56]]) {
    lay(() => E(x, y, 2.2, 2.2, ball(x, y, 2.2, 2.2, 0, 0.7)), 1.4);
  }
  };
  let ground = null;
  const over = [];
  function bake() {
    terrain();
    ground = g.slice();
    // 3 は「未変更」の目印
    for (let i = 0; i < NN; i++) if (g[i]) g[i] = 3;
    houses();
    for (let i = 0; i < NN; i++) if (g[i] && g[i] !== 3) over.push(i, g[i]);
  }

  const scene = t => {
  if (!ground) bake();
  g.set(ground);
  paths.forEach((p, n) => {
    let dist = n === 0 ? 0 : n === 1 ? 18 : 24;
    for (let i = 0; i < p.length - 1; i++) {
      const [x0, y0] = p[i], [x1, y1] = p[i + 1];
      const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k < len; k++) {
        const flow = ((dist - t) % 12 + 12) % 12;
        if (flow < 6) {
          const x = x0 + (x1 - x0) * k / len, y = y0 + (y1 - y0) * k / len;
          const nx = x0 + (x1 - x0) * (k + 1) / len, ny = y0 + (y1 - y0) * (k + 1) / len;
          L(x, y, nx, ny, flow < 3 ? (n === 0 ? 1.8 : 1.3) : 0.7, flow < 3 ? 1 : 0.1);
        }
        dist++;
      }
    }
  });
  for (let i = 0; i < over.length; i += 2) g[over[i]] = over[i + 1];
  if (t % 16 < 8) spark(33, 17, t % 16 < 4 ? 3 : 6);
  };

  return function(frame = 0) {
    g = pool[0];
    depth = 0;
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t);
    return present();
  };
})();
return alluvial_fan_mono;
},
function(){
const saw_blade_floor_mono = (() => {
  // 丸のこが走る罠床　1bit 12fps 48コマ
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
  const pos = p => 34 + 13 * Math.sin(p * Math.PI / 24);
  const back = t >= 12 && t < 36;
  const bx = pos(t), gy = 43;
  // 石床
  lay(() => {
    P([[11, 29], [57, 29], [63, 52], [5, 52]], (x, y, X, Y) => ((X * 11 + Y * 7) % 23 < 2 ? 0.15 : 0.55));
    R(5, 52, 58, 10, (x, y, X, Y) => ((X * 7 + Y * 13) % 19 < 2 ? 0.1 : 0.45));
    L(5, 52.4, 63, 52.4, 0.9, 1);
    R(5, 60.4, 58, 1.6, 0.1);
    L(12, 30, 57, 30, 0.6, 1);
    L(23, 30, 20, 51.5, 0.7, 0.05);
    L(45, 30, 48, 51.5, 0.7, 0.05);
    L(9, 36, 59, 36, 0.7, 0.05);
    for (let x = 14; x < 62; x += 16) {
      L(x, 52.5, x, 56.5, 0.7, 0);
      L(x - 8, 56.5, x - 8, 60, 0.7, 0);
    }
    L(5, 56.5, 63, 56.5, 0.7, 0);
  });
  // 溝と残熱
  lay(() => {
    R(8, gy - 1, 53, 5, 0);
    L(9, gy + 4.6, 60, gy + 4.6, 0.7, 1);
  }, 1);
  for (let x = 9; x <= 59; x++) {
    let age = 99;
    for (let k = 0; k < 20; k++) {
      if (Math.abs(pos(t - k) - x) < 2.5) { age = k; break; }
    }
    if (age < 16) {
      const v = age < 3 ? 1 : age < 6 ? 0.8 : age < 11 ? 0.5 : 0.25;
      R(x, gy, 1, 3, v);
    }
  }
  // 回転刃
  const spin = t * Math.PI / 12 * (back ? -1 : 1);
  lay(() => {
    const teeth = [];
    for (let i = 0; i < 12; i++) {
      for (const [f, r] of [[0, 12.5], [0.93, 16], [0.97, 12.5]]) {
        const a = (i + f) * Math.PI / 6 + spin;
        if (Math.sin(a) <= 0) teeth.push([bx + Math.cos(a) * r, gy + Math.sin(a) * r]);
        else teeth.push([bx + Math.cos(a) * r, gy]);
      }
    }
    P(teeth, (x, y) => {
      const dx = x - bx, dy = y - gy, r = Math.sqrt(dx * dx + dy * dy);
      if (r > 12) return 0.95;
      const light = -(dx + dy) / (r + 1);
      return light > 0.8 ? 1 : light > 0.2 ? 0.85 : light > -0.5 ? 0.6 : 0.35;
    });
    ring(bx, gy, 9, 9, 0.7, 0.05, Math.PI, Math.PI * 2);
    for (let i = 0; i < 6; i++) {
      const a = spin + i * Math.PI / 3;
      if (Math.sin(a) < -0.1) E(bx + Math.cos(a) * 7, gy + Math.sin(a) * 7, 1.1, 1.1, 0);
    }
    E(bx, gy, 5, 5, (x, y) => (y > gy ? null : ball(bx, gy, 5, 5, 0.1, 0.55)(x, y)));
    E(bx, gy, 1.8, 1.8, (x, y) => (y > gy ? null : 0));
  });
  L(bx - 15, gy + 1.5, bx + 15, gy + 1.5, 0.8, 1);
  R(bx - 14, gy + 2.2, 28, 1.2, 0);
  // 火花
  const dir = back ? 1 : -1;
  for (let i = 0; i < 9; i++) {
    const k = (t * 2 + i * 5) % 11;
    const x = bx + dir * (13 + k * (0.6 + (i % 3) * 0.3));
    const y = gy - 1 - k * (1 + (i % 4) * 0.45) + k * k * 0.12;
    if (x < 6 || x > 61) continue;
    if (k < 6) streak(x, y, x - dir * 1.4, y + 1.2);
    else dot(x, y, 2);
  }
  spark(Math.max(8, Math.min(59, bx + dir * 14)), gy - 1, 3 + (t % 2) * 2);
  if (t % 3 === 0) spark(Math.max(8, Math.min(59, bx - dir * 14)), gy, 4);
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
return saw_blade_floor_mono;
},
function(){
const star_road_mono = (() => {
  // 星屑でできた光の道　1bit 12fps 48コマ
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
  const center = k => 34 + Math.sin(k * 4.4) * (15 - 9 * k);
  const half = k => 24 - 20 * k;
  const ypos = k => 57 - 49 * k;
  // 帯状の足場（暗い宙色に流れる縁）
  lay(() => {
    const l = [], r = [];
    for (let y = 8; y <= 61; y += 1.5) {
      const k = Math.max(0, Math.min(1, (57 - y) / 49));
      l.push([Math.max(5, center(k) - half(k)), y]);
      r.push([Math.min(63, center(k) + half(k)), y]);
    }
    P([...l, ...r.slice().reverse()], (x, y) => {
      if (y > 58.5) return 0.45;
      const k = Math.max(0, Math.min(1, (57 - y) / 49));
      const d = Math.sin((x - center(k)) * 0.35 + y * 0.22) + Math.sin(y * 0.31 - (x - center(k)) * 0.2);
      return d > 1.1 ? 0.35 : d < -1.2 ? 0 : y < 22 ? 0.22 : 0.1;
    });
    for (const side of [l, r]) {
      for (let i = 0; i + 1 < side.length; i++) {
        const on = (side[i][1] + t) % 8 < 4;
        L(side[i][0], side[i][1], side[i + 1][0], side[i + 1][1], side[i][1] > 30 ? 1.8 : 1.1, on ? 1 : 0.45);
      }
    }
  });
  // 敷き詰めた星（手前から奥へ順に灯る）
  const front = (t % 24) / 24 * 12;
  for (let i = 0; i < 12; i++) {
    const k = i / 12 + 0.03;
    const c = center(k), h = half(k), y = ypos(k) - 1;
    const off = [-0.45, 0.4, -0.05, 0.55, -0.55, 0.15][i % 6];
    const on = ((front - i + 12) % 12) < 3;
    const main = i % 2 ? 0.6 : 0.85;
    const size = i < 3 ? 4 : i < 6 ? 3 : i < 9 ? 2 : 1;
    const x = c + h * off;
    const star = (sx, sy, s) => {
      if (s >= 2) {
        const p = [];
        for (let j = 0; j < 10; j++) {
          const a = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? s * 0.65 : s + 1.4;
          p.push([sx + Math.cos(a) * rr, sy + Math.sin(a) * rr]);
        }
        lay(() => {
          P(p, on ? 1 : main);
          E(sx, sy, s * 0.35, s * 0.35, 1);
        }, 1.2);
      } else {
        dot(sx, sy, on ? 4 : 2);
      }
    };
    star(x, y, size);
    const x2 = c - h * off * 1.3;
    if (i < 9) star(x2, y - (i < 4 ? 4 : 2), Math.max(1, size - 2));
    dot(c + h * 0.65 * Math.sin(i * 3), y + 2, 1, 0);
    dot(c - h * 0.7 * Math.cos(i * 5), y - 2, 2, 0);
    if (on && i < 9) spark(x, y, (size + 3 - Math.floor((front - i + 12) % 12)) * 2);
  }
  // まわりの瞬き
  for (const [x, y, s] of [[10, 10, 0], [57, 13, 8], [8, 29, 16], [60, 33, 4], [52, 6, 12], [6, 46, 20], [20, 7, 6]]) {
    const k = (t + s) % 24;
    spark(x, y, k < 4 ? 4 : k < 8 ? 6 : 3);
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
return star_road_mono;
},
function(){
const morse_lamp_mono = (() => {
  // 発光信号灯　1bit 12fps 48コマ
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
  // 短・短・短・長・長の信号
  const signal = [[2, 4], [7, 9], [12, 14], [18, 27], [31, 40]];
  const open = signal.some(([a, b]) => t >= a && t < b);
  // 三脚
  lay(() => {
    L(23, 45, 10, 61, 3, 0.55);
    L(23, 45, 36, 61, 3, 0.25);
    L(23, 45, 23, 59, 3, 0.75);
    L(22, 45, 9, 60, 0.8, 1);
    R(8, 60, 5, 2, 0.05);
    R(34, 60, 5, 2, 0.05);
    R(21, 58, 5, 2, 0.05);
  });
  lay(() => {
    R(20, 41, 7, 7, cyl(20, 7, 0.2, 1));
    R(17, 39, 13, 3, 0.4);
    L(17.5, 39.5, 29.5, 39.5, 0.7, 1);
  });
  // 灯の胴
  lay(() => {
    E(14, 24, 7, 13, ball(14, 24, 7, 13, 0.1, 0.7));
    R(14, 9, 16, 31, vg(9, 39, 0.95, 0.12));
    R(18, 9, 2, 31, 0.1);
    R(12, 16, 3, 16, 0.08);
    R(17, 6, 8, 3, 0.4);
    L(17.5, 6.6, 24.5, 6.6, 0.7, 1);
  });
  lay(() => {
    E(31, 24, 11, 16, ball(31, 24, 11, 16, 0.2, 1));
    E(31, 24, 8.5, 13.5, 0.05);
    E(31, 24, 7.5, 12.5, open ? 0.9 : 0.14);
  });
  if (open) E(30, 23, 5, 9, 1);
  // 横しまのシャッター羽
  for (let y = 14; y <= 34; y += 4) {
    const k = (y - 24) / 13;
    const w = 7.5 * Math.sqrt(Math.max(0, 1 - k * k));
    if (open) {
      L(31 - w, y, 31 + w, y, 0.6, 0.15);
    } else {
      R(31 - w, y - 1.4, w * 2, 2.8, vg(y - 1.4, y + 1.4, 1, 0.3));
      L(31 - w, y + 1.8, 31 + w, y + 1.8, 0.6, 0);
    }
  }
  lay(() => {
    R(38, 22, 2.4, 5, 0.6);
    dot(39, 23, 1, 0);
  });
  // 遠くへ飛ぶ光
  for (const [a, b] of signal) {
    const len = b - a > 4 ? 11 : 4;
    const age = (t - a + 48) % 48;
    const head = 43 + age * 2.2;
    if (age > 14) continue;
    const x0 = Math.max(43, head - len), x1 = Math.min(61, head);
    if (x1 - x0 < 1) continue;
    const sp = x => (x - 43) / 7;
    streak(x0, 24.3, x1, 24.3);
    streak(x0, 22.5 - sp(x0), x1, 22.5 - sp(x1));
    streak(x0, 26 + sp(x0), x1, 26 + sp(x1));
  }
  if (open) {
    streak(42, 13, 46, 9.5);
    streak(42, 36, 46, 39.5);
    spark(27, 18, 6);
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
return morse_lamp_mono;
},
function(){
const super8_camera_mono = (() => {
  // 8ミリ撮影機　1bit 12fps 48コマ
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
  const run = t >= 6 && t < 44;
  const sx = run ? (t % 2) * 0.5 : 0, sy = run ? ((t >> 1) % 2) * 0.5 : 0;
  // 握り手（革巻き）
  lay(() => {
    P([[23 + sx, 37 + sy], [35 + sx, 37 + sy], [30 + sx, 61], [18 + sx, 61]], (x, y, X, Y) => ((X * 3 + Y * 5) % 11 < 2 ? 0.5 : 0.06));
    L(24 + sx, 40, 20 + sx, 58, 1.4, 0.75);
    for (let y = 46; y < 58; y += 4) L(27 + sx - (y - 46) / 4, y, 31 + sx - (y - 46) / 4, y, 0.8, 0.85);
    R(18 + sx, 59, 13, 2, 0.8);
  });
  // 引き金
  const trig = run ? 2 : 0;
  lay(() => {
    PL([[35 + sx, 40 + sy], [42 + sx, 40 + sy], [40 + sx, 49 + sy], [32 + sx, 49 + sy]], 1.3, 0.8);
    L(36 + sx - trig, 40 + sy, 35 + sx - trig, 45 + sy, 2, 0.35);
  }, 1.4);
  // 接眼部
  lay(() => {
    R(8 + sx, 18 + sy, 6, 12, 0.15);
    R(5 + sx, 19 + sy, 4, 10, 0);
    L(9 + sx, 19.8 + sy, 13 + sx, 19.8 + sy, 0.7, 0.85);
    L(6 + sx, 20.5 + sy, 6 + sx, 27 + sy, 0.6, 0.7);
  });
  // 銀の本体と黒の貼り革
  lay(() => {
    P([[15 + sx, 13 + sy], [40 + sx, 13 + sy], [45 + sx, 17 + sy], [45 + sx, 38 + sy], [13 + sx, 38 + sy], [13 + sx, 16 + sy]], vg(13, 38, 0.95, 0.65));
    L(15 + sx, 13.6 + sy, 40 + sx, 13.6 + sy, 0.8, 1);
    R(13 + sx, 33 + sy, 32, 5, 0.55);
    R(16 + sx, 17 + sy, 27, 15, (x, y, X, Y) => ((X * 5 + Y * 3) % 9 === 0 ? 0.6 : 0.04));
  });
  // 回る巻き軸の丸窓
  const rot = run ? t * Math.PI / 12 : 0;
  const cx = 25 + sx, cy = 24 + sy;
  lay(() => {
    E(cx, cy, 7.8, 7.8, 1);
    E(cx, cy, 6.6, 6.6, ball(cx, cy, 6.6, 6.6, 0, 0.45));
    for (let i = 0; i < 3; i++) {
      const a = rot + i * Math.PI * 2 / 3;
      L(cx, cy, cx + Math.cos(a) * 5.6, cy + Math.sin(a) * 5.6, 2, 1);
    }
    E(cx, cy, 2.2, 2.2, 0.8);
    E(cx, cy, 0.8, 0.8, 0);
  }, 1.4);
  L(31 + sx, 29 + sy, 41 + sx, 29 + sy, 0.8, 0.5);
  for (let y = 19; y < 27; y += 2) R(35 + sx, y + sy, y % 4 === 3 ? 6 : 4, 1, 0.9);
  R(36 + sx, 28 + sy, 3, 3, 0.7);
  lay(() => R(16.5 + sx, 34.5 + sy, 2.6, 2.4, run && t % 8 < 4 ? 1 : 0), 1.4);
  L(24 + sx, 35.5 + sy, 38 + sx, 35.5 + sy, 0.9, 1);
  lay(() => {
    R(20 + sx, 10 + sy, 12, 3, 0.75);
    R(22 + sx, 8 + sy, 4, 3, 0.25);
  });
  // 長いレンズ
  lay(() => {
    const band = (x, w, top, h, lo, hi) => R(x + sx, top + sy, w, h, (px, py) => {
      const u = (py - top - sy) / h;
      return u < 0.12 ? (lo + hi) / 2 : u < 0.35 ? hi : u < 0.6 ? (lo + hi) / 2 : u < 0.8 ? lo : lo * 0.4;
    });
    band(46, 4, 18, 17, 0.55, 1);
    band(50, 6, 20, 13, 0.06, 0.55);
    band(56, 2, 19, 15, 0.55, 1);
    band(58, 4, 17, 19, 0.06, 0.55);
    for (let x = 51; x < 56; x += 2) L(x + sx, 21 + sy, x + sx, 32 + sy, 0.6, 0);
    L(50 + sx, 18 + sy, 50 + sx, 35 + sy, 0.6, 0);
    L(58 + sx, 17 + sy, 58 + sx, 36 + sy, 0.6, 0.8);
  });
  lay(() => {
    R(61 + sx, 19 + sy, 1.6, 15, 0.35);
    L(61.6 + sx, 21 + sy, 61.6 + sx, 24 + sy, 0.8, 1);
  }, 1);
  if (run) {
    const k = t % 6;
    if (k < 3) {
      streak(8, 11 + k, 10, 13 + k);
      streak(49 + k, 11, 52 + k, 8);
      streak(46, 45 + k, 49, 48 + k);
    }
  } else if (t < 4) spark(58, 15, 6);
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
return super8_camera_mono;
},
function(){
const ebook_reader_mono = (() => {
  // 電子書籍リーダー　1bit 12fps 48コマ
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
  // 薄い灰色の本体
  lay(() => {
    P([[15, 5], [49, 5], [52, 8], [52, 58], [49, 61], [15, 61], [12, 58], [12, 8]], 0.7);
    L(15, 6, 49, 6, 1.4, 1);
    L(13, 8, 13, 58, 1.4, 1);
    L(51, 8, 51, 58, 1.4, 0.3);
    L(15, 60, 49, 60, 1.4, 0.3);
  });
  const page = t >= 13 && t < 37 ? 1 : 0;
  const flash = (t >= 12 && t < 15) || (t >= 36 && t < 39);
  const paper = flash ? 0 : 1, fg = flash ? 1 : 0, mid = flash ? 0.6 : 0.45, pale = flash ? 0.3 : 0.75;
  lay(() => R(16, 10, 33, 43, paper));
  const text = (x, y, w, seed) => {
    let cur = x;
    for (let i = 0; cur < x + w; i++) {
      const len = Math.min(2.4 + (i * 7 + seed * 3) % 4, x + w - cur);
      R(cur, y, len, 1.1, fg);
      cur += len + 1.1;
    }
  };
  if (page === 0) {
    P([[18, 29], [26, 17], [30, 22], [36, 13], [47, 29]], mid);
    P([[36, 13], [32, 19], [35, 18], [37, 21], [39, 18], [41, 20]], paper);
    P([[26, 17], [23, 21], [26, 21], [28, 20]], paper);
    P([[30, 29], [39, 20], [47, 29]], fg);
    PL([[18, 29], [26, 17], [30, 22], [36, 13], [47, 29]], 0.8, fg);
    E(22, 15, 2.6, 2.6, pale);
    ring(22, 15, 2.6, 2.6, 0.6, fg);
    R(18, 29, 30, 1, fg);
    for (let i = 0; i < 6; i++) {
      text(i % 3 === 0 ? 21 : 19, 33 + i * 3, i % 3 === 2 ? 17 : i % 3 === 0 ? 25 : 27, i);
    }
  } else {
    for (let i = 0; i < 6; i++) text(i === 0 ? 21 : 19, 14 + i * 3, i === 5 ? 14 : i === 0 ? 25 : 27, i + 2);
    E(40, 37, 4, 4, pale);
    ring(40, 37, 4, 4, 0.6, fg);
    P([[18, 48], [25, 38], [32, 48]], mid);
    PL([[18, 48], [25, 38], [32, 48]], 0.8, fg);
    P([[24, 48], [34, 33], [46, 48]], fg);
    P([[34, 33], [31, 38], [34, 37], [36, 39], [38, 38]], paper);
    R(18, 48, 30, 1, fg);
    R(22, 50, 21, 1, mid);
  }
  lay(() => {
    R(29, 55.5, 7, 2.6, 0.25);
    dot(30.5, 56.8, 1, 0);
  }, 1);
  // 指
  let fx0 = 48, fy0 = 49, touch = false;
  if (t >= 6 && t < 12) { fx0 = 46 - (t - 6) * 3; touch = true; }
  else if (t >= 12 && t < 20) { fx0 = 31 + (t - 12) * 2.1; fy0 = 49 + (t < 16 ? 1 : 2); }
  else if (t >= 30 && t < 36) { fx0 = 32 + (t - 30) * 3; touch = true; }
  else if (t >= 36 && t < 44) { fx0 = 47; fy0 = 50; }
  else fy0 = 49 + Math.sin(ph * 2);
  lay(() => {
    L(fx0 + 1, fy0 + 2, fx0 + 6, fy0 + 8, 5.2, 0.92);
    E(fx0, fy0, 2.6, 2.6, 0.95);
    E(fx0 + 8, fy0 + 9, 5, 3.2, ball(fx0 + 8, fy0 + 9, 5, 3.2, 0.5, 1));
    L(fx0 + 2.5, fy0 + 1.5, fx0 + 6.5, fy0 + 6.5, 1, 0.55);
    L(fx0 - 0.8, fy0 - 0.8, fx0 + 0.4, fy0 - 1.2, 1, 1);
  }, 2.4);
  if (touch) {
    streak(fx0 - 5, fy0 - 2, fx0 - 3.6, fy0 - 1.6, 1);
    streak(fx0 - 3, fy0 - 5, fx0 - 2, fy0 - 3.6, 1);
    streak(fx0 + 1, fy0 - 6, fx0 + 1, fy0 - 4.2, 1);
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
return ebook_reader_mono;
}
]);
