window.pixelBatch("3191-mono",[
function(){
const kyudo_bow_mono = (() => {
  // 弓道の和弓
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

const key = [[98, 8], [86, 20], [66, 42], [52, 68], [46, 96], [48, 114], [56, 130], [72, 141], [90, 146]].map(q => [q[0], 12 + (q[1] - 8) * .93]);
function cr(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [0, 1].map(k => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
}
const bp = [];
for (let i = 0; i < key.length - 1; i++) {
  const p0 = key[Math.max(0, i - 1)], p1 = key[i], p2 = key[i + 1], p3 = key[Math.min(key.length - 1, i + 2)];
  for (let k = 0; k < 8; k++) bp.push(cr(p0, p1, p2, p3, k / 8));
}
bp.push(key[key.length - 1]);
const n = bp.length, rad = i => 2.2 + 3.2 * Math.sin(Math.PI * i / (n - 1));
for (let i = 0; i < n - 1; i++) put(cap(bp[i][0], bp[i][1], bp[i + 1][0], bp[i + 1][1], rad(i), rad(i + 1)), 2, 0);
for (let i = 4; i < n - 4; i += 2) px(bp[i][0] - rad(i) * .45, bp[i][1], 1);
// 握り革
const g0 = 40, g1 = 54, gp = bp.slice(g0, g1 + 1);
for (let i = 0; i < gp.length - 1; i++) ln(gp[i][0], gp[i][1], gp[i + 1][0], gp[i + 1][1], 12, 2);
for (let i = 0; i < gp.length - 1; i++) ln(gp[i][0], gp[i][1], gp[i + 1][0], gp[i + 1][1], 8, 1);
for (let i = 1; i < gp.length - 1; i += 2) { const p = gp[i]; ln(p[0] - 3, p[1] - 1, p[0] + 3, p[1] + 1, 1, 2); }
for (const p of [key[0], key[key.length - 1]]) put(ell(R(p[0]), R(p[1]), 3, 3), 2, 0);
const A = key[0], B = key[key.length - 1];
return run(f => {
  let amp = 0;
  if (f >= 18 && f < 24) amp = 14 * smooth(18, 24, f);
  else if (f >= 24 && f < 56) amp = 14 * Math.exp(-(f - 24) / 6) * cos(0.95 * (f - 24));
  const pts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([A[0] + (B[0] - A[0]) * t + amp * sin(PI * t), A[1] + (B[1] - A[1]) * t]); }
  pl(pts, 3, 2); pl(pts, 1, 1);
  for (const p of [A, B]) put(ell(p[0], p[1], 3, 3), 2, 0);
});

})();
return kyudo_bow_mono;
},
function(){
const line_marker_mono = (() => {
  // ライン引き
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

// ハンドル
ln(40, 74, 12, 18, 6, 2); ln(39, 72, 13, 19, 1, 1);
put(rr(2, 10, 24, 10, 4), 2, 0); fr(6, 12, 14, 1, 1);
// 粉入れ箱
put(poly([[32, 58], [112, 58], [126, 106], [28, 106]]), (x, y) => {
  if (y > 76 && y < 80) return 1;
  return bay(x, y) < 4 + (x - 28) / 98 * 5 + (y - 58) / 48 * 2 ? 2 : 1;
}, 3);
put(rr(38, 48, 72, 14, 5), 1, 3);
put(ell(74, 53, 20, 3), 2, 0);
for (let x = 40; x < 118; x += 10) px(x, 70, 1);
// 出口
put(poly([[118, 96], [136, 100], [136, 108], [122, 108]]), D(12), 2);
// 軸
ln(46, 122, 118, 122, 5, 2);
const wheel = (cx, cy, a0) => {
  put(ell(cx, cy, 20, 20), 2, 0);
  put(ell(cx, cy, 14, 14), 1, 0);
  for (let k = 0; k < 6; k++) { const a = a0 + k * PI / 3; ln(cx, cy, cx + 14 * cos(a), cy + 14 * sin(a), 2, 2); }
  put(ell(cx, cy, 4, 4), 2, 0); put(ell(cx, cy, 1, 1), 1, 0);
  put(ringm(cx, cy, 14, 14, 1), 2, 0);
};
return run(f => {
  const a0 = f / 60 * PI / 3;
  wheel(46, 122, a0); wheel(116, 122, a0);
  for (let k = 0; k < 6; k++) {
    const u = ((f + k * 5) % 30) / 30;
    const x = 130 + 8 * u + 3 * sin(u * 9 + k), y = 112 + 28 * u * (.5 + .5 * u), r = 5 - 4 * u;
    if (r >= 2.6) put(ell(R(x), R(y), R(r), R(r)), 1, 1);
    else if (r >= 1.2) put(ell(R(x), R(y), 1, 1), 2, 0);
  }
});

})();
return line_marker_mono;
},
function(){
const gym_mat_mono = (() => {
  // 体操マット
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

const T0 = [[14, 72], [92, 44], [142, 64], [64, 98]];
const B0 = [[14, 100], [64, 126], [142, 92]];
return run(f => {
  const dip = R(8 * sin(PI * clamp((f - 10) / 30, 0, 1)));
  const tp = T0.map(q => [q[0], q[1] + dip]);
  // 左面
  put(poly([tp[0], tp[3], B0[1], B0[0]]), (x, y) => ((x % 12) === 0 && y > tp[0][1] + 6) ? 2 : (bay(x, y) < 3 ? 2 : 1), 3);
  // 右面
  put(poly([tp[3], tp[2], B0[2], B0[1]]), (x, y) => bay(x, y) < 8 ? 2 : 1, 3);
  // 持ち手ループ
  put(ringm(112, 100 + R(dip * .5), 9, 7, 3), D(13), 1);
  fr(112 - 11, 100 + R(dip * .5) - 1, 4, 3, 2); fr(112 + 8, 100 + R(dip * .5) - 1, 4, 3, 2);
  // 天面
  const cx = 78, cy = 71 + dip;
  put(poly(tp), (x, y) => {
    const dd = Math.hypot((x - cx) / 38, (y - cy) / 15);
    const d = (dd < 1 ? (1 - dd) * dip * .9 : 0) + .6;
    if (((x - 3) % 15 === 0) && ((y - cy) % 9 === 0)) return 2;
    return bay(x, y) < d ? 2 : 1;
  }, 3);
  // 縫い目（点線）
  for (let t = 0; t < 1; t += .06) {
    const a = [tp[0][0] + (tp[1][0] - tp[0][0]) * t, tp[0][1] + (tp[1][1] - tp[0][1]) * t];
    px(a[0] + 8 + 3 * t, a[1] + 7 - 1 * t, 2);
    const b = [tp[3][0] + (tp[2][0] - tp[3][0]) * t, tp[3][1] + (tp[2][1] - tp[3][1]) * t];
    px(b[0] - 6, b[1] - 6 + 2 * t, 2);
  }
  // タフト（へこみ）
  for (const [qx, qy] of [[52, 66], [78, 76], [104, 66], [70, 58], [96, 56]]) { put(ell(qx, qy + dip, 2, 1), 2, 0); }
  if (f > 12 && f < 36) { spark(120, 58 + dip, 2); }
});

})();
return gym_mat_mono;
},
function(){
const ball_cart_mono = (() => {
  // ボールかご
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

// 脚
tube(40, 112, 24, 140, 3); tube(116, 112, 132, 140, 3);
tube(40, 138, 116, 138, 2);
tube(36, 116, 124, 134, 1, 1); tube(120, 116, 38, 134, 1, 1);
for (const x of [22, 134]) { put(ell(x, 143, 5, 5), 1, 2); fr(x - 1, 142, 2, 2, 2); }
const ballFill = (cx, cy, rot) => (x, y) => {
  const dx = x - cx, dy = y - cy, ang = Math.atan2(dy, dx) - 0.045 * Math.hypot(dx, dy) + rot;
  let u = ((ang / (2 * PI) * 3) % 1 + 1) % 1;
  if (u < .05) return 2;
  const sec = Math.floor(((ang / (2 * PI) * 3) % 3 + 3) % 3);
  return bay(x, y) < [0, 3, 8][sec] ? 2 : 1;
};
return run(f => {
  const bulge = R(3 * sin(2 * PI * f / 60));
  // ボール
  const balls = [[38, 56], [78, 48], [118, 56]];
  balls.forEach((b, i) => {
    const jump = R(5 * Math.abs(sin(2 * PI * f / 30 + i * 1.4)));
    const cy = b[1] - jump;
    put(ell(b[0], cy, 17, 17), ballFill(b[0], cy, i), 2);
  });
  // かご
  put(poly([[16, 72], [140, 72], [128 + bulge, 120], [28 - bulge, 120]]), (x, y) => (((x + y) % 6 === 0) || ((x - y + 300) % 6 === 0)) ? 1 : (bay(x, y) < 9 + (x - 16) / 124 * 3 ? 2 : 1), 3);
  put(rr(12, 64, 132, 11, 4), 1, 3);
  put(rr(24, 116, 108, 7, 3), 1, 2);
});

})();
return ball_cart_mono;
},
function(){
const starter_pistol_mono = (() => {
  // 競技用ピストル
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

const A = -0.25, PVT = [70, 78];
return run(f => {
  const rec = (f >= 12 && f < 15) ? -3 : (f >= 15 && f < 18 ? -1 : 0);
  const c = cos(A), s = sin(A);
  const T = (x, y) => [PVT[0] + (x - PVT[0]) * c - (y - PVT[1]) * s + rec, PVT[1] + (x - PVT[0]) * s + (y - PVT[1]) * c + 8];
  const Tp = p => p.map(q => T(q[0], q[1]));
  const loc = (x, y) => { const dx = x - PVT[0] - rec, dy = y - PVT[1] - 8; return [PVT[0] + dx * c + dy * s, PVT[1] - dx * s + dy * c]; };
  // 引き金
  const pull = (f >= 8 && f < 13) ? 4 : 0;
  // グリップ
  put(poly(Tp([[34, 72], [66, 72], [58, 130], [28, 128]])), (x, y) => { const [lx, ly] = loc(x, y); return ((lx % 4 === 0) && (ly % 4 === 0)) ? 1 : (bay(x, y) < 13 ? 2 : 1); }, 2);
  // フレーム
  put(poly(Tp([[28, 64], [104, 64], [100, 76], [62, 80], [30, 78]])), D(6), 2);
  // 用心金
  const g = []; for (let a = 0; a <= 180; a += 20) g.push([81 + 16 * cos(a * PI / 180), 76 + 12 * sin(a * PI / 180)]);
  pl(Tp(g), 5, 2); pl(Tp(g), 1, 1);
  { const a = T(80, 78 + 0), b = T(76 - pull * .3, 90 - pull * .5); ln(a[0], a[1], b[0], b[1], 3, 2); }
  // スライド
  put(poly(Tp([[28, 38], [122, 38], [132, 46], [132, 66], [28, 66]])), (x, y) => { const [lx, ly] = loc(x, y); if (ly >= 42 && ly < 46 && lx > 40) return 1; return bay(x, y) < 3 + (ly - 38) / 28 * 5 ? 2 : 1; }, 3);
  for (let lx = 34; lx < 50; lx += 3) { const a = T(lx, 44), b = T(lx, 62); ln(a[0], a[1], b[0], b[1], 1, 2); }
  put(poly(Tp([[126, 42], [140, 44], [140, 62], [126, 64]])), D(13), 2);
  put(poly(Tp([[20, 36], [30, 36], [32, 28], [24, 26]])), 2, 0);
  // 発砲
  const M = T(138, 53);
  if (f >= 12 && f < 15) spark(M[0] + 1, M[1], 6 - (f - 12) * 2);
  if (f >= 12 && f < 46) {
    const u = (f - 12) / 34, r = 2 + 8 * Math.pow(sin(PI * Math.min(1, u * 1.05)), .7);
    const ox = M[0] - 3 + 3 * u, oy = M[1] - 8 - 16 * u;
    if (u < .97) {
      for (const [dx, dy, k] of [[0, 0, 1], [-7, 5, .75], [7, 6, .65]]) { const rr_ = R(r * k); if (rr_ >= 2) put(ell(R(ox + dx), R(oy + dy), rr_, rr_), 1, rr_ > 4 ? 2 : 1); }
    }
  }
});

})();
return starter_pistol_mono;
},
function(){
const tamaire_basket_mono = (() => {
  // 玉入れのかご
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

const full = [], back = [], front = [];
for (let a = 0; a <= 360; a += 15) full.push([78 + 44 * cos(a * PI / 180), 30 + 11 * sin(a * PI / 180)]);
for (let a = 180; a <= 360; a += 15) back.push([78 + 44 * cos(a * PI / 180), 30 + 11 * sin(a * PI / 180)]);
for (let a = 180; a >= 0; a -= 15) front.push([78 + 44 * cos(a * PI / 180), 30 + 11 * sin(a * PI / 180)]);
// ポールと台
put(ell(78, 140, 32, 6), D(6), 2);
put(rr(74, 80, 9, 58, 2), cyl(74, 83, 0, 6), 2);
put(rr(66, 126, 24, 12, 3), 1, 2);
return run(f => {
  const sway = f >= 28 ? R(3 * Math.exp(-(f - 28) / 9) * sin((f - 28) * .8)) : 0;
  put(ell(78, 30, 42, 9), D(13), 0);
  pl(back, 6, 2); pl(back, 2, 1);
  // 玉
  let bx = 14, by = 132;
  if (f <= 26) { const u = f / 26; bx = 14 + 64 * u; by = 132 + (26 - 132) * u - 40 * 4 * u * (1 - u); }
  else if (f <= 36) { bx = 78; by = 26 + (f - 26) * 2.2; }
  if (f <= 36 || f >= 44) { if (f >= 44) { bx = 14; by = 132; } put(ell(R(bx), R(by), 7, 7), D(11), 2); px(bx - 3, by - 3, 1); px(bx - 2, by - 3, 1); px(bx - 3, by - 2, 1); }
  // 網
  const sp = [[34, 30]].concat(front.map(q => [q[0], q[1]]), [[122, 30], [88 + sway, 84], [68 + sway, 84]]);
  put(poly(sp), (x, y) => (((x + y) % 5 === 0) || ((x - y + 400) % 5 === 0)) ? 2 : (x > 84 && bay(x, y) < 2 ? 2 : 1), 2);
  pl(front, 6, 2); pl(front, 2, 1);
  put(rr(66 + sway, 80, 24, 8, 3), D(11), 2);
});

})();
return tamaire_basket_mono;
},
function(){
const cheering_megaphone_mono = (() => {
  // 応援メガホン
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

function mega(bx, by, a, sgn, dens, f, phase) {
  const d = [sgn * sin(a), -cos(a)], nv = [cos(a), sgn * sin(a)];
  const Ln = 112, w0 = 7, w1 = 19;
  const P = (t, v) => [bx + d[0] * Ln * t + nv[0] * v * (w0 + (w1 - w0) * t), by + d[1] * Ln * t + nv[1] * v * (w0 + (w1 - w0) * t)];
  const g = ((f + phase) % 30) / 30 * 1.3 - .15;
  put(poly([P(0, -1), P(1, -1), P(1, 1), P(0, 1)]), (x, y) => {
    const rx = x - bx, ry = y - by;
    const t = (rx * d[0] + ry * d[1]) / Ln, hw = w0 + (w1 - w0) * clamp(t, 0, 1);
    const v = (rx * nv[0] + ry * nv[1]) / hw;
    if (t > .78 && t < .9) return (t < .8 || t > .88) ? 2 : 1;
    if (t > g && t < g + .06) return 1;
    const u = (v + 1) / 2;
    return bay(x, y) < dens + 5 * u * u ? 2 : 1;
  }, 2);
  const ep = [], ip = [];
  for (let k = 0; k < 360; k += 20) {
    const c1 = cos(k * PI / 180), s1 = sin(k * PI / 180), cc = P(1, 0);
    ep.push([cc[0] + nv[0] * w1 * c1 + d[0] * 7 * s1, cc[1] + nv[1] * w1 * c1 + d[1] * 7 * s1]);
    ip.push([cc[0] + nv[0] * (w1 - 4) * c1 + d[0] * 4 * s1, cc[1] + nv[1] * (w1 - 4) * c1 + d[1] * 4 * s1]);
  }
  put(poly(ep), 1, 2); put(poly(ip), 2, 0);
  const cb = P(0, 0), bp = [];
  for (let k = 0; k < 360; k += 30) bp.push([cb[0] + nv[0] * w0 * cos(k * PI / 180) + d[0] * 3 * sin(k * PI / 180), cb[1] + nv[1] * w0 * cos(k * PI / 180) + d[1] * 3 * sin(k * PI / 180)]);
  put(poly(bp), 2, 0);
  return P(1, 0);
}
return run(f => {
  const u = (f % 30) / 30, bump = Math.pow(sin(PI * u), 4), a = .3 - .19 * bump;
  const m1 = mega(70, 142, a, -1, 8, f, 0);
  const m2 = mega(86, 142, a, 1, 3, f, 10);
  if (bump > .9) spark((m1[0] + m2[0]) / 2, m1[1] - 4, 6);
});

})();
return cheering_megaphone_mono;
},
function(){
const euphonium_horn_mono = (() => {
  // ユーフォニアム
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

const cx = 84, cy = 104;
// 巻き管
put(ringm(cx, cy, 36, 36, 14), (x, y) => { const u = Math.abs(Math.hypot(x - cx, y - cy) - 29) / 7; return bay(x, y) < 1 + 8 * u * u ? 2 : 1; }, 2);
put(ringm(cx, cy, 19, 19, 7), (x, y) => { const u = Math.abs(Math.hypot(x - cx, y - cy) - 15.5) / 3.5; return bay(x, y) < 1 + 8 * u * u ? 2 : 1; }, 2);
// ベル
put(poly([[98, 74], [97, 58], [90, 43], [80, 31], [74, 24], [138, 24], [132, 33], [124, 45], [118, 59], [116, 74]]), (x, y) => {
  const u = clamp((x - 74) / 64, 0, 1);
  if (Math.abs(u - .22) < .045 && y > 34) return 1;
  return bay(x, y) < 2 + 9 * u * u ? 2 : 1;
}, 2);
put(ell(106, 24, 33, 9), 1, 2);
put(ell(106, 25, 27, 6), D(14), 0);
// ピストン
put(rr(8, 90, 46, 14, 4), D(6), 2);
for (let i = 0; i < 3; i++) {
  const x = 10 + i * 15;
  put(rr(x, 52, 12, 44, 3), cyl(x, x + 12, 0, 6), 2);
  put(rr(x - 1, 46, 14, 8, 2), 1, 2);
}
tube(54, 98, 50, 98, 3);
return run(f => {
  for (let i = 0; i < 3; i++) {
    const s = 8 + i * 16, dy = (f >= s && f < s + 12) ? R(7 * sin(PI * (f - s) / 12)) : 0, x = 10 + i * 15;
    fr(x + 5, 24 + dy, 3, 22 - dy, 2);
    put(ell(x + 6, 22 + dy, 7, 4), 1, 2);
  }
  const t = f / 60;
  if (t > .1 && t < .6) spark(98 + 24 * (t - .1) / .5, 62 - 24 * (t - .1) / .5, 3);
});

})();
return euphonium_horn_mono;
},
function(){
const shogi_clock_mono = (() => {
  // 対局時計
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

const wood = (x, y) => { let d = 5 + (y - 44) / 90 * 2; if (((x * 3 + (y >> 2)) % 9) === 0) d += 3; return bay(x, y) < d ? 2 : 1; };
const faces = [[44, 92], [112, 92]];
function btn(x, top) {
  put(rr(x, top, 40, 40, 8), D(12), 2);
  fr(x + 6, top + 4, 26, 2, 1); fr(x + 4, top + 7, 2, 4, 1);
}
return run(f => {
  const pB = smooth(10, 12, f) - smooth(40, 42, f);
  btn(20, R(20 + 12 * (1 - pB)));
  btn(96, R(20 + 12 * pB));
  put(rr(10, 46, 136, 86, 10), wood, 3);
  put(rr(18, 132, 26, 8, 3), D(10), 2); put(rr(112, 132, 26, 8, 3), D(10), 2);
  put(rr(64, 58, 28, 10, 2), 1, 2);
  fr(70, 62, 16, 1, 2);
  faces.forEach(([cx, cy], i) => {
    put(ell(cx, cy, 29, 29), D(5), 2);
    put(ell(cx, cy, 24, 24), 1, 3);
    for (let k = 0; k < 12; k++) {
      const a = k * PI / 6, r0 = k % 3 === 0 ? 15 : 18;
      ln(cx + r0 * cos(a), cy + r0 * sin(a), cx + 21 * cos(a), cy + 21 * sin(a), k % 3 === 0 ? 3 : 2, 2);
    }
    let p;
    if (i === 0) p = clamp((f - 12) / 28, 0, 1);
    else p = f < 10 ? clamp((f + 18) / 28, 0, 1) : f >= 42 ? clamp((f - 42) / 28, 0, 1) : 1;
    const k = Math.floor(p * 12 + .0001);
    const ang = -PI / 2 + k * PI / 6;
    ln(cx, cy, cx + 16 * cos(ang), cy + 16 * sin(ang), 2, 2);
    const hang = i === 0 ? -PI / 3 : PI / 6;
    ln(cx, cy, cx + 10 * cos(hang), cy + 10 * sin(hang), 4, 2);
    put(ell(cx, cy, 3, 3), 2, 0); px(cx, cy, 1);
  });
});

})();
return shogi_clock_mono;
},
function(){
const championship_flag_mono = (() => {
  // 優勝旗
const S = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = S;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(S, S);
const out32 = new Uint32Array(img.data.buffer);
const BK = 0xff1a1010, WH = 0xfffbffff;
const base = new Uint8Array(S * S), cur = new Uint8Array(S * S);
let L = base;
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const D = n => (x, y) => bay(x, y) < n ? 2 : 1;
const GR = f => (x, y) => bay(x, y) < f(x, y) ? 2 : 1;
const R = Math.round, PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function mk(x0, y0, x1, y1, f) {
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(S - 1, Math.ceil(x1)); y1 = Math.min(S - 1, Math.ceil(y1));
  const w = Math.max(0, x1 - x0 + 1), h = Math.max(0, y1 - y0 + 1);
  const d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!f || f(x + x0, y + y0)) d[y * w + x] = 1;
  return { x0, y0, w, h, d };
}
const rect = (x, y, w, h) => mk(x, y, x + w - 1, y + h - 1);
const ell = (cx, cy, rx, ry) => mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2 <= 1);
function poly(p) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); }
  const n = p.length;
  return mk(a, b, c, e, (x, y) => {
    let ins = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  });
}
function cap(x0, y0, x1, y1, r0, r1) {
  if (r1 === undefined) r1 = r0;
  const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
  return mk(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
    return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r0 + (r1 - r0) * t + .3;
  });
}
function rr(x, y, w, h, r) {
  return mk(x, y, x + w - 1, y + h - 1, (px, py) => {
    const cx = px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
    const cy = py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
    return Math.hypot(px - cx, py - cy) <= r + .4;
  });
}
function ringm(cx, cy, rx, ry, t) {
  return mk(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const o = ((x - cx) / (rx + .5)) ** 2 + ((y - cy) / (ry + .5)) ** 2;
    const i = ((x - cx) / (rx - t + .5)) ** 2 + ((y - cy) / (ry - t + .5)) ** 2;
    return o <= 1 && i > 1;
  });
}
function put(m, fill, ol) {
  if (ol === undefined) ol = 2;
  const d = m.d, w = m.w, h = m.h, o = Math.max(1, R(ol * .72)), fn = typeof fill === "function";
  const no = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!d[y * w + x]) continue;
    let c;
    if (ol > 0 && (no(x - ol, y) || no(x + ol, y) || no(x, y - ol) || no(x, y + ol) || no(x - o, y - o) || no(x + o, y - o) || no(x - o, y + o) || no(x + o, y + o))) c = 2;
    else c = fn ? fill(x + m.x0, y + m.y0) : fill;
    if (c) L[(y + m.y0) * S + x + m.x0] = c;
  }
}
const px = (x, y, c) => { x = R(x); y = R(y); if (x >= 0 && y >= 0 && x < S && y < S) L[y * S + x] = c; };
function fr(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
function ln(x0, y0, x1, y1, t, c) { put(cap(x0, y0, x1, y1, t / 2), c === undefined ? 2 : c, 0); }
// 白芯の太線（黒縁つき）
function tube(x0, y0, x1, y1, t, c) { ln(x0, y0, x1, y1, t + 4, 2); ln(x0, y0, x1, y1, t, c === undefined ? 1 : c); }
function pl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c); }
function tubepl(pts, t, c) { for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t + 4, 2); for (let i = 0; i < pts.length - 1; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t, c === undefined ? 1 : c); }
function star(cx, cy, r, c) {
  cx = R(cx); cy = R(cy);
  for (let i = -r; i <= r; i++) { px(cx + i, cy, c); px(cx, cy + i, c); }
  px(cx - 1, cy - 1, c); px(cx + 1, cy - 1, c); px(cx - 1, cy + 1, c); px(cx + 1, cy + 1, c);
}
// 黒地に白、白地に黒の縁取りつき輝き
function spark(cx, cy, r) {
  cx = R(cx); cy = R(cy);
  for (let i = -r - 1; i <= r + 1; i++) { px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2); px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2); }
  for (let i = -r; i <= r; i++) { px(cx + i, cy, 1); px(cx, cy + i, 1); }
}
function rotp(pts, cx, cy, a) {
  const c = cos(a), s = sin(a);
  return pts.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
}
function run(dyn) {
  return function(frame = 0) {
    cur.set(base);
    L = cur;
    dyn(((frame % 60) + 60) % 60);
    for (let i = 0; i < S * S; i++) out32[i] = cur[i] === 2 ? BK : cur[i] === 1 ? WH : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
}
const cyl = (x0, x1, lo, hi) => (x, y) => { const u = clamp((x - x0) / (x1 - x0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const cylv = (y0, y1, lo, hi) => (x, y) => { const u = clamp((y - y0) / (y1 - y0), 0, 1); return bay(x, y) < lo + (hi - lo) * u * u ? 2 : 1; };
const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function heartm(cx, cy, k) {
  return mk(cx - 14 * k, cy - 14 * k, cx + 14 * k, cy + 14 * k, (x, y) => {
    const X = (x - cx) / (10 * k), Y = -(y - cy) / (10 * k) + .15;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0;
  });
}

// 竿・穂先
put(poly([[78, 4], [85, 16], [78, 22], [71, 16]]), 1, 2);
put(rr(76, 20, 4, 6, 1), 2, 0);
put(rr(14, 22, 128, 9, 4), cyl(14, 142, 0, 6), 2);
put(ell(14, 26, 6, 6), 1, 2); put(ell(142, 26, 6, 6), 1, 2);
// 旗布（原画）
const ban = new Uint8Array(S * S);
L = ban;
put(rect(28, 32, 100, 80), (x, y) => {
  const d = Math.min(x - 28, 127 - x, y - 32, 111 - y);
  if (d < 3) return 2;
  if (d < 8) return ((x + y) & 3) === 0 ? 2 : 1;
  if (d < 10) return 2;
  return bay(x, y) < 9 + (((x + y) % 8) < 1 ? 3 : 0) ? 2 : 1;
}, 3);
put(ringm(78, 72, 30, 28, 4), 1, 1);
const st = [];
for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, a = -PI / 2 + k * PI / 5; st.push([78 + r * cos(a), 73 + r * sin(a)]); }
put(poly(st), 1, 2);
put(ell(78, 73, 4, 4), 2, 0);
for (let i = 0; i < 4; i++) put(rr(34 + i * 24, 26, 10, 10, 3), 1, 2);
for (let x = 30; x <= 126; x += 4) { ln(x, 112, x, 130, 3, 2); ln(x, 114, x, 129, 1, 1); }
L = base;
return run(f => {
  const ph = 2 * PI * f / 60;
  for (let y = 26; y < 132; y++) {
    const am = 7 * Math.pow(Math.max(0, y - 30) / 100, .8);
    for (let x = 28; x < 128; x++) {
      const v = ban[y * S + x];
      if (!v) continue;
      const dy = R(am * sin(2 * PI * x / 56 - ph)), ny = y + dy;
      if (ny >= 0 && ny < S) cur[ny * S + x] = v;
    }
  }
  // 房飾り
  for (const [x, s] of [[20, 1], [136, -1]]) {
    const sw = R(2 * sin(ph - .5 * s));
    ln(x, 28, x + sw, 112, 2, 2);
    put(ell(x + sw, 118, 6, 10), D(10), 1);
    for (let k = -4; k <= 4; k += 2) ln(x + sw + k, 124, x + sw + k + R(sw * .3), 136, 1, 2);
    fr(x + sw - 2, 108, 5, 3, 1);
  }
  spark(R(40 + 50 * ((f % 40) / 40)), 56, 3);
});

})();
return championship_flag_mono;
}
]);
