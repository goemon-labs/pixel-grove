window.pixelBatch("4521-mono",[
function(){
const smart_watch_mono = (() => {
  // スマートウォッチ 1bit 12fps
  // ---- 1bit 描画キット（72単位の設計座標を156pxへ、濃淡は4x4の網点） ----
  const S = 156, K = S / 72, NN = S * S, PI = Math.PI, TAU = PI * 2;
  const { sin, cos, round, abs, hypot, floor, ceil, max, min, sqrt, atan2 } = Math;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (c, u) => c[0] + (c[c.length - 1] - c[0]) * clamp(u, 0, 1);
  const rnd = (x, y) => {
    let h = Math.imul(round(x), 374761393) + Math.imul(round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const pool = [];
  function mk() {
    return pool.pop() || { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function free(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
    pool.push(L);
  }
  function put(L, x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  let cur = mk();
  const post = [];

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const devX = X => (36 + (X - 36) * Z + DX + 0.5) * K - 0.5;
  const devY = Y => (36 + (Y - 36) * Z + DY + 0.5) * K - 0.5;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(devX(OX + TX + dx * CA - dy * SA)), round(devY(OY + TY + dx * SA + dy * CA))];
  }

  // fn(lx, ly, px, py) は濃さ 0(黒)..1(白) / B / W / null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = devX(OX + TX + cx * CA - cy * SA), Y = devY(OY + TY + cx * SA + cy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    const xa = max(1, floor(a) - 1), xb = min(S - 2, ceil(c) + 1);
    const ya = max(1, floor(b) - 1), yb = min(S - 2, ceil(d) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = 36 + ((y + 0.5) / K - 0.5 - DY - 36) / Z - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = 36 + ((x + 0.5) / K - 0.5 - DX - 36) / Z - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(cur, x, y, v < 0 ? 0 : v);
      }
    }
  }
  // 楕円。[暗,明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j, nx, ny);
      return mix(c, (-0.45 * nx - 0.55 * ny + 0.7 * sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    shape(a, b, e, f, (x, y, i, j) => {
      if (!inside(p, x, y)) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, i, j) => {
      const dx = max(x + r - lx, lx - x1 + r, 0), dy = max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      return mix(c, 1 - ((lx - x) / w + (ly - y) / h) / 2);
    });
  }
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, i, j) => {
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return mix(c, 1.02 - abs(u - 0.3) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - m, min(y0, y1) - m, max(x0, x1) + m, max(y0, y1) + m, (x, y, i, j) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.05) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c);
  }
  // 太さを画面pxで指定する線
  function ln(x0, y0, x1, y1, c = B, w = 2) {
    const [a, b] = world(x0, y0), [e, f] = world(x1, y1);
    const n = max(abs(e - a), abs(f - b), 1), lo = -floor((w - 1) / 2), hi = lo + w - 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a + (e - a) * k / n), y = round(b + (f - b) * k / n);
      for (let j = lo; j <= hi; j++) for (let i = lo; i <= hi; i++) put(cur, x + i, y + j, c);
    }
  }
  const lines = (p, c, w) => { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  // 画面px半径の丸点
  function dot(x, y, r, c = B) {
    const [X, Y] = world(x, y), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(cur, X + i, Y + j, c);
  }

  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) o.push(j * S + i);
      discs[r] = o;
    }
    return discs[r];
  }
  // top を base に重ね、境目に黒い輪郭を入れる
  function stamp(top, ox = 0, oy = 0, seam = 2) {
    const s = top.t, d = cur.t, mx = round(ox * K * Z), my = round(oy * K * Z), ring = disc(seam);
    const shift = my * S + mx;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !seam) continue;
        if (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0) continue;
        for (let k = 0; k < ring.length; k++) {
          const j = i + ring[k];
          if (s[j] < 0 && d[j + shift] >= 0) d[j + shift] = B;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const v = s[y * S + x];
        if (v >= 0) put(cur, x + mx, y + my, v);
      }
    }
  }
  // fn の絵だけを別の面に描いて返す
  function grab(fn) {
    const base = cur;
    cur = mk();
    fn();
    const top = cur;
    cur = base;
    return top;
  }
  function layer(fn, seam = 2) {
    const top = grab(fn);
    stamp(top, 0, 0, seam);
    free(top);
  }

  // ---- 外周の輪郭より後に描く効果 ----
  function set(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(X, Y, r, c) {
    const n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(X + i, Y + j, c);
  }
  // きらめき（r は 1〜4）
  function spark(x, y, r) {
    const [X, Y] = world(x, y), n = round(r * 2.2) + 1;
    post.push(() => {
      for (let i = -n - 1; i <= n + 1; i++) {
        for (let k = -1; k <= 1; k++) { set(X + i, Y + k, BLACK); set(X + k, Y + i, BLACK); }
      }
      for (let i = -n; i <= n; i++) { set(X + i, Y, WHITE); set(X, Y + i, WHITE); }
      if (n > 3) for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { set(X + i, Y + j, WHITE); set(X + i * 2, Y + j * 2, BLACK); }
    });
  }
  // 湯気・煙・雪・しぶき（白い玉に黒縁）
  function puff(x, y, r, fill = WHITE, rim = BLACK) {
    const [X, Y] = world(x, y), n = max(1, r * K * Z);
    post.push(() => { blob(X, Y, n + 1.4, rim); blob(X, Y, n, fill); });
  }
  // 黒い効果線（白い縁取り付き）
  function stroke(p, w = 2, c = BLACK, halo = WHITE) {
    const q = p.map(v => world(v[0], v[1]));
    post.push(() => {
      for (const [r, col] of [[w / 2 + 1, halo], [w / 2, c]]) {
        for (let s = 1; s < q.length; s++) {
          const [a, b] = q[s - 1], [e, f] = q[s], n = max(abs(e - a), abs(f - b), 1);
          for (let k = 0; k <= n; k++) blob(round(a + (e - a) * k / n), round(b + (f - b) * k / n), r, col);
        }
      }
    });
  }

  function begin() {
    free(cur);
    cur = mk();
    post.length = 0;
    xf();
    fit(1);
  }
  function finish() {
    const t = cur.t, ring = disc(3), edge = [];
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) edge.push(i);
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v === W || (v !== B && v > TH[(y & 3) * 4 + (x & 3)]) ? WHITE : BLACK;
      }
    }
    for (const i of edge) {
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < ring.length; k++) {
        const j = i + ring[k];
        if (t[j] < 0 && x > 3 && y > 3 && x < S - 4 && y < S - 4) out[j] = BLACK;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  // 紺のバンド（穴あきの樹脂地）
  const band = v => (x, y, i, j) => v + (i % 3 === 0 && j % 3 === 0 ? 0.35 : 0);
  function scene(f, t, ph) {
    fit(0.915);
    layer(() => {
      poly([[25, 4], [47, 4], [50, 20], [22, 20]], band(0.2));
      poly([[22, 52], [50, 52], [47, 68], [25, 68]], band(0.14));
      ln(27.6, 6, 25, 17, W, 2);
      ln(44.4, 6, 47, 17, 0.6, 1);
      ln(25, 55, 27, 66, W, 2);
      for (const y of [56, 60, 64]) { ell(36, y, 1.9, 1.4, B); ln(35, y + 1.6, 37, y + 1.6, W, 1); }
      ln(25, 9, 47, 9, B, 2);
    });
    // 側面ボタン
    layer(() => {
      box(57, 25, 5, 9, [0.4, 1.15], 1);
      for (let y = 27; y < 33; y += 2) ln(57, y, 61, y, B, 1);
      box(58, 40, 3, 8, 0.55, 1);
    });
    // 本体
    layer(() => {
      box(14, 14, 45, 44, (x, y) => {
        const d = (x - 36) + (y - 36);
        return d < -26 ? W : d < -4 ? 0.62 : d < 24 ? 0.34 : 0.55;
      }, 11);
    });
    box(16.4, 16.4, 40, 39, W, 8.6);
    box(17, 17, 39, 38, B, 8);
    ln(22, 19, 31, 19, 0.4, 1);
    // 三重の輪（外=白, 中=市松, 内=細い網点）
    const rings = [[16, () => W, 0], [12, (i, j) => (((i >> 1) + (j >> 1)) % 2 ? W : 0.1), 1.7], [8, (i, j) => (i % 3 === 0 ? 0 : W), 3.4]];
    for (const [r, on, p] of rings) {
      const amount = 0.55 + 0.4 * sin(ph - p);
      shape(36 - r - 2, 36 - r - 2, 36 + r + 2, 36 + r + 2, (x, y, i, j) => {
        const d = hypot(x - 36, y - 36);
        if (d > r + 1.2 || d < r - 1.7) return null;
        const a = ((atan2(x - 36, 36 - y) / TAU) + 1) % 1;
        return a <= amount ? on(i, j) : (i % 3 === 0 && j % 3 === 0 ? W : B);
      });
      const a = amount * TAU, ex = 36 + sin(a) * (r - 0.3), ey = 36 - cos(a) * (r - 0.3);
      ell(ex, ey, 1.9, 1.9, W);
      dot(ex, ey, 1, B);
    }
    // 中央の心拍
    const beat = f % 12 < 3;
    const hs = beat ? 1.25 : 1;
    ell(36 - 1.6 * hs, 35.2, 2 * hs, 2 * hs, W);
    ell(36 + 1.6 * hs, 35.2, 2 * hs, 2 * hs, W);
    poly([[36 - 3.5 * hs, 35.8], [36 + 3.5 * hs, 35.8], [36, 35.8 + 3.6 * hs]], W);
    // 通知の点
    const q = (f % 24) / 24;
    const bounce = round(abs(sin(q * PI * 2)) * 5 * (1 - q) * 2) / 2;
    layer(() => {
      ell(55, 17 - bounce, 5.5, 5.5, [0.75, 1.2]);
      ln(55, 14.4 - bounce, 55, 17.6 - bounce, B, 3);
      dot(55, 20 - bounce, 1.4, B);
    }, 3);
    if (f % 24 < 8) {
      const k = (f % 24) / 3;
      for (const [dx, dy] of [[0.75, -0.75], [1, 0], [0, -1]]) {
        stroke([[55 + dx * (8 + k), 16 - bounce + dy * (8 + k)], [55 + dx * (10 + k), 16 - bounce + dy * (10 + k)]], 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return smart_watch_mono;
},
function(){
const agate_slice_mono = (() => {
  // 瑪瑙の輪切り 1bit 12fps
  // ---- 1bit 描画キット（72単位の設計座標を156pxへ、濃淡は4x4の網点） ----
  const S = 156, K = S / 72, NN = S * S, PI = Math.PI, TAU = PI * 2;
  const { sin, cos, round, abs, hypot, floor, ceil, max, min, sqrt, atan2 } = Math;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (c, u) => c[0] + (c[c.length - 1] - c[0]) * clamp(u, 0, 1);
  const rnd = (x, y) => {
    let h = Math.imul(round(x), 374761393) + Math.imul(round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const pool = [];
  function mk() {
    return pool.pop() || { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function free(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
    pool.push(L);
  }
  function put(L, x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  let cur = mk();
  const post = [];

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const devX = X => (36 + (X - 36) * Z + DX + 0.5) * K - 0.5;
  const devY = Y => (36 + (Y - 36) * Z + DY + 0.5) * K - 0.5;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(devX(OX + TX + dx * CA - dy * SA)), round(devY(OY + TY + dx * SA + dy * CA))];
  }

  // fn(lx, ly, px, py) は濃さ 0(黒)..1(白) / B / W / null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = devX(OX + TX + cx * CA - cy * SA), Y = devY(OY + TY + cx * SA + cy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    const xa = max(1, floor(a) - 1), xb = min(S - 2, ceil(c) + 1);
    const ya = max(1, floor(b) - 1), yb = min(S - 2, ceil(d) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = 36 + ((y + 0.5) / K - 0.5 - DY - 36) / Z - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = 36 + ((x + 0.5) / K - 0.5 - DX - 36) / Z - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(cur, x, y, v < 0 ? 0 : v);
      }
    }
  }
  // 楕円。[暗,明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j, nx, ny);
      return mix(c, (-0.45 * nx - 0.55 * ny + 0.7 * sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    shape(a, b, e, f, (x, y, i, j) => {
      if (!inside(p, x, y)) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, i, j) => {
      const dx = max(x + r - lx, lx - x1 + r, 0), dy = max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      return mix(c, 1 - ((lx - x) / w + (ly - y) / h) / 2);
    });
  }
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, i, j) => {
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return mix(c, 1.02 - abs(u - 0.3) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - m, min(y0, y1) - m, max(x0, x1) + m, max(y0, y1) + m, (x, y, i, j) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.05) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c);
  }
  // 太さを画面pxで指定する線
  function ln(x0, y0, x1, y1, c = B, w = 2) {
    const [a, b] = world(x0, y0), [e, f] = world(x1, y1);
    const n = max(abs(e - a), abs(f - b), 1), lo = -floor((w - 1) / 2), hi = lo + w - 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a + (e - a) * k / n), y = round(b + (f - b) * k / n);
      for (let j = lo; j <= hi; j++) for (let i = lo; i <= hi; i++) put(cur, x + i, y + j, c);
    }
  }
  const lines = (p, c, w) => { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  // 画面px半径の丸点
  function dot(x, y, r, c = B) {
    const [X, Y] = world(x, y), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(cur, X + i, Y + j, c);
  }

  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) o.push(j * S + i);
      discs[r] = o;
    }
    return discs[r];
  }
  // top を base に重ね、境目に黒い輪郭を入れる
  function stamp(top, ox = 0, oy = 0, seam = 2) {
    const s = top.t, d = cur.t, mx = round(ox * K * Z), my = round(oy * K * Z), ring = disc(seam);
    const shift = my * S + mx;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !seam) continue;
        if (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0) continue;
        for (let k = 0; k < ring.length; k++) {
          const j = i + ring[k];
          if (s[j] < 0 && d[j + shift] >= 0) d[j + shift] = B;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const v = s[y * S + x];
        if (v >= 0) put(cur, x + mx, y + my, v);
      }
    }
  }
  // fn の絵だけを別の面に描いて返す
  function grab(fn) {
    const base = cur;
    cur = mk();
    fn();
    const top = cur;
    cur = base;
    return top;
  }
  function layer(fn, seam = 2) {
    const top = grab(fn);
    stamp(top, 0, 0, seam);
    free(top);
  }

  // ---- 外周の輪郭より後に描く効果 ----
  function set(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(X, Y, r, c) {
    const n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(X + i, Y + j, c);
  }
  // きらめき（r は 1〜4）
  function spark(x, y, r) {
    const [X, Y] = world(x, y), n = round(r * 2.2) + 1;
    post.push(() => {
      for (let i = -n - 1; i <= n + 1; i++) {
        for (let k = -1; k <= 1; k++) { set(X + i, Y + k, BLACK); set(X + k, Y + i, BLACK); }
      }
      for (let i = -n; i <= n; i++) { set(X + i, Y, WHITE); set(X, Y + i, WHITE); }
      if (n > 3) for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { set(X + i, Y + j, WHITE); set(X + i * 2, Y + j * 2, BLACK); }
    });
  }
  // 湯気・煙・雪・しぶき（白い玉に黒縁）
  function puff(x, y, r, fill = WHITE, rim = BLACK) {
    const [X, Y] = world(x, y), n = max(1, r * K * Z);
    post.push(() => { blob(X, Y, n + 1.4, rim); blob(X, Y, n, fill); });
  }
  // 黒い効果線（白い縁取り付き）
  function stroke(p, w = 2, c = BLACK, halo = WHITE) {
    const q = p.map(v => world(v[0], v[1]));
    post.push(() => {
      for (const [r, col] of [[w / 2 + 1, halo], [w / 2, c]]) {
        for (let s = 1; s < q.length; s++) {
          const [a, b] = q[s - 1], [e, f] = q[s], n = max(abs(e - a), abs(f - b), 1);
          for (let k = 0; k <= n; k++) blob(round(a + (e - a) * k / n), round(b + (f - b) * k / n), r, col);
        }
      }
    });
  }

  function begin() {
    free(cur);
    cur = mk();
    post.length = 0;
    xf();
    fit(1);
  }
  function finish() {
    const t = cur.t, ring = disc(3), edge = [];
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) edge.push(i);
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v === W || (v !== B && v > TH[(y & 3) * 4 + (x & 3)]) ? WHITE : BLACK;
      }
    }
    for (const i of edge) {
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < ring.length; k++) {
        const j = i + ring[k];
        if (t[j] < 0 && x > 3 && y > 3 && x < S - 4 && y < S - 4) out[j] = BLACK;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const edge = a => 1 + 0.06 * sin(a * 3 + 1) + 0.04 * sin(a * 5 + 2) + 0.02 * sin(a * 11);
  // 石の外形と縞の位置は固定なので画素ごとに一度だけ計算
  fit(0.95);
  const info = (x, y, cy) => {
    const nx = (x - 36) / 31, ny = (y - cy) / 27;
    const a = atan2(ny, nx);
    return [a, hypot(nx, ny) / edge(a)];
  };
  const side = grab(() => {
    shape(2, 4, 70, 70, (x, y, i, j) => {
      if (info(x, y, 39)[1] > 1) return null;
      return rnd(i >> 1, j >> 1) > 0.8 ? 0.7 : x < 30 ? 0.35 : 0.14;
    });
  });
  const cells = [];
  const face = grab(() => {
    shape(2, 2, 70, 68, (x, y, i, j) => {
      const [a, d] = info(x, y, 34);
      if (d > 1) return null;
      const w = d + 0.028 * sin(a * 7 + d * 9) + 0.015 * sin(a * 13);
      cells.push([i, j, w, 0.62 - (x - 36) / 90 - (y - 34) / 80]);
      return 0.5;
    });
  });
  const BANDS = [
    [0.93, (v, i, j) => (rnd(i, j) > 0.8 ? 0.75 : v * 0.35)],
    [0.90, () => B],
    [0.84, v => v * 0.75],
    [0.79, v => v + 0.6],
    [0.69, (v, i, j) => ((i + j) % 4 === 0 ? 0.1 : v * 0.8)],
    [0.64, v => v + 0.6],
    [0.54, v => v * 0.7],
    [0.49, () => 0.1],
    [0.40, v => v + 0.4],
    [0.37, () => 0.15],
    [0.31, v => v * 0.8],
    [-1, v => v + 0.25]
  ];
  function scene(f, t, ph) {
    fit(0.95);
    stamp(side, 0, 0, 0);
    stamp(face, 0, 0, 2);
    const tone = cur.t;
    for (let k = 0; k < cells.length; k++) {
      const c = cells[k], w = c[2];
      const glow = (((w * 2.2 - f / 24) % 1) + 1) % 1 < 0.13 ? 0.42 : 0;
      let b = 0;
      while (w <= BANDS[b][0]) b++;
      const v = BANDS[b][1](c[3], c[0], c[1]);
      tone[c[1] * S + c[0]] = v === B ? (glow ? W : B) : clamp(v + glow, 0, 1);
    }
    // 中央の水晶粒
    [[31, 33, 5], [39, 31, 5.5], [36, 38, 5], [43, 36, 4], [33, 39, 3.5]].forEach(([x, y, r], i) => {
      layer(() => {
        poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], 0.85);
        poly([[x, y - r], [x, y], [x - r, y]], W);
        poly([[x, y], [x + r, y], [x, y + r]], i % 2 ? 0.25 : 0.5);
        ln(x, y - r, x, y + r, 0.4, 1);
      });
    });
    // 巡る光
    for (let k = 1; k < 7; k++) {
      const b = ph - k * 0.11;
      puff(36 + cos(b) * 24.5 * edge(b), 34 + sin(b) * 21 * edge(b), k < 3 ? 0.9 : 0.4);
    }
    spark(36 + cos(ph) * 24.5 * edge(ph), 34 + sin(ph) * 21 * edge(ph), 3);
    const tw = [[30, 31], [41, 29], [37, 41]][floor(f / 16) % 3];
    if (f % 16 < 8) spark(tw[0], tw[1], f % 16 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return agate_slice_mono;
},
function(){
const hand_mirror_mono = (() => {
  // 手鏡 1bit 12fps
  // ---- 1bit 描画キット（72単位の設計座標を156pxへ、濃淡は4x4の網点） ----
  const S = 156, K = S / 72, NN = S * S, PI = Math.PI, TAU = PI * 2;
  const { sin, cos, round, abs, hypot, floor, ceil, max, min, sqrt, atan2 } = Math;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (c, u) => c[0] + (c[c.length - 1] - c[0]) * clamp(u, 0, 1);
  const rnd = (x, y) => {
    let h = Math.imul(round(x), 374761393) + Math.imul(round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const pool = [];
  function mk() {
    return pool.pop() || { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function free(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
    pool.push(L);
  }
  function put(L, x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  let cur = mk();
  const post = [];

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const devX = X => (36 + (X - 36) * Z + DX + 0.5) * K - 0.5;
  const devY = Y => (36 + (Y - 36) * Z + DY + 0.5) * K - 0.5;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(devX(OX + TX + dx * CA - dy * SA)), round(devY(OY + TY + dx * SA + dy * CA))];
  }

  // fn(lx, ly, px, py) は濃さ 0(黒)..1(白) / B / W / null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = devX(OX + TX + cx * CA - cy * SA), Y = devY(OY + TY + cx * SA + cy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    const xa = max(1, floor(a) - 1), xb = min(S - 2, ceil(c) + 1);
    const ya = max(1, floor(b) - 1), yb = min(S - 2, ceil(d) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = 36 + ((y + 0.5) / K - 0.5 - DY - 36) / Z - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = 36 + ((x + 0.5) / K - 0.5 - DX - 36) / Z - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(cur, x, y, v < 0 ? 0 : v);
      }
    }
  }
  // 楕円。[暗,明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j, nx, ny);
      return mix(c, (-0.45 * nx - 0.55 * ny + 0.7 * sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    shape(a, b, e, f, (x, y, i, j) => {
      if (!inside(p, x, y)) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, i, j) => {
      const dx = max(x + r - lx, lx - x1 + r, 0), dy = max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      return mix(c, 1 - ((lx - x) / w + (ly - y) / h) / 2);
    });
  }
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, i, j) => {
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return mix(c, 1.02 - abs(u - 0.3) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - m, min(y0, y1) - m, max(x0, x1) + m, max(y0, y1) + m, (x, y, i, j) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.05) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c);
  }
  // 太さを画面pxで指定する線
  function ln(x0, y0, x1, y1, c = B, w = 2) {
    const [a, b] = world(x0, y0), [e, f] = world(x1, y1);
    const n = max(abs(e - a), abs(f - b), 1), lo = -floor((w - 1) / 2), hi = lo + w - 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a + (e - a) * k / n), y = round(b + (f - b) * k / n);
      for (let j = lo; j <= hi; j++) for (let i = lo; i <= hi; i++) put(cur, x + i, y + j, c);
    }
  }
  const lines = (p, c, w) => { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  // 画面px半径の丸点
  function dot(x, y, r, c = B) {
    const [X, Y] = world(x, y), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(cur, X + i, Y + j, c);
  }

  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) o.push(j * S + i);
      discs[r] = o;
    }
    return discs[r];
  }
  // top を base に重ね、境目に黒い輪郭を入れる
  function stamp(top, ox = 0, oy = 0, seam = 2) {
    const s = top.t, d = cur.t, mx = round(ox * K * Z), my = round(oy * K * Z), ring = disc(seam);
    const shift = my * S + mx;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !seam) continue;
        if (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0) continue;
        for (let k = 0; k < ring.length; k++) {
          const j = i + ring[k];
          if (s[j] < 0 && d[j + shift] >= 0) d[j + shift] = B;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const v = s[y * S + x];
        if (v >= 0) put(cur, x + mx, y + my, v);
      }
    }
  }
  // fn の絵だけを別の面に描いて返す
  function grab(fn) {
    const base = cur;
    cur = mk();
    fn();
    const top = cur;
    cur = base;
    return top;
  }
  function layer(fn, seam = 2) {
    const top = grab(fn);
    stamp(top, 0, 0, seam);
    free(top);
  }

  // ---- 外周の輪郭より後に描く効果 ----
  function set(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(X, Y, r, c) {
    const n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(X + i, Y + j, c);
  }
  // きらめき（r は 1〜4）
  function spark(x, y, r) {
    const [X, Y] = world(x, y), n = round(r * 2.2) + 1;
    post.push(() => {
      for (let i = -n - 1; i <= n + 1; i++) {
        for (let k = -1; k <= 1; k++) { set(X + i, Y + k, BLACK); set(X + k, Y + i, BLACK); }
      }
      for (let i = -n; i <= n; i++) { set(X + i, Y, WHITE); set(X, Y + i, WHITE); }
      if (n > 3) for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { set(X + i, Y + j, WHITE); set(X + i * 2, Y + j * 2, BLACK); }
    });
  }
  // 湯気・煙・雪・しぶき（白い玉に黒縁）
  function puff(x, y, r, fill = WHITE, rim = BLACK) {
    const [X, Y] = world(x, y), n = max(1, r * K * Z);
    post.push(() => { blob(X, Y, n + 1.4, rim); blob(X, Y, n, fill); });
  }
  // 黒い効果線（白い縁取り付き）
  function stroke(p, w = 2, c = BLACK, halo = WHITE) {
    const q = p.map(v => world(v[0], v[1]));
    post.push(() => {
      for (const [r, col] of [[w / 2 + 1, halo], [w / 2, c]]) {
        for (let s = 1; s < q.length; s++) {
          const [a, b] = q[s - 1], [e, f] = q[s], n = max(abs(e - a), abs(f - b), 1);
          for (let k = 0; k <= n; k++) blob(round(a + (e - a) * k / n), round(b + (f - b) * k / n), r, col);
        }
      }
    });
  }

  function begin() {
    free(cur);
    cur = mk();
    post.length = 0;
    xf();
    fit(1);
  }
  function finish() {
    const t = cur.t, ring = disc(3), edge = [];
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) edge.push(i);
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v === W || (v !== B && v > TH[(y & 3) * 4 + (x & 3)]) ? WHITE : BLACK;
      }
    }
    for (const i of edge) {
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < ring.length; k++) {
        const j = i + ring[k];
        if (t[j] < 0 && x > 3 && y > 3 && x < S - 4 && y < S - 4) out[j] = BLACK;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  const GOLD = [0.2, 1.12];
  // 金の枠と握りは固定
  fit(0.94);
  const frame0 = grab(() => {
    xf(0.7, 36, 36);
    layer(() => {
      seg(36, 47, 36, 65, 3.6, 3, GOLD);
      ell(36, 66, 5.2, 4.4, GOLD);
      ell(36, 56, 4.8, 2.4, GOLD);
      for (const y of [59, 61.4]) ln(33.4, y, 38.6, y, B, 1);
    });
    layer(() => {
      ell(36, 47.5, 8, 4, GOLD);
      ell(31, 47, 3, 3, GOLD);
      ell(41, 47, 3, 3, GOLD);
    });
    layer(() => {
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU;
        layer(() => { ell(36 + cos(a) * 19, 25 + sin(a) * 21, 3.2, 3.2, GOLD); }, 1);
      }
      ell(36, 25, 19.5, 21.5, [0.45, 1]);
      for (let k = 0; k < 24; k++) {
        const a = (k + 0.5) / 24 * TAU;
        dot(36 + cos(a) * 17, 25 + sin(a) * 19, 1.2, B);
        dot(36 + cos(a) * 17 - 0.6, 25 + sin(a) * 19 - 0.6, 0.6, W);
      }
    });
    // 花の彫り
    for (const [x, y] of [[36, 5], [18.5, 25], [53.5, 25], [36, 45]]) {
      layer(() => {
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * TAU - PI / 2;
          layer(() => { ell(x + cos(a) * 2.6, y + sin(a) * 2.6, 2.1, 2.1, [0.75, 1.2]); }, 1);
        }
        layer(() => { ell(x, y, 1.8, 1.8, 0.2); dot(x - 0.4, y - 0.4, 0.6, W); }, 1);
      });
    }
    layer(() => {
      ell(36, 25, 14.5, 16.5, 0.85);
      ell(36, 25, 13, 15, B);
    });
    xf();
  });
  function scene(f, t, ph) {
    fit(0.94);
    stamp(frame0, 0, 0, 0);
    xf(0.7, 36, 36);
    const sweep = ((f + 6) % 48) * 2 - 24;
    shape(23, 10, 49, 40, (x, y) => {
      const nx = (x - 36) / 12, ny = (y - 25) / 14;
      if (nx * nx + ny * ny > 1) return null;
      const d = (x - 36) + (y - 25) * 0.9;
      if (abs(d - sweep) < 2.6) return W;
      if (abs(d - sweep + 6) < 1.1) return W;
      if (abs(abs(d - sweep) - 3.2) < 0.7) return 0.2;
      return 0.64 - nx * 0.22 - ny * 0.3;
    });
    lines([[26.6, 22], [28, 17.6], [31.6, 14]], W, 3);
    ln(27, 26.4, 27.2, 25, W, 3);
    xf();
    const c = f % 48;
    if (c >= 14 && c < 30) spark(46, 18, c < 18 || c > 25 ? 2 : c % 4 < 2 ? 4 : 3);
    for (const [x, y, p] of [[13, 17, 0], [18, 8, 9], [61, 50, 18], [55, 60, 30], [12, 34, 38]]) {
      const s = (f + p) % 24;
      if (s < 9) spark(x, y, s < 3 || s > 5 ? 1 : 2);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return hand_mirror_mono;
},
function(){
const shadow_clone_mono = (() => {
  // 分身の残像 1bit 12fps
  // ---- 1bit 描画キット（72単位の設計座標を156pxへ、濃淡は4x4の網点） ----
  const S = 156, K = S / 72, NN = S * S, PI = Math.PI, TAU = PI * 2;
  const { sin, cos, round, abs, hypot, floor, ceil, max, min, sqrt, atan2 } = Math;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (c, u) => c[0] + (c[c.length - 1] - c[0]) * clamp(u, 0, 1);
  const rnd = (x, y) => {
    let h = Math.imul(round(x), 374761393) + Math.imul(round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const pool = [];
  function mk() {
    return pool.pop() || { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function free(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
    pool.push(L);
  }
  function put(L, x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  let cur = mk();
  const post = [];

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const devX = X => (36 + (X - 36) * Z + DX + 0.5) * K - 0.5;
  const devY = Y => (36 + (Y - 36) * Z + DY + 0.5) * K - 0.5;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(devX(OX + TX + dx * CA - dy * SA)), round(devY(OY + TY + dx * SA + dy * CA))];
  }

  // fn(lx, ly, px, py) は濃さ 0(黒)..1(白) / B / W / null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = devX(OX + TX + cx * CA - cy * SA), Y = devY(OY + TY + cx * SA + cy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    const xa = max(1, floor(a) - 1), xb = min(S - 2, ceil(c) + 1);
    const ya = max(1, floor(b) - 1), yb = min(S - 2, ceil(d) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = 36 + ((y + 0.5) / K - 0.5 - DY - 36) / Z - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = 36 + ((x + 0.5) / K - 0.5 - DX - 36) / Z - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(cur, x, y, v < 0 ? 0 : v);
      }
    }
  }
  // 楕円。[暗,明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j, nx, ny);
      return mix(c, (-0.45 * nx - 0.55 * ny + 0.7 * sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    shape(a, b, e, f, (x, y, i, j) => {
      if (!inside(p, x, y)) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, i, j) => {
      const dx = max(x + r - lx, lx - x1 + r, 0), dy = max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      return mix(c, 1 - ((lx - x) / w + (ly - y) / h) / 2);
    });
  }
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, i, j) => {
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return mix(c, 1.02 - abs(u - 0.3) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - m, min(y0, y1) - m, max(x0, x1) + m, max(y0, y1) + m, (x, y, i, j) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.05) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c);
  }
  // 太さを画面pxで指定する線
  function ln(x0, y0, x1, y1, c = B, w = 2) {
    const [a, b] = world(x0, y0), [e, f] = world(x1, y1);
    const n = max(abs(e - a), abs(f - b), 1), lo = -floor((w - 1) / 2), hi = lo + w - 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a + (e - a) * k / n), y = round(b + (f - b) * k / n);
      for (let j = lo; j <= hi; j++) for (let i = lo; i <= hi; i++) put(cur, x + i, y + j, c);
    }
  }
  const lines = (p, c, w) => { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  // 画面px半径の丸点
  function dot(x, y, r, c = B) {
    const [X, Y] = world(x, y), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(cur, X + i, Y + j, c);
  }

  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) o.push(j * S + i);
      discs[r] = o;
    }
    return discs[r];
  }
  // top を base に重ね、境目に黒い輪郭を入れる
  function stamp(top, ox = 0, oy = 0, seam = 2) {
    const s = top.t, d = cur.t, mx = round(ox * K * Z), my = round(oy * K * Z), ring = disc(seam);
    const shift = my * S + mx;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !seam) continue;
        if (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0) continue;
        for (let k = 0; k < ring.length; k++) {
          const j = i + ring[k];
          if (s[j] < 0 && d[j + shift] >= 0) d[j + shift] = B;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const v = s[y * S + x];
        if (v >= 0) put(cur, x + mx, y + my, v);
      }
    }
  }
  // fn の絵だけを別の面に描いて返す
  function grab(fn) {
    const base = cur;
    cur = mk();
    fn();
    const top = cur;
    cur = base;
    return top;
  }
  function layer(fn, seam = 2) {
    const top = grab(fn);
    stamp(top, 0, 0, seam);
    free(top);
  }

  // ---- 外周の輪郭より後に描く効果 ----
  function set(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(X, Y, r, c) {
    const n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(X + i, Y + j, c);
  }
  // きらめき（r は 1〜4）
  function spark(x, y, r) {
    const [X, Y] = world(x, y), n = round(r * 2.2) + 1;
    post.push(() => {
      for (let i = -n - 1; i <= n + 1; i++) {
        for (let k = -1; k <= 1; k++) { set(X + i, Y + k, BLACK); set(X + k, Y + i, BLACK); }
      }
      for (let i = -n; i <= n; i++) { set(X + i, Y, WHITE); set(X, Y + i, WHITE); }
      if (n > 3) for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { set(X + i, Y + j, WHITE); set(X + i * 2, Y + j * 2, BLACK); }
    });
  }
  // 湯気・煙・雪・しぶき（白い玉に黒縁）
  function puff(x, y, r, fill = WHITE, rim = BLACK) {
    const [X, Y] = world(x, y), n = max(1, r * K * Z);
    post.push(() => { blob(X, Y, n + 1.4, rim); blob(X, Y, n, fill); });
  }
  // 黒い効果線（白い縁取り付き）
  function stroke(p, w = 2, c = BLACK, halo = WHITE) {
    const q = p.map(v => world(v[0], v[1]));
    post.push(() => {
      for (const [r, col] of [[w / 2 + 1, halo], [w / 2, c]]) {
        for (let s = 1; s < q.length; s++) {
          const [a, b] = q[s - 1], [e, f] = q[s], n = max(abs(e - a), abs(f - b), 1);
          for (let k = 0; k <= n; k++) blob(round(a + (e - a) * k / n), round(b + (f - b) * k / n), r, col);
        }
      }
    });
  }

  function begin() {
    free(cur);
    cur = mk();
    post.length = 0;
    xf();
    fit(1);
  }
  function finish() {
    const t = cur.t, ring = disc(3), edge = [];
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) edge.push(i);
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v === W || (v !== B && v > TH[(y & 3) * 4 + (x & 3)]) ? WHITE : BLACK;
      }
    }
    for (const i of edge) {
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < ring.length; k++) {
        const j = i + ring[k];
        if (t[j] < 0 && x > 3 && y > 3 && x < S - 4 && y < S - 4) out[j] = BLACK;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  // 忍び装束：暗い地に布目
  const cloth = (x, y, i, j) => ((i - j + 400) % 5 === 0 ? 0.45 : 0.1);
  function ninja(x, y, sway) {
    for (const s of [-1, 1]) {
      layer(() => {
        seg(x + s * 4, y + 12, x + s * 10, y + 19, 4, 3, cloth);
        seg(x + s * 10, y + 19, x + s * 11, y + 25, 3, 2.6, cloth);
        ell(x + s * 12.5, y + 27, 4.2, 2.2, 0.06);
        ln(x + s * 9, y + 21, x + s * 12, y + 20, W, 2);
        ln(x + s * 9.6, y + 23, x + s * 12.4, y + 22, W, 2);
        ln(x + s * 11, y + 26, x + s * 15, y + 26.4, 0.6, 1);
      });
    }
    // マフラー
    layer(() => {
      path([[x - 4, y - 7], [x - 14, y - 6 + sway], [x - 21, y - 10 - sway]], 2.6, 0.55);
      path([[x - 6, y - 6], [x - 13, y - 1 - sway], [x - 19, y + 1 + sway]], 1.8, 0.55);
      lines([[x - 5, y - 8], [x - 14, y - 7.4 + sway], [x - 20, y - 11 - sway]], W, 1);
    });
    layer(() => {
      poly([[x - 9, y - 6], [x + 9, y - 6], [x + 7, y + 14], [x - 7, y + 14]], cloth);
      ln(x - 8.4, y - 5, x - 6.6, y + 13, 0.75, 2);
    });
    box(x - 7, y + 8, 15, 3, 0.7, 0);
    ln(x - 5, y - 4, x + 3, y + 7, W, 2);
    // 頭巾と顔
    layer(() => {
      ell(x, y - 15, 11, 10.5, [0.02, 0.45]);
    });
    layer(() => { box(x - 7, y - 17, 15, 7, [0.85, 1.2], 2); }, 1);
    for (const s of [-3, 4]) {
      ell(x + s - 0.4, y - 13.6, 1.1, 1.7, B);
      dot(x + s - 0.8, y - 14.4, 0.6, W);
      ln(x + s - 2 * Math.sign(s), y - 17, x + s + Math.sign(s), y - 16, B, 2);
    }
    // 鉢金
    layer(() => {
      box(x - 9, y - 22, 19, 4, (lx, ly) => (ly < y - 20.6 ? W : 0.6), 1);
      ln(x, y - 21, x + 1, y - 20, B, 3);
      dot(x - 7, y - 20.4, 0.6, B); dot(x + 7.4, y - 20.4, 0.6, B);
    });
    // 印を結ぶ手
    layer(() => {
      seg(x - 8, y - 3, x - 11, y + 4, 3, 2.6, [0.05, 0.6]);
      seg(x - 11, y + 4, x - 1, y + 3, 2.6, 2.4, [0.05, 0.6]);
      seg(x + 8, y - 3, x + 11, y + 4, 3, 2.6, [0.05, 0.6]);
      seg(x + 11, y + 4, x + 1, y + 3, 2.6, 2.4, [0.05, 0.6]);
    });
    layer(() => {
      ell(x, y + 3, 3.4, 3, [0.8, 1.15]);
      seg(x, y - 3, x, y + 1, 1.3, 1.3, W);
      ln(x - 2.6, y + 3, x + 2.6, y + 3, B, 1);
      ln(x, y + 3, x, y + 5.6, B, 1);
    });
  }
  // 分身の原形は揺れ幅ごとに一度だけ描き、以後は位置をずらして使う
  const ghosts = new Map();
  function ghost(sway) {
    let list = ghosts.get(sway);
    if (list) return list;
    list = [];
    fit(0.79);
    const made = grab(() => ninja(36, 36, sway));
    const s = made.t;
    for (let y = made.y0; y <= made.y1; y++) {
      for (let x = made.x0; x <= made.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0) continue;
        const rim = s[i - 1] < 0 || s[i + 1] < 0 || s[i - S] < 0 || s[i + S] < 0;
        list.push([x, y, rim, rim || s[i] === B || s[i] < 0.3 ? BLACK : WHITE]);
      }
    }
    free(made);
    ghosts.set(sway, list);
    return list;
  }
  function scene(f, t, ph) {
    const sway = round(sin(ph * 4) * 2);
    const shake = f % 4 < 2 ? 0 : (floor(f / 4) % 2 ? 1 : -1);
    const open = f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : f < 42 ? 0 : (f - 42) / 6;
    // 分身は輪郭と市松抜きの薄い影で半透明を表す(外周の太い輪郭より後に描く)
    const clone = (dx, dy, odd) => {
      if (open < 0.15) return;
      const list = ghost(-sway), mx = round(dx * 0.79 * K), my = round(dy * 0.79 * K);
      post.push(() => {
        for (const [x, y, rim, c] of list) {
          const X = x + mx, Y = y + my;
          if ((rim || (X + Y) % 2 === odd) && !out[Y * S + X]) set(X, Y, c);
        }
      });
    };
    fit(0.79);
    clone(-17 * open, 1, 0);
    clone(18 * open, 1, 1);
    clone(sin(ph * 3) * 6 * open, -9 * open, 0);
    // 本体(分身より手前)
    fit(0.875);
    layer(() => ninja(36 + shake, 37, sway), 3);
    fit(1);
    // 地面の影と煙
    ln(18, 66.4, 54, 66.4, B, 2);
    ln(24, 68, 48, 68, B, 1);
    if (f >= 32 && f < 46) {
      const q = (f - 32) / 14;
      for (let i = 0; i < 9; i++) {
        const s = i - 4;
        puff(36 + s * (4 + q * 4), 61 - (i % 3) * 4 - q * 12, 4.2 * (1 - q) + 0.6);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const q = (t * 3 + i / 4) % 1;
        puff((i < 2 ? 12 : 58) + (i % 2) * 4 + sin(q * TAU) * 2, 63 - q * 6, 2 * (1 - q) + 0.4);
      }
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return shadow_clone_mono;
},
function(){
const dog_sled_mono = (() => {
  // 犬ぞり 1bit 12fps
  // ---- 1bit 描画キット（72単位の設計座標を156pxへ、濃淡は4x4の網点） ----
  const S = 156, K = S / 72, NN = S * S, PI = Math.PI, TAU = PI * 2;
  const { sin, cos, round, abs, hypot, floor, ceil, max, min, sqrt, atan2 } = Math;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff, B = 2, W = 3;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TH = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (c, u) => c[0] + (c[c.length - 1] - c[0]) * clamp(u, 0, 1);
  const rnd = (x, y) => {
    let h = Math.imul(round(x), 374761393) + Math.imul(round(y), 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const pool = [];
  function mk() {
    return pool.pop() || { t: new Float32Array(NN).fill(-1), x0: S, y0: S, x1: -1, y1: -1 };
  }
  function free(L) {
    for (let y = L.y0; y <= L.y1; y++) L.t.fill(-1, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = L.y0 = S; L.x1 = L.y1 = -1;
    pool.push(L);
  }
  function put(L, x, y, v) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    L.t[y * S + x] = v;
    if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
    if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
  }
  let cur = mk();
  const post = [];

  let CA = 1, SA = 0, OX = 0, OY = 0, TX = 0, TY = 0, Z = 1, DX = 0, DY = 0;
  function xf(a = 0, ox = 0, oy = 0, tx = 0, ty = 0) {
    CA = cos(a); SA = sin(a); OX = ox; OY = oy; TX = tx; TY = ty;
  }
  const fit = (z, dx = 0, dy = 0) => { Z = z; DX = dx; DY = dy; };
  const devX = X => (36 + (X - 36) * Z + DX + 0.5) * K - 0.5;
  const devY = Y => (36 + (Y - 36) * Z + DY + 0.5) * K - 0.5;
  function world(x, y) {
    const dx = x - OX, dy = y - OY;
    return [round(devX(OX + TX + dx * CA - dy * SA)), round(devY(OY + TY + dx * SA + dy * CA))];
  }

  // fn(lx, ly, px, py) は濃さ 0(黒)..1(白) / B / W / null を返す
  function shape(x0, y0, x1, y1, fn) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (let k = 0; k < 4; k++) {
      const cx = (k & 1 ? x1 : x0) - OX, cy = (k & 2 ? y1 : y0) - OY;
      const X = devX(OX + TX + cx * CA - cy * SA), Y = devY(OY + TY + cx * SA + cy * CA);
      a = min(a, X); c = max(c, X); b = min(b, Y); d = max(d, Y);
    }
    const xa = max(1, floor(a) - 1), xb = min(S - 2, ceil(c) + 1);
    const ya = max(1, floor(b) - 1), yb = min(S - 2, ceil(d) + 1);
    const isFn = typeof fn === "function";
    for (let y = ya; y <= yb; y++) {
      const dy = 36 + ((y + 0.5) / K - 0.5 - DY - 36) / Z - OY - TY;
      for (let x = xa; x <= xb; x++) {
        const dx = 36 + ((x + 0.5) / K - 0.5 - DX - 36) / Z - OX - TX;
        const lx = OX + dx * CA + dy * SA, ly = OY - dx * SA + dy * CA;
        if (lx < x0 - 0.5 || lx > x1 + 0.5 || ly < y0 - 0.5 || ly > y1 + 0.5) continue;
        const v = isFn ? fn(lx, ly, x, y) : fn;
        if (v !== null) put(cur, x, y, v < 0 ? 0 : v);
      }
    }
  }
  // 楕円。[暗,明] を渡すと左上光源の球面陰影
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, i, j) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j, nx, ny);
      return mix(c, (-0.45 * nx - 0.55 * ny + 0.7 * sqrt(1 - d)) * 0.75 + 0.22);
    });
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9;
    for (const q of p) { a = min(a, q[0]); e = max(e, q[0]); b = min(b, q[1]); f = max(f, q[1]); }
    shape(a, b, e, f, (x, y, i, j) => {
      if (!inside(p, x, y)) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 1 - (0.45 * (x - a) / (e - a || 1) + 0.55 * (y - b) / (f - b || 1)));
    });
  }
  function box(x, y, w, h, c, r = 1) {
    const x1 = x + w - 1, y1 = y + h - 1;
    shape(x, y, x1, y1, (lx, ly, i, j) => {
      const dx = max(x + r - lx, lx - x1 + r, 0), dy = max(y + r - ly, ly - y1 + r, 0);
      if (dx * dx + dy * dy > r * r + 0.5) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      return mix(c, 1 - ((lx - x) / w + (ly - y) / h) / 2);
    });
  }
  function cyl(x, y, w, h, c, flat) {
    shape(x, y, x + w - 1, y + h - 1, (lx, ly, i, j) => {
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(lx, ly, i, j);
      const u = flat ? (ly - y) / (h - 1 || 1) : (lx - x) / (w - 1 || 1);
      return mix(c, 1.02 - abs(u - 0.3) * 1.45);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const m = max(r0, r1) + 1, ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    shape(min(x0, x1) - m, min(y0, y1) - m, max(x0, x1) + m, max(y0, y1) + m, (x, y, i, j) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
      const dx = x - x0 - t * ax, dy = y - y0 - t * ay, r = r0 + (r1 - r0) * t;
      if (dx * dx + dy * dy > r * r + 0.05) return null;
      if (typeof c === "number") return c;
      if (typeof c === "function") return c(x, y, i, j);
      return mix(c, 0.55 + (-0.55 * dx - 0.7 * dy) / (r || 1) * 0.55);
    });
  }
  function path(p, r, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r, r, c);
  }
  // 太さを画面pxで指定する線
  function ln(x0, y0, x1, y1, c = B, w = 2) {
    const [a, b] = world(x0, y0), [e, f] = world(x1, y1);
    const n = max(abs(e - a), abs(f - b), 1), lo = -floor((w - 1) / 2), hi = lo + w - 1;
    for (let k = 0; k <= n; k++) {
      const x = round(a + (e - a) * k / n), y = round(b + (f - b) * k / n);
      for (let j = lo; j <= hi; j++) for (let i = lo; i <= hi; i++) put(cur, x + i, y + j, c);
    }
  }
  const lines = (p, c, w) => { for (let i = 1; i < p.length; i++) ln(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); };
  // 画面px半径の丸点
  function dot(x, y, r, c = B) {
    const [X, Y] = world(x, y), n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) put(cur, X + i, Y + j, c);
  }

  const discs = {};
  function disc(r) {
    if (!discs[r]) {
      const o = [], n = ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) o.push(j * S + i);
      discs[r] = o;
    }
    return discs[r];
  }
  // top を base に重ね、境目に黒い輪郭を入れる
  function stamp(top, ox = 0, oy = 0, seam = 2) {
    const s = top.t, d = cur.t, mx = round(ox * K * Z), my = round(oy * K * Z), ring = disc(seam);
    const shift = my * S + mx;
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const i = y * S + x;
        if (s[i] < 0 || !seam) continue;
        if (s[i - 1] >= 0 && s[i + 1] >= 0 && s[i - S] >= 0 && s[i + S] >= 0) continue;
        for (let k = 0; k < ring.length; k++) {
          const j = i + ring[k];
          if (s[j] < 0 && d[j + shift] >= 0) d[j + shift] = B;
        }
      }
    }
    for (let y = top.y0; y <= top.y1; y++) {
      for (let x = top.x0; x <= top.x1; x++) {
        const v = s[y * S + x];
        if (v >= 0) put(cur, x + mx, y + my, v);
      }
    }
  }
  // fn の絵だけを別の面に描いて返す
  function grab(fn) {
    const base = cur;
    cur = mk();
    fn();
    const top = cur;
    cur = base;
    return top;
  }
  function layer(fn, seam = 2) {
    const top = grab(fn);
    stamp(top, 0, 0, seam);
    free(top);
  }

  // ---- 外周の輪郭より後に描く効果 ----
  function set(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  function blob(X, Y, r, c) {
    const n = ceil(r);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= r * r + 0.3) set(X + i, Y + j, c);
  }
  // きらめき（r は 1〜4）
  function spark(x, y, r) {
    const [X, Y] = world(x, y), n = round(r * 2.2) + 1;
    post.push(() => {
      for (let i = -n - 1; i <= n + 1; i++) {
        for (let k = -1; k <= 1; k++) { set(X + i, Y + k, BLACK); set(X + k, Y + i, BLACK); }
      }
      for (let i = -n; i <= n; i++) { set(X + i, Y, WHITE); set(X, Y + i, WHITE); }
      if (n > 3) for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { set(X + i, Y + j, WHITE); set(X + i * 2, Y + j * 2, BLACK); }
    });
  }
  // 湯気・煙・雪・しぶき（白い玉に黒縁）
  function puff(x, y, r, fill = WHITE, rim = BLACK) {
    const [X, Y] = world(x, y), n = max(1, r * K * Z);
    post.push(() => { blob(X, Y, n + 1.4, rim); blob(X, Y, n, fill); });
  }
  // 黒い効果線（白い縁取り付き）
  function stroke(p, w = 2, c = BLACK, halo = WHITE) {
    const q = p.map(v => world(v[0], v[1]));
    post.push(() => {
      for (const [r, col] of [[w / 2 + 1, halo], [w / 2, c]]) {
        for (let s = 1; s < q.length; s++) {
          const [a, b] = q[s - 1], [e, f] = q[s], n = max(abs(e - a), abs(f - b), 1);
          for (let k = 0; k <= n; k++) blob(round(a + (e - a) * k / n), round(b + (f - b) * k / n), r, col);
        }
      }
    });
  }

  function begin() {
    free(cur);
    cur = mk();
    post.length = 0;
    xf();
    fit(1);
  }
  function finish() {
    const t = cur.t, ring = disc(3), edge = [];
    for (let y = cur.y0; y <= cur.y1; y++) {
      for (let x = cur.x0; x <= cur.x1; x++) {
        const i = y * S + x;
        if (t[i] >= 0 && (t[i - 1] < 0 || t[i + 1] < 0 || t[i - S] < 0 || t[i + S] < 0)) edge.push(i);
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x, v = t[i];
        out[i] = v < 0 ? 0 : v === W || (v !== B && v > TH[(y & 3) * 4 + (x & 3)]) ? WHITE : BLACK;
      }
    }
    for (const i of edge) {
      const x = i % S, y = (i / S) | 0;
      for (let k = 0; k < ring.length; k++) {
        const j = i + ring[k];
        if (t[j] < 0 && x > 3 && y > 3 && x < S - 4 && y < S - 4) out[j] = BLACK;
      }
    }
    for (const fn of post) fn();
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48;
  // 三頭の毛色：黒毛・灰毛・茶毛（点描の明暗）
  const COATS = [[0.02, 0.4], [0.55, 1], [0.3, 0.75]];
  const fluff = (c, y0) => (x, y, i, j) => {
    const v = mix(c, 0.7 - (y - y0) / 14);
    return rnd(i >> 1, j + (i >> 1)) > 0.86 ? v - 0.3 : v;
  };
  function dog(x, y, coat, p, ph) {
    const run = ph * 3 + p;
    const b = round(sin(run * 2) * 0.6);
    const leg = (hx, phase, far) => {
      const s = sin(run + phase), up = max(0, cos(run + phase)) * 3;
      layer(() => {
        seg(hx, y + 3, hx - s * 4, y + 10 - up, 2.2, 1.6, far ? coat[0] * 0.6 : coat);
        ell(hx - s * 4 - 1, y + 10.5 - up, 2.2, 1.5, far ? 0.6 : W);
      });
    };
    leg(x - 3, PI, true);
    leg(x + 9, 0, true);
    const w = sin(run) * 2;
    layer(() => {
      seg(x + 10, y - 2 + b, x + 15 + w * 0.5, y - 8 + b, 2.6, 3.2, fluff(coat, y - 8));
      ell(x + 14 + w, y - 10 + b, 3, 3, [0.7, 1.2]);
    });
    layer(() => {
      ell(x + 3, y + b, 10, 6.5, fluff(coat, y));
      ell(x - 2, y + 2 + b, 5.5, 4.5, [0.75, 1.2]);
    });
    leg(x - 5, 0, false);
    leg(x + 8, PI, false);
    // 引き具
    ln(x - 1, y - 5 + b, x + 1, y + 5 + b, B, 4);
    ln(x - 1, y - 5 + b, x + 1, y + 5 + b, W, 1);
    const e = sin(run) > 0.6 ? 1 : 0;
    layer(() => {
      poly([[x - 6, y - 10 + b], [x - 3 + e, y - 18 + b], [x, y - 8 + b]], coat[0]);
      ell(x - 7, y - 6 + b, 6.5, 6, fluff(coat, y - 8));
    });
    layer(() => {
      poly([[x - 12, y - 9 + b], [x - 12 + e, y - 17 + b], [x - 6, y - 10 + b]], coat);
      ln(x - 10.4 + e, y - 13 + b, x - 9.6, y - 11 + b, W, 2);
    });
    layer(() => {
      ell(x - 9, y - 3.5 + b, 5, 3.4, W);
      seg(x - 9, y - 4 + b, x - 14, y - 4 + b, 2.6, 2.2, W);
    }, 1);
    ell(x - 15, y - 5 + b, 1.6, 1.3, B);
    ell(x - 8.6, y - 7.8 + b, 1.9, 2, W);
    ell(x - 8.8, y - 7.6 + b, 1.2, 1.5, B);
    dot(x - 9.2, y - 8.2 + b, 0.6, W);
    ln(x - 13, y - 1.6 + b, x - 9.6, y - 1.6 + b, B, 2);
    if (cos(run) > 0) { ell(x - 11.6, y + 0.2 + b, 1.2, 1.6, 0.5); }
  }
  function scene(f, t, ph) {
    fit(0.9, 0, 0);
    const bob = round(sin(ph * 6) * 0.6);
    // 引き綱
    lines([[22, 25], [36, 32], [56, 42 + bob]], B, 3);
    // そり
    layer(() => {
      path([[42, 59 + bob], [46, 63], [64, 63], [68, 60]], 1.3, [0.5, 1.15]);
      seg(50, 52 + bob, 50, 62, 1, 1, 0.45);
      seg(62, 52 + bob, 62, 62, 1, 1, 0.45);
    });
    layer(() => {
      poly([[44, 47 + bob], [50, 52 + bob], [66, 52 + bob], [65, 57 + bob], [48, 57 + bob], [43, 51 + bob]], (x, y, i, j) => (j % 5 === 0 ? 0.2 : 0.65));
      seg(65, 52 + bob, 68, 36 + bob, 1.6, 1.6, [0.3, 1]);
      seg(63, 37 + bob, 69, 36 + bob, 1.3, 1.3, [0.3, 1]);
    });
    layer(() => {
      box(51, 43 + bob, 13, 9, (x, y, i, j) => ((i + j) % 4 === 0 ? 0.55 : 0.14), 3);
      ln(55, 43 + bob, 55, 51 + bob, W, 2);
      ln(60, 43 + bob, 60, 51 + bob, W, 2);
    });
    // 三頭の犬(奥から手前)
    layer(() => dog(23, 24, COATS[0], 4.2, ph), 3);
    layer(() => dog(28, 37, COATS[1], 2.1, ph), 3);
    layer(() => dog(20, 50, COATS[2], 0, ph), 3);
    // 雪面と雪煙
    for (let k = -1; k < 6; k++) {
      const x = 6 + k * 13 - (f * 2) % 13;
      const a = max(6, x), z = min(67, x + 8);
      if (z > a) stroke([[a, 65.6], [z, 65.6]], 2, WHITE, BLACK);
    }
    for (let i = 0; i < 8; i++) {
      const q = (t * 4 + i / 8) % 1;
      const x = [34, 60, 40, 62][i % 4] + q * 6, y = 63 - q * (4 + (i % 3) * 5);
      puff(x, y, 2.4 * (1 - q) + 0.3);
    }
    for (let i = 0; i < 6; i++) {
      const q = (t * 2 + i / 6) % 1;
      puff(66 - q * 60, 7 + ((i * 17) % 31) + q * 9, 0.4);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return dog_sled_mono;
},
function(){
const save_crystal_mono = (() => {
  // セーブポイントの結晶 1bit 12fps
  const N = 48, K = 2.2, CX = 34, CY = 33.5;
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

  const base = bake(() => {
    part(() => {
      ell(34, 56, 20, 6, 0.3);
      rect(14, 52, 41, 5, (x) => pick([0.3, 0.55, 0.8, 1, 0.8, 0.45, 0.25, 0.5], (x - 14) / 41));
      ell(34, 52, 20, 5, shade(34, 52, 20, 5, 0.55, 0.95));
    });
    part(() => {
      rect(21, 48, 27, 4, (x) => pick([0.3, 0.6, 0.9, 1, 0.75, 0.45, 0.25], (x - 21) / 27));
      ell(34, 48, 13, 3.5, shade(34, 48, 13, 3.5, 0.6, 1));
      ell(34, 48, 8, 2, 0.45);
      ell(34, 48, 4, 1, 1);
    });
    for (const x of [19, 34, 49]) { poly([[x, 54.5], [x + 2.4, 57.5], [x, 60.5], [x - 2.4, 57.5]], 0); ell(x - 0.4, 56.8, 0.8, 0.8, 1); }
  });
  function ring(cy, rx, front) {
    const p = [];
    for (let k = 0; k <= 16; k++) {
      const a = k / 16 * Math.PI + (front ? 0 : Math.PI);
      p.push([34 + Math.cos(a) * rx, cy + Math.sin(a) * 5]);
    }
    streak(p, front ? 3 : 1);
  }
  function scene(f) {
    const bob = 2 * Math.sin(f / N * TAU);
    stamp(base);
    const top = [34, 6 + bob], bot = [34, 44 + bob];
    const th = f / N * Math.PI / 2 + 0.3;
    const v = [];
    for (let k = 0; k < 4; k++) v.push([34 + 16 * Math.cos(th + k * Math.PI / 2), 24 + bob + 4 * Math.sin(th + k * Math.PI / 2)]);
    const rings = [0, 1].map((k) => {
      const t = (f / N + k / 2) % 1;
      return [46 - t * 30, 21 - t * 5];
    });
    rim();
    for (const r of rings) ring(r[0], r[1], false);
    part(() => {
      for (let k = 0; k < 4; k++) {
        const mid = th + k * Math.PI / 2 + Math.PI / 4;
        if (Math.sin(mid) < 0) continue;
        const p = v[k], q = v[(k + 1) % 4], lit = (1 - Math.cos(mid)) / 2;
        const up = 0.42 + lit * 0.58, lo = 0.16 + lit * 0.56;
        poly([top, p, q], (x, y) => up - (y - 6 - bob) * 0.006);
        poly([p, q, bot], (x, y) => lo - (y - 24 - bob) * 0.006);
      }
      for (const p of v) if (p[1] < 24 + bob) {
        for (let k = 1; k < 10; k += 2) {
          ell(top[0] + (p[0] - top[0]) * k / 10, top[1] + (p[1] - top[1]) * k / 10, 0.45, 0.45, 1);
          ell(bot[0] + (p[0] - bot[0]) * k / 10, bot[1] + (p[1] - bot[1]) * k / 10, 0.45, 0.45, 1);
        }
      }
      for (let k = 0; k < 4; k++) {
        const p = v[k], q = v[(k + 1) % 4];
        if (p[1] >= 24 + bob) {
          path([top, p, bot], 0, 3);
          line(top[0] + 0.7, top[1] + 2, p[0] + 0.7, p[1], 1, 1.5);
        }
        if (p[1] + q[1] >= 48 + 2 * bob) line(p[0], p[1], q[0], q[1], 0, 3);
      }
      seg(28.5, 20 + bob, 31.5, 13 + bob, 1, 0.5, 1);
      ell(27.5, 23 + bob, 0.8, 0.8, 1);
    }, 2);
    for (const r of rings) ring(r[0], r[1], true);
    spark(13, 14, f % 24 < 12 ? 3 : 1.5);
    spark(55, 28, (f + 12) % 24 < 12 ? 3.5 : 1.5);
    spark(52, 9, (f + 6) % 24 < 12 ? 2 : 0.8);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return save_crystal_mono;
},
function(){
const tulou_fortress_mono = (() => {
  // 客家の円形土楼 1bit 12fps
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

  const house = bake(() => {
    const cx = 34, rx = 28, ry = 14;
    part(() => {
      const edge = (x) => Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / (rx - 1), 2))) * (ry - 1);
      rect(6, 24, 57, 37, (x, y) => {
        if (Math.abs(x - cx) > rx - 1) return null;
        const e = edge(x);
        if (y > 46 + e) return null;
        if (y > 43 + e) return (Math.floor(x / 3) % 2) ? 0.3 : 0.55;
        const t = pick([0.42, 0.6, 0.78, 0.92, 0.95, 0.84, 0.66], (x - cx + rx) / (2 * rx));
        return (Math.floor(x * 1.7) * 7 + Math.floor(y * 1.7) * 13) % 31 === 0 ? 0 : t;
      });
      for (let row = 0; row < 2; row++) {
        for (let k = -4; k <= 4; k++) {
          const a = k * 0.29, x = cx + Math.sin(a) * 25, y = 27 + row * 8 + Math.cos(a) * 13;
          if (row === 1 && Math.abs(k) < 2) continue;
          rect(x - 1, y, 3, 4, 0);
          if ((k + row * 3 + 9) % 4 !== 0) rect(x - 0.2, y + 0.8, Math.abs(k) > 3 ? 1 : 1.5, 2.2, 1);
        }
      }
      ell(34, 51, 7, 6, 0.3); rect(28, 51, 13, 9, 0.3);
      ell(34, 52, 4.6, 4.6, 0); rect(30, 52, 9, 8, 0);
      line(34, 49, 34, 59, 1, 1.5);
      ell(32, 55, 0.8, 0.8, 1); ell(36.2, 55, 0.8, 0.8, 1);
    });
    part(() => {
      ell(cx, 23, rx, ry, (x, y) => {
        const nx = (x - cx) / rx, ny = (y - 23) / ry, d = Math.sqrt(nx * nx + ny * ny);
        const ang = Math.atan2(ny, nx), u = (ang + Math.PI) / TAU * 40;
        if (d > 0.93) return 0;
        if (d > 0.77) return u % 1 < 0.28 ? 0 : 0.56 - ny * 0.12;
        if (d > 0.72) return 1;
        if (d > 0.55) return u % 1 < 0.28 ? 0 : 0.3 - ny * 0.1;
        return 0;
      });
      ell(cx, 23, rx * 0.52, ry * 0.52, (x, y) => (Math.floor(x / 2) % 2 ? 0.34 : 0.5));
      ell(cx, 27, 13, 5.5, 0.92);
    });
  });
  function lantern(x, y, sw) {
    line(x, y - 4, x + sw, y, 0, 3);
    part(() => {
      ball(x + sw, y + 4, 3.8, 4.2, 0.15, 0.75);
      for (const d of [-1.7, 1.7]) line(x + sw + d, y + 1, x + sw + d, y + 7, 0, 1.2);
      rect(x + sw - 2, y - 0.4, 5, 1.6, 0); rect(x + sw - 2, y + 7.6, 5, 1.6, 0);
      line(x + sw, y + 9, x + sw, y + 12, 0, 3);
      ell(x + sw - 1.3, y + 2.6, 0.9, 1.2, 1);
    });
  }
  function scene(f) {
    stamp(house);
    ell(34, 27, 8 + 1.5 * Math.sin(f / N * TAU * 3), 3.6, 1);
    part(() => {
      poly([[28.5, 25], [34, 20.5], [39.5, 25]], 0.25);
      rect(31, 25, 7, 4, 0.95);
      rect(33, 26, 3, 3, f % 16 < 8 ? 0.3 : 0);
    }, 1);
    const sw = 1.4 * Math.sin(f / N * TAU);
    lantern(23, 46, sw);
    lantern(45, 46, sw);
    rim();
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return tulou_fortress_mono;
},
function(){
const mimosa_branch_mono = (() => {
  // ミモザの枝 1bit 12fps
  const N = 48, K = 2.25, CX = 34, CY = 34;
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

  function frond(x0, y0, x1, y1, sway) {
    const ux = x1 - x0, uy = y1 - y0, L = Math.sqrt(ux * ux + uy * uy);
    const dx = ux / L, dy = uy / L;
    part(() => {
      for (let k = 2; k < L; k += 3.4) {
        const t = k / L, x = x0 + ux * t + sway * t, y = y0 + uy * t, l = 7 * (1 - t * 0.45);
        seg(x, y, x + (dx - dy) * l * 0.75, y + (dy + dx) * l * 0.75, 1.25, 0.4, t < 0.5 ? 0.3 : 0.5);
        seg(x, y, x + (dx + dy) * l * 0.75, y + (dy - dx) * l * 0.75, 1.25, 0.4, t < 0.5 ? 0.62 : 0.85);
      }
      line(x0, y0, x1 + sway, y1, 0, 2);
    }, 2);
  }
  const balls = [
    [32, 14, 3.6], [38, 12, 3], [26, 18, 3], [33, 21, 3.4],
    [50, 26, 3.6], [46, 31, 3.2], [53, 33, 3], [48, 38, 3.4], [52, 45, 2.8],
    [34, 36, 3.8], [28, 40, 3.4], [37, 43, 3], [31, 47, 3.6], [26, 51, 3],
    [33, 54, 3.2], [29, 57, 2.6], [17, 33, 3], [16, 37, 2.6], [50, 51, 2.4]
  ];
  const fluff = balls.map((q) => bake(() => {
    const [x, y, r] = q;
    ell(x, y, r, r, (X, Y) => {
      const v = shade(x, y, r, r, 0.45, 1.25)(X, Y);
      return v < 0.95 && (Math.floor(X * 2.2) + Math.floor(Y * 2.2) * 3) % 7 === 0 ? 0 : v;
    });
  }, 2));
  function scene(f) {
    const ph = f / N * TAU, s = Math.sin(ph) * 1.6;
    frond(46, 13, 18, 11, s);
    frond(40, 20, 13, 31, s);
    frond(48, 18, 57, 39, s);
    frond(36, 32, 19, 53, s);
    part(() => {
      seg(58, 9, 46, 13, 2.2, 1.8, 0.4);
      seg(46, 13, 36, 32, 1.8, 1.2, 0.3);
      seg(36, 32, 30, 46, 1.2, 0.7, 0.25);
      line(57, 8, 46, 12, 1, 2);
    });
    balls.forEach((q, k) => stamp(fluff[k], s * q[1] / 50, Math.sin(ph + k * 1.3) * 0.9));
    rim();
    for (let k = 0; k < 9; k++) {
      const t = (f / N + k * 0.37) % 1;
      const x = 8 + (k * 23) % 50 + Math.sin(t * TAU + k) * 2;
      const y = 22 + (k * 17) % 26 + t * 14;
      bead(x, y, k % 3 === 0 ? 0.9 : 0.5);
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return mimosa_branch_mono;
},
function(){
const blowgun_tube_mono = (() => {
  // 吹き矢の筒 1bit 12fps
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

  function dart(x, y, dx, dy, tone) {
    seg(x - dx * 11, y - dy * 11, x, y, 0.9, 0.9, 0.8);
    line(x - dx * 2, y - dy * 2, x + dx * 2.5, y + dy * 2.5, 1, 2);
    const bx = x - dx * 11, by = y - dy * 11;
    poly([[bx + dx * 4, by + dy * 4], [bx - dy * 3.5, by + dx * 3.5], [bx - dx * 3, by - dy * 3]], tone);
    poly([[bx + dx * 4, by + dy * 4], [bx + dy * 3.5, by - dx * 3.5], [bx - dx * 3, by - dy * 3]], tone * 0.5);
  }
  const ux = 0.8, uy = -0.6;
  const tube = bake(() => {
    part(() => {
      seg(10, 46, 43, 21, 4.6, 4.6, (x, y) => pick([0.15, 0.3, 0.45, 0.7, 0.95, 0.65], 0.5 - ((x - 10) * 0.6 + (y - 46) * 0.8) / 9.6));
      for (const t of [0.22, 0.73]) line(10 + 33 * t + 2.6, 46 - 25 * t + 3.4, 10 + 33 * t - 2.6, 46 - 25 * t - 3.4, 0, 2);
      for (const t of [0.04, 0.5, 0.96]) {
        const x = 10 + 33 * t, y = 46 - 25 * t;
        part(() => {
          seg(x - ux * 2, y - uy * 2, x + ux * 2, y + uy * 2, 5.2, 5.2, t === 0.5 ? 0.2 : 0.7);
          line(x + 2.6, y + 3.4, x - 2.6, y - 3.4, t === 0.5 ? 0.85 : 1, 2);
        }, 1);
      }
      ell(43.5, 19.5, 2.4, 3, 0);
    });
  });
  const quiver = bake(() => {
    part(() => { dart(42, 33, -0.25, 0.97, 0.55); });
    part(() => { dart(49, 32, 0, 1, 0.9); });
    for (const x of [42, 49, 55]) line(x, 34, x, 45, 0.85, 3);
    part(() => {
      for (const q of [[42, 35], [49, 33], [55, 37]]) {
        part(() => {
          poly([[q[0], q[1]], [q[0] + 4, q[1] + 4], [q[0], q[1] + 9], [q[0] - 4, q[1] + 4]], q[0] === 49 ? 0.75 : 0.35);
          line(q[0], q[1] + 1, q[0], q[1] + 9, 1, 2);
        }, 1);
      }
    });
    part(() => {
      rect(39.5, 45, 19, 14, (x) => pick([0.3, 0.45, 0.65, 0.88, 0.72, 0.5, 0.3], (x - 39) / 19));
      ell(49, 59, 9.5, 2.5, 0.3);
      rect(38.5, 44, 21, 4, (x) => pick([0.3, 0.55, 0.8, 1, 0.75, 0.45], (x - 38) / 21));
      line(38.5, 48, 59, 48, 0, 2);
      rect(40, 50, 18.5, 2.4, 0.12); rect(40, 56, 18.5, 2.4, 0.12);
      ell(49, 54, 3, 3, 0); ell(49, 54, 1.8, 1.8, 1);
    });
  });
  function scene(f) {
    const sw = Math.sin(f / N * TAU) * 2;
    stamp(tube);
    line(17, 37, 25, 31, 1, 2);
    part(() => {
      line(25.5, 34, 25.5 + sw, 45, 0.3, 4);
      ball(25 + sw, 46, 2.5, 2.3, 0.4, 1);
      poly([[23 + sw, 48], [28 + sw, 48], [30.5 + sw * 1.5, 57], [20.5 + sw * 1.5, 57]], (x) => (Math.floor(x * 1.1) % 2 ? 0.15 : 0.6));
    });
    stamp(quiver);
    const t = ((f + 5) % 24) / 24;
    const x = 52 + t * 8, y = 14 - t * 6;
    if (t < 0.6) {
      part(() => {
        seg(x - 6, y + 4.5, x + 3, y - 2, 0.9, 0.9, 0.85);
        line(x + 3, y - 2, x + 5, y - 3.5, 1, 2);
        poly([[x - 3, y + 2.4], [x - 10, y + 2.6], [x - 6.5, y + 7.4]], 0.35);
      });
    }
    rim();
    if (t < 0.6) {
      streak([[x - 11, y + 2.4], [x - 17, y + 5.4]], 1);
      streak([[x - 3, y + 9], [x - 9, y + 10.4]], 1);
    } else {
      for (let k = 0; k < 3; k++) {
        const r = 3 + (t - 0.6) * 12;
        bead(45 + r * (0.5 + k * 0.3), 18 - r * (0.9 - k * 0.3), 0.9 - k * 0.2);
      }
    }
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return blowgun_tube_mono;
},
function(){
const yatate_brush_mono = (() => {
  // 矢立 1bit 12fps
  const N = 48, K = 2.25, CX = 34, CY = 34;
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

  const ux = 0.8, uy = -0.6;
  const holder = bake(() => {
    part(() => {
      const metal = (x, y) => pick([0.2, 0.4, 0.55, 0.75, 1, 0.85, 0.6], 0.5 - ((x - 20) * 0.6 + (y - 46) * 0.8) / 10);
      seg(20, 46, 41, 30, 4.8, 4.8, metal);
      for (const s of [0.45, 0.55, 0.96]) {
        const x = 20 + 21 * s, y = 46 - 16 * s;
        line(x + 3.2, y + 4.2, x - 3.2, y - 4.2, 0, 4);
        line(x + 2.8, y + 3.6, x - 2.8, y - 3.6, 0.9, 1.5);
      }
      ell(41.5, 29.5, 2.2, 3.2, 0.1);
      for (let k = 0; k < 4; k++) ell(25 + k * 2, 42 - k * 1.5, 0.6, 0.6, 0);
    });
    part(() => {
      ball(19, 49, 11, 10, 0.12, 1.05);
      line(9, 51, 29, 51, 0, 2);
      line(10, 49.6, 28, 49.6, 1, 2);
      ball(18, 55, 3, 2, 0.4, 1);
    });
    part(() => {
      ball(18, 41.5, 9, 3.6, 0.5, 0.95);
      ell(18, 41.5, 6.5, 2.2, 0);
      ell(15.5, 41, 1.6, 0.5, 1);
    });
  });
  function scene(f) {
    const t = f / N;
    const out = t < 0.3 ? 1 : t < 0.42 ? 1 - (t - 0.3) / 0.12 : t < 0.55 ? 0 : t < 0.7 ? (t - 0.55) / 0.15 : 1;
    const ex = 38 + ux * 13 * out, ey = 33 + uy * 13 * out;
    if (out > 0.05) {
      part(() => {
        seg(34, 36, ex, ey, 2, 2, 0.85);
        line(34, 37.4, ex, ey + 1.4, 0.3, 2);
        seg(ex - ux, ey - uy, ex + ux * 2, ey + uy * 2, 2.8, 2.8, 0.3);
        poly([[ex + ux * 2 - 2, ey + uy * 2 - 3], [ex + 7.5, ey - 6], [ex + ux * 2 + 3, ey + uy * 2 + 2]], 0);
        ell(ex + ux * 4, ey + uy * 4, 2.6, 2.6, 0);
        line(ex + ux * 3, ey + uy * 3 - 1.2, ex + ux * 5, ey + uy * 5 - 1.2, 1, 1.5);
      });
    }
    stamp(holder);
    const open = t < 0.3 ? 1 : t < 0.42 ? 1 - (t - 0.3) / 0.12 : t < 0.5 ? 0 : t < 0.6 ? (t - 0.5) / 0.1 : 1;
    const a = open * 1.9;
    const lx = 9 + Math.cos(a) * 9, ly = 40 - Math.sin(a) * 9;
    part(() => {
      seg(9, 40, lx + Math.cos(a) * 8, ly - Math.sin(a) * 8, 2.3, 2.3, 0.7);
      line(10, 39, lx + Math.cos(a) * 7, ly - Math.sin(a) * 7 - 1, 1, 2);
      ball(lx + Math.cos(a) * 9, ly - Math.sin(a) * 9, 2.2, 2.2, 0.35, 1);
    });
    part(() => { ball(9, 41, 2.2, 2.2, 0.2, 0.9); });
    const u = ((t + 0.3) % 1) / 0.6;
    const tx = 38 + ux * 13 + 6, ty = 33 + uy * 13 - 5;
    if ((t > 0.7 || t < 0.3) && u > 0.5) {
      part(() => {
        ell(tx - 1, 57, Math.min(6, 2 + (u - 0.5) * 14), 2.2, 0);
        ell(tx + 4, 55, 0.7, 0.7, 0); ell(tx - 8, 56, 0.7, 0.7, 0);
        ell(tx - 3, 56.3, 1.4, 0.5, 1);
      }, 1);
    }
    rim();
    if ((t > 0.7 || t < 0.3) && u < 0.65) {
      const y = ty + 4 + u * u * 85;
      if (y < 54) {
        ell(tx, y, 2.8, 3.2, 1); poly([[tx - 2.4, y - 1], [tx, y - 6], [tx + 2.4, y - 1]], 1);
        ell(tx, y, 2, 2.4, 0); poly([[tx - 1.6, y - 1], [tx, y - 4.6], [tx + 1.6, y - 1]], 0);
        ell(tx - 0.6, y - 0.6, 0.6, 0.6, 1);
      }
    }
    spark(30, 53.5, f % 24 < 8 ? 2.4 : 0);
  }

  return function(frame = 0) {
    g.fill(0);
    scene(((frame % N) + N) % N);
    return flush();
  };
})();
return yatate_brush_mono;
}
]);
