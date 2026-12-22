window.pixelBatch("3181-mono",[
function(){
const analog_ammeter_mono = (() => {
  // 電流計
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

const P = [78, 102];
put(poly([[8, 142], [148, 142], [136, 116], [20, 116]]), D(9), 2);
put(rr(14, 14, 128, 112, 10), D(13), 2);
fr(22, 20, 40, 1, 1); fr(18, 24, 1, 16, 1);
put(rr(26, 26, 104, 82, 7), 1, 3);
// 反射
for (let k = 0; k < 2; k++) ln(32 + k * 7, 100, 52 + k * 7, 34, 1, 2);
// 目盛り
const aS = -150 * PI / 180, aE = -30 * PI / 180;
for (let i = 0; i <= 12; i++) {
  const a = aS + (aE - aS) * i / 12, big = i % 3 === 0;
  ln(P[0] + 45 * cos(a), P[1] + 45 * sin(a), P[0] + (big ? 59 : 52) * cos(a), P[1] + (big ? 59 : 52) * sin(a), big ? 3 : 2, 2);
}
const arc = []; for (let i = 0; i <= 24; i++) { const a = aS + (aE - aS) * i / 24; arc.push([P[0] + 45 * cos(a), P[1] + 45 * sin(a)]); }
pl(arc, 2, 2);
for (let i = 10; i <= 12; i++) { const a = aS + (aE - aS) * i / 12; ln(P[0] + 40 * cos(a), P[1] + 40 * sin(a), P[0] + 44 * cos(a), P[1] + 44 * sin(a), 3, 2); }
// 端子
for (const x of [42, 114]) { put(ell(x, 130, 8, 6), 1, 2); put(ell(x, 130, 3, 2), 2, 0); }
const KF = [[0, -58], [8, -58], [18, 56], [23, 40], [28, 52], [34, 46], [40, 46], [54, -58], [60, -58]];
return run(f => {
  let th = -58;
  for (let i = 0; i < KF.length - 1; i++) if (f >= KF[i][0] && f <= KF[i + 1][0]) {
    const [t0, a0] = KF[i], [t1, a1] = KF[i + 1];
    th = a0 + (a1 - a0) * smooth(t0, t1, f);
  }
  const a = (-90 + th) * PI / 180, c = cos(a), s = sin(a);
  put(cap(P[0] - 12 * c, P[1] - 12 * s, P[0] + 52 * c, P[1] + 52 * s, 4, 1.2), 2, 0);
  put(cap(P[0] - 12 * c, P[1] - 12 * s, P[0] - 3 * c, P[1] - 3 * s, 5, 4), 2, 0);
  put(ell(P[0], P[1], 8, 8), 2, 0);
  put(ell(P[0], P[1], 3, 3), 1, 0);
  px(P[0] - 5, P[1] - 5, 1); px(P[0] - 4, P[1] - 6, 1);
});

})();
return analog_ammeter_mono;
},
function(){
const school_globe_mono = (() => {
  // 学習用地球儀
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

const cx = 80, cy = 58, r = 44, tl = 0.4, TW = 180, TH = 90;
const tex = new Uint8Array(TW * TH);
for (let j = 0; j < TH; j++) {
  const lat = (j + .5) / TH * PI - PI / 2;
  for (let i = 0; i < TW; i++) {
    const lon = (i + .5) / TW * 2 * PI;
    const v = sin(2 * lon + 1) * cos(lat * 1.6) + .7 * sin(3 * lon - 2 * lat + .5) + .5 * sin(lon + 4 * lat);
    tex[j * TW + i] = v > .15 ? 1 : 0;
  }
}
const ed = new Uint8Array(TW * TH);
for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
  const a = tex[j * TW + i], b = tex[j * TW + (i + 1) % TW], c = j + 1 < TH ? tex[(j + 1) * TW + i] : a;
  if (a !== b || a !== c) ed[j * TW + i] = 1;
}
const pts = [];
for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
  const nx = (x - cx) / r, ny = (y - cy) / r, q = nx * nx + ny * ny;
  if (q > 1) continue;
  const nz = Math.sqrt(1 - q);
  const lat = Math.asin(clamp(nx * sin(tl) - ny * cos(tl), -1, 1));
  const lon = Math.atan2(nx * cos(tl) + ny * sin(tl), nz);
  const sh = clamp(-.5 * nx - .5 * ny + .7 * nz, 0, 1);
  pts.push({ o: y * S + x, x, y, li: ((lon + PI) / (2 * PI) * TW) | 0, la: clamp(((lat + PI / 2) / PI * TH) | 0, 0, TH - 1), sh, rim: q > .87 });
}
// 台座
put(rr(52, 108, 16, 22, 3), D(5), 2);
put(rr(38, 126, 92, 16, 7), D(7), 2);
fr(48, 129, 40, 1, 1);
// 子午線
const arc = [];
for (let a = 113; a <= 293; a += 6) arc.push([cx + 53 * cos(a * PI / 180), cy + 53 * sin(a * PI / 180)]);
tubepl(arc, 3, 1);
put(ell(cx + 53 * cos(113 * PI / 180), cy + 53 * sin(113 * PI / 180), 5, 5), 2, 0);
put(ell(cx + 53 * cos(293 * PI / 180), cy + 53 * sin(293 * PI / 180), 5, 5), 2, 0);
return run(f => {
  const sft = f * 3;
  for (const p of pts) {
    let c;
    if (p.rim) c = 2;
    else if (ed[p.la * TW + ((p.li + sft) % TW)]) c = 2;
    else if (tex[p.la * TW + ((p.li + sft) % TW)]) c = bay(p.x, p.y) < (1 - p.sh) * 4 ? 2 : 1;
    else c = bay(p.x, p.y) < 4 + (1 - p.sh) * 6 ? 2 : 1;
    cur[p.o] = c;
  }
  // 地球儀のつや
  fr(cx - 30, cy - 24, 3, 3, 1); fr(cx - 26, cy - 30, 5, 2, 1);
});

})();
return school_globe_mono;
},
function(){
const pocket_loupe_mono = (() => {
  // 観察用ルーペ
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

const PV = [78, 64], DD = 26;
return run(f => {
  // 開き具合: 1=開, 0=折り畳み
  const KF = [[0, 1], [12, 1], [26, 0], [32, 0], [46, 1], [60, 1]];
  let o = 1;
  for (let i = 0; i < KF.length - 1; i++) if (f >= KF[i][0] && f <= KF[i + 1][0]) o = KF[i][1] + (KF[i + 1][1] - KF[i][1]) * smooth(KF[i][0], KF[i + 1][0], f);
  const phi = (-90 + 180 * o) * PI / 180;
  // 開き中はやや横へ回る
  const lx = PV[0] + DD * cos(phi) + 10 * sin(PI * o), ly = PV[1] + DD * sin(phi) * (1 + 0.1 * (1 - o));
  const cx = R(lx), cy = R(ly);
  put(ringm(cx, cy, 30, 30, 9), (x, y) => bay(x, y) < (x < cx - 8 ? 2 : x > cx + 8 ? 9 : 5) ? 2 : 1, 2);
  put(ell(cx, cy, 21, 21), 1, 3);
  ln(cx - 13, cy - 6, cx - 6, cy - 14, 2, 2); ln(cx - 14, cy, cx - 2, cy - 15, 1, 2);
  if (f >= 46 && f < 58) { const t = (f - 46) / 12; spark(cx - 12 + 24 * t, cy - 12 + 24 * t, 3); }
  // ケース
  put(rr(46, 4, 64, 68, 26), D(12), 2);
  ln(54, 16, 54, 44, 2, 1); ln(56, 12, 70, 9, 2, 1);
  put(ell(78, 62, 5, 5), 1, 2); px(78, 62, 2);
});

})();
return pocket_loupe_mono;
},
function(){
const paint_bucket_mono = (() => {
  // 筆洗いバケツ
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

// 筆洗いバケツ（斜め上から）
const front = [[20, 82], [100, 82], [94, 142], [28, 142]];
const side = [[100, 82], [134, 54], [128, 114], [94, 142]];
const topf = [[20, 82], [100, 82], [134, 54], [54, 54]];
return run(f => {
  // 取っ手（ゆらゆら）
  const sw = 3 * sin(2 * PI * f / 60);
  const h = [];
  for (let a = 180; a <= 360; a += 10) { const t = a * PI / 180; h.push([77 + 52 * cos(t) - sw * sin(t), 66 + 50 * sin(t)]); }
  tubepl(h, 3, 1);
  put(poly(front), (x, y) => {
    if ((y > 96 && y < 100) || (y > 124 && y < 128)) return bay(x, y) < 12 ? 2 : 1;
    if (y === 100 || y === 128) return 1;
    return bay(x, y) < 3 + (x - 20) / 80 * 5 + (y - 82) / 60 * 2 ? 2 : 1;
  }, 3);
  put(poly(side), (x, y) => bay(x, y) < 11 ? 2 : 1, 3);
  for (let y = 78; y < 138; y += 9) fr(104, y, 2, 2, 1);
  put(poly(topf), 1, 3);
  put(ell(24, 80, 4, 4), 2, 0); put(ell(130, 56, 4, 4), 2, 0);
  // 水面（二つの仕切り槽）
  const wat = [[28, 78], [96, 78], [124, 58], [58, 58]];
  put(poly(wat), (x, y) => y < 63 ? (bay(x, y) < 11 ? 2 : 1) : (bay(x, y) < 2 ? 2 : 1), 2);
  tube(50, 78, 80, 58, 2, 1); tube(76, 78, 104, 58, 2, 1);
  // 波紋
  const t = f % 30, rx = 3 + t * .3;
  if (t < 24) put(ringm(48, 71, R(rx * 1.4), R(rx * .55), 1), 2, 0);
  const t2 = (f + 15) % 30, rx2 = 3 + t2 * .3;
  if (t2 < 24) put(ringm(112, 67, R(rx2 * 1.1), R(rx2 * .45), 1), 2, 0);
  star(66, 71, 2, 2);
});

})();
return paint_bucket_mono;
},
function(){
const plaster_bust_mono = (() => {
  // 石膏像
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

put(rr(24, 126, 108, 16, 3), D(5), 2);
put(rr(34, 116, 88, 12, 3), 1, 2);
const curls = [];
for (let a = 150; a <= 390; a += 20) curls.push([78 + 31 * cos(a * PI / 180), 46 + 31 * sin(a * PI / 180), 10]);
return run(f => {
  const Lx = 78 + 46 * sin(2 * PI * f / 60 - PI / 2);
  const sh = (x, y) => bay(x, y) < .3 + 7.5 * Math.pow(clamp(Math.abs(x - Lx) / 80, 0, 1), 1.3) + (y > 100 ? 1 : 0) ? 2 : 1;
  put(poly([[32, 118], [36, 104], [56, 94], [100, 94], [120, 104], [124, 118]]), sh, 2);
  ln(60, 100, 96, 100, 1, 2);
  put(rr(65, 72, 26, 28, 5), (x, y) => bay(x, y) < (sh(x, y) === 2 ? 1 : 0) + (y < 82 ? 5 : 0) ? 2 : 1, 2);
  for (const c of curls) put(ell(c[0], c[1], c[2], c[2]), sh, 2);
  put(ell(78, 52, 22, 29), sh, 2);
  // 前髪
  for (const c of [[58, 34, 8], [70, 28, 9], [86, 28, 9], [98, 34, 8], [52, 46, 7], [104, 46, 7]]) put(ell(c[0], c[1], c[2], c[2]), sh, 2);
  // 顔立ち
  ln(62, 44, 74, 46, 2, 2); ln(84, 46, 96, 44, 2, 2);
  put(ell(68, 52, 4, 2), 2, 0); put(ell(88, 52, 4, 2), 2, 0);
  ln(78, 50, 75, 64, 1, 2); ln(74, 65, 80, 65, 2, 2);
  ln(71, 73, 85, 73, 2, 2); ln(73, 78, 83, 78, 1, 2);
  fr(62, 60, 3, 1, 2); fr(92, 60, 3, 1, 2);
});

})();
return plaster_bust_mono;
},
function(){
const wooden_mannequin_mono = (() => {
  // デッサン人形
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

const wood = (x, y) => { let d = 2 + 4 * clamp((x - 40) / 80, 0, 1) ** 2; if (((x + (y >> 3) * 2) % 6) === 0) d += 3; return bay(x, y) < d ? 2 : 1; };
const limb = (ax, ay, bx, by, r0, r1) => put(cap(ax, ay, bx, by, r0, r1), wood, 2);
const ball = (x, y, r) => put(ell(x, y, r, r), wood, 2);
put(rr(36, 130, 84, 14, 7), (x, y) => bay(x, y) < 5 + (y - 130) * .3 ? 2 : 1, 2);
put(ell(78, 131, 34, 4), 1, 1);
for (const s of [0, 1]) {
  const X = v => s ? 156 - v : v;
  limb(X(70), 94, X(68), 112, 6, 5); ball(X(68), 113, 5);
  limb(X(68), 114, X(68), 125, 5, 4);
  put(ell(X(66), 128, 8, 3.5), wood, 2);
}
put(ell(78, 92, 14, 8), wood, 2);
put(ell(78, 82, 10, 6), wood, 2);
ball(78, 75, 5);
put(ell(78, 56, 16, 18), wood, 2);
ln(70, 52, 86, 52, 1, 2);
put(cap(78, 32, 78, 40, 3.5), wood, 2);
put(ell(78, 21, 10, 12), wood, 2);
// 右手側（見た目左）以外の腕は静止
ball(94, 44, 5);
limb(94, 44, 102, 65, 4, 3.5); ball(102, 65, 3.5); limb(102, 65, 104, 84, 3.5, 3);
put(ell(104, 89, 4, 5), wood, 2);
return run(f => {
  const r = smooth(8, 24, f) - smooth(36, 52, f);
  const a1 = .28 + 1.1 * r, a2 = .32 + 2.3 * r;
  const S0 = [62, 44];
  const E = [S0[0] - 22 * sin(a1), S0[1] + 22 * cos(a1)];
  const W = [E[0] - 20 * sin(a2), E[1] + 20 * cos(a2)];
  limb(S0[0], S0[1], E[0], E[1], 4, 3.5);
  ball(R(E[0]), R(E[1]), 3.5);
  limb(E[0], E[1], W[0], W[1], 3.5, 3);
  put(ell(R(W[0] - 3 * sin(a2)), R(W[1] + 3 * cos(a2)), 4, 5), wood, 2);
  ball(62, 44, 5);
});

})();
return wooden_mannequin_mono;
},
function(){
const glockenspiel_mono = (() => {
  // 鉄琴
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

// 木枠
put(poly([[12, 52], [140, 88], [144, 132], [12, 132]]), (x, y) => { let d = 6 + (y - 50) / 80 * 2; if (((x * 3 + y) % 11) === 0) d += 3; return bay(x, y) < d ? 2 : 1; }, 3);
const bars = [];
for (let i = 0; i < 8; i++) bars.push([22 + i * 15, R(56 + i * 3.5), R(118 - i * 2.5)]);
for (const [x0, t, b] of bars) {
  put(rr(x0, t, 12, b - t, 3), cyl(x0, x0 + 12, 0, 5), 2);
  fr(x0 + 5, t + 5, 2, 2, 2); fr(x0 + 5, b - 7, 2, 2, 2);
}
put(rr(10, 116, 136, 18, 4), D(8), 3);
fr(14, 119, 128, 1, 1);
function mallet(hx, hy, tx, ty, a0, lift, dir) {
  const L = Math.hypot(tx - hx, ty - hy);
  const a = a0 + dir * 0.5 * lift / 16;
  const x = hx + L * sin(a), y = hy + L * cos(a);
  ln(hx, hy, x, y, 3, 2);
  put(ell(R(x), R(y), 6, 6), 2, 0); px(x - 2, y - 2, 1); px(x - 3, y - 1, 1);
  put(rr(hx - 4, hy - 4, 8, 8, 3), 2, 0);
  return [x, y];
}
return run(f => {
  const dA = ((f - 8 + 15) % 30 + 30) % 30 - 15, dB = ((f - 23 + 15) % 30 + 30) % 30 - 15;
  const lA = 16 * sin(Math.abs(dA) / 15 * PI / 2), lB = 16 * sin(Math.abs(dB) / 15 * PI / 2);
  mallet(14, 6, 56, 57, Math.atan2(42, 51), lA, 1);
  mallet(142, 6, 101, 67, Math.atan2(-41, 61), lB, -1);
  if (Math.abs(dA) <= 2) spark(56, 66, 4 - Math.abs(dA));
  if (Math.abs(dB) <= 2) spark(101, 76, 4 - Math.abs(dB));
});

})();
return glockenspiel_mono;
},
function(){
const school_handbell_mono = (() => {
  // ハンドベル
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

const PV = [78, 26];
const hw = y => 9 + 26 * Math.pow((y - 50) / 70, 1.35);
return run(f => {
  const th = 0.24 * sin(2 * PI * f / 30), c = cos(th), s = sin(th);
  const T = (x, y) => [PV[0] + (x - PV[0]) * c - (y - PV[1]) * s, PV[1] + (x - PV[0]) * s + (y - PV[1]) * c];
  const Tp = pts => pts.map(q => T(q[0], q[1]));
  const loc = (x, y) => { const dx = x - PV[0], dy = y - PV[1]; return [PV[0] + dx * c + dy * s, PV[1] - dx * s + dy * c]; };
  // 取っ手
  put(poly(Tp([[72, 9], [84, 9], [86, 46], [70, 46]])), 2, 0);
  { const a = T(73, 13), b = T(72, 42); ln(a[0], a[1], b[0], b[1], 1, 1); }
  for (const y of [14, 22, 30]) { const a = T(72, y), b = T(84, y); ln(a[0], a[1], b[0], b[1], 1, 1); }
  put(ell(R(T(78, 8)[0]), R(T(78, 8)[1]), 8, 4), 2, 0);
  // 釣鐘本体
  const L = [], Rt = [];
  for (let y = 50; y <= 118; y += 4) { L.push([78 - hw(y), y]); Rt.push([78 + hw(y), y]); }
  const outline = [[66, 42], [90, 42], [92, 50]].concat(Rt, [[78 + 35, 118], [78 + 35, 126], [78 - 35, 126], [78 - 35, 118]], L.reverse(), [[64, 50]]);
  put(poly(Tp(outline)), (x, y) => {
    const [lx, ly] = loc(x, y), u = (lx - 78) / Math.max(10, ly > 118 ? 35 : hw(clamp(ly, 50, 118)));
    let d = 3 + 8 * ((u + 1) / 2) ** 2;
    if (Math.abs(u + .55) < .13 && ly > 54 && ly < 112) d = 0;
    if (ly > 114) d += 3;
    if (ly < 50) d = 2;
    return bay(x, y) < d ? 2 : 1;
  }, 2);
  // 口
  const op = [];
  for (let a = 0; a < 360; a += 15) op.push([78 + 33 * cos(a * PI / 180), 126 + 5 * sin(a * PI / 180)]);
  put(poly(Tp(op)), 2, 0);
  // 舌
  const cp = T(78, 126), ps = th * -.35;
  const cxp = R(PV[0] + (cp[0] - PV[0]) + 0), cyp = R(cp[1] + 6);
  put(ell(cxp + R(8 * ps * 10), cyp, 7, 7), 1, 2);
  px(cxp - 2, cyp - 2, 2);
  // 縁の輝き
  if (Math.abs(sin(2 * PI * f / 30)) > .85) { const q = T(78 + (th > 0 ? 36 : -36), 124); spark(q[0], q[1] - 4, 4); }
});

})();
return school_handbell_mono;
},
function(){
const sewing_kit_mono = (() => {
  // 裁縫セット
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

const spool = (x, y, w, h, d) => {
  put(rr(x, y + 4, w, h - 8, 2), (px_, py_) => ((py_ - y) % 3 === 0) ? 1 : (bay(px_, py_) < d ? 2 : 1), 2);
  put(rr(x - 3, y, w + 6, 6, 2), 1, 2); put(rr(x - 3, y + h - 6, w + 6, 6, 2), 1, 2);
};
return run(f => {
  const e = smooth(8, 22, f) * (1 - smooth(34, 37, f));
  const bob = -R(3 * e);
  const top = R(16 - 10 * e);
  // ふた（奥）
  put(rr(16, top, 124, 84 - top, 9), D(4), 3);
  put(rr(26, top + 9, 104, 60 - (top - 6), 6), (x, y) => bay(x, y) < 1 ? 2 : 1, 2);
  put(rr(26, top + 26, 104, 8, 2), D(11), 2);
  for (let x = 32; x < 126; x += 6) fr(x, top + 29, 3, 1, 1);
  // 中身
  spool(36, 46 + bob, 20, 32, 10);
  spool(68, 40 + bob, 18, 38, 4);
  put(ell(114, 66 + bob, 17, 11), (x, y) => bay(x, y) < 9 ? 2 : 1, 2);
  for (const [px0, py0] of [[104, 58], [114, 54], [124, 59]]) { ln(px0, py0 + bob + 4, px0 + 2, py0 + bob - 8, 1, 2); put(ell(px0 + 2, py0 + bob - 10, 3, 3), 1, 1); }
  // 箱本体
  put(rr(10, 78, 136, 58, 9), (x, y) => bay(x, y) < (y < 90 ? 0 : 2 + (y - 90) * .06) + (x > 110 ? 2 : 0) ? 2 : 1, 3);
  fr(18, 91, 120, 1, 2);
  put(rr(68, 88, 20, 18, 3), D(12), 2);
  put(ell(78, 96, 3, 3), 1, 0); fr(77, 98, 2, 5, 1);
  star(24, 86, 2, 1);
});

})();
return sewing_kit_mono;
},
function(){
const kendo_men_mono = (() => {
  // 剣道の面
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

return run(f => {
  const sw = 2 * sin(2 * PI * f / 30);
  const quilt = (x, y) => ((y % 5) === 0 ? 1 : ((x + ((y / 5) | 0) * 3) % 6 === 0 ? 1 : (bay(x, y) < 11 ? 2 : 1)));
  // 左右の面垂れ
  put(poly([[12, 68], [46, 62], [46, 124], [28 + sw, 138], [12 + sw, 118]]), quilt, 3);
  put(poly([[144, 68], [110, 62], [110, 124], [128 - sw, 138], [144 - sw, 118]]), quilt, 3);
  // 頭頂の布団
  put(ell(78, 46, 54, 36), (x, y) => bay(x, y) < 11 - (x < 60 && y < 40 ? 3 : 0) ? 2 : 1, 3);
  ln(34, 40, 62, 22, 2, 1); ln(40, 46, 52, 38, 2, 1);
  put(rr(36, 54, 84, 10, 3), D(6), 2);
  // 面金
  put(rr(42, 62, 72, 56, 7), 1, 3);
  put(rr(48, 68, 60, 44, 4), D(14), 2);
  for (let y = 72; y < 112; y += 6) fr(48, y, 60, 2, 1);
  for (let x = 54; x < 106; x += 8) fr(x, 68, 2, 44, 1);
  // 光沢
  const s = 40 + f * 3.4;
  if (f < 36) for (let y = 68; y < 112; y++) for (let x = 48; x < 108; x++) if (Math.abs(x + y - s) < 3) cur[y * S + x] = 1;
  // あご
  put(rr(48, 116, 60, 18, 6), quilt, 3);
  put(rr(66, 118, 24, 5, 2), D(8), 1);
});

})();
return kendo_men_mono;
}
]);
