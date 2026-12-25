window.pixelBatch("4381-hi",[
function(){
const bagatelle_board_hi = (() => {
// コリントゲーム　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
function rect(x, y, w, h, c) {
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
    lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? (typeof c === "function" ? c(lx, ly, X, Y) : c) : 0);
}
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 面取りした角丸の板
function box(x, y, w, h, m, r = 1, bias = 0, b = 1.1) {
  const cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
    const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
    const qx = ax > 0 ? ax : 0, qy = ay > 0 ? ay : 0, q = Math.hypot(qx, qy);
    const d = q + Math.min(Math.max(ax, ay), 0) - r;
    if (d > 0) return 0;
    let v = 0.56 - (lx - cx) / w * 0.16 - (ly - cy) / h * 0.2 + bias;
    if (d > -b) {
      let nx, ny;
      if (q > 0) { nx = qx / q * Math.sign(lx - cx); ny = qy / q * Math.sign(ly - cy); }
      else if (ax > ay) { nx = Math.sign(lx - cx); ny = 0; }
      else { nx = 0; ny = Math.sign(ly - cy); }
      v -= nx * 0.24 + ny * 0.32;
    }
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function star(x, y, r, c = hex("#fff3a8"), c2 = hex("#ffd447")) {
  const X = Math.round((x + 2.5) * Z), Y = Math.round((y + 2.5) * Z), R = Math.round(r * Z) + 1, w = hex("#ffffff");
  for (let k = 1; k <= R; k++) {
    const col = k > R * 0.6 ? c2 : c;
    set(X - k, Y, col); set(X + k, Y, col); set(X, Y - k, col); set(X, Y + k, col);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, i && j ? c : w);
}
function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }

const WOD = mat("2e140e 4a2418 754024 a26030 cb8a47 efbb72 ffe0a8", "woodv");
const TAN = mat("8a5c3c bb8a58 dfb47c f4d6a0 fff0cc", "woodv");
const SLV = mat("333a58 4a5272 7a86a8 aab8d4 d6e2f4 ffffff", "gloss");
const GLD = mat("7a4a10 b97a17 eaaa22 ffd447 fff3a8", "brush");
const RED = mat("3e0814 94192c cc2a34 ee4b41 ff8a6a");
const BLU = mat("101c44 23489a 2f73cc 51a5ea a8dcff");
const GRN = mat("0f2a20 22673a 369447 62bd50 aee372");
const K = hex("#251728"), W = hex("#ffffff");

const board = spr(() => {
  poly([[16, 5], [56, 5], [67, 62], [5, 62]], WOD, 0.52, 2);
  box(5, 62, 63, 5, WOD, 1, -0.12);
  rect(6, 62, 61, 0.6, WOD.r[28]);
});
const field = spr(() => {
  area(9, 7, 63, 60, (lx, ly, X, Y) => {
    let l, r, v;
    if (ly < 19) {
      const n = (lx - 36) / 19, m = (ly - 19) / 11;
      if (n * n + m * m > 1) return 0;
      v = 0.7 - n * 0.1 + (n * n + m * m > 0.86 ? -0.22 : 0);
    } else {
      l = 17 - (ly - 19) * 0.175; r = 55 + (ly - 19) * 0.175;
      if (lx < l || lx > r || ly > 59.5) return 0;
      v = 0.68 - (lx - 36) * 0.004 - (ly - 19) * 0.003 + (lx < l + 1.2 ? -0.24 : lx > r - 1.2 ? 0.14 : 0);
    }
    if (Math.abs(((lx + 40) % 9) - 4) < 0.22) v -= 0.14;
    return pick(TAN, v, X, Y);
  });
}, WOD.r[5]);
const deco = spr(() => {
  cap(48, 24, 54, 59, 0.9, 0.9, WOD, 0.05);
  const holes = [[18, 53, RED], [28, 53, BLU], [38, 53, GRN], [47, 53, RED], [33, 32, GLD]];
  for (const [x, y, m] of holes) {
    ell(x, y, 4.7, 3.7, m, -0.05);
    ell(x, y - 0.3, 3.6, 2.7, m, 0.22);
    ell(x, y, 3, 2.25, WOD.r[3]);
    ell(x, y + 0.45, 2.4, 1.6, K);
    line(x - 1.6, y + 1.8, x + 1.6, y + 1.8, WOD.r[14], 1);
  }
  const pins = [[24, 20], [33, 17], [42, 20], [20, 30], [26, 26], [40, 26], [45, 33], [18, 40], [26, 38], [34, 41], [42, 39], [49, 44], [22, 46], [31, 47], [40, 47], [14, 49], [28, 33], [38, 34]];
  for (const [x, y] of pins) {
    line(x + 0.6, y + 0.4, x + 2.8, y + 1.2, TAN.r[7], 2);
    ell(x + 0.3, y - 0.2, 1.25, 1.25, SLV);
    dot(x - 0.1, y - 0.6, W, 1);
  }
}, 0);

const path = [[0, 56, 50], [8, 56, 50], [14, 51, 22], [18, 42, 12], [22, 31, 11], [26, 23, 17], [29, 29, 23], [32, 23, 30], [35, 31, 37], [38, 27, 43], [41, 32, 44], [44, 28, 53], [47, 28, 53]];
function scene(f, t) {
  put(board); put(field); put(deco);
  let bx = 56, by = 50;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    if (f >= a[0] && f <= b[0]) {
      const u = (f - a[0]) / (b[0] - a[0]);
      bx = a[1] + (b[1] - a[1]) * u;
      by = a[2] + (b[2] - a[2]) * u - (i > 4 ? Math.sin(u * Math.PI) * 2 : 0);
    }
  }
  const pull = f >= 40 ? 4 * ease((f - 40) / 6) : f < 6 ? 4 : 0;
  const top = 54 + pull;
  part(() => {
    for (let y = top; y < 64; y += 2) {
      const x = 54 + (y - top) / 6;
      cap(x, y + 0.9, x + 5, y + 0.2, 0.65, 0.65, SLV, -0.05);
    }
    box(54, top - 1.2, 5.5, 2.2, SLV, 0.6, 0.1);
    box(56, 63, 3, 2 + pull / 2, SLV, 0.5, -0.15);
    ell(57.5, 65 + pull / 2, 3, 2.5, RED);
  });
  if (f >= 46) by = 50 + pull;
  if (f < 6) by = 54;
  if (f >= 6 && f < 8) by = 50;
  ell(bx + 1.2, by + 1.2, 2.8, 2.4, TAN.r[8]);
  part(() => { ell(bx, by, 3.2, 3.2, SLV, -0.04); });
  ell(bx - 1, by - 1.1, 0.8, 0.7, W);
  if (f >= 44) star(28, 53, 1.2);
  if (f > 25 && f < 29) star(26, 17, 2);
  if (f > 34 && f < 38) star(32, 38, 2);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return bagatelle_board_hi;
},
function(){
const cherry_blossom_river_hi = (() => {
// 桜並木の川辺　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
function rect(x, y, w, h, c) {
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
    lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? (typeof c === "function" ? c(lx, ly, X, Y) : c) : 0);
}
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 面取りした角丸の板
function box(x, y, w, h, m, r = 1, bias = 0, b = 1.1) {
  const cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
    const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
    const qx = ax > 0 ? ax : 0, qy = ay > 0 ? ay : 0, q = Math.hypot(qx, qy);
    const d = q + Math.min(Math.max(ax, ay), 0) - r;
    if (d > 0) return 0;
    let v = 0.56 - (lx - cx) / w * 0.16 - (ly - cy) / h * 0.2 + bias;
    if (d > -b) {
      let nx, ny;
      if (q > 0) { nx = qx / q * Math.sign(lx - cx); ny = qy / q * Math.sign(ly - cy); }
      else if (ax > ay) { nx = Math.sign(lx - cx); ny = 0; }
      else { nx = 0; ny = Math.sign(ly - cy); }
      v -= nx * 0.24 + ny * 0.32;
    }
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function wrap(v) { return v - Math.floor(v); }
function clip(x0, y0, x1, y1) {
  CL = [Math.round((x0 + 2) * Z), Math.round((y0 + 2) * Z), Math.round((x1 + 3) * Z) - 1, Math.round((y1 + 3) * Z) - 1];
}

const SKY = mat("4a90e0 51a5ea 7cc4f4 a8dcff d8f0ff ffe8ee", "gloss");
const WAT = mat("172a5c 23489a 2a62b4 2f73cc 51a5ea a8dcff e8f8ff", "gloss");
const PNK = mat("8c2f5c c4507c ee7ea0 ffaec0 ffdbe2 ffffff", "leaf");
const FAR = mat("6c86b0 86a4c8 9ab8d8 b8cce6", "leaf");
const GRN = mat("0f2a20 173f2c 22673a 369447 62bd50 aee372", "leaf");
const TAN = mat("5c3a2a 8a5c3c bb8a58 dfb47c f4d6a0", "stone");
const WOD = mat("2e140e 4a2418 754024 a26030 cb8a47", "woodv");
const RED = mat("3e0814 5e1022 94192c cc2a34 ee4b41 ff8a6a ffc0a8");
const K = hex("#251728");
const PET = ["#ffdbe2", "#ffaec0", "#ee7ea0", "#ffffff"].map(hex);

const bg = spr(() => {
  box(4, 7, 64, 58, mat("251728 251728"), 1.5);
  box(4.7, 7.7, 62.6, 56.6, mat("8a5c3c f4d6a0"), 1);
  clip(5, 8, 66, 63);
  rect(4, 7, 65, 28, (lx, ly, X, Y) => pick(SKY, (ly - 7) / 28 * 0.95 + (vn(lx * 0.12, ly * 0.3) > 0.68 && ly < 24 ? 0.18 : 0), X, Y));
  ell(20, 34, 22, 10, FAR, 0.05);
  ell(52, 35, 24, 11, FAR, -0.15);
  for (let i = 0; i < 70; i++) ell(8 + hash(i) * 56, 31 + hash(i, 1) * 4, 1.8 + hash(i, 2), 1.4, PNK, -0.05 + hash(i, 3) * 0.3);
  rect(4, 34, 65, 31, (lx, ly, X, Y) => {
    const d = (ly - 34) / 31;
    let v = 0.68 - d * 0.5 + (vn(lx * 0.16, ly * 1.3) - 0.5) * 0.3;
    if (Math.abs(lx - 36) < 12 && ly < 50 && Math.sin(ly * 2.6) > 0.3) v += 0.06;
    return pick(WAT, v, X, Y);
  });
  // 水面に映る桜と橋
  for (let i = 0; i < 90; i++) {
    const s = i % 2 ? 1 : -1, y = 37 + hash(i, 4) * 22, x = 36 + s * (8 + (y - 37) * 0.55 + hash(i, 5) * 7);
    line(x - 1, y, x + 1 + hash(i, 6), y, i % 3 ? hex("#9a86c4") : hex("#c4507c"), 1);
  }
  for (const [x, y, w] of [[23, 44, 5], [45, 44, 5], [24, 46, 3], [46, 46, 3], [30, 42, 4], [39, 42, 4]]) line(x, y, x + w, y, RED.r[9], 2);
  poly([[4, 33], [27, 34], [19, 45], [13, 55], [11, 66], [4, 66]], GRN, (lx, ly) => 0.62 - (ly - 33) / 70, 1.5);
  poly([[69, 33], [45, 34], [53, 45], [59, 55], [61, 66], [69, 66]], GRN, (lx, ly) => 0.46 - (ly - 33) / 80, 1.5);
  const bank = [[[27, 35], [19, 45], [13, 55], [11, 65]], [[45, 35], [53, 45], [59, 55], [61, 65]]];
  for (const p of bank) for (let i = 0; i < 3; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 0.5 + i * 0.25, 0.75 + i * 0.25, TAN);
  for (let i = 0; i < 80; i++) {
    const y = 40 + hash(i, 11) * 23, s = i % 2 ? 1 : -1;
    dot(36 + s * (22 + (y - 40) * 0.05 + hash(i, 12) * 9), y, i % 5 ? PNK.r[20 + (i % 3) * 4] : GRN.r[28], 2);
  }
  // 赤い反り橋
  part(() => {
    const yb = x => 37 - 6 * Math.sin(cl((x - 17) / 38) * Math.PI);
    for (const x of [24.5, 30, 42, 47]) rect(x, yb(x) + 1, 1.6, 43 - yb(x) - 1, (lx) => RED.r[lx < x + 0.2 ? 15 : 8]);
    area(16, 25, 56, 41, (lx, ly, X, Y) => {
      if (lx < 16.6 || lx > 55.4) return 0;
      const y = yb(lx), d = ly - y;
      if (d >= -0.3 && d < 2.6) return pick(RED, d < 0.5 ? 0.9 : d < 1.8 ? 0.58 : 0.2, X, Y);
      if (d >= -5.2 && d < -3.9) return pick(RED, d < -4.6 ? 0.82 : 0.55, X, Y);
      if (d >= -4 && d < 0 && (lx - 17 + 6) % 6 > 0.7 && (lx - 17 + 6) % 6 < 2.1) return pick(RED, (lx - 17 + 6) % 6 < 1.3 ? 0.7 : 0.45, X, Y);
      return 0;
    });
    for (let x = 18; x <= 54; x += 6) ell(x + 0.4, yb(x + 0.4) - 5.6, 0.9, 0.9, mat("7a4a10 eaaa22 fff3a8"));
  });
  part(() => { cap(10, 53, 8, 26, 2.6, 1.8, WOD); cap(8, 32, 20, 24, 1.4, 0.8, WOD); });
  part(() => { cap(62, 55, 64, 24, 2.8, 1.8, WOD, -0.08); cap(64, 32, 52, 22, 1.4, 0.8, WOD, -0.08); });
  const bloom = (x, y, r, s) => {
    part(() => {
      ell(x, y, r, r * 0.8, PNK, -0.12);
      for (let i = 0; i < r * 2.2; i++) {
        const a = hash(i, s) * TAU, d = Math.sqrt(hash(i, s + 1)) * r * 0.82;
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.75;
        ell(px, py, 1.9, 1.6, PNK, cl(0.14 - (px - x + py - y) / r * 0.16, -0.2, 0.3));
      }
      for (let i = 0; i < r * 1.4; i++) {
        const px = x + (hash(i, s + 2) - 0.6) * r * 1.4, py = y + (hash(i, s + 3) - 0.6) * r;
        dot(px, py, PET[i % 3 === 0 ? 3 : 0], 2);
        dot(px + 0.5, py + 0.3, PNK.r[7], 1);
      }
    }, PNK.r[2]);
  };
  bloom(9, 15, 9, 11); bloom(20, 12, 7, 21); bloom(8, 26, 8, 31); bloom(20, 24, 7, 41); bloom(27, 17, 5, 91);
  bloom(63, 15, 10, 51); bloom(51, 12, 6, 61); bloom(63, 28, 8, 71); bloom(52, 22, 7, 81);
}, 0);

function scene(f, t) {
  put(bg);
  clip(5, 8, 66, 63);
  for (let i = 0; i < 16; i++) {
    const x = 16 + hash(i, 2) * 40 + 2 * Math.sin(TAU * t + i), y = 41 + hash(i, 3) * 22;
    line(x, y, x + 3, y, i % 3 ? WAT.r[25] : WAT.r[31], 1);
  }
  for (let i = 0; i < 18; i++) {
    const p = wrap(hash(i, 5) + t);
    const x = 12 + hash(i, 6) * 46 + 4 * Math.sin(TAU * (t + hash(i))), y = 14 + p * 34;
    const flip = (f + i * 3) % 8 < 4;
    dot(x, y, PET[1], 3); dot(x + 1, y + (flip ? 0.4 : -0.4), PET[0], 2);
    dot(x - 0.3, y + (flip ? 1 : -0.6), PET[2], 1);
  }
  for (let i = 0; i < 16; i++) {
    const p = wrap(hash(i, 8) + t);
    const y = 45 + p * 20, x = 36 + (hash(i, 9) - 0.5) * (14 + p * 30) + Math.sin(TAU * t + i) * 1.5;
    line(x, y, x + 1.2, y, PET[1], 2); dot(x + 1.3, y - 0.2, PET[0], 2);
    line(x - 0.6, y + 1, x + 1.6, y + 1, WAT.r[9], 1);
  }
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return cherry_blossom_river_hi;
},
function(){
const milkyway_mountain_hut_hi = (() => {
// 天の川と山小屋　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
function rect(x, y, w, h, c) {
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
    lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? (typeof c === "function" ? c(lx, ly, X, Y) : c) : 0);
}
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 面取りした角丸の板
function box(x, y, w, h, m, r = 1, bias = 0, b = 1.1) {
  const cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
    const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
    const qx = ax > 0 ? ax : 0, qy = ay > 0 ? ay : 0, q = Math.hypot(qx, qy);
    const d = q + Math.min(Math.max(ax, ay), 0) - r;
    if (d > 0) return 0;
    let v = 0.56 - (lx - cx) / w * 0.16 - (ly - cy) / h * 0.2 + bias;
    if (d > -b) {
      let nx, ny;
      if (q > 0) { nx = qx / q * Math.sign(lx - cx); ny = qy / q * Math.sign(ly - cy); }
      else if (ax > ay) { nx = Math.sign(lx - cx); ny = 0; }
      else { nx = 0; ny = Math.sign(ly - cy); }
      v -= nx * 0.24 + ny * 0.32;
    }
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function star(x, y, r, c = hex("#fff3a8"), c2 = hex("#ffd447")) {
  const X = Math.round((x + 2.5) * Z), Y = Math.round((y + 2.5) * Z), R = Math.round(r * Z) + 1, w = hex("#ffffff");
  for (let k = 1; k <= R; k++) {
    const col = k > R * 0.6 ? c2 : c;
    set(X - k, Y, col); set(X + k, Y, col); set(X, Y - k, col); set(X, Y + k, col);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, i && j ? c : w);
}
function wrap(v) { return v - Math.floor(v); }
function clip(x0, y0, x1, y1) {
  CL = [Math.round((x0 + 2) * Z), Math.round((y0 + 2) * Z), Math.round((x1 + 3) * Z) - 1, Math.round((y1 + 3) * Z) - 1];
}

const NAV = mat("0a0c24 0e1030 181c48 262d68 39468c 4a5aa0", "gloss");
const WAY = mat("181c48 2c2a62 4c4a94 6a68b8 a7a4e4 e0d8fc fff6ff", "gloss");
const MT = mat("0a0a18 0e0e22 14142c 242650 39468c", "stone");
const MT2 = mat("05050e 0a0a18 111126 1c2040", "stone");
const WOD = mat("1c0c0a 4a2418 754024 a26030 cb8a47", "wood");
const RED = mat("2a0610 5e1022 94192c cc2a34 ee4b41", "");
const GLD = mat("7a4a10 eaaa22 ffd447 ffe97c fff8d0", "gloss");
const STN = mat("333749 525a70 7b859c a9b3c6", "stone");
const K = hex("#251728"), BK = hex("#05050c"), PINE = hex("#10222a"), PINE2 = hex("#1c3a40");
const C = ["#ffffff", "#dfe8ff", "#8ea4e0", "#ffe9b0", "#6070b4"].map(hex);

const bg = spr(() => {
  box(4, 7, 64, 58, mat("251728 251728"), 1.5);
  clip(5, 8, 66, 63);
  rect(4, 7, 65, 58, (lx, ly, X, Y) => {
    const d = (ly - (50 - lx * 0.62)) * 0.85 + 2.5 * Math.sin(lx * 0.23) + (vn(lx * 0.35, ly * 0.35) - 0.5) * 7;
    const base = (ly - 7) / 50 * 0.75;
    const glow = Math.max(0, 1 - Math.abs(d) / 11);
    if (glow <= 0) return pick(NAV, base, X, Y);
    let v = glow * glow * 0.95 + (vn(lx * 0.8, ly * 0.8) - 0.5) * 0.45 * glow;
    if (Math.abs(d - 0.8) < 2 && vn(lx * 0.5 + 9, ly * 0.5) > 0.52) v -= 0.3;
    if (v < 0.17) return pick(NAV, base + v * 0.6, X, Y);
    if (hash(X, Y + 71) < glow * 0.035) return C[0];
    return pick(WAY, v, X, Y);
  });
  for (let i = 0; i < 160; i++) dot(6 + hash(i, 31) * 60, 9 + hash(i, 32) * 38, i % 4 ? C[4] : C[2], 1);
  poly([[4, 50], [13, 40], [20, 45], [31, 34], [39, 43], [46, 39], [55, 46], [62, 38], [69, 43], [69, 66], [4, 66]], MT, (lx, ly) => {
    const ridge = Math.sin((lx + ly * 0.8) * 0.7 + vn(lx * 0.2, ly * 0.2) * 5);
    return 0.46 - (ly - 34) / 50 + (ridge > 0.6 ? 0.13 : 0);
  }, 0.6);
  for (const [a, b, c, d] of [[13, 40, 20, 45], [31, 34, 24, 40.5], [31, 34, 39, 43], [62, 38, 57, 44], [46, 39, 55, 46]]) line(a, b, c, d, NAV.r[29], 1);
  poly([[4, 55], [22, 51], [42, 55], [69, 50], [69, 66], [4, 66]], MT2, 0.4);
  for (const [tx, ty, h] of [[9, 62, 14], [15, 63, 10], [62, 61, 13], [56, 63, 9], [19, 64, 6], [66, 64, 8]]) {
    rect(tx, ty - 1, 1, 2, PINE);
    for (let j = 0; j < h; j += 0.45) {
      const w = (j * 0.22 + (j % 3.2) * 0.55);
      line(tx - w, ty - h + j, tx + w, ty - h + j, PINE, 1);
      line(tx - w, ty - h + j, tx - w * 0.35, ty - h + j - 0.3, PINE2, 1);
    }
  }
  part(() => {
    box(25, 49, 22, 13, WOD, 0.6, -0.08);
    for (let y = 51.6; y < 61; y += 2.6) { rect(25, y, 22, 0.5, WOD.r[3]); rect(25, y + 0.5, 22, 0.4, WOD.r[18]); }
    for (const x of [25, 46]) for (let y = 50.5; y < 61; y += 2.6) ell(x, y, 1.2, 1.1, WOD, 0.05);
    box(42, 42.5, 4, 7, STN, 0.4, -0.1);
    for (let y = 44; y < 48; y += 1.6) line(42, y, 45, y, STN.r[5], 1);
    box(41.5, 42, 5, 1.5, STN, 0.3, 0.1);
  });
  part(() => {
    poly([[20.5, 50.5], [36, 39.6], [51.5, 50.5]], RED, (lx, ly) => (lx < 36 ? 0.56 : 0.34) + (((ly * 0.62) % 1) < 0.25 ? -0.2 : 0) + (((lx * 0.7 + Math.floor(ly * 0.62) * 0.5) % 1) < 0.14 ? -0.13 : 0));
    cap(22, 49.5, 36, 39.9, 0.65, 0.65, RED, 0.15);
    cap(36, 39.9, 50, 49.5, 0.65, 0.65, RED, -0.1);
  }, BK);
  rect(27, 62, 10, 1, hex("#8a6420")); rect(29, 63, 6, 1, hex("#5c4418")); rect(38, 62, 7, 1, hex("#8a6420"));
}, 0);

function scene(f, t) {
  put(bg);
  clip(5, 8, 66, 63);
  for (let i = 0; i < 46; i++) {
    const x = 6 + hash(i, 1) * 60, y = 9 + hash(i, 2) * 34;
    const tw = wrap(t * 2 + hash(i, 3));
    if (i < 9) { if (tw < 0.5) star(x, y, tw < 0.25 ? 1.8 : 1, C[1], C[2]); else dot(x, y, C[0], 2); }
    else dot(x, y, tw < 0.7 ? (i % 3 ? C[1] : C[3]) : C[4], i % 5 ? 1 : 2);
  }
  if (f >= 14 && f < 28) {
    const p = (f - 14) / 13;
    const x = 14 + p * 40, y = 10 + p * 17;
    const len = 13 * Math.sin(Math.PI * cl(p * 0.9 + 0.05));
    line(x - len, y - len * 0.42, x, y, C[4], 1);
    line(x - len * 0.65, y - len * 0.273, x, y, C[2], 2);
    line(x - len * 0.3, y - len * 0.126, x, y, C[0], 2);
    star(x, y, 1.2);
  }
  const fl = f % 10 < 2 ? 0.45 : 0.62;
  part(() => {
    rect(28, 52, 7, 6, (lx, ly, X, Y) => pick(GLD, fl + 0.3 - Math.hypot(lx - 31, ly - 54.5) * 0.09, X, Y));
    rect(31, 52, 0.8, 6, WOD.r[5]); rect(28, 54.6, 7, 0.8, WOD.r[5]);
  }, WOD.r[4]);
  part(() => {
    box(39, 53, 5, 9.5, WOD, 0.5, 0.05);
    rect(40, 54, 3, 3, (lx, ly, X, Y) => pick(GLD, fl + 0.25 - (ly - 54) * 0.06, X, Y));
    ell(42.4, 58.6, 0.7, 0.7, GLD.r[28]);
  }, WOD.r[3]);
  for (let k = 0; k < 3; k++) {
    const p = wrap(t * 2 + k / 3);
    part(() => ell(44 + p * 6, 41 - p * 9, 1 + p * 1.4, 1 + p, STN, p < 0.6 ? 0.2 : -0.05), 0);
  }
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return milkyway_mountain_hut_hi;
},
function(){
const autumn_railway_gorge_hi = (() => {
// 紅葉渓谷の鉄橋　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
function rect(x, y, w, h, c) {
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) =>
    lx >= x - 0.5 && lx < x + w - 0.5 && ly >= y - 0.5 && ly < y + h - 0.5 ? (typeof c === "function" ? c(lx, ly, X, Y) : c) : 0);
}
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 面取りした角丸の板
function box(x, y, w, h, m, r = 1, bias = 0, b = 1.1) {
  const cx = x - 0.5 + w / 2, cy = y - 0.5 + h / 2, hw = w / 2 - r, hh = h / 2 - r;
  area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, X, Y) => {
    const ax = Math.abs(lx - cx) - hw, ay = Math.abs(ly - cy) - hh;
    const qx = ax > 0 ? ax : 0, qy = ay > 0 ? ay : 0, q = Math.hypot(qx, qy);
    const d = q + Math.min(Math.max(ax, ay), 0) - r;
    if (d > 0) return 0;
    let v = 0.56 - (lx - cx) / w * 0.16 - (ly - cy) / h * 0.2 + bias;
    if (d > -b) {
      let nx, ny;
      if (q > 0) { nx = qx / q * Math.sign(lx - cx); ny = qy / q * Math.sign(ly - cy); }
      else if (ax > ay) { nx = Math.sign(lx - cx); ny = 0; }
      else { nx = 0; ny = Math.sign(ly - cy); }
      v -= nx * 0.24 + ny * 0.32;
    }
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function wrap(v) { return v - Math.floor(v); }
function clip(x0, y0, x1, y1) {
  CL = [Math.round((x0 + 2) * Z), Math.round((y0 + 2) * Z), Math.round((x1 + 3) * Z) - 1, Math.round((y1 + 3) * Z) - 1];
}

const SKY = mat("2f73cc 51a5ea 7cc4f4 a8dcff d8f0ff fff4e4", "gloss");
const CLD = mat("a8c8ec d8f0ff ffffff", "");
const MTN = mat("5c4c84 74609a 8c7ab0 a694c4 c8b8dc", "stone");
const LEAF = ["5e1022 94192c cc2a34 ee4b41 ff8a6a", "7c2e14 b74a18 ea701c ff9a30 ffc766", "7a4a10 b97a17 eaaa22 ffd447 fff3a8", "3e0814 6c1420 b02424 e0582c ffa040"].map(s => mat(s, "leaf"));
const SOIL = mat("4a2418 7c2e14 b74a18 ea701c", "leaf");
const WAT = mat("172a5c 23489a 2f73cc 51a5ea a8dcff ffffff", "gloss");
const RED = mat("3e0814 5e1022 94192c cc2a34 ee4b41 ff8a6a", "brush");
const ROK = mat("333749 5c4c5c 8a7078 b8a0a0", "stone");
const TEA = mat("0f3b4a 15636b 1f918c 45bdaa a8ead0");
const GRN = mat("173f2c 22673a 369447 62bd50 aee372");
const BODY = mat("8a5c3c dfb47c f4d6a0 fff0cc ffffff");
const K = hex("#251728");
const LC = ["#cc2a34", "#ea701c", "#ff9a30", "#ee4b41", "#eaaa22", "#94192c"].map(hex);
const HI = hex("#ffd447");

const bg = spr(() => {
  box(4, 7, 64, 58, mat("251728 251728"), 1.5);
  clip(5, 8, 66, 63);
  rect(4, 7, 65, 40, (lx, ly, X, Y) => pick(SKY, (ly - 7) / 30, X, Y));
  for (const [x, y, rx, ry] of [[46, 14, 8, 3], [51, 16, 7, 2.5], [40, 16, 6, 2], [46, 12, 4, 3]]) ell(x, y, rx, ry, CLD, 0.3);
  poly([[14, 40], [30, 22], [38, 28], [46, 21], [60, 40]], MTN, (lx, ly) => 0.62 - (ly - 21) / 60 + (Math.sin(lx * 0.9 - ly * 0.7 + vn(lx * 0.3, ly * 0.3) * 4) > 0.5 ? 0.14 : -0.04), 0.7);
  const hill = (pts, seed, x0, x1, bias) => {
    poly(pts, SOIL, 0.5 + bias);
    const inside = (x, y) => {
      let ins = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const p = pts[a], q = pts[b];
        if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) ins = !ins;
      }
      return ins;
    };
    for (let i = 0; i < 150; i++) {
      const x = x0 + hash(i, seed) * (x1 - x0), y = 16 + (i / 150) * 50 + hash(i, seed + 1) * 2;
      if (!inside(x, y)) continue;
      const m = LEAF[Math.floor(hash(i, seed + 2) * 4)];
      part(() => {
        ell(x, y, 2.6, 2.3, m, bias);
        ell(x - 0.8, y - 0.8, 1.3, 1.1, m, bias + 0.18);
      }, m.r[2]);
    }
    for (let i = 0; i < 5; i++) {
      const x = x0 + 3 + hash(i, seed + 8) * (x1 - x0 - 6), y = 30 + i * 7;
      if (!inside(x, y)) continue;
      part(() => poly([[x - 2.4, y + 2], [x, y - 4], [x + 2.4, y + 2]], GRN, 0.35, 0.8));
    }
  };
  hill([[4, 17], [12, 20], [22, 33], [27, 46], [30, 66], [4, 66]], 3, 4, 28, 0.05);
  hill([[69, 19], [60, 23], [51, 34], [46, 48], [42, 66], [69, 66]], 11, 44, 68, -0.1);
  part(() => {
    poly([[33, 44], [39, 44], [42, 54], [50, 66], [22, 66], [31, 54]], WAT, (lx, ly) => 0.62 - (ly - 44) / 60 + (vn(lx * 0.3, ly * 1.1) - 0.5) * 0.4, 0.5);
  }, ROK.r[8]);
  for (let i = 0; i < 16; i++) {
    const y = 50 + hash(i, 41) * 14, s = i % 2 ? 1 : -1;
    ell(36 + s * (4 + (y - 44) * 0.56), y, 1.8, 1.3, ROK);
  }
  part(() => {
    for (const x of [22, 48]) {
      cap(x, 45, x - 3, 61, 0.9, 1.2, RED);
      cap(x + 2, 45, x + 5, 61, 0.9, 1.2, RED, -0.1);
      cap(x - 1, 53, x + 3, 53, 0.55, 0.55, RED);
      line(x, 45, x + 3, 53, RED.r[12], 1); line(x + 2, 45, x - 1, 53, RED.r[12], 1);
      box(x - 5, 60.5, 4, 2, ROK, 0.4); box(x + 3.5, 60.5, 4, 2, ROK, 0.4);
    }
    for (let x = 4; x < 68; x += 8) { cap(x, 40, x + 4, 44.8, 0.55, 0.55, RED, 0.05); cap(x + 4, 44.8, x + 8, 40, 0.55, 0.55, RED, -0.05); line(x, 40, x, 45, RED.r[14], 1); }
    box(3, 37, 67, 3.2, RED, 0.3, 0.08);
    for (let x = 6; x < 68; x += 4) dot(x, 38.6, RED.r[5], 1);
    rect(4, 44.6, 65, 1.2, RED.r[10]);
  }, RED.r[2]);
}, 0);

const cars = [[0, TEA], [17, GRN]].map(([ox, m]) => spr(() => {
  const x = 20 + ox;
  box(x, 28.5, 15, 8, BODY, 1.5, 0.08);
  rect(x, 33, 15, 2.6, (lx, ly, X, Y) => pick(m, ly < 33.2 ? 0.8 : 0.5 - (lx - x) * 0.012, X, Y));
  box(x, 27, 15, 2.4, m, 1.2, 0.12);
  for (let k = 1.6; k < 13; k += 3.2) {
    box(x + k, 29.6, 2.5, 3, mat("172a5c 23489a 51a5ea a8dcff"), 0.4, -0.05, 0.5);
    line(x + k, 31, x + k + 0.8, 29.8, hex("#ffffff"), 1);
  }
  ell(x + 3, 36.6, 1.5, 1.1, K); ell(x + 11.5, 36.6, 1.5, 1.1, K);
  if (ox) dot(x + 14, 34, HI, 3);
}));

function scene(f, t) {
  put(bg);
  clip(5, 8, 66, 63);
  for (let i = 0; i < 9; i++) {
    const p = wrap(t + i / 9);
    const y = 45 + p * 19, x = 36 + (hash(i, 4) - 0.5) * (3 + p * 14);
    line(x - 1.2, y, x + 1.2, y, WAT.r[31], 1); line(x - 0.4, y + 0.8, x + 2, y + 0.8, WAT.r[24], 1);
  }
  const tx = -36 + t * 112;
  cars.forEach(c => put(c, tx - 20));
  line(tx + 15, 33.5, tx + 17, 33.5, K, 2);
  for (let i = 0; i < 16; i++) {
    const p = wrap(hash(i, 14) + t);
    const x = 9 + hash(i, 15) * 52 + 3 * Math.sin(TAU * (p * 2 + hash(i))), y = 9 + p * 56;
    const col = LC[i % 5], flip = (f + i) % 8 < 4;
    dot(x, y, col, 3);
    dot(x + 1, y + (flip ? 0.5 : -0.5), col, 2);
    dot(x - 0.6, y + (flip ? -0.3 : 0.6), HI, 1);
    line(x, y, x - 0.8, y + 1.3, LC[5], 1);
  }
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return autumn_railway_gorge_hi;
},
function(){
const giant_branch_bridge_hi = (() => {
// 大樹の枝の橋　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}

const GRN = mat("0f2a20 173f2c 22673a 369447 62bd50 aee372 e8ffb0");
const DGN = mat("081a14 0f2a20 173f2c 22673a 369447");
const AUT = mat("22673a 369447 eaaa22 ffd447 fff3a8");
const MOS = mat("173f2c 22673a 369447 62bd50 aee372", "leaf");
const WOD = mat("22100c 4a2418 754024 a26030 cb8a47 efbb72", "wood");
const TRK = mat("22100c 4a2418 754024 a26030 cb8a47", "woodv");
const TAN = mat("8a5c3c bb8a58 dfb47c f4d6a0");
const GRY = mat("262a3c 333749 525a70 7b859c a9b3c6 dbe2ee", "stone");

// 中心(x,y)、角度aの葉
function leaf(x, y, a, m) {
  const c = Math.cos(a), s = Math.sin(a);
  part(() => {
    area(x - 4, y - 4, x + 4, y + 4, (lx, ly, X, Y) => {
      const u = (lx - x) * c + (ly - y) * s, v = -(lx - x) * s + (ly - y) * c;
      const h = 1.9 * (1 - (u / 3.5) ** 2) * (u < 0 ? 1.05 : 0.95);
      if (Math.abs(u) > 3.5 || Math.abs(v) > h) return 0;
      let w = v < 0 ? 0.68 : 0.44;
      if (Math.abs(v) < 0.24) w = 0.9;
      else if (Math.abs(((u - Math.abs(v) * 0.9 + 9) % 1.5) - 0.75) < 0.14) w -= 0.16;
      return pick(m, w - u * 0.03, X, Y);
    });
    line(x - c * 4.3, y - s * 4.3, x - c * 3, y - s * 3, m.r[10], 1);
  }, m.r[1]);
}
const trunk = spr(() => {
  poly([[6, 12], [15, 14], [16, 58], [20, 66], [4, 66], [6, 55]], TRK, (lx, ly) => 0.66 - (lx - 6) / 22 + (Math.sin(lx * 2.4 + vn(lx * 0.5, ly * 0.18) * 5) > 0.55 ? -0.24 : 0), 1.2);
  line(9, 16, 9, 34, TRK.r[3], 1); line(12, 48, 11, 62, TRK.r[3], 1); line(7.5, 20, 7.5, 50, TRK.r[27], 1);
  ell(11, 44, 1.8, 2.6, TRK.r[4]); ell(11.4, 44.3, 0.9, 1.6, TRK.r[0]);
});
const rock = spr(() => {
  poly([[57, 38], [67, 37], [66, 66], [54, 66], [58, 52]], GRY, (lx) => lx < 60 ? 0.68 : lx > 63 ? 0.3 : 0.5, 1.2);
  poly([[60, 44], [66, 50], [63, 56]], GRY, 0.4, 0.8);
  line(60, 46, 64, 54, GRY.r[5], 1); line(58, 60, 62, 58, GRY.r[5], 1); line(62, 58, 63, 65, GRY.r[6], 1);
});
const twigs = spr(() => { cap(20, 33, 18, 20, 1.5, 0.8, TRK); cap(52, 31, 56, 21, 1.3, 0.7, TRK); });
const limb = spr(() => {
  area(7.5, 25, 66.5, 52, (lx, ly, X, Y) => {
    if (lx < 7.8 || lx > 66.5) return 0;
    const k = Math.sin(cl((lx - 8) / 58) * Math.PI);
    const top = 31 + 2 * k + 0.8 * Math.sin(lx * 0.45), bot = 45 + 2.5 * k - (lx - 8) / 16 + Math.sin(lx * 0.3);
    if (ly < top || ly > bot) return 0;
    const v = (ly - top) / (bot - top);
    let w = lt(0, v * 1.9 - 0.95, Math.sqrt(1 - (v * 1.9 - 0.95) ** 2));
    const g = Math.sin(v * 17 + vn(lx * 0.11, v * 3) * 9);
    if (g > 0.62) w -= 0.2; else if (g < -0.85) w += 0.1;
    if (v > 0.9) w += 0.08;
    return pick(WOD, w, X, Y);
  });
  ell(31, 41, 4.2, 3, WOD.r[5]); ell(31, 41, 3, 2, WOD, 0.12); ell(31, 41.2, 1.6, 1.1, WOD.r[2]);
});
const cut = spr(() => {
  ell(66, 37.5, 2.8, 6.3, WOD, -0.1);
  ell(66, 37.5, 2.2, 5.4, TAN, 0.12);
  area(64, 33, 68, 43, (lx, ly) => {
    const d = Math.hypot((lx - 66) / 2.2, (ly - 37.5) / 5.4);
    return d < 0.9 && Math.abs((d * 3.6) % 1 - 0.5) < 0.14 ? TAN.r[6] : 0;
  });
});
const moss = spr(() => {
  for (const [x, y, r] of [[15, 31, 5], [22, 33, 3.5], [40, 33, 4.5], [46, 34, 3], [59, 32, 3.5]]) {
    ell(x, y, r, 2.4, MOS, 0.02);
    for (let i = 0; i < r * 2; i++) {
      const px = x - r + hash(i, x) * r * 2, py = y + 0.5 + hash(i, x + 1) * 1.6;
      line(px, py, px, py + 0.8 + hash(i, x + 2) * 1.6, MOS.r[10 + (i % 3) * 6], 2);
    }
  }
}, MOS.r[2]);

function scene(f, t) {
  const sw = Math.sin(TAU * t);
  put(trunk); put(rock);
  [[18, 16, -0.6], [23, 19, 0.4], [50, 21, -2.4], [55, 18, -1.2], [60, 24, 0.2]].forEach(([x, y, a]) => leaf(x, y + sw * (x % 2 ? 0.6 : -0.6), a, DGN));
  put(twigs); put(limb); put(cut); put(moss);
  for (const [x, y, len, ph] of [[19, 44, 17, 0], [27, 46, 10, 1.7], [42, 46, 19, 3.1], [51, 45, 12, 4.5]]) {
    const off = k => Math.sin(TAU * t + ph) * 3 * (k / len) * (k / len) + Math.sin(k * 0.55) * 0.8;
    part(() => {
      for (let k = 0; k < len; k++) cap(x + off(k), y + k, x + off(k + 1), y + k + 1, 0.7, 0.7, GRN, 0);
    }, GRN.r[1]);
    for (let k = 3; k < len; k += 4) dot(x + off(k) - 1, y + k, GRN.r[24], 2);
    for (let k = 6; k <= len; k += 8) leaf(x + off(k) + (k % 4 ? 3 : -2), y + k, k % 4 ? 0.5 : 2.6, GRN);
    leaf(x + off(len), y + len + 2, 1.5, GRN);
  }
  for (const [x, y, a] of [[18, 20, -2.6], [13, 13, -1.8], [8, 12, 3.0], [10, 19, 2.6], [16, 10, -0.8], [57, 19, -0.3], [53, 26, 2.8], [35, 30, -1.2], [38, 31, -0.3]]) leaf(x + sw * (y % 3 - 1) * 0.6, y, a + sw * 0.15, GRN);
  const lx = 34 + 6 * Math.sin(TAU * t * 2), ly = 14 + t * 50;
  if (ly < 63) leaf(lx, ly, Math.sin(TAU * t * 2) * 1.2 + 0.4, t > 0.5 ? AUT : GRN);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return giant_branch_bridge_hi;
},
function(){
const tombolo_sandbar_hi = (() => {
// 潮の引いた砂の道　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 太さの変わる丸棒
function cap(x0, y0, x1, y1, r0, r1, m, bias = 0) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2), R = Math.max(r0, r1);
  area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, X, Y) => {
    const t = cl(((lx - x0) * dx + (ly - y0) * dy) / L2);
    const ex = lx - x0 - t * dx, ey = ly - y0 - t * dy, r = r0 + (r1 - r0) * t, d2 = ex * ex + ey * ey;
    if (d2 > r * r) return 0;
    if (typeof m === "number") return m;
    return pick(m, lt(ex / r, ey / r, Math.sqrt(1 - d2 / (r * r))) + bias, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function star(x, y, r, c = hex("#fff3a8"), c2 = hex("#ffd447")) {
  const X = Math.round((x + 2.5) * Z), Y = Math.round((y + 2.5) * Z), R = Math.round(r * Z) + 1, w = hex("#ffffff");
  for (let k = 1; k <= R; k++) {
    const col = k > R * 0.6 ? c2 : c;
    set(X - k, Y, col); set(X + k, Y, col); set(X, Y - k, col); set(X, Y + k, col);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, i && j ? c : w);
}
function wrap(v) { return v - Math.floor(v); }

const SEA = mat("08202c 0f3b4a 15636b 1f918c 45bdaa a8ead0 eafff6", "gloss");
const SAND = mat("8a5c3c bb8a58 dfb47c f4d6a0 fff0cc fffbe8", "");
const GRN = mat("0f2a20 173f2c 22673a 369447 62bd50 aee372", "leaf");
const WOD = mat("2e140e 4a2418 754024 a26030", "woodv");
const GRY = mat("333749 525a70 7b859c a9b3c6 dbe2ee", "stone");
const W = hex("#ffffff"), FOAM = hex("#d8fff0");

const sea = spr(() => {
  ell(36, 45, 32, 21, SEA, -0.45);
  ell(36, 41, 32, 21, SEA, -0.12);
  area(4, 20, 68, 62, (lx, ly, X, Y) => {
    const n = (lx - 36) / 30.5, m = (ly - 41) / 19.6;
    if (n * n + m * m > 1) return 0;
    const wave = Math.sin(ly * 1.7 + vn(lx * 0.22, ly * 0.3) * 7);
    let v = 0.36 + (ly - 22) / 40 * 0.16 + (vn(lx * 0.14, ly * 0.22) - 0.5) * 0.22 + (wave > 0.86 ? 0.13 : 0);
    if (n * n + m * m > 0.85) v += 0.1;
    return pick(SEA, v, X, Y);
  });
});
const sand = y => { const u = (y - 26) / 36; return [36 + 7 * Math.sin(u * 4.2) * (1 - u * 0.4), 2.5 + 8 * u * u + 1.5 * (1 - u)]; };
const islet = spr(() => {
  ell(36, 25, 16, 6, SAND, -0.08);
  ell(36, 24.4, 14, 4.8, SAND, 0.1);
  for (const [x, y, rx, ry] of [[36, 21, 13, 7], [31, 19, 7, 5], [43, 20, 6, 4]]) ell(x, y, rx, ry, GRN, -0.04);
  for (let i = 0; i < 40; i++) {
    const x = 25 + hash(i, 61) * 22, y = 17 + hash(i, 62) * 8;
    ell(x, y, 1.4, 1.1, GRN, hash(i, 63) * 0.34 - 0.14);
  }
});
const rock = spr(() => {
  poly([[44, 26], [46.5, 22.5], [50, 21], [53, 27]], GRY, lx => lx < 49.5 ? 0.66 : 0.34, 0.8);
  line(46, 24, 50, 21.5, GRY.r[29], 1); line(49.5, 22, 50.5, 26, GRY.r[7], 1);
});
const trunks = [[30, 13], [42, 15], [37, 9]].map(([x, y]) => spr(() => cap(x, y + 3, x, y + 9, 1.1, 1.3, WOD)));
const crowns = [[30, 13, 5.5], [42, 15, 4.5], [37, 9, 5]].map(([x, y, r], k) => spr(() => {
  ell(x, y, r, r * 0.75, GRN);
  ell(x - 2, y + 2, r * 0.6, r * 0.4, GRN, -0.08);
  for (let i = 0; i < r * 4; i++) {
    const a = hash(i, k + 70) * TAU, d = Math.sqrt(hash(i, k + 80)) * 0.85;
    const px = x + Math.cos(a) * d * r, py = y + Math.sin(a) * d * r * 0.72;
    ell(px, py, 1.1, 0.85, GRN, cl(0.12 - (px - x + py - y) / r * 0.2, -0.24, 0.3));
  }
}, GRN.r[1]));

function scene(f, t) {
  put(sea);
  const tide = Math.sin(TAU * t + 0.2);
  area(14, 25.5, 58, 61, (lx, ly, X, Y) => {
    const [cx, w] = sand(ly), hw = w - tide * 1.2, d = Math.abs(lx - cx);
    if (d > hw + 4.2) return 0;
    const edge = (vn(lx * 0.6, ly * 0.6) - 0.5) * 1.1;
    if (d > hw + 2.2 + edge) return pick(SEA, 0.52, X, Y);
    if (d > hw + 0.6 + edge) return pick(SEA, 0.7, X, Y);
    if (d > hw + edge) return FOAM;
    let v = 0.72 - (lx - cx) / hw * 0.1 + (Math.sin(ly * 2.3 + vn(lx * 0.3, ly * 0.2) * 5) > 0.7 ? -0.1 : 0);
    if (d > hw - 1 + edge) v -= 0.2;
    return pick(SAND, v, X, Y);
  });
  for (let i = 0; i < 40; i++) {
    const y = 29 + hash(i, 1) * 32, [cx, w] = sand(y);
    const x = cx + (hash(i, 2) - 0.5) * w * 1.3;
    dot(x, y, i % 3 ? SAND.r[9] : W, i % 4 ? 1 : 2);
  }
  for (let k = 0; k < 2; k++) {
    const p = wrap(t * 2 + k / 2);
    const dist = 13 * (1 - p) + 2;
    for (let y = 28; y <= 58; y += 0.45) {
      const [cx, w] = sand(y);
      if (Math.sin(y * 0.7 + k * 2) < -0.35) continue;
      for (const s of [-1, 1]) {
        const x = cx + s * (w + dist) + Math.sin(y * 0.9) * 0.8;
        if ((x - 36) ** 2 / 900 + (y - 41) ** 2 / 361 < 0.93) {
          dot(x, y, p > 0.6 ? W : SEA.r[27], p > 0.6 ? 2 : 1);
          dot(x + s * 0.9, y + 0.3, SEA.r[9], 1);
        }
      }
    }
  }
  for (let i = 0; i < 5; i++) {
    const y = 34 + i * 6, [cx] = sand(y);
    const p = wrap(t * 2 + hash(i, 5));
    if (p < 0.35) star(cx + (i % 2 ? 2 : -2), y, p < 0.18 ? 1.8 : 1, W, hex("#fff3a8"));
  }
  put(islet); put(rock);
  const sway = Math.sin(TAU * t) * 0.9;
  crowns.forEach((c, i) => { put(trunks[i]); put(c, sway); });
  const gx = 9 + 3 * Math.sin(TAU * t), wing = f % 12 < 6 ? 2 : 0;
  part(() => {
    cap(gx - 3.4, 14 - wing, gx - 1.4, 13.4 - wing * 0.5, 0.3, 0.55, GRY, 0.25);
    cap(gx - 1.4, 13.4 - wing * 0.5, gx, 14, 0.55, 0.8, GRY, 0.3);
    cap(gx, 14, gx + 1.4, 13.4 - wing * 0.5, 0.8, 0.55, GRY, 0.3);
    cap(gx + 1.4, 13.4 - wing * 0.5, gx + 3.4, 14 - wing, 0.55, 0.3, GRY, 0.25);
  });
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return tombolo_sandbar_hi;
},
function(){
const caldera_lake_hi = (() => {
// カルデラ湖　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function wrap(v) { return v - Math.floor(v); }

const GRN = mat("0f2a20 173f2c 22673a 369447 62bd50 aee372", "leaf");
const ROK = mat("2e140e 4a2418 754024 8a5c3c bb8a58 dfb47c", "stone");
const SAND = mat("8a5c3c bb8a58 dfb47c f4d6a0 fff0cc", "stone");
const BLU = mat("0c1438 172a5c 23489a 2f73cc 51a5ea a8dcff", "gloss");
const CLD = mat("9a93ac c4bfd2 e4e0ea f7f4f4 ffffff", "");
const W = hex("#ffffff");

const land = spr(() => {
  part(() => {
    poly([[4, 46], [8, 33], [15, 25], [21, 27], [28, 18], [36, 23], [44, 16], [52, 25], [58, 23], [64, 32], [68, 46], [63, 58], [50, 64], [22, 64], [9, 58]], GRN, (lx, ly) => {
      const r = Math.sin(lx * 0.55 + ly * 0.12) + Math.sin(lx * 0.21 - ly * 0.3);
      return 0.45 + r * 0.14 - (lx - 36) / 200;
    }, 1.2);
  });
  part(() => {
    poly([[9, 40], [13, 31], [20, 32], [28, 23], [35, 28], [44, 21], [51, 30], [59, 28], [63, 40], [56, 48], [36, 52], [16, 48]], ROK, (lx, ly) => {
      const s = Math.sin(lx * 1.25 + Math.sin(ly * 0.4) * 2 + vn(lx * 0.4, ly * 0.2) * 4);
      return 0.46 + (s > 0.5 ? 0.18 : s < -0.6 ? -0.2 : 0) - (ly - 34) / 90 + (Math.abs((ly + vn(lx * 0.3, 3) * 5) % 6 - 3) < 0.3 ? -0.16 : 0);
    }, 1);
    for (const [a, b, c, d] of [[28, 23, 30, 36], [44, 21, 42, 35], [13, 31, 17, 39]]) { line(a, b, c, d, ROK.r[27], 1); line(a + 0.6, b, c + 0.6, d, ROK.r[6], 1); }
  }, ROK.r[3]);
  for (const [a, b, c, d] of [[8, 33, 15, 25], [21, 27, 28, 18], [36, 23, 44, 16], [52, 25, 58, 23]]) line(a, b, c, d, GRN.r[29], 2);
  for (let i = 0; i < 34; i++) {
    const x = 9 + hash(i, 5) * 54, y = 47 + hash(i, 6) * 14;
    if (((x - 36) / 27) ** 2 + ((y - 43) / 13.5) ** 2 > 1) ell(x, y, 1.6, 1.3, GRN, hash(i, 7) * 0.3 - 0.1);
  }
}, 0);
const rim = spr(() => ell(36, 43, 25.4, 11.9, SAND, -0.25), ROK.r[4]);
const trees = [];
for (let i = 0; i < 13; i++) {
  const x = 12 + i * 4, y = 57 + Math.sin(i * 1.9) * 2 - Math.abs(i - 6) * 0.7;
  trees.push(spr(() => {
    for (let k = 0; k < 3; k++) {
      const top = y - 3.4 + k * 2, w = 2 + k * 0.7;
      poly([[x - w, top + 3.2], [x, top], [x + w, top + 3.2]], GRN, lx => lx < x ? 0.56 : 0.26, 0.6);
    }
  }, GRN.r[1]));
}
const isle = spr(() => {
  ell(43, 45, 7, 2.6, SAND);
  poly([[38, 45], [43, 38], [49, 45]], GRN, lx => lx < 43 ? 0.66 : 0.3, 0.8);
  for (let i = 0; i < 8; i++) ell(40.5 + hash(i, 9) * 5, 42.5 + hash(i, 10) * 2, 0.9, 0.8, GRN, 0.1);
}, BLU.r[2]);

function scene(f, t) {
  put(land); put(rim);
  const sx = -4 + t * 80;
  area(11, 33, 61, 53, (lx, ly, X, Y) => {
    const d = ((lx - 36) / 23.6) ** 2 + ((ly - 43.6) / 10.2) ** 2;
    if (d > 1) return 0;
    let v = 0.44 + (ly - 34) / 20 * 0.18 - (d > 0.82 ? 0.16 : 0) + (vn(lx * 0.25, ly * 1.2) - 0.5) * 0.14;
    if (((lx - 30) / 11) ** 2 + ((ly - 40) / 2.8) ** 2 < 1) v += 0.14;
    for (const o of [0, 80]) {
      if (Math.min(Math.hypot((lx - sx + o) / 9, (ly - 42) / 4), Math.hypot((lx - sx - 8 + o) / 7, (ly - 45) / 4)) < 1) { v -= 0.26; break; }
    }
    return pick(BLU, v, X, Y);
  });
  for (let i = 0; i < 9; i++) {
    const x = 17 + hash(i, 1) * 36, y = 38 + hash(i, 2) * 12;
    if (wrap(t * 2 + hash(i, 3)) < 0.5) line(x, y, x + 3, y, BLU.r[29], 1);
  }
  put(isle);
  line(38, 48, 48, 48, BLU.r[27], 1); line(40, 49.2, 45, 49.2, BLU.r[24], 1);
  trees.forEach(s => put(s));
  for (let k = 0; k < 4; k++) {
    const p = wrap(t + k / 4);
    const r = 3.2 * Math.sin(Math.PI * cl(p * 0.85 + 0.1));
    const x = 17 + 4 * Math.sin(p * 4) + p * 3, y = 37 - p * 27;
    part(() => { ell(x, y, r, r * 0.8, CLD, 0.15); ell(x + r * 0.4, y + r * 0.3, r * 0.55, r * 0.45, CLD, 0.05); }, CLD.r[3]);
  }
  const cx = 56 + 3 * Math.sin(TAU * t);
  part(() => { ell(cx, 11, 7, 3.5, CLD, 0.18); ell(cx - 4, 12, 5, 2.5, CLD, 0.12); ell(cx + 2, 9, 4, 3, CLD, 0.3); }, BLU.r[18]);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return caldera_lake_hi;
},
function(){
const lead_pencil_extender_hi = (() => {
// 鉛筆の補助軸　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
function star(x, y, r, c = hex("#fff3a8"), c2 = hex("#ffd447")) {
  const X = Math.round((x + 2.5) * Z), Y = Math.round((y + 2.5) * Z), R = Math.round(r * Z) + 1, w = hex("#ffffff");
  for (let k = 1; k <= R; k++) {
    const col = k > R * 0.6 ? c2 : c;
    set(X - k, Y, col); set(X + k, Y, col); set(X, Y - k, col); set(X, Y + k, col);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, i && j ? c : w);
}
function wrap(v) { return v - Math.floor(v); }
// 中心(cx,cy)を角度aで回した座標(u,v)の範囲を塗る
function uv(cx, cy, a, u0, u1, v0, v1, fn) {
  const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
  for (const u of [u0, u1]) for (const v of [v0, v1]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
  area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, X, Y) => {
    const dx = lx - cx, dy = ly - cy, u = dx * c + dy * s, v = -dx * s + dy * c;
    return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, X, Y, lx, ly);
  });
}

const SLV = mat("262a44 4a5272 7a86a8 aab8d4 d6e2f4 ffffff", "gloss");
const BLK = mat("0a080e 141019 231d2e 383148 534c68 9a94b8", "");
const GLD = mat("5a3408 7a4a10 b97a17 eaaa22 ffd447 fff3a8", "");
const TAN = mat("8a5c3c bb8a58 dfb47c f4d6a0 fff0cc", "wood");
const W = hex("#ffffff");

// 丸い軸の陰影。v は軸の直交方向、h は半径
function cyl(m, v, h, X, Y, bias = 0) {
  const n = cl(v / h, -1, 1);
  return pick(m, lt(0, n * 0.95, Math.sqrt(1 - n * n * 0.9)) + (Math.abs(n + 0.5) < 0.11 ? 0.2 : 0) + (n > 0.82 ? 0.14 : 0) + bias, X, Y);
}
function scene(f, t) {
  const a = -Math.PI / 4 + 0.05 * Math.sin(TAU * t);
  const roll = wrap(t * 2);
  const P = fn => part(fn);
  P(() => {
    uv(36, 36, a, -35, -31, -3.5, 3.5, (u, v, X, Y) => cyl(SLV, v, 3.5, X, Y));
    uv(36, 36, a, -31, 8, -5.5, 5.5, (u, v, X, Y) => cyl(SLV, v, 5.5, X, Y, u > 3 && Math.floor(u * 1.2) % 2 ? -0.22 : (Math.abs(u - 1) < 0.35 ? -0.3 : 0)));
  });
  P(() => uv(36, 36, a, -22, -3, -6.8, 6.8, (u, v, X, Y) => {
    const ang = Math.asin(cl(v / 6.8, -1, 1)) / Math.PI;
    const s = wrap(ang * 2.5 + roll + u * 0.11);
    return cyl(BLK, v, 6.8, X, Y, s < 0.12 ? 0.22 : s < 0.22 ? -0.2 : (X + Y) % 4 === 0 ? 0.07 : 0);
  }));
  P(() => {
    uv(36, 36, a, -25, -22, -6.6, 6.6, (u, v, X, Y) => cyl(SLV, v, 6.6, X, Y, u > -22.8 ? -0.2 : 0));
    uv(36, 36, a, -3, 0, -6.6, 6.6, (u, v, X, Y) => cyl(SLV, v, 6.6, X, Y, u < -2.2 ? -0.2 : 0));
  });
  P(() => uv(36, 36, a, 8.4, 23, -4.6, 4.6, (u, v, X, Y) => {
    const face = wrap((v + 4.6) / 9.2 + roll), g = wrap(face * 3);
    return cyl(GLD, v, 4.6, X, Y, g < 0.1 ? 0.22 : g < 0.2 ? -0.16 : face < 0.34 ? 0.05 : -0.05);
  }));
  P(() => uv(36, 36, a, 22, 36, -4.6, 4.6, (u, v, X, Y) => {
    const h = 4.6 * (36 - u) / 13;
    if (Math.abs(v) > h) return 0;
    const edge = 23 + Math.abs(Math.sin((v / 4.6 + roll * 2) * Math.PI * 1.5)) * 1.6;
    if (u < edge) return cyl(GLD, v, 4.6, X, Y);
    if (u > 31) return cyl(BLK, v, h + 0.3, X, Y, 0.2);
    return cyl(TAN, v, h, X, Y, 0.05);
  }));
  P(() => {
    uv(36, 36, a, -30, -8, -9, -7.2, (u, v, X, Y) => pick(SLV, v < -8.3 ? 0.9 : 0.55 - (u + 19) / 90, X, Y));
    uv(36, 36, a, -30, -27, -9, -5, (u, v, X, Y) => pick(SLV, 0.62 - (u + 28) * 0.12, X, Y));
    uv(36, 36, a, -11, -8, -9.6, -7, (u, v, X, Y) => (Math.hypot(u + 9.5, v + 8.3) < 1.3 ? pick(SLV, 0.85 - (v + 8.3) * 0.3, X, Y) : 0));
  });
  const gx = 36 + Math.cos(a) * 36, gy = 36 + Math.sin(a) * 36;
  const p = wrap(t * 2);
  if (p < 0.5) star(gx - 1, gy + 1, p < 0.12 ? 1 : p < 0.3 ? 4 : 2, W, SLV.r[24]);
  if (wrap(t * 2 + 0.5) < 0.3) star(24, 44, 2, W, SLV.r[26]);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return lead_pencil_extender_hi;
},
function(){
const ink_blotter_hi = (() => {
// インク吸取器　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
// 楕円。m が質感なら左上光源の球面陰影、数値なら単色
function ell(cx, cy, rx, ry, m, bias = 0) {
  area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, X, Y) => {
    const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    if (typeof m === "number") return m;
    let v = lt(nx, ny, Math.sqrt(1 - d)) + bias;
    if (d > 0.6 && nx + ny > 0.75) v += 0.1;
    return pick(m, v, X, Y);
  });
}
// 多角形。縁から b の幅を面取り陰影にする
function poly(p, m, v = 0.55, b = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ar = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[i], n = p[(i + 1) % p.length];
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    ar += q[0] * n[1] - n[0] * q[1];
  }
  const dir = ar > 0 ? 1 : -1;
  const E = p.map((q, i) => {
    const n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy) || 1;
    return [q[0], q[1], dx, dy, L * L, dy / L * dir, -dx / L * dir, n[1]];
  });
  area(x0, y0, x1, y1, (lx, ly, X, Y) => {
    let ins = false, best = 1e9, nx = 0, ny = 0;
    for (const e of E) {
      if ((e[1] > ly) !== (e[7] > ly) && lx < e[2] * (ly - e[1]) / e[3] + e[0]) ins = !ins;
      const t = cl(((lx - e[0]) * e[2] + (ly - e[1]) * e[3]) / e[4]);
      const d = Math.hypot(e[0] + e[2] * t - lx, e[1] + e[3] * t - ly);
      if (d < best) { best = d; nx = e[5]; ny = e[6]; }
    }
    if (!ins) return 0;
    let s = typeof v === "function" ? v(lx, ly, X, Y) : v - (lx - (x0 + x1) / 2) / (x1 - x0 + 1) * 0.12 - (ly - (y0 + y1) / 2) / (y1 - y0 + 1) * 0.16;
    if (best < b) s -= nx * 0.2 + ny * 0.28;
    return pick(m, s, X, Y);
  });
}
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function star(x, y, r, c = hex("#fff3a8"), c2 = hex("#ffd447")) {
  const X = Math.round((x + 2.5) * Z), Y = Math.round((y + 2.5) * Z), R = Math.round(r * Z) + 1, w = hex("#ffffff");
  for (let k = 1; k <= R; k++) {
    const col = k > R * 0.6 ? c2 : c;
    set(X - k, Y, col); set(X + k, Y, col); set(X, Y - k, col); set(X, Y + k, col);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, i && j ? c : w);
}
function wrap(v) { return v - Math.floor(v); }
// 中心(cx,cy)を角度aで回した座標(u,v)の範囲を塗る
function uv(cx, cy, a, u0, u1, v0, v1, fn) {
  const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
  for (const u of [u0, u1]) for (const v of [v0, v1]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
  area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, X, Y) => {
    const dx = lx - cx, dy = ly - cy, u = dx * c + dy * s, v = -dx * s + dy * c;
    return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, X, Y, lx, ly);
  });
}

const WOD = mat("2e140e 4a2418 754024 a26030 cb8a47 efbb72 ffe0a8", "wood");
const KNB = mat("2e140e 4a2418 754024 a26030 cb8a47 efbb72 fff0cc", "");
const GLD = mat("7a4a10 b97a17 eaaa22 ffd447 fff3a8 ffffff", "brush");
const BLU = mat("101c44 172a5c 23489a 2f73cc 51a5ea");
const PAP = mat("9a93ac c4bfd2 e4e0ea f7f4f4 ffffff", "cloth");
const BLT = mat("b88890 e8c8d0 fbe4e8 fff6f8", "cloth");
const GRY = hex("#7b859c");

const sheet = spr(() => {
  poly([[10, 62], [62, 62], [65, 68], [7, 68]], PAP, (lx, ly) => 0.82 - (ly - 62) * 0.02, 0.7);
  for (let y = 63.6; y < 67.5; y += 1.8) line(11, y, 61, y, PAP.r[18], 1);
});

function scene(f, t) {
  const ang = 0.17 * Math.sin(TAU * t);
  const cx = 36 + 27 * ang, cy = 33;
  put(sheet);
  for (let i = 0; i < 6; i++) {
    const x = 13 + i * 9;
    const near = Math.abs(cx - x) < 7;
    const r = near ? 1.3 : 2.6;
    ell(x, 65, r + (i % 2), near ? 0.9 : 1.6, near ? BLU.r[27] : BLU.r[12]);
    if (!near) { ell(x - 0.5, 64.7, r * 0.6, 0.7, BLU.r[19]); dot(x - 1.5, 64, BLU.r[28], 2); dot(x + 4, 66, BLU.r[10], 2); }
  }
  part(() => uv(cx, cy, ang, -31, 31, 13, 31, (u, v, X, Y) => {
    const d = Math.hypot(u, v);
    if (d > 30.5) return 0;
    if (d > 27) {
      const ink = (hash(Math.floor(u / 3), 3) < 0.45 && d > 28.3 + vn(u, d) * 0.8) || (Math.abs(u + 9) < 3 && d > 27.6 + vn(u * 1.4, 2) * 1.4) || Math.abs(u - 11) < 2 * vn(d * 1.3, u * 0.6) + 0.6;
      return ink ? pick(BLU, d > 29.3 ? 0.55 : 0.85, X, Y) : pick(BLT, d > 29.4 ? 0.4 : 0.74 - u / 160, X, Y);
    }
    if (v < 14.4) return WOD.r[26];
    if (d > 25.6) return pick(WOD, 0.2, X, Y);
    const grain = Math.sin(v * 1.6 + Math.sin(u * 0.17) * 2.5 + vn(u * 0.2, v * 0.4) * 3);
    return pick(WOD, 0.55 - u / 90 + (grain > 0.75 ? -0.2 : 0) + (d > 24.5 ? 0.12 : 0), X, Y);
  }));
  part(() => uv(cx, cy, ang, -26, 26, 9, 13, (u, v, X, Y) => pick(WOD, v < 10 ? 0.82 : v > 12 ? 0.32 : 0.6 - u / 120, X, Y)));
  part(() => {
    for (const s of [-1, 1]) {
      uv(cx, cy, ang, s * 19.5 - 2.5, s * 19.5 + 2.5, 7.8, 9.8, (u, v, X, Y) => pick(GLD, v < 8.6 ? 0.82 : 0.5, X, Y));
      uv(cx, cy, ang, s * 19.5 - 0.6, s * 19.5 + 0.6, 8.2, 9.4, () => GLD.r[6]);
    }
  });
  part(() => {
    uv(cx, cy, ang, -3.8 - 3, 3.8 + 3, -1, 6, (u, v, X, Y) => {
      const h = 3.6 + Math.max(0, v - 3);
      return Math.abs(u) > h ? 0 : pick(KNB, lt(u / h * 0.95, 0, Math.sqrt(1 - (u / h) ** 2 * 0.9)) * 0.85, X, Y);
    });
    uv(cx, cy, ang, -8, 8, 6, 9, (u, v, X, Y) => pick(GLD, 0.66 - u / 22 + (v < 7 ? 0.14 : v > 8.2 ? -0.18 : 0), X, Y));
  });
  const kx = cx + Math.sin(ang) * 7, ky = cy - Math.cos(ang) * 7;
  part(() => {
    ell(kx, ky, 8, 7.5, KNB);
    ell(kx - 3, ky - 3.6, 2, 1.3, KNB.r[29]);
    dot(kx - 3.4, ky - 4, KNB.r[31], 2);
  });
  const c = Math.cos(TAU * t);
  if (c > 0.55) { line(cx - 29, 43, cx - 27, 38, GRY, 2); line(cx - 28, 50, cx - 27, 47, GRY, 2); }
  if (c < -0.55) { line(cx + 29, 43, cx + 27, 38, GRY, 2); line(cx + 28, 50, cx + 27, 47, GRY, 2); }
  if (wrap(t * 2) < 0.3) star(cx - 14, 50, 2, WOD.r[30], WOD.r[24]);
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return ink_blotter_hi;
},
function(){
const rainstick_hi = (() => {
// レインスティック　12fps・48コマ
const N = 48;
const S = 164, Z = S / 76, TAU = Math.PI * 2;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out = new Uint32Array(img.data.buffer);
const fb = new Uint32Array(S * S), pool = [];
let T = fb, depth = 0, CL = null, bx0 = S, by0 = S, bx1 = -1, by1 = -1;
function cl(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
function hex(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
function hash(i, k = 0) {
  let h = Math.imul(i | 0, 374761393) + Math.imul(k | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// 5色前後の指定色を32段の階調にする。kind は質感
function mat(cols, kind = "") {
  const src = cols.split(" ").map(s => parseInt(s, 16)), r = new Uint32Array(32);
  for (let i = 0; i < 32; i++) {
    const p = i / 31 * (src.length - 1), k = Math.min(src.length - 2, p | 0), t = p - k, a = src[k], b = src[k + 1];
    const mix = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
    r[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return { r, kind };
}
function tex(k, X, Y) {
  switch (k) {
    case "wood": { const g = Math.sin(Y * 1.05 + vn(X * 0.045, Y * 0.11) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X >> 2, Y) - 0.5) * 0.07; }
    case "woodv": { const g = Math.sin(X * 1.05 + vn(X * 0.11, Y * 0.045) * 11); return (g > 0.72 ? -0.13 : g * 0.035) + (hash(X, Y >> 2) - 0.5) * 0.07; }
    case "metal": return (hash(X, 7) - 0.5) * 0.07 + (hash(X, Y >> 3) - 0.5) * 0.045;
    case "brush": return (hash(7, Y) - 0.5) * 0.07 + (hash(X >> 3, Y) - 0.5) * 0.045;
    case "stone": { const h = hash(X, Y); return (vn(X * 0.16, Y * 0.16) - 0.5) * 0.2 + (h > 0.93 ? -0.14 : h < 0.05 ? 0.12 : 0); }
    case "cloth": return ((X + Y) % 3 === 0 ? -0.07 : (X - Y + 164) % 3 === 0 ? 0.04 : 0) + (hash(X, Y) - 0.5) * 0.05;
    case "leaf": { const n = vn(X * 0.33, Y * 0.33); return (n - 0.5) * 0.42 + (hash(X, Y) > 0.9 ? 0.14 : 0); }
    case "gloss": return 0;
    default: return (vn(X * 0.2, Y * 0.2) - 0.5) * 0.05 + (hash(X, Y) - 0.5) * 0.025;
  }
}
function pick(m, v, X, Y) {
  const k = ((v + tex(m.kind, X, Y) + (BY[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.045) * 31 + 0.5) | 0;
  return m.r[k < 0 ? 0 : k > 31 ? 31 : k];
}
function lt(nx, ny, nz) { return cl((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.78 + 0.22); }
function set(X, Y, c) {
  if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
  if (CL && (X < CL[0] || Y < CL[1] || X > CL[2] || Y > CL[3])) return;
  T[Y * S + X] = c;
  if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y;
}
// 設計座標(16bit版と同じ座標系)の範囲を画素ごとに塗る
function area(x0, y0, x1, y1, fn) {
  const Xa = Math.max(0, Math.floor((x0 + 2.5) * Z - 0.5)), Xb = Math.min(S - 1, Math.ceil((x1 + 2.5) * Z));
  const Ya = Math.max(0, Math.floor((y0 + 2.5) * Z - 0.5)), Yb = Math.min(S - 1, Math.ceil((y1 + 2.5) * Z));
  for (let Y = Ya; Y <= Yb; Y++) for (let X = Xa; X <= Xb; X++) {
    const c = fn((X + 0.5) / Z - 2.5, (Y + 0.5) / Z - 2.5, X, Y);
    if (c) set(X, Y, c);
  }
}
function ink(c, k) {
  return (0xff000000 | ((34 + ((c >> 16) & 255) * k) << 16) | ((12 + ((c >> 8) & 255) * k * 0.85) << 8) | (24 + (c & 255) * k)) >>> 0;
}
// 描画内容を輪郭線つきの部品にする。ol=0 は輪郭なし
function spr(fn, ol) {
  const up = T, keep = [bx0, by0, bx1, by1];
  const tmp = pool[depth] || (pool[depth] = new Uint32Array(S * S));
  bx0 = by0 = S; bx1 = by1 = -1;
  depth++; T = tmp; fn(); T = up; depth--;
  if (bx1 < 0) { [bx0, by0, bx1, by1] = keep; return null; }
  const x = Math.max(0, bx0 - 1), y = Math.max(0, by0 - 1);
  const w = Math.min(S - 1, bx1 + 1) - x + 1, h = Math.min(S - 1, by1 + 1) - y + 1;
  const d = new Uint32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (y + j) * S + x + i;
    let c = tmp[p];
    if (!c && ol !== 0) {
      const n = tmp[p + S] || 0, m = tmp[p - 1] || tmp[p + 1] || tmp[p - S] || 0;
      if (n || m) c = ol || (n ? ink(n, 0.3) : ink(m, 0.18));
    }
    d[j * w + i] = c;
  }
  for (let j = y; j < y + h; j++) tmp.fill(0, j * S + x, j * S + x + w);
  [bx0, by0, bx1, by1] = keep;
  return { x, y, w, h, d };
}
// 部品を重ねる。dx,dy は設計座標でのずれ
function put(s, dx = 0, dy = 0) {
  if (!s) return;
  const ox = s.x + Math.round(dx * Z), oy = s.y + Math.round(dy * Z);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.d[j * s.w + i];
    if (c) set(ox + i, oy + j, c);
  }
}
function part(fn, ol) { put(spr(fn, ol)); }
// 画素幅 w の細い線
function line(x0, y0, x1, y1, c, w = 1) {
  const ax = (x0 + 2.5) * Z, ay = (y0 + 2.5) * Z, bx = (x1 + 2.5) * Z, by = (y1 + 2.5) * Z;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))), o = w / 2;
  for (let i = 0; i <= n; i++) {
    const X = Math.round(ax + (bx - ax) * i / n - o), Y = Math.round(ay + (by - ay) * i / n - o);
    for (let j = 0; j < w; j++) for (let k = 0; k < w; k++) set(X + k, Y + j, c);
  }
}
function dot(x, y, c, w = 2) {
  const X = Math.round((x + 2.5) * Z - w / 2), Y = Math.round((y + 2.5) * Z - w / 2);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) set(X + i, Y + j, c);
}
function wrap(v) { return v - Math.floor(v); }
// 中心(cx,cy)を角度aで回した座標(u,v)の範囲を塗る
function uv(cx, cy, a, u0, u1, v0, v1, fn) {
  const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
  for (const u of [u0, u1]) for (const v of [v0, v1]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
  area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, X, Y) => {
    const dx = lx - cx, dy = ly - cy, u = dx * c + dy * s, v = -dx * s + dy * c;
    return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, X, Y, lx, ly);
  });
}

const WOD = mat("22100c 4a2418 754024 a26030 cb8a47 efbb72", "");
const BAM = mat("5c3a2a 754024 a26030 cb8a47 f4d6a0 fff0cc", "");
const RED = mat("5e1022 94192c cc2a34 ee4b41 ff8a6a", "cloth");
const GLD = mat("7a4a10 b97a17 eaaa22 ffd447 fff3a8", "cloth");
const TEA = mat("0f3b4a 15636b 1f918c 45bdaa a8ead0", "cloth");
const GLS = mat("4a7090 7ea8c8 a8cce4 bfe0f0 f0fbff ffffff", "gloss");
const COL = ["#cc2a34", "#eaaa22", "#369447", "#754024", "#ea701c", "#2f73cc"].map(hex);
const HIL = ["#ff8a6a", "#fff3a8", "#aee372", "#cb8a47", "#ffc766", "#a8dcff"].map(hex);
const W = hex("#ffffff"), DR = hex("#51a5ea"), DR2 = hex("#2f73cc");

function lv(v, h) { const n = cl(v / h, -1, 1); return lt(0, n * 0.95, Math.sqrt(1 - n * n * 0.9)) + (Math.abs(n + 0.5) < 0.1 ? 0.14 : 0) + (n > 0.8 ? 0.12 : 0); }

function scene(f, t) {
  const s = Math.sin(TAU * t);
  const a = -0.12 + 0.62 * s;
  const down = Math.cos(TAU * t - 0.5) > 0 ? 1 : -1;
  part(() => uv(36, 36, a, -31, 31, -6.5, 6.5, (u, v, X, Y) => {
    if (Math.abs(u) > 28) return pick(WOD, lv(v, 6.5) - (Math.abs(Math.abs(u) - 29.5) < 0.25 ? 0.25 : 0), X, Y);
    const g = Math.sin(v * 2.4 + vn(u * 0.18, v * 0.5) * 8);
    return pick(BAM, lv(v, 6.5) * 0.9 + (g > 0.75 ? -0.14 : 0), X, Y);
  }));
  for (const n of [-25, 17]) part(() => uv(36, 36, a, n - 1.1, n + 1.1, -7.3, 7.3, (u, v, X, Y) => pick(WOD, lv(v, 7.3) - (Math.abs(u - n) < 0.25 ? 0.22 : 0), X, Y)), WOD.r[4]);
  for (const n of [-20, 22]) part(() => uv(36, 36, a, n - 3.6, n + 3.6, -7.2, 7.2, (u, v, X, Y) => {
    const k = cl(Math.floor((u - n + 3.6) / 1.45), 0, 4);
    const m = [RED, GLD, TEA, GLD, RED][k];
    const th = wrap((u * 1.6 + v) * 0.55);
    return pick(m, lv(v, 7.2) + (th < 0.25 ? -0.2 : th > 0.75 ? 0.1 : 0), X, Y);
  }));
  part(() => uv(36, 36, a, -15, 13, -5, 5, (u, v, X, Y) => {
    if (u < -14 || u > 12) return pick(WOD, 0.5 - v * 0.04, X, Y);
    return pick(GLS, v < -3.6 ? 0.92 : v > 3.4 ? 0.22 : 0.68 - v * 0.04, X, Y);
  }), WOD.r[4]);
  const pile = -1 + 9 * Math.tanh(2.6 * Math.sin(TAU * t - 0.45));
  const c = Math.cos(a), sn = Math.sin(a);
  const grain = (u, v, k) => {
    const x = 36 + u * c - v * sn, y = 36 + u * sn + v * c;
    dot(x, y, COL[k], 3); dot(x - 0.25, y - 0.25, HIL[k], 1);
  };
  for (let i = 0; i < 80; i++) {
    const du = (hash(i, 1) - 0.5) * 13;
    grain(cl(pile + du, -13.2, 11), 3.5 - hash(i, 2) * (5.2 - Math.abs(du) * 0.55), i % 6);
  }
  for (let i = 0; i < 16; i++) {
    const p = wrap(t * 6 + hash(i, 3));
    grain(down > 0 ? -13.5 + p * 24 : 10.5 - p * 24, -2.4 + hash(i, 4) * 5, (i + 2) % 6);
  }
  uv(36, 36, a, -13, -4, -3.6, -2.8, () => W);
  uv(36, 36, a, -2, 0, -3.6, -2.8, () => W);
  for (let k = 0; k < 3; k++) {
    const p = wrap(t * 3 + k / 3);
    const x = 36 + down * (8 + k * 7) * c, y = 36 + down * (8 + k * 7) * sn + 11 + p * 6;
    if (p < 0.7) { line(x, y, x, y + 1.4, DR, 2); dot(x, y + 1.6, DR2, 2); line(x + 3, y + 2.6, x + 3, y + 3.6, DR, 1); }
  }
}

return function(frame = 0) {
  const f = ((Math.floor(frame) % N) + N) % N;
  fb.fill(0);
  CL = null;
  scene(f, f / N);
  out.set(fb);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return rainstick_hi;
}
]);
