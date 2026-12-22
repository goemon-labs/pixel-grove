window.pixelBatch("3231-hi",[
function(){
const angelwings_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const d2 = vx * vx + vy * vy;
      if (d2 > r * r) continue;
      const nx = vx / r, ny = vy / r, d = d2 / (r * r);
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }
  // 純白の天使の翼
  const N = 48, Z = 2.4;
  const fe0 = RP("#5e6e9c", "#aebcdc", "#eef3fc", "#ffffff");
  const fe1 = RP("#6e7eac", "#bccae6", "#f6f9ff", "#ffffff");
  const fe2 = RP("#8090be", "#cfdaf0", "#ffffff");
  const OL = C("#56658f"), OL2 = C("#7a89b4");
  const fl = u => ((u % N) + N) % N;
  function wing(sgn, phi) {
    const sx = (34 + sgn * 2.5) * Z, sy = 57 * Z, cp = Math.cos(phi), sp = Math.sin(phi);
    const T = (x, y) => [sx + sgn * (x * cp + y * sp) * Z, sy + (-x * sp + y * cp) * Z];
    const feather = (bx, by, ang, len, r, rp, ol) => {
      const p = T(bx, by), q = T(bx + len * 0.9 * Math.cos(ang), by + len * 0.9 * Math.sin(ang));
      cap(p[0], p[1], q[0], q[1], r * Z, 1.1 * Z, rp, {
        ol, rim: 0.15, dz: 0.4,
        tex: (x, y, s, v, t) => t + 0.1 * Math.cos(v * 3) * (1 - s) + (Math.abs(v) < 0.12 ? 0.12 : 0) + (sn(x * 0.4, y * 0.4) - 0.5) * 0.06
      });
    };
    const L1 = [22, 27, 31, 32, 31, 28, 24];
    for (let k = 0; k < 7; k++) feather(3, -4, -1.62 + k * 0.145, L1[k], 3.6, fe0, OL);
    const L2 = [15, 19, 22, 22, 20, 17];
    for (let k = 0; k < 6; k++) feather(3, -2, -1.5 + k * 0.17, L2[k], 3.4, fe1, OL2);
    for (let k = 0; k < 5; k++) feather(3, 0, -1.35 + k * 0.2, 11 - Math.abs(k - 2), 3.2, fe2, OL2);
  }
  function scene(f) {
    const ph = f * TAU / N, phi = 0.2 * Math.sin(ph - 0.6);
    wing(-1, phi);
    wing(1, phi);
    for (const fe of [{ s: 8, x: 13, y: 30, d: -1 }, { s: 32, x: 55, y: 28, d: 1 }]) {
      const age = fl(f - fe.s);
      if (age > 22) continue;
      const x = (fe.x + fe.d * -3 * Math.sin(age * 0.3)) * Z, y = (fe.y + age * 1.3) * Z;
      const a = 0.9 * fe.d;
      cap(x - 4 * fe.d, y - 4, x + 4 * fe.d, y + 4, 3.2, 1.2, fe0, { ol: OL, rim: 0.1, dz: 0.3 });
    }
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return angelwings_hi;
},
function(){
const batwings_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const d2 = vx * vx + vy * vy;
      if (d2 > r * r) continue;
      const nx = vx / r, ny = vy / r, d = d2 / (r * r);
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }
  // 漆黒の悪魔の翼
  const N = 48, Z = 2.4;
  const mem = RP("#120626", "#2c1244", "#5a2c7c", "#9a62b8");
  const bone = RP("#160a22", "#3c2c52", "#74609a", "#b2a0d4");
  const claw = RPN(5, "#241830", "#6a5a7c", "#d8d0e4");
  const ol0 = C("#0c0416");
  const kf = (t, k) => { for (let i = 0; i + 1 < k.length; i++) if (t <= k[i + 1][0]) { const u = (t - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[i][1] + (k[i + 1][1] - k[i][1]) * sm(u); } return k[k.length - 1][1]; };
  function bwing(sgn, sx, sy, phi, o) {
    const sc = o.sc;
    const P = p => rot(sx + sgn * p[0] * sc, sy + p[1] * sc, sx, sy, -sgn * phi);
    const W = P(o.W), E = P(o.E), tips = o.tips.map(P), root = P(o.root);
    const pts = [P([0, -1]), E, W];
    for (let i = 0; i < tips.length; i++) {
      pts.push(tips[i]);
      const nx = i + 1 < tips.length ? tips[i + 1] : root;
      const mx = (tips[i][0] + nx[0]) / 2, my = (tips[i][1] + nx[1]) / 2;
      pts.push([mx + (W[0] - mx) * o.jag, my + (W[1] - my) * o.jag]);
    }
    pts.push(root);
    const Lm = Math.hypot(tips[0][0] - W[0], tips[0][1] - W[1]) + 20;
    poly(pts, o.mem, { ol: o.memOl, fn: (x, y, l, r) => {
      const d = Math.hypot(x - W[0], y - W[1]) / (Lm * 1.15), ang = Math.atan2(y - W[1], x - W[0]);
      let t = 1.0 - 0.62 * d + 0.07 * Math.sin(ang * 11 * sgn + 1) + (o.wave ? o.wave * 0.045 * Math.sin(d * 9 - o.ph + x * 0.05) : 0) + (sn(x * 0.25, y * 0.25) - 0.5) * 0.1;
      if (Math.min(l, r) < 2) t -= 0.12;
      return t;
    } });
    // 指の間の膜のしわ
    for (let i = 0; i < tips.length; i++) {
      const nx = i + 1 < tips.length ? tips[i + 1] : root;
      const mx = (tips[i][0] + nx[0]) / 2 + (W[0] - (tips[i][0] + nx[0]) / 2) * (o.jag + 0.1), my = (tips[i][1] + nx[1]) / 2 + (W[1] - (tips[i][1] + nx[1]) / 2) * (o.jag + 0.1);
      cap(W[0], W[1], mx, my, 1.1, 0.7, [o.mem[0]], { dz: 0, rim: 0 });
    }
    cap(sx, sy, E[0], E[1], o.r * 1.1, o.r, o.bone, { ol: o.ol, rim: 0.3 });
    cap(E[0], E[1], W[0], W[1], o.r, o.r * 0.85, o.bone, { ol: o.ol, rim: 0.3 });
    for (const t of tips) cap(W[0], W[1], t[0], t[1], o.r * 0.7, 1.1, o.bone, { ol: o.ol, rim: 0.3 });
    ell(W[0], W[1], o.r + 1.8, o.r + 1.8, o.bone, { ol: o.ol });
    const claw = (a, b, len) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      poly([[b[0] - uy * 2.6, b[1] + ux * 2.6], [b[0] + ux * len, b[1] + uy * len], [b[0] + uy * 2.6, b[1] - ux * 2.6]], o.claw, { rim: 0.2 });
    };
    for (const t of tips) claw(W, t, 5);
    const up = rot(W[0] + sgn * 3 * sc, W[1] - 8 * sc, sx, sy, 0);
    cap(W[0], W[1], up[0], up[1], 3, 1, o.claw, { ol: o.ol });
  }
  function scene(f) {
    const t = f / N;
    const phi = kf(t, [[0, 0], [0.22, 0.5], [0.4, -0.3], [0.62, 0], [1, 0]]);
    const jag = 0.26 + 0.4 * Math.max(0, -phi) + 0.12 * Math.max(0, phi);
    const o = { sc: 0.67 * Z, W: [12, -17], E: [5, -12], root: [3, 15], tips: [[18, -34], [28, -25], [29, -8], [22, 8]], jag, mem, bone, ol: ol0, memOl: ol0, claw, r: 1.6 * Z, wave: 0, ph: 0 };
    bwing(-1, 32.5 * Z, 47 * Z, phi, o);
    bwing(1, 35.5 * Z, 47 * Z, phi, o);
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return batwings_hi;
},
function(){
const fairywings_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const dist = Math.hypot(vx, vy);
      if (dist > r) continue;
      const nx = vx / r, ny = vy / r, d = nx * nx + ny * ny;
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }
  // 虹色の妖精の羽
  const N = 48, Z = 2.4;
  const mem = RPN(8, "#7fc4f0", "#b6dcf8", "#e4eefc", "#fbe6f2", "#f8b4d4", "#f08cbc");
  const gold = RPN(4, "#9a6a20", "#e0a83a", "#fff0a0");
  const OL = C("#a8742c");
  const UP = [[0, 0], [5, -9], [12, -22], [21, -33], [30, -35], [34, -27], [31, -16], [21, -6], [8, 1]];
  const LW = [[0, 0], [11, 1], [22, 5], [29, 14], [25, 24], [15, 24], [6, 14]];
  const sc = 0.72, sx0 = 34, sy = 40;
  const upV = [[[1, -1], [27, -31]], [[1, -1], [31, -21]], [[1, -1], [17, -9]], [[1, -1], [20, -27]], [[10, -9], [24, -18]]];
  const loV = [[[1, 1], [24, 18]], [[1, 1], [26, 8]], [[1, 1], [12, 20]]];
  const sp = [[10, 14, 0], [57, 16, 4], [14, 56, 8], [55, 52, 2], [34, 6, 6], [9, 36, 10], [59, 34, 5]];
  function wing(sgn, pts, veins, phi, ph, pt0) {
    const sx = sx0 + sgn * 2;
    const P = p => rot((sx + sgn * p[0] * sc) * Z, (sy + p[1] * sc) * Z, sx * Z, sy * Z, -sgn * phi);
    const pp = cr(pts, 6, true).map(P);
    poly(pp, mem, { ol: OL, fn: (x, y, l, r) => {
      const v = ((y / Z - sy) / sc + 35) / 60 * 5.6 + (sgn * (x / Z - sx) / sc) * 0.03;
      let t = v / 7 + 0.05 * Math.sin(x * 0.2 + y * 0.12 + ph) + (sn(x * 0.3, y * 0.3) - 0.5) * 0.08;
      if (Math.min(l, r) < 2) t -= 0.0;
      return t;
    } });
    for (const v of veins) { const a = P(v[0]), b = P(v[1]); cap(a[0], a[1], b[0], b[1], 0.9, 0.6, gold, { rim: 0, dz: 0 }); }
    // 翅の縁取り
    for (let i = 0; i < pp.length; i++) { const p = pp[i], q = pp[(i + 1) % pp.length]; line(p[0], p[1], q[0], q[1], gold[1]); }
  }
  function scene(f) {
    const t = f / N, ph = t * TAU, phi = 0.4 * (0.5 - 0.5 * Math.cos(2 * ph));
    wing(-1, LW, loV, phi, ph);
    wing(1, LW, loV, phi, ph);
    wing(-1, UP, upV, phi, ph);
    wing(1, UP, upV, phi, ph);
    ell(34 * Z, 40 * Z, 2.6 * Z, 3.2 * Z, gold, { ol: OL });
    for (const q of sp) {
      const u = (f + q[2] * 4) % 24;
      if (u < 3) spark(q[0] * Z, q[1] * Z, 4, gold[3], C("#ffffff"));
      else if (u < 7) { px(q[0] * Z, q[1] * Z, gold[3]); px(q[0] * Z + 1, q[1] * Z, C("#ffffff")); px(q[0] * Z, q[1] * Z + 1, gold[2]); px(q[0] * Z + 1, q[1] * Z + 1, gold[2]); }
    }
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return fairywings_hi;
},
function(){
const dragonwings_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const d2 = vx * vx + vy * vy;
      if (d2 > r * r) continue;
      const nx = vx / r, ny = vy / r, d = d2 / (r * r);
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }
  // 深紅の竜の翼
  const N = 48, Z = 2.4;
  const mem = RP("#3a0610", "#7a1020", "#c42c2a", "#f0805a");
  const bone = RP("#3a1810", "#7a4a30", "#c89a6a", "#f6e0b0");
  const claw = RPN(5, "#8a7a68", "#d8ccb4", "#ffffff");
  const ol0 = C("#2a0610");
  function bwing(sgn, sx, sy, phi, o) {
    const sc = o.sc;
    const P = p => rot(sx + sgn * p[0] * sc, sy + p[1] * sc, sx, sy, -sgn * phi);
    const W = P(o.W), E = P(o.E), tips = o.tips.map(P), root = P(o.root);
    const pts = [P([0, -1]), E, W];
    for (let i = 0; i < tips.length; i++) {
      pts.push(tips[i]);
      const nx = i + 1 < tips.length ? tips[i + 1] : root;
      const mx = (tips[i][0] + nx[0]) / 2, my = (tips[i][1] + nx[1]) / 2;
      pts.push([mx + (W[0] - mx) * o.jag, my + (W[1] - my) * o.jag]);
    }
    pts.push(root);
    const Lm = Math.hypot(tips[0][0] - W[0], tips[0][1] - W[1]) + 20;
    poly(pts, o.mem, { ol: o.memOl, fn: (x, y, l, r) => {
      const d = Math.hypot(x - W[0], y - W[1]) / (Lm * 1.15), ang = Math.atan2(y - W[1], x - W[0]);
      let t = 1.0 - 0.62 * d + 0.07 * Math.sin(ang * 11 * sgn + 1) + (o.wave ? o.wave * 0.045 * Math.sin(d * 9 - o.ph + x * 0.05) : 0) + (sn(x * 0.25, y * 0.25) - 0.5) * 0.1;
      if (Math.min(l, r) < 2) t -= 0.12;
      return t;
    } });
    // 指の間の膜のしわ
    for (let i = 0; i < tips.length; i++) {
      const nx = i + 1 < tips.length ? tips[i + 1] : root;
      const mx = (tips[i][0] + nx[0]) / 2 + (W[0] - (tips[i][0] + nx[0]) / 2) * (o.jag + 0.1), my = (tips[i][1] + nx[1]) / 2 + (W[1] - (tips[i][1] + nx[1]) / 2) * (o.jag + 0.1);
      cap(W[0], W[1], mx, my, 1.1, 0.7, [o.mem[0]], { dz: 0, rim: 0 });
    }
    cap(sx, sy, E[0], E[1], o.r * 1.1, o.r, o.bone, { ol: o.ol, rim: 0.3 });
    cap(E[0], E[1], W[0], W[1], o.r, o.r * 0.85, o.bone, { ol: o.ol, rim: 0.3 });
    for (const t of tips) cap(W[0], W[1], t[0], t[1], o.r * 0.7, 1.1, o.bone, { ol: o.ol, rim: 0.3 });
    ell(W[0], W[1], o.r + 1.8, o.r + 1.8, o.bone, { ol: o.ol });
    const claw = (a, b, len) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      poly([[b[0] - uy * 2.6, b[1] + ux * 2.6], [b[0] + ux * len, b[1] + uy * len], [b[0] + uy * 2.6, b[1] - ux * 2.6]], o.claw, { rim: 0.2 });
    };
    for (const t of tips) claw(W, t, 5);
    const up = rot(W[0] + sgn * 3 * sc, W[1] - 8 * sc, sx, sy, 0);
    cap(W[0], W[1], up[0], up[1], 3, 1, o.claw, { ol: o.ol });
  }
  function scene(f) {
    const t = f / N, ph = t * TAU;
    const phi = 0.32 * Math.sin(ph - 0.4) + 0.02;
    const jag = 0.14 + 0.1 * Math.max(0, -phi);
    const o = { sc: 0.67 * Z, W: [13, -19], E: [4, -13], root: [3, 16], tips: [[19, -35], [29, -26], [31, -10], [25, 6]], jag, mem, bone, ol: ol0, memOl: ol0, claw, r: 1.9 * Z, wave: 1.4, ph };
    bwing(-1, 32.5 * Z, 47 * Z, phi, o);
    bwing(1, 35.5 * Z, 47 * Z, phi, o);
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return dragonwings_hi;
},
function(){
const catears_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const d2 = vx * vx + vy * vy;
      if (d2 > r * r) continue;
      const nx = vx / r, ny = vy / r, d = d2 / (r * r);
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          if (o.col) { B[y * S + x] = o.col(x, y, x - sa, sb - x); continue; }
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }

  function bez(a, c, b, n) { const r = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; r.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return r; }
  function chain(P, R, rp, o) {
    o = o || {};
    if (o.ol) for (let i = 0; i + 1 < P.length; i++) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i] + 1.1, R[i + 1] + 1.1, [o.ol]);
    for (let i = P.length - 2; i >= 0; i--) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], rp, { rim: o.rim, dz: o.dz, bias: o.bias, over: o.over, tex: o.tex ? (x, y, s, v, t) => o.tex(x, y, s, v, t, i) : null });
  }
  // ぴくぴく動く猫耳
  const N = 48, Z = 2.4;
  const fur = RP("#3c1c10", "#7a4220", "#b4743a", "#e0a868");
  const pink = RPN(6, "#b04a62", "#e88aa0", "#ffd0d8");
  const cream = RPN(5, "#c09a78", "#f0d8b8", "#fff6e4");
  const OL = C("#2a120c");
  const kf = (t, k) => { for (let i = 0; i + 1 < k.length; i++) if (t <= k[i + 1][0]) { const u = (t - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[i][1] + (k[i + 1][1] - k[i][1]) * u; } return k[k.length - 1][1]; };
  function ear(cx, side, fold, tilt) {
    const base = 54;
    const B1 = [cx - 14, base], B2 = [cx + 14, base];
    const T = [cx + side * 3 + side * fold * 9, 12 + fold * 10 + tilt * 3];
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m1 = mid(B1, T), m2 = mid(B2, T);
    const e1 = bez(B1, [m1[0] - 5, m1[1] + 3], T, 22);
    const e2 = bez(T, [m2[0] + 1, m2[1] + 3], B2, 22);
    const e3 = bez(B2, [cx, base + 8], B1, 10);
    e1.forEach((p, i) => { if (i % 2 && i > 1 && i < 21) p[0] -= 1.5; });
    e2.forEach((p, i) => { if (i % 2 && i > 1 && i < 21) p[0] += 1.3; });
    const out = e1.concat(e2, e3).map(p => [p[0] * Z, p[1] * Z]);
    poly(out, fur, { ol: OL, fn: (x, y) => {
      const lx = x / Z, ly = y / Z;
      const v = 1 - (lx - (cx - 14)) / 28 * 0.8 + (54 - ly) / 50 * 0.35;
      return v * 0.85 + (sn(x * 0.5, y * 0.15) - 0.5) * 0.22 + (hn(x * 7, y * 3) > 0.96 ? 0.12 : 0);
    } });
    const inner = e1.concat(e2, e3).map(p => [(cx + (p[0] - cx) * 0.56 + side * 0.4 + side * fold * 1.5) * Z, (53 + (p[1] - 53) * 0.64 + fold * 2) * Z]);
    poly(inner, pink, { ol: C("#8a3048"), fn: (x, y) => {
      const lx = x / Z, ly = y / Z;
      return ((54 - ly) / 38 * 1.2 - Math.abs(lx - cx) / 14 * 0.5 + 0.45) + (sn(x * 0.4, y * 0.4) - 0.5) * 0.1;
    } });
    for (const dx of [-6, -3, 0, 3, 6]) {
      const x1 = (cx + dx) * Z, y1 = 54 * Z, x2 = (cx + dx * 0.6 + side * fold * 3) * Z, y2 = (43 + Math.abs(dx) * 0.8 + fold * 3) * Z;
      cap(x1, y1, x2, y2, 2.4, 0.5, cream, { rim: 0.1, dz: 0.3 });
    }
  }
  function scene(f) {
    const t = f / N;
    const foldR = kf(t, [[0, 0], [0.08, 0], [0.14, 1], [0.24, 1], [0.3, 0], [1, 0]]);
    const tilt = kf(t, [[0, 0], [0.45, 0], [0.6, 1], [0.75, 1], [0.9, 0], [1, 0]]);
    ear(20, -1, 0, tilt);
    ear(48, 1, foldR, tilt);
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return catears_hi;
},
function(){
const bunnyears_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const d2 = vx * vx + vy * vy;
      if (d2 > r * r) continue;
      const nx = vx / r, ny = vy / r, d = d2 / (r * r);
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          if (o.col) { B[y * S + x] = o.col(x, y, x - sa, sb - x); continue; }
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }

  function bez(a, c, b, n) { const r = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; r.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return r; }
  function chain(P, R, rp, o) {
    o = o || {};
    if (o.ol) for (let i = 0; i + 1 < P.length; i++) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i] + 1.1, R[i + 1] + 1.1, [o.ol]);
    for (let i = P.length - 2; i >= 0; i--) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], rp, { rim: o.rim, dz: o.dz, bias: o.bias, over: o.over, tex: o.tex ? (x, y, s, v, t) => o.tex(x, y, s, v, t, i) : null });
  }
  // 揺れるうさぎ耳
  const N = 48, Z = 2.4;
  const wh = RP("#6a74a0", "#b0bad8", "#eef2fc", "#ffffff");
  const pnk = RPN(6, "#c0507a", "#f080a4", "#ffc6d6");
  const OL = C("#4a5280");
  const kf = (t, k) => { for (let i = 0; i + 1 < k.length; i++) if (t <= k[i + 1][0]) { const u = (t - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[i][1] + (k[i + 1][1] - k[i][1]) * sm(u); } return k[k.length - 1][1]; };
  const R0 = [5.5, 6.6, 7.2, 7.4, 7.2, 6.8, 6.2, 5.2, 3.6];
  function ear(bx, a0, fold, side) {
    const P = [[bx * Z, 57 * Z]];
    let a = a0, x = bx, y = 57;
    for (let i = 0; i < 8; i++) {
      if (i >= 5) a += side * fold * 0.3; else a += side * fold * 0.03;
      x += 6 * Math.sin(a); y -= 6 * Math.cos(a);
      P.push([x * Z, y * Z]);
    }
    chain(P, R0.map(r => r * Z * 0.92), wh, { ol: OL, rim: 0.25, tex: (x, y, s, v, t) => t + (sn(x * 0.25, y * 0.25) - 0.5) * 0.08 + (hn(x * 5, y * 7) > 0.95 ? 0.08 : 0) });
    const Q = P.slice(1, 8);
    chain(Q, R0.slice(1, 8).map(r => r * Z * 0.48), pnk, { ol: C("#a03c64"), rim: 0.3, bias: 0.12, tex: (x, y, s, v, t) => t + (sn(x * 0.4, y * 0.4) - 0.5) * 0.08 });
    for (let i = 1; i < 6; i++) { const q = P[i]; ell(q[0] - 7, q[1], 1.2, 2, [wh[6]], { dz: 0 }); }
  }
  function scene(f) {
    const t = f / N, ph = t * TAU;
    const foldL = kf(t, [[0, 0], [0.12, 0], [0.3, 1], [0.42, 1], [0.5, -0.18], [0.56, 0.06], [0.64, 0], [1, 0]]);
    ear(27, -0.08 + 0.015 * Math.sin(ph), foldL, -1);
    ear(45, 0.08 + 0.06 * Math.sin(ph * 2 + 0.8) + 0.03 * Math.sin(ph), 0, 1);
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return bunnyears_hi;
},
function(){
const foxtail_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const d2 = vx * vx + vy * vy;
      if (d2 > r * r) continue;
      const nx = vx / r, ny = vy / r, d = d2 / (r * r);
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          if (o.col) { B[y * S + x] = o.col(x, y, x - sa, sb - x); continue; }
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }

  function bez(a, c, b, n) { const r = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; r.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return r; }
  function chain(P, R, rp, o) {
    o = o || {};
    if (o.ol) for (let i = 0; i + 1 < P.length; i++) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i] + 1.1, R[i + 1] + 1.1, [o.ol]);
    for (let i = P.length - 2; i >= 0; i--) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], rp, { rim: o.rim, dz: o.dz, bias: o.bias, over: o.over, tex: o.tex ? (x, y, s, v, t) => o.tex(x, y, s, v, t, i) : null });
  }
  // ふさふさ狐のしっぽ
  const N = 48, Z = 2.4;
  const orange = RP("#6a220e", "#b8481a", "#f27a22", "#ffb454");
  const white = RP("#8a88a6", "#cfcee0", "#f6f6fc", "#ffffff");
  const OL = C("#4a1608");
  function scene(f) {
    const ph = f * TAU / N, n = 20, P = [], R = [], Tg = [];
    let x = 22, y = 58, h = -0.6;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const rr0 = (4.2 + 8.4 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.7)) * (1 - 0.2 * Math.pow(u, 4));
      P.push([x * Z, y * Z]); R.push(rr0 * Z); Tg.push([Math.sin(h), -Math.cos(h)]);
      h += 0.1 + 0.085 * Math.pow(u, 0.9) * Math.sin(2 * ph - i * 0.3);
      x += 2.4 * Math.sin(h); y -= 2.4 * Math.cos(h);
    }
    const Lp = [], Rp = [];
    for (let i = 0; i <= n; i++) {
      const t = Tg[i], nl = [t[1], -t[0]];
      const sp = (i % 2 ? 3.4 : 0.4) * Z, sp2 = (i % 2 ? 0.4 : 3.4) * Z;
      Lp.push([P[i][0] + nl[0] * (R[i] + sp) + t[0] * (sp > 2 * Z ? 2.6 * Z : 0), P[i][1] + nl[1] * (R[i] + sp) + t[1] * (sp > 2 * Z ? 2.6 * Z : 0)]);
      Rp.push([P[i][0] - nl[0] * (R[i] + sp2) + t[0] * (sp2 > 2 * Z ? 2.6 * Z : 0), P[i][1] - nl[1] * (R[i] + sp2) + t[1] * (sp2 > 2 * Z ? 2.6 * Z : 0)]);
    }
    const tp = [P[n][0] + Tg[n][0] * (R[n] + 3.5 * Z), P[n][1] + Tg[n][1] * (R[n] + 3.5 * Z)];
    const t0 = Tg[0];
    const outline = [[P[0][0] - t0[0] * R[0] * 1.1, P[0][1] - t0[1] * R[0] * 1.1]].concat(Lp, [tp], Rp.slice().reverse());
    poly(outline, orange, { ol: OL, col: (px_, py_) => {
      let bi = 0, bd = 1e9;
      for (let i = 0; i <= n; i++) { const d = (px_ - P[i][0]) * (px_ - P[i][0]) + (py_ - P[i][1]) * (py_ - P[i][1]); if (d < bd) { bd = d; bi = i; } }
      const u = bi / n, dist = Math.sqrt(bd), r = dist / (R[bi] + 2 * Z);
      const ox = px_ - P[bi][0], oy = py_ - P[bi][1];
      const lit_ = (-0.6 * ox - 0.8 * oy) / (dist || 1);
      let v = 0.5 + 0.5 * lit_ * Math.min(1, r * 1.4) - 0.34 * r + 0.1;
      v += (sn(px_ * 0.6 + bi, py_ * 0.2) - 0.5) * 0.2;
      const zig = 0.04 * Math.sin(px_ * 0.4 + py_ * 0.6) + 0.03 * Math.sin(px_ * 0.9 - py_ * 0.3);
      return pick(u > 0.64 + zig ? white : orange, cl(v, 0, 1), px_ | 0, py_ | 0, 0.5);
    } });
    // 毛並みの筋
    for (const sd of [-0.55, -0.1, 0.5]) {
      for (let i = 3; i < 15; i += 3) {
        const t = Tg[i], nl = [t[1], -t[0]], t2 = Tg[i + 2];
        const a = [P[i][0] + nl[0] * R[i] * sd, P[i][1] + nl[1] * R[i] * sd], b = [P[i + 2][0] + t2[1] * R[i + 2] * sd, P[i + 2][1] - t2[0] * R[i + 2] * sd];
        cap(a[0], a[1], b[0], b[1], 0.9, 0.5, [i / n > 0.6 ? white[2] : sd < 0 ? orange[1] : orange[5]], { dz: 0, rim: 0 });
      }
    }
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return foxtail_hi;
},
function(){
const deviltail_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const d2 = vx * vx + vy * vy;
      if (d2 > r * r) continue;
      const nx = vx / r, ny = vy / r, d = d2 / (r * r);
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          if (o.col) { B[y * S + x] = o.col(x, y, x - sa, sb - x); continue; }
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }

  function bez(a, c, b, n) { const r = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; r.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return r; }
  function chain(P, R, rp, o) {
    o = o || {};
    if (o.ol) for (let i = 0; i + 1 < P.length; i++) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i] + 1.1, R[i + 1] + 1.1, [o.ol]);
    for (let i = P.length - 2; i >= 0; i--) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], rp, { rim: o.rim, dz: o.dz, bias: o.bias, over: o.over, tex: o.tex ? (x, y, s, v, t) => o.tex(x, y, s, v, t, i) : null });
  }
  // 悪魔のハートしっぽ
  const N = 48, Z = 2.4;
  const tail = RP("#120a22", "#2e1a48", "#5a3a84", "#9a76c0");
  const heart = RP("#6a0a1c", "#c01834", "#f2405a", "#ffa0a8");
  const OL = C("#0a0414");
  function scene(f) {
    const ph = f * TAU / N, n = 26, P = [], R = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      P.push([(30 + 13.5 * Math.pow(u, 0.65) * Math.sin(TAU * 1.05 * u - ph)) * Z, (59 - 42 * u) * Z]);
      R.push((3.9 - 1.7 * u + (i === 0 ? 0.3 : 0)) * Z);
    }
    chain(P, R, tail, { ol: OL, rim: 0.3, tex: (x, y, s, v, t, i) => t + (i % 4 === 0 ? -0.1 : 0) + (sn(x * 0.4, y * 0.4) - 0.5) * 0.08 });
    const e = P[n], hx = e[0], hy = e[1] - 2 * Z, a = 0.28 * Math.sin(2 * ph);
    const Q = (x, y) => rot(hx + x * Z, hy + y * Z, hx, hy + 2 * Z, a);
    const c1 = Q(-2.9, -0.8), c2 = Q(2.9, -0.8);
    const tri = [Q(-6.2, 0.4), Q(6.2, 0.4), Q(0, 7)];
    const sh = (cx, cy) => { };
    mell(c1[0], c1[1], 3.6 * Z, 3.6 * Z); mell(c2[0], c2[1], 3.6 * Z, 3.6 * Z); mpoly(tri);
    // 黒い縁取り
    ell(c1[0], c1[1], 3.6 * Z + 1.2, 3.6 * Z + 1.2, [OL]); ell(c2[0], c2[1], 3.6 * Z + 1.2, 3.6 * Z + 1.2, [OL]);
    poly(tri.map(p => p), [OL]);
    mpaint(heart, { base: 0.62, k: 0.6, edge: 0.5 });
    const g = Q(-3.4, -2.6); ell(g[0], g[1], 2.2, 1.5, [heart[6], heart[7]], { dz: 0, rim: 0, rot: a - 0.5 });
    px(g[0] - 3, g[1] + 2, heart[7]);
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return deviltail_hi;
},
function(){
const demonhorns_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const d2 = vx * vx + vy * vy;
      if (d2 > r * r) continue;
      const nx = vx / r, ny = vy / r, d = d2 / (r * r);
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          if (o.col) { B[y * S + x] = o.col(x, y, x - sa, sb - x); continue; }
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }

  function bez(a, c, b, n) { const r = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; r.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return r; }
  function chain(P, R, rp, o) {
    o = o || {};
    if (o.ol) for (let i = 0; i + 1 < P.length; i++) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i] + 1.1, R[i + 1] + 1.1, [o.ol]);
    for (let i = P.length - 2; i >= 0; i--) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], rp, { rim: o.rim, dz: o.dz, bias: o.bias, over: o.over, tex: o.tex ? (x, y, s, v, t) => o.tex(x, y, s, v, t, i) : null });
  }
  // 反り返る悪魔の角
  const N = 48, Z = 2.4;
  const horn = RP("#1a060e", "#4a1226", "#8a2442", "#c8465e");
  const sheenC = RPN(4, "#c8465e", "#f08a96", "#ffd0d0");
  const OL = C("#10040a");
  function scene(f) {
    const t = f / N, ph = t * TAU, wa = 0.045 * Math.sin(ph);
    const sheen = ((t * 1.5 + 0.05) % 1.5) - 0.25, n = 15;
    for (const side of [-1, 1]) {
      const turns = []; let sum = 0;
      for (let i = 0; i < n; i++) { const tt = 0.02 + 0.07 * Math.pow(i / n, 1.6); turns.push(tt); sum += tt; }
      let a = -0.8, x = 26, y = 56;
      const P = [], R = [];
      for (let i = 0; i <= n; i++) {
        P.push(rot((side < 0 ? x : 68 - x) * Z, y * Z, 34 * Z, 56 * Z, wa));
        R.push((1.1 + 6.6 * Math.pow(1 - i / n, 0.9)) * Z * 0.95);
        if (i < n) { a += turns[i] * 1.05 / sum; x += 2.9 * Math.sin(a); y -= 2.9 * Math.cos(a); }
      }
      chain(P, R, horn, { ol: OL, rim: 0.3, tex: (px_, py_, s, v, tt, i) => {
        let k = tt - 0.14 + (i % 3 === 2 ? -0.22 : 0) + (sn(px_ * 0.5, py_ * 0.2) - 0.5) * 0.1;
        const pos = (i + s) / n;
        if (Math.abs(pos - sheen) < 0.08 && Math.abs(v) < 0.65) k += 0.3 * (1 - Math.abs(pos - sheen) / 0.08);
        return k;
      } });
    }
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return demonhorns_hi;
},
function(){
const catpaw_hi = (() => {
  const S = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const B = new Uint32Array(S * S);
  const LO = 2, HI = S - 3;

  // ---- colour helpers ----
  function C(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function pk(r, g, b) { r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b; return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0; }
  function mix(a, b, t) { return pk((a & 255) + ((b & 255) - (a & 255)) * t, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t); }
  function RPN(n, ...hs) { const cs = hs.map(C), r = []; for (let i = 0; i < n; i++) { const f = i / (n - 1) * (cs.length - 1), k = Math.min(cs.length - 2, f | 0); r.push(mix(cs[k], cs[k + 1], f - k)); } return r; }
  function RP(...hs) { return RPN(8, ...hs); }
  function shift(rp, dr, dg, db) { return rp.map(c => pk((c & 255) + dr, ((c >> 8) & 255) + dg, ((c >> 16) & 255) + db)); }
  function olc(c) { return pk((c & 255) * 0.3 + 10, ((c >> 8) & 255) * 0.24 + 5, ((c >> 16) & 255) * 0.3 + 18); }
  const BK = C("#20121e");

  // ---- noise ----
  const NZ = new Uint8Array(65536);
  (function () { let s = 12345; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; NZ[i] = s >>> 24; } })();
  function hn(x, y) { return NZ[((y & 255) << 8) | (x & 255)] / 255; }
  function sn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hn(xi, yi), b = hn(xi + 1, yi), c = hn(xi, yi + 1), d = hn(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(rp, t, x, y, dz) {
    const n = rp.length - 1;
    let i = Math.floor(t * n + 0.5 + (BY[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dz);
    return rp[i < 0 ? 0 : i > n ? n : i];
  }
  const LX = -0.5, LY = -0.6, LZ = 0.62;
  function lit(nx, ny, nz) { return cl((nx * LX + ny * LY + nz * LZ + 0.35) / 1.35, 0, 1); }

  // ---- primitives ----
  function px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= LO && x <= HI && y >= LO && y <= HI) B[y * S + x] = c; }
  function rect(x, y, w, h, c) { for (let j = Math.round(y); j < Math.round(y) + h; j++) for (let i = Math.round(x); i < Math.round(x) + w; i++) if (i >= LO && i <= HI && j >= LO && j <= HI) B[j * S + i] = c; }
  function ell(cx, cy, rx, ry, rp, o) {
    o = o || {};
    if (o.ol) ell(cx, cy, rx + 1.1, ry + 1.1, [o.ol], { rot: o.rot });
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a);
    const R = Math.max(rx, ry) + 1;
    const x0 = Math.max(LO, Math.floor(cx - R)), x1 = Math.min(HI, Math.ceil(cx + R));
    const y0 = Math.max(LO, Math.floor(cy - R)), y1 = Math.min(HI, Math.ceil(cy + R));
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.22 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
      const d = u * u + v * v;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      let t = lit(u * ca - v * sa, u * sa + v * ca, nz) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, u, v, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function cap(x1, y1, x2, y2, r1, r2, rp, o) {
    o = o || {};
    if (o.ol) cap(x1, y1, x2, y2, r1 + 1.1, r2 + 1.1, [o.ol], { prof: o.prof, flat: o.flat });
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, qx = -ey, qy = ex;
    const R = Math.max(r1, r2) + 1;
    const xa = Math.max(LO, Math.floor(Math.min(x1, x2) - R)), xb = Math.min(HI, Math.ceil(Math.max(x1, x2) + R));
    const ya = Math.max(LO, Math.floor(Math.min(y1, y2) - R)), yb = Math.min(HI, Math.ceil(Math.max(y1, y2) + R));
    const prof = o.prof, flat = o.flat || prof;
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, tex = o.tex;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const ax = x + 0.5 - x1, ay = y + 0.5 - y1;
      let s = (ax * ex + ay * ey) / len;
      if (flat && (s < 0 || s > 1)) continue;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc;
      if (prof) r *= prof(s);
      const vx = ax - ex * len * sc, vy = ay - ey * len * sc;
      const d2 = vx * vx + vy * vy;
      if (d2 > r * r) continue;
      const nx = vx / r, ny = vy / r, d = d2 / (r * r);
      let t = lit(nx, ny, Math.sqrt(1 - d)) + bias;
      if (d > 0.55) t -= rim * (d - 0.55) / 0.45;
      if (tex) t = tex(x, y, s, (ax * qx + ay * qy) / r, t);
      if (o.over && !B[y * S + x]) continue;
      B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
  }
  function poly(pts, rp, o) {
    o = o || {};
    let ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9;
    for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; }
    const cx = (xa + xb) / 2, cy = (ya + yb) / 2, Rb = Math.max(4, Math.hypot(xb - xa, yb - ya) * 0.3);
    const dz = o.dz == null ? 0.5 : o.dz, rim = o.rim == null ? 0.2 : o.rim, bias = o.bias || 0, fn = o.fn;
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const sa = Math.round(xs[k]), sb = Math.round(xs[k + 1]) - 1;
        for (let x = Math.max(LO, sa); x <= Math.min(HI, sb); x++) {
          if (o.col) { B[y * S + x] = o.col(x, y, x - sa, sb - x); continue; }
          let t;
          if (fn) t = fn(x, y, x - sa, sb - x);
          else {
            t = 0.55 + 0.45 * (((x - cx) * LX + (y - cy) * LY) / Rb) + bias;
            const de = Math.min(x - sa, sb - x);
            if (de < 2) t -= rim * (2 - de) / 2;
          }
          B[y * S + x] = pick(rp, cl(t, 0, 1), x, y, dz);
        }
      }
    }
    if (o.ol) for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; line(p[0], p[1], q[0], q[1], o.ol); }
  }
  function line(x1, y1, x2, y2, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++) px(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, c);
  }
  function cr(pts, seg, closed) {
    const r = [], n = pts.length;
    const g = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < seg; k++) {
        const t = k / seg, t2 = t * t, t3 = t2 * t;
        r.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) r.push(pts[n - 1]);
    return r;
  }
  function spark(x, y, r, c, c2) {
    px(x, y, c2 || c);
    for (let i = 1; i <= r; i++) { px(x - i, y, i === r ? c : c2 || c); px(x + i, y, i === r ? c : c2 || c); px(x, y - i, i === r ? c : c2 || c); px(x, y + i, i === r ? c : c2 || c); }
  }
  function rot(x, y, cx, cy, a) { const c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }
  function finish() {
    out.fill(0);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, c = B[i];
      if (c) { out[i] = c; continue; }
      const n = B[i + S] || B[i + 1] || B[i - 1] || B[i - S];
      if (n) out[i] = olc(n);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  const TAU = Math.PI * 2;
  function sm(t) { return t * t * (3 - 2 * t); }
  function pulse(t, a, b, c, d) { return t < a || t > d ? 0 : t < b ? sm((t - a) / (b - a)) : t <= c ? 1 : sm((d - t) / (d - c)); }

  // ---- mask painting (flat shapes that get one soft bevel together) ----
  const M = new Uint8Array(S * S);
  let mx0 = S, my0 = S, mx1 = 0, my1 = 0;
  function mset(x, y) { M[y * S + x] = 1; if (x < mx0) mx0 = x; if (x > mx1) mx1 = x; if (y < my0) my0 = y; if (y > my1) my1 = y; }
  function mfn(x0, y0, x1, y1, fn) { for (let y = Math.max(LO, Math.floor(y0)); y <= Math.min(HI, Math.ceil(y1)); y++) for (let x = Math.max(LO, Math.floor(x0)); x <= Math.min(HI, Math.ceil(x1)); x++) if (fn(x + 0.5, y + 0.5)) mset(x, y); }
  function mell(cx, cy, rx, ry, a) {
    a = a || 0; const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    mfn(cx - R, cy - R, cx + R, cy + R, (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; return u * u + v * v <= 1; });
  }
  function mcap(x1, y1, x2, y2, r1, r2, prof) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ex = dx / len, ey = dy / len, R = Math.max(r1, r2) + 1;
    mfn(Math.min(x1, x2) - R, Math.min(y1, y2) - R, Math.max(x1, x2) + R, Math.max(y1, y2) + R, (x, y) => {
      const ax = x - x1, ay = y - y1, s = (ax * ex + ay * ey) / len;
      if (prof && (s < 0 || s > 1)) return false;
      const sc = s < 0 ? 0 : s > 1 ? 1 : s;
      let r = r1 + (r2 - r1) * sc; if (prof) r *= prof(s);
      return Math.hypot(ax - ex * len * sc, ay - ey * len * sc) <= r;
    });
  }
  function mpoly(pts) {
    let ya = 1e9, yb = -1e9; for (const p of pts) { if (p[1] < ya) ya = p[1]; if (p[1] > yb) yb = p[1]; }
    const n = pts.length;
    for (let y = Math.max(LO, Math.floor(ya)); y <= Math.min(HI, Math.ceil(yb)); y++) {
      const yy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(LO, Math.round(xs[k])); x <= Math.min(HI, Math.round(xs[k + 1]) - 1); x++) mset(x, y);
    }
  }
  function mpaint(rp, o) {
    o = o || {};
    const base = o.base == null ? 0.6 : o.base, kk = o.k == null ? 0.5 : o.k, edge = o.edge == null ? 0.4 : o.edge, dz = o.dz == null ? 0.5 : o.dz, tex = o.tex, S3 = 3 * S, S2 = 2 * S;
    for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
      const i = y * S + x;
      if (!M[i]) continue;
      const a = M[i - 3], b = M[i + 3], c = M[i - S3] | 0, d = M[i + S3] | 0, e1 = M[i - S2 - 2] | 0, e2 = M[i - S2 + 2] | 0, e3 = M[i + S2 - 2] | 0, e4 = M[i + S2 + 2] | 0;
      const inn = a + b + c + d + e1 + e2 + e3 + e4;
      const nx = (a - b) + 0.6 * ((e1 + e3) - (e2 + e4)), ny = (c - d) + 0.6 * ((e1 + e2) - (e3 + e4));
      let t = base + kk * (nx * LX + ny * LY) / 1.2 - edge * (8 - inn) / 8;
      if (tex) t = tex(x, y, t);
      if (o.keep) { if (!o.only || o.only(x, y)) B[i] = pick(rp, cl(t, 0, 1), x, y, dz); } else B[i] = pick(rp, cl(t, 0, 1), x, y, dz);
    }
    if (!o.keep) mclear();
  }
  function mclear() { for (let y = my0; y <= my1; y++) M.fill(0, y * S + mx0, y * S + mx1 + 1); mx0 = S; my0 = S; mx1 = 0; my1 = 0; }

  function bez(a, c, b, n) { const r = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; r.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return r; }
  function chain(P, R, rp, o) {
    o = o || {};
    if (o.ol) for (let i = 0; i + 1 < P.length; i++) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i] + 1.1, R[i + 1] + 1.1, [o.ol]);
    for (let i = P.length - 2; i >= 0; i--) cap(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], rp, { rim: o.rim, dz: o.dz, bias: o.bias, over: o.over, tex: o.tex ? (x, y, s, v, t) => o.tex(x, y, s, v, t, i) : null });
  }
  // ちょいちょい猫の手
  const N = 48, Z = 2.4;
  const wh = RP("#6c7498", "#aab4d2", "#e8ecf8", "#ffffff");
  const br = RP("#4a2818", "#8a5230", "#c48650", "#e8b878");
  const pnk = RPN(6, "#9a3a58", "#d8688a", "#ffb4c6");
  const OL = C("#4a5078"), OLP = C("#7a2c48");
  function furT(x, y, u, v, t) { return t + (sn(x * 0.45, y * 0.45) - 0.5) * 0.12 + (hn(x * 5, y * 7) > 0.95 ? 0.08 : 0); }
  function scene(f) {
    const ph = f / N * TAU, a = 0.34 * Math.sin(2 * ph);
    // 前腕（根本に向かって少し細い）
    poly([[36, 3], [49, 7], [44, 28], [24, 27]].map(p => [p[0] * Z, p[1] * Z]), wh, { ol: OL, fn: (x, y) => 1 - (x / Z - 24) / 25 * 0.85 + (y / Z < 8 ? 0.1 : 0) + (sn(x * 0.5, y * 0.2) - 0.5) * 0.2 });
    ell(37 * Z, 12 * Z, 5.5 * Z, 5.5 * Z, br, { over: true, tex: furT });
    ell(30 * Z, 20 * Z, 3 * Z, 2.4 * Z, br, { over: true, tex: furT });
    // 手首の毛のふさ
    for (const e of [[26, 28, 5.2, 4.4], [34, 30, 7, 5], [42, 28, 5.2, 4.4]]) ell(e[0] * Z, e[1] * Z, e[2] * Z, e[3] * Z, wh, { ol: OL, tex: furT });
    const T = (x, y) => rot(x * Z, y * Z, 34 * Z, 30 * Z, a);
    for (const e of [[22.5, 38.5, 5.8, 6], [34, 35.5, 6.2, 6.4], [45.5, 38.5, 5.8, 6]]) { const p = T(e[0], e[1]); ell(p[0], p[1], e[2] * Z, e[3] * Z, wh, { ol: OL, rot: a, tex: furT }); }
    let p = T(34, 46); ell(p[0], p[1], 14.6 * Z, 13 * Z, wh, { ol: OL, rot: a, tex: furT });
    p = T(25.5, 43); ell(p[0], p[1], 5.5 * Z, 5 * Z, br, { over: true, rot: a, tex: furT });
    p = T(44, 51); ell(p[0], p[1], 3.6 * Z, 3 * Z, br, { over: true, rot: a, tex: furT });
    const pad = (x, y, rx, ry) => { const q = T(x, y); ell(q[0], q[1], rx * Z, ry * Z, pnk, { ol: OLP, rot: a, rim: 0.15 }); const g = T(x - rx * 0.35, y - ry * 0.4); px(g[0], g[1], pnk[5]); px(g[0] + 1, g[1], pnk[5]); };
    pad(34, 52.5, 6.2, 4.4); pad(23.5, 46, 2.7, 3.1); pad(29, 40.5, 2.7, 3.2); pad(39, 40.5, 2.7, 3.2); pad(44.5, 46, 2.7, 3.1);
  }

  return function(frame = 0) {
    B.fill(0);
    scene(((frame % N) + N) % N);
    return finish();
  };
})();
return catpaw_hi;
}
]);
