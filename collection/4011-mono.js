window.pixelBatch("4011-mono",[
function(){
const polar_bear_mono = (() => {
  // ホッキョクグマ　1bit 12fps 48コマ
  const SX = 0, SY = 0, Z = 1;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  const FUR = (u, v, x, y, l) => 0.55 + l * 0.75;
  function claws(list, y) { for (const x of list) seg(x, y - 0.6, x, y + 1.4, "K", 1.6); }
  function ice() {
    group(() => {
      poly([[9, 52], [18, 48], [52, 48], [62, 52], [58, 60], [12, 60]], [0.5, 0.5], 0);
      poly([[9, 52], [18, 48], [52, 48], [62, 52], [50, 55], [22, 55]], [0.88, 1.05], 1.2);
      poly([[22, 55], [50, 55], [46, 62], [26, 62]], [0.6, 0.75], 1.2);
      poly([[9, 52], [22, 55], [26, 62], [12, 60]], [0.35, 0.55], 1.2);
      poly([[62, 52], [50, 55], [46, 62], [58, 60]], [0.15, 0.35], 1.2);
      seg(17, 50.5, 30, 49.4, "W", 2); seg(24, 57, 29, 60, "W", 1.8); seg(52, 56.5, 55, 58, "W", 1.6);
      seg(14, 55, 18, 58, "W", 1.4);
    }, 2);
  }
  function body(br) {
    ell(34, 41, 16, 14 + br * 0.4, FUR, 2.4);
    path([[29, 47], [33, 49], [38, 48]], "K", 1.1);
    ell(20, 49, 7.5, 5, FUR, 2.4); claws([15, 18, 21], 51.5);
    ell(47, 49, 7.5, 5, FUR, 2.4); claws([46, 49, 52], 51.5);
    cap(25, 36, 30, 47, 4.6, 3.6, FUR, 2.4);
  }
  function arm(f) {
    const a = -0.55 + Math.sin(f * Math.PI / 6) * 0.35;
    const hx = 46 + Math.cos(a) * 11, hy = 39 + Math.sin(a) * 11;
    cap(44, 39, hx, hy, 5, 4.4, FUR, 2.4);
    ell(hx + 1, hy, 2, 1.8, [0.45, 0.45], 1);
    ell(hx + 1, hy - 3, 0.7, 0.7, "K", 0); ell(hx + 3.2, hy - 2, 0.7, 0.7, "K", 0);
  }
  function head(blink) {
    for (const x of [22, 44]) { ell(x, 12, 4.6, 4.6, FUR, 2.4); ell(x, 13, 2.2, 2.2, [0.35, 0.35], 1); }
    ell(33, 22, 14, 12, FUR, 2.6);
    ell(33, 27, 7, 5, [0.9, 1.15], 1.4);
    ell(33, 24.8, 3, 1.9, "K", 0);
    ell(32.2, 24, 0.8, 0.5, "W", 0);
    seg(33, 26, 33, 29, "K", 1.8);
    path([[30, 29], [31, 30.4], [33, 29], [35, 30.4], [36, 29]], "K", 1.6);
    eye(25, 19, blink); eye(40, 19, blink);
    for (const x of [23.5, 42.5]) for (let k = 0; k < 3; k++) seg(x + k * 1.3 - 1, 27.4, x + k * 1.3 - 1.6, 28.8, "K", 1);
  }
  function scene(f, ph) {
    const tilt = Math.round(Math.sin(ph) * 2), br = f % 24 < 12 ? 0 : 1;
    bake("ice", ice);
    bake("body" + br, () => body(br));
    bake("arm" + (f % 12), () => arm(f % 12));
    const blink = f === 30 || f === 31;
    bake("head" + (blink ? 1 : 0), () => head(blink), tilt, Math.abs(tilt) > 1 ? 1 : 0);
    const t = (f + 40) % 24;
    if (t < 16) {
      const x = 50 + Math.floor(t / 2), y = 29 - Math.floor(t / 4), r = t < 4 ? 2.2 : t < 11 ? 4.6 : 3;
      const list = [[x, y, r]];
      if (t > 4) list.push([x + 4, y - 3, r * 0.75]);
      beads(list, 1.6);
    }
    twinkle(f, 10, 16, 53);
    twinkle(f, 34, 53, 57);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return polar_bear_mono;
},
function(){
const reindeer_animal_mono = (() => {
  // トナカイ　1bit 12fps 48コマ
  const SX = -1.2, SY = 0.2, Z = 0.96;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  const BR = [0.12, 0.62], DARK = [0.02, 0.3];
  function leg(x, y, kx, ky, fx, fy, tone) {
    group(() => {
      cap(x, y, kx, ky, 3.2, 2.1, tone, 0);
      cap(kx, ky, fx, fy, 2, 1.8, tone, 0);
      rect(fx - 2, fy, 5, 3, "K", 1);
      seg(fx - 1.6, fy + 0.3, fx + 1.6, fy + 0.3, "W", 1.4);
    }, 2.2);
  }
  function antler(dx, dy, tone) {
    group(() => {
      for (const [a, b, c, d, r, s] of [[48, 22, 43, 14, 1.8, 1.6], [43, 14, 42, 6, 1.6, 1.1], [43, 14, 36, 10, 1.4, 1], [36, 10, 34, 5, 1.1, 0.9],
        [42, 9, 47, 5, 1.2, 0.9], [46, 18, 53, 14, 1.4, 1], [39, 12, 35, 14, 1.1, 0.9]]) cap(a + dx, b + dy, c + dx, d + dy, r, s, tone, 0);
    }, 2);
  }
  function back() {
    antler(8, 0, [0.35, 0.6]);
    leg(22, 44, 20, 54, 21, 62, DARK);
    leg(43, 45, 43, 54, 43, 62, DARK);
    ell(11, 35, 4, 5.5, [0.8, 1.1], 2, 0.6);
    ell(30, 41, 20, 11.5, BR, 2.4);
    ell(16, 40, 5, 7, [0.8, 1.15], 1);
    for (const [x, y] of [[24, 36], [30, 34], [27, 41], [35, 37], [21, 45], [33, 45], [39, 40]]) seg(x, y, x + 1.8, y + 0.6, "W", 1.4);
    path([[14, 33], [24, 30], [36, 31.6]], "W", 1.4);
    leg(17, 45, 13, 54, 15, 62, BR);
  }
  function front() {
    cap(43, 40, 52, 27, 8.5, 6, BR, 2.4);
    group(() => {
      ell(49, 39, 6.5, 10, [0.82, 1.15], 0, 0.5);
      for (const [x, y] of [[45, 46], [48, 49], [51, 45]]) poly([[x - 2, y - 3], [x + 3, y - 3], [x, y + 2]], "W", 0);
      for (const [x, y] of [[46, 42], [49, 45], [50, 38], [47, 36]]) seg(x, y, x - 0.8, y + 2, "K", 1);
    }, 1.6);
    group(() => {
      ell(52, 27, 8.5, 7.5, BR, 0);
      cap(54, 29, 62, 32, 5.5, 3.8, BR, 0);
    }, 2.4);
    ell(62, 32.5, 4, 3.6, [0.85, 1.1], 1.4);
    ell(64, 31, 2.2, 1.8, "K", 1);
    ell(63.2, 30.2, 0.6, 0.5, "W", 0);
    seg(60, 35.2, 63, 35.2, "K", 1.6);
  }
  function scene(f) {
    const bob = f % 24 < 12 ? 0 : 1;
    const paw = f % 24;
    const lift = paw < 6 ? [1, 3, 5, 6, 4, 2][paw] : 0;
    const drag = paw >= 6 && paw < 12 ? [3, 1, -1, -3, -2, -1][paw - 6] : 0;
    bake("back", back);
    bake("paw" + lift + "_" + drag, () => leg(46, 44, 47 + drag, 54 - lift, 47 + drag * 2, 62 - lift, BR));
    bake("front", front, 0, bob);
    const blink = f === 20 || f === 21;
    bake("eye" + blink, () => {
      ell(53.5, 25.6, 3, 3, "W", 1.2);
      eye(53, 24, blink);
      path([[51, 21.4], [56, 21.6]], "K", 1.8);
    }, 0, bob);
    const tw = f >= 36 && f < 44 ? (f % 4 < 2 ? 3 : 1) : 0;
    bake("ear" + tw, () => {
      cap(46, 24, 38, 21 + tw, 3.2, 1.2, BR, 2.2);
      seg(44, 23.6, 40, 22 + tw, "W", 2);
    }, 0, bob);
    bake("antler", () => antler(0, 0, [0.7, 1.1]), 0, bob);
    if (paw >= 7 && paw < 14) {
      const d = paw - 7, list = [];
      for (const [x, y, s] of [[55, 63, 1], [58, 61, 2], [61, 63, 3]]) if (d < 4 + s) list.push([x + d / 2, y - d / 2, 1.4]);
      beads(list, 1.5);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reindeer_animal_mono;
},
function(){
const ermine_stoat_mono = (() => {
  // オコジョ　1bit 12fps 48コマ
  const SX = 0, SY = 0, Z = 1;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  const SN = (u, v, x, y, l) => 0.6 + l * 0.7;
  function tail(sw) {
    group(() => {
      cap(38, 54, 50, 56, 5, 4.4, SN, 0);
      cap(50, 56, 56 + sw * 0.5, 47, 4.4, 3.8, SN, 0);
      cap(56 + sw * 0.5, 47, 55 + sw, 37, 4, 3, "K", 0);
      ell(55 + sw, 36, 3, 4, "K", 0);
      path([[53.4 + sw, 44], [53 + sw, 38], [54 + sw, 34]], "W", 1.4);
    }, 2.4);
  }
  function body() {
    ell(20, 59, 6, 3, SN, 2); ell(39, 59, 6, 3, SN, 2);
    group(() => {
      cap(30, 30, 29, 50, 8.5, 11, SN, 0);
      ell(30, 52, 12, 9, SN, 0);
      ell(28, 42, 5, 12, "W", 0);
    }, 2.4);
    ell(22, 55, 6, 7, SN, 1.8);
    ell(39, 55, 6, 7, SN, 1.8);
    ell(20, 61, 5.5, 2.4, SN, 2); ell(40, 61, 5.5, 2.4, SN, 2);
    for (const x of [17.5, 20.5, 39.5, 42.5]) seg(x, 61, x, 63, "K", 1.4);
    cap(22, 37, 27, 43, 3.4, 2.4, SN, 1.8);
    cap(38, 37, 32, 43, 3.4, 2.4, SN, 1.8);
    for (const x of [26, 28, 31, 33]) seg(x, 44, x, 45.6, "K", 1.4);
  }
  function head(look, blink) {
    const s = Math.sign(look);
    for (const x of [19 - s, 41 - s]) {
      ell(x + look, 12, 5, 5.5, SN, 2.4);
      ell(x + look, 13, 2.6, 3, [0.35, 0.35], 1);
    }
    group(() => {
      ell(30 + look, 21, 13.5, 11, SN, 0);
      poly([[18 + look, 23], [42 + look, 23], [34 + look, 33], [26 + look, 33]], [0.95, 0.95], 0);
    }, 2.4);
    const m = look + Math.round(look * 0.7);
    eye(23 + m, 18, blink, 1.1); eye(35 + m, 18, blink, 1.1);
    ell(30 + m, 26, 2.8, 1.7, "K", 0);
    ell(29 + m, 25.4, 0.8, 0.5, "W", 0);
    path([[27 + m, 29], [28 + m, 30.2], [30 + m, 28.6], [32 + m, 30.2], [33 + m, 29]], "K", 1.5);
    for (const x of [21.5, 39]) for (let k = 0; k < 3; k++) seg(x + m + k * 1.2 - 1, 24, x + m + k * 1.2 - 1.6, 25.4, "K", 1);
    for (const d of [-1, 1]) {
      seg(30 + look + d * 10, 27, 30 + look + d * 17.5, 26, "K", 1.3);
      seg(30 + look + d * 10, 29, 30 + look + d * 16.5, 31.4, "K", 1.3);
    }
  }
  function scene(f) {
    const look = [0, 0, -1, -2, -3, -3, -3, -2, -1, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0][Math.floor(f / 2)];
    const sw = Math.round(Math.sin(f * Math.PI / 12) * 2.4);
    bake("tail" + sw, () => tail(sw));
    bake("body", body);
    const blink = f === 12 || f === 13;
    bake("head" + look + blink, () => head(look, blink));
    twinkle(f, 30, 12, 46, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ermine_stoat_mono;
},
function(){
const dormouse_sleep_mono = (() => {
  // ヤマネ　1bit 12fps 48コマ
  const SX = 0, SY = 0, Z = 1;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  const DM = [0.4, 0.9], CREAM = [0.9, 1.15];
  function body(br) {
    ell(33, 40 - br / 2, 26, 19 + br / 2, [0.3, 0.85], 2.6);
    group(() => {
      for (let k = 0; k <= 16; k++) {
        const a = 0.14 + k / 16 * 1.5;
        ell(33 + Math.cos(a) * 19, 40 - br / 2 - Math.sin(a) * (15 + br / 2), 2.4, 2.4, "K", 0);
      }
    }, 0);
    for (const [x, y] of [[30, 25], [38, 30], [47, 34], [55, 42], [52, 30], [22, 25], [44, 26], [50, 46]]) seg(x, y - br / 2, x + 3, y + 1.2 - br / 2, "W", 1.6);
  }
  function face() {
    ell(22, 41, 14.5, 12.5, DM, 2.4);
    ell(19, 47, 8, 5.5, CREAM, 1.4);
    path([[13, 39], [15, 41.4], [18, 41.4], [20, 39]], "K", 2.4); seg(12.4, 39, 11, 37.6, "K", 1.6);
    path([[26, 40], [28, 42.4], [31, 42.4], [33, 40]], "K", 2.4); seg(33.6, 40, 35, 38.6, "K", 1.6);
    ell(20, 45.6, 2.4, 1.6, "K", 0); ell(19.2, 45, 0.7, 0.5, "W", 0);
    path([[17, 49], [20, 50.2], [23, 49]], "K", 1.5);
    for (const x of [12, 29]) for (let k = 0; k < 3; k++) seg(x + k * 1.3 - 1, 44.6, x + k * 1.3 - 1.8, 46.4, "K", 1.1);
    for (const [y, d] of [[47.4, -1], [50.4, 1]]) { seg(12, y, 5, y + d, "K", 1.2); seg(27, y, 34, y + d, "K", 1.2); }
  }
  function ears(tw) {
    ell(11, 27, 5.5, 6, DM, 2.4, -0.5); ell(11, 28, 2.8, 3.4, [0.2, 0.3], 1, -0.5);
    const d = tw > 1 ? 2 : 0;
    ell(31, 27 + d, 5.5, 6 - tw / 2, DM, 2.4, 0.5); ell(31, 28 + d, 2.8, 3.4 - tw / 2, [0.2, 0.3], 1, 0.5);
  }
  function tail() {
    const pts = [[53, 41], [53, 48], [49, 53], [43, 56], [36, 57], [30, 57], [23, 55]];
    group(() => {
      pts.forEach((p, i) => ell(p[0], p[1], 7.6 - i * 0.35, 6.4 - i * 0.25, [0.45, 1], 0));
      pts.forEach((p, i) => {
        seg(p[0] - 2, p[1] - 3, p[0] + 1.4, p[1] - 4, "W", 1.8);
        seg(p[0] - 1, p[1] + 2, p[0] + 2.4, p[1] + 0.6, "K", 1.4);
        seg(p[0] + 2, p[1] - 0.6, p[0] + 4.4, p[1] - 2, "K", 1.2);
        seg(p[0] - 4, p[1] + 1, p[0] - 2, p[1] - 0.6, "K", 1.1);
      });
      ell(21, 55, 4, 3.6, CREAM, 0);
    }, 2.6);
    ell(28, 51, 2.4, 2, "W", 1.8); ell(34, 52, 2.4, 2, "W", 1.8);
  }
  function scene(f, ph) {
    const br = Math.round(Math.max(0, Math.sin(ph * 2)) * 2);
    const tw = f >= 32 && f < 38 ? [2, 3, 0, 2, 3, 1][f - 32] : 0;
    bake("body" + br, () => body(br));
    bake("face", face);
    bake("ears" + tw, () => ears(tw));
    bake("tail", tail);
    [0, 1].forEach(i => {
      const t = (f + i * 24) % 48;
      if (t >= 30) return;
      const s = t < 8 ? 1.4 : t < 22 ? 2.2 : 1.4, x = 46 + Math.floor(t / 4), y = 17 - Math.floor(t / 4);
      path([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], "W", 2.2, 1.6);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dormouse_sleep_mono;
},
function(){
const manul_cat_mono = (() => {
  // マヌルネコ　1bit 12fps 48コマ
  const SX = -1.4, SY = 3, Z = 0.93;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  // 灰色の毛は点描の中間調
  const MG = (u, v, x, y, l) => 0.38 + l * 0.42 + (hash(x >> 1, y >> 1) - 0.5) * 0.45;
  function tufts(list) { for (const [x, y, a, b] of list) poly([[x, y - 2.5], [x + a, y + b], [x, y + 2.5]], [0.55, 0.55], 1.4); }
  function body() {
    tufts([[16, 36, -5, 2], [15, 44, -6, 2], [18, 52, -5, 3], [52, 36, 5, 2], [53, 44, 6, 2], [50, 52, 5, 3]]);
    ell(34, 43, 20, 16.5, MG, 2.4);
    ell(34, 46, 10, 11, [0.82, 1.1], 0);
    for (const [x, y] of [[25, 41], [30, 45], [37, 43], [42, 47], [28, 51]]) seg(x, y, x + 2, y + 2, "K", 1.2);
    for (const s of [-1, 1]) for (const y of [36, 42]) seg(34 + s * 18, y, 34 + s * 12, y + 2, "K", 2.2);
    for (const x of [26, 41]) {
      ell(x, 56, 6, 4.5, MG, 2.4);
      for (const d of [-2, 1]) seg(x + d, 57, x + d, 60, "K", 1.6);
    }
  }
  function tail(sw) {
    const p = [[47, 56], [57, 58], [63, 52 - sw * 0.5], [63 + sw * 0.5, 43], [61 + sw * 1.5, 36]];
    group(() => {
      for (let i = 0; i < 4; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 4.4, 4.4, [0.55, 1], 0);
      for (const i of [1, 2, 3]) {
        const a = p[i - 1], b = p[i + 1], x = p[i][0], y = p[i][1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        cap(x + dy / L * 4.2, y - dx / L * 4.2, x - dy / L * 4.2, y + dx / L * 4.2, 1.8, 1.8, "K", 0);
      }
      ell(p[4][0], p[4][1], 4.2, 4.6, "K", 0);
      ell(p[4][0] - 1.6, p[4][1] - 1.8, 0.8, 1.2, "W", 0);
    }, 2.4);
  }
  function head(squint, blink) {
    for (const [x, s] of [[13, -1], [55, 1]]) {
      ell(x, 17, 6.5, 6, MG, 2.4);
      ell(x + s, 17, 3, 2.8, [0.85, 0.85], 1.2);
      seg(x - 3, 12.4, x + 3, 12.4, "K", 2.6);
    }
    group(() => {
      ell(34, 25, 22, 14.5, MG, 0);
      tufts([[15, 26, -8, 3], [17, 32, -7, 5], [53, 26, 8, 3], [51, 32, 7, 5]]);
    }, 2.4);
    for (const [x, y] of [[29, 13], [34, 12], [39, 13], [31, 16], [37, 16]]) rect(x, y, 2, 2, "K");
    for (const s of [-1, 1]) {
      path([[34 + s * 14, 28], [34 + s * 21, 30]], "K", 2);
      path([[34 + s * 13, 31], [34 + s * 19, 34]], "K", 2);
      ell(34 + s * 9, 23, 6, 4.5, [0.9, 1.1], 0);
    }
    ell(34, 32, 9, 6, [0.88, 1.1], 1);
    for (const x of [25, 43]) {
      const s = x < 34 ? 1 : -1;
      if (blink) { seg(x - 4, 24.4, x + 4, 24.4, "K", 2.6); continue; }
      ell(x, 23.5, 4.6, squint ? 2 : 3.2, "W", 1.8);
      ell(x + 0.3, squint ? 24 : 23.8, 1.6, squint ? 1.7 : 2.7, "K", 0);
      ell(x - 0.6, squint ? 23.4 : 22.6, 0.6, 0.6, "W", 0);
      const top = squint ? 22.6 : 20.8;
      seg(x - 5, top - s * 1.1, x + 5, top + s * 1.1, "K", squint ? 3.6 : 3);
      seg(x - 4, 27.6, x + 4, 27.6, "K", 1.2);
    }
    poly([[31, 28], [38, 28], [34.5, 32]], "K", 0);
    seg(33, 29, 34, 29, "W", 1.4);
    path([[30, 36], [32, 34], [34, 33], [36, 34], [38, 36]], "K", 1.8);
    seg(34.3, 31, 34.3, 33, "K", 1.6);
    for (const s of [-1, 1]) {
      seg(34 + s * 7, 32, 34 + s * 20, 36, "W", 1.4, 1);
      seg(34 + s * 7, 34, 34 + s * 17, 40, "W", 1.4, 1);
    }
  }
  function scene(f, ph) {
    const sw = Math.round(Math.sin(ph) * 4) / 4;
    bake("body", body);
    bake("tail" + sw, () => tail(sw));
    const squint = f >= 24 && f < 36, blink = f === 8 || f === 9;
    bake("head" + squint + blink, () => head(squint, blink));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return manul_cat_mono;
},
function(){
const leopard_gecko_mono = (() => {
  // ヒョウモントカゲモドキ　1bit 12fps 48コマ
  const SX = 1.4, SY = 1.4, Z = 1;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  const GY = [0.66, 1.08];
  function spots(list) { for (const [x, y, r] of list) ell(x + 1, y + 0.6, r > 1 ? 1.9 : 1.2, r > 1 ? 1.5 : 1, "K", 0); }
  function glimb(x, y, kx, ky, fx, fy) {
    group(() => {
      cap(x, y, kx, ky, 4, 3, GY, 0);
      cap(kx, ky, fx, fy, 2.8, 2.2, GY, 0);
      for (const [a, b] of [[-5, 1], [-2, 3], [2, 3], [5, 1]]) cap(fx, fy, fx + a, fy + b, 1.3, 1.1, "W", 0.9);
    }, 2.2);
  }
  function tail(sw) {
    group(() => {
      cap(46, 46, 54, 43, 6, 7.4, GY, 0);
      cap(54, 43, 57, 32 + sw, 7.4, 6, GY, 0);
      cap(57, 32 + sw, 52 + sw * 2, 22 + sw * 2, 6, 3, GY, 0);
      cap(52 + sw * 2, 22 + sw * 2, 46 + sw * 3, 20 + sw * 3, 2.8, 1.2, GY, 0);
      spots([[49, 42, 2], [55, 45, 1], [54, 36, 2], [59, 30, 0], [52, 29, 2], [50 + sw * 2, 23 + sw * 2, 1], [55, 50, 0]]);
    }, 2.4);
  }
  function body() {
    glimb(44, 44, 49, 50, 50, 56);
    ell(37, 43, 15, 10.5, GY, 2.4, -0.12);
    ell(34, 49, 12, 4, "W", 1);
    spots([[36, 35, 2], [43, 38, 2], [30, 41, 1], [39, 43, 1], [47, 43, 0], [33, 35, 0], [46, 35, 1]]);
    glimb(31, 46, 36, 53, 37, 58);
    glimb(19, 43, 13, 50, 13, 56);
    group(() => {
      ell(22, 29, 17, 13.5, GY, 0);
      ell(16, 36, 12, 7.5, GY, 0);
    }, 2.6);
    ell(17, 39.5, 10, 3.4, "W", 0);
    spots([[20, 17, 2], [28, 19, 1], [13, 19, 1], [33, 25, 2], [33, 33, 0], [25, 15.4, 0], [30, 30, 0]]);
    path([[5.6, 36], [9, 38], [14, 39], [20, 38], [27, 34]], "K", 1.8);
    ell(7.4, 32.4, 0.8, 0.7, "K", 0);
  }
  function gaze(blink) {
    ell(22, 27, 7.6, 7.6, "W", 2.4);
    if (blink) {
      ell(22, 27, 7, 7, [0.55, 0.9], 0);
      path([[15.6, 28], [19, 30.4], [25, 30.4], [28.6, 28]], "K", 2.4);
    } else {
      ell(22, 27, 6.4, 6.4, "K", 0);
      ell(22.6, 29, 4, 3, [0.25, 0.25], 0);
      ell(22, 27, 2.2, 5, "K", 0);
      ell(19.6, 24.4, 1.9, 1.8, "W", 0);
      ell(25.4, 30.4, 1, 1, "W", 0);
    }
    path([[14, 20.6], [18, 17.6], [25, 17.6], [30.4, 21.6]], "K", 2);
  }
  function scene(f, ph) {
    const sw = Math.round(Math.sin(ph) * 4) / 4;
    bake("tail" + sw, () => tail(sw));
    bake("body", body);
    const blink = f === 40 || f === 41;
    bake("eye" + blink, () => gaze(blink));
    const t = f - 12;
    if (t >= 0 && t < 18) {
      const k = t < 6 ? t / 6 : t < 12 ? 1 : (18 - t) / 6;
      const ex = t >= 6 && t < 12 ? 8 + (t - 6) * 1.4 : 8, ey = 38 - 10 * k;
      group(() => {
        cap(10, 38, 10 - 4 * k, 38 - 6 * k, 2, 2, [0.3, 0.7], 0);
        cap(10 - 4 * k, 38 - 6 * k, ex + 7 * k, ey - k, 2, 2.4, [0.3, 0.7], 0);
      }, 2);
      seg(10 - 3.4 * k, 38 - 6 * k, ex + 5 * k, ey - k, "W", 1.2);
    }
    twinkle(f, 34, 40, 32);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leopard_gecko_mono;
},
function(){
const poison_dart_frog_mono = (() => {
  // ヤドクガエル　1bit 12fps 48コマ
  const SX = 0.2, SY = 1.4, Z = 0.95;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  const BL = (u, v, x, y, l) => 0.12 + l * 0.6;
  function toes(x, y) {
    for (const [a, b] of [[-5, 1], [0, 3], [5, 1]]) {
      group(() => {
        cap(x, y, x + a, y + b, 1.6, 1.2, [0.4, 0.8], 0);
        ell(x + a, y + b, 1.9, 1.6, [0.55, 1], 0);
      }, 1.8);
    }
  }
  function leafAndLegs() {
    group(() => {
      poly([[3, 52], [14, 46], [30, 44], [48, 45], [58, 47], [65, 43], [61, 52], [50, 60], [32, 62], [15, 59]], [0.92, 0.92], 0);
      poly([[3, 52], [30, 53], [58, 47], [50, 60], [32, 62], [15, 59]], [0.62, 0.62], 0);
      path([[5, 52], [20, 55], [36, 55], [52, 51], [63, 45]], "K", 2);
      for (const x of [16, 28, 40, 50]) { seg(x, 54.6, x + 6, 59, "K", 1.4); seg(x - 2, 53.6, x + 3, 49, "K", 1.4); }
    }, 2.4);
    for (const s of [-1, 1]) {
      group(() => {
        ell(34 + s * 17, 43, 8.5, 9.5, BL, 0, -s * 0.5);
        ell(34 + s * 19, 40, 2.6, 2.2, "K", 0); ell(34 + s * 17, 47, 2.2, 2, "K", 0);
        ell(34 + s * 19 - 3, 37, 1.2, 0.8, "W", 0);
      }, 2.4);
      toes(34 + s * 22, 51);
    }
    ell(34, 37, 17, 14.5, BL, 2.4);
    for (const [x, y, r] of [[21, 34, 2.4], [47, 33, 2.6], [23, 43, 2], [45, 43, 2]]) ell(x, y, r, r * 0.8, "K", 0);
    for (const s of [-1, 1]) {
      cap(34 + s * 11, 40, 34 + s * 12, 51, 4.2, 3, BL, 2.4);
      seg(34 + s * 11 - 2, 41, 34 + s * 12 - 1.6, 49, "W", 1.6);
      toes(34 + s * 12, 52);
    }
  }
  function throat(puff) {
    ell(34, 38 + puff, 10 + puff * 1.6, 6 + puff * 1.3, [0.7, 1.15], 2);
    if (puff > 1) seg(29, 37 + puff, 32, 36.6 + puff, "W", 2.6);
  }
  function head(blink) {
    for (const x of [21, 47]) ell(x, 20, 8, 8, BL, 2.4);
    ell(34, 27, 18, 9, BL, 0);
    for (const x of [21, 47]) {
      if (blink) path([[x - 5, 19], [x - 2, 22], [x + 2, 22], [x + 5, 19]], "K", 2.6);
      else {
        ell(x, 20, 5.6, 5.6, "W", 0);
        ell(x, 20.4, 4.4, 4.6, "K", 0);
        ell(x - 1.7, 18.4, 1.6, 1.6, "W", 0);
        ell(x + 1.8, 22.4, 0.8, 0.8, "W", 0);
      }
    }
    for (const [x, y, r] of [[34, 19, 2.6], [30.6, 23.6, 1.3], [37.6, 24.4, 1.3]]) ell(x, y, r, r * 0.8, "K", 0);
    ell(31.4, 27, 0.6, 0.6, "K", 0); ell(36.6, 27, 0.6, 0.6, "K", 0);
    path([[22, 29], [26, 32], [34, 33], [42, 32], [46, 29]], "K", 2.2);
    seg(27.6, 21.4, 30.4, 19.8, "W", 1.6);
  }
  function scene(f) {
    const puff = [0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0][Math.floor(f / 2) % 12];
    bake("base", leafAndLegs);
    bake("throat" + puff, () => throat(puff));
    const blink = f === 26 || f === 27 || f === 44;
    bake("head" + blink, () => head(blink));
    twinkle(f, 6, 10, 53);
    twinkle(f, 30, 57, 50);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poison_dart_frog_mono;
},
function(){
const japanese_white_eye_mono = (() => {
  // メジロ　1bit 12fps 48コマ
  const SX = -0.6, SY = -0.4, Z = 0.96;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  const OL = [0.25, 0.8];
  function tsubaki(x, y, s) {
    group(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 2 / 5 - 1.2;
        const px = x + Math.cos(a) * 5 * s, py = y + Math.sin(a) * 5 * s;
        ell(px, py, 5 * s, 5 * s, [0.02, 0.5], 1.2);
        seg(px + Math.cos(a) * 3 * s - Math.sin(a) * 2 * s, py + Math.sin(a) * 3 * s + Math.cos(a) * 2 * s, px + Math.cos(a) * 3.6 * s + Math.sin(a) * s, py + Math.sin(a) * 3.6 * s - Math.cos(a) * s, "W", 1.3);
      }
    }, 2.4);
    ell(x, y, 3.6 * s, 3.6 * s, "W", 1.8);
    for (const [a, b] of [[-1.4, -1], [1.2, -0.4], [0, 1.4], [1.8, -2], [-1.8, 1.2]]) ell(x + a * s, y + b * s, 0.6, 0.6, "K", 0);
  }
  function leaf(x, y, a, r) {
    group(() => {
      ell(x, y, r, r * 0.52, [0.02, 0.4], 0, a);
      seg(x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.8, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, "W", 1.5);
    }, 2);
  }
  function branch() {
    leaf(17, 60, -0.5, 8);
    leaf(60, 47, 1.1, 7);
    leaf(44, 62, 0.35, 9);
    group(() => {
      cap(10, 63, 24, 55, 3.4, 3, [0.15, 0.55], 0);
      cap(24, 55, 46, 54, 3, 2.6, [0.15, 0.55], 0);
      cap(46, 54, 58, 46, 2.6, 2, [0.15, 0.55], 0);
      cap(30, 55, 38, 64, 1.8, 1.2, [0.15, 0.55], 0);
      for (const [x, y] of [[12, 61], [28, 54.4], [41, 53.4], [49, 51]]) seg(x, y, x + 4, y - 1, "W", 1.4);
    }, 2.4);
  }
  function tailf(t) {
    group(() => {
      poly([[23, 36 - t], [8, 33 - t * 2], [6, 37 - t * 2], [10, 39 - t * 2], [8, 43 - t * 2], [25, 45]], [0.3, 0.55], 0);
      seg(10, 36 - t * 2, 24, 40 - t / 2, "W", 1.5); seg(11, 40 - t * 2, 24, 43, "K", 2);
    }, 2.4);
  }
  function body() {
    for (const x of [30, 37]) { seg(x, 49, x, 53.6, "K", 3); seg(x - 2.4, 54.4, x + 2.4, 54.4, "K", 2.6); }
    ell(32, 39, 14, 11, OL, 2.4, -0.2);
    ell(36, 45, 9, 5, [0.88, 1.15], 1.2, -0.2);
    group(() => {
      ell(27, 39, 10, 5.5, [0.15, 0.6], 0, 0.25);
      seg(20, 38, 30, 41, "W", 1.6); seg(20, 41, 28, 43, "K", 1.6); seg(21, 35.8, 31, 38, "W", 1.1);
    }, 1.8);
  }
  function head(shut) {
    ell(40, 27, 11, 10.5, OL, 2.4);
    ell(43, 33, 6, 4, [0.85, 1.1], 1);
    poly([[49, 25], [59.6, 29], [49, 31]], "K", 1.6);
    seg(50, 26.4, 56, 28.6, "W", 1.3);
    ell(44, 25, 5.2, 5.2, "W", 1.2);
    if (shut) seg(42, 25.4, 46.4, 25.4, "K", 2.4);
    else { ell(44, 25, 3, 3, "K", 0); ell(43, 23.8, 1, 1, "W", 0); }
    seg(33, 21, 37, 18, "W", 1.5);
  }
  function scene(f) {
    const peck = f % 24;
    const dip = peck < 10 ? [0, 1, 3, 5, 6, 4, 6, 4, 2, 0][peck] : 0;
    const tail = f % 16 < 8 ? Math.round(Math.sin((f % 8) * Math.PI / 4) * 3) : 0;
    bake("branch", branch);
    bake("tail" + tail, () => tailf(tail));
    bake("body", body);
    const shut = f === 18 || f === 19;
    bake("head" + shut, () => head(shut), dip * 0.6, dip);
    bake("f1", () => tsubaki(57.4, 36, 0.9));
    bake("f2", () => tsubaki(20, 56, 0.75));
    if (dip >= 6) { spark(61, 31, 4); beads([[63, 27, 1.4], [56, 26, 1.4]], 1.5); }
    twinkle(f, 14, 62, 42);
    twinkle(f, 38, 17, 53);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_white_eye_mono;
},
function(){
const crested_ibis_mono = (() => {
  // トキ　1bit 12fps 48コマ
  const SX = -0.4, SY = -1.8, Z = 0.95;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  const TK = [0.66, 1.15], LEG = [0.25, 0.6];
  function wing(a, tone) {
    group(() => {
      const sx = 31, sy = 37;
      for (let k = 4; k >= 0; k--) {
        const b = a - k * 0.19, L = 25 - k * 2.4;
        cap(sx - k, sy + k, sx + Math.cos(b) * L, sy + Math.sin(b) * L, 4, 1.8, tone, 1.3);
      }
      ell(sx, sy + 1, 7, 5.5, tone, 1);
    }, 2.4);
  }
  function legs() {
    group(() => {
      cap(35, 51, 35, 66, 1.4, 1.3, LEG, 0);
      seg(35, 66.6, 41, 67.8, "K", 2.6); seg(35, 66.6, 30, 67.8, "K", 2.6); seg(35, 66.6, 37, 68.4, "K", 2.4);
    }, 2);
    group(() => { cap(30, 50, 25, 56, 1.8, 1.4, LEG, 0); cap(25, 56, 31, 58, 1.2, 1.1, LEG, 0); }, 2);
    group(() => {
      poly([[20, 40], [5, 50], [7, 53], [11, 52], [12, 55], [26, 50]], [0.7, 0.95], 0);
      seg(8, 51, 21, 44, "K", 1.4); seg(12, 53, 24, 47, "K", 1.4);
    }, 2.4);
    ell(32, 43, 15, 10, TK, 2.4, -0.28);
  }
  function headf(flut, shut) {
    group(() => {
      cap(41, 40, 47, 31, 6, 3.8, TK, 0);
      cap(47, 31, 45, 22, 3.8, 4, TK, 0);
    }, 2.4);
    group(() => {
      for (let k = 0; k < 4; k++) cap(43, 17 + k, 31 + k * 2, 11 + k * 5 + (k % 2 ? flut : -flut), 2, 0.8, [0.75, 1.1], 1.2);
    }, 2);
    ell(47, 19, 7.5, 6.5, TK, 2);
    group(() => {
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        ell(54 + t * 11, 20 + t * t * 15, 2.1 - t * 1.2, 2.1 - t * 1.2, "K", 0);
      }
    }, 1.4);
    seg(54.4, 19, 60, 21.8, "W", 1.2);
    ell(51, 20, 5.2, 4.6, [0.15, 0.35], 1.8);
    ell(51, 19, 2.6, 2.6, "W", 1);
    if (shut) seg(49, 19.2, 53, 19.2, "K", 2.2);
    else { ell(51.2, 19.2, 1.5, 1.5, "K", 0); ell(50.6, 18.5, 0.55, 0.55, "W", 0); }
  }
  function scene(f, ph) {
    const open = Math.round((1 - Math.cos(ph)) / 2 * 12) / 12, bob = f % 24 < 12 ? 0 : 1;
    const flut = Math.round(Math.sin(f * Math.PI / 6) * 1.5);
    bake("far" + open, () => wing(-2.2 - open * 0.25 + 0.35, [0.3, 0.65]));
    bake("legs", legs);
    const shut = f === 14 || f === 15;
    bake("head" + flut + shut, () => headf(flut, shut), 0, bob);
    bake("near" + open, () => wing(2.85 + open * 1.15, TK));
    twinkle(f, 24, 14, 62, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crested_ibis_mono;
},
function(){
const silkworm_cocoon_mono = (() => {
  // カイコと繭　1bit 12fps 48コマ
  const SX = 0.6, SY = 0.8, Z = 0.94;
  const S = 156, N = S * S, Q = S / 68;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const dx_ = u => ((u + SX - 34) * Z + 34.5) * Q - 0.5, dy_ = v => ((v + SY - 34) * Z + 34.5) * Q - 0.5;
  const ux = x => ((x + 0.5) / Q - 34.5) / Z + 34 - SX, uy = y => ((y + 0.5) / Q - 34.5) / Z + 34 - SY;
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c; }
  function ink(t, x, y) {
    if (t === "K") return 1;
    if (t === "W" || t >= 0.95) return 2;
    if (t <= 0.05) return 1;
    return t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1;
  }
  function tint(t, u, v, x, y, l) {
    if (typeof t === "function") t = t(u, v, x, y, l);
    else if (typeof t === "object" && t) t = t[0] + (t[1] - t[0]) * l;
    return t === null ? null : ink(t, x, y);
  }
  // 形の外側に黒い輪郭を付けて書き込む
  function commit(idx, val, line) {
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let k = 0; k < r.length; k++) {
          const X = x + r[k][0], Y = y + r[k][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < idx.length; k++) { g[idx[k]] = val[k]; msk[idx[k]] = 0; }
  }
  // line: 輪郭の太さ(px) / "in": すでに描いた面の内側だけ
  function area(x0, y0, x1, y1, fn, line) {
    const clip = line === "in";
    const lw = line === undefined ? 2 : clip ? 0 : line;
    const xa = Math.max(1, Math.floor(dx_(x0)) - 1), xb = Math.min(S - 2, Math.ceil(dx_(x1)) + 1);
    const ya = Math.max(1, Math.floor(dy_(y0)) - 1), yb = Math.min(S - 2, Math.ceil(dy_(y1)) + 1);
    const idx = [], val = [];
    for (let y = ya; y <= yb; y++) {
      const v = uy(y);
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(ux(x), v, x, y);
        if (c === null) continue;
        idx.push(i); val.push(c); msk[i] = 1;
      }
    }
    commit(idx, val, lw);
  }
  function ell(cx, cy, rx, ry, tone, line, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tint(tone, x, y, X, Y, clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45));
    }, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, line) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y, X, Y) => inside(p, x, y)
      ? tint(tone, x, y, X, Y, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)))
      : null, line);
  }
  function cap(x0, y0, x1, y1, r0, r1, tone, line) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      return tint(tone, x, y, X, Y, clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2));
    }, line);
  }
  // 太さ w(px) の折れ線。edge で白線に黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2, pts = p.map(q => [dx_(q[0]), dy_(q[1])]);
    const col = tone === undefined ? "K" : tone;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const m = h / (Q * Z) + 0.5;
    area(a - m, b - m, c + m, d + m, (x, y, X, Y) => {
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1], p1 = pts[i], ax = p1[0] - p0[0], ay = p1[1] - p0[1];
        const t = clamp(((X - p0[0]) * ax + (Y - p0[1]) * ay) / (ax * ax + ay * ay || 1));
        const ex = X - p0[0] - t * ax, ey = Y - p0[1] - t * ay;
        if (ex * ex + ey * ey <= h * h + 0.15) return ink(col, X, Y);
      }
      return null;
    }, edge || 0);
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function rect(x, y, w, h, tone, line) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], tone, line === undefined ? 0 : line);
  }
  function group(fn, line) {
    const prev = g;
    g = new Uint8Array(N); fn();
    const t = g; g = prev;
    const idx = [], val = [];
    for (let i = 0; i < N; i++) if (t[i]) { idx.push(i); val.push(t[i]); msk[i] = 1; }
    commit(idx, val, line === undefined ? 2 : line);
  }
  // 一度だけ描いて使い回すレイヤー（ox, oy は移動量）
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round((ox || 0) * Q * Z), my = Math.round((oy || 0) * Q * Z);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
    }
  }
  function spark(u, v, r) {
    if (r < 1) return;
    const X = Math.round(dx_(u)), Y = Math.round(dy_(v));
    for (let i = -r - 1; i <= r + 1; i++) {
      dot(X + i, Y - 1, 1); dot(X + i, Y + 1, 1); dot(X - 1, Y + i, 1); dot(X + 1, Y + i, 1);
    }
    dot(X - r - 2, Y, 1); dot(X + r + 2, Y, 1); dot(X, Y - r - 2, 1); dot(X, Y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(X + i, Y, 2); dot(X, Y + i, 2); }
    if (r > 3) { dot(X - 1, Y - 1, 2); dot(X + 1, Y - 1, 2); dot(X - 1, Y + 1, 2); dot(X + 1, Y + 1, 2); }
  }
  function twinkle(f, at, u, v, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(u, v, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒（湯気・息・しずく） list: [u, v, 半径px]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) {
        const X = Math.round(dx_(q[0])), Y = Math.round(dy_(q[1]));
        for (const o of disc(pass ? q[2] : q[2] + (edge || 1.6))) dot(X + o[0], Y + o[1], pass ? 2 : 1);
      }
    }
  }
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k <= h; k += 0.4) {
      if ((k - f / 2 + seed * 5 + 96) % 12 >= 8) continue;
      list.push([x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7, y - k, k < h - 4 ? 1.5 : 0.8]);
    }
    beads(list, 1.5);
  }
  function eye(x, y, shut, s) {
    s = s || 1;
    if (shut) { path([[x - 1.6 * s, y + 1.2], [x + 0.5, y + 2.4], [x + 2.6 * s, y + 1.2]], "K", 2.4); return; }
    ell(x + 0.5, y + 1.5, 1.8 * s, 2.3 * s, "K", 0);
    ell(x - 0.1, y + 0.6, 0.75 * s, 0.8 * s, "W", 0);
  }

  const SILK = (u, v, x, y, l) => 0.66 + l * 0.6;
  function leaf(bite) {
    group(() => {
      poly([[3, 40], [9, 29], [18, 27], [23, 19], [34, 17], [45, 19], [50, 26], [60, 27], [65, 38], [61, 50], [50, 58], [34, 62], [18, 58], [7, 51]], [0.2, 0.55], 0);
      path([[33, 62], [34, 45], [35, 20]], "W", 2.2);
      for (const [x, y, a, b] of [[34, 52, 12, 42], [34, 40, 18, 29], [34, 52, 58, 42], [34, 40, 49, 27], [34, 30, 27, 22]]) seg(x, y, a, b, "W", 1.5);
      // かじり跡をくり抜く
      const r = 20 + bite * 4;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = ux(x) - 7, v = uy(y) - 33;
        if (u * u + v * v < r) g[y * S + x] = 0;
      }
    }, 2.6);
    cap(33, 61, 37, 66, 1.6, 1.2, [0.3, 0.5], 2);
  }
  function cocoon() {
    ell(48, 40, 10, 15, SILK, 2.8, 0.45);
    for (let k = -2; k <= 2; k++) path([[41 + k, 36 + k * 5], [47 + k, 34 + k * 5], [54 + k * 0.5, 37 + k * 5]], [0.35, 0.35], 1.4);
    path([[43, 48], [50, 47], [54, 42]], "K", 1.2);
    seg(55, 27, 61, 23, "W", 1.4, 1); seg(40, 54, 33, 57, "W", 1.4, 1);
  }
  function worm(f) {
    const chew = f % 12 < 6, ph = f * Math.PI / 24;
    [[37, 52], [32, 51], [27, 49], [22, 47], [18, 43]].forEach((p, i) => {
      const w = Math.round(Math.max(0, Math.sin(ph * 4 - i * 1.1)) * 3);
      ell(p[0], p[1] - w, 5.6, 6.2 + w * 0.2, SILK, 2.2);
      ell(p[0] + 1.4, p[1] + 2 - w, 0.7, 0.7, "K", 0);
      if (i < 4) rect(p[0] - 1, p[1] + 6 - w, 3, 2, [0.5, 0.5], 1.4);
    });
    ell(40, 51, 3, 3, SILK, 2);
    path([[40.6, 48], [41, 45], [43.6, 43.6]], "K", 1.8);
    const hx = chew ? 12 : 13, hy = chew ? 36 : 38;
    ell(hx + 2, hy + 1, 7.6, 7, SILK, 2.4);
    ell(hx - 2, hy - 1, 4, 4.4, [0.75, 1.05], 1.2);
    ell(hx + 2.6, hy - 1.8, 1.2, 1.6, "K", 0); ell(hx + 2.2, hy - 2.4, 0.5, 0.5, "W", 0);
    ell(hx - 2.4, hy - 2.2, 1, 1.1, "K", 0);
    if (chew) seg(hx - 4, hy + 1.2, hx - 2, hy + 1.2, "K", 2);
    else ell(hx - 3, hy + 1.6, 1.6, 1.2, "K", 0);
    for (let k = 0; k < 3; k++) seg(hx + 4 + k * 1.2, hy + 2, hx + 3.4 + k * 1.2, hy + 3.6, "K", 1);
  }
  function scene(f) {
    const chew = f % 12 < 6, bite = Math.floor((f % 48) / 12);
    bake("leaf" + bite, () => leaf(bite));
    bake("cocoon", cocoon);
    bake("worm" + (f % 12), () => worm(f % 12));
    if (!chew) beads([[5, 34 + bite, 1.3], [8, 44, 1.3]], 1.5);
    twinkle(f, 4, 52, 31);
    twinkle(f, 20, 44, 45);
    twinkle(f, 36, 57, 40);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * Math.PI / 24);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silkworm_cocoon_mono;
}
]);
