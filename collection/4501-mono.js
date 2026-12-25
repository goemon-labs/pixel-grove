window.pixelBatch("4501-mono",[
function(){
const tandoori_chicken_mono = (() => {
  // タンドリーチキン 1bit 12fps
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
  // 焼き肌：球面の濃淡に香辛料の粒
  const meat = (x, y, i, j, v) => (rnd(i >> 1, j >> 1) > 0.9 ? v - 0.3 : rnd(i, j) > 0.95 ? 1 : v);
  function leg(x, y, a, s) {
    layer(() => {
      xf(a, x, y);
      seg(x - 8 * s, y, x - 21 * s, y, 3 * s, 2.4 * s, [0.7, 1]);
      ell(x - 22 * s, y - 2.6 * s, 3.2 * s, 3 * s, [0.6, 1.1]);
      ell(x - 22 * s, y + 2.6 * s, 3.2 * s, 3 * s, [0.6, 1.1]);
      ln(x - 18 * s, y + 1.4 * s, x - 9 * s, y + 1.4 * s, 0.4, 1);
    });
    layer(() => {
      xf(a, x, y);
      seg(x - 11 * s, y, x, y, 4 * s, 10 * s, (lx, ly, i, j) => meat(lx, ly, i, j, clamp(0.5 - (ly - y) / (20 * s), 0.12, 0.75)));
      ell(x + 2 * s, y, 13 * s, 11 * s, (lx, ly, i, j, nx, ny) =>
        meat(lx, ly, i, j, mix([0.02, 0.92], (-0.45 * nx - 0.55 * ny + 0.7 * sqrt(max(0, 1 - nx * nx - ny * ny))) * 0.75 + 0.2)));
      for (const [dx, dy] of [[-4, -5], [3, -3], [9, 0]]) {
        const cx = x + dx * s, cy = y + dy * s;
        seg(cx - 2, cy + 5, cx + 2.4, cy - 2, 1.2, 0.8, B);
        ln(cx - 0.4, cy + 5, cx + 3.4, cy - 1.2, W, 1);
      }
      lines([[x - 5 * s, y - 7 * s], [x - 2 * s, y - 8.6 * s], [x + 3 * s, y - 8.8 * s]], W, 3);
    });
    xf();
  }
  function scene(f, t, ph) {
    leg(43, 25, -0.62, 0.9);
    leg(37, 41, -0.42, 1.08);
    // レモンの輪切り
    layer(() => {
      ell(52, 50, 11, 10, (x, y, i, j) => (rnd(i, j) > 0.86 ? 0.2 : 0.7));
      ell(52, 50, 9, 8.1, W);
      ell(52, 50, 7.4, 6.6, [0.62, 1]);
      for (let k = 0; k < 6; k++) {
        const a = k * PI / 3 + 0.3;
        ln(52, 50, 52 + 7.6 * cos(a), 50 + 6.8 * sin(a), B, 3);
        ln(52, 50, 52 + 7 * cos(a), 50 + 6.2 * sin(a), W, 1);
        dot(52 + 4.4 * cos(a + 0.5), 50 + 4 * sin(a + 0.5), 1, W);
      }
      dot(52, 50, 2.4, W);
    });
    // 紫玉ねぎの輪
    for (const [x, y, rx] of [[19, 55, 8], [29, 58, 7]]) {
      layer(() => {
        shape(x - rx, y - 5, x + rx, y + 5, (lx, ly) => {
          const d = ((lx - x) / rx) ** 2 + ((ly - y) / 4.6) ** 2;
          if (d > 1 || d < 0.2) return null;
          if (d > 0.7) return ly < y ? 0.3 : 0.12;
          if (d > 0.52) return W;
          if (d > 0.36) return 0.3;
          return 0.9;
        });
        ln(x - rx * 0.6, y - 3.2, x, y - 4.1, W, 1);
      });
    }
    // 焼き目のきらめきと湯気
    const k = floor(f / 8) % 3;
    const sp = [[33, 36], [46, 20], [43, 44]][k];
    if (f % 8 < 6) spark(sp[0], sp[1], f % 8 < 3 ? 2 : 1);
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = 16 + i * 8 + sin(q * TAU + i) * 2, y = 24 - q * 16;
      puff(x, y, q < 0.7 ? 1.6 : 1);
      puff(x + 1.2, y - 2, q < 0.7 ? 0.9 : 0.5);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return tandoori_chicken_mono;
},
function(){
const maned_wolf_mono = (() => {
  // タテガミオオカミ 1bit 12fps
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
  // 毛並み：斜めの短い筋
  const fur = (lo, hi, top, h) => (x, y, i, j) => {
    const v = mix([hi, lo], (y - top) / h);
    return rnd(i + (j >> 1), j >> 2) > 0.87 ? v - 0.35 : v;
  };
  function scene(f, t, ph) {
    fit(0.97);
    const bob = round(sin(ph * 4) * 0.8);
    function leg(x, phase, far) {
      const s = sin(ph * 2 + phase), lift = max(0, cos(ph * 2 + phase)) * 4;
      const kx = x + s * 3, fy = 64 - lift;
      layer(() => {
        seg(x, 38 + bob, kx + 0.5, 50 - lift * 0.5, 3.2, 1.8, far ? 0.18 : [0.3, 0.8]);
        seg(kx + 0.5, 50 - lift * 0.5, x + s * 6, fy - 2, 1.8, 1.4, B);
        seg(x + s * 6, fy - 1, x + s * 6 + 2.5, fy - 1, 1.5, 1.5, B);
        if (!far) {
          ln(kx - 0.3, 50 - lift * 0.5, x + s * 6 - 0.6, fy - 3, W, 1);
          dot(x + s * 6 + 1, fy - 2, 1, W);
        }
      });
    }
    leg(27, PI, true);
    leg(47, 0, true);
    // 尾
    layer(() => {
      const w = sin(ph * 2) * 2;
      seg(19, 31 + bob, 10, 38 + w, 3.5, 4, fur(0.3, 0.75, 28, 16));
      seg(10, 38 + w, 8, 46 + w, 4, 1.5, [0.75, 1.1]);
      ln(9, 41 + w, 8.6, 45 + w, 0.3, 1);
    });
    layer(() => {
      ell(32, 32 + bob, 17, 10, fur(0.2, 0.9, 22 + bob, 20));
      ell(43, 31 + bob, 9, 10, fur(0.25, 0.85, 21 + bob, 20));
      lines([[20, 27 + bob], [27, 23.6 + bob], [34, 23.4 + bob]], W, 2);
    });
    leg(22, 0, false);
    leg(42, PI, false);
    // 首と黒いたてがみ
    layer(() => {
      seg(44, 30 + bob, 52, 20 + bob, 7, 5, fur(0.4, 0.8, 16, 20));
      poly([[36, 25 + bob], [40, 21 + bob], [41, 23 + bob], [44, 16 + bob], [46, 19 + bob], [50, 13 + bob], [50, 21 + bob], [42, 29 + bob]], B);
      for (const [a, b, c, d] of [[39, 25, 42, 22], [43, 24, 46, 19], [46, 23, 49, 18]]) ln(a, b + bob, c, d + bob, W, 1);
      seg(52, 22 + bob, 49, 33 + bob, 2.5, 2, W);
    });
    const tw = (f % 24 > 17 && f % 24 < 21) ? 0.3 : 0;
    layer(() => {
      xf(-0.25 - tw, 50, 15, 0, bob);
      poly([[45, 17], [45, 3], [53, 14]], 0.4);
      poly([[47, 14], [47, 7], [50, 13]], 0.9);
    });
    xf();
    layer(() => {
      ell(54, 19 + bob, 7, 6.5, [0.35, 1]);
      poly([[56, 17 + bob], [66, 22 + bob], [65, 25 + bob], [55, 25 + bob]], 0.7);
      poly([[58, 22 + bob], [66, 23 + bob], [63, 26 + bob], [55, 25 + bob]], B);
      ell(65.5, 22.5 + bob, 1.6, 1.5, B);
      ell(56, 24 + bob, 2.5, 1.6, W);
    });
    layer(() => {
      xf(0.3 + tw, 57, 15, 0, bob);
      poly([[52, 15], [59, 3], [61, 16]], 0.45);
      poly([[55, 13], [58, 7], [59, 14]], 0.92);
      poly([[57, 7], [59, 3], [60, 8]], B);
    });
    xf();
    if (f % 32 > 28) ln(54.5, 18 + bob, 57.5, 18 + bob, B, 2);
    else {
      ell(56, 17.5 + bob, 2.6, 2.8, W);
      ell(56.3, 17.7 + bob, 1.7, 2.1, B);
      dot(55.8, 16.8 + bob, 1, W);
    }
    ln(53.5, 14.6 + bob, 58, 15.4 + bob, B, 2);
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return maned_wolf_mono;
},
function(){
const nurikabe_mono = (() => {
  // ぬりかべ 1bit 12fps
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
  const stone = base => (x, y, i, j) => {
    const n = rnd(i >> 1, j >> 1);
    return n > 0.9 ? base - 0.35 : n < 0.08 ? 1 : base + (rnd(i, j) - 0.5) * 0.12;
  };
  function scene(f, t, ph) {
    const c = f % 24;
    const lift = c < 10 ? round(sin(c / 10 * PI) * 4) : 0;
    const side = floor(f / 24) ? 1 : -1;
    const y = 2 - lift;
    fit(0.91);
    for (const [x, s] of [[24, -1], [47, 1]]) {
      const l = s === side ? lift : 0;
      layer(() => {
        seg(x, 52, x, 60 - l, 5, 4.5, [0.2, 0.6]);
        ell(x + s, 61.5 - l, 7, 3.2, [0.35, 0.85]);
        ln(x + s - 1, 61 - l, x + s - 1, 64 - l, B, 1);
        ln(x + s + 2.5, 61 - l, x + s + 2.5, 63.8 - l, B, 1);
      });
    }
    const sw = sin(ph * 2) * 2;
    for (const [x, s] of [[13, -1], [58, 1]]) {
      layer(() => {
        seg(x, 33 + y, x + s * 6, 41 + y + sw * s, 3.6, 3, [0.25, 0.7]);
        ell(x + s * 6.5, 42 + y + sw * s, 3.8, 3.6, [0.3, 0.95]);
      });
    }
    // 壁本体
    layer(() => {
      box(13, 7 + y, 46, 48, (lx, ly, i, j) => {
        if (lx > 54.5 || ly > 50.5 + y) return stone(0.3)(lx, ly, i, j);
        if (lx < 15.5 || ly < 9.5 + y) return 0.95;
        return stone(0.66 - (ly - y - 7) / 260)(lx, ly, i, j);
      }, 4);
      // ひび割れと石目
      lines([[18, 7 + y], [21, 13 + y], [19, 16 + y], [23, 21 + y]], B, 2);
      lines([[21, 13 + y], [25, 14 + y]], B, 1);
      lines([[53, 54 + y], [50, 48 + y], [52, 45 + y], [49, 42 + y]], B, 2);
      lines([[58, 16 + y], [52, 17 + y], [49, 15 + y]], B, 2);
      lines([[19, 7.8 + y], [22, 13 + y], [20.2, 16 + y], [24, 20.6 + y]], W, 1);
      lines([[14, 45 + y], [22, 45.5 + y]], 0.25, 1);
      lines([[40, 14 + y], [47, 13.6 + y]], 0.25, 1);
      ell(17, 11 + y, 2.4, 1.6, W);
    });
    // 苔
    for (const [x, yy, r] of [[50, 8, 5], [55, 10, 4], [16, 52, 4], [20, 54, 3]]) {
      layer(() => {
        ell(x, yy + y, r, 2.4, (lx, ly, i, j) => (rnd(i, j) > 0.7 ? 0.9 : rnd(i + 9, j) > 0.55 ? 0.05 : 0.3));
      });
    }
    // 眠そうな目
    const open = f % 48 > 36 && f % 48 < 44 ? 0 : 1;
    for (const x of [26, 46]) {
      layer(() => {
        ell(x, 29 + y, 5.8, 4.7, W);
        if (open) { ell(x, 31 + y, 2.4, 2.4, B); dot(x - 0.8, 30.4 + y, 1.3, W); }
        box(x - 6, 24 + y, 13, open ? 5 : 8, 0.5, 2);
        ln(x - 5.6, 28.8 + y + (open ? 0 : 3), x + 5.6, 28.8 + y + (open ? 0 : 3), B, 3);
      }, 1);
      ln(x - 4, 36 + y, x + 3, 36 + y, 0.25, 1);
    }
    ell(36, 40.5 + y, 4.4, 2.8, B);
    ell(36, 41.6 + y, 2.4, 1.2, 0.75);
    for (const x of [20, 52]) for (let k = -1; k <= 1; k++) ln(x + k * 2 + 0.6, 36 + y, x + k * 2 - 0.6, 38.6 + y, B, 1);
    // 土ぼこり
    if (c >= 10 && c < 20) {
      const d = (c - 10) / 10, r = 2.8 * (1 - d) + 0.8;
      for (const s of [-1, 1]) {
        const x = 36 + side * 11.5 + s * (6 + d * 9);
        puff(x, 63 - d * 3, r);
        puff(x + s * 4, 64 - d * 6, r * 0.6);
      }
    }
    if (f % 48 > 36) {
      const q = (f % 48 - 36) / 12;
      const zx = 60 + q * 3, zy = 14 - q * 7;
      stroke([[zx, zy], [zx + 3.5, zy], [zx, zy + 3.5], [zx + 3.5, zy + 3.5]], 2);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return nurikabe_mono;
},
function(){
const toji_brewer_mono = (() => {
  // 酒蔵の杜氏 1bit 12fps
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
  // 藍の布は格子の地模様
  const indigo = base => (x, y, i, j) => ((i % 6 === 0 && j % 3 === 0) || (j % 6 === 0 && i % 3 === 0) ? 0.75 : base);
  function scene(f, t, ph) {
    fit(0.91, 0, 0);
    const s = sin(ph * 2), c = cos(ph * 2);
    const lean = round(s * 1.5);
    // 踏み台と足
    box(6, 58, 22, 7, (x, y, i, j) => (y < 59.5 ? 0.9 : rnd(i >> 3, j) > 0.8 ? 0.15 : 0.45), 1);
    for (const x of [13, 22]) {
      layer(() => {
        seg(x, 45, x, 55, 3.6, 3, [0.05, 0.35]);
        ell(x + 1.5, 56.5, 4.6, 2.4, [0.7, 1.1]);
      });
    }
    // 白い上着
    layer(() => {
      poly([[10 + lean, 27], [24 + lean, 27], [27, 46], [8, 46]], [0.65, 1.1]);
    });
    // 藍の前掛け
    layer(() => {
      poly([[11 + lean, 35], [25 + lean, 35], [28, 52], [9, 52]], indigo(0.14));
      seg(10 + lean, 36, 26 + lean, 36, 1.2, 1.2, W);
      ln(18 + lean * 0.5, 39, 18, 50, W, 1);
    });
    ln(12 + lean, 28, 17 + lean, 34.5, B, 2);
    // 頭
    layer(() => {
      ell(18 + lean, 18, 9, 9, [0.7, 1.1]);
      ell(11 + lean, 20, 3, 4, 0.15);
      ell(17 + lean, 12, 8.5, 4, (x, y, i, j) => ((i + j * 2) % 5 === 0 ? 0.6 : 0.05));
      ell(14.5 + lean, 21, 1.4, 2, 0.75);
    });
    // 白い鉢巻き
    layer(() => {
      box(9 + lean, 12, 19, 4, W, 1);
      seg(9 + lean, 14, 5 + lean, 11 + s, 1.6, 1, W);
      seg(9 + lean, 15, 4 + lean, 18 + c, 1.6, 1, W);
      ln(10 + lean, 14, 27 + lean, 14, 0.7, 1);
    });
    ell(21.8 + lean, 19.4, 1.1, 1.6, B);
    dot(21.4 + lean, 18.8, 0.6, W);
    ln(19.8 + lean, 16.8, 24 + lean, 17.2, B, 2);
    ell(23 + lean, 22.4, 2, 1.2, 0.6);
    dot(27 + lean, 20.8, 1, B);
    ln(23 + lean, 25, 25.4 + lean, 24.2, B, 2);
    // 大桶の口と酒
    layer(() => {
      ell(47, 38, 19, 6, [0.3, 0.8]);
      ell(47, 38, 16, 4.4, [0.8, 1.1]);
    });
    // 櫂棒
    const tipx = 47 + c * 8, tipy = 39 + s * 2;
    const hx = 28 + c * 3, hy = 22 + s * 2;
    layer(() => {
      seg(hx - 3, hy - 5, tipx, tipy, 1.4, 1.4, [0.4, 0.9]);
    });
    layer(() => { ell(tipx, tipy, 4, 2.2, W); }, 1);
    // 泡
    for (let i = 0; i < 9; i++) {
      const q = (t * 3 + i * 0.37) % 1;
      const x = 34 + (i * 11) % 27, y = 37 + (i % 3);
      const r = 0.6 + q * 1.9;
      layer(() => {
        ell(x, y, r, r * 0.8, W);
        if (r > 1.3) dot(x + r * 0.3, y + r * 0.2, 1, 0.3);
      }, 1);
    }
    // 腕
    layer(() => {
      seg(14 + lean, 30, hx - 4, hy + 7, 3.4, 2.6, [0.6, 0.95]);
      seg(hx - 4, hy + 7, hx + 1, hy + 2, 2, 1.8, 0.85);
    });
    layer(() => {
      seg(22 + lean, 31, hx - 2, hy + 1, 3.4, 2.6, [0.75, 1.1]);
      ell(hx - 1, hy - 1, 2.8, 2.6, [0.75, 1.1]);
      ln(hx - 2.6, hy - 1, hx + 0.6, hy - 1.4, B, 1);
    });
    // 桶の前面（板と箍）
    layer(() => {
      shape(28, 38, 66, 64, (x, y, i, j) => {
        const u = (x - 47) / 19;
        if (abs(x - 47) > 19 - (y - 38) * 0.1) return null;
        const top = 38 + 6 * sqrt(max(0, 1 - u * u));
        const bot = 59 + 5 * sqrt(max(0, 1 - u * u));
        if (y < top || y > bot) return null;
        const hoop = y - top;
        const shade = clamp(0.95 - abs(u + 0.35) * 0.75, 0.05, 1);
        if ((hoop > 4 && hoop < 7) || (hoop > 15 && hoop < 18)) {
          if (hoop < 4.6 || (hoop > 6.4 && hoop < 7) || hoop < 15.6 || hoop > 17.4) return B;
          return (i + j) % 4 < 2 ? shade * 0.3 : shade * 0.9;
        }
        if ((round(x * 2) - 56) % 11 === 0) return B;
        return rnd(i, j >> 2) > 0.86 ? shade - 0.3 : shade + 0.08;
      });
    });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      puff(42 + i * 9 + sin(q * TAU + i * 2) * 2, 30 - q * 20, q < 0.6 ? 2 : 1.2);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return toji_brewer_mono;
},
function(){
const samue_mono = (() => {
  // 作務衣 1bit 12fps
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
  // 藍染めの織り地。v が大きいほど明るい
  const cloth = v => (x, y, i, j) => {
    const w = (i + j) % 4 === 0 ? 0.14 : (i - j + 400) % 8 === 0 ? 0.08 : -0.04;
    return v + w + (rnd(i >> 3, j >> 3) - 0.5) * 0.08;
  };
  function scene(f, t, ph) {
    fit(0.91);
    const w = sin(ph * 2), w2 = sin(ph * 2 - 1.2);
    // 下衣
    layer(() => {
      poly([[23, 38], [49, 38], [52 + w2, 64], [39 + w2, 65], [36, 48], [33 - w2, 65], [20 - w2, 64]], cloth(0.22));
      ln(27, 45, 25 - w2, 61, B, 2);
      ln(45, 45, 47 + w2, 61, B, 2);
      ln(21 - w2, 61, 32 - w2, 62, W, 2);
      ln(40 + w2, 62, 51 + w2, 61, W, 2);
      ln(36, 44, 36, 48, B, 2);
    });
    // 袖
    layer(() => {
      poly([[24, 9], [16, 12], [5 - w, 28 + w], [8 - w, 33 + w2], [15 - w, 35 + w2], [25, 25]], cloth(0.42));
      ln(6 - w, 28 + w, 15 - w, 33 + w2, W, 3);
      ln(22, 14, 11 - w, 29, B, 1);
      ln(17, 12.6, 7 - w, 27, W, 1);
    });
    layer(() => {
      poly([[48, 9], [56, 12], [67 + w2, 28 - w2], [64 + w2, 33 - w], [57 + w2, 35 - w], [47, 25]], cloth(0.2));
      ln(66 + w2, 28 - w2, 57 + w2, 33 - w, W, 3);
      ln(50, 14, 61 + w2, 29, B, 1);
    });
    // 上衣
    layer(() => {
      poly([[23, 9], [31, 7], [41, 7], [49, 9], [50, 42], [36, 44], [22, 42]], (x, y, i, j) => cloth(x < 30 ? 0.45 : x > 44 ? 0.18 : 0.32)(x, y, i, j));
      // 刺し子の点
      for (let y = 14; y < 42; y += 4) for (let x = 25 + (y % 8 ? 2 : 0); x < 49; x += 5) dot(x, y, 1, W);
      ln(25, 16, 24.6, 40, B, 2);
      ln(47, 16, 47.4, 40, B, 2);
    });
    // えりの打ち合わせ
    layer(() => {
      poly([[29, 7], [36, 22], [43, 7], [40, 7], [36, 16], [32, 7]], W);
    });
    layer(() => {
      poly([[41, 7], [45, 9], [30, 34], [27, 31]], 0.12);
      ln(44, 9.4, 30, 33, W, 2);
      ln(41, 9, 28.6, 30.6, 0.5, 1);
    });
    layer(() => {
      poly([[27, 8], [31, 7], [38, 21], [35, 24]], 0.12);
      ln(31, 7.4, 37.6, 20.6, W, 2);
    });
    // ポケット
    layer(() => {
      box(39, 29, 8, 8, cloth(0.3), 1);
      ln(40, 31, 45.5, 31, W, 2);
      for (let x = 40; x < 46; x += 1.6) dot(x, 35, 0.6, W);
    }, 1);
    ln(22, 41, 36, 43, W, 2);
    ln(36, 43, 50, 41, W, 2);
    // 結び紐
    layer(() => {
      ell(30, 34, 2.8, 2.4, [0.7, 1.1]);
      path([[30, 35], [27 + w, 42], [27 + w2 * 2.5, 50]], 1.1, [0.75, 1.1]);
      path([[31, 35], [33 + w2, 42], [32 + w * 2.5, 48]], 1.1, [0.75, 1.1]);
      ln(28.5, 34, 31.5, 33.4, B, 1);
    });
    // 風の線
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = 4 + q * 9, y = 40 + i * 7;
      if (q < 0.8) {
        const p = [];
        for (let k = 0; k < 7 - i; k++) p.push([x + k, y + sin(k / 2 + ph * 2)]);
        stroke(p, 2);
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
return samue_mono;
},
function(){
const spectroscope_mono = (() => {
  // 分光器 1bit 12fps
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
  // 虹の7色は7種の模様で描き分ける
  const BAND = [
    () => 0.12,
    (i, j) => ((i + j) % 4 < 2 ? 0 : 0.85),
    () => 0.92,
    (i, j) => (j % 4 < 2 ? 0.15 : 0.9),
    () => 0.62,
    (i, j) => (i % 4 < 2 ? 0.1 : 0.75),
    () => 0.32
  ];
  const brass = (y0, h) => (x, y) => {
    const u = (y - y0) / h;
    return u < 0.12 ? 0.55 : u < 0.36 ? W : u < 0.55 ? 0.7 : u < 0.8 ? 0.3 : 0.55;
  };
  function scene(f, t, ph) {
    fit(0.95);
    // 支柱と台
    layer(() => {
      cyl(36, 27, 6, 16, [0.1, 1.1]);
      box(27, 41, 24, 4, (x, y) => (y < 42 ? W : 0.4), 1);
    });
    // 筒
    layer(() => {
      xf(0.16, 37, 20);
      cyl(16, 13, 44, 15, (x, y, i, j) => {
        const u = (y - 13) / 14;
        if (u > 0.18 && u < 0.3) return (i & 1) ? W : 0.6;
        return u < 0.5 ? 0.22 : u < 0.82 ? 0.02 : 0.3;
      });
      for (const x of [20, 36, 54]) {
        cyl(x, 12, 4, 17, brass(12, 16));
        ln(x - 0.4, 12, x - 0.4, 28, B, 2);
        ln(x + 3.4, 12, x + 3.4, 28, B, 2);
      }
      cyl(60, 15, 5, 11, [0, 0.5]);
      cyl(64, 13, 3, 15, brass(13, 14));
      ell(16, 20, 2.6, 7.4, [0.3, 1.1]);
      box(15, 17, 2, 7, W, 0);
    });
    xf();
    layer(() => { ell(39, 27, 4, 3.5, [0.2, 1.1]); dot(39, 27, 1.4, B); });
    // 白い入射光
    stroke([[4, 9], [13, 15.4]], 4, WHITE, BLACK);
    for (let k = 0; k < 3; k++) {
      const q = (t * 4 + k / 3) % 1;
      spark(4 + q * 9, 9 + q * 6.6, 1);
    }
    // 虹色の帯
    layer(() => {
      box(8, 48, 56, 18, (x, y) => (y < 49.2 ? 0.55 : 0.04), 3);
      const on = floor(f / 4) % 12;
      for (let i = 0; i < 7; i++) {
        const lit = on === i || on > 7;
        const x = 12 + i * 7;
        box(x - 0.5, 50.5, 7, 13, W, 1);
        box(x, 51, 6, 12, (lx, ly, px, py) => BAND[i](px, py), 0);
        if (lit) {
          ln(x + 1, 52, x + 1, 61, W, 3);
          ln(x + 2, 52, x + 2, 61, B, 1);
        } else ln(x + 1, 52, x + 1, 54, W, 2);
        if (on === i) {
          ln(x - 1, 49.4, x + 6, 49.4, W, 2);
          ln(x - 1, 64.4, x + 6, 64.4, W, 2);
        }
      }
    });
    // 分かれる光
    for (let i = 0; i < 7; i++) {
      for (let k = 1; k < 4; k++) {
        if ((((k + i - floor(f / 2)) % 2) + 2) % 2) puff(44 + (i - 3) * k * 1.9, 40 + k * 2, 0.5);
      }
    }
    if (f % 8 >= 4) spark(14, 16, 2);
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return spectroscope_mono;
},
function(){
const ointment_tube_mono = (() => {
  // 軟膏チューブ 1bit 12fps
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
  // 金属の円筒：上に強い照り
  const metal = (y0, h) => (x, y, i, j) => {
    const u = clamp((y - y0) / h, 0, 1);
    return u < 0.12 ? 0.6 : u < 0.3 ? W : u < 0.55 ? 0.8 : u < 0.72 ? 0.55 : u < 0.9 ? 0.25 : 0.6;
  };
  function scene(f, t, ph) {
    const c = (f + 26) % 48;
    const out2 = c < 32 ? c / 32 : 1;
    const sq = c < 32 ? round(sin(c / 32 * PI) * 2) : 0;
    // 本体(斜め)
    layer(() => {
      xf(0.55, 32, 28);
      poly([[13, 21], [25, 20 + sq], [45, 19], [49, 22], [49, 35], [45, 38], [25, 37 - sq], [13, 36]], metal(19, 19));
      shape(24, 19, 40, 38, (x, y, i, j) => {
        if (y < 20 + sq + (x < 25 ? 1 : 0) || y > 37 - sq) return null;
        const u = (y - 19) / 19;
        return u < 0.14 ? 0.3 : u < 0.28 ? 0.7 : u < 0.7 ? 0.2 : 0.04;
      });
      ln(24, 20 + sq, 24, 37 - sq, B, 2);
      ln(40.4, 20, 40.4, 37, B, 2);
      // 白い十字
      box(29, 23, 5, 12, W, 0);
      box(26, 26, 11, 6, W, 0);
      ln(42.4, 22, 42.4, 35, 0.3, 2);
      cyl(49, 24, 5, 10, metal(24, 9));
      cyl(54, 26, 3, 6, metal(26, 5));
      for (let y = 25; y < 33; y += 2) ln(49, y, 53, y, B, 1);
      ln(48.6, 23, 48.6, 34, B, 2);
    });
    // 巻かれた後端
    layer(() => {
      xf(0.55, 32, 28);
      ell(12, 28.5, 5, 9.5, (x, y, i, j) => {
        const d = hypot((x - 12) / 5, (y - 28.5) / 9.5);
        const k = (d * 3.6 + f / 4) % 2;
        return d < 0.18 ? B : k < 0.55 ? B : k < 1.3 ? W : 0.5;
      });
    });
    xf();
    // 乳白色の薬
    const nx = 53.5, ny = 41.5;
    const pts = [[nx, ny], [56.5, 45], [57, 50], [53, 53], [49, 54], [48, 58], [53, 61], [59, 59]];
    const n = out2 * (pts.length - 1);
    if (n > 0.2) {
      layer(() => {
        for (let i = 1; i <= ceil(n); i++) {
          const u = min(1, n - i + 1), a = pts[i - 1], b = pts[i];
          seg(a[0], a[1], a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 3, 3, [0.7, 1.15]);
        }
      });
    }
    // 蓋
    layer(() => {
      poly([[11, 51], [27, 51], [28, 63], [10, 63]], 0.3);
      cyl(10, 52, 19, 12, (x, y) => {
        const u = (x - 10) / 18;
        return u < 0.14 ? 0.45 : u < 0.36 ? 0.85 : u < 0.7 ? 0.3 : 0.08;
      });
      ell(19, 51.5, 8.5, 3, [0.4, 0.95]);
      ell(19, 51.5, 4, 1.4, B);
      for (let x = 12; x < 28; x += 3) ln(x, 55, x, 62, B, 2);
      ln(10.5, 54, 27.5, 54, W, 1);
    });
    if (c >= 30 && c < 44) spark(57, 49, c % 6 < 3 ? 2 : 1);
    if (f % 24 < 8) spark(34, 14, f % 8 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return ointment_tube_mono;
},
function(){
const pancreas_organ_mono = (() => {
  // 膵臓 1bit 12fps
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
  const lobes = [
    [17, 41, 11, 11], [20, 52, 8, 8], [26, 37, 10, 10], [33, 39, 10, 10], [40, 35, 10, 9.5],
    [47, 32, 9, 9], [54, 27, 8.5, 8], [60, 23, 6.5, 6], [13, 35, 7, 7], [28, 49, 7, 7]
  ];
  const duct = [[16, 49], [19, 43], [26, 42], [34, 40], [41, 36], [49, 33], [55, 27], [61, 23]];
  function scene(f, t, ph) {
    const beat = f % 24;
    const p = beat < 3 ? 1.05 : beat < 6 ? 1.02 : 1;
    fit(0.95 * p, 0, 0);
    layer(() => {
      for (const [x, y, rx, ry] of lobes) ell(x, y, rx, ry, [0.45, 1]);
    });
    // 粒立つ小葉
    for (let i = 0; i < 34; i++) {
      const b = lobes[i % lobes.length];
      const a = i * 2.4, d = 0.25 + (i % 5) * 0.13;
      const x = b[0] + cos(a) * b[2] * d, y = b[1] + sin(a) * b[3] * d;
      ell(x, y, 2.3, 2, (lx, ly, px, py, nx, ny) => (nx + ny > 0.55 ? 0.12 : nx + ny < -0.5 ? W : 0.75 - (ny + nx) * 0.15));
    }
    // 中を通る管
    layer(() => {
      path(duct, 2, 0.18);
      seg(26, 42, 24, 36, 1.1, 0.8, 0.18);
      seg(34, 40, 37, 46, 1.1, 0.8, 0.18);
      seg(41, 36, 39, 29, 1.1, 0.8, 0.18);
      seg(49, 33, 52, 38, 1.1, 0.8, 0.18);
      seg(55, 27, 52, 22, 1.1, 0.8, 0.18);
      lines(duct.map(q => [q[0] - 0.4, q[1] - 0.9]), 0.7, 1);
    });
    for (let k = 0; k < 3; k++) {
      const q = (t * 2 + k / 3) % 1;
      const u = (1 - q) * (duct.length - 1), i = min(duct.length - 2, floor(u)), v = u - i;
      ell(duct[i][0] + (duct[i + 1][0] - duct[i][0]) * v, duct[i][1] + (duct[i + 1][1] - duct[i][1]) * v, 1.5, 1.5, W);
    }
    // 流れ出る滴
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k / 2) % 1;
      const x = 16 - q * 5, y = 53 + q * q * 12;
      puff(x, y - (q < 0.3 ? 1.4 : 2.2), 0.4);
      puff(x, y, q < 0.3 ? 0.9 : 1.6);
    }
    ell(16, 36, 2.8, 1.8, W);
    ell(39, 29, 2.2, 1.3, W);
    if (beat < 8) spark(59, 12, beat < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return pancreas_organ_mono;
},
function(){
const water_slide_mono = (() => {
  // ウォータースライダー 1bit 12fps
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
  const course = [[14, 13], [24, 11], [36, 14], [50, 17], [57, 23], [52, 30], [38, 31], [24, 33], [16, 39], [20, 46], [30, 49], [42, 50], [50, 56]];
  const at = q => {
    const u = q * (course.length - 1), i = min(course.length - 2, floor(u)), v = u - i;
    const a = course[i], b = course[i + 1];
    return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];
  };
  // 支柱・プール・滑り台は動かないので一度だけ描く
  fit(0.89, 0, 1);
  const park = grab(() => {
    for (const [x, y] of [[12, 14], [55, 26], [18, 40]]) {
      layer(() => {
        cyl(x, y, 4, 61 - y, [0.2, 1.1]);
        for (let v = y + 6; v < 58; v += 7) ln(x, v, x + 3, v, B, 1);
      });
    }
    layer(() => {
      ell(38, 58, 28, 8, [0.1, 0.7]);
      ell(38, 56.5, 25, 5.6, 0.7);
    });
    for (let i = 0; i < course.length - 1; i++) {
      const a = course[i], b = course[i + 1];
      layer(() => {
        seg(a[0], a[1], b[0], b[1], 5, 5, i % 2 ? [0.05, 0.6] : [0.7, 1.15]);
      }, 1);
    }
  });
  function scene(f, t, ph) {
    fit(0.89, 0, 1);
    stamp(park, 0, 0, 0);
    // プールの波紋
    for (let i = 0; i < 5; i++) {
      const x = 17 + i * 9 + sin(ph * 2 + i) * 2;
      ln(x, 57 + (i % 2) * 3, x + 4, 57 + (i % 2) * 3, B, 2);
      ln(x + 1, 55.8 + (i % 2) * 3, x + 4, 55.8 + (i % 2) * 3, W, 2);
    }
    // 流れる水
    for (let k = 0; k < 60; k++) {
      const q = k / 60;
      const [x, y] = at(q);
      const m = ((k - f) % 6 + 6) % 6;
      if (m < 3) ell(x, y - 1.5, 1.8, 1.4, m < 2 ? W : 0.55);
    }
    // 浮き輪と子ども
    const q = ((f + 14) % 48) / 36;
    if (q <= 1) {
      const [x, y] = at(q);
      layer(() => {
        ell(x, y - 8, 4.8, 4.6, [0.85, 1.15]);
        ell(x, y - 11.6, 4.8, 2, 0.1);
      }, 3);
      layer(() => {
        ell(x, y - 0.8, 7.8, 3.8, (lx, ly) => (abs(lx - x) > 2.4 && abs(lx - x) < 5.4 ? W : ly > y + 0.4 ? 0.05 : 0.3));
        ell(x, y - 2.4, 3.4, 1.1, B);
      }, 3);
      dot(x - 1.8, y - 7.8, 1.3, B); dot(x + 1.8, y - 7.8, 1.3, B);
      ln(x - 1, y - 6, x + 1, y - 6, B, 1);
    }
    // 水しぶき
    const s = (f + 14) % 48;
    const big = s >= 34 ? (s - 34) / 14 : -1;
    for (let k = 0; k < 9; k++) {
      const a = PI + (k + 0.5) / 9 * PI;
      const q2 = big >= 0 ? big : (t * 4 + k / 9) % 1;
      const d = big >= 0 ? 5 + q2 * 13 : 3 + q2 * 6;
      const x = 51 + cos(a) * d, y = 57 + sin(a) * d * 0.9 + q2 * q2 * (big >= 0 ? 8 : 4);
      puff(x, y, big >= 0 ? 2.2 * (1 - q2) + 0.5 : 0.8);
    }
  }

  return function(frame = 0) {
    const f = ((floor(frame) % N) + N) % N;
    begin();
    scene(f, f / N, f / N * TAU);
    return finish();
  };
})();
return water_slide_mono;
},
function(){
const massage_chair_mono = (() => {
  // マッサージチェア 1bit 12fps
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
  const shell = (x, y, i, j) => (x < 24 ? W : x > 48 ? 0.6 : 0.88);
  // 黒革：照り返しの帯と細かなしぼ
  const leather = (cx, half) => (x, y, i, j) => {
    const u = (x - cx) / half;
    if (u > -0.78 && u < -0.56) return 0.55;
    return rnd(i, j) > 0.94 ? 0.5 : u < 0 ? 0.12 : 0.02;
  };
  function scene(f, t, ph) {
    fit(0.95);
    const sq = round((sin(ph * 2) + 1) * 1.2);
    // 外殻(白)
    layer(() => {
      poly([[20, 6], [46, 6], [54, 14], [53, 46], [14, 46], [13, 14]], shell);
      lines([[20, 9], [16, 15], [17, 30]], 0.4, 2);
      lines([[46, 9], [50.5, 15], [50, 30]], 0.25, 2);
    });
    // 背もたれの黒革
    layer(() => {
      box(21, 9, 25, 34, leather(33.5, 12.5), 6);
      box(25, 6, 17, 11, leather(33.5, 8.5), 4);
      ln(33.5, 20, 33.5, 40, B, 2);
      ln(28, 9, 38, 9, W, 2);
      lines([[24, 17], [28, 18.4], [39, 18.4], [43, 17]], W, 1);
    });
    // もみ玉の波
    for (let i = 0; i < 4; i++) {
      const y = 21 + i * 6;
      const w = sin(ph * 3 - i * 1.3);
      const r = 2 + (w + 1) * 0.9;
      for (const x of [28, 39]) {
        layer(() => {
          ell(x, y, r, r * 0.85, w > 0.3 ? [0.75, 1.15] : [0.1, 0.7]);
          if (w <= 0.3) dot(x - r * 0.35, y - r * 0.35, 1, W);
        });
      }
    }
    // 座面
    layer(() => {
      box(18, 40, 31, 10, leather(33.5, 16), 3);
      ln(20, 41.4, 46, 41.4, W, 2);
      for (let x = 22; x < 46; x += 2) dot(x, 46.4, 0.6, W);
    });
    // 脚部
    layer(() => {
      box(19, 49, 29, 17, shell, 4);
      box(22 + sq, 50, 11 - sq, 14, leather(27.5 + sq / 2, 5.5), 3);
      box(34, 50, 11 - sq, 14, leather(39.5 - sq / 2, 5.5), 3);
      ln(23 + sq, 55, 30, 55, 0.6, 2);
      ln(36, 55, 43 - sq, 55, 0.6, 2);
    });
    // 肘掛け
    for (const [x, s] of [[7, 1], [48, -1]]) {
      layer(() => {
        box(x, 31, 13, 26, (lx, ly) => (lx - x < 3 ? W : lx - x > 9.5 ? 0.45 : 0.82), 5);
        box(x + 2, 30, 9, 9, leather(x + 6, 4.5), 4);
        ln(x + 6 + s * 2, 42, x + 6 + s * 2, 52, 0.25, 2);
        ln(x + 3, 32, x + 8, 31.4, W, 2);
      });
    }
    layer(() => { box(52, 41, 5, 7, 0.06, 1); }, 1);
    dot(53.2, 43, 2, f % 16 < 8 ? W : 0.4);
    dot(55, 43, 1, W);
    ln(52.6, 45.6, 55.4, 45.6, W, 1);
    // 効きを示す波線
    for (let k = 0; k < 2; k++) {
      const q = (t * 3 + k / 2) % 1;
      if (q > 0.8) continue;
      for (const s of [-1, 1]) {
        const x = 33.5 + s * (25 + q * 5), y = 15 + k * 3;
        stroke([[x, y], [x + s * 1.6, y + 2], [x, y + 4], [x + s * 1.6, y + 6]], 2);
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
return massage_chair_mono;
}
]);
