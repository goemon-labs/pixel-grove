window.pixelBatch("4531-mono",[
function(){
const esign_pad_mono = (() => {
  // 電子署名パッド 1bit 12fps
  const N = 48, K = 2.2, CX = 34, CY = 34;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function rr(x, y, w, h, r, tone) {
    rect(x + r, y, w - 2 * r, h, tone);
    rect(x, y + r, w, h - 2 * r, tone);
    for (const q of [[x + r, y + r], [x + w - 1 - r, y + r], [x + r, y + h - 1 - r], [x + w - 1 - r, y + h - 1 - r]]) ell(q[0], q[1], r + 0.45, r + 0.45, tone);
  }
  const pad = bake(() => {
    part(() => {
      rr(6, 15, 56, 42, 6, 0.3);
      part(() => { rr(6, 13, 56, 41, 6, (x, y) => 0.92 - (x - 6) / 56 * 0.3); }, 1);
      part(() => { rr(9, 16, 50, 35, 4, 0.55); }, 1);
      part(() => { rr(10, 17, 48, 33, 4, 1); }, 1);
      rect(11, 46, 46, 3, 0.8);
    });
    for (let x = 14; x <= 54; x += 4) rect(x, 40, 2, 1, 0.1);
    line(13, 33, 17, 37, 0, 2.5); line(13, 37, 17, 33, 0, 2.5);
  });
  const pts = [[18, 36], [23, 25], [27, 23], [25, 30], [22, 37], [27, 33], [31, 28], [32, 34], [36, 33], [37, 27], [38, 35], [41, 34], [43, 30], [46, 31]];
  const trail = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) {
      const s = k / 8;
      const cr = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s * s + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * s * s * s);
      trail.push([cr(0), cr(1)]);
    }
  }
  function scene(f) {
    const t = (f + 33) % N;
    stamp(pad);
    const n = Math.max(1, Math.floor(Math.min(1, t / 28) * (trail.length - 1)));
    path(trail.slice(0, n + 1), 0, 3.5);
    const tip = trail[n];
    const lift = t > 28 ? Math.min(4, t - 28) : 0;
    const x = tip[0] + lift * 0.5, y = tip[1] - lift;
    part(() => {
      poly([[x, y], [x + 4.5, y - 2], [x + 2, y - 5.5]], 0.8);
      seg(x + 4, y - 5, x + 9, y - 13, 2.7, 2.7, 0.3);
      line(x + 3.6, y - 6.6, x + 7.6, y - 13, 1, 2);
      seg(x + 8, y - 11.5, x + 9, y - 13, 3, 3, 0.75);
      ell(x + 0.5, y - 0.4, 0.8, 0.8, 0);
    });
    const k = t - 31;
    const r = k < 2 ? 6 : k < 4 ? 11 : 9;
    if (k >= 0 && k < 15) {
      part(() => {
        ball(51, 46, r, r, 0.12, 0.6);
        if (k >= 2) {
          path([[46, 46], [50, 50], [56, 42]], 0, 10);
          path([[46, 46], [50, 50], [56, 42]], 1, 5);
        }
      });
    }
    rim();
    if (k >= 0 && k < 9) {
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU, d = r + 2.5 + k * 0.4;
        if (Math.sin(a) < 0.5) bead(51 + Math.cos(a) * d, 46 + Math.sin(a) * d, 0.6);
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return esign_pad_mono;
},
function(){
const gingerbread_man_mono = (() => {
  // ジンジャーブレッドマン 1bit 12fps
  const N = 48, K = 2.25, CX = 34, CY = 35;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f / N * TAU;
    const hop = Math.abs(Math.sin(ph * 2));
    const y = -hop * 4;
    const wave = Math.sin(ph * 4) * 4;
    const icing = (cx, cy, dx, dy) => {
      const p = [];
      for (let k = -4; k <= 4; k += 2) {
        const z = (k / 2) % 2 ? 0.8 : -0.5;
        p.push([cx + dy * k + dx * z, cy - dx * k + dy * z]);
      }
      path(p, 1, 3);
    };
    part(() => {
      seg(30, 44 + y, 22, 56 + y * 0.6, 5.5, 5, 0.38);
      seg(38, 44 + y, 46, 56 + y * 0.6, 5.5, 5, 0.38);
      seg(28, 34 + y, 13, 33 + y - wave, 5, 4.6, 0.55);
      seg(40, 34 + y, 55, 33 + y + wave, 5, 4.6, 0.55);
      ball(34, 38 + y, 11, 12, 0.3, 0.75);
      ball(34, 19 + y, 13, 12.5, 0.35, 0.85);
      ball(22, 55 + y * 0.6, 4, 3.5, 0.4, 0.8);
      ball(46, 55 + y * 0.6, 4, 3.5, 0.3, 0.65);
      icing(23, 54 + y * 0.6, -0.55, 0.83);
      icing(45, 54 + y * 0.6, 0.55, 0.83);
      icing(14, 33 + y - wave * 0.85, -1, 0);
      icing(54, 33 + y + wave * 0.85, 1, 0);
    });
    for (const ex of [29, 39]) {
      ell(ex, 17 + y, 3, 3.5, 1);
      ell(ex, 17 + y, 2, 2.5, 0);
      ell(ex - 0.6, 16 + y, 0.7, 0.7, 1);
    }
    ell(24.5, 22.5 + y, 2.2, 1.5, 0.2);
    ell(43.5, 22.5 + y, 2.2, 1.5, 0.2);
    const smile = [];
    for (let x = -5; x <= 5; x += 1.25) smile.push([34 + x, 26 + y - x * x * 0.13]);
    path(smile, 0, 5);
    path(smile, 1, 2);
    const hair = [];
    for (let x = -6; x <= 6; x += 2) hair.push([34 + x, 10 + y - (x / 2 % 2 ? 1.4 : 0) + x * x * 0.05]);
    path(hair, 1, 3);
    part(() => {
      part(() => {
        poly([[34, 31 + y], [26.5, 27 + y], [26.5, 35 + y]], 0.15);
        poly([[34, 31 + y], [42.5, 27 + y], [42.5, 35 + y]], 0.15);
      }, 1);
      ball(34, 31 + y, 2.7, 2.7, 0.4, 1);
      part(() => { ball(34, 39 + y, 2.9, 2.9, 0.05, 0.4); }, 2);
      part(() => { ball(34, 46 + y, 2.9, 2.9, 0.4, 1); }, 2);
      ell(33, 38 + y, 0.7, 0.7, 1);
    });
    rim();
    if (hop < 0.35) { streak([[13, 61.5], [18, 61.5]], 1); streak([[50, 61.5], [55, 61.5]], 1); }
    spark(10, 13, f % 24 < 10 ? 2.4 : 0);
    spark(57, 17, (f + 12) % 24 < 10 ? 2.4 : 0);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return gingerbread_man_mono;
},
function(){
const sperm_whale_mono = (() => {
  // マッコウクジラ 1bit 12fps
  const N = 48, K = 2.18, CX = 33, CY = 33;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f / N * TAU;
    const b = Math.sin(ph);
    const tail = Math.sin(ph * 2) * 5;
    const tx = 54, ty = 37 + b + tail * 0.8;
    part(() => {
      seg(40, 36 + b, tx, ty, 8, 2.5, (x, y) => 0.55 - (y - (30 + b)) / 36);
      poly([[tx - 2, ty], [tx + 4, ty - 6], [tx + 8, ty - 11], [tx + 7, ty - 3], [tx + 4, ty + 1], [tx + 7, ty + 6], [tx + 6, ty + 10], [tx + 1, ty + 5]], 0.3);
      line(tx + 2, ty - 4, tx + 7, ty - 9, 0.85, 2);
    });
    const open = (Math.sin(ph * 2 - 1) + 1) * 1.6;
    part(() => {
      seg(31, 46 + b, 10, 47 + b + open, 3, 1.4, 0.7);
      for (let x = 12; x < 28; x += 3) poly([[x - 1, 46 + b + open * (30 - x) / 20], [x, 43.6 + b + open * (30 - x) / 20], [x + 1, 46 + b + open * (30 - x) / 20]], 1);
    });
    part(() => {
      const body = [[6, 25], [9, 21], [15, 20], [30, 21], [40, 25], [50, 33], [48, 42], [40, 47], [30, 48], [26, 44], [10, 43], [6, 40]];
      poly(body.map((q) => [q[0], q[1] + b]), (x, y) => {
        const v = (y - 20 - b) / 27;
        return v < 0.1 ? 0.9 : v < 0.25 ? 0.62 : v < 0.68 ? 0.38 - (v - 0.25) * 0.25 : 0.14;
      });
      line(11, 22 + b, 28, 23 + b, 1, 2);
      line(8, 25 + b, 8, 30 + b, 1, 2);
      line(10, 43 + b, 28, 43 + b, 1, 2);
      for (const q of [[13, 28], [20, 26], [17, 34], [39, 30], [43, 36]]) line(q[0], q[1] + b, q[0] + 3, q[1] + 1 + b, 0.85, 1.5);
      path([[33, 29 + b], [35, 34 + b], [34, 39 + b]], 0, 2.5);
      ell(12, 21.5 + b, 1.8, 0.8, 0);
    });
    ell(29, 39 + b, 3.3, 3.3, 1);
    ell(29, 39 + b, 2.2, 2.2, 0);
    ell(28.3, 38.2 + b, 0.7, 0.7, 1);
    ell(22.5, 39.5 + b, 2.2, 1, 0.9);
    part(() => {
      seg(36, 44 + b, 44, 52 + b + tail * 0.3, 3.5, 1.6, 0.35);
      line(37, 43.5 + b, 42, 49 + b + tail * 0.2, 0.9, 2);
    });
    rim();
    const t = ((f + 9) % 24) / 24;
    const len = Math.min(1, t * 2.2);
    if (t < 0.85 && len > 0.05) {
      const jet = (s) => {
        const p = [];
        for (let k = 0; k <= 6; k++) {
          const u = k / 6 * len;
          p.push([12 - u * 7 + s * u * 4, 19 + b - u * 13 - s * u * 1.5 + s * s * u * u * 3]);
        }
        streak(p, 2);
      };
      jet(-1); jet(0); jet(1);
      if (len >= 1) for (const q of [[-4, -1], [-1, 3], [4, -4], [7, -1], [1, -5]]) bead(7 + q[0], 8 + b + q[1] + (t - 0.45) * 8, 0.6);
    }
    for (let k = 0; k < 5; k++) {
      const u = (f / N + k / 5) % 1;
      bead(14 + k * 9, 60 - u * 6, 0.5 + (k % 2) * 0.4);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return sperm_whale_mono;
},
function(){
const byakko_mono = (() => {
  // 白虎の神獣 1bit 12fps
  const N = 48, K = 2.2, CX = 34, CY = 34;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function cloud(x, y, r) {
    part(() => {
      part(() => { ball(x - r, y + 1, r * 0.8, r * 0.65, 0.7, 1.15); ball(x + r, y + 1, r * 0.8, r * 0.65, 0.7, 1.15); }, 1);
      ball(x, y - 1, r, r * 0.85, 0.75, 1.2);
    });
  }
  const stripe = (a, b, c, d, r0, r1) => seg(a, b, c, d, r0, r1, 0.08);
  function scene(f) {
    const ph = f / N * TAU;
    const br = Math.sin(ph);
    const roar = (Math.sin(ph * 2) + 1) / 2;
    const step = Math.max(0, Math.sin(ph * 2)) * 4;
    for (let k = 0; k < 3; k++) {
      const p = [];
      for (let i = 0; i < 22; i += 3) {
        const a = ph * 2 + k * TAU / 3 + i * 0.09;
        p.push([34 + Math.cos(a) * (25 - k * 3), 20 + k * 13 + Math.sin(a) * 7]);
      }
      path(p, 0, 4);
      path(p.slice(-4), 0.5, 2);
    }
    part(() => {
      const sw = Math.sin(ph) * 2;
      seg(50, 41, 57, 33, 3.6, 3, 0.85);
      seg(57, 33, 56 + sw, 22, 3, 2.8, 0.9);
      seg(56 + sw, 22, 50 + sw, 18, 2.8, 2, 1);
      inside(() => { for (const q of [[54, 38], [57, 31], [56 + sw, 25]]) stripe(q[0] - 3, q[1] - 1, q[0] + 3, q[1] + 1, 1.2, 1.2); });
    });
    part(() => {
      seg(34, 46, 34, 54, 3.6, 3.4, 0.6);
      seg(50, 46, 52, 55, 3.8, 3.4, 0.6);
      stripe(31, 50, 34, 51, 0.7, 0.7); stripe(52, 49, 55, 50, 0.7, 0.7);
    });
    part(() => {
      ball(40, 42 + br, 15, 10, 0.55, 1.15);
      for (const x of [35, 42, 49]) poly([[x - 2, 31 + br], [x + 3, 31 + br], [x + 1, 42 + br]], 0.08);
    });
    part(() => {
      seg(46, 46, 45, 55, 5, 3.6, 0.92);
      ball(44, 56, 4.5, 3, 0.65, 1.1);
      stripe(44, 46, 49, 48, 1.3, 0.5);
      stripe(43, 51, 47, 52, 1.1, 0.5);
      for (const x of [42, 45]) line(x, 56.5, x, 58.5, 0, 1.5);
    });
    part(() => {
      seg(28, 44 + br, 17, 54 - step, 5.5, 3.8, 0.92);
      ball(15, 55 - step, 5, 3.4, 0.7, 1.2);
      for (const x of [12, 15, 18]) line(x, 56 - step, x, 58.5 - step, 0, 1.5);
      stripe(20, 49 - step * 0.5, 25, 52 - step * 0.5, 1.2, 0.5);
      stripe(23, 45 + br, 28, 49 + br, 1.3, 0.5);
    });
    const hx = 24, hy = 25 + br;
    part(() => {
      for (const s of [-1, 1]) {
        poly([[hx + s * 14, hy - 5], [hx + s * 13, hy - 17], [hx + s * 4, hy - 11]], 1);
        poly([[hx + s * 11.5, hy - 8], [hx + s * 11.5, hy - 14], [hx + s * 7, hy - 11]], 0.35);
      }
      ball(hx, hy, 15, 13, 0.72, 1.25);
      for (const s of [-1, 1]) {
        poly([[hx + s * 12, hy + 3], [hx + s * 18, hy + 7], [hx + s * 11, hy + 7], [hx + s * 14, hy + 11], [hx + s * 7, hy + 10]], 0.85);
        stripe(hx + s * 15, hy - 2, hx + s * 9, hy - 1, 0.3, 1.3);
        stripe(hx + s * 16, hy + 3, hx + s * 11, hy + 3, 0.3, 1.1);
      }
      stripe(hx, hy - 13, hx, hy - 7, 1.5, 0.5);
      stripe(hx - 5, hy - 11, hx - 2, hy - 8, 1.2, 0.4);
      stripe(hx + 5, hy - 11, hx + 2, hy - 8, 1.2, 0.4);
    });
    for (const s of [-1, 1]) {
      seg(hx + s * 10, hy - 6, hx + s * 3, hy - 3, 0.6, 1.1, 0);
      ell(hx + s * 6.5, hy - 1, 3.3, 2.7, 0);
      ell(hx + s * 6.5, hy - 1, 2.3, 1.7, 1);
      line(hx + s * 6, hy - 2.4, hx + s * 6, hy + 0.4, 0, 2.5);
    }
    part(() => { ball(hx, hy + 6, 7, 4.5, 0.85, 1.2); }, 1);
    const mh = 1.8 + roar * 2.4;
    ell(hx, hy + 8, 4.8, mh + 0.3, 0);
    ell(hx, hy + 8 + mh * 0.45, 2.6, mh * 0.45, 0.45);
    for (const s of [-1, 1]) poly([[hx + s * 3.8, hy + 8 - mh * 0.7], [hx + s * 1.4, hy + 8 - mh * 0.8], [hx + s * 2.7, hy + 8.6]], 1);
    poly([[hx - 2.5, hy + 2.6], [hx + 2.5, hy + 2.6], [hx, hy + 5.8]], 0);
    ell(hx - 0.9, hy + 3.4, 0.6, 0.5, 1);
    cloud(14 + br, 57, 5);
    cloud(35 - br, 58, 5);
    cloud(52 + br, 55, 4.5);
    rim();
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return byakko_mono;
},
function(){
const aloha_shirt_mono = (() => {
  // アロハシャツ 1bit 12fps
  const N = 48, K = 2.25, CX = 34, CY = 33.5;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function flower(x, y, r) {
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - 1.2;
        const cx = x + Math.cos(a) * r * 0.62, cy = y + Math.sin(a) * r * 0.62;
        part(() => { ball(cx, cy, r * 0.55, r * 0.55, 0.08, 0.55); }, 1);
      }
      ell(x, y, r * 0.35, r * 0.35, 0);
      line(x, y, x + r * 0.6, y - r * 0.6, 1, 2);
      ell(x + r * 0.62, y - r * 0.62, 0.8, 0.8, 1);
    }, 1);
  }
  function leaf(x, y, dx, dy) {
    part(() => {
      seg(x, y, x + dx * 0.5, y + dy * 0.5, 0.5, 2.8, 0.22);
      seg(x + dx * 0.5, y + dy * 0.5, x + dx, y + dy, 2.8, 0.4, 0.22);
      line(x, y, x + dx * 0.85, y + dy * 0.85, 1, 1.5);
    }, 1);
  }
  function scene(f) {
    const ph = f / N * TAU;
    const flap = (x) => Math.sin(ph * 2 + x * 0.17) * 2.4;
    const sl = Math.sin(ph * 2) * 1.5;
    const shirt = [[23, 9], [45, 9], [62, 20 + sl * 0.5], [56, 32 + sl], [49, 28]];
    for (let x = 50; x >= 18; x -= 4) shirt.push([x + (x - 34) * 0.06 + flap(x) * 0.5, 56 + flap(x)]);
    shirt.push([19, 28], [12, 32 - sl], [6, 20 - sl * 0.5]);
    part(() => {
      poly(shirt, (x, y) => {
        const fold = Math.sin((x + flap(y) * 1.5) * 0.33 + y * 0.05);
        return fold > 0.75 ? 1 : fold < -0.7 ? 0.66 : 0.87;
      });
      inside(() => {
        leaf(17, 24, -9, -3); leaf(26, 29, -5, 11); leaf(45, 24, 12, 0);
        leaf(40, 40, -11, 7); leaf(42, 46, 9, 8); leaf(24, 48, 8, 7);
        flower(24, 20, 6.5);
        flower(43, 34, 7.5);
        flower(24, 41, 7);
        flower(48, 53, 5.5);
        flower(54, 22 + sl * 0.5, 4);
        flower(13, 25 - sl * 0.5, 3.5);
      });
      line(19, 28, 21, 19, 0, 2); line(49, 28, 47, 19, 0, 2);
      line(12, 31 - sl, 7, 21 - sl * 0.5, 0, 2); line(56, 31 + sl, 61, 21 + sl * 0.5, 0, 2);
    });
    line(34, 23, 34, 57, 0, 2);
    part(() => {
      poly([[27, 9], [41, 9], [34, 24]], 0.15);
      poly([[28, 9], [40, 9], [34, 20]], 0.5);
    });
    part(() => {
      part(() => { poly([[23, 8], [28, 8], [35, 24], [29, 22], [26, 18], [23, 19]], 1); }, 1);
      part(() => { poly([[45, 8], [40, 8], [33, 24], [39, 22], [42, 18], [45, 19]], 0.8); }, 1);
    });
    for (const y of [28, 36, 44, 52]) { ell(36.4, y, 2.2, 2.2, 0); ell(36.4, y, 1.2, 1.2, 1); }
    rim();
    for (let k = 0; k < 3; k++) {
      const u = (f / N * 2 + k / 3) % 1;
      const x = 5 + u * 10, y = 44 + k * 7;
      streak([[x, y], [x + 2, y - 1], [x + 5, y - 0.3]], 1);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return aloha_shirt_mono;
},
function(){
const kaisendon_mono = (() => {
  // 海鮮丼 1bit 12fps
  const N = 48, K = 2.25, CX = 34, CY = 35;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const bowl = bake(() => {
    part(() => {
      ell(34, 36, 27, 22, (x, y) => {
        const nx = (x - 34) / 27, ny = (y - 36) / 22;
        return pick([0.06, 0.12, 0.2, 0.32, 0.46, 0.62, 0.4], 0.62 - nx * 0.45 - ny * 0.3);
      });
      rect(23, 57, 23, 4, (x) => pick([0.2, 0.45, 0.3, 0.1], (x - 23) / 23));
      const band = [];
      for (let x = 9; x <= 59; x += 2) band.push([x, 45 + 5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 27, 2))) + (x % 8 < 4 ? 0 : 2.5)]);
      path(band, 1, 2.5);
      path(band.map((p) => [p[0], p[1] + 5]), 1, 1.5);
    });
    part(() => { ell(34, 36, 27, 10, shade(34, 36, 27, 10, 0.75, 1.15)); });
    part(() => { ell(34, 35, 23.5, 8, (x, y) => ((Math.floor(x * 1.4) * 3 + Math.floor(y * 1.4) * 5) % 9 === 0 ? 0.3 : 0.95)); }, 1);
    for (let k = 0; k < 3; k++) part(() => {
      const x = 36 + k * 6, y = 27 + k * 2.5;
      seg(x, y, x + 5, y + 9, 3.6, 3.6, 0.6);
      for (const d of [[-2, 2, 2, 1], [0, 6, 4, 4], [2, 10, 6, 8]]) line(x + d[0], y + d[1], x + d[2], y + d[3], 1, 2.5);
    });
    for (let k = 0; k < 3; k++) part(() => {
      const x = 14 + k * 5.5, y = 34 - k * 3.5;
      seg(x, y, x + 6, y + 6, 4, 4, 0.25);
      line(x - 2, y - 1, x + 3, y - 3, 1, 2);
      line(x + 1, y + 3, x + 6, y + 2, 0.55, 1.5);
      line(x + 2, y + 7, x + 8, y + 5, 0, 2);
    });
    part(() => {
      seg(17, 38, 27, 42, 3.6, 3.6, 1);
      line(18, 40.5, 27, 43.5, 0.6, 2);
      line(20, 36, 25, 39, 0.8, 1.5);
    });
    part(() => { poly([[29, 39], [33, 30], [36, 39], [33, 43]], 0.18); line(33, 32, 33, 42, 1, 1.5); });
    part(() => { ball(31, 26, 3.5, 3, 0.1, 0.7); ell(30, 24.6, 0.8, 0.8, 1); });
  });
  const roe = [[36, 40], [41, 39], [46, 40], [39, 36], [44, 36], [38, 43], [43, 43], [49, 37], [41, 33]];
  const eggs = roe.map((q) => bake(() => { ball(q[0], q[1], 3, 2.8, 0.2, 0.9); }, 2));
  function scene(f) {
    const t = f / N;
    const lift = t < 0.2 ? 0 : t < 0.45 ? (t - 0.2) / 0.25 : t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    stamp(bowl);
    roe.forEach((q, k) => {
      stamp(eggs[k]);
      ell(q[0] - 1, q[1] - 1, 0.7, 0.7, 1);
    });
    const sx = 25, sy = 26 - lift * 10;
    part(() => {
      seg(sx - 5, sy + 2, sx + 4, sy - 1, 3.6, 3.6, 0.3);
      line(sx - 6, sy, sx + 3, sy - 3, 1, 2);
      line(sx - 4, sy + 3, sx + 4, sy + 1, 0.8, 2);
      const u = (f % 16) / 16;
      ell(sx - 4 + u * 7, sy - u * 2, 1, 0.8, 1);
    });
    part(() => { seg(sx + 1, sy - 2, 57, sy - 12, 1.6, 1.6, 0.75); line(sx + 2, sy - 3, 56, sy - 13, 1, 1.5); });
    part(() => { seg(sx + 2, sy + 2, 60, sy - 7, 1.6, 1.6, 0.45); });
    rim();
    roe.forEach((q, k) => { if ((Math.floor(f / 4) + k) % 4 === 0 && k % 2 === 0) spark(q[0] - 1, q[1] - 1, 1.6); });
    if (lift > 0.8) spark(12, sy - 4, f % 8 < 4 ? 2.6 : 1.5);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return kaisendon_mono;
},
function(){
const barista_latte_mono = (() => {
  // バリスタ 1bit 12fps
  const N = 48, K = 2.3, CX = 34, CY = 34;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const cupBody = bake(() => {
    part(() => { ell(47, 57, 4.5, 4, 0.85); ell(47, 57, 2.2, 2, 0); });
    part(() => {
      ell(29, 50, 16, 11.5, (x, y) => (y < 50 ? null : pick([0.08, 0.16, 0.25, 0.38, 0.5, 0.65], 0.62 - (x - 29) / 16 * 0.5 - (y - 50) / 11 * 0.2)));
    });
    part(() => { ell(29, 51, 16, 6.5, 1); });
    ell(29, 51, 13.8, 5, 0);
    ell(29, 51, 13, 4.4, 0.22);
  });
  function scene(f) {
    const ph = f / N * TAU;
    const br = Math.sin(ph) * 0.8;
    const tilt = Math.sin(ph * 2);
    part(() => {
      ball(47, 9 + br, 6, 5.5, 0.05, 0.6);
      ball(46, 13 + br, 3, 2, 0.5, 1);
    });
    part(() => { ball(34, 20 + br, 15, 13, 0.04, 0.55); });
    part(() => {
      poly([[20, 36], [27, 31], [41, 31], [49, 36], [51, 56], [18, 56]], (x) => pick([0.65, 0.85, 1, 1, 1, 0.8], 1 - (x - 16) / 40));
    });
    part(() => {
      poly([[27, 37], [41, 37], [46, 56], [22, 56]], 0.14);
      line(27, 37, 30, 31 + br, 0, 4); line(41, 37, 38, 31 + br, 0, 4);
      line(26, 45, 42, 45, 0.7, 2);
      rect(29, 47, 11, 5, 0); rect(30, 47, 9, 1, 0.7);
      line(28, 39, 24, 54, 0.6, 1.5);
    });
    part(() => {
      ball(33, 22 + br, 11.5, 11, 0.85, 1.2);
      part(() => {
        poly([[20, 21 + br], [21, 12 + br], [28, 8 + br], [40, 9 + br], [47, 15 + br], [46, 23 + br], [42, 16 + br], [35, 14 + br], [30, 19 + br], [28, 15 + br], [23, 18 + br]], 0.14);
        line(26, 11 + br, 33, 10 + br, 0.75, 1.5); line(37, 11 + br, 42, 14 + br, 0.6, 1.5);
      }, 1);
    });
    const blink = f > 40 && f < 44;
    for (const ex of [28, 38]) {
      if (blink) line(ex - 1.5, 24 + br, ex + 1.5, 24 + br, 0, 2);
      else { ell(ex, 23.5 + br, 1.7, 2.5, 0); ell(ex - 0.5, 22.4 + br, 0.7, 0.7, 1); }
    }
    ell(24, 27 + br, 2, 1.2, 0.55); ell(42, 27 + br, 2, 1.2, 0.55);
    path([[31, 28.8 + br], [33, 30.2 + br], [35, 28.8 + br]], 0, 2.5);
    part(() => { seg(48, 37, 50, 45, 4, 3.6, 0.9); });
    part(() => {
      poly([[37, 34 + tilt], [50, 36 + tilt], [46, 47 + tilt], [37, 44 + tilt]], (x) => pick([0.85, 1, 0.9, 0.6, 0.45, 0.3], (x - 36) / 15));
      poly([[37, 34 + tilt], [31, 38 + tilt], [38, 39 + tilt]], 0.85);
      line(38, 36 + tilt, 49, 37.5 + tilt, 0, 1.5);
    });
    part(() => { ball(49, 43 + tilt, 3.2, 3, 0.8, 1.15); });
    stamp(cupBody);
    const tip = [31, 38 + tilt];
    path([[tip[0], tip[1]], [29, 43], [27.5, 50]], 0, 6);
    path([[tip[0], tip[1]], [29, 43], [27.5, 50]], 1, 2.5);
    const grow = Math.min(1, ((f + 30) % N) / 32);
    line(19, 51, 19 + 19 * grow, 51, 1, 1.5);
    for (let k = 0; k < 5; k++) {
      if (k / 5 > grow) break;
      const x = 20.5 + k * 3.8, w = 3.6 - k * 0.5;
      path([[x, 51 - w], [x + 2.8, 51], [x, 51 + w]], 1, 2.5);
    }
    part(() => { ball(14, 56, 3.2, 3, 0.8, 1.15); });
    rim();
    steam(12, 46, 16, f, 0.1);
    steam(55, 52, 16, f, 0.6);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return barista_latte_mono;
},
function(){
const cloud_chamber_mono = (() => {
  // 霧箱 1bit 12fps
  const N = 48, K = 2.25, CX = 34, CY = 35;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const chamber = bake(() => {
    part(() => {
      rect(7, 47, 55, 12, (x) => pick([0.6, 0.65, 0.85, 0.9, 0.65, 0.5, 0.4, 0.22], (x - 7) / 55));
      rect(7, 47, 55, 2, 1);
      line(7, 49.2, 61, 49.2, 0, 1.5);
      rect(10, 59, 6, 3, 0.12); rect(53, 59, 6, 3, 0.12);
      for (let x = 14; x <= 30; x += 3) rect(x, 52, 1, 5, 0);
      ell(42, 54, 3, 3, 0); ell(50, 54, 3, 3, 0);
      ell(50, 54, 2, 2, 0.5);
      ell(49.2, 53.2, 0.7, 0.7, 1);
    });
    part(() => { poly([[10, 18], [18, 9], [61, 9], [61, 39], [53, 47], [10, 47]], 0.75); });
    poly([[12, 18], [19, 11], [59, 11], [52, 18]], 0.92);
    poly([[54, 19], [59, 13], [59, 38], [54, 44]], 0.45);
    rect(12, 20, 40, 26, 0.1);
    poly([[13, 39], [20, 33], [51, 33], [51, 39], [45, 45], [13, 45]], 0);
  });
  const tracks = [
    [15, 24, 45, 42, 0.0, 1], [48, 22, 28, 43, 0.17, 0], [16, 41, 49, 30, 0.34, 1],
    [22, 22, 26, 44, 0.5, 0], [49, 43, 18, 33, 0.66, 1], [38, 23, 47, 36, 0.82, 0]
  ];
  function scene(f) {
    const ph = f / N * TAU;
    stamp(chamber);
    ell(42, 54, 2, 2, f % 16 < 8 ? 1 : 0.4);
    rect(12.5, 29, 39, 16.5, (x, y) => {
      const v = Math.sin(x * 0.28 + ph + y * 0.2) + Math.sin(x * 0.13 - ph * 2 + y * 0.55);
      const base = y > 39 && x < 45 ? 0.02 : 0.08;
      return v > 1.5 ? 0.45 : v > 0.7 ? 0.24 : base;
    });
    for (const q of tracks) {
      const t = (f / N * 2 + q[4]) % 1;
      if (t > 0.6) continue;
      const head = Math.min(1, t / 0.2);
      const at = (u) => [q[0] + (q[2] - q[0]) * u, q[1] + (q[3] - q[1]) * u + Math.sin(u * 3) * 1.5 * q[5]];
      const w = q[5] && t < 0.32 ? 3.5 : t > 0.4 ? 1.4 : 2.2;
      for (let i = 0; i < 10; i++) {
        if (t > 0.42 && i % 3 === 0) continue;
        const a = at(i / 10 * head), b = at((i + 1) / 10 * head);
        line(a[0], a[1], b[0], b[1], 1, w);
      }
      if (t < 0.2) { const h = at(head); spark(h[0], h[1], 1.3); }
    }
    line(10, 18, 53, 18, 1, 2); line(53, 18, 61, 10, 1, 2); line(53, 19, 53, 46, 1, 2);
    line(11, 19, 11, 45, 1, 1.5);
    line(15, 26, 22, 21, 1, 2); line(15, 30, 19, 27, 1, 1.5);
    line(55.5, 24, 58, 20, 1, 2);
    rim();
    for (let k = 0; k < 8; k++) {
      const u = (f / N + k / 8) % 1;
      const side = k % 2 ? 1 : -1;
      const x = 34 + side * (24 + u * 4), y = 48 + u * 10 + Math.sin(k) * 2;
      bead(x, y, u < 0.6 ? 1.1 : 0.6);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return cloud_chamber_mono;
},
function(){
const walking_cane_t_mono = (() => {
  // T字杖 1bit 12fps
  const N = 48, K = 2.25, CX = 33, CY = 34.5;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const t = (f % 24) / 24;
    const lift = t < 0.6 ? 3 * Math.sin(t / 0.6 * Math.PI) : 0;
    const y = 2 - lift;
    const sw = Math.sin(f / N * TAU * 2) * 3;
    part(() => {
      const strap = [[35, 14 + y], [45 + sw * 0.5, 24 + y], [46.5 + sw, 36 + y], [41.5 + sw, 39 + y], [39 + sw * 0.6, 30 + y], [33, 16 + y]];
      path(strap, 0.3, 4.5);
      path(strap.slice(0, 3), 0.85, 1.5);
      ball(43 + sw, 38 + y, 2.8, 2.6, 0.4, 1.1);
    });
    const shaft = (x) => pick([0.3, 0.5, 0.95, 0.35, 0.18, 0.06, 0.25], (x - 27.5) / 7);
    part(() => {
      seg(31, 13 + y, 31, 36 + y, 3.2, 3.2, shaft);
      seg(31, 34 + y, 31, 53 + y, 2.4, 2.4, shaft);
      part(() => { rect(27.5, 31.5 + y, 8, 5, (x) => pick([0.6, 1, 0.85, 0.6, 0.35], (x - 27) / 8)); }, 1);
      for (const d of [41, 45, 49]) ell(31, d + y, 0.9, 0.9, 1);
    });
    part(() => {
      seg(31, 52.5 + y, 31, 55 + y, 3, 3, 0.25);
      ball(31, 57 + y, 5.3, 2.8, 0.02, 0.45);
      ell(29, 56 + y, 1.4, 0.5, 1);
    });
    part(() => {
      seg(31, 11 + y, 31, 15 + y, 4, 3.4, 0.45);
      seg(17, 10 + y, 45, 10 + y, 4.6, 4.6, (x, Y) => 0.72 - (Y - 10 - y) * 0.09);
      line(19, 9 + y, 27, 8 + y, 1, 1.5); line(30, 11.5 + y, 41, 10 + y, 0.1, 1.5);
      line(20, 12 + y, 25, 13 + y, 0, 1.5); line(34, 7.5 + y, 40, 8 + y, 1, 1.5);
      path([[22, 10.5 + y], [27, 9.8 + y], [34, 10 + y]], 0.15, 1.5);
    });
    part(() => { seg(29, 15 + y, 33, 15 + y, 2, 2, (x) => (x < 30.5 ? 1 : 0.6)); });
    rim();
    if (t >= 0.58 && t < 0.86) {
      const r = (t - 0.58) * 36;
      for (const s of [-1, 1]) {
        streak([[31 + s * (7 + r * 0.5), 61], [31 + s * (11 + r), 61]], 2);
        streak([[31 + s * (7 + r * 0.5), 56 - r * 0.3], [31 + s * (10 + r), 53 - r * 0.6]], 2);
      }
    }
    spark(19, 8 + y, f % 24 < 8 ? 2.4 : 0);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return walking_cane_t_mono;
},
function(){
const thumbs_up_hand_mono = (() => {
  // サムズアップ 1bit 12fps
  const N = 48, K = 2.25, CX = 33, CY = 34;
  const S = 156, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // 0: 透明 / 1: 黒 / 2: 白
  const g = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  let cur = g, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const DX = (x) => (x - CX) * K + 78, DY = (y) => (y - CY) * K + 78;

  // 座標は 68 マスの設計座標。tone は 0(黒)〜1(白)の網点濃度、または (x, y) => 濃度|null
  function span(py, a, b, tone) {
    if (py < 2 || py > S - 3) return;
    const x0 = Math.max(2, Math.ceil(a)), x1 = Math.min(S - 3, Math.floor(b));
    if (x0 > x1) return;
    const row = py * S, by = (py & 3) * 4, live = typeof tone === "function", y = (py - 78) / K + CY;
    for (let px = x0; px <= x1; px++) {
      const t = live ? tone((px - 78) / K + CX, y) : tone;
      if (t === null) continue;
      cur[row + px] = t > BAYER[by + (px & 3)] ? 2 : 1;
    }
    if (x0 < bx0) bx0 = x0;
    if (x1 > bx1) bx1 = x1;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  function ell(cx, cy, rx, ry, tone) {
    const X = DX(cx), Y = DY(cy), RX = rx * K, RY = ry * K;
    for (let py = Math.ceil(Y - RY); py <= Y + RY; py++) {
      const n = (py - Y) / RY, w = RX * Math.sqrt(Math.max(0, 1 - n * n));
      span(py, X - w, X + w, tone);
    }
  }
  function rect(x, y, w, h, tone) {
    const a = DX(x - 0.5), b = DX(x + w - 0.5) - 1;
    for (let py = Math.round(DY(y - 0.5)); py < Math.round(DY(y + h - 0.5)); py++) span(py, a, b, tone);
  }
  function poly(p, tone) {
    const q = p.map((v) => [DX(v[0]), DY(v[1])]);
    let lo = S, hi = 0;
    for (const v of q) { lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]); }
    for (let py = Math.ceil(lo); py <= hi; py++) {
      const xs = [], y = py + 0.01;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const a = q[i], b = q[j];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) span(py, xs[i], xs[i + 1], tone);
    }
  }
  function seg(x0, y0, x1, y1, r0, r1, tone) {
    const ax = DX(x0), ay = DY(y0), ux = DX(x1) - ax, uy = DY(y1) - ay, L2 = ux * ux + uy * uy || 1;
    const R0 = r0 * K, R1 = r1 * K, R = Math.max(R0, R1);
    const lx = Math.floor(Math.min(ax, ax + ux) - R), hx = Math.ceil(Math.max(ax, ax + ux) + R);
    const hit = (px, py) => {
      let t = ((px - ax) * ux + (py - ay) * uy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = ax + t * ux - px, dy = ay + t * uy - py, r = R0 + (R1 - R0) * t;
      return dx * dx + dy * dy <= r * r;
    };
    for (let py = Math.floor(Math.min(ay, ay + uy) - R); py <= Math.max(ay, ay + uy) + R; py++) {
      let a = lx, b = hx;
      while (a <= hx && !hit(a, py)) a++;
      if (a > hx) continue;
      while (!hit(b, py)) b--;
      span(py, a, b, tone);
    }
  }
  // w はピクセル幅
  function line(x0, y0, x1, y1, tone, w) {
    const r = (w || 2) / 2 / K;
    seg(x0, y0, x1, y1, r, r, tone);
  }
  function path(p, tone, w) {
    for (let i = 0; i + 1 < p.length; i++) line(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], tone, w);
  }
  const pick = (arr, v) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(v * arr.length)))];
  // 左上光源の球面陰影
  const shade = (cx, cy, rx, ry, lo, hi) => (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const v = -0.42 * nx - 0.52 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return lo + (hi - lo) * Math.max(0, Math.min(1, v * 1.15 + 0.12));
  };
  const ball = (cx, cy, rx, ry, lo, hi) => ell(cx, cy, rx, ry, shade(cx, cy, rx, ry, lo, hi));

  // 重ねる部品は入れ子にできる(深さごとに作業面を持つ)
  const pool = [0, 1, 2, 3, 4].map(() => new Uint8Array(S * S));
  let depth = 0;
  function render(fn) {
    const prev = cur, l = pool[depth++], box = [bx0, by0, bx1, by1];
    l.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    cur = l; fn(); cur = prev; depth--;
    const r = [bx0, by0, bx1, by1];
    bx0 = Math.min(box[0], bx0); by0 = Math.min(box[1], by0); bx1 = Math.max(box[2], bx1); by1 = Math.max(box[3], by1);
    return [l, r];
  }
  const near = (l, i, w) => l[i - 1] || l[i + 1] || l[i - S] || l[i + S] ||
    (w > 1 && (l[i - 2] || l[i + 2] || l[i - 2 * S] || l[i + 2 * S] || l[i - S - 1] || l[i - S + 1] || l[i + S - 1] || l[i + S + 1]));
  function each(box, w, fn) {
    for (let y = Math.max(2, box[1] - w); y <= Math.min(S - 3, box[3] + w); y++) {
      for (let x = Math.max(2, box[0] - w); x <= Math.min(S - 3, box[2] + w); x++) fn(y * S + x);
    }
  }
  // すでに描かれている所の上にだけ描く
  function inside(fn) {
    const [l, box] = render(fn);
    each(box, 0, (i) => { if (l[i] && cur[i]) cur[i] = l[i]; });
  }
  // まとまりを境界線つきで重ねる
  function part(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn);
    each(box, w, (i) => {
      if (l[i]) cur[i] = l[i];
      else if (w && cur[i] && near(l, i, w)) cur[i] = 1;
    });
  }
  // 動かない(または平行移動だけの)まとまりは初期化時に焼いておく
  function bake(fn, w) {
    if (w === undefined) w = 2;
    const [l, box] = render(fn), at = [], v = [];
    each(box, w, (i) => {
      if (l[i]) { at.push(i); v.push(l[i]); }
      else if (w && near(l, i, w)) { at.push(i); v.push(3); }
    });
    return { at: Int32Array.from(at), v: Uint8Array.from(v) };
  }
  function stamp(b, dx, dy) {
    const o = Math.round((dy || 0) * K) * S + Math.round((dx || 0) * K), at = b.at, v = b.v;
    for (let k = 0; k < at.length; k++) {
      const i = at[k] + o;
      if (v[k] !== 3) g[i] = v[k];
      else if (g[i]) g[i] = 1;
    }
  }
  // 外周の太い主線
  function rim() {
    layer.set(g);
    for (let i = 2 * S; i < S * S - 2 * S; i++) if (!layer[i] && near(layer, i, 2)) g[i] = 1;
  }
  // ここから下は主線のあとに置く光や粒(黒フチつき)
  function bead(x, y, r) {
    ell(x, y, r + 1.8 / K, r + 1.8 / K, 0);
    ell(x, y, r, r, 1);
  }
  function streak(p, w) {
    path(p, 0, (w || 2) + 3);
    path(p, 1, w || 2);
  }
  function px(x, y, v) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = v;
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    const X = Math.round(DX(x)), Y = Math.round(DY(y)), n = Math.round(r * K);
    for (let i = -n - 2; i <= n + 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (Math.abs(i) + Math.abs(j) <= n + 2) { px(X + i, Y + j, 1); px(X + j, Y + i, 1); }
      }
    }
    for (let i = -n; i <= n; i++) { px(X + i, Y, 2); px(X, Y + i, 2); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) px(X + a, Y + b, 2);
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, off) {
    const t = (f / N + off) % 1, p = [];
    for (let k = 0; k < 6; k++) {
      const u = t * h + k * 1.2;
      if (u > h) break;
      p.push([x + Math.sin(u * 0.45 + off * 9) * 2.2, y - u]);
    }
    if (p.length > 1) streak(p, 2);
  }
  function flush() {
    for (let i = 0; i < g.length; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function scene(f) {
    const ph = f / N * TAU;
    const up = Math.max(0, Math.sin(ph * 2));
    const y = 3 - up * 5;
    part(() => {
      poly([[6, 37 + y], [17, 34 + y], [19, 59 + y], [6, 60 + y]], (x, Y) => pick([0.06, 0.14, 0.26, 0.26, 0.45], 0.95 - (Y - 34 - y) / 30));
      line(9, 40 + y, 11, 55 + y, 0.8, 2);
    });
    part(() => {
      poly([[15, 33 + y], [22, 32 + y], [24, 59 + y], [17, 60 + y]], 0.92);
      line(20, 34 + y, 22, 57 + y, 0.55, 2);
      ell(19, 53 + y, 2, 2, 0); ell(19, 53 + y, 1, 1, 1);
    });
    part(() => {
      poly([[22, 33 + y], [28, 28 + y], [44, 28 + y], [47, 58 + y], [32, 60 + y], [23, 56 + y]], 0.84);
      poly([[23, 50 + y], [32, 55 + y], [45, 55 + y], [46, 58 + y], [32, 60 + y], [23, 56 + y]], 0.55);
    });
    part(() => {
      seg(30, 37 + y, 33, 24 + y, 8, 6.4, 0.86);
      seg(33, 24 + y, 37, 12 + y, 6.4, 5, 0.86);
      inside(() => {
        seg(26, 36 + y, 31, 18 + y, 1.6, 1, 1);
        seg(41.5, 16 + y, 39.5, 30 + y, 1.6, 1.4, 0.55);
      });
      ell(37.6, 12 + y, 3.6, 4.6, 0);
      ell(37.6, 12 + y, 2.8, 3.8, 1);
      line(30, 25 + y, 35, 27 + y, 0, 1.5);
    });
    for (let k = 0; k < 4; k++) {
      const fy = 33 + k * 7 + y, len = [58, 59, 57, 53][k];
      part(() => {
        seg(39, fy, len - 4, fy, 4.2, 3.8, 0.86);
        line(40, fy - 2, len - 5, fy - 2, 1, 2.5);
        line(39, fy + 3, len - 4, fy + 3, 0.5, 2.5);
        line(len - 8, fy - 1.5, len - 8, fy + 1.5, 0.1, 1.5);
      });
    }
    rim();
    spark(49, 10 + y, 2 + up * 3);
    if (up > 0.6) for (const d of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) bead(49 + d[0], 10 + y + d[1], 0.4);
    spark(57, 21, f % 16 < 8 ? 2.2 : 1.2);
    spark(17, 16, (f + 8) % 16 < 8 ? 2.2 : 0);
    if (up > 0.4) { streak([[12, 24], [12, 29]], 1); streak([[19, 23], [19, 27]], 1); }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return thumbs_up_hand_mono;
}
]);
