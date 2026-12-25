window.pixelBatch("4391-hi",[
function(){
const conch_horagai_hi = (() => {
// 法螺貝　12fps・48コマ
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
// 中心(cx,cy)を角度aで回した座標(u,v)の範囲を塗る
function uv(cx, cy, a, u0, u1, v0, v1, fn) {
  const c = Math.cos(a), s = Math.sin(a), xs = [], ys = [];
  for (const u of [u0, u1]) for (const v of [v0, v1]) { xs.push(cx + u * c - v * s); ys.push(cy + u * s + v * c); }
  area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (lx, ly, X, Y) => {
    const dx = lx - cx, dy = ly - cy, u = dx * c + dy * s, v = -dx * s + dy * c;
    return u < u0 || u > u1 || v < v0 || v > v1 ? 0 : fn(u, v, X, Y, lx, ly);
  });
}

const SH = mat("6c5040 a8886c d0b490 ecd8b8 fff2d8 ffffff", "");
const SPOT = mat("2e140e 4a2418 754024 a26030 cb8a47 efbb72", "stone");
const PNK = mat("4a1430 8c2f5c c4507c ee7ea0 ffaec0 ffdbe2", "gloss");
const GLD = mat("5a3408 7a4a10 b97a17 eaaa22 ffd447 fff3a8", "brush");
const RED = mat("3e0814 5e1022 94192c cc2a34 ee4b41 ff8a6a");
const WOD = hex("#4a2418");
const G = [hex("#ffd447"), hex("#eaaa22"), hex("#bb8a58")];

const cx = 32, cy = 32, a = 0.3;
const at = (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
// 貝殻の色。s は断面の上下位置 -1..1
function shell(u, v, s, seed, X, Y) {
  const wu = u + v * 0.5 + (vn(u * 0.35, v * 0.35) - 0.5) * 2.4;
  const n = hash(Math.floor(wu / 3.4) + seed, Math.floor((v + Math.sin(u * 0.6)) / 3.2));
  const l = lt(0, s * 0.95, Math.sqrt(Math.max(0, 1 - s * s * 0.92)));
  const rib = Math.sin(v * 2.3 + u * 0.25);
  if (n < 0.27 && Math.abs(((wu / 3.4) % 1 + 1) % 1 - 0.5) < 0.42) return pick(SPOT, l * 0.8 + 0.08 + (rib > 0.8 ? -0.1 : 0), X, Y);
  return pick(SH, l * 0.78 + 0.22 + (rib > 0.86 ? -0.14 : 0), X, Y);
}
const whorls = [[-22, -16, 2.5, 5, 1], [-17, -9, 3.5, 8, 2], [-10, 0, 5.5, 11.5, 3]].map(([u0, u1, h0, h1, seed]) => spr(() => {
  uv(cx, cy, a, u0, u1, -h1, h1, (u, v, X, Y) => {
    const q = (u - u0) / (u1 - u0);
    const h = h0 + (h1 - h0) * Math.sin(q * Math.PI / 2);
    if (Math.abs(v) > h) return 0;
    if (q > 0.86) return pick(SH, 0.62 - v / h * 0.3, X, Y);
    return shell(u, v, v / h, seed, X, Y);
  });
}, WOD));
const bodyS = spr(() => uv(cx, cy, a, -2, 27, -16, 16, (u, v, X, Y) => {
  const q = (u + 2) / 29;
  const k = Math.sin(Math.min(1, q / 0.35) * Math.PI / 2);
  const top = q < 0.35 ? 9 + 6.5 * k : 15.5 - 12 * Math.pow((q - 0.35) / 0.65, 1.6);
  const bot = q < 0.35 ? 9 + 6 * k : 15 - 10 * Math.pow((q - 0.35) / 0.65, 2);
  if (v < -top || v > bot) return 0;
  return shell(u, v, v < 0 ? v / top : v / bot, 9, X, Y);
}), WOD);
const knobs = [[-13, -7], [-5, -10.5], [3, -14], [10, -15]].map(([u, v]) => spr(() => { const [x, y] = at(u, v); ell(x, y, 2.5, 2.1, SH, 0.05); }, WOD));
const lip = spr(() => uv(cx, cy, a, -1, 25, 0.5, 16.5, (u, v, X, Y) => {
  const d = ((u - 12) / 13) ** 2 + ((v - 8.5) / 8) ** 2;
  if (d > 1) return 0;
  if (d > 0.62) return pick(SH, 0.98 - (d - 0.62) * 0.9 - (v - 8.5) / 60 + (Math.sin(Math.atan2(v - 8.5, u - 12) * 22) > 0.8 ? -0.18 : 0), X, Y);
  const e = ((u - 13) / 9) ** 2 + ((v - 9.5) / 4) ** 2;
  if (e < 0.35) return pick(SPOT, 0.1 + e * 0.5, X, Y);
  return pick(PNK, e < 1 ? 0.2 + e * 0.3 : 0.62 + (0.62 - d) * 0.2 - (v - 8.5) * 0.02, X, Y);
}), WOD);
const mouth = spr(() => {
  const [mx, my] = at(-23, 0), [ex, ey] = at(-28, -0.5);
  cap(mx, my, ex, ey, 2.2, 2.2, GLD);
  ell(ex, ey, 2.7, 3.5, GLD);
  ell(ex - 0.5, ey, 1.2, 1.8, GLD.r[7]);
  cap(mx + 0.3, my - 2.3, mx - 0.3, my + 2.3, 0.6, 0.6, GLD, 0.1);
});
const net = spr(() => uv(cx, cy, a, -9, 1, -12, 12, (u, v, X, Y) => {
  const h = 5.5 + 6 * Math.sin(cl((u + 10) / 10) * Math.PI / 2);
  if (Math.abs(v) > h) return 0;
  const l = 0.62 - v / h * 0.3;
  if (u < -7.6 || u > -0.4) return pick(RED, l + ((X + Y) % 5 < 2 ? -0.18 : 0.04), X, Y);
  const p = wrap((u + v) / 6), q = wrap((u - v) / 6);
  return p < 0.14 || q < 0.14 ? pick(RED, l + 0.12, X, Y) : 0;
}), 0);

function scene(f, t) {
  const sw = Math.sin(TAU * t);
  for (let k = 0; k < 3; k++) {
    const p = wrap(t * 2 + k / 3);
    const r = 3 + p * 11;
    for (let an = -0.5; an <= 1.7; an += 0.02) {
      const x = 50 + Math.cos(an) * r, y = 49 + Math.sin(an) * r;
      dot(x, y, G[p < 0.4 ? 0 : p < 0.75 ? 1 : 2], p < 0.55 ? 2 : 1);
      if (p < 0.55) dot(x - Math.cos(an) * 0.9, y - Math.sin(an) * 0.9, G[1], 1);
    }
  }
  whorls.forEach(s => put(s)); put(bodyS); knobs.forEach(s => put(s)); put(lip); put(mouth); put(net);
  const [hx, hy] = at(-6, 11);
  const tx = hx - 5 + 2.6 * sw;
  part(() => { cap(hx, hy - 1, tx, hy + 9, 0.6, 0.7, RED, 0.1); });
  part(() => {
    for (let i = -6; i <= 6; i++) {
      const j = i / 2;
      line(tx + j * 0.7, hy + 13, tx + j * 1.3 + sw * 1.5, hy + 20 - (Math.abs(i) % 3) * 0.5, RED.r[i % 2 ? 14 : i < 0 ? 25 : 19], 2);
    }
    ell(tx, hy + 11, 2.9, 2.7, RED);
    box(tx - 2, hy + 12, 5, 1.6, GLD, 0.4, 0.1);
  });
  if (wrap(t * 2) < 0.3) star(34, 22, 2);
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
return conch_horagai_hi;
},
function(){
const oud_lute_hi = (() => {
// ウード　12fps・48コマ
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

const STR = mat("2e140e 5a2c1c 8a4a24 b46c32 d89448 f4c478 ffe4b0", "wood");
const WOD = mat("1c0a06 4a2418 754024 a26030 cb8a47", "wood");
const TAN = mat("8a5c3c bb8a58 dfb47c f4d6a0 fff0cc", "");
const BLU = mat("172a5c 23489a 2f73cc 51a5ea a8dcff");
const PNK = mat("8c2f5c c4507c ee7ea0 ffaec0 ffdbe2");
const GRN = mat("173f2c 22673a 369447 62bd50 aee372");
const K = hex("#251728"), SLV = hex("#aab8d4"), GRY = hex("#525a70"), WHI = hex("#f4f8ff");
const ang = -Math.PI / 4, bx = 27, by = 46;
const half = u => u < -19 || u > 19 ? 0 : u < -2 ? 18.5 * Math.sqrt(1 - ((u + 2) / 17) ** 2) : 18.5 * Math.pow(Math.cos((u + 2) / 22 * Math.PI / 2), 0.8);

const lute = spr(() => {
  part(() => poly([[49, 19], [54, 24], [66, 26], [67, 21], [56, 17]], WOD, (lx, ly) => (ly < 21 ? 0.56 : 0.32), 0.8));
  for (let i = 0; i < 3; i++) {
    const x = 55 + i * 4, y = 19 + i;
    part(() => { cap(x, y, x + 1, y - 5, 0.8, 0.8, WOD, 0.1); ell(x + 1, y - 6, 1.9, 1.9, TAN); });
    part(() => { cap(x - 2, y + 4, x - 3, y + 8, 0.8, 0.8, WOD); ell(x - 3, y + 9, 1.9, 1.9, TAN, -0.1); });
  }
  part(() => uv(bx, by, ang, 12, 36, -4, 4, (u, v, X, Y) => {
    if (Math.abs(v) > 2.7) return pick(WOD, v < 0 ? 0.8 : 0.45, X, Y);
    if (Math.floor(u * 2) % 12 === 0) return TAN.r[20];
    return pick(WOD, 0.2 - v * 0.03, X, Y);
  }));
  part(() => uv(bx, by, ang, 36, 38.4, -4.5, 4.5, (u, v, X, Y) => pick(TAN, 0.8 - v * 0.05, X, Y)));
  part(() => uv(bx, by, ang, -19, 19, -18.5, 18.5, (u, v, X, Y) => {
    const h = half(u);
    if (!h || Math.abs(v) > h) return 0;
    const q = v / h, p = (q + 1) * 5.5, seam = Math.abs(p - Math.round(p)) < 0.09;
    return pick(Math.floor(p) % 2 ? STR : WOD, lt(-0.2, q * 0.9, Math.sqrt(1 - q * q * 0.9)) + 0.04 - (seam ? 0.3 : 0), X, Y);
  }));
  part(() => uv(bx, by, ang, -19, 19, -16, 16, (u, v, X, Y) => {
    const h = half(u) - 3;
    if (h <= 0 || Math.abs(v) > h) return 0;
    const g = wrap((v + vn(u * 0.15, v * 0.8) * 1.2) / 2.4);
    return pick(TAN, 0.78 - v / h * 0.14 - u / 180 + (g < 0.18 ? -0.17 : 0) - (Math.abs(v) > h - 0.9 ? 0.24 : 0), X, Y);
  }), WOD.r[2]);
  for (const [cu, cv, r] of [[4, 0, 5.5], [-4, -8, 2.6], [-4, 8, 2.6]]) {
    uv(bx, by, ang, cu - r - 1, cu + r + 1, cv - r - 1, cv + r + 1, (u, v, X, Y) => {
      const d = Math.hypot(u - cu, v - cv), th = Math.atan2(v - cv, u - cu);
      if (d > r + 1) return 0;
      if (d > r) return pick(WOD, 0.52 + (Math.sin(th * r * 4) > 0 ? 0.2 : -0.05), X, Y);
      if (d > r - 0.7) return WOD.r[2];
      const star6 = Math.abs(d - r * 0.55 * (1 + 0.4 * Math.cos(th * 6))) < 0.38;
      const lat = wrap((u + v) / 2.4) < 0.22 || wrap((u - v) / 2.4) < 0.22;
      return star6 ? TAN.r[25] : lat || d < 0.8 ? TAN.r[13] : K;
    });
  }
  part(() => uv(bx, by, ang, -13, -10, -6.5, 6.5, (u, v, X, Y) => pick(WOD, u < -12 ? 0.3 : u < -11 ? 0.75 : 0.5, X, Y)));
}, 0);
const note = (x, y, m) => part(() => {
  ell(x, y, 2.5, 2, m);
  box(x + 1, y - 8.5, 1.8, 9, m, 0.4);
  poly([[x + 2.4, y - 8.5], [x + 4.5, y - 6.8], [x + 7, y - 4.8], [x + 6, y - 2], [x + 5.6, y - 4], [x + 2.4, y - 5.8]], m, 0.68, 0.5);
});

function scene(f, t) {
  put(lute);
  for (let k = -1; k <= 1; k++) {
    const amp = 1.1 * Math.sin(TAU * t * 8 + k * 2) * (0.6 + 0.4 * Math.sin(TAU * t * 2 + k));
    for (let u = -11; u <= 37; u += 0.3) {
      const v = k * 2.3 + amp * Math.sin((u + 11) / 48 * Math.PI);
      const c = Math.cos(ang), s = Math.sin(ang);
      const x = bx + u * c - v * s, y = by + u * s + v * c;
      dot(x, y, u > 12 ? (Math.abs(u - 24) < 4 ? WHI : SLV) : GRY, 1);
    }
  }
  for (const [x0, y0, ph, m] of [[9, 30, 0, BLU], [23, 21, 0.45, PNK], [58, 57, 0.7, GRN]]) {
    const p = wrap(t + ph);
    if (p > 0.04 && p < 0.92) note(x0 + 2.5 * Math.sin(p * TAU * 1.5), y0 - p * 13 + 2, m);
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
return oud_lute_hi;
},
function(){
const vacuum_tube_amp_hi = (() => {
// 真空管アンプ　12fps・48コマ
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

const BLK = mat("08060c 141019 231d2e 383148 534c68 7d7896 b8b4d0", "brush");
const GRY = mat("262a3c 333749 525a70 7b859c a9b3c6 dbe2ee", "metal");
const SLV = mat("333a58 4a5272 7a86a8 aab8d4 d6e2f4 ffffff", "brush");
const GLD = mat("5a3408 b97a17 eaaa22 ffd447 fff3a8", "brush");
const RED = mat("3e0814 94192c cc2a34 ee4b41 ff8a6a ffd0bc");
const ORG = mat("5e2010 b74a18 ea701c ff9a30 ffc766 fff0c0", "gloss");
const GLS = mat("4a5c88 7e96c0 a8c4e0 d8ecfa ffffff", "gloss");
const DIM = mat("7a3a3c a8605c c87c70 e8905c ffc08c", "gloss");
const PAP = mat("bb8a58 f4d6a0 fff0cc fffbe8", "");
const K = hex("#251728"), W = hex("#ffffff");

const chassis = spr(() => {
  for (const [x, w, h] of [[8, 16, 22], [47, 18, 18]]) part(() => {
    box(x, 44 - h, w, h, BLK, 1.2);
    box(x + 1, 41 - h, w - 2, 4, GRY, 1);
    for (let y = 47.5 - h; y < 40; y += 2.4) { rect(x + 2, y, w - 5, 0.8, BLK.r[5]); rect(x + 2, y + 0.8, w - 5, 0.5, BLK.r[24]); }
    for (const px of [x + 2, x + w - 4]) ell(px, 45 - h, 0.9, 0.9, GLD);
  });
  part(() => {
    poly([[9, 42], [63, 42], [68, 50], [4, 50]], SLV, (lx, ly) => 0.5 + (ly - 42) / 40, 0.6);
    box(4, 50, 65, 15, SLV, 1.5, 0.04);
    line(5, 50, 67, 50, W, 1);
    for (const [x, y] of [[6, 52], [66, 52], [6, 62.5], [66, 62.5]]) { ell(x, y, 1, 1, SLV, -0.2); line(x - 0.6, y, x + 0.6, y, SLV.r[4], 1); }
  });
  part(() => { box(8, 65, 7, 3, BLK); box(58, 65, 7, 3, BLK); });
  for (const x of [14, 28]) part(() => {
    ell(x, 57.5, 5.1, 5.1, BLK);
    for (let i = 0; i < 16; i++) dot(x + 4.3 * Math.cos(i * TAU / 16), 57.5 + 4.3 * Math.sin(i * TAU / 16), BLK.r[22], 1);
    ell(x, 57, 3, 3, SLV);
  });
}, 0);
const tubes = [[29, 43, 30, 0, 5], [42, 43, 30, 1.3, 5], [16, 47, 17, 2.6, 4], [55, 47, 17, 3.9, 4]];
const socks = tubes.map(([x, base, h, ph, w]) => spr(() => {
  ell(x, base, w + 1.2, 2.6, GRY);
  rect(x - w, base - 2, w * 2 + 1, 3, (lx, ly, X, Y) => pick(BLK, 0.55 - (lx - x) / w * 0.25, X, Y));
  rect(x - w, base - 2, w * 2 + 1, 0.9, (lx, ly, X, Y) => pick(GLD, 0.75 - (lx - x) / w * 0.3, X, Y));
}));

function scene(f, t) {
  put(chassis);
  tubes.forEach(([x, base, h, ph, w], i) => {
    const gl = 0.5 + 0.5 * Math.sin(TAU * t * 2 + ph);
    put(socks[i]);
    part(() => {
      const top = base - h, gy = base - h * 0.42;
      const glow = (lx, ly, X, Y) => {
        const d = ((lx - x) / w) ** 2 + ((ly - gy) / (h * 0.42)) ** 2;
        const n = (lx - x) / w;
        if (Math.abs(n) > 0.82) return pick(GLS, n < 0 ? 0.8 : 0.25, X, Y);
        if (d < 0.18 + gl * 0.25) return pick(ORG, 0.78 - d * 0.6 + gl * 0.15, X, Y);
        if (d < 0.5 + gl * 0.4) return pick(DIM, 0.85 - d * 0.55 + (gl - 0.5) * 0.3, X, Y);
        return pick(GLS, 0.55 - n * 0.28, X, Y);
      };
      area(x - w - 0.5, top, x + w + 0.5, base - 2.4, (lx, ly, X, Y) => {
        const dx = (lx - x) / (w + 0.3);
        if (Math.abs(dx) > 1 || ly > base - 2.4) return 0;
        if (ly < top + w + 0.5 && dx * dx + ((ly - top - w - 0.5) / (w + 0.3)) ** 2 > 1) return 0;
        return glow(lx, ly, X, Y);
      });
      ell(x, top + 0.8, 1.3, 2, GLS, 0.1);
      box(x - 2.5, base - h + 5.6, 6, 2.2, SLV, 0.5, -0.15);
      for (const s of [-2, 2]) line(x + s, base - 7, x + s, base - 2.6, BLK.r[8], 2);
      line(x - 2.2, base - 7, x + 2.2, base - 7, BLK.r[10], 2);
      for (const s of [-1, 1]) {
        line(x + s, base - 7, x + s, base - h + 9, gl > 0.3 ? GLD.r[25] : ORG.r[14], 2);
        for (let y = base - h + 10.5; y < base - 8; y += 1.8) line(x + s - 0.7, y, x + s + 0.7, y, ORG.r[gl > 0.5 ? 24 : 12], 1);
      }
      line(x - 1, base - h + 9, x + 1, base - h + 9, gl > 0.6 ? W : GLD.r[29], 2);
      line(x - w + 1, top + w, x - w + 1, base - 9, W, 2);
      line(x + w - 1.2, top + w + 2, x + w - 1.2, top + w + 7, GLS.r[26], 1);
    }, GLS.r[1]);
    if (gl > 0.65) {
      for (const s of [-1, 1]) {
        dot(x + s * (w + 2), base - h * 0.45, ORG.r[20], 3);
        dot(x + s * (w + 2), base - h * 0.45 + s * 4, ORG.r[26], 2);
      }
    }
  });
  [[14, 0], [28, 1]].forEach(([x, ph]) => {
    const an = -2.2 + 0.25 * Math.sin(TAU * t + ph) + ph;
    cap(x, 57, x + Math.cos(an) * 3.2, 57 + Math.sin(an) * 3.2, 0.45, 0.45, RED, 0.1);
  });
  part(() => {
    box(37, 53, 17, 9, PAP, 0.8, 0.12);
    for (let i = 0; i <= 8; i++) {
      const x = 39 + i * 1.6, y = 55 + Math.abs(i - 4) * 0.28;
      line(x, y, x, y + (i % 2 ? 0.5 : 1.2), i > 6 ? RED.r[14] : K, 1);
    }
    const n = Math.sin(TAU * t * 2) * 4 + Math.sin(TAU * t * 5);
    line(45.2, 61, 45.2 + n, 55, RED.r[12], 2);
    ell(45.2, 61, 1.4, 1, BLK);
  }, GRY.r[4]);
  part(() => ell(62, 57, 2.7, 2.7, f % 24 < 18 ? RED : ORG, 0.05));
  dot(61, 56, W, 3);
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
return vacuum_tube_amp_hi;
},
function(){
const punch_time_recorder_hi = (() => {
// タイムレコーダー　12fps・48コマ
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
function clip(x0, y0, x1, y1) {
  CL = [Math.round((x0 + 2) * Z), Math.round((y0 + 2) * Z), Math.round((x1 + 3) * Z) - 1, Math.round((y1 + 3) * Z) - 1];
}

const GRY = mat("262a3c 333749 525a70 7b859c a9b3c6 dbe2ee", "metal");
const SLV = mat("333a58 4a5272 7a86a8 aab8d4 d6e2f4 ffffff", "brush");
const WHT = mat("9a93ac c4bfd2 e4e0ea f7f4f4 ffffff", "");
const TAN = mat("8a5c3c bb8a58 dfb47c f4d6a0 fff0cc fffdf0", "cloth");
const BLK = mat("0a080e 141019 231d2e 383148 534c68 7d7896", "");
const RED = mat("3e0814 94192c cc2a34 ee4b41 ff8a6a ffd0bc");
const GRN = mat("0f2a20 22673a 369447 62bd50 aee372 e8ffc8");
const K = hex("#251728"), BL = hex("#2f73cc"), INK = hex("#262d68"), LN = hex("#c89860");
const OR = hex("#ff9a30"), OR2 = hex("#ea701c");

const wall = spr(() => {
  part(() => {
    box(13, 19, 46, 47, GRY, 2.2);
    rect(15, 21, 41, 0.8, GRY.r[28]);
    for (const [x, y] of [[16, 23.5], [55, 23.5], [16, 59], [55, 59]]) { ell(x, y, 1, 1, SLV); line(x - 0.6, y + 0.2, x + 0.6, y - 0.2, SLV.r[5], 1); }
  });
  part(() => box(11, 62, 50, 5, GRY, 1, -0.08));
}, 0);
const clock = spr(() => {
  ell(36, 37, 13.2, 13.2, SLV);
  ell(36, 37, 11.6, 11.6, SLV, -0.35);
  ell(36, 37, 10.8, 10.8, WHT, 0.22);
  for (let i = 0; i < 60; i++) {
    const a = i * TAU / 60, s = Math.sin(a), c = Math.cos(a);
    if (i % 15 === 0) line(36 + 7.4 * s, 37 - 7.4 * c, 36 + 9.6 * s, 37 - 9.6 * c, K, 3);
    else if (i % 5 === 0) line(36 + 8.2 * s, 37 - 8.2 * c, 36 + 9.6 * s, 37 - 9.6 * c, K, 2);
    else dot(36 + 9.4 * s, 37 - 9.4 * c, GRY.r[17], 1);
  }
});
const slot = spr(() => {
  box(24, 53, 24, 7, SLV, 1.2);
  box(27, 55, 18, 2.2, BLK, 0.6, -0.4, 0.4);
  for (const y of [54.6, 57.6]) box(51, y - 0.6, 4, 2, BLK, 0.5, 0.1);
});
const rack = spr(() => {
  for (let i = 0; i < 2; i++) part(() => {
    box(4 + i, 33 + i * 9, 7, 9.5, TAN, 0.5, 0.15);
    rect(5 + i, 35 + i * 9, 5, 1, i ? RED.r[18] : BL);
    for (let y = 37; y < 41; y += 1.4) line(5 + i, y + i * 9, 9 + i, y + i * 9, LN, 1);
  });
  part(() => { box(4, 49, 9, 6, BLK, 1); rect(5, 50, 7, 0.6, BLK.r[24]); });
  part(() => box(61, 34, 6, 10, BLK, 1));
}, 0);
const head = spr(() => { box(21, 15, 30, 6, BLK, 1.5); box(26, 16, 20, 2, BLK, 0.5, -0.45, 0.4); });

function scene(f, t) {
  const press = f < 8 ? 0 : f < 16 ? ease((f - 8) / 8) : f < 30 ? 1 : f < 40 ? 1 - ease((f - 30) / 10) : 0;
  const hit = f >= 18 && f < 24;
  const jy = hit && f % 2 === 0 ? 1 : 0;
  put(wall, 0, jy);
  put(clock, 0, jy);
  const an = TAU * t, cyk = 37 + jy;
  part(() => {
    cap(36, cyk, 36 + 8.4 * Math.sin(an), cyk - 8.4 * Math.cos(an), 0.55, 0.3, K);
    cap(36, cyk, 41, cyk + 3, 0.9, 0.6, K);
  }, 0);
  ell(36, cyk, 1.4, 1.4, RED);
  put(slot, 0, jy);
  const on = f >= 18 && f < 34;
  part(() => { ell(18, 56 + jy, 2.3, 2.3, on ? GRN : RED, on ? 0.1 : 0); });
  dot(17.3, 55.3 + jy, WHT.r[31], 2);
  put(head, 0, jy);
  const cy = 4 + press * 9;
  clip(0, 0, 71, 16 + jy);
  part(() => {
    box(28, cy, 16, 24, TAN, 0.8, 0.18);
    rect(30, cy + 2.6, 11, 2.2, BL);
    for (let y = cy + 7; y < cy + 22; y += 3) line(30, y, 40.5, y, LN, 1);
    line(35, cy + 6, 35, cy + 20, LN, 1);
    if (f >= 20) { line(31, cy + 9, 33.5, cy + 9, INK, 2); line(37, cy + 9, 38.6, cy + 9, INK, 2); }
  });
  CL = null;
  line(28.5, 17 + jy, 43.5, 17 + jy, K, 2);
  if (hit) {
    star(17, 12, 3); star(56, 14, 2);
    line(52, 9, 56, 6, OR, 2); line(20, 7, 17, 4, OR, 2); line(55, 19, 60, 19, OR2, 2); line(17, 18, 12, 17, OR2, 2);
  }
  put(rack);
  rect(63, 36, 2, 3, f % 16 < 8 ? GRN.r[29] : GRN.r[16]);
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
return punch_time_recorder_hi;
},
function(){
const steel_h_beam_hi = (() => {
// H形鋼　12fps・48コマ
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
function star(x, y, r, c = hex("#fff3a8"), c2 = hex("#ffd447")) {
  const X = Math.round((x + 2.5) * Z), Y = Math.round((y + 2.5) * Z), R = Math.round(r * Z) + 1, w = hex("#ffffff");
  for (let k = 1; k <= R; k++) {
    const col = k > R * 0.6 ? c2 : c;
    set(X - k, Y, col); set(X + k, Y, col); set(X, Y - k, col); set(X, Y + k, col);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(X + i, Y + j, i && j ? c : w);
}
function wrap(v) { return v - Math.floor(v); }

const TOP = mat("2a0e10 4a1a18 732a22 9c3e2c bf573a e58a62", "stone");
const SIDE = mat("1c0a0c 2a0e10 4a1a18 732a22 9c3e2c bf573a", "stone");
const CUT = mat("4a1a18 732a22 9c3e2c bf573a e58a62 ffc49a", "brush");
const K = hex("#251728"), W = hex("#fff0dc");
const DX = 29, DY = -15;
const shine = new Uint8Array(S * S);

const beams = spr(() => {
  const beam = (x, y) => {
    const side = (x0, y0, w, h) => part(() => {
      poly([[x0, y0], [x0 + DX, y0 + DY], [x0 + w + DX, y0 + DY], [x0 + w, y0]], TOP, lx => 0.68 - (lx - x0) / 140, 0.6);
      poly([[x0 + w, y0], [x0 + w + DX, y0 + DY], [x0 + w + DX, y0 + h + DY], [x0 + w, y0 + h]], SIDE, (lx, ly) => 0.55 - (ly - y0 + (lx - x0) * 0.5) / 90, 0.6);
      line(x0, y0, x0 + DX, y0 + DY, TOP.r[30], 2);
      line(x0 + w, y0, x0 + w + DX, y0 + DY, TOP.r[23], 1);
    }, SIDE.r[2]);
    side(x, y, 7, 21);
    side(x + 7, y + 8, 12, 5);
    side(x + 19, y, 7, 21);
    part(() => {
      poly([[x, y], [x + 7, y], [x + 7, y + 8], [x + 19, y + 8], [x + 19, y], [x + 26, y], [x + 26, y + 21], [x + 19, y + 21], [x + 19, y + 13], [x + 7, y + 13], [x + 7, y + 21], [x, y + 21]], CUT,
        (lx, ly) => 0.58 - (lx - x) / 180 - (ly - y) / 120 + (Math.abs((lx + ly) % 9 - 4) < 0.5 ? 0.07 : 0), 1);
      for (const fx of [x, x + 19]) line(fx, y, fx + 6, y, CUT.r[30], 2);
    }, SIDE.r[0]);
    for (let i = 0; i < 4; i++) {
      const k = 0.14 + i * 0.23;
      const sx = x + 26 + DX * k, sy = y + 10 + DY * k;
      ell(sx + 0.3, sy + 0.3, 1.8, 2.3, CUT, -0.1);
      ell(sx, sy, 1.35, 1.85, K);
      const hx = x + 23 + DX * k, hy = y - 1 + DY * k;
      ell(hx, hy, 1.7, 0.95, TOP, 0.2); ell(hx + 0.2, hy + 0.15, 1.25, 0.65, SIDE.r[2]);
    }
  };
  beam(7, 44);
  beam(7, 22);
}, 0);
// 錆色の面だけ光らせるための対応表
const G = new Map();
[TOP, SIDE, CUT].forEach(m => { for (let i = 3; i < 32; i++) G.set(m.r[i], CUT.r[Math.min(31, i + 9)]); });

function scene(f, t) {
  put(beams);
  const gx = -10 + t * 140;
  for (let Y = 1; Y < S - 1; Y++) for (let X = 1; X < S - 1; X++) {
    const d = X / Z - 2 + (Y / Z - 2) * 0.6 - gx;
    if (d < 0 || d > 9 || (d > 5 && d < 7)) continue;
    const c = G.get(fb[Y * S + X]);
    if (c) fb[Y * S + X] = c;
  }
  const p = wrap(t * 2);
  if (p < 0.3) star(8, 22, p < 0.15 ? 3 : 2);
  if (wrap(t * 2 + 0.5) < 0.3) star(61, 7, 2, W);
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
return steel_h_beam_hi;
},
function(){
const rush_grass_bundle_hi = (() => {
// い草の束　12fps・48コマ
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
function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }

const IG = mat("203c14 35591f 547f2a 7eaa38 aed052 e2f28a fbffc8", "");
const MATS = mat("35591f 547f2a 7eaa38 aed052 e2f28a f8ffc0", "woodv");
const RED = mat("5e1022 94192c cc2a34 ee4b41 ff8a6a", "cloth");
const WHT = mat("9a93ac c4bfd2 e4e0ea f7f4f4 ffffff", "cloth");
const WOD = mat("2e140e 4a2418 754024 a26030 cb8a47 efbb72", "wood");
const A = hex("#b8f0b0"), B = hex("#58c070"), C = hex("#2e8a54"), TH = hex("#c4bfd2");

const mats = spr(() => {
  for (let x = 37; x <= 66; x += 2.2) line(x, 40, x - 2, 50, TH, 1);
  poly([[34, 49], [65, 49], [68, 64], [31, 64]], MATS, (lx, ly) => {
    const yy = ly - 49, u = lx + yy * 0.15;
    const row = Math.floor(yy / 1.6), col = Math.floor(u / 3.4);
    const fx = wrap(u / 3.4), fy = wrap(yy / 1.6);
    if (wrap(u / 8) < 0.06) return 0.05;
    const up = (row + col) % 2;
    return (up ? 0.72 : 0.44) + (fy < 0.3 ? 0.16 : fy > 0.75 ? -0.22 : 0) - (Math.abs(fx - 0.5) > 0.38 ? 0.12 : 0) - yy / 90;
  }, 0.6);
  box(31, 64, 38, 3.4, MATS, 0.6, -0.2);
  for (let x = 32; x < 68; x += 1.6) line(x, 64.6, x - 0.3, 66, MATS.r[x % 3 < 1.5 ? 8 : 19], 1);
  line(33, 67, 31, 68, IG.r[16], 1);
  for (let x = 34; x < 66; x += 3) line(x, 66.6, x - 1, 68.4, IG.r[x % 2 ? 16 : 22], 1);
});

function scene(f, t) {
  const sw = Math.sin(TAU * t);
  for (const [x0, ph] of [[42, 0], [52, 0.35], [61, 0.68]]) {
    const p = wrap(t + ph);
    for (let k = 0; k < 13; k += 0.3) {
      const y = 38 - p * 24 + k;
      if (y > 38 || y < 7) continue;
      const x = x0 + 2.3 * Math.sin(y * 0.45 + ph * 9);
      dot(x, y, k < 4 ? A : B, k > 1.5 && k < 11 ? 2 : 1); dot(x + 0.9, y, C, 1);
    }
  }
  const stem = (i, n, v, r) => {
    const u = i / (n - 1) - 0.5;
    const bx = 20 + u * 18, wx = 20 + u * 10;
    const tx = 20 + u * 26 + sw * (1.6 + hash(i + n, 2)), ty = 5 + hash(i + n, 1) * 8 + Math.abs(u) * 6;
    const mx = (wx + tx) / 2 - sw * 0.5, my = (44 + ty) / 2;
    const by = 65 - hash(i + n, 3) * 3;
    for (const [dx, k] of [[0, v], [r, v - 8]]) {
      line(bx + dx, by, wx + dx, 44, IG.r[k], 2);
      line(wx + dx, 44, mx + dx, my, IG.r[k], 2);
      line(mx + dx, my, tx + dx * 0.4, ty, IG.r[k + 2], 1);
    }
    dot(tx, ty, IG.r[30], 2);
    ell(bx + 0.4, by, 0.8, 0.5, MATS, 0.3);
  };
  part(() => { for (let i = 0; i < 17; i++) stem(i, 17, i % 2 ? 11 : 15, 0.55); }, IG.r[2]);
  for (let i = 0; i < 9; i++) part(() => { stem(i, 9, i % 3 === 0 ? 27 : i % 3 === 1 ? 19 : 23, 0.75); }, IG.r[4]);
  part(() => {
    area(11.5, 38, 29.5, 47, (lx, ly, X, Y) => {
      const d = Math.sin(cl((lx - 12) / 17) * Math.PI) * 2;
      const v = (ly - 38.6 - d) / 5.6;
      if (v < 0 || v > 1) return 0;
      const red = Math.floor((lx + ly * 0.45) / 3) % 2;
      return pick(red ? RED : WHT, 0.82 - v * 0.55 - (lx - 20) / 90 + (wrap(v * 3) < 0.18 ? -0.18 : 0), X, Y);
    });
  });
  part(() => {
    cap(27, 42, 33 + sw, 48, 1, 0.8, RED); cap(26, 43, 28 + sw, 51, 1, 0.8, WHT, 0.05);
    ell(30, 40, 3, 2.4, RED); ell(26, 39, 2.5, 2.1, WHT, 0.1); ell(28, 42, 1.9, 1.9, RED, 0.1);
  });
  put(mats);
  const wx = 34 + 30 * ease(t < 0.5 ? t * 2 : 2 - t * 2);
  part(() => cap(34, 47, wx, 47, 0.9, 0.9, IG, 0.12));
  part(() => { box(wx - 2, 45, 5, 5, WOD, 1, 0.05); ell(wx + 0.5, 47.5, 1, 1, WOD.r[5]); });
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
return rush_grass_bundle_hi;
},
function(){
const gift_bundle_claim_hi = (() => {
// 一括受け取りボタン　12fps・48コマ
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
function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }

const GRN = mat("08200f 173f2c 22673a 369447 62bd50 aee372 eaffc0", "");
const GLD = mat("5a3408 7a4a10 b97a17 eaaa22 ffd447 fff3a8 ffffff", "brush");
const RED = mat("3e0814 94192c cc2a34 ee4b41 ff8a6a ffd0bc");
const BLU = mat("101c44 23489a 2f73cc 51a5ea a8dcff e8f8ff");
const PNK = mat("5c1a3c 8c2f5c c4507c ee7ea0 ffaec0 ffdbe2");
const TEA = mat("0f3b4a 15636b 1f918c 45bdaa a8ead0");
const K = hex("#251728"), W = hex("#ffffff");

const gift = (x, y, s, m, rib) => {
  const w = Math.max(4, 16 * s), h = Math.max(3, 12 * s);
  const l = x - w / 2, tp = y - h / 2, mx = x - 1;
  part(() => {
    box(l + 1, tp + 2, w - 2, h - 2, m, 0.8, -0.04);
    rect(mx, tp + 2, 2, h - 2.4, (lx, ly, X, Y) => pick(rib, lx < mx + 0.3 ? 0.75 : 0.55, X, Y));
    box(l, tp, w, Math.max(2, 4 * s), m, 0.7, 0.12);
    line(l + 1, tp + Math.max(2, 4 * s), l + w - 2, tp + Math.max(2, 4 * s), m.r[6], 1);
    rect(mx, tp, 2, Math.max(2, 4 * s) - 0.5, rib.r[26]);
    ell(x - 3 * s - 1, tp - 1, 3 * s, 2 * s, rib, 0.08);
    ell(x + 3 * s, tp - 1, 3 * s, 2 * s, rib, -0.08);
    ell(x - 3 * s - 1, tp - 1, 1.3 * s, 0.8 * s, rib.r[9]);
    ell(x + 3 * s, tp - 1, 1.3 * s, 0.8 * s, rib.r[7]);
    box(mx - 0.2, tp - 2 * s - 0.2, 2.4, 2.4 * s, rib, 0.6 * s, 0.2);
  });
};
const button = squash => spr(() => {
  box(9, 52, 54, 15, GRN, 4, -0.35);
  box(9, 50 + squash, 54, 14 - squash, GRN, 4, 0.05, 2);
  box(12, 51.5 + squash, 48, 6, GRN, 3, 0.16, 1.2);
  for (let x = 14; x < 58; x += 0.45) dot(x, 52.5 + squash, GRN.r[29], 1);
  ell(36, 53 + squash, 13.6, 3.4, GRN, 0.22);
  ell(36, 53.3 + squash, 12, 2.7, GRN, -0.4);
  ell(36, 53.7 + squash, 10, 1.9, K);
});
const buttons = [button(0), button(2)];
const coin = squash => spr(() => { ell(36, 60 + squash * 0.5, 3.6, 3.1, GLD); ell(36, 60 + squash * 0.5, 2.2, 1.9, GLD, 0.15); });
const coins = [coin(0), coin(2)];
const arrow = spr(() => {
  part(() => {
    box(33, 25, 7.4, 10, GLD, 1, 0.06);
    poly([[27, 34], [46, 34], [36.5, 43]], GLD, lx => lx < 34 ? 0.76 : lx > 39 ? 0.42 : 0.6, 1.4);
    line(33.6, 26, 33.6, 33, GLD.r[30], 1);
  });
}, 0);

function scene(f, t) {
  const hitP = wrap(t * 3);
  const k = hitP < 0.18 ? 1 : 0, squash = k * 2;
  put(buttons[k]); put(coins[k]);
  for (const x of [18, 54]) star(x, 59 + squash, 2, W, GRN.r[27]);
  put(arrow, 0, 2 * Math.sin(TAU * t * 2));
  for (const [x0, y0, ph, m, rib] of [[14, 20, 0, RED, GLD], [36, 12, 1 / 3, BLU, PNK], [58, 20, 2 / 3, PNK, TEA]]) {
    const p = wrap(t - ph + 0.45);
    if (p < 0.12) {
      gift(x0, y0, 0.35 + 0.65 * ease(p / 0.12), m, rib);
      if (p < 0.08) star(x0 + 7, y0 - 7, 2);
    } else if (p < 0.6) {
      gift(x0, y0 + Math.sin(TAU * t * 3 + ph * 9), 1, m, rib);
    } else if (p < 0.95) {
      const q = (p - 0.6) / 0.35, e = q * q;
      const x = x0 + (36 - x0) * e, y = y0 + (50 - y0) * e - Math.sin(q * Math.PI) * 5;
      line(x + (x0 - 36) * 0.22, y - 8, x + (x0 - 36) * 0.35, y - 12, GLD.r[25], 2);
      line(x, y - 9, x, y - 12, GLD.r[28], 1);
      gift(x, y, 1 - 0.65 * e, m, rib);
    }
  }
  if (hitP < 0.55) {
    for (let i = 0; i < 6; i++) {
      const an = Math.PI + 0.12 + i * (Math.PI - 0.24) / 5;
      const r = 10 + hitP * 36;
      const x = 36 + Math.cos(an) * r * 0.95, y = 52 + Math.sin(an) * r * 0.55;
      if (hitP < 0.3) part(() => {
        poly([[x, y - 4.2], [x + 1.3, y - 1.3], [x + 4.2, y - 1], [x + 1.9, y + 1], [x + 2.7, y + 3.7], [x, y + 2.1], [x - 2.7, y + 3.7], [x - 1.9, y + 1], [x - 4.2, y - 1], [x - 1.3, y - 1.3]], GLD, 0.66, 0.9);
        ell(x - 0.5, y - 0.6, 1, 1, GLD.r[30]);
      }, GLD.r[3]);
      else star(x, y, 1);
    }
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
return gift_bundle_claim_hi;
},
function(){
const coin_shower_effect_hi = (() => {
// コインの雨　12fps・48コマ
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

const GLD = mat("4a2a08 7a4a10 b97a17 eaaa22 ffd447 fff3a8 ffffff", "");
const G = GLD.r, W = hex("#ffffff");
const coin = (x, y, r, ph) => {
  const c = Math.cos(ph), w = Math.max(1.2, Math.abs(c) * r);
  const front = c >= 0;
  part(() => {
    const e = (1 - Math.abs(c)) * 2;
    ell(x + e, y, w, r, G[9]);
    ell(x + e * 0.5, y, w, r, G[12]);
    ell(x, y, w, r, GLD, front ? 0.04 : -0.1);
    if (w > 2.6) {
      ell(x, y, w * 0.74, r * 0.74, G[front ? 11 : 9]);
      ell(x + 0.25, y + 0.3, w * 0.7, r * 0.7, GLD, front ? 0.12 : -0.02);
      const s = w / r;
      if (front) {
        poly([[x, y - r * 0.46], [x + r * 0.13 * s, y - r * 0.13], [x + r * 0.46 * s, y - r * 0.1], [x + r * 0.2 * s, y + r * 0.12], [x + r * 0.3 * s, y + r * 0.44], [x, y + r * 0.25], [x - r * 0.3 * s, y + r * 0.44], [x - r * 0.2 * s, y + r * 0.12], [x - r * 0.46 * s, y - r * 0.1], [x - r * 0.13 * s, y - r * 0.13]], GLD, 0.86, 0.6);
      } else {
        box(x - w * 0.36, y - r * 0.36, Math.max(1.2, w * 0.72), r * 0.72, GLD, 0.5, 0.1, 0.5);
        line(x - w * 0.2, y, x + w * 0.2, y, G[9], 2);
      }
      for (let i = 0; i < 20; i++) dot(x + Math.cos(i * TAU / 20) * w * 0.86, y + Math.sin(i * TAU / 20) * r * 0.86, G[i > 8 && i < 16 ? 29 : 13], 1);
      dot(x - w * 0.55, y - r * 0.55, W, 3);
    }
  }, G[3]);
};
const pile = spr(() => {
  const list = [[10, 62], [19, 60], [28, 63], [37, 59], [46, 63], [55, 60], [63, 62], [14, 65], [23, 65], [33, 65], [42, 65], [51, 65], [59, 65]];
  for (const [x, y] of list) part(() => {
    ell(x, y + 1.1, 6.1, 2.5, GLD, -0.3);
    for (let k = -4.5; k <= 4.5; k += 1.2) line(x + k, y + 1.4 + Math.sqrt(1 - (k / 6.1) ** 2) * 1, x + k, y + 1.9 + Math.sqrt(1 - (k / 6.1) ** 2) * 1.4, G[7], 1);
    ell(x, y, 6.1, 2.5, GLD, 0.02);
    ell(x, y, 4.4, 1.7, G[11]);
    ell(x + 0.2, y + 0.2, 4, 1.45, GLD, 0.14);
    line(x - 3.6, y - 0.9, x - 1.4, y - 1.4, G[31], 1);
  }, G[3]);
}, 0);

function scene(f, t) {
  for (let i = 0; i < 9; i++) {
    const x = 8 + i * 7, y = 4 + wrap(t * 3 + hash(i, 9)) * 40;
    line(x, y, x, y + 2, G[23], 1); line(x, y + 2, x, y + 4.4, G[27], 2);
  }
  put(pile);
  const list = [[13, 0.0, 7], [28, 0.55, 8], [45, 0.25, 7.5], [59, 0.72, 7], [21, 0.34, 6.5], [52, 0.9, 6.5], [36, 0.82, 7], [36, 0.3, 6], [11, 0.55, 5.5], [62, 0.2, 5.5]];
  list.forEach(([x, ph, r], i) => {
    const p = wrap(t + ph);
    let y, dx = 0;
    if (p < 0.6) { const q = p / 0.6; y = 11 + 44 * q * q; }
    else if (p < 0.86) { const q = (p - 0.6) / 0.26; y = 55 - Math.sin(q * Math.PI) * 13; dx = q * (i % 2 ? 4 : -4); }
    else { const q = (p - 0.86) / 0.14; y = 55 + 7 * q; dx = (i % 2 ? 4 : -4) * (1 + q * 0.3); }
    const rr = p < 0.08 ? r * (0.5 + p * 6) : p > 0.9 ? r * (1 - (p - 0.9) * 5) : r;
    coin(cl(x + dx, 11, 61), y, rr, TAU * (t * 3 + i * 0.17));
  });
  for (let i = 0; i < 9; i++) {
    const p = wrap(t * 2 + hash(i, 3));
    if (p > 0.45) continue;
    star(7 + hash(i, 4) * 58, 8 + hash(i, 5) * 48, p < 0.12 ? 1 : p < 0.3 ? 3 : 2);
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
return coin_shower_effect_hi;
},
function(){
const sai_weapon_hi = (() => {
// 琉球の釵　12fps・48コマ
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
function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }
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
const GLD = mat("5a3408 7a4a10 b97a17 eaaa22 ffd447 fff3a8", "brush");
const NAV = mat("0a0c24 0e1030 181c48 262d68 39468c 6070b4 a8b8f0", "cloth");
const W = hex("#ffffff");

function scene(f, t) {
  const spin = t < 0.5 ? 1 : Math.cos(TAU * ease((t - 0.5) * 2));
  const wv = Math.max(0.12, Math.abs(spin));
  const glint = t < 0.5 ? -10 + t * 2 * 48 : -99;
  const sai = (cx, cy, a, lag) => {
    const sv = Math.sign(spin) || 1;
    part(() => uv(cx, cy, a, -9, 11, -12 * wv, 12 * wv, (u, v, X, Y) => {
      const av = Math.abs(v) / wv;
      let center = 0, th;
      if (u < -3) {
        const q = (u + 9) / 6; center = 8 * Math.sqrt(q); th = 2.6;
        if (av <= center + th * 0.4) return pick(SLV, (v * sv < 0 ? 0.7 : 0.4) - (av - center) * 0.05, X, Y);
      } else { center = 8 + (u > 6 ? (u - 6) * 0.5 : 0); th = u > 7 ? 1.6 - (u - 7) * 0.14 : 1.7; }
      if (Math.abs(av - center) > th) return 0;
      const n = (av - center) / th * (v < 0 ? -1 : 1) * sv;
      return pick(SLV, lt(0, n * 0.9, Math.sqrt(1 - n * n * 0.8)) + (Math.abs(n + 0.4) < 0.18 ? 0.2 : 0), X, Y);
    }));
    part(() => uv(cx, cy, a, -7, 31, -2.7, 2.7, (u, v, X, Y) => {
      const h = u > 22 ? 2.7 * (31 - u) / 9 + 0.4 : 2.7;
      if (Math.abs(v) > h) return 0;
      const g = Math.abs(u - glint + lag);
      if (g < 2.2) return W;
      if (g < 3.6) return SLV.r[29];
      const n = v / h;
      return pick(SLV, n < -0.55 ? 0.96 : n < -0.12 ? 0.72 : n < 0.12 ? 0.9 : n < 0.62 ? 0.46 : 0.28, X, Y);
    }));
    part(() => uv(cx, cy, a, -25, -8, -3.1, 3.1, (u, v, X, Y) => {
      const k = wrap((u + v * 0.9 * sv) / 3.4), j = wrap((u - v * 0.9 * sv) / 3.4);
      const n = v / 3.1;
      let l = lt(0, n * 0.95, Math.sqrt(1 - n * n * 0.9)) * 0.8;
      if (k < 0.18) l -= 0.3; else if (k < 0.36) l += 0.14;
      else if (j < 0.14) l -= 0.14;
      return pick(NAV, l, X, Y);
    }));
    part(() => {
      uv(cx, cy, a, -10, -6, -4, 4, (u, v, X, Y) => pick(GLD, 0.66 - v * 0.09 + (u > -7 ? -0.16 : u < -9 ? 0.14 : 0), X, Y));
      uv(cx, cy, a, -26.5, -24.5, -3.4, 3.4, (u, v, X, Y) => pick(GLD, 0.6 - v * 0.09, X, Y));
    });
    const px0 = cx - Math.cos(a) * 27, py0 = cy - Math.sin(a) * 27;
    part(() => { ell(px0, py0, 3.4, 3.4, GLD); ell(px0 - 1, py0 - 1.2, 0.9, 0.7, GLD.r[31]); });
  };
  sai(47, 38, -Math.PI / 2 - 0.7, 4);
  sai(25, 38, -Math.PI / 2 + 0.7, 0);
  if (t > 0.5 && Math.abs(spin) < 0.75) {
    for (let an = 0; an < 1.1; an += 0.025) {
      const c = Math.cos(an - 0.5) * 30, s = Math.sin(an - 0.5) * 12;
      const w = an > 0.25 && an < 0.85 ? 2 : 1;
      dot(36 + c, 40 + s, SLV.r[18], w); dot(36 - c, 40 + s, SLV.r[18], w);
    }
  }
  if (t > 0.38 && t < 0.58) { const r = t < 0.43 ? 2 : t < 0.52 ? 4 : 2; star(52, 12, r, W, SLV.r[20]); star(20, 12, r - 1, W, SLV.r[20]); }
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
return sai_weapon_hi;
},
function(){
const katsuobushi_shaver_hi = (() => {
// 鰹節削り器　12fps・48コマ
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

const WOD = mat("22100c 4a2418 754024 a26030 cb8a47 efbb72 ffe4b0", "wood");
const BSH = mat("1c0a06 4a2418 754024 a26030 cb8a47 e8b87c", "stone");
const SLV = mat("333a58 7a86a8 aab8d4 d6e2f4 ffffff", "brush");
const GLD = mat("5a3408 b97a17 eaaa22 ffd447 fff3a8", "");
const SHV = mat("7c3040 a8485c d8707c f49c98 ffc4b4 ffe6d8 fff8f0", "");
const ORG = mat("7c2e14 b74a18 ea701c ff9a30", "stone");
const RED = mat("3e0814 94192c cc2a34 ee4b41", "stone");
const GRY = hex("#7b859c"), H1 = hex("#f4d6a0"), H2 = hex("#dfb47c");

const flake = v => (x, y) => part(() => {
  if (v === 0) { ell(x, y, 3.3, 1.7, SHV, 0.14); line(x - 2.2, y, x + 1, y - 0.9, SHV.r[29], 1); line(x - 0.5, y + 0.8, x + 2.2, y + 0.2, SHV.r[13], 1); }
  else if (v === 1) { cap(x - 3, y + 1, x, y - 1, 0.9, 1, SHV, 0.05); cap(x, y - 1, x + 3, y, 1, 0.7, SHV, 0.16); line(x - 2, y + 0.4, x + 2, y - 0.6, SHV.r[28], 1); }
  else { ell(x, y, 2.3, 2.3, SHV); ell(x + 0.5, y + 0.5, 1.3, 1.2, SHV.r[9]); ell(x + 0.2, y + 0.2, 0.8, 0.7, SHV.r[23]); }
}, SHV.r[4]);
const flakes = [0, 1, 2].map(v => spr(() => flake(v)(30, 30), 0));

const chest = spr(() => {
  part(() => {
    poly([[10, 36], [56, 36], [62, 43], [5, 43]], WOD, (lx, ly) => 0.82 - (ly - 36) / 60 - (lx - 33) / 300, 0.6);
    box(5, 43, 58, 22, WOD, 1.2, -0.04);
    for (let y = 47; y < 62; y += 5) line(8, y, 58, y + 1, WOD.r[9], 1);
    box(59.5, 44, 3, 20, WOD, 0.6, -0.22);
  });
  part(() => { box(5, 65, 8, 3, WOD, 0.8, -0.1); box(55, 65, 8, 3, WOD, 0.8, -0.18); });
  part(() => {
    poly([[24, 38], [46, 38], [48, 41], [22, 41]], WOD, 0.22, 0.4);
    box(24, 39, 23, 3, SLV, 0.5, 0.12, 0.7);
    line(24.5, 39.2, 46, 39.2, SLV.r[31], 1);
  });
  part(() => box(10, 48, 38, 7, WOD, 0.6, -0.42));
  for (let i = 0; i < 17; i++) {
    const row = i < 9 ? 0 : i < 14 ? 1 : 2;
    const x = row === 0 ? 13 + i * 4 : row === 1 ? 18 + (i - 9) * 6 : 24 + (i - 14) * 7;
    flake(i % 3)(x, 53 - row * 2.6 + (i % 2));
  }
  part(() => {
    box(8, 55, 43, 9, WOD, 0.8, 0.12);
    box(10.5, 56.6, 38, 6, WOD, 0.6, 0.02, 0.7);
    line(11, 56.8, 47.5, 56.8, WOD.r[9], 1);
  });
  part(() => { ell(29.5, 60, 3.5, 2.7, GLD); ell(29.5, 60, 1.7, 1.3, GLD, 0.15); });
}, 0);

function scene(f, t) {
  const bx = 33 + 9 * Math.sin(TAU * t * 2);
  put(chest);
  part(() => uv(bx, 28, -0.16, -19, 19, -10, 7, (u, v, X, Y) => {
    const h = 8.5 * Math.sqrt(Math.max(0, 1 - (u * u) / 400)) + (u > 0 ? 0.8 : 0);
    if (v < -h || v > Math.min(h, 7)) return 0;
    if (v > 5) return pick(u < -6 ? ORG : RED, 0.72 - (v - 5) * 0.12 + Math.sin(u * 2.2 + v) * 0.12, X, Y);
    const q = v / h;
    const n = vn(u * 0.55, v * 0.8), g = Math.sin(v * 1.5 + vn(u * 0.25, v * 0.3) * 6);
    let l = lt(u / 30, q * 0.9, Math.sqrt(1 - cl(q * q * 0.85))) * 0.82 + (g > 0.82 ? -0.14 : 0);
    if (q < -0.3 && n > 0.66) l += 0.2;
    return pick(BSH, l, X, Y);
  }));
  line(bx - 12, 26, bx - 5, 23, H1, 2); line(bx - 2, 22, bx + 7, 20, H2, 1);
  const c = Math.cos(TAU * t * 2);
  if (c > 0.5) { line(bx - 25, 26, bx - 21, 25, GRY, 2); line(bx - 24, 31, bx - 21, 30, GRY, 2); }
  if (c < -0.5) { line(bx + 22, 22, bx + 26, 21, GRY, 2); line(bx + 22, 28, bx + 25, 27, GRY, 2); }
  for (let k = 0; k < 3; k++) {
    const p = wrap(t * 2 + k / 3);
    const x = 47 + p * 15 + 2 * Math.sin(p * TAU * 2 + k), y = 40 + p * p * 22 - Math.sin(p * Math.PI) * 5;
    put(flakes[k], x - 30, y - 30);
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
return katsuobushi_shaver_hi;
}
]);
