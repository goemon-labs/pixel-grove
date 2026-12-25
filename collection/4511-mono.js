window.pixelBatch("4511-mono",[
function(){
const zaisu_mono = (() => {
  // 座椅子 1bit 12fps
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
  // 紺の布地
  const navy = v => (x, y, i, j) => v + ((i + j) % 5 === 0 ? 0.2 : rnd(i, j) > 0.9 ? -0.15 : 0);
  // 畳の目
  const tatami = (x, y, i, j) => ((j - (i >> 1) + 200) % 4 === 0 ? 0.3 : (i + j) % 7 === 0 ? 0.6 : 0.9);
  function scene(f, t, ph) {
    fit(0.95);
    layer(() => {
      poly([[6, 50], [42, 66], [42, 70], [6, 54]], 0.3);
      poly([[42, 66], [68, 49], [68, 53], [42, 70]], 0.12);
      poly([[6, 50], [33, 36], [68, 49], [42, 66]], tatami);
      for (let k = 1; k < 9; k++) ln(6 + k * 3, 50 - k * 1.55, 42 + k * 2.9, 66 - k * 1.9, 0.25, 1);
      // 畳の縁
      seg(7, 50.4, 42, 65, 1.4, 1.4, (x, y, i, j) => ((i + j * 2) % 6 < 2 ? 0.8 : 0.1));
      seg(33, 37.4, 67, 49, 1.4, 1.4, (x, y, i, j) => ((i + j * 2) % 6 < 2 ? 0.8 : 0.1));
    });
    // 背もたれ(かたんと倒れて起きる)
    const c = (f + 8) % 48;
    let r = 0;
    if (c >= 16 && c < 22) r = (c - 16) / 6;
    else if (c >= 22 && c < 34) r = 1;
    else if (c >= 34 && c < 42) r = 1 - (c - 34) / 8;
    if (c === 22 || c === 23) r = 0.9;
    const bx = 11 * r, by = 16 * r;
    layer(() => {
      poly([[29, 41], [53, 49], [59 + bx, 18 + by], [56 + bx, 12 + by], [39 + bx, 7 + by], [34 + bx, 10 + by]], navy(0.3));
      ln(36 + bx * 0.9, 13.4 + by * 0.9, 55 + bx * 0.9, 19.4 + by * 0.9, W, 2);
      for (const [x0, y0, x1, y1, k] of [[34, 23, 54, 30, 0.6], [32, 32, 53, 39, 0.3]]) {
        ln(x0 + bx * k, y0 + by * k, x1 + bx * k, y1 + by * k, B, 3);
        ln(x0 + bx * k, y0 + 1.4 + by * k, x1 + bx * k, y1 + 1.4 + by * k, W, 1);
      }
      ln(34.6 + bx * 0.9, 12 + by * 0.9, 30.4, 39, 0.75, 2);
    });
    // 座面
    layer(() => {
      poly([[14, 46], [39, 57], [39, 62], [15, 52]], navy(0.2));
      poly([[39, 57], [57, 46], [57, 51], [39, 62]], navy(0.06));
      poly([[14, 46], [30, 36], [57, 46], [39, 57]], navy(0.45));
      ln(15, 46.4, 39, 57, W, 2);
      ln(39, 57, 56, 46.4, 0.7, 1);
      for (const [x, y] of [[29, 44], [40, 48], [34, 50]]) {
        ell(x, y, 1.5, 1.1, B);
        dot(x, y - 1.6, 1, W);
      }
    });
    layer(() => { ell(54, 46, 3, 3, [0.3, 1.1]); dot(54, 46, 1.2, B); });
    // かたんの効果線
    if (c >= 22 && c < 28) {
      const d = (c - 22) / 2;
      stroke([[63 + d, 33], [67 + d, 29]], 2);
      stroke([[64 + d, 39], [68 + d, 39]], 2);
    }
    if (c < 12) spark(14, 24, c % 6 < 3 ? 2 : 1);
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return zaisu_mono;
},
function(){
const thai_tea_mono = (() => {
  // タイティー 1bit 12fps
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
  const half = y => 17 - (y - 14) * 0.1;
  function scene(f, t, ph) {
    fit(0.92);
    // 木の受け皿
    ell(36, 63, 21, 4.5, (x, y, i, j) => (y < 61 ? 0.8 : rnd(i >> 3, j) > 0.7 ? 0.1 : 0.35));
    // ストロー
    const straw = (x, y, i, j) => ((i + j) % 8 < 3 ? W : 0.15);
    layer(() => {
      seg(42, 34, 49, 6, 2.2, 2.2, straw);
      seg(49, 6, 57, 5, 2.2, 2.2, straw);
    });
    // グラスと橙色のお茶
    layer(() => {
      shape(18, 13, 54, 64, (x, y, i, j) => {
        const h = half(y), u = (x - 36) / h;
        const bot = 60 + 4 * sqrt(max(0, 1 - u * u));
        if (abs(u) > 1 || y > bot || y < 14) return null;
        if (y < 17) return W;
        if (y > bot - 3) return abs(u) > 0.6 ? 0.45 : y > bot - 1.6 ? W : 0.7;
        if (abs(x - 36) > h - 1.6) return u < 0 ? W : 0.6;
        if (abs(x - 36) > h - 2.6) return B;
        const milkEdge = 26 + sin(u * 4 + ph * 2) * 4 + sin(u * 9 - ph) * 2;
        const drip = 26 + 14 * max(0, sin(u * 7 + 1.3)) ** 6 + 3 * sin(ph * 2 + u * 3);
        const m = max(milkEdge, drip);
        if (y < m) return 0.97 - abs(u + 0.35) * 0.2;
        if (y < m + 2.5) return 0.72;
        return 0.62 - abs(u + 0.35) * 0.36 - (y - 30) / 130;
      });
    });
    // 白い渦
    for (let k = 0; k < 40; k++) {
      const q = k / 40, a = q * TAU * 2.2 + ph * 2, rad = 12 * (1 - q * 0.75);
      const x = 36 + cos(a) * rad, y = 38 + q * 8 + sin(a) * rad * 0.34;
      if (k % 9 < 7) ell(x, y, 1.6 - q, 1.4 - q * 0.7, q < 0.5 ? W : 0.85);
    }
    // 氷
    for (const [x, y, p] of [[28, 22, 0], [42, 24, 2], [31, 50, 4], [43, 45, 1]]) {
      const yy = y + round(sin(ph * 2 + p) * 1.6);
      layer(() => {
        xf(sin(ph + p) * 0.25 + p * 0.2, x, yy);
        box(x - 4, yy - 4, 9, 9, y < 30 ? 0.95 : 0.75, 2);
        lines([[x - 2.6, yy + 2], [x - 2.6, yy - 2.6], [x + 2, yy - 2.6]], W, 2);
        lines([[x - 1, yy + 2.8], [x + 2.8, yy + 2.8], [x + 2.8, yy - 1]], 0.3, 2);
      });
      xf();
    }
    // 上の泡立ちミルク
    layer(() => {
      ell(36, 14, 17, 4.5, W);
      for (let k = 0; k < 22; k++) {
        const q = k / 22, a = q * TAU * 2 + ph * 2;
        dot(36 + cos(a) * 13 * (1 - q * 0.8), 14 + sin(a) * 3 * (1 - q * 0.8), 1.2, 0.3);
      }
    });
    layer(() => { seg(44, 14, 49, 6, 2, 2, straw); });
    // ガラスの反射と水滴
    ln(23.6, 21, 24.6, 32, W, 3);
    ln(25, 35, 26.4, 50, W, 2);
    for (let i = 0; i < 3; i++) {
      const q = (t + i / 3) % 1;
      const x = [47, 27, 50][i], y = 28 + i * 7 + q * 14;
      ln(x, y - 1.4, x, y, B, 4);
      ln(x, y - 1.2, x, y - 0.2, W, 2);
    }
    if (f % 24 < 8) spark(14, 20, f % 8 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return thai_tea_mono;
},
function(){
const tsunami_tower_mono = (() => {
  // 津波避難タワー 1bit 12fps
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
  // 鉄骨と階段と避難台は固定
  fit(0.88, 0, 1);
  const tower = grab(() => {
    layer(() => { box(7, 63, 56, 5, (x, y, i, j) => (y < 64 ? 0.8 : rnd(i >> 1, j >> 1) > 0.7 ? 0.1 : 0.4), 1); });
    for (const x of [23, 41]) seg(x, 28, x, 60, 1.1, 1.1, 0.3);
    for (let y = 30; y < 58; y += 13) {
      seg(16, y, 48, y + 12, 0.8, 0.8, 0.75);
      seg(48, y, 16, y + 12, 0.8, 0.8, 0.75);
    }
    for (const [a, b] of [[17, 13], [47, 51]]) layer(() => { seg(a, 28, b, 63, 2, 2.3, [0.3, 1.15]); });
    for (const y of [42, 55]) layer(() => { box(14, y, 37, 3, (lx, ly) => (ly < y + 0.7 ? W : 0.45), 0); });
    // 外階段
    layer(() => {
      for (let i = 0; i < 12; i++) {
        box(47 + i * 1.7, 29 + i * 3, 6, 3, (lx, ly) => (ly < 29 + i * 3 + 1 ? W : 0.25), 0);
      }
    });
    layer(() => { seg(52, 22, 70, 55, 0.9, 0.9, 0.2); });
    for (const [x, y] of [[53, 24], [61, 39], [69, 54]]) seg(x, y, x, y + 7, 0.6, 0.6, 0.2);
    // 避難台
    layer(() => { box(9, 26, 47, 6, (x, y) => (y < 27.5 ? W : y > 30 ? 0.3 : 0.7), 1); });
    for (let x = 12; x < 54; x += 6) dot(x, 29, 1.4, B);
    // 手すり
    layer(() => {
      box(9, 17, 47, 2, W, 0);
      for (let x = 10; x < 56; x += 5) box(x, 18, 2, 8, 0.6, 0);
    });
    // 避難者
    for (const [x, v] of [[19, 0.25], [27, 0.6]]) {
      layer(() => {
        ell(x, 19, 3.2, 3.2, [0.8, 1.15]);
        ell(x, 17, 3.2, 1.5, 0.08);
        box(x - 3, 22, 7, 4, (lx, ly) => (abs(lx - x) < 0.6 ? W : v), 1);
      });
      dot(x - 1, 19.4, 1, B); dot(x + 1.2, 19.4, 1, B);
    }
  });
  function scene(f, t, ph) {
    fit(0.88, 0, 1);
    stamp(tower, 0, 0, 0);
    // 回転灯
    const on = f % 12 < 6;
    layer(() => {
      box(37, 15, 11, 3, 0.7, 0);
      ell(42, 13, 5, 6, on ? [0.6, 1.15] : [0, 0.4]);
      box(36, 15, 13, 3, (x, y) => (y < 16 ? W : 0.35), 0);
    });
    const beam = floor(f / 3) % 4;
    ln(39 + beam * 2, 9.6, 39 + beam * 2, 13, on ? B : W, 2);
    if (on) {
      for (const [dx, dy] of [[-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0]]) {
        stroke([[42 + dx * 8, 13 + dy * 8], [42 + dx * 11, 13 + dy * 11]], 2);
      }
    }
    // 旗
    layer(() => { seg(13, 2, 13, 25, 0.8, 0.8, 0.75); });
    layer(() => {
      shape(14, 0, 31, 16, (x, y) => {
        const u = x - 14, w = round(sin(u / 3 - ph * 3) * 1.6 * min(1, u / 6) * 2) / 2;
        if (u > 15 || y < 3 + w || y > 13 + w) return null;
        const red = (u < 8) === (y < 8 + w);
        const lit = sin(u / 3 - ph * 3) > 0;
        return red ? (lit ? 0.2 : 0.04) : (lit ? W : 0.7);
      });
    });
    // 波
    for (let side = 0; side < 2; side++) {
      const x0 = side ? 56 : 4;
      layer(() => {
        shape(x0, 63, x0 + 11, 69, (x, y) => {
          const top = 66 + sin(x / 4 - ph * 2) * 1.4;
          if (y < top - 0.6 || y > 69) return null;
          return y < top + 0.8 ? W : y < top + 1.8 ? 0.15 : 0.5;
        });
      });
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return tsunami_tower_mono;
},
function(){
const flower_bouquet_mono = (() => {
  // 花束ブーケ 1bit 12fps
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
  // 花の色は濃さと模様で描き分ける（桃=中間、白=白、黄=点描）
  const PINK = [0.3, 0.72], WHT = [0.8, 1.2], YEL = (x, y, i, j) => ((i + j * 3) % 7 === 0 ? 0.2 : 0.86);
  function flower(x, y, r, col, core, open, a0) {
    const s = r * (0.72 + 0.28 * open);
    layer(() => {
      for (let k = 0; k < 5; k++) {
        const a = a0 + k * TAU / 5;
        layer(() => { ell(x + cos(a) * s * 0.6, y + sin(a) * s * 0.6, s * 0.55, s * 0.55, col); }, 1);
      }
      for (let k = 0; k < 5; k++) {
        const a = a0 + k * TAU / 5;
        ln(x + cos(a) * s * 0.3, y + sin(a) * s * 0.3, x + cos(a) * s * 0.7, y + sin(a) * s * 0.7, 0.2, 1);
      }
      layer(() => {
        ell(x, y, s * 0.36, s * 0.36, core);
        dot(x - 0.6, y - 0.6, 1, W);
      });
    });
  }
  function leaf(x, y, a, l) {
    layer(() => {
      const X = x + cos(a) * l, Y = y + sin(a) * l;
      const mx = (x + X) / 2, my = (y + Y) / 2, nx = -sin(a) * l * 0.28, ny = cos(a) * l * 0.28;
      poly([[x, y], [mx + nx, my + ny], [X, Y], [mx - nx, my - ny]], [0.08, 0.6]);
      ln(x, y, X, Y, W, 1);
      for (const q of [0.45, 0.65]) {
        const px = x + (X - x) * q, py = y + (Y - y) * q;
        ln(px, py, px + cos(a) * 2 + nx * 0.6, py + sin(a) * 2 + ny * 0.6, B, 1);
        ln(px, py, px + cos(a) * 2 - nx * 0.6, py + sin(a) * 2 - ny * 0.6, B, 1);
      }
    });
  }
  function scene(f, t, ph) {
    fit(0.92);
    for (const [x, y, a, l] of [[20, 30, PI + 0.2, 15], [52, 30, -0.2, 15], [22, 20, PI + 0.9, 14], [50, 20, -0.9, 14], [36, 18, -PI / 2, 13], [20, 38, PI - 0.35, 13], [52, 38, 0.35, 13]]) leaf(x, y, a + sin(ph * 2 + x) * 0.05, l);
    const op = i => clamp(0.5 + sin(ph - i * TAU / 7) * 1.2, 0, 1);
    flower(26, 19, 9, WHT, YEL, op(0), 0.3);
    flower(46, 19, 9.5, PINK, 0.9, op(1), 1);
    flower(18, 30, 8.5, YEL, 0.2, op(2), 0);
    flower(54, 30, 8.5, WHT, YEL, op(3), 0.7);
    flower(36, 14, 8, YEL, 0.2, op(4), -PI / 2);
    flower(29, 32, 10, PINK, 0.95, op(5), 0.5);
    flower(45, 32, 9.5, YEL, 0.2, op(6), 1.2);
    flower(37, 25, 8, WHT, 0.4, op(2), 0);
    // 薄紙
    layer(() => {
      poly([[13, 35], [22, 40], [30, 36], [37, 43], [36, 66], [30, 63]], [0.6, 0.95]);
      ln(18, 40, 31, 60, 0.3, 1);
    });
    layer(() => {
      poly([[59, 35], [50, 40], [44, 36], [34, 43], [34, 64], [43, 66]], [0.7, 1.15]);
      ln(54, 40, 42, 62, 0.3, 1);
    });
    layer(() => {
      poly([[20, 40], [36, 46], [52, 40], [42, 60], [31, 60]], [0.85, 1.15]);
      ln(27, 45, 33, 57, B, 1);
      ln(46, 45, 40, 56, B, 1);
      lines([[21, 40.8], [36, 46.6], [51, 40.8]], 0.5, 2);
    });
    // 赤いリボン
    const w = sin(ph * 2);
    layer(() => {
      path([[36, 55], [29 + w, 61], [27 + w * 1.6, 67]], 1.8, 0.2);
      path([[36, 55], [44 - w, 60], [47 - w * 1.6, 66]], 1.8, 0.2);
      lines([[35, 55.6], [28.6 + w, 61], [26.8 + w * 1.6, 66]], 0.8, 1);
    });
    layer(() => {
      ell(29, 52, 7, 4.5, [0.02, 0.55]);
      ell(43, 52, 7, 4.5, [0.02, 0.55]);
      ell(29, 52, 3.2, 1.8, B);
      ell(43, 52, 3.2, 1.8, B);
      lines([[24, 51], [26, 48.8], [30, 48.6]], W, 2);
      lines([[40, 48.8], [44, 48.6], [47, 50]], W, 2);
    });
    layer(() => { box(32, 50, 8, 8, [0.1, 0.6], 3); dot(34.4, 52.2, 1.4, W); });
    // 舞う花びら
    for (let i = 0; i < 5; i++) {
      const q = (t + i / 5) % 1;
      const x = [9, 62, 12, 60, 66][i] + sin(q * TAU * 2 + i) * 3, y = 6 + q * 55;
      const s = sin(q * 20 + i) > 0 ? 1 : -1;
      puff(x, y, 0.9, i % 2 ? WHITE : BLACK, i % 2 ? BLACK : WHITE);
      puff(x + s * 1.2, y + 1.1, 0.6, i % 2 ? WHITE : BLACK, i % 2 ? BLACK : WHITE);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return flower_bouquet_mono;
},
function(){
const numbering_stamp_mono = (() => {
  // ナンバリングスタンプ 1bit 12fps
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
  const silver = (x0, w) => (x, y) => {
    const u = clamp((x - x0) / w, 0, 1);
    return u < 0.12 ? 0.55 : u < 0.34 ? W : u < 0.6 ? 0.78 : u < 0.82 ? 0.4 : 0.6;
  };
  function scene(f, t, ph) {
    fit(0.89);
    const c = (f + 40) % 48;
    let d = 0;
    if (c < 6) d = c * 2;
    else if (c < 16) d = 12;
    else if (c < 22) d = 12 - (c - 16) * 2;
    const step = floor(((f + 40) % 48 >= 8 ? f + 40 : f - 8 + 48) / 8) % 6;
    const turn = c >= 8 && c < 14 ? (c - 8) : 0;
    // 紙と印影
    layer(() => {
      poly([[7, 58], [20, 52], [66, 56], [55, 68], [8, 66]], [0.85, 1.2]);
      ln(12, 63, 40, 65, 0.6, 1);
    });
    if (c >= 6) {
      for (const [x, y] of [[44, 60], [50, 60], [56, 60]]) {
        box(x - 0.4, y - 2, 5, 7, B, 1);
        box(x + 0.8, y - 0.4, 2.4, 3.6, W, 0);
        if (x % 4) ln(x + 1, y + 1.4, x + 3, y + 1.4, B, 2);
      }
    }
    const y = d - 4;
    // 黒い丸握り
    layer(() => {
      ell(29, 12 + y, 11, 8, [0, 0.55]);
      cyl(25, 17 + y, 9, 9, (x) => (x < 26.6 ? 0.2 : x < 28.4 ? 0.7 : 0.03));
      box(22, 24 + y, 15, 4, silver(22, 14), 1);
    });
    ell(24.6, 8.6 + y, 3, 1.8, W);
    dot(21.4, 12 + y, 1.6, W);
    // 金属枠
    layer(() => {
      cyl(27, 27 + y, 5, 8, silver(27, 4));
      box(12, 31 + y, 36, 6, (lx, ly) => (ly < 32.4 + y ? W : ly > 34.6 + y ? 0.35 : 0.75), 2);
      box(12, 35 + y, 5, 20, silver(12, 4), 1);
      box(43, 35 + y, 5, 20, silver(43, 4), 1);
    });
    // 数字輪
    layer(() => {
      cyl(17, 39 + y, 26, 13, (lx, ly) => {
        const u = (ly - 39 - y) / 12;
        return u < 0.1 ? 0.2 : u < 0.22 ? 0.6 : u < 0.72 ? 0.95 : u < 0.88 ? 0.55 : 0.2;
      });
    });
    for (let w = 0; w < 4; w++) {
      const x = 18 + w * 6;
      ln(x - 0.5, 39 + y, x - 0.5, 51 + y, B, 2);
      const off = (step * 3 + w * 2 + (w === 3 ? turn : 0)) % 6;
      for (let k = -1; k < 3; k++) {
        const yy = 40 + y + k * 6 + off;
        if (yy >= 40 + y && yy <= 49 + y) {
          box(x + 1.6, yy - 0.2, 3, 3, B, 0);
          dot(x + 2 + (k + w & 1) * 1.8, yy + 1.2, 1, W);
        }
      }
    }
    for (const x of [14.5, 45]) {
      layer(() => { ell(x, 45 + y, 2.8, 2.8, [0, 0.5]); dot(x - 0.8, 44.2 + y, 1, W); });
    }
    // 印字ゴム
    layer(() => { box(17, 54 + y, 26, 4, (lx, ly, i) => (i % 4 < 2 ? 0.05 : 0.45), 0); });
    ln(14, 33 + y, 45, 33 + y, 0.4, 1);
    // 回転の矢印
    if (turn > 0 || (c >= 14 && c < 20)) {
      const p = [];
      for (let k = 0; k < 9; k++) {
        const a = -1 + k * 0.25;
        p.push([50 + cos(a) * 8, 45 + y + sin(a) * 8]);
      }
      stroke(p, 2);
      stroke([[52, 52 + y], [p[8][0], p[8][1]], [56.6, 52.4 + y]], 2);
    }
    if (c >= 6 && c < 12) {
      for (const [x, dx] of [[11, -1], [49, 1]]) {
        const a = x + dx * (c - 6);
        stroke([[a, 56], [a + dx * 4, 52.6]], 2);
      }
    }
    if (c >= 22 && c < 36) spark(56, 20, c % 6 < 3 ? 3 : 2);
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return numbering_stamp_mono;
},
function(){
const desert_bazaar_mono = (() => {
  // 砂漠の市場通り 1bit 12fps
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
  // 日干しれんがの目地
  const brick = v => (x, y, i, j) => {
    const row = floor(j / 7);
    if (j % 7 === 0 || (i + (row % 2) * 7) % 14 === 0) return v - 0.32;
    return v + (rnd(i >> 1, j >> 1) > 0.85 ? -0.14 : 0);
  };
  // 香辛料4種の模様
  const SPICE = [
    (x, y, i, j) => (rnd(i, j) > 0.8 ? 0.7 : 0.12),
    (x, y, i, j) => (rnd(i, j) > 0.85 ? 0.3 : 0.92),
    (x, y, i, j) => ((i + j) % 3 === 0 ? 0 : 0.5),
    (x, y, i, j) => (rnd(i >> 1, j >> 1) > 0.6 ? 0.85 : 0.3)
  ];
  // 背景の町並みは固定
  fit(0.96);
  const town = grab(() => {
    // 空
    layer(() => {
      shape(8, 5, 64, 66, (x, y) => {
        const dx = (x - 36) / 28;
        if (y < 30 && dx * dx + ((y - 30) / 25) ** 2 > 1) return null;
        return y < 14 ? 0.8 : y < 22 ? 0.9 : 1;
      });
    });
    layer(() => { ell(43, 15, 4, 4, W); });
    // 奥の建物と丸屋根
    layer(() => {
      box(27, 27, 19, 24, brick(0.72), 1);
      ell(36, 27, 7, 6, [0.1, 0.9]);
      ln(36, 17, 36, 21, B, 2);
      dot(36, 17, 1.6, B);
      box(34, 38, 5, 11, B, 2);
      box(29, 32, 3, 4, B, 1);
      box(41, 32, 3, 4, B, 1);
      ln(27, 29, 45, 29, B, 2);
    });
    // 路面
    layer(() => {
      poly([[27, 48], [45, 48], [64, 66], [8, 66]], 0.88);
      for (let i = 0; i < 26; i++) {
        const x = 14 + (i * 13) % 43, y = 52 + (i * 7) % 14;
        ln(x, y, x + 2.4, y, i % 2 ? 0.3 : 0.55, 1);
      }
    });
    // 左右の日干し壁
    layer(() => {
      poly([[4, 13], [20, 17], [23, 54], [4, 66]], brick(0.62));
      box(8, 25, 6, 9, B, 2);
      box(7, 34, 8, 2, W, 0);
      ln(11, 26, 11, 33, 0.6, 1);
    });
    layer(() => {
      poly([[67, 11], [52, 16], [49, 54], [67, 66]], brick(0.45));
      box(57, 24, 6, 9, B, 2);
      box(56, 33, 8, 2, W, 0);
      ln(60, 25, 60, 32, 0.6, 1);
    });
  });
  function awning(x, y, w, dark, ph, p) {
    layer(() => {
      shape(x, y - 2, x + w - 1, y + 10, (lx, ly) => {
        const u = lx - x, sag = round(sin(u / 4 - ph * 2 + p) * 1.2 * (u / w) * 2) / 2;
        const top = y + sag, i = floor(u / 4);
        const bot = top + 6 + (u % 4 > 0.5 && u % 4 < 2.5 ? 2 : 0);
        if (ly < top || ly > bot) return null;
        if (ly < top + 1.2) return i % 2 ? W : 0.5;
        if (ly > top + 4.6 && ly < top + 5.6) return B;
        return i % 2 ? W : dark;
      });
    });
  }
  function lamp(x, y, f, p, ph) {
    const s = round(sin(ph * 2 + p)), on = (floor(f / 4) + p) % 3;
    ln(x, y - 7, x + s, y, B, 1);
    layer(() => {
      box(x + s - 2, y, 5, 2, 0.1, 0);
      ell(x + s, y + 5, 3.6, 4, on ? [0.85, 1.2] : [0.2, 0.75]);
      ln(x + s, y + 1.4, x + s, y + 8.6, 0.25, 1);
      box(x + s - 1, y + 9, 3, 2, 0.1, 0);
    }, 3);
    if (on) for (const [dx, dy] of [[-5, 5], [5, 5], [-4.4, 1], [4.4, 9]]) puff(x + s + dx, y + dy, 0.4);
  }
  function scene(f, t, ph) {
    fit(0.96);
    stamp(town, 0, 0, 0);
    awning(5, 36, 22, 0.14, ph, 0);
    awning(45, 34, 22, 0.35, ph, 2);
    awning(20, 17, 33, 0.1, ph, 4);
    // 香辛料の山と袋
    for (const [x, y, k] of [[12, 59, 0], [23, 61, 1], [50, 61, 3], [61, 59, 2]]) {
      layer(() => {
        poly([[x - 6, y], [x, y - 10], [x + 6, y]], SPICE[k]);
        ell(x, y, 6.5, 2.4, SPICE[k]);
        ln(x - 3.6, y - 3, x - 0.6, y - 8, W, 1);
      });
      layer(() => {
        poly([[x - 7, y], [x + 7, y], [x + 5, y + 7], [x - 5, y + 7]], (lx, ly, i, j) => ((i + j) % 4 === 0 || (i - j + 400) % 4 === 0 ? 0.25 : 0.75));
        ln(x - 6.4, y + 1, x + 6.4, y + 1, W, 2);
      });
    }
    lamp(26, 30, f, 0, ph);
    lamp(47, 28, f, 1, ph);
    for (let i = 0; i < 5; i++) {
      const q = (t + i / 5) % 1;
      puff(20 + q * 30 + i * 3, 46 + sin(q * TAU + i) * 5, 0.4);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return desert_bazaar_mono;
},
function(){
const sumo_dohyo_mono = (() => {
  // 相撲の土俵 1bit 12fps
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
  // 四色の房：緑・赤・白・黒を濃さと模様で
  const COL = [
    (x, y, i, j) => ((i + j) % 4 < 2 ? 0.1 : 0.65),
    () => 0.35,
    () => W,
    () => 0.04
  ];
  // 土台と屋根は固定
  fit(0.91);
  const ring = grab(() => {
    layer(() => {
      poly([[11, 48], [61, 48], [68, 64], [4, 64]], (x, y, i, j) => (rnd(i, j) > 0.9 ? 0.4 : 0.8));
      box(4, 62, 65, 6, (x, y, i, j) => (y < 63 ? W : rnd(i >> 1, j >> 1) > 0.75 ? 0.1 : 0.38), 1);
    });
    // 俵の円
    layer(() => {
      shape(12, 45, 60, 64, (x, y) => {
        const dx = (x - 36) / 23, dy = (y - 54.5) / 8, d = hypot(dx, dy);
        if (d > 1.06 || d < 0.74) return null;
        const a = atan2(dy, dx) * 14 / PI;
        const m = a - floor(a);
        if (m < 0.16) return B;
        return d > 0.96 ? 0.35 : d > 0.84 ? 0.95 : d > 0.79 ? 0.65 : B;
      });
    });
    for (const x of [30.4, 41]) layer(() => { box(x, 53, 2, 5, W, 0); });
    for (const x of [19, 53]) ln(x, 3, x, 10, B, 2);
    // 吊り屋根
    layer(() => {
      poly([[8, 22], [24, 8], [48, 8], [64, 22]], (x, y, i, j) => (j % 4 === 0 ? 0.6 : 0.12));
      for (let x = 14; x < 62; x += 6) ln(x, 21, 36 + (x - 36) * 0.5, 10, 0.5, 2);
      ln(9, 21.6, 24, 8.6, W, 2);
    });
    layer(() => {
      box(21, 5, 31, 4, (x, y) => (y < 6 ? W : 0.4), 1);
      for (const x of [22, 50]) seg(x, 6, x < 36 ? 16 : 56, 2, 1.2, 1.2, [0.5, 1.15]);
      for (const x of [29, 36, 43]) cyl(x - 2, 2, 5, 3, [0.3, 1.1], true);
    });
    layer(() => {
      box(8, 21, 57, 4, (x, y) => (y < 22 ? W : 0.5), 0);
      box(11, 25, 51, 6, (x, y, i, j) => (j % 6 === 0 ? 0.6 : 0.1), 0);
      for (let x = 17; x < 60; x += 9) { ell(x, 27.5, 2.2, 2.2, W); dot(x, 27.5, 1.4, B); }
    });
  });
  function scene(f, t, ph) {
    fit(0.91);
    stamp(ring, 0, 0, 0);
    for (let i = 0; i < 4; i++) {
      const x = [11, 22, 50, 61][i], len = i === 1 || i === 2 ? 30 : 35;
      const s = sin(ph * 2 + i * 1.3) * 2.2;
      layer(() => {
        seg(x, 24, x + s * 0.5, len, 0.9, 0.9, COL[i]);
        ell(x + s * 0.5, len + 2, 3, 3, COL[i]);
        poly([[x + s * 0.5 - 2, len + 3], [x + s * 0.5 + 2, len + 3], [x + s + 4, len + 13], [x + s - 4, len + 13]], COL[i]);
        for (let k = -2; k <= 2; k += 2) ln(x + s * 0.5 + k * 0.4, len + 6, x + s + k, len + 13, i === 2 ? 0.3 : W, 1);
        ln(x + s * 0.5 - 2, len + 3.4, x + s * 0.5 + 2, len + 3.4, B, 3);
        ln(x + s * 0.5 - 2, len + 3.2, x + s * 0.5 + 2, len + 3.2, W, 1);
      }, 3);
    }
    // 舞う塩
    for (let i = 0; i < 34; i++) {
      const q = (t * 2 + i * 0.029) % 1;
      const x = 36 + (i - 17) * (0.5 + q * 0.75) + sin(i * 5) * 3;
      const y = 50 - sin(q * PI) * (10 + (i * 7) % 11) + q * 7;
      puff(x, y, i % 3 ? 0.35 : 0.8);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return sumo_dohyo_mono;
},
function(){
const rainbow_bridge_mono = (() => {
  // 虹の架け橋 1bit 12fps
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
  // 七色の帯は七種の模様
  const BAND = [
    (i, j) => 0.1,
    (i, j) => ((i + j) % 4 < 2 ? 0.15 : 0.8),
    (i, j) => 0.97,
    (i, j) => (i % 4 < 2 && j % 4 < 2 ? 0.1 : 0.75),
    (i, j) => 0.56,
    (i, j) => (j % 3 === 0 ? 0.8 : 0.22),
    (i, j) => 0.36
  ];
  function scene(f, t, ph) {
    fit(0.89);
    const bob = round(sin(ph));
    layer(() => {
      shape(2, 12, 70, 54, (x, y, i, j) => {
        const dx = x - 36, dy = (y - 52) * 1.05, d = hypot(dx, dy);
        if (y > 53 || d > 33.6 || d <= 11.6) return null;
        const b = floor((33.6 - d) / 3.15);
        if (b > 6) return null;
        const e = (33.6 - d) - b * 3.15;
        if (e < 0.55) return B;
        const a = atan2(dy, dx) / PI;
        const m = (((a * 9 - f / 8 + b * 0.12) % 3) + 3) % 3;
        return m < 0.35 ? W : BAND[b](i, j);
      });
    });
    for (const [cx, s] of [[15, 1], [57, -1]]) {
      const y = 53 + bob * s;
      layer(() => {
        const puffy = (x, yy, rx, ry) => layer(() => { ell(x, yy, rx, ry, [0.7, 1.15]); }, 1);
        puffy(cx - 6, y + 2, 6.5, 6);
        puffy(cx + 6, y + 2, 6.5, 6);
        puffy(cx, y - 2, 8.5, 8);
        puffy(cx, y + 5, 11, 5.5);
        ell(cx, y + 2, 7, 4.6, W);
      });
      // 眠る顔
      lines([[cx - 4.4, y + 0.6], [cx - 3, y + 1.8], [cx - 1.6, y + 0.6]], B, 2);
      lines([[cx + 1.6, y + 0.6], [cx + 3, y + 1.8], [cx + 4.4, y + 0.6]], B, 2);
      for (const sx of [-5.4, 5.4]) for (let k = -1; k <= 1; k++) dot(cx + sx + k, y + 3.6 - k * 0.4, 0.6, B);
      ell(cx, y + 3.6, 1, 0.9, B);
    }
    // 光の粒
    for (const [x, y, p] of [[9, 26, 0], [20, 13, 5], [36, 9, 9], [52, 13, 2], [63, 28, 7], [36, 47, 11], [30, 58, 3], [44, 59, 13]]) {
      const c = (f + p) % 16;
      const yy = y - floor(c / 4);
      if (c < 3) spark(x, yy, 1);
      else if (c < 7) spark(x, yy, 2);
      else if (c < 9) puff(x, yy, 0.5);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return rainbow_bridge_mono;
},
function(){
const gamelan_gong_mono = (() => {
  // ガムランの鐘 1bit 12fps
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
  // 朱塗り（暗い地に照り）
  const red = (x0, w) => (x) => {
    const u = (x - x0) / w;
    return u < 0.15 ? 0.3 : u < 0.35 ? 0.75 : u < 0.7 ? 0.22 : 0.08;
  };
  function gong(x, y, r, hit) {
    layer(() => {
      ell(x, y, r, r, [0.15, 0.95]);
      ell(x, y, r * 0.74, r * 0.74, B);
      ell(x, y, r * 0.66, r * 0.66, [0.35, 1.05]);
      ell(x, y, r * 0.42, r * 0.42, (lx, ly, i, j, nx, ny) => ((i + j) % 3 === 0 ? 0.2 : 0.55 - (nx + ny) * 0.3));
      ell(x, y, r * 0.3, r * 0.3, hit ? W : [0.2, 1.15]);
      dot(x - 1.4, y - 1.4, 1.8, W);
      for (let k = 0; k < 10; k++) dot(x + cos(k * TAU / 10) * r * 0.86, y + sin(k * TAU / 10) * r * 0.86, 0.9, B);
    });
  }
  function halo(x, y, r) {
    for (let k = 0; k < 16; k += 2) {
      const a = k / 16 * TAU, b = (k + 0.9) / 16 * TAU;
      stroke([[x + cos(a) * r, y + sin(a) * r * 0.9], [x + cos(b) * r, y + sin(b) * r * 0.9]], 2);
    }
  }
  function scene(f, t, ph) {
    fit(0.93);
    const beat = floor(f / 8) % 3, c = f % 8;
    const big = f % 48 < 8;
    // 彫刻枠
    for (const x of [12, 56]) {
      layer(() => {
        cyl(x, 9, 5, 45, red(x, 4));
        box(x - 1, 20, 7, 3, W, 0);
        for (let y = 28; y < 48; y += 6) ln(x, y, x + 4, y + 2, W, 1);
      });
    }
    layer(() => {
      poly([[6, 9], [14, 10], [24, 6], [36, 3], [48, 6], [58, 10], [67, 9], [62, 16], [11, 16]], 0.2);
      ln(14, 13.4, 59, 13.4, W, 3);
      lines([[7, 9.6], [14, 11], [24, 7.4], [36, 4.4], [48, 7.4], [58, 11], [66, 9.6]], 0.7, 1);
      for (const x of [8, 36, 65]) {
        const y = x === 36 ? 8 : 10;
        ell(x, y, x === 36 ? 4 : 3, x === 36 ? 4 : 3, [0.4, 1.15]);
        dot(x, y, 1.6, B);
      }
      for (const x of [21, 27, 45, 51]) ell(x, 10, 1.7, 1.7, W);
    });
    ln(30, 14, 30, 19, B, 2);
    ln(42, 14, 42, 19, B, 2);
    gong(36, 28, 13, big);
    // 下の台
    layer(() => {
      box(4, 52, 65, 9, (x, y) => (y < 53.4 ? 0.8 : y > 58.6 ? 0.08 : 0.24), 2);
      box(6, 60, 7, 8, red(6, 6), 1);
      box(60, 60, 7, 8, red(60, 6), 1);
      ln(7, 55, 65, 55, W, 2);
      for (let x = 16; x < 60; x += 8) poly([[x, 56.6], [x + 3, 58.8], [x, 62], [x - 3, 58.8]], W);
      for (let x = 16; x < 60; x += 8) dot(x, 59, 1.2, B);
    });
    for (let i = 0; i < 3; i++) {
      const x = 16 + i * 20, hit = beat === i && c < 4;
      const y = 48 + (hit && c < 2 ? 1 : 0);
      layer(() => {
        cyl(x - 9, y, 19, 6, red(x - 9, 18));
        layer(() => { ell(x, y, 9, 4.6, [0.4, 1.1]); }, 1);
        layer(() => { ell(x, y - 0.5, 5.6, 2.6, 0.45); }, 1);
        layer(() => { ell(x, y - 2, 2.8, 2.6, hit ? W : [0.3, 1.15]); }, 1);
        dot(x - 1, y - 3, 1, W);
      });
    }
    // 撥
    for (let i = 0; i < 3; i++) {
      const x = 16 + i * 20;
      const up = beat === i ? [0, 0, 2, 5, 7, 8, 9, 9][c] : (beat + 1) % 3 === i ? [9, 9, 9, 9, 9, 8, 6, 3][c] : 9;
      layer(() => {
        seg(x + 2, 44 - up, x + 8, 36 - up, 0.9, 0.9, 0.9);
        ell(x + 1, 44 - up, 2.8, 2.5, (lx, ly, px, py) => ((px + py) % 3 === 0 ? 0.3 : W));
      }, 3);
      if (beat === i && c < 6) halo(x, 46, 6 + c * 1.5);
    }
    if (big) halo(36, 28, 14.6 + (f % 8) * 1.4);
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return gamelan_gong_mono;
},
function(){
const beach_ball_mono = (() => {
  // ビーチボール 1bit 12fps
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
  // 赤=濃い網点、白=白、青=黒寄りの縞、黄=淡い点描（v は球の明るさ）
  const COL = [
    (v, i, j) => 0.08 + v * 0.42,
    (v) => 0.45 + v * 0.75,
    (v, i, j) => ((i + j) % 5 < 2 ? v * 0.1 : v * 0.35 - 0.05),
    (v, i, j) => (i % 3 === 0 && j % 3 === 0 ? 0.15 : 0.35 + v * 0.65)
  ];
  function scene(f, t, ph) {
    fit(0.9);
    const u = (f % 24) / 24;
    const h = 4 * u * (1 - u);
    const near = u < 0.09 || u > 0.91;
    const rx = near ? 24 : h > 0.5 ? 21.5 : 22, ry = near ? 19.5 : h > 0.5 ? 22.5 : 22;
    const cy = 63 - ry - h * 17 + (near ? 0 : -1);
    const spin = f / 48 * TAU;
    // 影
    const sw = round(20 - h * 10);
    ell(36, 65.4, sw, 2.6, (x, y, i, j) => ((i + j) % 2 ? B : h > 0.5 ? 0.9 : 0.1));
    const ct = cos(0.38), st = sin(0.38), c5 = cos(0.55), s5 = sin(0.55);
    layer(() => {
      shape(36 - rx, cy - ry, 36 + rx, cy + ry, (x, y, i, j) => {
        const nx = (x - 36) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1) return null;
        const nz = sqrt(1 - d);
        const a = nx * ct + ny * st, b = -nx * st + ny * ct;
        const yy = b * c5 - nz * s5, zz = b * s5 + nz * c5;
        const lon = ((atan2(a, zz) + spin) % TAU + TAU) % TAU / TAU * 8;
        const v = clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.75 + 0.24, 0, 1);
        if (yy < -0.93) return yy < -0.955 ? COL[1](v) : B;
        // 縫い目の線
        const m = lon - floor(lon);
        if (min(m, 1 - m) * sqrt(max(0, 1 - yy * yy)) < 0.045) return B;
        return COL[floor(lon) % 4](v, i, j);
      });
    });
    // つや
    ell(36 - rx * 0.42, cy - ry * 0.45, 3.6, 2.6, W);
    dot(36 - rx * 0.62, cy - ry * 0.16, 1.6, W);
    // 弾みの効果
    if (near) {
      for (const s of [-1, 1]) {
        stroke([[36 + s * 26.4, 60], [36 + s * 30, 57]], 2);
        stroke([[36 + s * 27, 64.6], [36 + s * 31.4, 64.6]], 2);
      }
    } else if (u < 0.35) {
      for (const x of [22, 36, 50]) stroke([[x, cy + ry + 3.4], [x, cy + ry + 6.6]], 2);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return beach_ball_mono;
}
]);
