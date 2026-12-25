window.pixelBatch("4021-mono",[
function(){
const sushi_chef_mono = (() => {
  // 寿司職人　1bit 12fps 48コマ
  const SX = -1.4, SY = -1, Z = 0.92;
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

  const SKIN = [0.84, 1.1], WH = [0.82, 1.15];
  function face(x, y, blink) {
    ell(x, y, 15, 13, SKIN, 2.2);
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    for (const cx of [x - 9, x + 7.6]) for (let k = 0; k < 3; k++) seg(cx + k * 1.3, y + 3, cx + k * 1.3 - 0.8, y + 4.8, "K", 1);
    path([[x - 2.4, y + 4], [x - 1, y + 5.4], [x + 1, y + 5.4], [x + 2.4, y + 4]], "K", 1.8);
  }
  function nigiri(x, y) {
    group(() => {
      ell(x, y + 2, 7, 3.6, [0.85, 1.15], 0);
      for (const d of [-4, -1, 2, 4]) seg(x + d, y + 3, x + d + 0.8, y + 3.4, "K", 1.2);
    }, 2);
    group(() => {
      poly([[x - 8, y], [x - 5, y - 3], [x + 5, y - 3], [x + 9, y - 1], [x + 8, y + 2], [x + 4, y], [x - 5, y], [x - 8, y + 2]], [0.15, 0.6], 0);
      for (const d of [-4, -0.5, 3]) seg(x + d, y - 2.4, x + d + 2, y - 0.4, "W", 1.5);
    }, 2);
  }
  function legs() {
    rect(25, 58, 9, 8, [0.12, 0.12], 2); rect(38, 58, 9, 8, [0.12, 0.12], 2);
    seg(26, 58, 26, 65, "W", 1.2); seg(39, 58, 39, 65, "W", 1.2);
    ell(28, 66, 6, 2.6, "K", 1.6); ell(44, 66, 6, 2.6, "K", 1.6);
    seg(25, 65, 28, 64.6, "W", 1.3); seg(41, 65, 44, 64.6, "W", 1.3);
  }
  function upper(blink) {
    poly([[26, 35], [46, 35], [54, 44], [50, 60], [22, 60], [18, 44]], WH, 2.2);
    poly([[25, 48], [47, 48], [50, 63], [22, 63]], [0.05, 0.28], 2);
    rect(24, 47, 25, 3, [0.3, 0.3], 1.4);
    seg(25, 47.4, 47, 47.4, "W", 1.2);
    seg(40, 51, 42, 62, "K", 1.6); seg(28, 52, 25.6, 61, "W", 1.3);
    rect(32, 53, 8, 1, "W"); rect(34, 55.4, 4, 1, "W");
    path([[29, 35], [36, 45], [43, 35]], "K", 2);
    ell(36, 34, 5, 3, [0.65, 0.65], 1.4);
    for (const s of [-1, 1]) ell(36 + s * 16, 22, 3, 4, SKIN, 2);
    face(36, 21, blink);
    group(() => {
      poly([[21, 21], [20, 12], [26, 6], [36, 4], [47, 6], [52, 12], [51, 21], [48, 14], [24, 14]], "K", 0);
      path([[25, 9.4], [31, 6.4], [39, 5.8]], "W", 1.4);
    }, 2);
    seg(26.6, 16.4, 31, 16, "K", 2.2); seg(41, 16, 45.4, 16.4, "K", 2.2);
    group(() => {
      cap(21, 13, 51, 13, 2.4, 2.4, "W", 0);
      for (let x = 22; x < 50; x += 5) seg(x, 14.8, x + 3, 11.2, "K", 2.4);
    }, 2);
    group(() => {
      ell(52, 12, 3, 3, "W", 0);
      poly([[53, 11], [60, 7], [58, 13]], "W", 1.2);
      poly([[53, 13], [59, 18.4], [53, 17]], "W", 1.2);
      seg(54, 12, 57.6, 9.8, "K", 1.6); seg(54, 14, 57, 16.4, "K", 1.6);
    }, 2);
  }
  function arms(press) {
    for (const s of [-1, 1]) {
      cap(36 + s * 15, 40, 36 + s * (16 - press), 49, 5, 4.4, WH, 2.2);
      cap(36 + s * (16 - press), 49, 36 + s * (9 - press), 47, 4.2, 3.4, WH, 2.2);
    }
  }
  function scene(f) {
    const t = f % 24;
    const press = t < 12 ? (t % 6 < 3 ? 2 : 0) : 0;
    const bob = press ? 1 : 0;
    bake("legs", legs);
    const blink = f === 34 || f === 35;
    bake("upper" + blink, () => upper(blink), 0, bob);
    bake("arms" + press, () => arms(press), 0, bob);
    const pop = t >= 12 ? [3, 7, 9, 10, 10, 9, 9, 9, 7, 5, 3, 1][t - 12] : 0;
    if (pop) {
      bake("open", () => { ell(29, 49, 4, 3.8, SKIN, 2); ell(43, 49, 4, 3.8, SKIN, 2); });
      bake("nigiri", () => nigiri(36, 49), 0, -pop);
      if (t >= 14 && t < 21) { spark(23, 40, t < 17 ? 6 : 3); spark(50, 36, t < 16 ? 3 : 6); }
    } else {
      bake("nigiri", () => nigiri(36, 49), 0, -3 + (press ? 1 : 0) + bob);
      bake("hands" + press, () => {
        ell(29 + press, 49, 4.6, 3.6, SKIN, 2);
        for (const d of [0, 2]) seg(30.6 + press, 48 + d, 33 + press, 48 + d, "K", 1.2);
        ell(43 - press, 49, 4.6, 3.6, SKIN, 2);
        for (const d of [0, 2]) seg(39 - press, 48 + d, 41.4 - press, 48 + d, "K", 1.2);
      }, 0, bob);
      if (press) beads([[20.6, 47, 1.2], [19, 44.6, 1], [52, 47, 1.2], [53.6, 44.6, 1]], 1.4);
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
return sushi_chef_mono;
},
function(){
const carpenter_daiku_mono = (() => {
  // 大工の棟梁　1bit 12fps 48コマ
  const SX = -1.6, SY = -1.8, Z = 0.92;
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

  const SKIN = [0.8, 1.1], NAVY = [0.02, 0.3];
  function hand(x, y, r) { ell(x, y, r, r, SKIN, 2); }
  function legs() {
    cap(29, 55, 26, 64, 4.6, 3.8, NAVY, 2); cap(41, 55, 45, 64, 4.6, 3.8, NAVY, 2);
    seg(27, 57, 24.6, 63, "W", 1.3); seg(39.4, 57, 42.4, 63, "W", 1.3);
    ell(25, 66, 6, 2.8, "K", 1.6); ell(46, 66, 6, 2.8, "K", 1.6);
    seg(22, 65, 25, 64.4, "W", 1.3); seg(43, 65, 46, 64.4, "W", 1.3);
  }
  function upper(open, blink) {
    poly([[27, 36], [44, 36], [49, 43], [46, 57], [25, 57], [22, 43]], [0.7, 1], 2.2);
    group(() => {
      poly([[28, 41], [43, 41], [47, 58], [24, 58]], [0.05, 0.28], 0);
      for (const [a, b] of [[28, 26], [43, 45], [29, 27], [42, 44]]) seg(a, 41, b, 36, [0.15, 0.15], 3);
      rect(29, 48, 14, 6, "K"); seg(29, 48, 42, 48, "W", 1.4); seg(35.5, 48.4, 35.5, 53.6, "W", 1);
      rect(32, 43, 7, 1.2, "W"); rect(35, 43, 1.2, 4, "W");
    }, 2);
    rect(24, 55, 24, 4, "W", 2);
    for (let x = 26; x < 47; x += 4) seg(x, 55, x - 1.6, 58, "K", 1.6);
    rect(33, 55.4, 6, 3.4, [0.3, 0.3], 1.4);
    ell(35, 27, 13, 12, SKIN, 2.2);
    eye(28, 25, blink); eye(40, 25, blink);
    for (const cx of [25, 42.6]) for (let k = 0; k < 3; k++) seg(cx + k * 1.3, 30, cx + k * 1.3 - 0.8, 31.8, "K", 1);
    if (open) { ell(35.2, 32.6, 2.4, 2.2, "K", 0); ell(35.2, 33.6, 1.3, 0.7, "W", 0); }
    else path([[32.6, 31], [34, 32.6], [36.4, 32.6], [37.8, 31]], "K", 1.8);
    seg(26.4, 22, 31.4, 23.4, "K", 2.8); seg(38.6, 23.4, 43.6, 22, "K", 2.8);
    group(() => {
      poly([[21, 27], [20, 18], [26, 12], [35, 10], [45, 13], [50, 20], [48, 27], [46, 20], [24, 20]], "K", 0);
      path([[25, 15.4], [31, 12.4], [38, 12]], "W", 1.4);
    }, 2);
    group(() => {
      cap(22, 19, 48, 19, 2.3, 2.3, "W", 0);
      for (let x = 25; x < 47; x += 4) rect(x, 18, 2, 3, "K");
    }, 2);
  }
  function timber() {
    const at = p => p.map(q => [q[0], q[1] + 6]);
    group(() => {
      poly(at([[6, 36], [32, 33], [32, 42], [6, 45]]), [0.8, 0.8], 0);
      poly(at([[6, 36], [10, 33], [36, 30], [32, 33]]), "W", 1.2);
      poly(at([[32, 33], [36, 30], [36, 39], [32, 42]]), [0.45, 0.45], 1.2);
      ell(34, 42, 1.4, 2.6, "K", 0);
      seg(9, 45, 22, 44, "K", 1.3); seg(14, 48, 29, 46.4, "K", 1.3); seg(20, 42.4, 29, 41.6, "K", 1.1);
    }, 2.4);
    cap(24, 49, 17, 52, 4.4, 3.8, SKIN, 2);
    cap(25, 43, 24, 49, 4.4, 4.4, NAVY, 2);
    seg(23.6, 42, 22, 49, "W", 1.5); seg(22, 50.6, 19, 51.8, "K", 1.2);
    hand(15, 49, 4);
    for (const x of [13, 15, 17]) seg(x, 46, x, 48.4, "K", 1.2);
  }
  function hammer(sw) {
    const a = -1.25 + sw * 1.25, hx = 53 + (sw > 0.5 ? 0 : 2), hy = 46;
    cap(47, 41, hx, hy, 5, 3.6, SKIN, 2.2);
    cap(46, 40, 49, 43, 5, 4.6, NAVY, 2);
    seg(44, 37.6, 49.6, 39.6, "W", 1.5);
    const tx = hx + Math.cos(a) * 10.4, ty = hy + Math.sin(a) * 10.4;
    cap(hx - Math.cos(a) * 3, hy - Math.sin(a) * 3, tx, ty, 1.5, 1.5, [0.75, 1], 2);
    const nx = -Math.sin(a), ny = Math.cos(a);
    cap(tx - nx * 5, ty - ny * 5, tx + nx * 5, ty + ny * 5, 3.2, 3.2, [0.05, 0.7], 2.4);
    seg(tx - nx * 4 - ny, ty - ny * 4 + nx, tx + nx * 3 - ny, ty + ny * 3 + nx, "W", 1.4);
    hand(hx, hy, 3.8);
  }
  function scene(f) {
    const t = f % 16;
    const sw = [0, -0.25, -0.5, -0.6, -0.6, -0.4, 0.3, 1, 1.05, 1.05, 0.9, 0.7, 0.5, 0.35, 0.2, 0.1][t];
    const bob = t >= 7 && t < 10 ? 1 : 0;
    bake("legs", legs);
    const open = t >= 6 && t < 11, blink = f === 34 || f === 35;
    bake("upper" + open + blink, () => upper(open, blink), 0, bob);
    bake("timber", timber, 0, bob);
    bake("hammer" + t, () => hammer(sw), 0, bob);
    if (t >= 7 && t < 14) {
      const d = t - 7;
      if (d < 3) spark(60, 58, 9 - d * 2);
      const list = [];
      [[-1.3, -1.6], [1, -1.8], [1.4, -0.4], [-0.4, -2.4], [0.6, 0.5]].forEach(([vx, vy], i) => {
        list.push([Math.min(65, 60 + vx * d), Math.min(64, 58 + vy * d + d * d * 0.2), i % 2 ? 1.6 : 1]);
      });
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
return carpenter_daiku_mono;
},
function(){
const ama_diver_mono = (() => {
  // 海女　1bit 12fps 48コマ
  const SX = -0.8, SY = -1.4, Z = 0.92;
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

  const SKIN = [0.8, 1.1], ISO = [0.82, 1.15], WOOD = [0.45, 0.85];
  function hand(x, y, r) { ell(x, y, r, r, SKIN, 2); }
  function legs() {
    group(() => {
      ell(36, 19, 17, 15, "K", 0);
      poly([[19, 19], [53, 19], [55, 35], [46, 33], [26, 33], [17, 35]], "K", 0);
      seg(20.6, 24, 20, 31, "W", 1.2); seg(52, 24, 52.6, 31, "W", 1.2);
    }, 2);
    cap(30, 55, 30, 65, 3.8, 3, SKIN, 2); cap(42, 55, 42, 65, 3.8, 3, SKIN, 2);
    ell(29, 66, 4.8, 2.4, SKIN, 2); ell(43, 66, 4.8, 2.4, SKIN, 2);
  }
  function upper(blink) {
    poly([[29, 34], [43, 34], [50, 42], [50, 60], [22, 60], [22, 42]], ISO, 2.2);
    path([[29, 34], [36, 43], [43, 34]], "K", 1.6);
    path([[31, 34], [36, 40.4], [41, 34]], "K", 1.4);
    for (const x of [27, 45]) seg(x, 50, x - 1, 59, "K", 1.2);
    ell(36, 23, 13, 12, SKIN, 2);
    eye(29, 21, blink); eye(41, 21, blink);
    for (const cx of [26, 43.6]) for (let k = 0; k < 3; k++) seg(cx + k * 1.3, 26, cx + k * 1.3 - 0.8, 27.8, "K", 1);
    path([[33.6, 28], [35, 29.4], [37.4, 29.4], [38.8, 28]], "K", 1.8);
    group(() => {
      poly([[22, 24], [21, 13], [28, 8], [37, 7], [46, 9], [51, 15], [50, 24], [46, 16], [40, 17], [34, 14], [27, 18], [25, 17]], "K", 0);
      path([[25, 14], [30, 10], [36, 9.4]], "W", 1.4);
    }, 2);
    cap(24, 12, 48, 12, 1.4, 1.4, "K", 1);
    for (const x of [30, 42]) {
      ell(x, 12, 5.4, 4.6, "W", 2);
      ell(x, 12, 3.6, 3, [0.25, 0.75], 1.4);
      seg(x - 2, 11, x, 10.2, "W", 1.8);
    }
    seg(35, 12, 37, 12, "W", 1.6, 1);
    cap(25, 39, 16, 47, 4.6, 3.6, ISO, 2.2);
  }
  function tub() {
    group(() => {
      poly([[10, 46], [38, 46], [36, 61], [12, 61]], WOOD, 0);
      for (const x of [17, 22, 27, 32]) seg(x, 47, x, 60, "K", 1.2);
      for (const y of [50, 57]) { rect(11, y, 27, 2.2, "K"); seg(12, y + 0.2, 19, y + 0.2, "W", 1.3); }
    }, 2.4);
    ell(24, 46, 14, 4, [0.8, 1], 2);
    ell(24, 46, 11.5, 2.6, [0.2, 0.4], 1.4);
    seg(16, 45.6, 22, 45.2, "W", 1.5); seg(27, 47, 31, 46.8, "W", 1.3);
    hand(13, 53, 3.6); hand(35, 55, 3.6);
  }
  function awabi(lift) {
    cap(47, 39, 56, 40 + lift, 4.6, 3.8, ISO, 2.2);
    cap(55, 40 + lift, 58, 34 + lift, 2.8, 2.4, SKIN, 2);
    group(() => {
      ell(57, 27 + lift, 8, 6.4, [0.15, 0.55], 0, -0.35);
      ell(56, 28 + lift, 5, 3.6, [0.75, 1.15], 1.2, -0.35);
      for (const [x, y] of [[53, 23], [57, 22], [61, 23.4]]) ell(x + 0.6, y + lift, 1, 0.8, "W", 1);
      seg(54, 29 + lift, 58, 27 + lift, "K", 1.2);
    }, 2.4);
    hand(57, 33 + lift, 3.2);
  }
  function scene(f, ph) {
    const lift = Math.round(Math.sin(ph * 2) * 1.5), bob = f % 24 < 12 ? 0 : 1;
    bake("legs", legs);
    const blink = f === 34 || f === 35;
    bake("upper" + blink, () => upper(blink), 0, bob);
    bake("tub", tub, 0, bob);
    bake("awabi" + lift, () => awabi(lift), 0, bob);
    twinkle(f, 4, 56, 27 + lift + bob, 7); twinkle(f, 22, 61, 23 + lift); twinkle(f, 38, 53, 30 + lift);
    const list = [];
    const drop = (x, y, vx, vy, at) => {
      const t = (f - at + 48) % 24;
      if (t >= 12) return;
      const a = x + vx * t, b = y + vy * t + t * t * 0.16;
      list.push([a, b, 2.2], [a - vx * 0.6, b - 1.2, 1]);
    };
    drop(12, 43, -0.3, -1.7, 0);
    drop(22, 42, -0.1, -1.2, 8);
    drop(34, 43, 0.5, -1.5, 15);
    drop(52, 59, 0.5, -1.4, 4);
    drop(17, 58, -0.6, -1.2, 18);
    beads(list, 1.6);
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
return ama_diver_mono;
},
function(){
const maiko_dancer_mono = (() => {
  // 舞妓　1bit 12fps 48コマ
  const SX = -0.6, SY = 0.4, Z = 0.89;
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

  const PINK = [0.4, 0.75];
  function hana(x, y, r) {
    for (let k = 0; k < 5; k++) ell(x + Math.cos(k * 1.257 - 1.57) * r, y + Math.sin(k * 1.257 - 1.57) * r, r * 0.65, r * 0.65, "W", 0);
    ell(x, y, r * 0.5, r * 0.5, "K", 0);
  }
  function dress() {
    group(() => {
      poly([[27, 36], [44, 36], [49, 50], [54, 66], [18, 66], [23, 50]], PINK, 0);
      for (let x = 22; x < 52; x += 7) seg(x, 61, x + 2, 66, "K", 1.6);
    }, 2.4);
    for (const [x, y] of [[27, 58], [44, 55], [39, 63], [24, 64], [48, 62]]) hana(x, y, 1.9);
    group(() => {
      poly([[30, 45], [42, 45], [41, 59], [43, 66], [34, 63], [31, 66], [31, 56]], "W", 0);
      for (let y = 49; y < 64; y += 4) { path([[31.6, y], [36, y + 2], [40.4, y]], "K", 1.4); ell(36, y - 0.6, 0.7, 0.7, "K", 0); }
    }, 2);
    rect(26, 43, 20, 6, "W", 2);
    for (let x = 28; x < 46; x += 3) seg(x, 43.6, x - 1.6, 47.6, "K", 1.2);
    seg(26, 46, 46, 46, "K", 1.6);
    group(() => {
      poly([[28, 36], [18, 38], [7, 44], [8, 59], [18, 56], [23, 46], [30, 43]], PINK, 0);
      hana(12, 52, 2); hana(17, 45, 1.8);
      seg(9, 57.6, 17, 54.6, "K", 2); seg(9, 59, 17, 56, "W", 1.2);
    }, 2.4);
    path([[30, 36], [36, 43], [42, 36]], "K", 3); path([[31.4, 36], [36, 41], [40.6, 36]], "W", 1.8);
  }
  function arm(dy) {
    ell(12, 57 + dy, 2.8, 2.8, [0.85, 1.15], 2);
    group(() => {
      poly([[43, 36], [52, 37], [56, 30], [62, 36], [58, 47], [53, 56], [47, 52], [44, 44]], PINK, 0);
      hana(54, 45, 2); hana(49, 40, 1.4);
      seg(48, 51, 53, 54, "W", 1.6);
    }, 2.4);
  }
  function ogi() {
    area(42, 8, 70, 32, (x, y, X, Y) => {
      const a = x - 56, b = y - 30, r = Math.hypot(a, b), t = Math.atan2(b, a);
      if (r > 15 || r < 5 || t > -0.4 || t < -2.75) return null;
      if (r > 13) return ink(0.25, X, Y);
      const k = ((t + 3) * 4.2) % 1;
      return ink(k < 0.16 ? "K" : Math.floor((t + 3) * 4.2) % 2 ? "W" : 0.8, X, Y);
    }, 2.4);
    ell(57, 21, 2.8, 2.8, [0.05, 0.2], 1.2);
    for (const t of [-2.6, -2.1, -1.57, -1.05, -0.55]) seg(56, 30, 56 + Math.cos(t) * 6, 30 + Math.sin(t) * 6, "K", 1.8);
    ell(56, 31, 3, 3, [0.85, 1.15], 2);
  }
  function head(blink) {
    ell(35, 18, 17, 14, "K", 2);
    path([[19.6, 20], [21, 27], [23, 30]], "W", 1.2); path([[50.4, 20], [49, 27], [47, 30]], "W", 1.2);
    ell(35, 34, 4, 4, [0.8, 1], 1.6);
    ell(35, 24, 12.5, 11.5, [0.9, 1.2], 1.6);
    eye(28, 22, blink); eye(40, 22, blink);
    seg(27, 20.2, 31, 19.8, "K", 1.8); seg(40, 19.8, 44, 20.2, "K", 1.8);
    for (const cx of [25, 43]) for (let k = 0; k < 3; k++) seg(cx + k * 1.3, 27, cx + k * 1.3 - 0.8, 28.8, "K", 1);
    ell(35.2, 30.6, 1.8, 1.2, "K", 0);
    group(() => {
      poly([[22, 24], [21, 14], [28, 9], [36, 8], [44, 10], [50, 16], [48, 25], [46, 18], [40, 15], [35, 14], [30, 16], [24, 19]], "K", 0);
      path([[26, 13.4], [31, 11], [36, 10.8]], "W", 1.6);
    }, 1.4);
    ell(36, 6, 9, 4.5, "K", 2);
    rect(31, 8, 11, 2, "W", 1);
    path([[30, 5.4], [33, 3.2], [37, 2.8]], "W", 1.4);
    cap(16, 10, 28, 9, 0.8, 0.8, "W", 1.6);
    ell(16, 10, 1.8, 1.8, "W", 1.6);
    hana(48, 12, 2.6); hana(43.6, 6.4, 2); hana(23, 13, 2.2);
  }
  function kanzashi(sway) {
    for (const [x, y, n] of [[50, 15, 11], [47, 16, 8], [20, 15, 9]]) {
      for (let k = 1; k < n; k += 2.6) beads([[x + sway * k / n, y + k, 1.3]], 1.3);
    }
  }
  function scene(f, ph) {
    const tilt = Math.round(Math.sin(ph) * 2), dy = Math.round(Math.sin(ph * 2) * 0.8);
    const fan = Math.round(Math.sin(ph + 0.8) * 2);
    bake("dress", dress);
    bake("arm" + dy, () => arm(dy));
    bake("ogi", ogi, 0, fan);
    const blink = f === 30 || f === 31;
    bake("head" + blink, () => head(blink), tilt, dy);
    const sway = Math.round(Math.sin(f * Math.PI / 8) * 1.6);
    bake("kz" + sway, () => kanzashi(sway), tilt, dy);
    twinkle(f, 6, 30, 45);
    twinkle(f, 22, 60, 17 + fan);
    twinkle(f, 40, 16, 10);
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
return maiko_dancer_mono;
},
function(){
const kappa_yokai_mono = (() => {
  // 河童　1bit 12fps 48コマ
  const SX = -2, SY = -2, Z = 0.96;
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

  const GRN = [0.3, 0.82];
  function body() {
    group(() => {
      ell(36, 47, 22, 17, "K", 0);
      ell(36, 47, 19, 14, [0.12, 0.42], 0);
      for (const [x, y] of [[20, 43], [52, 43], [22, 54], [50, 54]]) { seg(x - 3, y, x + 3, y, "W", 1.3); seg(x, y - 3, x, y + 3, "W", 1.3); }
    }, 2.4);
    cap(29, 56, 25, 64, 4.6, 3.6, GRN, 2.2); cap(43, 56, 47, 64, 4.6, 3.6, GRN, 2.2);
    for (const x of [23, 49]) {
      ell(x, 66, 6.5, 2.6, [0.75, 1], 2);
      for (const d of [-2.6, 1.6]) seg(x + d, 65.6, x + d, 68, "K", 1.6);
    }
    ell(36, 48, 13, 13, GRN, 2.2);
    ell(36, 50, 8.5, 9.5, [0.88, 1.15], 1.4);
    for (const y of [47, 52, 56]) path([[29.4, y - 0.6], [36, y + 0.6], [42.6, y - 0.6]], "K", 1.3);
  }
  function head(blink) {
    ell(36, 27, 17, 14.5, GRN, 2.4);
    for (const cx of [21, 47.6]) for (let k = 0; k < 3; k++) seg(cx + k * 1.4, 31, cx + k * 1.4 - 0.8, 33, "K", 1.1);
    group(() => {
      poly([[20, 19], [15, 25], [19, 24], [18, 29], [23, 21], [26, 18]], "K", 0);
      poly([[52, 19], [57, 25], [53, 24], [54, 29], [49, 21], [46, 18]], "K", 0);
      for (let k = 0; k < 9; k++) {
        const x = 20 + k * 4, y = 14 + Math.round(Math.abs(k - 4) * 1.1);
        poly([[x - 3, y], [x + 3, y], [x + (k - 4) * 0.5, y + 7]], "K", 0);
        seg(x - 1, y + 1, x + (k - 4) * 0.25, y + 4, "W", 1);
      }
    }, 1.6);
    for (const x of [28, 44]) {
      if (blink) path([[x - 4, 25], [x - 1, 23], [x + 1, 23], [x + 4, 25]], "K", 2.4);
      else {
        ell(x, 24, 4.6, 4.8, "W", 1.8);
        ell(x + (x < 36 ? 1 : -1), 25, 2.6, 3, "K", 0);
        ell(x + (x < 36 ? 0.4 : -1.6), 23.6, 1, 1, "W", 0);
      }
    }
    ell(36, 13, 13, 5.5, [0.7, 1.15], 2.2);
    ell(36, 12.5, 10, 3.6, [0.2, 0.45], 1.6);
  }
  function mouth(chomp) {
    poly([[29, 34], [33, 30], [39, 30], [43, 34], [39, 34], [33, 34]], [0.8, 1.05], 2);
    ell(34, 32, 0.6, 0.6, "K", 0); ell(38, 32, 0.6, 0.6, "K", 0);
    if (chomp) rect(31, 35, 11, chomp + 1, "K", 1);
    poly([[30, 35 + chomp], [42, 35 + chomp], [39, 38 + chomp], [33, 38 + chomp]], [0.6, 0.9], 2);
  }
  function cuke(lift, bitten) {
    for (const n of [-1, 1]) cap(36 + n * 13, 43 + lift / 2, 36 + n * 11, 51, 3.8, 3, GRN, 2.2);
    const ex = bitten ? 40 : 52, ey = bitten ? 43 : 37;
    group(() => {
      cap(23, 52, ex, ey, 4.2, 4, [0.02, 0.3], 0);
      seg(24, 50, ex - 2, ey - 2, "W", 1.6);
      for (let k = 0; k < 7; k++) {
        const x = 25 + k * 4, y = 52 - (x - 23) * 0.52 + (k % 2 ? 1.2 : -0.4);
        if (x < ex - 1) ell(x, y + 0.6, 0.65, 0.65, "W", 0);
      }
    }, 2);
    if (bitten) {
      ell(41, 42, 2.8, 4, "W", 2, -0.5);
      ell(41, 41, 0.6, 0.6, "K", 0); ell(42, 43, 0.6, 0.6, "K", 0);
    } else ell(53, 36, 2.4, 2.4, "W", 2);
    for (const [x, y] of [[27, 52], [37, 47]]) {
      ell(x, y, 3.6, 3.4, [0.55, 0.95], 2);
      for (const d of [-1, 1]) seg(x + d, y - 2, x + d, y, "K", 1.3);
    }
  }
  function scene(f) {
    const t = f % 24;
    const lift = t < 12 ? [0, 2, 4, 6, 7, 7, 7, 7, 6, 4, 2, 0][t] : 0;
    const chomp = t >= 5 && t < 9 ? (t % 2) * 2 : t >= 12 && t < 20 ? (t % 4 < 2 ? 1 : 0) : 0;
    const bitten = f >= 7 && f < 40;
    bake("body", body);
    const blink = f === 22 || f === 23;
    bake("head" + blink, () => head(blink));
    const wv = Math.floor(f / 4) % 6;
    seg(29 + wv, 12, 33 + wv, 12, "W", 1.6); seg(42 - wv, 14, 44 - wv, 14, "W", 1.4);
    bake("mouth" + chomp, () => mouth(chomp));
    bake("cuke" + lift + bitten, () => cuke(lift, bitten), 0, -lift);
    twinkle(f, 2, 29, 11); twinkle(f, 26, 44, 12);
    if (f % 16 < 8) beads([[36, 8 - (f % 8 < 4 ? 1 : 0), 1.4]], 1.5);
    if (t >= 7 && t < 13) {
      const d = t - 7, list = [];
      for (const [vx, vy] of [[1.3, -0.8], [1.6, 0.5], [0.7, 1.2]]) list.push([45 + vx * d, 37 + vy * d + d * d * 0.15, 1.5]);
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
return kappa_yokai_mono;
},
function(){
const kyubi_fox_mono = (() => {
  const OX = 1, OY = 0;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const angs = [2, 178, 23, 157, 45, 135, 68, 112, 90];
    const bx = 36, by = 49;
    angs.forEach(deg => {
      const idx = Math.round(deg / 22);
      const a = (deg + 4.5 * Math.sin(T * 2 - idx * 0.75)) * Math.PI / 180;
      const len = 28.3 + 9.7 * Math.sin(deg * Math.PI / 180);
      const side = deg > 90 ? -1 : 1;
      const ex = bx + Math.cos(a) * len, ey = by - Math.sin(a) * len;
      const nx = Math.sin(a) * side, ny = Math.cos(a) * side;
      const p0 = [bx, by];
      const p1 = [bx + (ex - bx) * 0.35 + nx * 5, by + (ey - by) * 0.35 + ny * 5];
      const p2 = [bx + (ex - bx) * 0.75 + nx * 3, by + (ey - by) * 0.75 + ny * 3];
      const at = t => bez(p0, p1, p2, [ex, ey], t);
      part(() => {
        let q = p0;
        for (let k = 1; k <= 10; k++) {
          const t = k / 10, p = at(t);
          const r0 = 1.6 + 2.9 * Math.sin(Math.PI * Math.min(1, (t - 1 / 10) * 0.84 + 0.06));
          const r1 = 0.8 + 3.6 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.04));
          seg(q[0], q[1], p[0], p[1], r0, r1, t < 0.25 ? 0.45 : t < 0.4 ? 0.72 : 1);
          q = p;
        }
        // 片側の網影と毛の流れ
        for (let k = 3; k <= 11; k++) {
          const p = at(k / 14);
          ell(p[0] + 1.6, p[1] + 1.6, 1.5, 1.5, k < 7 ? 0.45 : 0.7, true);
        }
        curve([at(0.3), at(0.45), at(0.6)], 0, 1, true);
        curve([at(0.66), at(0.74), at(0.8)], 0, 1, true);
        // 尾先の隈取り
        const s = at(0.82), e = at(0.95);
        line(s[0] - 1.6, s[1] + 0.4, e[0], e[1], 0, 1, true);
      });
    });
    const br = f % 24 < 12 ? 0 : 0.6;
    part(() => {
      ell(36, 52, 11.5, 11, sph(36, 52, 13, 13, 0.35, 1.2));
      ell(27, 58, 5.5, 6, sph(27, 58, 7, 7, 0.4, 1.2));
      ell(45, 58, 5.5, 6, sph(45, 58, 7, 7, 0.25, 1.05));
    });
    for (const [x0, x1] of [[32, 30.5], [40, 41.5]]) {
      part(() => {
        seg(x0, 51, x1, 62, 2.6, 2.4, 1);
        ell(x1, 62.5, 3.4, 2.4, 1);
        line(x1 - 1, 62.5, x1 - 1, 64.5, 0, 1);
        line(x1 + 1, 62.5, x1 + 1, 64.5, 0, 1);
      });
    }
    part(() => {
      poly([[28, 43], [44, 43], [42, 50], [39, 48], [36, 55], [33, 48], [30, 50]], 1);
      line(33, 45, 35, 49, 0, 1); line(39, 45, 37, 49, 0, 1);
    });
    const hy = 34 - br;
    part(() => {
      poly([[24, hy - 2], [23, hy - 18], [34, hy - 8]], 1);
      poly([[48, hy - 2], [49, hy - 18], [38, hy - 8]], 1);
      poly([[25, hy - 5], [25, hy - 14], [31, hy - 8]], 0.2);
      poly([[47, hy - 5], [47, hy - 14], [41, hy - 8]], 0.2);
    });
    part(() => {
      const c = sph(36, hy, 14, 12, 0.5, 1.35);
      ell(36, hy, 12, 10, c);
      poly([[24.5, hy], [19, hy + 6], [28, hy + 7]], 1);
      poly([[47.5, hy], [53, hy + 6], [44, hy + 7]], 0.8);
      poly([[28, hy + 4], [44, hy + 4], [36, hy + 12]], 1);
      ell(36, hy + 5, 7, 4.5, 1);
      // 額の隈取り
      poly([[34.4, hy - 9.5], [37.8, hy - 9.5], [36.1, hy - 2.5]], 0);
      ell(32.6, hy - 7.5, 0.6, 1, 0); ell(39.6, hy - 7.5, 0.6, 1, 0);
      line(25, hy + 2.5, 29.5, hy + 4.5, 0, 2); line(47, hy + 2.5, 42.5, hy + 4.5, 0, 2);
      line(24.5, hy + 5, 27.5, hy + 6, 0, 2); line(47.5, hy + 5, 44.5, hy + 6, 0, 2);
    });
    const blink = f === 30 || f === 31;
    for (const [ex, dir] of [[30, -1], [42, 1]]) {
      if (blink) {
        line(ex - 2.5, hy, ex + 2.5, hy, 0, 2);
      } else {
        ell(ex, hy, 2.4, 1.6, 0);
        ell(ex - 0.8, hy - 0.4, 0.5, 0.5, 1);
        line(ex - 2.5 * dir, hy - 2, ex + 3 * dir, hy - 2.5, 0, 1);
      }
      curve([[ex + 2.5 * dir, hy - 0.5], [ex + 4.5 * dir, hy - 3], [ex + 5.5 * dir, hy - 5]], 0, 2);
    }
    ell(36, hy + 4.6, 1.5, 1, 0);
    line(36, hy + 6, 36, hy + 7.5, 0, 1);
    curve([[33.5, hy + 8], [35, hy + 8.6], [36, hy + 7.6], [37, hy + 8.6], [38.5, hy + 8]], 0, 1);
    // 狐火
    [[10, 58, 0], [62, 58, Math.PI]].forEach(([x, y, ph]) => {
      const yy = y + 1.6 * Math.sin(T * 2 + ph);
      const w = 1.5 * Math.sin(T * 6 + ph);
      part(() => {
        ell(x, yy, 4.2, 4.2, 0.3);
        poly([[x - 4.4, yy - 1], [x + w, yy - 10.5], [x + 4.4, yy - 1]], 0.3);
        ell(x, yy + 1, 2.8, 2.8, 0.75);
        poly([[x - 2.6, yy + 0.5], [x + w / 2, yy - 5.5], [x + 2.6, yy + 0.5]], 0.75);
        ell(x, yy + 1.5, 1.4, 1.7, 1);
      });
    });
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kyubi_fox_mono;
},
function(){
const akaoni_club_mono = (() => {
  const OX = -1, OY = 3;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const A = [51, 45, 68, 31], M = [45, 41, 4, 19], B = [53, 36, -83, 23];
    let q = A, hit = 0;
    if (f === 22 || f === 37) q = M;
    else if (f >= 23 && f <= 36) { q = B; hit = f - 22; }
    const dy = hit >= 1 && hit <= 3 ? 1 : (f % 16 < 8 ? 0 : -1) * (q === A ? 1 : 0);
    const hx = q[0], hy = q[1] + dy;
    const ang = q[2] * Math.PI / 180;
    const tx = hx + Math.cos(ang) * q[3], ty = hy - Math.sin(ang) * q[3];
    const skin = (cx, cy, rx, ry) => sph(cx, cy, rx * 1.15, ry * 1.15, 0.18, 0.82);
    const club = () => part(() => {
      const ax = hx - Math.cos(ang) * 6, ay = hy + Math.sin(ang) * 6;
      seg(ax, ay, hx, hy, 1.6, 1.6, 0);
      seg(hx, hy, tx, ty, 2.2, 5.4, 0);
      line(hx - 1.2, hy - 1, tx - 3, ty - 1, 1, 2);
      for (let k = 3; k <= 7; k++) {
        const u = k / 7, x = hx + (tx - hx) * u, y = hy + (ty - hy) * u;
        const nx = Math.sin(ang), ny = Math.cos(ang);
        const w = 1.2 + 2 * u, s = k % 2 ? 1 : -1;
        ell(x + nx * w * s, y + ny * w * s, 0.9, 0.9, 1);
        ell(x + nx * w * s + 0.5, y + ny * w * s + 0.5, 0.4, 0.4, 0);
      }
      ell(ax, ay, 2.4, 2.4, sph(ax, ay, 3, 3, 0, 0.9));
    });
    if (q === A) club();
    for (const x of [22, 39]) {
      part(() => {
        seg(x, 52, x, 61, 4.6, 3.8, cyl(x - 5, x + 5, 0.15, 0.75));
        const ex = x + (x < 30 ? -1 : 1);
        ell(ex, 62, 5.5, 3, skin(ex, 62, 5.5, 3));
      });
      for (const k of [-3, 0, 3]) ell(x + k, 64, 1, 0.8, 1);
    }
    part(() => { ell(30.5, 44 + dy, 14.5, 11.5, skin(30.5, 44 + dy, 14.5, 11.5)); });
    curve([[23, 39 + dy], [27, 41 + dy], [30, 40 + dy]], 0, 2);
    curve([[38, 39 + dy], [34, 41 + dy], [31, 40 + dy]], 0, 2);
    line(31, 45 + dy, 31, 46.5 + dy, 0, 2);
    // 虎柄の腰布
    part(() => {
      const hem = [[17, 48 + dy], [45, 48 + dy], [47, 58], [41, 56], [36, 59], [31, 55], [26, 59], [20, 56], [14, 58]];
      poly(hem, 1);
      for (let x = 17; x < 50; x += 7) {
        poly([[x, 48 + dy], [x + 3.4, 48 + dy], [x + 0.2, 54], [x + 1.4, 54], [x - 2.4, 60]], 0, true);
      }
      rect(12, 48 + dy, 38, 2.5, 0.25, true);
    });
    part(() => {
      seg(19, 39 + dy, 11, 45 + dy, 4.4, 3.6, skin(14, 42 + dy, 8, 7));
      seg(11, 45 + dy, 17, 50 + dy, 3.4, 3, 0.55);
    });
    part(() => { ell(17, 50 + dy, 3.8, 3.6, skin(17, 50 + dy, 3.8, 3.6)); line(15, 50 + dy, 19, 49 + dy, 0, 1); }, 1);
    // 角
    part(() => {
      poly([[20, 16 + dy], [17, 3.5 + dy], [27.5, 13 + dy]], cyl(17, 28, 0.6, 1.2));
      poly([[34.5, 13 + dy], [44, 3.5 + dy], [42, 16 + dy]], cyl(34, 44, 0.45, 1.1));
      line(19, 8 + dy, 23, 6.5 + dy, 0, 1, true); line(20, 11.5 + dy, 26, 9 + dy, 0, 1, true);
      line(38, 6.5 + dy, 43, 8.5 + dy, 0, 1, true); line(36, 9.5 + dy, 42.5, 12 + dy, 0, 1, true);
    });
    // もじゃもじゃの髪
    const curls = [[18, 20, 6], [23, 15, 6], [31, 14, 6.5], [39, 15, 6], [44, 21, 5.5], [15, 27, 4.5], [46, 28, 4]];
    part(() => { for (const [x, y, r] of curls) ell(x, y + dy, r, r, 0); });
    for (const [x, y, r] of curls) arc(x - 0.3, y + dy - 0.3, r * 0.6, r * 0.6, 3.4, 4.9, 1, 1);
    part(() => {
      ell(31, 27 + dy, 13.5, 12, sph(31, 27 + dy, 16, 14.5, 0.35, 0.95));
      ell(17, 29 + dy, 2.6, 3.4, 0.6);
      poly([[25, 15 + dy], [28, 20 + dy], [31, 16 + dy], [35, 21 + dy], [37, 15 + dy]], 0);
    });
    for (const x of [25, 38]) {
      part(() => { ell(x, 26.6 + dy, 2.5, 2, 1); }, 1);
      rect(x - (x > 30 ? 1 : 0), 25.8 + dy, 2, 2.6, 0);
      ell(x - (x > 30 ? 1 : 0), 25.8 + dy, 0.3, 0.3, 1);
    }
    seg(20.5, 21 + dy, 29, 24 + dy, 1.1, 1.1, 0); seg(42.5, 21 + dy, 34, 24 + dy, 1.1, 1.1, 0);
    part(() => { ell(31.5, 30 + dy, 3.4, 2.2, sph(31.5, 30 + dy, 4, 3, 0.55, 1.3)); }, 1);
    ell(30, 31 + dy, 0.6, 0.6, 0); ell(33, 31 + dy, 0.6, 0.6, 0);
    part(() => {
      rect(24, 34 + dy, 15, 3.4, 0);
      rect(26, 34 + dy, 11, 1.2, 1);
      for (let x = 28; x < 36; x += 2.5) line(x, 33.8 + dy, x, 34.6 + dy, 0, 1);
      poly([[25, 37.5 + dy], [26.8, 32 + dy], [29, 37.5 + dy]], 1);
      poly([[34, 37.5 + dy], [36.3, 32 + dy], [38.2, 37.5 + dy]], 1);
    }, 1);
    for (const x of [20, 41]) {
      line(x, 33 + dy, x + 1, 31.5 + dy, 0, 1); line(x + 2, 33 + dy, x + 3, 31.5 + dy, 0, 1);
    }
    if (q !== A) club();
    part(() => {
      const sx = 42, sy = 39 + dy, mx = (sx + hx) / 2 + 1, my = (sy + hy) / 2 + 4;
      seg(sx, sy, mx, my, 4.4, 3.6, skin(sx + 2, sy + 1, 8, 7));
      seg(mx, my, hx, hy, 3.4, 3, 0.55);
    });
    part(() => { ell(hx, hy, 3.8, 3.8, skin(hx, hy, 3.8, 3.8)); line(hx - 1.5, hy, hx + 2, hy, 0, 1); }, 1);
    // 鼻息と土煙
    if (hit >= 2 && hit <= 11) {
      const d = hit - 2, r = d < 6 ? 2 + d / 3 : 4 - (d - 5) / 2;
      for (const s of [-1, 1]) {
        const x = 31.5 + s * (7 + d), y = 33 + dy + d * 0.6;
        part(() => { ell(x, y, r, r * 0.8, 1); ell(x - s * r * 0.8, y - 0.5, r * 0.6, r * 0.5, 1); });
      }
    }
    if (hit >= 1 && hit <= 6) {
      for (let k = 0; k < 3; k++) {
        const x = tx + (k - 1) * (4 + hit), y = 65 - hit * (k === 1 ? 0 : 1);
        spark(Math.min(68, x), y, hit < 4 ? 1.6 : 0.8);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return akaoni_club_mono;
},
function(){
const lamp_djinn_mono = (() => {
  const OX = 2, OY = 4;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    const b = 1.4 * Math.sin(T * 2);
    const smoke = (cx, cy, rx, ry) => sph(cx, cy, rx * 1.2, ry * 1.2, 0.4, 1.25);
    // 煙の尾
    part(() => {
      const p0 = [58, 49], p1 = [68, 32], p2 = [33, 50], p3 = [35, 36 + b];
      const at = t => {
        const p = bez(p0, p1, p2, p3, t);
        const w = Math.sin(t * 8 - T * 3) * 2.2 * Math.sin(t * Math.PI);
        return [p[0] + w, p[1] + w * 0.4];
      };
      let prev = p0;
      for (let k = 1; k <= 18; k++) {
        const t = k / 18, p = at(t);
        seg(prev[0], prev[1], p[0], p[1], 0.8 + 6.4 * (t - 1 / 18), 0.8 + 6.4 * t, t < 0.35 ? 0.85 : 0.7);
        prev = p;
      }
      for (let k = 4; k <= 15; k++) {
        const t = k / 18, p = at(t);
        ell(p[0] - 2 * t, p[1] - 2 * t, 2.2 * t, 2.2 * t, 1, true);
        ell(p[0] + 3.4 * t, p[1] + 3.4 * t, 1.8 * t, 1.8 * t, 0.3, true);
      }
      const sw = [];
      for (let k = 5; k <= 13; k++) sw.push(at(k / 18));
      curve(sw, 0, 1, true);
    });
    part(() => {
      poly([[22, 23 + b], [46, 23 + b], [42, 33 + b], [40, 39 + b], [30, 39 + b], [26, 33 + b]], 0.7);
      ell(29, 27 + b, 7, 6, smoke(29, 27 + b, 7, 6));
      ell(39, 27 + b, 7, 6, smoke(39, 27 + b, 7, 6));
    });
    part(() => { rect(28, 37 + b, 13, 3, 0.8); ell(34, 38 + b, 1.6, 1.6, 0); ell(33.6, 37.6 + b, 0.4, 0.4, 1); }, 1);
    part(() => {
      seg(22, 26 + b, 21, 33 + b, 3.8, 3.2, smoke(21, 29 + b, 4, 6));
      seg(46, 26 + b, 47, 33 + b, 3.8, 3.2, 0.5);
    });
    part(() => {
      seg(46, 33 + b, 30, 30 + b, 3, 2.8, 0.75);
      ell(29, 30 + b, 3, 3, 1);
      rect(39, 29 + b, 3, 6, 0.9);
      line(39.5, 29 + b, 39.5, 34 + b, 0, 1);
    });
    part(() => {
      seg(21, 33 + b, 37, 34 + b, 3.2, 2.8, 1);
      ell(39, 34 + b, 3, 3, 1);
      line(38, 33 + b, 41, 33 + b, 0, 1); line(38, 35 + b, 41, 35 + b, 0, 1);
      rect(24, 30 + b, 3, 7, 0.9);
      line(24.5, 30 + b, 24.5, 37 + b, 0, 1);
    });
    part(() => {
      seg(34, 7 + b, 39, 4 + b, 2.4, 1.2, 0);
      ell(34, 8 + b, 3, 3, 0);
      line(33, 6.5 + b, 35, 6 + b, 1, 1);
      rect(31, 9 + b, 6, 2, 0.85);
      poly([[25, 14 + b], [19, 11 + b], [26, 20 + b]], 0.8);
      poly([[43, 14 + b], [49, 11 + b], [42, 20 + b]], 0.55);
    });
    part(() => { ell(34, 16.5 + b, 9, 8, sph(34, 16.5 + b, 11, 10, 0.5, 1.5)); });
    const wink = f >= 30 && f <= 35;
    line(28, 12 + b, 31, 13 + b, 0, 2); line(40, 12 + b, 37, 13 + b, 0, 2);
    ell(29.7, 16 + b, 1, 1.6, 0); ell(29.4, 15.3 + b, 0.3, 0.3, 1);
    if (wink) curve([[37, 17 + b], [38.5, 15.8 + b], [40, 17 + b]], 0, 2);
    else { ell(38.7, 16 + b, 1, 1.6, 0); ell(38.4, 15.3 + b, 0.3, 0.3, 1); }
    poly([[30, 20 + b], [39, 20 + b], [37, 23.4 + b], [32, 23.4 + b]], 0);
    line(31, 20.5 + b, 38, 20.5 + b, 1, 1);
    line(33, 22.4 + b, 36, 22.4 + b, 0.5, 2);
    line(26.5, 19 + b, 27.5, 18 + b, 0, 1); line(28, 19.5 + b, 29, 18.5 + b, 0, 1);
    line(40, 18.5 + b, 41, 19.5 + b, 0, 1); line(41.5, 18 + b, 42.5, 19 + b, 0, 1);
    poly([[32, 23.5 + b], [37, 23.5 + b], [34.5, 26.5 + b]], 0);
    ring(23.4, 21 + b, 1.6, 1.6, 1, 0); ring(45.6, 21 + b, 1.6, 1.6, 1, 0);
    // 取っ手
    part(() => {
      for (let a = 0; a <= 20; a++) {
        const t = Math.PI * 0.35 + a / 20 * Math.PI * 1.35;
        ell(17 + Math.cos(t) * 8, 56 + Math.sin(t) * 6, 1.8, 1.8, a < 7 ? 0.3 : 0.75);
      }
    });
    part(() => {
      poly([[44, 53], [53, 51], [56, 47], [62, 47], [59, 52], [52, 60], [42, 61]], 0.6);
      line(46, 54.5, 54, 51.5, 1, 2); line(54, 51.5, 57, 48, 1, 2);
      line(47, 59, 54, 54.5, 0.2, 2);
      rect(56, 47, 7, 2, 1);
      line(56, 49, 62, 49, 0, 1);
    });
    part(() => {
      poly([[26, 62], [42, 62], [46, 66], [22, 66]], cyl(22, 46, 0.15, 0.9));
      line(24, 64.5, 44, 64.5, 1, 1);
    });
    part(() => {
      ell(34, 56, 17, 7.5, sph(34, 56, 18, 9, 0.12, 1.15));
      line(19, 55.5, 49, 55.5, 0, 1, true); line(19, 57.5, 49, 57.5, 1, 1, true);
      for (let x = 22; x < 48; x += 4) ell(x, 56.5, 0.6, 0.4, 0, true);
    });
    part(() => { poly([[34, 58], [37, 60.5], [34, 63], [31, 60.5]], 1); ell(34, 60.5, 0.8, 0.8, 0); }, 1);
    part(() => {
      ell(34, 49, 9, 3, cyl(25, 43, 0.3, 1.1));
      ell(34, 45.5, 2.4, 2.4, sph(34, 45.5, 3, 3, 0.2, 1.2));
    });
    const k = f % 16;
    if (k < 8) spark(25 + (f % 48 < 24 ? 0 : 18), 53, k < 2 || k > 5 ? 1.2 : 2.4);
    spark(11, 18 + b, f % 24 < 12 ? 1.2 : 2.2);
    spark(58, 17 - b, f % 24 < 12 ? 2.2 : 1.2);
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return lamp_djinn_mono;
},
function(){
const gassho_house_mono = (() => {
  const OX = 1, OY = 3;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    part(() => {
      rect(10, 62, 53, 3, 0.55);
      for (let x = 11; x < 62; x += 7) { line(x + 5, 62, x + 5, 65, 0, 1); line(x, 62, x + 4, 62, 1, 1); }
    });
    part(() => {
      rect(14, 51, 45, 11, 0.3);
      for (let x = 17; x < 58; x += 4) line(x, 51, x, 62, 0, 1);
      rect(14, 51, 45, 2, 0);
      line(14, 60.5, 59, 60.5, 1, 1);
    });
    // 茅葺き屋根
    part(() => {
      const roof = [[31, 6], [42, 6], [67, 50], [65, 55], [56, 53], [36, 18], [17, 53], [7, 55], [5, 50]];
      poly(roof, x => x < 36 ? 0.72 : 0.5);
      for (let i = 0; i < 170; i++) {
        const x = 6 + (i * 37) % 61, y = 8 + (i * 29) % 47;
        const s = x < 36 ? -1 : 1;
        line(x, y, x + s * 1.2, y + 2, i % 3 ? 0 : 1, 1, true);
      }
      for (const y of [18, 28, 38, 47]) {
        line(36 - (y - 4) * 0.66, y + 2, 36, y - 7, 0, 1, true);
        line(36, y - 7, 36 + (y - 4) * 0.66, y + 2, 0, 1, true);
      }
    });
    part(() => {
      poly([[5, 50], [17, 52], [16, 56], [7, 56]], 0.25);
      poly([[67, 50], [55, 52], [56, 56], [65, 56]], 0.15);
      for (let x = 7; x < 17; x += 1.5) line(x, 53, x, 55.5, 1, 1, true);
      for (let x = 57; x < 66; x += 1.5) line(x, 53, x, 55.5, 1, 1, true);
    });
    // 妻面
    part(() => {
      poly([[36, 15], [57, 53], [15, 53]], 0.3);
      for (let x = 18; x < 56; x += 3) line(x, 15, x, 53, 0, 1, true);
      for (const [x, y, w] of [[28, 29, 17], [22, 40, 29], [15, 51, 43]]) {
        rect(x, y, w, 2, 0, true); line(x, y - 0.5, x + w - 1, y - 0.5, 1, 1, true);
      }
      line(36, 16, 36, 22, 0, 2);
      line(36, 16, 16, 52, 0, 3); line(36, 16, 56, 52, 0, 3);
    });
    const shoji = (x, y, w, h, i) => {
      const fl = (f + i * 7) % 24;
      part(() => {
        rect(x, y, w, h, fl < 3 ? 0.75 : 1);
        if (fl > 12) rect(x, y + h - 1.5, w, 1.5, 0.7);
        line(x + (w - 1) / 2, y - 0.5, x + (w - 1) / 2, y + h - 0.5, 0, 1);
        line(x - 0.5, y + (h - 1) / 2, x + w - 0.5, y + (h - 1) / 2, 0, 1);
      });
      line(x - 1, y + h + 1, x + w, y + h + 1, 1, 1);
    };
    shoji(33, 22, 7, 5, 0);
    shoji(27, 33, 5, 5, 1); shoji(34, 33, 5, 5, 2); shoji(41, 33, 5, 5, 3);
    shoji(21, 44, 6, 5, 4); shoji(29, 44, 6, 5, 5); shoji(38, 44, 6, 5, 6); shoji(46, 44, 6, 5, 7);
    shoji(19, 55, 8, 5, 8); shoji(46, 55, 8, 5, 9);
    part(() => {
      rect(32, 54, 9, 8, 0);
      line(36, 54, 36, 62, 1, 1); ell(34, 58, 0.6, 0.6, 1); ell(38, 58, 0.6, 0.6, 1);
    });
    // 屋根の雪
    part(() => {
      poly([[31, 3], [42, 3], [49, 15], [55, 26], [52, 26], [50, 23], [47, 24], [43, 16], [39, 12], [36, 16], [34, 12], [29, 18], [26, 25], [23, 23], [20, 27], [18, 26], [24, 15]], 1);
      poly([[42, 3], [49, 15], [55, 26], [52, 26], [42, 8]], 0.75);
      line(44, 17, 50, 23, 0, 1); line(20, 26, 25, 23, 0.4, 1); line(30, 15, 33, 12, 0.4, 1);
    });
    part(() => { ell(10, 50, 5.5, 2.4, 1); ell(8, 51.5, 3, 1, 0.75, true); });
    part(() => { ell(62, 50, 5.5, 2.4, 1); ell(63, 51.5, 3.5, 1, 0.75, true); });
    part(() => { ell(10, 64, 6, 2, 1); ell(61, 64, 7, 2, 1); ell(10, 65.5, 6, 1, 0.75, true); ell(61, 65.5, 7, 1, 0.75, true); });
    [[34, 7], [46, 17], [24, 19], [10, 49], [62, 49], [39, 5]].forEach(([x, y], i) => {
      const p = (f + i * 8) % 48;
      if (p < 9) spark(x, y, p < 3 || p > 5 ? 1.2 : 2.4);
    });
    [[9, 6, 0], [59, 9, 20], [15, 26, 30], [63, 30, 8], [5, 36, 40]].forEach(([x, y, o]) => {
      const p = (f + o) % 48;
      const yy = y + p / 4, xx = x + Math.sin(p * Math.PI / 12);
      part(() => { ell(xx, yy, 0.8, 0.8, 1); });
    });
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return gassho_house_mono;
},
function(){
const mushroom_cottage_mono = (() => {
  const OX = 1, OY = 3;
  const S = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint8Array(S * S), layer = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const PX = x => (x + OX + 0.5) * 2 + 1.5;
  const PY = y => (y + OY + 0.5) * 2 + 1.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  function plot(px, py, v) {
    if (px < 1 || py < 1 || px > S - 2 || py > S - 2) return;
    g[py * S + px] = v > BAYER[(py & 3) * 4 + (px & 3)] ? 2 : 1;
    if (px < bx0) bx0 = px;
    if (px > bx1) bx1 = px;
    if (py < by0) by0 = py;
    if (py > by1) by1 = py;
  }
  // c: 0=黒 1=白、中間は網点。clip=true は描画済みの画素の上だけ
  function fill(x0, y0, x1, y1, test, c, clip) {
    const a = Math.max(1, Math.floor(PX(x0)) - 1), b = Math.min(S - 2, Math.ceil(PX(x1)) + 1);
    const d = Math.max(1, Math.floor(PY(y0)) - 1), e = Math.min(S - 2, Math.ceil(PY(y1)) + 1);
    const fn = typeof c === "function";
    for (let py = d; py <= e; py++) {
      const y = (py - 1.5) / 2 - 0.5 - OY;
      for (let px = a; px <= b; px++) {
        const x = (px - 1.5) / 2 - 0.5 - OX;
        if (clip && !g[py * S + px]) continue;
        if (!test(x, y)) continue;
        const v = fn ? c(x, y) : c;
        if (v === null) continue;
        plot(px, py, v);
      }
    }
  }
  function rect(x, y, w, h, c, clip) {
    fill(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5,
      (p, q) => p >= x - 0.5 && p < x + w - 0.5 && q >= y - 0.5 && q < y + h - 0.5, c, clip);
  }
  function ell(cx, cy, rx, ry, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1, c, clip);
  }
  function ring(cx, cy, rx, ry, w, c, clip) {
    const a = rx + 0.3, b = ry + 0.3;
    fill(cx - a, cy - b, cx + a, cy + b, (x, y) =>
      ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1 && ((x - cx) / (a - w)) ** 2 + ((y - cy) / (b - w)) ** 2 > 1, c, clip);
  }
  function inPoly(x, y, p) {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(p, c, clip) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const q of p) {
      a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[1]);
    }
    fill(a, b, d, e, (x, y) => inPoly(x + 0.01, y + 0.013, p), c, clip);
  }
  function seg(x0, y0, x1, y1, r0, r1, c, clip) {
    const R = Math.max(r0, r1) + 0.3, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t + 0.3;
      return px * px + py * py <= r * r;
    }, c, clip);
  }
  // 画素幅 w の線
  function line(x0, y0, x1, y1, c, w = 2, clip) {
    const ax = PX(x0), ay = PY(y0), dx = PX(x1) - ax, dy = PY(y1) - ay;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const px = Math.round(ax + dx * i / n - h), py = Math.round(ay + dy * i / n - h);
      for (let v = 0; v < w; v++) {
        for (let u = 0; u < w; u++) {
          if (clip && !g[(py + v) * S + px + u]) continue;
          plot(px + u, py + v, c);
        }
      }
    }
  }
  function curve(p, c, w, clip) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w, clip);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w, clip) {
    const p = [];
    for (let i = 0; i <= 16; i++) {
      const a = a0 + (a1 - a0) * i / 16;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    curve(p, c, w, clip);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo, hi) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      const v = -0.45 * a - 0.55 * b + 0.7 * Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return lo + (hi - lo) * clamp((v + 0.3) / 1.05);
    };
  }
  // 円柱の陰影（左寄りが明るい）
  function cyl(x0, x1, lo, hi) {
    return x => lo + (hi - lo) * clamp(1.15 - Math.abs((x - x0) / (x1 - x0) - 0.32) * 1.7);
  }
  // 太い輪郭を持つ部品
  function part(fn, ow = 2) {
    layer.fill(0);
    bx0 = by0 = S; bx1 = by1 = 0;
    g = layer;
    fn();
    g = main;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (!layer[i]) continue;
        main[i] = layer[i];
        if (!ow || (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S])) continue;
        for (let v = -ow; v <= ow; v++) {
          for (let u = -ow; u <= ow; u++) {
            if (u * u + v * v > ow * ow) continue;
            const X = x + u, Y = y + v;
            if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2 || layer[Y * S + X]) continue;
            main[Y * S + X] = 1;
          }
        }
      }
    }
  }
  // 白い十字のきらめき（黒縁付き）
  function spark(x, y, r) {
    const cx = Math.round(PX(x)), cy = Math.round(PY(y)), n = Math.round(r * 2);
    part(() => {
      for (let k = -n; k <= n; k++) { plot(cx + k, cy, 1); plot(cx, cy + k, 1); }
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (n > 2 || !(u && v)) plot(cx + u, cy + v, 1);
    }, 1);
  }
  function flush() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x, v = main[i];
        if (v === 2) out[i] = 0xffffffff;
        else if (v === 1 || main[i - 1] === 2 || main[i + 1] === 2 || main[i - S] === 2 || main[i + S] === 2) out[i] = 0xff000000;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f, T) {
    part(() => {
      rect(49, 14, 7, 14, 0.6);
      rect(49, 14, 2, 14, 1);
      for (let y = 18; y < 28; y += 3) {
        line(49, y, 55.5, y, 0, 1);
        line(52, y, 52, y + 3, 0, 1);
      }
      rect(48, 13, 9, 3, 0.85);
    });
    part(() => {
      const c = cyl(17, 55, 0.55, 1.15);
      poly([[20, 36], [52, 36], [55, 52], [54, 63], [18, 63], [17, 52]], c);
      for (const [x, y] of [[21, 45], [20, 56], [39, 58], [51, 57], [39, 43]]) {
        line(x, y, x + 2, y, 0, 1); line(x + 1, y + 2, x + 3, y + 2, 0, 1);
      }
    });
    rect(17, 37, 39, 4, 0.5, true);
    part(() => {
      ell(36, 36, 27, 5, 0.85);
      for (let x = 11; x <= 61; x += 3) line(x, 34, 36 + (x - 36) * 0.6, 41, 0, 1, true);
    });
    // 傘
    part(() => {
      const c = sph(36, 34, 33, 27, 0, 0.62);
      fill(5, 9, 67, 36, (x, y) => ((x - 36) / 30.3) ** 2 + ((y - 34) / 24.3) ** 2 <= 1 && y < 36, c);
      rect(5, 34, 62, 2.5, 0, true);
      arc(36, 34, 27, 21, 3.5, 4.3, 1, 1, true);
      const spot = (x, y, rx, ry) => {
        ell(x + 0.7, y + 0.9, rx + 0.3, ry + 0.3, 0, true);
        ell(x, y, rx, ry, sph(x, y, rx * 1.5, ry * 1.5, 0.75, 1.5), true);
      };
      spot(24, 18, 5.5, 4); spot(43, 15, 3.5, 2.5); spot(36, 27, 6, 4.5); spot(56, 27, 4.5, 4);
      spot(13, 29, 4, 3.5); spot(49, 22, 2, 1.8); spot(17, 22, 1.5, 1.5);
    });
    part(() => {
      ell(30, 49, 6.5, 6.5, 0.3);
      rect(24, 49, 13, 14, 0.3);
      for (const x of [27, 30, 33]) line(x, 44, x, 63, 0, 1);
      for (const x of [25.3, 28.3, 31.3]) line(x, 47, x, 62, 0.7, 1);
      rect(23.5, 51, 3, 1.5, 0); rect(23.5, 58, 3, 1.5, 0);
    });
    part(() => { ell(34, 55, 1, 1, 1); }, 1);
    const lit = f % 24;
    part(() => { ell(45.5, 49, 6, 6, 0.25); });
    part(() => {
      ell(45.5, 49, 4.2, 4.2, sph(45.5, 49, 7, 7, 0.55, 1));
      ell(45, 48, lit < 12 ? 2.6 : 3.4, lit < 12 ? 2.6 : 3.4, 1);
    }, 1);
    line(45.3, 45, 45.3, 53.5, 0, 2); line(41, 49, 50, 49, 0, 2);
    if (lit >= 8 && lit < 20) {
      line(53, 45, 54.5, 43.5, 0, 2); line(53.5, 49, 56, 49, 0, 2); line(53, 53, 54.5, 54.5, 0, 2);
    }
    part(() => { rect(25, 63, 11, 2.5, 0.7); line(25, 63, 35, 63, 1, 2); line(30, 63, 30, 65, 0, 1); });
    const sw = Math.sin(T * 2);
    [[14, 1], [20, 0.6], [53, 0.8], [59, 1]].forEach(([x, s]) => {
      part(() => {
        poly([[x - 4, 65.5], [x - 4 + sw, 58], [x - 1, 62], [x + sw, 65 - 10 * s], [x + 2, 62], [x + 5 + sw, 59], [x + 4, 65.5]], 0.45);
        line(x, 64, x + sw, 65 - 9 * s, 1, 1, true); line(x - 2, 64, x - 3 + sw, 59.5, 1, 1, true);
        line(x + 2, 64, x + 4 + sw, 60.5, 1, 1, true);
      });
    });
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const x = 52 + p * 10 + Math.sin(p * 7) * 1.5, y = 10 - p * 4, r = 1.6 + 2 * Math.sin(p * 2.6);
      if (p < 0.92) part(() => { ell(x, y, r, r, sph(x, y, r * 1.3, r * 1.3, 0.55, 1.4)); });
    }
  }

  return function(frame = 0) {
    main.fill(0);
    g = main;
    const f = ((frame % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mushroom_cottage_mono;
}
]);
