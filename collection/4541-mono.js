window.pixelBatch("4541-mono",[
function(){
const bei_goma_mono = (() => {
  // ベーゴマの対戦桶 1bit 12fps
  const N = 48, K = 2.2, CX = 34, CY = 36;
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

  const tub = bake(() => {
    part(() => {
      rect(5.5, 34, 58, 30, (x, y) => {
        const nx = (x - 34) / 28;
        if (Math.abs(nx) > 1) return null;
        const e = Math.sqrt(1 - nx * nx) * 13;
        if (y > 47 + e) return null;
        const band = y - e, u = (x - 6) / 56;
        if ((band > 38 && band < 41) || (band > 44 && band < 47)) return pick([0.12, 0.25, 0.55, 0.85, 0.5, 0.2], u);
        return x % 8 >= 2 && x % 8 < 3 ? 0 : pick([0.3, 0.45, 0.65, 0.65, 0.8, 0.62, 0.45], u);
      });
    });
    part(() => { ell(34, 34, 28, 14, (x, y) => (y < 34 ? 0.8 : 0.66)); });
    part(() => { ell(34, 34, 24.5, 11.5, 1); });
    ell(34, 35, 23, 10, (x, y) => {
      const nx = (x - 34) / 23, ny = (y - 35) / 10, d = nx * nx + ny * ny;
      return d < 0.25 ? 0.82 : d < 0.7 ? 0.92 : ny < 0 ? 0.7 : 1;
    });
  });
  function top(x, y, lo, hi, spin) {
    part(() => {
      poly([[x - 7, y - 2], [x + 7, y - 2], [x + 2, y + 7], [x, y + 9], [x - 2, y + 7]], (X) => lo + (hi - lo) * Math.max(0, Math.min(1, 0.85 - (X - x + 7) / 18)));
    });
    part(() => {
      ball(x, y - 2, 7.5, 4.2, lo, hi);
      ell(x, y - 2.5, 4.3, 2.4, 0.15);
      for (let k = 0; k < 3; k++) {
        const a = spin + k * TAU / 3;
        line(x, y - 2.5, x + Math.cos(a) * 6.4, y - 2.5 + Math.sin(a) * 3.2, 1, 2);
      }
      ell(x, y - 3, 1.7, 1.1, 1);
    });
  }
  function scene(f) {
    const ph = f / N * TAU;
    stamp(tub);
    const t = (f % 24) / 24;
    const d = 8 + 9 * Math.sin(t * Math.PI);
    const a = Math.sin(ph) * 0.45;
    const x1 = 34 - Math.cos(a) * d, y1 = 31 - Math.sin(a) * d * 0.6;
    const x2 = 34 + Math.cos(a) * d, y2 = 31 + Math.sin(a) * d * 0.6;
    for (const q of [[x1, y1], [x2, y2]]) ell(q[0] + 1, q[1] + 8, 6, 2.4, 0.4);
    top(x1, y1, 0.3, 1, ph * 6);
    top(x2, y2, 0.02, 0.6, -ph * 6 + 1);
    for (let i = 0; i < 10; i += 5) {
      const u = i / 10 * TAU + ph * 4;
      path([[x1 + Math.cos(u) * 10, y1 - 1 + Math.sin(u) * 5], [x1 + Math.cos(u + 0.5) * 10, y1 - 1 + Math.sin(u + 0.5) * 5]], 0, 1.8);
    }
    rim();
    if (t < 0.3 || t > 0.95) {
      const k = t > 0.95 ? 0 : t / 0.3;
      for (let i = 0; i < 7; i++) {
        const u = -0.2 - i * 0.45, r = 5 + k * 14 + (i % 3) * 2;
        const X = 34 + Math.cos(u) * r, Y = 27 + Math.sin(u) * r + k * k * 8;
        streak([[X, Y], [X - Math.cos(u) * 2, Y - Math.sin(u) * 2]], 1.5);
      }
      spark(34, 27, 5 - k * 4);
    }
    spark(13, 13, (f + 6) % 24 < 8 ? 2.4 : 0);
    spark(55, 11, (f + 18) % 24 < 8 ? 2.4 : 0);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return bei_goma_mono;
},
function(){
const auto_cat_litter_mono = (() => {
  // 自動ねこトイレ 1bit 12fps
  const N = 48, K = 2.25, CX = 34, CY = 33;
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

  const stand = bake(() => {
    part(() => {
      poly([[10, 46], [58, 46], [62, 62], [6, 62]], (x) => pick([0.55, 0.7, 0.85, 0.92, 0.75, 0.6, 0.45], (x - 6) / 56));
      rect(8, 58, 53, 3, 0.35);
      rect(17, 52, 34, 7, 0.25);
      rect(19, 53, 30, 5, 0.08);
      line(22, 55.5, 45, 55.5, 0.7, 2);
    });
    part(() => { ball(34, 29, 25, 24, 0.55, 1.2); });
  });
  const mouth = bake(() => {
    part(() => {
      ball(34, 31, 15.5, 15.5, 0.25, 0.8);
      ell(34, 31, 13, 13, 0.14);
      ell(34, 32, 12, 11.5, 0.06);
      ell(34, 33, 9, 9, 0);
    });
  });
  const front = bake(() => {
    part(() => { rect(27, 48, 15, 4, 0.1); });
    part(() => { rect(23, 4, 23, 4, (x) => pick([0.55, 0.85, 1, 0.75, 0.4], (x - 23) / 23)); });
    seg(16, 19, 21, 13, 1.6, 1.6, 1);
    ell(14, 24.5, 0.7, 1.3, 1);
  });
  function scene(f) {
    const ph = f / N * TAU;
    stamp(stand);
    const rot = f / N;
    for (let k = 0; k < 4; k++) {
      const a = (k + rot) / 4 * TAU;
      const p = [];
      for (let i = 0; i <= 6; i++) {
        const u = a + i / 6 * 0.75;
        p.push([34 + Math.cos(u) * 20.5, 29 + Math.sin(u) * 19.5]);
      }
      path(p, k % 2 ? 0 : 0.4, k % 2 ? 4.5 : 3.5);
    }
    stamp(mouth);
    ell(34, 32, 12, 11.5, (x, y) => {
      if (y < 39 + Math.sin(x * 0.4 + ph) * 1.2) return null;
      return (Math.floor(x * 1.8) * 5 + Math.floor(y * 1.8) * 3 + Math.floor(f / 4)) % 7 === 0 ? 0.15 : 0.82;
    });
    line(26, 22, 30, 20, 0.7, 2);
    stamp(front);
    const on = f % 16 < 11;
    ell(31, 49.5, 1.7, 1.7, on ? 1 : 0.35);
    ell(36, 50, 0.7, 0.7, 0.8); ell(39, 50, 0.7, 0.7, 0.8);
    rim();
    if (on) spark(31, 49.5, f % 16 < 6 ? 2.6 : 1.5);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return auto_cat_litter_mono;
},
function(){
const coffee_float_mono = (() => {
  // コーヒーフロート 1bit 12fps
  const N = 48, K = 2.2, CX = 35, CY = 33;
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

  const glass = bake(() => {
    part(() => { ball(34, 59, 13, 3.6, 0.6, 1.2); });
    part(() => { poly([[16, 24], [52, 24], [47, 58], [43, 61], [25, 61], [21, 58]], 0.85); });
  });
  const spoon = bake(() => {
    part(() => {
      seg(45, 25, 57, 7, 1.7, 1.7, 0.75);
      line(44.6, 24, 56, 7, 1, 1.5);
      ball(57.5, 7.5, 3, 3.6, 0.45, 1.2);
    });
  });
  const cherry = bake(() => {
    part(() => {
      ball(31, 10.5, 5, 4.8, 0.02, 0.55);
      ell(29.3, 8.4, 1.3, 1.1, 1);
    });
  });
  function scene(f) {
    const t = f / N;
    stamp(glass);
    poly([[17.5, 27], [50.5, 27], [46.3, 57], [43, 59], [25, 59], [21.7, 57]], (x, y) => {
      const u = (x - 34) / (16.5 - (y - 24) * 0.14);
      if (y < 31) return u < -0.3 ? 0.6 : 0.4;
      return u < -0.72 ? 0.35 : u < -0.2 ? 0.14 : u > 0.75 ? 0.18 : 0;
    });
    for (const q of [[23, 36, 0], [35, 42, 2], [27, 49, 4]]) {
      const by = Math.sin(t * TAU + q[2]);
      const c = [[q[0], q[1] + by], [q[0] + 9, q[1] - 2 + by], [q[0] + 11, q[1] + 6 + by], [q[0] + 2, q[1] + 8 + by]];
      poly(c, 0.26);
      path([c[3], c[0], c[1]], 1, 1.8);
      path([c[1], c[2], c[3]], 0.55, 1.5);
    }
    line(19, 28, 23, 54, 1, 2.5); line(48, 28, 45, 52, 0.7, 2);
    stamp(spoon);
    part(() => {
      ball(32, 20, 13, 11.5, 0.7, 1.15);
      for (const q of [[20, 26, 4], [26, 28, 4.5], [33, 27, 4], [40, 28, 4.5], [45, 25, 3.5]]) ball(q[0], q[1], q[2], q[2] * 0.75, 0.75, 1.15);
      line(24, 18, 28, 14, 1, 2.5); line(37, 24, 41, 21, 0.6, 2);
    });
    for (const q of [[24, 30, 0], [40, 31, 0.5]]) {
      const u = (t + q[2]) % 1;
      const len = Math.min(1, u * 1.5) * 13;
      part(() => {
        seg(q[0], q[1], q[0], q[1] + len, 1.3, 1.3, 0.95);
        ell(q[0], q[1] + len + 1, 2, 2.2, 0.95);
        if (u > 0.67) ell(q[0], q[1] + len + 4 + (u - 0.67) * 40, 1.3, 1.8, 0.9);
      }, 1);
    }
    stamp(cherry);
    path([[32, 6.5], [35, 4], [39, 5]], 0, 3);
    line(16.5, 24, 18, 24, 1, 2); line(50, 24, 52, 24, 1, 2);
    rim();
    spark(13, 16, f % 24 < 10 ? 2.4 : 0);
    spark(55, 41, (f + 12) % 24 < 10 ? 2.4 : 0);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return coffee_float_mono;
},
function(){
const senbazuru_mono = (() => {
  // 千羽鶴 1bit 12fps
  const N = 48, K = 2.25, CX = 34, CY = 32.5;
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

  const TONES = [0.2, 0.55, 0.95, 0.35, 0.72, 0.06];
  function craneArt(x, y, tone, d) {
    part(() => { poly([[x - 0.5, y], [x - 5.5 * d, y - 5.5], [x + 1.5 * d, y - 1.5]], Math.min(1, tone + 0.35)); }, 1);
    part(() => { poly([[x + 0.5 * d, y - 0.5], [x + 4 * d, y - 5], [x + 3 * d, y + 1]], tone * 0.8); }, 1);
    poly([[x - 3.5, y - 0.8], [x + 3.5, y - 0.8], [x, y + 3.6]], tone);
    line(x - 2.5 * d, y, x - 5.5 * d, y - 1.8, tone, 2.5);
    line(x - 5.5 * d, y - 1.8, x - 5.8 * d, y - 0.2, tone, 2);
    line(x, y - 0.3, x, y + 3, tone > 0.5 ? 0 : 1, 1);
  }
  const cranes = [];
  for (let i = 0; i < 5; i++) {
    for (let k = 0; k < 4; k++) {
      const x = [11, 22.5, 34, 45.5, 57][i], y = 23 + k * 10 + (i % 2) * 3, d = (i + k) % 2 ? 1 : -1;
      const tone = TONES[(k + i) % 6];
      cranes.push({
        i, k, x, y, d,
        art: bake(() => { part(() => { craneArt(x, y, tone, d); }, 1); }, 2),
        lit: bake(() => { part(() => { craneArt(x, y, 1, d); }, 1); }, 2)
      });
    }
  }
  const tassel = bake(() => {
    const cord = [[29, 7], [34, 3.5], [39, 7]];
    path(cord, 0, 4); path(cord, 0.6, 1.5);
    part(() => { poly([[29, 8], [39, 8], [44, 17], [24, 17]], (x) => (Math.floor(x * 0.9) % 3 === 0 ? 0 : Math.floor(x * 0.9) % 3 === 1 ? 0.75 : 0.35)); });
    part(() => { ball(34, 8, 6.3, 4, 0.45, 1.15); line(29.5, 9, 38.5, 9, 0, 1.5); });
  });
  function scene(f) {
    const ph = f / N * TAU;
    const xs = [11, 22.5, 34, 45.5, 57];
    const sway = (i, y) => Math.sin(ph + i * 0.9) * 1.8 * (y - 12) / 48;
    for (let i = 0; i < 5; i++) {
      const bx = xs[i];
      line(34 + (i - 2) * 2, 13, bx, 19, 0.8, 1.5);
      path([[bx + sway(i, 19), 19], [bx + sway(i, 38), 38], [bx + sway(i, 58), 58]], 0.8, 1.2);
    }
    const hot = Math.floor(f / 4) % 12;
    const lit = [];
    for (const c of cranes) {
      const dx = sway(c.i, c.y), on = (c.k * 2 + c.i) % 12 === hot;
      stamp(on ? c.lit : c.art, dx, 0);
      if (on) lit.push([c.x + dx + 4, c.y - 4]);
    }
    for (let i = 0; i < 5; i++) {
      part(() => { ball(xs[i] + sway(i, 62), 58.5 + (i % 2) * 2, 1.9, 1.9, 0.3, 1.1); }, 1);
    }
    stamp(tassel);
    rim();
    for (const p of lit) spark(p[0], p[1], 1.8);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return senbazuru_mono;
},
function(){
const olympic_torch_mono = (() => {
  // 聖火トーチ 1bit 12fps
  const N = 48, K = 2.25, CX = 35, CY = 32.5;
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

  function flame(f) {
    const ph = f / N * TAU;
    const layerAt = (w, h, tone, off) => {
      const by = 31;
      rect(10, 2, 49, by + 5, (x, y) => {
        const u = (by - y) / h;
        if (u > 1) return null;
        const sway = Math.sin(ph * 3 - u * 4 + off) * 3.2 * Math.max(0, u) + u * u * 6;
        const lick = 1 + 0.16 * Math.sin(y * 0.55 + ph * 4 + off);
        const hw = u < 0.25 ? w * (0.72 + u * 1.12) : w * Math.pow(Math.max(0, 1 - (u - 0.25) / 0.75), 0.8) * lick;
        if (u < 0 && Math.abs(x - 34) > w * 0.72 * (1 + u * 3)) return null;
        return Math.abs(x - 34 - sway) <= hw ? tone : null;
      });
    };
    part(() => {
      for (const s of [-1, 1]) {
        const x = 34 + s * 11, k = Math.sin(ph * 4 + s) * 2;
        poly([[x - 3, 28], [x + s * 3 + k, 13 + s * 2], [x + 3, 28]], 0.25);
        poly([[x - 2, 29], [x + s * 2 + k, 19 + s * 2], [x + 2, 29]], 0.55);
      }
      part(() => { layerAt(13, 26, 0.22, 0); }, 1);
      part(() => { layerAt(9.8, 22, 0.62, 0.5); }, 1);
      part(() => { layerAt(6.6, 17, 1, 1.1); }, 1);
      part(() => { layerAt(3, 10, 0.42, 1.6); }, 1);
    });
  }
  const grip = bake(() => {
    part(() => {
      poly([[24, 34], [44, 34], [37, 60], [31, 60]], (x, y) => {
        const half = 10 - (y - 34) * 0.26;
        return pick([0.55, 0.9, 1, 0.75, 0.55, 0.35, 0.2], (x - 34 + half) / (2 * half + 1));
      });
      const band = [];
      for (let y = 38; y <= 58; y += 2) band.push([34 + Math.sin((y - 38) * 0.2) * (7 - (y - 38) * 0.2), y]);
      path(band, 0, 4.5);
      path(band, 0.85, 1.8);
    });
    part(() => {
      rect(31, 53, 7, 7, (x) => pick([0.8, 0.95, 0.7, 0.5, 0.3], (x - 31) / 7));
      line(31, 55.5, 37, 55.5, 0, 1.5); line(31, 58, 37, 58, 0, 1.5);
    });
    part(() => { ball(34, 60.5, 4.5, 2, 0.35, 1.1); });
    part(() => {
      poly([[20, 29], [48, 29], [44, 36], [24, 36]], (x) => pick([0.7, 1, 0.9, 0.7, 0.45, 0.25], (x - 20) / 28));
      line(21, 29.5, 47, 29.5, 1, 2);
      line(23, 33.5, 45, 33.5, 0, 1.5);
      for (let x = 27; x <= 41; x += 5) rect(x, 31, 2, 1.4, 0);
    });
  });
  function scene(f) {
    flame(f);
    stamp(grip);
    rim();
    for (let k = 0; k < 9; k++) {
      const u = (f / N * 2 + k * 0.29) % 1;
      const x = 34 + (k % 2 ? 1 : -1) * (14 + (k % 3) * 2 + u * 5) + u * 2, y = 24 - u * 19 + (k % 3) * 2;
      bead(x, y, u < 0.5 ? 0.8 : 0.45);
    }
    spark(13, 18, f % 24 < 10 ? 2.4 : 0);
    spark(55, 39, (f + 12) % 24 < 10 ? 2.4 : 0);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return olympic_torch_mono;
},
function(){
const crowned_crane_mono = (() => {
  // カンムリヅル 1bit 12fps
  const N = 48, K = 2.25, CX = 32, CY = 33.5;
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
    const br = Math.sin(ph * 2);
    const flap = Math.sin(ph * 2);
    const hx = 21 + Math.sin(ph) * 1.5, hy = 19 + br;
    part(() => { ell(33, 59.5, 15, 2.4, (x, y) => (Math.floor(x * 1.1) % 3 === 0 ? 0.1 : y < 59 ? 0.75 : 0.45)); }, 1);
    part(() => {
      seg(44, 37 + br, 58, 43 + br, 6, 2, 0.3);
      seg(44, 40 + br, 56, 49 + br, 5, 1.4, 0.14);
      line(46, 37 + br, 57, 42 + br, 0.85, 1.5);
    });
    const wa = flap * 5 - 1;
    part(() => {
      poly([[36, 34 + br], [46, 20 + br - wa], [56, 10 + br - wa], [55, 17 + br - wa], [59, 18 + br - wa * 0.8], [54, 24 + br - wa * 0.6], [57, 27 + br - wa * 0.5], [46, 36 + br]], (x) => (x > 50 ? 0.4 : 0.82));
      line(44, 30 + br - wa * 0.5, 55, 13 + br - wa, 1, 2);
      line(47, 31 + br - wa * 0.4, 54, 24 + br - wa * 0.6, 0, 1.5);
    });
    part(() => {
      line(33, 46, 32, 58, 0.2, 3.5); line(28, 58.5, 37, 58.5, 0.2, 3);
    }, 1);
    part(() => {
      path([[38.5, 45], [44.5, 51], [38, 55.5], [36, 57.5]], 0.2, 3.5);
      line(38, 55, 39.5, 58, 0.2, 2.5);
    }, 1);
    part(() => { ball(36, 39 + br, 13, 9.5, 0.04, 0.5); });
    part(() => {
      seg(28, 37 + br, 26, 31 + br, 4.5, 3.4, 0.22);
      seg(26, 31 + br, 29, 26 + br, 3.4, 3, 0.4);
      seg(29, 26 + br, hx + 2, hy + 3, 3, 3.2, 0.62);
    });
    part(() => {
      const d = flap * 3;
      poly([[31, 35 + br], [42, 33 + br], [53, 38 + br - d], [58, 45 + br - d * 1.6], [50, 45 + br - d], [51, 49 + br - d], [44, 46 + br], [36, 45 + br]], 1);
      part(() => { poly([[40, 41 + br], [52, 41 + br - d], [58, 45 + br - d * 1.6], [50, 45 + br - d], [51, 49 + br - d], [44, 46 + br]], 0.3); }, 1);
      poly([[34, 36 + br], [45, 36 + br], [42, 40 + br], [35, 41 + br]], 0.85);
      line(42, 38 + br, 51, 40 + br - d, 0, 1.8);
      line(41, 40.5 + br, 50, 43 + br - d, 0.5, 1.8);
    });
    for (let k = 0; k < 11; k++) {
      const a = -Math.PI * 0.98 + k * Math.PI * 0.108 + Math.sin(ph * 2 + k) * 0.04;
      const x = hx + 3 + Math.cos(a) * 13, y = hy - 2 + Math.sin(a) * 12;
      line(hx + 2, hy - 4, x, y, 0, 3.5);
      ell(x, y, 1.5, 1.5, 0);
      ell(x, y, 0.7, 0.7, 1);
    }
    part(() => { ball(hx, hy, 8, 7.5, 0.02, 0.4); });
    part(() => { ball(hx - 1, hy - 5, 4.5, 3.5, 0, 0.2); });
    part(() => {
      ball(hx + 1, hy + 1, 4.8, 4, 0.85, 1.2);
      ell(hx + 2.4, hy - 2, 2.5, 1.5, 0.35);
    });
    part(() => { poly([[hx - 6, hy - 1], [hx - 15, hy + 3], [hx - 6, hy + 4]], 0.6); line(hx - 13, hy + 3, hx - 7, hy + 2, 1, 1.5); });
    ell(hx - 2, hy - 0.5, 2.1, 2.1, 0);
    ell(hx - 2.7, hy - 1.2, 0.7, 0.7, 1);
    part(() => { ball(hx - 1, hy + 9, 3, 4.4, 0.15, 0.7); ell(hx - 2, hy + 7.6, 0.6, 1, 1); });
    rim();
    spark(9, 45, f % 24 < 10 ? 2.4 : 0);
    spark(52, 56, (f + 12) % 24 < 10 ? 2.4 : 0);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return crowned_crane_mono;
},
function(){
const wood_stove_mono = (() => {
  // 薪ストーブ 1bit 12fps
  const N = 48, K = 2.2, CX = 34, CY = 33;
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

  const chimney = bake(() => {
    part(() => {
      rect(39, 4, 10, 22, (x) => pick([0.35, 0.65, 0.4, 0.18, 0.08, 0], (x - 39) / 10));
      for (const y of [9, 19]) part(() => { rect(38, y, 12, 3, (x) => pick([0.6, 0.95, 0.65, 0.4, 0.15], (x - 38) / 12)); }, 1);
    });
    for (const s of [-1, 1]) part(() => {
      const x = 34 + s * 19;
      seg(x, 52, x + s * 4, 57, 3.8, 2.6, 0.18);
      seg(x + s * 4, 57, x + s * 2, 61, 2.6, 1.6, 0.18);
      ball(x + s * 3.5, 61, 3, 1.8, 0.2, 0.75);
      line(x - 1, 52, x + s * 2, 56, 0.8, 1.5);
    });
    part(() => {
      rect(12, 26, 45, 28, (x) => pick([0.4, 0.55, 0.36, 0.3, 0.2, 0.14, 0.14, 0.04], (x - 12) / 45));
      rect(12, 51, 45, 3, 0);
      line(13, 50.6, 55, 50.6, 0.6, 1.5);
    });
    part(() => {
      rect(8, 22, 53, 5, (x) => pick([0.65, 0.85, 0.65, 0.45, 0.3, 0.18], (x - 8) / 53));
      rect(9, 22, 50, 1, 1);
    });
    part(() => {
      rect(18, 31, 33, 19, 0.6);
      ell(34.5, 33, 16.5, 4, 0.6);
      line(19, 31, 49, 31, 1, 2);
    });
    part(() => { rect(21, 33, 27, 15, 0); });
    for (let x = 16; x <= 52; x += 6) ell(x, 28.6, 0.9, 0.9, 1);
  });
  const logs = bake(() => {
    part(() => { seg(24, 47, 41, 43, 2.4, 2.4, 0.22); line(26, 45.4, 38, 42.8, 0.8, 1.5); ball(24, 47, 1.9, 2.1, 0.55, 1); });
    part(() => { seg(29, 43, 45, 47, 2.4, 2.4, 0.35); line(32, 43, 43, 45.4, 0.9, 1.5); ball(45, 47, 1.9, 2.1, 0.55, 1); });
  });
  const kettle = bake(() => {
    part(() => {
      path([[16, 13], [19, 9], [26, 9], [29, 13]], 0.3, 4);
      seg(15, 18, 9, 13, 2.2, 1.2, 0.6);
    });
    part(() => {
      ball(22.5, 18, 9, 6.5, 0.3, 1.15);
      rect(16, 22, 14, 1.4, 0.12);
      ball(22.5, 12, 3, 1.6, 0.4, 0.9);
    });
  });
  function scene(f) {
    const ph = f / N * TAU;
    stamp(chimney);
    for (const q of [[27, 11, 0], [35, 14, 2], [42, 10, 4]]) {
      const h = q[1] + Math.sin(ph * 4 + q[2]) * 2, sw = Math.sin(ph * 3 + q[2]) * 2;
      poly([[q[0] - 6, 46], [q[0] - 4, 40], [q[0] + sw, 46 - h], [q[0] + 4, 40], [q[0] + 6, 46]], 0.55);
      poly([[q[0] - 3.5, 46], [q[0] - 2, 42], [q[0] + sw * 0.6, 46 - h * 0.68], [q[0] + 3, 42], [q[0] + 4, 46]], 0.85);
      ell(q[0], 44, 2, 3, 1);
    }
    stamp(logs);
    line(34.5, 33, 34.5, 48, 0.3, 2.5);
    line(22, 38, 26, 34, 0.75, 1.8);
    part(() => { rect(52, 37, 3, 7, 0.85); });
    stamp(kettle);
    for (let k = 0; k < 6; k++) {
      const u = (f / N * 2 + k / 6) % 1;
      const x = 24 + (k * 13) % 22 + Math.sin(u * 7 + k) * 1.5, y = 41 - u * 7;
      ell(x, y, u < 0.5 ? 0.9 : 0.55, u < 0.5 ? 0.9 : 0.55, 1);
    }
    rim();
    steam(8, 11, 8, f, 0.2);
    steam(31, 15, 11, f, 0.7);
    spark(57, 15, f % 24 < 8 ? 2.4 : 0);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return wood_stove_mono;
},
function(){
const footbath_station_mono = (() => {
  // 街角の足湯 1bit 12fps
  const N = 48, K = 2.2, CX = 34.5, CY = 34.5;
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

  const hut = bake(() => {
    part(() => {
      rect(13, 25, 43, 18, (x) => (x % 6 < 1 ? 0.1 : x % 6 < 3 ? 0.8 : 0.66));
      rect(13, 25, 43, 3, 0.2);
    });
    for (const x of [9, 55]) part(() => { rect(x, 22, 5, 33, (X) => pick([0.75, 0.6, 0.45, 0.3, 0.15], (X - x) / 5)); });
    part(() => {
      poly([[4, 25], [15, 9], [53, 9], [64, 25]], (x, y) => {
        const v = y - 9, row = Math.floor(v / 5);
        if (v - row * 5 >= 3.8) return 0;
        const c = ((x + row * 2) % 4 + 4) % 4;
        return c < 1 ? 0.7 : c > 3 ? 0.1 : 0.34;
      });
    });
    part(() => {
      rect(14, 6, 41, 4, (x) => (x % 5 < 1 ? 0 : 0.4));
      rect(14, 6, 41, 1, 1);
      ball(14, 8, 2.5, 3, 0.4, 0.95); ball(54, 8, 2.5, 3, 0.3, 0.85);
    });
    part(() => { rect(5, 25, 59, 3, (x) => (x % 6 < 1 ? 0.1 : 0.62)); });
  });
  const deck = bake(() => {
    part(() => {
      rect(10, 42, 49, 5, (x, y) => (y < 44 ? 0.9 : 0.42));
      for (let x = 14; x < 58; x += 9) line(x, 42, x, 46, 0, 1.5);
    });
    part(() => {
      poly([[10, 48], [58, 48], [63, 57], [5, 57]], 0.88);
      rect(5, 57, 59, 6, (x, y) => (y < 58 ? 1 : (x + (y > 60 ? 5 : 0)) % 11 < 1 ? 0 : 0.5));
    });
    part(() => { poly([[13, 49], [55, 49], [58, 55], [10, 55]], 0.26); });
  });
  const spout = bake(() => {
    part(() => {
      rect(47, 37, 10, 8, (x) => pick([0.85, 0.65, 0.65, 0.45, 0.25], (x - 47) / 10));
      part(() => { rect(40, 39, 9, 4, (x, y) => (y < 40 ? 1 : 0.55)); }, 1);
    });
  });
  function scene(f) {
    const ph = f / N * TAU;
    stamp(hut);
    part(() => {
      const ly = 32 + Math.sin(ph) * 0.6;
      ball(19, ly, 3.8, 4.4, 0.2, 0.85);
      rect(17, 28, 5, 1.2, 0); rect(17, 36, 5, 1.2, 0);
      ell(18, ly - 0.6, 0.9, 1.3, 1);
    });
    stamp(deck);
    for (let y = 50; y <= 54; y += 2) {
      let start = null;
      for (let x = 13; x <= 55; x++) {
        const on = x < 55 && Math.sin(x * 0.5 - ph * 2 + y) > 0.55;
        if (on && start === null) start = x;
        if (!on && start !== null) { line(start, y, x - 1, y, 1, 1.6); start = null; }
      }
    }
    stamp(spout);
    const water = [[40.5, 42], [39.5, 46], [39, 51]];
    path(water, 0, 7);
    path(water, 1, 3.5);
    for (let y = 43; y <= 50; y += 4) {
      const v = y + (f % 4);
      line(40.6 - (v - 42) * 0.18, v, 40.4 - (v - 42) * 0.18, v + 1, 0.3, 1.5);
    }
    const sp = f % 8;
    ell(36 - sp * 0.4, 51 - (sp < 4 ? 1 : 0), 0.8, 0.8, 1); ell(41 + sp * 0.4, 51 - (sp < 4 ? 0 : 1), 0.8, 0.8, 1);
    ell(38.5, 52.4, 2.5 + sp * 0.5, 1, 0.9);
    rim();
    steam(17, 50, 14, f, 0.0);
    steam(28, 52, 16, f, 0.45);
    steam(49, 52, 12, f, 0.75);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return footbath_station_mono;
},
function(){
const grand_library_hall_mono = (() => {
  // 大図書館の吹き抜け 1bit 12fps
  const N = 48, K = 2.3, CX = 34, CY = 33.5;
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

  const arch = (x, y) => y >= 24 || (x - 34) * (x - 34) + (y - 24) * (y - 24) * 1.5 <= 27.5 * 27.5;
  const hall = bake(() => {
    part(() => {
      rect(7, 4, 55, 55, (x, y) => {
        if (!arch(x, y)) return null;
        const row = Math.floor(y / 4);
        return y - row * 4 < 0.8 || (x + row * 3) % 8 < 0.8 ? 0.15 : 0.62;
      });
    });
    const spine = [0.5, 0.2, 0.36, 0.12, 0.56, 0.26, 0.44, 0.16];
    rect(9, 8, 51, 49, (x, y) => {
      if (!arch(x, y) || !arch(x, y - 2) || !arch(x - 2, y) || !arch(x + 2, y)) return null;
      const side = x < 25 || x > 43;
      if (!side && y < 27) return null;
      const r = (((y - 7.5) % 8) + 8) % 8;
      if (r >= 6.6) return r < 7.3 ? 0.9 : 0;
      if (Math.abs(x - 25) < 0.8 || Math.abs(x - 43) < 0.8) return 0;
      const c = Math.floor(x / 3), k = c * 7 + Math.floor((y - 7.5) / 8) * 11;
      if (x / 3 - c < 0.2 || (r < 1.6 && k % 3 === 0)) return 0;
      if (r > 2.6 && r < 3.5 && k % 2) return 0.85;
      return spine[k % 8];
    });
    part(() => { ball(34, 17, 10, 10, 0.35, 0.95); });
    part(() => { ell(34, 17, 7.5, 7.5, 1); });
    line(34, 10, 34, 24, 0, 2.5); line(27, 17, 41, 17, 0, 2.5);
    part(() => { rect(22, 28, 25, 29, 0.06); ell(34, 29, 12, 4, 0.06); });
  });
  const spiral = (t) => {
    const a = t * TAU * 1.5 + 0.2;
    return [34 + Math.cos(a) * 12, 53.5 - t * 23 + Math.sin(a) * 2.5, Math.sin(a)];
  };
  const stairs = [false, true].map((front) => bake(() => {
    for (let i = 0; i <= 15; i++) {
      const [x, y, z] = spiral(i / 15);
      if ((z >= 0) !== front) continue;
      part(() => {
        line(34, y + 0.4, x, y, front ? 0.7 : 0.4, 3);
        poly([[x - 3.6, y - 1], [x + 3.6, y - 1], [x + 3.6, y + 0.9], [x - 3.6, y + 0.9]], front ? 1 : 0.6);
      }, 2);
    }
    let rail = [];
    const draw = () => {
      if (rail.length > 1) { path(rail, 0, 4); path(rail, front ? 1 : 0.6, 1.5); }
      rail = [];
    };
    for (let i = 0; i <= 40; i++) {
      const [x, y, z] = spiral(i / 40);
      if ((z >= 0) !== front) { draw(); continue; }
      rail.push([x, y - 5]);
      if (i % 5 === 0) line(x, y - 5, x, y - 1, front ? 0.9 : 0.5, 1.5);
    }
    draw();
  }, 1));
  const post = bake(() => { part(() => { rect(32, 27, 4, 30, (x) => pick([1, 0.8, 0.55, 0.3], (x - 31.5) / 4)); }); });
  const floor = bake(() => {
    part(() => {
      rect(5, 57, 59, 6, (x, y) => ((Math.floor(x / 6) + Math.floor((y - 57) / 3)) % 2 ? 0.75 : 0.3));
      rect(5, 57, 59, 1, 1);
    });
  });
  function book(x, y, a, tone) {
    part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      poly([[x, y], [x - 7 * c, y - 2.4 + 3 * s], [x - 6 * c, y + 2.4 + 3 * s], [x, y + 4]], tone);
      poly([[x, y], [x + 7 * c, y - 2.4 - 3 * s], [x + 6 * c, y + 2.4 - 3 * s], [x, y + 4]], tone);
      poly([[x, y + 0.6], [x - 5.6 * c, y - 1.2 + 2.4 * s], [x - 5 * c, y + 1 + 2.4 * s], [x, y + 2.6]], 1);
      poly([[x, y + 0.6], [x + 5.6 * c, y - 1.2 - 2.4 * s], [x + 5 * c, y + 1 - 2.4 * s], [x, y + 2.6]], 1);
      line(x, y + 0.6, x, y + 3, 0, 1.5);
    });
  }
  function scene(f) {
    const ph = f / N * TAU;
    stamp(hall);
    stamp(stairs[0]);
    stamp(post);
    stamp(stairs[1]);
    stamp(floor);
    [[16, 34, 0, 0.1], [52, 29, 2, 0.35], [52, 49, 4, 0.15], [18, 17, 1, 0.25]].forEach((q) => {
      book(q[0], q[1] + Math.sin(ph + q[2]) * 2.5, Math.sin(ph * 2 + q[2]) * 0.55, q[3]);
    });
    rim();
    for (let k = 0; k < 14; k++) {
      const u = (f / N + k * 0.173) % 1;
      const x = 24 + (k * 13) % 22 + Math.sin(u * TAU + k) * 2, y = 52 - u * 24 - (k % 4) * 2;
      bead(x, y, 0.35);
    }
    spark(30, 13, f % 24 < 10 ? 2.4 : 1.2);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return grand_library_hall_mono;
},
function(){
const sea_cave_mono = (() => {
  // 海食洞 1bit 12fps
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

  const cliff = bake(() => {
    part(() => {
      poly([[6, 54], [7, 26], [11, 22], [12, 13], [20, 11], [24, 6], [36, 8], [43, 5], [53, 10], [55, 18], [60, 22], [62, 54]], (x, y) => {
        const v = x * 0.9 + Math.sin(y * 0.3) * 3;
        const m = ((v % 8) + 8) % 8;
        let t = Math.floor(v / 8) % 2 ? 0.66 : 0.86;
        if (m < 1.2) t = 0.25;
        if (x > 49) t *= 0.55;
        if (((y + Math.sin(x * 0.25) * 2) % 11) < 0.9) t = 0.15;
        return t;
      });
      for (const q of [[13, 14, 19, 13], [25, 8, 33, 9], [44, 7, 51, 11], [7, 27, 10, 24]]) line(q[0], q[1], q[2], q[3], 1, 2);
    });
    part(() => {
      for (const q of [[15, 12, 5], [22, 9, 4], [29, 8, 6], [40, 7, 5], [48, 8, 5], [55, 18, 4]]) {
        part(() => { ball(q[0], q[1], q[2], 2.8, 0.1, 0.75); }, 1);
      }
    });
    part(() => {
      ell(32, 39, 18, 18, 0.4);
      ell(32, 40, 15.5, 16, 0.2);
      ell(33, 41, 13, 14, 0.07);
      ell(34, 43, 9, 10, 0);
    });
    line(19, 34, 24, 26, 1, 2); line(25, 25, 31, 23, 0.8, 2);
    for (const q of [[31, 47.5, 37, 47.5], [29, 49.5, 33, 49.5], [36, 49.5, 40, 49.5]]) line(q[0], q[1], q[2], q[3], 0.8, 1.6);
  });
  function scene(f) {
    const ph = f / N * TAU;
    stamp(cliff);
    const swell = Math.sin(ph);
    const surf = (x) => 48 + Math.sin(x * 0.3 - ph * 2) * 1.5 - swell * 2;
    part(() => {
      rect(5, 43, 59, 21, (x, y) => {
        const top = surf(x);
        if (y < top) return null;
        const nx = (x - 34) / 28.8, ny = (y - 48) / 14.5;
        if (y > 48 && nx * nx + ny * ny > 1) return null;
        const v = y - top;
        if (v < 2) return 0.9;
        if (v < 5) return 0.55;
        return Math.sin(x * 0.4 + y * 0.9 - ph) > 0.55 ? 0.65 : v < 9 ? 0.28 : 0.1;
      });
    });
    for (let x = 7; x <= 60; x += 1) {
      if (Math.sin(x * 0.55 + ph * 2) > 0.2) line(x, surf(x), x + 1, surf(x + 1), 1, 3);
    }
    const burst = Math.max(0, swell);
    for (const s of [14, 52]) {
      part(() => {
        for (let k = 0; k < 5; k++) ell(s - 6 + k * 3, surf(s - 6 + k * 3) + 1, 2.2 + burst, 1.4 + burst * (k % 2 ? 2 : 1), 1);
      });
    }
    for (let k = 0; k < 4; k++) {
      const x = 18 + k * 11 + Math.sin(ph + k) * 2, y = 55 + (k % 2) * 3;
      line(x, y, x + 4, y, 1, 2);
    }
    rim();
    for (const s of [14, 52]) {
      for (let i = 0; i < 7; i++) {
        const u = (f / N * 2 + i / 7) % 1;
        bead(s + (i - 3) * 2.2 * (0.5 + u), 46 - Math.sin(u * Math.PI) * 9 - (i % 2) * 2, i % 2 ? 0.8 : 0.45);
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return sea_cave_mono;
}
]);
