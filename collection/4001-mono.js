window.pixelBatch("4001-mono",[
function(){
const unaju_box_mono = (() => {
  // うな重　1bit 12fps 48コマ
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

  const FIL = [[16, 29], [36, 28]];
  function outline(x, y) {
    return [[x + 3, y], [x + 14, y - 1], [x + 17, y + 2], [x + 16, y + 13], [x + 13, y + 16], [x + 2, y + 15], [x, y + 12], [x + 1, y + 3]];
  }
  function fillet(x, y) {
    poly(outline(x, y), (u, v, X, Y, l) => 0.28 + l * 0.42, 2.6);
    for (let k = 0; k < 3; k++) {
      path([[x + 2, y + 6.5 + k * 4], [x + 8, y + 4 + k * 4], [x + 15, y + 2 + k * 4]], "K", 3.2);
      seg(x + 3, y + 8 + k * 4, x + 14, y + 3.8 + k * 4, "W", 1.2);
    }
    path([[x + 8.5, y + 1], [x + 8, y + 14]], "K", 1.4);
    path([[x + 3, y + 1.6], [x + 13, y + 0.6]], "W", 2);
  }
  function base() {
    poly([[11, 23], [57, 23], [62, 49], [6, 49]], "K", 2);
    path([[11.8, 23.8], [56.2, 23.8], [60.8, 48]], "W", 1.6);
    path([[11.8, 23.8], [7.4, 48]], "W", 1.2);
    poly([[13, 25], [55, 25], [59, 47], [9, 47]], [0.2, 0.55], 2);
    poly([[15, 27], [53, 27], [56, 45], [12, 45]], [0.94, 1.1], 2);
    for (let i = 0; i < 46; i++) {
      const x = 14 + (i * 17) % 40, y = 28.5 + (i * 7) % 16;
      seg(x, y, x + 1, y + (i % 2 ? 0.6 : -0.4), "K", 1.3);
    }
    fillet(16, 29);
    fillet(36, 28);
    poly([[6, 49], [62, 49], [60, 61], [8, 61]], "K", 2);
    seg(7.5, 50.6, 60.5, 50.6, "W", 2.2);
    rect(9, 58.5, 51, 1, [0.5, 0.5]);
    for (const x of [18, 34, 50]) {
      ell(x, 55, 2.6, 1.8, "W", 1);
      ell(x, 55, 1, 0.8, "K", 0);
      seg(x - 5, 55, x - 3.6, 55, "W", 1.6); seg(x + 3.6, 55, x + 5, 55, "W", 1.6);
    }
    seg(8.5, 51, 10, 59, "W", 1);
  }
  function gloss(f) {
    const sh = (f % 24) * 2 - 8;
    for (const [x, y] of FIL) {
      const a = Math.max(0, 2 * (sh - 15)), b = Math.min(14, 2 * (sh - 1));
      if (b <= a) continue;
      seg(x + sh - a * 0.5, y + a, x + sh - b * 0.5, y + b, "W", 4, 0.9);
    }
  }
  function scene(f) {
    bake("base", base);
    gloss(f);
    steam(19, 22, 14, f, 0);
    steam(33, 21, 17, f, 1);
    steam(47, 22, 14, f, 2);
    twinkle(f, 8, 22, 31);
    twinkle(f, 30, 49, 39);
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
return unaju_box_mono;
},
function(){
const tendon_bowl_mono = (() => {
  // 天丼　1bit 12fps 48コマ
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

  function ebi(x0, y0, x1, y1, tx, ty) {
    group(() => {
      poly([[x1 - 2, y1 + 1], [x1 + tx - 4, y1 + ty], [x1 + tx - 1, y1 + ty + 3], [x1 + tx + 1, y1 + ty - 2], [x1 + 2, y1 + 3]], [0.05, 0.5], 1.5);
      poly([[x1, y1], [x1 + tx + 2, y1 + ty + 1], [x1 + tx + 5, y1 + ty + 5], [x1 + 3, y1 + 4]], [0.05, 0.5], 1.5);
      seg(x1, y1 + 1, x1 + tx - 2, y1 + ty + 2, "W", 1.3);
      seg(x1 + 2, y1 + 1, x1 + tx + 2.5, y1 + ty + 3, "W", 1.3);
    });
    group(() => {
      cap(x0, y0, x1, y1, 6, 4.2, [0.55, 1], 0);
      for (let k = 0; k <= 5; k++) {
        const t = k / 5.4, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        ell(x - 3 + (k % 2), y - 2, 2.4, 2.2, [0.6, 1.05], 1);
        ell(x + 3, y + 2 + (k % 2), 2.2, 2, [0.35, 0.8], 1);
        seg(x - 0.5, y + 0.5, x + 0.7, y + 1.2, "K", 1.8);
      }
    }, 2.6);
  }
  function base() {
    ell(34, 40, 27, 9, [0.2, 0.6], 2);
    ell(34, 40, 24, 6.8, [0.02, 0.2], 1.4);
    ell(34, 41, 23, 6, [0.85, 1.1], 1);
    for (let i = 0; i < 30; i++) {
      const x = 14 + (i * 13) % 40, y = 39 + (i * 3) % 7;
      seg(x, y, x + 0.8, y + 0.4, "K", 1.2);
    }
    group(() => {
      cap(12, 37, 17, 26, 3.2, 2.6, [0.1, 0.55], 0);
      cap(17, 26, 19, 22, 1.2, 1, "K", 0);
      seg(11.5, 35, 15.6, 27, "W", 2);
    }, 2.4);
    group(() => {
      poly([[45, 41], [46, 31], [52, 25], [59, 27], [58, 35], [53, 41]], [0.45, 0.85], 0);
      path([[46.6, 31.5], [52, 26], [58.4, 27.6], [57.4, 35]], "K", 4);
      path([[48.5, 30], [53, 25.5], [58.6, 27.6], [57.8, 35], [53.5, 39.5]], "W", 1);
      path([[49.5, 39], [52, 34], [55, 31]], "W", 1.8);
    }, 2.4);
    ebi(24, 40, 21, 19, -2, -10);
    ebi(34, 41, 45, 20, 6, -9);
    area(6, 41, 62, 62, (x, y, X, Y) => {
      const u = (x - 34) / 27.5, v = (y - 40) / 21, lip = 40 + 8.5 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 27) ** 2));
      if (u * u + v * v > 1 || y < lip) return null;
      return ink(clamp(0.28 - u * 0.34 - v * 0.14), X, Y);
    }, 2.4);
    rect(24, 58.5, 21, 3.5, "K", 1.4);
    seg(25, 59.5, 33, 59.5, "W", 1.4);
    const lipY = x => 40 + 8.5 * Math.sqrt(1 - ((x - 34) / 27) ** 2);
    const lip = [];
    for (let x = 8; x <= 60; x += 2) lip.push([x, lipY(x) + 1.2]);
    path(lip, "W", 1.8);
    for (let x = 13; x <= 55; x += 7) {
      const y = lipY(x) + 4.6;
      path([[x - 2.6, y + 1.2], [x, y - 1.4], [x + 2.6, y + 1.2]], "W", 1.8);
    }
  }
  function scene(f) {
    bake("base", base);
    steam(29, 25, 17, f, 0);
    steam(58, 22, 11, f, 2);
    twinkle(f, 4, 22, 28);
    twinkle(f, 20, 40, 29);
    twinkle(f, 34, 52, 31);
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
return tendon_bowl_mono;
},
function(){
const chirashi_sushi_mono = (() => {
  // ちらし寿司　1bit 12fps 48コマ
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

  function shrimp(x, y, fl) {
    group(() => {
      poly([[x + 3 * fl, y + 1], [x + 8.5 * fl, y + 0.5], [x + 6 * fl, y + 5.5]], [0.05, 0.4], 1.4);
      for (let k = 0; k < 6; k++) {
        const a = 3.4 - k * 0.62, cx = x + Math.cos(a) * 4 * fl, cy = y - Math.sin(a) * 3;
        ell(cx, cy, 2.9 - k * 0.2, 2.7 - k * 0.2, [0.55, 1.05], 1);
        seg(cx - 0.6 * fl, cy - 1.2, cx + 0.4 * fl, cy + 1.2, k % 2 ? "K" : "W", 1.2);
      }
    }, 2.4);
  }
  function pod(x, y, a, b) {
    group(() => {
      cap(x, y, x + a, y + b, 2.3, 1.4, [0.05, 0.45], 0);
      seg(x + 1, y, x + a - 1, y + b, "W", 1.6);
    }, 2.2);
  }
  function renkon(x, y) {
    group(() => {
      for (let k = 0; k < 6; k++) ell(x + Math.cos(k * Math.PI / 3) * 3.2, y + Math.sin(k * Math.PI / 3) * 2.4, 2.4, 2, "W", 0);
      ell(x, y, 3.4, 2.6, "W", 0);
      for (let k = 0; k < 5; k++) ell(x + Math.cos(k * 1.26) * 2.9, y + Math.sin(k * 1.26) * 2, 1, 0.85, "K", 0);
      ell(x, y, 0.8, 0.7, "K", 0);
    }, 2.4);
  }
  function base() {
    area(5, 34, 63, 62, (x, y, X, Y) => {
      const u = (x - 34) / 28;
      if (Math.abs(u) > 1) return null;
      const s = Math.sqrt(1 - u * u);
      if (y < 34 || y > 46 + 14 * s) return null;
      return ink(clamp(0.36 - u * 0.38), X, Y);
    }, 2);
    for (const dy of [50, 57]) {
      const p = [];
      for (let x = 7; x <= 61; x += 2) p.push([x, dy - 11 + 13 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 28) ** 2))]);
      path(p, "W", 4, 1.6);
    }
    ell(34, 34, 28, 15, [0.15, 0.7], 2);
    ell(34, 34, 25, 12.5, "K", 0);
    ell(34, 35, 24, 11.5, [0.9, 1.1], 1);
    for (let i = 0; i < 40; i++) {
      const x = 13 + (i * 19) % 43, y = 27 + (i * 7) % 16;
      seg(x, y, x + 0.8, y, "K", 1.2);
    }
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 30);
      const x = 34 + Math.cos(a) * r * 21, y = 34 + Math.sin(a) * r * 9.5;
      const d = [[3, 0.3], [3, 2], [3, -2], [1.4, 2.4], [2.4, -2]][i % 5];
      seg(x - 1, y, x - 1 + d[0], y + d[1], "W", 2, 1.3);
    }
    renkon(34, 26);
    shrimp(21, 31, 1);
    shrimp(47, 33, -1);
    renkon(34, 41);
    pod(16, 40, 9, -4);
    pod(41, 27, 10, 2);
    pod(42, 42, 9, -3);
    for (const [x, y] of [[27, 33], [40, 36], [52, 39], [28, 44]]) {
      ell(x, y, 1.8, 1.6, "K", 1);
      ell(x - 0.5, y - 0.5, 0.65, 0.6, "W", 0);
    }
  }
  function scene(f) {
    bake("base", base);
    [[21, 29], [34, 24], [49, 30], [47, 41], [34, 40], [19, 39]].forEach((p, i) => twinkle(f, i * 8, p[0], p[1], 6));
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
return chirashi_sushi_mono;
},
function(){
const hiyashi_chuka_mono = (() => {
  // 冷やし中華　1bit 12fps 48コマ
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

  function strips(a, kind) {
    group(() => {
      for (let k = -1; k <= 1; k++) {
        const b = a + k * 0.23;
        const x0 = 34 + Math.cos(b) * 6, y0 = 36 + Math.sin(b) * 3.6, x1 = 34 + Math.cos(b) * 21, y1 = 36 + Math.sin(b) * 12;
        const tone = kind === 0 ? [0.02, 0.4] : kind === 1 ? [0.9, 1.1] : [0.4, 0.75];
        cap(x0, y0, x1, y1, 1.4, 1.7, tone, 1.2);
        if (kind === 0) seg(x0 + Math.cos(b) * 2, y0 + Math.sin(b), x1 - Math.cos(b) * 2, y1 - Math.sin(b), "W", 1.3);
        else if (kind === 1) seg(x0 + Math.cos(b) * 3, y0 + Math.sin(b) * 2, x1 - Math.cos(b) * 3, y1 - Math.sin(b) * 2, [0.45, 0.45], 1);
        else seg(x0 + Math.cos(b) * 2, y0 + Math.sin(b), x1 - Math.cos(b) * 4, y1 - Math.sin(b) * 2, "W", 1);
      }
    }, 2.4);
  }
  function base() {
    ell(34, 43, 29, 17, [0.1, 0.55], 2);
    rect(22, 58, 25, 3.5, "K", 1.4);
    ell(34, 42, 25, 14, [0.8, 1.1], 1.6);
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      ell(34 + Math.cos(a) * 27, 43 + Math.sin(a) * 15.5, 0.9, 0.7, "W", 0);
    }
    ell(34, 40, 22, 12.5, [0.8, 1.05], 2.2);
    for (let i = 0; i < 26; i++) {
      const y = 30 + (i * 7) % 20, x = 14 + (i * 11) % 32;
      path([[x, y], [x + 3, y - 1.2], [x + 6, y + 1], [x + 9, y]], "K", 1.1);
    }
    strips(-2.45, 0);
    strips(-0.7, 1);
    strips(0.35, 2);
    strips(1.55, 0);
    strips(2.75, 1);
    strips(-1.55, 2);
    ell(34, 29, 8, 7.5, [0.02, 0.6], 2.6);
    ell(31.4, 26.4, 2.2, 1.7, "W", 0);
    ell(30.4, 30, 0.8, 1, "W", 0);
    group(() => {
      poly([[34, 23], [29, 19], [33, 21], [34, 17.5], [36, 21], [40.5, 19.5], [36, 23]], [0.1, 0.5], 0);
      seg(34, 22, 34, 19, "W", 1);
    }, 2);
  }
  function drip(f, x, y, at, len) {
    const t = (f - at + 48) % 48;
    if (t >= 20) return;
    const d = Math.floor(t * len / 20);
    beads([[x, y + d, 1], [x, y + d + 0.9, 1.9]], 1.4);
  }
  function scene(f) {
    bake("base", base);
    drip(f, 39, 26, 0, 8);
    drip(f, 20, 30, 16, 7);
    drip(f, 49, 33, 30, 8);
    twinkle(f, 8, 31, 26);
    twinkle(f, 34, 54, 45);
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
return hiyashi_chuka_mono;
},
function(){
const tantanmen_bowl_mono = (() => {
  // 担々麺　1bit 12fps 48コマ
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

  function choy(x, y, a) {
    group(() => {
      const ex = x + Math.cos(a) * 11, ey = y + Math.sin(a) * 11;
      cap(x, y, (x + ex) / 2, (y + ey) / 2, 2.6, 2.2, [0.75, 1.1], 1);
      ell(ex, ey, 7, 4.8, [0.2, 0.8], 1.4, a);
      seg((x + ex) / 2, (y + ey) / 2, ex + Math.cos(a) * 4, ey + Math.sin(a) * 4, "W", 1.6);
      for (const s of [-1, 1]) seg(ex - Math.cos(a), ey - Math.sin(a), ex + Math.cos(a + s * 0.7) * 4.5, ey + Math.sin(a + s * 0.7) * 4.5, "W", 1);
    }, 2.4);
  }
  function base() {
    area(5, 33, 63, 62, (x, y) => {
      const u = (x - 34) / 28.5, v = (y - 33) / 25;
      return y < 33 || u * u + v * v > 1 ? null : 1;
    }, 2);
    rect(23, 57, 23, 5, "K", 1.4);
    path([[9, 44], [12, 50], [18, 55]], "W", 2.6);
    ell(20.5, 56.4, 0.8, 0.8, "W", 0);
    path([[60, 42], [57, 49], [52, 54]], [0.4, 0.4], 2);
    const band = [];
    for (let x = 8; x <= 60; x += 2) band.push([x, 33.6 + 18 * Math.sqrt(1 - ((x - 34) / 28) ** 2)]);
    path(band, "W", 1.6);
    for (let i = 1; i < band.length - 1; i += 3) ell(band[i][0], band[i][1] + 2.4, 1.1, 0.8, "W", 0);
    ell(34, 33, 28.5, 13, "K", 2);
    path([[8, 30], [14, 24.5], [24, 21.4]], "W", 1.6);
    ell(34, 33, 26, 10.8, [0.15, 0.55], 1);
    ell(34, 34, 23.5, 9, [0.3, 0.72], 2);
    for (let i = 0; i < 4; i++) {
      path([[13 + i, 34 + i * 2], [18 + i * 2, 36 + i * 2], [23 + i * 2, 35 + i * 2], [28 + i * 3, 38 + i]], "W", 1.6, 1.1);
      path([[40 + i, 40 - i], [46 + i, 39 - i], [51 + i, 36 - i]], "W", 1.6, 1.1);
    }
    choy(22, 32, -2.55);
    choy(25, 31, -1.9);
    group(() => {
      ell(37, 33, 10, 6, [0.05, 0.45], 0);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 16);
        const x = 37 + Math.cos(a) * r * 10, y = 32 + Math.sin(a) * r * 5;
        ell(x, y, 2.2, 1.9, [0.05, 0.6], 1);
        ell(x - 0.7, y - 0.7, 0.55, 0.5, "W", 0);
      }
    }, 2.6);
    for (const [x, y] of [[35, 28], [41, 31], [33, 34], [44, 34]]) rect(x, y, 2, 1.2, "W", 1.2);
  }
  function scene(f) {
    bake("base", base);
    [[18, 36], [27, 40], [47, 39], [53, 32], [39, 41], [50, 27]].forEach((p, i) => {
      const on = (f + i * 8) % 24;
      beads([[p[0], p[1], on < 6 ? 2.4 : 1.6]], 1.4);
      if (on < 6) spark(p[0], p[1] - 1, on < 2 || on > 3 ? 2 : 4);
    });
    steam(18, 24, 14, f, 0);
    steam(37, 24, 19, f, 1);
    steam(51, 25, 15, f, 3);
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
return tantanmen_bowl_mono;
},
function(){
const ebi_fry_plate_mono = (() => {
  // エビフライ定食皿　1bit 12fps 48コマ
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

  function fry(x0, y0, x1, y1) {
    group(() => {
      poly([[x1, y1 + 2], [x1 - 2, y1 - 10], [x1 + 2, y1 - 6], [x1 + 3, y1 - 2]], [0.02, 0.5], 1.4);
      poly([[x1 + 1, y1 + 2], [x1 + 9, y1 - 7], [x1 + 8, y1 - 1], [x1 + 4, y1 + 3]], [0.02, 0.5], 1.4);
      seg(x1, y1 - 7, x1 + 1, y1 - 2, "W", 1.3); seg(x1 + 7, y1 - 5, x1 + 4, y1, "W", 1.3);
    }, 2.2);
    group(() => {
      cap(x0, y0, x1, y1, 6, 4.2, [0.35, 0.85], 0);
      for (let k = 0; k <= 7; k++) {
        const t = k / 7.5, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        ell(x - 3 + (k % 2), y - 3, 1.9, 1.7, [0.6, 1.05], 1);
        ell(x + 3 - (k % 2), y + 3, 2, 1.8, [0.15, 0.6], 1);
        seg(x - 0.4, y, x + 0.6, y - 0.8, "W", 2);
        seg(x + 1.4, y + 0.6, x + 2, y + 0.2, "K", 1.8);
      }
    }, 2.6);
  }
  function base() {
    ell(34, 46, 29.5, 16, [0.45, 1.05], 2);
    ell(34, 45, 25, 12.5, [0.85, 1.1], 1.4);
    group(() => {
      ell(20, 36, 12, 9, [0.55, 0.95], 0);
      for (let i = 0; i < 30; i++) {
        const x = 10 + (i * 7) % 21, y = 29 + (i * 5) % 15;
        path([[x, y + 2], [x + 1, y], [x + 3, y - 1]], i % 3 ? "K" : "W", 1.2);
      }
    }, 2.2);
    fry(20, 49, 40, 30);
    fry(32, 55, 52, 37);
    group(() => {
      ell(17, 50, 8, 5, [0.85, 1.15], 1);
      ell(18, 46, 5, 3.6, [0.9, 1.2], 1);
      for (const [x, y] of [[14, 49], [19, 47], [21, 51], [16, 53], [18, 44], [13, 51], [22, 49]]) ell(x, y, 0.6, 0.55, "K", 0);
    }, 2.4);
  }
  function scene(f) {
    bake("base", base);
    const t = (f % 24) / 24;
    if (t < 0.75) {
      const u = t / 0.75;
      spark(19 + u * 21, 46 - u * 19, u > 0.15 && u < 0.85 ? 6 : 3);
      spark(31 + u * 21, 52 - u * 18, u > 0.3 && u < 0.7 ? 4 : 2);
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
return ebi_fry_plate_mono;
},
function(){
const roll_cabbage_mono = (() => {
  // ロールキャベツ　1bit 12fps 48コマ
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

  function roll(x, y, a) {
    const c = Math.cos(a) * 6, s = Math.sin(a) * 6;
    group(() => {
      cap(x - c, y - s, x + c, y + s, 7.4, 7.4, [0.55, 1.08], 0);
      path([[x - c - 4, y - s], [x - 3, y - 2], [x + 2, y - 3], [x + c + 3, y + s - 2]], "K", 1.4);
      path([[x - 3, y - 2], [x - 1, y - 6]], "K", 1.2);
      path([[x + 2, y - 3], [x + 5, y + 1], [x + 5, y + 4]], "K", 1.2);
      path([[x - 3, y - 2], [x - 5, y + 3]], "K", 1.2);
      path([[x - c - 2, y - s + 5], [x - 1, y + 3], [x + 2, y + 7]], "K", 1.4);
      path([[x - c - 3, y - s - 2], [x - 4, y - 5], [x + 1, y - 6]], "W", 2);
    }, 2.6);
    group(() => {
      cap(x, y - 5, x + 3, y - 15, 0.8, 0.8, "W", 0);
      ell(x + 3, y - 15, 1.5, 1.5, "W", 0);
    }, 2);
  }
  function base() {
    area(5, 36, 63, 61, (x, y, X, Y) => {
      const u = (x - 34) / 29, v = (y - 37) / 23;
      return y < 37 || u * u + v * v > 1 ? null : ink(clamp(0.78 - u * 0.35 - v * 0.2), X, Y);
    }, 2);
    rect(22, 58.5, 25, 3.5, [0.6, 0.6], 1.4);
    const line = [];
    for (let x = 10; x <= 58; x += 2) line.push([x, 37 + 17.5 * Math.sqrt(1 - ((x - 34) / 28) ** 2)]);
    path(line, "K", 2.4);
    ell(34, 37, 29, 14, [0.65, 1.1], 2);
    ell(34, 38, 24.5, 10.5, [0.04, 0.32], 2);
  }
  function broth(f) {
    const wave = x => 42 + Math.sin(x * 0.45 + f * Math.PI / 12);
    area(10, 40, 58, 49, (x, y, X, Y) => {
      const u = (x - 34) / 24.5, v = (y - 38) / 10.5;
      if (u * u + v * v > 1 || y < wave(x)) return null;
      return ink(y < wave(x) + 0.8 ? "W" : clamp(0.26 - u * 0.12), X, Y);
    }, 0);
  }
  function scene(f) {
    bake("base", base);
    const bob = Math.round(Math.sin(f * Math.PI / 12) * 0.7);
    bake("r1", () => roll(24, 34, -0.3), 0, bob);
    bake("r2", () => roll(43, 36, 0.28), 0, -bob);
    bake("b" + (f % 24), () => {
      // 手前のスープは具の下側を隠す
      broth(f);
      for (const [x, y] of [[15, 43], [50, 45], [33, 45], [53, 41]]) rect(x, y, 2, 1, "W", 1);
    });
    [[13, 39, 0], [34, 44, 7], [55, 38, 13], [22, 45, 18], [47, 45, 3], [33, 30, 10]].forEach(([x, y, p]) => {
      const t = (f + p) % 24;
      if (t < 6) beads([[x, y, 2.2]], 1.4);
      else if (t < 10) { ell(x, y - 1, 2.2, 2, "W", 1.6); ell(x + 0.3, y - 0.7, 1.1, 1, [0.4, 0.4], 0); }
      else if (t < 12) beads([[x - 2.6, y - 2, 0.9], [x + 2.6, y - 2, 0.9], [x, y - 4, 0.9]], 1.3);
    });
    steam(15, 26, 13, f, 0);
    steam(35, 22, 16, f, 2);
    steam(55, 27, 13, f, 1);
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
return roll_cabbage_mono;
},
function(){
const zunda_mochi_mono = (() => {
  // ずんだ餅　1bit 12fps 48コマ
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

  function mochi(x, y, sq) {
    const w = 11 + (sq > 0 ? sq : sq < -3 ? -1 : 0), h = 10 - Math.max(0, sq) + (sq < 0 ? 1 : 0);
    const cy = y - h + 1 - (sq < 0 ? -sq : 0);
    ell(x, cy, w, h, [0.7, 1.12], 2.6);
    group(() => {
      area(x - w, cy - h - 2, x + w, cy + 6, (i, j, X, Y) => {
        const u = (i - x) / (w + 0.5), v = (j - cy + 1) / (h + 0.5);
        const drip = Math.sin((i - x) * 0.75) * 2.2 + (Math.abs(i - x - 4) < 2 ? 3 : 0) + (Math.abs(i - x + 6) < 1.5 ? 2 : 0);
        if (u * u + v * v > 1 || j > cy - 2 + drip) return null;
        return ink(clamp(0.52 - u * 0.25 - v * 0.28), X, Y);
      }, 0);
      for (const [a, b] of [[-5, -6], [1, -8], [5, -4], [-1, -3], [-7, -2], [3, -5]]) {
        ell(x + a + 0.5, cy + b, 1.5, 1.1, "W", 1.2);
        seg(x + a, cy + b + 0.4, x + a + 1, cy + b + 0.4, "W", 1);
      }
    }, 2);
  }
  function base() {
    ell(34, 48, 29.5, 13.5, "K", 2);
    ell(34, 47, 25, 10, [0.02, 0.22], 0);
    const rim = [], rim2 = [];
    for (let a = 0; a <= 6.3; a += 0.15) rim.push([34 + Math.cos(a) * 27, 47.6 + Math.sin(a) * 11.6]);
    path(rim, "W", 1.4);
    for (let a = 3.5; a <= 4.4; a += 0.15) rim2.push([34 + Math.cos(a) * 23, 47 + Math.sin(a) * 8.6]);
    path(rim2, "W", 2);
  }
  function crumbs() {
    for (const [x, y] of [[34, 52], [32, 55], [12, 50], [57, 47]]) ell(x + 0.5, y, 1.4, 1, "W", 1.6);
  }
  function scene(f) {
    bake("base", base);
    const list = [[34, 41, 8], [20, 53, 0], [47, 53, 16]];
    for (let n = 0; n < 3; n++) {
      const [x, y, at] = list[n], t = (f - at + 48) % 48;
      const sq = t < 12 ? [2, 3, 0, -4, -6, -6, -4, 0, 2, 1, -1, 0][t] : 0;
      bake("m" + n + "_" + sq, () => mochi(x, y, sq));
      if (t >= 12 && t < 20) spark(x - 4, y - 15, [2, 3, 5, 6, 5, 4, 3, 2][t - 12]);
    }
    bake("crumbs", crumbs);
    twinkle(f, 26, 36, 25);
    twinkle(f, 38, 24, 36);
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
return zunda_mochi_mono;
},
function(){
const ningyoyaki_mono = (() => {
  // 人形焼き　1bit 12fps 48コマ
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

  const BAKE = [0.42, 0.98];
  function tray() {
    poly([[10, 49], [58, 49], [62, 58], [6, 58]], [0.55, 0.9], 2);
    rect(6, 59, 57, 3, [0.2, 0.2], 2);
    seg(12, 52, 56, 52, "K", 1.2); seg(10, 55.6, 58, 55.6, "K", 1.2);
    seg(16, 54, 24, 54, "K", 1); seg(40, 54, 50, 54, "K", 1);
    for (const [x, w] of [[15, 9], [34, 8], [53, 9]]) ell(x, 53, w, 1.6, "K", 0);
  }
  function hato() {
    group(() => {
      poly([[7, 40], [12, 43], [11, 50], [8, 46]], BAKE, 0);
      ell(15, 45, 9, 7.5, BAKE, 0);
      ell(19, 36, 5.5, 5.5, BAKE, 0);
      poly([[23, 34], [27.5, 37], [23, 39]], [0.1, 0.5], 1.4);
      path([[9, 43], [12, 47], [17, 49], [21, 46], [18, 42], [12, 42], [9, 43]], "K", 2);
      path([[11, 45], [16, 46], [19, 44]], "W", 2);
      ell(20, 35, 1.4, 1.5, "K", 0); ell(19.5, 34.4, 0.5, 0.5, "W", 0);
      path([[15, 36], [17, 32], [20, 31]], "W", 2);
      path([[14, 41], [16, 40.6], [18, 41]], "K", 1.6);
    }, 2.8);
  }
  function chochin() {
    group(() => {
      ell(34, 41, 8.5, 10, BAKE, 0);
      rect(29, 27, 11, 4, [0.15, 0.15], 1.6);
      rect(29, 50, 11, 3, [0.15, 0.15], 1.6);
      seg(29.5, 27.4, 38.5, 27.4, "W", 1.4); seg(29.5, 50.4, 38.5, 50.4, "W", 1.2);
      path([[32, 26], [34, 23], [36, 26]], "K", 2);
      for (const y of [34, 38, 42, 46]) {
        const w = 8 * Math.sqrt(1 - ((y - 41) / 10.5) ** 2);
        path([[34 - w, y - 0.4], [34, y + 0.6], [34 + w, y - 0.4]], "K", 1.8);
        path([[34 - w + 1.4, y + 0.9], [31, y + 1.6]], "W", 1.6);
      }
    }, 2.8);
  }
  function tou() {
    group(() => {
      rect(46, 45, 15, 8, BAKE, 1.4);
      for (let k = 0; k < 4; k++) {
        const y = 42 - k * 5, w = 9 - k;
        rect(53 - w + 4, y, (w - 4) * 2 + 1, 5, [0.75, 0.75], 1.2);
        poly([[53 - w - 0.6, y + 3.4], [53 - w + 3, y], [53 + w - 3, y], [53 + w + 1.6, y + 3.4]], [0.15, 0.65], 1.6);
        seg(53 - w + 3, y + 0.6, 53 + w - 3, y + 0.6, "W", 1.2);
      }
      rect(52, 21, 3, 7, "W", 1.4); rect(50, 24, 7, 1, "W", 1.4);
      rect(51, 48, 4, 5.4, "K"); rect(52, 47, 2, 1, "K");
      rect(47, 47, 2, 3, "K"); rect(58, 47, 2, 3, "K");
    }, 2.6);
  }
  function scene(f) {
    bake("tray", tray);
    const hop = at => { const t = (f - at + 48) % 48; return t < 10 ? [1, -2, -5, -7, -7, -6, -4, -1, 1, 0][t] : 0; };
    bake("hato", hato, 0, hop(0));
    bake("chochin", chochin, 0, hop(8));
    bake("tou", tou, 0, hop(16));
    steam(17, 26, 14, f, 0);
    steam(34, 18, 12, f, 1);
    steam(61, 24, 12, f, 2);
    steam(43, 27, 12, f, 3);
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
return ningyoyaki_mono;
},
function(){
const kohakuto_candy_mono = (() => {
  // 琥珀糖　1bit 12fps 48コマ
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

  // 色ごとの明るさ: 青=濃い / 紫=中濃 / 桃=淡い / 緑=中間
  const GEMS = { b: [0.06, 0.25, 0.42, 0.68, 1], v: [0.14, 0.34, 0.56, 0.82, 1], p: [0.55, 0.72, 0.9, 1, 1], m: [0.3, 0.5, 0.75, 0.93, 1] };
  function gem(x, y, w, h, r, skew) {
    const A = [x - w * 0.45 + skew, y - h], B = [x + w * 0.5 + skew, y - h * 0.85], C = [x + w, y - h * 0.15];
    const D = [x + w * 0.55, y + h * 0.75], E = [x - w * 0.6, y + h * 0.7], F = [x - w, y - h * 0.2];
    const a = [x - w * 0.35, y - h * 0.45], b = [x + w * 0.35, y - h * 0.4], c = [x + w * 0.3, y + h * 0.2], d = [x - w * 0.4, y + h * 0.2];
    const flat = v => [v, v];
    group(() => {
      poly([A, B, C, D, E, F], flat(r[2]), 0);
      poly([A, B, b, a], flat(r[3]), 0);
      poly([F, A, a, d], flat(r[3]), 0);
      poly([B, C, c, b], flat(r[1]), 0);
      poly([C, D, c], flat(r[1]), 0);
      poly([E, d, c, D], flat(r[0]), 0);
      poly([F, d, E], flat(r[1]), 0);
      poly([a, b, c, d], flat(r[2]), 0);
      for (const [p, q] of [[A, a], [B, b], [C, c], [D, c], [E, d], [F, d], [c, d], [b, c]]) seg(p[0], p[1], q[0], q[1], "K", 1.2);
      path([d, a, b], "W", 1.8);
      seg(c[0], c[1], D[0] - 0.5, D[1] - 1, "W", 1);
      rect(x - w * 0.3, y - h * 0.3, 2, 2, "W");
    }, 2.6);
  }
  function base() {
    ell(34, 49, 29.5, 12, [0.2, 0.8], 2);
    ell(34, 48, 25, 9, [0.75, 1.1], 1.4);
    gem(21, 37, 10, 9, GEMS.v, 1);
    gem(46, 36, 10, 10, GEMS.m, -1);
    gem(34, 24, 9, 10, GEMS.b, 1);
    gem(15, 49, 8, 7, GEMS.p, 0);
    gem(52, 48, 9, 8, GEMS.b, -1);
    gem(33, 43, 11, 9, GEMS.p, 1);
    gem(25, 53, 7, 5, GEMS.m, 0);
    gem(43, 53, 7, 6, GEMS.v, 1);
  }
  function scene(f) {
    bake("base", base);
    [[30, 15], [14, 30], [23, 41], [40, 34], [53, 27], [58, 43], [41, 49], [12, 45]].forEach((p, i) => twinkle(f, i * 6, p[0], p[1], i % 2 ? 5 : 7));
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
return kohakuto_candy_mono;
}
]);
